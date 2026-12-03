/**
 * backend_api.test.js — Kiểm thử SQLite Database (16 bảng 3NF, node:sqlite) & REST API HTTP Server.
 * Chạy trên `:memory:` SQLite & cổng ngẫu nhiên (`port: 0`) để đảm bảo sạch sẽ, độc lập, không rác file DB.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  TABLE_NAMES,
  getTableCount,
  initSchema,
  loadFullStateFromDb,
  openDatabase,
  resetDatabaseToSeed,
  seedDatabaseIfEmpty,
} from '../server/db.js';
import { createAppServer } from '../server/server.js';
import {
  BookingStatus,
  PaymentType,
  RoomStatus,
  SourceChannel,
  createSeedData,
} from '../src/domain/SeedData.js';
import { LocalStore } from '../src/store/LocalStore.js';

async function startTestServer() {
  const server = createAppServer({ dbPath: ':memory:', port: 0 });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return {
    server,
    baseUrl,
    async close() {
      await new Promise((resolve) => server.close(resolve));
    },
  };
}

async function apiRequest(baseUrl, method, path, body = undefined) {
  const options = {
    method,
    headers: { Accept: 'application/json' },
  };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  const res = await fetch(`${baseUrl}${path}`, options);
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = text;
  }
  return { status: res.status, headers: res.headers, data: json };
}

describe('SQLite Database Layer (node:sqlite — 17 bảng 3NF & ràng buộc toàn vẹn)', () => {
  it('tạo đủ đúng 17 bảng SQLite (16 bảng nghiệp vụ + customer_accounts), bật PRAGMA foreign_keys = ON và nạp SeedData nguyên bản', () => {
    const db = openDatabase(':memory:');
    try {
      initSchema(db);
      assert.equal(getTableCount(db), 17);

      const fkPragma = db.prepare('PRAGMA foreign_keys').get();
      assert.equal(fkPragma.foreign_keys, 1);

      const rows = db
        .prepare(
          "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
        )
        .all()
        .map((r) => r.name);
      assert.deepEqual(rows.sort(), [...TABLE_NAMES].sort());

      const seeded = seedDatabaseIfEmpty(db);
      assert.equal(seeded, true);
      assert.equal(seedDatabaseIfEmpty(db), false);

      const loaded = loadFullStateFromDb(db);
      const expected = createSeedData();
      assert.deepEqual(loaded, expected);
      assert.equal(loaded.rooms.length, 20);
      assert.equal(loaded.services.length, 13);
      assert.equal(loaded.bookings.length, 7);
    } finally {
      db.close();
    }
  });

  it('thực thi nghiêm ngặt CHECK (check_in_date < check_out_date), CHECK (start_date < end_date) và FOREIGN KEY', () => {
    const db = openDatabase(':memory:');
    try {
      initSchema(db);
      resetDatabaseToSeed(db);

      // 1. CHECK (check_in_date < check_out_date) trên bookings
      assert.throws(() => {
        db.prepare(`
          INSERT INTO bookings (
            booking_id, booking_code, guest_id, room_type_id, rate_plan_id,
            check_in_date, check_out_date, room_quantity, deposit_amount,
            status, source_channel, created_at
          ) VALUES (
            'BK-BAD-DATE', 'BK-202612-999', 'G-01', 'RT-STD', 'RP-STD',
            '2026-12-10', '2026-12-10', 1, 0,
            'TAM_GIU', 'WEBSITE', '2026-12-02T10:00:00'
          )
        `).run();
      }, /CHECK constraint failed/i);

      // 2. CHECK (check_in_date < check_out_date) trên stays
      assert.throws(() => {
        db.prepare(`
          INSERT INTO stays (
            stay_id, booking_id, room_id, check_in_date, check_out_date, check_in_time
          ) VALUES (
            'STAY-BAD', 'BK-005', 'RM-302', '2026-12-12', '2026-12-10', '2026-12-12T14:00:00'
          )
        `).run();
      }, /CHECK constraint failed/i);

      // 3. CHECK (start_date < end_date) trên seasons
      assert.throws(() => {
        db.prepare(`
          INSERT INTO seasons (season_id, name, start_date, end_date, price_multiplier)
          VALUES ('SEA-BAD', 'Invalid', '2027-05-10', '2027-05-05', 1.1)
        `).run();
      }, /CHECK constraint failed/i);

      // 4. FOREIGN KEY constraint khi xóa room_type đang được rooms tham chiếu
      assert.throws(() => {
        db.prepare("DELETE FROM room_types WHERE room_type_id = 'RT-STD'").run();
      }, /FOREIGN KEY constraint failed/i);

      // 5. FOREIGN KEY constraint khi chèn booking với guest_id không tồn tại
      assert.throws(() => {
        db.prepare(`
          INSERT INTO bookings (
            booking_id, booking_code, guest_id, room_type_id, rate_plan_id,
            check_in_date, check_out_date, room_quantity, deposit_amount,
            status, source_channel, created_at
          ) VALUES (
            'BK-BAD-FK', 'BK-202612-998', 'G-NOT-EXIST', 'RT-STD', 'RP-STD',
            '2026-12-10', '2026-12-12', 1, 0,
            'TAM_GIU', 'WEBSITE', '2026-12-02T10:00:00'
          )
        `).run();
      }, /FOREIGN KEY constraint failed/i);
    } finally {
      db.close();
    }
  });
});

describe('REST API & Full-Stack Server (node:http + node:sqlite)', () => {
  it('phục vụ trọn vòng đời qua HTTP API thật: health -> state -> booking -> confirm-deposit -> check-in -> add-charge -> checkout -> room status -> reports -> reset', async () => {
    const app = await startTestServer();
    try {
      // 1. GET /api/health
      const health = await apiRequest(app.baseUrl, 'GET', '/api/health');
      assert.equal(health.status, 200);
      assert.deepEqual(health.data, { ok: true, engine: 'node:sqlite', tables: 17 });

      // 2. GET /api/state & kiểm tra phục vụ Static files
      const stateRes = await apiRequest(app.baseUrl, 'GET', '/api/state');
      assert.equal(stateRes.status, 200);
      assert.equal(stateRes.data.rooms.length, 20);
      assert.equal(stateRes.data.bookings.length, 7);

      const htmlRes = await fetch(`${app.baseUrl}/`);
      assert.equal(htmlRes.status, 200);
      const htmlText = await htmlRes.text();
      assert.ok(htmlText.includes('SGU Hotel PMS'));
      assert.ok(htmlText.includes('src="/src/guest-app.js"'));
      assert.ok(htmlText.includes('Cổng Nhân viên (/admin)'));
      assert.ok(!htmlText.includes('id="sidebar-nav"'));
      assert.ok(!htmlText.includes('id="sim-clock-input"'));
      assert.ok(!htmlText.includes('id="btn-reset-seed"'));

      for (const adminPath of ['/admin', '/admin/']) {
        const adminRes = await fetch(`${app.baseUrl}${adminPath}`);
        assert.equal(adminRes.status, 200);
        const adminHtml = await adminRes.text();
        assert.ok(adminHtml.includes('SGU Hotel PMS'));
        assert.ok(adminHtml.includes('id="sidebar-nav"'));
        assert.ok(adminHtml.includes('id="sim-clock-input"'));
        assert.ok(adminHtml.includes('id="btn-reset-seed"'));
        assert.ok(adminHtml.includes('href="/src/styles/main.css"'));
        assert.ok(adminHtml.includes('src="/src/main.js"'));
      }

      const blockedServer = await fetch(`${app.baseUrl}/server/db.js`);
      assert.equal(blockedServer.status, 403);

      // 3. POST /api/bookings (đặt phòng mới có mã khuyến mãi WELCOME10)
      const createRes = await apiRequest(app.baseUrl, 'POST', '/api/bookings', {
        roomTypeId: 'RT-STD',
        ratePlanId: 'RP-STD',
        checkInDate: '2026-12-10',
        checkOutDate: '2026-12-12',
        roomQuantity: 1,
        promoCode: 'WELCOME10',
        sourceChannel: SourceChannel.WEBSITE,
        guestInfo: {
          fullName: 'Phạm Hoàng Long',
          phone: '0908111222',
          email: 'long.pham@example.com',
          idType: 'CCCD',
          idNumber: '079201088999',
          nationality: 'Việt Nam',
        },
        now: '2026-12-02T10:00:00',
      });
      assert.equal(createRes.status, 201);
      const bookingId = createRes.data.booking.bookingId;
      assert.equal(createRes.data.booking.status, BookingStatus.TAM_GIU);

      // 4. POST /api/bookings/:id/confirm-deposit
      const depositRes = await apiRequest(
        app.baseUrl,
        'POST',
        `/api/bookings/${bookingId}/confirm-deposit`,
        {
          paymentMethod: { paymentType: PaymentType.CARD, cardBrand: 'VISA' },
          now: '2026-12-02T10:05:00',
        }
      );
      assert.equal(depositRes.status, 200);
      assert.equal(depositRes.data.booking.status, BookingStatus.DA_XAC_NHAN);
      assert.equal(depositRes.data.payment.paymentPurpose, 'DEPOSIT');

      // 5. POST /api/stays/check-in (lúc 10:30 -> phụ thu Early Check-in 30%)
      const checkInRes = await apiRequest(app.baseUrl, 'POST', '/api/stays/check-in', {
        bookingId,
        roomId: 'RM-104',
        guestList: [
          {
            fullName: 'Phạm Hoàng Long',
            phone: '0908111222',
            idType: 'CCCD',
            idNumber: '079201088999',
            nationality: 'Việt Nam',
          },
        ],
        now: '2026-12-10T10:30:00',
      });
      assert.equal(checkInRes.status, 201);
      const stayId = checkInRes.data.stay.stayId;
      assert.equal(checkInRes.data.room.status, RoomStatus.CO_KHACH);
      assert.equal(checkInRes.data.booking.status, BookingStatus.DA_NHAN_PHONG);
      assert.equal(checkInRes.data.earlyCheckInSurcharge.surchargeRate, 0.3);

      // 6. POST /api/stays/:id/declare-residence
      const declRes = await apiRequest(
        app.baseUrl,
        'POST',
        `/api/stays/${stayId}/declare-residence`,
        { now: '2026-12-10T10:40:00' }
      );
      assert.equal(declRes.status, 200);
      assert.equal(declRes.data.stay.residenceDeclared, true);
      assert.ok(declRes.data.ackCode);

      // 7. POST /api/folios/:stayId/charges (thêm dịch vụ phát sinh Minibar)
      const chargeRes = await apiRequest(
        app.baseUrl,
        'POST',
        `/api/folios/${stayId}/charges`,
        {
          serviceId: 'SRV-03',
          quantity: 2,
          note: '2 lon bia Minibar',
          now: '2026-12-10T20:00:00',
        }
      );
      assert.equal(chargeRes.status, 201);
      assert.equal(chargeRes.data.charge.subTotal, 100_000);

      // 8. POST /api/folios/:stayId/checkout (thanh toán chuyển khoản, kiểm tra balanceDue = 0)
      const checkoutRes = await apiRequest(
        app.baseUrl,
        'POST',
        `/api/folios/${stayId}/checkout`,
        {
          paymentMethod: 'CHUYEN_KHOAN',
          checkOutDateTime: '2026-12-12T11:30:00',
          bankCode: 'VCB',
        }
      );
      assert.equal(checkoutRes.status, 200);
      assert.equal(checkoutRes.data.folio.balanceDue, 0);
      assert.equal(checkoutRes.data.folio.status, 'SETTLED');
      assert.equal(checkoutRes.data.room.status, RoomStatus.TRONG_BAN);
      assert.equal(checkoutRes.data.booking.status, BookingStatus.DA_TRA_PHONG);
      assert.ok(checkoutRes.data.invoice.invoiceNumber);

      // 9. POST /api/rooms/:id/status (dọn phòng TRONG_BAN -> DANG_DON -> TRONG_SACH)
      const cleaningRes = await apiRequest(app.baseUrl, 'POST', '/api/rooms/RM-104/status', {
        newStatus: RoomStatus.DANG_DON,
        note: 'Bắt đầu dọn phòng 104',
        staffName: 'Nguyễn Hoài Quân',
        now: '2026-12-12T12:00:00',
      });
      assert.equal(cleaningRes.status, 200);
      assert.equal(cleaningRes.data.room.status, RoomStatus.DANG_DON);

      const cleanRes = await apiRequest(app.baseUrl, 'POST', '/api/rooms/RM-104/status', {
        newStatus: RoomStatus.TRONG_SACH,
        note: 'Hoàn tất nghiệm thu phòng 104',
        staffName: 'Nguyễn Hoài Quân',
        now: '2026-12-12T12:30:00',
      });
      assert.equal(cleanRes.status, 200);
      assert.equal(cleanRes.data.room.status, RoomStatus.TRONG_SACH);

      // Chặn chuyển CO_KHACH (RM-101) -> BAO_TRI trả 409 Conflict
      const illegalTransition = await apiRequest(app.baseUrl, 'POST', '/api/rooms/RM-101/status', {
        newStatus: RoomStatus.BAO_TRI,
      });
      assert.equal(illegalTransition.status, 409);
      assert.ok(illegalTransition.data.error.message.includes('CO_KHACH'));

      // 10. GET /api/reports
      const reportRes = await apiRequest(
        app.baseUrl,
        'GET',
        '/api/reports?startDate=2026-12-01&endDate=2026-12-15'
      );
      assert.equal(reportRes.status, 200);
      assert.ok(reportRes.data.totalRevenue > 0);
      assert.ok(reportRes.data.occupiedRoomNights >= 14);

      // 11. POST /api/reset -> khôi phục nguyên bản SeedData
      const resetRes = await apiRequest(app.baseUrl, 'POST', '/api/reset');
      assert.equal(resetRes.status, 200);
      assert.equal(resetRes.data.bookings.length, 7);
      assert.equal(resetRes.data.stays.length, 5);
      assert.equal(
        resetRes.data.rooms.find((r) => r.roomId === 'RM-104').status,
        RoomStatus.TRONG_SACH
      );
    } finally {
      await app.close();
    }
  });

  it('chống bán trùng phòng đồng thời (Promise.all 10 request đặt phòng cuối cùng qua /api/bookings và /api/ota/sync): đúng 1 thành công (201), 9 bị chặn (409 Conflict)', async () => {
    const app = await startTestServer();
    try {
      // RT-FAM có 3 phòng (401, 402, 403). Đặt trước 2 phòng trong khoảng [2026-12-20, 2026-12-22) để chỉ còn đúng 1 phòng cuối cùng!
      const preBook = await apiRequest(app.baseUrl, 'POST', '/api/bookings', {
        roomTypeId: 'RT-FAM',
        ratePlanId: 'RP-STD',
        checkInDate: '2026-12-20',
        checkOutDate: '2026-12-22',
        roomQuantity: 2,
        sourceChannel: SourceChannel.RECEPTION,
        guestInfo: {
          fullName: 'Đoàn Khách Trước',
          phone: '0901000001',
          idType: 'CCCD',
          idNumber: '079200000001',
        },
        now: '2026-12-02T09:00:00',
      });
      assert.equal(preBook.status, 201);

      // Bắn đồng thời 10 requests cạnh tranh 1 phòng cuối cùng (5 từ Website/Quầy, 5 từ OTA)
      const concurrentRequests = Array.from({ length: 10 }, (_, idx) => {
        if (idx % 2 === 0) {
          return apiRequest(app.baseUrl, 'POST', '/api/bookings', {
            roomTypeId: 'RT-FAM',
            ratePlanId: 'RP-STD',
            checkInDate: '2026-12-20',
            checkOutDate: '2026-12-22',
            roomQuantity: 1,
            sourceChannel: idx % 4 === 0 ? SourceChannel.WEBSITE : SourceChannel.RECEPTION,
            guestInfo: {
              fullName: `Khách Đua ${idx}`,
              phone: `09120000${String(idx).padStart(2, '0')}`,
              idType: 'CCCD',
              idNumber: `0792000100${String(idx).padStart(2, '0')}`,
            },
            now: '2026-12-02T11:00:00',
          });
        }
        return apiRequest(app.baseUrl, 'POST', '/api/ota/sync', {
          channel: idx % 3 === 0 ? 'AGODA' : 'BOOKING_COM',
          externalBookingId: `OTA-CONCURRENT-${idx}`,
          roomTypeId: 'RT-FAM',
          checkInDate: '2026-12-20',
          checkOutDate: '2026-12-22',
          roomQuantity: 1,
          guestName: `OTA Đua ${idx}`,
          guestPhone: `09880000${String(idx).padStart(2, '0')}`,
          idNumber: `P99000${String(idx).padStart(3, '0')}`,
          now: '2026-12-02T11:00:00',
        });
      });

      const results = await Promise.all(concurrentRequests);
      const createdList = results.filter((r) => r.status === 201);
      const conflictList = results.filter((r) => r.status === 409);

      assert.equal(createdList.length, 1);
      assert.equal(conflictList.length, 9);
      for (const fail of conflictList) {
        assert.equal(fail.data?.error?.code, 'INSUFFICIENT_INVENTORY');
      }

      // Kiểm tra lại SQLite thực sự chỉ lưu tổng cộng 3 phòng (2 phòng preBook + 1 phòng thắng) cho RT-FAM trong [12-20, 12-22)
      const finalState = await apiRequest(app.baseUrl, 'GET', '/api/state');
      const famHeldQty = finalState.data.bookings
        .filter(
          (b) =>
            b.roomTypeId === 'RT-FAM' &&
            b.checkInDate === '2026-12-20' &&
            b.checkOutDate === '2026-12-22' &&
            [BookingStatus.TAM_GIU, BookingStatus.DA_XAC_NHAN, BookingStatus.DA_NHAN_PHONG].includes(
              b.status
            )
        )
        .reduce((sum, b) => sum + b.roomQuantity, 0);
      assert.equal(famHeldQty, 3);
    } finally {
      await app.close();
    }
  });

  it('kiểm chứng các endpoints sửa/hủy/no-show, đổi phòng, khách hàng, mùa giá, rate plan & LocalStore sync', async () => {
    const app = await startTestServer();
    try {
      // 1. Sửa & hủy booking
      const modRes = await apiRequest(app.baseUrl, 'PUT', '/api/bookings/BK-005', {
        checkInDate: '2026-12-08',
        checkOutDate: '2026-12-10',
        now: '2026-12-02T12:00:00',
      });
      assert.equal(modRes.status, 200);
      assert.equal(modRes.data.booking.checkInDate, '2026-12-08');

      const cancelRes = await apiRequest(app.baseUrl, 'POST', '/api/bookings/BK-005/cancel', {
        cancelDate: '2026-12-02',
      });
      assert.equal(cancelRes.status, 200);
      assert.equal(cancelRes.data.booking.status, BookingStatus.DA_HUY);

      // 2. Scan no-show
      const scanRes = await apiRequest(app.baseUrl, 'POST', '/api/bookings/scan-noshow', {
        now: '2026-12-03T18:15:00',
      });
      assert.equal(scanRes.status, 200);
      assert.ok(scanRes.data.noShowBookings.some((b) => b.bookingId === 'BK-006'));

      // 3. Đổi phòng STAY-001 -> RM-104
      const changeRes = await apiRequest(app.baseUrl, 'POST', '/api/stays/STAY-001/change-room', {
        newRoomId: 'RM-104',
        reason: 'Khách yêu cầu phòng gần thang máy',
        now: '2026-12-02T15:00:00',
      });
      assert.equal(changeRes.status, 200);
      assert.equal(changeRes.data.newRoom.status, RoomStatus.CO_KHACH);
      assert.equal(changeRes.data.oldRoom.status, RoomStatus.TRONG_BAN);

      // 4. Guests CRUD
      const guestCreate = await apiRequest(app.baseUrl, 'POST', '/api/guests', {
        fullName: 'Vũ Thị Hà',
        phone: '0903334445',
        email: 'ha.vu@example.com',
        idType: 'CCCD',
        idNumber: '079302011223',
        nationality: 'Việt Nam',
      });
      assert.equal(guestCreate.status, 201);
      const createdGuestId = guestCreate.data.guest.guestId;

      const guestUpdate = await apiRequest(app.baseUrl, 'PUT', `/api/guests/${createdGuestId}`, {
        fullName: 'Vũ Thị Hà (VIP)',
        guestType: 'KHACH_DOAN',
      });
      assert.equal(guestUpdate.status, 200);
      assert.equal(guestUpdate.data.guest.guestType, 'KHACH_DOAN');

      // 5. Seasons & RatePlans
      const overlapSeason = await apiRequest(app.baseUrl, 'POST', '/api/seasons', {
        name: 'Mùa Trùng Lịch',
        startDate: '2026-12-20',
        endDate: '2026-12-26',
        priceMultiplier: 1.5,
      });
      assert.equal(overlapSeason.status, 409);
      assert.equal(overlapSeason.data.error.code, 'SEASON_OVERLAP');

      const newSeason = await apiRequest(app.baseUrl, 'POST', '/api/seasons', {
        name: 'Mùa Xuân 2027',
        startDate: '2027-02-01',
        endDate: '2027-02-15',
        priceMultiplier: 1.25,
      });
      assert.equal(newSeason.status, 201);
      const seasonId = newSeason.data.season.seasonId;

      const delSeason = await apiRequest(app.baseUrl, 'DELETE', `/api/seasons/${seasonId}`);
      assert.equal(delSeason.status, 200);

      const rpUpdate = await apiRequest(app.baseUrl, 'PUT', '/api/rate-plans/RP-STD', {
        weekendMultiplier: 1.25,
      });
      assert.equal(rpUpdate.status, 200);
      assert.equal(rpUpdate.data.ratePlan.weekendMultiplier, 1.25);

      // 6. LocalStore phát hiện & đồng bộ với Backend
      const store = new LocalStore({
        storageKey: 'test_sqlite_backend_sync_key',
        apiBase: app.baseUrl,
      });
      store.clear();

      const probe = await store.detectBackend({ timeoutMs: 600 });
      assert.equal(probe.available, true);
      assert.equal(probe.info.engine, 'node:sqlite');

      const loadedState = await store.loadFromBackend();
      assert.equal(store.getStorageMode(), 'sqlite');
      assert.equal(
        loadedState.ratePlans.find((rp) => rp.ratePlanId === 'RP-STD').weekendMultiplier,
        1.25
      );

      // Đồng bộ PUT /api/state qua LocalStore
      const modified = store.load();
      modified.guests.push({
        guestId: 'G-SYNC-99',
        fullName: 'Khách Đồng Bộ SQLite',
        phone: '0909123456',
        email: 'sync@example.com',
        idType: 'CCCD',
        idNumber: '079299998888',
        nationality: 'Việt Nam',
        guestType: 'KHACH_LE',
      });
      await store.syncToBackend(modified);
      const verifiedRemote = await apiRequest(app.baseUrl, 'GET', '/api/state');
      assert.ok(verifiedRemote.data.guests.some((g) => g.guestId === 'G-SYNC-99'));

      const afterReset = await store.resetBackend();
      assert.equal(afterReset.bookings.length, 7);
      assert.ok(!afterReset.guests.some((g) => g.guestId === 'G-SYNC-99'));
      store.clear();
    } finally {
      await app.close();
    }
  });

  it('kiểm chứng ROLLBACK ACID khi lỗi nghiệp vụ, lưu bền vững trên file .db thực tế và fallback offline khi không có Backend', async () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sgu-hotel-pms-test-'));
    const tempDbPath = path.join(tempDir, 'hotel_test.db');

    const app1 = createAppServer({ dbPath: tempDbPath, port: 0 });
    await new Promise((resolve) => app1.listen(0, '127.0.0.1', resolve));
    const url1 = `http://127.0.0.1:${app1.address().port}`;

    try {
      // 1. Tạo booking trên file DB
      const created = await apiRequest(url1, 'POST', '/api/bookings', {
        roomTypeId: 'RT-STD',
        ratePlanId: 'RP-STD',
        checkInDate: '2026-12-14',
        checkOutDate: '2026-12-16',
        guestInfo: {
          fullName: 'Trần Bền Vững',
          phone: '0907778889',
          idType: 'CCCD',
          idNumber: '079200098877',
        },
        now: '2026-12-02T10:00:00',
      });
      assert.equal(created.status, 201);
      const createdCode = created.data.booking.bookingCode;

      // 2. Giả lập lỗi thanh toán check-out (BR-12) -> phải ROLLBACK hoàn toàn, không ghi payment FAILED dở dang
      const beforePayments = (await apiRequest(url1, 'GET', '/api/state')).data.payments.length;
      const failedCheckout = await apiRequest(url1, 'POST', '/api/folios/STAY-001/checkout', {
        paymentMethod: 'THE',
        checkOutDateTime: '2026-12-04T15:30:00',
        simulatePaymentFailure: true,
      });
      assert.equal(failedCheckout.status, 409);
      const afterState = (await apiRequest(url1, 'GET', '/api/state')).data;
      assert.equal(afterState.payments.length, beforePayments);
      assert.equal(afterState.stays.find((s) => s.stayId === 'STAY-001').checkOutTime, null);

      await new Promise((resolve) => app1.close(resolve));

      // 3. Khởi động lại server mở cùng file tempDbPath -> booking vẫn tồn tại bền vững trên đĩa!
      const app2 = createAppServer({ dbPath: tempDbPath, port: 0 });
      await new Promise((resolve) => app2.listen(0, '127.0.0.1', resolve));
      const url2 = `http://127.0.0.1:${app2.address().port}`;
      try {
        const persisted = await apiRequest(url2, 'GET', '/api/state');
        assert.equal(persisted.status, 200);
        assert.ok(persisted.data.bookings.some((b) => b.bookingCode === createdCode));
      } finally {
        await new Promise((resolve) => app2.close(resolve));
      }

      // 4. Khi server đã tắt, LocalStore.detectBackend() trả available: false và giữ chế độ offline
      const offlineStore = new LocalStore({
        storageKey: 'test_offline_fallback_key',
        apiBase: url2,
      });
      const probeOffline = await offlineStore.detectBackend({ timeoutMs: 300 });
      assert.equal(probeOffline.available, false);
      assert.equal(offlineStore.getStorageMode(), 'memory');
    } finally {
      try {
        fs.rmSync(tempDir, { recursive: true, force: true });
      } catch {
        // Bỏ qua nếu hệ điều hành giữ khóa tạm
      }
    }
  });
});
