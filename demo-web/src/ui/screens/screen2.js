/**
 * screen2.js — Màn hình 2: Quản lý Danh sách Booking (Sửa / Hủy / No-show) (TASK-43).
 * Phụ trách: Đặng Phú Thành — Cụm 1 (UC-02, BR-03, BR-04, BR-05, SMD-02).
 */

import { BookingService } from '../../domain/BookingService.js';
import { DateRange } from '../../domain/DateRange.js';
import { compareDateTimes } from '../../domain/DomainUtils.js';
import {
  BookingStatus,
  SourceChannel,
} from '../../domain/SeedData.js';
import {
  BOOKING_STATUS_META,
  clearErrorBanner,
  escapeHtml,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatTime,
  renderBadge,
  renderErrorBanner,
  showToast,
} from '../UiUtils.js';
import {
  getHoldCountdownInfo,
  openCancelBookingModal,
  openConfirmDepositModal,
  openModifyBookingModal,
  renderChannelBadge,
} from '../BookingActionModals.js';

export const meta = {
  id: 'screen-2',
  numberLabel: '02',
  moduleName: 'screen2.js',
  navTitle: 'Quản lý Đặt phòng (Sửa/Hủy/No-show)',
  subtitle:
    'Tra cứu đơn đặt phòng, sửa lịch lưu trú, hủy đơn tính phí theo bậc & quét quá hạn 15p / 18:00 No-show',
  cluster: 'Cụm 1: Đặt phòng & Khuyến mãi',
  owner: 'Đặng Phú Thành',
  useCases: ['UC-02'],
  rules: ['BR-03', 'BR-04', 'BR-05', 'SMD-02'],
  description:
    'Theo dõi danh sách Booking (TAM_GIU, DA_XAC_NHAN, DA_NHAN_PHONG, DA_TRA_PHONG, DA_HUY, KHONG_DEN), sửa ngày/hạng phòng loại trừ chính đơn đang sửa, hủy đặt phòng theo bậc hoàn cọc (>=7 ngày, 3-6 ngày, <3 ngày) và quét quá hạn tự động.',
};

const filterState = {
  status: 'ALL',
  channel: 'ALL',
  query: '',
};

let lastScanSummary = null;

const STATUS_FILTERS = [
  { key: 'ALL', label: 'Tất cả' },
  { key: BookingStatus.TAM_GIU, label: 'Tạm giữ (15p)' },
  { key: BookingStatus.DA_XAC_NHAN, label: 'Đã xác nhận' },
  { key: BookingStatus.DA_NHAN_PHONG, label: 'Đã nhận phòng' },
  { key: BookingStatus.DA_TRA_PHONG, label: 'Đã trả phòng' },
  { key: BookingStatus.DA_HUY, label: 'Đã hủy' },
  { key: BookingStatus.KHONG_DEN, label: 'Không đến' },
];

const CHANNEL_FILTERS = [
  { key: 'ALL', label: 'Tất cả kênh' },
  { key: 'WEBSITE', label: 'Website' },
  { key: 'OTA', label: 'OTA' },
  { key: 'RECEPTION', label: 'Quầy' },
];

function matchesChannelFilter(sourceChannel, channelKey) {
  if (!channelKey || channelKey === 'ALL') return true;
  if (channelKey === 'WEBSITE') return sourceChannel === SourceChannel.WEBSITE;
  if (channelKey === 'RECEPTION') return sourceChannel === SourceChannel.RECEPTION;
  if (channelKey === 'OTA') {
    return (
      sourceChannel === SourceChannel.OTA_BOOKING_COM ||
      sourceChannel === SourceChannel.OTA_AGODA ||
      String(sourceChannel || '').startsWith('OTA')
    );
  }
  return true;
}

