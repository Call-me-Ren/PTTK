import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  createSeedData,
  RoomStatus,
  BookingStatus,
  PaymentStatus,
  PaymentType,
} from '../src/domain/SeedData.js';
import { DateRange } from '../src/domain/DateRange.js';
import { FolioService } from '../src/domain/FolioService.js';
import { HousekeepingService } from '../src/domain/HousekeepingService.js';
import { GuestService } from '../src/domain/GuestService.js';
import { ReportService } from '../src/domain/ReportService.js';
import { LocalStore } from '../src/store/LocalStore.js';

describe('FolioService (UC-05 Dịch vụ phát sinh, BR-06/BR-07 Early/Late, UC-06 Check-out & BR-12)', () => {
  const folioService = new FolioService();

  it('addServiceCharge ghi nhận đúng FolioCharge, đóng băng unitPrice và cập nhật totalServiceCharge + balanceDue', () => {
    const state = createSeedData();
    // STAY-001 (FL-001): totalRoom=1,530,000 | totalService=100,000 | deposit=459,000 | balanceDue=1,171,000
    const res = folioService.addServiceCharge(
      state,
      'STAY-001',
      'SRV-03', // Bia lon 50,000đ
      3,
      'Giao thêm lên phòng tối',
      '2026-12-02T20:15:00'
    );

    assert.equal(res.charge.folioId, 'FL-001');
    assert.equal(res.charge.serviceId, 'SRV-03');
    assert.equal(res.charge.chargeType, 'SERVICE');
    assert.equal(res.charge.unitPrice, 50_000);
    assert.equal(res.charge.quantity, 3);
    assert.equal(res.charge.subTotal, 150_000);
    assert.equal(res.charge.chargedAt, '2026-12-02T20:15:00');
    assert.match(res.charge.description, /Giao thêm lên phòng tối/);

    // Kiểm tra đóng băng giá nếu bảng giá Service đổi sau đó
    const biaService = state.services.find((s) => s.serviceId === 'SRV-03');
    biaService.unitPrice = 99_000;
    assert.equal(res.charge.subTotal, 150_000);

    // Kiểm tra tổng trên Folio
    assert.equal(res.folio.totalServiceCharge, 250_000); // 100k + 150k
    assert.equal(res.folio.balanceDue, 1_321_000); // 1,171k + 150k
  });

  it('từ chối addServiceCharge khi quantity <= 0, dịch vụ không tồn tại hoặc Stay đã Check-out', () => {
    const state = createSeedData();

    assert.throws(
      () => folioService.addServiceCharge(state, 'STAY-001', 'SRV-01', 0),
      /số nguyên lớn hơn 0/
    );
    assert.throws(
      () => folioService.addServiceCharge(state, 'STAY-001', 'SRV-01', -2),
      /số nguyên lớn hơn 0/
    );
    assert.throws(
      () => folioService.addServiceCharge(state, 'STAY-001', 'SRV-01', 1.5),
      /số nguyên lớn hơn 0/
    );
    assert.throws(
      () => folioService.addServiceCharge(state, 'STAY-001', 'SRV-KHONG-TON-TAI', 1),
      /không tồn tại/
    );

    // Chặn thêm dịch vụ vào STAY-000 đã Check-out sẵn trong SeedData
    assert.throws(
      () => folioService.addServiceCharge(state, 'STAY-000', 'SRV-01', 1),
      /đã kết thúc|DANG_O/
    );
  });

  it('previewCheckOut tính chính xác phụ thu Late Check-out (BR-07) kết hợp phụ thu Early Check-in (BR-06) mà không làm biến đổi state', () => {
    const state = createSeedData();
    // STAY-002: Superior (850k), checkIn 2026-12-01 -> checkOut 2026-12-05
    // Đêm cuối 2026-12-04 là Thứ Sáu + Mùa thấp điểm (0.85) + Cuối tuần (1.20) = 850,000 * 0.85 * 1.20 = 867,000đ
    // Giả lập STAY-002 từng ghi nhận phụ thu Early Check-in (30% đêm đầu 722,500 = 216,750đ)
    const earlyFee = 216_750;
    state.folioCharges.push({
      chargeId: 'FC-EARLY-TEST',
      folioId: 'FL-002',
      serviceId: null,
      chargeType: 'EARLY_CHECKIN',
      description: 'Phụ thu nhận phòng sớm 10:30 (30%)',
      quantity: 1,
      unitPrice: earlyFee,
      subTotal: earlyFee,
      chargedAt: '2026-12-01T10:30:00',
    });
    const fl2 = state.folios.find((f) => f.folioId === 'FL-002');
    fl2.totalServiceCharge += earlyFee;
    fl2.balanceDue += earlyFee;

    const beforeBalance = fl2.balanceDue;
    const beforeChargesLen = state.folioCharges.length;

    // 1. Trả đúng giờ 12:00 -> Late fee = 0, earlyLateFee chỉ gồm Early Check-in
    const onTime = folioService.previewCheckOut(state, 'STAY-002', '2026-12-05T12:00:00');
    assert.equal(onTime.lastNightPrice, 867_000);
    assert.equal(onTime.lateCheckOutFee, 0);
    assert.equal(onTime.earlyCheckInFee, earlyFee);
    assert.equal(onTime.earlyLateFee, earlyFee);
    assert.equal(onTime.totalServiceCharge, 350_000);
    assert.equal(onTime.totalRoomCharge, 3_034_500);
    assert.equal(onTime.depositDeducted, 910_350);
    assert.equal(onTime.balanceDue, 3_034_500 + 350_000 + earlyFee - 910_350);

    // 2. Trả 13:30 (sau 12:00 - 15:00) -> Late fee = 30% của 867,000 = 260,100đ
    const late30 = folioService.previewCheckOut(state, 'STAY-002', '2026-12-05T13:30:00');
    assert.equal(late30.lateCheckOutFee, 260_100);
    assert.equal(late30.earlyLateFee, earlyFee + 260_100);

    // 3. Trả 16:00 (sau 15:00 - 18:00) -> Late fee = 50% của 867,000 = 433,500đ
    const late50 = folioService.previewCheckOut(state, 'STAY-002', '2026-12-05T16:00:00');
    assert.equal(late50.lateCheckOutFee, 433_500);

    // 4. Trả 19:00 (sau 18:00) -> Late fee = 100% của 867,000 = 867,000đ
    const late100 = folioService.previewCheckOut(state, 'STAY-002', '2026-12-05T19:00:00');
    assert.equal(late100.lateCheckOutFee, 867_000);
    assert.equal(
      late100.balanceDue,
      3_034_500 + 350_000 + earlyFee + 867_000 - 910_350
    );

    // 5. Hỗ trợ truyền giờ ngắn '15:01' -> tự ghép với checkOutDate ('2026-12-05T15:01:00')
    const shortTime = folioService.previewCheckOut(state, 'STAY-002', '15:01');
    assert.equal(shortTime.checkOutDateTime, '2026-12-05T15:01:00');
    assert.equal(shortTime.lateCheckOutFee, 433_500);

    // Đảm bảo previewCheckOut không thay đổi dữ liệu gốc
    assert.equal(fl2.balanceDue, beforeBalance);
    assert.equal(state.folioCharges.length, beforeChargesLen);
    assert.equal(fl2.status, 'OPEN');
  });

  it('checkOut thành công với 3 phương thức thanh toán (THE, CHUYEN_KHOAN, TIEN_MAT), xuất Invoice, đóng Stay/Booking, Room -> TRONG_BAN và chặn thêm dịch vụ sau Check-out', () => {
    const state = createSeedData();

    // Case 1: STAY-001 thanh toán bằng THE (14:00 -> Late 30% của 510,000 = 153,000đ)
    // STAY-001: Room 1,530,000 + Service 100,000 + Late 153,000 - Deposit 459,000 = 1,324,000đ
    const out1 = folioService.checkOut(state, 'STAY-001', 'THE', '2026-12-04T14:00:00', {
      cardBrand: 'MASTERCARD',
      maskedCardNumber: '**** **** **** 8888',
    });

    assert.equal(out1.folio.status, 'SETTLED');
    assert.equal(out1.folio.balanceDue, 0);
    assert.equal(out1.payment.paymentType, PaymentType.CARD);
    assert.equal(out1.payment.status, PaymentStatus.SUCCEEDED);
    assert.equal(out1.payment.amount, 1_324_000);
    assert.equal(out1.payment.cardBrand, 'MASTERCARD');

    // Invoice: grandTotal = 1,530,000 + 100,000 + 153,000 = 1,783,000
    assert.equal(out1.invoice.folioId, 'FL-001');
    assert.equal(out1.invoice.grandTotal, 1_783_000);
    assert.equal(out1.invoice.totalAmount + out1.invoice.taxAmount, out1.invoice.grandTotal);

    // Trạng thái Stay, Booking, Room sau Check-out
    assert.equal(out1.stay.checkOutTime, '2026-12-04T14:00:00');
    assert.equal(out1.booking.status, BookingStatus.DA_TRA_PHONG);
    assert.equal(out1.room.status, RoomStatus.TRONG_BAN);

    // Chặn thêm dịch vụ ngay sau khi STAY-001 đã Check-out
    assert.throws(
      () => folioService.addServiceCharge(state, 'STAY-001', 'SRV-01', 1),
      /đã kết thúc|DANG_O/
    );

    // Case 2: STAY-003 thanh toán bằng CHUYEN_KHOAN (trả đúng giờ 11:00)
    // FL-003: Room 3,264,000 + Service 300,000 - Deposit 3,264,000 = 300,000đ
    const out2 = folioService.checkOut(
      state,
      'STAY-003',
      'CHUYEN_KHOAN',
      '2026-12-05T11:00:00',
      { bankCode: 'TCB' }
    );
    assert.equal(out2.folio.balanceDue, 0);
    assert.equal(out2.payment.paymentType, PaymentType.BANK_TRANSFER);
    assert.equal(out2.payment.bankCode, 'TCB');
    assert.equal(out2.payment.amount, 300_000);
    assert.equal(out2.room.status, RoomStatus.TRONG_BAN);
    assert.equal(out2.booking.status, BookingStatus.DA_TRA_PHONG);

    // Case 3: STAY-004 (có mã giảm giá WELCOME10: 306,000đ) thanh toán bằng TIEN_MAT, có tiền thối lại
    // FL-004: Room 3,060,000 + Service 0 - Deposit 826,200 - Discount 306,000 = 1,927,800đ
    const out3 = folioService.checkOut(
      state,
      'STAY-004',
      'TIEN_MAT',
      '2026-12-03T10:30:00',
      { receivedAmount: 2_000_000, cashierName: 'Võ Huỳnh Thanh Tâm' }
    );
    assert.equal(out3.folio.balanceDue, 0);
    assert.equal(out3.payment.paymentType, PaymentType.CASH);
    assert.equal(out3.payment.amount, 1_927_800);
    assert.equal(out3.payment.receivedAmount, 2_000_000);
    assert.equal(out3.payment.changeAmount, 72_200);
    assert.equal(out3.invoice.grandTotal, 3_060_000 - 306_000); // 2,754,000
    assert.equal(out3.booking.status, BookingStatus.DA_TRA_PHONG);
    assert.equal(out3.room.status, RoomStatus.TRONG_BAN);
  });

  it('tuân thủ BR-12: chặn Check-out khi thanh toán thất bại hoặc tiền thu chưa đưa balanceDue về 0, và cho phép thử lại thành công', () => {
    const state = createSeedData();
    const stayBefore = state.stays.find((s) => s.stayId === 'STAY-001');
    const bookingBefore = state.bookings.find((b) => b.bookingId === 'BK-001');
    const roomBefore = state.rooms.find((r) => r.roomId === 'RM-101');
    const folioBefore = state.folios.find((f) => f.folioId === 'FL-001');

    // 1. Giả lập cổng thanh toán thẻ thất bại
    assert.throws(
      () =>
        folioService.checkOut(state, 'STAY-001', 'THE', '2026-12-04T15:30:00', {
          simulatePaymentFailure: true,
        }),
      /BR-12|thất bại/
    );

    // Stay, Booking, Room, Folio giữ nguyên chưa đóng
    assert.equal(stayBefore.checkOutTime, null);
    assert.equal(bookingBefore.status, BookingStatus.DA_NHAN_PHONG);
    assert.equal(roomBefore.status, RoomStatus.CO_KHACH);
    assert.equal(folioBefore.status, 'OPEN');
    assert.ok(folioBefore.balanceDue > 0);
    assert.equal(state.invoices.length, 1); // Chỉ có INV-000 ban đầu
    assert.ok(state.payments.some((p) => p.folioId === 'FL-001' && p.status === PaymentStatus.FAILED));

    // 2. Khách đưa tiền mặt không đủ balanceDue -> chặn
    assert.throws(
      () =>
        folioService.checkOut(state, 'STAY-001', 'TIEN_MAT', '2026-12-04T15:30:00', {
          receivedAmount: 500_000,
        }),
      /BR-12|chưa đủ/
    );
    assert.equal(stayBefore.checkOutTime, null);
    assert.equal(roomBefore.status, RoomStatus.CO_KHACH);

    // 3. Phương thức thanh toán không hợp lệ -> chặn
    assert.throws(
      () => folioService.checkOut(state, 'STAY-001', 'CRYPTO', '2026-12-04T15:30:00'),
      /không hợp lệ/
    );

    // 4. Thử lại thanh toán thành công ngay sau lỗi -> tất toán chuẩn xác, không bị nhân đôi phụ thu
    const retryOut = folioService.checkOut(
      state,
      'STAY-001',
      'TIEN_MAT',
      '2026-12-04T15:30:00'
    );
    assert.equal(retryOut.folio.balanceDue, 0);
    assert.equal(retryOut.folio.status, 'SETTLED');
    assert.equal(retryOut.summary.lateCheckOutFee, 255_000); // 50% của 510,000
    assert.equal(retryOut.room.status, RoomStatus.TRONG_BAN);
    assert.equal(retryOut.booking.status, BookingStatus.DA_TRA_PHONG);
  });
});

