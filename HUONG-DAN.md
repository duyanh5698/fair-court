# Hướng dẫn sử dụng Fair Court

Fair Court giúp nhóm cầu lông chia tiền sân và tiền cầu theo **từng buổi** và **theo tháng**: ai có mặt, ai đã ứng tiền mua gì, ai cần chuyển cho ai.

---

## 1. Các vai trò

| Vai trò | Cách vào | Làm được gì |
|---|---|---|
| **Admin** | Đăng nhập ở `/admin/login` bằng email và mật khẩu do chủ app cấu hình | Tạo nhóm, thêm thành viên, tạo tháng, nhập file Excel, đổi mã, khoá/mở tháng. Xem và sửa mọi thứ. |
| **Thành viên** | Nhập **mã nhóm** (6 số) rồi chọn tên mình | Xem tất cả, thêm khoản chi, báo đã đóng phí, đánh dấu đã chuyển tiền. |
| **Host** | Thành viên đó nhập thêm **mã host** (6 số) trên máy mình | Lập buổi, điểm danh, xác nhận phí đã nhận, quản lý khoản chi, lập và chốt tất toán. |

**Lưu ý quan trọng:**
- Mã nhóm và mã host là hai mã khác nhau. Mã host chỉ đưa cho người phụ trách.
- Chế độ host chỉ có hiệu lực **trên máy đã nhập mã host**. Máy khác phải nhập lại.
- Lựa chọn "Bạn là ai" được nhớ trên máy. Bấm **Đổi người** trên thanh trên để chọn lại.

---

## 2. Vào nhóm lần đầu

1. Mở đường dẫn nhóm do admin gửi (ví dụ `…/g/cau-long-thu-2-4-6`).
2. Nhập **mã nhóm** 6 số. Sai quá nhiều lần sẽ phải chờ một phút.
3. Chọn tên mình trong danh sách **"Bạn là ai?"**.
4. Nếu bạn là host, bấm **Vào host** và nhập **mã host**. Phần này có thể làm sau.

Trang chủ của nhóm liệt kê các tháng. Mỗi tháng hiện số buổi, số lượt chơi và Thu − Chi. Có liên kết **Tổng quan các tháng** để xem tất cả tháng cùng lúc.

---

## 3. Thanh điều hướng trong tháng

| Mục | Dùng để |
|---|---|
| **Tổng quan** | Tổng thu, tổng chi, Thu − Chi, số buổi/lượt chơi, số dư từng người. Có cảnh báo nếu còn thiếu host hoặc người chi. |
| **Buổi** | Danh sách buổi, thêm buổi mới. |
| **Theo ngày** | Bảng tiền từng ngày: người, sân, cầu phân bổ, chi/người, thu − chi. |
| **Điểm danh** | Bảng cả tháng, giống bảng x trong Excel. |
| **Chi phí** | Danh sách khoản chi, ai đã ứng, thêm hoặc sửa khoản. |
| **Tất toán** | Số dư từng người, danh sách ai chuyển cho ai, chốt tháng. |

---

## 4. Buổi chơi

### Thêm buổi (host hoặc admin)
Vào **Buổi** → **Thêm buổi**, điền:
- **Ngày chơi**: chọn trên lịch.
- **Sân**: tên sân, không bắt buộc.
- **Giá sân**: để trống sẽ dùng giá mặc định của tháng.
- **Host buổi này**: người phụ trách buổi.

Buổi được tạo với trạng thái **Dự kiến**. Đổi thành **Đã đá** khi chơi xong, hoặc **Đã huỷ** nếu không chơi.

### Điểm danh
Mở chi tiết buổi, tick những người có mặt, rồi bấm **Lưu điểm danh**. Chỉ host của buổi đó (trên máy đã nhập mã host) mới sửa được. Muốn điểm danh nhiều buổi cùng lúc, dùng tab **Điểm danh**.

Buổi không có ai thì không tính tiền sân.

### Đọc chi tiết buổi
Trang chi tiết buổi cho biết:
- **Ai có mặt** và số nam/nữ.
- **Tiền của buổi**: tiền sân, phần cầu chia cho buổi, khoản gắn buổi, tổng chi ngày, chi/người theo chi phí thực tế, thu − chi theo phí cố định.
- **Bảng từng người**: phải chịu, đã đóng, đã ứng, số dư ngày và trạng thái phí.
- **Host buổi** và QR nhận phí (xem mục 7).

---

## 5. Chi phí (ai mua gì, ai ứng tiền)

Vào **Chi phí** → **Thêm khoản chi**:

| Ô | Ghi chú |
|---|---|
| Ngày mua | Chọn trên lịch. |
| Mua gì | Ví dụ: "Cầu Yonex". |
| Loại | Cầu, Sân, Nước hoặc Khác. |
| Gắn với | Một buổi cụ thể, hoặc **Cả tháng** (chia theo số lượt điểm danh của từng buổi). |
| Số lượng, Đơn giá | Thành tiền = số lượng × đơn giá. Có thể gõ `210k`, `1tr2`. |
| Người chi | Người đã ứng tiền. |

**Ai được sửa khoản chi:**
- Người chi, tự sửa khoản của mình.
- Host của buổi gắn với khoản đó.
- Host tháng, với khoản cả tháng.
- Admin.

Khi tháng đã khoá, không ai sửa được (trừ admin mở khoá).

---

## 6. Phí và xác nhận

Khi một thành viên đã đóng phí buổi:
1. Mở chi tiết buổi, mục **Báo đã đóng phí**, nhập số tiền đã chuyển rồi bấm **Báo đã chuyển**.
2. Host mở mục **Xác nhận phí đã nhận**, kiểm tra số tiền rồi bấm **Xác nhận**. Nhập **0** để bỏ khoản đó.

