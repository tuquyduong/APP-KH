# KH-CAI-1 — trạng thái

## Bản chụp lúc mở phiên (bước 1)
- Nhánh: `viec/KH-CAI-1` · HEAD `57bee30` · FETCH_HEAD `57bee30` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - `57bee30 PHIEU: KH-CAI-1`
  - `0393fdd TIEN-DO: mo lan A (chu quan 03.12 13:02, thu POS 03122026): KH-CAI-1 + KH-THU-2 + KH-CHU-MA-1 + KH-SUA-2 (Sonnet), KH-UI-4 (Opus); quyet dinh 03.12`
  - `c9bcaf1 TIEN-DO: mo KH-IOS-WEB-4 (Sonnet: chua vung tai tho phia tren trong App iPhone - bien CSS --an-tren, web khong doi; gop toi CN 06.12 cung WEB-1); quyet dinh 03.12`
- Có commit `PHIEU: KH-CAI-1` trong lịch sử: có (`57bee30`, đồng thời là mốc của cổng).

## Gắn manNhom khi gộp
`src/noiDung/manNhom.js` CHƯA có ở main (KH-ADMIN-2 chưa gộp). Khi gộp, chat gắn nhóm danh mục `Cài App` (khoá `cai.*`, `hien.cai.*` ở `src/noiDung/nd/caiApp.js`) vào HAI tuyến:
- `/` (Trang chủ) — dải mời: `hien.cai.dai`, `cai.dai.*`, và các bảng hướng dẫn (`cai.ios.*`, `cai.and.*`, `cai.nho.*`, `cai.as.*`, `cai.appStore`) mở từ dải;
- `/taikhoan` (Tài khoản) — dòng: `hien.cai.taiKhoan`, `cai.tk.*`, cùng các bảng hướng dẫn mở từ dòng.
Mục "Tìm chữ" của /admin tìm toàn danh mục nên tới được cả khi chưa gắn tuyến.

## Câu hỏi

## Phát hiện
