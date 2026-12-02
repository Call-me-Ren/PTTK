# CẨM NANG VẤN ĐÁP & KỊCH BẢN BẢO VỆ ĐỒ ÁN 8 (NHÓM 8)

> **Đề tài:** Hệ thống Đặt phòng và Quản lý Khách sạn *(Hotel Booking & Management System)*  
> **Học phần:** Phân tích Thiết kế Hướng đối tượng (`841111`) — Lớp Chiều Thứ 6 — Trường Đại học Sài Gòn (SGU)  
> **Phạm vi sử dụng:** Tài liệu luyện tập bảo vệ & đối đáp Hội đồng cho **5 thành viên Nhóm 8**  
> **Tham chiếu gốc:** `INSTRUCTION.md`, `RULE.md`, `docs/chuong_4_mo_hinh_hoa_yeu_cau.md`, `docs/chuong_5_phan_tich.md`, `docs/chuong_6_thiet_ke.md`, `database/schema.sql`, `demo-web/`

---

## BẢN ĐỒ PHÂN VAI BẢO VỆ CỦA 5 THÀNH VIÊN NHÓM 8

| STT | Thành viên (MSSV) | Cụm Use Case & Màn hình Demo Phụ trách | Sơ đồ UML & Thiết kế Trọng tâm Cầm trịch | Từ khóa Bảo vệ Cốt lõi |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Đặng Phú Thành**<br>(`3124411275`) | **Cụm 1:** Tìm phòng trống, Đặt phòng trực tuyến/OTA, Khuyến mãi & Đặt cọc (`UC-01`, `UC-02`)<br>**Demo:** `#screen-1`, `#screen-2` | `ch4_uc_cum_1.puml`, `AD-02`, `SD-01`, `SD-06`, `DateRange`, `RoomType`, `Booking`, `PromotionCode`, `CD-01`, SQL chống chồng lấn | `<<include>>` vs `<<extend>>`, $[a, b)$, `overlaps()`, `SELECT ... FOR UPDATE`, `TAM_GIU` 15p (`BR-03`), bậc phí hủy (`BR-04`), `No-show` (`BR-05`) |
| **2** | **Nguyễn Trí Cường**<br>(`3124411049`) | **Cụm 2:** Nhận phòng (Check-in), Đổi phòng & Thông báo lưu trú (`UC-03`, `UC-04`)<br>**Demo:** `#screen-3` *(Room Rack)*, `#screen-4` | `ch4_uc_tong_quat.puml`, `ch4_uc_cum_2.puml`, `AD-01` *(4 làn)*, `AD-05`, `SD-02`, `SD-04`, `Stay`, `SMD-02 Booking`, `CD-02`, `OtaChannelAdapter`, `PoliceResidenceAdapter` | `Booking` vs `Stay`, `AD-01` 4 làn, `SMD-02` & Time Event `18:00`, `BR-10` (`23:00/08:00`), `Adapter` OTA & Công an, Room Rack nửa mở `[a, b)` |
| **3** | **Võ Huỳnh Thanh Tâm**<br>(`3124411267`) | **Cụm 3:** Dịch vụ phát sinh, Trả phòng, Thanh toán & Hóa đơn (`UC-05`, `UC-06`)<br>**Demo:** `#screen-5`, `#screen-6` | `ch4_uc_cum_3.puml`, `AD-03`, `SD-03`, `SD-05`, `Folio *-- FolioCharge`, `Service`, `Payment` (`Card`, `BankTransfer`, `Cash`), `Invoice` | Tổng quát hóa `Thanh toán`, Composition `Folio *-- FolioCharge`, GRASP Creator & Expert, `BR-06/07`, bất biến `balanceDue == 0` (`BR-12`) |
| **4** | **Nguyễn Hoài Quân**<br>*(Nhắc bổ sung MSSV)* | **Cụm 4:** Quản lý Buồng phòng, Bảo trì & Hồ sơ Khách lưu trú (`UC-07`, `UC-08`)<br>**Demo:** `#screen-7` | `ch4_uc_cum_4.puml`, `AD-04`, `Room`, `Guest`, `SMD-01 Room`, `rooms`, `housekeeping_logs`, `guests`, `stay_guests` | Tách `SMD-01 Room` khỏi `Booking`, chặn `CO_KHACH -> BAO_TRI` (`BR-11`), `housekeeping_logs`, xác thực CCCD/Passport (`BR-10`), RBAC (`NFR-04`) |
| **5** | **Lê Anh Kiệt**<br>(`3124411142`) | **Cụm 5:** Giá theo mùa, Báo cáo Công suất & Kiến trúc/Triển khai (`UC-09`, `UC-10`)<br>**Demo:** `#screen-8` | `ch4_uc_cum_5.puml`, `Season`, `RatePlan`, `ch5_class_analysis/design.puml`, `ch6_architecture.puml`, `ch6_component.puml`, `ch6_deployment.puml` | Công thức đêm `BR-08`, chống chồng lấn `Season` (`validateSeasonNoOverlap` + GiST), Kiến trúc 3 tầng, Lollipop/Socket Component, 10 Usability Heuristics NN/g (`4,8/5,0`) |

> [!TIP]
> **Nguyên tắc trả lời 3 bước trước Hội đồng (30–60 giây/câu):**
> 1. **Chốt trực diện kết luận nghiệp vụ** trong câu đầu tiên (tránh vòng vo).
> 2. **Chỉ đúng tên Sơ đồ UML / Lớp / Thuộc tính / Phương thức / Quy tắc (`BR-XX`, `NFR-XX`)** để chứng minh tính nhất quán xuyên suốt Chương 3 $\rightarrow$ 4 $\rightarrow$ 5 $\rightarrow$ 6.
> 3. **Dẫn chứng cụ thể bằng câu lệnh SQL (`database/schema.sql`) hoặc hàm xử lý & thao tác Live trên `demo-web/`** nếu Hội đồng yêu cầu kiểm chứng.

---

## PHẦN 1. KỊCH BẢN TRÌNH BÀY & DEMO LIVE 10 PHÚT

### 1.1. Chuẩn bị Kỹ thuật trước Giờ Bảo vệ (Pre-Flight Setup — 2 phút trước lượt nhóm)

1. Mở Terminal / PowerShell tại thư mục `demo-web/` và khởi chạy HTTP server cục bộ (không cần Internet, không cần cài đặt CSDL ngoài):
   ```powershell
   cd d:\Mon_hoc_dai_hoc_sgu\PTTK\demo-web
   python -m http.server 8080
   ```
   *(Hoặc `npx serve . -l 8080` nếu máy có Node.js; **tuyệt đối không mở trực tiếp bằng `file://`** vì trình duyệt sẽ chặn ES Modules `<script type="module">` theo chính sách CORS).*
2. Mở trình duyệt Chrome/Edge toàn màn hình (độ phân giải `1280×720` hoặc `1920×1080`), truy cập `http://localhost:8080/#screen-1`.
3. Kiểm tra góc trên bên phải Topbar:
   - Nhấn nút **`Reset Dữ liệu Mẫu`** để đưa `LocalStorage` về trạng thái sạch chuẩn mực:
     - Chỉ báo hiển thị **`LocalStorage • 20P/7Đ`** (20 phòng tầng 1–4 `101–403`, 4 hạng phòng, 13 dịch vụ phụ trợ, 7 đơn đặt phòng mẫu, 5 lượt lưu trú).
     - **Đồng hồ mô phỏng (`Giờ kiểm thử`)** về mốc mặc định: **`02/12/2026 14:35`**.
     - Sidebar bên trái hiển thị bộ đếm **Trạng thái 20 Phòng (`SMD-01`)**: `Trống sạch 12`, `Có khách 4` (`101`, `201`, `301`, `401`), `Trống bẩn 2` (`102`, `202`), `Đang dọn 1` (`103`), `Bảo trì 1` (`305`).
4. Mở sẵn cửa sổ Slide bảo vệ (`docs/04_Slide_Bao_Ve`) ở màn hình thứ hai hoặc tab bên cạnh để chuyển qua lại bằng `Alt + Tab` trong 1 giây.

---

### 1.2. Phân bổ Thời gian Tổng thể 10 Phút (3 phút Tổng quan + 7 phút Demo 5 Cụm)

| Mốc thời gian | Thời lượng | Người trình bày | Nội dung & Màn hình sử dụng |
| :---: | :---: | :--- | :--- |
| **`00:00 – 03:00`** | **3 phút 00 giây** | **Điều phối chung** *(Cường & Thành chia nhịp Slide 1–13)* | **Tổng quan Đề tài 8:** Bối cảnh & quy mô 20 phòng, Quy trình Lặp & Tăng trưởng, Khảo sát QloApps + Lễ tân, 12 `BR` & `NFR-01` Zero Double-Booking, Use Case Tổng quát (3 quan hệ bắt buộc), Kiến trúc 3 tầng & ERD 16 bảng. |
| **`03:00 – 04:25`** | **1 phút 25 giây** | **1. Đặng Phú Thành** *(Cụm 1)* | **Đặt phòng & Chống Overbooking:** Nhấn mạnh `DateRange [a, b)`, `<<include>>`/`<<extend>>`, `FOR UPDATE`; Demo Live `#screen-1` (áp mã `WELCOME10`, tạo giữ chỗ `15p`, bấm **`+16p`**), kiểm thử OTA & `#screen-2` (bậc phí hủy `BR-04` / quét No-show `18:15`). |
| **`04:25 – 06:00`** | **1 phút 35 giây** | **2. Nguyễn Trí Cường** *(Cụm 2)* | **Room Rack, Check-in, Đổi phòng & Công an:** Nhấn mạnh `Booking` vs `Stay`, `AD-01` 4 làn, `SMD-02`, Adapter Công an; Demo Live `#screen-3` (Room Rack nửa mở `[a, b)`), sang `#screen-4` chỉnh đồng hồ **`10:30`** Check-in `BK-202612-005` (`BR-06` Early `30%`), xem hạn `BR-10` `STAY-004` (`23:20` $\rightarrow$ `08:00`) & gửi Thông báo lưu trú. |
| **`06:00 – 07:25`** | **1 phút 25 giây** | **3. Võ Huỳnh Thanh Tâm** *(Cụm 3)* | **Dịch vụ Folio, Check-out & Thanh toán đa hình:** Nhấn mạnh Composition `Folio *-- FolioCharge`, Tổng quát hóa `Thanh toán`; Demo Live `#screen-5` (ghi `MB-03` vào `P.301`), sang `#screen-6` thử mốc **`13:30`** (`BR-07` Late `30%`), bật rồi tắt lỗi cổng thanh toán (`BR-12`), tất toán xuất Hóa đơn VAT. |
| **`07:25 – 08:40`** | **1 phút 15 giây** | **4. Nguyễn Hoài Quân** *(Cụm 4)* | **Buồng phòng (`SMD-01`) & Hồ sơ Khách (`UC-08`):** Nhấn mạnh tách `Room` khỏi `Booking`, chặn `CO_KHACH -> BAO_TRI`; Demo Live `#screen-7` bấm **`Báo Bảo trì`** trên phòng `Có khách` (bị chặn theo `BR-11`), dọn phòng `P.102`/`P.301` (`Trống bẩn` $\rightarrow$ `Đang dọn` $\rightarrow$ `Trống sạch`), xem tab Hồ sơ Khách (validate CCCD 12 số). |
| **`08:40 – 10:00`** | **1 phút 20 giây** | **5. Lê Anh Kiệt** *(Cụm 5)* | **Giá mùa (`BR-08`), Công suất (`UC-10`) & Kết luận:** Nhấn mạnh `PricingEngine`, Component Lollipop/Socket, 10 Usability Heuristics (`4,8/5,0`); Demo Live `#screen-8` xem Occupancy %, thử thêm `Season` trùng ngày (`SEASON_OVERLAP`), bấm 3 nút preset trong **Hộp công cụ `DateRange.overlaps()`** và chốt kết thúc. |

---

### 1.3. Kịch bản Chi tiết Từng Bước (Lời dẫn + Thao tác Chuột + Đồng hồ Mô phỏng)

