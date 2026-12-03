/**
 * screen4.js — Màn hình 4: Nhận phòng (Check-in), Đổi phòng & Thông báo Lưu trú (TASK-45).
 * Cụm 2: Lễ tân & Lưu trú — Phụ trách: Nguyễn Trí Cường (UC-03, UC-04; BR-06, BR-10, BR-11).
 */

import { BookingStatus, RoomStatus } from '../../domain/SeedData.js';
import { DateRange } from '../../domain/DateRange.js';
import { StayService } from '../../domain/StayService.js';
import { ComplianceService } from '../../domain/ComplianceService.js';
import {
  createPricingEngineFromState,
  extractIsoDate,
  parseDateTimeParts,
} from '../../domain/DomainUtils.js';
import {
  BOOKING_STATUS_META,
  ROOM_STATUS_META,
  SOURCE_CHANNEL_META,
  applyDomainError,
  clearErrorBanner,
  clearFieldErrors,
  escapeHtml,
  formatCurrency,
  formatDate,
  formatDateTime,
  renderBadge,
  renderErrorBanner,
  showToast,
} from '../UiUtils.js';

export const meta = {
  id: 'screen-4',
  numberLabel: '04',
  moduleName: 'screen4.js',
  navTitle: 'Nhận phòng, Đổi phòng & Lưu trú',
  subtitle:
    'Gán phòng vật lý TRONG_SACH khi Check-in, đổi phòng kèm chênh lệch giá & khai báo lưu trú Công an (23:00 / 08:00)',
  cluster: 'Cụm 2: Lễ tân & Lưu trú',
  owner: 'Nguyễn Trí Cường',
  useCases: ['UC-03', 'UC-04'],
  rules: ['BR-06', 'BR-10', 'BR-11'],
  description:
    'Thực hiện Check-in từ Booking DA_XAC_NHAN sang Stay (tính phụ thu Early Check-in nếu trước 14:00), đổi phòng giữa các phòng TRONG_SACH và gửi Thông báo lưu trú tới Cổng Công an qua PoliceResidenceAdapter đúng hạn 23:00 / 08:00.',
};

const uiState = {
  activeTab: 'checkin', // 'checkin' | 'stay-ops'
  lastAppliedRouteKey: '',
  checkIn: {
    bookingId: '',
    roomId: '',
    unlockNonCleanForTest: false,
    guest: {
      guestId: '',
      fullName: '',
      idType: 'CCCD',
      idNumber: '',
      nationality: 'Việt Nam',
      phone: '',
    },
    lastResult: null,
  },
  changeRoom: {
    stayId: '',
    newRoomId: '',
    reason: '',
    unlockNonCleanForTest: false,
    lastResult: null,
  },
  compliance: {
    simulateFailure: false,
    lastResult: null,
  },
};

function isStayActive(stay) {
  if (!stay) return false;
  if (stay.checkOutTime !== null && stay.checkOutTime !== undefined) return false;
  if (stay.status !== undefined && stay.status !== null) return stay.status === 'DANG_O';
  return true;
}

function getConfirmedBookings(state) {
  return (state?.bookings || []).filter((b) => b.status === BookingStatus.DA_XAC_NHAN);
}

function getActiveStays(state) {
  return (state?.stays || []).filter(isStayActive);
}

function syncGuestFromBooking(state, bookingId) {
  const booking = (state?.bookings || []).find((b) => b.bookingId === bookingId);
  if (!booking) {
    uiState.checkIn.guest = {
      guestId: '',
      fullName: '',
      idType: 'CCCD',
      idNumber: '',
      nationality: 'Việt Nam',
      phone: '',
    };
    return;
  }
  const guest = (state?.guests || []).find((g) => g.guestId === booking.guestId);
  uiState.checkIn.guest = {
    guestId: guest?.guestId || '',
    fullName: guest?.fullName || '',
    idType: guest?.idType || 'CCCD',
    idNumber: guest?.idNumber || '',
    nationality: guest?.nationality || 'Việt Nam',
    phone: guest?.phone || '',
  };
}

function pickDefaultCleanRoom(state, roomTypeId, checkInDate, checkOutDate) {
  const range = new DateRange(checkInDate, checkOutDate);
  const candidate = (state?.rooms || []).find(
    (r) =>
      r.roomTypeId === roomTypeId &&
      r.status === RoomStatus.TRONG_SACH &&
      StayService.isRoomAvailable(state, r.roomId, range)
  );
  return candidate ? candidate.roomId : '';
}

function syncUiSelections(state, routeParams = {}) {
  const confirmed = getConfirmedBookings(state);
  const activeStays = getActiveStays(state);

  const routeKey = JSON.stringify({
    tab: routeParams.tab || '',
    bookingId: routeParams.bookingId || '',
    stayId: routeParams.stayId || '',
  });
  if (routeKey !== uiState.lastAppliedRouteKey) {
    uiState.lastAppliedRouteKey = routeKey;
    if (routeParams.tab === 'stay-ops' || routeParams.tab === 'change-room' || routeParams.tab === 'residence') {
      uiState.activeTab = 'stay-ops';
    } else if (routeParams.tab === 'checkin' || routeParams.bookingId) {
      uiState.activeTab = 'checkin';
    } else if (routeParams.stayId && !routeParams.bookingId) {
      uiState.activeTab = 'stay-ops';
    }
  }

  // Sync Check-in booking selection
  if (routeParams.bookingId && confirmed.some((b) => b.bookingId === routeParams.bookingId)) {
    if (uiState.checkIn.bookingId !== routeParams.bookingId) {
      uiState.checkIn.bookingId = routeParams.bookingId;
      syncGuestFromBooking(state, routeParams.bookingId);
      const bk = confirmed.find((b) => b.bookingId === routeParams.bookingId);
      uiState.checkIn.roomId = bk
        ? pickDefaultCleanRoom(state, bk.roomTypeId, bk.checkInDate, bk.checkOutDate)
        : '';
    }
  } else if (!confirmed.some((b) => b.bookingId === uiState.checkIn.bookingId)) {
    uiState.checkIn.bookingId = confirmed[0]?.bookingId || '';
    syncGuestFromBooking(state, uiState.checkIn.bookingId);
    const bk = confirmed[0];
    uiState.checkIn.roomId = bk
      ? pickDefaultCleanRoom(state, bk.roomTypeId, bk.checkInDate, bk.checkOutDate)
      : '';
  }

  // Ensure selected check-in room still exists
  if (
    uiState.checkIn.roomId &&
    !(state?.rooms || []).some((r) => r.roomId === uiState.checkIn.roomId)
  ) {
    uiState.checkIn.roomId = '';
  }

  // Sync Stay selection for Change Room
  if (routeParams.stayId && activeStays.some((s) => s.stayId === routeParams.stayId)) {
    uiState.changeRoom.stayId = routeParams.stayId;
  } else if (!activeStays.some((s) => s.stayId === uiState.changeRoom.stayId)) {
    uiState.changeRoom.stayId = activeStays[0]?.stayId || '';
  }

  if (
    uiState.changeRoom.newRoomId &&
    !(state?.rooms || []).some((r) => r.roomId === uiState.changeRoom.newRoomId)
  ) {
    uiState.changeRoom.newRoomId = '';
  }
}

