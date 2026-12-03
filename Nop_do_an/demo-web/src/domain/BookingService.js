/**
 * BookingService.js — Dịch vụ điều phối nghiệp vụ Đặt phòng (UC-01, UC-02) & Chống Overbooking (NFR-01).
 * Tuân thủ chặt chẽ BR-01..BR-05, BR-08..BR-09 và vòng đời BookingStatus (SMD-02).
 */

import { DateRange } from './DateRange.js';
import {
  BookingStatus,
  PaymentStatus,
  PaymentType,
  RoomStatus,
  SourceChannel,
} from './SeedData.js';
import { OtaChannelAdapter } from './OtaChannelAdapter.js';
import {
  DomainError,
  addMinutes,
  compareDateTimes,
  createPricingEngineFromState,
  ensureStateArray,
  extractIsoDate,
  formatDateTime,
  generateBookingCode,
  nextEntityId,
  toDateRange,
} from './DomainUtils.js';

const INVENTORY_HOLDING_STATUSES = new Set([
  BookingStatus.TAM_GIU,
  BookingStatus.DA_XAC_NHAN,
  BookingStatus.DA_NHAN_PHONG,
]);

const MODIFIABLE_STATUSES = new Set([
  BookingStatus.TAM_GIU,
  BookingStatus.DA_XAC_NHAN,
]);

const VALID_SOURCE_CHANNELS = new Set(Object.values(SourceChannel));

const PAYMENT_METHOD_ALIASES = Object.freeze({
  CARD: PaymentType.CARD,
  THE: PaymentType.CARD,
  'THANH TOÁN THẺ': PaymentType.CARD,
  BANK_TRANSFER: PaymentType.BANK_TRANSFER,
  CHUYEN_KHOAN: PaymentType.BANK_TRANSFER,
  'CHUYỂN KHOẢN': PaymentType.BANK_TRANSFER,
  VIETQR: PaymentType.BANK_TRANSFER,
  CASH: PaymentType.CASH,
  TIEN_MAT: PaymentType.CASH,
  'TIỀN MẶT': PaymentType.CASH,
});

export { OtaChannelAdapter };

export class BookingService {
  /**
   * @param {Object} [options]
   * @param {OtaChannelAdapter} [options.otaAdapter]
   */
  constructor({ otaAdapter = new OtaChannelAdapter() } = {}) {
    this.otaAdapter = otaAdapter;
  }

  /**
   * Tìm RoomType theo ID hoặc ném DomainError.
   * @private
   */
  _requireRoomType(state, roomTypeId) {
    const roomType = (state?.roomTypes || []).find(
      (rt) => rt.roomTypeId === roomTypeId
    );
    if (!roomType) {
      throw new DomainError(
        'ROOM_TYPE_NOT_FOUND',
        `Không tìm thấy hạng phòng "${roomTypeId}".`,
        { field: 'roomTypeId' }
      );
    }
    return roomType;
  }

  /**
   * Tìm RatePlan theo ID hoặc ném DomainError.
   * @private
   */
  _requireRatePlan(state, ratePlanId) {
    const targetId = ratePlanId || 'RP-STD';
    const ratePlan = (state?.ratePlans || []).find(
      (rp) => rp.ratePlanId === targetId
    );
    if (!ratePlan) {
      throw new DomainError(
        'RATE_PLAN_NOT_FOUND',
        `Không tìm thấy gói giá "${targetId}".`,
        { field: 'ratePlanId' }
      );
    }
    return ratePlan;
  }

  /**
   * Tìm Booking theo bookingId hoặc bookingCode.
   * @private
   */
  _requireBooking(state, bookingIdOrCode) {
    const booking = (state?.bookings || []).find(
      (b) => b.bookingId === bookingIdOrCode || b.bookingCode === bookingIdOrCode
    );
    if (!booking) {
      throw new DomainError(
        'BOOKING_NOT_FOUND',
        `Không tìm thấy đơn đặt phòng "${bookingIdOrCode}".`,
        { field: 'bookingId' }
      );
    }
    return booking;
  }