#### Giai đoạn 0 (`00:00 – 03:00`): Tổng quan & Nền tảng Phân tích – Thiết kế *(Trình chiếu Slide)*
- **`00:00 – 01:00` (Thành):** Giới thiệu Nhóm 8 (5 thành viên, mỗi người phụ trách 1 cụm Use Case xuyên suốt từ Ch.3 đến Ch.6 & Demo). Nêu bài toán khách sạn quy mô vừa (mẫu **20 phòng `101–403`**, **4 hạng phòng**, **13 dịch vụ**) bán đa kênh Website – OTA – Quầy lễ tân và lý do chọn quy trình **Lặp & Tăng trưởng (Unified Process)** qua 3 vòng lặp.
- **`01:00 – 02:00` (Cường):** Trình bày kết quả khảo sát **QloApps** & phỏng vấn lễ tân (điểm thiếu của QloApps là Sơ đồ phòng theo ngày cho lễ tân và Thông báo lưu trú theo Luật Cư trú Việt Nam **trước 23:00 / sau 23:00 thì trước 08:00 sáng hôm sau**). Điểm qua **Use Case Tổng quát** (`uml/ch4_uc_tong_quat.puml`): đủ **8 tác nhân** (Tổng quát hóa `Khách` $\leftarrow$ `Khách lẻ`, `Khách đoàn`) và đúng **3 quan hệ bắt buộc** (`<<include>>`, `<<extend>>`, Tổng quát hóa).
- **`02:00 – 03:00` (Cường / Kiệt):** Chốt 3 trụ cột kỹ thuật của Đề tài 8: (1) Phân tách **`RoomType` vs `Room`** và **`Booking` vs `Stay`**; (2) Lớp giá trị **`DateRange`** nửa mở $[a, b)$ xuyên suốt đến câu SQL $a_1 < b_2 \land a_2 < b_1$ và khóa 2 lớp chống bán trùng **`NFR-01`**; (3) Hai Sơ đồ Trạng thái độc lập **`Room` (`SMD-01`)** & **`Booking` (`SMD-02`)** cùng Kiến trúc 3 tầng với 2 Adapter ngoài.  
  *Chuyển cảnh (`Alt + Tab`):* *"Sau đây, 5 thành viên sẽ trình bày phần phân tích cụm Use Case của mình kết hợp thao tác trực tiếp trên bản Web Demo chạy cục bộ với Đồng hồ mô phỏng thời gian."*

---

#### Giai đoạn 1 (`03:00 – 04:25`): Đặng Phú Thành — Cụm 1 (`#screen-1` & `#screen-2`)
- **Nói ngắn (20 giây):** *"Em phụ trách Cụm 1: Tìm & Đặt phòng trực tuyến/OTA, Áp mã khuyến mãi (`<<extend>>`) và Sửa/Hủy đặt phòng (`UC-01`, `UC-02`). Về mặt thiết kế, em dùng khoảng nửa mở `DateRange [a, b)` với hàm `overlaps()` (`a1 < b2 && a2 < b1`) và khóa dòng `SELECT ... FOR UPDATE` trên bảng `room_types` để chống bán trùng giữa Web, OTA và Lễ tân."*
- **Thao tác Demo Live (65 giây):**
  1. Tại **`#screen-1`**, giữ ngày mặc định hoặc chọn khoảng ngày mới (VD: `2026-12-10` $\rightarrow$ `2026-12-12`), bấm **`Tìm phòng trống`**. Chỉ cho Hội đồng thấy bảng phân rã giá từng đêm (`BR-08`) và số phòng trống từng hạng.
  2. Chọn hạng `Deluxe (DLX)`, nhập Tên/SĐT khách, gõ mã **`WELCOME10`** và bấm **`Áp dụng mã KM`** (`<<extend>>` giảm 10%).
  3. Bấm **`Tạo giữ chỗ (15p)`** $\rightarrow$ Hệ thống tạo đơn ở trạng thái **`TAM_GIU`** với `holdExpiresAt = 14:50` (`BR-03`).
  4. *(Tùy chọn trình diễn nhanh)* Bấm nút **`+16p`** trên thanh **Đồng hồ mô phỏng** Topbar (giờ nhảy lên `14:51`), sau đó bấm **`Xác nhận thanh toán đặt cọc`** $\rightarrow$ Hệ thống từ chối với mã lỗi **`HOLD_EXPIRED`** và tự hủy đơn để nhả quỹ phòng! Hoặc bấm **`Xác nhận thanh toán đặt cọc`** trước khi tua `+16p` để chuyển thành công sang **`DA_XAC_NHAN`**.
  5. Chuyển nhanh sang **`#screen-2`**, chỉ vào nút **`Hủy đặt phòng`** (xem modal bậc phí hủy `BR-04`: $\ge 7$ ngày hoàn 100%, $3\text{–}6$ ngày phạt 50%, $<3$ ngày phạt 100%) và nút **`Quét quá hạn 15p & No-show (18:00)`** (`BR-05`). *(Nhấn **`Reset Dữ liệu Mẫu`** hoặc để Cường tiếp nối trên dữ liệu sạch).*

---

#### Giai đoạn 2 (`04:25 – 06:00`): Nguyễn Trí Cường — Cụm 2 (`#screen-3` Room Rack & `#screen-4`)
- **Nói ngắn (20 giây):** *"Em phụ trách Cụm 2: Nghiệp vụ Lễ tân gồm Nhận phòng (`UC-03`), Đổi phòng (`UC-04`), Sơ đồ Hoạt động 4 làn `AD-01`, Sơ đồ Trạng thái `Booking` (`SMD-02`) và 2 bộ Adapter cho OTA & Công an. Điểm cốt lõi là khi Đặt phòng (`Booking`) chỉ giữ `RoomType`, đến lúc Nhận phòng (`Stay`) mới gán `Room` cụ thể đang `Trống sạch`."*
- **Thao tác Demo Live (75 giây):**
  1. Bấm vào **`#screen-3` — Sơ đồ Phòng theo Ngày (Room Rack)** *(Trọng tâm Đề tài 8)*:
     - Chỉ ra ma trận **20 phòng `101–403`** chia 4 tầng, **5 mã màu chuẩn `SMD-01`** (`Trống sạch` xanh ngọc, `Có khách` xanh dương, `Trống bẩn` cam, `Đang dọn` tím, `Bảo trì` đỏ) và cột cuối tuần `CT ×1.2`.
     - Chỉ vào dải **Đơn chờ xếp phòng (`BR-02`)** phía trên (`BK-202612-005` hạng `Deluxe`, `BK-202612-006` hạng `Superior ×2`) và giải thích thanh lưu trú biểu diễn khoảng nửa mở **`[a, b)`**: khách trả trưa ngày `04/12` và khách nhận chiều `04/12` đứng sát mép nhau không chồng đè.
  2. Chuyển sang **`#screen-4` — Nhận phòng, Đổi phòng & Lưu trú**:
     - Trên Topbar, chọn **Mốc nhanh... $\rightarrow$ `10:30 — Early 30% (BR-06)`**.
     - Chọn đơn `BK-202612-005` (`Phạm Minh Thư`, hạng `Deluxe`), chỉ vào lưới phòng thấy `P.301` (`Có khách`) và `P.305` (`Bảo trì`) bị khóa mặc định (`BR-11`), chọn **`P.302`** (`Trống sạch`), hệ thống tự động tính sẵn **Phụ thu Early Check-in 30%** trên bảng xem trước.
     - Kiểm tra số CCCD 12 số (`079302098765`), bấm **`Xác nhận Nhận phòng (Check-in)`**.
  3. Chuyển sang tab **`2. Đổi phòng & Khai báo Lưu trú (BR-10)`**:
     - Chỉ vào bảng Khai báo Lưu trú: **`STAY-004` (`P.401`)** có giờ nhận `01/12 23:20` ($\ge 23:00$) nên hạn pháp lý tự tính là **`02/12 08:00` sáng hôm sau** (cảnh báo quá hạn), còn **`STAY-003` (`P.301`)** nhận `14:30` nên hạn là **`02/12 23:00`**.
     - Bấm **`Gửi Thông báo Lưu trú`** cho `STAY-003` (`P.301`) $\rightarrow$ `PoliceResidenceAdapter` chuyển `Stay + Guest` sang XML và trả về mã xác nhận `CA-HCM-...`.
     - *(Nếu còn 10 giây)* Chỉ vào form **1. Đổi phòng (`UC-04`)** giải thích chọn phòng mới `TRONG_SACH`, phòng cũ chuyển `TRONG_BAN` và tự tính chênh lệch `ROOM_DIFF` nếu đổi khác hạng.

---

#### Giai đoạn 3 (`06:00 – 07:25`): Võ Huỳnh Thanh Tâm — Cụm 3 (`#screen-5` & `#screen-6`)
- **Nói ngắn (20 giây):** *"Em phụ trách Cụm 3: Ghi dịch vụ phát sinh (`UC-05`), Trả phòng & Thanh toán (`UC-06`). Thiết kế nổi bật là quan hệ Composition `Folio 1 *-- 0..* FolioCharge` (đóng băng đơn giá khi ghi), nguyên tắc GRASP Creator và Tổng quát hóa Use Case `Thanh toán` thành `Thanh toán thẻ`, `Chuyển khoản`, `Tiền mặt`."*
- **Thao tác Demo Live (65 giây):**
  1. Tại **`#screen-5` — Ghi Dịch vụ Phát sinh (Folio)**:
     - Chọn lượt lưu trú `STAY-003 (P.301 — Johnathan Miller)`.
     - Nhấn chọn nhanh dịch vụ **`[MB-03] Bia lon cao cấp (50.000đ)`** (trong danh mục **13 dịch vụ**), nhập số lượng `2`, bấm **`Thêm vào Folio`**.
     - Chỉ vào bảng kê `FL-003` bên phải: dòng `FolioCharge` mới cộng thêm `100.000 VNĐ`, `balanceDue` tăng ngay từ `300.000` lên `400.000 VNĐ`.
  2. Bấm nút **`Trả phòng & Thanh toán →`** để nhảy thẳng sang **`#screen-6`**:
     - Bấm nút thử nhanh **`13:30 (Muộn 30%)`** ở khu vực chọn giờ Check-out (`BR-07`) $\rightarrow$ Bảng kê `Folio` lập tức tự tính thêm dòng **Phụ thu trả phòng muộn 30%** dựa trên giá đêm cuối.
     - Tick thử ô **`Mô phỏng lỗi cổng thanh toán (BR-12)`**, chọn **`Thanh toán thẻ`** và bấm **`Xác nhận Trả phòng & Xuất Hóa đơn`** $\rightarrow$ Hệ thống báo lỗi `FAILED` và **từ chối trả phòng**, giữ nguyên `P.301` ở trạng thái `Có khách` (tuân thủ `BR-12`).
     - Bỏ tick mô phỏng lỗi, chọn **`Chuyển khoản`** (hoặc **`Tiền mặt`** nhập tiền khách đưa), bấm **`Xác nhận Trả phòng & Xuất Hóa đơn`** $\rightarrow$ `balanceDue` về **`0`**, xuất **Hóa đơn VAT (`HD-...`)** và `P.301` chuyển sang **`Trống bẩn` (`TRONG_BAN`)**.

---

#### Giai đoạn 4 (`07:25 – 08:40`): Nguyễn Hoài Quân — Cụm 4 (`#screen-7`)
- **Nói ngắn (20 giây):** *"Em phụ trách Cụm 4: Quản lý Buồng phòng (`UC-07`) và Hồ sơ Khách lưu trú (`UC-08`). Trọng tâm là tách riêng Sơ đồ Trạng thái `SMD-01 Room` độc lập với `Booking`, ghi nhật ký `housekeeping_logs`, nghiêm cấm chuyển trực tiếp phòng `Có khách` sang `Bảo trì` và chuẩn hóa xác thực CCCD/Passport phục vụ Luật Cư trú."*
- **Thao tác Demo Live (55 giây):**
  1. Tại **`#screen-7` — Tab `1. Buồng phòng (Housekeeping Board)`**:
     - Bấm **`Báo Bảo trì`** trên phòng đang **`Có khách`** (VD: `P.101`) $\rightarrow$ Hệ thống **chặn ngay** theo `UC-07 (3c)` / `BR-11` và nhắc *"Vui lòng yêu cầu Lễ tân thực hiện Đổi phòng (UC-04) trước khi bảo trì"*.
     - Chọn phòng **`P.301`** (vừa trả phòng sang `Trống bẩn`) hoặc `P.102`: bấm **`Bắt đầu dọn`** (`TRONG_BAN` $\rightarrow$ `DANG_DON`), sau đó bấm **`Hoàn tất dọn`** (`DANG_DON` $\rightarrow$ `TRONG_SACH`). Chỉ vào bảng **Nhật ký buồng phòng (`housekeeping_logs`)** bên dưới vừa ghi đủ 2 dòng chuyển trạng thái.
  2. Chuyển sang **Tab `2. Hồ sơ Khách lưu trú (Guest)`**:
     - Nhấn **`Lịch sử`** của khách `Nguyễn Văn An` để xem lịch sử `Booking`/`Stay`.
     - Nhấn **`+ Tạo khách mới`**, thử gõ sai số CCCD (VD: `12345`) $\rightarrow$ Hệ thống báo lỗi **Inline Validation** yêu cầu đúng 12 chữ số (`validateGuestIdentity()`), bảo toàn dữ liệu đang nhập.

---