function getFilteredBookings(state) {
  const bookings = Array.isArray(state.bookings) ? state.bookings : [];
  const guestMap = new Map((state.guests || []).map((g) => [g.guestId, g]));
  const queryNorm = filterState.query.trim().toLowerCase();

  return bookings
    .filter((b) => {
      if (filterState.status !== 'ALL' && b.status !== filterState.status) {
        return false;
      }
      if (!matchesChannelFilter(b.sourceChannel, filterState.channel)) {
        return false;
      }
      if (queryNorm) {
        const guest = guestMap.get(b.guestId);
        const haystack = [
          b.bookingCode,
          b.bookingId,
          guest?.fullName,
          guest?.phone,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(queryNorm)) {
          return false;
        }
      }
      return true;
    })
    .sort((a, b) => compareDateTimes(b.createdAt || '', a.createdAt || ''));
}

function renderActionButtons(booking) {
  const buttons = [];
  if (booking.status === BookingStatus.TAM_GIU) {
    buttons.push(
      `<button type="button" class="btn btn-xs btn-success" data-action="confirm-deposit" data-booking-id="${escapeHtml(
        booking.bookingId
      )}">Xác nhận cọc</button>`
    );
  }
  if (
    booking.status === BookingStatus.TAM_GIU ||
    booking.status === BookingStatus.DA_XAC_NHAN
  ) {
    buttons.push(
      `<button type="button" class="btn btn-xs btn-outline" data-action="modify-booking" data-booking-id="${escapeHtml(
        booking.bookingId
      )}">Sửa ngày / Hạng phòng</button>`
    );
    buttons.push(
      `<button type="button" class="btn btn-xs btn-outline-danger" data-action="cancel-booking" data-booking-id="${escapeHtml(
        booking.bookingId
      )}">Hủy đặt phòng</button>`
    );
  }
  if (booking.status === BookingStatus.DA_XAC_NHAN) {
    buttons.push(
      `<button type="button" class="btn btn-xs btn-primary" data-action="go-checkin" data-booking-id="${escapeHtml(
        booking.bookingId
      )}">Đi tới Check-in</button>`
    );
  }
  if (buttons.length === 0) {
    return '<span class="text-muted">—</span>';
  }
  return `<div class="flex-gap-8" style="flex-wrap: wrap;">${buttons.join('')}</div>`;
}

