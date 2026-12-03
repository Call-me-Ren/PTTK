# BÁO CÁO CUỐI KỲ ĐỒ ÁN MÔN HỌC

**TRƯỜNG ĐẠI HỌC SÀI GÒN (SGU) — KHOA CÔNG NGHỆ THÔNG TIN**  
**Học phần:** Phân tích thiết kế hướng đối tượng (`841111`) — Lớp Chiều Thứ 6  
**Học kỳ:** 1 — **Năm học:** 2026 – 2027  
**Thời gian thực hiện:** `21/11/2026` $\rightarrow$ `05/12/2026`

---

## ĐỀ TÀI 8: HỆ THỐNG ĐẶT PHÒNG VÀ QUẢN LÝ KHÁCH SẠN
*(Hotel Booking & Management System)*

> **Tóm tắt phạm vi & trọng tâm:** Phân tích và thiết kế hướng đối tượng theo chuẩn **UML 2.5.1** cho khách sạn quy mô vừa (mô hình chuẩn **4 hạng phòng, 20 phòng `101–403`**, **13 dịch vụ phụ trợ**, **8 tác nhân**). Trọng tâm gồm: tổ chức Sơ đồ Use Case bằng đủ 3 quan hệ (`<<include>>`, `<<extend>>`, Tổng quát hóa) kèm lập luận; mô hình hóa khoảng thời gian lưu trú nửa mở `DateRange [a, b)` theo mẫu Martin Fowler từ lớp miền đến truy vấn và khóa chống bán trùng CSDL; phân tách `RoomType` vs `Room`, `Booking` vs `Stay` theo GRASP; 2 Sơ đồ Trạng thái độc lập (`Room`, `Booking`); kiến trúc phân tầng với 2 bộ **Adapter** (`OTA`, `Công an`); thiết kế **8 màn hình giao diện** (trọng tâm **Room Rack — Sơ đồ phòng theo ngày cho lễ tân**) và bản **Web Demo chạy trực tiếp (`demo-web/`)**.

### Danh sách Thành viên Thực hiện — Nhóm 8 (5 thành viên)

| STT | MSSV | Họ và Tên | Cụm Use Case Phụ trách Xuyên suốt | Tỷ lệ Đóng góp |
| :---: | :---: | :--- | :--- | :---: |
| **1** | `3124411275` | **Đặng Phú Thành** | **Cụm 1:** Tìm kiếm, Đặt phòng trực tuyến/OTA, Áp dụng mã khuyến mãi (`<<extend>>`), Đặt cọc & Sửa/Hủy đặt phòng (`UC-01`, `UC-02`) | **20%** |
| **2** | `3124411049` | **Nguyễn Trí Cường** | **Cụm 2:** Nghiệp vụ Lễ tân — Nhận phòng (`Check-in`), Gán phòng cụ thể, Đổi phòng (`<<include>>`), Sơ đồ phòng theo ngày & Thông báo lưu trú Công an (`UC-03`, `UC-04`) | **20%** |
| **3** | `3124411267` | **Võ Huỳnh Thanh Tâm** | **Cụm 3:** Ghi nhận dịch vụ phát sinh vào `Folio`, Trả phòng (`Check-out`), Tổng quát hóa Thanh toán (Thẻ / Chuyển khoản / Tiền mặt) & Xuất hóa đơn (`UC-05`, `UC-06`) | **20%** |
| **4** | `3124411249` | **Nguyễn Hoài Quân** | **Cụm 4:** Quản lý tình trạng Buồng phòng (`Housekeeping`), Xử lý Bảo trì phòng & Hồ sơ Khách lưu trú (`UC-07`, `UC-08`) | **20%** |
| **5** | `3124411142` | **Lê Anh Kiệt** | **Cụm 5:** Cấu hình giá theo mùa (`Season`) & cuối tuần (`RatePlan`), Báo cáo công suất phòng & Kiến trúc/Thành phần/Triển khai hệ thống (`UC-09`, `UC-10`) | **20%** |

### Hồ sơ Bàn giao Đi kèm trong Dự án

| Loại sản phẩm | Đường dẫn / Tên tệp | Nội dung tóm tắt |
| :--- | :--- | :--- |
| **Đề cương đồ án** | `docs/01_De_Cuong_Do_An.md` / `.docx` | Đặt vấn đề, mục tiêu, phạm vi, quy trình phát triển và bảng phân công 5 cụm. |
| **Báo cáo tiến độ** | `docs/02_Bao_Cao_Tien_Do.md` / `.docx` | Tổng kết mốc hoàn thành 70% từ Chương 1 đến Chương 5. |
| **Báo cáo cuối kỳ** | `docs/03_Bao_Cao_Cuoi_Ky.md` / `.docx` | Hồ sơ hợp nhất toàn bộ Chương 1, 3, 4, 5, 6, Kết luận (CLO6), Tài liệu tham khảo & Phụ lục. |
| **Mô hình UML gốc** | `uml/*.puml`, `uml/ch4_uc_tong_quat.drawio` | **27 tệp nguồn PlantUML** + `1` tệp `draw.io` + bộ ảnh xuất `.png`/`.svg`. |
| **Script CSDL 3NF** | `database/schema.sql` | Script DDL PostgreSQL 15+ (16 bảng, 10 chỉ mục, GiST Exclusion, dữ liệu mẫu & truy vấn chuẩn). |
| **Web Demo & 8 UI** | `demo-web/`, `ui-mockups/man_hinh_1..8.png` | Ứng dụng Web Demo chạy offline/local đầy đủ 8 màn hình + **57/57** kiểm thử tự động đạt 100%. |

---

# MỤC LỤC

> **Ghi chú về cấu trúc đánh số chương:** Báo cáo tuân thủ đúng thứ tự cấu trúc đề cương của giảng viên học phần `841111`: **Chương 1 (Tổng quan) $\rightarrow$ Chương 3 (Khảo sát hiện trạng và yêu cầu) $\rightarrow$ Chương 4 (Mô hình hóa yêu cầu) $\rightarrow$ Chương 5 (Phân tích) $\rightarrow$ Chương 6 (Thiết kế) $\rightarrow$ Kết luận $\rightarrow$ Tài liệu tham khảo $\rightarrow$ Phụ lục**. Các cơ sở lý thuyết về UML 2.5.1, mẫu Martin Fowler Range và nguyên lý GRASP được vận dụng và giải trình trực tiếp trong từng chương tương ứng.

## Nội dung chính của Báo cáo

- **TRANG BÌA**
- **MỤC LỤC & DANH MỤC HÌNH ẢNH, SƠ ĐỒ**
- **CHƯƠNG 1. TỔNG QUAN**
  - 1.1. Bối cảnh và Bài toán
  - 1.2. Mục tiêu của Hệ thống
  - 1.3. Phạm vi Đề tài (8 Tác nhân, Chức năng trong & ngoài phạm vi)
  - 1.4. Lựa chọn Quy trình Phát triển Phần mềm (Mô hình Lặp và Tăng trưởng)
- **CHƯƠNG 3. KHẢO SÁT HIỆN TRẠNG VÀ YÊU CẦU**
  - 3.1. Kết quả Khảo sát Hiện trạng (QloApps, Phỏng vấn thực tế, Bảng giá 13 dịch vụ `Service`)
  - 3.2. Bảng Quy tắc Nghiệp vụ (`BR-01` $\rightarrow$ `BR-12`)
  - 3.3. Yêu cầu Chức năng (`FR-01` $\rightarrow$ `FR-24` theo 8 tác nhân)
  - 3.4. Yêu cầu Phi chức năng (`NFR-01` $\rightarrow$ `NFR-07` theo chuẩn ISO/IEC 25010)
  - 3.5. Bảng Thuật ngữ (Glossary — 17 thuật ngữ chuẩn)
- **CHƯƠNG 4. MÔ HÌNH HÓA YÊU CẦU**
  - 4.1. Sơ đồ Use Case Tổng quát, Lập luận 3 Quan hệ bắt buộc & 5 Sơ đồ Phân rã theo 5 Cụm
  - 4.2. Đặc tả chi tiết 10 Use Case chính (`UC-01` $\rightarrow$ `UC-10`, chuẩn Fully Dressed)
  - 4.3. Sơ đồ Hoạt động (`AD-01` $\rightarrow$ `AD-05`, trọng tâm `AD-01` 4 làn Swimlanes)
  - 4.4. Sơ đồ Tuần tự (`SD-01` $\rightarrow$ `SD-06`, gồm 3 sơ đồ bắt buộc & 3 sơ đồ mở rộng)
- **CHƯƠNG 5. PHÂN TÍCH**
  - 5.1. Sơ đồ Lớp Mức Phân tích (17 lớp miền & 2 Enumerations)
  - 5.2. Mô tả chi tiết 17 Lớp, Giải thích Composition (`Folio *-- FolioCharge`) & Thảo luận GRASP `isAvailable(range)`
  - 5.3. Sơ đồ Lớp Mức Thiết kế (3 tầng Domain – Application – Infrastructure & 3 Gateway/Adapter)
  - 5.4. Hai Sơ đồ Trạng thái Độc lập (`SMD-01` cho `Room` & `SMD-02` cho `Booking`)
- **CHƯƠNG 6. THIẾT KẾ**
  - 6.1. Thiết kế Dữ liệu (ERD 16 bảng chuẩn 3NF, Công thức chồng lấn $[a_1, b_1) \cap [a_2, b_2)$, Cơ chế 2 lớp chống bán trùng)
  - 6.2. Thiết kế Kiến trúc Tổng thể (3 tầng kết hợp Ports & Adapters)
  - 6.3. Thiết kế Thành phần & 2 bộ Adapter bắt buộc (OTA & Cổng Thông báo lưu trú Công an)
  - 6.4. Sơ đồ Cộng tác (`CD-01` Đặt phòng có đặt cọc & `CD-02` Nhận phòng, thông báo lưu trú)
  - 6.5. Thiết kế Giao diện (8 Màn hình Web Demo, Phản hồi lỗi kép & Tự đánh giá 10 Usability Heuristics NN/g)
  - 6.6. Thiết kế Triển khai (Deployment Diagram & Giao thức bảo mật kết nối)
- **KẾT LUẬN**
  - 1. Kết quả đạt được
  - 2. Hạn chế còn tồn tại
  - 3. Hướng phát triển trong tương lai
  - 4. Bảng phân công và tự đánh giá nhóm (CLO6 — 5 thành viên)
- **TÀI LIỆU THAM KHẢO**
- **PHỤ LỤC KHẢO SÁT HIỆN TRẠNG**
  - Phụ lục A. Biên bản Phỏng vấn Nhân sự Vận hành Khách sạn
  - Phụ lục B. Kết quả Khảo sát Hệ thống Mẫu QloApps (`demo.qloapps.com`)
  - Phụ lục C. Phiếu Khảo sát Nhanh Trải nghiệm Đặt phòng Khách hàng

## Danh mục 35 Sơ đồ UML và Màn hình Giao diện trong Báo cáo

| TT | Chương | Tên Sơ đồ / Hình minh họa | Tệp nguồn / Đường dẫn ảnh |
| :---: | :---: | :--- | :--- |
| **1** | Ch. 4 | Sơ đồ Use Case Tổng quát (8 tác nhân, 3 quan hệ chuẩn) | `uml/ch4_uc_tong_quat.puml` (`.drawio`, `.png`) |
| **2–6** | Ch. 4 | 5 Sơ đồ Use Case Phân rã theo 5 Cụm Thành viên | `uml/ch4_uc_cum_1.puml` $\rightarrow$ `ch4_uc_cum_5.puml` |
| **7** | Ch. 4 | `AD-01`: Quy trình xuyên suốt Nhận phòng đến Trả phòng (4 làn) | `uml/ch4_activity_checkin_checkout.puml` |
| **8–11** | Ch. 4 | `AD-02` $\rightarrow$ `AD-05`: Đặt phòng, Dịch vụ/Trả phòng, Dọn buồng, Đổi phòng | `uml/ch4_activity_*.puml` |
| **12–17** | Ch. 4 | `SD-01` $\rightarrow$ `SD-06`: 6 Sơ đồ Tuần tự (3 bắt buộc + 3 mở rộng) | `uml/ch4_seq_*.puml` |
| **18** | Ch. 5 | Sơ đồ Lớp Mức Phân tích (Analysis Class Diagram — 17 lớp) | `uml/ch5_class_analysis.puml` |
| **19** | Ch. 5 | Sơ đồ Lớp Mức Thiết kế (Design Class Diagram — 3 tầng + Adapter) | `uml/ch5_class_design.puml` |
| **20–21** | Ch. 5 | `SMD-01` (`Room`) & `SMD-02` (`Booking`): 2 Sơ đồ Trạng thái Độc lập | `uml/ch5_state_room.puml`, `ch5_state_booking.puml` |
| **22** | Ch. 6 | Lược đồ Cơ sở dữ liệu Quan hệ (ERD 16 bảng chuẩn 3NF) | `uml/ch6_erd_database.puml` |
| **23** | Ch. 6 | Sơ đồ Kiến trúc Tổng thể Phân tầng (Layered Architecture) | `uml/ch6_architecture.puml` |
| **24** | Ch. 6 | Sơ đồ Thành phần (Component Diagram + 2 Adapter OTA & Công an) | `uml/ch6_component.puml` |
| **25–26** | Ch. 6 | `CD-01` & `CD-02`: 2 Sơ đồ Cộng tác (Đặt phòng & Nhận phòng) | `uml/ch6_collab_booking.puml`, `ch6_collab_checkin.puml` |
| **27–34** | Ch. 6 | 8 Màn hình Giao diện Thực tế từ `demo-web/` (trọng tâm Màn hình 3 Room Rack) | `ui-mockups/man_hinh_1.png` $\rightarrow$ `man_hinh_8.png` |
| **35** | Ch. 6 | Sơ đồ Triển khai Hệ thống (Deployment Diagram) | `uml/ch6_deployment.puml` |

---

# CHƯƠNG 1. TỔNG QUAN

---

## 1.1. Bối cảnh và Bài toán

Trong lĩnh vực kinh doanh lưu trú, các khách sạn quy mô vừa (từ 20 đến 50 phòng) đóng vai trò phổ biến tại các đô thị và điểm du lịch. Khác với mô hình homestay nhỏ lẻ chỉ ghi chép thủ công hoặc chuỗi khách sạn lớn dùng các hệ thống ERP đắt đỏ, khách sạn quy mô vừa hiện nay thường vận hành bán phòng đa kênh:
1. **Kênh trực tiếp trực tuyến:** Khách hàng tìm kiếm phòng trống và đặt phòng qua website của khách sạn.
2. **Kênh bán phòng trực tuyến (OTA):** Khách đặt qua các nền tảng trung gian như Agoda, Booking.com, Traveloka.
3. **Kênh tại quầy (Walk-in / Hotline):** Lễ tân tiếp nhận yêu cầu đặt phòng trực tiếp hoặc qua điện thoại.

Khi thiếu một hệ thống phần mềm tập trung và mô hình hóa chặt chẽ về thời gian lưu trú, công tác vận hành phát sinh nhiều bất cập:
- **Rủi ro bán trùng phòng (Overbooking):** Hai đơn đặt phòng từ Website, OTA và Lễ tân có thể cùng giữ một phòng trống cuối cùng trong cùng khoảng ngày.
- **Lẫn lộn giữa loại phòng và phòng vật lý:** Nếu gán cứng số phòng (ví dụ `P.301`) ngay từ lúc đặt phòng trước nhiều tuần, khách sạn sẽ bị phân mảnh lịch trống và lúng túng khi phòng đó gặp sự cố bảo trì hoặc khách trước trả phòng muộn.
- **Sai sót công nợ và giá linh hoạt:** Giá phòng biến động theo mùa cao điểm/thấp điểm (`Season`), ngày cuối tuần (`RatePlan`), mã khuyến mãi, phụ thu nhận phòng sớm – trả phòng muộn, cùng các khoản dịch vụ phát sinh tại chỗ (Minibar, giặt là, nhà hàng).
- **Áp lực tuân thủ quy định lưu trú:** Theo Luật Cư trú sửa đổi, cơ sở lưu trú phải thông báo lưu trú cho cơ quan công an trước **23:00** hàng ngày (trường hợp khách đến sau 23:00 thì phải thông báo trước **08:00** sáng ngày hôm sau). Việc nhập liệu thủ công từ giấy tờ dễ gây sót hoặc trễ hạn.

Vì vậy, việc phân tích và thiết kế **Hệ thống đặt phòng và quản lý khách sạn** theo hướng đối tượng là cần thiết nhằm thống nhất quy trình từ đặt phòng, nhận phòng, phục vụ lưu trú, trả phòng đến quản lý buồng phòng và báo cáo doanh thu.

---

## 1.2. Mục tiêu của Hệ thống

1. **Quản lý tập trung và chống bán trùng phòng:** Đồng bộ tồn kho phòng trống theo thời gian thực giữa Website đặt phòng, các kênh OTA và quầy Lễ tân; đảm bảo tuyệt đối không bán trùng phòng trên cùng khoảng ngày lưu trú.
2. **Mô hình hóa chính xác nghiệp vụ khách sạn:**
   - Tách bạch rõ **Loại phòng (`RoomType`)** và **Phòng vật lý (`Room`)**; tách bạch **Đặt phòng giữ chỗ (`Booking`)** và **Lượt lưu trú thực tế (`Stay`)**.
   - Áp dụng lớp giá trị **`DateRange`** với khoảng nửa mở $[a, b)$ để tính số đêm lưu trú và kiểm tra chồng lấn lịch chính xác.
3. **Chuẩn hóa vòng đời phòng và đơn đặt phòng:** Theo dõi độc lập trạng thái vật lý của từng phòng (`Trống sạch`, `Có khách`, `Trống bẩn`, `Đang dọn`, `Bảo trì`) và vòng đời đơn đặt phòng (`Tạm giữ`, `Đã xác nhận`, `Đã nhận phòng`, `Đã trả phòng`, `Đã hủy`, `Không đến`).
4. **Minh bạch tài chính và hỗ trợ vận hành:** Tập trung toàn bộ tiền phòng, tiền cọc và dịch vụ phát sinh vào hồ sơ thanh toán **`Folio`**; hỗ trợ thanh toán đa phương thức (`Payment`: Thẻ, Chuyển khoản, Tiền mặt), xuất hóa đơn (`Invoice`) và báo cáo công suất phòng.
5. **Tích hợp linh hoạt với hệ thống ngoài:** Sử dụng mẫu thiết kế `Adapter` (`IOtaChannelGateway`, `IResidenceDeclarationGateway`) để kết nối **Cổng thanh toán**, **Kênh OTA** và **Hệ thống thông báo lưu trú của cơ quan công an** mà không làm xáo trộn lõi nghiệp vụ.

---

## 1.3. Phạm vi Đề tài

### 1.3.1. Đối tượng và Tác nhân tham gia
Hệ thống phục vụ một khách sạn quy mô vừa (mô hình mẫu gồm 4 hạng phòng, 20 phòng vật lý từ tầng 1 đến tầng 4: `101–106`, `201–206`, `301–305`, `401–403`) với **8 tác nhân**:
- **5 tác nhân nội bộ / người dùng:**
  1. `Khách` (tổng quát hóa thành `Khách lẻ` và `Khách đoàn`).
  2. `Lễ tân`.
  3. `Nhân viên buồng phòng`.
  4. `Kế toán`.
  5. `Quản lý`.
- **3 tác nhân hệ thống ngoài:**
  6. `Cổng thanh toán`.
  7. `Kênh bán phòng trực tuyến (OTA)`.
  8. `Hệ thống thông báo lưu trú của cơ quan công an`.

### 1.3.2. Các chức năng trong phạm vi
- **Đặt phòng & Khuyến mãi:** Tìm phòng trống theo khoảng ngày và loại phòng; đặt phòng trực tuyến/tại quầy/OTA; áp dụng mã khuyến mãi (`PromotionCode`); thanh toán đặt cọc; sửa hoặc hủy đặt phòng (tính phí hủy theo quy định).
- **Lễ tân & Lưu trú:** Xem sơ đồ phòng theo ngày (Room Rack); nhận phòng (Check-in) và gán phòng cụ thể; đổi phòng; thu thập thông tin CCCD/Hộ chiếu và gửi thông báo lưu trú qua cổng công an.
- **Dịch vụ & Thanh toán:** Ghi nhận dịch vụ phát sinh (Minibar, giặt là, nhà hàng, Spa/khác) vào `Folio`; trả phòng (Check-out); tính phụ thu nhận sớm/trả muộn; thanh toán bằng Thẻ, Chuyển khoản hoặc Tiền mặt; xuất hóa đơn (`Invoice`).
- **Buồng phòng & Hồ sơ khách:** Cập nhật trạng thái buồng phòng (`Trống bẩn → Đang dọn → Trống sạch`), ghi nhận bảo trì phòng (`Bảo trì`); quản lý hồ sơ khách lưu trú.
- **Quản trị giá & Báo cáo:** Cấu hình giá theo mùa (`Season`) và chính sách giá cuối tuần (`RatePlan`); xem báo cáo công suất phòng và doanh thu.

### 1.3.3. Giới hạn ngoài phạm vi
- Không bao gồm nghiệp vụ quản lý nhân sự, chấm công, tính lương nhân viên khách sạn.
- Không bao gồm hệ thống kế toán thuế tổng hợp đa chi nhánh hay quản lý kho nguyên vật liệu bếp nhà hàng.
- Không tích hợp điều khiển phần cứng khóa thẻ từ/IoT thực tế tại phòng (chỉ mô hình hóa ở mức phần mềm quản lý).

---

## 1.4. Lựa chọn Quy trình Phát triển Phần mềm

### 1.4.1. Quy trình được chọn: Mô hình Lặp và Tăng trưởng (Iterative & Incremental / Unified Process)
Trong đồ án này, nhóm lựa chọn **Quy trình Lặp và Tăng trưởng (Iterative & Incremental Development)** dựa trên tinh thần của **Unified Process (UP)** — quy trình chuẩn được trình bày xuyên suốt trong giáo trình *Applying UML and Patterns* của Craig Larman.

Hệ thống được chia thành **3 vòng lặp (Iterations)** tăng dần giá trị:
- **Vòng lặp 1 (Cốt lõi đặt phòng & khảo sát):** Thu thập yêu cầu từ QloApps và phỏng vấn lễ tân; mô hình hóa Use Case và luồng đặt phòng trực tuyến có đặt cọc, kiểm tra khoảng ngày `DateRange`.
- **Vòng lặp 2 (Vận hành lưu trú & buồng phòng):** Mở rộng nghiệp vụ Lễ tân (Nhận phòng, Đổi phòng, Thông báo lưu trú), Buồng phòng (Housekeeping, Bảo trì) và Ghi dịch vụ phát sinh/Trả phòng (`Folio`, `Payment`), hoàn thiện Sơ đồ lớp và 2 Sơ đồ trạng thái.
- **Vòng lặp 3 (Thiết kế kiến trúc, tích hợp & hoàn thiện):** Chuẩn hóa CSDL chống bán trùng, thiết kế Adapter cho OTA và Cổng công an, xây dựng 8 màn hình giao diện (đặc biệt là Sơ đồ phòng theo ngày) cùng bản Web Demo để kiểm chứng luồng nghiệp vụ.

### 1.4.2. Lý do lựa chọn mô hình Lặp & Tăng trưởng thay vì Thác nước (Waterfall)
1. **Nghiệp vụ khách sạn có nhiều quy tắc biến động:** Chính sách đặt cọc, bậc phí hủy phòng, phụ thu nhận sớm/trả muộn và quy tắc giá theo mùa dễ thay đổi hoặc phát sinh ngoại lệ khi đối chiếu với lễ tân và bản mẫu giao diện. Mô hình Thác nước đóng băng yêu cầu ngay từ đầu sẽ gặp rủi ro sửa đổi lớn ở giai đoạn cuối.
2. **Giảm thiểu rủi ro kỹ thuật trọng yếu sớm:** Các bài toán khó của đề tài — như phân biệt `RoomType` với `Room`, kiểm tra chồng lấn `DateRange` $[a_1, b_1) \cap [a_2, b_2)$ và chống bán trùng giữa nhiều kênh — được kiểm chứng ngay từ các vòng lặp đầu qua sơ đồ tuần tự, mô hình lớp và bản mẫu giao diện thay vì đợi đến cuối kỳ.
3. **Phù hợp với phân công song song của nhóm 5 thành viên:** Sau khi thống nhất khung yêu cầu và từ điển lớp lõi ở Vòng 1, 5 thành viên có thể phát triển song song 5 cụm Use Case (Đặt phòng, Lễ tân, Thanh toán, Buồng phòng, Giá & Báo cáo) qua từng vòng lặp rồi tích hợp mượt mà ở giai đoạn thiết kế và Web Demo.

---

# CHƯƠNG 3. KHẢO SÁT HIỆN TRẠNG VÀ YÊU CẦU

---

## 3.1. Kết quả Khảo sát Hiện trạng

Để nắm bắt chính xác quy trình nghiệp vụ thực tế của một khách sạn quy mô vừa (20–50 phòng), nhóm đã kết hợp hai kỹ thuật thu thập yêu cầu:
1. **Khảo sát phần mềm chuẩn ngành (Benchmarking) trên bản demo QloApps** (hệ thống quản lý khách sạn và đặt phòng mã nguồn mở).
2. **Phỏng vấn trực tiếp nhân sự vận hành** (Lễ tân và Nhân viên buồng phòng) tại khách sạn quy mô vừa kết hợp thu thập biểu mẫu, bảng giá và văn bản pháp lý liên quan.

### 3.1.1. Kết quả khảo sát hệ thống QloApps (Front-Office & Back-Office)
- **Trang đặt phòng trực tuyến (Front-Office):**
  - Khách chọn khoảng ngày `Check-in Date` – `Check-out Date` và số lượng khách; hệ thống lọc các hạng phòng (`Room Type`) còn trống thay vì hiển thị từng số phòng cụ thể.
  - Khách có thể chọn nhiều phòng, áp dụng mã giảm giá (`Voucher / Promo Code` — ánh xạ sang lớp `PromotionCode`) tại bước thanh toán giỏ hàng và thanh toán đặt cọc qua cổng thanh toán.
- **Trang quản trị (Back-Office):**
  - Quản trị viên cấu hình danh mục `Room Type` (giá cơ bản, sức chứa, tiện nghi) tách riêng với danh sách `Rooms` (số phòng `101`, `102`... gắn trạng thái sẵn sàng / đang sửa chữa).
  - Hỗ trợ cấu hình `Price Rules / Feature Pricing` theo khoảng ngày (mùa cao điểm, cuối tuần).
  - Hỗ trợ luồng `Orders` (đơn đặt phòng) chuyển sang gán phòng cụ thể khi khách đến, ghi nhận dịch vụ bổ sung (`Additional Facilities`) và xuất hóa đơn khi trả phòng.
- **Điểm cần điều chỉnh cho bài toán Việt Nam:** QloApps chưa tích hợp sẵn quy trình **Khai báo lưu trú cho cơ quan công an Việt Nam** theo mốc 23:00 / 08:00 và chưa có màn hình **Sơ đồ phòng theo ngày (Room Rack Calendar)** tối ưu thao tác kéo-thả/chọn nhanh cho lễ tân Việt Nam.

### 3.1.2. Kết quả phỏng vấn Lễ tân, Buồng phòng & Thu thập dữ liệu thực tế
- **Quy mô mô hình hóa (Khách sạn mẫu 4 tầng, 20 phòng, 4 hạng phòng):**
  - `Standard (STD)`: 6 phòng (`101`–`106`), giá cơ bản `600.000 VNĐ/đêm`, tối đa 2 khách.
  - `Superior (SUP)`: 6 phòng (`201`–`206`), giá cơ bản `850.000 VNĐ/đêm`, tối đa 2 khách.
  - `Deluxe (DLX)`: 5 phòng (`301`–`305`), giá cơ bản `1.200.000 VNĐ/đêm`, tối đa 3 khách.
  - `Family Suite (FAM)`: 3 phòng (`401`–`403`), giá cơ bản `1.800.000 VNĐ/đêm`, tối đa 4 khách.
- **Giờ quy định & Vận hành tại quầy:**
  - Giờ nhận phòng tiêu chuẩn (Check-in): từ **14:00**. Giờ trả phòng tiêu chuẩn (Check-out): trước **12:00** trưa.
  - Khách đặt phòng chỉ chọn hạng phòng; khi Check-in lễ tân mới xem sơ đồ phòng (`Room Rack`) để chọn phòng có trạng thái `Trống sạch`, thu CCCD/Hộ chiếu để quét/nhập thông tin khai báo lưu trú.
  - Khi trả phòng, lễ tân thường mất 5–10 phút chờ nhân viên buồng phòng kiểm tra Minibar (điện đàm/bộ đàm) nếu không có phần mềm cập nhật dịch vụ phát sinh theo thời gian thực.

### 3.1.3. Bảng giá dịch vụ phụ trợ (`Service`) thu thập thực tế
Nhóm thu thập bảng giá dịch vụ đi kèm đang áp dụng tại khách sạn để chuẩn hóa thành danh mục `Service` phục vụ ghi nhận `FolioCharge` vào `Folio` của lượt lưu trú:

| STT | Mã dịch vụ (`serviceCode`) | Nhóm dịch vụ (`category`) | Tên dịch vụ (`name`) | Đơn vị tính (`unit`) | Đơn giá (`unitPrice` — VNĐ) |
| :---: | :---: | :--- | :--- | :---: | :---: |
| **1** | `MB-01` | **Minibar** | Nước suối tinh khiết 500ml | Chai | `20.000` |
| **2** | `MB-02` | **Minibar** | Nước ngọt có gas (Coca/Pepsi) | Lon | `30.000` |
| **3** | `MB-03` | **Minibar** | Bia lon cao cấp (Heineken/Tiger) | Lon | `50.000` |
| **4** | `MB-04` | **Minibar** | Snack / Hạt điều rang muối | Gói | `35.000` |
| **5** | `GL-01` | **Giặt là** | Giặt ủi quần áo thường (trả sau 24h) | Kg | `40.000` |
| **6** | `GL-02` | **Giặt là** | Giặt hấp đồ Vest / Áo dài / Váy cao cấp | Bộ | `120.000` |
| **7** | `GL-03` | **Giặt là** | Ủi phẳng lấy nhanh trong ngày | Món | `30.000` |
| **8** | `NH-01` | **Nhà hàng** | Buffet sáng (khách đặt phòng không kèm ăn sáng) | Suất | `150.000` |
| **9** | `NH-02` | **Nhà hàng** | Phục vụ bữa ăn tại phòng (Room Service) | Phần | `180.000` |
| **10** | `NH-03` | **Nhà hàng** | Nước ép trái cây tươi / Cà phê pha máy | Ly | `65.000` |
| **11** | `SP-01` | **Spa / Khác** | Massage thư giãn toàn thân (60 phút) | Lượt | `350.000` |
| **12** | `SP-02` | **Spa / Khác** | Xe đưa đón sân bay 4 chỗ (1 chiều) | Chuyến | `300.000` |
| **13** | `SP-03` | **Spa / Khác** | Kê thêm giường phụ (Extra Bed) | Đêm | `250.000` |