  /**
   * Giải quyết hoặc tạo mới bản ghi Guest trong state.guests.
   * @private
   */
  _resolveOrCreateGuest(state, payload) {
    const guests = ensureStateArray(state, 'guests');

    if (payload.guestId) {
      const existing = guests.find((g) => g.guestId === payload.guestId);
      if (!existing) {
        throw new DomainError(
          'GUEST_NOT_FOUND',
          `Không tìm thấy hồ sơ khách "${payload.guestId}".`,
          { field: 'guestId' }
        );
      }
      return existing;
    }

    const info = payload.guestInfo ?? payload.guest;
    if (!info || typeof info !== 'object') {
      throw new DomainError(
        'GUEST_INFO_REQUIRED',
        'Vui lòng nhập thông tin khách đặt phòng.',
        { field: 'guestInfo' }
      );
    }

    if (info.guestId) {
      const existing = guests.find((g) => g.guestId === info.guestId);
      if (existing) {
        return existing;
      }
    }

    const fullName = String(info.fullName ?? '').trim();
    if (!fullName) {
      throw new DomainError(
        'GUEST_NAME_REQUIRED',
        'Vui lòng nhập họ tên khách đặt phòng.',
        { field: 'guestInfo.fullName' }
      );
    }

    const phone = String(info.phone ?? '').trim();
    if (!phone) {
      throw new DomainError(
        'GUEST_PHONE_REQUIRED',
        'Vui lòng nhập số điện thoại liên hệ.',
        { field: 'guestInfo.phone' }
      );
    }

    const idNumber = String(info.idNumber ?? '').trim();
    if (idNumber) {
      const existingById = guests.find(
        (g) => String(g.idNumber ?? '').trim() === idNumber
      );
      if (existingById) {
        existingById.fullName = fullName;
        existingById.phone = phone;
        if (info.email) existingById.email = String(info.email).trim();
        return existingById;
      }
    }

    const roomQty = Number(payload.roomQuantity ?? 1);
    const guest = {
      guestId: nextEntityId(guests, 'G', 'guestId', 2),
      fullName,
      phone,
      email: String(info.email ?? '').trim(),
      idType: String(info.idType ?? 'CCCD').trim().toUpperCase(),
      idNumber,
      nationality: String(info.nationality ?? 'Việt Nam').trim() || 'Việt Nam',
      guestType:
        info.guestType || (roomQty > 1 ? 'KHACH_DOAN' : 'KHACH_LE'),
    };
    guests.push(guest);
    return guest;
  }

  /**
   * Chuẩn hóa phương thức thanh toán từ chuỗi hoặc object cấu hình.
   * @private
   */
  _normalizePaymentInput(paymentMethod) {
    if (typeof paymentMethod === 'string') {
      const normalized = PAYMENT_METHOD_ALIASES[paymentMethod.trim().toUpperCase()];
      if (!normalized) {
        throw new DomainError(
          'INVALID_PAYMENT_METHOD',
          `Phương thức thanh toán "${paymentMethod}" không hợp lệ.`,
          { field: 'paymentMethod' }
        );
      }
      return { paymentType: normalized, meta: {} };
    }

    if (paymentMethod && typeof paymentMethod === 'object') {
      const rawType = paymentMethod.paymentType ?? paymentMethod.method ?? '';
      const normalized = PAYMENT_METHOD_ALIASES[String(rawType).trim().toUpperCase()];
      if (!normalized) {
        throw new DomainError(
          'INVALID_PAYMENT_METHOD',
          `Phương thức thanh toán "${rawType}" không hợp lệ.`,
          { field: 'paymentMethod' }
        );
      }
      return { paymentType: normalized, meta: paymentMethod };
    }

    throw new DomainError(
      'INVALID_PAYMENT_METHOD',
      'Vui lòng chọn phương thức thanh toán hợp lệ (CARD, BANK_TRANSFER hoặc CASH).',
      { field: 'paymentMethod' }
    );
  }

  /**
   * Khôi phục lượt dùng mã khuyến mãi nếu đơn Tạm giữ chưa thanh toán cọc bị hủy/hết hạn.
   * @private
   */
  _releasePromoUsageIfUnpaid(state, booking) {
    if (!booking?.promoId) {
      return;
    }
    const promo = (state?.promotions || []).find(
      (p) => p.promoId === booking.promoId
    );
    if (promo && Number(promo.usedCount) > 0) {
      promo.usedCount -= 1;
    }
  }

