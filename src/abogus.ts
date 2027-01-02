// @ts-nocheck
import smCrypto from "sm-crypto";
import { encodeFormComponent } from "./websign";

const sm3 = (smCrypto as any).sm3 as (input: number[]) => string;
const FIXED_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const FIXED_FP = "1920|1080|1920|1080|0|0|0|0|0|0|0|0|0|0|0|0|Win32";
function utf8Bytes(input: string): number[] {
  const out: number[] = [];
  for (let i = 0; i < input.length; i++) {
    let c = input.charCodeAt(i);
    if (c < 0x80) out.push(c);
    else if (c < 0x800) { out.push(0xc0 | (c >> 6), 0x80 | (c & 63)); }
    else if (c >= 0xd800 && c <= 0xdbff && i + 1 < input.length) {
      const c2 = input.charCodeAt(++i);
      const cp = 0x10000 + ((c & 0x3ff) << 10) + (c2 & 0x3ff);
      out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
    } else { out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)); }
  }
  return out;
}
function getUserAgent(): string { return FIXED_UA; }
function getDevice(): { windowFingerprint: string } { return { windowFingerprint: FIXED_FP }; }

var CHARACTER = "Dkdpgh2ZmsQB80/MfvV36XI1R45-WUAlEixNLwoqYTOPuzKFjJnry79HbGcaStCe";
var CHARACTER2 = "ckdp1h4ZKsUB80/Mfvw36XIgR25+WQAlEi7NLboqYTOPuzmFjJnryx9HVGDaStCe";
var CHARACTER_LIST = [CHARACTER, CHARACTER2];
var UA_KEY2 = [0, 1, 14];
var BIG_ARRAY = [
  121,
  243,
  55,
  234,
  103,
  36,
  47,
  228,
  30,
  231,
  106,
  6,
  115,
  95,
  78,
  101,
  250,
  207,
  198,
  50,
  139,
  227,
  220,
  105,
  97,
  143,
  34,
  28,
  194,
  215,
  18,
  100,
  159,
  160,
  43,
  8,
  169,
  217,
  180,
  120,
  247,
  45,
  90,
  11,
  27,
  197,
  46,
  3,
  84,
  72,
  5,
  68,
  62,
  56,
  221,
  75,
  144,
  79,
  73,
  161,
  178,
  81,
  64,
  187,
  134,
  117,
  186,
  118,
  16,
  241,
  130,
  71,
  89,
  147,
  122,
  129,
  65,
  40,
  88,
  150,
  110,
  219,
  199,
  255,
  181,
  254,
  48,
  4,
  195,
  248,
  208,
  32,
  116,
  167,
  69,
  201,
  17,
  124,
  125,
  104,
  96,
  83,
  80,
  127,
  236,
  108,
  154,
  126,
  204,
  15,
  20,
  135,
  112,
  158,
  13,
  1,
  188,
  164,
  210,
  237,
  222,
  98,
  212,
  77,
  253,
  42,
  170,
  202,
  26,
  22,
  29,
  182,
  251,
  10,
  173,
  152,
  58,
  138,
  54,
  141,
  185,
  33,
  157,
  31,
  252,
  132,
  233,
  235,
  102,
  196,
  191,
  223,
  240,
  148,
  39,
  123,
  92,
  82,
  128,
  109,
  57,
  24,
  38,
  113,
  209,
  245,
  2,
  119,
  153,
  229,
  189,
  214,
  230,
  174,
  232,
  63,
  52,
  205,
  86,
  140,
  66,
  175,
  111,
  171,
  246,
  133,
  238,
  193,
  99,
  60,
  74,
  91,
  225,
  51,
  76,
  37,
  145,
  211,
  166,
  151,
  213,
  206,
  0,
  200,
  244,
  176,
  218,
  44,
  184,
  172,
  49,
  216,
  93,
  168,
  53,
  21,
  183,
  41,
  67,
  85,
  224,
  155,
  226,
  242,
  87,
  177,
  146,
  70,
  190,
  12,
  162,
  19,
  137,
  114,
  25,
  165,
  163,
  192,
  23,
  59,
  9,
  94,
  179,
  107,
  35,
  7,
  142,
  131,
  239,
  203,
  149,
  136,
  61,
  249,
  14,
  156
];
var SORT_INDEX = [
  18,
  20,
  52,
  26,
  30,
  34,
  58,
  38,
  40,
  53,
  42,
  21,
  27,
  54,
  55,
  31,
  35,
  57,
  39,
  41,
  43,
  22,
  28,
  32,
  60,
  36,
  23,
  29,
  33,
  37,
  44,
  45,
  59,
  46,
  47,
  48,
  49,
  50,
  24,
  25,
  65,
  66,
  70,
  71
];
var SORT_INDEX_2 = [
  18,
  20,
  26,
  30,
  34,
  38,
  40,
  42,
  21,
  27,
  31,
  35,
  39,
  41,
  43,
  22,
  28,
  32,
  36,
  23,
  29,
  33,
  37,
  44,
  45,
  46,
  47,
  48,
  49,
  50,
  24,
  25,
  52,
  53,
  54,
  55,
  57,
  58,
  59,
  60,
  65,
  66,
  70,
  71
];
function jsShiftRight(val, n) {
  return val % 4294967296 >>> n;
}
function toCharArray(s) {
  return Array.from(s).map((c) => c.charCodeAt(0));
}
function toCharStr(arr) {
  return arr.map((n) => String.fromCharCode(n)).join("");
}
function generateRandomBytes(length = 3) {
  const result = [];
  for (let i = 0; i < length; i++) {
    const rd = Math.floor(Math.random() * 1e4);
    result.push(
      String.fromCharCode(rd & 255 & 170 | 1),
      String.fromCharCode(rd & 255 & 85 | 2),
      String.fromCharCode(jsShiftRight(rd, 8) & 170 | 5),
      String.fromCharCode(jsShiftRight(rd, 8) & 85 | 40)
    );
  }
  return result.join("");
}
function sm3ToArray(input) {
  const sm3Func = sm3;
  let hexResult;
  if (typeof input === "string") {
    const bytes = utf8Bytes(input);
    hexResult = sm3Func(bytes);
  } else {
    hexResult = sm3Func(input);
  }
  const result = [];
  for (let i = 0; i < hexResult.length; i += 2) {
    result.push(parseInt(hexResult.slice(i, i + 2), 16));
  }
  return result;
}
function rc4Encrypt2(key, plaintext) {
  const S = Array.from({ length: 256 }, (_, i2) => i2);
  let j = 0;
  for (let i2 = 0; i2 < 256; i2++) {
    j = (j + S[i2] + key[i2 % key.length]) % 256;
    [S[i2], S[j]] = [S[j], S[i2]];
  }
  let i = 0;
  j = 0;
  const ciphertext = [];
  for (const char of plaintext) {
    i = (i + 1) % 256;
    j = (j + S[i]) % 256;
    [S[i], S[j]] = [S[j], S[i]];
    const K = S[(S[i] + S[j]) % 256];
    ciphertext.push(char.charCodeAt(0) ^ K);
  }
  return ciphertext;
}
function base64Encode(inputString, alphabetIndex = 0) {
  const alphabet = CHARACTER_LIST[alphabetIndex];
  let binaryString = "";
  for (const char of inputString) {
    binaryString += char.charCodeAt(0).toString(2).padStart(8, "0");
  }
  const paddingLength = (6 - binaryString.length % 6) % 6;
  binaryString += "0".repeat(paddingLength);
  let output = "";
  for (let i = 0; i < binaryString.length; i += 6) {
    const index = parseInt(binaryString.slice(i, i + 6), 2);
    output += alphabet[index];
  }
  output += "=".repeat(Math.floor(paddingLength / 2));
  return output;
}
function abogusEncode(abogusBytes, alphabetIndex) {
  const alphabet = CHARACTER_LIST[alphabetIndex];
  const result = [];
  for (let i = 0; i < abogusBytes.length; i += 3) {
    let n;
    if (i + 2 < abogusBytes.length) {
      n = abogusBytes.charCodeAt(i) << 16 | abogusBytes.charCodeAt(i + 1) << 8 | abogusBytes.charCodeAt(i + 2);
    } else if (i + 1 < abogusBytes.length) {
      n = abogusBytes.charCodeAt(i) << 16 | abogusBytes.charCodeAt(i + 1) << 8;
    } else {
      n = abogusBytes.charCodeAt(i) << 16;
    }
    const shifts = [18, 12, 6, 0];
    const masks = [16515072, 258048, 4032, 63];
    for (let idx = 0; idx < 4; idx++) {
      if (shifts[idx] === 6 && i + 1 >= abogusBytes.length) break;
      if (shifts[idx] === 0 && i + 2 >= abogusBytes.length) break;
      result.push(alphabet[(n & masks[idx]) >> shifts[idx]]);
    }
  }
  const padding = (4 - result.length % 4) % 4;
  result.push("=".repeat(padding));
  return result.join("");
}
function transformBytes(bytesList, bigArray) {
  const bytesStr = toCharStr(bytesList);
  const resultStr = [];
  let indexB = bigArray[1];
  let initialValue = 0;
  let valueE = 0;
  for (let index = 0; index < bytesStr.length; index++) {
    const char = bytesStr[index];
    if (index === 0) {
      initialValue = bigArray[indexB];
      const sumInitial2 = indexB + initialValue;
      bigArray[1] = initialValue;
      bigArray[indexB] = indexB;
      const charValue = char.charCodeAt(0);
      const adjustedSum = sumInitial2 % bigArray.length;
      const valueF = bigArray[adjustedSum];
      resultStr.push(String.fromCharCode(charValue ^ valueF));
    } else {
      let sumInitial2 = initialValue + valueE;
      const charValue = char.charCodeAt(0);
      sumInitial2 = sumInitial2 % bigArray.length;
      const valueF = bigArray[sumInitial2];
      resultStr.push(String.fromCharCode(charValue ^ valueF));
    }
    valueE = bigArray[(index + 2) % bigArray.length];
    const sumInitial = (indexB + valueE) % bigArray.length;
    initialValue = bigArray[sumInitial];
    bigArray[sumInitial] = bigArray[(index + 2) % bigArray.length];
    bigArray[(index + 2) % bigArray.length] = initialValue;
    indexB = sumInitial;
  }
  return resultStr.join("");
}
function getABogus(params, body = "", opts = {}) {
  const userAgent = opts.userAgent || getUserAgent();
  const browserFp = opts.fingerprint || getDevice().windowFingerprint;
  const requestOptions = opts.options || [0, 1, 14];
  const salt = "cus";
  const aid = 6383;
  const pageId = 0;
  const bigArray = [...BIG_ARRAY];
  const addSalt = (param) => param + salt;
  const paramsToArray = (param, shouldAddSalt = true) => {
    const processed = typeof param === "string" && shouldAddSalt ? addSalt(param) : param;
    return sm3ToArray(processed);
  };
  const startEncryption = Date.now();
  const array1 = paramsToArray(paramsToArray(params));
  const array2 = paramsToArray(paramsToArray(body));
  const encryptedUa = rc4Encrypt2(UA_KEY2, userAgent);
  const base64Ua = base64Encode(toCharStr(encryptedUa), 1);
  const array3 = paramsToArray(base64Ua, false);
  const endEncryption = Date.now();
  const abDir = {
    8: 3,
    18: 44,
    66: 0,
    69: 0,
    70: 0,
    71: 0
  };
  abDir[20] = startEncryption >> 24 & 255;
  abDir[21] = startEncryption >> 16 & 255;
  abDir[22] = startEncryption >> 8 & 255;
  abDir[23] = startEncryption & 255;
  abDir[24] = Math.floor(startEncryption / 256 / 256 / 256 / 256) >> 0;
  abDir[25] = Math.floor(startEncryption / 256 / 256 / 256 / 256 / 256) >> 0;
  abDir[26] = requestOptions[0] >> 24 & 255;
  abDir[27] = requestOptions[0] >> 16 & 255;
  abDir[28] = requestOptions[0] >> 8 & 255;
  abDir[29] = requestOptions[0] & 255;
  abDir[30] = Math.floor(requestOptions[1] / 256) & 255;
  abDir[31] = requestOptions[1] % 256 & 255;
  abDir[32] = requestOptions[1] >> 24 & 255;
  abDir[33] = requestOptions[1] >> 16 & 255;
  abDir[34] = requestOptions[2] >> 24 & 255;
  abDir[35] = requestOptions[2] >> 16 & 255;
  abDir[36] = requestOptions[2] >> 8 & 255;
  abDir[37] = requestOptions[2] & 255;
  abDir[38] = array1[21];
  abDir[39] = array1[22];
  abDir[40] = array2[21];
  abDir[41] = array2[22];
  abDir[42] = array3[23];
  abDir[43] = array3[24];
  abDir[44] = endEncryption >> 24 & 255;
  abDir[45] = endEncryption >> 16 & 255;
  abDir[46] = endEncryption >> 8 & 255;
  abDir[47] = endEncryption & 255;
  abDir[48] = abDir[8];
  abDir[49] = Math.floor(endEncryption / 256 / 256 / 256 / 256) >> 0;
  abDir[50] = Math.floor(endEncryption / 256 / 256 / 256 / 256 / 256) >> 0;
  abDir[51] = pageId >> 24 & 255;
  abDir[52] = pageId >> 16 & 255;
  abDir[53] = pageId >> 8 & 255;
  abDir[54] = pageId & 255;
  abDir[55] = pageId;
  abDir[56] = aid;
  abDir[57] = aid & 255;
  abDir[58] = aid >> 8 & 255;
  abDir[59] = aid >> 16 & 255;
  abDir[60] = aid >> 24 & 255;
  abDir[64] = browserFp.length;
  abDir[65] = browserFp.length;
  const sortedValues = SORT_INDEX.map((i) => abDir[i] || 0);
  const edgeFpArray = toCharArray(browserFp);
  let abXor = (browserFp.length & 255) >> (8 & 255);
  for (let i = 0; i < SORT_INDEX_2.length - 1; i++) {
    if (i === 0) {
      abXor = abDir[SORT_INDEX_2[i]] || 0;
    }
    abXor ^= abDir[SORT_INDEX_2[i + 1]] || 0;
  }
  sortedValues.push(...edgeFpArray);
  sortedValues.push(abXor);
  const abogusBytes = generateRandomBytes() + transformBytes(sortedValues, bigArray);
  const abogus = abogusEncode(abogusBytes, 0);
  return {
    params: `${params}&a_bogus=${abogus}`,
    abogus,
    userAgent,
    body
  };
}

