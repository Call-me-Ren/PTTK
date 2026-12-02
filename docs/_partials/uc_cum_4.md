### Đặc tả Use Case Cụm 4: Buồng phòng & Hồ sơ khách (Nguyễn Hoài Quân)

---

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
