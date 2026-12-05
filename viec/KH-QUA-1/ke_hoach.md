# KH-QUA-1 — Kế hoạch (CHỜ DUYỆT — việc tiền)

Nguồn đã đọc (bước 2): phiếu; bản hẹn POS `thiet_ke/trao_doi/TRA_LOI_POS_04122026.md` §1.3a (dòng 19–26); `QUYET_DINH_APPKH.md` dòng 65, 236–238;
demo `app_kh_demo.html` CSS 308–324, 574–610, HTML 2339 (lối vào ở Ví), 2467–2511 (màn `#giftcard`); code: `src/datDon.js` (dongGui 22–27, thanDatDon 49–53,
dungViCho 177, thamTaoMaMoi 266–271, laDonChiNap 275, buocTienTrinh 328–349, monDatLai 351–363, khoaGui 378–385), `src/gio.js` (laNap 17, coDoUong 66,
trangThaiDong 121–139), `src/pages/ThanhToan.jsx` (chế độ nạp 52–60, 73, 96, 119, 259, 306, KhoiNap 347–376), `src/App.jsx` (đọc `?ma=` 66–76, 99, 193–197, 255–290),
`src/luongDangNhap.js` 8–11, `src/maBill.js`, `src/viTien.js`, `src/pages/ViTien.jsx`, `src/pages/TheoDoiDon.jsx` 56–57, 170–195, `src/api.js` 50–56, 108–150,
`src/duongDan.js`, `src/noiDung/manNhom.js`, `src/kiemKhop/canTuPos.js`, `kiem_tra_truoc_khi_giao.js` 153, `HOP_DONG_CAU_NOI_IOS.md` §2, §6.

## 0. Tóm tắt một câu
Dùng lại TRỌN khuôn "Thanh toán nạp" (một dòng, không giỏ, chỉ QR, `guiDonAnToan` + bản ghi `kh_don_gui`) cho dòng `{ loai: "gift", ma_menh_gia }`; một màn
"Thẻ quà tặng" (mệnh giá + Thẻ đã mua + Chia sẻ) chép demo; một khối "Nhập mã thẻ quà" dùng chung cho Ví và `/nhanqua`.

## 1. Đường dẫn mới (`src/duongDan.js`)
| trang | mau | tab | canDN | cha | tv |
|---|---|---|---|---|---|
| `thequa` | `/uudai/thequa` | uudai | **không** (vãng lai xem mệnh giá — CLAUDE.md §10) | `/uudai/vi` | — |
| `thanhtoanqua` | `/uudai/thequa/mua` | uudai | có | `/uudai/thequa` | `{ menh: null }` |
| `nhanqua` | `/nhanqua` | uudai | **không** (khách thấy "Bạn được tặng thẻ quà" trước, bấm mới đăng nhập) | `/uudai/vi` | — (mã KHÔNG nằm trong đường dẫn chuẩn) |

## 2. Từng phần — phương án A / B (chọn in đậm)

### 2.1 Thân đơn mua (A2) — `src/datDon.js`, `src/gio.js`
- **A (chọn):** `gio.js`: `laQua = (d) => d.loai === 'gift'`, `dongQuaTuDuongDan({ menh })` (khuôn `dongNapTuDuongDan`); `coDoUong` loại thêm dòng quà;
  `trangThaiDong` nhánh quà đối chiếu danh sách `GET /gift-card` (như nhánh nạp với `dsGoi`). `datDon.js`: `dongGui` nhánh `{ loai: 'gift', ma_menh_gia }` (KHÔNG
  `so_luong` — App bán 1 thẻ / đơn, demo không có ô số lượng); `dungViCho` thêm `laQua` (→ luôn `qr`); `laDonChiQua`; `thamTaoMaMoi` nhánh quà → `thanhtoanqua`;
  `monDatLai` không đếm dòng quà là "không còn bán"; `buocTienTrinh(…, { chiQua })` hai bước "Chờ thanh toán" → "Thẻ quà sẵn sàng".
  ThanhToan chế độ quà dùng `KHONG_MA` (không `ma_giam`, không `vouchers`) — CÙNG chỗ với thẻ / nạp (dòng 73). ~30 dòng, 2 tệp.
  Rủi ro: `gio.js` NGOÀI Phạm vi → **C1**.
- B: ThanhToan tự bỏ qua `duocThanhToan` / `chanDatGio` khi chế độ quà (không đụng `gio.js`). ~15 dòng nhưng tách quy tắc ra hai chỗ (trái LUAT §1.4 "mỗi quy tắc một chỗ"),
  và dòng quà vẫn bị `coDoUong` coi là đồ uống ở chỗ khác. Loại.

