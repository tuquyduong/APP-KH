# KH-CHU-MA-1 — trạng thái

## Đồng bộ nhánh (bước 1)
- Nhánh `viec/KH-CHU-MA-1`; `git fetch origin viec/KH-CHU-MA-1`: HEAD = FETCH_HEAD = `f699931` (cây sạch, không phải kéo).
- `git log --oneline -3` lúc mở phiên:
  ```
  f699931 PHIEU: KH-CHU-MA-1
  0393fdd TIEN-DO: mo lan A (chu quan 03.12 13:02, thu POS 03122026): KH-CAI-1 + KH-THU-2 + KH-CHU-MA-1 + KH-SUA-2 (Sonnet), KH-UI-4 (Opus); quyet dinh 03.12
  c9bcaf1 TIEN-DO: mo KH-IOS-WEB-4 (Sonnet: chua vung tai tho phia tren trong App iPhone - bien CSS --an-tren, web khong doi; gop toi CN 06.12 cung WEB-1); quyet dinh 03.12
  ```
- Commit `PHIEU: KH-CHU-MA-1` = `f699931` (mốc của cổng `tinh` / `chay`).
- Người gác chặn lệnh nhắc "TOKEN" / "process.env" trong tệp bài thử chưa commit (B-BIMAT-CHU), chặn `sed -i` (dùng Edit), chặn lệnh ghép nhiều bước có chạy script (B-PHANTICH), chặn `rm` ngoài nháp (RM-NHAP) và một lệnh `tar`/`cp` vào nháp (G5-NGOAIPV). Đã làm theo: commit tệp trước khi chạy, tách lệnh, chuyển tệp tạm sang nháp.

## A1 — Bảng mã lỗi (đọc `thiet_ke/HOP_DONG_API_KH.md` khối "Phần máy đọc" `ma_loi` = 106 mã + mọi `e.code ===` / `code ===` trong `src/`)
Kết quả: **81 mã có ô** `loiQuay.<MÃ>` · **25 mã của hợp đồng KHÔNG có ô** · 5 mã App tự sinh (không phải mã POS) cũng không ô.

