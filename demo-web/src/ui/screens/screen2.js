import { renderScreenStub } from '../UiUtils.js';

export const meta = {
  id: 'screen-2',
  numberLabel: '02',
  moduleName: 'screen2.js',
  navTitle: 'Quản lý Đặt phòng (Sửa/Hủy/No-show)',
  subtitle: 'Tra cứu đơn đặt phòng, sửa lịch lưu trú, hủy đơn tính phí theo bậc & quét quá hạn 15p / 18:00 No-show',
  cluster: 'Cụm 1: Đặt phòng & Khuyến mãi',
  owner: 'Đặng Phú Thành',
  useCases: ['UC-02'],
  rules: ['BR-03', 'BR-04', 'BR-05', 'SMD-02'],
  description:
    'Theo dõi danh sách Booking (TAM_GIU, DA_XAC_NHAN, DA_NHAN_PHONG, DA_TRA_PHONG, DA_HUY, KHONG_DEN), sửa ngày/hạng phòng loại trừ chính đơn đang sửa, hủy đặt phòng theo bậc hoàn cọc (>=7 ngày, 3-6 ngày, <3 ngày) và quét quá hạn tự động.',
};

export function render(container, ctx) {
  renderScreenStub(container, ctx, meta);
}