### 2.2 Thanh toán thẻ quà — `src/pages/ThanhToan.jsx`
- **A (chọn):** prop `qua` (dòng quà từ đường dẫn; `undefined` = không phải chế độ quà) đi CÙNG các nhánh `cheDoNap` hiện có: `gio = [qua]`, `tuy = KHONG_MA`, khung
  `KhoiQua` (chép `KhoiNap`: tên mệnh giá, "Người nhận được X" = `vao_tk` NGUYÊN POS, chỉ QR, dòng khoá "Thẻ quà chỉ trả bằng chuyển khoản QR", bảng tiền
  `tam_tinh` / `tong` của báo giá). Không hiện công tắc ví, ô mã, điểm. Nút phụ "Về Thẻ quà tặng" khi lỗi / không bán. `GET /gift-card` gọi MỚI khi mở (như `/goi-nap`).
  ~35 dòng. Gộp hai cờ `cheDoNap || cheDoQua` thành `motDong` ở các chỗ chỉ đọc cờ để không nhân đôi điều kiện.
- B: màn riêng `ThanhToanQua.jsx` chép ThanhToan rút gọn. ~150 dòng + đường song song thứ hai của luật gửi đơn (đúng thứ phiếu cấm "đường tắt"). Loại.

### 2.3 Màn Thẻ quà tặng — `src/pages/TheQua.jsx` (mới), `src/giaoDien/the_qua.css` (mới)
- **A (chọn):** chép demo `#giftcard`: topbar "Thẻ quà tặng" · `giftcard-hero` (chữ `gc.t`, `gc.s` — khoá theo `data-cms` demo) · "Chọn mệnh giá" `denom-grid` từ
  `menh_gia[]` (ô hiện `ten`; dưới tên "Khách trả X · Người nhận Y" khi hai số khác — NGUYÊN số POS, không tự tính khuyến mãi) · nút "Mua & Tặng ngay" → `thanhtoanqua?menh=`
  (vãng lai: đường dẫn canDN tự đưa qua Đăng nhập rồi quay lại) · "Thẻ đã mua" (chỉ khi đăng nhập; `GET /gift-card/da-mua`): khuôn `giftcard-received` — mệnh giá,
  ngày mua, trạng thái (4 chữ), hạn nhận; `chua_nhap`: hiện `ma_the` + nút **Chia sẻ**; trạng thái khác: hiện `ma_the` NGUYÊN như POS trả (đã che). Khối có `hien.gc.mua`,
  `hien.gc.daMua`. Màn tự ẩn (về `/uudai/vi`) khi `GET /gift-card` lỗi 404 / rỗng (POS chưa bật); lỗi khác → `KhungLoi` thử lại. ~130 dòng JSX + ~25 dòng CSS (chép demo).
- B: nhét vào ViTien.jsx bằng bảng nổi. ViTien đã 121 dòng, trộn hai việc. Loại.
- Khác demo (ghi `doi_chieu_demo.md`): bỏ ô "Số điện thoại người nhận" (phiếu mục 2: tặng bằng link Chia sẻ); "Thẻ tôi đã nhận" + nút "Đổi" thay bằng "Thẻ đã mua" +
  khối Nhập mã (phiếu mục 2–3; POS không có cửa "thẻ đã nhận" — lý do (a)); mệnh giá mẫu 100K/200K/500K/1M thay bằng `menh_gia[]` (lý do (b)).

### 2.4 Nhập mã + link `/nhanqua` (A4) — `src/components/NhapMaQua.jsx` (mới), `src/App.jsx`, `src/viTien.js`
- Đọc link (App.jsx, lúc nạp tệp — CÙNG chỗ đọc mã hoá đơn): đường dẫn là `/nhanqua` → mã đi vào `MA_QUA_TU_LINK` (KHÔNG vào `MA_TU_LINK` của mã bill), `replaceState`
  thay địa chỉ bằng `/nhanqua` (bỏ `ma`, giữ tham số khác) NGAY; đường dẫn khác giữ nguyên luật mã bill. Mã giữ trong **state của App (bộ nhớ trang)** — y như mã bill
  (`maCho`): sống qua Đăng nhập / Đăng ký / hết phiên 401, mất khi tải lại trang; KHÔNG localStorage, KHÔNG sessionStorage (**C3**).
- Hàm thuần ở `viTien.js`: `chuanHoaMaQua(s)` (cắt khoảng trắng; dạng chưa chốt → **P3**, mặc định `^[A-Za-z0-9-]{4,64}$`, giữ chữ hoa / thường), `linkNhanQua(ma)`
  = `https://tuquyduong.com/nhanqua?ma=<encodeURIComponent>` (một hằng `GOC_LINK` — không dùng `location.origin` vì trong App iPhone origin là `capacitor://`),
  `docTheDaMua(dl)`, `menhGiaDs(dl)`, `chiaSeQua({ chu, url }, nav)` (xem 2.5), `ketQuaNhap(e, daChuaRo)` (luật mục 4 dưới).
