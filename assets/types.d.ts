// 类型定义
// 1. 通用类型
/** 用数字表示的逻辑值 */
export type booleanNumber = 0 | 1;

/** 仅含有纯数字的字符串 */
export type numericString = `${number}`;

/** 可能超出 JS 安全整数范围的数字 */
export type largeNumber = bigint | number;

/** 网页链接 */
export type url = string;

/** 秒级时间戳 */
export type secondLevelTimestamp = number;

/** 毫秒级时间戳 */
export type millisecondLevelTimestamp = number;

/** 微秒级时间戳 */
export type microsecondLevelTimestamp = number;

/** 十六进制颜色代码 */
export type hexColor = `#${string}`;

/** 回复 HTML 时的数据 */
export interface SendHTMLData {
  /** 页面标题 */
  title: string;
  /** 页面图标链接 */
  appleTouchIcon?: url;
  /** 是否使用新样式 */
  newStyle?: boolean;
  /** 图片背景链接 */
  imageBackground?: url;
  /** 页面描述 */
  desc?: string;
  /** 页面主体内容 */
  body: string;
}

/** 上游服务器返回的信息 */
export type ResponseInfo = {
  /** 请求的上游服务器 URL */
  url: url;
  /** 请求方法 */
  method: string;
  /** 响应类型 */
  type: 'json';
  /** 请求开始的时间戳 */
  startTime: millisecondLevelTimestamp;
  /** 请求结束的时间戳 */
  endTime: millisecondLevelTimestamp;
  /** HTTP 状态码 */
  status: number;
  /** 返回值 */
  code: number | null;
  /** 错误信息 */
  message: string | null;
} | {
  /** 请求的上游服务器 URL */
  url: url;
  /** 请求方法 */
  method: string;
  /** 响应类型 */
  type: string | null;
  /** 请求开始的时间戳 */
  startTime: millisecondLevelTimestamp;
  /** 请求结束的时间戳 */
  endTime: millisecondLevelTimestamp;
  /** HTTP 状态码 */
  status: number;
};

/** 内部 API 返回的 JSON 数据结构 */
export interface InternalAPIResponse<T> {
  /** 返回值 */
  code: number;
  /** 错误信息 */
  message: string;
  /** 回复数据本体 */
  data: T;
  /** 扩展信息 */
  extInfo?: {
    /** 错误类型 */
    errType?: string;
    /** 上游服务器返回的信息 */
    upstreamServerResponseInfo?: upstreamServerResponseInfo[];
    /** 调用 API 所耗时间 */
    apiExecTime?: number;
    /** 请求的 ID */
    requestId?: string;
    /** 其他字段 */
    [key: string]: unknown;
  };
}

/** B 站 API 返回的 JSON 数据结构 */
export interface APIResponse<T> {
  /** 返回值 */
  code: number;
  /** 错误信息 */
  message: string;
  ttl: number;
  /** 信息本体 */
  data: T;
}

// JSON Stage 4 接口定义（microsoft/TypeScript#61330、#63248）
/**
 * Represents a "raw JSON" object created by `JSON.rawJSON()`.
 *
 * Raw JSON objects are frozen, null-prototype objects that carry pre-serialized
 * JSON text.  When encountered by `JSON.stringify()`, the `rawJSON` property
 * value is emitted verbatim instead of the usual serialization.
 *
 * @see {@link https://tc39.es/proposal-json-parse-with-source/ TC39 proposal-json-parse-with-source}
 */
interface RawJSON {
  readonly rawJSON: string;
}

export interface JSON_ extends JSON {
  /**
   * Converts a JavaScript Object Notation (JSON) string into an object.
   * @param text A valid JSON string.
   * @param reviver A function that transforms the results. This function is called for each member of the object.
   * If a member contains nested objects, the nested objects are transformed before the parent object is.
   * For each value, the reviver also receives a `context` object. When the property is unmodified and its value is
   * primitive, `context` has a `source` property containing the original JSON text of that value.
   */
  parse(text: string, reviver: (this: unknown, key: string, value: unknown, context: { source?: string }) => unknown): unknown;

  /**
   * Creates a "raw JSON" object containing a piece of JSON text.
   * When serialized with `JSON.stringify()`, the raw text is emitted verbatim.
   * @param text A valid JSON string representing a primitive value (string, number, boolean, or null).
   * @throws {SyntaxError} If `text` is not valid JSON or represents an object or array.
   */
  rawJSON(text: string): RawJSON;

  /**
   * Returns whether the provided value is a raw JSON object created by `JSON.rawJSON()`.
   * @param value The value to test.
   */
  isRawJSON(value: unknown): value is RawJSON;
}

// 2. 用户信息相关
/** 性别 */
type sex = '男' | '女' | '保密';

/** 认证类型 */
type officialType = -1/* 无认证 */ | 0/* UP 主认证 */ | 1/* 机构认证 */;

/** 认证角色 */
type officialRole = 0/* 无 */ | 1/* 知名 UP 主 */ | 2/* 身份认证（大 V 达人） */ | 3/* 企业 */ | 4/* 组织 */ | 5/* 媒体 */ | 6/* 政府 */ | 7/* 专业（领域）认证 */ | 8/* 职业资质信息认证 */ | 9/* 社会知名人士 */;

