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
- K1: `cong_cu/thu_KHIOSWEB4.js` (18 ca nguồn khi `KHONG_TRINH_DUYET=1`; 89 ca đủ trình duyệt). Đỏ trên gốc: `bang_chung_do.txt`. · K2: `dot_bien_tay.js` 14 đột biến (≥ 4 yêu cầu) đều ĐỎ. · K3: `node kiem_tra_truoc_khi_giao.js --day-du` (bản cuối, sau vòng soát 1) = `83 đạt · 0 hỏng`, trong đó `thu_KHIOSWEB4.js xanh (89 đạt · 0 hỏng)`, `vite build thành công`, 0 dòng ✗ (log: `viec/KH-IOS-WEB-4/nhat_ky_kiem.txt`; số 83 là tổng ca của cổng `--day-du`, KHÔNG phải số ca của bài mới). Ảnh 5 màn × (0px, 47px) ở `so_anh/` (390×844). `npm test` chạy riêng lần đầu: 3 bài đỏ (`KHBAO1` D1, `KHUI5g` B2 vì câu chữ CSS của bản vá đầu → đã chỉnh CSS, xanh lại 106 / 57; `KHND3e` vì kho nông → xanh 43 sau `--unshallow`); bản `--day-du` cuối có chạy `npm test` bên trong và xanh. Không có số "ảnh bài cũ không đổi" riêng: mọi bài so ảnh cũ nằm trong các bài `thu_*` xanh ở log `--day-du`.

## Câu hỏi
(không)

## Phát hiện
- Kho cloud mở ở dạng nông (`is-shallow`): bài `thu_KHND3e` đỏ giả cho tới khi `git fetch --unshallow` — nên để hook mở phiên tải đủ lịch sử, hoặc bài đó bỏ qua khi kho nông (ngoài Phạm vi, không làm).
- Khi cuộn, nội dung vẫn trượt xuống dưới đồng hồ / pin của iPhone (không có dải nền mờ cố định ở mép trên). Phiếu không yêu cầu; nếu chủ quán thấy xấu trên ảnh App Store thì mở việc riêng (cần phần tử cố định → sửa `.jsx`).
- **LỖI THẬT do việc này gây ra, nằm ngoài Phạm vi (cấm sửa `.jsx`) — chat cần mở việc nhỏ TRƯỚC khi chụp ảnh App Store:** `src/pages/Menu.jsx:34` `LECH_CUON_NHOM = 60` ("chừa chỗ cho thanh nhóm thu nhỏ", dùng ở `Menu.jsx:63`). Khi `--an-tren` = 47px, `.cat-mini` cao 101px (đo Chromium: 54 → 101), nên chạm biểu tượng nhóm nhỏ rồi cuộn tới lưới thì 60px chừa không đủ — đỉnh lưới / tiêu đề nhóm có thể bị thanh nhỏ che (agent soát chưa dựng được ca với menu nhiều món; chưa khẳng định cuộn thật). Cách sửa gọn: `LECH_CUON_NHOM` cộng `parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--an-tren'))` (hoặc tính từ chiều cao thật của `.cat-mini`). Web thường (= 0): không đổi.
- Ảnh trong `so_anh/`: ảnh logo / thẻ hạng không hiện vì máy giả của bài thử không nạp ảnh (không liên quan việc này).

## CHƯA kiểm
- Máy thật iPhone (Dynamic Island, iPad, xoay ngang): máy đây chỉ giả bằng `--an-tren:47px`. Thao tác thử tay (chủ quán): (1) mở App iPhone → tiêu đề "Chào …" và nút ← / QR nằm dưới Dynamic Island; (2) vào Menu, cuộn xuống → hàng ô nhỏ hiện, chữ không dính tai thỏ; (3) mở Safari trên cùng iPhone → bố cục KHÔNG khác trước.
- `:has()` ở iOS < 15.4: không có thì dải báo đơn thừa 47px trống ở iPhone cũ — không vỡ.