- `NhapMaQua` (dùng ở Ví và màn `nhanqua`): ô mã (`maSan` điền sẵn) + nút "Nhận". Vãng lai: thay nút bằng "Đăng nhập để nhận" → `/dangnhap?tiep=/nhanqua`
  (`dichSauDangNhap` trả `tiep` vì mã quà KHÔNG phải `maCho`). Chỉ gửi khi khách BẤM (không tự gửi lúc mở link, kể cả sau đăng nhập).
  Gửi qua `khoaGui(f)` của datDon.js (một lần bấm = một yêu cầu; nút `disabled` khi đang gửi). Thành công → "Đã cộng X vào tài khoản" với X = `vao_tk` NGUYÊN POS +
  `lamMoi([cuaToi])` (số dư) + nạp lại trang 1 `/vi`; xoá mã khỏi state.
- **Luật lỗi (phiếu mục 3–4):** `GIFT_KHONG_CO` / `GIFT_HET_HAN` / `QUA_NHIEU_LAN` → câu danh mục `gc.loi.<MÃ>` (sửa được ở /admin), nút mở lại;
  `MANG_LOI` / 5xx / 200 thiếu `success` = "chưa rõ" → câu "Chưa rõ đã nhận chưa — xem số dư, hoặc bấm Nhận lại", **KHÔNG tự gửi lại**, ghi cờ `chuaRo = ma` trong
  state của khối; `GIFT_DA_NHAP` khi `chuaRo === ma` (lần trước của CHÍNH khách này trên trang này chưa rõ) → "Thẻ đã được nhận vào tài khoản" (KHÔNG ghi số tiền
  — App không biết chắc) + tải lại số dư; `GIFT_DA_NHAP` khi không có lần chưa rõ → câu `gc.loi.GIFT_DA_NHAP` ("Mã này đã được dùng"). 401 → đường chung api.js
  (về chế độ khách; mã vẫn trong state App để nhận sau). Chế độ sửa /admin: api.js đã chặn mọi lệnh ghi (`CHE_DO_SUA`) — không thêm gì.
- B: đưa `/nhanqua` vào `canDN` (đăng nhập ngay khi mở link). Ít hơn ~10 dòng nhưng người nhận thấy màn Đăng nhập trống không lý do, và `DangNhap.jsx` (ngoài
  Phạm vi) không có chỗ báo "bạn được tặng thẻ". Loại.

### 2.5 Chia sẻ (A3)
- `chiaSeQua({ chu, url }, nav = globalThis.navigator)`: (1) cầu nối iPhone — **v1 không có hàm chia sẻ, `src/iphone.js` chưa có** → bỏ qua (Phát hiện, đề xuất hàm v2);
  (2) `nav.share({ text: chu, url })` — khách huỷ (`AbortError`) → trả `'huy'`, KHÔNG rơi xuống sao chép; lỗi khác → (3); (3) `nav.clipboard.writeText(chu + ' ' + url)` →
  "Đã sao chép"; (4) không có cả hai → hiện ô chữ chọn sẵn để khách tự sao chép. Câu `gc.chiaSe.chu` ("Tặng bạn thẻ quà {menhGia} của Tứ Quý Đường — bấm link để nhận:")
  sửa được ở /admin. Không gửi gì về máy chủ.
- B: chỉ `navigator.share`. Zalo trên Android cũ / máy tính không có → khách bế tắc. Loại.

### 2.6 Ví (A5) — `src/viTien.js`, `src/pages/ViTien.jsx`, `src/pages/UuDai.jsx`
- `NHAN.gift_card = 'vt.loai.gift_card'` ("Nhận thẻ quà tặng"); dòng `+` theo `so_tien` POS (đã có lớp `vao`). ~2 dòng.
- ViTien: thêm hàng `menu-item` "Thẻ quà tặng — Tặng, nhận và dùng thẻ quà" ở đầu màn (đúng demo dòng 2339) → `/uudai/thequa`; khối `NhapMaQua` dưới phần số dư
  (khối `hien.vt.nhapQua`). Cả hai ẩn khi `GET /gift-card` rỗng / lỗi (POS chưa bật — phiếu mục 6). ~10 dòng.
- UuDai: không thêm ô mới (Ưu đãi đã có ô Ví → Ví có lối vào; demo không có lối Ưu đãi → Thẻ quà riêng). Phiếu "từ Ưu đãi / Ví theo demo" → đi qua Ví. (Nếu chủ quán muốn
  ô riêng ở Ưu đãi → C2.)

