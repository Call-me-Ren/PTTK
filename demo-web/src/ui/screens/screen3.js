/**
 * screen3.js — Màn hình 3 (TRỌNG TÂM ĐỀ TÀI 8): Sơ đồ Phòng theo Ngày cho Lễ tân (TASK-44).
 * Interactive Room Rack / Tape Chart Calendar — Cụm 2: Lễ tân & Lưu trú (Nguyễn Trí Cường).
 *
 * Quy tắc nghiệp vụ áp dụng:
 * - BR-01: Khoảng ngày nửa mở [checkInDate, checkOutDate); chồng lấn <=> a1 < b2 && a2 < b1
 * - BR-02: Phân biệt RoomType (Booking giữ chỗ theo hạng) và Room (20 phòng vật lý 101–403 gán khi Stay)
 * - BR-10: Cảnh báo hạn Thông báo lưu trú Công an (23:00 cùng ngày / 08:00 sáng hôm sau)
 * - BR-11: Vòng đời 5 trạng thái phòng (TRONG_SACH, CO_KHACH, TRONG_BAN, DANG_DON, BAO_TRI)
 * - UC-03, UC-04: Lối tắt Nhận phòng, Đổi phòng trực tiếp/chuyển màn hình, Ghi dịch vụ & Trả phòng
 */

import { BookingStatus, RoomStatus } from '../../domain/SeedData.js';
import { DateRange } from '../../domain/DateRange.js';
import { StayService } from '../../domain/StayService.js';
import { BookingService } from '../../domain/BookingService.js';
import { ComplianceService } from '../../domain/ComplianceService.js';
import {
  createPricingEngineFromState,
  extractIsoDate,
} from '../../domain/DomainUtils.js';
import {
  BOOKING_STATUS_META,
  ROOM_STATUS_META,
  SOURCE_CHANNEL_META,
  applyDomainError,
  clearErrorBanner,
  clearFieldErrors,
  closeModal,
  escapeHtml,
  formatCurrency,
  formatDate,
  formatDateTime,
  openModal,
  renderBadge,
  renderErrorBanner,
  setFieldError,
  showToast,
} from '../UiUtils.js';

export const meta = {
  id: 'screen-3',
  numberLabel: '03',
  moduleName: 'screen3.js',
  navTitle: 'Sơ đồ Phòng theo Ngày (Room Rack)',
  subtitle:
    'Lịch lưới trực quan 20 phòng (101–403) theo tầng, ngày lưu trú & 5 trạng thái buồng phòng chuẩn',
  cluster: 'Cụm 2: Lễ tân & Lưu trú',
  owner: 'Nguyễn Trí Cường',
  useCases: ['UC-03', 'UC-04'],
  rules: ['BR-01', 'BR-02', 'BR-11'],
  description:
    'Màn hình trọng tâm dành cho Lễ tân: hiển thị Room Rack 20 phòng theo từng ngày trong khoảng lịch 7–14 ngày (mặc định 10 ngày từ 01/12/2026), phân tầng 1–4, màu sắc chuẩn trạng thái TRONG_SACH, CO_KHACH, TRONG_BAN, DANG_DON, BAO_TRI và thao tác nhanh nhận phòng/đổi phòng/folio/buồng phòng.',
};

export const DEFAULT_RACK_START_DATE = '2026-12-01';
export const DEFAULT_RACK_DAYS = 10;
export const ALLOWED_DAY_COUNTS = Object.freeze([7, 10, 14]);

const DAY_NAMES_VI = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const ROOM_STATUS_BORDER_CLASS = Object.freeze({
  [RoomStatus.TRONG_SACH]: 'is-status-trong-sach',
  [RoomStatus.CO_KHACH]: 'is-status-co-khach',
  [RoomStatus.TRONG_BAN]: 'is-status-trong-ban',
  [RoomStatus.DANG_DON]: 'is-status-dang-don',
  [RoomStatus.BAO_TRI]: 'is-status-bao-tri',
});

const uiState = {
  startDate: DEFAULT_RACK_START_DATE,
  rawStartDateInput: DEFAULT_RACK_START_DATE,
  daysCount: DEFAULT_RACK_DAYS,
  roomTypeFilter: 'ALL',
  statusFilter: 'ALL',
  searchQuery: '',
};

function isStayActive(stay) {
  if (!stay) return false;
  if (stay.checkOutTime !== null && stay.checkOutTime !== undefined) return false;
  if (stay.status !== undefined && stay.status !== null) return stay.status === 'DANG_O';
  return true;
}

function getPrimaryGuestForStay(state, stay, booking) {
  const stayGuest = (state?.stayGuests || []).find(
    (sg) => sg.stayId === stay.stayId && sg.isPrimaryGuest
  );
  const guestId = stayGuest?.guestId || booking?.guestId || null;
  if (!guestId) return null;
  return (state?.guests || []).find((g) => g.guestId === guestId) || null;
}

/**
 * Tính khoảng hiển thị hiệu lực [effStart, effEnd) cho một Stay trên Tape Chart.
 * Bảo đảm khoảng nửa mở [a, b): trả phòng và nhận phòng cùng ngày nằm kế tiếp nhau, không chồng đè.
 */
export function resolveEffectiveStaySpan(stay) {
  const start = stay.checkInDate;
  let end = stay.checkOutDate;

  if (stay.checkOutTime) {
    const actualOutDate = extractIsoDate(stay.checkOutTime);
    if (actualOutDate > start && actualOutDate < end) {
      end = actualOutDate;
    } else if (actualOutDate <= start) {
      end = DateRange.addDays(start, 1);
    }
  }

  if (end <= start) {
    end = DateRange.addDays(start, 1);
  }
  return { startDate: start, endDate: end };
}

/**
 * Xếp làn (lane) cho các thanh Stay trên cùng một hàng phòng.
 * Khi hai lượt lưu trú kế tiếp nhau [a1, d) và [d, b2) (check-out và check-in cùng ngày d),
 * chúng nằm cùng lane 0 và tiếp giáp gọn gàng tại ranh giới cột d mà không chồng đè.
 */
function assignStayLanes(bars) {
  const sorted = [...bars].sort((a, b) => {
    if (a.startColOffset !== b.startColOffset) {
      return a.startColOffset - b.startColOffset;
    }
    if (a.active !== b.active) {
      return a.active ? -1 : 1;
    }
    return a.endColOffset - b.endColOffset;
  });

  const laneEnds = [];
  for (const bar of sorted) {
    let assignedLane = -1;
    for (let lane = 0; lane < laneEnds.length; lane += 1) {
      if (bar.startColOffset >= laneEnds[lane]) {
        assignedLane = lane;
        laneEnds[lane] = bar.endColOffset;
        break;
      }
    }
    if (assignedLane === -1) {
      assignedLane = laneEnds.length;
      laneEnds.push(bar.endColOffset);
    }
    bar.lane = assignedLane;
  }

  return {
    bars: sorted,
    laneCount: Math.max(1, laneEnds.length),
  };
}

/**
 * Xây dựng dữ liệu ma trận Room Rack thuần (dùng được trên cả Node test và Browser).
 * @param {Object} state
 * @param {Object} options
 */
