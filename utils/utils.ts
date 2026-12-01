import type { largeNumber, url, secondLevelTimestamp, millisecondLevelTimestamp, SendHTMLData, ResponseInfo, InternalAPIResponse, APIResponse, JSON_, NavData } from './types.d.ts';
import type { BodyInit } from 'undici-types';

declare const JSON: JSON_; // 含有 Stage 4 接口定义

interface Component {
  /** 文本内容 */
  content: string;
  /** 链接 */
  url?: url;
}

interface WbiKeys {
  mid: largeNumber;
  imgKey: string;
  subKey: string;
  updatedTimestamp: millisecondLevelTimestamp;
}

interface Session {
  readonly requestId: string;
  readonly startTime: millisecondLevelTimestamp;
  readonly abortSignal: AbortSignal;
  timer: NodeJS.Timeout | undefined;
  readonly upstreamServerResponseInfo: ResponseInfo[];
  readonly params: URLSearchParams;
  readonly accepts: ContentType[];
  readonly fetchDest: ContentType | undefined;
  responseHeaders: Headers;
  readonly responseType: ContentType;
  readonly responseAttributes: string[];
  readonly isResponseTypeSpecified: boolean;
}

type ContentType = 0/* JSON */ | 1/* HTML */ | 2/* 图片 */ | 3/* 视频 */;

import util from 'node:util';
import { waitUntil, getEnv } from '@vercel/functions';
import { Redis } from '@upstash/redis';
import md5 from 'md5';

const userAgent = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36',
      sessionData = process.env.SESSDATA!, csrf = process.env.bili_jct!,
      loginHeaders = new Headers({ Cookie: `SESSDATA=${sessionData}; bili_jct=${csrf}`, Origin: 'https://www.bilibili.com', Referer: 'https://www.bilibili.com/', 'User-Agent': userAgent }),
      normalHeaders = new Headers({ Origin: 'https://www.bilibili.com', Referer: 'https://www.bilibili.com/', 'User-Agent': userAgent });
let wbiKeys: WbiKeys;

