/**
 * screen8.js — Màn hình 8: Cấu hình Giá theo Mùa (Season & RatePlan) & Báo cáo Công suất (UC-09, UC-10).
 * Chủ trì: Lê Anh Kiệt (Cụm 5: Giá mùa & Báo cáo).
 * Tuân thủ BR-01 (DateRange nửa mở [a, b) & overlaps) và BR-08 (Giá mùa & Cuối tuần).
 */

import { DateRange } from '../../domain/DateRange.js';
import { PricingEngine } from '../../domain/PricingEngine.js';
import { ReportService } from '../../domain/ReportService.js';
import { PaymentType } from '../../domain/SeedData.js';
import {
  PAYMENT_TYPE_META,
  clearErrorBanner,
  clearFieldErrors,
  escapeHtml,
  formatCurrency,
  formatDate,
  renderErrorBanner,
  setFieldError,
  showToast,
} from '../UiUtils.js';

export const meta = {
  id: 'screen-8',
  numberLabel: '08',
  moduleName: 'screen8.js',
  navTitle: 'Giá theo Mùa & Báo cáo Công suất',
  subtitle: 'Cấu hình Season không chồng lấn DateRange, RatePlan cuối tuần & báo cáo Occupancy Rate / Doanh thu',
  cluster: 'Cụm 5: Giá mùa & Báo cáo',
  owner: 'Lê Anh Kiệt',
  useCases: ['UC-09', 'UC-10'],
  rules: ['BR-01', 'BR-08'],
  description:
    'Quản lý mùa giá (Cao điểm 1.30 / Bình thường 1.00 / Thấp điểm 0.85) kiểm tra chống chồng lấn DateRange.overlaps(), cấu hình RatePlan cuối tuần (1.20) và xem báo cáo công suất phòng (%), doanh thu phòng/dịch vụ và tỷ lệ hủy/No-show.',
};

const DEFAULT_REPORT_START = '2026-12-01';
const DEFAULT_REPORT_END = '2026-12-10';

const uiState = {
  reportFilter: {
    startDate: DEFAULT_REPORT_START,
    endDate: DEFAULT_REPORT_END,
    roomTypeId: '',
  },
  seasonForm: {
    name: '',
    startDate: '2026-12-10',
    endDate: '2026-12-20',
    priceMultiplier: '1.15',
  },
  overlapsTester: {
    a1: '2026-12-10',
    b1: '2026-12-12',
    a2: '2026-12-12',
    b2: '2026-12-15',
  },
};

function getOccupancyBarClass(rate) {
  if (rate >= 70) return 'is-high';
  if (rate >= 30) return 'is-medium';
  return 'is-low';
}

function getSeasonBadgeHtml(multiplier) {
  const m = Number(multiplier);
  if (m > 1.0) {
    return '<span class="badge badge-danger">Cao điểm</span>';
  }
  if (m < 1.0) {
    return '<span class="badge badge-success">Thấp điểm</span>';
  }
  return '<span class="badge badge-neutral">Bình thường</span>';
}