export function buildRoomRackData(state, options = {}) {
  const startDate = DateRange.parseDate(options.startDate || DEFAULT_RACK_START_DATE);
  const daysCount = ALLOWED_DAY_COUNTS.includes(Number(options.daysCount))
    ? Number(options.daysCount)
    : DEFAULT_RACK_DAYS;
  const todayDate = DateRange.parseDate(options.todayDate || '2026-12-02');
  const nowIso = options.nowIso || `${todayDate}T14:35:00`;
  const roomTypeFilter = options.roomTypeFilter || 'ALL';
  const statusFilter = options.statusFilter || 'ALL';
  const searchQuery = String(options.searchQuery || '').trim().toLowerCase();

  const viewEndDate = DateRange.addDays(startDate, daysCount);
  const viewRange = new DateRange(startDate, viewEndDate);

  const days = [];
  for (let i = 0; i < daysCount; i += 1) {
    const date = DateRange.addDays(startDate, i);
    const dow = DateRange.getDayOfWeek(date);
    days.push({
      index: i,
      date,
      dayOfWeek: dow,
      dayLabel: DAY_NAMES_VI[dow] || '',
      shortDate: `${date.slice(8, 10)}/${date.slice(5, 7)}`,
      isToday: date === todayDate,
      isWeekend: DateRange.isWeekendNight(date),
      occupiedCount: 0,
    });
  }

  const roomTypes = state?.roomTypes || [];
  const roomTypeMap = new Map(roomTypes.map((rt) => [rt.roomTypeId, rt]));
  const bookingsMap = new Map((state?.bookings || []).map((b) => [b.bookingId, b]));
  const rooms = [...(state?.rooms || [])].sort((a, b) => {
    if (Number(a.floor) !== Number(b.floor)) return Number(a.floor) - Number(b.floor);
    return String(a.roomNumber).localeCompare(String(b.roomNumber), 'vi', { numeric: true });
  });

  const staysByRoom = new Map();
  for (const stay of state?.stays || []) {
    if (!staysByRoom.has(stay.roomId)) {
      staysByRoom.set(stay.roomId, []);
    }
    staysByRoom.get(stay.roomId).push(stay);
  }

  const roomRowsAll = rooms.map((room) => {
    const roomType = roomTypeMap.get(room.roomTypeId) || null;
    const roomStays = staysByRoom.get(room.roomId) || [];
    const activeStay = roomStays.find(isStayActive) || null;

    const visibleBars = [];
    for (const stay of roomStays) {
      const span = resolveEffectiveStaySpan(stay);
      const stayRange = new DateRange(span.startDate, span.endDate);
      if (!stayRange.overlaps(viewRange)) {
        continue;
      }

      const clampedStart = span.startDate > startDate ? span.startDate : startDate;
      const clampedEnd = span.endDate < viewEndDate ? span.endDate : viewEndDate;
      const startColOffset = DateRange.diffDays(startDate, clampedStart);
      const endColOffset = DateRange.diffDays(startDate, clampedEnd);

      const booking = bookingsMap.get(stay.bookingId) || null;
      const guest = getPrimaryGuestForStay(state, stay, booking);
      const active = isStayActive(stay);
      const isOverdue = active && ComplianceService.isDeclarationOverdue(stay, nowIso);
      const totalNights = DateRange.diffDays(stay.checkInDate, stay.checkOutDate);

      visibleBars.push({
        stay,
        booking,
        guest,
        active,
        isOverdue,
        isPendingDeclaration: active && !stay.residenceDeclared && !isOverdue,
        totalNights,
        effectiveStart: span.startDate,
        effectiveEnd: span.endDate,
        startColOffset,
        endColOffset,
        gridColStart: 2 + startColOffset,
        gridColEnd: 2 + endColOffset,
        continuesLeft: span.startDate < startDate,
        continuesRight: span.endDate > viewEndDate,
        lane: 0,
      });

      if (active) {
        for (let idx = startColOffset; idx < endColOffset; idx += 1) {
          if (days[idx]) {
            days[idx].occupiedCount += 1;
          }
        }
      }
    }

    const { bars: lanedBars, laneCount } = assignStayLanes(visibleBars);
    const activeBooking = activeStay ? bookingsMap.get(activeStay.bookingId) || null : null;
    const activeGuest = activeStay
      ? getPrimaryGuestForStay(state, activeStay, activeBooking)
      : null;

    return {
      room,
      roomType,
      activeStay,
      activeBooking,
      activeGuest,
      bars: lanedBars,
      laneCount,
    };
  });

  const filteredRows = roomRowsAll.filter((row) => {
    if (roomTypeFilter !== 'ALL' && row.room.roomTypeId !== roomTypeFilter) {
      return false;
    }
    if (statusFilter !== 'ALL' && row.room.status !== statusFilter) {
      return false;
    }
    if (searchQuery) {
      const haystacks = [
        row.room.roomNumber,
        `p.${row.room.roomNumber}`,
        row.roomType?.name || '',
        row.roomType?.code || '',
        row.activeGuest?.fullName || '',
        row.activeBooking?.bookingCode || '',
        ...row.bars.map((b) => `${b.guest?.fullName || ''} ${b.booking?.bookingCode || ''} ${b.stay.stayId}`),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystacks.includes(searchQuery)) {
        return false;
      }
    }
    return true;
  });

  const todayRange = new DateRange(todayDate, DateRange.addDays(todayDate, 1));
  const bookingService = new BookingService();

  const floorNumbers = [...new Set(filteredRows.map((r) => Number(r.room.floor)))].sort(
    (a, b) => a - b
  );

  const floorGroups = floorNumbers.map((floor) => {
    const rows = filteredRows.filter((r) => Number(r.room.floor) === floor);
    const roomType = rows[0]?.roomType || null;
    const allRoomsOnFloor = roomRowsAll.filter((r) => Number(r.room.floor) === floor);
    const statusCounts = {
      [RoomStatus.TRONG_SACH]: allRoomsOnFloor.filter((r) => r.room.status === RoomStatus.TRONG_SACH).length,
      [RoomStatus.CO_KHACH]: allRoomsOnFloor.filter((r) => r.room.status === RoomStatus.CO_KHACH).length,
      [RoomStatus.TRONG_BAN]: allRoomsOnFloor.filter((r) => r.room.status === RoomStatus.TRONG_BAN).length,
      [RoomStatus.DANG_DON]: allRoomsOnFloor.filter((r) => r.room.status === RoomStatus.DANG_DON).length,
      [RoomStatus.BAO_TRI]: allRoomsOnFloor.filter((r) => r.room.status === RoomStatus.BAO_TRI).length,
    };

    const availableToday = roomType
      ? bookingService.getAvailableCount(state, roomType.roomTypeId, todayRange)
      : 0;
    const pendingCheckInCount = roomType
      ? (state?.bookings || []).filter(
          (b) => b.roomTypeId === roomType.roomTypeId && b.status === BookingStatus.DA_XAC_NHAN
        ).length
      : 0;

    return {
      floor,
      roomType,
      rows,
      totalInFloor: allRoomsOnFloor.length,
      statusCounts,
      availableToday,
      pendingCheckInCount,
    };
  });

  return {
    startDate,
    endDate: viewEndDate,
    daysCount,
    todayDate,
    days,
    totalRoomsCount: rooms.length,
    filteredRoomsCount: filteredRows.length,
    floorGroups,
  };
}

function getConfirmedBookings(state) {
  return (state?.bookings || []).filter((b) => b.status === BookingStatus.DA_XAC_NHAN);
}

function getPendingQueueBookings(state) {
  return (state?.bookings || [])
    .filter(
      (b) => b.status === BookingStatus.DA_XAC_NHAN || b.status === BookingStatus.TAM_GIU
    )
    .sort((a, b) => a.checkInDate.localeCompare(b.checkInDate));
}

function computeChangeRoomPreviewText(state, stay, newRoomId, nowIso) {
  if (!stay || !newRoomId) {
    return 'Chọn phòng Trống sạch để xem chênh lệch giá cho các đêm còn lại (BR-08).';
  }
  const oldRoom = (state?.rooms || []).find((r) => r.roomId === stay.roomId);
  const newRoom = (state?.rooms || []).find((r) => r.roomId === newRoomId);
  if (!oldRoom || !newRoom) return '';

  const nowDate = extractIsoDate(nowIso);
  const effectiveStart = nowDate > stay.checkInDate ? nowDate : stay.checkInDate;
  if (effectiveStart >= stay.checkOutDate) {
    return 'Đã đến/quá ngày trả phòng dự kiến, không còn đêm lưu trú để đổi phòng.';
  }

  const remainingRange = new DateRange(effectiveStart, stay.checkOutDate);
  const nights = remainingRange.getNights();
  const oldType = (state?.roomTypes || []).find((rt) => rt.roomTypeId === oldRoom.roomTypeId);
  const newType = (state?.roomTypes || []).find((rt) => rt.roomTypeId === newRoom.roomTypeId);
  if (!oldType || !newType) return '';

  if (oldType.roomTypeId === newType.roomTypeId) {
    return `Cùng hạng ${newType.name} (${nights} đêm còn lại) — Chênh lệch: 0 VNĐ.`;
  }

  const booking = (state?.bookings || []).find((b) => b.bookingId === stay.bookingId);
  const ratePlan =
    (state?.ratePlans || []).find((rp) => rp.ratePlanId === (booking?.ratePlanId || 'RP-STD')) ||
    state?.ratePlans?.[0];

  if (!ratePlan) return '';
  const engine = createPricingEngineFromState(state);
  const oldPrice = engine.calculateStayPrice(oldType, remainingRange, ratePlan, { roomQuantity: 1 });
  const newPrice = engine.calculateStayPrice(newType, remainingRange, ratePlan, { roomQuantity: 1 });
  const diff = newPrice.baseTotal - oldPrice.baseTotal;
  const sign = diff > 0 ? '+' : '';
  return `Chuyển hạng ${oldType.name} -> ${newType.name} (${nights} đêm còn lại: ${formatDate(effectiveStart)} → ${formatDate(stay.checkOutDate)}): Chênh lệch ${sign}${formatCurrency(diff)}.`;
}

