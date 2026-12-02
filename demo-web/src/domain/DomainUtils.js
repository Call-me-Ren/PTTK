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