  /**
   * Tính số phòng trống khả dụng theo RoomType và DateRange (BR-01, BR-02, NFR-01):
   * Tổng phòng hoạt động (status !== BAO_TRI) trừ tổng roomQuantity các Booking
   * ở trạng thái TAM_GIU, DA_XAC_NHAN, DA_NHAN_PHONG có overlaps(dateRange).
   * @param {Object} state
   * @param {string} roomTypeId
   * @param {DateRange | { startDate: string, endDate: string }} dateRange
   * @param {Object} [options]
   * @param {string | null} [options.excludeBookingId=null]
   * @returns {number}
   */
  getAvailableCount(state, roomTypeId, dateRange, { excludeBookingId = null } = {}) {
    this._requireRoomType(state, roomTypeId);
    const targetRange = toDateRange(dateRange);

    const activeRoomsCount = (state?.rooms || []).filter(
      (r) => r.roomTypeId === roomTypeId && r.status !== RoomStatus.BAO_TRI
    ).length;

    const reservedCount = (state?.bookings || []).reduce((sum, booking) => {
      if (booking.roomTypeId !== roomTypeId) {
        return sum;
      }
      if (excludeBookingId && booking.bookingId === excludeBookingId) {
        return sum;
      }
      if (!INVENTORY_HOLDING_STATUSES.has(booking.status)) {
        return sum;
      }
      const bookingRange = new DateRange(booking.checkInDate, booking.checkOutDate);
      if (!bookingRange.overlaps(targetRange)) {
        return sum;
      }
      return sum + Number(booking.roomQuantity ?? 1);
    }, 0);

    return Math.max(0, activeRoomsCount - reservedCount);
  }

  /**
   * Tạo đơn đặt phòng mới ở trạng thái TAM_GIU với holdExpiresAt = now + 15 phút (BR-03).
   * Thực hiện kiểm tra tồn kho nghiêm ngặt chống overbooking giữa Web/OTA/Quầy (NFR-01).
   * @param {Object} state
   * @param {Object} payload
   * @param {string | Date} [now]
   * @returns {{ booking: Object, guest: Object, quote: Object }}
   */
  createBooking(state, payload, now) {
    if (!payload || typeof payload !== 'object') {
      throw new DomainError('INVALID_PAYLOAD', 'Dữ liệu đặt phòng không hợp lệ.');
    }

    const roomType = this._requireRoomType(state, payload.roomTypeId);
    const ratePlan = this._requireRatePlan(state, payload.ratePlanId);
    const targetRange = toDateRange(
      payload.dateRange ?? {
        startDate: payload.checkInDate,
        endDate: payload.checkOutDate,
      }
    );

    const roomQuantity = Number(payload.roomQuantity ?? 1);
    if (!Number.isInteger(roomQuantity) || roomQuantity < 1) {
      throw new DomainError(
        'INVALID_ROOM_QUANTITY',
        'Số lượng phòng đặt phải là số nguyên dương >= 1.',
        { field: 'roomQuantity' }
      );
    }

    if (payload.guestCount !== undefined && payload.guestCount !== null) {
      const guestCount = Number(payload.guestCount);
      if (!Number.isInteger(guestCount) || guestCount < 1) {
        throw new DomainError(
          'INVALID_GUEST_COUNT',
          'Số lượng khách phải là số nguyên >= 1.',
          { field: 'guestCount' }
        );
      }
      const maxAllowed = Number(roomType.maxOccupancy) * roomQuantity;
      if (guestCount > maxAllowed) {
        throw new DomainError(
          'EXCEEDS_MAX_OCCUPANCY',
          `Hạng phòng ${roomType.name} tối đa ${roomType.maxOccupancy} khách/phòng (${maxAllowed} khách cho ${roomQuantity} phòng).`,
          { field: 'guestCount', details: { guestCount, maxAllowed } }
        );
      }
    }

    const sourceChannel = payload.sourceChannel || SourceChannel.WEBSITE;
    if (!VALID_SOURCE_CHANNELS.has(sourceChannel)) {
      throw new DomainError(
        'INVALID_SOURCE_CHANNEL',
        `Nguồn đặt phòng "${sourceChannel}" không hợp lệ.`,
        { field: 'sourceChannel' }
      );
    }

    // Kiểm tra tồn kho khả dụng (mô phỏng khóa bi quan SELECT ... FOR UPDATE trên room_types)
    const availableBefore = this.getAvailableCount(
      state,
      roomType.roomTypeId,
      targetRange
    );
    if (availableBefore < roomQuantity) {
      throw new DomainError(
        'INSUFFICIENT_INVENTORY',
        `Hạng phòng ${roomType.name} chỉ còn ${availableBefore} phòng trống trong khoảng [${targetRange.startDate}, ${targetRange.endDate}), không đủ ${roomQuantity} phòng yêu cầu.`,
        {
          field: 'roomTypeId',
          details: {
            roomTypeId: roomType.roomTypeId,
            requested: roomQuantity,
            available: availableBefore,
            range: targetRange.toString(),
          },
        }
      );
    }

    // Tính báo giá & xác thực mã khuyến mãi (BR-08, BR-09)
    const nowStr = formatDateTime(now);
    const nowDate = extractIsoDate(nowStr);
    const pricingEngine = createPricingEngineFromState(state);
    const rawPromoCode =
      payload.promoCode !== undefined && payload.promoCode !== null
        ? String(payload.promoCode).trim()
        : '';

    const quote = pricingEngine.calculateBookingQuote({
      roomType,
      range: targetRange,
      ratePlan,
      roomQuantity,
      promoCode: rawPromoCode || null,
      bookingDate: nowDate,
    });

    if (rawPromoCode && !quote.promoValidation.valid) {
      throw new DomainError(
        quote.promoValidation.reasonCode || 'INVALID_PROMO_CODE',
        quote.promoValidation.message,
        { field: 'promoCode', details: quote.promoValidation }
      );
    }

    // Kiểm tra & khởi tạo thông tin khách trước khi ghi nhận booking
    const guest = this._resolveOrCreateGuest(state, payload);
    const bookings = ensureStateArray(state, 'bookings');

    if (quote.promoApplied && quote.promoValidation.promo) {
      const promoInState = (state.promotions || []).find(
        (p) => p.promoId === quote.promoValidation.promo.promoId
      );
      if (promoInState) {
        promoInState.usedCount = Number(promoInState.usedCount || 0) + 1;
      }
    }

    const holdExpiresAt = addMinutes(nowStr, 15);
    const booking = {
      bookingId: nextEntityId(bookings, 'BK', 'bookingId', 3),
      bookingCode: generateBookingCode(nowStr, bookings),
      guestId: guest.guestId,
      roomTypeId: roomType.roomTypeId,
      ratePlanId: ratePlan.ratePlanId,
      promoId: quote.promoApplied ? quote.promoValidation.promo.promoId : null,
      checkInDate: targetRange.startDate,
      checkOutDate: targetRange.endDate,
      roomQuantity,
      totalRoomCharge: quote.baseTotal,
      discountAmount: quote.discountAmount,
      depositAmount: quote.depositAmount,
      status: BookingStatus.TAM_GIU,
      sourceChannel,
      holdExpiresAt,
      createdAt: nowStr,
    };

    if (payload.externalBookingId) {
      booking.externalBookingId = payload.externalBookingId;
    }
    if (payload.specialRequests) {
      booking.specialRequests = String(payload.specialRequests).trim();
    }

    bookings.push(booking);

    const remainingAfter = this.getAvailableCount(
      state,
      roomType.roomTypeId,
      targetRange
    );
    this.otaAdapter.syncAvailability(
      state,
      roomType.roomTypeId,
      targetRange,
      remainingAfter,
      nowStr
    );

    return { booking, guest, quote };
  }