### 81 mã có ô (khách có thể thấy lời quầy; đi qua `loiApi` → `loiTheoCode`)
| Cửa | Mã (nghĩa lời thường — xem tên mục đầy đủ ở `src/noiDung/nd/loiQuay.js`) |
|---|---|
| Chung | `KH_CHUA_CAU_HINH` quầy chưa bật App · `LOI_MAY_CHU` lỗi bất ngờ · `QUA_NHIEU_LAN` thử quá nhiều · `YEU_CAU_KHONG_HOP_LE` thông tin gửi sai · `KHONG_TIM_THAY` · `KHONG_THAY_DON` |
| Đăng nhập · hồ sơ | `SDT_KHONG_HOP_LE` · `MA_SAI` · `MA_HET_HAN` · `TEN_KHONG_HOP_LE` · `XUNG_HO_SAI` · `DIA_CHI_QUA_DAI` · `NGAY_SINH_SAI` · `NGAY_SINH_DA_CO` · `KHACH_KHONG_TON_TAI` |
| Mật khẩu · PIN | `MAT_KHAU_SAI` (chỉ khi ĐỔI mật khẩu — màn Đăng nhập luôn thay bằng câu chung `loi.MAT_KHAU_SAI`, `DangNhap.jsx:91`) · `MAT_KHAU_YEU` · `MAT_KHAU_TRUNG_SDT` · `CAN_MAT_KHAU_CU` · `PIN_KHONG_HOP_LE` · `PIN_KHONG_KHOP` · `CAN_PIN_CU` · `PIN_SAI` · `PIN_DANG_KHOA` · `CHUA_CO_PIN` |
| Nhận điểm · mã bill (`nhan-ma-bill`, `nhan-diem`) | `THIEU_MA` · `MA_KHONG_TON_TAI` · `MA_DA_DUNG` · `UU_DAI_DANG_TAT` · `SDT_DA_NHAN` · `DON_FLASH_KHONG_DIEM` · `CAU_HINH_DIEM_SAI` · `CHUA_CAU_HINH_NHOM` · `MA_KHONG_GAN_DON` · `DON_DA_HUY` · `DON_DA_HOAN` · `DON_KHONG_HOP_LE` · `BILL_CHUA_THANH_TOAN` · `BILL_SDT_KHAC` · `NHANDIEM_DANG_TAT` · `MA_DA_NHAN_DIEM` · `TICH_DIEM_DANG_TAT` · `DON_KHONG_DU_DIEM` · `KHONG_THEM_DIEM` · `CAN_TAO_TAI_KHOAN` · `KHACH_DA_CO_TAI_KHOAN` · `UU_DAI_CHUA_CO_MAU` |
| Đặt đơn · trả tiền | `NGOAI_GIO` · `QUA_GIO_NHAN_DON` · `HET_HANG` · `MON_KHONG_BAN` · `KHOA_GUI_SAI` · `VI_KHONG_DU` · `CACH_KHONG_KHOP` · `DA_TRA_GOI_QUAN` · `PAYOS_CHUA_CAU_HINH` · `PAYOS_LOI` |
| Mua thẻ · nạp ví | `NHIEU_THE` · `HANG_CHI_CAP` · `GOI_HANG_KHONG_BAN` · `DA_CO_HANG_CAO_HON` · `THE_KHONG_TRA_VI` · `NAP_KHONG_GOP` · `NAP_CHI_TIEN_MAT_QR` · `GOI_NAP_KHONG_CO` |
| Topping | `TOPPING_KHONG_CHO_MON` · `TOPPING_SO_PHAN` · `TOPPING_KHONG_BAN_RIENG` |
| Giao tận nơi | `BAO_PHI_KHONG_HOP_LE` · `BAO_PHI_DA_DUNG` · `BAO_PHI_HET_HAN` · `GIAO_THIEU_NGUOI_NHAN` · `AHAMOVE_CHUA_CAI` · `NGOAI_GIO_GIAO` · `CHUA_CAI_DIEM_LAY` · `DIA_CHI_PHAI_CHON_GOI_Y` · `GOI_Y_KHONG_CO` · `DIA_CHI_TRONG` · `QUA_KHOANG_CACH` · `AHAMOVE_PHI_0` · `AHAMOVE_LOI` |

### 25 mã của hợp đồng KHÔNG làm ô — "không hiện"
| Mã | Vì sao (file + dòng đã đọc) |
|---|---|
| `MA_KHONG_AP_DUNG` `MA_KHONG_CO_MON` `MA_KHONG_LOI_HON` `MA_KHONG_AP_MON_THUONG` `VOUCHER_KHONG_TON_TAI` `VOUCHER_CHINH_CHU` `VOUCHER_DA_DUNG` `VOUCHER_HET_HAN` `VUOT_SO_VOUCHER` `VOUCHER_SHIP_CAN_GIAO` `VOUCHER_CHUA_DU_DON` `VOUCHER_PHAN_TRAM_FLASH` `VOUCHER_PHAN_TRAM_HAI` `VOUCHER_KHONG_CO_MON` `VOUCHER_HET_MON` `VOUCHER_DANG_GIU` `MA_DON_GOC_KHONG_HOP_LE` (17) | Hợp đồng dòng 413–416: nằm TRONG `ma_giam_loi.code` / `voucher_loi[].code` của báo giá (HTTP 200, không ném lỗi) → `datDon.js:65,73` đọc nguyên `error` của POS, `GioHang.jsx:20` hiện dưới ô mã. KHÔNG đi qua `loiTheoCode` nên ô không có tác dụng → không làm (xem Phát hiện 1). |
| `KH_TOKEN_SAI` | `api.js:89-90` — 401: xoá phiên, về đăng nhập; gần như không hiện chữ (màn bắt `e.message` có thể nháy lời quầy một khoảnh khắc trước khi chuyển). |
| `GIA_DA_DOI` | `ThanhToan.jsx:140,186` — App viết câu riêng `loi.GIA_DA_DOI` / `loi.GIA_DA_DOI_CU` (đã sửa được); không hiện lời quầy. |
| `KHO_BAN` `DANG_XU_LY` `KHOA_GUI_DA_DUNG` | `datDon.js:131-146,167` — tự gửi lại / hết lượt thì ném `KHONG_BIET` → khách thấy `loi.CHUA_RO` (đã sửa được); lời quầy không hiện ở đặt đơn. |
| `CAN_TEN` | `luongDangNhap.js:19` — chuyển sang màn "Thông tin của bạn", không hiện chữ. |
| `MA_TRUNG` `PIN_DA_CO` | Hợp đồng dòng 402 (`PIN_DA_CO`, từ v22) và 420 (`MA_TRUNG`, từ v15): "không còn trả". |
Mã App tự sinh / nội bộ, không phải mã POS (không ô): `MANG_LOI` (đã có `loi.MANG_LOI`), `CHUA_MO` (`datDon.js:142`), `KHONG_BIET` (`datDon.js:167`), `CO_BAN_MOI_HON` (kho nội dung, `CheDoSua.jsx:159` — chỉ ở /admin), `CHUA_RO`.
Ngoài `ma_loi` nhưng có trong thân hợp đồng (cửa tương lai, `src/` chưa gọi): `XAC_NHAN_SAI`, `CON_DON_DANG_LAM`, `TK_GIA_DINH`, `THE_VI_CHUA_CAI`, `ANH_KHONG_CO` — chưa có ô; khi App xây cửa đó thì thêm một dòng vào `loiQuay.js` (bài thử đỏ khi mã vào `ma_loi` mà thiếu ô).

