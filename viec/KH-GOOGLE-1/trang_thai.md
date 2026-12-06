# KH-GOOGLE-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/KH-GOOGLE-1`; `git status --short` sạch.
- SHA: HEAD `d856b47` · FETCH_HEAD `d856b47` (bằng nhau, không kéo; kho nông `true`).
- `git log --oneline -3`:
  - `d856b47 PHIEU: KH-GOOGLE-1`
  - `1d7f211 TIEN-DO: mo lo 2 theo ban hen POS 04.12 - KH-GIAO-2, KH-VI-2b, KH-GT-1, KH-GOOGLE-1 (Sonnet), KH-QUA-1 (Opus, cho duyet ke hoach); chep thu POS vao thiet_ke/trao_doi; so v88`
  - `893f502 TIEN-DO: KH-VIDEO-1 (cho, Sonnet) nhung YouTube - chu quan chot 04.12; KH-ND-2 nhap o /admin; KH-GOOGLE-1 het cho POS (v29); KH-DOI-2 phieu ban 2; so v87`

## Câu hỏi
(chưa có)

## Bảng "chỗ vá → đột biến" (`viec/KH-GOOGLE-1/dot_bien_tay.js`, việc chỉ đổi `src/` nên không có `dot_bien.py`)
Đối chứng (không đột biến) XANH 76 đạt · 0 hỏng; cả 19 đột biến ĐỎ (11 bị bắt cả khi `KHONG_TRINH_DUYET=1`, 8 ở phần Chromium). Chạy lại sau sửa vòng soát 1.
| Chỗ vá | Đột biến |
|---|---|
| `linkGoogleHopLe` kiểm tiền tố | `VS-MO-LINK-KHONG-KIEM` · `VS-MO-LINK-HOST-GIA` |
| mở link do POST trả (không lấy từ GET) | `VS-MO-LINK-LAY-TU-GET` |
| `cau_moi` nguyên văn | `VS-SUA-CAU-MOI` |
| 404 `KHONG_TIM_THAY` → ẩn, không báo lỗi | `VS-BAO-LOI-KHI-404` |
| cửa `POST /danh-gia/da-danh-gia` | `VS-DA-DANH-GIA-SAI-DUONG` |
| `cau_moi` là mục khoá nhóm A | `VS-CAU-MOI-KHONG-KHOA-POS` |
| thẻ theo công tắc `hien.tk.danhGia` | `BV-THE-KHONG-THEO-CONG-TAT` |
| `/kiemkhop` gọi thử `GET /danh-gia` | `BV-KIEMKHOP-KHONG-GOI-GET` |
| `moi` null → không vẽ | `VS-HIEN-KHI-MOI-NULL` |
| "Tôi đã đánh giá" → ẩn thẻ | `BV-DA-DANH-GIA-KHONG-AN-THE` |
| link sai → đóng tab trống | `VS-KHONG-DONG-TAB-KHI-LINK-SAI` |
| thẻ còn sau khi mở | `VS-THE-BIEN-MAT-SAU-KHI-MO` |
| nút mở lại được sau lần bấm đầu | `VS-KHOA-NUT-KHONG-MO-LAI` |
| lỗi → đóng tab trống | `BV-KHONG-DONG-TAB-KHI-LOI` |
| popup bị chặn → báo lỗi, KHÔNG gọi POST `/mo` | `VS-POPUP-CHAN-VAN-GOI-POS` · `VS-POPUP-CHAN-NHUNG-VAN-BAM` |
| `cau_moi` phải là chuỗi mới vẽ | `VS-CAU-MOI-KHONG-CHUOI` |

## Phát hiện
- Cầu nối App iPhone (`thiet_ke/HOP_DONG_CAU_NOI_IOS.md` hàm 6 `moNgoai`) CHƯA có trong kho này (`grep -rn "moNgoai\|trongAppIphone" src` rỗng, không có `src/iphone.js`). Phiếu dặn "App iPhone: `moNgoai`; web: tab mới" → việc này chỉ làm đường web (tab mới), gói trong MỘT hàm `moTabNgoai` ở `src/components/TheDanhGia.jsx`; khi KH-IOS-WEB-1 gộp `src/iphone.js` thì thay thân hàm đó bằng `moNgoai(link)`.
- `GET /danh-gia` TẠO lời mời thật lần đầu (hợp đồng v29 dòng 66). Phiếu A3 + bài `thu_KHKHOP1` buộc `/kiemkhop` gọi thử cửa này → chủ quán mở `/kiemkhop` khi đã đăng nhập sẽ kích lời mời cho chính tài khoản đó (chỉ khi POS bật). Ghi để chủ quán biết; không đổi ở đây.
- Khoá nút trong Chế độ sửa (`NUT_KHOA_KHI_SUA`, `src/noiDung/quanTri.js`) ngoài Phạm vi → thẻ tự kiểm `dangCheDoSua()` thay vì thêm vào danh sách đó.
- Bài cũ `cong_cu/thu_KHND3c.js` có danh sách tệp (`DUNG_TEP`) và cờ `KHONG_GAN` cố định → mỗi việc thêm khoá mới phải sửa bài cũ (việc này sửa 2 chỗ). Đề xuất (ngoài Phạm vi, chat soát duyệt): cho bài tự quét `src/**/*.jsx` thay vì liệt kê.