  /**
   * Xác nhận thanh toán đặt cọc: chuyển Booking từ TAM_GIU -> DA_XAC_NHAN (BR-03).
   * Từ chối và tự động hủy nếu đã quá hạn giữ chỗ 15 phút.
   * @param {Object} state
   * @param {string} bookingId
   * @param {string | Object} paymentMethod
   * @param {string | Date} [now]
   * @returns {{ booking: Object, payment: Object }}
   */
  confirmDeposit(state, bookingId, paymentMethod, now) {
    const booking = this._requireBooking(state, bookingId);

    if (booking.status !== BookingStatus.TAM_GIU) {
      throw new DomainError(
        'INVALID_BOOKING_STATUS',
        `Đơn ${booking.bookingCode} đang ở trạng thái "${booking.status}", chỉ đơn Tạm giữ (TAM_GIU) mới được xác nhận đặt cọc.`,
        { field: 'status', details: { currentStatus: booking.status } }
      );
    }

    const nowStr = formatDateTime(now);
    const holdDeadline = booking.holdExpiresAt || addMinutes(booking.createdAt, 15);
    if (compareDateTimes(nowStr, holdDeadline) > 0) {
      booking.status = BookingStatus.DA_HUY;
      booking.holdExpiresAt = null;
      booking.cancelledAt = nowStr;
      booking.cancelReason = 'AUTO_EXPIRED_HOLD_15M';
      this._releasePromoUsageIfUnpaid(state, booking);

      const range = new DateRange(booking.checkInDate, booking.checkOutDate);
      const updatedAvail = this.getAvailableCount(state, booking.roomTypeId, range);
      this.otaAdapter.syncAvailability(
        state,
        booking.roomTypeId,
        range,
        updatedAvail,
        nowStr
      );

      throw new DomainError(
        'HOLD_EXPIRED',
        `Đơn ${booking.bookingCode} đã quá thời hạn giữ phòng 15 phút (${holdDeadline}) và đã tự động hủy (BR-03).`,
        { details: { holdExpiresAt: holdDeadline, attemptedAt: nowStr } }
      );
    }

    const { paymentType, meta } = this._normalizePaymentInput(paymentMethod);
    const payments = ensureStateArray(state, 'payments');
    const paymentId = nextEntityId(payments, 'PAY', 'paymentId', 3);
    const compactDate = extractIsoDate(nowStr).replaceAll('-', '');

    if (meta.simulateFailure) {
      const failedPayment = {
        paymentId,
        bookingId: booking.bookingId,
        folioId: null,
        amount: booking.depositAmount,
        paidAt: nowStr,
        paymentType,
        paymentPurpose: 'DEPOSIT',
        status: PaymentStatus.FAILED,
        transactionRef: meta.transactionRef || `FAIL-${compactDate}-${paymentId}`,
      };
      payments.push(failedPayment);
      throw new DomainError(
        'PAYMENT_FAILED',
        'Giao dịch thanh toán đặt cọc bị từ chối. Đơn vẫn đang được tạm giữ trong hạn 15 phút.',
        { details: { payment: failedPayment } }
      );
    }

    const payment = {
      paymentId,
      bookingId: booking.bookingId,
      folioId: null,
      amount: booking.depositAmount,
      paidAt: nowStr,
      paymentType,
      paymentPurpose: 'DEPOSIT',
      status: PaymentStatus.SUCCEEDED,
      transactionRef:
        meta.transactionRef || `${paymentType}-${compactDate}-${paymentId}`,
    };

    if (paymentType === PaymentType.CARD) {
      payment.cardBrand = meta.cardBrand || 'VISA';
      payment.maskedCardNumber = meta.maskedCardNumber || '**** **** **** 4242';
      payment.authCode = meta.authCode || `AUTH${paymentId.slice(-3)}`;
    } else if (paymentType === PaymentType.BANK_TRANSFER) {
      payment.bankCode = meta.bankCode || 'VCB';
      payment.accountNumber = meta.accountNumber || '1029384756';
      payment.qrReference = meta.qrReference || `QR-${booking.bookingCode}`;
    } else if (paymentType === PaymentType.CASH) {
      const received = Number(meta.receivedAmount ?? booking.depositAmount);
      payment.receivedAmount = received;
      payment.changeAmount = Math.max(0, received - booking.depositAmount);
      payment.cashierName = meta.cashierName || 'Lễ tân quầy';
    }

    payments.push(payment);
    booking.status = BookingStatus.DA_XAC_NHAN;
    booking.holdExpiresAt = null;

    const range = new DateRange(booking.checkInDate, booking.checkOutDate);
    const avail = this.getAvailableCount(state, booking.roomTypeId, range);
    this.otaAdapter.syncAvailability(state, booking.roomTypeId, range, avail, nowStr);

    return { booking, payment };
  }