function computeEarlyCheckInPreview(state, booking, nowIso) {
  if (!booking) return null;
  const roomType = (state?.roomTypes || []).find((rt) => rt.roomTypeId === booking.roomTypeId);
  const ratePlan = (state?.ratePlans || []).find((rp) => rp.ratePlanId === booking.ratePlanId);
  const pricingEngine = createPricingEngineFromState(state);
  const bookingRange = new DateRange(booking.checkInDate, booking.checkOutDate);

  let firstNightPrice = roomType ? roomType.basePrice : 0;
  if (roomType && ratePlan) {
    const stayPrice = pricingEngine.calculateStayPrice(roomType, bookingRange, ratePlan, {
      roomQuantity: 1,
    });
    firstNightPrice = stayPrice.nightlyBreakdown[0]?.nightlyPrice ?? roomType.basePrice;
  }

  const nowDate = extractIsoDate(nowIso);
  const { hour, minute } = parseDateTimeParts(nowIso);
  let surcharge = {
    surchargeRate: 0,
    amount: 0,
    tierLabel: 'Đúng giờ chuẩn (từ 14:00)',
  };

  if (nowDate <= booking.checkInDate && hour * 60 + minute < 14 * 60) {
    surcharge = pricingEngine.calculateEarlyCheckInSurcharge(nowIso, firstNightPrice);
  }

  return {
    ...surcharge,
    firstNightPrice,
    deadline: ComplianceService.calculateDeadline(nowIso),
  };
}

function computeChangeRoomDiffPreview(state, stay, newRoomId, nowIso) {
  if (!stay || !newRoomId) return null;
  const oldRoom = (state?.rooms || []).find((r) => r.roomId === stay.roomId);
  const newRoom = (state?.rooms || []).find((r) => r.roomId === newRoomId);
  if (!oldRoom || !newRoom) return null;

  const nowDate = extractIsoDate(nowIso);
  const effectiveStart = nowDate > stay.checkInDate ? nowDate : stay.checkInDate;
  if (effectiveStart >= stay.checkOutDate) {
    return {
      noRemainingNights: true,
      nights: 0,
      priceDifference: 0,
    };
  }

  const remainingRange = new DateRange(effectiveStart, stay.checkOutDate);
  const nights = remainingRange.getNights();
  const oldRoomType = (state?.roomTypes || []).find((rt) => rt.roomTypeId === oldRoom.roomTypeId);
  const newRoomType = (state?.roomTypes || []).find((rt) => rt.roomTypeId === newRoom.roomTypeId);
  const booking = (state?.bookings || []).find((b) => b.bookingId === stay.bookingId);
  const ratePlan = (state?.ratePlans || []).find(
    (rp) => rp.ratePlanId === (booking?.ratePlanId || 'RP-STD')
  );

  if (!oldRoomType || !newRoomType || oldRoomType.roomTypeId === newRoomType.roomTypeId || !ratePlan) {
    return {
      noRemainingNights: false,
      sameType: true,
      oldRoom,
      newRoom,
      oldRoomType,
      newRoomType,
      nights,
      priceDifference: 0,
    };
  }

  const pricingEngine = createPricingEngineFromState(state);
  const oldRemaining = pricingEngine.calculateStayPrice(oldRoomType, remainingRange, ratePlan, {
    roomQuantity: 1,
  });
  const newRemaining = pricingEngine.calculateStayPrice(newRoomType, remainingRange, ratePlan, {
    roomQuantity: 1,
  });

  return {
    noRemainingNights: false,
    sameType: false,
    oldRoom,
    newRoom,
    oldRoomType,
    newRoomType,
    nights,
    oldTotal: oldRemaining.baseTotal,
    newTotal: newRemaining.baseTotal,
    priceDifference: newRemaining.baseTotal - oldRemaining.baseTotal,
  };
}

function toEpochMs(isoDateTime) {
  const p = parseDateTimeParts(isoDateTime);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
}

function formatDurationMinutes(totalMins) {
  const abs = Math.max(0, Math.abs(Math.round(totalMins)));
  const days = Math.floor(abs / 1440);
  const hours = Math.floor((abs % 1440) / 60);
  const mins = abs % 60;
  const parts = [];
  if (days > 0) parts.push(`${days} ngày`);
  if (hours > 0 || days > 0) parts.push(`${hours} giờ`);
  parts.push(`${mins} phút`);
  return parts.join(' ');
}

function computeCountdownInfo(stay, nowIso) {
  const deadline = stay.declarationDeadline || ComplianceService.calculateDeadline(stay.checkInTime);
  if (stay.residenceDeclared && stay.declarationAckCode) {
    return {
      deadline,
      isDeclared: true,
      isOverdue: false,
      badgeClass: 'badge-success',
      statusLabel: 'Đã khai báo',
      countdownText: `Mã: ${stay.declarationAckCode}`,
    };
  }

  const diffMins = Math.floor((toEpochMs(deadline) - toEpochMs(nowIso)) / 60000);
  if (diffMins < 0) {
    return {
      deadline,
      isDeclared: false,
      isOverdue: true,
      badgeClass: 'badge-danger',
      statusLabel: 'Quá hạn BR-10',
      countdownText: `Quá hạn ${formatDurationMinutes(diffMins)}`,
    };
  }

  const isUrgent = diffMins <= 120;
  return {
    deadline,
    isDeclared: false,
    isOverdue: false,
    badgeClass: isUrgent ? 'badge-warning' : 'badge-primary',
    statusLabel: isUrgent ? 'Sắp đến hạn' : 'Trong hạn',
    countdownText: `Còn ${formatDurationMinutes(diffMins)}`,
  };
}

