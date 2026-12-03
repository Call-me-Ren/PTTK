---
title: "ĐỒ ÁN 8: HỆ THỐNG ĐẶT PHÒNG VÀ QUẢN LÝ KHÁCH SẠN"
subtitle: "Học phần: Phân tích Thiết kế Hướng đối tượng (841111) — Lớp Chiều Thứ 6 | Đại học Sài Gòn (SGU)"
author: "Nhóm 8: Thành • Cường • Tâm • Quân • Kiệt"
date: "Bảo vệ Cuối kỳ — 05/12/2026 (21/11/2026 – 05/12/2026)"
---

## Giới thiệu Nhóm 8 & Phân công 5 Cụm Use Case

Mỗi thành viên phụ trách xuyên suốt **01 cụm Use Case** từ Khảo sát, Đặc tả, Phân tích, Thiết kế đến Bản Web Demo:

| STT | MSSV | Thành viên | Cụm Use Case Phụ trách | Sản phẩm Bàn giao Trọng tâm |
| :---: | :---: | :--- | :--- | :--- |
| **1** | `3124411275` | **Đặng Phú Thành** | **Cụm 1:** Tìm phòng, Đặt phòng, KM (`<<extend>>`), Cọc & Hủy | Ch.1, `UC-01..02`, `SD-01/06`, `RoomType`/`DateRange`, SQL chồng lấn, **Màn 1–2** |
| **2** | `3124411049` | **Nguyễn Trí Cường** | **Cụm 2:** Lễ tân — Check-in, Đổi phòng, Room Rack & Lưu trú CA | Quy trình UP, `UC-03..04`, `AD-01` (4 làn), `SD-02/04`, `Stay`/`SMD-02`, 2 Adapter, **Màn 3–4** |
| **3** | `3124411267` | **Võ Huỳnh Thanh Tâm** | **Cụm 3:** Dịch vụ `Folio`, Check-out, Thanh toán & Hóa đơn | NFR ISO 25010, `UC-05..06`, `SD-03/05`, `Folio *-- FolioCharge`, `Payment` (3 con), **Màn 5–6** |
| **4** | `3124411249` | **Nguyễn Hoài Quân** | **Cụm 4:** Buồng phòng (Housekeeping), Bảo trì & Hồ sơ Khách | Khảo sát, `UC-07..08`, `AD-04`, `Guest`/`Room`, `SMD-01`, `housekeeping_logs`, **Màn 7** |
| **5** | `3124411142` | **Lê Anh Kiệt** | **Cụm 5:** Giá mùa/cuối tuần, Báo cáo & Kiến trúc/Triển khai | Đề cương, QloApps, `UC-09..10`, `RatePlan`/`Season`, Arch/Comp/Deploy, NN/g, **Màn 8** |

::: notes
- Slide 2 (Cả nhóm / Đại diện Cường & Kiệt giới thiệu ~45 giây):
- Nhóm 8 gồm 5 thành viên, mỗi thành viên chịu trách nhiệm xuyên suốt một cụm nghiệp vụ từ Chương 1 đến Chương 6 và Web Demo thực tế, bảo đảm quy định trang 1 của đề cương.
- Lưu ý MSSV của thành viên Nguyễn Hoài Quân ghi đúng định dạng `—` theo danh sách phân công chuẩn của nhóm.
:::

## Bối cảnh, Khảo sát QloApps & Quy trình Lặp và Tăng trưởng

