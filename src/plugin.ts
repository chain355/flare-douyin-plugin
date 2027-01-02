import { signDouyinQuery } from "./abogus";
import { fetchRealMsToken } from "./mstoken";

const ORIGIN = "https://www.douyin.com";
const HOST = "www.douyin.com";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const FP = "1920|1080|1920|1080|0|0|0|0|0|0|0|0|0|0|0|0|Win32";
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

type Cookie = { name: string; value: string };
type FollowUser = { id: string; secUid: string; name: string; avatar?: string };

function fail(code: string, key: string, message: string): never {
  throw flare.error({ code: code as any, message: { key, value: message } } as any);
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

function baseParams(): Record<string, string | number> {
  return {
    device_platform: "webapp", aid: "6383", channel: "channel_pc_web", pc_client_type: 1,
    publish_video_strategy_type: 2, version_code: "290100", version_name: "29.1.0",
    cookie_enabled: "true", screen_width: 1920, screen_height: 1080,
    browser_language: "zh-CN", browser_platform: "Win32", browser_name: "Chrome",
    browser_version: "131.0.0.0", browser_online: "true", engine_name: "Blink",
    engine_version: "131.0.0.0", os_name: "Windows", os_version: "10", cpu_core_num: 8,
    pc_libra_divert: "Windows", device_memory: 8, platform: "PC", downlink: 10, effective_type: "4g", round_trip_time: 100,
    msToken: "",
  };
}
async function apiGet(path: string, params: Record<string, string | number>, cookies: Cookie[], context?: PluginInvocationContextV1, referer?: string): Promise<Record<string, any>> {
  const p = { ...baseParams(), ...params };
  let ms = cookieValue(cookies, "msToken");
  if (path.includes("/search/")) {
    const real = await fetchRealMsToken();
    if (real) ms = real;
  }
  if (ms) p.msToken = ms; else if (!p.msToken) p.msToken = fakeToken();
  const verifyFp = cookieValue(cookies, "s_v_web_id");
  if (verifyFp && !("verifyFp" in p)) { p.verifyFp = verifyFp; p.fp = verifyFp; }
  const uifid = cookieValue(cookies, "UIFID") || cookieValue(cookies, "UIFID_TEMP");
  if (uifid) p.uifid = uifid;
  const { url } = signDouyinQuery(ORIGIN + path, p, UA, FP);
  const res = await flare.http.request({
    method: "GET", url, cookies: cookies.map((c) => ({ name: c.name, value: c.value })),
    headers: {
      "User-Agent": UA, Referer: referer || ORIGIN + "/", Accept: "application/json, text/plain, */*", "Accept-Language": "zh-CN,zh;q=0.9",
      "x-tt-argus": "1", ...(uifid ? { uifid } : {}),
    },
    timeoutMillis: REQUEST_TIMEOUT_MS,
  });
  if (context) await updateCookies(res.headers, context);
  if (res.status < 200 || res.status >= 300) fail("Remote", "error.http", `抖音请求失败（HTTP ${res.status}）`);
  if (!res.body.trim()) fail("Remote", "error.empty", "抖音返回空内容，登录态可能已失效");
  try { return asObj(JSON.parse(res.body)) || {}; } catch { fail("InvalidResponse", "error.json", "抖音响应不是有效 JSON"); }
  return {};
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
async function enrichLoginCookies(cookieMap: Map<string, string>): Promise<void> {
  try {
    const res = await flare.http.request({
      method: "GET", url: ORIGIN + "/",
      cookies: [...cookieMap.entries()].map(([name, value]) => ({ name, value })),
      headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", "Accept-Language": "zh-CN,zh;q=0.9" },
      timeoutMillis: 15000,
    });
    mergeSetCookies(cookieMap, res?.headers);
  } catch { /* ignore */ }
  try {
    const ms = await fetchRealMsToken();
    if (ms) cookieMap.set("msToken", ms);
  } catch { /* ignore */ }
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

async function fetchFollowing(cookies: Cookie[], secUid: string, userId: string): Promise<FollowUser[]> {
  const users: FollowUser[] = [];
  const seen = new Set<string>();
  let offset = 0; let total = 0;
  // 最多 30 页，并受整次调用预算约束（callStartedAt），避免把 30 秒调用预算吃光。
  for (let page = 0; page < 30; page++) {
    if (Date.now() - (callStartedAt || Date.now()) > REFRESH_DEADLINE_MS) break;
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
    if (!list.length || (data.has_more !== undefined && data.has_more !== 1)) break;
    offset = numeric(data.offset ?? data.min_time) ?? (offset + list.length);
    if (total && users.length >= total) break;
  }
  return users;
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
          if (fresh.length) {
            users = fresh;
            await saveFollowing(owner, users, Date.now()).catch(() => undefined);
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
    if (!exists) await saveFollowing(owner, [...users, { id: key.id, secUid: key.id, name: key.id }], Date.now());
  } else if (exists) {
    await saveFollowing(owner, users.filter((u) => u.id !== key.id && u.secUid !== key.id), Date.now());
  }
  return { type: "updatedRelation", relation: { profileKey: key, following: request.action === "Follow" } };
}
function collectSearchPosts(data: any): PostV1[] {
  const root = asObj(data) || {};
  const layers = [root];
  for (const extra of [asObj(root.data), asObj(asObj(root.data)?.data)]) if (extra) layers.push(extra);
  const raw: any[] = [];
  for (const layer of layers) {
    for (const list of [layer.data, layer.aweme_list, layer.items]) {
      if (!Array.isArray(list)) continue;
      for (const item of list) {
        const obj = asObj(item) || {};
        const aweme = asObj(obj.aweme_info) || asObj(obj.aweme) || (str(obj.aweme_id) ? obj : undefined);
        if (aweme) raw.push(aweme);
      }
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
  const take = (list: any) => { for (const item of arr(list)) { const o = asObj(item) || {}; const u = asObj(o.user_info) || asObj(o.user) || (str(o.uid) || str(o.sec_uid) ? o : undefined); if (u) raw.push(u); } };
  take(root.user_list);
  for (const layer of [asObj(root.data), asObj(asObj(root.data)?.data)]) {
    if (!layer) continue;
    take(layer.user_list); take(layer.data); take(layer.items);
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
function searchWebId(cookies: Cookie[]): string {
  return cookieValue(cookies, "webid") || cookieValue(cookies, "web_id") || cookieValue(cookies, "s_v_web_id") || "";
}
async function searchPage(request: SearchPageRequestV1, context: PluginInvocationContextV1): Promise<PageV1<TimelineItemV1 | ProfileV1>> {
  const cookies = (await readSession(context)).cookies;
  const keyword = str(request.query).trim();
  if (!keyword) return { items: [], endReached: true };
  if (!cookies.length) return diagnosticPost("抖音搜索未读取到登录 Cookie，请在搜索页选择已登录的抖音账号。");
  const rawCursor = request.page.direction === "refresh" ? "" : str(request.page.cursor);
  const [offsetText, searchId] = rawCursor.split("|");
  const offset = Math.max(0, parseInt(offsetText || "0", 10) || 0);
  const webid = searchWebId(cookies);
  const pcTop = '{"enable_ai_search_top_1":1}';
  const videoBase: Record<string, string | number> = {
    search_channel: "aweme_video_web", enable_history: 1, keyword, search_source: "switch_tab",
    query_correct_type: 1, is_filter_search: 0, from_group_id: "", disable_rs: 0,
    offset, count: 20, need_filter_settings: 0, list_type: "single",
    version_code: "170400", version_name: "17.4.0", pc_search_top_1_params: pcTop,
    ...(webid ? { webid } : {}), ...(searchId ? { search_id: searchId } : {}),
  };
  const generalBase: Record<string, string | number> = {
    ...videoBase, search_channel: "aweme_general", version_code: "190600", version_name: "19.6.0",
  };
  const userBase: Record<string, string | number> = {
    search_channel: "aweme_user_web", keyword, search_source: "switch_tab",
    query_correct_type: 1, is_filter_search: 0, from_group_id: "", disable_rs: 0,
    offset, count: 20, need_filter_settings: 0, list_type: "single",
    version_code: "170400", version_name: "17.4.0", pc_search_top_1_params: pcTop,
    ...(webid ? { webid } : {}), ...(searchId ? { search_id: searchId } : {}),
  };
  const diag: string[] = [];
  if (request.tabId === "users") {
    const attempts = [
      { path: "/aweme/v1/web/discover/search/", params: { ...userBase } },
      { path: "/aweme/v1/web/general/search/single/", params: { ...userBase } },
    ];
    for (const attempt of attempts) {
      try {
        const data = await apiGet(attempt.path, attempt.params, cookies, context, `https://www.douyin.com/search/${encodeURIComponent(keyword)}?type=user`);
        const users = collectSearchUsers(data);
        if (users.length) {
          const hasMore = data.has_more === 1 && users.length > 0;
          const sid = str(asObj(data.log_pb)?.impr_id);
          return { items: users, olderCursor: hasMore ? `${offset + users.length}|${sid}` : undefined, endReached: !hasMore };
        }
        diag.push(`${attempt.path} code=${str(data?.status_code)} msg=${str(data?.status_msg || data?.message)} keys=${Object.keys(data || {}).join(",")} dataLen=${arr(data?.data).length} userLen=${arr(data?.user_list).length}`);
      } catch (e) { diag.push(`${attempt.path} error=${String(e).slice(0, 160)}`); }
    }
    return diagnosticPost(`抖音用户搜索无结果。Cookie数=${cookies.length}，含msToken=${cookieValue(cookies, "msToken").length}，names=${cookies.map((c) => c.name).join(",")}。
${diag.join("\n")}`);
  }
  const attempts = [
    { path: "/aweme/v1/web/search/item/", params: { ...videoBase } },
    { path: "/aweme/v1/web/general/search/single/", params: { ...generalBase } },
  ];
  for (const attempt of attempts) {
    try {
      const data = await apiGet(attempt.path, attempt.params, cookies, context, `https://www.douyin.com/search/${encodeURIComponent(keyword)}?type=video`);
      const posts = collectSearchPosts(data);
      if (posts.length) {
        const hasMore = data.has_more === 1 && posts.length > 0;
        const sid = str(asObj(data.log_pb)?.impr_id);
        return {
          items: posts.map((post) => ({ type: "post", post } as TimelineItemV1)),
          olderCursor: hasMore ? `${offset + posts.length}|${sid}` : undefined, endReached: !hasMore,
        };
      }
      const first = arr(data?.data)[0];
      diag.push(`${attempt.path} code=${str(data?.status_code)} msg=${str(data?.status_msg || data?.message)} keys=${Object.keys(data || {}).join(",")} dataLen=${arr(data?.data).length} firstKeys=${first ? Object.keys(first).slice(0, 8).join(",") : "-"}`);
    } catch (e) { diag.push(`${attempt.path} error=${String(e).slice(0, 160)}`); }
  }
  return diagnosticPost(`抖音视频搜索无结果。Cookie数=${cookies.length}，含msToken=${cookieValue(cookies, "msToken").length}，names=${cookies.map((c) => c.name).join(",")}。
${diag.join("\n")}`);
}

defineFlareSocialPlugin({
  login: {
    browser: {
      begin() { return { type: "webCookie", startUrl: ORIGIN + "/" }; },
      async check(request, context) {
        const probe = context.origin + "/";
        const rawCookies = request.cookies.cookies.filter((c) => c.value && (c.sourceUrl === probe || c.sourceUrl.startsWith(context.origin)));
        const cookies = rawCookies.map(({ name, value }) => ({ name, value }));
        if (!cookieValue(cookies, "sessionid") && !cookieValue(cookies, "sessionid_ss")) return { type: "pending" };
        const profile = await profileSelf(cookies, context);
        if (!profile) return { type: "pending" };
        const cookieMap = new Map<string, string>();
        for (const c of cookies) cookieMap.set(c.name, c.value);
        // 登录刚完成时 WebView 往往只来得及写入 sessionid 等 5 个 Cookie，补齐首页下发的设备 Cookie 与真实 msToken。
        await enrichLoginCookies(cookieMap);
        try {
          const secUid = String((profile.url || "").split("/user/")[1] || "");
          if (secUid) {
            const following = await fetchFollowing([...cookieMap.entries()].map(([name, value]) => ({ name, value })), secUid, profile.key.id);
            if (following.length) await saveFollowing(profile.key.id, following, Date.now());
          }
        } catch { /* 登录已成功，关注列表留待首次刷新补拉 */ }
        return {
          type: "success",
          value: {
            accountId: profile.key.id, origin: context.origin,
            credential: { cookies: [...cookieMap.entries()].map(([name, value]) => ({ name, value })) },
            profile, capabilities: CAPABILITIES,
          },
        };
      },
    },
  },
  capabilities: {
    accountCapabilities: { negotiate: () => ({ capabilities: CAPABILITIES }) },
    timeline: { async page({ page }, context) { return timelinePage(page, context); } },
    profile: {
      async byId(request, context) { return resolveProfile(request.key.id, context); },
      async byHandle(request, context) { return resolveProfile(request.handle, context); },
      async timeline(request, context) { return profileTimelinePage(request, context); },
    },
    post: {
      async detail(request, context) { return postDetailPage(request.key.id, context); },
      async context(request, context) { return postContextPage(request.key.id, request.page, context); },
    },
    relation: {
      async state(request, context) { return relationState(request.key, context); },
      async mutate(request, context) { return relationMutate(request, context); },
    },
    search: {
      async searchPage(request, context) { return searchPage(request, context); },
    },
  },
});
