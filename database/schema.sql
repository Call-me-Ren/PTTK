-- =============================================================================
-- ĐỒ ÁN 8: HỆ THỐNG ĐẶT PHÒNG VÀ QUẢN LÝ KHÁCH SẠN (HOTEL PMS)
-- Tệp: database/schema.sql
-- Hệ quản trị CSDL: PostgreSQL 15+ (hỗ trợ gen_random_uuid() và btree_gist)
-- Chuẩn hóa: 3NF — Khớp 1-1 với Lược đồ ERD 16 bảng (uml/ch6_erd_database.puml)
-- Tác giả phụ trách: Nhóm 8 — Đặng Phú Thành (3124411275) & Nguyễn Trí Cường (3124411049)
-- Quy tắc nghiệp vụ bám sát: RULE.md §2.5 (BR-01..BR-12, NFR-01)
-- =============================================================================

-- =============================================================================
-- PHẦN 1: EXTENSIONS BẮT BUỘC
-- =============================================================================
-- pgcrypto hỗ trợ gen_random_uuid() trên cả PostgreSQL < 13 và 13+
CREATE EXTENSION IF NOT EXISTS pgcrypto;
-- btree_gist cho phép dùng toán tử "=" trên kiểu UUID kết hợp daterange "&&" trong GiST Exclusion Constraint
CREATE EXTENSION IF NOT EXISTS btree_gist;


-- =============================================================================
-- PHẦN 2: ĐỊNH NGHĨA 16 BẢNG QUAN HỆ CHUẨN 3NF (DDL)
-- Thứ tự tạo bảng tuân thủ phân cấp khóa ngoại (Parent -> Child)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- NHÓM 1: CẤU HÌNH GIÁ, KHUYẾN MÃI, LOẠI PHÒNG, PHÒNG & BUỒNG PHÒNG (6 BẢNG)
-- -----------------------------------------------------------------------------

-- 1. Bảng seasons: Mùa giá theo khoảng ngày nửa mở [start_date, end_date) (BR-08)
CREATE TABLE seasons (
    season_id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name             VARCHAR(100) NOT NULL,
    start_date       DATE NOT NULL,
    end_date         DATE NOT NULL,
    price_multiplier NUMERIC(5,2) NOT NULL,
    CONSTRAINT chk_seasons_date_range CHECK (start_date < end_date),
    CONSTRAINT chk_seasons_multiplier CHECK (price_multiplier > 0),
    CONSTRAINT excl_seasons_no_overlap
        EXCLUDE USING gist (daterange(start_date, end_date, '[)') WITH &&)
);

-- 2. Bảng rate_plans: Chính sách giá & tỷ lệ đặt cọc (BR-03, BR-08)
CREATE TABLE rate_plans (
    rate_plan_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name               VARCHAR(100) NOT NULL UNIQUE,
    weekend_multiplier NUMERIC(5,2) NOT NULL,
    is_refundable      BOOLEAN NOT NULL,
    deposit_percent    NUMERIC(5,2) NOT NULL,
    CONSTRAINT chk_rate_plans_weekend_mult CHECK (weekend_multiplier > 0),
    CONSTRAINT chk_rate_plans_deposit_pct CHECK (deposit_percent >= 0 AND deposit_percent <= 100)
);

-- 3. Bảng promotions: Mã khuyến mãi áp dụng có điều kiện cho Booking (BR-09)
CREATE TABLE promotions (
    promo_id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code               VARCHAR(30) NOT NULL UNIQUE,
    discount_type      VARCHAR(20) NOT NULL,
    discount_value     NUMERIC(12,2) NOT NULL,
    start_date         DATE NOT NULL,
    end_date           DATE NOT NULL,
    max_usage          INT NOT NULL,
    used_count         INT NOT NULL DEFAULT 0,
    min_booking_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
    CONSTRAINT chk_promotions_date_range CHECK (start_date < end_date),
    CONSTRAINT chk_promotions_discount_type CHECK (discount_type IN ('PERCENT', 'FIXED_AMOUNT')),
    CONSTRAINT chk_promotions_discount_val CHECK (discount_value > 0),
    CONSTRAINT chk_promotions_usage CHECK (max_usage >= 0 AND used_count >= 0 AND used_count <= max_usage),
    CONSTRAINT chk_promotions_min_amount CHECK (min_booking_amount >= 0)
);

