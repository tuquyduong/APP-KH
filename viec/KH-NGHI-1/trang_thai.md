# KH-NGHI-1 — trạng thái

## Đối chiếu bản chụp (bước 1, phiên làm tiếp 05.12.2026)
- Nhánh `viec/KH-NGHI-1`; cây sạch; `git fetch origin viec/KH-NGHI-1` → HEAD = FETCH_HEAD = `06a5743` (kho nông `true`, nhưng hai SHA bằng nhau nên không cần kéo).
- `git log --oneline -3` lúc mở phiên:
  - `06a5743 KH-NGHI-1: kế hoạch, bằng chứng đỏ, đột biến tay`
  - `769c086 KH-NGHI-1: bài thử thu_KHNGHI1.js`
  - `9e13a3c KH-NGHI-1: CSS .bao-nghi xuống hàng không tràn`
- Có commit `PHIEU: KH-NGHI-1` (`974e7bd`). Không thấy thông báo đổi model giữa phiên.
- Stop hook của môi trường chỉ đòi push nhánh việc → đã `git push -u origin viec/KH-NGHI-1` (đúng dạng cho phép); không đòi đổi tác giả / amend / rebase.

## Nghiệm thu — mỗi mục một dòng + bằng chứng
- **A1** `baoNghi(gh)` hàm thuần, 200 ký tự, kiểu lạ → '': `src/gioHoatDong.js` (`BAO_NGHI_TOI_DA`, `baoNghi`); ca `thu_KHNGHI1.js` phần A1 (nguyên văn, trim, '', toàn khoảng trắng, thiếu, kiểu lạ, 200 giữ nguyên, 201, 500, emoji cắt theo ký tự, không đụng `thong_bao` / `ngay_nghi`). Đột biến VS-DOI-CHU-POS, VS-CAT-QUA-NGAN, VS-KIEU-LA-VAN-HIEN, VS-CAT-DOI-EMOJI, VS-TU-DUNG-CAU-TU-NGAY-NGHI đều đỏ.
- **A2** dòng dưới `chao.dau`, đọc kho có sẵn, không thêm lời gọi mạng, làm mới theo nhịp App: `TrangChu.jsx` (`DauChung`: `baoNghi(gh)` sau `ndDau('chao.dau')`); ca nguồn "A2 … SAU lời chào", "không thêm fetch / api", ca Chromium "đổi chữ giữa hai lượt hỏi".
- **A3** 360 / 390 / 430 không tràn, chữ to không tràn: ca Chromium "dòng dài 360/390/430" (đo `scrollWidth ≤ clientWidth` trên chính dòng), "chuỗi dính liền 150 ký tự 360px", "dòng phụ gấp đôi cỡ (24 px)" + ca nguồn đọc `giaoDien.css`; ảnh `so_anh/`. Đột biến BV-BO-LUAT-CSS-XUONG-HANG đỏ; thử tay bỏ luật → 3 ca đỏ. **Màn ≥ 1024 px: nhánh KH-UI-4 CHƯA gộp** (không có `man_rong.css` / `@media` ≥ 1024 trong nhánh này; `TIEN_DO_APPKH.json:377-390`: KH-UI-4 đang MỞ, luật màn rộng ở `man_rong.css`, "gộp SAU lô CN 06.12") → không có Trang chủ bản rộng để kiểm, không sửa CSS màn rộng (đúng phiếu).
- **A4** chưa đăng nhập vẫn hiện, không gửi Authorization cho `gio-hoat-dong`: ca Chromium "A4 chưa đăng nhập vẫn hiện" + ca Authorization rỗng.
- **A5** /admin: `src/noiDung/nd/trangChu.js` — `khoa('home.baoNghi', …, 'pos', 'POS › Cài đặt › Giờ mở cửa')` + `hien('home.baoNghi', 'Báo trước kỳ nghỉ lễ')` (khoá mới: `home.baoNghi`, `hien.home.baoNghi`, mặc định BẬT); phần tử có `data-nd="home.baoNghi"` + `data-nd-khoa="pos"` (ca Chromium); ca công tắc tắt → ẩn; `kiemDanhMuc` xanh. **Mục mới tới được ở /admin: Đi tới màn → Chữ của màn này / Tìm chữ** — nhóm "Trang chủ" đã gắn ở `manNhom.js` nên không thêm nhóm; `thu_KHADMIN2` xanh (30/30, chạy trong `npm test`).
- **A6** `src/kiemKhop/canTuPos.js` dòng `gio_hoat_dong` thêm `bao_nghi` (`co: true`); ca A6 trong bài mới + `thu_KHKHOP1` xanh trong `npm test`.
- **K1** `cong_cu/thu_KHNGHI1.js`: đỏ trên gốc 3/19 (không Chromium) và 9/31 (có Chromium), `SỐ CA 22`; trên code đã vá 22/0 và 41/0 (`bang_chung_do.txt`).
- **K2** `dot_bien_tay.js`: 9 đột biến (hiện khi '' · đổi chữ POS · hiện ở Giỏ hàng · dựng câu từ `ngay_nghi` · bỏ công tắc · cắt quá ngắn · kiểu lạ vẫn hiện · bỏ luật CSS · cắt đôi emoji), 9/9 đỏ, đối chứng xanh 41/0.
- **K3** `npm test -- --day-du` ở `1cd1ab5`: **85 đạt · 0 hỏng** (có dựng app, `dist/` không commit); sau đó chỉ đổi bài thử `thu_KHNGHI1.js` + hồ sơ, chạy lại `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js` ở `fa25d84`: 82 đạt · 0 hỏng (K9 / K10 xanh). Cổng `tinh` / `chay`: xem cuối file. Ảnh 360 / 390 / 430 có và không có `bao_nghi`: `so_anh/` (6 tệp), `doi_chieu_demo.md`.
- **K4** thử tay: chủ quán làm (1 thao tác) — xem CHƯA KIỂM.

