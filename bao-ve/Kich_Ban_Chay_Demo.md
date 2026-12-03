# KỊCH BẢN CHẠY LIVE WEB DEMO (~5 PHÚT)

> **Mục tiêu:** Trình diễn mượt mà trọn vẹn vòng đời nghiệp vụ khách sạn trên ứng dụng thật (`Node.js + SQLite`), chứng minh **không bán trùng phòng**, **Room Rack**, **Luật lưu trú 23:00/08:00**, **Folio & Hóa đơn VAT**, và **Vòng đời buồng phòng**.

---

## 0. Chuẩn bị trước khi lên bảng (30 giây)
1. Mở terminal tại thư mục `demo-web/` và chạy:
   ```bash
   npm start
   ```
2. Mở sẵn **2 tab trình duyệt**:
   - **Tab 1 (Trang Khách):** `http://localhost:8080/`
   - **Tab 2 (Trang Admin):** `http://localhost:8080/admin`
3. Ở Tab 2 (Admin), bấm nút đỏ **`Reset Dữ liệu Mẫu`** trên góc phải để đảm bảo dữ liệu sạch tinh tươm trước khi bấm giờ.

---

## Bước 1 — Trang Khách (`/`): Đặt phòng trực tuyến & Áp mã KM *(Thành — ~1 phút)*
1. Ở **Tab 1 (`http://localhost:8080/`)**, chỉ vào form tìm phòng:
   - Chọn ngày nhận phòng `06/12/2026`, trả phòng `08/12/2026` → bấm **`Tìm phòng trống`**.
   - *Nói:* “Hệ thống tính đơn giá từng đêm theo hệ số mùa và cuối tuần.”
2. Chọn hạng phòng **Deluxe**, nhập mã khuyến mãi **`WELCOME10`** → bấm **`Áp dụng mã KM`**.
   - *Nói:* “Đây là quan hệ `<<extend>>` áp mã khuyến mãi, giảm ngay 10% tổng tiền và tính lại tiền cọc 30%.”
3. Điền nhanh thông tin khách (`Nguyễn Thị Minh`, SĐT `0987654321`) → bấm **`Đặt phòng & Giữ chỗ 15 phút`** → bấm **`Xác nhận thanh toán đặt cọc`**.
   - Chuyển sang tab **`Đơn đặt phòng của tôi`**, nhập `0987654321` bấm **`Tra cứu`** để chứng minh đơn vừa đặt đã lưu vào SQLite.

---

## Bước 2 — Chống Bán trùng OTA & Sơ đồ phòng Room Rack *(Cường — ~1 phút)*
1. Chuyển sang **Tab 2 (`http://localhost:8080/admin`)**, vào **Màn hình 01 (`Đặt tại Quầy & Mô phỏng OTA`)**:
   - Bấm nút **`Mô phỏng Đặt từ OTA (Agoda/Booking.com)`** → gửi 1 đơn OTA vào PMS.
   - *Nói:* “Đơn OTA đi qua `OtaChannelAdapter` vào cùng Transaction ACID, tự động trừ tồn kho ngay lập tức.”
2. Chuyển sang **Màn hình 03 (`Sơ đồ Phòng theo Ngày — Room Rack`)**:
   - Chỉ vào lưới 20 phòng (`101–403`) theo 4 tầng và 5 màu trạng thái `SMD-01`.
   - *Nói:* “Nhờ khoảng nửa mở `[a, b)`, khách trả phòng sáng và khách nhận phòng chiều cùng ngày nằm kế tiếp nhau, không chồng đè.”

---

## Bước 3 — Check-in, Thông báo Lưu trú 23:00/08:00 & Đổi phòng *(Cường — ~1 phút)*
1. Vào **Màn hình 04 (`Nhận phòng, Đổi phòng & Lưu trú`)**:
   - Trên thanh **Đồng hồ mô phỏng** góc trên, chọn mốc nhanh **`23:20 — Sau 23h hạn 08h (BR-10)`**.
   - Chọn đơn chờ Check-in, gán một phòng **`Trống sạch`** (các phòng bẩn/bảo trì tự động bị khóa theo BR-11) → bấm **`Xác nhận Nhận phòng (Check-in)`**.
2. Chuyển sang **Tab `2. Đổi phòng & Khai báo Lưu trú (BR-10)`**:
   - Chỉ vào hạn khai báo tự động nhảy sang **`08:00 sáng hôm sau`** (đúng Luật Cư trú).
   - Bấm **`Gửi Thông báo Lưu trú`** qua `PoliceResidenceAdapter` → nhận mã xác nhận từ Công an.
   - *(Tùy chọn nếu còn thời gian)*: Chọn đổi từ phòng hiện tại sang 1 phòng hạng cao hơn → hệ thống tự cộng phần chênh lệch vào `Folio` và chuyển phòng cũ sang `Trống bẩn`.

---

## Bước 4 — Ghi Dịch vụ Folio & Check-out Xuất Hóa đơn VAT *(Tâm — ~1 phút)*
1. Vào **Màn hình 05 (`Ghi Dịch vụ Phát sinh — Folio`)**:
   - Chọn lượt lưu trú vừa Check-in, thêm dịch vụ **Minibar / Giặt ủi** (số lượng `2`) → bấm **`Ghi nhận vào Folio`**.
2. Vào **Màn hình 06 (`Trả phòng, Thanh toán & Hóa đơn`)**:
   - Trên Đồng hồ mô phỏng, chọn mốc **`16:00 — Late 50% (BR-07)`** → hệ thống tự cộng phụ thu trả muộn 50%.
   - Chọn phương thức thanh toán **`Tiền mặt`**, bấm nút gợi ý tiền khách đưa → bấm **`Xác nhận Trả phòng & Xuất Hóa đơn VAT`**.
   - *Nói:* “Khi `balanceDue == 0`, hệ thống xuất Hóa đơn VAT 10%, đóng lượt lưu trú và chuyển phòng sang trạng thái `Trống bẩn`.”

---

## Bước 5 — Buồng phòng (SMD-01), Báo cáo & Kết thúc *(Quân & Kiệt — ~1 phút)*
1. **Quân** vào **Màn hình 07 (`Buồng phòng & Hồ sơ Khách`)**:
   - Tìm phòng vừa trả (`Trống bẩn`) → bấm **`Bắt đầu dọn (Đang dọn)`** → bấm **`Hoàn thành (Trống sạch)`**.
   - *Nói:* “Hệ thống thực thi đúng vòng đời SMD-01 và chặn chuyển thẳng phòng đang có khách sang Bảo trì.”
2. **Kiệt** vào **Màn hình 08 (`Giá theo Mùa & Báo cáo Công suất`)**:
   - Chỉ nhanh vào tỷ lệ công suất phòng (`Occupancy %`), doanh thu phòng + dịch vụ.
   - Bấm **`Reset Dữ liệu Mẫu`** trên góc phải để khôi phục dữ liệu sạch, kết thúc phần Demo và mời Hội đồng đặt câu hỏi.

---

## Xử lý sự cố nhanh nếu thao tác nhầm lúc Demo
- Nếu lỡ bấm sai luồng hoặc dữ liệu bị rối: chỉ cần bấm nút đỏ **`Reset Dữ liệu Mẫu`** ở góc trên bên phải màn hình Admin, hệ thống sẽ khôi phục toàn bộ 17 bảng SQLite về trạng thái mẫu ban đầu trong < 1 giây.
