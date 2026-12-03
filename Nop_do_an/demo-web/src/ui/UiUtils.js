/**
 * UiUtils.js — Tiện ích giao diện dùng chung cho Web Demo (TASK-41).
 * Bao gồm:
 * - Định dạng tiền VNĐ (formatCurrency), ngày DD/MM/YYYY (formatDate, formatDateTime)
 * - Chống XSS (escapeHtml)
 * - Thông báo nổi (showToast)
 * - Error Banner (.error-banner) & Inline Validation (.field-error) giữ nguyên dữ liệu nhập
 * - Modal helper & Metadata trạng thái chuẩn khớp SeedData / UML
 */

import {
  BookingStatus,
  PaymentType,
  RoomStatus,
  SourceChannel,
} from '../domain/SeedData.js';

export const ROOM_STATUS_META = Object.freeze({
  [RoomStatus.TRONG_SACH]: {
    code: RoomStatus.TRONG_SACH,
    label: 'Trống sạch',
    color: '#10B981',
    badgeClass: 'badge-trong-sach',
    dotClass: 'status-dot--trong-sach',
  },
  [RoomStatus.CO_KHACH]: {
    code: RoomStatus.CO_KHACH,
    label: 'Có khách',
    color: '#3B82F6',
    badgeClass: 'badge-co-khach',
    dotClass: 'status-dot--co-khach',
  },
  [RoomStatus.TRONG_BAN]: {
    code: RoomStatus.TRONG_BAN,
    label: 'Trống bẩn',
    color: '#F59E0B',
    badgeClass: 'badge-trong-ban',
    dotClass: 'status-dot--trong-ban',
  },
  [RoomStatus.DANG_DON]: {
    code: RoomStatus.DANG_DON,
    label: 'Đang dọn',
    color: '#8B5CF6',
    badgeClass: 'badge-dang-don',
    dotClass: 'status-dot--dang-don',
  },
  [RoomStatus.BAO_TRI]: {
    code: RoomStatus.BAO_TRI,
    label: 'Bảo trì',
    color: '#EF4444',
    badgeClass: 'badge-bao-tri',
    dotClass: 'status-dot--bao-tri',
  },
});

export const BOOKING_STATUS_META = Object.freeze({
  [BookingStatus.TAM_GIU]: {
    code: BookingStatus.TAM_GIU,
    label: 'Tạm giữ (15p)',
    badgeClass: 'badge-tam-giu',
  },
  [BookingStatus.DA_XAC_NHAN]: {
    code: BookingStatus.DA_XAC_NHAN,
    label: 'Đã xác nhận',
    badgeClass: 'badge-da-xac-nhan',
  },
  [BookingStatus.DA_NHAN_PHONG]: {
    code: BookingStatus.DA_NHAN_PHONG,
    label: 'Đã nhận phòng',
    badgeClass: 'badge-da-nhan-phong',
  },
  [BookingStatus.DA_TRA_PHONG]: {
    code: BookingStatus.DA_TRA_PHONG,
    label: 'Đã trả phòng',
    badgeClass: 'badge-da-tra-phong',
  },
  [BookingStatus.DA_HUY]: {
    code: BookingStatus.DA_HUY,
    label: 'Đã hủy',
    badgeClass: 'badge-da-huy',
  },
  [BookingStatus.KHONG_DEN]: {
    code: BookingStatus.KHONG_DEN,
    label: 'Không đến (No-show)',
    badgeClass: 'badge-khong-den',
  },
});

export const PAYMENT_TYPE_META = Object.freeze({
  [PaymentType.CARD]: { code: PaymentType.CARD, label: 'Thanh toán thẻ' },
  [PaymentType.BANK_TRANSFER]: { code: PaymentType.BANK_TRANSFER, label: 'Chuyển khoản' },
  [PaymentType.CASH]: { code: PaymentType.CASH, label: 'Tiền mặt' },
});

