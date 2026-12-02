# CHƯƠNG 5. PHÂN TÍCH

---

## 5.1. Sơ đồ Lớp Mức Phân tích (Analysis Class Diagram)

Sơ đồ Lớp Mức Phân tích mô hình hóa cấu trúc tĩnh của miền nghiệp vụ **Đặt phòng và Quản lý Khách sạn**, phản ánh đầy đủ các thực thể cốt lõi, đối tượng giá trị (`Value Object`), thuộc tính, phương thức nghiệp vụ, bội số liên kết (`Multiplicity`) và quan hệ kế thừa/cấu thành.

![Sơ đồ Lớp Mức Phân tích (Analysis Class Diagram)](../uml/ch5_class_analysis.png)

### 5.1.1. Tổng quan 17 lớp miền nghiệp vụ và 2 kiểu liệt kê trạng thái

Mô hình phân tích gồm **17 lớp miền** (trong đó có **14 lớp thực thể / đối tượng giá trị cốt lõi** và **3 lớp con** kế thừa từ lớp trừu tượng `Payment`) cùng **2 kiểu liệt kê (`Enumeration`)**:

1. **Nhóm Định giá, Khuyến mãi & Thời gian (4 lớp):**
   - `DateRange` *(Value Object)*: Biểu diễn khoảng ngày nửa mở $[a, b)$ theo mẫu **Range** của Martin Fowler (`includes()`, `overlaps()`, `getNights()`).
   - `Season`: Quản lý mùa giá (Cao điểm, Bình thường, Thấp điểm) gắn với `DateRange` (`period`).
   - `RatePlan`: Chính sách giá theo loại gói (Giá tiêu chuẩn, Không hoàn hủy), hệ số cuối tuần (`weekendMultiplier`) và tỷ lệ đặt cọc (`depositPercent`).
   - `PromotionCode`: Mã khuyến mãi áp dụng có điều kiện (`<<extend>>` tại `UC-01`), kiểm tra thời hạn `validPeriod`, số lượt dùng và giá trị tối thiểu.
2. **Nhóm Quỹ phòng & Đặt giữ chỗ / Lưu trú (5 lớp):**
   - `RoomType`: Hạng phòng (`Standard`, `Superior`, `Deluxe`, `Family Suite`), nắm tổng quỹ phòng hoạt động (`totalActiveRooms`), giá cơ bản (`basePrice`) và tính phòng trống (`getAvailableCount()`).
   - `Room`: Phòng vật lý cụ thể (`roomNumber`, `floor`), mang trạng thái buồng thực tế (`RoomStatus`) và kiểm tra sẵn sàng gán lưu trú (`isAvailable()`).
   - `Booking`: Đơn đặt phòng giữ chỗ theo `RoomType`, `roomQuantity` và `DateRange` (`period`), mang trạng thái `BookingStatus` và thời hạn giữ chỗ `holdExpiresAt` (15 phút).
   - `Stay`: Lượt lưu trú thực tế tại một `Room` cụ thể từ Check-in đến Check-out, lưu `actualPeriod`, `checkInTime`, `checkOutTime` và trạng thái thông báo lưu trú (`residenceDeclared`).
   - `Guest`: Hồ sơ khách đặt phòng và từng khách thực tế lưu trú tại phòng (CCCD/Hộ chiếu, quốc tịch) phục vụ khai báo lưu trú theo Luật Cư trú.
3. **Nhóm Tài chính, Dịch vụ & Thanh toán (8 lớp):**
   - `Folio`: Hồ sơ công nợ của một lượt lưu trú `Stay`, tổng hợp tiền phòng, dịch vụ, tiền cọc đã khấu trừ, giảm giá và số dư `balanceDue`.
   - `FolioCharge`: Từng dòng khoản mục phí phát sinh trong `Folio` (quan hệ **Composition** `Folio 1 *-- 0..* FolioCharge`), đóng băng đơn giá `unitPrice` tại thời điểm ghi nhận.
   - `Service`: Danh mục dịch vụ phụ trợ (Minibar, Giặt là, Nhà hàng, Spa/Khác).
   - `Invoice`: Hóa đơn chính thức xuất từ `Folio` sau khi tất toán (`balanceDue == 0`).
   - `Payment` *(Abstract)* và **3 lớp con tổng quát hóa**: `CardPayment` (Thanh toán thẻ), `BankTransferPayment` (Chuyển khoản / VietQR), `CashPayment` (Tiền mặt tại quầy).
4. **Hai kiểu liệt kê trạng thái (`Enumerations`):**
   - `RoomStatus`: `TRONG_SACH`, `CO_KHACH`, `TRONG_BAN`, `DANG_DON`, `BAO_TRI`.
   - `BookingStatus`: `TAM_GIU`, `DA_XAC_NHAN`, `DA_NHAN_PHONG`, `DA_TRA_PHONG`, `DA_HUY`, `KHONG_DEN`.

### 5.1.2. Nguyên tắc phân tách `RoomType` vs `Room` và `Booking` vs `Stay`

Theo chuẩn nghiệp vụ khách sạn (`RULE.md` §2.3), mô hình phân tích tách bạch hai cặp khái niệm thường bị gộp nhầm:

| Cặp khái niệm | Bản chất & Phạm vi trách nhiệm | Liên kết trong mô hình |
| :--- | :--- | :--- |
| **`RoomType` vs `Room`** | **`RoomType`** đại diện cho *loại/hạng phòng* dùng để niêm yết giá, tính công suất và giữ quỹ đặt phòng theo số lượng.<br>**`Room`** đại diện cho *từng phòng vật lý cụ thể* (VD: `P.301`, `P.302`) có tầng, số phòng và vòng đời dọn buồng/bảo trì độc lập. | `RoomType "1" -- "1..*" Room` *(gồm)* |
| **`Booking` vs `Stay`** | **`Booking`** là *cam kết giữ chỗ theo `RoomType`* trong khoảng `DateRange` trước khi khách đến (chưa khóa cứng số phòng vật lý, ngoại trừ khi khách check-in).<br>**`Stay`** là *lượt lưu trú thực tế* được tạo khi khách Check-in (`UC-03`), gắn với đúng một `Room` vật lý, danh sách `Guest` lưu trú và một `Folio` công nợ. Một `Booking` đặt nhiều phòng (`Khách đoàn`) có thể hiện thực thành nhiều `Stay`. | `Booking "1" -- "0..*" Stay` *(hiện thực thành)* |

---

## 5.2. Mô tả chi tiết các Lớp, Ràng buộc Nghiệp vụ & Thảo luận Thiết kế GRASP

Phần này chuẩn hóa đặc tả chi tiết toàn bộ **17 lớp miền nghiệp vụ** (gồm **14 lớp thực thể / giá trị cốt lõi** và **3 lớp con kế thừa từ `Payment`**) dựa trên Sơ đồ Lớp Mức Phân tích (`uml/ch5_class_analysis.puml`) và Từ điển Miền chuẩn (`INSTRUCTION.md` §2), làm rõ cơ sở lựa chọn quan hệ **Composition**, các ràng buộc toàn vẹn nghiệp vụ và bài phân tích phân công trách nhiệm `isAvailable(range: DateRange)` theo nguyên lý **GRASP** (Craig Larman).

---

### 5.2.1. Bảng mô tả chi tiết 17 lớp miền nghiệp vụ

> *Quy ước ký hiệu phạm vi truy cập chuẩn UML 2.5.1:* `-` (`private` — đóng gói nội bộ trong lớp), `#` (`protected` — kế thừa cho các lớp con), `+` (`public` — giao diện phương thức công khai).

