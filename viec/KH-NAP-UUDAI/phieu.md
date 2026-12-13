# KH-NAP-UUDAI — khối gói nạp tiền ở tab Ưu đãi (dùng chung với Menu)

## Mục tiêu
Chủ quán 13.12 15:06: "Phần nạp tiền nên có trong mục Ưu đãi." Trước việc này Ưu đãi chỉ có nút "+" nhỏ trên thanh Số dư ví (khách đã đăng nhập); khối gói nạp đầy đủ
(ảnh POS, tên, "trả X → vào ví Y", nhãn thưởng, nút Nạp) chỉ nằm ở Menu › nhóm "Nạp tiền vào ví" (KH-NAP-2).
Tách khối đó thành MỘT thành phần dùng chung `src/components/KhoiGoiNap.jsx` — Menu dùng lại y nguyên (không đổi hiển thị) — và đặt vào Ưu đãi, cột phải.

## Nghiệm thu
- A Ưu đãi: khối gói nạp ở cột phải `.ud-cot` (thứ hai), NGAY DƯỚI "Các loại thẻ hội viên" (khách chưa đăng nhập) / ngay dưới ví voucher + lịch sử điểm
  (`UuDaiVoucherDiem`, đã đăng nhập). Tiêu đề kiểu mục của Ưu đãi (`.sec-head h2` — hoa của demo, như "Chương trình đặc biệt", "Các loại thẻ hội viên"); dòng phụ,
  thẻ gói, nút "Nạp", dòng nhỏ cuối giống Menu.
- A Bấm "Nạp" ở Ưu đãi: đã đăng nhập → /uudai/vi/nap?goi=<mã> (luồng nạp KH-NAP-1); chưa đăng nhập → tuyến napvi cần đăng nhập → /dangnhap?tiep=/uudai/vi/nap?goi=<mã>
  → đăng nhập xong về ĐÚNG Thanh toán nạp gói đó (luồng có sẵn của App.jsx + luongDangNhap.js, cùng đường Menu đang dùng).
- A Ẩn cả khối (không khung rỗng, không số bịa — K3) khi: POS trả rỗng / lỗi / chưa về; gói hỏng bị bỏ hết; công tắc chung `hien.vt.nap` tắt; công tắc MỚI
  `hien.ud.nap` tắt. Công tắc `hien.menu.nap` chỉ của Menu (tắt không ẩn Ưu đãi) và `hien.ud.nap` không đụng Menu.
- A Menu không đổi hiển thị: khối Menu vẽ qua KhoiGoiNap với tiêu đề cũ (cat-title + ảnh nhóm Nạp, `menu.nap.tieuDe`); ảnh Menu › Nạp tiền gốc ↔ nhánh trùng từng điểm ảnh.
- A danh mục /admin: MỚI `hien.ud.nap` (battat, mặc định BẬT) và `ud.nap.tieuDe` "Nạp tiền vào ví" — nhóm "Ưu đãi". Dòng phụ / nút / dòng nhỏ dùng chung khoá Menu
  (`menu.nap.phu`, `menu.nap.nut`, `menu.nap.aria`, `vt.goi.*`). Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin (kiemDanhMuc sạch).
  Mục mới tới được ở /admin: Đi tới màn Ưu đãi → Chữ của màn này (nhóm Ưu đãi + Menu + Ví của tôi đã gắn cho tuyến uudai) / Tìm chữ "Nạp tiền vào ví".
- A 360 / 390 / 430 / 820 / 1280 px: khối trong cột, thẻ không tràn, nút Nạp trong thẻ (≥ 44 px), trang không tràn ngang; màn rộng cột phải không vỡ.
- K9 màu / phông chỉ của demo (không thêm CSS); K10 chữ cứng không tăng (tệp mới 0).
- Ảnh duyệt cho chủ quán: so_anh/ud_nap_<390|820>_<vanglai|dangnhap>.png.

## Phạm vi
- thiet_ke/QUYET_DINH_APPKH.md
- viec/KH-NAP-UUDAI/phieu.md
- viec/KH-NAP-UUDAI/bang_chung_do.txt
- viec/KH-NAP-UUDAI/trang_thai.md
- viec/KH-NAP-UUDAI/doi_chieu_demo.md
- viec/KH-NAP-UUDAI/so_anh/*.png
- src/components/KhoiGoiNap.jsx
- src/pages/Menu.jsx
- src/pages/UuDai.jsx
- src/App.jsx
- src/noiDung/nd/taiKhoan.js
- cong_cu/thu_KHNAPUUDAI.js
- cong_cu/thu_KHNAP2.js
- cong_cu/thu_KHHD43.js
- cong_cu/thu_KHUUDAIGON.js

## Bài cũ đổi theo luật mới
KHÔNG miễn — bản sửa đỏ trên gốc (đọc nguồn), là bài đỏ hợp lệ, có SỐ CA trong bang_chung_do.txt:
cong_cu/thu_KHNAP2.js — thẻ gói + nút Nạp chuyển từ Menu.jsx sang KhoiGoiNap.jsx: ca đọc nguồn Menu đọc cả tệp đó; thêm ca A4 "Menu vẽ <KhoiGoiNap>" (đỏ trên gốc).
cong_cu/thu_KHHD43.js — A4 ảnh gói nạp: anhTheoMa nay ở KhoiGoiNap.jsx (Menu vẽ <KhoiGoiNap>) thay vì Menu.jsx.
cong_cu/thu_KHUUDAIGON.js — C4 thứ tự Ưu đãi: cột phải thêm <KhoiGoiNap …/> sau ví voucher / bảng loại thẻ.

## Ngân sách
~45 dòng src (phần lớn là dời khối Menu sang tệp mới) + ~260 dòng thử.
**Phương án đơn giản nhất đã xét:** không viết khối mới cho Ưu đãi — dời nguyên khối Menu ra KhoiGoiNap (tiêu đề truyền vào theo kiểu từng màn, công tắc riêng `bat`);
dùng lại CSS `menu_nap.css` / `vi_tien.css`, chữ của Menu, kho `cuaGoiNap`; bấm Nạp đi đúng lambda Menu đang dùng (`di(taoDuongDan('napvi', { goi }))`) — luồng đăng nhập
giữ đích đã có sẵn. Không CSS mới, không cửa POS mới, không thư viện.