:::::::::::::: {.columns}
::: {.column width="50%"}
### Bối cảnh & Khảo sát Hiện trạng
- **Mô hình mẫu:** Khách sạn vừa **20 phòng (`101–403`), 4 hạng phòng** (`STD 600k`, `SUP 850k`, `DLX 1.2M`, `FAM 1.8M`) và **13 dịch vụ**.
- **3 kênh bán phòng:** Website, **OTA** (Agoda, Booking.com) và Quầy Lễ tân → dễ **bán trùng phòng**, phân mảnh lịch, sót khai báo lưu trú.
- **Khảo sát QloApps:** Tham khảo tách `RoomType` vs `Room`, mã giảm giá, giá mùa; bổ sung **Room Rack** và **Khai báo Công an `23h/08h`**.
- **Phỏng vấn thực tế:** Check-in `14:00` / Check-out `12:00`; kiểm tra Minibar thủ công mất 5–10 phút.
:::
::: {.column width="50%"}
### Quy trình Lặp & Tăng trưởng (UP — 3 Vòng)
- **Vòng lặp 1 (Khảo sát & Đặt phòng):** Khảo sát QloApps/lễ tân, Use Case & luồng Đặt phòng trực tuyến + `DateRange`.
- **Vòng lặp 2 (Lưu trú & Buồng phòng):** Nghiệp vụ Lễ tân, Buồng phòng, `Folio`/`Payment`, Sơ đồ Lớp & 2 State độc lập.
- **Vòng lặp 3 (Thiết kế & Demo):** CSDL chống bán trùng, Adapter OTA/CA, 8 UI & Web Demo (`demo-web/`).
- **Lý do chọn thay Thác nước:** Quy tắc giá/hủy biến động; kiểm chứng sớm `DateRange` & chống bán trùng; chia song song 5 cụm.
:::
::::::::::::::

::: notes
- Người trình bày: Thành (Bối cảnh & QloApps) + Cường (Quy trình Lặp & Tăng trưởng).
- Nhấn mạnh 3 nỗi đau thực tế tại khách sạn 20–50 phòng và lý do chọn Unified Process qua 3 vòng lặp thay vì Waterfall (cần giảm rủi ro kỹ thuật sớm cho bài toán DateRange và Overbooking).
:::

## Quy tắc Nghiệp vụ (BR-01..12) & Yêu cầu Phi chức năng (ISO/IEC 25010)

:::::::::::::: {.columns}
::: {.column width="50%"}
### 12 Quy tắc Nghiệp vụ Trọng tâm
- **`BR-01, BR-02`:** Khoảng nửa mở $[a, b)$; `Booking` giữ `RoomType`, `Stay` mới gán `Room`.
- **`BR-03..05`:** Cọc `30%`/`100%`, `Tạm giữ` **15p**; Hủy (≥7n: 0%, 3–6n: 50%, <3n: 100%); `No-show` **18:00**.
- **`BR-06..09`:** Early/Late phụ thu `30%/50%/100%`; Giá đêm = `base × season × weekend`; tối đa `01` mã KM.
- **`BR-10` (Luật Cư trú):** Nhận phòng `< 23:00` báo **trước `23:00`**; từ `23:00` trở đi báo **trước `08:00`** hôm sau.
- **`BR-11, BR-12`:** Chỉ gán phòng `Trống sạch`; Check-out khi `Folio.balanceDue == 0`.
:::
::: {.column width="50%"}
### 7 NFR Đo kiểm chứng (ISO/IEC 25010)
- **`NFR-01` (Tin cậy — Trọng tâm):** **0% bán trùng**; ACID + `FOR UPDATE` + GiST; tải **50** luồng đồng thời → đúng **1** thành công, **49** từ chối.
- **`NFR-02` (Hiệu năng):** Tìm phòng / Room Rack ≤ `1,5s` (p95, **50.000** đơn); Check-in/out ≤ `2,0s`; **200 CCU** (lỗi < `0,1%`).
- **`NFR-03` (Sẵn sàng):** Uptime ≥ `99,5%/năm`; tự hủy đơn quá 15p trong ≤ `60s`.
- **`NFR-04` (Bảo mật):** `TLS 1.2+`, `Argon2/bcrypt`, RBAC 5 vai trò, Audit Log ≤ `1s`, timeout **30p**.
- **`NFR-05..07`:** Check-in ≤ **2 phút** & ≤ **5 click**; **0 dòng Domain sửa** khi thêm OTA (`UT ≥ 80%`); Responsive `375px–1080p`.
:::
::::::::::::::

::: notes
- Người trình bày: Tâm & Cường.
- Chú ý nhấn mạnh BR-10 (mốc 23:00 / 08:00 theo Luật Cư trú sửa đổi) và NFR-01 (Zero Double-Booking 0% bán trùng khi Website, OTA và Lễ tân cùng bấm đặt phòng cuối cùng).
:::

## Sơ đồ Use Case Tổng quát & Lập luận 3 Quan hệ UML 2.5.1

