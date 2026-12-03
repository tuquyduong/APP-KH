# KH-IOS-WEB-4 — trạng thái

## Đồng bộ đầu phiên (bước 1)
HEAD = FETCH_HEAD = `6f6663e` (đã đủ commit của origin, không kéo). Ba dòng log lúc mở:
```
6f6663e PHIEU: KH-IOS-WEB-4
c9bcaf1 TIEN-DO: mo KH-IOS-WEB-4 (Sonnet: chua vung tai tho phia tren trong App iPhone - bien CSS --an-tren, web khong doi; gop toi CN 06.12 cung WEB-1); quyet dinh 03.12
29379eb TIEN-DO: KH-MUA-4 + KH-NAP-2 xong (PR gop; chat soat cuoi 03.12: cong tinh + chay DAT, --day-du Chromium cay main + MUA-4 + NAP-2 82 dat 0 hong, so 299 anh chi vet sang / dong ho)
```
Kho mở ở dạng nông; bài `thu_KHND3e` tìm commit `PHIEU: KH-ND-3e` nên đỏ cho tới khi tải đủ lịch sử — đã `git fetch --unshallow origin viec/KH-IOS-WEB-4` (chỉ tải lịch sử), bài xanh (43 đạt).

## Soát kế hoạch (agent phụ, bước 3)
Xem cuối `ke_hoach.md`. Nhận: gán lại `--an-tren:0px` trong `.screens` khi có dải báo đơn (thay 4 luật `:where(:has)`), thêm ca `.cat-mini` + dải báo đơn, ca "mọi màn qua `Man.jsx`", "chỉ 2 luật đệm trên của `.screen` ngoài demo", "`.toast` / `.cms-bar` neo đáy".

## Đã làm (CSS ≈ 10 dòng thêm)
- `giaoDien.css`: `:root{ --an-tren: env(safe-area-inset-top, 0px) }` · `.screen{ padding-top: calc(44px + var(--an-tren)) }` · `.cat-mini{ padding-top: calc(8px + var(--an-tren)) }`.
- `bao_don.css`: `.phone .bao-don{ margin: calc(8px + var(--an-tren)) 12px 0 }` · `.phone .bao-don ~ .bao-don{ margin-top:8px }` · `.phone:has(> .bao-don) .screens{ --an-tren:0px }`.
- `dai_quang_cao.css`: `.dai-qc{ margin-top: calc(12px + var(--an-tren)) }` (dòng `margin:12px 18px 0` cũ GIỮ NGUYÊN để bài `thu_KHUI5g` B2 không phải sửa); `.dai-qc ~ .screen{padding-top:14px}` giữ nguyên.
- KHÔNG sửa `.jsx`, `demo_*.css`, màu, chữ. Không sửa bài thử cũ nào (hai bài cũ `thu_KHBAO1` D1 và `thu_KHUI5g` B2 từng đỏ vì câu chữ CSS của bản vá đầu — đã chỉnh CSS cho giữ nguyên dòng cũ / không nhắc `bao_don` trong `giaoDien.css`; không cần `## Bài thử cũ sửa`).

### Chỗ lệch chữ phiếu (ghi theo lệnh phiếu A2)
A2 viết "mọi chỗ ghi đè `padding-top` của `.screen` (vd `.dai-qc ~ .screen`) cũng cộng `--an-tren`" NHƯNG cũng viết "chỉ một lần — không cộng hai lần khi dải đứng trên màn". Hai câu mâu thuẫn ở `.dai-qc ~ .screen`: chọn câu "một lần" — dải quảng cáo (hoặc dải báo đơn) gánh `--an-tren`, màn dưới nó giữ 14px. Ca đo: 0px → 66 · 47px → 113 (+47, không +94).

