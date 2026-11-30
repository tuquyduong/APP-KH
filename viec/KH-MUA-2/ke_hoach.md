# KH-MUA-2 — kế hoạch

Phiếu không dặn "chờ duyệt kế hoạch" (thiết kế đã duyệt) → chạy thẳng.

## Phạm vi thêm (chủ quán cho 30.11, hỏi trong phiên)
- `src/luuMay.js` — khoá `kh_dia_chi_giao` vào danh sách xoá khi Đăng xuất / đổi khách (CLAUDE.md §8). Thiếu → khách sau thấy địa chỉ khách trước.
- `src/dungDatDon.js` — (1) hỏi lại Theo dõi đơn: đơn giao 20 giây, dừng theo `giao.trang_thai`; (2) báo giá giữ `code` lỗi (`BAO_PHI_*` ở báo giá).
- `src/pages/KiemKhop.jsx` — hàm gọi `'GET /giao/cai-dat'` (thu_KHKHOP1 đòi mọi cửa GET co:true có hàm gọi).
- `GET /giao/dia-chi` KHÔNG ghi vào `canTuPos.js` (phiếu cấm gọi; App không cần cửa này) — lệch D2 "3 cửa", ghi ở báo cáo.

## Phương án

### 1. Quy tắc giao (A1–A6)
- **A (chọn):** MỘT tệp thuần `src/giaoHang.js` (~95 dòng): `docCaiDat`, `ghepGhiChu`, `kiemNguoiNhan`, `docBaoPhi`, `conHan`, `duocTra` (xác nhận gắn mã), `dsDiaChiDaGiao` / `ghiDiaChiDaGiao`, `buocGiao`, `docGiao`, `viecLoiGiao`. Bài thử nạp thẳng.
- B: rải vào `datDon.js` (đã 372 dòng, gần trần ~500) — từ chối.

### 2. Khối giao ở Thanh toán (B1–B7)
- **A (chọn):** `src/components/KhoiGiao.jsx`: hook `dungGiao()` giữ trạng thái (ô nhập, báo phí, mã đã xác nhận, lỗi) + `KhoiGiao` vẽ khối + `TheGiao` (thẻ theo dõi, C1). ThanhToan chỉ: gọi cài đặt (1 lần / lần mở), hàng chọn cách nhận, chọn `tuy.giao` cho báo giá, chuyển lỗi báo giá / đặt đơn sang `g.nhanLoi(e)`, kiểm lại hạn lúc bấm trả. ~150 + ~40 dòng.
- B: toàn bộ trạng thái trong ThanhToan.jsx (350 dòng → ~480) — từ chối (file quá to, khó thử).
- Thân: `datDon.thanBaoGia(gio, { maGiam, vouchers, giao })` — có `giao` → `cach_nhan: 'giao'` + `giao { ma_bao_phi, ten, sdt, ghi_chu? }`; KHÔNG trường tiền. `thanDatDon` dùng lại.
- Báo giá chỉ khi `duocTra` (báo phí còn hạn + đã xác nhận đúng mã) — `bat` của `dungBaoGia` false → không gọi, nút khoá (`!bg`).
- Đổi ô địa chỉ / người nhận → bỏ báo phí (B3). Đặt đơn xong → bỏ báo phí (B6: đơn mới cần báo phí mới); màn tháo khi sang Theo dõi.
- Voucher ship (B4): `voucherGio.dsGui(vi, chon, { giao: true })` giữ mã ship; App.jsx tính thêm `vouchersGiao` truyền ThanhToan; Giỏ hàng (không chọn giao) vẫn mờ.

### 3. Theo dõi / Chi tiết đơn (C1–C4)
- `datDon.docDon` thêm `giao` (`docGiao`); `buocTienTrinh(tt, { giao })` vẽ 5 bước giao theo `buocGiao`.
- `dungDatDon.dungTheoDoi`: đơn có `giao` → kết thúc theo `giao.trang_thai` (`da_giao` / `giao_loi` / `da_huy`), hỏi mỗi 20 giây (chờ trả QR vẫn 3 giây). Không thêm vòng mới.
- `TheoDoiDon`: thẻ `TheGiao` trên cùng; đơn giao không ô "Số đơn — đọc cho nhân viên"; `da_giao` lần đầu → `ghiDiaChiDaGiao` (chi tiết lấy từ bản ghi lần gửi `kh_don_gui.chi_tiet` nếu đúng đơn); đã trả → ẩn huỷ, câu `DA_TRA_GOI_QUAN`.
- `Don.jsx` ChiTietDon: dòng "Giao tận nơi · {dia_chi}" + "Phí giao".

