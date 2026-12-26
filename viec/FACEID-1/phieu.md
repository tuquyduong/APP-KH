# KH-FACEID-1 — Đăng nhập bằng Face ID / vân tay (App web + App Android + cầu nối App iPhone)
<!-- Chat Face ID soạn 25.12.2026. Chủ quán duyệt 25.12 17:20 (nguyên văn): "Duyệt kế hoạch Face ID, duyệt demo POS, có màn 7, đồng ý thư viện". Kế hoạch: Project `claude/KE_HOACH_FACEID_25122026.md`. Opus. -->
## Mục tiêu
1. Mật khẩu & mã PIN: mục "Đăng nhập nhanh" trên cùng, công tắc "Đăng nhập bằng Face ID / vân tay". 2. Đăng nhập: máy đã bật có nút lớn ở trên, "hoặc dùng mật khẩu", nút Đăng nhập thành nút viền.
3. Sau đăng nhập bằng mật khẩu: mời bật MỘT lần / máy ("Để sau" → không hỏi lại). 4. Máy không dùng được → ẩn hết, như hôm nay. 5. App iPhone: gọi qua cầu nối mục 2d (hàm 18, 19), khung cũ không thấy gì.
6. Hai công tắc /admin `hien.faceid`, `hien.faceid.moi` — MẶC ĐỊNH TẮT khi gộp; chủ quán thử máy thật xong mới bật.
## Phạm vi
thiet_ke/HOP_DONG_API_KH.md
thiet_ke/HOP_DONG_CAU_NOI_IOS.md
src/passkey.js
src/iphone.js
src/api.js
src/App.jsx
src/pages/DangNhap.jsx
src/pages/MatKhauPin.jsx
src/components/FaceId.jsx
src/components/IcoFaceId.jsx
src/giaoDien/face_id.css
src/noiDung/nd/faceId.js
src/noiDung/nd/index.js
src/noiDung/nd/loiQuay.js
src/noiDung/manNhom.js
src/chinhSach.js
src/noiDung/coDinh/chinh_sach_v3.md
thiet_ke/QUYET_DINH_APPKH.md
cong_cu/thu_*.js
cong_cu/no_chu_cung.txt
viec/KH-THU-TONG-1/pos_gia.js
viec/FACEID-1/*
viec/FACEID-1/so_anh/*
## Bài cũ đổi theo luật mới
(không)
## Bài thử cũ sửa
(không)
## Nghiệm thu
- `node cong_cu/thu_KHFACEID1.js` xanh, đỏ trên main; đột biến tay `viec/FACEID-1/dot_bien_tay.js` bắt hết.
- Đầu-cuối với POS thật (cục bộ) + Chromium có máy xác thực ảo: kho POS `viec/FACEID-1/thu_dau_cuoi.js` xanh.
- Gạt là bật ngay, KHÔNG hỏi mật khẩu (chủ quán 25.12 21:18: "Không cần nhập mật khẩu lúc gạt").
- Chính sách riêng tư bản mới `chinh_sach_v3.md` nêu dữ liệu Face ID ở mọi chỗ liên quan; bản v2 giữ từng byte; số phiên bản 3 → khách đồng ý lại một lần (chủ quán 25.12 21:20: "1 có 2 có , sửa luôn tất cả các chỗ").
- Công tắc tắt / máy không dùng được → màn y như trước. Mọi chữ mới có khoá + `data-nd`, tới được ở /admin: Đi tới màn → Chữ của màn này / Tìm chữ (khoá `fd.*`, `hien.faceid*`, `loiQuay.PASSKEY_*`).
- `npm test` không thêm dòng đỏ so với main; `--day-du`; cổng.
## Việc song song
- Số cầu nối giữ 3 tới khi TestFlight khung v4 lên (hợp đồng cầu nối mục 1). Gộp SAU khi POS gộp FACEID-1; hợp đồng `/api/kh` chép lại theo số cuối của POS.
