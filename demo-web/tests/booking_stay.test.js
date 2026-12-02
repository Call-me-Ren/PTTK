import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { DateRange } from '../src/domain/DateRange.js';
import {
  createSeedData,
  RoomStatus,
  BookingStatus,
  PaymentStatus,
  PaymentType,
  SourceChannel,
} from '../src/domain/SeedData.js';
import { BookingService, OtaChannelAdapter } from '../src/domain/BookingService.js';
import { StayService } from '../src/domain/StayService.js';
import {
  ComplianceService,
  PoliceResidenceAdapter,
} from '../src/domain/ComplianceService.js';
import { FolioService } from '../src/domain/FolioService.js';
import { HousekeepingService } from '../src/domain/HousekeepingService.js';

function makeGuest(overrides = {}) {
  return {
    fullName: 'Trần Minh Khang',
    phone: '0909888777',
    email: 'khang.tran@example.com',
    idType: 'CCCD',
    idNumber: '079201009988',
    nationality: 'Việt Nam',
    guestType: 'KHACH_LE',
    ...overrides,
  };
}

describe('BookingService — Tồn kho, Anti-Overbooking (Web/OTA/Quầy) & Giữ chỗ 15 phút', () => {
  it('getAvailableCount() tính chính xác phòng hoạt động (trừ BAO_TRI) và trừ các Booking giữ chỗ chồng lấn DateRange', () => {
    const state = createSeedData();
    const svc = new BookingService();

    // RT-DLX có 5 phòng (301..305), phòng 305 BAO_TRI => 4 phòng hoạt động.
    // SeedData có BK-003 [12-02, 12-05) (DA_NHAN_PHONG) và BK-005 [12-02, 12-06) (DA_XAC_NHAN)
    assert.equal(
      svc.getAvailableCount(state, 'RT-DLX', new DateRange('2026-12-02', '2026-12-05')),
      2
    );

    // Check-out trùng ngày Check-in [12-05, 12-07): BK-003 [12-02, 12-05) KHÔNG chồng lấn, chỉ BK-005 [12-02, 12-06) chồng lấn => còn 3
    assert.equal(
      svc.getAvailableCount(state, 'RT-DLX', new DateRange('2026-12-05', '2026-12-07')),
      3
    );

    // RT-STD có 6 phòng hoạt động; BK-007 (11-28..11-30) là DA_TRA_PHONG nên không trừ, BK-001 (12-01..12-04) trừ 1 => còn 5
    assert.equal(
      svc.getAvailableCount(state, 'RT-STD', new DateRange('2026-12-02', '2026-12-04')),
      5
    );

    // Chuyển phòng 304 sang BAO_TRI => RT-DLX trên [12-02, 12-05) giảm ngay từ 2 xuống 1
    const rm304 = state.rooms.find((r) => r.roomId === 'RM-304');
    rm304.status = RoomStatus.BAO_TRI;
    assert.equal(
      svc.getAvailableCount(state, 'RT-DLX', new DateRange('2026-12-02', '2026-12-05')),
      1
    );
  });

  it('Chống overbooking giữa Website, OTA và Quầy lễ tân khi cùng đặt vào quỹ phòng cuối cùng (NFR-01)', () => {
    const state = createSeedData();
    const otaAdapter = new OtaChannelAdapter();
    const svc = new BookingService({ otaAdapter });

    // RT-FAM có 3 phòng (401, 402, 403). Khoảng [2026-12-10, 2026-12-12) chưa có booking nào => 3 phòng trống.
    const range = new DateRange('2026-12-10', '2026-12-12');
    assert.equal(svc.getAvailableCount(state, 'RT-FAM', range), 3);

    // 1. Khách đặt qua Website: 1 phòng
    const webRes = svc.createBooking(
      state,
      {
        roomTypeId: 'RT-FAM',
        ratePlanId: 'RP-STD',
        dateRange: range,
        roomQuantity: 1,
        sourceChannel: SourceChannel.WEBSITE,
        guestInfo: makeGuest({ idNumber: '079200001111' }),
      },
      '2026-12-02T10:00:00'
    );
    assert.equal(webRes.booking.status, BookingStatus.TAM_GIU);
    assert.equal(svc.getAvailableCount(state, 'RT-FAM', range), 2);

    // 2. Lễ tân đặt tại quầy: 1 phòng
    const deskRes = svc.createBooking(
      state,
      {
        roomTypeId: 'RT-FAM',
        ratePlanId: 'RP-STD',
        dateRange: range,
        roomQuantity: 1,
        sourceChannel: SourceChannel.RECEPTION,
        guestInfo: makeGuest({ fullName: 'Nguyễn Quầy', idNumber: '079200002222' }),
      },
      '2026-12-02T10:01:00'
    );
    assert.equal(deskRes.booking.status, BookingStatus.TAM_GIU);
    assert.equal(svc.getAvailableCount(state, 'RT-FAM', range), 1);

    // 3. Còn đúng 1 phòng cuối cùng: OTA Booking.com, Website và Quầy cùng cạnh tranh!
    // OTA syncFromOta đến trước -> chiếm phòng cuối cùng thành công
    const otaRes = svc.syncFromOta(
      state,
      {
        channel: 'BOOKING.COM',
        externalBookingId: 'BDC-998877',
        roomTypeCode: 'FAM',
        checkInDate: '2026-12-10',
        checkOutDate: '2026-12-12',
        roomQuantity: 1,
        guestName: 'Elena Rostova',
        guestPhone: '+447700900123',
        idType: 'PASSPORT',
        idNumber: 'GB88991122',
        nationality: 'UK',
      },
      '2026-12-02T10:02:00'
    );
    assert.equal(otaRes.booking.status, BookingStatus.DA_XAC_NHAN);
    assert.equal(otaRes.booking.sourceChannel, SourceChannel.OTA_BOOKING_COM);
    assert.equal(svc.getAvailableCount(state, 'RT-FAM', range), 0);

    // Website đặt tiếp -> bị chặn hoàn toàn
    assert.throws(
      () =>
        svc.createBooking(
          state,
          {
            roomTypeId: 'RT-FAM',
            dateRange: range,
            roomQuantity: 1,
            sourceChannel: SourceChannel.WEBSITE,
            guestInfo: makeGuest({ idNumber: '079200003333' }),
          },
          '2026-12-02T10:02:01'
        ),
      (err) => err.code === 'INSUFFICIENT_INVENTORY'
    );

    // OTA Agoda đẩy đơn về cùng ngày -> bị chặn qua cùng cơ chế kiểm tra tồn kho
    assert.throws(
      () =>
        svc.syncFromOta(
          state,
          {
            channel: 'AGODA',
            externalBookingId: 'AGD-554433',
            roomTypeId: 'RT-FAM',
            checkInDate: '2026-12-10',
            checkOutDate: '2026-12-12',
            roomQuantity: 1,
            guestName: 'Kim Min-jun',
            guestPhone: '+821012345678',
          },
          '2026-12-02T10:02:02'
        ),
      (err) => err.code === 'INSUFFICIENT_INVENTORY'
    );

    // Lễ tân đặt tại quầy cũng bị chặn
    assert.throws(
      () =>
        svc.createBooking(
          state,
          {
            roomTypeId: 'RT-FAM',
            dateRange: range,
            roomQuantity: 1,
            sourceChannel: SourceChannel.RECEPTION,
            guestInfo: makeGuest({ idNumber: '079200004444' }),
          },
          '2026-12-02T10:02:03'
        ),
      (err) => err.code === 'INSUFFICIENT_INVENTORY'
    );

    // Tổng số phòng đang giữ cho RT-FAM trong khoảng [12-10, 12-12) không bao giờ vượt 3
    const heldRooms = state.bookings
      .filter(
        (b) =>
          b.roomTypeId === 'RT-FAM' &&
          new DateRange(b.checkInDate, b.checkOutDate).overlaps(range) &&
          [BookingStatus.TAM_GIU, BookingStatus.DA_XAC_NHAN, BookingStatus.DA_NHAN_PHONG].includes(b.status)
      )
      .reduce((s, b) => s + b.roomQuantity, 0);
    assert.equal(heldRooms, 3);
    assert.ok(
      otaAdapter.syncLogs.some(
        (log) => log.direction === 'INBOUND_BOOKING' && log.status === 'REJECTED_OVERBOOKING'
      )
    );
  });

  it('Tạo Booking TAM_GIU hạn 15 phút (BR-03), áp mã KM (BR-09), confirmDeposit & hết hạn 15 phút tự hủy', () => {
    const state = createSeedData();
    const svc = new BookingService();

    // Tạo booking lúc 23:50:00 -> holdExpiresAt phải sang ngày hôm sau 00:05:00
    // RT-DLX [2026-12-15, 2026-12-18) = 3 đêm bình thường (3 * 1,200,000 = 3,600,000), áp WELCOME10 (-360,000) => 3,240,000; cọc 30% = 972,000
    const promoBefore = state.promotions.find((p) => p.code === 'WELCOME10').usedCount;
    const { booking } = svc.createBooking(
      state,
      {
        roomTypeId: 'RT-DLX',
        ratePlanId: 'RP-STD',
        checkInDate: '2026-12-15',
        checkOutDate: '2026-12-18',
        roomQuantity: 1,
        promoCode: 'WELCOME10',
        guestInfo: makeGuest({ idNumber: '079200005555' }),
      },
      '2026-12-02T23:50:00'
    );

    assert.equal(booking.status, BookingStatus.TAM_GIU);
    assert.equal(booking.holdExpiresAt, '2026-12-03T00:05:00');
    assert.equal(booking.totalRoomCharge, 3_600_000);
    assert.equal(booking.discountAmount, 360_000);
    assert.equal(booking.depositAmount, 972_000);
    assert.equal(
      state.promotions.find((p) => p.code === 'WELCOME10').usedCount,
      promoBefore + 1
    );

    // Thanh toán thất bại vẫn giữ TAM_GIU khi chưa quá hạn
    assert.throws(
      () =>
        svc.confirmDeposit(
          state,
          booking.bookingId,
          { paymentType: PaymentType.CARD, simulateFailure: true },
          '2026-12-03T00:02:00'
        ),
      (err) => err.code === 'PAYMENT_FAILED'
    );
    assert.equal(booking.status, BookingStatus.TAM_GIU);

    // Thanh toán thành công tại đúng phút 15 (00:05:00) -> DA_XAC_NHAN
    const confirmed = svc.confirmDeposit(
      state,
      booking.bookingId,
      PaymentType.CARD,
      '2026-12-03T00:05:00'
    );
    assert.equal(confirmed.booking.status, BookingStatus.DA_XAC_NHAN);
    assert.equal(confirmed.booking.holdExpiresAt, null);
    assert.equal(confirmed.payment.status, PaymentStatus.SUCCEEDED);
    assert.equal(confirmed.payment.amount, 972_000);

    // Trường hợp quá hạn 15 phút khi chưa thanh toán: tạo đơn khác và xác nhận trễ 1 giây
    const { booking: lateBooking } = svc.createBooking(
      state,
      {
        roomTypeId: 'RT-STD',
        ratePlanId: 'RP-STD',
        checkInDate: '2026-12-15',
        checkOutDate: '2026-12-17',
        promoCode: 'WELCOME10',
        guestInfo: makeGuest({ idNumber: '079200006666' }),
      },
      '2026-12-03T10:00:00'
    );
    const usedAfterCreate = state.promotions.find((p) => p.code === 'WELCOME10').usedCount;
    assert.throws(
      () =>
        svc.confirmDeposit(
          state,
          lateBooking.bookingId,
          PaymentType.BANK_TRANSFER,
          '2026-12-03T10:15:01'
        ),
      (err) => err.code === 'HOLD_EXPIRED'
    );
    assert.equal(lateBooking.status, BookingStatus.DA_HUY);
    assert.equal(
      state.promotions.find((p) => p.code === 'WELCOME10').usedCount,
      usedAfterCreate - 1
    );
  });

  it('Từ chối mã khuyến mãi không hợp lệ (hết hạn/hết lượt/không đủ tối thiểu) khi createBooking (BR-09)', () => {
    const state = createSeedData();
    const svc = new BookingService();

    assert.throws(
      () =>
        svc.createBooking(
          state,
          {
            roomTypeId: 'RT-STD',
            checkInDate: '2026-12-15',
            checkOutDate: '2026-12-17',
            promoCode: 'SOLDOUT50',
            guestInfo: makeGuest({ idNumber: '079200007777' }),
          },
          '2026-12-03T10:00:00'
        ),
      (err) => err.code === 'PROMO_MAX_USAGE_REACHED' && err.field === 'promoCode'
    );
  });
});