// src/platforms/douyin/utils/sign.ts
function signWithXBogus(params, userAgent) {
  const ua = userAgent || getUserAgent();
  const result = getXBogus(params, ua);
  return result.params;
}
function signWithABogus(params, body = "", userAgent, fingerprint) {
  const result = getABogus(params, body, {
    userAgent: userAgent || getUserAgent(),
    fingerprint: fingerprint || getDevice().windowFingerprint
  });
  return result.params;
}
function signEndpoint(baseEndpoint, params, body = "") {
  const paramStr = Object.entries(params).map(([k, v]) => `${k}=${v}`).join("&");
  const encryption = getEncryption();
  const separator = baseEndpoint.includes("?") ? "&" : "?";
  if (encryption === "xb") {
    const signedParams2 = signWithXBogus(paramStr);
    return `${baseEndpoint}${separator}${signedParams2}`;
  }
  const signedParams = signWithABogus(paramStr, body);
  return `${baseEndpoint}${separator}${signedParams}`;
}
function xbogusStr2Endpoint(userAgent, endpoint) {
  const result = getXBogus(endpoint, userAgent);
  return result.params;
}
function xbogusModel2Endpoint(userAgent, baseEndpoint, params) {
  if (typeof params !== "object" || params === null) {
    throw new TypeError("\u53C2\u6570\u5FC5\u987B\u662F\u5BF9\u8C61\u7C7B\u578B");
  }
  const paramStr = Object.entries(params).map(([k, v]) => `${k}=${v}`).join("&");
  const result = getXBogus(paramStr, userAgent);
  const separator = baseEndpoint.includes("?") ? "&" : "?";
  return `${baseEndpoint}${separator}${paramStr}&X-Bogus=${result.xbogus}`;
}
function abogusStr2Endpoint(userAgent, params, body = "", fingerprint) {
  const result = getABogus(params, body, {
    userAgent,
    fingerprint: fingerprint || getDevice().windowFingerprint
  });
  return result.params;
}
function abogusModel2Endpoint(userAgent, baseEndpoint, params, body = "", fingerprint) {
  if (typeof params !== "object" || params === null) {
    throw new TypeError("\u53C2\u6570\u5FC5\u987B\u662F\u5BF9\u8C61\u7C7B\u578B");
  }
  const paramStr = Object.entries(params).map(([k, v]) => `${k}=${v}`).join("&");
  const result = getABogus(paramStr, body, {
    userAgent,
    fingerprint: fingerprint || getDevice().windowFingerprint
  });
  const separator = baseEndpoint.includes("?") ? "&" : "?";
  return `${baseEndpoint}${separator}${paramStr}&a_bogus=${result.abogus}`;
}


