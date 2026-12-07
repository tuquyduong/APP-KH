# KH-SUA-TONG-1 — Đơn / tiền rõ ràng (T-01…T-04) + Menu tự làm mới món còn / hết (thư POS 07.12)

<!-- Chat App KH soạn 07.12.2026 08:00. **Opus** (màn tiền / đơn, có bài Chromium), việc giao diện — KHÔNG chờ duyệt kế hoạch (chủ quán 05.12: chat duyệt thay; App chỉ HIỂN THỊ, không tính tiền).
     Nguồn: `viec/KH-THU-TONG-1/bao_cao_loi.md` (T-01…T-04, ảnh `so_anh/T-01…T-04.png`) + Phát hiện của KH-TB-WEB (`viec/KH-TB-WEB/trang_thai.md`).
     Thêm 07.12 07:55: phần LM (Menu tự làm mới) theo thư POS — cùng tệp Thanh toán / App.jsx nên gộp vào đây. Mở SAU khi gộp KH-SUA-TONG-4 (cùng `nd/donHang.js`) và KH-TB-WEB (cùng `App.jsx`, `TheoDoiDon.jsx`). Chạy song song KH-SUA-TONG-3 (/admin: CheDoSua*, QuanTri, quanTri.js) — KHÔNG sửa các tệp đó.
     Đọc CLAUDE.md §1, §5, §6, §11, LUAT_XAY_APP §2 "quy tắc tiền chỉ ở máy chủ POS" — App chỉ hiện số POS trả, KHÔNG tự cộng / trừ ra số mới. -->

## Mục tiêu
Khách đang trả tiền / theo dõi đơn không hoang mang: số trên màn cộng ra đúng tổng, biết vì sao không đặt được, không lỡ tay huỷ đơn, hết phiên thì được báo.

## Nghiệm thu
- T-01 Theo dõi đơn (đơn chờ trả / đơn giao chờ trả) khi `hoa_don[]` rỗng (nhánh tự vẽ ở `TheoDoiDon.jsx`): thêm dòng giảm từ `don.giam` (hợp đồng v12 — tên trường / cách hiện chỉ lấy từ
  `thiet_ke/HOP_DONG_API_KH.md` "Ghi chú v12"; giảm bằng 0 / vắng → không hiện dòng) để món + phí giao − giảm = Tổng như POS trả. Không tự tính giảm; `giam` không phải số → ẩn (K3).
  Có `hoa_don[]` thì giữ nguyên `HoaDonKhach`. Bật lại ca "BIẾT LỖI: T-01" của `cong_cu/thu_KHTONG1.js` thành ca thường.
- T-02 Hết phiên (401) lúc đang dùng (vd bấm Đặt ở Thanh toán): App vẫn thoát phiên như nay (GIỮ dữ liệu trên máy — CLAUDE.md §8) nhưng HIỆN lời báo "Phiên đăng nhập đã hết — đăng nhập lại
  để tiếp tục" (mục danh mục mới, sửa được ở /admin) và đưa khách tới `/dangnhap?tiep=<trang đang đứng>` nếu trang đó cần đăng nhập (Thanh toán, Tài khoản…); trang ai cũng xem (Trang chủ,
  Menu) thì ở lại trang đó, chỉ báo. Đăng nhập lại xong về đúng trang (đơn "chưa rõ kết quả" vẫn theo luồng sẵn có). "Đăng xuất" tự bấm KHÔNG hiện lời báo hết phiên. Bật lại ca "BIẾT LỖI: T-02".
- T-03 Thanh toán khi giỏ có món `con_hang === false` (mở thẳng, tải lại, Back, menu làm mới): hiện lời "<tên món> vừa hết — bỏ món này khỏi giỏ để đặt tiếp" (mục danh mục, có `{mon}`)
  + nút "Về giỏ hàng" (dùng lại nút / khuôn sẵn có của nhánh `monLoi`). Nút đặt vẫn khoá. Bật lại ca "BIẾT LỖI: T-03".
- T-04 "Huỷ đơn" ở Theo dõi đơn chờ trả + "Huỷ đơn đó" ở Thanh toán (`ThanhToan.jsx`, cùng khuôn K4): chạm → hỏi lại MỘT lần (khuôn `src/components/HoiXoa.jsx` sẵn có hoặc khuôn hỏi lại
  tương đương đã có trong demo; chữ là mục danh mục) → "Huỷ" mới gọi `huyDon`; "Không" đóng hỏi, đơn còn nguyên. Bấm đúp không gọi hai lần.
- T-TB (Phát hiện KH-TB-WEB) Thẻ mời bật thông báo ở Theo dõi đơn chỉ hiện cho đơn App (`kenh` = `app` hoặc vắng — hợp đồng "Ghi chú v12"), KHÔNG hiện cho đơn quầy (`kenh` = `quay`).
  Sửa ở chỗ gọi `TheMoiThongBao` trong `TheoDoiDon.jsx` (không sửa `thongBaoDay.js` nếu không cần).
