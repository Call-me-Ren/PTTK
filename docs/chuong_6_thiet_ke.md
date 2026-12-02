# CHƯƠNG 6. THIẾT KẾ

Chương này chuyển hóa toàn bộ mô hình phân tích ở Chương 5 thành bản thiết kế kỹ thuật chi tiết sẵn sàng cài đặt cho **Hệ thống Đặt phòng và Quản lý Khách sạn (SGU Hotel PMS)**, bao gồm: **(6.1)** Thiết kế dữ liệu quan hệ 16 bảng chuẩn 3NF kèm truy vấn khoảng ngày nửa mở và cơ chế 2 lớp chống bán trùng; **(6.2)** Kiến trúc tổng thể phân tầng; **(6.3)** Sơ đồ thành phần và mẫu thiết kế **Adapter** cho OTA & Cổng thông báo lưu trú Công an; **(6.4)** Hai sơ đồ cộng tác trọng tâm; **(6.5)** Thiết kế 8 màn hình giao diện kèm bảng tự đánh giá **10 Usability Heuristics (NN/g)**; và **(6.6)** Sơ đồ triển khai hệ thống.

---

## 6.1. Thiết kế Dữ liệu (CSDL Quan hệ)

### 6.1.1. Lược đồ Cơ sở dữ liệu Quan hệ (ERD) & Quy tắc chuyển đổi từ Sơ đồ Lớp

Dựa trên phương pháp ánh xạ mô hình hướng đối tượng sang cơ sở dữ liệu quan hệ của **Scott Ambler** (*Mapping Objects to Relational Databases*), toàn bộ **17 lớp miền** và **2 kiểu liệt kê** từ Sơ đồ Lớp Chương 5 (`uml/ch5_class_analysis.puml`, `uml/ch5_class_design.puml`) được chuyển hóa thành **16 bảng quan hệ chuẩn hóa đạt dạng chuẩn 3 (3NF)** trên **PostgreSQL 15+** (tệp DDL hoàn chỉnh tại `database/schema.sql`).

![Lược đồ Cơ sở dữ liệu Quan hệ (ERD 16 bảng chuẩn 3NF)](../uml/ch6_erd_database.png)

Các quy tắc chuyển đổi trọng tâm từ Sơ đồ Lớp sang Lược đồ Quan hệ gồm:
1. **Nhúng lớp giá trị (`DateRange` — Value Object):** Đối tượng `DateRange [a, b)` được nhúng trực tiếp thành cặp cột `check_in_date DATE NOT NULL` và `check_out_date DATE NOT NULL` trên `bookings`, `stays` (hoặc `start_date`, `end_date` trên `seasons`, `promotions`), kèm ràng buộc kiểm tra bất biến `CHECK (check_in_date < check_out_date)` / `CHECK (start_date < end_date)`.
2. **Tách quan hệ nhiều–nhiều (`Stay` $\leftrightarrow$ `Guest`):** Liên kết `Stay "1..*" -- "1..*" Guest` được tách thành bảng liên kết `stay_guests` với khóa chính tổ hợp `(stay_id, guest_id)` và thuộc tính `is_primary_guest` đánh dấu khách đại diện.
3. **Ánh xạ quan hệ Composition (`Folio 1 *-- 0..* FolioCharge`):** Khoá ngoại `folio_charges.folio_id` gắn ràng buộc `ON DELETE CASCADE` để bảo đảm vòng đời khoản mục chi phí phụ thuộc tuyệt đối vào hồ sơ công nợ `Folio`; ngược lại, `folio_charges.service_id` dùng `ON DELETE SET NULL` vì danh mục `services` tồn tại độc lập.
4. **Ánh xạ kế thừa `Payment` (Single Table Inheritance — STI):** Lớp trừu tượng `Payment` và 3 lớp con `CardPayment`, `BankTransferPayment`, `CashPayment` được gộp vào bảng duy nhất `payments` với cột phân loại `payment_type IN ('CARD', 'BANK_TRANSFER', 'CASH')` để tối ưu truy vấn báo cáo doanh thu đa phương thức và đối soát kế toán.
5. **Bổ sung 2 bảng vận hành kiểm toán & pháp lý:** Ngoài 14 bảng thực thể cốt lõi, thiết kế bổ sung bảng `housekeeping_logs` (lưu nhật ký chuyển trạng thái buồng phòng `UC-07`) và bảng `residence_declarations` (theo dõi trạng thái gửi thông báo lưu trú Cổng Công an, mã xác nhận `ack_code` và hạn `23:00` / `08:00` theo `BR-10`), nâng tổng số bảng chuẩn hóa trong `database/schema.sql` lên **16 bảng**.

---

### 6.1.2. Đặc tả chi tiết 16 Bảng CSDL Quan hệ (PK, FK, Kiểu dữ liệu & Ràng buộc)

Các bảng được tổ chức thành **3 nhóm nghiệp vụ** khớp 100% với tệp `database/schema.sql` và sơ đồ `uml/ch6_erd_database.puml`:

#### Nhóm 1: Cấu hình Giá, Khuyến mãi, Loại phòng, Phòng & Buồng phòng (6 bảng)

| STT & Tên bảng | Cột & Kiểu dữ liệu | Khóa & Ràng buộc toàn vẹn (`PK`, `FK`, `UNIQUE`, `CHECK`, `EXCLUDE`) | Mục đích nghiệp vụ |
| :---: | :--- | :--- | :--- |
| **1. `seasons`** | - `season_id`: `UUID`<br>- `name`: `VARCHAR(100)`<br>- `start_date`: `DATE`<br>- `end_date`: `DATE`<br>- `price_multiplier`: `NUMERIC(5,2)` | - **PK:** `season_id` (`DEFAULT gen_random_uuid()`)<br>- **NOT NULL:** tất cả 5 cột<br>- `chk_seasons_date_range`: `CHECK (start_date < end_date)`<br>- `chk_seasons_multiplier`: `CHECK (price_multiplier > 0)`<br>- `excl_seasons_no_overlap`: `EXCLUDE USING gist (daterange(start_date, end_date, '[)') WITH &&)` | Định nghĩa mùa giá (Cao điểm `1.30`, Bình thường `1.00`, Thấp điểm `0.85`) theo khoảng nửa mở không chồng lấn (`BR-08`, `UC-09`). |
| **2. `rate_plans`** | - `rate_plan_id`: `UUID`<br>- `name`: `VARCHAR(100)`<br>- `weekend_multiplier`: `NUMERIC(5,2)`<br>- `is_refundable`: `BOOLEAN`<br>- `deposit_percent`: `NUMERIC(5,2)` | - **PK:** `rate_plan_id`<br>- **UNIQUE / NOT NULL:** `name` `UNIQUE`, tất cả 5 cột `NOT NULL`<br>- `chk_rate_plans_weekend_mult`: `CHECK (weekend_multiplier > 0)`<br>- `chk_rate_plans_deposit_pct`: `CHECK (deposit_percent >= 0 AND deposit_percent <= 100)` | Chính sách giá (Hoàn hủy linh hoạt cọc `30%`, Không hoàn hủy cọc `100%`, Khách đoàn) và hệ số cuối tuần T6/T7 (`BR-03`, `BR-08`). |
| **3. `promotions`** | - `promo_id`: `UUID`<br>- `code`: `VARCHAR(30)`<br>- `discount_type`: `VARCHAR(20)`<br>- `discount_value`: `NUMERIC(12,2)`<br>- `start_date`: `DATE`<br>- `end_date`: `DATE`<br>- `max_usage`: `INT`<br>- `used_count`: `INT`<br>- `min_booking_amount`: `NUMERIC(12,2)` | - **PK:** `promo_id`<br>- **UNIQUE:** `code`<br>- **DEFAULT:** `used_count = 0`, `min_booking_amount = 0`<br>- `chk_promotions_date_range`: `CHECK (start_date < end_date)`<br>- `chk_promotions_discount_type`: `CHECK (discount_type IN ('PERCENT', 'FIXED_AMOUNT'))`<br>- `chk_promotions_discount_val`: `CHECK (discount_value > 0)`<br>- `chk_promotions_usage`: `CHECK (max_usage >= 0 AND used_count >= 0 AND used_count <= max_usage)`<br>- `chk_promotions_min_amount`: `CHECK (min_booking_amount >= 0)` | Quản lý mã khuyến mãi (`WELCOME10`, `GIAM200K`, `VIP15`) áp dụng có điều kiện tại `UC-01` (`<<extend>>`, `BR-09`). |
| **4. `room_types`** | - `room_type_id`: `UUID`<br>- `code`: `VARCHAR(20)`<br>- `name`: `VARCHAR(100)`<br>- `max_occupancy`: `INT`<br>- `area`: `NUMERIC(6,2)`<br>- `base_price`: `NUMERIC(12,2)`<br>- `amenities`: `TEXT`<br>- `total_active_rooms`: `INT` | - **PK:** `room_type_id`<br>- **UNIQUE:** `code`<br>- **NOT NULL:** tất cả trừ `amenities`<br>- `chk_room_types_occupancy`: `CHECK (max_occupancy > 0)`<br>- `chk_room_types_area`: `CHECK (area > 0)`<br>- `chk_room_types_base_price`: `CHECK (base_price > 0)`<br>- `chk_room_types_active_rooms`: `CHECK (total_active_rooms >= 0)` | Hạng phòng (`STD`, `SUP`, `DLX`, `FAM`). Là **đơn vị giữ chỗ** của `Booking` và **điểm khóa dòng `FOR UPDATE`** chống bán trùng (`BR-02`, `NFR-01`). |
| **5. `rooms`** | - `room_id`: `UUID`<br>- `room_type_id`: `UUID`<br>- `room_number`: `VARCHAR(10)`<br>- `floor`: `INT`<br>- `status`: `VARCHAR(20)`<br>- `updated_at`: `TIMESTAMP` | - **PK:** `room_id`<br>- **FK:** `room_type_id` $\rightarrow$ `room_types(room_type_id)` (`ON DELETE RESTRICT ON UPDATE CASCADE`)<br>- **UNIQUE:** `room_number` (`101–106`, `201–206`, `301–305`, `401–403`)<br>- **DEFAULT:** `status = 'TRONG_SACH'`, `updated_at = CURRENT_TIMESTAMP`<br>- `chk_rooms_floor`: `CHECK (floor > 0)`<br>- `chk_rooms_status`: `CHECK (status IN ('TRONG_SACH', 'CO_KHACH', 'TRONG_BAN', 'DANG_DON', 'BAO_TRI'))` | Phòng vật lý cụ thể thuộc 4 tầng (20 phòng), theo dõi trạng thái buồng độc lập theo `SMD-01` (`BR-02`, `BR-11`). |
| **6. `housekeeping_logs`** | - `log_id`: `UUID`<br>- `room_id`: `UUID`<br>- `previous_status`: `VARCHAR(20)`<br>- `new_status`: `VARCHAR(20)`<br>- `staff_name`: `VARCHAR(100)`<br>- `note`: `TEXT`<br>- `logged_at`: `TIMESTAMP` | - **PK:** `log_id`<br>- **FK:** `room_id` $\rightarrow$ `rooms(room_id)` (`ON DELETE RESTRICT ON UPDATE CASCADE`)<br>- `chk_hk_logs_prev_status` & `chk_hk_logs_new_status`: chỉ nhận 5 giá trị thuộc `RoomStatus`<br>- **DEFAULT:** `logged_at = CURRENT_TIMESTAMP` | Nhật ký kiểm toán quá trình dọn buồng và báo cáo bảo trì phòng (`UC-07`, `BR-11`). |

#### Nhóm 2: Khách hàng, Đặt phòng, Lưu trú & Khai báo Công an (5 bảng)

