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
