import { renderScreenStub } from '../UiUtils.js';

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

export function render(container, ctx) {
  renderScreenStub(container, ctx, meta);
}