| STT & Tên bảng | Cột & Kiểu dữ liệu | Khóa & Ràng buộc toàn vẹn (`PK`, `FK`, `UNIQUE`, `CHECK`, `EXCLUDE`) | Mục đích nghiệp vụ |
| :---: | :--- | :--- | :--- |
| **7. `guests`** | - `guest_id`: `UUID`<br>- `full_name`: `VARCHAR(120)`<br>- `phone`: `VARCHAR(20)`<br>- `email`: `VARCHAR(120)`<br>- `id_type`: `VARCHAR(20)`<br>- `id_number`: `VARCHAR(30)`<br>- `nationality`: `VARCHAR(50)`<br>- `guest_type`: `VARCHAR(20)` | - **PK:** `guest_id`<br>- **UNIQUE:** `id_number` (CCCD/Hộ chiếu duy nhất)<br>- **DEFAULT:** `nationality = 'VN'`, `guest_type = 'KHACH_LE'`<br>- `chk_guests_id_type`: `CHECK (id_type IN ('CCCD', 'PASSPORT'))`<br>- `chk_guests_guest_type`: `CHECK (guest_type IN ('KHACH_LE', 'KHACH_DOAN'))` | Hồ sơ khách đặt phòng và khách lưu trú phục vụ khai báo Công an (`UC-08`, `BR-10`). |
| **8. `bookings`** | - `booking_id`: `UUID`<br>- `booking_code`: `VARCHAR(30)`<br>- `guest_id`: `UUID`<br>- `room_type_id`: `UUID`<br>- `rate_plan_id`: `UUID`<br>- `promo_id`: `UUID` *(nullable)*<br>- `check_in_date`: `DATE`<br>- `check_out_date`: `DATE`<br>- `room_quantity`: `INT`<br>- `deposit_amount`: `NUMERIC(12,2)`<br>- `status`: `VARCHAR(20)`<br>- `source_channel`: `VARCHAR(20)`<br>- `hold_expires_at`: `TIMESTAMP`<br>- `created_at`: `TIMESTAMP` | - **PK:** `booking_id`<br>- **UNIQUE:** `booking_code`<br>- **FK:** `guest_id` $\rightarrow$ `guests`, `room_type_id` $\rightarrow$ `room_types`, `rate_plan_id` $\rightarrow$ `rate_plans` (`ON DELETE RESTRICT`); `promo_id` $\rightarrow$ `promotions` (`ON DELETE SET NULL`)<br>- `chk_bookings_date_range`: `CHECK (check_in_date < check_out_date)`<br>- `chk_bookings_room_qty`: `CHECK (room_quantity > 0)`<br>- `chk_bookings_deposit`: `CHECK (deposit_amount >= 0)`<br>- `chk_bookings_status`: `CHECK (status IN ('TAM_GIU', 'DA_XAC_NHAN', 'DA_NHAN_PHONG', 'DA_TRA_PHONG', 'DA_HUY', 'KHONG_DEN'))`<br>- `chk_bookings_source`: `CHECK (source_channel IN ('WEBSITE', 'OTA', 'OTA_BOOKING_COM', 'OTA_AGODA', 'RECEPTION', 'WALK_IN'))` | Đơn đặt phòng giữ chỗ theo `RoomType` trong khoảng nửa mở `[check_in_date, check_out_date)`, quản lý trạng thái `SMD-02`, hạn giữ 15 phút (`hold_expires_at`) và nguồn kênh bán (`BR-01`..`BR-05`). |
| **9. `stays`** | - `stay_id`: `UUID`<br>- `booking_id`: `UUID`<br>- `room_id`: `UUID`<br>- `check_in_date`: `DATE`<br>- `check_out_date`: `DATE`<br>- `check_in_time`: `TIMESTAMP`<br>- `check_out_time`: `TIMESTAMP`<br>- `room_change_reason`: `VARCHAR(255)`<br>- `residence_declared`: `BOOLEAN` | - **PK:** `stay_id`<br>- **FK:** `booking_id` $\rightarrow$ `bookings`, `room_id` $\rightarrow$ `rooms` (`ON DELETE RESTRICT ON UPDATE CASCADE`)<br>- **DEFAULT:** `check_in_time = CURRENT_TIMESTAMP`, `residence_declared = FALSE`<br>- `chk_stays_date_range`: `CHECK (check_in_date < check_out_date)`<br>- `chk_stays_time_order`: `CHECK (check_out_time IS NULL OR check_out_time >= check_in_time)`<br>- `excl_stays_no_room_overlap`: `EXCLUDE USING gist (room_id WITH =, daterange(check_in_date, check_out_date, '[)') WITH &&) WHERE (check_out_time IS NULL)` | Lượt lưu trú thực tế tại một `Room` vật lý cụ thể (`UC-03`, `UC-04`). Ràng buộc GiST Exclusion ngăn tuyệt đối 2 lượt lưu trú đang hoạt động (`check_out_time IS NULL`) gán cùng phòng trùng ngày (`NFR-01`). |
| **10. `stay_guests`** | - `stay_id`: `UUID`<br>- `guest_id`: `UUID`<br>- `is_primary_guest`: `BOOLEAN`<br>- `added_at`: `TIMESTAMP` | - **PK tổ hợp:** `(stay_id, guest_id)`<br>- **FK:** `stay_id` $\rightarrow$ `stays(stay_id)` (`ON DELETE CASCADE`), `guest_id` $\rightarrow$ `guests(guest_id)` (`ON DELETE RESTRICT`)<br>- **DEFAULT:** `is_primary_guest = FALSE`, `added_at = CURRENT_TIMESTAMP` | Bảng liên kết $N\text{–}N$ lưu toàn bộ khách thực tế ở trong phòng để phục vụ khai báo lưu trú đầy đủ nhân khẩu (`BR-10`). |
| **11. `residence_declarations`** | - `declaration_id`: `UUID`<br>- `stay_id`: `UUID`<br>- `declaration_deadline`: `TIMESTAMP`<br>- `declared_at`: `TIMESTAMP`<br>- `status`: `VARCHAR(20)`<br>- `ack_code`: `VARCHAR(60)`<br>- `guest_count`: `INT`<br>- `error_message`: `VARCHAR(255)` | - **PK:** `declaration_id`<br>- **FK:** `stay_id` $\rightarrow$ `stays(stay_id)` (`ON DELETE RESTRICT ON UPDATE CASCADE`)<br>- **DEFAULT:** `status = 'PENDING'`<br>- `chk_res_decl_guest_count`: `CHECK (guest_count > 0)`<br>- `chk_res_decl_status`: `CHECK (status IN ('PENDING', 'SUBMITTED', 'DECLARED', 'FAILED'))` | Theo dõi gửi hồ sơ khai báo lưu trú qua `PoliceResidencePortalAdapter`, lưu hạn `23:00` / `08:00` và mã tiếp nhận `ack_code` (hoặc hàng đợi thử lại khi lỗi mạng — `BR-10`). |

#### Nhóm 3: Hồ sơ Thanh toán, Dịch vụ, Giao dịch & Hóa đơn (5 bảng)

| STT & Tên bảng | Cột & Kiểu dữ liệu | Khóa & Ràng buộc toàn vẹn (`PK`, `FK`, `UNIQUE`, `CHECK`) | Mục đích nghiệp vụ |
| :---: | :--- | :--- | :--- |
| **12. `folios`** | - `folio_id`: `UUID`<br>- `stay_id`: `UUID`<br>- `total_room_charge`: `NUMERIC(12,2)`<br>- `total_service_charge`: `NUMERIC(12,2)`<br>- `deposit_deducted`: `NUMERIC(12,2)`<br>- `discount_amount`: `NUMERIC(12,2)`<br>- `balance_due`: `NUMERIC(12,2)`<br>- `status`: `VARCHAR(20)` | - **PK:** `folio_id`<br>- **FK & UNIQUE (1–1):** `stay_id` $\rightarrow$ `stays(stay_id)` (`UNIQUE`, `ON DELETE RESTRICT`)<br>- **DEFAULT:** các cột tiền `= 0`, `status = 'OPEN'`<br>- `chk_folios_amounts`: tiền phòng, dịch vụ, tiền cọc trừ, giảm giá đều $\ge 0$<br>- `chk_folios_status`: `CHECK (status IN ('OPEN', 'SETTLED', 'VOID'))` | Hồ sơ công nợ 1–1 với `Stay`, tổng hợp tiền phòng, dịch vụ, khấu trừ tiền cọc và kiểm tra `balance_due == 0` khi Check-out (`BR-12`). |
| **13. `services`** | - `service_id`: `UUID`<br>- `service_code`: `VARCHAR(20)`<br>- `name`: `VARCHAR(120)`<br>- `category`: `VARCHAR(40)`<br>- `unit_price`: `NUMERIC(12,2)`<br>- `unit`: `VARCHAR(30)`<br>- `is_active`: `BOOLEAN` | - **PK:** `service_id`<br>- **UNIQUE:** `service_code` (`MB-01..04`, `GL-01..03`, `NH-01..03`, `SP-01..03`)<br>- **DEFAULT:** `is_active = TRUE`<br>- `chk_services_price`: `CHECK (unit_price >= 0)` | Danh mục 13 dịch vụ phụ trợ chuẩn (Minibar, Giặt là, Nhà hàng, Spa/Khác) theo khảo sát mục 3.1.3 Chương 3. |
| **14. `folio_charges`** | - `charge_id`: `UUID`<br>- `folio_id`: `UUID`<br>- `service_id`: `UUID` *(nullable)*<br>- `charge_type`: `VARCHAR(20)`<br>- `description`: `VARCHAR(255)`<br>- `quantity`: `INT`<br>- `unit_price`: `NUMERIC(12,2)`<br>- `sub_total`: `NUMERIC(12,2)`<br>- `charged_at`: `TIMESTAMP` | - **PK:** `charge_id`<br>- **FK:** `folio_id` $\rightarrow$ `folios(folio_id)` (**`ON DELETE CASCADE`** — Composition); `service_id` $\rightarrow$ `services(service_id)` (`ON DELETE SET NULL`)<br>- `chk_folio_charges_qty`: `CHECK (quantity > 0)`<br>- `chk_folio_charges_price`: `CHECK (unit_price >= 0)`<br>- `chk_folio_charges_type`: `CHECK (charge_type IN ('ROOM_CHARGE', 'SERVICE', 'EARLY_CHECKIN', 'LATE_CHECKOUT', 'DAMAGE_FEE', 'ROOM_UPGRADE', 'ADJUSTMENT'))` | Chi tiết từng dòng chi phí trong `Folio` (`UC-05`), đóng băng `unit_price` tại thời điểm ghi (`charged_at`) và phân loại phụ thu `BR-06`, `BR-07`. |
| **15. `payments`** | - `payment_id`: `UUID`<br>- `booking_id`: `UUID` *(nullable)*<br>- `folio_id`: `UUID` *(nullable)*<br>- `amount`: `NUMERIC(12,2)`<br>- `paid_at`: `TIMESTAMP`<br>- `payment_type`: `VARCHAR(20)`<br>- `payment_purpose`: `VARCHAR(20)`<br>- `status`: `VARCHAR(20)`<br>- `transaction_ref`: `VARCHAR(80)`<br>- *Thẻ:* `card_brand`, `masked_card_number`, `auth_code`<br>- *CK:* `bank_code`, `account_number`, `qr_reference`<br>- *Tiền mặt:* `received_amount`, `change_amount`, `cashier_name` | - **PK:** `payment_id`<br>- **FK:** `booking_id` $\rightarrow$ `bookings`, `folio_id` $\rightarrow$ `folios` (`ON DELETE RESTRICT`)<br>- **UNIQUE:** `transaction_ref`<br>- `chk_payments_amount`: `CHECK (amount >= 0)`<br>- `chk_payments_target`: `CHECK (booking_id IS NOT NULL OR folio_id IS NOT NULL)`<br>- `chk_payments_type`: `CHECK (payment_type IN ('CARD', 'BANK_TRANSFER', 'CASH'))`<br>- `chk_payments_purpose`: `CHECK (payment_purpose IN ('DEPOSIT', 'SETTLEMENT', 'REFUND'))`<br>- `chk_payments_status`: `CHECK (status IN ('PENDING', 'SUCCEEDED', 'FAILED', 'REFUNDED'))`<br>- `chk_payments_cash_amounts`: `received_amount >= 0 AND change_amount >= 0` | Lưu giao dịch đặt cọc (`DEPOSIT`), tất toán (`SETTLEMENT`) và hoàn cọc (`REFUND`) theo mẫu Single Table Inheritance cho 3 phương thức thanh toán (`UC-01`, `UC-02`, `UC-06`). |
| **16. `invoices`** | - `invoice_id`: `UUID`<br>- `folio_id`: `UUID`<br>- `invoice_number`: `VARCHAR(40)`<br>- `issued_at`: `TIMESTAMP`<br>- `total_amount`: `NUMERIC(12,2)`<br>- `tax_amount`: `NUMERIC(12,2)`<br>- `grand_total`: `NUMERIC(12,2)`<br>- `pdf_url`: `VARCHAR(500)` | - **PK:** `invoice_id`<br>- **FK & UNIQUE (1–1):** `folio_id` $\rightarrow$ `folios(folio_id)` (`UNIQUE`, `ON DELETE RESTRICT`)<br>- **UNIQUE:** `invoice_number`<br>- `chk_invoices_amounts`: `CHECK (total_amount >= 0 AND tax_amount >= 0 AND grand_total >= 0)` | Hóa đơn VAT chính thức xuất ra khi hoàn tất tất toán `Folio` và Check-out (`UC-06`, `BR-12`). |

**Chỉ mục tối ưu hiệu năng truy vấn (`NFR-02`: $\le 1{,}5\text{s}$ p95 trên 50.000 bookings):**
Hệ thống tạo 10 chỉ mục chuyên biệt trong `database/schema.sql` (Phần 3), nổi bật là:
- `idx_bookings_availability ON bookings (room_type_id, status, check_in_date, check_out_date)` phục vụ truy vấn tìm phòng trống.
- `idx_bookings_hold_expires ON bookings (status, hold_expires_at) WHERE status = 'TAM_GIU'` (Partial Index) phục vụ tác vụ nền giải phóng đơn quá hạn 15 phút trong $< 60\text{s}$ (`NFR-03`).
- `idx_stays_active_room ON stays (room_id, check_in_date, check_out_date) WHERE check_out_time IS NULL` phục vụ lọc phòng vật lý khả dụng và kiểm tra Room Rack.

---

### 6.1.3. Công thức chồng lấn khoảng ngày nửa mở $[a_1, b_1)$ và $[a_2, b_2)$ & Truy vấn SQL tìm phòng trống

