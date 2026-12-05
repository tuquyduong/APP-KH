# KH-ND-2 — đối chiếu demo (patch39) ↔ App

Ảnh: `so_anh/` — demo `demo-*_<rộng>.png` (chụp bằng Chromium có sẵn, công cụ ở nháp), App `trang-mon*_`, `trang-chu*_`, `huong-dan-*_` (bài `thu_KHND2.js`,
`LUU_ANH_DIR`). App chụp trên máy giả: ảnh tĩnh `/anh/*` máy giả trả 204 → ô nhu cầu, logo, hình cân trống (không phải lỗi App). Iframe YouTube giả = khung đen.
Cùng cỡ 360 / 390 / 430 × 844.

## Trang món (`#detail`)
| Khối demo | App | Khác gì · lý do |
|---|---|---|
| detail-hero (ảnh món, vòng, nhãn Giờ vàng) | như cũ — ảnh POS (`anh` v21) | — |
| nút "▶ Xem giới thiệu" trên ảnh (`.v-play`) mở lớp phủ toàn màn (`.vp`) | KHÔNG; video là khung 16:9 tại chỗ dưới phần giới thiệu (`.yt-khung`: ảnh bìa + ▶, bấm mới nạp iframe) | phiếu QĐ 4 chốt ảnh bìa trước + iframe 16:9 nhưng KHÔNG nói rõ bỏ lớp phủ của demo → không thuộc (a)–(e): `trang_thai.md` ## Câu hỏi 2 (máy làm khung tại chỗ, đổi sang lớp phủ là một chỗ ở `TrangMon.jsx`) |
| detail-cat, detail-name, bậc giá | như cũ | — |
| benefit-row: chip nhu cầu + chip "Hợp: …" (`.benefit-chip.tc`) | có; nhu cầu từ `nhu_cau[]`, "Hợp: Khí hư, Dương hư" từ `the_chat[]` POS | (a) chưa làm "Hợp thể chất của bạn" (`.mine`, so kết quả trắc nghiệm) và chạm chip → màn trắc nghiệm: Trang món chưa nhận đường mở trắc nghiệm (App.jsx ngoài Phạm vi) → Phát hiện. Hình cân: demo dùng sprite `p-scale` (không có trong index.html — cấm sửa) → App dùng ảnh `/anh/the-chat-scale.svg` (mục `home.q.anh`), cùng hình |
| detail-desc (mô tả) / "Mô tả và thành phần: quán đang cập nhật." khi trống | mô tả POS; trống → ẨN | (a) CLAUDE.md §5 "dữ liệu POS chưa trả → ẩn" |
| "🔊 Nghe giới thiệu" (`.v-say`) | không | (a) không thuộc phiếu này — việc sau |
| detail-ingr Thành phần (+ App thêm Công dụng) | thành phần + công dụng POS; trống → ẩn | Công dụng có từ KH-UI-2 (trường POS) |
| — | đoạn giới thiệu (`.mon-gt`, mục /admin `mon.chiTiet`) + video | thêm theo phiếu (demo không có khối giới thiệu dài) |
| Kích cỡ, đường, đá | không | (c) chưa có cỡ / đường (COMBO-1a) — như trước |

## Trang chủ (`#home`)
| Khối demo | App | Khác gì · lý do |
|---|---|---|
| `guide-card` (▶, "Xem cách dùng app trong 60 giây", dòng phụ, ✕) ngay dưới đầu trang | có, cùng chỗ, cùng CSS; chữ `guide.t` / `guide.s` sửa ở /admin | ẩn khi `guide.ds` không có link đúng (phiếu QĐ 5). Bấm: demo mở thẳng video chính; App mở bảng danh sách video (`gd-row` của demo màn Hỗ trợ) → bấm một video → phát — phiếu QĐ 5 ghi nguyên văn "Bấm → bảng danh sách video, bấm một video → phát" (quyết định chủ quán trong phiếu, CLAUDE.md §10). Chế độ sửa: chép `.cms-on .guide-card` / `.cms-on .gc-x{display:none}` của demo (dòng 1595). ✕: demo nhớ `tqd.guide.off` + toast "Xem lại ở Tài khoản › Hỗ trợ"; App nhớ `kh_an_huong_dan`, KHÔNG toast (Hỗ trợ chưa có danh sách video — Phát hiện) |
| `hseg` "Bán chạy nhất / Ưu đãi nhiều nhất" | có, cùng CSS (+ `text-align:center` vì App đặt `:where(button){text-align:inherit}`) | nút chỉ hiện khi phần đó có món; demo nhớ tab (`tqd.homev`) — App nhớ như demo (`kh_trang_chu_seg`, vòng soát 1) |
| Bán chạy: lưới `prodCard` + `.rk #n` | có — mã chủ quán chọn ở /admin `home.banChay` | demo "POS đếm 7 ngày": POS chưa có số bán → (a) chủ quán chọn tay (phiếu QĐ 6) |
| Ưu đãi: `deal-list` (Combo, Giờ vàng −x% · còn n suất) | `deal-list` — món có giá hạng thấp hơn giá thường, sắp theo tiền tiết kiệm; nhãn "Giá <hạng>" | (c)/(a) chưa có combo; Giờ vàng không gộp vào (phiếu QĐ 6 chỉ giá hạng), món ĐANG Giờ vàng bị bỏ khỏi danh sách (luật D5: không có giá hạng); dòng phụ (`small`) không có số liệu → ẩn |
| "Xem tất cả" | như cũ (`home.fmore`) | — |
| Mời bạn bè (`ref-mini`) | không | (a) việc sau (như trước) |

## /admin
Mục mới tới được ở /admin: Đi tới màn Trang món → Chữ của màn này (`mon.chiTiet`, `mon.hop`, 🔒 `mon.thongTin`); Trang chủ (`guide.*`, `home.banChay`, `home.seg.*`,
`home.rk`, `home.deal.*`, `hien.home.guide`); Tìm chữ ra mọi khoá trên (bài `thu_KHADMIN2` xanh).

## Ảnh tô chỗ lệch
`so_anh/lech-<màn>_<rộng>.png` (đỏ = điểm khác > 40 giữa demo và App, nền App mờ): Trang món 17–19 %, Trang chủ 23–24 %, Ưu đãi 25–26 %. Phần lệch là
DỮ LIỆU khác (demo: món mẫu, combo, kích cỡ, ảnh minh hoạ; App: menu POS giả của bài thử, ảnh tĩnh máy giả trả 204, iframe giả đen) — khối và kiểu chữ /
màu / bo góc trùng khớp từng khối ở bảng trên. Chat so ảnh lại lần cuối trước khi gộp.