function renderActiveStaySection(state, room, roomType, stay, ctx) {
  const nowIso = ctx.getNow();
  const booking = (state?.bookings || []).find((b) => b.bookingId === stay.bookingId) || null;
  const guest = getPrimaryGuestForStay(state, stay, booking);
  const folio = (state?.folios || []).find((f) => f.stayId === stay.stayId) || null;
  const nights = DateRange.diffDays(stay.checkInDate, stay.checkOutDate);
  const isOverdue = ComplianceService.isDeclarationOverdue(stay, nowIso);
  const channelLabel =
    SOURCE_CHANNEL_META[booking?.sourceChannel]?.label || booking?.sourceChannel || '—';

  const declarationBadge = stay.residenceDeclared
    ? `<span class="badge badge-success">Đã khai báo (${escapeHtml(stay.declarationAckCode || 'OK')})</span>`
    : isOverdue
      ? `<span class="badge badge-danger">QUÁ HẠN KHAI BÁO (Hạn ${escapeHtml(formatDateTime(stay.declarationDeadline))})</span>`
      : `<span class="badge badge-warning">Chờ khai báo (Hạn ${escapeHtml(formatDateTime(stay.declarationDeadline))})</span>`;

  const nowDate = ctx.getNowDate();
  const effectiveStart = nowDate > stay.checkInDate ? nowDate : stay.checkInDate;
  const hasRemainingNights = effectiveStart < stay.checkOutDate;
  const remainingRange = hasRemainingNights
    ? new DateRange(effectiveStart, stay.checkOutDate)
    : null;

  const allOtherRooms = (state?.rooms || [])
    .filter((r) => r.roomId !== room.roomId)
    .sort((a, b) => String(a.roomNumber).localeCompare(String(b.roomNumber), 'vi', { numeric: true }));

  const eligibleRooms = [];
  const ineligibleRooms = [];
  for (const candidate of allOtherRooms) {
    const rt = (state?.roomTypes || []).find((t) => t.roomTypeId === candidate.roomTypeId);
    const isReady =
      remainingRange &&
      candidate.status === RoomStatus.TRONG_SACH &&
      StayService.isRoomAvailable(state, candidate.roomId, remainingRange, stay.stayId);
    if (isReady) {
      eligibleRooms.push({ room: candidate, roomType: rt });
    } else {
      ineligibleRooms.push({ room: candidate, roomType: rt });
    }
  }

  return `
    <div class="s3-modal-grid">
      <div class="summary-box">
        <div class="flex-between mb-12">
          <strong>Thông tin Lưu trú (${escapeHtml(stay.stayId)})</strong>
          ${renderBadge(ROOM_STATUS_META[room.status])}
        </div>
        <div class="summary-row">
          <span class="text-secondary">Khách chính</span>
          <strong>${escapeHtml(guest?.fullName || 'Khách lưu trú')}</strong>
        </div>
        <div class="summary-row">
          <span class="text-secondary">Liên hệ / Giấy tờ</span>
          <span>${escapeHtml(guest?.phone || '—')} • ${escapeHtml(guest?.idType || 'CCCD')}: <span class="mono">${escapeHtml(guest?.idNumber || 'Chưa có')}</span></span>
        </div>
        <div class="summary-row">
          <span class="text-secondary">Mã Booking / Kênh</span>
          <span class="mono">${escapeHtml(booking?.bookingCode || '—')} • ${escapeHtml(channelLabel)}</span>
        </div>
        <div class="summary-row">
          <span class="text-secondary">Khoảng lưu trú [a, b)</span>
          <span class="mono">${escapeHtml(formatDate(stay.checkInDate))} → ${escapeHtml(formatDate(stay.checkOutDate))} (${nights} đêm)</span>
        </div>
        <div class="summary-row">
          <span class="text-secondary">Nhận phòng thực tế</span>
          <span class="mono">${escapeHtml(formatDateTime(stay.checkInTime))}</span>
        </div>
        <div class="summary-row">
          <span class="text-secondary">Lưu trú Công an (BR-10)</span>
          <span>${declarationBadge}</span>
        </div>
        ${
          stay.roomChangeReason
            ? `<div class="summary-row"><span class="text-secondary">Ghi chú đổi phòng</span><span>${escapeHtml(stay.roomChangeReason)}</span></div>`
            : ''
        }
      </div>

      <div class="summary-box">
        <div class="flex-between mb-12">
          <strong>Tóm tắt Công nợ (${escapeHtml(folio?.folioId || 'Folio')})</strong>
          <span class="badge ${folio?.status === 'OPEN' ? 'badge-primary' : 'badge-neutral'}">${escapeHtml(folio?.status || 'OPEN')}</span>
        </div>
        <div class="summary-row">
          <span class="text-secondary">Tiền phòng (${escapeHtml(roomType?.name || '')})</span>
          <span class="mono">${escapeHtml(formatCurrency(folio?.totalRoomCharge || 0))}</span>
        </div>
        <div class="summary-row">
          <span class="text-secondary">Dịch vụ &amp; Phụ thu</span>
          <span class="mono">${escapeHtml(formatCurrency(folio?.totalServiceCharge || 0))}</span>
        </div>
        <div class="summary-row">
          <span class="text-secondary">Giảm giá khuyến mãi</span>
          <span class="mono">${folio?.discountAmount ? `-${escapeHtml(formatCurrency(folio.discountAmount))}` : escapeHtml(formatCurrency(0))}</span>
        </div>
        <div class="summary-row">
          <span class="text-secondary">Đã đặt cọc</span>
          <span class="mono">${folio?.depositDeducted ? `-${escapeHtml(formatCurrency(folio.depositDeducted))}` : escapeHtml(formatCurrency(0))}</span>
        </div>
        <div class="summary-row" style="padding-top: 8px;">
          <strong>Còn phải thu (balanceDue)</strong>
          <strong class="mono" style="font-size: 15px; color: var(--color-primary);">${escapeHtml(formatCurrency(folio?.balanceDue || 0))}</strong>
        </div>
      </div>
    </div>

    <div class="s3-modal-actions">
      <button type="button" class="btn btn-primary" data-modal-action="toggle-change-room">
        Đổi phòng (UC-04)
      </button>
      <button type="button" class="btn btn-outline" data-modal-action="go-screen-5">
        Ghi dịch vụ (Màn hình 5)
      </button>
      <button type="button" class="btn btn-success" data-modal-action="go-screen-6">
        Trả phòng (Màn hình 6)
      </button>
      ${
        !stay.residenceDeclared
          ? `<button type="button" class="btn btn-outline" data-modal-action="go-screen-4-residence">Khai báo lưu trú (Màn hình 4)</button>`
          : ''
      }
    </div>

    <div class="s3-change-room-panel" id="s3-change-room-panel" hidden>
      <div class="flex-between mb-12">
        <strong>Đổi phòng nhanh cho ${escapeHtml(stay.stayId)} (BR-11 &amp; BR-08)</strong>
        <button type="button" class="btn btn-outline btn-xs" data-modal-action="go-screen-4-change">
          Mở trang Đổi phòng đầy đủ &rarr;
        </button>
      </div>
      <div id="s3-modal-error-banner" hidden></div>
      <form id="s3-quick-change-room-form" novalidate>
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label" for="s3-new-room-select">
              Phòng mới <span class="required-mark">*</span>
            </label>
            <select id="s3-new-room-select" name="newRoomId" data-field="newRoomId" class="form-select">
              <option value="">-- Chọn phòng chuyển tới (${eligibleRooms.length} phòng Trống sạch) --</option>
              ${
                eligibleRooms.length > 0
                  ? `<optgroup label="Phòng Trống sạch sẵn sàng (BR-11)">
                      ${eligibleRooms
                        .map(
                          ({ room: r, roomType: rt }) =>
                            `<option value="${escapeHtml(r.roomId)}">P.${escapeHtml(r.roomNumber)} — ${escapeHtml(rt?.name || '')} (${escapeHtml(formatCurrency(rt?.basePrice || 0))}/đêm)</option>`
                        )
                        .join('')}
                    </optgroup>`
                  : ''
              }
              ${
                ineligibleRooms.length > 0
                  ? `<optgroup label="Phòng chưa sẵn sàng (Sẽ báo lỗi BR-11 nếu chọn)">
                      ${ineligibleRooms
                        .map(({ room: r, roomType: rt }) => {
                          const stLabel = ROOM_STATUS_META[r.status]?.label || r.status;
                          return `<option value="${escapeHtml(r.roomId)}">P.${escapeHtml(r.roomNumber)} — ${escapeHtml(rt?.name || '')} [${escapeHtml(stLabel)}]</option>`;
                        })
                        .join('')}
                    </optgroup>`
                  : ''
              }
            </select>
            <div class="field-error" data-field-error="newRoomId"></div>
          </div>
          <div class="form-group">
            <label class="form-label" for="s3-change-reason">
              Lý do đổi phòng <span class="required-mark">*</span>
            </label>
            <input
              type="text"
              id="s3-change-reason"
              name="reason"
              data-field="reason"
              class="form-control"
              placeholder="VD: Khách muốn tầng cao / Thiết bị lỗi"
            >
            <div class="field-error" data-field-error="reason"></div>
          </div>
        </div>
        <div class="form-hint mt-12 mb-12" id="s3-change-room-preview">
          ${escapeHtml(computeChangeRoomPreviewText(state, stay, '', nowIso))}
        </div>
        <div class="flex-gap-8">
          <button type="submit" class="btn btn-primary btn-sm">Xác nhận Đổi phòng</button>
          <button type="button" class="btn btn-secondary btn-sm" data-modal-action="cancel-change-room">Đóng form</button>
        </div>
      </form>
    </div>
  `;
}