#### a) Cơ sở toán học của khoảng nửa mở $[a, b)$ (`BR-01`)
Theo mẫu **Range** của Martin Fowler và đặc thù nghiệp vụ khách sạn (Check-out trước `12:00`, Check-in từ `14:00`), mọi khoảng ngày lưu trú trong `bookings` và `stays` được lưu bằng cặp cột `(check_in_date, check_out_date)` biểu diễn **khoảng nửa mở $[a, b)$**, tức bao gồm đêm nhận phòng $a$ và **không bao gồm** ngày trả phòng $b$ ($a < b$).

Xét hai khoảng ngày nửa mở $I_1 = [a_1, b_1)$ và $I_2 = [a_2, b_2)$:
- Hai khoảng **không chồng lấn** (tách rời) khi và chỉ khi $I_1$ kết thúc trước hoặc đúng lúc $I_2$ bắt đầu ($b_1 \le a_2$), **hoặc** $I_2$ kết thúc trước hoặc đúng lúc $I_1$ bắt đầu ($b_2 \le a_1$).
- Lấy phủ định theo **Định luật De Morgan**, hai khoảng $[a_1, b_1)$ và $[a_2, b_2)$ **chồng lấn nhau** khi và chỉ khi:

$$\text{overlaps}(I_1, I_2) \iff \neg(b_1 \le a_2 \lor b_2 \le a_1) \iff (a_1 < b_2) \land (a_2 < b_1)$$

**Kiểm chứng trên 4 trường hợp thực tế:**

| Trường hợp | Khoảng $I_1 = [a_1, b_1)$ | Khoảng $I_2 = [a_2, b_2)$ | Đánh giá $a_1 < b_2 \land a_2 < b_1$ | Kết luận nghiệp vụ |
| :--- | :---: | :---: | :--- | :--- |
| **1. Khách trả & nhận cùng ngày** | `[10/12, 12/12)` | `[12/12, 15/12)` | `10/12 < 15/12` (Đúng) $\land$ `12/12 < 12/12` (**Sai**) $\Rightarrow$ **`FALSE`** | **Không trùng** — Đúng thực tế khách A trả phòng trưa 12/12, khách B nhận chiều 12/12. |
| **2. Giao nhau 1 phần** | `[10/12, 13/12)` | `[12/12, 15/12)` | `10/12 < 15/12` (Đúng) $\land$ `12/12 < 13/12` (Đúng) $\Rightarrow$ **`TRUE`** | **Trùng đêm 12/12** — Cả hai đều chiếm phòng qua đêm 12/12. |
| **3. Bao hàm / lồng nhau** | `[10/12, 16/12)` | `[12/12, 14/12)` | `10/12 < 14/12` (Đúng) $\land$ `12/12 < 16/12` (Đúng) $\Rightarrow$ **`TRUE`** | **Trùng 2 đêm (12/12, 13/12)**. |
| **4. Trùng khít hoàn toàn** | `[12/12, 15/12)` | `[12/12, 15/12)` | `12/12 < 15/12` (Đúng) $\land$ `12/12 < 15/12` (Đúng) $\Rightarrow$ **`TRUE`** | **Trùng toàn bộ 3 đêm**. |

#### b) Truy vấn SQL tìm phòng trống chuẩn (2 cấp độ khớp Chương 5)

**Cấp độ 1 — Tìm hạng phòng trống ở giai đoạn Đặt phòng (`Booking` — `RoomType.getAvailableCount(range)`):**
Truy vấn đếm tổng số lượng phòng đang bị giữ bởi các đơn ở trạng thái `TAM_GIU` (còn hiệu lực 15 phút), `DA_XAC_NHAN` và `DA_NHAN_PHONG` có khoảng ngày chồng lấn với khoảng yêu cầu `[:req_in, :req_out)`:

```sql
-- Hai khoảng [a1, b1) = [:req_in, :req_out) và [a2, b2) = [b.check_in_date, b.check_out_date)
-- chồng nhau khi và chỉ khi: a1 < b2 AND a2 < b1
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
```

**Cấp độ 2 — Lọc phòng vật lý khả dụng khi Check-in / Đổi phòng (`Stay` — `Room.isAvailable(range)`):**

```sql
-- Chỉ chọn phòng vật lý ở trạng thái TRONG_SACH và không có lượt lưu trú đang mở chồng lấn ngày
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
```

---

### 6.1.4. Giải pháp 2 lớp Chống bán trùng phòng (Overbooking Prevention) giữa Website, OTA và Lễ tân

Để đáp ứng yêu cầu phi chức năng trọng tâm số 1 **`NFR-01` (Zero Double-Booking — tỷ lệ trùng 0%)** khi có tới 50 yêu cầu đồng thời từ Website, Webhook OTA và Quầy Lễ tân cùng đặt căn phòng trống cuối cùng, hệ thống kết hợp **cơ chế bảo vệ 2 lớp** tại tầng CSDL (`database/schema.sql` §5.2 & §5.3):

#### Lớp 1: Khóa bi quan cấp độ dòng trên `room_types` (`SELECT ... FOR UPDATE`) trong ACID Transaction
Khi tạo `Booking` mới (dù xuất phát từ `GuestBookingPortalUI`, `FrontDeskBookingUI` hay `OtaChannelAdapter`), mọi luồng đều bắt buộc đi qua **cùng một Transaction kiểm soát đồng thời**:

```sql
BEGIN;

-- Bước 1: Giải phóng ngay các đơn TAM_GIU đã quá hạn giữ chỗ 15 phút thuộc hạng phòng này (BR-03)
UPDATE bookings
SET status = 'DA_HUY'
WHERE room_type_id = :id
  AND status = 'TAM_GIU'
  AND hold_expires_at <= CURRENT_TIMESTAMP;

-- Bước 2: Khóa bi quan dòng loại phòng (FOR UPDATE) -> buộc các giao dịch đồng thời xếp hàng tuần tự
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

-- Bước 4: Tầng ứng dụng chỉ cho phép INSERT khi available_count >= :room_quantity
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
```

- **Vì sao khóa trên `room_types` chứ không khóa trên `bookings`?** Nếu chỉ dùng `SELECT ... FOR UPDATE` trên bảng `bookings`, khi chưa có đơn đặt phòng nào tồn tại cho khoảng ngày đó (hoặc khi 2 giao dịch cùng đếm rồi mới `INSERT`), khóa dòng trên `bookings` không ngăn được **Phantom Read** ở mức `READ COMMITTED`. Ngược lại, bản ghi cha trong `room_types` luôn tồn tại; khóa dòng `room_types` buộc mọi kênh (Web, OTA, Lễ tân) đặt cùng hạng phòng phải **tuần tự hóa (serialize)** hoàn toàn trong vài mili-giây mà không làm nghẽn các hạng phòng khác.

#### Lớp 2: Ràng buộc loại trừ GiST ở mức CSDL trên `stays` (`EXCLUDE USING gist`)
Tại giai đoạn Check-in (`UC-03`) hoặc Đổi phòng (`UC-04`), ngay cả khi hai nhân viên lễ tân tại hai máy trạm khác nhau cùng bấm chọn phòng `P.301` cho hai lượt lưu trú chồng ngày ở cùng một mili-giây, PostgreSQL (với extension `btree_gist`) sẽ tự động chặn giao dịch thứ hai bằng ràng buộc vật lý ở tầng lưu trữ:

```sql
CONSTRAINT excl_stays_no_room_overlap
    EXCLUDE USING gist (
        room_id WITH =,
        daterange(check_in_date, check_out_date, '[)') WITH &&
    )
    WHERE (check_out_time IS NULL)
```

- Toán tử `room_id WITH =` kết hợp `daterange(..., '[)') WITH &&` (giao nhau trên khoảng nửa mở) bảo đảm **tuyệt đối không tồn tại 2 bản ghi `stays` đang hoạt động** dùng chung một phòng vật lý có ngày lưu trú giao nhau. Ràng buộc tương tự (`excl_seasons_no_overlap`) cũng được áp dụng cho bảng `seasons`.

> [!IMPORTANT]
> **Hộp giải thích phản biện — Câu hỏi 5 (`INSTRUCTION.md` §5):** *Làm sao ngăn chặn bán trùng phòng khi khách trên Website, khách trên Agoda/Booking.com (OTA) và Lễ tân tại quầy cùng bấm đặt căn phòng trống cuối cùng ở cùng một giây?*
> - **Mọi kênh cùng hội tụ qua 1 điểm kiểm soát nguyên tử:** Dù yêu cầu đến từ `Website` (`BookingController`), `OTA` (`BookingComOtaAdapter` / `AgodaOtaAdapter` nhận Webhook) hay `Lễ tân` (`FrontDeskBookingUI`), tất cả đều gọi vào **cùng một hàm dịch vụ `BookingService.createBooking()`** chạy trong **ACID Transaction** trên một CSDL trung tâm duy nhất (`PostgreSQL`).
> - **Cơ chế xếp hàng tuần tự (Lớp 1):** Ngay khi vào Transaction, hệ thống thực thi `SELECT ... FROM room_types WHERE room_type_id = :id FOR UPDATE`. Hệ quản trị CSDL chỉ cấp khóa ghi cho **duy nhất 1 giao dịch đến trước** (ví dụ khách Website); hai giao dịch đến từ OTA và Lễ tân bị giữ lại ở hàng đợi khóa trong vài mili-giây. Giao dịch thứ nhất thấy `available_count = 1`, chèn `Booking` mới ở trạng thái `TAM_GIU` (giữ chỗ tối đa 15 phút chờ thanh toán đặt cọc theo `BR-03`) rồi `COMMIT` và phát sự kiện đồng bộ quỹ phòng mới (`0 phòng trống`) lên OTA. Ngay khi khóa mở, giao dịch OTA và Lễ tân đọc lại bảng `bookings` (đã nhìn thấy bản ghi vừa `COMMIT`), tính ra `available_count = 0` và bị từ chối với mã lỗi hết phòng (`OVERBOOKING_PREVENTED`).
> - **Chốt chặn cuối cùng ở mức phòng vật lý (Lớp 2):** Khi khách đến Check-in tạo `Stay`, ràng buộc `EXCLUDE USING gist (room_id WITH =, daterange(check_in_date, check_out_date, '[)') WITH &&)` trên bảng `stays` bảo đảm ở mức nhân CSDL không thể gán trùng một phòng vật lý cụ thể cho hai lượt khách cùng khoảng ngày.

---

## 6.2. Thiết kế Kiến trúc Tổng thể

Hệ thống được thiết kế theo **Kiến trúc Phân tầng (Layered Architecture)** gồm **3 tầng chính** kết hợp mẫu **Ports & Adapters (Hexagonal / Dependency Inversion)** ở ranh giới tầng Nghiệp vụ và tầng Hạ tầng (`uml/ch6_architecture.png`).

![Sơ đồ Kiến trúc Tổng thể Phân tầng (Layered Architecture)](../uml/ch6_architecture.png)

### Phân tích trách nhiệm 3 tầng kiến trúc

1. **Tầng 1 — Presentation Layer (Tầng Trình diễn & Giao diện Người dùng):**
   - Gồm 4 cổng giao diện tương ứng với 5 nhóm tác nhân người dùng:
     - **Website Đặt phòng Khách hàng (`Khách lẻ` / `Khách đoàn`):** Tìm phòng trống theo `DateRange [a, b)`, đặt phòng, áp mã khuyến mãi (`<<extend>>`), thanh toán đặt cọc và sửa/hủy đơn.
     - **Cổng Lễ tân (`Lễ tân`):** Sơ đồ phòng theo ngày (Room Rack), nhận phòng (Check-in) & gán phòng cụ thể, gửi thông báo lưu trú, đổi phòng, ghi nhận dịch vụ vào `Folio`, trả phòng (Check-out) & xuất hóa đơn.
     - **Bảng Buồng phòng (`Nhân viên buồng phòng`):** Xem phòng cần dọn/bảo trì, chuyển trạng thái `Trống bẩn → Đang dọn → Trống sạch`, báo cáo bảo trì và tiêu thụ Minibar.
     - **Cổng Quản trị & Báo cáo (`Quản lý` & `Kế toán`):** Cấu hình `Season`, `RatePlan`, `PromotionCode`, quản lý danh mục `RoomType`/`Room`/`Service`/`Guest` và xem báo cáo công suất phòng, doanh thu.
   - Giao tiếp xuống Tầng 2 hoàn toàn qua **HTTPS / REST API (JSON)** có kiểm soát phiên và phân quyền **RBAC / JWT** (`NFR-04`).

2. **Tầng 2 — Application & Domain Layer (Tầng Ứng dụng & Miền Nghiệp vụ):**
   Được phân tách nội bộ thành **3 phân lớp rõ ràng** (khớp với Sơ đồ Lớp Mức Thiết kế `uml/ch5_class_design.puml`):
   - **2.1. Application Services & REST Controllers:** Điều phối luồng Use Case, mở Transaction, kiểm tra phân quyền RBAC và gọi phương thức miền: `BookingService` (`BookingController`), `FolioService` (`FolioController / CheckOutController`), `StayService` (`StayController`), `HousekeepingService` và `PricingService`.
   - **2.2. Domain Model (Lõi Nghiệp vụ thuần khiết):** Chứa 4 cụm thực thể miền & đối tượng giá trị (`DateRange`, `RoomType`, `Booking`, `PromotionCode`; `Folio *-- FolioCharge`, `Service`, `Payment`, `Invoice`; `Stay`, `Room`, `Guest`; `Season`, `RatePlan`). Tầng này **không chứa bất kỳ phụ thuộc nào vào SQL, HTTP hay định dạng XML/JSON của bên thứ ba**.
   - **2.3. Domain & Integration Interfaces (Dependency Inversion Ports):** Định nghĩa các giao diện trừu tượng tại tầng lõi gồm **Repository Interfaces** (`IBookingRepository`, `IRoomRepository`, `IStayRepository`, `IFolioRepository`) và **Gateway Interfaces** (`IOtaChannelGateway`, `IResidenceDeclarationGateway`, `IPaymentGateway`).

