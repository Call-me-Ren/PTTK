import { renderScreenStub } from '../UiUtils.js';

export const meta = {
  id: 'screen-4',
  numberLabel: '04',
  moduleName: 'screen4.js',
  navTitle: 'Nhận phòng, Đổi phòng & Lưu trú',
  subtitle: 'Gán phòng vật lý TRONG_SACH khi Check-in, đổi phòng kèm chênh lệch giá & khai báo lưu trú Công an (23:00 / 08:00)',
  cluster: 'Cụm 2: Lễ tân & Lưu trú',
  owner: 'Nguyễn Trí Cường',
  useCases: ['UC-03', 'UC-04'],
  rules: ['BR-06', 'BR-10', 'BR-11'],
  description:
    'Thực hiện Check-in từ Booking DA_XAC_NHAN sang Stay (tính phụ thu Early Check-in nếu trước 14:00), đổi phòng giữa các phòng TRONG_SACH và gửi Thông báo lưu trú tới Cổng Công an qua PoliceResidenceAdapter đúng hạn 23:00 / 08:00.',
};

export function render(container, ctx) {
  renderScreenStub(container, ctx, meta);
}