describe('HousekeepingService (SMD-01, BR-11 & UC-07 Vòng đời Buồng phòng)', () => {
  const hkService = new HousekeepingService();

  it('thực hiện đúng vòng đời dọn buồng TRONG_BAN -> DANG_DON -> TRONG_SACH và ghi housekeepingLogs', () => {
    const state = createSeedData();
    // RM-102 đang ở trạng thái TRONG_BAN
    const step1 = hkService.changeRoomStatus(
      state,
      'RM-102',
      RoomStatus.DANG_DON,
      'Bắt đầu thay ga giường & vệ sinh phòng 102',
      'Nguyễn Hoài Quân',
      '2026-12-02T13:00:00'
    );
    assert.equal(step1.room.status, RoomStatus.DANG_DON);
    assert.equal(step1.log.previousStatus, RoomStatus.TRONG_BAN);
    assert.equal(step1.log.newStatus, RoomStatus.DANG_DON);
    assert.equal(step1.log.staffName, 'Nguyễn Hoài Quân');

    const step2 = hkService.changeRoomStatus(
      state,
      'RM-102',
      RoomStatus.TRONG_SACH,
      'Đã kiểm tra đạt chuẩn',
      'Nguyễn Hoài Quân',
      '2026-12-02T13:45:00'
    );
    assert.equal(step2.room.status, RoomStatus.TRONG_SACH);
    assert.equal(step2.log.previousStatus, RoomStatus.DANG_DON);
    assert.equal(step2.log.newStatus, RoomStatus.TRONG_SACH);

    const logsFor102 = hkService.getHousekeepingLogs(state, 'RM-102');
    assert.equal(logsFor102.length, 3); // 1 log Check-out có sẵn + 2 log vừa ghi
  });

  it('hỗ trợ nhánh Bảo trì (TRONG_SACH/TRONG_BAN/DANG_DON -> BAO_TRI -> TRONG_BAN/TRONG_SACH) và đồng bộ totalActiveRooms', () => {
    const state = createSeedData();
    const stdType = state.roomTypes.find((rt) => rt.roomTypeId === 'RT-STD');
    const dlxType = state.roomTypes.find((rt) => rt.roomTypeId === 'RT-DLX');

    assert.equal(stdType.totalActiveRooms, 6);
    assert.equal(dlxType.totalActiveRooms, 4); // RM-305 đang BAO_TRI

    // TRONG_SACH -> BAO_TRI (RM-104)
    hkService.changeRoomStatus(state, 'RM-104', RoomStatus.BAO_TRI, 'Sửa vòi sen');
    assert.equal(stdType.totalActiveRooms, 5);

    // TRONG_BAN -> BAO_TRI (RM-102)
    hkService.changeRoomStatus(state, 'RM-102', RoomStatus.BAO_TRI, 'Thay khóa cửa');
    assert.equal(stdType.totalActiveRooms, 4);

    // DANG_DON -> BAO_TRI (RM-103)
    hkService.changeRoomStatus(state, 'RM-103', RoomStatus.BAO_TRI, 'Phát hiện rỉ nước khi dọn');
    assert.equal(stdType.totalActiveRooms, 3);

    // BAO_TRI -> TRONG_BAN (RM-305)
    hkService.changeRoomStatus(state, 'RM-305', RoomStatus.TRONG_BAN, 'Sửa xong điều hòa, chờ dọn');
    assert.equal(dlxType.totalActiveRooms, 5);

    // BAO_TRI -> TRONG_SACH (RM-104)
    hkService.changeRoomStatus(state, 'RM-104', RoomStatus.TRONG_SACH, 'Sửa nhẹ xong, phòng sạch');
    assert.equal(stdType.totalActiveRooms, 4);
  });

  it('CHẶN chuyển trực tiếp CO_KHACH -> BAO_TRI và các chuyển đổi trái SMD-01', () => {
    const state = createSeedData();
    const initialLogsCount = state.housekeepingLogs.length;

    // RM-101 đang CO_KHACH -> chặn chuyển sang BAO_TRI (UC-07 3c & BR-11)
    assert.throws(
      () =>
        hkService.changeRoomStatus(
          state,
          'RM-101',
          RoomStatus.BAO_TRI,
          'Hỏng máy lạnh khi khách đang ở'
        ),
      /CO_KHACH|đang có khách|Đổi phòng/
    );
    assert.equal(state.rooms.find((r) => r.roomId === 'RM-101').status, RoomStatus.CO_KHACH);

    // Chặn các bước tắt/ngược chiều trái SMD-01
    assert.throws(
      () => hkService.changeRoomStatus(state, 'RM-102', RoomStatus.TRONG_SACH), // TRONG_BAN -> TRONG_SACH bỏ qua DANG_DON
      /SMD-01|không hợp lệ/
    );
    assert.throws(
      () => hkService.changeRoomStatus(state, 'RM-103', RoomStatus.TRONG_BAN), // DANG_DON -> TRONG_BAN
      /SMD-01|không hợp lệ/
    );
    assert.throws(
      () => hkService.changeRoomStatus(state, 'RM-101', RoomStatus.TRONG_BAN), // CO_KHACH -> TRONG_BAN không qua check-out
      /CO_KHACH|đang có khách/
    );
    assert.throws(
      () => hkService.changeRoomStatus(state, 'RM-104', RoomStatus.TRONG_SACH), // Cùng trạng thái
      /hiện đang ở trạng thái/
    );

    // Không ghi log khi chuyển đổi bị chặn
    assert.equal(state.housekeepingLogs.length, initialLogsCount);
  });
});