### 2.7 Theo dõi đơn của đơn chỉ thẻ quà — `src/pages/TheoDoiDon.jsx` (NGOÀI Phạm vi → **C1**)
- Sau khi trả QR, `xongDatDon` mở `/don/<mã>` (App.jsx 255). Hiện tại đơn chỉ quà sẽ rơi vào nhánh đồ uống: 4 bước "Đang pha chế / Ra quầy", số đơn ra quầy, nút Gọi quán —
  SAI cho khách đã trả tiền. Cần: `chiQua = laDonChiQua(don)` → 2 bước (`buocTienTrinh` chiQua), ẩn số đơn / pha chế như nạp, khi `xong` hiện nút "Xem thẻ đã mua" →
  `/uudai/thequa` (Chia sẻ ở đó); dòng món trong chi tiết (TheoDoiDon.jsx 192–200 chỉ rẽ `the` / `nap`, dòng quà rơi vào khuôn đồ uống `{ten} ×{so_luong}` + biểu tượng
  gói hàng) thêm nhánh `gift` như nhánh `nap` (biểu tượng quà, chỉ `ten`). ~18 dòng. Phụ thuộc **P1** (`loai` của dòng quà trong `GET /don/:ma`).
- `src/pages/Don.jsx` dòng 65 (Chi tiết đơn ở Lịch sử) cũng chỉ rẽ `nap`: dòng quà hiện `{so_luong} × {ten}` — App không gửi `so_luong` → có thể ra " × Tên".
  Ngoài Phạm vi → **C1** (sửa 1 dòng: `m.loai === 'nap' || m.loai === 'gift'`).

### 2.8 Hợp đồng / kiểm (A1, A6) — `src/api.js`, `kiem_tra_truoc_khi_giao.js`, `src/kiemKhop/canTuPos.js`
- api.js: `layTheQua = () => goi('GET', '/gift-card')` · `layTheDaMua = () => goi('GET', '/gift-card/da-mua')` · `nhapTheQua = (ma) => goi('POST', '/gift-card/nhap', { ma })`
  (viết thẳng; `/gift-card` KHÔNG vào `CUA_CONG_KHAI` — gửi token khi có là an toàn với cả hai cách POS làm, **P2**).
- `DA_HEN_POS` thêm 3 cửa (chỉ thêm). `canTuPos.js` 3 dòng `co: false, khi: T, viec_pos: 'QUA-TANG-1'` (+ dòng `vi` loại `gift_card` ghi ở `truong` mô tả).
- Nội dung: mọi chữ mới trong `src/noiDung/nd/viTien.js` (tệp của nhóm Ví — không sửa `nd/index.js`), các nhóm `man` mới: "Thẻ quà tặng", "Nhận thẻ quà",
  "Thanh toán thẻ quà", "Đã mua thẻ quà (Theo dõi đơn chỉ thẻ quà)"; khối `hien.gc.mua`, `hien.gc.daMua`, `hien.vt.nhapQua`, `hien.vt.theQua`; `manNhom.js` gắn 3 tuyến mới
  + nhóm mới vào `vi`, `theodoi`. Phần POS (tên mệnh giá, số tiền, mã thẻ, trạng thái từ POS) gắn `data-nd-khoa` (🔒 "Lấy từ POS").
- K10: tệp mới 0 chữ Việt viết thẳng; tệp cũ không tăng.

## 3. Ngân sách
| Tệp | ước lượng |
|---|---|
| datDon.js +22 · gio.js +8 · viTien.js +45 · api.js +3 · duongDan.js +3 · App.jsx +25 | 106 |
| ThanhToan.jsx +38 · TheoDoiDon.jsx +18 · Don.jsx +1 · ViTien.jsx +10 | 67 |
| TheQua.jsx ~130 · NhapMaQua.jsx ~70 · the_qua.css ~25 | 225 |
| nd/viTien.js ~70 mục · manNhom +4 · canTuPos +4 · kiem_tra +1 | ~80 |
| **Code** | **~480** (≤ 600 = 1,5 × 400; danh mục nội dung chiếm ~70 — bắt buộc theo §11) |
| `cong_cu/thu_KHQUA1.js` | ~450 |

