/**
 * Value Object DateRange theo mẫu Martin Fowler Range (BR-01).
 * Biểu diễn khoảng ngày nửa mở [startDate, endDate) với ràng buộc startDate < endDate.
 * Sử dụng chuỗi ngày chuẩn ISO 'YYYY-MM-DD' để loại bỏ hoàn toàn sai lệch múi giờ.
 */

const MS_PER_DAY = 86_400_000;
const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

function pad2(num) {
  return String(num).padStart(2, '0');
}

function toUtcMs(isoDateStr) {
  const match = ISO_DATE_REGEX.exec(isoDateStr);
  if (!match) {
    throw new Error(`Định dạng ngày không hợp lệ: "${isoDateStr}". Yêu cầu YYYY-MM-DD.`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utcMs = Date.UTC(year, month - 1, day);
  const check = new Date(utcMs);

  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    throw new Error(`Ngày lịch không tồn tại: "${isoDateStr}".`);
  }
  return utcMs;
}

export class DateRange {
  /**
   * Chuẩn hóa chuỗi YYYY-MM-DD hoặc đối tượng Date thành chuỗi YYYY-MM-DD hợp lệ.
   * @param {string | Date} input
   * @returns {string}
   */
  static parseDate(input) {
    if (input instanceof Date) {
      if (Number.isNaN(input.getTime())) {
        throw new Error('Đối tượng Date không hợp lệ.');
      }
      // Xử lý an toàn cho cả Date khởi tạo từ UTC ('YYYY-MM-DD') lẫn Local Date(y, m, d)
      const isUtcMidnight =
        input.getUTCHours() === 0 &&
        input.getUTCMinutes() === 0 &&
        input.getUTCSeconds() === 0 &&
        input.getUTCMilliseconds() === 0;
      const year = isUtcMidnight ? input.getUTCFullYear() : input.getFullYear();
      const month = (isUtcMidnight ? input.getUTCMonth() : input.getMonth()) + 1;
      const day = isUtcMidnight ? input.getUTCDate() : input.getDate();
      return `${year}-${pad2(month)}-${pad2(day)}`;
    }

    if (typeof input === 'string') {
      const trimmed = input.trim();
      toUtcMs(trimmed);
      return trimmed;
    }

    throw new Error(`Kiểu dữ liệu ngày không hợp lệ: ${typeof input}. Yêu cầu chuỗi YYYY-MM-DD hoặc Date.`);
  }

  /**
   * Cộng thêm số ngày nguyên vào một ngày chuẩn YYYY-MM-DD.
   * @param {string | Date} dateInput
   * @param {number} days
   * @returns {string}
   */
  static addDays(dateInput, days) {
    if (!Number.isInteger(days)) {
      throw new Error('Số ngày cộng thêm phải là số nguyên.');
    }
    const normalized = DateRange.parseDate(dateInput);
    const ms = toUtcMs(normalized) + days * MS_PER_DAY;
    const d = new Date(ms);
    return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
  }

  /**
   * Tính số ngày có dấu từ fromDate đến toDate (toDate - fromDate).
   * @param {string | Date} fromDate
   * @param {string | Date} toDate
   * @returns {number}
   */
  static diffDays(fromDate, toDate) {
    const fromStr = DateRange.parseDate(fromDate);
    const toStr = DateRange.parseDate(toDate);
    return Math.round((toUtcMs(toStr) - toUtcMs(fromStr)) / MS_PER_DAY);
  }

  /**
   * Lấy thứ trong tuần theo UTC (0 = Chủ Nhật, 1 = Thứ Hai, ..., 5 = Thứ Sáu, 6 = Thứ Bảy).
   * @param {string | Date} dateInput
   * @returns {number}
   */
  static getDayOfWeek(dateInput) {
    const normalized = DateRange.parseDate(dateInput);
    return new Date(toUtcMs(normalized)).getUTCDay();
  }

  /**
   * Kiểm tra một đêm lưu trú có phải đêm cuối tuần theo BR-08 không (Thứ Sáu = 5, Thứ Bảy = 6).
   * @param {string | Date} dateInput
   * @returns {boolean}
   */
  static isWeekendNight(dateInput) {
    const dow = DateRange.getDayOfWeek(dateInput);
    return dow === 5 || dow === 6;
  }

  /**
   * Tạo đối tượng DateRange cho khoảng nửa mở [startDate, endDate).
   * @param {string | Date} startDate - Ngày nhận phòng dự kiến (a)
   * @param {string | Date} endDate - Ngày trả phòng dự kiến (b)
   */
  constructor(startDate, endDate) {
    const normalizedStart = DateRange.parseDate(startDate);
    const normalizedEnd = DateRange.parseDate(endDate);

    if (normalizedStart >= normalizedEnd) {
      throw new Error(
        `Khoảng ngày không hợp lệ (${normalizedStart} -> ${normalizedEnd}): ngày trả phòng phải lớn hơn ngày nhận phòng (startDate < endDate theo BR-01).`
      );
    }

    this.startDate = normalizedStart;
    this.endDate = normalizedEnd;
    Object.freeze(this);
  }

  /**
   * Kiểm tra một ngày d có nằm trong khoảng nửa mở [startDate, endDate) hay không:
   * startDate <= d < endDate.
   * @param {string | Date} date
   * @returns {boolean}
   */
  includes(date) {
    const target = DateRange.parseDate(date);
    return target >= this.startDate && target < this.endDate;
  }

  /**
   * Kiểm tra hai khoảng nửa mở [a1, b1) và [a2, b2) có chồng lấn nhau không (BR-01):
   * overlaps <=> (a1 < b2) && (a2 < b1).
   * Check-out cùng ngày với Check-in ([10, 12) và [12, 15)) trả về false.
   * @param {DateRange | {startDate: string | Date, endDate: string | Date}} other
   * @returns {boolean}
   */
  overlaps(other) {
    if (!other || typeof other !== 'object') {
      throw new Error('Đối tượng DateRange cần so sánh không hợp lệ.');
    }
    const otherRange =
      other instanceof DateRange
        ? other
        : new DateRange(other.startDate, other.endDate);

    return this.startDate < otherRange.endDate && otherRange.startDate < this.endDate;
  }

  /**
   * Trả về số đêm lưu trú = endDate - startDate (>= 1).
   * @returns {number}
   */
  getNights() {
    return DateRange.diffDays(this.startDate, this.endDate);
  }

  /**
   * Trả về danh sách các ngày (đêm lưu trú) thuộc [startDate, endDate).
   * @returns {string[]}
   */
  getNightDates() {
    const nights = this.getNights();
    const dates = [];
    for (let i = 0; i < nights; i += 1) {
      dates.push(DateRange.addDays(this.startDate, i));
    }
    return dates;
  }

  /**
   * So sánh bằng giá trị giữa hai DateRange.
   * @param {DateRange} other
   * @returns {boolean}
   */
  equals(other) {
    return (
      other instanceof DateRange &&
      this.startDate === other.startDate &&
      this.endDate === other.endDate
    );
  }

  toString() {
    return `[${this.startDate}, ${this.endDate})`;
  }
}
