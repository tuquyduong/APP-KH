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
- "Để sau" cũng xoá `ghiGuiDo(null)` (bản ghi đơn đang gửi chưa rõ, chống đặt trùng) — cùng hệ quả của `dangXuat()`; nêu cho chủ quán cùng mục trên.
- `veBuoc1` (Đổi số / Quay lại) giữ `ten`, `xungHo`, `diaChi` đã gõ (có từ trước việc này); chỉ ô đồng ý được đặt lại. Người sau "Đổi số" có thể thấy tên người trước điền sẵn — nhỏ, không đổi.
- `ManDongY` có `aria-modal` nhưng không bẫy tiêu điểm bàn phím (Tab vẫn vào nội dung phía sau) — nit trợ năng, việc sau.

## Đột biến chạy tay (`viec/KH-IOS-WEB-2/dot_bien_tay.js`, 36 cái, TẤT CẢ BỊ BẮT — `node viec/KH-IOS-WEB-2/dot_bien_tay.js --trinh-duyet`)
Việc chỉ đổi `src/` (không `server/`, không `client/src/`) → không `dot_bien.py` (như KH-VC-2). Nhóm DS đỏ cả khi `KHONG_TRINH_DUYET=1`; nhóm trình duyệt chạy bằng `CHI_CA` đúng ca liên quan.
| Chỗ vá | Đột biến (VS = vá sai · BV = bỏ vá) |
|---|---|
| Ô đồng ý lúc đăng ký (`DangNhap.jsx`, `luongDangNhap.js`) | VS-O-DONG-Y-DANH-SAN · VS-HOAN-TAT-KHONG-CAN-DONG-Y · BV-GUI-DONG-Y-LUON-KE-CA-KHI-KHONG · VS-GUI-DONG-Y-DANG-CHUOI · VS-GUI-DONG-Y-CA-O-BUOC-MA · VS-O-DONG-Y-KHONG-KHOA-NUT · VS-QUAY-LAI-GIU-O-DONG-Y · BV-QUAY-LAI-GIU-O-DONG-Y-TRINH-DUYET · BV-BANG-CHINH-SACH-ROI-MAN-DANG-KY |
| Khi nào hỏi khách cũ (`chinhSach.js`, `App.jsx`) | VS-HOI-KHI-VANG-KHOA · BV-NULL-KHONG-HOI · VS-BAN-HIEN-TAI-HOI-LAI · BV-MAN-DONG-Y-CHE-CA-TRANG-CHINH-SACH |
| Đồng ý / Để sau (`ManDongY.jsx`, `App.jsx`, `api.js`) | VS-DE-SAU-QUEN-SO-MAY · VS-DE-SAU-KHONG-DANG-XUAT · BV-BO-NUT-DE-SAU · BV-DONG-Y-KHONG-GHI-VAO-BAN-TOI · BV-DONG-Y-KHONG-BO-GET-CU · VS-GUI-DONG-Y-SAI-TEN-TRUONG · BV-DONG-Y-BAM-DUP-GUI-HAI-LAN · VS-HAI-NUT-DONG-Y-KHAC-CO · VS-CSS-CANH-GIUA-CAT-MAT-TIEU-DE |
| Xoá tài khoản (`XoaTaiKhoan.jsx`, `App.jsx`) | BV-XOA-XONG-GIU-SO-MAY · BV-XOA-XONG-KHONG-DANG-XUAT · VS-XOA-KHONG-GUI-XAC-NHAN-XOA · VS-XOA-VAN-CHO-KHI-BI-CHAN · BV-XOA-BAM-DUP-GUI-HAI-LAN · BV-BO-KIEM-DA-XOA · VS-NUT-XOA-KHONG-CAN-O-DANH-DAU · VS-404-CHI-TINH-JSON |
| Văn bản chính sách (`chinh_sach_v1.md`, `chinhSach.js`, `chinh_sach.css`) | VS-DOI-MOT-KY-TU-CHINH-SACH · VS-BO-CHU-NGHIENG · VS-CSS-KHONG-CAN-DEU · VS-CSS-NGAY-HIEU-LUC-CAN-TRAI |
| Hỗ trợ (`HoTro.jsx`) | VS-HOTRO-MAT-NHAN-DOC-MAN-HINH · VS-HOTRO-DIA-CHI-KHONG-THANH-LINK-BAN-DO |
Đột biến `VS-HOI-KHI-VANG-KHOA` ban đầu SÓT (bản đầu bỏ `hasOwnProperty`): hoá ra `hasOwnProperty` là mã chết (vắng khoá → `undefined` → vốn đã "không hỏi") → xoá khỏi `canHoiDongY`, đổi đột biến thành `v == null`.