| STT & Tên lớp | Ý nghĩa nghiệp vụ & Bảng CSDL ánh xạ | Thuộc tính cốt lõi (Phạm vi & Kiểu dữ liệu) | Phương thức nghiệp vụ chính | Quan hệ & Bội số (Multiplicity) |
| :---: | :--- | :--- | :--- | :--- |
| **1. `DateRange`**<br>*(Value Object)* | Đối tượng giá trị theo mẫu **Martin Fowler Range** biểu diễn khoảng ngày nửa mở $[a, b)$ từ ngày nhận phòng $a$ đến trước ngày trả phòng $b$.<br>*CSDL:* Nhúng thành cặp cột `check_in_date`, `check_out_date` (hoặc `start_date`, `end_date`). | `- startDate: Date`<br>`- endDate: Date` | `+ includes(date: Date): Boolean`<br>`+ overlaps(other: DateRange): Boolean`<br>`+ getNights(): Integer` | - `Season "1" --> "1" DateRange` (`period`)<br>- `Booking "1" --> "1" DateRange` (`period`)<br>- `Stay "1" --> "1" DateRange` (`actualPeriod`)<br>*(Nhúng làm thuộc tính `validPeriod` của `PromotionCode`)* |
| **2. `Season`** | Định nghĩa khoảng thời gian áp dụng hệ số giá theo mùa (Cao điểm Lễ/Tết, Bình thường, Thấp điểm).<br>*CSDL:* `seasons` | `- seasonId: String`<br>`- name: String`<br>`- period: DateRange`<br>`- priceMultiplier: Double` | `+ appliesTo(date: Date): Boolean` | - `Season "1" --> "1" DateRange` (`period`) |
| **3. `RatePlan`** | Chính sách giá và điều kiện đặt phòng (Giá tiêu chuẩn, Giá không hoàn hủy, hệ số phụ trội đêm cuối tuần Thứ Sáu – Thứ Bảy, tỷ lệ đặt cọc).<br>*CSDL:* `rate_plans` | `- ratePlanId: String`<br>`- name: String`<br>`- weekendMultiplier: Double`<br>`- isRefundable: Boolean`<br>`- depositPercent: Double` | `+ getNightlyRate(date: Date, basePrice: Money): Money`<br>`+ isRefundable(): Boolean` | - `Booking "0..*" --> "1" RatePlan` (`áp dụng`) |
| **4. `PromotionCode`** | Mã khuyến mãi áp dụng có điều kiện cho đơn đặt phòng (`<<extend>>` tại `UC-01`), kiểm soát thời hạn, hạn mức lượt dùng và giá trị đơn tối thiểu.<br>*CSDL:* `promotions` | `- promoId: String`<br>`- code: String`<br>`- discountType: String`<br>`- discountValue: Double`<br>`- validPeriod: DateRange`<br>`- maxUsage: Integer`<br>`- usedCount: Integer`<br>`- minBookingAmount: Money` | `+ isValid(range: DateRange, amount: Money): Boolean`<br>`+ calculateDiscount(amount: Money): Money` | - `Booking "0..*" --> "0..1" PromotionCode` (`dùng mã`) |
| **5. `RoomType`** | Loại phòng / hạng phòng (VD: `Standard`, `Superior`, `Deluxe`, `Family Suite`) mà khách chọn khi tìm kiếm và đặt giữ chỗ; nắm tổng quỹ phòng hoạt động.<br>*CSDL:* `room_types` | `- roomTypeId: String`<br>`- code: String`<br>`- name: String`<br>`- maxOccupancy: Integer`<br>`- area: Double`<br>`- basePrice: Money`<br>`- amenities: String`<br>`- totalActiveRooms: Integer` | `+ getAvailableCount(range: DateRange): Integer`<br>`+ calculatePrice(range: DateRange, ratePlan: RatePlan): Money` | - `RoomType "1" -- "0..*" Booking` (`giữ chỗ theo`)<br>- `RoomType "1" -- "1..*" Room` (`gồm`) |
| **6. `Room`** | Phòng vật lý cụ thể có số phòng và tầng xác định (VD: `P.301`, `P.302`), mang trạng thái buồng thực tế và chỉ được gán khi Check-in hoặc Đổi phòng.<br>*CSDL:* `rooms` | `- roomId: String`<br>`- roomNumber: String`<br>`- floor: Integer`<br>`- status: RoomStatus` | `+ isAvailable(range: DateRange): Boolean`<br>`+ changeStatus(newStatus: RoomStatus): void` | - `RoomType "1" -- "1..*" Room` (`gồm`)<br>- `Stay "0..*" -- "1" Room` (`gán phòng`) |
| **7. `Booking`** | Đơn đặt phòng giữ chỗ theo `RoomType`, số lượng phòng và `DateRange`; kiểm soát tiền đặt cọc, thời hạn giữ chỗ `Tạm giữ` (15 phút) và vòng đời đặt phòng.<br>*CSDL:* `bookings` | `- bookingId: String`<br>`- bookingCode: String`<br>`- period: DateRange`<br>`- roomQuantity: Integer`<br>`- depositAmount: Money`<br>`- status: BookingStatus`<br>`- holdExpiresAt: DateTime` | `+ confirmDeposit(): void`<br>`+ cancel(cancelDate: Date): Money`<br>`+ markNoShow(): void`<br>`+ checkIn(): Stay` | - `Booking "1" --> "1" DateRange` (`period`)<br>- `Booking "0..*" --> "1" RatePlan` (`áp dụng`)<br>- `Booking "0..*" --> "0..1" PromotionCode` (`dùng mã`)<br>- `RoomType "1" -- "0..*" Booking` (`giữ chỗ theo`)<br>- `Booking "1" -- "0..*" Stay` (`hiện thực thành`) |
| **8. `Stay`** | Lượt lưu trú thực tế tại một `Room` vật lý cụ thể từ lúc Check-in đến Check-out; theo dõi thời điểm nhận/trả thực tế, đổi phòng và trạng thái khai báo lưu trú Công an.<br>*CSDL:* `stays` | `- stayId: String`<br>`- actualPeriod: DateRange`<br>`- checkInTime: DateTime`<br>`- checkOutTime: DateTime`<br>`- residenceDeclared: Boolean` | `+ assignRoom(room: Room): void`<br>`+ changeRoom(newRoom: Room, reason: String): void`<br>`+ isActiveStay(): Boolean`<br>`+ completeCheckOut(): Folio` | - `Stay "1" --> "1" DateRange` (`actualPeriod`)<br>- `Booking "1" -- "0..*" Stay` (`hiện thực thành`)<br>- `Stay "0..*" -- "1" Room` (`gán phòng`)<br>- `Stay "1..*" -- "1..*" Guest` (`khách lưu trú`)<br>- `Stay "1" -- "1" Folio` (`có hồ sơ`) |
| **9. `Guest`** | Thông tin khách hàng và từng khách thực tế lưu trú tại phòng (CCCD/Hộ chiếu, quốc tịch) phục vụ xác thực và gửi thông báo lưu trú theo Luật Cư trú.<br>*CSDL:* `guests` | `- guestId: String`<br>`- fullName: String`<br>`- phone: String`<br>`- email: String`<br>`- idType: String`<br>`- idNumber: String`<br>`- nationality: String`<br>`- guestType: String` | `+ validateIdentityForPolice(): Boolean` | - `Stay "1..*" -- "1..*" Guest` (`khách lưu trú`) |
| **10. `Folio`** | Hồ sơ thanh toán / tài khoản công nợ của một lượt lưu trú `Stay`, tổng hợp tiền phòng, dịch vụ phát sinh, khấu trừ tiền cọc, giảm giá và số dư còn phải thu.<br>*CSDL:* `folios` | `- folioId: String`<br>`- totalRoomCharge: Money`<br>`- totalServiceCharge: Money`<br>`- depositDeducted: Money`<br>`- discountAmount: Money`<br>`- balanceDue: Money`<br>`- status: String` | `+ addCharge(service: Service, qty: Integer): FolioCharge`<br>`+ deductDeposit(amount: Money): void`<br>`+ recalculateTotal(): Money`<br>`+ settle(payment: Payment): void` | - `Stay "1" -- "1" Folio` (`có hồ sơ`)<br>- `Folio "1" *-- "0..*" FolioCharge` (`gồm khoản phí` — **Composition**)<br>- `Folio "1" -- "0..1" Invoice` (`xuất`)<br>- `Folio "1" -- "0..*" Payment` (`thanh toán qua`) |
| **11. `FolioCharge`** | Từng dòng chi phí chi tiết phát sinh trong `Folio` (tiền phòng, Minibar, giặt là, nhà hàng, phụ thu nhận sớm/trả muộn); lưu đơn giá đóng băng tại thời điểm ghi nhận.<br>*CSDL:* `folio_charges` | `- chargeId: String`<br>`- description: String`<br>`- quantity: Integer`<br>`- unitPrice: Money`<br>`- subTotal: Money`<br>`- chargedAt: DateTime` | `+ getSubTotal(): Money` | - `Folio "1" *-- "0..*" FolioCharge` (`gồm khoản phí` — **Composition**)<br>- `FolioCharge "0..*" --> "1" Service` (`tham chiếu`) |
| **12. `Service`** | Danh mục dịch vụ phụ trợ do khách sạn cung cấp (Minibar, Giặt là, Nhà hàng, Spa/Khác) kèm mã chuẩn, đơn vị tính và đơn giá hiện hành.<br>*CSDL:* `services` | `- serviceId: String`<br>`- serviceCode: String`<br>`- name: String`<br>`- category: String`<br>`- unitPrice: Money`<br>`- unit: String` | `+ getCurrentPrice(): Money` | - `FolioCharge "0..*" --> "1" Service` (`tham chiếu`) |
| **13. `Payment`**<br>*(Abstract)* | Lớp trừu tượng đại diện cho giao dịch thanh toán (tiền cọc hoặc tất toán `Folio`), định nghĩa giao diện đa hình `processPayment()` cho 3 hình thức thanh toán cụ thể.<br>*CSDL:* `payments` | `# paymentId: String`<br>`# amount: Money`<br>`# paidAt: DateTime`<br>`# paymentType: String`<br>`# status: String`<br>`# transactionRef: String` | `+ {abstract} processPayment(): Boolean` | - `Folio "1" -- "0..*" Payment` (`thanh toán qua`)<br>- **Tổng quát hóa** từ `CardPayment`, `BankTransferPayment`, `CashPayment` |
| **14. `Invoice`** | Chứng từ hóa đơn chính thức được tạo từ `Folio` sau khi hoàn tất tất toán công nợ lúc trả phòng (`balanceDue == 0`), hỗ trợ xuất PDF.<br>*CSDL:* `invoices` | `- invoiceId: String`<br>`- invoiceNumber: String`<br>`- issuedAt: DateTime`<br>`- totalAmount: Money`<br>`- taxAmount: Money`<br>`- grandTotal: Money` | `+ generateFromFolio(folio: Folio): Invoice`<br>`+ exportPdf(): File` | - `Folio "1" -- "0..1" Invoice` (`xuất`) |
| **15. `CardPayment`**<br>*(Con của `Payment`)* | Giao dịch thanh toán bằng thẻ tín dụng / ghi nợ nội địa hoặc quốc tế thông qua `Cổng thanh toán`.<br>*CSDL:* Lưu trong `payments` (phân loại `paymentType = CARD`). | `- cardBrand: String`<br>`- maskedCardNumber: String`<br>`- authCode: String` | `+ processPayment(): Boolean` *(gửi yêu cầu xác thực và trừ tiền qua cổng thẻ)* | - `CardPayment --|> Payment` *(Kế thừa / Tổng quát hóa)* |
| **16. `BankTransferPayment`**<br>*(Con của `Payment`)* | Giao dịch thanh toán chuyển khoản ngân hàng / quét mã VietQR có mã đối chiếu tự động.<br>*CSDL:* Lưu trong `payments` (phân loại `paymentType = BANK_TRANSFER`). | `- bankCode: String`<br>`- accountNumber: String`<br>`- qrReference: String` | `+ processPayment(): Boolean` *(tạo mã QR và xác thực giao dịch qua cổng ngân hàng)* | - `BankTransferPayment --|> Payment` *(Kế thừa / Tổng quát hóa)* |
| **17. `CashPayment`**<br>*(Con của `Payment`)* | Giao dịch thanh toán trực tiếp bằng tiền mặt tại quầy lễ tân, theo dõi số tiền khách đưa, tiền thối lại và thu ngân thực hiện.<br>*CSDL:* Lưu trong `payments` (phân loại `paymentType = CASH`). | `- receivedAmount: Money`<br>`- changeAmount: Money`<br>`- cashierName: String` | `+ processPayment(): Boolean` *(kiểm tra `receivedAmount >= amount`, tính `changeAmount` và xác nhận thu quỹ)* | - `CashPayment --|> Payment` *(Kế thừa / Tổng quát hóa)* |