export const SOURCE_CHANNEL_META = Object.freeze({
  [SourceChannel.WEBSITE]: { code: SourceChannel.WEBSITE, label: 'Website trực tiếp' },
  [SourceChannel.RECEPTION]: { code: SourceChannel.RECEPTION, label: 'Quầy lễ tân' },
  [SourceChannel.OTA_BOOKING_COM]: { code: SourceChannel.OTA_BOOKING_COM, label: 'OTA Booking.com' },
  [SourceChannel.OTA_AGODA]: { code: SourceChannel.OTA_AGODA, label: 'OTA Agoda' },
});

/**
 * Chống XSS khi nội suy dữ liệu vào HTML template.
 * @param {unknown} value
 * @returns {string}
 */
export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Định dạng tiền VNĐ theo chuẩn dấu chấm phân cách hàng nghìn (VD: 1.200.000 VNĐ).
 * @param {number | string | null | undefined} amount
 * @param {{ suffix?: string, fallback?: string }} [options]
 * @returns {string}
 */
export function formatCurrency(amount, options = {}) {
  const { suffix = 'VNĐ', fallback = '0 VNĐ' } = options;
  if (amount === null || amount === undefined || amount === '') {
    return fallback;
  }
  const num = Number(amount);
  if (!Number.isFinite(num)) {
    return fallback;
  }
  const rounded = Math.round(num);
  const sign = rounded < 0 ? '-' : '';
  const grouped = String(Math.abs(rounded)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return suffix ? `${sign}${grouped} ${suffix}` : `${sign}${grouped}`;
}

function extractDateTimeComponents(input) {
  if (input === null || input === undefined || input === '') {
    return null;
  }

  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) return null;
    return {
      year: String(input.getFullYear()),
      month: String(input.getMonth() + 1).padStart(2, '0'),
      day: String(input.getDate()).padStart(2, '0'),
      hour: String(input.getHours()).padStart(2, '0'),
      minute: String(input.getMinutes()).padStart(2, '0'),
      second: String(input.getSeconds()).padStart(2, '0'),
    };
  }

  const str = String(input).trim();
  const match =
    /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(str);
  if (match) {
    return {
      year: match[1],
      month: match[2],
      day: match[3],
      hour: match[4] ?? '00',
      minute: match[5] ?? '00',
      second: match[6] ?? '00',
    };
  }

  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return null;
  return {
    year: String(parsed.getFullYear()),
    month: String(parsed.getMonth() + 1).padStart(2, '0'),
    day: String(parsed.getDate()).padStart(2, '0'),
    hour: String(parsed.getHours()).padStart(2, '0'),
    minute: String(parsed.getMinutes()).padStart(2, '0'),
    second: String(parsed.getSeconds()).padStart(2, '0'),
  };
}

/**
 * Định dạng ngày theo chuẩn DD/MM/YYYY.
 * @param {string | Date | null | undefined} dateInput
 * @returns {string}
 */
export function formatDate(dateInput) {
  const parts = extractDateTimeComponents(dateInput);
  if (!parts) return '—';
  return `${parts.day}/${parts.month}/${parts.year}`;
}

/**
 * Định dạng ngày giờ theo chuẩn DD/MM/YYYY HH:mm(:ss).
 * @param {string | Date | null | undefined} dateTimeInput
 * @param {{ includeSeconds?: boolean }} [options]
 * @returns {string}
 */
export function formatDateTime(dateTimeInput, { includeSeconds = false } = {}) {
  const parts = extractDateTimeComponents(dateTimeInput);
  if (!parts) return '—';
  const time = includeSeconds
    ? `${parts.hour}:${parts.minute}:${parts.second}`
    : `${parts.hour}:${parts.minute}`;
  return `${parts.day}/${parts.month}/${parts.year} ${time}`;
}

/**
 * Trích xuất giờ phút HH:mm từ chuỗi DateTime hoặc Date.
 * @param {string | Date | null | undefined} dateTimeInput
 * @returns {string}
 */
export function formatTime(dateTimeInput) {
  const parts = extractDateTimeComponents(dateTimeInput);
  if (!parts) return '—';
  return `${parts.hour}:${parts.minute}`;
}

