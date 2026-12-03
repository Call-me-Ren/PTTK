/**
 * myBookings.js — Tab 2 của Trang Khách: "Đơn đặt phòng của tôi".
 * - Tự động hiển thị toàn bộ đơn đặt phòng của khách hàng đang đăng nhập (khớp guestId / SĐT / email)
 * - Khi chưa đăng nhập: hỗ trợ tra cứu theo Mã đặt phòng (VD: BK-202612-005) hoặc Số điện thoại (VD: 0938112233)
 * - Cho phép Xác nhận đặt cọc (BR-03), Sửa ngày/hạng phòng (loại trừ chính đơn này), và Hủy phòng theo bậc phí BR-04.
 */

import { DateRange } from '../../domain/DateRange.js';
import { getCurrentCustomer } from '../../domain/AuthService.js';
import {
  compareDateTimes,
  createPricingEngineFromState,
  normalizePhone,
} from '../../domain/DomainUtils.js';
import { BookingStatus } from '../../domain/SeedData.js';
import {
  BOOKING_STATUS_META,
  clearErrorBanner,
  clearFieldErrors,
  escapeHtml,
  formatCurrency,
  formatDate,
  formatDateTime,
  renderBadge,
  renderErrorBanner,
  setFieldError,
} from '../UiUtils.js';
import {
  getHoldCountdownInfo,
  openCancelBookingModal,
  openConfirmDepositModal,
  openModifyBookingModal,
  renderChannelBadge,
} from '../BookingActionModals.js';

const uiState = {
  lookupQuery: '',
  statusFilter: 'ALL',
  lastRouteBookingCode: '',
};

const GUEST_STATUS_FILTERS = [
  { key: 'ALL', label: 'Tất cả' },
  { key: BookingStatus.TAM_GIU, label: 'Chờ đặt cọc' },
  { key: BookingStatus.DA_XAC_NHAN, label: 'Đã xác nhận' },
  { key: BookingStatus.DA_NHAN_PHONG, label: 'Đang lưu trú' },
  { key: 'COMPLETED_OR_CANCELLED', label: 'Lịch sử (Trả / Hủy)' },
];

/**
 * Tìm toàn bộ đơn đặt phòng thuộc về khách hàng đang đăng nhập.
 * @param {Object} state
 * @param {{ account: Object, guest: Object | null } | null} currentCustomer
 * @returns {Array<Object>}
 */
export function findBookingsForCustomer(state, currentCustomer) {
  if (!state || !currentCustomer) return [];
  const bookings = Array.isArray(state.bookings) ? state.bookings : [];
  const guestMap = new Map((state.guests || []).map((g) => [g.guestId, g]));

  const targetGuestId = currentCustomer.guest?.guestId || null;
  const targetEmails = new Set(
    [currentCustomer.account?.email, currentCustomer.guest?.email]
      .map((e) => String(e || '').trim().toLowerCase())
      .filter(Boolean)
  );
  const targetPhones = new Set(
    [currentCustomer.account?.phone, currentCustomer.guest?.phone]
      .map((p) => normalizePhone(p))
      .filter((p) => p.replace(/^\+/, '').length >= 9)
  );

  return bookings
    .filter((b) => {
      if (targetGuestId && b.guestId === targetGuestId) {
        return true;
      }
      const g = guestMap.get(b.guestId);
      if (!g) return false;
      const gEmail = String(g.email || '').trim().toLowerCase();
      if (gEmail && targetEmails.has(gEmail)) {
        return true;
      }
      const gPhone = normalizePhone(g.phone);
      if (gPhone && targetPhones.has(gPhone)) {
        return true;
      }
      return false;
    })
    .sort((a, b) => compareDateTimes(b.createdAt || '', a.createdAt || ''));
}

/**
 * Tra cứu đơn đặt phòng theo Mã đặt phòng (khớp chính xác không phân biệt hoa thường)
 * hoặc Số điện thoại (chuẩn hóa >= 9 chữ số).
 * @param {Object} state
 * @param {string} rawQuery
 * @returns {Array<Object>}
 */
