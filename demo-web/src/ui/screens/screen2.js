/**
 * screen2.js — Màn hình 2: Quản lý Danh sách Booking (Sửa / Hủy / No-show) (TASK-43).
 * Phụ trách: Đặng Phú Thành — Cụm 1 (UC-02, BR-03, BR-04, BR-05, SMD-02).
 */

import { BookingService } from '../../domain/BookingService.js';
import { DateRange } from '../../domain/DateRange.js';
import {
  addMinutes,
  compareDateTimes,
  createPricingEngineFromState,
  extractIsoDate,
} from '../../domain/DomainUtils.js';
import {
  BookingStatus,
  PaymentType,
  SourceChannel,
} from '../../domain/SeedData.js';
import {
  BOOKING_STATUS_META,
  PAYMENT_TYPE_META,
  SOURCE_CHANNEL_META,
  applyDomainError,
  clearErrorBanner,
  clearFieldErrors,
  escapeHtml,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatTime,
  openModal,
  renderBadge,
  renderErrorBanner,
  setFieldError,
  showToast,
} from '../UiUtils.js';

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

function getHoldCountdownInfo(booking, nowStr) {
  if (booking.status !== BookingStatus.TAM_GIU) return null;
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

function renderChannelBadge(sourceChannel) {
  const label = SOURCE_CHANNEL_META[sourceChannel]?.label || sourceChannel || '—';
  let cls = 'badge-neutral';
  if (sourceChannel === SourceChannel.WEBSITE) cls = 'badge-primary';
  else if (String(sourceChannel || '').startsWith('OTA')) cls = 'badge-warning';
  return `<span class="badge ${cls}">${escapeHtml(label)}</span>`;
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

function openConfirmDepositModal(booking, guest, roomType, ctx) {
  const contentHtml = `
    <div id="modal-confirm-error" hidden></div>
    <p class="mb-12">
      Xác nhận đã nhận tiền đặt cọc cho đơn <strong class="mono">${escapeHtml(booking.bookingCode)}</strong>
      của khách <strong>${escapeHtml(guest?.fullName || '—')}</strong> (${escapeHtml(roomType?.name || '—')}).
    </p>
    <div class="kpi-card mb-16" style="background: var(--bg-subtle);">
      <div class="kpi-label">Số tiền đặt cọc cần thu (BR-03)</div>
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
          <option value="${PaymentType.CASH}">${escapeHtml(PAYMENT_TYPE_META[PaymentType.CASH].label)}</option>
        </select>
        <div class="field-error" data-field-error="paymentMethod"></div>
      </div>
    </form>
  `;

  const footerHtml = `
    <button type="button" class="btn btn-outline" data-modal-cancel>Đóng</button>
    <button type="button" class="btn btn-success" id="btn-submit-confirm-deposit">Xác nhận đã thu cọc</button>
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

function openModifyBookingModal(booking, guest, ctx) {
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
                  Còn ${avail} phòng ${escapeHtml(rt?.name || '')} cho ${range.nights()} đêm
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

function openCancelBookingModal(booking, guest, roomType, ratePlan, ctx) {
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
        <div class="form-grid" style="align-items: end;">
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
          <div class="form-group">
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
          <table class="data-table">
            <thead>
              <tr>
                <th>Mã Booking / Kênh</th>
                <th>Khách hàng</th>
                <th>Hạng phòng</th>
                <th>DateRange</th>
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