#### Kiểu liệt kê trạng thái chuẩn (Enumerations) tham chiếu bởi `Room` và `Booking`

| Tên Enum | Các giá trị hợp lệ (Chuẩn `uml/ch5_class_analysis.puml`) | Lớp sử dụng & Ý nghĩa |
| :--- | :--- | :--- |
| **`RoomStatus`** | `TRONG_SACH`, `CO_KHACH`, `TRONG_BAN`, `DANG_DON`, `BAO_TRI` | Dùng cho `Room.status`; tách biệt hoàn toàn vòng đời buồng phòng vật lý khỏi đơn đặt phòng (`SMD-01`). |
| **`BookingStatus`** | `TAM_GIU`, `DA_XAC_NHAN`, `DA_NHAN_PHONG`, `DA_TRA_PHONG`, `DA_HUY`, `KHONG_DEN` | Dùng cho `Booking.status`; quản lý toàn bộ vòng đời đặt giữ chỗ và xử lý quá hạn (`SMD-02`). |

---

### 5.2.2. Giải thích lựa chọn Composition (`Folio 1 *-- 0..* FolioCharge`) và Các Ràng buộc Nghiệp vụ Trọng tâm

#### a) Vì sao chọn quan hệ Composition cho `Folio 1 *-- 0..* FolioCharge`?

Trong Sơ đồ Lớp Mức Phân tích (`uml/ch5_class_analysis.puml`), liên kết giữa `Folio` và `FolioCharge` được mô hình hóa bằng **quan hệ Composition (hình thoi đặc: `Folio "1" *-- "0..*" FolioCharge`)** thay vì Association hay Aggregation thông thường vì **3 lý do kiến trúc và nghiệp vụ cốt lõi**:

1. **Phụ thuộc vòng đời tuyệt đối (Whole–Part Lifecycle Dependency):** Một khoản mục phí `FolioCharge` (dòng tiền phòng, nước suối Minibar, giặt là, phụ thu nhận sớm/trả muộn) chỉ có ý nghĩa kế toán và tồn tại trong ngữ cảnh của một hồ sơ công nợ `Folio` duy nhất. Khi `Folio` được tạo ra cho `Stay`, tập `FolioCharge` mới phát sinh dần theo quá trình lưu trú; nếu `Folio` bị hủy/xóa do giao dịch lỗi trước khi lưu, mọi `FolioCharge` thuộc về nó bắt buộc bị hủy theo (`ON DELETE CASCADE` trong CSDL), không thể tồn tại độc lập làm dữ liệu mồ côi.
2. **Sở hữu duy nhất không chia sẻ (Non-Shared Exclusive Ownership):** Một đối tượng `FolioCharge` cụ thể chỉ thuộc quyền sở hữu của đúng **1** `Folio` (`bội số 1` tại đầu hình thoi đặc). Hai lượt lưu trú hay hai hồ sơ `Folio` khác nhau không bao giờ dùng chung một thực thể `FolioCharge`. Điều này cũng khẳng định `Folio` là **GRASP Creator** trực tiếp của `FolioCharge` thông qua `Folio.addCharge(service, qty)`.
3. **Phân biệt dứt khoát với các quan hệ xung quanh trong mô hình:**
   - **Khác với `FolioCharge "0..*" --> "1" Service` (Association một chiều):** Danh mục `Service` (ví dụ `MB-01` Nước suối 20.000 VNĐ) tồn tại độc lập trong hệ thống; việc đóng hay xóa một `Folio` không xóa dịch vụ khỏi danh mục. Khi `FolioCharge` được tạo, nó **sao chép giá trị `unitPrice`** tại thời điểm phát sinh (`chargedAt`), bảo đảm lịch sử hóa đơn không bị biến đổi khi bảng giá `Service` cập nhật về sau.
   - **Khác với `RoomType "1" -- "1..*" Room` (Association thông thường):** Trong vận hành khách sạn thực tế, một phòng vật lý `Room` (như `P.301`) vẫn có thể được cải tạo và điều chuyển sang `RoomType` khác mà không bị hủy bỏ thực thể phòng vật lý, do đó dùng Association thay vì Composition.

#### b) Bốn ràng buộc toàn vẹn nghiệp vụ trọng tâm (Domain Invariants)

1. **Ràng buộc khoảng ngày lưu trú (`checkIn < checkOut` / `startDate < endDate`):**
   - Mọi thực thể `DateRange` gắn với `Booking.period`, `Stay.actualPeriod`, `Season.period` và `PromotionCode.validPeriod` phải thỏa mãn bất biến:
     $$\text{startDate} < \text{endDate} \implies \text{getNights()} = \text{endDate} - \text{startDate} \ge 1$$
   - Theo `BR-01`, khoảng lưu trú được biểu diễn bằng **khoảng nửa mở $[a, b)$**. Hai khoảng $[a_1, b_1)$ và $[a_2, b_2)$ chồng lấn nhau khi và chỉ khi:
     $$\text{overlaps} \iff (a_1 < b_2) \land (a_2 < b_1)$$

2. **Ràng buộc giới hạn quỹ phòng giữ chỗ theo loại phòng ($\sum \text{roomQuantity} \le \text{totalActiveRooms}$):**
   - Tại mọi ngày $d$ và với mọi hạng phòng $rt \in \text{RoomType}$, tổng số phòng đang bị chiếm giữ bởi các `Booking` có hiệu lực giữ quỹ (`status` $\in$ `{TAM_GIU, DA_XAC_NHAN, DA_NHAN_PHONG}`) bao gồm ngày $d$ **không bao giờ được vượt quá** tổng số phòng hoạt động `rt.totalActiveRooms`:
     $$\forall d, \forall rt \in \text{RoomType}: \sum_{\substack{b \in \text{Booking}(rt) \\ b.\text{status} \in \{\text{TAM\_GIU}, \text{DA\_XAC\_NHAN}, \text{DA\_NHAN\_PHONG}\} \\ b.\text{period}.\text{includes}(d)}} b.\text{roomQuantity} \le rt.\text{totalActiveRooms}$$
   - Ràng buộc này là bất biến nền tảng cho yêu cầu `NFR-01` (**Zero Double-Booking**), được bảo vệ ở tầng ứng dụng/CSDL bằng khóa dòng `SELECT ... FOR UPDATE` trên `room_types` và thời hạn tự hủy đơn `TAM_GIU` sau 15 phút (`BR-03`).

3. **Ràng buộc tất toán `Folio` khi Check-out (`balanceDue == 0` theo `BR-12`):**
   - Số dư công nợ của `Folio` luôn tuân thủ công thức cân bằng kế toán:
     $$\text{balanceDue} = (\text{totalRoomCharge} + \text{totalServiceCharge}) - \text{depositDeducted} - \text{discountAmount} - \sum_{\substack{p \in \text{Payments}(Folio) \\ p.\text{status} = \text{SUCCESS}}} p.\text{amount}$$
   - Theo quy tắc `BR-12`, `Stay.completeCheckOut()` và `Invoice.generateFromFolio(folio)` chỉ được phép thực thi khi `Folio.settle(payment)` đưa **`balanceDue == 0`** (và `Folio.status = SETTLED`). Nếu giao dịch thanh toán thất bại (`balanceDue > 0`), hệ thống từ chối đóng `Stay` và giữ nguyên trạng thái phòng `CO_KHACH` để tránh thất thoát doanh thu.

4. **Ràng buộc gán `Room` duy nhất cho mỗi `Stay` và không chồng lấn phòng vật lý (`BR-02`, `BR-11`):**
   - Tại một thời điểm hoạt động (`isActiveStay() == true`, tức `checkOutTime == null`), mỗi `Stay` chỉ gắn với **tối đa 01 `Room` vật lý cụ thể**. Khi thực hiện Đổi phòng (`Stay.changeRoom(newRoom, reason)` ở `UC-04`), phòng cũ lập tức bị giải phóng sang `TRONG_BAN` (hoặc `BAO_TRI`) trước hoặc trong cùng Transaction nguyên tử gắn `newRoom` (`CO_KHACH`), bảo đảm một lượt `Stay` không đồng thời chiếm giữ hai phòng.
   - Mọi `Room` được gán cho `Stay` phải đang ở trạng thái `TRONG_SACH` (`BR-11`) và không tồn tại bất kỳ hai `Stay` nào trên cùng một `Room` có `actualPeriod` chồng lấn nhau (`s1.actualPeriod.overlaps(s2.actualPeriod) == false`).

> [!IMPORTANT]
> **Hộp giải thích phản biện — Câu hỏi 1 (`INSTRUCTION.md` §5):** *Vì sao khi Đặt phòng (`Booking`) chỉ gắn với Loại phòng (`RoomType`) mà chưa gán cứng Phòng cụ thể (`Room`), đến khi Nhận phòng (`Stay`) mới gán `Room`?*
> - **Lý do nghiệp vụ và tối ưu vận hành:** Gắn `Booking` với `RoomType` (theo tổng số lượng phòng `roomQuantity`) giúp khách sạn tối ưu hóa việc xếp phòng và **tránh phân mảnh lịch phòng trống** (ví dụ: nếu giữ cứng `P.301` cho khách A từ ngày 10–12 và `P.302` cho khách B từ ngày 12–15, thì một khách C đặt 1 đêm xuyên qua ngày 11–13 có thể bị từ chối oan dù khách sạn vẫn còn 1 phòng `Deluxe` mỗi đêm).
> - **Linh hoạt xử lý sự cố:** Khi một phòng vật lý đột xuất bị hỏng thiết bị phải chuyển sang `BAO_TRI` hoặc khách đang ở phòng đó xin gia hạn / trả phòng muộn, lễ tân hoàn toàn chủ động gán một phòng `TRONG_SACH` khác cùng hạng `RoomType` cho khách mới lúc Check-in (`Stay`) mà không làm hỏng hợp đồng `Booking` đã xác nhận, miễn là tổng quỹ phòng khả dụng của `RoomType` đó vẫn đủ.

