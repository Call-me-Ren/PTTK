/**
 * FolioService.js — Quản lý hồ sơ công nợ (Folio), dịch vụ phát sinh (UC-05),
 * xem trước & tất toán trả phòng Check-out (UC-06), phụ thu Early/Late (BR-06, BR-07),
 * thanh toán 3 phương thức (Thẻ / Chuyển khoản / Tiền mặt) và xuất Hóa đơn (BR-12).
 *
 * Chạy thuần ES Module trên cả Node.js và trình duyệt offline.
 */

import { DateRange } from './DateRange.js';
import { PricingEngine } from './PricingEngine.js';
import {
  BookingStatus,
  PaymentStatus,
  PaymentType,
  RoomStatus,
} from './SeedData.js';

function pad2(n) {
  return String(n).padStart(2, '0');
}

function pad3(n) {
  return String(n).padStart(3, '0');
}

function pad4(n) {
  return String(n).padStart(4, '0');
}

function formatLocalDateTime(date) {
  return (
    `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}` +
    `T${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`
  );
}

/**
 * Chuẩn hóa mốc thời gian thành chuỗi 'YYYY-MM-DDTHH:mm:ss'.
 * Hỗ trợ chuỗi 'HH:mm' (ghép với fallbackDate), ISO DateTime, hoặc đối tượng Date.
 */
function normalizeDateTime(input, fallbackDate = null) {
  if (input === null || input === undefined || input === '') {
    return formatLocalDateTime(new Date());
  }

  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) {
      throw new Error('Đối tượng thời gian không hợp lệ.');
    }
    return formatLocalDateTime(input);
  }

  if (typeof input !== 'string') {
    throw new Error('Thời điểm phải là chuỗi ngày giờ hợp lệ hoặc đối tượng Date.');
  }

  const trimmed = input.trim();

  // Dạng chỉ có giờ 'HH:mm' hoặc 'HH:mm:ss'
  const timeOnlyMatch = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(trimmed);
  if (timeOnlyMatch) {
    const hours = Number(timeOnlyMatch[1]);
    const minutes = Number(timeOnlyMatch[2]);
    const seconds = Number(timeOnlyMatch[3] ?? '0');
    if (hours > 23 || minutes > 59 || seconds > 59) {
      throw new Error(`Giờ/phút không hợp lệ: "${input}".`);
    }
    const baseDate = fallbackDate
      ? DateRange.parseDate(fallbackDate)
      : DateRange.parseDate(new Date());
    return `${baseDate}T${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
  }

  // Dạng 'YYYY-MM-DD HH:mm(:ss)' hoặc 'YYYY-MM-DDTHH:mm(:ss)'
  const fullMatch = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/.exec(trimmed);
  if (fullMatch) {
    const datePart = DateRange.parseDate(fullMatch[1]);
    const hours = Number(fullMatch[2]);
    const minutes = Number(fullMatch[3]);
    const seconds = Number(fullMatch[4] ?? '0');
    if (hours > 23 || minutes > 59 || seconds > 59) {
      throw new Error(`Giờ/phút không hợp lệ: "${input}".`);
    }
    return `${datePart}T${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
  }

  // Dạng chỉ có ngày 'YYYY-MM-DD'
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const datePart = DateRange.parseDate(trimmed);
    return `${datePart}T12:00:00`;
  }

  throw new Error(
    `Định dạng thời gian không hợp lệ: "${input}". Yêu cầu YYYY-MM-DDTHH:mm:ss hoặc HH:mm.`
  );
}

