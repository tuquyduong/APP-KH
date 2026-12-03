# KH-IOS-WEB-4 — Kế hoạch (Sonnet, phiếu KHÔNG chờ duyệt)

Đọc code thật (không tin hồ sơ): `src/giaoDien/demo_1.css:7` (`.screen{padding:44px 18px 90px}`), `:12` (`.tabbar` đã `bottom:0` + 22px đệm dưới),
`:274 / :307` (`.e3-skip`, `.e3-snd` đã `env(safe-area-inset-top)` — 2 lớp màn chào có sẵn), `:347–348` (`.cat-mini-wrap` dính `top:0` + `.cat-mini` hàng ô nhỏ của Menu),
`bao_don.css:2` (`.phone .bao-don{order:-1; margin:8px 12px 0}`), `dai_quang_cao.css:2,13` (`.dai-qc{margin:12px 18px 0}` · `.dai-qc ~ .screen{padding-top:14px}`),
`App.jsx:279–320` (`.phone` › `.screens` › [DaiQuangCao, mọi `<Man>`] ; `BaoDonXong` + `DaiNhacViec` là con của `.phone`, `order:-1` nên đứng TRÊN `.screens`).
Mọi màn khách đi qua `components/Man.jsx` → `.screen` (chỉ `QuanTri` / `KiemKhop` có `.screens` riêng — khu quản trị, không phải màn khách).
Khảo sát Chromium (gốc, 390×844): `.topbar` / nút ← / nút QR đều bắt đầu ở y=44 ở cả 6 màn (Trang chủ, Menu, Kế hoạch, Mã thành viên, Chi tiết món, Đăng nhập).
CSS nạp: main.jsx nạp `giaoDien.css` TRƯỚC `App.jsx`, nên `bao_don.css` / `dai_quang_cao.css` (do component nạp) đứng SAU → luật đồng độ ưu tiên ở hai tệp này thắng `giaoDien.css`.

## Phương án (mỗi phần)

### P1 — Biến + khung màn chung (A1, A2)
- **A (chọn):** `giaoDien.css`: `:root{ --an-tren: env(safe-area-inset-top, 0px); }` + `.screen{ padding-top: calc(44px + var(--an-tren)); }`. 2 dòng. Nền `.aurora-bg` (`inset:0` trong `.screen`) vẫn kéo lên tới mép trên → A4 tự đúng.
- B: bọc đệm vào `.phone{padding-top:…}`. Loại: đẩy cả `.tabbar`/lớp phủ `inset:0` và nền xuống, hở một dải; phiếu cấm.

### P2 — Dải trên cùng: báo đơn / nhắc việc / quảng cáo (A2 "chỉ một lần")
- **A (chọn):** mỗi dải trên cùng gánh `--an-tren` bằng margin trên của chính nó; thứ đứng dưới nó KHÔNG cộng nữa.
  - `.phone .bao-don{ margin: calc(8px + var(--an-tren)) 12px 0 }`; dải thứ hai (cả hai `bao-don` cùng có): `.phone .bao-don ~ .bao-don{ margin-top:8px }`.
  - `.dai-qc{ margin: calc(12px + var(--an-tren)) 18px 0 }`; có `.bao-don` ở trên thì `:where(.phone:has(> .bao-don)) .dai-qc{ margin-top:12px }`.
  - `.screen` dưới `.bao-don`: `:where(.phone:has(> .bao-don)) .screen{ padding-top:44px }` (độ ưu tiên 0,1,0 → `.dai-qc ~ .screen{padding-top:14px}` 0,2,0 vẫn thắng — không cần chép lại 14px).
  - `.dai-qc ~ .screen{padding-top:14px}` GIỮ NGUYÊN: dải quảng cáo (hoặc dải báo đơn) đã gánh `--an-tren`, màn dưới nó không cộng (đúng "chỉ một lần"). Điểm này lệch chữ "cũng cộng" của A2 và theo câu "không cộng hai lần" ngay sau đó — ghi vào `trang_thai.md`.
  - ~7 dòng, 2 tệp. Dùng `:has` — đã có sẵn ở `giaoDien.css:33`, Safari ≥ 15.4.
- B: JS đặt lớp `.co-dai`. Loại: phiếu cấm sửa `.jsx`.

### P3 — Lớp phủ gắn mép trên (A3)
- Máy rà MỌI luật `position:fixed|sticky|absolute` có `top:`/`inset:` trong `src/giaoDien/*.css` (và `src/**/*.css`; ngoài `giaoDien/` không có tệp CSS). Phân loại:
  - **Phải sửa:** `.cat-mini` (hàng ô nhỏ Menu, dính `top:0` của `.screens`, nền kéo tới mép trên) → `padding-top: calc(8px + var(--an-tren))` — nền vẫn liền lên mép (A4), chỉ nội dung xuống.
  - **Đã xét, không đổi:** toàn bộ phần còn lại — `.tabbar`, `.sheet` (trượt từ DƯỚI, panel `max-height:88%`), `.toast` / `.cms-bar` (đáy), `.cho-xoay.cho-giua` (giữa), `.splash-screen` (2 lớp `.e3-skip/.e3-snd` đã có), `.cms-lop` (`pointer-events:none`), các `::before/::after`/huy hiệu nằm TRONG thẻ (neo vào thẻ, không vào khung điện thoại). Danh sách đầy đủ ghi vào `trang_thai.md` (lệnh liệt kê chạy được).
  - Bài thử khoá: không còn `position:fixed` có `top`/`inset`; chỉ `.cat-mini-wrap` là `sticky`; ai thêm lớp dính / cố định mép trên sau này sẽ đỏ → buộc xét `--an-tren`.