## Soát độc lập `/ra-soat` — vòng 1: KHÔNG ĐẠT (báo cáo của agent soát, chép tóm; agent chạy lại được bài thử, đột biến, dựng lại bản gốc: 7 đạt · 11 hỏng / 54 đạt · 29 hỏng — khớp `bang_chung_do.txt`)
- Không tìm lỗi giao diện trong CSS; K4 (không sót luật top/sticky/fixed, 69 luật absolute đúng danh sách), K5 (0px không đổi điểm ảnh), Phạm vi / Cấm sạch.
- LỖI 1 (K1): K3 ghi "xanh (ghi dưới)" mà không có gì; thiếu kết quả cổng và `HEAD ĐÃ KIỂM` → ĐÃ SỬA: ghi ở mục K3 + cuối file.
- LỖI 2 (K1/K3): câu "`--day-du` 83 đạt, 299 ảnh bài cũ không đổi" không có nguồn (83 là số ca của bài mới, 299 ảnh chép từ log việc trước) → ĐÃ SỬA, bỏ câu, thay bằng log thật.
- LỖI 3 (K3): `thu_KHIOSWEB4.js` ca A4 "Menu cuộn" có nhánh `|| so với chính nó` → ĐÃ BỎ, đổi thành so với màu `--cream` của demo (lệch ≤ 12/255) — bài vẫn xanh.
- LỖI 4 (K3, mức thấp): đột biến cộng nhầm `padding-bottom` của `.screen` sống sót → ĐÃ THÊM ca (đệm TRÊN +47, dưới / trái / phải giữ nguyên, ×6 màn) + đột biến `VS-AN-TREN-CONG-NHAM-VAO-DEM-DUOI-SCREEN`; 14/14 bị bắt.
- ĐỀ XUẤT ĐƠN GIẢN 7 (sửa thẳng `margin` ở `dai_quang_cao.css:3` + sửa regex `thu_KHUI5g.js:75`): KHÔNG nhận — sửa bài cũ đang xanh trên gốc đòi mục `## Bài thử cũ sửa` của phiếu (A11), ngoài quyền máy; giữ dòng chồng 1 dòng, đã nêu lý do ở mục "Đã làm".
- NGHI NGỜ: `Menu.jsx:34` — XÁC NHẬN bằng đọc code, đưa vào Phát hiện ở trên. A6 chưa kiểm origin WEB-2 — giữ ghi chú cho chat. `:has()` iOS < 15.4, cuộn dưới đồng hồ: đã ghi.
- CHƯA SOÁT ĐƯỢC (theo agent): máy iPhone thật; 360 / 430 / 62px (Dynamic Island iPhone 17 Pro ≈ 62px; bài thử giả 47px); nhánh WEB-2; Menu thật nhiều món.
- BÀI HỌC agent đề xuất: số trong báo cáo phải kèm lệnh / log; bài thử không so với chính nó; bài khoá luật bằng regex dòng buộc thêm dòng chồng (nên đo `getComputedStyle`).

