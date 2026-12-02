/**
 * StayService.js — Dịch vụ điều phối nghiệp vụ Nhận phòng (UC-03) & Đổi phòng (UC-04).
 * Tuân thủ chặt chẽ BR-01, BR-02, BR-06, BR-10, BR-11 và nguyên tắc GRASP Information Expert (Room.isAvailable).
 */

import { DateRange } from './DateRange.js';
import { BookingStatus, RoomStatus } from './SeedData.js';
import { ComplianceService } from './ComplianceService.js';
import {
  DomainError,
  createPricingEngineFromState,
  ensureStateArray,
  extractIsoDate,
  formatDateTime,
  nextEntityId,
  parseDateTimeParts,
  toDateRange,
} from './DomainUtils.js';

function isStayActive(stay) {
  if (!stay) return false;
  if (stay.checkOutTime !== null && stay.checkOutTime !== undefined) {
    return false;
  }
  if (stay.status !== undefined && stay.status !== null) {
    return stay.status === 'DANG_O';
  }
  return true;
}

export class StayService {
  /**
   * @param {Object} [options]
   * @param {ComplianceService} [options.complianceService]
   */
  constructor({ complianceService = new ComplianceService() } = {}) {
    this.complianceService = complianceService;
  }

  /**
   * Tính tổng các dòng chi phí và cập nhật lại balanceDue cho Folio.
   * @private
   */
  _recalculateFolio(state, folio) {
    const charges = (state?.folioCharges || []).filter(
      (fc) => fc.folioId === folio.folioId
    );
    const totalServiceCharge = charges.reduce(
      (sum, item) => sum + Number(item.subTotal || 0),
      0
    );
    folio.totalServiceCharge = totalServiceCharge;
    folio.balanceDue =
      Number(folio.totalRoomCharge || 0) +
      totalServiceCharge -
      Number(folio.discountAmount || 0) -
      Number(folio.depositDeducted || 0);
    return folio;
  }

