### Cụm 5: Giá mùa & Báo cáo (Lê Anh Kiệt)

#### Đặc tả Use Case: `UC-09` — Cấu hình giá theo mùa và cuối tuần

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

#### Đặc tả Use Case: `UC-10` — Xem báo cáo công suất phòng và doanh thu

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
