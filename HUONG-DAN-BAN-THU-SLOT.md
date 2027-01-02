# 🐱 BẢN THỬ — Slot REQ "Mèo gom xu"

## Hiểu yêu cầu của bạn (đối chiếu lại)

| Bạn nói | Bản test làm gì |
|---|---|
| Thay khung bánh răng bằng hoạt ảnh mèo | Mèo SVG + CSS (không GIF): **gặm đồng xu, rung nhẹ khi xuất hiện, nền sọc + vết chân chạy liên tục**, lấp lánh ✨ |
| Bấm vào hiện bảng "Tháng này đã hết lượt. Liệu bạn có muốn thêm 1 slot?" | Bấm mèo → popup đúng chữ mockup, 2 nút **Để sau / ＋ Tôi muốn thêm** |
| Số lượng là XX, không XX/XX | #ADMIN hiển thị **số trần trụi** (VD: `7`) — không bao giờ `7 / 1` |
| Chỉ #ADMIN xem được tổng + mở slot | Tổng lượt muốn **chỉ hiện ở #ADMIN**; bên người dùng không hiện số |
| Mở slot xong tự cập nhật cho mọi người | Bấm "Mở thêm slot" → tab khác đổi trạng thái **ngay, không tải lại** |
| Càng nhiều lượt "muốn", tiền càng to | 1 xu → vài xu → tờ tiền giấy → **cuộn tiền nhỏ** (thang bên dưới) |

## Thang tiền của mèo (muốn đổi thì nói)

| Số lượt muốn | Mèo ngậm |
|---|---|
| 0 – 1 | 🪙 1 đồng xu |
| 2 – 4 | 🪙🪙 vài đồng xu |
| 5 – 9 | 💵 tờ tiền giấy |
| 10 trở lên | 🧾 cuộn tiền nhỏ |

Lên mức mới → mèo **tung xu + đổi tiền bằng hoạt ảnh pop**; nền chạy càng nhiều người muốn càng vui.

## Mở bản test thế nào

- **Link bình thường** → `req-slot-test.html` → thấy mèo + bấm vào mèo để thử popup
- **Link #ADMIN** → `req-slot-test.html#admin` → mật khẩu bản thử: **admin** → thấy tổng lượt muốn (số XX) + nút **"＋ Mở thêm slot cho tháng này"**
- Mở **2 tab** (1 tab thường, 1 tab #admin) → bấm nút mở slot ở tab admin → tab thường đổi màu xanh "Có slot mới" **ngay lập tức**
- Khung vàng "CÔNG CỤ THỬ": ＋1 / ＋5 lượt muốn (giả) để xem mèo lên tiền nhanh mà không cần người thật

## Giới hạn bản test (nói rõ)

- Dữ liệu nằm **trên máy này** (localStorage) — chưa nối mạng. Đủ để duyệt hình + trải nghiệm + màn #admin.
- Duyệt xong ưng → tôi **ghép vào req.html thật**: mèo thay vào màn "Tạm đóng nhận yêu cầu", dùng RPC Supabase (`req-slot-supabase.sql` — chạy 1 lần) + mật khẩu quản trị hiện có của `req.html#admin` + auto-refresh 20 giây đã có sẵn → đếm đúng mọi thiết bị, thật sự đồng bộ.
- Chưa ưng chỗ nào (nhân vật mèo, thang tiền, chữ trong popup) → nói, sửa bản test trước khi ghép.

## File trong ZIP

| File | Là gì |
|---|---|
| `req-slot-test.html` | Bản test mở bằng trình duyệt (1 file tự chứa, không cần cài gì) |
| `req-slot-supabase.sql` | Dự thảo SQL cho bản thật — **chưa cần chạy**, khi ghép mới chạy |
| `HUONG-DAN-BAN-THU-SLOT.md` | File này |

## Nếu đưa AI khác

Gửi `req-slot-test.html` + `req.html` + `req-slot-supabase.sql` — đủ cả: mèo, popup, thang tiền, SQL mẫu, và req.html thật (chỗ `v-locked`) là chỗ sẽ ghép.
