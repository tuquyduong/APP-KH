# KH-NAP-2 — kế hoạch

Đã đọc: `src/pages/Menu.jsx` (ô `oThe` / khối `hienThe`), `src/pages/ViTien.jsx` (`BangGoi`, `coNap`), `src/viTien.js` (`goiNapDs`, `thuongGoi`), `src/duLieuKhach.js` (`cuaGoiNap`, `dungCua`),
`src/duongDan.js` (tuyến `napvi`, `canDN`), `src/App.jsx:281,286`, `src/noiDung/nd/menu.js`, `src/noiDung/nd/viTien.js` (chỉ đọc khoá), `src/giaoDien/vi_tien.css` (`vt-goi*`).

## Phần 1 — ô "Nạp tiền" + nhóm (Menu.jsx)
- **A (chọn):** chép đúng khuôn `oThe`/`chonThe`/`hienThe`: thêm `NAP_SLUG = 'nap-tien'`, `oNap` (đứng sau `oThe`, trước "Tất cả" → tự đúng ở CẢ `cat-tiles` lẫn `cat-mini` vì cùng đọc `oChon`),
  `chonNap`, `hienNap`; lọc `NAP_SLUG` ra khỏi `nhomCo` (mã POS trùng slug thì không có ô riêng — như `THE_SLUG`). ~12 dòng sửa + ~8 dòng khối thẻ. Rủi ro thấp: một nguồn `oChon`.
- B: thành phần mới `NhomNap.jsx` — thêm 1 file, phải lọc/ghép ô ở Menu vẫn y như A → nhiều dòng hơn, không lợi.
- Điều kiện hiện: `coNap = goiNapDs(dungCua(cuaGoiNap).dl).length > 0 && ndHien('hien.vt.nap') && ndHien('hien.menu.nap')`. `/goi-nap` lỗi → `dl` null → rỗng → ẩn, không báo lỗi (Menu không đọc `loi` của cửa này).
- Biểu tượng ô: bộ `En` (tranh men) chỉ có 8 ký hiệu, không có ví. ~~Chọn `token`~~ — SAI (soát độc lập vòng 1 + ảnh: `p-token` là đèn lồng / lễ vật, dùng ở vanKhan.js:9). ĐÃ ĐỔI sang `IcoVe wallet` (BieuTuong.jsx:7, cùng chiếc ví của màn Ví ViTien.jsx:32), màu `--pink-dark` qua `.mn-nap-ico`.

## Phần 2 — nhóm "Nạp tiền vào ví" (thẻ gói)
- **A (chọn):** mỗi gói một `div.vt-goi` (lớp có sẵn, bỏ ô chọn radio) với `vt-goi-chu / -ten / -so / -thuong` dùng lại y `BangGoi`; nút "Nạp" `button.mn-nap-nut` bên phải; dòng nhỏ `vt.goi.nho`.
  Chữ mới: `menu.nap.ten` (tên ô + tiêu đề nhóm), `menu.nap.phu` (dòng phụ), `menu.nap.nut` ("Nạp"), `menu.nap.aria` (máy đọc: "Nạp {ten}, trả {tra}"), công tắc `hien.menu.nap`; khoá cũ DÙNG LẠI:
  `vt.goi.so`, `vt.goi.thuong`, `vt.goi.nho`, `vt.goi.pos` (khoá POS 🔒 ở tên/số). ~25 dòng JSX + ~14 dòng CSS `menu_nap.css` (chỉ `mn-nap-*`, màu đều biến demo) + ~8 dòng danh mục.
- B: dùng lại `BangGoi` bọc `BangNoi` → sai (bảng nổi + radio), phải sửa ViTien.jsx (cấm).
- `menu_nap.css` nạp bằng `import` trong Menu.jsx (như `vi_tien.css` ở ViTien.jsx); `vi_tien.css` cũng phải nạp cho `vt-goi*` → thêm `import '../giaoDien/vi_tien.css'` trong Menu.jsx (cùng tệp, nạp một lần).

## Phần 3 — bấm "Nạp"
- `Menu` nhận prop `moNapGoi(ma)`; App.jsx thêm MỘT prop `moNapGoi={(ma) => di(taoDuongDan('napvi', { goi: ma }))}` vào dòng `<Menu …>`. Chưa đăng nhập: `napvi` có `canDN: true` → router tự chuyển
  `/dangnhap?tiep=…`, đăng nhập xong về `/uudai/vi/nap?goi=<ma>` (cơ chế có sẵn; chỉ kiểm bằng bài thử, không viết lại).