function nextId(prefix, collection, idField) {
  let maxNum = 0;
  for (const item of collection) {
    const val = String(item[idField] || '');
    const m = /-(\d+)$/.exec(val);
    if (m) {
      const n = Number(m[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `${prefix}-${pad3(maxNum + 1)}`;
}

function nextInvoiceNumber(invoices, isoDateTime) {
  const dateCompact = isoDateTime.slice(0, 10).replace(/-/g, '');
  let maxSeq = 0;
  for (const inv of invoices) {
    const m = /-(\d+)$/.exec(String(inv.invoiceNumber || ''));
    if (m) {
      const n = Number(m[1]);
      if (n > maxSeq) maxSeq = n;
    }
  }
  return `HD-${dateCompact}-${pad4(maxSeq + 1)}`;
}

function normalizePaymentMethod(method) {
  if (method === null || method === undefined || String(method).trim() === '') {
    return null;
  }
  const key = String(method).trim().toUpperCase();
  const map = {
    THE: PaymentType.CARD,
    CARD: PaymentType.CARD,
    CHUYEN_KHOAN: PaymentType.BANK_TRANSFER,
    BANK_TRANSFER: PaymentType.BANK_TRANSFER,
    TIEN_MAT: PaymentType.CASH,
    CASH: PaymentType.CASH,
  };
  return map[key] || null;
}

function assertValidState(state) {
  if (!state || typeof state !== 'object') {
    throw new Error('Trạng thái hệ thống (state) không hợp lệ.');
  }
  const requiredArrays = ['stays', 'bookings', 'rooms', 'folios', 'folioCharges', 'services'];
  for (const key of requiredArrays) {
    if (!Array.isArray(state[key])) {
      throw new Error(`Dữ liệu state.${key} không hợp lệ.`);
    }
  }
  if (!Array.isArray(state.payments)) state.payments = [];
  if (!Array.isArray(state.invoices)) state.invoices = [];
  if (!Array.isArray(state.housekeepingLogs)) state.housekeepingLogs = [];
}

function assertStayActive(state, stayId) {
  const stay = state.stays.find((s) => s.stayId === stayId);
  if (!stay) {
    throw new Error(`Không tìm thấy lượt lưu trú với mã "${stayId}".`);
  }

  const booking = state.bookings.find((b) => b.bookingId === stay.bookingId) || null;
  const isClosedByTime = stay.checkOutTime !== null && stay.checkOutTime !== undefined;
  const isClosedByStatus = stay.status && stay.status !== 'DANG_O';
  const isBookingCheckedOut =
    booking &&
    booking.status !== BookingStatus.DA_NHAN_PHONG;

  if (isClosedByTime || isClosedByStatus || isBookingCheckedOut) {
    throw new Error(
      `Lượt lưu trú "${stayId}" đã kết thúc hoặc không ở trạng thái đang ở (DANG_O).`
    );
  }

  const folio = state.folios.find((f) => f.stayId === stayId);
  if (!folio) {
    throw new Error(`Không tìm thấy hồ sơ thanh toán (Folio) của lượt lưu trú "${stayId}".`);
  }
  if (folio.status !== 'OPEN') {
    throw new Error(
      `Hồ sơ thanh toán "${folio.folioId}" đang ở trạng thái "${folio.status}", không thể thao tác.`
    );
  }

  return { stay, booking, folio };
}

function getSettledPaymentsAmount(state, folioId) {
  return (state.payments || [])
    .filter(
      (p) =>
        p.folioId === folioId &&
        p.status === PaymentStatus.SUCCEEDED &&
        p.paymentPurpose === 'SETTLEMENT'
    )
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
}

function computeLastNightPrice(state, stay, booking, folio) {
  const roomTypes = state.roomTypes || [];
  const ratePlans = state.ratePlans || [];
  const seasons = state.seasons || [];

  const room = state.rooms.find((r) => r.roomId === stay.roomId) || null;
  const roomTypeId = (booking && booking.roomTypeId) || (room && room.roomTypeId);
  const roomType = roomTypes.find((rt) => rt.roomTypeId === roomTypeId) || null;
  const ratePlan =
    (booking && ratePlans.find((rp) => rp.ratePlanId === booking.ratePlanId)) ||
    ratePlans[0] ||
    null;

  if (roomType && ratePlan) {
    const engine = new PricingEngine({
      seasons,
      ratePlans,
      promotions: state.promotions || [],
    });
    const range = new DateRange(stay.checkInDate, stay.checkOutDate);
    const stayPricing = engine.calculateStayPrice(roomType, range, ratePlan, {
      roomQuantity: 1,
      seasons,
    });
    const lastNight = stayPricing.nightlyBreakdown[stayPricing.nightlyBreakdown.length - 1];
    return lastNight.nightlyPrice;
  }

  const nights = Math.max(1, DateRange.diffDays(stay.checkInDate, stay.checkOutDate));
  return Math.round(Number(folio.totalRoomCharge || 0) / nights);
}

function analyzeFolioCharges(state, folio) {
  const charges = state.folioCharges.filter((c) => c.folioId === folio.folioId);
  let earlyCheckInFee = 0;
  let recordedLateCheckOutFee = 0;
  let itemizedServiceCharge = 0;

  for (const charge of charges) {
    const amount = Number(charge.subTotal || 0);
    if (charge.chargeType === 'EARLY_CHECKIN') {
      earlyCheckInFee += amount;
    } else if (charge.chargeType === 'LATE_CHECKOUT') {
      recordedLateCheckOutFee += amount;
    } else if (charge.chargeType !== 'ROOM_CHARGE') {
      itemizedServiceCharge += amount;
    }
  }

  const recordedNonRoomSum = earlyCheckInFee + recordedLateCheckOutFee + itemizedServiceCharge;
  const storedServiceTotal = Number(folio.totalServiceCharge || 0);
  const unitemizedDiff = Math.max(0, storedServiceTotal - recordedNonRoomSum);

  return {
    charges,
    earlyCheckInFee,
    recordedLateCheckOutFee,
    regularServiceCharge: itemizedServiceCharge + unitemizedDiff,
  };
}

/**
 * Ghi nhận dịch vụ phát sinh vào Folio của lượt lưu trú đang ở (UC-05).
 * @param {Object} state
 * @param {string} stayId
 * @param {string} serviceId
 * @param {number} quantity
 * @param {string} [note]
 * @param {string | Date} [now]
 */
export function addServiceCharge(state, stayId, serviceId, quantity, note = '', now = null) {
  assertValidState(state);
  const { folio } = assertStayActive(state, stayId);

  const service = state.services.find(
    (s) => s.serviceId === serviceId || s.serviceCode === serviceId
  );
  if (!service || service.isActive === false) {
    throw new Error(`Dịch vụ "${serviceId}" không tồn tại hoặc đang ngừng cung cấp.`);
  }

  const qty = Number(quantity);
  if (!Number.isInteger(qty) || qty <= 0) {
    throw new Error('Số lượng dịch vụ (quantity) phải là số nguyên lớn hơn 0.');
  }

  const unitPrice = Number(service.unitPrice);
  const subTotal = Math.round(unitPrice * qty);
  const chargedAt = normalizeDateTime(now);
  const trimmedNote = note !== null && note !== undefined ? String(note).trim() : '';

  const charge = {
    chargeId: nextId('FC', state.folioCharges, 'chargeId'),
    folioId: folio.folioId,
    serviceId: service.serviceId,
    chargeType: 'SERVICE',
    description: trimmedNote ? `${service.name} (${trimmedNote})` : service.name,
    note: trimmedNote || null,
    quantity: qty,
    unitPrice,
    subTotal,
    chargedAt,
  };

  state.folioCharges.push(charge);

  folio.totalServiceCharge = Number(folio.totalServiceCharge || 0) + subTotal;
  const settledPaid = getSettledPaymentsAmount(state, folio.folioId);
  folio.balanceDue =
    Number(folio.totalRoomCharge || 0) +
    Number(folio.totalServiceCharge || 0) -
    Number(folio.depositDeducted || 0) -
    Number(folio.discountAmount || 0) -
    settledPaid;

  return {
    charge,
    folio,
  };
}

/**
 * Xem trước bảng kê tất toán Folio khi trả phòng, bao gồm tính phụ thu Late Check-out (BR-07).
 * Không làm thay đổi dữ liệu state.
 * @param {Object} state
 * @param {string} stayId
 * @param {string | Date} [checkOutDateTime]
 */
export function previewCheckOut(state, stayId, checkOutDateTime = null) {
  assertValidState(state);
  const { stay, booking, folio } = assertStayActive(state, stayId);

  const normalizedCheckOut = normalizeDateTime(checkOutDateTime, stay.checkOutDate);
  if (stay.checkInTime && normalizedCheckOut < stay.checkInTime) {
    throw new Error(
      `Thời điểm trả phòng (${normalizedCheckOut}) không được trước thời điểm nhận phòng (${stay.checkInTime}).`
    );
  }

  const lastNightPrice = computeLastNightPrice(state, stay, booking, folio);
  const engine = new PricingEngine({
    seasons: state.seasons || [],
    ratePlans: state.ratePlans || [],
    promotions: state.promotions || [],
  });
  const lateCheckOutDetail = engine.calculateLateCheckOutSurcharge(
    normalizedCheckOut,
    lastNightPrice
  );

  const breakdown = analyzeFolioCharges(state, folio);
  const lateCheckOutFee =
    breakdown.recordedLateCheckOutFee > 0 ? 0 : lateCheckOutDetail.amount;
  const totalLateFee =
    breakdown.recordedLateCheckOutFee > 0
      ? breakdown.recordedLateCheckOutFee
      : lateCheckOutDetail.amount;
  const earlyLateFee = breakdown.earlyCheckInFee + totalLateFee;

  const totalRoomCharge = Number(folio.totalRoomCharge || 0);
  const totalServiceCharge = breakdown.regularServiceCharge;
  const depositDeducted = Number(folio.depositDeducted || 0);
  const discountAmount = Number(folio.discountAmount || 0);
  const settledPaid = getSettledPaymentsAmount(state, folio.folioId);

  const rawBalanceDue =
    totalRoomCharge +
    totalServiceCharge +
    earlyLateFee -
    depositDeducted -
    discountAmount -
    settledPaid;

  const balanceDue = Math.max(0, rawBalanceDue);
  const refundAmount = rawBalanceDue < 0 ? Math.abs(rawBalanceDue) : 0;

  const previewCharges = [...breakdown.charges];
  if (lateCheckOutFee > 0) {
    previewCharges.push({
      chargeId: 'PREVIEW-LATE',
      folioId: folio.folioId,
      serviceId: null,
      chargeType: 'LATE_CHECKOUT',
      description: lateCheckOutDetail.tierLabel,
      note: null,
      quantity: 1,
      unitPrice: lateCheckOutFee,
      subTotal: lateCheckOutFee,
      chargedAt: normalizedCheckOut,
      isPreview: true,
    });
  }

  return {
    folioId: folio.folioId,
    stayId: stay.stayId,
    bookingId: stay.bookingId,
    roomId: stay.roomId,
    checkOutDateTime: normalizedCheckOut,
    lastNightPrice,
    earlyCheckInFee: breakdown.earlyCheckInFee,
    lateCheckOutFee,
    lateCheckOutDetail,
    totalRoomCharge,
    totalServiceCharge,
    earlyLateFee,
    depositDeducted,
    discountAmount,
    settledPaid,
    refundAmount,
    balanceDue,
    charges: previewCharges,
  };
}

/**
 * Thực hiện trả phòng (Check-out): tính phụ thu BR-07, xử lý thanh toán 3 phương thức
 * (THE / CHUYEN_KHOAN / TIEN_MAT), kiểm tra balanceDue == 0 (BR-12), xuất Invoice,
 * đóng Stay, chuyển Booking -> DA_TRA_PHONG, Room -> TRONG_BAN (BR-11).
 * @param {Object} state
 * @param {string} stayId
 * @param {'THE' | 'CHUYEN_KHOAN' | 'TIEN_MAT' | 'CARD' | 'BANK_TRANSFER' | 'CASH'} paymentMethod
 * @param {string | Date} [checkOutDateTime]
 * @param {Object} [paymentOptions]
 */
export function checkOut(
  state,
  stayId,
  paymentMethod,
  checkOutDateTime = null,
  paymentOptions = {}
) {
  assertValidState(state);
  const { stay, booking, folio } = assertStayActive(state, stayId);
  const room = state.rooms.find((r) => r.roomId === stay.roomId);
  if (!room) {
    throw new Error(`Không tìm thấy phòng "${stay.roomId}" gắn với lượt lưu trú "${stayId}".`);
  }

  const preview = previewCheckOut(state, stayId, checkOutDateTime);

  const normalizedType = normalizePaymentMethod(paymentMethod);
  const hasMethodInput =
    paymentMethod !== null &&
    paymentMethod !== undefined &&
    String(paymentMethod).trim() !== '';

  if ((preview.balanceDue > 0 || hasMethodInput) && !normalizedType) {
    throw new Error(
      `Phương thức thanh toán "${paymentMethod}" không hợp lệ. Chỉ chấp nhận: THE (CARD), CHUYEN_KHOAN (BANK_TRANSFER), TIEN_MAT (CASH).`
    );
  }
  const effectivePaymentType = normalizedType || PaymentType.CASH;

  // Giả lập thanh toán thất bại qua cổng thanh toán (UC-06 luồng 6a & BR-12)
  if (paymentOptions && paymentOptions.simulatePaymentFailure === true) {
    const failedPayment = {
      paymentId: nextId('PAY', state.payments, 'paymentId'),
      bookingId: null,
      folioId: folio.folioId,
      amount: preview.balanceDue,
      paidAt: preview.checkOutDateTime,
      paymentType: effectivePaymentType,
      paymentPurpose: 'SETTLEMENT',
      status: PaymentStatus.FAILED,
      transactionRef: `FAIL-${preview.checkOutDateTime.replace(/[-:T]/g, '')}`,
    };
    state.payments.push(failedPayment);
    throw new Error(
      `Thanh toán thất bại qua cổng ${effectivePaymentType}. Số dư còn lại ${preview.balanceDue.toLocaleString('vi-VN')} VNĐ — không thể hoàn tất trả phòng theo BR-12.`
    );
  }

  // Kiểm tra số tiền thanh toán khớp balanceDue theo BR-12
  let receivedAmount = preview.balanceDue;
  let changeAmount = 0;

  if (
    paymentOptions &&
    paymentOptions.paidAmount !== undefined &&
    paymentOptions.paidAmount !== null
  ) {
    const paidAmount = Number(paymentOptions.paidAmount);
    if (!Number.isFinite(paidAmount) || paidAmount < preview.balanceDue) {
      throw new Error(
        `Số tiền thanh toán (${paidAmount.toLocaleString('vi-VN')} VNĐ) nhỏ hơn số dư cần thu (${preview.balanceDue.toLocaleString('vi-VN')} VNĐ) — balanceDue phải về 0 mới được Check-out (BR-12).`
      );
    }
  }

  if (effectivePaymentType === PaymentType.CASH) {
    if (
      paymentOptions &&
      paymentOptions.receivedAmount !== undefined &&
      paymentOptions.receivedAmount !== null
    ) {
      const cashReceived = Number(paymentOptions.receivedAmount);
      if (!Number.isFinite(cashReceived) || cashReceived < preview.balanceDue) {
        throw new Error(
          `Tiền mặt khách đưa (${cashReceived.toLocaleString('vi-VN')} VNĐ) chưa đủ để thanh toán số dư ${preview.balanceDue.toLocaleString('vi-VN')} VNĐ (BR-12).`
        );
      }
      receivedAmount = cashReceived;
      changeAmount = cashReceived - preview.balanceDue;
    }
  }

  // Bước 1: Ghi nhận dòng FolioCharge phụ thu Late Check-out nếu có
  if (preview.lateCheckOutFee > 0) {
    state.folioCharges.push({
      chargeId: nextId('FC', state.folioCharges, 'chargeId'),
      folioId: folio.folioId,
      serviceId: null,
      chargeType: 'LATE_CHECKOUT',
      description: preview.lateCheckOutDetail.tierLabel,
      note: null,
      quantity: 1,
      unitPrice: preview.lateCheckOutFee,
      subTotal: preview.lateCheckOutFee,
      chargedAt: preview.checkOutDateTime,
    });
  }

  // Bước 2: Cập nhật tổng dịch vụ + phụ thu vào Folio
  folio.totalServiceCharge = preview.totalServiceCharge + preview.earlyLateFee;

  // Bước 3: Tạo giao dịch Payment tất toán (hoặc hoàn tiền thừa nếu cọc > tổng)
  let payment = null;
  const compactTs = preview.checkOutDateTime.replace(/[-:T]/g, '');

  if (preview.balanceDue > 0) {
    const payId = nextId('PAY', state.payments, 'paymentId');
    payment = {
      paymentId: payId,
      bookingId: null,
      folioId: folio.folioId,
      amount: preview.balanceDue,
      paidAt: preview.checkOutDateTime,
      paymentType: effectivePaymentType,
      paymentPurpose: 'SETTLEMENT',
      status: PaymentStatus.SUCCEEDED,
      transactionRef: `${effectivePaymentType}-${compactTs}-${payId}`,
    };

    if (effectivePaymentType === PaymentType.CARD) {
      payment.cardBrand = (paymentOptions && paymentOptions.cardBrand) || 'VISA';
      payment.maskedCardNumber =
        (paymentOptions && paymentOptions.maskedCardNumber) || '**** **** **** 4242';
      payment.authCode =
        (paymentOptions && paymentOptions.authCode) || `AUTH${compactTs.slice(-4)}`;
    } else if (effectivePaymentType === PaymentType.BANK_TRANSFER) {
      payment.bankCode = (paymentOptions && paymentOptions.bankCode) || 'VCB';
      payment.accountNumber =
        (paymentOptions && paymentOptions.accountNumber) || '1029384756';
      payment.qrReference =
        (paymentOptions && paymentOptions.qrReference) || `QR-${folio.folioId}`;
    } else if (effectivePaymentType === PaymentType.CASH) {
      payment.receivedAmount = receivedAmount;
      payment.changeAmount = changeAmount;
      payment.cashierName =
        (paymentOptions && paymentOptions.cashierName) || 'Võ Huỳnh Thanh Tâm';
    }

    state.payments.push(payment);
  } else if (preview.refundAmount > 0) {
    const payId = nextId('PAY', state.payments, 'paymentId');
    payment = {
      paymentId: payId,
      bookingId: null,
      folioId: folio.folioId,
      amount: preview.refundAmount,
      paidAt: preview.checkOutDateTime,
      paymentType: effectivePaymentType,
      paymentPurpose: 'REFUND',
      status: PaymentStatus.SUCCEEDED,
      transactionRef: `REFUND-${compactTs}-${payId}`,
    };
    state.payments.push(payment);
  }

  // Bước 4: Kiểm tra lại bất biến BR-12 (balanceDue == 0)
  const settledTotal = getSettledPaymentsAmount(state, folio.folioId);
  const netRemaining =
    Number(folio.totalRoomCharge || 0) +
    Number(folio.totalServiceCharge || 0) -
    Number(folio.depositDeducted || 0) -
    Number(folio.discountAmount || 0) -
    settledTotal;

  const finalBalance = netRemaining < 0 && preview.refundAmount > 0 ? 0 : netRemaining;
  if (finalBalance !== 0) {
    throw new Error(
      `Vi phạm quy tắc tất toán BR-12: số dư còn lại balanceDue = ${finalBalance} (!= 0).`
    );
  }

  folio.balanceDue = 0;
  folio.status = 'SETTLED';

  // Bước 5: Xuất Hóa đơn (Invoice) khớp cấu trúc SeedData (VAT 10% đã gộp trong đơn giá)
  const grandTotal = Math.max(
    0,
    Number(folio.totalRoomCharge || 0) +
      Number(folio.totalServiceCharge || 0) -
      Number(folio.discountAmount || 0)
  );
  const totalAmount = Math.round(grandTotal / 1.1);
  const taxAmount = grandTotal - totalAmount;

  const invoice = {
    invoiceId: nextId('INV', state.invoices, 'invoiceId'),
    folioId: folio.folioId,
    invoiceNumber: nextInvoiceNumber(state.invoices, preview.checkOutDateTime),
    issuedAt: preview.checkOutDateTime,
    totalAmount,
    taxAmount,
    grandTotal,
  };
  state.invoices.push(invoice);

  // Bước 6: Đóng Stay, chuyển Booking -> DA_TRA_PHONG, Room -> TRONG_BAN (BR-11)
  stay.checkOutTime = preview.checkOutDateTime;

  if (booking) {
    const hasOtherActiveStays = state.stays.some(
      (s) =>
        s.bookingId === booking.bookingId &&
        s.stayId !== stay.stayId &&
        (s.checkOutTime === null || s.checkOutTime === undefined)
    );
    if (!hasOtherActiveStays) {
      booking.status = BookingStatus.DA_TRA_PHONG;
    }
  }

  const prevRoomStatus = room.status;
  room.status = RoomStatus.TRONG_BAN;
  room.updatedAt = preview.checkOutDateTime;

  state.housekeepingLogs.push({
    logId: nextId('HK', state.housekeepingLogs, 'logId'),
    roomId: room.roomId,
    previousStatus: prevRoomStatus,
    newStatus: RoomStatus.TRONG_BAN,
    staffName: (paymentOptions && paymentOptions.cashierName) || 'Lễ tân quầy',
    note: `Khách ${stay.stayId} trả phòng lúc ${preview.checkOutDateTime.slice(11, 16)}`,
    loggedAt: preview.checkOutDateTime,
  });

  return {
    folio,
    invoice,
    payment,
    stay,
    booking,
    room,
    summary: {
      ...preview,
      balanceDue: 0,
    },
  };
}

/**
 * Truy vấn đầy đủ thông tin Folio của một Stay (gồm danh sách charges, payments, invoice).
 */
export function getFolioDetails(state, stayId) {
  assertValidState(state);
  const stay = state.stays.find((s) => s.stayId === stayId);
  if (!stay) {
    throw new Error(`Không tìm thấy lượt lưu trú "${stayId}".`);
  }
  const folio = state.folios.find((f) => f.stayId === stayId) || null;
  if (!folio) {
    return null;
  }
  const charges = state.folioCharges.filter((c) => c.folioId === folio.folioId);
  const payments = (state.payments || []).filter((p) => p.folioId === folio.folioId);
  const invoice = (state.invoices || []).find((i) => i.folioId === folio.folioId) || null;
  const booking = state.bookings.find((b) => b.bookingId === stay.bookingId) || null;
  const room = state.rooms.find((r) => r.roomId === stay.roomId) || null;

  return {
    folio,
    charges,
    payments,
    invoice,
    stay,
    booking,
    room,
  };
}

export class FolioService {
  static addServiceCharge = addServiceCharge;
  static previewCheckOut = previewCheckOut;
  static checkOut = checkOut;
  static getFolioDetails = getFolioDetails;

  addServiceCharge(state, stayId, serviceId, quantity, note = '', now = null) {
    return addServiceCharge(state, stayId, serviceId, quantity, note, now);
  }

  previewCheckOut(state, stayId, checkOutDateTime = null) {
    return previewCheckOut(state, stayId, checkOutDateTime);
  }

  checkOut(state, stayId, paymentMethod, checkOutDateTime = null, paymentOptions = {}) {
    return checkOut(state, stayId, paymentMethod, checkOutDateTime, paymentOptions);
  }

  getFolioDetails(state, stayId) {
    return getFolioDetails(state, stayId);
  }
}
