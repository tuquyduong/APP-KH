# KH-NAP-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (02.12.2026)
- Nhánh: `viec/KH-NAP-2` (đúng). Cây sạch, `git fetch origin viec/KH-NAP-2` xong.
- SHA: HEAD = `742d1cd`, FETCH_HEAD = `742d1cd` (bằng nhau, không cần kéo).
- `git log --oneline -3`:
  - `742d1cd PHIEU: KH-NAP-2`
  - `180d54a TIEN-DO: KH-GD-1 xong (PR #54 gop); mo KH-IOS-WEB-2 (Sonnet: xoa tai khoan + trang Chinh sach rieng tu + o dong y khi dang ky) + KH-NAP-2 (Sonnet: nut Nap tien trong Menu); DA_HEN_POS them 3 cua XOA-TK-1 / DONG-Y-1 (+ thu_KHDOI1 ca K8 ghim danh sach); quyet dinh 02.12`
  - `3dcb05a Merge pull request #54 from tuquyduong/viec/KH-GD-1`
- Commit `PHIEU: KH-NAP-2` có trong lịch sử.
- Kho mở ở dạng nông (`--is-shallow-repository` = true): thu_KHND3e (đọc `git log --grep` của commit KH-ND-3e) đỏ 2 ca vì thiếu lịch sử, KHÔNG liên quan việc này → chạy `git fetch -q --unshallow origin viec/KH-NAP-2` (chỉ tải lịch sử, đúng cách bước 1.3 cho phép) rồi xanh.

## Kế hoạch / chọn phương án
Xem `ke_hoach.md` (phương án A chọn cho cả 3 phần; ~49 dòng app so với ngân sách ~90). Soát kế hoạch bằng agent phụ: bổ sung vào `ke_hoach.md` (dòng `nhom`, ca "bấm Nạp ở Tất cả", "ô Nạp ↔ nhóm Thẻ loại nhau").

## Bảng "chỗ vá → đột biến" (`dot_bien_tay.js`, 16 + 1 đột biến; `node viec/KH-NAP-2/dot_bien_tay.js --trinh-duyet` → TẤT CẢ ĐỘT BIẾN BỊ BẮT)
Việc chỉ đổi `src/` + bài thử (không có `dot_bien.py`; khuôn KH-GD-1). Mỗi dòng: tên · chỗ vá.
- VS-O-NAP-DUNG-TRUOC-O-THE · thứ tự `oChon` (Menu.jsx)
- BV-BO-DIEU-KIEN-HIEN-VT-NAP · `ndHien('hien.vt.nap')`
- BV-BO-CONG-TAC-HIEN-MENU-NAP · `ndHien('hien.menu.nap')`
- BV-NHOM-MA-POS-TRUNG-NAP-SLUG-CO-O-RIENG · lọc `NAP_SLUG` ở `nhomCo`
- BV-CHON-NAP-KHONG-DAT-NHOM · `chonNap ? NAP_SLUG`
- VS-NUT-NAP-SAI-GOI · `moNapGoi(g.ma)`
- VS-APP-TRUYEN-GOI-CUNG · App.jsx `{ goi: ma }`
- VS-NHAN-THUONG-KHI-VAO-BANG-TRA · `th > 0 &&`
- VS-DAO-THU-TU-GOI · `dsGoi.map`
- VS-HIEN-NHOM-KHI-DANG-TIM · `!q` trong `hienNap`
- VS-NHOM-NAP-DUNG-TRUOC-NHOM-THE · `(chonNap || !nhom)`
- VS-HIEN-NHOM-KHI-LOC-NHU-CAU · `!nhuCau` trong `hienNap` (thêm sau soát vòng 1)
- VS-CAU-KHONG-KHOP-MAT-KHI-TIM-TRONG-O-NAP · `chonKhoi` (thêm sau soát vòng 1)
- BV-GOI-NAP-KHONG-HOI-LAI-KHI-BAM-TAB-MENU · `[lanVao]` của effect gói nạp (thêm sau soát vòng 1)
- VS-GOI-NAP-HOI-LAI-KHONG-NGAM-HIEN-VONG-GIUA-MAN · `ngam(` (thêm sau thu_KHNHANH2 đỏ)
- VS-BIEU-TUONG-O-NAP-LA-DEN-LONG · biểu tượng ô (thêm sau soát vòng 1)
- VS-THE-GOI-DUNG-NUT-LECH-RA-NGOAI · CSS `.mn-nap-nut`