  /**
   * Chuẩn hóa và lưu danh sách khách lưu trú cho Stay vào state.guests & state.stayGuests.
   * @private
   */
  _resolveStayGuests(state, booking, guestList) {
    const guests = ensureStateArray(state, 'guests');

    let inputs = guestList;
    if (inputs === undefined || inputs === null) {
      const primaryGuest = guests.find((g) => g.guestId === booking.guestId);
      if (!primaryGuest) {
        throw new DomainError(
          'GUEST_LIST_REQUIRED',
          'Vui lòng cung cấp thông tin khách lưu trú khi Check-in.',
          { field: 'guestList' }
        );
      }
      inputs = [{ ...primaryGuest, isPrimaryGuest: true }];
    }

    if (!Array.isArray(inputs) || inputs.length === 0) {
      throw new DomainError(
        'GUEST_LIST_REQUIRED',
        'Danh sách khách lưu trú khi Check-in không được rỗng.',
        { field: 'guestList' }
      );
    }

    // Bước 1: Kiểm tra tính hợp lệ toàn bộ guestList trước khi cập nhật state (đảm bảo nguyên tử)
    const primaryBookingGuest = guests.find((g) => g.guestId === booking.guestId) || null;
    const prepared = [];

    for (let i = 0; i < inputs.length; i += 1) {
      const item = inputs[i];
      if (!item || typeof item !== 'object') {
        throw new DomainError(
          'INVALID_GUEST_DATA',
          'Dữ liệu khách lưu trú không hợp lệ.',
          { field: 'guestList' }
        );
      }

      let guestRecord = null;
      if (item.guestId) {
        guestRecord = guests.find((g) => g.guestId === item.guestId) || null;
      }

      const incomingIdNumber = String(item.idNumber ?? '').trim();
      if (!guestRecord && incomingIdNumber) {
        guestRecord =
          guests.find((g) => String(g.idNumber ?? '').trim() === incomingIdNumber) ||
          null;
      }

      const incomingName = String(item.fullName ?? '').trim();
      if (
        !guestRecord &&
        i === 0 &&
        primaryBookingGuest &&
        !String(primaryBookingGuest.idNumber ?? '').trim() &&
        (!incomingName ||
          incomingName.toLowerCase() ===
            String(primaryBookingGuest.fullName ?? '').trim().toLowerCase())
      ) {
        guestRecord = primaryBookingGuest;
      }

      if (!guestRecord && !incomingName) {
        throw new DomainError(
          'GUEST_NAME_REQUIRED',
          `Khách thứ ${i + 1} chưa nhập họ tên.`,
          { field: 'guestList' }
        );
      }

      prepared.push({
        index: i,
        item,
        guestRecord,
        incomingName,
        incomingIdNumber,
      });
    }

    // Bước 2: Áp dụng cập nhật / thêm mới vào state.guests
    const resolvedGuests = [];
    for (const entry of prepared) {
      const { index, item, incomingName, incomingIdNumber } = entry;
      let { guestRecord } = entry;

      if (guestRecord) {
        if (incomingName) {
          guestRecord.fullName = incomingName;
        }
        if (item.phone !== undefined && String(item.phone).trim()) {
          guestRecord.phone = String(item.phone).trim();
        }
        if (item.email !== undefined) {
          guestRecord.email = String(item.email).trim();
        }
        if (item.idType !== undefined && String(item.idType).trim()) {
          guestRecord.idType = String(item.idType).trim().toUpperCase();
        }
        if (item.idNumber !== undefined) {
          guestRecord.idNumber = incomingIdNumber;
        }
        if (item.nationality !== undefined && String(item.nationality).trim()) {
          guestRecord.nationality = String(item.nationality).trim();
        }
        if (item.guestType !== undefined && String(item.guestType).trim()) {
          guestRecord.guestType = String(item.guestType).trim();
        }
      } else {
        guestRecord = {
          guestId: nextEntityId(guests, 'G', 'guestId', 2),
          fullName: incomingName,
          phone: String(item.phone ?? '').trim(),
          email: String(item.email ?? '').trim(),
          idType: String(item.idType ?? 'CCCD').trim().toUpperCase(),
          idNumber: incomingIdNumber,
          nationality: String(item.nationality ?? 'Việt Nam').trim() || 'Việt Nam',
          guestType: item.guestType || 'KHACH_LE',
        };
        guests.push(guestRecord);
      }

      resolvedGuests.push({
        guest: guestRecord,
        isPrimaryGuest:
          item.isPrimaryGuest !== undefined
            ? Boolean(item.isPrimaryGuest)
            : index === 0,
      });
    }

    return resolvedGuests;
  }

  /**
   * Kiểm tra phòng vật lý cụ thể có sẵn sàng cho một lượt Stay hay không (BR-01, BR-11):
   * - Room.status === TRONG_SACH
   * - Không tồn tại Stay đang ở (DANG_O) nào gắn với roomId có khoảng ngày chồng lấn dateRange.
   * @param {Object} state
   * @param {string} roomId
   * @param {DateRange | { startDate: string, endDate: string }} dateRange
   * @param {string | null} [excludeStayId=null]
   * @returns {boolean}
   */
  isRoomAvailable(state, roomId, dateRange, excludeStayId = null) {
    const room = (state?.rooms || []).find((r) => r.roomId === roomId);
    if (!room) {
      throw new DomainError('ROOM_NOT_FOUND', `Không tìm thấy phòng "${roomId}".`, {
        field: 'roomId',
      });
    }

    if (room.status !== RoomStatus.TRONG_SACH) {
      return false;
    }

    const targetRange = toDateRange(dateRange);
    const hasOverlap = (state?.stays || []).some((stay) => {
      if (stay.roomId !== roomId) {
        return false;
      }
      if (excludeStayId && stay.stayId === excludeStayId) {
        return false;
      }
      if (!isStayActive(stay)) {
        return false;
      }
      const stayRange = new DateRange(stay.checkInDate, stay.checkOutDate);
      return stayRange.overlaps(targetRange);
    });

    return !hasOverlap;
  }