> *Ghi chú:* Đơn giá trên đã bao gồm thuế GTGT (VAT) theo quy định hiện hành; khi lễ tân hoặc buồng phòng ghi nhận dịch vụ cho một `Stay`, hệ thống tạo dòng `FolioCharge` lưu lại `unitPrice` tại thời điểm phát sinh để không bị sai lệch nếu bảng giá thay đổi về sau.

---

## 3.2. Bảng Quy tắc Nghiệp vụ (Business Rules)

Toàn bộ các ràng buộc vận hành, chính sách giá, hủy phòng và quy định pháp lý được chuẩn hóa thành **12 quy tắc nghiệp vụ (`BR-01` → `BR-12`)**:

| Mã quy tắc | Tên quy tắc | Nội dung chi tiết |
| :---: | :--- | :--- |
| **`BR-01`** | **Khoảng thời gian lưu trú nửa mở** | Thời gian lưu trú của mọi `Booking` và `Stay` được biểu diễn bằng khoảng nửa mở $[a, b)$ với $a$ là ngày nhận phòng dự kiến, $b$ là ngày trả phòng dự kiến ($a < b$). Số đêm lưu trú = $b - a$. Hai khoảng $[a_1, b_1)$ và $[a_2, b_2)$ chồng lấn khi và chỉ khi $(a_1 < b_2) \land (a_2 < b_1)$. |
| **`BR-02`** | **Phân biệt Loại phòng và Phòng vật lý** | Khi tạo `Booking`, hệ thống chỉ giữ chỗ theo `RoomType` và `roomQuantity`, chưa khóa cứng số phòng vật lý `Room`. Việc gán `Room` cụ thể (`Trống sạch`) chỉ thực hiện khi `Stay` bắt đầu (Check-in) hoặc khi Đổi phòng. |
| **`BR-03`** | **Quy định đặt cọc & Giữ chỗ tạm thời** | - Đơn đặt phòng trực tuyến/tại quầy với gói tiêu chuẩn yêu cầu đặt cọc **30%** tổng tiền phòng dự kiến (`RatePlan` không hoàn hủy yêu cầu **100%**).<br>- Đơn ở trạng thái `Tạm giữ` chỉ giữ quỹ phòng trong tối đa **15 phút**; nếu quá 15 phút chưa thanh toán cọc thành công, hệ thống tự động hủy để nhả quỹ phòng. |
| **`BR-04`** | **Bậc phí hủy đặt phòng** | Đối với gói được phép hoàn hủy (`isRefundable = true`), tính theo số ngày báo hủy trước ngày Check-in ($D$):<br>- $D \ge 7$ ngày: Miễn phí hủy (hoàn **100%** tiền cọc).<br>- $3 \le D < 7$ ngày: Phí hủy **50%** tiền cọc (hoàn 50% tiền cọc).<br>- $D < 3$ ngày: Phí hủy **100%** tiền cọc (không hoàn cọc). |
| **`BR-05`** | **Quá hạn giữ phòng (No-show)** | Nếu khách đã xác nhận đặt phòng (`Đã xác nhận`) nhưng không đến nhận phòng trước **18:00** của ngày Check-in (và không báo giữ phòng muộn), hệ thống/lễ tân chuyển đơn sang trạng thái `Không đến` (`No-show`), giải phóng quỹ phòng và không hoàn lại tiền cọc. |
| **`BR-06`** | **Phụ thu Nhận phòng sớm (Early Check-in)** | Giờ Check-in chuẩn là **14:00** (chỉ cho nhận sớm nếu có phòng `Trống sạch`):<br>- Nhận phòng từ **09:00 – trước 14:00**: Phụ thu **30%** giá phòng 1 đêm.<br>- Nhận phòng từ **06:00 – trước 09:00**: Phụ thu **50%** giá phòng 1 đêm.<br>- Nhận phòng **trước 06:00**: Tính tròn **100%** giá phòng 1 đêm. |
| **`BR-07`** | **Phụ thu Trả phòng muộn (Late Check-out)** | Giờ Check-out chuẩn là **12:00**:<br>- Trả phòng từ **12:00 – 15:00**: Phụ thu **30%** giá phòng 1 đêm.<br>- Trả phòng từ **sau 15:00 – 18:00**: Phụ thu **50%** giá phòng 1 đêm.<br>- Trả phòng **sau 18:00**: Tính tròn **100%** giá phòng 1 đêm. |
| **`BR-08`** | **Công thức tính giá theo Mùa & Cuối tuần** | Giá mỗi đêm $d \in [a, b)$ được tính riêng:<br>$$\text{Giá đêm}(d) = \text{basePrice} \times \text{seasonMultiplier}(d) \times \text{weekendMultiplier}(d)$$<br>Trong đó:<br>- `Season`: Mùa cao điểm (Lễ/Tết/Hè) hệ số `1.30`; Mùa bình thường `1.00`; Mùa thấp điểm `0.85`.<br>- `RatePlan`: Đêm cuối tuần (Thứ Sáu, Thứ Bảy) nhân thêm hệ số cuối tuần `1.20` (ngày thường `1.00`). |
| **`BR-09`** | **Mã khuyến mãi (Promotion Code)** | Mã khuyến mãi chỉ áp dụng khi còn trong thời hạn hiệu lực, chưa vượt quá lượt sử dụng tối đa và thỏa giá trị đơn tối thiểu; chỉ được áp dụng tối đa **01 mã** cho mỗi `Booking`. |
| **`BR-10`** | **Quy định pháp lý Thông báo lưu trú** | Theo **Luật Cư trú sửa đổi**: Mọi lượt khách lưu trú có người Việt Nam hoặc người nước ngoài đều phải khai báo đầy đủ thông tin giấy tờ tùy thân (CCCD/Hộ chiếu) tới cơ quan công an:<br>- Khách nhận phòng **trước 23:00**: Phải hoàn tất gửi thông báo lưu trú **trước 23:00 cùng ngày**.<br>- Khách nhận phòng **từ 23:00 trở đi**: Phải gửi thông báo lưu trú **trước 08:00 sáng ngày hôm sau**. |
| **`BR-11`** | **Quy trình vòng đời Buồng phòng** | Chỉ phòng ở trạng thái `Trống sạch` mới được phép gán cho khách Check-in hoặc Đổi phòng. Ngay khi khách Check-out hoặc đổi sang phòng khác, phòng cũ tự động chuyển sang `Trống bẩn` và phải qua bước `Đang dọn` $\rightarrow$ `Trống sạch` trước khi đón khách mới. |
| **`BR-12`** | **Nguyên tắc Tất toán Folio khi Check-out** | Mọi chi phí tiền phòng, phụ thu và dịch vụ phát sinh (`FolioCharge`) được tập trung vào `Folio` của `Stay`. Chỉ cho phép hoàn tất Check-out khi số dư còn lại `balanceDue == 0` sau khi đã trừ tiền cọc và hoàn tất thanh toán. |

---

## 3.3. Yêu cầu Chức năng (Functional Requirements)

Yêu cầu chức năng được phân nhóm theo **8 tác nhân** của hệ thống:

### 3.3.1. Tác nhân `Khách` (`Khách lẻ`, `Khách đoàn`)
- **`FR-01`:** Tìm kiếm phòng trống theo khoảng ngày nhận – trả phòng (`DateRange`), số lượng khách và lọc theo loại phòng (`RoomType`), hiển thị giá chi tiết theo mùa/cuối tuần.
- **`FR-02`:** Đặt phòng trực tuyến (bao gồm `<<include>>` kiểm tra phòng trống), nhập thông tin liên hệ và số lượng phòng (`Khách đoàn` có thể đặt nhiều phòng cùng lúc).
- **`FR-03`:** Tùy chọn nhập và áp dụng mã khuyến mãi (`<<extend>>`) để giảm giá trước khi xác nhận đặt cọc.
- **`FR-04`:** Thanh toán tiền đặt cọc trực tuyến (chọn phương thức Thẻ hoặc Chuyển khoản) và nhận mã xác nhận đặt phòng (`bookingCode`).
- **`FR-05`:** Tra cứu, sửa thông tin (đổi ngày nếu còn phòng trống) hoặc hủy đơn đặt phòng theo chính sách phí hủy `BR-04`.

### 3.3.2. Tác nhân `Lễ tân`
- **`FR-06`:** Xem **Sơ đồ phòng theo ngày (Room Rack Calendar)** hiển thị trực quan trạng thái từng phòng vật lý theo trục ngày.
- **`FR-07`:** Tạo đơn đặt phòng tại quầy (Walk-in / Hotline) bao gồm kiểm tra phòng trống.
- **`FR-08`:** Thực hiện **Nhận phòng (Check-in)**: tìm đơn đặt phòng đã xác nhận, chọn và gán phòng cụ thể đang `Trống sạch`, tạo `Stay`, mở `Folio` và ghi nhận thông tin CCCD/Hộ chiếu khách lưu trú.
- **`FR-09`:** Gửi **Thông báo lưu trú** sang hệ thống cơ quan công an và theo dõi trạng thái hạn 23:00 / 08:00.
- **`FR-10`:** Thực hiện **Đổi phòng** cho khách đang lưu trú (bắt buộc `<<include>>` kiểm tra phòng trống), giải phóng phòng cũ sang `Trống bẩn` và gán phòng mới.
- **`FR-11`:** Ghi nhận dịch vụ phát sinh (Minibar, Giặt là, Nhà hàng, Spa/Khác, phụ thu) vào `Folio` của phòng đang ở.
- **`FR-12`:** Thực hiện **Trả phòng (Check-out)**: tổng hợp `Folio`, khấu trừ tiền cọc, ghi nhận thanh toán (Thẻ / Chuyển khoản / Tiền mặt), xuất hóa đơn (`Invoice`) và chuyển phòng sang `Trống bẩn`.

### 3.3.3. Tác nhân `Nhân viên buồng phòng`
- **`FR-13`:** Xem danh sách các phòng cần dọn (`Trống bẩn`, `Đang dọn`) và danh sách phòng đang `Bảo trì`.
- **`FR-14`:** Cập nhật trạng thái buồng phòng (`Trống bẩn → Đang dọn → Trống sạch`) hoặc báo cáo sự cố chuyển phòng sang `Bảo trì` kèm ghi chú lý do.
- **`FR-15`:** Ghi nhận tiêu thụ Minibar/đồ dùng phát sinh để lễ tân đồng bộ vào `Folio`.

### 3.3.4. Tác nhân `Kế toán`
- **`FR-16`:** Kiểm tra, đối soát các giao dịch thanh toán (tiền cọc, tất toán hóa đơn theo từng phương thức Thẻ, Chuyển khoản, Tiền mặt) và xuất/lưu trữ hóa đơn.
- **`FR-17`:** Xem báo cáo doanh thu chi tiết theo ngày, tháng, loại phòng và nguồn dịch vụ.

### 3.3.5. Tác nhân `Quản lý`
- **`FR-18`:** Quản lý danh mục loại phòng (`RoomType`), phòng vật lý (`Room`), danh mục dịch vụ (`Service`) và mã khuyến mãi (`PromotionCode`).
- **`FR-19`:** Cấu hình bảng giá theo mùa (`Season`) và chính sách giá cuối tuần (`RatePlan`).
- **`FR-20`:** Xem báo cáo công suất phòng (Occupancy Rate), tỷ lệ hủy phòng / `No-show` và doanh thu tổng hợp.
- **`FR-21`:** Tra cứu hồ sơ khách lưu trú (`Guest`) và lịch sử lưu trú.

### 3.3.6. Tác nhân hệ thống ngoài (`Cổng thanh toán`, `OTA`, `Hệ thống thông báo lưu trú Công an`)
- **`FR-22` (`Cổng thanh toán`):** Xử lý yêu cầu thanh toán trực tuyến (đặt cọc / thanh toán thẻ / chuyển khoản QR) và trả kết quả giao dịch (thành công / thất bại, mã tham chiếu).
- **`FR-23` (`OTA`):** Đồng bộ quỹ phòng trống từ khách sạn lên OTA và tiếp nhận đơn đặt phòng mới / hủy đơn từ OTA qua giao diện `IOtaChannelGateway` (các lớp Adapter `BookingComOtaAdapter`, `AgodaOtaAdapter`).
- **`FR-24` (`Hệ thống thông báo lưu trú của cơ quan công an`):** Tiếp nhận dữ liệu khai báo lưu trú của khách (`Stay` + `Guest`) qua giao diện `IResidenceDeclarationGateway` (lớp Adapter `PoliceResidencePortalAdapter`) và trả về mã xác nhận tiếp nhận.

---

## 3.4. Yêu cầu Phi chức năng (Non-Functional Requirements — ISO/IEC 25010)

| Mã NFR | Đặc tính ISO/IEC 25010 | Yêu cầu chi tiết & Chỉ số đo kiểm chứng được |
| :---: | :--- | :--- |
| **`NFR-01`** | **Độ tin cậy & Toàn vẹn dữ liệu (Reliability / Integrity)** *(Trọng tâm số 1)* | **Không được bán trùng phòng (Zero Double-Booking — tỷ lệ trùng 0%)** khi khách trên Website, kênh OTA và Lễ tân tại quầy cùng đặt căn phòng trống cuối cùng tại cùng một thời điểm. **100%** giao dịch tạo `Booking` / gán `Room` phải chạy trong `ACID Transaction` kèm khóa dòng (`SELECT ... FOR UPDATE` trên `room_types`) và ràng buộc chống chồng lấn khoảng ngày trên `stays`; trong bài kiểm thử tải **50** yêu cầu đồng thời vào 1 phòng cuối cùng, chỉ đúng **1** yêu cầu thành công và **49** yêu cầu còn lại được từ chối hợp lệ. |
| **`NFR-02`** | **Hiệu năng (Performance Efficiency)** | - Thời gian phản hồi truy vấn tìm kiếm phòng trống theo `DateRange` và hiển thị Sơ đồ phòng theo ngày $\le \mathbf{1{,}5\text{ giây}}$ (p95) với dữ liệu **50.000** lượt đặt phòng.<br>- Thời gian hoàn tất giao dịch Check-in / Check-out (bao gồm lưu CSDL và xuất hóa đơn) $\le \mathbf{2{,}0\text{ giây}}$.<br>- Hỗ trợ tối thiểu **200 người dùng truy cập đồng thời** (khách đặt phòng + nhân viên nội bộ) với tỷ lệ lỗi giao dịch $< \mathbf{0{,}1\%}$. |
| **`NFR-03`** | **Tính sẵn sàng (Availability)** | Hệ thống đặt phòng trực tuyến và quầy lễ tân hoạt động liên tục **24/7** với thời gian sẵn sàng (Uptime) $\ge \mathbf{99{,}5\%/\text{năm}}$ (thời gian gián đoạn ngoài kế hoạch tối đa $\le \mathbf{43{,}8\text{ giờ}/\text{năm}}$); tác vụ nền tự động giải phóng đơn `Tạm giữ` quá **15 phút** trong vòng tối đa **60 giây**. |
| **`NFR-04`** | **Bảo mật (Security)** | - **100%** lưu lượng truyền tải qua giao thức mã hóa `HTTPS (TLS 1.2+)`; mật khẩu tài khoản nội bộ băm bằng `Argon2/bcrypt`; phiên đăng nhập tự động hết hạn sau **30 phút** không thao tác.<br>- Phân quyền chặt chẽ theo vai trò (**RBAC**): chỉ Lễ tân/Quản lý được xem thông tin CCCD/Hộ chiếu khách lưu trú; Nhân viên buồng phòng không xem được doanh thu; **100%** thao tác Check-in, Check-out, hủy đơn, sửa giá phải ghi nhật ký kiểm toán (**Audit Log**) trong vòng $\le \mathbf{1\text{ giây}}$. |
| **`NFR-05`** | **Tính khả dụng (Usability)** | Giao diện **Sơ đồ phòng theo ngày cho lễ tân** hiển thị rõ ràng theo mã màu trạng thái phòng, giúp nhân viên lễ tân mới làm quen hoàn tất thao tác Check-in (gán phòng + khai báo lưu trú) trong thời gian $\le \mathbf{2\text{ phút}}$, tối đa **5 bước nhấp chuột**, với tỷ lệ hoàn thành tác vụ thành công ngay lần đầu $\ge \mathbf{95\%}$. |
| **`NFR-06`** | **Tính bảo trì & Khả năng mở rộng (Maintainability)** | Lõi nghiệp vụ tách biệt với các hệ thống bên ngoài thông qua mẫu **Adapter Pattern** (`IOtaChannelGateway`, `IResidenceDeclarationGateway`), đảm bảo **0 dòng mã** ở tầng Domain (`Booking`, `Stay`, `RoomType`, `Folio`) bị sửa đổi khi tích hợp thêm 01 kênh OTA mới hoặc thay đổi chuẩn API Cổng công an; thời gian tích hợp một kênh OTA chuẩn REST/JSON mới $\le \mathbf{3\text{ ngày công}}$; độ bao phủ kiểm thử đơn vị (Unit Test Coverage) cho các hàm tính giá, chồng lấn `DateRange` và phí hủy đạt $\ge \mathbf{80\%}$. |
| **`NFR-07`** | **Tính tương thích (Compatibility)** | Giao diện web vận hành chuẩn xác trên **100%** các trình duyệt phổ biến (Chrome, Microsoft Edge, Firefox — 2 phiên bản phát hành gần nhất) ở độ phân giải màn hình desktop từ `1280×720` đến `1920×1080` và thiết bị di động từ `375px` trở lên (đối với cổng đặt phòng khách hàng) với **0 lỗi tràn hoặc che khuất bố cục**. |

---

## 3.5. Bảng Thuật ngữ (Glossary)

| Thuật ngữ Tiếng Anh | Thuật ngữ Tiếng Việt | Định nghĩa trong hệ thống |
| :--- | :--- | :--- |
| **`DateRange`** | Khoảng ngày lưu trú | Đối tượng giá trị (Value Object) biểu diễn khoảng thời gian nửa mở $[a, b)$ từ ngày nhận phòng $a$ đến trước ngày trả phòng $b$, hỗ trợ `includes()` và `overlaps()`. |
| **`RoomType`** | Loại phòng / Hạng phòng | Nhóm phòng có cùng tiêu chuẩn, tiện nghi, sức chứa tối đa và giá cơ bản (VD: `Standard`, `Superior`, `Deluxe`, `Family Suite`). |
| **`Room`** | Phòng vật lý | Đơn vị phòng cụ thể có số phòng và tầng xác định (VD: `P.301`), mang trạng thái buồng (`Trống sạch`, `Có khách`, `Trống bẩn`, `Đang dọn`, `Bảo trì`). |
| **`Booking`** | Đơn đặt phòng | Yêu cầu giữ chỗ của khách theo `RoomType`, số lượng phòng và `DateRange` trước khi đến khách sạn. |
| **`Stay`** | Lượt lưu trú | Lần ở thực tế của khách tại một `Room` vật lý cụ thể, được tạo ra khi Check-in và kết thúc khi Check-out. |
| **`Guest`** | Khách lưu trú | Cá nhân thực tế ở tại phòng, cần lưu trữ thông tin định danh (CCCD/Hộ chiếu, quốc tịch) phục vụ khai báo lưu trú. |
| **`Folio`** | Hồ sơ thanh toán / Tài khoản lưu trú | Tài khoản tổng hợp toàn bộ tiền phòng, phụ thu, dịch vụ phát sinh và tiền cọc đã trừ của một `Stay`. |
| **`FolioCharge`** | Khoản mục chi phí | Từng dòng chi tiết chi phí ghi vào `Folio` (tiền phòng, Minibar, giặt là, nhà hàng, phụ thu nhận sớm/trả muộn). |
| **`Service`** | Dịch vụ phụ trợ | Danh mục dịch vụ đi kèm tại khách sạn (Minibar, Giặt là, Nhà hàng, Spa/Khác) có đơn giá và đơn vị tính. |
| **`PromotionCode`** | Mã khuyến mãi | Mã ưu đãi giảm giá (theo % hoặc số tiền cố định) áp dụng có điều kiện cho `Booking` (`<<extend>>`). |
| **`RatePlan`** | Chính sách giá | Quy tắc áp dụng giá phòng theo điều kiện đặt (VD: Giá tiêu chuẩn, Giá không hoàn hủy, hệ số cuối tuần). |
| **`Season`** | Mùa giá | Khoảng thời gian (`DateRange`) áp dụng hệ số điều chỉnh giá theo mùa (Cao điểm, Bình thường, Thấp điểm). |
| **`Payment`** | Thanh toán | Giao dịch chi trả tiền cọc hoặc tất toán `Folio`, tổng quát hóa cho `CardPayment` (Thẻ), `BankTransferPayment` (Chuyển khoản) và `CashPayment` (Tiền mặt). |
| **`Invoice`** | Hóa đơn | Chứng từ thanh toán chính thức được phát hành sau khi hoàn tất tất toán `Folio` lúc Check-out. |
| **`OTA`** | Kênh bán phòng trực tuyến | *Online Travel Agency* — các nền tảng trung gian như Agoda, Booking.com, Traveloka kết nối đồng bộ đặt phòng với khách sạn. |
| **`No-show`** | Khách không đến | Trạng thái đơn đặt phòng đã xác nhận nhưng khách không đến nhận phòng quá giờ giữ phòng quy định (`18:00` ngày Check-in). |
| **`Room Rack`** | Sơ đồ phòng theo ngày | Giao diện lịch trực quan (Tape Chart) hiển thị trạng thái và lịch đặt của từng phòng vật lý theo từng ngày cho lễ tân. |

---

# CHƯƠNG 4. MÔ HÌNH HÓA YÊU CẦU

---

## 4.1. Sơ đồ Use Case Tổng quát & 5 Sơ đồ Phân rã theo 5 Cụm Thành viên

### 4.1.1. Danh sách 8 Tác nhân (Actors) của Hệ thống

Hệ thống đặt phòng và quản lý khách sạn tương tác với **8 tác nhân chuẩn** (gồm **5 tác nhân con người** đặt ở bên trái sơ đồ và **3 tác nhân hệ thống ngoài** đặt ở bên phải sơ đồ):

| STT | Tên Tác nhân (Chuẩn UML) | Phân loại | Vai trò & Trách nhiệm chính trong hệ thống |
| :---: | :--- | :--- | :--- |
| **1** | `Khách` *(Tổng quát hóa thành `Khách lẻ` và `Khách đoàn`)* | Tác nhân con người | Tìm phòng trống, đặt phòng trực tuyến, áp dụng mã khuyến mãi (nếu có), thanh toán đặt cọc, sửa/hủy đặt phòng; `Khách đoàn` đặt nhiều phòng cùng lúc cho đoàn/công ty, `Khách lẻ` đặt cho cá nhân/gia đình. |
| **2** | `Lễ tân` | Tác nhân con người | Tạo đặt phòng tại quầy, nhận phòng (Check-in) & gán phòng cụ thể, gửi thông báo lưu trú, đổi phòng, ghi nhận dịch vụ phát sinh, trả phòng (Check-out) & thanh toán, quản lý hồ sơ khách lưu trú. |
| **3** | `Nhân viên buồng phòng` | Tác nhân con người | Theo dõi và cập nhật trạng thái dọn buồng (`Trống bẩn` $\rightarrow$ `Đang dọn` $\rightarrow$ `Trống sạch`), báo cáo sự cố `Bảo trì`, ghi nhận tiêu thụ Minibar/hư hỏng vào `Folio`. |
| **4** | `Kế toán` | Tác nhân con người | Đối soát giao dịch thanh toán, xuất hóa đơn (`Invoice`), theo dõi công nợ và xem báo cáo doanh thu / công suất phòng. |
| **5** | `Quản lý` | Tác nhân con người | Cấu hình giá theo mùa (`Season`) và chính sách giá cuối tuần (`RatePlan`), quản lý mã khuyến mãi (`PromotionCode`), theo dõi báo cáo công suất phòng & doanh thu, giám sát hồ sơ khách và xử lý bảo trì. |
| **6** | `Cổng thanh toán` | Tác nhân hệ thống ngoài | Xử lý giao dịch `Thanh toán thẻ` (`CardPayment`), `Chuyển khoản` (`BankTransferPayment`) khi đặt cọc/tất toán và hoàn tiền khi hủy phòng hợp lệ. |
| **7** | `Kênh bán phòng trực tuyến (OTA)` | Tác nhân hệ thống ngoài | Đồng bộ quỹ phòng trống theo thời gian thực và đẩy đơn đặt phòng từ các kênh Agoda, Booking.com về hệ thống qua `IOtaChannelGateway`. |
| **8** | `Hệ thống thông báo lưu trú của cơ quan công an` | Tác nhân hệ thống ngoài | Tiếp nhận thông tin khai báo lưu trú của khách (`Guest` + `Stay`) từ khách sạn qua `IResidenceDeclarationGateway` theo đúng hạn pháp lý (trước `23:00` hoặc trước `08:00` sáng hôm sau). |

---

### 4.1.2. Sơ đồ Use Case Tổng quát

Sơ đồ Use Case tổng quát dưới đây thể hiện toàn cảnh phạm vi chức năng của **Hệ thống Đặt phòng và Quản lý Khách sạn**, bao gồm đầy đủ 8 tác nhân, quan hệ tổng quát hóa tác nhân (`Khách` $\leftarrow$ `Khách lẻ`, `Khách đoàn`) và 5 cụm chức năng tương ứng với 5 thành viên trong Nhóm 8.

![Sơ đồ Use Case Tổng quát](../uml/ch4_uc_tong_quat.png)

---

### 4.1.3. Lập luận giải thích 3 Quan hệ bắt buộc trong Sơ đồ Use Case

Theo chuẩn **UML 2.5.1** và quy định thiết kế của đề tài, Sơ đồ Use Case sử dụng có chủ đích cả 3 loại quan hệ: `<<include>>`, `<<extend>>` và **Tổng quát hóa (Generalization)**. Mỗi quan hệ đều được lựa chọn dựa trên bản chất ngữ nghĩa nghiệp vụ, không thể thay thế bằng quan hệ khác:

1. **Quan hệ `<<include>>`:**
   - **Áp dụng:** Use Case `“Đặt phòng”` và `“Đổi phòng”` cùng `<<include>>` Use Case `“Kiểm tra phòng trống”` (mũi tên nét đứt từ Use Case cơ sở trỏ tới `“Kiểm tra phòng trống”`). Ngoài ra, `“Nhận phòng”` `<<include>>` `“Gửi thông báo lưu trú”`, và `“Đặt phòng”` / `“Trả phòng”` `<<include>>` `“Thanh toán”`.
   - **Lập luận bắt buộc:** *“Kiểm tra phòng trống” là bước bắt buộc phải thực hiện thành công trong mọi lần “Đặt phòng” hoặc “Đổi phòng” và được dùng chung ở cả hai ca sử dụng; do đó không thể dùng `<<extend>>` (vì không phải bước tùy chọn) và không dùng tổng quát hóa (vì “Kiểm tra phòng trống” chỉ là một bước con, không phải một biến thể cùng loại với “Đặt phòng”).*

2. **Quan hệ `<<extend>>`:**
   - **Áp dụng:** Use Case `“Áp dụng mã khuyến mãi”` mở rộng (`<<extend>>`) vào Use Case `“Đặt phòng”` (mũi tên nét đứt từ `“Áp dụng mã khuyến mãi”` trỏ về `“Đặt phòng”`, kèm Extension Point `Áp dụng khuyến mãi` và điều kiện mở rộng `[Khách có nhập mã khuyến mãi]`). Tương tự, `“Báo cáo bảo trì phòng”` `<<extend>>` vào `“Cập nhật tình trạng buồng phòng”` khi `[Phát hiện sự cố / hỏng hóc]`.
   - **Lập luận bắt buộc:** *“Đặt phòng” vẫn hoàn tất đầy đủ và hợp lệ ngay cả khi khách không có mã khuyến mãi; hành vi này chỉ kích hoạt có điều kiện tại điểm tính giá nên phải dùng `<<extend>>` chứ không dùng `<<include>>` (tránh ép buộc mọi đơn đặt phòng đều phải có mã khuyến mãi).*

3. **Quan hệ Tổng quát hóa (Generalization):**
   - **Áp dụng:** Use Case trừu tượng/cha `“Thanh toán”` được tổng quát hóa từ 3 Use Case con: `“Thanh toán thẻ”`, `“Chuyển khoản”`, `“Tiền mặt”` (mũi tên nét liền đầu tam giác rỗng từ các Use Case con trỏ lên `“Thanh toán”`).
   - **Lập luận bắt buộc:** *“Thanh toán thẻ”, “Chuyển khoản” và “Tiền mặt” đều có chung mục đích nghiệp vụ là hoàn tất nghĩa vụ thanh toán cho hóa đơn/đặt cọc nhưng khác nhau về quy trình thực hiện chi tiết (quan hệ “là một loại / is-a”), nên phải dùng Tổng quát hóa thay vì `<<include>>` hay `<<extend>>`.*