:::::::::::::: {.columns}
::: {.column width="50%"}
- **8 Tác nhân:** 5 con người (`Khách` ← `Khách lẻ`, `Khách đoàn`; `Lễ tân`; `NV buồng phòng`; `Kế toán`; `Quản lý`) + 3 ngoài (`Cổng thanh toán`, `Kênh OTA`, `Hệ thống thông báo lưu trú của cơ quan công an`).
- **`<<include>>`:** `Đặt phòng` & `Đổi phòng` ⇢ `Kiểm tra phòng trống` (bắt buộc & dùng chung, không thể tùy chọn hay tổng quát hóa).
- **`<<extend>>`:** `Áp dụng mã khuyến mãi` ⇢ `Đặt phòng` (tùy chọn tại Extension Point `[Khách có nhập mã khuyến mãi]`).
- **Tổng quát hóa:** `Thanh toán` ← `Thanh toán thẻ`, `Chuyển khoản`, `Tiền mặt` (quan hệ *is-a*, khác quy trình chi tiết).
:::
::: {.column width="50%"}
![](../uml/ch4_uc_tong_quat.png)
:::
::::::::::::::

::: notes
- Người trình bày: Cường (UC Tổng quát) & Thành/Tâm (lập luận 3 quan hệ).
- Câu hỏi phản biện #3: Vì sao không dùng <<include>> cho mã KM (vì sẽ ép 100% đơn phải nhập mã) và không dùng <<extend>> cho Kiểm tra phòng trống (vì sẽ cho phép đặt/đổi phòng mà không kiểm tra tồn kho dẫn đến Overbooking).
:::

## Sơ đồ Hoạt động Trọng tâm AD-01 (4 Làn) & Tổng quan Chương 4

:::::::::::::: {.columns}
::: {.column width="50%"}
- **Độ phủ Chương 4:** **6** sơ đồ Use Case (1 tổng quát + 5 cụm), **10** đặc tả Fully Dressed (`UC-01..10`), **5** Activity Diagrams, **6** Sequence Diagrams.
- **`AD-01` — 4 Làn xuyên suốt Check-in → Check-out:**
  - **`Khách`:** Check-in, dùng dịch vụ, yêu cầu trả phòng & thanh toán.
  - **`Lễ tân`:** Tra `Booking`, gán `Room` `Trống sạch`, khai báo CA (`23:00` / `08:00`), tất toán `Folio`.
  - **`Buồng phòng`:** Báo Minibar vào `Folio`, kiểm phòng Check-out, dọn `Trống bẩn → Đang dọn → Trống sạch`.
  - **`Kế toán`:** Đối soát thanh toán đa phương thức & xuất `Invoice`.
:::
::: {.column width="50%"}
![](../uml/ch4_activity_checkin_checkout.png)
:::
::::::::::::::

::: notes
- Người trình bày: Cường.
- AD-01 là sơ đồ hoạt động trọng tâm của Đề tài 8 với 4 làn rõ ràng: Khách – Lễ tân – Buồng phòng – Kế toán, kết nối liền mạch từ lúc khách đến Check-in, lưu trú phát sinh Minibar, kiểm phòng khi Check-out đến dọn buồng và xuất hóa đơn.
:::

## Ba Sơ đồ Tuần tự Cốt lõi (SD-01, SD-02, SD-03)

![Cốt lõi: SD-01 Đặt phòng cọc (UC-01) • SD-02 Nhận phòng & Lưu trú CA (UC-03) • SD-03 Trả phòng & Hóa đơn (UC-06) | Mở rộng: SD-04 Đổi phòng, SD-05 Ghi dịch vụ, SD-06 Hủy & No-show](assets/slide07_sd_core.png)

::: notes
- Người trình bày: Thành (SD-01), Cường (SD-02), Tâm (SD-03).
- Nhấn mạnh 100% tên lớp và phương thức trong 6 Sequence Diagrams (SD-01..06) khớp tuyệt đối với Từ điển Miền ở Chương 5: DateRange, RoomType.getAvailableCount(), Booking.confirmDeposit(), Room.isAvailable(), Stay.assignRoom(), Folio.addCharge(), Folio.recalculateTotal(), Payment.processPayment(), IResidenceDeclarationGateway.
:::

## Sơ đồ Lớp Mức Phân tích — 17 Lớp Miền & Phân tách Cốt lõi