describe('GuestService (UC-08 Quản lý hồ sơ khách, BR-10 Khai báo lưu trú & Lịch sử Stay)', () => {
  const guestService = new GuestService();

  it('kiểm tra hợp lệ idNumber / idType / fullName cho khai báo lưu trú Công an (BR-10)', () => {
    const validCccd = guestService.validateGuestIdentity({
      fullName: 'Nguyễn Thị Lan',
      idType: 'CCCD',
      idNumber: '079300011223',
      nationality: 'Việt Nam',
      phone: '0901122334',
    });
    assert.equal(validCccd.valid, true);

    const validPassport = guestService.validateGuestIdentity({
      fullName: 'David Beckham',
      idType: 'PASSPORT',
      idNumber: 'UK9988776',
      nationality: 'United Kingdom',
    });
    assert.equal(validPassport.valid, true);

    // CCCD không đủ 12 số
    const badCccd = guestService.validateGuestIdentity({
      fullName: 'Nguyễn Văn B',
      idType: 'CCCD',
      idNumber: '079300011',
      nationality: 'Việt Nam',
    });
    assert.equal(badCccd.valid, false);
    assert.ok(badCccd.errors.idNumber);

    // Họ tên rỗng / chỉ chứa số
    const badName = guestService.validateGuestIdentity({
      fullName: '12345',
      idType: 'CCCD',
      idNumber: '079300011223',
    });
    assert.equal(badName.valid, false);
    assert.ok(badName.errors.fullName);

    // Hộ chiếu thiếu quốc tịch hoặc sai định dạng
    const badPassport = guestService.validateGuestIdentity({
      fullName: 'Kim Min',
      idType: 'PASSPORT',
      idNumber: '123',
      nationality: '',
    });
    assert.equal(badPassport.valid, false);
    assert.ok(badPassport.errors.idNumber);
    assert.ok(badPassport.errors.nationality);
  });

  it('tìm kiếm (có dấu/không dấu), tạo mới, cập nhật Guest, chống trùng idNumber và lấy lịch sử Stay', () => {
    const state = createSeedData();

    // Tìm kiếm không dấu & theo CCCD
    const foundByName = guestService.searchGuests(state, 'nguyen van an');
    assert.equal(foundByName.length, 1);
    assert.equal(foundByName[0].guestId, 'G-01');
    assert.equal(foundByName[0].stayCount, 2); // STAY-001 và STAY-000

    const foundByPassport = guestService.searchGuests(state, 'P88492011');
    assert.equal(foundByPassport.length, 1);
    assert.equal(foundByPassport[0].guestId, 'G-03');

    // Tạo mới Guest hợp lệ
    const created = guestService.createGuest(state, {
      fullName: 'Đỗ Minh Khoa',
      phone: '0918223344',
      email: 'khoa.do@example.com',
      idType: 'CCCD',
      idNumber: '079201055667',
      nationality: 'Việt Nam',
      guestType: 'KHACH_LE',
    });
    assert.equal(created.guestId, 'G-07');
    assert.equal(state.guests.length, 7);

    // Chặn trùng số CCCD với G-01
    assert.throws(
      () =>
        guestService.createGuest(state, {
          fullName: 'Người trùng CCCD',
          phone: '0909999888',
          idType: 'CCCD',
          idNumber: '079200012345',
        }),
      /tồn tại|trùng/
    );

    // Cập nhật thông tin Guest
    const updated = guestService.updateGuest(state, 'G-07', {
      fullName: 'Đỗ Minh Khoa (VIP)',
      guestType: 'KHACH_DOAN',
    });
    assert.equal(updated.fullName, 'Đỗ Minh Khoa (VIP)');
    assert.equal(updated.guestType, 'KHACH_DOAN');

    // Chặn trùng số CCCD khi updateGuest sang CCCD của khách khác
    assert.throws(
      () => guestService.updateGuest(state, 'G-07', { idNumber: '079200012345' }),
      /trùng/
    );

    // Lấy lịch sử Stay của G-01
    const history = guestService.getGuestStayHistory(state, 'G-01');
    assert.equal(history.length, 2);
    assert.equal(history[0].stayId, 'STAY-001'); // Mới nhất trước
    assert.equal(history[0].status, 'DANG_O');
    assert.equal(history[0].roomNumber, '101');
    assert.equal(history[1].stayId, 'STAY-000');
    assert.equal(history[1].status, 'DA_TRA_PHONG');
    assert.equal(history[1].roomNumber, '102');
    assert.equal(history[1].totalAmount, 1_162_000);
  });
});