export function lookupBookingsByQuery(state, rawQuery) {
  const query = String(rawQuery || '').trim();
  if (!state || !query) return [];

  const bookings = Array.isArray(state.bookings) ? state.bookings : [];
  const guestMap = new Map((state.guests || []).map((g) => [g.guestId, g]));

  const queryUpper = query.toUpperCase();
  const normalizedPhone = normalizePhone(query);
  const phoneDigits = normalizedPhone.replace(/^\+/, '');
  const isPhoneSearch = phoneDigits.length >= 9 && /^[\d+\s().-]+$/.test(query);

  return bookings
    .filter((b) => {
      const codeMatch = String(b.bookingCode || '').toUpperCase() === queryUpper;
      const idMatch = String(b.bookingId || '').toUpperCase() === queryUpper;
      if (codeMatch || idMatch) return true;

      if (isPhoneSearch) {
        const guest = guestMap.get(b.guestId);
        if (guest && normalizePhone(guest.phone) === normalizedPhone) {
          return true;
        }
      }
      return false;
    })
    .sort((a, b) => compareDateTimes(b.createdAt || '', a.createdAt || ''));
}

function matchesGuestStatusFilter(status, filterKey) {
  if (!filterKey || filterKey === 'ALL') return true;
  if (filterKey === 'COMPLETED_OR_CANCELLED') {
    return (
      status === BookingStatus.DA_TRA_PHONG ||
      status === BookingStatus.DA_HUY ||
      status === BookingStatus.KHONG_DEN
    );
  }
  return status === filterKey;
}

function renderBookingCard(booking, state, ctx) {
  const guest = (state.guests || []).find((g) => g.guestId === booking.guestId);
  const rt = (state.roomTypes || []).find((r) => r.roomTypeId === booking.roomTypeId);
  const rp = (state.ratePlans || []).find((p) => p.ratePlanId === booking.ratePlanId);
  const promo = booking.promoId
    ? (state.promotions || []).find((p) => p.promoId === booking.promoId)
    : null;
  const nowStr = ctx.getNow();
  const nowDate = ctx.getNowDate();
  const nights = DateRange.diffDays(booking.checkInDate, booking.checkOutDate);
  const finalTotal = Math.max(0, (booking.totalRoomCharge || 0) - (booking.discountAmount || 0));
  const statusMeta = BOOKING_STATUS_META[booking.status] || {
    label: booking.status,
    badgeClass: 'badge-neutral',
  };
  const holdInfo = getHoldCountdownInfo(booking, nowStr);

  let policyHint = '';
  if (booking.status === BookingStatus.DA_XAC_NHAN && rp) {
    const pricing = createPricingEngineFromState(state);
    const preview = pricing.calculateCancellationFee(
      booking.depositAmount,
      rp,
      booking.checkInDate,
      nowDate
    );
    policyHint = `Nếu hủy hôm nay (${formatDate(nowDate)}): ${preview.policyLabel} (Hoàn ${formatCurrency(preview.refundAmount)})`;
  } else if (booking.status === BookingStatus.TAM_GIU && holdInfo) {
    policyHint = holdInfo.expired
      ? `Giữ chỗ đã quá hạn 15 phút (${formatDateTime(holdInfo.deadline)}).`
      : `Hạn thanh toán đặt cọc: ${formatDateTime(holdInfo.deadline)} (${holdInfo.label}).`;
  } else if (booking.status === BookingStatus.DA_HUY) {
    const fee = booking.cancellationFee ?? 0;
    const refund = booking.refundAmount ?? 0;
    policyHint = `Đã hủy • Phí hủy: ${formatCurrency(fee)} • Hoàn cọc: ${formatCurrency(refund)}`;
  } else if (booking.status === BookingStatus.DA_NHAN_PHONG) {
    policyHint = 'Đang lưu trú tại khách sạn — Vui lòng liên hệ Quầy lễ tân nếu cần đổi phòng hoặc gia hạn.';
  }

  const actions = [];
  if (booking.status === BookingStatus.TAM_GIU) {
    actions.push(`
      <button type="button" class="btn btn-success btn-sm" data-action="confirm-deposit" data-booking-id="${escapeHtml(booking.bookingId)}">
        Thanh toán đặt cọc
      </button>
    `);
  }
  if (
    booking.status === BookingStatus.TAM_GIU ||
    booking.status === BookingStatus.DA_XAC_NHAN
  ) {
    actions.push(`
      <button type="button" class="btn btn-outline btn-sm" data-action="modify-booking" data-booking-id="${escapeHtml(booking.bookingId)}">
        Sửa ngày / Hạng phòng
      </button>
      <button type="button" class="btn btn-outline-danger btn-sm" data-action="cancel-booking" data-booking-id="${escapeHtml(booking.bookingId)}">
        Hủy đặt phòng
      </button>
    `);
  }

  return `
    <article class="card guest-booking-card" data-booking-card="${escapeHtml(booking.bookingId)}">
      <div class="card-header">
        <div class="guest-booking-card-head">
          <div class="flex-gap-8">
            <span class="mono" style="font-size: 15px; font-weight: 700;">${escapeHtml(booking.bookingCode)}</span>
            ${renderBadge(statusMeta)}
            ${renderChannelBadge(booking.sourceChannel)}
          </div>
          <div class="text-muted" style="font-size: 12px; margin-top: 4px;">
            Đặt lúc ${escapeHtml(formatDateTime(booking.createdAt))} &bull; Khách: <strong>${escapeHtml(guest?.fullName || '—')}</strong> (${escapeHtml(guest?.phone || '—')})
          </div>
        </div>
        <div class="text-right">
          <div class="text-muted" style="font-size: 12px;">Tổng tiền phòng (${nights} đêm)</div>
          <div class="tabular-nums" style="font-size: 18px; font-weight: 700; color: var(--color-primary);">
            ${escapeHtml(formatCurrency(finalTotal))}
          </div>
        </div>
      </div>

      <div class="card-body">
        <div class="guest-booking-details-grid">
          <div class="guest-booking-detail">
            <span class="guest-detail-label">Hạng phòng &amp; Gói giá</span>
            <strong class="guest-detail-val">${escapeHtml(rt?.name || booking.roomTypeId)} &times; ${escapeHtml(booking.roomQuantity)} phòng</strong>
            <span class="text-muted" style="font-size: 12px;">${escapeHtml(rp?.name || booking.ratePlanId)}</span>
          </div>
          <div class="guest-booking-detail">
            <span class="guest-detail-label">Thời gian lưu trú</span>
            <strong class="guest-detail-val mono">${escapeHtml(formatDate(booking.checkInDate))} &rarr; ${escapeHtml(formatDate(booking.checkOutDate))}</strong>
            <span class="text-muted" style="font-size: 12px;">${nights} đêm (Nhận 14:00 • Trả 12:00)</span>
          </div>
          <div class="guest-booking-detail">
            <span class="guest-detail-label">Đặt cọc &amp; Khuyến mãi</span>
            <strong class="guest-detail-val tabular-nums">${escapeHtml(formatCurrency(booking.depositAmount))}</strong>
            <span class="text-muted" style="font-size: 12px;">
              ${
                booking.discountAmount > 0
                  ? `Đã giảm ${escapeHtml(formatCurrency(booking.discountAmount))}${promo ? ` (${escapeHtml(promo.code)})` : ''}`
                  : 'Không áp dụng mã giảm giá'
              }
            </span>
          </div>
        </div>

        ${
          policyHint
            ? `<div class="guest-booking-policy-note ${booking.status === BookingStatus.TAM_GIU && holdInfo?.expired ? 'is-warning' : ''}">${escapeHtml(policyHint)}</div>`
            : ''
        }
      </div>

      ${
        actions.length > 0
          ? `
            <div class="card-footer">
              <span class="text-muted" style="font-size: 12px;">Chính sách hủy áp dụng linh hoạt theo số ngày báo trước</span>
              <div class="flex-gap-8">${actions.join('')}</div>
            </div>
          `
          : ''
      }
    </article>
  `;
}

