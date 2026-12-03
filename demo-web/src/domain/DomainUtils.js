/**
 * DomainUtils.js — Tiện ích dùng chung cho tầng Domain Services:
 * - DomainError (kèm error code & field để UI hiển thị Inline Validation / Error Banner)
 * - Xử lý DateTime chuẩn đồng hồ địa phương 'YYYY-MM-DDTHH:mm:ss' không lệch múi giờ
 * - Chuẩn hóa DateRange & sinh mã định danh nhất quán với SeedData
 */

import { DateRange } from './DateRange.js';
import { PricingEngine } from './PricingEngine.js';

const MS_PER_MINUTE = 60_000;
const LOCAL_DATETIME_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?$/;

function pad2(num) {
  return String(num).padStart(2, '0');
}

/**
 * Lỗi nghiệp vụ có cấu trúc giúp tầng UI hiển thị Error Banner và Inline Validation theo field.
 */
export class DomainError extends Error {
  /**
   * @param {string} code - Mã lỗi chuẩn hóa (VD: INSUFFICIENT_INVENTORY, HOLD_EXPIRED)
   * @param {string} message - Thông báo tiếng Việt rõ ràng cho người dùng
   * @param {Object} [options]
   * @param {string | null} [options.field=null] - Tên trường form liên quan (nếu có)
   * @param {Object} [options.details={}] - Dữ liệu bổ sung phục vụ debug / UI
   */
  constructor(code, message, { field = null, details = {} } = {}) {
    super(message);
    this.name = 'DomainError';
    this.code = code;
    this.field = field;
    this.details = details;
  }
}

/**
 * Chuẩn hóa chuỗi DateTime / Date / undefined thành các thành phần đồng hồ địa phương.
 * Hỗ trợ 'YYYY-MM-DD', 'YYYY-MM-DDTHH:mm', 'YYYY-MM-DDTHH:mm:ss', Date object.
 * @param {string | Date} [input]
 * @returns {{ year: number, month: number, day: number, hour: number, minute: number, second: number, dateStr: string, isoStr: string, wallClockMs: number }}
 */
export function parseDateTimeParts(input) {
  let year;
  let month;
  let day;
  let hour = 0;
  let minute = 0;
  let second = 0;

  if (input === undefined || input === null) {
    const now = new Date();
    year = now.getFullYear();
    month = now.getMonth() + 1;
    day = now.getDate();
    hour = now.getHours();
    minute = now.getMinutes();
    second = now.getSeconds();
  } else if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) {
      throw new DomainError('INVALID_DATETIME', 'Đối tượng Date không hợp lệ.');
    }
    year = input.getFullYear();
    month = input.getMonth() + 1;
    day = input.getDate();
    hour = input.getHours();
    minute = input.getMinutes();
    second = input.getSeconds();
  } else if (typeof input === 'string') {
    const trimmed = input.trim();
    const match = LOCAL_DATETIME_REGEX.exec(trimmed);
    if (match) {
      const dateStr = DateRange.parseDate(`${match[1]}-${match[2]}-${match[3]}`);
      const [yStr, mStr, dStr] = dateStr.split('-');
      year = Number(yStr);
      month = Number(mStr);
      day = Number(dStr);
      hour = match[4] !== undefined ? Number(match[4]) : 0;
      minute = match[5] !== undefined ? Number(match[5]) : 0;
      second = match[6] !== undefined ? Number(match[6]) : 0;

      if (hour > 23 || minute > 59 || second > 59) {
        throw new DomainError('INVALID_DATETIME', `Thời gian không hợp lệ: "${input}".`);
      }
    } else {
      const parsed = new Date(trimmed);
      if (Number.isNaN(parsed.getTime())) {
        throw new DomainError(
          'INVALID_DATETIME',
          `Định dạng ngày giờ không hợp lệ: "${input}".`
        );
      }
      year = parsed.getFullYear();
      month = parsed.getMonth() + 1;
      day = parsed.getDate();
      hour = parsed.getHours();
      minute = parsed.getMinutes();
      second = parsed.getSeconds();
    }
  } else {
    throw new DomainError(
      'INVALID_DATETIME',
      `Kiểu dữ liệu thời gian không hợp lệ: ${typeof input}.`
    );
  }

  const dateStr = `${year}-${pad2(month)}-${pad2(day)}`;
  const isoStr = `${dateStr}T${pad2(hour)}:${pad2(minute)}:${pad2(second)}`;
  const wallClockMs = Date.UTC(year, month - 1, day, hour, minute, second);

  return {
    year,
    month,
    day,
    hour,
    minute,
    second,
    dateStr,
    isoStr,
    wallClockMs,
  };
}