function resolveElement(target, root = null) {
  if (!target) return null;
  if (typeof Element !== 'undefined' && target instanceof Element) {
    return target;
  }
  if (typeof target === 'string') {
    const scope = root || (typeof document !== 'undefined' ? document : null);
    if (!scope) return null;
    if (target.startsWith('#') || target.startsWith('.') || target.startsWith('[')) {
      return scope.querySelector(target);
    }
    return (
      scope.querySelector(`#${CSS.escape(target)}`) ||
      scope.querySelector(`[name="${CSS.escape(target)}"]`) ||
      scope.querySelector(`[data-field="${CSS.escape(target)}"]`)
    );
  }
  return null;
}

/**
 * Hiển thị thông báo nổi Toast góc phải dưới.
 * @param {string} message
 * @param {'info' | 'success' | 'warning' | 'error'} [type='info']
 * @param {{ title?: string, duration?: number }} [options]
 */
export function showToast(message, type = 'info', options = {}) {
  if (typeof document === 'undefined') return null;

  const { title = '', duration = 4200 } = options;
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    container.setAttribute('aria-live', 'polite');
    document.body.appendChild(container);
  }

  const defaultTitles = {
    success: 'Thành công',
    error: 'Lỗi thao tác',
    warning: 'Cảnh báo',
    info: 'Thông báo',
  };
  const resolvedTitle = title || defaultTitles[type] || defaultTitles.info;

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
  toast.innerHTML = `
    <div class="toast-content">
      <div class="toast-title">${escapeHtml(resolvedTitle)}</div>
      <div class="toast-message">${escapeHtml(message)}</div>
    </div>
    <button type="button" class="toast-close" aria-label="Đóng thông báo">&times;</button>
  `;

  const removeToast = () => {
    if (toast.parentNode) {
      toast.parentNode.removeChild(toast);
    }
  };

  const closeBtn = toast.querySelector('.toast-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', removeToast);
  }

  container.appendChild(toast);

  if (duration > 0) {
    setTimeout(removeToast, duration);
  }

  return toast;
}

/**
 * Xóa Error Banner khỏi container chỉ định mà không tác động tới dữ liệu form.
 * @param {Element | string | null} containerOrSelector
 */
export function clearErrorBanner(containerOrSelector) {
  const el = resolveElement(containerOrSelector);
  if (!el) return;
  el.innerHTML = '';
  el.hidden = true;
}

/**
 * Hiển thị Error Banner nghiệp vụ trong vùng chứa chuyên biệt, giữ nguyên dữ liệu nhập trên form.
 * @param {Element | string | null} containerOrSelector
 * @param {Error | string | { code?: string, title?: string, message: string, details?: Object } | null} errorOrMessage
 * @param {{ title?: string, dismissible?: boolean, variant?: 'error' | 'warning' | 'info' | 'success' }} [options]
 */
