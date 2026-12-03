/**
 * BookingActionModals.js — Hộp thoại nghiệp vụ Booking dùng chung:
 * - Xác nhận đặt cọc (BR-03)
 * - Sửa ngày / Hạng phòng loại trừ đơn hiện tại (UC-02)
 * - Hủy đặt phòng & tính bậc phí hủy BR-04 (>=7 ngày 0%, 3..6 ngày 50%, <3 ngày 100%)
 * - Tiện ích đếm ngược giữ chỗ 15 phút & badge kênh đặt phòng
 */

import { BookingService } from '../domain/BookingService.js';
import { DateRange } from '../domain/DateRange.js';
import {
  addMinutes,
  compareDateTimes,
  createPricingEngineFromState,
  extractIsoDate,
} from '../domain/DomainUtils.js';
import {
  BookingStatus,
  PaymentType,
  SourceChannel,
} from '../domain/SeedData.js';
import {
  PAYMENT_TYPE_META,
  SOURCE_CHANNEL_META,
  applyDomainError,
  clearErrorBanner,
  clearFieldErrors,
  escapeHtml,
  formatCurrency,
  formatDate,
  formatDateTime,
  openModal,
  renderErrorBanner,
  setFieldError,
  showToast,
} from './UiUtils.js';

function parseIsoMinutesEpoch(isoDateTime) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(isoDateTime || ''));
  if (!match) return null;
  return Date.UTC(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    Number(match[4]),
    Number(match[5])
  );
}

export function getHoldCountdownInfo(booking, nowStr) {
  if (!booking || booking.status !== BookingStatus.TAM_GIU) return null;
  const deadline = booking.holdExpiresAt || addMinutes(booking.createdAt, 15);
  const isExpired = compareDateTimes(nowStr, deadline) > 0;
  if (isExpired) {
    return {
      expired: true,
      deadline,
      label: 'Quá hạn 15p — chờ quét',
    };
  }
  const nowMs = parseIsoMinutesEpoch(nowStr);
  const deadlineMs = parseIsoMinutesEpoch(deadline);
  const diffMins =
    nowMs !== null && deadlineMs !== null
      ? Math.max(0, Math.ceil((deadlineMs - nowMs) / 60000))
      : null;
  return {
    expired: false,
    deadline,
    label: diffMins !== null ? `Còn ${diffMins} phút` : 'Đang giữ chỗ',
  };
}

export function renderChannelBadge(sourceChannel) {
  const label = SOURCE_CHANNEL_META[sourceChannel]?.label || sourceChannel || '—';
  let cls = 'badge-neutral';
  if (sourceChannel === SourceChannel.WEBSITE) cls = 'badge-primary';
  else if (String(sourceChannel || '').startsWith('OTA')) cls = 'badge-warning';
  return `<span class="badge ${cls}">${escapeHtml(label)}</span>`;
}