describe('BookingService — Sửa đặt phòng, Phí hủy (BR-04) & Quét No-show 18:00 (BR-05)', () => {
  it('modifyBooking() đổi ngày/hạng phòng, loại trừ chính bookingId đang sửa & giữ nguyên nếu hết phòng', () => {
    const state = createSeedData();
    const svc = new BookingService();
    const range1 = new DateRange('2026-12-10', '2026-12-12');

    // Đặt hết cả 3 phòng RT-FAM cho [12-10, 12-12): 1 đơn giữ 2 phòng, 1 đơn giữ 1 phòng
    const { booking: bkTwo } = svc.createBooking(
      state,
      {
        roomTypeId: 'RT-FAM',
        dateRange: range1,
        roomQuantity: 2,
        guestInfo: makeGuest({ idNumber: '079200008801' }),
      },
      '2026-12-02T09:00:00'
    );
    const { booking: bkOne } = svc.createBooking(
      state,
      {
        roomTypeId: 'RT-FAM',
        dateRange: range1,
        roomQuantity: 1,
        guestInfo: makeGuest({ idNumber: '079200008802' }),
      },
      '2026-12-02T09:05:00'
    );
    assert.equal(svc.getAvailableCount(state, 'RT-FAM', range1), 0);

    // Sửa bkTwo sang [2026-12-11, 2026-12-13) (vẫn chồng lấn [12-10, 12-12)!)
    // Nếu không loại trừ bkTwo thì available = 0 sẽ báo lỗi sai; khi loại trừ bkTwo thì còn 3 - 1 = 2 đủ!
    const modified = svc.modifyBooking(
      state,
      bkTwo.bookingId,
      new DateRange('2026-12-11', '2026-12-13'),
      'RT-FAM'
    );
    assert.equal(modified.booking.checkInDate, '2026-12-11');
    assert.equal(modified.booking.checkOutDate, '2026-12-13');

    // Giả sử phòng RT-STD ở [12-10, 12-12) chỉ còn 0 phòng trống (đặt hết 6 phòng), sửa bkOne sang RT-STD phải thất bại & không làm thay đổi bkOne
    svc.createBooking(
      state,
      {
        roomTypeId: 'RT-STD',
        dateRange: range1,
        roomQuantity: 6,
        guestInfo: makeGuest({ idNumber: '079200008803' }),
      },
      '2026-12-02T09:10:00'
    );
    assert.throws(
      () => svc.modifyBooking(state, bkOne.bookingId, range1, 'RT-STD'),
      (err) => err.code === 'INSUFFICIENT_INVENTORY'
    );
    assert.equal(bkOne.roomTypeId, 'RT-FAM');
  });

  it('cancelBooking() tính chính xác bậc phí hủy BR-04 (>=7 ngày 0%, 3..6 ngày 50%, <3 ngày 100%, không hoàn hủy 100%)', () => {
    const state = createSeedData();
    const svc = new BookingService();

    const makeConfirmed = (ratePlanId, checkInDate, checkOutDate, suffix) => {
      const { booking } = svc.createBooking(
        state,
        {
          roomTypeId: 'RT-STD',
          ratePlanId,
          checkInDate,
          checkOutDate,
          guestInfo: makeGuest({ idNumber: `0792000900${suffix}` }),
        },
        '2026-12-01T10:00:00'
      );
      svc.confirmDeposit(state, booking.bookingId, PaymentType.CARD, '2026-12-01T10:05:00');
      return booking;
    };

    // 1. Báo trước >= 7 ngày (check-in 2026-12-20, hủy 2026-12-13 => D = 7) -> hoàn 100%
    const bk7 = makeConfirmed('RP-STD', '2026-12-20', '2026-12-22', '01');
    const res7 = svc.cancelBooking(state, bk7.bookingId, '2026-12-13');
    assert.equal(bk7.status, BookingStatus.DA_HUY);
    assert.equal(res7.daysNotice, 7);
    assert.equal(res7.cancellationFee, 0);
    assert.equal(res7.refundAmount, bk7.depositAmount);
    assert.equal(res7.refundPayment.status, PaymentStatus.REFUNDED);

    // 2. Báo trước 3..6 ngày (check-in 2026-12-20, hủy 2026-12-16 => D = 4) -> phí 50%, hoàn 50%
    const bk4 = makeConfirmed('RP-STD', '2026-12-20', '2026-12-22', '02');
    const res4 = svc.cancelBooking(state, bk4.bookingId, '2026-12-16');
    assert.equal(bk4.status, BookingStatus.DA_HUY);
    assert.equal(res4.daysNotice, 4);
    assert.equal(res4.feeRate, 0.5);
    assert.equal(res4.refundAmount, Math.round(bk4.depositAmount * 0.5));

    // 3. Báo trước < 3 ngày (check-in 2026-12-20, hủy 2026-12-18 => D = 2) -> mất 100%, hoàn 0
    const bk2 = makeConfirmed('RP-STD', '2026-12-20', '2026-12-22', '03');
    const res2 = svc.cancelBooking(state, bk2.bookingId, '2026-12-18');
    assert.equal(bk2.status, BookingStatus.DA_HUY);
    assert.equal(res2.feeRate, 1.0);
    assert.equal(res2.cancellationFee, bk2.depositAmount);
    assert.equal(res2.refundAmount, 0);
    assert.equal(res2.refundPayment, null);

    // 4. Gói không hoàn hủy RP-NRF dù báo trước 19 ngày -> mất 100% cọc
    const bkNrf = makeConfirmed('RP-NRF', '2026-12-20', '2026-12-22', '04');
    const resNrf = svc.cancelBooking(state, bkNrf.bookingId, '2026-12-01');
    assert.equal(bkNrf.status, BookingStatus.DA_HUY);
    assert.equal(resNrf.cancellationFee, bkNrf.depositAmount);
    assert.equal(resNrf.refundAmount, 0);
  });

  it('scanExpiredAndNoShow() tự hủy TAM_GIU quá 15 phút và chuyển DA_XAC_NHAN quá 18:00 ngày Check-in sang KHONG_DEN (BR-05)', () => {
    const state = createSeedData();
    const svc = new BookingService();

    // Tạo đơn TAM_GIU lúc 2026-12-02T10:00:00 -> hết hạn sau 10:15:00
    const { booking: holdBk } = svc.createBooking(
      state,
      {
        roomTypeId: 'RT-STD',
        checkInDate: '2026-12-10',
        checkOutDate: '2026-12-12',
        guestInfo: makeGuest({ idNumber: '079200099001' }),
      },
      '2026-12-02T10:00:00'
    );

    // Quét tại đúng 2026-12-02T18:00:00:
    // - holdBk đã quá 10:15:00 -> bị hủy (DA_HUY)
    // - BK-005 (DA_XAC_NHAN, checkInDate = 2026-12-02) tại đúng 18:00:00 CHƯA quá hạn!
    const scanAt1800 = svc.scanExpiredAndNoShow(state, '2026-12-02T18:00:00');
    assert.equal(holdBk.status, BookingStatus.DA_HUY);
    assert.equal(scanAt1800.expiredHoldBookings.length, 1);
    assert.equal(scanAt1800.noShowBookings.length, 0);

    const bk005 = state.bookings.find((b) => b.bookingId === 'BK-005');
    const bk006 = state.bookings.find((b) => b.bookingId === 'BK-006'); // checkInDate 2026-12-03
    assert.equal(bk005.status, BookingStatus.DA_XAC_NHAN);

    // Quét tại 2026-12-02T18:00:01 -> BK-005 chuyển KHONG_DEN, quỹ RT-DLX nhả lại 1 phòng; BK-006 (12-03) vẫn DA_XAC_NHAN
    const scanAfter1800 = svc.scanExpiredAndNoShow(state, '2026-12-02T18:00:01');
    assert.equal(scanAfter1800.noShowBookings.length, 1);
    assert.equal(scanAfter1800.noShowBookings[0].bookingId, 'BK-005');
    assert.equal(bk005.status, BookingStatus.KHONG_DEN);
    assert.equal(bk006.status, BookingStatus.DA_XAC_NHAN);
    assert.equal(
      svc.getAvailableCount(state, 'RT-DLX', new DateRange('2026-12-02', '2026-12-05')),
      3
    );
  });
});