> [!IMPORTANT]
> **Hộp giải thích phản biện — Câu hỏi 3 (`INSTRUCTION.md` §5):** *Vì sao không chọn `<<include>>` cho "Áp dụng mã khuyến mãi" hay `<<extend>>` cho "Kiểm tra phòng trống"?*
> - Nếu dùng `<<include>>` cho **`Áp dụng mã khuyến mãi`**, nghĩa là **100%** lượt `Đặt phòng` đều bị ép buộc phải chạy quy trình nhập và kiểm tra mã giảm giá — điều này sai hoàn toàn với thực tế vì đa số khách đặt phòng không có mã khuyến mãi và quy trình `Đặt phòng` vẫn hợp lệ khi bỏ qua bước này. Do đó, `Áp dụng mã khuyến mãi` **bắt buộc là `<<extend>>`** với điều kiện `[Khách có nhập mã khuyến mãi]`.
> - Ngược lại, nếu dùng `<<extend>>` cho **`Kiểm tra phòng trống`**, nghĩa là hệ thống cho phép `Đặt phòng` hoặc `Đổi phòng` diễn ra *mà không cần kiểm tra xem còn phòng trống hay không* — điều này dẫn đến bán trùng phòng (Overbooking) và phá vỡ tính toàn vẹn nghiệp vụ. Vì `Kiểm tra phòng trống` là bước **bắt buộc và dùng chung** cho cả `Đặt phòng` lẫn `Đổi phòng`, nên **bắt buộc phải dùng `<<include>>`**.

---

### 4.1.4. Năm Sơ đồ Use Case Phân rã theo 5 Cụm Thành viên

Để mô hình hóa chi tiết trách nhiệm từng phân hệ tương ứng với 5 thành viên Nhóm 8, sơ đồ tổng quát được phân rã thành 5 sơ đồ chuyên biệt:

1. **Cụm 1 — Đặt phòng trực tuyến & Hủy/Đổi đặt phòng (Đặng Phú Thành):** Bao gồm `Tìm phòng trống`, `Đặt phòng` (`<<include>>` `Kiểm tra phòng trống`, `<<include>>` `Thanh toán`, `<<extend>>` `Áp dụng mã khuyến mãi`), `Sửa / Hủy đặt phòng` và `Đồng bộ đặt phòng OTA`.

![Sơ đồ Use Case Cụm 1 — Đặt phòng & OTA](../uml/ch4_uc_cum_1.png)

2. **Cụm 2 — Nghiệp vụ Lễ tân: Nhận phòng & Đổi phòng (Nguyễn Trí Cường):** Tập trung vào hai ca sử dụng trọng tâm tại quầy là `Nhận phòng` (`<<include>>` `Gửi thông báo lưu trú` tới `Hệ thống thông báo lưu trú của cơ quan công an`) và `Đổi phòng` (`<<include>>` `Kiểm tra phòng trống`).

![Sơ đồ Use Case Cụm 2 — Nghiệp vụ Lễ tân](../uml/ch4_uc_cum_2.png)

3. **Cụm 3 — Dịch vụ, Trả phòng & Thanh toán (Võ Huỳnh Thanh Tâm):** Thể hiện `Ghi nhận dịch vụ phát sinh` vào `Folio`, `Trả phòng` (`<<include>>` `Thanh toán` với 3 hình thức tổng quát hóa `Thanh toán thẻ`, `Chuyển khoản`, `Tiền mặt`) và `Xuất hóa đơn` cho `Kế toán`.

![Sơ đồ Use Case Cụm 3 — Dịch vụ, Trả phòng & Thanh toán](../uml/ch4_uc_cum_3.png)

4. **Cụm 4 — Buồng phòng & Hồ sơ khách (Nguyễn Hoài Quân):** Thể hiện `Cập nhật tình trạng buồng phòng` (`<<extend>>` `Báo cáo bảo trì phòng`) cho `Nhân viên buồng phòng` và `Quản lý hồ sơ khách lưu trú` cho `Lễ tân` / `Quản lý`.

![Sơ đồ Use Case Cụm 4 — Buồng phòng & Hồ sơ khách](../uml/ch4_uc_cum_4.png)

5. **Cụm 5 — Giá mùa & Báo cáo (Lê Anh Kiệt):** Thể hiện `Cấu hình giá theo mùa và cuối tuần`, `Quản lý mã khuyến mãi` và `Xem báo cáo công suất phòng và doanh thu` phục vụ `Quản lý` và `Kế toán`.

![Sơ đồ Use Case Cụm 5 — Giá mùa & Báo cáo](../uml/ch4_uc_cum_5.png)

---

## 4.2. Đặc tả chi tiết 10 Use Case chính (`UC-01` → `UC-10`)

Toàn bộ 10 Use Case cốt lõi được đặc tả theo chuẩn **Fully Dressed (Larman)**, ánh xạ nhất quán với các lớp miền trong Chương 5 và các quy tắc nghiệp vụ `BR-01` → `BR-12` trong Chương 3.

### 4.2.1. Cụm 1 — Đặt phòng trực tuyến & Hủy/Đổi đặt phòng (Đặng Phú Thành)

#### Đặc tả Use Case: UC-01 — Tìm phòng trống & Đặt phòng trực tuyến có đặt cọc

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-01` |
| **Tên Use Case** | `Đặt phòng` *(kết hợp bước tìm kiếm từ `Tìm phòng trống` trên `uml/ch4_uc_cum_1.puml`)* |
| **Tác nhân chính (Primary Actor)** | `Khách` (`Khách lẻ`, `Khách đoàn`) hoặc `Lễ tân` *(tạo đơn đặt phòng tại quầy / qua hotline)* |
| **Tác nhân phụ / Hệ thống ngoài** | `Cổng thanh toán`, `Kênh bán phòng trực tuyến (OTA)` |
| **Mô tả ngắn gọn** | Cho phép khách hàng hoặc lễ tân tìm kiếm loại phòng còn trống theo khoảng ngày lưu trú (`DateRange`), xem chi tiết giá theo mùa/cuối tuần, tùy chọn áp dụng mã khuyến mãi và thực hiện thanh toán tiền đặt cọc để xác nhận giữ chỗ (`Booking`). |
| **Tiền điều kiện (Preconditions)** | - Hệ thống đang hoạt động và có dữ liệu danh mục `RoomType`, `Room`, `RatePlan`, `Season` hợp lệ.<br>- Kết nối với `Cổng thanh toán` sẵn sàng (đối với thanh toán trực tuyến). |
| **Hậu điều kiện thành công (Postconditions)** | - Tạo mới bản ghi `Booking` trong bảng `bookings` ở trạng thái `DA_XAC_NHAN` (`Đã xác nhận`), gắn với `RoomType`, `roomQuantity`, `DateRange` ($[a, b)$) và chưa gán cứng `Room` vật lý cụ thể.<br>- Ghi nhận giao dịch đặt cọc `Payment` thành công (`CardPayment`, `BankTransferPayment` hoặc `CashPayment`) trong bảng `payments`.<br>- Nếu có dùng mã khuyến mãi hợp lệ, tăng `usedCount` của `PromotionCode` thêm `1`.<br>- Gửi email/SMS chứa `bookingCode` cho khách và đồng bộ quỹ phòng trống lên `Kênh bán phòng trực tuyến (OTA)` qua `IOtaChannelGateway`. |
| **Quan hệ Use Case** | - `<<include>>`: `Kiểm tra phòng trống`, `Thanh toán` *(và được `Đồng bộ đặt phòng OTA` `<<include>>` khi tiếp nhận đơn từ kênh OTA)*.<br>- `<<extend>>`: `Áp dụng mã khuyến mãi` *(tại Extension Point `Áp dụng khuyến mãi` với điều kiện `[Khách có nhập mã khuyến mãi]`)*.<br>- **Tổng quát hóa:** `Thanh toán` được tổng quát hóa từ `Thanh toán thẻ`, `Chuyển khoản`, `Tiền mặt`. |

**Luồng sự kiện chính (Basic Flow / Main Success Scenario):**
1. Tác nhân truy cập trang đặt phòng (hoặc giao diện tạo đơn của Lễ tân), nhập khoảng ngày nhận – trả phòng dự kiến `DateRange` $[a, b)$, số lượng khách và số lượng phòng cần đặt (`roomQuantity`).
2. Hệ thống kiểm tra tính hợp lệ của khoảng ngày ($a < b$, ngày nhận $\ge$ ngày hiện tại) và thực hiện Use Case `<<include>>` **`Kiểm tra phòng trống`**:
   - Khóa/truy vấn quỹ phòng theo `RoomType` (`getAvailableCount(range)`), loại trừ các đơn `Booking` ở trạng thái `TAM_GIU`, `DA_XAC_NHAN`, `DA_NHAN_PHONG` có khoảng ngày chồng lấn theo công thức $(a_1 < b_2) \land (a_2 < b_1)$.
   - Tính đơn giá từng đêm dựa trên `Season` và `RatePlan` (`calculatePrice(range, ratePlan)`).
3. Hệ thống hiển thị danh sách các `RoomType` còn đủ số lượng phòng trống kèm giá chi tiết từng đêm, tổng tiền dự kiến và số tiền đặt cọc yêu cầu (**30%** với gói tiêu chuẩn hoặc **100%** với gói không hoàn hủy).
4. Tác nhân chọn hạng phòng (`RoomType`), số lượng phòng (`roomQuantity`), gói giá (`RatePlan`) và nhập thông tin liên hệ của `Guest` (họ tên, số điện thoại, email, ghi chú yêu cầu đặc biệt nếu có).
5. *(Extension Point: `Áp dụng khuyến mãi`)* Tác nhân không nhập mã khuyến mãi và chuyển sang bước xác nhận đặt phòng. *(Nếu có nhập mã, xem luồng 5a).*
6. Hệ thống mở Transaction có khóa dòng (`SELECT ... FOR UPDATE` trên bảng `room_types`) để xác thực lại lần cuối quỹ phòng khả dụng (`<<include>>` **`Kiểm tra phòng trống`**), sau đó tạo bản ghi `Booking` ở trạng thái **`Tạm giữ`** (`TAM_GIU`) với thời hạn giữ chỗ `holdExpiresAt = hiện tại + 15 phút`.
7. Hệ thống thực hiện Use Case `<<include>>` **`Thanh toán`** cho khoản tiền đặt cọc `depositAmount`:
   - Tác nhân chọn phương thức thanh toán (`Thanh toán thẻ` hoặc `Chuyển khoản`; Lễ tân tại quầy có thể chọn thêm `Tiền mặt`).
   - Hệ thống chuyển yêu cầu sang `Cổng thanh toán` và nhận kết quả giao dịch thành công kèm mã tham chiếu (`transactionRef`).
8. Hệ thống lưu bản ghi `Payment`, gọi `Booking.confirmDeposit()` để chuyển trạng thái `Booking` từ **`Tạm giữ`** sang **`Đã xác nhận`** (`DA_XAC_NHAN`), hiển thị và gửi mã đặt phòng (`bookingCode`) cho khách, đồng thời đồng bộ lại số phòng trống lên `Kênh bán phòng trực tuyến (OTA)`.

**Luồng thay thế / Mở rộng (Alternative / Extension Flows):**
- **2a. Khoảng ngày không hợp lệ hoặc không còn hạng phòng đáp ứng:**
  - 2a.1. Nếu $a \ge b$ hoặc ngày nhận ở quá khứ, hệ thống yêu cầu nhập lại khoảng ngày hợp lệ.
  - 2a.2. Nếu tất cả các hạng phòng đều hết chỗ trong khoảng ngày đã chọn, hệ thống thông báo hết phòng và gợi ý các khoảng ngày lân cận còn phòng trống.
- **5a. Khách có nhập mã khuyến mãi (`<<extend>>` `Áp dụng mã khuyến mãi`):**
  - 5a.1. Tại Extension Point `Áp dụng khuyến mãi`, hệ thống gọi `PromotionCode.isValid(range, totalAmount)` kiểm tra thời hạn `validPeriod`, số lượt `usedCount < maxUsage` và giá trị đơn tối thiểu `minBookingAmount`.
  - 5a.2. Nếu hợp lệ, hệ thống gọi `PromotionCode.calculateDiscount(totalAmount)`, cập nhật lại tổng tiền và số tiền đặt cọc phải trả, rồi tiếp tục bước 6.
  - 5a.3. **Ngoại lệ mã khuyến mãi sai / hết hạn / hết lượt / chưa đạt giá trị tối thiểu:** Hệ thống thông báo rõ lý do không hợp lệ, giữ nguyên giá gốc và cho phép tác nhân nhập lại mã khác hoặc bỏ qua mã khuyến mãi để tiếp tục bước 6.
- **6a. Hết phòng trống do đặt chỗ đồng thời (Race Condition giữa Website, OTA và Lễ tân):**
  - 6a.1. Tại bước khóa dòng `SELECT ... FOR UPDATE`, nếu quỹ phòng trống thực tế của `RoomType` không còn đủ cho `roomQuantity` (do người dùng khác vừa đặt xong phòng cuối cùng), hệ thống hủy Transaction, thông báo hết loại phòng đã chọn và gợi ý chọn hạng phòng hoặc khoảng ngày khác.
- **7a. Thanh toán đặt cọc lỗi hoặc bị từ chối:**
  - 7a.1. `Cổng thanh toán` trả về trạng thái thất bại (hết hạn mức thẻ, sai OTP, hủy giao dịch, lỗi kết nối).
  - 7a.2. Hệ thống lưu giao dịch `Payment` thất bại, giữ nguyên `Booking` ở trạng thái **`Tạm giữ`** nếu chưa hết hạn 15 phút và cho phép tác nhân thử thanh toán lại hoặc đổi phương thức thanh toán khác.
- **7b. Quá thời hạn 15 phút `Tạm giữ` mà chưa thanh toán cọc thành công:**
  - 7b.1. Khi vượt quá `holdExpiresAt` (**15 phút**), tác vụ nền của hệ thống tự động chuyển `Booking` từ **`Tạm giữ`** sang **`Đã hủy`** (`DA_HUY`), giải phóng quỹ phòng và đồng bộ lại số phòng trống lên OTA. Nếu tác nhân gửi thanh toán sau mốc này, hệ thống từ chối xác nhận và thông báo đơn giữ chỗ đã hết hạn.

**Quy tắc nghiệp vụ liên quan (Business Rules):** `BR-01`, `BR-02`, `BR-03`, `BR-08`, `BR-09` *(và `NFR-01` chống bán trùng phòng)*.

---

#### Đặc tả Use Case: UC-02 — Sửa / Hủy đặt phòng và tính phí hủy

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02` |
| **Tên Use Case** | `Sửa / Hủy đặt phòng` *(khớp 100% với `uml/ch4_uc_cum_1.puml`)* |
| **Tác nhân chính (Primary Actor)** | `Khách` (`Khách lẻ`, `Khách đoàn`) hoặc `Lễ tân` |
| **Tác nhân phụ / Hệ thống ngoài** | `Cổng thanh toán`, `Kênh bán phòng trực tuyến (OTA)` |
| **Mô tả ngắn gọn** | Cho phép khách hàng hoặc lễ tân tra cứu đơn đặt phòng hiện có để sửa đổi thông tin (ngày lưu trú, loại phòng, số lượng phòng) hoặc hủy đơn đặt phòng kèm tính phí hủy và hoàn trả tiền cọc (nếu đủ điều kiện) theo quy định. |
| **Tiền điều kiện (Preconditions)** | - Đã tồn tại bản ghi `Booking` hợp lệ trong hệ thống với mã `bookingCode`.<br>- Đơn đặt phòng đang ở trạng thái `Tạm giữ` (`TAM_GIU`) hoặc `Đã xác nhận` (`DA_XAC_NHAN`) và chưa chuyển sang `Đã nhận phòng`. |
| **Hậu điều kiện thành công (Postconditions)** | - **Trường hợp Hủy:** `Booking` chuyển sang trạng thái `Đã hủy` (`DA_HUY`); lưu giá trị phí hủy và giao dịch hoàn tiền (nếu có); giải phóng quỹ phòng của `RoomType` và đồng bộ lên OTA.<br>- **Trường hợp Sửa:** `Booking` được cập nhật `DateRange`, `RoomType`, `roomQuantity` và tổng tiền mới; đồng bộ chênh lệch quỹ phòng lên OTA. |
| **Quan hệ Use Case** | - `<<include>>` *(khi sửa ngày/hạng phòng)*: `Kiểm tra phòng trống`.<br>- `<<include>>` *(khi phát sinh thu thêm/hoàn cọc)*: `Thanh toán`. |

**Luồng sự kiện chính (Basic Flow / Main Success Scenario — Trường hợp Hủy đặt phòng):**
1. Tác nhân truy cập chức năng tra cứu đặt phòng, nhập `bookingCode` và thông tin xác thực (email/SĐT đặt phòng hoặc thao tác trực tiếp bởi Lễ tân).
2. Hệ thống truy xuất và hiển thị chi tiết `Booking`: hạng phòng, khoảng ngày `DateRange`, tổng tiền, số tiền cọc đã đóng (`depositAmount`), chính sách hoàn hủy (`RatePlan.isRefundable`) và trạng thái hiện tại.
3. Tác nhân chọn chức năng **Hủy đặt phòng** và nhập lý do hủy (tùy chọn).
4. Hệ thống tính số ngày báo hủy trước ngày Check-in ($D = \text{startDate} - \text{ngày hiện tại}$) và áp dụng bậc phí hủy `BR-04` thông qua `Booking.cancel(cancelDate)`:
   - Nếu gói cho phép hoàn hủy (`isRefundable = true`) và $D \ge 7$ ngày: phí hủy = `0%` (hoàn **100%** tiền cọc).
5. Hệ thống hiển thị bảng tóm tắt phí hủy và số tiền hoàn lại dự kiến để tác nhân xác nhận.
6. Tác nhân xác nhận hủy đơn đặt phòng.
7. Hệ thống cập nhật trạng thái `Booking` sang **`Đã hủy`** (`DA_HUY`), giải phóng quỹ phòng cho `RoomType`, gửi yêu cầu hoàn trả tiền cọc qua `Cổng thanh toán` (nếu số tiền hoàn $> 0$), lưu lịch sử thao tác và đồng bộ quỹ phòng lên `Kênh bán phòng trực tuyến (OTA)`.
8. Hệ thống hiển thị thông báo hủy thành công và gửi email/SMS xác nhận hủy kèm biên nhận hoàn tiền (nếu có) cho khách.

**Luồng thay thế / Mở rộng (Alternative / Extension Flows):**
- **1a. Không tìm thấy đơn hoặc đơn không đủ điều kiện sửa/hủy:**
  - 1a.1. Nếu `bookingCode` không khớp hoặc thông tin xác thực sai, hệ thống thông báo không tìm thấy đơn đặt phòng.
  - 1a.2. Nếu `Booking` đã ở trạng thái `Đã nhận phòng`, `Đã trả phòng`, `Đã hủy` hoặc `Không đến`, hệ thống từ chối thao tác và thông báo trạng thái hiện tại của đơn.
- **3a. Tác nhân chọn Sửa đặt phòng (đổi khoảng ngày `DateRange`, đổi `RoomType` hoặc `roomQuantity`):**
  - 3a.1. Tác nhân nhập khoảng ngày mới hoặc hạng phòng/số lượng mới.
  - 3a.2. Hệ thống thực hiện kiểm tra phòng trống (áp dụng công thức chồng lấn `DateRange` $(a_1 < b_2) \land (a_2 < b_1)$ và khóa dòng `SELECT ... FOR UPDATE` trên `room_types`).
  - 3a.3. Nếu còn đủ phòng trống, hệ thống tính lại tổng tiền theo `Season` và `RatePlan` mới; nếu phát sinh tiền cọc tăng thêm, yêu cầu thanh toán phần chênh lệch qua `Cổng thanh toán`.
  - 3a.4. **Ngoại lệ hết phòng trống cho thông tin mới:** Hệ thống thông báo không đủ phòng trống cho lịch mới, giữ nguyên thông tin `Booking` cũ không thay đổi.
- **4a. Hủy đặt phòng theo các bậc phí hủy khác hoặc gói không hoàn hủy (`BR-04`):**
  - 4a.1. Nếu $3 \le D < 7$ ngày: Hệ thống tính phí hủy **50%** tiền cọc, hoàn trả **50%** tiền cọc còn lại.
  - 4a.2. Nếu $D < 3$ ngày: Hệ thống tính phí hủy **100%** tiền cọc (số tiền hoàn = `0 VNĐ`).
  - 4a.3. Nếu `RatePlan.isRefundable == false` (gói không hoàn hủy) hoặc hủy đơn ở trạng thái `Tạm giữ` (chưa đóng cọc): Không hoàn tiền (`0 VNĐ`), chuyển thẳng `Booking` sang `Đã hủy`.
- **7a. Lỗi kết nối `Cổng thanh toán` khi thực hiện hoàn tiền tự động:**
  - 7a.1. Hệ thống vẫn hoàn tất chuyển `Booking` sang `Đã hủy` để kịp thời giải phóng quỹ phòng, đồng thời ghi nhận giao dịch hoàn tiền ở trạng thái `Chờ xử lý` và tạo cảnh báo để `Kế toán` thực hiện hoàn tiền thủ công và đối soát.
- **Ngoại lệ hệ thống — Quá hạn giữ phòng `No-show` (`BR-05`):**
  - **Sự kiện thời gian:** Sau **18:00** ngày Check-in mà `Booking` ở trạng thái `Đã xác nhận` vẫn chưa được khách đến nhận phòng (và không có ghi chú báo đến muộn), hệ thống/lễ tân gọi `Booking.markNoShow()` chuyển đơn sang **`Không đến`** (`KHONG_DEN`), không hoàn lại tiền cọc và giải phóng quỹ phòng cho các lượt đặt mới.

**Quy tắc nghiệp vụ liên quan (Business Rules):** `BR-01`, `BR-03`, `BR-04`, `BR-05`, `BR-08`.

---

### 4.2.2. Cụm 2 — Nghiệp vụ Lễ tân (Nguyễn Trí Cường)

#### Đặc tả Use Case: UC-03 — Nhận phòng

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03` |
| **Tên Use Case** | Nhận phòng |
| **Tác nhân chính (Primary Actor)** | `Lễ tân` |
| **Tác nhân phụ / Hệ thống ngoài** | `Hệ thống thông báo lưu trú của cơ quan công an` (thông qua giao diện `IResidenceDeclarationGateway` / `PoliceResidencePortalAdapter`) |
| **Mô tả ngắn gọn** | Lễ tân thực hiện thủ tục Check-in cho khách có đơn đặt phòng (`Booking`) hợp lệ: chuyển từ giữ chỗ theo loại phòng (`RoomType`) sang tạo lượt lưu trú thực tế (`Stay`), gán phòng vật lý cụ thể (`Room`) đang ở trạng thái `Trống sạch`, ghi nhận phụ thu nhận phòng sớm (nếu có), mở hồ sơ thanh toán (`Folio`) và gửi thông báo lưu trú tới cơ quan công an. |
| **Tiền điều kiện (Preconditions)** | - `Lễ tân` đã đăng nhập vào hệ thống với phân quyền hợp lệ (`RBAC`).<br>- Khách có đơn đặt phòng (`Booking`) đang ở trạng thái `Đã xác nhận` (hoặc đặt tại quầy đã xác nhận) với khoảng ngày `period: DateRange` hợp lệ.<br>- Có ít nhất một phòng vật lý (`Room`) thuộc `RoomType` đã đặt (hoặc hạng phòng nâng cấp được khách đồng ý) đang ở trạng thái `Trống sạch` và không chồng lấn `Stay` khác. |
| **Hậu điều kiện thành công (Postconditions)** | - Tạo mới bản ghi `Stay` (`stays`) gắn với `Booking` và `Room` vật lý cụ thể (`assignRoom(room)`).<br>- Trạng thái `Booking` chuyển từ `Đã xác nhận` $\rightarrow$ `Đã nhận phòng`.<br>- Trạng thái `Room` được gán chuyển từ `Trống sạch` $\rightarrow$ `Có khách`.<br>- Mở `Folio` (`folios`) gắn với `Stay`, khấu trừ `depositAmount` từ `Booking` và ghi nhận dòng `FolioCharge` phụ thu nhận phòng sớm (nếu nhận trước `14:00` theo `BR-06`).<br>- Danh sách `Guest` lưu trú (`guests`) được lưu đầy đủ thông tin định danh và cờ `Stay.residenceDeclared = true` (hoặc trạng thái chờ gửi trước `08:00` hôm sau nếu nhận phòng từ `23:00` trở đi theo `BR-10`). |
| **Quan hệ Use Case** | - `<<include>>`: `Gửi thông báo lưu trú`<br>- `<<extend>>`: Không có<br>- Tổng quát hóa: Không có |

**Luồng sự kiện chính (Basic Flow / Main Success Scenario):**
1. Khách đến quầy lễ tân cung cấp mã đặt phòng (`bookingCode`) hoặc thông tin người đặt; `Lễ tân` tra cứu `Booking` trên hệ thống.
2. Hệ thống hiển thị chi tiết `Booking` (trạng thái `Đã xác nhận`, `RoomType`, `roomQuantity`, `period: DateRange`, `depositAmount`) — lưu ý `Booking` chỉ mới giữ chỗ theo `RoomType`, chưa khóa cứng số phòng vật lý (`BR-02`).
3. `Lễ tân` đối chiếu thời điểm hiện tại (`checkInTime`) với giờ nhận phòng tiêu chuẩn (`14:00`) theo `BR-06` và mở **Sơ đồ phòng theo ngày (Room Rack)** để lọc các `Room` thuộc `RoomType` tương ứng đang ở trạng thái `Trống sạch` (`Room.isAvailable(period) == true`).
4. `Lễ tân` chọn `Room` vật lý cụ thể (ví dụ `P.301`) đang `Trống sạch` để gán cho khách (`BR-02`, `BR-11`).
5. `Lễ tân` thu nhận và nhập/quét thông tin giấy tờ tùy thân (`CCCD` hoặc `Hộ chiếu`, họ tên, quốc tịch) cho từng `Guest` lưu trú tại phòng; hệ thống kiểm tra tính hợp lệ qua `Guest.validateIdentityForPolice()`.
6. Hệ thống thực hiện trong một giao dịch nguyên tử (`ACID Transaction`):
   - Tạo đối tượng `Stay` với `actualPeriod`, `checkInTime` và gán `Room` cụ thể (`Stay.assignRoom(room)`).
   - Chuyển trạng thái `Room`: `Trống sạch` $\rightarrow$ `Có khách` (`Room.changeStatus(CO_KHACH)`).
   - Chuyển trạng thái `Booking`: `Đã xác nhận` $\rightarrow$ `Đã nhận phòng`.
   - Khởi tạo `Folio` cho `Stay`, ghi nhận `depositDeducted = Booking.depositAmount` và tính toán tiền phòng dự kiến.
7. Hệ thống thực hiện Use Case `<<include>>` **`"Gửi thông báo lưu trú"`** (`BR-10`):
   - Nếu `checkInTime < 23:00`: Hệ thống gọi `IResidenceDeclarationGateway.submitDeclaration(stay, guests)` (triển khai bởi `PoliceResidencePortalAdapter`) gửi ngay tới `Hệ thống thông báo lưu trú của cơ quan công an` (đảm bảo hoàn tất trước `23:00` cùng ngày).
   - `Hệ thống thông báo lưu trú của cơ quan công an` trả về mã xác nhận tiếp nhận; hệ thống cập nhật `Stay.residenceDeclared = true` và lưu mã xác nhận.
8. Hệ thống xác nhận Check-in thành công, ghi nhật ký kiểm toán (`Audit Log`); `Lễ tân` bàn giao thẻ/chìa khóa phòng cho khách.

**Luồng thay thế / Mở rộng (Alternative / Extension Flows):**
- **3a. Khách nhận phòng sớm trước `14:00` (`BR-06`):**
  - 3a.1. Hệ thống kiểm tra có `Room` thuộc `RoomType` đang `Trống sạch` hay không. Nếu có, hệ thống tự động tính mức phụ thu Early Check-in dựa trên `checkInTime`: từ `09:00` đến trước `14:00` phụ thu **30%** giá phòng 1 đêm; từ `06:00` đến trước `09:00` phụ thu **50%**; trước `06:00` tính **100%** giá phòng 1 đêm.
  - 3a.2. `Lễ tân` thông báo mức phụ thu cho khách xác nhận; khi tạo `Folio` ở bước 6, hệ thống thêm một dòng `FolioCharge` tương ứng vào `Folio`.
  - 3a.3. Nếu chưa có phòng `Trống sạch`, `Lễ tân` mời khách gửi hành lý chờ đến khi buồng phòng hoàn tất dọn (`Đang dọn` $\rightarrow$ `Trống sạch`).
- **7a. Khách nhận phòng từ `23:00` trở đi (`BR-10`):**
  - 7a.1. Hệ thống ghi nhận mốc hạn pháp lý gửi thông báo lưu trú là **trước `08:00` sáng ngày hôm sau**.
  - 7a.2. `Lễ tân` có thể gửi ngay qua `IResidenceDeclarationGateway` hoặc hệ thống đưa vào hàng đợi ưu tiên kèm cảnh báo đếm ngược hạn `08:00` sáng hôm sau trên màn hình Lễ tân.
- **1a. Không tìm thấy `Booking` hoặc `Booking` không ở trạng thái `Đã xác nhận` (ví dụ `Tạm giữ`, `Đã hủy`, `Không đến`):**
  - 1a.1. Hệ thống thông báo trạng thái thực tế của đơn đặt phòng và không cho phép Check-in trực tiếp.
  - 1a.2. Nếu khách có nhu cầu đặt mới tại quầy (Walk-in), `Lễ tân` chuyển sang tạo `Booking` mới sau khi kiểm tra quỹ phòng trống.
- **4a. Hết phòng `Trống sạch` ở hạng phòng đã đặt (do phòng đang `Trống bẩn`, `Đang dọn` hoặc `Bảo trì`):**
  - 4a.1. Hệ thống cảnh báo trên Sơ đồ phòng danh sách các phòng sắp dọn xong hoặc gợi ý nâng hạng phòng (`RoomType` cao hơn còn `Trống sạch`) theo chính sách khách sạn.
- **5a. Khách thiếu giấy tờ tùy thân hợp lệ (`validateIdentityForPolice() == false`):**
  - 5a.1. Hệ thống từ chối hoàn tất bước khai báo lưu trú, yêu cầu bổ sung số CCCD/Hộ chiếu hợp lệ trước khi bàn giao phòng.
- **7b. Cổng thông báo lưu trú Công an lỗi kết nối hoặc quá thời gian chờ (Timeout):**
  - 7b.1. Hệ thống vẫn lưu hoàn tất `Stay`, `Room` (`Có khách`), `Folio` để không làm gián đoạn việc nhận phòng của khách, đồng thời đánh dấu `Stay.residenceDeclared = false`, đưa vào hàng đợi gửi lại tự động và hiển thị cảnh báo đỏ nhắc `Lễ tân` trước mốc `23:00` (hoặc `08:00` hôm sau).

**Quy tắc nghiệp vụ liên quan (Business Rules):** `BR-01`, `BR-02`, `BR-06`, `BR-10`, `BR-11`.

---

#### Đặc tả Use Case: UC-04 — Đổi phòng

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-04` |
| **Tên Use Case** | Đổi phòng |
| **Tác nhân chính (Primary Actor)** | `Lễ tân` |
| **Tác nhân phụ / Hệ thống ngoài** | Không có tác nhân ngoài trực tiếp *(hệ thống gửi thông báo nội bộ tới `Nhân viên buồng phòng` để dọn phòng cũ)* |
| **Mô tả ngắn gọn** | Lễ tân thực hiện chuyển đổi phòng vật lý (`Room`) cho một lượt lưu trú (`Stay`) đang diễn ra khi khách có yêu cầu hoặc phòng hiện tại gặp sự cố kỹ thuật, bao gồm kiểm tra phòng trống, tính chênh lệch giá (nếu đổi khác hạng phòng) vào `Folio` và chuyển phòng cũ sang `Trống bẩn`. |
| **Tiền điều kiện (Preconditions)** | - `Lễ tân` đã đăng nhập vào hệ thống với phân quyền hợp lệ (`RBAC`).<br>- Khách đang có một lượt lưu trú (`Stay`) hoạt động tại một `Room` hiện tại (trạng thái `Có khách`) và `Booking` tương ứng đang ở trạng thái `Đã nhận phòng`.<br>- Còn thời gian lưu trú từ ngày hiện tại đến ngày trả phòng dự kiến (`remainingRange = [today, Stay.actualPeriod.endDate)`). |
| **Hậu điều kiện thành công (Postconditions)** | - `Stay` được cập nhật sang `Room` mới (`Stay.changeRoom(newRoom, reason)`), ghi nhận lý do đổi phòng và thời điểm chuyển.<br>- Trạng thái `Room` cũ chuyển từ `Có khách` $\rightarrow$ `Trống bẩn` (hoặc `Bảo trì` nếu đổi do hỏng hóc) và phát sinh yêu cầu dọn buồng.<br>- Trạng thái `Room` mới chuyển từ `Trống sạch` $\rightarrow$ `Có khách`.<br>- Nếu đổi khác `RoomType`, `Folio` được cập nhật khoản điều chỉnh chênh lệch tiền phòng (`FolioCharge`) cho số đêm còn lại và tính lại `balanceDue` (`Folio.recalculateTotal()`). |
| **Quan hệ Use Case** | - `<<include>>`: `Kiểm tra phòng trống`<br>- `<<extend>>`: Không có<br>- Tổng quát hóa: Không có |