  /**
   * Thực hiện Check-in (UC-03):
   * - Kiểm tra Booking ở trạng thái DA_XAC_NHAN
   * - Kiểm tra Room ở trạng thái TRONG_SACH & không trùng Stay (BR-11)
   * - Tạo Stay, gắn Room -> CO_KHACH, Booking -> DA_NHAN_PHONG
   * - Mở Folio (khấu trừ tiền cọc, cộng phụ thu Early Check-in BR-06 nếu trước 14:00)
   * - Lưu stay_guests & tính hạn thông báo lưu trú BR-10 (23:00 / 08:00)
   * @param {Object} state
   * @param {string} bookingId
   * @param {string} roomId
   * @param {Array<Object> | null} guestList
   * @param {string | Date} [now]
   * @param {Object} [options]
   * @param {boolean} [options.allowUpgrade=false]
   * @param {boolean} [options.autoDeclareResidence=false]
   */
  checkIn(state, bookingId, roomId, guestList, now, options = {}) {
    const booking = (state?.bookings || []).find(
      (b) => b.bookingId === bookingId || b.bookingCode === bookingId
    );
    if (!booking) {
      throw new DomainError(
        'BOOKING_NOT_FOUND',
        `Không tìm thấy đơn đặt phòng "${bookingId}".`,
        { field: 'bookingId' }
      );
    }

    if (booking.status !== BookingStatus.DA_XAC_NHAN) {
      throw new DomainError(
        'INVALID_BOOKING_STATUS',
        `Đơn ${booking.bookingCode} đang ở trạng thái "${booking.status}", chỉ đơn Đã xác nhận (DA_XAC_NHAN) mới được Check-in.`,
        { field: 'bookingId', details: { status: booking.status } }
      );
    }

    const room = (state?.rooms || []).find((r) => r.roomId === roomId);
    if (!room) {
      throw new DomainError('ROOM_NOT_FOUND', `Không tìm thấy phòng "${roomId}".`, {
        field: 'roomId',
      });
    }

    if (room.roomTypeId !== booking.roomTypeId && !options.allowUpgrade) {
      throw new DomainError(
        'ROOM_TYPE_MISMATCH',
        `Phòng ${room.roomNumber} không thuộc hạng phòng đã đặt của đơn ${booking.bookingCode}.`,
        {
          field: 'roomId',
          details: { expectedRoomTypeId: booking.roomTypeId, actualRoomTypeId: room.roomTypeId },
        }
      );
    }

    if (room.status !== RoomStatus.TRONG_SACH) {
      throw new DomainError(
        'ROOM_NOT_CLEAN',
        `Phòng ${room.roomNumber} đang ở trạng thái "${room.status}". Chỉ phòng Trống sạch (TRONG_SACH) mới được phép Check-in (BR-11).`,
        { field: 'roomId', details: { currentStatus: room.status } }
      );
    }

    const bookingRange = new DateRange(booking.checkInDate, booking.checkOutDate);
    if (!this.isRoomAvailable(state, roomId, bookingRange)) {
      throw new DomainError(
        'ROOM_NOT_AVAILABLE',
        `Phòng ${room.roomNumber} bị chồng lấn lịch lưu trú trong khoảng [${bookingRange.startDate}, ${bookingRange.endDate}).`,
        { field: 'roomId' }
      );
    }

    const nowStr = formatDateTime(now);
    const nowDate = extractIsoDate(nowStr);
    const { hour, minute } = parseDateTimeParts(nowStr);

    // Xác thực & chuẩn hóa danh sách khách trước khi ghi nhận Stay
    const resolvedGuests = this._resolveStayGuests(state, booking, guestList);

    const roomType = (state?.roomTypes || []).find(
      (rt) => rt.roomTypeId === booking.roomTypeId
    );
    const ratePlan = (state?.ratePlans || []).find(
      (rp) => rp.ratePlanId === booking.ratePlanId
    );
    const pricingEngine = createPricingEngineFromState(state);

    let firstNightPrice = roomType ? roomType.basePrice : 0;
    let computedRoomTotal = Number(booking.totalRoomCharge || 0);
    if (roomType && ratePlan) {
      const stayPrice = pricingEngine.calculateStayPrice(
        roomType,
        bookingRange,
        ratePlan,
        { roomQuantity: 1 }
      );
      firstNightPrice = stayPrice.nightlyBreakdown[0]?.nightlyPrice ?? roomType.basePrice;
      if (!computedRoomTotal || Number(booking.roomQuantity || 1) > 1) {
        computedRoomTotal = stayPrice.baseTotal;
      }
    }

    // Kiểm tra phụ thu nhận phòng sớm BR-06 (giờ chuẩn 14:00)
    let earlyCheckInSurcharge = {
      surchargeRate: 0,
      amount: 0,
      tierLabel: 'Đúng giờ chuẩn (từ 14:00)',
    };
    if (nowDate <= booking.checkInDate && hour * 60 + minute < 14 * 60) {
      earlyCheckInSurcharge = pricingEngine.calculateEarlyCheckInSurcharge(
        nowStr,
        firstNightPrice
      );
    }

    const stays = ensureStateArray(state, 'stays');
    const stayGuests = ensureStateArray(state, 'stayGuests');
    const folios = ensureStateArray(state, 'folios');
    const folioCharges = ensureStateArray(state, 'folioCharges');
    const residenceDeclarations = ensureStateArray(state, 'residenceDeclarations');

    const declarationDeadline = this.complianceService.calculateDeadline(nowStr);
    const stayId = nextEntityId(stays, 'STAY', 'stayId', 3);

    const stay = {
      stayId,
      bookingId: booking.bookingId,
      roomId: room.roomId,
      checkInDate: booking.checkInDate,
      checkOutDate: booking.checkOutDate,
      checkInTime: nowStr,
      checkOutTime: null,
      status: 'DANG_O',
      roomChangeReason: null,
      residenceDeclared: false,
      declarationDeadline,
      declarationAckCode: null,
    };
    stays.push(stay);

    for (const item of resolvedGuests) {
      stayGuests.push({
        stayId: stay.stayId,
        guestId: item.guest.guestId,
        isPrimaryGuest: item.isPrimaryGuest,
        addedAt: nowStr,
      });
    }

    const residenceDeclaration = {
      declarationId: nextEntityId(residenceDeclarations, 'RD', 'declarationId', 3),
      stayId: stay.stayId,
      declarationDeadline,
      declaredAt: null,
      status: 'PENDING',
      ackCode: null,
      guestCount: resolvedGuests.length,
      errorMessage: null,
    };
    residenceDeclarations.push(residenceDeclaration);

    const qty = Math.max(1, Number(booking.roomQuantity || 1));
    const roomChargeForStay =
      qty === 1 ? Number(booking.totalRoomCharge || computedRoomTotal) : computedRoomTotal;
    const discountForStay =
      qty === 1
        ? Number(booking.discountAmount || 0)
        : Math.round(Number(booking.discountAmount || 0) / qty);
    const depositForStay =
      qty === 1
        ? Number(booking.depositAmount || 0)
        : Math.round(Number(booking.depositAmount || 0) / qty);

    const folioId = nextEntityId(folios, 'FL', 'folioId', 3);
    const folio = {
      folioId,
      stayId: stay.stayId,
      totalRoomCharge: roomChargeForStay,
      totalServiceCharge: 0,
      depositDeducted: depositForStay,
      discountAmount: discountForStay,
      balanceDue: 0,
      status: 'OPEN',
    };
    folios.push(folio);

    if (earlyCheckInSurcharge.amount > 0) {
      folioCharges.push({
        chargeId: nextEntityId(folioCharges, 'FC', 'chargeId', 3),
        folioId: folio.folioId,
        serviceId: null,
        chargeType: 'EARLY_CHECKIN',
        description: earlyCheckInSurcharge.tierLabel,
        quantity: 1,
        unitPrice: earlyCheckInSurcharge.amount,
        subTotal: earlyCheckInSurcharge.amount,
        chargedAt: nowStr,
      });
    }

    this._recalculateFolio(state, folio);

    room.status = RoomStatus.CO_KHACH;
    room.updatedAt = nowStr;
    booking.status = BookingStatus.DA_NHAN_PHONG;

    if (options.autoDeclareResidence) {
      this.complianceService.declareResidence(state, stay.stayId, nowStr);
    }

    return {
      stay,
      booking,
      room,
      folio,
      guests: resolvedGuests.map((item) => item.guest),
      residenceDeclaration,
      earlyCheckInSurcharge,
    };
  }