## Nghiệm thu — mỗi mục một dòng kèm bằng chứng (`node cong_cu/thu_KHNAP2.js` → 91 đạt · 0 hỏng; `KHONG_TRINH_DUYET=1` → 21 đạt · 0 hỏng)
- A1 ô "Nạp tiền" ngay sau Thẻ, trước Tất cả, ở `cat-tiles` + `cat-mini`, slug `nap-tien` lọc như THE_SLUG, biểu tượng ví: thu_KHNAP2 ca "A1 có gói → ô … đứng NGAY SAU …", "…ở hàng ô nhỏ cat-mini", "A1 ô Nạp vẽ biểu tượng ví nét đơn (svg.ico)", "A1 chọn ô Nạp → /menu/nap-tien" + 4 ca đọc nguồn A1. Biểu tượng: `IcoVe wallet` (BieuTuong.jsx:7, cùng ví của ViTien.jsx:32); KHÔNG dùng `En token` vì `p-token` là đèn lồng (soát vòng 1 phát hiện; ảnh `so_anh/menu_nap_chon_390.png` xác nhận ví).
- A2 chỉ hiện khi có gói + `hien.vt.nap` + `hien.menu.nap`, lỗi → ẩn lặng: 4 ca trình duyệt "an: không có gói / /goi-nap lỗi 500 / hien.vt.nap tắt / hien.menu.nap tắt" (ô, nhóm, mở thẳng /menu/nap-tien) + ca đọc nguồn A2 + ca "goi-nap lỗi lúc mở, bấm lại tab Menu → ô Nạp hiện".
- A3 nhóm "Nạp tiền vào ví": ca "A3 'Tất cả': đủ 3 thẻ đúng thứ tự", "dòng Trả X → vào ví Y", "nhãn thưởng (gói 50K không nhãn)", "tiêu đề + dòng phụ + dòng nhỏ", "nhóm Nạp đứng SAU nhóm Thẻ", "đang tìm món → KHÔNG hiện", "chọn ô Nạp → có nhóm Nạp, không Thẻ, không lưới món", "chọn ô Thẻ → không nhóm Nạp", "loc nhu cau" (3 ca), "K5 gõ tìm không ra trong ô Nạp → câu không khớp".
- A4 bấm Nạp → `/uudai/vi/nap?goi=<ma>` qua `moNapGoi(ma)`: "bam-nap da dang nhap" (gói mã 1 từ Tất cả; gói mã 3 từ nhóm đã chọn; màn Thanh toán nạp đúng 100.000đ; POS nhận `{loai:'nap', ma_goi:1}`), "bam-nap chua dang nhap" (→ /dangnhap?tiep → đăng nhập mật khẩu → về đúng `?goi=2`, 200.000đ); đọc nguồn "A4 Menu.jsx … moNapGoi", "A4 App.jsx …".
- A5 lớp `vt-goi*` dùng lại + `mn-nap-` trong `menu_nap.css`, màu từ demo (K9), vừa khít: ca đọc nguồn A5 ×3 (màu, tiền tố, nạp CSS); "vua-khit 360 / 768 / 1280" (tên gói 40 ký tự + 10.000.000đ: thẻ không tràn, nút trong thẻ, không tràn ngang); ảnh `so_anh/menu_nap_{360,768,1280,tat_ca_390,chon_390}.png`; `doi_chieu_demo.md`.
- A6 chữ mới sửa được ở /admin: ca đọc nguồn A6 ×5 (`menu.nap.ten/tieuDe/phu/nut/aria` đúng chữ mặc định, `hien.menu.nap` battat mặc định bật, `kiemDanhMuc` sạch, `ndDau` / `<Chu>`); khoá đã thêm: **`menu.nap.ten`, `menu.nap.tieuDe`, `menu.nap.phu`, `menu.nap.nut`, `menu.nap.aria`, `hien.menu.nap`** (src/noiDung/nd/menu.js); dùng lại `vt.goi.so/thuong/nho/pos`.
- K1 bài mới `cong_cu/thu_KHNAP2.js`, đỏ trên gốc: `bang_chung_do.txt` (3 đạt · 15 hỏng đọc nguồn; 39 đạt · 29 hỏng cả trình duyệt).
- K2 đột biến tay ≥ 5, mỗi cái ĐỎ: bảng trên (16 bị bắt), chạy `node viec/KH-NAP-2/dot_bien_tay.js --trinh-duyet`.
- K3 `npm test` xanh (sau sửa: thu_KHSUA1 A1 — `menu_nap.css` từng định nghĩa lại `.vt-goi-ten/-so`, đã gỡ; thu_KHNHANH2 A1 — gói nạp hỏi lại không ngầm → vòng xoay giữa màn, đã bọc `ngam`); `node kiem_tra_truoc_khi_giao.js --day-du` → 81 đạt · 0 hỏng (vite build thành công, dist trỏ file thật, chỉ gọi /api/kh và /api/nd); ảnh Menu 360 + 768; cổng `tinh` + `chay`, `HEAD ĐÃ KIỂM` — xem cuối tệp.
- K4 bài cũ chỉ đổi PHẦN TRÌNH DUYỆT: KHÔNG có (không sửa bài thử nào đã có; chỉ thêm `thu_KHNAP2.js`) → không cần `## Bài thử cũ sửa`.