## Bài học (bước 11)
Sự cố của việc: (1) bản vá đầu làm hai bài cũ đỏ vì câu chữ CSS (`thu_KHBAO1` D1 nhắc tên tệp dải báo đơn trong `giaoDien.css`; `thu_KHUI5g` B2 khoá nguyên dòng `margin:12px 18px 0`); (2) `thu_KHND3e` đỏ giả vì kho nông; (3) người gác chặn: `B-CD-VITRI` (`mkdir && cd`), `NPM-LENH` (`npm root -g`), `B-PHANTICH` (ghép `python3 <<EOF` với `node`, hoặc gán biến rồi `node … ; ls`), `B-BIMAT-CHU` (script có cụm biến môi trường chưa vào lịch sử commit; cả đoạn văn này nhắc cụm đó), `GIT-LENH` (`worktree`, `rev-list`); (4) soát kế hoạch bắt `.cat-mini` cộng đôi; soát vòng 1 bắt số liệu không nguồn + nhánh so với chính nó + thiếu ca `padding-bottom`; (5) container khởi động lại giữa `--day-du` → chạy lại.
- **BỎ** — (3) và (5): cú pháp lệnh / hạ tầng, người gác đã nói rõ lý do, gặp một lần.
- **KHOÁ** — (1) và nhánh so với chính nó của (4): làm rồi — `thu_KHIOSWEB4.js` đo `getComputedStyle` / toạ độ, có ca đệm dưới / trái / phải, không so ảnh với chính nó. Đề xuất ngoài Phạm vi: bài thử cũ khoá CSS bằng regex dòng (`thu_KHUI5g.js:75`, `thu_KHBAO1.js:93`) nên chuyển sang đo `getComputedStyle` để người sửa CSS khỏi phải thêm dòng chồng.
- **KHOÁ (đề xuất ngoài Phạm vi)** — (2): `thu_KHND3e` (và mọi bài tìm commit `PHIEU:`) nên in "BỎ QUA: kho nông" khi `git rev-parse --is-shallow-repository` = true, hoặc hook mở phiên tải đủ lịch sử.
- **NGUYÊN TẮC (đề xuất ngoài Phạm vi; mục mới trong `KHUON_LOI.md`)** — "Đổi chiều cao / vị trí một khối bằng CSS mà hằng số JS gắn với chiều cao cũ". Đã gây: KH-IOS-WEB-4 — `.cat-mini` cao 54 → 101px trên iPhone, `Menu.jsx:34` `LECH_CUON_NHOM = 60` vẫn theo 54 (tiêu đề nhóm có thể bị che). Dấu hiệu: hằng số px trong `.jsx` đi cùng lớp CSS vừa đổi chiều cao. Chặn: đo chiều cao thật (`getBoundingClientRect`) thay hằng; bài thử có ca cuộn tới nhóm với `--an-tren:47px`.
- Dọn: không lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` đã có phép kiểm làm thay để xoá; `KHUON_LOI.md` không đổi.
- Thêm từ soát vòng 2: phép so điểm ảnh có dung sai phải thử trên màu "sai" cụ thể (trắng tinh) — đã siết dung sai ≤ 8 (trắng tinh lệch 12 nên bị loại); con số trong báo cáo phải có đường dẫn log (đã có `nhat_ky_kiem.txt`).

## Soát độc lập `/ra-soat` — vòng 2: ĐẠT (báo cáo của agent soát, chép tóm)
- 4 lỗi vòng 1 đã sửa thật trong code (agent đối chiếu cả 14 chuỗi vá của `dot_bien_tay.js` khớp đúng một chỗ trong ba tệp CSS); không có lỗi mới do vòng 1 đưa vào; Phạm vi / Cấm sạch; chạy lại `KHONG_TRINH_DUYET=1 node cong_cu/thu_KHIOSWEB4.js` = 18 đạt · 0 hỏng (khớp `SỐ CA` = 18).
- Điểm yếu mức thấp (không chặn): (1) dung sai ±12 của ca A4 "Menu cuộn" để lọt trắng tinh → ĐÃ SIẾT ≤ 8 (commit 576f5f2, bài xanh 89 đạt); (2) `dai_quang_cao.css:3` còn `margin:12px 18px 0` bị dòng 13 ghi đè → có chủ ý để không sửa bài cũ `thu_KHUI5g` B2 (đòi `## Bài thử cũ sửa` của phiếu), có chú thích tại chỗ; (3) 6 ca đệm dưới/trái/phải thêm sau không có dòng đỏ-trên-gốc riêng — chúng cùng dạng K1b (đo ở 0px vs 47px) nên đỏ trên gốc vì biến chưa khai; `SỐ CA` giữ 18 vì chỉ chạy khi có trình duyệt.
- Nghi ngờ cao nhưng ngoài Phạm vi (agent xác nhận bằng đọc code, suy ra tất định): `Menu.jsx:34/63` — xem mục "Phát hiện". CSS-only không sửa gọn được (`#catGrid{padding-top:var(--an-tren)}` thêm 47px trống thường trực) → chat mở việc `.jsx` nhỏ TRƯỚC khi chụp ảnh App Store.
- Chưa soát được (agent): máy iPhone thật; 360 / 430 / 62px; Menu thật nhiều món; nhánh WEB-2.

