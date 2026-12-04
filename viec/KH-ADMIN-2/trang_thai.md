# Trạng thái KH-ADMIN-2

## Bước 1 — đối chiếu bản chụp (02–03.12.2026)
- Nhánh: `viec/KH-ADMIN-2`. Cây sạch khi mở (không dòng nào ngoài `??`).
- `git fetch origin viec/KH-ADMIN-2`: HEAD = `e116c10`, FETCH_HEAD = `e116c10` (bằng nhau — không cần kéo). Kho nông (`is-shallow-repository` = true), không lệch hai phía.
- `git log --oneline -3` lúc mở:
  - `e116c10 PHIEU: KH-ADMIN-2`
  - `d3fd545 TIEN-DO: mo KH-ADMIN-2 (Sonnet: Che do sua toi duoc moi muc - Chu cua man theo man dang dung + o Tim chu; sua hien thi bang); CLAUDE.md §11 luat moi muc toi duoc o /admin; quyet dinh 02.12`
  - `180d54a TIEN-DO: KH-GD-1 xong (PR #54 gop); mo KH-IOS-WEB-2 (Sonnet: xoa tai khoan + trang Chinh sach rieng tu + o dong y khi dang ky) + KH-NAP-2 (Sonnet: nut Nap tien trong Menu); DA_HEN_POS them 3 cua XOA-TK-1 / DONG-Y-1 (+ thu_KHDOI1 ca K8 ghim danh sach); quyet dinh 02.12`
- Có commit `PHIEU: KH-ADMIN-2` trong lịch sử.

## Câu hỏi
1. **Xin thêm mục `## Bài thử cũ sửa` vào phiếu (CLAUDE phiếu C4 / A11).** Bài cũ `cong_cu/thu_KHADMIN1.js` ca **D5** (phần trình duyệt) đang đòi `"Chữ của màn này" = đúng tập mục cùng nhóm với bút đang thấy` (`can.length === coRow.size`). Phiếu A2 bắt buộc danh sách = nhóm của MÀN đang đứng HỢP nhóm của bút đang thấy → trên Trang chủ danh sách có thêm nhóm "Kế hoạch › Ngày lễ và tiết khí" (kh.leDuong, kh.leAmLich, kh.leQua, kh.tiet — Trang chủ có dùng qua `src/kehoach.js`) nên chạy bản cũ thật ở Chromium ra `✗ D5 … — 165 ≠ 169` (chạy lúc 02.12, sau khi đổi CheDoSua). Đã sửa D5 thành `can.every((x) => coRow.has(x))` (có MỌI mục của nhóm bút thấy; không còn đòi bằng nhau) — ca này XANH trên code gốc nên cổng `chay` sẽ báo `✗ [A11]` tới khi phiếu có mục:
   - `## Bài thử cũ sửa` → `cong_cu/thu_KHADMIN1.js` — D5 "Chữ của màn này": từ "bằng đúng tập nhóm của bút" thành "chứa mọi mục nhóm của bút (có thể nhiều hơn: thêm nhóm của màn đang đứng)".
   Số ca của `thu_KHADMIN1.js` không đổi (86 ca với `KHONG_TRINH_DUYET=1`; 173 khi có Chromium, đều 0 hỏng sau sửa D5 — xem `bang_chung_do.txt`).