## Câu hỏi
(chưa có)

## Phát hiện (ngoài phạm vi, không sửa)
1. Cùng khuôn nhóm Thẻ: đang ở `/menu/nap-tien` (hoặc ô Thẻ) rồi bấm nhu cầu từ Trang chủ thì `chonKhoi` làm lưới trống không câu "không khớp" — cần xem đường điều hướng thực sự có dẫn tới đó không (`vaoTab('menu')` có thể xoá nhóm).
2. Bấm Nạp từ khối ở "Tất cả" (cuối danh sách dài): App không nhớ vị trí cuộn như `chonMon` (App.jsx:231) → Back về đầu Menu (như `moHang` của Thẻ làm; phiếu chỉ cho sửa 1 dòng App.jsx).
3. Từ Menu sang Thanh toán nạp, tab sáng là "Ưu đãi" (tuyến `napvi` có `tab:'uudai'`, `duongDan.js` bị cấm sửa).
4. CLAUDE.md §5 đòi cặp ảnh demo ↔ app: khối Nạp MỚI hoàn toàn, demo (patch39) không có → không có cặp ảnh; phần còn lại của Menu không đổi (thu_KHNHOM1 76, KHTHE1 91, KHSUA1 27 xanh). Lý do duyệt: yêu cầu chủ quán 01.12 + phiếu 02.12 (§5 chưa liệt kê đúng loại này trong (a)–(e)) — chat soát cuối quyết.
5. Số tiền / chữ "Nạp {ten}" đọc thành "Nạp Nạp 50K" cho gói tên "Nạp 50K" (aria-label; chữ hiển thị nằm trong nhãn nên đúng WCAG 2.5.3) — nhẹ, để chủ quán đổi chữ ở /admin nếu muốn.