function renderCleanRoomSection(state, room, roomType, clickedDate, ctx) {
  const confirmed = getConfirmedBookings(state);
  const matching = confirmed.filter((b) => b.roomTypeId === room.roomTypeId);
  const others = confirmed.filter((b) => b.roomTypeId !== room.roomTypeId);
  const orderedBookings = [...matching, ...others];
  const defaultBookingId = matching[0]?.bookingId || orderedBookings[0]?.bookingId || '';

  const checkDate = clickedDate || ctx.getNowDate();
  const isAvailableForClickedDate = StayService.isRoomAvailable(state, room.roomId, {
    startDate: checkDate,
    endDate: DateRange.addDays(checkDate, 1),
  });

  const roomTypeMap = new Map((state?.roomTypes || []).map((rt) => [rt.roomTypeId, rt]));
  const guestMap = new Map((state?.guests || []).map((g) => [g.guestId, g]));

  return `
    <div class="summary-box mb-12">
      <div class="flex-between mb-12">
        <strong>Phòng ${escapeHtml(room.roomNumber)} — ${escapeHtml(roomType?.name || '')} (Tầng ${escapeHtml(room.floor)})</strong>
        ${renderBadge(ROOM_STATUS_META[room.status])}
      </div>
      <div class="summary-row">
        <span class="text-secondary">Giá cơ bản / đêm</span>
        <strong class="mono">${escapeHtml(formatCurrency(roomType?.basePrice || 0))}</strong>
      </div>
      <div class="summary-row">
        <span class="text-secondary">Sức chứa / Diện tích</span>
        <span>${escapeHtml(roomType?.maxOccupancy || 2)} khách • ${escapeHtml(roomType?.area || 22)} m²</span>
      </div>
      <div class="summary-row">
        <span class="text-secondary">Tiện nghi</span>
        <span>${escapeHtml(roomType?.amenities || '—')}</span>
      </div>
      <div class="summary-row">
        <span class="text-secondary">Ngày đang xem (${escapeHtml(formatDate(checkDate))})</span>
        <span class="badge ${isAvailableForClickedDate ? 'badge-success' : 'badge-warning'}">
          ${isAvailableForClickedDate ? 'Sẵn sàng gán phòng (BR-11)' : 'Đã có lượt lưu trú trùng ngày'}
        </span>
      </div>
    </div>

    <div class="mb-12">
      <div class="flex-between">
        <strong>Đơn Đã xác nhận chờ Check-in (${orderedBookings.length} đơn)</strong>
        <span class="text-muted" style="font-size: 12px;">Ưu tiên đúng hạng ${escapeHtml(roomType?.name || '')}</span>
      </div>
      ${
        orderedBookings.length === 0
          ? `<div class="info-banner mt-12" style="margin-bottom: 0;">
               <div class="error-banner-body">
                 <div class="error-banner-content">
                   Hiện chưa có đơn đặt phòng ở trạng thái <strong>Đã xác nhận</strong>. Bạn có thể tạo đơn đặt phòng mới ở Màn hình 1 hoặc mở Màn hình 4.
                 </div>
               </div>
             </div>`
          : `<div class="s3-booking-pick-list" id="s3-booking-pick-list">
               ${orderedBookings
                 .map((bk) => {
                   const g = guestMap.get(bk.guestId);
                   const rt = roomTypeMap.get(bk.roomTypeId);
                   const isMatch = bk.roomTypeId === room.roomTypeId;
                   const checked = bk.bookingId === defaultBookingId ? 'checked' : '';
                   return `
                     <label class="s3-booking-pick-item ${checked ? 'is-selected' : ''}">
                       <div class="flex-gap-8">
                         <input type="radio" name="s3PickBooking" value="${escapeHtml(bk.bookingId)}" ${checked}>
                         <div>
                           <div>
                             <strong class="mono">${escapeHtml(bk.bookingCode)}</strong>
                             <span>— ${escapeHtml(g?.fullName || 'Khách')}</span>
                             ${isMatch ? '<span class="badge badge-success">Đúng hạng</span>' : `<span class="badge badge-warning">Hạng ${escapeHtml(rt?.name || '')}</span>`}
                           </div>
                           <div class="text-muted" style="font-size: 12px;">
                             ${escapeHtml(formatDate(bk.checkInDate))} &rarr; ${escapeHtml(formatDate(bk.checkOutDate))} • ${escapeHtml(bk.roomQuantity)} phòng
                           </div>
                         </div>
                       </div>
                       <span class="mono" style="font-size: 12px; font-weight: 700;">${escapeHtml(formatCurrency(bk.depositAmount))} cọc</span>
                     </label>
                   `;
                 })
                 .join('')}
             </div>`
      }
    </div>

    <div class="s3-modal-actions">
      <button type="button" class="btn btn-primary" data-modal-action="go-screen-4-checkin">
        Check-in từ Booking (Màn hình 4)
      </button>
      <button type="button" class="btn btn-outline" data-modal-action="go-screen-1-book">
        Đặt phòng mới (Màn hình 1)
      </button>
      <button type="button" class="btn btn-secondary" data-modal-action="go-screen-7">
        Buồng phòng (Màn hình 7)
      </button>
    </div>
  `;
}

function renderHousekeepingRoomSection(state, room, roomType, historicalStay = null) {
  const logs = (state?.housekeepingLogs || [])
    .filter((l) => l.roomId === room.roomId)
    .slice()
    .sort((a, b) => String(b.loggedAt).localeCompare(String(a.loggedAt)))
    .slice(0, 3);

  const guidanceByStatus = {
    [RoomStatus.TRONG_BAN]:
      'Phòng đang ở trạng thái Trống bẩn sau khi khách trả/đổi phòng. Theo BR-11 & SMD-01, cần điều phối nhân viên dọn phòng (TRONG_BAN → DANG_DON → TRONG_SACH) trước khi đón khách mới.',
    [RoomStatus.DANG_DON]:
      'Nhân viên buồng phòng đang vệ sinh phòng. Sau khi kiểm tra đạt chuẩn, chuyển sang Trống sạch tại Màn hình 7.',
    [RoomStatus.BAO_TRI]:
      'Phòng đang tạm ngưng khai thác để Bảo trì kỹ thuật (không tính vào quỹ phòng bán). Khi sửa xong cần nghiệm thu chuyển sang Trống bẩn/Trống sạch tại Màn hình 7.',
  };

  let historicalHtml = '';
  if (historicalStay) {
    const booking = (state?.bookings || []).find((b) => b.bookingId === historicalStay.bookingId);
    const guest = getPrimaryGuestForStay(state, historicalStay, booking);
    const folio = (state?.folios || []).find((f) => f.stayId === historicalStay.stayId);
    const invoice = folio
      ? (state?.invoices || []).find((i) => i.folioId === folio.folioId)
      : null;

    historicalHtml = `
      <div class="summary-box mb-12">
        <div class="flex-between mb-12">
          <strong>Lịch sử Lưu trú đã trả (${escapeHtml(historicalStay.stayId)})</strong>
          <span class="badge badge-neutral">Đã trả phòng</span>
        </div>
        <div class="summary-row">
          <span class="text-secondary">Khách lưu trú</span>
          <strong>${escapeHtml(guest?.fullName || 'Khách')}</strong>
        </div>
        <div class="summary-row">
          <span class="text-secondary">Mã Booking</span>
          <span class="mono">${escapeHtml(booking?.bookingCode || '—')}</span>
        </div>
        <div class="summary-row">
          <span class="text-secondary">Khoảng lưu trú</span>
          <span class="mono">${escapeHtml(formatDate(historicalStay.checkInDate))} → ${escapeHtml(formatDate(historicalStay.checkOutDate))}</span>
        </div>
        <div class="summary-row">
          <span class="text-secondary">Trả phòng thực tế</span>
          <span class="mono">${escapeHtml(formatDateTime(historicalStay.checkOutTime))}</span>
        </div>
        ${
          invoice
            ? `<div class="summary-row"><span class="text-secondary">Hóa đơn tất toán</span><span class="mono">${escapeHtml(invoice.invoiceNumber)} (${escapeHtml(formatCurrency(invoice.grandTotal))})</span></div>`
            : ''
        }
      </div>
    `;
  }

  return `
    ${historicalHtml}
    <div class="summary-box mb-12">
      <div class="flex-between mb-12">
        <strong>Tình trạng Buồng phòng — P.${escapeHtml(room.roomNumber)} (${escapeHtml(roomType?.name || '')})</strong>
        ${renderBadge(ROOM_STATUS_META[room.status])}
      </div>
      <p class="text-secondary mb-12" style="margin-bottom: 8px;">
        ${escapeHtml(guidanceByStatus[room.status] || '')}
      </p>
      <div class="summary-row">
        <span class="text-secondary">Cập nhật gần nhất</span>
        <span class="mono">${escapeHtml(formatDateTime(room.updatedAt))}</span>
      </div>
    </div>

    <div class="mb-12">
      <strong style="font-size: 13px;">Nhật ký Buồng phòng gần nhất</strong>
      ${
        logs.length === 0
          ? `<p class="text-muted mt-12">Chưa có nhật ký buồng phòng cho phòng ${escapeHtml(room.roomNumber)}.</p>`
          : `<div class="table-wrapper mt-12">
               <table class="data-table">
                 <thead>
                   <tr>
                     <th>Thời gian</th>
                     <th>Chuyển trạng thái</th>
                     <th>Nhân sự</th>
                     <th>Ghi chú</th>
                   </tr>
                 </thead>
                 <tbody>
                   ${logs
                     .map((l) => {
                       const prevMeta = ROOM_STATUS_META[l.previousStatus];
                       const nextMeta = ROOM_STATUS_META[l.newStatus];
                       return `
                         <tr>
                           <td class="mono">${escapeHtml(formatDateTime(l.loggedAt))}</td>
                           <td>${escapeHtml(prevMeta?.label || l.previousStatus)} &rarr; <strong>${escapeHtml(nextMeta?.label || l.newStatus)}</strong></td>
                           <td>${escapeHtml(l.staffName || '—')}</td>
                           <td>${escapeHtml(l.note || '—')}</td>
                         </tr>
                       `;
                     })
                     .join('')}
                 </tbody>
               </table>
             </div>`
      }
    </div>

    <div class="s3-modal-actions">
      <button type="button" class="btn btn-primary" data-modal-action="go-screen-7">
        Chuyển sang Buồng phòng (Màn hình 7)
      </button>
    </div>
  `;
}