:::::::::::::: {.columns}
::: {.column width="50%"}
- **17 lớp miền + 2 Enum (`RoomStatus`, `BookingStatus`)** đồng bộ xuyên suốt UML & CSDL.
- **`RoomType` (`1`) — `Room` (`1..*`):** `RoomType` nắm hạng phòng/quỹ/giá; `Room` là phòng vật lý (`P.301`) có trạng thái buồng độc lập.
- **`Booking` (`1`) — `Stay` (`0..*`):** `Booking` giữ chỗ theo `RoomType` (tránh phân mảnh lịch, linh hoạt khi hỏng phòng); `Stay` mới gán `Room` khi Check-in.
- **`DateRange` $[a, b)$ (Fowler Range):** `includes(d)`, `overlaps(other)` ⇔ $a_1 < b_2 \land a_2 < b_1$, `getNights()` = `b - a`.
- **`Folio 1 *-- 0..* FolioCharge` (Composition):** Không chia sẻ, xóa theo `Folio`; `Payment` đa hình (`Card`, `BankTransfer`, `Cash`).
:::
::: {.column width="50%"}
![](../uml/ch5_class_analysis.png)
:::
::::::::::::::

::: notes
- Người trình bày: Thành & Tâm.
- Câu hỏi phản biện #1 & #2:
  1) Vì sao Booking giữ theo RoomType còn Stay mới gán Room? Để tránh phân mảnh lịch phòng trống và chủ động đổi phòng khi một phòng đột xuất bảo trì.
  2) Vì sao dùng khoảng nửa mở [a, b)? Vì khách trước Check-out trước 12:00 ngày b và khách sau Check-in từ 14:00 cùng ngày a=b không hề trùng đêm lưu trú (a1 < b2 ∧ a2 < b1 cho FALSE).
:::

## Sơ đồ Lớp Thiết kế & Thảo luận GRASP `isAvailable(range)`

:::::::::::::: {.columns}
::: {.column width="50%"}
- **Trách nhiệm `isAvailable(range)` theo GRASP** (*Information Expert, Creator, Low Coupling, High Cohesion*):
- **Cấp 1 — Giai đoạn Đặt phòng (`Booking`):** **`RoomType.getAvailableCount(range)`** + `AvailabilityService` (*Pure Fabrication*): `RoomType` nắm `totalActiveRooms` & tập `Booking` giữ chỗ có `period.overlaps(range)`.
- **Cấp 2 — Giai đoạn Check-in / Đổi phòng (`Stay`):** **`Room.isAvailable(range)`**: `Room` nắm trực tiếp `status == TRONG_SACH` & lịch `Stay` thực tế.
- **Kiến trúc Thiết kế 3 tầng (DIP):** Domain (17 lớp) ← Application (4 Controllers, 5 Services) ← Infrastructure (4 Repositories, 3 Gateway Adapters).
:::
::: {.column width="50%"}
![](../uml/ch5_class_design.png)
:::
::::::::::::::

::: notes
- Người trình bày: Cường & Kiệt.
- Câu hỏi phản biện #4: Không thể gán đơn độc isAvailable() cho một lớp duy nhất. Giai đoạn đặt phòng (chưa có số phòng) thì RoomType là Information Expert; giai đoạn gán phòng thực tế lúc Check-in/Đổi phòng thì Room là Information Expert vì biết trạng thái vật lý và tập Stay đang gán.
:::

## Hai Sơ đồ Trạng thái Độc lập: `Room` (SMD-01) & `Booking` (SMD-02)

:::::::::::::: {.columns}
::: {.column width="50%"}
### SMD-01: Room (Phòng vật lý — Quân)
![Trống sạch → Có khách → Trống bẩn → Đang dọn → Trống sạch (+ Bảo trì; cấm CO_KHACH → BAO_TRI)](../uml/ch5_state_room.png)
:::
::: {.column width="50%"}
### SMD-02: Booking (Đơn đặt — Cường)
![Tạm giữ (15p) → Đã xác nhận → Đã nhận phòng → Đã trả phòng; Đã hủy & after(18:00) → Không đến](../uml/ch5_state_booking.png)
:::
::::::::::::::