## Soát độc lập `/ra-soat` — vòng 1 (KHÔNG ĐẠT, sửa), báo cáo chép lại
KHÔNG ĐẠT. LỖI: (1) Menu.jsx `En ten="token"` là đèn lồng, ke_hoach.md ghi "đồng tiền men" không căn cứ — K1; (2) thiếu ca thử "lọc nhu cầu" (bỏ `!nhuCau` khỏi `hienNap` vẫn xanh 77 đạt) — K3; (3) Menu.jsx:137 `!chonThe && !chonNap` làm mất câu "không khớp" khi gõ tìm trong ô Nạp/Thẻ — K5; (4) thiếu `doi_chieu_demo.md` — CLAUDE.md §5; (5) `dungCua(cuaGoiNap)` chỉ chạy lúc Menu gắn vào cây → `/goi-nap` lỗi lúc mở thì ô Nạp mất cả phiên — K5 nhẹ. NGHI NGỜ: ca đọc nguồn chỉ là regex (`&&` → `||` vẫn xanh KHONG_TRINH_DUYET=1; trình duyệt bắt); `.vt-goi-ten` chưa `overflow-wrap`; nút 36px < 44px của nút Ví; aria "Nạp Nạp 50K". NGHIỆM THU 8/10 (thiếu A1 biểu tượng, A3 lọc nhu cầu). ĐÃ KIỂM ĐẠT: bài thử 77/18 ca, 12/12 đột biến, K4, K5 (Back/Tiến, chưa đăng nhập, ?nap=1), đường tiền, Phạm vi/Cấm, K10 = 0, §11, trợ năng, responsive. BÀI HỌC: ghi nghĩa gốc của sprite vào kế hoạch; ca trong kế hoạch phải có trong bài thử; khi nhân bản khuôn Thẻ rà cả lỗi có sẵn; cửa công khai màn giữ trong cây phải làm mới; dòng `SỐ CA` chỉ đếm ca đọc nguồn.
→ ĐÃ SỬA (commit 868ff62, 252f8e6, dbad30c): đổi sang `IcoVe wallet` + `.mn-nap-ico`; `chonKhoi`; `useEffect(() => { ngam(() => cuaGoiNap.napNeuCu()); }, [lanVao])` + `dungKho(cuaGoiNap.kho)`; thêm 4 ca trình duyệt + 3 ca đọc nguồn + 5 đột biến; `doi_chieu_demo.md`; `overflow-wrap` ở `.mn-nap-goi .vt-goi-chu`; nút 44px.