export const initialize = (req: Request, { acceptedResponseTypes, extraResponseTypes }: { acceptedResponseTypes: ContentType[]; extraResponseTypes?: Map<ContentType, string[]> }, resolve?: (returnValue: Response) => void): Session => { // 初始化 API
  const startTime = performance.now(), requestId = req.headers.get('x-vercel-id') ?? crypto.randomUUID(),
        params = new URL(req.url).searchParams, accepts: ContentType[] = [], responseAttributes: string[] = [],
        defaultResponseTypes = new Map<ContentType, string[]>([
          [0, ['JSON']],
          [1, ['HTML', 'PAGE']],
          [2, ['IMAGE', 'IMG', 'PICTURE', 'PIC']],
          [3, ['VIDEO']],
        ]),
        requestedAccept = req.headers.get('accept')?.toUpperCase(),
        requestedSecFetchDest = req.headers.get('sec-fetch-dest')?.toUpperCase(), // 详见 https://fetch.spec.whatwg.org/#destination-table
        requestedResponseType = params.get('type')?.toUpperCase().split('_');

  let acceptAll = false, fetchDest: ContentType | undefined,
      responseType: ContentType | undefined, isResponseTypeSpecified = false;

  if (requestedSecFetchDest) {
    if (requestedSecFetchDest === 'JSON') {
      fetchDest = 0;
    } else if (['DOCUMENT', 'FRAME', 'IFRAME'].includes(requestedSecFetchDest)) {
      fetchDest = 1;
    } else if (requestedSecFetchDest === 'IMAGE') {
      fetchDest = 2;
    } else if (requestedSecFetchDest === 'VIDEO') {
      fetchDest = 3;
    }
  }
  if (requestedAccept) {
    if (requestedAccept === '*/*') { // 客户端接受所有类型的数据，“Accept” 标头的值必须与 “*/*” 相等，不能是包含关系
      acceptAll = true;
      accepts.push(0, 1, 2, 3);
    } else {
      if (requestedAccept.includes('JSON')) accepts.push(0);
      if (requestedAccept.includes('HTML')) accepts.push(1);
      if (requestedAccept.includes('IMAGE')) accepts.push(2);
      if (requestedAccept.includes('VIDEO')) accepts.push(3);
    }
  }

  // 回复数据类型判断优先级：“type” 参数＞“Sec-Fetch-Dest” 标头＞“Accept” 标头
  if (requestedResponseType?.length) { // 先取客户端指定的回复数据类型
    if (extraResponseTypes) {
      for (const [type, aliases] of extraResponseTypes.entries()) {
        if (aliases.some(a => requestedResponseType[0] === a)) {
          responseType = type;
          responseAttributes.push(...requestedResponseType.slice(1));
          isResponseTypeSpecified = true;
          break;
        }
      }
    }

    if (responseType === undefined) {
      for (const [type, aliases] of defaultResponseTypes.entries()) {
        if (aliases.some(a => requestedResponseType[0] === a)) {
          responseType = type;
          responseAttributes.push(...requestedResponseType.slice(1));
          isResponseTypeSpecified = true;
          break;
        }
      }
    }
  }

  if (responseType === undefined && fetchDest !== undefined && acceptedResponseTypes.includes(fetchDest)) { // 若客户端未指定回复数据类型或指定的回复数据类型无效，则从客户端指定的请求目标中获取
    responseType = fetchDest;
  }

  if (responseType === undefined) { // 若上述操作未取到回复数据类型，则取客户端接受的数据类型；若仍未取到，则默认回复 JSON
    if (acceptAll) { // 部分脚本在发送请求时会自动带上 “Accept: */*” 标头，此时应该回复 JSON
      responseType = 0;
    } else {
      const filteredAccepts = accepts.filter(a => acceptedResponseTypes.includes(a));
      if (filteredAccepts.includes(1)) {
        responseType = 1;
      } else if (filteredAccepts.includes(2)) {
        responseType = 2;
      } else if (filteredAccepts.includes(3)) {
        responseType = 3;
      } else { // 默认回复 JSON
        responseType = 0;
      }
    }
  }

  const session: Session = {
    requestId,
    startTime,
    abortSignal: req.signal,
    timer: undefined,
    upstreamServerResponseInfo: [],
    params,
    accepts,
    fetchDest,
    responseHeaders: new Headers(),
    responseType,
    responseAttributes,
    isResponseTypeSpecified,
  };
  if (resolve) { // API 超时处理
    session.timer = setTimeout(
      () => {
        session.timer = undefined;
        resolve(send504(session));
      },
      30000,
    );
  }

  return session;
};
const getRunningTime = (ts: secondLevelTimestamp): string => `${Math.floor(ts / 86400)} 天 ${Math.floor(ts % 86400 / 3600)} 小时 ${Math.floor(ts % 3600 / 60)} 分钟 ${Math.floor(ts % 60)} 秒`; // 获取网站运行时间
export const sendHTML = (session: Session, status: number, data: SendHTMLData): Response => { // 发送 HTML 页面到客户端
  if (session.timer) {
    clearTimeout(session.timer);
    session.timer = undefined;
  }
  const systemEnv = getEnv(), apiExecTime = performance.now() - session.startTime;
  session.responseHeaders.set('Content-Type', 'text/html; charset=utf-8');
  session.responseHeaders.set('Vary', 'Accept, Sec-Fetch-Dest');
  session.responseHeaders.set('X-Api-Exec-Time', apiExecTime.toFixed(3));
  return new Response(
    `
    <!DOCTYPE html>
    <html lang="zh-CN">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light dark" />
        <meta name="theme-color" content="#fff" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#222" media="(prefers-color-scheme: dark)" />
        <title>${encodeHTML(data.title)} | YumeHaru's Blog API</title>
        <link rel="stylesheet" href="/assets/style.css" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="${data.appleTouchIcon ? toHTTPS(data.appleTouchIcon) : '/assets/apple-touch-icon.png'}" />
      </head>
      <body${data.newStyle ? ' class="new-style"' : ''}${data.imageBackground ? ` class="image-background" style="--background-image: url(${toHTTPS(data.imageBackground)});"` : ''}>
        <header>
          <div class="header">
            <div class="left"><a href="/api/">YumeHaru's Blog API</a> <span class="description">${data.desc ?? '一个简单的 API 页面'}</span></div>
            <div class="right"><a target="_blank" rel="noopener external nofollow noreferrer" href="https://github.com/${systemEnv.VERCEL_GIT_REPO_OWNER}/${systemEnv.VERCEL_GIT_REPO_SLUG}/tree/${systemEnv.VERCEL_GIT_COMMIT_REF}/#readme"><span class="icon-font icon-docs"></span> 查看使用说明</a> <a href="https://www.yumeharu.top/"><span class="icon-font icon-home"></span> 返回主站</a></div>
          </div>
        </header>
        <main>
          ${data.imageBackground ? `<img alt src="${toHTTPS(data.imageBackground)}" style="display: none;" />` : ''}
          ${data.body}
        </main>
        <footer>
          本 API 版权：© 2021 – ${new Date(Date.now() + (new Date().getTimezoneOffset() + 480) * 60000).getFullYear()} 晨叶梦春<br />
          执行本 API 耗时 <span class="time-taken">${(apiExecTime / 1000).toFixed(3)}</span> s<br />
          本站已稳定运行 <span class="running-time">${getRunningTime(Date.now() / 1000 - 1636816579.737)}</span><br />
          部署于 <a target="_blank" rel="noopener external nofollow noreferrer" href="https://vercel.com/">Vercel</a>
        </footer>
        <script defer src="/assets/main.js"></script>
        <!-- Execution time: ${apiExecTime.toFixed(3)} ms | Request ID: ${encodeHTML(session.requestId)} -->
      </body>
    </html>`
      .replace(/<br \/>[ \t\f\r\n]*(?=<\/)/g, '').replace(/[ \t\f\r\n]+/g, ' ').trim(),
    { status, headers: session.responseHeaders },
  );
};
export const sendJSON = <T> (session: Session, status: number, data: InternalAPIResponse<T>): Response => { // 发送 JSON 数据到客户端
  if (session.timer) {
    clearTimeout(session.timer);
    session.timer = undefined;
  }
  const apiExecTime = performance.now() - session.startTime;
  session.responseHeaders.set('Content-Type', 'application/json; charset=utf-8');
  session.responseHeaders.set('Vary', 'Accept, Sec-Fetch-Dest');
  session.responseHeaders.set('X-Api-Exec-Time', apiExecTime.toFixed(3));
  session.responseHeaders.set('X-Api-Status-Code', data.code.toString());
  return new Response(
    JSONStringify({
      ...data,
      extInfo: {
        ...data.extInfo,
        upstreamServerResponseInfo: session.upstreamServerResponseInfo.length ? session.upstreamServerResponseInfo : undefined,
        apiExecTime: JSON.rawJSON(apiExecTime.toFixed(6)),
        requestId: session.requestId,
      },
    }),
    { status, headers: session.responseHeaders },
  );
};
export const send = (session: Session, status: number, data: BodyInit): Response => { // 发送其他数据到客户端
  if (session.timer) {
    clearTimeout(session.timer);
    session.timer = undefined;
  }
  session.responseHeaders.set('X-Api-Exec-Time', (performance.now() - session.startTime).toFixed(3));
  session.responseHeaders.set('Vary', 'Accept, Sec-Fetch-Dest');
  return new Response(data, { status, headers: session.responseHeaders });
};
export const send404 = (session: Session, noCache?: boolean): Response => {
  session.responseHeaders = new Headers();
  if (session.responseType === 1) {
    if (!noCache) session.responseHeaders.set('Cache-Control', 's-maxage=86400, stale-while-revalidate');
    return sendHTML(session, 404, { title: 'API 不存在', newStyle: true, body: '您请求的 API 不存在，请到<a href="/api/">首页</a>查看目前可用的 API 列表 awa' });
  } else {
    return sendJSON(session, 404, { code: -404, message: '啥都木有', data: null, extInfo: { errType: 'internalServerNotFound' } });
  }
};
export const send500 = (session: Session, error: unknown): Response => {
  console.error(error);
  session.responseHeaders = new Headers();
  if (session.responseType === 1) {
    return sendHTML(session, 500, { title: 'API 执行时出现异常', newStyle: true, body: `
      抱歉，本 API 在执行时出现了一些异常，请稍后重试 qwq<br />
      您可以将下面的错误信息告诉梦春酱哟 awa
      <pre>请求 ID：${encodeHTML(session.requestId)}</pre>
      <pre class="error">${encodeHTML(Error.isError(error) ? util.inspect(error, { depth: Infinity }) : String(error))}</pre>
      <form><input type="submit" value="重新加载页面" /></form>` });
  } else {
    return sendJSON(session, 500, { code: -500, message: Error.isError(error) ? error.message : String(error), data: null, extInfo: { errType: 'internalServerError', errStack: Error.isError(error) ? util.inspect(error, { depth: Infinity }) : String(error) } });
  }
};
export const send504 = (session: Session): Response => {
  session.responseHeaders = new Headers();
  if (session.responseType === 1) {
    return sendHTML(session, 504, { title: 'API 执行超时', newStyle: true, body: `
      抱歉，本 API 的执行已经超时了，请您再尝试调用一次本 API 吧 qwq<br />
      如果您仍然看到本错误信息，请跟梦春酱反馈哟 awa
      <pre>请求 ID：${encodeHTML(session.requestId)}</pre>
      <form><input type="submit" value="重新加载页面" /></form>` });
  } else {
    return sendJSON(session, 504, { code: -504, message: '服务调用超时', data: null, extInfo: { errType: 'internalServerTimedOut' } });
  }
};
export const redirect = (session: Session, status: number, redirectUrl: url, noCache?: boolean): Response => { // 发送重定向信息到客户端
  session.responseHeaders.set('Location', redirectUrl);
  if (status === 308) session.responseHeaders.set('Refresh', `0; url=${redirectUrl}`);
  if (!noCache) {
    switch (status) {
      case 308:
      case 301:
        session.responseHeaders.set('Cache-Control', 's-maxage=86400, stale-while-revalidate');
        break;
      case 307:
      case 302:
        session.responseHeaders.set('Cache-Control', 's-maxage=300, stale-while-revalidate=3300');
        break;
      // No default
    }
  }
  return sendJSON(session, status, { code: status, message: 'redirect', data: { url: redirectUrl }, extInfo: { redirectUrl } });
};