Chỉ tiền đã được host xác nhận mới được tính vào "Đã đóng" trong sổ tiền.

---

## 7. Mã QR

Có hai loại QR, và **mỗi loại chỉ người được phép mới thấy**:

| Loại | Ai tải lên | Ai thấy |
|---|---|---|
| **QR nhận phí** | Host của một buổi (trên máy đã nhập mã host) | Những người có mặt buổi đó, và admin |
| **QR hoàn trả** | Người đã ứng tiền mua gì | Chỉ host đúng buổi (hoặc host tháng nếu là khoản cả tháng), và admin |

Tải QR ở trang **Thành viên**, mục "Của bạn". Ảnh được thu nhỏ tự động trên máy trước khi lưu.

**Tài khoản ngân hàng:** cũng ở trang **Thành viên**, mục "Của bạn". Điền ngân hàng, số tài khoản và tên chủ tài khoản. Người khác sẽ thấy mã VietQR đã điền sẵn số tiền.

> Chưa có ô chọn nguồn QR (ảnh hay tài khoản). Khi cả hai đều có, hệ thống đang ưu tiên ảnh.

---

## 8. Tất toán cuối tháng

Trang **Tất toán** có hai phần.

**Số dư từng người:** dương là được nhận lại, âm là cần chuyển thêm. Số đã làm tròn đến 1.000 đ, phần lẻ do host gánh. Tổng luôn bằng 0.

**Danh sách chuyển:** ai chuyển cho ai, bao nhiêu, kèm QR nếu có.

Quy trình:
1. **Host tháng** bấm **Lập / cập nhật danh sách chuyển**. Làm lại được bất cứ lúc nào trước khi chốt.
2. Người cần chuyển chuyển tiền, rồi bấm **Đánh dấu đã chuyển**.
3. Người nhận hoặc host tháng bấm **Xác nhận đã nhận**.
4. Khi xong hết, host tháng bấm **Chốt tháng**.

**Chốt tháng sẽ bị từ chối** nếu:
- Còn khoản chi chưa có người chi.
- Còn khoản cả tháng nhưng không có buổi nào để chia.
- Còn buổi chưa có host.
- Chưa lập danh sách chuyển.

Sau khi chốt, buổi, điểm danh và chi phí bị khoá. Admin có thể mở khoá từ trang quản trị.

---

## 9. Tổng quan các tháng

Từ trang chủ nhóm, bấm **Tổng quan các tháng**. Bảng cho thấy từng tháng (số buổi, lượt chơi, thu, chi, thu − chi, trạng thái) và tổng cộng. Phía dưới có số dư cộng dồn của từng người qua các tháng. Trang này chỉ đọc.

---

## 10. Nhật ký

Trang **Nhật ký** (`/g/<tên-nhóm>/log`) ghi lại 200 thao tác gần nhất: ai làm gì, lúc nào. Ảnh QR không được ghi vào nhật ký.

---

## 11. Dành cho admin

### Đăng nhập và tạo nhóm
1. Vào `/admin/login` và đăng nhập.
2. Ở trang **Quản trị**, điền **Tạo nhóm mới**: tên nhóm, phí nam, phí nữ, giá sân mặc định, **mã nhóm**, **mã host**, màu nhóm.

### Quản lý nhóm
Mở nhóm trong trang Quản trị để:
- **Tạo tháng mới**: năm, tháng, phí, giá sân, cách tính (như file hoặc chia thực tế), phần thiếu của quỹ, host tháng.
- **Sửa cài đặt tháng** và **khoá / mở khoá tháng**.
- **Nhập file Excel** của một tháng theo mẫu `chi-phi-cau-long-thang7-2026.xlsx` (sheet "Thang 7-2026"). File không có host và người chi, nên cần điền sau.
- **Đổi mã nhóm và mã host**.

### Thành viên
Trang **Thành viên** cho phép admin thêm người mới, sửa tên, giới tính, và đánh dấu đã nghỉ. Người đã nghỉ không xuất hiện ở buổi mới, nhưng vẫn giữ dữ liệu cũ.

### Xuất Excel
Admin có thể tải file Excel của tháng theo đường dẫn `/g/<tên-nhóm>/m/<năm-tháng>/export`, ví dụ `/g/cau-long-thu-2-4-6/m/2026-07/export`. File gồm ba sheet: bảng tháng theo mẫu gốc (có công thức), "Theo ngày" và "Tất toán".

> Chưa có nút xuất Excel trên giao diện, nên phải dùng đường dẫn trực tiếp.

---

## 12. Câu hỏi thường gặp

**Quên mã nhóm hoặc mã host?** Hỏi admin. Admin đổi được mã trong trang Quản trị.

**Sao tôi không sửa được buổi?** Bạn không phải host của buổi đó, hoặc máy chưa nhập mã host, hoặc tháng đã khoá.

**Sao tôi không thấy QR của người khác?** QR hoàn trả chỉ hiện cho host đúng buổi (hoặc host tháng). QR nhận phí chỉ hiện cho người đã có mặt buổi đó.

**Sao tổng "Đã đóng" chưa tăng?** Host chưa xác nhận. Người đã báo chuyển sẽ thấy "Chờ host xác nhận".

**Số dư không bằng 0?** Không thể xảy ra trong tính toán chuẩn. Nếu thấy, báo admin kèm tên tháng.

**Máy đổi, mất lựa chọn tên?** Vào lại nhóm, chọn tên và nhập mã host (nếu là host).
