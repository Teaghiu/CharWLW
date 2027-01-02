# 🐱 MÈO GOM XU — ĐÃ GHÉP VÀO req.html THẬT

Bản test bạn duyệt giờ đã nằm trong **req.html thật** (lấy từ bản live trên main hiện hành —
giữ nguyên theme xanh mới, `page-transition.js?v=pt3`, music player, chrome.js — không mất gì).

## Làm gì có gì (đúng mockup đã duyệt)

- Màn "Tạm đóng nhận yêu cầu": **ảnh cũ → MÈO SVG gặm xu + nền chạy** (không GIF)
- **Bấm vào mèo** → popup *"Tháng này đã hết lượt. Liệu bạn có muốn thêm 1 slot?"* — nút **Để sau / ＋ Tôi muốn thêm**
- Mỗi thiết bị **1 lượt muốn/tháng** (vé máy `cmt_device` — vẫn không cần tài khoản)
- Càng nhiều lượt muốn → mèo ngậm: **1 xu → vài xu → tiền giấy → cuộn tiền nhỏ** + tung xu khi lên mức
- **#ADMIN** (mật khẩu quản trị **hiện có** của `req.html#admin`) thấy hàng mới:
  `🐾 Lượt muốn thêm slot tháng này: 7` — **số trần trụi XX, không XX/XX**
- Nút **"＋ Mở thêm 1 slot tháng này"** vẫn là quyền riêng của ADMIN (như cũ)
- Trang **tự cập nhật mỗi 20 giây** — ADMIN mở slot xong, mọi người thấy form mở lại không cần tải lại
- SQL chưa chạy? Trang vẫn sống bình thường — nút "muốn thêm" sẽ báo *"chưa bật trên máy chủ"* một cách thân thiện

## 🚀 2 BƯỚC BẬT TÍNH NĂNG

### Bước 1 — Chạy SQL (1 lần duy nhất)
Supabase → **SQL Editor** → dán nguyên file **`req-slot-supabase.sql`** → **Run**.
*(File này không có dòng mật khẩu — chỉ tạo bảng `req_wish` + 2 hàm đếm/cộng + bật realtime.)*

### Bước 2 — Upload 2 file lên `main`
| File | Ghi chú |
|---|---|
| `req.html` | bản đã ghép mèo (build từ bản live main — upload đè là đúng) |
| `sw.js` | cache **v5** → app PWA cài sẵn tự nhận bản mới sau 1–2 lần mở |

## Thang tiền của mèo

| Lượt muốn (tổng) | Mèo ngậm |
|---|---|
| 0 – 1 | 🪙 1 xu |
| 2 – 4 | 🪙🪙 vài xu |
| 5 – 9 | 💵 tiền giấy |
| 10+ | 🧾 cuộn tiền nhỏ |

Muốn đổi ngưỡng: sửa hàm `wishStage(n)` trong `req.html` (1 dòng).

## 📎 Đưa AI khác sửa — gửi 3 file

1. `req.html` (chỗ ghi chú `MÈO GOM XU` — mèo, popup, thang tiền, chữ nằm hết ở đó)
2. `req-slot-supabase.sql` (bảng + hàm RPC)
3. `sw.js` (chỉ để bump cache khi thay đổi)

## Test đã chạy

`test-req-cat.js` — **38/38 pass** (màn khoá hiện mèo, popup gửi đúng kỳ + vé máy, chống spam,
SQL-chưa-chạy không vỡ trang, ADMIN số trần trụi, giữ nguyên page-transition/music/chrome) +
toàn bộ suite cũ: 29 + 38 + 19 + 18 + 41 + 22 — **tổng 205 check, 0 fail**.