## Phát hiện (ngoài Phạm vi — không sửa; chủ quán gom vào việc sau)
1. **Mã báo giá (17 mã, bảng A1) khách VẪN thấy lời quầy nhưng chưa sửa được ở /admin.** `datDon.js:65-73` đọc `error` của `ma_giam_loi` / `voucher_loi[]`; `GioHang.jsx`, `ThanhToan.jsx:294`, `voucherGio.js:34` hiện nguyên chữ, không qua `loiTheoCode`. Cách làm: việc sau cho `docBaoGia` tra `loiQuay.<code>` (cần thêm 17 ô + sửa `datDon.js`, ngoài Phạm vi việc này). Ví dụ chủ quán hay nghĩ tới ("mã giảm hết hạn") nằm ở đây — nhóm "Báo lỗi từ quầy" hiện CHƯA phủ.
2. **`loiApi` dùng chung cho cả kho nội dung `/api/nd` (`goiKho`, `api.js:108`) → ô `loiQuay.*` gõ cho khách cũng hiện ở /admin** với mã trùng tên (`QUA_NHIEU_LAN`, `KHONG_TIM_THAY`, `LOI_MAY_CHU` — `HOP_DONG_API_ND.md:53,87-90`; `QuanTri.jsx` hiện `e.message`). Sửa đúng: `goiKho` không qua `loiTheoCode` hoặc truyền cờ — `api.js` bị Cấm ở phiếu này.
3. **Chỉ đường 🔒 còn nói "sửa ở POS" cho câu lỗi đặt đơn** (`nd/donHang.js:87` `tt.thongBao`, `ThanhToan.jsx:46-47`, `KhoiGiao.jsx:242`) trong khi giờ sửa được ở `loiQuay.<MÃ>` (chữ POS gửi trong dữ liệu — `thong_bao_tien_ve`, `ly_do_huy`, `thong_bao` — vẫn đúng là ở POS, CHU-KHACH-1). Cần chỉnh chữ chỉ đường khi gộp KH-ADMIN-2.
4. `NhanMa.jsx:42` đọc `r.message` của phản hồi 200 `nhan-diem` — `message` không có trong hợp đồng (cũ, không do việc này).
5. Hai ô cùng tình huống: `loi.<MÃ>` (Khung chung, câu dự phòng khi quầy không gửi lời) và `loiQuay.<MÃ>` (ghi đè lời quầy). Đã thêm `goiY` vào mọi ô `loiQuay.*` để nối hai ô; bảng sửa hiện `goiY` ở `CheDoSuaBang.jsx:188` (`<div className="cs-hint">`).