## Soát độc lập (/ra-soat) — 2 vòng
**Vòng 1 — KHÔNG ĐẠT** (22/25): (1) `bang_chung_do.txt` dòng SỐ CA sai khuôn (`tu_chay/cong.js` đòi `SỐ CA cong_cu/thu_X.js: N`) → đã sửa; (2) thiếu đột biến "bỏ Để sau" và "bảng chính sách rời màn" (regex cũ lọt `location.assign`) → thêm 4 đột biến + siết regex; (3) `ManDongY` ghi đồng ý bằng `gopToi` mà không bỏ GET `/toi` đang bay → thêm `cuaToi.layMoi()`; (4) `.dy-man` / `.xtk-xong` canh giữa bằng `justify-content:center` cắt mất tiêu đề khi màn thấp / chữ to → spacer `::before/::after{margin:auto}` + ca trình duyệt 360×300. Nghi ngờ đã xử lý: 404 không phải JSON → vẫn "tạm đóng" (+ ca); `veBuoc1` đặt lại ô đồng ý (+ ca + 2 đột biến); ảnh đăng ký 768 (đã chụp); nit (alias `dong`, tham số `md` thừa, `BangNoi` lặp → `BangChinhSach`, selector CSS lặp, `#AB3F37` → `var(--tq-red)`). Ca "POS trả success thiếu `da_xoa`" + đột biến BV-BO-KIEM-DA-XOA (agent đề xuất) đã thêm.
**Vòng 2 — ĐẠT** (24/25 → E3 chỉ thiếu dòng `HEAD ĐÃ KIỂM` + kết quả cổng, ghi ở cuối file này; thêm `doi_chieu_demo.md` và thao tác thử tay agent nhắc). Không lỗi chạy sai do các sửa vòng 1. Nghi ngờ còn lại ghi ở `## CHƯA KIỂM` (race GET `/toi` chỉ canh bằng đọc nguồn) và `## Phát hiện`; vùng chạm "Xoá tài khoản" ≥ 44px đã sửa, ghi chú 404 cũ đã dọn.

