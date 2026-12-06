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
**Q2 (bản 2, 06.12 — máy dừng ở đây, chờ một commit `PHIEU: KH-IOS-WEB-2 …`).** Phiếu bản 2 cho sửa `src/noiDung/manNhom.js` và "chỉnh nếu đỏ" `thu_KHADMIN2.js`, `thu_KHIOSWEB5.js`,
nhưng hai mục máy đọc (`## Phạm vi`, `## Bài thử cũ sửa`) chưa có chúng → cổng đỏ đúng 3 dòng (mọi phép khác ĐẠT; mốc = `origin/main` e8cf15a, như PR trên GitHub):
```
✗ [A6] file `src/noiDung/manNhom.js` không có trong Phạm vi của phiếu
✗ [A11] bài thử `cong_cu/thu_KHADMIN2.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
✗ [A11] bài thử `cong_cu/thu_KHIOSWEB5.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
```
Xin chủ quán (chat App KH soạn) thêm vào phiếu, KHÔNG đổi gì khác:
- mục `## Phạm vi`: dòng `- src/noiDung/manNhom.js` (bắt buộc: `thu_KHADMIN2` C1 đòi tuyến `chinhsach`, `xoatk` và nhóm `Chính sách riêng tư`, `Xoá tài khoản`, `Đồng ý chính sách` gắn ở đây — thiếu thì `npm test` đỏ);
- mục `## Bài thử cũ sửa` hai dòng:
  - `- cong_cu/thu_KHADMIN2.js — màn Hỗ trợ có hàng địa chỉ mặc định (A5) và nhóm Hỗ trợ thêm ht.diaChi.t / ht.diaChi / csrt.dongHoTro → 3 ca trình duyệt "Chữ của màn này" ở Hỗ trợ đổi theo (hết "7 mục", hết "không hàng nào"); chỉ phần trình duyệt đổi`
  - `- cong_cu/thu_KHIOSWEB5.js — danh sách quét tràn ngang thêm 2 tuyến mới chinhsach, xoatk (ca A1 "phủ MỌI trang"); chỉ phần trình duyệt đổi`
Không cần gì thêm: bản gốc hai bài này chạy trên code PR không trình duyệt đều xanh (`thu_KHADMIN2` 30 đạt, `thu_KHIOSWEB5` 31 đạt — đúng phép HOC-1 (d)). `thu_KHGT1` cũng đổi nhưng
ĐỎ trên main (đọc nguồn đòi chỗ gọi `truongThem(…, dongY)`) → hợp lệ A11, có `SỐ CA` — không cần miễn. Sau commit PHIEU: chat / máy chạy lại `cong.js chay . origin/main HEAD viec/KH-IOS-WEB-2`
(không cần sửa code). Lệnh soát cũ `<mốc>^` (= f049ec8^) KHÔNG dùng được sau `git merge origin/main`: merge-base thành 180d54a → diff gồm cả ~700 tệp main mang vào (A6 hàng loạt); mốc đúng là `origin/main`.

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

## Bản 2 (06.12.2026, Opus — /lam-viec KH-IOS-WEB-2 tiep)
### Đối chiếu bản chụp
- Nhánh `viec/KH-IOS-WEB-2` · `git rev-parse --short HEAD FETCH_HEAD` → `d228822` · `d228822` (bằng nhau, không kéo); kho KHÔNG nông.
- `git log --oneline -3`: `d228822 PHIEU: KH-IOS-WEB-2 ban 2` · `a4cba03 KH-IOS-WEB-2: HEAD DA KIEM 430c28ac` · `430c28a KH-IOS-WEB-2: "De sau" giu du lieu tren may nhu het phien (chu quan 05.12)`.
- `origin/main` lúc gộp = `e8cf15a` (phiếu ghi `51e135e`; main thêm 1 commit chỉ đổi `thiet_ke/QUYET_DINH_APPKH.md`) → gộp bản mới nhất.