## 4. Ca thử — ánh xạ 1-1 với Nghiệm thu (bài `cong_cu/thu_KHQUA1.js`; phần 1 chạy cả `KHONG_TRINH_DUYET=1`, phần 2 Chromium + POS giả dựng từ bản hẹn)
| Nghiệm thu | Ca (phần 1 = thuần / đọc nguồn · phần 2 = trình duyệt) |
|---|---|
| A1 | 1.1 api.js có đúng 3 lời gọi viết thẳng `GET /gift-card`, `GET /gift-card/da-mua`, `POST /gift-card/nhap {ma}` · 1.2 `DA_HEN_POS` có 3 cửa, các cửa cũ còn nguyên |
| A2 | 1.3 `thanDatDon([qua], KHONG_MA, {cachTra:'vi'})` → `cach_tra:'qr'`, không `pin`, không `ma_giam`, không `vouchers`, `mon` = `[{loai:'gift',ma_menh_gia}]` đúng 2 khoá · 1.4 `dungViCho([qua], true) === false` · 1.5 `coDoUong([qua]) === false` (mua ngoài giờ) · 1.6 `thamTaoMaMoi` bản ghi quà → `thanhtoanqua` · 1.7 `monDatLai` không đếm dòng quà · 2.1 Thanh toán thẻ quà: thân `POST /don` POS giả nhận đúng như 1.3, KHÔNG có công tắc ví / ô mã / điểm trên màn · 2.2 công tắc nhớ `kh_dung_vi` BẬT + số dư đủ vẫn gửi `qr` |
| A3 | 1.8 `chiaSeQua`: có share → gọi share đúng `{text,url}`, không sao chép · 1.9 share ném `AbortError` → `'huy'`, không sao chép · 1.10 không share → clipboard đúng chuỗi · 1.11 không cả hai → `'tu_chep'` · 1.12 `linkNhanQua` đúng dạng + mã được mã hoá · 2.3 Thẻ đã mua: `chua_nhap` có mã + nút Chia sẻ; `da_nhap` hiện mã che NGUYÊN như POS, KHÔNG nút; `het_han` / `da_huy` đúng chữ trạng thái, KHÔNG nút; hạn nhận đúng chuỗi POS · 1.21 có `window.Capacitor` giả mà chưa có `iphone.js` → vẫn đi `navigator.share` |
| A4 | 2.4 mở `/nhanqua?ma=ABC123` → thanh địa chỉ `/nhanqua` (không `ma`) trước lần vẽ đầu · 2.5 localStorage + sessionStorage KHÔNG chứa `ABC123` (quét mọi khoá) · 2.6 vãng lai: không có `POST /gift-card/nhap` nào; bấm "Đăng nhập để nhận" → đăng nhập → về `/nhanqua`, ô điền sẵn `ABC123`, vẫn 0 yêu cầu nhập tới khi bấm "Nhận" · 2.7 bấm "Nhận" hai lần liền → POS giả đếm đúng 1 · 2.8 mỗi mã lỗi `GIFT_KHONG_CO` / `GIFT_DA_NHAP` / `GIFT_HET_HAN` / `QUA_NHIEU_LAN` hiện đúng câu danh mục · 2.9 mất mạng → câu "chưa rõ", POS giả đếm 1 (không tự gửi lại); bấm lại → POS trả `GIFT_DA_NHAP` → "đã được nhận" + `GET /toi` được gọi lại · 2.10 thành công → "Đã cộng X" với X = `vao_tk` POS giả (cố ý khác `menh_gia`) + số dư mới · 1.13 link `/uudai?ma=…` (mã bill) vẫn như cũ (hồi quy) · 1.14 `docDuongDan('/nhanqua?ma=x').chuan === '/nhanqua'` |
| A5 | 1.15 `nhanLoaiVi('gift_card') === 'vt.loai.gift_card'`, mục danh mục tồn tại · 2.11 dòng `gift_card` ở Ví hiện "Nhận thẻ quà tặng" dấu + |
| A6 | 1.16 `CAN_TU_POS` có 3 cửa `co:false` (bài `thu_KHKHOP1` vẫn xanh) |
| 2.7 Theo dõi đơn | 1.18 `buocTienTrinh('cho_tra'/'xong', {chiQua:true})` đúng 2 bước, `xong` mới tích · 1.19 `laDonChiQua` · 2.16 Theo dõi đơn chỉ quà (POS giả `loai:'gift'`): không "Đang pha chế", không số đơn ra quầy, `xong` có nút "Xem thẻ đã mua"; dòng món không có "×" · 2.17 Chi tiết đơn ở Lịch sử: dòng quà không có " × " |
| mục 5 (song song) | 1.20 bản ghi `kh_don_gui` chưa rõ có dòng quà → `thamTaoMaMoi` về `thanhtoanqua?menh=` · 2.18 Thanh toán đồ uống khi bản ghi chưa rõ là đơn quà: hiện tên mệnh giá, chặn đặt mới · 2.19 đăng xuất → mã quà từ link bị xoá (vào lại `/nhanqua` ô trống) · 2.20 401 khi bấm Nhận → về chế độ khách, đăng nhập lại về `/nhanqua` vẫn còn mã, chưa gửi |
| A7 | 2.12 chụp 390×844 / 360 / 430 màn Thẻ quà + Ví (lối vào) — lưu `so_anh/`; ca tự động chỉ canh không tràn ngang (`scrollWidth ≤ clientWidth`). So mắt + `doi_chieu_demo.md` làm tay |
| §11 | 1.17 `kiemDanhMuc` xanh; mọi khoá mới có `data-nd` / `data-nd-khoa` trên màn (2.13); `thu_KHADMIN2` xanh với 3 tuyến mới |
| phiếu mục 6 | 2.14 `GET /gift-card` trả 404 → Ví không có lối vào / khối nhập, mở thẳng `/uudai/thequa` về `/uudai/vi` · 2.15 trả `menh_gia: []` → như trên |

**Đỏ trên gốc:** mọi ca trên đỏ (chưa có cửa / hàm / màn). Ca hồi quy 1.13 xanh trên gốc — nằm trong bài MỚI nên không cần `## Bài thử cũ sửa`.

