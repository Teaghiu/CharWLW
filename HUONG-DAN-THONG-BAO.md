# 🔔 HƯỚNG DẪN LẦN NÀY — Thông báo 🔔 + Sửa lỗi trả lời & tim

## Bạn nhận được gì

**1. Trung tâm Thông báo 🔔** (giống ảnh mẫu — All / Interactions / System):
- Nút 🔔 gắn trên thanh trên của **mọi trang** (kèm badge đỏ số chưa đọc)
- Báo cho đúng máy: **"có người trả lời bình luận của bạn"**, **"có người tim bình luận của bạn"** (tự tạo từ database), thông báo hệ thống/cập nhật char (TeaGhiu đăng bằng 1 dòng SQL)
- Panel có 3 tab lọc: **Tất cả · Tương tác · Hệ thống**; bấm 1 thông báo → nhảy đúng trang nhân vật đó; nút "Đánh dấu đã đọc"
- Tự cập nhật mỗi 30 giây — máy khác tương tác là bạn thấy dần

**2. Sửa lỗi TRẢ LỜI hiện thành bình luận gốc:**
- Khi bấm ↩ Trả lời giờ **rõ như ban ngày**: thanh lớn hiện `↩ Đang trả lời Khách 7942 · "trích dẫn câu gốc"`, ô nhập đổi thành *"Trả lời Khách 7942… (nhớ bấm Gửi)"*, bình luận đang được trả lời được **tô đậm viền**
- Chuỗi trả lời được **xếp về bình luận gốc** (trả lời-lồng-trả-lời vẫn hiện đúng, không biến mất)

**3. Sửa lỗi TIM không được:**
- Tim giờ **3 lớp dự phòng**: hàm RPC mới (tự tạo thông báo 🔔) → hàm cũ → chèn trực tiếp qua REST — dù DB thiếu gì vẫn lưu được
- Tim luôn có **thông báo xác nhận** ("❤️ Đã tim bình luận")
- Có **hàng chờ tự thử lại**: lần tim nào chưa lưu được server sẽ tự gửi lại khi tải trang — hết cảnh tim hiện rồi biến mất

## Bước 1 — Chạy SQL v2 trong Supabase (một lần, quan trọng)

1. Supabase → **SQL Editor** → mở file **`supabase-notifs.sql`** → copy toàn bộ → dán → **Run** → "Success"
2. File này: tạo bảng thông báo `char_notifs` + nâng cấp 2 hàm (cmt_add tự báo khi bị trả lời, cmt_heart tự báo khi được tim) + seed 1 thông báo chào mừng
3. Sau này muốn đăng thông báo hệ thống (VD "đã thêm char mới"), chỉ cần 1 dòng SQL (mẫu có sẵn trong file):
   `insert into public.char_notifs (target_device, kind, body, actor) values ('*','char','Đã thêm nhân vật mới vào thư viện!','TeaGhiu');`

> ⚠️ Lỗi "trả lời thành bình luận gốc" và "tim không được" nhiều khả năng do **các hàm RPC trong lần chạy SQL trước bị thiếu**. Chạy v2 sẽ hết — và dù quên chạy, web vẫn hoạt động nhờ lớp dự phòng (chỉ mất phần thông báo tự động).

## Bước 2 — Upload 4 file lên `main`

| File | Thao tác |
|---|---|
| `notifs.js` | ➕ **Thêm mới** (trung tâm thông báo) |
| `character.html` | ✏️ Thay (trả lời rõ ràng + tim 3 lớp dự phòng + 🔔) |
| `index.html` | ✏️ Thay (gắn notifs.js) |
| `thu-vien.html` | ✏️ Thay (gắn notifs.js) |

## Bước 3 — Kiểm tra

1. Vào 1 trang nhân vật → bấm **↩ Trả lời** dưới 1 bình luận → thấy trích dẫn + ô nhập đổi chữ + viền tô sáng → gõ → Gửi → phản hồi nằm **lồng trong** bình luận gốc
2. Bấm 🤍 dưới bình luận → hiện "❤️ Đã tim bình luận" → số đếm tăng
3. Bấm 🔔 trên thanh trên → thấy thông báo chào mừng; máy khác trả lời/tim bình luận của bạn → vài chốc sau 🔔 nhảy số
4. Sau khi chạy SQL: bấm thông báo → nhảy đúng trang nhân vật