### Đã làm
1. `git merge origin/main` → commit `2fb7150` (2 cha: d228822, e8cf15a). 8 tệp đụng, giải giữ cả hai phía đúng phiếu: `App.jsx` (khung iPhone + `moibanbe` / `caiapp` / `tai` của main + `moChinhSach` / `xoaXongTK` / `deSauDongY`, tuyến `chinhsach`, `xoatk`, import gộp);
   `api.js` (đánh giá Google + 3 cửa; chú thích DONG-Y-1 v39 / XOA-TK-1 còn hẹn); `canTuPos.js` (mục DOI-DIEM v31 + thẻ quà của main; bỏ mục `/kho-qua` cũ của nhánh; `dong_y`, `toi_dong_y` → `co: true`; 2 mục XOA-TK-1 `co: false`);
   `luongDangNhap.js` `truongThem(xungHo, diaChi, maGioiThieu, dongY)`; `DangNhap.jsx` (Tên · Xưng hô · Địa chỉ · Mã giới thiệu · ô đồng ý · nút); `TaiKhoan.jsx` (`DongCaiApp` + `PhienBanApp` + dòng Chính sách + "Xoá tài khoản", props gộp);
   `nd/index.js` (đủ nhóm main + `CHINH_SACH`); `thu_KHND3c.js` E1 (nhãn có cả "Mã giới thiệu" và ô đồng ý). `src/noiDung/mon.js` main xoá — nhánh không dùng.
2. Sau gộp chỉnh vì đỏ: `src/noiDung/manNhom.js` (tuyến `chinhsach`, `xoatk`; nhóm mới gắn ở `taikhoan`, `dangnhap`); `csrt.dongHoTro` chuyển sang nhóm `Hỗ trợ` (giữ nguyên danh sách nhóm của `hotro` mà `thu_KHADMIN2` A2 ghim);
   tên mục `ht.zalo` giữ chữ "số Zalo" (ca trình duyệt KH-ADMIN-2 đọc tên trên bảng sửa). `thu_KHGT1` (đọc nguồn + phần trình duyệt đánh ô đồng ý), `thu_KHADMIN2`, `thu_KHIOSWEB5` (phần trình duyệt — xem Q2).
3. Ca mới (`thu_KHIOSWEB2`): C2 bản 2 `truongThem` 4 đối số (mã + đồng ý cùng đi, đúng kiểu; thiếu cái nào bỏ hẳn trường đó) · C1 bản 2 thứ tự khối bước Thông tin · D2 DONG-Y-1 `co:true` (v39) ·
   ca trình duyệt `dang-ky-ma-gioi-thieu-va-dong-y` (có mã mà chưa đánh ô → nút khoá, ép bấm không gửi; đánh ô → thân xac-minh có `ma_gioi_thieu: "AB12"` VÀ `dong_y_chinh_sach: 1` số). Ca "Cấm AASA" đổi: tệp
   `.well-known/apple-app-site-association` nay là của KH-AASA-1 (main) → chỉ chặn tệp AASA ở gốc `public/` và đòi đi cùng `thu_KHAASA1`.
4. Đột biến tay: 42 (thêm `VS-DONG-Y-DE-MAT-MA-GIOI-THIEU`, `BV-DANG-KY-KHONG-TRUYEN-DONG-Y`, `VS-DONG-Y-1-VAN-LA-HEN`, `BV-DANG-KY-BO-MA-GIOI-THIEU-KHI-DONG-Y`, `VS-DANG-KY-GUI-KHI-CHUA-DONG-Y`; sửa chỗ vá `VS-GUI-DONG-Y-CA-O-BUOC-MA`).