/** 大会员类型 */
type VIPType = 0/* 无大会员 */ | 1/* 年度以下大会员 */ | 2/* 年度及以上大会员 */;

/** 大会员角色 */
type VIPRole = 0/* 无 */ | 1/* 月度 */ | 3/* 年度 */ | 7/* 十年 */ | 15/* 百年 */;

/** 等级 */
type level = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** 下一等级对应经验值 */
type levelNextExp = 1 | 200 | 1500 | 4500 | 10800 | 28800 | -1;

/** 当前等级对应经验值 */
type levelCurrentMin = 0 | 1 | 200 | 1500 | 4500 | 10800 | 28800;

/** 头像框信息 */
interface PendantInfo {
  pid: number;
  name: string;
  image: url;
  expire: 0;
  image_enhance: url;
  image_enhance_frame: url;
  n_pid: number;
}

/** 勋章信息 */
interface NameplateInfo {
  nid: number;
  name: string;
  image: url;
  image_small: url;
  level: string;
  condition: string;
}

/** 认证信息 */
interface OfficialVerifyInfo {
  /** 认证类型 */
  role: officialRole;
  /** 认证信息 */
  title: string;
  /** 认证备注 */
  desc: string;
  /** 是否认证 */
  type: officialType;
}

/** 大会员信息 */
interface VIPInfo {
  /** 会员类型 */
  type: VIPType;
  /** 会员状态 */
  status: booleanNumber;
  /** 会员过期时间 */
  due_date: millisecondLevelTimestamp;
  /** 支付类型 */
  vip_pay_type: 0 | 1;
  theme_type: 0;
  /** 会员标签 */
  label: {
    path: url;
    /** 会员类型文案 */
    text: string;
    /** 会员标签 */
    label_theme: string;
    /** 会员标签文字颜色 */
    text_color: '' | hexColor;
    bg_style: 0 | 1;
    /** 会员标签背景颜色 */
    bg_color: '' | hexColor;
    /** 会员标签边框颜色 */
    border_color: '' | hexColor;
    use_img_label: true;
    img_label_uri_hans: url;
    img_label_uri_hant: url;
    /** 大会员牌子图片（简体版） */
    img_label_uri_hans_static: url;
    /** 大会员牌子图片（繁体版） */
    img_label_uri_hant_static: url;
    label_id: number;
    label_goto: null | { mobile: url; pc_web: url };
    img_label_uri_i18n: url;
    img_label_uri_i18n_static: url;
    label_type: number;
  };
  /** 是否显示会员图标 */
  avatar_subscript: 0 | 1 | 2;
  /** 会员昵称颜色 */
  nickname_color: '' | hexColor;
  /** 大会员类型 */
  role: VIPRole;
  /** 大会员角标地址 */
  avatar_subscript_url: url;
  /** 电视大会员状态 */
  tv_vip_status: booleanNumber;
  /** 电视大会员支付类型 */
  tv_vip_pay_type: 0 | 1;
  /** 电视大会员过期时间 */
  tv_due_date: secondLevelTimestamp;
  /** 大会员角标信息 */
  avatar_icon: { icon_type?: number; icon_resource: {} };
  ott_info: { vip_type: number; pay_type: number; pay_channel_id: string; status: number; overdue_time: secondLevelTimestamp };
  super_vip: { is_super_vip: boolean };
}

interface NameRenderInfo {
  colors_info: { color: { color_day: '' | hexColor; color_night: '' | hexColor }[]; color_ids: numericString[] };
  render_scheme: 'Default' | 'Colorful';
}

interface AttestationInfo {
  type: 0/* 无认证 */ | 1/* 专业认证 */ | 2/* UP 主认证 */ | 3/* 机构认证 */;
  common_info: { title: string; prefix: string; prefix_title: string };
  splice_info: { title: string };
  icon: url;
  desc: string;
}

/** a. 用户名片数据（https://api.bilibili.com/x/web-interface/card） */
export interface UserCardData {
  card: {
    mid: numericString;
    name: string;
    approve: false;
    sex: sex;
    rank: numericString;
    face: url;
    face_nft: booleanNumber;
    face_nft_type: number;
    DisplayRank: numericString;
    regtime: 0;
    spacesta: -2/* 被封禁 */ | 0/* 正常 */;
    birthday: '';
    place: '';
    description: '';
    article: 0;
    attentions: [];
    fans: number;
    friend: number; // 同 attention
    attention: number;
    sign: string;
    level_info: { current_level: level; current_min: 0; current_exp: 0; next_exp: 0 };
    pendant: PendantInfo;
    nameplate: NameplateInfo;
    Official: OfficialVerifyInfo;
    official_verify: { type: officialType; desc: string };
    vip: VIPInfo & { vipType: VIPType; vipStatus: booleanNumber };
    is_senior_member: booleanNumber;
    name_render: null | NameRenderInfo;
  };
  space: { s_img: url; l_img: url }; // 仅当 “photo” 参数为 “true” 时出现
  following: boolean;
  archive_count: number;
  article_count: 0;
  follower: number;
  like_num: number;
}

