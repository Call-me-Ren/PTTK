# BÁO CÁO TIẾN ĐỘ ĐỒ ÁN MÔN HỌC PHÂN TÍCH THIẾT KẾ HƯỚNG ĐỐI TƯỢNG

> **Đề tài 8:** **Hệ thống đặt phòng và quản lý khách sạn (Hotel Booking & Management System)**  
> **Học phần:** Phân tích thiết kế hướng đối tượng (`841111`) — Lớp Chiều Thứ 6  
> **Trường:** Đại học Sài Gòn (SGU)  
> **Nhóm thực hiện:** Nhóm 8 (5 thành viên)  
> **Mốc báo cáo:** Hoàn thành **Chương 1 → Chương 5** (~**70%** khối lượng đồ án)  
> **Thời gian thực hiện toàn đồ án:** `21/11/2026` $\rightarrow$ `05/12/2026`

---

## 1. TỔNG QUAN TIẾN ĐỘ THỰC HIỆN ĐẾN MỐC 70%

Tính đến mốc kiểm tra giữa kỳ (hoàn thành Giai đoạn 1 và Giai đoạn 2 theo `PLAN.md`), Nhóm 8 đã hoàn thiện **100% khối lượng công việc của Chương 1, Chương 3, Chương 4, Chương 5 và Phụ lục khảo sát**, tương đương **~70% tổng khối lượng toàn đồ án**:

- **Giai đoạn 1 (21/11 – 23/11/2026 — Hoàn thành 100%):** Khảo sát thực tế hệ thống mã nguồn mở **QloApps** (Front-Office & Back-Office), phỏng vấn nghiệp vụ lễ tân và buồng phòng khách sạn quy mô vừa (mô hình 4 hạng phòng, 20 phòng: `101–106`, `201–206`, `301–305`, `401–403`); hoàn thiện **Đề cương đồ án** (`docs/01_De_Cuong_Do_An.md`), **Chương 1 — Tổng quan** (`docs/chuong_1_tong_quan.md`), **Chương 3 — Khảo sát hiện trạng và yêu cầu** (`docs/chuong_3_khao_sat_yeu_cau.md`) và **Phụ lục khảo sát** (`docs/phu_luc_khao_sat.md`).
- **Giai đoạn 2 (24/11 – 27/11/2026 — Hoàn thành 100%):** Mô hình hóa yêu cầu và phân tích hướng đối tượng bằng **PlantUML** (kèm xuất ảnh `.png` / `.svg` chất lượng cao) và văn bản đặc tả chuẩn **Larman / UML 2.5.1**, hoàn thiện **Chương 4 — Mô hình hóa yêu cầu** (`docs/chuong_4_mo_hinh_hoa_yeu_cau.md`) và **Chương 5 — Phân tích** (`docs/chuong_5_phan_tich.md`).
- **Mức độ đồng bộ:** Toàn bộ tên 8 tác nhân, 10 Use Case chính, 17 lớp miền nghiệp vụ, 2 kiểu liệt kê trạng thái (`RoomStatus`, `BookingStatus`), quy tắc nghiệp vụ (`BR-01` → `BR-12`) và yêu cầu phi chức năng theo chuẩn **ISO/IEC 25010** đã được kiểm tra chéo và thống nhất 100% xuyên suốt từ Chương 1 đến Chương 5.

---

## 2. BẢNG TIẾN ĐỘ CHI TIẾT TỪNG THÀNH VIÊN (NHÓM 8)

Mỗi thành viên phụ trách xuyên suốt một cụm Use Case từ khảo sát, đặc tả, phân tích đến thiết kế và bản Web Demo:

| STT | MSSV | Họ và Tên | Cụm Use Case Phụ trách | Sản phẩm đã hoàn thành (Mốc Ch.1 → Ch.5) | Tiến độ cá nhân | Phần việc tiếp theo (30% còn lại) |
| :---: | :---: | :--- | :--- | :--- | :---: | :--- |
| **1** | `3124411275` | **Đặng Phú Thành** | **Cụm 1:** Tìm phòng trống, Đặt phòng trực tuyến/OTA, Khuyến mãi (`<<extend>>`), Đặt cọc & Sửa/Hủy | - Ch.1 (Mục 1.1–1.3: Bài toán, mục tiêu, phạm vi).<br>- Ch.3: Khảo sát đặt phòng QloApps, quy tắc cọc/hủy.<br>- Ch.4: `ch4_uc_cum_1.puml`, đặc tả `UC-01`, `UC-02`, `AD-02`, `SD-01`, `SD-06`.<br>- Ch.5: Lớp `RoomType`, `DateRange`, `Booking`, `PromotionCode`. | **70%** *(Đúng hạn)* | - Ch.6: Thiết kế bảng `room_types`, `bookings`, `promotions`, truy vấn SQL chống chồng lấn $[a_1, b_1) \cap [a_2, b_2)$, khóa `SELECT ... FOR UPDATE`, Cộng tác `CD-01`.<br>- `demo-web/`: Màn hình 1 & 2. |
| **2** | `3124411049` | **Nguyễn Trí Cường** | **Cụm 2:** Lễ tân — Nhận phòng (Check-in), Đổi phòng (`<<include>>`), Sơ đồ phòng & Thông báo lưu trú | - Ch.1 (Mục 1.4: Lý do chọn quy trình Lặp & Tăng trưởng).<br>- Ch.3: Phỏng vấn lễ tân, Luật Cư trú (23:00 / 08:00), NFR chống bán trùng.<br>- Ch.4: `ch4_uc_tong_quat.puml`, `ch4_uc_cum_2.puml`, đặc tả `UC-03`, `UC-04`, `AD-01` (4 làn), `AD-05`, `SD-02`, `SD-04`.<br>- Ch.5: Lớp `Stay`, `Room`, State `SMD-02` (`Booking`). | **70%** *(Đúng hạn)* | - Ch.6: Bảng `stays`, `stay_guests`, `residence_declarations`, `EXCLUDE USING gist`, Adapter OTA & Công an, Cộng tác `CD-02`.<br>- `demo-web/`: Màn hình 3 (Room Rack) & Màn hình 4. |
| **3** | `3124411267` | **Võ Huỳnh Thanh Tâm** | **Cụm 3:** Dịch vụ phát sinh (`Folio`), Trả phòng (Check-out), Tổng quát hóa Thanh toán & Hóa đơn | - Ch.3: Bảng giá `Service`, quy tắc phụ thu nhận sớm/trả muộn, NFR ISO/IEC 25010, Bảng thuật ngữ (Glossary).<br>- Ch.4: `ch4_uc_cum_3.puml` (Tổng quát hóa Thanh toán), đặc tả `UC-05`, `UC-06`, `AD-03`, `SD-03`, `SD-05`.<br>- Ch.5: Lớp `Folio`, `FolioCharge` (Composition), `Service`, `Payment` (3 lớp con), `Invoice`. | **70%** *(Đúng hạn)* | - Ch.6: Bảng `folios`, `folio_charges`, `services`, `payments`, `invoices`, chụp ảnh & mô tả UI Màn hình 5–6.<br>- `demo-web/`: Màn hình 5 & 6. |
| **4** | 3124411249 | **Nguyễn Hoài Quân** | **Cụm 4:** Quản lý Buồng phòng (Housekeeping), Bảo trì & Hồ sơ Khách lưu trú | - Ch.3 & Phụ lục: Khảo sát buồng phòng QloApps, biên bản phỏng vấn & phiếu khảo sát (`phu_luc_khao_sat.md`).<br>- Ch.4: `ch4_uc_cum_4.puml`, đặc tả `UC-07`, `UC-08`, `AD-04`.<br>- Ch.5: Lớp `Guest`, `Room`, State `SMD-01` (`Room`). | **70%** *(Đúng hạn)* | - Ch.6: Bảng `rooms`, `housekeeping_logs`, `guests`, mô tả UI Màn hình 7.<br>- `demo-web/`: Màn hình 7 (Housekeeping Board & Hồ sơ khách). |
| **5** | `3124411142` | **Lê Anh Kiệt** | **Cụm 5:** Giá theo mùa (`Season`), Cuối tuần (`RatePlan`), Báo cáo Công suất & Kiến trúc/Triển khai | - Đề cương đồ án (`01_De_Cuong_Do_An.md`).<br>- Ch.3: Khảo sát Back-Office QloApps, quy tắc giá mùa/cuối tuần, Tài liệu tham khảo.<br>- Ch.4: `ch4_uc_cum_5.puml`, đặc tả `UC-09`, `UC-10`.<br>- Ch.5: Lớp `RatePlan`, `Season`, ghép nối hoàn chỉnh Sơ đồ Lớp Phân tích & Thiết kế. | **70%** *(Đúng hạn)* | - Ch.6: Bảng `rate_plans`, `seasons`, Sơ đồ Kiến trúc, Component (2 Adapter), Deployment, đánh giá 10 Usability Heuristics.<br>- `demo-web/`: Màn hình 8 & Tổng hợp Báo cáo Cuối kỳ + Slide. |

