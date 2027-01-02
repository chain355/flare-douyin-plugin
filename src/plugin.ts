import { signDouyinParts } from "./abogus";
import { fetchRealMsToken } from "./mstoken";
import { encodeFormPairs, pickUifid, signWebQuery } from "./websign";

const ORIGIN = "https://www.douyin.com";
const HOST = "www.douyin.com";
// 与 Flare 登录 WebView 的桌面 UA（WebCookieLoginScreen.DESKTOP_LOGIN_USER_AGENT = Chrome/142）保持一致：
// Cookie/msToken 由这个 UA 签发，请求换别的版本会让风控觉得「会话与客户端对不上」。
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
const UA_VERSION = "142.0.0.0";
// a_bogus 的浏览器指纹（17 段：inner|outer|screen|avail|滚动条|平台），按真实 Chrome 形状随机生成一次并持久化。
// 旧版写死 "1920|1080|1920|1080|0|0|...|0|Win32"（后面全是 0）不像真实浏览器，疑似风控诱因之一。
const FP_STORE = "douyinDevice";
const CAPABILITIES = {
  "flare.datasource.timeline/v1": ["page"],
  "flare.datasource.profile/v1": ["byId", "byHandle", "timeline"],
  "flare.datasource.post/v1": ["detail", "context"],
  "flare.datasource.relation/v1": ["state", "mutate"],
  "flare.datasource.search/v1": ["searchPage"],
};
const STORE = "douyinFollowing";
const CACHE_STORE = "douyinTimelineCache";
const CACHE_PREFIX = "a:";
// 单次刷新最多重拉的作者数 + 截止时间：Flare 对插件时间线调用有 30 秒硬超时，
// 连续 3 次超时会把整个插件「暂停」（之后主页/评论全部报 Plugin is paused），所以必须把单次调用压在限额内。
const MAX_FETCH_PER_REFRESH = 12;
const FETCH_CONCURRENCY = 4;
const REFRESH_DEADLINE_MS = 10_000;
// 单个 HTTP 请求的超时：请求挂死时快速失败并回退缓存，而不是拖到 30 秒把整次调用拖超时（会被判 fatal 并累计暂停）。
const REQUEST_TIMEOUT_MS = 7_000;
let callStartedAt = 0;
// 两次联网刷新之间的最小间隔，避免连续下拉刷新叠加出多次重请求。
const REFRESH_MIN_INTERVAL_MS = 20_000;
const PER_AUTHOR_COUNT = 6;
// 登录校验通过后，等待页面 JS 写入 s_v_web_id / UIFID 的最长时间。
const LOGIN_COOKIE_WAIT_MS = 12_000;

type Cookie = { name: string; value: string };
type FollowUser = { id: string; secUid: string; name: string; avatar?: string };

