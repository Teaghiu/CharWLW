# 🕊️🍱 HÒM THƯ CHIM & HỘP CƠM TRƯA — KHÔNG BỊ XOÁ! Giải thích + tính năng mới

## 1. Vì sao bạn tưởng mất?

Cả 2 **vẫn còn nguyên**, chỉ là bị **giới hạn GIỜ Việt Nam** ngay từ đầu:

| Widget | Giờ hiện (giờ VN) | Quy tắc |
|---|---|---|
| 🕊️ Hòm thư chim đưa thư "2 buổi" | **07:00–10:00 sáng** và **21:00–23:00 tối** | Đọc lá thư rồi → ẩn đến **buổi kế tiếp** |
| 🍱 Hộp cơm trưa | **11:00–13:00 trưa** | Mở ra rồi → ẩn **cả ngày hôm đó** |

Ngoài các khung giờ trên, chúng **tự ẩn đúng thiết kế** (ví dụ lúc 14:39 như ảnh của bạn là ngoài khung → không hiện).

**Quan trọng — Android:** app cài đặt (PWA) và Chrome **dùng chung bộ nhớ "đã đọc"**. Nghĩa là:
- Bạn đọc thư/hộp cơm ở Chrome trong khung giờ → mở app cài đặt cũng KHÔNG hiện nữa (vì "đã đọc rồi")
- Mỗi ngày mới cờ tự reset → lại hiện như thường trong khung giờ

## 2. Tính năng mới: nút "XEM THỬ" — mở bất cứ lúc nào ✨

Trên **trang Thư viện** (thu-vien.html), mở menu **☰** → có 2 mục mới:
- **🕊️ Xem thư chào (thử)** — mở ngay lá thư hôm nay, không kể giờ
- **🍱 Xem hộp cơm (thử)** — mở ngay thẻ nhân vật "hẹn trưa" hôm nay

Bản xem thử **KHÔNG tính là đã đọc** → giờ thật đến (7h sáng / 11h trưa / 21h tối) chim vẫn mang thư, hộp cơm vẫn hiện như thường. Muốn kiểm chứng widget còn sống: mở menu ☰ bấm xem thử là thấy liền.

## 3. Cập nhật vào app đã cài đặt

- File **`sw.js`** đã nâng cache lên **v2** → app cài đặt sẽ **tự tải bản mới**: mở app lại 1–2 lần là đủ (nó kiểm tra bản mới ngầm rồi thay).
- Nếu vẫn thấy bản cũ: mở app → menu ☰ → xem thử → nếu chưa thấy 2 nút mới thì **đóng hẳn app rồi mở lại** 1 lần nữa.

## 4. Upload 4 file lên `main`

| File | Thao tác |
|---|---|
| `greeting-mail.js` | ✏️ Thay (thêm chế độ xem thử) |
| `bento-lunch.js` | ✏️ Thay (thêm chế độ xem thử) |
| `thu-vien.html` | ✏️ Thay (2 nút xem thử trong menu ☰) |
| `sw.js` | ✏️ Thay (cache v2 — bắt app cập nhật) |

## 5. Muốn đổi giờ hiện?

Nói tôi: ví dụ "thư hiện 6h–11h", "hộp cơm hiện cả buổi trưa đến 14h", hoặc thêm khung giờ mới — chỉnh 1 dòng là xong.