::: notes
- Người trình bày: Quân (SMD-01) & Cường (SMD-02).
- Nhấn mạnh lý do tách 2 sơ đồ độc lập: khi khách Đổi phòng (UC-04), Booking vẫn là Đã nhận phòng nhưng phòng cũ chuyển Có khách -> Trống bẩn/Bảo trì và phòng mới chuyển Trống sạch -> Có khách; khi khách Trả phòng (UC-06), Booking kết thúc ở Đã trả phòng nhưng Room tiếp tục vòng lặp Trống bẩn -> Đang dọn -> Trống sạch.
- Chỉ rõ Time Event bắt buộc trên SMD-02: after(15 phút chưa cọc) -> Đã hủy; after(hết giờ giữ phòng 18:00 ngày đến mà khách chưa nhận phòng) -> Không đến (No-show).
:::

## Thiết kế CSDL 16 Bảng, Chồng lấn & Chống Bán Trùng (`NFR-01`)

:::::::::::::: {.columns}
::: {.column width="50%"}
- **16 bảng chuẩn 3NF (`database/schema.sql`):**
  - Giá/Phòng (`6`): `seasons`, `rate_plans`, `promotions`, `room_types`, `rooms`, `housekeeping_logs`.
  - Lưu trú/CA (`5`): `guests`, `bookings`, `stays`, `stay_guests`, `residence_declarations`.
  - Tài chính (`5`): `folios`, `services`, `folio_charges` (`CASCADE`), `payments` (STI), `invoices`.
- **Chồng lấn $[a_1, b_1) \cap [a_2, b_2)$ (`check_in_date < check_out_date`):**
  - `WHERE (:req_in < b.check_out_date AND b.check_in_date < :req_out)`
- **Chống bán trùng 2 lớp (Web / OTA / Lễ tân):**
  - **Lớp 1:** `SELECT ... FROM room_types FOR UPDATE` (ACID, tránh *Phantom Read*).
  - **Lớp 2 (`stays`):** `EXCLUDE USING gist (room_id WITH =, daterange(check_in_date, check_out_date, '[)') WITH &&)`.
:::
::: {.column width="50%"}
![](../uml/ch6_erd_database.png)
:::
::::::::::::::

::: notes
- Người trình bày: Thành & Cường.
- Câu hỏi phản biện #5: Vì sao khóa trên bảng cha room_types thay vì khóa trên bookings? Vì nếu chưa có booking nào cho khoảng ngày đó, khóa trên bookings không chặn được Phantom Read ở mức READ COMMITTED. Khóa dòng trên room_types tuần tự hóa mọi kênh Web/OTA/Quầy trên cùng hạng phòng chỉ trong vài mili-giây; kết hợp GiST Exclusion Constraint trên stays khóa chặt cấp phòng vật lý.
:::

## Kiến trúc 3 Tầng & Sơ đồ Thành phần (2 Adapter OTA & Công an)

:::::::::::::: {.columns}
::: {.column width="50%"}
### Kiến trúc Tổng thể 3 Tầng
![Presentation (HTTPS/RBAC) • Application/Domain (0 phụ thuộc) • Infrastructure (PostgreSQL/Adapter)](../uml/ch6_architecture.png)
:::
::: {.column width="50%"}
### Thành phần & 2 Bộ Adapter (GoF)
![IOtaChannelGateway (Booking.com, Agoda) & IResidenceDeclarationGateway (Bộ Công an) + VnPay](../uml/ch6_component.png)
:::
::::::::::::::

::: notes
- Người trình bày: Kiệt (Kiến trúc & Component) & Cường (2 Adapter).
- Câu hỏi phản biện #6: Vì sao cần Adapter cho OTA và Cổng Công an? Theo nguyên lý GoF Adapter + GRASP Protected Variations & Indirection, các hệ thống ngoài thay đổi định dạng JSON/XML và API độc lập ngoài tầm kiểm soát. Nhờ IOtaChannelGateway và IResidenceDeclarationGateway, lõi Domain (BookingService, StayService) giữ 0 dòng code bị sửa khi thêm kênh OTA mới (NFR-06).
:::

## Sơ đồ Cộng tác (`CD-01`, `CD-02`) & Sơ đồ Triển khai (`Deployment`)

