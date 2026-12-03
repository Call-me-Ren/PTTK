# ĐỀ CƯƠNG ĐỒ ÁN MÔN HỌC PHÂN TÍCH THIẾT KẾ HƯỚNG ĐỐI TƯỢNG

> **Đề tài 8:** **Hệ thống đặt phòng và quản lý khách sạn (Hotel Booking & Management System)**  
> **Học phần:** Phân tích thiết kế hướng đối tượng (`841111`) — Lớp Chiều Thứ 6  
> **Trường:** Đại học Sài Gòn (SGU)  
> **Nhóm thực hiện:** Nhóm 8  
> **Thời gian thực hiện:** `21/11/2026` $\rightarrow$ `05/12/2026`

---

## 1. DANH SÁCH THÀNH VIÊN & PHÂN CÔNG CỤM USE CASE (NHÓM 8)

Mỗi thành viên phụ trách xuyên suốt một cụm Use Case từ giai đoạn khảo sát, đặc tả yêu cầu, phân tích lớp/hành vi đến thiết kế CSDL, giao diện và bản Web Demo:

| STT | MSSV | Họ và Tên | Cụm Use Case Phụ trách | Sản phẩm chính phụ trách |
| :---: | :---: | :--- | :--- | :--- |
| **1** | `3124411275` | **Đặng Phú Thành** | **Cụm 1:** Tìm phòng trống, Đặt phòng trực tuyến/OTA, Áp dụng mã khuyến mãi (`<<extend>>`), Đặt cọc & Sửa/Hủy đặt phòng | Ch.1 (Tổng quan), Ch.3 (Khảo sát đặt phòng QloApps, quy tắc cọc/hủy), UC Cụm 1, `UC-01`, `UC-02`, `AD-02`, `SD-01`, `SD-06`, Lớp `RoomType`/`DateRange`/`Booking`/`PromotionCode`, SQL chống chồng lấn, `CD-01`, UI Màn hình 1–2 |
| **2** | `3124411049` | **Nguyễn Trí Cường** | **Cụm 2:** Nhận phòng (Check-in & gán phòng cụ thể), Đổi phòng (`<<include>>` Kiểm tra phòng trống), Sơ đồ phòng theo ngày & Thông báo lưu trú Công an | Ch.1 (Quy trình Lặp & Tăng trưởng), Ch.3 (Phỏng vấn lễ tân, Luật Cư trú 23h/08h, NFR chống bán trùng), UC Tổng quát & Cụm 2, `UC-03`, `UC-04`, `AD-01` (4 làn), `SD-02`, `SD-04`, Lớp `Stay`/`Room`, State `Booking`, Adapter OTA (`IOtaChannelGateway`) & Công an (`IResidenceDeclarationGateway`), `CD-02`, UI Màn hình 3–4 |
| **3** | `3124411267` | **Võ Huỳnh Thanh Tâm** | **Cụm 3:** Ghi nhận dịch vụ phát sinh (Minibar, giặt là, nhà hàng) vào `Folio`, Trả phòng (Check-out), Tổng quát hóa Thanh toán & Xuất hóa đơn | Ch.3 (Yêu cầu CN/PCN ISO 25010, Bảng thuật ngữ), UC Cụm 3 (Tổng quát hóa Thanh toán), `UC-05`, `UC-06`, `AD-03`, `SD-03`, `SD-05`, Lớp `Folio`/`FolioCharge`/`Service`/`Payment`/`Invoice`, CSDL thanh toán, UI Màn hình 5–6 |
| **4** | 3124411249 | **Nguyễn Hoài Quân** | **Cụm 4:** Quản lý tình trạng buồng phòng (Housekeeping), Quản lý bảo trì phòng & Hồ sơ khách lưu trú | Ch.3 (Khảo sát buồng phòng QloApps, Phụ lục phỏng vấn & khảo sát), UC Cụm 4, `UC-07`, `UC-08`, `AD-04`, Lớp `Guest`/`Room`, State `Room`, CSDL `rooms`/`housekeeping_logs`/`guests`, UI Màn hình 7 |
| **5** | `3124411142` | **Lê Anh Kiệt** | **Cụm 5:** Cấu hình giá theo mùa (`Season`) & cuối tuần (`RatePlan`), Báo cáo công suất phòng & Kiến trúc/Thành phần/Triển khai hệ thống | Đề cương đồ án, Ch.3 (Quy tắc giá theo mùa, Tài liệu tham khảo), UC Cụm 5, `UC-09`, `UC-10`, Lớp `RatePlan`/`Season`, Kiến trúc tổng thể, Component & Deployment Diagram, Đánh giá 10 Usability Heuristics, UI Màn hình 8 |

---

## 2. ĐẶT VẤN ĐỀ & MỤC TIÊU ĐỀ TÀI