export function render(container, ctx) {
  const ui = ctx.ui;
  const state = ctx.getState();
  const currentCustomer = getCurrentCustomer(state);

  const routeParams = typeof ctx.getRouteParams === 'function' ? ctx.getRouteParams() : {};
  if (
    routeParams?.bookingCode &&
    routeParams.bookingCode !== uiState.lastRouteBookingCode
  ) {
    uiState.lookupQuery = routeParams.bookingCode;
    uiState.lastRouteBookingCode = routeParams.bookingCode;
  }

  const customerBookings = currentCustomer
    ? findBookingsForCustomer(state, currentCustomer)
    : [];
  const lookupResults = uiState.lookupQuery.trim()
    ? lookupBookingsByQuery(state, uiState.lookupQuery)
    : [];

  let displayedBookings = [];
  if (currentCustomer) {
    const mergedMap = new Map();
    for (const b of customerBookings) {
      mergedMap.set(b.bookingId, b);
    }
    if (uiState.lookupQuery.trim()) {
      for (const b of lookupResults) {
        mergedMap.set(b.bookingId, b);
      }
    }
    displayedBookings = Array.from(mergedMap.values())
      .filter((b) => matchesGuestStatusFilter(b.status, uiState.statusFilter))
      .sort((a, b) => compareDateTimes(b.createdAt || '', a.createdAt || ''));
  } else {
    displayedBookings = lookupResults;
  }

  const countByFilter = (filterKey) =>
    customerBookings.filter((b) => matchesGuestStatusFilter(b.status, filterKey)).length;

  const accountBannerHtml = currentCustomer
    ? `
      <div class="card mb-16">
        <div class="card-body">
          <div class="flex-between" style="gap: 16px;">
            <div>
              <div class="text-muted" style="font-size: 12px; font-weight: 600; text-transform: uppercase;">Tài khoản thành viên</div>
              <h3 style="margin: 2px 0 4px; font-size: 18px;">
                ${escapeHtml(currentCustomer.guest?.fullName || currentCustomer.account.email)}
              </h3>
              <div class="text-secondary" style="font-size: 13px;">
                Email: <span class="mono">${escapeHtml(currentCustomer.account.email)}</span> &bull;
                SĐT: <span class="mono">${escapeHtml(currentCustomer.account.phone)}</span>
                ${
                  currentCustomer.guest?.idNumber
                    ? ` &bull; ${escapeHtml(currentCustomer.guest.idType || 'CCCD')}: <span class="mono">${escapeHtml(currentCustomer.guest.idNumber)}</span>`
                    : ''
                }
              </div>
            </div>
            <div class="flex-gap-8">
              <button type="button" class="btn btn-primary btn-sm" id="btn-guest-new-booking">
                + Đặt phòng mới
              </button>
            </div>
          </div>

          <div class="flex-gap-8 mt-16" id="guest-booking-status-tabs">
            ${GUEST_STATUS_FILTERS.map((f) => {
              const cnt = f.key === 'ALL' ? customerBookings.length : countByFilter(f.key);
              const active = uiState.statusFilter === f.key;
              return `
                <button
                  type="button"
                  class="btn btn-sm ${active ? 'btn-primary' : 'btn-outline'}"
                  data-guest-status-filter="${escapeHtml(f.key)}"
                >
                  ${escapeHtml(f.label)} (${cnt})
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `
    : `
      <div class="card guest-lookup-card mb-16">
        <div class="card-body">
          <div class="flex-between mb-12">
            <div>
              <h3 class="card-title">Tra cứu Đơn đặt phòng (Chưa đăng nhập)</h3>
              <p class="card-subtitle">
                Nhập <strong>Mã đặt phòng</strong> (VD: <span class="mono">BK-202612-005</span>) hoặc <strong>Số điện thoại</strong> (VD: <span class="mono">0938112233</span>) để xem, sửa ngày, thanh toán cọc hoặc hủy đơn.
              </p>
            </div>
            <div class="flex-gap-8">
              <button type="button" class="btn btn-outline btn-sm" data-action="myb-open-login">Đăng nhập</button>
              <button type="button" class="btn btn-primary btn-sm" data-action="myb-open-register">Đăng ký</button>
            </div>
          </div>
          <div id="guest-lookup-error-banner" hidden></div>
          <form id="guest-lookup-form" class="guest-lookup-form" novalidate>
            <div class="form-group" style="flex: 1; margin-bottom: 0;">
              <label class="form-label sr-only" for="guest-lookup-input">Mã đặt phòng hoặc Số điện thoại</label>
              <input
                type="search"
                id="guest-lookup-input"
                class="form-control"
                data-field="lookupQuery"
                placeholder="Nhập mã booking (VD: BK-202612-005) hoặc SĐT (VD: 0938112233)..."
                value="${escapeHtml(uiState.lookupQuery)}"
              >
              <div class="field-error" data-field-error="lookupQuery"></div>
            </div>
            <button type="submit" class="btn btn-primary">Tra cứu đơn</button>
            ${
              uiState.lookupQuery.trim()
                ? '<button type="button" class="btn btn-outline" id="btn-clear-lookup">Xóa</button>'
                : ''
            }
          </form>
        </div>
      </div>
    `;

  const secondaryLookupHtml = currentCustomer
    ? `
      <div class="card mb-16">
        <div class="card-body">
          <div id="guest-lookup-error-banner" hidden></div>
          <form id="guest-lookup-form" class="guest-lookup-form" novalidate>
            <div class="form-group" style="flex: 1; margin-bottom: 0;">
              <label class="form-label" for="guest-lookup-input">Tra cứu thêm đơn đặt bằng Mã booking / Số điện thoại (nếu đặt trước khi đăng ký)</label>
              <input
                type="search"
                id="guest-lookup-input"
                class="form-control"
                data-field="lookupQuery"
                placeholder="VD: BK-202612-005 hoặc 0938112233..."
                value="${escapeHtml(uiState.lookupQuery)}"
              >
              <div class="field-error" data-field-error="lookupQuery"></div>
            </div>
            <button type="submit" class="btn btn-outline" style="align-self: flex-end;">Tra cứu</button>
            ${
              uiState.lookupQuery.trim()
                ? '<button type="button" class="btn btn-outline" id="btn-clear-lookup" style="align-self: flex-end;">Xóa</button>'
                : ''
            }
          </form>
        </div>
      </div>
    `
    : '';

  let listContentHtml = '';
  if (displayedBookings.length === 0) {
    const emptyMessage = currentCustomer
      ? 'Chưa có đơn đặt phòng nào trong mục này.'
      : uiState.lookupQuery.trim()
        ? `Không tìm thấy đơn đặt phòng nào khớp với "${escapeHtml(uiState.lookupQuery.trim())}". Vui lòng kiểm tra lại mã booking hoặc số điện thoại.`
        : 'Nhập mã đặt phòng hoặc số điện thoại ở trên, hoặc đăng nhập tài khoản để xem danh sách đơn đặt phòng của bạn.';
    listContentHtml = `
      <div class="card">
        <div class="card-body">
          <div class="table-empty">
            <p style="margin-bottom: 12px;">${emptyMessage}</p>
            <button type="button" class="btn btn-primary btn-sm" id="btn-empty-go-book">
              Tìm &amp; Đặt phòng ngay
            </button>
          </div>
        </div>
      </div>
    `;
  } else {
    listContentHtml = `
      <div class="guest-booking-list" id="guest-booking-list">
        ${displayedBookings.map((b) => renderBookingCard(b, state, ctx)).join('')}
      </div>
    `;
  }

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h2 class="page-title">Đơn đặt phòng của tôi</h2>
        <p class="page-subtitle">
          Xem lịch sử đặt phòng, thanh toán đặt cọc giữ chỗ 15 phút, thay đổi ngày lưu trú hoặc hủy đơn theo chính sách hoàn hủy linh hoạt.
        </p>
      </div>
    </div>

    ${accountBannerHtml}
    ${secondaryLookupHtml}
    ${listContentHtml}
  `;

  // Events
  container.querySelector('#btn-guest-new-booking')?.addEventListener('click', () => {
    ctx.navigate('book');
  });
  container.querySelector('#btn-empty-go-book')?.addEventListener('click', () => {
    ctx.navigate('book');
  });

  container.querySelector('[data-action="myb-open-login"]')?.addEventListener('click', () => {
    ctx.openAuthModal?.('login');
  });
  container.querySelector('[data-action="myb-open-register"]')?.addEventListener('click', () => {
    ctx.openAuthModal?.('register');
  });

  container.querySelector('#guest-booking-status-tabs')?.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-guest-status-filter]');
    if (!btn) return;
    uiState.statusFilter = btn.getAttribute('data-guest-status-filter') || 'ALL';
    render(container, ctx);
  });

  const lookupForm = container.querySelector('#guest-lookup-form');
  if (lookupForm) {
    lookupForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const inputEl = container.querySelector('#guest-lookup-input');
      const errorEl = container.querySelector('#guest-lookup-error-banner');
      clearFieldErrors(lookupForm);
      clearErrorBanner(errorEl);

      const val = String(inputEl?.value || '').trim();
      uiState.lookupQuery = val;
      if (!val) {
        setFieldError('lookupQuery', 'Vui lòng nhập Mã đặt phòng hoặc Số điện thoại để tra cứu.', lookupForm);
        renderErrorBanner(errorEl, 'Vui lòng nhập Mã đặt phòng hoặc Số điện thoại cần tra cứu.');
        return;
      }
      render(container, ctx);
    });
  }

  container.querySelector('#btn-clear-lookup')?.addEventListener('click', () => {
    uiState.lookupQuery = '';
    render(container, ctx);
  });

  // Booking Card actions (Confirm Deposit, Modify, Cancel)
  container.querySelector('#guest-booking-list')?.addEventListener('click', (ev) => {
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
      openConfirmDepositModal(booking, guest, rt, ctx, { allowCash: false });
    } else if (action === 'modify-booking') {
      openModifyBookingModal(booking, guest, ctx);
    } else if (action === 'cancel-booking') {
      openCancelBookingModal(booking, guest, rt, rp, ctx);
    }
  });
}
