import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { DateRange } from '../src/domain/DateRange.js';
import {
  createSeedData,
  RoomStatus,
  BookingStatus,
  ROOM_TYPES,
  ROOMS,
  SERVICES,
} from '../src/domain/SeedData.js';
import { PricingEngine } from '../src/domain/PricingEngine.js';

describe('DateRange (BR-01: Khoảng nửa mở [startDate, endDate))', () => {
  it('khởi tạo hợp lệ, tính chính xác số đêm getNights() và getNightDates()', () => {
    const dr = new DateRange('2026-12-10', '2026-12-13');
    assert.equal(dr.startDate, '2026-12-10');
    assert.equal(dr.endDate, '2026-12-13');
    assert.equal(dr.getNights(), 3);
    assert.deepEqual(dr.getNightDates(), ['2026-12-10', '2026-12-11', '2026-12-12']);
    assert.equal(Object.isFrozen(dr), true);
  });

  it('từ chối khoảng ngày không hợp lệ (startDate >= endDate hoặc ngày lịch sai)', () => {
    assert.throws(() => new DateRange('2026-12-10', '2026-12-10'), /BR-01/);
    assert.throws(() => new DateRange('2026-12-12', '2026-12-10'), /BR-01/);
    assert.throws(() => new DateRange('2026-02-29', '2026-03-02')); // 2026 không nhuận
    assert.throws(() => new DateRange('2026-13-01', '2026-13-05'));
    assert.throws(() => new DateRange('invalid-date', '2026-12-05'));

    // Năm nhuận 2024 hợp lệ
    const leap = new DateRange('2024-02-28', '2024-03-01');
    assert.equal(leap.getNights(), 2);
  });

  it('includes(date) tuân thủ khoảng nửa mở a <= d < b', () => {
    const dr = new DateRange('2026-12-10', '2026-12-12');
    assert.equal(dr.includes('2026-12-09'), false);
    assert.equal(dr.includes('2026-12-10'), true);
    assert.equal(dr.includes('2026-12-11'), true);
    assert.equal(dr.includes('2026-12-12'), false); // Ngày check-out không thuộc nửa mở
  });

  it('check-out và check-in cùng ngày KHÔNG trùng lịch (overlaps === false)', () => {
    const stayA = new DateRange('2026-12-10', '2026-12-12');
    const stayB = new DateRange('2026-12-12', '2026-12-15');

    assert.equal(stayA.overlaps(stayB), false);
    assert.equal(stayB.overlaps(stayA), false);
  });

  it('phát hiện chính xác mọi trường hợp chồng lấn (giao một phần, bao trùm, trùng khít)', () => {
    const base = new DateRange('2026-12-10', '2026-12-15');

    // Giao phần đầu
    assert.equal(base.overlaps(new DateRange('2026-12-08', '2026-12-11')), true);
    // Giao phần cuối
    assert.equal(base.overlaps(new DateRange('2026-12-14', '2026-12-18')), true);
    // Nằm lọt bên trong
    assert.equal(base.overlaps(new DateRange('2026-12-11', '2026-12-13')), true);
    // Bao trùm hoàn toàn
    assert.equal(base.overlaps(new DateRange('2026-12-01', '2026-12-20')), true);
    // Trùng khít
    assert.equal(base.overlaps(new DateRange('2026-12-10', '2026-12-15')), true);
    // Tách rời hoàn toàn
    assert.equal(base.overlaps(new DateRange('2026-12-01', '2026-12-05')), false);
    assert.equal(base.overlaps(new DateRange('2026-12-16', '2026-12-20')), false);
  });

  it('nhận diện chính xác đêm cuối tuần (Thứ Sáu, Thứ Bảy theo BR-08)', () => {
    // 2026-12-03 là Thứ Năm, 04 Thứ Sáu, 05 Thứ Bảy, 06 Chủ Nhật
    assert.equal(DateRange.isWeekendNight('2026-12-03'), false);
    assert.equal(DateRange.isWeekendNight('2026-12-04'), true);
    assert.equal(DateRange.isWeekendNight('2026-12-05'), true);
    assert.equal(DateRange.isWeekendNight('2026-12-06'), false);
  });
});

