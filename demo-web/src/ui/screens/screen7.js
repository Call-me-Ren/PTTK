import { renderScreenStub } from '../UiUtils.js';

export const meta = {
  id: 'screen-7',
  numberLabel: '07',
  moduleName: 'screen7.js',
  navTitle: 'Buồng phòng & Hồ sơ Khách',
  subtitle: 'Bảng điều phối Housekeeping (SMD-01) và quản lý hồ sơ CCCD/Passport + lịch sử lưu trú của khách',
  cluster: 'Cụm 4: Buồng phòng & Khách hàng',
  owner: 'Nguyễn Hoài Quân',
  useCases: ['UC-07', 'UC-08'],
  rules: ['BR-10', 'BR-11', 'SMD-01'],
  description:
    'Cập nhật trạng thái buồng phòng theo vòng đời SMD-01 (TRONG_BAN -> DANG_DON -> TRONG_SACH, BAO_TRI, chặn chuyển trực tiếp CO_KHACH -> BAO_TRI), xem nhật ký buồng phòng và tra cứu/cập nhật hồ sơ khách lưu trú.',
};

export function render(container, ctx) {
  renderScreenStub(container, ctx, meta);
}