// 按真实页面（URLSearchParams）的编码规则拼查询串并算 a_bogus，返回有序参数对（含末尾的 a_bogus）。
// 后续的 verifyFp/fp/uifid/timestamp/x-secsdk-web-signature 由 websign 统一追加并签名（顺序与线上抓包一致）。
export function signDouyinParts(params: Record<string, string | number>, userAgent: string, fingerprint?: string): { parts: Array<[string, string]>; abogus: string } {
  // a_bogus 的签名输入必须与最终 URL 中的查询串一致：中文关键词、空格等都要先做 URL 编码。
  const parts: Array<[string, string]> = Object.entries(params).map(([k, v]) => [k, String(v)] as [string, string]);
  const paramStr = parts.map(([k, v]) => `${encodeFormComponent(k)}=${encodeFormComponent(v)}`).join("&");
  const result = getABogus(paramStr, "", { userAgent, fingerprint: fingerprint || FIXED_FP });
  parts.push(["a_bogus", result.abogus]);
  return { parts, abogus: result.abogus };
}

export function signDouyinQuery(baseEndpoint: string, params: Record<string, string | number>, userAgent: string, fingerprint?: string, trailing = ""): { url: string; abogus: string } {
  const { parts, abogus } = signDouyinParts(params, userAgent, fingerprint);
  const separator = baseEndpoint.includes("?") ? "&" : "?";
  const query = parts.map(([k, v]) => `${encodeFormComponent(k)}=${encodeFormComponent(v)}`).join("&");
  // 真实网页的顺序：a_bogus 签名时不含 verifyFp/fp，这两个参数追加在 a_bogus 之后。
  const tail = trailing ? `&${trailing}` : "";
  return { url: `${baseEndpoint}${separator}${query}${tail}`, abogus };
}
