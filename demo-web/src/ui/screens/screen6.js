/**
 * screen6.js — Màn hình 6: Trả phòng (Check-out), Thanh toán & In Hóa đơn (TASK-47).
 * Phụ trách: Võ Huỳnh Thanh Tâm (Cụm 3: Dịch vụ & Thanh toán).
 *
 * Nghiệp vụ bám sát:
 * - UC-06: Trả phòng (<<include>> Thanh toán: CARD / BANK_TRANSFER / CASH, xuất Invoice VAT 10%)
 * - BR-06: Phụ thu Nhận phòng sớm (hiển thị từ FolioCharge EARLY_CHECKIN)
 * - BR-07: Phụ thu Trả phòng muộn tự tính theo giờ đồng hồ mô phỏng ctx.getNow()
 * - BR-08: Chi tiết tiền phòng từng đêm theo Season & RatePlan
 * - BR-11: Sau Check-out thành công, chuyển Room -> TRONG_BAN
 * - BR-12: Chỉ cho phép Check-out khi balanceDue == 0; lỗi cổng thanh toán giữ nguyên chưa đóng phòng
 */

import { DateRange } from '../../domain/DateRange.js';
import { FolioService } from '../../domain/FolioService.js';
import { PricingEngine } from '../../domain/PricingEngine.js';
import {
  PaymentStatus,
  PaymentType,
} from '../../domain/SeedData.js';

export const meta = {
  id: 'screen-6',
  numberLabel: '06',
  moduleName: 'screen6.js',
  navTitle: 'Trả phòng, Thanh toán & Hóa đơn',
  subtitle: 'Đối soát Folio, tính phụ thu Late Check-out (BR-07), thanh toán 3 phương thức & xuất Hóa đơn VAT',
  cluster: 'Cụm 3: Dịch vụ & Thanh toán',
  owner: 'Võ Huỳnh Thanh Tâm',
  useCases: ['UC-06'],
  rules: ['BR-06', 'BR-07', 'BR-08', 'BR-11', 'BR-12'],
  description:
    'Xem trước bảng kê tất toán kèm phụ thu Trả phòng muộn sau 12:00 (30%/50%/100%), chọn phương thức thanh toán đa hình (Thẻ / Chuyển khoản / Tiền mặt), đảm bảo balanceDue == 0 (BR-12), xuất Invoice và chuyển Room sang TRONG_BAN.',
};

const BANK_OPTIONS = Object.freeze([
  { code: 'VCB', name: 'Vietcombank (VCB)', accountNumber: '1029384756', accountName: 'KHACH SAN SGU HOTEL PMS' },
  { code: 'TCB', name: 'Techcombank (TCB)', accountNumber: '19036688990011', accountName: 'KHACH SAN SGU HOTEL PMS' },
  { code: 'ACB', name: 'ACB Á Châu', accountNumber: '882910234', accountName: 'KHACH SAN SGU HOTEL PMS' },
  { code: 'BIDV', name: 'BIDV Đầu tư & Phát triển', accountNumber: '31410002889911', accountName: 'KHACH SAN SGU HOTEL PMS' },
  { code: 'MB', name: 'MB Bank Quân Đội', accountNumber: '090123456888', accountName: 'KHACH SAN SGU HOTEL PMS' },
]);

const CARD_BRANDS = Object.freeze(['VISA', 'MASTERCARD', 'JCB', 'NAPAS']);

const DAY_OF_WEEK_VI = Object.freeze([
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
]);

const CHARGE_TYPE_META = Object.freeze({
  EARLY_CHECKIN: { label: 'Phụ thu nhận sớm (BR-06)', badgeClass: 'badge-warning' },
  LATE_CHECKOUT: { label: 'Phụ thu trả muộn (BR-07)', badgeClass: 'badge-warning' },
  ROOM_DIFF: { label: 'Chênh lệch đổi phòng', badgeClass: 'badge-primary' },
  SERVICE: { label: 'Dịch vụ phát sinh', badgeClass: 'badge-neutral' },
  ROOM_CHARGE: { label: 'Tiền phòng', badgeClass: 'badge-primary' },
});

const uiState = {
  selectedStayId: null,
  consumedRouteStayId: null,
  paymentMethod: PaymentType.CARD,
  cardBrand: 'VISA',
  cardLast4: '4242',
  authCode: '',
  bankCode: 'VCB',
  cashReceived: '',
  cashReceivedTouched: false,
  cashierName: 'Võ Huỳnh Thanh Tâm',
  simulatePaymentFailure: false,
  viewingInvoiceId: null,
  justCheckedOutInvoiceId: null,
  lastError: null,
  fieldErrors: {},
};

function getRouteStayId(ctx) {
  const params = typeof ctx.getRouteParams === 'function' ? ctx.getRouteParams() : {};
  if (params && params.stayId) {
    return String(params.stayId).trim();
  }
  if (typeof window !== 'undefined' && window.location && window.location.hash) {
    const hashQuery = window.location.hash.split('?')[1];
    if (hashQuery) {
      const search = new URLSearchParams(hashQuery);
      const qStay = search.get('stayId');
      if (qStay) return qStay.trim();
    }
  }
  return null;
}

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

function buildStayContext(state, stay) {
  if (!stay) return null;
  const booking = (state.bookings || []).find((b) => b.bookingId === stay.bookingId) || null;
  const room = (state.rooms || []).find((r) => r.roomId === stay.roomId) || null;
  const roomTypeId = booking?.roomTypeId || room?.roomTypeId || null;
  const roomType = (state.roomTypes || []).find((rt) => rt.roomTypeId === roomTypeId) || null;
  const currentRoomType =
    (room && (state.roomTypes || []).find((rt) => rt.roomTypeId === room.roomTypeId)) || roomType;
  const ratePlan =
    (booking && (state.ratePlans || []).find((rp) => rp.ratePlanId === booking.ratePlanId)) ||
    (state.ratePlans || [])[0] ||
    null;
  const guest = (booking && (state.guests || []).find((g) => g.guestId === booking.guestId)) || null;
  const folio = (state.folios || []).find((f) => f.stayId === stay.stayId) || null;
  const promotion =
    (booking?.promoId && (state.promotions || []).find((p) => p.promoId === booking.promoId)) ||
    null;

  return {
    stay,
    booking,
    room,
    roomType,
    currentRoomType,
    ratePlan,
    guest,
    folio,
    promotion,
  };
}

function computeNightlyRoomBreakdown(state, stayCtx) {
  const { stay, roomType, ratePlan } = stayCtx;
  if (!stay || !roomType || !ratePlan) {
    return null;
  }
  try {
    const engine = new PricingEngine({
      seasons: state.seasons || [],
      ratePlans: state.ratePlans || [],
      promotions: state.promotions || [],
    });
    const range = new DateRange(stay.checkInDate, stay.checkOutDate);
    return engine.calculateStayPrice(roomType, range, ratePlan, {
      roomQuantity: 1,
      seasons: state.seasons || [],
    });
  } catch {
    return null;
  }
}

function buildPseudoQrMatrix(seedText) {
  const size = 21;
  const grid = Array.from({ length: size }, () => Array(size).fill(false));

  function drawFinder(r0, c0) {
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 7; c += 1) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = isBorder || isCenter;
      }
    }
  }

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      if (r === 6 || c === 6) {
        grid[r][c] = (r + c) % 2 === 0;
        continue;
      }

      hash ^= (r * 31 + c * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      grid[r][c] = (Math.abs(hash) % 10) < 5;
    }
  }

  const cells = [];
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (grid[r][c]) {
        cells.push(`<rect x="${c}" y="${r}" width="1" height="1" fill="#0F172A"/>`);
      }
    }
  }

  return `
    <svg viewBox="0 0 ${size} ${size}" class="s6-vietqr-svg" role="img" aria-label="Mã VietQR thanh toán mô phỏng">
      <rect width="${size}" height="${size}" fill="#FFFFFF"/>
      ${cells.join('')}
    </svg>
  `;
}

function getLateBadgeMeta(preview) {
  if (!preview || !preview.lateCheckOutDetail) {
    return { label: 'Chưa xác định', badgeClass: 'badge-neutral' };
  }
  const rate = preview.lateCheckOutDetail.surchargeRate;
  if (rate <= 0) {
    return { label: 'Đúng giờ chuẩn (0%)', badgeClass: 'badge-success' };
  }
  if (rate <= 0.3) {
    return { label: 'Trả muộn 30% (12:01–15:00)', badgeClass: 'badge-warning' };
  }
  if (rate <= 0.5) {
    return { label: 'Trả muộn 50% (15:01–18:00)', badgeClass: 'badge-warning' };
  }
  return { label: 'Trả muộn 100% (>18:00)', badgeClass: 'badge-danger' };
}

function getPaymentMethodLabel(ui, paymentType) {
  return ui.PAYMENT_TYPE_META?.[paymentType]?.label || paymentType || '—';
}

function formatPaymentDetailLine(payment) {
  if (!payment) return 'Không phát sinh thu thêm tại quầy';
  if (payment.paymentType === PaymentType.CARD) {
    return `${payment.cardBrand || 'CARD'} • ${payment.maskedCardNumber || '**** **** **** 4242'} • Mã chuẩn chi: ${payment.authCode || '—'}`;
  }
  if (payment.paymentType === PaymentType.BANK_TRANSFER) {
    return `Ngân hàng ${payment.bankCode || 'VCB'} • STK ${payment.accountNumber || '1029384756'} • Ref: ${payment.qrReference || payment.transactionRef}`;
  }
  if (payment.paymentType === PaymentType.CASH) {
    const received = Number(payment.receivedAmount ?? payment.amount ?? 0);
    const change = Number(payment.changeAmount ?? 0);
    return `Khách đưa: ${received.toLocaleString('vi-VN')} VNĐ • Tiền thối: ${change.toLocaleString('vi-VN')} VNĐ • Thu ngân: ${payment.cashierName || 'Lễ tân quầy'}`;
  }
  return payment.transactionRef || '';
}

