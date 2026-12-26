# FACEID-2 — trạng thái · 26.12.2026
Nút Face ID / vân tay ở Đăng nhập: ô biểu tượng cạnh nút Đăng nhập (A2). Bỏ nút lớn, vạch "hoặc dùng mật khẩu", khoá `fd.hoac`.
## Kiểm
- thu_KHFACEID1 62 · 0 (gốc 58 · 4). `KHONG_TRINH_DUYET=1 npm test -- --day-du`: 193 · 0.
- Đột biến 3/3 BẮT: BV-NUT-GUI · VS-NUT-LUON · BV-TEN-NUT.
- Đầu-cuối với POS cục bộ: 39 · 0 (kho POS `viec/FACEID-1/thu_dau_cuoi.js`, ca 2i sửa tạm vì còn đòi nút Đăng nhập kiểu viền — kho POS chưa sửa).
- Màn Đăng nhập khi máy không dùng được Face ID: trùng từng điểm ảnh với trước. 375 / 390 / 430 không tràn.
## Ảnh hưởng
Chỉ màn Đăng nhập khi máy ĐÃ bật + biểu tượng chung (Tài khoản, bảng mời). Không đụng luồng đăng nhập, POS, cầu nối. Công tắc vẫn TẮT.
## CHƯA KIỂM
Máy thật.

HEAD ĐÃ KIỂM: ad8e93aa