## A3 — danh sách rà (máy liệt kê từ `src/**/*.css`, 1 tệp thư mục `src/giaoDien/`)
- `position:fixed` có `top`/`inset`: **0 luật**. `position:sticky`: **1** (`.cat-mini-wrap`) → ĐÃ SỬA (`.cat-mini` cộng `--an-tren`). Bài thử khoá cả hai (thêm lớp cố định / dính mép trên mới sẽ đỏ).
- `position:absolute` có `top`/`inset`: 69 luật, ĐÃ XÉT, không đổi:
  - lớp phủ khung `.phone`: `.sheet` (trượt từ DƯỚI, `max-height:88%` — đỉnh ≥ 101px), `.splash-screen` (+`::before/::after`, `.e3s::after`: khung trang trí; `.e3-skip` / `.e3-snd` ĐÃ có `env(safe-area-inset-top)` ở `demo_1.css:274,307` — hai lớp màn chào có sẵn, không thêm), `.e3-roof/.e3-col/.e3-brand/.e3-veil` (trang trí, đặt theo % màn), `.cms-lop` (`pointer-events:none`), `.cho-xoay.cho-giua` (giữa màn), `.tabbar` (đáy), `.toast`, `.cms-bar` (đáy — bài khoá bằng đọc nguồn);
  - nền / hiệu ứng trong màn: `.aurora-bg`, `.hero-banner*`, `.today .t-*`, `.tab-silk`, `.fx-a::before`… (neo vào thẻ / màn; nền `aurora-bg` `inset:0` trong `.screen` nên kéo liền lên mép — A4);
  - neo vào thẻ / ô: `.ct small`, `.prod-tag`, `.detail-hero .tag`, `.tab-so`, `.cart-xoa`, `.gh-*`, `.mk-hien`, `.khoa-nhan`, `.ch-ring`, `.cd .dots`, `.ss-dang`, `.thv-*`, `.tcard .ck/.tq`, `.vt-hero::before`, `.util::after`, `.cal-hero::before`, `.bx::before`, `.cs-up input`, `.sbar .st*`, `.tcq-card/.pt-hero::before`, `.opt-row/.switch ::after`, `.lad/.ladd`, các `::before/::after` nút (vùng bấm).
- Không có `position:fixed|sticky|absolute` inline trong `.jsx` ngoài `<svg>` sprite 0×0 (`App.jsx`).
- `QuanTri.jsx` cũng dùng `Man` nên tự hưởng `--an-tren` (không cần việc riêng).

## Bảng "chỗ vá → đột biến" (dot_bien_tay.js, chạy `--trinh-duyet`: 14/14 BẮT ĐƯỢC, chạy lại sau vòng soát 1)
| Chỗ vá | Đột biến |
|---|---|
| `.screen` cộng `var(--an-tren)` | `VS-BO-VAR-AN-TREN-O-SCREEN` · `VS-AN-TREN-CONG-NHAM-VAO-DEM-DUOI-SCREEN` (soát vòng 1) · `VS-SCREEN-CONG-HAI-LAN-AN-TREN` · `VS-SCREEN-DUNG-MOT-NUA-AN-TREN` |
| dải báo đơn chỉ cộng một lần | `VS-CONG-HAI-LAN-O-DAI-BAO-DON-BO-GAN-LAI-0` · `VS-DAI-THU-HAI-CONG-LAI-AN-TREN` · `VS-DAI-BAO-DON-CONG-HAI-LAN` |
| `--an-tren` mặc định 0 | `VS-AN-TREN-MAC-DINH-KHAC-0` |
| lớp phủ mép trên `.cat-mini` | `BV-BO-CHUA-O-LOP-PHU-MEP-TREN-CAT-MINI` · `VS-CAT-MINI-CONG-HAI-LAN` |
| `.bao-don` chừa | `BV-BO-CHUA-O-DAI-BAO-DON` |
| `.dai-qc` chừa | `BV-BO-CHUA-O-DAI-QUANG-CAO` · `VS-DAI-QUANG-CAO-LECH-AN-TREN` |
| khoá "không thêm lớp cố định mép trên" | `VS-LOP-CO-DINH-MEP-TREN-MOI-KHONG-CHUA` |

