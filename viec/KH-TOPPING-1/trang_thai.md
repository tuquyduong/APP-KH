# KH-TOPPING-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- HEAD 8c43c49 · FETCH_HEAD 8c43c49 (bằng nhau — không kéo)
```
8c43c49 PHIEU: KH-TOPPING-1
3d80694 TIEN-DO: mo KH-TOPPING-1 (topping + ghi chu nhanh v20 + anh mon POS v21, Opus); hop dong /api/kh v21; thu App gui POS 29.11; quyet dinh 29.11 (1 anh / mon, khong gioi han topping)
65954ca TIEN-DO: KH-NHOM-1 (PR #47) + KH-DOI-1 (PR #48) xong; them KH-DOI-2, KH-IOS-1, KH-CAI-1 (cho); KH-TOPPING-1 them anh mon v21; quyet dinh 28-29.11; thu POS 28.11
```

## Chỗ giữ `topping_toi_da_phan` (A1)
`dungMenu.js` đã giữ NGUYÊN trả lời `/menu` trong `menu.dl` (`chonMenu(null, dl)`) → đọc `toiDaPhan(menu.dl)`, không thêm kho. `menuLuu.js` thêm trường này vào bản lưu
`kh_menu` (không thì lúc hiện bản lưu App mất giới hạn). Trang món nhận qua `monChoTrang(món, menu.dl)` ở `App.jsx` (MonTheoDuong.jsx ngoài phạm vi, chỉ chuyển `mon`).
`dungMenu.js` KHÔNG phải sửa.

## `public/sw.js` (C6)
Không đổi (bài thử canh băm `85d41f78f4f19d62` = bản 8c43c49). Đã đọc lại: sw chỉ giữ tệp cùng nguồn của App; ảnh POS ở máy khác nguồn (`VITE_POS_API`) → sw bỏ qua,
trình duyệt nhớ theo `Cache-Control: immutable` của POS (hợp đồng v21).

## Bài cũ đổi có chủ đích (D2)
- `cong_cu/thu_KHADMIN1.js` ca D2 (trình duyệt): chữ 🔒 của `menu.mon` đổi theo phiếu C9 ("POS › Sản phẩm (ảnh, topping, ghi chú nhanh)"). Đỏ trên gốc CÓ Chromium,
  xanh sau vá; KHÔNG trình duyệt thì ca bị bỏ qua → xanh trên gốc.
- `cong_cu/thu_KHMUA1.js` ca A2 (thuần): ghi chú cắt ở 100 → 200 (phiếu A3). Đỏ trên gốc ở mọi nơi. (Lần grep đầu bỏ sót vì bài dùng số trần, không tên hằng.)
- `cong_cu/thu_KHMUA1b.js` ca A2 (thuần): mục `/menu` không được `moi` — thêm miễn cho dòng `topping` (phiếu C8 đòi `moi: true`). Xanh trên gốc.
- `cong_cu/thu_KHND3e.js` đỏ ở máy này chỉ vì kho NÔNG (bài dò lịch sử commit KH-ND-3e); đã `git fetch --unshallow` (bước 1.3) → xanh, không sửa bài.

## Câu hỏi
**Cổng A11 chặn hai bài cũ phiếu bảo sửa thẳng (D2: "KHÔNG dùng `## Bài thử cũ sửa`").** `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 8c43c49^ HEAD viec/KH-TOPPING-1`:
```
✗ [A11] bài thử `cong_cu/thu_KHADMIN1.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
✗ [A11] bài thử `cong_cu/thu_KHMUA1b.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
```
(dòng ✗ [A16] cùng lần chạy — thiếu `SỐ CA cong_cu/thu_KHMUA1.js` — máy đã sửa trong `bang_chung_do.txt`.)
Hai bài không thể đỏ trên gốc khi cổng chạy không trình duyệt: KHADMIN1 đổi ở ca trình duyệt (bị BỎ QUA), KHMUA1b chỉ thêm MIỄN (gốc không có dòng `moi` để chặn).
Máy KHÔNG tự thêm ca đỏ để lách (skill bước 4). Xin chủ quán chọn một:
- (a) thêm vào phiếu mục `## Bài thử cũ sửa` ghi hai dòng:
  `cong_cu/thu_KHADMIN1.js — ca D2 đổi chữ chỉ đường menu.mon theo C9 (ca trình duyệt; đỏ trên gốc khi có Chromium)` ·
  `cong_cu/thu_KHMUA1b.js — ca A2 miễn dòng topping moi: true theo C8`; hoặc
- (b) cho máy thêm ca thuần đỏ trên gốc: KHADMIN1 "danh mục `menu.mon`.chiDuong = 'POS › Sản phẩm (ảnh, topping, ghi chú nhanh)'", KHMUA1b "dòng `topping` có `co: true, moi: true`, cửa GET /menu".
Mọi phần khác của việc đã xong và đã kiểm (xem dưới); trả lời xong máy chỉ còn chạy lại cổng, `/ra-soat`, báo cáo.