  /**
   * Sửa đặt phòng (đổi khoảng ngày và/hoặc hạng phòng), kiểm tra tồn kho mới
   * có loại trừ chính bookingId đang sửa (UC-02 3a).
   * @param {Object} state
   * @param {string} bookingId
   * @param {DateRange | { startDate: string, endDate: string } | null} newDateRange
   * @param {string | null} [newRoomTypeId=null]
   * @param {Object} [options]
   * @param {number} [options.roomQuantity]
   * @param {string | Date} [options.now]
   */
  modifyBooking(state, bookingId, newDateRange, newRoomTypeId = null, options = {}) {
    const booking = this._requireBooking(state, bookingId);
    if (!MODIFIABLE_STATUSES.has(booking.status)) {
      throw new DomainError(
        'INVALID_BOOKING_STATUS',
        `Không thể sửa đơn ${booking.bookingCode} vì đang ở trạng thái "${booking.status}".`,
        { field: 'status' }
      );
    }

    const oldRange = new DateRange(booking.checkInDate, booking.checkOutDate);
    const oldRoomTypeId = booking.roomTypeId;
    const oldDeposit = booking.depositAmount;
    const oldTotal = Math.max(0, booking.totalRoomCharge - booking.discountAmount);

    const targetRange = newDateRange ? toDateRange(newDateRange) : oldRange;
    const targetRoomTypeId = newRoomTypeId || oldRoomTypeId;
    const targetRoomType = this._requireRoomType(state, targetRoomTypeId);
    const ratePlan = this._requireRatePlan(
      state,
      options.ratePlanId || booking.ratePlanId
    );
    const targetQuantity = Number(options.roomQuantity ?? booking.roomQuantity);
    if (!Number.isInteger(targetQuantity) || targetQuantity < 1) {
      throw new DomainError(
        'INVALID_ROOM_QUANTITY',
        'Số lượng phòng phải là số nguyên >= 1.',
        { field: 'roomQuantity' }
      );
    }

    // Kiểm tra tồn kho mới nhưng loại trừ chính bookingId đang sửa
    const availableExcludingSelf = this.getAvailableCount(
      state,
      targetRoomTypeId,
      targetRange,
      { excludeBookingId: booking.bookingId }
    );

    if (availableExcludingSelf < targetQuantity) {
      throw new DomainError(
        'INSUFFICIENT_INVENTORY',
        `Không đủ phòng trống ${targetRoomType.name} cho lịch mới [${targetRange.startDate}, ${targetRange.endDate}): còn ${availableExcludingSelf}/${targetQuantity} phòng.`,
        {
          field: 'dateRange',
          details: { available: availableExcludingSelf, requested: targetQuantity },
        }
      );
    }

    const pricingEngine = createPricingEngineFromState(state);
    const promo = booking.promoId
      ? (state?.promotions || []).find((p) => p.promoId === booking.promoId) || null
      : null;

    const quote = pricingEngine.calculateBookingQuote({
      roomType: targetRoomType,
      range: targetRange,
      ratePlan,
      roomQuantity: targetQuantity,
      promoCode: promo ? promo.code : null,
      bookingDate: extractIsoDate(booking.createdAt),
    });

    if (promo && !quote.promoApplied) {
      this._releasePromoUsageIfUnpaid(state, booking);
      booking.promoId = null;
    }

    booking.roomTypeId = targetRoomTypeId;
    booking.ratePlanId = ratePlan.ratePlanId;
    booking.checkInDate = targetRange.startDate;
    booking.checkOutDate = targetRange.endDate;
    booking.roomQuantity = targetQuantity;
    booking.totalRoomCharge = quote.baseTotal;
    booking.discountAmount = quote.discountAmount;
    booking.depositAmount = quote.depositAmount;

    const nowStr = formatDateTime(options.now);
    if (oldRoomTypeId !== targetRoomTypeId || !oldRange.equals(targetRange)) {
      this.otaAdapter.syncAvailability(
        state,
        oldRoomTypeId,
        oldRange,
        this.getAvailableCount(state, oldRoomTypeId, oldRange),
        nowStr
      );
    }
    this.otaAdapter.syncAvailability(
      state,
      targetRoomTypeId,
      targetRange,
      this.getAvailableCount(state, targetRoomTypeId, targetRange),
      nowStr
    );

    return {
      booking,
      previousRoomTypeId: oldRoomTypeId,
      previousRange: oldRange,
      previousTotal: oldTotal,
      previousDeposit: oldDeposit,
      newTotal: quote.finalTotal,
      newDeposit: quote.depositAmount,
      depositDifference: quote.depositAmount - oldDeposit,
      quote,
    };
  }

