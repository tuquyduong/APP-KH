# KH-HD-43 — trạng thái

## Đồng bộ lúc mở phiên (bước 1)
- Nhánh `viec/KH-HD-43`; cây sạch; HEAD = FETCH_HEAD = `d5b6211` (không kéo, đã đủ commit). `origin/main` = `9901cfa` (tổ tiên của HEAD) — mốc cổng.
- `git log --oneline -3` lúc mở:
  - `d5b6211e PHIEU KH-HD-43 (làm sẵn ảnh nhóm/hạng/gói/quà + thông tin quán từ POS v43)`
  - `9901cfa8 Gộp KH-IOS-WEB-3: chuyển dữ liệu trên máy bằng tệp (lưu ra / nhập lại)`
  - `c6577c38 Merge remote-tracking branch 'origin/chuan-bi/gop-KH-IOS-WEB-3' into gop-37`
- Commit phiếu có (`d5b6211`, tiêu đề "PHIEU KH-HD-43" — thiếu dấu ":" so với khuôn "PHIEU: KH-HD-43", xem Câu hỏi 1).
- Lần chạy này KHÔNG có sub-agent: soát kế hoạch + "/ra-soat" bằng agent độc lập bỏ qua — **Soát độc lập: chat App KH soát khi gộp**.
- `git push` báo "This repository moved … tuquyduong/APP-KH.git" nhưng vẫn đẩy được (chuyển hướng của GitHub).

## Câu hỏi
1. **Phiếu cần thêm mục `## Bài thử cũ sửa` (commit "PHIEU: KH-HD-43" của chủ quán / chat).** Máy đã ghi vào phiếu rồi phải trả lại (cổng A7: chỉ commit "PHIEU: KH-HD-43" được sửa phiếu) —
   hai commit `6aca226` (ghi) và `3073b9d` (trả lại) vẫn làm cổng ✗ A7, cùng với commit phiếu `d5b6211` của chat (tiêu đề "PHIEU KH-HD-43" thiếu ":" → cũng ✗ A7). Không viết lại lịch sử (cấm amend / rebase / push ép).
   Nội dung đề nghị dán nguyên vào phiếu (bốn bài XANH trên gốc cần miễn A11; hai bài đầu ĐỎ trên gốc — đã có SỐ CA, ghi để chat biết lý do sửa):
   ```
   ## Bài thử cũ sửa
   - cong_cu/thu_KHDOI1.js — K8: DA_HEN_POS nay có 'GET /quan' (hẹn v43, A6) thay vì rỗng; ca K8d dựng bản lỗi từ dòng DA_HEN_POS mới
   - cong_cu/thu_KHQUA1.js — A1: DA_HEN_POS chỉ còn 'GET /quan' (hẹn v43, A6) thay vì rỗng
   - cong_cu/thu_KHMUA1b.js — A2: mục canTuPos `moi` trên GET /menu thêm việc POS 'ANH-APP-1' (A6); bản giả lienHe.js của máy dựng chung (dungMay — ~36 bài dùng) thêm napQuan / dungQuan / tuPos (A5) — thiếu thì esbuild không dựng được App
   - cong_cu/thu_KHIOSWEB2.js — bản giả lienHe.js thêm napQuan / dungQuan / tuPos (A5) — thiếu thì không dựng được App
   - cong_cu/thu_KHUI3d.js — B4: danh sách cửa App gọi khi mở Ưu đãi thêm '/quan' (A5: đọc thông tin quán khi mở App)
   - cong_cu/thu_KHADMIN2.js — A2: nhóm "Hỗ trợ" có thêm mục khoá ht.pos (A5/A7) → 11 mục thay vì 10
   ```