## Mục §11 — vì sao ô `loiQuay.*` không gắn `data-nd`
Câu lỗi là `Error.message` đi qua nhiều màn (toast, dòng lỗi, bảng PIN…), không có MỘT phần tử cố định để gắn; mục có khoá danh mục `loiQuay.<MÃ>` + tới được ở /admin qua "Chữ của màn này" / "Tìm chữ" khi manNhom gộp (mục dưới). Khối mới không có `hien.<khối>` vì không có khối giao diện mới.

## Gắn manNhom khi gộp (A4)
`src/noiDung/manNhom.js` CHƯA có ở nhánh này (KH-ADMIN-2 chưa gộp). Lúc gộp, chat gắn: nhóm `man: 'Báo lỗi từ quầy'` thuộc MỌI tuyến khách (hiện ở "Chữ của màn này" của mọi màn) và tìm được ở ô "Tìm chữ"
(toàn danh mục). Bài `thu_KHADMIN2` sẽ đỏ nếu thiếu. Trước khi gộp, trên nhánh này `CheDoSua.jsx:143` chỉ liệt kê các `man` có chữ trên màn — nên ô chưa tới được bằng bút; ảnh bảng sửa chụp qua `chup_bang_sua.js` (gắn tạm `data-nd` trong bản sao nháp).
Chạy song song với KH-ADMIN-2 / KH-IOS-WEB-2 / KH-SUA-2: việc này CHỈ sửa `dinhDang.js` (thân `loiTheoCode` + 1 dòng nhập), `nd/index.js` (1 nhập + 1 nối), tệp mới `nd/loiQuay.js` — không đụng `api.js`, `nd/khungChung.js`.

## Soát độc lập `/ra-soat` — vòng 1 (agent độc lập; báo cáo dẫn lại, đã rút gọn câu chữ)
KHÔNG ĐẠT (hồ sơ + phạm vi; code `loiTheoCode` đúng, không chặn nhầm khách). Agent đã chạy lại: `thu_KHCHUMA1.js` 22 / 35 đạt · 0 hỏng, `dot_bien_tay.js` bắt hết.
- Lỗi 1: bảng A1 trỏ "xem Phát hiện 1" mà chưa có mục `## Phát hiện`; 17 mã báo giá khách vẫn thấy lời quầy (`datDon.js:72-73`) nhưng chưa có ô → **đã thêm mục `## Phát hiện` (1)**.
- Lỗi 2: `loiApi` dùng chung cho `goiKho` (`api.js:30,108`) → ô gõ cho khách lọt sang /admin → **Phát hiện 2** (`api.js` bị Cấm).
- Lỗi 3: chỉ đường 🔒 "sửa ở POS" của câu lỗi đặt đơn còn cũ → **Phát hiện 3**.
- Lỗi 4: tên mục `MAT_KHAU_SAI` quá dài → **đã sửa** (tên gọn, ghi chú vào `goiY`, `loiQuay.js`).
- Nghi ngờ đã xử lý: thêm ca mã lạ `__proto__` / `constructor` / `toString` / số / đối tượng; `KH_TOKEN_SAI` hạ còn "gần như không hiện"; thêm `goiY` nối ô `loi.*` ↔ `loiQuay.*`; ghi vì sao không `data-nd` (mục §11 trên); `NhanMa.jsx:42` → Phát hiện 4.
- NGHIỆM THU của agent: 8/8 mục có bằng chứng (A1 có điều kiện lỗi 1 — đã vá). Chưa soát được: hành vi POS thật; `CAN_TEN` ở `MatKhauPin.jsx:41`.