/**
 * Định dạng đầu vào thời gian thành chuỗi chuẩn 'YYYY-MM-DDTHH:mm:ss'.
 * @param {string | Date} [input]
 * @returns {string}
 */
export function formatDateTime(input) {
  return parseDateTimeParts(input).isoStr;
}

/**
 * Trích xuất phần ngày 'YYYY-MM-DD' từ chuỗi Date/DateTime hoặc đối tượng Date.
 * @param {string | Date} [input]
 * @returns {string}
 */
export function extractIsoDate(input) {
  return parseDateTimeParts(input).dateStr;
}

/**
 * Cộng thêm số phút (âm hoặc dương) vào một mốc thời gian và trả về 'YYYY-MM-DDTHH:mm:ss'.
 * Dùng UTC timeline nội bộ để tránh sai số DST / múi giờ.
 * @param {string | Date} input
 * @param {number} minutes
 * @returns {string}
 */
export function addMinutes(input, minutes) {
  if (!Number.isFinite(minutes)) {
    throw new DomainError('INVALID_MINUTES', 'Số phút cộng thêm không hợp lệ.');
  }
  const parts = parseDateTimeParts(input);
  const shifted = new Date(parts.wallClockMs + Math.round(minutes) * MS_PER_MINUTE);
  return (
    `${shifted.getUTCFullYear()}-${pad2(shifted.getUTCMonth() + 1)}-${pad2(shifted.getUTCDate())}` +
    `T${pad2(shifted.getUTCHours())}:${pad2(shifted.getUTCMinutes())}:${pad2(shifted.getUTCSeconds())}`
  );
}

/**
 * So sánh 2 mốc thời gian: trả về -1 nếu a < b, 0 nếu a == b, 1 nếu a > b.
 * @param {string | Date} a
 * @param {string | Date} b
 * @returns {number}
 */
export function compareDateTimes(a, b) {
  const diff = parseDateTimeParts(a).wallClockMs - parseDateTimeParts(b).wallClockMs;
  if (diff < 0) return -1;
  if (diff > 0) return 1;
  return 0;
}

/**
 * Chuẩn hóa đối tượng DateRange hoặc { startDate, endDate } / { checkInDate, checkOutDate }.
 * @param {DateRange | { startDate?: string | Date, endDate?: string | Date, checkInDate?: string | Date, checkOutDate?: string | Date }} input
 * @param {string} [fieldName='dateRange']
 * @returns {DateRange}
 */
export function toDateRange(input, fieldName = 'dateRange') {
  if (input instanceof DateRange) {
    return input;
  }
  if (!input || typeof input !== 'object') {
    throw new DomainError('INVALID_DATE_RANGE', 'Khoảng ngày lưu trú không hợp lệ.', {
      field: fieldName,
    });
  }
  const start = input.startDate ?? input.checkInDate;
  const end = input.endDate ?? input.checkOutDate;
  try {
    return new DateRange(start, end);
  } catch (err) {
    throw new DomainError('INVALID_DATE_RANGE', err.message, { field: fieldName });
  }
}

/**
 * Sinh ID tuần tự tiếp theo theo prefix (VD: BK-008, STAY-005, FL-005).
 * @param {Array<Object>} collection
 * @param {string} prefix
 * @param {string} idKey
 * @param {number} [padLength=3]
 * @returns {string}
 */