### 2.1. Đặt vấn đề
Các khách sạn quy mô vừa (khoảng 20–50 phòng) thường vận hành đồng thời nhiều kênh bán phòng: khách đặt trực tiếp trên website, khách đặt qua các kênh trung gian trực tuyến (OTA như Agoda, Booking.com) và khách đến trực tiếp tại quầy lễ tân. Nếu quản lý thủ công bằng sổ sách hoặc bảng tính rời rạc, khách sạn dễ gặp các vấn đề nghiêm trọng như:
- **Bán trùng phòng (Overbooking / Double-booking)** khi hai kênh cùng nhận đơn vào cùng khoảng ngày lưu trú.
- Khó tách bạch giữa việc **giữ chỗ theo loại phòng (`RoomType`)** khi đặt trước và **gán phòng vật lý (`Room`)** khi nhận phòng thực tế, dẫn đến phân mảnh lịch phòng trống.
- Sai sót trong tính toán tiền phòng theo mùa/cuối tuần, phụ thu nhận sớm – trả muộn, chi phí dịch vụ phát sinh (`Folio`) và chậm trễ trong việc thực hiện **thông báo lưu trú** cho cơ quan công an đúng thời hạn pháp luật.

### 2.2. Mục tiêu
1. Phân tích và thiết kế hoàn chỉnh **Hệ thống đặt phòng và quản lý khách sạn** theo phương pháp hướng đối tượng (OOAD) sử dụng chuẩn **UML 2.5.1**.
2. Giải quyết triệt để bài toán mô hình hóa khoảng thời gian lưu trú `DateRange` (mẫu Fowler Range $[a, b)$) từ lớp miền đến truy vấn và ràng buộc chống chồng lấn trong CSDL quan hệ.
3. Tổ chức sơ đồ Use Case chuẩn xác với đầy đủ 3 quan hệ (`<<include>>`, `<<extend>>`, Tổng quát hóa) cùng lập luận thiết kế chặt chẽ; tách biệt 2 sơ đồ trạng thái độc lập cho `Room` và `Booking`.
4. Xây dựng bộ thiết kế giao diện (8 màn hình, trọng tâm là **Sơ đồ phòng theo ngày cho lễ tân**) kèm **bản Web Demo chạy được** để minh họa trực tiếp khi bảo vệ.

---

## 3. PHẠM VI & TRỌNG TÂM KỸ THUẬT

### 3.1. Tác nhân hệ thống (8 tác nhân)
- **Tác nhân con người (5):** `Khách` (tổng quát hóa thành `Khách lẻ` và `Khách đoàn`), `Lễ tân`, `Nhân viên buồng phòng`, `Kế toán`, `Quản lý`.
- **Tác nhân hệ thống ngoài (3):** `Cổng thanh toán`, `Kênh bán phòng trực tuyến (OTA)`, `Hệ thống thông báo lưu trú của cơ quan công an`.

### 3.2. Phạm vi chức năng cốt lõi (Mô hình mẫu 4 hạng phòng, 20 phòng: `101–106`, `201–206`, `301–305`, `401–403`)
- Tìm kiếm phòng trống theo khoảng ngày $[a, b)$ và loại phòng (`RoomType`); đặt, sửa, hủy đặt phòng và thanh toán đặt cọc.
- Áp dụng mã khuyến mãi (`PromotionCode`, `<<extend>>`); đồng bộ đặt phòng từ kênh OTA qua bộ điều hợp (`IOtaChannelGateway`).
- Nhận phòng (Check-in), gán phòng vật lý cụ thể (`Room`), đổi phòng và gửi thông báo lưu trú đúng hạn (trước 23:00; khách đến sau 23:00 báo trước 08:00 sáng hôm sau) qua `IResidenceDeclarationGateway`.
- Ghi nhận dịch vụ phát sinh (`Service`: Minibar, giặt là, nhà hàng, Spa/khác) vào hồ sơ thanh toán (`Folio`); trả phòng (Check-out), thanh toán đa phương thức (`Thanh toán thẻ`, `Chuyển khoản`, `Tiền mặt`) và xuất hóa đơn (`Invoice`).
- Quản lý tình trạng buồng phòng (`Trống sạch`, `Có khách`, `Trống bẩn`, `Đang dọn`, `Bảo trì`); cấu hình giá theo mùa/cuối tuần và xem báo cáo công suất phòng.

