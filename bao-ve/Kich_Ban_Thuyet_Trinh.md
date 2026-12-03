# KỊCH BẢN THUYẾT TRÌNH BẢO VỆ ĐỒ ÁN 8 (ĐỌC NGUYÊN VĂN)

> **Tổng thời gian thuyết trình Slide:** ~8 – 9 phút (13 slides, súc tích, tập trung đúng trọng tâm).  
> **Lưu ý:** Phần trong dấu ngoặc kép `“...”` là lời đọc nguyên văn. Người thuyết trình chỉ cần nhìn và đọc đúng theo từng slide.

---

## Slide 1 — Trang bìa (~25 giây)
- **Người nói:** **Nguyễn Trí Cường** *(đại diện mở đầu)*
- **Lời đọc:**
  > “Dạ em chào Thầy và Hội đồng. Nhóm chúng em là **Nhóm 8**, hôm nay xin phép trình bày **Đồ án 8: Hệ thống Đặt phòng và Quản lý Khách sạn** thuộc học phần Phân tích Thiết kế Hướng đối tượng.”

---

## Slide 2 — Thành viên & Phân công 5 Cụm Use Case (~35 giây)
- **Người nói:** **Nguyễn Trí Cường**
- **Lời đọc:**
  > “Nhóm em gồm 5 thành viên, mỗi bạn phụ trách xuyên suốt **một cụm Use Case** từ khảo sát, đặc tả, phân tích lớp, thiết kế CSDL cho đến giao diện Web Demo:
  > - Bạn **Đặng Phú Thành** phụ trách Cụm 1: Tìm phòng, Đặt phòng, Khuyến mãi và Hủy phòng.
  > - Em là **Nguyễn Trí Cường** phụ trách Cụm 2: Lễ tân — Check-in, Đổi phòng, Sơ đồ phòng Room Rack và Thông báo lưu trú Công an.
  > - Bạn **Võ Huỳnh Thanh Tâm** phụ trách Cụm 3: Dịch vụ phát sinh Folio, Check-out, Thanh toán và Hóa đơn VAT.
  > - Bạn **Nguyễn Hoài Quân** phụ trách Cụm 4: Buồng phòng và Hồ sơ khách hàng.
  > - Bạn **Lê Anh Kiệt** phụ trách Cụm 5: Giá theo mùa, Báo cáo công suất và Kiến trúc triển khai.”

---

## Slide 3 — Bối cảnh, Khảo sát QloApps & Quy trình Phát triển (~45 giây)
- **Người nói:** **Đặng Phú Thành**
- **Lời đọc:**
  > “Về bối cảnh thực tế, nhóm em khảo sát mô hình khách sạn quy mô vừa gồm **20 phòng (từ P.101 đến P.403)**, **4 hạng phòng** và **13 dịch vụ**. Khách sạn bán phòng qua 3 kênh là Website, OTA và Quầy lễ tân nên rất dễ gặp tình trạng **bán trùng phòng**, phân mảnh lịch trống và sót hạn khai báo lưu trú.
  >
  > Từ việc khảo sát phần mềm mẫu **QloApps**, nhóm kế thừa cách tách Hạng phòng và Phòng vật lý, đồng thời bổ sung thêm Sơ đồ phòng theo ngày (**Room Rack**) và cảnh báo hạn khai báo lưu trú Công an.
  >
  > Nhóm chọn **Quy trình Lặp và Tăng trưởng (Unified Process)** qua 3 vòng lặp thay vì Thác nước, để kiểm chứng sớm bài toán khoảng ngày `DateRange` và chống bán trùng ngay từ vòng lặp đầu tiên.”

---

## Slide 4 — 12 Quy tắc Nghiệp vụ & Yêu cầu Phi chức năng (~45 giây)
- **Người nói:** **Võ Huỳnh Thanh Tâm**
- **Lời đọc:**
  > “Nhóm chuẩn hóa **12 quy tắc nghiệp vụ** và **7 yêu cầu phi chức năng** theo chuẩn ISO/IEC 25010:
  > - Về nghiệp vụ: áp dụng khoảng ngày nửa mở `[a, b)` để khách trả phòng 12 giờ trưa và khách nhận phòng 14 giờ chiều cùng ngày không bị trùng; áp dụng giữ chỗ 15 phút, bậc phí hủy phòng, phụ thu nhận sớm trả muộn, và đặc biệt là **BR-10 theo Luật Cư trú**: khách đến trước 23 giờ phải báo trước 23 giờ, đến từ 23 giờ trở đi báo trước 08 giờ sáng hôm sau.
  > - Về phi chức năng: trọng tâm là **NFR-01 — 0% bán trùng phòng**, đã kiểm thử tải 50 luồng đặt đồng thời vào 1 phòng cuối cùng qua Web, OTA và Quầy: kết quả đúng 1 luồng thành công và 49 luồng bị chặn.”

