/**
 * screen7.js — Màn hình 7: Bảng Điều khiển Buồng phòng (Housekeeping) & Hồ sơ Khách (TASK-48).
 * Phụ trách: Nguyễn Hoài Quân (Cụm 4: UC-07, UC-08 | BR-10, BR-11, SMD-01).
 */

import { RoomStatus } from '../../domain/SeedData.js';
import {
  changeRoomStatus,
  getHousekeepingLogs,
  listRoomsByStatus,
} from '../../domain/HousekeepingService.js';
import {
  createGuest,
  getGuestById,
  getGuestStayHistory,
  searchGuests,
  updateGuest,
  validateGuestIdentity,
} from '../../domain/GuestService.js';
import {
  ROOM_STATUS_META,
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
  showToast,
} from '../UiUtils.js';

export const meta = {
  id: 'screen-7',
  numberLabel: '07',
  moduleName: 'screen7.js',
  navTitle: 'Buồng phòng & Hồ sơ Khách',
  subtitle:
    'Bảng điều phối Housekeeping (SMD-01) và quản lý hồ sơ CCCD/Passport + lịch sử lưu trú của khách',
  cluster: 'Cụm 4: Buồng phòng & Khách hàng',
  owner: 'Nguyễn Hoài Quân',
  useCases: ['UC-07', 'UC-08'],
  rules: ['BR-10', 'BR-11', 'SMD-01'],
  description:
    'Cập nhật trạng thái buồng phòng theo vòng đời SMD-01 (TRONG_BAN -> DANG_DON -> TRONG_SACH, BAO_TRI, chặn chuyển trực tiếp CO_KHACH -> BAO_TRI), xem nhật ký buồng phòng và tra cứu/cập nhật hồ sơ khách lưu trú.',
};

const ROOM_STATUS_ORDER = [
  RoomStatus.TRONG_SACH,
  RoomStatus.CO_KHACH,
  RoomStatus.TRONG_BAN,
  RoomStatus.DANG_DON,
  RoomStatus.BAO_TRI,
];

const GUEST_TYPE_LABELS = Object.freeze({
  KHACH_LE: 'Khách lẻ',
  KHACH_DOAN: 'Khách đoàn',
});

const uiState = {
  activeTab: 'housekeeping', // 'housekeeping' | 'guests'
  statusFilter: 'ALL',
  logRoomFilter: 'ALL',
  staffName: 'Nguyễn Hoài Quân',
  guestKeyword: '',
  selectedGuestId: null,
  formMode: 'create', // 'create' | 'edit'
  editingGuestId: null,
  guestDraft: {
    fullName: '',
    idType: 'CCCD',
    idNumber: '',
    nationality: 'Việt Nam',
    phone: '',
    email: '',
    guestType: 'KHACH_LE',
  },
};

function resetGuestDraft() {
  uiState.formMode = 'create';
  uiState.editingGuestId = null;
  uiState.guestDraft = {
    fullName: '',
    idType: 'CCCD',
    idNumber: '',
    nationality: 'Việt Nam',
    phone: '',
    email: '',
    guestType: 'KHACH_LE',
  };
}

function loadGuestIntoDraft(guest) {
  uiState.formMode = 'edit';
  uiState.editingGuestId = guest.guestId;
  uiState.guestDraft = {
    fullName: guest.fullName || '',
    idType: guest.idType || 'CCCD',
    idNumber: guest.idNumber || '',
    nationality: guest.nationality || 'Việt Nam',
    phone: guest.phone || '',
    email: guest.email || '',
    guestType: guest.guestType || 'KHACH_LE',
  };
}

function getRoomTypeMap(state) {
  const map = new Map();
  for (const rt of state.roomTypes || []) {
    map.set(rt.roomTypeId, rt);
  }
  return map;
}

function getActiveStayByRoomMap(state) {
  const stays = Array.isArray(state.stays) ? state.stays : [];
  const bookings = Array.isArray(state.bookings) ? state.bookings : [];
  const guests = Array.isArray(state.guests) ? state.guests : [];
  const bookingMap = new Map(bookings.map((b) => [b.bookingId, b]));
  const guestMap = new Map(guests.map((g) => [g.guestId, g]));

  const map = new Map();
  for (const stay of stays) {
    if (stay.checkOutTime) continue;
    const booking = bookingMap.get(stay.bookingId);
    const guest = booking ? guestMap.get(booking.guestId) : null;
    map.set(stay.roomId, {
      stay,
      booking,
      guest,
    });
  }
  return map;
}