2. **Thẻ hạng ở Trang chủ và Tài khoản (A3).** Phiếu ghi "TheHoiVien — Trang chủ, Ưu đãi, Tài khoản, Mua thẻ". Thực tế (đọc code): Trang chủ vẽ khối hội viên riêng `.points-card.pc-mini`
   (`src/pages/TrangChu.jsx:101-107` — không phải TheHoiVien, tệp NGOÀI Phạm vi); Tài khoản KHÔNG có thẻ (chỉ chữ "· Hạng Vàng", `src/pages/TaiKhoan.jsx:61`). Đã làm mọi chỗ dùng TheHoiVien
   (Ưu đãi, Menu › Thẻ thành viên, Hạng thành viên, Thanh toán thẻ, Theo dõi đơn chỉ thẻ). Muốn Trang chủ dùng ảnh thẻ → việc sau, thêm `TrangChu.jsx` vào Phạm vi; Tài khoản có thêm thẻ không → chủ quán chốt.
3. **Ảnh thẻ: ảnh làm NỀN, chữ App đè lên.** Ảnh rối / sáng (ảnh thử `moi_uudai_390.png`) làm chữ hạn / tên khách khó đọc; App không dò được chữ in sẵn trong ảnh. Đề nghị quán tải ảnh nền trơn
   (không chữ) đúng tỉ lệ 85,6 × 54. Nếu chủ quán muốn App phủ lớp tối mờ để chữ luôn đọc được → cần màu phủ (K9 chỉ cho màu demo) — chủ quán chốt.
4. **/admin "Chữ của màn này" ở Hỗ trợ** vẫn liệt kê `ht.dienThoai` / `ht.diaChi` là mục sửa được (danh sách tự sinh từ danh mục — `CheDoSua.jsx`, ngoài Phạm vi). Bút trên màn đã đúng 🔒 `ht.pos`
   "POS › Cài đặt quán" khi POS có giá trị; tên hai mục /admin đã ghi "CHỈ dùng khi POS › Cài đặt quán chưa có số / địa chỉ". Muốn danh sách tự khoá theo POS → việc sau (CheDoSua.jsx).
5. **Dạng trả lời `GET /quan`.** Thư POS ghi `{ ten, dia_chi, dien_thoai, zalo, email }` — máy đọc ở CẤP NGOÀI (như thư). Nếu POS gói trong `data` thì khi chép hợp đồng v43 chat sửa `docQuan`
   (`src/noiDung/lienHe.js`, một dòng). Chữ chỉ đường 🔒 của 5 mục mới ("POS › …") là phỏng đoán theo chỗ sửa sẵn có — chat sửa đúng chữ khi POS gửi.

## Phát hiện (ngoài phạm vi, không sửa)
- `src/menuLuu.js` (bản menu lưu trên máy `kh_menu`) chỉ giữ `data` + `topping_toi_da_phan` → mở App MẤT MẠNG thì Menu hiện biểu tượng nhóm cũ (không ảnh nhóm, `nhom_ds`) tới khi `/menu` về. Có mạng thì đúng.
- `goiNapDs` (`src/viTien.js:13`) và `docKhoQua` (`src/doiQua.js:19`) bỏ `anh` → màn tra ảnh từ bản POS thô qua `anhTheoMa` (menuLoc). Sau khi POS gộp có thể cho hai hàm đó giữ `anh` (việc sau, gọn hơn).
- `AnhQua.jsx` (Quà của tôi, Phiếu quà) vẫn `anh={null}` — `/qua-da-doi` chưa có `anh` trong thư POS v43 → không làm.
- Chạy cả bộ bài Chromium song song 2 luồng: `thu_KHMK1` (D1) và `thu_KHTONG1` (L3) đỏ một lần, chạy lại một mình xanh (208/0, 56/0) — bài nhạy với máy bận (không do việc này).

## Kế hoạch
`viec/KH-HD-43/ke_hoach.md` (chọn phương án A: một hàm ảnh `duongAnhMon` + `AnhPos` / `dungAnhPos` ở MonO.jsx). Ngân sách ~250 dòng code: thực tế `src/` + `kiem_tra` **+193 −56**; thử ~400: **+374 −18** (bài mới + POS giả + 6 bài cũ).

