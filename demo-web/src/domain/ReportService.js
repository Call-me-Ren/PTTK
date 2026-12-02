/**
 * ReportService.js — Thống kê & Báo cáo công suất phòng (Occupancy Rate %),
 * doanh thu phòng & dịch vụ phát sinh, tỷ lệ hủy & No-show (UC-10).
 *
 * Tuân thủ khoảng ngày nửa mở DateRange [startDate, endDate) theo BR-01.
 * Chạy thuần ES Module trên cả Node.js và trình duyệt offline.
 */

import { DateRange } from './DateRange.js';
import {
  BookingStatus,
  PaymentStatus,
  PaymentType,
  RoomStatus,
} from './SeedData.js';

function round2(num) {
  return Math.round((Number(num) + Number.EPSILON) * 100) / 100;
}

function resolveRangeAndOptions(startDateOrRange, endDateOrOptions, maybeOptions) {
  if (startDateOrRange instanceof DateRange) {
    return {
      range: startDateOrRange,
      options: (endDateOrOptions && typeof endDateOrOptions === 'object' ? endDateOrOptions : {}) || {},
    };
  }
  if (
    startDateOrRange &&
    typeof startDateOrRange === 'object' &&
    !(startDateOrRange instanceof Date) &&
    startDateOrRange.startDate &&
    startDateOrRange.endDate
  ) {
    return {
      range: new DateRange(startDateOrRange.startDate, startDateOrRange.endDate),
      options: (endDateOrOptions && typeof endDateOrOptions === 'object' ? endDateOrOptions : {}) || {},
    };
  }
  return {
    range: new DateRange(startDateOrRange, endDateOrOptions),
    options: (maybeOptions && typeof maybeOptions === 'object' ? maybeOptions : {}) || {},
  };
}

function countOverlapNights(stay, reportRange) {
  const stayStart = DateRange.parseDate(stay.checkInDate);
  const stayEnd = DateRange.parseDate(stay.checkOutDate);
  if (stayStart >= stayEnd) return 0;

  const overlapStart = stayStart > reportRange.startDate ? stayStart : reportRange.startDate;
  const overlapEnd = stayEnd < reportRange.endDate ? stayEnd : reportRange.endDate;
  if (overlapStart >= overlapEnd) return 0;

  return DateRange.diffDays(overlapStart, overlapEnd);
}

function getRoomTypeActiveCount(state, roomType) {
  const physicalRooms = (state.rooms || []).filter(
    (r) => r.roomTypeId === roomType.roomTypeId
  );
  if (physicalRooms.length > 0) {
    return physicalRooms.filter((r) => r.status !== RoomStatus.BAO_TRI).length;
  }
  return Number(roomType.totalActiveRooms || 0);
}

function resolveStayRoomTypeId(state, stay, bookingsMap, roomsMap) {
  const room = roomsMap.get(stay.roomId);
  if (room && room.roomTypeId) return room.roomTypeId;
  const booking = bookingsMap.get(stay.bookingId);
  return booking ? booking.roomTypeId : null;
}

/**
 * Báo cáo tỷ lệ lấp đầy phòng (Occupancy Rate %) theo khoảng ngày [startDate, endDate)
 * và tùy chọn lọc theo roomTypeId.
 */