**Đột biến (K2, `dot_bien.py`, ≥ 8, mỗi cái phải ĐỎ, đối chứng XANH):**
`VS-qua-tra-vi` (dungViCho bỏ laQua) · `VS-qua-ma-giam` (chế độ quà dùng `tuy` có maGiam) · `VS-qua-gui-lai` (lỗi mạng tự gọi lại nhapTheQua) ·
`BV-qua-giu-ma-dia-chi` (bỏ replaceState) · `VS-qua-luu-may` (ghi mã vào localStorage) · `VS-qua-tu-nhap` (useEffect tự gửi khi có maSan) ·
`VS-qua-tu-tinh` ("Đã cộng" dùng menh_gia thay vao_tk) · `VS-qua-hien-ma-du` (thẻ đã nhập vẫn hiện nút Chia sẻ / ghép mã đủ) ·
`BV-qua-khoa-gui` (bỏ khoaGui → hai yêu cầu) · `VS-qua-da-nhap-luon` (GIFT_DA_NHAP luôn coi là đã nhận, kể cả không có lần chưa rõ) ·
`VS-qua-ma-bill` (`/nhanqua?ma=` đi vào MA_TU_LINK) · `VS-qua-theo-doi` (TheoDoiDon bỏ `chiQua` → 4 bước pha chế) ·
`BV-qua-dang-xuat` (dangXuat không xoá mã quà).

**K5 — đường hợp lệ KHÔNG bị chặn:** mua QR mệnh giá có khuyến mãi (khach_tra ≠ vao_tk) ngoài giờ mở cửa · nhập đúng mã lần đầu · nhập mã thường gõ tay ở Ví (không link) ·
đơn đồ uống / thẻ hạng / nạp vẫn như cũ (bài thu_KHNAP1, thu_KHTHE2, thu_KHMUA1c xanh) · mã hoá đơn `?ma=` trên đường dẫn khác vẫn nhận điểm.

## 5. Đường song song phải canh
1. Mã bill `?ma=` (App.jsx 66–76) — tách theo đường dẫn, không đổi hành vi cũ.
2. Bản ghi "chưa rõ" `kh_don_gui` có dòng quà → Thanh toán đồ uống / nạp / thẻ đọc tên dòng (`tenGui`) không vỡ; "Tạo mã mới" về đúng màn quà.
3. Đổi khách / đăng xuất: mã quà trong state App → `dangXuat` xoá (như `maCho`); 401 giữ.
4. Chế độ sửa /admin: `POST /gift-card/nhap` bị api.js chặn sẵn; đơn mua bị chặn sẵn (`/don`).
5. Hai tab: nhập mã ở tab A thành công, tab B bấm Nhận → `GIFT_DA_NHAP` không có lần chưa rõ ở tab B → "Mã đã được dùng" (đúng — không bịa "đã cộng").
6. Lịch sử đơn / Chi tiết đơn (`Don.jsx`, `HoaDonKhach`) hiện dòng quà bằng `ten` POS — chỉ đọc, không đổi — SAI: `Don.jsx` 65 cần nhánh quà (2.7, C1); `HoaDonKhach` đọc `hoa_don[]` của POS, không rẽ theo loại — không đổi.
7. `ThanhToan.jsx` 96 `canGoi` chỉ tải `/goi-nap` khi bản ghi chưa rõ có dòng nạp → thêm: bản ghi có dòng quà thì tải `GET /gift-card` để `tenGui` (206–207) có tên mệnh giá.
8. `ThanhToan.jsx` 143 `laLoiThe || laLoiNap` khoá nút + nút về: dòng quà chưa có mã riêng (P5) → mặc định mọi 4xx có `code` ở chế độ quà khoá nút + nút "Về Thẻ quà tặng".

## 6. Rủi ro tiền
- App không giữ / tính tiền: mọi số (`khach_tra`, `vao_tk`, `tong`, `so_du_vi`) NGUYÊN POS; ca 2.10 + VS-qua-tu-tinh canh.
- Mua hai lần: dùng nguyên `khoaGui` + `kh_don_gui` của đơn nạp (khoá gửi, gửi lại cùng thân, chặn đặt mới khi chưa rõ).
- Nhập mã: không có khoá gửi trong hợp đồng → an toàn nhờ POS (mã chỉ vào một lần) + App không tự gửi lại; "đã nhận" chỉ khi có lần chưa rõ của chính trang.

## 7. Câu hỏi
**Cho chat App KH / chủ quán**
- **C1 (CHẶN bắt đầu code) — Phạm vi thiếu 3 tệp:** `src/gio.js` (quy tắc dòng giỏ: `laQua`, `coDoUong`, `trangThaiDong` — 2.1) và `src/pages/TheoDoiDon.jsx`
  (đơn chỉ thẻ quà sau khi trả QR đang rơi vào 4 bước pha chế + số đơn ra quầy — 2.7), `src/pages/Don.jsx` (1 dòng — 2.7). Xin thêm cả ba vào `## Phạm vi`.