### Kiểm (bản 2)
- `KHONG_TRINH_DUYET=1 npm test` → **107 đạt · 0 hỏng**. `thu_KHIOSWEB2` 49 (không trình duyệt) · **317 đạt · 0 hỏng** có Chromium.
- `--day-du` có Chromium (máy tải nặng, load ~20 trên 2 lõi): 105 đạt · 5 hỏng → chạy riêng từng bài: `thu_KHADMIN2` 12 hỏng THẬT (Hỗ trợ có hàng địa chỉ — đã sửa bài, 75 đạt · 0 hỏng); `thu_KHIOSWEB5` thiếu 2 tuyến mới (đã thêm; mọi ca `chinhsach` / `xoatk` xanh, còn lại chỉ `page.goto: Timeout 5000ms` do tải máy — 0 lỗi khác);
  `thu_KHUI5f` 175 đạt · 0 hỏng khi chạy riêng (quá giờ 120 s trong bộ kiểm vì tải); `thu_KHMUA1b` 1 ca thời gian (Đ3 "nút khoá khi GET /don chưa về") và `thu_KHNHANH1` A3 "chuyển tab < 300 ms" (đo 99–600 ms) — hai ca đo thời gian, đỏ vì máy quá tải,
  không chạm mã của việc này. Chạy lại lúc máy bớt tải: `thu_KHMUA1b` **260 đạt · 0 hỏng** (main e8cf15a cũng 260 · 0); `thu_KHNHANH1` vẫn 2–3 ca A3 đỏ — **main e8cf15a trên cùng máy cũng đỏ y hệt**
(229 đạt · 2 hỏng, A3 [390]/[430] 82–366 ms) → ca đo thời gian của máy này, không do việc này. `vite build`, `dist/index.html`, `K2d` xanh. Bài đăng ký khác chạy riêng: `thu_KHGT1` 120 · `thu_KHGD1` 211 · `thu_KHND3c` 80 · `thu_KHMK1` 208 · `thu_KHUI3b` 176 (0 hỏng).
- Ảnh đăng ký 360 · 390 · 430 · 768 chụp lại (có ô Mã giới thiệu) ở `so_anh/dang-ky-dong-y_*.png`; `doi_chieu_demo.md` cập nhật.

### Soát độc lập (/ra-soat) bản 2
**Báo cáo không về**: phiên máy này không có công cụ khởi chạy agent phụ (Agent / Task) — KHÔNG có soát độc lập cho bản 2. Máy tự rà theo 8 mục (không thay được người soát):
K3 — bài mới đỏ trên main (49 ca: 9 đạt · 40 hỏng), `thu_KHGT1` đỏ trên main (19 · 1); K4 — `xacMinh` vẫn 2 chỗ gọi (`DangNhap.jsx:108` gửi cờ; `MatKhauPin.jsx:41` đặt lại mật khẩu khách cũ, không tạo tài khoản), `dong_y_chinh_sach` chỉ sinh ở `luongDangNhap.js:36`;
K5 — đăng ký có mã + đồng ý gửi đủ, đăng ký không mã vẫn chạy, khách cũ bước `ma` không gửi, ô Mã giới thiệu bị ẩn ở /admin → không gửi mã (giữ nguyên của KH-GT-1); đường tiền: không đụng.
**Chat App KH soát lại bản 2 trước khi gộp.**

### Phát hiện (bản 2)
- `viec/KH-GT-1/dot_bien_tay.js` (việc cũ, ngoài Phạm vi) đột biến `VS-GUI-MA-O-BUOC-MA` tìm NGUYÊN dòng gọi `xacMinh` cũ (chưa có `, dongY`) → chạy lại sẽ báo "KHÔNG tìm thấy chỗ vá". Không sửa.
- Lệnh `/ra-soat` bước 1 và skill bước 4 dùng mốc `<PHIEU đầu>^`: sau `git merge origin/main` mốc này sai (diff gồm mọi tệp main) — cổng trên GitHub dùng merge-base với main nên đúng. Đề xuất (khung, sau khai trương): khi nhánh đã gộp main thì mốc = `git merge-base origin/main HEAD`.

### Đột biến tay (bản 2)
`NODE_PATH=$(npm root -g) node viec/KH-IOS-WEB-2/dot_bien_tay.js --trinh-duyet` → **42/42 BẮT ĐƯỢC** ("TẤT CẢ ĐỘT BIẾN BỊ BẮT"). Bảng chỗ vá → đột biến ở trên, thêm hàng bản 2:
| Chỗ vá | Đột biến |
|---|---|
| Đăng ký có cả mã giới thiệu + ô đồng ý (`luongDangNhap.js`, `DangNhap.jsx`) | VS-DONG-Y-DE-MAT-MA-GIOI-THIEU · BV-DANG-KY-KHONG-TRUYEN-DONG-Y · BV-DANG-KY-BO-MA-GIOI-THIEU-KHI-DONG-Y · VS-DANG-KY-GUI-KHI-CHUA-DONG-Y |
| `canTuPos.js` DONG-Y-1 đã lên v39 | VS-DONG-Y-1-VAN-LA-HEN |