export function getOccupancyReport(state, startDateOrRange, endDateOrOptions, maybeOptions) {
  if (!state || typeof state !== 'object') {
    throw new Error('Trạng thái hệ thống (state) không hợp lệ.');
  }

  const { range, options } = resolveRangeAndOptions(
    startDateOrRange,
    endDateOrOptions,
    maybeOptions
  );
  const filterRoomTypeId = options.roomTypeId || null;

  const roomTypes = (state.roomTypes || []).filter((rt) =>
    filterRoomTypeId ? rt.roomTypeId === filterRoomTypeId : true
  );
  const bookingsMap = new Map((state.bookings || []).map((b) => [b.bookingId, b]));
  const roomsMap = new Map((state.rooms || []).map((r) => [r.roomId, r]));
  const stays = state.stays || [];
  const reportNights = range.getNights();

  const byRoomType = roomTypes.map((rt) => {
    const activeRooms = getRoomTypeActiveCount(state, rt);
    const availableRoomNights = activeRooms * reportNights;

    let occupiedRoomNights = 0;
    for (const stay of stays) {
      const rtId = resolveStayRoomTypeId(state, stay, bookingsMap, roomsMap);
      if (rtId !== rt.roomTypeId) continue;
      occupiedRoomNights += countOverlapNights(stay, range);
    }

    const occupancyRate =
      availableRoomNights > 0
        ? round2((occupiedRoomNights / availableRoomNights) * 100)
        : 0;

    return {
      roomTypeId: rt.roomTypeId,
      code: rt.code,
      name: rt.name,
      activeRooms,
      availableRoomNights,
      occupiedRoomNights,
      occupancyRate,
    };
  });

  const totalActiveRooms = byRoomType.reduce((s, item) => s + item.activeRooms, 0);
  const availableRoomNights = byRoomType.reduce(
    (s, item) => s + item.availableRoomNights,
    0
  );
  const occupiedRoomNights = byRoomType.reduce(
    (s, item) => s + item.occupiedRoomNights,
    0
  );
  const occupancyRate =
    availableRoomNights > 0
      ? round2((occupiedRoomNights / availableRoomNights) * 100)
      : 0;

  // Chuỗi công suất theo từng đêm để vẽ biểu đồ trên giao diện Báo cáo
  const dailyBreakdown = range.getNightDates().map((date) => {
    let dayOccupied = 0;
    for (const stay of stays) {
      const rtId = resolveStayRoomTypeId(state, stay, bookingsMap, roomsMap);
      if (filterRoomTypeId && rtId !== filterRoomTypeId) continue;
      const stayRange = new DateRange(stay.checkInDate, stay.checkOutDate);
      if (stayRange.includes(date)) {
        dayOccupied += 1;
      }
    }
    return {
      date,
      occupiedRooms: dayOccupied,
      availableRooms: totalActiveRooms,
      occupancyRate:
        totalActiveRooms > 0 ? round2((dayOccupied / totalActiveRooms) * 100) : 0,
    };
  });

  return {
    range: { startDate: range.startDate, endDate: range.endDate, nights: reportNights },
    roomTypeId: filterRoomTypeId,
    totalActiveRooms,
    availableRoomNights,
    occupiedRoomNights,
    occupancyRate,
    byRoomType,
    dailyBreakdown,
  };
}

/**
 * Báo cáo doanh thu phòng, doanh thu dịch vụ (phân nhóm danh mục) và thực thu theo phương thức.
 */