Đếm: 11/11 mục có bằng chứng (K4 là việc của chủ quán, máy không thử được).

## Bảng "chỗ vá → đột biến" (cổng A17 / A18)
| Chỗ vá | Đột biến |
|---|---|
| `TrangChu.jsx`: chỉ vẽ khi `nghi` khác '' | VS-HIEN-KHI-RONG |
| `gioHoatDong.js`: `.trim()` đúng chữ POS | VS-DOI-CHU-POS |
| `ThanhToan.jsx` không dùng `baoNghi` | VS-HIEN-O-GIO-HANG |
| App không dựng câu từ `ngay_nghi` | VS-TU-DUNG-CAU-TU-NGAY-NGHI |
| `ndHien('hien.home.baoNghi')` | BV-CONG-TAC-AN-HIEN |
| `BAO_NGHI_TOI_DA = 200` | VS-CAT-QUA-NGAN |
| chỉ nhận kiểu chuỗi | VS-KIEU-LA-VAN-HIEN |
| luật `.topbar .bao-nghi{overflow-wrap}` | BV-BO-LUAT-CSS-XUONG-HANG |
| cắt theo ký tự (`Array.from`) | VS-CAT-DOI-EMOJI |

## Câu hỏi
(không có)

## Phát hiện (ngoài Phạm vi, không sửa)
- `TrangChu.jsx:53` dải `thong_bao` ("quán đang nghỉ") không có luật xuống hàng như `.bao-nghi` — thông báo dài vẫn có thể phải xuống hàng nhờ `.sub`, chưa đo; không đụng.
- `baoNghi` cắt theo code point, không theo grapheme: emoji ghép ZWJ, cờ, dấu tổ hợp NFD vẫn có thể bị cắt giữa chừng ở ký tự thứ 200 (hiếm: câu POS ~60 ký tự, thường NFC). Muốn triệt để thì `Intl.Segmenter` — không cần cho phiếu này.
- Chỗ sửa ở /admin của dòng `home.baoNghi` chỉ có trong DOM khi POS đang trả `bao_nghi` khác rỗng (cùng khuôn `home.quan`); khoá vẫn tới được qua "Chữ của màn này" / "Tìm chữ".