#### Giai đoạn 5 (`08:40 – 10:00`): Lê Anh Kiệt — Cụm 5 (`#screen-8`) & Tổng kết
- **Nói ngắn (20 giây):** *"Em phụ trách Cụm 5: Cấu hình giá theo mùa/cuối tuần (`UC-09`), Báo cáo công suất (`UC-10`), Sơ đồ Kiến trúc/Thành phần/Triển khai và Đánh giá 10 Usability Heuristics (đạt `4,8/5,0`). Công thức `BR-08` tính riêng từng đêm qua ranh giới mùa và cuối tuần, còn khoảng ngày của `Season` được chống chồng lấn ở cả tầng ứng dụng lẫn GiST Exclusion trong PostgreSQL."*
- **Thao tác Demo Live (60 giây):**
  1. Tại **`#screen-8` — Giá theo Mùa & Báo cáo Công suất**:
     - Chỉ vào 4 thẻ KPI trên cùng: **Tỷ lệ lấp đầy (`Occupancy Rate %`)**, **Tổng doanh thu phòng**, **Doanh thu dịch vụ** và **Tỷ lệ Hủy & No-show**, cùng bảng chi tiết theo hạng phòng và phương thức thanh toán.
     - Kéo xuống mục **Cấu hình Mùa giá (`Season`)**: thử nhập khoảng ngày `2026-12-10` $\rightarrow$ `2026-12-20` và bấm **`Thêm mùa giá`** $\rightarrow$ Hệ thống chặn ngay với mã lỗi **`SEASON_OVERLAP`** vì trùng với `Mùa thấp điểm Thu - Đông` (`[2026-11-01, 2026-12-15)`).
     - Cuộn xuống **Hộp công cụ Kiểm thử nhanh `DateRange.overlaps()`**:
       - Bấm preset **`Chạm biên (Check-out = Check-in)`** (`[10/12, 12/12)` vs `[12/12, 15/12)`) $\rightarrow$ Hiển thị **`FALSE (Không chồng lấn)`**.
       - Bấm preset **`Chồng lấn 1 phần`** $\rightarrow$ Hiển thị **`TRUE (Có chồng lấn)`**.
  2. **Câu chốt kết thúc (`09:50 – 10:00`):** *"Trên đây là toàn bộ phần phân tích, thiết kế hướng đối tượng và bản Web Demo chạy kiểm chứng của Nhóm 8 cho Đề tài Khách sạn. Nhóm em xin trân trọng lắng nghe nhận xét và câu hỏi phản biện từ Hội đồng ạ."*

> [!NOTE]
> **Phương án dự phòng nếu Hội đồng cho phép trình bày 12–15 phút:** Mỗi thành viên được cộng thêm 30–45 giây để trình diễn thêm: (1) Thành bấm **`Mô phỏng Đặt từ OTA`** trên `#screen-1` để gây lỗi `INSUFFICIENT_INVENTORY` khi hết phòng và thử mốc **`18:15 — Quá hạn No-show`** trên `#screen-2`; (2) Cường bật checkbox **`Mô phỏng lỗi kết nối cổng Công an`** trên `#screen-4` để chứng minh lỗi mạng không làm kẹt Check-in; (3) Kiệt chỉnh hệ số cuối tuần trên `RatePlan` và kiểm tra cập nhật giá trên `#screen-1`.

---

## PHẦN 2. 6 CÂU HỎI PHẢN BIỆN TRỌNG TÂM CỦA HỘI ĐỒNG (`INSTRUCTION.md` §5)

Đây là **6 câu hỏi cốt lõi** được nêu trực tiếp trong `INSTRUCTION.md` §5 và đã được cài cắm xuyên suốt trong Chương 4, 5, 6. Bất kỳ thành viên nào trong Nhóm 8 cũng phải nắm chắc để hỗ trợ lẫn nhau khi Hội đồng hỏi chéo.

---

### Câu hỏi 1: Vì sao khi Đặt phòng (`Booking`) chỉ gắn với Loại phòng (`RoomType`) mà chưa gán cứng Phòng cụ thể (`Room`), đến khi Nhận phòng (`Stay`) mới gán `Room`?

- **Đáp án chuẩn mực (trả lời miệng 45 giây):**
  > Dạ thưa thầy/cô, việc tách `Booking` giữ chỗ theo `RoomType` và chỉ gán `Room` vật lý cụ thể khi tạo `Stay` lúc Check-in giải quyết **2 vấn đề sống còn** của vận hành khách sạn:
  > 1. **Tối ưu xếp phòng & chống phân mảnh lịch trống:** Nếu gán cứng số phòng ngay lúc đặt trước nhiều tuần (VD: khách A khóa `P.301` từ `10–12/12`, khách B khóa `P.302` từ `12–15/12`), một khách C muốn đặt xuyên qua `11–13/12` sẽ bị từ chối oan dù khách sạn vẫn còn trống mỗi đêm ít nhất 1 phòng cùng hạng `Deluxe`. Chỉ giữ chỗ theo tổng quỹ `RoomType` giúp lễ tân ghép lịch linh hoạt như xếp khối.
  > 2. **Chịu lỗi sự cố vật lý và trả phòng muộn:** Trước ngày khách đến, một phòng bất kỳ có thể đột ngột hỏng điều hòa phải chuyển sang `BAO_TRI` (như `P.305` trong dữ liệu mẫu) hoặc khách đang ở xin gia hạn/trả muộn (`BR-07`). Nhờ chưa khóa cứng số phòng trong `Booking`, lễ tân chủ động gán một phòng `TRONG_SACH` khác cùng hạng lúc Check-in mà không làm phá vỡ đơn đặt phòng đã xác nhận.

- **Dẫn chứng Sơ đồ, CSDL & Mã nguồn:**
  - **Sơ đồ UML:** `uml/ch5_class_analysis.puml` (`RoomType "1" -- "0..*" Booking`, `RoomType "1" -- "1..*" Room`, `Booking "1" -- "0..*" Stay`, `Stay "0..*" -- "1" Room`); `docs/chuong_5_phan_tich.md` Mục 5.1.2 (dòng 36–44) và Hộp giải thích Câu hỏi 1 (dòng 120–124).
  - **CSDL (`database/schema.sql`):**
    - Bảng `bookings` (dòng 131–151) **chỉ có** cột `room_type_id UUID NOT NULL` và `room_quantity INT NOT NULL`, hoàn toàn **không có** `room_id`.
    - Bảng `stays` (dòng 156–174) **mới có** cột `room_id UUID NOT NULL REFERENCES rooms(room_id)`.
  - **Mã nguồn (`demo-web/`):**
    - `BookingService.createBooking()` (`BookingService.js` dòng 302–457) chỉ kiểm tra tồn kho theo `roomTypeId` và tạo đơn `Booking`.
    - `StayService.checkIn()` (`StayService.js` dòng 255–457) nhận tham số `roomId` cụ thể, xác thực `room.status === RoomStatus.TRONG_SACH` (dòng 293) và `this.isRoomAvailable(state, roomId, bookingRange)` (dòng 302).
    - Trong `SeedData.js`, `BK-005` (`BK-202612-005`) và `BK-006` (`BK-202612-006`) đang ở trạng thái `DA_XAC_NHAN` nên chưa có `Stay` và nằm ở dải **"Đơn chờ xếp phòng (`BR-02`)"** trên Màn hình 3 (`#screen-3`).

---

### Câu hỏi 2: Vì sao kiểm tra khoảng ngày lưu trú dùng khoảng nửa mở $[a, b)$ thay vì đoạn đóng $[a, b]$?

- **Đáp án chuẩn mực (trả lời miệng 45 giây):**
  > Dạ thưa thầy/cô, theo mẫu **Martin Fowler Range**, khoảng nửa mở $[a, b)$ (bao gồm đêm $a$, không bao gồm ngày $b$) phản ánh đúng bản chất lưu trú theo đêm và khung giờ bàn giao phòng của khách sạn:
  > - Giờ trả phòng chuẩn của khách trước là **trước 12:00 trưa ngày $b$** (`BR-07`), còn giờ nhận phòng chuẩn của khách sau là **từ 14:00 chiều cùng ngày** (`BR-06`), khoảng `12:00–14:00` để buồng phòng dọn từ `TRONG_BAN` $\rightarrow$ `DANG_DON` $\rightarrow$ `TRONG_SACH`.
  > - Nếu dùng đoạn đóng $[10/12, 12/12]$ và $[12/12, 15/12]$, hai đơn giao nhau tại ngày `12/12` nên bị hệ thống báo trùng sai, làm mất trắng 1 đêm doanh thu mỗi lần luân chuyển khách và tính sai số đêm ($b - a + 1$).
  > - Khi dùng khoảng nửa mở $[a_1, b_1)$ và $[a_2, b_2)$, điều kiện chồng lấn $(a_1 < b_2) \land (a_2 < b_1)$ với $[10/12, 12/12)$ và $[12/12, 15/12)$ cho ra: $10/12 < 15/12$ *(Đúng)* $\land$ $12/12 < 12/12$ *(Sai)* $\Rightarrow$ **KHÔNG trùng**, đồng thời số đêm luôn bằng chính xác $b - a$.

- **Dẫn chứng Sơ đồ, CSDL & Mã nguồn:**
  - **Sơ đồ & Tài liệu:** `uml/ch5_class_analysis.puml` (Value Object `DateRange` có `includes(date)`, `overlaps(other)`, `getNights()`), `uml/ch6_erd_database.puml`, `docs/chuong_6_thiet_ke.md` Mục 6.1.3 (dòng 67–86, kiểm chứng 4 trường hợp bằng Định luật De Morgan).
  - **CSDL (`database/schema.sql`):**
    - Ràng buộc `CHECK (check_in_date < check_out_date)` trên `bookings` (dòng 146) và `stays` (dòng 166).
    - Kiểu `daterange(check_in_date, check_out_date, '[)')` (ký hiệu `'[)'` = đóng trái, mở phải) trong `excl_stays_no_room_overlap` (dòng 168–173) và `excl_seasons_no_overlap` (dòng 37–38).
    - Điều kiện truy vấn SQL mẫu (dòng 429): `AND (:req_in < b.check_out_date AND b.check_in_date < :req_out)`.
  - **Mã nguồn (`demo-web/src/domain/DateRange.js`):**
    - `constructor` (dòng 124): chặn `if (normalizedStart >= normalizedEnd)`.
    - `includes(date)` (dòng 141–144): `return target >= this.startDate && target < this.endDate;`.
    - `overlaps(other)` (dòng 153–163): `return this.startDate < otherRange.endDate && otherRange.startDate < this.endDate;`.
    - Minh họa trực quan ngay trên **`#screen-3` (Room Rack)** (thanh lưu trú ranh giới `[a, b)`) và **Hộp kiểm thử nhanh** trên **`#screen-8`**.

---

### Câu hỏi 3: Vì sao không chọn `<<include>>` cho "Áp dụng mã khuyến mãi" hay `<<extend>>` cho "Kiểm tra phòng trống"?

- **Đáp án chuẩn mực (trả lời miệng 45 giây):**
  > Dạ thưa thầy/cô, theo chuẩn UML 2.5.1, sự khác biệt nằm ở **tính bắt buộc hay tùy chọn** và **hướng phụ thuộc**:
  > 1. **`Áp dụng mã khuyến mãi` phải là `<<extend>>` vào `Đặt phòng`:** Bởi vì Use Case `Đặt phòng` vẫn hoàn tất đầy đủ và hợp lệ khi khách *không có* mã khuyến mãi. Hành vi giảm giá chỉ kích hoạt **có điều kiện** tại Extension Point `Áp dụng khuyến mãi` khi `[Khách có nhập mã khuyến mãi]`. Nếu dùng `<<include>>`, ta vô tình ép buộc 100% đơn đặt phòng đều phải qua bước áp mã khuyến mãi — sai nghiệp vụ thực tế.
  > 2. **`Kiểm tra phòng trống` phải là `<<include>>` từ `Đặt phòng` và `Đổi phòng`:** Bởi vì kiểm tra quỹ phòng trống là bước **bắt buộc phải thực hiện thành công** trong mọi lần đặt phòng hoặc đổi phòng và được dùng chung ở hai Use Case đó. Nếu dùng `<<extend>>` (tùy chọn), hệ thống sẽ cho phép đặt hoặc đổi phòng mà không kiểm tra còn phòng hay không, dẫn đến bán trùng phòng (Overbooking). Cũng không dùng Tổng quát hóa vì `Kiểm tra phòng trống` chỉ là bước con (*part-of*), không phải biến thể (*is-a*) của `Đặt phòng`.

