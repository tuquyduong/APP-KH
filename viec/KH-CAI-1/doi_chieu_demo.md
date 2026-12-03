# KH-CAI-1 — đối chiếu mẫu / demo

Chuẩn: `viec/KH-CAI-1/mau.html` (6 cảnh chủ quán duyệt) + màu / phông / bo góc của `thiet_ke/app_kh_demo.html` (K9: chỉ dùng biến demo `--white --cream --line --muted --pink --pink-dark --pink-deep --ink`, `#111`, `#fff`).
Ảnh: `viec/KH-CAI-1/so_anh/` — `mau_canh<n>_*.png` (mẫu), `<cảnh>_<360|390|430>.png` (App), `so_sanh_*.png` (mẫu | App ở 390). Công cụ chụp: `chup_anh.js` (Chromium + Playwright có sẵn, API giả, đồng hồ giả).
Lý do khác (CLAUDE.md §5): (a) dữ liệu POS chưa có · (b) chữ / số mẫu không dùng · (c) chưa có giỏ / đặt đơn · (d) màn rộng.
Ghi chú chung cho ảnh chụp: ảnh `/anh/*` không được công cụ chụp phục vụ nên biểu tượng hiện khung vỡ ở MỌI ảnh (kể cả thẻ Thành viên của App cũ) — lỗi của công cụ chụp, không phải của App; bản thật có `public/anh/bieu-tuong-192.png`.

## Cảnh 1 — Dải mời ở Trang chủ (`dai_android`, `dai_ios`)
| Khối trong mẫu | Đã làm | Khác gì, lý do |
|---|---|---|
| Dải dưới lời chào: biểu tượng, tiêu đề, dòng phụ, nút "Cài App", × | `DaiCaiApp.jsx` giữa `.topbar` và `.top-row` | Mẫu vẽ lời chào "Chào buổi chiều, chị Lan!" và các khối dưới là hộp xám giả; App dùng Trang chủ thật. Lời chào khác vì dữ liệu mẫu (b) |
| Nút "Cài App" và × | Cao / rộng tối thiểu 44 px (soát vòng 1) | Mẫu vẽ nút thấp hơn (36 px); đổi để chạm dễ trên điện thoại — dải cao hơn mẫu vài px, tiêu đề có thể xuống 2–3 dòng ở 360 px |
| Hiện cả khi chưa đăng nhập | Cùng `DauChung` → cả hai nhánh | Không khác |
| Đóng bằng × ẩn 30 ngày | `tqd_cai_an` | Không khác |

## Cảnh 2 — Android (`bang_android`, hộp cài do hệ điều hành vẽ)
| Khối trong mẫu | Đã làm | Khác gì, lý do |
|---|---|---|
| Bấm "Cài App" → hộp cài của Android; xong "Đã cài ✓" | `moHopCai()`; sau `appinstalled` dải đổi "Đã cài ✓" 3 giây | Hộp cài do Android vẽ, không chụp được — chỉ chụp bảng hướng dẫn (khi Chrome chưa cho hộp) |
| Bảng 3 bước (Android chưa có hộp) | `BangAndroid` | Mẫu không vẽ riêng bảng này; dùng cùng khuôn bảng iPhone / Zalo |

## Cảnh 3 — iPhone (`bang_ios`, `so_sanh_bang_ios.png`)
| Khối trong mẫu | Đã làm | Khác gì, lý do |
|---|---|---|
| Có link App Store → mở thẳng App Store | `location.href = link` khi `cai.appStore` hợp lệ | Không khác (chủ quán 14:51) |
| Chưa có link → bảng "Tạm thời" 5 bước + hình minh hoạ CSS (thanh địa chỉ + nút ≡, menu Chia sẻ, Xem thêm, Thêm vào Màn hình chính, Thêm) + nút "Đã hiểu" | `BangIphone` | Tiêu đề bảng App "Cài App trên iPhone" (mẫu: "Tạm thời (chưa có link App Store)" — đó là chú thích cho chủ quán, không cho khách). Hình Safari dùng biến demo thay màu xám iOS (K9) nên hơi ấm hơn mẫu; biểu tượng bước 2 (☆ / ⇪) và bước 4 (⧉ / ⊞) như mẫu; ký tự vẽ bằng chữ nên là hình, không phải chữ sửa ở /admin |

## Cảnh 4 — Zalo / Facebook (`bang_zalo`, `so_sanh_bang_zalo.png`)
| Khối trong mẫu | Đã làm | Khác gì, lý do |
|---|---|---|
| Chip "Đang mở trong Zalo", lời giải thích, 3 bước, "Sao chép đường link" → "Đã sao chép ✓" | `BangTrinhDuyet` | Mẫu vẽ thanh xanh của Zalo bên trên để minh hoạ; App không vẽ (do trình duyệt Zalo vẽ). Clipboard lỗi → hiện đường link |

## Cảnh 5 — Tài khoản (`taikhoan_dong`, `taikhoan_da_cai`)
| Khối trong mẫu | Đã làm | Khác gì, lý do |
|---|---|---|
| Dòng "Cài App ra màn hình chính / Mở nhanh như một ứng dụng" trước "Mật khẩu & mã PIN" | `DongCaiApp.jsx` | Biểu tượng dòng là `Med ten="phone"` của App (bộ biểu tượng có sẵn, không thêm mới); mẫu vẽ mũi tên tải xuống |
| Sau khi cài: "Đã cài App ✓", không bấm được | `.cai-da` | Không khác |
| Các dòng khác của mẫu (Thẻ thành viên, Lịch sử đơn, Hỗ trợ) | — | Là bố cục Tài khoản mẫu; App giữ Tài khoản thật (a) |

## Cảnh 6 — Trang `/cai-app` cho mã QR (`caiapp_*`, `so_sanh_caiapp_android.png`)
| Khối trong mẫu | Đã làm | Khác gì, lý do |
|---|---|---|
| Biểu tượng, "Tứ Quý Đường", khẩu hiệu, nút "Cài App", dòng phụ, "Vào App" | `pages/CaiApp.jsx` | Không khác (khẩu hiệu lấy `brand.slogan`) |
| Android chưa có hộp: bấm → 2 bước menu, vẫn chờ sự kiện | `BUOC_ANDROID.slice(0,2)` + `cai.trang.cho` / `sanSang` | Chữ dòng phụ đổi theo trạng thái |
| iPhone: mở thẳng App Store / bảng 5 bước mở sẵn; Zalo: bảng mở sẵn | `useRef` + `chamVao()` | Không khác |
| Nút "Thử: bấm sớm (chưa đủ 30 giây)" | KHÔNG làm | Nút chỉ để chủ quán thử mẫu |
| Khung không có thanh tab | Trang CÓ thanh tab dưới | Vỏ App chung (`App.jsx` chỉ cho một dòng gắn) — ghi `## Phát hiện` ở `trang_thai.md` |

Mẫu 1–6 còn các nút "Em đề xuất / Muốn sửa", ô ghi chú, "Sao chép góp ý": là công cụ cho chủ quán duyệt mẫu — không đưa vào App.
