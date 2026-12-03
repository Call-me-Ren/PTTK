/**
 * server/db.js — Tầng lưu trữ SQLite thật (16 bảng 3NF khớp 1-1 database/schema.sql)
 * sử dụng module tích hợp `node:sqlite` (Node.js 22+/26, không cần npm install).
 *
 * Bảo đảm:
 * - PRAGMA foreign_keys = ON
 * - Đủ 16 bảng, khóa chính/ngoại, ràng buộc CHECK (BR-01..BR-12) & Trigger chống chồng lấn
 * - Mọi ghi dữ liệu & nghiệp vụ chạy trong BEGIN IMMEDIATE ... COMMIT (ROLLBACK nếu lỗi)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { createSeedData } from '../src/domain/SeedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DEFAULT_DB_PATH = path.resolve(__dirname, '../data/hotel.db');

export const TABLE_NAMES = Object.freeze([
  'seasons',
  'rate_plans',
  'promotions',
  'room_types',
  'rooms',
  'housekeeping_logs',
  'guests',
  'customer_accounts',
  'bookings',
  'stays',
  'stay_guests',
  'residence_declarations',
  'folios',
  'services',
  'folio_charges',
  'payments',
  'invoices',
]);

const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

-- 1. Mùa giá theo khoảng ngày nửa mở [start_date, end_date) (BR-08)
CREATE TABLE IF NOT EXISTS seasons (
  season_id        TEXT PRIMARY KEY,
  name             TEXT NOT NULL,
  start_date       TEXT NOT NULL,
  end_date         TEXT NOT NULL,
  price_multiplier REAL NOT NULL,
  CHECK (start_date < end_date),
  CHECK (price_multiplier > 0)
);

-- 2. Chính sách giá & tỷ lệ đặt cọc (BR-03, BR-08)
CREATE TABLE IF NOT EXISTS rate_plans (
  rate_plan_id       TEXT PRIMARY KEY,
  code               TEXT UNIQUE,
  name               TEXT NOT NULL UNIQUE,
  weekend_multiplier REAL NOT NULL,
  is_refundable      INTEGER NOT NULL,
  deposit_percent    REAL NOT NULL,
  CHECK (weekend_multiplier > 0),
  CHECK (is_refundable IN (0, 1)),
  CHECK (deposit_percent >= 0 AND deposit_percent <= 100)
);

-- 3. Mã khuyến mãi (BR-09)
CREATE TABLE IF NOT EXISTS promotions (
  promo_id           TEXT PRIMARY KEY,
  code               TEXT NOT NULL UNIQUE,
  description        TEXT,
  discount_type      TEXT NOT NULL,
  discount_value     REAL NOT NULL,
  start_date         TEXT NOT NULL,
  end_date           TEXT NOT NULL,
  max_usage          INTEGER NOT NULL,
  used_count         INTEGER NOT NULL DEFAULT 0,
  min_booking_amount REAL NOT NULL DEFAULT 0,
  CHECK (start_date < end_date),
  CHECK (discount_type IN ('PERCENT', 'FIXED', 'FIXED_AMOUNT')),
  CHECK (discount_value > 0),
  CHECK (max_usage >= 0 AND used_count >= 0 AND used_count <= max_usage),
  CHECK (min_booking_amount >= 0)
);

-- 4. Loại phòng / Hạng phòng (BR-02, NFR-01)
CREATE TABLE IF NOT EXISTS room_types (
  room_type_id       TEXT PRIMARY KEY,
  code               TEXT NOT NULL UNIQUE,
  name               TEXT NOT NULL,
  max_occupancy      INTEGER NOT NULL,
  area               REAL NOT NULL,
  base_price         REAL NOT NULL,
  amenities          TEXT,
  total_active_rooms INTEGER NOT NULL,
  CHECK (max_occupancy > 0),
  CHECK (area > 0),
  CHECK (base_price > 0),
  CHECK (total_active_rooms >= 0)
);

-- 5. Phòng vật lý cụ thể (20 phòng: 101-106, 201-206, 301-305, 401-403)
CREATE TABLE IF NOT EXISTS rooms (
  room_id      TEXT PRIMARY KEY,
  room_type_id TEXT NOT NULL REFERENCES room_types(room_type_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  room_number  TEXT NOT NULL UNIQUE,
  floor        INTEGER NOT NULL,
  status       TEXT NOT NULL DEFAULT 'TRONG_SACH',
  updated_at   TEXT NOT NULL,
  CHECK (floor > 0),
  CHECK (status IN ('TRONG_SACH', 'CO_KHACH', 'TRONG_BAN', 'DANG_DON', 'BAO_TRI'))
);

-- 6. Nhật ký chuyển trạng thái buồng phòng & bảo trì (UC-07, BR-11)
CREATE TABLE IF NOT EXISTS housekeeping_logs (
  log_id          TEXT PRIMARY KEY,
  room_id         TEXT NOT NULL REFERENCES rooms(room_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  previous_status TEXT NOT NULL,
  new_status      TEXT NOT NULL,
  staff_name      TEXT NOT NULL,
  note            TEXT,
  logged_at       TEXT NOT NULL,
  CHECK (previous_status IN ('TRONG_SACH', 'CO_KHACH', 'TRONG_BAN', 'DANG_DON', 'BAO_TRI')),
  CHECK (new_status IN ('TRONG_SACH', 'CO_KHACH', 'TRONG_BAN', 'DANG_DON', 'BAO_TRI'))
);

-- 7. Hồ sơ khách đặt phòng & lưu trú (UC-08, BR-10)
CREATE TABLE IF NOT EXISTS guests (
  guest_id    TEXT PRIMARY KEY,
  full_name   TEXT NOT NULL,
  phone       TEXT NOT NULL DEFAULT '',
  email       TEXT,
  id_type     TEXT NOT NULL DEFAULT 'CCCD',
  id_number   TEXT NOT NULL DEFAULT '',
  nationality TEXT NOT NULL DEFAULT 'Việt Nam',
  guest_type  TEXT NOT NULL DEFAULT 'KHACH_LE',
  CHECK (id_type IN ('CCCD', 'PASSPORT', 'CMND')),
  CHECK (guest_type IN ('KHACH_LE', 'KHACH_DOAN'))
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_guests_unique_id_number
  ON guests(id_number) WHERE id_number <> '';

-- 7b. Tài khoản đăng nhập khách hàng (AuthService)
CREATE TABLE IF NOT EXISTS customer_accounts (
  account_id    TEXT PRIMARY KEY,
  guest_id      TEXT NOT NULL REFERENCES guests(guest_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  email         TEXT NOT NULL UNIQUE,
  phone         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TEXT NOT NULL,
  is_current    INTEGER NOT NULL DEFAULT 0,
  CHECK (is_current IN (0, 1))
);

-- 8. Đơn đặt phòng theo RoomType & khoảng nửa mở [check_in_date, check_out_date)
CREATE TABLE IF NOT EXISTS bookings (
  booking_id            TEXT PRIMARY KEY,
  booking_code          TEXT NOT NULL UNIQUE,
  guest_id              TEXT NOT NULL REFERENCES guests(guest_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  room_type_id          TEXT NOT NULL REFERENCES room_types(room_type_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  rate_plan_id          TEXT NOT NULL REFERENCES rate_plans(rate_plan_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  promo_id              TEXT REFERENCES promotions(promo_id) ON DELETE SET NULL ON UPDATE CASCADE,
  check_in_date         TEXT NOT NULL,
  check_out_date        TEXT NOT NULL,
  room_quantity         INTEGER NOT NULL,
  total_room_charge     REAL NOT NULL DEFAULT 0,
  discount_amount       REAL NOT NULL DEFAULT 0,
  deposit_amount        REAL NOT NULL DEFAULT 0,
  status                TEXT NOT NULL DEFAULT 'TAM_GIU',
  source_channel        TEXT NOT NULL DEFAULT 'WEBSITE',
  hold_expires_at       TEXT,
  created_at            TEXT NOT NULL,
  external_booking_id   TEXT,
  special_requests      TEXT,
  cancelled_at          TEXT,
  cancel_reason         TEXT,
  cancellation_fee      REAL,
  refund_amount         REAL,
  no_show_marked_at     TEXT,
  late_arrival_notified INTEGER,
  CHECK (check_in_date < check_out_date),
  CHECK (room_quantity > 0),
  CHECK (total_room_charge >= 0),
  CHECK (discount_amount >= 0),
  CHECK (deposit_amount >= 0),
  CHECK (status IN ('TAM_GIU', 'DA_XAC_NHAN', 'DA_NHAN_PHONG', 'DA_TRA_PHONG', 'DA_HUY', 'KHONG_DEN')),
  CHECK (source_channel IN ('WEBSITE', 'OTA', 'OTA_BOOKING_COM', 'OTA_AGODA', 'RECEPTION', 'WALK_IN'))
);

-- 9. Lượt lưu trú thực tế tại phòng vật lý cụ thể (BR-01, BR-02, NFR-01)
CREATE TABLE IF NOT EXISTS stays (
  stay_id              TEXT PRIMARY KEY,
  booking_id           TEXT NOT NULL REFERENCES bookings(booking_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  room_id              TEXT NOT NULL REFERENCES rooms(room_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  check_in_date        TEXT NOT NULL,
  check_out_date       TEXT NOT NULL,
  check_in_time        TEXT NOT NULL,
  check_out_time       TEXT,
  status               TEXT,
  room_change_reason   TEXT,
  residence_declared   INTEGER NOT NULL DEFAULT 0,
  declaration_deadline TEXT,
  declaration_ack_code TEXT,
  CHECK (check_in_date < check_out_date),
  CHECK (check_out_time IS NULL OR check_out_time >= check_in_time),
  CHECK (residence_declared IN (0, 1))
);

-- 10. Liên kết N-N Stay & Guest
CREATE TABLE IF NOT EXISTS stay_guests (
  stay_id          TEXT NOT NULL REFERENCES stays(stay_id) ON DELETE CASCADE ON UPDATE CASCADE,
  guest_id         TEXT NOT NULL REFERENCES guests(guest_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  is_primary_guest INTEGER NOT NULL DEFAULT 0,
  added_at         TEXT NOT NULL,
  PRIMARY KEY (stay_id, guest_id),
  CHECK (is_primary_guest IN (0, 1))
);

-- 11. Khai báo lưu trú Công an (BR-10)
CREATE TABLE IF NOT EXISTS residence_declarations (
  declaration_id       TEXT PRIMARY KEY,
  stay_id              TEXT NOT NULL REFERENCES stays(stay_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  declaration_deadline TEXT NOT NULL,
  declared_at          TEXT,
  status               TEXT NOT NULL DEFAULT 'PENDING',
  ack_code             TEXT,
  guest_count          INTEGER NOT NULL,
  error_message        TEXT,
  CHECK (guest_count > 0),
  CHECK (status IN ('PENDING', 'SUBMITTED', 'DECLARED', 'FAILED'))
);

-- 12. Hồ sơ công nợ 1-1 với Stay (BR-12)
CREATE TABLE IF NOT EXISTS folios (
  folio_id             TEXT PRIMARY KEY,
  stay_id              TEXT NOT NULL UNIQUE REFERENCES stays(stay_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  total_room_charge    REAL NOT NULL DEFAULT 0,
  total_service_charge REAL NOT NULL DEFAULT 0,
  deposit_deducted     REAL NOT NULL DEFAULT 0,
  discount_amount      REAL NOT NULL DEFAULT 0,
  balance_due          REAL NOT NULL DEFAULT 0,
  status               TEXT NOT NULL DEFAULT 'OPEN',
  CHECK (total_room_charge >= 0 AND deposit_deducted >= 0 AND discount_amount >= 0),
  CHECK (status IN ('OPEN', 'SETTLED', 'VOID'))
);

-- 13. Danh mục 13 dịch vụ phụ trợ
CREATE TABLE IF NOT EXISTS services (
  service_id   TEXT PRIMARY KEY,
  service_code TEXT NOT NULL UNIQUE,
  name         TEXT NOT NULL,
  category     TEXT NOT NULL,
  unit_price   REAL NOT NULL,
  unit         TEXT NOT NULL,
  is_active    INTEGER NOT NULL DEFAULT 1,
  CHECK (unit_price >= 0),
  CHECK (is_active IN (0, 1))
);

-- 14. Khoản mục chi phí trong Folio (Composition 1 *-- 0..*)
CREATE TABLE IF NOT EXISTS folio_charges (
  charge_id   TEXT PRIMARY KEY,
  folio_id    TEXT NOT NULL REFERENCES folios(folio_id) ON DELETE CASCADE ON UPDATE CASCADE,
  service_id  TEXT REFERENCES services(service_id) ON DELETE SET NULL ON UPDATE CASCADE,
  charge_type TEXT NOT NULL,
  description TEXT NOT NULL,
  note        TEXT,
  quantity    INTEGER NOT NULL,
  unit_price  REAL NOT NULL,
  sub_total   REAL NOT NULL,
  charged_at  TEXT NOT NULL,
  CHECK (quantity > 0),
  CHECK (unit_price >= 0 OR charge_type IN ('ROOM_DIFF', 'ADJUSTMENT')),
  CHECK (charge_type IN ('ROOM_CHARGE', 'SERVICE', 'EARLY_CHECKIN', 'LATE_CHECKOUT', 'DAMAGE_FEE', 'ROOM_UPGRADE', 'ROOM_DIFF', 'ADJUSTMENT'))
);

-- 15. Giao dịch thanh toán (CARD / BANK_TRANSFER / CASH)
CREATE TABLE IF NOT EXISTS payments (
  payment_id         TEXT PRIMARY KEY,
  booking_id         TEXT REFERENCES bookings(booking_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  folio_id           TEXT REFERENCES folios(folio_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  amount             REAL NOT NULL,
  paid_at            TEXT NOT NULL,
  payment_type       TEXT NOT NULL,
  payment_purpose    TEXT NOT NULL,
  status             TEXT NOT NULL DEFAULT 'PENDING',
  transaction_ref    TEXT UNIQUE,
  card_brand         TEXT,
  masked_card_number TEXT,
  auth_code          TEXT,
  bank_code          TEXT,
  account_number     TEXT,
  qr_reference       TEXT,
  received_amount    REAL,
  change_amount      REAL,
  cashier_name       TEXT,
  CHECK (amount >= 0),
  CHECK (booking_id IS NOT NULL OR folio_id IS NOT NULL),
  CHECK (payment_type IN ('CARD', 'BANK_TRANSFER', 'CASH')),
  CHECK (payment_purpose IN ('DEPOSIT', 'SETTLEMENT', 'REFUND')),
  CHECK (status IN ('PENDING', 'SUCCEEDED', 'FAILED', 'REFUNDED')),
  CHECK ((received_amount IS NULL OR received_amount >= 0) AND (change_amount IS NULL OR change_amount >= 0))
);

-- 16. Hóa đơn chính thức xuất từ Folio (BR-12)
CREATE TABLE IF NOT EXISTS invoices (
  invoice_id     TEXT PRIMARY KEY,
  folio_id       TEXT NOT NULL UNIQUE REFERENCES folios(folio_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  invoice_number TEXT NOT NULL UNIQUE,
  issued_at      TEXT NOT NULL,
  total_amount   REAL NOT NULL,
  tax_amount     REAL NOT NULL DEFAULT 0,
  grand_total    REAL NOT NULL,
  pdf_url        TEXT,
  CHECK (total_amount >= 0 AND tax_amount >= 0 AND grand_total >= 0)
);

-- Trigger chống chồng lấn khoảng ngày Season [start_date, end_date)
CREATE TRIGGER IF NOT EXISTS trg_seasons_no_overlap_insert
BEFORE INSERT ON seasons
BEGIN
  SELECT CASE
    WHEN EXISTS (
      SELECT 1 FROM seasons s
      WHERE s.season_id <> NEW.season_id
        AND NEW.start_date < s.end_date
        AND s.start_date < NEW.end_date
    )
    THEN RAISE(ABORT, 'SEASON_OVERLAP: Khoảng ngày mùa giá bị chồng lấn [start_date, end_date).')
  END;
END;

CREATE TRIGGER IF NOT EXISTS trg_seasons_no_overlap_update
BEFORE UPDATE OF start_date, end_date ON seasons
BEGIN
  SELECT CASE
    WHEN EXISTS (
      SELECT 1 FROM seasons s
      WHERE s.season_id <> NEW.season_id
        AND NEW.start_date < s.end_date
        AND s.start_date < NEW.end_date
    )
    THEN RAISE(ABORT, 'SEASON_OVERLAP: Khoảng ngày mùa giá bị chồng lấn [start_date, end_date).')
  END;
END;

-- Trigger chống chồng lấn lượt lưu trú đang hoạt động trên cùng phòng vật lý (tương đương GiST Exclusion)
CREATE TRIGGER IF NOT EXISTS trg_stays_no_room_overlap_insert
BEFORE INSERT ON stays
WHEN NEW.check_out_time IS NULL
BEGIN
  SELECT CASE
    WHEN EXISTS (
      SELECT 1 FROM stays s
      WHERE s.stay_id <> NEW.stay_id
        AND s.room_id = NEW.room_id
        AND s.check_out_time IS NULL
        AND NEW.check_in_date < s.check_out_date
        AND s.check_in_date < NEW.check_out_date
    )
    THEN RAISE(ABORT, 'ROOM_NOT_AVAILABLE: Trùng lịch lưu trú đang hoạt động trên cùng phòng vật lý.')
  END;
END;

CREATE TRIGGER IF NOT EXISTS trg_stays_no_room_overlap_update
BEFORE UPDATE OF room_id, check_in_date, check_out_date, check_out_time ON stays
WHEN NEW.check_out_time IS NULL
BEGIN
  SELECT CASE
    WHEN EXISTS (
      SELECT 1 FROM stays s
      WHERE s.stay_id <> NEW.stay_id
        AND s.room_id = NEW.room_id
        AND s.check_out_time IS NULL
        AND NEW.check_in_date < s.check_out_date
        AND s.check_in_date < NEW.check_out_date
    )
    THEN RAISE(ABORT, 'ROOM_NOT_AVAILABLE: Trùng lịch lưu trú đang hoạt động trên cùng phòng vật lý.')
  END;
END;

-- Chỉ mục tối ưu truy vấn (khớp database/schema.sql Phần 3)
CREATE INDEX IF NOT EXISTS idx_rooms_type_status ON rooms (room_type_id, status);
CREATE INDEX IF NOT EXISTS idx_bookings_availability ON bookings (room_type_id, status, check_in_date, check_out_date);
CREATE INDEX IF NOT EXISTS idx_bookings_hold_expires ON bookings (status, hold_expires_at) WHERE status = 'TAM_GIU';
CREATE INDEX IF NOT EXISTS idx_stays_booking ON stays (booking_id);
CREATE INDEX IF NOT EXISTS idx_stays_active_room ON stays (room_id, check_in_date, check_out_date) WHERE check_out_time IS NULL;
CREATE INDEX IF NOT EXISTS idx_folio_charges_folio ON folio_charges (folio_id);
CREATE INDEX IF NOT EXISTS idx_payments_booking ON payments (booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_folio ON payments (folio_id);
CREATE INDEX IF NOT EXISTS idx_residence_decl_stay ON residence_declarations (stay_id, status);
CREATE INDEX IF NOT EXISTS idx_housekeeping_logs_room ON housekeeping_logs (room_id, logged_at DESC);
CREATE INDEX IF NOT EXISTS idx_customer_accounts_guest ON customer_accounts (guest_id);
`;

const DELETE_ORDER_TABLES = [
  'invoices',
  'payments',
  'folio_charges',
  'services',
  'folios',
  'residence_declarations',
  'stay_guests',
  'stays',
  'bookings',
  'customer_accounts',
  'guests',
  'housekeeping_logs',
  'rooms',
  'room_types',
  'promotions',
  'rate_plans',
  'seasons',
];

const REQUIRED_COLLECTION_KEYS = [
  'roomTypes',
  'rooms',
  'services',
  'seasons',
  'ratePlans',
  'promotions',
  'guests',
  'bookings',
  'stays',
  'folios',
  'folioCharges',
];

function toNullable(val) {
  return val === undefined ? null : val;
}

function toBoolInt(val) {
  return val ? 1 : 0;
}

function toNullableBoolInt(val) {
  if (val === undefined || val === null) return null;
  return val ? 1 : 0;
}

/**
 * Mở kết nối SQLite (`node:sqlite` DatabaseSync), tự tạo thư mục cha nếu là file DB.
 * @param {string} [dbPath]
 * @returns {DatabaseSync}
 */