## Soát độc lập (`/ra-soat`, agent general-purpose)
### Vòng 1 — KHÔNG ĐẠT (rút gọn từng mục nhưng giữ đủ lỗi, nghi ngờ, bài học)
- LỖI 1 `thu_KHNGHI1.js:166` ca "chuỗi dính liền" chỉ đo `doc` / `phai`, không đo `sw ≤ cw` → xoá luật CSS vẫn xanh 39/0 (K3). **Đã sửa**: đo trên chính dòng.
- LỖI 2 `thu_KHNGHI1.js:168-171` ca "chữ to 200%" đặt cỡ gốc nhưng demo dùng px → vô tác dụng (K3). **Đã sửa**: `addStyleTag` `.topbar .sub{font-size:24px!important}`.
- LỖI 3 `demo_1.css:12` luật mới nằm trong bản chép demo (trái dòng 1 tệp và `giaoDien.css:1`). **Đã sửa**: chuyển sang `giaoDien.css:30`; `demo_1.css` trở về giống gốc.
- LỖI 4 `gioHoatDong.js:20` `slice` theo UTF-16 có thể cắt đôi emoji. **Đã sửa**: `Array.from`, thêm ca A1 + đột biến VS-CAT-DOI-EMOJI.
- Nit đã sửa: nhãn `hien('home.baoNghi', 'Báo trước kỳ nghỉ lễ')` viết hoa; `bang_chung_do.txt` "9 ca baoNghi" → ghi đúng, viết lại bằng số chạy thật. Nit không làm: bài 174 dòng so ngân sách ~120 (1,45 lần < 1,5); doi_chieu_demo không có cặp ảnh demo ↔ app (phiếu K3 không đòi; chat App KH so lại lần cuối).
- Nghi ngờ ghi nhận: cổng GitHub không có trình duyệt chỉ thấy phần 1; /admin không có dữ liệu mẫu cho dòng khi POS trống (cùng khuôn `home.quan`); A3 ≥ 1024 px: KH-UI-4 chưa gộp.
- BÀI HỌC (agent): đột biến "xoá luật" cho mỗi luật CSS mới + đo tràn trên chính phần tử; ca "chữ to" phải dùng cách phóng có tác dụng với px; luật mới của App KH để ở `giaoDien.css`, không `demo_*.css`; cắt chuỗi theo code point.
### Vòng 2 — ĐẠT có điều kiện
- Chạy lại bài mới 40/0 và 21/0, 9/9 đột biến đỏ trên bản sao `git archive HEAD`; `git diff 974e7bd^ HEAD -- src/giaoDien/demo_1.css` rỗng; `src/main.jsx:2-6` nạp `giaoDien.css` SAU demo; `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js` 82/0 (K9a, K9, K9b, K10 xanh); mọi tệp đổi trong Phạm vi.
- LỖI 1 `doi_chieu_demo.md:12` còn ghi luật ở `demo_1.css` (K1). **Đã sửa** → `src/giaoDien/giaoDien.css`.
- LỖI 2 `thu_KHNGHI1.js:169-173` ca 24 px dùng `DAI.slice(0,190)` có khoảng trắng nên tự xuống hàng, xoá luật vẫn xanh. **Đã sửa**: ca dùng `'N'.repeat(80)` (dính liền); thử tay bỏ luật → ca đỏ (`sw 1447 > cw 288`).
- Nghi ngờ: phần 1 (cổng GitHub) không có ca đọc nguồn `giaoDien.css`. **Đã sửa**: thêm ca đọc nguồn ở phần 1 (22 ca), đột biến BV-BO-LUAT-CSS-XUONG-HANG nay đỏ cả khi `KHONG_TRINH_DUYET=1`.
- Nghi ngờ còn lại (grapheme, `thong_bao` không luật xuống hàng, hiển thị /admin khi POS trống): ghi ở `## Phát hiện`.
- NGHIỆM THU (agent): 9/11, thiếu `trang_thai.md` + `HEAD ĐÃ KIỂM` và hồ sơ `doi_chieu_demo.md:12` — cả hai đã bổ sung. CHƯA SOÁT ĐƯỢC (agent): `--day-du`, cổng `chay`, màn ≥ 1024 px, mở ảnh `so_anh`, dựng lại cây gốc cho "đỏ trên gốc" (phiên chính tự dựng lại, xem `bang_chung_do.txt`).
- Hai vòng sửa / tối đa 3.