function renderRoomActionButtons(room) {
  switch (room.status) {
    case RoomStatus.TRONG_BAN:
      return `
        <button type="button" class="btn btn-primary btn-xs" data-action="room-transition" data-room-id="${escapeHtml(room.roomId)}" data-next-status="${RoomStatus.DANG_DON}">
          Bắt đầu dọn
        </button>
        <button type="button" class="btn btn-outline-danger btn-xs" data-action="room-maintenance" data-room-id="${escapeHtml(room.roomId)}">
          Báo Bảo trì
        </button>
      `;
    case RoomStatus.DANG_DON:
      return `
        <button type="button" class="btn btn-success btn-xs" data-action="room-transition" data-room-id="${escapeHtml(room.roomId)}" data-next-status="${RoomStatus.TRONG_SACH}">
          Hoàn tất dọn
        </button>
        <button type="button" class="btn btn-outline-danger btn-xs" data-action="room-maintenance" data-room-id="${escapeHtml(room.roomId)}">
          Báo Bảo trì
        </button>
      `;
    case RoomStatus.TRONG_SACH:
      return `
        <button type="button" class="btn btn-outline-danger btn-xs" data-action="room-maintenance" data-room-id="${escapeHtml(room.roomId)}">
          Báo Bảo trì
        </button>
      `;
    case RoomStatus.BAO_TRI:
      return `
        <button type="button" class="btn btn-secondary btn-xs" data-action="room-transition" data-room-id="${escapeHtml(room.roomId)}" data-next-status="${RoomStatus.TRONG_BAN}">
          Xong BT → Trống bẩn
        </button>
        <button type="button" class="btn btn-success btn-xs" data-action="room-transition" data-room-id="${escapeHtml(room.roomId)}" data-next-status="${RoomStatus.TRONG_SACH}">
          Xong BT → Trống sạch
        </button>
      `;
    case RoomStatus.CO_KHACH:
      return `
        <button type="button" class="btn btn-outline-danger btn-xs" data-action="room-maintenance" data-room-id="${escapeHtml(room.roomId)}" title="Kiểm tra chặn bảo trì phòng đang có khách (UC-07 / BR-11)">
          Báo Bảo trì
        </button>
        <button type="button" class="btn btn-outline btn-xs" data-action="goto-room-change" data-room-id="${escapeHtml(room.roomId)}">
          Đổi phòng (UC-04)
        </button>
      `;
    default:
      return '<span class="text-muted">—</span>';
  }
}

