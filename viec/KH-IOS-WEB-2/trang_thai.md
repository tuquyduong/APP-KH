# KH-IOS-WEB-2 — trạng thái

## Đối chiếu bản chụp (05.12.2026, phiên làm tiếp — /lam-viec KH-IOS-WEB-2 tiep)
- Nhánh: `viec/KH-IOS-WEB-2` · `git rev-parse --short HEAD FETCH_HEAD` → `aa1cd74` · `aa1cd74` (bằng nhau, không kéo gì)
- `git log --oneline -3`:
  - `aa1cd74 PHIEU: KH-IOS-WEB-2 - chu quan duyet cau hoi Q1 03.12: them ## Bai thu cu sua (thu_KHMK1, thu_KHUI3b, thu_KHND3c chi doi phan trinh duyet)`
  - `6518ee0 PHIEU: KH-IOS-WEB-2 - chu quan 03.12 07:33: trang Chinh sach kieu van ban phap ly, chu cua App ...`
  - `9a03096 PHIEU: KH-IOS-WEB-2 - chu quan 02.12 19:09: them A5 thong tin quan o man Ho tro ...`
- Phiếu đã đổi sau bản kế hoạch 02.12 (thêm A5 Hỗ trợ, A3 kiểu pháp lý, `## Bài thử cũ sửa`) → cập nhật `ke_hoach.md`. Chưa có dòng code nào của việc (chỉ `ke_hoach.md`, `trang_thai.md`).

## Đối chiếu bản chụp (02.12.2026, bước 1 của /lam-viec)
- Nhánh: `viec/KH-IOS-WEB-2` · `git rev-parse --short HEAD FETCH_HEAD` → `f049ec8` · `f049ec8` (bằng nhau, không kéo gì)
- `git log --oneline -3`:
  - `f049ec8 PHIEU: KH-IOS-WEB-2`
  - `180d54a TIEN-DO: KH-GD-1 xong (PR #54 gop); mo KH-IOS-WEB-2 (Sonnet: xoa tai khoan + trang Chinh sach rieng tu + o dong y khi dang ky) + KH-NAP-2 (Sonnet: nut Nap tien trong Menu); DA_HEN_POS them 3 cua XOA-TK-1 / DONG-Y-1 (+ thu_KHDOI1 ca K8 ghim danh sach); quyet dinh 02.12`
  - `3dcb05a Merge pull request #54 from tuquyduong/viec/KH-GD-1`
- Có commit `PHIEU: KH-IOS-WEB-2` (mốc `f049ec8`).

## Nền (trước khi sửa)
- `KHONG_TRINH_DUYET=1 npm test` trên code gốc: **76 đạt · 1 hỏng** — hỏng sẵn: `thu_KHND3e.js` (2 ca B1 "datDon.js so với bản gốc") — cần lịch sử git đủ; kho ở máy này nông (`git rev-parse --is-shallow-repository`). Không thuộc việc này.

## Câu hỏi
(chưa có)

## Phát hiện
- Phiếu viết `?raw`; bài thử cũ dựng App bằng esbuild không hiểu `?raw` → dùng `import.meta.glob(… query '?raw' …)` có `try/catch` (xem `ke_hoach.md`).
- `src/main.jsx` ngoài Phạm vi → `chinh_sach.css` nhập từ `ChinhSach.jsx` / `XoaTaiKhoan.jsx` / `ManDongY.jsx` (khuôn có sẵn: `BangNoi.jsx`, `TheQR.jsx`).