---

## 3. DANH MỤC SẢN PHẨM TÀI LIỆU VÀ MÔ HÌNH UML ĐÃ HOÀN THÀNH

### 3.1. Tài liệu Markdown (Thư mục `docs/`)

| STT | Tên tệp | Nội dung chính | Trạng thái |
| :---: | :--- | :--- | :---: |
| 1 | `docs/01_De_Cuong_Do_An.md` | Đề cương đồ án, phân công 5 cụm Use Case, mục tiêu, phạm vi và lịch trình 14 ngày | Hoàn thành 100% |
| 2 | `docs/chuong_1_tong_quan.md` | Chương 1: Bối cảnh, mục tiêu, phạm vi (8 tác nhân) và lý do chọn quy trình Lặp & Tăng trưởng | Hoàn thành 100% |
| 3 | `docs/chuong_3_khao_sat_yeu_cau.md` | Chương 3: Khảo sát QloApps, phỏng vấn thực tế, Quy tắc nghiệp vụ (`BR-01` → `BR-12`), Yêu cầu CN & PCN (ISO/IEC 25010), Glossary | Hoàn thành 100% |
| 4 | `docs/chuong_4_mo_hinh_hoa_yeu_cau.md` | Chương 4: Sơ đồ Use Case (1 tổng quát + 5 phân rã + lập luận 3 quan hệ), Đặc tả 10 Use Case (Fully Dressed), 5 Activity Diagrams, 6 Sequence Diagrams | Hoàn thành 100% |
| 5 | `docs/chuong_5_phan_tich.md` | Chương 5: Sơ đồ Lớp Phân tích & Thiết kế (17 lớp miền, 2 Enum), thảo luận GRASP `isAvailable(range)`, 2 Sơ đồ Trạng thái độc lập (`Room`, `Booking`) | Hoàn thành 100% |
| 6 | `docs/phu_luc_khao_sat.md` | Phụ lục: Biên bản phỏng vấn lễ tân/buồng phòng và mẫu phiếu khảo sát hiện trạng | Hoàn thành 100% |

### 3.2. Tệp nguồn và hình ảnh mô hình UML (Thư mục `uml/`)

Toàn bộ các sơ đồ Chương 4 và Chương 5 đã được mã hóa chuẩn xác bằng **PlantUML (`.puml`)** (kèm tệp `ch4_uc_tong_quat.drawio`) và biên dịch ra ảnh **`.png`** và **`.svg`**:

- **Sơ đồ Use Case (6 sơ đồ — vượt mức tối thiểu):**
  - `uml/ch4_uc_tong_quat.puml` (+ `.drawio`, `.png`, `.svg`): Sơ đồ Use Case tổng quát với 8 tác nhân và 3 quan hệ bắt buộc.
  - `uml/ch4_uc_cum_1.puml` → `uml/ch4_uc_cum_5.puml` (+ `.png`, `.svg`): 5 sơ đồ Use Case phân rã theo 5 cụm thành viên.
- **Sơ đồ Hoạt động (5 sơ đồ — vượt mức tối thiểu $\ge 3$):**
  - `uml/ch4_activity_checkin_checkout.puml` (`AD-01` — 4 làn `Khách – Lễ tân – Buồng phòng – Kế toán`).
  - `uml/ch4_activity_online_booking.puml` (`AD-02` — Đặt phòng trực tuyến & đặt cọc).
  - `uml/ch4_activity_service_and_settlement.puml` (`AD-03` — Ghi dịch vụ phát sinh & thanh toán trả phòng).
  - `uml/ch4_activity_housekeeping.puml` (`AD-04` — Dọn buồng & xử lý bảo trì phòng).
  - `uml/ch4_activity_change_room.puml` (`AD-05` — Đổi phòng & cập nhật trạng thái buồng).
