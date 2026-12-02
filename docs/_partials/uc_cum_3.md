### Cụm 3 — Dịch vụ, Trả phòng & Thanh toán (Võ Huỳnh Thanh Tâm)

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
5. `Lễ tân` cùng khách đối chiếu, xác nhận bảng kê chi phí `Folio`.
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