export function openConfirmDepositModal(booking, guest, roomType, ctx, { allowCash = true } = {}) {
  const cashOption = allowCash
    ? `<option value="${PaymentType.CASH}">${escapeHtml(PAYMENT_TYPE_META[PaymentType.CASH].label)}</option>`
    : '';

  const contentHtml = `
    <div id="modal-confirm-error" hidden></div>
    <p class="mb-12">
      Xác nhận thanh toán tiền đặt cọc cho đơn <strong class="mono">${escapeHtml(booking.bookingCode)}</strong>
      của khách <strong>${escapeHtml(guest?.fullName || '—')}</strong> (${escapeHtml(roomType?.name || '—')}).
    </p>
    <div class="kpi-card mb-16" style="background: var(--bg-subtle);">
      <div class="kpi-label">Số tiền đặt cọc cần thanh toán (BR-03)</div>
      <div class="kpi-value" style="font-size: 20px; color: var(--color-primary);">
        ${escapeHtml(formatCurrency(booking.depositAmount))}
      </div>
      <div class="kpi-meta">Hạn giữ chỗ: ${escapeHtml(formatDateTime(booking.holdExpiresAt))}</div>
    </div>
    <form id="form-confirm-deposit" novalidate>
      <div class="form-group">
        <label class="form-label" for="confirm-payment-type">
          Phương thức thanh toán <span class="required-mark">*</span>
        </label>
        <select class="form-select" id="confirm-payment-type" name="paymentType" data-field="paymentMethod">
          <option value="${PaymentType.BANK_TRANSFER}">${escapeHtml(PAYMENT_TYPE_META[PaymentType.BANK_TRANSFER].label)}</option>
          <option value="${PaymentType.CARD}">${escapeHtml(PAYMENT_TYPE_META[PaymentType.CARD].label)}</option>
          ${cashOption}
        </select>
        <div class="field-error" data-field-error="paymentMethod"></div>
      </div>
    </form>
  `;

  const footerHtml = `
    <button type="button" class="btn btn-outline" data-modal-cancel>Đóng</button>
    <button type="button" class="btn btn-success" id="btn-submit-confirm-deposit">Xác nhận thanh toán cọc</button>
  `;

  openModal({
    title: `Xác nhận cọc — ${booking.bookingCode}`,
    contentHtml,
    footerHtml,
    size: 'md',
    onMount: (modalEl, close) => {
      const errorEl = modalEl.querySelector('#modal-confirm-error');
      const selectEl = modalEl.querySelector('#confirm-payment-type');
      const cancelBtn = modalEl.querySelector('[data-modal-cancel]');
      const submitBtn = modalEl.querySelector('#btn-submit-confirm-deposit');

      cancelBtn?.addEventListener('click', close);
      submitBtn?.addEventListener('click', () => {
        clearErrorBanner(errorEl);
        clearFieldErrors(modalEl);
        const paymentType = selectEl?.value || PaymentType.BANK_TRANSFER;
        try {
          const result = ctx.commit((state) =>
            BookingService.confirmDeposit(state, booking.bookingId, paymentType, ctx.getNow())
          );
          close();
          showToast(
            `Đã xác nhận đặt cọc ${formatCurrency(result.payment.amount)} cho đơn ${result.booking.bookingCode} -> Đã xác nhận.`,
            'success',
            { title: 'Xác nhận cọc thành công' }
          );
        } catch (err) {
          applyDomainError(modalEl, errorEl, err);
        }
      });
    },
  });
}