function syncFormInputsFromDom(container) {
  if (!container) return;
  const cardBrandEl = container.querySelector('#s6-card-brand');
  const cardLast4El = container.querySelector('#s6-card-last4');
  const authCodeEl = container.querySelector('#s6-auth-code');
  const bankCodeEl = container.querySelector('#s6-bank-code');
  const cashEl = container.querySelector('#s6-cash-received');
  const cashierEl = container.querySelector('#s6-cashier-name');
  const failEl = container.querySelector('#s6-simulate-failure');

  if (cardBrandEl) uiState.cardBrand = cardBrandEl.value;
  if (cardLast4El) uiState.cardLast4 = cardLast4El.value;
  if (authCodeEl) uiState.authCode = authCodeEl.value;
  if (bankCodeEl) uiState.bankCode = bankCodeEl.value;
  if (cashEl) uiState.cashReceived = cashEl.value;
  if (cashierEl) uiState.cashierName = cashierEl.value;
  if (failEl) uiState.simulatePaymentFailure = failEl.checked;
}

function renderNightlyBreakdownTable(ui, state, stayCtx, preview) {
  const pricing = computeNightlyRoomBreakdown(state, stayCtx);
  const { escapeHtml, formatCurrency, formatDate } = ui;

  if (!pricing || !Array.isArray(pricing.nightlyBreakdown) || pricing.nightlyBreakdown.length === 0) {
    return `
      <div class="info-banner mb-12">
        <div class="error-banner-body">
          <div class="error-banner-content">
            <strong>Tổng tiền phòng:</strong> ${escapeHtml(formatCurrency(preview.totalRoomCharge))}
          </div>
        </div>
      </div>
    `;
  }

  const rowsHtml = pricing.nightlyBreakdown
    .map((night, idx) => {
      const dowLabel = DAY_OF_WEEK_VI[night.dayOfWeek] || '';
      const weekendBadge = night.isWeekend
        ? `<span class="badge badge-primary">Cuối tuần ×${night.weekendMultiplier.toFixed(2)}</span>`
        : `<span class="badge badge-neutral">Ngày thường ×1.00</span>`;
      const seasonText = `${night.seasonName} (×${night.seasonMultiplier.toFixed(2)})`;

      return `
        <tr>
          <td class="mono">${idx + 1}. ${escapeHtml(formatDate(night.date))}</td>
          <td>${escapeHtml(dowLabel)} ${weekendBadge}</td>
          <td>${escapeHtml(seasonText)}</td>
          <td class="num">${escapeHtml(formatCurrency(night.basePrice))}</td>
          <td class="num"><strong>${escapeHtml(formatCurrency(night.nightlyPrice))}</strong></td>
        </tr>
      `;
    })
    .join('');

  return `
    <div class="table-wrapper mb-12">
      <table class="data-table data-table--compact">
        <thead>
          <tr>
            <th>Đêm lưu trú</th>
            <th>Thứ / Cuối tuần</th>
            <th>Mùa giá (Season BR-08)</th>
            <th class="num">Giá gốc</th>
            <th class="num">Thành tiền đêm</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </div>
    <div class="flex-between text-secondary mb-16" style="font-size: 12.5px;">
      <span>Hạng phòng đặt: <strong>${escapeHtml(stayCtx.roomType?.name || '—')}</strong> • Gói: <strong>${escapeHtml(stayCtx.ratePlan?.name || '—')}</strong></span>
      <span>Tổng tiền phòng (${pricing.nights} đêm): <strong style="color: var(--text-primary);">${escapeHtml(formatCurrency(preview.totalRoomCharge))}</strong></span>
    </div>
  `;
}

function renderChargesTable(ui, preview) {
  const { escapeHtml, formatCurrency, formatDateTime } = ui;
  const charges = preview.charges || [];

  if (charges.length === 0) {
    return `
      <div class="table-wrapper mb-16">
        <div class="table-empty">Chưa có dịch vụ phát sinh hoặc phụ thu Early/Late trên Folio này.</div>
      </div>
    `;
  }

  const rowsHtml = charges
    .map((charge) => {
      const metaInfo = CHARGE_TYPE_META[charge.chargeType] || CHARGE_TYPE_META.SERVICE;
      const previewTag = charge.isPreview
        ? ' <span class="badge badge-warning">Tạm tính theo giờ trả</span>'
        : '';
      return `
        <tr>
          <td class="mono" style="white-space: nowrap;">${escapeHtml(formatDateTime(charge.chargedAt))}</td>
          <td><span class="badge ${escapeHtml(metaInfo.badgeClass)}">${escapeHtml(metaInfo.label)}</span></td>
          <td>
            <div><strong>${escapeHtml(charge.description)}</strong>${previewTag}</div>
          </td>
          <td class="num">${escapeHtml(charge.quantity)}</td>
          <td class="num">${escapeHtml(formatCurrency(charge.unitPrice))}</td>
          <td class="num"><strong>${escapeHtml(formatCurrency(charge.subTotal))}</strong></td>
        </tr>
      `;
    })
    .join('');

  return `
    <div class="table-wrapper mb-16">
      <table class="data-table data-table--compact">
        <thead>
          <tr>
            <th>Thời điểm</th>
            <th>Phân loại</th>
            <th>Diễn giải khoản mục</th>
            <th class="num">SL</th>
            <th class="num">Đơn giá</th>
            <th class="num">Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </div>
  `;
}

function renderPaymentMethodPanel(ui, preview, stayCtx) {
  const { escapeHtml, formatCurrency } = ui;
  const method = uiState.paymentMethod;
  const amountDue = preview ? preview.balanceDue : 0;

  if (method === PaymentType.CARD) {
    const last4Clean = String(uiState.cardLast4 || '').trim() || '••••';
    return `
      <div class="s6-method-panel">
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label" for="s6-card-brand">Loại thẻ thanh toán</label>
            <select id="s6-card-brand" name="cardBrand" data-field="cardBrand" class="form-select">
              ${CARD_BRANDS.map(
                (b) => `<option value="${b}" ${uiState.cardBrand === b ? 'selected' : ''}>${b}</option>`
              ).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="s6-card-last4">4 số cuối thẻ <span class="required-mark">*</span></label>
            <input
              type="text"
              id="s6-card-last4"
              name="cardLast4"
              data-field="cardLast4"
              maxlength="4"
              inputmode="numeric"
              class="form-control mono"
              placeholder="VD: 4242"
              value="${escapeHtml(uiState.cardLast4)}"
            >
            <div class="field-error" data-field-error="cardLast4"></div>
          </div>
          <div class="form-group is-full">
            <label class="form-label" for="s6-auth-code">Mã chuẩn chi POS (Auth Code — tùy chọn)</label>
            <input
              type="text"
              id="s6-auth-code"
              name="authCode"
              data-field="authCode"
              class="form-control mono"
              placeholder="Để trống để cổng thanh toán tự cấp mã chuẩn chi"
              value="${escapeHtml(uiState.authCode)}"
            >
          </div>
        </div>
        <div class="s6-card-preview">
          <div>
            <div style="font-size: 11px; opacity: 0.75;">MÔ PHỎNG THIẾT BỊ QUẸT THẺ POS</div>
            <div class="mono" style="font-weight: 700; margin-top: 2px;">${escapeHtml(uiState.cardBrand)} •••• •••• •••• ${escapeHtml(last4Clean.slice(0, 4))}</div>
          </div>
          <div class="text-right">
            <div style="font-size: 11px; opacity: 0.75;">SỐ TIỀN QUẸT</div>
            <div style="font-weight: 800; color: #93C5FD;">${escapeHtml(formatCurrency(amountDue))}</div>
          </div>
        </div>
      </div>
    `;
  }

  if (method === PaymentType.BANK_TRANSFER) {
    const selectedBank = BANK_OPTIONS.find((b) => b.code === uiState.bankCode) || BANK_OPTIONS[0];
    const roomNum = stayCtx.room?.roomNumber || '000';
    const folioId = preview?.folioId || 'FL';
    const transferContent = `THANHTOAN ${folioId} P${roomNum}`;
    const qrSeed = `${selectedBank.code}|${selectedBank.accountNumber}|${amountDue}|${transferContent}`;

    return `
      <div class="s6-method-panel">
        <div class="form-group">
          <label class="form-label" for="s6-bank-code">Ngân hàng thụ hưởng (VietQR 24/7)</label>
          <select id="s6-bank-code" name="bankCode" data-field="bankCode" class="form-select">
            ${BANK_OPTIONS.map(
              (b) =>
                `<option value="${b.code}" ${selectedBank.code === b.code ? 'selected' : ''}>${escapeHtml(b.name)} — ${escapeHtml(b.accountNumber)}</option>`
            ).join('')}
          </select>
        </div>
        <div class="s6-vietqr-box">
          ${buildPseudoQrMatrix(qrSeed)}
          <div class="s6-vietqr-details">
            <div><strong style="color: var(--color-primary);">MÃ VIETQR THANH TOÁN TỰ ĐỘNG</strong></div>
            <div>Ngân hàng: <strong>${escapeHtml(selectedBank.name)}</strong></div>
            <div>Số tài khoản: <strong class="mono">${escapeHtml(selectedBank.accountNumber)}</strong></div>
            <div>Chủ tài khoản: <strong>${escapeHtml(selectedBank.accountName)}</strong></div>
            <div>Số tiền: <strong style="color: #B91C1C; font-size: 14px;">${escapeHtml(formatCurrency(amountDue))}</strong></div>
            <div>Nội dung CK: <code class="mono">${escapeHtml(transferContent)}</code></div>
          </div>
        </div>
      </div>
    `;
  }

  // CASH
  const rawCash = String(uiState.cashReceived ?? '').trim();
  const parsedCash = rawCash === '' ? NaN : Number(rawCash);
  const isCashValid = Number.isFinite(parsedCash) && parsedCash >= amountDue;
  const diff = Number.isFinite(parsedCash) ? parsedCash - amountDue : -amountDue;

  const quickAmounts = Array.from(
    new Set([
      amountDue,
      Math.ceil(amountDue / 100_000) * 100_000,
      Math.ceil(amountDue / 500_000) * 500_000,
      2_000_000,
      5_000_000,
    ])
  )
    .filter((v) => v >= amountDue && v >= 0)
    .sort((a, b) => a - b)
    .slice(0, 4);

  return `
    <div class="s6-method-panel">
      <div class="form-group">
        <label class="form-label" for="s6-cash-received">Số tiền mặt khách đưa (VNĐ) <span class="required-mark">*</span></label>
        <input
          type="number"
          id="s6-cash-received"
          name="cashReceived"
          data-field="cashReceived"
          min="0"
          step="1000"
          class="form-control mono"
          placeholder="Nhập số tiền khách đưa..."
          value="${escapeHtml(uiState.cashReceived)}"
        >
        <div class="field-error" data-field-error="cashReceived"></div>
        <div class="flex-gap-8 mt-12">
          ${quickAmounts
            .map(
              (amt) => `
            <button type="button" class="btn btn-outline btn-xs s6-quick-cash" data-cash-amount="${amt}">
              ${amt === amountDue ? 'Đủ tiền' : escapeHtml(formatCurrency(amt, { suffix: 'đ' }))}
            </button>
          `
            )
            .join('')}
        </div>
      </div>

      <div id="s6-cash-change-preview" class="s6-cash-change ${isCashValid ? 'is-ok' : 'is-short'}">
        <span>${isCashValid ? 'Tiền thối lại cho khách:' : 'Chưa đủ số dư tất toán (BR-12):'}</span>
        <strong class="mono">${
          Number.isFinite(parsedCash)
            ? isCashValid
              ? escapeHtml(formatCurrency(diff))
              : `Còn thiếu ${escapeHtml(formatCurrency(Math.abs(diff)))}`
            : `Cần ${escapeHtml(formatCurrency(amountDue))}`
        }</strong>
      </div>

      <div class="form-group mt-12">
        <label class="form-label" for="s6-cashier-name">Nhân viên thu ngân</label>
        <input
          type="text"
          id="s6-cashier-name"
          name="cashierName"
          data-field="cashierName"
          class="form-control"
          value="${escapeHtml(uiState.cashierName)}"
        >
      </div>
    </div>
  `;
}