---

## Slide 5 — Sơ đồ Use Case Tổng quát & Lập luận 3 Quan hệ (~45 giây)
- **Người nói:** **Đặng Phú Thành**
- **Lời đọc:**
  > “Đây là **Sơ đồ Use Case Tổng quát** gồm **8 tác nhân**: 5 tác nhân con người (Khách lẻ, Khách đoàn, Lễ tân, Buồng phòng, Kế toán, Quản lý) và 3 hệ thống ngoài (Cổng thanh toán, Kênh OTA và Cổng Thông báo lưu trú Công an).
  >
  > Nhóm áp dụng chính xác 3 quan hệ UML 2.5.1:
  > - `<<include>>`: *Đặt phòng* và *Đổi phòng* bắt buộc gọi *Kiểm tra phòng trống* để chống bán trùng; không thể dùng `<<extend>>`.
  > - `<<extend>>`: *Áp dụng mã khuyến mãi* chỉ mở rộng tùy chọn vào *Đặt phòng* khi khách có nhập mã; không dùng `<<include>>` vì sẽ ép mọi đơn đều phải có mã.
  > - **Tổng quát hóa**: *Thanh toán* gồm 3 hình thức con là Thẻ, Chuyển khoản và Tiền mặt.”

---

## Slide 6 — Sơ đồ Hoạt động Trọng tâm AD-01 (4 Làn) (~40 giây)
- **Người nói:** **Nguyễn Trí Cường**
- **Lời đọc:**
  > “Đây là **Sơ đồ Hoạt động trọng tâm AD-01** mô tả quy trình xuyên suốt từ Nhận phòng đến Trả phòng trên **4 làn phối hợp**:
  > - **Khách** đến nhận phòng, dùng dịch vụ và thanh toán khi trả phòng.
  > - **Lễ tân** kiểm tra Booking, gán phòng Trống sạch, gửi thông báo lưu trú Công an đúng hạn 23 giờ hoặc 08 giờ và đối soát Folio.
  > - **Buồng phòng** ghi nhận Minibar vào Folio, kiểm phòng lúc Check-out và dọn phòng theo vòng lặp Trống bẩn → Đang dọn → Trống sạch.
  > - **Kế toán** đối soát thanh toán và xuất Hóa đơn VAT.”

---

## Slide 7 — Ba Sơ đồ Tuần tự Cốt lõi (SD-01, SD-02, SD-03) (~40 giây)
- **Người nói:** **Võ Huỳnh Thanh Tâm**
- **Lời đọc:**
  > “Trong Chương 4, nhóm xây dựng 6 sơ đồ tuần tự, trong đó có **3 sơ đồ cốt lõi** hiển thị trên slide:
  > - **SD-01:** Đặt phòng trực tuyến và đặt cọc qua `RoomType.getAvailableCount(range)`.
  > - **SD-02:** Nhận phòng tại quầy qua `Room.isAvailable(range)`, mở `Folio` và gửi thông báo lưu trú qua Adapter Công an.
  > - **SD-03:** Trả phòng, tổng hợp chi phí và phụ thu trên `Folio`, thanh toán đa hình, xuất Hóa đơn VAT và chuyển phòng sang Trống bẩn.
  >
  > Toàn bộ tên lớp và phương thức đều khớp đồng bộ 100% với Sơ đồ Lớp ở Chương 5.”

---

## Slide 8 — Sơ đồ Lớp Phân tích & Thảo luận GRASP (~45 giây)
- **Người nói:** **Nguyễn Trí Cường**
- **Lời đọc:**
  > “Ở Chương 5, Sơ đồ Lớp gồm **17 lớp miền**. Điểm thiết kế quan trọng nhất là tách `Booking` giữ theo hạng phòng `RoomType` để tránh phân mảnh lịch, còn `Stay` mới gán phòng vật lý `Room` lúc Check-in.
  >
  > Về câu hỏi **lớp nào chịu trách nhiệm `isAvailable(range)` theo nguyên lý GRASP Information Expert**:
  > - Ở **giai đoạn Đặt phòng** khi chưa có số phòng cụ thể, `RoomType` là Information Expert qua `getAvailableCount(range)` vì nó nắm tổng phòng hoạt động và các `Booking`.
  > - Ở **giai đoạn Check-in và Đổi phòng**, `Room` là Information Expert qua `Room.isAvailable(range)` vì nó biết trực tiếp trạng thái *Trống sạch* và lịch `Stay` thực tế.”

---