## Bài thử `cong_cu/thu_KHNAP2.js` (khuôn thu_KHNAP1 / thu_KHGD1; dùng `dungMay` của thu_KHMUA1b + `ctx.route` đè bằng `r.fallback()`)
Phần 1 (luôn chạy, kể cả `KHONG_TRINH_DUYET=1`) — đọc nguồn + danh mục:
| Nghiệm thu | Ca |
|---|---|
| A1 | Menu.jsx: `NAP_SLUG`, `oChon = [...nhomCo, ...oThe, ...oNap, TAT_CA]` (Nạp đứng ngay sau Thẻ, trước Tất cả); `nhomCo` lọc `NAP_SLUG`; slug khác `THE_SLUG`/`GV_SLUG` |
| A2 | Menu.jsx đọc `goiNapDs(dungCua(cuaGoiNap)…)` + `ndHien('hien.vt.nap')` + `ndHien('hien.menu.nap')`; danh mục có `hien.menu.nap` loại `battat` mặc định `true` |
| A3 | thứ tự gói = thứ tự `/goi-nap` (không sort); không ô radio |
| A4 | Menu.jsx gọi `moNapGoi(g.ma)`; App.jsx truyền đúng `taoDuongDan('napvi', { goi })` |
| A5 | `menu_nap.css` có, 0 màu ngoài demo (thuật toán K9), lớp mới đều tiền tố `mn-nap-` |
| A6 | danh mục: 4 khoá chữ mới sửa được (không `khoaBoi`), `kiemDanhMuc` sạch, đúng chữ mặc định |
Phần 2 (trình duyệt, POS giả `/goi-nap` 3 gói thứ tự cố ý lệch số tiền: 200K thưởng, 100K thưởng, 50K không thưởng; `/menu` có nhóm món + `/hang` có hạng để có ô Thẻ):
- có gói → ô "Nạp tiền" đứng ngay sau "Thẻ thành viên" và trước "Tất cả" (cả `.ct` lẫn `.cm`); chọn ô → URL `/menu/nap-tien`, nhóm có đủ 3 thẻ đúng thứ tự, nhãn "+10.000đ" / "+5.000đ" có, gói 50K KHÔNG nhãn; dòng phụ + dòng nhỏ có;
  "Tất cả": nhóm Nạp đứng SAU nhóm Thẻ (cuối lưới); đang tìm món → không nhóm; lọc nhu cầu → không nhóm.
- ẩn: `/goi-nap` rỗng · `/goi-nap` 500 · `hien.vt.nap` tắt · `hien.menu.nap` tắt (đặt qua kho nội dung của máy giả, khuôn thu_KHGD1/thu_KHND*) → không ô (`.ct`/`.cm`), không nhóm, không chữ lỗi trong Menu.
- bấm Nạp (đã đăng nhập) → `/uudai/vi/nap?goi=1` đúng mã gói được bấm (gói thứ 2 ở danh sách, ma 1) + màn Thanh toán nạp hiện đúng "100.000đ" + POS giả nhận `bao-gia` đúng `{loai:'nap', ma_goi:1}`.
- chưa đăng nhập (máy không token, có `kh_sdt_may`) → bấm Nạp → `/dangnhap?tiep=…nap…` → đăng nhập mật khẩu → về đúng `/uudai/vi/nap?goi=<ma>` + Thanh toán nạp đúng số tiền.
- 360 không tràn ngang: tên gói 40 ký tự + số 10.000.000đ; kiểm `scrollWidth ≤ clientWidth` của Menu và của từng thẻ; ảnh 360/768 vào `so_anh/`.
- Phủ `/uudai/vi` Ưu đãi/Ví không đổi: mở `/uudai/vi?nap=1` vẫn ra bảng chọn gói (luồng cũ không bị chặn — K5).
Đột biến tay `dot_bien_tay.js` (≥ 6): ô trước Thẻ · bỏ `hien.vt.nap` · nhãn thưởng khi vao = tra · đảo thứ tự gói · nút Nạp sai `goi` · hiện nhóm khi đang tìm — mỗi cái ĐỎ ở bài thử, bản gốc XANH.

## Đường song song cần canh
- `oChon` dùng cho `cat-tiles` VÀ `cat-mini` (một nguồn). `chonThe`/`chonNap` cùng rỗng-hoá `loc` + `phan` + thông báo "khongKhop". `NAP_SLUG` thêm vào lọc `nhomCo` như `THE_SLUG`.
- Menu giữ trong cây (ẩn) → `dungCua(cuaGoiNap)` chạy cả khi chưa mở Menu? Menu chỉ vẽ sau `daVaoMenu` → không gọi `/goi-nap` thừa trước đó.
- Mọi luồng hợp lệ vẫn thông: Ưu đãi › Ví › Nạp tiền (bảng chọn gói) không đổi; tìm món / lọc nhu cầu / Giờ vàng / Thẻ thành viên không đổi.
- Phạm vi: Menu.jsx, menu_nap.css, nd/menu.js, App.jsx (một prop), thu_KHNAP2.js, viec/KH-NAP-2/**; `cong_cu/no_chu_cung.txt` chỉ khi K10 đòi (Menu.jsx không thêm chữ cứng).

## Ngân sách
~60 dòng app (Menu.jsx ~35 + CSS ~14 + nd ~8 + App 1) so với ~90 của phiếu; thử ~250.

## Bổ sung sau soát độc lập (agent phụ)
- Menu.jsx phải sửa đủ: dòng `nhomCo` (lọc `NAP_SLUG`), `nhom` (thêm `chonNap ? NAP_SLUG`, nếu không `nhom` rỗng làm nhóm Thẻ hiện lẫn), `loc = []` và `phan = []` khi `chonNap`, `!chonThe` → `!chonThe && !chonNap` ở "khongKhop", `hienThe` cần `chonThe || !nhom` đúng khi chọn Nạp.
- Ô có `khoa: 'menu.nap.ten'`; thẻ / nút gắn `ndDau` cho `menu.nap.ten/phu/nut`; `vt.goi.pos` chỉ dùng với `ndDau` (khoá khoá-POS).
- Thêm ca thử: bấm Nạp ngay từ khối ở "Tất cả"; chọn ô Nạp thì nhóm Thẻ KHÔNG hiện (và chọn ô Thẻ thì nhóm Nạp không hiện).
- `En token`: sprite `p-token` có sẵn ở index.html — giữ; xem ảnh, lạc thì đổi `IcoVe wallet`.