- **Dẫn chứng Sơ đồ & Mã nguồn:**
  - **Sơ đồ UML:**
    - `uml/ch4_uc_tong_quat.puml` (dòng 56, 111–113): `UC_DatPhong ..> UC_KiemTraPhong : <<include>>`, `UC_DoiPhong ..> UC_KiemTraPhong : <<include>>`, và `UC_DatPhong <.. UC_KhuyenMai : <<extend>>` *(chú ý chiều mũi tên từ Use Case mở rộng trỏ ngược vào `Đặt phòng`)*.
    - `uml/ch4_uc_cum_1.puml` (dòng 52, 75–77) và `uml/ch4_uc_cum_2.puml` (dòng 73).
    - `docs/chuong_4_mo_hinh_hoa_yeu_cau.md` Mục 4.1.3 & Hộp giải thích Câu hỏi 3 (dòng 32–52).
  - **Mã nguồn (`demo-web/src/domain/`):**
    - Trong `BookingService.createBooking()` (`BookingService.js` dòng 353–373), hàm `this.getAvailableCount(...)` luôn chạy vô điều kiện trước mọi bước tiếp theo; còn đoạn kiểm tra `promoCode` (dòng 379–399) chỉ kích hoạt bên trong `if (rawPromoCode && ...)` (tương ứng nhánh `opt` trên `SD-01` và `PricingEngine.calculateBookingQuote` dòng 345–363 `if (hasPromoInput)`).

---

### Câu hỏi 4: Lớp nào chịu trách nhiệm `isAvailable(range)` theo GRASP và vì sao?

- **Đáp án chuẩn mực (trả lời miệng 45 giây):**
  > Dạ thưa thầy/cô, theo nguyên lý **GRASP Information Expert** (kết hợp **Pure Fabrication**, **Low Coupling** và **High Cohesion**), nhóm không dồn trách nhiệm này cho một lớp duy nhất mà **phân tách thành 2 cấp độ** khớp với mô hình `Booking` $\rightarrow$ `Stay`:
  > 1. **Ở giai đoạn Đặt phòng (`Booking` — `UC-01`, `UC-02`):** Trách nhiệm thuộc về **`RoomType.getAvailableCount(range)`** (phối hợp với dịch vụ điều phối `AvailabilityService` ở vai trò **Pure Fabrication** để đặt khóa transaction). Lý do: `RoomType` là **Information Expert** nắm tổng số phòng hoạt động (`totalActiveRooms`) và liên kết `1 — 0..*` tới tập hợp các `Booking` giữ chỗ của hạng phòng đó để kiểm tra `booking.period.overlaps(range)`. Lớp `Room` vật lý lúc này không biết các `Booking` chưa gán phòng.
  > 2. **Ở giai đoạn Nhận phòng / Đổi phòng (`Stay` — `UC-03`, `UC-04`):** Trách nhiệm thuộc về **`Room.isAvailable(range)`**. Lý do: lúc gán phòng vật lý cụ thể (VD: `P.301`), chính đối tượng `Room` là **Information Expert** duy nhất nắm trực tiếp trạng thái buồng tức thời (`status == TRONG_SACH`, loại bỏ `BAO_TRI`, `TRONG_BAN`) và danh sách các `Stay` đang gắn với phòng đó (`actualPeriod.overlaps(range)`).

- **Dẫn chứng Sơ đồ, CSDL & Mã nguồn:**
  - **Sơ đồ & Tài liệu:** `docs/chuong_5_phan_tich.md` Mục 5.2.3 (dòng 132–178 — bảng so sánh 3 phương án `Room` vs `RoomType` vs `BookingController/AvailabilityService` theo 4 tiêu chí GRASP), `uml/ch4_seq_booking_deposit.puml` (`SD-01`), `uml/ch4_seq_checkin.puml` (`SD-02`), `uml/ch4_seq_change_room.puml` (`SD-04`).
  - **CSDL (`database/schema.sql`):**
    - Cấp độ 1 (dòng 415–433): Truy vấn trên `room_types rt LEFT JOIN bookings b` tính `(rt.total_active_rooms - COALESCE(SUM(b.room_quantity), 0))`.
    - Cấp độ 2 (dòng 482–493): Truy vấn trên `rooms r` kiểm tra `r.status = 'TRONG_SACH'` và `NOT EXISTS (SELECT 1 FROM stays s ...)`.
  - **Mã nguồn (`demo-web/src/domain/`):**
    - `BookingService.getAvailableCount()` (`BookingService.js` dòng 266–292) đếm `activeRoomsCount` của `RoomType` trừ tổng `roomQuantity` các `Booking` chồng lấn.
    - `StayService.isRoomAvailable()` (`StayService.js` dòng 209–237) kiểm tra `room.status !== RoomStatus.TRONG_SACH` và không có `Stay` đang hoạt động (`isStayActive(stay)`) chồng lấn `DateRange`.

---

### Câu hỏi 5: Làm sao ngăn chặn bán trùng phòng khi khách trên Website, khách trên Agoda/Booking.com (OTA) và Lễ tân tại quầy cùng bấm đặt căn phòng trống cuối cùng ở cùng một giây?

- **Đáp án chuẩn mực (trả lời miệng 50 giây):**
  > Dạ thưa thầy/cô, để bảo đảm yêu cầu phi chức năng **`NFR-01` (Zero Double-Booking — tỷ lệ trùng 0%)**, hệ thống thiết kế **1 điểm hội tụ giao dịch duy nhất** và **cơ chế bảo vệ 2 lớp tại tầng CSDL**:
  > - **Hội tụ 1 dịch vụ nguồn duy nhất:** Dù yêu cầu đến từ Website, Webhook của OTA (qua `OtaChannelAdapter`) hay Lễ tân tại quầy, tất cả đều đi vào cùng một hàm nghiệp vụ tạo `Booking` chạy trong **ACID Transaction** trên CSDL PostgreSQL trung tâm.
  > - **Lớp bảo vệ 1 (Mức Đặt chỗ `bookings` — Khóa bi quan `FOR UPDATE` trên `room_types`):** Ngay khi mở Transaction, hệ thống giải phóng các đơn `TAM_GIU` quá hạn 15 phút, rồi chạy **`SELECT ... FROM room_types WHERE room_type_id = :id FOR UPDATE`**. Khi 3 kênh cùng bấm ở cùng 1 giây, PostgreSQL chỉ cấp khóa ghi cho **1 giao dịch đến trước**; 2 giao dịch còn lại phải xếp hàng chờ vài mili-giây. Giao dịch đầu tiên thấy còn 1 phòng, chèn `Booking` ở trạng thái `TAM_GIU` (`15 phút` theo `BR-03`) rồi `COMMIT` và đồng bộ lại tồn kho (`0`) lên OTA. Khi khóa mở, 2 giao dịch sau đếm lại thấy `available_count = 0` và bị từ chối hợp lệ. *(Khóa trên bảng cha `room_types` thay vì `bookings` để chặn triệt để lỗi Phantom Read ở mức cô lập `READ COMMITTED`).*
  > - **Lớp bảo vệ 2 (Mức Phòng vật lý `stays` — Ràng buộc GiST Exclusion):** Ràng buộc **`EXCLUDE USING gist (room_id WITH =, daterange(check_in_date, check_out_date, '[)') WITH &&) WHERE (check_out_time IS NULL)`** bảo đảm ở mức nhân CSDL không thể gán cùng 1 phòng vật lý cho 2 lượt `Stay` trùng ngày dù 2 lễ tân bấm Check-in cùng mili-giây.

- **Dẫn chứng Sơ đồ, CSDL & Mã nguồn/Kiểm thử:**
  - **Sơ đồ & Tài liệu:** `docs/chuong_6_thiet_ke.md` Mục 6.1.4 & Hộp giải thích Câu hỏi 5 (dòng 136–205), `uml/ch6_component.puml`, `uml/ch4_seq_booking_deposit.puml`.
  - **CSDL (`database/schema.sql`):**
    - Khối Transaction 4 bước (dòng 439–476): `UPDATE` quá hạn 15p $\rightarrow$ `SELECT ... FROM room_types WHERE room_type_id = :id FOR UPDATE` $\rightarrow$ kiểm tra `available_count` với `:req_in < b.check_out_date AND b.check_in_date < :req_out` $\rightarrow$ `INSERT` `'TAM_GIU'` + `COMMIT`.
    - Ràng buộc `excl_stays_no_room_overlap` trên bảng `stays` (dòng 168–173).
  - **Mã nguồn & Kiểm thử tải (`demo-web/`):**
    - `BookingService.createBooking()` (dòng 353–373) và `BookingService.syncFromOta()` (dòng 847–922) dùng chung 1 hàm kiểm tra quỹ phòng.
    - Bài test tải **`demo-web/tests/booking_stay.test.js` (dòng 694–755)**: giả lập **50 yêu cầu đồng thời** từ OTA (`Booking.com`/`Agoda`), `Website` và `Quầy lễ tân` cùng tranh 1 phòng `Family Suite` cuối cùng (`RT-FAM`) $\Rightarrow$ Kết quả thực tế: **`1` yêu cầu thành công (`fulfilled`), `49` yêu cầu bị từ chối với mã `INSUFFICIENT_INVENTORY` (`rejected`)**, số phòng còn lại bằng `0`.

---

### Câu hỏi 6: Vì sao cần dùng mẫu thiết kế Adapter cho OTA và Hệ thống thông báo lưu trú của cơ quan công an?

- **Đáp án chuẩn mực (trả lời miệng 45 giây):**
  > Dạ thưa thầy/cô, nhóm áp dụng mẫu **GoF Object Adapter** (kết hợp nguyên tắc **GRASP Protected Variations**, **Indirection** và **Dependency Inversion — DIP**) để cô lập lõi nghiệp vụ khách sạn khỏi các hệ thống ngoài biến động khó lường:
  > 1. **Hệ thống ngoài khác biệt về giao thức và hay thay đổi:** Kênh OTA như Booking.com dùng JSON Webhook (đặt tên trường `arrivalDate`, `roomCode`), Agoda dùng XML; còn Cổng thông báo lưu trú Bộ Công an yêu cầu cấu trúc XML/JSON riêng (`<ResidenceDeclaration>`, `facilityCode`). Cả hai đều nằm ngoài quyền kiểm soát của khách sạn và có thể đổi phiên bản API bất kỳ lúc nào.
  > 2. **Bảo vệ lõi Domain không bị sửa đổi (`NFR-06`):** Nhờ tách giao diện cổng chuẩn ở tầng lõi là **`IOtaChannelGateway`** và **`IResidenceDeclarationGateway`**, các dịch vụ lõi như `BookingService` và `StayService` chỉ giao tiếp qua đối tượng chuẩn `DateRange`, `Booking`, `Stay`, `Guest`. Khi thêm kênh OTA mới (VD: Traveloka) hoặc Bộ Công an nâng cấp API, ta chỉ viết thêm/sửa lớp Adapter ở tầng Infrastructure (`BookingComOtaAdapter`, `AgodaOtaAdapter`, `PoliceResidencePortalAdapter`) mà **không sửa 0 dòng nào ở tầng Domain**.
  > 3. **Dễ kiểm thử độc lập (Mocking):** Khi demo offline trên lớp hoặc chạy Unit Test, nhóm thay bằng Mock Adapter (`OtaChannelAdapter.js`, `PoliceResidenceAdapter.js`) để giả lập nhận đơn OTA hoặc Timeout Cổng Công an mà không cần kết nối Internet thật.

- **Dẫn chứng Sơ đồ & Mã nguồn:**
  - **Sơ đồ & Tài liệu:** `uml/ch5_class_design.puml` (cột Infrastructure phải), `uml/ch6_architecture.puml`, `uml/ch6_component.puml` (dòng 103–116), `uml/ch4_seq_checkin.puml` (`SD-02`), `uml/ch6_collab_checkin.puml` (`CD-02`), `docs/chuong_6_thiet_ke.md` Mục 6.3.2 & Hộp giải thích Câu hỏi 6 (dòng 264–299).
  - **Mã nguồn (`demo-web/src/domain/`):**
    - `OtaChannelAdapter.js`: `normalizeChannel()` (dòng 34–47), `mapPayloadToBookingRequest()` (dòng 56–147) chuyển `arrivalDate`/`departureDate` & `roomTypeCode` sang `DateRange` & `roomTypeId` nội bộ, và `syncAvailability()` (dòng 158–175).
    - `PoliceResidenceAdapter.js`: `toPoliceXmlPayload()` (dòng 43–66) đóng gói XML `<ResidenceDeclaration>` và `submitDeclaration()` / `declareResidence()` (dòng 79–138) trả về `ackCode` (`CA-HCM-YYYYMMDD-XXX`) hoặc lỗi có kiểm soát khi `simulateFailure = true`.

---

## PHẦN 3. BỘ CÂU HỎI & ĐÁP ÁN VẤN ĐÁP RIÊNG THEO CỤM (5 THÀNH VIÊN)

---