function renderInvoiceSheet(ui, state, invoice, justCheckedOut) {
  const { escapeHtml, formatCurrency, formatDate, formatDateTime } = ui;
  const folio = (state.folios || []).find((f) => f.folioId === invoice.folioId) || null;
  const stay = folio ? (state.stays || []).find((s) => s.stayId === folio.stayId) || null : null;
  const stayCtx = stay ? buildStayContext(state, stay) : null;
  const charges = folio
    ? (state.folioCharges || []).filter((c) => c.folioId === folio.folioId)
    : [];
  const payments = folio
    ? (state.payments || []).filter(
        (p) => p.folioId === folio.folioId && p.status === PaymentStatus.SUCCEEDED
      )
    : [];
  const mainPayment =
    payments.find((p) => p.paymentPurpose === 'SETTLEMENT') ||
    payments[payments.length - 1] ||
    null;

  const nightlyPricing = stayCtx ? computeNightlyRoomBreakdown(state, stayCtx) : null;
  const nightsCount = stay ? DateRange.diffDays(stay.checkInDate, stay.checkOutDate) : 1;

  const lineItems = [];
  if (nightlyPricing && nightlyPricing.nightlyBreakdown.length > 0) {
    nightlyPricing.nightlyBreakdown.forEach((n, idx) => {
      lineItems.push({
        stt: lineItems.length + 1,
        desc: `Tiền phòng ${stayCtx.roomType?.name || ''} — Đêm ${idx + 1} (${formatDate(n.date)}, ${n.seasonName}${n.isWeekend ? ', Cuối tuần ×1.20' : ''})`,
        unit: 'Đêm',
        qty: 1,
        unitPrice: n.nightlyPrice,
        subTotal: n.nightlyPrice,
      });
    });
  } else if (folio) {
    lineItems.push({
      stt: 1,
      desc: `Tiền phòng (${nightsCount} đêm)`,
      unit: 'Gói',
      qty: 1,
      unitPrice: Number(folio.totalRoomCharge || 0),
      subTotal: Number(folio.totalRoomCharge || 0),
    });
  }

  for (const ch of charges) {
    lineItems.push({
      stt: lineItems.length + 1,
      desc: ch.description,
      unit: ch.chargeType === 'SERVICE' ? 'Lần/Đơn vị' : 'Khoản',
      qty: ch.quantity,
      unitPrice: ch.unitPrice,
      subTotal: ch.subTotal,
    });
  }

  const discountAmount = Number(folio?.discountAmount || 0);
  const depositDeducted = Number(folio?.depositDeducted || 0);

  return `
    ${
      justCheckedOut
        ? `
      <div class="success-banner no-print" role="status">
        <div class="error-banner-body">
          <div class="error-banner-content">
            <div class="error-banner-header">
              <span class="error-banner-title">Trả phòng &amp; Tất toán Folio thành công (BR-12)</span>
              <span class="badge badge-success">${escapeHtml(invoice.invoiceNumber)}</span>
            </div>
            <p class="error-banner-message">
              Phòng <strong>${escapeHtml(stayCtx?.room?.roomNumber || '—')}</strong> đã chuyển sang trạng thái
              <strong>Trống bẩn (TRONG_BAN)</strong> theo BR-11, lượt lưu trú <strong>${escapeHtml(stay?.stayId || '')}</strong> đã đóng và Booking chuyển sang <strong>Đã trả phòng</strong>.
            </p>
          </div>
        </div>
      </div>
    `
        : ''
    }

    <div class="card no-print mb-16">
      <div class="card-body flex-between">
        <div class="flex-gap-8">
          <button type="button" id="s6-btn-print-invoice" class="btn btn-primary">
            In Hóa đơn
          </button>
          <button type="button" id="s6-btn-back-checkout" class="btn btn-outline">
            Trả phòng lượt tiếp theo
          </button>
        </div>
        <div class="flex-gap-8">
          <button type="button" id="s6-btn-goto-rack" class="btn btn-secondary">
            Xem Sơ đồ phòng (#screen-3)
          </button>
          <button type="button" id="s6-btn-goto-hk" class="btn btn-outline">
            Chuyển Buồng phòng dọn (#screen-7)
          </button>
        </div>
      </div>
    </div>

    <article class="invoice-sheet" id="s6-invoice-sheet" aria-label="Phiếu Hóa đơn Giá trị Gia tăng">
      <header class="invoice-header">
        <div>
          <div class="invoice-hotel-name">KHÁCH SẠN SGU HOTEL PMS</div>
          <div class="invoice-hotel-meta">
            273 An Dương Vương, Phường 3, Quận 5, TP. Hồ Chí Minh<br>
            Mã số thuế: <strong>0309998888</strong> • Hotline: (028) 3835 4409
          </div>
        </div>
        <div class="invoice-title-block">
          <div class="invoice-doc-title">Hóa đơn Giá trị Gia tăng</div>
          <div class="invoice-number">Số: ${escapeHtml(invoice.invoiceNumber)}</div>
          <div class="text-secondary" style="font-size: 12px;">
            Ngày xuất: <strong>${escapeHtml(formatDateTime(invoice.issuedAt, { includeSeconds: true }))}</strong><br>
            Mã Folio: <span class="mono">${escapeHtml(invoice.folioId)}</span>
          </div>
        </div>
      </header>

      <section class="invoice-info-grid">
        <div class="invoice-info-box">
          <h4>Thông tin Khách hàng</h4>
          <div>Họ tên: <strong>${escapeHtml(stayCtx?.guest?.fullName || 'Khách lưu trú')}</strong></div>
          <div>Điện thoại: ${escapeHtml(stayCtx?.guest?.phone || '—')}</div>
          <div>Giấy tờ (${escapeHtml(stayCtx?.guest?.idType || 'CCCD')}): <span class="mono">${escapeHtml(stayCtx?.guest?.idNumber || '—')}</span></div>
          <div>Quốc tịch: ${escapeHtml(stayCtx?.guest?.nationality || 'Việt Nam')}</div>
        </div>
        <div class="invoice-info-box">
          <h4>Thông tin Lưu trú &amp; Phòng</h4>
          <div>Mã Booking / Stay: <strong class="mono">${escapeHtml(stayCtx?.booking?.bookingCode || '—')}</strong> / <span class="mono">${escapeHtml(stay?.stayId || '—')}</span></div>
          <div>Phòng sử dụng: <strong>P.${escapeHtml(stayCtx?.room?.roomNumber || '—')}</strong> (${escapeHtml(stayCtx?.currentRoomType?.name || stayCtx?.roomType?.name || '—')})</div>
          <div>Nhận phòng: ${escapeHtml(formatDateTime(stay?.checkInTime))}</div>
          <div>Trả phòng: ${escapeHtml(formatDateTime(stay?.checkOutTime || invoice.issuedAt))} (${nightsCount} đêm)</div>
        </div>
      </section>

      <div class="table-wrapper">
        <table class="data-table data-table--compact">
          <thead>
            <tr>
              <th style="width: 48px;">STT</th>
              <th>Nội dung hàng hóa, dịch vụ &amp; tiền phòng</th>
              <th>ĐVT</th>
              <th class="num">SL</th>
              <th class="num">Đơn giá</th>
              <th class="num">Thành tiền</th>
            </tr>
          </thead>
          <tbody>
            ${lineItems
              .map(
                (item) => `
              <tr>
                <td class="mono">${item.stt}</td>
                <td>${escapeHtml(item.desc)}</td>
                <td>${escapeHtml(item.unit)}</td>
                <td class="num">${escapeHtml(item.qty)}</td>
                <td class="num">${escapeHtml(formatCurrency(item.unitPrice))}</td>
                <td class="num"><strong>${escapeHtml(formatCurrency(item.subTotal))}</strong></td>
              </tr>
            `
              )
              .join('')}
            ${
              discountAmount > 0
                ? `
              <tr>
                <td class="mono">${lineItems.length + 1}</td>
                <td>Giảm giá khuyến mãi ${stayCtx?.promotion ? `(${escapeHtml(stayCtx.promotion.code)})` : ''}</td>
                <td>Khoản</td>
                <td class="num">1</td>
                <td class="num">-${escapeHtml(formatCurrency(discountAmount))}</td>
                <td class="num" style="color: #047857;"><strong>-${escapeHtml(formatCurrency(discountAmount))}</strong></td>
              </tr>
            `
                : ''
            }
          </tbody>
        </table>
      </div>

      <section class="invoice-totals-wrap">
        <div class="invoice-payment-box">
          <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); margin-bottom: 6px;">
            Thông tin Thanh toán
          </div>
          <div>
            Phương thức: <strong>${escapeHtml(mainPayment ? getPaymentMethodLabel(ui, mainPayment.paymentType) : 'Đã khấu trừ đủ từ tiền cọc')}</strong>
          </div>
          ${
            mainPayment
              ? `
            <div>Mã giao dịch: <code class="mono">${escapeHtml(mainPayment.transactionRef)}</code></div>
            <div class="text-secondary mt-12" style="font-size: 12px;">${escapeHtml(formatPaymentDetailLine(mainPayment))}</div>
          `
              : ''
          }
          <div class="invoice-settled-stamp">
            ĐÃ TẤT TOÁN • BALANCE DUE = 0 VNĐ (BR-12)
          </div>
        </div>

        <div class="s6-summary-box">
          <div class="s6-summary-row">
            <span>Cộng tiền hàng (Chưa VAT):</span>
            <strong class="mono">${escapeHtml(formatCurrency(invoice.totalAmount))}</strong>
          </div>
          <div class="s6-summary-row">
            <span>Thuế GTGT (VAT 10% đã gồm):</span>
            <strong class="mono">${escapeHtml(formatCurrency(invoice.taxAmount))}</strong>
          </div>
          <div class="s6-summary-row is-total">
            <span>Tổng thanh toán hóa đơn:</span>
            <span class="s6-balance-highlight mono">${escapeHtml(formatCurrency(invoice.grandTotal))}</span>
          </div>
          <div class="s6-summary-row is-deduction">
            <span>Đã đặt cọc trước:</span>
            <strong class="mono">-${escapeHtml(formatCurrency(depositDeducted))}</strong>
          </div>
          <div class="s6-summary-row">
            <span>${mainPayment?.paymentPurpose === 'REFUND' ? 'Hoàn trả lại khách:' : 'Đã thu khi Check-out:'}</span>
            <strong class="mono">${escapeHtml(formatCurrency(mainPayment ? mainPayment.amount : 0))}</strong>
          </div>
          <div class="s6-summary-row">
            <span>Số dư công nợ còn lại:</span>
            <strong class="mono" style="color: #047857;">0 VNĐ</strong>
          </div>
        </div>
      </section>

      <footer class="invoice-signatures">
        <div>
          <strong>Khách hàng</strong>
          <div class="text-muted" style="font-size: 12px; margin-top: 2px;">(Ký, ghi rõ họ tên)</div>
          <div style="margin-top: 42px; font-weight: 600;">${escapeHtml(stayCtx?.guest?.fullName || '')}</div>
        </div>
        <div>
          <strong>Nhân viên Thu ngân / Lễ tân</strong>
          <div class="text-muted" style="font-size: 12px; margin-top: 2px;">(Ký, đóng dấu khách sạn)</div>
          <div style="margin-top: 42px; font-weight: 600;">${escapeHtml(mainPayment?.cashierName || uiState.cashierName || 'Võ Huỳnh Thanh Tâm')}</div>
        </div>
      </footer>
    </article>
  `;
}