function openRoomQuickModal(ctx, { roomId, stayId = null, clickedDate = null }) {
  const state = ctx.getState();
  const room = (state?.rooms || []).find((r) => r.roomId === roomId);
  if (!room) return;

  const roomType = (state?.roomTypes || []).find((rt) => rt.roomTypeId === room.roomTypeId) || null;
  const activeStay =
    (state?.stays || []).find((s) => s.roomId === room.roomId && isStayActive(s)) || null;
  const clickedStay = stayId
    ? (state?.stays || []).find((s) => s.stayId === stayId) || null
    : null;

  const isViewingHistoricalStay = Boolean(clickedStay && !isStayActive(clickedStay));
  const targetActiveStay =
    clickedStay && isStayActive(clickedStay) ? clickedStay : activeStay;

  let contentHtml = '';
  let modalTitle = `Phòng ${room.roomNumber} (${roomType?.name || ''})`;

  if (!isViewingHistoricalStay && room.status === RoomStatus.CO_KHACH && targetActiveStay) {
    modalTitle = `Phòng ${room.roomNumber} (${roomType?.name || ''}) — Đang có khách`;
    contentHtml = renderActiveStaySection(state, room, roomType, targetActiveStay, ctx);
  } else if (room.status === RoomStatus.TRONG_SACH) {
    modalTitle = `Phòng ${room.roomNumber} (${roomType?.name || ''}) — Trống sạch`;
    const histHtml = isViewingHistoricalStay
      ? renderHousekeepingRoomSection(state, room, roomType, clickedStay).split('<div class="summary-box mb-12">')[1]
      : '';
    contentHtml =
      (isViewingHistoricalStay && histHtml
        ? `<div class="summary-box mb-12">${histHtml.split('<div class="s3-modal-actions">')[0]}`
        : '') + renderCleanRoomSection(state, room, roomType, clickedDate, ctx);
  } else {
    modalTitle = `Phòng ${room.roomNumber} (${roomType?.name || ''}) — ${ROOM_STATUS_META[room.status]?.label || room.status}`;
    contentHtml = renderHousekeepingRoomSection(
      state,
      room,
      roomType,
      isViewingHistoricalStay ? clickedStay : null
    );
  }

  openModal({
    title: modalTitle,
    size: 'lg',
    contentHtml,
    footerHtml: `<button type="button" class="btn btn-secondary btn-sm" data-modal-action="close">Đóng</button>`,
    onMount(modalEl, close) {
      const closeBtn = modalEl.querySelector('[data-modal-action="close"]');
      if (closeBtn) closeBtn.addEventListener('click', close);

      // Radio selection highlight for Clean Room -> Check-in booking picker
      const pickList = modalEl.querySelector('#s3-booking-pick-list');
      if (pickList) {
        pickList.addEventListener('change', () => {
          pickList.querySelectorAll('.s3-booking-pick-item').forEach((item) => {
            const input = item.querySelector('input[type="radio"]');
            item.classList.toggle('is-selected', Boolean(input?.checked));
          });
        });
      }

      // Navigation handlers
      modalEl.querySelector('[data-modal-action="go-screen-5"]')?.addEventListener('click', () => {
        close();
        ctx.navigate('screen-5', {
          stayId: targetActiveStay?.stayId,
          roomId: room.roomId,
        });
      });

      modalEl.querySelector('[data-modal-action="go-screen-6"]')?.addEventListener('click', () => {
        close();
        ctx.navigate('screen-6', {
          stayId: targetActiveStay?.stayId,
          roomId: room.roomId,
        });
      });

      modalEl
        .querySelector('[data-modal-action="go-screen-4-residence"]')
        ?.addEventListener('click', () => {
          close();
          ctx.navigate('screen-4', {
            tab: 'stay-ops',
            stayId: targetActiveStay?.stayId,
          });
        });

      modalEl
        .querySelector('[data-modal-action="go-screen-4-change"]')
        ?.addEventListener('click', () => {
          close();
          ctx.navigate('screen-4', {
            tab: 'change-room',
            stayId: targetActiveStay?.stayId,
          });
        });

      modalEl
        .querySelector('[data-modal-action="go-screen-4-checkin"]')
        ?.addEventListener('click', () => {
          const picked = modalEl.querySelector('input[name="s3PickBooking"]:checked')?.value || '';
          close();
          ctx.navigate('screen-4', {
            tab: 'checkin',
            bookingId: picked || undefined,
            roomId: room.roomId,
            date: clickedDate || undefined,
          });
        });

      modalEl
        .querySelector('[data-modal-action="go-screen-1-book"]')
        ?.addEventListener('click', () => {
          close();
          ctx.navigate('screen-1', {
            roomTypeId: room.roomTypeId,
            checkInDate: clickedDate || ctx.getNowDate(),
          });
        });

      modalEl.querySelectorAll('[data-modal-action="go-screen-7"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          close();
          ctx.navigate('screen-7', {
            tab: 'housekeeping',
            roomId: room.roomId,
          });
        });
      });

      // Quick inline Change Room panel (UC-04, BR-11)
      const changePanel = modalEl.querySelector('#s3-change-room-panel');
      const toggleChangeBtn = modalEl.querySelector('[data-modal-action="toggle-change-room"]');
      const cancelChangeBtn = modalEl.querySelector('[data-modal-action="cancel-change-room"]');
      const changeForm = modalEl.querySelector('#s3-quick-change-room-form');
      const newRoomSelect = modalEl.querySelector('#s3-new-room-select');
      const reasonInput = modalEl.querySelector('#s3-change-reason');
      const previewEl = modalEl.querySelector('#s3-change-room-preview');
      const modalBanner = modalEl.querySelector('#s3-modal-error-banner');

      if (toggleChangeBtn && changePanel) {
        toggleChangeBtn.addEventListener('click', () => {
          changePanel.hidden = !changePanel.hidden;
          if (!changePanel.hidden && newRoomSelect) {
            newRoomSelect.focus();
          }
        });
      }

      if (cancelChangeBtn && changePanel) {
        cancelChangeBtn.addEventListener('click', () => {
          changePanel.hidden = true;
          clearFieldErrors(changePanel);
          clearErrorBanner(modalBanner);
        });
      }

      if (newRoomSelect && previewEl && targetActiveStay) {
        newRoomSelect.addEventListener('change', () => {
          clearFieldErrors(changeForm);
          clearErrorBanner(modalBanner);
          previewEl.textContent = computeChangeRoomPreviewText(
            ctx.getState(),
            targetActiveStay,
            newRoomSelect.value,
            ctx.getNow()
          );
        });
      }

      if (reasonInput) {
        reasonInput.addEventListener('input', () => {
          reasonInput.classList.remove('is-invalid');
          reasonInput.removeAttribute('aria-invalid');
          const errEl = changeForm?.querySelector('[data-field-error="reason"]');
          if (errEl) {
            errEl.textContent = '';
            errEl.classList.remove('is-visible');
          }
        });
      }

      if (changeForm && targetActiveStay) {
        changeForm.addEventListener('submit', (ev) => {
          ev.preventDefault();
          const newRoomId = newRoomSelect ? newRoomSelect.value : '';
          const reason = reasonInput ? reasonInput.value : '';

          if (!newRoomId) {
            const err = new Error('Vui lòng chọn phòng mới để chuyển sang.');
            err.code = 'ROOM_REQUIRED';
            err.field = 'newRoomId';
            applyDomainError(changeForm, modalBanner, err);
            return;
          }

          try {
            const result = ctx.commit((draft) =>
              StayService.changeRoom(
                draft,
                targetActiveStay.stayId,
                newRoomId,
                reason,
                ctx.getNow()
              )
            );
            close();
            showToast(
              `Đã đổi phòng P.${result.oldRoom.roomNumber} → P.${result.newRoom.roomNumber} (${result.oldRoom.roomNumber} chuyển Trống bẩn theo BR-11).`,
              'success',
              { title: 'Đổi phòng thành công' }
            );
          } catch (err) {
            applyDomainError(changeForm, modalBanner, err);
          }
        });
      }
    },
  });
}

