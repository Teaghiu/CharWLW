# 🔧 CẬP NHẬT — Sửa Xoá bình luận + Trả lời kiểu dòng mới

## Chỉ cần thay 1 file duy nhất: `character.html` ✏️

### 1) XOÁ được rồi (hết "xoá rồi lại hiện lại")
- Trước: nút Xoá xoá trên màn hình nhưng database thiếu hàm xoá → 25s sau bình luận "hồi sinh".
- Giờ: xoá có 2 lớp — hàm RPC → nếu thiếu thì **xoá thẳng qua REST kèm mã máy** (chỉ xoá được bình luận của chính mình, không xoá được của người khác) → xong tự tải lại danh sách ngay.

### 2) Trả lời giữ kiểu DÒNG MỎNG (như bạn muốn)
- Bấm ↩ Trả lời ở bất kỳ bình luận nào → gửi xong, phản hồi là **1 dòng mới nằm ngay dưới** bình luận đó.
- Mỗi dòng phản hồi có **nhãn**: `↩ Trả lời @TênNgườiTa: "trích dẫn câu gốc"` → nhìn là biết đang phản hồi cmt nào, không lẫn với cmt mới.
- Trả-lời-trả-lời vẫn hoạt động: nhãn luôn chỉ đúng tác giả của dòng bạn bấm Trả lời.
- Muốn bỏ chế độ đang trả lời: bấm ✕ huỷ trên thanh ↩.

### 3) Mọi thứ khác giữ nguyên
- 🔔 thông báo, ❤️ tim (3 lớp dự phòng + hàng chờ), ảnh, Mở Character… như bản trước.
- **Không cần chạy thêm SQL nào.**

### Kiểm tra nhanh
1. Bấm 🗑 Xoá dưới bình luận của mình → biến mất + KHÔNG quay lại khi load lại trang.
2. Bấm ↩ Trả lời dưới bình luận người ta → gửi → dòng mới hiện ngay dưới, có nhãn ↩ Trả lời @Tên + trích dẫn.