3. **Tầng 3 — Infrastructure & Integration Layer (Tầng Hạ tầng Dữ liệu & Tích hợp Ngoài):**
   - **Persistence & Concurrency Control:** Các lớp cài đặt Repository (`BookingRepository`, `RoomRepository`, `StayRepository`, `FolioRepository`) kết nối tới **PostgreSQL Database** (*14 bảng thực thể cốt lõi kết hợp 2 bảng vận hành `housekeeping_logs` và `residence_declarations` thành 16 bảng chuẩn hóa đầy đủ trong `database/schema.sql`*), thực thi ACID Transaction, khóa `SELECT ... FOR UPDATE` và ràng buộc GiST Exclusion.
   - **External Integration Adapters (Mẫu GoF Adapter):** Triển khai các Gateway Ports để giao tiếp qua HTTPS/REST/XML-JSON với 3 hệ thống ngoài: `BookingComOtaAdapter` / `AgodaOtaAdapter` (`Kênh OTA`), `PoliceResidencePortalAdapter` (`Hệ thống thông báo lưu trú Bộ Công an`), và `VnPayGatewayAdapter` (`Cổng thanh toán`).

---

## 6.3. Thiết kế Thành phần & Mẫu Adapter (Component Diagram)

Sơ đồ Thành phần (`uml/ch6_component.png`) mô hình hóa cấu trúc module triển khai phần mềm, các giao diện cung cấp (**Lollipop `--O`**) / yêu cầu (**Socket `--(`**) giữa các tầng và cách đóng gói 2 bộ Adapter tích hợp ngoài bắt buộc của Đề tài 8.

![Sơ đồ Thành phần (Component Diagram)](../uml/ch6_component.png)

### 6.3.1. Mô tả các Thành phần (Components) và Giao diện (Lollipop / Socket Interfaces)

| Tầng | Thành phần (`<<Component>>` / `<<Adapter>>` / `<<Database>>`) | Giao diện Cung cấp (Provided `--O`) | Giao diện Yêu cầu (Required `--(` / `..>`) | Trách nhiệm cốt lõi |
| :--- | :--- | :--- | :--- | :--- |
| **Tầng 1: Trình diễn** | `GuestBookingPortalUI` | — | `IBookingService` | Website khách đặt phòng theo `DateRange`, áp mã KM, đặt cọc. |
| | `FrontDeskBookingUI` | — | `IBookingService` | Đặt phòng tại quầy, sửa/hủy và quét No-show. |
| | `FolioAndCheckOutUI` | — | `IFolioAndBillingService` | Ghi nhận `FolioCharge`, tất toán trả phòng & xuất `Invoice`. |
| | `PricingAndReportUI` | — | `IPricingAndReportService` | Cấu hình `Season`, `RatePlan` & báo cáo công suất. |
| | `HousekeepingBoardUI` | — | `IHousekeepingService` | Cập nhật `RoomStatus` (`SMD-01`), bảo trì & hồ sơ khách. |
| | `FrontDeskRoomRackUI` | — | `IStayAndCheckInService` | Sơ đồ phòng theo ngày (Room Rack), Check-in & Đổi phòng. |
| **Tầng 2: Nghiệp vụ** | `BookingComponent` | `IBookingService` | `IOtaChannelGateway`, `IPaymentGateway`, `IPersistenceRepository` | Điều phối `RoomType`, `DateRange`, `Booking`, `PromotionCode` & khóa chống bán trùng. |
| | `FolioAndBillingComponent` | `IFolioAndBillingService` | `IPaymentGateway`, `IPersistenceRepository` | Quản lý `Folio *-- FolioCharge`, `Service`, `Payment` đa hình, `Invoice`. |
| | `PricingAndReportComponent` | `IPricingAndReportService` | `IPersistenceRepository` | Tính giá từng đêm theo `Season`/`RatePlan`, báo cáo Occupancy & doanh thu. |
| | `HousekeepingComponent` | `IHousekeepingService` | `IPersistenceRepository` | Vận hành vòng đời `Room` và nhật ký buồng phòng/bảo trì. |
| | `StayAndCheckInComponent` | `IStayAndCheckInService` | `IResidenceDeclarationGateway`, `IPersistenceRepository` | Quản lý `Stay`, `Guest`, gán `Room`, đổi phòng & kiểm soát hạn `23:00`/`08:00`. |
| **Tầng 3: Hạ tầng** | `OtaChannelAdapter` (`BookingComOtaAdapter` / `AgodaOtaAdapter`) | `IOtaChannelGateway` | `Kênh OTA` (`HTTPS / REST & XML`) | Chuyển đổi dữ liệu đặt phòng & đồng bộ quỹ phòng giữa PMS và OTA. |
| | `VnPayGatewayAdapter` | `IPaymentGateway` | `Cổng thanh toán` (`HTTPS / Payment API`) | Thanh toán Thẻ / VietQR, ký số `HMAC-SHA512`, xử lý hoàn cọc. |
| | `PersistenceComponent` | `IPersistenceRepository` | `I_PostgreSQL (TCP/SQL)` $\rightarrow$ `CSDL PostgreSQL 16` | Thực thi Repository, `SELECT ... FOR UPDATE`, `EXCLUDE USING gist` trên 16 bảng. |
| | `PoliceResidenceAdapter` (`PoliceResidencePortalAdapter`) | `IResidenceDeclarationGateway` | `Hệ thống thông báo lưu trú Bộ Công an` (`HTTPS / XML-JSON`) | Biến đổi `Stay` + `Guest` sang XML/JSON và nhận mã `ackCode`. |

---

### 6.3.2. Phân tích sâu 2 bộ Adapter bắt buộc (GoF Adapter Pattern)

Trong thực tế vận hành, giao thức và cấu trúc bản tin của các nền tảng OTA (Booking.com, Agoda) và Cổng Dịch vụ công Thông báo lưu trú của Bộ Công an hoàn toàn khác với mô hình đối tượng nội bộ của khách sạn và có thể thay đổi độc lập. Nhóm áp dụng mẫu thiết kế **GoF Adapter (Object Adapter)** kết hợp nguyên lý **GRASP Protected Variations** và **Indirection**:

#### Bộ Adapter 1: Tích hợp Kênh OTA (`IOtaChannelGateway` $\leftarrow$ `BookingComOtaAdapter` / `AgodaOtaAdapter`)
- **Thành phần mẫu GoF Adapter:**
  - *Client:* `BookingComponent` (`BookingService`).
  - *Target Interface:* `IOtaChannelGateway` cung cấp hai hợp đồng chuẩn cho lõi nghiệp vụ:
    - `syncAvailability(roomTypeId, range: DateRange, count: int): void` — đẩy số lượng phòng trống cập nhật lên các kênh OTA sau mỗi lần tạo, hủy hoặc hết hạn giữ chỗ.
    - `pullBookings(): List<Booking>` (và chuẩn hóa sự kiện Webhook qua `mapPayloadToBookingRequest()`).
  - *Adapter:* `BookingComOtaAdapter` (xử lý JSON/REST Webhook của Booking.com) và `AgodaOtaAdapter` (xử lý XML/OTA API của Agoda).
  - *Adaptee (Hệ thống ngoài):* API đám mây của Booking.com và Agoda.
- **Cơ chế chuyển đổi dữ liệu (đã minh chứng trong `demo-web/src/domain/OtaChannelAdapter.js`):**
  1. Chuẩn hóa tên kênh (`BOOKING.COM`, `AGODA`) về `SourceChannel` (`OTA_BOOKING_COM`, `OTA_AGODA`).
  2. Ánh xạ mã hạng phòng riêng trên OTA (`roomTypeCode` / `roomCode`, VD `'DLX'`, `'SUP'`) sang `roomTypeId` và `ratePlanId` nội bộ.
  3. Chuyển đổi cặp trường ngày đặc thù (`arrivalDate` / `departureDate` hoặc `checkInDate` / `checkOutDate`) thành đối tượng giá trị chuẩn `DateRange [a, b)`.
  4. Chuyển payload đơn đặt về cấu trúc đầu vào chuẩn để `BookingService.createBooking()` chạy **chung Transaction khóa `SELECT ... FOR UPDATE`**, bảo đảm đơn từ OTA không bao giờ gây bán trùng phòng.

#### Bộ Adapter 2: Tích hợp Cổng Thông báo lưu trú Công an (`IResidenceDeclarationGateway` $\leftarrow$ `PoliceResidencePortalAdapter`)
- **Thành phần mẫu GoF Adapter:**
  - *Client:* `StayAndCheckInComponent` (`StayService` & `ComplianceService`).
  - *Target Interface:* `IResidenceDeclarationGateway` với phương thức `submitDeclaration(stay: Stay, guests: List<Guest>): String` (hoặc `declareResidence()`, trả về mã xác nhận `ackCode`).
  - *Adapter:* `PoliceResidencePortalAdapter` (minh họa trong `demo-web/src/domain/PoliceResidenceAdapter.js`).
  - *Adaptee (Hệ thống ngoài):* Cổng thông báo lưu trú trực tuyến của cơ quan công an.
- **Cơ chế chuyển đổi dữ liệu & Xử lý lỗi tuân thủ `BR-10`:**
  1. Nhận đối tượng `Stay`, `Room` và danh sách `Guest` (họ tên, loại giấy tờ `CCCD`/`PASSPORT`, số giấy tờ, quốc tịch) kèm hạn khai báo `declarationDeadline` (`23:00` cùng ngày nếu khách đến `< 23:00`; `08:00` sáng hôm sau nếu khách đến $\ge 23:00$).
  2. Hàm `toPoliceXmlPayload()` biến đổi dữ liệu sang định dạng XML chuẩn (`<ResidenceDeclaration facilityCode="...">` chứa `<StayId>`, `<RoomNumber>`, `<CheckInTime>`, `<CheckOutDate>`, `<DeclarationDeadline>`, `<Guests>`).
  3. Gửi qua HTTPS và trả về mã tiếp nhận `ackCode` (VD: `CA-HCM-20261202-101`). Nếu Cổng Công an quá tải hoặc mất mạng (`Timeout`), Adapter trả về kết quả lỗi có kiểm soát để `StayService` lưu bản ghi `FAILED` vào bảng `residence_declarations` (hàng đợi thử lại tự động) mà **không làm kẹt thao tác nhận phòng tại quầy**.

*(Ngoài ra, giao dịch thanh toán trực tuyến sử dụng thêm bộ Adapter thứ ba `IPaymentGateway` $\leftarrow$ `VnPayGatewayAdapter` để cô lập chữ ký số `HMAC-SHA512` và IPN Callback của cổng VNPay/VietQR khỏi `BookingService` và `FolioService`).*

> [!IMPORTANT]
> **Hộp giải thích phản biện — Câu hỏi 6 (`INSTRUCTION.md` §5):** *Vì sao cần dùng mẫu thiết kế Adapter cho OTA và Hệ thống thông báo lưu trú của cơ quan công an?*
> - **Cô lập điểm biến động ngoài tầm kiểm soát (GRASP Protected Variations):** Cả kênh OTA (Booking.com dùng JSON, Agoda dùng XML, mỗi kênh đặt tên trường và mã hạng phòng khác nhau) lẫn Cổng thông báo lưu trú của cơ quan công an đều là hệ thống bên ngoài có chuẩn API/XML riêng và có thể thay đổi định dạng, chữ ký xác thực hoặc quy trình bất cứ lúc nào.
> - **Bảo vệ sự ổn định tuyệt đối của tầng Domain (`NFR-06`):** Nhờ mẫu **Adapter** kết hợp **Dependency Inversion**, các dịch vụ lõi (`BookingService`, `StayService`) chỉ phụ thuộc vào giao diện nội bộ ổn định (`IOtaChannelGateway`, `IResidenceDeclarationGateway`). Khi khách sạn kết nối thêm kênh OTA mới (như Traveloka) hoặc Bộ Công an nâng cấp chuẩn bản tin từ XML sang JSON v2, nhóm phát triển chỉ cần viết/cập nhật lớp Adapter ở Tầng Infrastructure mà **không sửa bất kỳ dòng mã nào (0 dòng)** ở tầng Domain. Đồng thời khi kiểm thử tự động, ta dễ dàng thay bằng Mock Adapter để giả lập tình huống trùng lịch OTA hoặc Timeout Cổng Công an mà không cần gọi mạng thật.

---

## 6.4. Sơ đồ Cộng tác (Communication Diagrams)

Nếu Sơ đồ Tuần tự (Sequence Diagram ở Chương 4) nhấn mạnh trình tự thời gian theo trục dọc, thì **Sơ đồ Cộng tác (Communication Diagram)** trong Chương 6 nhấn mạnh **cấu trúc liên kết tĩnh (Links) giữa các đối tượng** tham gia ca sử dụng và **đánh số thứ tự thông điệp phân cấp** (`1`, `1.1`, `1.1.1`, ...). Hai sơ đồ cộng tác dưới đây giữ nhất quán 100% về tên lớp, đối tượng và phương thức với `SD-01`, `SD-02` và Sơ đồ Lớp Chương 5.