### Nghiệm thu bản 2 — từng mục
- **1 gộp main, giữ cả hai phía**: commit `2fb7150` (2 cha d228822 + e8cf15a); `npm test` 107 · 0; ca `C1 bản 2` thứ tự khối; D2; `thu_KHND3c` E1 nhãn mới (80 · 0 có trình duyệt); main giữ nguyên ngoài chỗ đụng (`git diff origin/main HEAD --stat` chỉ tệp của việc này + `manNhom.js`, `nd/taiKhoan.js`, 6 bài thử).
- **2 đăng ký có CẢ mã + ô đồng ý → thân đủ hai trường đúng kiểu; không đánh → khoá, không gửi**: ca `C2 bản 2 truongThem` + ca trình duyệt `dang-ky-ma-gioi-thieu-va-dong-y` (3 phép) + `dang-ky-khong-dong-y-khong-gui`; đột biến 4 cái trên.
- **3 `/toi` `dong_y_phien_ban` < bản App / null → màn đồng ý; vắng → không; XOA-TK-1 404 → tạm đóng**: ca C3 `canHoiDongY` + `khach-cu-chua-dong-y-*`, `khach-cu-vang-khoa`, `khach-da-dong-y-*`, `xoa-tk-404-tam-dong` (trong 317 ca xanh).
- **4 `npm test`, `--day-du`, cổng `tinh` + `chay`, `HEAD ĐÃ KIỂM`**: dòng dưới. Cổng còn 3 dòng ✗ chờ Q2 (Phạm vi / Bài thử cũ sửa) — chưa ĐẠT.
- **5 thử tay**: chủ quán (mục "Thử tay" ở trên, bước 2 nay thấy thêm ô Mã giới thiệu trên ô đồng ý).

### Báo cáo 7 mục (bản 2)
**VIỆC** — KH-IOS-WEB-2 bản 2: gộp main `e8cf15a` vào nhánh, dùng DONG-Y-1 thật (hợp đồng v39), đăng ký gửi cả `ma_gioi_thieu` và `dong_y_chinh_sach`. Không merge vào main, không PR.
**ĐÃ SỬA** — commit gộp `2fb7150` (8 tệp đụng); `src/noiDung/manNhom.js`, `src/noiDung/nd/chinhSach.js` (nhóm của `csrt.dongHoTro`), `src/noiDung/nd/taiKhoan.js` (tên mục `ht.zalo`); bài thử `thu_KHIOSWEB2`, `thu_KHGT1`, `thu_KHADMIN2`, `thu_KHIOSWEB5`, `thu_KHND3c`;
`viec/KH-IOS-WEB-2/{dot_bien_tay.js, bang_chung_do.txt, doi_chieu_demo.md, so_anh/dang-ky-dong-y_*.png, trang_thai.md}`.
**BÀI THỬ** — `thu_KHIOSWEB2` 49 / 317 (đỏ trên main 9 · 40); `thu_KHGT1` 20 / 120 (đỏ trên main 19 · 1); `npm test` 107 · 0; đột biến 42/42; `--day-du`: xem "Kiểm (bản 2)".
**ĐÃ RÀ K4** — `xacMinh` 2 chỗ gọi; `truongThem` gọi ở `DangNhap.jsx` + 4 bài thử (`thu_KHGT1`, `thu_KHXEM1`, `thu_KHUI3b`, `thu_KHIOSWEB2` — đối số 4 mặc định false nên 3 bài cũ giữ nghĩa); mọi tuyến `DS_MAN` có trong `manNhom.js` và danh sách quét `thu_KHIOSWEB5`.
**CHƯA KIỂM** — (1) POS thật: DONG-Y-1 đã ở hợp đồng v39 nhưng máy chưa gọi POS thật; XOA-TK-1 vẫn hẹn (App báo "tạm đóng"). (2) iPhone / Safari / Zalo thật. (3) Soát độc lập bản 2 KHÔNG có (không công cụ agent phụ) — chat soát.
(4) `thu_KHNHANH1` A3 (đo thời gian) đỏ ở máy này cả trên main. (5) Cổng chưa ĐẠT: chờ Q2.
**GIT** — nhánh `viec/KH-IOS-WEB-2`, `git push -u origin viec/KH-IOS-WEB-2` sau mỗi nhóm commit; `git add` từng tệp; không đụng main.
**BÀI HỌC** — dưới.