## Rà soát §11 (C5)
- Chạy `thu_KHADMIN2` (a)–(c) trên cây hiện tại (nhánh này, chưa gộp main): đủ — **38 nhóm `man`** của danh mục và **27 tuyến `DS_MAN`** đều đã gắn tay trong `src/noiDung/manNhom.js`; không nhóm / tuyến nào mồ côi, không dòng gõ sai. Việc sau thêm nhóm / tuyến → bài đỏ nêu tên.
- Nhóm phải gắn tay (viết một lần trong `manNhom.js`): Khung chung (mọi màn) · Trang chủ · Menu · Trang món · Giỏ hàng · Thanh toán · Theo dõi đơn · Đơn hàng · Bảng PIN · Tài khoản · Ưu đãi · Hồ sơ · Hỗ trợ · Đăng nhập · Mã thành viên · Trắc nghiệm · Mật khẩu & mã PIN · 6 nhóm Kế hoạch · Tiện ích · Hạng thành viên · Thanh toán thẻ · Chào mừng hội viên · Thẻ hội viên (khối dùng chung) · Theo dõi đơn chỉ thẻ · Ví của tôi · Thanh toán nạp · Bảng chọn gói nạp · Đã nạp · Bảng PIN sau nạp · Kho quà · Quà của tôi · Phiếu quà · Đã đổi quà. Tuyến (27): trangchu menu mon giohang thanhtoan theodoi uudai hang thanhtoanthe vi napvi doiqua quatoi phieuqua taikhoan thongtin matkhau donhang don hotro qr dangnhap tracnghiem tracnghiemlam tracnghiemketqua kehoach tienich.
- **Mục danh mục không thấy khoá nguyên văn ở đâu trong `src/` ngoài `src/noiDung/nd/`** (grep chuỗi khoá, 02.12): 126 / 1505 mục. Phần lớn là khoá GHÉP chuỗi lúc chạy (`tab.*`, `loi.*`, `gh.td.*`, `kh.o.*`, `vkd.*`…) — dùng thật. Còn **19 mục nghi là khoá chết, cần chat soát tay xác nhận**: `home.nhac.so`, `menu.gv.so`, `gia.hang`, `thu.t2`…`thu.t8` (7 mục — có thể ghép `thu.t${…}`), `kh.nhacNguoi1/2/3`, `gh.cu.p/x/tt`, `gh.cuMot.p/x/tt`. Chưa xoá / sửa (ngoài phạm vi).
- **Chữ cho khách còn viết thẳng (K10, `cong_cu/no_chu_cung.txt`):** chỉ **2 tệp còn nợ** — `src/duLieu/phuongHaNoi.js` 1661 (danh sách phường Hà Nội — dữ liệu, không phải chữ giao diện) và `src/tracNghiem.js` 62. Mọi tệp khác 0. Đề xuất cho chat mở việc sau: `tracNghiem.js` (62 chữ).

## Soát độc lập (/ra-soat) — vòng 1 (03.12.2026) — báo cáo chép nguyên ý
ĐẠT (có điều kiện: không lỗi chặn; 4 chỗ bảng nhóm gắn lệch + vài ca thử yếu; C3 chờ phiên chính). Người soát chạy lại: thu_KHADMIN2 71 / 28 (có / không Chromium), thu_KHADMIN1 173 / 86, dot_bien_tay tất cả bị bắt — khớp bằng chứng.
LỖI TÌM ĐƯỢC (K4 — bảng viết tay lệch màn thật; C1(c) chỉ kiểm tên nhóm có thật):
1. manNhom.js `THE`/`theodoi`: nhóm "Chào mừng hội viên" (the.cm.*) gắn cho uudai/hang nhưng chỉ TheoDoiDon.jsx dùng.
2. `giohang` thiếu `gh.tien.phi` (Thanh toán) và `ud.voucher.tenChung` (Ưu đãi).
3. `uudai` thiếu nhóm "Ví của tôi" (công tắc `hien.vt.nap`).
4. `quatoi`, `phieuqua` thiếu nhóm "Kho quà" (`dq.pos`).
5. CheDoSua.jsx — dòng `.cs-todo` có role="button" tabIndex nhưng không onKeyDown (Enter/Space); kết quả tìm không có aria-live. (Lỗi có từ trước.)
6. Câu gợi ý ô Tìm vẫn hiện khi đã có kết quả — chỉ UX.
NGHI NGỜ: ca K10 trong thu_KHADMIN2 luôn đúng (tệp vắng khỏi no_chu_cung.txt); ca đọc nguồn là marker suông; "đỏ trên gốc" của 4 ca Chromium chỉ vì thiếu `.cs-dau`; thiếu ca cắt 60 dòng / tuyến có tham số / 390 tràn ngang; timChu không memo (≈5 ms / 1505 mục); thu_KHADMIN1 D5 yếu đi (đã hỏi chủ quán — Câu hỏi 1); PinSheet gắn nhóm "Bảng PIN" chưa xác nhận màn nào.
NGHIỆM THU: 10/11 có bằng chứng · thiếu C3 (chờ cổng chay + HEAD ĐÃ KIỂM — phiên chính làm sau soát).
CHƯA SOÁT ĐƯỢC: cổng chay / npm test / --day-du; việc thêm `## Bài thử cũ sửa`; phân tích bảng nhóm chỉ quét tĩnh (khoá ghép chuỗi có thể lệch); 19 khoá nghi chết; điện thoại thật + Zalo.
BÀI HỌC (người soát): bảng nhóm cần ca "đúng nhóm cho đúng màn" (KHOÁ); ca đọc nguồn không thay ca hành vi; ca "không tăng nợ K10" phải dùng bộ K10 thật; role="button" phải kèm onKeyDown; "đỏ trên gốc" không nên chỉ vì thiếu selector.

