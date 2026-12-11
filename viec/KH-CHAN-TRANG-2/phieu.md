# KH-CHAN-TRANG-2 — Chân trang web chỉ ở Trang chủ
<!-- Chủ quán 11.12 09:00 chọn A (sổ QUYET_DINH_APPKH 11.12). Việc thường [Th], chat App KH làm. -->
## Mục tiêu
Khối thông tin hộ kinh doanh ĐẦY ĐỦ (chân trang web 3 tầng của KH-PHAP-LY-1) chỉ hiện ở cuối **Trang chủ** — NĐ 52/2013 sửa bởi 85/2021 bắt công bố trên trang chủ.
Các trang khác (Chính sách, Menu, Giỏ, Ưu đãi, Về Tứ Quý Đường…) không có chân trang. App iPhone vẫn không có.
## Phạm vi
src/App.jsx (điều kiện vẽ `ChanTrang`), src/noiDung/manNhom.js (nhóm "Chân trang" → Trang chủ, bỏ khỏi mọi màn), ghi chú PhapLy.jsx / nd/phapLy.js.
Bài: thu_KHCHANTRANG2 (mới), thu_KHUI4 (A1 / A2 / A3 / A7 / k5 theo luật mới), thu_KHADMIN2 (A2 danh sách nhóm mọi màn).
Không thêm chữ / mục /admin mới (dùng lại `hien.ct` và các mục `ct.*`, `pl.*`).
## Nghiệm thu
- A1 `/trangchu` có chân trang đủ tên hộ, số ĐKHKD, MST, người đại diện (390 + 1440).
- A2 `/menu`, `/chinh-sach-rieng-tu`, `/giohang`, `/uudai`, `/ve-tu-quy-duong` không có `.ctw`.
- A3 /admin: "Chữ của màn này" ở Trang chủ có nhóm Chân trang; Menu / Chính sách không.