### 3.1. Cụm 1 — Đặng Phú Thành (`3124411275`)
> **Phạm vi bảo vệ:** `UC-01`, `UC-02`, `uml/ch4_uc_cum_1.puml`, `AD-02`, `SD-01`, `SD-06`, `CD-01`, `DateRange`, `RoomType`, `Booking`, `PromotionCode`, Màn hình `#screen-1` & `#screen-2`.

#### Câu 1.1: Trong `uml/ch4_uc_cum_1.puml`, vì sao `Áp dụng mã khuyến mãi` dùng `<<extend>>`, `Kiểm tra phòng trống` dùng `<<include>>`, còn `Đồng bộ đặt phòng OTA` lại nối với `Đặt phòng` bằng `<<include>>`?
- **Đáp án chuẩn:**
  - `Đặt phòng ..> Kiểm tra phòng trống : <<include>>`: Mọi đơn đặt phòng (trực tuyến hay tại quầy) bắt buộc phải kiểm tra quỹ phòng trống trước khi giữ chỗ, nên `Kiểm tra phòng trống` là bước bắt buộc được bao gồm (`<<include>>`) vào `Đặt phòng`.
  - `Áp dụng mã khuyến mãi ..> Đặt phòng : <<extend>>`: Khách không có mã khuyến mãi vẫn đặt phòng bình thường; hành vi giảm giá chỉ kích hoạt có điều kiện tại Extension Point `Áp dụng khuyến mãi` khi `[Khách có nhập mã khuyến mãi]`. Lưu ý chiều mũi tên trong UML đi từ Use Case mở rộng trỏ vào Use Case gốc (`UC_DatPhong <.. UC_KhuyenMai`).
  - `Đồng bộ đặt phòng OTA ..> Đặt phòng : <<include>>` *(dòng 78 `uml/ch4_uc_cum_1.puml`: `UC_DatPhong <.. UC_DongBoOTA : <<include>>`)*: Khi kênh OTA đẩy đơn đặt về hệ thống, ca sử dụng `Đồng bộ đặt phòng OTA` bắt buộc phải thực thi lại toàn bộ quy trình kiểm tra quỹ phòng và ghi nhận đơn của `Đặt phòng` (trong `BookingService.syncFromOta()` dòng 870 gọi trực tiếp `this.createBooking(state, mapped, nowStr)`) để bảo đảm đơn OTA chịu chung luật chống bán trùng phòng `NFR-01`.

#### Câu 1.2: Chứng minh công thức chồng lấn khoảng ngày nửa mở $[a_1, b_1)$ và $[a_2, b_2)$ bằng toán học, và khi khách `Sửa đặt phòng (UC-02)` thì tránh tự xung đột với chính đơn đang sửa bằng cách nào?
- **Đáp án chuẩn:**
  - **Chứng minh công thức (Định luật De Morgan — `chuong_6_thiet_ke.md` Mục 6.1.3):** Hai khoảng nửa mở $I_1 = [a_1, b_1)$ và $I_2 = [a_2, b_2)$ **không giao nhau** khi và chỉ khi $I_1$ kết thúc trước hoặc đúng lúc $I_2$ bắt đầu ($b_1 \le a_2$) **hoặc** $I_2$ kết thúc trước hoặc đúng lúc $I_1$ bắt đầu ($b_2 \le a_1$). Phủ định mệnh đề này theo De Morgan ta có điều kiện chồng lấn:
    $$\neg(b_1 \le a_2 \lor b_2 \le a_1) \iff (a_1 < b_2) \land (a_2 < b_1)$$
  - **Kiểm tra trong `DateRange.js` (`overlaps`, dòng 162):** `return this.startDate < otherRange.endDate && otherRange.startDate < this.endDate;` — với `[10/12, 12/12)` và `[12/12, 15/12)` cho `false` (trả trưa nhận chiều cùng ngày hợp lệ).
  - **Xử lý khi sửa đơn (`UC-02`):** Nếu khách đổi ngày từ `[10/12, 13/12)` sang `[11/12, 14/12)`, khoảng mới chồng lấn với chính đơn cũ của khách! Do đó khi gọi `BookingService.getAvailableCount(state, targetRoomTypeId, targetRange, { excludeBookingId: booking.bookingId })` (`BookingService.js` dòng 278 & 612–617), hệ thống **loại trừ chính `bookingId` đang sửa** khỏi tổng phòng đã đặt trước khi kiểm tra `availableExcludingSelf < targetQuantity`. Trong SQL chỉ cần thêm `AND b.booking_id <> :current_booking_id`.

#### Câu 1.3: Tại sao khóa `SELECT ... FOR UPDATE` lại đặt trên bảng `room_types` thay vì đặt trực tiếp trên bảng `bookings`? Và cơ chế giữ chỗ `Tạm giữ` 15 phút (`BR-03`) vận hành ra sao nếu khách thanh toán trễ hoặc hủy?
- **Đáp án chuẩn:**
  - **Vì sao khóa `room_types` mà không khóa `bookings` (`chuong_6_thiet_ke.md` dòng 184):** Nếu chưa có đơn `Booking` nào tồn tại trong khoảng ngày khách chọn (hoặc hai giao dịch cùng chạy `SUM(room_quantity)` rồi mới `INSERT`), câu `SELECT ... FOR UPDATE` trên bảng `bookings` không có dòng nào để khóa nên không ngăn được **Phantom Read** ở mức cô lập `READ COMMITTED` — cả hai đều đếm ra còn phòng và cùng `INSERT` gây Overbooking. Ngược lại, bản ghi cha trong `room_types` luôn tồn tại cố định; khóa dòng `WHERE room_type_id = :id FOR UPDATE` (`database/schema.sql` dòng 449–452) tuần tự hóa mọi kênh (Web, OTA, Quầy) đặt cùng hạng phòng đó mà không làm nghẽn các hạng phòng khác.
  - **Cơ chế `Tạm giữ (TAM_GIU)` 15 phút (`BR-03`):**
    - Khi tạo `Booking`, hệ thống đặt `status = 'TAM_GIU'` và `holdExpiresAt = now + 15 phút` (`BookingService.js` dòng 414). Trong 15 phút này đơn vẫn chiếm quỹ phòng (`INVENTORY_HOLDING_STATUSES` gồm `TAM_GIU`, `DA_XAC_NHAN`, `DA_NHAN_PHONG`) để khách yên tâm nhập thẻ/chuyển khoản không bị người khác nẫng mất phòng.
    - Nếu thanh toán thất bại trong hạn 15p (`confirmDeposit` dòng 510–528), đơn vẫn giữ `TAM_GIU` để khách thử lại.
    - Nếu quá 15 phút mà khách mới bấm thanh toán hoặc tác vụ quét chạy (`confirmDeposit` dòng 481–503 & `scanExpiredAndNoShow` dòng 792–811), hệ thống tự chuyển đơn sang `DA_HUY`, **hoàn trả lại 1 lượt dùng `usedCount` của `PromotionCode`** (`_releasePromoUsageIfUnpaid` dòng 243–253) và đồng bộ tồn kho lên OTA.

#### Câu 1.4: Trình bày chi tiết bậc phí hủy đặt phòng `BR-04` và cách hệ thống xử lý khi hoàn tiền qua Cổng thanh toán gặp lỗi (`UC-02` luồng 7a)?
- **Đáp án chuẩn:**
  - **Công thức bậc phí hủy (`BR-04`, `PricingEngine.calculateCancellationFee` dòng 458–496):**
    - Nếu là gói không hoàn hủy (`ratePlan.isRefundable === false`): giữ **100%** tiền cọc (`refundAmount = 0`).
    - Nếu hủy khi đơn mới ở trạng thái `TAM_GIU` (chưa đóng cọc): phí `0`, hoàn `0` (`BookingService.js` dòng 714–722).
    - Nếu gói cho phép hoàn hủy (`isRefundable === true`), tính $D = \text{checkInDate} - \text{cancelDate}$:
      - $D \ge 7$ ngày: phí hủy **0%** $\rightarrow$ hoàn **100%** tiền cọc.
      - $3 \le D < 7$ ngày: phí hủy **50%** $\rightarrow$ hoàn **50%** tiền cọc.
      - $D < 3$ ngày: phí hủy **100%** $\rightarrow$ hoàn **0%** tiền cọc.
  - **Ngoại lệ lỗi Cổng thanh toán lúc hoàn tiền (`UC-02` luồng 7a):** Hệ thống **vẫn chuyển `Booking` sang `DA_HUY` ngay** để kịp thời giải phóng quỹ phòng cho khách khác đặt, đồng thời ghi nhận giao dịch hoàn tiền ở trạng thái `PENDING` (chờ xử lý) và phát cảnh báo cho tác nhân `Kế toán` thực hiện hoàn tiền thủ công và đối soát.

---

### 3.2. Cụm 2 — Nguyễn Trí Cường (`3124411049`)
> **Phạm vi bảo vệ:** `UC-03`, `UC-04`, `ch4_uc_tong_quat.puml`, `ch4_uc_cum_2.puml`, `AD-01` *(4 làn)*, `AD-05`, `SD-02`, `SD-04`, `CD-02`, `SMD-02 Booking`, `Stay`, `OtaChannelAdapter`, `PoliceResidenceAdapter`, Màn hình `#screen-3` *(Room Rack)* & `#screen-4`.

#### Câu 2.1: Phân biệt `Booking` và `Stay` trong Sơ đồ Lớp? Khi `Khách đoàn` đặt `roomQuantity = 3` trên 1 `Booking`, hệ thống xử lý quan hệ `Booking — Stay` và chia tiền cọc vào `Folio` như thế nào?
- **Đáp án chuẩn:**
  - **Phân biệt:** `Booking` là hợp đồng/cam kết giữ chỗ theo `RoomType` và `DateRange` trước khi khách đến (`booking_code`, `holdExpiresAt`, `BookingStatus`); còn `Stay` là lượt lưu trú vật lý thực tế phát sinh khi khách Check-in (`UC-03`), gắn với đúng 1 `Room` cụ thể (`P.301`), danh sách `Guest` trong phòng (`stay_guests`) và 1 hồ sơ công nợ `Folio` (`1–1`).
  - **Xử lý cho `Khách đoàn` (`Booking "1" -- "0..*" Stay`):** Một `Booking` có `roomQuantity = 3` (ví dụ đoàn đặt 3 phòng `Superior`) khi làm thủ tục Check-in có thể tạo ra 3 bản ghi `Stay` gắn với 3 phòng vật lý riêng (`P.201`, `P.202`, `P.203`). Trong `StayService.checkIn()` (dòng 399–410), khi `qty > 1`, hệ thống tách tiền phòng từng phòng (`stayPrice.baseTotal` với `roomQuantity: 1`) và chia phần `depositDeducted` (`Math.round(booking.depositAmount / qty)`) cùng `discountAmount` vào từng `Folio` của mỗi `Stay`; khi trả phòng (`FolioService.checkOut()` dòng 621–631), chỉ khi **tất cả các `Stay` thuộc `Booking` đó đều đã Check-out** (`!hasOtherActiveStays`) thì `Booking` mới chuyển sang `DA_TRA_PHONG`.

#### Câu 2.2: Giải thích thiết kế Sơ đồ Hoạt động 4 làn `AD-01`, điểm khác biệt giữa `CD-02` với `SD-02`, và quy trình xử lý `Đổi phòng (UC-04)`?
- **Đáp án chuẩn:**
  - **Sơ đồ Hoạt động `AD-01` (`uml/ch4_activity_checkin_checkout.puml`):** Chia làm **4 làn (Swimlanes)** theo đúng ranh giới trách nhiệm bộ phận: **`Khách`** (đến nhận phòng, yêu cầu dịch vụ/đổi phòng, xác nhận bảng kê thanh toán) $\leftrightarrow$ **`Lễ tân`** (kiểm tra `Booking`, gán `Room` `TRONG_SACH`, gửi thông báo lưu trú `23:00/08:00`, tất toán `Folio`) $\leftrightarrow$ **`Buồng phòng`** (kiểm tra phòng/Minibar trước Check-out, dọn buồng `TRONG_BAN -> DANG_DON -> TRONG_SACH` hoặc `BAO_TRI`) $\leftrightarrow$ **`Kế toán`** (đối soát giao dịch đa phương thức & xuất hóa đơn VAT `Invoice`).
  - **So sánh `SD-02` (`ch4_seq_checkin.puml`) và `CD-02` (`ch6_collab_checkin.puml`):** Cả hai dùng 100% cùng tên lớp, đối tượng (`bk:Booking`, `r:Room`, `g:Guest`, `st:Stay`, `f:Folio`, `adapter:IResidenceDeclarationGateway`) và phương thức. Nhưng `SD-02` nhấn mạnh **trình tự thời gian dọc** với các khung `alt`/`opt` (Early Check-in, sau `23:00`, Timeout cổng Công an), còn `CD-02` nhấn mạnh **cấu trúc liên kết (Links)** giữa các đối tượng và đánh số phân cấp (`2.3 checkIn()`, `2.3.1 <<create>> Stay`, `2.5.2 declareResidence()`, `2.5.2.1 -> 2.5.2.2` giao tiếp Cổng Công an).
  - **Nghiệp vụ Đổi phòng (`UC-04`, `StayService.changeRoom` dòng 470–633):** Tính khoảng ngày còn lại `remainingRange = [max(today, stay.checkInDate), stay.checkOutDate)`, bắt buộc `<<include>>` kiểm tra `newRoom.status === TRONG_SACH` và `isRoomAvailable()`. Nếu khác `RoomType`, gọi `PricingEngine` tính chênh lệch cho đúng số đêm còn lại trong `remainingRange` và ghi dòng `FolioCharge` loại `ROOM_DIFF`; sau đó chuyển phòng cũ sang `TRONG_BAN` (kèm log `housekeeping_logs`), phòng mới sang `CO_KHACH`.

