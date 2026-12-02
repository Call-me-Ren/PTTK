### Đặc tả chi tiết Use Case — Cụm 2: Nghiệp vụ Lễ tân (Nguyễn Trí Cường)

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
