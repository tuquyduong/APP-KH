# KH-MUA-2 — Khách đặt GIAO TẬN NƠI (Ahamove) trên App: địa chỉ khớp Ahamove, phí giao, theo dõi tài xế (hợp đồng v23)

<!-- Chat App KH soạn 30.11.2026. **Opus** ([T] — tiền: phí giao, báo giá, đặt đơn), KHÔNG chờ duyệt kế hoạch (thiết kế chủ quán đã duyệt). Hạn 02.12 (khai trương T7 05.12).
     Chạy SONG SONG với KH-MK-1 — chỗ chung xem "## Chỗ chung với KH-MK-1". Mở trên main SAU khi KH-TOPPING-1 gộp; hợp đồng `/api/kh` v24 (POS main 10fa29c5; v22 MATKHAU-1, v23 KH-MUA-2, v24 TOPPING-2) đã chép
     (`thiet_ke/HOP_DONG_API_KH.md` + `viec/KH-MUA-2/hop_dong_v24.md`) + thư POS `viec/KH-MUA-2/BAO_APPKH_POS.md` (bản chép `viec/KH-MUA-2/BAO_APPKH.md` của kho POS main 10fa29c5),
     thư `thiet_ke/trao_doi/TRA_LOI_POS_30112026.md`, thư App `YEU_CAU_APPKH_GUI_POS_30112026.md` (xin bật `goi_y`, hỏi `ma_goi_y` dùng lại — NAY BỎ, xem dòng dưới).
     THIẾT KẾ ĐÃ DUYỆT (chủ quán 30.11, bản 2, https://claude.ai/artifact/7WUrnxt7inTJEvJGLR9EWG) — ảnh `viec/KH-MUA-2/anh/`: `d_g1b.webp` ("Ahamove hiểu là"
     — cách DUY NHẤT), `d_g2.webp` (phí + lưu ý trước nút trả), `d_td.webp` (thẻ tài xế). Demo cũ `thiet_ke/app_kh_demo.html` khối "GIAO HÀNG" chỉ để lấy Ý (bỏ GHN, bản đồ,
     miễn phí giao, hẹn giờ). Đọc CLAUDE.md §4–§6, §8, §11; hợp đồng v23 "Ghi chú v23" + bảng cửa `/giao/*`, "Đặt đơn (v5)", mã lỗi. -->

## Vì sao
POS gộp KH-MUA-2 (v23). Khai trương cần khách đặt giao trên App. Chủ quán 30.11: địa chỉ phải KHỚP hệ thống địa chỉ Ahamove nhận diện; đồng ý thẻ tài xế không bản đồ.
POS thật 30.11: `GET /giao/cai-dat` → `mo: true, dang_nhan: true, gio_nhan: "", km_toi_da: 10, goi_y: false` 
**Ahamove trả lời chủ quán 30.11 17:18: Ahamove CHỈ có geocode trực tiếp từ chữ địa chỉ, KHÔNG có API gợi ý tìm địa chỉ** → `goi_y` sẽ luôn false. App làm
**MỘT cách** ("Ahamove hiểu là" + "Đúng địa chỉ này"), KHÔNG làm danh sách gợi ý, KHÔNG gọi `GET /giao/dia-chi`, KHÔNG gửi `ma_goi_y`; bỏ qua trường `goi_y`.

