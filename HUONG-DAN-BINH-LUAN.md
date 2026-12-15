# 💬 HƯỚNG DẪN LẦN NÀY — Trang nhân vật riêng + Bình luận

## Bạn nhận được gì

- **Bấm thẻ nhân vật (mọi nơi) → mở TRANG RIÊNG** `character.html` như ảnh mẫu: ảnh lớn lướt được, tên, tag, mô tả, nút **Mở Character ↗**, ❤️ tim, 📋 copy, 📌 ghim — **không còn khung nổi**.
- **Mục 💬 Bình luận** ngay dưới trang nhân vật, kiểu mạng xã hội:
  - Gửi bình luận + **trả lời** bình luận (lồng vào nhau)
  - **Tim** bình luận (1 tim/máy, bấm lần nữa là bỏ)
  - **Xoá** được bình luận của chính mình
  - Tự động làm mới ~25 giây — người khác cmt sẽ hiện dần
- **Không cần tạo tài khoản** — đúng cơ chế trang REQ: mỗi máy có 1 "vé" (mã thiết bị) + **tên tự đặt** (ô "Tên của bạn", lưu lại cho lần sau).

## Bước 1 — Tạo bảng bình luận trong Supabase (làm MỘT LẦN, trước)

1. Mở **supabase.com** → project của bạn (xdgnufnlbdwtydfagxzi) → mục **SQL Editor**
2. Mở file **`supabase-comments.sql`** trong ZIP → copy TOÀN BỘ → dán vào SQL Editor → bấm **Run**
3. Thấy "Success" là xong. (Giống hệt lúc bạn tạo bảng `char_stats` bằng `supabase-char-stats.sql` trước đó)

> ⚠️ Không chạy SQL: web vẫn chạy bình thường, nhưng bình luận **chỉ lưu trên máy đang dùng** (chế độ ngoại tuyến, có dòng vàng báo rõ). Chạy SQL xong là mọi người cùng thấy bình luận của nhau.

## Bước 2 — Upload 3 file lên nhánh `main` của repo

| File | Thao tác |
|---|---|
| `character.html` | ➕ **Thêm mới** (trang nhân vật + bình luận) |
| `index.html` | ✏️ Thay (bấm thẻ → chuyển trang thay vì khung nổi) |
| `thu-vien.html` | ✏️ Thay (giống trên, cả nút ⋯ và 🎲) |

Không cần đụng file nào khác (chrome.js, palm.css, chars-data.js… giữ nguyên).

## Bước 3 — Kiểm tra trên điện thoại

1. Mở web → bấm 1 thẻ nhân vật → vào trang riêng (URL có `character.html?i=…`)
2. Lướt ảnh (có mũi tên ‹ › nếu nhân vật nhiều ảnh), bấm **Mở Character ↗** → sang AI Studio
3. Viết bình luận → Gửi → hiện ngay, có nhãn "của bạn"
4. Bấm **↩ Trả lời** dưới 1 bình luận → gõ → gửi → phản hồi lồng trong bình luận đó
5. Bấm 🤍 dưới bình luận → thành ❤️ + số đếm tăng
6. Sau khi chạy SQL: mở web trên máy khác → thấy bình luận của máy đầu tiên

## Ghi chú kỹ thuật

- Bảng mới: `char_comments` (Supabase) — RLS mở đọc/ghi cho anon, tim/xoá qua RPC `cmt_heart` / `cmt_del` (xoá chỉ xóa đúng mã thiết bị của mình)
- Mất mạng khi gửi: bình luận được lưu trên máy và tự hợp nhất khi có lại sóng
- Trang nhân vật tự áp dụng chế độ sáng/tối đang dùng (nút ☀️/🌙 trên thanh Palm City)
