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
- Khoá `tk.xoaTK` (phiếu nói "chữ Xoá tài khoản ở Tài khoản") đổi tên thành `xtk.lien`: `thu_KHADMIN1` ca D7 đòi `tk.xoaTK` không tồn tại trong danh mục cố định của `quanTri.js` (ngoài Phạm vi); dùng khoá mới `xtk.lien` + công tắc `hien.xoaTK`. Đề xuất cho việc sau: nếu `quanTri.js` có danh sách khoá, thêm `xtk.*`, `dy.*`, `csrt.*`.
- `canTuPos.js`: mục `GET /toi` thêm trường `khach.dong_y_phien_ban` với `co:false` (DONG-Y-1 chưa gộp) — nếu để `co:true` thì `thu_KHMUA1c` ca A2 đỏ (trường POS chưa có).
- **"Để sau" = đăng xuất (đúng phiếu C5 / `QUYET_DINH_APPKH.md`) nhưng `dangXuat()` kéo theo `xoaTatCa()`: xoá Kế hoạch / nhắc việc (`kh_kehoach`), kết quả trắc nghiệm (`kh_tracnghiem`) và giỏ trên máy** (CLAUDE.md §8 "XOÁ khi khách bấm Đăng xuất"). Khách cũ tưởng chỉ "để sau" có thể mất dữ liệu sức khoẻ không lấy lại được. Không đổi (đúng quyết định đã chốt); chủ quán cân nhắc: giữ dữ liệu máy như khi hết phiên 401, hoặc thêm cảnh báo ở dòng nhỏ dưới nút (chữ `dy.deSau.phu` sửa được ở /admin).
- Màn "Khi xoá, bạn sẽ mất" ghi "Số dư ví" rồi "Quà chào mừng": `HOP_DONG_API_KH.md` ~441–442 nói `so_du_vi` ĐÃ GỒM quà chào mừng → khách có thể hiểu mất cả hai cộng lại. Đúng chữ phiếu B2; chủ quán cân nhắc ghi "(đã gồm trong số dư ví)" (sửa được ở /admin: `xtk.mat.quaChao`).
- Khoảng hở thứ tự gộp: App gộp TRƯỚC POS gộp DONG-Y-1 → khách đăng ký trong khoảng đó đánh ô đồng ý nhưng POS bỏ qua trường lạ (phiếu C2 đã biết); Điều 3 chính sách hứa lưu thời điểm đồng ý. Gộp POS trước khai trương 07.12.
- `quanTri.js` (ngoài Phạm vi): `NUT_KHOA_KHI_SUA` chưa có `xtk.nut` / `dy.dongY` / `dy.deSau`; hậu quả đã chặn ở `api.js` (423 `CHE_DO_SUA` cho POST xoá / đồng ý) và `ManDongY` ẩn khi `coVe()` — chỉ ghi nhận.
- `thu_KHND3e` đỏ sẵn trên máy này (kho nông, ca B1 `datDon.js` so với bản gốc) — không do việc này; cổng A13 ở kho nông cũng vì nó.