export function getRevenueReport(state, startDateOrRange, endDateOrOptions, maybeOptions) {
  if (!state || typeof state !== 'object') {
    throw new Error('Trạng thái hệ thống (state) không hợp lệ.');
  }

  const { range, options } = resolveRangeAndOptions(
    startDateOrRange,
    endDateOrOptions,
    maybeOptions
  );
  const filterRoomTypeId = options.roomTypeId || null;
  const filterChannel = options.sourceChannel || null;

  const roomTypes = (state.roomTypes || []).filter((rt) =>
    filterRoomTypeId ? rt.roomTypeId === filterRoomTypeId : true
  );
  const bookingsMap = new Map((state.bookings || []).map((b) => [b.bookingId, b]));
  const roomsMap = new Map((state.rooms || []).map((r) => [r.roomId, r]));
  const foliosByStay = new Map((state.folios || []).map((f) => [f.stayId, f]));
  const servicesMap = new Map((state.services || []).map((s) => [s.serviceId, s]));

  const matchingStays = (state.stays || []).filter((stay) => {
    const stayRange = new DateRange(stay.checkInDate, stay.checkOutDate);
    if (!stayRange.overlaps(range)) return false;

    const rtId = resolveStayRoomTypeId(state, stay, bookingsMap, roomsMap);
    if (filterRoomTypeId && rtId !== filterRoomTypeId) return false;

    const booking = bookingsMap.get(stay.bookingId);
    if (filterChannel && (!booking || booking.sourceChannel !== filterChannel)) {
      return false;
    }
    return true;
  });

  let grossRoomRevenue = 0;
  let discountAmount = 0;
  let serviceRevenue = 0;

  const byRoomTypeMap = new Map(
    roomTypes.map((rt) => [
      rt.roomTypeId,
      {
        roomTypeId: rt.roomTypeId,
        code: rt.code,
        name: rt.name,
        stayCount: 0,
        grossRoomRevenue: 0,
        discountAmount: 0,
        roomRevenue: 0,
        serviceRevenue: 0,
        totalRevenue: 0,
      },
    ])
  );

  const serviceByCategory = {};
  const matchingFolioIds = new Set();
  const matchingBookingIds = new Set();

  for (const stay of matchingStays) {
    if (stay.bookingId) matchingBookingIds.add(stay.bookingId);
    const folio = foliosByStay.get(stay.stayId);
    if (!folio) continue;

    matchingFolioIds.add(folio.folioId);
    const grossRoom = Number(folio.totalRoomCharge || 0);
    const discount = Number(folio.discountAmount || 0);
    const svcTotal = Number(folio.totalServiceCharge || 0);
    const netRoom = Math.max(0, grossRoom - discount);

    grossRoomRevenue += grossRoom;
    discountAmount += discount;
    serviceRevenue += svcTotal;

    const rtId = resolveStayRoomTypeId(state, stay, bookingsMap, roomsMap);
    const rtBucket = byRoomTypeMap.get(rtId);
    if (rtBucket) {
      rtBucket.stayCount += 1;
      rtBucket.grossRoomRevenue += grossRoom;
      rtBucket.discountAmount += discount;
      rtBucket.roomRevenue += netRoom;
      rtBucket.serviceRevenue += svcTotal;
      rtBucket.totalRevenue += netRoom + svcTotal;
    }
  }

  for (const charge of state.folioCharges || []) {
    if (!matchingFolioIds.has(charge.folioId)) continue;
    if (charge.chargeType === 'ROOM_CHARGE') continue;

    let categoryName = 'Dịch vụ khác';
    if (charge.chargeType === 'EARLY_CHECKIN' || charge.chargeType === 'LATE_CHECKOUT') {
      categoryName = 'Phụ thu Early/Late';
    } else if (charge.chargeType === 'DAMAGE_FEE') {
      categoryName = 'Bồi thường / Phí khác';
    } else if (charge.serviceId && servicesMap.has(charge.serviceId)) {
      categoryName = servicesMap.get(charge.serviceId).category || 'Dịch vụ khác';
    }

    serviceByCategory[categoryName] =
      (serviceByCategory[categoryName] || 0) + Number(charge.subTotal || 0);
  }

  const byPaymentMethod = {
    [PaymentType.CARD]: 0,
    [PaymentType.BANK_TRANSFER]: 0,
    [PaymentType.CASH]: 0,
  };
  let collectedRevenue = 0;

  for (const pay of state.payments || []) {
    if (pay.status !== PaymentStatus.SUCCEEDED) continue;
    const belongsToFolio = pay.folioId && matchingFolioIds.has(pay.folioId);
    const belongsToBooking = pay.bookingId && matchingBookingIds.has(pay.bookingId);
    if (!belongsToFolio && !belongsToBooking) continue;

    const amount = Number(pay.amount || 0);
    if (pay.paymentPurpose === 'REFUND') {
      collectedRevenue -= amount;
      continue;
    }

    collectedRevenue += amount;
    if (byPaymentMethod[pay.paymentType] !== undefined) {
      byPaymentMethod[pay.paymentType] += amount;
    }
  }

  const roomRevenue = Math.max(0, grossRoomRevenue - discountAmount);
  const totalRevenue = roomRevenue + serviceRevenue;

  return {
    range: { startDate: range.startDate, endDate: range.endDate, nights: range.getNights() },
    stayCount: matchingStays.length,
    grossRoomRevenue,
    discountAmount,
    roomRevenue,
    serviceRevenue,
    totalRevenue,
    collectedRevenue: Math.max(0, collectedRevenue),
    byPaymentMethod,
    serviceByCategory,
    byRoomType: Array.from(byRoomTypeMap.values()),
  };
}

/**
 * Thống kê tỷ lệ hủy phòng (DA_HUY) và No-show (KHONG_DEN) theo ngày nhận phòng dự kiến
 * nằm trong khoảng [startDate, endDate) (UC-10).
 */