-- 4. Bảng room_types: Loại phòng / Hạng phòng — Đơn vị giữ chỗ & khóa dòng FOR UPDATE (BR-02, NFR-01)
CREATE TABLE room_types (
    room_type_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code               VARCHAR(20) NOT NULL UNIQUE,
    name               VARCHAR(100) NOT NULL,
    max_occupancy      INT NOT NULL,
    area               NUMERIC(6,2) NOT NULL,
    base_price         NUMERIC(12,2) NOT NULL,
    amenities          TEXT,
    total_active_rooms INT NOT NULL,
    CONSTRAINT chk_room_types_occupancy CHECK (max_occupancy > 0),
    CONSTRAINT chk_room_types_area CHECK (area > 0),
    CONSTRAINT chk_room_types_base_price CHECK (base_price > 0),
    CONSTRAINT chk_room_types_active_rooms CHECK (total_active_rooms >= 0)
);

-- 5. Bảng rooms: Phòng vật lý cụ thể (20 phòng: 101-106, 201-206, 301-305, 401-403) (BR-02, BR-11)
CREATE TABLE rooms (
    room_id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_type_id UUID NOT NULL REFERENCES room_types(room_type_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    room_number  VARCHAR(10) NOT NULL UNIQUE,
    floor        INT NOT NULL,
    status       VARCHAR(20) NOT NULL DEFAULT 'TRONG_SACH',
    updated_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_rooms_floor CHECK (floor > 0),
    CONSTRAINT chk_rooms_status CHECK (status IN ('TRONG_SACH', 'CO_KHACH', 'TRONG_BAN', 'DANG_DON', 'BAO_TRI'))
);

-- 6. Bảng housekeeping_logs: Nhật ký chuyển trạng thái buồng phòng & bảo trì (UC-07, BR-11)
CREATE TABLE housekeeping_logs (
    log_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id         UUID NOT NULL REFERENCES rooms(room_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    previous_status VARCHAR(20) NOT NULL,
    new_status      VARCHAR(20) NOT NULL,
    staff_name      VARCHAR(100) NOT NULL,
    note            TEXT,
    logged_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_hk_logs_prev_status CHECK (previous_status IN ('TRONG_SACH', 'CO_KHACH', 'TRONG_BAN', 'DANG_DON', 'BAO_TRI')),
    CONSTRAINT chk_hk_logs_new_status CHECK (new_status IN ('TRONG_SACH', 'CO_KHACH', 'TRONG_BAN', 'DANG_DON', 'BAO_TRI'))
);


-- -----------------------------------------------------------------------------
-- NHÓM 2: KHÁCH HÀNG, ĐẶT PHÒNG, LƯU TRÚ & KHAI BÁO CÔNG AN (5 BẢNG)
-- -----------------------------------------------------------------------------

-- 7. Bảng guests: Hồ sơ khách đặt phòng & khách lưu trú phục vụ khai báo Công an (UC-08, BR-10)
CREATE TABLE guests (
    guest_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name   VARCHAR(120) NOT NULL,
    phone       VARCHAR(20) NOT NULL,
    email       VARCHAR(120),
    id_type     VARCHAR(20) NOT NULL,
    id_number   VARCHAR(30) NOT NULL UNIQUE,
    nationality VARCHAR(50) NOT NULL DEFAULT 'VN',
    guest_type  VARCHAR(20) NOT NULL DEFAULT 'KHACH_LE',
    CONSTRAINT chk_guests_id_type CHECK (id_type IN ('CCCD', 'PASSPORT')),
    CONSTRAINT chk_guests_guest_type CHECK (guest_type IN ('KHACH_LE', 'KHACH_DOAN'))
);

-- 8. Bảng bookings: Đơn đặt phòng giữ chỗ theo RoomType và khoảng nửa mở [check_in_date, check_out_date)
CREATE TABLE bookings (
    booking_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_code   VARCHAR(30) NOT NULL UNIQUE,
    guest_id       UUID NOT NULL REFERENCES guests(guest_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    room_type_id   UUID NOT NULL REFERENCES room_types(room_type_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    rate_plan_id   UUID NOT NULL REFERENCES rate_plans(rate_plan_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    promo_id       UUID REFERENCES promotions(promo_id) ON DELETE SET NULL ON UPDATE CASCADE,
    check_in_date  DATE NOT NULL,
    check_out_date DATE NOT NULL,
    room_quantity  INT NOT NULL,
    deposit_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
    status         VARCHAR(20) NOT NULL DEFAULT 'TAM_GIU',
    source_channel VARCHAR(20) NOT NULL DEFAULT 'WEBSITE',
    hold_expires_at TIMESTAMP,
    created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_bookings_date_range CHECK (check_in_date < check_out_date),
    CONSTRAINT chk_bookings_room_qty CHECK (room_quantity > 0),
    CONSTRAINT chk_bookings_deposit CHECK (deposit_amount >= 0),
    CONSTRAINT chk_bookings_status CHECK (status IN ('TAM_GIU', 'DA_XAC_NHAN', 'DA_NHAN_PHONG', 'DA_TRA_PHONG', 'DA_HUY', 'KHONG_DEN')),
    CONSTRAINT chk_bookings_source CHECK (source_channel IN ('WEBSITE', 'OTA', 'OTA_BOOKING_COM', 'OTA_AGODA', 'RECEPTION', 'WALK_IN'))
);

-- 9. Bảng stays: Lượt lưu trú thực tế tại phòng vật lý cụ thể (BR-01, BR-02, NFR-01)
-- Trạng thái đang ở (active) được xác định qua check_out_time IS NULL (khớp isActiveStay() trong Chương 5).
-- Ràng buộc loại trừ GiST ngăn tuyệt đối 2 lượt lưu trú đang hoạt động dùng chung 1 phòng vật lý trùng ngày.
CREATE TABLE stays (
    stay_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id         UUID NOT NULL REFERENCES bookings(booking_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    room_id            UUID NOT NULL REFERENCES rooms(room_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    check_in_date      DATE NOT NULL,
    check_out_date     DATE NOT NULL,
    check_in_time      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    check_out_time     TIMESTAMP,
    room_change_reason VARCHAR(255),
    residence_declared BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT chk_stays_date_range CHECK (check_in_date < check_out_date),
    CONSTRAINT chk_stays_time_order CHECK (check_out_time IS NULL OR check_out_time >= check_in_time),
    CONSTRAINT excl_stays_no_room_overlap
        EXCLUDE USING gist (
            room_id WITH =,
            daterange(check_in_date, check_out_date, '[)') WITH &&
        )
        WHERE (check_out_time IS NULL)
);

-- 10. Bảng stay_guests: Bảng liên kết N-N giữa Stay và Guest (danh sách khách thực tế tại phòng)
CREATE TABLE stay_guests (
    stay_id          UUID NOT NULL REFERENCES stays(stay_id) ON DELETE CASCADE ON UPDATE CASCADE,
    guest_id         UUID NOT NULL REFERENCES guests(guest_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    is_primary_guest BOOLEAN NOT NULL DEFAULT FALSE,
    added_at         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (stay_id, guest_id)
);

-- 11. Bảng residence_declarations: Theo dõi gửi thông báo lưu trú tới Cổng Công an (BR-10)
CREATE TABLE residence_declarations (
    declaration_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    stay_id              UUID NOT NULL REFERENCES stays(stay_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    declaration_deadline TIMESTAMP NOT NULL,
    declared_at          TIMESTAMP,
    status               VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    ack_code             VARCHAR(60),
    guest_count          INT NOT NULL,
    error_message        VARCHAR(255),
    CONSTRAINT chk_res_decl_guest_count CHECK (guest_count > 0),
    CONSTRAINT chk_res_decl_status CHECK (status IN ('PENDING', 'SUBMITTED', 'DECLARED', 'FAILED'))
);


-- -----------------------------------------------------------------------------
-- NHÓM 3: HỒ SƠ THANH TOÁN, DỊCH VỤ, GIAO DỊCH & HÓA ĐƠN (5 BẢNG)
-- -----------------------------------------------------------------------------

-- 12. Bảng folios: Hồ sơ công nợ 1-1 với Stay (BR-12)
CREATE TABLE folios (
    folio_id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    stay_id              UUID NOT NULL UNIQUE REFERENCES stays(stay_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    total_room_charge    NUMERIC(12,2) NOT NULL DEFAULT 0,
    total_service_charge NUMERIC(12,2) NOT NULL DEFAULT 0,
    deposit_deducted     NUMERIC(12,2) NOT NULL DEFAULT 0,
    discount_amount      NUMERIC(12,2) NOT NULL DEFAULT 0,
    balance_due          NUMERIC(12,2) NOT NULL DEFAULT 0,
    status               VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    CONSTRAINT chk_folios_amounts CHECK (
        total_room_charge >= 0
        AND total_service_charge >= 0
        AND deposit_deducted >= 0
        AND discount_amount >= 0
    ),
    CONSTRAINT chk_folios_status CHECK (status IN ('OPEN', 'SETTLED', 'VOID'))
);

-- 13. Bảng services: Danh mục dịch vụ phụ trợ (Minibar, Giặt là, Nhà hàng, Spa/Khác)
CREATE TABLE services (
    service_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_code VARCHAR(20) NOT NULL UNIQUE,
    name         VARCHAR(120) NOT NULL,
    category     VARCHAR(40) NOT NULL,
    unit_price   NUMERIC(12,2) NOT NULL,
    unit         VARCHAR(30) NOT NULL,
    is_active    BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT chk_services_price CHECK (unit_price >= 0)
);

-- 14. Bảng folio_charges: Khoản mục chi phí trong Folio (Composition 1 *-- 0..* -> ON DELETE CASCADE)
CREATE TABLE folio_charges (
    charge_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    folio_id    UUID NOT NULL REFERENCES folios(folio_id) ON DELETE CASCADE ON UPDATE CASCADE,
    service_id  UUID REFERENCES services(service_id) ON DELETE SET NULL ON UPDATE CASCADE,
    charge_type VARCHAR(20) NOT NULL,
    description VARCHAR(255) NOT NULL,
    quantity    INT NOT NULL,
    unit_price  NUMERIC(12,2) NOT NULL,
    sub_total   NUMERIC(12,2) NOT NULL,
    charged_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_folio_charges_qty CHECK (quantity > 0),
    CONSTRAINT chk_folio_charges_price CHECK (unit_price >= 0),
    CONSTRAINT chk_folio_charges_type CHECK (
        charge_type IN ('ROOM_CHARGE', 'SERVICE', 'EARLY_CHECKIN', 'LATE_CHECKOUT', 'DAMAGE_FEE', 'ROOM_UPGRADE', 'ADJUSTMENT')
    )
);

-- 15. Bảng payments: Giao dịch thanh toán (Single Table Inheritance cho CardPayment, BankTransferPayment, CashPayment)
CREATE TABLE payments (
    payment_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id         UUID REFERENCES bookings(booking_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    folio_id           UUID REFERENCES folios(folio_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    amount             NUMERIC(12,2) NOT NULL,
    paid_at            TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    payment_type       VARCHAR(20) NOT NULL,
    payment_purpose    VARCHAR(20) NOT NULL,
    status             VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    transaction_ref    VARCHAR(80) UNIQUE,
    card_brand         VARCHAR(30),
    masked_card_number VARCHAR(25),
    auth_code          VARCHAR(30),
    bank_code          VARCHAR(30),
    account_number     VARCHAR(40),
    qr_reference       VARCHAR(80),
    received_amount    NUMERIC(12,2),
    change_amount      NUMERIC(12,2),
    cashier_name       VARCHAR(100),
    CONSTRAINT chk_payments_amount CHECK (amount >= 0),
    CONSTRAINT chk_payments_target CHECK (booking_id IS NOT NULL OR folio_id IS NOT NULL),
    CONSTRAINT chk_payments_type CHECK (payment_type IN ('CARD', 'BANK_TRANSFER', 'CASH')),
    CONSTRAINT chk_payments_purpose CHECK (payment_purpose IN ('DEPOSIT', 'SETTLEMENT', 'REFUND')),
    CONSTRAINT chk_payments_status CHECK (status IN ('PENDING', 'SUCCEEDED', 'FAILED', 'REFUNDED')),
    CONSTRAINT chk_payments_cash_amounts CHECK (
        (received_amount IS NULL OR received_amount >= 0)
        AND (change_amount IS NULL OR change_amount >= 0)
    )
);

-- 16. Bảng invoices: Hóa đơn chính thức xuất từ Folio sau khi tất toán (BR-12)
CREATE TABLE invoices (
    invoice_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    folio_id       UUID NOT NULL UNIQUE REFERENCES folios(folio_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    invoice_number VARCHAR(40) NOT NULL UNIQUE,
    issued_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    total_amount   NUMERIC(12,2) NOT NULL,
    tax_amount     NUMERIC(12,2) NOT NULL DEFAULT 0,
    grand_total    NUMERIC(12,2) NOT NULL,
    pdf_url        VARCHAR(500),
    CONSTRAINT chk_invoices_amounts CHECK (total_amount >= 0 AND tax_amount >= 0 AND grand_total >= 0)
);


-- =============================================================================
-- PHẦN 3: CHỈ MỤC TỐI ƯU HIỆU NĂNG TRUY VẤN (NFR-02: <= 1.5s p95 / 50.000 bookings)
-- =============================================================================
CREATE INDEX idx_rooms_type_status ON rooms (room_type_id, status);
CREATE INDEX idx_bookings_availability ON bookings (room_type_id, status, check_in_date, check_out_date);
CREATE INDEX idx_bookings_hold_expires ON bookings (status, hold_expires_at) WHERE status = 'TAM_GIU';
CREATE INDEX idx_stays_booking ON stays (booking_id);
CREATE INDEX idx_stays_active_room ON stays (room_id, check_in_date, check_out_date) WHERE check_out_time IS NULL;
CREATE INDEX idx_folio_charges_folio ON folio_charges (folio_id);
CREATE INDEX idx_payments_booking ON payments (booking_id);
CREATE INDEX idx_payments_folio ON payments (folio_id);
CREATE INDEX idx_residence_decl_stay ON residence_declarations (stay_id, status);
CREATE INDEX idx_housekeeping_logs_room ON housekeeping_logs (room_id, logged_at DESC);


-- =============================================================================
-- PHẦN 4: DỮ LIỆU MẪU CHUẨN (SEED DATA — KHỚP CHƯƠNG 3 & WEB DEMO)
-- =============================================================================

-- 4.1. 4 Loại phòng chuẩn (STD, SUP, DLX, FAM — tổng 20 phòng)
INSERT INTO room_types (room_type_id, code, name, max_occupancy, area, base_price, amenities, total_active_rooms)
VALUES
    ('11111111-1111-4111-8111-000000000001', 'STD', 'Standard', 2, 24.00, 600000.00,
     '1 giường đôi/2 giường đơn, Wi-Fi tốc độ cao, TV 43 inch, Điều hòa, Minibar, Vòi sen nước nóng', 6),
    ('11111111-1111-4111-8111-000000000002', 'SUP', 'Superior', 2, 28.00, 850000.00,
     'Giường Queen, Cửa sổ lớn hướng phố, Bàn làm việc, TV 50 inch, Minibar, Bồn tắm đứng kính', 6),
    ('11111111-1111-4111-8111-000000000003', 'DLX', 'Deluxe', 3, 35.00, 1200000.00,
     'Giường King + Sofa, Ban công riêng, Bồn tắm nằm, Máy pha cà phê, TV 55 inch, Két an toàn', 5),
    ('11111111-1111-4111-8111-000000000004', 'FAM', 'Family Suite', 4, 52.00, 1800000.00,
     '2 phòng ngủ (1 King + 2 đơn), Phòng khách riêng, Ban công toàn cảnh, Bồn tắm nằm, Bàn ăn gia đình', 3)
ON CONFLICT (code) DO NOTHING;

-- 4.2. 20 Phòng vật lý (Tầng 1: 101-106, Tầng 2: 201-206, Tầng 3: 301-305, Tầng 4: 401-403)
INSERT INTO rooms (room_type_id, room_number, floor, status)
VALUES
    -- Tầng 1: Standard (6 phòng: 101-106)
    ((SELECT room_type_id FROM room_types WHERE code = 'STD'), '101', 1, 'TRONG_SACH'),
    ((SELECT room_type_id FROM room_types WHERE code = 'STD'), '102', 1, 'TRONG_SACH'),
    ((SELECT room_type_id FROM room_types WHERE code = 'STD'), '103', 1, 'TRONG_SACH'),
    ((SELECT room_type_id FROM room_types WHERE code = 'STD'), '104', 1, 'TRONG_SACH'),
    ((SELECT room_type_id FROM room_types WHERE code = 'STD'), '105', 1, 'TRONG_SACH'),
    ((SELECT room_type_id FROM room_types WHERE code = 'STD'), '106', 1, 'TRONG_SACH'),
    -- Tầng 2: Superior (6 phòng: 201-206)
    ((SELECT room_type_id FROM room_types WHERE code = 'SUP'), '201', 2, 'TRONG_SACH'),
    ((SELECT room_type_id FROM room_types WHERE code = 'SUP'), '202', 2, 'TRONG_SACH'),
    ((SELECT room_type_id FROM room_types WHERE code = 'SUP'), '203', 2, 'TRONG_SACH'),
    ((SELECT room_type_id FROM room_types WHERE code = 'SUP'), '204', 2, 'TRONG_SACH'),
    ((SELECT room_type_id FROM room_types WHERE code = 'SUP'), '205', 2, 'TRONG_SACH'),
    ((SELECT room_type_id FROM room_types WHERE code = 'SUP'), '206', 2, 'TRONG_SACH'),
    -- Tầng 3: Deluxe (5 phòng: 301-305)
    ((SELECT room_type_id FROM room_types WHERE code = 'DLX'), '301', 3, 'TRONG_SACH'),
    ((SELECT room_type_id FROM room_types WHERE code = 'DLX'), '302', 3, 'TRONG_SACH'),
    ((SELECT room_type_id FROM room_types WHERE code = 'DLX'), '303', 3, 'TRONG_SACH'),
    ((SELECT room_type_id FROM room_types WHERE code = 'DLX'), '304', 3, 'TRONG_SACH'),
    ((SELECT room_type_id FROM room_types WHERE code = 'DLX'), '305', 3, 'TRONG_SACH'),
    -- Tầng 4: Family Suite (3 phòng: 401-403)
    ((SELECT room_type_id FROM room_types WHERE code = 'FAM'), '401', 4, 'TRONG_SACH'),
    ((SELECT room_type_id FROM room_types WHERE code = 'FAM'), '402', 4, 'TRONG_SACH'),
    ((SELECT room_type_id FROM room_types WHERE code = 'FAM'), '403', 4, 'TRONG_SACH')
ON CONFLICT (room_number) DO NOTHING;

-- 4.3. Chính sách giá RatePlan (BR-03, BR-08)
INSERT INTO rate_plans (rate_plan_id, name, weekend_multiplier, is_refundable, deposit_percent)
VALUES
    ('22222222-2222-4222-8222-000000000001', 'Giá Tiêu chuẩn (Hoàn hủy linh hoạt)', 1.20, TRUE, 30.00),
    ('22222222-2222-4222-8222-000000000002', 'Giá Tiết kiệm (Không hoàn hủy)', 1.20, FALSE, 100.00),
    ('22222222-2222-4222-8222-000000000003', 'Giá Khách đoàn / Doanh nghiệp', 1.15, TRUE, 30.00)
ON CONFLICT (name) DO NOTHING;

-- 4.4. Mùa giá Season (khoảng nửa mở [start_date, end_date) không chồng lấn — BR-08)
INSERT INTO seasons (season_id, name, start_date, end_date, price_multiplier)
VALUES
    ('33333333-3333-4333-8333-000000000001', 'Mùa thấp điểm Thu 2026', DATE '2026-09-05', DATE '2026-11-20', 0.85),
    ('33333333-3333-4333-8333-000000000002', 'Mùa bình thường Cuối Thu 2026', DATE '2026-11-20', DATE '2026-12-20', 1.00),
    ('33333333-3333-4333-8333-000000000003', 'Mùa cao điểm Giáng Sinh & Năm Mới', DATE '2026-12-20', DATE '2027-01-05', 1.30),
    ('33333333-3333-4333-8333-000000000004', 'Mùa bình thường Đầu Xuân 2027', DATE '2027-01-05', DATE '2027-02-05', 1.00),
    ('33333333-3333-4333-8333-000000000005', 'Mùa cao điểm Tết Nguyên Đán 2027', DATE '2027-02-05', DATE '2027-02-20', 1.30)
ON CONFLICT (season_id) DO NOTHING;

-- 4.5. Mã khuyến mãi mẫu (BR-09)
INSERT INTO promotions (promo_id, code, discount_type, discount_value, start_date, end_date, max_usage, used_count, min_booking_amount)
VALUES
    ('44444444-4444-4444-8444-000000000001', 'WELCOME10', 'PERCENT', 10.00, DATE '2026-11-01', DATE '2027-03-01', 100, 0, 1000000.00),
    ('44444444-4444-4444-8444-000000000002', 'GIAM200K', 'FIXED_AMOUNT', 200000.00, DATE '2026-11-15', DATE '2027-01-15', 50, 0, 1500000.00),
    ('44444444-4444-4444-8444-000000000003', 'VIP15', 'PERCENT', 15.00, DATE '2026-12-01', DATE '2027-02-28', 30, 0, 2500000.00)
ON CONFLICT (code) DO NOTHING;

-- 4.6. 13 Dịch vụ phụ trợ chuẩn (khớp 100% Bảng giá mục 3.1.3 Chương 3)
INSERT INTO services (service_code, name, category, unit_price, unit, is_active)
VALUES
    ('MB-01', 'Nước suối tinh khiết 500ml', 'Minibar', 20000.00, 'Chai', TRUE),
    ('MB-02', 'Nước ngọt có gas (Coca/Pepsi)', 'Minibar', 30000.00, 'Lon', TRUE),
    ('MB-03', 'Bia lon cao cấp (Heineken/Tiger)', 'Minibar', 50000.00, 'Lon', TRUE),
    ('MB-04', 'Snack / Hạt điều rang muối', 'Minibar', 35000.00, 'Gói', TRUE),
    ('GL-01', 'Giặt ủi quần áo thường (trả sau 24h)', 'Giặt là', 40000.00, 'Kg', TRUE),
    ('GL-02', 'Giặt hấp đồ Vest / Áo dài / Váy cao cấp', 'Giặt là', 120000.00, 'Bộ', TRUE),
    ('GL-03', 'Ủi phẳng lấy nhanh trong ngày', 'Giặt là', 30000.00, 'Món', TRUE),
    ('NH-01', 'Buffet sáng (khách đặt phòng không kèm ăn sáng)', 'Nhà hàng', 150000.00, 'Suất', TRUE),
    ('NH-02', 'Phục vụ bữa ăn tại phòng (Room Service)', 'Nhà hàng', 180000.00, 'Phần', TRUE),
    ('NH-03', 'Nước ép trái cây tươi / Cà phê pha máy', 'Nhà hàng', 65000.00, 'Ly', TRUE),
    ('SP-01', 'Massage thư giãn toàn thân (60 phút)', 'Spa / Khác', 350000.00, 'Lượt', TRUE),
    ('SP-02', 'Xe đưa đón sân bay 4 chỗ (1 chiều)', 'Spa / Khác', 300000.00, 'Chuyến', TRUE),
    ('SP-03', 'Kê thêm giường phụ (Extra Bed)', 'Spa / Khác', 250000.00, 'Đêm', TRUE)
ON CONFLICT (service_code) DO NOTHING;


-- =============================================================================
-- PHẦN 5: MẪU TRUY VẤN CHUẨN & TRANSACTION CHỐNG BÁN TRÙNG PHÒNG (RULE.md §2.5)
-- (Đặt trong khối chú thích tham số hóa để giữ schema.sql chạy sạch khi thực thi trực tiếp)
-- =============================================================================
/*
--------------------------------------------------------------------------------
-- 5.1. TRUY VẤN TÌM PHÒNG TRỐNG THEO LOẠI PHÒNG (Giai đoạn Đặt phòng / Booking)
-- Khoảng thời gian nửa mở: [a1, b1) = [:req_in, :req_out) và [a2, b2) = [b.check_in_date, b.check_out_date)
-- Điều kiện chồng lấn toán học chuẩn (BR-01): a1 < b2 AND a2 < b1
-- Tương đương trong SQL: (:req_in < b.check_out_date AND b.check_in_date < :req_out)
--------------------------------------------------------------------------------
SELECT
    rt.room_type_id,
    rt.code,
    rt.name,
    rt.max_occupancy,
    rt.base_price,
    rt.total_active_rooms,
    COALESCE(SUM(b.room_quantity), 0) AS reserved_rooms,
    (rt.total_active_rooms - COALESCE(SUM(b.room_quantity), 0)) AS available_rooms
FROM room_types rt
LEFT JOIN bookings b
    ON b.room_type_id = rt.room_type_id
   AND b.status IN ('TAM_GIU', 'DA_XAC_NHAN', 'DA_NHAN_PHONG')
   AND (b.status <> 'TAM_GIU' OR b.hold_expires_at > CURRENT_TIMESTAMP)
   AND (:req_in < b.check_out_date AND b.check_in_date < :req_out)
WHERE rt.max_occupancy >= :guest_count
GROUP BY rt.room_type_id, rt.code, rt.name, rt.max_occupancy, rt.base_price, rt.total_active_rooms
HAVING (rt.total_active_rooms - COALESCE(SUM(b.room_quantity), 0)) >= :requested_qty
ORDER BY rt.base_price ASC;

--------------------------------------------------------------------------------
-- 5.2. TRANSACTION CHỐNG BÁN TRÙNG PHÒNG (Lớp 1: Pessimistic Locking trên room_types)
-- Tuần tự hóa các yêu cầu đồng thời từ Website, OTA Webhook và Quầy Lễ tân (NFR-01)
--------------------------------------------------------------------------------
BEGIN;

-- Bước 1: Giải phóng các đơn TAM_GIU đã quá hạn giữ chỗ 15 phút (BR-03)
UPDATE bookings
SET status = 'DA_HUY'
WHERE room_type_id = :id
  AND status = 'TAM_GIU'
  AND hold_expires_at <= CURRENT_TIMESTAMP;

-- Bước 2: Khóa bi quan dòng loại phòng (FOR UPDATE) để các giao dịch đồng thời phải xếp hàng tuần tự
SELECT room_type_id, total_active_rooms
FROM room_types
WHERE room_type_id = :id
FOR UPDATE;

-- Bước 3: Kiểm tra lại quỹ phòng trống với điều kiện chồng lấn a1 < b2 AND a2 < b1
SELECT
    (rt.total_active_rooms - COALESCE(SUM(b.room_quantity), 0)) AS available_count
FROM room_types rt
LEFT JOIN bookings b
    ON b.room_type_id = rt.room_type_id
   AND b.status IN ('TAM_GIU', 'DA_XAC_NHAN', 'DA_NHAN_PHONG')
   AND (:req_in < b.check_out_date AND b.check_in_date < :req_out)
WHERE rt.room_type_id = :id
GROUP BY rt.room_type_id, rt.total_active_rooms;

-- Bước 4: Tầng ứng dụng xác nhận available_count >= :room_quantity trước khi INSERT
INSERT INTO bookings (
    booking_code, guest_id, room_type_id, rate_plan_id, promo_id,
    check_in_date, check_out_date, room_quantity, deposit_amount,
    status, source_channel, hold_expires_at
) VALUES (
    :booking_code, :guest_id, :id, :rate_plan_id, :promo_id,
    :req_in, :req_out, :room_quantity, :deposit_amount,
    'TAM_GIU', :source_channel, CURRENT_TIMESTAMP + INTERVAL '15 minutes'
);

COMMIT;

--------------------------------------------------------------------------------
-- 5.3. TRUY VẤN & TRANSACTION GÁN PHÒNG VẬT LÝ KHI CHECK-IN / ĐỔI PHÒNG (Lớp 2: GiST Exclusion)
--------------------------------------------------------------------------------
-- Lọc phòng vật lý khả dụng (Room.isAvailable(range) — BR-02, BR-11)
SELECT r.room_id, r.room_number, r.floor, r.status
FROM rooms r
WHERE r.room_type_id = :room_type_id
  AND r.status = 'TRONG_SACH'
  AND NOT EXISTS (
      SELECT 1
      FROM stays s
      WHERE s.room_id = r.room_id
        AND s.check_out_time IS NULL
        AND (:req_in < s.check_out_date AND s.check_in_date < :req_out)
  )
ORDER BY r.floor ASC, r.room_number ASC;

-- Khi INSERT vào stays, nếu có tranh chấp đồng thời trên cùng room_id & khoảng ngày [check_in_date, check_out_date),
-- PostgreSQL tự động chặn bằng ràng buộc excl_stays_no_room_overlap (EXCLUDE USING gist).
*/
