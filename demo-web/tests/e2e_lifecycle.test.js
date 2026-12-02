/**
 * e2e_lifecycle.test.js — Kiểm thử đầu-cuối (End-to-End) trọn vòng đời nghiệp vụ khách sạn (TASK-49).
 *
 * Bao phủ đầy đủ chuỗi liên thông qua LocalStore + Domain Services:
 * 1. UC-01: Đặt phòng trực tuyến với mã khuyến mãi (BR-09) & đặt cọc giữ chỗ 15 phút (BR-03, BR-08, NFR-01)
 * 2. UC-03: Nhận phòng (Check-in), gán phòng vật lý TRONG_SACH (BR-02, BR-11), phụ thu Early Check-in (BR-06)
 *           & khai báo lưu trú Công an qua PoliceResidenceAdapter đúng hạn 23:00 / 08:00 (BR-10)
 * 3. UC-04: Đổi phòng nâng hạng trong thời gian lưu trú, tính chênh lệch đêm còn lại (ROOM_DIFF) & phòng cũ -> TRONG_BAN
 * 4. UC-05: Ghi nhận dịch vụ phát sinh (Minibar, Nhà hàng, Spa) vào FolioCharge (đóng băng unitPrice)
 * 5. UC-06: Trả phòng (Check-out) với phụ thu Late Check-out (BR-07), kiểm soát balanceDue == 0 (BR-12),
 *           thanh toán & xuất Hóa đơn VAT (Invoice), chuyển Room -> TRONG_BAN & Booking -> DA_TRA_PHONG
 * 6. UC-07: Dọn buồng theo SMD-01 (Trống bẩn -> Đang dọn -> Trống sạch) & mở lại khả dụng phòng
 * 7. UC-10: Báo cáo ReportService cập nhật chính xác Occupancy Rate (%), doanh thu phòng/dịch vụ & thực thu
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { DateRange } from '../src/domain/DateRange.js';
import {
  BookingStatus,
  PaymentStatus,
  PaymentType,
  RoomStatus,
  SourceChannel,
} from '../src/domain/SeedData.js';
import { LocalStore } from '../src/store/LocalStore.js';
import { BookingService } from '../src/domain/BookingService.js';
import { StayService } from '../src/domain/StayService.js';
import { ComplianceService, PoliceResidenceAdapter } from '../src/domain/ComplianceService.js';
import { FolioService } from '../src/domain/FolioService.js';
import { HousekeepingService } from '../src/domain/HousekeepingService.js';
import { ReportService } from '../src/domain/ReportService.js';

describe('E2E Lifecycle — Trọn vòng đời nghiệp vụ khách sạn (UC-01 -> UC-03 -> UC-04 -> UC-05 -> UC-06 -> UC-07 -> UC-10)', () => {
  it('thực hiện trọn chuỗi vòng đời qua LocalStore từ Đặt phòng KM & cọc -> Check-in & Lưu trú -> Đổi phòng -> Dịch vụ -> Check-out Late & Invoice -> Dọn buồng -> Báo cáo UC-10', () => {
    const store = new LocalStore({ storageKey: 'e2e_lifecycle_full_test_v1' });
    store.clear();
    store.resetToSeedData();

    const bookingService = new BookingService();
    const policeAdapter = new PoliceResidenceAdapter();
    const complianceService = new ComplianceService({ policeAdapter });
    const stayService = new StayService({ complianceService });
    const folioService = new FolioService();
    const reportService = new ReportService();

    // Khoảng lưu trú [2026-12-11, 2026-12-14) = 3 đêm (Thứ Sáu 11/12, Thứ Bảy 12/12, Chủ Nhật 13/12)
    // Toàn bộ nằm trong SEA-LOW-2026 (0.85); T6 & T7 áp hệ số cuối tuần 1.20 (BR-08)
    const stayRange = new DateRange('2026-12-11', '2026-12-14');

    // Chụp báo cáo mốc nền (baseline) trước khi phát sinh vòng đời mới
    const baselinePeriodReport = reportService.generateReport(
      store.load(),
      '2026-12-11',
      '2026-12-14'
    );
    const baselineMonthReport = reportService.generateReport(
      store.load(),
      '2026-12-01',
      '2026-12-15'
    );
    assert.equal(baselinePeriodReport.occupiedRoomNights, 0);
    assert.equal(baselinePeriodReport.occupancyRate, 0);
    assert.equal(baselinePeriodReport.totalRevenue, 0);

    // =========================================================================
    // BƯỚC 1: Đặt phòng UC-01 với mã khuyến mãi VIP20 (BR-09) & đặt cọc BR-03
    // =========================================================================
    const supAvailBefore = bookingService.getAvailableCount(store.load(), 'RT-SUP', stayRange);
    assert.equal(supAvailBefore, 6);

    const promoBefore = store.load().promotions.find((p) => p.code === 'VIP20').usedCount;

    const { result: created } = store.update((state) =>
      bookingService.createBooking(
        state,
        {
          roomTypeId: 'RT-SUP',
          ratePlanId: 'RP-STD',
          dateRange: stayRange,
          roomQuantity: 1,
          guestCount: 2,
          promoCode: 'VIP20', // Giảm 20% cho đơn >= 2,000,000đ
          sourceChannel: SourceChannel.WEBSITE,
          guestInfo: {
            fullName: 'Đặng Minh Khôi',
            phone: '0909888777',
            email: 'khoi.dang@example.com',
            idType: 'CCCD',
            idNumber: '', // Bổ sung khi Check-in tại quầy
            nationality: 'Việt Nam',
          },
        },
        '2026-12-05T10:00:00'
      )
    );

    const bookingId = created.booking.bookingId;
    // Giá RT-SUP (850k) * 0.85: T6 (867,000) + T7 (867,000) + CN (722,500) = 2,456,500
    assert.equal(created.booking.status, BookingStatus.TAM_GIU);
    assert.equal(created.booking.holdExpiresAt, '2026-12-05T10:15:00');
    assert.equal(created.booking.totalRoomCharge, 2_456_500);
    assert.equal(created.booking.discountAmount, 491_300); // 20% của 2,456,500
    assert.equal(created.booking.depositAmount, 589_560); // 30% của (2,456,500 - 491,300)
    assert.equal(
      store.load().promotions.find((p) => p.code === 'VIP20').usedCount,
      promoBefore + 1
    );
    assert.equal(
      bookingService.getAvailableCount(store.load(), 'RT-SUP', stayRange),
      5
    );

    // Chưa thanh toán cọc -> bị chặn Check-in
    assert.throws(
      () =>
        store.update((state) =>
          stayService.checkIn(
            state,
            bookingId,
            'RM-203',
            [{ fullName: 'Đặng Minh Khôi', idType: 'CCCD', idNumber: '079200099111', nationality: 'Việt Nam' }],
            '2026-12-11T10:30:00'
          )
        ),
      (err) => err.code === 'INVALID_BOOKING_STATUS'
    );

    // Thanh toán cọc thất bại trước -> giữ nguyên TAM_GIU để thử lại trong hạn 15 phút
    assert.throws(
      () =>
        store.update((state) =>
          bookingService.confirmDeposit(
            state,
            bookingId,
            { paymentType: PaymentType.BANK_TRANSFER, simulateFailure: true },
            '2026-12-05T10:05:00'
          )
        ),
      (err) => err.code === 'PAYMENT_FAILED'
    );
    assert.equal(
      store.load().bookings.find((b) => b.bookingId === bookingId).status,
      BookingStatus.TAM_GIU
    );

    // Thanh toán đặt cọc thành công trong hạn 15 phút -> DA_XAC_NHAN
    const { result: depositRes } = store.update((state) =>
      bookingService.confirmDeposit(
        state,
        bookingId,
        { paymentType: PaymentType.BANK_TRANSFER, bankCode: 'VCB' },
        '2026-12-05T10:08:00'
      )
    );
    assert.equal(depositRes.booking.status, BookingStatus.DA_XAC_NHAN);
    assert.equal(depositRes.booking.holdExpiresAt, null);
    assert.equal(depositRes.payment.paymentPurpose, 'DEPOSIT');
    assert.equal(depositRes.payment.status, PaymentStatus.SUCCEEDED);
    assert.equal(depositRes.payment.amount, 589_560);

    // =========================================================================
    // BƯỚC 2: Nhận phòng UC-03, gán phòng TRONG_SACH, Early Check-in BR-06 & Khai báo lưu trú BR-10
    // =========================================================================
    // Chặn gán phòng đang TRONG_BAN (RM-202) theo BR-11
    assert.throws(
      () =>
        store.update((state) =>
          stayService.checkIn(
            state,
            bookingId,
            'RM-202',
            [{ fullName: 'Đặng Minh Khôi', idType: 'CCCD', idNumber: '079200099111', nationality: 'Việt Nam' }],
            '2026-12-11T10:30:00'
          )
        ),
      (err) => err.code === 'ROOM_NOT_CLEAN'
    );

    // Check-in lúc 10:30 ngày 11/12 vào RM-203 (TRONG_SACH) -> Early Check-in 30% đêm 1 (867,000 * 0.3 = 260,100)
    const { result: checkedIn } = store.update((state) =>
      stayService.checkIn(
        state,
        bookingId,
        'RM-203',
        [
          {
            fullName: 'Đặng Minh Khôi',
            phone: '0909888777',
            idType: 'CCCD',
            idNumber: '079200099111',
            nationality: 'Việt Nam',
            isPrimaryGuest: true,
          },
          {
            fullName: 'Nguyễn Thảo Vy',
            phone: '0909777666',
            idType: 'CCCD',
            idNumber: '079301099222',
            nationality: 'Việt Nam',
            isPrimaryGuest: false,
          },
        ],
        '2026-12-11T10:30:00'
      )
    );

    const stayId = checkedIn.stay.stayId;
    assert.equal(checkedIn.booking.status, BookingStatus.DA_NHAN_PHONG);
    assert.equal(checkedIn.room.roomId, 'RM-203');
    assert.equal(checkedIn.room.status, RoomStatus.CO_KHACH);
    assert.equal(checkedIn.stay.status, 'DANG_O');
    assert.equal(checkedIn.stay.declarationDeadline, '2026-12-11T23:00:00');
    assert.equal(checkedIn.stay.residenceDeclared, false);
    assert.equal(checkedIn.earlyCheckInSurcharge.surchargeRate, 0.3);
    assert.equal(checkedIn.earlyCheckInSurcharge.amount, 260_100);
    assert.equal(checkedIn.folio.totalRoomCharge, 2_456_500);
    assert.equal(checkedIn.folio.discountAmount, 491_300);
    assert.equal(checkedIn.folio.depositDeducted, 589_560);
    assert.equal(checkedIn.folio.totalServiceCharge, 260_100);
    assert.equal(
      checkedIn.folio.balanceDue,
      2_456_500 + 260_100 - 491_300 - 589_560 // 1,635,740
    );

    // Khai báo lưu trú Công an qua PoliceResidenceAdapter đúng hạn 23:00 (BR-10)
    const { result: declared } = store.update((state) =>
      complianceService.declareResidence(state, stayId, '2026-12-11T10:40:00')
    );
    assert.equal(declared.stay.residenceDeclared, true);
    assert.match(declared.ackCode, /^CA-HCM-20261211-\d{3}$/);
    assert.equal(declared.declaration.status, 'DECLARED');
    assert.equal(declared.declaration.guestCount, 2);
    assert.equal(declared.isLate, false);
    assert.ok(policeAdapter.submissions.some((s) => s.ackCode === declared.ackCode));

    // =========================================================================
    // BƯỚC 3: Đổi phòng UC-04 nâng hạng từ RM-203 (RT-SUP) -> RM-302 (RT-DLX)
    // =========================================================================
    // Còn 2 đêm [2026-12-12, 2026-12-14):
    // RT-SUP: T7 (867,000) + CN (722,500) = 1,589,500
    // RT-DLX: T7 (1,224,000) + CN (1,020,000) = 2,244,000
    // Chênh lệch ROOM_DIFF = 654,500 VNĐ
    assert.equal(
      stayService.isRoomAvailable(store.load(), 'RM-302', new DateRange('2026-12-12', '2026-12-14')),
      true
    );

    const { result: roomChanged } = store.update((state) =>
      stayService.changeRoom(
        state,
        stayId,
        'RM-302',
        'Khách nâng hạng lên phòng Deluxe có ban công',
        '2026-12-12T15:00:00'
      )
    );
    assert.equal(roomChanged.oldRoom.roomId, 'RM-203');
    assert.equal(roomChanged.oldRoom.status, RoomStatus.TRONG_BAN);
    assert.equal(roomChanged.newRoom.roomId, 'RM-302');
    assert.equal(roomChanged.newRoom.status, RoomStatus.CO_KHACH);
    assert.equal(roomChanged.stay.roomId, 'RM-302');
    assert.equal(roomChanged.priceDifference, 654_500);
    assert.equal(roomChanged.adjustmentCharge.chargeType, 'ROOM_DIFF');
    assert.equal(roomChanged.adjustmentCharge.subTotal, 654_500);
    assert.equal(roomChanged.folio.totalServiceCharge, 260_100 + 654_500); // 914,600
    assert.equal(roomChanged.folio.balanceDue, 1_635_740 + 654_500); // 2,290,240

    // =========================================================================
    // BƯỚC 4: Ghi dịch vụ phát sinh UC-05 (Minibar, Nhà hàng, Spa) vào Folio
    // =========================================================================
    store.update((state) => {
      folioService.addServiceCharge(state, stayId, 'SRV-03', 2, 'Minibar tối 12/12', '2026-12-12T20:15:00'); // 100,000
      folioService.addServiceCharge(state, stayId, 'SRV-08', 2, 'Buffet sáng 13/12', '2026-12-13T08:00:00'); // 300,000
      folioService.addServiceCharge(state, stayId, 'SRV-11', 1, 'Spa thư giãn', '2026-12-13T17:30:00'); // 350,000
    });

    const folioAfterServices = folioService.getFolioDetails(store.load(), stayId);
    assert.equal(folioAfterServices.charges.length, 5); // EARLY_CHECKIN + ROOM_DIFF + 3 SERVICE
    assert.equal(folioAfterServices.folio.totalServiceCharge, 914_600 + 750_000); // 1,664,600
    assert.equal(folioAfterServices.folio.balanceDue, 2_290_240 + 750_000); // 3,040,240

    // =========================================================================
    // BƯỚC 5: Trả phòng UC-06 với phụ thu Late Check-out BR-07, thanh toán & xuất Invoice
    // =========================================================================
    // Trả phòng lúc 16:15 ngày 14/12 (15:01–18:00) -> phụ thu 50% giá đêm cuối (722,500 * 0.5 = 361,250)
    const preview = folioService.previewCheckOut(store.load(), stayId, '2026-12-14T16:15:00');
    assert.equal(preview.lastNightPrice, 722_500);
    assert.equal(preview.earlyCheckInFee, 260_100);
    assert.equal(preview.lateCheckOutFee, 361_250);
    assert.equal(preview.lateCheckOutDetail.surchargeRate, 0.5);
    assert.equal(preview.totalServiceCharge, 654_500 + 750_000); // 1,404,500
    assert.equal(preview.earlyLateFee, 260_100 + 361_250); // 621,350
    assert.equal(preview.balanceDue, 3_040_240 + 361_250); // 3,401,490

    // Kiểm tra BR-12: từ chối Check-out nếu thanh toán thiếu hoặc cổng thanh toán thất bại
    assert.throws(
      () =>
        store.update((state) =>
          folioService.checkOut(state, stayId, PaymentType.CARD, '2026-12-14T16:15:00', {
            paidAmount: 2_000_000,
          })
        ),
      /BR-12/
    );
    assert.throws(
      () =>
        store.update((state) =>
          folioService.checkOut(state, stayId, PaymentType.CARD, '2026-12-14T16:15:00', {
            simulatePaymentFailure: true,
          })
        ),
      /BR-12/
    );
    assert.equal(
      store.load().stays.find((s) => s.stayId === stayId).checkOutTime,
      null
    );

    // Thực hiện thanh toán đủ bằng Thẻ -> balanceDue về 0, xuất Invoice, đóng Stay & Booking
    const { result: checkedOut } = store.update((state) =>
      folioService.checkOut(state, stayId, PaymentType.CARD, '2026-12-14T16:15:00', {
        cardBrand: 'VISA',
        maskedCardNumber: '**** **** **** 8899',
      })
    );

    assert.equal(checkedOut.folio.balanceDue, 0);
    assert.equal(checkedOut.folio.status, 'SETTLED');
    assert.equal(checkedOut.payment.paymentPurpose, 'SETTLEMENT');
    assert.equal(checkedOut.payment.paymentType, PaymentType.CARD);
    assert.equal(checkedOut.payment.status, PaymentStatus.SUCCEEDED);
    assert.equal(checkedOut.payment.amount, 3_401_490);
    assert.equal(checkedOut.stay.checkOutTime, '2026-12-14T16:15:00');
    assert.equal(checkedOut.booking.status, BookingStatus.DA_TRA_PHONG);
    assert.equal(checkedOut.room.roomId, 'RM-302');
    assert.equal(checkedOut.room.status, RoomStatus.TRONG_BAN);

    // Kiểm tra Hóa đơn VAT 10%
    const expectedGrandTotal = 2_456_500 + (1_404_500 + 621_350) - 491_300; // 3,991,050
    assert.equal(checkedOut.invoice.folioId, checkedOut.folio.folioId);
    assert.match(checkedOut.invoice.invoiceNumber, /^HD-20261214-\d{4}$/);
    assert.equal(checkedOut.invoice.grandTotal, expectedGrandTotal);
    assert.equal(
      checkedOut.invoice.totalAmount + checkedOut.invoice.taxAmount,
      checkedOut.invoice.grandTotal
    );

    // =========================================================================
    // BƯỚC 6: Dọn buồng UC-07 (Trống bẩn -> Đang dọn -> Trống sạch) cho cả RM-203 & RM-302
    // =========================================================================
    // Chưa dọn sạch -> chưa sẵn sàng đón khách kế tiếp
    assert.equal(
      stayService.isRoomAvailable(store.load(), 'RM-302', new DateRange('2026-12-14', '2026-12-16')),
      false
    );
    // Không thể nhảy cóc TRONG_BAN -> TRONG_SACH
    assert.throws(
      () =>
        store.update((state) =>
          HousekeepingService.changeRoomStatus(
            state,
            'RM-302',
            RoomStatus.TRONG_SACH,
            'Bỏ qua bước đang dọn',
            'Nguyễn Hoài Quân',
            '2026-12-14T16:30:00'
          )
        ),
      /SMD-01/
    );

    // Dọn đúng quy trình SMD-01: Trống bẩn -> Đang dọn -> Trống sạch
    store.update((state) => {
      HousekeepingService.changeRoomStatus(
        state,
        'RM-203',
        RoomStatus.DANG_DON,
        'Bắt đầu dọn phòng sau đổi phòng',
        'Nguyễn Hoài Quân',
        '2026-12-12T15:20:00'
      );
      HousekeepingService.changeRoomStatus(
        state,
        'RM-203',
        RoomStatus.TRONG_SACH,
        'Hoàn tất dọn phòng 203',
        'Nguyễn Hoài Quân',
        '2026-12-12T15:55:00'
      );
      HousekeepingService.changeRoomStatus(
        state,
        'RM-302',
        RoomStatus.DANG_DON,
        'Bắt đầu dọn phòng sau check-out',
        'Nguyễn Hoài Quân',
        '2026-12-14T16:30:00'
      );
      HousekeepingService.changeRoomStatus(
        state,
        'RM-302',
        RoomStatus.TRONG_SACH,
        'Hoàn tất dọn và nghiệm thu phòng 302',
        'Nguyễn Hoài Quân',
        '2026-12-14T17:05:00'
      );
    });

    const finalState = store.load();
    assert.equal(finalState.rooms.find((r) => r.roomId === 'RM-203').status, RoomStatus.TRONG_SACH);
    assert.equal(finalState.rooms.find((r) => r.roomId === 'RM-302').status, RoomStatus.TRONG_SACH);
    // Phòng 302 sẵn sàng ngay trong ngày check-out [2026-12-14, 2026-12-16) theo BR-01
    assert.equal(
      stayService.isRoomAvailable(finalState, 'RM-302', new DateRange('2026-12-14', '2026-12-16')),
      true
    );

    // =========================================================================
    // BƯỚC 7: Báo cáo UC-10 (ReportService) cập nhật công suất & doanh thu
    // =========================================================================
    const periodReport = reportService.generateReport(finalState, '2026-12-11', '2026-12-14');
    // 19 phòng hoạt động * 3 đêm = 57 room-nights; 3 đêm đã ở => 3/57 = 5.26%
    assert.equal(periodReport.availableRoomNights, 57);
    assert.equal(periodReport.occupiedRoomNights, 3);
    assert.equal(periodReport.occupancyRate, 5.26);
    assert.equal(periodReport.roomRevenue, 1_965_200); // 2,456,500 - 491,300
    assert.equal(periodReport.serviceRevenue, 2_025_850); // 260,100 + 654,500 + 750,000 + 361,250
    assert.equal(periodReport.totalRevenue, expectedGrandTotal); // 3,991,050
    assert.equal(periodReport.collectedRevenue, expectedGrandTotal); // Cọc 589,560 + Tất toán 3,401,490
    // Kiểm tra chi tiết theo phương thức thanh toán & nhóm dịch vụ
    assert.equal(periodReport.revenue.byPaymentMethod[PaymentType.BANK_TRANSFER], 589_560);
    assert.equal(periodReport.revenue.byPaymentMethod[PaymentType.CARD], 3_401_490);
    assert.equal(periodReport.revenue.serviceByCategory['Minibar'], 100_000);
    assert.equal(periodReport.revenue.serviceByCategory['Nhà hàng'], 300_000);
    assert.equal(periodReport.revenue.serviceByCategory['Spa / Khác'], 350_000);
    assert.equal(periodReport.revenue.serviceByCategory['Dịch vụ khác'], 654_500);
    assert.equal(periodReport.revenue.serviceByCategory['Phụ thu Early/Late'], 621_350);

    // So sánh báo cáo cả nửa đầu tháng 12 [2026-12-01, 2026-12-15) trước và sau vòng đời
    const updatedMonthReport = reportService.generateReport(finalState, '2026-12-01', '2026-12-15');
    assert.equal(updatedMonthReport.occupiedRoomNights, baselineMonthReport.occupiedRoomNights + 3);
    assert.equal(updatedMonthReport.roomRevenue, baselineMonthReport.roomRevenue + 1_965_200);
    assert.equal(updatedMonthReport.serviceRevenue, baselineMonthReport.serviceRevenue + 2_025_850);
    assert.equal(updatedMonthReport.totalRevenue, baselineMonthReport.totalRevenue + expectedGrandTotal);
    assert.equal(
      updatedMonthReport.collectedRevenue,
      baselineMonthReport.collectedRevenue + expectedGrandTotal
    );

    store.clear();
  });

  it('kiểm thử nhánh ngoại lệ E2E: quá hạn giữ chỗ 15 phút (BR-03), No-show sau 18:00 (BR-05), Check-in sau 23:00 hạn 08:00 (BR-10) & cập nhật báo cáo', () => {
    const store = new LocalStore({ storageKey: 'e2e_lifecycle_branch_test_v1' });
    store.clear();
    store.resetToSeedData();

    const bookingService = new BookingService();
    const stayService = new StayService();
    const complianceService = new ComplianceService();
    const folioService = new FolioService();
    const reportService = new ReportService();

    // 1. Tạo booking TAM_GIU lúc 09:00 -> quá 15 phút (09:16) tự hủy & hoàn lượt mã khuyến mãi
    const promoBefore = store.load().promotions.find((p) => p.code === 'WELCOME10').usedCount;
    const { result: holdRes } = store.update((state) =>
      bookingService.createBooking(
        state,
        {
          roomTypeId: 'RT-STD',
          ratePlanId: 'RP-STD',
          checkInDate: '2026-12-18',
          checkOutDate: '2026-12-20',
          promoCode: 'WELCOME10',
          guestInfo: { fullName: 'Khách Quá Hạn 15p', phone: '0901112233' },
        },
        '2026-12-10T09:00:00'
      )
    );
    assert.equal(
      store.load().promotions.find((p) => p.code === 'WELCOME10').usedCount,
      promoBefore + 1
    );

    const { result: scan15m } = store.update((state) =>
      bookingService.scanExpiredAndNoShow(state, '2026-12-10T09:16:00')
    );
    assert.ok(scan15m.expiredHoldBookings.some((b) => b.bookingId === holdRes.booking.bookingId));
    assert.equal(
      store.load().bookings.find((b) => b.bookingId === holdRes.booking.bookingId).status,
      BookingStatus.DA_HUY
    );
    assert.equal(
      store.load().promotions.find((p) => p.code === 'WELCOME10').usedCount,
      promoBefore
    );

    // 2. Tạo booking xác nhận nhưng không đến trước 18:00 ngày check-in -> No-show (BR-05)
    const { result: noShowBk } = store.update((state) => {
      const created = bookingService.createBooking(
        state,
        {
          roomTypeId: 'RT-STD',
          ratePlanId: 'RP-STD',
          checkInDate: '2026-12-18',
          checkOutDate: '2026-12-20',
          guestInfo: { fullName: 'Khách No-Show', phone: '0902223344' },
        },
        '2026-12-10T10:00:00'
      );
      bookingService.confirmDeposit(
        state,
        created.booking.bookingId,
        PaymentType.CASH,
        '2026-12-10T10:02:00'
      );
      return created.booking;
    });

    const { result: scanNoShow } = store.update((state) =>
      bookingService.scanExpiredAndNoShow(state, '2026-12-18T18:05:00')
    );
    assert.ok(scanNoShow.noShowBookings.some((b) => b.bookingId === noShowBk.bookingId));
    assert.equal(
      store.load().bookings.find((b) => b.bookingId === noShowBk.bookingId).status,
      BookingStatus.KHONG_DEN
    );

    // 3. Khách đến nhận phòng sau 23:00 (23:15 ngày 18/12) -> hạn khai báo lưu trú 08:00 ngày 19/12 (BR-10),
    //    sau đó Check-out bằng tiền mặt (có tiền thối) và dọn phòng
    const { result: lateNightCycle } = store.update((state) => {
      const { booking } = bookingService.createBooking(
        state,
        {
          roomTypeId: 'RT-FAM',
          ratePlanId: 'RP-STD',
          checkInDate: '2026-12-18',
          checkOutDate: '2026-12-20',
          guestInfo: {
            fullName: 'Trần Văn Hải',
            phone: '0903334455',
            idType: 'CCCD',
            idNumber: '079200088123',
            nationality: 'Việt Nam',
          },
        },
        '2026-12-18T23:10:00'
      );
      bookingService.confirmDeposit(state, booking.bookingId, PaymentType.CARD, '2026-12-18T23:12:00');
      const ci = stayService.checkIn(
        state,
        booking.bookingId,
        'RM-402',
        [
          {
            fullName: 'Trần Văn Hải',
            phone: '0903334455',
            idType: 'CCCD',
            idNumber: '079200088123',
            nationality: 'Việt Nam',
          },
        ],
        '2026-12-18T23:15:00'
      );
      const decl = complianceService.declareResidence(
        state,
        ci.stay.stayId,
        '2026-12-19T07:30:00'
      );
      const preview = folioService.previewCheckOut(state, ci.stay.stayId, '2026-12-20T11:30:00');
      const co = folioService.checkOut(
        state,
        ci.stay.stayId,
        PaymentType.CASH,
        '2026-12-20T11:30:00',
        { receivedAmount: preview.balanceDue + 100_000, cashierName: 'Võ Huỳnh Thanh Tâm' }
      );
      HousekeepingService.changeRoomStatus(
        state,
        'RM-402',
        RoomStatus.DANG_DON,
        'Dọn phòng Suite 402',
        'Nguyễn Hoài Quân',
        '2026-12-20T11:45:00'
      );
      HousekeepingService.changeRoomStatus(
        state,
        'RM-402',
        RoomStatus.TRONG_SACH,
        'Hoàn tất dọn phòng Suite 402',
        'Nguyễn Hoài Quân',
        '2026-12-20T12:15:00'
      );
      return { ci, decl, co };
    });

    assert.equal(lateNightCycle.ci.stay.declarationDeadline, '2026-12-19T08:00:00');
    assert.equal(lateNightCycle.decl.isLate, false);
    assert.equal(lateNightCycle.co.payment.changeAmount, 100_000);
    assert.equal(lateNightCycle.co.folio.balanceDue, 0);
    assert.equal(
      store.load().rooms.find((r) => r.roomId === 'RM-402').status,
      RoomStatus.TRONG_SACH
    );

    // Kiểm tra báo cáo tỷ lệ hủy & No-show trong khoảng [2026-12-18, 2026-12-20)
    const reportLateDec = reportService.generateReport(store.load(), '2026-12-18', '2026-12-20');
    assert.equal(reportLateDec.bookingsStats.totalBookings, 3);
    assert.equal(reportLateDec.bookingsStats.cancelledCount, 1);
    assert.equal(reportLateDec.bookingsStats.noShowCount, 1);
    assert.equal(reportLateDec.cancellationRate, 33.33);
    assert.equal(reportLateDec.noShowRate, 33.33);
    assert.equal(reportLateDec.occupiedRoomNights, 2);

    store.clear();
  });
});
