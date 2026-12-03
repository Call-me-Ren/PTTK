import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatTime,
  escapeHtml,
  ROOM_STATUS_META,
  BOOKING_STATUS_META,
} from '../src/ui/UiUtils.js';
import {
  SCREEN_REGISTRY,
  DEFAULT_SIMULATED_NOW,
  parseScreenIdFromHash,
} from '../src/main.js';
import {
  GUEST_TABS,
  DEFAULT_GUEST_NOW,
  parseGuestTabFromHash,
} from '../src/guest-app.js';
import {
  findBookingsForCustomer,
  lookupBookingsByQuery,
} from '../src/ui/guest/myBookings.js';
import { loginCustomer } from '../src/domain/AuthService.js';
import { createSeedData, RoomStatus, BookingStatus } from '../src/domain/SeedData.js';

describe('UiUtils — Định dạng tiền VNĐ, ngày DD/MM/YYYY & escapeHtml', () => {
  it('formatCurrency() định dạng chính xác tiền VNĐ cho số dương, âm, 0 và giá trị rỗng', () => {
    assert.equal(formatCurrency(600000), '600.000 VNĐ');
    assert.equal(formatCurrency(1200000), '1.200.000 VNĐ');
    assert.equal(formatCurrency(0), '0 VNĐ');
    assert.equal(formatCurrency(-306000), '-306.000 VNĐ');
    assert.equal(formatCurrency(1250000, { suffix: 'đ' }), '1.250.000 đ');
    assert.equal(formatCurrency(null), '0 VNĐ');
  });

  it('formatDate(), formatDateTime(), formatTime() định dạng chuẩn DD/MM/YYYY không lệch múi giờ', () => {
    assert.equal(formatDate('2026-12-02'), '02/12/2026');
    assert.equal(formatDate('2026-12-01T23:20:00'), '01/12/2026');
    assert.equal(formatDateTime('2026-12-02T14:35:00'), '02/12/2026 14:35');
    assert.equal(formatDateTime('2026-12-02T14:35:09', { includeSeconds: true }), '02/12/2026 14:35:09');
    assert.equal(formatTime('2026-12-02T08:00:00'), '08:00');
    assert.equal(formatDate(''), '—');
  });

  it('escapeHtml() loại bỏ ký tự HTML nguy hiểm', () => {
    assert.equal(
      escapeHtml(`<script>alert("xss & 'test'")</script>`),
      '&lt;script&gt;alert(&quot;xss &amp; &#39;test&#39;&quot;)&lt;/script&gt;'
    );
  });

  it('ROOM_STATUS_META & BOOKING_STATUS_META bao phủ đủ trạng thái SeedData', () => {
    for (const status of Object.values(RoomStatus)) {
      assert.ok(ROOM_STATUS_META[status], `Thiếu metadata cho RoomStatus.${status}`);
    }
    for (const status of Object.values(BookingStatus)) {
      assert.ok(BOOKING_STATUS_META[status], `Thiếu metadata cho BookingStatus.${status}`);
    }
  });
});

describe('Shell Router & 8-Screen Registry (main.js)', () => {
  it('đăng ký đủ đúng 8 màn hình screen-1..screen-8 với hàm render(container, ctx)', () => {
    assert.equal(SCREEN_REGISTRY.length, 8);
    SCREEN_REGISTRY.forEach((entry, idx) => {
      assert.equal(entry.id, `screen-${idx + 1}`);
      assert.equal(typeof entry.module.render, 'function');
      assert.equal(entry.module.meta?.id, entry.id);
    });
  });

  it('parseScreenIdFromHash() phân giải chính xác #screen-1..#screen-8 và fallback screen-1', () => {
    assert.equal(parseScreenIdFromHash('#screen-1'), 'screen-1');
    assert.equal(parseScreenIdFromHash('#screen-3'), 'screen-3');
    assert.equal(parseScreenIdFromHash('#/screen-8'), 'screen-8');
    assert.equal(parseScreenIdFromHash('#screen-4?bookingId=BK-005'), 'screen-4');
    assert.equal(parseScreenIdFromHash(''), 'screen-1');
    assert.equal(parseScreenIdFromHash('#unknown'), 'screen-1');
    assert.equal(DEFAULT_SIMULATED_NOW, '2026-12-02T14:35:00');
  });
});

describe('Guest Portal Router & My Bookings Lookup (guest-app.js & myBookings.js)', () => {
  it('đăng ký đủ 2 tab Trang Khách (book, my-bookings) và phân giải hash chính xác', () => {
    assert.equal(GUEST_TABS.length, 2);
    assert.deepEqual(
      GUEST_TABS.map((t) => t.id),
      ['book', 'my-bookings']
    );
    assert.equal(parseGuestTabFromHash(''), 'book');
    assert.equal(parseGuestTabFromHash('#book'), 'book');
    assert.equal(parseGuestTabFromHash('#my-bookings'), 'my-bookings');
    assert.equal(parseGuestTabFromHash('#/my-bookings'), 'my-bookings');
    assert.equal(parseGuestTabFromHash('#screen-2'), 'my-bookings');
    assert.equal(parseGuestTabFromHash('#unknown'), 'book');
    assert.equal(DEFAULT_GUEST_NOW, '2026-12-02T14:35:00');
  });

  it('findBookingsForCustomer() lọc chính xác đơn của khách đăng nhập và lookupBookingsByQuery() tra cứu theo mã/SĐT', () => {
    const state = createSeedData();
    const auth = loginCustomer(state, {
      identifier: 'minh.nguyen@example.com',
      password: '123456',
    });

    const acc1Bookings = findBookingsForCustomer(state, auth);
    assert.deepEqual(
      acc1Bookings.map((b) => b.bookingId).sort(),
      ['BK-001', 'BK-007']
    );

    const byCode = lookupBookingsByQuery(state, 'bk-202612-005');
    assert.equal(byCode.length, 1);
    assert.equal(byCode[0].bookingId, 'BK-005');

    const byPhone = lookupBookingsByQuery(state, '0938 112 233');
    assert.equal(byPhone.length, 1);
    assert.equal(byPhone[0].bookingId, 'BK-005');

    assert.deepEqual(lookupBookingsByQuery(state, ''), []);
    assert.deepEqual(lookupBookingsByQuery(state, 'BK-KHONG-TON-TAI'), []);
  });
});