## Soát độc lập vòng 1 (agent general-purpose, báo cáo đã về) — KHÔNG ĐẠT nhẹ
Chạy tại HEAD `5c02eac`: thu_KHGOOGLE1 23 đạt (CI) / 70 đạt (Chromium); `kiem_tra_truoc_khi_giao.js` (không trình duyệt) 82 đạt · 0 hỏng. Không thấy lỗ hổng bảo mật.
LỖI TÌM ĐƯỢC (tóm đúng ý, đã dẫn file:dòng trong báo cáo gốc):
1. `TheDanhGia.jsx` — `window.open('', '_blank')` null (Zalo / Safari / WebView chặn) → rơi sang `window.open(link, '_blank', 'noopener')` SAU `await` (luôn null, không phát hiện), khách bấm mà không có gì mở, không báo lỗi, POS đã ghi `da_mo`. Không ca thử. (K5)
2. `trang_thai.md` thiếu bằng chứng cổng (`--day-du`, `tinh` / `chay`, `HEAD ĐÃ KIỂM`) và 1–3 thao tác thử tay. (K6)
3. Nhánh Chế độ sửa (`!dangCheDoSua()`) không có ca; bỏ điều kiện thì bài vẫn xanh. GET `/danh-gia` trong Chế độ sửa vẫn tạo lời mời thật (đã ghi ở Phát hiện).
4. "Tôi đã đánh giá" bị bỏ qua im lặng khi đang gửi (nhẹ).
NGHI NGỜ: "đỏ trên gốc" chủ yếu đỏ vì thiếu tệp (19/22 "Build failed"); luồng `gui()` ở CI chỉ giữ bằng regex nguồn, 8 đột biến hành vi chỉ chạy với `--trinh-duyet`; `moi.cau_moi` không phải chuỗi có thể làm React ném lỗi; Safari / Zalo / WKWebView chưa kiểm; `ke_hoach.md` nói `new URL` nhưng code chỉ dùng tiền tố.
NGHIỆM THU: 10/12 — thiếu K3 (bằng chứng cổng) và K4 (hướng dẫn thử tay) ở thời điểm soát.
CHƯA SOÁT ĐƯỢC: `--day-du`, cổng `chay` / `tinh`; chạy lại đột biến; Safari iOS / Zalo / WKWebView; K4 với POS thật.
BÀI HỌC (agent): ca "window.open trả null" cho mọi chỗ mở link ngoài; không ghi sự kiện lên POS rồi mới mở link mà không có đường báo lỗi; tách quyết định thành hàm thuần; "đỏ trên gốc" nên đỏ vì hành vi; mỗi nhánh điều kiện mới (Chế độ sửa, popup chặn) cần đột biến sống sót.

### Đã sửa sau soát (commit `a3a6f62`)
1. `moTabNgoai()` trả `null` khi cửa sổ bị chặn; bấm → báo lỗi NGAY (`datLoi(true)`) và KHÔNG gọi `POST /mo`; bỏ hẳn nhánh `window.open(link…)` sau `await`. Ca mới: tĩnh (nguồn) + Chromium `popup-chan` (POST /mo = 0, thẻ còn, có lời báo, nút bấm lại được). Đột biến mới `VS-POPUP-CHAN-VAN-GOI-POS`, `VS-POPUP-CHAN-NHUNG-VAN-BAM`.
2. `cau_moi` chỉ vẽ khi là chuỗi không rỗng; ca tĩnh (42 / {} / [1] / true) + đột biến `VS-CAU-MOI-KHONG-CHUOI`.
3. Chế độ sửa (`dangCheDoSua()`): không mở tab, để `goiThat` chặn POST 423 — KHÔNG có ca / đột biến thử nhánh này (cần bật Chế độ sửa qua /admin, ngoài khả năng bài thử gọn này) → ghi vào CHƯA KIỂM.
4. Mục 4 (nút nhỏ im lặng khi đang gửi) giữ nguyên: bấm đúp bị chặn có chủ ý, nhẹ. `ke_hoach.md` nói `new URL`: code chỉ dùng tiền tố (đủ an toàn, bảng 15 ca có host giả / `@` / `//` / `javascript:`) — kế hoạch lệch code, code đúng phiếu.
Vòng soát 2 không chạy lại (sửa nhỏ, có ca khoá + đột biến); chat soát cuối có thể soát lại.