export const getDate = (ts: millisecondLevelTimestamp): string => { // 根据时间戳返回日期时间
  if (typeof ts !== 'number' || ts === 0) return '未知';
  const d = new Date(ts + (new Date().getTimezoneOffset() + 480) * 60000);
  return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')}`;
};
export const getDateISO = (ts: millisecondLevelTimestamp): string => { // 根据时间戳返回 ISO 格式的日期时间
  if (typeof ts !== 'number' || ts === 0) return '';
  return new Date(ts).toISOString();
};
export const getDateHTML = (ts: millisecondLevelTimestamp): string => { // 根据时间戳返回 HTML 格式的日期时间
  if (typeof ts !== 'number' || ts === 0) return '<span class="description">未知</span>';
  return `<time datetime="${getDateISO(ts)}" title="${getDate(ts)}">${getDate(ts)}</time>`;
};
export const getTime = (s: number | null): string => typeof s === 'number' ? `${s >= 3600 ? `${Math.floor(s / 3600)}:` : ''}${Math.floor(s % 3600 / 60).toString().padStart(2, '0')}:${Math.floor(s % 60).toString().padStart(2, '0')}` : ''; // 根据秒数返回时、分、秒
export const getNumber = (n: number | null): string => typeof n === 'number' && n >= 0 ? n >= 100000000 ? `${n / 100000000} 亿` : n >= 10000 ? `${n / 10000} 万` : `${n}` : '-';
export const shuffleArray = <T> (array: T[]): T[] => { // 使用 Fisher-Yates 洗牌算法对数组进行排序
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
};
export const encodeHTML = (str?: string): string => typeof str === 'string' ? str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/ (?= )|(?<= ) |^ | $/gm, '&nbsp;').replace(/\r\n|\r|\n/g, '<br />') : '';
export const toHTTPS = (targetUrl: url): url => { // 将网址协议改成 HTTPS
  if (!targetUrl) return 'data:,';
  const urlObj = URL.parse(targetUrl);
  if (urlObj) {
    if (urlObj.protocol === 'http:') urlObj.protocol = 'https:';
    return urlObj.href;
  } else {
    return targetUrl;
  }
};
export const JSONParse = (text: string): unknown => { // 解析 JSON（过大或过小的数字将会被转换成 BigInt 或文本）
  if (typeof text !== 'string') return text;
  return JSON.parse(
    text,
    (_key, value, { source }) => source && typeof value === 'number' && (value > Number.MAX_SAFE_INTEGER || value < Number.MIN_SAFE_INTEGER) ? /^-?(?:[1-9]\d*|0)$/.test(source) ? BigInt(source) : source : value,
  );
};
export const JSONStringify = (valueArg: unknown): string => JSON.stringify(valueArg, (_key, value) => typeof value === 'bigint' ? JSON.rawJSON(value.toString()) : value); // 序列化 JSON（BigInt 将会被转换成数字）