- LM (thư POS `YEU_CAU_POS_GUI_APPKH_07122026.md`, hợp đồng KHÔNG đổi — vẫn v39): chủ quán bật / tắt "Bán không kiểm kho" ở POS mà App web vẫn hiện món cũ tới khi tải lại trang.
  Hiện `src/dungMenu.js` giữ menu 5 phút (`menuConMoi` ở `src/menuLuu.js`) và KHÔNG lấy lại khi App hiện lại. Sửa:
  (1) gọi lại `GET /menu` (ngầm) khi App / tab hiện lại (`visibilitychange` → visible; trong khung App iPhone App.jsx đã phát lại sự kiện này khi quay lại App) — bỏ qua mốc 5 phút;
  (2) mỗi ~60 giây khi đang ở Menu / Trang món / Giỏ (tab đang hiện) — hằng số đặt một chỗ có tên; (3) trước khi vào Thanh toán (lấy mới, không chờ chặn màn).
  Không giật màn: dữ liệu mới GIỐNG bản đang có → không đổi tham chiếu / không vẽ lại; lỗi mạng khi làm mới ngầm → giữ bản cũ, KHÔNG hiện lỗi, không xoá bản lưu.
  Giỏ có món vừa hết: KHÔNG tự xoá — dòng giỏ có nhãn hết hàng và khoá "Tiếp tục" (đọc code: đã có — chỉ thêm ca thử chứng minh sau làm mới). `public/sw.js` không giữ `/api` (đã đúng — ca thử tĩnh).
  Ca Chromium: POS giả đổi `con_hang` của một món → ẩn / hiện tab (hoặc chờ đồng hồ giả 60 s) → thẻ món mờ "Đã bán hết" mà KHÔNG tải lại trang; POS giả trả 500 lúc làm mới → vẫn hiện bản cũ, không lỗi.
- K5 — luồng hợp lệ không đổi: đặt đơn (ví, ví + QR, chỉ QR, giao), huỷ đơn chờ (sau khi xác nhận) nhả ví, đơn đã trả, tiền về, Đăng xuất, đăng nhập lại sau 401 → "Gửi lại đúng đơn này"
  chạy như cũ (bài KHMUA1*, KHHUY1, KHGIAO*, KHTONG1, KHTBWEB xanh). Ảnh bài cũ chỉ đổi ở đúng chỗ mục sửa.
- Mọi chữ mới có khoá danh mục + `data-nd`, sửa được và tới được ở /admin (Đi tới màn → Chữ của màn này / Tìm chữ) — ghi các khoá đã thêm vào `trang_thai.md`.

## Kiểm
- K1 Bài MỚI `cong_cu/thu_KHSUATONG1.js` (phần thuần `KHONG_TRINH_DUYET=1`; phần Chromium 390×844 cho T-01…T-04, T-TB) — dùng POS giả `viec/KH-THU-TONG-1/pos_gia.js` (có công tắc hết phiên,
  hết hàng). Đỏ trên gốc. `thu_KHTONG1.js`: đổi 3 ca BIẾT LỖI thành ca thường (ghi ở Bài thử cũ sửa).
- K2 `viec/KH-SUA-TONG-1/dot_bien.py` hoặc `dot_bien_tay.js`: mỗi mục ≥ 1 đột biến `VS-…` (vá sai) + 1 `BV-…` (bỏ vá), mỗi cái ĐỎ (màn tiền / đơn — LUAT_XAY_APP §6.2).
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay` ĐẠT (mốc `origin/main`); ảnh trước / sau vào `viec/KH-SUA-TONG-1/so_anh/`; `bang_chung_do.txt` (SỐ CA), `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>`.

## Phạm vi
- viec/KH-SUA-TONG-1/**
- src/pages/TheoDoiDon.jsx
- src/pages/ThanhToan.jsx
- src/App.jsx
- src/api.js
- src/dungDatDon.js
- src/dungMenu.js
- src/menuLuu.js
- src/pages/GioHang.jsx
- src/pages/Menu.jsx
- src/pages/MonTheoDuong.jsx
- src/datDon.js
- src/components/HoiXoa.jsx
- src/components/HoaDonKhach.jsx
- src/noiDung/nd/donHang.js
- src/noiDung/nd/khungChung.js
- src/noiDung/dangNhap.js
- src/noiDung/manNhom.js
- src/giaoDien/*.css
- cong_cu/thu_KHSUATONG1.js
- cong_cu/thu_KHTONG1.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt
- viec/KH-THU-TONG-1/pos_gia.js

## Bài thử cũ sửa
- cong_cu/thu_KHTONG1.js — ca "BIẾT LỖI: T-01 / T-02 / T-03" thành ca thường (đỏ trên gốc vì lỗi còn).
- cong_cu/thu_*.js — bài cũ khoá cứng hành vi "Huỷ đơn một chạm" hoặc "401 về Trang chủ im lặng": chỉ đổi đúng ca đó, ghi tên bài + ca vào `trang_thai.md`.

## Ngân sách
~240 dòng code + ~500 dòng thử. Tệp cần sửa không có trong Phạm vi → `## Câu hỏi`. **Phương án đơn giản nhất:** sửa tại chỗ, dùng lại khuôn sẵn có (HoiXoa, nút về giỏ, thông báo khung).

## Đổi cấu trúc DB
không

## Thư viện mới
không