:::::::::::::: {.columns}
::: {.column width="50%"}
- **2 Sơ đồ Cộng tác (đánh số phân cấp UML):**
  - **`CD-01` (Đặt phòng cọc):** `:BookingController` → `dr:DateRange`, `rt:RoomType`, `promo:PromotionCode`, `bk:Booking`, `pay:Payment`.
  - **`CD-02` (Check-in & Lưu trú):** `:StayController` → `r:Room`, `g:Guest`, `st:Stay`, `f:Folio`, `PoliceResidencePortalAdapter` (hàng đợi nếu Timeout).
- **4 Nút Triển khai & An toàn (`NFR-04`):**
  - `Website đặt phòng` & `Phần mềm quầy / Tablet` → (`HTTPS TLS 1.2+ :443`) `Máy chủ Ứng dụng` (`Nginx` + `Backend :8080`).
  - `Backend` → (`TCP/TLS :5432`) `PostgreSQL 16 (hotel_pms_db)`.
  - Kết nối `Cổng thanh toán (HMAC-SHA512)`, `Kênh OTA`, `Cổng Công an` qua `HTTPS`.
:::
::: {.column width="50%"}
![](../uml/ch6_deployment.png)
:::
::::::::::::::

::: notes
- Người trình bày: Thành (`CD-01`), Cường (`CD-02`), Kiệt (Deployment Diagram).
- Chỉ rõ trên Sơ đồ Triển khai: Nginx Reverse Proxy chấm dứt TLS 1.2+, phân tách Core Domain & External Adapters trên Backend Runtime, lưu trữ PDF hóa đơn trên Volume Storage và bảo vệ dữ liệu trên PostgreSQL 16 qua mạng riêng VPC.
:::

## Trình diễn UI (1/3) — Cụm 1: Tìm phòng, Đặt phòng & Quản lý Booking

:::::::::::::: {.columns}
::: {.column width="50%"}
### Màn 1 (Thành): Tìm & Đặt phòng (UC-01)
![DateRange nửa mở (a, b), giá theo Mùa/Cuối tuần, «extend» mã KM, đặt cọc & mô phỏng OTA](../ui-mockups/man_hinh_1.png)
:::
::: {.column width="50%"}
### Màn 2 (Thành): Quản lý Booking (UC-02)
![Lọc 7 trạng thái & 3 kênh, sửa lịch loại trừ đơn hiện tại, phí hủy BR-04, quét 15p & No-show 18h](../ui-mockups/man_hinh_2.png)
:::
::::::::::::::

::: notes
- Người trình bày: Đặng Phú Thành.
- Demo trực tiếp luồng: chọn DateRange [a, b), xem bảng phân rã giá từng đêm qua ranh giới mùa/cuối tuần (BR-08), nhập mã khuyến mãi WELCOME10 (<<extend>>), test phản hồi lỗi kép khi nhập mã hết hạn EXPIRED2025, bấm mô phỏng đặt từ OTA để chứng minh anti-overbooking (NFR-01), và test quét quá hạn 15p / No-show 18:00 ở Màn 2.
:::

## Trình diễn UI (2/3 — Trọng tâm) — Room Rack & Check-in / Lưu trú CA

:::::::::::::: {.columns}
::: {.column width="50%"}
### Màn 3 (Cường — Trọng tâm): Room Rack 20P
![Lịch 10/14 ngày 20 phòng (101–403), 5 màu SMD-01, thanh (a, b) không chồng ngày, popup ≤5 click](../ui-mockups/man_hinh_3.png)
:::
::: {.column width="50%"}
### Màn 4 (Cường): Check-in, Đổi phòng & Lưu trú
![Chỉ gán phòng Trống sạch (BR-11), Early Check-in BR-06, đổi phòng & gửi CA hạn 23:00/08:00](../ui-mockups/man_hinh_4.png)
:::
::::::::::::::

::: notes
- Người trình bày: Nguyễn Trí Cường (Trọng tâm Đề tài 8).
- Trên Màn hình 3 (Room Rack): chỉ rõ cách biểu diễn khoảng nửa mở [a, b) giúp khách Check-out và khách Check-in cùng ngày nằm kế tiếp nhau không chồng đè; 5 mã màu chuẩn SMD-01; bấm vào thanh lưu trú mở popup thao tác nhanh <= 5 click (NFR-05).
- Trên Màn hình 4: chứng minh khóa chọn phòng chưa Trống sạch (BR-11), thử mốc giờ 07:30 (Early 50%) và 23:20 (hạn thông báo lưu trú tự nhảy sang 08:00 sáng hôm sau theo BR-10).
:::