  /**
   * Đổi phòng trong thời gian lưu trú (UC-04):
   * - Kiểm tra phòng mới TRONG_SACH & không trùng lịch trong khoảng ngày còn lại
   * - Nếu khác hạng phòng: tính chênh lệch theo số đêm còn lại (BR-08) và ghi FolioCharge (ROOM_DIFF)
   * - Cập nhật phòng cũ -> TRONG_BAN, phòng mới -> CO_KHACH (BR-11)
   * @param {Object} state
   * @param {string} stayId
   * @param {string} newRoomId
   * @param {string} reason
   * @param {string | Date} [now]
   */
  changeRoom(state, stayId, newRoomId, reason, now) {
    const stay = (state?.stays || []).find((s) => s.stayId === stayId);
    if (!stay) {
      throw new DomainError('STAY_NOT_FOUND', `Không tìm thấy lượt lưu trú "${stayId}".`, {
        field: 'stayId',
      });
    }

    if (!isStayActive(stay)) {
      throw new DomainError(
        'STAY_ALREADY_CHECKED_OUT',
        `Lượt lưu trú "${stayId}" đã kết thúc, không thể đổi phòng.`,
        { field: 'stayId' }
      );
    }

    const cleanReason = String(reason ?? '').trim();
    if (!cleanReason) {
      throw new DomainError(
        'REASON_REQUIRED',
        'Vui lòng nhập lý do đổi phòng.',
        { field: 'reason' }
      );
    }

    if (newRoomId === stay.roomId) {
      throw new DomainError(
        'SAME_ROOM_SELECTED',
        'Phòng mới phải khác phòng khách đang ở.',
        { field: 'newRoomId' }
      );
    }

    const oldRoom = (state?.rooms || []).find((r) => r.roomId === stay.roomId);
    const newRoom = (state?.rooms || []).find((r) => r.roomId === newRoomId);
    if (!oldRoom || !newRoom) {
      throw new DomainError(
        'ROOM_NOT_FOUND',
        `Không tìm thấy thông tin phòng (${!oldRoom ? stay.roomId : newRoomId}).`,
        { field: 'newRoomId' }
      );
    }

    const nowStr =
      now !== undefined && now !== null
        ? formatDateTime(now)
        : `${stay.checkInDate}T14:00:00`;
    const nowDate = extractIsoDate(nowStr);
    const effectiveStart = nowDate > stay.checkInDate ? nowDate : stay.checkInDate;

    if (effectiveStart >= stay.checkOutDate) {
      throw new DomainError(
        'NO_REMAINING_NIGHTS',
        `Lượt lưu trú "${stayId}" đã đến/quá ngày trả phòng (${stay.checkOutDate}), không còn đêm lưu trú để đổi phòng.`,
        { field: 'now' }
      );
    }

    const remainingRange = new DateRange(effectiveStart, stay.checkOutDate);

    if (newRoom.status !== RoomStatus.TRONG_SACH) {
      throw new DomainError(
        'ROOM_NOT_CLEAN',
        `Phòng mới ${newRoom.roomNumber} đang ở trạng thái "${newRoom.status}", chỉ phòng Trống sạch (TRONG_SACH) mới được nhận chuyển phòng (BR-11).`,
        { field: 'newRoomId', details: { currentStatus: newRoom.status } }
      );
    }

    if (!this.isRoomAvailable(state, newRoomId, remainingRange, stay.stayId)) {
      throw new DomainError(
        'ROOM_NOT_AVAILABLE',
        `Phòng mới ${newRoom.roomNumber} bị trùng lịch lưu trú trong khoảng [${remainingRange.startDate}, ${remainingRange.endDate}).`,
        { field: 'newRoomId' }
      );
    }

    const folio = (state?.folios || []).find((f) => f.stayId === stay.stayId) || null;
    const oldRoomType = (state?.roomTypes || []).find(
      (rt) => rt.roomTypeId === oldRoom.roomTypeId
    );
    const newRoomType = (state?.roomTypes || []).find(
      (rt) => rt.roomTypeId === newRoom.roomTypeId
    );
    const booking = (state?.bookings || []).find(
      (b) => b.bookingId === stay.bookingId
    );
    const ratePlan = (state?.ratePlans || []).find(
      (rp) => rp.ratePlanId === (booking?.ratePlanId || 'RP-STD')
    );

    let priceDifference = 0;
    let adjustmentCharge = null;

    if (
      oldRoomType &&
      newRoomType &&
      oldRoomType.roomTypeId !== newRoomType.roomTypeId &&
      ratePlan
    ) {
      const pricingEngine = createPricingEngineFromState(state);
      const oldRemaining = pricingEngine.calculateStayPrice(
        oldRoomType,
        remainingRange,
        ratePlan,
        { roomQuantity: 1 }
      );
      const newRemaining = pricingEngine.calculateStayPrice(
        newRoomType,
        remainingRange,
        ratePlan,
        { roomQuantity: 1 }
      );
      priceDifference = newRemaining.baseTotal - oldRemaining.baseTotal;

      if (priceDifference !== 0 && folio) {
        const folioCharges = ensureStateArray(state, 'folioCharges');
        const nights = remainingRange.getNights();
        adjustmentCharge = {
          chargeId: nextEntityId(folioCharges, 'FC', 'chargeId', 3),
          folioId: folio.folioId,
          serviceId: null,
          chargeType: 'ROOM_DIFF',
          description: `Chênh lệch đổi phòng P.${oldRoom.roomNumber} (${oldRoomType.name}) -> P.${newRoom.roomNumber} (${newRoomType.name}) (${nights} đêm còn lại)`,
          quantity: 1,
          unitPrice: priceDifference,
          subTotal: priceDifference,
          chargedAt: nowStr,
        };
        folioCharges.push(adjustmentCharge);
        this._recalculateFolio(state, folio);
      }
    }

    const previousRoomStatus = oldRoom.status;
    oldRoom.status = RoomStatus.TRONG_BAN;
    oldRoom.updatedAt = nowStr;

    newRoom.status = RoomStatus.CO_KHACH;
    newRoom.updatedAt = nowStr;

    stay.roomId = newRoom.roomId;
    stay.roomChangeReason = cleanReason;

    const housekeepingLogs = ensureStateArray(state, 'housekeepingLogs');
    housekeepingLogs.push({
      logId: nextEntityId(housekeepingLogs, 'HK', 'logId', 3),
      roomId: oldRoom.roomId,
      previousStatus: previousRoomStatus,
      newStatus: RoomStatus.TRONG_BAN,
      staffName: 'Lễ tân quầy',
      note: `Đổi phòng từ P.${oldRoom.roomNumber} sang P.${newRoom.roomNumber} (${cleanReason})`,
      loggedAt: nowStr,
    });

    return {
      stay,
      oldRoom,
      newRoom,
      folio,
      remainingRange,
      priceDifference,
      adjustmentCharge,
    };
  }

  static isRoomAvailable(state, roomId, dateRange, excludeStayId) {
    return defaultStayService.isRoomAvailable(state, roomId, dateRange, excludeStayId);
  }
  static checkIn(state, bookingId, roomId, guestList, now, options) {
    return defaultStayService.checkIn(state, bookingId, roomId, guestList, now, options);
  }
  static changeRoom(state, stayId, newRoomId, reason, now) {
    return defaultStayService.changeRoom(state, stayId, newRoomId, reason, now);
  }
}

const defaultStayService = new StayService();

export const isRoomAvailable = (state, roomId, dateRange, excludeStayId) =>
  defaultStayService.isRoomAvailable(state, roomId, dateRange, excludeStayId);
export const checkIn = (state, bookingId, roomId, guestList, now, options) =>
  defaultStayService.checkIn(state, bookingId, roomId, guestList, now, options);
export const changeRoom = (state, stayId, newRoomId, reason, now) =>
  defaultStayService.changeRoom(state, stayId, newRoomId, reason, now);
