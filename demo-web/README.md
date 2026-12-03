# SGU Hotel PMS — Bản Web Demo (Đồ án 8 • Nhóm 8)

Ứng dụng Web Demo **Hệ thống Đặt phòng và Quản lý Khách sạn** (`20 phòng`, `4 hạng phòng`, `13 dịch vụ phụ trợ`), cài đặt thuần **HTML/CSS + ES Modules (Vanilla JS)** và tách thành **2 giao diện riêng biệt như web chạy thật** dùng chung CSDL & Domain Engine:
- **Trang Khách (`/` — `index.html`):** Website đặt phòng khách sạn thực thụ với 2 tab (**Tìm & Đặt phòng** | **Đơn đặt phòng của tôi**), Đăng nhập / Đăng ký tài khoản khách hàng, tra cứu & sửa/hủy đặt phòng theo `BR-04`, kèm liên kết nhỏ `Cổng Nhân viên (/admin)`.
- **Trang Quản lý & Vận hành Nội bộ (`/admin` — `admin.html`):** Cổng Back-Office đầy đủ cho Lễ tân, Buồng phòng, Kế toán, Quản lý (`#screen-2`..`#screen-8`, link nhanh `#screen-1` Đặt tại quầy, **Đồng hồ mô phỏng kiểm thử** `+16p`, **Reset Dữ liệu Mẫu**).

Hỗ trợ **2 chế độ chạy**:
1. **Chế độ Full-Stack (Node.js + SQLite 17 bảng thật):** Không cần `npm install` (dùng `node:http` & `node:sqlite` tích hợp sẵn), tự động lưu bền vững vào `data/hotel.db` với transaction `BEGIN IMMEDIATE`.
2. **Chế độ Offline (LocalStorage):** Chạy qua `python -m http.server`, lưu trữ ngay trên trình duyệt mà không cần backend.

---

## 1. Cách khởi động & mở trên trình duyệt

> [!IMPORTANT]
> **Không mở trực tiếp file `index.html` hoặc `admin.html` bằng giao thức `file://`** (nhấp đúp file), vì trình duyệt sẽ chặn tải các tệp `<script type="module">` theo chính sách CORS.

### Chế độ A (Khuyên dùng): Full-Stack Node.js + SQLite Backend (17 bảng 3NF)
Yêu cầu **Node.js >= 22.5 / 26** (không cần `npm install`). Mở Terminal / PowerShell tại thư mục `demo-web/` và chạy **1 trong 2 lệnh**:

```bash
npm start
```

hoặc:

```bash
node server/server.js
```

Server khởi động mặc định tại cổng `8080` (có thể đổi bằng biến môi trường `PORT=3000 node server/server.js`), tự tạo CSDL SQLite `demo-web/data/hotel.db` với đủ **17 bảng quan hệ 3NF** (16 bảng nghiệp vụ khớp `../database/schema.sql` + `customer_accounts`), phục vụ cả 2 giao diện lẫn REST API `/api/*`:
- **Trang chính cho Khách (Website Đặt phòng):** `http://localhost:8080/`
- **Trang Quản lý & Vận hành Nội bộ (Back-Office):** `http://localhost:8080/admin` (hoặc `http://localhost:8080/admin#screen-3` để mở thẳng Sơ đồ phòng theo ngày Room Rack).
- Badge trên thanh Topbar trang Quản lý tự động hiển thị **`SQLite Backend • 20P/7Đ`**, mọi thao tác đặt phòng từ Trang Khách (`/`) và vận hành từ Trang Quản lý (`/admin`) đều đồng bộ nguyên tử (`BEGIN IMMEDIATE ... COMMIT`) trên cùng CSDL SQLite.

### Chế độ B: Offline hoàn toàn (LocalStorage trên trình duyệt)

#### Cách 1: Dùng Python (có sẵn trên hầu hết máy Windows / macOS / Linux)
Mở Terminal / PowerShell tại thư mục `demo-web/` và chạy:

```bash
python -m http.server 8080
```