### Xử lý vòng sửa 1 (1/3) — commit 075679e
- Lỗi 1–4: quét tĩnh mọi `src/pages/<màn>.jsx` đối chiếu bảng, tìm thêm các chỗ lệch cùng khuôn (K4) và sửa hết trong `manNhom.js`: giohang (+Thanh toán, +Ưu đãi), theodoi (+Chào mừng hội viên), uudai (+Ví của tôi, +Trang chủ; bỏ Chào mừng hội viên), quatoi / phieuqua (+Kho quà), thanhtoan (+Giỏ hàng), menu / mon (+Trang chủ — `home.need`), matkhau (+Đăng nhập), dangnhap (+Mật khẩu & mã PIN), kehoach (+Tiện ích — `ti.chuaSan`). Chạm "Bảng PIN" của PinSheet: nhóm gắn ở thanhtoan / thanhtoanthe / napvi / theodoi; PinSheet là component, không phải tệp màn → ca C1(e) chỉ quét tệp màn, KHÔNG phủ component dùng chung (ghi ở CHƯA KIỂM).
- KHOÁ mới: ca `C1(e)` trong thu_KHADMIN2.js (quét khoá viết thẳng trong tệp màn ↔ nhóm gắn cho tuyến) — đỏ trước khi sửa bảng (chạy bằng node -e lúc soát: 13 chỗ lệch), xanh sau.
- Lỗi 5: thêm `onKeyDown` Enter/Space (hàm `chamDong`) + `role="status"` cho dòng gợi ý; ca Chromium bàn phím + ca regex nguồn.
- Nghi ngờ K10: thay ca vacuous bằng "CheDoSua.jsx không có chữ tiếng Việt viết thẳng" (quét chữ có dấu sau khi bỏ chú thích).
- Nghi ngờ "cắt 60 dòng": thêm ca Chromium (`ng` → đúng 60 dòng + "Còn N mục nữa"). Lỗi 6: giữ (UX nhỏ, ngoài nghiệm thu).
- Đột biến thêm: VS-GIO-HANG-THIEU-NHOM-THANH-TOAN, VS-THEO-DOI-THIEU-NHOM-CHAO-MUNG, VS-QUA-CUA-TOI-THIEU-NHOM-KHO-QUA, BV-DONG-KET-QUA-MAT-BAN-PHIM (nhóm DS); VS-CHU-MAN-CHI-THEO-BUT-HANH-VI, VS-CAT-60-DONG-BO (Chromium).

## Bảng chỗ vá → đột biến (dot_bien_tay.js — 24 đột biến, TẤT CẢ bị bắt, chạy `--trinh-duyet` 03.12)
| Chỗ vá | Đột biến |
|---|---|
| manNhom.js `hotro` / nhóm Hỗ trợ | BV-BO-NHOM-HO-TRO-KHOI-MAN-HO-TRO · BV-BO-NHOM-HO-TRO-KHOI-BANG · VS-GO-SAI-TEN-NHOM |
| manNhom.js tuyến | BV-BO-TUYEN-HO-TRO · BV-BO-TUYEN-VI · VS-NHOM-MOI-MAN-RONG |
| manNhom.js gắn đúng màn | VS-GIO-HANG-THIEU-NHOM-THANH-TOAN · VS-THEO-DOI-THIEU-NHOM-CHAO-MUNG · VS-QUA-CUA-TOI-THIEU-NHOM-KHO-QUA |
| timChu | VS-TIM-PHAN-BIET-DAU · VS-TIM-MOT-KY-TU · VS-TIM-CHI-THEO-TEN · BV-O-TIM-KHONG-LOC-TOAN-DANH-MUC · VS-CAT-60-DONG-BO |
| CheDoSua moChuMan | VS-CHU-MAN-CHI-THEO-BUT · VS-CHU-MAN-CHI-THEO-BUT-HANH-VI |
| CheDoSua bàn phím | BV-DONG-KET-QUA-MAT-BAN-PHIM |
| CSS | VS-CSS-SPAN-18PX-DE-GIA-TRI · BV-CSS-BO-CAT-MOT-DONG · BV-CSS-BO-DAU-BANG-DUNG-YEN · VS-DAU-BANG-DINH-SAI-CHO · BV-BANG-LAI-THAP · VS-LOP-BANG-BO-DAY |