**Luồng sự kiện chính (Basic Flow / Main Success Scenario):**
1. Khách yêu cầu đổi phòng tại quầy lễ tân (hoặc lễ tân chủ động đổi phòng do sự cố kỹ thuật tại phòng hiện tại); `Lễ tân` tìm và chọn lượt lưu trú `Stay` đang hoạt động của khách.
2. `Lễ tân` nhập lý do đổi phòng (`reason`), hạng phòng mong muốn và xác định khoảng ngày lưu trú còn lại `remainingRange: DateRange = [today, Stay.actualPeriod.endDate)`.
3. Hệ thống thực hiện Use Case `<<include>>` **`"Kiểm tra phòng trống"`**:
   - Lọc danh sách các `Room` có `Room.isAvailable(remainingRange) == true`: đang ở trạng thái `Trống sạch` (`BR-11`) và không có bất kỳ `Stay` nào khác chồng lấn theo công thức $(a_1 < b_2) \land (a_2 < b_1)$ (`BR-01`).
4. Hệ thống hiển thị danh sách `Room` khả dụng (ưu tiên hiển thị các phòng cùng `RoomType`, sau đó đến các `RoomType` khác kèm thông tin đơn giá).
5. `Lễ tân` chọn `Room` mới phù hợp và xác nhận với khách.
6. Hệ thống kiểm tra hạng phòng của `Room` mới so với `Room` cũ:
   - Trường hợp cùng `RoomType`: Giữ nguyên đơn giá phòng trên `Folio` hiện tại (không phát sinh chênh lệch).
7. Hệ thống thực hiện cập nhật trong một giao dịch nguyên tử (`ACID Transaction` kết hợp khóa dòng và `Exclusion Constraint` chống gán trùng `Room` theo `NFR-01`):
   - Gọi `Stay.changeRoom(newRoom, reason)` để liên kết `Stay` với `Room` mới.
   - Chuyển trạng thái `Room` mới: `Trống sạch` $\rightarrow$ `Có khách`.
   - Chuyển trạng thái `Room` cũ: `Có khách` $\rightarrow$ `Trống bẩn` (`BR-11`), đồng thời tạo thông báo yêu cầu dọn phòng gửi tới bộ phận Buồng phòng.
8. Hệ thống ghi nhận lịch sử đổi phòng và `Audit Log`; `Lễ tân` thu lại thẻ/chìa khóa phòng cũ và bàn giao thẻ/chìa khóa phòng mới cho khách.

**Luồng thay thế / Mở rộng (Alternative / Extension Flows):**
- **6a. Khách đổi sang `Room` thuộc `RoomType` khác (nâng hạng hoặc hạ hạng phòng):**
  - 6a.1. Hệ thống tính đơn giá phòng mới cho từng đêm còn lại trong `remainingRange` theo `Season` và `RatePlan` (`BR-08`), đối chiếu với đơn giá cũ để xác định số tiền chênh lệch.
  - 6a.2. `Lễ tân` thông báo mức chênh lệch (phụ thu thêm nếu nâng hạng hoặc hoàn/giảm trừ nếu hạ hạng) để khách đồng ý trước khi xác nhận.
  - 6a.3. Sau khi khách đồng ý, hệ thống thêm dòng điều chỉnh `FolioCharge` vào `Folio` và gọi `Folio.recalculateTotal()` để cập nhật `balanceDue`.
- **3a. Không còn phòng `Trống sạch` phù hợp trong `remainingRange`:**
  - 3a.1. Hệ thống thông báo hết phòng trống khả dụng ở hạng phòng yêu cầu.
  - 3a.2. `Lễ tân` đề xuất phương án thay thế (đổi sang `RoomType` khác còn phòng, hoặc chờ bộ phận Buồng phòng hoàn tất dọn phòng đang `Đang dọn` $\rightarrow$ `Trống sạch`).
- **6a.4. Khách không đồng ý với mức chênh lệch giá khi nâng hạng:**
  - 6a.4.1. `Lễ tân` hủy thao tác đổi phòng; `Stay` giữ nguyên tại `Room` cũ, trạng thái các phòng và `Folio` không thay đổi.
- **7a. Xung đột đồng thời khi gán `Room` mới (`NFR-01`):**
  - 7a.1. Nếu `Room` mới vừa được một giao dịch Check-in/Đổi phòng khác gán thành công ngay trước đó, ràng buộc toàn vẹn CSDL từ chối giao dịch; hệ thống thông báo `Room` vừa có người nhận và quay lại bước 4 để `Lễ tân` chọn phòng khác.
- **7b. Đổi phòng do phòng cũ bị hỏng hóc thiết bị nghiêm trọng:**
  - 7b.1. `Lễ tân` đánh dấu lý do sự cố kỹ thuật; hệ thống cho phép chuyển trực tiếp trạng thái `Room` cũ sang `Bảo trì` (hoặc `Trống bẩn` kèm cảnh báo bảo trì) để bộ phận kỹ thuật kiểm tra.

**Quy tắc nghiệp vụ liên quan (Business Rules):** `BR-01`, `BR-02`, `BR-08`, `BR-11`, `BR-12`.

---

### 4.2.3. Cụm 3 — Dịch vụ, Trả phòng & Thanh toán (Võ Huỳnh Thanh Tâm)

#### Đặc tả Use Case: UC-05 — Ghi nhận dịch vụ phát sinh

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05` |
| **Tên Use Case** | Ghi nhận dịch vụ phát sinh |
| **Tác nhân chính (Primary Actor)** | `Lễ tân`, `Nhân viên buồng phòng` *(ghi nhận tiêu thụ Minibar)* |
| **Tác nhân phụ / Hệ thống ngoài** | Không có |
| **Mô tả ngắn gọn** | Cho phép Lễ tân hoặc Nhân viên buồng phòng ghi nhận các dịch vụ phụ trợ (`Service`: Minibar, Giặt là, Nhà hàng, Spa/Khác) hoặc khoản phụ thu/bồi thường phát sinh trong thời gian khách lưu trú (`Stay`) vào hồ sơ công nợ `Folio` dưới dạng `FolioCharge`. |
| **Tiền điều kiện (Preconditions)** | - Tác nhân (`Lễ tân` hoặc `Nhân viên buồng phòng`) đã đăng nhập vào hệ thống với phân quyền hợp lệ.<br>- Phòng vật lý (`Room`) được chọn đang ở trạng thái `Có khách`, gắn với một lượt lưu trú `Stay` đang hoạt động (`checkOutTime == null`) và có `Folio` đang mở.<br>- Danh mục dịch vụ (`Service`) và đơn giá hiện hành (`unitPrice`) đã được cấu hình sẵn trong hệ thống (theo Bảng giá dịch vụ mục 3.1.3). |
| **Hậu điều kiện thành công (Postconditions)** | - Tạo mới một hoặc nhiều bản ghi `FolioCharge` gắn chặt với `Folio` của `Stay` (quan hệ Composition `Folio 1 *-- 0..* FolioCharge`), lưu lại `unitPrice` tại thời điểm phát sinh (`chargedAt`), `quantity` và `subTotal`.<br>- `Folio` được cập nhật lại `totalServiceCharge` và số dư phải trả `balanceDue`.<br>- Nhật ký kiểm toán (Audit Log) lưu thông tin người ghi nhận, phòng, dịch vụ và thời điểm phát sinh. |
| **Quan hệ Use Case** | - `<<include>>`: Không có<br>- `<<extend>>`: Không có<br>- Tổng quát hóa: Không có |

**Luồng sự kiện chính (Basic Flow / Main Success Scenario):**
1. Tác nhân (`Lễ tân` hoặc `Nhân viên buồng phòng`) chọn chức năng **"Ghi nhận dịch vụ phát sinh"** trên giao diện quản lý hoặc chọn trực tiếp phòng đang ở trạng thái `Có khách` trên Sơ đồ phòng theo ngày.
2. Hệ thống truy vấn lượt lưu trú `Stay` hiện hành, hồ sơ `Folio` tương ứng và hiển thị danh mục dịch vụ `Service` phân theo nhóm (theo Bảng giá dịch vụ mục 3.1.3: `Minibar` `MB-01`–`MB-04`, `Giặt là` `GL-01`–`GL-03`, `Nhà hàng` `NH-01`–`NH-03`, `Spa / Khác` `SP-01`–`SP-03`).
3. Tác nhân chọn một hoặc nhiều dịch vụ `Service`, nhập số lượng (`quantity > 0`) và ghi chú kèm theo (nếu có).
4. Hệ thống gọi `Service.getCurrentPrice()` để lấy đơn giá hiện hành, tính thành tiền từng dòng (`subTotal = unitPrice × quantity`) và hiển thị bảng xem trước.
5. Tác nhân kiểm tra thông tin và bấm xác nhận lưu dịch vụ phát sinh vào `Folio`.
6. Hệ thống gọi `Folio.addCharge(service, qty)` để tạo `FolioCharge` (`description`, `quantity`, `unitPrice`, `subTotal`, `chargedAt`), đồng thời gọi `Folio.recalculateTotal()` để cập nhật `totalServiceCharge` và `balanceDue` trong một giao dịch CSDL.
7. Hệ thống thông báo ghi nhận thành công và hiển thị danh sách `FolioCharge` cùng tổng công nợ `balanceDue` mới nhất của phòng.

**Luồng thay thế / Mở rộng (Alternative / Extension Flows):**
- **1a. Phòng được chọn không ở trạng thái `Có khách` hoặc `Folio` đã đóng:**
  - 1a.1. Hệ thống từ chối thao tác, hiển thị thông báo *"Phòng chưa có khách lưu trú hoặc đã hoàn tất trả phòng"* và quay lại màn hình chọn phòng.
- **3a. Phát sinh khoản phí ngoài danh mục cố định (VD: đền bù hư hỏng đồ Minibar/tài sản phòng):**
  - 3a.1. Tác nhân chọn loại khoản thu **"Phụ thu / Bồi thường hư hỏng"**, nhập mô tả chi tiết (`description`) và đơn giá áp dụng theo quy định khách sạn.
  - 3a.2. Hệ thống tạo dòng `FolioCharge` tương ứng và tiếp tục tại Bước 5.
- **3b. Tác nhân nhập số lượng không hợp lệ (`quantity <= 0`) hoặc chưa chọn dịch vụ:**
  - 3b.1. Hệ thống báo lỗi dữ liệu đầu vào và yêu cầu tác nhân nhập lại tại Bước 3.
- **5a. Tác nhân hủy bỏ thao tác trước khi xác nhận lưu:**
  - 5a.1. Hệ thống hủy dữ liệu tạm, không tạo `FolioCharge`, giữ nguyên `Folio` hiện tại và kết thúc Use Case.

**Quy tắc nghiệp vụ liên quan (Business Rules):** `BR-12` (và Bảng giá dịch vụ mục 3.1.3).

---

#### Đặc tả Use Case: UC-06 — Trả phòng

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-06` |
| **Tên Use Case** | Trả phòng *(bao gồm `<<include>>` `Thanh toán` và liên kết `Xuất hóa đơn`)* |
| **Tác nhân chính (Primary Actor)** | `Lễ tân` |
| **Tác nhân phụ / Hệ thống ngoài** | `Nhân viên buồng phòng` *(xác nhận kiểm tra phòng/Minibar)*, `Kế toán` *(đối soát và `Xuất hóa đơn`)*, `Cổng thanh toán` *(xử lý `Thanh toán thẻ`, `Chuyển khoản`)* |
| **Mô tả ngắn gọn** | Lễ tân thực hiện thủ tục trả phòng (Check-out) cho khách đang lưu trú (`Stay`), tính phụ thu trả phòng muộn (nếu có), tổng hợp `Folio` và khấu trừ tiền cọc, thực hiện `<<include>>` `Thanh toán` số dư còn lại, xuất hóa đơn `Invoice` và giải phóng phòng sang trạng thái `Trống bẩn`. |
| **Tiền điều kiện (Preconditions)** | - `Lễ tân` đã đăng nhập vào hệ thống với phân quyền hợp lệ.<br>- Lượt lưu trú `Stay` đang hoạt động (`checkOutTime == null`), `Booking` đang ở trạng thái `Đã nhận phòng` và `Room` đang ở trạng thái `Có khách`.<br>- `Folio` của lượt lưu trú `Stay` đang ở trạng thái mở (`OPEN`). |
| **Hậu điều kiện thành công (Postconditions)** | - `Folio` được tất toán hoàn toàn (`balanceDue == 0`, `status = SETTLED`) theo `BR-12`.<br>- Lưu giao dịch `Payment` (`CardPayment`, `BankTransferPayment` hoặc `CashPayment`) với trạng thái thành công.<br>- Tạo mới và lưu hóa đơn `Invoice` (`invoiceNumber`, `issuedAt`, `totalAmount`, `taxAmount`, `grandTotal`) từ `Folio`.<br>- `Stay` ghi nhận `checkOutTime` thực tế và hoàn tất (`completeCheckOut()`).<br>- `Booking` chuyển trạng thái từ `Đã nhận phòng` $\rightarrow$ `Đã trả phòng`; `Room` chuyển trạng thái từ `Có khách` $\rightarrow$ `Trống bẩn` theo `BR-11`. |
| **Quan hệ Use Case** | - `<<include>>`: `Thanh toán`<br>- `<<extend>>`: Không có<br>- Tổng quát hóa: Use Case `Thanh toán` được tổng quát hóa thành 3 Use Case con: `Thanh toán thẻ`, `Chuyển khoản`, `Tiền mặt` |

**Luồng sự kiện chính (Basic Flow / Main Success Scenario):**
1. Khách yêu cầu trả phòng tại quầy; `Lễ tân` chọn phòng / lượt lưu trú `Stay` cần trả phòng trên Sơ đồ phòng theo ngày.
2. `Lễ tân` phối hợp `Nhân viên buồng phòng` kiểm tra tình trạng phòng và Minibar; nếu có dịch vụ tiêu thụ mới phát sinh, ghi nhận bổ sung vào `Folio` (theo `UC-05`).
3. Hệ thống kiểm tra thời điểm trả phòng thực tế (`checkOutTime`) so với giờ trả phòng chuẩn **12:00** theo `BR-07` (cũng như đối chiếu các khoản phụ thu nhận sớm `BR-06` đã ghi nhận lúc Check-in nếu có). Trường hợp trả đúng giờ (trước 12:00), không phát sinh phụ thu trả muộn.
4. Hệ thống gọi `Folio.recalculateTotal()` để tổng hợp chi phí và khấu trừ tiền cọc theo công thức:
   $$\text{balanceDue} = \text{totalRoomCharge} + \text{totalServiceCharge} - \text{depositDeducted} - \text{discountAmount}$$
   và hiển thị bảng kê chi tiết `Folio` (tiền phòng từng đêm, các dòng `FolioCharge`, tiền đặt cọc đã trừ `depositDeducted`, và số dư còn phải thanh toán `balanceDue`).
5. `Lễ tân` cùng khách đối chiếu, xác nhận bảng kê chi tiết `Folio`.
6. Hệ thống thực hiện Use Case `<<include>>` **"Thanh toán"** cho số tiền `balanceDue`:
   - `Lễ tân` chọn 1 trong 3 hình thức thanh toán kế thừa từ `Thanh toán`:
     - **`Thanh toán thẻ`** (`CardPayment`): Nhập/quẹt thẻ, gửi yêu cầu qua `Cổng thanh toán` và nhận mã giao dịch `transactionRef`.
     - **`Chuyển khoản`** (`BankTransferPayment`): Hệ thống hiển thị mã QR/thông tin chuyển khoản đúng bằng `balanceDue`, `Cổng thanh toán` xác nhận giao dịch thành công (`transactionRef`).
     - **`Tiền mặt`** (`CashPayment`): `Lễ tân` thu tiền mặt từ khách, nhập số tiền đã thu và xác nhận trên hệ thống.
   - Hệ thống gọi `Payment.processPayment()` và `Folio.settle(payment)` để ghi nhận thanh toán thành công, đưa `balanceDue == 0`.
7. Hệ thống gọi `Invoice.generateFromFolio(folio)` để phát hành hóa đơn `Invoice` chính thức, đồng thời xuất bản in/PDF qua `Invoice.exportPdf()` (hỗ trợ `Kế toán` thực hiện `Xuất hóa đơn` VAT nếu khách yêu cầu).
8. Trong cùng giao dịch CSDL (`ACID Transaction`), hệ thống cập nhật trạng thái các đối tượng:
   - `Stay.completeCheckOut()`: ghi nhận `checkOutTime` và đóng lượt lưu trú.
   - `Booking`: chuyển trạng thái sang `Đã trả phòng`.
   - `Room.changeStatus(TRONG_BAN)`: chuyển trạng thái phòng sang `Trống bẩn`.
9. Hệ thống thông báo trả phòng thành công và cập nhật màu trạng thái `Trống bẩn` trên Sơ đồ phòng để `Nhân viên buồng phòng` tiếp nhận dọn dẹp.

**Luồng thay thế / Mở rộng (Alternative / Extension Flows):**
- **2a. Phát hiện hỏng đồ Minibar hoặc hư hại tài sản phòng khi kiểm tra Check-out:**
  - 2a.1. `Nhân viên buồng phòng` báo cáo chi tiết món đồ Minibar/tài sản bị hỏng hoặc thất thoát kèm mức bồi thường theo quy định.
  - 2a.2. `Lễ tân` ghi nhận khoản bồi thường thành một dòng `FolioCharge` mới vào `Folio` qua `Folio.addCharge()` trước khi tổng hợp công nợ.
  - 2a.3. Luồng tiếp tục tại Bước 3.
- **3a. Khách trả phòng muộn (Late Check-out) sau 12:00 theo `BR-07`:**
  - 3a.1. Hệ thống tự động tính mức phụ thu trả muộn theo thời điểm thực tế:
    - Trả phòng từ **12:00 – 15:00**: phụ thu **30%** giá phòng 1 đêm.
    - Trả phòng từ **sau 15:00 – 18:00**: phụ thu **50%** giá phòng 1 đêm.
    - Trả phòng **sau 18:00**: tính tròn **100%** giá phòng 1 đêm.
  - 3a.2. Hệ thống tự động thêm dòng `FolioCharge` ("Phụ thu trả phòng muộn") vào `Folio` và tiếp tục tại Bước 4.
- **4a. Số dư `balanceDue == 0` (khách đã thanh toán 100% trước đó và không phát sinh thêm) hoặc `balanceDue < 0` (tiền cọc lớn hơn tổng chi phí):**
  - 4a.1. Nếu `balanceDue == 0`: Hệ thống bỏ qua bước thu tiền, đánh dấu `Folio` đã tất toán (`SETTLED`) và chuyển thẳng tới Bước 7.
  - 4a.2. Nếu `balanceDue < 0`: Hệ thống hiển thị số tiền thừa cần hoàn trả lại cho khách; `Lễ tân` thực hiện hoàn tiền, ghi nhận chứng từ hoàn trả và chuyển tới Bước 7.
- **6a. Thanh toán thất bại qua `Cổng thanh toán` (thẻ bị từ chối, hết hạn mức, lỗi kết nối hoặc hết thời gian chờ chuyển khoản QR):**
  - 6a.1. `Cổng thanh toán` trả về thông báo lỗi; hệ thống lưu giao dịch `Payment` ở trạng thái thất bại (`FAILED`).
  - 6a.2. Hệ thống giữ nguyên `Folio` ở trạng thái mở (`balanceDue > 0`), **không cho phép** chuyển `Room` sang `Trống bẩn` hay `Booking`/`Stay` sang `Đã trả phòng` (tuân thủ `BR-12`).
  - 6a.3. Hệ thống hiển thị nguyên nhân lỗi và cho phép `Lễ tân` thử lại hoặc chuyển sang phương thức thanh toán khác (`Thanh toán thẻ`, `Chuyển khoản` hoặc `Tiền mặt`) tại Bước 6.

**Quy tắc nghiệp vụ liên quan (Business Rules):** `BR-06`, `BR-07`, `BR-11`, `BR-12`.

---

### 4.2.4. Cụm 4 — Buồng phòng & Hồ sơ khách (Nguyễn Hoài Quân)

#### Đặc tả Use Case: UC-07 — Cập nhật tình trạng buồng phòng

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-07` |
| **Tên Use Case** | Cập nhật tình trạng buồng phòng *(mở rộng: `Báo cáo bảo trì phòng`)* |
| **Tác nhân chính (Primary Actor)** | `Nhân viên buồng phòng` |
| **Tác nhân phụ / Hệ thống ngoài** | `Lễ tân`, `Quản lý` *(nhận thông báo cập nhật trạng thái phòng / sự cố bảo trì trên Sơ đồ phòng theo ngày)* |
| **Mô tả ngắn gọn** | Cho phép nhân viên buồng phòng theo dõi danh sách phòng theo 5 trạng thái (`Trống sạch`, `Có khách`, `Trống bẩn`, `Đang dọn`, `Bảo trì`), cập nhật tiến độ dọn buồng (`Trống bẩn` $\rightarrow$ `Đang dọn` $\rightarrow$ `Trống sạch`), hoặc báo cáo sự cố chuyển phòng sang trạng thái `Bảo trì` và ghi nhật ký vào bảng `housekeeping_logs`. |
| **Tiền điều kiện (Preconditions)** | - `Nhân viên buồng phòng` đã đăng nhập thành công vào hệ thống với vai trò hợp lệ (`RBAC`).<br>- Danh sách phòng vật lý (`Room`) trong bảng `rooms` đã được khởi tạo và gắn với `RoomType`. |
| **Hậu điều kiện thành công (Postconditions)** | - Thuộc tính `status` (`RoomStatus`) của đối tượng `Room` được cập nhật đúng chuyển đổi hợp lệ trong bảng `rooms`.<br>- Một bản ghi nhật ký kiểm toán dọn buồng/bảo trì được lưu vào bảng `housekeeping_logs` (gồm mã phòng, trạng thái cũ, trạng thái mới, nhân viên thực hiện, thời gian, ghi chú).<br>- Trạng thái phòng mới được đồng bộ tức thì lên **Sơ đồ phòng theo ngày (`Room Rack`)** của `Lễ tân`. |
| **Quan hệ Use Case** | - `<<include>>`: Không có.<br>- `<<extend>>`: `Báo cáo bảo trì phòng` mở rộng cho `Cập nhật tình trạng buồng phòng` tại điểm mở rộng *Báo cáo bảo trì* khi thỏa điều kiện `[Phát hiện sự cố / hỏng hóc]`.<br>- Tổng quát hóa: Không có. |

**Luồng sự kiện chính (Basic Flow / Main Success Scenario):**
1. `Nhân viên buồng phòng` truy cập màn hình **Quản lý buồng phòng (Housekeeping Board)**.
2. Hệ thống truy vấn bảng `rooms` (kết nối `room_types`) và hiển thị danh sách 20 phòng theo tầng, lọc mặc định các phòng đang ở trạng thái `Trống bẩn` và `Đang dọn`, đồng thời hiển thị đầy đủ 5 trạng thái chuẩn (`Trống sạch`, `Có khách`, `Trống bẩn`, `Đang dọn`, `Bảo trì`).
3. `Nhân viên buồng phòng` chọn một phòng đang ở trạng thái `Trống bẩn` (ví dụ phòng `P.301` vừa hoàn tất Check-out) và chọn thao tác **"Bắt đầu dọn buồng"**.
4. Hệ thống gọi phương thức `Room.changeStatus(DANG_DON)`, cập nhật trạng thái phòng trong bảng `rooms` từ `Trống bẩn` sang `Đang dọn` và ghi 01 bản ghi vào `housekeeping_logs`.
5. Sau khi dọn dẹp và kiểm tra trang thiết bị/Minibar đạt chuẩn, `Nhân viên buồng phòng` chọn phòng đang `Đang dọn` và bấm **"Hoàn tất dọn buồng"**.
6. Hệ thống gọi `Room.changeStatus(TRONG_SACH)`, cập nhật trạng thái trong `rooms` sang `Trống sạch`, ghi nhật ký vào `housekeeping_logs` và mở khóa để `Lễ tân` có thể gán phòng này cho lượt `Stay` mới.

**Luồng thay thế / Mở rộng (Alternative / Extension Flows):**
- **3a. Phát hiện sự cố / hỏng hóc kỹ thuật (`<<extend>>` `"Báo cáo bảo trì phòng"`):**
  - **3a.1.** Tại điểm mở rộng *Báo cáo bảo trì* (khi đang kiểm tra phòng ở trạng thái `Trống sạch`, `Trống bẩn` hoặc `Đang dọn`), `Nhân viên buồng phòng` phát hiện hư hỏng (điều hòa, rò rỉ nước, thiết bị điện...) và chọn **"Báo cáo bảo trì phòng"**.
  - **3a.2.** Hệ thống kiểm tra trạng thái hiện tại của `Room`:
    - Nếu phòng đang ở trạng thái `Trống sạch`, `Trống bẩn` hoặc `Đang dọn`: Hệ thống yêu cầu nhập mô tả sự cố, mức độ ưu tiên và thời gian dự kiến khắc phục.
    - `Nhân viên buồng phòng` xác nhận gửi báo cáo; hệ thống gọi `Room.changeStatus(BAO_TRI)`, cập nhật trạng thái phòng sang `Bảo trì`, lưu chi tiết sự cố vào `housekeeping_logs` và gửi cảnh báo cho `Lễ tân` / `Quản lý` (đồng thời loại phòng này khỏi quỹ phòng khả dụng khi tính `RoomType.getAvailableCount(range)`).
- **3b. Nghiệm thu hoàn tất sửa chữa từ trạng thái `Bảo trì`:**
  - **3b.1.** Khi bộ phận kỹ thuật xử lý xong sự cố của phòng đang `Bảo trì`, `Nhân viên buồng phòng` (hoặc `Quản lý`) chọn **"Hoàn tất bảo trì"**.
  - **3b.2.** Hệ thống chuyển trạng thái phòng từ `Bảo trì` về `Trống bẩn` (để nhân viên dọn vệ sinh lại trước khi đón khách) hoặc `Trống sạch` (nếu đã vệ sinh đạt chuẩn), đồng thời ghi nhận vào `housekeeping_logs`.
- **3c. Ngoại lệ — Cố tình chuyển phòng đang `Có khách` sang `Bảo trì`:**
  - **3c.1.** Nếu `Nhân viên buồng phòng` hoặc `Quản lý` chọn chuyển một phòng đang ở trạng thái `Có khách` sang `Bảo trì`, hệ thống **chặn thao tác** và hiển thị thông báo lỗi: *"Không thể chuyển phòng đang có khách sang trạng thái Bảo trì. Vui lòng yêu cầu Lễ tân thực hiện Đổi phòng cho khách trước khi bảo trì!"*.
  - **3c.2.** Hệ thống giữ nguyên trạng thái `Có khách` của phòng và không ghi chuyển trạng thái vào `housekeeping_logs` cho đến khi `Lễ tân` hoàn tất `UC-04` (Đổi phòng), đưa phòng cũ về trạng thái `Trống bẩn`.
- **5a. Phát hiện khách tiêu thụ Minibar / làm hư hỏng đồ dùng khi dọn phòng:**
  - **5a.1.** Trong lúc kiểm tra phòng `Trống bẩn` / `Đang dọn`, nếu phát hiện thiếu đồ Minibar hoặc hư hỏng tài sản chưa được ghi nhận, nhân viên ghi chú vào nhật ký `housekeeping_logs` để `Lễ tân` đồng bộ vào `Folio` trước khi tất toán.

**Quy tắc nghiệp vụ liên quan (Business Rules):** `BR-02`, `BR-11` (và yêu cầu bảo mật phân quyền `NFR-04`: nhân viên buồng phòng chỉ thao tác trạng thái buồng, không xem thông tin doanh thu hay CCCD/Hộ chiếu khách).

---

#### Đặc tả Use Case: UC-08 — Quản lý hồ sơ khách lưu trú

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-08` |
| **Tên Use Case** | Quản lý hồ sơ khách lưu trú |
| **Tác nhân chính (Primary Actor)** | `Lễ tân`, `Quản lý` |
| **Tác nhân phụ / Hệ thống ngoài** | `Hệ thống thông báo lưu trú của cơ quan công an` *(tiếp nhận dữ liệu `Guest` hợp lệ khi Check-in qua `IResidenceDeclarationGateway`)* |
| **Mô tả ngắn gọn** | Cho phép lễ tân và quản lý tạo mới, tìm kiếm, cập nhật thông tin định danh (CCCD/Hộ chiếu, quốc tịch, số điện thoại) của khách lưu trú (`Guest`) và tra cứu lịch sử các lượt `Booking` / `Stay` trước đây phục vụ chăm sóc khách hàng và khai báo lưu trú theo quy định pháp luật. |
| **Tiền điều kiện (Preconditions)** | - `Lễ tân` hoặc `Quản lý` đã đăng nhập hệ thống và có quyền truy cập dữ liệu định danh khách hàng theo phân quyền `RBAC` (`NFR-04`). |
| **Hậu điều kiện thành công (Postconditions)** | - Hồ sơ `Guest` được tạo mới hoặc cập nhật đầy đủ, chính xác trong bảng `guests`.<br>- Dữ liệu định danh (`idNumber`, `idType`, `nationality`) đạt chuẩn `Guest.validateIdentityForPolice() == true`, sẵn sàng cho việc gửi khai báo lưu trú sang `PoliceResidencePortalAdapter`.<br>- Thao tác truy cập/chỉnh sửa hồ sơ nhạy cảm được ghi nhận vào nhật ký kiểm toán (`Audit Log`). |
| **Quan hệ Use Case** | - `<<include>>`: Không có.<br>- `<<extend>>`: Không có.<br>- Tổng quát hóa: Không có. |