## Bằng chứng / kết quả kiểm
- Bài mới `cong_cu/thu_KHHD43.js`: gốc 0 đạt · 24 hỏng (cổng) / 25 đạt · 43 hỏng (Chromium) → sau: **24 đạt · 0 hỏng** (KHONG_TRINH_DUYET=1) / **68 đạt · 0 hỏng** (Chromium 390 + 360 + 430, ≈ 50 giây). `bang_chung_do.txt`.
- Đột biến tay `viec/KH-HD-43/dot_bien_tay.js` (không có `dot_bien.py` — việc không đổi `server/` / `client/src/`): **32 đột biến, BẮT Ở CỔNG 21 · CHỈ BẮT Ở CHROMIUM 11 · SÓT 0** (`ket_qua_dot_bien.txt`;
  VS-ANH-DE-LEN-CHU sót ở lần chạy đầu → sửa ca A3 "chữ đè ảnh" → bắt). Mỗi mục ≥ 1: A1 BV-O-NHOM-KHONG-ANH, BV-TIEU-DE-NHOM-KHONG-ANH, VS-ANH-NHOM-KHONG-KIEM-DANG, VS-NHOM-DS-THU-TU-THANG, VS-MA-TRUNG-DONG-SAU-THANG,
  BV-ANH-LOI-KHONG-VE-BIEU-TUONG, VS-ANH-NHOM-KHONG-DAU-ND · A2 BV-O-TAT-CA-KHONG-ANH, VS-O-NAP-LAY-ANH-THE, VS-O-CO-DINH-SAI-TRUONG · A3 BV-THE-KHONG-ANH, BV-THE-KHONG-TIM-THEO-ID, VS-THE-LOI-GIU-LOP-ANH,
  VS-THE-LUON-CO-ANH, VS-ANH-DE-LEN-CHU, VS-ANH-THE-MEO · A4 BV-VI-GOI-KHONG-ANH, BV-MENU-GOI-KHONG-ANH, VS-QUA-TIM-THEO-MA, VS-GOI-ANH-HET-CHO · A5 VS-ADMIN-THANG-POS, VS-QUAN-GUI-TOKEN, BV-KHONG-NAP-QUAN-KHI-MO,
  BV-KHONG-LUU-MAY, VS-LOI-XOA-BAN-DANG-CO, VS-HO-TRO-KHONG-KHOA, BV-HO-TRO-KHONG-NGHE-QUAN, VS-DOC-QUAN-KHONG-CAT · A6 BV-DA-HEN-RONG, BV-CAN-TU-POS-KHONG-QUAN · A7 BV-KHONG-MUC-HT-POS, VS-MUC-ANH-THE-SUA-DUOC.
- `npm test` phần tĩnh (KHONG_TRINH_DUYET=1): **119 đạt · 0 hỏng**; `--day-du` (dựng + dist): **122 đạt · 0 hỏng**; `npm run build` xanh.
- Cả 95 bài `cong_cu/thu_*.js` CÓ Chromium (máy làm việc): xanh hết (10 bài đỏ ở lượt song song đầu: 8 do bản giả lienHe.js / danh sách cửa / số mục Hỗ trợ → đã sửa bài cũ, 2 bài nhạy máy bận → chạy lại một mình xanh).
- So ảnh K5: `so_anh/truoc_*` ↔ `so_anh/sau_*` (POS v42) 28/30 cặp 0 điểm ảnh lệch; 2 cặp 430 lệch 81 / 19 điểm ở hiệu ứng dải quảng cáo (không thuộc việc). Ảnh mới có ảnh POS: `so_anh/moi_*`. `doi_chieu_demo.md`.
- Cổng: xem mục "Cổng" cuối tệp.