## Cổng (bước 11.4) — 03.12.2026, đứng ở HEAD `4580981`, cây sạch
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . e116c10^ HEAD viec/KH-ADMIN-2` (cách GitHub chạy — §9):
  - `✗ [A11] bài thử cong_cu/thu_KHADMIN1.js XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá` — **chờ chủ quán thêm `## Bài thử cũ sửa` vào phiếu (Câu hỏi 1)**; không còn lý do đỏ nào khác.
  - `✓ CỔNG CHẠY ĐẠT` KHÔNG đạt được chỉ vì A11 này.
- Lần chạy đầu cổng (có Playwright) đỏ thêm `✗ [A13]` + `✗ [A16]` (dòng `SỐ CA` sai dạng — đã sửa, commit 4580981). A13 là do cổng cắt lệnh kiểm ở 900 giây còn bộ kiểm có Chromium chạy lâu hơn (tổng nhiều bài trình duyệt, vài bài 87–106 giây): chạy `node kiem_tra_truoc_khi_giao.js --day-du` thẳng có Chromium → `81 đạt · 0 hỏng` (xanh); cổng không trình duyệt (như GitHub) không còn A13.
- `npm test` / `--day-du` (không trình duyệt) 81 đạt · 0 hỏng; có Chromium 81 đạt · 0 hỏng; `thu_KHND3e` chỉ đỏ khi kho nông (thiếu commit PHIEU: KH-ND-3e) — đã `git fetch --unshallow`, xanh.
- Cổng `tinh`: chỉ thiếu dòng HEAD ĐÃ KIỂM (ghi ở cuối file này).

## Bài học (bước 11)
| Sự cố | Ngăn | Lý do / việc làm |
|---|---|---|
| Bảng nhóm theo màn viết tay lệch màn thật (soát bắt 4 chỗ, quét tĩnh thêm 9 chỗ) | **KHOÁ** (đã làm) | Ca `C1(e)` trong `thu_KHADMIN2.js` (quét khoá trong `src/pages/*.jsx` ↔ nhóm của tuyến). Đỏ trên bảng cũ (13 chỗ), xanh sau sửa; đột biến VS-GIO-HANG-… / VS-THEO-DOI-… / VS-QUA-CUA-TOI-… bắt. Chưa phủ component dùng chung (PinSheet…) — đề xuất việc sau nếu cần. |
| Ca đọc nguồn bằng regex (marker suông) và ca K10 luôn đúng | **KHOÁ** (đã làm) | Thêm ca hành vi Chromium cho mỗi đột biến chính (VS-CHU-MAN-CHI-THEO-BUT-HANH-VI, VS-CAT-60-DONG-BO); thay ca K10 vacuous bằng quét chữ có dấu trong CheDoSua.jsx. |
| `role="button"` không có Enter/Space (lỗi cũ, soát bắt) | **NGUYÊN TẮC** — đề xuất `KHUON_LOI.md` (ngoài Phạm vi, máy không sửa) | K9 trở đi: "Đã gây: KH-ADMIN-2, dòng `.cs-todo` role=button không phím; Dấu hiệu: `role="button"` không có `onKeyDown`; Chặn: ca regex trong bài thử của màn". Gợi ý phép kiểm chung quét mọi `role="button"` trong `src/` — chat soát cân nhắc. |
| Ca đỏ trên gốc chỉ đỏ vì thiếu selector mới (`.cs-dau`) | **NGUYÊN TẮC** — đề xuất (ngoài Phạm vi) | Mỗi bài thử mới cần ≥ 1 ca đỏ vì HÀNH VI sai thật của bản gốc, không chỉ vì thiếu selector / tệp mới; bằng chứng đỏ ghi rõ ca nào. |
| Cổng `chay` có Playwright vượt 900 giây ở A13; `sed -i` / `rm` / chạy hai script một lệnh bị người gác chặn; ca thử `thu_KHADMIN1` D5 phải hỏi A11 | **BỎ** | Cổng GitHub chạy KHÔNG trình duyệt (§9); lệnh bị chặn đã làm lại bằng Edit / từng lệnh. A11 là quy trình sẵn có (phiếu C4). |
- Dọn: không có lời dặn nào của `KHUON_LOI.md` / `CLAUDE.md` cần xoá vì việc này.