- **C5 (CHẶN nghiệm thu A3) — A3 đòi 3 đường Chia sẻ (cầu nối / share / sao chép), nhưng cầu nối iPhone v1 KHÔNG có hàm chia sẻ** (`HOP_DONG_CAU_NOI_IOS.md` §2, §6)
  và `src/iphone.js` chưa có trên nhánh. Đề nghị A3 = share + sao chép (+ ô tự chép); đường cầu nối ghi "chưa có hàm — chờ cầu nối v2" (thư cho kho iPhone).
  Không tự viết lời gọi `window.Capacitor` (hợp đồng cầu nối cấm ngoài `iphone.js`).
- C2 Lối vào: chỉ từ Ví (đúng demo, dòng 2339) — hay thêm ô riêng ở Ưu đãi? Mặc định: chỉ Ví.
- C3 Mã từ link giữ ở bộ nhớ trang (như mã hoá đơn; mất khi tải lại trang) — phiếu ghi "bộ nhớ phiên". Mặc định: bộ nhớ trang (không sessionStorage) — an toàn hơn
  cho mã mang tiền trên máy dùng chung. Đổi sang sessionStorage nếu chủ quán muốn sống qua tải lại.
- C4 `GIFT_DA_NHAP` sau lần "chưa rõ": App báo "Thẻ đã được nhận vào tài khoản" KHÔNG kèm số tiền (không biết chắc) + hiện số dư mới. Đồng ý?

**Cho POS (chat App KH chuyển — App không sửa `thiet_ke/`)** — mặc định an toàn ghi kèm, không chặn code:
- P1 `GET /don/:ma` và `GET /don`: dòng thẻ quà trong `mon[]` có `loai: "gift"` (như `nap`)? `ten` là tên mệnh giá? `tien_trinh` sau khi tiền về là `xong` ngay (như nạp)?
  Mặc định: nhận `loai === 'gift'`; khác thì Theo dõi đơn rơi về khuôn chung.
- P2 `GET /gift-card` có cần token không (bản hẹn không ghi)? Mặc định: gửi token khi có, không vào `CUA_CONG_KHAI` (đúng cả hai cách).
- P3 Dạng mã thẻ (`ma_the`): ký tự, độ dài, có phân biệt hoa / thường? Mặc định: cắt khoảng trắng, `[A-Za-z0-9-]{4,64}`, gửi nguyên.
- P4 `ma` của mệnh giá là số hay chuỗi? `so_luong` bỏ trống = 1? Mặc định: gửi nguyên kiểu POS trả, không gửi `so_luong`.
- P5 Mã lỗi riêng của dòng quà ở `/gio/bao-gia`, `/don` (kiểu `GOI_NAP_KHONG_CO`, `NAP_KHONG_GOP`)? Mặc định: hiện nguyên `error` POS + nút về Thẻ quà.
- P6 Khách bấm Nhận lại đúng mã mình vừa nhận (mất mạng lần trước): POS trả `GIFT_DA_NHAP` như người khác nhập? Đề nghị POS trả thêm `cua_ban: true` (hoặc 200 lặp lại) để App
  báo đúng số tiền — không chặn việc này.
- P7 (cũng dùng cho ca 2.3) `mua_luc`, `het_han_nhap` là giờ VN `YYYY-MM-DDTHH:mm:ss` như mọi giờ POS? `GET /vi` dòng `gift_card` có `ma_don` / `ghi_chu` gì? Mặc định: hiện chuỗi qua `dinhDangNgay`.

## 8. Soát kế hoạch (agent phụ chỉ đọc, 05.12)
Lần 1: CẦN SỬA, 5 điểm. Đã sửa cả 5 trong bản này:
(1) thêm ca thử và đột biến cho Theo dõi đơn chỉ quà (1.18–1.19, 2.16, `VS-qua-theo-doi`);
(2) dòng quà ở TheoDoiDon.jsx 192 và Don.jsx 65 đưa vào mục 2.7 và câu C1;
(3) đường cầu nối của A3 đưa vào câu C5;
(4) thêm ca cho `het_han` / `da_huy`, bản ghi chưa rõ có dòng quà, đăng xuất, lỗi 401 (2.3, 1.20, 2.18–2.20, `BV-qua-dang-xuat`);
(5) `canGoi` ở ThanhToan.jsx 96 đưa vào mục 5 ý 7.
Tệp ngoài Phạm vi: chỉ có 3 tệp, đã xin ở câu C1. Không có cách nào ngắn hơn đáng kể; ngân sách ~480 dòng, dưới mức 600.

