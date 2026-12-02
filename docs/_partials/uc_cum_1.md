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