> [!IMPORTANT]
> **Hộp giải thích phản biện — Câu hỏi 2 (`INSTRUCTION.md` §5):** *Vì sao kiểm tra khoảng ngày lưu trú dùng khoảng nửa mở $[a, b)$ thay vì đoạn đóng $[a, b]$?*
> - **Khớp 100% thực tế bàn giao phòng trong ngày:** Trong nghiệp vụ khách sạn (`BR-06`, `BR-07`), ngày trả phòng $b$ của khách trước (giờ Check-out chuẩn trước **12:00** trưa) có thể trùng với ngày nhận phòng $a$ của khách sau (giờ Check-in chuẩn từ **14:00** chiều, khoảng thời gian 12:00–14:00 dành cho buồng phòng dọn từ `TRONG_BAN` $\rightarrow$ `DANG_DON` $\rightarrow$ `TRONG_SACH`).
> - **Kiểm chứng toán học:** Dùng khoảng nửa mở $[a, b)$ giúp hai lượt lưu trú kế tiếp nhau $[10/12, 12/12)$ và $[12/12, 15/12)$ kiểm tra công thức chồng lấn $(a_1 < b_2) \land (a_2 < b_1)$ cho kết quả: $10/12 < 15/12$ *(Đúng)* **VÀ** $12/12 < 12/12$ *(Sai)* $\Rightarrow$ **không bị báo trùng lịch**. Nếu dùng đoạn đóng $[a, b]$, hai đơn trên sẽ giao nhau tại ngày `12/12`, gây báo trùng sai, làm mất 1 đêm doanh thu mỗi lần luân chuyển khách và khiến phép tính số đêm bị lệch (`endDate - startDate + 1` thay vì `endDate - startDate`).

---

### 5.2.3. Bài thảo luận chuyên sâu: Lớp nào chịu trách nhiệm `isAvailable(range: DateRange)` theo GRASP và vì sao?

Trong thiết kế hướng đối tượng, việc xác định đúng lớp nắm giữ trách nhiệm kiểm tra phòng trống `isAvailable(range: DateRange)` là quyết định kiến trúc quan trọng bậc nhất của Chương 5. Nhóm đánh giá bài toán dựa trên **4 nguyên lý cốt lõi trong bộ mẫu GRASP** (Craig Larman, *Applying UML and Patterns*):
- **Information Expert (Chuyên gia thông tin):** Gán trách nhiệm cho lớp đang sở hữu dữ liệu và liên kết trực tiếp cần thiết để thực thi nghiệp vụ.
- **Creator (Người khởi tạo):** Lớp chứa, tổng hợp hoặc nắm giữ dữ liệu khởi tạo sẽ chịu trách nhiệm tạo đối tượng liên quan.
- **Low Coupling (Liên kết thấp):** Giảm thiểu sự phụ thuộc chéo giữa các lớp để hệ thống dễ bảo trì và thay đổi độc lập.
- **High Cohesion (Tính cố kết cao):** Giữ cho mỗi lớp tập trung vào đúng nhóm trách nhiệm gắn với bản chất miền nghiệp vụ của nó, tránh phình to thành lớp đa năng (*God Class*).

#### a) Phân tích và so sánh 3 phương án thiết kế (`Room` vs `RoomType` vs `BookingController / AvailabilityService`)

| Tiêu chí GRASP | Phương án 1: Giao hoàn toàn cho `Room` (`Room.isAvailable(range)`) | Phương án 2: Giao hoàn toàn cho `RoomType` (`RoomType.getAvailableCount(range)`) | Phương án 3: Giao toàn bộ logic cho `BookingController / AvailabilityService` |
| :--- | :--- | :--- | :--- |
| **Information Expert** | **Đạt ở mức phòng vật lý, thiếu ở mức đặt chỗ:** `Room` biết trực tiếp `status` (`TRONG_SACH`, `BAO_TRI`...) và tập `Stay` gắn với nó. Tuy nhiên, `Room` **không hề biết** các `Booking` giữ chỗ theo `RoomType` (vì `Booking` chưa gán phòng cụ thể theo `BR-02`), nên `Room` không thể trả lời được còn bao nhiêu suất đặt phòng trong tương lai. | **Đạt ở mức đặt chỗ, thiếu ở mức vật lý tức thời:** `RoomType` nắm `totalActiveRooms` và danh sách `Booking` thuộc hạng phòng đó để đối chiếu `booking.period.overlaps(range)`. Nhưng ở bước Check-in/Đổi phòng, `RoomType` chỉ biết *số lượng đếm* chứ không tự biết phòng `P.301` hay `P.302` đang `TRONG_SACH` hay `TRONG_BAN` vào thời điểm hiện tại. | **Vi phạm nếu thay thế lớp miền:** `BookingController` là lớp điều khiển luồng Use Case chứ không nắm dữ liệu miền (`totalActiveRooms`, `period`, `status`). Nếu tự viết toàn bộ công thức lọc bên trong Controller, lớp này phải truy cập dữ liệu thô của `RoomType`, `Booking`, `Room`, `Stay`. |
| **Creator** | Không liên quan trực tiếp đến việc tạo `Booking`; chỉ phù hợp khi `Stay` được tạo lúc Check-in để gắn phòng cụ thể. | `RoomType` cung cấp dữ liệu quỹ phòng và giá (`calculatePrice`) để hỗ trợ tạo `Booking`, nhưng bản thân `Booking` do luồng điều phối đặt phòng khởi tạo sau khi khóa giao dịch. | `BookingController` (cùng `DateRange` tạo từ đầu vào người dùng) khởi tạo `Booking`; riêng `AvailabilityService` đóng vai trò **Pure Fabrication** chuyên điều phối truy vấn & khóa giao dịch (`SELECT ... FOR UPDATE`), không nên ôm logic tính toán nội tại của `RoomType`/`Room`. |
| **Low Coupling** | **Kém nếu ép xử lý cả `Booking`:** Để tự biết phòng trống lúc đặt chỗ, `Room` phải móc ngược lên `RoomType` và quét toàn bộ `Booking` của cả hạng phòng $\rightarrow$ phụ thuộc chéo phức tạp. | **Tốt ở giai đoạn Đặt phòng:** `Booking` và UI tìm phòng chỉ cần nói chuyện với `RoomType` và `DateRange`, hoàn toàn không phụ thuộc vào trạng thái dọn buồng của từng `Room`. | **Kém với Controller; Tốt với Service điều phối mỏng:** Nếu nhét toàn bộ logic vào `BookingController`, Controller bị dính chặt với 4–5 thực thể và khó tái sử dụng ở `UC-02` (Sửa đặt phòng) hay `UC-04` (Đổi phòng). |
| **High Cohesion** | **Thấp nếu gánh thêm `Booking`:** Trách nhiệm của `Room` bị pha trộn giữa vòng đời buồng phòng vật lý và quản trị quỹ đặt chỗ theo hạng phòng. | **Cao nếu giới hạn ở quỹ hạng phòng:** `RoomType` tập trung đúng vào đặc tả hạng phòng, giá cả (`calculatePrice`) và đếm quỹ phòng trống (`getAvailableCount`). | **Rất thấp nếu làm thay Domain (`God Class`):** Biến mô hình hướng đối tượng thành kiến trúc hướng thủ tục (*Anemic Domain Model*), triệt tiêu vai trò nghiệp vụ của `RoomType` và `Room`. |