### 4. Gọi POS, lỗi, danh mục
- `api.js`: `layCaiDatGiao` (thêm `/giao/cai-dat` vào `CUA_CONG_KHAI`), `baoPhiGiao` — cuối tệp, chú thích KH-MUA-2.
- `dinhDang.js` `LOI_DU_PHONG` + 13 mã giao + `DA_TRA_GOI_QUAN` + `CHUA_GIAO` (D3, danh mục giữ câu).
- `canTuPos.js`: bỏ dòng `POST /gio/phi-giao` (co:false); thêm `GET /giao/cai-dat`, `POST /giao/bao-phi`, `/gio/bao-gia` + `/don` khối giao, `don.giao` / `data[].giao` (moi).
- Danh mục: tệp mới `src/noiDung/nd/giaoHang.js` (đăng ký `index.js`); `donHang.js` bỏ `tt.nhan.giao.phu` ("Sắp có") thay bằng mục giao mới. CSS `src/giaoDien/giao_hang.css` (tiền tố `gh-`, chỉ màu demo), nhập ở `main.jsx`.

## Ca thử ↔ nghiệm thu (cong_cu/thu_KHMUA2.js; phần 2 Chromium 360 · 390 · 430)
| Nghiệm thu | Ca |
|---|---|
| A1 | docCaiDat: đủ / thiếu / mo khác true → mo false |
| A2 | ghepGhiChu: hai phần, chỉ chi tiết, chỉ ghi chú, rỗng → '', > 300 cắt ghi chú giữ chi tiết; chi tiết > 300 |
| A3 | kiemNguoiNhan: tên rỗng / 101 ký tự; SĐT "0909 123.456" hợp lệ, "909123456", "0123", 12 số sai |
| A4 | docBaoPhi; conHan trước / sau het_han; duocTra: chưa xác nhận, xác nhận mã cũ (báo phí mới) → false, ahamove null → false |
| A5 | 3 địa chỉ mới nhất trước, bỏ trùng chuẩn hoá, cùng mã đơn không ghi lại, kho chặn không ném |
| A6 | buocGiao 9 mã + mã lạ (hiện nguyên) |
| B1 | Chromium: mo false → không nút giao; dang_nhan false → mờ + "Quán nhận giao …"; gio_nhan rỗng → câu chung; POS cũ 404 → chỉ tại quầy; 1 lần GET /giao/cai-dat |
| B2 | ô điền sẵn dia_chi hồ sơ, tên + SĐT khách; chip địa chỉ đã giao lần sau |
| B3 | Tính phí → hộp Ahamove hiểu là; chưa bấm Đúng → nút khoá; bấm Đúng → mở; sửa chữ → bỏ; hết hạn → câu Tính phí lại |
| B4 | thân bao-gia `cach_nhan: giao`, `giao{…}` không số phí; dòng "Phí giao Ahamove (3,2 km)"; voucher ship có trong `vouchers` khi giao |
| B5 | hộp chu_khong_hoan nằm TRÊN nút trả |
| B6 | POST /don cùng khối giao; bấm đúp → 1 bao-gia giữa hai lần gửi |
| B7 | QUA_KHOANG_CACH → mời tại quầy (bấm → chọn quầy); BAO_PHI_DA_DUNG ở báo giá → bỏ báo phí, Tính phí lại; ahamove null → không trả được |
| C1–C2 | theo dõi tim_tai_xe → co_tai_xe (tên, biển số, Gọi tel:) → da_giao (ghi kh_dia_chi_giao); giao_loi hiện chu_khong_hoan; không sdt → không nút Gọi |
| C3 | Chi tiết đơn: "Giao tận nơi · …" + Phí giao |
| C4 | đơn giao đã trả: không nút huỷ, câu gọi quán |
| D1–D3 | tĩnh: api.js chỉ thêm qua goi, không fetch; canTuPos; LOI_DU_PHONG + nd |
| E1–E2 | kiemDanhMuc sạch; mọi khoá mới có mục; K9 màu demo; không tràn ngang |
| F2 | dot_bien_tay.js ≥ 10 đột biến, mỗi cái đỏ |

Đường song song cần canh: tab khác vừa đặt (bản ghi `kh_don_gui` — giữ nguyên luật cũ); bấm đúp (khoaGui); GIA_DA_DOI (báo giá kèm theo — giữ); POS cũ không `/giao/*`.
K5 (không chặn oan): nhận tại quầy y như cũ (mọi bài MUA-1 / THE / NAP / TOPPING vẫn xanh); `goi_y: true` vẫn chạy cách chữ.