**Luồng sự kiện chính (Basic Flow / Main Success Scenario):**
1. `Lễ tân` (hoặc `Quản lý`) mở phân hệ **Hồ sơ khách lưu trú (`guests`)**.
2. Tác nhân nhập từ khóa tìm kiếm (họ tên `fullName`, số điện thoại `phone`, hoặc số giấy tờ `idNumber` — CCCD/Hộ chiếu).
3. Hệ thống truy vấn bảng `guests` và hiển thị danh sách hồ sơ khách phù hợp cùng tóm tắt số lần lưu trú.
4. Tác nhân chọn một hồ sơ `Guest` cụ thể để xem chi tiết.
5. Hệ thống hiển thị đầy đủ thông tin cá nhân (`fullName`, `phone`, `email`, `idType`, `idNumber`, `nationality`, `guestType`) và **Lịch sử lưu trú** bằng cách liên kết `guests` $\leftrightarrow$ `stay_guests` $\leftrightarrow$ `stays` $\leftrightarrow$ `bookings` (ngày nhận/trả phòng `DateRange`, loại phòng, số phòng đã ở, trạng thái khai báo lưu trú `residenceDeclared`).
6. Khi khách có thay đổi thông tin (hoặc bổ sung CCCD/Hộ chiếu mới hết hạn), tác nhân chỉnh sửa các trường thông tin và bấm **"Lưu hồ sơ"**.
7. Hệ thống gọi `Guest.validateIdentityForPolice()` để kiểm tra định dạng số CCCD (12 chữ số đối với công dân Việt Nam) hoặc số Hộ chiếu (`Passport`) + quốc tịch (đối với khách nước ngoài), cập nhật bản ghi trong bảng `guests` và ghi nhận `Audit Log`.

**Luồng thay thế / Mở rộng (Alternative / Extension Flows):**
- **3a. Khách hàng mới chưa có hồ sơ trong hệ thống:**
  - **3a.1.** Không tìm thấy hồ sơ khớp với số CCCD/Hộ chiếu hoặc số điện thoại; `Lễ tân` chọn **"Thêm hồ sơ khách mới"**.
  - **3a.2.** Tác nhân nhập đầy đủ thông tin bắt buộc: `fullName`, `idType` (`CCCD` / `PASSPORT`), `idNumber`, `nationality`, `phone`, `guestType` (`Khách lẻ` / `Khách đoàn`).
  - **3a.3.** Hệ thống kiểm tra trùng lặp `idNumber` + `idType` trong bảng `guests`, xác thực `validateIdentityForPolice()` và lưu hồ sơ mới vào CSDL.
- **7a. Thông tin giấy tờ tùy thân không hợp lệ hoặc bị trùng số CCCD/Hộ chiếu:**
  - **7a.1.** Nếu `idNumber` để trống, sai định dạng (VD: CCCD không đủ 12 số) hoặc đã tồn tại ở một `guestId` khác, hệ thống từ chối lưu và hiển thị cảnh báo cụ thể tại trường nhập liệu để `Lễ tân` kiểm tra lại trước khi thực hiện khai báo lưu trú (`BR-10`).
- **7b. Yêu cầu trích xuất danh sách khách đang lưu trú để đối chiếu khai báo công an (`BR-10`):**
  - **7b.1.** `Quản lý` hoặc `Lễ tân` lọc danh sách `Guest` gắn với các `Stay` đang hoạt động trong ngày có `residenceDeclared = false` để kiểm tra hạn khai báo (**trước 23:00** cùng ngày hoặc **trước 08:00** sáng hôm sau nếu Check-in từ 23:00 trở đi).

**Quy tắc nghiệp vụ liên quan (Business Rules):** `BR-10` (và yêu cầu bảo mật `NFR-04` về phân quyền RBAC bảo vệ dữ liệu cá nhân CCCD/Hộ chiếu và ghi nhật ký kiểm toán).

---

### 4.2.5. Cụm 5 — Giá mùa & Báo cáo (Lê Anh Kiệt)

#### Đặc tả Use Case: UC-09 — Cấu hình giá theo mùa và cuối tuần

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-09` |
| **Tên Use Case** | Cấu hình giá theo mùa và cuối tuần |
| **Tác nhân chính (Primary Actor)** | `Quản lý` |
| **Tác nhân phụ / Hệ thống ngoài** | Không có |
| **Mô tả ngắn gọn** | Cho phép `Quản lý` thiết lập, cập nhật các giai đoạn mùa giá (`Season` với hệ số `priceMultiplier`) và chính sách giá cuối tuần (`RatePlan` với hệ số `weekendMultiplier`, tỷ lệ đặt cọc `depositPercent`), đồng thời đảm bảo khoảng ngày giữa các `Season` không chồng lấn và áp dụng đúng công thức tính giá từng đêm. |
| **Tiền điều kiện (Preconditions)** | - `Quản lý` đã đăng nhập thành công vào hệ thống với quyền quản trị (`RBAC`).<br>- Danh mục loại phòng (`RoomType` cùng `basePrice`) đã được khởi tạo trong bảng `room_types`. |
| **Hậu điều kiện thành công (Postconditions)** | - Bản ghi `Season` mới hoặc cập nhật (`seasonId`, `name`, `period: DateRange`, `priceMultiplier`) được lưu vào bảng `seasons` và không chồng lấn khoảng ngày với bất kỳ `Season` hiện hữu nào.<br>- Bản ghi `RatePlan` (`ratePlanId`, `name`, `weekendMultiplier`, `isRefundable`, `depositPercent`) được lưu/cập nhật vào bảng `rate_plans`.<br>- Công thức tính giá từng đêm qua `RoomType.calculatePrice(range: DateRange, ratePlan: RatePlan)` và `RatePlan.getNightlyRate(date: Date, basePrice: Money)` áp dụng ngay cho các lượt tra cứu giá và `Booking` mới; hệ thống ghi nhận nhật ký kiểm toán (`Audit Log`). |
| **Quan hệ Use Case** | - `<<include>>`: Không có<br>- `<<extend>>`: Không có<br>- Tổng quát hóa: Không có |

**Luồng sự kiện chính (Basic Flow / Main Success Scenario):**
1. `Quản lý` chọn chức năng **"Cấu hình giá theo mùa và cuối tuần"** trên giao diện quản trị.
2. Hệ thống truy vấn bảng `seasons`, `rate_plans` và `room_types`, hiển thị danh sách các `Season` hiện có (tên mùa, khoảng ngày `DateRange`, hệ số `priceMultiplier`), danh sách `RatePlan` (tên gói, `weekendMultiplier`, `isRefundable`, `depositPercent`) và bảng mô phỏng giá từng đêm theo từng `RoomType`.
3. Để thiết lập mùa giá mới, `Quản lý` chọn **"Thêm mùa giá mới"**, nhập tên mùa (`name`), ngày bắt đầu (`startDate`), ngày kết thúc (`endDate`) tạo thành `period: DateRange` $[a, b)$, và nhập hệ số giá theo mùa (`priceMultiplier`, ví dụ: `1.30` cho mùa cao điểm, `1.00` cho mùa bình thường, `0.85` cho mùa thấp điểm theo `BR-08`).
4. Hệ thống kiểm tra tính hợp lệ của `DateRange` (`startDate < endDate` theo `BR-01`) và hệ số giá (`priceMultiplier > 0`), sau đó kiểm tra chống chồng lấn khoảng ngày bằng phương thức `newSeason.period.overlaps(existingSeason.period)` theo điều kiện $(a_1 < b_2) \land (a_2 < b_1)$ đối với toàn bộ các bản ghi `Season` hiện có trong bảng `seasons`.
5. Khi không phát hiện chồng lấn khoảng ngày, hệ thống lưu bản ghi `Season` mới vào bảng `seasons`.
6. Tiếp theo, `Quản lý` chọn một `RatePlan` cần cấu hình (hoặc tạo mới), nhập hệ số cuối tuần `weekendMultiplier` (ví dụ: `1.20` cho đêm Thứ Sáu và Thứ Bảy, `1.00` cho ngày thường theo `BR-08`), cờ `isRefundable` và tỷ lệ đặt cọc `depositPercent` (`30%` cho gói tiêu chuẩn, `100%` cho gói không hoàn hủy theo `BR-03`), rồi nhấn **"Lưu cấu hình"**.
7. Hệ thống kiểm tra tính hợp lệ của dữ liệu (`weekendMultiplier > 0`, $0 \le \text{depositPercent} \le 100$), lưu thay đổi vào bảng `rate_plans` và ghi nhật ký kiểm toán (`Audit Log`).
8. Hệ thống thông báo cập nhật thành công và làm mới bảng xem trước giá từng đêm $d \in [a, b)$ cho từng `RoomType` theo đúng công thức `BR-08`:
   $$\text{Giá đêm}(d) = \text{basePrice} \times \text{seasonMultiplier}(d) \times \text{weekendMultiplier}(d)$$

**Luồng thay thế / Mở rộng (Alternative / Extension Flows):**
- **4a. Khoảng ngày `DateRange` không hợp lệ (`startDate >= endDate`):**
  - 4a.1. Hệ thống từ chối lưu và hiển thị thông báo lỗi *"Ngày kết thúc phải lớn hơn ngày bắt đầu (khoảng nửa mở $[a, b)$)"*, yêu cầu `Quản lý` nhập lại.
- **4b. Khoảng ngày của `Season` mới bị chồng lấn với `Season` hiện có (`overlaps() == true`):**
  - 4b.1. Hệ thống phát hiện điều kiện $(a_1 < b_2) \land (a_2 < b_1)$ thỏa mãn với một hoặc nhiều `Season` đang tồn tại trong bảng `seasons`.
  - 4b.2. Hệ thống chặn thao tác lưu, đánh dấu khoảng ngày xung đột, hiển thị thông tin `Season` bị trùng (tên mùa, `startDate` – `endDate`) và yêu cầu `Quản lý` điều chỉnh lại khoảng ngày hoặc cập nhật `Season` cũ trước khi lưu.
- **6a. `Quản lý` chỉnh sửa hoặc xóa một `Season` hiện có:**
  - 6a.1. `Quản lý` chọn bản ghi `Season` trong danh sách và nhấn **"Chỉnh sửa"** hoặc **"Xóa"**.
  - 6a.2. Nếu chỉnh sửa `period`, hệ thống thực hiện lại kiểm tra chống chồng lấn tại bước 4 (loại trừ chính `seasonId` đang sửa); nếu xóa, hệ thống xóa bản ghi khỏi `seasons` (các đêm không nằm trong `Season` nào sẽ mặc định áp dụng `seasonMultiplier = 1.00`).
- **7a. Hệ số giá hoặc tỷ lệ đặt cọc không hợp lệ (`priceMultiplier <= 0`, `weekendMultiplier <= 0` hoặc `depositPercent` ngoài `[0, 100]`):**
  - 7a.1. Hệ thống báo lỗi dữ liệu đầu vào không hợp lệ và giữ nguyên cấu hình cũ trong CSDL.

**Quy tắc nghiệp vụ liên quan (Business Rules):** `BR-01`, `BR-03`, `BR-08`.

---

#### Đặc tả Use Case: UC-10 — Xem báo cáo công suất phòng và doanh thu

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-10` |
| **Tên Use Case** | Xem báo cáo công suất phòng và doanh thu |
| **Tác nhân chính (Primary Actor)** | `Quản lý`, `Kế toán` |
| **Tác nhân phụ / Hệ thống ngoài** | Không có |
| **Mô tả ngắn gọn** | Cho phép `Quản lý` và `Kế toán` thống kê, theo dõi hiệu quả kinh doanh của khách sạn theo khoảng thời gian `DateRange` thông qua tỷ lệ lấp đầy phòng (Occupancy Rate), doanh thu tiền phòng/dịch vụ phát sinh và tỷ lệ `No-show` / hủy phòng. |
| **Tiền điều kiện (Preconditions)** | - `Quản lý` hoặc `Kế toán` đã đăng nhập thành công vào hệ thống với quyền xem báo cáo (`RBAC`).<br>- Hệ thống có dữ liệu nghiệp vụ phát sinh trong các bảng `room_types`, `rooms`, `bookings`, `stays`, `folios`, `folio_charges`, `payments` và `invoices`. |
| **Hậu điều kiện thành công (Postconditions)** | - Báo cáo công suất phòng (Occupancy Rate), doanh thu phòng/dịch vụ và tỷ lệ `No-show` được tổng hợp chính xác theo bộ lọc và hiển thị trực quan (thẻ KPI, biểu đồ, bảng chi tiết).<br>- Nếu người dùng chọn xuất tệp, hệ thống kết xuất tệp báo cáo (PDF/Excel) khớp hoàn toàn với số liệu hiển thị.<br>- Không làm thay đổi trạng thái dữ liệu nghiệp vụ trong CSDL. |
| **Quan hệ Use Case** | - `<<include>>`: Không có<br>- `<<extend>>`: Không có<br>- Tổng quát hóa: Không có |

**Luồng sự kiện chính (Basic Flow / Main Success Scenario):**
1. `Quản lý` hoặc `Kế toán` chọn chức năng **"Xem báo cáo công suất phòng và doanh thu"**.
2. Hệ thống hiển thị giao diện báo cáo với bộ lọc mặc định (tháng hiện tại hoặc 30 ngày gần nhất) gồm: khoảng thời gian `DateRange` $[a, b)$, loại phòng (`RoomType` — tất cả hoặc chọn cụ thể), kênh đặt phòng (Website, OTA, Tại quầy) và hình thức thanh toán (`Payment.paymentType`).
3. Tác nhân chọn khoảng thời gian `DateRange` cùng các tiêu chí lọc mong muốn và nhấn **"Xem báo cáo"**.
4. Hệ thống kiểm tra tính hợp lệ của khoảng ngày (`startDate < endDate` theo `BR-01`) và thực hiện truy vấn tổng hợp dữ liệu từ CSDL:
   - **Tỷ lệ lấp đầy phòng (Occupancy Rate %):** Tính dựa trên tổng số đêm phòng đã phục vụ từ `stays` (có `actualPeriod` chồng lấn với khoảng báo cáo $[a, b)$) chia cho tổng số đêm phòng khả dụng từ `rooms` / `RoomType.totalActiveRooms`:
     $$\text{Occupancy Rate (\%)} = \frac{\text{Tổng số đêm phòng đã sử dụng (Room-Nights Sold)}}{\text{Tổng số đêm phòng khả dụng (Available Room-Nights)}} \times 100\%$$
   - **Doanh thu phòng và dịch vụ:** Tổng hợp từ `folios`, `folio_charges`, `invoices` và `payments`, phân tách rõ **Doanh thu tiền phòng** (`totalRoomCharge` sau khi trừ `discountAmount`), **Doanh thu dịch vụ phát sinh** (`totalServiceCharge` phân nhóm theo `Service.category`: Minibar, Giặt là, Nhà hàng, Spa/Khác) và **Tổng doanh thu thực thu** theo từng phương thức (`CardPayment`, `BankTransferPayment`, `CashPayment`).
   - **Tỷ lệ `No-show` và Hủy phòng:** Thống kê từ bảng `bookings` có ngày nhận phòng dự kiến nằm trong $[a, b)$:
     $$\text{Tỷ lệ No-show (\%)} = \frac{\text{Số Booking ở trạng thái } \texttt{KHONG\_DEN}}{\text{Tổng số Booking đã xác nhận có ngày đến thuộc } [a, b)} \times 100\%$$
     (Đồng thời thống kê số đơn `DA_HUY` và phần tiền cọc giữ lại theo `BR-04`, `BR-05`).
5. Hệ thống hiển thị các thẻ chỉ số KPI tổng hợp (Occupancy Rate %, Tổng doanh thu, Doanh thu phòng, Doanh thu dịch vụ, Tỷ lệ `No-show` %), biểu đồ xu hướng theo ngày/loại phòng và bảng số liệu chi tiết.
6. Nếu cần lưu trữ hoặc báo cáo, tác nhân nhấn **"Xuất báo cáo (PDF / Excel)"**; hệ thống tạo tệp báo cáo và trả về trình duyệt để tải xuống.

**Luồng thay thế / Mở rộng (Alternative / Extension Flows):**
- **4a. Khoảng ngày lọc không hợp lệ (`startDate >= endDate`):**
  - 4a.1. Hệ thống hiển thị thông báo lỗi *"Ngày kết thúc phải lớn hơn ngày bắt đầu"* và yêu cầu tác nhân chọn lại khoảng thời gian.
- **4b. Không có dữ liệu phát sinh trong khoảng thời gian được chọn:**
  - 4b.1. Hệ thống hiển thị các chỉ số ở mức `0%` / `0 VNĐ` kèm thông báo *"Không có dữ liệu lưu trú hoặc doanh thu trong khoảng thời gian đã chọn"*.
- **6a. `Kế toán` chuyển sang chế độ đối soát giao dịch chi tiết:**
  - 6a.1. `Kế toán` chọn tab **"Chi tiết giao dịch & Hóa đơn"** để xem danh sách `invoices` và `payments` phân tách theo `CardPayment`, `BankTransferPayment`, `CashPayment` phục vụ đối chiếu sổ quỹ cuối kỳ.

**Quy tắc nghiệp vụ liên quan (Business Rules):** `BR-01`, `BR-04`, `BR-05`, `BR-08`, `BR-12`.

---

## 4.3. Sơ đồ Hoạt động (`AD-01` → `AD-05`)

Để mô tả trực quan luồng xử lý nghiệp vụ và sự phối hợp giữa các bộ phận trong khách sạn, nhóm xây dựng **5 sơ đồ hoạt động (Activity Diagrams)** vượt mức tối thiểu $\ge 3$ của đề tài:

### 4.3.1. `AD-01` — Quy trình xuyên suốt từ Nhận phòng đến Trả phòng (4 Làn Swimlanes)

Đây là **sơ đồ hoạt động trọng tâm của Đề tài 8**, được chia thành **4 làn (Swimlanes)** rõ ràng: **`Khách` – `Lễ tân` – `Buồng phòng` – `Kế toán`**. Sơ đồ thể hiện toàn bộ vòng đời lượt lưu trú (`Stay`): từ lúc `Khách` đến làm thủ tục Check-in, `Lễ tân` kiểm tra `Booking` (`Đã xác nhận`), gán `Room` `Trống sạch` và gửi thông báo lưu trú (phân nhánh theo mốc `23:00` / `08:00` hôm sau), trong thời gian ở `Buồng phòng` kiểm tra/ghi nhận Minibar hoặc `Lễ tân` xử lý dịch vụ vào `Folio`, cho đến khi `Khách` yêu cầu Check-out, `Buồng phòng` xác nhận phòng, `Lễ tân` tất toán `Folio` (cộng phụ thu trả muộn nếu sau `12:00`), `Kế toán` đối soát & xuất `Invoice`, và `Buồng phòng` tiếp nhận dọn phòng `Trống bẩn` $\rightarrow$ `Đang dọn` $\rightarrow$ `Trống sạch`.

![Sơ đồ Hoạt động AD-01 — Quy trình xuyên suốt Nhận phòng đến Trả phòng](../uml/ch4_activity_checkin_checkout.png)

### 4.3.2. `AD-02` — Quy trình Đặt phòng trực tuyến, Áp mã khuyến mãi & Đặt cọc

Sơ đồ mô tả luồng tương tác khi `Khách` (hoặc `Lễ tân`) chọn khoảng ngày `DateRange` $[a, b)$, hệ thống kiểm tra phòng trống theo `RoomType` (công thức chồng lấn $a_1 < b_2 \land a_2 < b_1$), tính giá theo `Season`/`RatePlan`, rẽ nhánh tùy chọn nhập `PromotionCode`, tạo `Booking` ở trạng thái `Tạm giữ` (15 phút) và thanh toán đặt cọc qua `Cổng thanh toán` để chuyển sang `Đã xác nhận` (hoặc tự động `Đã hủy` nếu quá hạn giữ chỗ).

![Sơ đồ Hoạt động AD-02 — Đặt phòng trực tuyến, áp mã khuyến mãi và đặt cọc](../uml/ch4_activity_online_booking.png)

### 4.3.3. `AD-03` — Quy trình Ghi dịch vụ phát sinh & Thanh toán Trả phòng

Sơ đồ chi tiết hóa hai hoạt động gắn kết chặt chẽ với `Folio`: ghi nhận `FolioCharge` (Minibar, Giặt là, Nhà hàng, Spa) trong quá trình lưu trú và quy trình tất toán khi trả phòng (tính phụ thu trả muộn theo bậc `BR-07`, trừ `depositAmount`, thực hiện thanh toán qua Thẻ / Chuyển khoản / Tiền mặt, đóng `Stay` và xuất hóa đơn `Invoice`).

![Sơ đồ Hoạt động AD-03 — Ghi dịch vụ phát sinh và Thanh toán trả phòng](../uml/ch4_activity_service_and_settlement.png)

### 4.3.4. `AD-04` — Quy trình Dọn buồng và Xử lý Bảo trì phòng

Sơ đồ tập trung vào vòng đời vận hành của `Nhân viên buồng phòng` và `Quản lý`/`Lễ tân` khi xử lý phòng sau Check-out: chuyển từ `Trống bẩn` $\rightarrow$ `Đang dọn` $\rightarrow$ `Trống sạch`, kèm nhánh rẽ phát hiện hỏng hóc kỹ thuật để chuyển sang `Bảo trì` (loại khỏi quỹ phòng khả dụng) và quy trình nghiệm thu sau sửa chữa.

![Sơ đồ Hoạt động AD-04 — Quy trình Dọn buồng và Xử lý Bảo trì phòng](../uml/ch4_activity_housekeeping.png)

### 4.3.5. `AD-05` — Quy trình Đổi phòng & Cập nhật trạng thái buồng phòng

Sơ đồ mô tả quy trình phối hợp giữa `Khách`, `Lễ tân` và `Buồng phòng` khi thực hiện `UC-04` (Đổi phòng): `Lễ tân` xác định khoảng ngày còn lại `remainingRange = [today, endDate)`, kiểm tra các `Room` ở trạng thái `Trống sạch` và không chồng lấn `Stay`, tính toán chênh lệch giá trên `Folio` nếu đổi sang `RoomType` khác, cập nhật `Stay` sang phòng mới (`Có khách`) và chuyển phòng cũ sang `Trống bẩn` (hoặc `Bảo trì` nếu đổi do sự cố kỹ thuật).

![Sơ đồ Hoạt động AD-05 — Quy trình Đổi phòng và cập nhật trạng thái buồng phòng](../uml/ch4_activity_change_room.png)

---

## 4.4. Sơ đồ Tuần tự (`SD-01` → `SD-06`)

Nhóm xây dựng **6 sơ đồ tuần tự (Sequence Diagrams)** khớp 100% tên lớp và phương thức trong Từ điển Miền chuẩn (`DateRange`, `RoomType`, `Room`, `Booking`, `Stay`, `Guest`, `Folio`, `FolioCharge`, `Service`, `PromotionCode`, `Payment`, `Invoice`, `IOtaChannelGateway`, `IResidenceDeclarationGateway`), bao gồm đầy đủ 3 sơ đồ bắt buộc của Đề tài 8 (`SD-01`, `SD-02`, `SD-03`) và 3 sơ đồ mở rộng (`SD-04`, `SD-05`, `SD-06`).

### 4.4.1. `SD-01` *(Bắt buộc)* — Đặt phòng trực tuyến có đặt cọc (`UC-01`)

- **Luồng thông điệp chính:** `Khách` gửi yêu cầu tìm phòng theo `DateRange` $\rightarrow$ `BookingController` gọi `RoomType.getAvailableCount(range)` và `calculatePrice(range, ratePlan)` $\rightarrow$ `opt` áp dụng `PromotionCode.isValid()` & `calculateDiscount()` $\rightarrow$ khóa dòng `SELECT ... FOR UPDATE`, tạo `Booking` (`TAM_GIU`, hạn 15 phút) $\rightarrow$ `Payment.processPayment()` qua `Cổng thanh toán` $\rightarrow$ `Booking.confirmDeposit()` (`DA_XAC_NHAN`) và gọi `IOtaChannelGateway.syncAvailability()`.
- **Xử lý ngoại lệ (`alt`):** Hết phòng khi khóa dòng đồng thời (hủy giao dịch, gợi ý hạng phòng/ngày khác); thanh toán thất bại hoặc quá hạn 15 phút (tự động hủy `Booking`, giải phóng quỹ phòng).

![Sơ đồ Tuần tự SD-01 — Đặt phòng trực tuyến có đặt cọc](../uml/ch4_seq_booking_deposit.png)

### 4.4.2. `SD-02` *(Bắt buộc)* — Nhận phòng, Gán phòng cụ thể & Gửi thông báo lưu trú (`UC-03`)

- **Luồng thông điệp chính:** `Lễ tân` tra cứu `Booking` (`DA_XAC_NHAN`) $\rightarrow$ lọc `Room` có `isAvailable(period) == true` và `status == TRONG_SACH` $\rightarrow$ nhập thông tin `Guest` và kiểm tra `validateIdentityForPolice()` $\rightarrow$ tạo `Stay.assignRoom(room)`, chuyển `Room` sang `CO_KHACH`, `Booking` sang `DA_NHAN_PHONG`, khởi tạo `Folio` (trừ `depositAmount`, thêm phụ thu sớm nếu trước `14:00`) $\rightarrow$ gọi `IResidenceDeclarationGateway.submitDeclaration(stay, guests)` (qua `PoliceResidencePortalAdapter`) tới `Hệ thống thông báo lưu trú của cơ quan công an`.
- **Xử lý ngoại lệ (`alt`):** Khách nhận phòng sau `23:00` (đưa vào hàng đợi hạn `08:00` sáng hôm sau); lỗi kết nối cổng Công an (vẫn hoàn tất Check-in cho khách, đánh dấu `residenceDeclared = false` và bật cảnh báo gửi lại).

![Sơ đồ Tuần tự SD-02 — Nhận phòng, Gán phòng cụ thể và Gửi thông báo lưu trú](../uml/ch4_seq_checkin.png)

### 4.4.3. `SD-03` *(Bắt buộc)* — Trả phòng, Tổng hợp chi phí `Folio`, Thanh toán & Xuất hóa đơn (`UC-06`)

- **Luồng thông điệp chính:** `Lễ tân` chọn `Stay` cần Check-out $\rightarrow$ `opt` ghi bổ sung Minibar/bồi thường hoặc phụ thu trả muộn (`BR-07`) $\rightarrow$ gọi `Folio.recalculateTotal()` $\rightarrow$ thực hiện `Payment.processPayment()` (đa hình `CardPayment` / `BankTransferPayment` / `CashPayment`) và `Folio.settle(payment)` $\rightarrow$ `Invoice.generateFromFolio(folio)` & `exportPdf()` $\rightarrow$ `Stay.completeCheckOut()`, `Booking` sang `DA_TRA_PHONG`, `Room.changeStatus(TRONG_BAN)`.
- **Xử lý ngoại lệ (`alt`):** `balanceDue <= 0` (bỏ qua thu tiền hoặc hoàn tiền thừa); thanh toán qua `Cổng thanh toán` thất bại (giữ nguyên `Folio` mở, chặn chuyển `Room` sang `Trống bẩn` theo `BR-12`).

![Sơ đồ Tuần tự SD-03 — Trả phòng, Tổng hợp chi phí Folio, Thanh toán và Xuất hóa đơn](../uml/ch4_seq_checkout.png)

### 4.4.4. `SD-04` — Đổi phòng trong thời gian lưu trú (`UC-04`)

- **Luồng thông điệp chính:** `Lễ tân` chọn `Stay` hiện tại và xác định `remainingRange` $\rightarrow$ truy vấn các `Room` thỏa `Room.isAvailable(remainingRange)` $\rightarrow$ `opt` tính chênh lệch giá nếu đổi khác `RoomType` và thêm `FolioCharge` vào `Folio` $\rightarrow$ trong Transaction nguyên tử: `Stay.changeRoom(newRoom, reason)`, cập nhật `newRoom` sang `CO_KHACH`, `oldRoom` sang `TRONG_BAN` (hoặc `BAO_TRI`).
- **Xử lý ngoại lệ (`alt`):** Không còn phòng trống phù hợp; khách từ chối mức chênh lệch nâng hạng; xung đột gán trùng phòng đồng thời (CSDL từ chối, yêu cầu chọn phòng khác).

![Sơ đồ Tuần tự SD-04 — Đổi phòng trong thời gian lưu trú](../uml/ch4_seq_change_room.png)

### 4.4.5. `SD-05` — Ghi dịch vụ phát sinh vào `Folio` (`UC-05`)