export function nextEntityId(collection, prefix, idKey, padLength = 3) {
  const pattern = new RegExp(`^${prefix}-(\\d+)$`);
  let maxNum = 0;
  for (const item of collection || []) {
    const raw = String(item?.[idKey] ?? '');
    const match = pattern.exec(raw);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) {
        maxNum = n;
      }
    }
  }
  return `${prefix}-${String(maxNum + 1).padStart(padLength, '0')}`;
}

/**
 * Sinh mã đặt phòng thân thiện chuẩn BK-YYYYMM-NNN.
 * @param {string | Date} nowInput
 * @param {Array<Object>} bookings
 * @returns {string}
 */
export function generateBookingCode(nowInput, bookings) {
  const { year, month } = parseDateTimeParts(nowInput);
  const yyyymm = `${year}${pad2(month)}`;
  let maxSeq = 0;
  for (const b of bookings || []) {
    const match = /^BK-\d{6}-(\d+)$/.exec(String(b?.bookingCode ?? ''));
    if (match) {
      const seq = Number(match[1]);
      if (seq > maxSeq) {
        maxSeq = seq;
      }
    }
  }
  return `BK-${yyyymm}-${String(maxSeq + 1).padStart(3, '0')}`;
}

/**
 * Khởi tạo PricingEngine từ state hiện hành.
 * @param {Object} state
 * @returns {PricingEngine}
 */
export function createPricingEngineFromState(state) {
  return new PricingEngine({
    seasons: state?.seasons || [],
    ratePlans: state?.ratePlans || [],
    promotions: state?.promotions || [],
  });
}

/**
 * Đảm bảo mảng đích tồn tại trên state trước khi push.
 * @param {Object} state
 * @param {string} key
 * @returns {Array}
 */
export function ensureStateArray(state, key) {
  if (!state || typeof state !== 'object') {
    throw new DomainError('INVALID_STATE', 'Trạng thái hệ thống (state) không hợp lệ.');
  }
  if (!Array.isArray(state[key])) {
    state[key] = [];
  }
  return state[key];
}

/**
 * Chuẩn hóa số điện thoại (xóa khoảng trắng, dấu chấm, dấu gạch ngang).
 * @param {string} phone
 * @returns {string}
 */
export function normalizePhone(phone) {
  return String(phone ?? '').replace(/[\s.-]/g, '').trim();
}

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function encodeUtf8Bytes(str) {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(str);
  }
  const encoded = unescape(encodeURIComponent(str));
  const bytes = new Uint8Array(encoded.length);
  for (let i = 0; i < encoded.length; i += 1) {
    bytes[i] = encoded.charCodeAt(i);
  }
  return bytes;
}

/**
 * Băm SHA-256 đồng bộ thuần JS (chạy giống nhau 100% trên cả Node.js và trình duyệt offline).
 * @param {string} input
 * @returns {string} Chuỗi hex 64 ký tự
 */
export function sha256Hex(input) {
  const bytes = encodeUtf8Bytes(String(input ?? ''));
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  const highBits = Math.floor(bitLen / 0x100000000);
  const lowBits = bitLen >>> 0;
  view.setUint32(paddedLen - 8, highBits, false);
  view.setUint32(paddedLen - 4, lowBits, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((val) => val.toString(16).padStart(8, '0'))
    .join('');
}

/**
 * Tạo chuỗi hash mật khẩu lưu trữ trong customerAccounts / SQLite.
 * @param {string} rawPassword
 * @returns {string}
 */
export function hashPassword(rawPassword) {
  return `sha256:${sha256Hex(`sgu_hotel_pms_v1:${String(rawPassword ?? '')}`)}`;
}

/**
 * Đối chiếu mật khẩu nhập vào với passwordHash đã lưu.
 * @param {string} rawPassword
 * @param {string} storedHash
 * @returns {boolean}
 */
export function verifyPassword(rawPassword, storedHash) {
  if (!storedHash || typeof storedHash !== 'string') return false;
  if (storedHash.startsWith('sha256:')) {
    return hashPassword(rawPassword) === storedHash;
  }
  return String(rawPassword ?? '') === storedHash;
}