## Báo cáo 7 mục
**VIỆC** — KH-IOS-WEB-2 (Sonnet): trang Chính sách riêng tư (`/chinh-sach-rieng-tu`, văn bản cố định `src/noiDung/coDinh/chinh_sach_v1.md` đúng sha256 `b4acdb0e…a600`, 13 641 byte) + lối vào ở Tài khoản / Hỗ trợ + thông tin quán ở Hỗ trợ (A5); Xoá tài khoản (`/taikhoan/xoa`, B); ô đồng ý lúc đăng ký + màn đồng ý của khách cũ (C); nối `api.js` / `canTuPos` / `App.jsx` / danh mục (D); bài thử + đột biến + ảnh (E). Không merge, không PR.
**ĐÃ SỬA** — mới: `src/chinhSach.js`, `src/pages/{ChinhSach,XoaTaiKhoan}.jsx`, `src/components/ManDongY.jsx`, `src/giaoDien/chinh_sach.css`, `src/noiDung/nd/chinhSach.js`, `src/noiDung/coDinh/chinh_sach_v1.md`; đổi: `App.jsx`, `api.js`, `dinhDang.js`, `duongDan.js`, `luongDangNhap.js`, `kiemKhop/canTuPos.js`, `noiDung/lienHe.js`, `noiDung/nd/{index,khungChung,taiKhoan}.js`, `pages/{DangNhap,HoTro,TaiKhoan}.jsx`; bài thử: `cong_cu/thu_KHIOSWEB2.js` (mới), phần trình duyệt của `thu_KHMK1`, `thu_KHUI3b`, `thu_KHND3c` (Q1 đã duyệt). Tất cả trong `## Phạm vi`.
**BÀI THỬ** — `thu_KHIOSWEB2`: **47 ca không trình duyệt** (đúng số GitHub đếm) · **307 ca** có Chromium; ĐỎ trên gốc aa1cd74: 9 đạt · 38 hỏng (`bang_chung_do.txt`); 36 đột biến tay đều bị bắt (bảng trên). Bài cũ sửa: `thu_KHMK1` 208 · `thu_KHUI3b` 176 · `thu_KHND3c` 80 (có trình duyệt, 0 hỏng; không trình duyệt 21 / 59 / 43 như trên gốc). `--day-du`: 80 đạt · 1 hỏng (`thu_KHND3e`, hỏng sẵn vì kho nông) + `vite build`, `dist/index.html`, `K2d` xanh. Ảnh 360 · 390 · 430 · 768 ở `so_anh/`, đối chiếu ở `doi_chieu_demo.md`.
**ĐÃ RÀ K4** — `xacMinh` chỉ 2 chỗ gọi (`DangNhap.jsx` truyền cờ đồng ý; `MatKhauPin.jsx` đặt lại mật khẩu của khách cũ, không tạo tài khoản → không cần); `xinMa` 3 chỗ (không cần đồng ý); `zalo.me` / `tel:` / bản đồ chỉ ở `HoTro.jsx` (+ `tel:` đơn hàng, tài xế — việc khác); lớp che toàn trang chỉ `ManDongY` + `DaXoaTaiKhoan`; chữ cứng K10 = 0 ở mọi tệp mới / đổi; màu K9 chỉ biến có trong demo.
**CHƯA KIỂM** — (1) POS thật: ba cửa `GET /toi/truoc-khi-xoa`, `POST /toi/xoa-tai-khoan`, `POST /toi/dong-y` và trường `khach.dong_y_phien_ban` chưa có ở POS (XOA-TK-1, DONG-Y-1) — chỉ chạy với POS giả theo hợp đồng ĐÃ HẸN; thử lại khi POS gộp. (2) Điện thoại thật / trình duyệt Zalo / Safari iPhone: chỉ Chromium 360 · 390 · 430 · 768 (Playwright). (3) Race GET `/toi` bay trước `POST /toi/dong-y`: sửa bằng `cuaToi.layMoi()` (cùng khuôn `DoiQua.jsx`, `PinBatBuoc.jsx`), canh bằng đọc nguồn (ca C5 regex + đột biến BV-DONG-Y-KHONG-BO-GET-CU), CHƯA có ca trình duyệt giả GET trễ. (4) Máy ở kho nông: `thu_KHND3e` đỏ sẵn, cổng A13 có thể đỏ vì nó (xem dưới).
**GIT** — nhánh `viec/KH-IOS-WEB-2`, đã `git push -u origin viec/KH-IOS-WEB-2` (không merge, không PR); commit mỗi bước, `git add` từng file.
**BÀI HỌC** — xem `## Bài học` bên dưới.

