/**
 * screen1.js — Màn hình 1: Tìm & Đặt phòng Trực tuyến (UC-01, Đặng Phú Thành).
 * Tuân thủ BR-01 (DateRange [a, b)), BR-02, BR-03 (Giữ chỗ 15p & Đặt cọc),
 * BR-08 (Giá mùa & cuối tuần), BR-09 (Mã khuyến mãi <<extend>>) & NFR-01 (Chống Overbooking OTA/Web/Quầy).
 */

import { DateRange } from '../../domain/DateRange.js';
import * as BookingService from '../../domain/BookingService.js';
import { getCurrentCustomer } from '../../domain/AuthService.js';
import {
  DomainError,
  createPricingEngineFromState,
} from '../../domain/DomainUtils.js';
import {
  PaymentType,
  SourceChannel,
} from '../../domain/SeedData.js';

export const meta = {
  id: 'screen-1',
  numberLabel: '01',
  moduleName: 'screen1.js',
  navTitle: 'Tìm & Đặt phòng Trực tuyến',
  subtitle: 'Tìm phòng trống theo khoảng ngày nửa mở [a, b), áp mã khuyến mãi (<<extend>>) & thanh toán đặt cọc',
  cluster: 'Cụm 1: Đặt phòng & Khuyến mãi',
  owner: 'Đặng Phú Thành',
  useCases: ['UC-01'],
  rules: ['BR-01', 'BR-02', 'BR-03', 'BR-08', 'BR-09', 'NFR-01'],
  description:
    'Kiểm tra tồn kho phòng trống theo RoomType trên khoảng [checkInDate, checkOutDate), tính giá từng đêm qua ranh giới mùa/cuối tuần, áp dụng mã khuyến mãi, giữ chỗ 15 phút (TAM_GIU) và mô phỏng chống bán trùng Web/OTA/Quầy.',
};

const DAY_NAMES_VI = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

const uiState = {
  checkInDate: '2026-12-03',
  checkOutDate: '2026-12-05',
  roomQuantity: 1,
  guestCount: 2,
  selectedRoomTypeId: 'RT-STD',
  selectedRatePlanId: 'RP-STD',
  promoCodeInput: '',
  appliedPromoCode: '',
  guestForm: {
    fullName: '',
    phone: '',
    email: '',
    idNumber: '',
  },
  selectedPaymentType: PaymentType.CARD,
  selectedSourceChannel: SourceChannel.WEBSITE,
  activeBookingId: null,
  confirmedBookingId: null,
  syncedCustomerId: null,
  lastRouteApplied: '',
};

function buildGuestFormFromCustomer(currentCustomer) {
  if (!currentCustomer) {
    return { fullName: '', phone: '', email: '', idNumber: '' };
  }
  const { account, guest } = currentCustomer;
  return {
    fullName: guest?.fullName || '',
    phone: guest?.phone || account?.phone || '',
    email: account?.email || guest?.email || '',
    idNumber: guest?.idNumber || '',
  };
}

function renderCustomerAuthBanner(currentCustomer, ui) {
  if (currentCustomer) {
    const displayName = currentCustomer.guest?.fullName || currentCustomer.account.email;
    return `
      <div class="s1-auth-banner is-logged-in" id="s1-customer-auth-banner">
        <div class="s1-auth-banner-main">
          <div class="s1-auth-banner-title">
            Tài khoản khách: <strong>${ui.escapeHtml(displayName)}</strong>
          </div>
          <div class="s1-auth-banner-sub">
            ${ui.escapeHtml(currentCustomer.account.email)} &bull; Đã tự động điền thông tin từ hồ sơ
          </div>
        </div>
        <div class="s1-auth-banner-actions">
          <button type="button" class="btn btn-outline btn-xs" data-action="refill-customer-info">Điền lại</button>
          <button type="button" class="btn btn-outline btn-xs" data-action="s1-logout">Đăng xuất</button>
        </div>
      </div>
    `;
  }

  return `
    <div class="s1-auth-banner is-guest" id="s1-customer-auth-banner">
      <div class="s1-auth-banner-main">
        <div class="s1-auth-banner-title">Đặt phòng với tư cách Khách vãng lai</div>
        <div class="s1-auth-banner-sub">Đăng nhập để tự động điền sẵn họ tên, SĐT, email &amp; CCCD</div>
      </div>
      <div class="s1-auth-banner-actions">
        <button type="button" class="btn btn-outline btn-xs" data-action="s1-open-login">Đăng nhập</button>
        <button type="button" class="btn btn-primary btn-xs" data-action="s1-open-register">Đăng ký</button>
      </div>
    </div>
  `;
}

function getSafeRange(checkInDate, checkOutDate) {
  try {
    return { range: new DateRange(checkInDate, checkOutDate), error: null };
  } catch (err) {
    return { range: null, error: err };
  }
}

function syncGuestInputsFromDom(panelEl) {
  if (!panelEl) return;
  const readVal = (selector) => {
    const el = panelEl.querySelector(selector);
    return el ? el.value : '';
  };
  uiState.guestForm.fullName = readVal('[data-field="guestInfo.fullName"]');
  uiState.guestForm.phone = readVal('[data-field="guestInfo.phone"]');
  uiState.guestForm.email = readVal('[data-field="guestInfo.email"]');
  uiState.guestForm.idNumber = readVal('[data-field="guestInfo.idNumber"]');
  uiState.promoCodeInput = readVal('[data-field="promoCode"]');
}

function renderNightlyRows(stayPrice, ui) {
  return stayPrice.nightlyBreakdown
    .map((night) => {
      const dayLabel = DAY_NAMES_VI[night.dayOfWeek] || '';
      const weekendBadge = night.isWeekend
        ? `<span class="badge badge-warning" style="margin-left:4px;">Cuối tuần &times;${night.weekendMultiplier.toFixed(2)}</span>`
        : '';
      const seasonBadge =
        night.seasonMultiplier !== 1
          ? `<span class="badge badge-primary" style="margin-left:4px;">${ui.escapeHtml(night.seasonName)} (&times;${night.seasonMultiplier.toFixed(2)})</span>`
          : `<span class="badge badge-neutral" style="margin-left:4px;">${ui.escapeHtml(night.seasonName)}</span>`;

      return `
        <tr>
          <td class="mono">${ui.escapeHtml(ui.formatDate(night.date))} (${ui.escapeHtml(dayLabel)})</td>
          <td>${seasonBadge}${weekendBadge}</td>
          <td class="num"><strong>${ui.escapeHtml(ui.formatCurrency(night.nightlyPrice))}</strong></td>
        </tr>
      `;
    })
    .join('');
}