export function renderErrorBanner(containerOrSelector, errorOrMessage, options = {}) {
  const el = resolveElement(containerOrSelector);
  if (!el) return null;

  if (!errorOrMessage) {
    clearErrorBanner(el);
    return null;
  }

  const {
    title = 'Không thể thực hiện thao tác',
    dismissible = true,
    variant = 'error',
  } = options;

  let code = '';
  let message = '';
  let details = null;
  let customTitle = title;

  if (typeof errorOrMessage === 'string') {
    message = errorOrMessage;
  } else if (typeof errorOrMessage === 'object') {
    code = errorOrMessage.code ? String(errorOrMessage.code) : '';
    message = errorOrMessage.message
      ? String(errorOrMessage.message)
      : 'Đã xảy ra lỗi không xác định.';
    details = errorOrMessage.details || null;
    if (errorOrMessage.title) {
      customTitle = String(errorOrMessage.title);
    }
  }

  const detailItems = [];
  if (details && Array.isArray(details.invalidGuests)) {
    for (const entry of details.invalidGuests) {
      for (const errItem of entry.errors || []) {
        detailItems.push(errItem.message);
      }
    }
  }

  const bannerClassMap = {
    error: 'error-banner',
    warning: 'warning-banner',
    info: 'info-banner',
    success: 'success-banner',
  };
  const bannerClass = bannerClassMap[variant] || 'error-banner';

  el.hidden = false;
  el.innerHTML = `
    <div class="${bannerClass}" role="alert">
      <div class="error-banner-body">
        <span class="error-banner-icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
        </span>
        <div class="error-banner-content">
          <div class="error-banner-header">
            <span class="error-banner-title">${escapeHtml(customTitle)}</span>
            ${code ? `<span class="error-banner-code">${escapeHtml(code)}</span>` : ''}
          </div>
          <p class="error-banner-message">${escapeHtml(message)}</p>
          ${
            detailItems.length > 0
              ? `<ul class="error-banner-details">${detailItems
                  .map((item) => `<li>${escapeHtml(item)}</li>`)
                  .join('')}</ul>`
              : ''
          }
        </div>
      </div>
      ${
        dismissible
          ? '<button type="button" class="error-banner-close" aria-label="Đóng thông báo lỗi">&times;</button>'
          : ''
      }
    </div>
  `;

  if (dismissible) {
    const closeBtn = el.querySelector('.error-banner-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => clearErrorBanner(el));
    }
  }

  return el;
}

/**
 * Đánh dấu lỗi Inline Validation cho một trường nhập liệu và giữ nguyên giá trị đang nhập.
 * @param {Element | string} fieldElementOrId
 * @param {string} message
 * @param {Element | Document | null} [root=null]
 */
export function setFieldError(fieldElementOrId, message, root = null) {
  if (typeof document === 'undefined' && !root) return null;
  const scope = root || document;

  let fieldEl = null;
  let fieldKey = '';

  if (typeof Element !== 'undefined' && fieldElementOrId instanceof Element) {
    fieldEl = fieldElementOrId;
    fieldKey =
      fieldEl.getAttribute('data-field') ||
      fieldEl.getAttribute('name') ||
      fieldEl.id ||
      '';
  } else if (typeof fieldElementOrId === 'string') {
    fieldKey = fieldElementOrId.trim();
    const shortKey = fieldKey.includes('.') ? fieldKey.split('.').pop() : fieldKey;
    const candidates = [fieldKey, shortKey].filter(Boolean);

    for (const key of candidates) {
      fieldEl =
        scope.querySelector(`[data-field="${CSS.escape(key)}"]`) ||
        scope.querySelector(`#${CSS.escape(key)}`) ||
        scope.querySelector(`[name="${CSS.escape(key)}"]`);
      if (fieldEl) break;
    }
  }

  if (fieldEl) {
    fieldEl.classList.add('is-invalid');
    fieldEl.setAttribute('aria-invalid', 'true');
  }

  let errorEl = null;
  if (fieldKey) {
    const shortKey = fieldKey.includes('.') ? fieldKey.split('.').pop() : fieldKey;
    errorEl =
      scope.querySelector(`[data-field-error="${CSS.escape(fieldKey)}"]`) ||
      scope.querySelector(`[data-field-error="${CSS.escape(shortKey)}"]`);
  }

  if (!errorEl && fieldEl) {
    const group = fieldEl.closest('.form-group') || fieldEl.parentElement;
    if (group) {
      errorEl = group.querySelector('.field-error');
      if (!errorEl) {
        errorEl = document.createElement('div');
        errorEl.className = 'field-error';
        if (fieldKey) {
          errorEl.setAttribute('data-field-error', fieldKey);
        }
        group.appendChild(errorEl);
      }
    }
  }

  if (errorEl) {
    errorEl.textContent = String(message || '');
    errorEl.classList.add('is-visible');
    errorEl.hidden = false;
  }

  return errorEl;
}

/**
 * Xóa toàn bộ trạng thái lỗi Inline Validation (.is-invalid và .field-error) trong form/container.
 * Không làm thay đổi giá trị người dùng đã nhập trong các ô input/select.
 * @param {Element | Document | null} [root=null]
 */