### 6.4.1. `CD-01` — Đặt phòng trực tuyến có đặt cọc (Đặng Phú Thành)

![CD-01: Sơ đồ Cộng tác — Đặt phòng trực tuyến có đặt cọc](../uml/ch6_collab_booking.png)

**Các đối tượng tham gia:** `Khách` (Actor), `:DatPhongUI` (`<<boundary>>`), `:BookingController` (`<<control>>`), `dr:DateRange` (`<<ValueObject>>`), `rt:RoomType` (`<<entity>>`), `promo:PromotionCode` (`<<entity>>`), `bk:Booking` (`<<entity>>`), `pay:Payment` (`<<entity>>`), `Cổng thanh toán` (`<<External>>`).

**Giải thích trình tự đánh số phân cấp trên `CD-01`:**

| Nhóm bước | Số hiệu phân cấp | Nguồn $\rightarrow$ Đích | Thông điệp & Ngữ nghĩa nghiệp vụ |
| :--- | :--- | :--- | :--- |
| **Giai đoạn 1: Tìm phòng trống & Tính giá (`<<include>>` Kiểm tra phòng trống)** | `1` | `Khách` $\rightarrow$ `:DatPhongUI` | `chonNgayVaHangPhong(startDate, endDate, roomTypeId, roomQuantity)` |
| | `1.1` | `:DatPhongUI` $\rightarrow$ `:BookingController` | `timPhongTrong(startDate, endDate, roomTypeId, roomQuantity)` |
| | `1.1.1` | `:BookingController` $\rightarrow$ `dr:DateRange` | `<<create>> DateRange(startDate, endDate)` — Kiểm tra $a < b$ (`BR-01`). |
| | `1.2` | `:BookingController` $\rightarrow$ `rt:RoomType` | `getAvailableCount(dr)` — Truy vấn số phòng trống theo hạng phòng. |
| | `1.2.1` | `rt:RoomType` $\rightarrow$ `dr:DateRange` | `overlaps(bookingPeriod)` — Áp dụng điều kiện $a_1 < b_2 \land a_2 < b_1$. |
| | `1.3` | `:BookingController` $\rightarrow$ `rt:RoomType` | `calculatePrice(dr, ratePlan)` — Tính tiền phòng từng đêm theo mùa/cuối tuần (`BR-08`). |
| | `1.3.1` | `rt:RoomType` $\rightarrow$ `dr:DateRange` | `getNights()` — Lấy số đêm $b - a$. |
| | `1.4` $\rightarrow$ `1.5` | `:BookingController` $\rightarrow$ `:DatPhongUI` $\rightarrow$ `Khách` | Trả về `hienThiGiaVaDatCoc(baseTotal, depositAmount)` (hoặc `baoHetPhong`). |
| **Giai đoạn 2: Áp mã KM (`<<extend>>`), Khóa dòng & Tạm giữ chỗ 15p** | `2` $\rightarrow$ `2.1` | `Khách` $\rightarrow$ `:DatPhongUI` $\rightarrow$ `:BookingController` | `nhapThongTinVaXacNhan` $\rightarrow$ `taoDatPhong(guestInfo, ratePlan, promoCode?)` |
| | `2.2` | `:BookingController` $\rightarrow$ `promo:PromotionCode` | `[co promoCode] isValid(dr, baseTotal)` — Kiểm tra hạn & giá trị tối thiểu (`BR-09`). |
| | `2.2.1` | `:BookingController` $\rightarrow$ `promo:PromotionCode` | `[valid == true] applyDiscount(baseTotal)` — Tính số tiền được giảm. |
| | `2.3` | `:BookingController` $\rightarrow$ `rt:RoomType` | `getAvailableCount(dr) [FOR UPDATE]` — Khóa bi quan dòng `room_types` chống bán trùng (`NFR-01`). |
| | `2.4` | `:BookingController` $\rightarrow$ `bk:Booking` | `<<create>> Booking(rt, dr, roomQuantity, depositAmount, TAM_GIU, holdExpiresAt)` — Giữ chỗ 15 phút (`BR-03`). |
| | `2.5` $\rightarrow$ `2.6` | `:BookingController` $\rightarrow$ `:DatPhongUI` $\rightarrow$ `Khách` | `chuyenDenThanhToan(bookingCode, depositAmount)` $\rightarrow$ `hienThiManHinhThanhToan`. |
| **Giai đoạn 3: Thanh toán đặt cọc & Chốt trạng thái** | `3` $\rightarrow$ `3.1` | `Khách` $\rightarrow$ `:DatPhongUI` $\rightarrow$ `:BookingController` | `chonPhuongThucVaThanhToan` $\rightarrow$ `thanhToanDatCoc(bookingCode, paymentType, paymentInfo)` |
| | `3.2` | `:BookingController` $\rightarrow$ `pay:Payment` | `<<create>> Payment(bk, depositAmount, paymentType)` (đa hình Thẻ / Chuyển khoản). |
| | `3.3` | `:BookingController` $\rightarrow$ `pay:Payment` | `processPayment()` |
| | `3.3.1` $\rightarrow$ `3.3.2` | `pay:Payment` $\leftrightarrow$ `Cổng thanh toán` | `guiYeuCauThanhToan(transactionRef, depositAmount)` và nhận `ketQuaThanhToan(success, transactionRef)`. |
| | `3.4` / `3.4'` | `:BookingController` $\rightarrow$ `bk:Booking` | Nếu `success == true`: gọi `confirmDeposit()` (`TAM_GIU` $\rightarrow$ `DA_XAC_NHAN`); nếu thất bại: gọi `cancel(currentDate)` giải phóng quỹ. |
| | `3.5` $\rightarrow$ `3.6` | `:BookingController` $\rightarrow$ `:DatPhongUI` $\rightarrow$ `Khách` | `xacNhanDatPhong(bookingCode)` / `thongBaoThatBai`. |

---

### 6.4.2. `CD-02` — Nhận phòng, Gán phòng cụ thể & Gửi thông báo lưu trú (Nguyễn Trí Cường)

![CD-02: Sơ đồ Cộng tác — Nhận phòng, Gán phòng cụ thể & Gửi thông báo lưu trú](../uml/ch6_collab_checkin.png)

**Các đối tượng tham gia:** `Lễ tân` (Actor), `:CheckInUI` (`<<boundary>>`), `:StayController` (`<<control>>`), `bk:Booking` (`<<entity>>`), `r:Room` (`<<entity>>`), `g:Guest` (`<<entity>>`), `st:Stay` (`<<entity>>`), `f:Folio` (`<<entity>>`), `adapter:IResidenceDeclarationGateway` (`<<Adapter>>`), `Cổng Công an` (`<<External>>`).

**Giải thích trình tự đánh số phân cấp trên `CD-02`:**

| Nhóm bước | Số hiệu phân cấp | Nguồn $\rightarrow$ Đích | Thông điệp & Ngữ nghĩa nghiệp vụ |
| :--- | :--- | :--- | :--- |
| **Giai đoạn 1: Tra cứu Booking & Hiển thị Sơ đồ phòng** | `1` $\rightarrow$ `1.1` | `Lễ tân` $\rightarrow$ `:CheckInUI` $\rightarrow$ `:StayController` | `nhapMaDatPhong(bookingCode)` $\rightarrow$ `getBookingForCheckIn(bookingCode)` |
| | `1.1.1` | `:StayController` $\rightarrow$ `bk:Booking` | `findBooking(bookingCode)` — Lấy đơn `DA_XAC_NHAN` và hạng phòng đã giữ. |
| | `1.2` $\rightarrow$ `1.3` | `:StayController` $\rightarrow$ `:CheckInUI` $\rightarrow$ `Lễ tân` | `hienThiBookingVaSoDoPhong(bk)` — Gợi ý danh sách phòng vật lý `TRONG_SACH`. |
| **Giai đoạn 2: Kiểm tra phòng, Xác thực khách, Tạo `Stay` & `Folio`** | `2` $\rightarrow$ `2.1` | `Lễ tân` $\rightarrow$ `:CheckInUI` $\rightarrow$ `:StayController` | `chonPhongVaNhapGiayTo` $\rightarrow$ `checkIn(bk, r, guests, checkInTime)` |
| | `2.1.1` | `:StayController` $\rightarrow$ `r:Room` | `isAvailable(range)` — Xác nhận `status == TRONG_SACH` và không trùng `Stay` (`BR-11`). |
| | `2.2` | `:StayController` $\rightarrow$ `g:Guest` | `*[for each g in guests] validateIdentityForPolice()` — Kiểm tra đủ CCCD/Passport, quốc tịch. |
| | `2.3` | `:StayController` $\rightarrow$ `bk:Booking` | `st = checkIn()` — Chuyển `Booking` sang `DA_NHAN_PHONG` (`SMD-02`). |
| | `2.3.1` | `bk:Booking` $\rightarrow$ `st:Stay` | `<<create>> Stay(bk, checkInTime)` — Khởi tạo lượt lưu trú thực tế. |
| | `2.3.2` | `:StayController` $\rightarrow$ `r:Room` | `changeStatus(CO_KHACH)` — Đổi trạng thái phòng vật lý sang `Có khách` (`SMD-01`). |
| | `2.3.3` | `:StayController` $\rightarrow$ `st:Stay` | `assignRoom(r)` — Gán phòng vật lý cụ thể (bảo vệ bởi GiST Exclusion `NFR-01`). |
| | `2.4` | `:StayController` $\rightarrow$ `f:Folio` | `<<create>> Folio(st)` — Mở hồ sơ công nợ gắn 1–1 với `Stay`. |
| | `2.4.1` $\rightarrow$ `2.4.3` | `f:Folio` $\rightarrow$ `f:Folio` *(tự gọi)* | `deductDeposit(bk.depositAmount)`, `[checkInTime < 14:00] addCharge(earlyCheckInFee)` (`BR-06`), `recalculateTotal()`. |
| **Giai đoạn 3: Gửi Thông báo lưu trú qua Adapter Công an (`BR-10`)** | `2.5.1` | `:StayController` $\rightarrow$ `st:Stay` | `setDeclarationDeadline(deadline)` — Tính hạn `23:00` cùng ngày hoặc `08:00` sáng hôm sau. |
| | `2.5.2` | `:StayController` $\rightarrow$ `adapter` | `declareResidence(st, guests)` — Gọi cổng giao tiếp `IResidenceDeclarationGateway`. |
| | `2.5.2.1` $\rightarrow$ `2.5.2.2` | `adapter` $\leftrightarrow$ `Cổng Công an` | `guiThongBaoLuuTru(st, guests)` và nhận `maXacNhanTiepNhan(ackCode)` hoặc `Timeout`. |
| | `2.5.3` / `2.5.4` | `:StayController` $\rightarrow$ `st:Stay` / Hàng đợi | Cập nhật `setResidenceDeclared(declared, ackCode)`; nếu lỗi mạng (`2.5.4`) thì `luuHangDoiThuLai(st, guests, deadline)`. |
| | `2.6` $\rightarrow$ `2.7` | `:StayController` $\rightarrow$ `:CheckInUI` $\rightarrow$ `Lễ tân` | `checkInThanhCong` $\rightarrow$ `xacNhanCheckIn(st, f, residenceDeclared)`. |

---

## 6.5. Thiết kế Giao diện (8 Màn hình) & Đánh giá 10 Usability Heuristics (NN/g)

Toàn bộ 8 màn hình giao diện của hệ thống đã được thiết kế và hiện thực hóa thành **bản Web Demo chạy trực tiếp (`demo-web/`)**, tổ chức theo bố cục đồng nhất gồm:
- **Thanh điều hướng bên trái (Sidebar):** Chuyển nhanh 8 màn hình nghiệp vụ (`#screen-1` .. `#screen-8`) kèm bảng thống kê trực tiếp trạng thái 20 phòng (`SMD-01`).
- **Thanh công cụ trên cùng (Topbar):** Hiển thị vị trí màn hình (`Màn hình 01/08`..`08/08`), **Đồng hồ mô phỏng thời gian kiểm thử** (chọn nhanh mốc `05:30`, `07:30`, `10:30`, `13:30`, `16:00`, `18:15`, `23:20` hoặc `+16p` để kiểm chứng trực tiếp các quy tắc thời gian `BR-03`, `BR-05`, `BR-06`, `BR-07`, `BR-10`), chỉ báo trạng thái lưu trữ `LocalStorage • 20P/7Đ` và nút **`Reset Dữ liệu Mẫu`**.

### 6.5.1. Cơ chế Phản hồi lỗi Kép chuẩn hóa (Inline Validation + Error Banner)