## Nghiệm thu
- A1 ĐẠT — ô nhóm + tiêu đề + thanh thu nhỏ dùng `nhom_ds[].anh` qua MỘT hàm (`duongAnhMon` → `anhNhomPos`, `AnhPos` ở MonO.jsx, AnhMon đi qua AnhPos); null / sai dạng / 404 → biểu tượng cũ; thứ tự `nhom_thu_tu` thắng, `nhom_ds[].thu_tu` chỉ khi món thiếu.
  Bằng chứng: thu_KHHD43 ca "A1 …" (thuần 6 ca + Chromium 4 ca + 360 / 430), đột biến A1.
- A2 ĐẠT — Tất cả / Nạp tiền / Thẻ thành viên dùng `o_co_dinh`; null → biểu tượng cũ; Topping: không có ô riêng, nhóm `topping` có ảnh nhóm. Ca "A2 …", đột biến A2.
- A3 ĐẠT (phần trong Phạm vi) — TheHoiVien (mọi cỡ) dùng `/hang[].anh` (anh → id → tên), ảnh nền phủ kín object-fit cover, chữ đè lên; lỗi → thẻ màu cũ; 360 / 430 giữ tỉ lệ. Lựa chọn + ảnh ở doi_chieu_demo.md.
  Trang chủ / Tài khoản: Câu hỏi 2.
- A4 ĐẠT — gói nạp (Ví bảng chọn gói, Menu nhóm Nạp) + quà đổi điểm có ảnh khi có; null → như cũ. Ca "A4 …", đột biến A4.
- A5 ĐẠT — `layQuan` (CUA_CONG_KHAI, không token), đọc khi mở App, lưu `kh_quan`; POS thắng /admin, null → /admin; hàng có giá trị POS gắn 🔒 `ht.pos` "POS › Cài đặt quán"; lỗi 500 / 404 → bản lưu / /admin, không vỡ.
  Ca "A5 …" (thuần + Chromium), K5 v42 (/quan 404). Phần danh sách /admin: Câu hỏi 4.
- A6 ĐẠT — `DA_HEN_POS = ['GET /quan']` (commit riêng `682efc4`, lý do ghi trong dòng chú thích); canTuPos 5 mục `co:false, viec_pos:'ANH-APP-1'` (+ `'GET /quan': layQuan` ở KiemKhop); POS giả trả trường / cửa mới (mặc định ảnh null, `tinh.anhV43`, `tinh.v42`).
- A7 ĐẠT — 5 mục khoá POS mới `menu.nhom.anh`, `the.thv.anh`, `vt.goi.anh`, `dq.anh`, `ht.pos` (nhóm màn có sẵn trong manNhom → tới được ở /admin: Đi tới màn → Chữ của màn này / Tìm chữ); ảnh mang `data-nd` + `data-nd-khoa="pos"`. kiemDanhMuc 0 lỗi; thu_KHADMIN2 xanh.
- K5 ĐẠT — POS v42 và POS có trường nhưng ảnh null: Menu, Ưu đãi, Ví, Đổi quà, Tài khoản, Hỗ trợ y hệt (ca K5 ×2 chế độ + so ảnh 390 / 360 / 430).

## Báo cáo 7 mục
- **VIỆC:** KH-HD-43 — làm sẵn ảnh nhóm / ô cố định / thẻ hạng / gói nạp / quà + thông tin quán (`GET /quan`) lấy từ POS (hẹn v43 ANH-APP-1, chưa gộp).
- **ĐÃ SỬA:** `src/menuLoc.js` (anhNhomPos, anhTheoMa, thứ tự dự phòng), `src/components/MonO.jsx` (AnhPos, dungAnhPos), `src/pages/Menu.jsx`, `src/theHoiVien.js` (anhHang), `src/components/TheHoiVien.jsx`,
  `src/pages/UuDai.jsx`, `src/pages/ViTien.jsx`, `src/pages/DoiQua.jsx`, `src/api.js` (layQuan), `src/noiDung/lienHe.js` (/quan + kh_quan), `src/pages/HoTro.jsx`, `src/pages/TaiKhoan.jsx`, `src/App.jsx`,
  `src/noiDung/nd/{menu,theHang,viTien,doiQua,taiKhoan}.js`, `src/kiemKhop/canTuPos.js`, `src/pages/KiemKhop.jsx`, `src/giaoDien/anh_pos.css` (mới), `kiem_tra_truoc_khi_giao.js` (DA_HEN_POS), `viec/KH-THU-TONG-1/pos_gia.js`.
