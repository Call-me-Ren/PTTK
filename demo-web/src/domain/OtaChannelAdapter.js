/**
 * OtaChannelAdapter.js — Mock Adapter triển khai giao diện IOtaChannelGateway (Pattern: GoF Adapter).
 * Tách biệt định dạng payload đặc thù của Booking.com / Agoda khỏi tầng Domain/Service.
 */

import { SourceChannel, PaymentType } from './SeedData.js';
import {
  DomainError,
  extractIsoDate,
  formatDateTime,
  toDateRange,
} from './DomainUtils.js';

const CHANNEL_ALIASES = Object.freeze({
  OTA_BOOKING_COM: SourceChannel.OTA_BOOKING_COM,
  BOOKING_COM: SourceChannel.OTA_BOOKING_COM,
  'BOOKING.COM': SourceChannel.OTA_BOOKING_COM,
  BOOKING: SourceChannel.OTA_BOOKING_COM,
  OTA_AGODA: SourceChannel.OTA_AGODA,
  AGODA: SourceChannel.OTA_AGODA,
});

export class OtaChannelAdapter {
  constructor() {
    /** @type {Array<Object>} */
    this.syncLogs = [];
  }

  /**
   * Chuẩn hóa tên kênh OTA về SourceChannel chuẩn.
   * @param {string} rawChannel
   * @returns {string}
   */
  normalizeChannel(rawChannel) {
    const key = String(rawChannel || SourceChannel.OTA_BOOKING_COM)
      .trim()
      .toUpperCase();
    const resolved = CHANNEL_ALIASES[key];
    if (!resolved) {
      throw new DomainError(
        'UNSUPPORTED_OTA_CHANNEL',
        `Kênh OTA "${rawChannel}" chưa được hỗ trợ.`,
        { field: 'channel' }
      );
    }
    return resolved;
  }