#### Câu 2.3: Phân tích Sơ đồ Trạng thái `SMD-02 Booking`, đặc biệt là sự kiện thời gian `No-show` lúc `18:00` (`BR-05`) và ngoại lệ khi khách báo đến muộn?
- **Đáp án chuẩn:**
  - `SMD-02` (`uml/ch5_state_booking.puml`) mô hình hóa độc lập **6 trạng thái của đơn đặt phòng**: `Tạm giữ (TAM_GIU)`, `Đã xác nhận (DA_XAC_NHAN)`, `Đã nhận phòng (DA_NHAN_PHONG)`, `Đã trả phòng (DA_TRA_PHONG)`, `Đã hủy (DA_HUY)` và `Không đến (KHONG_DEN)`.
  - **Hai Time Events bắt buộc trong `SMD-02`:**
    1. `after(15 phút chưa thanh toán cọc)` (`BR-03`): chuyển `TAM_GIU` $\rightarrow$ `DA_HUY`.
    2. **`after(hết giờ giữ phòng 18:00 ngày đến mà khách chưa nhận phòng)` (`BR-05`):** Sau `18:00` của `checkInDate`, nếu đơn vẫn ở trạng thái `DA_XAC_NHAN` (chưa Check-in), Scheduler hoặc Lễ tân gọi `Booking.markNoShow()` chuyển đơn sang **`Không đến (KHONG_DEN)`**, **không hoàn lại tiền cọc**, giải phóng quỹ phòng và đồng bộ lên OTA.
  - **Xử lý ngoại lệ khách báo đến muộn:** Trong `BookingService.scanExpiredAndNoShow()` (dòng 814), hệ thống kiểm tra điều kiện `!booking.lateArrivalNotified && compareDateTimes(nowStr, noShowDeadline) > 0` — nghĩa là nếu khách đã gọi báo đến muộn (đánh dấu cờ giữ phòng muộn), hệ thống không tự động hủy sang `KHONG_DEN`.

#### Câu 2.4: Trình bày quy định Thông báo lưu trú (`BR-10`), cách `PoliceResidenceAdapter` xử lý khi Cổng Công an Timeout, và cách thiết kế **Sơ đồ phòng theo ngày (`#screen-3` Room Rack)**?
- **Đáp án chuẩn:**
  - **Quy định pháp lý `BR-10` (`ComplianceService.calculateDeadline()` dòng 42–49):**
    - Nếu khách Check-in **trước `23:00`** (`hour < 23`): hạn gửi thông báo lưu trú là **`23:00` cùng ngày** (VD: `STAY-003` nhận `02/12 14:30` $\rightarrow$ hạn `02/12 23:00`).
    - Nếu khách Check-in **từ `23:00` trở đi** (`hour >= 23`): hạn gửi là **`08:00` sáng ngày hôm sau** (VD: `STAY-004` nhận `01/12 23:20` $\rightarrow$ hạn `02/12 08:00`).
  - **Kháng lỗi Timeout Cổng Công an (`UC-03` luồng 7b & `ComplianceService.js` dòng 227–238):** Khi Cổng Bộ Công an bảo trì hoặc Timeout, `StayService.checkIn()` vẫn hoàn tất tạo `Stay`, `Folio` và giao chìa khóa để **không bắt khách đứng chờ tại quầy**; đồng thời đánh dấu `stay.residenceDeclared = false`, lưu bản ghi `FAILED` vào bảng `residence_declarations` và bật cảnh báo đỏ đếm ngược hạn `23:00 / 08:00` để Lễ tân bấm gửi lại khi mạng thông.
  - **Thiết kế Room Rack (`#screen-3` — `screen3.js`):** Dạng **Tape Chart Calendar** trục dọc gồm 20 phòng chia 4 tầng (`101–403`), trục ngang gồm `7/10/14 ngày` (tô cột `Hôm nay` và cuối tuần `CT ×1.2`), dải `Đơn chờ xếp phòng` (`BR-02`) phía trên, 5 mã màu chuẩn `SMD-01`, và mỗi thanh lưu trú vẽ theo khoảng nửa mở `[a, b)` giúp Check-out và Check-in cùng ngày nằm kế tiếp gọn gàng, nhấp chuột mở popup nhảy thẳng sang Check-in / Đổi phòng / Ghi dịch vụ / Check-out trong $\le 5$ bước (`NFR-05`).

---

### 3.3. Cụm 3 — Võ Huỳnh Thanh Tâm (`3124411267`)
> **Phạm vi bảo vệ:** `UC-05`, `UC-06`, `uml/ch4_uc_cum_3.puml`, `AD-03`, `SD-03`, `SD-05`, `Folio`, `FolioCharge`, `Service`, `Payment` (`CardPayment`, `BankTransferPayment`, `CashPayment`), `Invoice`, Màn hình `#screen-5` & `#screen-6`.

#### Câu 3.1: Giải thích quan hệ Tổng quát hóa Use Case `Thanh toán` trong Chương 4, cách ánh xạ thành Đa hình ở Chương 5 và lưu vào bảng `payments` ở Chương 6?
- **Đáp án chuẩn:**
  - **Mức Use Case (`uml/ch4_uc_cum_3.puml` dòng 68–72):** `Trả phòng ..> Thanh toán : <<include>>`, và 3 ca sử dụng cụ thể `Thanh toán thẻ`, `Chuyển khoản`, `Tiền mặt` trỏ mũi tên nét liền đầu tam giác rỗng (`--|>`) lên ca sử dụng cha **`Thanh toán`**. Lý do: cả ba đều có chung mục đích hoàn tất nghĩa vụ tài chính (*is-a*) nhưng khác nhau quy trình tương tác (`Thanh toán thẻ` & `Chuyển khoản` giao tiếp với tác nhân ngoài `Cổng thanh toán`, còn `Tiền mặt` thu trực tiếp tại quầy).
  - **Mức Lớp (`uml/ch5_class_analysis.puml`):** `Payment` là lớp trừu tượng (`{abstract} processPayment(): Boolean`), tổng quát hóa cho 3 lớp con `CardPayment` (`cardBrand`, `maskedCardNumber`, `authCode`), `BankTransferPayment` (`bankCode`, `accountNumber`, `qrReference`) và `CashPayment` (`receivedAmount`, `changeAmount`, `cashierName`).
  - **Mức CSDL (`database/schema.sql` dòng 254–282):** Áp dụng chiến lược **Single Table Inheritance (STI)** gộp vào 1 bảng `payments` với cột phân loại `payment_type IN ('CARD', 'BANK_TRANSFER', 'CASH')` và `payment_purpose IN ('DEPOSIT', 'SETTLEMENT', 'REFUND')` để Kế toán dễ truy vấn tổng hợp doanh thu và đối soát sổ quỹ chỉ trên 1 bảng thay vì `JOIN` 3 bảng con.

#### Câu 3.2: Vì sao quan hệ giữa `Folio` và `FolioCharge` là Composition (`1 *-- 0..*`)? Và vì sao khi tạo `FolioCharge` phải lưu bản sao `unitPrice` thay vì chỉ tham chiếu `service_id`?
- **Đáp án chuẩn:**
  - **Bản chất Composition (`chuong_5_phan_tich.md` Mục 5.2.2a dòng 88–97):**
    1. *Phụ thuộc vòng đời tuyệt đối:* Mỗi dòng `FolioCharge` (nước suối Minibar, giặt là, phụ thu Check-in sớm) chỉ có ý nghĩa kế toán bên trong duy nhất 1 `Folio`. Nếu `Folio` bị hủy trước khi chốt, toàn bộ `FolioCharge` bị xóa theo (**`ON DELETE CASCADE`** trên `folio_charges.folio_id`, `database/schema.sql` dòng 238).
    2. *Sở hữu độc quyền:* Không bao giờ 2 `Folio` dùng chung 1 đối tượng `FolioCharge`.
    3. *Khác biệt với `Service`:* Danh mục `Service` tồn tại độc lập với `Folio`, nên khóa ngoại `folio_charges.service_id` dùng **`ON DELETE SET NULL`** (dòng 239) chứ không `CASCADE`.
  - **Đóng băng `unitPrice` (`FolioService.addServiceCharge` dòng 284–300):** Khi ghi dịch vụ vào `Folio`, hệ thống sao chép `const unitPrice = Number(service.unitPrice)` và tính ngay `subTotal = Math.round(unitPrice * qty)` lưu thẳng vào bảng `folio_charges`. Nhờ vậy, nếu tháng sau Quản lý tăng giá bia `MB-03` từ `50.000` lên `60.000 VNĐ`, các hóa đơn lịch sử của khách cũ **không bao giờ bị biến đổi sai số liệu kế toán**.

#### Câu 3.3: Áp dụng nguyên lý GRASP Creator và GRASP Information Expert vào cụm `Folio` – `FolioCharge` – `Invoice` như thế nào?
- **Đáp án chuẩn:**
  - **GRASP Creator:** Lớp **`Folio`** chứa và tổng hợp toàn bộ `FolioCharge` theo quan hệ Composition (`Folio 1 *-- 0..* FolioCharge`), đồng thời nắm giữ tham chiếu `folioId` và thời điểm hiện tại. Vì vậy **`Folio` là Creator** trực tiếp tạo ra đối tượng `FolioCharge` thông qua phương thức **`Folio.addCharge(service, qty)`** (khớp `SD-05`), chứ không để UI hay `Service` tự tạo `FolioCharge`.
  - **GRASP Information Expert:** **`Folio`** nắm giữ trực tiếp `totalRoomCharge`, tập hợp các dòng `FolioCharge` (`totalServiceCharge`), tiền cọc đã trừ (`depositDeducted`), giảm giá (`discountAmount`) và các giao dịch `Payment` thành công. Do đó **`Folio.recalculateTotal()`** là chuyên gia thông tin tính ra số dư còn phải thu `balanceDue`, và **`Folio.settle(payment)`** xác nhận tất toán trước khi `Invoice.generateFromFolio(folio)` phát hành hóa đơn.

#### Câu 3.4: Trình bày quy tắc phụ thu Nhận sớm (`BR-06`), Trả muộn (`BR-07`), cách tránh tính trùng phụ thu, và cơ chế bảo vệ bất biến `balanceDue == 0` (`BR-12`) khi Check-out?
- **Đáp án chuẩn:**
  - **Phụ thu Early Check-in (`BR-06` — `PricingEngine.calculateEarlyCheckInSurcharge` dòng 393–416, giờ chuẩn `14:00`):** Trước `06:00` tính **100%** giá đêm đầu; `06:00–<09:00` tính **50%**; `09:00–<14:00` tính **30%**; từ `14:00` là **0%**. Khoản này được ghi vào `FolioCharge` với `chargeType = 'EARLY_CHECKIN'` ngay lúc Check-in.
  - **Phụ thu Late Check-out (`BR-07` — `PricingEngine.calculateLateCheckOutSurcharge` dòng 425–448, giờ chuẩn `12:00`):** Đến `12:00` là **0%**; sau `12:00–15:00` tính **30%** giá đêm cuối (`computeLastNightPrice`); sau `15:00–18:00` tính **50%**; sau `18:00` tính **100%**.
  - **Không cộng dồn nhầm dịch vụ & phụ thu (`FolioService.analyzeFolioCharges` dòng 230–257):** Hàm phân tách `chargeType` (`EARLY_CHECKIN`, `LATE_CHECKOUT`, `SERVICE`) để không bao giờ tính đè phí nhận sớm hai lần và cộng chính xác vào tổng công nợ.
  - **Bất biến `balanceDue == 0` (`BR-12` — `FolioService.checkOut` dòng 453–595):**
    - Nếu cổng thanh toán trả lỗi (`simulatePaymentFailure === true`) hoặc số tiền khách đưa nhỏ hơn `balanceDue`, hệ thống lưu giao dịch `Payment` ở trạng thái `FAILED`, ném ngoại lệ và **giữ nguyên `Folio` ở trạng thái `OPEN`, giữ nguyên `Room` ở trạng thái `CO_KHACH`** — nghiêm cấm cho trả phòng khi chưa thu đủ tiền.
    - Nếu tiền cọc trước đó lớn hơn tổng chi phí (`rawBalanceDue < 0`, `BR-03` gói 100% hoặc giảm trừ đổi hạng phòng thấp hơn), hệ thống tính `refundAmount` tạo giao dịch `paymentPurpose = 'REFUND'` để cân bằng `balanceDue == 0`, rồi mới xuất `Invoice`, đóng `Stay`, chuyển `Booking -> DA_TRA_PHONG` và `Room -> TRONG_BAN`.