#### b) Kết luận: Chốt giải pháp 2 cấp độ theo đúng `RULE.md` §2.3 khoản 5

Từ kết quả đối chiếu 4 nguyên lý GRASP ở bảng trên, không thể gán đơn độc trách nhiệm kiểm tra phòng trống cho một lớp duy nhất. Nhóm **chốt giải pháp phân tách trách nhiệm theo 2 cấp độ**, khớp tuyệt đối với cấu trúc hai giai đoạn `Booking` $\rightarrow$ `Stay` của nghiệp vụ khách sạn:

1. **Cấp độ 1 — Giai đoạn Đặt phòng (`Booking` — `UC-01`, `UC-02`): Giao cho `RoomType.getAvailableCount(range: DateRange)` kết hợp với `AvailabilityService`:**
   - **Vì sao là Information Expert?** `RoomType` quản lý trực tiếp tổng quỹ phòng hoạt động (`totalActiveRooms`) và liên kết `1 — 0..*` tới tập hợp các đơn `Booking` thuộc hạng phòng đó. Khi kiểm tra tính khả dụng cho khoảng `range: DateRange`, `RoomType` đối chiếu tất cả `Booking` đang giữ quỹ phòng (`status` $\in$ `{TAM_GIU, DA_XAC_NHAN, DA_NHAN_PHONG}`) có `period.overlaps(range) == true` và tính số lượng phòng còn trống:
     $$\text{availableCount} = \text{totalActiveRooms} - \sum_{\substack{b \in \text{Bookings}(rt) \\ b.\text{status} \in \{\text{TAM\_GIU}, \text{DA\_XAC\_NHAN}, \text{DA\_NHAN\_PHONG}\} \\ b.\text{period}.\text{overlaps}(\text{range})}} b.\text{roomQuantity}$$
     Đơn đặt phòng hợp lệ khi và chỉ khi `availableCount >= roomQuantity`. *(Nếu có phòng vật lý bị đưa vào `BAO_TRI` trong khoảng `range`, số lượng phòng bảo trì cũng được trừ khỏi quỹ khả dụng).*
   - **Vai trò kết hợp của `AvailabilityService` (Pure Fabrication + Low Coupling):** Ở tầng điều phối ứng dụng/CSDL, `AvailabilityService` đóng vai trò **Pure Fabrication** chịu trách nhiệm mở giao dịch ACID, đặt khóa bi quan cấp độ dòng (`SELECT ... FOR UPDATE` trên `room_types`) để tuần tự hóa các yêu cầu đặt phòng đồng thời từ Website, OTA và Lễ tân (`NFR-01`), sau đó ủy quyền tính toán nghiệp vụ cho `RoomType.getAvailableCount(range)`. Cách kết hợp này giữ cho `RoomType` hoàn toàn thuần khiết về nghiệp vụ (**High Cohesion**) mà vẫn giải quyết triệt để tranh chấp đồng thời.
   - *(Khớp 100% với luồng thông điệp trong Sơ đồ Tuần tự `SD-01` (`uml/ch4_seq_booking_deposit.puml`)).*

2. **Cấp độ 2 — Giai đoạn Nhận phòng / Đổi phòng (`Stay` — `UC-03`, `UC-04`): Giao cho `Room.isAvailable(range: DateRange)`:**
   - **Vì sao là Information Expert?** Khi khách đến làm thủ tục Check-in (`UC-03`) hoặc yêu cầu Đổi phòng (`UC-04`), lễ tân phải chọn **một phòng vật lý cụ thể** (VD: `P.301`). Lúc này, chính đối tượng `Room` là chuyên gia thông tin duy nhất nắm giữ đồng thời trạng thái vật lý tức thời (`status: RoomStatus`) và lịch các lượt lưu trú `Stay` gắn trực tiếp với nó.
   - **Logic kiểm tra của `Room.isAvailable(range: DateRange)`:**
     - **Điều kiện 1 (Trạng thái buồng `BR-11`):** `this.status == RoomStatus.TRONG_SACH` (từ chối ngay các phòng đang `CO_KHACH`, `TRONG_BAN`, `DANG_DON` hoặc `BAO_TRI`).
     - **Điều kiện 2 (Không chồng lấn lịch `Stay` `BR-01`):** Không tồn tại lượt lưu trú `s` nào gắn với `Room` này (đang hoạt động hoặc đã lên lịch) thỏa `s.actualPeriod.overlaps(range) == true`.
     - Chỉ khi cả hai điều kiện cùng thỏa mãn, `Room.isAvailable(range)` mới trả về `true` để `Stay.assignRoom(room)` hoặc `Stay.changeRoom(newRoom, reason)` thực thi.
   - *(Khớp 100% với luồng thông điệp trong `SD-02` (`uml/ch4_seq_checkin.puml`) và `SD-04` (`uml/ch4_seq_change_room.puml`)).*

3. **Tóm tắt sự phối hợp các nguyên lý GRASP trong toàn cụm:**
   - **Information Expert:** `RoomType` trả lời *còn bao nhiêu phòng hạng này cho khoảng ngày `range`*; `Room` trả lời *phòng vật lý cụ thể này có sẵn sàng cho `Stay` trong khoảng `range` không*; `DateRange` tự kiểm tra `overlaps()` và `includes()`; `Folio` tự tính `recalculateTotal()`.
   - **Creator:** `Booking` tạo `Stay` qua `Booking.checkIn()` (nắm sẵn `RoomType`, `period`, `depositAmount`); `Folio` tạo `FolioCharge` qua `Folio.addCharge(service, qty)` (quan hệ Composition `1 *-- 0..*`).
   - **Low Coupling & High Cohesion:** Tách bạch rõ tầng đặt chỗ (`RoomType`/`Booking`), tầng lưu trú vật lý (`Room`/`Stay`) và tầng điều phối giao dịch (`AvailabilityService`), giúp mọi thay đổi về quy định dọn buồng không làm ảnh hưởng đến thuật toán giữ chỗ đặt phòng và ngược lại.

> [!IMPORTANT]
> **Hộp giải thích phản biện — Câu hỏi 4 (`INSTRUCTION.md` §5):** *Lớp nào chịu trách nhiệm `isAvailable(range)` theo GRASP?*
> - Theo nguyên lý **GRASP Information Expert** (kết hợp **Low Coupling** và **High Cohesion**), trách nhiệm kiểm tra phòng trống được phân tách thành **2 cấp độ** tương ứng với hai giai đoạn nghiệp vụ:
>   1. **Giai đoạn Đặt phòng (`Booking`):** **`RoomType.getAvailableCount(range)`** (phối hợp `AvailabilityService` để khóa dòng transaction `SELECT ... FOR UPDATE`) là Information Expert vì `RoomType` nắm giữ tổng quỹ phòng hoạt động (`totalActiveRooms`) và danh sách các `Booking` đang giữ chỗ có `period.overlaps(range)`.
>   2. **Giai đoạn Nhận phòng / Đổi phòng (`Stay`):** **`Room.isAvailable(range)`** là Information Expert vì từng đối tượng `Room` cụ thể nắm giữ trực tiếp trạng thái buồng vật lý (`status == TRONG_SACH`) và tập hợp các lượt lưu trú `Stay` gắn với phòng đó (`actualPeriod.overlaps(range)`).