### 3.3. Trọng tâm đánh giá của Đồ án 8
1. **Use Case Diagram:** Áp dụng đúng và giải thích lý do chọn `<<include>>` (*Kiểm tra phòng trống* trong *Đặt phòng* và *Đổi phòng*), `<<extend>>` (*Áp dụng mã khuyến mãi* vào *Đặt phòng*) và Tổng quát hóa (*Thanh toán* $\leftarrow$ *Thanh toán thẻ*, *Chuyển khoản*, *Tiền mặt*).
2. **Class Diagram & GRASP:** Phân biệt rõ `RoomType` (`1..*`) `Room` và `Booking` (theo `RoomType`) vs `Stay` (theo `Room`); cài đặt lớp giá trị `DateRange` (`includes()`, `overlaps()`); thảo luận trách nhiệm `isAvailable(range)` theo nguyên tắc Information Expert.
3. **State Machine Diagrams:** Hai sơ đồ trạng thái độc lập cho `Room` và `Booking` (bao gồm sự kiện thời gian *hết giờ giữ phòng của ngày đến mà khách chưa nhận phòng*).
4. **Thiết kế CSDL & Kiến trúc:** Điều kiện chồng lấn khoảng nửa mở $[a_1, b_1) \cap [a_2, b_2) \iff a_1 < b_2 \land a_2 < b_1$, cơ chế khóa chống bán trùng phòng giữa Website – OTA – Lễ tân, mẫu `Adapter` cho OTA & Công an, và màn hình sơ đồ phòng theo ngày cho lễ tân.

---

## 4. QUY TRÌNH PHÁT TRIỂN & KẾ HOẠCH THỰC HIỆN

Nhóm áp dụng **Quy trình Lặp và Tăng trưởng (Iterative & Incremental / Unified Process)** qua 3 vòng lặp ngắn để phù hợp với hệ thống có nhiều quy tắc nghiệp vụ và cần kiểm chứng sớm qua bản mẫu giao diện:
- **Vòng lặp 1:** Khảo sát hiện trạng (QloApps + phỏng vấn lễ tân), xác định yêu cầu, quy tắc nghiệp vụ và mô hình hóa Use Case / Hoạt động / Tuần tự (Chương 1, 3, 4).
- **Vòng lặp 2:** Phân tích lớp miền, gán trách nhiệm GRASP, thiết kế 2 sơ đồ trạng thái độc lập và chuẩn hóa CSDL chống chồng lấn (Chương 5 & 6.1).
- **Vòng lặp 3:** Thiết kế kiến trúc, thành phần Adapter, triển khai, xây dựng 8 màn hình giao diện & bản Web Demo chạy được, kiểm định chéo và đóng gói hồ sơ bảo vệ (Chương 6 & Kết luận).

### Bảng tiến độ dự kiến (21/11/2026 – 05/12/2026)

| Giai đoạn | Thời gian | Nội dung thực hiện | Sản phẩm bàn giao |
| :--- | :---: | :--- | :--- |
| **Giai đoạn 1** | 21/11 – 23/11 | Khảo sát QloApps & lễ tân; hoàn thiện Đề cương, Chương 1, Chương 3; Sơ đồ Use Case | `01_De_Cuong_Do_An.md`, Chương 1, Chương 3, Phụ lục khảo sát |
| **Giai đoạn 2** | 24/11 – 27/11 | Đặc tả 10 Use Case, 4 Activity, 6 Sequence; Sơ đồ Lớp (Phân tích & Thiết kế) & 2 State Diagrams | Chương 4, Chương 5, `02_Bao_Cao_Tien_Do.md` |
| **Giai đoạn 3** | 28/11 – 01/12 | Thiết kế CSDL chống bán trùng, Kiến trúc, Component (Adapter), Deployment, 8 UI & Web Demo | Chương 6, `database/schema.sql`, `demo-web/` |
| **Giai đoạn 4** | 02/12 – 05/12 | Kiểm định chéo, hợp nhất Báo cáo cuối kỳ, xuất `.docx`, soạn Slide & tổng duyệt bảo vệ | `03_Bao_Cao_Cuoi_Ky.docx`, `04_Slide_Bao_Ve.pptx` |

---

## 5. TÀI LIỆU THAM KHẢO DỰ KIẾN
1. **QloApps** — Hệ thống quản lý khách sạn và đặt phòng mã nguồn mở (`https://github.com/Qloapps/QloApps` và `https://demo.qloapps.com/`).
2. **Martin Fowler** — *Range Pattern* (`https://martinfowler.com/eaaDev/Range.html`).
3. **Visual Paradigm** — *Include and Extend Use Cases* (`https://blog.visual-paradigm.com/include-and-extend-use-cases/`).
4. **Thư viện Pháp luật** — *Quy định khai báo lưu trú theo Luật Cư trú sửa đổi* (`https://thuvienphapluat.vn/phap-luat/chu-de/khai-bao-luu-tru`).
5. **Craig Larman** — *Applying UML and Patterns: An Introduction to Object-Oriented Analysis and Design and Iterative Development*, 3rd ed.
6. **Scott Ambler** — *Mapping Objects to Relational Databases* (`https://agiledata.org/?p=3101`).
7. **Nielsen Norman Group** — *10 Usability Heuristics for User Interface Design*.