/** b. 用户信息数据（https://api.bilibili.com/x/space/wbi/acc/info） */
export interface UserInfoData {
  mid: largeNumber;
  name: string;
  sex: sex;
  face: url;
  face_nft: booleanNumber;
  face_nft_type: number;
  sign: string;
  rank: number;
  level: level;
  jointime: 0;
  moral: 0;
  silence: booleanNumber;
  control: booleanNumber;
  coins: 0;
  fans_badge: boolean;
  fans_medal: {
    show: boolean;
    wear: boolean;
    medal: null | {
      level: number;
      guard_level: number;
      medal_color: number;
      medal_name: string;
      medal_color_border: number;
      medal_color_start: number;
      medal_color_end: number;
    };
    detail: null | {
      uid: number;
      medal_color_end: hexColor;
      level: number;
      guard_level: number;
      first_icon: url;
      second_icon: url;
      medal_color_level: hexColor;
      medal_color_name: hexColor;
      medal_level_bg_color: 0;
      medal_name: string;
      medal_id: number;
      medal_color: hexColor;
      medal_color_border: hexColor;
    };
  };
  official: OfficialVerifyInfo;
  vip: VIPInfo;
  pendant: PendantInfo;
  nameplate: NameplateInfo;
  user_honour_info: { mid: 0; colour: null; tags: []; is_latest_100honour: 0 };
  is_followed: boolean;
  top_photo: url;
  sys_notice: {} | { id: number; content: string; url: url; notice_type: 1 | 2; icon: url; text_color: '' | hexColor; bg_color: '' | hexColor };
  live_room: null | {
    roomStatus: booleanNumber;
    liveStatus: booleanNumber;
    url: url;
    title: string;
    cover: url;
    roomid: number;
    roundStatus: booleanNumber;
    broadcast_type: 0;
    watched_show: { switch: boolean; num: number; text_small: string; text_large: string; icon: url; icon_location: ''; icon_web: url };
  };
  birthday: '' | `${number}-${number}`; // 生日隐藏时为空文本
  school: null | { name: string };
  profession: { name: string; department: string; title: string; is_show: booleanNumber };
  tags: null | string[];
  series: { user_upgrade_status: 3; show_upgrade_window: false };
  is_senior_member: booleanNumber;
  mcn_info: null;
  gaia_res_type: 0;
  gaia_data: null;
  is_risk: false;
  elec: {
    show_info: {
      show: boolean;
      state: -1/* 未开通充电功能 */ | 1/* 已开通自定义充电 */ | 2/* 已开通包月、自定义充电 */ | 3/* 已开通高档、自定义充电 */;
      title: '' | '充电' | '充电中';
      icon: url;
      jump_url: url;
      total: number;
      list: null | { pay_mid: largeNumber; rank: number; avatar: url; uname: string }[];
      upower_count_show: boolean;
      long_title: string;
      jump_url_web: url;
    };
  };
  contract: { is_display: false; is_follow_display: false };
  certificate_show: false;
  name_render: null | NameRenderInfo;
  top_photo_v2: { sid: number; l_img: url; l_200h_img: url };
  theme: null;
  attestation: AttestationInfo;
}

/** c. 多用户信息数据（https://api.vc.bilibili.com/x/im/user_infos） */
export interface UsersInfoItem {
  /** mid */
  mid: largeNumber;
  /** 昵称 */
  name: string;
  /** 性别 */
  sex: sex;
  /** 头像 */
  face: url;
  /** 个性签名 */
  sign: string;
  /** 用户权限等级 */
  rank: number;
  /** 等级 */
  level: level;
  /** 封禁状态 */
  silence: booleanNumber;
  /** 大会员信息 */
  vip: VIPInfo;
  pendant: PendantInfo;
  nameplate: NameplateInfo;
  /** 认证信息 */
  official: OfficialVerifyInfo;
  birthday: 0;
  is_fake_account: booleanNumber;
  /** 是否已注销 */
  is_deleted: booleanNumber;
  in_reg_audit: booleanNumber;
  /** 是否为数字藏品头像 */
  face_nft: booleanNumber;
  face_nft_new: booleanNumber;
  /** 是否为硬核会员 */
  is_senior_member: booleanNumber;
  digital_id: string;
  digital_type: number;
  attestation: AttestationInfo;
  expert_info: { title: string; state: number; type: number; desc: string };
  honours: { mid: 0; colour: { dark: '' | hexColor; normal: '' | hexColor }; tags: null; is_latest_100honour: 0 };
  name_render: null | NameRenderInfo;
  handle: string;
  json_ava: Record<string, unknown>; // 待补充
}
export type UsersInfoData = UsersInfoItem[];