- **Luồng thông điệp chính:** `Lễ tân` hoặc `Nhân viên buồng phòng` chọn `Room` đang `CO_KHACH` $\rightarrow$ hệ thống lấy `Stay` và `Folio` đang mở $\rightarrow$ gọi `Service.getCurrentPrice()` hiển thị bảng xem trước $\rightarrow$ xác nhận gọi `Folio.addCharge(service, qty)` tạo `FolioCharge` (quan hệ Composition) và `Folio.recalculateTotal()` cập nhật `balanceDue`.
- **Xử lý ngoại lệ (`alt`):** Phòng không ở trạng thái `CO_KHACH` hoặc `Folio` đã đóng (`SETTLED`); số lượng nhập `quantity <= 0`.

![Sơ đồ Tuần tự SD-05 — Ghi dịch vụ phát sinh vào Folio](../uml/ch4_seq_add_service.png)

### 4.4.6. `SD-06` — Hủy đặt phòng & Xử lý quá hạn giữ phòng (`No-show`) (`UC-02`)

- **Luồng thông điệp chính:** Gồm hai nhánh chính: (1) `Khách`/`Lễ tân` yêu cầu hủy `Booking` $\rightarrow$ hệ thống gọi `Booking.cancel(cancelDate)` tính bậc phí hủy theo `BR-04` $\rightarrow$ cập nhật `DA_HUY`, hoàn tiền qua `Cổng thanh toán` (nếu số tiền hoàn $> 0$) và gọi `IOtaChannelGateway.syncAvailability()`; (2) Bộ định thời hệ thống (Scheduler) sau `18:00` ngày Check-in quét các `Booking` `DA_XAC_NHAN` chưa nhận phòng $\rightarrow$ gọi `Booking.markNoShow()` chuyển sang `KHONG_DEN` (`BR-05`) và giải phóng quỹ phòng.
- **Xử lý ngoại lệ (`alt`):** Đơn đã nhận phòng/đã hủy không thể hủy lại; lỗi cổng thanh toán khi hoàn tiền (vẫn hủy đơn để giải phóng phòng, chuyển giao dịch hoàn tiền sang trạng thái chờ `Kế toán` xử lý thủ công).

![Sơ đồ Tuần tự SD-06 — Hủy đặt phòng và Xử lý quá hạn giữ phòng No-show](../uml/ch4_seq_cancel_noshow.png)

---

# CHƯƠNG 5. PHÂN TÍCH

---

## 5.1. Sơ đồ Lớp Mức Phân tích (Analysis Class Diagram)

Sơ đồ Lớp Mức Phân tích mô hình hóa cấu trúc tĩnh của miền nghiệp vụ **Đặt phòng và Quản lý Khách sạn**, phản ánh đầy đủ các thực thể cốt lõi, đối tượng giá trị (`Value Object`), thuộc tính, phương thức nghiệp vụ, bội số liên kết (`Multiplicity`) và quan hệ kế thừa/cấu thành.

![Sơ đồ Lớp Mức Phân tích (Analysis Class Diagram)](../uml/ch5_class_analysis.png)

### 5.1.1. Tổng quan 17 lớp miền nghiệp vụ và 2 kiểu liệt kê trạng thái

Mô hình phân tích gồm **17 lớp miền** (trong đó có **14 lớp thực thể / đối tượng giá trị cốt lõi** và **3 lớp con** kế thừa từ lớp trừu tượng `Payment`) cùng **2 kiểu liệt kê (`Enumeration`)**:

1. **Nhóm Định giá, Khuyến mãi & Thời gian (4 lớp):**
   - `DateRange` *(Value Object)*: Biểu diễn khoảng ngày nửa mở $[a, b)$ theo mẫu **Range** của Martin Fowler (`includes()`, `overlaps()`, `getNights()`).
   - `Season`: Quản lý mùa giá (Cao điểm, Bình thường, Thấp điểm) gắn với `DateRange` (`period`).
   - `RatePlan`: Chính sách giá theo loại gói (Giá tiêu chuẩn, Không hoàn hủy), hệ số cuối tuần (`weekendMultiplier`) và tỷ lệ đặt cọc (`depositPercent`).
   - `PromotionCode`: Mã khuyến mãi áp dụng có điều kiện (`<<extend>>` tại `UC-01`), kiểm tra thời hạn `validPeriod`, số lượt dùng và giá trị tối thiểu.
2. **Nhóm Quỹ phòng & Đặt giữ chỗ / Lưu trú (5 lớp):**
   - `RoomType`: Hạng phòng (`Standard`, `Superior`, `Deluxe`, `Family Suite`), nắm tổng quỹ phòng hoạt động (`totalActiveRooms`), giá cơ bản (`basePrice`) và tính phòng trống (`getAvailableCount()`).
   - `Room`: Phòng vật lý cụ thể (`roomNumber`, `floor`), mang trạng thái buồng thực tế (`RoomStatus`) và kiểm tra sẵn sàng gán lưu trú (`isAvailable()`).
   - `Booking`: Đơn đặt phòng giữ chỗ theo `RoomType`, `roomQuantity` và `DateRange` (`period`), mang trạng thái `BookingStatus` và thời hạn giữ chỗ `holdExpiresAt` (15 phút).
   - `Stay`: Lượt lưu trú thực tế tại một `Room` cụ thể từ Check-in đến Check-out, lưu `actualPeriod`, `checkInTime`, `checkOutTime` và trạng thái thông báo lưu trú (`residenceDeclared`).
   - `Guest`: Hồ sơ khách đặt phòng và từng khách thực tế lưu trú tại phòng (CCCD/Hộ chiếu, quốc tịch) phục vụ khai báo lưu trú theo Luật Cư trú.
3. **Nhóm Tài chính, Dịch vụ & Thanh toán (8 lớp):**
   - `Folio`: Hồ sơ công nợ của một lượt lưu trú `Stay`, tổng hợp tiền phòng, dịch vụ, tiền cọc đã khấu trừ, giảm giá và số dư `balanceDue`.
   - `FolioCharge`: Từng dòng khoản mục phí phát sinh trong `Folio` (quan hệ **Composition** `Folio 1 *-- 0..* FolioCharge`), đóng băng đơn giá `unitPrice` tại thời điểm ghi nhận.
   - `Service`: Danh mục dịch vụ phụ trợ (Minibar, Giặt là, Nhà hàng, Spa/Khác).
   - `Invoice`: Hóa đơn chính thức xuất từ `Folio` sau khi tất toán (`balanceDue == 0`).
   - `Payment` *(Abstract)* và **3 lớp con tổng quát hóa**: `CardPayment` (Thanh toán thẻ), `BankTransferPayment` (Chuyển khoản / VietQR), `CashPayment` (Tiền mặt tại quầy).
4. **Hai kiểu liệt kê trạng thái (`Enumerations`):**
   - `RoomStatus`: `TRONG_SACH`, `CO_KHACH`, `TRONG_BAN`, `DANG_DON`, `BAO_TRI`.
   - `BookingStatus`: `TAM_GIU`, `DA_XAC_NHAN`, `DA_NHAN_PHONG`, `DA_TRA_PHONG`, `DA_HUY`, `KHONG_DEN`.

### 5.1.2. Nguyên tắc phân tách `RoomType` vs `Room` và `Booking` vs `Stay`

Theo chuẩn nghiệp vụ khách sạn (`RULE.md` §2.3), mô hình phân tích tách bạch hai cặp khái niệm thường bị gộp nhầm:

| Cặp khái niệm | Bản chất & Phạm vi trách nhiệm | Liên kết trong mô hình |
| :--- | :--- | :--- |
| **`RoomType` vs `Room`** | **`RoomType`** đại diện cho *loại/hạng phòng* dùng để niêm yết giá, tính công suất và giữ quỹ đặt phòng theo số lượng.<br>**`Room`** đại diện cho *từng phòng vật lý cụ thể* (VD: `P.301`, `P.302`) có tầng, số phòng và vòng đời dọn buồng/bảo trì độc lập. | `RoomType "1" -- "1..*" Room` *(gồm)* |
| **`Booking` vs `Stay`** | **`Booking`** là *cam kết giữ chỗ theo `RoomType`* trong khoảng `DateRange` trước khi khách đến (chưa khóa cứng số phòng vật lý, ngoại trừ khi khách check-in).<br>**`Stay`** là *lượt lưu trú thực tế* được tạo khi khách Check-in (`UC-03`), gắn với đúng một `Room` vật lý, danh sách `Guest` lưu trú và một `Folio` công nợ. Một `Booking` đặt nhiều phòng (`Khách đoàn`) có thể hiện thực thành nhiều `Stay`. | `Booking "1" -- "0..*" Stay` *(hiện thực thành)* |

---

## 5.2. Mô tả chi tiết các Lớp, Ràng buộc Nghiệp vụ & Thảo luận Thiết kế GRASP

Phần này chuẩn hóa đặc tả chi tiết toàn bộ **17 lớp miền nghiệp vụ** (gồm **14 lớp thực thể / giá trị cốt lõi** và **3 lớp con kế thừa từ `Payment`**) dựa trên Sơ đồ Lớp Mức Phân tích (`uml/ch5_class_analysis.puml`) và Từ điển Miền chuẩn (`INSTRUCTION.md` §2), làm rõ cơ sở lựa chọn quan hệ **Composition**, các ràng buộc toàn vẹn nghiệp vụ và bài phân tích phân công trách nhiệm `isAvailable(range: DateRange)` theo nguyên lý **GRASP** (Craig Larman).

---

### 5.2.1. Bảng mô tả chi tiết 17 lớp miền nghiệp vụ

> *Quy ước ký hiệu phạm vi truy cập chuẩn UML 2.5.1:* `-` (`private` — đóng gói nội bộ trong lớp), `#` (`protected` — kế thừa cho các lớp con), `+` (`public` — giao diện phương thức công khai).

| STT & Tên lớp | Ý nghĩa nghiệp vụ & Bảng CSDL ánh xạ | Thuộc tính cốt lõi (Phạm vi & Kiểu dữ liệu) | Phương thức nghiệp vụ chính | Quan hệ & Bội số (Multiplicity) |
| :---: | :--- | :--- | :--- | :--- |
| **1. `DateRange`**<br>*(Value Object)* | Đối tượng giá trị theo mẫu **Martin Fowler Range** biểu diễn khoảng ngày nửa mở $[a, b)$ từ ngày nhận phòng $a$ đến trước ngày trả phòng $b$.<br>*CSDL:* Nhúng thành cặp cột `check_in_date`, `check_out_date` (hoặc `start_date`, `end_date`). | `- startDate: Date`<br>`- endDate: Date` | `+ includes(date: Date): Boolean`<br>`+ overlaps(other: DateRange): Boolean`<br>`+ getNights(): Integer` | - `Season "1" --> "1" DateRange` (`period`)<br>- `Booking "1" --> "1" DateRange` (`period`)<br>- `Stay "1" --> "1" DateRange` (`actualPeriod`)<br>*(Nhúng làm thuộc tính `validPeriod` của `PromotionCode`)* |
| **2. `Season`** | Định nghĩa khoảng thời gian áp dụng hệ số giá theo mùa (Cao điểm Lễ/Tết, Bình thường, Thấp điểm).<br>*CSDL:* `seasons` | `- seasonId: String`<br>`- name: String`<br>`- period: DateRange`<br>`- priceMultiplier: Double` | `+ appliesTo(date: Date): Boolean` | - `Season "1" --> "1" DateRange` (`period`) |
| **3. `RatePlan`** | Chính sách giá và điều kiện đặt phòng (Giá tiêu chuẩn, Giá không hoàn hủy, hệ số phụ trội đêm cuối tuần Thứ Sáu – Thứ Bảy, tỷ lệ đặt cọc).<br>*CSDL:* `rate_plans` | `- ratePlanId: String`<br>`- name: String`<br>`- weekendMultiplier: Double`<br>`- isRefundable: Boolean`<br>`- depositPercent: Double` | `+ getNightlyRate(date: Date, basePrice: Money): Money`<br>`+ isRefundable(): Boolean` | - `Booking "0..*" --> "1" RatePlan` (`áp dụng`) |
| **4. `PromotionCode`** | Mã khuyến mãi áp dụng có điều kiện cho đơn đặt phòng (`<<extend>>` tại `UC-01`), kiểm soát thời hạn, hạn mức lượt dùng và giá trị đơn tối thiểu.<br>*CSDL:* `promotions` | `- promoId: String`<br>`- code: String`<br>`- discountType: String`<br>`- discountValue: Double`<br>`- validPeriod: DateRange`<br>`- maxUsage: Integer`<br>`- usedCount: Integer`<br>`- minBookingAmount: Money` | `+ isValid(range: DateRange, amount: Money): Boolean`<br>`+ calculateDiscount(amount: Money): Money` | - `Booking "0..*" --> "0..1" PromotionCode` (`dùng mã`) |
| **5. `RoomType`** | Loại phòng / hạng phòng (VD: `Standard`, `Superior`, `Deluxe`, `Family Suite`) mà khách chọn khi tìm kiếm và đặt giữ chỗ; nắm tổng quỹ phòng hoạt động.<br>*CSDL:* `room_types` | `- roomTypeId: String`<br>`- code: String`<br>`- name: String`<br>`- maxOccupancy: Integer`<br>`- area: Double`<br>`- basePrice: Money`<br>`- amenities: String`<br>`- totalActiveRooms: Integer` | `+ getAvailableCount(range: DateRange): Integer`<br>`+ calculatePrice(range: DateRange, ratePlan: RatePlan): Money` | - `RoomType "1" -- "0..*" Booking` (`giữ chỗ theo`)<br>- `RoomType "1" -- "1..*" Room` (`gồm`) |
| **6. `Room`** | Phòng vật lý cụ thể có số phòng và tầng xác định (VD: `P.301`, `P.302`), mang trạng thái buồng thực tế và chỉ được gán khi Check-in hoặc Đổi phòng.<br>*CSDL:* `rooms` | `- roomId: String`<br>`- roomNumber: String`<br>`- floor: Integer`<br>`- status: RoomStatus` | `+ isAvailable(range: DateRange): Boolean`<br>`+ changeStatus(newStatus: RoomStatus): void` | - `RoomType "1" -- "1..*" Room` (`gồm`)<br>- `Stay "0..*" -- "1" Room` (`gán phòng`) |
| **7. `Booking`** | Đơn đặt phòng giữ chỗ theo `RoomType`, số lượng phòng và `DateRange`; kiểm soát tiền đặt cọc, thời hạn giữ chỗ `Tạm giữ` (15 phút) và vòng đời đặt phòng.<br>*CSDL:* `bookings` | `- bookingId: String`<br>`- bookingCode: String`<br>`- period: DateRange`<br>`- roomQuantity: Integer`<br>`- depositAmount: Money`<br>`- status: BookingStatus`<br>`- holdExpiresAt: DateTime` | `+ confirmDeposit(): void`<br>`+ cancel(cancelDate: Date): Money`<br>`+ markNoShow(): void`<br>`+ checkIn(): Stay` | - `Booking "1" --> "1" DateRange` (`period`)<br>- `Booking "0..*" --> "1" RatePlan` (`áp dụng`)<br>- `Booking "0..*" --> "0..1" PromotionCode` (`dùng mã`)<br>- `RoomType "1" -- "0..*" Booking` (`giữ chỗ theo`)<br>- `Booking "1" -- "0..*" Stay` (`hiện thực thành`) |
| **8. `Stay`** | Lượt lưu trú thực tế tại một `Room` vật lý cụ thể từ lúc Check-in đến Check-out; theo dõi thời điểm nhận/trả thực tế, đổi phòng và trạng thái khai báo lưu trú Công an.<br>*CSDL:* `stays` | `- stayId: String`<br>`- actualPeriod: DateRange`<br>`- checkInTime: DateTime`<br>`- checkOutTime: DateTime`<br>`- residenceDeclared: Boolean` | `+ assignRoom(room: Room): void`<br>`+ changeRoom(newRoom: Room, reason: String): void`<br>`+ isActiveStay(): Boolean`<br>`+ completeCheckOut(): Folio` | - `Stay "1" --> "1" DateRange` (`actualPeriod`)<br>- `Booking "1" -- "0..*" Stay` (`hiện thực thành`)<br>- `Stay "0..*" -- "1" Room` (`gán phòng`)<br>- `Stay "1..*" -- "1..*" Guest` (`khách lưu trú`)<br>- `Stay "1" -- "1" Folio` (`có hồ sơ`) |
| **9. `Guest`** | Thông tin khách hàng và từng khách thực tế lưu trú tại phòng (CCCD/Hộ chiếu, quốc tịch) phục vụ xác thực và gửi thông báo lưu trú theo Luật Cư trú.<br>*CSDL:* `guests` | `- guestId: String`<br>`- fullName: String`<br>`- phone: String`<br>`- email: String`<br>`- idType: String`<br>`- idNumber: String`<br>`- nationality: String`<br>`- guestType: String` | `+ validateIdentityForPolice(): Boolean` | - `Stay "1..*" -- "1..*" Guest` (`khách lưu trú`) |
| **10. `Folio`** | Hồ sơ thanh toán / tài khoản công nợ của một lượt lưu trú `Stay`, tổng hợp tiền phòng, dịch vụ phát sinh, khấu trừ tiền cọc, giảm giá và số dư còn phải thu.<br>*CSDL:* `folios` | `- folioId: String`<br>`- totalRoomCharge: Money`<br>`- totalServiceCharge: Money`<br>`- depositDeducted: Money`<br>`- discountAmount: Money`<br>`- balanceDue: Money`<br>`- status: String` | `+ addCharge(service: Service, qty: Integer): FolioCharge`<br>`+ deductDeposit(amount: Money): void`<br>`+ recalculateTotal(): Money`<br>`+ settle(payment: Payment): void` | - `Stay "1" -- "1" Folio` (`có hồ sơ`)<br>- `Folio "1" *-- "0..*" FolioCharge` (`gồm khoản phí` — **Composition**)<br>- `Folio "1" -- "0..1" Invoice` (`xuất`)<br>- `Folio "1" -- "0..*" Payment` (`thanh toán qua`) |
| **11. `FolioCharge`** | Từng dòng chi phí chi tiết phát sinh trong `Folio` (tiền phòng, Minibar, giặt là, nhà hàng, phụ thu nhận sớm/trả muộn); lưu đơn giá đóng băng tại thời điểm ghi nhận.<br>*CSDL:* `folio_charges` | `- chargeId: String`<br>`- description: String`<br>`- quantity: Integer`<br>`- unitPrice: Money`<br>`- subTotal: Money`<br>`- chargedAt: DateTime` | `+ getSubTotal(): Money` | - `Folio "1" *-- "0..*" FolioCharge` (`gồm khoản phí` — **Composition**)<br>- `FolioCharge "0..*" --> "1" Service` (`tham chiếu`) |
| **12. `Service`** | Danh mục dịch vụ phụ trợ do khách sạn cung cấp (Minibar, Giặt là, Nhà hàng, Spa/Khác) kèm mã chuẩn, đơn vị tính và đơn giá hiện hành.<br>*CSDL:* `services` | `- serviceId: String`<br>`- serviceCode: String`<br>`- name: String`<br>`- category: String`<br>`- unitPrice: Money`<br>`- unit: String` | `+ getCurrentPrice(): Money` | - `FolioCharge "0..*" --> "1" Service` (`tham chiếu`) |
| **13. `Payment`**<br>*(Abstract)* | Lớp trừu tượng đại diện cho giao dịch thanh toán (tiền cọc hoặc tất toán `Folio`), định nghĩa giao diện đa hình `processPayment()` cho 3 hình thức thanh toán cụ thể.<br>*CSDL:* `payments` | `# paymentId: String`<br>`# amount: Money`<br>`# paidAt: DateTime`<br>`# paymentType: String`<br>`# status: String`<br>`# transactionRef: String` | `+ {abstract} processPayment(): Boolean` | - `Folio "1" -- "0..*" Payment` (`thanh toán qua`)<br>- **Tổng quát hóa** từ `CardPayment`, `BankTransferPayment`, `CashPayment` |
| **14. `Invoice`** | Chứng từ hóa đơn chính thức được tạo từ `Folio` sau khi hoàn tất tất toán công nợ lúc trả phòng (`balanceDue == 0`), hỗ trợ xuất PDF.<br>*CSDL:* `invoices` | `- invoiceId: String`<br>`- invoiceNumber: String`<br>`- issuedAt: DateTime`<br>`- totalAmount: Money`<br>`- taxAmount: Money`<br>`- grandTotal: Money` | `+ generateFromFolio(folio: Folio): Invoice`<br>`+ exportPdf(): File` | - `Folio "1" -- "0..1" Invoice` (`xuất`) |
| **15. `CardPayment`**<br>*(Con của `Payment`)* | Giao dịch thanh toán bằng thẻ tín dụng / ghi nợ nội địa hoặc quốc tế thông qua `Cổng thanh toán`.<br>*CSDL:* Lưu trong `payments` (phân loại `paymentType = CARD`). | `- cardBrand: String`<br>`- maskedCardNumber: String`<br>`- authCode: String` | `+ processPayment(): Boolean` *(gửi yêu cầu xác thực và trừ tiền qua cổng thẻ)* | - `CardPayment --|> Payment` *(Kế thừa / Tổng quát hóa)* |
| **16. `BankTransferPayment`**<br>*(Con của `Payment`)* | Giao dịch thanh toán chuyển khoản ngân hàng / quét mã VietQR có mã đối chiếu tự động.<br>*CSDL:* Lưu trong `payments` (phân loại `paymentType = BANK_TRANSFER`). | `- bankCode: String`<br>`- accountNumber: String`<br>`- qrReference: String` | `+ processPayment(): Boolean` *(tạo mã QR và xác thực giao dịch qua cổng ngân hàng)* | - `BankTransferPayment --|> Payment` *(Kế thừa / Tổng quát hóa)* |
| **17. `CashPayment`**<br>*(Con của `Payment`)* | Giao dịch thanh toán trực tiếp bằng tiền mặt tại quầy lễ tân, theo dõi số tiền khách đưa, tiền thối lại và thu ngân thực hiện.<br>*CSDL:* Lưu trong `payments` (phân loại `paymentType = CASH`). | `- receivedAmount: Money`<br>`- changeAmount: Money`<br>`- cashierName: String` | `+ processPayment(): Boolean` *(kiểm tra `receivedAmount >= amount`, tính `changeAmount` và xác nhận thu quỹ)* | - `CashPayment --|> Payment` *(Kế thừa / Tổng quát hóa)* |

#### Kiểu liệt kê trạng thái chuẩn (Enumerations) tham chiếu bởi `Room` và `Booking`

| Tên Enum | Các giá trị hợp lệ (Chuẩn `uml/ch5_class_analysis.puml`) | Lớp sử dụng & Ý nghĩa |
| :--- | :--- | :--- |
| **`RoomStatus`** | `TRONG_SACH`, `CO_KHACH`, `TRONG_BAN`, `DANG_DON`, `BAO_TRI` | Dùng cho `Room.status`; tách biệt hoàn toàn vòng đời buồng phòng vật lý khỏi đơn đặt phòng (`SMD-01`). |
| **`BookingStatus`** | `TAM_GIU`, `DA_XAC_NHAN`, `DA_NHAN_PHONG`, `DA_TRA_PHONG`, `DA_HUY`, `KHONG_DEN` | Dùng cho `Booking.status`; quản lý toàn bộ vòng đời đặt giữ chỗ và xử lý quá hạn (`SMD-02`). |

---

### 5.2.2. Giải thích lựa chọn Composition (`Folio 1 *-- 0..* FolioCharge`) và Các Ràng buộc Nghiệp vụ Trọng tâm

#### a) Vì sao chọn quan hệ Composition cho `Folio 1 *-- 0..* FolioCharge`?

Trong Sơ đồ Lớp Mức Phân tích (`uml/ch5_class_analysis.puml`), liên kết giữa `Folio` và `FolioCharge` được mô hình hóa bằng **quan hệ Composition (hình thoi đặc: `Folio "1" *-- "0..*" FolioCharge`)** thay vì Association hay Aggregation thông thường vì **3 lý do kiến trúc và nghiệp vụ cốt lõi**:

1. **Phụ thuộc vòng đời tuyệt đối (Whole–Part Lifecycle Dependency):** Một khoản mục phí `FolioCharge` (dòng tiền phòng, nước suối Minibar, giặt là, phụ thu nhận sớm/trả muộn) chỉ có ý nghĩa kế toán và tồn tại trong ngữ cảnh của một hồ sơ công nợ `Folio` duy nhất. Khi `Folio` được tạo ra cho `Stay`, tập `FolioCharge` mới phát sinh dần theo quá trình lưu trú; nếu `Folio` bị hủy/xóa do giao dịch lỗi trước khi lưu, mọi `FolioCharge` thuộc về nó bắt buộc bị hủy theo (`ON DELETE CASCADE` trong CSDL), không thể tồn tại độc lập làm dữ liệu mồ côi.
2. **Sở hữu duy nhất không chia sẻ (Non-Shared Exclusive Ownership):** Một đối tượng `FolioCharge` cụ thể chỉ thuộc quyền sở hữu của đúng **1** `Folio` (`bội số 1` tại đầu hình thoi đặc). Hai lượt lưu trú hay hai hồ sơ `Folio` khác nhau không bao giờ dùng chung một thực thể `FolioCharge`. Điều này cũng khẳng định `Folio` là **GRASP Creator** trực tiếp của `FolioCharge` thông qua `Folio.addCharge(service, qty)`.
3. **Phân biệt dứt khoát với các quan hệ xung quanh trong mô hình:**
   - **Khác với `FolioCharge "0..*" --> "1" Service` (Association một chiều):** Danh mục `Service` (ví dụ `MB-01` Nước suối 20.000 VNĐ) tồn tại độc lập trong hệ thống; việc đóng hay xóa một `Folio` không xóa dịch vụ khỏi danh mục. Khi `FolioCharge` được tạo, nó **sao chép giá trị `unitPrice`** tại thời điểm phát sinh (`chargedAt`), bảo đảm lịch sử hóa đơn không bị biến đổi khi bảng giá `Service` cập nhật về sau.
   - **Khác với `RoomType "1" -- "1..*" Room` (Association thông thường):** Trong vận hành khách sạn thực tế, một phòng vật lý `Room` (như `P.301`) vẫn có thể được cải tạo và điều chuyển sang `RoomType` khác mà không bị hủy bỏ thực thể phòng vật lý, do đó dùng Association thay vì Composition.

#### b) Bốn ràng buộc toàn vẹn nghiệp vụ trọng tâm (Domain Invariants)

1. **Ràng buộc khoảng ngày lưu trú (`checkIn < checkOut` / `startDate < endDate`):**
   - Mọi thực thể `DateRange` gắn với `Booking.period`, `Stay.actualPeriod`, `Season.period` và `PromotionCode.validPeriod` phải thỏa mãn bất biến:
     $$\text{startDate} < \text{endDate} \implies \text{getNights()} = \text{endDate} - \text{startDate} \ge 1$$
   - Theo `BR-01`, khoảng lưu trú được biểu diễn bằng **khoảng nửa mở $[a, b)$**. Hai khoảng $[a_1, b_1)$ và $[a_2, b_2)$ chồng lấn nhau khi và chỉ khi:
     $$\text{overlaps} \iff (a_1 < b_2) \land (a_2 < b_1)$$

2. **Ràng buộc giới hạn quỹ phòng giữ chỗ theo loại phòng ($\sum \text{roomQuantity} \le \text{totalActiveRooms}$):**
   - Tại mọi ngày $d$ và với mọi hạng phòng $rt \in \text{RoomType}$, tổng số phòng đang bị chiếm giữ bởi các `Booking` có hiệu lực giữ quỹ (`status` $\in$ `{TAM_GIU, DA_XAC_NHAN, DA_NHAN_PHONG}`) bao gồm ngày $d$ **không bao giờ được vượt quá** tổng số phòng hoạt động `rt.totalActiveRooms`:
     $$\forall d, \forall rt \in \text{RoomType}: \sum_{\substack{b \in \text{Booking}(rt) \\ b.\text{status} \in \{\text{TAM\_GIU}, \text{DA\_XAC\_NHAN}, \text{DA\_NHAN\_PHONG}\} \\ b.\text{period}.\text{includes}(d)}} b.\text{roomQuantity} \le rt.\text{totalActiveRooms}$$
   - Ràng buộc này là bất biến nền tảng cho yêu cầu `NFR-01` (**Zero Double-Booking**), được bảo vệ ở tầng ứng dụng/CSDL bằng khóa dòng `SELECT ... FOR UPDATE` trên `room_types` và thời hạn tự hủy đơn `TAM_GIU` sau 15 phút (`BR-03`).

3. **Ràng buộc tất toán `Folio` khi Check-out (`balanceDue == 0` theo `BR-12`):**
   - Số dư công nợ của `Folio` luôn tuân thủ công thức cân bằng kế toán:
     $$\text{balanceDue} = (\text{totalRoomCharge} + \text{totalServiceCharge}) - \text{depositDeducted} - \text{discountAmount} - \sum_{\substack{p \in \text{Payments}(Folio) \\ p.\text{status} = \text{SUCCESS}}} p.\text{amount}$$
   - Theo quy tắc `BR-12`, `Stay.completeCheckOut()` và `Invoice.generateFromFolio(folio)` chỉ được phép thực thi khi `Folio.settle(payment)` đưa **`balanceDue == 0`** (và `Folio.status = SETTLED`). Nếu giao dịch thanh toán thất bại (`balanceDue > 0`), hệ thống từ chối đóng `Stay` và giữ nguyên trạng thái phòng `CO_KHACH` để tránh thất thoát doanh thu.

4. **Ràng buộc gán `Room` duy nhất cho mỗi `Stay` và không chồng lấn phòng vật lý (`BR-02`, `BR-11`):**
   - Tại một thời điểm hoạt động (`isActiveStay() == true`, tức `checkOutTime == null`), mỗi `Stay` chỉ gắn với **tối đa 01 `Room` vật lý cụ thể**. Khi thực hiện Đổi phòng (`Stay.changeRoom(newRoom, reason)` ở `UC-04`), phòng cũ lập tức bị giải phóng sang `TRONG_BAN` (hoặc `BAO_TRI`) trước hoặc trong cùng Transaction nguyên tử gắn `newRoom` (`CO_KHACH`), bảo đảm một lượt `Stay` không đồng thời chiếm giữ hai phòng.
   - Mọi `Room` được gán cho `Stay` phải đang ở trạng thái `TRONG_SACH` (`BR-11`) và không tồn tại bất kỳ hai `Stay` nào trên cùng một `Room` có `actualPeriod` chồng lấn nhau (`s1.actualPeriod.overlaps(s2.actualPeriod) == false`).