## Báo cáo 7 mục
- **VIỆC**: KH-NGHI-1 — Trang chủ hiện MỘT dòng chữ nhỏ `bao_nghi` của POS dưới lời chào.
- **ĐÃ SỬA**: `src/gioHoatDong.js` (+`baoNghi`, `BAO_NGHI_TOI_DA`, ~9 dòng), `src/pages/TrangChu.jsx` (+3), `src/noiDung/nd/trangChu.js` (+2: khoá `home.baoNghi`, công tắc `hien.home.baoNghi`), `src/giaoDien/giaoDien.css` (+1 luật `overflow-wrap`), `src/kiemKhop/canTuPos.js` (+trường `bao_nghi`); bài `cong_cu/thu_KHNGHI1.js` (~180 dòng, hơi trên ngân sách 120 nhưng < 1,5 lần); hồ sơ `viec/KH-NGHI-1/`.
- **BÀI THỬ**: `thu_KHNGHI1.js` 22 đạt (không Chromium, = `SỐ CA`) · 41 đạt (có Chromium), đỏ trên gốc 3/19 và 9/31; 9/9 đột biến đỏ; `npm test -- --day-du` 85/0.
- **ĐÃ RÀ K4**: `grep` `gio-hoat-dong|khoGioHoatDong|thong_bao|ngay_nghi|baoNghi` trong `src/`: chỗ đọc `App.jsx`, `UuDai.jsx`, `ThanhToan.jsx` / `datDon.js` (chặn đặt, không phải báo nghỉ), `TrangChu.jsx`; chỉ có MỘT Trang chủ (`DauChung`, dùng cả khi đã và chưa đăng nhập); `ThanhToan` / `GioHang` / `Menu` / `TrangMon` không import `baoNghi` (bài thử canh).
- **CHƯA KIỂM**: thử tay trên điện thoại thật (K4); màn ≥ 1024 px (KH-UI-4 chưa gộp); cặp ảnh demo ↔ app điểm ảnh (chỉ có ảnh có / không `bao_nghi`, chưa so điểm ảnh Trang chủ khi rỗng với bản trước); POS thật chưa trả `bao_nghi` trên máy chủ thật (POS giả); CHƯA nhờ agent phụ soát riêng kế hoạch (đã có hai vòng `/ra-soat` bản code); sau vòng 2 không chạy lại toàn bộ `npm test` có Chromium (chỉ `thu_KHNGHI1.js` + bộ kiểm tĩnh 82/0 vì chỉ đổi bài thử và hồ sơ).
- **GIT**: nhánh `viec/KH-NGHI-1`; không merge, không PR; push đúng `git push -u origin viec/KH-NGHI-1`.
- **BÀI HỌC**: xem dưới.

## Bài học
- **KHOÁ** (đã làm, trong Phạm vi): `thu_KHNGHI1.js` đo tràn trên CHÍNH dòng (`scrollWidth ≤ clientWidth`) với chuỗi dính liền ở 24 px; ca phần 1 đọc nguồn `giaoDien.css` để cổng GitHub (không trình duyệt) cũng giữ luật; đột biến BV-BO-LUAT-CSS-XUONG-HANG và VS-CAT-DOI-EMOJI.
- **NGUYÊN TẮC** (đề xuất, ngoài Phạm vi — `KHUON_LOI.md`, chat soát duyệt, mục K mới): "Luật CSS mới của một phiếu phải có (1) đột biến 'xoá luật' đỏ, (2) ca đo trên chính phần tử bằng dữ liệu GÂY lỗi (chuỗi dính liền), không đo `documentElement` khi khung cha `overflow:hidden`; ca 'chữ to' phải dùng cách phóng có tác dụng với CSS px." Đã gây: KH-NGHI-1 — hai ca thử xanh vô nghĩa (xoá luật vẫn 39 xanh) do agent soát bắt ở vòng 1 và vòng 2.
- **NGUYÊN TẮC** (đề xuất): "Luật CSS riêng của App KH đặt ở `giaoDien.css`, KHÔNG sửa `demo_*.css` (bản chép demo)"; có thể thành **KHOÁ** bộ kiểm: so băm `demo_*.css` với bản chép chuẩn (ngoài Phạm vi: `kiem_tra_truoc_khi_giao.js`). Khi chuyển luật sang chỗ khác phải rà mọi hồ sơ nhắc vị trí cũ (K1 — `doi_chieu_demo.md` còn ghi sai sau vòng 1).
- **NGUYÊN TẮC nhỏ** (đề xuất): cắt chuỗi hiển thị theo code point, không theo đơn vị UTF-16, khi chữ từ POS có thể chứa emoji.
- **BỎ**: `sleep` / chờ nền bị người gác chặn (`B-PHANTICH`, `B-CHUONGTRINH`) → dùng `tail --pid` — chỉ cách làm việc, một lần. Chạy `dot_bien_tay.js` sau khi sửa phải commit trước (người gác `B-BIMAT-CHU` đọc file có `process.env`) — đã có sẵn trong lời dặn của skill.
- **Dọn**: không có lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` đủ điều kiện đề xuất xoá ở việc này.

✓ CỔNG CHẠY ĐẠT (`KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 974e7bd^ HEAD viec/KH-NGHI-1` ở 05d092b, cây sạch; `npm test -- --day-du` 85/0 ở 1cd1ab5, bộ kiểm tĩnh 82/0 ở fa25d84).
HEAD ĐÃ KIỂM: 05d092b