  /**
   * Hủy đặt phòng và tính phí hủy theo bậc BR-04, chuyển trạng thái sang DA_HUY.
   * @param {Object} state
   * @param {string} bookingId
   * @param {string | Date} [cancelDate]
   * @returns {{ booking: Object, daysNotice: number, feeRate: number, cancellationFee: number, refundAmount: number, policyLabel: string, refundPayment: Object | null }}
   */
  cancelBooking(state, bookingId, cancelDate) {
    const booking = this._requireBooking(state, bookingId);
    if (!MODIFIABLE_STATUSES.has(booking.status)) {
      throw new DomainError(
        'INVALID_BOOKING_STATUS',
        `Không thể hủy đơn ${booking.bookingCode} vì đang ở trạng thái "${booking.status}".`,
        { field: 'status' }
      );
    }

    const cancelAtStr = formatDateTime(cancelDate);
    const cancelDateStr = extractIsoDate(cancelAtStr);
    const ratePlan = this._requireRatePlan(state, booking.ratePlanId);
    const range = new DateRange(booking.checkInDate, booking.checkOutDate);

    let feeResult;
    let refundPayment = null;

    if (booking.status === BookingStatus.TAM_GIU) {
      this._releasePromoUsageIfUnpaid(state, booking);
      feeResult = {
        daysNotice: DateRange.diffDays(cancelDateStr, booking.checkInDate),
        feeRate: 0,
        cancellationFee: 0,
        refundAmount: 0,
        policyLabel: 'Hủy đơn Tạm giữ chưa thanh toán cọc (0 VNĐ)',
      };
    } else {
      const pricingEngine = createPricingEngineFromState(state);
      feeResult = pricingEngine.calculateCancellationFee(
        booking.depositAmount,
        ratePlan,
        booking.checkInDate,
        cancelDateStr
      );

      if (feeResult.refundAmount > 0) {
        const payments = ensureStateArray(state, 'payments');
        const paymentId = nextEntityId(payments, 'PAY', 'paymentId', 3);
        const originalDeposit = payments.find(
          (p) =>
            p.bookingId === booking.bookingId &&
            p.paymentPurpose === 'DEPOSIT' &&
            p.status === PaymentStatus.SUCCEEDED
        );
        refundPayment = {
          paymentId,
          bookingId: booking.bookingId,
          folioId: null,
          amount: feeResult.refundAmount,
          paidAt: cancelAtStr,
          paymentType: originalDeposit?.paymentType || PaymentType.BANK_TRANSFER,
          paymentPurpose: 'REFUND',
          status: PaymentStatus.REFUNDED,
          transactionRef: `REF-${cancelDateStr.replaceAll('-', '')}-${paymentId}`,
        };
        payments.push(refundPayment);
      }
    }

    booking.status = BookingStatus.DA_HUY;
    booking.holdExpiresAt = null;
    booking.cancelledAt = cancelAtStr;
    booking.cancellationFee = feeResult.cancellationFee;
    booking.refundAmount = feeResult.refundAmount;

    const updatedAvail = this.getAvailableCount(state, booking.roomTypeId, range);
    this.otaAdapter.syncAvailability(
      state,
      booking.roomTypeId,
      range,
      updatedAvail,
      cancelAtStr
    );

    return {
      booking,
      ...feeResult,
      refundPayment,
    };
  }