function renderCheckInTab(state, ctx) {
  const confirmedBookings = getConfirmedBookings(state);
  const selectedBooking =
    confirmedBookings.find((b) => b.bookingId === uiState.checkIn.bookingId) || null;
  const nowIso = ctx.getNow();
  const roomTypeMap = new Map((state?.roomTypes || []).map((rt) => [rt.roomTypeId, rt]));
  const guestMap = new Map((state?.guests || []).map((g) => [g.guestId, g]));

  const bookingOptions = confirmedBookings
    .map((b) => {
      const g = guestMap.get(b.guestId);
      const rt = roomTypeMap.get(b.roomTypeId);
      const selected = b.bookingId === uiState.checkIn.bookingId ? 'selected' : '';
      return `<option value="${escapeHtml(b.bookingId)}" ${selected}>${escapeHtml(
        `${b.bookingCode} — ${g?.fullName || 'Khách'} (${rt?.name || b.roomTypeId}, ${formatDate(
          b.checkInDate
        )} → ${formatDate(b.checkOutDate)})`
      )}</option>`;
    })
    .join('');

  if (!selectedBooking) {
    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Nhận phòng (Check-in) từ Booking Đã xác nhận</h3>
            <p class="card-subtitle">Chỉ các đơn ở trạng thái DA_XAC_NHAN mới đủ điều kiện gán phòng vật lý.</p>
          </div>
        </div>
        <div class="card-body">
          <div class="info-banner">
            <div class="error-banner-body">
              <div class="error-banner-content">
                <div class="error-banner-title">Chưa có Booking nào ở trạng thái Đã xác nhận (DA_XAC_NHAN)</div>
                <p class="error-banner-message">Bạn có thể tạo đơn đặt phòng mới tại Màn hình 1 hoặc khôi phục dữ liệu mẫu để thực hiện Check-in.</p>
              </div>
            </div>
          </div>
          <button type="button" class="btn btn-primary" data-action="goto-screen1">Đi tới Màn hình 1 (Đặt phòng)</button>
        </div>
      </div>
    `;
  }

  const bookedRoomType = roomTypeMap.get(selectedBooking.roomTypeId);
  const bookingRange = new DateRange(selectedBooking.checkInDate, selectedBooking.checkOutDate);
  const nights = bookingRange.getNights();
  const channelMeta = SOURCE_CHANNEL_META[selectedBooking.sourceChannel];
  const earlyPreview = computeEarlyCheckInPreview(state, selectedBooking, nowIso);

  const roomsOfBookedType = (state?.rooms || []).filter(
    (r) => r.roomTypeId === selectedBooking.roomTypeId
  );
  const otherRooms = (state?.rooms || []).filter(
    (r) => r.roomTypeId !== selectedBooking.roomTypeId
  );

  const renderRoomChip = (room, isSameType) => {
    const statusMeta = ROOM_STATUS_META[room.status] || {
      label: room.status,
      badgeClass: 'badge-neutral',
    };
    const isClean = room.status === RoomStatus.TRONG_SACH;
    const isFree = isClean ? StayService.isRoomAvailable(state, room.roomId, bookingRange) : false;
    const selectable = (isSameType && isClean && isFree) || uiState.checkIn.unlockNonCleanForTest;
    const isSelected = uiState.checkIn.roomId === room.roomId;
    const rt = roomTypeMap.get(room.roomTypeId);

    let note = statusMeta.label;
    if (!isSameType) note = `${rt?.code || ''} • Khác hạng`;
    else if (isClean && !isFree) note = 'Trùng lịch Stay';

    return `
      <button
        type="button"
        class="room-chip ${isSelected ? 'is-selected' : ''} ${!selectable ? 'is-disabled' : ''}"
        data-action="select-checkin-room"
        data-room-id="${escapeHtml(room.roomId)}"
        ${selectable ? '' : 'disabled aria-disabled="true"'}
      >
        <div class="room-chip-top">
          <span class="room-chip-num">P.${escapeHtml(room.roomNumber)}</span>
          ${renderBadge(statusMeta)}
        </div>
        <div class="room-chip-sub">Tầng ${escapeHtml(room.floor)} • ${escapeHtml(note)}</div>
      </button>
    `;
  };

  const roomSelectOptions = [
    '<option value="">-- Chọn phòng vật lý --</option>',
    ...roomsOfBookedType.map((room) => {
      const statusMeta = ROOM_STATUS_META[room.status];
      const isClean = room.status === RoomStatus.TRONG_SACH;
      const isFree = isClean ? StayService.isRoomAvailable(state, room.roomId, bookingRange) : false;
      const selectable = (isClean && isFree) || uiState.checkIn.unlockNonCleanForTest;
      const selected = uiState.checkIn.roomId === room.roomId ? 'selected' : '';
      return `<option value="${escapeHtml(room.roomId)}" ${selected} ${
        selectable ? '' : 'disabled'
      }>P.${escapeHtml(room.roomNumber)} (${escapeHtml(statusMeta?.label || room.status)}${
        isClean && !isFree ? ' - Trùng lịch' : ''
      })</option>`;
    }),
  ].join('');

  return `
    <div id="checkin-error-banner" hidden></div>

    ${
      uiState.checkIn.lastResult
        ? `
      <div class="success-banner" role="status">
        <div class="error-banner-body">
          <div class="error-banner-content">
            <div class="error-banner-header">
              <span class="error-banner-title">Nhận phòng (Check-in) thành công!</span>
              <span class="badge badge-success">${escapeHtml(uiState.checkIn.lastResult.stay.stayId)}</span>
              <span class="badge badge-primary">${escapeHtml(uiState.checkIn.lastResult.folio.folioId)}</span>
            </div>
            <p class="error-banner-message">
              Đã gán <strong>P.${escapeHtml(uiState.checkIn.lastResult.room.roomNumber)}</strong> cho đơn
              <strong>${escapeHtml(uiState.checkIn.lastResult.booking.bookingCode)}</strong>.
              Hạn khai báo lưu trú Công an (BR-10): <strong>${escapeHtml(
                formatDateTime(uiState.checkIn.lastResult.stay.declarationDeadline)
              )}</strong>.
            </p>
            <div class="flex-gap-8 mt-12">
              <button type="button" class="btn btn-sm btn-primary" data-action="goto-tab-stay-ops" data-stay-id="${escapeHtml(
                uiState.checkIn.lastResult.stay.stayId
              )}">Khai báo Lưu trú ngay</button>
              <button type="button" class="btn btn-sm btn-outline" data-action="goto-screen5" data-stay-id="${escapeHtml(
                uiState.checkIn.lastResult.stay.stayId
              )}">Mở Folio (Màn hình 5)</button>
            </div>
          </div>
        </div>
      </div>
    `
        : ''
    }

    <form id="checkin-form" novalidate>
      <div class="grid-2">
        <!-- Cột trái: Chọn Booking & Phòng vật lý -->
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">1. Chọn Booking &amp; Gán phòng vật lý</h3>
              <p class="card-subtitle">Chỉ phòng TRONG_SACH và không trùng lịch mới được Check-in (BR-11).</p>
            </div>
            ${renderBadge(BOOKING_STATUS_META[selectedBooking.status])}
          </div>
          <div class="card-body">
            <div class="form-group">
              <label class="form-label" for="checkin-booking-select">
                Đơn đặt phòng Đã xác nhận <span class="required-mark">*</span>
              </label>
              <select id="checkin-booking-select" name="bookingId" data-field="bookingId" class="form-select">
                ${bookingOptions}
              </select>
              <div class="field-error" data-field-error="bookingId"></div>
            </div>

            <div class="summary-box mb-16">
              <div class="summary-row">
                <span class="text-secondary">Mã đơn / Kênh nguồn</span>
                <strong><span class="mono">${escapeHtml(selectedBooking.bookingCode)}</span> • ${escapeHtml(
    channelMeta?.label || selectedBooking.sourceChannel
  )}</strong>
              </div>
              <div class="summary-row">
                <span class="text-secondary">Hạng phòng đặt</span>
                <strong>${escapeHtml(bookedRoomType?.name || selectedBooking.roomTypeId)} (${escapeHtml(
    selectedBooking.roomQuantity
  )} phòng)</strong>
              </div>
              <div class="summary-row">
                <span class="text-secondary">Khoảng ngày [a, b)</span>
                <strong>${escapeHtml(formatDate(selectedBooking.checkInDate))} → ${escapeHtml(
    formatDate(selectedBooking.checkOutDate)
  )} (${nights} đêm)</strong>
              </div>
              <div class="summary-row">
                <span class="text-secondary">Tổng tiền phòng / Giảm giá</span>
                <span><strong>${escapeHtml(formatCurrency(selectedBooking.totalRoomCharge))}</strong> / -${escapeHtml(
    formatCurrency(selectedBooking.discountAmount)
  )}</span>
              </div>
              <div class="summary-row">
                <span class="text-secondary">Tiền cọc đã đóng</span>
                <strong style="color: var(--color-success);">${escapeHtml(
                  formatCurrency(selectedBooking.depositAmount)
                )}</strong>
              </div>
            </div>

            <div class="form-group">
              <div class="flex-between">
                <label class="form-label" for="checkin-room-select">
                  Chọn phòng vật lý (${escapeHtml(bookedRoomType?.name || '')}) <span class="required-mark">*</span>
                </label>
                <label style="font-size: 12px; display: inline-flex; align-items: center; gap: 5px; cursor: pointer; color: var(--text-secondary);">
                  <input type="checkbox" id="chk-unlock-checkin-test" ${
                    uiState.checkIn.unlockNonCleanForTest ? 'checked' : ''
                  } />
                  Mở khóa phòng bẩn/bảo trì (test lỗi BR-11)
                </label>
              </div>
              <select id="checkin-room-select" name="roomId" data-field="roomId" class="form-select mb-12">
                ${roomSelectOptions}
              </select>
              <div class="room-picker-grid">
                ${roomsOfBookedType.map((r) => renderRoomChip(r, true)).join('')}
              </div>
              <div class="field-error" data-field-error="roomId"></div>
              <p class="form-hint mt-12">
                Các phòng <strong>TRONG_BAN</strong>, <strong>DANG_DON</strong>, <strong>BAO_TRI</strong>, <strong>CO_KHACH</strong> bị khóa mặc định theo BR-11.
              </p>
            </div>

            ${
              otherRooms.length > 0
                ? `
              <details class="mt-12" style="font-size: 12.5px; color: var(--text-secondary);">
                <summary style="cursor: pointer; font-weight: 600;">Xem thêm các phòng thuộc hạng khác (${otherRooms.length} phòng)</summary>
                <div class="room-picker-grid mt-12">
                  ${otherRooms.map((r) => renderRoomChip(r, false)).join('')}
                </div>
              </details>
            `
                : ''
            }
          </div>
        </div>

        <!-- Cột phải: Thông tin khách lưu trú & Phụ thu Early Check-in BR-06 -->
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">2. Hồ sơ Khách lưu trú &amp; Phụ thu BR-06</h3>
              <p class="card-subtitle">Thông tin CCCD/Passport dùng cho cả Check-in và Khai báo Lưu trú Công an.</p>
            </div>
          </div>
          <div class="card-body">
            <div class="form-grid">
              <div class="form-group is-full">
                <label class="form-label" for="guest-fullName">
                  Họ và tên khách lưu trú <span class="required-mark">*</span>
                </label>
                <input
                  type="text"
                  id="guest-fullName"
                  name="fullName"
                  data-field="fullName"
                  class="form-control"
                  value="${escapeHtml(uiState.checkIn.guest.fullName)}"
                  placeholder="Ví dụ: Phạm Minh Thư"
                />
                <div class="field-error" data-field-error="fullName"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="guest-idType">
                  Loại giấy tờ <span class="required-mark">*</span>
                </label>
                <select id="guest-idType" name="idType" data-field="idType" class="form-select">
                  <option value="CCCD" ${uiState.checkIn.guest.idType === 'CCCD' ? 'selected' : ''}>CCCD (12 số)</option>
                  <option value="PASSPORT" ${uiState.checkIn.guest.idType === 'PASSPORT' ? 'selected' : ''}>Passport (Hộ chiếu)</option>
                  <option value="CMND" ${uiState.checkIn.guest.idType === 'CMND' ? 'selected' : ''}>CMND (9 hoặc 12 số)</option>
                </select>
                <div class="field-error" data-field-error="idType"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="guest-idNumber">
                  Số CCCD / Passport <span class="required-mark">*</span>
                </label>
                <input
                  type="text"
                  id="guest-idNumber"
                  name="idNumber"
                  data-field="idNumber"
                  class="form-control mono"
                  value="${escapeHtml(uiState.checkIn.guest.idNumber)}"
                  placeholder="079302098765"
                />
                <div class="field-error" data-field-error="idNumber"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="guest-nationality">
                  Quốc tịch <span class="required-mark">*</span>
                </label>
                <input
                  type="text"
                  id="guest-nationality"
                  name="nationality"
                  data-field="nationality"
                  class="form-control"
                  value="${escapeHtml(uiState.checkIn.guest.nationality)}"
                  placeholder="Việt Nam"
                />
                <div class="field-error" data-field-error="nationality"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="guest-phone">
                  Số điện thoại liên hệ
                </label>
                <input
                  type="text"
                  id="guest-phone"
                  name="phone"
                  data-field="phone"
                  class="form-control mono"
                  value="${escapeHtml(uiState.checkIn.guest.phone)}"
                  placeholder="0938112233"
                />
                <div class="field-error" data-field-error="phone"></div>
              </div>
            </div>

            <div class="summary-box mt-16" id="early-checkin-preview-box">
              <div class="summary-row">
                <span class="text-secondary">Giờ nhận phòng mô phỏng</span>
                <strong class="mono">${escapeHtml(formatDateTime(nowIso))}</strong>
              </div>
              <div class="summary-row">
                <span class="text-secondary">Chính sách Early Check-in (BR-06)</span>
                <strong>${escapeHtml(earlyPreview?.tierLabel || '—')}</strong>
              </div>
              <div class="summary-row">
                <span class="text-secondary">Phụ thu dự kiến (ghi vào Folio)</span>
                <strong style="color: ${
                  earlyPreview?.amount > 0 ? 'var(--color-warning)' : 'var(--color-success)'
                };">
                  ${escapeHtml(formatCurrency(earlyPreview?.amount || 0))}
                  ${earlyPreview?.surchargeRate > 0 ? `(${Math.round(earlyPreview.surchargeRate * 100)}%)` : ''}
                </strong>
              </div>
              <div class="summary-row">
                <span class="text-secondary">Hạn khai báo Công an dự kiến (BR-10)</span>
                <strong class="mono">${escapeHtml(formatDateTime(earlyPreview?.deadline))}</strong>
              </div>
            </div>
          </div>
          <div class="card-footer">
            <button type="submit" class="btn btn-primary btn-lg">
              Xác nhận Nhận phòng (Check-in)
            </button>
          </div>
        </div>
      </div>
    </form>
  `;
}

function renderStayOpsTab(state, ctx) {
  const activeStays = getActiveStays(state);
  const nowIso = ctx.getNow();
  const roomMap = new Map((state?.rooms || []).map((r) => [r.roomId, r]));
  const roomTypeMap = new Map((state?.roomTypes || []).map((rt) => [rt.roomTypeId, rt]));
  const bookingMap = new Map((state?.bookings || []).map((b) => [b.bookingId, b]));
  const guestMap = new Map((state?.guests || []).map((g) => [g.guestId, g]));

  const selectedStay =
    activeStays.find((s) => s.stayId === uiState.changeRoom.stayId) || activeStays[0] || null;
  const currentRoom = selectedStay ? roomMap.get(selectedStay.roomId) : null;
  const currentRoomType = currentRoom ? roomTypeMap.get(currentRoom.roomTypeId) : null;

  const stayOptions = activeStays
    .map((s) => {
      const rm = roomMap.get(s.roomId);
      const bk = bookingMap.get(s.bookingId);
      const g = bk ? guestMap.get(bk.guestId) : null;
      const selected = s.stayId === uiState.changeRoom.stayId ? 'selected' : '';
      return `<option value="${escapeHtml(s.stayId)}" ${selected}>${escapeHtml(
        `${s.stayId} — P.${rm?.roomNumber || '?'} (${g?.fullName || 'Khách'}, ${formatDate(
          s.checkInDate
        )} → ${formatDate(s.checkOutDate)})`
      )}</option>`;
    })
    .join('');

  const candidateRooms = (state?.rooms || []).filter((r) => r.roomId !== selectedStay?.roomId);
  const newRoomOptions = [
    '<option value="">-- Chọn phòng mới (TRONG_SACH) --</option>',
    ...candidateRooms.map((r) => {
      const rt = roomTypeMap.get(r.roomTypeId);
      const stMeta = ROOM_STATUS_META[r.status];
      const isClean = r.status === RoomStatus.TRONG_SACH;
      let isAvail = false;
      if (isClean && selectedStay) {
        const nowDate = extractIsoDate(nowIso);
        const effStart = nowDate > selectedStay.checkInDate ? nowDate : selectedStay.checkInDate;
        if (effStart < selectedStay.checkOutDate) {
          isAvail = StayService.isRoomAvailable(
            state,
            r.roomId,
            new DateRange(effStart, selectedStay.checkOutDate),
            selectedStay.stayId
          );
        }
      }
      const selectable = (isClean && isAvail) || uiState.changeRoom.unlockNonCleanForTest;
      const selected = uiState.changeRoom.newRoomId === r.roomId ? 'selected' : '';
      return `<option value="${escapeHtml(r.roomId)}" ${selected} ${
        selectable ? '' : 'disabled'
      }>P.${escapeHtml(r.roomNumber)} — ${escapeHtml(rt?.name || '')} (${escapeHtml(
        stMeta?.label || r.status
      )}${isClean && !isAvail && selectedStay ? ' - Không khả dụng' : ''})</option>`;
    }),
  ].join('');

  const diffPreview = computeChangeRoomDiffPreview(
    state,
    selectedStay,
    uiState.changeRoom.newRoomId,
    nowIso
  );

  // Build rows for Residence Declaration table
  const stayRowsHtml = activeStays
    .map((stay) => {
      const room = roomMap.get(stay.roomId);
      const booking = bookingMap.get(stay.bookingId);
      const stayGuestLinks = (state?.stayGuests || []).filter((sg) => sg.stayId === stay.stayId);
      const stayGuests = stayGuestLinks.map((sg) => guestMap.get(sg.guestId)).filter(Boolean);
      const primaryGuest =
        stayGuests[0] || (booking ? guestMap.get(booking.guestId) : null) || null;
      const countdown = computeCountdownInfo(stay, nowIso);
      const ruleExplain =
        parseDateTimeParts(stay.checkInTime).hour < 23
          ? 'Check-in < 23:00 → 23:00 cùng ngày'
          : 'Check-in ≥ 23:00 → 08:00 sáng hôm sau';

      return `
        <tr>
          <td>
            <div class="mono"><strong>${escapeHtml(stay.stayId)}</strong></div>
            <div class="text-secondary" style="font-size: 12px;">P.${escapeHtml(
              room?.roomNumber || '?'
            )} (${escapeHtml(booking?.bookingCode || '')})</div>
          </td>
          <td>
            <div><strong>${escapeHtml(primaryGuest?.fullName || 'Chưa có khách')}</strong></div>
            <div class="text-secondary mono" style="font-size: 12px;">
              ${escapeHtml(primaryGuest?.idType || 'CCCD')}: ${escapeHtml(
        primaryGuest?.idNumber || 'Thiếu'
      )} • ${escapeHtml(primaryGuest?.nationality || '—')}
            </div>
          </td>
          <td class="mono" style="font-size: 12.5px;">${escapeHtml(
            formatDateTime(stay.checkInTime)
          )}</td>
          <td>
            <div class="mono" style="font-size: 12.5px;"><strong>${escapeHtml(
              formatDateTime(countdown.deadline)
            )}</strong></div>
            <div class="text-muted" style="font-size: 11.5px;">${escapeHtml(ruleExplain)}</div>
          </td>
          <td>
            <div class="mb-12" style="margin-bottom: 4px;">
              <span class="badge ${escapeHtml(countdown.badgeClass)}">${escapeHtml(
        countdown.statusLabel
      )}</span>
            </div>
            ${
              countdown.isDeclared
                ? `<span class="ack-code-pill">${escapeHtml(stay.declarationAckCode)}</span>`
                : `<span class="mono" style="font-size: 12px; font-weight: 600; color: ${
                    countdown.isOverdue ? 'var(--color-danger)' : 'var(--text-primary)'
                  };">${escapeHtml(countdown.countdownText)}</span>`
            }
          </td>
          <td class="text-right">
            ${
              countdown.isDeclared
                ? `<span class="text-muted" style="font-size: 12px;">Hoàn tất BR-10</span>`
                : `<button type="button" class="btn btn-sm btn-primary" data-action="declare-residence" data-stay-id="${escapeHtml(
                    stay.stayId
                  )}">Gửi Thông báo Lưu trú</button>`
            }
          </td>
        </tr>
      `;
    })
    .join('');

  return `
    <!-- Khu vực A: Đổi phòng (UC-04) -->
    <div id="changeroom-error-banner" hidden></div>

    ${
      uiState.changeRoom.lastResult
        ? `
      <div class="success-banner" role="status">
        <div class="error-banner-body">
          <div class="error-banner-content">
            <div class="error-banner-header">
              <span class="error-banner-title">Đổi phòng thành công!</span>
              <span class="badge badge-success">${escapeHtml(uiState.changeRoom.lastResult.stay.stayId)}</span>
            </div>
            <p class="error-banner-message">
              Đã chuyển khách từ <strong>P.${escapeHtml(
                uiState.changeRoom.lastResult.oldRoom.roomNumber
              )}</strong> (chuyển sang <code>TRONG_BAN</code>) sang
              <strong>P.${escapeHtml(
                uiState.changeRoom.lastResult.newRoom.roomNumber
              )}</strong> (<code>CO_KHACH</code>).
              Chênh lệch giá: <strong>${escapeHtml(
                formatCurrency(uiState.changeRoom.lastResult.priceDifference)
              )}</strong>.
            </p>
          </div>
        </div>
      </div>
    `
        : ''
    }

    <div class="card mb-16">
      <div class="card-header">
        <div>
          <h3 class="card-title">1. Đổi phòng trong thời gian lưu trú (UC-04)</h3>
          <p class="card-subtitle">Phòng cũ chuyển sang TRONG_BAN, phòng mới sang CO_KHACH và tự động tính chênh lệch giá nếu khác hạng (BR-08, BR-11).</p>
        </div>
      </div>
      <div class="card-body">
        ${
          activeStays.length === 0
            ? `<div class="table-empty">Hiện chưa có lượt lưu trú nào đang ở (DANG_O).</div>`
            : `
          <form id="changeroom-form" novalidate>
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label" for="changeroom-stay-select">
                  Lượt lưu trú đang ở (Stay) <span class="required-mark">*</span>
                </label>
                <select id="changeroom-stay-select" name="stayId" data-field="stayId" class="form-select">
                  ${stayOptions}
                </select>
                <div class="field-error" data-field-error="stayId"></div>
              </div>

              <div class="form-group">
                <div class="flex-between">
                  <label class="form-label" for="changeroom-newroom-select">
                    Phòng mới (TRONG_SACH) <span class="required-mark">*</span>
                  </label>
                  <label style="font-size: 12px; display: inline-flex; align-items: center; gap: 5px; cursor: pointer; color: var(--text-secondary);">
                    <input type="checkbox" id="chk-unlock-changeroom-test" ${
                      uiState.changeRoom.unlockNonCleanForTest ? 'checked' : ''
                    } />
                    Mở khóa phòng bẩn/bảo trì (test lỗi)
                  </label>
                </div>
                <select id="changeroom-newroom-select" name="newRoomId" data-field="newRoomId" class="form-select">
                  ${newRoomOptions}
                </select>
                <div class="field-error" data-field-error="newRoomId"></div>
              </div>

              <div class="form-group is-full">
                <label class="form-label" for="changeroom-reason">
                  Lý do đổi phòng <span class="required-mark">*</span>
                </label>
                <input
                  type="text"
                  id="changeroom-reason"
                  name="reason"
                  data-field="reason"
                  class="form-control"
                  value="${escapeHtml(uiState.changeRoom.reason)}"
                  placeholder="Ví dụ: Khách yêu cầu nâng hạng có ban công / Điều hòa phòng cũ ồn"
                />
                <div class="field-error" data-field-error="reason"></div>
              </div>
            </div>

            ${
              selectedStay
                ? `
              <div class="summary-box mt-12">
                <div class="summary-row">
                  <span class="text-secondary">Phòng hiện tại</span>
                  <strong>P.${escapeHtml(currentRoom?.roomNumber || '?')} (${escapeHtml(
                    currentRoomType?.name || ''
                  )}) • Lịch: ${escapeHtml(formatDate(selectedStay.checkInDate))} → ${escapeHtml(
                    formatDate(selectedStay.checkOutDate)
                  )}</strong>
                </div>
                <div class="summary-row">
                  <span class="text-secondary">Dự kiến chênh lệch giá (BR-08)</span>
                  <strong id="changeroom-diff-preview">${
                    !diffPreview
                      ? 'Chọn phòng mới để tính chênh lệch'
                      : diffPreview.noRemainingNights
                      ? 'Không còn đêm lưu trú để đổi phòng'
                      : diffPreview.sameType
                      ? `Cùng hạng (${escapeHtml(diffPreview.oldRoomType?.name || '')}) — 0 VNĐ (${diffPreview.nights} đêm còn lại)`
                      : `${escapeHtml(diffPreview.oldRoomType?.name || '')} → ${escapeHtml(
                          diffPreview.newRoomType?.name || ''
                        )} (${diffPreview.nights} đêm còn lại): ${
                          diffPreview.priceDifference > 0 ? '+' : ''
                        }${escapeHtml(formatCurrency(diffPreview.priceDifference))}`
                  }</strong>
                </div>
              </div>
            `
                : ''
            }

            <div class="mt-16 text-right">
              <button type="submit" class="btn btn-primary">Xác nhận Đổi phòng</button>
            </div>
          </form>
        `
        }
      </div>
    </div>

    <!-- Khu vực B: Khai báo Lưu trú Bộ Công an (BR-10) -->
    <div id="compliance-error-banner" hidden></div>

    ${
      uiState.compliance.lastResult
        ? `
      <div class="success-banner" role="status">
        <div class="error-banner-body">
          <div class="error-banner-content">
            <div class="error-banner-header">
              <span class="error-banner-title">Đã gửi Thông báo Lưu trú thành công!</span>
              <span class="ack-code-pill">${escapeHtml(uiState.compliance.lastResult.ackCode)}</span>
            </div>
            <p class="error-banner-message">
              Lượt lưu trú <strong>${escapeHtml(
                uiState.compliance.lastResult.stay.stayId
              )}</strong> đã được ghi nhận trên Cổng Bộ Công an lúc <strong>${escapeHtml(
            formatDateTime(uiState.compliance.lastResult.declaredAt)
          )}</strong>.
            </p>
          </div>
        </div>
      </div>
    `
        : ''
    }

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">2. Khai báo Lưu trú Bộ Công an (PoliceResidenceAdapter — BR-10)</h3>
          <p class="card-subtitle">
            Quy định pháp lý: Check-in trước 23:00 phải khai báo trước <strong>23:00 cùng ngày</strong>; Check-in từ 23:00 trở đi phải khai báo trước <strong>08:00 sáng hôm sau</strong>.
          </p>
        </div>
        <label style="font-size: 12.5px; display: inline-flex; align-items: center; gap: 6px; cursor: pointer; padding: 6px 10px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-app);">
          <input type="checkbox" id="chk-simulate-police-failure" ${
            uiState.compliance.simulateFailure ? 'checked' : ''
          } />
          <span>Mô phỏng lỗi kết nối cổng Công an</span>
        </label>
      </div>
      <div class="card-body">
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Stay / Phòng</th>
                <th>Khách lưu trú &amp; Giấy tờ</th>
                <th>Giờ Check-in</th>
                <th>Hạn pháp lý (BR-10)</th>
                <th>Đồng hồ / Mã xác nhận</th>
                <th class="text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              ${
                activeStays.length > 0
                  ? stayRowsHtml
                  : '<tr><td colspan="6" class="table-empty">Không có lượt lưu trú đang ở.</td></tr>'
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function attachEventHandlers(container, ctx) {
  container.querySelectorAll('[data-action="switch-tab"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTab = btn.getAttribute('data-tab');
      if (nextTab && nextTab !== uiState.activeTab) {
        uiState.activeTab = nextTab;
        render(container, ctx);
      }
    });
  });

  const gotoScreen1Btn = container.querySelector('[data-action="goto-screen1"]');
  if (gotoScreen1Btn) {
    gotoScreen1Btn.addEventListener('click', () => ctx.navigate('screen-1'));
  }

  container.querySelectorAll('[data-action="goto-tab-stay-ops"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const stayId = btn.getAttribute('data-stay-id');
      uiState.activeTab = 'stay-ops';
      if (stayId) uiState.changeRoom.stayId = stayId;
      render(container, ctx);
    });
  });

  container.querySelectorAll('[data-action="goto-screen5"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const stayId = btn.getAttribute('data-stay-id');
      ctx.navigate('screen-5', stayId ? { stayId } : {});
    });
  });

  // Tab 1 handlers
  const bookingSelect = container.querySelector('#checkin-booking-select');
  if (bookingSelect) {
    bookingSelect.addEventListener('change', (ev) => {
      const bookingId = ev.target.value;
      uiState.checkIn.bookingId = bookingId;
      uiState.checkIn.lastResult = null;
      syncGuestFromBooking(ctx.getState(), bookingId);
      const bk = getConfirmedBookings(ctx.getState()).find((b) => b.bookingId === bookingId);
      uiState.checkIn.roomId = bk
        ? pickDefaultCleanRoom(ctx.getState(), bk.roomTypeId, bk.checkInDate, bk.checkOutDate)
        : '';
      render(container, ctx);
    });
  }

  const roomSelect = container.querySelector('#checkin-room-select');
  if (roomSelect) {
    roomSelect.addEventListener('change', (ev) => {
      uiState.checkIn.roomId = ev.target.value;
      render(container, ctx);
    });
  }

  container.querySelectorAll('[data-action="select-checkin-room"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      uiState.checkIn.roomId = btn.getAttribute('data-room-id') || '';
      render(container, ctx);
    });
  });

  const unlockCheckinChk = container.querySelector('#chk-unlock-checkin-test');
  if (unlockCheckinChk) {
    unlockCheckinChk.addEventListener('change', (ev) => {
      uiState.checkIn.unlockNonCleanForTest = Boolean(ev.target.checked);
      render(container, ctx);
    });
  }

  const guestFieldMap = [
    ['#guest-fullName', 'fullName'],
    ['#guest-idType', 'idType'],
    ['#guest-idNumber', 'idNumber'],
    ['#guest-nationality', 'nationality'],
    ['#guest-phone', 'phone'],
  ];
  for (const [selector, key] of guestFieldMap) {
    const el = container.querySelector(selector);
    if (el) {
      el.addEventListener('input', (ev) => {
        uiState.checkIn.guest[key] = ev.target.value;
      });
      el.addEventListener('change', (ev) => {
        uiState.checkIn.guest[key] = ev.target.value;
      });
    }
  }

  const checkInForm = container.querySelector('#checkin-form');
  if (checkInForm) {
    checkInForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const bannerEl = container.querySelector('#checkin-error-banner');
      clearErrorBanner(bannerEl);
      clearFieldErrors(checkInForm);

      const bookingId = uiState.checkIn.bookingId;
      const roomId = uiState.checkIn.roomId;
      const guestPayload = {
        guestId: uiState.checkIn.guest.guestId || undefined,
        fullName: String(uiState.checkIn.guest.fullName || '').trim(),
        idType: String(uiState.checkIn.guest.idType || 'CCCD').trim().toUpperCase(),
        idNumber: String(uiState.checkIn.guest.idNumber || '').trim(),
        nationality: String(uiState.checkIn.guest.nationality || '').trim(),
        phone: String(uiState.checkIn.guest.phone || '').trim(),
        isPrimaryGuest: true,
      };

      const validationCheck = ComplianceService.validateGuestIdentity(guestPayload);
      if (!roomId || !validationCheck.valid) {
        const fieldErrors = {};
        if (!roomId) {
          fieldErrors.roomId = 'Vui lòng chọn một phòng vật lý ở trạng thái TRONG_SACH để nhận phòng.';
        }
        for (const errItem of validationCheck.errors) {
          fieldErrors[errItem.field] = errItem.message;
        }
        applyDomainError(checkInForm, bannerEl, {
          code: 'VALIDATION_ERROR',
          title: 'Dữ liệu Check-in chưa hợp lệ',
          message: Object.values(fieldErrors)[0],
          fieldErrors,
        });
        return;
      }

      try {
        const result = ctx.commit(
          (draftState) =>
            StayService.checkIn(
              draftState,
              bookingId,
              roomId,
              [guestPayload],
              ctx.getNow()
            ),
          { rerender: false }
        );
        uiState.checkIn.lastResult = result;
        uiState.checkIn.bookingId = '';
        uiState.checkIn.roomId = '';
        uiState.changeRoom.stayId = result.stay.stayId;
        showToast(
          `Check-in thành công phòng ${result.room.roomNumber} (${result.stay.stayId}).`,
          'success',
          { title: 'Nhận phòng (UC-03)' }
        );
        render(container, ctx);
      } catch (err) {
        applyDomainError(checkInForm, bannerEl, err);
      }
    });
  }

  // Tab 2 handlers: Change Room
  const staySelect = container.querySelector('#changeroom-stay-select');
  if (staySelect) {
    staySelect.addEventListener('change', (ev) => {
      uiState.changeRoom.stayId = ev.target.value;
      uiState.changeRoom.newRoomId = '';
      uiState.changeRoom.lastResult = null;
      render(container, ctx);
    });
  }

  const newRoomSelect = container.querySelector('#changeroom-newroom-select');
  if (newRoomSelect) {
    newRoomSelect.addEventListener('change', (ev) => {
      uiState.changeRoom.newRoomId = ev.target.value;
      render(container, ctx);
    });
  }

  const unlockChangeRoomChk = container.querySelector('#chk-unlock-changeroom-test');
  if (unlockChangeRoomChk) {
    unlockChangeRoomChk.addEventListener('change', (ev) => {
      uiState.changeRoom.unlockNonCleanForTest = Boolean(ev.target.checked);
      render(container, ctx);
    });
  }

  const reasonInput = container.querySelector('#changeroom-reason');
  if (reasonInput) {
    reasonInput.addEventListener('input', (ev) => {
      uiState.changeRoom.reason = ev.target.value;
    });
  }

  const changeRoomForm = container.querySelector('#changeroom-form');
  if (changeRoomForm) {
    changeRoomForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const bannerEl = container.querySelector('#changeroom-error-banner');
      clearErrorBanner(bannerEl);
      clearFieldErrors(changeRoomForm);

      const { stayId, newRoomId, reason } = uiState.changeRoom;
      if (!newRoomId) {
        applyDomainError(changeRoomForm, bannerEl, {
          code: 'VALIDATION_ERROR',
          title: 'Thiếu thông tin đổi phòng',
          message: 'Vui lòng chọn phòng mới ở trạng thái TRONG_SACH.',
          fieldErrors: { newRoomId: 'Vui lòng chọn phòng mới.' },
        });
        return;
      }

      try {
        const result = ctx.commit(
          (draftState) =>
            StayService.changeRoom(draftState, stayId, newRoomId, reason, ctx.getNow()),
          { rerender: false }
        );
        uiState.changeRoom.lastResult = result;
        uiState.changeRoom.newRoomId = '';
        uiState.changeRoom.reason = '';
        showToast(
          `Đã đổi từ P.${result.oldRoom.roomNumber} sang P.${result.newRoom.roomNumber}.`,
          'success',
          { title: 'Đổi phòng (UC-04)' }
        );
        render(container, ctx);
      } catch (err) {
        applyDomainError(changeRoomForm, bannerEl, err);
      }
    });
  }

  // Tab 2 handlers: Police Residence Declaration
  const simFailChk = container.querySelector('#chk-simulate-police-failure');
  if (simFailChk) {
    simFailChk.addEventListener('change', (ev) => {
      uiState.compliance.simulateFailure = Boolean(ev.target.checked);
    });
  }

  container.querySelectorAll('[data-action="declare-residence"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const stayId = btn.getAttribute('data-stay-id');
      const bannerEl = container.querySelector('#compliance-error-banner');
      clearErrorBanner(bannerEl);

      try {
        const result = ctx.commit(
          (draftState) =>
            ComplianceService.declareResidence(draftState, stayId, ctx.getNow(), {
              simulateFailure: uiState.compliance.simulateFailure,
            }),
          { rerender: false }
        );
        uiState.compliance.lastResult = result;
        showToast(
          `Khai báo lưu trú thành công! Mã xác nhận: ${result.ackCode}`,
          'success',
          { title: 'Cổng Lưu trú Công an (BR-10)' }
        );
        render(container, ctx);
      } catch (err) {
        renderErrorBanner(bannerEl, err, {
          title: 'Gửi Thông báo Lưu trú thất bại',
        });
        showToast(err.message, 'error', { title: 'Lỗi Cổng Công an' });
      }
    });
  });
}

