# KH-ND-2b — kế hoạch

Phiếu: lớp phủ video toàn màn như demo (`.vp.yt`) thay khung 16:9 tại chỗ; dùng chung cho Trang món và video hướng dẫn. Việc giao diện thường — không chờ duyệt.

## Phương án
| Phần | A (chọn) | B | Vì sao |
|---|---|---|---|
| Thành phần | MỘT `LopPhuVideo` trong `src/components/VideoYT.jsx` (thay `VideoYT` cũ), `createPortal` vào `.phone` như `BangNoi`; Trang món + `TheHuongDan` cùng dùng — ~35 dòng | hai thành phần riêng (món / hướng dẫn) — ~60 dòng, CSS trùng | phiếu QĐ 5 chọn A |
| Back của máy | `dungGiuBack` (đã có ở `PinBatBuoc.jsx`, DangNhap dùng): đẩy MỘT mục lịch sử cùng địa chỉ; Back → đóng; đóng bằng đường khác → tự gỡ mục đệm khi gỡ component | tự viết pushState / popstate — thêm ~20 dòng, dễ lệch với `dieuHuong.js` | dùng lại cái đã có (tiêu chí 3) |
| Esc | `keydown` bắt ở pha capture trên `window` + `stopImmediatePropagation` — để khi lớp phủ mở trên bảng danh sách video, Esc chỉ đóng lớp phủ | bắt ở `document` — bảng `BangNoi` (đăng ký trước) cũng đóng theo | A đóng đúng lớp trên cùng |
| Nút ▶ ở Chế độ sửa | CSS `.cms-on .v-play{display:none}` — phản ứng ngay khi bật / tắt, không thêm state | đọc cờ Chế độ sửa trong React — thêm phụ thuộc vào `api.js` / `CheDoSua` | demo `!CMS.on` ⇔ lớp `cms-on` |
| Giá dải dưới | `giaHinhDung(mon, hạng-khách-hoặc-null-khi-Giờ-vàng, 1, [], hangTop)` — CÙNG hàm với nút "Thêm vào giỏ" của Trang món; `null` → ẩn | tự lấy `mon.gia` — lệch giá hạng / Giờ vàng | phiếu QĐ 1 "cùng hàm giá" |
| CSS | chép nguyên `.v-play`, `.vp*` từ demo (dòng 1528–1529, 1533–1546, 1563–1566) vào `video.css`; chỉ cộng `--an-tren` cho ✕ và đệm trên video (tai thỏ, A4); bỏ `.yt-khung` | — | CLAUDE.md §5 |
| Chữ | `video.xemGT`, `video.datMon`, `video.dong`, `video.gioiThieu` (nd/menu.js), `video.gia` (khoá `pos`), `guide.nhan`, `guide.daHieu` (nd/trangChu.js); bỏ `video.xem` (hết chỗ dùng). Nhóm màn: `Trang món` / `Trang chủ` / `Khung chung` đã gắn ở `manNhom.js` — không phải sửa | — | CLAUDE.md §11 |

Tổng ước lượng: ~110 dòng code (+ bài thử ~90 dòng sửa). Trong ngân sách ~150 + ~120.

## Ca thử ↔ nghiệm thu (sửa `cong_cu/thu_KHND2.js`, không viết bài mới)
| Nghiệm thu | Ca |
|---|---|
| A1 | `A1 [rong] nút "▶ Xem giới thiệu" nằm trên ảnh…` · `bấm → lớp phủ toàn màn … iframe nocookie đúng tham số demo` · `dải dưới: tên · giá · "Đặt món này"` · `✕ đóng …` · Esc · Back · "Đặt món này" · lịch sử không dư · món không link / link sai → không `.v-play` (`mon-thieu`) |
| A2 | `A2 bấm một video → lớp phủ …` · `dải dưới … "Đã hiểu"` · Esc đóng lớp phủ trước, bảng còn · "Đã hiểu" đóng |
| A3 | `A3 [rong] chưa bấm: 0 iframe, 0 lời gọi youtube…` (+ ca Trang chủ / bảng danh sách) · `sau khi bấm chỉ gọi youtube-nocookie.com` · `linkNhung` ×2 (có / không loop) |
| A4 | `A4 [rong] không tràn ngang; ✕ và dải dưới trọn trong màn` (360 / 390 / 430) · `--an-tren 47px: ✕ hạ xuống` · `Nguồn:` kiểm LopPhuVideo + Esc / Back. Chữ 130 %: demo dùng px nên không đổi — kiểm bằng ca "trọn trong màn" |
| A5 | ảnh demo ↔ App + `doi_chieu_demo.md` (công cụ ở nháp) |
| A6 | `A3 chữ mới đều có mục …` · `A3 video.gia khoá pos` · `kiemDanhMuc sạch` · `A3 tới được ở /admin` (đã có) · Chế độ sửa ẩn nút ▶ |

Đường song song canh: ① BangNoi cũng nghe Esc (đã xử lý bằng capture) ② lớp phủ mở khi `.phone` có `cms-on` — nút ▶ ẩn nên không mở được từ Trang món; từ video hướng dẫn thì ✕ của thẻ đã khoá ③ mọi nơi khác còn gọi `VideoYT` / `.yt-khung` (grep).
Luồng hợp lệ không được chặn: món có link đúng vẫn mở được video; "Đặt món này" không điều hướng đi đâu (khách đang ở Trang món).

## Soát kế hoạch (4 câu)
Tự soát (không mở agent phụ — việc đơn giản, phạm vi một thành phần): ra ngoài phạm vi? Không — mọi tệp nằm trong `## Phạm vi` (`video.css`, `TrangMon.jsx`, `TheHuongDan.jsx`, `VideoYT.jsx`, `youTube.js`, `nd/*.js`, `thu_KHND2.js`). Cách ngắn hơn? Không (đã dùng lại `dungGiuBack`, `giaHinhDung`, `BangNoi` mẫu portal). Ca nghiệm thu thiếu bài thử? Không (bảng trên). Đường song song sót? Đã liệt kê.