/** d. “获取哔哩哔哩用户信息” 接口回应的单用户数据（/api/getuser） */
export interface InternalAPIGetUserInfoData {
  mid: largeNumber;
  name: string;
  approve: false;
  sex: '' | sex;
  face: url;
  face_nft: booleanNumber;
  face_nft_type: number;
  sign: string;
  description: '';
  rank: number;
  DisplayRank: numericString;
  level: null | level;
  jointime: 0;
  regtime: 0;
  spacesta: UserCardData['spacesta'];
  place: '';
  moral: 0;
  silence: booleanNumber;
  control: booleanNumber;
  coins: 0;
  article: 0;
  attentions: UserCardData['attentions'];
  fans: null | number;
  friend: null | number;
  attention: null | number;
  following: null | number;
  follower: null | number;
  level_info: UserCardData['level_info'];
  fans_badge: boolean;
  fans_medal: UserInfoData['fans_medal'];
  official: UserInfoData['official'];
  official_verify: UserCardData['official_verify'];
  vip: UserInfoData['vip'];
  pendant: UserInfoData['pendant'];
  nameplate: UserInfoData['nameplate'];
  user_honour_info: UserInfoData['user_honour_info'];
  is_followed: false;
  top_photo: url;
  sys_notice: UserInfoData['sys_notice'];
  live_room: UserInfoData['live_room'];
  birthday: string;
  school: UserInfoData['school'];
  profession: UserInfoData['profession'];
  tags: UserInfoData['tags'];
  series: UserInfoData['series'];
  is_senior_member: booleanNumber;
  mcn_info: null;
  gaia_res_type: 0;
  gaia_data: null;
  is_risk: false;
  elec: UserInfoData['elec'];
  contract: UserInfoData['contract'];
  certificate_show: false;
  name_render: UserInfoData['name_render'];
  top_photo_v2: UserInfoData['top_photo_v2'];
  theme: null;
  attestation: UserInfoData['attestation'];
  Official?: undefined;
}

/** e. “获取哔哩哔哩用户信息” 接口回应的多用户数据（/api/getuser） */
export type InternalAPIGetUsersInfoData = Record<numericString, UsersInfoItem>;

// 3. 视频信息相关
/** 视频清晰度 */
export type quality = 6/* 240P */ | 16/* 360P */ | 32/* 480P */ | 64/* 720P */ | 74/* 720P60 */ | 80/* 1080P */ | 100/* 智能修复 */ | 112/* 1080P+ */ | 116/* 1080P60 */ | 120/* 4K */ | 125/* HDR */ | 126/* 杜比视界 */ | 127/* 8K */ | 129/* HDR Vivid */;

/** 视频版权类型 */
type copyright = 1/* 自制 */ | 2/* 转载 */ | 3/* 未选择视频类型或违规投自制 */;

/** 视频分辨率信息 */
interface Dimension {
  width: number;
  height: number;
  rotate: booleanNumber;
}

/** 分页信息 */
type PageInfo = {
  cid: largeNumber;
  page: number;
  from: 'vupload';
  part: string;
  duration: number;
  vid: '';
  weblink: '';
  dimension: Dimension;
  first_frame?: url;
  ctime?: secondLevelTimestamp;
} | { // 站外视频
  cid: largeNumber;
  page: number;
  from: 'hunan' | 'qq';
  part: string;
  duration: number;
  vid: string;
  weblink: url;
  dimension: Dimension;
  first_frame?: url;
  ctime?: secondLevelTimestamp;
};

/** a. 历史记录数据（https://api.bilibili.com/x/v2/history） */
interface HistoryItem { // 此处仅定义视频信息数据结构
  aid: largeNumber;
  videos: number;
  tid: number;
  tname: string;
  copyright: copyright;
  pic: url;
  title: string;
  pubdate: secondLevelTimestamp;
  ctime: secondLevelTimestamp;
  desc: string;
  state: number;
  duration: number;
  mission_id?: number;
  rights: {
    bp: booleanNumber;
    elec: booleanNumber;
    download: booleanNumber;
    movie: booleanNumber;
    pay: booleanNumber;
    hd5: booleanNumber;
    no_reprint: booleanNumber;
    autoplay: booleanNumber;
    ugc_pay: booleanNumber;
    is_cooperation: booleanNumber;
    ugc_pay_preview: booleanNumber;
    no_background: booleanNumber;
    arc_pay: booleanNumber;
    pay_free_watch: booleanNumber;
  };
  owner: { mid: largeNumber; name: string; face: url };
  stat: {
    aid: largeNumber;
    view: number;
    danmaku: number;
    reply: number;
    favorite: number;
    coin: number;
    share: number;
    now_rank: number;
    his_rank: number;
    like: number;
    dislike: 0;
    vt: -1;
    vv: number; // 同 view
    fav_g: 0;
    like_g: 0;
  };
  dynamic: string;
  cid?: largeNumber;
  dimension: Dimension;
  season_id?: number;
  short_link_v2: url;
  up_from_v2?: number;
  first_frame?: url;
  pub_location?: string;
  cover43: url;
  tidv2: number;
  tnamev2: string;
  pid_v2: number;
  pid_name_v2: string;
  favorite: boolean;
  type: 3/* 视频 */;
  sub_type: 0;
  device: number;
  page?: PageInfo;
  count?: number;
  progress: number;
  view_at: secondLevelTimestamp;
  kid: number;
  business: 'archive';
  redirect_link: url;
  bvid: string;
}
export type HistoryData = HistoryItem[];

