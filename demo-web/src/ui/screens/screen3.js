import { renderScreenStub } from '../UiUtils.js';

export const meta = {
  id: 'screen-3',
  numberLabel: '03',
  moduleName: 'screen3.js',
  navTitle: 'Sơ đồ Phòng theo Ngày (Room Rack)',
  subtitle: 'Lịch lưới trực quan 20 phòng (101–403) theo tầng, ngày lưu trú & 5 trạng thái buồng phòng chuẩn',
  cluster: 'Cụm 2: Lễ tân & Lưu trú',
  owner: 'Nguyễn Trí Cường',
  useCases: ['UC-03', 'UC-04'],
  rules: ['BR-01', 'BR-02', 'BR-11'],
  description:
    'Màn hình trọng tâm dành cho Lễ tân: hiển thị Room Rack 20 phòng theo từng ngày trong khoảng lịch 7–30 ngày, phân tầng 1–4, màu sắc chuẩn trạng thái TRONG_SACH, CO_KHACH, TRONG_BAN, DANG_DON, BAO_TRI và lối tắt nhận phòng/đổi phòng/folio.',
};

export function render(container, ctx) {
  renderScreenStub(container, ctx, meta);
}