## Nghiệm thu — từng mục một dòng bằng chứng (`thu_KHIOSWEB2` trừ khi ghi khác)
- **A1** văn bản cố định, đúng byte, không vào /admin: ca A1 ×4 (sha256 ghim `b4acdb0e…`, giống `viec/…/chinh_sach_v1.md`, 12 Điều + ngày hiệu lực, không vào danh mục).
- **A2** hiển thị đúng kiểu: ca A2 ×8 (`khoiChinhSach`: 1 h1 · 1 phu · 2 mo · 1 hieuLuc · 12 h2 · 24 li; nghiêng / đậm lồng nhau; không mất ký tự; Vite thật dựng ra chữ) + ca trình duyệt `trang-chinh-sach-360/390/430/768` (căn đều, thụt đầu dòng, hieuLuc căn phải, không tràn).
- **A3** `/chinh-sach-rieng-tu` mở không cần đăng nhập, mở thẳng, nút lùi: ca A3 ×2 + `trang-chinh-sach-*`.
- **A4** lối vào Tài khoản + Hỗ trợ: ca A4 ×3 + `lien-ket-tai-khoan`, `ho-tro-mac-dinh-*`.
- **A5** thông tin quán ở Hỗ trợ: ca A5 ×7 + `ho-tro-mac-dinh-*`, `ho-tro-du-hang`, `ho-tro-zalo-so`, `tai-khoan-co-ho-tro`; `thu_KHND3c` E1 (cập nhật).
- **B1** lối vào + màn + 404 tạm đóng: `lien-ket-tai-khoan`, `xoa-tk-404-tam-dong`, `xoa-tk-404-trang-may-chu`, `xoa-tk-che-do-khach`.
- **B2** khối "Khi xoá, bạn sẽ mất": `xoa-tk-co-mat-khau-360/390/768`, `xoa-tk-khong-mat-khau`.
- **B3** `chan` (còn đơn / ví gia đình): `xoa-tk-chan-CON_DON_DANG_LAM`, `xoa-tk-chan-TK_GIA_DINH`.
- **B4** ô xác nhận + mật khẩu / mã + nút mờ: `xoa-tk-co-mat-khau-390`, `xoa-tk-khong-mat-khau`.
- **B5** lỗi POS nguyên lời, bấm đúp một lệnh: `xoa-tk-co-mat-khau-390`, `xoa-tk-ma-sai`, `xoa-tk-bam-dup`, `xoa-tk-pos-thieu-da-xoa`; ca B5 `loiTheoCode` ×4 mã.
- **B6** xoá xong đăng xuất + quên số máy + màn "Đã xoá": `xoa-tk-co-mat-khau-390` (kh_token / kh_sdt_may / kh_chu null, không gọi cửa có token sau đó), ca B6 đọc nguồn.
- **C1** ô đồng ý không đánh sẵn, chặn Hoàn tất: `dang-ky-360/390/430/768`, `dang-ky-khong-dong-y-khong-gui`, `dang-ky-doi-so-dat-lai-o`; ca C1 ×5.
- **C2** `dong_y_chinh_sach: 1` số, chỉ ở bước thông tin: `dang-ky-390`, ca C2 `truongThem`.
- **C3** khi nào hỏi khách cũ: ca C3 `canHoiDongY` + `khach-cu-chua-dong-y-*`, `khach-cu-vang-khoa`, `khach-da-dong-y-1/2`, `khach-cu-xem-chinh-sach`.
- **C4** màn đồng ý đúng chữ / cỡ / hai nút cùng cỡ: `khach-cu-chua-dong-y-360/390/430/768`, `man-dong-y-man-thap-chu-to`.
- **C5** Đồng ý / Để sau / lỗi / bấm đúp: `khach-cu-chua-dong-y-390`, `khach-cu-dong-y-loi`, `khach-cu-bam-dup`, `khach-cu-de-sau`.
- **C6** danh mục sửa được ở /admin: ca C6 ×4 (`kiemDanhMuc` sạch, 28 khoá phiếu yêu cầu có, mọi khoá dùng có trong danh mục, chữ cứng = 0).
- **D1** `api.js` ba cửa, 2 chỗ `fetch`: ca D1 ×2 · **D2** `canTuPos` 3 cửa + trường `co:false`: ca D2 · **D3** nối `App.jsx` / `duongDan.js`: ca A3, A4, B6, C5 đọc nguồn + các ca trình duyệt · **D4** CSS tiền tố `csrt-` / `xtk-` / `dy-`, kiểu pháp lý: ca D4 ×2.
- **E1** bài thử đỏ trên gốc + `SỐ CA`: `bang_chung_do.txt` (9 đạt · 38 hỏng; SỐ CA 47 / 21 / 59 / 43) · **E2** ≥ 8 đột biến tay (có 36): bảng trên · **E3** `npm test`, `--day-du`, `tinh`, `chay`, ảnh 360 + 768 (+ 390, 430), `HEAD ĐÃ KIỂM`: các dòng cuối file · **E4** chỉ sửa phần trình duyệt `thu_KHMK1`, `thu_KHUI3b`, `thu_KHND3c`: commit `4afa841`, `0af14a9`.
- **Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin** (CLAUDE.md §11). Khoá đã thêm: `csrt.tieuDe`, `csrt.dongHoTro`, `tk.chinhSach`, `tk.chinhSach.phu`; `xtk.lien`, `hien.xoaTK` (công tắc), `xtk.tieuDe`, `xtk.tamDong`, `xtk.hoTro`, `xtk.mat.{tieuDe,vi,quaChao,diem,voucher,the,theHan,goi,khongCo,cuoi}`, `xtk.chan.{CON_DON_DANG_LAM,TK_GIA_DINH,khac}`, `xtk.hieu`, `xtk.mk`, `xtk.guiMa`, `xtk.nut`, `xtk.xong.{tieuDe,p,nut}`, `xtk.loi` (khoá 🔒 POS); `dy.dk.{truoc,lienKet,can}`, `dy.{tieuDe,p,doc,dongY,deSau,deSau.phu}`, `dy.loi` (🔒 POS); `ht.diaChi.t`, `ht.diaChi`; `loi.{XAC_NHAN_SAI,CON_DON_DANG_LAM,TK_GIA_DINH,CHUA_DONG_Y}`; `tieuDe.{chinhsach,xoatk}`. Nội dung chính sách là ngoại lệ §11 (cố định trong mã, chủ quán 02.12).