/** b. 视频信息数据（https://api.bilibili.com/x/web-interface/wbi/view） */
export interface VideoInfoData {
  bvid: string;
  aid: largeNumber;
  videos: number;
  tid: number;
  tid_v2: number;
  tname: string;
  tname_v2: string;
  copyright: copyright;
  pic: url;
  title: string;
  pubdate: secondLevelTimestamp;
  ctime: secondLevelTimestamp;
  desc: string;
  desc_v2: ({ raw_text: string; type: 1; biz_id: 0 } | { raw_text: string; type: 2; biz_id: number })[];
  state: number;
  duration: number;
  forward?: number; // 仅视频撞车时有此项
  mission_id?: number; // 仅参加活动时有此项
  rights: {
    bp: booleanNumber;
    elec: booleanNumber;
    download: booleanNumber;
    movie: booleanNumber;
    pay: booleanNumber;
    hd5: booleanNumber;
    no_reprint: booleanNumber;
    autoplay: booleanNumber;
    ugc_pay: booleanNumber;
    is_cooperation: booleanNumber;
    ugc_pay_preview: booleanNumber;
    no_background: booleanNumber;
    clean_mode: booleanNumber;
    is_stein_gate: booleanNumber;
    is_360: booleanNumber;
    no_share: booleanNumber;
    arc_pay: booleanNumber;
    free_watch: booleanNumber;
  };
  owner: { mid: largeNumber; name: string; face: url };
  stat: {
    aid: largeNumber;
    view: number;
    danmaku: number;
    reply: number;
    favorite: number;
    coin: number;
    share: number;
    now_rank: number;
    his_rank: number;
    like: number;
    dislike: 0;
    evaluation: '' | `${number}.${number}分`;
    vt: 0;
  };
  argue_info: { argue_msg: string; argue_type: number; argue_link: url };
  dynamic: string;
  cid: largeNumber;
  dimension: Dimension;
  season_id?: number;
  premiere: null;
  teenage_mode: booleanNumber;
  is_chargeable_season: boolean;
  is_story: boolean;
  is_upower_exclusive: boolean;
  is_upower_play: boolean;
  is_upower_preview: boolean;
  enable_vt: 0;
  vt_display: '';
  is_upower_exclusive_with_qa: boolean;
  is_hua_sheng: boolean;
  no_cache: boolean;
  pages: PageInfo[];
  subtitle: {
    allow_submit: boolean;
    list: {
      id: number;
      lan: string;
      lan_doc: string;
      is_lock: boolean;
      subtitle_url: '';
      type: number;
      id_str: numericString;
      ai_type: number;
      ai_status: number;
      subtitle_height: null;
      author: { mid: 0; name: ''; sex: ''; face: ''; sign: ''; rank: 0; birthday: 0; is_fake_account: 0; is_deleted: 0; in_reg_audit: 0; is_senior_member: 0; name_render: null; handle: '' };
    }[];
  };
  staff?: { // 仅合作视频
    mid: largeNumber;
    title: string;
    name: string;
    face: url;
    vip: VIPInfo;
    official: OfficialVerifyInfo;
    follower: number;
    label_style: 0/* 普通 */ | 1/* 赞助商 */;
  }[];
  ugc_season?: {
    id: number;
    title: string;
    cover: url;
    mid: largeNumber;
    intro: string;
    sign_state: number;
    attribute: number;
    sections: {
      season_id: number;
      id: number;
      title: string;
      type: number;
      episodes: {
        season_id: number;
        section_id: number;
        id: number;
        aid: largeNumber;
        cid: largeNumber;
        title: string;
        attribute: number;
        arc: {
          aid: largeNumber;
          videos: 0;
          type_id: 0;
          type_name: '';
          copyright: 0;
          pic: url;
          title: string;
          pubdate: secondLevelTimestamp;
          ctime: secondLevelTimestamp;
          desc: '';
          state: number;
          duration: number;
          rights: { bp: booleanNumber; elec: booleanNumber; download: booleanNumber; movie: booleanNumber; pay: booleanNumber; hd5: booleanNumber; no_reprint: booleanNumber; autoplay: booleanNumber; ugc_pay: booleanNumber; is_cooperation: booleanNumber; ugc_pay_preview: booleanNumber; arc_pay: booleanNumber; free_watch: booleanNumber };
          author: { mid: largeNumber; name: string; face: url };
          stat: { aid: largeNumber; view: number; danmaku: number; reply: number; fav: number; coin: number; share: number; now_rank: number; his_rank: number; like: number; dislike: 0; evaluation: ''; argue_msg: string; vt: 0; vv: number };
          dynamic: '';
          dimension: { width: 0; height: 0; rotate: 0 };
          desc_v2: null;
          is_chargeable_season: boolean;
          is_blooper: boolean;
          enable_vt: 0;
          vt_display: '';
          type_id_v2: 0;
          type_name_v2: '';
          is_lesson_video: booleanNumber;
        };
        page: PageInfo;
        bvid: string;
        pages: PageInfo[];
      }[];
    }[];
    stat: {
      season_id: number;
      view: number;
      danmaku: number;
      reply: number;
      fav: number;
      coin: number;
      share: number;
      now_rank: number;
      his_rank: number;
      like: number;
      vt: 0;
      vv: 0;
    };
    ep_count: number;
    season_type: number;
    is_pay_season: boolean;
    enable_vt: 0;
  };
  is_season_display: boolean;
  user_garb: { url_image_ani_cut: url };
  honor_reply: {} | {
    honor: ({
      aid: largeNumber;
      type: 1/* 入站必刷收录 */ | 3/* 全站排行榜最高第?名 */ | 4/* 热门 */;
      desc: string;
      weekly_recommend_num: 0;
    } | {
      aid: largeNumber;
      type: 2/* 第?期每周必看 */;
      desc: string;
      weekly_recommend_num: number;
    })[];
  };
  like_icon: url;
  need_jump_bv: boolean;
  disable_show_up_info: boolean;
  is_story_play: booleanNumber;
  is_view_self: boolean;
}

