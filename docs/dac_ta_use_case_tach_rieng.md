# ĐẶC TẢ CHI TIẾT TOÀN BỘ 27 USE CASE (TÁCH RIÊNG TỪNG CHỨC NĂNG — DẠNG BẢNG ĐẦY ĐỦ)

> **Ghi chú:** Tài liệu này đặc tả **đầy đủ toàn bộ các Use Case xuất hiện trên Sơ đồ Use Case Tổng quát (`uml/ch4_uc_tong_quat.puml`) và 5 Sơ đồ Use Case Phân rã (`uml/ch4_uc_cum_1..5.puml`)**, tách riêng từng chức năng độc lập (gồm cả `Sửa đặt phòng` và `Hủy đặt phòng`, các Use Case `<<include>>` / `<<extend>>` / Tổng quát hóa và các Use Case quản trị hệ thống).
> Toàn bộ 27 bảng đặc tả được trình bày đồng nhất theo **form bảng chuẩn Fully Dressed**, trong đó **Luồng sự kiện chính** và **Luồng thay thế / Mở rộng** nằm trực tiếp trong bảng.

---

## Bảng tổng hợp 27 Use Case trên Sơ đồ Hệ thống

| Mục | Mã UC | Tên Use Case (khớp sơ đồ UML) | Phân hệ / Cụm & Thành viên phụ trách | Tác nhân chính |
| :---: | :---: | :--- | :--- | :--- |
| **4.2.1** | `UC-01` | Đăng ký | Khách hàng (Cụm 1) — Đặng Phú Thành | `Khách` (`Khách lẻ`, `Khách đoàn`) |
| **4.2.2** | `UC-02` | Đăng nhập | Khách hàng (Cụm 1) — Đặng Phú Thành | `Khách` (`Khách lẻ`, `Khách đoàn`) |
| **4.2.3** | `UC-03` | Tìm phòng trống | Khách hàng (Cụm 1) — Đặng Phú Thành | `Khách`, `Lễ tân` |
| **4.2.4** | `UC-04` | Đặt phòng | Khách hàng (Cụm 1) — Đặng Phú Thành | `Khách`, `Lễ tân` |
| **4.2.5** | `UC-05` | Kiểm tra phòng trống | Khách hàng (Cụm 1) — Đặng Phú Thành | Hệ thống *(được `<<include>>`)* |
| **4.2.6** | `UC-06` | Áp dụng mã khuyến mãi | Khách hàng (Cụm 1) — Đặng Phú Thành | `Khách`, `Lễ tân` *(mở rộng `<<extend>>`)* |
| **4.2.7** | `UC-07` | Đặt cọc | Khách hàng (Cụm 1) — Đặng Phú Thành | `Khách`, `Lễ tân` *(được `<<include>>`)* |
| **4.2.8** | `UC-08` | Đồng bộ đặt phòng OTA | Khách hàng (Cụm 1) — Đặng Phú Thành | `Kênh bán phòng trực tuyến (OTA)` |
| **4.2.9** | `UC-09` | Sửa đặt phòng | Khách hàng (Cụm 1) — Đặng Phú Thành | `Khách`, `Lễ tân` |
| **4.2.10** | `UC-10` | Hủy đặt phòng | Khách hàng (Cụm 1) — Đặng Phú Thành | `Khách`, `Lễ tân` |
| **4.2.11** | `UC-11` | Xem sơ đồ phòng theo ngày | Lễ tân (Cụm 2) — Nguyễn Trí Cường | `Lễ tân` |
| **4.2.12** | `UC-12` | Nhận phòng | Lễ tân (Cụm 2) — Nguyễn Trí Cường | `Lễ tân` |
| **4.2.13** | `UC-13` | Gửi thông báo lưu trú | Lễ tân (Cụm 2) — Nguyễn Trí Cường | `Lễ tân` *(được `<<include>>`)* |
| **4.2.14** | `UC-14` | Đổi phòng | Lễ tân (Cụm 2) — Nguyễn Trí Cường | `Lễ tân` |
| **4.2.15** | `UC-15` | Ghi nhận dịch vụ phát sinh | Dịch vụ & Thanh toán (Cụm 3) — Võ Huỳnh Thanh Tâm | `Lễ tân`, `Nhân viên buồng phòng` |
| **4.2.16** | `UC-16` | Trả phòng | Dịch vụ & Thanh toán (Cụm 3) — Võ Huỳnh Thanh Tâm | `Lễ tân` |
| **4.2.17** | `UC-17` | Thanh toán | Dịch vụ & Thanh toán (Cụm 3) — Võ Huỳnh Thanh Tâm | `Khách`, `Lễ tân` *(UC cha)* |
| **4.2.18** | `UC-18` | Thanh toán thẻ | Dịch vụ & Thanh toán (Cụm 3) — Võ Huỳnh Thanh Tâm | `Khách`, `Lễ tân` |
| **4.2.19** | `UC-19` | Chuyển khoản | Dịch vụ & Thanh toán (Cụm 3) — Võ Huỳnh Thanh Tâm | `Khách`, `Lễ tân` |
| **4.2.20** | `UC-20` | Tiền mặt | Dịch vụ & Thanh toán (Cụm 3) — Võ Huỳnh Thanh Tâm | `Lễ tân` |
| **4.2.21** | `UC-21` | Xuất hóa đơn | Dịch vụ & Thanh toán (Cụm 3) — Võ Huỳnh Thanh Tâm | `Kế toán` |
| **4.2.22** | `UC-22` | Cập nhật tình trạng buồng phòng | Buồng phòng & Khách (Cụm 4) — Nguyễn Hoài Quân | `Nhân viên buồng phòng` |
| **4.2.23** | `UC-23` | Báo cáo bảo trì phòng | Buồng phòng & Khách (Cụm 4) — Nguyễn Hoài Quân | `Nhân viên buồng phòng` *(mở rộng `<<extend>>`)* |
| **4.2.24** | `UC-24` | Quản lý hồ sơ khách lưu trú | Buồng phòng & Khách (Cụm 4) — Nguyễn Hoài Quân | `Lễ tân`, `Quản lý` |
| **4.2.25** | `UC-25` | Quản lý loại phòng và phòng | Quản lý & Báo cáo (Cụm 5) — Lê Anh Kiệt | `Quản lý` |
| **4.2.26** | `UC-26` | Cấu hình giá theo mùa và cuối tuần | Quản lý & Báo cáo (Cụm 5) — Lê Anh Kiệt | `Quản lý` |
| **4.2.27** | `UC-27` | Xem báo cáo công suất phòng và doanh thu | Quản lý & Báo cáo (Cụm 5) — Lê Anh Kiệt | `Quản lý`, `Kế toán` |

---

## 4.2. Đặc tả chi tiết từng Use Case (`UC-01` → `UC-27`)

### 4.2.1. Đặc tả Use Case: `UC-01` — Đăng ký

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-01` |
| **Tên Use Case** | `Đăng ký` *(khớp với `uml/ch4_uc_tong_quat.puml`)* |
| **Thành viên phụ trách** | Đặng Phú Thành (Cụm 1) |
| **Tác nhân chính (Primary Actor)** | `Khách` (`Khách lẻ`, `Khách đoàn`) |
| **Tác nhân phụ / Hệ thống ngoài** | Không có |
| **Mô tả ngắn gọn** | Cho phép khách hàng tạo tài khoản khách hàng trực tuyến trên website đặt phòng để lưu thông tin định danh (`Guest`), tự động điền thông tin khi đặt phòng và quản lý lịch sử đơn đặt phòng của bản thân. |
| **Tiền điều kiện (Preconditions)** | - Khách hàng đang truy cập Website đặt phòng và chưa đăng nhập vào tài khoản khác.<br>- Kết nối tới hệ thống lưu trữ CSDL (`customer_accounts`, `guests`) hoạt động bình thường. |
| **Hậu điều kiện thành công (Postconditions)** | - Tạo mới bản ghi `CustomerAccount` trong bảng `customer_accounts` với mật khẩu đã được băm (`passwordHash`) an toàn.<br>- Tạo mới bản ghi `Guest` trong bảng `guests` (hoặc liên kết với hồ sơ `Guest` đã tồn tại theo số CCCD/Hộ chiếu/email/SĐT).<br>- Phiên làm việc tự động chuyển sang trạng thái đã đăng nhập (`currentCustomerId`). |
| **Quan hệ Use Case** | - `<<include>>`: Không có.<br>- `<<extend>>`: Không có.<br>- Tổng quát hóa: Không có. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. `Khách` nhấn nút **"Đăng ký"** trên thanh điều hướng Website đặt phòng hoặc trong hộp thoại xác thực.<br>2. Hệ thống hiển thị biểu mẫu đăng ký gồm: Họ và tên, Số điện thoại ($\ge 9$ chữ số), Email, Mật khẩu ($\ge 6$ ký tự), Loại giấy tờ (`CCCD` / `PASSPORT`), Số giấy tờ (tùy chọn bổ sung ngay) và Quốc tịch.<br>3. `Khách` điền đầy đủ thông tin bắt buộc và nhấn **"Đăng ký ngay"**.<br>4. Hệ thống gọi `registerCustomer()` kiểm tra tính hợp lệ từng trường, chuẩn hóa email (chữ thường), số điện thoại và kiểm tra tính duy nhất trong bảng `customer_accounts`.<br>5. Hệ thống băm mật khẩu (`hashPassword`), tạo mới hoặc liên kết bản ghi `Guest` trong bảng `guests`, lưu `CustomerAccount` vào bảng `customer_accounts` trong giao dịch CSDL.<br>6. Hệ thống tự động đăng nhập cho khách hàng, đóng hộp thoại, hiển thị lời chào *"Xin chào [Họ tên]"* và sẵn sàng tự động điền thông tin khách vào biểu mẫu đặt phòng. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **4a. Thiếu thông tin bắt buộc hoặc sai định dạng (email sai cấu trúc, SĐT dưới 9 số, mật khẩu dưới 6 ký tự):**<br>&nbsp;&nbsp;- 4a.1. Hệ thống giữ nguyên dữ liệu khách đã nhập, đánh dấu đỏ trường lỗi và hiển thị thông báo hướng dẫn sửa.<br>- **4b. Email hoặc số điện thoại đã được đăng ký trước đó:**<br>&nbsp;&nbsp;- 4b.1. Hệ thống từ chối tạo trùng tài khoản (HTTP `409 Conflict`), thông báo *"Email hoặc số điện thoại đã tồn tại"* và gợi ý chuyển sang tab **Đăng nhập** (`UC-02`).<br>- **5a. Số CCCD/Hộ chiếu hoặc email khớp với hồ sơ `Guest` chưa có tài khoản trong bảng `guests`:**<br>&nbsp;&nbsp;- 5a.1. Hệ thống liên kết tài khoản mới với hồ sơ `Guest` hiện có để giữ nguyên lịch sử lưu trú trước đây của khách. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-10` *(chuẩn hóa thông tin định danh phục vụ lưu trú)*, `NFR-04` *(mã hóa/băm mật khẩu và bảo vệ dữ liệu cá nhân)*. |

---