## 9. Bản 3 (phiếu 05.12 15:45 — "BẢN 3 LÀ CHUẨN") — phạm vi mới
Việc thường trên nền bản 2 đã duyệt (không đổi đường tiền: App vẫn không tự tính, vẫn chỉ QR, không lưu mã). Chọn phương án ít dòng nhất cho từng chỗ:
| Mục | A (chọn) | B (bỏ) |
|---|---|---|
| P2 cửa công khai | thêm `'/gift-card'` vào `CUA_CONG_KHAI` (`src/api.js`, 1 dòng) — so khớp đúng bằng `includes`, nên `/gift-card/da-mua`, `/gift-card/nhap` vẫn gửi phiên | danh sách cửa theo tiền tố — dễ mở nhầm cửa có phiên |
| P3 gợi ý dạng | đổi chữ `gc.nhap.o` → `XXXX-XXXX-XXXX` (danh mục, sửa được ở /admin); `chuanHoaMaQua` giữ (POS tự bỏ gạch, không phân biệt hoa thường) | tự chèn gạch khi gõ — thêm code, POS đã tự chuẩn hoá |
| P5 3 mã lỗi đơn quà | `MA_LOI_DON_QUA` (`viTien.js`) + `chuLoiQua` (`ThanhToan.jsx`) đổi lời POS thành `gc.loi.<MÃ>` ở CẢ nhánh `/don` (xuLyLoi) lẫn `/gio/bao-gia` (KhoiNap `loi`); khoá nút; nút "Về Thẻ quà tặng" ở màn thẻ quà (ở màn đồ uống — gửi lại đơn quà chưa rõ — nút "Về giỏ" như đơn nạp; nhánh P5 chạy ở MỌI chế độ, sửa sau soát bản 3 vòng 1) | nhánh riêng cho từng mã — trùng nhánh "4xx có code" |
| P6 da_nhap_truoc | `ketQuaNhap` đọc `da_nhap_truoc` → `da_nhan` (kèm số POS); bỏ tham số / ref `chuaRo`; 409 `GIFT_DA_NHAP`, `GIFT_DA_HUY` vào `MA_LOI_QUA` | giữ cờ chuaRo song song — phiếu bảo bỏ |
| UI | `TheQua.jsx` + `the_qua.css`: biểu tượng quà `Med ten="gift"` + nhãn `.pill` "Khuyến mãi" khi `vao > tra` (nhãn, không tính tiền); `maHienThe` che mã khác `chua_nhap`; chip `gc.chip.<trạng thái>`; câu `gc.daMua.giuKin`; "Đã cộng X · số dư mới Y" (`gc.nhan.xongSoDu`, `so_du_vi` POS) | vẽ thẻ mới không có trong demo — K9 chặn |
Khoá danh mục mới / đổi (đều sửa được ở /admin, màn Thẻ quà tặng / Nhận thẻ quà / Thanh toán thẻ quà đã gắn ở `manNhom.js`): `gc.menh.km`, `gc.daMua.giuKin`, `gc.chip.chua_nhap|da_nhap|het_han|da_huy` (thay `gc.tt.*`),
`gc.nhan.xongSoDu`, `gc.nhan.daNhanSo`, `gc.loi.GIFT_DA_HUY`, `gc.loi.GIFT_KHONG_BAN`, `gc.loi.GIFT_KM_HET_LUOT`, `gc.loi.GIFT_TRA_TIEN_THAT`; đổi chữ `gc.loi.GIFT_DA_NHAP`, `gc.nhan.daNhan`, `gc.the.mua`, `gc.the.han`, `gc.nhap.o`.
Ca thử mới / sửa (bài `cong_cu/thu_KHQUA1.js`): A1 P2 (thuần) + P2 GET /gift-card không Authorization, /da-mua có (Chromium); P6 `da_nhap_truoc` → da_nhan (thuần + Chromium "Thẻ này đã được nhận… (120.000đ)");
P6 409 sau chưa rõ → "Mã này đã được dùng"; 5 mã lỗi (thêm `GIFT_DA_HUY`); P5 bao-gia `GIFT_KM_HET_LUOT` + POST /don `GIFT_KHONG_BAN` → câu danh mục, khoá, "Về Thẻ quà tặng"; UI chip / mã che / nhãn Khuyến mãi / câu giữ kín / số dư mới.
Đột biến: bỏ `VS-qua-da-nhap-luon`; thêm `VS-qua-da-nhap-cua-minh`, `VS-qua-bo-da-nhap-truoc`, `VS-qua-da-huy`, `BV-qua-cong-khai`, `BV-qua-loi-don`, `VS-qua-ma-khong-che`; sửa chuỗi `VS-qua-gui-lai`, `VS-qua-tu-tinh`.
K5: mọi ca bản 2 giữ (K5 GIA_DA_DOI / QUA_NHIEU_LAN / NGOAI_GIO / CHUA_CO_PIN ở thẻ quà); mã ngoài `MA_LOI_DON_QUA` vẫn hiện lời POS (ca "mục 5 ý 8").
