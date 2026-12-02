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