---

## 5.3. Sơ đồ Lớp Mức Thiết kế (Design Class Diagram)

Từ Sơ đồ Lớp Mức Phân tích (Mục 5.1), mô hình được tinh chỉnh sang **Sơ đồ Lớp Mức Thiết kế** (`uml/ch5_class_design.puml`) bằng cách bổ sung kiểu dữ liệu lập trình chuẩn (`UUID`, `LocalDate`, `LocalDateTime`, `BigDecimal`, `boolean`, `int`, `byte[]`), tham số đầy đủ cho các phương thức khởi tạo/nghiệp vụ và phân tách kiến trúc thành **3 tầng rõ rệt** theo nguyên lý **Dependency Inversion (DIP)** và **GRASP Controller / Pure Fabrication / Protected Variations**.

![Sơ đồ Lớp Mức Thiết kế (Design Class Diagram)](../uml/ch5_class_design.png)

### 5.3.1. Phân rã chi tiết 3 tầng trong Sơ đồ Lớp Mức Thiết kế

| Tầng Kiến trúc | Thành phần trong `uml/ch5_class_design.puml` | Trách nhiệm thiết kế & Quy tắc phụ thuộc |
| :--- | :--- | :--- |
| **1. Domain Layer** *(Tầng Nghiệp vụ lõi — Cột trái)* | - **17 lớp miền:** `DateRange`, `Season`, `RatePlan`, `PromotionCode`, `RoomType`, `Room`, `Booking`, `Stay`, `Guest`, `Folio`, `FolioCharge`, `Service`, `Payment` (`CardPayment`, `BankTransferPayment`, `CashPayment`), `Invoice`.<br>- **3 Enumerations:** `RoomStatus`, `BookingStatus`, `PaymentStatus` (`PENDING`, `SUCCEEDED`, `FAILED`, `REFUNDED`). | Chứa toàn bộ trạng thái và luật bất biến nghiệp vụ. **Không phụ thuộc** vào tầng Application hay Infrastructure, bảo đảm tính độc lập và dễ kiểm thử đơn vị (Unit Test). |
| **2. Application / Service Layer** *(Tầng Điều phối Use Case — Cột giữa)* | - **4 Controllers (`<<Controller>>`):** `BookingController`, `StayController`, `FolioController`, `CheckOutController`.<br>- **5 Services (`<<Service>>`):** `PricingService`, `BookingService`, `StayService`, `HousekeepingService`, `FolioService`. | - **Controllers** tiếp nhận yêu cầu từ giao diện Web/Lễ tân (khớp 100% thông điệp khởi phát trong `SD-01` → `SD-06`).<br>- **Services** điều phối giao dịch (Transaction), gọi các phương thức trên Domain Layer và giao tiếp với tầng Infrastructure **chỉ thông qua Interface** (`IBookingRepository`, `IOtaChannelGateway`...). |
| **3. Infrastructure / Integration Layer** *(Tầng Dữ liệu & Tích hợp ngoài — Cột phải)* | - **4 Repository Interfaces (`<<interface>>`):** `IBookingRepository`, `IRoomRepository`, `IStayRepository`, `IFolioRepository`.<br>- **3 Gateway Interfaces + 4 Adapters (`<<Adapter>>`):**<br>  1. `IOtaChannelGateway` $\leftarrow$ `BookingComOtaAdapter`, `AgodaOtaAdapter`<br>  2. `IResidenceDeclarationGateway` $\leftarrow$ `PoliceResidencePortalAdapter`<br>  3. `IPaymentGateway` $\leftarrow$ `VnPayGatewayAdapter` | - Các Repository chịu trách nhiệm ánh xạ ORM/SQL và thực thi khóa bi quan `lockRoomTypeForUpdate(roomTypeId)` chống bán trùng.<br>- Các Adapter cài đặt **GoF Adapter Pattern** để chuyển đổi dữ liệu giữa mô hình nội bộ và giao thức đặc thù bên ngoài. |

### 5.3.2. Vai trò của 3 bộ Gateway & Adapter tại Tầng Infrastructure

1. **`IOtaChannelGateway` (`BookingComOtaAdapter`, `AgodaOtaAdapter`):**
   - Chuẩn hóa hai thao tác `syncAvailability(roomTypeId, range, count)` và `pullBookings()`.
   - Tách biệt định dạng JSON của Booking.com (`mapOtaJsonToBooking()`) và XML của Agoda (`mapAgodaXmlToBooking()`) khỏi `BookingService`, giúp bổ sung kênh OTA mới (như Traveloka, Expedia) mà không sửa mã nguồn tầng nghiệp vụ.
2. **`IResidenceDeclarationGateway` (`PoliceResidencePortalAdapter`):**
   - Cung cấp hàm `declareResidence(stay, guests)` / `submitDeclaration(stay, guests)` cho `StayService` khi Lễ tân thực hiện `UC-03`.
   - `PoliceResidencePortalAdapter` chuyển đổi đối tượng `Stay` và danh sách `Guest` thành gói tin XML chuẩn (`toPoliceXmlPayload()`) gửi tới Cổng thông báo lưu trú của Bộ Công an và trả về mã xác nhận `declarationAckCode`.
3. **`IPaymentGateway` (`VnPayGatewayAdapter`):**
   - Cung cấp `requestPayment(amount, transactionRef)` và `refundDeposit(transactionRef, refundAmount)` cho `BookingService` (cọc/hoàn cọc) và `FolioService` (tất toán trả phòng).
   - `VnPayGatewayAdapter` đóng gói cơ chế ký số bảo mật `signHmacSha512(data)` và giao tiếp HTTP với Cổng thanh toán trực tuyến.

---

## 5.4. Hai Sơ đồ Trạng thái Độc lập (`SMD-01` & `SMD-02`)

Theo quy tắc bắt buộc `RULE.md` §2.4, hệ thống **tách rời hoàn toàn** máy trạng thái của **Phòng vật lý (`Room`)** và máy trạng thái của **Đơn đặt phòng (`Booking`)** thành hai sơ đồ độc lập:

> **Vì sao không được gộp trạng thái của `Room` và `Booking` làm một?**
> 1. **Khác đối tượng quản lý:** `Booking` quản lý *quyền giữ chỗ theo `RoomType`* (tồn tại từ trước khi khách đến, có trạng thái `Tạm giữ` 15 phút và `Không đến`), trong khi `Room` quản lý *tình trạng vật lý/vệ sinh của từng phòng cụ thể* (như `P.301`).
> 2. **Xung đột vòng đời khi Đổi phòng và Trả phòng:** Khi khách đang ở `P.301` gặp sự cố điều hòa và được **Đổi phòng (`UC-04`)** sang `P.305`, đơn `Booking` vẫn giữ nguyên trạng thái `Đã nhận phòng`, còn `P.301` chuyển `Có khách` $\rightarrow$ `Trống bẩn` $\rightarrow$ `Bảo trì` và `P.305` chuyển `Trống sạch` $\rightarrow$ `Có khách`. Tương tự, khi khách **Trả phòng (`UC-06`)**, `Booking` chuyển sang trạng thái kết thúc `Đã trả phòng`, nhưng `Room` tiếp tục vòng lặp `Trống bẩn` $\rightarrow$ `Đang dọn` $\rightarrow$ `Trống sạch` để phục vụ lượt khách kế tiếp.