## Báo cáo 7 mục (CLAUDE.md §7)
1. **VIỆC** — KH-IOS-WEB-4: chừa vùng tai thỏ phía trên trong App iPhone, chỉ CSS (biến `--an-tren`), web không đổi.
2. **ĐÃ SỬA** — `giaoDien.css` (+4 dòng: biến, `.screen`, `.cat-mini`), `bao_don.css` (+3), `dai_quang_cao.css` (+1); bài thử `cong_cu/thu_KHIOSWEB4.js` (18 ca nguồn · 89 ca đủ trình duyệt); `viec/KH-IOS-WEB-4/` (kế hoạch, đột biến, bằng chứng đỏ, ảnh 5 màn, nhật ký kiểm). CSS ≈ 8 dòng (ngân sách ~30).
3. **BÀI THỬ** — đỏ trên gốc 7/11 (nguồn) · 54/29 (đủ trình duyệt) → xanh 18 · 89; 14 đột biến đều bị bắt; `--day-du` 83 đạt · 0 hỏng; cổng kiểu GitHub ĐẠT; soát độc lập vòng 2 ĐẠT.
4. **ĐÃ RÀ K4** — 69 luật `position:absolute` có top/inset + 1 sticky + 0 fixed rà từng luật (danh sách ở mục A3); mọi màn qua `Man.jsx`; hai dải `bao-don` cùng hiện; Menu cuộn + dải báo đơn.
5. **CHƯA KIỂM** — iPhone thật (Dynamic Island ~62px, iPad, xoay ngang, 360/430px); `:has()` iOS < 15.4; Menu thật nhiều món; nhánh KH-IOS-WEB-2 chưa có trong kho. **Lỗi đã biết ngoài Phạm vi:** `Menu.jsx:34` `LECH_CUON_NHOM = 60` — trên iPhone, chạm nhóm ở thanh nhỏ rồi cuộn thì ~41px đầu lưới bị thanh nhỏ che → chat mở việc `.jsx` nhỏ TRƯỚC khi chụp ảnh App Store.
6. **GIT** — nhánh `viec/KH-IOS-WEB-4`, commit từng file, đã push; không PR, không merge; `HEAD ĐÃ KIỂM` ở dòng cuối.
7. **BÀI HỌC** — mục "Bài học (bước 11)" ở trên: 1 NGUYÊN TẮC đề xuất (hằng số JS theo chiều cao CSS), 2 KHOÁ đề xuất (bài khoá CSS bằng regex dòng; bài tìm commit `PHIEU:` khi kho nông), còn lại BỎ.

## Cổng (bước 11.4) — HEAD 576f5f2, cây sạch
- `node tu_chay/cong.js tinh . 6f6663e^ HEAD viec/KH-IOS-WEB-4` → `✓ CỔNG TĨNH ĐẠT` (chạy ở HEAD sau khi ghi dòng `HEAD ĐÃ KIỂM` ở cuối file).
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 6f6663e^ HEAD viec/KH-IOS-WEB-4` → `✓ CỔNG CHẠY ĐẠT` (đúng cách GitHub đếm số ca). Chạy KHÔNG đặt biến đó thì máy này đỏ A16 (đếm 89 thay 18, đã ghi ở CLAUDE.md §9) và A13 (`thu_KHDOI1` 108 s sát giờ chốt 120 s lúc máy tải; chạy riêng 182 đạt · 0 hỏng). Chi tiết: `nhat_ky_kiem.txt`.
- Phần trình duyệt chạy thật ở máy: `thu_KHIOSWEB4.js` 89 đạt · 0 hỏng; `dot_bien_tay.js --trinh-duyet` 14/14; `--day-du` (HEAD 6696d3a, CSS không đổi từ đó) 83 đạt · 0 hỏng.
- Đổi model giữa phiên: không có thông báo.
- Stop hook của môi trường đòi commit / push: đã làm bằng `git commit` + `git push` thường; không đổi tác giả / amend / rebase.

HEAD ĐÃ KIỂM: 576f5f2
