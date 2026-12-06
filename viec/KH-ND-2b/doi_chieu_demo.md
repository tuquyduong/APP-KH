# KH-ND-2b — đối chiếu demo (patch39) ↔ App

Ảnh: `so_anh/` — demo `demo-*_<rộng>.png` (Chromium có sẵn, công cụ `chup_demo.js` ở nháp, 2× điểm ảnh; `dismissSplash()` rồi `openDetail('tra-pho-nhi')` / `openVideo` / `openGuide`),
App `trang-mon_*` / `trang-mon-video_*` / `huong-dan-*` (bài `thu_KHND2.js` + `LUU_ANH_DIR`, 1×; máy giả POS). Cỡ 360 / 390 / 430 × 844 (video hướng dẫn chỉ chụp 390).
Hai bên khác dữ liệu mẫu (tên món, giá, ảnh món, thông tin POS) nên KHÔNG tạo ảnh tô chênh lệch từng điểm ảnh — thay bằng đo hình học trong bài thử:
nút `.v-play` cách mép trái / dưới ảnh món 12 px (ca `A1 [rong] nút "▶ Xem giới thiệu"…`), lớp phủ phủ trọn `.phone` nền `#111` (ca `bấm → lớp phủ toàn màn`),
✕ và dải dưới nằm trọn trong màn (ca `không tràn ngang; ✕ và dải dưới…`). Đo tay trên ảnh 390: ✕ tâm ≈ (357, 69) cả hai; tên món y ≈ 760 / giá y ≈ 794 / nút "Đặt món này" y ≈ 794 cả hai.

## Trang món — nút trên ảnh + lớp phủ món (`detail`, `openVideo` dòng ~4564)
| Khối demo | App | Khác gì · lý do |
|---|---|---|
| `.v-play` "▶ Xem giới thiệu" trên ảnh, góc dưới trái (12 px), ẩn khi Chế độ sửa | có, cùng CSS; chữ `video.xemGT`; chỉ món có link YouTube đúng; `.cms-on .v-play{display:none}` | demo vẽ khi `p.video`; App khi `ct.youtube` đúng dạng (nhập ở /admin). Không link → không nút |
| `.vp.yt.show` nền `#111`, iframe nocookie `autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1&loop=1&playlist=<mã>`, `allow … fullscreen` | có, cùng tham số, cùng CSS | — |
| `.vp-x` ✕ `top:50px` | `top:calc(50px + var(--an-tren))`; `.vp-yt` đệm trên `96px + --an-tren` | khác vì tai thỏ thật (A4, KH-IOS-WEB-4) — demo không có tai thỏ; trên máy không tai thỏ `--an-tren`=0 → giống hệt. Thêm `text-align:center` (App có `:where(button){text-align:inherit}`, như `.hseg button`) |
| dải dưới `.vp-b.yt`: tên · giá hội viên · "Đặt món này" | tên món · giá khách thấy · "Đặt món này" | (b) bỏ chữ "giá hội viên" (chữ mẫu của demo; khách vãng lai thấy giá thường, nhãn sẽ sai) — giá lấy cùng hàm `giaHinhDung` với nút "Thêm vào giỏ" (hạng / Giờ vàng); không đọc được → ẩn (K3) |
| nút "Đặt món này" → `closeVideo(); openDetail(id)` | đóng lớp phủ, ở lại Trang món | khách đang ở Trang món rồi (phiếu QĐ 1) |
| `closeVideo` | ✕ · nút dưới · Esc · Back của máy đều đóng, gỡ iframe | thêm Esc / Back theo phiếu QĐ 3 |
| aria của ✕ "Đóng" | `video.dong` | chữ sửa được ở /admin |

## Video hướng dẫn (`openGuide` dòng ~4590)
| Khối demo | App | Khác gì · lý do |
|---|---|---|
| `.vp.yt` iframe `?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1` (không loop) | có, cùng tham số | — |
| dải dưới: tên video · "Video hướng dẫn · Tứ Quý Đường" · "Đã hiểu" | có (`guide.nhan`, `guide.daHieu` sửa ở /admin) | — |
| mở video "chính" thì ẩn thẻ hướng dẫn (`tqd.guide.off`) | không | không thuộc phiếu; thẻ có ✕ riêng như KH-ND-2 |
| đóng lớp phủ | về bảng danh sách video (bảng vẫn mở; Esc đóng lớp phủ trước, Esc lần hai đóng bảng) | demo không có bảng danh sách riêng (App có từ KH-ND-2) |