describe('ReportService (UC-10 Công suất phòng, Doanh thu phòng/dịch vụ, Tỷ lệ hủy & No-show)', () => {
  const reportService = new ReportService();
  const folioService = new FolioService();

  it('tính chính xác Occupancy Rate (%) theo khoảng ngày và lọc theo RoomType', () => {
    const state = createSeedData();
    // Khoảng [2026-12-01, 2026-12-05) = 4 đêm
    // 19 phòng active (20 phòng trừ RM-305 BAO_TRI) => 19 * 4 = 76 room-nights
    // STAY-001 (3 đêm) + STAY-002 (4 đêm) + STAY-003 (3 đêm) + STAY-004 (2 đêm) = 12 đêm
    // Occupancy Rate = 12 / 76 * 100 = 15.79%
    const reportAll = reportService.generateReport(state, '2026-12-01', '2026-12-05');
    assert.equal(reportAll.availableRoomNights, 76);
    assert.equal(reportAll.occupiedRoomNights, 12);
    assert.equal(reportAll.occupancyRate, 15.79);

    // Lọc riêng RT-STD (6 phòng * 4 đêm = 24, STAY-001 ở 3 đêm => 12.5%)
    const reportStd = reportService.getOccupancyReport(state, '2026-12-01', '2026-12-05', {
      roomTypeId: 'RT-STD',
    });
    assert.equal(reportStd.availableRoomNights, 24);
    assert.equal(reportStd.occupiedRoomNights, 3);
    assert.equal(reportStd.occupancyRate, 12.5);

    // Lọc riêng RT-DLX (4 phòng active * 4 đêm = 16, STAY-003 ở 3 đêm => 18.75%)
    const reportDlx = reportService.getOccupancyReport(state, '2026-12-01', '2026-12-05', {
      roomTypeId: 'RT-DLX',
    });
    assert.equal(reportDlx.availableRoomNights, 16);
    assert.equal(reportDlx.occupiedRoomNights, 3);
    assert.equal(reportDlx.occupancyRate, 18.75);

    // Khoảng ngày sai (start >= end) bị từ chối theo BR-01
    assert.throws(
      () => reportService.generateReport(state, '2026-12-05', '2026-12-05'),
      /BR-01/
    );
  });

  it('tính chính xác Doanh thu phòng + dịch vụ (phân nhóm danh mục & thực thu) và Tỷ lệ hủy / No-show', () => {
    const state = createSeedData();

    // Bổ sung 1 booking DA_HUY và 1 booking KHONG_DEN trong tháng 12 để kiểm chứng tỷ lệ
    state.bookings.push(
      {
        bookingId: 'BK-008',
        bookingCode: 'BK-202612-008',
        guestId: 'G-02',
        roomTypeId: 'RT-STD',
        ratePlanId: 'RP-STD',
        promoId: null,
        checkInDate: '2026-12-02',
        checkOutDate: '2026-12-04',
        roomQuantity: 1,
        totalRoomCharge: 1_020_000,
        discountAmount: 0,
        depositAmount: 306_000,
        status: BookingStatus.DA_HUY,
        sourceChannel: 'WEBSITE',
        holdExpiresAt: null,
        createdAt: '2026-11-28T08:00:00',
      },
      {
        bookingId: 'BK-009',
        bookingCode: 'BK-202612-009',
        guestId: 'G-05',
        roomTypeId: 'RT-STD',
        ratePlanId: 'RP-STD',
        promoId: null,
        checkInDate: '2026-12-03',
        checkOutDate: '2026-12-05',
        roomQuantity: 1,
        totalRoomCharge: 1_020_000,
        discountAmount: 0,
        depositAmount: 306_000,
        status: BookingStatus.KHONG_DEN,
        sourceChannel: 'OTA_AGODA',
        holdExpiresAt: null,
        createdAt: '2026-11-29T09:00:00',
      }
    );

    // Thêm dịch vụ & tất toán STAY-001 để tăng doanh thu dịch vụ và thực thu
    folioService.addServiceCharge(state, 'STAY-001', 'SRV-08', 2, 'Buffet sáng', '2026-12-02T07:30:00'); // +300,000
    folioService.checkOut(state, 'STAY-001', 'TIEN_MAT', '2026-12-04T11:30:00');

    const report = reportService.generateReport(state, '2026-12-01', '2026-12-05');

    // Doanh thu phòng net (trừ discount 306k của BK-004): 10,888,500 - 306,000 = 10,582,500
    assert.equal(report.roomRevenue, 10_582_500);
    // Dịch vụ: FL-001 (100k + 300k) + FL-002 (350k) + FL-003 (300k) + FL-004 (0) = 1,050,000
    assert.equal(report.serviceRevenue, 1_050_000);
    assert.equal(report.totalRevenue, 11_632_500);
    assert.equal(report.revenue.serviceByCategory['Minibar'], 100_000);
    assert.equal(report.revenue.serviceByCategory['Nhà hàng'], 300_000);
    assert.equal(report.revenue.serviceByCategory['Spa / Khác'], 650_000);

    // Trong [2026-12-01, 2026-12-05) có 8 bookings (BK-001..BK-006 + BK-008 + BK-009):
    // 1 DA_HUY (12.5%), 1 KHONG_DEN (12.5%)
    assert.equal(report.bookingsStats.totalBookings, 8);
    assert.equal(report.bookingsStats.cancelledCount, 1);
    assert.equal(report.bookingsStats.noShowCount, 1);
    assert.equal(report.cancellationRate, 12.5);
    assert.equal(report.noShowRate, 12.5);
    assert.equal(report.bookingsStats.forfeitedNoShowDeposit, 306_000);

    // Khoảng trống dữ liệu -> trả 0% và 0đ, không NaN
    const emptyReport = reportService.generateReport(state, '2027-06-01', '2027-06-05');
    assert.equal(emptyReport.occupancyRate, 0);
    assert.equal(emptyReport.totalRevenue, 0);
    assert.equal(emptyReport.cancellationRate, 0);
    assert.equal(emptyReport.noShowRate, 0);
  });
});