## Slide 9 — Hai Sơ đồ Trạng thái Độc lập: Room & Booking (~40 giây)
- **Người nói:** **Nguyễn Hoài Quân**
- **Lời đọc:**
  > “Nhóm tách riêng **2 sơ đồ trạng thái độc lập** vì khi khách Đổi phòng, `Booking` vẫn giữ nguyên là *Đã nhận phòng* nhưng phòng cũ và phòng mới đổi trạng thái độc lập:
  > - Bên trái là **SMD-01 của Room**: chạy theo vòng lặp *Trống sạch → Có khách → Trống bẩn → Đang dọn → Trống sạch*, có nhánh *Bảo trì* và cấm chuyển thẳng từ *Có khách* sang *Bảo trì*.
  > - Bên phải là **SMD-02 của Booking**: thể hiện rõ 2 sự kiện thời gian bắt buộc là quá **15 phút** chưa đặt cọc sẽ tự hủy, và quá **18:00** ngày nhận phòng mà khách chưa đến sẽ chuyển sang *Không đến (No-show)*.”

---

## Slide 10 — Thiết kế CSDL 3NF & Cơ chế Chống Bán Trùng (~40 giây)
- **Người nói:** **Đặng Phú Thành**
- **Lời đọc:**
  > “Từ Sơ đồ Lớp, nhóm chuyển đổi sang **CSDL Quan hệ chuẩn 3NF gồm 17 bảng** (16 bảng nghiệp vụ và 1 bảng tài khoản khách hàng).
  >
  > Để giải quyết triệt để bài toán chống bán trùng giữa Website, OTA và Quầy lễ tân:
  > - Nhóm dùng điều kiện giao nhau khoảng ngày chuẩn: `req_in < check_out_date AND check_in_date < req_out`.
  > - Kết hợp **khóa 2 lớp trong Transaction ACID**: Lớp 1 khóa dòng trên bảng `room_types` (`FOR UPDATE` / `BEGIN IMMEDIATE`) để tuần tự hóa các kênh đặt cùng lúc, tránh Phantom Read; Lớp 2 khóa chặt ở cấp phòng vật lý trên bảng `stays`.”

---

## Slide 11 — Kiến trúc 3 Tầng, 2 Bộ Adapter & Triển khai (~35 giây)
- **Người nói:** **Lê Anh Kiệt**
- **Lời đọc:**
  > “Hệ thống được tổ chức theo **kiến trúc 3 tầng** tách biệt hoàn toàn lõi Domain ở giữa.
  >
  > Nhằm tuân thủ nguyên lý **Protected Variations** và mẫu **GoF Adapter**, nhóm thiết kế 2 bộ chuyển đổi qua Interface là `OtaChannelAdapter` (cho Agoda/Booking.com) và `PoliceResidenceAdapter` (cho Cổng Công an). Nhờ vậy khi tích hợp thêm kênh OTA mới, **0 dòng code trong lõi Domain bị sửa**.
  >
  > Sơ đồ triển khai bên phải gồm 4 nút giao tiếp qua HTTPS TLS 1.2+: Website Khách, Quầy Lễ tân, Máy chủ Ứng dụng & CSDL và các cổng dịch vụ ngoài.”

---

## Slide 12 — Sản phẩm Web Demo Thực tế (~30 giây)
- **Người nói:** **Lê Anh Kiệt**
- **Lời đọc:**
  > “Từ bản thiết kế trên, nhóm đã hiện thực hóa thành **Web Demo Full-Stack chạy bằng Node.js và SQLite**, tách riêng **Trang Khách (`/`)** và **Cổng Quản lý (`/admin`)** gồm 8 màn hình nghiệp vụ đầy đủ.
  >
  > Nổi bật là **Màn hình 3 — Sơ đồ phòng Room Rack** hiển thị 20 phòng theo ngày với 5 màu trạng thái và **Màn hình 6 — Check-out & Xuất hóa đơn VAT** mà ngay sau đây nhóm sẽ trình diễn trực tiếp.”

---

## Slide 13 — Kết luận, Đánh giá Nhóm & Chuyển sang Demo (~30 giây)
- **Người nói:** **Nguyễn Trí Cường** *(chốt bài & mời Demo)*
- **Lời đọc:**
  > “Tổng kết lại, Nhóm 8 đã hoàn thiện **27 sơ đồ UML**, **17 bảng SQLite chuẩn 3NF**, **Web Demo gồm Trang Khách và 8 màn hình Admin**, cùng bộ kiểm thử tự động đạt **70/70 test pass**.
  >
  > Cả 5 thành viên đều hoàn thành tốt 100% phần việc được giao. Em xin chân thành cảm ơn Thầy và Hội đồng đã lắng nghe. Sau đây nhóm xin phép **chạy Live Web Demo khoảng 5 phút** và sẵn sàng trả lời các câu hỏi vấn đáp ạ.”
