# 🐾 CHUYỂN TRANG KIỂU COMIC — Mèo hầu chạy trên thanh tiến trình

## Có gì mới

**1. Hiệu ứng CHUYỂN TRANG** (mới hoàn toàn):
- Bấm link chuyển trang trong web (VD: tab dưới, menu ☰, link trong REQ…) → **màn phủ hiện ngay**: nền trời Palm City, **mèo hầu hoa vàng nhún nhảy kiểu comic** (co giãn – nghiêng lắc ±4° – nảy lên xuống), **chạy dọc trên đầu thanh tiến trình 0%→100%** kèm **bụi nhỏ tung ra sau chân**, ~1.1 giây → sang trang mới
- Trang mới mở xong → màn phủ **mờ dần biến mất** (mèo đứng cuối thanh đợi, thanh đã đầy)
- **F5 / mở tab mới / mở thẳng link / Ctrl+click / link ngoài (AI Studio) → KHÔNG hiện** — vào bình thường như cũ
- Trang load chậm quá 1.1s màn phủ vẫn tự mờ đi — **không bao giờ chặn người dùng**

**2. Màn chào [Mới vào]** — mèo giờ SỐNG, không còn ảnh tĩnh:
- Icon lớn giữa màn: **nhún nhảy co giãn kiểu comic** (thay cho trôi lên xuống đơn điệu)
- Mèo bay dọc theo thanh tiến trình khi bấm GHÉ VÔ: **nảy từng nhịp, nghiêng ngả như đang chạy** (thay cho ảnh trượt cứng)

## Upload lên `main` — 13 file

| File | Thao tác |
|---|---|
| `page-transition.js` | ➕ **Thêm mới** (hiệu ứng chuyển trang, tự chứa toàn bộ CSS/HTML) |
| `index.html` · `thu-vien.html` · `character.html` | ✏️ Thay (gắn 1 dòng script) |
| `req.html` · `commands.html` · `isekai-guide.html` · `system-support-guide.html` | ✏️ Thay |
| `admin-cmt.html` · `character-prompt.html` · `prompt-template.html` | ✏️ Thay |
| `style.css` | ✏️ Thay (màn chào nhún nhảy comic) |
| `sw.js` | ✏️ Thay (cache **v3** — app cài đặt tự nhận bản mới khi mở lại 1–2 lần) |

## Muốn chỉnh?

- **Nhanh/chậm**: trong `page-transition.js` đổi 2 số `1.05s` (CSS) và `1200` (ms) — VD muốn 2 giây: `2s` + `2150`
- **Đổi câu chữ**: "MÈO HẦU ĐANG DẮT BẠN ĐI…" nằm trong `page-transition.js`
- **Đổi màu nền/độ cao**: đổi số `78px`, `64px` (kích thước mèo) hoặc gradient `#A9C8EC→#F3DFD2`

## 📎 Nếu muốn đưa cho AI khác sửa — gửi những file này

1. `icon.jpg` — ảnh mèo gốc (bắt buộc)
2. `page-transition.js` — file hiệu ứng (số giây, chữ, màu nằm hết ở đây)
3. `index.html` + `style.css` — màn chào & thanh tiến trình màn chào
4. `thu-vien.html` + `character.html` + `req.html` + `commands.html` + `isekai-guide.html` + `system-support-guide.html` — các trang còn lại (chỉ cần phần thẻ `<head>`)
5. `sw.js` — nếu muốn nâng cache cho app cài đặt

(Đừng quên: AI khác chỉ sửa được khi có ảnh mèo + `page-transition.js` + ít nhất 1 trang html để xem cách gắn.)