describe('LocalStore (Lưu/tải localStorage & fallback in-memory Node.js + resetToSeedData)', () => {
  it('hoạt động với chế độ fallback in-memory trên Node.js (mặc định không truyền storage), lưu/tải & resetToSeedData()', () => {
    const key = 'test_hotel_memory_store_1';
    const storeA = new LocalStore({ storageKey: key });
    storeA.clear();

    assert.equal(storeA.getStorageMode(), 'memory');
    const state1 = storeA.load();
    assert.equal(state1.rooms.length, 20);
    assert.equal(state1.services.length, 13);

    // Biến đổi và lưu lại
    storeA.update((s) => {
      const rm104 = s.rooms.find((r) => r.roomId === 'RM-104');
      rm104.status = RoomStatus.BAO_TRI;
    });

    // Instance khác cùng storageKey đọc được thay đổi
    const storeB = new LocalStore({ storageKey: key, storage: null });
    const loadedB = storeB.load();
    assert.equal(
      loadedB.rooms.find((r) => r.roomId === 'RM-104').status,
      RoomStatus.BAO_TRI
    );

    // resetToSeedData khôi phục nguyên bản SeedData
    const resetState = storeB.resetToSeedData();
    assert.equal(
      resetState.rooms.find((r) => r.roomId === 'RM-104').status,
      RoomStatus.TRONG_SACH
    );
    assert.equal(
      storeA.load().rooms.find((r) => r.roomId === 'RM-104').status,
      RoomStatus.TRONG_SACH
    );
    storeA.clear();
  });

  it('hoạt động chuẩn xác với mock localStorage trên trình duyệt và tự phục hồi khi JSON hỏng', () => {
    const map = new Map();
    const mockLocalStorage = {
      getItem: (k) => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => map.set(k, String(v)),
      removeItem: (k) => map.delete(k),
    };

    const store = new LocalStore({
      storageKey: 'test_hotel_browser_store',
      storage: mockLocalStorage,
    });
    assert.equal(store.getStorageMode(), 'localStorage');

    const initial = store.load();
    assert.equal(initial.rooms.length, 20);
    assert.ok(map.has('test_hotel_browser_store'));

    // Giả lập JSON bị hỏng trong localStorage -> tự khôi phục SeedData
    mockLocalStorage.setItem('test_hotel_browser_store', '{broken-json');
    const recovered = store.load();
    assert.equal(recovered.rooms.length, 20);
    assert.equal(recovered.services.length, 13);

    // Lưu state mới và reset
    recovered.guests.push({
      guestId: 'G-TEMP',
      fullName: 'Khách tạm',
      phone: '0900000000',
      idType: 'CCCD',
      idNumber: '000000000000',
      nationality: 'Việt Nam',
      guestType: 'KHACH_LE',
    });
    store.save(recovered);
    assert.equal(store.load().guests.length, 7);

    const afterReset = store.resetToSeedData();
    assert.equal(afterReset.guests.length, 6);
  });
});