describe('SeedData (4 hạng phòng, đúng 20 phòng chuẩn, 13 dịch vụ, mùa giá, gói giá, khuyến mãi)', () => {
  it('chứa đúng 4 hạng phòng với giá cơ bản khớp Chương 3', () => {
    assert.equal(ROOM_TYPES.length, 4);
    const byCode = Object.fromEntries(ROOM_TYPES.map((rt) => [rt.code, rt]));
    assert.equal(byCode.STD.basePrice, 600_000);
    assert.equal(byCode.SUP.basePrice, 850_000);
    assert.equal(byCode.DLX.basePrice, 1_200_000);
    assert.equal(byCode.FAM.basePrice, 1_800_000);
  });

  it('chứa đúng 20 phòng chuẩn: 101-106, 201-206, 301-305, 401-403', () => {
    assert.equal(ROOMS.length, 20);
    const numbers = ROOMS.map((r) => r.roomNumber).sort();
    const expected = [
      '101', '102', '103', '104', '105', '106',
      '201', '202', '203', '204', '205', '206',
      '301', '302', '303', '304', '305',
      '401', '402', '403',
    ];
    assert.deepEqual(numbers, expected);

    // Kiểm tra ánh xạ đúng tầng & loại phòng
    const countByType = ROOMS.reduce((acc, r) => {
      acc[r.roomTypeId] = (acc[r.roomTypeId] || 0) + 1;
      return acc;
    }, {});
    assert.deepEqual(countByType, {
      'RT-STD': 6,
      'RT-SUP': 6,
      'RT-DLX': 5,
      'RT-FAM': 3,
    });
  });

  it('chứa đúng 13 dịch vụ phụ trợ khớp bảng giá Chương 3 §3.1.3', () => {
    assert.equal(SERVICES.length, 13);
    const byCode = Object.fromEntries(SERVICES.map((s) => [s.serviceCode, s]));
    assert.equal(byCode['MB-01'].unitPrice, 20_000);
    assert.equal(byCode['MB-03'].unitPrice, 50_000);
    assert.equal(byCode['GL-02'].unitPrice, 120_000);
    assert.equal(byCode['NH-01'].unitPrice, 150_000);
    assert.equal(byCode['SP-01'].unitPrice, 350_000);
    assert.equal(byCode['SP-03'].unitPrice, 250_000);
  });

  it('createSeedData() tạo bản sao độc lập và các thực thể mẫu đồng bộ logic nghiệp vụ', () => {
    const seedA = createSeedData();
    const seedB = createSeedData();

    seedA.rooms[0].status = RoomStatus.BAO_TRI;
    assert.equal(seedB.rooms[0].status, RoomStatus.CO_KHACH);

    // Kiểm tra Seasons không chồng lấn lẫn nhau
    const engine = new PricingEngine({
      seasons: seedB.seasons,
      ratePlans: seedB.ratePlans,
      promotions: seedB.promotions,
    });
    for (let i = 0; i < seedB.seasons.length; i += 1) {
      const check = engine.validateSeasonNoOverlap(
        seedB.seasons[i],
        seedB.seasons,
        seedB.seasons[i].seasonId
      );
      assert.equal(check.valid, true);
    }

    // Kiểm tra tồn tại ratePlans chuẩn (30%, weekend 1.20) và không hoàn hủy (100%)
    const rpStd = seedB.ratePlans.find((r) => r.ratePlanId === 'RP-STD');
    const rpNrf = seedB.ratePlans.find((r) => r.ratePlanId === 'RP-NRF');
    assert.equal(rpStd.depositPercent, 30);
    assert.equal(rpStd.weekendMultiplier, 1.2);
    assert.equal(rpStd.isRefundable, true);
    assert.equal(rpNrf.depositPercent, 100);
    assert.equal(rpNrf.isRefundable, false);

    // Kiểm tra dữ liệu mẫu guests, bookings, stays, folios khớp số học với PricingEngine
    assert.ok(seedB.guests.length >= 5);
    assert.ok(seedB.bookings.some((b) => b.status === BookingStatus.DA_XAC_NHAN));
    assert.ok(seedB.stays.length >= 4);
    assert.equal(seedB.folios.length, seedB.stays.length);
  });
});