function renderReportSection(container, state) {
  const reportArea = container.querySelector('#s8-report-area');
  const bannerEl = container.querySelector('#s8-report-error-banner');
  const formEl = container.querySelector('#s8-report-filter-form');
  if (!reportArea || !formEl) return;

  clearFieldErrors(formEl);
  clearErrorBanner(bannerEl);

  const { startDate, endDate, roomTypeId } = uiState.reportFilter;

  let report;
  try {
    const range = new DateRange(startDate, endDate);
    report = ReportService.generateReport(state, range, {
      roomTypeId: roomTypeId || null,
    });
  } catch (err) {
    renderErrorBanner(bannerEl, {
      code: 'INVALID_DATE_RANGE',
      title: 'Khoảng ngày báo cáo không hợp lệ (BR-01)',
      message: err.message,
    });
    setFieldError('s8-report-start', 'Kiểm tra ngày bắt đầu.', formEl);
    setFieldError('s8-report-end', 'Ngày kết thúc phải lớn hơn ngày bắt đầu.', formEl);
    return;
  }

  const totalCollected = report.collectedRevenue || 0;
  const paymentRows = [
    PaymentType.CARD,
    PaymentType.BANK_TRANSFER,
    PaymentType.CASH,
  ].map((typeKey) => {
    const amount = Number(report.revenue.byPaymentMethod[typeKey] || 0);
    const share = totalCollected > 0 ? Math.round((amount / totalCollected) * 1000) / 10 : 0;
    const metaInfo = PAYMENT_TYPE_META[typeKey] || { label: typeKey };
    return `
      <tr>
        <td><strong>${escapeHtml(metaInfo.label)}</strong></td>
        <td class="num">${formatCurrency(amount)}</td>
        <td class="num">${share}%</td>
      </tr>
    `;
  });

  const serviceCategories = Object.entries(report.revenue.serviceByCategory || {});

  reportArea.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Tỷ lệ lấp đầy (Occupancy Rate)</div>
        <div class="kpi-value">${report.occupancyRate}%</div>
        <div class="kpi-meta">${report.occupiedRoomNights} / ${report.availableRoomNights} đêm phòng (${report.range.nights} đêm)</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-label">Tổng doanh thu phòng</div>
        <div class="kpi-value">${formatCurrency(report.roomRevenue)}</div>
        <div class="kpi-meta">Gốc: ${formatCurrency(report.revenue.grossRoomRevenue)} &bull; Giảm: ${formatCurrency(report.revenue.discountAmount)}</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-label">Tổng doanh thu dịch vụ</div>
        <div class="kpi-value">${formatCurrency(report.serviceRevenue)}</div>
        <div class="kpi-meta">Tổng DT: ${formatCurrency(report.totalRevenue)} &bull; Thực thu: ${formatCurrency(report.collectedRevenue)}</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-label">Tỷ lệ Hủy &amp; No-show</div>
        <div class="kpi-value">${report.bookingsStats.combinedLossRate}%</div>
        <div class="kpi-meta">Hủy: ${report.cancellationRate}% (${report.bookingsStats.cancelledCount}) &bull; No-show: ${report.noShowRate}% (${report.bookingsStats.noShowCount}) / ${report.bookingsStats.totalBookings} đơn</div>
      </div>
    </div>

    <div class="card mb-16">
      <div class="card-header">
        <div>
          <h3 class="card-title">Công suất &amp; Doanh thu theo từng Hạng phòng</h3>
          <p class="card-subtitle">Khoảng nửa mở [${escapeHtml(report.range.startDate)}, ${escapeHtml(report.range.endDate)}) &mdash; ${report.range.nights} đêm</p>
        </div>
        <span class="badge badge-primary">${report.revenue.stayCount} lượt lưu trú</span>
      </div>
      <div class="card-body">
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Hạng phòng</th>
                <th class="num">Phòng hoạt động</th>
                <th class="num">Đêm bán / Khả dụng</th>
                <th>Công suất (%)</th>
                <th class="num">Lượt lưu trú</th>
                <th class="num">Doanh thu phòng</th>
                <th class="num">Doanh thu dịch vụ</th>
                <th class="num">Tổng doanh thu</th>
              </tr>
            </thead>
            <tbody>
              ${report.byRoomType
                .map(
                  (row) => `
                  <tr>
                    <td>
                      <strong>${escapeHtml(row.name)}</strong>
                      <span class="badge badge-neutral">${escapeHtml(row.code)}</span>
                    </td>
                    <td class="num">${row.activeRooms}</td>
                    <td class="num">${row.occupiedRoomNights} / ${row.availableRoomNights}</td>
                    <td>
                      <div class="progress-bar-wrap">
                        <div class="progress-bar-track" aria-hidden="true">
                          <div class="progress-bar-fill ${getOccupancyBarClass(row.occupancyRate)}" style="width: ${Math.min(100, Math.max(0, row.occupancyRate))}%"></div>
                        </div>
                        <span class="progress-bar-label">${row.occupancyRate}%</span>
                      </div>
                    </td>
                    <td class="num">${row.stayCount}</td>
                    <td class="num">${formatCurrency(row.roomRevenue)}</td>
                    <td class="num">${formatCurrency(row.serviceRevenue)}</td>
                    <td class="num"><strong>${formatCurrency(row.totalRevenue)}</strong></td>
                  </tr>
                `
                )
                .join('')}
            </tbody>
            <tfoot>
              <tr>
                <th>Tổng cộng</th>
                <th class="num">${report.occupancy.totalActiveRooms}</th>
                <th class="num">${report.occupiedRoomNights} / ${report.availableRoomNights}</th>
                <th>
                  <div class="progress-bar-wrap">
                    <div class="progress-bar-track" aria-hidden="true">
                      <div class="progress-bar-fill ${getOccupancyBarClass(report.occupancyRate)}" style="width: ${Math.min(100, Math.max(0, report.occupancyRate))}%"></div>
                    </div>
                    <span class="progress-bar-label">${report.occupancyRate}%</span>
                  </div>
                </th>
                <th class="num">${report.revenue.stayCount}</th>
                <th class="num">${formatCurrency(report.roomRevenue)}</th>
                <th class="num">${formatCurrency(report.serviceRevenue)}</th>
                <th class="num">${formatCurrency(report.totalRevenue)}</th>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>

    <div class="grid-2 mb-16">
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Doanh thu thực thu theo Phương thức thanh toán</h3>
            <p class="card-subtitle">Tổng hợp các giao dịch thành công (Thẻ, Chuyển khoản, Tiền mặt)</p>
          </div>
          <span class="badge badge-success">Thực thu: ${formatCurrency(totalCollected)}</span>
        </div>
        <div class="card-body">
          <div class="table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Phương thức thanh toán</th>
                  <th class="num">Số tiền thực thu</th>
                  <th class="num">Tỷ trọng</th>
                </tr>
              </thead>
              <tbody>
                ${paymentRows.join('')}
              </tbody>
              <tfoot>
                <tr>
                  <th>Tổng thực thu</th>
                  <th class="num">${formatCurrency(totalCollected)}</th>
                  <th class="num">${totalCollected > 0 ? '100%' : '0%'}</th>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Doanh thu Dịch vụ theo Danh mục</h3>
            <p class="card-subtitle">Minibar, Giặt là, Nhà hàng, Spa &amp; Phụ thu Early/Late</p>
          </div>
          <span class="badge badge-primary">${formatCurrency(report.serviceRevenue)}</span>
        </div>
        <div class="card-body">
          ${
            serviceCategories.length === 0
              ? '<div class="table-empty">Chưa có dịch vụ phát sinh trong khoảng ngày đã chọn.</div>'
              : `
                <div class="table-wrapper">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>Danh mục dịch vụ</th>
                        <th class="num">Doanh thu</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${serviceCategories
                        .map(
                          ([cat, amt]) => `
                          <tr>
                            <td><strong>${escapeHtml(cat)}</strong></td>
                            <td class="num">${formatCurrency(amt)}</td>
                          </tr>
                        `
                        )
                        .join('')}
                    </tbody>
                  </table>
                </div>
              `
          }
        </div>
      </div>
    </div>
  `;
}

function renderOverlapsTesterResult(container) {
  const resultEl = container.querySelector('#s8-overlaps-result');
  const bannerEl = container.querySelector('#s8-overlaps-error-banner');
  const formEl = container.querySelector('#s8-overlaps-form');
  if (!resultEl || !formEl) return;

  clearFieldErrors(formEl);
  clearErrorBanner(bannerEl);

  const { a1, b1, a2, b2 } = uiState.overlapsTester;

  let r1;
  let r2;
  try {
    r1 = new DateRange(a1, b1);
  } catch (err) {
    renderErrorBanner(bannerEl, {
      code: 'INVALID_RANGE_1',
      title: 'Khoảng ngày 1 [a1, b1) không hợp lệ',
      message: err.message,
    });
    setFieldError('s8-ov-a1', 'Kiểm tra a1 < b1.', formEl);
    setFieldError('s8-ov-b1', 'b1 phải lớn hơn a1.', formEl);
    resultEl.innerHTML = '';
    return;
  }

  try {
    r2 = new DateRange(a2, b2);
  } catch (err) {
    renderErrorBanner(bannerEl, {
      code: 'INVALID_RANGE_2',
      title: 'Khoảng ngày 2 [a2, b2) không hợp lệ',
      message: err.message,
    });
    setFieldError('s8-ov-a2', 'Kiểm tra a2 < b2.', formEl);
    setFieldError('s8-ov-b2', 'b2 phải lớn hơn a2.', formEl);
    resultEl.innerHTML = '';
    return;
  }

  const cond1 = r1.startDate < r2.endDate;
  const cond2 = r2.startDate < r1.endDate;
  const isOverlapping = r1.overlaps(r2);

  resultEl.innerHTML = `
    <div class="overlaps-result-box ${isOverlapping ? 'is-overlap' : 'is-safe'}">
      <div class="flex-between">
        <div>
          <strong>Kết quả <code>DateRange.overlaps()</code>:</strong>
          <span class="badge ${isOverlapping ? 'badge-danger' : 'badge-success'}">
            ${isOverlapping ? 'TRUE — Chồng lấn (Trùng lịch!)' : 'FALSE — Không chồng lấn (Hợp lệ)'}
          </span>
        </div>
        <span class="mono text-secondary">
          [${escapeHtml(r1.startDate)}, ${escapeHtml(r1.endDate)}) (${r1.getNights()} đêm)
          vs
          [${escapeHtml(r2.startDate)}, ${escapeHtml(r2.endDate)}) (${r2.getNights()} đêm)
        </span>
      </div>
      <div class="overlaps-formula-row">
        <span class="overlaps-chip">a1 &lt; b2: ${escapeHtml(r1.startDate)} &lt; ${escapeHtml(r2.endDate)} &rArr; <strong>${String(cond1)}</strong></span>
        <span class="overlaps-chip">a2 &lt; b1: ${escapeHtml(r2.startDate)} &lt; ${escapeHtml(r1.endDate)} &rArr; <strong>${String(cond2)}</strong></span>
        <span class="overlaps-chip">a1 &lt; b2 &amp;&amp; a2 &lt; b1 &rArr; <strong>${String(isOverlapping)}</strong></span>
      </div>
    </div>
  `;
}

export function render(container, ctx) {
  const state = ctx.getState();
  const roomTypes = state.roomTypes || [];
  const seasons = [...(state.seasons || [])].sort((a, b) =>
    String(a.startDate).localeCompare(String(b.startDate))
  );
  const ratePlans = state.ratePlans || [];

  container.innerHTML = `
    <div class="screen-header">
      <div class="flex-between">
        <div>
          <h2 class="screen-title">Màn hình 08: ${escapeHtml(meta.navTitle)}</h2>
          <p class="screen-desc">${escapeHtml(meta.subtitle)}</p>
        </div>
        <div class="rule-pills">
          ${meta.useCases.map((uc) => `<span class="badge badge-primary">${escapeHtml(uc)}</span>`).join('')}
          ${meta.rules.map((br) => `<span class="badge badge-neutral">${escapeHtml(br)}</span>`).join('')}
        </div>
      </div>
    </div>

    <!-- KHU VỰC 1: BÁO CÁO CÔNG SUẤT PHÒNG & DOANH THU -->
    <div class="section-heading">
      <h3 class="section-heading-title">1. Báo cáo Công suất Phòng &amp; Doanh thu (ReportService — UC-10)</h3>
      <span class="badge badge-primary">Chuẩn nửa mở [startDate, endDate)</span>
    </div>

    <div class="card mb-16">
      <div class="card-body">
        <div id="s8-report-error-banner" hidden></div>
        <form id="s8-report-filter-form" class="form-grid" novalidate>
          <div class="form-group">
            <label class="form-label" for="s8-report-start">Từ ngày (startDate)</label>
            <input
              id="s8-report-start"
              data-field="s8-report-start"
              type="date"
              class="form-control"
              value="${escapeHtml(uiState.reportFilter.startDate)}"
            />
            <div class="field-error" data-field-error="s8-report-start"></div>
          </div>

          <div class="form-group">
            <label class="form-label" for="s8-report-end">Đến ngày (endDate)</label>
            <input
              id="s8-report-end"
              data-field="s8-report-end"
              type="date"
              class="form-control"
              value="${escapeHtml(uiState.reportFilter.endDate)}"
            />
            <div class="field-error" data-field-error="s8-report-end"></div>
          </div>

          <div class="form-group">
            <label class="form-label" for="s8-report-roomtype">Lọc theo Hạng phòng</label>
            <select id="s8-report-roomtype" class="form-select">
              <option value="">Tất cả hạng phòng (4 hạng / 20 phòng)</option>
              ${roomTypes
                .map(
                  (rt) => `
                  <option value="${escapeHtml(rt.roomTypeId)}" ${
                    uiState.reportFilter.roomTypeId === rt.roomTypeId ? 'selected' : ''
                  }>
                    ${escapeHtml(rt.name)} (${escapeHtml(rt.code)})
                  </option>
                `
                )
                .join('')}
            </select>
          </div>

          <div class="form-group" style="display: flex; align-items: flex-end; gap: 8px;">
            <button type="submit" class="btn btn-primary">Xem báo cáo</button>
            <button type="button" id="s8-report-reset" class="btn btn-outline">Mặc định (01–10/12)</button>
          </div>
        </form>
      </div>
    </div>

    <div id="s8-report-area"></div>

    <!-- KHU VỰC 2: CẤU HÌNH GIÁ THEO MÙA, RATEPLAN & KIỂM THỬ OVERLAPS -->
    <div class="section-heading">
      <h3 class="section-heading-title">2. Cấu hình Giá theo Mùa (Season), RatePlan &amp; Kiểm thử DateRange.overlaps() (UC-09)</h3>
      <span class="badge badge-neutral">BR-01 &bull; BR-08</span>
    </div>

    <div class="grid-2 mb-16">
      <!-- Danh sách Season -->
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Danh sách Mùa giá (Season)</h3>
            <p class="card-subtitle">Các khoảng ngày [startDate, endDate) tuyệt đối không được chồng lấn nhau</p>
          </div>
          <span class="badge badge-primary">${seasons.length} mùa giá</span>
        </div>
        <div class="card-body">
          <div class="table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Tên mùa</th>
                  <th>Khoảng ngày [a, b)</th>
                  <th class="num">Hệ số</th>
                  <th>Loại</th>
                  <th class="num">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                ${
                  seasons.length === 0
                    ? '<tr><td colspan="5" class="table-empty">Chưa có mùa giá nào.</td></tr>'
                    : seasons
                        .map((sea) => {
                          let nightsLabel = '';
                          try {
                            nightsLabel = `${new DateRange(sea.startDate, sea.endDate).getNights()} đêm`;
                          } catch {
                            nightsLabel = '—';
                          }
                          return `
                            <tr>
                              <td>
                                <strong>${escapeHtml(sea.name)}</strong>
                                <div class="text-muted mono" style="font-size: 11.5px;">${escapeHtml(sea.seasonId)}</div>
                              </td>
                              <td>
                                <span class="mono">${formatDate(sea.startDate)} &rarr; ${formatDate(sea.endDate)}</span>
                                <div class="text-muted" style="font-size: 11.5px;">${nightsLabel}</div>
                              </td>
                              <td class="num"><strong>${Number(sea.priceMultiplier).toFixed(2)}x</strong></td>
                              <td>${getSeasonBadgeHtml(sea.priceMultiplier)}</td>
                              <td class="num">
                                <button
                                  type="button"
                                  class="btn btn-xs btn-outline-danger s8-delete-season"
                                  data-season-id="${escapeHtml(sea.seasonId)}"
                                  title="Xóa mùa giá ${escapeHtml(sea.name)}"
                                >
                                  Xóa
                                </button>
                              </td>
                            </tr>
                          `;
                        })
                        .join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Form thêm Season mới -->
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Thêm Mùa giá (Season) mới</h3>
            <p class="card-subtitle">Kiểm tra chống chồng lấn bằng <code>PricingEngine.validateSeasonNoOverlap()</code></p>
          </div>
        </div>
        <div class="card-body">
          <div id="s8-season-error-banner" hidden></div>
          <form id="s8-season-form" class="form-grid" novalidate>
            <div class="form-group is-full">
              <label class="form-label" for="s8-season-name">Tên mùa giá *</label>
              <input
                id="s8-season-name"
                data-field="s8-season-name"
                type="text"
                class="form-control"
                placeholder="VD: Mùa Lễ hội Xuân 2027"
                value="${escapeHtml(uiState.seasonForm.name)}"
              />
              <div class="field-error" data-field-error="s8-season-name"></div>
            </div>

            <div class="form-group">
              <label class="form-label" for="s8-season-start">Ngày bắt đầu (startDate) *</label>
              <input
                id="s8-season-start"
                data-field="s8-season-start"
                type="date"
                class="form-control"
                value="${escapeHtml(uiState.seasonForm.startDate)}"
              />
              <div class="field-error" data-field-error="s8-season-start"></div>
            </div>

            <div class="form-group">
              <label class="form-label" for="s8-season-end">Ngày kết thúc (endDate) *</label>
              <input
                id="s8-season-end"
                data-field="s8-season-end"
                type="date"
                class="form-control"
                value="${escapeHtml(uiState.seasonForm.endDate)}"
              />
              <div class="field-error" data-field-error="s8-season-end"></div>
            </div>

            <div class="form-group">
              <label class="form-label" for="s8-season-multiplier">Hệ số giá (priceMultiplier) *</label>
              <input
                id="s8-season-multiplier"
                data-field="s8-season-multiplier"
                type="number"
                step="0.05"
                min="0.1"
                max="5"
                class="form-control"
                value="${escapeHtml(uiState.seasonForm.priceMultiplier)}"
              />
              <span class="form-hint">VD: 0.85 (Thấp điểm), 1.00 (Bình thường), 1.30 (Cao điểm)</span>
              <div class="field-error" data-field-error="s8-season-multiplier"></div>
            </div>

            <div class="form-group" style="display: flex; align-items: flex-end;">
              <button type="submit" class="btn btn-primary">Thêm mùa giá</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Danh sách RatePlan -->
    <div class="card mb-16">
      <div class="card-header">
        <div>
          <h3 class="card-title">Chính sách Giá (RatePlan) &amp; Hệ số Cuối tuần (BR-08)</h3>
          <p class="card-subtitle">Công thức đêm: Giá cơ bản &times; Hệ số mùa &times; Hệ số cuối tuần (Thứ Sáu &amp; Thứ Bảy)</p>
        </div>
        <span class="badge badge-neutral">${ratePlans.length} gói giá</span>
      </div>
      <div class="card-body">
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Mã gói</th>
                <th>Tên chính sách giá</th>
                <th>Chính sách hoàn hủy</th>
                <th class="num">Đặt cọc</th>
                <th class="num">Hệ số cuối tuần</th>
                <th class="num">Cập nhật</th>
              </tr>
            </thead>
            <tbody>
              ${ratePlans
                .map(
                  (rp) => `
                  <tr>
                    <td><span class="mono"><strong>${escapeHtml(rp.code)}</strong></span></td>
                    <td>${escapeHtml(rp.name)}</td>
                    <td>
                      ${
                        rp.isRefundable
                          ? '<span class="badge badge-success">Hoàn hủy theo bậc (BR-04)</span>'
                          : '<span class="badge badge-warning">Không hoàn hủy (100% cọc)</span>'
                      }
                    </td>
                    <td class="num">${Number(rp.depositPercent)}%</td>
                    <td class="num">
                      <input
                        type="number"
                        step="0.05"
                        min="1.0"
                        max="3.0"
                        class="form-control s8-rp-weekend-input"
                        data-rateplan-id="${escapeHtml(rp.ratePlanId)}"
                        value="${Number(rp.weekendMultiplier).toFixed(2)}"
                        style="width: 90px; display: inline-block; text-align: right; padding: 4px 8px;"
                        aria-label="Hệ số cuối tuần cho ${escapeHtml(rp.name)}"
                      />
                    </td>
                    <td class="num">
                      <button
                        type="button"
                        class="btn btn-xs btn-outline s8-save-rateplan"
                        data-rateplan-id="${escapeHtml(rp.ratePlanId)}"
                      >
                        Lưu hệ số
                      </button>
                    </td>
                  </tr>
                `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Hộp công cụ Kiểm thử nhanh DateRange.overlaps() -->
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Hộp công cụ Kiểm thử nhanh <code>DateRange.overlaps()</code> (BR-01)</h3>
          <p class="card-subtitle">Công thức khoảng ngày nửa mở [a1, b1) vs [a2, b2): <code>a1 &lt; b2 &amp;&amp; a2 &lt; b1</code></p>
        </div>
        <div class="flex-gap-8">
          <button type="button" class="btn btn-xs btn-outline s8-ov-preset" data-a1="2026-12-10" data-b1="2026-12-12" data-a2="2026-12-12" data-b2="2026-12-15">
            Chạm biên (Check-out = Check-in)
          </button>
          <button type="button" class="btn btn-xs btn-outline s8-ov-preset" data-a1="2026-12-10" data-b1="2026-12-14" data-a2="2026-12-12" data-b2="2026-12-16">
            Chồng lấn 1 phần
          </button>
          <button type="button" class="btn btn-xs btn-outline s8-ov-preset" data-a1="2026-12-05" data-b1="2026-12-20" data-a2="2026-12-10" data-b2="2026-12-12">
            Bao trùm hoàn toàn
          </button>
        </div>
      </div>
      <div class="card-body">
        <div id="s8-overlaps-error-banner" hidden></div>
        <form id="s8-overlaps-form" class="grid-4" novalidate>
          <div class="form-group">
            <label class="form-label" for="s8-ov-a1">Khoảng 1 — Từ (a1)</label>
            <input id="s8-ov-a1" data-field="s8-ov-a1" type="date" class="form-control" value="${escapeHtml(uiState.overlapsTester.a1)}" />
            <div class="field-error" data-field-error="s8-ov-a1"></div>
          </div>
          <div class="form-group">
            <label class="form-label" for="s8-ov-b1">Khoảng 1 — Đến (b1)</label>
            <input id="s8-ov-b1" data-field="s8-ov-b1" type="date" class="form-control" value="${escapeHtml(uiState.overlapsTester.b1)}" />
            <div class="field-error" data-field-error="s8-ov-b1"></div>
          </div>
          <div class="form-group">
            <label class="form-label" for="s8-ov-a2">Khoảng 2 — Từ (a2)</label>
            <input id="s8-ov-a2" data-field="s8-ov-a2" type="date" class="form-control" value="${escapeHtml(uiState.overlapsTester.a2)}" />
            <div class="field-error" data-field-error="s8-ov-a2"></div>
          </div>
          <div class="form-group">
            <label class="form-label" for="s8-ov-b2">Khoảng 2 — Đến (b2)</label>
            <input id="s8-ov-b2" data-field="s8-ov-b2" type="date" class="form-control" value="${escapeHtml(uiState.overlapsTester.b2)}" />
            <div class="field-error" data-field-error="s8-ov-b2"></div>
          </div>
        </form>
        <div id="s8-overlaps-result"></div>
      </div>
    </div>
  `;

  // Render initial dynamic blocks
  renderReportSection(container, state);
  renderOverlapsTesterResult(container);

  // Bind Report Filter Form
  const reportForm = container.querySelector('#s8-report-filter-form');
  const reportStartInput = container.querySelector('#s8-report-start');
  const reportEndInput = container.querySelector('#s8-report-end');
  const reportRtSelect = container.querySelector('#s8-report-roomtype');
  const reportResetBtn = container.querySelector('#s8-report-reset');

  reportForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    uiState.reportFilter.startDate = reportStartInput.value;
    uiState.reportFilter.endDate = reportEndInput.value;
    uiState.reportFilter.roomTypeId = reportRtSelect.value;
    renderReportSection(container, ctx.getState());
  });

  reportRtSelect?.addEventListener('change', () => {
    uiState.reportFilter.startDate = reportStartInput.value;
    uiState.reportFilter.endDate = reportEndInput.value;
    uiState.reportFilter.roomTypeId = reportRtSelect.value;
    renderReportSection(container, ctx.getState());
  });

  reportResetBtn?.addEventListener('click', () => {
    uiState.reportFilter.startDate = DEFAULT_REPORT_START;
    uiState.reportFilter.endDate = DEFAULT_REPORT_END;
    uiState.reportFilter.roomTypeId = '';
    reportStartInput.value = DEFAULT_REPORT_START;
    reportEndInput.value = DEFAULT_REPORT_END;
    reportRtSelect.value = '';
    renderReportSection(container, ctx.getState());
  });

  // Bind Season Form
  const seasonFormEl = container.querySelector('#s8-season-form');
  const seasonBannerEl = container.querySelector('#s8-season-error-banner');
  const sNameInput = container.querySelector('#s8-season-name');
  const sStartInput = container.querySelector('#s8-season-start');
  const sEndInput = container.querySelector('#s8-season-end');
  const sMultInput = container.querySelector('#s8-season-multiplier');

  seasonFormEl?.addEventListener('submit', (e) => {
    e.preventDefault();
    clearFieldErrors(seasonFormEl);
    clearErrorBanner(seasonBannerEl);

    const name = sNameInput.value.trim();
    const startDate = sStartInput.value;
    const endDate = sEndInput.value;
    const priceMultiplier = Number(sMultInput.value);

    // Sync uiState so inputs are preserved across errors
    uiState.seasonForm = {
      name: sNameInput.value,
      startDate,
      endDate,
      priceMultiplier: sMultInput.value,
    };

    if (!name) {
      renderErrorBanner(seasonBannerEl, {
        code: 'SEASON_NAME_REQUIRED',
        title: 'Thiếu thông tin mùa giá',
        message: 'Vui lòng nhập tên mùa giá trước khi lưu.',
      });
      setFieldError('s8-season-name', 'Tên mùa giá không được để trống.', seasonFormEl);
      return;
    }

    if (!Number.isFinite(priceMultiplier) || priceMultiplier <= 0) {
      renderErrorBanner(seasonBannerEl, {
        code: 'INVALID_MULTIPLIER',
        title: 'Hệ số giá không hợp lệ',
        message: 'Hệ số giá (priceMultiplier) phải là số dương lớn hơn 0.',
      });
      setFieldError('s8-season-multiplier', 'Nhập hệ số > 0 (VD: 1.15).', seasonFormEl);
      return;
    }

    try {
      new DateRange(startDate, endDate);
    } catch (err) {
      renderErrorBanner(seasonBannerEl, {
        code: 'INVALID_SEASON_RANGE',
        title: 'Khoảng ngày mùa giá không hợp lệ (BR-01)',
        message: err.message,
      });
      setFieldError('s8-season-start', 'Kiểm tra ngày bắt đầu.', seasonFormEl);
      setFieldError('s8-season-end', 'Ngày kết thúc phải lớn hơn ngày bắt đầu.', seasonFormEl);
      return;
    }

    const currentState = ctx.getState();
    const engine = new PricingEngine({ seasons: currentState.seasons || [] });
    const candidate = { name, startDate, endDate, priceMultiplier };
    const overlapCheck = engine.validateSeasonNoOverlap(candidate, currentState.seasons || []);

    if (!overlapCheck.valid) {
      renderErrorBanner(seasonBannerEl, {
        code: 'SEASON_OVERLAP',
        title: 'Chồng lấn khoảng ngày mùa giá (BR-01 / UC-09)',
        message: overlapCheck.message,
      });
      setFieldError('s8-season-start', 'Khoảng ngày giao nhau với mùa hiện có.', seasonFormEl);
      setFieldError('s8-season-end', 'Chọn khoảng ngày khác không chồng lấn.', seasonFormEl);
      return;
    }

    const newSeasonId = `SEA-${Date.now().toString().slice(-5)}`;
    uiState.seasonForm.name = '';
    ctx.commit((draft) => {
      draft.seasons.push({
        seasonId: newSeasonId,
        name,
        startDate,
        endDate,
        priceMultiplier,
      });
    });

    showToast(`Đã thêm mùa giá "${name}" [${startDate}, ${endDate}) với hệ số ${priceMultiplier.toFixed(2)}x.`, 'success', {
      title: 'Thêm Season thành công',
    });
  });

  // Bind Delete Season
  container.querySelectorAll('.s8-delete-season').forEach((btn) => {
    btn.addEventListener('click', () => {
      const seasonId = btn.getAttribute('data-season-id');
      const target = (ctx.getState().seasons || []).find((s) => s.seasonId === seasonId);
      if (!target) return;

      ctx.commit((draft) => {
        draft.seasons = draft.seasons.filter((s) => s.seasonId !== seasonId);
      });
      showToast(`Đã xóa mùa giá "${target.name}".`, 'info', { title: 'Đã xóa Season' });
    });
  });

  // Bind Save RatePlan weekendMultiplier
  container.querySelectorAll('.s8-save-rateplan').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rpId = btn.getAttribute('data-rateplan-id');
      const inputEl = container.querySelector(
        `.s8-rp-weekend-input[data-rateplan-id="${CSS.escape(rpId)}"]`
      );
      if (!inputEl) return;

      const val = Number(inputEl.value);
      if (!Number.isFinite(val) || val <= 0) {
        inputEl.classList.add('is-invalid');
        showToast('Hệ số cuối tuần phải là số dương > 0.', 'error', { title: 'Lỗi RatePlan' });
        return;
      }
      inputEl.classList.remove('is-invalid');

      ctx.commit((draft) => {
        const plan = draft.ratePlans.find((r) => r.ratePlanId === rpId);
        if (plan) {
          plan.weekendMultiplier = Math.round(val * 100) / 100;
        }
      });

      showToast(`Đã cập nhật hệ số cuối tuần thành ${val.toFixed(2)}x.`, 'success', {
        title: 'Cập nhật RatePlan',
      });
    });
  });

  // Bind DateRange.overlaps() Tester
  const ovA1 = container.querySelector('#s8-ov-a1');
  const ovB1 = container.querySelector('#s8-ov-b1');
  const ovA2 = container.querySelector('#s8-ov-a2');
  const ovB2 = container.querySelector('#s8-ov-b2');

  const syncOverlaps = () => {
    uiState.overlapsTester = {
      a1: ovA1.value,
      b1: ovB1.value,
      a2: ovA2.value,
      b2: ovB2.value,
    };
    renderOverlapsTesterResult(container);
  };

  [ovA1, ovB1, ovA2, ovB2].forEach((input) => {
    input?.addEventListener('change', syncOverlaps);
    input?.addEventListener('input', syncOverlaps);
  });

  container.querySelectorAll('.s8-ov-preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      ovA1.value = btn.getAttribute('data-a1');
      ovB1.value = btn.getAttribute('data-b1');
      ovA2.value = btn.getAttribute('data-a2');
      ovB2.value = btn.getAttribute('data-b2');
      syncOverlaps();
    });
  });
}