## Trình diễn UI (3/3) — Dịch vụ, Check-out, Buồng phòng & Báo cáo

:::::::::::::: {.columns}
::: {.column width="50%"}
### Màn 6 (Tâm): Check-out, Thanh toán & Hóa đơn
![Folio tổng hợp, Late BR-07, 3 PTTT (Thẻ/CK/Tiền mặt), balanceDue==0 (BR-12) & Invoice VAT](../ui-mockups/man_hinh_6.png)
:::
::: {.column width="50%"}
### Màn 5 (Tâm), Màn 7 (Quân), Màn 8 (Kiệt) & Demo
![Màn 5 (Folio 13 DV) • Màn 7 (Buồng phòng SMD-01) • Màn 8 (Giá mùa/Occupancy) • NN/g 4,8/5](assets/slide16_screens_5_7_8.png)
:::
::::::::::::::

::: notes
- Người trình bày: Tâm (Màn 5–6), Quân (Màn 7), Kiệt (Màn 8 & Đánh giá NN/g).
- Kịch bản Live Web Demo 10 phút trên demo-web/:
  1) Màn 1: Đặt phòng & thử tranh chấp OTA (Thành);
  2) Màn 3 & 4: Room Rack, Check-in & gửi Lưu trú CA mốc 23:20 -> 08:00 (Cường);
  3) Màn 5 & 6: Thêm Minibar vào Folio, Check-out Late 16:00 (50%), thanh toán & xuất Hóa đơn VAT (Tâm);
  4) Màn 7: Dọn phòng Trống bẩn -> Đang dọn -> Trống sạch & chặn CO_KHACH -> BAO_TRI (Quân);
  5) Màn 8: Xem Occupancy %, thử DateRange.overlaps() & nêu kết quả NN/g 4,8/5,0 cùng 57/57 test pass (Kiệt).
:::

## Kết luận, Bảng Tự đánh giá Nhóm (CLO6) & Lời cảm ơn

**Kết quả:** Hoàn thiện **27** sơ đồ UML, **16** bảng CSDL (`schema.sql`), Web Demo **8** màn hình (**NN/g `4,8/5,0`**, **`57/57`** test pass). **Hướng phát triển:** Tích hợp API OTA/Công an thật, khóa thẻ từ IoT.

| STT | MSSV | Thành viên | Cụm Use Case Phụ trách | Đóng góp | Tự đánh giá CLO6 |
| :---: | :---: | :--- | :--- | :---: | :---: |
| **1** | `3124411275` | **Đặng Phú Thành** | **Cụm 1:** Đặt phòng Online/OTA, Khuyến mãi, Cọc & Hủy | **20%** | **100% (Hoàn thành tốt)** |
| **2** | `3124411049` | **Nguyễn Trí Cường** | **Cụm 2:** Check-in, Đổi phòng, Room Rack & Lưu trú CA | **20%** | **100% (Hoàn thành tốt)** |
| **3** | `3124411267` | **Võ Huỳnh Thanh Tâm** | **Cụm 3:** Dịch vụ `Folio`, Check-out, Thanh toán & Hóa đơn | **20%** | **100% (Hoàn thành tốt)** |
| **4** | `3124411249` | **Nguyễn Hoài Quân** | **Cụm 4:** Buồng phòng (`SMD-01`), Bảo trì & Hồ sơ Khách | **20%** | **100% (Hoàn thành tốt)** |
| **5** | `3124411142` | **Lê Anh Kiệt** | **Cụm 5:** Giá mùa/cuối tuần, Báo cáo & Kiến trúc/Triển khai | **20%** | **100% (Hoàn thành tốt)** |

**Trân trọng cảm ơn Giảng viên & Hội đồng đã lắng nghe! (Sẵn sàng Demo trực tiếp & Vấn đáp)**

::: notes
- Cả nhóm tổng kết ngắn gọn trong 30 giây và mời Giảng viên đặt câu hỏi phản biện hoặc yêu cầu thao tác trực tiếp trên bản Web Demo (`http://localhost:8080/#screen-3`).
:::