describe('PricingEngine (BR-08: Giá từng đêm qua ranh giới mùa & cuối tuần; BR-09: Mã khuyến mãi)', () => {
  const seed = createSeedData();
  const engine = new PricingEngine({
    seasons: seed.seasons,
    ratePlans: seed.ratePlans,
    promotions: seed.promotions,
  });
  const stdType = seed.roomTypes.find((rt) => rt.code === 'STD'); // 600,000
  const dlxType = seed.roomTypes.find((rt) => rt.code === 'DLX'); // 1,200,000
  const rpStd = seed.ratePlans.find((rp) => rp.ratePlanId === 'RP-STD');
  const rpNrf = seed.ratePlans.find((rp) => rp.ratePlanId === 'RP-NRF');

  it('tính đúng giá từng đêm khi đi qua ranh giới Mùa thấp điểm (0.85) -> Mùa bình thường (1.00)', () => {
    // 2026-12-14 (Thứ Hai, Thấp điểm 0.85) -> 2026-12-15 (Thứ Ba, Bình thường 1.00)
    // Check-out 2026-12-16 (2 đêm)
    const range = new DateRange('2026-12-14', '2026-12-16');
    const result = engine.calculateStayPrice(stdType, range, rpStd);

    assert.equal(result.nights, 2);
    assert.equal(result.nightlyBreakdown[0].seasonMultiplier, 0.85);
    assert.equal(result.nightlyBreakdown[0].weekendMultiplier, 1.0);
    assert.equal(result.nightlyBreakdown[0].nightlyPrice, 510_000); // 600k * 0.85

    assert.equal(result.nightlyBreakdown[1].seasonMultiplier, 1.0);
    assert.equal(result.nightlyBreakdown[1].weekendMultiplier, 1.0);
    assert.equal(result.nightlyBreakdown[1].nightlyPrice, 600_000); // 600k * 1.00

    assert.equal(result.baseTotal, 1_110_000);
  });

  it('tính đúng giá từng đêm qua ranh giới Mùa bình thường -> Mùa cao điểm (1.30) kết hợp Cuối tuần (1.20)', () => {
    // 2026-12-23 (Thứ Tư: Bình thường 1.00, Ngày thường 1.00)
    // 2026-12-24 (Thứ Năm: Cao điểm 1.30, Ngày thường 1.00)
    // 2026-12-25 (Thứ Sáu: Cao điểm 1.30, Cuối tuần 1.20)
    // 2026-12-26 (Thứ Bảy: Cao điểm 1.30, Cuối tuần 1.20)
    // 2026-12-27 (Chủ Nhật: check-out, không tính)
    const range = new DateRange('2026-12-23', '2026-12-27');
    const result = engine.calculateStayPrice(dlxType, range, rpStd, { roomQuantity: 2 });

    assert.equal(result.nights, 4);
    assert.equal(result.nightlyBreakdown[0].nightlyPrice, 1_200_000); // 1.2M * 1.00 * 1.00
    assert.equal(result.nightlyBreakdown[1].nightlyPrice, 1_560_000); // 1.2M * 1.30 * 1.00
    assert.equal(result.nightlyBreakdown[2].nightlyPrice, 1_872_000); // 1.2M * 1.30 * 1.20
    assert.equal(result.nightlyBreakdown[3].nightlyPrice, 1_872_000); // 1.2M * 1.30 * 1.20

    assert.equal(result.perRoomTotal, 6_504_000);
    assert.equal(result.baseTotal, 13_008_000); // 2 phòng
  });

  it('mặc định seasonMultiplier = 1.00 cho ngày không thuộc Season nào', () => {
    // 2026-06-05 (Thứ Sáu, không thuộc season nào) -> 2026-06-06
    const range = new DateRange('2026-06-05', '2026-06-06');
    const result = engine.calculateStayPrice(stdType, range, rpStd);
    assert.equal(result.nightlyBreakdown[0].seasonMultiplier, 1.0);
    assert.equal(result.nightlyBreakdown[0].weekendMultiplier, 1.2);
    assert.equal(result.nightlyBreakdown[0].nightlyPrice, 720_000); // 600k * 1.0 * 1.2
  });

  it('áp dụng mã khuyến mãi hợp lệ WELCOME10 (10%) và VIP20 (20%) và tính đặt cọc 30% / 100%', () => {
    const range = new DateRange('2026-12-15', '2026-12-18'); // 3 đêm bình thường (Thứ 3,4,5)
    // DLX = 1,200,000 * 3 = 3,600,000
    const quoteWelcome = engine.calculateBookingQuote({
      roomType: dlxType,
      range,
      ratePlan: rpStd,
      roomQuantity: 1,
      promoCode: 'welcome10', // kiểm tra không phân biệt hoa/thường
    });

    assert.equal(quoteWelcome.promoApplied, true);
    assert.equal(quoteWelcome.baseTotal, 3_600_000);
    assert.equal(quoteWelcome.discountAmount, 360_000);
    assert.equal(quoteWelcome.finalTotal, 3_240_000);
    assert.equal(quoteWelcome.depositPercent, 30);
    assert.equal(quoteWelcome.depositAmount, 972_000); // 30% của 3,240,000

    const quoteVip = engine.calculateBookingQuote({
      roomType: dlxType,
      range,
      ratePlan: rpNrf,
      roomQuantity: 1,
      promoCode: 'VIP20',
    });
    assert.equal(quoteVip.promoApplied, true);
    assert.equal(quoteVip.discountAmount, 720_000); // 20% của 3,600,000
    assert.equal(quoteVip.finalTotal, 2_880_000);
    assert.equal(quoteVip.depositPercent, 100);
    assert.equal(quoteVip.depositAmount, 2_880_000); // Gói không hoàn hủy 100%

    // Mã giảm giá cố định GIAM200K
    const quoteFixed = engine.calculateBookingQuote({
      roomType: dlxType,
      range,
      ratePlan: rpStd,
      promoCode: 'GIAM200K',
    });
    assert.equal(quoteFixed.discountAmount, 200_000);
    assert.equal(quoteFixed.finalTotal, 3_400_000);
  });

  it('từ chối mã khuyến mãi hết hạn, hết lượt, không tồn tại hoặc chưa đạt giá trị tối thiểu (BR-09)', () => {
    const range = new DateRange('2026-12-15', '2026-12-17'); // 2 đêm bình thường STD = 1,200,000

    // 1. Mã hết hạn (EXPIRED2025: 2025-01-01 -> 2025-12-31)
    const expiredQuote = engine.calculateBookingQuote({
      roomType: stdType,
      range,
      ratePlan: rpStd,
      promoCode: 'EXPIRED2025',
    });
    assert.equal(expiredQuote.promoApplied, false);
    assert.equal(expiredQuote.promoValidation.valid, false);
    assert.equal(expiredQuote.promoValidation.reasonCode, 'PROMO_EXPIRED');
    assert.equal(expiredQuote.discountAmount, 0);
    assert.equal(expiredQuote.finalTotal, 1_200_000);

    // 2. Mã hết lượt (SOLDOUT50: usedCount 10 / maxUsage 10)
    const soldOutQuote = engine.calculateBookingQuote({
      roomType: stdType,
      range,
      ratePlan: rpStd,
      promoCode: 'SOLDOUT50',
    });
    assert.equal(soldOutQuote.promoApplied, false);
    assert.equal(soldOutQuote.promoValidation.reasonCode, 'PROMO_MAX_USAGE_REACHED');
    assert.equal(soldOutQuote.discountAmount, 0);

    // 3. Chưa đạt giá trị đơn tối thiểu (VIP20 yêu cầu >= 2,000,000; đơn STD 2 đêm = 1,200,000)
    const belowMinQuote = engine.calculateBookingQuote({
      roomType: stdType,
      range,
      ratePlan: rpStd,
      promoCode: 'VIP20',
    });
    assert.equal(belowMinQuote.promoApplied, false);
    assert.equal(belowMinQuote.promoValidation.reasonCode, 'PROMO_MIN_AMOUNT_NOT_MET');
    assert.equal(belowMinQuote.discountAmount, 0);

    // 4. Mã không tồn tại
    const notFoundQuote = engine.calculateBookingQuote({
      roomType: stdType,
      range,
      ratePlan: rpStd,
      promoCode: 'KHONG_TON_TAI',
    });
    assert.equal(notFoundQuote.promoApplied, false);
    assert.equal(notFoundQuote.promoValidation.reasonCode, 'PROMO_NOT_FOUND');

    // 5. Biên nửa mở của validPeriod: ngày check-in == endDate của mã khuyến mãi -> hết hạn
    const boundaryPromo = {
      promoId: 'PRM-BND',
      code: 'DEC10',
      discountType: 'PERCENT',
      discountValue: 10,
      startDate: '2026-12-01',
      endDate: '2026-12-10',
      maxUsage: 10,
      usedCount: 0,
      minBookingAmount: 0,
    };
    const boundaryCheck = engine.validatePromotion(
      boundaryPromo,
      new DateRange('2026-12-10', '2026-12-12'),
      1_000_000
    );
    assert.equal(boundaryCheck.valid, false);
    assert.equal(boundaryCheck.reasonCode, 'PROMO_EXPIRED');
  });

  it('kiểm tra phụ thu Early Check-in (BR-06), Late Check-out (BR-07) & Phí hủy (BR-04)', () => {
    // BR-06: Early Check-in (giá đêm 1,000,000)
    assert.equal(engine.calculateEarlyCheckInSurcharge('05:30', 1_000_000).amount, 1_000_000);
    assert.equal(engine.calculateEarlyCheckInSurcharge('06:00', 1_000_000).amount, 500_000);
    assert.equal(engine.calculateEarlyCheckInSurcharge('08:59', 1_000_000).amount, 500_000);
    assert.equal(engine.calculateEarlyCheckInSurcharge('09:00', 1_000_000).amount, 300_000);
    assert.equal(engine.calculateEarlyCheckInSurcharge('13:59', 1_000_000).amount, 300_000);
    assert.equal(engine.calculateEarlyCheckInSurcharge('14:00', 1_000_000).amount, 0);

    // BR-07: Late Check-out (giá đêm 1,000,000)
    assert.equal(engine.calculateLateCheckOutSurcharge('12:00', 1_000_000).amount, 0);
    assert.equal(engine.calculateLateCheckOutSurcharge('12:01', 1_000_000).amount, 300_000);
    assert.equal(engine.calculateLateCheckOutSurcharge('15:00', 1_000_000).amount, 300_000);
    assert.equal(engine.calculateLateCheckOutSurcharge('15:01', 1_000_000).amount, 500_000);
    assert.equal(engine.calculateLateCheckOutSurcharge('18:00', 1_000_000).amount, 500_000);
    assert.equal(engine.calculateLateCheckOutSurcharge('18:01', 1_000_000).amount, 1_000_000);

    // BR-04: Phí hủy theo số ngày báo trước D
    assert.deepEqual(
      {
        fee: engine.calculateCancellationFee(1_000_000, rpStd, '2026-12-20', '2026-12-13').cancellationFee,
        refund: engine.calculateCancellationFee(1_000_000, rpStd, '2026-12-20', '2026-12-13').refundAmount,
      },
      { fee: 0, refund: 1_000_000 } // D = 7 ngày
    );
    assert.deepEqual(
      {
        fee: engine.calculateCancellationFee(1_000_000, rpStd, '2026-12-20', '2026-12-17').cancellationFee,
        refund: engine.calculateCancellationFee(1_000_000, rpStd, '2026-12-20', '2026-12-17').refundAmount,
      },
      { fee: 500_000, refund: 500_000 } // D = 3 ngày
    );
    assert.deepEqual(
      {
        fee: engine.calculateCancellationFee(1_000_000, rpStd, '2026-12-20', '2026-12-18').cancellationFee,
        refund: engine.calculateCancellationFee(1_000_000, rpStd, '2026-12-20', '2026-12-18').refundAmount,
      },
      { fee: 1_000_000, refund: 0 } // D = 2 ngày
    );
    assert.equal(
      engine.calculateCancellationFee(1_000_000, rpNrf, '2026-12-20', '2026-12-01').refundAmount,
      0 // Gói không hoàn hủy
    );
  });

  it('kiểm tra chống chồng lấn Season (UC-09) và đồng bộ chính xác với SeedData', () => {
    const overlapCheck = engine.validateSeasonNoOverlap({
      seasonId: 'SEA-NEW',
      name: 'Mùa Tết thử nghiệm',
      startDate: '2026-12-20',
      endDate: '2026-12-26', // chồng lên SEA-NORM-2026 & SEA-PEAK-2026
      priceMultiplier: 1.5,
    });
    assert.equal(overlapCheck.valid, false);
    assert.equal(overlapCheck.conflicts.length, 2);

    // Xác minh số liệu SeedData khớp hoàn toàn với PricingEngine (BK-001..BK-007)
    for (const bk of seed.bookings) {
      const rt = seed.roomTypes.find((r) => r.roomTypeId === bk.roomTypeId);
      const rp = seed.ratePlans.find((r) => r.ratePlanId === bk.ratePlanId);
      const promo = bk.promoId
        ? seed.promotions.find((p) => p.promoId === bk.promoId)
        : null;
      const quote = engine.calculateBookingQuote({
        roomType: rt,
        range: new DateRange(bk.checkInDate, bk.checkOutDate),
        ratePlan: rp,
        roomQuantity: bk.roomQuantity,
        promoCode: promo ? promo.code : null,
      });
      assert.equal(
        quote.baseTotal,
        bk.totalRoomCharge,
        `SeedData totalRoomCharge lệch ở ${bk.bookingCode}`
      );
      assert.equal(
        quote.discountAmount,
        bk.discountAmount,
        `SeedData discountAmount lệch ở ${bk.bookingCode}`
      );
      assert.equal(
        quote.depositAmount,
        bk.depositAmount,
        `SeedData depositAmount lệch ở ${bk.bookingCode}`
      );
    }
  });
});
