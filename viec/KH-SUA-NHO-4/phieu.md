# KH-SUA-NHO-4 — bốn lỗi nhỏ đã ghi lại: màu dòng voucher ở Thanh toán, dòng chip nhãn khi mở thẳng màn kết quả trắc nghiệm, hộp tin giữa hai tab, bài thử thu_KHNHAC2
<!-- Chat App KH giao máy làm việc 11.12 tối. Việc thường [Th] (giao diện / dọn) — chạy thẳng; chỗ nào hoá ra không nhỏ / đụng tiền → dừng, ghi ## Phát hiện. -->
## Mục tiêu
1. Thanh toán (`ThanhToan.jsx`, khối "Voucher chưa dùng được"): voucher POS xét `dung_duoc: false` mà POS không gửi `ly_do` (lời dự phòng lấy từ `voucher_loi[]`) hiện chữ ĐỎ `vc-loi`,
   trong khi Giỏ hàng hiện XÁM `vc-ly` cho cùng tình huống. Thống nhất theo Giỏ: POS xét "chưa dùng được" → xám (`vc-ly`, khoá `gio.vc.lyDo`) dù lời là dự phòng;
   đỏ `vc-loi` chỉ khi POS không xét mã đó (POS cũ / không có `vouchers_xet`) — đúng như Giỏ. Không màu mới (K9). Không đổi số tiền, không đổi gửi / nhận với POS.
2. Nhãn món (KH-NHAN-MON): cờ "menu có nhãn" (thẻ chừa một dòng chip) chỉ được đặt khi Trang chủ / Menu vẽ → mở thẳng /tracnghiem (kết quả) thẻ không chừa dòng chip
   (tên / giá lệch hàng) hoặc nhảy một nhịp. Sửa: cờ đặt từ dữ liệu menu NGAY khi có (bản lưu trên máy lúc mở App, mỗi lần /menu về) ở MỘT chỗ — `dungMenu.js`
   (menu của cả App), không phụ thuộc màn nào vẽ trước. `monTheoNhan` bỏ nhãn thiếu tên giống `nhanMon`.
   Thêm (chat App KH 11.12, cùng khuôn): kho nhu cầu của thẻ món (`khoNhuCauDs`) cũng ghi ở MỘT chỗ đó (`ghiKhoTuMenu`) — mở thẳng /tracnghiem thẻ món ở màn kết quả có chip nhu cầu.
3. Hộp tin 🔔 (KH-THONG-BAO): hai tab cùng trình duyệt — tab B không biết tab A đã đọc tin / đổi khách / đăng xuất. Thêm nghe sự kiện `storage` ở `hopTin.js`:
   `kh_tin_da_doc` đổi → vẽ lại số trên chuông; `kh_chu` đổi / mất, `kh_token` mất, kho bị xoá hết → quên danh sách ngay (không còn hiện tin của khách trước).
4. `cong_cu/thu_KHNHAC2.js`: 4 ca phần Chromium hỏng cả trên gốc vì trang `/trong` + bó `/ham.js` của bài thử không khai charset (chữ có dấu trong regex vỡ) — sửa bài thử
   (khai `charset=utf-8`), không đổi điều bài kiểm.
