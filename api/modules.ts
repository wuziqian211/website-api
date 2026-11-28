import type { numericString, InternalAPIResponse, SeeUploadResponse, InternalAPIImageUploadData } from '../assets/types.d.ts';
import type { BodyInit } from 'undici-types';

interface HashInfo {
  h: string;
  s: numericString;
}

import { geolocation } from '@vercel/functions';
import { Redis } from '@upstash/redis';
import * as utils from '../assets/utils.js';

export default {
  async fetch(req: Request): Promise<Response> {
    const { promise, resolve } = Promise.withResolvers<Response>(),
          session = utils.initialize(req, { acceptedResponseTypes: [0, 1] }, resolve),
          { params, responseHeaders, responseType, isResponseTypeSpecified } = session;

    try {
      const sendJSON = <T>(status: number, data: InternalAPIResponse<T>): void => resolve(utils.sendJSON(session, status, data)),
            send = (status: number, data: BodyInit): void => resolve(utils.send(session, status, data));

      if (responseType === 1) {
        switch (params.get('id')) {
          case 'friends': // 对直接访问 /api/modules?id=friends 的浏览器发送重定向的回应
            resolve(utils.redirect(session, isResponseTypeSpecified ? 308 : 307, 'https://www.yumeharu.top/friends/', !isResponseTypeSpecified));
            break;
          default:
            resolve(utils.send404(session, !isResponseTypeSpecified));
        }
      } else {
        switch (params.get('id')) {
          case 'friends': { // 朋友们（已弃用，数据由网站构建时抓取）
            responseHeaders.set('Cache-Control', 's-maxage=86400, stale-while-revalidate');
            sendJSON(200, { code: 0, message: 'OK', data: { n: [], d: [], m: 0 }, extInfo: { dataLength: 0, dataSource: '', dataModifiedTime: 0 } });
            break;
          }
          case 'blocked': { // 可能被屏蔽的域名
            const { country } = geolocation(req);
            let blocked = '';
            if (country === 'CN') { // 在中国内地（不含港澳台地区）
              blocked = '^(?:(?:.+\\.)?(?:google\\.com|youtube\\.com|facebook\\.com|wikipedia\\.org|twitter\\.com|x\\.com|reddit\\.com|blogspot\\.com|openai\\.com|chatgpt\\.com|instagram\\.com|twitch\\.tv|tiktok\\.com|whatsapp\\.com|telegram\\.org|nicovideo\\.jp|archive\\.org|discord\\.com|disqus\\.com|pixiv\\.net|vercel\\.app|yande\\.re)|cdn\\.jsdelivr\\.net)$';
            }
            responseHeaders.set('Cache-Control', 's-maxage=3600, stale-while-revalidate=82800');
            sendJSON(200, { code: 0, message: 'OK', data: { blocked }, extInfo: { country } });
            break;
          }
          case 'upload': { // 上传图片
            if (req.method === 'POST' && req.headers.get('content-type')?.split(';', 1)[0] === 'application/octet-stream') {
              const file = await req.blob();
              if (file.size) {
                const body = new FormData();
                body.set('file', file);
                body.set('is_private', 0);
                const resp = await utils.request(session, 'https://s.ee/api/v1/file/upload', { method: 'POST', headers: { Authorization: process.env.seeApiKey! }, body, responseType: 'json' });
                if (resp.ok) {
                  const json = <SeeUploadResponse> await resp.json();
                  if (json.code === 200) {
                    sendJSON<InternalAPIImageUploadData>(200, { code: 0, message: 'OK', data: { filename: json.data.filename, url: json.data.url, size: json.data.size, width: json.data.width, height: json.data.height } });
                  } else {
                    sendJSON(400, { code: -400, message: `${json.code}: ${json.message}`, data: null, extInfo: { errType: 'upstreamServerInvalidRequest' } });
                  }
                } else {
                  sendJSON(500, { code: -500, message: 'upload image failed', data: null, extInfo: { errType: 'upstreamServerRespError' } });
                }
              } else {
                sendJSON(400, { code: -400, message: '请求错误', data: null, extInfo: { errType: 'internalServerInvalidRequest' } });
              }
            } else if (req.method === 'OPTIONS') {
              send(204, null);
            } else {
              sendJSON(405, { code: -405, message: 'method not allowed', data: null, extInfo: { errType: 'internalServerInvalidRequest' } });
            }
            break;
          }
          case 'qmimg': {
            const hash = params.get('h');
            if (hash && /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/.test(hash)) {
              const redis = Redis.fromEnv(), hashes = <HashInfo[]> await redis.get('hashes');
              const hashInfo = hashes.find(h => h.h === hash);
              if (hashInfo) {
                const resp = await fetch(`https://q1.qlogo.cn/headimg_dl?dst_uin=${hashInfo.s}&spec=4`);
                if (resp.ok) {
                  responseHeaders.set('Cache-Control', 's-maxage=300, stale-while-revalidate=3300');
                  responseHeaders.set('Content-Type', resp.headers.get('Content-Type')!);
                  send(200, resp.body);
                } else {
                  sendJSON(404, { code: -404, message: 'cannot fetch image', data: null, extInfo: { errType: 'upstreamServerRespError' } });
                }
              } else {
                sendJSON(404, { code: -404, message: 'hash not found', data: null, extInfo: { errType: 'internalServerNoData' } });
              }
            } else {
              sendJSON(400, { code: -400, message: '请求错误', data: null, extInfo: { errType: 'internalServerInvalidRequest' } });
            }
            break;
          }
          default:
            sendJSON(400, { code: -400, message: '请求错误', data: null, extInfo: { errType: 'internalServerInvalidRequest' } });
        }
      }
    } catch (e) {
      resolve(utils.send500(session, e));
    }

    return promise;
  },
};