- **Sơ đồ Tuần tự (6 sơ đồ — vượt mức tối thiểu $\ge 5$):**
  - `uml/ch4_seq_booking_deposit.puml` (`SD-01` — Bắt buộc: Đặt phòng trực tuyến có đặt cọc).
  - `uml/ch4_seq_checkin.puml` (`SD-02` — Bắt buộc: Nhận phòng, gán phòng cụ thể & gửi thông báo lưu trú).
  - `uml/ch4_seq_checkout.puml` (`SD-03` — Bắt buộc: Trả phòng, tổng hợp `Folio` & thanh toán).
  - `uml/ch4_seq_change_room.puml` (`SD-04` — Đổi phòng trong thời gian lưu trú).
  - `uml/ch4_seq_add_service.puml` (`SD-05` — Ghi dịch vụ phát sinh vào `Folio`).
  - `uml/ch4_seq_cancel_noshow.puml` (`SD-06` — Hủy đặt phòng & xử lý quá hạn `No-show`).
- **Sơ đồ Lớp & Sơ đồ Trạng thái Chương 5 (4 sơ đồ):**
  - `uml/ch5_class_analysis.puml` (+ `.png`, `.svg`): Sơ đồ Lớp Mức Phân tích (17 lớp miền + 2 Enum).
  - `uml/ch5_class_design.puml` (+ `.png`, `.svg`): Sơ đồ Lớp Mức Thiết kế (kiến trúc 3 tầng + Gateway/Adapter).
  - `uml/ch5_state_room.puml` (+ `.png`, `.svg`): `SMD-01` — Sơ đồ Trạng thái của `Room`.
  - `uml/ch5_state_booking.puml` (+ `.png`, `.svg`): `SMD-02` — Sơ đồ Trạng thái của `Booking`.

> **Ghi chú:** Nhóm cũng đã dựng trước mã nguồn PlantUML khung cho các sơ đồ Chương 6 (`ch6_architecture.puml`, `ch6_component.puml`, `ch6_deployment.puml`, `ch6_collab_booking.puml`, `ch6_collab_checkin.puml`) để sẵn sàng tích hợp vào Chương 6 trong Giai đoạn 3.

---

## 4. CÁC VẤN ĐỀ KỸ THUẬT TRỌNG TÂM ĐÃ GIẢI QUYẾT

### 4.1. Mô hình hóa khoảng ngày lưu trú `DateRange` (Mẫu Fowler Range $[a, b)$)
- Thay vì lưu rời rạc hai ngày dễ gây sai lệch khi tính số đêm hoặc kiểm tra giao nhau, nhóm thiết kế đối tượng giá trị (`Value Object`) **`DateRange`** biểu diễn khoảng nửa mở $[a, b)$ với $a = \text{startDate}$ (ngày nhận phòng) và $b = \text{endDate}$ (ngày trả phòng), thỏa ràng buộc $a < b$.
- Ba phương thức cốt lõi được chuẩn hóa gồm:
  - `includes(date: Date): Boolean` kiểm tra $a \le \text{date} < b$ (phục vụ tính giá từng đêm theo `Season` và `RatePlan`).
  - `overlaps(other: DateRange): Boolean` kiểm tra chồng lấn giữa $[a_1, b_1)$ và $[a_2, b_2)$ bằng công thức toán học:
    $$\text{overlaps} \iff (a_1 < b_2) \land (a_2 < b_1)$$
    Nhờ biểu diễn nửa mở, trường hợp khách A trả phòng sáng ngày 15/12 ($[12, 15)$) và khách B nhận phòng chiều ngày 15/12 ($[15, 18)$) cho kết quả `12 < 18 && 15 < 15` = `false` (không chồng lấn), phản ánh đúng thực tế khách sạn.
  - `getNights(): Integer` trả về chính xác số đêm lưu trú $(b - a)$.

### 4.2. Phân tách rõ `RoomType` vs `Room` và `Booking` vs `Stay`
- **`RoomType` vs `Room`:** `RoomType` quản lý hạng phòng (`Standard`, `Superior`, `Deluxe`, `Family Suite`), giá cơ bản và tổng quỹ phòng hoạt động; `Room` đại diện cho từng phòng vật lý (`101–403`) có trạng thái buồng thực tế (`RoomStatus`). Quan hệ chuẩn: `RoomType "1" -- "1..*" Room`.
- **`Booking` vs `Stay`:** Khi khách đặt trước (`Booking`), hệ thống **chỉ giữ chỗ theo `RoomType`** và `roomQuantity` trong khoảng `DateRange` (chưa khóa cứng số phòng vật lý để tránh phân mảnh lịch phòng). Chỉ khi khách đến làm thủ tục Check-in (`UC-03`), hệ thống mới tạo lượt lưu trú thực tế **`Stay`** gắn với một `Room` vật lý cụ thể đang ở trạng thái `TRONG_SACH`, danh sách `Guest` lưu trú và một hồ sơ công nợ `Folio` (với `Folio "1" *-- "0..*" FolioCharge` theo quan hệ Composition).