- B: thêm `padding-top` cho cả `.cat-mini-wrap`. Loại: wrap cao 0, không có chỗ.

## Ước lượng
`giaoDien.css` +4 dòng · `bao_don.css` +2 · `dai_quang_cao.css` +3 · bài thử ~220 dòng · `dot_bien_tay.js` ~70 dòng. CSS ≈ 10 dòng (< ngân sách ~30). Không đổi chữ / màu / `.jsx`.
Rủi ro: (1) quên đường song song — `.dai-qc` + `.bao-don` cùng hiện (đã có ca); (2) `--an-tren` = 0 phải KHÔNG đổi điểm ảnh — bài thử đo toạ độ và so ảnh bài cũ ở `--day-du`; (3) `:has` ở trình duyệt cũ: hỏng chỉ làm dư 47px trên iPhone cũ (iOS < 15.4), không vỡ.

## Ca thử ↔ nghiệm thu (bài `cong_cu/thu_KHIOSWEB4.js`; phần 1 đọc nguồn chạy cả `KHONG_TRINH_DUYET=1`, phần 2 Chromium)
| Nghiệm thu | Ca |
|---|---|
| A1 | đọc nguồn: `--an-tren` khai ĐÚNG MỘT lần ở `:root` của `giaoDien.css`, đúng chuỗi `env(safe-area-inset-top, 0px)` · Chromium: `getComputedStyle(:root).getPropertyValue('--an-tren')` = rỗng/0 khi không tai thỏ, tiêm 47px thì đọc ra 47px |
| A2 | nguồn: `.screen` có `var(--an-tren)`; `bao_don.css` / `dai_quang_cao.css` có · Chromium 390×844 × 6 màn: (a) `--an-tren` = 0 → toạ độ đỉnh khối đầu (`.trong-man>:first-child`), ← và QR BẰNG đúng số đo gốc (44); (b) 47px → mỗi chỗ dịch ĐÚNG +47 và ≥ 47 · ca hai dải: bao-don + dai-qc + màn; bao-don ×2; chỉ dai-qc — mỗi cách đỉnh chữ dịch đúng 47 (không 94) |
| A3 | nguồn: không `position:fixed` có top; sticky chỉ `.cat-mini-wrap`; `.cat-mini` có `var(--an-tren)` · Chromium: cuộn Menu cho `.cat-mini.show` → ô nhỏ nằm ≥ 47px còn nền phủ từ 0 · bảng trượt từ DƯỚI + `.tabbar` không đổi giữa 0 và 47 |
| A4 | Chromium: lấy màu điểm ảnh (ảnh chụp) cột giữa y=2..46 khi 47px = cùng màu điểm ảnh y=0 của gốc (nền `--cream` liền, không dải trắng / khác) ở Trang chủ + Menu + Đăng nhập |
| A5 | nguồn: `demo_1.css`, `demo_2.css` không đổi (so với commit phiếu bằng `git diff --quiet`); bài thử K9 màu: tệp CSS tôi sửa không thêm màu (bộ kiểm K9 chạy trong `npm test`) |
| A6 | chỉ ghi chú vào `trang_thai.md` (nhánh WEB-2 chưa gộp ở đây → không thấy lớp phủ để gắn) |
| K1(a)/(b) | như A2 · K2 `dot_bien_tay.js` ≥ 4 đột biến (bỏ var ở `.screen`; cộng hai lần ở bao-don; `--an-tren` mặc định 4px; bỏ chừa ở `.cat-mini`) — mỗi cái ĐỎ, bản đối chứng xanh |
| K5 (mọi luồng hợp lệ không bị chặn) | khách chưa đăng nhập vẫn vào Trang chủ / Menu; 0px → mọi ca cũ nguyên; không trang báo lỗi JS |

Đường song song cần canh: dải báo đơn + nhắc việc cùng hiện; dải quảng cáo + báo đơn; Chế độ sửa (`.cms-on .screen` chỉ đổi đệm dưới — không đụng đệm trên); màn mở `ManDau` (đã có `env` ở demo — bài thử chỉ đọc nguồn, không thêm).
Không đụng tiền → không cần ca "hai người cùng bấm".

## Soát kế hoạch
Nhờ một agent phụ chỉ đọc (4 câu: ra ngoài phạm vi? có cách ngắn hơn? ca nghiệm thu nào thiếu bài thử? đường song song nào sót?) — kết quả ghi ở `trang_thai.md`.
