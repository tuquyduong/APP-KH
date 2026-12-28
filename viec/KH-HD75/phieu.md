# KH-HD75 — nối hợp đồng quầy v75: hoàn một phần vào tài khoản, tiền quán đền
<!-- Việc thường [Th]: chỉ hiện số quầy gửi, App không tính tiền. Thư THONG_BAO_POS_GUI_APPKH_27122026_HD75.md (trả lời thư App KH 25.12). Chủ quán giao 27.12 20:42. -->
## Mục tiêu
1. Chép hợp đồng `/api/kh` v75 (gồm cả v74 combo; màn combo là việc khác).
2. Chi tiết đơn, khối "Quán đã hoàn": thêm "Hoàn vào tài khoản của bạn" (`hoan_vao_tai_khoan_mot_phan`) và "Đền vào tài khoản của bạn" (`den_bu`). Lịch sử đơn: mỗi khoản một dòng. Số 0 thì ẩn.
3. "Bạn đã trả thực" giữ cách cũ: số quầy gửi, không hiện ở đơn huỷ. Hoàn vào tài khoản thì nhãn là "Đã hoàn tiền"; chỉ đền thì nhãn không đổi. Có tiền về tài khoản thì tải lại số dư một lần.
4. Năm mã lỗi `COMBO_*` khách thấy có ô chữ ở "Báo lỗi từ quầy".
## Phạm vi
src/hoaDon.js
src/pages/Don.jsx
src/noiDung/nd/donHang.js
src/noiDung/nd/loiQuay.js
src/kiemKhop/canTuPos.js
thiet_ke/HOP_DONG_API_KH.md
cong_cu/thu_KHHD75.js
cong_cu/thu_KHHOANNGOAI.js
cong_cu/thu_KHCHUMA1.js
viec/KH-HD75/*
viec/KH-HD75/so_anh/*
## Bài cũ đổi theo luật mới
- cong_cu/thu_KHHOANNGOAI.js — B1, B2: danh sách khoản lấy từ `khoanQuanTra` (gồm tiền mặt, chuyển khoản, vào tài khoản, đền)
- cong_cu/thu_KHCHUMA1.js — A1: mã mới `COMBO_CHI_VOUCHER_TIEN` vào danh sách không làm ô (chỉ có ở báo giá, App hiện lời quầy)
## Bài thử cũ sửa
(không)
## Nghiệm thu
- `thu_KHHD75` đỏ trên gốc, xanh sau vá: đủ bảy hàng của bảng "Ghi chú v75", hai màn, 320 → 1280. KHHD70, KHHOANNGOAI, KHCTDON, KHHUY1 xanh. `--day-du`, hai cổng xanh.
- Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin: `dh.hoanNgoai.tai_khoan`, `dh.hoanNgoai.den`, `dh.ct.hoan.tai_khoan`, `dh.ct.hoan.den`, `loiQuay.COMBO_*` (nhóm Đơn hàng, Báo lỗi từ quầy). Ẩn / hiện chung `hien.don.hoanNgoai`. Tới được: Đi tới màn → Chữ của màn này / Tìm chữ.
## Câu hỏi
(không)
## Phát hiện
- Đơn đang làm mở màn Theo dõi đơn, màn này chưa hiện khoản quán hoàn / đền (có từ KH-HOAN-NGOAI); thẻ ở Lịch sử đơn thì có. Đơn xong mở Chi tiết đơn, có đủ.