### 4.3. Phân công trách nhiệm `isAvailable(range: DateRange)` theo nguyên tắc GRASP
Áp dụng **GRASP Information Expert** (Craig Larman), nhóm giải quyết bài toán kiểm tra phòng trống ở hai cấp độ tách bạch:
1. **Cấp giữ chỗ khi Đặt phòng (`RoomType.getAvailableCount(range: DateRange)`):** `RoomType` (phối hợp với dịch vụ miền `RoomAvailabilityService`) là *Information Expert* vì nắm tổng số phòng hoạt động (`totalActiveRooms`, loại trừ phòng `BAO_TRI`) và đối chiếu với tập các `Booking` đang hiệu lực (`TAM_GIU`, `DA_XAC_NHAN`, `DA_NHAN_PHONG`) có `period.overlaps(range) == true` để tính chính xác số phòng còn trống.
2. **Cấp gán phòng vật lý khi Check-in / Đổi phòng (`Room.isAvailable(range: DateRange)`):** Đối tượng `Room` cụ thể tự kiểm tra điều kiện trạng thái hiện tại là `TRONG_SACH` (không phải `BAO_TRI`) và không tồn tại `Stay` đang hoạt động nào chồng lấn với `range`.

### 4.4. Tách biệt hai Sơ đồ Trạng thái độc lập (`Room` và `Booking`)
Nhóm không gộp trạng thái phòng và trạng thái đơn đặt phòng vào một sơ đồ duy nhất mà xây dựng 2 máy trạng thái độc lập trong Chương 5:
- **`SMD-01` — Trạng thái của `Room`:** `Trống sạch` $\rightarrow$ `Có khách` $\rightarrow$ `Trống bẩn` $\rightarrow$ `Đang dọn` $\rightarrow$ `Trống sạch`, kèm nhánh chuyển sang `Bảo trì` (từ `Trống sạch` hoặc `Trống bẩn`) và phục hồi về `Trống bẩn` / `Trống sạch` sau nghiệm thu.
- **`SMD-02` — Trạng thái của `Booking`:** `Tạm giữ` (giữ chỗ 15 phút chờ cọc) $\rightarrow$ `Đã xác nhận` $\rightarrow$ `Đã nhận phòng` $\rightarrow$ `Đã trả phòng`, cùng các nhánh `Đã hủy` và nhánh **`Không đến` (`KHONG_DEN`)** kích hoạt bởi sự kiện thời gian bắt buộc: *`after(hết giờ giữ phòng của ngày đến mà khách chưa nhận phòng)`*.

### 4.5. Chuẩn hóa 3 quan hệ Use Case và Quy định Thông báo lưu trú
- Giải trình rành mạch trong Chương 4 lý do chọn `<<include>>` (*Kiểm tra phòng trống* trong *Đặt phòng* và *Đổi phòng*), `<<extend>>` (*Áp dụng mã khuyến mãi* vào *Đặt phòng*) và Tổng quát hóa (*Thanh toán* $\leftarrow$ *Thanh toán thẻ*, *Chuyển khoản*, *Tiền mặt*).
- Tích hợp quy định pháp lý theo Luật Cư trú sửa đổi: thông báo lưu trú cho cơ quan công an **trước 23:00** hàng ngày; khách nhận phòng **sau 23:00** phải thông báo **trước 08:00 sáng hôm sau**.

---

## 5. KẾ HOẠCH TRIỂN KHAI PHẦN CÒN LẠI (CHƯƠNG 6, WEB DEMO & BẢO VỆ)

Trong 30% khối lượng còn lại (Giai đoạn 3 & Giai đoạn 4, từ `28/11` đến `05/12/2026`), Nhóm 8 tập trung hoàn thành các hạng mục sau:

### 5.1. Chương 6 — Thiết kế Hệ thống, CSDL & Giao diện (`docs/chuong_6_thiet_ke.md`)
1. **Thiết kế Dữ liệu (`database/schema.sql` & `uml/ch6_erd_database.puml`):**
   - Chuẩn hóa Lược đồ CSDL quan hệ (14+ bảng: `room_types`, `rooms`, `seasons`, `rate_plans`, `promotions`, `guests`, `bookings`, `stays`, `stay_guests`, `folios`, `folio_charges`, `services`, `payments`, `invoices`, `residence_declarations`, `housekeeping_logs`).
   - Cài đặt truy vấn tìm phòng trống theo điều kiện chồng lấn `:req_in < b.check_out_date AND b.check_in_date < :req_out`.
   - Áp dụng **2 lớp khóa chống bán trùng phòng** giữa Website, OTA và Lễ tân: (1) Transaction với Row-level Lock `SELECT ... FROM room_types WHERE room_type_id = :id FOR UPDATE` khi tạo `Booking`; (2) Ràng buộc `EXCLUDE USING gist (room_id WITH =, daterange(check_in_date, check_out_date, '[)') WITH &&)` trên bảng `stays`.
2. **Thiết kế Kiến trúc, Thành phần, Cộng tác & Triển khai:**
   - Hoàn thiện mô tả **Kiến trúc phân tầng**, **Sơ đồ Thành phần** với 2 bộ Adapter (`IOtaChannelGateway` $\leftarrow$ `BookingComOtaAdapter` / `AgodaOtaAdapter` và `IResidenceDeclarationGateway` $\leftarrow$ `PoliceResidencePortalAdapter`), **2 Sơ đồ Cộng tác** (`CD-01`, `CD-02`) và **Sơ đồ Triển khai** (`Website đặt phòng`, `Phần mềm quầy lễ tân`, `Máy chủ ứng dụng & CSDL`).
3. **Thiết kế 8 Màn hình Giao diện & Đánh giá Usability:**
   - Đặc tả chi tiết 8 màn hình giao diện (trọng tâm là **Màn hình sơ đồ phòng theo ngày cho lễ tân — Room Rack Calendar**).
   - Thực hiện bảng tự đánh giá giao diện theo **10 Usability Heuristics của Nielsen Norman Group**.

### 5.2. Xây dựng Bản Web Demo Chạy Được (`demo-web/`)
- Hiện thực hóa ứng dụng Web Demo chạy offline/local trực tiếp trên trình duyệt gồm đầy đủ **8 màn hình tương tác** khớp 100% với đặc tả Chương 6:
  1. Tìm kiếm phòng trống theo `DateRange` $[a, b)$ và giá theo mùa.
  2. Đặt phòng trực tuyến, áp mã khuyến mãi (`<<extend>>`) và thanh toán cọc.
  3. **Sơ đồ phòng theo ngày cho lễ tân (Interactive Room Rack Calendar)** cho 20 phòng (`101–403`).
  4. Nhận phòng (Check-in), Đổi phòng và Khai báo lưu trú Công an (kèm đồng hồ đếm ngược hạn `23:00` / `08:00`).
  5. Ghi nhận dịch vụ phát sinh (Minibar, Giặt là, Nhà hàng) vào `Folio`.
  6. Trả phòng (Check-out), đối soát `Folio`, thanh toán 3 hình thức và xuất Hóa đơn.
  7. Bảng điều khiển Buồng phòng (`Trống bẩn → Đang dọn → Trống sạch / Bảo trì`) & Hồ sơ khách lưu trú.
  8. Cấu hình giá theo mùa (`Season`, `RatePlan`) & Báo cáo công suất phòng.
- Chụp ảnh thực tế 8 màn hình từ `demo-web/` để nhúng vào Chương 6.

### 5.3. Đóng gói Hồ sơ Cuối kỳ, Slide & Tổng duyệt Bảo vệ (`02/12 – 05/12/2026`)
- Hợp nhất toàn bộ Chương 1, 3, 4, 5, 6, Phần Kết luận (kèm Bảng phân công và tự đánh giá nhóm **CLO6**) và Phụ lục thành **Báo cáo Cuối kỳ (`docs/03_Bao_Cao_Cuoi_Ky.md` / `.docx`)**.
- Soạn bộ **Slide bảo vệ (`docs/04_Slide_Bao_Ve.pptx`)** (~15–18 slides) và bộ câu hỏi – đáp án phản biện cho từng thành viên theo đúng cụm Use Case phụ trách.
- Tổ chức tổng duyệt thử (Mock Defense) 60 phút và kiểm tra chéo lần cuối trước khi nộp đồ án hoàn chỉnh.