export function clearFieldErrors(root = null) {
  if (typeof document === 'undefined' && !root) return;
  const scope = root || document;

  scope.querySelectorAll('.is-invalid, [aria-invalid="true"]').forEach((el) => {
    el.classList.remove('is-invalid');
    el.removeAttribute('aria-invalid');
  });

  scope.querySelectorAll('.field-error').forEach((el) => {
    el.textContent = '';
    el.classList.remove('is-visible');
  });
}

/**
 * Áp dụng DomainError hoặc lỗi có fieldErrors lên Error Banner và Inline Field Validation.
 * Bảo toàn 100% dữ liệu đang nhập trên form.
 * @param {Element | Document} root
 * @param {Element | string | null} bannerContainer
 * @param {Error | Object} err
 */
export function applyDomainError(root, bannerContainer, err) {
  clearFieldErrors(root);
  renderErrorBanner(bannerContainer, err);

  if (err && err.field) {
    setFieldError(err.field, err.message, root);
  }
  if (err && err.fieldErrors && typeof err.fieldErrors === 'object') {
    for (const [fieldName, fieldMsg] of Object.entries(err.fieldErrors)) {
      setFieldError(fieldName, fieldMsg, root);
    }
  }
}

/**
 * Tạo HTML badge chuẩn theo metadata hoặc class tùy chọn.
 * @param {string | { label: string, badgeClass: string }} metaOrLabel
 * @param {string} [overrideClass]
 * @returns {string}
 */
export function renderBadge(metaOrLabel, overrideClass = '') {
  if (metaOrLabel && typeof metaOrLabel === 'object') {
    const cls = overrideClass || metaOrLabel.badgeClass || 'badge-neutral';
    return `<span class="badge ${escapeHtml(cls)}">${escapeHtml(metaOrLabel.label)}</span>`;
  }
  const cls = overrideClass || 'badge-neutral';
  return `<span class="badge ${escapeHtml(cls)}">${escapeHtml(metaOrLabel)}</span>`;
}

/**
 * Mở hộp thoại Modal dùng chung qua #modal-root.
 * @param {{ title: string, contentHtml: string, footerHtml?: string, size?: 'md' | 'lg' | 'xl', closeOnBackdrop?: boolean, onMount?: (modalEl: HTMLElement, close: () => void) => void }} options
 */
export function openModal({
  title,
  contentHtml,
  footerHtml = '',
  size = 'md',
  closeOnBackdrop = true,
  onMount = null,
}) {
  if (typeof document === 'undefined') return null;

  let modalRoot = document.getElementById('modal-root');
  if (!modalRoot) {
    modalRoot = document.createElement('div');
    modalRoot.id = 'modal-root';
    document.body.appendChild(modalRoot);
  }

  const sizeClass = size === 'lg' ? 'modal-lg' : size === 'xl' ? 'modal-xl' : '';

  modalRoot.innerHTML = `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="pms-modal-title">
      <div class="modal ${sizeClass}">
        <div class="modal-header">
          <h3 class="modal-title" id="pms-modal-title">${escapeHtml(title)}</h3>
          <button type="button" class="modal-close" aria-label="Đóng hộp thoại">&times;</button>
        </div>
        <div class="modal-body">${contentHtml}</div>
        ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
      </div>
    </div>
  `;

  const backdrop = modalRoot.querySelector('.modal-backdrop');
  const closeBtn = modalRoot.querySelector('.modal-close');

  const handleKeyDown = (ev) => {
    if (ev.key === 'Escape') {
      closeModal();
    }
  };

  const cleanup = () => {
    document.removeEventListener('keydown', handleKeyDown);
  };
  modalRoot._cleanup = cleanup;

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }
  if (closeOnBackdrop && backdrop) {
    backdrop.addEventListener('click', (ev) => {
      if (ev.target === backdrop) {
        closeModal();
      }
    });
  }
  document.addEventListener('keydown', handleKeyDown);

  const modalEl = modalRoot.querySelector('.modal');
  if (typeof onMount === 'function' && modalEl) {
    onMount(modalEl, closeModal);
  }

  return modalEl;
}