Sau đó mở trình duyệt (Microsoft Edge / Google Chrome / Firefox) và truy cập:
- **Trang chính cho Khách:** `http://localhost:8080/`
- **Trang Quản lý & Vận hành (Offline static):** `http://localhost:8080/admin.html` (hoặc `http://127.0.0.1:8080/admin.html#screen-3`)
- Khi không có Backend Node.js, ứng dụng tự động giữ chế độ Offline và badge Topbar trang Quản lý hiển thị **`LocalStorage • 20P/7Đ`**.

#### Cách 2: Dùng Node.js (`npx serve`)
Mở Terminal / PowerShell tại thư mục `demo-web/` và chạy:

```bash
npx serve . -l 8080
```

*(Hoặc nếu máy chưa từng tải `serve` và đang không có mạng: có thể dùng `python -m http.server 8080` hoặc Live Server trên VS Code).*

Sau khi mở trình duyệt, truy cập `http://localhost:8080/` (Trang Khách) hoặc `http://localhost:8080/admin.html#screen-3` (Sơ đồ phòng theo ngày cho lễ tân).

---

## 2. Chạy bộ kiểm thử tự động (Unit Test + Integration + E2E)

Yêu cầu **Node.js >= 20** (không cần `npm install` vì dùng `node:test` thuần của Node.js). Tại thư mục `demo-web/`:

```bash
node --test tests/*.test.js
```

Hoặc:

```bash
npm test
```

Bộ kiểm thử bao gồm:
- `tests/domain_core.test.js`: `DateRange` (`BR-01`), `SeedData`, `PricingEngine` (`BR-04`, `BR-06`..`BR-09`, `UC-09`).
- `tests/booking_stay.test.js`: `BookingService` (`UC-01`, `UC-02`, `BR-03` giữ chỗ 15p, `BR-05` No-show 18:00, chống overbooking 50 luồng đồng thời Web/OTA/Quầy `NFR-01`), `StayService` & `ComplianceService` (`UC-03`, `UC-04`, `BR-10` 23:00/08:00).
- `tests/folio_housekeeping.test.js`: `FolioService` (`UC-05`, `UC-06`, `BR-07`, `BR-12`), `HousekeepingService` (`UC-07`, `SMD-01`, `BR-11`), `GuestService` (`UC-08`), `ReportService` (`UC-10`), `LocalStore`.
- `tests/e2e_lifecycle.test.js`: Kiểm thử E2E trọn vòng đời từ `UC-01` → `UC-03` → `UC-04` → `UC-05` → `UC-06` → `UC-07` → `UC-10`.
- `tests/ui_shell.test.js` & `tests/screen3_rack.test.js`: Kiểm thử router 8 màn hình, `UiUtils` và ma trận Room Rack.
- `tests/backend_api.test.js`: Kiểm thử CSDL SQLite 16 bảng (`node:sqlite`), ràng buộc `CHECK`/`FOREIGN KEY`, toàn bộ REST API `/api/*`, đồng bộ `LocalStore` và kiểm thử 10 request đặt phòng đồng thời (`Promise.all`) chống overbooking (`201` vs `409 Conflict`).

---

## 3. Hai Giao diện & 8 Màn hình Nghiệp vụ khi Trình diễn Bảo vệ

### A. Giao diện Khách hàng (`http://localhost:8080/`)
- **Tab 1 (`#book`) — Tìm & Đặt phòng:** Tìm phòng trống theo `DateRange [a, b)`, xem chi tiết giá từng đêm, áp mã khuyến mãi (`<<extend>>`), đăng nhập tự động điền thông tin, giữ chỗ 15p & đặt cọc.
- **Tab 2 (`#my-bookings`) — Đơn đặt phòng của tôi:** Xem toàn bộ đơn của khách đang đăng nhập (hoặc tra cứu nhanh theo Mã đặt phòng / SĐT), xác nhận cọc, sửa ngày/hạng phòng hoặc hủy đặt phòng theo bậc phí `BR-04`.
- **Liên kết nhanh:** `Cổng Nhân viên (/admin)` trên thanh Topbar và Footer.

### B. Giao diện Quản lý & Vận hành Nội bộ (`http://localhost:8080/admin`)

