/**
 * PricingEngine.js — Bộ máy tính giá phòng, khuyến mãi, phụ thu và phí hủy theo chuẩn BR-03..BR-09.
 * Chạy thuần ES Module trên cả Node.js và trình duyệt offline.
 */

import { DateRange } from './DateRange.js';

function toPositiveNumber(value, fieldName) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) {
    throw new Error(`${fieldName} phải là số dương hợp lệ.`);
  }
  return num;
}

function toNonNegativeNumber(value, fieldName) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    throw new Error(`${fieldName} phải là số không âm hợp lệ.`);
  }
  return num;
}

function parseMinutesFromTime(timeInput) {
  if (timeInput instanceof Date) {
    if (Number.isNaN(timeInput.getTime())) {
      throw new Error('Thời điểm giờ không hợp lệ.');
    }
    return timeInput.getHours() * 60 + timeInput.getMinutes();
  }

  if (typeof timeInput !== 'string') {
    throw new Error('Thời điểm giờ phải là chuỗi HH:mm, ISO DateTime hoặc đối tượng Date.');
  }

  const trimmed = timeInput.trim();
  const timeMatch = /(?:^|T)(\d{2}):(\d{2})(?::\d{2})?/.exec(trimmed);
  if (!timeMatch) {
    throw new Error(`Định dạng thời gian không hợp lệ: "${timeInput}". Yêu cầu HH:mm hoặc YYYY-MM-DDTHH:mm:ss.`);
  }

  const hours = Number(timeMatch[1]);
  const minutes = Number(timeMatch[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    throw new Error(`Giờ/phút nằm ngoài phạm vi hợp lệ: "${timeInput}".`);
  }

  return hours * 60 + minutes;
}

function normalizeRange(range) {
  if (range instanceof DateRange) {
    return range;
  }
  if (range && typeof range === 'object' && range.startDate && range.endDate) {
    return new DateRange(range.startDate, range.endDate);
  }
  throw new Error('Khoảng ngày DateRange không hợp lệ.');
}

export class PricingEngine {
  /**
   * @param {Object} [config]
   * @param {Array} [config.seasons]
   * @param {Array} [config.ratePlans]
   * @param {Array} [config.promotions]
   */
  constructor({ seasons = [], ratePlans = [], promotions = [] } = {}) {
    this.seasons = seasons;
    this.ratePlans = ratePlans;
    this.promotions = promotions;
  }

  /**
   * Tìm mùa giá áp dụng cho một ngày đêm cụ thể (mặc định hệ số 1.00 nếu không nằm trong mùa nào).
   * @param {string | Date} date
   * @param {Array} [seasons]
   * @returns {{ season: Object | null, seasonName: string, multiplier: number }}
   */
  getSeasonForDate(date, seasons = this.seasons) {
    const normalizedDate = DateRange.parseDate(date);
    for (const season of seasons) {
      const seasonRange =
        season.period instanceof DateRange
          ? season.period
          : new DateRange(season.startDate, season.endDate);
      if (seasonRange.includes(normalizedDate)) {
        return {
          season,
          seasonName: season.name,
          multiplier: toPositiveNumber(season.priceMultiplier, 'season.priceMultiplier'),
        };
      }
    }

    return {
      season: null,
      seasonName: 'Mặc định (Bình thường)',
      multiplier: 1.0,
    };
  }

  /**
   * Tính giá 1 đêm theo công thức BR-08:
   * Giá đêm(d) = basePrice * seasonMultiplier(d) * weekendMultiplier(d).
   * Đêm cuối tuần là Thứ Sáu (5) và Thứ Bảy (6).
   * @param {string | Date} date
   * @param {number} basePrice
   * @param {Object} ratePlan
   * @param {Array} [seasons]
   */
  getNightlyRate(date, basePrice, ratePlan, seasons = this.seasons) {
    const validBasePrice = toNonNegativeNumber(basePrice, 'basePrice');
    if (!ratePlan || typeof ratePlan !== 'object') {
      throw new Error('RatePlan không hợp lệ.');
    }

    const normalizedDate = DateRange.parseDate(date);
    const planWeekendMult = toPositiveNumber(
      ratePlan.weekendMultiplier ?? 1.0,
      'ratePlan.weekendMultiplier'
    );
    const isWeekend = DateRange.isWeekendNight(normalizedDate);
    const weekendMultiplier = isWeekend ? planWeekendMult : 1.0;

    const seasonInfo = this.getSeasonForDate(normalizedDate, seasons);
    const nightlyPrice = Math.round(
      validBasePrice * seasonInfo.multiplier * weekendMultiplier
    );

    return {
      date: normalizedDate,
      dayOfWeek: DateRange.getDayOfWeek(normalizedDate),
      isWeekend,
      seasonName: seasonInfo.seasonName,
      seasonMultiplier: seasonInfo.multiplier,
      weekendMultiplier,
      basePrice: validBasePrice,
      nightlyPrice,
    };
  }

  /**
   * Tính chi tiết giá từng đêm và tổng tiền phòng cho một khoảng DateRange và số lượng phòng.
   * @param {Object} roomType
   * @param {DateRange | {startDate: string, endDate: string}} range
   * @param {Object} ratePlan
   * @param {Object} [options]
   * @param {number} [options.roomQuantity=1]
   * @param {Array} [options.seasons]
   */
  calculateStayPrice(
    roomType,
    range,
    ratePlan,
    { roomQuantity = 1, seasons = this.seasons } = {}
  ) {
    if (!roomType || typeof roomType !== 'object') {
      throw new Error('RoomType không hợp lệ.');
    }
    if (!Number.isInteger(roomQuantity) || roomQuantity < 1) {
      throw new Error('Số lượng phòng (roomQuantity) phải là số nguyên >= 1.');
    }

    const dr = normalizeRange(range);
    const nightDates = dr.getNightDates();
    const nightlyBreakdown = nightDates.map((d) =>
      this.getNightlyRate(d, roomType.basePrice, ratePlan, seasons)
    );

    const perRoomTotal = nightlyBreakdown.reduce(
      (sum, item) => sum + item.nightlyPrice,
      0
    );
    const baseTotal = perRoomTotal * roomQuantity;

    return {
      roomTypeId: roomType.roomTypeId,
      roomTypeCode: roomType.code,
      roomTypeName: roomType.name,
      range: dr,
      nights: dr.getNights(),
      roomQuantity,
      nightlyBreakdown,
      perRoomTotal,
      baseTotal,
    };
  }

  /**
   * Kiểm tra tính hợp lệ của mã khuyến mãi theo BR-09:
   * - Mã tồn tại
   * - Còn trong thời hạn validPeriod [startDate, endDate)
   * - Chưa vượt quá lượt dùng (usedCount < maxUsage)
   * - Đạt giá trị đơn tối thiểu (amount >= minBookingAmount)
   * @param {Object | string} promoOrCode
   * @param {DateRange | {startDate: string, endDate: string} | string | Date} rangeOrDate
   * @param {number} amount
   * @param {Object} [options]
   * @param {Array} [options.promotions]
   * @param {string | Date} [options.bookingDate] - Nếu truyền, kiểm tra thêm ngày đặt phòng thuộc validPeriod
   */
  validatePromotion(
    promoOrCode,
    rangeOrDate,
    amount,
    { promotions = this.promotions, bookingDate = null } = {}
  ) {
    const validAmount = toNonNegativeNumber(amount, 'amount');

    let promo = null;
    if (typeof promoOrCode === 'string') {
      const normalizedCode = promoOrCode.trim().toUpperCase();
      if (!normalizedCode) {
        return {
          valid: false,
          reasonCode: 'PROMO_EMPTY',
          message: 'Vui lòng nhập mã khuyến mãi.',
          promo: null,
        };
      }
      promo =
        promotions.find((p) => String(p.code).trim().toUpperCase() === normalizedCode) ||
        null;
    } else if (promoOrCode && typeof promoOrCode === 'object') {
      promo = promoOrCode;
    }

    if (!promo) {
      return {
        valid: false,
        reasonCode: 'PROMO_NOT_FOUND',
        message: `Mã khuyến mãi "${promoOrCode}" không tồn tại trong hệ thống.`,
        promo: null,
      };
    }

    const validPeriod =
      promo.validPeriod instanceof DateRange
        ? promo.validPeriod
        : new DateRange(promo.startDate, promo.endDate);

    const checkInDate =
      rangeOrDate instanceof DateRange
        ? rangeOrDate.startDate
        : rangeOrDate && typeof rangeOrDate === 'object' && rangeOrDate.startDate
          ? DateRange.parseDate(rangeOrDate.startDate)
          : DateRange.parseDate(rangeOrDate);

    const isCheckInInPeriod = validPeriod.includes(checkInDate);
    const isBookingDateInPeriod = bookingDate
      ? validPeriod.includes(DateRange.parseDate(bookingDate))
      : true;

    if (!isCheckInInPeriod || !isBookingDateInPeriod) {
      return {
        valid: false,
        reasonCode: 'PROMO_EXPIRED',
        message: `Mã khuyến mãi "${promo.code}" đã hết hạn hoặc ngoài thời gian hiệu lực (${validPeriod.startDate} đến trước ${validPeriod.endDate}).`,
        promo,
      };
    }

    if (Number(promo.usedCount) >= Number(promo.maxUsage)) {
      return {
        valid: false,
        reasonCode: 'PROMO_MAX_USAGE_REACHED',
        message: `Mã khuyến mãi "${promo.code}" đã hết lượt sử dụng (${promo.usedCount}/${promo.maxUsage}).`,
        promo,
      };
    }

    const minAmount = Number(promo.minBookingAmount ?? 0);
    if (validAmount < minAmount) {
      return {
        valid: false,
        reasonCode: 'PROMO_MIN_AMOUNT_NOT_MET',
        message: `Mã "${promo.code}" yêu cầu giá trị đơn tối thiểu ${minAmount.toLocaleString('vi-VN')} VNĐ.`,
        promo,
      };
    }

    return {
      valid: true,
      reasonCode: null,
      message: `Áp dụng mã "${promo.code}" thành công.`,
      promo,
    };
  }

  /**
   * Tính số tiền được giảm từ mã khuyến mãi hợp lệ (không vượt quá amount).
   * @param {Object | null} promo
   * @param {number} amount
   * @returns {number}
   */
  calculateDiscount(promo, amount) {
    const validAmount = toNonNegativeNumber(amount, 'amount');
    if (!promo) {
      return 0;
    }

    const value = toNonNegativeNumber(promo.discountValue, 'promo.discountValue');
    if (promo.discountType === 'PERCENT') {
      if (value > 100) {
        throw new Error('Phần trăm giảm giá không được vượt quá 100%.');
      }
      const rawDiscount = Math.round((validAmount * value) / 100);
      return Math.min(validAmount, rawDiscount);
    }

    if (promo.discountType === 'FIXED') {
      return Math.min(validAmount, Math.round(value));
    }

    throw new Error(`Loại giảm giá không được hỗ trợ: "${promo.discountType}".`);
  }

  /**
   * Tính báo giá đầy đủ (tiền phòng từng đêm + mã khuyến mãi nếu có + tiền đặt cọc theo RatePlan BR-03).
   */
  calculateBookingQuote({
    roomType,
    range,
    ratePlan,
    roomQuantity = 1,
    promoCode = null,
    seasons = this.seasons,
    promotions = this.promotions,
    bookingDate = null,
  }) {
    const stayPrice = this.calculateStayPrice(roomType, range, ratePlan, {
      roomQuantity,
      seasons,
    });

    let promoValidation = {
      valid: true,
      reasonCode: null,
      message: null,
      promo: null,
    };
    let discountAmount = 0;

    const hasPromoInput =
      promoCode !== null &&
      promoCode !== undefined &&
      String(promoCode).trim() !== '';

    if (hasPromoInput) {
      promoValidation = this.validatePromotion(
        promoCode,
        stayPrice.range,
        stayPrice.baseTotal,
        { promotions, bookingDate }
      );
      if (promoValidation.valid) {
        discountAmount = this.calculateDiscount(
          promoValidation.promo,
          stayPrice.baseTotal
        );
      }
    }

    const finalTotal = Math.max(0, stayPrice.baseTotal - discountAmount);
    const depositPercent = toNonNegativeNumber(
      ratePlan.depositPercent ?? 30,
      'ratePlan.depositPercent'
    );
    if (depositPercent > 100) {
      throw new Error('Tỷ lệ đặt cọc (depositPercent) không được vượt quá 100%.');
    }
    const depositAmount = Math.round((finalTotal * depositPercent) / 100);

    return {
      ...stayPrice,
      promoApplied: hasPromoInput && promoValidation.valid,
      promoValidation,
      discountAmount,
      finalTotal,
      depositPercent,
      depositAmount,
    };
  }

  /**
   * Tính phụ thu Nhận phòng sớm theo BR-06 (giờ chuẩn 14:00):
   * - Trước 06:00: 100% giá phòng 1 đêm
   * - 06:00 - trước 09:00: 50% giá phòng 1 đêm
   * - 09:00 - trước 14:00: 30% giá phòng 1 đêm
   * - Từ 14:00 trở đi: 0%
   */
  calculateEarlyCheckInSurcharge(checkInTime, firstNightPrice) {
    const nightlyPrice = toNonNegativeNumber(firstNightPrice, 'firstNightPrice');
    const minutes = parseMinutesFromTime(checkInTime);

    let surchargeRate = 0;
    let tierLabel = 'Đúng giờ chuẩn (từ 14:00)';

    if (minutes < 6 * 60) {
      surchargeRate = 1.0;
      tierLabel = 'Nhận phòng sớm trước 06:00 (100% giá 1 đêm)';
    } else if (minutes < 9 * 60) {
      surchargeRate = 0.5;
      tierLabel = 'Nhận phòng sớm 06:00 - trước 09:00 (50% giá 1 đêm)';
    } else if (minutes < 14 * 60) {
      surchargeRate = 0.3;
      tierLabel = 'Nhận phòng sớm 09:00 - trước 14:00 (30% giá 1 đêm)';
    }

    return {
      surchargeRate,
      amount: Math.round(nightlyPrice * surchargeRate),
      tierLabel,
    };
  }

  /**
   * Tính phụ thu Trả phòng muộn theo BR-07 (giờ chuẩn 12:00):
   * - Đến 12:00: 0%
   * - Sau 12:00 đến 15:00: 30% giá phòng 1 đêm
   * - Sau 15:00 đến 18:00: 50% giá phòng 1 đêm
   * - Sau 18:00: 100% giá phòng 1 đêm
   */
  calculateLateCheckOutSurcharge(checkOutTime, lastNightPrice) {
    const nightlyPrice = toNonNegativeNumber(lastNightPrice, 'lastNightPrice');
    const minutes = parseMinutesFromTime(checkOutTime);

    let surchargeRate = 0;
    let tierLabel = 'Đúng giờ chuẩn (trước/đến 12:00)';

    if (minutes > 18 * 60) {
      surchargeRate = 1.0;
      tierLabel = 'Trả phòng muộn sau 18:00 (100% giá 1 đêm)';
    } else if (minutes > 15 * 60) {
      surchargeRate = 0.5;
      tierLabel = 'Trả phòng muộn sau 15:00 - 18:00 (50% giá 1 đêm)';
    } else if (minutes > 12 * 60) {
      surchargeRate = 0.3;
      tierLabel = 'Trả phòng muộn sau 12:00 - 15:00 (30% giá 1 đêm)';
    }

    return {
      surchargeRate,
      amount: Math.round(nightlyPrice * surchargeRate),
      tierLabel,
    };
  }

  /**
   * Tính phí hủy & tiền hoàn cọc theo BR-04:
   * - Nếu RatePlan không hoàn hủy (isRefundable === false): phí hủy 100% cọc, hoàn 0.
   * - Nếu được hoàn hủy, dựa vào D = checkInDate - cancelDate:
   *   + D >= 7 ngày: phí hủy 0%, hoàn 100% cọc
   *   + 3 <= D < 7 ngày: phí hủy 50%, hoàn 50% cọc
   *   + D < 3 ngày: phí hủy 100%, hoàn 0% cọc
   */
  calculateCancellationFee(depositAmount, ratePlan, checkInDate, cancelDate) {
    const validDeposit = toNonNegativeNumber(depositAmount, 'depositAmount');
    if (!ratePlan || typeof ratePlan !== 'object') {
      throw new Error('RatePlan không hợp lệ.');
    }

    const daysNotice = DateRange.diffDays(cancelDate, checkInDate);
    if (!ratePlan.isRefundable) {
      return {
        daysNotice,
        feeRate: 1.0,
        cancellationFee: validDeposit,
        refundAmount: 0,
        policyLabel: 'Gói không hoàn hủy (giữ 100% tiền cọc)',
      };
    }

    let feeRate = 1.0;
    let policyLabel = 'Báo hủy dưới 3 ngày (phí hủy 100% cọc)';

    if (daysNotice >= 7) {
      feeRate = 0.0;
      policyLabel = 'Báo hủy trước >= 7 ngày (miễn phí hủy, hoàn 100% cọc)';
    } else if (daysNotice >= 3) {
      feeRate = 0.5;
      policyLabel = 'Báo hủy trước 3 - 6 ngày (phí hủy 50% cọc, hoàn 50% cọc)';
    }

    const cancellationFee = Math.round(validDeposit * feeRate);
    const refundAmount = Math.max(0, validDeposit - cancellationFee);

    return {
      daysNotice,
      feeRate,
      cancellationFee,
      refundAmount,
      policyLabel,
    };
  }

  /**
   * Kiểm tra Season mới/cập nhật không bị chồng lấn khoảng ngày với các Season hiện có (UC-09).
   * @param {Object} candidateSeason
   * @param {Array} [existingSeasons]
   * @param {string | null} [excludeSeasonId]
   */
  validateSeasonNoOverlap(
    candidateSeason,
    existingSeasons = this.seasons,
    excludeSeasonId = null
  ) {
    if (!candidateSeason || typeof candidateSeason !== 'object') {
      throw new Error('Thông tin mùa giá (Season) không hợp lệ.');
    }
    toPositiveNumber(candidateSeason.priceMultiplier, 'season.priceMultiplier');

    const candidateRange =
      candidateSeason.period instanceof DateRange
        ? candidateSeason.period
        : new DateRange(candidateSeason.startDate, candidateSeason.endDate);

    const conflicts = existingSeasons.filter((existing) => {
      if (excludeSeasonId && existing.seasonId === excludeSeasonId) {
        return false;
      }
      const existingRange =
        existing.period instanceof DateRange
          ? existing.period
          : new DateRange(existing.startDate, existing.endDate);
      return candidateRange.overlaps(existingRange);
    });

    return {
      valid: conflicts.length === 0,
      conflicts,
      message:
        conflicts.length === 0
          ? 'Khoảng ngày mùa giá hợp lệ, không chồng lấn.'
          : `Khoảng ngày [${candidateRange.startDate}, ${candidateRange.endDate}) bị chồng lấn với mùa "${conflicts[0].name}" (${conflicts[0].startDate} -> ${conflicts[0].endDate}).`,
    };
  }
}