/** c. 视频播放地址数据（https://api.bilibili.com/x/player/wbi/playurl） */
export interface VideoPlayUrlData {
  from: 'local';
  result: 'suee';
  message: '';
  quality: quality;
  format: string;
  timelength: number;
  accept_format: string;
  accept_description: string[];
  accept_quality: quality[];
  video_codecid: 7/* AVC */ | 12/* HEVC */ | 13/* AV1 */;
  seek_param: 'start';
  seek_type: 'second' | 'offset';
  durl: {
    order: number;
    length: number; // 单位为毫秒
    size: number; // 单位为字节
    ahead: '';
    vhead: '';
    url: url;
    backup_url: null | url[];
  }[];
  support_formats: {
    quality: quality;
    format: string;
    new_description: string;
    display_desc: string;
    superscript: string;
    codecs: null | string[];
    can_watch_qn_reason: booleanNumber;
    limit_watch_reason: booleanNumber;
    report: {};
  }[];
  high_format: null;
  last_play_time: number;
  last_play_cid: largeNumber;
  view_info: null;
  play_conf: { is_new_description: boolean };
  cur_language: string;
  cur_production_type: number;
  auto_qn_resp: { dyeid: string };
}

/** d. “获取哔哩哔哩视频 / 剧集 / 番剧信息” 接口回应数据（/api/getvideo） */
export interface InternalAPIGetVideoInfoData {
  bvid: string;
  aid: largeNumber;
  videos: null | number;
  pid: number;
  pid_v2: number;
  pid_name: string;
  pid_name_v2: string;
  tid: number;
  tid_v2: number;
  tname: string;
  tname_v2: string;
  copyright: null | copyright;
  pic: url;
  title: string;
  pubdate: secondLevelTimestamp;
  ctime: secondLevelTimestamp;
  desc: string;
  desc_v2: VideoInfoData['desc_v2'];
  state: null | number;
  duration: null | number;
  forward?: undefined | number;
  mission_id?: undefined | number;
  rights: null | HistoryItem['rights'] | VideoInfoData['rights'];
  owner: VideoInfoData['owner'];
  stat: {
    aid: largeNumber;
    view: null | number;
    danmaku: null | number;
    reply: null | number;
    favorite: null | number;
    coin: null | number;
    share: null | number;
    now_rank: number;
    his_rank: number;
    like: null | number;
    dislike: 0;
    evaluation: '' | `${number}.${number}分`;
    vt: 0;
    vv?: undefined;
  };
  argue_info: VideoInfoData['argue_info'];
  dynamic: string;
  cid: largeNumber;
  dimension: Dimension;
  season_id?: undefined | number;
  premiere: null;
  teenage_mode: booleanNumber;
  is_chargeable_season: boolean;
  is_story: boolean;
  is_upower_exclusive: boolean;
  is_upower_play: boolean;
  is_upower_preview: boolean;
  enable_vt: 0;
  vt_display: '';
  is_upower_exclusive_with_qa: boolean;
  is_hua_sheng: boolean;
  no_cache: boolean;
  pages: {
    cid: largeNumber;
    page: number;
    from: 'vupload' | 'hunan' | 'qq';
    part: string;
    duration: null | number;
    vid: string;
    weblink: url;
    dimension: Dimension;
    first_frame?: undefined | url;
    ctime?: secondLevelTimestamp;
  }[];
  subtitle: null | VideoInfoData['subtitle'];
  staff?: VideoInfoData['staff'];
  ugc_season?: VideoInfoData['ugc_season'];
  is_season_display: boolean;
  user_garb: VideoInfoData['user_garb'];
  honor_reply: VideoInfoData['honor_reply'];
  like_icon: url;
  need_jump_bv: boolean;
  disable_show_up_info: boolean;
  is_story_play: booleanNumber;
  is_view_self: boolean;
  tidv2?: undefined;
  tnamev2?: undefined;
  favorite?: undefined;
  type?: undefined;
  sub_type?: undefined;
  device?: undefined;
  page?: undefined;
  count?: undefined;
  progress?: undefined;
  view_at?: undefined;
  kid?: undefined;
  business?: undefined;
  redirect_link?: undefined;
}

// 4. 番剧信息相关
type mediaType = 1 | 2 | 3 | 4 | 5 | 6 | 7;
type mediaTypeName = '番剧' | '电影' | '纪录片' | '国创' | '电视剧' | '漫画' | '综艺';

/** B 站番剧 API 返回的 JSON 数据结构 */
export interface BangumiAPIResponse<T> {
  /** 返回值 */
  code: number;
  /** 错误信息 */
  message: string;
  /** 信息本体 */
  result?: T;
}

interface AreaInfo {
  id: number;
  name: string;
}

interface RatingInfo {
  count: number;
  score: number;
}