describe('StayService & ComplianceService — Check-in, Đổi phòng (BR-06, BR-11) & Lưu trú 23:00/08:00 (BR-10)', () => {
  it('isRoomAvailable() từ chối phòng không TRONG_SACH hoặc đang có Stay chồng lấn', () => {
    const state = createSeedData();
    const staySvc = new StayService();
    const dr = new DateRange('2026-12-02', '2026-12-04');

    // RM-101: CO_KHACH (STAY-001) -> false
    assert.equal(staySvc.isRoomAvailable(state, 'RM-101', dr), false);
    // RM-102: TRONG_BAN -> false
    assert.equal(staySvc.isRoomAvailable(state, 'RM-102', dr), false);
    // RM-103: DANG_DON -> false
    assert.equal(staySvc.isRoomAvailable(state, 'RM-103', dr), false);
    // RM-305: BAO_TRI -> false
    assert.equal(staySvc.isRoomAvailable(state, 'RM-305', dr), false);
    // RM-104: TRONG_SACH, không có Stay đang ở -> true
    assert.equal(staySvc.isRoomAvailable(state, 'RM-104', dr), true);

    // Giả lập có Stay DANG_O gắn nhầm với RM-104 bị chồng lấn -> isRoomAvailable phải trả false
    state.stays.push({
      stayId: 'STAY-TEST',
      bookingId: 'BK-001',
      roomId: 'RM-104',
      checkInDate: '2026-12-03',
      checkOutDate: '2026-12-05',
      checkInTime: '2026-12-03T14:00:00',
      checkOutTime: null,
      residenceDeclared: false,
    });
    assert.equal(staySvc.isRoomAvailable(state, 'RM-104', dr), false);
    assert.equal(staySvc.isRoomAvailable(state, 'RM-104', dr, 'STAY-TEST'), true);
  });

  it('checkIn() gán Room -> CO_KHACH, Booking -> DA_NHAN_PHONG, mở Folio trừ cọc, tính phụ thu Early Check-in BR-06 & hạn BR-10', () => {
    const state = createSeedData();
    const bookingSvc = new BookingService();
    const staySvc = new StayService();

    // Đặt & cọc 1 phòng RT-STD từ 2026-12-05 -> 2026-12-07 (2 đêm thấp điểm, T7 1.20 + CN 1.00)
    // Đêm 1 (2026-12-05 Thứ Bảy): 600k * 0.85 * 1.20 = 612,000
    // Đêm 2 (2026-12-06 Chủ Nhật): 600k * 0.85 * 1.00 = 510,000
    // Tổng = 1,122,000; cọc 30% = 336,600
    const { booking } = bookingSvc.createBooking(
      state,
      {
        roomTypeId: 'RT-STD',
        ratePlanId: 'RP-STD',
        checkInDate: '2026-12-05',
        checkOutDate: '2026-12-07',
        guestInfo: makeGuest({ idNumber: '079200012399' }),
      },
      '2026-12-02T10:00:00'
    );
    bookingSvc.confirmDeposit(state, booking.bookingId, PaymentType.CARD, '2026-12-02T10:05:00');

    // Chặn check-in vào phòng TRONG_BAN (RM-102)
    assert.throws(
      () =>
        staySvc.checkIn(
          state,
          booking.bookingId,
          'RM-102',
          [makeGuest({ idNumber: '079200012399' })],
          '2026-12-05T10:00:00'
        ),
      (err) => err.code === 'ROOM_NOT_CLEAN'
    );

    // Check-in sớm lúc 10:00 (< 14:00 -> phụ thu 30% giá đêm đầu = 30% * 612,000 = 183,600)
    const guestsInput = [
      makeGuest({ fullName: 'Trần Minh Khang', idNumber: '079200012399' }),
      makeGuest({ fullName: 'Nguyễn Thị Lan', idNumber: '079301012388', phone: '0911223344' }),
    ];
    const result = staySvc.checkIn(
      state,
      booking.bookingId,
      'RM-104',
      guestsInput,
      '2026-12-05T10:00:00'
    );

    assert.equal(result.booking.status, BookingStatus.DA_NHAN_PHONG);
    assert.equal(result.room.status, RoomStatus.CO_KHACH);
    assert.equal(result.stay.roomId, 'RM-104');
    assert.equal(result.stay.residenceDeclared, false);
    assert.equal(result.stay.declarationDeadline, '2026-12-05T23:00:00'); // < 23:00 -> 23:00 cùng ngày

    // Kiểm tra stay_guests lưu đủ 2 khách
    const linkedGuests = state.stayGuests.filter((sg) => sg.stayId === result.stay.stayId);
    assert.equal(linkedGuests.length, 2);
    assert.equal(linkedGuests[0].isPrimaryGuest, true);
    assert.equal(linkedGuests[1].isPrimaryGuest, false);

    // Kiểm tra Folio trừ cọc và phụ thu Early Check-in 30%
    assert.equal(result.earlyCheckInSurcharge.surchargeRate, 0.3);
    assert.equal(result.earlyCheckInSurcharge.amount, 183_600);
    assert.equal(result.folio.totalRoomCharge, 1_122_000);
    assert.equal(result.folio.totalServiceCharge, 183_600);
    assert.equal(result.folio.depositDeducted, 336_600);
    assert.equal(result.folio.balanceDue, 1_122_000 + 183_600 - 336_600); // 969,000
  });

  it('changeRoom() đổi phòng cùng hạng & khác hạng (tính chênh lệch đêm còn lại vào Folio, cũ -> TRONG_BAN, mới -> CO_KHACH)', () => {
    const state = createSeedData();
    const staySvc = new StayService();

    // STAY-001 ở RM-101 (RT-STD), khoảng [2026-12-01, 2026-12-04).
    // Đổi sang RM-104 (cùng RT-STD, TRONG_SACH) lúc 2026-12-02T15:00:00
    const sameTier = staySvc.changeRoom(
      state,
      'STAY-001',
      'RM-104',
      'Khách yêu cầu phòng yên tĩnh hơn',
      '2026-12-02T15:00:00'
    );
    assert.equal(sameTier.oldRoom.roomId, 'RM-101');
    assert.equal(sameTier.oldRoom.status, RoomStatus.TRONG_BAN);
    assert.equal(sameTier.newRoom.roomId, 'RM-104');
    assert.equal(sameTier.newRoom.status, RoomStatus.CO_KHACH);
    assert.equal(sameTier.stay.roomId, 'RM-104');
    assert.equal(sameTier.priceDifference, 0);
    assert.equal(sameTier.adjustmentCharge, null);

    // Không cho đổi sang phòng chưa sạch (RM-102 đang TRONG_BAN)
    assert.throws(
      () =>
        staySvc.changeRoom(
          state,
          'STAY-001',
          'RM-102',
          'Thử đổi sang phòng bẩn',
          '2026-12-02T15:30:00'
        ),
      (err) => err.code === 'ROOM_NOT_CLEAN'
    );
    assert.equal(sameTier.stay.roomId, 'RM-104');

    // Tiếp tục nâng hạng STAY-001 từ RM-104 (RT-STD, 600k) sang RM-302 (RT-DLX, 1,200k) vào ngày 2026-12-02
    // Số đêm còn lại [2026-12-02, 2026-12-04) = 2 đêm thường (T4 12-02, T5 12-03), mùa thấp điểm 0.85:
    // Chênh lệch = 2 * (1,200,000 - 600,000) * 0.85 = 1,020,000 VNĐ
    const flBefore = state.folios.find((f) => f.stayId === 'STAY-001');
    const balanceBefore = flBefore.balanceDue;

    const upgrade = staySvc.changeRoom(
      state,
      'STAY-001',
      'RM-302',
      'Điều hòa phòng 104 yếu, nâng hạng theo yêu cầu khách',
      '2026-12-02T16:00:00'
    );
    assert.equal(upgrade.oldRoom.roomId, 'RM-104');
    assert.equal(upgrade.oldRoom.status, RoomStatus.TRONG_BAN);
    assert.equal(upgrade.newRoom.roomId, 'RM-302');
    assert.equal(upgrade.newRoom.status, RoomStatus.CO_KHACH);
    assert.equal(upgrade.stay.roomId, 'RM-302');
    assert.equal(upgrade.priceDifference, 1_020_000);
    assert.equal(upgrade.adjustmentCharge.chargeType, 'ROOM_DIFF');
    assert.equal(upgrade.folio.balanceDue, balanceBefore + 1_020_000);
  });

  it('ComplianceService — calculateDeadline() chuẩn 23:00 / 08:00 & declareResidence() kiểm tra CCCD/Passport qua PoliceResidenceAdapter (BR-10)', () => {
    const policeAdapter = new PoliceResidenceAdapter();
    const complianceSvc = new ComplianceService({ policeAdapter });

    // 1. Kiểm tra mốc hạn 23:00 / 08:00
    assert.equal(
      complianceSvc.calculateDeadline('2026-12-01T14:15:00'),
      '2026-12-01T23:00:00'
    );
    assert.equal(
      complianceSvc.calculateDeadline('2026-12-01T22:59:59'),
      '2026-12-01T23:00:00'
    );
    assert.equal(
      complianceSvc.calculateDeadline('2026-12-01T23:00:00'),
      '2026-12-02T08:00:00'
    );
    assert.equal(
      complianceSvc.calculateDeadline('2026-12-31T23:20:00'),
      '2027-01-01T08:00:00'
    );

    // 2. Từ chối nếu thiếu/sai CCCD hoặc Passport trong Stay
    const state = createSeedData();
    const g03 = state.guests.find((g) => g.guestId === 'G-03'); // STAY-003 đang residenceDeclared = false
    const originalPassport = g03.idNumber;
    g03.idNumber = ''; // Làm rỗng hộ chiếu

    assert.throws(
      () => complianceSvc.declareResidence(state, 'STAY-003', '2026-12-02T15:00:00'),
      (err) => err.code === 'INVALID_GUEST_IDENTITY' && err.field === 'idNumber'
    );
    const stay003 = state.stays.find((s) => s.stayId === 'STAY-003');
    assert.equal(stay003.residenceDeclared, false);

    // 3. Khôi phục hộ chiếu hợp lệ, giả lập cổng công an timeout -> giữ false để nhắc gửi lại
    g03.idNumber = originalPassport;
    assert.throws(
      () =>
        complianceSvc.declareResidence(state, 'STAY-003', '2026-12-02T15:05:00', {
          simulateFailure: true,
        }),
      (err) => err.code === 'POLICE_PORTAL_UNAVAILABLE'
    );
    assert.equal(stay003.residenceDeclared, false);

    // 4. Gửi thành công qua PoliceResidenceAdapter -> trả về ackCode & cập nhật residenceDeclared = true
    const res = complianceSvc.declareResidence(state, 'STAY-003', '2026-12-02T15:10:00');
    assert.match(res.ackCode, /^CA-HCM-20261202-\d{3}$/);
    assert.equal(stay003.residenceDeclared, true);
    assert.equal(stay003.declarationAckCode, res.ackCode);
    assert.equal(res.declaration.status, 'DECLARED');
    assert.equal(res.isLate, false);

    // 5. STAY-004 check-in lúc 23:20 ngày 01/12 -> hạn 08:00 ngày 02/12; khai báo lúc 07:45 vẫn đúng hạn
    const resLateNight = complianceSvc.declareResidence(
      state,
      'STAY-004',
      '2026-12-02T07:45:00'
    );
    assert.equal(resLateNight.deadline, '2026-12-02T08:00:00');
    assert.equal(resLateNight.isLate, false);
    assert.equal(
      state.stays.find((s) => s.stayId === 'STAY-004').residenceDeclared,
      true
    );
    assert.ok(policeAdapter.submissions.some((s) => s.ackCode === resLateNight.ackCode));
  });

  it('Kiểm thử tải 50 yêu cầu đồng thời vào 1 phòng cuối cùng qua Web/OTA/Quầy: đúng 1 thành công, 49 từ chối (NFR-01)', async () => {
    const state = createSeedData();
    const svc = new BookingService();
    const range = new DateRange('2026-12-20', '2026-12-22');

    // RT-FAM có 3 phòng; đặt trước 2 phòng để chỉ còn đúng 1 phòng cuối cùng
    svc.createBooking(
      state,
      {
        roomTypeId: 'RT-FAM',
        dateRange: range,
        roomQuantity: 2,
        guestInfo: makeGuest({ idNumber: '079200077700' }),
      },
      '2026-12-02T09:00:00'
    );
    assert.equal(svc.getAvailableCount(state, 'RT-FAM', range), 1);

    const attempts = Array.from({ length: 50 }, (_, idx) =>
      Promise.resolve().then(() => {
        const mode = idx % 3;
        if (mode === 0) {
          return svc.syncFromOta(
            state,
            {
              channel: idx % 2 === 0 ? 'BOOKING_COM' : 'AGODA',
              externalBookingId: `OTA-RACE-${idx}`,
              roomTypeId: 'RT-FAM',
              checkInDate: '2026-12-20',
              checkOutDate: '2026-12-22',
              guestName: `OTA Race ${idx}`,
              guestPhone: `0900000${String(idx).padStart(3, '0')}`,
            },
            '2026-12-02T11:00:00'
          );
        }
        return svc.createBooking(
          state,
          {
            roomTypeId: 'RT-FAM',
            dateRange: range,
            roomQuantity: 1,
            sourceChannel: mode === 1 ? SourceChannel.WEBSITE : SourceChannel.RECEPTION,
            guestInfo: makeGuest({
              fullName: `Race Guest ${idx}`,
              phone: `0911000${String(idx).padStart(3, '0')}`,
              idNumber: `079200055${String(idx).padStart(3, '0')}`,
            }),
          },
          '2026-12-02T11:00:00'
        );
      })
    );

    const outcomes = await Promise.allSettled(attempts);
    const fulfilled = outcomes.filter((o) => o.status === 'fulfilled');
    const rejected = outcomes.filter((o) => o.status === 'rejected');

    assert.equal(fulfilled.length, 1);
    assert.equal(rejected.length, 49);
    assert.ok(rejected.every((r) => r.reason?.code === 'INSUFFICIENT_INVENTORY'));
    assert.equal(svc.getAvailableCount(state, 'RT-FAM', range), 0);
  });

  it('Early Check-in các mốc <06:00 (100%), 06:00-08:59 (50%), >=14:00 (0%), Check-in sau 23:00 (hạn 08:00) & Hạ hạng phòng', () => {
    const state = createSeedData();
    const bookingSvc = new BookingService();
    const staySvc = new StayService();

    // Check-in lúc 05:15 -> 100% phụ thu đêm đầu & hạn lưu trú 23:00 cùng ngày
    const { booking: b1 } = bookingSvc.createBooking(
      state,
      {
        roomTypeId: 'RT-STD',
        checkInDate: '2026-12-15',
        checkOutDate: '2026-12-17',
        guestInfo: makeGuest({ idNumber: '079200044401' }),
      },
      '2026-12-02T09:00:00'
    );
    bookingSvc.confirmDeposit(state, b1.bookingId, PaymentType.CASH, '2026-12-02T09:01:00');
    const c1 = staySvc.checkIn(
      state,
      b1.bookingId,
      'RM-104',
      [makeGuest({ idNumber: '079200044401' })],
      '2026-12-15T05:15:00'
    );
    assert.equal(c1.earlyCheckInSurcharge.surchargeRate, 1.0);
    assert.equal(c1.earlyCheckInSurcharge.amount, 600_000);
    assert.equal(c1.stay.declarationDeadline, '2026-12-15T23:00:00');

    // Check-in lúc 07:30 -> 50% phụ thu đêm đầu
    const { booking: b2 } = bookingSvc.createBooking(
      state,
      {
        roomTypeId: 'RT-STD',
        checkInDate: '2026-12-15',
        checkOutDate: '2026-12-17',
        guestInfo: makeGuest({ idNumber: '079200044402' }),
      },
      '2026-12-02T09:05:00'
    );
    bookingSvc.confirmDeposit(state, b2.bookingId, PaymentType.CASH, '2026-12-02T09:06:00');
    const c2 = staySvc.checkIn(
      state,
      b2.bookingId,
      'RM-105',
      [makeGuest({ idNumber: '079200044402' })],
      '2026-12-15T07:30:00'
    );
    assert.equal(c2.earlyCheckInSurcharge.surchargeRate, 0.5);
    assert.equal(c2.earlyCheckInSurcharge.amount, 300_000);

    // Check-in lúc 23:10 -> 0% phụ thu & hạn lưu trú 08:00 sáng hôm sau
    const { booking: b3 } = bookingSvc.createBooking(
      state,
      {
        roomTypeId: 'RT-DLX',
        checkInDate: '2026-12-15',
        checkOutDate: '2026-12-17',
        guestInfo: makeGuest({ idNumber: '079200044403' }),
      },
      '2026-12-02T09:10:00'
    );
    bookingSvc.confirmDeposit(state, b3.bookingId, PaymentType.CARD, '2026-12-02T09:11:00');
    const c3 = staySvc.checkIn(
      state,
      b3.bookingId,
      'RM-302',
      [makeGuest({ idNumber: '079200044403' })],
      '2026-12-15T23:10:00'
    );
    assert.equal(c3.earlyCheckInSurcharge.amount, 0);
    assert.equal(c3.stay.declarationDeadline, '2026-12-16T08:00:00');

    // Kiểm tra static method & hạ hạng phòng từ RM-302 (DLX 1.2M) -> RM-106 (STD 600k) vào 2026-12-16 (còn 1 đêm)
    assert.throws(
      () => StayService.changeRoom(state, c3.stay.stayId, 'RM-106', '   ', '2026-12-16T10:00:00'),
      (err) => err.code === 'REASON_REQUIRED' && err.field === 'reason'
    );
    const balanceBeforeDowngrade = c3.folio.balanceDue;
    const downgrade = StayService.changeRoom(
      state,
      c3.stay.stayId,
      'RM-106',
      'Khách muốn đổi xuống tầng 1',
      '2026-12-16T10:00:00'
    );
    assert.equal(downgrade.priceDifference, -600_000);
    assert.equal(downgrade.folio.balanceDue, balanceBeforeDowngrade - 600_000);
  });

  it('Tích hợp liên thông trọn vòng đời: Booking -> Check-in -> Khai báo lưu trú -> Dịch vụ -> Check-out -> Dọn phòng -> Trống sạch', () => {
    const state = createSeedData();
    const bookingSvc = new BookingService();
    const staySvc = new StayService();
    const complianceSvc = new ComplianceService();
    const folioSvc = new FolioService();

    const { booking } = bookingSvc.createBooking(
      state,
      {
        roomTypeId: 'RT-STD',
        ratePlanId: 'RP-STD',
        checkInDate: '2026-12-15',
        checkOutDate: '2026-12-17',
        guestInfo: makeGuest({
          fullName: 'Lê Quốc Bảo',
          phone: '0905556667',
          idNumber: '', // Chưa nhập CCCD lúc đặt online
        }),
      },
      '2026-12-10T10:00:00'
    );
    bookingSvc.confirmDeposit(state, booking.bookingId, PaymentType.BANK_TRANSFER, '2026-12-10T10:05:00');

    // Khi Check-in lúc 14:10 ngày 15/12, bổ sung CCCD tại quầy -> tự làm giàu hồ sơ khách đặt ban đầu
    const checkedIn = staySvc.checkIn(
      state,
      booking.bookingId,
      'RM-104',
      [makeGuest({ fullName: 'Lê Quốc Bảo', phone: '0905556667', idNumber: '079200033311' })],
      '2026-12-15T14:10:00'
    );
    assert.equal(checkedIn.stay.declarationDeadline, '2026-12-15T23:00:00');
    assert.equal(checkedIn.earlyCheckInSurcharge.amount, 0);

    const declared = complianceSvc.declareResidence(
      state,
      checkedIn.stay.stayId,
      '2026-12-15T14:15:00'
    );
    assert.equal(declared.stay.residenceDeclared, true);
    assert.ok(declared.ackCode);

    // Phát sinh Minibar & trả phòng đúng giờ 11:30 ngày 17/12
    folioSvc.addServiceCharge(state, checkedIn.stay.stayId, 'SRV-01', 2, 'Minibar', '2026-12-15T20:00:00');
    const out = folioSvc.checkOut(
      state,
      checkedIn.stay.stayId,
      PaymentType.CARD,
      '2026-12-17T11:30:00'
    );
    assert.equal(out.folio.balanceDue, 0);
    assert.equal(out.room.status, RoomStatus.TRONG_BAN);

    // Sau check-out: isRoomAvailable phải là false khi phòng vẫn TRONG_BAN
    assert.equal(
      staySvc.isRoomAvailable(state, 'RM-104', new DateRange('2026-12-17', '2026-12-19')),
      false
    );

    // Dọn phòng xong -> isRoomAvailable trở lại true (Stay cũ đã đóng checkOutTime != null)
    HousekeepingService.changeRoomStatus(state, 'RM-104', RoomStatus.DANG_DON, '', 'Quân', '2026-12-17T12:00:00');
    HousekeepingService.changeRoomStatus(state, 'RM-104', RoomStatus.TRONG_SACH, '', 'Quân', '2026-12-17T12:30:00');
    assert.equal(
      staySvc.isRoomAvailable(state, 'RM-104', new DateRange('2026-12-17', '2026-12-19')),
      true
    );
  });
});