- **BÀI THỬ:** mới `cong_cu/thu_KHHD43.js` (24 ca cổng / 68 ca Chromium); cũ sửa: thu_KHDOI1, thu_KHQUA1, thu_KHMUA1b, thu_KHIOSWEB2, thu_KHUI3d, thu_KHADMIN2 (Câu hỏi 1).
- **ĐÃ RÀ K4:** mọi chỗ vẽ ảnh POS đi qua `AnhPos` / `dungAnhPos` (grep `<img` mới chỉ ở MonO.jsx + TheHoiVien.jsx); mọi chỗ dùng TheHoiVienChung tự nhận ảnh (Ưu đãi, Menu, Hạng, Thanh toán thẻ, Theo dõi đơn);
  mọi chỗ đọc LIEN_HE (HoTro, TaiKhoan, App, TheoDoiDon) nhận giá trị POS; khuôn cũ giữ (ví Nạp `IcoVe wallet`, `ndDau(h.so)`).
- **CHƯA KIỂM:** POS thật chưa có v43 — tên / dạng trường mới chỉ theo thư POS (Câu hỏi 5); ảnh thật của quán (tỉ lệ, chữ in sẵn) chưa thử; trình duyệt Zalo / Safari thật chưa thử (chỉ Chromium);
  /admin danh sách "Chữ của màn này" ở Hỗ trợ không tự khoá (Câu hỏi 4). Không có agent soát độc lập — chat App KH soát khi gộp.
- **GIT:** nhánh `viec/KH-HD-43`, mỗi bước một commit, đã push; không đụng main, không PR.
- **BÀI HỌC:** xem dưới.

## Bài học
1. **Bản giả `lienHe.js` trong máy dựng chung của bài thử** (`thu_KHMUA1b.dungMay`, `thu_KHIOSWEB2`) chỉ xuất đúng các tên cũ → thêm export mới ở lienHe.js làm ~10 bài Chromium không dựng được App
   (chỉ thấy khi chạy CÓ trình duyệt; cổng GitHub không thấy). Ngăn: **NGUYÊN TẮC** — đề xuất thêm vào KHUON_LOI.md (ngoài Phạm vi, máy không sửa):
   "K4 — Bản giả module trong bài thử thiếu export mới · Đã gây: KH-HD-43 (lienHe.js +napQuan/dungQuan/tuPos → esbuild 'No matching export' ở ~10 bài) · Dấu hiệu: thêm export vào tệp có `onLoad({ filter: /<tệp>\.js$/ })` trong cong_cu/ ·
   Chặn: `grep -rn "filter: /<tệp>" cong_cu/` trước khi thêm export; chạy các bài dùng `dungMay` có Chromium". Hoặc **KHOÁ**: bộ kiểm tĩnh so tên export của mỗi tệp bị giả với bản giả (đề xuất cho việc HOC sau).
2. **elementFromPoint bỏ qua phần tử `pointer-events:none`** → ca "chữ đè lên ảnh" không bắt được ảnh nằm trên chữ (đột biến VS-ANH-DE-LEN-CHU sót lần đầu). BỎ — một lần, đã sửa trong bài.
3. **Phiếu "(máy ghi nếu cần)" ở `## Bài thử cũ sửa` mâu thuẫn với cổng A7** (chỉ commit "PHIEU: <MÃ>" được sửa phiếu) — máy ghi rồi phải trả lại, để lại hai commit đỏ A7. NGUYÊN TẮC (đề xuất cho chat soạn phiếu):
   máy KHÔNG BAO GIỜ sửa phiếu kể cả khi phiếu mời; ghi nội dung đề nghị vào `## Câu hỏi` của trang_thai.md. Mẫu phiếu nên bỏ chữ "(máy ghi nếu cần)".