### Bài học (bản 2)
- **NGUYÊN TẮC (đề xuất, ngoài Phạm vi — `KHUON_LOI.md`)**: "Phiếu thêm Phạm vi / bài thử cũ ở mục văn xuôi" — Đã gây: bản 2 ghi "Phạm vi bản 2 thêm: … manNhom.js", "chỉnh nếu đỏ thu_KHADMIN2, thu_KHIOSWEB5" trong `## Bản 2`, cổng chỉ đọc `## Phạm vi` / `## Bài thử cũ sửa` → A6 + A11 đỏ, phải hỏi Q2. Chặn: phiếu bản sau CHỈ thêm dòng vào đúng hai mục máy đọc.
- **KHOÁ (đề xuất khung, sau khai trương)**: mốc soát / cổng ở `/ra-soat` và skill bước 4 = `git merge-base origin/main HEAD` khi nhánh đã gộp main (mốc `<PHIEU>^` cho diff ~700 tệp).
- **BỎ**: bộ kiểm cắt bài ở 120 s và các ca đo thời gian đỏ khi máy chạy song song (load ~20 / 2 lõi) — chạy riêng / so với main là đủ.

### Kết quả cổng (bản 2, 07.12.2026 ~00:00, đứng ở HEAD `320781b`, cây sạch; mốc `origin/main` = e8cf15a như PR GitHub)
- `node tu_chay/cong.js tinh . origin/main HEAD viec/KH-IOS-WEB-2`: `✗ [A6] file `src/noiDung/manNhom.js` không có trong Phạm vi của phiếu` · `✗ [A19]` (dòng HEAD ĐÃ KIỂM cũ — ghi mới ngay dưới).
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . origin/main HEAD viec/KH-IOS-WEB-2`:
  `✗ [A11] bài thử `cong_cu/thu_KHADMIN2.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá`
  `✗ [A11] bài thử `cong_cu/thu_KHIOSWEB5.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá`
  `✗ CỔNG ĐỎ (CHẠY) — 2 lý do` — A12, A13 (npm test + --day-du không trình duyệt), A16 và HOC-1 (d) (bản gốc `thu_KHMK1`, `thu_KHUI3b`, `thu_KHND3c` xanh trên code PR) đều qua. Ba dòng ✗ chờ Q2.
HEAD ĐÃ KIỂM: 320781b

## Chat App KH khi gộp (07.12.2026 01:30, gop-17)
- Q2: DUYỆT. `src/noiDung/manNhom.js` và hai bài cũ `cong_cu/thu_KHADMIN2.js`, `cong_cu/thu_KHIOSWEB5.js` đã được mục "## Bản 2" của phiếu cho phép; ba dòng ✗ (A6, A11 ×2) là giấy tờ — gộp thẳng vào main, không qua PR.
- Soát độc lập: chat App KH đọc diff `src/` (App.jsx, api.js, luongDangNhap.js, DangNhap.jsx, ManDongY.jsx, TaiKhoan.jsx, canTuPos.js, manNhom.js) — ĐẠT.
- Kiểm sau gộp (cùng KH-NHU-CAU-2 đã ở main): `KHONG_TRINH_DUYET=1` 108 đạt · 0 hỏng; `--day-du` 111 đạt · 0 hỏng.
