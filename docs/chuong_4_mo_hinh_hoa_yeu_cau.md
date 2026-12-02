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
