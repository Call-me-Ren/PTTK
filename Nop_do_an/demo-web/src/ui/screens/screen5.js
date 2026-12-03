import { FolioService } from '../../domain/FolioService.js';

export const meta = {
  id: 'screen-5',
  numberLabel: '05',
  moduleName: 'screen5.js',
  navTitle: 'Ghi Dịch vụ Phát sinh (Folio)',
  subtitle: 'Chọn lượt lưu trú đang ở (Stay) và thêm chi phí từ danh mục 13 dịch vụ phụ trợ vào FolioCharge',
  cluster: 'Cụm 3: Dịch vụ & Thanh toán',
  owner: 'Võ Huỳnh Thanh Tâm',
  useCases: ['UC-05'],
  rules: ['BR-12'],
  description:
    'Ghi nhận dịch vụ Minibar, Giặt là, Nhà hàng, Spa/Khác vào hồ sơ công nợ Folio (quan hệ Composition Folio *-- FolioCharge), đóng băng đơn giá tại thời điểm ghi và cập nhật balanceDue tức thời.',
};

const SERVICE_CATEGORIES = ['Minibar', 'Giặt là', 'Nhà hàng', 'Spa / Khác'];

const CHARGE_TYPE_LABELS = {
  SERVICE: 'Dịch vụ',
  EARLY_CHECKIN: 'Phụ thu Early Check-in',
  LATE_CHECKOUT: 'Phụ thu Late Check-out',
  ROOM_CHARGE: 'Tiền phòng',
};

const uiState = {
  stayId: null,
  categoryFilter: 'ALL',
};

function isStayActive(stay) {
  return Boolean(stay) && (stay.checkOutTime === null || stay.checkOutTime === undefined);
}

function getPrimaryGuestForStay(state, stay, booking) {
  const stayGuest = (state.stayGuests || []).find(
    (sg) => sg.stayId === stay.stayId && sg.isPrimaryGuest
  );
  const guestId = (stayGuest && stayGuest.guestId) || (booking && booking.guestId) || null;
  if (!guestId) return null;
  return (state.guests || []).find((g) => g.guestId === guestId) || null;
}

function buildStayViewModel(state, stay) {
  const room = (state.rooms || []).find((r) => r.roomId === stay.roomId) || null;
  const roomType = room
    ? (state.roomTypes || []).find((rt) => rt.roomTypeId === room.roomTypeId) || null
    : null;
  const booking = (state.bookings || []).find((b) => b.bookingId === stay.bookingId) || null;
  const guest = getPrimaryGuestForStay(state, stay, booking);
  const details = FolioService.getFolioDetails(state, stay.stayId);
  const folio = details ? details.folio : null;
  const charges = details ? details.charges : [];
  const payments = details ? details.payments : [];
  const settledPaid = payments
    .filter((p) => p.status === 'SUCCEEDED' && p.paymentPurpose === 'SETTLEMENT')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  return {
    stay,
    room,
    roomType,
    booking,
    guest,
    folio,
    charges,
    settledPaid,
    active: isStayActive(stay),
  };
}

function resolveSelectedStayId(state, routeParams) {
  const stays = state.stays || [];
  if (routeParams && routeParams.stayId) {
    const matched = stays.find((s) => s.stayId === routeParams.stayId);
    if (matched) {
      uiState.stayId = matched.stayId;
      return matched.stayId;
    }
  }

  if (uiState.stayId && stays.some((s) => s.stayId === uiState.stayId)) {
    return uiState.stayId;
  }

  const firstActive = stays.find((s) => isStayActive(s));
  const fallback = firstActive || stays[0] || null;
  uiState.stayId = fallback ? fallback.stayId : null;
  return uiState.stayId;
}