## Nghiệm thu — từng mục, một dòng + bằng chứng
- A1 bảng mã: mục "A1" trên (81 + 25 = 106 mã `ma_loi`); ca `A1` ×2 trong `cong_cu/thu_KHCHUMA1.js`.
- A2 nhóm danh mục mới: `src/noiDung/nd/loiQuay.js` (81 mục, `man` "Báo lỗi từ quầy", `toiDa` 200); ca `A2` ×6 + `kiemDanhMuc` xanh.
- A3 thứ tự (1)→(5): `src/dinhDang.js` thân `loiTheoCode`; ca `A3` (đủ 5 nhánh, ô chỉ dấu cách, ô có `{…}`, mã lạ không ném, mỗi ô "sống").
- A4 /admin: mục dùng khuôn chung (không sửa bảng sửa); "Gắn manNhom khi gộp" ở trên; ảnh `so_anh/bang_sua_loi_quay_390.png`.
- A5 / K5 luồng hợp lệ không đổi: ca `A5/K5` (mọi mã hợp đồng, ô trống → như cũ) + ca Chromium "ô trống" / "ô của mã khác"; ca "chữ POS trong dữ liệu không nhắc `loiQuay`"; `api.js` không đổi.
- K1: `cong_cu/thu_KHCHUMA1.js` — ĐỎ trên gốc (26 đạt · 9 hỏng, `bang_chung_do.txt`), xanh sau vá: thuần 22 · 0 hỏng, có Chromium 35 · 0 hỏng.
- K2: `viec/KH-CHU-MA-1/dot_bien_tay.js` — 9 đột biến thuần + 1 Chromium, đối chứng XANH, mỗi cái ĐỎ (bảng dưới).
- K3: `npm test` 80 · 0 hỏng (lần đầu có 1 hỏng ở `thu_KHND3e.js` do kho nông — xem Bài học); `--day-du` 83 đạt · 0 hỏng; cổng `tinh` / `chay` — dòng ở cuối; ảnh 390: `so_anh/loi-quay-truoc-390.png`, `loi-quay-sau-390.png`, `bang_sua_loi_quay_390.png`; `bang_chung_do.txt` (SỐ CA 22).

## Bảng chỗ vá → đột biến (`dot_bien_tay.js`; không dùng `dot_bien.py` — việc chỉ đổi `src/`, cổng A18 chỉ áp `server/`, `client/src/`)
| Chỗ vá | Đột biến (đều ĐỎ) |
|---|---|
| Thứ tự (2) ô trước (3) lời quầy — `dinhDang.js` | `VS-DOI-THU-TU-O-VA-LOI-QUAY` (3 hỏng) |
| `.trim()` ô — `dinhDang.js` | `VS-KHONG-TRIM-O` (2) |
| Chỉ tra ô cho mã có ô — `MA_LOI_QUAY.has` | `VS-TRA-O-CHO-MOI-MA` (4) |
| Nhánh không-code → `loi.LOI_MAY_CHU` | `VS-KHONG-CODE-DUNG-LOI-CHUNG` (1), `BV-BO-NHANH-KHONG-CODE` (1) |
| Tên mục "trống = dùng lời của quầy" | `VS-TEN-MUC-MAT-CHU-TRONG` (1) |
| Ô không có chỗ điền `{bien}` | `VS-MUC-CO-CHO-DIEN` (6) |
| Nối nhóm vào danh mục — `nd/index.js` | `BV-BO-NHOM-KHOI-DANH-MUC` (12) |
| Có ô cho `VI_KHONG_DU` | `BV-BO-MA-VI-KHONG-DU` (3) |
| Ô tới màn hình khách (Chromium, `--trinh-duyet`) | `VS-O-KHONG-DEN-MAN-HINH` (5) |