function renderRoomRackGridHtml(rackData) {
  if (rackData.filteredRoomsCount === 0) {
    return `
      <div class="card">
        <div class="card-body table-empty">
          <p class="mb-12"><strong>Không có phòng nào khớp bộ lọc hiện tại.</strong></p>
          <button type="button" class="btn btn-primary btn-sm" id="s3-empty-reset-btn">
            Xóa bộ lọc &amp; Xem đủ 20 phòng
          </button>
        </div>
      </div>
    `;
  }

  const headerCellsHtml = `
    <div class="room-rack-header-cell is-room-col" style="grid-column: 1; grid-row: 1;">
      <span>Phòng / Hạng phòng</span>
      <span class="rack-hdr-occ">${rackData.filteredRoomsCount}/${rackData.totalRoomsCount} phòng</span>
    </div>
    ${rackData.days
      .map((day) => {
        const classes = ['room-rack-header-cell'];
        if (day.isToday) classes.push('is-today');
        if (day.isWeekend) classes.push('is-weekend');
        const pill = day.isToday
          ? '<span class="rack-hdr-pill rack-hdr-pill--today">Hôm nay</span>'
          : day.isWeekend
            ? '<span class="rack-hdr-pill rack-hdr-pill--weekend">CT ×1.2</span>'
            : '';
        return `
          <div
            class="${classes.join(' ')}"
            style="grid-column: ${2 + day.index}; grid-row: 1;"
            title="${escapeHtml(day.dayLabel)} ${escapeHtml(formatDate(day.date))}${day.isWeekend ? ' (Đêm cuối tuần BR-08)' : ''}"
          >
            <div class="rack-hdr-top">
              <span>${escapeHtml(day.dayLabel)}</span>
              ${pill}
            </div>
            <div class="rack-hdr-date">${escapeHtml(day.shortDate)}</div>
            <div class="rack-hdr-occ">${day.occupiedCount}/${rackData.totalRoomsCount} ở</div>
          </div>
        `;
      })
      .join('')}
  `;

  let currentGridRow = 2;
  const rowsHtml = [];

  for (const group of rackData.floorGroups) {
    const rt = group.roomType;
    const floorRowIdx = currentGridRow;
    currentGridRow += 1;

    const statusSummaryParts = [
      group.statusCounts[RoomStatus.TRONG_SACH]
        ? `${group.statusCounts[RoomStatus.TRONG_SACH]} Trống sạch`
        : '',
      group.statusCounts[RoomStatus.CO_KHACH]
        ? `${group.statusCounts[RoomStatus.CO_KHACH]} Có khách`
        : '',
      group.statusCounts[RoomStatus.TRONG_BAN]
        ? `${group.statusCounts[RoomStatus.TRONG_BAN]} Trống bẩn`
        : '',
      group.statusCounts[RoomStatus.DANG_DON]
        ? `${group.statusCounts[RoomStatus.DANG_DON]} Đang dọn`
        : '',
      group.statusCounts[RoomStatus.BAO_TRI]
        ? `${group.statusCounts[RoomStatus.BAO_TRI]} Bảo trì`
        : '',
    ].filter(Boolean);

    rowsHtml.push(`
      <div class="room-rack-floor-row" style="grid-row: ${floorRowIdx};">
        <div class="room-rack-floor-sticky">
          <span>Tầng ${escapeHtml(group.floor)} — ${escapeHtml(rt?.name || '')} (${escapeHtml(rt?.code || '')})</span>
          <span class="badge badge-neutral">${escapeHtml(formatCurrency(rt?.basePrice || 0))}/đêm</span>
          <span class="badge badge-primary">Còn bán hôm nay: ${escapeHtml(group.availableToday)} phòng</span>
          ${
            group.pendingCheckInCount > 0
              ? `<span class="badge badge-warning">${escapeHtml(group.pendingCheckInCount)} đơn chờ Check-in</span>`
              : ''
          }
          <span class="text-muted" style="font-weight: 500;">${escapeHtml(statusSummaryParts.join(' • '))}</span>
        </div>
      </div>
    `);

    for (const row of group.rows) {
      const { room, roomType, bars, laneCount } = row;
      const rIdx = currentGridRow;
      currentGridRow += 1;
      const statusMeta = ROOM_STATUS_META[room.status];
      const borderCls = ROOM_STATUS_BORDER_CLASS[room.status] || '';
      const rowMinHeightStyle = laneCount > 1 ? `min-height: ${50 * laneCount}px;` : '';

      rowsHtml.push(`
        <button
          type="button"
          class="room-rack-room-cell ${borderCls}"
          style="grid-column: 1; grid-row: ${rIdx}; ${rowMinHeightStyle}"
          data-rack-room-id="${escapeHtml(room.roomId)}"
          title="Phòng ${escapeHtml(room.roomNumber)} (${escapeHtml(roomType?.name || '')}) — ${escapeHtml(statusMeta.label)}"
        >
          <span class="rack-room-id">
            <span class="rack-room-num">P.${escapeHtml(room.roomNumber)}</span>
            <span class="rack-room-type-sub">${escapeHtml(roomType?.name || '')} • T${escapeHtml(room.floor)}</span>
          </span>
          ${renderBadge(statusMeta)}
        </button>
      `);

      for (const day of rackData.days) {
        const cellClasses = ['room-rack-cell'];
        if (day.isToday) cellClasses.push('room-rack-cell--today');
        if (day.isWeekend) cellClasses.push('room-rack-cell--weekend');
        if (room.status === RoomStatus.BAO_TRI && day.date >= rackData.todayDate) {
          cellClasses.push('room-rack-cell--maint');
        }

        const affordance =
          room.status === RoomStatus.TRONG_SACH
            ? '+'
            : room.status === RoomStatus.BAO_TRI
              ? '!'
              : '&bull;';

        rowsHtml.push(`
          <button
            type="button"
            class="${cellClasses.join(' ')}"
            style="grid-column: ${2 + day.index}; grid-row: ${rIdx}; ${rowMinHeightStyle}"
            data-rack-room-id="${escapeHtml(room.roomId)}"
            data-rack-date="${escapeHtml(day.date)}"
            aria-label="Phòng ${escapeHtml(room.roomNumber)} ngày ${escapeHtml(formatDate(day.date))}"
            title="Phòng ${escapeHtml(room.roomNumber)} • ${escapeHtml(formatDate(day.date))} (${escapeHtml(statusMeta.label)}) — Click để thao tác"
          >
            <span class="rack-cell-affordance" aria-hidden="true">${affordance}</span>
          </button>
        `);
      }

      for (const bar of bars) {
        const barClasses = ['rack-stay-bar'];
        if (bar.active) barClasses.push('is-active');
        else barClasses.push('is-checked-out');
        if (bar.isOverdue) barClasses.push('is-overdue');
        if (bar.continuesLeft) barClasses.push('continues-left');
        if (bar.continuesRight) barClasses.push('continues-right');

        const guestName = bar.guest?.fullName || 'Khách lưu trú';
        const codeLabel = bar.booking?.bookingCode || bar.stay.stayId;
        const flagHtml = !bar.active
          ? '<span class="rack-stay-flag rack-stay-flag--done">Đã trả</span>'
          : bar.isOverdue
            ? '<span class="rack-stay-flag rack-stay-flag--overdue">Quá hạn CA</span>'
            : bar.isPendingDeclaration
              ? '<span class="rack-stay-flag rack-stay-flag--pending">Chờ CA</span>'
              : '';

        const laneTop = 5 + bar.lane * 46;
        const barStyle = `grid-column: ${bar.gridColStart} / ${bar.gridColEnd}; grid-row: ${rIdx}; margin-top: ${laneTop}px;`;
        const tooltip = `${bar.stay.stayId} | ${guestName} | P.${room.roomNumber} | ${codeLabel} | ${formatDate(bar.stay.checkInDate)} → ${formatDate(bar.stay.checkOutDate)} (${bar.totalNights} đêm) | Click để mở thao tác nhanh`;

        rowsHtml.push(`
          <button
            type="button"
            class="${barClasses.join(' ')}"
            style="${barStyle}"
            data-rack-stay-id="${escapeHtml(bar.stay.stayId)}"
            data-rack-room-id="${escapeHtml(room.roomId)}"
            title="${escapeHtml(tooltip)}"
          >
            <span class="rack-stay-bar-top">
              <span class="rack-stay-guest">${bar.continuesLeft ? '&lsaquo; ' : ''}${escapeHtml(guestName)}${bar.continuesRight ? ' &rsaquo;' : ''}</span>
              ${flagHtml}
            </span>
            <span class="rack-stay-meta">P.${escapeHtml(room.roomNumber)} &middot; ${escapeHtml(codeLabel)} &middot; ${bar.totalNights}Đ</span>
          </button>
        `);
      }
    }
  }

  return `
    <div class="room-rack-wrapper">
      <div
        class="room-rack-grid"
        id="s3-room-rack-grid"
        style="--rack-days: ${rackData.daysCount};"
        role="region"
        aria-label="Lưới lịch phòng theo ngày"
      >
        ${headerCellsHtml}
        ${rowsHtml.join('')}
      </div>
    </div>
  `;
}