| STT | Đường dẫn | Tên màn hình | Cụm Use Case & Thành viên trình bày |
| :---: | :--- | :--- | :--- |
| **01** | `/admin#screen-1` | **Đặt tại Quầy & Mô phỏng OTA** | Cụm 1 (`UC-01`: `DateRange [a, b)`, `<<extend>>` mã KM, đặt cọc `BR-03`, mô phỏng anti-overbooking Web/OTA/Quầy) — *Đặng Phú Thành* |
| **02** | `/admin#screen-2` | **Quản lý Đặt phòng (Sửa/Hủy/No-show)** | Cụm 1 (`UC-02`: Sửa lịch loại trừ đơn hiện tại, hủy tính phí `BR-04`, quét quá hạn 15p & `18:00` No-show `BR-05`) — *Đặng Phú Thành* |
| **03** | `/admin#screen-3` | **Sơ đồ Phòng theo Ngày (Room Rack)** *(Mặc định)* | Cụm 2 (Tape Chart 20 phòng `101–403` phân tầng 1–4, 5 màu `RoomStatus`, khoảng nửa mở `[a, b)`) — *Nguyễn Trí Cường* |
| **04** | `/admin#screen-4` | **Nhận phòng, Đổi phòng & Lưu trú** | Cụm 2 (`UC-03`, `UC-04`: Gán phòng `TRONG_SACH`, phụ thu Early Check-in `BR-06`, đổi phòng `ROOM_DIFF`, khai báo lưu trú Công an `23:00 / 08:00` `BR-10`) — *Nguyễn Trí Cường* |
| **05** | `/admin#screen-5` | **Ghi Dịch vụ Phát sinh (Folio)** | Cụm 3 (`UC-05`: Thêm Minibar, Giặt là, Nhà hàng, Spa từ 13 dịch vụ vào `FolioCharge`, đóng băng `unitPrice`) — *Võ Huỳnh Thanh Tâm* |
| **06** | `/admin#screen-6` | **Trả phòng, Thanh toán & Hóa đơn** | Cụm 3 (`UC-06`: Xem trước tất toán, phụ thu Late Check-out `BR-07`, thanh toán Thẻ/Chuyển khoản/Tiền mặt, `balanceDue == 0` `BR-12`, xuất Hóa đơn VAT) — *Võ Huỳnh Thanh Tâm* |
| **07** | `/admin#screen-7` | **Buồng phòng & Hồ sơ Khách** | Cụm 4 (`UC-07`, `UC-08`: Vòng đời `SMD-01` `Trống bẩn -> Đang dọn -> Trống sạch / Bảo trì`, chặn `CO_KHACH -> BAO_TRI`, quản lý CCCD/Passport) — *Nguyễn Hoài Quân* |
| **08** | `/admin#screen-8` | **Giá theo Mùa & Báo cáo Công suất** | Cụm 5 (`UC-09`, `UC-10`: Cấu hình `Season` không chồng lấn `DateRange`, `RatePlan` cuối tuần, báo cáo Occupancy % & Doanh thu) — *Lê Anh Kiệt* |

---

## 4. Mẹo thao tác nhanh trên Topbar Trang Quản lý (`/admin`) khi Bảo vệ

1. **Đồng hồ mô phỏng thời gian kiểm thử (`Giờ kiểm thử`):**
   - Dùng ô chọn **Mốc nhanh...** để nhảy ngay tới các mốc kiểm tra quy tắc nghiệp vụ:
     - `05:30` / `07:30` / `10:30` → kiểm chứng phụ thu Early Check-in `100% / 50% / 30%` (`BR-06`).
     - `13:30` / `16:00` → kiểm chứng phụ thu Late Check-out `30% / 50%` (`BR-07`).
     - `18:15` → kiểm chứng quét quá hạn giữ phòng `No-show` (`BR-05`).
     - `23:20` → kiểm chứng hạn thông báo lưu trú chuyển sang `08:00` sáng hôm sau (`BR-10`).
   - Bấm **`+16p`** để tua nhanh 16 phút kiểm thử tự động hủy đơn `Tạm giữ` quá 15 phút (`BR-03`).
2. **Nút `Reset Dữ liệu Mẫu`:**
   - Bấm để khôi phục ngay toàn bộ SQLite Backend (hoặc `LocalStorage` khi chạy Offline) về trạng thái mẫu ban đầu (20 phòng chuẩn, 7 đơn đặt phòng, 5 lượt lưu trú, đồng hồ `02/12/2026 14:35`) trước khi bắt đầu phiên demo mới.