## Nghiệm thu — đếm từng mục
- A1: `src/noiDung/manNhom.js` (`nhomCuaTrang`, 27 tuyến); ca A1 + C1(b) trong `thu_KHADMIN2.js` ✓
- A2: `CheDoSua.jsx` `moChuMan`; ca Chromium "Hỗ trợ trống → đủ 7 ht.*, đứng đầu, Khung chung cuối" × 360/768/1280 ✓
- A3: ô `.cs-tim` + `timChu`; ca (d), Chromium tim-chu (email ở Trang chủ, hoa/không dấu, chuỗi lạ, 1 ký tự, 60 dòng, bàn phím) ✓; chữ ở `quanTri.js` ✓
- B1/B2/B3: `che_do_sua.css` (`.cs-dau` sticky, `.cs-todo > span`, nowrap …); ca đo Chromium (cuộn dính, ≤ 12px, 360/768/1280 không tràn ngang) ✓
- C1: (a)(b)(c)(d)+(e)+Chromium (Lưu nháp số điện thoại → hàng Gọi quán) ✓ (thu_KHADMIN2: 30 ca không trình duyệt, 75 có Chromium)
- C2: `dot_bien_tay.js` 24 đột biến, tất cả bị bắt ✓
- C3: npm test / --day-du xanh ✓; cổng `tinh` chỉ chờ HEAD ĐÃ KIỂM ✓; cổng `chay` còn A11 chờ chủ quán ⚠; ảnh `so_anh/` (360, 768, 1280, 390 tìm) ✓
- C4: đã hỏi (Câu hỏi 1) ✓
- C5: mục "Rà soát §11" ✓

## Báo cáo 7 mục
1. **VIỆC:** KH-ADMIN-2 — Chế độ sửa: mọi mục danh mục TỚI ĐƯỢC ("Chữ của màn này" theo màn đang đứng + ô Tìm chữ) và sửa hiển thị bảng.
2. **ĐÃ SỬA:** `src/noiDung/manNhom.js` (mới, bảng 27 tuyến → nhóm, `timChu`); `CheDoSua.jsx` (nhóm theo màn, ô Tìm, Enter/Space); `che_do_sua.css` (đầu bảng dính, 85%, giá trị 11,5px); `quanTri.js` (4 chữ); `thu_KHADMIN1.js` (D5 `=` → `⊇`).
3. **BÀI THỬ:** `thu_KHADMIN2.js` 30 ca (không trình duyệt) / 75 (Chromium) — đỏ trên gốc (13 hỏng), xanh sau vá; đột biến tay 24/24 bị bắt; `npm test` + `--day-du` xanh.
4. **ĐÃ RÀ K4:** quét `src/pages/*.jsx` ↔ bảng nhóm (13 chỗ lệch, đã sửa hết); `grep` `.cs-todo span` / `short` / `chuMan` cũ: không còn; `CheDoSuaBang.jsx`, `QuanTri.jsx` không dùng class đã đổi.
5. **CHƯA KIỂM:** thao tác trên điện thoại thật + trình duyệt Zalo; nhóm của component dùng chung (PinSheet…) chưa phủ bằng ca; 19 khoá nghi chết (C5) chưa xác nhận; cổng `chay` ĐẠT còn chờ `## Bài thử cũ sửa` (A11).
6. **GIT:** nhánh `viec/KH-ADMIN-2`, commit từ `1de82c2` tới `4580981` + commit trạng thái; chưa PR, chưa merge.
7. **BÀI HỌC:** xem bảng "Bài học" ở trên.

HEAD ĐÃ KIỂM: 4580981

## Chat soát cuối 04.12 (soát thay — cổng A19 "+ commit này")
- Thử gộp main 0393fdd + nhánh: thu_KHADMIN2 C1(e) đỏ — Menu.jsx (ô Nạp tiền KH-NAP-2, vào main sau khi nhánh tách) dùng nhóm "Ví của tôi" + "Bảng chọn gói nạp" chưa gắn cho tuyến menu.
- Chat gắn 2 nhóm vào `menu` trong manNhom.js (commit này); cổng tinh + chay (KHONG_TRINH_DUYET=1) + --day-du Chromium cây gộp đạt.

HEAD ĐÃ KIỂM: 1c2e21643c67ab4e71a590bf15026ada4a47e245 + commit này
