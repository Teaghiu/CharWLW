# Mèo nhỏ tại Xem trạng thái → REQ–Slot

## Cách cập nhật

Upload đè CẢ HAI file ở thư mục gốc của main:

1. req.html — chứa mèo nhỏ có hoạt ảnh ngay dưới nút Xem trạng thái.
2. sw.js — cache v6.

Chỉ upload sw.js KHÔNG thêm được giao diện mèo vào req.html.
Không cần thay chrome.js hoặc các trang khác.

## Luồng dùng

- Khi tháng đã hết slot: ngay dưới Xem trạng thái có nút mèo nhỏ kèm dòng “REQ–Slot / Muốn thêm lượt? Bấm mèo nhé!”.
- Bấm mèo → mở trực tiếp popup REQ–Slot hỏi muốn thêm lượt.
- Nút Xem trạng thái cũ vẫn mở màn trạng thái như trước. Trong màn này vẫn có mèo lớn bấm được.
- Mèo nhỏ và mèo lớn dùng chung thang tiền theo tổng lượt muốn.
- Khi còn slot: nút mèo nhỏ ẩn, nút gửi yêu cầu vẫn mở form.
- Đã chọn trong tháng → mở lại hiện thông báo đã chọn, không cộng lượt lần nữa trên thiết bị này.

Việc hiện mèo không cần chạy thêm SQL. Để ghi nhận lượt muốn lên máy chủ, hệ thống vẫn cần các RPC trong req-slot-supabase.sql của bản trước. Nếu đã chạy thành công thì không cần chạy lại. Đợt cập nhật này không sửa SQL.

Sau khi upload, chờ GitHub Pages triển khai xong, đóng/mở lại trang. Nếu vẫn thấy giao diện cũ, thử tab ẩn danh để phân biệt cache với bản chưa được triển khai.

## Kiểm tra

node test-req-cat.js — 45 pass, 0 fail (jsdom + mock RPC).
Đã kiểm tra mèo nhỏ mở popup, mèo đồng bộ thang tiền, gửi lượt muốn, ẩn khi còn slot, form cũ và admin hoạt động. Chưa kiểm thử trực tiếp trên điện thoại hoặc Supabase thật.
