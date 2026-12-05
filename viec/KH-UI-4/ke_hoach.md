# KH-UI-4 — kế hoạch

## Phần 1 — khung màn rộng (cuộn ở đâu)
- **A (chọn):** giữ `.screens` là khung cuộn như điện thoại; `.phone` hết giới hạn 720 px; thanh trên là con ĐẦU của `.phone` (flex cột → đứng yên trên khung cuộn);
  chân trang là con CUỐI của `.screens` (sau màn đang hiện). Không đụng logic cuộn: App đặt / nhớ `scrollTop` của `.screens` (`dieuHuong.viTriCuonKhiDoiMan`,
  Menu nhớ vị trí, `cat-mini` dính) — chạy y như cũ. Bảng nổi `.sheet` (absolute trong `.phone` cao 100dvh) tự phủ kín màn. ~3 dòng App.jsx.
- B: như mẫu — cả trang cuộn (`.phone{height:auto}`, `.screens{overflow:visible}`). Phải đổi mọi chỗ đọc / đặt `khungCuon.scrollTop` sang `window`, `cat-mini`
  dính theo trang, bảng nổi `position:fixed` → đổi logic (phiếu cấm), rủi ro A7 cao. Loại.

## Phần 2 — ẩn thanh trên / chân trang dưới 1024 px mà không có luật ngoài @media
- **A (chọn):** phần tử mang thuộc tính `hidden` (trình duyệt tự `display:none`); `man_rong.css` chỉ đặt `display:block` trong `@media (min-width:1024px)`. 0 JS, < 1024 px
  không có một luật mới nào → không đổi điểm ảnh nào.
- B: móc `matchMedia` trong React (vẽ / bỏ theo cỡ) — thêm ~10 dòng, có một khung hình nhấp nháy khi đổi cỡ. Loại.
- Thanh tab dưới: ẩn bằng `.mr-tren ~ .tabbar` (sau soát vòng 1: bỏ `:has` — trình duyệt cũ / Zalo; chân trang, thanh sửa cùng khuôn `.mr-tren ~ …`) — tắt công tắc `hien.mr.tren` (thanh trên không vẽ) thì thanh tab dưới tự hiện lại (không mất điều hướng).

## Phần 3 — sắp xếp từng màn (chỉ CSS, không đổi JSX)
- Chép lớp phủ của mẫu, đổi bộ chọn `.screen > div:not(.aurora-bg)` → `.screen > .trong-man` (khung `Man.jsx`).
- Trang chủ: lưới 5fr 7fr, `.top-row` cột 1, `.hb-one` cột 2 (dense), nhu cầu 6 cột, món 4 cột. Menu: ô nhóm `grid-auto-flow:column` (một hàng, bao nhiêu ô cũng được — App có
  ô Giờ vàng / Thẻ / Nạp tuỳ lúc, mẫu cứng 9), món 4 cột, thẻ hạng 3 cột (thế chỗ combo 2 cột — App chưa có combo). Trang món: lưới 1fr 1fr, `.detail-hero` cột 1 dính.
  Ưu đãi / Tài khoản: thẻ (`.ud-the` / `.tier-card` / `.acc-card`) cột trái dính, khối còn lại cột phải — mẫu dời phần tử bằng JS vào hai `div`, App không đổi cấu trúc nên
  dùng lưới (khác: Banner Giờ vàng / Chương trình nằm cột phải).
- Màn mở: mẫu bọc màn mở trong `.mo-nen`. App không thêm phần tử: chính `.splash-screen.e3s` phủ kín (nền đỏ của `.mo-nen`), cổng = HỘP NỘI DUNG của nó
  (đệm hai bên `--mr-le`) → đơn vị `cq` của demo tính theo cổng; 5 chỗ định vị theo mép (khung ::after, mái, hai cột, nút Bỏ qua, nút âm thanh) cộng thêm `--mr-le`.
- Màn không có trong mẫu: `.trong-man` ≤ 760 px giữa. Bảng nổi: `.sheet` căn giữa, `.panel` ≤ 560 px, bo đủ 4 góc.
- Chữ mới: chỉ chân trang (`src/noiDung/nd/manRong.js`, man "Màn rộng"); thanh trên dùng lại `tab.*`, `home.logo`, `mqr.tieuDe`, `brand.ten`. Khối mới: `hien.mr.tren`, `hien.mr.chan`.
  Giờ mở cửa: `hom_nay {mo, dong}` của `/gio-hoat-dong` (POS) — thiếu → ẩn; khoá 🔒 `mr.chan.gioPos`. Địa chỉ quán: hợp đồng `/api/kh` không có → mục sửa được
  `mr.chan.diaChi`, mặc định TRỐNG = ẩn (như `ht.dienThoai`).