## Soát độc lập `/ra-soat` — vòng 2 (ĐẠT), báo cáo chép lại
ĐẠT (trừ K3 do tác giả đang hoàn tất). LỖI TÌM ĐƯỢC: không có lỗi chặn; cả 5 lỗi vòng 1 đã sửa đúng, không sinh lỗi mới (đã đọc code + chạy thật): ví Menu.jsx:75,118,134,166 + menu_nap.css:2; bỏ `!nhuCau` → đỏ 90 đạt · 1 hỏng; bỏ `&& !q` của chonKhoi → đỏ 89 đạt · 2 hỏng; doi_chieu_demo.md chấp nhận (§5 (a)); effect gói nạp: hook order cố định, không Promise trả từ effect, `goi()` đọc `soNgam>0` không vòng, yêu cầu dùng chung `cho` không lặp, lỗi → `luc=0` hỏi lại, `/goi-nap` ∈ CUA_CONG_KHAI; bỏ `ngam(` → thu_KHNHANH2 đỏ (71 đạt · 1 hỏng). Phạm vi/Cấm: chỉ App.jsx (1 dòng), menu_nap.css, nd/menu.js, Menu.jsx, thu_KHNAP2.js, viec/KH-NAP-2/**; `no_chu_cung.txt` không đổi; K10 không chữ cứng; §11 đủ khoá; đường tiền App không tự tính. K5 các luồng hợp lệ xanh. Đã chạy: thu_KHNAP2 91 · 21 (KHONG_TRINH_DUYET) · thu_KHNHANH2 72 · thu_KHSUA1 27 · dot_bien_tay nhóm đọc nguồn 7/7. NGHI NGỜ nhẹ (đã ghi `## Phát hiện` 1–3): nhu cầu từ nhánh Nạp trống; không lưu vị trí cuộn; tab sáng Ưu đãi. NGHIỆM THU 9/9, không thiếu. CHƯA SOÁT ĐƯỢC: npm test / --day-du / cổng `chay` (tác giả chạy — xem dưới), thu_KHND3b/3c, ảnh 360/768/1280 (dựa vào ca không tràn ngang). BÀI HỌC: ca đọc nguồn chỉ canh nguồn, hành vi cần trình duyệt (CLAUDE.md §9); khẳng định "bài X xanh" trong doi_chieu_demo.md phải có bằng chứng ở trang_thai.md.
→ Bằng chứng cho doi_chieu_demo.md: thu_KHNHOM1 76 đạt, thu_KHTHE1 91 đạt, thu_KHSUA1 27 đạt, thu_KHND3b/3c xanh trong `--day-du` (81 đạt · 0 hỏng, đầy đủ mọi bài `cong_cu/thu_*.js`) — soát vòng 2 đã tự chạy 3 bài đầu.

## Bài học (bước 11)
Sự cố gom được: (a) `En token` là đèn lồng — chọn biểu tượng theo tên sprite không mở ảnh; (b) ca "lọc nhu cầu" trong kế hoạch không có trong bài thử; (c) `!chonThe` chép nguyên từ khuôn Thẻ mang theo lỗi sẵn có; (d) gói nạp hỏi lại không `ngam` → vòng xoay giữa màn (thu_KHNHANH2 đỏ, bắt ở `npm test`); (e) `menu_nap.css` định nghĩa lại lớp `vt-goi-*` (thu_KHSUA1 A1 đỏ, bắt ở `npm test`); (f) kho mở dạng nông làm thu_KHND3e đỏ (môi trường, không phải lỗi code); (g) lệnh bị người gác chặn: `time` (B-CHUONGTRINH), `git add <thư mục>` (GIT-ADD), `python3 - <<EOF` / `VAR=… node …; ls` / `$'…'` (B-PHANTICH) — đều viết lại đơn giản hơn, không lách.
- (a) NGUYÊN TẮC (ngoài Phạm vi — ĐỀ XUẤT cho `KHUON_LOI.md`, mục mới K4 hoặc K9 theo số tiếp): **"Biểu tượng chọn theo tên mà không mở xem"** — Đã gây: KH-NAP-2 `En ten="token"` hiện đèn lồng thay cho ví (soát vòng 1 phát hiện, 02.12). Dấu hiệu: kế hoạch ghi nghĩa của biểu tượng không dẫn nơi đang dùng. Chặn: `grep` chỗ đang dùng sprite + xem ảnh trước khi chọn.
- (b) KHOÁ (ngoài Phạm vi — ĐỀ XUẤT): phép kiểm "mỗi ca trong `ke_hoach.md` có ca cùng tên trong bài thử" — tệp `tu_chay/**` (đóng băng tới khai trương, ghi lại làm sau); trước mắt là kỷ luật của soát.
- (c) BỎ/NGUYÊN TẮC nhẹ: đã khoá bằng ca 'zzzz' + đột biến `VS-CAU-KHONG-KHOP-MAT-KHI-TIM-TRONG-O-NAP` trong phạm vi.
- (d) KHOÁ — ĐÃ LÀM: ca đọc nguồn "gói nạp hỏi lại NGẦM (ngam)" + đột biến `VS-GOI-NAP-HOI-LAI-KHONG-NGAM-HIEN-VONG-GIUA-MAN` trong `thu_KHNAP2.js`; bài `thu_KHNHANH2.js` A1 vốn đã canh hành vi.
- (e) BỎ: `thu_KHSUA1` A1 đã canh (đỏ → sửa ngay).
- (f) BỎ: chỉ một lần, môi trường.
- Dọn: không có lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` thành thừa nhờ việc này; `KHUON_LOI.md` hiện 3 khuôn, còn nhiều chỗ.
- Giới hạn cần nhớ: dòng `SỐ CA thu_KHNAP2: 21` chỉ đếm ca đọc nguồn (KHONG_TRINH_DUYET=1); ca hành vi trong Chromium chạy thật ở máy làm việc (91 đạt · 0 hỏng).

## Báo cáo 7 mục (CLAUDE.md §7)
1. VIỆC: KH-NAP-2 — nút Nạp tiền ngay trong Menu: ô "Nạp tiền" (sau Thẻ thành viên, trước Tất cả) + nhóm "Nạp tiền vào ví" (mỗi gói một thẻ có nút Nạp → `/uudai/vi/nap?goi=<ma>`; chưa đăng nhập thì qua Đăng nhập rồi quay lại).
2. ĐÃ SỬA: `src/pages/Menu.jsx` (ô, nhóm, `moNapGoi`, hỏi `/goi-nap` ngầm theo `lanVao`), `src/giaoDien/menu_nap.css` (MỚI), `src/noiDung/nd/menu.js` (5 khoá chữ + `hien.menu.nap`), `src/App.jsx` (MỘT prop `moNapGoi`), `cong_cu/thu_KHNAP2.js` (MỚI), `viec/KH-NAP-2/**`. Không đụng tiền, không đổi API, không thư viện mới.
3. BÀI THỬ: `thu_KHNAP2.js` 91 đạt · 0 hỏng (21 khi `KHONG_TRINH_DUYET=1`), đỏ trên gốc (3 đạt · 15 hỏng / 39 đạt · 29 hỏng); đột biến 16/16 bị bắt; `npm test`, `--day-du` (81 đạt · 0 hỏng); cổng — xem cuối tệp.
4. ĐÃ RÀ K4: `THE_SLUG` / `oThe` / `chonThe` / `hienThe` / `nhom` / `loc` / `phan` / `khongKhop` / `oChon` (cat-tiles + cat-mini) trong Menu.jsx — mọi chỗ đã xử lý Nạp; `chonThe` ở các tệp khác: không có. `dungCua(cuaGoiNap)` ở UuDai.jsx:220, ViTien.jsx:75 giữ nguyên (không đổi, không thuộc Phạm vi).
5. CHƯA KIỂM: thử tay trên điện thoại thật / trình duyệt Zalo; Chế độ sửa /admin thật (bấm ✎ trên nút Nạp, "Đi tới màn") — chỉ đọc code, Menu thêm `ndDau` đủ; POS thật (bài thử dùng POS giả từ hợp đồng `/goi-nap`, `/gio/bao-gia`); cặp ảnh demo ↔ app (demo không có khối này).
6. GIT: nhánh `viec/KH-NAP-2`, đã push; không merge, không PR.
7. BÀI HỌC: mục `## Bài học` trên.

**Chủ quán thử tay (2 thao tác):** (1) mở Menu → chọn ô "Nạp tiền" → thấy các gói, nhãn "+…" ở gói có thưởng → bấm "Nạp" ở một gói → ra màn trả QR đúng số tiền. (2) Đăng xuất, lặp lại: bấm "Nạp" → đăng nhập → quay về đúng màn trả QR gói đó.

## Cổng (bước 11.4)
- `node tu_chay/cong.js tinh . 742d1cd^ HEAD viec/KH-NAP-2` (chạy trước khi ghi `HEAD ĐÃ KIỂM`): chỉ còn `✗ [A19] … thiếu dòng "HEAD ĐÃ KIỂM"` — đúng thiết kế, hết sau khi ghi dòng cuối tệp.
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 742d1cd^ HEAD viec/KH-NAP-2` (ở HEAD `9241a76`, như GitHub — CLAUDE.md §9): `✓ CỔNG CHẠY ĐẠT`.
- Lần chạy KHÔNG đặt `KHONG_TRINH_DUYET=1` (máy có Playwright) báo `✗ [A13]` (`npm test`, `--day-du` quá hạn 15 phút của cổng khi chạy cả phần trình duyệt; cả hai xanh khi chạy trực tiếp: `--day-du` 81 đạt · 0 hỏng) và `✗ [A16]` (cổng đếm 91 ca thay vì 21 GitHub đếm) — đều do cách chạy, không phải lỗi code; dòng `SỐ CA cong_cu/thu_KHNAP2.js: 21` giữ theo §9. Phần trình duyệt chạy thật: `node cong_cu/thu_KHNAP2.js` → 91 đạt · 0 hỏng.

HEAD ĐÃ KIỂM: 8cffd04