---

### 3.4. Cụm 4 — Nguyễn Hoài Quân *(Bổ sung MSSV trước khi nộp)*
> **Phạm vi bảo vệ:** `UC-07`, `UC-08`, `uml/ch4_uc_cum_4.puml`, `AD-04`, `SMD-01 Room`, `Room`, `Guest`, bảng `rooms`, `housekeeping_logs`, `guests`, `stay_guests`, Màn hình `#screen-7`.

#### Câu 4.1: Vì sao `SMD-01 Room` phải là một Sơ đồ Trạng thái độc lập hoàn toàn với `SMD-02 Booking`? Nếu gộp chung thành một máy trạng thái thì sẽ sụp đổ ở tình huống nào?
- **Đáp án chuẩn:**
  - Theo `RULE.md` §2.4 và `chuong_5_phan_tich.md` §5.4 (dòng 213–215), hai đối tượng này có **bản chất và vòng đời lệch pha nhau**: `Booking` quản lý quyền giữ chỗ theo *Loại phòng* (có trạng thái `Tạm giữ` 15 phút và `Không đến`), còn `Room` quản lý tình trạng vật lý/vệ sinh của *từng phòng cụ thể* (`P.301`).
  - **Hai tình huống chứng minh không thể gộp chung:**
    1. **Khi Đổi phòng (`UC-04`):** Khách đang ở `P.301` bị hỏng điều hòa và đổi sang `P.305`. Lúc này đơn `Booking` vẫn giữ nguyên trạng thái `Đã nhận phòng`, nhưng `P.301` phải chuyển `Có khách` $\rightarrow$ `Trống bẩn` $\rightarrow$ `Bảo trì`, còn `P.305` chuyển `Trống sạch` $\rightarrow$ `Có khách`.
    2. **Khi Trả phòng (`UC-06`):** `Booking` kết thúc vòng đời tại trạng thái `Đã trả phòng`, trong khi `Room` tiếp tục vòng lặp khép kín `Trống bẩn` $\rightarrow$ `Đang dọn` $\rightarrow$ `Trống sạch` để đón lượt khách mới.

#### Câu 4.2: Tại sao hệ thống nghiêm cấm chuyển trực tiếp phòng đang `Có khách (CO_KHACH)` sang `Bảo trì (BAO_TRI)`? Và khi đưa 1 phòng vào `BAO_TRI`, quỹ phòng bán của `RoomType` thay đổi như thế nào?
- **Đáp án chuẩn:**
  - **Chặn chuyển trực tiếp `CO_KHACH -> BAO_TRI` (`SMD-01`, `UC-07` luồng 3c, `HousekeepingService.js` dòng 166–177):** Phòng đang có người lưu trú hợp lệ (`Stay` đang mở gắn `Booking` `DA_NHAN_PHONG`). Nếu cho Buồng phòng hoặc Kỹ thuật chuyển thẳng sang `BAO_TRI` trong khi khách vẫn còn đồ đạc và hợp đồng `Stay` tại phòng đó, hệ thống sẽ rơi vào trạng thái mâu thuẫn dữ liệu (phòng vừa khóa bảo trì vừa có khách đang ở). Vì vậy hệ thống chặn cứng ở tầng nghiệp vụ, yêu cầu Lễ tân phải thực hiện **`UC-04` (Đổi phòng)** để di chuyển `Stay` sang phòng `TRONG_SACH` khác (tự động đưa phòng cũ về `TRONG_BAN`), rồi mới được phép báo `BAO_TRI`.
  - **Đồng bộ quỹ phòng khả dụng (`syncRoomTypeActiveCount` — `HousekeepingService.js` dòng 104–111 & 200–202):** Khi một phòng chuyển sang `BAO_TRI` (hoặc sửa xong thoát khỏi `BAO_TRI`), hệ thống tự động tính lại `rt.totalActiveRooms = rooms.filter(r => r.roomTypeId === rtId && r.status !== BAO_TRI).length`. Ví dụ trong `SeedData.js` (dòng 80), hạng `Deluxe` có 5 phòng `301–305` nhưng `P.305` đang `BAO_TRI` nên `totalActiveRooms = 4`, giúp Website/OTA không bán lố vào phòng đang sửa chữa!

#### Câu 4.3: Bảng `housekeeping_logs` có vai trò gì trong thiết kế CSDL, và từ `Bảo trì (BAO_TRI)` phòng có thể đi về những trạng thái nào theo `AD-04` và `SMD-01`?
- **Đáp án chuẩn:**
  - **Vai trò bảng `housekeeping_logs` (`database/schema.sql` dòng 99–109):** Lưu toàn bộ dấu vết kiểm toán (Audit Trail) mỗi lần chuyển trạng thái buồng phòng: `room_id`, `previous_status`, `new_status`, `staff_name`, `note` (lý do sự cố/Minibar) và `logged_at`. Nó giúp Quản lý truy vết được ai đã dọn phòng lúc nào, nguyên nhân phòng vào bảo trì, thời gian chờ dọn phòng, đồng thời ghi nhận cả thời điểm Lễ tân trả phòng hoặc đổi phòng đưa phòng về `TRONG_BAN`.
  - **Hai nhánh thoát từ `BAO_TRI` (`uml/ch5_state_room.puml` dòng 83 & 88; `HousekeepingService.js` dòng 22):**
    1. `BAO_TRI -> TRONG_BAN`: Khi sửa chữa nặng (như đục tường, sửa ống nước/điều hòa), sau khi kỹ thuật nghiệm thu xong thì chuyển về `Trống bẩn` để Buồng phòng tổng vệ sinh lại rồi mới đón khách.
    2. `BAO_TRI -> TRONG_SACH`: Khi bảo trì/kiểm tra định kỳ nhẹ (như thay bóng đèn, thay pin khóa từ) và kỹ thuật/buồng phòng xác nhận phòng đã sạch đạt chuẩn ngay.

#### Câu 4.4: Trong `UC-08`, hệ thống xác thực giấy tờ tùy thân của `Guest` như thế nào để phục vụ Luật Cư trú (`BR-10`) và bảo vệ dữ liệu nhạy cảm ra sao (`NFR-04`)?
- **Đáp án chuẩn:**
  - **Xác thực định danh `Guest.validateIdentityForPolice()` (`GuestService.js` dòng 46–115 & `ComplianceService.js` dòng 56–111):**
    - `fullName`: tối thiểu 2 ký tự, không chỉ gồm chữ số.
    - `idType`: bắt buộc là `CCCD` hoặc `PASSPORT` (hỗ trợ đối chiếu `CMND` cũ ở nhánh Compliance).
    - `idNumber`: Nếu `CCCD` $\rightarrow$ bắt buộc đúng **12 chữ số** (`/^\d{12}$/`); nếu `PASSPORT` $\rightarrow$ bắt buộc **6–15 ký tự chữ/số** (`/^[A-Za-z0-9]{6,15}$/`, hỗ trợ tới 20 ký tự ở cổng CA) và **bắt buộc có `nationality` (Quốc tịch)**.
    - Chống trùng lặp `idNumber`: Bảng `guests` đặt ràng buộc `UNIQUE` (`schema.sql` dòng 123) và `createGuest()` kiểm tra trùng trước khi lưu.
  - **Khai báo đủ mọi người ở cùng phòng:** Thay vì chỉ nối `Guest` với `Booking` (chỉ biết người đặt), thiết kế dùng bảng liên kết $N\text{–}N$ **`stay_guests`** (`(stay_id, guest_id)`, `is_primary_guest`) để ghi nhận **tất cả khách thực tế ngủ lại phòng** cho một `Stay`, gửi đủ qua `PoliceResidenceAdapter`.
  - **Bảo mật RBAC (`NFR-04`, `chuong_3` & `chuong_4` dòng 414, 450):** Chỉ vai trò `Lễ tân` và `Quản lý` mới có quyền xem/sửa hồ sơ CCCD/Passport tại `UC-08` (mọi thao tác sửa ghi Audit Log); `Nhân viên buồng phòng` bị phân quyền tách biệt tại `UC-07`, không được xem số CCCD khách hay doanh thu.

---

### 3.5. Cụm 5 — Lê Anh Kiệt (`3124411142`)
> **Phạm vi bảo vệ:** `UC-09`, `UC-10`, `uml/ch4_uc_cum_5.puml`, `Season`, `RatePlan`, Sơ đồ Lớp tổng thể (`ch5_class_analysis/design.puml`), `ch6_architecture.puml`, `ch6_component.puml`, `ch6_deployment.puml`, 10 Usability Heuristics (NN/g), Màn hình `#screen-8`.

#### Câu 5.1: Giải thích công thức tính giá phòng theo Mùa và Cuối tuần (`BR-08`)? Nếu một khách đặt 4 đêm vắt qua ranh giới giữa hai `Season` và có 2 đêm cuối tuần thì hệ thống tính như thế nào?
- **Đáp án chuẩn:**
  - **Công thức từng đêm (`BR-08`):** Với mỗi đêm $d \in [a, b)$ (`getNightDates()`):
    $$\text{Giá đêm}(d) = \text{basePrice} \times \text{seasonMultiplier}(d) \times \text{weekendMultiplier}(d)$$
  - **Lý do không nhân 1 hệ số cho cả đơn:** Vì giá có thể đổi ngay giữa kỳ lưu trú! Trong `PricingEngine.calculateStayPrice()` (`PricingEngine.js` dòng 165–176) và `getNightlyRate()` (dòng 112–141):
    - Hệ thống lặp qua từng đêm `d` trong khoảng nửa mở `[startDate, endDate)`.
    - Tại mỗi đêm `d`, gọi `getSeasonForDate(d)` dùng `seasonRange.includes(d)` ($a \le d < b$). Nếu `d` không rơi vào bất kỳ `Season` nào, hệ số mặc định là **`1.00`** (`Mặc định (Bình thường)`).
    - Kiểm tra `DateRange.isWeekendNight(d)`: theo quy chuẩn khách sạn (`DateRange.js` dòng 110–113), **đêm cuối tuần là đêm Thứ Sáu (`5`) và đêm Thứ Bảy (`6`)** (vì khách ngủ đêm Thứ Sáu và Thứ Bảy, sáng Chủ Nhật trả phòng) $\rightarrow$ nhân `ratePlan.weekendMultiplier` (`1.20`), ngày thường nhân `1.00`.
    - Cộng dồn giá từng đêm `perRoomTotal`, rồi nhân `roomQuantity` ra `baseTotal` (hiển thị minh bạch từng dòng đêm ngay trên `#screen-1` và bảng kê `Folio` `#screen-6`).

#### Câu 5.2: Hệ thống chống chồng lấn khoảng ngày giữa các `Season` (`UC-09`) ở những tầng nào? Và công thức tính `Occupancy Rate %` cùng `Tỷ lệ No-show %` trong `UC-10` được tính chính xác ra sao?
- **Đáp án chuẩn:**
  - **Chống chồng lấn `Season` tại 2 tầng:**
    1. *Tầng Ứng dụng (`PricingEngine.validateSeasonNoOverlap` dòng 504–538):* Kiểm tra `candidateRange.overlaps(existingRange)` với toàn bộ `Season` hiện hữu (có hỗ trợ `excludeSeasonId` khi chỉnh sửa một mùa có sẵn). Nếu trùng $\rightarrow$ trả lỗi `SEASON_OVERLAP`, chặn lưu và giữ nguyên giá trị đang nhập.
    2. *Tầng CSDL PostgreSQL (`database/schema.sql` dòng 37–38):* Ràng buộc **`CONSTRAINT excl_seasons_no_overlap EXCLUDE USING gist (daterange(start_date, end_date, '[)') WITH &&)`** đảm bảo tuyệt đối 1 ngày đêm bất kỳ chỉ thuộc về tối đa 1 `Season` duy nhất.
  - **Công thức Báo cáo (`UC-10`, `ReportService.js` dòng 79–150):**
    - **Occupancy Rate (%):** Đếm tổng số đêm phòng thực tế giao nhau giữa các `Stay` với khoảng báo cáo $[a, b)$ (`countOverlapNights(stay, range)`, cắt biên chính xác để không tính lố các đêm nằm ngoài kỳ báo cáo) chia cho `(tổng phòng hoạt động không bảo trì × số đêm kỳ báo cáo)` $\times 100\%$.
    - **Doanh thu:** Phân tách rõ doanh thu tiền phòng (sau giảm giá), doanh thu dịch vụ phụ trợ (nhóm theo `Minibar`, `Giặt là`, `Nhà hàng`, `Spa / Khác`) và thực thu theo 3 phương thức (`Thẻ`, `Chuyển khoản`, `Tiền mặt`).
    - **Tỷ lệ `No-show` (%):** Số `Booking` trạng thái `KHONG_DEN` có `checkInDate` $\in [a, b)$ chia cho tổng số `Booking` đã từng xác nhận (gồm `DA_XAC_NHAN`, `DA_NHAN_PHONG`, `DA_TRA_PHONG`, `DA_HUY`, `KHONG_DEN` theo cấu hình thống kê) có ngày đến thuộc $[a, b) \times 100\%$.

