import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { createSeedData, RoomStatus } from '../src/domain/SeedData.js';
import { StayService } from '../src/domain/StayService.js';
import {
  DEFAULT_RACK_DAYS,
  DEFAULT_RACK_START_DATE,
  buildRoomRackData,
} from '../src/ui/screens/screen3.js';

describe('Screen 3 — Room Rack / Tape Chart Matrix (TASK-44)', () => {
  it('hiển thị mặc định 10 ngày từ 2026-12-01 và đủ 20 phòng chuẩn 101–403 theo 4 tầng', () => {
    const state = createSeedData();
    const rack = buildRoomRackData(state, {
      startDate: DEFAULT_RACK_START_DATE,
      daysCount: DEFAULT_RACK_DAYS,
      todayDate: '2026-12-02',
      nowIso: '2026-12-02T14:35:00',
    });

    assert.equal(rack.days.length, 10);
    assert.equal(rack.days[0].date, '2026-12-01');
    assert.equal(rack.days[9].date, '2026-12-10');
    assert.equal(rack.totalRoomsCount, 20);
    assert.equal(rack.filteredRoomsCount, 20);
    assert.equal(rack.floorGroups.length, 4);

    const floorRooms = rack.floorGroups.map((g) => g.rows.map((r) => r.room.roomNumber));
    assert.deepEqual(floorRooms, [
      ['101', '102', '103', '104', '105', '106'],
      ['201', '202', '203', '204', '205', '206'],
      ['301', '302', '303', '304', '305'],
      ['401', '402', '403'],
    ]);

    // Kiểm tra đánh dấu hôm nay (02/12) và cuối tuần T6/T7 (04/12, 05/12)
    assert.equal(rack.days.find((d) => d.date === '2026-12-02').isToday, true);
    assert.equal(rack.days.find((d) => d.date === '2026-12-04').isWeekend, true);
    assert.equal(rack.days.find((d) => d.date === '2026-12-05').isWeekend, true);
    assert.equal(rack.days.find((d) => d.date === '2026-12-06').isWeekend, false);
  });

  it('biểu diễn Stay bars theo khoảng nửa mở [a, b) — check-out và check-in cùng ngày kế tiếp không chồng đè', () => {
    const state = createSeedData();
    // Thêm một lượt Stay kế tiếp trên phòng 101 bắt đầu đúng ngày checkOutDate của STAY-001 (2026-12-04)
    state.stays.push({
      stayId: 'STAY-999',
      bookingId: 'BK-001',
      roomId: 'RM-101',
      checkInDate: '2026-12-04',
      checkOutDate: '2026-12-07',
      checkInTime: '2026-12-04T14:00:00',
      checkOutTime: null,
      status: 'DANG_O',
      residenceDeclared: false,
      declarationDeadline: '2026-12-04T23:00:00',
    });

    const rack = buildRoomRackData(state, {
      startDate: '2026-12-01',
      daysCount: 14,
      todayDate: '2026-12-02',
      nowIso: '2026-12-02T14:35:00',
    });

    assert.equal(rack.days.length, 14);
    const room101 = rack.floorGroups[0].rows.find((r) => r.room.roomNumber === '101');
    assert.equal(room101.bars.length, 2);
    assert.equal(room101.laneCount, 1);

    const [stay1, stay2] = room101.bars;
    assert.equal(stay1.stay.stayId, 'STAY-001');
    assert.equal(stay1.gridColStart, 2);
    assert.equal(stay1.gridColEnd, 5); // [12-01, 12-04) => 3 đêm

    assert.equal(stay2.stay.stayId, 'STAY-999');
    assert.equal(stay2.gridColStart, 5); // Bắt đầu ngay tại cột 12-04, tiếp giáp không chồng đè!
    assert.equal(stay2.gridColEnd, 8);
    assert.equal(stay1.lane, 0);
    assert.equal(stay2.lane, 0);

    // Kiểm tra cảnh báo quá hạn khai báo lưu trú CA (BR-10) trên phòng 401 (STAY-004 hạn 08:00)
    const room401 = rack.floorGroups[3].rows.find((r) => r.room.roomNumber === '401');
    assert.equal(room401.bars[0].isOverdue, true);
  });

  it('lọc chính xác theo hạng phòng, trạng thái phòng và hỗ trợ 7 ngày / 14 ngày', () => {
    const state = createSeedData();

    const deluxeOnly = buildRoomRackData(state, {
      startDate: '2026-12-01',
      daysCount: 7,
      roomTypeFilter: 'RT-DLX',
    });
    assert.equal(deluxeOnly.days.length, 7);
    assert.equal(deluxeOnly.filteredRoomsCount, 5);
    assert.deepEqual(
      deluxeOnly.floorGroups[0].rows.map((r) => r.room.roomNumber),
      ['301', '302', '303', '304', '305']
    );

    const maintOnly = buildRoomRackData(state, {
      startDate: '2026-12-01',
      daysCount: 14,
      statusFilter: RoomStatus.BAO_TRI,
    });
    assert.equal(maintOnly.days.length, 14);
    assert.equal(maintOnly.filteredRoomsCount, 1);
    assert.equal(maintOnly.floorGroups[0].rows[0].room.roomNumber, '305');
  });

  it('cập nhật đúng vị trí Stay bar & trạng thái phòng sau khi Đổi phòng (StayService.changeRoom)', () => {
    const state = createSeedData();
    StayService.changeRoom(
      state,
      'STAY-001',
      'RM-104',
      'Khách yêu cầu phòng yên tĩnh hơn',
      '2026-12-02T15:00:00'
    );

    const rack = buildRoomRackData(state, {
      startDate: '2026-12-01',
      daysCount: 10,
      todayDate: '2026-12-02',
      nowIso: '2026-12-02T15:00:00',
    });

    const floor1 = rack.floorGroups[0].rows;
    const room101 = floor1.find((r) => r.room.roomNumber === '101');
    const room104 = floor1.find((r) => r.room.roomNumber === '104');

    assert.equal(room101.room.status, RoomStatus.TRONG_BAN);
    assert.equal(room101.bars.length, 0);
    assert.equal(room104.room.status, RoomStatus.CO_KHACH);
    assert.equal(room104.bars.length, 1);
    assert.equal(room104.bars[0].stay.stayId, 'STAY-001');
  });
});
