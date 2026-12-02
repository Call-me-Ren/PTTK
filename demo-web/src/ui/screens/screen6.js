import { renderScreenStub } from '../UiUtils.js';

export const meta = {
  id: 'screen-6',
  numberLabel: '06',
  moduleName: 'screen6.js',
  navTitle: 'Trả phòng, Thanh toán & Hóa đơn',
  subtitle: 'Đối soát Folio, tính phụ thu Late Check-out (BR-07), thanh toán 3 phương thức & xuất Hóa đơn VAT',
  cluster: 'Cụm 3: Dịch vụ & Thanh toán',
  owner: 'Võ Huỳnh Thanh Tâm',
  useCases: ['UC-06'],
  rules: ['BR-07', 'BR-12'],
  description:
    'Xem trước bảng kê tất toán kèm phụ thu Trả phòng muộn sau 12:00 (30%/50%/100%), chọn phương thức thanh toán đa hình (Thẻ / Chuyển khoản / Tiền mặt), đảm bảo balanceDue == 0 (BR-12), xuất Invoice và chuyển Room sang TRONG_BAN.',
};

export function render(container, ctx) {
  renderScreenStub(container, ctx, meta);
}