export function render(container, ctx) {
  const state = ctx.getState();
  const routeParams = typeof ctx.getRouteParams === 'function' ? ctx.getRouteParams() : {};
  syncUiSelections(state, routeParams);

  const confirmedCount = getConfirmedBookings(state).length;
  const activeStays = getActiveStays(state);
  const pendingDeclarations = activeStays.filter((s) => !s.residenceDeclared).length;

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h2 class="page-title">${escapeHtml(meta.navTitle)}</h2>
        <p class="page-subtitle">${escapeHtml(meta.subtitle)}</p>
      </div>
      <div class="page-actions">
        <span class="badge badge-primary">${escapeHtml(meta.cluster)}</span>
        <span class="badge badge-neutral">Phụ trách: ${escapeHtml(meta.owner)}</span>
      </div>
    </div>

    <div class="tabs-bar" role="tablist" aria-label="Phân hệ Lễ tân Check-in và Lưu trú">
      <button
        type="button"
        role="tab"
        aria-selected="${uiState.activeTab === 'checkin' ? 'true' : 'false'}"
        class="tab-btn ${uiState.activeTab === 'checkin' ? 'is-active' : ''}"
        data-action="switch-tab"
        data-tab="checkin"
      >
        <span>1. Nhận phòng (Check-in)</span>
        <span class="badge badge-primary">${confirmedCount} chờ</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected="${uiState.activeTab === 'stay-ops' ? 'true' : 'false'}"
        class="tab-btn ${uiState.activeTab === 'stay-ops' ? 'is-active' : ''}"
        data-action="switch-tab"
        data-tab="stay-ops"
      >
        <span>2. Đổi phòng &amp; Khai báo Lưu trú (BR-10)</span>
        <span class="badge ${pendingDeclarations > 0 ? 'badge-warning' : 'badge-success'}">${pendingDeclarations} chưa khai báo</span>
      </button>
    </div>

    ${
      uiState.activeTab === 'checkin'
        ? renderCheckInTab(state, ctx)
        : renderStayOpsTab(state, ctx)
    }
  `;

  attachEventHandlers(container, ctx);
}

export function onClockChange(container, ctx) {
  render(container, ctx);
}