  /**
   * Giải mã và ánh xạ payload từ Booking.com / Agoda sang cấu trúc đặt phòng nội bộ.
   * Hỗ trợ linh hoạt roomTypeId hoặc roomTypeCode (VD: 'DLX', 'STD'),
   * ratePlanId hoặc ratePlanCode, và thông tin khách.
   * @param {Object} state
   * @param {Object} otaPayload
   */
  mapPayloadToBookingRequest(state, otaPayload) {
    if (!otaPayload || typeof otaPayload !== 'object') {
      throw new DomainError('INVALID_OTA_PAYLOAD', 'Payload nhận từ OTA không hợp lệ.');
    }

    const sourceChannel = this.normalizeChannel(
      otaPayload.sourceChannel ?? otaPayload.channel ?? otaPayload.otaChannel
    );

    const roomTypes = state?.roomTypes || [];
    const requestedTypeId = otaPayload.roomTypeId;
    const requestedTypeCode = otaPayload.roomTypeCode ?? otaPayload.roomCode;

    let roomType = null;
    if (requestedTypeId) {
      roomType = roomTypes.find((rt) => rt.roomTypeId === requestedTypeId) || null;
    } else if (requestedTypeCode) {
      const normalizedCode = String(requestedTypeCode).trim().toUpperCase();
      roomType =
        roomTypes.find(
          (rt) =>
            String(rt.code).toUpperCase() === normalizedCode ||
            String(rt.name).toUpperCase() === normalizedCode
        ) || null;
    }

    if (!roomType) {
      throw new DomainError(
        'ROOM_TYPE_NOT_FOUND',
        `Không tìm thấy hạng phòng tương ứng từ OTA (${requestedTypeId || requestedTypeCode || 'N/A'}).`,
        { field: 'roomTypeId' }
      );
    }

    const ratePlans = state?.ratePlans || [];
    let ratePlanId = otaPayload.ratePlanId;
    if (!ratePlanId && otaPayload.ratePlanCode) {
      const code = String(otaPayload.ratePlanCode).trim().toUpperCase();
      const matchedPlan = ratePlans.find((rp) => String(rp.code).toUpperCase() === code);
      ratePlanId = matchedPlan ? matchedPlan.ratePlanId : null;
    }
    if (!ratePlanId) {
      ratePlanId =
        otaPayload.isRefundable === false
          ? 'RP-NRF'
          : (ratePlans[0]?.ratePlanId ?? 'RP-STD');
    }

    const rawRange =
      otaPayload.dateRange ??
      otaPayload.period ?? {
        startDate: otaPayload.checkInDate ?? otaPayload.arrivalDate,
        endDate: otaPayload.checkOutDate ?? otaPayload.departureDate,
      };
    const dateRange = toDateRange(rawRange);

    const rawGuest = otaPayload.guestInfo ?? otaPayload.guest ?? {};
    const guestInfo = {
      guestId: rawGuest.guestId ?? otaPayload.guestId ?? null,
      fullName: rawGuest.fullName ?? otaPayload.guestName ?? '',
      phone: rawGuest.phone ?? otaPayload.guestPhone ?? '',
      email: rawGuest.email ?? otaPayload.guestEmail ?? '',
      idType: rawGuest.idType ?? otaPayload.idType ?? 'CCCD',
      idNumber: rawGuest.idNumber ?? otaPayload.idNumber ?? '',
      nationality: rawGuest.nationality ?? otaPayload.nationality ?? 'Việt Nam',
      guestType: rawGuest.guestType ?? otaPayload.guestType ?? 'KHACH_LE',
    };

    const roomQuantity = Number(otaPayload.roomQuantity ?? otaPayload.roomsCount ?? 1);
    const externalBookingId =
      otaPayload.externalBookingId ??
      otaPayload.otaBookingCode ??
      otaPayload.reservationId ??
      null;

    const depositPaid = otaPayload.depositPaid !== undefined ? Boolean(otaPayload.depositPaid) : true;
    const paymentType = otaPayload.paymentType ?? PaymentType.BANK_TRANSFER;

    return {
      sourceChannel,
      externalBookingId,
      roomTypeId: roomType.roomTypeId,
      ratePlanId,
      dateRange,
      roomQuantity,
      promoCode: otaPayload.promoCode ?? null,
      guestInfo,
      depositPaid,
      paymentType,
      specialRequests: otaPayload.specialRequests ?? otaPayload.note ?? null,
    };
  }

  /**
   * Ghi nhận đồng bộ quỹ phòng trống từ hệ thống khách sạn lên kênh OTA.
   * @param {Object} state
   * @param {string} roomTypeId
   * @param {DateRange | { startDate: string, endDate: string }} range
   * @param {number} availableCount
   * @param {string | Date} [now]
   * @returns {Object}
   */
  syncAvailability(state, roomTypeId, range, availableCount, now) {
    const dr = toDateRange(range);
    const logEntry = {
      direction: 'OUTBOUND_AVAILABILITY',
      channels: [SourceChannel.OTA_BOOKING_COM, SourceChannel.OTA_AGODA],
      roomTypeId,
      startDate: dr.startDate,
      endDate: dr.endDate,
      availableCount,
      syncedAt: now ? formatDateTime(now) : `${extractIsoDate()}T00:00:00`,
      status: 'SYNCED',
    };
    this.syncLogs.push(logEntry);
    if (state && Array.isArray(state.otaSyncLogs)) {
      state.otaSyncLogs.push(logEntry);
    }
    return logEntry;
  }

  /**
   * Ghi nhận sự kiện tiếp nhận hoặc từ chối đơn từ OTA (phục vụ kiểm tra đối soát).
   * @param {Object} state
   * @param {Object} details
   * @returns {Object}
   */
  recordInboundSync(state, details) {
    const entry = {
      direction: 'INBOUND_BOOKING',
      ...details,
    };
    this.syncLogs.push(entry);
    if (state && Array.isArray(state.otaSyncLogs)) {
      state.otaSyncLogs.push(entry);
    }
    return entry;
  }
}