export const markText = (str: string): string => { // 将纯文本中的特殊标记转化成可点击的链接
  if (typeof str !== 'string') return '';
  const components: Component[] = [{ content: str }],
        replacementRules = [ // 替换规则
          { pattern: /(?:https?):\/\/[\w-]+(?:\.[\w-]+)+(?:[\w-.,@?^=%&:/~+#]*[\w\-@?^=%&/~+#])?/i, replacer: (match: url): url => match },
          { pattern: /[Bb][Vv]1(?<id>[1-9A-HJ-NP-Za-km-z]{9})/, replacer: (_match: string, groups: Record<string, string>): url => `https://www.bilibili.com/video/BV1${groups.id}/` },
          { pattern: /av(?<id>\d+)/i, replacer: (_match: string, groups: Record<string, string>): url => `https://www.bilibili.com/video/av${groups.id}/` },
          { pattern: /sm(?<id>\d+)/i, replacer: (_match: string, groups: Record<string, string>): url => `https://www.nicovideo.jp/watch/sm${groups.id}` },
          { pattern: /cv(?<id>\d+)/i, replacer: (_match: string, groups: Record<string, string>): url => `https://www.bilibili.com/read/cv${groups.id}` },
          { pattern: /md(?<id>\d+)/i, replacer: (_match: string, groups: Record<string, string>): url => `https://www.bilibili.com/bangumi/media/md${groups.id}` },
          { pattern: /ss(?<id>\d+)/i, replacer: (_match: string, groups: Record<string, string>): url => `https://www.bilibili.com/bangumi/play/ss${groups.id}` },
          { pattern: /ep(?<id>\d+)/i, replacer: (_match: string, groups: Record<string, string>): url => `https://www.bilibili.com/bangumi/play/ep${groups.id}` },
        ];
  for (const p of replacementRules) {
    for (let i = 0; i < components.length; i++) { // 由于下面的代码可能会导致 components 的元素变化，为确保能遍历每一个需要遍历的元素，此处不能使用 for (const c of components)
      if (!components[i].url) { // 该组成部分没有转化成链接
        const { content } = components[i], result = p.pattern.exec(content);
        if (result?.groups) {
          const [match] = result, { groups, index } = result;
          components.splice(i++, 0, { content: content.slice(0, index) }); // 在该组成部分前插入一个内容为匹配文本之前的文本的组成部分
          components[i].content = match;
          components[i].url = p.replacer(match, groups); // 将该组成部分修改成已经转化的链接
          components.splice(i + 1, 0, { content: content.slice(index + match.length) }); // 在该组成部分后插入一个内容为匹配文本之后的文本的组成部分
        }
      }
    }
  }
  return components.map(c => c.url ? `<a target="_blank" rel="noopener external nofollow noreferrer" href="${encodeHTML(c.url)}">${encodeHTML(c.content)}</a>` : encodeHTML(c.content)).join('');
};
export const toBV = (aid: bigint | number | string): string => { // AV 号转 BV 号，改编自 https://www.zhihu.com/question/381784377/answer/1099438784
  const xorCode = 23442827791579n, maxAid = 1n << 51n,
        alphabet = 'FcwAPNKTMug3GV5Lj7EJnHpWsx4tb8haYeviqBz6rkCy12mUSDQX9RdoZf',
        encodeMap = [8, 7, 0, 5, 1, 3, 2, 4, 6], bvid = [], base = BigInt(alphabet.length);
  let t = (maxAid | BigInt(aid)) ^ xorCode;
  for (const n of encodeMap) {
    bvid[n] = alphabet[Number(t % base)];
    t /= base;
  }
  return `BV1${bvid.join('')}`;
};
export const toAV = (bvid: string): bigint => { // BV 号转 AV 号，改编自 https://www.zhihu.com/question/381784377/answer/1099438784
  if (!/^[Bb][Vv]1[1-9A-HJ-NP-Za-km-z]{9}$/.test(bvid)) throw new TypeError('Invalid BV number');
  const xorCode = 23442827791579n, maskCode = (1n << 51n) - 1n,
        alphabet = 'FcwAPNKTMug3GV5Lj7EJnHpWsx4tb8haYeviqBz6rkCy12mUSDQX9RdoZf',
        decodeMap = [6, 4, 2, 3, 1, 5, 0, 7, 8], base = BigInt(alphabet.length);
  let t = 0n;
  for (const n of decodeMap) {
    const index = BigInt(alphabet.indexOf(bvid[n + 3]));
    t = t * base + index;
  }
  return (t & maskCode) ^ xorCode;
};
const makeRequest = async <T> (session: Session, requestUrl: url, options: { method?: string; params?: Record<string, unknown>; includePlatformInfo?: boolean; wbiSign?: boolean; headers?: Record<string, string>; withCookie?: boolean | undefined; body?: BodyInit; retries?: boolean | number; timeout?: boolean | number; callback?: (args: { method: string; url: url; resp: Response; respStartTime: millisecondLevelTimestamp; respEndTime: millisecondLevelTimestamp }) => T } = {}): Promise<NonNullable<T> | Response> => { // 发送请求到服务器
  const initialUrlObj = new URL(requestUrl),
        method = typeof options.method === 'string' ? options.method.toUpperCase() : 'GET',
        headers = options.withCookie ? loginHeaders : normalHeaders,
        retries = options.retries === true ? 3 : options.retries === false ? 1 : options.retries ?? (['GET', 'HEAD', 'OPTIONS'].includes(method) ? 3 : 1), // 重试次数
        timeout = options.timeout === true ? 10000 : options.timeout === false ? Infinity : options.timeout ?? 10000; // 超时时间

  if (options.params) { // 请求参数
    for (const [name, value] of Object.entries(options.params)) {
      initialUrlObj.searchParams.set(name, String(value));
    }
  }
  if (options.headers) { // 请求标头
    for (const [name, value] of Object.entries(options.headers)) {
      headers.set(name, value);
    }
  }

  if (options.includePlatformInfo) { // 包含平台标识信息
    initialUrlObj.searchParams.set('build', '0');
    initialUrlObj.searchParams.set('mobi_app', 'web');
    if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(method) && (options.body instanceof URLSearchParams || options.body instanceof FormData)) {
      options.body.set('build', '0');
      options.body.set('mobi_app', 'web');
    }
  }
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(method)) { // 请求使用的是修改方法，就添加 csrf
    initialUrlObj.searchParams.set('csrf_token', csrf);
    initialUrlObj.searchParams.set('csrf', csrf);
    if (options.body instanceof URLSearchParams || options.body instanceof FormData) {
      options.body.set('csrf_token', csrf);
      options.body.set('csrf', csrf);
    }
  }

  for (let i = 1; i <= retries; i++) { // 多次尝试请求，若请求失败，则再次请求
    const urlObj = new URL(initialUrlObj);

    if (options.wbiSign) { // 使用 Wbi 签名
      urlObj.searchParams.set('gaia_source', 'main_web');
      if (!urlObj.searchParams.has('platform')) urlObj.searchParams.set('platform', 'web');
      urlObj.search = await encodeWbi(session, urlObj.search);
    }

    try {
      const respStartTime = Date.now(),
            resp = await fetch(urlObj, { method, headers, body: options.body ?? null, keepalive: true, signal: timeout === Infinity ? session.abortSignal : AbortSignal.any([AbortSignal.timeout(timeout), session.abortSignal]) });
      const respEndTime = Date.now();

      if (typeof options.callback === 'function') {
        const result = options.callback({ method, url: urlObj.href, resp, respStartTime, respEndTime });
        if (result) return result;
      }

      return resp;
    } catch (e) {
      if (!session.abortSignal.aborted && i < retries) { // 请求次数小于尝试次数，就在 1 秒后再次尝试请求
        await new Promise(r => { setTimeout(r, 1000); });
      } else { // 请求次数已经达到了尝试次数，就结束请求
        throw e;
      }
    }
  }
  throw new TypeError(`${method} ${requestUrl} fetch failed`); // 理论上，如果 retries 参数有效，就永远无法执行这行代码
};
export const callAPI = (session: Session, requestUrl: url, options?: Parameters<typeof makeRequest>[2]): Promise<unknown> => makeRequest(session, requestUrl, { // 调用 API
  ...options,
  callback: async ({ method, url: requestedUrl, resp, respStartTime, respEndTime }) => {
    if (!resp.ok) { // 服务器返回了表示错误的 HTTP 状态码
      session.upstreamServerResponseInfo.push({ url: requestedUrl, method, type: 'json', startTime: respStartTime, endTime: respEndTime, status: resp.status, code: null, message: null });
      if (resp.status === 412) {
        return { code: -412, message: '请求被拦截', data: null };
      } else {
        throw new TypeError(`${method} ${requestedUrl} HTTP status: ${resp.status}`);
      }
    }

    const json = <{ code: number; message: string; [key: string]: unknown }> JSONParse(await resp.text());
    session.upstreamServerResponseInfo.push({ url: requestedUrl, method, type: 'json', startTime: respStartTime, endTime: respEndTime, status: resp.status, code: json.code, message: json.message });

    return json;
  },
});
export const request = (session: Session, requestUrl: url, options?: string | (Parameters<typeof makeRequest>[2] & { responseType?: string })): Promise<Response> => { // 请求其他类型数据
  const optionsArg = typeof options === 'string' ? { responseType: options } : options ?? {};
  return <Promise<Response>> makeRequest(session, requestUrl, {
    ...optionsArg,
    callback: ({ method, url: requestedUrl, resp, respStartTime, respEndTime }) => {
      session.upstreamServerResponseInfo.push({ url: requestedUrl, method, type: optionsArg.responseType || null, startTime: respStartTime, endTime: respEndTime, status: resp.status });
    },
  });
};
export const getVidType = (vid: string | null): { type: -1; vid: undefined } | { type: 1; vid: string } | { type: 2 | 3 | 4; vid: bigint } => { // 判断编号类型
  if (typeof vid !== 'string' || !vid) return { type: -1, vid: undefined };
  if (/^av\d+$/i.test(vid) && BigInt(vid.slice(2)) > 0) { // 判断编号是否为前缀为 “av” 的 AV 号
    return { type: 1, vid: toBV(vid.slice(2)) };
  } else if (/^\d+$/.test(vid) && BigInt(vid) > 0) { // 判断编号是否为不带前缀的 AV 号
    return { type: 1, vid: toBV(vid) };
  } else if (/^[Bb][Vv]1[1-9A-HJ-NP-Za-km-z]{9}$/.test(vid)) { // 判断编号是否为 BV 号
    return { type: 1, vid: `BV${vid.slice(2)}` };
  } else if (/^md\d+$/i.test(vid) && BigInt(vid.slice(2)) > 0) { // 判断编号是否为 mdid
    return { type: 2, vid: BigInt(vid.slice(2)) };
  } else if (/^ss\d+$/i.test(vid) && BigInt(vid.slice(2)) > 0) { // 判断编号是否为 ssid
    return { type: 3, vid: BigInt(vid.slice(2)) };
  } else if (/^ep\d+$/i.test(vid) && BigInt(vid.slice(2)) > 0) { // 判断编号是否为 epid
    return { type: 4, vid: BigInt(vid.slice(2)) };
  } else { // 编号无效
    return { type: -1, vid: undefined };
  }
};
export const encodeWbi = async (session: Session, query?: ConstructorParameters<typeof URLSearchParams>[0]): Promise<string> => { // 对请求参数进行 Wbi 签名
  const keys = await getWbiKeys(session);
  const mixinKey = [46, 47, 18, 2, 53, 8, 23, 32, 15, 50, 10, 31, 58, 3, 45, 35, 27, 43, 5, 49, 33, 9, 42, 19, 29, 28, 14, 39, 12, 38, 41, 13, 37, 48, 7, 16, 24, 55, 40, 61, 26, 17, 0, 1, 60, 51, 30, 4, 22, 25, 54, 21, 56, 59, 6, 63, 57, 62, 11, 36, 20, 34, 44, 52]
          .reduce((accumulator, n) => accumulator + (keys.imgKey + keys.subKey)[n], '').slice(0, 32), // 对 imgKey 和 subKey 进行字符顺序打乱编码
        params = new URLSearchParams(query);
  params.append('wts', Math.floor(Date.now() / 1000).toString()); // 添加 wts 字段
  params.sort(); // 按照键名排序参数
  params.append('w_rid', md5(params.toString() + mixinKey)); // 计算 w_rid
  return params.toString();
};
export const getWbiKeys = async (session: Session, noCache?: boolean): Promise<WbiKeys> => { // 获取最新的 img_key 和 sub_key
  const redis = Redis.fromEnv();

  if (!noCache && !wbiKeys) wbiKeys = <WbiKeys> await redis.get('wbiKeys');
  if (noCache || Math.floor(wbiKeys.updatedTimestamp / 3600000) !== Math.floor(Date.now() / 3600000)) {
    const ujson = <APIResponse<NavData>> await callAPI(session, 'https://api.bilibili.com/x/web-interface/nav', { withCookie: true });
    wbiKeys.mid = ujson.data.mid;
    wbiKeys.imgKey = /.*\/(?<key>[^.]+)\.?/.exec(ujson.data.wbi_img.img_url)?.groups?.key || '7cd084941338484aae1ad9425b84077c';
    wbiKeys.subKey = /.*\/(?<key>[^.]+)\.?/.exec(ujson.data.wbi_img.sub_url)?.groups?.key || '4932caff0ff746eab6f01bf08b70ac45';
    loginHeaders.set('Cookie', `SESSDATA=${sessionData}; bili_jct=${csrf}; DedeUserID=${wbiKeys.mid}`); // 设置 DedeUserID Cookie
    wbiKeys.updatedTimestamp = Date.now();
    waitUntil(redis.set('wbiKeys', wbiKeys));
  } else {
    loginHeaders.set('Cookie', `SESSDATA=${sessionData}; bili_jct=${csrf}; DedeUserID=${wbiKeys.mid}`);
  }

  return wbiKeys;
};
