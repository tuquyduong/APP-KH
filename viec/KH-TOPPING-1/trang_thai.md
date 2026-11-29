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
- `cong_cu/thu_KHADMIN1.js` ca D2: chữ 🔒 của `menu.mon` đổi theo phiếu C9 ("POS › Sản phẩm (ảnh, topping, ghi chú nhanh)"). Đỏ trên gốc (có Chromium), xanh sau vá.
- `GHI_CHU_TOI_DA` 100 → 200 và khoá dòng giỏ: không bài cũ nào canh số 100 / khoá cũ (grep `GHI_CHU_TOI_DA`, `d.ghi_chu}` trong cong_cu/) → không sửa bài cũ nào khác.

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