interface EpisodeInfo {
  aid: largeNumber;
  archive_attr?: number;
  badge: string;
  badge_info: { bg_color: '' | hexColor; bg_color_night: '' | hexColor; text: string };
  badge_type?: number;
  bvid?: string;
  cid: largeNumber;
  cover: url;
  dimension?: { height: number; rotate: booleanNumber; width: number };
  duration?: number;
  enable_vt: false;
  ep_id: number;
  from?: string;
  icon_font: { name: 'playdata-square-line@500'; text: string };
  id: number;
  is_view_hide: boolean;
  link: url;
  link_type?: string;
  long_title?: string;
  pub_time: secondLevelTimestamp;
  pv: 0;
  release_date?: '';
  report?: { aid: numericString; ep_title: string; position: ''; season_id: numericString; season_type: numericString; section_id: numericString; section_type: numericString };
  rights?: { allow_dm: booleanNumber; allow_download: booleanNumber; area_limit: booleanNumber; cache_auth: booleanNumber };
  section_type: number;
  share_copy?: string;
  share_url?: url;
  short_link?: url;
  showDrmLoginDialog: boolean;
  show_title?: string;
  skip?: { ed: { end: number; start: number }; op: { end: number; start: number } };
  stat?: { coin: number; danmakus: number; likes: number; play: number; reply: number; vt: 0 };
  stat_for_unity?: {
    coin: number;
    danmaku: { icon: 'danmu-square-line@500'; pure_text: string; text: string; value: number };
    likes: number;
    reply: number;
    vt: { icon: 'playdata-square-line@500'; pure_text: string; text: string; value: number };
  };
  status: number;
  subtitle?: string;
  title: string;
  vid?: '';
}

interface SeasonInfo {
  badge: string;
  badge_info: { bg_color: '' | hexColor; bg_color_night: '' | hexColor; text: string };
  badge_type: number;
  cover: url;
  enable_vt: false;
  horizontal_cover_1610: url;
  horizontal_cover_169: url;
  icon_font: { name: 'playdata-square-line@500'; text: string };
  media_id: number;
  new_ep: { cover: url; id: number; index_show: string };
  season_id: number;
  season_title: string;
  season_type: number;
  stat: { favorites: number; series_follow: number; views: number; vt: 0 };
}

interface SectionInfo {
  attr: number;
  episode_id: 0;
  episode_ids?: number[];
  episodes: EpisodeInfo[];
  id: number;
  report?: { season_id: numericString; season_type: numericString; sec_title: string; section_id: numericString; section_type: numericString };
  title: string;
  type: number;
  type2: 0;
}

/** a. 剧集信息数据（https://api.bilibili.com/pgc/review/user） */
export interface BangumiMediaData {
  media: {
    areas: AreaInfo[];
    cover: url;
    horizontal_picture: url;
    media_id: number;
    new_ep?: { id: number; index: string; index_show: string }; // 剧集失效时不存在此项
    rating?: RatingInfo;
    season_id: number;
    share_url: url;
    title: string;
    type: mediaType;
    type_name: mediaTypeName;
  };
  review?: { is_coin: booleanNumber; is_open: booleanNumber }; // 仅登录时存在此项
}

/** b. 番剧信息数据（https://api.bilibili.com/pgc/view/web/season） */
export interface BangumiSeasonData {
  activity: { head_bg_url: ''; id: number; title: string };
  actors: string;
  alias: '';
  areas: AreaInfo[];
  bkg_cover: url;
  cover: url;
  delivery_fragment_video: false;
  enable_vt: false;
  episodes: EpisodeInfo[];
  evaluate: string;
  freya: { bubble_desc?: string; bubble_show_cnt: number; icon_show: booleanNumber };
  hide_ep_vv_vt_dm: 1;
  icon_font: { name: 'playdata-square-line@500'; text: string };
  jp_title: '';
  link: url;
  media_id: number;
  mode: 2;
  new_ep: { desc: string; id: number; is_new: booleanNumber; title: string };
  payment?: { // 仅付费番剧
    discount: number;
    pay_type: { allow_discount: booleanNumber; allow_pack: booleanNumber; allow_ticket: booleanNumber; allow_time_limit: booleanNumber; allow_vip_discount: booleanNumber; forbid_bb: booleanNumber };
    price: numericString;
    promotion: string;
    tip: string;
    view_start_time: number;
    vip_discount: number;
    vip_first_promotion: string;
    vip_price: numericString;
    vip_promotion: string;
  };
  play_strategy?: { strategies: string[] };
  positive: { id: number; title: string };
  publish: {
    is_finish: booleanNumber;
    is_started: booleanNumber;
    pub_time: `${number}-${number}-${number} ${number}:${number}:${number}`; // YYYY-MM-DD hh:mm:ss
    pub_time_show: string;
    unknow_pub_date: booleanNumber;
    weekday: number;
  };
  rating?: RatingInfo;
  record: string;
  rights: {
    allow_bp: booleanNumber;
    allow_bp_rank: booleanNumber;
    allow_download: booleanNumber;
    allow_review: booleanNumber;
    area_limit: number;
    ban_area_show: booleanNumber;
    can_watch: booleanNumber;
    copyright: 'bilibili' | 'dujia';
    forbid_pre: booleanNumber;
    freya_white: booleanNumber;
    is_cover_show: booleanNumber;
    is_preview: booleanNumber;
    is_sponsor: booleanNumber;
    only_vip_download: booleanNumber;
    resource: '';
    watch_platform: number;
  };
  season_id: number;
  season_title: string;
  seasons: SeasonInfo[];
  section: SectionInfo[];
  series: { display_type: number; series_id: number; series_title: string };
  share_copy: string;
  share_sub_title: string;
  share_url: url;
  show: { wide_screen: booleanNumber };
  show_season_type: number;
  square_cover: url;
  staff: string;
  stat: {
    coins: number;
    danmakus: number;
    favorite: number;
    favorites: number;
    follow_text: string;
    likes: number;
    reply: number;
    share: number;
    views: number;
    vt: 0;
  };
  status: number;
  styles: string[];
  subtitle: string;
  title: string;
  total: number;
  type: mediaType;
  up_info?: {
    avatar: url;
    avatar_subscript_url: url;
    follower: number;
    is_follow: 0;
    mid: largeNumber;
    nickname_color: '' | hexColor;
    pendant: { image: url; name: string; pid: number };
    theme_type: 0;
    uname: string;
    verify_type: officialRole;
    vip_label: { bg_color: '' | hexColor; bg_style: 0 | 1; border_color: '' | hexColor; text: string; text_color: '' | hexColor };
    vip_status: booleanNumber;
    vip_type: VIPType;
  };
  user_status: {
    area_limit: booleanNumber;
    ban_area_show: booleanNumber;
    follow: booleanNumber;
    follow_status: booleanNumber;
    login: booleanNumber;
    pay: booleanNumber;
    pay_pack_paid: booleanNumber;
    progress?: { last_ep_id: number; last_ep_index: string; last_time: number };
    sponsor: booleanNumber;
    vip_info?: { due_date: millisecondLevelTimestamp; status: booleanNumber; type: VIPType }; // 仅登录时存在此项
  };
}