export function render(container, ctx) {
  const state = ctx.getState();
  const routeParams = typeof ctx.getRouteParams === 'function' ? ctx.getRouteParams() : {};

  if (routeParams.startDate) {
    try {
      const parsed = DateRange.parseDate(routeParams.startDate);
      uiState.startDate = parsed;
      uiState.rawStartDateInput = parsed;
    } catch {
      // Bỏ qua nếu routeParam startDate không hợp lệ
    }
  }

  const nowIso = ctx.getNow();
  const todayDate = ctx.getNowDate();
  const rooms = state?.rooms || [];
  const stays = state?.stays || [];
  const activeStays = stays.filter(isStayActive);
  const confirmedBookings = getConfirmedBookings(state);
  const holdBookings = (state?.bookings || []).filter(
    (b) => b.status === BookingStatus.TAM_GIU
  );

  const occupiedCount = rooms.filter((r) => r.status === RoomStatus.CO_KHACH).length;
  const cleanCount = rooms.filter((r) => r.status === RoomStatus.TRONG_SACH).length;
  const dirtyOrCleaningCount = rooms.filter(
    (r) => r.status === RoomStatus.TRONG_BAN || r.status === RoomStatus.DANG_DON
  ).length;
  const maintCount = rooms.filter((r) => r.status === RoomStatus.BAO_TRI).length;
  const occupancyPct = rooms.length > 0 ? Math.round((occupiedCount / rooms.length) * 100) : 0;

  const overdueDeclCount = activeStays.filter((s) =>
    ComplianceService.isDeclarationOverdue(s, nowIso)
  ).length;
  const pendingDeclCount = activeStays.filter((s) => !s.residenceDeclared).length;

  let rackData;
  let toolbarError = null;
  try {
    rackData = buildRoomRackData(state, {
      startDate: uiState.startDate,
      daysCount: uiState.daysCount,
      todayDate,
      nowIso,
      roomTypeFilter: uiState.roomTypeFilter,
      statusFilter: uiState.statusFilter,
      searchQuery: uiState.searchQuery,
    });
  } catch (err) {
    toolbarError = err;
    rackData = buildRoomRackData(state, {
      startDate: DEFAULT_RACK_START_DATE,
      daysCount: uiState.daysCount,
      todayDate,
      nowIso,
      roomTypeFilter: uiState.roomTypeFilter,
      statusFilter: uiState.statusFilter,
      searchQuery: uiState.searchQuery,
    });
  }

  const pendingQueue = getPendingQueueBookings(state);
  const guestMap = new Map((state?.guests || []).map((g) => [g.guestId, g]));
  const roomTypeMap = new Map((state?.roomTypes || []).map((rt) => [rt.roomTypeId, rt]));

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

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Đang có khách (CO_KHACH)</div>
        <div class="kpi-value">${occupiedCount} / ${rooms.length} phòng</div>
        <div class="kpi-meta">Công suất tức thời ${occupancyPct}% quỹ phòng</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Sẵn sàng đón khách (TRONG_SACH)</div>
        <div class="kpi-value">${cleanCount} phòng</div>
        <div class="kpi-meta">${dirtyOrCleaningCount} đang dọn/bẩn &bull; ${maintCount} bảo trì</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Đơn chờ Check-in (BR-02)</div>
        <div class="kpi-value">${confirmedBookings.length} đơn xác nhận</div>
        <div class="kpi-meta">${holdBookings.length} đơn Tạm giữ 15p chưa gán phòng</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Khai báo lưu trú CA (BR-10)</div>
        <div class="kpi-value" style="${overdueDeclCount > 0 ? 'color: #DC2626;' : ''}">
          ${overdueDeclCount > 0 ? `${overdueDeclCount} quá hạn` : `${pendingDeclCount} chờ gửi`}
        </div>
        <div class="kpi-meta">${activeStays.length} lượt lưu trú đang ở (23:00 / 08:00)</div>
      </div>
    </div>

    <div class="card s3-toolbar-card">
      <div class="card-body">
        <div id="s3-toolbar-error-banner" hidden></div>
        <div class="s3-toolbar-grid">
          <div class="s3-filter-item s3-filter-item--date">
            <label class="s3-filter-label" for="s3-start-date">Ngày bắt đầu hiển thị</label>
            <div class="s3-date-nav-group">
              <button type="button" class="btn btn-outline btn-sm" id="s3-prev-btn" title="Lùi 7 ngày">&lsaquo; 7N</button>
              <input
                type="date"
                id="s3-start-date"
                name="startDate"
                data-field="startDate"
                class="form-control"
                value="${escapeHtml(uiState.rawStartDateInput)}"
              >
              <button type="button" class="btn btn-outline btn-sm" id="s3-next-btn" title="Tiến 7 ngày">7N &rsaquo;</button>
              <button type="button" class="btn btn-secondary btn-sm" id="s3-today-btn" title="Chuyển về ngày hiện tại trên đồng hồ mô phỏng">Hôm nay</button>
            </div>
            <div class="field-error" data-field-error="startDate"></div>
          </div>

          <div class="s3-filter-item s3-filter-item--days">
            <span class="s3-filter-label">Số ngày hiển thị</span>
            <div class="s3-segmented" role="group" aria-label="Chọn số ngày hiển thị">
              ${ALLOWED_DAY_COUNTS.map(
                (cnt) => `
                  <button
                    type="button"
                    class="s3-seg-btn ${uiState.daysCount === cnt ? 'is-active' : ''}"
                    data-days-option="${cnt}"
                    aria-pressed="${uiState.daysCount === cnt ? 'true' : 'false'}"
                  >${cnt} ngày</button>
                `
              ).join('')}
            </div>
          </div>

          <div class="s3-filter-item s3-filter-item--select">
            <label class="s3-filter-label" for="s3-filter-roomtype">Hạng phòng</label>
            <select id="s3-filter-roomtype" class="form-select" style="height: 34px; padding: 4px 9px;">
              <option value="ALL" ${uiState.roomTypeFilter === 'ALL' ? 'selected' : ''}>Tất cả hạng (20 phòng)</option>
              ${(state?.roomTypes || [])
                .map(
                  (rt) =>
                    `<option value="${escapeHtml(rt.roomTypeId)}" ${uiState.roomTypeFilter === rt.roomTypeId ? 'selected' : ''}>${escapeHtml(rt.name)} (${escapeHtml(rt.code)})</option>`
                )
                .join('')}
            </select>
          </div>

          <div class="s3-filter-item s3-filter-item--select">
            <label class="s3-filter-label" for="s3-filter-status">Trạng thái buồng</label>
            <select id="s3-filter-status" class="form-select" style="height: 34px; padding: 4px 9px;">
              <option value="ALL" ${uiState.statusFilter === 'ALL' ? 'selected' : ''}>Tất cả trạng thái</option>
              ${Object.values(RoomStatus)
                .map(
                  (st) =>
                    `<option value="${escapeHtml(st)}" ${uiState.statusFilter === st ? 'selected' : ''}>${escapeHtml(ROOM_STATUS_META[st].label)}</option>`
                )
                .join('')}
            </select>
          </div>

          <div class="s3-filter-item s3-filter-item--search">
            <label class="s3-filter-label" for="s3-filter-search">Tìm phòng / khách / mã đơn</label>
            <div class="s3-date-nav-group">
              <input
                type="search"
                id="s3-filter-search"
                class="form-control"
                placeholder="VD: 101, An, BK-202612..."
                value="${escapeHtml(uiState.searchQuery)}"
              >
              <button type="button" class="btn btn-outline btn-sm" id="s3-reset-filters-btn">Đặt lại</button>
            </div>
          </div>
        </div>

        <div class="s3-toolbar-footer">
          <div class="s3-legend-list">
            ${Object.values(ROOM_STATUS_META)
              .map(
                (m) => `
                  <span class="s3-legend-item">
                    <span class="status-dot ${escapeHtml(m.dotClass)}" aria-hidden="true"></span>
                    <span>${escapeHtml(m.label)}</span>
                  </span>
                `
              )
              .join('')}
            <span class="s3-legend-item">
              <span class="s3-legend-swatch s3-legend-swatch--today" aria-hidden="true"></span>
              <span>Hôm nay (${escapeHtml(formatDate(todayDate))})</span>
            </span>
            <span class="s3-legend-item">
              <span class="s3-legend-swatch s3-legend-swatch--weekend" aria-hidden="true"></span>
              <span>Cuối tuần T6/T7 (&times;1.20)</span>
            </span>
          </div>
          <span class="text-muted" style="font-size: 12px;">
            Khoảng nửa mở <code>[a, b)</code>: trả phòng &amp; nhận phòng cùng ngày nằm kế tiếp nhau, click ô/thanh để thao tác nhanh.
          </span>
        </div>
      </div>
    </div>

    ${
      pendingQueue.length > 0
        ? `<div class="s3-pending-strip" aria-label="Đơn đặt phòng chờ nhận phòng">
             <span class="s3-pending-title">
               <span class="badge badge-primary">BR-02</span>
               Đơn chờ xếp phòng (${pendingQueue.length}):
             </span>
             <div class="s3-pending-chips">
               ${pendingQueue
                 .map((bk) => {
                   const g = guestMap.get(bk.guestId);
                   const rt = roomTypeMap.get(bk.roomTypeId);
                   const bMeta = BOOKING_STATUS_META[bk.status];
                   return `
                     <button
                       type="button"
                       class="s3-pending-chip"
                       data-pending-booking-id="${escapeHtml(bk.bookingId)}"
                       data-pending-status="${escapeHtml(bk.status)}"
                       title="Click để mở ${bk.status === BookingStatus.DA_XAC_NHAN ? 'Nhận phòng (Màn hình 4)' : 'Quản lý Đặt phòng (Màn hình 2)'}"
                     >
                       <strong class="mono">${escapeHtml(bk.bookingCode)}</strong>
                       <span>${escapeHtml(g?.fullName || 'Khách')}</span>
                       <span class="text-muted">${escapeHtml(rt?.name || '')}${bk.roomQuantity > 1 ? ` &times;${bk.roomQuantity}` : ''} (${escapeHtml(formatDate(bk.checkInDate).slice(0, 5))}&rarr;${escapeHtml(formatDate(bk.checkOutDate).slice(0, 5))})</span>
                       ${renderBadge(bMeta)}
                     </button>
                   `;
                 })
                 .join('')}
             </div>
           </div>`
        : ''
    }

    ${renderRoomRackGridHtml(rackData)}
  `;

  if (toolbarError) {
    renderErrorBanner('#s3-toolbar-error-banner', toolbarError);
    setFieldError('startDate', toolbarError.message, container);
  }

  attachEvents(container, ctx);
}

function attachEvents(container, ctx) {
  const startDateInput = container.querySelector('#s3-start-date');
  const prevBtn = container.querySelector('#s3-prev-btn');
  const nextBtn = container.querySelector('#s3-next-btn');
  const todayBtn = container.querySelector('#s3-today-btn');
  const roomTypeSelect = container.querySelector('#s3-filter-roomtype');
  const statusSelect = container.querySelector('#s3-filter-status');
  const searchInput = container.querySelector('#s3-filter-search');
  const resetFiltersBtn = container.querySelector('#s3-reset-filters-btn');
  const emptyResetBtn = container.querySelector('#s3-empty-reset-btn');
  const toolbarBanner = container.querySelector('#s3-toolbar-error-banner');

  if (startDateInput) {
    startDateInput.addEventListener('change', (ev) => {
      const rawVal = String(ev.target.value || '').trim();
      uiState.rawStartDateInput = rawVal;
      try {
        const parsed = DateRange.parseDate(rawVal);
        uiState.startDate = parsed;
        uiState.rawStartDateInput = parsed;
        clearFieldErrors(container);
        clearErrorBanner(toolbarBanner);
        render(container, ctx);
      } catch (err) {
        const domainErr = new Error(
          rawVal
            ? `Ngày bắt đầu "${rawVal}" không hợp lệ. Vui lòng chọn ngày chuẩn YYYY-MM-DD.`
            : 'Vui lòng chọn ngày bắt đầu hiển thị lịch.'
        );
        domainErr.code = 'INVALID_START_DATE';
        domainErr.field = 'startDate';
        applyDomainError(container, toolbarBanner, domainErr);
      }
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      uiState.startDate = DateRange.addDays(uiState.startDate, -7);
      uiState.rawStartDateInput = uiState.startDate;
      render(container, ctx);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      uiState.startDate = DateRange.addDays(uiState.startDate, 7);
      uiState.rawStartDateInput = uiState.startDate;
      render(container, ctx);
    });
  }

  if (todayBtn) {
    todayBtn.addEventListener('click', () => {
      uiState.startDate = ctx.getNowDate();
      uiState.rawStartDateInput = uiState.startDate;
      render(container, ctx);
    });
  }

  container.querySelectorAll('[data-days-option]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextDays = Number(btn.getAttribute('data-days-option'));
      if (ALLOWED_DAY_COUNTS.includes(nextDays) && nextDays !== uiState.daysCount) {
        uiState.daysCount = nextDays;
        render(container, ctx);
      }
    });
  });

  if (roomTypeSelect) {
    roomTypeSelect.addEventListener('change', (ev) => {
      uiState.roomTypeFilter = ev.target.value || 'ALL';
      render(container, ctx);
    });
  }

  if (statusSelect) {
    statusSelect.addEventListener('change', (ev) => {
      uiState.statusFilter = ev.target.value || 'ALL';
      render(container, ctx);
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (ev) => {
      uiState.searchQuery = ev.target.value || '';
      const caretPos = ev.target.selectionStart;
      render(container, ctx);
      const nextInput = container.querySelector('#s3-filter-search');
      if (nextInput) {
        nextInput.focus();
        if (typeof caretPos === 'number') {
          nextInput.setSelectionRange(caretPos, caretPos);
        }
      }
    });
  }

  const handleResetFilters = () => {
    uiState.startDate = DEFAULT_RACK_START_DATE;
    uiState.rawStartDateInput = DEFAULT_RACK_START_DATE;
    uiState.daysCount = DEFAULT_RACK_DAYS;
    uiState.roomTypeFilter = 'ALL';
    uiState.statusFilter = 'ALL';
    uiState.searchQuery = '';
    render(container, ctx);
  };

  if (resetFiltersBtn) resetFiltersBtn.addEventListener('click', handleResetFilters);
  if (emptyResetBtn) emptyResetBtn.addEventListener('click', handleResetFilters);

  container.querySelectorAll('[data-pending-booking-id]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const bookingId = chip.getAttribute('data-pending-booking-id');
      const status = chip.getAttribute('data-pending-status');
      if (status === BookingStatus.DA_XAC_NHAN) {
        ctx.navigate('screen-4', { tab: 'checkin', bookingId });
      } else {
        ctx.navigate('screen-2', { bookingId });
      }
    });
  });

  const rackGrid = container.querySelector('#s3-room-rack-grid');
  if (rackGrid) {
    rackGrid.addEventListener('click', (ev) => {
      const stayBar = ev.target.closest('[data-rack-stay-id]');
      if (stayBar) {
        const stayId = stayBar.getAttribute('data-rack-stay-id');
        const roomId = stayBar.getAttribute('data-rack-room-id');
        openRoomQuickModal(ctx, { roomId, stayId });
        return;
      }

      const cellOrRoom = ev.target.closest('[data-rack-room-id]');
      if (cellOrRoom) {
        const roomId = cellOrRoom.getAttribute('data-rack-room-id');
        const clickedDate = cellOrRoom.getAttribute('data-rack-date') || null;
        openRoomQuickModal(ctx, { roomId, clickedDate });
      }
    });
  }
}

export function onClockChange(container, ctx) {
  render(container, ctx);
}