  /**
   * Tác vụ quét định kỳ xử lý quá hạn:
   * - TAM_GIU quá 15 phút -> DA_HUY (BR-03)
   * - DA_XAC_NHAN quá 18:00 ngày Check-in -> KHONG_DEN (BR-05)
   * @param {Object} state
   * @param {string | Date} [now]
   * @returns {{ scannedAt: string, expiredHoldBookings: Array<Object>, noShowBookings: Array<Object>, totalUpdated: number }}
   */
  scanExpiredAndNoShow(state, now) {
    const nowStr = formatDateTime(now);
    const expiredHoldBookings = [];
    const noShowBookings = [];

    for (const booking of state?.bookings || []) {
      if (booking.status === BookingStatus.TAM_GIU) {
        const holdDeadline =
          booking.holdExpiresAt || addMinutes(booking.createdAt, 15);
        if (compareDateTimes(nowStr, holdDeadline) > 0) {
          booking.status = BookingStatus.DA_HUY;
          booking.holdExpiresAt = null;
          booking.cancelledAt = nowStr;
          booking.cancelReason = 'AUTO_EXPIRED_HOLD_15M';
          this._releasePromoUsageIfUnpaid(state, booking);
          expiredHoldBookings.push(booking);

          const range = new DateRange(booking.checkInDate, booking.checkOutDate);
          this.otaAdapter.syncAvailability(
            state,
            booking.roomTypeId,
            range,
            this.getAvailableCount(state, booking.roomTypeId, range),
            nowStr
          );
        }
      } else if (booking.status === BookingStatus.DA_XAC_NHAN) {
        const noShowDeadline = `${booking.checkInDate}T18:00:00`;
        if (!booking.lateArrivalNotified && compareDateTimes(nowStr, noShowDeadline) > 0) {
          booking.status = BookingStatus.KHONG_DEN;
          booking.noShowMarkedAt = nowStr;
          noShowBookings.push(booking);

          const range = new DateRange(booking.checkInDate, booking.checkOutDate);
          this.otaAdapter.syncAvailability(
            state,
            booking.roomTypeId,
            range,
            this.getAvailableCount(state, booking.roomTypeId, range),
            nowStr
          );
        }
      }
    }

    return {
      scannedAt: nowStr,
      expiredHoldBookings,
      noShowBookings,
      totalUpdated: expiredHoldBookings.length + noShowBookings.length,
    };
  }