## Quyết định chủ quán (30.11, bản 2)
- **4a** Khớp địa chỉ (một cách, xem trên): khách gõ đủ, bấm Tính phí, App hiện nguyên
  "Ahamove hiểu là: `dia_chi_ahamove`" và khách PHẢI bấm **"Đúng địa chỉ này"** mới thanh toán được (`dia_chi_ahamove` null → câu "Ahamove chưa nhận ra địa chỉ — ghi rõ số nhà,
  đường, phường, quận", không cho thanh toán). Ô riêng **"Số nhà, hẻm, tòa, tầng"** gửi cho tài xế.
- **5a** Ô địa chỉ điền sẵn `dia_chi` hồ sơ (nếu có); App nhớ **3 địa chỉ đã giao thành công** trên máy (chữ địa chỉ + chi tiết; KHÔNG lưu `ma_bao_phi`) để chọn lại.
- **6a** Câu `chu_khong_hoan` (của POS) hiện trong hộp ngay TRÊN nút thanh toán, không bắt tích.
- **7a** `dang_nhan` false → nút "Giao tận nơi" mờ, ghi "Quán nhận giao {gio_nhan}" (`gio_nhan` rỗng → câu chung "Quán đang tạm ngưng giao").
- Theo dõi: thẻ tài xế (tên, biển số, nút **Gọi tài xế** `tel:`), các bước theo `giao.trang_thai`, tự hỏi lại 20 giây khi màn mở; KHÔNG bản đồ.

## Nghiệm thu

### A. Dữ liệu (hàm thuần `src/giaoHang.js` — tệp mới)
- A1 `docCaiDat(r)` → `{ mo, dangNhan, gioNhan, kmToiDa, chuKhongHoan }` (thiếu / sai → `mo: false`).
- A2 `ghepGhiChu(chiTiet, ghiChuTaiXe)` → "Chi tiết: …" + "; " + ghi chú, cắt ≤ 300 (cắt phần ghi chú trước, giữ chi tiết); rỗng → bỏ trường.
- A3 Người nhận: `ten` 1–100 sau cắt; `sdt` 0 + 8–10 số (bỏ khoảng trắng / chấm) — kiểm trước khi báo giá; POS vẫn quyết (`GIAO_THIEU_NGUOI_NHAN`).
- A4 Báo phí: giữ `{ ma, phi, km, hetHan, diaChi, diaChiAhamove, canXacNhan }`; `conHan(bp, bay)`; xác nhận của khách gắn với ĐÚNG `ma_bao_phi` (báo phí mới → phải xác nhận lại).
- A5 Địa chỉ đã giao: khoá riêng `kh_dia_chi_giao` (tối đa 3, mới nhất trước, bỏ trùng theo chữ đã chuẩn hoá); ghi khi màn theo dõi thấy `giao.trang_thai === 'da_giao'` lần đầu
  (chữ `giao.dia_chi` + chi tiết đã gửi). Kho chặn → thôi.
- A6 `buocGiao(trang_thai)` → bước + khoá chữ: `cho_tra` · `cho_quan_nhan` · `dang_pha` · `tim_tai_xe` · `co_tai_xe` · `dang_giao` · `da_giao` · `giao_loi` · `da_huy`; lạ → hiện
  nguyên, không vỡ.

### B. Thanh toán (`ThanhToan.jsx` + khối mới `src/components/KhoiGiao.jsx`)
- B1 Mở Thanh toán (đơn đồ uống — KHÔNG nạp / thẻ) → `GET /giao/cai-dat` (không token, một lần mỗi lần mở). `mo` false → "Giao tận nơi" ẩn (như hôm nay chỉ còn nhận tại quầy).
  `dang_nhan` false → mờ + giờ (7a). Mặc định chọn "Nhận tại quầy" như hôm nay; khách chạm "Giao tận nơi" mới hiện khối giao.
- B2 Khối "Giao đến" (ảnh `d_g1b`): ô Địa chỉ (điền sẵn 5a; chữ 5–200 ký tự; gợi ý dưới ô: "Ghi rõ số nhà, đường, phường, quận") + hàng chip 3 địa chỉ đã giao.
  Ô "Số nhà, hẻm, tòa, tầng" · Người nhận (tên + SĐT điền sẵn từ khách, sửa được) · "Ghi chú cho tài xế".
- B3 "Tính phí giao" → `POST /giao/bao-phi` (`{ dia_chi }`) → hộp phí "Phí giao {phi} · {km} km · giữ giá tới {giờ het_han}" + "Đổi địa chỉ";
  `can_xac_nhan` → hộp "Ahamove hiểu là …" + nút "Đúng địa chỉ này" / "Sửa lại" (4a). Hết hạn (đếm theo giờ máy, kiểm lại lúc bấm trả) → bỏ báo phí, câu "Giá giao đã hết hạn,
  bấm Tính phí lại". Đổi địa chỉ / người nhận → bỏ báo phí.
- B4 Báo giá (`datDon.js` `thanBaoGia`): đơn giao gửi `cach_nhan: "giao"`, `giao { ma_bao_phi, ten, sdt, ghi_chu? }`; KHÔNG gửi số phí. Chỉ báo giá khi đã có báo phí còn hạn
  (và đã xác nhận nếu `can_xac_nhan`). Bảng tiền thêm dòng "Phí giao Ahamove ({km} km)" = `phi_giao` POS; voucher giảm phí giao (`giam[]` `voucher_ship`) hiện như dòng giảm;
  `voucherGio.js`: voucher ship HẾT mờ khi đang chọn giao (gửi như voucher thường), vẫn mờ khi nhận tại quầy.
- B5 Hộp `chu_khong_hoan` ngay trên nút trả (6a). Cách trả chỉ QR / ví / ví + QR (như tại quầy) — không thêm "trả khi nhận".
- B6 Đặt đơn (`POST /don`) như KH-MUA-1 (`khoa_gui`, `tong_da_xem`, `cach_tra`, `pin?`) + cùng khối `giao`. Lưới v5: gửi lại cùng giỏ trong 10 giây KHÔNG gọi lại `/gio/bao-gia`.
  Đặt đơn mới sau một đơn giao (khoá gửi mới) → báo phí mới.
- B7 Lỗi (thư POS mục 2): `AHAMOVE_CHUA_CAI` · `CHUA_CAI_DIEM_LAY` · `QUA_KHOANG_CACH` → câu + mời nhận tại quầy (nút chuyển sang "Nhận tại quầy"); `NGOAI_GIO_GIAO` → về B1;
  `DIA_CHI_PHAI_CHON_GOI_Y` / `GOI_Y_KHONG_CO` (chỉ khi quán đổi cách — không xảy ra) → hiện nguyên `error` POS, mời nhận tại quầy; `DIA_CHI_TRONG` → ô địa chỉ; `AHAMOVE_PHI_0` / `AHAMOVE_LOI` → nút "Tính phí lại";
  `QUA_NHIEU_LAN` → câu chờ (số giây nếu có); `BAO_PHI_KHONG_HOP_LE` / `_HET_HAN` / `_DA_DUNG` → bỏ báo phí, bảo Tính phí lại; `GIAO_THIEU_NGUOI_NHAN` → ô người nhận;
  `DA_TRA_GOI_QUAN` → "Đơn đã trả tiền — muốn huỷ hãy gọi quán". Mọi mã: hiện nguyên `error` POS nếu có. Mã vào danh mục (`dinhDang.js` `LOI_DU_PHONG` + nd).

### C. Theo dõi đơn (`TheoDoiDon.jsx`, Chi tiết / Lịch sử đơn `Don.jsx`)
- C1 Đơn có `giao` (khác null): thẻ trên cùng (ảnh `d_td`): dòng nhỏ "Ahamove · cập nhật {giờ cap_nhat_luc}", dòng lớn theo `buocGiao`; có `tai_xe` → tên, "Xe máy · {bien_so}",
  nút **Gọi tài xế** (`tel:{sdt}`; không có `sdt` → ẩn nút). Không có ô "Số đơn — đọc cho nhân viên" (chỉ đơn tại quầy). `giao_loi` → hiện lại `chu_khong_hoan` (đọc từ cài đặt
  đã có, không thì bỏ) + "Quán sẽ liên hệ bạn".
- C2 Các bước (khối `the-buoc` hiện có) đọc `giao.trang_thai` cho đơn giao (hợp đồng: `tien_trinh` vẫn có nhưng đơn giao vẽ theo `giao`). Tự hỏi lại 20 giây khi màn mở và đơn chưa
  kết thúc (`da_giao` / `giao_loi` / `da_huy`) — dùng cơ chế hỏi lại hiện có, không thêm vòng mới song song.
- C3 Chi tiết / Lịch sử đơn: dòng "Giao tận nơi · {giao.dia_chi}" + "Phí giao" (`giao.phi`). Đơn tại quầy: như hôm nay.
- C4 `huy`: đơn giao chưa trả huỷ như mọi đơn; đã trả → nút huỷ ẩn, câu `DA_TRA_GOI_QUAN`.

### D. Gọi POS (`src/api.js` — CHỈ thêm hàm qua `goi`)
- D1 `layCaiDatGiao()` → `GET /giao/cai-dat` (cửa công khai — thêm vào danh sách cửa không token như `/menu`);
  `baoPhiGiao(than)` → `POST /giao/bao-phi`. Không thêm lối fetch (K1b).
- D2 `canTuPos.js`: 3 cửa `/giao/*` `co: true`; `/gio/bao-gia` + `/don` khối `giao`; `/don`, `/don/:ma` trường `giao` `co: true`. Dòng "giao hàng" cũ (nếu có `co: false`) → `co: true`.
- D3 `CHUA_GIAO` (không còn trả từ v23): giữ câu trong danh mục cho App cũ, không xoá.

### E. Nội dung, giao diện
- E1 Mọi chữ mới là mục danh mục (`src/noiDung/nd/donHang.js` / tệp nd mới `src/noiDung/nd/giaoHang.js` đăng ký trong `src/noiDung/nd/index.js`) — sửa được ở /admin. Không chữ cứng (K10).
- E2 CSS mới `src/giaoDien/giao_hang.css` (tiền tố `gh-`), nhập ở `main.jsx`; màu chỉ bảng demo (K9). Dùng lại: `mode-row` / `mode-opt`, `pf-card` / `pf-row`, `card`, `summary-row`,
  `checkout-btn`, `ghost-btn`, `the-buoc`.

### F. Kiểm
- F1 Bài MỚI `cong_cu/thu_KHMUA2.js` (khuôn `thu_KHMUA1.js`, POS giả theo v23), chạy cả `KHONG_TRINH_DUYET=1`:
  - hàm thuần A1–A6 (ghép ghi chú cắt 300 giữ chi tiết; SĐT người nhận; báo phí hết hạn; xác nhận gắn mã; nhớ 3 địa chỉ bỏ trùng, kho chặn; bước lạ);
  - Chromium 360 · 390 · 430: `mo` false → không có nút giao · `dang_nhan` false → mờ + giờ · chữ → Tính phí → "Ahamove hiểu là" → chưa bấm Đúng thì nút trả khoá → bấm Đúng mở → phí →
    bảng tiền có phí giao → hộp `chu_khong_hoan` trên nút → thân `/gio/bao-gia` + `POST /don` đúng (`cach_nhan`, `giao`, KHÔNG số phí) · `goi_y` true từ POS vẫn chạy y vậy, không gọi `/giao/dia-chi` · `dia_chi_ahamove` null → không trả được · báo phí hết hạn → Tính phí lại ·
    `QUA_KHOANG_CACH` → mời tại quầy · `BAO_PHI_DA_DUNG` → Tính phí lại · voucher ship dùng được khi giao · theo dõi `tim_tai_xe` → `co_tai_xe` (thẻ tài xế, nút Gọi `tel:`) →
    `da_giao` (ghi địa chỉ đã giao) · `giao_loi` · chip địa chỉ đã giao lần sau · POS cũ (v21, không `/giao/*` → 404) → chỉ nhận tại quầy như hôm nay · không tràn ngang. Đỏ trên gốc.
- F2 Đột biến tay (`viec/KH-MUA-2/dot_bien_tay.js`) ≥ 10, mỗi cái ĐỎ: gửi số phí lên POS · thanh toán khi chưa bấm "Đúng địa chỉ này" · xác nhận không gắn mã (báo phí mới vẫn
  coi là đã xác nhận) · gọi `/giao/dia-chi` · bỏ `chu_khong_hoan` · bấm Đúng rồi sửa chữ địa chỉ mà vẫn coi là đã xác nhận · ghép ghi chú > 300 ·
  hỏi lại báo giá giữa hai lần gửi · nút Gọi khi không có `sdt` · voucher ship vẫn mờ khi giao.
- F3 Ảnh 390 → `viec/KH-MUA-2/so_anh/` cạnh `anh/d_*.webp`; khác chỗ nào ghi lý do. Màn ngoài phạm vi KHÔNG đổi (nhận tại quầy y như cũ — soát cuối so `LUU_ANH_DIR`).
- F4 `npm test`, `--day-du`, cổng `tinh` + `chay` (`KHONG_TRINH_DUYET=1`) ĐẠT; K8 / K9 / K10 không tăng; `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>` TRƯỚC `/ra-soat`.
  Bài cũ đổi có chủ đích → sửa thẳng VÀ có ca thuần đỏ trên gốc khi `KHONG_TRINH_DUYET=1` (bài học KH-TOPPING-1 A11).
- F5 Thử tay chủ quán (POS thật, bản thử Ahamove nếu còn): một đơn giao nhỏ trả QR → quầy thấy đơn giao → gọi tài xế (bản thử) → App thấy thẻ tài xế, bước đổi.

## Chỗ chung với KH-MK-1 (song song)
`src/api.js` (mỗi việc chỉ THÊM hàm của mình, cuối tệp, có dòng chú thích tên việc), `src/kiemKhop/canTuPos.js` (chỉ dòng của mình), `src/dinhDang.js` (`LOI_DU_PHONG`: chỉ mã của
mình), `src/pages/TheoDoiDon.jsx` (MK-1 chỉ MỘT dòng ở khối "Đã nạp" — MUA-2 không đụng khối đó), `src/main.jsx` (một dòng nhập CSS), `cong_cu/no_chu_cung.txt`. Việc gộp sau:
chat gộp main mới vào nhánh bằng script.

## Phạm vi
- viec/KH-MUA-2/**
- src/api.js
- src/giaoHang.js
- src/datDon.js
- src/voucherGio.js
- src/dinhDang.js
- src/kiemKhop/canTuPos.js
- src/pages/ThanhToan.jsx
- src/pages/TheoDoiDon.jsx
- src/pages/Don.jsx
- src/components/KhoiGiao.jsx
- src/components/HoaDonKhach.jsx
- src/App.jsx
- src/noiDung/nd/donHang.js
- src/noiDung/nd/giaoHang.js
- src/noiDung/nd/index.js
- src/giaoDien/giao_hang.css
- src/main.jsx
- src/luuMay.js
- src/dungDatDon.js
- src/pages/KiemKhop.jsx
- src/pages/GioHang.jsx
- cong_cu/thu_KHMUA2.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~380 dòng app (giaoHang.js ~70, KhoiGiao ~150, ThanhToan / datDon / voucher ~60, theo dõi / đơn ~70, api / lỗi / canTuPos ~30) + ~70 CSS + ~550 thử.
**Phương án đơn giản nhất đã xét:** mọi quyết định (ghép ghi chú, hạn báo phí, xác nhận, nhớ địa chỉ, bước) là hàm thuần ở `giaoHang.js`; MỘT khối `KhoiGiao` cắm vào chỗ chọn
cách nhận hiện có; theo dõi dùng lại khối các bước + cơ chế hỏi lại hiện có. Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG tự tính / gửi phí giao; KHÔNG "trả khi nhận"; KHÔNG bản đồ / toạ độ; KHÔNG hẹn giờ giao; KHÔNG "miễn phí giao từ X đồng"; KHÔNG gọi `/giao/dia-chi`, KHÔNG gửi `ma_goi_y`; KHÔNG lưu `ma_bao_phi` / SĐT
  người khác trên máy (chỉ chữ địa chỉ + chi tiết của 3 đơn đã giao).
- KHÔNG thêm lối fetch; KHÔNG sửa `public/sw.js`, `thiet_ke/**`, `tu_chay/`, `.claude/`, `.github/`, `kiem_tra_truoc_khi_giao.js`, `TIEN_DO_APPKH.json`, `CLAUDE.md`,
  phần đăng nhập / mật khẩu / PIN (KH-MK-1), luồng nạp / thẻ.
- Chỉ push `git push -u origin viec/KH-MUA-2`. Không đụng `main`, không merge, không tạo PR.
