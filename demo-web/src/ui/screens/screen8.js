import { renderScreenStub } from '../UiUtils.js';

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

export function render(container, ctx) {
  renderScreenStub(container, ctx, meta);
}