function buildStayOptionLabel(vm) {
  const roomNum = vm.room ? `Phòng ${vm.room.roomNumber}` : vm.stay.roomId;
  const typeName = vm.roomType ? vm.roomType.code : '';
  const guestName = vm.guest ? vm.guest.fullName : 'Khách lẻ';
  const statusTag = vm.active ? 'Đang ở' : 'Đã Check-out';
  return `${roomNum} (${typeName}) — ${guestName} [${vm.stay.stayId} • ${statusTag}]`;
}

function enrichDomainError(err, { stayId, serviceId, quantityRaw }) {
  const msg = err && err.message ? String(err.message) : 'Không thể thêm dịch vụ vào Folio.';
  const lower = msg.toLowerCase();

  let field = null;
  let code = 'ERR_FOLIO_CHARGE';
  let title = 'Không thể ghi nhận dịch vụ vào Folio';

  if (!stayId || lower.includes('đã kết thúc') || lower.includes('không tìm thấy lượt lưu trú') || lower.includes('trạng thái')) {
    field = 'stayId';
    code = 'ERR_STAY_CHECKED_OUT';
    title = 'Lượt lưu trú không hợp lệ hoặc đã Check-out';
  } else if (!serviceId || lower.includes('dịch vụ') && lower.includes('không tồn tại')) {
    field = 'serviceId';
    code = 'ERR_SERVICE_INVALID';
    title = 'Dịch vụ không hợp lệ';
  } else if (
    quantityRaw === '' ||
    lower.includes('số lượng') ||
    lower.includes('quantity')
  ) {
    field = 'quantity';
    code = 'ERR_INVALID_QUANTITY';
    title = 'Số lượng dịch vụ không hợp lệ';
  }

  return {
    code,
    title,
    message: msg,
    field,
  };
}

function renderKpiSection(selectedVm, activeStaysCount, ui) {
  if (!selectedVm || !selectedVm.folio) {
    return `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Lượt lưu trú đang ở</div>
          <div class="kpi-value">${activeStaysCount} phòng</div>
          <div class="kpi-meta">Chưa chọn lượt lưu trú có Folio</div>
        </div>
      </div>
    `;
  }

  const { stay, room, guest, folio, charges, active } = selectedVm;
  const roomLabel = room ? `Phòng ${room.roomNumber}` : stay.roomId;

  return `
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Phòng / Lưu trú đang chọn</div>
        <div class="kpi-value">${ui.escapeHtml(roomLabel)}</div>
        <div class="kpi-meta">
          <span class="mono">${ui.escapeHtml(stay.stayId)}</span> •
          ${ui.escapeHtml(guest ? guest.fullName : 'Khách lẻ')} •
          ${active ? '<span class="badge badge-da-nhan-phong">Đang ở</span>' : '<span class="badge badge-da-tra-phong">Đã Check-out</span>'}
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Tiền phòng dự kiến</div>
        <div class="kpi-value tabular-nums">${ui.escapeHtml(ui.formatCurrency(folio.totalRoomCharge))}</div>
        <div class="kpi-meta">${ui.escapeHtml(ui.formatDate(stay.checkInDate))} → ${ui.escapeHtml(ui.formatDate(stay.checkOutDate))}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Dịch vụ &amp; Phụ thu đã ghi</div>
        <div class="kpi-value tabular-nums">${ui.escapeHtml(ui.formatCurrency(folio.totalServiceCharge))}</div>
        <div class="kpi-meta">${charges.length} dòng chi tiết trong <span class="mono">${ui.escapeHtml(folio.folioId)}</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Số dư còn lại (balanceDue)</div>
        <div class="kpi-value tabular-nums" style="color: ${folio.balanceDue > 0 ? 'var(--color-primary)' : 'var(--color-success)'};">
          ${ui.escapeHtml(ui.formatCurrency(folio.balanceDue))}
        </div>
        <div class="kpi-meta">Đã trừ cọc ${ui.escapeHtml(ui.formatCurrency(folio.depositDeducted))} • Giảm ${ui.escapeHtml(ui.formatCurrency(folio.discountAmount))}</div>
      </div>
    </div>
  `;
}