### 4.2.2. Đặc tả Use Case: `UC-02` — Đăng nhập

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02` |
| **Tên Use Case** | `Đăng nhập` *(khớp với `uml/ch4_uc_tong_quat.puml`)* |
| **Thành viên phụ trách** | Đặng Phú Thành (Cụm 1) |
| **Tác nhân chính (Primary Actor)** | `Khách` (`Khách lẻ`, `Khách đoàn`) |
| **Tác nhân phụ / Hệ thống ngoài** | Không có |
| **Mô tả ngắn gọn** | Cho phép khách hàng xác thực tài khoản bằng Email hoặc Số điện thoại cùng mật khẩu để truy cập danh sách đơn đặt phòng cá nhân và tự động điền thông tin hồ sơ khi đặt phòng mới. |
| **Tiền điều kiện (Preconditions)** | - Khách hàng đã có tài khoản `CustomerAccount` tồn tại trong bảng `customer_accounts`. |
| **Hậu điều kiện thành công (Postconditions)** | - Thiết lập phiên đăng nhập hợp lệ (`currentCustomerId`) cho tài khoản khách.<br>- Thanh điều hướng hiển thị tên khách hàng, số lượng đơn đặt phòng cá nhân và tự động điền thông tin liên hệ vào biểu mẫu đặt phòng. |
| **Quan hệ Use Case** | - `<<include>>`: Được Use Case `Sửa / Hủy đặt phòng` (`UC-09`, `UC-10`) `<<include>>` khi khách hàng thực hiện tra cứu/thao tác trên đơn đặt phòng trực tuyến của mình.<br>- `<<extend>>`: Không có.<br>- Tổng quát hóa: Không có. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. `Khách` nhấn nút **"Đăng nhập"** trên thanh điều hướng hoặc khi được yêu cầu xác thực tại mục *"Đơn đặt phòng của tôi"*.<br>2. Hệ thống hiển thị biểu mẫu đăng nhập gồm: trường **Email hoặc Số điện thoại** (`identifier`, không tự điền sẵn thông tin nhạy cảm từ trình duyệt) và trường **Mật khẩu**.<br>3. `Khách` nhập Email/SĐT và Mật khẩu, rồi nhấn **"Đăng nhập"**.<br>4. Hệ thống gọi `loginCustomer()` tìm bản ghi `CustomerAccount` khớp theo email (không phân biệt hoa thường) hoặc số điện thoại, sau đó đối chiếu mã băm mật khẩu (`hashPassword`).<br>5. Khi thông tin khớp, hệ thống nạp hồ sơ `Guest` liên kết, cập nhật phiên `currentCustomerId`, đóng hộp thoại và hiển thị thông báo đăng nhập thành công. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **3a. Để trống Email/SĐT hoặc Mật khẩu:**<br>&nbsp;&nbsp;- 3a.1. Hệ thống đánh dấu lỗi tại trường bị thiếu và yêu cầu nhập đầy đủ.<br>- **4a. Tài khoản không tồn tại hoặc sai mật khẩu:**<br>&nbsp;&nbsp;- 4a.1. Hệ thống trả về lỗi `401 Unauthorized` với thông báo *"Email/SĐT hoặc mật khẩu không chính xác"*, giữ nguyên dữ liệu `identifier` để khách kiểm tra và nhập lại.<br>- **5a. Khách nhấn nút "Đăng xuất":**<br>&nbsp;&nbsp;- 5a.1. Hệ thống gọi `logoutCustomer()`, xóa `currentCustomerId` và trả giao diện về trạng thái khách vãng lai. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `NFR-04` *(xác thực người dùng và bảo mật phiên truy cập)*. |

---

### 4.2.3. Đặc tả Use Case: `UC-03` — Tìm phòng trống

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03` |
| **Tên Use Case** | `Tìm phòng trống` *(khớp 100% với `uml/ch4_uc_tong_quat.puml` và `uml/ch4_uc_cum_1.puml`)* |
| **Thành viên phụ trách** | Đặng Phú Thành (Cụm 1) |
| **Tác nhân chính (Primary Actor)** | `Khách` (`Khách lẻ`, `Khách đoàn`) hoặc `Lễ tân` |
| **Tác nhân phụ / Hệ thống ngoài** | Không có |
| **Mô tả ngắn gọn** | Cho phép khách hàng hoặc lễ tân tìm kiếm số lượng phòng còn trống theo từng hạng phòng (`RoomType`) trong khoảng ngày lưu trú dự kiến (`DateRange`), đồng thời xem bảng giá chi tiết từng đêm theo mùa (`Season`) và cuối tuần (`RatePlan`). |
| **Tiền điều kiện (Preconditions)** | - Hệ thống đang hoạt động và có dữ liệu danh mục `RoomType`, `Room`, `RatePlan`, `Season` hợp lệ. |
| **Hậu điều kiện thành công (Postconditions)** | - Hiển thị danh sách các `RoomType` kèm số lượng phòng còn trống (`availableCount`), giá chi tiết từng đêm, tổng tiền phòng dự kiến và mức đặt cọc yêu cầu.<br>- Không làm thay đổi trạng thái dữ liệu trong CSDL. |
| **Quan hệ Use Case** | - `<<include>>`: Không có *(trực tiếp truy vấn logic `Kiểm tra phòng trống`)*.<br>- `<<extend>>`: Không có.<br>- Tổng quát hóa: Không có. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. Tác nhân truy cập màn hình **Tìm & Đặt phòng** (trên Website khách hàng hoặc giao diện Lễ tân).<br>2. Tác nhân chọn ngày nhận phòng ($a$), ngày trả phòng ($b$) tạo thành `DateRange` $[a, b)$, số lượng phòng cần đặt (`roomQuantity`) và số lượng khách (`guestCount`).<br>3. Tác nhân nhấn **"Tìm phòng trống"**. Hệ thống kiểm tra tính hợp lệ của `DateRange`: $a < b$ theo `BR-01` và $a \ge \text{ngày hiện tại}$.<br>4. Với từng `RoomType`, hệ thống tính `availableCount` bằng `getAvailableCount(range)`: tổng số phòng không ở trạng thái `BAO_TRI` trừ đi số phòng đang bị chiếm chỗ bởi các `Booking` (`TAM_GIU` còn hạn, `DA_XAC_NHAN`, `DA_NHAN_PHONG`) có khoảng ngày chồng lấn $(a_1 < b_2) \land (a_2 < b_1)$.<br>5. Hệ thống tính đơn giá từng đêm $d \in [a, b)$ theo mùa (`Season`) và cuối tuần (`RatePlan`) qua `calculatePrice(range, ratePlan)` theo công thức `BR-08`.<br>6. Hệ thống hiển thị danh sách `RoomType` kèm số phòng trống khả dụng, mô tả tiện nghi, bảng giá từng đêm và tổng tiền dự kiến để tác nhân chọn đặt (`UC-04`). |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **3a. Khoảng ngày không hợp lệ ($a \ge b$ hoặc ngày nhận trong quá khứ):**<br>&nbsp;&nbsp;- 3a.1. Hệ thống báo lỗi rõ ràng ở vùng chọn ngày và yêu cầu chọn lại.<br>- **4a. Một hoặc toàn bộ hạng phòng đã hết phòng (`availableCount < roomQuantity`):**<br>&nbsp;&nbsp;- 4a.1. Hệ thống đánh dấu *"Hết phòng"* cho hạng phòng không đủ chỗ; nếu tất cả đều hết, thông báo hết phòng và gợi ý thay đổi khoảng ngày hoặc giảm số phòng.<br>- **4b. Số lượng khách vượt quá sức chứa tối đa của hạng phòng (`maxCapacity * roomQuantity`):**<br>&nbsp;&nbsp;- 4b.1. Hệ thống hiển thị cảnh báo sức chứa để tác nhân tăng số lượng phòng hoặc chọn hạng phòng phù hợp hơn. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-01`, `BR-02`, `BR-03`, `BR-08`. |

---

### 4.2.4. Đặc tả Use Case: `UC-04` — Đặt phòng

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-04` *(tương ứng `UC-01` trọng tâm trong báo cáo gốc)* |
| **Tên Use Case** | `Đặt phòng` *(khớp 100% với `uml/ch4_uc_tong_quat.puml` và `uml/ch4_uc_cum_1.puml`)* |
| **Thành viên phụ trách** | Đặng Phú Thành (Cụm 1) |
| **Tác nhân chính (Primary Actor)** | `Khách` (`Khách lẻ`, `Khách đoàn`) hoặc `Lễ tân` |
| **Tác nhân phụ / Hệ thống ngoài** | `Cổng thanh toán`, `Kênh bán phòng trực tuyến (OTA)` |
| **Mô tả ngắn gọn** | Cho phép khách hàng hoặc lễ tân tạo đơn đặt phòng (`Booking`) giữ chỗ theo loại phòng (`RoomType`) trong khoảng ngày `DateRange`, tùy chọn áp dụng mã khuyến mãi, thực hiện đặt cọc và xác nhận giữ chỗ thành công. |
| **Tiền điều kiện (Preconditions)** | - Tác nhân đã chọn được `RoomType` còn trống từ kết quả `UC-03` (`Tìm phòng trống`) và `RatePlan` hợp lệ.<br>- Kết nối `Cổng thanh toán` sẵn sàng (khi thanh toán trực tuyến). |
| **Hậu điều kiện thành công (Postconditions)** | - Tạo mới `Booking` trong bảng `bookings` ở trạng thái `DA_XAC_NHAN` (`Đã xác nhận`), gắn với `RoomType`, `roomQuantity`, `DateRange` $[a, b)$ và chưa gán cứng `Room` vật lý (`BR-02`).<br>- Ghi nhận giao dịch đặt cọc `Payment` thành công trong bảng `payments`.<br>- Nếu có áp dụng mã khuyến mãi hợp lệ, tăng `usedCount` của `PromotionCode` lên `1`.<br>- Đồng bộ quỹ phòng trống mới lên `Kênh bán phòng trực tuyến (OTA)` qua `IOtaChannelGateway`. |
| **Quan hệ Use Case** | - `<<include>>`: `Kiểm tra phòng trống` (`UC-05`), `Đặt cọc` (`UC-07`); đồng thời được `Đồng bộ đặt phòng OTA` (`UC-08`) `<<include>>` khi tiếp nhận đơn từ kênh OTA.<br>- `<<extend>>`: `Áp dụng mã khuyến mãi` (`UC-06`) tại Extension Point `Áp dụng khuyến mãi` với điều kiện `[Khách có nhập mã khuyến mãi]`. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. Tác nhân chọn hạng phòng (`RoomType`), số lượng phòng (`roomQuantity`) và gói chính sách giá (`RatePlan`).<br>2. Tác nhân nhập thông tin khách đặt (`fullName`, `phone`, `email`, `idNumber` nếu có, ghi chú). *(Nếu đã đăng nhập `UC-02`, hệ thống tự động điền sẵn từ hồ sơ `Guest`)*.<br>3. *(Extension Point: `Áp dụng khuyến mãi`)* Tác nhân bỏ qua bước nhập mã khuyến mãi và tiến hành xác nhận. *(Nếu có nhập/chọn mã khuyến mãi, thực hiện `UC-06`)*.<br>4. Tác nhân nhấn **"Tạo giữ chỗ (15p)"**; hệ thống mở Transaction có khóa dòng (`SELECT ... FOR UPDATE` trên bảng `room_types`) và gọi `<<include>>` **`Kiểm tra phòng trống`** (`UC-05`) lần cuối.<br>5. Hệ thống tạo bản ghi `Booking` ở trạng thái **`Tạm giữ`** (`TAM_GIU`) với hạn giữ chỗ `holdExpiresAt = hiện tại + 15 phút`.<br>6. Hệ thống thực hiện `<<include>>` **`Đặt cọc`** (`UC-07`) để thu khoản tiền đặt cọc (**30%** hoặc **100%** tùy `RatePlan` theo `BR-03`).<br>7. Khi đặt cọc thành công, hệ thống gọi `Booking.confirmDeposit()` chuyển `Booking` từ **`Tạm giữ`** sang **`Đã xác nhận`** (`DA_XAC_NHAN`), cấp mã `bookingCode` cho khách và đồng bộ quỹ phòng trống lên `Kênh bán phòng trực tuyến (OTA)`. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **3a. Khách có nhập hoặc chọn mã khuyến mãi (`<<extend>>` `UC-06`):**<br>&nbsp;&nbsp;- 3a.1. Tại Extension Point `Áp dụng khuyến mãi`, hệ thống gọi `UC-06` (`Áp dụng mã khuyến mãi`) để kiểm tra và cập nhật lại tổng tiền cùng tiền đặt cọc.<br>- **4a. Hết phòng trống do xung đột đồng thời giữa Website, OTA và Lễ tân (`NFR-01`):**<br>&nbsp;&nbsp;- 4a.1. Khi khóa dòng `SELECT ... FOR UPDATE`, nếu quỹ phòng khả dụng không còn đủ `roomQuantity`, hệ thống hủy giao dịch (`ROLLBACK`), thông báo hết phòng và gợi ý chọn hạng phòng/ngày khác.<br>- **6a. Thanh toán đặt cọc thất bại hoặc quá thời hạn giữ chỗ 15 phút:**<br>&nbsp;&nbsp;- 6a.1. Nếu chưa quá 15 phút: `Booking` giữ ở trạng thái **`Tạm giữ`** để khách thử thanh toán lại.<br>&nbsp;&nbsp;- 6a.2. Nếu quá 15 phút (`holdExpiresAt`): hệ thống tự động chuyển `Booking` sang **`Đã hủy`** (`DA_HUY`) và giải phóng quỹ phòng. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-01`, `BR-02`, `BR-03`, `BR-08`, `BR-09`, `NFR-01`. |

---

### 4.2.5. Đặc tả Use Case: `UC-05` — Kiểm tra phòng trống

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05` |
| **Tên Use Case** | `Kiểm tra phòng trống` *(khớp 100% với `uml/ch4_uc_tong_quat.puml`, `ch4_uc_cum_1.puml` và `ch4_uc_cum_2.puml`)* |
| **Thành viên phụ trách** | Đặng Phú Thành (Cụm 1) |
| **Tác nhân chính (Primary Actor)** | Hệ thống *(Use Case dùng chung bắt buộc, được `<<include>>` bởi `Đặt phòng`, `Sửa đặt phòng` và `Đổi phòng`)* |
| **Tác nhân phụ / Hệ thống ngoài** | Không có |
| **Mô tả ngắn gọn** | Thực hiện thuật toán kiểm tra chồng lấn khoảng ngày $[a_1, b_1) \cap [a_2, b_2)$ theo chuẩn nửa mở `DateRange` và khóa đồng thời trong CSDL để xác định chính xác quỹ phòng trống theo loại phòng (`RoomType`) hoặc tính sẵn sàng của phòng vật lý cụ thể (`Room`). |
| **Tiền điều kiện (Preconditions)** | - Có đầu vào `range: DateRange` ($a < b$), `roomTypeId` (hoặc `roomId`), `roomQuantity` và tùy chọn `excludeBookingId` (khi sửa đặt phòng). |
| **Hậu điều kiện thành công (Postconditions)** | - Trả về kết quả định lượng chính xác: `availableCount` (số phòng trống theo `RoomType`) hoặc `isAvailable: Boolean` (cho `Room` cụ thể), đảm bảo không xảy ra bán trùng phòng (`NFR-01`). |
| **Quan hệ Use Case** | - Là Use Case con được **`Đặt phòng`** (`UC-04`), **`Sửa đặt phòng`** (`UC-09`) và **`Đổi phòng`** (`UC-14`) gọi thông qua quan hệ bắt buộc **`<<include>>`**. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. Use Case cha (`Đặt phòng`, `Sửa đặt phòng` hoặc `Đổi phòng`) truyền tham số `range: DateRange` $[a, b)$, `roomTypeId` (hoặc `roomId`) và `roomQuantity`.<br>2. Hệ thống xác thực `DateRange`: kiểm tra `startDate < endDate` theo `BR-01`.<br>3. Trong trường hợp kiểm tra theo hạng phòng (`RoomType.getAvailableCount(range)`):<br>&nbsp;&nbsp;- Đếm tổng số `Room` thuộc `RoomType` có `status != 'BAO_TRI'` (`totalActiveRooms`).<br>&nbsp;&nbsp;- Truy vấn các `Booking` cùng `RoomType` có trạng thái `TAM_GIU` (chưa quá hạn 15 phút), `DA_XAC_NHAN`, `DA_NHAN_PHONG` (loại trừ `excludeBookingId` nếu đang sửa đơn) thỏa điều kiện chồng lấn $(a_1 < b_2) \land (a_2 < b_1)$.<br>&nbsp;&nbsp;- Tính `availableCount = totalActiveRooms - tổng(roomQuantity đã giữ)` và kiểm tra `availableCount >= roomQuantity`.<br>4. Trong trường hợp kiểm tra phòng vật lý cụ thể (`Room.isAvailable(range)` khi Nhận phòng hoặc Đổi phòng):<br>&nbsp;&nbsp;- Kiểm tra `Room.status == 'TRONG_SACH'` (`BR-11`) và không có `Stay` đang hoạt động nào khác trên phòng đó có khoảng ngày chồng lấn $(a_1 < b_2) \land (a_2 < b_1)$.<br>5. Hệ thống trả về kết quả khả dụng cho Use Case cha tiếp tục xử lý. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **2a. Khoảng ngày truyền vào không hợp lệ ($a \ge b$):**<br>&nbsp;&nbsp;- 2a.1. Ném lỗi nghiệp vụ `INVALID_DATE_RANGE` về Use Case cha.<br>- **3a. Check-out và Check-in diễn ra cùng một ngày ($b_1 == a_2$ hoặc $b_2 == a_1$):**<br>&nbsp;&nbsp;- 3a.1. Do áp dụng khoảng nửa mở $[a, b)$ (`BR-01`), điều kiện $(a_1 < b_2) \land (a_2 < b_1)$ cho kết quả `false` (không chồng lấn), cho phép khách mới nhận phòng ngay trong ngày khách cũ trả phòng.<br>- **3b. Số phòng trống không đủ (`availableCount < roomQuantity`) hoặc `Room` đã có người khác giữ/đang dọn:**<br>&nbsp;&nbsp;- 3b.1. Trả về kết quả không đủ phòng trống để Use Case cha hủy giao dịch (`ROLLBACK`) và thông báo người dùng. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-01`, `BR-02`, `BR-11`, `NFR-01`. |

---

### 4.2.6. Đặc tả Use Case: `UC-06` — Áp dụng mã khuyến mãi

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-06` |
| **Tên Use Case** | `Áp dụng mã khuyến mãi` *(khớp 100% với `uml/ch4_uc_tong_quat.puml` và `ch4_uc_cum_1.puml`)* |
| **Thành viên phụ trách** | Đặng Phú Thành (Cụm 1) |
| **Tác nhân chính (Primary Actor)** | `Khách` (`Khách lẻ`, `Khách đoàn`) hoặc `Lễ tân` |
| **Tác nhân phụ / Hệ thống ngoài** | Không có |
| **Mô tả ngắn gọn** | Cho phép tác nhân chọn hoặc nhập mã khuyến mãi (`PromotionCode`) trong quá trình đặt phòng để kiểm tra điều kiện áp dụng (thời hạn, số lượt sử dụng, giá trị đơn tối thiểu) và tự động giảm trừ tiền phòng cùng số tiền đặt cọc. |
| **Tiền điều kiện (Preconditions)** | - Tác nhân đang ở bước nhập thông tin đặt phòng trong Use Case `Đặt phòng` (`UC-04`) và đã có tổng tiền phòng gốc (`baseTotal`) từ `DateRange`, `RoomType`, `RatePlan`.<br>- Điều kiện mở rộng được thỏa: `[Khách có nhập mã khuyến mãi]`. |
| **Hậu điều kiện thành công (Postconditions)** | - Cập nhật `discountAmount` vào báo giá hiển thị (`Quote`) và vào bản ghi `Booking` khi xác nhận đặt phòng.<br>- Tổng tiền sau giảm `finalTotal = max(0, baseTotal - discountAmount)` và tiền đặt cọc `depositAmount` được tính lại tương ứng.<br>- Khi `Booking` được tạo thành công, tăng `usedCount` của `PromotionCode` thêm `1`. |
| **Quan hệ Use Case** | - Là Use Case mở rộng (**`<<extend>>`**) cho **`Đặt phòng`** (`UC-04`) tại Extension Point `Áp dụng khuyến mãi` với điều kiện `[Khách có nhập mã khuyến mãi]`. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. Tại Extension Point `Áp dụng khuyến mãi` của `UC-04`, tác nhân nhấn vào ô **Mã khuyến mãi** (hoặc nút **"Áp dụng mã KM"** khi ô trống) để xem danh sách ưu đãi khả dụng, hoặc gõ trực tiếp mã (VD: `WELCOME10`, `VIP20`, `GIAM200K`).<br>2. Tác nhân chọn một mã từ danh sách gợi ý hoặc nhấn **"Áp dụng mã KM"** sau khi nhập mã.<br>3. Hệ thống chuẩn hóa mã (in hoa, bỏ khoảng trắng) và gọi `PricingEngine.validatePromotion(code, range, baseTotal, bookingDate)` để kiểm tra:<br>&nbsp;&nbsp;- Mã tồn tại trong bảng `promotions`.<br>&nbsp;&nbsp;- Ngày đặt phòng và ngày nhận phòng nằm trong `validPeriod` (`startDate` $\le d <$ `endDate`).<br>&nbsp;&nbsp;- Số lượt còn hiệu lực (`usedCount < maxUsage`).<br>&nbsp;&nbsp;- Giá trị đơn gốc đạt ngưỡng tối thiểu (`baseTotal >= minBookingAmount`).<br>4. Hệ thống gọi `calculateDiscount(promo, baseTotal)` tính số tiền được giảm theo loại `PERCENT` (%) hoặc `FIXED` (số tiền cố định, không vượt quá `baseTotal`).<br>5. Hệ thống hiển thị dòng giảm giá chi tiết, cập nhật lại **Tổng cộng sau giảm** và **Tiền đặt cọc cần thanh toán**, đồng thời hiện thông báo áp dụng mã thành công. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **3a. Mã khuyến mãi không tồn tại (`PROMO_NOT_FOUND`):**<br>&nbsp;&nbsp;- 3a.1. Hệ thống báo lỗi mã không tồn tại, giữ nguyên `discountAmount = 0` và cho phép chọn/nhập mã khác.<br>- **3b. Mã khuyến mãi đã hết hạn (`PROMO_EXPIRED`, VD: `EXPIRED2025`):**<br>&nbsp;&nbsp;- 3b.1. Hệ thống thông báo rõ khoảng thời gian hiệu lực đã hết, không áp dụng giảm giá.<br>- **3c. Mã khuyến mãi đã hết lượt sử dụng (`PROMO_MAX_USAGE_REACHED`, VD: `SOLDOUT50`):**<br>&nbsp;&nbsp;- 3c.1. Hệ thống thông báo mã đã dùng hết lượt (`usedCount/maxUsage`).<br>- **3d. Tổng tiền đặt phòng chưa đạt giá trị tối thiểu (`PROMO_MIN_AMOUNT_NOT_MET`, VD: `VIP20` yêu cầu từ `2.000.000 VNĐ`):**<br>&nbsp;&nbsp;- 3d.1. Hệ thống thông báo mức giá trị đơn tối thiểu cần đạt để dùng mã và giữ nguyên giá gốc.<br>- **5a. Tác nhân bấm "Bỏ mã" sau khi đã áp dụng:**<br>&nbsp;&nbsp;- 5a.1. Hệ thống xóa mã khuyến mãi khỏi phiên đặt phòng, đưa `discountAmount = 0` và tính lại báo giá gốc. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-03`, `BR-08`, `BR-09`. |

---

### 4.2.7. Đặc tả Use Case: `UC-07` — Đặt cọc

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-07` |
| **Tên Use Case** | `Đặt cọc` *(khớp 100% với `uml/ch4_uc_tong_quat.puml`)* |
| **Thành viên phụ trách** | Đặng Phú Thành (Cụm 1) |
| **Tác nhân chính (Primary Actor)** | `Khách` (`Khách lẻ`, `Khách đoàn`) hoặc `Lễ tân` *(được gọi từ `Đặt phòng`)* |
| **Tác nhân phụ / Hệ thống ngoài** | `Cổng thanh toán` *(gián tiếp thông qua `Thanh toán`)* |
| **Mô tả ngắn gọn** | Thực hiện thu khoản tiền đặt cọc giữ chỗ cho đơn `Booking` đang ở trạng thái `Tạm giữ` (theo tỷ lệ của `RatePlan`) và xác nhận chuyển đơn đặt phòng sang trạng thái `Đã xác nhận`. |
| **Tiền điều kiện (Preconditions)** | - Đã có `Booking` được tạo ở trạng thái **`Tạm giữ`** (`TAM_GIU`) và chưa quá thời hạn giữ chỗ `holdExpiresAt` (15 phút).<br>- Số tiền đặt cọc `depositAmount` đã được tính theo `RatePlan.depositPercent` (**30%** với gói tiêu chuẩn hoặc **100%** với gói không hoàn hủy theo `BR-03`). |
| **Hậu điều kiện thành công (Postconditions)** | - Ghi nhận 01 giao dịch `Payment` thành công (`status = SUCCEEDED`, `amount = depositAmount`) trong bảng `payments`.<br>- `Booking` chuyển từ `Tạm giữ` (`TAM_GIU`) sang `Đã xác nhận` (`DA_XAC_NHAN`).<br>- Khi khách nhận phòng (`UC-12`), khoản tiền cọc này sẽ được khấu trừ trực tiếp vào `Folio.depositDeducted`. |
| **Quan hệ Use Case** | - Được **`Đặt phòng`** (`UC-04`) gọi qua quan hệ **`<<include>>`**.<br>- Gọi **`Thanh toán`** (`UC-17`) qua quan hệ **`<<include>>`**. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. Sau khi tạo `Booking` ở trạng thái **`Tạm giữ`** (`TAM_GIU`), hệ thống hiển thị thông tin tóm tắt đơn đặt phòng, đồng hồ đếm ngược 15 phút (`holdExpiresAt`) và số tiền đặt cọc cần thanh toán (`depositAmount`).<br>2. Tác nhân chọn phương thức thanh toán đặt cọc (`Thanh toán thẻ`, `Chuyển khoản` trực tuyến; hoặc `Tiền mặt` nếu Lễ tân thu tại quầy).<br>3. Hệ thống thực hiện `<<include>>` **`Thanh toán`** (`UC-17`) cho số tiền `depositAmount`.<br>4. Khi giao dịch thanh toán trả về thành công kèm mã tham chiếu (`transactionRef`), hệ thống gọi `Booking.confirmDeposit()`, cập nhật trạng thái `Booking` sang **`Đã xác nhận`** (`DA_XAC_NHAN`) trong bảng `bookings` và lưu bản ghi `Payment` vào bảng `payments`.<br>5. Hệ thống hiển thị thông báo đặt cọc thành công kèm mã đặt phòng `bookingCode` và gửi email/SMS xác nhận cho khách. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **3a. Thanh toán đặt cọc bị lỗi hoặc bị hủy giữa chừng:**<br>&nbsp;&nbsp;- 3a.1. Hệ thống ghi nhận bản ghi `Payment` ở trạng thái thất bại (`FAILED`), giữ nguyên `Booking` ở trạng thái **`Tạm giữ`** (nếu vẫn còn trong hạn 15 phút) và cho phép tác nhân thử thanh toán lại hoặc đổi phương thức khác.<br>- **3b. Đơn đặt giữ chỗ đã quá hạn 15 phút (`now > holdExpiresAt`):**<br>&nbsp;&nbsp;- 3b.1. Hệ thống từ chối thanh toán đặt cọc, tự động chuyển `Booking` sang **`Đã hủy`** (`DA_HUY`) và giải phóng quỹ phòng cho khách khác. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-03`, `BR-12`. |

---

### 4.2.8. Đặc tả Use Case: `UC-08` — Đồng bộ đặt phòng OTA

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-08` |
| **Tên Use Case** | `Đồng bộ đặt phòng OTA` *(khớp 100% với `uml/ch4_uc_tong_quat.puml` và `ch4_uc_cum_1.puml`)* |
| **Thành viên phụ trách** | Đặng Phú Thành (Cụm 1) |
| **Tác nhân chính (Primary Actor)** | `Kênh bán phòng trực tuyến (OTA)` *(Agoda, Booking.com, Traveloka... thông qua `OtaChannelAdapter` / `IOtaChannelGateway`)* |
| **Tác nhân phụ / Hệ thống ngoài** | Không có |
| **Mô tả ngắn gọn** | Tiếp nhận đơn đặt phòng từ các kênh bán phòng trực tuyến (OTA) đẩy về thông qua bộ chuyển đổi `OtaChannelAdapter`, kiểm tra và tạo `Booking` chống bán trùng với Website/Lễ tân, đồng thời đẩy tồn kho phòng trống mới nhất ngược lên các kênh OTA. |
| **Tiền điều kiện (Preconditions)** | - Bộ kết nối `OtaChannelAdapter` (`IOtaChannelGateway`) đang hoạt động và ánh xạ đúng mã `RoomType` giữa OTA và hệ thống khách sạn.<br>- Dữ liệu đơn từ OTA hợp lệ (`externalBookingRef`, `roomTypeId`, `DateRange`, `roomQuantity`, thông tin khách). |
| **Hậu điều kiện thành công (Postconditions)** | - Tạo mới `Booking` trong bảng `bookings` với `sourceChannel = 'OTA'`, trạng thái `DA_XAC_NHAN` (nếu OTA đã thu hộ/xác nhận) hoặc `TAM_GIU`.<br>- Đẩy nhật ký đồng bộ quỹ phòng trống mới nhất lên các kênh OTA thông qua `OtaChannelAdapter.pushInventoryUpdate()`.<br>- Nếu quỹ phòng đã bị đặt hết bởi Website hoặc Lễ tân tại cùng thời điểm, từ chối nhận đơn OTA (HTTP `409 Conflict`) để chống Overbooking (`NFR-01`). |
| **Quan hệ Use Case** | - `<<include>>`: `Đặt phòng` (`UC-04`) — tiếp nhận và lưu đơn đặt phòng theo cùng cơ chế khóa giao dịch (`SELECT ... FOR UPDATE`) và kiểm tra `DateRange`.<br>- `<<extend>>`: Không có. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. `Kênh bán phòng trực tuyến (OTA)` gửi webhook/yêu cầu đồng bộ đơn đặt phòng mới kèm `externalBookingRef`, `channelName` (Agoda/Booking.com), `roomTypeId`, `DateRange` $[a, b)$, `roomQuantity` và thông tin `Guest`.<br>2. Hệ thống tiếp nhận qua `OtaChannelAdapter.parseIncomingBooking()` để chuẩn hóa dữ liệu đầu vào về mô hình miền nội bộ (`DateRange`, `RoomType`, `Guest`).<br>3. Hệ thống gọi `<<include>>` **`Đặt phòng`** (`UC-04`) trong giao dịch nguyên tử có khóa dòng (`SELECT ... FOR UPDATE`) trên bảng `room_types` để kiểm tra quỹ phòng trống theo công thức $(a_1 < b_2) \land (a_2 < b_1)$.<br>4. Khi còn đủ phòng trống, hệ thống lưu bản ghi `Booking` (gắn `sourceChannel = 'OTA'`, `externalRef`) và hồ sơ `Guest` vào CSDL.<br>5. Hệ thống gọi `OtaChannelAdapter.pushInventoryUpdate()` gửi cập nhật số lượng phòng trống mới nhất cho khoảng ngày $[a, b)$ lên tất cả kênh OTA liên kết.<br>6. Hệ thống trả về mã xác nhận đồng bộ thành công (`201 Created`) kèm `bookingCode` nội bộ cho kênh OTA. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **3a. Xung đột đồng thời hoặc hết quỹ phòng trống (`NFR-01` Anti-Overbooking):**<br>&nbsp;&nbsp;- 3a.1. Nếu Website hoặc Lễ tân vừa giữ/đặt xong phòng cuối cùng ngay trước khi yêu cầu OTA tới bước khóa dòng, hệ thống từ chối đơn OTA (`409 Conflict` — `OVERBOOKING_PREVENTED`), không ghi `Booking` trùng và đẩy ngay tồn kho `0 phòng` lên kênh OTA.<br>- **2a. Dữ liệu từ OTA sai định dạng ngày hoặc `externalBookingRef` bị gửi trùng lặp:**<br>&nbsp;&nbsp;- 2a.1. Hệ thống từ chối tạo đơn trùng (idempotency check) và trả mã lỗi chuẩn về cổng OTA để ghi log xử lý. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-01`, `BR-02`, `NFR-01` *(chống bán trùng phòng đa kênh Website – OTA – Quầy lễ tân)*. |

---

### 4.2.9. Đặc tả Use Case: `UC-09` — Sửa đặt phòng

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-09` *(tách riêng từ `Sửa / Hủy đặt phòng` — `UC-02` trong báo cáo gốc)* |
| **Tên Use Case** | `Sửa đặt phòng` *(thuộc `Sửa / Hủy đặt phòng` trên `uml/ch4_uc_tong_quat.puml` và `ch4_uc_cum_1.puml`)* |
| **Thành viên phụ trách** | Đặng Phú Thành (Cụm 1) |
| **Tác nhân chính (Primary Actor)** | `Khách` (`Khách lẻ`, `Khách đoàn`) hoặc `Lễ tân` |
| **Tác nhân phụ / Hệ thống ngoài** | `Cổng thanh toán`, `Kênh bán phòng trực tuyến (OTA)` |
| **Mô tả ngắn gọn** | Cho phép khách hàng (sau khi đăng nhập hoặc tra cứu xác thực) hoặc lễ tân thay đổi thông tin đơn đặt phòng hiện có (ngày nhận/trả phòng `DateRange`, hạng phòng `RoomType`, số lượng phòng `roomQuantity`, ghi chú), kiểm tra lại quỹ phòng trống (loại trừ chính đơn đang sửa) và cập nhật chênh lệch chi phí. |
| **Tiền điều kiện (Preconditions)** | - Tồn tại bản ghi `Booking` hợp lệ với mã `bookingCode`.<br>- Đơn đặt phòng đang ở trạng thái `Tạm giữ` (`TAM_GIU`) hoặc `Đã xác nhận` (`DA_XAC_NHAN`), chưa nhận phòng (`DA_NHAN_PHONG`) và chưa bị hủy (`DA_HUY`, `KHONG_DEN`).<br>- Nếu là `Khách` thao tác trực tuyến trên tài khoản: đã thực hiện `Đăng nhập` (`UC-02`). |
| **Hậu điều kiện thành công (Postconditions)** | - Cập nhật `DateRange`, `RoomType`, `roomQuantity`, `totalRoomCharge`, `discountAmount` và `depositAmount` mới cho `Booking` trong bảng `bookings`.<br>- Nếu phát sinh tăng tiền cọc và khách thanh toán bổ sung, ghi nhận thêm `Payment` thành công.<br>- Đồng bộ chênh lệch tồn kho của lịch cũ và lịch mới lên `Kênh bán phòng trực tuyến (OTA)`. |
| **Quan hệ Use Case** | - `<<include>>`: `Đăng nhập` (`UC-02` — khi khách tự thao tác qua tài khoản trực tuyến), `Kiểm tra phòng trống` (`UC-05`), và `Thanh toán` (`UC-17` — nếu phát sinh thu thêm tiền cọc).<br>- `<<extend>>`: Không có. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. Tác nhân mở mục quản lý đặt phòng (hoặc `Khách` vào tab **"Đơn đặt phòng của tôi"** sau khi `<<include>>` `Đăng nhập` `UC-02`) và chọn đơn `Booking` cần sửa.<br>2. Hệ thống hiển thị thông tin đơn hiện tại: `RoomType`, `DateRange` $[a, b)$, `roomQuantity`, `RatePlan`, tổng tiền và tiền cọc đã đóng.<br>3. Tác nhân chọn **"Sửa đặt phòng"**, nhập khoảng ngày mới `newRange` $[a', b')$, hạng phòng mới `newRoomType` hoặc số lượng phòng mới `newRoomQuantity`.<br>4. Hệ thống thực hiện `<<include>>` **`Kiểm tra phòng trống`** (`UC-05`) trong Transaction có khóa dòng `SELECT ... FOR UPDATE` trên bảng `room_types`, **loại trừ chính `bookingId` đang sửa** khỏi tập đơn chiếm chỗ.<br>5. Khi quỹ phòng còn đủ `newRoomQuantity`, hệ thống tính lại đơn giá từng đêm theo `Season` và `RatePlan` (`BR-08`), áp dụng lại mã khuyến mãi (nếu còn thỏa điều kiện `minBookingAmount`/`validPeriod`) và hiển thị bảng đối chiếu trước/sau.<br>6. Tác nhân xác nhận lưu thay đổi; hệ thống cập nhật `Booking` trong bảng `bookings`, ghi `Audit Log`, thông báo xác nhận cho khách và đồng bộ quỹ phòng lên `Kênh bán phòng trực tuyến (OTA)`. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **1a. Đơn đặt phòng đã Check-in (`DA_NHAN_PHONG`), đã hủy (`DA_HUY`) hoặc `No-show` (`KHONG_DEN`):**<br>&nbsp;&nbsp;- 1a.1. Hệ thống từ chối sửa đặt phòng và thông báo trạng thái hiện tại của đơn *(nếu đã nhận phòng thì hướng dẫn Lễ tân dùng `UC-14` Đổi phòng)*.<br>- **4a. Hết phòng trống cho ngày hoặc hạng phòng mới:**<br>&nbsp;&nbsp;- 4a.1. Hệ thống hủy giao dịch sửa (`ROLLBACK`), thông báo không đủ phòng trống cho lịch mới và **giữ nguyên hoàn toàn thông tin `Booking` cũ**.<br>- **5a. Phát sinh tăng tiền cọc do nâng hạng hoặc tăng số đêm/số phòng:**<br>&nbsp;&nbsp;- 5a.1. Hệ thống yêu cầu thanh toán phần chênh lệch đặt cọc thông qua `<<include>>` **`Thanh toán`** (`UC-17`) trước khi hoàn tất lưu thay đổi.<br>&nbsp;&nbsp;- 5a.2. Nếu tổng tiền mới giảm xuống thấp hơn tiền cọc đã đóng, phần cọc dư được bảo lưu để khấu trừ khi khách trả phòng (`UC-16`). |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-01`, `BR-02`, `BR-03`, `BR-08`, `BR-09`, `NFR-01`. |

---

### 4.2.10. Đặc tả Use Case: `UC-10` — Hủy đặt phòng

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-10` *(tách riêng từ `Sửa / Hủy đặt phòng` — `UC-02` trong báo cáo gốc)* |
| **Tên Use Case** | `Hủy đặt phòng` *(thuộc `Sửa / Hủy đặt phòng` trên `uml/ch4_uc_tong_quat.puml` và `ch4_uc_cum_1.puml`)* |
| **Thành viên phụ trách** | Đặng Phú Thành (Cụm 1) |
| **Tác nhân chính (Primary Actor)** | `Khách` (`Khách lẻ`, `Khách đoàn`) hoặc `Lễ tân` |
| **Tác nhân phụ / Hệ thống ngoài** | `Cổng thanh toán`, `Kênh bán phòng trực tuyến (OTA)` |
| **Mô tả ngắn gọn** | Cho phép khách hàng hoặc lễ tân hủy đơn đặt phòng, tự động tính phí hủy và số tiền hoàn lại theo số ngày báo trước và gói chính sách giá (`BR-04`), gửi yêu cầu hoàn tiền (nếu có), giải phóng quỹ phòng và đồng bộ lên OTA; đồng thời xử lý đánh dấu `No-show` khi quá 18:00 ngày Check-in (`BR-05`). |
| **Tiền điều kiện (Preconditions)** | - Tồn tại bản ghi `Booking` hợp lệ với mã `bookingCode`.<br>- Đơn đang ở trạng thái `Tạm giữ` (`TAM_GIU`) hoặc `Đã xác nhận` (`DA_XAC_NHAN`).<br>- Nếu là `Khách` tự hủy trên tài khoản trực tuyến: đã thực hiện `Đăng nhập` (`UC-02`). |
| **Hậu điều kiện thành công (Postconditions)** | - `Booking` chuyển sang trạng thái `Đã hủy` (`DA_HUY`) hoặc `Không đến` (`KHONG_DEN` đối với nhánh No-show).<br>- Lưu giá trị phí hủy (`cancellationFee`), lý do hủy và giao dịch hoàn tiền (nếu số tiền hoàn $> 0$).<br>- Quỹ phòng của `RoomType` được giải phóng ngay và đồng bộ lên `Kênh bán phòng trực tuyến (OTA)`. |
| **Quan hệ Use Case** | - `<<include>>`: `Đăng nhập` (`UC-02` — khi khách tự thao tác qua tài khoản trực tuyến), `Thanh toán` (`UC-17` — khi hoàn tiền cọc qua cổng thanh toán).<br>- `<<extend>>`: Không có. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. Tác nhân tra cứu đơn đặt phòng (qua `bookingCode` + email/SĐT, từ tài khoản đã `<<include>>` `Đăng nhập` `UC-02`, hoặc trực tiếp trên màn hình Lễ tân).<br>2. Hệ thống hiển thị chi tiết `Booking`: hạng phòng, `DateRange`, tổng tiền, tiền cọc đã đóng (`depositAmount`), chính sách hoàn hủy (`RatePlan.isRefundable`) và trạng thái.<br>3. Tác nhân chọn **"Hủy đặt phòng"** và nhập lý do hủy (tùy chọn).<br>4. Hệ thống tính số ngày báo trước $D = \text{startDate} - \text{ngày hiện tại}$ và gọi `Booking.cancel(cancelDate)` theo `BR-04`: với gói cho phép hoàn hủy (`isRefundable == true`) và $D \ge 7$ ngày thì phí hủy = **0%** (hoàn **100%** tiền cọc).<br>5. Hệ thống hiển thị bảng tóm tắt phí hủy và số tiền hoàn trả dự kiến để tác nhân xác nhận.<br>6. Tác nhân xác nhận hủy đơn đặt phòng.<br>7. Hệ thống cập nhật `Booking` sang **`Đã hủy`** (`DA_HUY`), giải phóng quỹ phòng cho `RoomType`, thực hiện hoàn tiền cọc qua `Cổng thanh toán` (nếu số tiền hoàn $> 0$), lưu `Audit Log` và đồng bộ quỹ phòng lên `Kênh bán phòng trực tuyến (OTA)`.<br>8. Hệ thống thông báo hủy thành công và gửi biên nhận hủy/hoàn tiền cho khách. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **1a. Đơn không tìm thấy hoặc không đủ điều kiện hủy (`DA_NHAN_PHONG`, `DA_TRA_PHONG`, `DA_HUY`, `KHONG_DEN`):**<br>&nbsp;&nbsp;- 1a.1. Hệ thống từ chối thao tác và thông báo trạng thái thực tế của đơn.<br>- **4a. Hủy đặt phòng theo các bậc phí hủy khác hoặc gói không hoàn hủy (`BR-04`):**<br>&nbsp;&nbsp;- 4a.1. Nếu $3 \le D < 7$ ngày: phí hủy **50%** tiền cọc, hoàn trả **50%** tiền cọc còn lại.<br>&nbsp;&nbsp;- 4a.2. Nếu $D < 3$ ngày: phí hủy **100%** tiền cọc (hoàn `0 VNĐ`).<br>&nbsp;&nbsp;- 4a.3. Nếu `RatePlan.isRefundable == false` hoặc đơn đang ở trạng thái `Tạm giữ` (chưa đóng cọc): không hoàn tiền (`0 VNĐ`).<br>- **7a. Lỗi kết nối `Cổng thanh toán` khi hoàn tiền tự động:**<br>&nbsp;&nbsp;- 7a.1. Hệ thống vẫn hoàn tất chuyển `Booking` sang `Đã hủy` để giải phóng phòng kịp thời, ghi nhận giao dịch hoàn tiền ở trạng thái `Chờ xử lý` và cảnh báo cho `Kế toán` xử lý thủ công.<br>- **Ngoại lệ hệ thống — Quét quá hạn giữ phòng `No-show` (`BR-05`):**<br>&nbsp;&nbsp;- Sau **18:00** ngày Check-in mà đơn `Đã xác nhận` vẫn chưa nhận phòng (và không có ghi chú báo đến muộn), hệ thống/Lễ tân gọi `Booking.markNoShow()` chuyển đơn sang **`Không đến`** (`KHONG_DEN`), giữ lại 100% tiền cọc và giải phóng quỹ phòng. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-01`, `BR-03`, `BR-04`, `BR-05`, `BR-08`. |

---

### 4.2.11. Đặc tả Use Case: `UC-11` — Xem sơ đồ phòng theo ngày

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-11` |
| **Tên Use Case** | `Xem sơ đồ phòng theo ngày` *(khớp với `uml/ch4_uc_cum_2.puml`)* |
| **Thành viên phụ trách** | Nguyễn Trí Cường (Cụm 2) |
| **Tác nhân chính (Primary Actor)** | `Lễ tân` |
| **Tác nhân phụ / Hệ thống ngoài** | Không có |
| **Mô tả ngắn gọn** | Hiển thị bảng trực quan theo dạng lịch dòng thời gian (Room Rack / Tape Chart) cho toàn bộ 20 phòng vật lý (`101`–`403`) theo từng tầng và từng ngày trong khoảng thời gian chọn, giúp lễ tân theo dõi trạng thái buồng phòng, lượt khách đang ở, khách sắp đến/sắp trả phòng và điều hướng nhanh sang nhận phòng/đổi phòng/trả phòng. |
| **Tiền điều kiện (Preconditions)** | - `Lễ tân` đã đăng nhập vào cổng quản lý nội bộ (`RBAC`).<br>- Hệ thống có dữ liệu `rooms`, `room_types`, `stays` và `bookings`. |
| **Hậu điều kiện thành công (Postconditions)** | - Hiển thị chính xác ma trận Phòng × Ngày theo khoảng nửa mở $[a, b)$ (`check-out` và `check-in` cùng ngày không đè lên nhau).<br>- Không làm thay đổi trạng thái dữ liệu trong CSDL. |
| **Quan hệ Use Case** | - `<<include>>`: Không có.<br>- `<<extend>>`: Không có.<br>- Tổng quát hóa: Không có. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. `Lễ tân` mở màn hình **Sơ đồ Phòng theo Ngày (`Room Rack`)** (màn hình mặc định khi vào cổng nội bộ).<br>2. Hệ thống truy vấn danh sách 20 `Room` (nhóm theo 4 tầng: Tầng 1 `101–106`, Tầng 2 `201–206`, Tầng 3 `301–305`, Tầng 4 `401–403`), các lượt lưu trú `Stay` và `Booking` nằm trong khoảng ngày mặc định (VD: 10 ngày).<br>3. Hệ thống vẽ các thanh lưu trú (`Stay bars`) theo quy ước khoảng nửa mở $[a, b)$ và gắn 5 màu chuẩn theo `RoomStatus` (`Trống sạch`, `Có khách`, `Trống bẩn`, `Đang dọn`, `Bảo trì`).<br>4. `Lễ tân` lọc nhanh theo hạng phòng (`RoomType`), trạng thái buồng phòng hoặc đổi khung hiển thị (7 ngày / 10 ngày / 14 ngày, tiến/lùi ngày).<br>5. Khi `Lễ tân` bấm vào một thanh lưu trú hoặc một ô phòng trên sơ đồ, hệ thống hiển thị thẻ tóm tắt thông tin phòng/khách kèm nút thao tác nhanh sang `Nhận phòng` (`UC-12`), `Đổi phòng` (`UC-14`), `Ghi dịch vụ` (`UC-15`) hoặc `Trả phòng` (`UC-16`). |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **4a. Không có phòng nào khớp điều kiện lọc (`RoomType` + `RoomStatus`):**<br>&nbsp;&nbsp;- 4a.1. Hệ thống hiển thị trạng thái trống kèm nút *"Xóa bộ lọc"* để quay lại toàn bộ 20 phòng.<br>- **4b. Trạng thái phòng vừa được cập nhật từ Bộ phận Buồng phòng (`UC-22`) hoặc vừa có Check-in/Check-out:**<br>&nbsp;&nbsp;- 4b.1. Sơ đồ phòng tự động đồng bộ lại màu sắc và thanh lưu trú ngay khi tải lại dữ liệu mới nhất. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-01`, `BR-02`, `BR-11`. |

---

### 4.2.12. Đặc tả Use Case: `UC-12` — Nhận phòng

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-12` *(tương ứng `UC-03` trong báo cáo gốc)* |
| **Tên Use Case** | `Nhận phòng` *(khớp 100% với `uml/ch4_uc_tong_quat.puml` và `ch4_uc_cum_2.puml`)* |
| **Thành viên phụ trách** | Nguyễn Trí Cường (Cụm 2) |
| **Tác nhân chính (Primary Actor)** | `Lễ tân` |
| **Tác nhân phụ / Hệ thống ngoài** | `Hệ thống thông báo lưu trú của cơ quan công an` *(gián tiếp qua `UC-13` `Gửi thông báo lưu trú`)* |
| **Mô tả ngắn gọn** | Lễ tân thực hiện thủ tục Check-in cho khách có đơn đặt phòng (`Booking`) hợp lệ: chuyển từ giữ chỗ theo loại phòng (`RoomType`) sang tạo lượt lưu trú thực tế (`Stay`), gán phòng vật lý cụ thể (`Room`) đang ở trạng thái `Trống sạch`, ghi nhận phụ thu nhận phòng sớm (nếu có), mở hồ sơ thanh toán (`Folio`) và gửi thông báo lưu trú tới cơ quan công an. |
| **Tiền điều kiện (Preconditions)** | - `Lễ tân` đã đăng nhập vào hệ thống với phân quyền hợp lệ (`RBAC`).<br>- Khách có đơn đặt phòng (`Booking`) đang ở trạng thái `Đã xác nhận` với khoảng ngày `period: DateRange` hợp lệ.<br>- Có ít nhất một phòng vật lý (`Room`) thuộc `RoomType` đã đặt đang ở trạng thái `Trống sạch` và không chồng lấn `Stay` khác. |
| **Hậu điều kiện thành công (Postconditions)** | - Tạo mới bản ghi `Stay` (`stays`) gắn với `Booking` và `Room` vật lý cụ thể (`assignRoom(room)`).<br>- Trạng thái `Booking` chuyển từ `Đã xác nhận` $\rightarrow$ `Đã nhận phòng`; trạng thái `Room` chuyển từ `Trống sạch` $\rightarrow$ `Có khách`.<br>- Mở `Folio` (`folios`) gắn với `Stay`, khấu trừ `depositAmount` từ `Booking` và ghi nhận dòng `FolioCharge` phụ thu nhận phòng sớm (nếu nhận trước `14:00` theo `BR-06`).<br>- Lưu thông tin định danh `Guest` (`stay_guests`) và hoàn tất gửi thông báo lưu trú (`UC-13`) theo hạn `BR-10`. |
| **Quan hệ Use Case** | - `<<include>>`: `Gửi thông báo lưu trú` (`UC-13`).<br>- `<<extend>>`: Không có.<br>- Tổng quát hóa: Không có. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. Khách đến quầy lễ tân cung cấp `bookingCode` hoặc thông tin người đặt; `Lễ tân` tra cứu `Booking` trên hệ thống.<br>2. Hệ thống hiển thị chi tiết `Booking` (trạng thái `Đã xác nhận`, `RoomType`, `roomQuantity`, `DateRange`, `depositAmount`).<br>3. `Lễ tân` đối chiếu giờ hiện tại (`checkInTime`) với giờ nhận phòng chuẩn `14:00` (`BR-06`) và kiểm tra danh sách phòng vật lý thuộc `RoomType` đang ở trạng thái `Trống sạch` (`Room.isAvailable(period) == true`).<br>4. `Lễ tân` chọn một `Room` vật lý cụ thể (VD: `P.301`) để gán cho khách (`BR-02`, `BR-11`).<br>5. `Lễ tân` nhập/kiểm tra thông tin giấy tờ tùy thân (`CCCD` hoặc `Hộ chiếu`, họ tên, quốc tịch) của các `Guest` lưu trú.<br>6. Trong một giao dịch nguyên tử (`ACID Transaction`), hệ thống tạo `Stay` gắn với `Room`, chuyển `Room` sang `Có khách`, chuyển `Booking` sang `Đã nhận phòng` và mở `Folio` (khấu trừ `depositAmount`).<br>7. Hệ thống thực hiện `<<include>>` **`Gửi thông báo lưu trú`** (`UC-13`) theo mốc thời gian `BR-10`.<br>8. Hệ thống xác nhận Check-in thành công, ghi `Audit Log`; `Lễ tân` bàn giao thẻ/chìa khóa phòng cho khách. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **1a. Không tìm thấy `Booking` hoặc đơn không ở trạng thái `Đã xác nhận` (`Tạm giữ`, `Đã hủy`, `Không đến`):**<br>&nbsp;&nbsp;- 1a.1. Hệ thống từ chối Check-in và hiển thị trạng thái thực tế của đơn *(nếu khách Walk-in đặt mới thì thực hiện `UC-04` trước)*.<br>- **3a. Khách nhận phòng sớm trước `14:00` (`BR-06`):**<br>&nbsp;&nbsp;- 3a.1. Hệ thống tính mức phụ thu Early Check-in: `09:00`–trước `14:00` (**30%** giá 1 đêm); `06:00`–trước `09:00` (**50%**); trước `06:00` (**100%**).<br>&nbsp;&nbsp;- 3a.2. Khi mở `Folio` ở bước 6, hệ thống thêm dòng `FolioCharge` phụ thu tương ứng.<br>- **4a. Không còn phòng `Trống sạch` ở hạng phòng đã đặt (do phòng đang `Trống bẩn`, `Đang dọn` hoặc `Bảo trì`):**<br>&nbsp;&nbsp;- 4a.1. Hệ thống cảnh báo và gợi ý chờ phòng đang dọn xong hoặc nâng hạng sang `RoomType` cao hơn còn `Trống sạch`.<br>- **4b. Xung đột đồng thời khi 2 lễ tân cùng gán 1 phòng vật lý (`NFR-01`):**<br>&nbsp;&nbsp;- 4b.1. Ràng buộc CSDL chặn giao dịch thứ hai và yêu cầu chọn phòng `Trống sạch` khác. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-01`, `BR-02`, `BR-06`, `BR-10`, `BR-11`, `NFR-01`. |

---

### 4.2.13. Đặc tả Use Case: `UC-13` — Gửi thông báo lưu trú

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-13` |
| **Tên Use Case** | `Gửi thông báo lưu trú` *(khớp 100% với `uml/ch4_uc_tong_quat.puml` và `ch4_uc_cum_2.puml`)* |
| **Thành viên phụ trách** | Nguyễn Trí Cường (Cụm 2) |
| **Tác nhân chính (Primary Actor)** | `Lễ tân` *(kích hoạt tự động trong `Nhận phòng` hoặc gửi lại thủ công từ hàng đợi)* |
| **Tác nhân phụ / Hệ thống ngoài** | `Hệ thống thông báo lưu trú của cơ quan công an` *(qua `IResidenceDeclarationGateway` / `PoliceResidenceAdapter`)* |
| **Mô tả ngắn gọn** | Xác thực thông tin định danh (`CCCD` / `Passport` + quốc tịch) của khách lưu trú, xác định thời hạn pháp lý thông báo lưu trú theo Luật Cư trú sửa đổi (**trước 23:00** hoặc **trước 08:00 sáng hôm sau** nếu nhận phòng từ `23:00` trở đi) và truyền dữ liệu sang cổng thông báo lưu trú của cơ quan công an. |
| **Tiền điều kiện (Preconditions)** | - Lượt lưu trú `Stay` đã được khởi tạo hoặc đang làm thủ tục Check-in (`UC-12`).<br>- Có danh sách `Guest` gắn với `Stay`. |
| **Hậu điều kiện thành công (Postconditions)** | - Lưu bản ghi khai báo trong bảng `residence_declarations` kèm mã xác nhận tiếp nhận (`declarationRef`), thời điểm gửi (`declaredAt`) và hạn chót pháp lý (`deadlineAt`).<br>- Cập nhật `Stay.residenceDeclared = true`. |
| **Quan hệ Use Case** | - Được **`Nhận phòng`** (`UC-12`) gọi bắt buộc thông qua quan hệ **`<<include>>`**. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. Hệ thống tiếp nhận danh sách `Guest` của lượt lưu trú `Stay` cùng thời điểm nhận phòng `checkInTime`.<br>2. Hệ thống gọi `Guest.validateIdentityForPolice()` kiểm tra đầy đủ họ tên, loại giấy tờ (`CCCD` đủ 12 chữ số cho công dân Việt Nam hoặc `PASSPORT` + quốc tịch cho khách nước ngoài).<br>3. Hệ thống tính mốc hạn khai báo pháp lý (`ComplianceService.calculateDeadline(checkInTime)` theo `BR-10`):<br>&nbsp;&nbsp;- Nếu `checkInTime < 23:00`: hạn nộp là **trước `23:00` cùng ngày**.<br>&nbsp;&nbsp;- Nếu `checkInTime >= 23:00`: hạn nộp là **trước `08:00` sáng ngày hôm sau**.<br>4. Hệ thống đóng gói dữ liệu qua `PoliceResidenceAdapter` (`IResidenceDeclarationGateway.submitDeclaration(stay, guests)`) và gửi tới `Hệ thống thông báo lưu trú của cơ quan công an`.<br>5. `Hệ thống thông báo lưu trú của cơ quan công an` xác nhận tiếp nhận và trả về mã tham chiếu (`declarationRef`).<br>6. Hệ thống lưu kết quả vào bảng `residence_declarations`, đánh dấu `Stay.residenceDeclared = true` và hiển thị trạng thái đã khai báo thành công. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **2a. Khách thiếu số CCCD/Hộ chiếu hoặc sai định dạng (`validateIdentityForPolice() == false`):**<br>&nbsp;&nbsp;- 2a.1. Hệ thống từ chối gửi sang cổng Công an, báo rõ trường giấy tờ bị thiếu/sai để `Lễ tân` bổ sung ngay tại quầy (`UC-24` / bước Check-in).<br>- **4a. Cổng thông báo lưu trú Công an mất kết nối hoặc quá thời gian chờ (`Timeout`):**<br>&nbsp;&nbsp;- 4a.1. Hệ thống không làm gián đoạn việc nhận phòng của khách, lưu bản ghi `residence_declarations` ở trạng thái `PENDING` (`Stay.residenceDeclared = false`), đưa vào hàng đợi gửi lại tự động và hiển thị cảnh báo đỏ nhắc `Lễ tân` hoàn tất trước mốc `23:00` / `08:00`. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-10` *(Luật Cư trú sửa đổi 23:00 / 08:00)*, `NFR-04`. |

---

### 4.2.14. Đặc tả Use Case: `UC-14` — Đổi phòng

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-14` *(tương ứng `UC-04` trong báo cáo gốc)* |
| **Tên Use Case** | `Đổi phòng` *(khớp 100% với `uml/ch4_uc_tong_quat.puml` và `ch4_uc_cum_2.puml`)* |
| **Thành viên phụ trách** | Nguyễn Trí Cường (Cụm 2) |
| **Tác nhân chính (Primary Actor)** | `Lễ tân` |
| **Tác nhân phụ / Hệ thống ngoài** | Không có tác nhân ngoài trực tiếp *(thông báo nội bộ cho `Nhân viên buồng phòng` dọn phòng cũ)* |
| **Mô tả ngắn gọn** | Lễ tân chuyển đổi phòng vật lý (`Room`) cho một lượt lưu trú (`Stay`) đang diễn ra theo yêu cầu của khách hoặc do sự cố kỹ thuật, kiểm tra phòng trống khả dụng, tính điều chỉnh chênh lệch giá (nếu đổi khác `RoomType`) vào `Folio` và chuyển phòng cũ về `Trống bẩn`. |
| **Tiền điều kiện (Preconditions)** | - `Lễ tân` đã đăng nhập hệ thống (`RBAC`).<br>- Khách đang có `Stay` hoạt động tại `Room` cũ (`Có khách`), `Booking` ở trạng thái `Đã nhận phòng` và còn thời gian lưu trú `remainingRange = [today, Stay.actualPeriod.endDate)`. |
| **Hậu điều kiện thành công (Postconditions)** | - `Stay` được gán sang `Room` mới (`Stay.changeRoom(newRoom, reason)`), lưu lý do và thời điểm chuyển.<br>- `Room` cũ chuyển `Có khách` $\rightarrow$ `Trống bẩn` (hoặc gắn cảnh báo bảo trì); `Room` mới chuyển `Trống sạch` $\rightarrow$ `Có khách`.<br>- Nếu đổi khác `RoomType`, `Folio` được thêm dòng `FolioCharge` điều chỉnh chênh lệch tiền phòng các đêm còn lại và tính lại `balanceDue`. |
| **Quan hệ Use Case** | - `<<include>>`: `Kiểm tra phòng trống` (`UC-05`).<br>- `<<extend>>`: Không có.<br>- Tổng quát hóa: Không có. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. `Lễ tân` chọn lượt lưu trú `Stay` đang hoạt động cần đổi phòng (từ Sơ đồ phòng hoặc danh sách lưu trú).<br>2. `Lễ tân` nhập lý do đổi phòng (`reason`), hạng phòng mong muốn và xác định khoảng ngày còn lại `remainingRange = [today, Stay.actualPeriod.endDate)`.<br>3. Hệ thống thực hiện `<<include>>` **`Kiểm tra phòng trống`** (`UC-05`) để lọc các `Room` có `Room.isAvailable(remainingRange) == true` (đang `Trống sạch` và không chồng lấn `Stay` khác).<br>4. Hệ thống hiển thị danh sách `Room` khả dụng (ưu tiên cùng `RoomType`, sau đó các `RoomType` khác kèm đơn giá).<br>5. `Lễ tân` chọn `Room` mới và xác nhận với khách.<br>6. Hệ thống kiểm tra hạng phòng: nếu cùng `RoomType`, giữ nguyên đơn giá phòng hiện tại trên `Folio`.<br>7. Trong giao dịch nguyên tử (`ACID Transaction` khóa dòng chống gán trùng `NFR-01`), hệ thống gọi `Stay.changeRoom(newRoom, reason)`, chuyển `Room` mới sang `Có khách`, chuyển `Room` cũ sang `Trống bẩn` (`BR-11`) và gửi thông báo dọn buồng.<br>8. Hệ thống ghi `Audit Log`; `Lễ tân` đổi thẻ/chìa khóa phòng cho khách. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **3a. Không còn phòng `Trống sạch` phù hợp trong `remainingRange`:**<br>&nbsp;&nbsp;- 3a.1. Hệ thống thông báo hết phòng khả dụng; `Lễ tân` gợi ý đổi sang `RoomType` khác còn phòng hoặc chờ phòng đang dọn.<br>- **6a. Đổi sang `Room` thuộc `RoomType` khác (nâng hạng hoặc hạ hạng):**<br>&nbsp;&nbsp;- 6a.1. Hệ thống tính chênh lệch đơn giá từng đêm còn lại trong `remainingRange` theo `Season` và `RatePlan` (`BR-08`).<br>&nbsp;&nbsp;- 6a.2. Sau khi khách đồng ý mức phụ thu/giảm trừ, hệ thống thêm dòng điều chỉnh `FolioCharge` vào `Folio` và gọi `Folio.recalculateTotal()`.<br>&nbsp;&nbsp;- 6a.3. Nếu khách không đồng ý mức chênh lệch: hủy thao tác, giữ nguyên `Stay` tại phòng cũ.<br>- **7a. Đổi phòng do phòng cũ hỏng hóc thiết bị:**<br>&nbsp;&nbsp;- 7a.1. `Lễ tân` ghi nhận lý do sự cố kỹ thuật để Bộ phận Buồng phòng/Kỹ thuật kiểm tra chuyển sang `Bảo trì` sau khi khách rời phòng cũ. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-01`, `BR-02`, `BR-08`, `BR-11`, `BR-12`, `NFR-01`. |

---

### 4.2.15. Đặc tả Use Case: `UC-15` — Ghi nhận dịch vụ phát sinh

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-15` *(tương ứng `UC-05` trong báo cáo gốc)* |
| **Tên Use Case** | `Ghi nhận dịch vụ phát sinh` *(khớp 100% với `uml/ch4_uc_tong_quat.puml` và `ch4_uc_cum_3.puml`)* |
| **Thành viên phụ trách** | Võ Huỳnh Thanh Tâm (Cụm 3) |
| **Tác nhân chính (Primary Actor)** | `Lễ tân`, `Nhân viên buồng phòng` *(ghi nhận tiêu thụ Minibar)* |
| **Tác nhân phụ / Hệ thống ngoài** | Không có |
| **Mô tả ngắn gọn** | Cho phép Lễ tân hoặc Nhân viên buồng phòng ghi nhận các dịch vụ phụ trợ (`Service`: Minibar, Giặt là, Nhà hàng, Spa/Khác) hoặc phụ thu/bồi thường phát sinh trong thời gian khách lưu trú (`Stay`) vào hồ sơ công nợ `Folio` dưới dạng `FolioCharge`. |
| **Tiền điều kiện (Preconditions)** | - Tác nhân đã đăng nhập với phân quyền hợp lệ.<br>- Phòng được chọn đang ở trạng thái `Có khách`, có `Stay` đang hoạt động (`checkOutTime == null`) và `Folio` đang mở (`OPEN`).<br>- Danh mục dịch vụ (`Service` — 13 dịch vụ chuẩn mục 3.1.3) đã được cấu hình sẵn. |
| **Hậu điều kiện thành công (Postconditions)** | - Tạo mới một hoặc nhiều bản ghi `FolioCharge` gắn chặt với `Folio` (Composition `Folio 1 *-- 0..* FolioCharge`), đóng băng `unitPrice` tại thời điểm phát sinh (`chargedAt`), `quantity` và `subTotal`.<br>- Cập nhật `totalServiceCharge` và số dư `balanceDue` của `Folio`.<br>- Ghi `Audit Log` đầy đủ. |
| **Quan hệ Use Case** | - `<<include>>`: Không có.<br>- `<<extend>>`: Không có.<br>- Tổng quát hóa: Không có. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. Tác nhân chọn chức năng **"Ghi nhận dịch vụ phát sinh"** hoặc chọn trực tiếp phòng đang `Có khách` trên Sơ đồ phòng.<br>2. Hệ thống truy vấn `Stay` và `Folio` hiện hành của phòng, hiển thị danh mục 13 `Service` theo 4 nhóm (`Minibar`, `Giặt là`, `Nhà hàng`, `Spa / Khác`).<br>3. Tác nhân chọn dịch vụ, nhập số lượng (`quantity > 0`) và ghi chú (nếu có).<br>4. Hệ thống lấy đơn giá hiện hành (`Service.getCurrentPrice()`), tính `subTotal = unitPrice × quantity` và hiển thị xem trước.<br>5. Tác nhân xác nhận lưu dịch vụ.<br>6. Hệ thống gọi `Folio.addCharge(service, qty)` tạo `FolioCharge` và `Folio.recalculateTotal()` cập nhật `totalServiceCharge` và `balanceDue` trong giao dịch CSDL.<br>7. Hệ thống thông báo thành công và hiển thị danh sách `FolioCharge` mới nhất. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **1a. Phòng không ở trạng thái `Có khách` hoặc `Folio` đã đóng (`SETTLED`):**<br>&nbsp;&nbsp;- 1a.1. Hệ thống từ chối thêm dịch vụ và thông báo trạng thái phòng/Folio.<br>- **3a. Phát sinh khoản phụ thu/bồi thường hư hỏng ngoài danh mục cố định:**<br>&nbsp;&nbsp;- 3a.1. Tác nhân chọn mục *"Phụ thu / Bồi thường hư hỏng"*, nhập mô tả và đơn giá áp dụng theo quy định.<br>- **3b. Số lượng không hợp lệ (`quantity <= 0`) hoặc chưa chọn dịch vụ:**<br>&nbsp;&nbsp;- 3b.1. Hệ thống báo lỗi dữ liệu đầu vào và yêu cầu nhập lại.<br>- **5a. Tác nhân hủy thao tác trước khi lưu:**<br>&nbsp;&nbsp;- 5a.1. Không tạo `FolioCharge`, giữ nguyên `Folio`. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-12`, Bảng giá dịch vụ mục 3.1.3. |

---

### 4.2.16. Đặc tả Use Case: `UC-16` — Trả phòng

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-16` *(tương ứng `UC-06` trong báo cáo gốc)* |
| **Tên Use Case** | `Trả phòng` *(khớp 100% với `uml/ch4_uc_tong_quat.puml` và `ch4_uc_cum_3.puml`)* |
| **Thành viên phụ trách** | Võ Huỳnh Thanh Tâm (Cụm 3) |
| **Tác nhân chính (Primary Actor)** | `Lễ tân` |
| **Tác nhân phụ / Hệ thống ngoài** | `Nhân viên buồng phòng` *(kiểm tra phòng/Minibar)*, `Kế toán` *(qua `UC-21` `Xuất hóa đơn`)*, `Cổng thanh toán` *(gián tiếp qua `UC-17`)* |
| **Mô tả ngắn gọn** | Lễ tân thực hiện thủ tục Check-out cho khách đang lưu trú (`Stay`), kiểm tra phòng/Minibar, tính phụ thu trả phòng muộn (nếu sau 12:00), tổng hợp `Folio` và khấu trừ tiền cọc, thu số dư còn lại, đóng lượt lưu trú và giải phóng phòng sang trạng thái `Trống bẩn`. |
| **Tiền điều kiện (Preconditions)** | - `Lễ tân` đã đăng nhập với phân quyền hợp lệ.<br>- `Stay` đang hoạt động (`checkOutTime == null`), `Booking` ở trạng thái `Đã nhận phòng`, `Room` ở trạng thái `Có khách` và `Folio` đang mở (`OPEN`). |
| **Hậu điều kiện thành công (Postconditions)** | - `Folio` được tất toán hoàn toàn (`balanceDue == 0`, `status = SETTLED`) theo `BR-12`.<br>- Giao dịch `Payment` thành công được lưu (nếu `balanceDue > 0`).<br>- Tạo mới hóa đơn `Invoice` từ `Folio` (`UC-21`).<br>- `Stay` hoàn tất (`completeCheckOut()`), `Booking` chuyển sang `Đã trả phòng`, `Room` chuyển sang `Trống bẩn` (`BR-11`). |
| **Quan hệ Use Case** | - `<<include>>`: `Thanh toán` (`UC-17`).<br>- `<<extend>>`: Không có.<br>- Tổng quát hóa: Không có. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. `Lễ tân` chọn phòng / lượt lưu trú `Stay` cần Check-out trên Sơ đồ phòng hoặc màn hình Trả phòng.<br>2. `Lễ tân` phối hợp `Nhân viên buồng phòng` kiểm tra Minibar và tài sản phòng; nếu phát sinh mới thì ghi nhận bổ sung vào `Folio` (`UC-15`).<br>3. Hệ thống đối chiếu `checkOutTime` thực tế với giờ trả phòng chuẩn `12:00` (`BR-07`); nếu trả đúng giờ thì không tính phụ thu trả muộn.<br>4. Hệ thống gọi `Folio.recalculateTotal()` tính công nợ theo công thức $\text{balanceDue} = \text{totalRoomCharge} + \text{totalServiceCharge} - \text{depositDeducted} - \text{discountAmount}$ và hiển thị bảng kê chi tiết.<br>5. `Lễ tân` cùng khách đối chiếu, xác nhận bảng kê `Folio`.<br>6. Hệ thống thực hiện `<<include>>` **`Thanh toán`** (`UC-17`) cho số dư `balanceDue` (bằng `Thanh toán thẻ`, `Chuyển khoản` hoặc `Tiền mặt`), gọi `Folio.settle(payment)` đưa `balanceDue == 0`.<br>7. Hệ thống gọi `Invoice.generateFromFolio(folio)` tạo hóa đơn (`UC-21`).<br>8. Trong cùng giao dịch CSDL (`ACID Transaction`), hệ thống gọi `Stay.completeCheckOut()`, chuyển `Booking` sang `Đã trả phòng` và chuyển `Room` sang `Trống bẩn`.<br>9. Hệ thống thông báo trả phòng thành công và cập nhật màu `Trống bẩn` lên Sơ đồ phòng cho Bộ phận Buồng phòng tiếp nhận. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **2a. Phát hiện hư hỏng đồ Minibar hoặc tài sản phòng khi kiểm tra Check-out:**<br>&nbsp;&nbsp;- 2a.1. `Lễ tân` thêm khoản bồi thường vào `Folio` (`UC-15`) trước khi tổng hợp ở Bước 4.<br>- **3a. Khách trả phòng muộn (Late Check-out) sau `12:00` (`BR-07`):**<br>&nbsp;&nbsp;- 3a.1. Hệ thống tự động tính phụ thu: `12:00–15:00` (**30%** giá 1 đêm); sau `15:00–18:00` (**50%**); sau `18:00` (**100%**).<br>&nbsp;&nbsp;- 3a.2. Thêm dòng `FolioCharge` ("Phụ thu trả phòng muộn") vào `Folio`.<br>- **4a. Số dư `balanceDue == 0` hoặc `balanceDue < 0` (tiền cọc lớn hơn tổng chi phí):**<br>&nbsp;&nbsp;- 4a.1. Nếu `balanceDue == 0`: bỏ qua bước thu tiền, đóng `Folio` (`SETTLED`) và chuyển tới Bước 7.<br>&nbsp;&nbsp;- 4a.2. Nếu `balanceDue < 0`: hiển thị số tiền thừa hoàn trả lại cho khách trước khi hoàn tất Check-out.<br>- **6a. Thanh toán tất toán thất bại (`BR-12`):**<br>&nbsp;&nbsp;- 6a.1. Giữ nguyên `Folio` ở trạng thái mở (`balanceDue > 0`), **chặn không cho** chuyển `Room` sang `Trống bẩn` hay đóng `Stay`/`Booking` cho đến khi thanh toán thành công. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-06`, `BR-07`, `BR-11`, `BR-12`. |

---

### 4.2.17. Đặc tả Use Case: `UC-17` — Thanh toán

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-17` |
| **Tên Use Case** | `Thanh toán` *(Use Case cha trừu tượng — khớp 100% với `uml/ch4_uc_tong_quat.puml` và `ch4_uc_cum_3.puml`)* |
| **Thành viên phụ trách** | Võ Huỳnh Thanh Tâm (Cụm 3) |
| **Tác nhân chính (Primary Actor)** | `Khách` (khi đặt cọc trực tuyến), `Lễ tân` (khi đặt tại quầy hoặc tất toán trả phòng) |
| **Tác nhân phụ / Hệ thống ngoài** | `Cổng thanh toán` *(đối với các lớp con thanh toán điện tử)* |
| **Mô tả ngắn gọn** | Use Case tổng quát hóa quy trình thu/xử lý khoản thanh toán hợp lệ cho tiền đặt cọc (`Booking` — `UC-07`) hoặc tiền tất toán hóa đơn lưu trú (`Folio` — `UC-16`), làm lớp cha cho 3 phương thức cụ thể: `Thanh toán thẻ`, `Chuyển khoản` và `Tiền mặt`. |
| **Tiền điều kiện (Preconditions)** | - Có khoản công nợ cần thanh toán hợp lệ (`amount > 0`), gắn với `Booking` (`TAM_GIU` / sửa tăng cọc) hoặc `Folio` (`OPEN`). |
| **Hậu điều kiện thành công (Postconditions)** | - Tạo mới 01 bản ghi `Payment` với trạng thái `SUCCEEDED`, `amount`, `paidAt` và `paymentType` tương ứng trong bảng `payments`.<br>- Trả kết quả thành công về Use Case gọi (`Đặt cọc` hoặc `Trả phòng`). |
| **Quan hệ Use Case** | - Được **`Đặt cọc`** (`UC-07`) và **`Trả phòng`** (`UC-16`) gọi thông qua quan hệ **`<<include>>`**.<br>- Được **Tổng quát hóa** từ 3 Use Case con: **`Thanh toán thẻ`** (`UC-18`), **`Chuyển khoản`** (`UC-19`), **`Tiền mặt`** (`UC-20`). |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. Hệ thống hiển thị số tiền cần thanh toán (`amount`) và danh sách các phương thức thanh toán khả dụng (`Thanh toán thẻ`, `Chuyển khoản`, và `Tiền mặt` nếu thao tác tại quầy).<br>2. Tác nhân lựa chọn một phương thức thanh toán cụ thể.<br>3. Hệ thống điều phối sang quy trình xử lý chi tiết của Use Case con tương ứng (`UC-18` `Thanh toán thẻ`, `UC-19` `Chuyển khoản` hoặc `UC-20` `Tiền mặt`).<br>4. Sau khi `Payment.processPayment()` trả về thành công, hệ thống lưu giao dịch vào bảng `payments` và trả kết quả về Use Case gọi (`Đặt cọc` / `Trả phòng`). |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **3a. Giao dịch thanh toán tại phương thức con bị từ chối hoặc lỗi kết nối:**<br>&nbsp;&nbsp;- 3a.1. Hệ thống lưu bản ghi `Payment` ở trạng thái thất bại (`FAILED`), thông báo nguyên nhân lỗi và cho phép tác nhân thử lại hoặc đổi sang phương thức thanh toán khác trong 3 hình thức con. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-03`, `BR-12`. |

---

### 4.2.18. Đặc tả Use Case: `UC-18` — Thanh toán thẻ

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-18` |
| **Tên Use Case** | `Thanh toán thẻ` *(khớp 100% với `uml/ch4_uc_tong_quat.puml` và `ch4_uc_cum_3.puml`)* |
| **Thành viên phụ trách** | Võ Huỳnh Thanh Tâm (Cụm 3) |
| **Tác nhân chính (Primary Actor)** | `Khách` (trực tuyến) hoặc `Lễ tân` (máy POS tại quầy) |
| **Tác nhân phụ / Hệ thống ngoài** | `Cổng thanh toán` |
| **Mô tả ngắn gọn** | Thực hiện thanh toán đặt cọc hoặc tất toán `Folio` bằng thẻ ngân hàng / thẻ tín dụng (`CardPayment`) thông qua kết nối với `Cổng thanh toán`. |
| **Tiền điều kiện (Preconditions)** | - Đang trong quy trình `Thanh toán` (`UC-17`) với số tiền hợp lệ `amount > 0`.<br>- Kết nối `Cổng thanh toán` / thiết bị POS sẵn sàng. |
| **Hậu điều kiện thành công (Postconditions)** | - Tạo mới giao dịch `CardPayment` (`paymentType = 'THE'`, `status = 'SUCCEEDED'`) kèm mã tham chiếu (`transactionRef`) và 4 số cuối thẻ (không lưu số thẻ đầy đủ/CVV). |
| **Quan hệ Use Case** | - **Tổng quát hóa:** Là Use Case con kế thừa (Generalization) từ **`Thanh toán`** (`UC-17`). |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. Tác nhân chọn phương thức **"Thanh toán thẻ"**.<br>2. Hệ thống hiển thị biểu mẫu thông tin thẻ (hoặc kết nối máy POS quẹt thẻ tại quầy): số thẻ/4 số cuối, tên chủ thẻ, ngày hết hạn (hoặc mã xác thực OTP/3DS).<br>3. Tác nhân nhập/quẹt thẻ và xác nhận thanh toán số tiền `amount`.<br>4. Hệ thống gửi yêu cầu trừ tiền tới `Cổng thanh toán` qua giao thức bảo mật HTTPS.<br>5. `Cổng thanh toán` xác thực thành công và trả về mã giao dịch `transactionRef`.<br>6. Hệ thống tạo đối tượng `CardPayment` với `status = SUCCEEDED`, lưu vào bảng `payments` và trả kết quả hoàn tất cho `UC-17`. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **5a. Thẻ bị từ chối (sai OTP, hết hạn mức, thẻ hết hạn hoặc khóa thanh toán trực tuyến):**<br>&nbsp;&nbsp;- 5a.1. `Cổng thanh toán` trả mã lỗi từ chối; hệ thống lưu `CardPayment` ở trạng thái `FAILED`, hiển thị lý do lỗi và cho phép nhập thẻ khác hoặc đổi sang `Chuyển khoản` / `Tiền mặt`.<br>- **4a. Mất kết nối hoặc hết thời gian chờ `Cổng thanh toán` (Timeout):**<br>&nbsp;&nbsp;- 4a.1. Hệ thống không xác nhận trừ tiền, thông báo thử lại để tránh ghi nhận thanh toán ảo. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-03`, `BR-12`, `NFR-04` *(bảo mật thông tin thẻ, không lưu CVV)*. |

---

### 4.2.19. Đặc tả Use Case: `UC-19` — Chuyển khoản

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-19` |
| **Tên Use Case** | `Chuyển khoản` *(khớp 100% với `uml/ch4_uc_tong_quat.puml` và `ch4_uc_cum_3.puml`)* |
| **Thành viên phụ trách** | Võ Huỳnh Thanh Tâm (Cụm 3) |
| **Tác nhân chính (Primary Actor)** | `Khách` hoặc `Lễ tân` |
| **Tác nhân phụ / Hệ thống ngoài** | `Cổng thanh toán` |
| **Mô tả ngắn gọn** | Thực hiện thanh toán đặt cọc hoặc tất toán `Folio` bằng hình thức chuyển khoản ngân hàng / quét mã VietQR (`BankTransferPayment`) và nhận xác nhận đối soát từ `Cổng thanh toán`. |
| **Tiền điều kiện (Preconditions)** | - Đang trong quy trình `Thanh toán` (`UC-17`) với số tiền hợp lệ `amount > 0`.<br>- Kết nối `Cổng thanh toán` / dịch vụ ngân hàng sẵn sàng. |
| **Hậu điều kiện thành công (Postconditions)** | - Tạo mới giao dịch `BankTransferPayment` (`paymentType = 'CHUYEN_KHOAN'`, `status = 'SUCCEEDED'`) kèm mã giao dịch ngân hàng (`transactionRef`) và nội dung chuyển khoản đối soát. |
| **Quan hệ Use Case** | - **Tổng quát hóa:** Là Use Case con kế thừa (Generalization) từ **`Thanh toán`** (`UC-17`). |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. Tác nhân chọn phương thức **"Chuyển khoản"**.<br>2. Hệ thống sinh thông tin tài khoản thụ hưởng của khách sạn, nội dung chuyển khoản chuẩn (gắn mã `bookingCode` hoặc `folioId`) và mã QR động tương ứng đúng số tiền `amount`.<br>3. Khách hàng thực hiện quét mã QR / chuyển khoản trên ứng dụng ngân hàng.<br>4. Hệ thống nhận callback hoặc truy vấn trạng thái giao dịch từ `Cổng thanh toán`.<br>5. Khi `Cổng thanh toán` xác nhận đã nhận đủ `amount`, hệ thống lưu đối tượng `BankTransferPayment` (`status = SUCCEEDED`, `transactionRef`) vào bảng `payments` và trả kết quả hoàn tất cho `UC-17`. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **4a. Quá thời gian chờ hoặc khách hủy giao dịch chuyển khoản:**<br>&nbsp;&nbsp;- 4a.1. Hệ thống ghi nhận `BankTransferPayment` ở trạng thái `FAILED`, thông báo chưa nhận được tiền và cho phép tạo lại mã QR hoặc chuyển sang phương thức thanh toán khác.<br>- **4b. Số tiền chuyển khoản thực tế không khớp (thiếu so với `amount`):**<br>&nbsp;&nbsp;- 4b.1. Hệ thống không đánh dấu tất toán hoàn tất (`BR-12`), hiển thị số tiền còn thiếu để thu bổ sung. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-03`, `BR-12`. |

---

### 4.2.20. Đặc tả Use Case: `UC-20` — Tiền mặt

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-20` |
| **Tên Use Case** | `Tiền mặt` *(khớp 100% với `uml/ch4_uc_tong_quat.puml` và `ch4_uc_cum_3.puml`)* |
| **Thành viên phụ trách** | Võ Huỳnh Thanh Tâm (Cụm 3) |
| **Tác nhân chính (Primary Actor)** | `Lễ tân` *(chỉ áp dụng khi giao dịch trực tiếp tại quầy lễ tân, không áp dụng cho khách tự thanh toán online)* |
| **Tác nhân phụ / Hệ thống ngoài** | Không có |
| **Mô tả ngắn gọn** | Cho phép Lễ tân ghi nhận giao dịch thanh toán bằng tiền mặt (`CashPayment`) tại quầy cho tiền đặt cọc (đặt tại quầy) hoặc tất toán `Folio` khi trả phòng, đồng thời tính tiền thối lại cho khách. |
| **Tiền điều kiện (Preconditions)** | - `Lễ tân` đã đăng nhập vào cổng quản lý quầy lễ tân.<br>- Đang trong quy trình `Thanh toán` (`UC-17`) với số tiền phải thu `amount > 0`. |
| **Hậu điều kiện thành công (Postconditions)** | - Tạo mới giao dịch `CashPayment` (`paymentType = 'TIEN_MAT'`, `status = 'SUCCEEDED'`) gắn mã nhân viên thu ngân và thời điểm thu vào bảng `payments`. |
| **Quan hệ Use Case** | - **Tổng quát hóa:** Là Use Case con kế thừa (Generalization) từ **`Thanh toán`** (`UC-17`). |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. `Lễ tân` chọn phương thức **"Tiền mặt"**.<br>2. Hệ thống hiển thị số tiền cần thu (`amount`) và ô nhập số tiền mặt thực nhận từ khách (`cashReceived`).<br>3. `Lễ tân` nhận tiền mặt từ khách, kiểm đếm và nhập `cashReceived` (mặc định bằng `amount`).<br>4. Hệ thống tính số tiền thối lại (`changeAmount = cashReceived - amount`).<br>5. `Lễ tân` nhấn xác nhận đã thu đủ tiền; hệ thống tạo đối tượng `CashPayment` (`status = SUCCEEDED`), lưu vào bảng `payments`, trả kết quả hoàn tất cho `UC-17` và ghi `Audit Log`. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **3a. Số tiền nhập thực nhận nhỏ hơn số tiền phải thu (`cashReceived < amount`):**<br>&nbsp;&nbsp;- 3a.1. Hệ thống báo lỗi *"Số tiền thu chưa đủ để tất toán (`BR-12`)"* và chặn xác nhận cho đến khi thu đủ hoặc tách phương thức thanh toán khác. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-03`, `BR-12`. |

---

### 4.2.21. Đặc tả Use Case: `UC-21` — Xuất hóa đơn

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-21` |
| **Tên Use Case** | `Xuất hóa đơn` *(khớp 100% với `uml/ch4_uc_tong_quat.puml` và `ch4_uc_cum_3.puml`)* |
| **Thành viên phụ trách** | Võ Huỳnh Thanh Tâm (Cụm 3) |
| **Tác nhân chính (Primary Actor)** | `Kế toán` *(phối hợp cùng `Lễ tân` khi phát hành hóa đơn sau Check-out)* |
| **Tác nhân phụ / Hệ thống ngoài** | Không có |
| **Mô tả ngắn gọn** | Tạo, tra cứu, đối soát và kết xuất hóa đơn chính thức (`Invoice` kèm thuế VAT nếu khách/doanh nghiệp yêu cầu) từ hồ sơ `Folio` đã tất toán hoàn toàn (`SETTLED`). |
| **Tiền điều kiện (Preconditions)** | - `Kế toán` (hoặc `Lễ tân`) đã đăng nhập với phân quyền hợp lệ.<br>- `Folio` tương ứng đã được tất toán xong (`status == 'SETTLED'`, `balanceDue == 0` theo `BR-12`). |
| **Hậu điều kiện thành công (Postconditions)** | - Tạo mới hoặc lưu bản ghi `Invoice` trong bảng `invoices` với `invoiceNumber` duy nhất, `issuedAt`, `totalAmount`, `taxAmount`, `grandTotal` và thông tin xuất hóa đơn (tên công ty, mã số thuế nếu có).<br>- Kết xuất bản in / tệp PDF hóa đơn chính xác khớp 100% với `Folio` và các `Payment`. |
| **Quan hệ Use Case** | - `<<include>>`: Không có.<br>- `<<extend>>`: Không có.<br>- Tổng quát hóa: Không có. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. Sau khi `Folio` được tất toán khi Trả phòng (`UC-16`) hoặc khi `Kế toán` mở danh sách hóa đơn/đối soát, tác nhân chọn yêu cầu **"Xuất hóa đơn"**.<br>2. Hệ thống kiểm tra trạng thái `Folio.status == 'SETTLED'` và `balanceDue == 0` (`BR-12`).<br>3. Tác nhân kiểm tra hoặc bổ sung thông tin xuất hóa đơn VAT (tên đơn vị/cá nhân, mã số thuế, địa chỉ, email nhận hóa đơn điện tử).<br>4. Hệ thống gọi `Invoice.generateFromFolio(folio)` tính `totalAmount`, thuế VAT (`taxAmount`), tổng thanh toán (`grandTotal`), sinh mã số hóa đơn duy nhất (`invoiceNumber`, VD: `INV-202612-001`) và lưu vào bảng `invoices`.<br>5. Tác nhân chọn **"In / Xuất PDF"**; hệ thống gọi `Invoice.exportPdf()` hiển thị bản xem trước đầy đủ từng đêm phòng, các khoản `FolioCharge`, tiền cọc đã trừ và chữ ký số/biên nhận để in hoặc tải về. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **2a. `Folio` chưa tất toán (`balanceDue > 0`):**<br>&nbsp;&nbsp;- 2a.1. Hệ thống chặn phát hành hóa đơn chính thức theo `BR-12` và thông báo phải hoàn tất thanh toán trước.<br>- **4a. Hóa đơn cho `Folio` này đã được tạo trước đó:**<br>&nbsp;&nbsp;- 4a.1. Hệ thống không sinh hóa đơn trùng lặp mà mở lại bản ghi `Invoice` hiện hữu để xem hoặc in lại. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-12`, `NFR-04` *(lưu vết đối soát kế toán)*. |

---

### 4.2.22. Đặc tả Use Case: `UC-22` — Cập nhật tình trạng buồng phòng

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-22` *(tương ứng `UC-07` trong báo cáo gốc)* |
| **Tên Use Case** | `Cập nhật tình trạng buồng phòng` *(khớp 100% với `uml/ch4_uc_tong_quat.puml` và `ch4_uc_cum_4.puml`)* |
| **Thành viên phụ trách** | Nguyễn Hoài Quân (Cụm 4) |
| **Tác nhân chính (Primary Actor)** | `Nhân viên buồng phòng` |
| **Tác nhân phụ / Hệ thống ngoài** | `Lễ tân`, `Quản lý` *(nhận đồng bộ trạng thái phòng lên Sơ đồ phòng theo ngày)* |
| **Mô tả ngắn gọn** | Cho phép nhân viên buồng phòng theo dõi danh sách phòng theo 5 trạng thái (`Trống sạch`, `Có khách`, `Trống bẩn`, `Đang dọn`, `Bảo trì`), cập nhật tiến độ dọn buồng theo vòng đời chuẩn (`Trống bẩn` $\rightarrow$ `Đang dọn` $\rightarrow$ `Trống sạch`), hoặc nghiệm thu hoàn tất bảo trì phòng và ghi nhật ký `housekeeping_logs`. |
| **Tiền điều kiện (Preconditions)** | - `Nhân viên buồng phòng` đã đăng nhập vào hệ thống với phân quyền hợp lệ (`RBAC`).<br>- Danh sách `Room` trong bảng `rooms` đã được khởi tạo. |
| **Hậu điều kiện thành công (Postconditions)** | - Cập nhật `Room.status` đúng chuyển đổi hợp lệ của máy trạng thái `SMD-01` trong bảng `rooms`.<br>- Lưu 01 bản ghi nhật ký vào `housekeeping_logs` (mã phòng, trạng thái cũ, trạng thái mới, nhân viên thực hiện, thời gian, ghi chú).<br>- Đồng bộ tức thì trạng thái phòng mới lên Sơ đồ phòng (`UC-11`) của Lễ tân. |
| **Quan hệ Use Case** | - `<<include>>`: Không có.<br>- `<<extend>>`: `Báo cáo bảo trì phòng` (`UC-23`) tại Extension Point `Báo cáo bảo trì` khi `[Phát hiện sự cố / hỏng hóc]`.<br>- Tổng quát hóa: Không có. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. `Nhân viên buồng phòng` truy cập màn hình **Quản lý buồng phòng (Housekeeping Board)**.<br>2. Hệ thống hiển thị danh sách 20 phòng theo tầng kèm 5 trạng thái chuẩn (`Trống sạch`, `Có khách`, `Trống bẩn`, `Đang dọn`, `Bảo trì`), ưu tiên lọc phòng `Trống bẩn` và `Đang dọn`.<br>3. *(Extension Point: `Báo cáo bảo trì`)* Nhân viên chọn một phòng đang ở trạng thái `Trống bẩn` (VD: `P.301` vừa Check-out) và bấm **"Bắt đầu dọn buồng"**. *(Nếu phát hiện hỏng hóc cần bảo trì, chuyển sang `UC-23`)*.<br>4. Hệ thống gọi `Room.changeStatus(DANG_DON)`, cập nhật bảng `rooms` sang `Đang dọn` và ghi nhật ký vào `housekeeping_logs`.<br>5. Sau khi vệ sinh và kiểm tra tiện nghi/Minibar đạt chuẩn, nhân viên bấm **"Hoàn tất dọn buồng"**.<br>6. Hệ thống gọi `Room.changeStatus(TRONG_SACH)`, cập nhật bảng `rooms` sang `Trống sạch`, ghi nhật ký `housekeeping_logs` và mở khóa cho phép `Lễ tân` gán phòng này khi nhận phòng (`UC-12`). |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **3a. Phát hiện hỏng hóc thiết bị khi kiểm tra phòng (`<<extend>>` `UC-23`):**<br>&nbsp;&nbsp;- 3a.1. Tại Extension Point `Báo cáo bảo trì`, nhân viên kích hoạt `UC-23` (`Báo cáo bảo trì phòng`) để chuyển phòng sang `Bảo trì`.<br>- **3b. Nghiệm thu hoàn tất sửa chữa cho phòng đang ở trạng thái `Bảo trì`:**<br>&nbsp;&nbsp;- 3b.1. Nhân viên buồng phòng (hoặc Quản lý) chọn **"Hoàn tất bảo trì"** để chuyển phòng từ `Bảo trì` về `Trống bẩn` (dọn lại) hoặc `Trống sạch` và ghi `housekeeping_logs`.<br>- **3c. Chuyển đổi trạng thái trái quy tắc `SMD-01` (VD: từ `Có khách` sang `Trống sạch` hoặc `Bảo trì`):**<br>&nbsp;&nbsp;- 3c.1. Hệ thống chặn thao tác, giữ nguyên trạng thái phòng và thông báo phải thực hiện Trả phòng (`UC-16`) hoặc Đổi phòng (`UC-14`) trước.<br>- **5a. Phát hiện khách tiêu thụ Minibar trong quá trình dọn phòng:**<br>&nbsp;&nbsp;- 5a.1. Nhân viên ghi nhận tiêu thụ Minibar qua `UC-15` hoặc ghi chú vào `housekeeping_logs` để Lễ tân cập nhật `Folio`. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-02`, `BR-11`, `NFR-04` *(nhân viên buồng phòng chỉ thao tác trạng thái buồng, không xem doanh thu hay CCCD/Hộ chiếu khách)*. |

---

### 4.2.23. Đặc tả Use Case: `UC-23` — Báo cáo bảo trì phòng

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-23` |
| **Tên Use Case** | `Báo cáo bảo trì phòng` *(khớp 100% với `uml/ch4_uc_cum_4.puml`)* |
| **Thành viên phụ trách** | Nguyễn Hoài Quân (Cụm 4) |
| **Tác nhân chính (Primary Actor)** | `Nhân viên buồng phòng` |
| **Tác nhân phụ / Hệ thống ngoài** | `Quản lý`, `Lễ tân` *(nhận cảnh báo giảm quỹ phòng khả dụng)* |
| **Mô tả ngắn gọn** | Cho phép nhân viên buồng phòng lập báo cáo sự cố kỹ thuật/hư hỏng tài sản đối với phòng không có khách lưu trú, chuyển phòng sang trạng thái `Bảo trì` (`BAO_TRI`) và tự động trừ phòng này khỏi quỹ phòng khả dụng khi đặt phòng. |
| **Tiền điều kiện (Preconditions)** | - `Nhân viên buồng phòng` đã đăng nhập vào hệ thống (`RBAC`).<br>- Phòng mục tiêu đang ở trạng thái `Trống sạch`, `Trống bẩn` hoặc `Đang dọn` *(thỏa điều kiện mở rộng `[Phát hiện sự cố / hỏng hóc]` tại `UC-22`)*. |
| **Hậu điều kiện thành công (Postconditions)** | - `Room.status` chuyển sang `BAO_TRI` trong bảng `rooms`.<br>- Lưu biên bản mô tả sự cố, mức độ ưu tiên vào bảng `housekeeping_logs`.<br>- Tự động loại phòng khỏi tổng số phòng hoạt động (`totalActiveRooms`) khi tính `getAvailableCount()` để không bán nhầm phòng đang hỏng (`BR-11`). |
| **Quan hệ Use Case** | - Là Use Case mở rộng (**`<<extend>>`**) cho **`Cập nhật tình trạng buồng phòng`** (`UC-22`) tại Extension Point `Báo cáo bảo trì` khi `[Phát hiện sự cố / hỏng hóc]`. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. Khi kiểm tra phòng ở trạng thái `Trống sạch`, `Trống bẩn` hoặc `Đang dọn` trên màn hình Buồng phòng (`UC-22`), `Nhân viên buồng phòng` phát hiện hư hỏng thiết bị (điều hòa, điện nước, nội thất).<br>2. Nhân viên nhấn **"Báo cáo bảo trì phòng"**.<br>3. Hệ thống kiểm tra trạng thái phòng hiện tại (`Room.status != 'CO_KHACH'`) và hiển thị biểu mẫu nhập chi tiết sự cố (mô tả hư hỏng, mức độ khẩn cấp, thời gian dự kiến khắc phục).<br>4. Nhân viên điền thông tin sự cố và bấm xác nhận.<br>5. Hệ thống gọi `Room.changeStatus(BAO_TRI)`, cập nhật trạng thái phòng sang `Bảo trì` trong bảng `rooms`, ghi nhận vào `housekeeping_logs` và đồng bộ giảm `totalActiveRooms` khi kiểm tra phòng trống (`UC-05`).<br>6. Hệ thống gửi cảnh báo lên Sơ đồ phòng cho `Lễ tân` và `Quản lý` biết phòng đang tạm ngưng khai thác. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **3a. Ngoại lệ nghiêm ngặt — Cố tình báo cáo chuyển phòng đang `Có khách` (`CO_KHACH`) sang `Bảo trì`:**<br>&nbsp;&nbsp;- 3a.1. Hệ thống **chặn hoàn toàn thao tác** và báo lỗi: *"Không thể chuyển phòng đang có khách sang trạng thái Bảo trì. Vui lòng yêu cầu Lễ tân thực hiện Đổi phòng cho khách trước khi bảo trì!"*.<br>&nbsp;&nbsp;- 3a.2. Giữ nguyên trạng thái `Có khách` cho đến khi `Lễ tân` hoàn tất `UC-14` (`Đổi phòng`), đưa phòng cũ về `Trống bẩn`.<br>- **4a. Nhân viên không nhập mô tả sự cố:**<br>&nbsp;&nbsp;- 4a.1. Hệ thống yêu cầu nhập ghi chú lý do bảo trì trước khi lưu nhật ký. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-02`, `BR-11`. |

---

### 4.2.24. Đặc tả Use Case: `UC-24` — Quản lý hồ sơ khách lưu trú

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-24` *(tương ứng `UC-08` trong báo cáo gốc)* |
| **Tên Use Case** | `Quản lý hồ sơ khách lưu trú` *(khớp 100% với `uml/ch4_uc_tong_quat.puml` và `ch4_uc_cum_4.puml`)* |
| **Thành viên phụ trách** | Nguyễn Hoài Quân (Cụm 4) |
| **Tác nhân chính (Primary Actor)** | `Lễ tân`, `Quản lý` |
| **Tác nhân phụ / Hệ thống ngoài** | `Hệ thống thông báo lưu trú của cơ quan công an` *(tiếp nhận dữ liệu `Guest` đạt chuẩn khi Check-in)* |
| **Mô tả ngắn gọn** | Cho phép Lễ tân và Quản lý tạo mới, tìm kiếm, cập nhật thông tin định danh (`CCCD` / `Passport`, quốc tịch, số điện thoại, email) của khách lưu trú (`Guest`) và tra cứu lịch sử các lượt `Booking` / `Stay` trước đây phục vụ chăm sóc khách hàng và khai báo lưu trú. |
| **Tiền điều kiện (Preconditions)** | - `Lễ tân` hoặc `Quản lý` đã đăng nhập với quyền truy cập dữ liệu khách hàng (`RBAC` theo `NFR-04`). |
| **Hậu điều kiện thành công (Postconditions)** | - Hồ sơ `Guest` được tạo mới hoặc cập nhật chính xác trong bảng `guests`.<br>- Dữ liệu định danh đạt chuẩn `Guest.validateIdentityForPolice() == true`, sẵn sàng cho `UC-13` (`Gửi thông báo lưu trú`).<br>- Mọi thao tác chỉnh sửa hồ sơ nhạy cảm được ghi vào `Audit Log`. |
| **Quan hệ Use Case** | - `<<include>>`: Không có.<br>- `<<extend>>`: Không có.<br>- Tổng quát hóa: Không có. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. `Lễ tân` hoặc `Quản lý` mở phân hệ **Hồ sơ khách lưu trú (`guests`)**.<br>2. Tác nhân nhập từ khóa tìm kiếm (họ tên `fullName`, số điện thoại `phone`, hoặc số giấy tờ `idNumber`).<br>3. Hệ thống truy vấn bảng `guests` (hỗ trợ tìm có dấu và không dấu) và hiển thị danh sách khách phù hợp kèm số lượt lưu trú.<br>4. Tác nhân chọn một hồ sơ `Guest` để xem chi tiết.<br>5. Hệ thống hiển thị đầy đủ thông tin cá nhân và **Lịch sử lưu trú** (liên kết `guests` $\leftrightarrow$ `stay_guests` $\leftrightarrow$ `stays` $\leftrightarrow$ `bookings` gồm ngày ở, số phòng, trạng thái khai báo lưu trú `residenceDeclared`).<br>6. Khi cần bổ sung hoặc sửa thông tin (VD: cập nhật số CCCD/Hộ chiếu), tác nhân chỉnh sửa và bấm **"Lưu hồ sơ"**.<br>7. Hệ thống gọi `Guest.validateIdentityForPolice()` kiểm tra định dạng số CCCD (12 chữ số với công dân Việt Nam) hoặc Hộ chiếu + quốc tịch (khách nước ngoài), kiểm tra không trùng số giấy tờ với khách khác, lưu vào bảng `guests` và ghi `Audit Log`. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **3a. Khách hàng mới chưa có hồ sơ trong hệ thống:**<br>&nbsp;&nbsp;- 3a.1. Tác nhân chọn **"Thêm hồ sơ khách mới"**, nhập `fullName`, `idType`, `idNumber`, `nationality`, `phone`, `guestType` (`Khách lẻ` / `Khách đoàn`).<br>&nbsp;&nbsp;- 3a.2. Hệ thống xác thực `validateIdentityForPolice()`, kiểm tra trùng `idNumber` và lưu mới vào `guests`.<br>- **7a. Số CCCD/Hộ chiếu sai định dạng hoặc bị trùng với hồ sơ `guestId` khác:**<br>&nbsp;&nbsp;- 7a.1. Hệ thống từ chối lưu và hiển thị lỗi chi tiết tại trường `idNumber` để kiểm tra lại.<br>- **7b. Rà soát danh sách khách đang lưu trú chưa gửi khai báo lưu trú (`BR-10`):**<br>&nbsp;&nbsp;- 7b.1. Tác nhân lọc các `Stay` đang hoạt động có `residenceDeclared == false` để bổ sung giấy tờ và gửi khai báo trước mốc `23:00` / `08:00`. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-10`, `NFR-04` *(bảo vệ thông tin cá nhân CCCD/Hộ chiếu và ghi nhật ký truy cập)*. |

---

### 4.2.25. Đặc tả Use Case: `UC-25` — Quản lý loại phòng và phòng

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-25` |
| **Tên Use Case** | `Quản lý loại phòng và phòng` *(khớp 100% với `uml/ch4_uc_tong_quat.puml` và `ch4_uc_cum_5.puml`)* |
| **Thành viên phụ trách** | Lê Anh Kiệt (Cụm 5) |
| **Tác nhân chính (Primary Actor)** | `Quản lý` |
| **Tác nhân phụ / Hệ thống ngoài** | Không có |
| **Mô tả ngắn gọn** | Cho phép Quản lý xem, thêm mới, chỉnh sửa thông tin danh mục hạng phòng (`RoomType`: tên hạng, giá cơ bản `basePrice`, sức chứa tối đa, diện tích, mô tả tiện nghi) và quản lý danh sách các phòng vật lý (`Room`: số phòng `101`–`403`, tầng, thuộc hạng phòng nào). |
| **Tiền điều kiện (Preconditions)** | - `Quản lý` đã đăng nhập vào hệ thống với quyền quản trị (`RBAC`). |
| **Hậu điều kiện thành công (Postconditions)** | - Thông tin `RoomType` trong bảng `room_types` hoặc `Room` trong bảng `rooms` được cập nhật hợp lệ, duy trì quan hệ `RoomType 1 -- 1..* Room`.<br>- Giá cơ bản (`basePrice`) mới áp dụng cho các lượt tìm kiếm và đặt phòng phát sinh mới (không làm thay đổi các `Booking`/`Stay` đã chốt trước đó).<br>- Ghi nhật ký kiểm toán (`Audit Log`). |
| **Quan hệ Use Case** | - `<<include>>`: Không có.<br>- `<<extend>>`: Không có.<br>- Tổng quát hóa: Không có. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. `Quản lý` truy cập phân hệ **Quản lý loại phòng và phòng**.<br>2. Hệ thống truy vấn bảng `room_types` và `rooms`, hiển thị 4 hạng phòng chuẩn (`Standard`, `Superior`, `Deluxe`, `Family Suite`) kèm số lượng phòng vật lý từng hạng và danh sách 20 phòng (`101–403`).<br>3. Khi cần điều chỉnh thông tin hạng phòng, `Quản lý` chọn một `RoomType`, cập nhật tên, `basePrice`, sức chứa tối đa (`maxCapacity`), diện tích hoặc tiện nghi và nhấn **"Lưu hạng phòng"**.<br>4. Khi cần thêm hoặc điều chỉnh phòng vật lý, `Quản lý` chọn **"Thêm phòng"** hoặc chọn `Room` hiện có để cập nhật `roomNumber`, `floor` và liên kết `roomTypeId`.<br>5. Hệ thống kiểm tra tính hợp lệ (`basePrice > 0`, `maxCapacity > 0`, `roomNumber` không trùng lặp) và lưu thay đổi vào `room_types` / `rooms` kèm `Audit Log`. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **4a. Số phòng vật lý (`roomNumber`) bị trùng lặp hoặc bỏ trống thông tin bắt buộc:**<br>&nbsp;&nbsp;- 4a.1. Hệ thống từ chối lưu và thông báo lỗi trùng mã/số phòng.<br>- **4b. Cố tình xóa `RoomType` hoặc `Room` đang có `Booking`/`Stay` hoạt động:**<br>&nbsp;&nbsp;- 4b.1. Ràng buộc khóa ngoại (`FOREIGN KEY`) và kiểm tra nghiệp vụ chặn xóa để bảo toàn toàn vẹn dữ liệu lịch sử; gợi ý chuyển phòng sang trạng thái `Bảo trì` nếu tạm ngừng phục vụ. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-02` *(phân biệt rõ `RoomType` và `Room`)*, `BR-08`, `NFR-04`. |

---

### 4.2.26. Đặc tả Use Case: `UC-26` — Cấu hình giá theo mùa và cuối tuần

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-26` *(tương ứng `UC-09` trong báo cáo gốc)* |
| **Tên Use Case** | `Cấu hình giá theo mùa và cuối tuần` *(khớp 100% với `uml/ch4_uc_tong_quat.puml` và `ch4_uc_cum_5.puml`)* |
| **Thành viên phụ trách** | Lê Anh Kiệt (Cụm 5) |
| **Tác nhân chính (Primary Actor)** | `Quản lý` |
| **Tác nhân phụ / Hệ thống ngoài** | Không có |
| **Mô tả ngắn gọn** | Cho phép `Quản lý` thiết lập, cập nhật các giai đoạn mùa giá (`Season` với `priceMultiplier`) và chính sách giá cuối tuần (`RatePlan` với `weekendMultiplier`, tỷ lệ đặt cọc `depositPercent`), đảm bảo các `Season` không chồng lấn khoảng ngày và xem trước công thức tính giá từng đêm. |
| **Tiền điều kiện (Preconditions)** | - `Quản lý` đã đăng nhập vào hệ thống với quyền quản trị (`RBAC`).<br>- Danh mục `RoomType` cùng `basePrice` đã được khởi tạo trong bảng `room_types`. |
| **Hậu điều kiện thành công (Postconditions)** | - Bản ghi `Season` mới hoặc cập nhật (`seasonId`, `name`, `period: DateRange`, `priceMultiplier`) được lưu vào bảng `seasons` và không chồng lấn với bất kỳ `Season` nào khác.<br>- Bản ghi `RatePlan` (`weekendMultiplier`, `isRefundable`, `depositPercent`) được lưu/cập nhật vào bảng `rate_plans`.<br>- Công thức tính giá từng đêm áp dụng ngay cho các lượt tra cứu giá (`UC-03`) và `Booking` mới (`UC-04`); ghi nhận `Audit Log`. |
| **Quan hệ Use Case** | - `<<include>>`: Không có.<br>- `<<extend>>`: Không có.<br>- Tổng quát hóa: Không có. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. `Quản lý` mở chức năng **"Cấu hình giá theo mùa và cuối tuần"**.<br>2. Hệ thống hiển thị danh sách `Season` hiện có (`name`, `DateRange`, `priceMultiplier`), danh sách `RatePlan` (`weekendMultiplier`, `isRefundable`, `depositPercent`) và bảng mô phỏng giá từng đêm theo từng `RoomType`.<br>3. Để thêm mùa giá mới, `Quản lý` chọn **"Thêm mùa giá mới"**, nhập `name`, `startDate`, `endDate` tạo `period: DateRange` $[a, b)$ và nhập `priceMultiplier` (VD: `1.30` cao điểm, `1.00` bình thường, `0.85` thấp điểm theo `BR-08`).<br>4. Hệ thống kiểm tra `startDate < endDate` (`BR-01`), `priceMultiplier > 0` và kiểm tra chống chồng lấn bằng `newSeason.period.overlaps(existingSeason.period)` theo điều kiện $(a_1 < b_2) \land (a_2 < b_1)$ trên toàn bộ bảng `seasons`.<br>5. Khi không chồng lấn, hệ thống lưu bản ghi `Season` vào `seasons`.<br>6. `Quản lý` chọn cấu hình `RatePlan`, nhập `weekendMultiplier` (VD: `1.20` cho đêm Thứ Sáu và Thứ Bảy, `1.00` ngày thường), `isRefundable`, `depositPercent` (`30%` tiêu chuẩn, `100%` không hoàn hủy theo `BR-03`) rồi nhấn **"Lưu cấu hình"**.<br>7. Hệ thống kiểm tra hợp lệ (`weekendMultiplier > 0`, $0 \le \text{depositPercent} \le 100$), lưu vào bảng `rate_plans` và ghi `Audit Log`.<br>8. Hệ thống làm mới bảng mô phỏng giá từng đêm $d \in [a, b)$ theo công thức `BR-08`: $\text{Giá đêm}(d) = \text{basePrice} \times \text{seasonMultiplier}(d) \times \text{weekendMultiplier}(d)$. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **4a. Khoảng ngày `DateRange` không hợp lệ (`startDate >= endDate`):**<br>&nbsp;&nbsp;- 4a.1. Hệ thống báo lỗi *"Ngày kết thúc phải lớn hơn ngày bắt đầu"* và yêu cầu nhập lại.<br>- **4b. Khoảng ngày của `Season` mới bị chồng lấn với `Season` hiện có (`overlaps() == true`):**<br>&nbsp;&nbsp;- 4b.1. Hệ thống chặn lưu, chỉ rõ tên `Season` bị xung đột và yêu cầu điều chỉnh khoảng ngày.<br>- **6a. Chỉnh sửa hoặc xóa một `Season` hiện có:**<br>&nbsp;&nbsp;- 6a.1. Nếu chỉnh sửa `period`, kiểm tra lại chồng lấn (loại trừ chính `seasonId` đang sửa); nếu xóa, các đêm không thuộc `Season` nào áp dụng mặc định `seasonMultiplier = 1.00`.<br>- **7a. Hệ số giá `<= 0` hoặc `depositPercent` ngoài `[0, 100]`:**<br>&nbsp;&nbsp;- 7a.1. Hệ thống báo lỗi và giữ nguyên cấu hình cũ. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-01`, `BR-03`, `BR-08`. |

---

### 4.2.27. Đặc tả Use Case: `UC-27` — Xem báo cáo công suất phòng và doanh thu

| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-27` *(tương ứng `UC-10` trong báo cáo gốc)* |
| **Tên Use Case** | `Xem báo cáo công suất phòng và doanh thu` *(khớp 100% với `uml/ch4_uc_tong_quat.puml` và `ch4_uc_cum_5.puml`)* |
| **Thành viên phụ trách** | Lê Anh Kiệt (Cụm 5) |
| **Tác nhân chính (Primary Actor)** | `Quản lý`, `Kế toán` |
| **Tác nhân phụ / Hệ thống ngoài** | Không có |
| **Mô tả ngắn gọn** | Cho phép `Quản lý` và `Kế toán` thống kê hiệu quả kinh doanh theo khoảng thời gian `DateRange` thông qua tỷ lệ lấp đầy phòng (Occupancy Rate %), doanh thu tiền phòng/dịch vụ phát sinh theo từng phương thức thanh toán và tỷ lệ `No-show` / hủy phòng. |
| **Tiền điều kiện (Preconditions)** | - `Quản lý` hoặc `Kế toán` đã đăng nhập với quyền xem báo cáo (`RBAC`).<br>- Hệ thống có dữ liệu trong các bảng `room_types`, `rooms`, `bookings`, `stays`, `folios`, `folio_charges`, `payments`, `invoices`. |
| **Hậu điều kiện thành công (Postconditions)** | - Hiển thị chính xác các chỉ số KPI (Occupancy Rate %, Tổng doanh thu, Doanh thu phòng, Doanh thu dịch vụ, Tỷ lệ `No-show` % & Hủy phòng), biểu đồ và bảng số liệu chi tiết.<br>- Nếu xuất báo cáo, tệp kết xuất khớp hoàn toàn số liệu hiển thị.<br>- Không làm thay đổi dữ liệu nghiệp vụ trong CSDL. |
| **Quan hệ Use Case** | - `<<include>>`: Không có.<br>- `<<extend>>`: Không có.<br>- Tổng quát hóa: Không có. |
| **Luồng sự kiện chính (Basic Flow / Main Success Scenario)** | 1. `Quản lý` hoặc `Kế toán` mở chức năng **"Xem báo cáo công suất phòng và doanh thu"**.<br>2. Hệ thống hiển thị bộ lọc mặc định: khoảng ngày `DateRange` $[a, b)$, loại phòng (`RoomType`), kênh đặt phòng (Website, OTA, Tại quầy) và phương thức thanh toán.<br>3. Tác nhân chọn điều kiện lọc và nhấn **"Xem báo cáo"**.<br>4. Hệ thống kiểm tra `startDate < endDate` (`BR-01`) và tổng hợp số liệu từ CSDL:<br>&nbsp;&nbsp;- **Công suất phòng (Occupancy Rate %):** $\text{Occupancy Rate (\%)} = \frac{\text{Tổng số đêm phòng đã sử dụng (Room-Nights Sold)}}{\text{Tổng số đêm phòng khả dụng (Available Room-Nights)}} \times 100\%$.<br>&nbsp;&nbsp;- **Doanh thu phòng và dịch vụ:** tách riêng **Doanh thu tiền phòng** (`totalRoomCharge - discountAmount`), **Doanh thu dịch vụ phát sinh** (theo `Minibar`, `Giặt là`, `Nhà hàng`, `Spa / Khác`) và **Tổng doanh thu thực thu** theo `CardPayment`, `BankTransferPayment`, `CashPayment`.<br>&nbsp;&nbsp;- **Tỷ lệ `No-show` và Hủy phòng:** $\text{Tỷ lệ No-show (\%)} = \frac{\text{Số Booking } \texttt{KHONG\_DEN}}{\text{Tổng số Booking đã xác nhận đến trong } [a, b)} \times 100\%$ (kèm thống kê đơn `DA_HUY` và phần cọc giữ lại theo `BR-04`, `BR-05`).<br>5. Hệ thống hiển thị các thẻ KPI tổng hợp, biểu đồ trực quan và bảng số liệu chi tiết.<br>6. Khi cần lưu trữ/đối soát, tác nhân nhấn **"Xuất báo cáo (PDF / Excel)"** để tải xuống. |
| **Luồng thay thế / Mở rộng (Alternative / Extension Flows)** | - **4a. Khoảng ngày lọc không hợp lệ (`startDate >= endDate`):**<br>&nbsp;&nbsp;- 4a.1. Hệ thống báo lỗi *"Ngày kết thúc phải lớn hơn ngày bắt đầu"* và yêu cầu chọn lại.<br>- **4b. Không có dữ liệu lưu trú/doanh thu trong khoảng ngày đã chọn:**<br>&nbsp;&nbsp;- 4b.1. Hiển thị các chỉ số ở mức `0%` / `0 VNĐ` kèm thông báo không có phát sinh.<br>- **6a. `Kế toán` mở chế độ đối soát giao dịch chi tiết:**<br>&nbsp;&nbsp;- 6a.1. Hiển thị chi tiết từng `Invoice` và từng giao dịch `Payment` theo phương thức để đối chiếu sổ quỹ cuối kỳ. |
| **Quy tắc nghiệp vụ liên quan (Business Rules)** | `BR-01`, `BR-04`, `BR-05`, `BR-08`, `BR-12`. |