4. Chạy cả bộ bài Chromium song song 2 luồng trên máy 2 nhân làm 2 bài nhạy thời gian đỏ giả — chạy lại một mình trước khi kết luận. BỎ.

## Cổng (mốc 9901cfa8, HEAD 80b1c4a9, cây sạch)
- `node tu_chay/cong.js tinh . 9901cfa8 HEAD viec/KH-HD-43`: ✗ [A7] ×3 — phiếu đổi ở commit 3073b9d, 6aca226 (máy ghi rồi trả lại) và d5b6211 (commit phiếu của chat, tiêu đề "PHIEU KH-HD-43" thiếu ":") → Câu hỏi 1. (✗ [A19] trước khi ghi dòng dưới.)
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 9901cfa8 HEAD viec/KH-HD-43` (đúng cách GitHub chạy): A13 (`npm test`, `--day-du`) ĐẠT, A16 ĐẠT; còn
  ✗ [A11] bài thử `cong_cu/thu_KHADMIN2.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
  ✗ [A11] bài thử `cong_cu/thu_KHIOSWEB2.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
  ✗ [A11] bài thử `cong_cu/thu_KHMUA1b.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
  ✗ [A11] bài thử `cong_cu/thu_KHUI3d.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
  ✗ CỔNG ĐỎ (CHẠY) — 4 lý do
  → cả 4 hết khi phiếu có `## Bài thử cũ sửa` (Câu hỏi 1, nội dung dán sẵn). (Chạy `chay` CÓ Chromium ở máy làm việc thì A16 lệch số ca — đúng như CLAUDE.md §9, SỐ CA ghi theo KHONG_TRINH_DUYET=1.)
HEAD ĐÃ KIỂM: 80b1c4a9

## Chat App KH khi gộp (07.12.2026, gop-39)
- POS gộp ANH-APP-1 (PR #190, hợp đồng v43) lúc 22:32 → chép v43 vào `viec/KH-HD-43/hop_dong_v43.md` + `thiet_ke/HOP_DONG_API_KH.md` (đúng từng byte), NGUON.md.
- Tên trường khớp phần máy làm sẵn (nhom_ds[] ma/ten/anh/thu_tu, o_co_dinh tat_ca/nap/the, data[].anh, /quan cấp ngoài) — không phải sửa code đọc.
- `DA_HEN_POS = []`; canTuPos 5 dòng ANH-APP-1 co:true (dòng /menu bỏ `moi` vì POS đã trả); thu_KHDOI1 / thu_KHQUA1 / thu_KHHD43 A6–A7 theo trạng thái đã gộp.
- Chỉ đường 🔒 theo thư POS 07.12h §3: menu.nhom.anh → Kho › Thiết lập › Món & công thức (Nạp: Khách & thẻ › Gói nạp tiền; Thẻ: Khách & thẻ › Hạng thành viên);
  the.thv.anh → Quản lý › Khách & thẻ › Hạng thành viên; vt.goi.anh → … › Gói nạp tiền; dq.anh → … › Điểm & quà › Kho quà; ht.pos → "thông tin cửa hàng (POS đang làm ô sửa)".
- Phiếu: ghi `## Bài thử cũ sửa` bằng commit "PHIEU: KH-HD-43" (chat).
- Kiểm: kiem_tra 119/0 · build ✓ · Chromium: KHHD43 68/0, KHQUA1 185/0, KHADMIN2 75/0, KHIOSWEB2 317/0, KHMUA1b 261/0, KHUI3d 177/0, KHTONG1 56/0, KHTHEMON1 32/0, KHND2 151/0, KHDOI1 20/0 · `node tu_chay/cong.js chay` ĐẠT.
- Câu hỏi máy để lại (Trang chủ thẻ hội viên dùng ảnh hạng, /admin "Chữ của màn này" khoá ht.*, menuLuu giữ nhom_ds, độ đọc chữ trên ảnh thẻ) → ghi việc sau, báo chủ quán.