function renderRoomTypeCards(state, range, selectedRatePlan, pricingEngine, ui, isGuestPortal = false) {
  const roomTypes = state.roomTypes || [];
  if (!range) {
    return `
      <div class="card">
        <div class="card-body">
          <div class="table-empty">Vui lòng chọn khoảng ngày nhận/trả phòng hợp lệ (ngày trả &gt; ngày nhận theo BR-01) để xem tồn kho và giá phòng.</div>
        </div>
      </div>
    `;
  }

  return roomTypes
    .map((rt) => {
      const availableCount = BookingService.getAvailableCount(state, rt.roomTypeId, range);
      const stayPrice = pricingEngine.calculateStayPrice(rt, range, selectedRatePlan, {
        roomQuantity: uiState.roomQuantity,
      });
      const isSelected = uiState.selectedRoomTypeId === rt.roomTypeId;

      let availabilityBadge = '';
      if (availableCount === 0) {
        availabilityBadge = '<span class="badge badge-danger">Hết phòng</span>';
      } else if (availableCount < uiState.roomQuantity) {
        availabilityBadge = `<span class="badge badge-warning">Chỉ còn ${availableCount} phòng (yêu cầu ${uiState.roomQuantity})</span>`;
      } else {
        availabilityBadge = `<span class="badge badge-trong-sach">Còn ${availableCount} phòng trống</span>`;
      }

      const capacityTotal = Number(rt.maxOccupancy) * uiState.roomQuantity;
      const capacityWarning =
        uiState.guestCount > capacityTotal
          ? `<span class="badge badge-warning">Tối đa ${rt.maxOccupancy} khách/phòng</span>`
          : '';

      return `
        <div class="card ${isSelected ? 's1-room-card--selected' : ''}" data-room-type-id="${ui.escapeHtml(rt.roomTypeId)}" style="${isSelected ? 'border-color: var(--color-primary); box-shadow: 0 0 0 2px rgba(29, 78, 216, 0.14);' : ''}">
          <div class="card-header">
            <div>
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <h3 class="card-title">${ui.escapeHtml(rt.name)}</h3>
                <span class="badge badge-neutral mono">${ui.escapeHtml(rt.code)}</span>
                ${availabilityBadge}
                ${capacityWarning}
              </div>
              <p class="card-subtitle" style="margin-top:4px;">
                Diện tích ${ui.escapeHtml(rt.area)} m² &bull; Tối đa ${ui.escapeHtml(rt.maxOccupancy)} khách/phòng &bull; Giá gốc ${ui.escapeHtml(ui.formatCurrency(rt.basePrice))}/đêm
              </p>
            </div>
            <div style="text-align:right;">
              <div class="text-muted" style="font-size:12px;">Tổng ${uiState.roomQuantity} phòng &times; ${stayPrice.nights} đêm</div>
              <div style="font-size:18px; font-weight:700; color:var(--color-primary);" class="tabular-nums">
                ${ui.escapeHtml(ui.formatCurrency(stayPrice.baseTotal))}
              </div>
            </div>
          </div>
          <div class="card-body">
            <p class="text-secondary" style="font-size:13px; margin-bottom:10px;">${ui.escapeHtml(rt.amenities)}</p>
            <div class="table-wrapper">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Đêm lưu trú</th>
                    <th>${isGuestPortal ? 'Áp dụng giá mùa &amp; cuối tuần' : 'Hệ số mùa &amp; cuối tuần (BR-08)'}</th>
                    <th class="num">Đơn giá / đêm</th>
                  </tr>
                </thead>
                <tbody>
                  ${renderNightlyRows(stayPrice, ui)}
                </tbody>
              </table>
            </div>
          </div>
          <div class="card-footer" style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
            <span class="text-muted" style="font-size:12.5px;">
              Gói giá đang tính: <strong>${ui.escapeHtml(selectedRatePlan.name)}</strong> (cọc ${ui.escapeHtml(selectedRatePlan.depositPercent)}%)
            </span>
            <button
              type="button"
              class="btn ${isSelected ? 'btn-primary' : 'btn-outline'} btn-sm"
              data-action="select-room-type"
              data-room-type-id="${ui.escapeHtml(rt.roomTypeId)}"
            >
              ${isSelected ? 'Đang chọn hạng phòng này' : 'Chọn hạng phòng này'}
            </button>
          </div>
        </div>
      `;
    })
    .join('');
}

function renderQuoteSummaryHtml(quote, ui) {
  if (!quote) return '';
  return `
    <div style="background:var(--bg-subtle); border:1px solid var(--border-color); border-radius:var(--radius-md); padding:14px;">
      <div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:13px;">
        <span class="text-secondary">Tiền phòng (${ui.escapeHtml(quote.roomQuantity)} phòng &times; ${ui.escapeHtml(quote.nights)} đêm):</span>
        <strong class="tabular-nums">${ui.escapeHtml(ui.formatCurrency(quote.baseTotal))}</strong>
      </div>
      ${
        quote.promoApplied
          ? `
            <div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:13px; color:var(--color-success-text);">
              <span>Giảm giá mã <strong>${ui.escapeHtml(quote.promoValidation.promo.code)}</strong>:</span>
              <strong class="tabular-nums">-${ui.escapeHtml(ui.formatCurrency(quote.discountAmount))}</strong>
            </div>
          `
          : ''
      }
      <div style="display:flex; justify-content:space-between; padding-top:8px; border-top:1px dashed var(--border-strong); margin-bottom:6px; font-size:14px;">
        <span><strong>Tổng cộng sau giảm:</strong></span>
        <strong class="tabular-nums">${ui.escapeHtml(ui.formatCurrency(quote.finalTotal))}</strong>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; font-size:15px; color:var(--color-primary);">
        <span><strong>Tiền đặt cọc cần thanh toán (${ui.escapeHtml(quote.depositPercent)}%):</strong></span>
        <strong class="tabular-nums" style="font-size:17px;">${ui.escapeHtml(ui.formatCurrency(quote.depositAmount))}</strong>
      </div>
    </div>
  `;
}

function renderPromoDropdownHtml({
  promotions,
  pricingEngine,
  selectedRoomType,
  range,
  selectedRatePlan,
  quote,
  bookingDate,
  appliedPromoCode,
  isGuestPortal,
  ui,
}) {
  const allPromos = Array.isArray(promotions) ? promotions : [];
  const baseTotal = quote?.baseTotal ?? 0;

  const items = allPromos
    .map((promo) => {
      const validation =
        range && selectedRoomType && selectedRatePlan
          ? pricingEngine.validatePromotion(promo, range, baseTotal, {
              promotions: allPromos,
              bookingDate,
            })
          : null;

      const isDead =
        validation &&
        (validation.reasonCode === 'PROMO_EXPIRED' ||
          validation.reasonCode === 'PROMO_MAX_USAGE_REACHED');

      if (isGuestPortal && isDead) {
        return null;
      }

      const isApplied =
        appliedPromoCode &&
        String(appliedPromoCode).trim().toUpperCase() === String(promo.code).trim().toUpperCase();

      let badgeHtml = '';
      if (validation?.valid) {
        const discount = pricingEngine.calculateDiscount(promo, baseTotal);
        badgeHtml = `<span class="promo-picker-badge is-eligible">Giảm -${ui.escapeHtml(
          ui.formatCurrency(discount)
        )}</span>`;
      } else if (validation?.reasonCode === 'PROMO_MIN_AMOUNT_NOT_MET') {
        badgeHtml = `<span class="promo-picker-badge is-warn">Từ ${ui.escapeHtml(
          ui.formatCurrency(promo.minBookingAmount)
        )}</span>`;
      } else if (validation) {
        badgeHtml = `<span class="promo-picker-badge is-muted">${
          validation.reasonCode === 'PROMO_MAX_USAGE_REACHED' ? 'Hết lượt' : 'Hết hạn'
        }</span>`;
      }

      return `
        <button
          type="button"
          class="promo-picker-item ${isApplied ? 'is-selected' : ''}"
          data-action="select-promo"
          data-promo-code="${ui.escapeHtml(promo.code)}"
          role="option"
          aria-selected="${isApplied ? 'true' : 'false'}"
        >
          <div class="promo-picker-item-main">
            <div class="promo-picker-code mono">${ui.escapeHtml(promo.code)}</div>
            <div class="promo-picker-desc">${ui.escapeHtml(promo.description || '')}</div>
          </div>
          ${badgeHtml}
        </button>
      `;
    })
    .filter(Boolean);

  if (items.length === 0) {
    return `
      <div class="promo-picker-header">
        <span>Khuyến mãi khả dụng</span>
      </div>
      <div style="padding:10px; font-size:12.5px; color:var(--text-muted);">
        Hiện chưa có mã khuyến mãi khả dụng.
      </div>
    `;
  }

  return `
    <div class="promo-picker-header">
      <span>Chọn mã khuyến mãi</span>
      <span>${items.length} ưu đãi</span>
    </div>
    ${items.join('')}
  `;
}

