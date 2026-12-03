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
Mục KH-ADMIN-2 / KH-IOS-WEB-2 / KH-SUA-2 chạy song song: việc này CHỈ sửa `dinhDang.js` (thân `loiTheoCode` + 1 dòng nhập), `nd/index.js` (1 nhập + 1 nối), tệp mới `nd/loiQuay.js` — không đụng `api.js`, `nd/khungChung.js`.