export function openDatabase(dbPath = DEFAULT_DB_PATH) {
  const targetPath = dbPath || DEFAULT_DB_PATH;
  const isMemory = targetPath === ':memory:' || targetPath.startsWith('file::memory:');

  if (!isMemory) {
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new DatabaseSync(targetPath);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA busy_timeout = 5000;');
  if (!isMemory) {
    db.exec('PRAGMA journal_mode = WAL;');
  }
  return db;
}

/**
 * Tạo đủ 17 bảng (16 bảng 3NF + customer_accounts), triggers và indexes trên SQLite.
 * @param {DatabaseSync} db
 */
export function initSchema(db) {
  db.exec(SCHEMA_SQL);
  const accountCols = db.prepare('PRAGMA table_info(customer_accounts)').all();
  if (!accountCols.some((c) => c.name === 'is_current')) {
    db.exec('ALTER TABLE customer_accounts ADD COLUMN is_current INTEGER NOT NULL DEFAULT 0;');
  }
}

/**
 * Trả về số lượng bảng hiện có trong SQLite (kỳ vọng 16).
 * @param {DatabaseSync} db
 * @returns {number}
 */
export function getTableCount(db) {
  const row = db
    .prepare(
      "SELECT COUNT(*) AS cnt FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'"
    )
    .get();
  return Number(row?.cnt ?? 0);
}

/**
 * Thực thi callback bên trong transaction BEGIN IMMEDIATE ... COMMIT (ROLLBACK nếu lỗi).
 * @template T
 * @param {DatabaseSync} db
 * @param {(db: DatabaseSync) => T} fn
 * @returns {T}
 */
export function runInTransaction(db, fn) {
  if (db.isTransaction) {
    return fn(db);
  }
  db.exec('BEGIN IMMEDIATE;');
  try {
    const result = fn(db);
    db.exec('COMMIT;');
    return result;
  } catch (err) {
    try {
      if (db.isTransaction) {
        db.exec('ROLLBACK;');
      }
    } catch {
      // Bỏ qua lỗi rollback thứ cấp
    }
    throw err;
  }
}

function writeFullStateWithinTransaction(db, state) {
  if (!state || typeof state !== 'object') {
    throw new Error('State ghi xuống SQLite không hợp lệ.');
  }
  for (const key of REQUIRED_COLLECTION_KEYS) {
    if (!Array.isArray(state[key])) {
      throw new Error(`State thiếu mảng dữ liệu bắt buộc: "${key}".`);
    }
  }

  for (const table of DELETE_ORDER_TABLES) {
    db.exec(`DELETE FROM ${table};`);
  }

  const insertSeason = db.prepare(`
    INSERT INTO seasons (season_id, name, start_date, end_date, price_multiplier)
    VALUES (?, ?, ?, ?, ?)
  `);
  for (const s of state.seasons || []) {
    insertSeason.run(s.seasonId, s.name, s.startDate, s.endDate, Number(s.priceMultiplier));
  }

  const insertRatePlan = db.prepare(`
    INSERT INTO rate_plans (rate_plan_id, code, name, weekend_multiplier, is_refundable, deposit_percent)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  for (const rp of state.ratePlans || []) {
    insertRatePlan.run(
      rp.ratePlanId,
      toNullable(rp.code),
      rp.name,
      Number(rp.weekendMultiplier),
      toBoolInt(rp.isRefundable),
      Number(rp.depositPercent)
    );
  }

  const insertPromo = db.prepare(`
    INSERT INTO promotions (
      promo_id, code, description, discount_type, discount_value,
      start_date, end_date, max_usage, used_count, min_booking_amount
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const p of state.promotions || []) {
    insertPromo.run(
      p.promoId,
      p.code,
      toNullable(p.description),
      p.discountType,
      Number(p.discountValue),
      p.startDate,
      p.endDate,
      Number(p.maxUsage),
      Number(p.usedCount ?? 0),
      Number(p.minBookingAmount ?? 0)
    );
  }

  const insertRoomType = db.prepare(`
    INSERT INTO room_types (
      room_type_id, code, name, max_occupancy, area, base_price, amenities, total_active_rooms
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const rt of state.roomTypes || []) {
    insertRoomType.run(
      rt.roomTypeId,
      rt.code,
      rt.name,
      Number(rt.maxOccupancy),
      Number(rt.area),
      Number(rt.basePrice),
      toNullable(rt.amenities),
      Number(rt.totalActiveRooms)
    );
  }

  const insertRoom = db.prepare(`
    INSERT INTO rooms (room_id, room_type_id, room_number, floor, status, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  for (const r of state.rooms || []) {
    insertRoom.run(r.roomId, r.roomTypeId, r.roomNumber, Number(r.floor), r.status, r.updatedAt);
  }

  const insertHkLog = db.prepare(`
    INSERT INTO housekeeping_logs (log_id, room_id, previous_status, new_status, staff_name, note, logged_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (const l of state.housekeepingLogs || []) {
    insertHkLog.run(
      l.logId,
      l.roomId,
      l.previousStatus,
      l.newStatus,
      l.staffName,
      toNullable(l.note),
      l.loggedAt
    );
  }

  const insertGuest = db.prepare(`
    INSERT INTO guests (guest_id, full_name, phone, email, id_type, id_number, nationality, guest_type)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const g of state.guests || []) {
    insertGuest.run(
      g.guestId,
      g.fullName,
      String(g.phone ?? ''),
      toNullable(g.email),
      g.idType || 'CCCD',
      String(g.idNumber ?? ''),
      g.nationality || 'Việt Nam',
      g.guestType || 'KHACH_LE'
    );
  }

  const insertCustomerAccount = db.prepare(`
    INSERT INTO customer_accounts (
      account_id, guest_id, email, phone, password_hash, created_at, is_current
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (const acc of state.customerAccounts || []) {
    insertCustomerAccount.run(
      acc.accountId,
      acc.guestId,
      String(acc.email).trim().toLowerCase(),
      String(acc.phone ?? '').trim(),
      String(acc.passwordHash ?? ''),
      acc.createdAt,
      state.currentCustomerId && state.currentCustomerId === acc.accountId ? 1 : 0
    );
  }

  const insertBooking = db.prepare(`
    INSERT INTO bookings (
      booking_id, booking_code, guest_id, room_type_id, rate_plan_id, promo_id,
      check_in_date, check_out_date, room_quantity, total_room_charge, discount_amount,
      deposit_amount, status, source_channel, hold_expires_at, created_at,
      external_booking_id, special_requests, cancelled_at, cancel_reason,
      cancellation_fee, refund_amount, no_show_marked_at, late_arrival_notified
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const b of state.bookings || []) {
    insertBooking.run(
      b.bookingId,
      b.bookingCode,
      b.guestId,
      b.roomTypeId,
      b.ratePlanId,
      toNullable(b.promoId),
      b.checkInDate,
      b.checkOutDate,
      Number(b.roomQuantity),
      Number(b.totalRoomCharge ?? 0),
      Number(b.discountAmount ?? 0),
      Number(b.depositAmount ?? 0),
      b.status,
      b.sourceChannel,
      toNullable(b.holdExpiresAt),
      b.createdAt,
      toNullable(b.externalBookingId),
      toNullable(b.specialRequests),
      toNullable(b.cancelledAt),
      toNullable(b.cancelReason),
      b.cancellationFee !== undefined && b.cancellationFee !== null
        ? Number(b.cancellationFee)
        : null,
      b.refundAmount !== undefined && b.refundAmount !== null ? Number(b.refundAmount) : null,
      toNullable(b.noShowMarkedAt),
      toNullableBoolInt(b.lateArrivalNotified)
    );
  }

  const insertStay = db.prepare(`
    INSERT INTO stays (
      stay_id, booking_id, room_id, check_in_date, check_out_date, check_in_time,
      check_out_time, status, room_change_reason, residence_declared,
      declaration_deadline, declaration_ack_code
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const st of state.stays || []) {
    insertStay.run(
      st.stayId,
      st.bookingId,
      st.roomId,
      st.checkInDate,
      st.checkOutDate,
      st.checkInTime,
      toNullable(st.checkOutTime),
      toNullable(st.status),
      toNullable(st.roomChangeReason),
      toBoolInt(st.residenceDeclared),
      toNullable(st.declarationDeadline),
      toNullable(st.declarationAckCode)
    );
  }

  const insertStayGuest = db.prepare(`
    INSERT INTO stay_guests (stay_id, guest_id, is_primary_guest, added_at)
    VALUES (?, ?, ?, ?)
  `);
  for (const sg of state.stayGuests || []) {
    insertStayGuest.run(sg.stayId, sg.guestId, toBoolInt(sg.isPrimaryGuest), sg.addedAt);
  }

  const insertResDecl = db.prepare(`
    INSERT INTO residence_declarations (
      declaration_id, stay_id, declaration_deadline, declared_at, status, ack_code, guest_count, error_message
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const rd of state.residenceDeclarations || []) {
    insertResDecl.run(
      rd.declarationId,
      rd.stayId,
      rd.declarationDeadline,
      toNullable(rd.declaredAt),
      rd.status,
      toNullable(rd.ackCode),
      Number(rd.guestCount),
      toNullable(rd.errorMessage)
    );
  }

  const insertFolio = db.prepare(`
    INSERT INTO folios (
      folio_id, stay_id, total_room_charge, total_service_charge,
      deposit_deducted, discount_amount, balance_due, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const f of state.folios || []) {
    insertFolio.run(
      f.folioId,
      f.stayId,
      Number(f.totalRoomCharge ?? 0),
      Number(f.totalServiceCharge ?? 0),
      Number(f.depositDeducted ?? 0),
      Number(f.discountAmount ?? 0),
      Number(f.balanceDue ?? 0),
      f.status
    );
  }

  const insertService = db.prepare(`
    INSERT INTO services (service_id, service_code, name, category, unit_price, unit, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (const sv of state.services || []) {
    insertService.run(
      sv.serviceId,
      sv.serviceCode,
      sv.name,
      sv.category,
      Number(sv.unitPrice),
      sv.unit,
      toBoolInt(sv.isActive !== false)
    );
  }

  const insertCharge = db.prepare(`
    INSERT INTO folio_charges (
      charge_id, folio_id, service_id, charge_type, description, note,
      quantity, unit_price, sub_total, charged_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const fc of state.folioCharges || []) {
    insertCharge.run(
      fc.chargeId,
      fc.folioId,
      toNullable(fc.serviceId),
      fc.chargeType,
      fc.description,
      toNullable(fc.note),
      Number(fc.quantity),
      Number(fc.unitPrice),
      Number(fc.subTotal),
      fc.chargedAt
    );
  }

  const insertPayment = db.prepare(`
    INSERT INTO payments (
      payment_id, booking_id, folio_id, amount, paid_at, payment_type, payment_purpose,
      status, transaction_ref, card_brand, masked_card_number, auth_code,
      bank_code, account_number, qr_reference, received_amount, change_amount, cashier_name
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const pay of state.payments || []) {
    insertPayment.run(
      pay.paymentId,
      toNullable(pay.bookingId),
      toNullable(pay.folioId),
      Number(pay.amount),
      pay.paidAt,
      pay.paymentType,
      pay.paymentPurpose,
      pay.status,
      toNullable(pay.transactionRef),
      toNullable(pay.cardBrand),
      toNullable(pay.maskedCardNumber),
      toNullable(pay.authCode),
      toNullable(pay.bankCode),
      toNullable(pay.accountNumber),
      toNullable(pay.qrReference),
      pay.receivedAmount !== undefined && pay.receivedAmount !== null
        ? Number(pay.receivedAmount)
        : null,
      pay.changeAmount !== undefined && pay.changeAmount !== null
        ? Number(pay.changeAmount)
        : null,
      toNullable(pay.cashierName)
    );
  }

  const insertInvoice = db.prepare(`
    INSERT INTO invoices (
      invoice_id, folio_id, invoice_number, issued_at, total_amount, tax_amount, grand_total, pdf_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const inv of state.invoices || []) {
    insertInvoice.run(
      inv.invoiceId,
      inv.folioId,
      inv.invoiceNumber,
      inv.issuedAt,
      Number(inv.totalAmount),
      Number(inv.taxAmount),
      Number(inv.grandTotal),
      toNullable(inv.pdfUrl)
    );
  }
}

/**
 * Ghi toàn bộ object `state` xuống 16 bảng SQLite trong transaction BEGIN IMMEDIATE.
 * @param {DatabaseSync} db
 * @param {Object} state
 * @returns {Object}
 */
export function saveFullStateToDb(db, state) {
  return runInTransaction(db, () => {
    writeFullStateWithinTransaction(db, state);
    return loadFullStateFromDb(db);
  });
}

/**
 * Đọc toàn bộ 16 bảng từ SQLite về đúng định dạng object `state` khớp 100% với SeedData & Domain Services.
 * @param {DatabaseSync} db
 * @returns {Object}
 */
export function loadFullStateFromDb(db) {
  const roomTypes = db
    .prepare('SELECT * FROM room_types ORDER BY rowid ASC')
    .all()
    .map((r) => ({
      roomTypeId: r.room_type_id,
      code: r.code,
      name: r.name,
      maxOccupancy: Number(r.max_occupancy),
      area: Number(r.area),
      basePrice: Number(r.base_price),
      amenities: r.amenities ?? '',
      totalActiveRooms: Number(r.total_active_rooms),
    }));

  const rooms = db
    .prepare('SELECT * FROM rooms ORDER BY rowid ASC')
    .all()
    .map((r) => ({
      roomId: r.room_id,
      roomTypeId: r.room_type_id,
      roomNumber: r.room_number,
      floor: Number(r.floor),
      status: r.status,
      updatedAt: r.updated_at,
    }));

  const services = db
    .prepare('SELECT * FROM services ORDER BY rowid ASC')
    .all()
    .map((s) => ({
      serviceId: s.service_id,
      serviceCode: s.service_code,
      category: s.category,
      name: s.name,
      unit: s.unit,
      unitPrice: Number(s.unit_price),
      isActive: Boolean(s.is_active),
    }));

  const seasons = db
    .prepare('SELECT * FROM seasons ORDER BY rowid ASC')
    .all()
    .map((s) => ({
      seasonId: s.season_id,
      name: s.name,
      startDate: s.start_date,
      endDate: s.end_date,
      priceMultiplier: Number(s.price_multiplier),
    }));

  const ratePlans = db
    .prepare('SELECT * FROM rate_plans ORDER BY rowid ASC')
    .all()
    .map((rp) => {
      const obj = {
        ratePlanId: rp.rate_plan_id,
        name: rp.name,
        weekendMultiplier: Number(rp.weekend_multiplier),
        isRefundable: Boolean(rp.is_refundable),
        depositPercent: Number(rp.deposit_percent),
      };
      if (rp.code !== null) obj.code = rp.code;
      return obj;
    });

  const promotions = db
    .prepare('SELECT * FROM promotions ORDER BY rowid ASC')
    .all()
    .map((p) => ({
      promoId: p.promo_id,
      code: p.code,
      description: p.description ?? '',
      discountType: p.discount_type,
      discountValue: Number(p.discount_value),
      startDate: p.start_date,
      endDate: p.end_date,
      maxUsage: Number(p.max_usage),
      usedCount: Number(p.used_count),
      minBookingAmount: Number(p.min_booking_amount),
    }));

  const guests = db
    .prepare('SELECT * FROM guests ORDER BY rowid ASC')
    .all()
    .map((g) => ({
      guestId: g.guest_id,
      fullName: g.full_name,
      phone: g.phone ?? '',
      email: g.email,
      idType: g.id_type,
      idNumber: g.id_number ?? '',
      nationality: g.nationality,
      guestType: g.guest_type,
    }));

  let currentCustomerId = null;
  const customerAccounts = db
    .prepare('SELECT * FROM customer_accounts ORDER BY rowid ASC')
    .all()
    .map((acc) => {
      if (Number(acc.is_current) === 1) {
        currentCustomerId = acc.account_id;
      }
      return {
        accountId: acc.account_id,
        guestId: acc.guest_id,
        email: acc.email,
        phone: acc.phone,
        passwordHash: acc.password_hash,
        createdAt: acc.created_at,
      };
    });

  const bookings = db
    .prepare('SELECT * FROM bookings ORDER BY rowid ASC')
    .all()
    .map((b) => {
      const obj = {
        bookingId: b.booking_id,
        bookingCode: b.booking_code,
        guestId: b.guest_id,
        roomTypeId: b.room_type_id,
        ratePlanId: b.rate_plan_id,
        promoId: b.promo_id ?? null,
        checkInDate: b.check_in_date,
        checkOutDate: b.check_out_date,
        roomQuantity: Number(b.room_quantity),
        totalRoomCharge: Number(b.total_room_charge),
        discountAmount: Number(b.discount_amount),
        depositAmount: Number(b.deposit_amount),
        status: b.status,
        sourceChannel: b.source_channel,
        holdExpiresAt: b.hold_expires_at ?? null,
        createdAt: b.created_at,
      };
      if (b.external_booking_id !== null) obj.externalBookingId = b.external_booking_id;
      if (b.special_requests !== null) obj.specialRequests = b.special_requests;
      if (b.cancelled_at !== null) obj.cancelledAt = b.cancelled_at;
      if (b.cancel_reason !== null) obj.cancelReason = b.cancel_reason;
      if (b.cancellation_fee !== null) obj.cancellationFee = Number(b.cancellation_fee);
      if (b.refund_amount !== null) obj.refundAmount = Number(b.refund_amount);
      if (b.no_show_marked_at !== null) obj.noShowMarkedAt = b.no_show_marked_at;
      if (b.late_arrival_notified !== null) {
        obj.lateArrivalNotified = Boolean(b.late_arrival_notified);
      }
      return obj;
    });

  const stays = db
    .prepare('SELECT * FROM stays ORDER BY rowid ASC')
    .all()
    .map((s) => {
      const obj = {
        stayId: s.stay_id,
        bookingId: s.booking_id,
        roomId: s.room_id,
        checkInDate: s.check_in_date,
        checkOutDate: s.check_out_date,
        checkInTime: s.check_in_time,
        checkOutTime: s.check_out_time ?? null,
        roomChangeReason: s.room_change_reason ?? null,
        residenceDeclared: Boolean(s.residence_declared),
        declarationDeadline: s.declaration_deadline ?? null,
        declarationAckCode: s.declaration_ack_code ?? null,
      };
      if (s.status !== null) obj.status = s.status;
      return obj;
    });

  const stayGuests = db
    .prepare('SELECT * FROM stay_guests ORDER BY rowid ASC')
    .all()
    .map((sg) => ({
      stayId: sg.stay_id,
      guestId: sg.guest_id,
      isPrimaryGuest: Boolean(sg.is_primary_guest),
      addedAt: sg.added_at,
    }));

  const residenceDeclarations = db
    .prepare('SELECT * FROM residence_declarations ORDER BY rowid ASC')
    .all()
    .map((rd) => ({
      declarationId: rd.declaration_id,
      stayId: rd.stay_id,
      declarationDeadline: rd.declaration_deadline,
      declaredAt: rd.declared_at ?? null,
      status: rd.status,
      ackCode: rd.ack_code ?? null,
      guestCount: Number(rd.guest_count),
      errorMessage: rd.error_message ?? null,
    }));

  const folios = db
    .prepare('SELECT * FROM folios ORDER BY rowid ASC')
    .all()
    .map((f) => ({
      folioId: f.folio_id,
      stayId: f.stay_id,
      totalRoomCharge: Number(f.total_room_charge),
      totalServiceCharge: Number(f.total_service_charge),
      depositDeducted: Number(f.deposit_deducted),
      discountAmount: Number(f.discount_amount),
      balanceDue: Number(f.balance_due),
      status: f.status,
    }));

  const folioCharges = db
    .prepare('SELECT * FROM folio_charges ORDER BY rowid ASC')
    .all()
    .map((fc) => {
      const obj = {
        chargeId: fc.charge_id,
        folioId: fc.folio_id,
        serviceId: fc.service_id ?? null,
        chargeType: fc.charge_type,
        description: fc.description,
        quantity: Number(fc.quantity),
        unitPrice: Number(fc.unit_price),
        subTotal: Number(fc.sub_total),
        chargedAt: fc.charged_at,
      };
      if (fc.note !== null) obj.note = fc.note;
      return obj;
    });

  const payments = db
    .prepare('SELECT * FROM payments ORDER BY rowid ASC')
    .all()
    .map((p) => {
      const obj = {
        paymentId: p.payment_id,
        bookingId: p.booking_id ?? null,
        folioId: p.folio_id ?? null,
        amount: Number(p.amount),
        paidAt: p.paid_at,
        paymentType: p.payment_type,
        paymentPurpose: p.payment_purpose,
        status: p.status,
        transactionRef: p.transaction_ref ?? null,
      };
      if (p.card_brand !== null) obj.cardBrand = p.card_brand;
      if (p.masked_card_number !== null) obj.maskedCardNumber = p.masked_card_number;
      if (p.auth_code !== null) obj.authCode = p.auth_code;
      if (p.bank_code !== null) obj.bankCode = p.bank_code;
      if (p.account_number !== null) obj.accountNumber = p.account_number;
      if (p.qr_reference !== null) obj.qrReference = p.qr_reference;
      if (p.received_amount !== null) obj.receivedAmount = Number(p.received_amount);
      if (p.change_amount !== null) obj.changeAmount = Number(p.change_amount);
      if (p.cashier_name !== null) obj.cashierName = p.cashier_name;
      return obj;
    });

  const invoices = db
    .prepare('SELECT * FROM invoices ORDER BY rowid ASC')
    .all()
    .map((inv) => {
      const obj = {
        invoiceId: inv.invoice_id,
        folioId: inv.folio_id,
        invoiceNumber: inv.invoice_number,
        issuedAt: inv.issued_at,
        totalAmount: Number(inv.total_amount),
        taxAmount: Number(inv.tax_amount),
        grandTotal: Number(inv.grand_total),
      };
      if (inv.pdf_url !== null) obj.pdfUrl = inv.pdf_url;
      return obj;
    });

  const housekeepingLogs = db
    .prepare('SELECT * FROM housekeeping_logs ORDER BY rowid ASC')
    .all()
    .map((l) => ({
      logId: l.log_id,
      roomId: l.room_id,
      previousStatus: l.previous_status,
      newStatus: l.new_status,
      staffName: l.staff_name,
      note: l.note ?? '',
      loggedAt: l.logged_at,
    }));

  return {
    roomTypes,
    rooms,
    services,
    seasons,
    ratePlans,
    promotions,
    guests,
    customerAccounts,
    currentCustomerId,
    bookings,
    stays,
    stayGuests,
    residenceDeclarations,
    folios,
    folioCharges,
    payments,
    invoices,
    housekeepingLogs,
  };
}

/**
 * Khôi phục toàn bộ CSDL SQLite về dữ liệu SeedData chuẩn trong transaction BEGIN IMMEDIATE.
 * @param {DatabaseSync} db
 * @returns {Object}
 */
export function resetDatabaseToSeed(db) {
  return runInTransaction(db, () => {
    const seed = createSeedData();
    writeFullStateWithinTransaction(db, seed);
    return loadFullStateFromDb(db);
  });
}

/**
 * Nạp dữ liệu SeedData nếu CSDL hiện chưa có dữ liệu (bảng room_types rỗng).
 * @param {DatabaseSync} db
 * @returns {boolean} true nếu đã nạp mới, false nếu đã có sẵn dữ liệu
 */
export function seedDatabaseIfEmpty(db) {
  const row = db.prepare('SELECT COUNT(*) AS cnt FROM room_types').get();
  if (Number(row?.cnt ?? 0) === 0) {
    resetDatabaseToSeed(db);
    return true;
  }

  // Nếu DB cũ chưa có bảng customer_accounts có dữ liệu, bổ sung tài khoản khách mẫu từ SeedData
  const accRow = db.prepare('SELECT COUNT(*) AS cnt FROM customer_accounts').get();
  if (Number(accRow?.cnt ?? 0) === 0) {
    const seed = createSeedData();
    const insertAcc = db.prepare(`
      INSERT OR IGNORE INTO customer_accounts (
        account_id, guest_id, email, phone, password_hash, created_at, is_current
      ) VALUES (?, ?, ?, ?, ?, ?, 0)
    `);
    const guestExists = db.prepare('SELECT 1 FROM guests WHERE guest_id = ?');
    for (const acc of seed.customerAccounts || []) {
      if (guestExists.get(acc.guestId)) {
        insertAcc.run(
          acc.accountId,
          acc.guestId,
          String(acc.email).trim().toLowerCase(),
          String(acc.phone ?? '').trim(),
          String(acc.passwordHash ?? ''),
          acc.createdAt
        );
      }
    }
  }
  return false;
}

/**
 * Thực thi một nghiệp vụ ghi nguyên tử trong transaction BEGIN IMMEDIATE ... COMMIT (ROLLBACK nếu lỗi):
 * 1. Bắt đầu BEGIN IMMEDIATE
 * 2. Tải toàn bộ state nhất quán từ SQLite
 * 3. Thực thi `mutatorFn(state)` (gọi Domain Service)
 * 4. Ghi ngược state mới vào 16 bảng SQLite (kèm kiểm tra toàn bộ ràng buộc SQLite)
 * 5. COMMIT (hoặc ROLLBACK nếu có bất kỳ lỗi nghiệp vụ / SQLite nào)
 *
 * @template T
 * @param {DatabaseSync} db
 * @param {(state: Object) => T} mutatorFn
 * @returns {{ state: Object, result: T }}
 */
export function executeStateMutation(db, mutatorFn) {
  return runInTransaction(db, () => {
    const state = loadFullStateFromDb(db);
    const result = mutatorFn(state);
    writeFullStateWithinTransaction(db, state);
    const savedState = loadFullStateFromDb(db);
    return { state: savedState, result };
  });
}