---

### 5.4.1. `SMD-01` — Sơ đồ Trạng thái của Phòng vật lý (`Room`)

![SMD-01: Sơ đồ Trạng thái — Phòng vật lý (Room)](../uml/ch5_state_room.png)

#### Bảng đặc tả chuyển đổi trạng thái của `Room` (`RoomStatus`)

| Trạng thái nguồn | Sự kiện (Event) | Điều kiện chặn (Guard) | Hành động (Action) | Trạng thái đích |
| :--- | :--- | :--- | :--- | :--- |
| `[*]` *(Khởi tạo)* | Tạo phòng mới | Phòng đủ điều kiện vận hành | Đưa vào vận hành; mở khóa gán `Stay` (`isAvailable = true`) | **`Trống sạch`** (`TRONG_SACH`) |
| **`Trống sạch`** | Khách nhận phòng (`UC-03`) hoặc Đổi sang phòng này (`UC-04`) | `Room.isAvailable(range) == true` (`BR-11`) | Gán phòng vào `Stay`; khóa gán `Stay` mới | **`Có khách`** (`CO_KHACH`) |
| **`Có khách`** | Khách trả phòng (`UC-06`) hoặc Đổi sang phòng khác (`UC-04`) | `Stay` đóng hoặc chuyển sang phòng mới | Giải phóng phòng khỏi `Stay` hiện tại; đưa vào danh sách chờ dọn | **`Trống bẩn`** (`TRONG_BAN`) |
| **`Trống bẩn`** | Nhân viên buồng phòng nhận dọn (`UC-07`) | Phòng chưa được nhân viên khác nhận | Bắt đầu dọn buồng, thay đồ vải & kiểm tra Minibar | **`Đang dọn`** (`DANG_DON`) |
| **`Đang dọn`** | Hoàn tất dọn & nghiệm thu đạt (`UC-07`) | Đạt tiêu chuẩn vệ sinh buồng phòng | Cập nhật sẵn sàng đón khách (`isAvailable = true`) | **`Trống sạch`** (`TRONG_SACH`) |
| **`Trống sạch`** | Lịch bảo trì định kỳ (`UC-07`) | Không có `Stay` đang hoạt động | Loại khỏi quỹ phòng khả dụng; kỹ thuật kiểm tra | **`Bảo trì`** (`BAO_TRI`) |
| **`Trống bẩn`** | Phát hiện hỏng hóc (`UC-07`) | `[Không có khách]` (`BR-11`) | Loại khỏi quỹ phòng khả dụng; ghi nhận phiếu sửa chữa | **`Bảo trì`** (`BAO_TRI`) |
| **`Đang dọn`** | Phát hiện sự cố khi dọn (`UC-07`) | Sự cố vượt quá xử lý buồng phòng | Chuyển bộ phận kỹ thuật kiểm tra & khắc phục | **`Bảo trì`** (`BAO_TRI`) |
| **`Bảo trì`** | Nghiệm thu sửa chữa xong — cần dọn lại | Kỹ thuật xác nhận hết lỗi | Chuyển về danh sách chờ dọn vệ sinh lại | **`Trống bẩn`** (`TRONG_BAN`) |
| **`Bảo trì`** | Sửa nhẹ xong & đạt chuẩn ngay | Phòng sạch, không cần dọn lại | Đưa trở lại quỹ phòng sẵn sàng đón khách | **`Trống sạch`** (`TRONG_SACH`) |
| **`Trống sạch`** | Ngừng khai thác vĩnh viễn | Không còn `Booking`/`Stay` gắn phòng | Ngừng vận hành phòng khỏi hệ thống | `[*]` *(Kết thúc)* |

> [!NOTE]
> **Quy tắc `BR-11` & Ngoại lệ `UC-07 (3c)`:** Hệ thống **nghiêm cấm** chuyển trực tiếp từ `Có khách` sang `Bảo trì`. Nếu phòng đang có khách bị hỏng hóc nghiêm trọng, Lễ tân bắt buộc thực hiện **Đổi phòng (`UC-04`)** để đưa phòng cũ về `Trống bẩn` trước khi chuyển sang `Bảo trì`.

---

### 5.4.2. `SMD-02` — Sơ đồ Trạng thái của Đơn đặt phòng (`Booking`)

![SMD-02: Sơ đồ Trạng thái — Đơn đặt phòng (Booking)](../uml/ch5_state_booking.png)

#### Bảng đặc tả chuyển đổi trạng thái của `Booking` (`BookingStatus`)

| Trạng thái nguồn | Sự kiện (Event) | Điều kiện chặn (Guard) | Hành động (Action) | Trạng thái đích |
| :--- | :--- | :--- | :--- | :--- |
| `[*]` *(Khởi tạo)* | Tạo đơn đặt phòng (`UC-01`) | `RoomType.getAvailableCount(range) >= roomQuantity` | Giữ quỹ `RoomType` theo `DateRange` (`BR-02`); đặt hạn `holdExpiresAt = now + 15 phút` (`BR-03`) | **`Tạm giữ`** (`TAM_GIU`) |
| **`Tạm giữ`** | Thanh toán đặt cọc thành công | Giao dịch thanh toán hợp lệ trong hạn 15 phút | `confirmDeposit()`; ghi nhận tiền cọc (30% hoặc 100% — `BR-03`) | **`Đã xác nhận`** (`DA_XAC_NHAN`) |
| **`Tạm giữ`** | Khách hủy **hoặc** **Time Event:** `after(15 phút chưa thanh toán cọc)` | `now > holdExpiresAt` và chưa có giao dịch thành công | Giải phóng quỹ phòng `RoomType`; đồng bộ lại số lượng trống lên OTA | **`Đã hủy`** (`DA_HUY`) |
| **`Đã xác nhận`** | Khách đến Check-in (`UC-03`) | Còn phòng vật lý `TRONG_SACH` cùng hạng | Tạo `Stay`, gán `Room` cụ thể, mở `Folio` & gửi thông báo lưu trú | **`Đã nhận phòng`** (`DA_NHAN_PHONG`) |
| **`Đã xác nhận`** | Khách báo hủy trước giờ nhận phòng (`UC-02`) | Yêu cầu hủy hợp lệ trước thời điểm Check-in | Tính phí hủy theo bậc `BR-04` (≥7 ngày: 0%; 3–6 ngày: 50%; <3 ngày / không hoàn hủy: 100%); giải phóng quỹ phòng & đồng bộ OTA | **`Đã hủy`** (`DA_HUY`) |
| **`Đã xác nhận`** | **Time Event:** `after(hết giờ giữ phòng 18:00 ngày đến mà khách chưa nhận phòng)` | `now > 18:00` ngày `period.startDate` và chưa Check-in (`BR-05`) | `markNoShow()`; không hoàn tiền cọc, giải phóng quỹ phòng & đồng bộ OTA | **`Không đến`** (`KHONG_DEN`) |
| **`Đã nhận phòng`** | Khách Check-out & tất toán `Folio` (`UC-06`) | `Folio.balanceDue == 0` (`BR-12`) | Hoàn tất tất toán `Folio` & xuất hóa đơn `Invoice` | **`Đã trả phòng`** (`DA_TRA_PHONG`) |
| **`Đã trả phòng` / `Đã hủy` / `Không đến`** | Kết thúc vòng đời đơn đặt phòng | — | Lưu trữ lịch sử phục vụ tra cứu & báo cáo doanh thu (`UC-10`) | `[*]` *(Kết thúc)* |
