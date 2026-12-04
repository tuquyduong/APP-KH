# KH-SUA-2 — Gom lỗi nhỏ (21 mục) sau ADMIN-1 / THE-3 / QC-1 / VC-2 / NAP-1 / NHANH-2 / HUY-1 / MK-1 / MUA-2

<!-- Chat App KH soạn 03.12.2026 14:30. **Sonnet**, KHÔNG chờ duyệt kế hoạch. Chủ quán 03.12 13:02 mở làn A (thư POS `YEU_CAU_POS_GUI_APPKH_03122026.md`).
     Nguồn: sổ `TIEN_DO_APPKH.json` mục KH-SUA-2 (23 mục, gom 16.11 → 01.12). Việc này làm 21 mục; HOÃN (14) và (21) (dời code giữa tệp — đụng việc song song, làm sau khi gộp CN 06.12);
     mục (19): chủ quán đồng ý bỏ (bản 2, 03.12 15:00). Mỗi mục: đọc code thật (CLAUDE.md §1) — mục nào đã được việc khác sửa thì ghi "đã xong ở <việc / commit>" vào `trang_thai.md`, có ca thử chứng minh, bỏ qua.
     Song song: KH-ADMIN-2 (CheDoSua*, quanTri.js, manNhom.js), KH-IOS-WEB-1/-2/-3/-4, KH-CAI-1, KH-UI-4, KH-THU-2, KH-CHU-MA-1. Đọc CLAUDE.md §1, §5, §8, §9, §11. -->

## Mục tiêu
Dọn 21 lỗi nhỏ khách hoặc chủ quán đã / có thể gặp, mỗi lỗi một ca thử, để sau khai trương App sạch lỗi vặt. Không đổi tính năng.

## Nghiệm thu
(Số mục theo sổ; mỗi mục ≥ 1 ca thử ĐỎ trên gốc trừ khi "đã xong ở việc khác".)
- B1 /admin đổi tên một ngày lễ → mất gợi ý quà (`kh.leQua` khớp theo TÊN); đổi tên 1 trong 3 ngày Tết → Tết hiện 2 lần (`holList` gộp theo TÊN) → khớp theo MÃ (`kehoach.js`,
  `pages/TienIch.jsx`, `nd/keHoach.js`). Sau mục này chủ quán đổi tên lễ / Tết ở /admin an toàn (sổ 16.11 dặn tạm đừng đổi — chat bỏ dặn khi gộp).
- B2 Nút xoá dòng giỏ (`GioHang.jsx` `cart-xoa`) gắn `data-nd` (khoá có sẵn hoặc thêm mục danh mục).
- B3 `public/sw.js` bỏ `/kiemkhop` khỏi danh sách (trang nội bộ không cần lưu cho khách).
- B4 `quangCao.js` viết `️` / `‍` thành mã thoát (không ký tự ẩn trong nguồn).
- B5 Chào mừng: thẻ không vẽ được + hạn POS không đọc được → chữ hạn hiện 2 lần → hiện 1 lần.
- B6 Nhãn /admin `ud.the.chipDb` "(chưa có hạng)" sai nghĩa → sửa tên mục cho đúng nghĩa thật (đọc code xem chip hiện khi nào).
- B7 Chú thích đầu `KiemKhop.jsx` đúng với code hiện nay.
- B8 Ca thử VC-2 "đã báo giá → thôi hỏi POS → không ô nào tích" + đột biến điều kiện hỏi.
- B9 `GioHang.jsx`: báo giá lỗi → xoá báo giá cũ (`bgCu`) để không thoáng hiện tích / câu đỏ cũ lúc chờ.
- B10 App bỏ mã đang ở ô mã khỏi danh sách voucher gửi đi (chống giảm 2 lần).
- B11 NAP-1: tắt `hien.nap.dn` ở /admin thì không còn câu "đã xong" (như `hien.the.cm`) — xem lại cùng thẻ.
- B12 NHANH-2: báo giá chưa có `choMs` (4G treo → Giỏ khoá + vòng mãi) → đặt hạn chờ (dùng hạn sẵn có của `goi`, không thêm hằng mới nếu có sẵn).
- B13 NHANH-2: vòng loé khi xoá món cuối trong 600 ms → không loé.
- B15 POS 19.11: mã ở ô mã trùng voucher → POS báo ở dòng giảm loại `ma_giam` (không có dòng voucher) → ô voucher đó phải hiện "đang dùng" (`trangThaiVoucher` hôm nay ra "chờ") + ca thử.
- B16 Ca thử `expires_at` dạng CHỈ NGÀY `YYYY-MM-DD` (bài VC-2 đang dùng dạng có giờ) — đọc đúng theo CLAUDE.md §6.
- B17 HUY-1: nút "Xem ví" ở Theo dõi đơn sát các bước bên dưới → thêm khoảng cách (giá trị khoảng cách có sẵn trong demo).
- B18 HUY-1: biểu tượng `DonHuy` 18 (check) vs 16 (warning) → thống nhất một cỡ theo demo; gộp 2 biểu thức ba ngôi lặp ở `datDon.js` `docDon`.
- B19 MK-1: Hồ sơ › Bảo mật còn lối đặt / đổi PIN thứ hai (`PinSheet`, `HoSo.jsx`) cạnh "Mật khẩu & mã PIN". **Chủ quán ĐỒNG Ý BỎ (03.12 14:51):** bỏ lối đặt / đổi PIN
  ở Hồ sơ › Bảo mật (`HoSo.jsx`), chỉ giữ "Mật khẩu & mã PIN"; `tk.thongTin.phu` bỏ chữ "mã PIN". KHÔNG xoá `PinSheet` (Ví, đặt đơn còn dùng); mục danh mục chỉ Hồ sơ dùng thì
  giữ khoá (không xoá khoá đã có bản /admin), ghi vào `trang_thai.md`.
