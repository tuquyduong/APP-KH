# KH-NAP-UUDAI — đối chiếu demo (thiet_ke/app_kh_demo.html, patch39)

Ảnh: Chromium + Playwright có sẵn, POS giả viec/KH-THU-TONG-1/pos_gia.js (2 gói nạp mẫu: Nạp 100.000đ → 105.000đ, Nạp 200.000đ → 215.000đ). Công cụ chụp / so ở nháp
(/tmp/napud_nhap/ — không thuộc kho); ảnh duyệt chụp bằng bài thử `CHUP_ANH_DUYET=1 node cong_cu/thu_KHNAPUUDAI.js`.
- Ảnh duyệt (chủ quán xem trước khi gộp): `so_anh/ud_nap_390_vanglai.png`, `ud_nap_390_dangnhap.png` (390×844, đoạn từ khối đầu cột phải — "Các loại thẻ hội viên" /
  "Ví voucher" — tới hết khối nạp), `ud_nap_820_vanglai.png`, `ud_nap_820_dangnhap.png` (820×1180).
- `so_anh/app_ud_nap_<360|430>_<vanglai|dangnhap>.png` — khối nạp ở Ưu đãi, tỉ lệ điểm ảnh 2. `app_ud_nap_1280_<…>.png` — màn rộng, khối ở cột phải.
- `so_anh/doi_chieu_tieude_390.png` — tiêu đề mục demo "Kho quà đổi điểm" (#rewards) | tiêu đề App "Nạp tiền vào ví" | tô lệch (đỏ): khác CHỈ ở chữ; hoa, phông Inter,
  cỡ, màu giống; hai `.sec-head` cùng cao 19 px (đo bằng getBoundingClientRect ở cả demo và App — lệch 1 px trong ảnh cắt là do làm tròn vị trí cắt).
- `so_anh/doi_chieu_menu_goc_nhanh_390.png` — Menu › Nạp tiền: gốc 99cdaec | nhánh | tô lệch: **0 điểm ảnh lệch** (Menu không đổi hiển thị).

## Màn Ưu đãi (rewards)
| Khối trong demo | Đã làm | Khác gì · lý do |
|---|---|---|
| Tiêu đề mục `.sec-head h2` (hoa 4 cánh, 15px 600, màu demo) | tiêu đề khối nạp dùng ĐÚNG lớp này (`<Chu k="ud.nap.tieuDe" as="h2">` trong `.sec-head`) | Chữ khác: demo không có khối nạp ở Ưu đãi |
| (demo không có khối gói nạp ở Ưu đãi) | khối gói nạp dùng chung với Menu (KH-NAP-2: `.vt-goi` của màn Ví demo + `.mn-nap-*`), cột phải, ngay dưới bảng các loại thẻ (vãng lai) / ví voucher + lịch sử điểm (đã đăng nhập) | (a) dữ liệu POS `GET /goi-nap` mới so với demo + yêu cầu chủ quán 13.12 15:06; KHÔNG thêm CSS — mọi lớp đã có (K9 xanh) |
| Nút "+" nạp trên thanh Số dư ví (KH-NAP-1) | giữ | — |
| Thứ tự các khối khác | giữ (KH-UUDAI-GON) | — |

## Màn Menu (catalog)
| Khối | Đã làm | Khác gì · lý do |
|---|---|---|
| Nhóm "Nạp tiền vào ví" (KH-NAP-2) | vẽ qua `KhoiGoiNap` với tiêu đề cũ | Không khác: ảnh gốc ↔ nhánh trùng từng điểm ảnh |

## Nghiệm thu /admin
Khoá mới: `hien.ud.nap` (battat, mặc định bật) "Hiện khối: gói nạp tiền vào ví…", `ud.nap.tieuDe` "Nạp tiền vào ví" (`data-nd` qua `<Chu>`) — nhóm "Ưu đãi".
Dòng phụ / nút Nạp / câu đọc / dòng nhỏ dùng chung khoá Menu + Ví (`menu.nap.phu`, `menu.nap.nut`, `menu.nap.aria`, `vt.goi.so`, `vt.goi.thuong`, `vt.goi.nho`; số / tên / ảnh
gói khoá 🔒 POS `vt.goi.pos`, `vt.goi.anh`). Mục mới tới được ở /admin: Đi tới màn Ưu đãi → Chữ của màn này (tuyến uudai gắn nhóm Ưu đãi + Menu + Ví của tôi) / Tìm chữ
"Nạp tiền vào ví". Bài thử B4: tắt `hien.ud.nap` → ẩn; sửa `ud.nap.tieuDe` → đổi chữ.
