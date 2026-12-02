import { renderScreenStub } from '../UiUtils.js';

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

export function render(container, ctx) {
  renderScreenStub(container, ctx, meta);
}