## Số dòng dự kiến
CSS ~80 dòng (dưới ngân sách 500 nhờ chép lớp phủ mẫu); JSX ~50 (ThanhTrenRong.jsx) + 3 dòng App.jsx + 1 main.jsx + 1 export ở ThanhTab.jsx; danh mục ~15; bài thử ~350.

## Ca thử ↔ nghiệm thu (cong_cu/thu_KHUI4.js)
| Nghiệm thu | Ca nguồn (KHONG_TRINH_DUYET=1) | Ca trình duyệt (Chromium) |
|---|---|---|
| A1 | mọi luật của man_rong.css trong MỘT `@media (min-width:1024px)`, không luật ngoài; main.jsx nhập man_rong.css SAU mọi CSS + App; thanh trên / chân trang có `hidden` | 1023: thanh trên + chân trang `display:none`, tabbar hiện, `.phone` ≤ 720 (bố cục điện thoại). So điểm ảnh gốc ↔ mới < 1024 (360/390/430/768/1023) ở công cụ nháp → `so_anh/` + trang_thai |
| A2 | ThanhTrenRong dùng `CAC_TAB` của ThanhTab + `tab.*` + `chon`; nút `mqr.tieuDe`; App.jsx gắn đúng 3 dòng | 1440 / 1024: thanh trên hiện, 5 mục đúng chữ, mục đang chọn = tab của trang (kể cả /mon → Menu), số món giỏ; bấm Menu / Giỏ / Mã thành viên → đúng đường dẫn; tabbar `display:none`; màn mở đang hiện → điểm (giữa thanh trên) thuộc màn mở |
| A3 | luật lưới có mặt (4 cột món, 6 ô nhu cầu, 2 cột Trang món / Ưu đãi / Tài khoản) | mỗi màn: nội dung ≤ 1200 giữa; Trang chủ `.top-row` + `.hb-one` cùng hàng, trái / phải; 6 cột nhu cầu; 4 cột món; Menu ô nhóm một hàng, 4 cột món; Trang món ảnh trái dính (sticky), chi tiết phải; Ưu đãi thẻ trái / ví phải; Tài khoản thẻ trái / dòng menu phải; chân trang có, cuối khung; màn mở: phủ kín, cổng rộng min(W, 0,56H) ở giữa |
| A4 | luật `.screen > .trong-man{max-width:760px}`, `.sheet .panel{max-width:560px}` | Giỏ, Thanh toán, Kế hoạch, Hồ sơ, Mật khẩu, Mã QR, Trắc nghiệm, Lịch sử đơn, Ví, Hạng, Đăng nhập: cột ≤ 760 giữa; bảng chọn gói Ví (`?nap=1`) ≤ 560 giữa, không dính mép, nền phủ kín |
| A5 | (K9 của bộ kiểm chạy chung) | — |
| A6 | danh mục: `MAN_RONG` trong DANH_MUC, `man: 'Màn rộng'`, `kiemDanhMuc` sạch, có `hien.mr.tren`, `hien.mr.chan`; chân trang chỉ đọc qua nd/Chu | mọi chữ trong thanh trên / chân trang nằm trong phần tử `[data-nd]` |
| A7 (K5) | — | /mon → ← về /menu; Menu: cuộn, mở món, quay lại → vị trí cuộn giữ; đổi cỡ 1440 → 390 → 1440: ô tìm Menu + giỏ + cuộn giữ; thông báo "Đã thêm" hiện trong màn; dải quảng cáo nằm trong khung; không lỗi JS |

Đột biến tay (`viec/KH-UI-4/dot_bien_tay.js`, phiếu K2): bỏ `@media` một luật · món 3 cột · không ẩn thanh tab dưới · thanh trên hiện ở 1023 (+ chân trang mất `hidden`).
Đường song song cần canh: `/admin` (QuanTri dựng `.phone > .screens` riêng — cùng luật khung, không thanh trên), Chế độ sửa (`CheDoSua` vẽ trong `.phone`), bảng nổi khác (`PinSheet`, …) cùng `.sheet`.