## Thử tay trên điện thoại (1–3 thao tác cho chủ quán)
1. Mở `tuquyduong.com/chinh-sach-rieng-tu` (không cần đăng nhập): đọc thử, văn bản căn đều, "Ngày có hiệu lực" ở cuối bên phải; bấm Hỗ trợ trong Tài khoản → thấy địa chỉ quán + dòng "Chính sách riêng tư".
2. Đăng ký số mới tới bước "Thông tin của bạn": ô "Tôi đã đọc và đồng ý với Chính sách riêng tư" chưa đánh thì nút Hoàn tất mờ; bấm chữ đậm mở chính sách, đóng lại không mất chữ đã gõ.
3. Tài khoản › "Xoá tài khoản" (chữ nhỏ dưới Đăng xuất): khi POS chưa gộp XOA-TK-1 phải thấy "Chức năng xoá tài khoản trên App đang tạm đóng…". Màn đồng ý của khách cũ chỉ hiện khi POS gộp DONG-Y-1 và trả `dong_y_phien_ban: null`.

## Bài học
- **KHOÁ (đã làm, trong Phạm vi):** (1) `thu_KHIOSWEB2` ca A2 "Vite THẬT dựng ra bản có đủ chữ chính sách" — tệp chữ nạp bằng `import.meta.glob` (bài thử dựng bằng esbuild không có glob) nên chỉ bản dựng Vite thật chứng minh chữ vào được app; (2) ca CSS `.csrt-hieuLuc` — soát tay không thấy CSS viết `.csrt-hl` mà thành phần vẽ `csrt-hieuLuc`, chỉ ca trình duyệt đọc kiểu thật bắt được → khuôn "tên lớp CSS ↔ tên lớp ở JSX phải do bài thử trình duyệt đọc computed style"; (3) ca màn thấp 360×300 cho mọi lớp che toàn trang; (4) ca "POS trả success thiếu `da_xoa`" cho mọi nút huỷ không hoàn tác.
- **NGUYÊN TẮC (đề xuất, ngoài Phạm vi — `KHUON_LOI.md` K9 trở đi):** K-mới "Mã kiểm lọt marker" — đột biến sót `VS-HOI-KHI-VANG-KHOA` lộ ra `hasOwnProperty` là mã chết; chạy đột biến tay trước khi tin điều kiện phòng thủ; và một sửa cuộc đua (GET bay trước lệnh ghi) chỉ canh bằng regex trên mã nguồn thì đột biến "đỏ" không chứng minh hành vi → cần POS giả có độ trễ thật. Đề xuất chat soát duyệt.
- **BỎ (một lần):** `{ ... , // ghi chú dangTai: false })` — ghi chú `//` giữa dòng nuốt phần còn lại của dòng (vỡ bản dựng, bắt ngay bởi ca Vite); lệnh bị người gác chặn vài lần (`npx`, lệnh ghép, biến môi trường nối nhiều lệnh, mã `TOKEN` trong bài thử khi chưa commit) — đều xử lý theo hướng dẫn của người gác, không lách.
- **Dọn:** không có lời dặn trong `KHUON_LOI.md` / `CLAUDE.md` nào đã có phép kiểm làm thay trong việc này.