function renderRightPanel(state, range, selectedRoomType, selectedRatePlan, pricingEngine, ctx) {
  const ui = ctx.ui;
  const isGuestPortal = ctx.appMode === 'guest';
  const activeBooking = uiState.activeBookingId
    ? (state.bookings || []).find((b) => b.bookingId === uiState.activeBookingId) || null
    : null;
  const confirmedBooking = uiState.confirmedBookingId
    ? (state.bookings || []).find((b) => b.bookingId === uiState.confirmedBookingId) || null
    : null;

  if (activeBooking) {
    const rt = (state.roomTypes || []).find((r) => r.roomTypeId === activeBooking.roomTypeId);
    const guest = (state.guests || []).find((g) => g.guestId === activeBooking.guestId);
    const rp = (state.ratePlans || []).find((p) => p.ratePlanId === activeBooking.ratePlanId);
    const netTotal = Math.max(0, activeBooking.totalRoomCharge - activeBooking.discountAmount);
    const holdExpiryHint = isGuestPortal
      ? 'Nếu quá hạn 15 phút mà chưa thanh toán cọc, hệ thống sẽ tự động hủy giữ chỗ để giải phóng phòng.'
      : 'Nếu quá hạn 15 phút mà chưa thanh toán cọc, hệ thống tự động hủy (có thể thử nút <strong>+16p</strong> trên thanh công cụ).';

    return `
      <div class="card" id="s1-booking-panel">
        <div class="card-header">
          <div>
            <h3 class="card-title">Thanh toán Đặt cọc &amp; Xác nhận (BR-03)</h3>
            <p class="card-subtitle">Đơn đang được giữ chỗ tạm thời trong 15 phút</p>
          </div>
          ${ui.renderBadge(ui.BOOKING_STATUS_META[activeBooking.status])}
        </div>
        <div class="card-body">
          <div id="s1-booking-error-banner" hidden></div>

          <div class="info-banner" style="margin-bottom:14px;">
            <div class="error-banner-body">
              <div class="error-banner-content">
                <div class="error-banner-header">
                  <span class="error-banner-title">Mã giữ chỗ: <span class="mono">${ui.escapeHtml(activeBooking.bookingCode)}</span></span>
                </div>
                <p class="error-banner-message">
                  Hạn giữ chỗ: <strong class="mono">${ui.escapeHtml(ui.formatDateTime(activeBooking.holdExpiresAt))}</strong>.
                  ${holdExpiryHint}
                </p>
              </div>
            </div>
          </div>

          <div style="background:var(--bg-subtle); border:1px solid var(--border-color); border-radius:var(--radius-md); padding:14px; margin-bottom:16px; font-size:13.5px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
              <span class="text-secondary">Khách đặt:</span>
              <strong>${ui.escapeHtml(guest?.fullName || '—')} (${ui.escapeHtml(guest?.phone || '—')})</strong>
            </div>
            <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
              <span class="text-secondary">Hạng phòng:</span>
              <strong>${ui.escapeHtml(rt?.name || activeBooking.roomTypeId)} &times; ${ui.escapeHtml(activeBooking.roomQuantity)} phòng</strong>
            </div>
            <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
              <span class="text-secondary">Thời gian lưu trú:</span>
              <strong class="mono">${ui.escapeHtml(ui.formatDate(activeBooking.checkInDate))} &rarr; ${ui.escapeHtml(ui.formatDate(activeBooking.checkOutDate))}</strong>
            </div>
            <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
              <span class="text-secondary">Gói giá:</span>
              <strong>${ui.escapeHtml(rp?.name || activeBooking.ratePlanId)}</strong>
            </div>
            <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
              <span class="text-secondary">Tổng tiền sau giảm:</span>
              <strong class="tabular-nums">${ui.escapeHtml(ui.formatCurrency(netTotal))}</strong>
            </div>
            <div style="display:flex; justify-content:space-between; padding-top:8px; border-top:1px dashed var(--border-strong); color:var(--color-primary); font-size:15px;">
              <span><strong>Số tiền đặt cọc:</strong></span>
              <strong class="tabular-nums">${ui.escapeHtml(ui.formatCurrency(activeBooking.depositAmount))}</strong>
            </div>
          </div>

          <div class="form-group" style="margin-bottom:16px;">
            <label class="form-label" for="s1-payment-type">Phương thức thanh toán đặt cọc</label>
            <select class="form-select" id="s1-payment-type" data-field="paymentMethod">
              <option value="${PaymentType.CARD}" ${uiState.selectedPaymentType === PaymentType.CARD ? 'selected' : ''}>Thanh toán thẻ (Visa / Mastercard)</option>
              <option value="${PaymentType.BANK_TRANSFER}" ${uiState.selectedPaymentType === PaymentType.BANK_TRANSFER ? 'selected' : ''}>Chuyển khoản ngân hàng / VietQR</option>
            </select>
            <div class="field-error" data-field-error="paymentMethod"></div>
          </div>

          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn btn-success" data-action="confirm-deposit" style="flex:1;">
              Xác nhận thanh toán đặt cọc
            </button>
            <button type="button" class="btn btn-outline" data-action="reset-booking-flow">
              Đặt đơn khác
            </button>
          </div>
        </div>
      </div>
    `;
  }

  if (confirmedBooking) {
    const rt = (state.roomTypes || []).find((r) => r.roomTypeId === confirmedBooking.roomTypeId);
    const guest = (state.guests || []).find((g) => g.guestId === confirmedBooking.guestId);
    const depositPayment = (state.payments || []).find(
      (p) => p.bookingId === confirmedBooking.bookingId && p.paymentPurpose === 'DEPOSIT'
    );

    return `
      <div class="card" id="s1-booking-panel">
        <div class="card-header">
          <div>
            <h3 class="card-title">Đặt phòng Thành công</h3>
            <p class="card-subtitle">Đã ghi nhận thanh toán đặt cọc &amp; đồng bộ tồn kho</p>
          </div>
          ${ui.renderBadge(ui.BOOKING_STATUS_META[confirmedBooking.status])}
        </div>
        <div class="card-body">
          <div class="success-banner" style="margin-bottom:16px;">
            <div class="error-banner-body">
              <div class="error-banner-content">
                <div class="error-banner-header">
                  <span class="error-banner-title">Mã đặt phòng: <span class="mono">${ui.escapeHtml(confirmedBooking.bookingCode)}</span></span>
                </div>
                <p class="error-banner-message">
                  Đơn đặt phòng đã được xác nhận (DA_XAC_NHAN). Quỹ phòng trống đã được đồng bộ sang các kênh OTA.
                </p>
              </div>
            </div>
          </div>

          <div style="background:var(--bg-subtle); border:1px solid var(--border-color); border-radius:var(--radius-md); padding:14px; margin-bottom:16px; font-size:13.5px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
              <span class="text-secondary">Khách hàng:</span>
              <strong>${ui.escapeHtml(guest?.fullName || '—')}</strong>
            </div>
            <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
              <span class="text-secondary">Hạng phòng:</span>
              <strong>${ui.escapeHtml(rt?.name || confirmedBooking.roomTypeId)} &times; ${ui.escapeHtml(confirmedBooking.roomQuantity)} phòng</strong>
            </div>
            <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
              <span class="text-secondary">Nhận &rarr; Trả phòng:</span>
              <strong class="mono">${ui.escapeHtml(ui.formatDate(confirmedBooking.checkInDate))} &rarr; ${ui.escapeHtml(ui.formatDate(confirmedBooking.checkOutDate))}</strong>
            </div>
            <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
              <span class="text-secondary">Đã đặt cọc:</span>
              <strong class="tabular-nums" style="color:var(--color-success-text);">${ui.escapeHtml(ui.formatCurrency(confirmedBooking.depositAmount))}</strong>
            </div>
            ${
              depositPayment
                ? `
                  <div style="display:flex; justify-content:space-between;">
                    <span class="text-secondary">Mã giao dịch:</span>
                    <span class="mono">${ui.escapeHtml(depositPayment.transactionRef)}</span>
                  </div>
                `
                : ''
            }
          </div>

          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" data-action="reset-booking-flow">
              ${isGuestPortal ? 'Đặt thêm phòng khác' : 'Tạo đơn đặt phòng mới'}
            </button>
            ${
              isGuestPortal
                ? `
                  <button type="button" class="btn btn-outline" data-action="go-my-bookings" data-booking-code="${ui.escapeHtml(confirmedBooking.bookingCode)}">
                    Xem đơn đặt phòng của tôi
                  </button>
                `
                : `
                  <button type="button" class="btn btn-outline" data-action="go-screen-3">
                    Mở Sơ đồ phòng (#03)
                  </button>
                  <button type="button" class="btn btn-outline" data-action="go-screen-2">
                    Quản lý đơn (#02)
                  </button>
                `
            }
          </div>
        </div>
      </div>
    `;
  }

  let quote = null;
  if (range && selectedRoomType && selectedRatePlan) {
    quote = pricingEngine.calculateBookingQuote({
      roomType: selectedRoomType,
      range,
      ratePlan: selectedRatePlan,
      roomQuantity: uiState.roomQuantity,
      promoCode: uiState.appliedPromoCode || null,
      bookingDate: ctx.getNowDate(),
    });
  }

  return `
    <div class="card" id="s1-booking-panel" style="position:sticky; top:calc(var(--topbar-height) + 16px);">
      <div class="card-header">
        <div>
          <h3 class="card-title">Thông tin Đặt phòng &amp; Đặt cọc</h3>
          <p class="card-subtitle">
            ${selectedRoomType ? `Đang chọn: <strong>${ui.escapeHtml(selectedRoomType.name)}</strong>` : 'Chọn hạng phòng bên trái'}
          </p>
        </div>
        ${isGuestPortal ? '' : '<span class="badge badge-primary">UC-01</span>'}
      </div>
      <div class="card-body">
        ${isGuestPortal ? renderCustomerAuthBanner(getCurrentCustomer(state), ui) : ''}
        <div id="s1-booking-error-banner" hidden></div>

        <form id="s1-booking-form" novalidate>
          ${
            !isGuestPortal
              ? `
                <div class="form-group" style="margin-bottom:14px;">
                  <label class="form-label" for="s1-source-channel">Kênh tiếp nhận đặt phòng</label>
                  <select class="form-select" id="s1-source-channel" data-field="sourceChannel">
                    <option value="${SourceChannel.WEBSITE}" ${uiState.selectedSourceChannel === SourceChannel.WEBSITE ? 'selected' : ''}>Website trực tiếp (WEBSITE)</option>
                    <option value="${SourceChannel.RECEPTION}" ${uiState.selectedSourceChannel === SourceChannel.RECEPTION ? 'selected' : ''}>Đặt tại Quầy lễ tân (RECEPTION)</option>
                  </select>
                </div>
              `
              : ''
          }
          <div class="form-group" style="margin-bottom:14px;">
            <label class="form-label" for="s1-rate-plan">${isGuestPortal ? 'Chính sách giá' : 'Gói chính sách giá (RatePlan)'}</label>
            <select class="form-select" id="s1-rate-plan" data-field="ratePlanId">
              ${(state.ratePlans || [])
                .map(
                  (rp) => `
                  <option value="${ui.escapeHtml(rp.ratePlanId)}" ${rp.ratePlanId === uiState.selectedRatePlanId ? 'selected' : ''}>
                    ${ui.escapeHtml(rp.name)} — Đặt cọc ${ui.escapeHtml(rp.depositPercent)}%
                  </option>
                `
                )
                .join('')}
            </select>
            <div class="field-error" data-field-error="ratePlanId"></div>
          </div>

          <div class="form-grid" style="margin-bottom:14px;">
            <div class="form-group">
              <label class="form-label" for="s1-guest-name">Họ và tên khách <span style="color:var(--color-danger);">*</span></label>
              <input
                type="text"
                id="s1-guest-name"
                class="form-control"
                data-field="guestInfo.fullName"
                placeholder="VD: Nguyễn Minh Khôi"
                value="${ui.escapeHtml(uiState.guestForm.fullName)}"
              >
              <div class="field-error" data-field-error="guestInfo.fullName"></div>
            </div>

            <div class="form-group">
              <label class="form-label" for="s1-guest-phone">Số điện thoại <span style="color:var(--color-danger);">*</span></label>
              <input
                type="tel"
                id="s1-guest-phone"
                class="form-control"
                data-field="guestInfo.phone"
                placeholder="VD: 0901234567"
                value="${ui.escapeHtml(uiState.guestForm.phone)}"
              >
              <div class="field-error" data-field-error="guestInfo.phone"></div>
            </div>

            <div class="form-group">
              <label class="form-label" for="s1-guest-email">Email nhận xác nhận</label>
              <input
                type="email"
                id="s1-guest-email"
                class="form-control"
                data-field="guestInfo.email"
                placeholder="VD: khoi@example.com"
                value="${ui.escapeHtml(uiState.guestForm.email)}"
              >
              <div class="field-error" data-field-error="guestInfo.email"></div>
            </div>

            <div class="form-group">
              <label class="form-label" for="s1-guest-id">Số CCCD / Hộ chiếu</label>
              <input
                type="text"
                id="s1-guest-id"
                class="form-control"
                data-field="guestInfo.idNumber"
                placeholder="VD: 079201001122"
                value="${ui.escapeHtml(uiState.guestForm.idNumber)}"
              >
              <div class="field-error" data-field-error="guestInfo.idNumber"></div>
            </div>
          </div>

          <div class="form-group promo-picker-wrap" id="s1-promo-picker-wrap" style="margin-bottom:14px;">
            <label class="form-label" for="s1-promo-code">${isGuestPortal ? 'Mã khuyến mãi' : 'Mã khuyến mãi (<code>&lt;&lt;extend&gt;&gt;</code> BR-09)'}</label>
            <div style="display:flex; gap:8px;">
              <input
                type="text"
                id="s1-promo-code"
                class="form-control mono"
                data-field="promoCode"
                placeholder="Chọn hoặc nhập mã khuyến mãi..."
                value="${ui.escapeHtml(uiState.promoCodeInput)}"
                autocomplete="off"
                style="text-transform:uppercase;"
              >
              <button type="button" class="btn btn-outline" data-action="apply-promo" style="white-space:nowrap;">
                Áp dụng mã KM
              </button>
              ${
                uiState.appliedPromoCode
                  ? `
                    <button type="button" class="btn btn-outline" data-action="clear-promo" title="Bỏ mã khuyến mãi" style="white-space:nowrap;">
                      Bỏ mã
                    </button>
                  `
                  : ''
              }
            </div>
            <div class="promo-picker-dropdown" id="s1-promo-dropdown" role="listbox" aria-label="Danh sách mã khuyến mãi" hidden>
              ${renderPromoDropdownHtml({
                promotions: state.promotions || [],
                pricingEngine,
                selectedRoomType,
                range,
                selectedRatePlan,
                quote,
                bookingDate: ctx.getNowDate(),
                appliedPromoCode: uiState.appliedPromoCode,
                isGuestPortal,
                ui,
              })}
            </div>
            <div class="form-hint">${
              isGuestPortal
                ? 'Nhấn vào ô hoặc nút <strong>Áp dụng mã KM</strong> để chọn ưu đãi: <code>WELCOME10</code>, <code>VIP20</code>, <code>GIAM200K</code>'
                : 'Nhấn vào ô hoặc nút <strong>Áp dụng mã KM</strong> để chọn mã: <code>WELCOME10</code>, <code>VIP20</code>, <code>GIAM200K</code> • Mã lỗi mẫu: <code>EXPIRED2025</code>, <code>SOLDOUT50</code>'
            }</div>
            <div class="field-error" data-field-error="promoCode"></div>
          </div>

          <div id="s1-quote-summary" style="margin-bottom:16px;">
            ${renderQuoteSummaryHtml(quote, ui)}
          </div>

          <button
            type="submit"
            class="btn btn-primary btn-lg"
            style="width:100%;"
            ${!range || !selectedRoomType ? 'disabled' : ''}
          >
            Tạo giữ chỗ (15p)
          </button>
        </form>
      </div>
    </div>
  `;
}

function openOtaSimulationModal(container, ctx) {
  const ui = ctx.ui;
  const state = ctx.getState();

  const contentHtml = `
    <div id="s1-ota-error-banner" hidden></div>
    <p class="text-secondary" style="font-size:13px; margin-bottom:14px;">
      Mô phỏng nhận webhook đặt phòng từ kênh OTA (<strong>Booking.com / Agoda</strong>) qua <code>OtaChannelAdapter</code>.
      Hệ thống dùng chung khóa kiểm tra tồn kho <code>BookingService.getAvailableCount</code> để ngăn bán trùng phòng (<strong>NFR-01</strong>).
    </p>
    <form id="s1-ota-form" class="form-grid" novalidate>
      <div class="form-group">
        <label class="form-label" for="ota-channel">Kênh OTA</label>
        <select id="ota-channel" class="form-select" data-field="channel">
          <option value="${SourceChannel.OTA_BOOKING_COM}">Booking.com</option>
          <option value="${SourceChannel.OTA_AGODA}">Agoda</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label" for="ota-room-type">Hạng phòng</label>
        <select id="ota-room-type" class="form-select" data-field="roomTypeId">
          ${(state.roomTypes || [])
            .map(
              (rt) => `
              <option value="${ui.escapeHtml(rt.roomTypeId)}" ${rt.roomTypeId === uiState.selectedRoomTypeId ? 'selected' : ''}>
                ${ui.escapeHtml(rt.name)} (${ui.escapeHtml(rt.code)})
              </option>
            `
            )
            .join('')}
        </select>
        <div class="field-error" data-field-error="roomTypeId"></div>
      </div>
      <div class="form-group">
        <label class="form-label" for="ota-checkin">Ngày nhận phòng</label>
        <input type="date" id="ota-checkin" class="form-control" data-field="checkInDate" value="${ui.escapeHtml(uiState.checkInDate)}">
      </div>
      <div class="form-group">
        <label class="form-label" for="ota-checkout">Ngày trả phòng</label>
        <input type="date" id="ota-checkout" class="form-control" data-field="checkOutDate" value="${ui.escapeHtml(uiState.checkOutDate)}">
      </div>
      <div class="form-group">
        <label class="form-label" for="ota-qty">Số phòng OTA đặt</label>
        <input type="number" id="ota-qty" class="form-control" data-field="roomQuantity" min="1" max="10" value="1">
        <div class="field-error" data-field-error="roomQuantity"></div>
      </div>
      <div class="form-group">
        <label class="form-label" for="ota-guest-name">Tên khách từ OTA</label>
        <input type="text" id="ota-guest-name" class="form-control" data-field="guestName" value="Trần Quốc Bảo (OTA)">
      </div>
    </form>
  `;

  ui.openModal({
    title: 'Mô phỏng Đặt phòng từ OTA (Chống Overbooking)',
    contentHtml,
    footerHtml: `
      <button type="button" class="btn btn-outline" id="btn-ota-cancel">Đóng</button>
      <button type="button" class="btn btn-primary" id="btn-ota-submit">Gửi đơn OTA vào PMS</button>
    `,
    onMount(modalEl, close) {
      const cancelBtn = modalEl.querySelector('#btn-ota-cancel');
      const submitBtn = modalEl.querySelector('#btn-ota-submit');
      const bannerEl = modalEl.querySelector('#s1-ota-error-banner');

      if (cancelBtn) {
        cancelBtn.addEventListener('click', close);
      }
      if (submitBtn) {
        submitBtn.addEventListener('click', () => {
          const payload = {
            channel: modalEl.querySelector('#ota-channel')?.value,
            roomTypeId: modalEl.querySelector('#ota-room-type')?.value,
            checkInDate: modalEl.querySelector('#ota-checkin')?.value,
            checkOutDate: modalEl.querySelector('#ota-checkout')?.value,
            roomQuantity: Number(modalEl.querySelector('#ota-qty')?.value || 1),
            guestName: modalEl.querySelector('#ota-guest-name')?.value || 'Khách OTA',
            guestPhone: '0988112233',
            externalBookingId: `OTA-${Date.now().toString().slice(-6)}`,
            depositPaid: true,
          };

          let otaResult = null;
          let otaError = null;
          ctx.commit(
            (draft) => {
              try {
                otaResult = BookingService.syncFromOta(draft, payload, ctx.getNow());
              } catch (err) {
                otaError = err;
              }
            },
            { rerender: false }
          );

          if (otaError) {
            ui.applyDomainError(modalEl, bannerEl, otaError);
            return;
          }

          close();
          ui.showToast(
            `Đã tiếp nhận đơn OTA ${otaResult.booking.bookingCode} (${otaResult.booking.roomQuantity} phòng). Tồn kho đã cập nhật!`,
            'success',
            { title: 'Đồng bộ OTA thành công' }
          );
          render(container, ctx);
        });
      }
    },
  });
}

export function render(container, ctx) {
  const ui = ctx.ui;
  const state = ctx.getState();
  const isGuestPortal = ctx.appMode === 'guest';
  const routeParams = typeof ctx.getRouteParams === 'function' ? ctx.getRouteParams() : {};
  const routeKey = JSON.stringify(routeParams || {});
  if (routeParams && (routeParams.roomTypeId || routeParams.checkInDate) && routeKey !== uiState.lastRouteApplied) {
    if (routeParams.roomTypeId) {
      uiState.selectedRoomTypeId = routeParams.roomTypeId;
    }
    if (routeParams.checkInDate) {
      uiState.checkInDate = routeParams.checkInDate;
      if (!uiState.checkOutDate || uiState.checkOutDate <= routeParams.checkInDate) {
        uiState.checkOutDate = DateRange.addDays(routeParams.checkInDate, 1);
      }
    }
    uiState.activeBookingId = null;
    uiState.confirmedBookingId = null;
    uiState.lastRouteApplied = routeKey;
  }

  const currentCustomer = getCurrentCustomer(state);
  const currentAccountId = currentCustomer?.account?.accountId || null;

  if (currentAccountId !== uiState.syncedCustomerId) {
    if (currentCustomer) {
      uiState.guestForm = buildGuestFormFromCustomer(currentCustomer);
    } else if (uiState.syncedCustomerId !== null) {
      uiState.guestForm = { fullName: '', phone: '', email: '', idNumber: '' };
    }
    uiState.syncedCustomerId = currentAccountId;
  } else if (
    currentCustomer &&
    !uiState.guestForm.fullName &&
    !uiState.guestForm.phone &&
    !uiState.guestForm.email &&
    !uiState.guestForm.idNumber
  ) {
    uiState.guestForm = buildGuestFormFromCustomer(currentCustomer);
  }

  if (
    uiState.activeBookingId &&
    !(state.bookings || []).some((b) => b.bookingId === uiState.activeBookingId)
  ) {
    uiState.activeBookingId = null;
  }
  if (
    uiState.confirmedBookingId &&
    !(state.bookings || []).some((b) => b.bookingId === uiState.confirmedBookingId)
  ) {
    uiState.confirmedBookingId = null;
  }

  const roomTypes = state.roomTypes || [];
  const ratePlans = state.ratePlans || [];
  const selectedRoomType =
    roomTypes.find((rt) => rt.roomTypeId === uiState.selectedRoomTypeId) || roomTypes[0] || null;
  const selectedRatePlan =
    ratePlans.find((rp) => rp.ratePlanId === uiState.selectedRatePlanId) || ratePlans[0] || null;
  const pricingEngine = createPricingEngineFromState(state);

  const { range, error: rangeError } = getSafeRange(uiState.checkInDate, uiState.checkOutDate);

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h2 class="page-title">${isGuestPortal ? 'Tìm phòng trống &amp; Đặt phòng' : ui.escapeHtml(meta.navTitle)}</h2>
        <p class="page-subtitle">${
          isGuestPortal
            ? 'Chọn ngày nhận/trả phòng để xem phòng trống theo thời gian thực, giá chi tiết từng đêm &amp; ưu đãi trực tiếp.'
            : ui.escapeHtml(meta.subtitle)
        }</p>
      </div>
      <div class="page-actions">
        ${
          isGuestPortal
            ? '<span class="badge badge-primary">Đặt trực tiếp • Xác nhận tức thì</span>'
            : `
              <button type="button" class="btn btn-outline" data-action="simulate-ota">
                Mô phỏng Đặt từ OTA (Agoda/Booking.com)
              </button>
            `
        }
      </div>
    </div>

    <div class="card" id="s1-search-card" style="margin-bottom:20px;">
      <div class="card-body">
        <div id="s1-search-error-banner" hidden></div>
        <form id="s1-search-form" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap:12px; align-items:end;" novalidate>
          <div class="form-group">
            <label class="form-label" for="s1-checkin">${isGuestPortal ? 'Ngày nhận phòng' : 'Ngày nhận phòng (a)'}</label>
            <input type="date" id="s1-checkin" class="form-control" data-field="checkInDate" value="${ui.escapeHtml(uiState.checkInDate)}">
            <div class="field-error" data-field-error="checkInDate"></div>
          </div>
          <div class="form-group">
            <label class="form-label" for="s1-checkout">${isGuestPortal ? 'Ngày trả phòng' : 'Ngày trả phòng (b)'}</label>
            <input type="date" id="s1-checkout" class="form-control" data-field="checkOutDate" value="${ui.escapeHtml(uiState.checkOutDate)}">
            <div class="field-error" data-field-error="checkOutDate"></div>
          </div>
          <div class="form-group">
            <label class="form-label" for="s1-room-qty">Số lượng phòng</label>
            <input type="number" id="s1-room-qty" class="form-control" data-field="roomQuantity" min="1" max="10" value="${ui.escapeHtml(uiState.roomQuantity)}">
            <div class="field-error" data-field-error="roomQuantity"></div>
          </div>
          <div class="form-group">
            <label class="form-label" for="s1-guest-count">Số lượng khách</label>
            <input type="number" id="s1-guest-count" class="form-control" data-field="guestCount" min="1" max="20" value="${ui.escapeHtml(uiState.guestCount)}">
            <div class="field-error" data-field-error="guestCount"></div>
          </div>
          <div>
            <button type="submit" class="btn btn-primary" style="width:100%;">
              Tìm phòng trống
            </button>
          </div>
        </form>
      </div>
    </div>

    <div style="display:grid; grid-template-columns: minmax(0, 1.35fr) minmax(320px, 1fr); gap:20px; align-items:start;" class="s1-main-grid">
      <div id="s1-roomtype-list" style="display:flex; flex-direction:column; gap:16px;">
        ${renderRoomTypeCards(state, range, selectedRatePlan, pricingEngine, ui, isGuestPortal)}
      </div>
      <div id="s1-right-column">
        ${renderRightPanel(state, range, selectedRoomType, selectedRatePlan, pricingEngine, ctx)}
      </div>
    </div>
  `;

  if (rangeError) {
    ui.applyDomainError(
      container.querySelector('#s1-search-card'),
      container.querySelector('#s1-search-error-banner'),
      new DomainError('INVALID_DATE_RANGE', rangeError.message, { field: 'checkOutDate' })
    );
  }

  // Sự kiện tìm phòng trống
  const searchForm = container.querySelector('#s1-search-form');
  if (searchForm) {
    searchForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const searchCard = container.querySelector('#s1-search-card');
      const searchBanner = container.querySelector('#s1-search-error-banner');
      ui.clearFieldErrors(searchCard);
      ui.clearErrorBanner(searchBanner);

      const checkInDate = container.querySelector('#s1-checkin')?.value || '';
      const checkOutDate = container.querySelector('#s1-checkout')?.value || '';
      const roomQuantity = Number(container.querySelector('#s1-room-qty')?.value || 1);
      const guestCount = Number(container.querySelector('#s1-guest-count')?.value || 1);

      uiState.checkInDate = checkInDate;
      uiState.checkOutDate = checkOutDate;
      uiState.roomQuantity = Number.isInteger(roomQuantity) && roomQuantity >= 1 ? roomQuantity : 1;
      uiState.guestCount = Number.isInteger(guestCount) && guestCount >= 1 ? guestCount : 1;

      const { error } = getSafeRange(checkInDate, checkOutDate);
      if (error) {
        ui.applyDomainError(
          searchCard,
          searchBanner,
          new DomainError('INVALID_DATE_RANGE', error.message, { field: 'checkOutDate' })
        );
        return;
      }

      const bookingPanel = container.querySelector('#s1-booking-panel');
      syncGuestInputsFromDom(bookingPanel);
      render(container, ctx);
    });
  }

  // Nút mô phỏng OTA
  const otaBtn = container.querySelector('[data-action="simulate-ota"]');
  if (otaBtn) {
    otaBtn.addEventListener('click', () => {
      const bookingPanel = container.querySelector('#s1-booking-panel');
      syncGuestInputsFromDom(bookingPanel);
      openOtaSimulationModal(container, ctx);
    });
  }

  // Chọn RoomType
  container.querySelectorAll('[data-action="select-room-type"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rtId = btn.getAttribute('data-room-type-id');
      if (!rtId) return;
      const bookingPanel = container.querySelector('#s1-booking-panel');
      syncGuestInputsFromDom(bookingPanel);
      uiState.selectedRoomTypeId = rtId;
      uiState.activeBookingId = null;
      uiState.confirmedBookingId = null;
      render(container, ctx);
    });
  });

  // Thay đổi Kênh tiếp nhận (Admin mode)
  const sourceChannelSelect = container.querySelector('#s1-source-channel');
  if (sourceChannelSelect) {
    sourceChannelSelect.addEventListener('change', (ev) => {
      uiState.selectedSourceChannel = ev.target.value || SourceChannel.WEBSITE;
    });
  }

  // Thay đổi RatePlan
  const ratePlanSelect = container.querySelector('#s1-rate-plan');
  if (ratePlanSelect) {
    ratePlanSelect.addEventListener('change', (ev) => {
      const bookingPanel = container.querySelector('#s1-booking-panel');
      syncGuestInputsFromDom(bookingPanel);
      uiState.selectedRatePlanId = ev.target.value;
      render(container, ctx);
    });
  }

  // Áp dụng mã khuyến mãi & mở danh sách chọn mã KM (<<extend>>)
  const promoWrap = container.querySelector('#s1-promo-picker-wrap');
  const promoInput = container.querySelector('#s1-promo-code');
  const promoDropdown = container.querySelector('#s1-promo-dropdown');
  const applyPromoBtn = container.querySelector('[data-action="apply-promo"]');

  const closePromoDropdown = () => {
    if (promoDropdown) {
      promoDropdown.hidden = true;
    }
  };

  const openPromoDropdown = () => {
    if (!promoDropdown) return;
    const baseQuote =
      range && selectedRoomType && selectedRatePlan
        ? pricingEngine.calculateBookingQuote({
            roomType: selectedRoomType,
            range,
            ratePlan: selectedRatePlan,
            roomQuantity: uiState.roomQuantity,
            promoCode: null,
            bookingDate: ctx.getNowDate(),
          })
        : null;
    promoDropdown.innerHTML = renderPromoDropdownHtml({
      promotions: state.promotions || [],
      pricingEngine,
      selectedRoomType,
      range,
      selectedRatePlan,
      quote: baseQuote,
      bookingDate: ctx.getNowDate(),
      appliedPromoCode: uiState.appliedPromoCode,
      isGuestPortal,
      ui,
    });
    promoDropdown.hidden = false;
  };

  const applyPromoCodeValue = (rawCode) => {
    const bookingPanel = container.querySelector('#s1-booking-panel');
    const bannerEl = container.querySelector('#s1-booking-error-banner');
    syncGuestInputsFromDom(bookingPanel);

    const code = String(rawCode ?? uiState.promoCodeInput ?? '')
      .trim()
      .toUpperCase();
    if (promoInput) {
      promoInput.value = code;
    }
    uiState.promoCodeInput = code;

    if (!code) {
      uiState.appliedPromoCode = '';
      ui.clearFieldErrors(bookingPanel);
      ui.clearErrorBanner(bannerEl);
      bookingPanel?.querySelector('[data-action="clear-promo"]')?.remove();
      const summaryEl = container.querySelector('#s1-quote-summary');
      if (summaryEl && range && selectedRoomType && selectedRatePlan) {
        const baseQuote = pricingEngine.calculateBookingQuote({
          roomType: selectedRoomType,
          range,
          ratePlan: selectedRatePlan,
          roomQuantity: uiState.roomQuantity,
          promoCode: null,
          bookingDate: ctx.getNowDate(),
        });
        summaryEl.innerHTML = renderQuoteSummaryHtml(baseQuote, ui);
      }
      if (promoDropdown && promoDropdown.hidden) {
        openPromoDropdown();
      } else {
        closePromoDropdown();
      }
      return;
    }

    if (!range || !selectedRoomType || !selectedRatePlan) {
      ui.applyDomainError(
        bookingPanel,
        bannerEl,
        new DomainError('INVALID_DATE_RANGE', 'Vui lòng chọn ngày nhận/trả phòng hợp lệ.', {
          field: 'promoCode',
        })
      );
      return;
    }

    const quote = pricingEngine.calculateBookingQuote({
      roomType: selectedRoomType,
      range,
      ratePlan: selectedRatePlan,
      roomQuantity: uiState.roomQuantity,
      promoCode: code,
      bookingDate: ctx.getNowDate(),
    });

    if (!quote.promoValidation.valid) {
      uiState.appliedPromoCode = '';
      const summaryEl = container.querySelector('#s1-quote-summary');
      if (summaryEl) {
        const baseQuote = pricingEngine.calculateBookingQuote({
          roomType: selectedRoomType,
          range,
          ratePlan: selectedRatePlan,
          roomQuantity: uiState.roomQuantity,
          promoCode: null,
          bookingDate: ctx.getNowDate(),
        });
        summaryEl.innerHTML = renderQuoteSummaryHtml(baseQuote, ui);
      }
      ui.applyDomainError(
        bookingPanel,
        bannerEl,
        new DomainError(
          quote.promoValidation.reasonCode || 'INVALID_PROMO_CODE',
          quote.promoValidation.message,
          { field: 'promoCode' }
        )
      );
      return;
    }

    ui.clearFieldErrors(bookingPanel);
    ui.clearErrorBanner(bannerEl);
    uiState.appliedPromoCode = code;
    closePromoDropdown();
    const summaryEl = container.querySelector('#s1-quote-summary');
    if (summaryEl) {
      summaryEl.innerHTML = renderQuoteSummaryHtml(quote, ui);
    }

    // Đảm bảo có nút "Bỏ mã" sau khi áp dụng thành công
    const existingClearBtn = bookingPanel?.querySelector('[data-action="clear-promo"]');
    if (!existingClearBtn && applyPromoBtn?.parentElement) {
      const clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'btn btn-outline';
      clearBtn.setAttribute('data-action', 'clear-promo');
      clearBtn.setAttribute('title', 'Bỏ mã khuyến mãi');
      clearBtn.style.whiteSpace = 'nowrap';
      clearBtn.textContent = 'Bỏ mã';
      clearBtn.addEventListener('click', () => {
        uiState.promoCodeInput = '';
        uiState.appliedPromoCode = '';
        render(container, ctx);
      });
      applyPromoBtn.parentElement.appendChild(clearBtn);
    }

    ui.showToast(quote.promoValidation.message, 'success', {
      title: 'Áp dụng khuyến mãi',
    });
  };

  if (promoInput) {
    promoInput.addEventListener('focus', openPromoDropdown);
    promoInput.addEventListener('click', openPromoDropdown);
    promoInput.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        closePromoDropdown();
      }
    });
  }

  if (promoDropdown) {
    promoDropdown.addEventListener('click', (ev) => {
      const itemBtn = ev.target.closest('[data-action="select-promo"]');
      if (!itemBtn) return;
      const selectedCode = itemBtn.getAttribute('data-promo-code') || '';
      applyPromoCodeValue(selectedCode);
    });
  }

  if (applyPromoBtn) {
    applyPromoBtn.addEventListener('click', () => {
      const bookingPanel = container.querySelector('#s1-booking-panel');
      syncGuestInputsFromDom(bookingPanel);
      applyPromoCodeValue(uiState.promoCodeInput);
    });
  }

  const clearPromoBtn = container.querySelector('[data-action="clear-promo"]');
  if (clearPromoBtn) {
    clearPromoBtn.addEventListener('click', () => {
      const bookingPanel = container.querySelector('#s1-booking-panel');
      syncGuestInputsFromDom(bookingPanel);
      uiState.promoCodeInput = '';
      uiState.appliedPromoCode = '';
      render(container, ctx);
    });
  }

  if (promoWrap && typeof document !== 'undefined') {
    const handleOutsideClick = (ev) => {
      if (!document.body.contains(promoWrap)) {
        document.removeEventListener('click', handleOutsideClick);
        return;
      }
      if (!promoWrap.contains(ev.target)) {
        closePromoDropdown();
      }
    };
    document.addEventListener('click', handleOutsideClick);
  }

  // Tạo giữ chỗ 15 phút (TAM_GIU)
  const bookingForm = container.querySelector('#s1-booking-form');
  if (bookingForm) {
    bookingForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const bookingPanel = container.querySelector('#s1-booking-panel');
      const bannerEl = container.querySelector('#s1-booking-error-banner');
      syncGuestInputsFromDom(bookingPanel);
      ui.clearFieldErrors(bookingPanel);
      ui.clearErrorBanner(bannerEl);

      const promoToSubmit = String(uiState.promoCodeInput || '').trim()
        ? String(uiState.promoCodeInput).trim().toUpperCase()
        : null;

      const payload = {
        roomTypeId: uiState.selectedRoomTypeId,
        ratePlanId: uiState.selectedRatePlanId,
        checkInDate: uiState.checkInDate,
        checkOutDate: uiState.checkOutDate,
        roomQuantity: uiState.roomQuantity,
        guestCount: uiState.guestCount,
        promoCode: promoToSubmit,
        sourceChannel: isGuestPortal ? SourceChannel.WEBSITE : uiState.selectedSourceChannel,
        guestInfo: {
          fullName: uiState.guestForm.fullName,
          phone: uiState.guestForm.phone,
          email: uiState.guestForm.email,
          idNumber: uiState.guestForm.idNumber,
        },
      };

      let createdResult = null;
      let bookingError = null;
      ctx.commit(
        (draft) => {
          try {
            createdResult = BookingService.createBooking(draft, payload, ctx.getNow());
          } catch (err) {
            bookingError = err;
          }
        },
        { rerender: false }
      );

      if (bookingError) {
        ui.applyDomainError(bookingPanel, bannerEl, bookingError);
        return;
      }

      uiState.activeBookingId = createdResult.booking.bookingId;
      uiState.confirmedBookingId = null;
      ui.showToast(
        `Đã tạo giữ chỗ ${createdResult.booking.bookingCode} trong 15 phút. Vui lòng thanh toán đặt cọc.`,
        'info',
        { title: 'Giữ chỗ thành công (TAM_GIU)' }
      );
      ctx.refresh();
    });
  }

  // Chọn phương thức thanh toán
  const paymentSelect = container.querySelector('#s1-payment-type');
  if (paymentSelect) {
    paymentSelect.addEventListener('change', (ev) => {
      uiState.selectedPaymentType = ev.target.value;
    });
  }

  // Xác nhận thanh toán đặt cọc (TAM_GIU -> DA_XAC_NHAN)
  const confirmDepositBtn = container.querySelector('[data-action="confirm-deposit"]');
  if (confirmDepositBtn) {
    confirmDepositBtn.addEventListener('click', () => {
      const bookingPanel = container.querySelector('#s1-booking-panel');
      const bannerEl = container.querySelector('#s1-booking-error-banner');
      ui.clearFieldErrors(bookingPanel);
      ui.clearErrorBanner(bannerEl);

      const method = container.querySelector('#s1-payment-type')?.value || uiState.selectedPaymentType;
      uiState.selectedPaymentType = method;

      let confirmResult = null;
      let confirmError = null;
      ctx.commit(
        (draft) => {
          try {
            confirmResult = BookingService.confirmDeposit(
              draft,
              uiState.activeBookingId,
              method,
              ctx.getNow()
            );
          } catch (err) {
            confirmError = err;
          }
        },
        { rerender: false }
      );

      if (confirmError) {
        ui.applyDomainError(bookingPanel, bannerEl, confirmError);
        return;
      }

      uiState.confirmedBookingId = confirmResult.booking.bookingId;
      uiState.activeBookingId = null;
      ui.showToast(
        `Đã xác nhận đặt cọc cho đơn ${confirmResult.booking.bookingCode}!`,
        'success',
        { title: 'Đặt phòng thành công' }
      );
      ctx.refresh();
    });
  }

  // Đặt đơn khác / Đặt mới
  const resetFlowBtn = container.querySelector('[data-action="reset-booking-flow"]');
  if (resetFlowBtn) {
    resetFlowBtn.addEventListener('click', () => {
      uiState.activeBookingId = null;
      uiState.confirmedBookingId = null;
      uiState.promoCodeInput = '';
      uiState.appliedPromoCode = '';
      uiState.guestForm = buildGuestFormFromCustomer(getCurrentCustomer(ctx.getState()));
      render(container, ctx);
    });
  }

  const s1LoginBtn = container.querySelector('[data-action="s1-open-login"]');
  if (s1LoginBtn) {
    s1LoginBtn.addEventListener('click', () => {
      syncGuestInputsFromDom(container.querySelector('#s1-booking-panel'));
      ctx.openAuthModal?.('login');
    });
  }

  const s1RegisterBtn = container.querySelector('[data-action="s1-open-register"]');
  if (s1RegisterBtn) {
    s1RegisterBtn.addEventListener('click', () => {
      syncGuestInputsFromDom(container.querySelector('#s1-booking-panel'));
      ctx.openAuthModal?.('register');
    });
  }

  const s1LogoutBtn = container.querySelector('[data-action="s1-logout"]');
  if (s1LogoutBtn) {
    s1LogoutBtn.addEventListener('click', () => {
      ctx.logoutCustomer?.();
    });
  }

  const refillBtn = container.querySelector('[data-action="refill-customer-info"]');
  if (refillBtn) {
    refillBtn.addEventListener('click', () => {
      const latestCustomer = getCurrentCustomer(ctx.getState());
      uiState.guestForm = buildGuestFormFromCustomer(latestCustomer);
      render(container, ctx);
    });
  }

  const goMyBookingsBtn = container.querySelector('[data-action="go-my-bookings"]');
  if (goMyBookingsBtn) {
    goMyBookingsBtn.addEventListener('click', () => {
      const bookingCode = goMyBookingsBtn.getAttribute('data-booking-code') || '';
      ctx.navigate('my-bookings', bookingCode ? { bookingCode } : {});
    });
  }

  const goScreen2Btn = container.querySelector('[data-action="go-screen-2"]');
  if (goScreen2Btn) {
    goScreen2Btn.addEventListener('click', () => ctx.navigate('screen-2'));
  }

  const goScreen3Btn = container.querySelector('[data-action="go-screen-3"]');
  if (goScreen3Btn) {
    goScreen3Btn.addEventListener('click', () => ctx.navigate('screen-3'));
  }
}