export function getCancellationNoShowReport(
  state,
  startDateOrRange,
  endDateOrOptions,
  maybeOptions
) {
  if (!state || typeof state !== 'object') {
    throw new Error('Trạng thái hệ thống (state) không hợp lệ.');
  }

  const { range, options } = resolveRangeAndOptions(
    startDateOrRange,
    endDateOrOptions,
    maybeOptions
  );
  const filterRoomTypeId = options.roomTypeId || null;
  const filterChannel = options.sourceChannel || null;

  const matchingBookings = (state.bookings || []).filter((bk) => {
    if (!range.includes(bk.checkInDate)) return false;
    if (filterRoomTypeId && bk.roomTypeId !== filterRoomTypeId) return false;
    if (filterChannel && bk.sourceChannel !== filterChannel) return false;
    return true;
  });

  const totalBookings = matchingBookings.length;
  let cancelledCount = 0;
  let noShowCount = 0;
  let activeOrCompletedCount = 0;
  let holdCount = 0;
  let forfeitedNoShowDeposit = 0;

  for (const bk of matchingBookings) {
    if (bk.status === BookingStatus.DA_HUY) {
      cancelledCount += 1;
    } else if (bk.status === BookingStatus.KHONG_DEN) {
      noShowCount += 1;
      forfeitedNoShowDeposit += Number(bk.depositAmount || 0);
    } else if (bk.status === BookingStatus.TAM_GIU) {
      holdCount += 1;
    } else {
      activeOrCompletedCount += 1;
    }
  }

  const cancellationRate =
    totalBookings > 0 ? round2((cancelledCount / totalBookings) * 100) : 0;
  const noShowRate =
    totalBookings > 0 ? round2((noShowCount / totalBookings) * 100) : 0;
  const combinedLossRate =
    totalBookings > 0
      ? round2(((cancelledCount + noShowCount) / totalBookings) * 100)
      : 0;

  return {
    range: { startDate: range.startDate, endDate: range.endDate, nights: range.getNights() },
    totalBookings,
    activeOrCompletedCount,
    holdCount,
    cancelledCount,
    noShowCount,
    cancellationRate,
    noShowRate,
    combinedLossRate,
    forfeitedNoShowDeposit,
  };
}

/**
 * Tổng hợp báo cáo đầy đủ (Occupancy Rate + Doanh thu phòng/dịch vụ + Hủy/No-show).
 */
export function generateReport(state, startDateOrRange, endDateOrOptions, maybeOptions) {
  const occupancy = getOccupancyReport(
    state,
    startDateOrRange,
    endDateOrOptions,
    maybeOptions
  );
  const revenue = getRevenueReport(
    state,
    startDateOrRange,
    endDateOrOptions,
    maybeOptions
  );
  const bookingsStats = getCancellationNoShowReport(
    state,
    startDateOrRange,
    endDateOrOptions,
    maybeOptions
  );

  // Ghép dữ liệu theo hạng phòng
  const revMap = new Map(revenue.byRoomType.map((r) => [r.roomTypeId, r]));
  const byRoomType = occupancy.byRoomType.map((occ) => {
    const rev = revMap.get(occ.roomTypeId) || {
      stayCount: 0,
      roomRevenue: 0,
      serviceRevenue: 0,
      totalRevenue: 0,
    };
    return {
      ...occ,
      stayCount: rev.stayCount,
      roomRevenue: rev.roomRevenue,
      serviceRevenue: rev.serviceRevenue,
      totalRevenue: rev.totalRevenue,
    };
  });

  return {
    range: occupancy.range,
    occupancyRate: occupancy.occupancyRate,
    occupiedRoomNights: occupancy.occupiedRoomNights,
    availableRoomNights: occupancy.availableRoomNights,
    roomRevenue: revenue.roomRevenue,
    serviceRevenue: revenue.serviceRevenue,
    totalRevenue: revenue.totalRevenue,
    collectedRevenue: revenue.collectedRevenue,
    cancellationRate: bookingsStats.cancellationRate,
    noShowRate: bookingsStats.noShowRate,
    occupancy,
    revenue,
    bookingsStats,
    byRoomType,
  };
}

export class ReportService {
  static getOccupancyReport = getOccupancyReport;
  static getRevenueReport = getRevenueReport;
  static getCancellationNoShowReport = getCancellationNoShowReport;
  static generateReport = generateReport;

  getOccupancyReport(state, startDateOrRange, endDateOrOptions, maybeOptions) {
    return getOccupancyReport(state, startDateOrRange, endDateOrOptions, maybeOptions);
  }

  getRevenueReport(state, startDateOrRange, endDateOrOptions, maybeOptions) {
    return getRevenueReport(state, startDateOrRange, endDateOrOptions, maybeOptions);
  }

  getCancellationNoShowReport(state, startDateOrRange, endDateOrOptions, maybeOptions) {
    return getCancellationNoShowReport(
      state,
      startDateOrRange,
      endDateOrOptions,
      maybeOptions
    );
  }

  generateReport(state, startDateOrRange, endDateOrOptions, maybeOptions) {
    return generateReport(state, startDateOrRange, endDateOrOptions, maybeOptions);
  }
}