  /**
   * Đồng bộ đơn đặt phòng từ kênh OTA thông qua OtaChannelAdapter và cùng cơ chế
   * kiểm tra tồn kho chống overbooking (NFR-01).
   * @param {Object} state
   * @param {Object} otaPayload
   * @param {string | Date} [now]
   * @returns {{ booking: Object, guest: Object, payment: Object | null, syncLog: Object }}
   */
  syncFromOta(state, otaPayload, now) {
    const nowStr = formatDateTime(now);
    const mapped = this.otaAdapter.mapPayloadToBookingRequest(state, otaPayload);

    if (mapped.externalBookingId) {
      const duplicate = (state?.bookings || []).find(
        (b) =>
          b.sourceChannel === mapped.sourceChannel &&
          b.externalBookingId === mapped.externalBookingId &&
          b.status !== BookingStatus.DA_HUY &&
          b.status !== BookingStatus.KHONG_DEN
      );
      if (duplicate) {
        throw new DomainError(
          'DUPLICATE_OTA_BOOKING',
          `Đơn OTA "${mapped.externalBookingId}" từ ${mapped.sourceChannel} đã được đồng bộ trước đó (${duplicate.bookingCode}).`,
          { details: { existingBookingId: duplicate.bookingId } }
        );
      }
    }

    let created;
    try {
      created = this.createBooking(state, mapped, nowStr);
    } catch (err) {
      this.otaAdapter.recordInboundSync(state, {
        sourceChannel: mapped.sourceChannel,
        externalBookingId: mapped.externalBookingId,
        roomTypeId: mapped.roomTypeId,
        startDate: mapped.dateRange.startDate,
        endDate: mapped.dateRange.endDate,
        roomQuantity: mapped.roomQuantity,
        syncedAt: nowStr,
        status: err.code === 'INSUFFICIENT_INVENTORY' ? 'REJECTED_OVERBOOKING' : 'REJECTED',
        errorCode: err.code,
        errorMessage: err.message,
      });
      throw err;
    }

    let payment = null;
    if (mapped.depositPaid) {
      const confirmed = this.confirmDeposit(
        state,
        created.booking.bookingId,
        {
          paymentType: mapped.paymentType,
          transactionRef:
            mapped.externalBookingId ||
            `OTA-${created.booking.bookingCode}`,
        },
        nowStr
      );
      payment = confirmed.payment;
    }

    const syncLog = this.otaAdapter.recordInboundSync(state, {
      sourceChannel: mapped.sourceChannel,
      externalBookingId: mapped.externalBookingId,
      bookingId: created.booking.bookingId,
      bookingCode: created.booking.bookingCode,
      roomTypeId: mapped.roomTypeId,
      startDate: mapped.dateRange.startDate,
      endDate: mapped.dateRange.endDate,
      roomQuantity: mapped.roomQuantity,
      syncedAt: nowStr,
      status: 'SYNCED',
    });

    return {
      booking: created.booking,
      guest: created.guest,
      payment,
      syncLog,
    };
  }

  static getAvailableCount(state, roomTypeId, dateRange, options) {
    return defaultBookingService.getAvailableCount(state, roomTypeId, dateRange, options);
  }
  static createBooking(state, payload, now) {
    return defaultBookingService.createBooking(state, payload, now);
  }
  static confirmDeposit(state, bookingId, paymentMethod, now) {
    return defaultBookingService.confirmDeposit(state, bookingId, paymentMethod, now);
  }
  static modifyBooking(state, bookingId, newDateRange, newRoomTypeId, options) {
    return defaultBookingService.modifyBooking(state, bookingId, newDateRange, newRoomTypeId, options);
  }
  static cancelBooking(state, bookingId, cancelDate) {
    return defaultBookingService.cancelBooking(state, bookingId, cancelDate);
  }
  static scanExpiredAndNoShow(state, now) {
    return defaultBookingService.scanExpiredAndNoShow(state, now);
  }
  static syncFromOta(state, otaPayload, now) {
    return defaultBookingService.syncFromOta(state, otaPayload, now);
  }
}

const defaultBookingService = new BookingService();

export const getAvailableCount = (state, roomTypeId, dateRange, options) =>
  defaultBookingService.getAvailableCount(state, roomTypeId, dateRange, options);
export const createBooking = (state, payload, now) =>
  defaultBookingService.createBooking(state, payload, now);
export const confirmDeposit = (state, bookingId, paymentMethod, now) =>
  defaultBookingService.confirmDeposit(state, bookingId, paymentMethod, now);
export const modifyBooking = (state, bookingId, newDateRange, newRoomTypeId, options) =>
  defaultBookingService.modifyBooking(state, bookingId, newDateRange, newRoomTypeId, options);
export const cancelBooking = (state, bookingId, cancelDate) =>
  defaultBookingService.cancelBooking(state, bookingId, cancelDate);
export const scanExpiredAndNoShow = (state, now) =>
  defaultBookingService.scanExpiredAndNoShow(state, now);
export const syncFromOta = (state, otaPayload, now) =>
  defaultBookingService.syncFromOta(state, otaPayload, now);