## Phạm vi
- src/voucherGio.js — `dsChuaDung`: cờ `xet` = POS xét không dùng được
- src/monPos.js — `ghiKhoTuMenu` (kho nhu cầu + cờ nhãn), `layCoNhanMenu`, `layNhuCauMenu`; `dungNhuCauTuMenu` chỉ đọc; `monTheoNhan` lọc nhãn thiếu tên
- src/dungMenu.js — ghi kho thẻ món lúc có dữ liệu
- src/hopTin.js — nghe `storage`
- src/luuMay.js — export `KHOA_CHU`
- src/api.js — export `KHOA_TOKEN`
- cong_cu/thu_KHSUANHO4.js — bài mới
- cong_cu/thu_KHVOUCHER3.js — bài cũ đổi theo luật mới
- cong_cu/thu_KHNHAC2.js — bài cũ sửa (charset)
- viec/KH-SUA-NHO-4/** — hồ sơ, ảnh
KHÔNG đụng: src/noiDung/nd/keHoach.js, src/tiengNhac.js, src/nhacMay.js, src/iphone.js, TiengNhac.jsx, dungKeHoach.js, src/chinhSach.js.
## Nghiệm thu
- A1 Thanh toán: POS xét voucher không dùng được, không `ly_do` → dòng XÁM (`vc-ly`, màu `--muted`), khoá `gio.vc.lyDo`, lời `voucher_loi` — như Giỏ; POS cũ → đỏ như Giỏ.
- A2 Mở thẳng /tracnghiem → kết quả: menu có nhãn → MỌI thẻ món chừa đúng một dòng chip ngay lần vẽ đầu (không nhảy), tên / giá thẳng hàng; thẻ có chip nhu cầu theo
  `nhu_cau_ds` của POS; kho thẻ món không còn phụ thuộc Trang chủ / Menu.
- A3 `monTheoNhan` bỏ nhãn thiếu tên / tên trống (như `nhanMon`).
- A4 Hai tab: tab A đổi khách / đăng xuất → tab B không còn hiện chuông / tin của khách trước; tab A đọc tin → số trên chuông tab B giảm (không tải lại).
- A5 thu_KHNHAC2 Chromium xanh trên code này (4 ca charset hết hỏng), các ca khác không đổi.
- Không chữ mới cho khách (không khoá danh mục mới); K10 không tăng.
## Bài thử cũ sửa
- cong_cu/thu_KHNHAC2.js — chỉ khai `charset=utf-8` cho trang `/trong` và bó `/ham.js` của bài thử (4 ca Chromium hỏng trên gốc do bài thử); phần không trình duyệt không đổi (bản gốc vẫn xanh trên code PR)
## Bài thử cũ đổi theo luật mới (ĐỎ trên gốc — không xin miễn)
- thu_KHVOUCHER3: A3 — voucher POS xét không dùng được mà không `ly_do` → `xet: true` (xám như Giỏ) thay `xet: false` (đỏ).
## Phát hiện (không làm trong việc này)
- **Bảo mật — tab B vẫn là khách A sau khi tab A đăng xuất** (`src/api.js` `docToken`: `localStorage.getItem(KHOA_TOKEN) || tokenBoNho`): tab B từng đăng nhập giữ token
  trong bộ nhớ trang; tab A "Đăng xuất" xoá token ở localStorage nhưng tab B vẫn đọc `tokenBoNho` → mọi màn của tab B (Tài khoản, Ví, hộp tin khi hỏi lại…) còn gọi POS bằng
  token của A tới khi tải lại trang (POS không thu hồi token khi đăng xuất — đăng xuất chỉ ở máy). Tương tự: tab A đổi sang khách B → tab B vẫn giữ trạng thái App của A
  (dangNhap, dữ liệu đã tải), chỉ hộp tin được quên (việc này). Đề nghị một việc riêng: App.jsx nghe `storage` (`kh_chu` đổi / mất, `kh_token` mất) → `donPhien()`
  + bỏ `tokenBoNho` khi localStorage dùng được. Đụng phiên đăng nhập → việc bảo mật, cần duyệt kế hoạch.
- Bản menu lưu trên máy (`src/menuLuu.js`, `kh_menu`) không giữ `nhu_cau_ds` → khi App chỉ có bản lưu (mở lại trong 5 phút, mất mạng) chip nhu cầu dùng tên dự phòng
  của App (`layNhuCauDs`), nhu cầu quán tự thêm không có chip cho tới khi /menu về. Có từ trước; sửa nhỏ (thêm `nhu_cau_ds` vào `phanThem`) — việc sau nếu chủ quán muốn.