#### Câu 5.3: Giải thích Kiến trúc 3 tầng (`ch6_architecture.puml`), cách đọc ký hiệu **Lollipop (`--O`)** và **Socket (`--(`)** trên Sơ đồ Thành phần (`ch6_component.puml`), cùng các nút trong Sơ đồ Triển khai (`ch6_deployment.puml`)?
- **Đáp án chuẩn:**
  - **Kiến trúc 3 tầng kết hợp Ports & Adapters (`ch6_architecture.puml`):**
    1. *Presentation Layer:* 4 cổng UI (Website Khách, Lễ tân, Buồng phòng, Quản lý/Kế toán) gọi xuống qua HTTPS/REST API (JSON) có JWT & RBAC.
    2. *Application & Domain Layer:* Tầng điều phối (`BookingService`, `StayService`, `FolioService`, `PricingService`, `HousekeepingService`) + Lõi Domain thuần khiết (17 lớp miền không dính SQL/HTTP) + các **Ports** (Repository Interfaces & 3 Gateway Interfaces).
    3. *Infrastructure & Integration Layer:* Cài đặt Repository (`PostgreSQL 16` 16 bảng) và 3 Adapter (`OtaChannelAdapter`, `PoliceResidenceAdapter`, `VnPayGatewayAdapter`).
  - **Ký hiệu Lollipop & Socket trên `uml/ch6_component.puml`:**
    - **Lollipop (que tròn `--O` — Provided Interface):** Thành phần đó *cung cấp* dịch vụ ra ngoài. VD: `BookingComponent` cung cấp `IBookingService`; `OtaChannelAdapter` cung cấp `IOtaChannelGateway`; `PoliceResidenceAdapter` cung cấp `IResidenceDeclarationGateway`.
    - **Socket (que khuyết `--(` — Required Interface):** Thành phần đó *yêu cầu/phụ thuộc* vào giao diện để hoạt động. VD: `GuestBookingPortalUI` và `FrontDeskBookingUI` dùng Socket gắn vào `IBookingService`; `StayAndCheckInComponent` dùng Socket gắn vào `IResidenceDeclarationGateway` và `IPersistenceRepository`. Nhờ **Dependency Inversion**, tầng 2 và tầng 3 chỉ khớp nối qua giao diện, thay Adapter ở tầng 3 không ảnh hưởng tầng 2.
  - **Sơ đồ Triển khai (`uml/ch6_deployment.puml`):** Tách rõ 2 nút thiết bị đầu cuối (`Website đặt phòng` trên trình duyệt khách và `Phần mềm quầy lễ tân & Buồng phòng` trên máy quầy/tablet), kết nối qua **`HTTPS / TLS 1.2+ (:443)`** tới `Nginx Reverse Proxy` trên `Máy chủ Ứng dụng` (`Backend Runtime :8080` + ổ đĩa lưu hóa đơn PDF `/var/hotel/invoices`), nối qua mạng riêng TLS (`:5432`) tới `Máy chủ CSDL PostgreSQL 16` và gọi HTTPS ra 3 nút ngoài (`Cổng thanh toán`, `Kênh OTA`, `Cổng Bộ Công an`).

#### Câu 5.4: Bảng tự đánh giá 10 Usability Heuristics của Nielsen Norman Group (NN/g) trong Chương 6 chấm `4,8/5,0` dựa trên bằng chứng thực tế nào trong `demo-web/`, và vì sao có 4 tiêu chí nhóm chỉ tự chấm `4,5/5`?
- **Đáp án chuẩn:**
  - **Các điểm đạt `5/5` nhờ cài đặt thực chứng trong `demo-web/` (`chuong_6_thiet_ke.md` Mục 6.5.3):**
    - *H1 (Visibility of system status):* Sidebar cập nhật tức thì số lượng 5 trạng thái 20 phòng; Topbar hiển thị vị trí `Màn hình XX/08`, đồng hồ mô phỏng & badge `LocalStorage • 20P/7Đ`; Room Rack tô 5 màu chuẩn `SMD-01`.
    - *H5 (Error prevention):* Màn 4 khóa chọn phòng bẩn/bảo trì mặc định (`BR-11`); Màn 7 chặn trực tiếp `CO_KHACH -> BAO_TRI`; Màn 6 chặn Check-out khi `balanceDue > 0` (`BR-12`).
    - *H9 (Help users recognize, diagnose, and recover from errors):* Toàn bộ 8 màn hình dùng chung bộ phản hồi lỗi kép **`applyDomainError()` + `renderErrorBanner()` + `setFieldError()`** (`UiUtils.js`): chỉ rõ mã lỗi, tô đỏ đúng ô nhập sai và **giữ nguyên 100% dữ liệu đang gõ** để người dùng sửa ngay mà không bị xóa trắng form.
  - **4 tiêu chí tự chấm `4,5/5` một cách khách quan để nêu rõ hướng phát triển:** *H3 (User control)* chưa có nút Undo 1 bước khi ghi nhầm dịch vụ (phải tạo dòng điều chỉnh); *H7 (Flexibility)* chưa có phím tắt `Ctrl+K` tìm nhanh phòng; *H8 (Minimalist)* bảng Room Rack nhiều thông tin trên màn hình nhỏ; *H10 (Help)* có thể bổ sung thêm modal `? Hướng dẫn nhanh quy trình lễ tân` ngay trên Topbar.

---

## PHẦN 4. DANH SÁCH KIỂM TRA CUỐI CÙNG TRƯỚC GIỜ BẢO VỆ

> [!CAUTION]
> **VIỆC BẮT BUỘC PHẢI LÀM TRƯỚC KHI NỘP HỒ SƠ:**
> Hiện tại trong `PLAN.md`, `docs/01_De_Cuong_Do_An.md` và danh sách lớp ban đầu chỉ có MSSV của 4 thành viên (`3124411275`, `3124411049`, `3124411267`, `3124411142`), còn **MSSV của thành viên thứ 4 (Nguyễn Hoài Quân)** đang để trống (`—`).
> Nhóm **bắt buộc bổ sung chính xác MSSV của Nguyễn Hoài Quân** vào tất cả các tệp sau trước khi xuất bản nộp cuối kỳ:
> 1. `PLAN.md` (Bảng phân công & Mẫu CLO6)
> 2. `docs/01_De_Cuong_Do_An.md` (và file `.docx`/`.pdf` tương ứng)
> 3. `docs/02_Bao_Cao_Tien_Do.md` & `docs/02_Bao_Cao_Tien_Do.docx`
> 4. `docs/03_Bao_Cao_Cuoi_Ky.md` & `docs/03_Bao_Cao_Cuoi_Ky.docx` *(trang bìa + Bảng phân công và tự đánh giá nhóm CLO6)*
> 5. `docs/04_Slide_Bao_Ve` *(Slide giới thiệu thành viên Nhóm 8)*

### 4.1. Checklist Danh mục Hồ sơ Nộp Đầy đủ (`RULE.md` §1.1)

- [ ] **MSSV Nguyễn Hoài Quân:** Đã điền đủ trên Trang bìa, Bảng phân công và Bảng tự đánh giá nhóm (CLO6) của tất cả tài liệu `.md`, `.docx`, `.pptx`/`.pdf`.
- [ ] **`01_De_Cuong_Do_An.docx` / `.pdf`:** Xuất từ `docs/01_De_Cuong_Do_An.md`.
- [ ] **`02_Bao_Cao_Tien_Do.docx` / `.pdf`:** Xuất từ `docs/02_Bao_Cao_Tien_Do.md` (kiểm tra cập nhật MSSV Quân).
- [ ] **`03_Bao_Cao_Cuoi_Ky.docx` / `.pdf`:** Hợp nhất đầy đủ Chương 1 (`chuong_1_tong_quan.md`), Chương 3 (`chuong_3_khao_sat_yeu_cau.md`), Chương 4 (`chuong_4_mo_hinh_hoa_yeu_cau.md`), Chương 5 (`chuong_5_phan_tich.md`), Chương 6 (`chuong_6_thiet_ke.md`), **Kết luận + Bảng phân công tự đánh giá CLO6**, và Phụ lục (`phu_luc_khao_sat.md`).
- [ ] **`04_Slide_Bao_Ve.pptx` / `.pdf`:** Hoàn thiện bộ slide (15–18 slides) khớp 100% số liệu, hình ảnh sơ đồ `uml/*.png` và ảnh giao diện `ui-mockups/man_hinh_1..8.png`.
- [ ] **Thư mục `uml/`:** Đủ **27 tệp `.puml`** + **27 ảnh `.png`/`.svg`** + tệp `ch4_uc_tong_quat.drawio` (6 Use Case + 5 Activity + 6 Sequence + 2 Class + 2 State + 6 Thiết kế = 27 sơ đồ; vượt định mức tối thiểu `RULE.md` §1.2).
- [ ] **Thư mục `ui-mockups/`:** Đủ **8 ảnh chụp màn hình** (`man_hinh_1.png` $\rightarrow$ `man_hinh_8.png`) sắc nét.
- [ ] **Thư mục `database/`:** Có `database/schema.sql` (16 bảng chuẩn 3NF + dữ liệu mẫu + SQL chống chồng lấn & khóa dòng `FOR UPDATE`).
- [ ] **Thư mục `demo-web/`:** Bản Web Demo hoàn chỉnh (điểm cộng) + hướng dẫn chạy trong `demo-web/README.md`.

### 4.2. Checklist Kiểm định Kỹ thuật & Chạy thử trước Giờ Bảo vệ

- [ ] **Kiểm tra đường dẫn ảnh khi xuất Word/Slide bằng Pandoc (`v3.12`):** Chạy xuất từ đúng thư mục làm việc (hoặc dùng `--resource-path`), mở kiểm tra trực tiếp file `.docx` / `.pptx` xem **toàn bộ 27 ảnh sơ đồ UML và 8 ảnh UI** hiển thị đầy đủ, không bị vỡ khung hay mất ảnh (`broken image`).
- [ ] **Kiểm tra bộ kiểm thử tự động `demo-web/`:** Chạy lệnh tại `demo-web/`:
  ```powershell
  node --test tests/*.test.js
  ```
  Xác nhận **`57 / 57 tests pass` trên `15 suites`, `0 fail`** (bao gồm bài test tải 50 luồng đồng thời Web/OTA/Quầy, vòng đời E2E, và kiểm thử `Room Rack` `#screen-3`).
- [ ] **Kiểm tra chạy trình duyệt thực tế (`http://localhost:8080`):**
  - Mở sẵn server bằng `python -m http.server 8080`, tắt các extension trình duyệt gây nhiễu giao diện.
  - Bấm **`Reset Dữ liệu Mẫu`** trước khi vào phòng bảo vệ để đảm bảo trạng thái `LocalStorage • 20P/7Đ` và đồng hồ `02/12/2026 14:35`.
  - Bấm thử nhanh qua cả 8 màn hình (`#screen-1` $\rightarrow$ `#screen-8`) để đảm bảo chuyển tab tức thì, không có lỗi console.
- [ ] **Chuẩn bị dự phòng thiết bị & tác phong 5 thành viên:**
  - Mang theo 2 laptop (1 máy chính trình chiếu & chạy `demo-web/`, 1 máy phụ dự phòng chứa bản sao thư mục dự án và USB chứa file `.docx` + `.pdf` + `demo-web/`).
  - Tập duyệt chạy đồng hồ bấm giờ ít nhất **2 lần** đúng kịch bản 10 phút trước ngày bảo vệ; phân rõ người bấm chuột Demo khi thành viên khác đang nói nếu cần phối hợp mượt mà.
