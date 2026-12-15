# 🛡️ HƯỚNG DẪN — Bảng Quản trị Bình luận (kiểu mục REQ)

## Bạn nhận được gì

Trang **`admin-cmt.html`** — chỉ MỌI mình bạn mở được (bằng mật khẩu, kiểm tra trong Supabase như mục REQ):
- 📊 **Thống kê**: tổng bình luận · hôm nay · char sôi nổi nhất
- 🆕 **Bình luận MỚI NHẤT của MỌI NGƯỜI, MỌI CHAR** — mỗi dòng có: tác giả, thời gian, nội dung, số ❤️, nhãn `📚 Tên char ↗` (bấm nhảy đúng trang char đó), nếu là trả lời thì hiện `↩ trả lời @ai: "trích dẫn"`
- 🔎 **Tìm/lọc nhanh**: gõ từ khoá (tên/nội dung/char) hoặc chọn riêng 1 char
- 🗑 **Xoá bất kỳ bình luận vi phạm** (bình luận con tự xoá theo)
- ⏱ **Tự tải lại mỗi 30 giây** — ai vừa cmt là thấy ngay
- 🔐 **An toàn kiểu REQ**: mật khẩu kiểm tra ngay trong database (không nằm trong file web), sai 5 lần bị khoá 15 phút, vé theo phiên (đóng tab là yêu cầu nhập lại)

## Cài đặt — 2 bước

### Bước 1 — Chạy SQL (một lần duy nhất)
1. Mở file **`supabase-admin-cmt.sql`**, kéo xuống **cuối file**, sửa `DOI-MAT-KHAU-O-DAY` thành mật khẩu bạn muốn
2. Copy **toàn bộ** file → Supabase → SQL Editor → dán → **Run** → Success (vừa tạo bảng + hàm, vừa đặt mật khẩu trong 1 lần)
3. Muốn đổi mật khẩu sau này: chạy lại toàn bộ file (hoặc chỉ dòng cuối cùng)

> ❗ Đừng chạy dòng đặt mật khẩu RIÊNG trước khi chạy file chính — sẽ báo lỗi `relation "app_config" does not exist` (bảng chưa được tạo).

### Bước 2 — Upload 1 file
- `admin-cmt.html` ➕ thêm mới lên `main` — **không cần đụng file nào khác**

## Cách dùng hàng ngày

1. Mở (hoặc bookmark): **`teaghiu.github.io/CharWLW/admin-cmt.html`**
2. Nhập mật khẩu 1 lần/phiên → bảng điều khiển hiện
3. Xem, tìm, lọc; bấm 🗑 để xoá bình luận xấu; bấm nhãn `📚 Tên char ↗` để mở đúng trang nhân vật
4. Trang này **không có link công khai** trong menu — ai không biết đường dẫn thì không vào được, mà vào được cũng không xem được (cần mật khẩu)

> ⚠️ Nếu đã bấm Run với mật khẩu tạm `DOI-MAT-KHAU-O-DAY`: vào trang quản trị đăng nhập bằng đúng chuỗi đó, rồi chạy lại file SQL với mật khẩu mới.
> Sai mật khẩu 5 lần → tự khoá 15 phút (giống REQ), hết giờ hoặc đăng nhập đúng thì tự mở và xoá bộ đếm.