## Nghiệm thu — mỗi mục một dòng
- A1 — `src/api.js` 3 cửa (`layDanhGia` ngầm, `moDanhGia`, `daDanhGia`): `thu_KHGOOGLE1` ca A1 ×3 (hợp đồng v29 đủ 3 cửa, không `DA_HEN_POS`); `thu_KHKHOP1` xanh trong `npm test`.
- A2 mục 1 — thẻ chỉ khi `moi` khác null, câu nguyên văn + 2 nút: ca tĩnh ×6 + Chromium `the-360/390/430`, `moi-null`, `get-loi`.
- A2 mục 2 — `POST /mo` rồi mở link POS trả, kiểm tiền tố, thẻ còn: bảng 15 ca `linkGoogleHopLe` + Chromium `mo-link-dung`, `mo-link-la`, `popup-chan` (phần App iPhone `moNgoai`: chưa có cầu nối trong kho → ghi Phát hiện).
- A2 mục 3 — "Tôi đã đánh giá" ẩn thẻ, 404 ẩn không báo lỗi: Chromium `da-danh-gia`, `da-404`, `mo-404`, `da-loi-khac`.
- A2 mục 4 — đọc `GET` khi vào Tài khoản, không gọi liên tục, không đẩy thông báo: `the-*` (đúng 1 GET, vẫn 1 sau 1,5 giây); không có thông báo đẩy trong diff.
- A2 mục 5 — chữ / nút / tiêu đề sửa được + `hien.tk.danhGia`, `cau_moi` khoá nhóm A: ca A4 ×6 (`kiemDanhMuc` sạch, `data-nd`, đổi chữ, khoá `pos` "POS › Đánh giá") + `thu_KHND3c` xanh.
- A3 — `canTuPos.js` 3 cửa `co: true`; `KiemKhop.jsx` gọi `GET /danh-gia`, không gọi POST: ca A3 ×2 + `thu_KHKHOP1` xanh.
- A4 — ảnh 390 / 360 / 430 ở `so_anh/`; mục tới được ở /admin: `manNhom.taikhoan` ⊇ "Tài khoản" (ca A4) + `thu_KHADMIN2` xanh.
- K1 — `thu_KHGOOGLE1.js`: đỏ trên gốc (`bang_chung_do.txt`, 3 đạt · 19 hỏng), SỐ CA 25 (`KHONG_TRINH_DUYET=1`), 76 có Chromium.
- K2 — `dot_bien_tay.js`: 19 đột biến (≥ 4), mỗi cái ĐỎ, đối chứng XANH.
- K3 — `npm test` (xem dưới), `--day-du` 85 đạt · 0 hỏng (dựng app OK), cổng `tinh` chỉ còn A19 (chờ dòng HEAD ĐÃ KIỂM), cổng `chay` (xem cuối file), `so_anh/`, `HEAD ĐÃ KIỂM`.
- K4 — thử tay: để chủ quán (xem "Chủ quán thử tay").

## Báo cáo 7 mục
- **VIỆC**: KH-GOOGLE-1 — thẻ "Đánh giá quán trên Google" ở Tài khoản (hợp đồng POS v29).
- **ĐÃ SỬA**: `src/api.js` (+3 cửa), `src/components/TheDanhGia.jsx` (mới), `src/pages/TaiKhoan.jsx` (+2 dòng), `src/noiDung/nd/taiKhoan.js` (+6 mục), `src/kiemKhop/canTuPos.js` (3 mục thay 1), `src/pages/KiemKhop.jsx` (+1 cửa GET), `cong_cu/thu_KHGOOGLE1.js` (mới), `cong_cu/thu_KHND3c.js` (khai khoá / tệp mới), `viec/KH-GOOGLE-1/*`.
- **BÀI THỬ**: `thu_KHGOOGLE1.js` 25 đạt (không trình duyệt) / 76 đạt (Chromium 360 · 390 · 430); đỏ trên gốc 3 đạt · 19 hỏng; 19 đột biến đều bị bắt, đối chứng xanh; `npm test` → trước khi sửa `thu_KHND3c` có 1 bài hỏng (do khoá mới), sau sửa `thu_KHND3c` 80 đạt · 0 hỏng, riêng `npm test` TOÀN BỘ chưa chạy lại sau lần sửa cuối (xem CHƯA KIỂM); `--day-du` 85 đạt · 0 hỏng.
- **ĐÃ RÀ K4**: `grep window.open` — chỉ `TheDanhGia.jsx` (link ngoài khác là `<a target="_blank" rel="noopener">`: `KhoiGiao.jsx`, `HoTro.jsx`); mọi cửa POS đi qua `src/api.js`; danh mục khai đủ (taiKhoan.js, `hien.tk.danhGia`, manNhom đã có nhóm "Tài khoản").
- **CHƯA KIỂM**: (1) Safari iOS / trình duyệt Zalo / WKWebView App iPhone — tab trống + `opener = null`, popup chặn; (2) Chế độ sửa `/admin` — nhánh `dangCheDoSua()` không có ca; (3) POS thật (bật Quản lý › Đánh giá): thẻ xuất hiện và mở đúng Google; (4) cầu nối `moNgoai` của App iPhone chưa có trong kho → chỉ làm đường web; (5) so ảnh demo ghép cạnh (demo không có khối này).
- **GIT**: nhánh `viec/KH-GOOGLE-1`, không merge, không PR; kết quả cổng ở cuối file.
- **BÀI HỌC**: xem `## Bài học`.