Theo chuẩn thiết kế trong `demo-web/src/ui/UiUtils.js`, mọi biểu mẫu trên cả 8 màn hình đều áp dụng **phản hồi lỗi kép không làm mất dữ liệu nhập (Non-destructive Dual Error Feedback)**:
1. **Inline Field Validation (`setFieldError()`):** Gắn lớp `.is-invalid` (viền đỏ + `aria-invalid="true"`) trực tiếp lên ô nhập liệu sai và hiển thị thông báo cụ thể trong thẻ `.field-error[data-field-error="..."]` ngay bên dưới trường đó.
2. **Error Banner nghiệp vụ (`renderErrorBanner()` & `applyDomainError()`):** Hiển thị hộp cảnh báo `.error-banner` (`role="alert"`) ở đầu khối biểu mẫu/modal kèm mã lỗi (`code`), tiêu đề quy tắc và hướng dẫn khắc phục, **giữ nguyên 100% giá trị người dùng đã nhập** để chỉnh sửa ngay không cần nhập lại.
3. **Thông báo nổi Toast (`showToast()`):** Xác nhận hoàn tất giao dịch ở góc phải dưới màn hình.

---

### 6.5.2. Đặc tả chi tiết 8 Màn hình Giao diện

#### Màn hình 1: Tìm & Đặt phòng Trực tuyến (Phụ trách: Đặng Phú Thành — `UC-01`)
- **Tác nhân sử dụng:** `Khách` (`Khách lẻ`, `Khách đoàn`), `Lễ tân` (đặt hộ qua điện thoại), hỗ trợ nút mô phỏng nhận đơn từ `Kênh OTA`.
- **Ảnh giao diện thực tế (`demo-web/`):**

![Màn hình 01: Tìm & Đặt phòng Trực tuyến](../ui-mockups/man_hinh_1.png)

- **Luồng tương tác & Thành phần giao diện:**
  - Thanh tìm kiếm trên cùng cho phép chọn `Ngày nhận phòng (a)`, `Ngày trả phòng (b)` (khoảng nửa mở `[a, b)`), `Số lượng phòng`, `Số lượng khách` và bấm **`Tìm phòng trống`**.
  - Cột trái liệt kê từng `RoomType` (`Standard STD`, `Superior SUP`, `Deluxe DLX`, `Family Suite FAM`) kèm badge số phòng còn trống theo thời gian thực, thông số sức chứa/diện tích/tiện nghi và **bảng phân rã giá từng đêm (`BR-08`)** thể hiện rõ hệ số mùa (VD: `Mùa thấp điểm Thu - Đông ×0.85`) và hệ số cuối tuần (`Cuối tuần ×1.20`).
  - Cột phải (`Thông tin Đặt phòng & Đặt cọc`) cho phép chọn `RatePlan` (linh hoạt cọc 30% hoặc không hoàn hủy cọc 100%), nhập thông tin khách, nhập `Mã khuyến mãi` (`<<extend>> BR-09`, bấm **`Áp dụng mã KM`** như `WELCOME10`, `VIP20`, `GIAM200K`), chọn phương thức thanh toán (`Thẻ` / `Chuyển khoản`) và hoàn tất đặt cọc (`TAM_GIU` $\rightarrow$ `DA_XAC_NHAN`).
  - Nút **`Mô phỏng Đặt từ OTA (Agoda/Booking.com)`** mở modal mô phỏng gửi payload OTA qua `OtaChannelAdapter` và kiểm tra kịch bản tranh chấp cùng lúc với Website/Quầy (`NFR-01`).
- **Phản hồi lỗi (Inline Validation + Error Banner):** Khi chọn `checkOutDate <= checkInDate` (`BR-01`), nhập thiếu họ tên/SĐT, nhập mã KM hết hạn/không đạt mức tối thiểu (`EXPIRED2025`, `SOLDOUT50`) hoặc đặt vượt số phòng còn trống do OTA/khách khác vừa giữ chỗ cuối (`NFR-01`), hệ thống hiển thị Error Banner kèm tô đỏ từng trường lỗi (`checkOutDate`, `promoCode`, `roomQuantity`, `guestInfo.phone`) và giữ nguyên toàn bộ thông tin form.

---

#### Màn hình 2: Quản lý Đặt phòng — Sửa / Hủy / No-show (Phụ trách: Đặng Phú Thành — `UC-02`)
- **Tác nhân sử dụng:** `Lễ tân`, `Quản lý`, `Khách` (tra cứu/yêu cầu sửa hoặc hủy).
- **Ảnh giao diện thực tế (`demo-web/`):**

![Màn hình 02: Quản lý Đặt phòng (Sửa/Hủy/No-show)](../ui-mockups/man_hinh_2.png)

- **Luồng tương tác & Thành phần giao diện:**
  - Hàng thẻ KPI tổng hợp: `Tổng đơn đặt phòng`, `Đang tạm giữ (15 phút)`, `Đã xác nhận (Chờ Check-in)` và `Đã hủy / Không đến`.
  - Thanh **Bộ lọc & Tìm kiếm Booking** lọc theo 7 nhóm trạng thái (`SMD-02`: `Tất cả`, `Tạm giữ (15p)`, `Đã xác nhận`, `Đã nhận phòng`, `Đã trả phòng`, `Đã hủy`, `Không đến`), theo kênh (`Website`, `OTA`, `Quầy`) và tìm kiếm nhanh theo mã đơn/tên khách/SĐT.
  - Bảng danh sách đơn hiển thị đầy đủ mã booking & badge kênh nguồn (`OTA Agoda`, `Website trực tiếp`, `Quầy lễ tân`), hạng phòng & `RatePlan`, `DateRange` số đêm, tổng tiền, tiền cọc, trạng thái, hạn giữ `18:00` và bộ nút hành động: *Xác nhận cọc*, *Sửa lịch* (tính lại quỹ phòng có loại trừ chính đơn đang sửa), *Hủy đơn* (mở modal xem trước bậc phí hủy `BR-04`: $\ge 7$ ngày miễn phí, $3\text{–}6$ ngày phạt 50% cọc, $<3$ ngày mất 100% cọc).
  - Nút **`Quét quá hạn 15p & No-show (18:00)`** thực thi quét hàng loạt chuyển đơn `TAM_GIU` quá 15 phút sang `DA_HUY` (`BR-03`) và đơn `DA_XAC_NHAN` quá `18:00` ngày đến sang `KHONG_DEN` (`BR-05`).
- **Phản hồi lỗi (Inline Validation + Error Banner):** Trong modal Sửa lịch hoặc Hủy đơn, nếu ngày mới không hợp lệ (`checkOutDate <= checkInDate`) hoặc hết quỹ phòng trống sau khi loại trừ đơn hiện tại, Error Banner xuất hiện ngay trong modal và đánh dấu đỏ trực tiếp trên `checkInDate`, `checkOutDate`, `roomTypeId`, `roomQuantity`.

---

#### Màn hình 3 *(Trọng tâm Đề tài 8)*: Sơ đồ Phòng theo Ngày cho Lễ tân — Room Rack (Phụ trách: Nguyễn Trí Cường — `UC-03`, `UC-04`)
- **Tác nhân sử dụng:** `Lễ tân` (màn hình làm việc trung tâm tại quầy), `Quản lý`.
- **Ảnh giao diện thực tế (`demo-web/`):**

![Màn hình 03 (Trọng tâm): Sơ đồ Phòng theo Ngày cho Lễ tân (Room Rack)](../ui-mockups/man_hinh_3.png)

- **Kiến trúc giao diện & Luồng tương tác chuyên sâu:**
  1. **4 thẻ KPI thời gian thực:** `Đang có khách (CO_KHACH)` (tỷ lệ lấp đầy tức thời `/ 20 phòng`), `Sẵn sàng đón khách (TRONG_SACH)`, `Đơn chờ Check-in (BR-02)` (hiển thị cả đơn `Tạm giữ 15p` chưa gán phòng) và `Khai báo lưu trú CA (BR-10)` (tô đỏ ngay khi có lượt lưu trú quá hạn `23:00` hoặc `08:00`).
  2. **Thanh điều khiển lịch lưới (Room Rack Toolbar):** Cho phép dịch chuyển trục ngày (`< 7N`, ô chọn ngày, `7N >`, `Hôm nay`), chọn khung hiển thị **`7 ngày` / `10 ngày` (mặc định) / `14 ngày`**, lọc theo `Hạng phòng`, `Trạng thái buồng` (`5 trạng thái SMD-01`) và tìm kiếm nhanh theo số phòng / tên khách / mã đơn.
  3. **Dải đơn chờ xếp phòng (`BR-02`):** Hiển thị các đơn `DA_XAC_NHAN` chưa gán phòng vật lý (VD: `BK-202612-005` hạng `Deluxe`, `BK-202612-006` hạng `Superior ×2`) ngay phía trên lưới để lễ tân bấm chọn Check-in chỉ với 1 lần nhấp.
  4. **Ma trận Lịch 20 phòng phân tầng 1–4 (Tape Chart Calendar):**
     - Hàng phòng nhóm theo 4 tầng/hạng phòng (`Tầng 1 — Standard 101–106`, `Tầng 2 — Superior 201–206`, `Tầng 3 — Deluxe 301–305`, `Tầng 4 — Family Suite 401–403`), thanh tiêu đề từng nhóm hiển thị số phòng còn bán hôm nay và thống kê nhanh theo trạng thái.
     - Trục cột ngày đánh dấu nổi bật cột **`Hôm nay`** và cột **`CT ×1.2` (Cuối tuần Thứ Sáu / Thứ Bảy)** kèm tỷ lệ phòng có khách mỗi ngày (`3/20 ở`, `4/20 ở`...).
     - **5 mã màu chuẩn `SMD-01`:** `Trống sạch` (`#10B981` xanh ngọc), `Có khách` (`#3B82F6` xanh dương), `Trống bẩn` (`#F59E0B` cam), `Đang dọn` (`#8B5CF6` tím), `Bảo trì` (`#EF4444` đỏ).
     - **Biểu diễn khoảng nửa mở `[a, b)` trên thanh lưu trú:** Nhờ khoảng nửa mở, lượt khách trả phòng ngày $d$ và lượt khách mới nhận phòng cùng ngày $d$ nằm kế tiếp gọn gàng tại ranh giới cột $d$ trên cùng hàng phòng mà **không chồng đè**. Khi bấm vào một thanh lưu trú hoặc ô trống, hệ thống mở **Popup thao tác nhanh** chuyển thẳng sang Nhận phòng, Đổi phòng (`UC-04`), Ghi dịch vụ (`UC-05`), Trả phòng (`UC-06`) hoặc cập nhật Buồng phòng (`UC-07`) — bảo đảm mục tiêu `NFR-05` ($\le 5$ bước nhấp chuột).
- **Phản hồi lỗi (Inline Validation + Error Banner):** Khi nhập ngày bắt đầu lưới không hợp lệ trên toolbar hoặc thao tác Đổi phòng trực tiếp trong modal chọn sai phòng / bỏ trống lý do đổi phòng, hệ thống hiển thị `#s3-toolbar-error-banner` (hoặc banner trong modal) và tô đỏ trực tiếp trường `startDate`, `newRoomId`, `reason`.

---

#### Màn hình 4: Nhận phòng (Check-in), Đổi phòng & Thông báo Lưu trú (Phụ trách: Nguyễn Trí Cường — `UC-03`, `UC-04`)
- **Tác nhân sử dụng:** `Lễ tân`, tương tác ngoài qua `IResidenceDeclarationGateway` tới `Hệ thống thông báo lưu trú của cơ quan công an`.
- **Ảnh giao diện thực tế (`demo-web/`):**

![Màn hình 04: Nhận phòng, Đổi phòng & Lưu trú](../ui-mockups/man_hinh_4.png)

- **Luồng tương tác & Thành phần giao diện:**
  - Tổ chức thành **2 tab nghiệp vụ**: **`1. Nhận phòng (Check-in)`** (hiển thị badge số đơn chờ) và **`2. Đổi phòng & Khai báo Lưu trú (BR-10)`** (hiển thị badge số lượt chưa khai báo).
  - **Tab Nhận phòng:**
    - Cột trái chọn `Đơn đặt phòng Đã xác nhận`, xem tóm tắt hạng phòng, khoảng ngày `[a, b)`, tiền cọc đã đóng và **lưới chọn phòng vật lý trực quan** cùng hạng (VD: `P.302`, `P.303`, `P.304` `Trống sạch` cho phép chọn; `P.301` `Có khách` và `P.305` `Bảo trì` bị khóa mặc định theo `BR-11`, có tùy chọn test lỗi `BR-11` để trình diễn kiểm thử). Hỗ trợ mở rộng chọn phòng khác hạng nếu cần nâng hạng.
    - Cột phải nhập/đối chiếu **Hồ sơ Khách lưu trú** (`Họ và tên`, `Loại giấy tờ CCCD/Passport/CMND`, `Số CCCD/Passport`, `Quốc tịch`, `SĐT`) và tự động xem trước **Phụ thu Early Check-in (`BR-06`)** + **Hạn khai báo Công an dự kiến (`BR-10`)** theo đồng hồ hệ thống.
  - **Tab Đổi phòng & Khai báo Lưu trú:** Cho phép chọn lượt lưu trú đang ở, chọn phòng mới `TRONG_SACH`, nhập lý do đổi phòng (chuyển phòng cũ sang `TRONG_BAN` và ghi chênh lệch giá nếu khác hạng) và bấm **`Gửi thông báo lưu trú Cổng Công an`** qua `PoliceResidencePortalAdapter` (có nút giả lập lỗi Timeout để chứng minh cơ chế lưu hàng đợi thử lại mà không làm gián đoạn quầy).