## Chỗ vá → đột biến (D3, `node viec/KH-TOPPING-1/dot_bien_tay.js --trinh-duyet` → TẤT CẢ ĐỘT BIẾN BỊ BẮT, 19/19)
| Chỗ vá | Đột biến |
|---|---|
| `gio.js` khoaDong xếp topping theo mã | VS-SO-DONG-THEO-THU-TU-BAM |
| `datDon.js` dongGui chỉ gửi topping khi có | VS-GUI-TOPPING-RONG |
| `datDon.js` monDatLai mang topping | BV-DAT-LAI-BO-TOPPING |
| `App.jsx` datLai truyền topping | BV-DAT-LAI-APP-BO-TOPPING |
| `gio.js` giaHinhDung × số ly | VS-GIA-HINH-DUNG-QUEN-SO-LY |
| `menuLoc.js` duongAnhMon chặn "//" | VS-ANH-NHAN-HAI-GACH |
| `gio.js` ghép ghi chú ≤ 200 | VS-GHEP-GHI-CHU-VUOT-200 |
| `gio.js` GHI_CHU_TOI_DA 200 | BV-GHI-CHU-CON-100 |
| `menuLuu.js` giữ giới hạn | BV-MENU-LUU-BO-GIOI-HAN |
| `menuLoc.js` toiDaPhan chặn 99 | VS-GIOI-HAN-KHONG-CHAN-99 |
| `gio.js` topping hết → không bán | VS-TOPPING-HET-VAN-BAN |
| `GioHang.jsx` key khoaDong | BV-KHOA-REACT-CU |
| `TrangMon.jsx` null = không giới hạn | VS-GIOI-HAN-CUNG-3-KHI-NULL |
| `TrangMon.jsx` thẻ hết không bấm | VS-THE-HET-VAN-BAM-DUOC |
| `GioHang.jsx` HET_HANG mã topping → đánh topping, không đánh dòng | VS-HET-HANG-TOPPING-DANH-DONG-MON |
| `MonO.jsx` ảnh lỗi → biểu tượng | BV-ANH-LOI-KHONG-VE-BIEU-TUONG |
| `TrangMon.jsx` thêm giỏ mang topping | BV-THEM-VAO-GIO-BO-TOPPING |
| `TrangMon.jsx` nút ghi chú theo chữ trong ô | VS-NUT-GHI-CHU-KHONG-THEO-O |
| `MonO.jsx` ảnh phủ ô Menu | BV-ANH-POS-KHONG-PHU |
Tên đột biến: VS-SO-DONG-THEO-THU-TU-BAM, VS-GUI-TOPPING-RONG, BV-DAT-LAI-BO-TOPPING, VS-GIA-HINH-DUNG-QUEN-SO-LY, VS-ANH-NHAN-HAI-GACH, VS-GHEP-GHI-CHU-VUOT-200,
BV-GHI-CHU-CON-100, BV-MENU-LUU-BO-GIOI-HAN, VS-GIOI-HAN-KHONG-CHAN-99, VS-TOPPING-HET-VAN-BAN, BV-KHOA-REACT-CU, VS-GIOI-HAN-CUNG-3-KHI-NULL, VS-THE-HET-VAN-BAM-DUOC,
VS-HET-HANG-TOPPING-DANH-DONG-MON, BV-ANH-LOI-KHONG-VE-BIEU-TUONG, BV-DAT-LAI-APP-BO-TOPPING, BV-THEM-VAO-GIO-BO-TOPPING, VS-NUT-GHI-CHU-KHONG-THEO-O, BV-ANH-POS-KHONG-PHU.

## Phát hiện
- `hoa_don[]` (tờ hoá đơn POS dựng sẵn, `HoaDonKhach`) — hợp đồng v20 chưa ghi dòng topping có nằm trong `hoa_don` không. App vẽ nguyên tờ POS (không tự ghép), nên đơn
  có `hoa_don` hiện topping đúng như POS dựng. Đề nghị chat POS ghi rõ vào hợp đồng (loai dòng topping trong `hoa_don`).
- `canTuPos.js` dòng `don_chi_tiet` chưa liệt kê `don.mon[].topping` (phiếu C8 không đòi) — /kiemkhop không canh trường này.
- `npm test` chạy mọi bài trình duyệt tuần tự: ~20+ phút ở máy làm việc.