> [!IMPORTANT]
> **Hộp giải thích phản biện — Câu hỏi 1 (`INSTRUCTION.md` §5):** *Vì sao khi Đặt phòng (`Booking`) chỉ gắn với Loại phòng (`RoomType`) mà chưa gán cứng Phòng cụ thể (`Room`), đến khi Nhận phòng (`Stay`) mới gán `Room`?*
> - **Lý do nghiệp vụ và tối ưu vận hành:** Gắn `Booking` với `RoomType` (theo tổng số lượng phòng `roomQuantity`) giúp khách sạn tối ưu hóa việc xếp phòng và **tránh phân mảnh lịch phòng trống** (ví dụ: nếu giữ cứng `P.301` cho khách A từ ngày 10–12 và `P.302` cho khách B từ ngày 12–15, thì một khách C đặt 1 đêm xuyên qua ngày 11–13 có thể bị từ chối oan dù khách sạn vẫn còn 1 phòng `Deluxe` mỗi đêm).
> - **Linh hoạt xử lý sự cố:** Khi một phòng vật lý đột xuất bị hỏng thiết bị phải chuyển sang `BAO_TRI` hoặc khách đang ở phòng đó xin gia hạn / trả phòng muộn, lễ tân hoàn toàn chủ động gán một phòng `TRONG_SACH` khác cùng hạng `RoomType` cho khách mới lúc Check-in (`Stay`) mà không làm hỏng hợp đồng `Booking` đã xác nhận, miễn là tổng quỹ phòng khả dụng của `RoomType` đó vẫn đủ.

> [!IMPORTANT]
> **Hộp giải thích phản biện — Câu hỏi 2 (`INSTRUCTION.md` §5):** *Vì sao kiểm tra khoảng ngày lưu trú dùng khoảng nửa mở $[a, b)$ thay vì đoạn đóng $[a, b]$?*
> - **Khớp 100% thực tế bàn giao phòng trong ngày:** Trong nghiệp vụ khách sạn (`BR-06`, `BR-07`), ngày trả phòng $b$ của khách trước (giờ Check-out chuẩn trước **12:00** trưa) có thể trùng với ngày nhận phòng $a$ của khách sau (giờ Check-in chuẩn từ **14:00** chiều, khoảng thời gian 12:00–14:00 dành cho buồng phòng dọn từ `TRONG_BAN` $\rightarrow$ `DANG_DON` $\rightarrow$ `TRONG_SACH`).
> - **Kiểm chứng toán học:** Dùng khoảng nửa mở $[a, b)$ giúp hai lượt lưu trú kế tiếp nhau $[10/12, 12/12)$ và $[12/12, 15/12)$ kiểm tra công thức chồng lấn $(a_1 < b_2) \land (a_2 < b_1)$ cho kết quả: $10/12 < 15/12$ *(Đúng)* **VÀ** $12/12 < 12/12$ *(Sai)* $\Rightarrow$ **không bị báo trùng lịch**. Nếu dùng đoạn đóng $[a, b]$, hai đơn trên sẽ giao nhau tại ngày `12/12`, gây báo trùng sai, làm mất 1 đêm doanh thu mỗi lần luân chuyển khách và khiến phép tính số đêm bị lệch (`endDate - startDate + 1` thay vì `endDate - startDate`).

---

### 5.2.3. Bài thảo luận chuyên sâu: Lớp nào chịu trách nhiệm `isAvailable(range: DateRange)` theo GRASP và vì sao?

Trong thiết kế hướng đối tượng, việc xác định đúng lớp nắm giữ trách nhiệm kiểm tra phòng trống `isAvailable(range: DateRange)` là quyết định kiến trúc quan trọng bậc nhất của Chương 5. Nhóm đánh giá bài toán dựa trên **4 nguyên lý cốt lõi trong bộ mẫu GRASP** (Craig Larman, *Applying UML and Patterns*):
- **Information Expert (Chuyên gia thông tin):** Gán trách nhiệm cho lớp đang sở hữu dữ liệu và liên kết trực tiếp cần thiết để thực thi nghiệp vụ.
- **Creator (Người khởi tạo):** Lớp chứa, tổng hợp hoặc nắm giữ dữ liệu khởi tạo sẽ chịu trách nhiệm tạo đối tượng liên quan.
- **Low Coupling (Liên kết thấp):** Giảm thiểu sự phụ thuộc chéo giữa các lớp để hệ thống dễ bảo trì và thay đổi độc lập.
- **High Cohesion (Tính cố kết cao):** Giữ cho mỗi lớp tập trung vào đúng nhóm trách nhiệm gắn với bản chất miền nghiệp vụ của nó, tránh phình to thành lớp đa năng (*God Class*).

#### a) Phân tích và so sánh 3 phương án thiết kế (`Room` vs `RoomType` vs `BookingController / AvailabilityService`)

| Tiêu chí GRASP | Phương án 1: Giao hoàn toàn cho `Room` (`Room.isAvailable(range)`) | Phương án 2: Giao hoàn toàn cho `RoomType` (`RoomType.getAvailableCount(range)`) | Phương án 3: Giao toàn bộ logic cho `BookingController / AvailabilityService` |
| :--- | :--- | :--- | :--- |
| **Information Expert** | **Đạt ở mức phòng vật lý, thiếu ở mức đặt chỗ:** `Room` biết trực tiếp `status` (`TRONG_SACH`, `BAO_TRI`...) và tập `Stay` gắn với nó. Tuy nhiên, `Room` **không hề biết** các `Booking` giữ chỗ theo `RoomType` (vì `Booking` chưa gán phòng cụ thể theo `BR-02`), nên `Room` không thể trả lời được còn bao nhiêu suất đặt phòng trong tương lai. | **Đạt ở mức đặt chỗ, thiếu ở mức vật lý tức thời:** `RoomType` nắm `totalActiveRooms` và danh sách `Booking` thuộc hạng phòng đó để đối chiếu `booking.period.overlaps(range)`. Nhưng ở bước Check-in/Đổi phòng, `RoomType` chỉ biết *số lượng đếm* chứ không tự biết phòng `P.301` hay `P.302` đang `TRONG_SACH` hay `TRONG_BAN` vào thời điểm hiện tại. | **Vi phạm nếu thay thế lớp miền:** `BookingController` là lớp điều khiển luồng Use Case chứ không nắm dữ liệu miền (`totalActiveRooms`, `period`, `status`). Nếu tự viết toàn bộ công thức lọc bên trong Controller, lớp này phải truy cập dữ liệu thô của `RoomType`, `Booking`, `Room`, `Stay`. |
| **Creator** | Không liên quan trực tiếp đến việc tạo `Booking`; chỉ phù hợp khi `Stay` được tạo lúc Check-in để gắn phòng cụ thể. | `RoomType` cung cấp dữ liệu quỹ phòng và giá (`calculatePrice`) để hỗ trợ tạo `Booking`, nhưng bản thân `Booking` do luồng điều phối đặt phòng khởi tạo sau khi khóa giao dịch. | `BookingController` (cùng `DateRange` tạo từ đầu vào người dùng) khởi tạo `Booking`; riêng `AvailabilityService` đóng vai trò **Pure Fabrication** chuyên điều phối truy vấn & khóa giao dịch (`SELECT ... FOR UPDATE`), không nên ôm logic tính toán nội tại của `RoomType`/`Room`. |
| **Low Coupling** | **Kém nếu ép xử lý cả `Booking`:** Để tự biết phòng trống lúc đặt chỗ, `Room` phải móc ngược lên `RoomType` và quét toàn bộ `Booking` của cả hạng phòng $\rightarrow$ phụ thuộc chéo phức tạp. | **Tốt ở giai đoạn Đặt phòng:** `Booking` và UI tìm phòng chỉ cần nói chuyện với `RoomType` và `DateRange`, hoàn toàn không phụ thuộc vào trạng thái dọn buồng của từng `Room`. | **Kém với Controller; Tốt với Service điều phối mỏng:** Nếu nhét toàn bộ logic vào `BookingController`, Controller bị dính chặt với 4–5 thực thể và khó tái sử dụng ở `UC-02` (Sửa đặt phòng) hay `UC-04` (Đổi phòng). |
| **High Cohesion** | **Thấp nếu gánh thêm `Booking`:** Trách nhiệm của `Room` bị pha trộn giữa vòng đời buồng phòng vật lý và quản trị quỹ đặt chỗ theo hạng phòng. | **Cao nếu giới hạn ở quỹ hạng phòng:** `RoomType` tập trung đúng vào đặc tả hạng phòng, giá cả (`calculatePrice`) và đếm quỹ phòng trống (`getAvailableCount`). | **Rất thấp nếu làm thay Domain (`God Class`):** Biến mô hình hướng đối tượng thành kiến trúc hướng thủ tục (*Anemic Domain Model*), triệt tiêu vai trò nghiệp vụ của `RoomType` và `Room`. |

#### b) Kết luận: Chốt giải pháp 2 cấp độ theo đúng `RULE.md` §2.3 khoản 5

Từ kết quả đối chiếu 4 nguyên lý GRASP ở bảng trên, không thể gán đơn độc trách nhiệm kiểm tra phòng trống cho một lớp duy nhất. Nhóm **chốt giải pháp phân tách trách nhiệm theo 2 cấp độ**, khớp tuyệt đối với cấu trúc hai giai đoạn `Booking` $\rightarrow$ `Stay` của nghiệp vụ khách sạn:

1. **Cấp độ 1 — Giai đoạn Đặt phòng (`Booking` — `UC-01`, `UC-02`): Giao cho `RoomType.getAvailableCount(range: DateRange)` kết hợp với `AvailabilityService`:**
   - **Vì sao là Information Expert?** `RoomType` quản lý trực tiếp tổng quỹ phòng hoạt động (`totalActiveRooms`) và liên kết `1 — 0..*` tới tập hợp các đơn `Booking` thuộc hạng phòng đó. Khi kiểm tra tính khả dụng cho khoảng `range: DateRange`, `RoomType` đối chiếu tất cả `Booking` đang giữ quỹ phòng (`status` $\in$ `{TAM_GIU, DA_XAC_NHAN, DA_NHAN_PHONG}`) có `period.overlaps(range) == true` và tính số lượng phòng còn trống:
     $$\text{availableCount} = \text{totalActiveRooms} - \sum_{\substack{b \in \text{Bookings}(rt) \\ b.\text{status} \in \{\text{TAM\_GIU}, \text{DA\_XAC\_NHAN}, \text{DA\_NHAN\_PHONG}\} \\ b.\text{period}.\text{overlaps}(\text{range})}} b.\text{roomQuantity}$$
     Đơn đặt phòng hợp lệ khi và chỉ khi `availableCount >= roomQuantity`. *(Nếu có phòng vật lý bị đưa vào `BAO_TRI` trong khoảng `range`, số lượng phòng bảo trì cũng được trừ khỏi quỹ khả dụng).*
   - **Vai trò kết hợp của `AvailabilityService` (Pure Fabrication + Low Coupling):** Ở tầng điều phối ứng dụng/CSDL, `AvailabilityService` đóng vai trò **Pure Fabrication** chịu trách nhiệm mở giao dịch ACID, đặt khóa bi quan cấp độ dòng (`SELECT ... FOR UPDATE` trên `room_types`) để tuần tự hóa các yêu cầu đặt phòng đồng thời từ Website, OTA và Lễ tân (`NFR-01`), sau đó ủy quyền tính toán nghiệp vụ cho `RoomType.getAvailableCount(range)`. Cách kết hợp này giữ cho `RoomType` hoàn toàn thuần khiết về nghiệp vụ (**High Cohesion**) mà vẫn giải quyết triệt để tranh chấp đồng thời.
   - *(Khớp 100% với luồng thông điệp trong Sơ đồ Tuần tự `SD-01` (`uml/ch4_seq_booking_deposit.puml`)).*

2. **Cấp độ 2 — Giai đoạn Nhận phòng / Đổi phòng (`Stay` — `UC-03`, `UC-04`): Giao cho `Room.isAvailable(range: DateRange)`:**
   - **Vì sao là Information Expert?** Khi khách đến làm thủ tục Check-in (`UC-03`) hoặc yêu cầu Đổi phòng (`UC-04`), lễ tân phải chọn **một phòng vật lý cụ thể** (VD: `P.301`). Lúc này, chính đối tượng `Room` là chuyên gia thông tin duy nhất nắm giữ đồng thời trạng thái vật lý tức thời (`status: RoomStatus`) và lịch các lượt lưu trú `Stay` gắn trực tiếp với nó.
   - **Logic kiểm tra của `Room.isAvailable(range: DateRange)`:**
     - **Điều kiện 1 (Trạng thái buồng `BR-11`):** `this.status == RoomStatus.TRONG_SACH` (từ chối ngay các phòng đang `CO_KHACH`, `TRONG_BAN`, `DANG_DON` hoặc `BAO_TRI`).
     - **Điều kiện 2 (Không chồng lấn lịch `Stay` `BR-01`):** Không tồn tại lượt lưu trú `s` nào gắn với `Room` này (đang hoạt động hoặc đã lên lịch) thỏa `s.actualPeriod.overlaps(range) == true`.
     - Chỉ khi cả hai điều kiện cùng thỏa mãn, `Room.isAvailable(range)` mới trả về `true` để `Stay.assignRoom(room)` hoặc `Stay.changeRoom(newRoom, reason)` thực thi.
   - *(Khớp 100% với luồng thông điệp trong `SD-02` (`uml/ch4_seq_checkin.puml`) và `SD-04` (`uml/ch4_seq_change_room.puml`)).*

3. **Tóm tắt sự phối hợp các nguyên lý GRASP trong toàn cụm:**
   - **Information Expert:** `RoomType` trả lời *còn bao nhiêu phòng hạng này cho khoảng ngày `range`*; `Room` trả lời *phòng vật lý cụ thể này có sẵn sàng cho `Stay` trong khoảng `range` không*; `DateRange` tự kiểm tra `overlaps()` và `includes()`; `Folio` tự tính `recalculateTotal()`.
   - **Creator:** `Booking` tạo `Stay` qua `Booking.checkIn()` (nắm sẵn `RoomType`, `period`, `depositAmount`); `Folio` tạo `FolioCharge` qua `Folio.addCharge(service, qty)` (quan hệ Composition `1 *-- 0..*`).
   - **Low Coupling & High Cohesion:** Tách bạch rõ tầng đặt chỗ (`RoomType`/`Booking`), tầng lưu trú vật lý (`Room`/`Stay`) và tầng điều phối giao dịch (`AvailabilityService`), giúp mọi thay đổi về quy định dọn buồng không làm ảnh hưởng đến thuật toán giữ chỗ đặt phòng và ngược lại.

> [!IMPORTANT]
> **Hộp giải thích phản biện — Câu hỏi 4 (`INSTRUCTION.md` §5):** *Lớp nào chịu trách nhiệm `isAvailable(range)` theo GRASP?*
> - Theo nguyên lý **GRASP Information Expert** (kết hợp **Low Coupling** và **High Cohesion**), trách nhiệm kiểm tra phòng trống được phân tách thành **2 cấp độ** tương ứng với hai giai đoạn nghiệp vụ:
>   1. **Giai đoạn Đặt phòng (`Booking`):** **`RoomType.getAvailableCount(range)`** (phối hợp `AvailabilityService` để khóa dòng transaction `SELECT ... FOR UPDATE`) là Information Expert vì `RoomType` nắm giữ tổng quỹ phòng hoạt động (`totalActiveRooms`) và danh sách các `Booking` đang giữ chỗ có `period.overlaps(range)`.
>   2. **Giai đoạn Nhận phòng / Đổi phòng (`Stay`):** **`Room.isAvailable(range)`** là Information Expert vì từng đối tượng `Room` cụ thể nắm giữ trực tiếp trạng thái buồng vật lý (`status == TRONG_SACH`) và tập hợp các lượt lưu trú `Stay` gắn với phòng đó (`actualPeriod.overlaps(range)`).

---

## 5.3. Sơ đồ Lớp Mức Thiết kế (Design Class Diagram)

Từ Sơ đồ Lớp Mức Phân tích (Mục 5.1), mô hình được tinh chỉnh sang **Sơ đồ Lớp Mức Thiết kế** (`uml/ch5_class_design.puml`) bằng cách bổ sung kiểu dữ liệu lập trình chuẩn (`UUID`, `LocalDate`, `LocalDateTime`, `BigDecimal`, `boolean`, `int`, `byte[]`), tham số đầy đủ cho các phương thức khởi tạo/nghiệp vụ và phân tách kiến trúc thành **3 tầng rõ rệt** theo nguyên lý **Dependency Inversion (DIP)** và **GRASP Controller / Pure Fabrication / Protected Variations**.

![Sơ đồ Lớp Mức Thiết kế (Design Class Diagram)](../uml/ch5_class_design.png)

### 5.3.1. Phân rã chi tiết 3 tầng trong Sơ đồ Lớp Mức Thiết kế

| Tầng Kiến trúc | Thành phần trong `uml/ch5_class_design.puml` | Trách nhiệm thiết kế & Quy tắc phụ thuộc |
| :--- | :--- | :--- |
| **1. Domain Layer** *(Tầng Nghiệp vụ lõi — Cột trái)* | - **17 lớp miền:** `DateRange`, `Season`, `RatePlan`, `PromotionCode`, `RoomType`, `Room`, `Booking`, `Stay`, `Guest`, `Folio`, `FolioCharge`, `Service`, `Payment` (`CardPayment`, `BankTransferPayment`, `CashPayment`), `Invoice`.<br>- **3 Enumerations:** `RoomStatus`, `BookingStatus`, `PaymentStatus` (`PENDING`, `SUCCEEDED`, `FAILED`, `REFUNDED`). | Chứa toàn bộ trạng thái và luật bất biến nghiệp vụ. **Không phụ thuộc** vào tầng Application hay Infrastructure, bảo đảm tính độc lập và dễ kiểm thử đơn vị (Unit Test). |
| **2. Application / Service Layer** *(Tầng Điều phối Use Case — Cột giữa)* | - **4 Controllers (`<<Controller>>`):** `BookingController`, `StayController`, `FolioController`, `CheckOutController`.<br>- **5 Services (`<<Service>>`):** `PricingService`, `BookingService`, `StayService`, `HousekeepingService`, `FolioService`. | - **Controllers** tiếp nhận yêu cầu từ giao diện Web/Lễ tân (khớp 100% thông điệp khởi phát trong `SD-01` → `SD-06`).<br>- **Services** điều phối giao dịch (Transaction), gọi các phương thức trên Domain Layer và giao tiếp với tầng Infrastructure **chỉ thông qua Interface** (`IBookingRepository`, `IOtaChannelGateway`...). |
| **3. Infrastructure / Integration Layer** *(Tầng Dữ liệu & Tích hợp ngoài — Cột phải)* | - **4 Repository Interfaces (`<<interface>>`):** `IBookingRepository`, `IRoomRepository`, `IStayRepository`, `IFolioRepository`.<br>- **3 Gateway Interfaces + 4 Adapters (`<<Adapter>>`):**<br>  1. `IOtaChannelGateway` $\leftarrow$ `BookingComOtaAdapter`, `AgodaOtaAdapter`<br>  2. `IResidenceDeclarationGateway` $\leftarrow$ `PoliceResidencePortalAdapter`<br>  3. `IPaymentGateway` $\leftarrow$ `VnPayGatewayAdapter` | - Các Repository chịu trách nhiệm ánh xạ ORM/SQL và thực thi khóa bi quan `lockRoomTypeForUpdate(roomTypeId)` chống bán trùng.<br>- Các Adapter cài đặt **GoF Adapter Pattern** để chuyển đổi dữ liệu giữa mô hình nội bộ và giao thức đặc thù bên ngoài. |

### 5.3.2. Vai trò của 3 bộ Gateway & Adapter tại Tầng Infrastructure

1. **`IOtaChannelGateway` (`BookingComOtaAdapter`, `AgodaOtaAdapter`):**
   - Chuẩn hóa hai thao tác `syncAvailability(roomTypeId, range, count)` và `pullBookings()`.
   - Tách biệt định dạng JSON của Booking.com (`mapOtaJsonToBooking()`) và XML của Agoda (`mapAgodaXmlToBooking()`) khỏi `BookingService`, giúp bổ sung kênh OTA mới (như Traveloka, Expedia) mà không sửa mã nguồn tầng nghiệp vụ.
2. **`IResidenceDeclarationGateway` (`PoliceResidencePortalAdapter`):**
   - Cung cấp hàm `declareResidence(stay, guests)` / `submitDeclaration(stay, guests)` cho `StayService` khi Lễ tân thực hiện `UC-03`.
   - `PoliceResidencePortalAdapter` chuyển đổi đối tượng `Stay` và danh sách `Guest` thành gói tin XML chuẩn (`toPoliceXmlPayload()`) gửi tới Cổng thông báo lưu trú của Bộ Công an và trả về mã xác nhận `declarationAckCode`.
3. **`IPaymentGateway` (`VnPayGatewayAdapter`):**
   - Cung cấp `requestPayment(amount, transactionRef)` và `refundDeposit(transactionRef, refundAmount)` cho `BookingService` (cọc/hoàn cọc) và `FolioService` (tất toán trả phòng).
   - `VnPayGatewayAdapter` đóng gói cơ chế ký số bảo mật `signHmacSha512(data)` và giao tiếp HTTP với Cổng thanh toán trực tuyến.

---

## 5.4. Hai Sơ đồ Trạng thái Độc lập (`SMD-01` & `SMD-02`)

Theo quy tắc bắt buộc `RULE.md` §2.4, hệ thống **tách rời hoàn toàn** máy trạng thái của **Phòng vật lý (`Room`)** và máy trạng thái của **Đơn đặt phòng (`Booking`)** thành hai sơ đồ độc lập:

> **Vì sao không được gộp trạng thái của `Room` và `Booking` làm một?**
> 1. **Khác đối tượng quản lý:** `Booking` quản lý *quyền giữ chỗ theo `RoomType`* (tồn tại từ trước khi khách đến, có trạng thái `Tạm giữ` 15 phút và `Không đến`), trong khi `Room` quản lý *tình trạng vật lý/vệ sinh của từng phòng cụ thể* (như `P.301`).
> 2. **Xung đột vòng đời khi Đổi phòng và Trả phòng:** Khi khách đang ở `P.301` gặp sự cố điều hòa và được **Đổi phòng (`UC-04`)** sang `P.305`, đơn `Booking` vẫn giữ nguyên trạng thái `Đã nhận phòng`, còn `P.301` chuyển `Có khách` $\rightarrow$ `Trống bẩn` $\rightarrow$ `Bảo trì` và `P.305` chuyển `Trống sạch` $\rightarrow$ `Có khách`. Tương tự, khi khách **Trả phòng (`UC-06`)**, `Booking` chuyển sang trạng thái kết thúc `Đã trả phòng`, nhưng `Room` tiếp tục vòng lặp `Trống bẩn` $\rightarrow$ `Đang dọn` $\rightarrow$ `Trống sạch` để phục vụ lượt khách kế tiếp.

---

### 5.4.1. `SMD-01` — Sơ đồ Trạng thái của Phòng vật lý (`Room`)

![SMD-01: Sơ đồ Trạng thái — Phòng vật lý (Room)](../uml/ch5_state_room.png)

#### Bảng đặc tả chuyển đổi trạng thái của `Room` (`RoomStatus`)

| Trạng thái nguồn | Sự kiện (Event) | Điều kiện chặn (Guard) | Hành động (Action) | Trạng thái đích |
| :--- | :--- | :--- | :--- | :--- |
| `[*]` *(Khởi tạo)* | Tạo phòng mới | Phòng đủ điều kiện vận hành | Đưa vào vận hành; mở khóa gán `Stay` (`isAvailable = true`) | **`Trống sạch`** (`TRONG_SACH`) |
| **`Trống sạch`** | Khách nhận phòng (`UC-03`) hoặc Đổi sang phòng này (`UC-04`) | `Room.isAvailable(range) == true` (`BR-11`) | Gán phòng vào `Stay`; khóa gán `Stay` mới | **`Có khách`** (`CO_KHACH`) |
| **`Có khách`** | Khách trả phòng (`UC-06`) hoặc Đổi sang phòng khác (`UC-04`) | `Stay` đóng hoặc chuyển sang phòng mới | Giải phóng phòng khỏi `Stay` hiện tại; đưa vào danh sách chờ dọn | **`Trống bẩn`** (`TRONG_BAN`) |
| **`Trống bẩn`** | Nhân viên buồng phòng nhận dọn (`UC-07`) | Phòng chưa được nhân viên khác nhận | Bắt đầu dọn buồng, thay đồ vải & kiểm tra Minibar | **`Đang dọn`** (`DANG_DON`) |
| **`Đang dọn`** | Hoàn tất dọn & nghiệm thu đạt (`UC-07`) | Đạt tiêu chuẩn vệ sinh buồng phòng | Cập nhật sẵn sàng đón khách (`isAvailable = true`) | **`Trống sạch`** (`TRONG_SACH`) |
| **`Trống sạch`** | Lịch bảo trì định kỳ (`UC-07`) | Không có `Stay` đang hoạt động | Loại khỏi quỹ phòng khả dụng; kỹ thuật kiểm tra | **`Bảo trì`** (`BAO_TRI`) |
| **`Trống bẩn`** | Phát hiện hỏng hóc (`UC-07`) | `[Không có khách]` (`BR-11`) | Loại khỏi quỹ phòng khả dụng; ghi nhận phiếu sửa chữa | **`Bảo trì`** (`BAO_TRI`) |
| **`Đang dọn`** | Phát hiện sự cố khi dọn (`UC-07`) | Sự cố vượt quá xử lý buồng phòng | Chuyển bộ phận kỹ thuật kiểm tra & khắc phục | **`Bảo trì`** (`BAO_TRI`) |
| **`Bảo trì`** | Nghiệm thu sửa chữa xong — cần dọn lại | Kỹ thuật xác nhận hết lỗi | Chuyển về danh sách chờ dọn vệ sinh lại | **`Trống bẩn`** (`TRONG_BAN`) |
| **`Bảo trì`** | Sửa nhẹ xong & đạt chuẩn ngay | Phòng sạch, không cần dọn lại | Đưa trở lại quỹ phòng sẵn sàng đón khách | **`Trống sạch`** (`TRONG_SACH`) |
| **`Trống sạch`** | Ngừng khai thác vĩnh viễn | Không còn `Booking`/`Stay` gắn phòng | Ngừng vận hành phòng khỏi hệ thống | `[*]` *(Kết thúc)* |

> [!NOTE]
> **Quy tắc `BR-11` & Ngoại lệ `UC-07 (3c)`:** Hệ thống **nghiêm cấm** chuyển trực tiếp từ `Có khách` sang `Bảo trì`. Nếu phòng đang có khách bị hỏng hóc nghiêm trọng, Lễ tân bắt buộc thực hiện **Đổi phòng (`UC-04`)** để đưa phòng cũ về `Trống bẩn` trước khi chuyển sang `Bảo trì`.

---

### 5.4.2. `SMD-02` — Sơ đồ Trạng thái của Đơn đặt phòng (`Booking`)

![SMD-02: Sơ đồ Trạng thái — Đơn đặt phòng (Booking)](../uml/ch5_state_booking.png)

#### Bảng đặc tả chuyển đổi trạng thái của `Booking` (`BookingStatus`)

| Trạng thái nguồn | Sự kiện (Event) | Điều kiện chặn (Guard) | Hành động (Action) | Trạng thái đích |
| :--- | :--- | :--- | :--- | :--- |
| `[*]` *(Khởi tạo)* | Tạo đơn đặt phòng (`UC-01`) | `RoomType.getAvailableCount(range) >= roomQuantity` | Giữ quỹ `RoomType` theo `DateRange` (`BR-02`); đặt hạn `holdExpiresAt = now + 15 phút` (`BR-03`) | **`Tạm giữ`** (`TAM_GIU`) |
| **`Tạm giữ`** | Thanh toán đặt cọc thành công | Giao dịch thanh toán hợp lệ trong hạn 15 phút | `confirmDeposit()`; ghi nhận tiền cọc (30% hoặc 100% — `BR-03`) | **`Đã xác nhận`** (`DA_XAC_NHAN`) |
| **`Tạm giữ`** | Khách hủy **hoặc** **Time Event:** `after(15 phút chưa thanh toán cọc)` | `now > holdExpiresAt` và chưa có giao dịch thành công | Giải phóng quỹ phòng `RoomType`; đồng bộ lại số lượng trống lên OTA | **`Đã hủy`** (`DA_HUY`) |
| **`Đã xác nhận`** | Khách đến Check-in (`UC-03`) | Còn phòng vật lý `TRONG_SACH` cùng hạng | Tạo `Stay`, gán `Room` cụ thể, mở `Folio` & gửi thông báo lưu trú | **`Đã nhận phòng`** (`DA_NHAN_PHONG`) |
| **`Đã xác nhận`** | Khách báo hủy trước giờ nhận phòng (`UC-02`) | Yêu cầu hủy hợp lệ trước thời điểm Check-in | Tính phí hủy theo bậc `BR-04` (≥7 ngày: 0%; 3–6 ngày: 50%; <3 ngày / không hoàn hủy: 100%); giải phóng quỹ phòng & đồng bộ OTA | **`Đã hủy`** (`DA_HUY`) |
| **`Đã xác nhận`** | **Time Event:** `after(hết giờ giữ phòng 18:00 ngày đến mà khách chưa nhận phòng)` | `now > 18:00` ngày `period.startDate` và chưa Check-in (`BR-05`) | `markNoShow()`; không hoàn tiền cọc, giải phóng quỹ phòng & đồng bộ OTA | **`Không đến`** (`KHONG_DEN`) |
| **`Đã nhận phòng`** | Khách Check-out & tất toán `Folio` (`UC-06`) | `Folio.balanceDue == 0` (`BR-12`) | Hoàn tất tất toán `Folio` & xuất hóa đơn `Invoice` | **`Đã trả phòng`** (`DA_TRA_PHONG`) |
| **`Đã trả phòng` / `Đã hủy` / `Không đến`** | Kết thúc vòng đời đơn đặt phòng | — | Lưu trữ lịch sử phục vụ tra cứu & báo cáo doanh thu (`UC-10`) | `[*]` *(Kết thúc)* |