- **Phản hồi lỗi (Inline Validation + Error Banner):** Bắt chặt các lỗi thiếu giấy tờ CCCD/Passport (`validateIdentityForPolice`), chọn phòng không ở trạng thái `TRONG_SACH` (`BR-11`), hoặc bỏ trống lý do đổi phòng; hiển thị Error Banner kèm tô đỏ trực tiếp từng trường `bookingId`, `roomId`, `fullName`, `idNumber`, `nationality`.

---

#### Màn hình 5: Ghi Dịch vụ Phát sinh vào Folio (Phụ trách: Võ Huỳnh Thanh Tâm — `UC-05`)
- **Tác nhân sử dụng:** `Lễ tân`, `Nhân viên buồng phòng` (báo tiêu thụ Minibar/Giặt là).
- **Ảnh giao diện thực tế (`demo-web/`):**

![Màn hình 05: Ghi Dịch vụ Phát sinh (Folio)](../ui-mockups/man_hinh_5.png)

- **Luồng tương tác & Thành phần giao diện:**
  - Hàng 4 thẻ KPI của lượt lưu trú đang chọn: `Phòng / Lượt lưu trú đang chọn`, `Tiền phòng dự kiến`, `Dịch vụ & Phụ thu đã ghi` và `Số dư còn lại (balanceDue)`.
  - Cột trái: Biểu mẫu `Ghi nhận Dịch vụ Phát sinh (UC-05)` chọn phòng/lượt lưu trú (`Stay`), chọn dịch vụ từ danh mục **13 dịch vụ chuẩn** (`[MB-01] Nước suối tinh khiết 500ml — 20.000 VNĐ/Chai`...), nhập `Số lượng` (tự động tính `Thành tiền tạm tính`), ghi chú phục vụ và bấm **`Thêm vào Folio`**. Phía dưới là **Danh mục 13 Dịch vụ Phụ trợ** lọc nhanh theo 4 nhóm (`Tất cả (13)`, `Minibar (4)`, `Giặt là (3)`, `Nhà hàng (3)`, `Spa / Khác (3)`) để bấm điền nhanh vào form.
  - Cột phải: **Bảng kê `Folio`** (`FL-001`, trạng thái `OPEN — Đang mở`) liệt kê từng `FolioCharge` với đơn giá đã đóng băng tại thời điểm ghi và bảng tổng hợp cân bằng tài chính (`totalRoomCharge`, `totalServiceCharge`, `- depositDeducted`, `- discountAmount`, `balanceDue`). Nút lối tắt góc trên cho phép chuyển ngay sang `Sơ đồ Phòng` hoặc `Trả phòng & Thanh toán →`.
- **Phản hồi lỗi (Inline Validation + Error Banner):** Nếu cố ghi dịch vụ vào `Stay` đã Check-out (`ERR_STAY_CHECKED_OUT`), chưa chọn dịch vụ hợp lệ (`ERR_SERVICE_INVALID`) hoặc nhập số lượng $\le 0$ / không phải số nguyên (`ERR_INVALID_QUANTITY`), hệ thống chặn ghi, giữ nguyên lựa chọn và hiển thị Error Banner + lỗi inline dưới các trường `stayId`, `serviceId`, `quantity`.

---

#### Màn hình 6: Trả phòng (Check-out), Thanh toán & Xuất Hóa đơn (Phụ trách: Võ Huỳnh Thanh Tâm — `UC-06`)
- **Tác nhân sử dụng:** `Lễ tân`, `Kế toán`, tương tác ngoài với `Cổng thanh toán` (khi thanh toán Thẻ/Chuyển khoản).
- **Ảnh giao diện thực tế (`demo-web/`):**

![Màn hình 06: Trả phòng, Thanh toán & Hóa đơn](../ui-mockups/man_hinh_6.png)

- **Luồng tương tác & Thành phần giao diện:**
  - 4 thẻ KPI: `Lượt lưu trú đang ở (Stay)`, `Giờ kiểm thử Check-out (BR-07)` (hiển thị badge mức phụ thu theo thời gian thực, VD `Trả muộn 30% (12:01–15:00)`), `Số dư cần tất toán (balanceDue)` và `Hóa đơn VAT đã xuất`.
  - Khối **1. Chọn lượt lưu trú (`Stay`) cần Trả phòng:** Hiển thị thẻ trực quan cho các phòng đang ở kèm thanh **Thử nhanh khung giờ trả phòng (`BR-07`)** (`11:30 Đúng giờ 0%`, `13:30 Muộn 30%`, `16:00 Muộn 50%`, `19:00 Muộn 100%`) giúp kiểm chứng nhanh công thức phụ thu.
  - Khối **2. Bảng kê đối soát công nợ `Folio`:** Tách bạch **A. Chi tiết tiền phòng từng đêm theo Mùa & Cuối tuần (`BR-08`)**, **B. Dịch vụ phát sinh & Phụ thu Early/Late (`FolioCharge`)**, khấu trừ tiền cọc và khuyến mãi để ra chính xác `balanceDue`.
  - Khối **3. Thanh toán & Xuất Hóa đơn (`BR-12`):** Triển khai **Tổng quát hóa Use Case Thanh toán** với 3 lựa chọn rõ ràng (`Thanh toán thẻ` — chọn hãng thẻ/4 số cuối/AuthCode; `Chuyển khoản` — chọn ngân hàng/mã VietQR đối soát; `Tiền mặt` — nhập `Tiền khách đưa` tự động tính tiền thối lại), tùy chọn giả lập lỗi cổng thanh toán (chứng minh khi thanh toán thất bại, `Folio` không đóng và phòng vẫn giữ nguyên `CO_KHACH` theo `BR-12`). Khi thanh toán thành công đưa `balanceDue == 0`, hệ thống phát hành Hóa đơn VAT (`Invoice`) cho phép xem/in và tự động chuyển phòng sang `TRONG_BAN` (`BR-11`).
- **Phản hồi lỗi (Inline Validation + Error Banner):** Kiểm tra chặt định dạng `4 số cuối thẻ` (`INVALID_CARD_LAST4`), `Tiền khách đưa < balanceDue` (`cashReceived`) và lỗi kết nối cổng thanh toán; hiển thị Error Banner `#s6-error-banner` cùng lỗi inline dưới `cardLast4` / `cashReceived` mà không làm mất dữ liệu đang nhập.

---

#### Màn hình 7: Quản lý Buồng phòng (Housekeeping) & Hồ sơ Khách (Phụ trách: Nguyễn Hoài Quân — `UC-07`, `UC-08`)
- **Tác nhân sử dụng:** `Nhân viên buồng phòng` (Tab 1), `Lễ tân` & `Quản lý` (Tab 2).
- **Ảnh giao diện thực tế (`demo-web/`):**

![Màn hình 07: Buồng phòng & Hồ sơ Khách](../ui-mockups/man_hinh_7.png)

- **Luồng tương tác & Thành phần giao diện:**
  - Tổ chức thành **2 tab**: **`1. Buồng phòng (Housekeeping Board)`** và **`2. Hồ sơ Khách lưu trú (Guest)`**.
  - **Tab Buồng phòng:** 5 thẻ lọc trạng thái tương ứng 5 màu chuẩn `SMD-01` (`Trống sạch`, `Có khách`, `Trống bẩn`, `Đang dọn`, `Bảo trì`). Bảng 20 phòng (`101–403`) cho phép nhân viên buồng phòng thao tác đúng chuyển trạng thái hợp lệ: `Trống bẩn` $\rightarrow$ **`Bắt đầu dọn`** (`DANG_DON`) $\rightarrow$ **`Hoàn tất dọn`** (`TRONG_SACH`), hoặc **`Báo Bảo trì`** kèm modal nhập lý do. Đặc biệt, đối với phòng `Có khách` (`CO_KHACH`), hệ thống **chặn chuyển trực tiếp sang `BAO_TRI`** (`BR-11`) và cung cấp nút chuyển hướng **`Đổi phòng (UC-04)`**. Phía dưới là bảng **Nhật ký buồng phòng (`housekeeping_logs`)**.
  - **Tab Hồ sơ Khách lưu trú:** Tìm kiếm khách theo tên/CCCD/Passport/SĐT, thêm mới hoặc cập nhật thông tin định danh khách (`CCCD`, `PASSPORT`, quốc tịch, loại khách `Khách lẻ` / `Khách đoàn`) và xem toàn bộ **Lịch sử các lần đặt phòng & lưu trú** của khách đó.
- **Phản hồi lỗi (Inline Validation + Error Banner):** Khi báo bảo trì mà để trống lý do (`reason`), hoặc nhập trùng/sai định dạng số CCCD/Passport, SĐT, Email ở form Hồ sơ Khách, Error Banner và lỗi inline (`.field-error`) xuất hiện đồng thời ngay trên `fullName`, `idNumber`, `nationality`, `phone`, `email`, `reason`.

---

#### Màn hình 8: Cấu hình Giá theo Mùa & Báo cáo Công suất (Phụ trách: Lê Anh Kiệt — `UC-09`, `UC-10`)
- **Tác nhân sử dụng:** `Quản lý`, `Kế toán`.
- **Ảnh giao diện thực tế (`demo-web/`):**

![Màn hình 08: Giá theo Mùa & Báo cáo Công suất](../ui-mockups/man_hinh_8.png)

- **Luồng tương tác & Thành phần giao diện:**
  - **Khu vực 1 — Báo cáo Công suất Phòng & Doanh thu (`ReportService — UC-10`):** Bộ lọc theo khoảng nửa mở `[startDate, endDate)` và hạng phòng. Hiển thị 4 thẻ KPI (`Tỷ lệ lấp đầy Occupancy Rate %`, `Tổng doanh thu phòng`, `Tổng doanh thu dịch vụ`, `Tỷ lệ Hủy & No-show`), bảng **Công suất & Doanh thu theo từng Hạng phòng** (kèm thanh tiến độ trực quan), bảng **Doanh thu theo Phương thức Thanh toán** (`Thẻ`, `Chuyển khoản`, `Tiền mặt`) và **Doanh thu Dịch vụ theo Danh mục**.
  - **Khu vực 2 — Cấu hình Giá theo Mùa (`Season`), `RatePlan` & Công cụ Kiểm thử `DateRange.overlaps()` (`UC-09`):** Hiển thị danh sách các mùa giá hiện hành (Thấp điểm `0.85`, Bình thường `1.00`, Cao điểm `1.30`), biểu mẫu thêm/sửa `Season` kiểm tra chống chồng lấn `DateRange`, bảng chỉnh `RatePlan` (hệ số cuối tuần `×1.20`, tỷ lệ cọc) và **Bộ kiểm thử trực quan `DateRange.overlaps()`** cho phép nhập hai khoảng $[a_1, b_1)$ và $[a_2, b_2)$ để xem kết quả đánh giá từng vế $(a_1 < b_2) \land (a_2 < b_1)$.
- **Phản hồi lỗi (Inline Validation + Error Banner):** Khi lọc báo cáo với `endDate <= startDate`, thêm `Season` có khoảng ngày chồng lấn với mùa hiện có hoặc hệ số $\le 0$, Error Banner hiển thị mã `INVALID_DATE_RANGE` / `INVALID_SEASON_RANGE` / `SEASON_OVERLAP` cùng viền đỏ trên các ô ngày và hệ số tương ứng.

---

### 6.5.3. Bảng Tự đánh giá 10 Usability Heuristics của Nielsen Norman Group (NN/g)

Nhóm tiến hành rà soát thực tế toàn bộ 8 màn hình của ứng dụng **`demo-web/`** dựa trên **10 tiêu chí Khả dụng của Nielsen Norman Group (NN/g)** (thang điểm tự đánh giá từ `1` đến `5`):