function renderInvoicesHistoryCard(ui, state) {
  const { escapeHtml, formatCurrency, formatDateTime } = ui;
  const invoices = [...(state.invoices || [])].reverse();

  return `
    <div class="card no-print mt-16">
      <div class="card-header">
        <div>
          <h3 class="card-title">Lịch sử Hóa đơn VAT đã phát hành (${invoices.length})</h3>
          <p class="card-subtitle">Lưu trữ chứng từ sau khi tất toán balanceDue == 0 theo BR-12</p>
        </div>
      </div>
      <div class="card-body">
        ${
          invoices.length === 0
            ? '<div class="table-empty">Chưa có hóa đơn nào được phát hành.</div>'
            : `
          <div class="table-wrapper">
            <table class="data-table data-table--compact">
              <thead>
                <tr>
                  <th>Số Hóa đơn</th>
                  <th>Folio</th>
                  <th>Phòng &amp; Khách</th>
                  <th>Thời điểm xuất</th>
                  <th>Phương thức</th>
                  <th class="num">Trước thuế</th>
                  <th class="num">VAT 10%</th>
                  <th class="num">Tổng thanh toán</th>
                  <th class="text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                ${invoices
                  .map((inv) => {
                    const folio = (state.folios || []).find((f) => f.folioId === inv.folioId);
                    const stay = folio ? (state.stays || []).find((s) => s.stayId === folio.stayId) : null;
                    const stayCtx = stay ? buildStayContext(state, stay) : null;
                    const payment = folio
                      ? (state.payments || []).find(
                          (p) => p.folioId === folio.folioId && p.status === PaymentStatus.SUCCEEDED
                        )
                      : null;

                    return `
                      <tr>
                        <td><strong class="mono">${escapeHtml(inv.invoiceNumber)}</strong></td>
                        <td class="mono">${escapeHtml(inv.folioId)}</td>
                        <td>
                          <strong>P.${escapeHtml(stayCtx?.room?.roomNumber || '—')}</strong>
                          <div class="text-muted" style="font-size: 12px;">${escapeHtml(stayCtx?.guest?.fullName || '—')}</div>
                        </td>
                        <td class="mono">${escapeHtml(formatDateTime(inv.issuedAt))}</td>
                        <td>${escapeHtml(payment ? getPaymentMethodLabel(ui, payment.paymentType) : 'Đặt cọc đủ')}</td>
                        <td class="num">${escapeHtml(formatCurrency(inv.totalAmount))}</td>
                        <td class="num">${escapeHtml(formatCurrency(inv.taxAmount))}</td>
                        <td class="num"><strong>${escapeHtml(formatCurrency(inv.grandTotal))}</strong></td>
                        <td class="text-right">
                          <button type="button" class="btn btn-outline btn-xs s6-view-invoice" data-invoice-id="${escapeHtml(inv.invoiceId)}">
                            Xem &amp; In
                          </button>
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        `
        }
      </div>
    </div>
  `;
}

function attachEvents(container, ctx, state, activeStays, selectedStayCtx, preview) {
  const ui = ctx.ui;

  // Chọn Stay qua pill hoặc dropdown
  container.querySelectorAll('.s6-stay-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextId = btn.getAttribute('data-stay-id');
      if (!nextId || nextId === uiState.selectedStayId) return;
      uiState.selectedStayId = nextId;
      uiState.viewingInvoiceId = null;
      uiState.justCheckedOutInvoiceId = null;
      uiState.cashReceivedTouched = false;
      uiState.cashReceived = '';
      uiState.lastError = null;
      uiState.fieldErrors = {};
      render(container, ctx);
    });
  });

  const staySelect = container.querySelector('#s6-stay-select');
  if (staySelect) {
    staySelect.addEventListener('change', () => {
      uiState.selectedStayId = staySelect.value || null;
      uiState.viewingInvoiceId = null;
      uiState.justCheckedOutInvoiceId = null;
      uiState.cashReceivedTouched = false;
      uiState.cashReceived = '';
      uiState.lastError = null;
      uiState.fieldErrors = {};
      render(container, ctx);
    });
  }

  // Điều hướng nhanh sang màn khác
  container.querySelectorAll('[data-nav-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-nav-target');
      const stayId = btn.getAttribute('data-nav-stay-id');
      ctx.navigate(target, stayId ? { stayId } : {});
    });
  });

  // Thử nhanh các mốc giờ trả phòng BR-07
  container.querySelectorAll('.s6-clock-quick').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hhmm = btn.getAttribute('data-time');
      if (!hhmm) return;
      syncFormInputsFromDom(container);
      const nowDate = ctx.getNowDate();
      let candidate = `${nowDate}T${hhmm}:00`;
      if (selectedStayCtx?.stay?.checkInTime && candidate < selectedStayCtx.stay.checkInTime) {
        const baseDate =
          selectedStayCtx.stay.checkOutDate > selectedStayCtx.stay.checkInDate
            ? selectedStayCtx.stay.checkOutDate
            : DateRange.addDays(selectedStayCtx.stay.checkInDate, 1);
        candidate = `${baseDate}T${hhmm}:00`;
      }
      ctx.setNow(candidate);
      ui.showToast(`Đồng hồ mô phỏng chuyển sang ${ui.formatDateTime(candidate)} (kiểm thử BR-07).`, 'info', {
        title: 'Cập nhật giờ trả phòng',
      });
    });
  });

  // Chọn phương thức thanh toán
  container.querySelectorAll('.s6-method-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      syncFormInputsFromDom(container);
      const method = btn.getAttribute('data-payment-method');
      if (!method) return;
      uiState.paymentMethod = method;
      uiState.lastError = null;
      uiState.fieldErrors = {};
      if (method === PaymentType.CASH && !uiState.cashReceivedTouched && preview) {
        uiState.cashReceived = String(preview.balanceDue);
      }
      render(container, ctx);
    });
  });

  // Đồng bộ form input & realtime tính tiền thối cho Tiền mặt
  const cardBrandEl = container.querySelector('#s6-card-brand');
  if (cardBrandEl) {
    cardBrandEl.addEventListener('change', () => {
      uiState.cardBrand = cardBrandEl.value;
      render(container, ctx);
    });
  }

  const cardLast4El = container.querySelector('#s6-card-last4');
  if (cardLast4El) {
    cardLast4El.addEventListener('input', () => {
      uiState.cardLast4 = cardLast4El.value;
      delete uiState.fieldErrors.cardLast4;
      cardLast4El.classList.remove('is-invalid');
      cardLast4El.removeAttribute('aria-invalid');
      const errEl = container.querySelector('[data-field-error="cardLast4"]');
      if (errEl) {
        errEl.textContent = '';
        errEl.classList.remove('is-visible');
      }
      const previewEl = container.querySelector('.s6-card-preview .mono');
      if (previewEl) {
        const clean = String(uiState.cardLast4 || '').trim() || '••••';
        previewEl.textContent = `${uiState.cardBrand} •••• •••• •••• ${clean.slice(0, 4)}`;
      }
    });
  }

  const authCodeEl = container.querySelector('#s6-auth-code');
  if (authCodeEl) {
    authCodeEl.addEventListener('input', () => {
      uiState.authCode = authCodeEl.value;
    });
  }

  const bankCodeEl = container.querySelector('#s6-bank-code');
  if (bankCodeEl) {
    bankCodeEl.addEventListener('change', () => {
      uiState.bankCode = bankCodeEl.value;
      render(container, ctx);
    });
  }

  const cashEl = container.querySelector('#s6-cash-received');
  const updateCashChangeBox = () => {
    if (!preview) return;
    const changeBox = container.querySelector('#s6-cash-change-preview');
    if (!changeBox) return;
    const raw = String(uiState.cashReceived ?? '').trim();
    const val = raw === '' ? NaN : Number(raw);
    const valid = Number.isFinite(val) && val >= preview.balanceDue;
    const diff = Number.isFinite(val) ? val - preview.balanceDue : -preview.balanceDue;
    changeBox.className = `s6-cash-change ${valid ? 'is-ok' : 'is-short'}`;
    changeBox.innerHTML = `
      <span>${valid ? 'Tiền thối lại cho khách:' : 'Chưa đủ số dư tất toán (BR-12):'}</span>
      <strong class="mono">${
        Number.isFinite(val)
          ? valid
            ? ui.escapeHtml(ui.formatCurrency(diff))
            : `Còn thiếu ${ui.escapeHtml(ui.formatCurrency(Math.abs(diff)))}`
          : `Cần ${ui.escapeHtml(ui.formatCurrency(preview.balanceDue))}`
      }</strong>
    `;
  };

  if (cashEl) {
    cashEl.addEventListener('input', () => {
      uiState.cashReceived = cashEl.value;
      uiState.cashReceivedTouched = true;
      delete uiState.fieldErrors.cashReceived;
      cashEl.classList.remove('is-invalid');
      cashEl.removeAttribute('aria-invalid');
      const errEl = container.querySelector('[data-field-error="cashReceived"]');
      if (errEl) {
        errEl.textContent = '';
        errEl.classList.remove('is-visible');
      }
      updateCashChangeBox();
    });
  }

  container.querySelectorAll('.s6-quick-cash').forEach((btn) => {
    btn.addEventListener('click', () => {
      const amt = btn.getAttribute('data-cash-amount');
      if (amt === null) return;
      uiState.cashReceived = amt;
      uiState.cashReceivedTouched = true;
      delete uiState.fieldErrors.cashReceived;
      if (cashEl) {
        cashEl.value = amt;
        cashEl.classList.remove('is-invalid');
        cashEl.removeAttribute('aria-invalid');
      }
      const errEl = container.querySelector('[data-field-error="cashReceived"]');
      if (errEl) {
        errEl.textContent = '';
        errEl.classList.remove('is-visible');
      }
      updateCashChangeBox();
    });
  });

  const cashierEl = container.querySelector('#s6-cashier-name');
  if (cashierEl) {
    cashierEl.addEventListener('input', () => {
      uiState.cashierName = cashierEl.value;
    });
  }

  const failEl = container.querySelector('#s6-simulate-failure');
  if (failEl) {
    failEl.addEventListener('change', () => {
      uiState.simulatePaymentFailure = failEl.checked;
    });
  }

  // Nút Xác nhận Trả phòng & Xuất Hóa đơn
  const checkoutBtn = container.querySelector('#s6-btn-checkout');
  if (checkoutBtn && selectedStayCtx && preview) {
    checkoutBtn.addEventListener('click', () => {
      syncFormInputsFromDom(container);
      uiState.lastError = null;
      uiState.fieldErrors = {};

      const bannerEl = container.querySelector('#s6-error-banner');
      ui.clearFieldErrors(container);
      ui.clearErrorBanner(bannerEl);

      const method = uiState.paymentMethod;
      const cashierName = String(uiState.cashierName || '').trim() || 'Võ Huỳnh Thanh Tâm';
      const simulateFailure = Boolean(uiState.simulatePaymentFailure);
      const paymentOptions = {
        cashierName,
        simulatePaymentFailure: simulateFailure,
      };

      // Inline validation phía UI (giữ nguyên toàn bộ dữ liệu nhập)
      if (method === PaymentType.CARD && preview.balanceDue > 0) {
        const last4 = String(uiState.cardLast4 || '').trim();
        if (!/^\d{4}$/.test(last4)) {
          const err = {
            code: 'INVALID_CARD_LAST4',
            title: 'Thông tin thẻ chưa hợp lệ',
            message: 'Vui lòng nhập chính xác 4 chữ số cuối trên thẻ thanh toán (VD: 4242).',
            fieldErrors: {
              cardLast4: 'Phải gồm đúng 4 chữ số (0–9).',
            },
          };
          uiState.lastError = err;
          uiState.fieldErrors = err.fieldErrors;
          ui.applyDomainError(container, bannerEl, err);
          return;
        }
        paymentOptions.cardBrand = uiState.cardBrand || 'VISA';
        paymentOptions.maskedCardNumber = `**** **** **** ${last4}`;
        if (String(uiState.authCode || '').trim()) {
          paymentOptions.authCode = String(uiState.authCode).trim();
        }
      } else if (method === PaymentType.BANK_TRANSFER) {
        const bankObj = BANK_OPTIONS.find((b) => b.code === uiState.bankCode) || BANK_OPTIONS[0];
        paymentOptions.bankCode = bankObj.code;
        paymentOptions.accountNumber = bankObj.accountNumber;
        paymentOptions.qrReference = `QR-${preview.folioId}`;
      } else if (method === PaymentType.CASH && preview.balanceDue > 0) {
        const rawCash = String(uiState.cashReceived ?? '').trim();
        const received = rawCash === '' ? NaN : Number(rawCash);
        if (!Number.isFinite(received) || received < preview.balanceDue) {
          const msg = !Number.isFinite(received)
            ? `Vui lòng nhập số tiền mặt khách đưa (tối thiểu ${ui.formatCurrency(preview.balanceDue)}) để tất toán theo BR-12.`
            : `Tiền mặt khách đưa (${ui.formatCurrency(received)}) chưa đủ để thanh toán số dư ${ui.formatCurrency(preview.balanceDue)} — balanceDue phải về 0 mới được Check-out (BR-12).`;
          const err = {
            code: 'BR-12_INSUFFICIENT_CASH',
            title: 'Chưa đủ số tiền tất toán (BR-12)',
            message: msg,
            fieldErrors: {
              cashReceived: !Number.isFinite(received)
                ? 'Vui lòng nhập số tiền hợp lệ.'
                : `Thiếu ${ui.formatCurrency(preview.balanceDue - received)}.`,
            },
          };
          uiState.lastError = err;
          uiState.fieldErrors = err.fieldErrors;
          ui.applyDomainError(container, bannerEl, err);
          return;
        }
        paymentOptions.receivedAmount = received;
      }

      // Gọi FolioService.checkOut trong LocalStore transaction
      const commitOutcome = ctx.commit(
        (mutableState) => {
          try {
            const res = FolioService.checkOut(
              mutableState,
              selectedStayCtx.stay.stayId,
              method,
              ctx.getNow(),
              paymentOptions
            );
            return { ok: true, res };
          } catch (err) {
            // Lưu lại bản ghi FAILED payment nếu là lỗi cổng thanh toán (UC-06 6a.1)
            return { ok: false, errorMessage: err.message || String(err) };
          }
        },
        { rerender: false }
      );

      if (!commitOutcome.ok) {
        const err = {
          code: simulateFailure ? 'BR-12_PAYMENT_GATEWAY_FAILED' : 'BR-12_CHECKOUT_BLOCKED',
          title: 'Trả phòng bị chặn theo quy tắc BR-12',
          message: commitOutcome.errorMessage,
        };
        uiState.lastError = err;
        render(container, ctx);
        ui.showToast('Thanh toán thất bại — phòng vẫn giữ nguyên trạng thái Có khách (BR-12).', 'error', {
          title: 'Ngoại lệ BR-12',
        });
        return;
      }

      const { res } = commitOutcome;
      uiState.lastError = null;
      uiState.fieldErrors = {};
      uiState.simulatePaymentFailure = false;
      uiState.cashReceivedTouched = false;
      uiState.cashReceived = '';
      uiState.viewingInvoiceId = res.invoice.invoiceId;
      uiState.justCheckedOutInvoiceId = res.invoice.invoiceId;

      render(container, ctx);
      ui.showToast(
        `Đã trả phòng P.${res.room.roomNumber}, xuất hóa đơn ${res.invoice.invoiceNumber} và chuyển phòng sang Trống bẩn.`,
        'success',
        { title: 'Hoàn tất Trả phòng (UC-06)' }
      );
    });
  }

  // Các nút trên giao diện Hóa đơn
  const printBtn = container.querySelector('#s6-btn-print-invoice');
  if (printBtn) {
    printBtn.addEventListener('click', () => {
      if (typeof window !== 'undefined' && typeof window.print === 'function') {
        window.print();
      }
    });
  }

  const backBtn = container.querySelector('#s6-btn-back-checkout');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      uiState.viewingInvoiceId = null;
      uiState.justCheckedOutInvoiceId = null;
      uiState.lastError = null;
      uiState.fieldErrors = {};
      uiState.cashReceivedTouched = false;
      uiState.cashReceived = '';
      render(container, ctx);
    });
  }

  const gotoRackBtn = container.querySelector('#s6-btn-goto-rack');
  if (gotoRackBtn) {
    gotoRackBtn.addEventListener('click', () => ctx.navigate('screen-3'));
  }

  const gotoHkBtn = container.querySelector('#s6-btn-goto-hk');
  if (gotoHkBtn) {
    gotoHkBtn.addEventListener('click', () => ctx.navigate('screen-7'));
  }

  container.querySelectorAll('.s6-view-invoice').forEach((btn) => {
    btn.addEventListener('click', () => {
      const invId = btn.getAttribute('data-invoice-id');
      if (!invId) return;
      uiState.viewingInvoiceId = invId;
      uiState.justCheckedOutInvoiceId = null;
      uiState.lastError = null;
      render(container, ctx);
    });
  });
}

export function render(container, ctx) {
  const state = ctx.getState();
  const ui = ctx.ui;
  const { escapeHtml, formatCurrency, formatDate, formatDateTime, ROOM_STATUS_META } = ui;

  const stays = state.stays || [];
  const activeStays = stays.filter(isStayActive);
  const invoices = state.invoices || [];

  // Xử lý routeParams.stayId khi đi từ màn hình khác
  const routeStayId = getRouteStayId(ctx);
  if (routeStayId && routeStayId !== uiState.consumedRouteStayId) {
    uiState.consumedRouteStayId = routeStayId;
    uiState.lastError = null;
    uiState.fieldErrors = {};
    uiState.cashReceivedTouched = false;
    uiState.cashReceived = '';
    const targetStay = stays.find((s) => s.stayId === routeStayId);
    if (targetStay && isStayActive(targetStay)) {
      uiState.selectedStayId = targetStay.stayId;
      uiState.viewingInvoiceId = null;
      uiState.justCheckedOutInvoiceId = null;
    } else if (targetStay) {
      const folio = (state.folios || []).find((f) => f.stayId === targetStay.stayId);
      const inv = folio ? invoices.find((i) => i.folioId === folio.folioId) : null;
      if (inv) {
        uiState.viewingInvoiceId = inv.invoiceId;
        uiState.justCheckedOutInvoiceId = null;
      }
    }
  } else if (!routeStayId) {
    uiState.consumedRouteStayId = null;
  }

  // Bảo vệ sau khi Reset Dữ liệu Mẫu
  if (uiState.viewingInvoiceId && !invoices.some((i) => i.invoiceId === uiState.viewingInvoiceId)) {
    uiState.viewingInvoiceId = null;
    uiState.justCheckedOutInvoiceId = null;
    uiState.lastError = null;
    uiState.fieldErrors = {};
  }

  if (!uiState.selectedStayId || !activeStays.some((s) => s.stayId === uiState.selectedStayId)) {
    uiState.selectedStayId = activeStays[0]?.stayId || null;
    uiState.cashReceivedTouched = false;
    uiState.cashReceived = '';
  }

  const selectedStay = activeStays.find((s) => s.stayId === uiState.selectedStayId) || null;
  const selectedStayCtx = selectedStay ? buildStayContext(state, selectedStay) : null;

  const viewingInvoice = uiState.viewingInvoiceId
    ? invoices.find((i) => i.invoiceId === uiState.viewingInvoiceId) || null
    : null;

  let preview = null;
  let previewError = null;
  if (selectedStay && !viewingInvoice) {
    try {
      preview = FolioService.previewCheckOut(state, selectedStay.stayId, ctx.getNow());
      if (
        uiState.paymentMethod === PaymentType.CASH &&
        !uiState.cashReceivedTouched &&
        uiState.cashReceived === ''
      ) {
        uiState.cashReceived = String(preview.balanceDue);
      }
    } catch (err) {
      previewError = err;
    }
  }

  const lateMeta = getLateBadgeMeta(preview);
  const totalInvoiceRevenue = invoices.reduce((sum, inv) => sum + Number(inv.grandTotal || 0), 0);

  const headerHtml = `
    <div class="page-header no-print">
      <div>
        <h2 class="page-title">${escapeHtml(meta.navTitle)}</h2>
        <p class="page-subtitle">${escapeHtml(meta.subtitle)}</p>
      </div>
      <div class="page-actions">
        <span class="badge badge-primary">UC-06</span>
        <span class="badge badge-neutral">BR-06 • BR-07 • BR-08 • BR-11 • BR-12</span>
        ${
          selectedStay
            ? `<button type="button" class="btn btn-outline btn-sm" data-nav-target="screen-5" data-nav-stay-id="${escapeHtml(selectedStay.stayId)}">+ Ghi dịch vụ (Màn hình 5)</button>`
            : ''
        }
        <button type="button" class="btn btn-outline btn-sm" data-nav-target="screen-3">Sơ đồ phòng</button>
      </div>
    </div>

    <div class="kpi-grid no-print">
      <div class="kpi-card">
        <div class="kpi-label">Lượt lưu trú đang ở (Stay)</div>
        <div class="kpi-value">${activeStays.length} lượt</div>
        <div class="kpi-meta">${activeStays.length > 0 ? 'Sẵn sàng đối soát & trả phòng' : 'Không còn khách đang lưu trú'}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Giờ kiểm thử Check-out (BR-07)</div>
        <div class="kpi-value mono" style="font-size: 20px;">${escapeHtml(formatDateTime(ctx.getNow()))}</div>
        <div class="kpi-meta"><span class="badge ${escapeHtml(lateMeta.badgeClass)}">${escapeHtml(lateMeta.label)}</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Số dư cần tất toán (balanceDue)</div>
        <div class="kpi-value" style="color: var(--color-primary);">${
          preview ? escapeHtml(formatCurrency(preview.balanceDue)) : viewingInvoice ? '0 VNĐ' : '—'
        }</div>
        <div class="kpi-meta">${
          preview
            ? `Folio ${escapeHtml(preview.folioId)} • Đã trừ cọc ${escapeHtml(formatCurrency(preview.depositDeducted))}`
            : viewingInvoice
              ? `Hóa đơn ${escapeHtml(viewingInvoice.invoiceNumber)} đã tất toán`
              : 'Chọn lượt lưu trú để xem trước'
        }</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Hóa đơn VAT đã xuất</div>
        <div class="kpi-value">${invoices.length} hóa đơn</div>
        <div class="kpi-meta">Tổng giá trị: <strong>${escapeHtml(formatCurrency(totalInvoiceRevenue))}</strong></div>
      </div>
    </div>
  `;

  if (viewingInvoice) {
    container.innerHTML = `
      ${headerHtml}
      ${renderInvoiceSheet(
        ui,
        state,
        viewingInvoice,
        uiState.justCheckedOutInvoiceId === viewingInvoice.invoiceId
      )}
      ${renderInvoicesHistoryCard(ui, state)}
    `;
    attachEvents(container, ctx, state, activeStays, selectedStayCtx, preview);
    return;
  }

  if (activeStays.length === 0) {
    container.innerHTML = `
      ${headerHtml}
      <div class="card no-print">
        <div class="card-body" style="text-align: center; padding: 36px 20px;">
          <h3 class="card-title mb-12">Hiện không có lượt lưu trú nào đang ở cần trả phòng</h3>
          <p class="text-secondary mb-16">
            Tất cả lượt lưu trú đã được trả phòng hoặc bạn có thể nhận phòng mới tại Màn hình 4 / Màn hình 3.
          </p>
          <div class="flex-gap-8" style="justify-content: center;">
            <button type="button" class="btn btn-primary" data-nav-target="screen-4">Đi tới Nhận phòng (#screen-4)</button>
            <button type="button" class="btn btn-outline" data-nav-target="screen-3">Xem Sơ đồ phòng (#screen-3)</button>
          </div>
        </div>
      </div>
      ${renderInvoicesHistoryCard(ui, state)}
    `;
    attachEvents(container, ctx, state, activeStays, null, null);
    return;
  }

  const stayPillsHtml = activeStays
    .map((s) => {
      const sCtx = buildStayContext(state, s);
      const isSelected = s.stayId === selectedStay?.stayId;
      let pillPreview = null;
      try {
        pillPreview = FolioService.previewCheckOut(state, s.stayId, ctx.getNow());
      } catch {
        pillPreview = null;
      }

      return `
        <button
          type="button"
          class="s6-stay-pill ${isSelected ? 'is-selected' : ''}"
          data-stay-id="${escapeHtml(s.stayId)}"
        >
          <div class="s6-stay-pill-top">
            <span class="s6-stay-pill-room">Phòng ${escapeHtml(sCtx.room?.roomNumber || '—')} • ${escapeHtml(sCtx.currentRoomType?.name || '')}</span>
            <span class="badge badge-co-khach mono">${escapeHtml(s.stayId)}</span>
          </div>
          <div class="s6-stay-pill-guest">${escapeHtml(sCtx.guest?.fullName || 'Khách lưu trú')}</div>
          <div class="s6-stay-pill-meta">
            <span>${escapeHtml(formatDate(s.checkInDate))} → ${escapeHtml(formatDate(s.checkOutDate))}</span>
            <strong>${pillPreview ? escapeHtml(formatCurrency(pillPreview.balanceDue)) : 'Kiểm tra giờ'}</strong>
          </div>
        </button>
      `;
    })
    .join('');

  const folioPayments =
    selectedStayCtx?.folio
      ? (state.payments || []).filter((p) => p.folioId === selectedStayCtx.folio.folioId)
      : [];

  const roomMeta = ROOM_STATUS_META[selectedStayCtx?.room?.status] || ROOM_STATUS_META.CO_KHACH;

  const staySelectorCardHtml = `
    <div class="card no-print mb-16">
      <div class="card-header">
        <div>
          <h3 class="card-title">1. Chọn lượt lưu trú (Stay) cần Trả phòng</h3>
          <p class="card-subtitle">Chọn phòng đang ở để kiểm tra công nợ và thực hiện trả phòng</p>
        </div>
        <div style="min-width: 280px;">
          <select id="s6-stay-select" class="form-select" aria-label="Chọn lượt lưu trú đang ở">
            ${activeStays
              .map((s) => {
                const sCtx = buildStayContext(state, s);
                return `<option value="${escapeHtml(s.stayId)}" ${s.stayId === selectedStay?.stayId ? 'selected' : ''}>P.${escapeHtml(sCtx.room?.roomNumber || '—')} • ${escapeHtml(s.stayId)} • ${escapeHtml(sCtx.guest?.fullName || '')}</option>`;
              })
              .join('')}
          </select>
        </div>
      </div>
      <div class="card-body">
        <div class="s6-stay-pills">
          ${stayPillsHtml}
        </div>

        ${
          selectedStayCtx
            ? `
          <div class="s6-stay-summary-bar">
            <div>
              <div class="s6-meta-label">Khách lưu trú chính</div>
              <div class="s6-meta-value">${escapeHtml(selectedStayCtx.guest?.fullName || '—')}</div>
              <div class="s6-meta-sub">${escapeHtml(selectedStayCtx.guest?.idType || 'CCCD')}: <span class="mono">${escapeHtml(selectedStayCtx.guest?.idNumber || '—')}</span></div>
            </div>
            <div>
              <div class="s6-meta-label">Phòng &amp; Trạng thái hiện tại</div>
              <div class="s6-meta-value">Phòng ${escapeHtml(selectedStayCtx.room?.roomNumber || '—')} (Tầng ${escapeHtml(selectedStayCtx.room?.floor || '—')})</div>
              <div class="s6-meta-sub">${ui.renderBadge(roomMeta)} • ${escapeHtml(selectedStayCtx.currentRoomType?.name || '')}</div>
            </div>
            <div>
              <div class="s6-meta-label">Booking &amp; Chính sách giá</div>
              <div class="s6-meta-value mono">${escapeHtml(selectedStayCtx.booking?.bookingCode || '—')}</div>
              <div class="s6-meta-sub">${escapeHtml(selectedStayCtx.ratePlan?.name || '—')}${selectedStayCtx.promotion ? ` • Mã ${escapeHtml(selectedStayCtx.promotion.code)}` : ''}</div>
            </div>
            <div>
              <div class="s6-meta-label">Thời gian nhận / dự kiến trả</div>
              <div class="s6-meta-value">Vào: ${escapeHtml(formatDateTime(selectedStayCtx.stay.checkInTime))}</div>
              <div class="s6-meta-sub">Dự kiến trả: ${escapeHtml(formatDate(selectedStayCtx.stay.checkOutDate))} 12:00</div>
            </div>
          </div>

          <div class="s6-clock-bar">
            <span class="text-secondary" style="font-size: 12.5px;">
              <strong>Thử nhanh khung giờ trả phòng (BR-07):</strong>
              <span class="text-muted">Phụ thu tự động cập nhật theo đồng hồ hệ thống</span>
            </span>
            <div class="flex-gap-8">
              <button type="button" class="btn btn-outline btn-xs s6-clock-quick" data-time="11:30">11:30 (Đúng giờ 0%)</button>
              <button type="button" class="btn btn-outline btn-xs s6-clock-quick" data-time="13:30">13:30 (Muộn 30%)</button>
              <button type="button" class="btn btn-outline btn-xs s6-clock-quick" data-time="16:00">16:00 (Muộn 50%)</button>
              <button type="button" class="btn btn-outline btn-xs s6-clock-quick" data-time="19:00">19:00 (Muộn 100%)</button>
            </div>
          </div>
        `
            : ''
        }
      </div>
    </div>
  `;

  if (previewError || !preview) {
    const errMsg = previewError?.message || 'Không thể tính bảng kê Check-out cho lượt lưu trú này.';
    const suggestedTime = selectedStay
      ? `${selectedStay.checkOutDate > selectedStay.checkInDate ? selectedStay.checkOutDate : DateRange.addDays(selectedStay.checkInDate, 1)}T12:00:00`
      : null;

    container.innerHTML = `
      ${headerHtml}
      ${staySelectorCardHtml}
      <div id="s6-error-banner" class="no-print"></div>
      <div class="card no-print">
        <div class="card-body">
          <p class="text-secondary mb-12">
            Gợi ý: Mốc đồng hồ mô phỏng hiện tại (<strong>${escapeHtml(formatDateTime(ctx.getNow()))}</strong>) đang trước thời điểm khách nhận phòng
            (<strong>${escapeHtml(formatDateTime(selectedStay?.checkInTime))}</strong>). Hãy chọn các mốc giờ trả phòng phía trên hoặc chuyển nhanh về giờ trả phòng chuẩn dự kiến.
          </p>
          ${
            suggestedTime
              ? `<button type="button" id="s6-btn-jump-checkout-time" class="btn btn-primary btn-sm" data-target-iso="${escapeHtml(suggestedTime)}">Đặt đồng hồ sang ${escapeHtml(formatDateTime(suggestedTime))}</button>`
              : ''
          }
        </div>
      </div>
      ${renderInvoicesHistoryCard(ui, state)}
    `;
    ui.renderErrorBanner(container.querySelector('#s6-error-banner'), errMsg, {
      title: 'Thời điểm Check-out không hợp lệ',
      dismissible: false,
    });
    const jumpBtn = container.querySelector('#s6-btn-jump-checkout-time');
    if (jumpBtn) {
      jumpBtn.addEventListener('click', () => {
        const targetIso = jumpBtn.getAttribute('data-target-iso');
        if (targetIso) ctx.setNow(targetIso);
      });
    }
    attachEvents(container, ctx, state, activeStays, selectedStayCtx, null);
    return;
  }

  const grandBeforeDeduct =
    preview.totalRoomCharge +
    preview.totalServiceCharge +
    preview.earlyCheckInFee +
    preview.lateCheckOutFee;
  const estVatBase = Math.round(Math.max(0, grandBeforeDeduct - preview.discountAmount) / 1.1);
  const estVatTax = Math.max(0, grandBeforeDeduct - preview.discountAmount) - estVatBase;

  const checkoutBodyHtml = `
    <div class="s6-checkout-layout no-print">
      <!-- Cột Trái: Đối soát bảng kê Folio -->
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">2. Bảng kê đối soát công nợ Folio (${escapeHtml(preview.folioId)})</h3>
            <p class="card-subtitle">Tự động tính cho lượt lưu trú <strong>${escapeHtml(preview.stayId)}</strong> tại mốc <strong>${escapeHtml(formatDateTime(preview.checkOutDateTime))}</strong></p>
          </div>
          <span class="badge ${escapeHtml(lateMeta.badgeClass)}">${escapeHtml(lateMeta.label)}</span>
        </div>
        <div class="card-body">
          <h4 class="s6-section-heading">
            <span>A. Chi tiết tiền phòng từng đêm theo Mùa &amp; Cuối tuần (BR-08)</span>
            <span class="badge badge-neutral">Đêm cuối: ${escapeHtml(formatCurrency(preview.lastNightPrice))}</span>
          </h4>
          ${renderNightlyBreakdownTable(ui, state, selectedStayCtx, preview)}

          <h4 class="s6-section-heading">
            <span>B. Dịch vụ phát sinh &amp; Phụ thu Early/Late (BR-06, BR-07)</span>
            <button type="button" class="btn btn-outline btn-xs" data-nav-target="screen-5" data-nav-stay-id="${escapeHtml(preview.stayId)}">
              + Thêm dịch vụ
            </button>
          </h4>
          ${renderChargesTable(ui, preview)}

          <h4 class="s6-section-heading">
            <span>C. Tổng hợp tất toán &amp; Số dư cần thu (BR-12)</span>
          </h4>
          <div class="s6-summary-box">
            <div class="s6-summary-row">
              <span>Tổng tiền phòng (${escapeHtml(selectedStayCtx.roomType?.name || '')}):</span>
              <strong class="mono">${escapeHtml(formatCurrency(preview.totalRoomCharge))}</strong>
            </div>
            <div class="s6-summary-row">
              <span>Tổng dịch vụ phát sinh (Minibar, Giặt là, Nhà hàng, Đổi phòng...):</span>
              <strong class="mono">${escapeHtml(formatCurrency(preview.totalServiceCharge))}</strong>
            </div>
            <div class="s6-summary-row ${preview.earlyCheckInFee > 0 ? 'is-surcharge' : ''}">
              <span>Phụ thu Nhận phòng sớm (BR-06):</span>
              <strong class="mono">${escapeHtml(formatCurrency(preview.earlyCheckInFee))}</strong>
            </div>
            <div class="s6-summary-row ${preview.lateCheckOutFee > 0 ? 'is-surcharge' : ''}">
              <span>Phụ thu Trả phòng muộn (BR-07 • ${escapeHtml(preview.lateCheckOutDetail.tierLabel)}):</span>
              <strong class="mono">${escapeHtml(formatCurrency(preview.lateCheckOutFee))}</strong>
            </div>
            <div class="s6-summary-row is-deduction">
              <span>Giảm giá khuyến mãi${selectedStayCtx.promotion ? ` (${escapeHtml(selectedStayCtx.promotion.code)})` : ''}:</span>
              <strong class="mono">-${escapeHtml(formatCurrency(preview.discountAmount))}</strong>
            </div>
            <div class="s6-summary-row is-deduction">
              <span>Trừ tiền đặt cọc đã thanh toán:</span>
              <strong class="mono">-${escapeHtml(formatCurrency(preview.depositDeducted))}</strong>
            </div>
            ${
              preview.settledPaid > 0
                ? `
              <div class="s6-summary-row is-deduction">
                <span>Đã thanh toán tất toán trước đó:</span>
                <strong class="mono">-${escapeHtml(formatCurrency(preview.settledPaid))}</strong>
              </div>
            `
                : ''
            }
            ${
              preview.refundAmount > 0
                ? `
              <div class="s6-summary-row is-total">
                <span>Tiền thừa cần hoàn lại khách:</span>
                <span class="s6-balance-highlight mono" style="color: #047857;">${escapeHtml(formatCurrency(preview.refundAmount))}</span>
              </div>
            `
                : `
              <div class="s6-summary-row is-total">
                <span>Số dư cần tất toán (balanceDue):</span>
                <span class="s6-balance-highlight mono">${escapeHtml(formatCurrency(preview.balanceDue))}</span>
              </div>
            `
            }
          </div>
          <div class="text-muted mt-12" style="font-size: 12px;">
            Đơn giá đã bao gồm VAT 10% • Dự kiến trên Hóa đơn: Trước thuế <strong class="mono">${escapeHtml(formatCurrency(estVatBase))}</strong> + VAT 10% <strong class="mono">${escapeHtml(formatCurrency(estVatTax))}</strong>.
          </div>
        </div>
      </div>

      <!-- Cột Phải: Thanh toán 3 phương thức & Xuất Hóa đơn -->
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">3. Thanh toán &amp; Xuất Hóa đơn (BR-12)</h3>
            <p class="card-subtitle">Tổng quát hóa Use Case Thanh toán (Thẻ / Chuyển khoản / Tiền mặt)</p>
          </div>
        </div>
        <div class="card-body">
          ${
            preview.balanceDue === 0
              ? `
            <div class="info-banner mb-16">
              <div class="error-banner-body">
                <div class="error-banner-content">
                  <strong>Số dư cần thu bằng 0 VNĐ</strong>
                  <p class="error-banner-message">
                    ${
                      preview.refundAmount > 0
                        ? `Tiền cọc đã vượt tổng chi phí ${escapeHtml(formatCurrency(preview.refundAmount))}. Chọn phương thức hoàn trả và xác nhận xuất Hóa đơn.`
                        : 'Khách đã thanh toán đủ qua tiền cọc và không phát sinh thêm. Có thể xác nhận Trả phòng & Xuất Hóa đơn ngay.'
                    }
                  </p>
                </div>
              </div>
            </div>
          `
              : ''
          }

          <div class="form-label mb-12">Chọn phương thức thanh toán</div>
          <div class="s6-payment-methods" role="radiogroup" aria-label="Phương thức thanh toán">
            <button
              type="button"
              class="s6-method-card ${uiState.paymentMethod === PaymentType.CARD ? 'is-active' : ''}"
              data-payment-method="${PaymentType.CARD}"
              aria-pressed="${uiState.paymentMethod === PaymentType.CARD ? 'true' : 'false'}"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
                <line x1="1" y1="10" x2="23" y2="10"></line>
              </svg>
              <span>Thanh toán thẻ</span>
              <span class="s6-method-sub">CARD • POS</span>
            </button>

            <button
              type="button"
              class="s6-method-card ${uiState.paymentMethod === PaymentType.BANK_TRANSFER ? 'is-active' : ''}"
              data-payment-method="${PaymentType.BANK_TRANSFER}"
              aria-pressed="${uiState.paymentMethod === PaymentType.BANK_TRANSFER ? 'true' : 'false'}"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
                <path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2"></path>
              </svg>
              <span>Chuyển khoản</span>
              <span class="s6-method-sub">VietQR 24/7</span>
            </button>

            <button
              type="button"
              class="s6-method-card ${uiState.paymentMethod === PaymentType.CASH ? 'is-active' : ''}"
              data-payment-method="${PaymentType.CASH}"
              aria-pressed="${uiState.paymentMethod === PaymentType.CASH ? 'true' : 'false'}"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <rect x="2" y="6" width="20" height="12" rx="2"></rect>
                <circle cx="12" cy="12" r="2"></circle>
                <path d="M6 12h.01M18 12h.01"></path>
              </svg>
              <span>Tiền mặt</span>
              <span class="s6-method-sub">CASH • Quầy</span>
            </button>
          </div>

          ${renderPaymentMethodPanel(ui, preview, selectedStayCtx)}

          <label class="s6-sim-failure-box" for="s6-simulate-failure">
            <input
              type="checkbox"
              id="s6-simulate-failure"
              ${uiState.simulatePaymentFailure ? 'checked' : ''}
            >
            <div>
              <strong>Mô phỏng lỗi cổng thanh toán (BR-12)</strong>
              <div style="font-size: 12px; margin-top: 2px;">
                Khi bật, giao dịch bị từ chối và lưu trạng thái <code>FAILED</code>; hệ thống chặn trả phòng, giữ nguyên phòng <strong>Có khách</strong> và dữ liệu đã nhập.
              </div>
            </div>
          </label>

          <button type="button" id="s6-btn-checkout" class="btn btn-primary btn-lg" style="width: 100%;">
            Xác nhận Trả phòng &amp; Xuất Hóa đơn
          </button>

          <p class="form-hint mt-12" style="margin-bottom: 0;">
            Sau khi tất toán đủ 0 VNĐ: hệ thống xuất Hóa đơn VAT 10%, đóng lượt lưu trú và chuyển phòng sang trạng thái <strong>Trống bẩn</strong> chờ dọn dẹp.
          </p>

          ${
            folioPayments.length > 0
              ? `
            <div class="mt-16" style="padding-top: 12px; border-top: 1px solid var(--border-color);">
              <div class="s6-meta-label mb-12">Giao dịch thanh toán ghi nhận trên Folio ${escapeHtml(preview.folioId)} (${folioPayments.length})</div>
              <div class="table-wrapper">
                <table class="data-table data-table--compact">
                  <thead>
                    <tr>
                      <th>Mã GD</th>
                      <th>Phương thức</th>
                      <th>Trạng thái</th>
                      <th class="num">Số tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${folioPayments
                      .map(
                        (p) => `
                      <tr>
                        <td class="mono">${escapeHtml(p.paymentId)}</td>
                        <td>${escapeHtml(getPaymentMethodLabel(ui, p.paymentType))}</td>
                        <td>
                          <span class="badge ${p.status === PaymentStatus.FAILED ? 'badge-danger' : 'badge-success'}">
                            ${escapeHtml(p.status)}
                          </span>
                        </td>
                        <td class="num mono">${escapeHtml(formatCurrency(p.amount))}</td>
                      </tr>
                    `
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            </div>
          `
              : ''
          }
        </div>
      </div>
    </div>
  `;

  container.innerHTML = `
    ${headerHtml}
    ${staySelectorCardHtml}
    <div id="s6-error-banner" class="no-print" hidden></div>
    ${checkoutBodyHtml}
    ${renderInvoicesHistoryCard(ui, state)}
  `;

  if (uiState.lastError) {
    const bannerEl = container.querySelector('#s6-error-banner');
    ui.applyDomainError(container, bannerEl, {
      ...uiState.lastError,
      fieldErrors: uiState.fieldErrors,
    });
    const closeBannerBtn = bannerEl?.querySelector('.error-banner-close');
    if (closeBannerBtn) {
      closeBannerBtn.addEventListener('click', () => {
        uiState.lastError = null;
        uiState.fieldErrors = {};
      });
    }
  }

  attachEvents(container, ctx, state, activeStays, selectedStayCtx, preview);
}

export function onClockChange(container, ctx) {
  syncFormInputsFromDom(container);
  render(container, ctx);
}