export function openModifyBookingModal(booking, guest, ctx) {
  const state = ctx.getState();
  const roomTypes = state.roomTypes || [];

  const roomTypeOptions = roomTypes
    .map(
      (rt) =>
        `<option value="${escapeHtml(rt.roomTypeId)}" ${
          rt.roomTypeId === booking.roomTypeId ? 'selected' : ''
        }>${escapeHtml(rt.name)} (${escapeHtml(formatCurrency(rt.basePrice))}/đêm)</option>`
    )
    .join('');

  const contentHtml = `
    <div id="modal-modify-error" hidden></div>
    <p class="text-secondary mb-12">
      Đơn <strong class="mono">${escapeHtml(booking.bookingCode)}</strong> • Khách:
      <strong>${escapeHtml(guest?.fullName || '—')}</strong> •
      Lịch hiện tại: <strong class="mono">${escapeHtml(formatDate(booking.checkInDate))} → ${escapeHtml(
        formatDate(booking.checkOutDate)
      )}</strong>
    </p>
    <form id="form-modify-booking" novalidate>
      <div class="form-grid">
        <div class="form-group">
          <label class="form-label" for="modify-checkin">
            Ngày nhận phòng mới <span class="required-mark">*</span>
          </label>
          <input
            type="date"
            class="form-control"
            id="modify-checkin"
            name="checkInDate"
            data-field="checkInDate"
            value="${escapeHtml(booking.checkInDate)}"
          />
          <div class="field-error" data-field-error="checkInDate"></div>
        </div>
        <div class="form-group">
          <label class="form-label" for="modify-checkout">
            Ngày trả phòng mới <span class="required-mark">*</span>
          </label>
          <input
            type="date"
            class="form-control"
            id="modify-checkout"
            name="checkOutDate"
            data-field="checkOutDate"
            value="${escapeHtml(booking.checkOutDate)}"
          />
          <div class="field-error" data-field-error="checkOutDate"></div>
        </div>
        <div class="form-group">
          <label class="form-label" for="modify-room-type">
            Hạng phòng <span class="required-mark">*</span>
          </label>
          <select
            class="form-select"
            id="modify-room-type"
            name="roomTypeId"
            data-field="roomTypeId"
          >
            ${roomTypeOptions}
          </select>
          <div class="field-error" data-field-error="roomTypeId"></div>
        </div>
        <div class="form-group">
          <label class="form-label" for="modify-room-qty">
            Số lượng phòng <span class="required-mark">*</span>
          </label>
          <input
            type="number"
            min="1"
            step="1"
            class="form-control"
            id="modify-room-qty"
            name="roomQuantity"
            data-field="roomQuantity"
            value="${escapeHtml(booking.roomQuantity)}"
          />
          <div class="field-error" data-field-error="roomQuantity"></div>
        </div>
      </div>
      <div class="field-error mb-12" data-field-error="dateRange"></div>
    </form>
    <div id="modify-live-preview" class="kpi-card mt-12" style="background: var(--bg-subtle);"></div>
  `;

  const footerHtml = `
    <button type="button" class="btn btn-outline" data-modal-cancel>Hủy bỏ</button>
    <button type="button" class="btn btn-primary" id="btn-submit-modify-booking">Lưu thay đổi</button>
  `;

  openModal({
    title: `Sửa ngày / Hạng phòng — ${booking.bookingCode}`,
    contentHtml,
    footerHtml,
    size: 'lg',
    onMount: (modalEl, close) => {
      const errorEl = modalEl.querySelector('#modal-modify-error');
      const checkInEl = modalEl.querySelector('#modify-checkin');
      const checkOutEl = modalEl.querySelector('#modify-checkout');
      const roomTypeEl = modalEl.querySelector('#modify-room-type');
      const roomQtyEl = modalEl.querySelector('#modify-room-qty');
      const previewEl = modalEl.querySelector('#modify-live-preview');
      const cancelBtn = modalEl.querySelector('[data-modal-cancel]');
      const submitBtn = modalEl.querySelector('#btn-submit-modify-booking');

      function updatePreview() {
        const currentState = ctx.getState();
        const start = checkInEl?.value || '';
        const end = checkOutEl?.value || '';
        const rtId = roomTypeEl?.value || booking.roomTypeId;
        const qty = Number(roomQtyEl?.value || 1);

        if (!start || !end || start >= end || !Number.isInteger(qty) || qty < 1) {
          previewEl.innerHTML =
            '<div class="kpi-meta">Nhập khoảng ngày hợp lệ (ngày trả > ngày nhận) để xem tồn kho & giá dự kiến.</div>';
          return;
        }

        try {
          const range = new DateRange(start, end);
          const avail = BookingService.getAvailableCount(currentState, rtId, range, {
            excludeBookingId: booking.bookingId,
          });
          const rt = (currentState.roomTypes || []).find((r) => r.roomTypeId === rtId);
          const rp = (currentState.ratePlans || []).find(
            (p) => p.ratePlanId === booking.ratePlanId
          );
          const promo = booking.promoId
            ? (currentState.promotions || []).find((p) => p.promoId === booking.promoId)
            : null;
          const pricing = createPricingEngineFromState(currentState);
          const quote = pricing.calculateBookingQuote({
            roomType: rt,
            range,
            ratePlan: rp,
            roomQuantity: qty,
            promoCode: promo ? promo.code : null,
            bookingDate: extractIsoDate(booking.createdAt),
          });
          const enough = avail >= qty;
          previewEl.innerHTML = `
            <div class="flex-between" style="flex-wrap: wrap; gap: 12px;">
              <div>
                <div class="kpi-label">Tồn kho khả dụng (đã loại trừ chính đơn này)</div>
                <div style="font-weight: 600; color: ${enough ? 'var(--color-success-text)' : 'var(--color-danger-text)'};">
                  Còn ${avail} phòng ${escapeHtml(rt?.name || '')} cho ${range.getNights()} đêm
                  ${enough ? '— Đủ phòng' : `— Không đủ (cần ${qty})`}
                </div>
              </div>
              <div class="text-right">
                <div class="kpi-label">Tổng tiền mới / Cọc mới</div>
                <div>
                  <strong>${escapeHtml(formatCurrency(quote.finalTotal))}</strong>
                  <span class="text-muted"> • Cọc: ${escapeHtml(formatCurrency(quote.depositAmount))}</span>
                </div>
              </div>
            </div>
          `;
        } catch (err) {
          previewEl.innerHTML = `<div class="kpi-meta">${escapeHtml(err.message)}</div>`;
        }
      }

      [checkInEl, checkOutEl, roomTypeEl, roomQtyEl].forEach((el) => {
        el?.addEventListener('change', updatePreview);
        el?.addEventListener('input', updatePreview);
      });
      updatePreview();

      cancelBtn?.addEventListener('click', close);

      submitBtn?.addEventListener('click', () => {
        clearErrorBanner(errorEl);
        clearFieldErrors(modalEl);

        const startDate = checkInEl?.value || '';
        const endDate = checkOutEl?.value || '';
        const roomTypeId = roomTypeEl?.value || '';
        const roomQuantity = Number(roomQtyEl?.value || 0);

        let hasClientError = false;
        if (!startDate) {
          setFieldError('checkInDate', 'Vui lòng chọn ngày nhận phòng.', modalEl);
          hasClientError = true;
        }
        if (!endDate) {
          setFieldError('checkOutDate', 'Vui lòng chọn ngày trả phòng.', modalEl);
          hasClientError = true;
        }
        if (startDate && endDate && startDate >= endDate) {
          setFieldError(
            'checkOutDate',
            'Ngày trả phòng phải lớn hơn ngày nhận phòng (khoảng nửa mở [a, b)).',
            modalEl
          );
          hasClientError = true;
        }
        if (!Number.isInteger(roomQuantity) || roomQuantity < 1) {
          setFieldError('roomQuantity', 'Số lượng phòng phải là số nguyên >= 1.', modalEl);
          hasClientError = true;
        }

        if (hasClientError) {
          renderErrorBanner(
            errorEl,
            'Vui lòng kiểm tra lại các trường thông tin được đánh dấu đỏ bên dưới.'
          );
          return;
        }

        try {
          const res = ctx.commit((s) =>
            BookingService.modifyBooking(
              s,
              booking.bookingId,
              { startDate, endDate },
              roomTypeId,
              { roomQuantity, now: ctx.getNow() }
            )
          );
          close();
          showToast(
            `Đã cập nhật đơn ${res.booking.bookingCode}: ${formatDate(res.booking.checkInDate)} → ${formatDate(
              res.booking.checkOutDate
            )}, tổng mới ${formatCurrency(res.newTotal)}.`,
            'success',
            { title: 'Cập nhật đặt phòng' }
          );
        } catch (err) {
          applyDomainError(modalEl, errorEl, err);
          if (err?.field === 'dateRange') {
            setFieldError('checkInDate', err.message, modalEl);
            setFieldError('checkOutDate', err.message, modalEl);
            setFieldError('roomTypeId', err.message, modalEl);
          }
        }
      });
    },
  });
}