| STT | Tiêu chí Usability Heuristic (NN/g) | Dẫn chứng thực tế đã cài đặt trong `demo-web/` | Điểm (/5) | Ghi chú đánh giá & Hướng cải tiến |
| :---: | :--- | :--- | :---: | :--- |
| **1** | **Visibility of system status**<br>*(Hiển thị trạng thái hệ thống rõ ràng)* | - **Sidebar** luôn hiển thị bộ đếm trực tiếp 5 trạng thái 20 phòng (`Trống sạch 12`, `Có khách 4`, `Trống bẩn 2`, `Đang dọn 1`, `Bảo trì 1`).<br>- **Topbar** hiển thị vị trí màn hình (`Màn hình 03/08`), đồng hồ kiểm thử và badge `LocalStorage • 20P/7Đ`.<br>- **Room Rack (Màn 3)** dùng 5 mã màu chuẩn & badge `Đang ở`, `OPEN — Đang mở` (Màn 5), `Quá hạn` (BR-10) kèm `showToast()` phản hồi tức thì mọi thao tác. | **5/5** | Mọi thay đổi trạng thái ở một màn hình được đồng bộ tức thì sang `LocalStore` và cập nhật trên toàn bộ các màn hình còn lại. |
| **2** | **Match between system and the real world**<br>*(Tương thích với thế giới thực)* | - Ngôn ngữ hoàn toàn bằng thuật ngữ nghiệp vụ lễ tân khách sạn Việt Nam (`Trống sạch`, `Trống bẩn`, `Đang dọn`, `Tạm giữ 15p`, `No-show`, `Minibar`, `Giặt là`, `CCCD/Hộ chiếu`).<br>- Sơ đồ phòng theo ngày (Màn 3) sắp xếp đúng thứ tự tầng `101–403` và tách ranh giới trả phòng/nhận phòng cùng ngày theo khoảng nửa mở `[a, b)` giống bảng lịch giấy thực tế. | **5/5** | Bám sát biên bản phỏng vấn lễ tân và quy định Luật Cư trú Việt Nam (`23:00` / `08:00`). |
| **3** | **User control and freedom**<br>*(Quyền kiểm soát và tự do cho người dùng)* | - Hỗ trợ sửa hoặc hủy đặt phòng ở Màn hình 2 (`UC-02`), đổi phòng ở Màn hình 4 (`UC-04`), đóng modal bất cứ lúc nào (`Esc` / nút `×`), đặt lại bộ lọc (`Xóa bộ lọc`, `Đặt lại`, `Mặc định`).<br>- Nút **`Reset Dữ liệu Mẫu`** trên Topbar cho phép khôi phục trạng thái sạch bất kỳ lúc nào khi thao tác thử nghiệm. | **4.5/5** | Có thể bổ sung thêm nút `Hoàn tác (Undo)` 1 bước cho thao tác ghi nhầm dịch vụ vào `Folio` thay vì chỉ dùng dòng điều chỉnh âm. |
| **4** | **Consistency and standards**<br>*(Tính nhất quán và tuân thủ chuẩn)* | - Thống nhất hệ màu trạng thái `ROOM_STATUS_META` và `BOOKING_STATUS_META` trên cả 8 màn hình (`UiUtils.js`).<br>- Định dạng chuẩn `DD/MM/YYYY` (`formatDate`), tiền tệ dấu chấm phân cách (`1.530.000 VNĐ`), nút hành động chính luôn đặt màu xanh dương/lục ở góc phải biểu mẫu. | **5/5** | Nhất quán 100% tên thực thể và trạng thái từ Chương 4, Chương 5, CSDL đến giao diện. |
| **5** | **Error prevention**<br>*(Phòng ngừa lỗi ngay từ đầu)* | - **Màn 4 (`screen4.js`):** Khóa mặc định các phòng `TRONG_BAN`, `DANG_DON`, `BAO_TRI`, `CO_KHACH` để lễ tân không thể gán nhầm phòng chưa sẵn sàng (`BR-11`).<br>- **Màn 7 (`screen7.js`):** Khóa chuyển trực tiếp `CO_KHACH → BAO_TRI` nếu chưa đổi phòng cho khách.<br>- **Màn 6 (`screen6.js`):** Chỉ cho phép xuất hóa đơn khi `balanceDue == 0` (`BR-12`). | **5/5** | Triệt tiêu gần như hoàn toàn các lỗi nghiệp vụ nghiêm trọng do thao tác nhầm của nhân viên mới. |
| **6** | **Recognition rather than recall**<br>*(Nhận biết thay vì phải ghi nhớ)* | - Khi tìm kiếm và chọn hạng phòng ở Màn 1, bảng giá tự động liệt kê rõ từng đêm kèm badge hệ số mùa/cuối tuần.<br>- Màn 3 hiển thị trực tiếp dải `Đơn chờ xếp phòng` ngay trên Room Rack; Màn 5 có bộ lọc nút bấm **13 dịch vụ phụ trợ** điền nhanh; Màn 4 tự điền sẵn thông tin khách từ `Booking` đã chọn. | **5/5** | Giảm tải trí nhớ cho lễ tân mới (đáp ứng `NFR-05`: hoàn tất Check-in $\le 2\text{ phút}$). |
| **7** | **Flexibility and efficiency of use**<br>*(Linh hoạt và hiệu quả sử dụng)* | - Lễ tân có thể bấm trực tiếp vào thanh lưu trú trên Room Rack (Màn 3) để nhảy thẳng sang Màn 4, Màn 5 hoặc Màn 6 mang theo `routeParams.stayId` (không cần chọn lại phòng).<br>- Topbar cung cấp sẵn dropdown **Mốc nhanh...** (`05:30`, `10:30`, `16:00`, `18:15`, `23:20`) và nút **`+16p`** phục vụ kiểm thử nhanh. | **4.5/5** | Có thể bổ sung phím tắt bàn phím (`Ctrl+K` tìm nhanh phòng/mã đơn) trong phiên bản mở rộng. |
| **8** | **Aesthetic and minimalist design**<br>*(Thiết kế thẩm mỹ và tối giản)* | - Giao diện chia lưới thẻ rõ ràng, dùng khoảng trắng hợp lý (`main.css`), giữ mỗi thẻ KPI chỉ chứa 1 chỉ số chính + 1 dòng phụ chú; thông tin phụ (như danh sách phòng hạng khác ở Màn 4) thu gọn trong `<details>`. | **4.5/5** | Bảng kê Folio (Màn 5) và Bảng Room Rack (Màn 3) cân đối tốt trên màn hình laptop `1280×720` đến `1920×1080` (`NFR-07`). |
| **9** | **Help users recognize, diagnose, and recover from errors**<br>*(Giúp nhận diện, chẩn đoán và sửa lỗi)* | - Toàn bộ 8 màn hình dùng chung bộ **`applyDomainError()` + `renderErrorBanner()` + `setFieldError()`** (`UiUtils.js`): chỉ rõ mã lỗi (`ERR_STAY_CHECKED_OUT`, `INVALID_DATE_RANGE`, `INVALID_CARD_LAST4`...), lý do theo đúng mã quy tắc (`BR-01`, `BR-09`, `BR-11`), tô đỏ đúng ô bị sai và **bảo toàn 100% dữ liệu đang gõ**. | **5/5** | Không bao giờ xóa trắng form khi có lỗi nhập liệu hay xung đột đặt phòng. |
| **10** | **Help and documentation**<br>*(Trợ giúp và tài liệu hướng dẫn)* | - Mỗi màn hình gắn badge quy tắc nghiệp vụ liên quan (`UC-XX`, `BR-XX`), dòng gợi ý `.form-hint` dưới các ô nhạy cảm (VD: mã khuyến mãi mẫu hợp lệ/lỗi trên Màn 1, giải thích khoảng nửa mở `[a, b)` trên Màn 3) và **Bộ kiểm thử trực quan `DateRange.overlaps()`** ngay trên Màn 8, kèm hướng dẫn vận hành tại `demo-web/README.md`. | **4.5/5** | Có thể bổ sung modal `? Hướng dẫn nhanh quy trình lễ tân` ngay trên Topbar nếu triển khai thực tế. |

**Điểm trung bình toàn diện:** **4,8 / 5,0** — Hệ thống đạt mức khả dụng cao, tuân thủ chặt chẽ yêu cầu `NFR-05` và `NFR-07`.

---

## 6.6. Thiết kế Triển khai (Deployment Diagram)

Sơ đồ Triển khai (`uml/ch6_deployment.png`) mô hình hóa kiến trúc phần cứng/nút chạy thực tế (Deployment Nodes), các gói phần mềm (`<<artifact>>`) và giao thức truyền thông giữa thiết bị người dùng, máy chủ ứng dụng, máy chủ CSDL và 3 hệ thống đối tác bên ngoài.

![Sơ đồ Triển khai (Deployment Diagram)](../uml/ch6_deployment.png)

### 6.6.1. Mô tả các Nút Triển khai (Deployment Nodes)

1. **`Website đặt phòng (Trình duyệt Khách)` (`<<device>>`):**
   - Môi trường thực thi: `Browser Runtime (Chrome / Safari / Edge)` trên máy tính hoặc thiết bị di động của `Khách lẻ` / `Khách đoàn`.
   - Artifacts triển khai: `Booking Portal SPA` (tìm phòng theo `DateRange`, đặt phòng, áp mã KM, thanh toán đặt cọc) và `Session / LocalStorage` lưu phiên thao tác tạm thời.
2. **`Phần mềm quầy lễ tân & Buồng phòng (Máy tính Quầy / Tablet)` (`<<device>>`):**
   - Môi trường thực thi: `Desktop / Tablet Browser Runtime` đặt tại quầy lễ tân, phòng kế toán, máy tính quản lý và máy tính bảng của nhân viên buồng phòng.
   - Artifacts triển khai: `PMS Web App — Lễ tân & Kế toán` (Màn hình Sơ đồ phòng theo ngày, Check-in, Đổi phòng, Folio, Check-out) và `Housekeeping & Quản lý Module` (cập nhật `RoomStatus`, cấu hình `Season`/`RatePlan`, báo cáo công suất).
3. **`Máy chủ Ứng dụng (Application Server)` (`<<server>>`):**
   - **`Nginx Reverse Proxy (:443)` (`<<execution environment>>`):** Thực hiện chấm dứt mã hóa **`TLS 1.2+`**, phục vụ tĩnh các tệp SPA và định tuyến API Gateway (`/api/v1/*`, `/webhooks/ota`).
   - **`Backend Application Runtime (:8080)` (`<<execution environment>>`):** Đóng gói hai cụm artifact tách biệt:
     - `Core Domain & Services`: `BookingService`, `StayService`, `FolioService`, `PricingService`, `HousekeepingService`.
     - `External Gateway Adapters (GoF)`: `VnPayGatewayAdapter`, `BookingComOtaAdapter`, `AgodaOtaAdapter`, `PoliceResidencePortalAdapter`.
   - **`Volume Storage (/var/hotel/invoices)`:** Lưu trữ lâu dài các tệp hóa đơn PDF (`invoices.pdf_url`) và nhật ký kiểm toán (`Audit Log`).
4. **`Máy chủ CSDL (PostgreSQL Server)` (`<<database>>`):**
   - **`PostgreSQL 16 DBMS (:5432)` (`<<execution environment>>`):** Chứa cơ sở dữ liệu quan hệ **`hotel_pms_db` (16 bảng)** tích hợp extension `pgcrypto` và `btree_gist`, thực thi ACID Transaction, khóa bi quan `SELECT ... FOR UPDATE` (`room_types`), ràng buộc `EXCLUDE USING gist` (`stays`, `seasons`) và điều kiện chồng lấn khoảng ngày `a1 < b2 AND a2 < b1`.
5. **Ba Nút Hệ thống Ngoài (`<<external>>`):**
   - **`Cổng thanh toán`:** `Payment Gateway API (VNPay / Thẻ / QR)` tiếp nhận yêu cầu thanh toán cọc/tất toán và gửi callback IPN.
   - **`Kênh bán phòng trực tuyến (OTA)`:** `OTA Partner Cloud APIs (Booking.com / Agoda)` nhận đồng bộ quỹ phòng trống từ khách sạn và đẩy Webhook đơn đặt phòng về `/webhooks/ota`.
   - **`Hệ thống thông báo lưu trú Bộ Công an`:** `Cổng Dịch vụ công Lưu trú Trực tuyến` tiếp nhận hồ sơ lưu trú XML/JSON từ `PoliceResidencePortalAdapter` theo mốc pháp lý `23:00` / `08:00` và trả mã xác nhận `ackCode`.

### 6.6.2. Bảng tổng hợp Giao thức Kết nối & Cơ chế An toàn (`NFR-04`)

| Kết nối giữa các Nút | Giao thức & Cổng | Định dạng dữ liệu | Cơ chế bảo mật & Kiểm soát độ tin cậy |
| :--- | :---: | :---: | :--- |
| `Website đặt phòng` / `Phần mềm quầy` $\rightarrow$ `Máy chủ Ứng dụng` | **`HTTPS / TLS 1.2+`** (`:443`) | `REST API (JSON)` | Mã hóa đầu cuối TLS; xác thực JWT & phân quyền RBAC theo 5 vai trò nội bộ; tự động hết hạn phiên sau 30 phút (`NFR-04`). |
| `Nginx Reverse Proxy` $\rightarrow$ `Backend Application Runtime` | **`HTTP Proxy`** (`:8080`, nội bộ VPC) | `JSON` | Cô lập trong mạng nội bộ máy chủ/container, giới hạn tốc độ truy cập (Rate Limiting) và xác thực nguồn Webhook OTA. |
| `Backend Application Runtime` $\rightarrow$ `Máy chủ CSDL` | **`TCP / TLS`** (`:5432`) | `SQL / ACID Transaction` | Kết nối qua mạng riêng có TLS; khóa dòng `SELECT ... FOR UPDATE` & GiST Exclusion đảm bảo `NFR-01` (0% bán trùng). |
| `Backend (Adapters)` $\leftrightarrow$ `Cổng thanh toán` | **`HTTPS / REST API`** (`:443`) | `JSON` | Ký số toàn vẹn thông điệp `HMAC-SHA512` và xác thực chữ ký IPN Webhook trước khi cập nhật `payments.status`. |
| `Backend (Adapters)` $\leftrightarrow$ `Kênh OTA` | **`HTTPS / REST API`** (`:443`) | `JSON / XML` | API Key / OAuth2 đối tác OTA; chuẩn hóa payload về chung Transaction khóa `room_types`. |
| `Backend (Adapters)` $\rightarrow$ `Cổng Công an` | **`HTTPS / REST API`** (`:443`) | `XML / JSON` | Chứng thực cơ sở lưu trú (`facilityCode`), ghi nhận `ackCode` và tự động đưa vào hàng đợi thử lại khi cổng đối tác gián đoạn (`BR-10`). |