## Kiểm (29.11)
- `node cong_cu/thu_KHTOPPING1.js` (Chromium 360 · 390 · 430): 148 đạt · 0 hỏng · `KHONG_TRINH_DUYET=1`: 34 đạt · 0 hỏng.
- `KHONG_TRINH_DUYET=1 npm test`: 70 đạt · 0 hỏng. `node kiem_tra_truoc_khi_giao.js --day-du` (có Chromium, dựng app): 73 đạt · 0 hỏng — K8 / K9 / K10 đạt (không tăng).
- `node viec/KH-TOPPING-1/dot_bien_tay.js --trinh-duyet`: TẤT CẢ ĐỘT BIẾN BỊ BẮT (19/19).
- `node tu_chay/cong.js tinh . 8c43c49^ HEAD viec/KH-TOPPING-1`: chỉ `✗ [A19]` (chưa ghi HEAD ĐÃ KIỂM — bình thường ở bước này).
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay …`: ✗ [A11] × 2 (xem ## Câu hỏi); ✗ [A16] SỐ CA thu_KHMUA1 đã bổ sung.
- `public/sw.js` dòng 15 (khác miền → bỏ qua) và dòng 17 (`/api…` → bỏ qua): ảnh POS không qua sw.

## Nghiệm thu ↔ bằng chứng (đếm đủ từng mục)
| Mục | Bằng chứng |
|---|---|
| A1 | ca toppingCua · ghiChuNhanh · toiDaPhan (10 giá trị) · menuLuu giữ giới hạn · monChoTrang |
| A2 | ca khác thứ tự = 1 dòng · khác so_phan = 2 dòng · docGio giỏ cũ / topping xấu / > 10 · chenDong + boDongDaGui · boTopping · nguồn key={khoaDong(d)}, không so tay |
| A3 | ca GHI_CHU_TOI_DA 200 · ghép / bỏ / chạm 200; màn: chạm nút → ô "Ít đá, Ít ngọt", chạm lại bỏ |
| A4 | ca giaHinhDung (hạng, × số ly) · hangTopCua Giờ vàng; màn: nút 61.500đ → 123.000đ |
| B1 | ca dongGui; màn: thân POST /don có topping, dòng không topping không có khoá |
| B2 | ca docBaoGia / docDon giữ topping, sai dạng → [] |
| B3 | ca loiTheoCode 3 mã + danh mục; màn: HET_HANG mã topping → lời POS + "Táo đỏ", giỏ đánh đúng topping, không "Hết hàng" dòng món |
| B4 | ca monDatLai; màn: "Đặt lại" mang Táo đỏ ×2, bỏ topping cũ |
| C1 | màn 360/390/430: 6 thẻ, hết mờ không bấm, ×1 → ×3, + mờ ở 3, − về 0 bỏ chọn, ảnh thẻ Quế hoa từ món topping, góc "4 phần · +21.000đ"; null → ×5 không mờ |
| C2 | màn: 4 nút đúng thứ tự, bật / tắt theo chữ trong ô, xoá tay → tắt; POS cũ không nút |
| C3 | màn: giá nút; thêm giỏ → dòng TD×3 KT×1 "Ít đá" 2 ly; cùng món khác topping → 2 dòng |
| C4 | màn: "+ Táo đỏ ×3 · Kỳ tử ×1" rồi "“Ít đá”"; HET_HANG → "Hết Táo đỏ" + "Bỏ topping này", nút Tiếp tục khoá, bỏ → gộp 1 dòng 3 ly; con_hang false → "Hết Tuyết Yến"; mã không còn → bỏ + chữ nhắc; ca trangThaiDong / boToppingKhongCon |
| C5 | màn: Thanh toán "+ Táo đỏ ×2 10.000đ"; Chi tiết đơn + Theo dõi đơn có dòng topping (khi không có hoa_don) |
| C6 | ca duongAnhMon 7 dạng; màn: ảnh POS Menu / Trang món (một ảnh) / Giỏ, phủ ô, alt, z-index trên khung; 404 → biểu tượng; nguồn lazy / decoding / cover / center; sw.js băm không đổi |
| C7 | màn: món nhom "topping" là prod-card thường có ảnh |
| C8 | ca canTuPos topping + menu_sp; thu_KHKHOP1 xanh |
| C9 | ca 10 khoá sửa được + chỉ đường menu.mon + kiemDanhMuc sạch; mọi chữ mới có `data-nd` (doi_chieu_demo.md liệt kê khoá) |
| D1 | thu_KHTOPPING1 đỏ trên gốc (bang_chung_do.txt), xanh sau vá |
| D2 | KHMUA1 / KHMUA1b / KHADMIN1 sửa đúng ca (mục trên) — vướng A11 (## Câu hỏi) |
| D3 | 19 đột biến, đủ 10 loại phiếu kể |
| D4 | so_anh/truoc + so_anh/sau, doi_chieu_demo.md |
| D5 | mục Kiểm — còn cổng `chay` (A11) |
| D6 | chủ quán thử tay sau gộp (POS thật): (1) POS cài 1 topping cho 1 món + 2 nút ghi chú nhanh + 1 ảnh món; (2) App mở món đó: chọn topping ×2, chạm "Ít đá", thêm giỏ — ảnh hiện ở Menu / Trang món / Giỏ; (3) đặt đơn QR nhỏ → quầy thấy đúng topping + ghi chú |