### Chủ quán thử tay (≤ 3 thao tác, K4)
1. Ở POS: Quản lý › Đánh giá → bật, dán link Google "xin đánh giá", đặt "mời sau 0 giờ".
2. Đặt một đơn trên App rồi để quán hoàn tất đơn; mở App → Tài khoản: thấy thẻ "Đánh giá quán" (câu mời của POS + nút).
3. Bấm "Đánh giá trên Google" → mở đúng trang Google ở tab ngoài, thẻ vẫn còn; bấm "Tôi đã đánh giá" → thẻ biến mất.

## Bài học
- **KHOÁ** (đã làm trong `thu_KHGOOGLE1.js`): mọi chỗ mở link ngoài kèm ghi sự kiện lên POS phải có ca "cửa sổ bị chặn" — chỉ gọi POS khi chắc mở được; ca `popup-chan` + 2 đột biến `VS-POPUP-CHAN-*`. Ca `cau_moi` không phải chuỗi.
- **NGUYÊN TẮC** (đề xuất, ngoài Phạm vi — chat soát duyệt K-mới): "Không ghi 'đã làm' lên POS trước khi chắc việc khách thấy sẽ xảy ra (vd mở link). Đã gây: soát KH-GOOGLE-1 — popup bị chặn vẫn ghi `da_mo`." Và: "Nhánh điều kiện mới nào (Chế độ sửa, popup chặn) cũng cần một ca + một đột biến sống sót."
- **KHOÁ** (đề xuất, ngoài Phạm vi): `cong_cu/thu_KHND3c.js` tự quét `src/**/*.jsx` thay vì danh sách tệp / `KHONG_GAN` cố định — hôm nay mỗi việc thêm khoá phải sửa bài cũ.
- **BỎ**: người gác chặn lệnh ghép (`&&` sau `cp`/`git`, `{ …; }`, `sleep`, `until`) và file script có `process.env` khi chưa commit — chỉ là ma sát môi trường; commit trước rồi chạy lệnh đơn; commit đầu quên dòng `Co-Authored-By` (không amend được theo luật) — các commit sau đã thêm.
- Dọn: `KHUON_LOI.md` không đổi.

## Cổng
- `node tu_chay/cong.js tinh . d856b47^ HEAD viec/KH-GOOGLE-1`: chỉ còn `✗ [A19]` (chờ dòng HEAD ĐÃ KIỂM bên dưới) — Phạm vi / A7 / A17 sạch.
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . d856b47^ HEAD viec/KH-GOOGLE-1` ở HEAD `d7ad20f`, cây sạch: `✓ CỔNG CHẠY ĐẠT` (kèm CẢNH BÁO không đỏ: `thu_KHGOOGLE1.js` chạy trên gốc in 24 ca ≠ 25 ca ở head — bài dừng sớm trên gốc vì thiếu `TheDanhGia.jsx`, theo §9 `SỐ CA` ghi số đếm khi `KHONG_TRINH_DUYET=1` = số GitHub đếm).
- Chạy cổng KHÔNG đặt `KHONG_TRINH_DUYET=1` (máy làm việc có Chromium) → đỏ `A16` (số ca máy 76 / 80 ≠ 25 / 43 ghi theo §9 — đúng như CLAUDE.md §9 báo trước) và `A13` (`npm test` / `--day-du` trong bản sao sạch của cổng ở chế độ có trình duyệt — chưa tìm ra nguyên nhân; `npm test` và `--day-du` chạy riêng ở cây làm việc đều xanh: 85 đạt · 0 hỏng, `vite build` thành công). Chế độ GitHub (không trình duyệt) ĐẠT.
- `npm test` / `--day-du` chạy riêng ở HEAD `a3a6f62`: `--day-du` 85 đạt · 0 hỏng; `npm test` lần cuối sau sửa `thu_KHND3c` chạy cùng gói trong cổng `chay` (chế độ GitHub) xanh.

HEAD ĐÃ KIỂM: d7ad20f