function renderServiceCatalogRows(services, selectedServiceId, categoryFilter, ui) {
  const categories =
    categoryFilter === 'ALL'
      ? SERVICE_CATEGORIES
      : SERVICE_CATEGORIES.filter((c) => c === categoryFilter);

  const rows = [];
  for (const cat of categories) {
    const groupItems = services.filter((s) => s.category === cat && s.isActive !== false);
    if (groupItems.length === 0) continue;

    rows.push(`
      <tr style="background-color: var(--bg-app);">
        <td colspan="5">
          <strong>${ui.escapeHtml(cat)}</strong>
          <span class="badge badge-neutral" style="margin-left: 6px;">${groupItems.length} dịch vụ</span>
        </td>
      </tr>
    `);

    for (const srv of groupItems) {
      const isSelected = srv.serviceId === selectedServiceId;
      rows.push(`
        <tr data-service-row="${ui.escapeHtml(srv.serviceId)}" style="${isSelected ? 'background-color: #EFF6FF;' : ''}">
          <td><span class="mono">${ui.escapeHtml(srv.serviceCode)}</span></td>
          <td>
            <strong>${ui.escapeHtml(srv.name)}</strong>
          </td>
          <td>${ui.escapeHtml(srv.unit)}</td>
          <td class="num"><strong>${ui.escapeHtml(ui.formatCurrency(srv.unitPrice))}</strong></td>
          <td class="num">
            <button
              type="button"
              class="btn btn-xs ${isSelected ? 'btn-primary' : 'btn-outline'}"
              data-pick-service="${ui.escapeHtml(srv.serviceId)}"
            >
              ${isSelected ? 'Đang chọn' : 'Chọn'}
            </button>
          </td>
        </tr>
      `);
    }
  }

  if (rows.length === 0) {
    return `
      <tr>
        <td colspan="5" class="table-empty">Không có dịch vụ nào trong nhóm đã chọn.</td>
      </tr>
    `;
  }

  return rows.join('');
}