## Báo cáo 7 mục
1. **VIỆC** KH-CHU-MA-1 — câu báo lỗi quầy trả về, sửa được ở /admin theo từng mã lỗi (trống = lời quầy).
2. **ĐÃ SỬA** `src/noiDung/nd/loiQuay.js` (mới, 81 ô, tập `MA_LOI_QUAY`) · `src/noiDung/nd/index.js` (1 nhập + 1 nối) · `src/dinhDang.js` (thân `loiTheoCode` + 1 dòng nhập). Không đụng `api.js`, `khungChung.js`, `datDon.js`.
3. **BÀI THỬ** `cong_cu/thu_KHCHUMA1.js` 22 (không trình duyệt) / 35 (có Chromium) · `dot_bien_tay.js` 10 đột biến đều bị bắt · `npm test` 80 · 0 hỏng · `--day-du` 83 · 0 hỏng.
4. **ĐÃ RÀ K4** `loiTheoCode` chỉ có một chỗ gọi (`api.js:30` qua `loiApi`); mọi `e.code ===` rẽ theo mã, không theo chữ; đường lời quầy KHÔNG qua `loiTheoCode`: báo giá (Phát hiện 1), `goiKho` (Phát hiện 2), `NhanMa.jsx:42` (Phát hiện 4).
5. **CHƯA KIỂM** POS thật (chỉ POS giả theo hợp đồng); ô chưa tới được ở /admin bằng bút / "Chữ của màn này" trước khi KH-ADMIN-2 gắn `manNhom` (ảnh bảng sửa chụp qua bản sao nháp); không thử trên điện thoại thật; `thu_KHDOI1.js` một lần đỏ 2 ca khi chạy tổng nhưng xanh (182) khi chạy riêng và ở lần chạy tổng sau — chưa rõ nguyên nhân (nghi chạm giờ chờ khi máy tải nặng; không đụng `datDon.js` / đổi quà).
6. **GIT** nhánh `viec/KH-CHU-MA-1`, commit từng file, chưa merge, không PR.
7. **BÀI HỌC** — mục dưới.

## Bài học
- **KHOÁ (đề xuất, ngoài Phạm vi `tu_chay/` / bài cũ)** — bài thử đọc lịch sử git cũ (`git show <SHA cũ>:…`, vd `thu_KHND3e.js` dùng `fe752c3`) đỏ ở kho NÔNG (`git rev-parse --is-shallow-repository` = true): lần đầu `npm test` 79 · 1 hỏng, sau `git fetch --unshallow` xanh. Đề xuất: bài đó in "BỎ QUA — kho nông" khi kho nông (hoặc hook mở phiên tự `--unshallow`). Ca đỏ: chạy bài ở bản nông. Máy KHÔNG tự sửa.
- **NGUYÊN TẮC (đề xuất `KHUON_LOI.md` K9)** — gắn chữ ghi đè vào hàm DÙNG CHUNG thì kê mọi cửa vào hàm đó: `loiApi` phục vụ cả khách (`goi`) lẫn quản trị (`goiKho`) nên ô "chữ cho khách" lọt sang /admin (soát bắt, Phát hiện 2). Dấu hiệu: hàm chung có ≥ 2 người gọi khác vai. Chặn: `grep` người gọi trước khi chọn chỗ gắn.
- **NGUYÊN TẮC** — hồ sơ không được trỏ tới mục không tồn tại ("xem Phát hiện 1" khi chưa có mục) — soát bắt. Có thể thành KHOÁ: bài `grep "Phát hiện [0-9]"` trong `trang_thai.md` mà thiếu `## Phát hiện` thì đỏ. Đề xuất cho chat soát.
- **BỎ** — người gác chặn lệnh nhắc "TOKEN" / "process.env" trước khi commit tệp, chặn `sed -i`, chặn lệnh ghép script: skill đã dặn sẵn, làm theo; không thêm luật.
- **Dọn** — chưa thấy lời dặn trong `KHUON_LOI.md` đã có phép kiểm làm thay; `KHUON_LOI.md` không đổi.

## Cổng
- `node tu_chay/cong.js tinh . f699931^ HEAD viec/KH-CHU-MA-1` — chỉ `✗ [A19]` (thiếu dòng `HEAD ĐÃ KIỂM`, ghi bên dưới), không lý do nào khác.
- `node tu_chay/cong.js chay . f699931^ HEAD viec/KH-CHU-MA-1` ở HEAD `81f7232`, cây sạch: lần 1 (có Chromium) `✗ [A13]` ×2 — `npm test` và `--day-du` vượt hạn 900 giây của cổng khi chạy cả Chromium, và `✗ [A16]` (cổng đếm 35 ca thay vì 22: máy có Playwright); lần 2 chạy đúng như GitHub (`KHONG_TRINH_DUYET=1`): `✓ CỔNG CHẠY ĐẠT`. Đúng §9 CLAUDE.md: `SỐ CA` = 22 (không trình duyệt); phần Chromium chạy thật ở máy (35 đạt · 0 hỏng, `--day-du` 83 đạt · 0 hỏng).

HEAD ĐÃ KIỂM: 81f7232
