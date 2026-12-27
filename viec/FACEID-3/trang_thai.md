# FACEID-3 — trạng thái · 27.12.2026
Chủ quán 03:39: App iPhone gạt là quét mặt ngay (kiểu app ngân hàng) + "Tương tự như vậy, làm chuẩn cho android". Phần này là App web (Android) + chỗ nối với khung iPhone mới.
## Đã làm
- Android (App và Chrome): bật bằng khoá chỉ trong máy, đăng nhập nêu đúng khoá máy đang nhớ → điện thoại hỏi thẳng vân tay / khuôn mặt.
- App iPhone: đăng nhập nêu đúng khoá; khung báo không còn khoá → quên dấu máy, ẩn nút.
- Máy hai khách dùng chung: chỉ hiện nút khi màn đang hiện đúng số của khách đã bật (trước đây có, ca 4c của `thu_dau_cuoi.js` kho POS còn khoá hành vi cũ → chat POS sửa khi đụng tới).
- Đã có khoá (`DA_CO`) → xác nhận bằng khoá POS nêu của chính khách đó.
## Kiểm
- thu_KHFACEID1 71 · 0 (gốc 58 · 4). Đột biến 14/14 BẮT, đối chứng xanh. `--day-du` 199 · 0.
- Đầu-cuối POS cục bộ + Chromium có máy xác thực ảo: 40 · 0 (bình thường) và 40 · 0 (mọi máy là Android, máy KHÔNG lưu được khoá kiểu Google) — bản `thu_dau_cuoi.js` sửa tạm ca 2i, 4c.
- Soát độc lập vòng 1: KHÔNG ĐẠT (1 nặng: máy dùng chung vào nhầm tài khoản; 2 vừa; 3 nhẹ) → sửa. Vòng 2: phần sót "Không phải bạn?" (nặng) + 1 nhẹ → đã sửa đúng theo cách người soát nêu, kèm ca K6, E7 và đột biến.
## Ảnh hưởng
ĐỔI: `src/passkey.js`, điều kiện hiện nút ở `DangNhap.jsx`. GIỮ: POS, hợp đồng `/api/kh`, đăng nhập mật khẩu / mã Zalo, hộp của Safari và máy tính, công tắc `hien.faceid`, chữ cho khách.
Android đã bật từ trước bằng khoá Google: vẫn dùng được (nêu đúng mã khoá).
## Phát hiện
- Chính sách Điều 9 liệt kê quyền App xin (thông báo, vị trí, micro): App iPhone mới có thêm câu xin quyền Face ID → chat App KH thêm chữ ở bản Chính sách kế tiếp (chủ quán duyệt chữ).
- Android bật "trang cho máy tính" thì trình duyệt không khai là Android → nút Face ID báo như chưa xác nhận; đăng nhập mật khẩu bình thường.
- Gộp App web TRƯỚC, rồi mới dựng khung iPhone với đúng gói web này.
## CHƯA KIỂM
Điện thoại Android thật. Trình quản lý mật khẩu bên thứ ba trên Android 14+ có thể vẫn hiện hộp riêng của họ.

HEAD ĐÃ KIỂM: 2a0ac57f
