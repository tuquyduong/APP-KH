# KH-THOAT-QT — thanh Chế độ sửa có nút "✕ Thoát" ghi chữ rõ (chủ quán 11.12 22:15)
<!-- Việc thường [Th]. Chủ quán: "Tôi vừa vào /admin nhưng chưa có nút thoát chế độ admin". Thanh sửa chỉ có dấu ✕ không chữ (chỉ tắt sửa, vé quản trị còn). -->
## Mục tiêu
Đang ở Chế độ sửa (thanh nổi trên mọi màn khách), chủ quán thấy nút "✕ Thoát" ghi chữ; bấm = thoát quản trị (xoá vé + tắt sửa + bỏ lớp nháp), báo "Đã thoát quản trị — bản nháp đã Lưu vẫn giữ".
Ở /admin vẫn có nút "Thoát quản trị" như cũ.
## Phạm vi
src/components/CheDoSua.jsx
src/noiDung/quanTri.js
src/noiDung/khoNoiDung.js
cong_cu/thu_KHTHOATQT.js
## Nghiệm thu
- A1 chữ nút "✕ Thoát" + câu báo có chữ nháp (thu_KHTHOATQT A1).
- A2 nút trên thanh hiện chữ, không chỉ dấu ✕ (thu_KHTHOATQT A2; ảnh so_anh/390_trangchu_dang_sua.png).
- A3 bấm = thoatQuanTri() (thu_KHTHOATQT A3); thanh biến mất, lớp nháp bỏ, lời trả muộn không bật lại (thu_KHADMIN1 D1, D4 — Chromium 180/0).
- Chữ mới ở src/noiDung/quanTri.js (chữ trang quản trị, không thuộc /admin — như các chữ thanh sửa khác); K10 không tăng.
## Thử tay
Điện thoại: tuquyduong.com/admin → đăng nhập → "✎ Bật Chế độ sửa" → thanh dưới có "✕ Thoát" → bấm: thanh mất, viền vàng / bút mất; vào lại /admin phải đăng nhập lại.