/**
 * Đóng Modal đang mở.
 */
export function closeModal() {
  if (typeof document === 'undefined') return;
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;
  if (typeof modalRoot._cleanup === 'function') {
    modalRoot._cleanup();
    modalRoot._cleanup = null;
  }
  modalRoot.innerHTML = '';
}

/**
 * Bộ render stub sạch cho khung 8 màn hình khi màn hình chi tiết chưa cài đặt.
 * Hiển thị số liệu thực từ LocalStore để kiểm chứng shell, CSS và điều hướng.
 */
export function renderScreenStub(container, ctx, meta) {
  const state = ctx.getState();
  const rooms = state.rooms || [];
  const bookings = state.bookings || [];
  const stays = state.stays || [];
  const activeStays = stays.filter((s) => !s.checkOutTime);
  const cleanRooms = rooms.filter((r) => r.status === RoomStatus.TRONG_SACH).length;
  const occupiedRooms = rooms.filter((r) => r.status === RoomStatus.CO_KHACH).length;

  const statusChips = Object.values(ROOM_STATUS_META)
    .map((m) => {
      const count = rooms.filter((r) => r.status === m.code).length;
      return `<span class="badge ${m.badgeClass}">${escapeHtml(m.label)}: ${count}</span>`;
    })
    .join('');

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
        <div class="kpi-label">Quỹ phòng vật lý</div>
        <div class="kpi-value">${rooms.length} phòng</div>
        <div class="kpi-meta">${cleanRooms} trống sạch • ${occupiedRooms} đang có khách</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Đơn đặt phòng (Booking)</div>
        <div class="kpi-value">${bookings.length} đơn</div>
        <div class="kpi-meta">${(state.roomTypes || []).length} hạng phòng chuẩn</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Lượt lưu trú (Stay)</div>
        <div class="kpi-value">${activeStays.length} đang ở</div>
        <div class="kpi-meta">${stays.length} tổng lượt lưu trú trong kho dữ liệu</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Thời gian kiểm thử mô phỏng</div>
        <div class="kpi-value" style="font-size: 18px;">${escapeHtml(formatDateTime(ctx.getNow()))}</div>
        <div class="kpi-meta">Lưu trữ: ${escapeHtml(ctx.localStore.getStorageMode())}</div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Khung Màn hình #${escapeHtml(meta.numberLabel)} — Sẵn sàng tích hợp nghiệp vụ</h3>
          <p class="card-subtitle">Module <code>src/ui/screens/${escapeHtml(meta.moduleName)}</code> đã được nạp qua Shell Router.</p>
        </div>
        <div class="rule-pills">
          ${(meta.useCases || [])
            .map((uc) => `<span class="badge badge-primary">${escapeHtml(uc)}</span>`)
            .join('')}
          ${(meta.rules || [])
            .map((br) => `<span class="badge badge-neutral">${escapeHtml(br)}</span>`)
            .join('')}
        </div>
      </div>
      <div class="card-body">
        <p class="text-secondary mb-12">${escapeHtml(meta.description)}</p>
        <div class="flex-gap-8 mb-16">
          ${statusChips}
        </div>
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Hạng phòng</th>
                <th>Mã</th>
                <th class="num">Sức chứa</th>
                <th class="num">Diện tích</th>
                <th class="num">Giá cơ bản / đêm</th>
                <th class="num">Số phòng hoạt động</th>
              </tr>
            </thead>
            <tbody>
              ${(state.roomTypes || [])
                .map(
                  (rt) => `
                  <tr>
                    <td><strong>${escapeHtml(rt.name)}</strong></td>
                    <td><span class="mono">${escapeHtml(rt.code)}</span></td>
                    <td class="num">${escapeHtml(rt.maxOccupancy)} khách</td>
                    <td class="num">${escapeHtml(rt.area)} m²</td>
                    <td class="num"><strong>${escapeHtml(formatCurrency(rt.basePrice))}</strong></td>
                    <td class="num">${escapeHtml(rt.totalActiveRooms)} phòng</td>
                  </tr>
                `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}
