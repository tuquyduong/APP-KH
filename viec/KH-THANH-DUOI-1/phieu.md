# KH-THANH-DUOI-1 — Thanh điều hướng dưới to hơn một chút (chủ quán 07.12)

<!-- Chat App KH soạn 07.12.2026 08:25. **Sonnet**, việc giao diện thường, KHÔNG chờ duyệt kế hoạch (chủ quán 05.12: chat duyệt thay).
     Nguồn: chủ quán 07.12 07:58 (qua thư POS `YEU_CAU_POS_GUI_APPKH_07122026b.md` mục 1, ảnh iPhone): "Thanh ở dưới cho to lên 1 chút".
     Đây là quyết định của chủ quán → được KHÁC demo (ghi vào `doi_chieu_demo.md`: "chủ quán 07.12 yêu cầu thanh dưới to hơn"; chat ghi vào `thiet_ke/QUYET_DINH_APPKH.md` khi gộp).
     KHÔNG chồng tệp: KH-SUA-TONG-1 (TheoDoiDon, ThanhToan, App.jsx, dungMenu.js, Menu.jsx, GioHang.jsx, nd/donHang.js…) và KH-SUA-TONG-3 (CheDoSua*, QuanTri) đang / sắp chạy
     → việc này CHỈ sửa thanh dưới: `src/components/ThanhTab.jsx` + tệp CSS MỚI `src/giaoDien/thanh_duoi.css` (nạp sau `demo*.css`). KHÔNG sửa `demo_1.css`, `man_rong.css`, `App.jsx`. -->

## Mục tiêu
Thanh dưới (Trang chủ · Menu · Giỏ hàng · Ưu đãi · Tài khoản) dễ nhìn, dễ chạm hơn trên điện thoại; mọi cỡ màn không vỡ, không che nội dung.

## Nghiệm thu
- A1 Trên điện thoại (bề ngang < 1024 px): biểu tượng tròn của tab to hơn khoảng 15–20 % (hiện 32 px → khoảng 37–38 px), chữ nhãn to hơn 1–2 px so với bây giờ, chiều cao thanh tăng tương ứng;
  vẫn chừa vùng an toàn đáy iPhone (`env(safe-area-inset-bottom)`), không mất viền vàng / nền lụa / dấu ◆ dưới tab đang chọn / số món trên tab Giỏ hàng. Các số đặt MỘT chỗ có tên (biến CSS trong
  `thanh_duoi.css`). Đọc mọi luật `.tabbar` / `.tab` / `.tabmed` / `.tab-so` hiện có (`demo_1.css` dòng ~12, ~152, ~227, ~300; `man_rong.css`) để ghi đè đúng thứ tự ưu tiên — không `!important` mới
  trừ khi luật cũ đã dùng `!important` (ghi lý do).
- A2 Nội dung cuối mọi màn có thanh dưới KHÔNG bị thanh che (khoảng đệm đáy màn tăng theo đúng chiều cao thanh mới — tìm chỗ đang đặt đệm đáy; nếu chỗ đó ngoài Phạm vi thì ghi `## Câu hỏi`).
- A3 Màn rộng ≥ 1024 px (mẫu màn to, `man_rong.css`) KHÔNG đổi.
- A4 Chữ to theo cài đặt máy (130 %) không tràn / không xuống dòng làm vỡ thanh ở 360 px ("Tài khoản", "Giỏ hàng").
- A5 Trong khung App iPhone (bọc) thanh vẫn đúng vùng an toàn (bài cũ KH-IOS-WEB-4 / -5 xanh).
- Ảnh trước / sau ở 360 / 390 / 430 × 844 (cả chữ 100 % và 130 %) vào `viec/KH-THANH-DUOI-1/so_anh/` — chat gửi chủ quán xem.
- Không có chữ mới (nếu có → mục danh mục + `data-nd`).

## Kiểm
- K1 Bài MỚI `cong_cu/thu_KHTHANHDUOI1.js` (phần thuần `KHONG_TRINH_DUYET=1`: biến CSS có trong `thanh_duoi.css`, tệp được nạp sau demo; phần Chromium: đo cỡ biểu tượng / chữ / chiều cao thanh ở 3 cỡ màn,
  phần tử cuối của Trang chủ / Menu / Tài khoản nằm trên thanh, 1024 px không đổi, chữ 130 % không tràn). Đỏ trên gốc.
- K2 `viec/KH-THANH-DUOI-1/dot_bien_tay.js` ≥ 2 đột biến, mỗi cái ĐỎ.
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay` ĐẠT (mốc `origin/main`); `bang_chung_do.txt` (SỐ CA), `doi_chieu_demo.md`, `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>`.

## Phạm vi
- viec/KH-THANH-DUOI-1/**
- src/components/ThanhTab.jsx
- src/giaoDien/thanh_duoi.css
- cong_cu/thu_KHTHANHDUOI1.js
- cong_cu/thu_KHIOSWEB4.js
- cong_cu/thu_KHIOSWEB5.js
- cong_cu/thu_KHUI4.js

## Bài thử cũ sửa
- cong_cu/thu_KHIOSWEB4.js, cong_cu/thu_KHIOSWEB5.js, cong_cu/thu_KHUI4.js — chỉ khi khoá cứng chiều cao / cỡ thanh dưới cũ: đổi đúng ca đó, thêm ca ĐỎ trên gốc, ghi tên ca vào `trang_thai.md`.

## Ngân sách
~40 dòng CSS / JSX + ~200 dòng thử. Tệp khác cần sửa → `## Câu hỏi`.

## Đổi cấu trúc DB
không

## Thư viện mới
không