- B20 MK-1: bấm "Lưu mật khẩu" rồi Back khi `PUT /toi/mat-khau` đang chạy → lỗi trả về muộn vẫn vào App → bỏ kết quả nếu khách tạm đã xoá (màn đã rời).
- B22 MK-1: `PinBatBuoc` bị gỡ khi bảng đang mở (`TheoDoiDon` đổi khối) → thêm ca thử (sửa nếu đỏ).
- B23 MUA-2: nút trả bật thoáng qua trước khi `/giao/cai-dat` về khi mở sẵn Giao → giữ khoá tới khi cài đặt về.
- `nd/taiKhoan.js` (KH-IOS-WEB-2 đang thêm mục `ht.*`): CHỈ đổi đúng dòng mục cần (B6, B11), không thêm / xếp lại mục.
- K5 — luồng hợp lệ KHÔNG đổi: đặt đơn, báo giá, voucher, ví, PIN, Kế hoạch / lễ, /admin chạy như cũ (bài cũ xanh). Ảnh bài cũ chỉ đổi ở đúng chỗ mục sửa (liệt kê từng ảnh + mục).
- Mọi chữ / nút mới (nếu có) là mục danh mục + `data-nd` (§11), tới được ở /admin; nhóm / tuyến mới (nếu có) ghi vào `trang_thai.md` mục "Gắn manNhom khi gộp"
  (`src/noiDung/manNhom.js` chưa có ở main — KH-ADMIN-2).

## Kiểm
- K1 Bài MỚI `cong_cu/thu_KHSUA2.js` (phần thuần chạy được `KHONG_TRINH_DUYET=1`; phần Chromium 390×844 cho mục giao diện / thời điểm: B2, B5, B9, B12, B13, B17, B20, B22, B23).
  Ca đặt tên theo mục (`B1 …`, `B9 …`) để soát đối chiếu. Đỏ trên gốc.
- K2 `viec/KH-SUA-2/dot_bien_tay.js` ≥ 1 đột biến / mục có code đổi, mỗi cái ĐỎ.
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay` ĐẠT; ảnh trước / sau của mục giao diện vào `viec/KH-SUA-2/so_anh/`; `bang_chung_do.txt` (SỐ CA), `trang_thai.md`
  (bảng 23 mục: làm / đã xong ở việc khác / hoãn (14)(21)) + `HEAD ĐÃ KIỂM: <SHA>`.

## Phạm vi
- viec/KH-SUA-2/**
- src/kehoach.js
- src/quangCao.js
- src/datDon.js
- src/dungDatDon.js
- src/voucherGio.js
- src/hoaDon.js
- src/pages/TienIch.jsx
- src/pages/GioHang.jsx
- src/pages/ThanhToan.jsx
- src/pages/UuDai.jsx
- src/pages/TheoDoiDon.jsx
- src/pages/KiemKhop.jsx
- src/pages/HoSo.jsx
- src/pages/MatKhauPin.jsx
- src/pages/ViTien.jsx
- src/components/**
- src/giaoDien/gio_xoa.css
- src/giaoDien/*.css
- src/noiDung/nd/keHoach.js
- src/noiDung/nd/donHang.js
- src/noiDung/nd/theHang.js
- src/noiDung/nd/taiKhoan.js
- src/noiDung/nd/viTien.js
- src/noiDung/nd/menu.js
- src/noiDung/nd/trangChu.js
- public/sw.js
- cong_cu/thu_KHSUA2.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~250 dòng code + ~500 dòng thử. Tệp cần sửa không có trong Phạm vi → `## Câu hỏi` (không tự thêm). **Phương án đơn giản nhất đã xét:** mỗi mục sửa tại chỗ, nhỏ nhất có thể;
không dời code giữa tệp. Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## KHÔNG làm
- (14) dời `CUA_NGAM` / `ngam()` khỏi `api.js`; (21) tách `OMatKhau` / `OSdtAn` khỏi `DangNhap.jsx`, `dungGiuBack` khỏi `PinBatBuoc.jsx` — HOÃN (việc sau CN 06.12).
- Không đổi tính năng, không đổi luồng tiền / điểm / voucher ngoài đúng lỗi ghi ở mục. Không đổi hợp đồng /api/kh.
- Không sửa tệp của việc song song (mục Cấm).

## Cấm
- KHÔNG sửa: `src/api.js`, `src/App.jsx`, `src/pages/DangNhap.jsx`, `src/pages/TaiKhoan.jsx`, `src/pages/HoTro.jsx`, `src/pages/QuanTri.jsx`, `src/components/CheDoSua.jsx`,
  `src/components/CheDoSuaBang.jsx`, `src/noiDung/quanTri.js`, `src/noiDung/nd/khungChung.js`, `src/noiDung/nd/index.js`, `src/dinhDang.js`, `src/iphone.js`,
  `src/giaoDien/giaoDien.css`, `src/giaoDien/che_do_sua.css`, `src/giaoDien/demo_*.css`, `index.html`, `thiet_ke/**`, `kiem_tra_truoc_khi_giao.js`, `CHECKLIST_CODE.md`, `tu_chay/**`.
  Mục cần một tệp trong danh sách này (vd B11 nếu cần `QuanTri.jsx`) → ghi `## Câu hỏi`, làm các mục khác trước.
- Chỉ push `git push -u origin viec/KH-SUA-2`. Không đụng `main`, không merge, không tạo PR.