function fail(code: string, key: string, message: string): never {
  // Flare 的 WireTextV1 校验要求 message 里 key 与 value 只能出现一个（key 形式还必须带 fallback）；
  // 同时带 key+value 会被校验拒绝，而校验失败在插件运行时里算 fatal（60 秒内 3 次就暂停整个插件）。
  // 所以这里只传纯文本 value，key 只作为空消息时的兜底。
  const text = str(message).trim() || key || "Plugin error";
  throw flare.error({ code: code as any, message: { value: text.slice(0, 1000) } } as any);
}
// 所有对外入口统一兜底：插件方法里抛出的普通 JS 异常会被运行时判 fatal（累计 3 次暂停插件），
// 统一转成带错误码的插件错误（PluginCallException，不计数也不销毁运行时）。
function guarded<A extends any[], R>(fn: (...args: A) => Promise<R> | R): (...args: A) => Promise<R> {
  return async (...args: A): Promise<R> => {
    try { return await fn(...args); } catch (e: any) {
      if (e && e.__flarePluginErrorV1 !== undefined) throw e;
      fail("Remote", "error.unexpected", `抖音插件内部错误：${String(e?.message || e).slice(0, 300)}`);
    }
  };
}
function asObj(v: unknown): Record<string, any> | undefined {
  return typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Record<string, any>) : undefined;
}
function arr(v: unknown): any[] { return Array.isArray(v) ? v : []; }
function str(v: unknown): string { return typeof v === "string" ? v : v == null ? "" : String(v); }
function firstUrl(v: any): string | undefined {
  for (const raw of arr(v?.url_list)) {
    if (typeof raw !== "string" || !raw) continue;
    const u = raw.startsWith("//") ? "https:" + raw : raw.replace(/^http:\/\//, "https://");
    if (u.startsWith("https://")) return u;
  }
  return undefined;
}
function cookiesFromCredential(raw: unknown): Cookie[] {
  const obj = asObj(raw);
  return arr(obj?.cookies).map(asObj).filter(Boolean).map((c: any) => ({ name: str(c.name), value: str(c.value) })).filter((c) => c.name && c.value);
}
function cookieValue(cookies: Cookie[], name: string): string {
  return cookies.find((c) => c.name === name)?.value || "";
}
async function readSession(context: PluginInvocationContextV1): Promise<{ cookies: Cookie[] }> {
  if (context.scope !== "account" || !context.credentialAvailable) return { cookies: [] };
  try { return { cookies: cookiesFromCredential(await flare.credential.read()) }; } catch { return { cookies: [] }; }
}
async function updateCookies(headers: Record<string, string[]>, context: PluginInvocationContextV1): Promise<void> {
  if (context.scope !== "account" || !context.credentialAvailable) return;
  try {
    const updates: Cookie[] = [];
    for (const [k, vals] of Object.entries(headers || {})) {
      if (k.toLowerCase() !== "set-cookie") continue;
      for (const line of vals) {
        const m = /^([^=;\s]+)=([^;]*)/.exec(line);
        if (m && m[1] && m[2]) updates.push({ name: m[1], value: m[2] });
      }
    }
    if (!updates.length) return;
    const existing = cookiesFromCredential(await flare.credential.read());
    const map = new Map(existing.map((c) => [c.name, c.value]));
    for (const c of updates) map.set(c.name, c.value);
    await flare.credential.replace({ cookies: [...map.entries()].map(([name, value]) => ({ name, value })) });
  } catch { /* best effort */ }
}

// 设备环境（按账号持久化在 douyinDevice 存储里）：
//   bfp    a_bogus 用的浏览器指纹（17 段，须与 Cookie 里的 dy_swidth/dy_sheight 屏幕尺寸自洽）
//   bfpKey 生成 bfp 时用的屏幕尺寸（"宽x高"）；Cookie 里的设备档案变了就重生成，避免「几何随口报」
//   webid  网页端每个 XHR 都带的 webid（= localStorage __tea_cache_tokens_6383 里的 user_unique_id）
//   wAt    上次尝试从首页 HTML 抓 webid 的时间，避免每次搜索都白抓一次
type DeviceInfo = { bfp?: string; bfpKey?: string; webid?: string; wAt?: number; fakeMs?: string };
const deviceMemo = new Map<string, DeviceInfo>();
// 屏幕尺寸取会话 Cookie 里的设备档案（登录 WebView 真实写入的 dy_swidth/dy_sheight），与 baseParams 同源。
function screenSizeOf(cookies: Cookie[]): { w: number; h: number } {
  const sw = parseInt(cookieValue(cookies, "dy_swidth"), 10);
  const sh = parseInt(cookieValue(cookies, "dy_sheight"), 10);
  return {
    w: Number.isFinite(sw) && sw >= 320 && sw <= 8000 ? sw : 1920,
    h: Number.isFinite(sh) && sh >= 320 && sh <= 8000 ? sh : 1080,
  };
}
// 17 段 a_bogus 指纹：innerW|innerH|outerW|outerH|screenX|screenY|0|0|screenW|screenH|availW|availH|innerW|innerH|24|24|Win32。
// 屏幕/窗口/视口必须互相自洽（否则 a_bogus 几何与服务端比对的会话档案对不上）：
// 由屏幕尺寸推任务栏/窗口边框/浏览器顶栏，视口 = 屏宽 × (屏幕高 - 任务栏 - 顶栏)。
function genBrowserFp(cookies: Cookie[], platform = "Win32"): string {
  const { w, h } = screenSizeOf(cookies);
  const availH = Math.max(h - 48, 1);
  const innerH = Math.max(availH - 85, 1);
  return `${w}|${innerH}|${w}|${availH}|0|0|0|0|${w}|${h}|${w}|${availH}|${w}|${innerH}|24|24|${platform}`;
}
function browserFpKey(cookies: Cookie[]): string {
  const { w, h } = screenSizeOf(cookies);
  return `${w}x${h}`;
}
async function deviceOf(context?: PluginInvocationContextV1): Promise<DeviceInfo> {
  const owner = context?.accountId || "local";
  const memo = deviceMemo.get(owner);
  if (memo) return memo;
  let info: DeviceInfo = {};
  try {
    if (flare.storage?.open) {
      const snap = await flare.storage.open(FP_STORE).read();
      const saved = asObj(asObj(snap.values)?.[owner]);
      if (saved) info = { bfp: str(saved.bfp) || undefined, bfpKey: str(saved.bfpKey) || undefined, webid: str(saved.webid) || undefined, wAt: numeric(saved.wAt), fakeMs: str(saved.fakeMs) || undefined };
    }
  } catch { /* ignore */ }
  deviceMemo.set(owner, info);
  return info;
}
async function saveDevice(context: PluginInvocationContextV1 | undefined, patch: Partial<DeviceInfo>): Promise<void> {
  const owner = context?.accountId || "local";
  const cur = await deviceOf(context);
  const next: DeviceInfo = { ...cur, ...patch };
  deviceMemo.set(owner, next);
  try {
    if (flare.storage?.open) await flare.storage.open(FP_STORE).write({ set: { [owner]: next as unknown as JsonValue } });
  } catch { /* ignore */ }
}

// 基础业务参数与真实网页抓包对齐（jiji262/douyin-downloader、mafqla/douyin-api 均按这一套）：
// 屏幕/CPU/内存优先取登录会话下发的 Cookie，保证参数与 Cookie 里的设备档案一致。
function baseParams(cookies: Cookie[]): Record<string, string | number> {
  const cpu = parseInt(cookieValue(cookies, "device_web_cpu_core"), 10);
  const mem = parseInt(cookieValue(cookies, "device_web_memory_size"), 10);
  const { w: screenW, h: screenH } = screenSizeOf(cookies);
  return {
    device_platform: "webapp", aid: "6383", channel: "channel_pc_web", pc_client_type: 1,
    pc_libra_divert: "Windows", update_version_code: "170400", support_h265: 1, support_dash: 1,
    publish_video_strategy_type: 2, version_code: "290100", version_name: "29.1.0",
    cookie_enabled: "true", screen_width: screenW, screen_height: screenH,
    browser_language: "zh-CN", browser_platform: "Win32", browser_name: "Chrome",
    browser_version: UA_VERSION, browser_online: "true", engine_name: "Blink",
    engine_version: UA_VERSION, os_name: "Windows", os_version: "10",
    cpu_core_num: Number.isFinite(cpu) && cpu > 0 && cpu <= 256 ? cpu : 8,
    device_memory: Number.isFinite(mem) && mem > 0 && mem <= 256 ? mem : 8,
    platform: "PC", downlink: 10, effective_type: "4g", round_trip_time: 100,
    msToken: "",
  };
}
type ApiOptions = { freshFp?: boolean };
// Flare 宿主 flare.http.request 的请求校验（PluginHttpHost.validateRequest）：
//   - 单次最多 64 条 Cookie，超了直接抛 "Too many HTTP cookies"（宿主回 host.invalid-request，登录检查就会一直失败）
//   - Cookie 名要匹配 RFC token；值只允许 0x21、0x23-0x2B、0x2D-0x3A、0x3C-0x7E（空格、双引号、逗号、分号、非 ASCII 都会被拒）
//   - 但登录页 WebView 快照里的 Cookie 不做这些校验（CookieSnapshotV1.requireValid 只查条数/名字/长度），
//     抖音 web 全套 Cookie 下载下来常超过 64 条或带引号/逗号，所以发请求前统一清洗 + 按重要性限量。
const COOKIE_NAME_RE = /^[!#$%&'*+.^_`|~0-9A-Za-z-]{1,128}$/;
const COOKIE_VALUE_MAX = 4096;
const COOKIE_COUNT_MAX = 64;
const COOKIE_PRIORITY = [
  "sessionid", "sessionid_ss", "sid_tt", "sid_guard", "uid_tt", "uid_tt_ss", "sid_ucp_v1", "ssid_ucp_v1", "uid_ucp_v1",
  "passport_auth_status", "passport_auth_status_ss", "passport_csrf_token", "passport_csrf_token_default", "passport_assist_user", "passport_mfa_token",
  "ttwid", "msToken", "s_v_web_id", "verifyFp", "UIFID", "UIFID_TEMP", "webid", "user_unique_id", "odin_tt", "n_mh", "web_sign_token", "x_tt_token",
  "__ac_nonce", "__ac_signature", "__ac_referer", "bd_ticket_guard_client_data", "bd_ticket_guard_ticket", "bd_ticket_guard_tssign",
  "bd_ticket_guard_did", "bd_ticket_guard_pubKey", "bd_ticket_guard_regenerate_keys_time", "bd_ticket_guard_generate_ticket_time", "bd_ticket_guard_client_data", "bd_ticket_guard_client_data_v2",
  "bd-web-sign-page-guard", "bd_ticket_guard_consumer_version", "bd_ticket_guard_core_version", "sdk_source_info", "has_biz_token", "biz_trace_id", "d_ticket", "device_web_cpu_core", "device_web_memory_size", "dy_sheight", "dy_swidth",
];
const COOKIE_PRIORITY_RANK = new Map(COOKIE_PRIORITY.map((n, i) => [n, i] as [string, number]));
function cleanCookieValue(v: string): string {
  let out = "";
  for (const ch of String(v)) {
    const code = ch.codePointAt(0) || 0;
    if (code >= 0x21 && code <= 0x7e && code !== 0x22 && code !== 0x2c && code !== 0x3b) out += ch;
    else out += encodeURIComponent(ch);
  }
  return out;
}
// 清洗全部 Cookie（去掉非法名字/超长值，非法字符百分号转义），用于登录成功后落库的凭证。
function sanitizeCookies(cookies: Cookie[]): Cookie[] {
  const map = new Map<string, string>();
  for (const c of cookies || []) {
    if (!c || typeof c.name !== "string" || typeof c.value !== "string") continue;
    const name = c.name.trim();
    if (!COOKIE_NAME_RE.test(name)) continue;
    const value = cleanCookieValue(c.value);
    if (value.length > COOKIE_VALUE_MAX) continue;
    map.set(name, value);
  }
  return [...map.entries()].map(([name, value]) => ({ name, value }));
}
// 发 http.request 用的 Cookie：清洗 + 去重 + 最多 60 条（重要 Cookie 优先保留）。
function requestCookies(cookies: Cookie[]): Cookie[] {
  const all = sanitizeCookies(cookies);
  if (all.length <= COOKIE_COUNT_MAX) return all;
  const ranked = all.map((c, idx) => ({ c, rank: COOKIE_PRIORITY_RANK.has(c.name) ? COOKIE_PRIORITY_RANK.get(c.name)! : 1000 + idx }));
  ranked.sort((a, b) => a.rank - b.rank);
  return ranked.slice(0, COOKIE_COUNT_MAX).map((x) => x.c);
}
// 没有真实 msToken 时的兜底：同一账号生成一枚稳定的 120 位字母数字串（真浏览器同一会话内 msToken 稳定，
// 每次请求都换随机串反而像脚本；mafqla 也是这个做法）。
async function stableFakeMsToken(context?: PluginInvocationContextV1): Promise<string> {
  const dev = await deviceOf(context);
  if (dev.fakeMs && dev.fakeMs.length >= 100) return dev.fakeMs;
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let out = ""; for (let i = 0; i < 120; i++) out += chars[Math.floor(Math.random() * chars.length)];
  await saveDevice(context, { fakeMs: out });
  return out;
}
// 确保会话有可用的 msToken Cookie：网页端每个 XHR 的 query 参数 msToken 与 Cookie msToken 是同一枚值。
// 登录 WebView 快照经常没落下 msToken（实测 66 条 Cookie 里没有它），只给 query 塞一个而 Cookie 里没有，
// 风控对不上就返回 verify_check。这里补齐 Cookie 并写回凭证，后续所有请求都带同一枚。
async function ensureSessionMsToken(cookies: Cookie[], context?: PluginInvocationContextV1): Promise<{ cookies: Cookie[]; token: string; src: string }> {
  const dev = await deviceOf(context);
  const existing = cookieValue(cookies, "msToken");
  if (existing && existing.length >= 60 && existing !== dev.fakeMs) return { cookies, token: existing, src: "cookie" };
  let token = ""; let src = "";
  try { token = await fetchRealMsToken(3500); if (token) src = "mssdk"; } catch { /* ignore */ }
  if (!token) { token = existing && existing === dev.fakeMs ? existing : await stableFakeMsToken(context); src = "stable"; }
  const next: Cookie[] = [...cookies.filter((c) => c.name !== "msToken"), { name: "msToken", value: token }];
  if (context && context.scope === "account" && context.credentialAvailable) {
    try {
      const fresh = cookiesFromCredential(await flare.credential.read());
      const map = new Map(fresh.map((c) => [c.name, c.value] as [string, string]));
      map.set("msToken", token);
      await flare.credential.replace({ cookies: sanitizeCookies([...map.entries()].map(([name, value]) => ({ name, value }))) as unknown as JsonValue });
    } catch { /* best effort */ }
  }
  return { cookies: next, token, src };
}
async function apiGet(path: string, params: Record<string, string | number>, cookies: Cookie[], context?: PluginInvocationContextV1, referer?: string, opts?: ApiOptions): Promise<Record<string, any>> {
  const dev = await deviceOf(context);
  // 浏览器指纹必须与 Cookie 里的设备档案（dy_swidth/dy_sheight）一致：a_bogus 的几何就来自这里，
  // 之前随机生成桌面尺寸、与参数里的 screen_width/height 对不上，是「指纹自相矛盾」的典型特征。
  const fpKey = browserFpKey(cookies);
  let bfp = dev.bfp;
  if (!bfp || dev.bfpKey !== fpKey || opts?.freshFp) { bfp = genBrowserFp(cookies); if (context) await saveDevice(context, { bfp, bfpKey: fpKey }); }
  const p = { ...baseParams(cookies), ...params };
  // msToken 必须同时在 query 参数和 Cookie 里且值一致；Cookie 里没有时搜索走 mssdk 申请真 token，其余接口用稳定串兜底。
  let reqCookiesBase = cookies;
  let ms = cookieValue(cookies, "msToken");
  if (!ms) {
    if (path.includes("/search/")) {
      const ensured = await ensureSessionMsToken(cookies, context);
      ms = ensured.token; reqCookiesBase = ensured.cookies;
    } else {
      ms = await stableFakeMsToken(context);
      reqCookiesBase = [...cookies.filter((c) => c.name !== "msToken"), { name: "msToken", value: ms }];
    }
  }
  p.msToken = ms;
  delete p.verifyFp; delete p.fp; delete (p as any).uifid;
  // verifyFp/fp 只带真实签发的 s_v_web_id；不再伪造 verify_* 值（伪造值对不上任何签发记录，反而可疑）。
  const sV = cookieValue(cookies, "s_v_web_id") || cookieValue(cookies, "verifyFp");
  const verifyFp = sV.startsWith("verify_") ? sV : "";
  // webid 是网页端请求必带参数（来自 localStorage，浏览器抓包与 a_bogus 签名都包含它）。
  const webid = cookieValue(cookies, "webid") || cookieValue(cookies, "user_unique_id") || dev.webid || "";
  if (webid) p.webid = webid;
  // 搜索接口走页面完整尾部；其它接口保持 v0.1.28 已验证可用的参数形态（不冒险改动能用的请求）。
  const isSearch = path.includes("/search/");
  if (!isSearch) { const legacyUifid = cookieValue(cookies, "UIFID"); if (legacyUifid) p.uifid = legacyUifid; }
  // a_bogus 及之前的部分：真实页面顺序是 [业务参数…msToken] → a_bogus → verifyFp → fp → uifid → timestamp → x-secsdk-web-signature。
  const { parts } = signDouyinParts(p, UA, bfp);
  if (verifyFp) { parts.push(["verifyFp", verifyFp]); parts.push(["fp", verifyFp]); }
  // 尾部访客参数与 secsdk 签名（与线上页面逐字节一致的构造方式）：
  // uifid 取 Cookie 访客 id（线上抓包顺序：UIFID 优先，其次 UIFID_TEMP）；签名 = md5(uifid_ts_SALT_整条查询串)。
  const ui = isSearch ? pickUifid(cookies) : undefined;
  let query = encodeFormPairs(parts);
  const headers: Record<string, string> = {
    "User-Agent": UA, Referer: referer || ORIGIN + "/", Accept: "application/json, text/plain, */*", "Accept-Language": "zh-CN,zh;q=0.9",
  };
  if (ui) {
    const signed = signWebQuery(parts, ui.value);
    query = signed.query;
    // 请求头与页面 SDK 保持一致；宿主只允许可见 ASCII，不满足就只留在 query 里。
    if (/^[\x21-\x7e]+$/.test(ui.value)) {
      headers["uifid"] = ui.value;
      headers["x-secsdk-web-signature"] = signed.signature;
      headers["x-secsdk-web-expire"] = signed.timestamp;
    }
  }
  const url = `${ORIGIN}${path}?${query}`;
  const sent = requestCookies(reqCookiesBase);
  const req = (redirect?: string): any => ({
    method: "GET", url, cookies: sent, headers,
    timeoutMillis: REQUEST_TIMEOUT_MS,
    ...(redirect ? { redirect } : {}),
  });
  const hostErrText = (e: any): string => {
    const code = str(e?.code); const msg = str(e?.message);
    return (code && msg && msg !== code ? `${code}：${msg}` : (code || msg || String(e))).slice(0, 180);
  };
  let res: any;
  try {
    res = await flare.http.request(req());
  } catch (e) {
    // 宿主 http 失败是普通 Error，直接抛出会被运行时当成 fatal（累计 3 次就把整个插件暂停），这里转成带错误码的插件错误。
    const code = str((e as any)?.code);
    if (code === "host.invalid-request") {
      // host.invalid-request 可能来自宿主对请求/响应/重定向的校验（比如跨源 302、响应头异常）。
      // 改用 manual 重定向再试一次：若是重定向问题，这次能拿到 3xx 状态与 Location，便于明确报错。
      try {
        res = await flare.http.request(req("manual"));
      } catch (e2) {
        fail("Remote", "error.network", `抖音请求失败：${hostErrText(e2)} · ${path} cookies=${cookies.length}→${sent.length}`);
      }
    } else {
      fail("Remote", "error.network", `抖音请求失败：${hostErrText(e)} · ${path} cookies=${cookies.length}→${sent.length}`);
    }
  }
  if (context) await updateCookies(res.headers, context);
  if (res.status >= 300 && res.status < 400) {
    const loc = str(res.redirectUrl) || str(asObj(res.headers)?.location) || "-";
    fail("Remote", "error.http", `抖音请求被重定向（HTTP ${res.status} → ${String(loc).slice(0, 120)}）`);
  }
  if (res.status < 200 || res.status >= 300) fail("Remote", "error.http", `抖音请求失败（HTTP ${res.status}）· ${path} cookies=${cookies.length}→${sent.length}`);
  if (!res.body.trim()) fail("Remote", "error.empty", "抖音返回空内容，登录态可能已失效");
  try { return asObj(JSON.parse(res.body)) || {}; } catch { fail("InvalidResponse", "error.json", "抖音响应不是有效 JSON"); }
  return {};
}
// webid 抓取：先看 Cookie（webid / user_unique_id），再看本地缓存；都没有时用当前登录 Cookie 抓一次首页 HTML，
// 从 SSR 数据里的 "user_unique_id":"<数字>" 提取并缓存 6 小时（拿不到就跳过，不带该参数）。
async function ensureWebid(cookies: Cookie[], context: PluginInvocationContextV1): Promise<string> {
  const fromCookie = cookieValue(cookies, "webid") || cookieValue(cookies, "user_unique_id");
  if (fromCookie) return fromCookie;
  const dev = await deviceOf(context);
  if (dev.webid) return dev.webid;
  if (dev.wAt && Date.now() - dev.wAt < 6 * 3600_000) return "";
  await saveDevice(context, { wAt: Date.now() });
  try {
    const res = await flare.http.request({
      method: "GET", url: ORIGIN + "/?recommend=1",
      cookies: requestCookies(cookies),
      headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", "Accept-Language": "zh-CN,zh;q=0.9" },
      timeoutMillis: 6000,
    });
    if (res.status >= 200 && res.status < 300) {
      const body = res.body || "";
      const m = /\\?"user_unique_id\\?":\\?"(\d+)\\?"/.exec(body) || /user_unique_id["\\:]+(\d+)/.exec(body);
      if (m && m[1]) { await saveDevice(context, { webid: m[1] }); return m[1]; }
    }
  } catch { /* 首页是挑战页时拿不到，忽略 */ }
  return "";
}

function fakeToken(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let out = ""; for (let i = 0; i < 128; i++) out += chars[Math.floor(Math.random() * chars.length)]; return out;
}
function mergeSetCookies(cookieMap: Map<string, string>, headers: any): void {
  for (const [k, vals] of Object.entries(headers || {})) {
    if (k.toLowerCase() !== "set-cookie") continue;
    const lines: any[] = Array.isArray(vals) ? vals : [vals];
    for (const line of lines) {
      const m = /^([^=;\s]+)=([^;]*)/.exec(String(line));
      if (m && m[1] && m[2]) cookieMap.set(m[1], m[2]);
    }
  }
}
async function profileSelf(cookies: Cookie[], context?: PluginInvocationContextV1): Promise<ProfileV1 | undefined> {
  const data = await apiGet("/aweme/v1/web/user/profile/self/", {}, cookies, context);
  const user = asObj(data.user);
  if (!user || !str(user.uid || user.id_str)) return undefined;
  return mapProfile(user);
}
function mapProfile(user: any, preferSecUid = false): ProfileV1 {
  const sec = str(user.sec_uid);
  const id = preferSecUid && sec ? sec : str(user.uid || user.id_str || sec);
  return {
    key: { id, host: HOST }, handle: str(user.unique_id || user.short_id || sec || user.nickname || id), displayName: str(user.nickname || "抖音用户"),
    avatarUrl: firstUrl(user.avatar_thumb) || firstUrl(user.avatar_larger) || firstUrl(user.avatar_medium),
    description: user.signature ? { format: "plain", value: str(user.signature) } : undefined,
    url: sec ? `${ORIGIN}/user/${sec}` : undefined,
    followersCount: numeric(user.follower_count), followingCount: numeric(user.following_count), postsCount: numeric(user.aweme_count),
  };
}
function numeric(v: any): number | undefined { const n = Number(v); return Number.isFinite(n) ? n : undefined; }

async function fetchFollowing(cookies: Cookie[], secUid: string, userId: string, deadlineAt?: number): Promise<{ users: FollowUser[]; complete: boolean }> {
  const users: FollowUser[] = [];
  const seen = new Set<string>();
  let offset = 0; let total = 0;
  let complete = false;
  // 最多 30 页，并受整次调用预算约束（time budget），避免把 30 秒调用预算吃光。
  const budgetEnd = deadlineAt ?? (callStartedAt ? callStartedAt + REFRESH_DEADLINE_MS : Date.now() + REFRESH_DEADLINE_MS);
  for (let page = 0; page < 30; page++) {
    if (Date.now() > budgetEnd) break;
    const data = await apiGet("/aweme/v1/web/user/following/list/", {
      user_id: userId, sec_user_id: secUid, offset, min_time: 0, max_time: 0, count: 20, source_type: 4, gps_access: 0, address_book_access: 0, is_top: 1,
    }, cookies);
    const list = arr(data.followings);
    for (const raw of list) {
      const u = asObj(raw); if (!u) continue;
      const id = str(u.uid || u.sec_uid); const sec = str(u.sec_uid);
      if (!id || !sec || seen.has(id)) continue; seen.add(id);
      users.push({ id, secUid: sec, name: str(u.nickname || id), avatar: firstUrl(u.avatar_thumb) || firstUrl(u.avatar_larger) });
    }
    total = numeric(data.total) ?? total;
    if (!list.length || (data.has_more !== undefined && data.has_more !== 1)) { complete = true; break; }
    offset = numeric(data.offset ?? data.min_time) ?? (offset + list.length);
    if (total && users.length >= total) { complete = true; break; }
  }
  return { users, complete };
}
async function saveFollowing(owner: string, users: FollowUser[], updatedAt: number): Promise<void> {
  if (!flare.storage?.open) return;
  await flare.storage.open(STORE).write({ set: { [owner]: { users, updatedAt } as JsonValue } });
}
async function readFollowing(owner: string): Promise<FollowUser[]> {
  if (!flare.storage?.open) return [];
  try {
    const snap = await flare.storage.open(STORE).read();
    const entry = asObj(snap.values?.[owner]);
    return arr(entry?.users).map(asObj).filter(Boolean).map((u: any) => ({ id: str(u.id), secUid: str(u.secUid), name: str(u.name), avatar: str(u.avatar) || undefined })).filter((u) => u.id && u.secUid);
  } catch { return []; }
}
async function readFollowingUpdatedAt(owner: string): Promise<number> {
  if (!flare.storage?.open) return 0;
  try {
    const snap = await flare.storage.open(STORE).read();
    return numeric(asObj(snap.values?.[owner])?.updatedAt) || 0;
  } catch { return 0; }
}

function mapPost(aweme: any): PostV1 | undefined {
  const id = str(aweme?.aweme_id); if (!id) return undefined;
  const author = asObj(aweme.author) || {};
  const created = (numeric(aweme.create_time) || 0) * 1000;
  let media: MediaV1[] | undefined;
  const images = arr(aweme.images).map(asObj).filter(Boolean);
  if (images.length) {
    media = images.map((img: any, i: number) => ({
      id: `${id}-img-${i}`, type: "image" as const, url: firstUrl(img.label_large) || firstUrl(img.origin_cover) || firstUrl(img.url_list) || "",
      previewUrl: firstUrl(img.label_large) || firstUrl(img.origin_cover), width: numeric(img.width), height: numeric(img.height),
    })).filter((m) => m.url);
  } else {
    const video = asObj(aweme.video) || {};
    const cover = firstUrl(video.cover) || firstUrl(video.origin_cover) || firstUrl(video.dynamic_cover);
    const bitRates = arr(video.bit_rate).map(asObj).filter(Boolean).sort((a: any, b: any) => (numeric(b?.bit_rate) || 0) - (numeric(a?.bit_rate) || 0));
    let play = firstUrl(bitRates.find((b: any) => str(b?.format) === "mp4" || !b?.format)?.play_addr) || firstUrl(video.play_addr) || firstUrl(video.play_addr_h264);
    if (play) {
      media = [{
        id, type: "video", url: play, previewUrl: cover, width: numeric(video.width), height: numeric(video.height), durationMillis: numeric(video.duration),
        // 抖音视频 CDN 校验来源；不带 Referer/UA 时播放器会一直缓冲。
        customHeaders: { Referer: ORIGIN + "/", "User-Agent": UA },
      }];
    } else if (cover) media = [{ id, type: "image", url: cover, previewUrl: cover, width: numeric(video.width), height: numeric(video.height) }];
  }
  return {
    key: { id, host: HOST }, author: mapProfile(author, true), createdAt: new Date(created || Date.now()).toISOString(),
    content: { format: "plain", value: str(aweme.desc) || "（无正文）" },
    url: `${ORIGIN}/video/${id}`, media,
    repliesCount: numeric(aweme.statistics?.comment_count), favouritesCount: numeric(aweme.statistics?.digg_count), repostsCount: numeric(aweme.statistics?.share_count),
  };
}

function diagnosticPost(message: string): PageV1<TimelineItemV1 | ProfileV1> {
  const post: PostV1 = {
    key: { id: `diag-${Date.now()}`, host: HOST },
    author: { key: { id: "douyin-search-diagnostic", host: HOST }, handle: "douyin", displayName: "抖音搜索诊断" },
    createdAt: new Date().toISOString(),
    content: { format: "plain", value: message.slice(0, 1200) },
    url: `${ORIGIN}/`,
  };
  return { items: [{ type: "post", post } as TimelineItemV1], endReached: true };
}
async function fetchAuthorPosts(user: FollowUser, cookies: Cookie[]): Promise<PostV1[]> {
  const data = await apiGet("/aweme/v1/web/aweme/post/", { sec_user_id: user.secUid, max_cursor: 0, count: PER_AUTHOR_COUNT, locate_query: "false" }, cookies);
  return arr(data.aweme_list).map(mapPost).filter((p): p is PostV1 => Boolean(p));
}

type AuthorPostCache = { posts: PostV1[]; fetchedAt: number };

async function readPostCache(): Promise<Record<string, AuthorPostCache>> {
  const out: Record<string, AuthorPostCache> = {};
  if (!flare.storage?.open) return out;
  try {
    const snap = await flare.storage.open(CACHE_STORE).read();
    for (const [key, value] of Object.entries(snap.values || {})) {
      if (!key.startsWith(CACHE_PREFIX)) continue;
      const entry = asObj(value); if (!entry) continue;
      out[key.slice(CACHE_PREFIX.length)] = {
        posts: arr(entry.posts).map(asObj).filter(Boolean) as unknown as PostV1[],
        fetchedAt: numeric(entry.fetchedAt) || 0,
      };
    }
  } catch { /* ignore */ }
  return out;
}
async function writePostCache(update: Record<string, AuthorPostCache>, gone: string[]): Promise<void> {
  if (!flare.storage?.open) return;
  if (!Object.keys(update).length && !gone.length) return;
  try {
    const set: Record<string, JsonValue> = {};
    for (const [sec, entry] of Object.entries(update)) set[CACHE_PREFIX + sec] = entry as unknown as JsonValue;
    const remove = gone.map((sec) => CACHE_PREFIX + sec);
    await flare.storage.open(CACHE_STORE).write(remove.length ? { set, remove } : { set });
  } catch { /* 配额或写失败时放弃缓存，不影响本次时间线 */ }
}

function sortPostsDesc(posts: PostV1[]): PostV1[] {
  return posts.slice().sort((a, b) => {
    const diff = Date.parse(b.createdAt) - Date.parse(a.createdAt);
    if (diff !== 0) return diff;
    return a.key.id < b.key.id ? 1 : a.key.id > b.key.id ? -1 : 0;
  });
}
function mergeCachedPosts(users: FollowUser[], cache: Record<string, AuthorPostCache>): PostV1[] {
  const posts: PostV1[] = [];
  const seen = new Set<string>();
  for (const user of users) {
    const entry = cache[user.secUid];
    if (!entry) continue;
    for (const post of entry.posts) {
      if (!post?.key?.id || seen.has(post.key.id)) continue;
      seen.add(post.key.id);
      posts.push(post);
    }
  }
  return sortPostsDesc(posts);
}

// 增量刷新：按每个作者上次抓取时间挑选最久未检查的对象，只重拉这些作者，其余直接复用缓存。
// 每次调用只拉一小批并在截止时间内收手，绝不把上百个作者的请求堆进同一次调用（那会触发 30 秒超时→插件被暂停）。
async function refreshPostPool(users: FollowUser[], cookies: Cookie[]): Promise<PostV1[]> {
  const cache = await readPostCache();
  const followed = new Set(users.map((u) => u.secUid));
  const gone = Object.keys(cache).filter((sec) => !followed.has(sec));
  for (const sec of gone) delete cache[sec];

  // 每轮刷新都取「最久没检查过」的作者（从未检查过的 fetchedAt=0 排最前），连续刷新会一轮轮推进覆盖全部关注对象。
  const ordered = users.slice().sort((a, b) => (cache[a.secUid]?.fetchedAt || 0) - (cache[b.secUid]?.fetchedAt || 0));
  const picked = ordered.slice(0, MAX_FETCH_PER_REFRESH);

  const update: Record<string, AuthorPostCache> = {};
  for (let i = 0; i < picked.length; i += FETCH_CONCURRENCY) {
    // 按整次调用的起始时间算预算：留足余量给 Flare 的 30 秒硬超时。
    if (Date.now() - (callStartedAt || Date.now()) > REFRESH_DEADLINE_MS) break;
    const chunk = picked.slice(i, i + FETCH_CONCURRENCY);
    const results = await Promise.all(chunk.map(async (user) => {
      try { return { user, posts: await fetchAuthorPosts(user, cookies) }; }
      catch { return { user, posts: undefined as PostV1[] | undefined }; }
    }));
    for (const r of results) {
      if (!r.posts) continue; // 请求失败保留旧缓存，不写空数据
      const entry: AuthorPostCache = { posts: r.posts, fetchedAt: Date.now() };
      cache[r.user.secUid] = entry;
      update[r.user.secUid] = entry;
    }
  }
  await writePostCache(update, gone);
  return mergeCachedPosts(users, cache);
}

// 联网刷新时间戳（用于节流，防止连续刷新叠加出多次重请求）。
async function readRefreshMark(owner: string): Promise<number> {
  if (!flare.storage?.open) return 0;
  try {
    const snap = await flare.storage.open(CACHE_STORE).read();
    return numeric(asObj(snap.values?.["meta:" + owner])?.at) || 0;
  } catch { return 0; }
}
async function writeRefreshMark(owner: string): Promise<void> {
  if (!flare.storage?.open) return;
  try {
    await flare.storage.open(CACHE_STORE).write({ set: { ["meta:" + owner]: { at: Date.now() } as JsonValue } });
  } catch { /* best effort */ }
}

function pageFromPool(all: PostV1[], page: PageRequestV1): PageV1<TimelineItemV1> {
  let rest = all;
  if (page.direction === "older") {
    const cursor = String(page.cursor || "");
    const m = /^ts:(-?\d+):(.+)$/.exec(cursor);
    if (!m) return { items: [], endReached: true };
    const ts = Number(m[1]); const id = m[2];
    rest = all.filter((p) => {
      const t = Date.parse(p.createdAt);
      return t < ts || (t === ts && p.key.id < id);
    });
  }
  const limit = Math.max(1, Math.min(page.limit || 30, 200));
  const slice = rest.slice(0, limit);
  const hasMore = rest.length > slice.length;
  const last = slice[slice.length - 1];
  return {
    items: slice.map((post) => ({ type: "post", post } as TimelineItemV1)),
    olderCursor: hasMore && last ? `ts:${Date.parse(last.createdAt)}:${last.key.id}` : undefined,
    endReached: !hasMore,
  };
}

// 抖音网页端真正的「关注流」接口：一次请求就按官方顺序返回所有关注作者的作品（含直播卡片），
// 不存在逐作者采样遗漏。返回结构：{ data: [{aweme}, {cell_room}], cursor, has_more }。
// 接口可用时优先使用；不可用时回退到逐作者扫描 + 缓存。
async function fetchFollowFeedPage(cursor: string, cookies: Cookie[], context?: PluginInvocationContextV1): Promise<PageV1<TimelineItemV1> | undefined> {
  try {
    const data = await apiGet("/aweme/v1/web/follow/feed/", {
      cursor, level: 1, count: 20, pull_type: 0, aweme_ids: "", room_ids: "",
      webcast_sdk_version: 170400, webcast_version_code: 170400,
    }, cookies, context, ORIGIN + "/follow");
    if (data.status_code !== undefined && numeric(data.status_code) !== 0) return undefined;
    const awemes = arr(data.data).map((entry) => asObj(entry)?.aweme).filter(Boolean);
    const source = awemes.length ? awemes : arr(data.aweme_list);
    const posts = source.map(mapPost).filter((p): p is PostV1 => Boolean(p));
    if (!posts.length) return undefined;
    const next = str(data.cursor ?? data.max_cursor ?? "");
    const moreRaw = data.has_more;
    const more = moreRaw === true || (numeric(moreRaw) || 0) !== 0;
    const hasMore = more && Boolean(next) && next !== cursor;
    return {
      items: posts.map((post) => ({ type: "post", post } as TimelineItemV1)),
      olderCursor: hasMore ? `ff:${next}` : undefined,
      endReached: !hasMore,
    };
  } catch { return undefined; }
}

let poolMemo: { owner: string; at: number; posts: PostV1[] } | undefined;

async function timelinePage(page: PageRequestV1, context: PluginInvocationContextV1): Promise<PageV1<TimelineItemV1>> {
  callStartedAt = Date.now();
  const owner = context.accountId || "local";
  const cookies = (await readSession(context)).cookies;
  const rawCursor = String(page.cursor || "");
  let users = await readFollowing(owner);

  // 优先走官方关注流（1 次请求拿整条关注流，最快也最不容易超时）；距上次联网刷新太近时直接用缓存。
  if (page.direction === "refresh") {
    const mark = await readRefreshMark(owner);
    const throttled = Boolean(mark) && Date.now() - mark < REFRESH_MIN_INTERVAL_MS;
    if (!throttled) {
      const ff = await fetchFollowFeedPage("", cookies, context);
      await writeRefreshMark(owner).catch(() => undefined);
      if (ff) return ff;
    } else {
      const cached = mergeCachedPosts(users, await readPostCache());
      if (cached.length) return pageFromPool(cached, page);
    }
  } else if (rawCursor.startsWith("ff:")) {
    const ff = await fetchFollowFeedPage(rawCursor.slice(3), cookies, context);
    if (ff) return ff;
  }

  // 关注列表 6 小时以上未更新时重新拉取，避免漏掉新关注的创作者。
  const stale = await readFollowingUpdatedAt(owner);
  if (!users.length || !stale || Date.now() - stale > 6 * 3600 * 1000) {
    try {
      const profile = await profileSelf(cookies, context);
      if (profile) {
        const secUid = String((profile.url || "").split("/user/")[1] || "");
        if (secUid) {
          const fresh = await fetchFollowing(cookies, secUid, profile.key.id);
          if (fresh.users.length) {
            users = fresh.users;
            // 没拉完（预算用完）时 updatedAt 记 0，下次刷新继续从第 1 页重拉，避免把不完整列表当成 6 小时内的最新数据。
            await saveFollowing(owner, users, fresh.complete ? Date.now() : 0).catch(() => undefined);
          }
        }
      }
    } catch { /* keep cached list */ }
  }
  if (!users.length) return { items: [], endReached: true };

  let all: PostV1[];
  if (page.direction === "older") {
    if (poolMemo && poolMemo.owner === owner) {
      all = poolMemo.posts; // 翻页只读内存快照，不联网
    } else {
      all = mergeCachedPosts(users, await readPostCache());
      poolMemo = { owner, at: Date.now(), posts: all };
    }
  } else {
    all = await refreshPostPool(users, cookies);
    poolMemo = { owner, at: Date.now(), posts: all };
  }
  return pageFromPool(all, page);
}

async function fetchOtherProfile(secUid: string, cookies: Cookie[], context?: PluginInvocationContextV1): Promise<ProfileV1 | undefined> {
  try {
    const data = await apiGet("/aweme/v1/web/user/profile/other/", { sec_user_id: secUid, source: "channel_pc_web" }, cookies, context);
    const user = asObj(data.user) || asObj(data);
    if (!user || !(user.sec_uid || user.uid || user.id_str)) return undefined;
    return mapProfile(user, true);
  } catch { return undefined; }
}
async function cachedFollowingProfile(identifier: string, context: PluginInvocationContextV1): Promise<ProfileV1 | undefined> {
  const users = await readFollowing(context.accountId || "local");
  const hit = users.find((u) => u.id === identifier || u.secUid === identifier || u.name === identifier);
  if (!hit) return undefined;
  return {
    key: { id: hit.secUid, host: HOST }, handle: hit.secUid || hit.id, displayName: hit.name || "抖音用户",
    avatarUrl: hit.avatar, url: `${ORIGIN}/user/${hit.secUid}`,
  };
}
async function resolveProfile(identifier: string, context: PluginInvocationContextV1): Promise<ProfileV1> {
  const cookies = (await readSession(context)).cookies;
  let profile = await fetchOtherProfile(identifier, cookies, context);
  if (!profile) profile = await cachedFollowingProfile(identifier, context);
  if (!profile) profile = await fetchOtherProfile(identifier, cookies);
  if (!profile) {
    const self = await profileSelf(cookies, context).catch(() => undefined);
    if (self && (self.key.id === identifier || self.handle === identifier)) profile = self;
  }
  if (!profile) fail("NotFound", "error.userNotFound", "抖音用户不存在或暂时无法访问");
  return profile;
}

async function profileTimelinePage(request: ProfileTimelineRequestV1, context: PluginInvocationContextV1): Promise<PageV1<TimelineItemV1>> {
  const cookies = (await readSession(context)).cookies;
  const cursor = request.page.direction === "refresh" ? 0 : (parseInt(request.page.cursor || "0", 10) || 0);
  const data = await apiGet("/aweme/v1/web/aweme/post/", {
    sec_user_id: request.profile.id, max_cursor: cursor, count: 18, locate_query: "false",
  }, cookies, context);
  const posts = arr(data.aweme_list).map(mapPost).filter((p): p is PostV1 => Boolean(p));
  const more = data.has_more === 1 && numeric(data.max_cursor) !== undefined && numeric(data.max_cursor) !== cursor;
  return {
    items: posts.map((post) => ({ type: "post", post } as TimelineItemV1)),
    olderCursor: more ? String(data.max_cursor) : undefined,
    endReached: !more,
  };
}

function mapComment(awemeId: string, raw: any, parentId?: string): PostV1 | undefined {
  const c = asObj(raw); if (!c) return undefined;
  const cid = str(c.cid || c.comment_id); if (!cid) return undefined;
  const user = asObj(c.user) || {};
  const avatar = firstUrl(user.avatar_thumb) || firstUrl(user.avatar_larger) || firstUrl(user.avatar_medium);
  const authorId = str(user.sec_uid || user.uid || user.unique_id);
  const created = (numeric(c.create_time) || 0) * 1000;
  return {
    key: { id: `${awemeId}-c${cid}`, host: HOST },
    author: authorId ? {
      key: { id: str(user.sec_uid) || authorId, host: HOST }, handle: str(user.unique_id || user.sec_uid || authorId),
      displayName: str(user.nickname || "抖音用户"), avatarUrl: avatar, url: user.sec_uid ? `${ORIGIN}/user/${str(user.sec_uid)}` : undefined,
    } : undefined,
    createdAt: new Date(created || Date.now()).toISOString(),
    content: { format: "plain", value: str(c.text) || "（无内容）" },
    replyTo: { id: parentId || awemeId, host: HOST },
  };
}
async function fetchComments(awemeId: string, cursor: string, cookies: Cookie[], context?: PluginInvocationContextV1): Promise<{ items: PostV1[]; cursor: string; hasMore: boolean; total?: number }> {
  try {
    const data = await apiGet("/aweme/v1/web/comment/list/", {
      aweme_id: awemeId, cursor: cursor || "0", count: 20, item_type: 0, cut_version: 1, rc_total: 0,
    }, cookies, context);
    const list = arr(data.comments);
    const items: PostV1[] = [];
    for (const raw of list) {
      const root = mapComment(awemeId, raw); if (root) items.push(root);
      const rootId = str(asObj(raw)?.cid);
      for (const sub of arr(asObj(raw)?.reply_comment)) {
        const reply = mapComment(awemeId, sub, `${awemeId}-c${rootId}`); if (reply) items.push(reply);
      }
    }
    const next = str(data.cursor);
    const hasMore = data.has_more === 1 && Boolean(next) && next !== cursor && items.length > 0;
    return { items, cursor: next, hasMore, total: numeric(data.total ?? asObj(list[0])?.reply_comment_total) };
  } catch { return { items: [], cursor: "", hasMore: false }; }
}
async function postDetailPage(id: string, context: PluginInvocationContextV1): Promise<TimelinePostV1> {
  const cookies = (await readSession(context)).cookies;
  const data = await apiGet("/aweme/v1/web/aweme/detail/", { aweme_id: id }, cookies, context);
  const aweme = asObj(data.aweme_detail) || asObj(data.aweme);
  const post = aweme ? mapPost(aweme) : undefined;
  if (!post) fail("NotFound", "error.postNotFound", "抖音作品不存在或暂时无法访问");
  let preview: ReplyPreviewV1 | undefined;
  if ((numeric(aweme?.statistics?.comment_count) || 0) > 0) {
    const comments = await fetchComments(id, "", cookies, context);
    if (comments.items.length) {
      preview = { items: comments.items.slice(0, 8), totalCount: numeric(aweme?.statistics?.comment_count) || comments.items.length };
    }
  }
  return { post, presentation: preview ? { replyPreview: preview } : undefined };
}
async function postContextPage(id: string, page: PageRequestV1, context: PluginInvocationContextV1): Promise<PageV1<TimelineItemV1>> {
  const cookies = (await readSession(context)).cookies;
  const cursor = page.direction === "refresh" ? "0" : (str(page.cursor) || "0");
  const result = await fetchComments(id, cursor, cookies, context);
  return {
    items: result.items.map((post) => ({ type: "post", post } as TimelineItemV1)),
    olderCursor: result.hasMore ? result.cursor : undefined,
    endReached: !result.hasMore,
  };
}
async function relationState(key: EntityKeyV1, context: PluginInvocationContextV1): Promise<RelationV1> {
  const users = await readFollowing(context.accountId || "local");
  return { profileKey: key, following: users.some((u) => u.id === key.id || u.secUid === key.id) };
}
async function relationMutate(request: MutationRequestV1, context: PluginInvocationContextV1): Promise<RelationMutationResultV1> {
  const key = request.key;
  if (request.action !== "Follow" && request.action !== "Unfollow") fail("Unsupported", "error.unsupported", "暂不支持该操作");
  const owner = context.accountId || "local";
  const users = await readFollowing(owner);
  const exists = users.some((u) => u.id === key.id || u.secUid === key.id);
  if (request.action === "Follow") {
    if (!exists) await saveFollowing(owner, [...users, { id: key.id, secUid: key.id, name: key.id }], Date.now()).catch(() => undefined);
  } else if (exists) {
    await saveFollowing(owner, users.filter((u) => u.id !== key.id && u.secUid !== key.id), Date.now()).catch(() => undefined);
  }
  return { type: "updatedRelation", relation: { profileKey: key, following: request.action === "Follow" } };
}
function collectSearchPosts(data: any): PostV1[] {
  const root = asObj(data) || {};
  const layers = [root];
  for (const extra of [asObj(root.data), asObj(asObj(root.data)?.data)]) if (extra) layers.push(extra);
  const raw: any[] = [];
  const pushEntry = (item: any): void => {
    const obj = asObj(item);
    if (!obj) return;
    const direct = asObj(obj.aweme_info) || asObj(obj.aweme) || (str(obj.aweme_id) ? obj : undefined);
    if (direct) raw.push(direct);
    for (const a of arr(obj.aweme_list)) if (asObj(a)) raw.push(a);
    const mix = asObj(obj.aweme_mix_info);
    if (mix) for (const a of arr(mix.mix_items)) if (asObj(a)) raw.push(a);
    for (const sub of arr(obj.sub_card_list)) {
      const aweme = asObj(asObj(asObj(sub)?.card_info)?.aweme_info);
      if (aweme) raw.push(aweme);
    }
  };
  for (const layer of layers) {
    for (const list of [layer.data, layer.aweme_list, layer.items]) {
      if (!Array.isArray(list)) continue;
      for (const item of list) pushEntry(item);
    }
  }
  const seen = new Set<string>();
  const posts: PostV1[] = [];
  for (const item of raw) {
    const post = mapPost(item);
    if (!post || seen.has(post.key.id)) continue;
    seen.add(post.key.id); posts.push(post);
  }
  return posts;
}
function collectSearchUsers(data: any): ProfileV1[] {
  const root = asObj(data) || {};
  const raw: any[] = [];
  const take = (item: any) => {
    const o = asObj(item);
    if (!o) return;
    const u = asObj(o.user_info) || asObj(o.user) || (str(o.uid) || str(o.sec_uid) ? o : undefined);
    if (u) raw.push(u);
    for (const sub of arr(o.user_list)) take(sub);
  };
  take(root);
  for (const layer of [asObj(root.data), asObj(asObj(root.data)?.data)]) {
    if (layer) { take(layer); for (const list of [layer.user_list, layer.data, layer.items]) for (const it of arr(list)) take(it); }
  }
  for (const it of arr(root.data)) {
    const o = asObj(it) || {};
    for (const sub of arr(o.user_list)) take(sub);
    for (const sub of arr(o.sub_card_list)) take(sub);
    if (o.user_info) take(o);
  }
  const seen = new Set<string>();
  const users: ProfileV1[] = [];
  for (const u of raw) {
    const mapped = mapProfile(u, true);
    if (!mapped.key.id || seen.has(mapped.key.id)) continue;
    seen.add(mapped.key.id); users.push(mapped);
  }
  return users;
}
type SearchNil = { type: string; item: string };
function readSearchNil(data: any): SearchNil {
  const nil = asObj(asObj(data?.search_nil_info)) || {};
  return { type: str(nil.search_nil_type), item: str(nil.search_nil_item) };
}
// 抖音搜索结果被清空时 HTTP 仍是 200、status_code 仍是 0，真正的原因写在 search_nil_info 里：
//   verify_check → 被风控验证拦截（搜索渠道/参数与网页不一致、搜太多、指纹或登录态不被认可）
//   need_login / status 2483 → 搜索不认识当前登录态
function searchDiagLine(path: string, data: Record<string, any>, nil: SearchNil): string {
  const extra = asObj(data.extra) || {};
  return `${path} code=${str(data.status_code)} msg=${str(data.status_msg || data.message)} nil=${nil.type || "-"}/${nil.item || "-"} ` +
    `cursor=${str(data.cursor)} has_more=${str(data.has_more)} logid=${str(extra.logid) || "-"} ` +
    `aweme_list=${arr(data.aweme_list).length} data=${arr(data.data).length} user_list=${arr(data.user_list).length} ` +
    `keys=${Object.keys(data).join(",")} extra=${JSON.stringify(extra).slice(0, 160)}`;
}
const SEARCH_VERIFY_HINT = "抖音搜索被风控验证拦截（verify_check）：接口返回 200 但结果被清空。请用登录该账号的浏览器（或手机抖音/网页版 www.douyin.com）搜索一次并完成弹出的验证，等几分钟后再回来重试，期间不要连续搜索。";
const SEARCH_LOGIN_HINT = "抖音搜索不认可当前登录态（need_login / 2483）：请重新登录该抖音账号后再搜索。";
function searchCookieSummary(cookies: Cookie[]): string {
  return `Cookie数=${cookies.length}，含msToken=${cookieValue(cookies, "msToken").length}，含s_v_web_id=${cookieValue(cookies, "s_v_web_id") ? "是" : "否"}，含UIFID=${cookieValue(cookies, "UIFID") ? "是" : "否"}，含UIFID_TEMP=${cookieValue(cookies, "UIFID_TEMP") ? "是" : "否"}，names=${cookies.map((c) => c.name).join(",")}。`;
}

// 抖音网页端搜索有三条接口：
//   /aweme/v1/web/general/search/single/  综合：只校验 a_bogus，插件可直接调用 ✅
//   /aweme/v1/web/search/item/            视频 tab：网关还要 uifid+timestamp+x-secsdk-web-signature（secsdk 页面 JS 算），
//                                         缺了会被清空，只能当兜底
//   /aweme/v1/web/discover/search/        用户 tab：同上，也要 secsdk 签名
// 并且 search_source 必须和"在搜索框输入后发起的搜索"一致（normal_search）；带 switch_tab 会被判成伪造的 tab 切换，
// 上游直接回 search_nil_info.search_nil_type=verify_check，还会把整个搜索会话拖进校验冷却。
async function searchPage(request: SearchPageRequestV1, context: PluginInvocationContextV1): Promise<PageV1<TimelineItemV1 | ProfileV1>> {
  const cookies = (await readSession(context)).cookies;
  const keyword = str(request.query).trim();
  if (!keyword) return { items: [], endReached: true };
  if (!cookies.length) return diagnosticPost("抖音搜索未读取到登录 Cookie，请在搜索页选择已登录的抖音账号。");
  const rawCursor = request.page.direction === "refresh" ? "" : str(request.page.cursor);
  const [cursorText, searchIdRaw] = rawCursor.split("|");
  const offset = Math.max(0, parseInt(cursorText || "0", 10) || 0);
  const searchId = str(searchIdRaw);
  // 不再往 Cookie 里伪造 s_v_web_id：verifyFp/fp 只在会话里真有抖音签发的 s_v_web_id 时才带（见 apiGet）。
  // msToken 必须同时在 query 参数和 Cookie 里且值一致（登录快照常常没落下它，这里补齐并落库）。
  const msInfo = await ensureSessionMsToken(cookies, context);
  let searchCookies = msInfo.cookies;
  const usersTab = request.tabId === "users";
  // 真实来源页：综合搜索页不带 type；视频/用户兜底接口才分别对 ?type=video / ?type=user。
  const searchBase = ORIGIN + "/search/" + encodeURIComponent(keyword);
  const referer = usersTab ? searchBase + "?type=user" : searchBase;
  const refererVideo = searchBase + "?type=video";
  const first = offset === 0;
  const diag: string[] = [];
  const state: { blocked: string } = { blocked: "" };
  // 网页端每个 XHR 都带 webid（localStorage 里的 user_unique_id）；能拿到就带上，拿不到不阻塞搜索。
  const webid = await ensureWebid(cookies, context);
  const ui = pickUifid(cookies);
  diag.push(`env bfp=${browserFpKey(cookies)} webid=${webid ? "yes" : "no"} uifid=${ui ? `${ui.name}(${ui.value.length})` : "no"} verifyFp=${cookieValue(cookies, "s_v_web_id") ? "yes" : "no"} webSign=${ui ? "yes" : "no"} msToken=${msInfo.src}(${msInfo.token.length}) cookies=${cookies.length}→${searchCookies.length} ua=Chrome/${UA_VERSION}`);
  const noteNil = (data: Record<string, any>, nil: SearchNil) => {
    if (nil.type === "verify_check" || nil.item === "verify_check") state.blocked = "verify";
    else if (numeric(data.status_code) === 2483 || nil.type === "need_login") state.blocked = "login";
  };
  const nextCursorOf = (data: Record<string, any>): { olderCursor?: string; endReached: boolean } => {
    const nextRaw = numeric(data.cursor);
    const next = nextRaw !== undefined && nextRaw > offset ? nextRaw : offset + 15;
    const more = (data.has_more === 1 || data.has_more === true) && next > offset;
    const sid = str(asObj(data.extra)?.logid) || searchId || str(asObj(data.log_pb)?.impr_id);
    return { olderCursor: more ? `${next}|${sid}` : undefined, endReached: !more };
  };

  // 综合搜索的参数按网页端真实抓包（与 MyDouyin SearchGeneral 一致）。
  const generalParams: Record<string, string | number> = {
    search_channel: "aweme_general", enable_history: first ? 1 : 0, keyword, search_source: "normal_search",
    query_correct_type: 1, is_filter_search: 0, from_group_id: "", offset, count: 15,
    need_filter_settings: first ? 1 : 0, list_type: "single",
    ...(searchId ? { search_id: searchId } : {}),
  };
  // 综合搜索：每次搜索只发一次请求。被 verify_check 时不再换指纹连发第二次——那只会把会话越刷越进校验冷却。
  const callGeneral = async (): Promise<Record<string, any> | undefined> => {
    state.blocked = "";
    try {
      const data = await apiGet("/aweme/v1/web/general/search/single/", generalParams, searchCookies, context, referer);
      const nil = readSearchNil(data);
      diag.push(searchDiagLine("/aweme/v1/web/general/search/single/", data, nil));
      noteNil(data, nil);
      return data;
    } catch (e) { diag.push(`/aweme/v1/web/general/search/single/ error=${String(e).slice(0, 200)}`); return undefined; }
  };

  if (usersTab) {
    // 用户 tab：先从综合结果里挑用户卡片；挑不到再试专门的用户搜索接口（需要 secsdk 签名，通常拿不到）。
    let sawAnything = false;
    const generalData = await callGeneral();
    if (generalData) {
      sawAnything = true;
      const users = collectSearchUsers(generalData);
      if (users.length) return { items: users, ...nextCursorOf(generalData) };
    }
    if (state.blocked === "") {
      const params: Record<string, string | number> = {
        search_channel: "aweme_user_web", enable_history: 1, keyword, search_source: "normal_search", query_correct_type: 1,
        is_filter_search: 0, from_group_id: "", disable_rs: 0, offset, count: 12, need_filter_settings: 1, list_type: "single",
        pc_search_top_1_params: '{"enable_ai_search_top_1":1}',
        ...(searchId ? { search_id: searchId } : {}),
      };
      try {
        const data = await apiGet("/aweme/v1/web/discover/search/", params, searchCookies, context, referer);
        sawAnything = true;
        const nil = readSearchNil(data);
        diag.push(searchDiagLine("/aweme/v1/web/discover/search/", data, nil));
        noteNil(data, nil);
        const users = collectSearchUsers(data);
        if (users.length) return { items: users, ...nextCursorOf(data) };
      } catch (e) { diag.push(`/aweme/v1/web/discover/search/ error=${String(e).slice(0, 200)}`); }
    }
    const head = state.blocked === "verify" ? SEARCH_VERIFY_HINT : state.blocked === "login" ? SEARCH_LOGIN_HINT : (sawAnything ? "抖音用户搜索无结果" : "抖音用户搜索请求失败");
    return diagnosticPost(head + searchCookieSummary(searchCookies) + "\n" + diag.join("\n"));
  }

  // 视频 tab：先走综合搜索（只要 a_bogus），无结果再兜底试视频接口。
  const generalData = await callGeneral();
  if (generalData) {
    const posts = collectSearchPosts(generalData);
    if (posts.length) {
      return { items: posts.map((post) => ({ type: "post", post } as TimelineItemV1)), ...nextCursorOf(generalData) };
    }
  }

  if (state.blocked === "") {
    try {
      const params: Record<string, string | number> = {
        search_channel: "aweme_video_web", enable_history: 1, keyword, search_source: "normal_search", query_correct_type: 1,
        is_filter_search: 0, from_group_id: "", disable_rs: 0, offset, count: 20, need_filter_settings: 1, list_type: "single",
        pc_search_top_1_params: '{"enable_ai_search_top_1":1}',
        ...(searchId ? { search_id: searchId } : {}),
      };
      const data = await apiGet("/aweme/v1/web/search/item/", params, searchCookies, context, refererVideo);
      const nil = readSearchNil(data);
      diag.push(searchDiagLine("/aweme/v1/web/search/item/", data, nil));
      noteNil(data, nil);
      const posts = collectSearchPosts(data);
      if (posts.length) {
        return { items: posts.map((post) => ({ type: "post", post } as TimelineItemV1)), ...nextCursorOf(data) };
      }
    } catch (e) { diag.push(`/aweme/v1/web/search/item/ error=${String(e).slice(0, 200)}`); }
  }
  const head = state.blocked === "verify" ? SEARCH_VERIFY_HINT : state.blocked === "login" ? SEARCH_LOGIN_HINT : "抖音视频搜索无结果";
  return diagnosticPost(head + searchCookieSummary(searchCookies) + "\n" + diag.join("\n"));
}
defineFlareSocialPlugin({
  login: {
    browser: {
      begin: guarded(() => ({ type: "webCookie", startUrl: ORIGIN + "/" })),
      check: guarded(async (request, context) => {
        const pending = asObj(request.pendingPayload) || {};
        try {
          const probe = context.origin + "/";
          const rawCookies = request.cookies.cookies.filter((c) => c.value && (c.sourceUrl === probe || c.sourceUrl.startsWith(context.origin)));
          const cookies = rawCookies.map(({ name, value }) => ({ name, value }));
          if (!cookieValue(cookies, "sessionid") && !cookieValue(cookies, "sessionid_ss")) return { type: "pending" };
          // 登录成功那一刻 WebView 往往只写完 sessionid 等 5 个 Cookie，页面里的 security-sdk 还没把
          // s_v_web_id / UIFID 等 JS Cookie 写下来；立刻收尾会丢掉这些 Cookie，搜索等风控接口随后被 verify_check 清空。
          // 所以校验通过后再多等一会（最多 LOGIN_COOKIE_WAIT_MS），等它们出现再落库；超时也照常完成登录。
          //
          // 注意：check 的单次调用有 30 秒硬超时，超时/普通异常都会被运行时判 fatal（3 次就把插件暂停）。
          // 所以校验通过后这里不再做任何耗时网络操作（不补 Cookie、不拉关注列表），只把当前 Cookie 原样落库；
          // 设备 Cookie / 关注列表都留到账号加好后的首次时间线刷新再补。
          let profile: ProfileV1 | undefined = asObj(pending.profile) ? (pending.profile as unknown as ProfileV1) : undefined;
          let waitSince = numeric(pending.waitSince) ?? 0;
          if (!profile) {
            profile = await profileSelf(cookies, context);
            if (!profile) return { type: "pending" };
            waitSince = Date.now();
          }
          const hasJsCookies = !!cookieValue(cookies, "s_v_web_id") && !!cookieValue(cookies, "UIFID");
          if (!hasJsCookies && Date.now() - waitSince < LOGIN_COOKIE_WAIT_MS) {
            return { type: "pending", pendingPayload: { waitSince, profile: profile as unknown as JsonValue } };
          }
          return {
            type: "success",
            value: {
              accountId: profile.key.id, origin: context.origin,
              credential: { cookies: sanitizeCookies(cookies) as unknown as JsonValue },
              profile, capabilities: CAPABILITIES,
            },
          };
        } catch (e) {
          // 网络抖动等失败退回 pending 让下一次轮询重试；连续失败时改成带错误码的插件错误，把原因显示到登录页上。
          const fails = (numeric(pending.fails) || 0) + 1;
          const message = str((e as any)?.message || e).slice(0, 160) || "未知错误";
          if (fails >= 3) fail("Remote", "error.login", `抖音登录检查失败（第${fails}次）：${message}`);
          return { type: "pending", pendingPayload: { ...pending, fails, lastErr: message } as unknown as JsonValue };
        }
      }),
    },
  },
  capabilities: {
    accountCapabilities: { negotiate: guarded(() => ({ capabilities: CAPABILITIES })) },
    timeline: { page: guarded(({ page }, context) => timelinePage(page, context)) },
    profile: {
      byId: guarded((request, context) => resolveProfile(request.key.id, context)),
      byHandle: guarded((request, context) => resolveProfile(request.handle, context)),
      timeline: guarded((request, context) => profileTimelinePage(request, context)),
    },
    post: {
      detail: guarded((request, context) => postDetailPage(request.key.id, context)),
      context: guarded((request, context) => postContextPage(request.key.id, request.page, context)),
    },
    relation: {
      state: guarded((request, context) => relationState(request.key, context)),
      mutate: guarded((request, context) => relationMutate(request, context)),
    },
    search: {
      searchPage: guarded((request, context) => searchPage(request, context)),
    },
  },
});