## Kết quả cổng (05.12.2026, đứng ở HEAD `d8a66c3`, cây sạch)
- `node tu_chay/cong.js tinh . f049ec8^ HEAD viec/KH-IOS-WEB-2`: chỉ còn `✗ [A19]` (chưa có dòng `HEAD ĐÃ KIỂM`, ghi ngay dưới) — mọi cổng tĩnh khác xanh.
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . f049ec8^ HEAD viec/KH-IOS-WEB-2` (cách GitHub chạy: không trình duyệt) → **`✓ CỔNG CHẠY ĐẠT`**. Lần chạy ở kho nông đỏ A13 vì `thu_KHND3e` (ca B1 `datDon.js` so với bản gốc cần lịch sử đủ); sau `git fetch --unshallow origin viec/KH-IOS-WEB-2` bài đó xanh (24 đạt · 0 hỏng) và cổng ĐẠT. Chạy cổng KHÔNG đặt `KHONG_TRINH_DUYET=1` ở máy có Playwright thì đỏ A16 / A11 (đếm cả ca trình duyệt, CLAUDE.md §9) — không phải lỗi mã.
- Ở máy có Chromium: `thu_KHIOSWEB2` 307 · `thu_KHMK1` 208 · `thu_KHUI3b` 176 · `thu_KHND3c` 80, mọi bài 0 hỏng; `--day-du` 80 đạt (chỉ `thu_KHND3e` đỏ khi kho nông).

HEAD ĐÃ KIỂM: d8a66c3 (bản máy)

## Sửa của chat App KH 05.12 (chủ quán chốt 22:05: "Để sau" giữ dữ liệu trên máy)
- `src/App.jsx` `deSauDongY`: `dangXuat()` → `xoaToken(); donPhien();` — thoát phiên NHƯ HẾT PHIÊN (401): giữ Kế hoạch, trắc nghiệm, giỏ trên máy + số máy nhớ; vẫn về Menu như khách.
- `thu_KHIOSWEB2.js`: C5 tĩnh đổi mẫu (số ca không đổi: 47 khi `KHONG_TRINH_DUYET=1`); thêm 1 ca trình duyệt "Để sau GIỮ dữ liệu trên máy". Có Chromium: 308 đạt · 0 hỏng.
- Bằng chứng đỏ: đặt lại `dangXuat()` → 2 ca đỏ (C5 tĩnh + C5 giữ dữ liệu). Đột biến mới `VS-DE-SAU-XOA-DU-LIEU-MAY` trong `dot_bien_tay.js`.
HEAD ĐÃ KIỂM: 430c28ac