function renderHousekeepingTab(state) {
  const allRooms = listRoomsByStatus(state, null);
  const filteredRooms =
    uiState.statusFilter === 'ALL'
      ? allRooms
      : listRoomsByStatus(state, uiState.statusFilter);
  const roomTypeMap = getRoomTypeMap(state);
  const activeStayMap = getActiveStayByRoomMap(state);
  const roomNumberMap = new Map(allRooms.map((r) => [r.roomId, r.roomNumber]));

  const statusCardsHtml = ROOM_STATUS_ORDER.map((statusCode) => {
    const metaInfo = ROOM_STATUS_META[statusCode];
    const count = allRooms.filter((r) => r.status === statusCode).length;
    const isActive = uiState.statusFilter === statusCode;
    return `
      <button
        type="button"
        class="kpi-card"
        data-action="filter-room-status"
        data-status="${escapeHtml(statusCode)}"
        style="text-align:left;cursor:pointer;border-color:${isActive ? metaInfo.color : 'var(--border-color)'};box-shadow:${isActive ? `0 0 0 2px ${metaInfo.color}33` : 'var(--shadow-sm)'};"
      >
        <div class="kpi-label flex-between">
          <span>${escapeHtml(metaInfo.label)}</span>
          <span class="status-dot ${escapeHtml(metaInfo.dotClass)}" aria-hidden="true"></span>
        </div>
        <div class="kpi-value">${count} phòng</div>
        <div class="kpi-meta">${isActive ? 'Đang lọc trạng thái này' : 'Nhấn để lọc danh sách'}</div>
      </button>
    `;
  }).join('');

  const rowsHtml =
    filteredRooms.length === 0
      ? `<tr><td colspan="6" class="table-empty">Không có phòng nào ở trạng thái đang chọn.</td></tr>`
      : filteredRooms
          .map((room) => {
            const rt = roomTypeMap.get(room.roomTypeId);
            const statusMeta = ROOM_STATUS_META[room.status] || {
              label: room.status,
              badgeClass: 'badge-neutral',
            };
            const stayInfo = activeStayMap.get(room.roomId);
            const guestHint = stayInfo?.guest
              ? `<div class="text-muted" style="font-size:12px;margin-top:2px;">Khách: <strong>${escapeHtml(stayInfo.guest.fullName)}</strong></div>`
              : '';

            return `
              <tr data-room-row="${escapeHtml(room.roomId)}">
                <td>
                  <strong class="mono" style="font-size:15px;">P.${escapeHtml(room.roomNumber)}</strong>
                  <div class="text-muted" style="font-size:12px;">Tầng ${escapeHtml(room.floor)}</div>
                </td>
                <td>
                  <div><strong>${escapeHtml(rt ? rt.name : room.roomTypeId)}</strong></div>
                  <div class="text-muted mono" style="font-size:12px;">${escapeHtml(rt ? rt.code : '')}</div>
                </td>
                <td>
                  ${renderBadge(statusMeta)}
                  ${guestHint}
                </td>
                <td class="mono" style="font-size:12.5px;">${escapeHtml(formatDateTime(room.updatedAt))}</td>
                <td>
                  <div class="flex-gap-8">${renderRoomActionButtons(room)}</div>
                </td>
              </tr>
            `;
          })
          .join('');

  const logs = getHousekeepingLogs(
    state,
    uiState.logRoomFilter === 'ALL' ? null : uiState.logRoomFilter
  );

  const logsRowsHtml =
    logs.length === 0
      ? `<tr><td colspan="6" class="table-empty">Chưa có nhật ký buồng phòng phù hợp.</td></tr>`
      : logs
          .slice(0, 30)
          .map((log) => {
            const prevMeta = ROOM_STATUS_META[log.previousStatus] || {
              label: log.previousStatus,
              badgeClass: 'badge-neutral',
            };
            const nextMeta = ROOM_STATUS_META[log.newStatus] || {
              label: log.newStatus,
              badgeClass: 'badge-neutral',
            };
            const roomNum = roomNumberMap.get(log.roomId) || log.roomId;
            return `
              <tr>
                <td class="mono">${escapeHtml(log.logId)}</td>
                <td class="mono" style="font-size:12.5px;">${escapeHtml(formatDateTime(log.loggedAt))}</td>
                <td><strong class="mono">P.${escapeHtml(roomNum)}</strong></td>
                <td>
                  <div class="flex-gap-8">
                    ${renderBadge(prevMeta)}
                    <span aria-hidden="true">&rarr;</span>
                    ${renderBadge(nextMeta)}
                  </div>
                </td>
                <td>${escapeHtml(log.staffName)}</td>
                <td>${escapeHtml(log.note)}</td>
              </tr>
            `;
          })
          .join('');

  return `
    <div id="hk-error-banner" class="mb-12" hidden></div>

    <div class="grid-5-kpi mb-16" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px;">
      ${statusCardsHtml}
    </div>

    <div class="card mb-16">
      <div class="card-header">
        <div>
          <h3 class="card-title">Danh sách 20 buồng phòng (101–403) — Vòng đời SMD-01</h3>
          <p class="card-subtitle">
            Luồng chuẩn: <strong>Trống bẩn &rarr; Đang dọn &rarr; Trống sạch</strong>. Không cho phép chuyển trực tiếp <strong>Có khách &rarr; Bảo trì</strong> (BR-11).
          </p>
        </div>
        <div class="flex-gap-8">
          <label class="form-label" for="hk-staff-input" style="margin:0;">Nhân viên:</label>
          <input
            id="hk-staff-input"
            type="text"
            class="form-control"
            style="width:180px;"
            value="${escapeHtml(uiState.staffName)}"
            placeholder="Tên nhân viên buồng phòng"
          />
          <button
            type="button"
            class="btn ${uiState.statusFilter === 'ALL' ? 'btn-primary' : 'btn-outline'} btn-sm"
            data-action="filter-room-status"
            data-status="ALL"
          >
            Tất cả (${allRooms.length})
          </button>
        </div>
      </div>
      <div class="card-body">
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Phòng / Tầng</th>
                <th>Hạng phòng</th>
                <th>Trạng thái hiện tại</th>
                <th>Cập nhật lúc</th>
                <th>Thao tác chuyển trạng thái (SMD-01)</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Nhật ký Buồng phòng (housekeepingLogs)</h3>
          <p class="card-subtitle">Hiển thị lịch sử chuyển trạng thái và lý do bảo trì mới nhất.</p>
        </div>
        <div class="flex-gap-8">
          <label class="form-label" for="hk-log-room-filter" style="margin:0;">Lọc theo phòng:</label>
          <select id="hk-log-room-filter" class="form-select" style="width:170px;">
            <option value="ALL"${uiState.logRoomFilter === 'ALL' ? ' selected' : ''}>Tất cả 20 phòng</option>
            ${allRooms
              .map(
                (r) =>
                  `<option value="${escapeHtml(r.roomId)}"${uiState.logRoomFilter === r.roomId ? ' selected' : ''}>Phòng ${escapeHtml(r.roomNumber)}</option>`
              )
              .join('')}
          </select>
        </div>
      </div>
      <div class="card-body">
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Mã log</th>
                <th>Thời gian</th>
                <th>Phòng</th>
                <th>Chuyển đổi trạng thái</th>
                <th>Nhân viên</th>
                <th>Ghi chú / Lý do</th>
              </tr>
            </thead>
            <tbody>
              ${logsRowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderGuestListRows(guests) {
  if (!guests.length) {
    return `<tr><td colspan="6" class="table-empty">Không tìm thấy hồ sơ khách nào khớp từ khóa tìm kiếm.</td></tr>`;
  }

  return guests
    .map((guest) => {
      const isSelected = uiState.selectedGuestId === guest.guestId;
      const guestTypeLabel = GUEST_TYPE_LABELS[guest.guestType] || guest.guestType || 'Khách lẻ';
      return `
        <tr style="${isSelected ? 'background-color:#EFF6FF;' : ''}">
          <td>
            <div class="mono text-muted" style="font-size:12px;">${escapeHtml(guest.guestId)}</div>
            <strong>${escapeHtml(guest.fullName)}</strong>
            <div class="text-muted" style="font-size:12px;">${escapeHtml(guestTypeLabel)} &bull; ${escapeHtml(guest.nationality || '—')}</div>
          </td>
          <td>
            <span class="badge ${guest.idType === 'PASSPORT' ? 'badge-primary' : 'badge-neutral'}">${escapeHtml(guest.idType)}</span>
            <div class="mono mt-12" style="margin-top:4px;font-weight:600;">${escapeHtml(guest.idNumber)}</div>
          </td>
          <td>
            <div class="mono">${escapeHtml(guest.phone || '—')}</div>
            <div class="text-muted" style="font-size:12px;">${escapeHtml(guest.email || '—')}</div>
          </td>
          <td class="num">
            <span class="badge badge-primary">${guest.stayCount} lượt</span>
          </td>
          <td>
            <div class="flex-gap-8">
              <button type="button" class="btn btn-outline btn-xs" data-action="view-guest-history" data-guest-id="${escapeHtml(guest.guestId)}">
                Lịch sử
              </button>
              <button type="button" class="btn btn-secondary btn-xs" data-action="edit-guest" data-guest-id="${escapeHtml(guest.guestId)}">
                Sửa
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

function renderGuestHistorySection(state) {
  if (!uiState.selectedGuestId) {
    return `
      <div class="card mt-16">
        <div class="card-body">
          <p class="text-muted" style="margin:0;">
            Chọn nút <strong>Lịch sử</strong> ở một dòng khách hàng để xem chi tiết các lượt lưu trú (Stay), trạng thái khai báo lưu trú Công an (BR-10) và tổng hóa đơn Folio.
          </p>
        </div>
      </div>
    `;
  }

  const guest = getGuestById(state, uiState.selectedGuestId);
  if (!guest) {
    return '';
  }

  const history = getGuestStayHistory(state, guest.guestId);
  const historyRowsHtml =
    history.length === 0
      ? `<tr><td colspan="7" class="table-empty">Khách chưa có lượt lưu trú (Stay) nào trong hệ thống.</td></tr>`
      : history
          .map((item) => {
            const stayStatusBadge =
              item.status === 'DANG_O'
                ? '<span class="badge badge-co-khach">Đang ở</span>'
                : '<span class="badge badge-da-tra-phong">Đã trả phòng</span>';
            const declBadge = item.residenceDeclared
              ? `<span class="badge badge-success">Đã khai báo</span><div class="mono text-muted" style="font-size:11px;margin-top:2px;">${escapeHtml(item.declarationAckCode || '')}</div>`
              : `<span class="badge badge-warning">Chưa khai báo</span>`;

            return `
              <tr>
                <td>
                  <strong class="mono">${escapeHtml(item.stayId)}</strong>
                  <div class="text-muted mono" style="font-size:12px;">${escapeHtml(item.bookingCode || '—')}</div>
                </td>
                <td>
                  <strong class="mono">P.${escapeHtml(item.roomNumber || '—')}</strong>
                  <div class="text-muted" style="font-size:12px;">${escapeHtml(item.roomTypeName || '—')}</div>
                </td>
                <td class="mono" style="font-size:12.5px;">
                  ${escapeHtml(formatDate(item.checkInDate))} &rarr; ${escapeHtml(formatDate(item.checkOutDate))}
                </td>
                <td>${stayStatusBadge}</td>
                <td>${declBadge}</td>
                <td class="num"><strong>${escapeHtml(formatCurrency(item.totalAmount))}</strong></td>
                <td class="num">${escapeHtml(formatCurrency(item.balanceDue))}</td>
              </tr>
            `;
          })
          .join('');

  return `
    <div class="card mt-16" id="guest-history-card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Lịch sử lưu trú của khách: ${escapeHtml(guest.fullName)} (${escapeHtml(guest.guestId)})</h3>
          <p class="card-subtitle">
            ${escapeHtml(guest.idType)}: <strong class="mono">${escapeHtml(guest.idNumber)}</strong>
            &bull; Quốc tịch: <strong>${escapeHtml(guest.nationality || '—')}</strong>
            &bull; SĐT: <span class="mono">${escapeHtml(guest.phone || '—')}</span>
          </p>
        </div>
        <button type="button" class="btn btn-outline btn-sm" data-action="close-guest-history">
          Đóng lịch sử
        </button>
      </div>
      <div class="card-body">
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Stay / Booking</th>
                <th>Phòng</th>
                <th>Thời gian ở</th>
                <th>Trạng thái Stay</th>
                <th>Thông báo lưu trú (BR-10)</th>
                <th class="num">Tổng hóa đơn</th>
                <th class="num">Còn nợ</th>
              </tr>
            </thead>
            <tbody>
              ${historyRowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderGuestsTab(state) {
  const guests = searchGuests(state, uiState.guestKeyword);
  const draft = uiState.guestDraft;
  const isEdit = uiState.formMode === 'edit' && uiState.editingGuestId;

  return `
    <div class="grid-2" style="align-items:start;">
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Danh sách Hồ sơ Khách lưu trú</h3>
            <p class="card-subtitle">Tìm theo họ tên (có/không dấu), SĐT, số CCCD/Passport hoặc email.</p>
          </div>
          <span class="badge badge-neutral" id="guest-result-count">${guests.length} hồ sơ</span>
        </div>
        <div class="card-body">
          <div class="form-group mb-12">
            <label class="form-label" for="guest-search-input">Tìm kiếm khách hàng</label>
            <div class="flex-gap-8">
              <input
                id="guest-search-input"
                type="search"
                class="form-control"
                style="flex:1;"
                value="${escapeHtml(uiState.guestKeyword)}"
                placeholder="Nhập tên (VD: Nguyen Van An), SĐT, CCCD 12 số, Passport, email..."
              />
              <button type="button" class="btn btn-outline btn-sm" data-action="clear-guest-search">
                Xóa lọc
              </button>
            </div>
          </div>

          <div class="table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Họ tên &amp; Quốc tịch</th>
                  <th>Giấy tờ tùy thân</th>
                  <th>Liên hệ</th>
                  <th class="num">Số Stay</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody id="guest-table-tbody">
                ${renderGuestListRows(guests)}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="card" id="guest-form-card">
        <div class="card-header">
          <div>
            <h3 class="card-title">
              ${isEdit ? `Cập nhật Hồ sơ Khách (${escapeHtml(uiState.editingGuestId)})` : 'Thêm Hồ sơ Khách mới (UC-08)'}
            </h3>
            <p class="card-subtitle">Kiểm tra định danh CCCD 12 số hoặc Hộ chiếu 6–15 ký tự phục vụ BR-10.</p>
          </div>
          ${
            isEdit
              ? `<button type="button" class="btn btn-outline btn-sm" data-action="switch-create-guest">+ Tạo khách mới</button>`
              : ''
          }
        </div>
        <div class="card-body">
          <div id="guest-error-banner" class="mb-12" hidden></div>

          <form id="guest-identity-form" novalidate>
            <div class="form-grid">
              <div class="form-group is-full">
                <label class="form-label" for="guest-fullName">
                  Họ và tên <span class="required-mark">*</span>
                </label>
                <input
                  id="guest-fullName"
                  name="fullName"
                  data-field="fullName"
                  type="text"
                  class="form-control"
                  value="${escapeHtml(draft.fullName)}"
                  placeholder="VD: Nguyễn Văn An"
                />
                <div class="field-error" data-field-error="fullName"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="guest-idType">
                  Loại giấy tờ <span class="required-mark">*</span>
                </label>
                <select id="guest-idType" name="idType" data-field="idType" class="form-select">
                  <option value="CCCD"${draft.idType === 'CCCD' ? ' selected' : ''}>CCCD (12 chữ số)</option>
                  <option value="PASSPORT"${draft.idType === 'PASSPORT' ? ' selected' : ''}>PASSPORT (Hộ chiếu 6–15 ký tự)</option>
                </select>
                <div class="field-error" data-field-error="idType"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="guest-idNumber">
                  Số CCCD / Hộ chiếu <span class="required-mark">*</span>
                </label>
                <input
                  id="guest-idNumber"
                  name="idNumber"
                  data-field="idNumber"
                  type="text"
                  class="form-control mono"
                  value="${escapeHtml(draft.idNumber)}"
                  placeholder="VD: 079200012345 hoặc N1234567"
                />
                <div class="field-error" data-field-error="idNumber"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="guest-nationality">
                  Quốc tịch <span class="required-mark">*</span>
                </label>
                <input
                  id="guest-nationality"
                  name="nationality"
                  data-field="nationality"
                  type="text"
                  class="form-control"
                  value="${escapeHtml(draft.nationality)}"
                  placeholder="VD: Việt Nam, Japan, USA..."
                />
                <div class="field-error" data-field-error="nationality"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="guest-guestType">Phân loại khách</label>
                <select id="guest-guestType" name="guestType" data-field="guestType" class="form-select">
                  <option value="KHACH_LE"${draft.guestType === 'KHACH_LE' ? ' selected' : ''}>Khách lẻ (KHACH_LE)</option>
                  <option value="KHACH_DOAN"${draft.guestType === 'KHACH_DOAN' ? ' selected' : ''}>Khách đoàn (KHACH_DOAN)</option>
                </select>
                <div class="field-error" data-field-error="guestType"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="guest-phone">Số điện thoại</label>
                <input
                  id="guest-phone"
                  name="phone"
                  data-field="phone"
                  type="text"
                  class="form-control mono"
                  value="${escapeHtml(draft.phone)}"
                  placeholder="VD: 0901234567"
                />
                <div class="field-error" data-field-error="phone"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="guest-email">Email</label>
                <input
                  id="guest-email"
                  name="email"
                  data-field="email"
                  type="email"
                  class="form-control"
                  value="${escapeHtml(draft.email)}"
                  placeholder="VD: khach@example.com"
                />
                <div class="field-error" data-field-error="email"></div>
              </div>
            </div>

            <div class="flex-gap-8 mt-16">
              <button type="submit" class="btn btn-primary">
                ${isEdit ? 'Lưu cập nhật hồ sơ' : 'Thêm hồ sơ khách'}
              </button>
              <button type="button" class="btn btn-outline" data-action="reset-guest-form">
                Làm mới biểu mẫu
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    ${renderGuestHistorySection(state)}
  `;
}

function executeRoomTransition(container, ctx, roomId, nextStatus, note = '') {
  const bannerEl = container.querySelector('#hk-error-banner');
  clearErrorBanner(bannerEl);

  try {
    const result = ctx.commit((state) =>
      changeRoomStatus(
        state,
        roomId,
        nextStatus,
        note,
        uiState.staffName,
        ctx.getNow()
      )
    );
    const nextMeta = ROOM_STATUS_META[nextStatus] || { label: nextStatus };
    showToast(
      `Phòng ${result.room.roomNumber} đã chuyển sang "${nextMeta.label}".`,
      'success',
      { title: 'Cập nhật buồng phòng' }
    );
  } catch (err) {
    applyDomainError(container, bannerEl, err);
    showToast(err.message, 'error', { title: 'Chuyển trạng thái bị chặn' });
  }
}

function openMaintenanceModal(container, ctx, room) {
  openModal({
    title: `Báo Bảo trì Phòng ${room.roomNumber}`,
    size: 'md',
    contentHtml: `
      <div id="hk-modal-error-banner" class="mb-12" hidden></div>
      <form id="hk-maintenance-form" novalidate>
        <div class="form-group">
          <label class="form-label" for="hk-maint-reason">
            Lý do bảo trì <span class="required-mark">*</span>
          </label>
          <textarea
            id="hk-maint-reason"
            data-field="reason"
            class="form-textarea"
            rows="3"
            placeholder="VD: Hỏng máy lạnh, rò rỉ vòi sen, bảo dưỡng định kỳ..."
          ></textarea>
          <div class="field-error" data-field-error="reason"></div>
        </div>
      </form>
    `,
    footerHtml: `
      <button type="button" class="btn btn-outline" id="hk-maint-cancel">Hủy</button>
      <button type="button" class="btn btn-danger" id="hk-maint-submit">Xác nhận Bảo trì</button>
    `,
    onMount(modalEl, close) {
      const form = modalEl.querySelector('#hk-maintenance-form');
      const reasonInput = modalEl.querySelector('#hk-maint-reason');
      const modalBanner = modalEl.querySelector('#hk-modal-error-banner');
      const cancelBtn = modalEl.querySelector('#hk-maint-cancel');
      const submitBtn = modalEl.querySelector('#hk-maint-submit');

      if (reasonInput) reasonInput.focus();
      if (cancelBtn) cancelBtn.addEventListener('click', close);

      const handleConfirm = () => {
        clearFieldErrors(form);
        clearErrorBanner(modalBanner);
        const reason = reasonInput ? reasonInput.value.trim() : '';
        if (!reason) {
          applyDomainError(form, modalBanner, {
            message: 'Vui lòng nhập lý do bảo trì phòng.',
            fieldErrors: { reason: 'Lý do bảo trì không được để trống.' },
          });
          return;
        }
        close();
        executeRoomTransition(container, ctx, room.roomId, RoomStatus.BAO_TRI, reason);
      };

      if (submitBtn) submitBtn.addEventListener('click', handleConfirm);
      if (form) {
        form.addEventListener('submit', (ev) => {
          ev.preventDefault();
          handleConfirm();
        });
      }
    },
  });
}

function readGuestFormPayload(formEl) {
  return {
    fullName: formEl.querySelector('[name="fullName"]')?.value ?? '',
    idType: formEl.querySelector('[name="idType"]')?.value ?? 'CCCD',
    idNumber: formEl.querySelector('[name="idNumber"]')?.value ?? '',
    nationality: formEl.querySelector('[name="nationality"]')?.value ?? '',
    guestType: formEl.querySelector('[name="guestType"]')?.value ?? 'KHACH_LE',
    phone: formEl.querySelector('[name="phone"]')?.value ?? '',
    email: formEl.querySelector('[name="email"]')?.value ?? '',
  };
}

function attachEvents(container, ctx) {
  const rootEl = container.querySelector('.screen7-root');
  if (!rootEl) return;

  rootEl.addEventListener('click', (ev) => {
    const actionBtn = ev.target.closest('[data-action]');
    if (!actionBtn) return;

    const action = actionBtn.getAttribute('data-action');
    const state = ctx.getState();

    switch (action) {
      case 'switch-tab': {
        const targetTab = actionBtn.getAttribute('data-tab');
        if (targetTab === 'housekeeping' || targetTab === 'guests') {
          uiState.activeTab = targetTab;
          render(container, ctx);
        }
        break;
      }

      case 'filter-room-status': {
        const status = actionBtn.getAttribute('data-status') || 'ALL';
        uiState.statusFilter =
          status !== 'ALL' && uiState.statusFilter === status ? 'ALL' : status;
        render(container, ctx);
        break;
      }

      case 'room-transition': {
        const roomId = actionBtn.getAttribute('data-room-id');
        const nextStatus = actionBtn.getAttribute('data-next-status');
        if (roomId && nextStatus) {
          executeRoomTransition(container, ctx, roomId, nextStatus);
        }
        break;
      }

      case 'room-maintenance': {
        const roomId = actionBtn.getAttribute('data-room-id');
        const room = (state.rooms || []).find((r) => r.roomId === roomId);
        if (!room) return;
        // Nếu phòng đang CO_KHACH -> gọi trực tiếp HousekeepingService để chặn & báo lỗi UC-04 ngay lập tức
        if (room.status === RoomStatus.CO_KHACH) {
          executeRoomTransition(
            container,
            ctx,
            room.roomId,
            RoomStatus.BAO_TRI,
            'Yêu cầu bảo trì'
          );
          return;
        }
        openMaintenanceModal(container, ctx, room);
        break;
      }

      case 'goto-room-change': {
        const roomId = actionBtn.getAttribute('data-room-id');
        ctx.navigate('screen-4', { roomId });
        break;
      }

      case 'clear-guest-search': {
        uiState.guestKeyword = '';
        const input = container.querySelector('#guest-search-input');
        if (input) input.value = '';
        const tbody = container.querySelector('#guest-table-tbody');
        const countBadge = container.querySelector('#guest-result-count');
        const results = searchGuests(ctx.getState(), '');
        if (tbody) tbody.innerHTML = renderGuestListRows(results);
        if (countBadge) countBadge.textContent = `${results.length} hồ sơ`;
        break;
      }

      case 'view-guest-history': {
        const guestId = actionBtn.getAttribute('data-guest-id');
        if (guestId) {
          uiState.selectedGuestId = guestId;
          render(container, ctx);
        }
        break;
      }

      case 'close-guest-history': {
        uiState.selectedGuestId = null;
        render(container, ctx);
        break;
      }

      case 'edit-guest': {
        const guestId = actionBtn.getAttribute('data-guest-id');
        const guest = getGuestById(state, guestId);
        if (guest) {
          loadGuestIntoDraft(guest);
          uiState.selectedGuestId = guest.guestId;
          render(container, ctx);
        }
        break;
      }

      case 'switch-create-guest':
      case 'reset-guest-form': {
        resetGuestDraft();
        render(container, ctx);
        break;
      }

      default:
        break;
    }
  });

  const staffInput = container.querySelector('#hk-staff-input');
  if (staffInput) {
    staffInput.addEventListener('input', (ev) => {
      uiState.staffName = ev.target.value;
    });
  }

  const logRoomFilter = container.querySelector('#hk-log-room-filter');
  if (logRoomFilter) {
    logRoomFilter.addEventListener('change', (ev) => {
      uiState.logRoomFilter = ev.target.value || 'ALL';
      render(container, ctx);
    });
  }

  const guestSearchInput = container.querySelector('#guest-search-input');
  if (guestSearchInput) {
    guestSearchInput.addEventListener('input', (ev) => {
      uiState.guestKeyword = ev.target.value;
      const results = searchGuests(ctx.getState(), uiState.guestKeyword);
      const tbody = container.querySelector('#guest-table-tbody');
      const countBadge = container.querySelector('#guest-result-count');
      if (tbody) tbody.innerHTML = renderGuestListRows(results);
      if (countBadge) countBadge.textContent = `${results.length} hồ sơ`;
    });
  }

  const guestForm = container.querySelector('#guest-identity-form');
  if (guestForm) {
    guestForm.addEventListener('input', () => {
      uiState.guestDraft = readGuestFormPayload(guestForm);
    });

    guestForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const bannerEl = container.querySelector('#guest-error-banner');
      const payload = readGuestFormPayload(guestForm);
      uiState.guestDraft = payload;

      clearFieldErrors(guestForm);
      clearErrorBanner(bannerEl);

      const validation = validateGuestIdentity(payload);
      if (!validation.valid) {
        applyDomainError(guestForm, bannerEl, {
          message: validation.message,
          fieldErrors: validation.errors,
        });
        return;
      }

      try {
        if (uiState.formMode === 'edit' && uiState.editingGuestId) {
          const updated = ctx.commit((state) =>
            updateGuest(state, uiState.editingGuestId, payload)
          );
          uiState.selectedGuestId = updated.guestId;
          loadGuestIntoDraft(updated);
          showToast(`Đã cập nhật hồ sơ khách "${updated.fullName}".`, 'success', {
            title: 'Cập nhật hồ sơ khách',
          });
        } else {
          const created = ctx.commit((state) => createGuest(state, payload));
          uiState.selectedGuestId = created.guestId;
          resetGuestDraft();
          showToast(`Đã thêm hồ sơ khách "${created.fullName}" (${created.guestId}).`, 'success', {
            title: 'Thêm hồ sơ khách',
          });
        }
        render(container, ctx);
      } catch (err) {
        applyDomainError(guestForm, bannerEl, err);
        showToast(err.message, 'error', { title: 'Lỗi hồ sơ khách' });
      }
    });
  }
}

export function render(container, ctx) {
  const routeParams = typeof ctx.getRouteParams === 'function' ? ctx.getRouteParams() : {};
  if (routeParams.tab === 'guests' || routeParams.tab === 'housekeeping') {
    uiState.activeTab = routeParams.tab;
  }

  const state = ctx.getState();
  const isHousekeeping = uiState.activeTab === 'housekeeping';

  container.innerHTML = `
    <div class="screen7-root">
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

      <div class="flex-gap-8 mb-16" role="tablist" aria-label="Chuyển phân hệ Buồng phòng và Hồ sơ Khách">
        <button
          type="button"
          role="tab"
          aria-selected="${isHousekeeping ? 'true' : 'false'}"
          class="btn ${isHousekeeping ? 'btn-primary' : 'btn-outline'}"
          data-action="switch-tab"
          data-tab="housekeeping"
        >
          1. Buồng phòng (Housekeeping Board)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected="${!isHousekeeping ? 'true' : 'false'}"
          class="btn ${!isHousekeeping ? 'btn-primary' : 'btn-outline'}"
          data-action="switch-tab"
          data-tab="guests"
        >
          2. Hồ sơ Khách lưu trú (Guest)
        </button>
      </div>

      <div>
        ${isHousekeeping ? renderHousekeepingTab(state) : renderGuestsTab(state)}
      </div>
    </div>
  `;

  attachEvents(container, ctx);
}