export function render(container, ctx) {
  const state = ctx.getState();
  const nowStr = ctx.getNow();
  const allBookings = Array.isArray(state.bookings) ? state.bookings : [];
  const guestMap = new Map((state.guests || []).map((g) => [g.guestId, g]));
  const roomTypeMap = new Map((state.roomTypes || []).map((rt) => [rt.roomTypeId, rt]));
  const ratePlanMap = new Map((state.ratePlans || []).map((rp) => [rp.ratePlanId, rp]));

  const filteredBookings = getFilteredBookings(state);

  const countByStatus = new Map();
  for (const b of allBookings) {
    countByStatus.set(b.status, (countByStatus.get(b.status) || 0) + 1);
  }
  const holdBookings = allBookings.filter((b) => b.status === BookingStatus.TAM_GIU);
  const expiredHoldCount = holdBookings.filter(
    (b) => getHoldCountdownInfo(b, nowStr)?.expired
  ).length;
  const confirmedCount = countByStatus.get(BookingStatus.DA_XAC_NHAN) || 0;
  const cancelledOrNoShowCount =
    (countByStatus.get(BookingStatus.DA_HUY) || 0) +
    (countByStatus.get(BookingStatus.KHONG_DEN) || 0);

  const statusTabsHtml = STATUS_FILTERS.map((item) => {
    const count =
      item.key === 'ALL' ? allBookings.length : countByStatus.get(item.key) || 0;
    const isActive = filterState.status === item.key;
    return `
      <button
        type="button"
        class="btn btn-sm ${isActive ? 'btn-primary' : 'btn-outline'}"
        data-filter-status="${escapeHtml(item.key)}"
      >
        ${escapeHtml(item.label)} (${count})
      </button>
    `;
  }).join('');

  const channelOptionsHtml = CHANNEL_FILTERS.map(
    (ch) =>
      `<option value="${escapeHtml(ch.key)}" ${
        filterState.channel === ch.key ? 'selected' : ''
      }>${escapeHtml(ch.label)}</option>`
  ).join('');

  const rowsHtml =
    filteredBookings.length === 0
      ? `
        <tr>
          <td colspan="10" class="table-empty">
            Không có đơn đặt phòng nào khớp với bộ lọc hiện tại.
          </td>
        </tr>
      `
      : filteredBookings
          .map((b) => {
            const guest = guestMap.get(b.guestId);
            const rt = roomTypeMap.get(b.roomTypeId);
            const rp = ratePlanMap.get(b.ratePlanId);
            const nights = DateRange.diffDays(b.checkInDate, b.checkOutDate);
            const finalTotal = Math.max(0, (b.totalRoomCharge || 0) - (b.discountAmount || 0));
            const statusMeta = BOOKING_STATUS_META[b.status] || {
              label: b.status,
              badgeClass: 'badge-neutral',
            };
            const holdInfo = getHoldCountdownInfo(b, nowStr);

            let holdCellHtml = '<span class="text-muted">—</span>';
            if (holdInfo) {
              holdCellHtml = `
                <div><span class="mono">${escapeHtml(formatTime(holdInfo.deadline))}</span></div>
                <span class="badge ${holdInfo.expired ? 'badge-danger' : 'badge-warning'}">
                  ${escapeHtml(holdInfo.label)}
                </span>
              `;
            } else if (b.status === BookingStatus.DA_XAC_NHAN) {
              holdCellHtml = `<span class="text-muted">Hạn 18:00 ${escapeHtml(
                formatDate(b.checkInDate)
              )}</span>`;
            }

            return `
              <tr data-booking-row="${escapeHtml(b.bookingId)}">
                <td>
                  <div class="mono"><strong>${escapeHtml(b.bookingCode)}</strong></div>
                  <div class="mt-12" style="margin-top: 4px;">${renderChannelBadge(b.sourceChannel)}</div>
                </td>
                <td>
                  <div><strong>${escapeHtml(guest?.fullName || '—')}</strong></div>
                  <div class="text-muted mono">${escapeHtml(guest?.phone || '—')}</div>
                </td>
                <td>
                  <div><strong>${escapeHtml(rt?.name || b.roomTypeId)}</strong></div>
                  <div class="text-muted">${escapeHtml(rp?.name || b.ratePlanId)}</div>
                </td>
                <td>
                  <div class="mono">${escapeHtml(formatDate(b.checkInDate))} → ${escapeHtml(
                    formatDate(b.checkOutDate)
                  )}</div>
                  <div class="text-muted">${nights} đêm</div>
                </td>
                <td class="num">${escapeHtml(b.roomQuantity)} phòng</td>
                <td class="num">
                  <strong>${escapeHtml(formatCurrency(finalTotal))}</strong>
                  ${
                    b.discountAmount > 0
                      ? `<div class="text-muted">Giảm ${escapeHtml(
                          formatCurrency(b.discountAmount)
                        )}</div>`
                      : ''
                  }
                </td>
                <td class="num">
                  <div>${escapeHtml(formatCurrency(b.depositAmount))}</div>
                  ${
                    b.status === BookingStatus.DA_HUY && b.cancellationFee !== undefined
                      ? `<div class="text-muted">Phí hủy: ${escapeHtml(
                          formatCurrency(b.cancellationFee)
                        )}</div>`
                      : ''
                  }
                </td>
                <td>${renderBadge(statusMeta)}</td>
                <td>${holdCellHtml}</td>
                <td>${renderActionButtons(b)}</td>
              </tr>
            `;
          })
          .join('');

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h2 class="page-title">${escapeHtml(meta.navTitle)}</h2>
        <p class="page-subtitle">${escapeHtml(meta.subtitle)}</p>
      </div>
      <div class="page-actions">
        <button type="button" class="btn btn-primary" id="btn-scan-expired-noshow">
          Quét quá hạn 15p &amp; No-show (18:00)
        </button>
        <button type="button" class="btn btn-outline" id="btn-go-screen1">
          + Đặt phòng mới
        </button>
      </div>
    </div>

    <div id="screen2-scan-banner" hidden></div>
    <div id="screen2-error-banner" hidden></div>

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Tổng đơn đặt phòng</div>
        <div class="kpi-value">${allBookings.length} đơn</div>
        <div class="kpi-meta">Đang hiển thị ${filteredBookings.length} đơn theo bộ lọc</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Đang tạm giữ (15 phút)</div>
        <div class="kpi-value">${holdBookings.length} đơn</div>
        <div class="kpi-meta">${
          expiredHoldCount > 0
            ? `${expiredHoldCount} đơn đã quá hạn 15p — cần quét`
            : 'Chưa có đơn quá hạn giữ chỗ'
        }</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Đã xác nhận (Chờ Check-in)</div>
        <div class="kpi-value">${confirmedCount} đơn</div>
        <div class="kpi-meta">Áp dụng hạn giữ phòng 18:00 ngày đến (BR-05)</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Đã hủy / Không đến</div>
        <div class="kpi-value">${cancelledOrNoShowCount} đơn</div>
        <div class="kpi-meta">Hoàn/phí hủy theo bậc BR-04</div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Bộ lọc &amp; Tìm kiếm Booking</h3>
          <p class="card-subtitle">Lọc theo trạng thái SMD-02, kênh đặt (Website / OTA / Quầy) và tìm theo mã, tên khách, SĐT.</p>
        </div>
        <div class="rule-pills">
          <span class="badge badge-primary">UC-02</span>
          <span class="badge badge-neutral">BR-03</span>
          <span class="badge badge-neutral">BR-04</span>
          <span class="badge badge-neutral">BR-05</span>
        </div>
      </div>
      <div class="card-body">
        <div class="flex-gap-8 mb-16" style="flex-wrap: wrap;" id="screen2-status-tabs">
          ${statusTabsHtml}
        </div>
        <div style="display: grid; grid-template-columns: minmax(180px, 1fr) minmax(240px, 1.5fr) auto; gap: 12px; align-items: end;">
          <div class="form-group">
            <label class="form-label" for="screen2-filter-channel">Kênh đặt phòng</label>
            <select class="form-select" id="screen2-filter-channel">
              ${channelOptionsHtml}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="screen2-filter-query">Tìm mã booking / Tên khách / SĐT</label>
            <input
              type="search"
              class="form-control"
              id="screen2-filter-query"
              placeholder="VD: BK-202612-005, Nguyễn Văn An, 0901..."
              value="${escapeHtml(filterState.query)}"
            />
          </div>
          <div>
            <button type="button" class="btn btn-outline" id="btn-reset-filters">
              Xóa bộ lọc
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Danh sách Đơn đặt phòng (${filteredBookings.length})</h3>
          <p class="card-subtitle">Mỗi thao tác cập nhật trực tiếp LocalStore và đồng bộ tồn kho.</p>
        </div>
      </div>
      <div class="card-body">
        <div class="table-wrapper">
          <table class="data-table data-table--compact">
            <thead>
              <tr>
                <th>Mã Booking / Kênh</th>
                <th>Khách hàng</th>
                <th>Hạng phòng</th>
                <th>Ngày ở</th>
                <th class="num">Số phòng</th>
                <th class="num">Tổng tiền</th>
                <th class="num">Tiền cọc</th>
                <th>Trạng thái</th>
                <th>Hạn giữ chỗ 15p</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  const scanBannerEl = container.querySelector('#screen2-scan-banner');
  if (lastScanSummary && scanBannerEl) {
    renderErrorBanner(scanBannerEl, lastScanSummary.message, {
      title: lastScanSummary.title,
      variant: lastScanSummary.variant,
    });
  }

  // Nút Quét quá hạn 15p & No-show (18:00)
  container.querySelector('#btn-scan-expired-noshow')?.addEventListener('click', () => {
    const errorEl = container.querySelector('#screen2-error-banner');
    clearErrorBanner(errorEl);
    try {
      const scanRes = ctx.commit((s) =>
        BookingService.scanExpiredAndNoShow(s, ctx.getNow())
      );
      const expiredCount = scanRes.expiredHoldBookings.length;
      const noShowCount = scanRes.noShowBookings.length;

      if (scanRes.totalUpdated > 0) {
        const msg = `Đã quét tại ${formatDateTime(
          scanRes.scannedAt
        )}: tự động hủy ${expiredCount} đơn quá hạn giữ chỗ 15p (DA_HUY) và chuyển ${noShowCount} đơn quá 18:00 sang Không đến (KHONG_DEN).`;
        lastScanSummary = {
          title: 'Kết quả quét quá hạn tự động (BR-03 & BR-05)',
          message: msg,
          variant: 'success',
        };
        render(container, ctx);
        showToast(msg, 'success', { title: 'Quét quá hạn hoàn tất' });
      } else {
        const msg = `Tại thời điểm ${formatDateTime(
          scanRes.scannedAt
        )}, không có đơn nào quá hạn 15p hoặc quá 18:00 No-show.`;
        lastScanSummary = {
          title: 'Kết quả quét quá hạn tự động (BR-03 & BR-05)',
          message: msg,
          variant: 'info',
        };
        render(container, ctx);
        showToast(msg, 'info', { title: 'Quét quá hạn' });
      }
    } catch (err) {
      renderErrorBanner(errorEl, err);
    }
  });

  container.querySelector('#btn-go-screen1')?.addEventListener('click', () => {
    ctx.navigate('screen-1');
  });

  // Lọc trạng thái
  container.querySelector('#screen2-status-tabs')?.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-filter-status]');
    if (!btn) return;
    filterState.status = btn.getAttribute('data-filter-status') || 'ALL';
    render(container, ctx);
  });

  // Lọc kênh
  container.querySelector('#screen2-filter-channel')?.addEventListener('change', (ev) => {
    filterState.channel = ev.target.value || 'ALL';
    render(container, ctx);
  });

  // Ô tìm kiếm (giữ focus sau khi gõ)
  const searchInput = container.querySelector('#screen2-filter-query');
  searchInput?.addEventListener('input', (ev) => {
    const cursorPos = ev.target.selectionStart ?? ev.target.value.length;
    filterState.query = ev.target.value;
    render(container, ctx);
    const nextInput = container.querySelector('#screen2-filter-query');
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(cursorPos, cursorPos);
    }
  });

  container.querySelector('#btn-reset-filters')?.addEventListener('click', () => {
    filterState.status = 'ALL';
    filterState.channel = 'ALL';
    filterState.query = '';
    lastScanSummary = null;
    render(container, ctx);
  });

  // Ủy quyền sự kiện cho các nút thao tác trên từng dòng
  container.querySelector('tbody')?.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-action][data-booking-id]');
    if (!btn) return;
    const action = btn.getAttribute('data-action');
    const bookingId = btn.getAttribute('data-booking-id');
    const currentState = ctx.getState();
    const booking = (currentState.bookings || []).find((b) => b.bookingId === bookingId);
    if (!booking) return;

    const guest = (currentState.guests || []).find((g) => g.guestId === booking.guestId);
    const rt = (currentState.roomTypes || []).find((r) => r.roomTypeId === booking.roomTypeId);
    const rp = (currentState.ratePlans || []).find((p) => p.ratePlanId === booking.ratePlanId);

    if (action === 'confirm-deposit') {
      openConfirmDepositModal(booking, guest, rt, ctx);
    } else if (action === 'modify-booking') {
      openModifyBookingModal(booking, guest, ctx);
    } else if (action === 'cancel-booking') {
      openCancelBookingModal(booking, guest, rt, rp, ctx);
    } else if (action === 'go-checkin') {
      ctx.navigate('screen-4', { bookingId: booking.bookingId });
    }
  });
}

export function onClockChange(container, ctx) {
  render(container, ctx);
}