export function openCancelBookingModal(booking, guest, roomType, ratePlan, ctx) {
  const state = ctx.getState();
  const cancelDateStr = ctx.getNowDate();
  let feePreview;

  if (booking.status === BookingStatus.TAM_GIU) {
    feePreview = {
      daysNotice: DateRange.diffDays(cancelDateStr, booking.checkInDate),
      feeRate: 0,
      cancellationFee: 0,
      refundAmount: 0,
      policyLabel: 'Đơn Tạm giữ chưa thanh toán cọc (Phí hủy 0 VNĐ)',
    };
  } else {
    const pricing = createPricingEngineFromState(state);
    feePreview = pricing.calculateCancellationFee(
      booking.depositAmount,
      ratePlan,
      booking.checkInDate,
      cancelDateStr
    );
  }

  const paidDeposit =
    booking.status === BookingStatus.TAM_GIU ? 0 : booking.depositAmount;

  const contentHtml = `
    <div id="modal-cancel-error" hidden></div>
    <p class="mb-12">
      Bạn có chắc chắn muốn hủy đơn <strong class="mono">${escapeHtml(booking.bookingCode)}</strong>
      của khách <strong>${escapeHtml(guest?.fullName || '—')}</strong> (${escapeHtml(roomType?.name || '—')})?
    </p>
    <div class="table-wrapper mb-12">
      <table class="data-table">
        <tbody>
          <tr>
            <td>Ngày nhận phòng (Check-in)</td>
            <td class="num mono"><strong>${escapeHtml(formatDate(booking.checkInDate))}</strong></td>
          </tr>
          <tr>
            <td>Ngày hủy hiện tại</td>
            <td class="num mono">${escapeHtml(formatDate(cancelDateStr))}</td>
          </tr>
          <tr>
            <td>Số ngày báo trước (D)</td>
            <td class="num"><strong>${escapeHtml(feePreview.daysNotice)} ngày</strong></td>
          </tr>
          <tr>
            <td>Bậc chính sách hủy (BR-04)</td>
            <td class="num"><strong>${escapeHtml(feePreview.policyLabel)}</strong></td>
          </tr>
          <tr>
            <td>Tiền cọc đã thu</td>
            <td class="num">${escapeHtml(formatCurrency(paidDeposit))}</td>
          </tr>
          <tr>
            <td>Phí hủy bị trừ (${Math.round(feePreview.feeRate * 100)}% cọc)</td>
            <td class="num" style="color: var(--color-danger-text);">
              <strong>${escapeHtml(formatCurrency(feePreview.cancellationFee))}</strong>
            </td>
          </tr>
          <tr>
            <td>Số tiền hoàn lại cho khách</td>
            <td class="num" style="color: var(--color-success-text);">
              <strong>${escapeHtml(formatCurrency(feePreview.refundAmount))}</strong>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="form-hint">
      Quy tắc BR-04: Báo trước &ge; 7 ngày hoàn 100% cọc; 3–6 ngày mất 50% cọc / hoàn 50%; &lt; 3 ngày mất 100% cọc.
    </p>
  `;

  const footerHtml = `
    <button type="button" class="btn btn-outline" data-modal-cancel>Giữ lại đơn</button>
    <button type="button" class="btn btn-danger" id="btn-submit-cancel-booking">Xác nhận hủy đơn</button>
  `;

  openModal({
    title: `Hủy đặt phòng (BR-04) — ${booking.bookingCode}`,
    contentHtml,
    footerHtml,
    size: 'md',
    onMount: (modalEl, close) => {
      const errorEl = modalEl.querySelector('#modal-cancel-error');
      const cancelBtn = modalEl.querySelector('[data-modal-cancel]');
      const submitBtn = modalEl.querySelector('#btn-submit-cancel-booking');

      cancelBtn?.addEventListener('click', close);
      submitBtn?.addEventListener('click', () => {
        clearErrorBanner(errorEl);
        try {
          const res = ctx.commit((s) =>
            BookingService.cancelBooking(s, booking.bookingId, ctx.getNow())
          );
          close();
          showToast(
            `Đã hủy đơn ${res.booking.bookingCode}. Phí hủy: ${formatCurrency(
              res.cancellationFee
            )}, Hoàn cọc: ${formatCurrency(res.refundAmount)}.`,
            'warning',
            { title: 'Đã hủy đặt phòng' }
          );
        } catch (err) {
          applyDomainError(modalEl, errorEl, err);
        }
      });
    },
  });
}