function renderFolioDetailCard(selectedVm, ui) {
  if (!selectedVm || !selectedVm.folio) {
    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Bảng kê chi tiết Folio</h3>
            <p class="card-subtitle">Chưa có hồ sơ công nợ cho lượt lưu trú đang chọn</p>
          </div>
        </div>
        <div class="card-body">
          <p class="text-muted">Vui lòng chọn một lượt lưu trú (Stay) hợp lệ để xem chi tiết Folio.</p>
        </div>
      </div>
    `;
  }

  const { stay, room, booking, guest, folio, charges, settledPaid, active } = selectedVm;
  const folioBadge =
    folio.status === 'OPEN'
      ? '<span class="badge badge-success">OPEN — Đang mở</span>'
      : '<span class="badge badge-da-tra-phong">SETTLED — Đã tất toán</span>';

  const chargeRowsHtml =
    charges.length > 0
      ? charges
          .map((ch, idx) => {
            const typeLabel = CHARGE_TYPE_LABELS[ch.chargeType] || ch.chargeType;
            return `
              <tr>
                <td class="num text-muted">${idx + 1}</td>
                <td>
                  <div><strong>${ui.escapeHtml(ch.description)}</strong></div>
                  <div class="form-hint">
                    <span class="mono">${ui.escapeHtml(ch.chargeId)}</span> • ${ui.escapeHtml(typeLabel)}
                    ${ch.note ? ` • Ghi chú: ${ui.escapeHtml(ch.note)}` : ''}
                  </div>
                </td>
                <td class="num tabular-nums">${ui.escapeHtml(ch.quantity)}</td>
                <td class="num tabular-nums">${ui.escapeHtml(ui.formatCurrency(ch.unitPrice))}</td>
                <td class="num tabular-nums"><strong>${ui.escapeHtml(ui.formatCurrency(ch.subTotal))}</strong></td>
                <td class="mono" style="white-space: nowrap; font-size: 12px;">${ui.escapeHtml(ui.formatDateTime(ch.chargedAt))}</td>
              </tr>
            `;
          })
          .join('')
      : `
          <tr>
            <td colspan="6" class="table-empty">Chưa có dịch vụ phát sinh nào được ghi nhận vào Folio này.</td>
          </tr>
        `;

  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">
            Bảng kê Folio <span class="mono">${ui.escapeHtml(folio.folioId)}</span>
          </h3>
          <p class="card-subtitle">
            Phòng ${ui.escapeHtml(room ? room.roomNumber : stay.roomId)} •
            Khách: <strong>${ui.escapeHtml(guest ? guest.fullName : 'Khách lẻ')}</strong>
            ${booking ? ` • Đơn <span class="mono">${ui.escapeHtml(booking.bookingCode)}</span>` : ''}
          </p>
        </div>
        <div class="flex-gap-8">
          ${folioBadge}
        </div>
      </div>

      <div class="card-body">
        ${
          !active
            ? `
          <div class="warning-banner mb-12" role="status">
            <div class="error-banner-body">
              <div class="error-banner-content">
                <div class="error-banner-header">
                  <span class="error-banner-title">Lượt lưu trú đã Check-out</span>
                </div>
                <p class="error-banner-message">
                  Stay <span class="mono">${ui.escapeHtml(stay.stayId)}</span> đã trả phòng lúc
                  <strong>${ui.escapeHtml(ui.formatDateTime(stay.checkOutTime))}</strong>. Không thể ghi thêm dịch vụ vào Folio đã đóng.
                </p>
              </div>
            </div>
          </div>
        `
            : ''
        }

        <div class="table-wrapper mb-16">
          <table class="data-table">
            <thead>
              <tr>
                <th class="num">#</th>
                <th>Tên dịch vụ / Khoản mục</th>
                <th class="num">SL</th>
                <th class="num">Đơn giá</th>
                <th class="num">Thành tiền</th>
                <th>Giờ ghi</th>
              </tr>
            </thead>
            <tbody>
              ${chargeRowsHtml}
            </tbody>
          </table>
        </div>

        <div style="background-color: var(--bg-app); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 14px 16px;">
          <div class="flex-between mb-12" style="padding-bottom: 8px; border-bottom: 1px dashed var(--border-strong);">
            <span class="text-secondary">Tiền phòng dự kiến (<code>totalRoomCharge</code>)</span>
            <strong class="tabular-nums">${ui.escapeHtml(ui.formatCurrency(folio.totalRoomCharge))}</strong>
          </div>
          <div class="flex-between mb-12" style="padding-bottom: 8px; border-bottom: 1px dashed var(--border-strong);">
            <span class="text-secondary">Tổng dịch vụ &amp; phụ thu (<code>totalServiceCharge</code>)</span>
            <strong class="tabular-nums">${ui.escapeHtml(ui.formatCurrency(folio.totalServiceCharge))}</strong>
          </div>
          <div class="flex-between mb-12" style="padding-bottom: 8px; border-bottom: 1px dashed var(--border-strong);">
            <span class="text-secondary">Tiền cọc đã trừ (<code>depositDeducted</code>)</span>
            <strong class="tabular-nums" style="color: var(--color-success);">- ${ui.escapeHtml(ui.formatCurrency(folio.depositDeducted))}</strong>
          </div>
          <div class="flex-between mb-12" style="padding-bottom: 8px; border-bottom: 1px dashed var(--border-strong);">
            <span class="text-secondary">Giảm giá khuyến mãi (<code>discountAmount</code>)</span>
            <strong class="tabular-nums" style="color: var(--color-success);">- ${ui.escapeHtml(ui.formatCurrency(folio.discountAmount))}</strong>
          </div>
          ${
            settledPaid > 0
              ? `
            <div class="flex-between mb-12" style="padding-bottom: 8px; border-bottom: 1px dashed var(--border-strong);">
              <span class="text-secondary">Đã thanh toán tất toán</span>
              <strong class="tabular-nums" style="color: var(--color-success);">- ${ui.escapeHtml(ui.formatCurrency(settledPaid))}</strong>
            </div>
          `
              : ''
          }
          <div class="flex-between" style="padding-top: 4px;">
            <span style="font-size: 15px; font-weight: 700;">Số dư còn lại (<code>balanceDue</code>)</span>
            <span class="tabular-nums" style="font-size: 20px; font-weight: 800; color: ${folio.balanceDue > 0 ? 'var(--color-primary)' : 'var(--color-success)'};">
              ${ui.escapeHtml(ui.formatCurrency(folio.balanceDue))}
            </span>
          </div>
        </div>
      </div>

      <div class="card-footer flex-between">
        <span class="form-hint">Đơn giá dịch vụ được đóng băng tại thời điểm ghi vào <code>FolioCharge</code> (BR-12).</span>
        <button type="button" class="btn btn-primary" id="s5-footer-checkout-btn">
          Trả phòng &amp; Thanh toán &rarr;
        </button>
      </div>
    </div>
  `;
}

export function render(container, ctx) {
  const ui = ctx.ui;
  const state = ctx.getState();
  const routeParams = ctx.getRouteParams();
  const selectedStayId = resolveSelectedStayId(state, routeParams);

  const stayVms = (state.stays || []).map((s) => buildStayViewModel(state, s));
  const activeVms = stayVms.filter((vm) => vm.active);
  const closedVms = stayVms.filter((vm) => !vm.active);
  const selectedVm = stayVms.find((vm) => vm.stay.stayId === selectedStayId) || null;

  const activeServices = (state.services || []).filter((s) => s.isActive !== false);
  const defaultService = activeServices[0] || null;
  let currentServiceId = defaultService ? defaultService.serviceId : '';

  const serviceOptionsByCategory = SERVICE_CATEGORIES.map((cat) => {
    const items = activeServices.filter((s) => s.category === cat);
    if (items.length === 0) return '';
    return `
      <optgroup label="${ui.escapeHtml(cat)}">
        ${items
          .map(
            (s) => `
          <option value="${ui.escapeHtml(s.serviceId)}" ${s.serviceId === currentServiceId ? 'selected' : ''}>
            [${ui.escapeHtml(s.serviceCode)}] ${ui.escapeHtml(s.name)} — ${ui.escapeHtml(ui.formatCurrency(s.unitPrice))}/${ui.escapeHtml(s.unit)}
          </option>
        `
          )
          .join('')}
      </optgroup>
    `;
  }).join('');

  const categoryButtonsHtml = [
    { key: 'ALL', label: `Tất cả (${activeServices.length})` },
    ...SERVICE_CATEGORIES.map((cat) => ({
      key: cat,
      label: `${cat} (${activeServices.filter((s) => s.category === cat).length})`,
    })),
  ]
    .map(
      (btn) => `
      <button
        type="button"
        class="btn btn-xs ${uiState.categoryFilter === btn.key ? 'btn-primary' : 'btn-outline'}"
        data-category-filter="${ui.escapeHtml(btn.key)}"
      >
        ${ui.escapeHtml(btn.label)}
      </button>
    `
    )
    .join('');

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h2 class="page-title">${ui.escapeHtml(meta.navTitle)}</h2>
        <p class="page-subtitle">${ui.escapeHtml(meta.subtitle)}</p>
      </div>
      <div class="page-actions">
        <button type="button" class="btn btn-outline" id="s5-back-rack-btn">
          Sơ đồ Phòng
        </button>
        <button type="button" class="btn btn-primary" id="s5-top-checkout-btn" ${!selectedStayId ? 'disabled' : ''}>
          Trả phòng &amp; Thanh toán &rarr;
        </button>
      </div>
    </div>

    ${renderKpiSection(selectedVm, activeVms.length, ui)}

    <div class="grid-2" style="align-items: start;">
      <div>
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Ghi nhận Dịch vụ Phát sinh (UC-05)</h3>
              <p class="card-subtitle">Chọn phòng đang ở, dịch vụ phụ trợ và số lượng để cộng vào Folio</p>
            </div>
            <span class="badge badge-primary">UC-05 • BR-12</span>
          </div>
          <div class="card-body">
            <div id="s5-error-banner" hidden></div>

            <form id="s5-charge-form" novalidate>
              <div class="form-group">
                <label class="form-label" for="s5-stay-select">
                  Phòng / Lượt lưu trú (Stay) <span class="required-mark">*</span>
                </label>
                <select id="s5-stay-select" name="stayId" data-field="stayId" class="form-select">
                  ${
                    activeVms.length > 0
                      ? `<optgroup label="Phòng đang lưu trú (checkOutTime = null)">
                          ${activeVms
                            .map(
                              (vm) =>
                                `<option value="${ui.escapeHtml(vm.stay.stayId)}" ${vm.stay.stayId === selectedStayId ? 'selected' : ''}>${ui.escapeHtml(buildStayOptionLabel(vm))}</option>`
                            )
                            .join('')}
                        </optgroup>`
                      : ''
                  }
                  ${
                    closedVms.length > 0
                      ? `<optgroup label="Đã Check-out (Folio đã đóng — kiểm thử chặn lỗi)">
                          ${closedVms
                            .map(
                              (vm) =>
                                `<option value="${ui.escapeHtml(vm.stay.stayId)}" ${vm.stay.stayId === selectedStayId ? 'selected' : ''}>${ui.escapeHtml(buildStayOptionLabel(vm))}</option>`
                            )
                            .join('')}
                        </optgroup>`
                      : ''
                  }
                </select>
                <div class="field-error" data-field-error="stayId"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="s5-service-select">
                  Dịch vụ phụ trợ <span class="required-mark">*</span>
                </label>
                <select id="s5-service-select" name="serviceId" data-field="serviceId" class="form-select">
                  ${serviceOptionsByCategory}
                </select>
                <div class="field-error" data-field-error="serviceId"></div>
              </div>

              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label" for="s5-quantity-input">
                    Số lượng <span class="required-mark">*</span>
                  </label>
                  <input
                    type="number"
                    id="s5-quantity-input"
                    name="quantity"
                    data-field="quantity"
                    class="form-control"
                    value="1"
                    min="1"
                    step="1"
                  >
                  <div class="field-error" data-field-error="quantity"></div>
                </div>

                <div class="form-group">
                  <label class="form-label">Thành tiền tạm tính</label>
                  <div
                    id="s5-line-preview"
                    class="form-control tabular-nums"
                    style="background-color: var(--bg-app); font-weight: 700; color: var(--color-primary);"
                  >
                    ${defaultService ? ui.escapeHtml(ui.formatCurrency(defaultService.unitPrice)) : '0 VNĐ'}
                  </div>
                  <div class="form-hint" id="s5-unit-hint">
                    ${defaultService ? `Đơn giá: ${ui.escapeHtml(ui.formatCurrency(defaultService.unitPrice))} / ${ui.escapeHtml(defaultService.unit)}` : ''}
                  </div>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="s5-note-input">Ghi chú phục vụ (tùy chọn)</label>
                <input
                  type="text"
                  id="s5-note-input"
                  name="note"
                  data-field="note"
                  class="form-control"
                  placeholder="VD: Giao lên phòng lúc 20:00, không đá..."
                >
                <div class="field-error" data-field-error="note"></div>
              </div>

              <div class="flex-gap-8 mt-16">
                <button type="submit" class="btn btn-primary" id="s5-submit-btn" ${activeServices.length === 0 ? 'disabled' : ''}>
                  Thêm vào Folio
                </button>
                <button type="button" class="btn btn-outline" id="s5-reset-form-btn">
                  Đặt lại SL = 1
                </button>
              </div>
            </form>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Danh mục 13 Dịch vụ Phụ trợ</h3>
              <p class="card-subtitle">Phân nhóm Minibar, Giặt là, Nhà hàng, Spa / Khác — bấm Chọn để điền nhanh</p>
            </div>
          </div>
          <div class="card-body">
            <div class="flex-gap-8 mb-12" id="s5-category-filters">
              ${categoryButtonsHtml}
            </div>
            <div class="table-wrapper">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Mã</th>
                    <th>Tên dịch vụ</th>
                    <th>ĐVT</th>
                    <th class="num">Đơn giá</th>
                    <th class="num">Thao tác</th>
                  </tr>
                </thead>
                <tbody id="s5-catalog-tbody">
                  ${renderServiceCatalogRows(activeServices, currentServiceId, uiState.categoryFilter, ui)}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div id="s5-folio-panel">
        ${renderFolioDetailCard(selectedVm, ui)}
      </div>
    </div>
  `;

  const formEl = container.querySelector('#s5-charge-form');
  const bannerEl = container.querySelector('#s5-error-banner');
  const staySelect = container.querySelector('#s5-stay-select');
  const serviceSelect = container.querySelector('#s5-service-select');
  const quantityInput = container.querySelector('#s5-quantity-input');
  const noteInput = container.querySelector('#s5-note-input');
  const linePreviewEl = container.querySelector('#s5-line-preview');
  const unitHintEl = container.querySelector('#s5-unit-hint');
  const catalogTbody = container.querySelector('#s5-catalog-tbody');
  const categoryFilterWrap = container.querySelector('#s5-category-filters');

  function updateLinePreview() {
    const srvId = serviceSelect ? serviceSelect.value : '';
    const srv = activeServices.find((s) => s.serviceId === srvId) || null;
    const rawQty = quantityInput ? Number(quantityInput.value) : 0;
    const validQty = Number.isFinite(rawQty) && rawQty > 0 ? Math.round(rawQty) : 0;

    if (linePreviewEl) {
      linePreviewEl.textContent = srv ? ui.formatCurrency(srv.unitPrice * validQty) : '0 VNĐ';
    }
    if (unitHintEl) {
      unitHintEl.textContent = srv
        ? `Đơn giá: ${ui.formatCurrency(srv.unitPrice)} / ${srv.unit}`
        : '';
    }
  }

  function refreshCatalogHighlight() {
    currentServiceId = serviceSelect ? serviceSelect.value : '';
    if (catalogTbody) {
      catalogTbody.innerHTML = renderServiceCatalogRows(
        activeServices,
        currentServiceId,
        uiState.categoryFilter,
        ui
      );
    }
  }

  function goToCheckOut() {
    const targetStayId = (staySelect && staySelect.value) || selectedStayId;
    ctx.navigate('screen-6', targetStayId ? { stayId: targetStayId } : {});
  }

  const topCheckoutBtn = container.querySelector('#s5-top-checkout-btn');
  if (topCheckoutBtn) {
    topCheckoutBtn.addEventListener('click', goToCheckOut);
  }

  const backRackBtn = container.querySelector('#s5-back-rack-btn');
  if (backRackBtn) {
    backRackBtn.addEventListener('click', () => ctx.navigate('screen-3'));
  }

  const folioPanel = container.querySelector('#s5-folio-panel');
  if (folioPanel) {
    folioPanel.addEventListener('click', (ev) => {
      if (ev.target.closest('#s5-footer-checkout-btn')) {
        goToCheckOut();
      }
    });
  }

  if (staySelect) {
    staySelect.addEventListener('change', () => {
      uiState.stayId = staySelect.value || null;
      ui.clearErrorBanner(bannerEl);
      ui.clearFieldErrors(formEl);
      const latestState = ctx.getState();
      const targetStay = (latestState.stays || []).find((s) => s.stayId === uiState.stayId);
      const vm = targetStay ? buildStayViewModel(latestState, targetStay) : null;
      if (folioPanel) {
        folioPanel.innerHTML = renderFolioDetailCard(vm, ui);
      }
      const kpiGrid = container.querySelector('.kpi-grid');
      if (kpiGrid) {
        const activeCount = (latestState.stays || []).filter((s) => isStayActive(s)).length;
        kpiGrid.outerHTML = renderKpiSection(vm, activeCount, ui);
      }
    });
  }

  if (serviceSelect) {
    serviceSelect.addEventListener('change', () => {
      updateLinePreview();
      refreshCatalogHighlight();
    });
  }

  if (quantityInput) {
    quantityInput.addEventListener('input', updateLinePreview);
  }

  if (categoryFilterWrap) {
    categoryFilterWrap.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-category-filter]');
      if (!btn) return;
      uiState.categoryFilter = btn.getAttribute('data-category-filter') || 'ALL';
      categoryFilterWrap.querySelectorAll('[data-category-filter]').forEach((b) => {
        const active = b.getAttribute('data-category-filter') === uiState.categoryFilter;
        b.classList.toggle('btn-primary', active);
        b.classList.toggle('btn-outline', !active);
      });
      refreshCatalogHighlight();
    });
  }

  if (catalogTbody) {
    catalogTbody.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-pick-service]');
      if (!btn) return;
      const pickedId = btn.getAttribute('data-pick-service');
      if (serviceSelect && pickedId) {
        serviceSelect.value = pickedId;
        updateLinePreview();
        refreshCatalogHighlight();
        if (quantityInput) {
          quantityInput.focus();
        }
      }
    });
  }

  const resetBtn = container.querySelector('#s5-reset-form-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      ui.clearErrorBanner(bannerEl);
      ui.clearFieldErrors(formEl);
      if (quantityInput) quantityInput.value = '1';
      if (noteInput) noteInput.value = '';
      updateLinePreview();
    });
  }

  if (formEl) {
    formEl.addEventListener('submit', (ev) => {
      ev.preventDefault();
      ui.clearErrorBanner(bannerEl);
      ui.clearFieldErrors(formEl);

      const stayId = staySelect ? staySelect.value : '';
      const serviceId = serviceSelect ? serviceSelect.value : '';
      const quantityRaw = quantityInput ? quantityInput.value.trim() : '';
      const note = noteInput ? noteInput.value : '';

      if (quantityRaw === '') {
        ui.applyDomainError(formEl, bannerEl, {
          code: 'ERR_INVALID_QUANTITY',
          title: 'Số lượng dịch vụ không hợp lệ',
          field: 'quantity',
          message: 'Số lượng dịch vụ (quantity) phải là số nguyên lớn hơn 0.',
        });
        return;
      }

      try {
        uiState.stayId = stayId;
        const result = ctx.commit((draftState) =>
          FolioService.addServiceCharge(
            draftState,
            stayId,
            serviceId,
            Number(quantityRaw),
            note,
            ctx.getNow()
          )
        );

        ui.showToast(
          `Đã thêm ${result.charge.quantity} x ${result.charge.description} (${ui.formatCurrency(result.charge.subTotal)}) vào ${result.folio.folioId}. Số dư mới: ${ui.formatCurrency(result.folio.balanceDue)}.`,
          'success',
          { title: 'Ghi nhận dịch vụ thành công' }
        );
      } catch (err) {
        const domainErr = enrichDomainError(err, { stayId, serviceId, quantityRaw });
        ui.applyDomainError(formEl, bannerEl, domainErr);
      }
    });
  }
}