## Nghiệm thu — mỗi mục một dòng bằng chứng
- A1: `thu_KHIOSWEB4` ca A1 nguồn ×4 (khai đúng một lần ở `:root`, đúng chuỗi, chỗ gán lại duy nhất, không ai gọi thẳng `env(`) + ×6 màn Chromium (0px đọc ra `0px`, 47px đọc ra 47px). Web không đổi: ca K1a ×6 (toạ độ ở 0px BẰNG số đo gốc) + các bài cũ đụng CSS này (`thu_KHBAO1` 106 đạt, `thu_KHUI5g` 57 đạt) vẫn xanh; kết quả `npm test` / `--day-du` ở mục K3.
- A2: ca nguồn (`.screen`, `.bao-don`, `.dai-qc`, `.bao-don ~ .bao-don`, `.dai-qc ~ .screen`, `Man.jsx` là chỗ duy nhất tạo `.screen`, chỉ 2 luật đệm trên) + Chromium K1b ×6 màn (+47 đúng, ≥47) + 4 cách dải (báo đơn · báo đơn+nhắc việc · quảng cáo · báo đơn+quảng cáo: chỉ cộng một lần).
- A3: ca nguồn ×4 (không fixed mép trên, chỉ `.cat-mini-wrap` sticky, `.cat-mini` có biến, `.tabbar`/`.sheet` không dùng, `.toast`/`.cms-bar` neo đáy) + Chromium "Menu cuộn" (nền ở 0, ô nhỏ 8→55, `.tabbar`/`.sheet` không đổi) + "Menu cuộn + dải báo đơn" (không cộng đôi).
- A4: Chromium ×6 màn + Menu cuộn: lưới điểm ảnh dải 0–40px giống hệt giữa 0px và 47px (không dải trắng / khác màu).
- A5: ca "demo_1/demo_2 không có --an-tren" + "dòng mới không thêm màu"; bài kiểm tĩnh K9 nằm trong `npm test` (kết quả ở mục K3).
- A6: nhánh WEB-2 chưa có trong kho này → không thấy lớp phủ toàn trang của WEB-2 để ghi tên. Màn mới của WEB-2 dùng `.screen` (qua `Man`) nên tự hưởng A2; **chat gắn khi gộp: lớp phủ toàn trang / lớp mép trên nào WEB-2 thêm phải dùng `var(--an-tren)`** (bài thử sẽ đỏ nếu là `position:fixed` + `top`/`inset`).
- K1: `cong_cu/thu_KHIOSWEB4.js` (18 ca nguồn khi `KHONG_TRINH_DUYET=1`; 89 ca đủ trình duyệt). Đỏ trên gốc: `bang_chung_do.txt`. · K2: `dot_bien_tay.js` 14 đột biến (≥ 4 yêu cầu) đều ĐỎ. · K3: `npm test`, `--day-du` xanh (ghi dưới), ảnh 5 màn × (0px, 47px) ở `so_anh/`.

## Câu hỏi
(không)

## Phát hiện
- Kho cloud mở ở dạng nông (`is-shallow`): bài `thu_KHND3e` đỏ giả cho tới khi `git fetch --unshallow` — nên để hook mở phiên tải đủ lịch sử, hoặc bài đó bỏ qua khi kho nông (ngoài Phạm vi, không làm).
- Khi cuộn, nội dung vẫn trượt xuống dưới đồng hồ / pin của iPhone (không có dải nền mờ cố định ở mép trên). Phiếu không yêu cầu; nếu chủ quán thấy xấu trên ảnh App Store thì mở việc riêng (cần phần tử cố định → sửa `.jsx`).
- Ảnh trong `so_anh/`: ảnh logo / thẻ hạng không hiện vì máy giả của bài thử không nạp ảnh (không liên quan việc này).

## CHƯA kiểm
- Máy thật iPhone (Dynamic Island, iPad, xoay ngang): máy đây chỉ giả bằng `--an-tren:47px`. Thao tác thử tay (chủ quán): (1) mở App iPhone → tiêu đề "Chào …" và nút ← / QR nằm dưới Dynamic Island; (2) vào Menu, cuộn xuống → hàng ô nhỏ hiện, chữ không dính tai thỏ; (3) mở Safari trên cùng iPhone → bố cục KHÔNG khác trước.
- `:has()` ở iOS < 15.4: không có thì dải báo đơn thừa 47px trống ở iPhone cũ — không vỡ.