---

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

---

# KẾT LUẬN

---

## 1. Kết quả đạt được

Sau 14 ngày triển khai liên tục theo **Quy trình Lặp và Tăng trưởng (Iterative & Incremental / Unified Process)** từ `21/11/2026` đến `05/12/2026`, **Nhóm 8** đã hoàn thành toàn bộ mục tiêu và trọng tâm kỹ thuật của **Đồ án 8: Hệ thống Đặt phòng và Quản lý Khách sạn**, bảo đảm tính nhất quán xuyên suốt (Single Source of Truth) giữa khảo sát, mô hình UML 2.5.1, thiết kế CSDL, giao diện người dùng và bản Web Demo chạy được:

1. **Khảo sát thực tế và Kỹ nghệ Yêu cầu chặt chẽ (Chương 1 & Chương 3):**
   - Khảo sát song song hai nguồn thực tế là phần mềm mã nguồn mở **QloApps** (Front-Office & Back-Office) và phỏng vấn trực tiếp nhân sự vận hành khách sạn quy mô vừa (`20 phòng`, `4 hạng phòng`, `13 dịch vụ phụ trợ`).
   - Chuẩn hóa **12 Quy tắc nghiệp vụ (`BR-01` $\rightarrow$ `BR-12`)**, **24 Yêu cầu chức năng (`FR-01` $\rightarrow$ `FR-24`)** phân bổ đầy đủ cho **8 tác nhân**, **7 Yêu cầu phi chức năng (`NFR-01` $\rightarrow$ `NFR-07`)** có chỉ số đo kiểm chứng được theo chuẩn **ISO/IEC 25010**, cùng **Bảng thuật ngữ 17 khái niệm** song ngữ Anh – Việt.
   - Tích hợp đầy đủ quy định pháp lý thông báo lưu trú theo Luật Cư trú sửa đổi (**trước 23:00** cùng ngày, khách đến từ `23:00` trở đi báo **trước 08:00 sáng hôm sau**) và đặt yêu cầu **Zero Double-Booking (`NFR-01`)** làm trọng tâm thiết kế.

2. **Mô hình hóa Hành vi Đầy đủ và Lập luận Chuẩn xác (Chương 4):**
   - Hoàn thiện **1 Sơ đồ Use Case Tổng quát** (`ch4_uc_tong_quat.puml` & `.drawio`) cùng **5 Sơ đồ Use Case Phân rã** cho 5 cụm thành viên (`ch4_uc_cum_1` $\rightarrow$ `ch4_uc_cum_5`), thể hiện đủ **8 tác nhân** (có tổng quát hóa `Khách` $\leftarrow$ `Khách lẻ`, `Khách đoàn`) và cả **3 quan hệ bắt buộc** (`<<include>>`, `<<extend>>`, Tổng quát hóa) kèm lập luận phân biệt rõ vì sao không chọn quan hệ khác.
   - Đặc tả chi tiết **10 Use Case chính (`UC-01` $\rightarrow$ `UC-10`)** theo chuẩn **Fully Dressed (Larman)** (vượt mức tối thiểu $\ge 6$), kèm **5 Sơ đồ Hoạt động (`AD-01` $\rightarrow$ `AD-05`)** (nổi bật `AD-01` 4 làn `Khách – Lễ tân – Buồng phòng – Kế toán`, vượt mức $\ge 3$) và **6 Sơ đồ Tuần tự (`SD-01` $\rightarrow$ `SD-06`)** (đủ 3 sơ đồ bắt buộc + 3 sơ đồ mở rộng, vượt mức $\ge 5$).

3. **Phân tích Hướng đối tượng Chặt chẽ theo GRASP (Chương 5):**
   - Xây dựng **Sơ đồ Lớp Mức Phân tích** và **Sơ đồ Lớp Mức Thiết kế** gồm **17 lớp miền** và **3 Enumerations**, phân tách triệt để **`RoomType` (1–n) `Room`** và **`Booking` (giữ chỗ theo hạng phòng) vs `Stay` (gán phòng vật lý lúc Check-in)**, cài đặt đối tượng giá trị **`DateRange`** với khoảng nửa mở $[a, b)$ (`includes()`, `overlaps()`, `getNights()`), quan hệ Composition `Folio 1 *-- 0..* FolioCharge` và đa hình `Payment`.
   - Giải trình bài toán phân công trách nhiệm **`isAvailable(range: DateRange)`** theo nguyên tắc **GRASP Information Expert, Creator, Low Coupling, High Cohesion** ở 2 cấp độ (`RoomType.getAvailableCount(range)` khi đặt phòng và `Room.isAvailable(range)` khi nhận/đổi phòng).
   - Thiết kế **2 Sơ đồ Trạng thái độc lập**: `SMD-01` cho **`Room`** (`Trống sạch`, `Có khách`, `Trống bẩn`, `Đang dọn`, `Bảo trì`) và `SMD-02` cho **`Booking`** (`Tạm giữ`, `Đã xác nhận`, `Đã nhận phòng`, `Đã trả phòng`, `Đã hủy`, `Không đến`), mô hình hóa đầy đủ các **Time Events** (quá hạn cọc 15 phút và quá hạn giữ phòng `18:00` ngày đến).

4. **Thiết kế Dữ liệu, Kiến trúc, Giao diện & Hiện thực hóa Web Demo Cộng điểm (Chương 6 & `demo-web/`):**
   - Chuyển hóa mô hình lớp thành **16 bảng CSDL quan hệ chuẩn 3NF** (`database/schema.sql`, `uml/ch6_erd_database.puml`) trên PostgreSQL 15+, sử dụng điều kiện chồng lấn khoảng ngày $(a_1 < b_2) \land (a_2 < b_1)$ và cơ chế **2 lớp chống bán trùng phòng** (khóa dòng bi quan `SELECT ... FOR UPDATE` trên `room_types` + ràng buộc `EXCLUDE USING gist` trên `stays`).
   - Hoàn thiện **Sơ đồ Kiến trúc phân tầng**, **Sơ đồ Thành phần** với 2 bộ **GoF Adapter** bắt buộc (`IOtaChannelGateway` $\leftarrow$ `BookingComOtaAdapter`/`AgodaOtaAdapter` và `IResidenceDeclarationGateway` $\leftarrow$ `PoliceResidencePortalAdapter`) cùng `IPaymentGateway`, **2 Sơ đồ Cộng tác (`CD-01`, `CD-02`)** và **Sơ đồ Triển khai**.
   - Hiện thực hóa thành công **bản Web Demo chạy offline/local (`demo-web/`)** gồm trọn vẹn **8 màn hình giao diện** (trọng tâm là **Màn hình Sơ đồ phòng theo ngày cho lễ tân — Room Rack**), đạt điểm trung bình **4,8 / 5,0** trên **10 Usability Heuristics (NN/g)** và vượt qua toàn bộ **57/57 kịch bản kiểm thử tự động (15 suites, 0 lỗi)**, bao gồm kịch bản kiểm thử tải **50 yêu cầu đồng thời** vào 1 phòng cuối cùng qua Website/OTA/Quầy (`NFR-01`).

---

## 2. Hạn chế còn tồn tại

Bên cạnh các kết quả đạt được, đồ án vẫn còn một số giới hạn mang tính thực tế của phạm vi môn học:

1. **Lưu trữ dữ liệu trên Web Demo ở mức trình duyệt (`LocalStorage`):** Để bảo đảm bản Web Demo (`demo-web/`) khởi chạy tức thì 100% offline không cần cài đặt dịch vụ nền khi trình diễn bảo vệ, ứng dụng demo sử dụng kho lưu trữ cục bộ `LocalStorage` kết hợp cơ chế tuần tự hóa giao dịch trong JS thay vì kết nối trực tiếp tới PostgreSQL 16 Server thực tế (mặc dù tệp DDL/SQL đầy đủ đã được biên soạn chuẩn tại `database/schema.sql`).
2. **Tích hợp đối tác bên ngoài ở mức mô phỏng Adapter:** Các lớp `BookingComOtaAdapter`, `AgodaOtaAdapter`, `PoliceResidencePortalAdapter` và `VnPayGatewayAdapter` trong bản demo hiện hoạt động với dữ liệu/mạng giả lập (Mock/Sandbox) để minh họa luồng chuyển đổi dữ liệu XML/JSON và xử lý Timeout, chưa kết nối trực tiếp tới môi trường thật do yêu cầu hợp đồng thương mại và chứng thư số của OTA cũng như Cổng thông báo lưu trú Bộ Công an.
3. **Chưa bao gồm các phân hệ vận hành mở rộng ngoài phạm vi đề tài:** Hệ thống chưa xử lý phát hành hóa đơn điện tử có chữ ký số kết nối Tổng cục Thuế, chưa tích hợp phần cứng khóa thẻ từ phòng (RFID/Smart Lock), và chưa quản lý phân ca/chấm công nhân sự hay chuỗi nhiều chi nhánh khách sạn.

---

## 3. Hướng phát triển trong tương lai

Để nâng cấp đồ án từ mô hình thiết kế và bản Web Demo thành sản phẩm thương mại triển khai thực tế tại khách sạn vừa và nhỏ, nhóm đề xuất 3 hướng mở rộng:

1. **Triển khai Backend thực tế kết nối PostgreSQL 16 (`database/schema.sql`):** Xây dựng dịch vụ Backend (Node.js/NestJS hoặc Java Spring Boot) thực thi đúng kiến trúc 3 tầng đã thiết kế ở Chương 5–6, kích hoạt khóa bi quan `SELECT ... FOR UPDATE`, ràng buộc `EXCLUDE USING gist` và bộ lập lịch nền (Background Job) tự động hủy đơn `Tạm giữ` quá 15 phút và đánh dấu `No-show` sau `18:00`.
2. **Kết nối API đối tác thật qua các lớp Adapter sẵn có:** Nhờ đã cô lập giao tiếp ngoài sau các giao diện `IOtaChannelGateway`, `IResidenceDeclarationGateway` và `IPaymentGateway`, hệ thống dễ dàng tích hợp API chính thức của Channel Manager (Booking.com, Agoda, Traveloka), cổng thanh toán VietQR/VNPay và phần mềm ASM của Bộ Công an (bổ sung tính năng quét mã QR trên CCCD gắn chip để tự động điền thông tin `Guest` khi Check-in).
3. **Mở rộng trải nghiệm di động & định giá thông minh:** Phát triển giao diện/ứng dụng di động chuyên biệt cho `Nhân viên buồng phòng` (quét mã QR tại cửa phòng để cập nhật `Đang dọn` $\rightarrow$ `Trống sạch` và báo tiêu thụ Minibar tức thì), bổ sung thuật toán gợi ý giá động (Dynamic Pricing) theo tỷ lệ lấp đầy phòng và kết nối thiết bị mã hóa thẻ từ phòng tại quầy lễ tân.

---

## 4. Bảng Phân công và Tự đánh giá Nhóm (CLO6)

Mỗi thành viên trong **Nhóm 8** phụ trách xuyên suốt một cụm Use Case từ giai đoạn khảo sát, đặc tả yêu cầu, mô hình hóa UML, phân tích lớp/trạng thái đến thiết kế CSDL, giao diện và hiện thực hóa trên bản Web Demo (`demo-web/`):

| STT | MSSV | Họ và Tên | Cụm Use Case & Hạng mục Phụ trách Chính | Sản phẩm Bàn giao Cụ thể | Tỷ lệ Đóng góp | Tự Đánh giá Mức độ Hoàn thành |
| :---: | :---: | :--- | :--- | :--- | :---: | :---: |
| **1** | `3124411275` | **Đặng Phú Thành** | **Cụm 1:** Tìm phòng trống, Đặt phòng trực tuyến/OTA, Áp dụng mã khuyến mãi (`<<extend>>`), Đặt cọc & Sửa/Hủy đặt phòng (`UC-01`, `UC-02`) | Ch.1 (Mục 1.1–1.3), Ch.3 (Khảo sát đặt phòng QloApps, quy tắc cọc/hủy `BR-03`/`BR-04`), UC Cụm 1 (`ch4_uc_cum_1.puml`), Đặc tả `UC-01` & `UC-02`, `AD-02`, `SD-01` & `SD-06`, Lớp `RoomType`/`DateRange`/`Booking`/`PromotionCode`, SQL chống chồng lấn khoảng ngày & khóa `FOR UPDATE` (`schema.sql`), `CD-01`, UI & Demo Màn hình 1–2 (`screen1.js`, `screen2.js`, `man_hinh_1..2.png`) | **20%** | **100% (Hoàn thành tốt)** |
| **2** | `3124411049` | **Nguyễn Trí Cường** | **Cụm 2:** Nhận phòng (`Check-in`), Gán phòng cụ thể, Đổi phòng (`<<include>>` Kiểm tra phòng trống), Sơ đồ phòng theo ngày & Thông báo lưu trú Công an (`UC-03`, `UC-04`) | Ch.1 (Mục 1.4 Quy trình Lặp & Tăng trưởng), Ch.3 (Phỏng vấn lễ tân, Luật Cư trú 23h/08h `BR-10`, NFR chống bán trùng `NFR-01`), UC Tổng quát (`ch4_uc_tong_quat.puml`/`.drawio`) & Cụm 2 (`ch4_uc_cum_2.puml`), Đặc tả `UC-03` & `UC-04`, `AD-01` (4 làn), `AD-05`, `SD-02` & `SD-04`, Lớp `Stay`/`Room`, State `Booking` (`SMD-02`), GiST Exclusion `stays`, Adapter OTA & Công an, `CD-02`, UI & Demo Màn hình 3 (Room Rack) & Màn hình 4 (`screen3.js`, `screen4.js`, `man_hinh_3..4.png`) | **20%** | **100% (Hoàn thành tốt)** |
| **3** | `3124411267` | **Võ Huỳnh Thanh Tâm** | **Cụm 3:** Ghi dịch vụ phát sinh (Minibar, giặt là, nhà hàng, Spa) vào `Folio`, Trả phòng (`Check-out`), Tổng quát hóa Thanh toán (Thẻ/Chuyển khoản/Tiền mặt) & Xuất hóa đơn (`UC-05`, `UC-06`) | Ch.3 (Bảng giá 13 dịch vụ, quy tắc phụ thu `BR-06`/`BR-07`, NFR ISO/IEC 25010, Bảng thuật ngữ Glossary), UC Cụm 3 (`ch4_uc_cum_3.puml` Tổng quát hóa Thanh toán), Đặc tả `UC-05` & `UC-06`, `AD-03`, `SD-03` & `SD-05`, Lớp `Folio`/`FolioCharge` (Composition)/`Service`/`Payment`/`Invoice`, CSDL cụm thanh toán (`folios`, `folio_charges`, `services`, `payments`, `invoices`), UI & Demo Màn hình 5–6 (`screen5.js`, `screen6.js`, `man_hinh_5..6.png`) | **20%** | **100% (Hoàn thành tốt)** |
| **4** | `3124411249` | **Nguyễn Hoài Quân** | **Cụm 4:** Quản lý tình trạng buồng phòng (`Housekeeping`), Xử lý Bảo trì phòng & Quản lý hồ sơ khách lưu trú (`UC-07`, `UC-08`) | Ch.3 & Phụ lục khảo sát (`phu_luc_khao_sat.md`: biên bản phỏng vấn lễ tân/buồng phòng, khảo sát QloApps & trải nghiệm khách), UC Cụm 4 (`ch4_uc_cum_4.puml`), Đặc tả `UC-07` & `UC-08`, `AD-04`, Lớp `Guest`/`Room`, State `Room` (`SMD-01`), CSDL `rooms`/`housekeeping_logs`/`guests`, UI & Demo Màn hình 7 (`screen7.js`, `man_hinh_7.png`) | **20%** | **100% (Hoàn thành tốt)** |
| **5** | `3124411142` | **Lê Anh Kiệt** | **Cụm 5:** Cấu hình giá theo mùa (`Season`) & cuối tuần (`RatePlan`), Báo cáo công suất phòng & Kiến trúc/Thành phần/Triển khai hệ thống (`UC-09`, `UC-10`) | Đề cương đồ án (`01_De_Cuong_Do_An.md`), Báo cáo tiến độ (`02_Bao_Cao_Tien_Do.md`), Ch.3 (Quy tắc giá mùa/cuối tuần `BR-08`, Tài liệu tham khảo), UC Cụm 5 (`ch4_uc_cum_5.puml`), Đặc tả `UC-09` & `UC-10`, Lớp `RatePlan`/`Season` & hoàn thiện Sơ đồ Lớp Phân tích/Thiết kế, Sơ đồ Kiến trúc tổng thể (`ch6_architecture.puml`), Thành phần (`ch6_component.puml`), Triển khai (`ch6_deployment.puml`), Đánh giá 10 Usability Heuristics NN/g, UI & Demo Màn hình 8 (`screen8.js`, `man_hinh_8.png`) & Tổng hợp Báo cáo Cuối kỳ | **20%** | **100% (Hoàn thành tốt)** |
| **Tổng** | **5 TV** | **Toàn Nhóm 8** | **5 Cụm Use Case (`UC-01` $\rightarrow$ `UC-10`) & Toàn bộ Hồ sơ Đồ án 8** | **Đề cương + Báo cáo Tiến độ + Báo cáo Cuối kỳ + 27 tệp PlantUML (`.puml`/`.png`/`.svg`) + 1 `draw.io` + `schema.sql` + 8 UI Mockups + Web Demo (`57/57` tests pass)** | **100%** | **100% (Hoàn thành tốt)** |

---

# TÀI LIỆU THAM KHẢO

---

## 1. Tài liệu chuyên ngành & Pháp lý Đặc thù Đề tài 8

1. **QloApps — Open-Source Hotel Booking & Property Management System:** Mã nguồn mở và bản chạy thử trực tuyến dùng khảo sát nghiệp vụ khách sạn và cấu trúc dữ liệu (`https://github.com/Qloapps/QloApps`, `https://demo.qloapps.com/`).
2. **Martin Fowler — *Range Pattern*:** Mẫu phân tích biểu diễn khoảng giá trị liên tục bằng đối tượng giá trị `DateRange` cùng các phép toán kiểm tra bao hàm `includes()` và chồng lấn `overlaps()` (`https://martinfowler.com/eaaDev/Range.html`).
3. **Visual Paradigm — *Include and Extend Use Cases*:** Tài liệu hướng dẫn phân biệt ngữ nghĩa và chiều mũi tên giữa `<<include>>`, `<<extend>>` và Tổng quát hóa trong Sơ đồ Use Case (`https://blog.visual-paradigm.com/include-and-extend-use-cases/`).
4. **Thư viện Pháp luật — *Quy định Khai báo Lưu trú theo Luật Cư trú sửa đổi*:** Căn cứ pháp lý về trách nhiệm và thời hạn gửi thông báo lưu trú của cơ sở lưu trú du lịch tới cơ quan công an (trước `23:00` cùng ngày; khách đến sau `23:00` thông báo trước `08:00` sáng hôm sau) (`https://thuvienphapluat.vn/phap-luat/chu-de/khai-bao-luu-tru`).
5. **Scott Ambler — *Mapping Objects to Relational Databases*:** Phương pháp ánh xạ mô hình lớp hướng đối tượng sang lược đồ CSDL quan hệ (bao gồm nhúng Value Object, bảng liên kết nhiều–nhiều và Single Table Inheritance) (`https://agiledata.org/?p=3101`).
6. **Nielsen Norman Group — *10 Usability Heuristics for User Interface Design*:** Bộ 10 tiêu chí chuẩn dùng để tự đánh giá khả năng sử dụng của 8 màn hình giao diện hệ thống (`https://www.nngroup.com/articles/ten-usability-heuristics/`).

## 2. Giáo trình & Đặc tả Chuẩn Học phần (`841111`)

7. **Craig Larman (2004)** — *Applying UML and Patterns: An Introduction to Object-Oriented Analysis and Design and Iterative Development* (3rd ed.), Prentice Hall (`https://www.informit.com/store/applying-uml-and-patterns-an-introduction-to-object-9780131489066`) — Dùng cho quy trình Lặp & Tăng trưởng, đặc tả Use Case Fully Dressed, mô hình miền, nguyên lý GRASP, sơ đồ trạng thái và sơ đồ triển khai.
8. **Stephen R. Schach (2011)** — *Object-Oriented and Classical Software Engineering* (8th ed.), McGraw-Hill (`https://www.mheducation.com/highered/product/object-oriented-classical-software-engineering-schach/0073376183.html`) — Tài liệu chính theo đề cương học phần về vòng đời phát triển và phân tích hướng đối tượng.
9. **Grady Booch và cộng sự (2007)** — *Object-Oriented Analysis and Design with Applications* (3rd ed.), Addison-Wesley / Pearson (`https://www.pearson.com/en-us/subject-catalog/p/object-oriented-analysis-and-design-with-applications/P200000000143/9780132797443`) — Dùng cho mô hình đối tượng và quy trình phân tích – thiết kế.
10. **Ian Sommerville (2016)** — *Software Engineering* (10th ed.), Pearson (`https://www.pearson.com/en-us/subject-catalog/p/software-engineering/P200000003258/9780137503148`) — Dùng cho quy trình phần mềm (Chương 1) và kỹ nghệ yêu cầu / chuẩn ISO/IEC 25010 (Chương 3).
11. **Object Management Group (OMG, 2017)** — *Unified Modeling Language (UML) Specification Version 2.5.1* (`https://www.omg.org/spec/UML/2.5.1`) — Đặc tả chuẩn quốc tế về ký hiệu sơ đồ UML.
12. **Visual Paradigm & uml-diagrams.org** — *Overview of the 14 UML Diagram Types* (`https://visual-paradigm.com/guide/uml-unified-modeling-language/overview-of-the-14-uml-diagram-types`) & *UML Diagrams Examples* (`https://uml-diagrams.org/index-examples.html`).
13. **Công cụ Mô hình hóa & Soạn thảo:** **PlantUML** (`https://plantuml.com/`), **draw.io / diagrams.net** (`https://app.diagrams.net/`), **PostgreSQL 16 Documentation** (GiST Exclusion Constraints & `SELECT ... FOR UPDATE`).

---

# PHỤ LỤC KHẢO SÁT HIỆN TRẠNG

---

## Phụ lục A. Biên bản Phỏng vấn Nhân sự Vận hành Khách sạn

### A.1. Thông tin chung
- **Đối tượng khảo sát:** Khách sạn quy mô vừa (mô hình 4 tầng, 20 phòng: `101–106`, `201–206`, `301–305`, `401–403`, hoạt động cả kênh trực tiếp và OTA).
- **Người được phỏng vấn:**
  1. Nhân viên Lễ tân trưởng (ca ngày).
  2. Tổ trưởng Buồng phòng (Housekeeping).
- **Người thực hiện:** Đại diện Nhóm 8 (Nguyễn Trí Cường, Võ Huỳnh Thanh Tâm, Nguyễn Hoài Quân).
- **Mục đích:** Thu thập quy trình đặt phòng, nhận/trả phòng, xử lý sự cố trùng phòng, quy trình dọn buồng và quy định khai báo lưu trú.

### A.2. Nội dung Phỏng vấn Lễ tân

| STT | Câu hỏi phỏng vấn | Thông tin thu nhận được từ thực tế |
| :---: | :--- | :--- |
| **1** | Khách sạn hiện tiếp nhận đặt phòng từ những nguồn nào và có hay gặp tình trạng bán trùng phòng không? | Nhận từ 3 nguồn: khách gọi/đến quầy, website riêng và các OTA (Agoda, Booking.com). Vào cuối tuần hoặc dịp lễ, nhân viên thường phải tự khóa phòng thủ công trên từng kênh nên thỉnh thoảng vẫn xảy ra trễ đồng bộ dẫn đến trùng phòng. |
| **2** | Khi khách đặt phòng trước, lễ tân có gán ngay số phòng cụ thể (ví dụ 301) hay chỉ giữ theo hạng phòng? | Chỉ giữ theo **hạng phòng** (Standard, Superior, Deluxe, Family Suite). Đến ngày khách tới nhận phòng mới nhìn sơ đồ phòng để xếp số phòng cụ thể đang sạch, trừ trường hợp khách VIP yêu cầu đích danh phòng và phải ghi chú riêng. |
| **3** | Quy định giờ nhận/trả phòng và phụ thu nhận sớm, trả muộn hiện nay như thế nào? | Nhận phòng từ **14:00**, trả phòng trước **12:00**. Nếu còn phòng sạch cho nhận sớm: 09:00–14:00 phụ thu 30%, 06:00–09:00 phụ thu 50%, trước 06:00 tính 100%. Trả muộn: 12:00–15:00 phụ thu 30%, 15:00–18:00 phụ thu 50%, sau 18:00 tính 100%. |
| **4** | Chính sách đặt cọc và hủy phòng áp dụng ra sao? | Đặt phòng thường cọc **30%**. Hủy trước từ 7 ngày trở lên được hoàn 100% cọc; hủy trước 3–6 ngày mất 50% cọc; hủy dưới 3 ngày hoặc không đến (`No-show` sau 18:00 ngày đến) mất 100% cọc. |
| **5** | Việc khai báo lưu trú với cơ quan công an được thực hiện vào thời điểm nào? | Khi Check-in lễ tân chụp/nhập CCCD hoặc Hộ chiếu của tất cả khách ở cùng phòng. Theo quy định mới, phải gửi thông báo lưu trú **trước 23:00** hàng ngày; nếu khách nhận phòng **sau 23:00** thì phải hoàn tất khai báo **trước 08:00 sáng hôm sau**. |

### A.3. Nội dung Phỏng vấn Tổ trưởng Buồng phòng

| STT | Câu hỏi phỏng vấn | Thông tin thu nhận được từ thực tế |
| :---: | :--- | :--- |
| **1** | Một phòng sau khi khách trả sẽ trải qua những trạng thái nào trước khi đón khách mới? | Khi khách Check-out, phòng thành `Trống bẩn`. Nhân viên nhận ca dọn thì chuyển sang `Đang dọn`. Dọn xong và tổ trưởng kiểm tra đạt chuẩn (đủ khăn, ga, nước uống) mới chuyển sang `Trống sạch` để lễ tân xếp khách mới. |
| **2** | Nếu phát hiện hỏng máy lạnh hoặc rò rỉ nước trong lúc dọn phòng thì xử lý thế nào? | Báo ngay cho lễ tân và chuyển trạng thái phòng sang `Bảo trì` để không ai xếp khách vào, đồng thời gọi kỹ thuật sửa. Sửa xong phải chuyển về `Trống bẩn` để dọn lại rồi mới thành `Trống sạch`. |
| **3** | Việc kiểm tra Minibar khi khách trả phòng thường mất bao lâu? | Hiện tại lễ tân gọi bộ đàm hỏi, nhân viên chạy lên kiểm tra rồi báo lại mất 5–10 phút. Nếu có giao diện để buồng phòng hoặc lễ tân nhập thẳng Minibar vào hóa đơn phòng từ trước thì lúc khách Check-out sẽ rất nhanh. |

---

## Phụ lục B. Kết quả Khảo sát Hệ thống Mẫu QloApps (`demo.qloapps.com`)

Nhóm (Đặng Phú Thành, Lê Anh Kiệt) đã truy cập và trải nghiệm cả hai phân hệ Front-Office và Back-Office của bản demo **QloApps** để đối chiếu tính năng chuẩn:

| Phân hệ QloApps | Chức năng đã khảo sát | Bài học áp dụng vào thiết kế của Nhóm 8 |
| :--- | :--- | :--- |
| **Front-Office (Trang khách)** | - Tìm phòng theo `Check-in` / `Check-out` và số lượng khách.<br>- Hiển thị danh sách hạng phòng (`Room Type`) còn trống, giá/đêm, sức chứa.<br>- Áp mã giảm giá (`Voucher` — chuẩn hóa thành `PromotionCode`) tại trang thanh toán và chọn cổng thanh toán. | - Tách `RoomType` khỏi `Room` khi đặt chỗ.<br>- Thiết kế Use Case `<<include>>` *"Kiểm tra phòng trống"* và `<<extend>>` *"Áp dụng mã khuyến mãi"*. |
| **Back-Office: Catalog & Pricing** | - Quản lý `Hotel Rooms` (gán từng số phòng vào từng `Room Type`, trạng thái Active/Inactive).<br>- Quản lý `Special Price / Feature Price` theo khoảng ngày. | - Mô hình hóa `Season` (mùa giá) và `RatePlan` (giá cuối tuần / chính sách hoàn hủy) gắn với `DateRange`. |
| **Back-Office: Orders & Check-in** | - Danh sách đơn đặt phòng (`Orders`), trạng thái đơn, gán phòng vật lý cho đơn, thêm `Additional Facilities` vào hóa đơn. | - Phân tách rõ `Booking` (đơn đặt) và `Stay` (lượt lưu trú gán `Room`), cùng `Folio` + `FolioCharge` (Composition) cho dịch vụ phát sinh và `Invoice` khi trả phòng. |
| **Khoảng trống cần bổ sung** | - Chưa có màn hình lịch phòng tổng quan theo ngày kiểu Room Rack trực quan.<br>- Chưa có module khai báo lưu trú theo chuẩn Luật Cư trú Việt Nam (mốc 23h/08h). | - Nhóm 8 thiết kế bổ sung **Màn hình Sơ đồ phòng theo ngày (Room Rack)** làm trọng tâm UI và **Adapter `PoliceResidencePortalAdapter`** (triển khai giao diện `IResidenceDeclarationGateway`) cảnh báo hạn 23:00 / 08:00. |

---

## Phụ lục C. Phiếu Khảo sát Nhanh Trải nghiệm Đặt phòng Khách hàng (Mẫu Tổng hợp)

- **Số lượng phản hồi thu thập:** 25 khách hàng từng đặt phòng khách sạn/homestay trực tuyến.
- **Kết quả nổi bật:**
  - **92%** khách mong muốn thấy **tổng tiền cuối cùng đã bao gồm giá cuối tuần/mùa và giảm giá** ngay trước khi bấm đặt cọc.
  - **88%** khách cần biết **chính sách hủy phòng rõ ràng theo số ngày** trước khi thanh toán cọc.
  - **76%** khách gặp khó khăn hoặc mất thời gian khi phải chờ lễ tân nhập tay thông tin CCCD lúc Check-in nếu đi theo nhóm/đoàn đông người.
