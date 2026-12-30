# KH-THU-VIEN-1 — nâng thư viện dựng App lên bản vá, tự hỏi lỗ hổng mới
<!-- Chat App KH, 30.12.2026. Theo thư POS THONG_BAO_POS_GUI_CACCHAT_30122026_THUVIEN.md (chủ quán yêu cầu rà ở mọi nơi). -->
## Hành vi
- `vite` 7.3.7 → bản vá cùng 7.3.x (lỗ hổng máy chủ chạy thử, GHSA-p4f5-76q4-ffq7), `semver` 6.3.1 → bản vá (GHSA-rfgr-cjwv-66j6). Chỉ dùng lúc dựng, khách không bị ảnh hưởng. Không đổi bản lớn, không thêm thư viện.
- Bài mới `thu_THUVIEN1.js`: khoá không lùi về bản có lỗ hổng; khi chạy `--day-du` thì hỏi npm. Chặn khi thư viện CHẠY THẬT (khách tải về) có lỗ hổng cao / nghiêm trọng đã có bản vá không phải bản lớn; thư viện lúc dựng, mất mạng, hoặc chưa có bản vá thì chỉ nhắc (cùng luật với kho POS).
- `thu_KHCT1.js`: ca K5, B2 (phần trình duyệt) còn tìm ô "Nhập mã trên hoá đơn" ở Ưu đãi; ô đó đã chuyển sang Tài khoản, mặc định ẩn ở Ưu đãi (`QUYET_DINH_APPKH.md`, `hien.ud.nhapMa`). Đổi sang tìm Ví voucher + Lịch sử điểm.
## Phạm vi
package-lock.json
kiem_tra_truoc_khi_giao.js
cong_cu/thu_THUVIEN1.js
cong_cu/thu_KHCT1.js
viec/KH-THU-VIEN-1/*
## Bài thử cũ sửa
- cong_cu/thu_KHCT1.js — chỉ đổi phần chạy trong trình duyệt (GitHub bỏ qua); phần tĩnh không đổi số ca
## Cấm
`src/`, `package.json`, `.github/`, `tu_chay/`.
## Thư viện mới
không
## Nghiệm thu
- `npm audit`: 0 lỗ hổng.
- Bản dựng trước và sau: cùng số tệp, App chạy như cũ.
- `thu_KHCT1.js` với Chromium: 0 hỏng.
- `--day-du`, hai cổng xanh.
## Câu hỏi
(không)