/** c. 番剧播放地址数据（https://api.bilibili.com/pgc/player/web/playurl） */
export interface BangumiPlayUrlData {
  accept_format: string;
  code: 0;
  seek_param: 'start';
  is_preview: booleanNumber;
  fnval: 0 | 1;
  video_project: true;
  fnver: 0;
  type: 'MP4' | 'FLV';
  bp: booleanNumber;
  result: 'suee';
  seek_type: 'second';
  vip_type: VIPType;
  from: 'local';
  video_codecid: 7/* AVC */ | 12/* HEVC */ | 13/* AV1 */;
  record_info: { record_icon: ''; record: string };
  durl: {
    size: number; // 单位为字节
    ahead: '';
    length: number; // 单位为毫秒
    vhead: '';
    backup_url: url[];
    url: url;
    order: number;
    md5: '';
  }[];
  is_drm: false;
  no_rexcode: 0;
  format: 'mp4' | 'flv';
  support_formats: {
    display_desc: string;
    has_preview: boolean;
    sub_description: '';
    superscript: '';
    need_login?: true;
    codecs: null | string[];
    format: 'mp4' | 'flv';
    description: string;
    quality: quality;
    new_description: string;
  }[];
  message: '';
  accept_quality: quality[];
  quality: quality;
  timelength: number;
  durls: [];
  has_paid: boolean;
  vip_status: booleanNumber;
  clip_info_list: { materialNo: 0; start: number; end: number; toastText: '即将跳过片头' | '即将跳过片尾'; clipType: 'CLIP_TYPE_OP' | 'CLIP_TYPE_ED' }[];
  accept_description: string[];
  status: number;
}

// 5. 其他
/** a. 图床接口的回应（https://s.ee/api/v1/file/upload） */
export interface SeeUploadResponse {
  /** Response status code (200 indicates success) */
  code: number;
  /** File upload response */
  data: {
    /** Unique identifier for this file */
    file_id: number;
    /** Image width in pixels (for image files only) */
    width: number;
    /** Image height in pixels (for image files only) */
    height: number;
    /** Original filename as uploaded */
    filename: string;
    /** Filename in storage */
    storename: string;
    /** File size in bytes */
    size: number;
    /** Storage path of the file */
    path: string;
    /** Delete key required to remove this file */
    hash: string;
    /** Direct URL to access/download this file */
    url: url;
    /** URL to delete this file */
    delete: url;
    /** Web page URL where this file can be viewed */
    page: url;
    /** Upload status code (1 = success) */
    upload_status: number;
    mine_type: string;
    /** File upload timestamp (for upload history only) */
    created_at: number;
    thumb_url: url;
  };
  /** Human-readable status message */
  message: string;
  success: boolean;
}

/** b. 导航栏数据（https://api.bilibili.com/x/web-interface/nav） */
export interface NavData { // 此处仅定义部分必要字段
  isLogin: true;
  mid: largeNumber;
  wbi_img: { img_url: url; sub_url: url };
  [key: string]: unknown;
}

/** c. 图片上传接口回应数据（/api/modules?id=upload） */
export interface InternalAPIImageUploadData {
  /** 图片名称 */
  filename: string;
  /** 图片链接 */
  url: string;
  /** 图片大小 */
  size: number;
  /** 图片宽度 */
  width: number;
  /** 图片高度 */
  height: number;
}
