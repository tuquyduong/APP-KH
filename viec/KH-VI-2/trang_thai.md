# KH-VI-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/KH-VI-2; cây sạch; HEAD aafdd49 = FETCH_HEAD aafdd49 (đã đủ commit origin, không kéo).
- git log --oneline -3:
  - aafdd49 PHIEU: KH-VI-2
  - d6b7c18 TIEN-DO: mo KH-DOI-2, KH-VI-2 (Opus), KH-TN-1, KH-NGHI-1, KH-HOSO-1 (Sonnet) - lo 1 theo trang duyet mot lan 03.12; so v85; quyet dinh 03-04.12 (chat tu gop, hop dong v32, cai App, ngay sinh)
  - 444650d HOP-DONG: chep hop dong POS v32 (v27-v32) + cau noi iOS khoa Always (ITMS-90683); bai thu_KHMUA3 D1 nhan ban moi nhat
- SHA lúc mở phiên: HEAD aafdd49 · FETCH_HEAD aafdd49.

## Cách hiểu phiếu (để chat soát duyệt — không chặn việc)
- A3 "không hiện lại sau tải lại / đăng nhập lại cùng khách" ↔ phiếu mục 5 + K2 ("cùng luật xoá khi Đăng xuất", đột biến "không xoá cờ khi Đăng xuất"):
  hiểu "đăng nhập lại" = sau HẾT PHIÊN (401) → cờ `kh_qua_bao` GIỮ (luuMay.doiKhach cùng khách không xoá). Bấm "Đăng xuất" → xoá cờ (§8) → cùng khách đăng nhập
  lại mà quà còn hạn thì được báo thêm MỘT lần. Ca: thu_KHVI2 A3 (P1: cùng khách giữ / khác khách xoá / Đăng xuất xoá).
- Cờ ghi NGAY khi bảng hiện (không chờ bấm đóng) → tải lại giữa chừng cũng không hiện lại. Kho bị chặn (cửa sổ riêng tư): không ghi được → bảng có thể hiện lại
  mỗi lần mở (không vỡ, không báo "đã lưu" — §8).
- Bảng báo: "dùng được trong {con}" — cùng chữ "còn N ngày M giờ" của Ví (làm tròn xuống), không dùng "N ngày" làm tròn lên (soát vòng 1: hứa nhiều hơn khi báo muộn).
- Dòng nhắc ở Thanh toán theo công tắc `hien.vi.quaChao` (cùng công tắc dòng quà ở Ví).
- "Gift card / gói trả trước": App chưa có loại dòng này trong giỏ → nhắc chỉ xét thẻ / nạp (`canNhacQua`); có loại mới thì thêm vào `canNhacQua` (src/quaChaoMung.js).

## Chỗ sẽ gắn cho KH-VI-2b (phiếu mục 6 — CHỜ POS có trường "phần trả bằng quà", không đoán tên)
- Báo giá giỏ / Thanh toán: `src/pages/GioHang.jsx` hàm `BangTien` — sau dòng giảm (`bg.giam.map …`, `.summary-row discount`), trước dòng tổng; đọc trường mới ở
  `src/datDon.js` `docBaoGia` (cạnh `giam`, `phiGiao`).
- Theo dõi đơn: `src/pages/TheoDoiDon.jsx` cạnh dòng giữ ví `td.vi.giu` (`tra.giu_vi`, `tra.con_lai`); Chi tiết đơn đọc hoá đơn POS (`hoa_don[]`) như cũ.

## Câu hỏi
1. (bảng PIN bắt buộc — tệp NGOÀI Phạm vi `src/components/PinBatBuoc.jsx:43`, soát vòng 1 bắt) Từ v32 `so_du_vi` GỒM quà. Điều kiện mở bảng PIN bắt buộc
   (không đóng được, Back bị giữ) ở Ví và Thanh toán dùng ví là `co_pin === false && so_du_vi > 0` → nay ĐÚNG với MỌI khách mới có quà (chưa từng nạp, chưa có PIN).
   Ý chủ quán "3a" (KH-MK-1) là PIN bắt buộc SAU LẦN NẠP ĐẦU. Hệ quả: khách mới bấm "Xem ví" trên bảng quà → vào Ví → bị bắt đặt PIN ngay. Chủ quán chọn:
   (a) giữ như vậy (có tiền trong ví thì đặt PIN cũng hợp lý); (b) chỉ bắt PIN khi có tiền NẠP — cần POS trả trường tách (hợp đồng v32 KHÔNG có `so_du_nap`)
   hoặc App so `so_du_vi > qua_chao_mung.so_tien` (gần đúng, không tính phần đang giữ); (c) khác. Máy KHÔNG tự sửa (ngoài Phạm vi, đổi nghĩa quyết định).
   → ĐÃ TRẢ LỜI (chủ quán 05.12 08:27 "đồng ý" — phiếu Bản 2, commit b49a67e): chỉ có quà thì KHÔNG bắt PIN; làm ở mục "Bản 2" dưới.

## Phát hiện (ngoài Phạm vi, không sửa)
- `src/kiemKhop/canTuPos.js` dòng `qua_chao_mung`: POS mặc định TẮT quà → `qua_chao_mung` = null → trang /kiemkhop có thể hiện ⏳ "POS chưa trả" dù POS đã làm VI-QUA-1
  (cách trang hiểu null là việc của kiemKhop.js, chưa đọc kỹ).
- Lịch sử ví: dòng quà hiện "Quà chào mừng · 09:00 · 30/11/2026 · Quà chào mừng" vì `ghi_chu` POS trùng tên dòng (như các loại cũ hiện ghi_chu ở dòng phụ). Thẩm mỹ.
- Ví khi có quà có hai dòng nhắc liền nhau (`vt.qua.nhac` + `vt.luat`) — chủ quán có thể tắt / sửa ở /admin.

- (soát vòng 2) Bảng báo ghi "Bạn được tặng Quà chào mừng {so}" với `so` = số quà CÒN LẠI (hợp đồng v32 không có số gốc). Báo lần đầu đúng lúc đăng ký thì
  bằng số gốc; báo lại sau Đăng xuất / trên máy khác mà đã tiêu một phần thì số nhỏ hơn số đã tặng. Chữ giữ đúng phiếu; chủ quán sửa được ở /admin (`vt.qua.bang.t`).
- (soát vòng 2) Khách mới có quà, chưa PIN, vào thẳng /uudai/vi lần đầu: bảng quà (App) và bảng PIN bắt buộc (Ví) có thể mở chồng — gắn với Câu hỏi 1.
- `het_han` chỉ nhận dạng `YYYY-MM-DDTHH:mm:ss` (đúng hợp đồng v32); POS trả dạng có dấu cách thì dòng quà ẩn (không số bịa).

## Nghiệm thu §11 (CLAUDE.md)
- Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin. Khoá đã thêm (src/noiDung/nd/viTien.js): `vt.qua.dong`, `vt.qua.ngay`, `vt.qua.gio`, `vt.qua.duoi`, `vt.qua.nhac`,
  `hien.vi.quaChao`, `vt.loai.qua_chao_mung`, `vt.loai.qua_het_han` (nhóm "Ví của tôi"); `tt.qua.nhac` (nhóm "Thanh toán"); `vt.qua.bang.t`, `vt.qua.bang.p`,
  `vt.qua.bang.xem`, `vt.qua.bang.sau`, `hien.vi.quaBao` (nhóm mới "Bảng Quà chào mừng"). Số tiền = khoá 🔒 `vt.pos` sẵn có. Bằng chứng: thu_KHVI2 A5 + ca Chromium
  "mọi data-nd có trong danh mục".
- Mục mới tới được ở /admin: Đi tới màn → Chữ của màn này / Tìm chữ — nhóm "Bảng Quà chào mừng" gắn ở `trangchu`, `uudai`, `vi` (src/noiDung/manNhom.js);
  "Ví của tôi" có ở `vi`, `uudai`, `menu`; "Thanh toán" có ở `thanhtoan`, `thanhtoanthe`, `napvi`. Tìm chữ tìm toàn danh mục. Bằng chứng: thu_KHVI2 A5, thu_KHADMIN2 (npm test).

## Thử tay (K4 — sau khi quán BẬT quà chào mừng ở POS › Cài đặt)
1. Đăng ký một số điện thoại MỚI trên App → thấy bảng "Bạn được tặng Quà chào mừng …" → bấm "Xem ví" → ô số dư có dòng "Trong đó Quà chào mừng … — còn …".
2. Mua một đơn đồ uống trả bằng số dư ví → mở lại Ví: số dư và số tiền quà ở dòng "Trong đó…" tự giảm (POS trừ quà trước), lịch sử có dòng "Trả đơn".

## Soát độc lập (/ra-soat)
- Vòng 1: KHÔNG ĐẠT — trang_thai thiếu (K3, K4, chỗ gắn KH-VI-2b, cách hiểu A3, Phát hiện PIN); bảng PIN bắt buộc bị kích bởi quà (→ Câu hỏi 1); khi
  KHONG_TRINH_DUYET=1 bảng báo / nhắc Thanh toán chỉ dò chữ (→ tách hàm thuần `quaCanBao`, `canNhacQua`, `chuCon`, đột biến chuyển sang nhóm không trình duyệt);
  `ngayTron` làm tròn lên hứa nhiều hơn (→ bỏ, bảng dùng cùng chữ "còn …"); Thanh toán chưa theo công tắc (→ `hien.vi.quaChao`); bảng hiện trong Chế độ sửa
  (→ bỏ qua khi `dangCheDoSua()`); thiếu ca Thanh toán thẻ (→ thêm ca Chromium).
- Vòng 2: KHÔNG ĐẠT (code không lỗi hành vi) — chứng từ đỏ gốc in bản ĐẦU, thiếu kết quả K2, thiếu dòng nghiệm thu §11, chú thích bài thử còn "ngayTron"
  (→ đã sửa hết, commit 12afa5d). Phát hiện vòng 2 (số "được tặng" là số còn lại; hai bảng chồng) ghi ở Phát hiện.
- Sau vòng 2 chỉ sửa chứng từ, không đổi code → không mở vòng 3 (2/3 vòng).

## Kiểm (K3)
- `npm test` (trước khi sửa thu_KHLUU1): chỉ thu_KHLUU1 B5 đỏ (đếm cứng setItem) → sửa bài, xanh. `node kiem_tra_truoc_khi_giao.js --day-du` ở 12afa5d:
  85 đạt · 0 hỏng, vite build thành công, K2d bản dựng chỉ gọi /api/kh và /api/nd.
- `node tu_chay/cong.js tinh . aafdd49^ HEAD viec/KH-VI-2`: chỉ ✗ [A19] (chưa có dòng HEAD ĐÃ KIỂM — bình thường lúc đó).
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . aafdd49^ HEAD viec/KH-VI-2` (đúng như GitHub) ở 12afa5d: ✓ CỔNG CHẠY ĐẠT
  (· CẢNH BÁO A16: thu_KHVI2 trên gốc in 33 ca ≠ 48 — bài dừng sớm trên gốc vì nd() ném khi khoá chưa có, đã ghi ở bang_chung_do.txt).
- Chạy cổng KHÔNG đặt KHONG_TRINH_DUYET (máy có Playwright): ✗ [A16] ×3 (đếm cả ca Chromium: 34 / 128 / 89 — đúng cảnh báo CLAUDE.md §9) và ✗ [A13]
  `--day-du` đỏ — dòng ✗ của A13 bị `| tail` cắt mất, chưa biết bài nào; `--day-du` chạy riêng cùng HEAD thì xanh 85 · 0 → nghi một ca trình duyệt chập chờn khi cổng
  chạy gốc + head cùng lúc. Ghi ở CHƯA KIỂM.
- Ảnh 390 × 844 (+ 360, 430): so_anh/vi_co_qua, vi_het_qua, bang_qua, tt_nap_qua; đối chiếu demo ở doi_chieu_demo.md (demo không có khối quà).

## Báo cáo 7 mục
1. VIỆC: KH-VI-2 — Quà chào mừng trong Ví (hợp đồng v32): dòng "Trong đó Quà chào mừng X — còn N ngày M giờ", 2 loại dòng lịch sử, dòng nhắc "không dùng cho…",
   bảng báo lần đầu (cờ `kh_qua_bao`), nhắc ở Thanh toán thẻ / nạp. App chỉ hiện số POS.
2. ĐÃ SỬA: src/quaChaoMung.js (mới — docQua, conLai, quaBayGio, chuCon, quaCanBao, canNhacQua) · src/luuMay.js (KHOA_QUA_BAO trong KHOA_DU_LIEU, docQuaBao /
   ghiQuaBao) · src/viTien.js (NHAN 2 loại mới) · src/pages/ViTien.jsx (dòng quà + nhắc, số dư nguyên) · src/components/BangQuaChao.jsx (mới) · src/App.jsx (gắn bảng) ·
   src/pages/ThanhToan.jsx (một dòng nhắc, không đổi cách trả) · src/noiDung/nd/viTien.js (14 khoá) · src/noiDung/manNhom.js · src/kiemKhop/canTuPos.js.
   ~115 dòng code (ngân sách 250).
3. BÀI THỬ: thu_KHVI2 (mới) đỏ gốc 2 · 31 → xanh 48 (không trình duyệt) / 89 (Chromium); thu_KHNAP1 (sửa) đỏ gốc 41 · 1 → 42 / 128; thu_KHLUU1 (sửa) đỏ gốc
   21 · 1 → 22 / 34. Đột biến tay 14 (5 của phiếu K2 + 9 thêm; "bảng hiện mỗi lần mở" có cả hai dạng) đều bị bắt, đối chứng xanh (bang_chung_do.txt).
   npm test / --day-du / cổng chay xanh (như GitHub).
4. ĐÃ RÀ K4: mọi chỗ đọc `so_du_vi` (UuDai, TaiKhoan, TheoDoiDon, ThanhToan, tomTatLuu, PinBatBuoc) — hiện nguyên số POS, đúng v32; PinBatBuoc đổi nghĩa → Câu hỏi 1.
   `nhanLoaiVi` / `dongVi` chỉ ở Ví + TheoDoiDon (`dongNapCuaDon` chỉ đọc loại `nap`). Bài cũ khẳng định hành vi cũ: thu_KHNAP1 (qua_chao_mung "loại lạ"),
   thu_KHLUU1 (số setItem) — đã sửa, đỏ gốc.
5. CHƯA KIỂM: chưa thử trên điện thoại thật / trình duyệt Zalo; POS thật đang TẮT quà nên chưa thấy dữ liệu thật (thử tay K4 khi quán bật); dòng ✗ A13 khi chạy cổng
   có Playwright chưa rõ bài nào (chạy riêng xanh); hành vi bảng PIN với khách mới có quà chờ chủ quán (Câu hỏi 1); trang /kiemkhop với `qua_chao_mung` = null chưa
   đọc kỹ; không so pixel với demo vì demo không có khối quà.
6. GIT: nhánh viec/KH-VI-2, mốc aafdd49 (PHIEU), HEAD đã kiểm 12afa5d, đã push origin. Không merge, không PR.
7. BÀI HỌC: xem mục dưới.

## Bài học
- NGUYÊN TẮC (đề xuất KHUON_LOI.md — ngoài Phạm vi, máy không sửa): "Hợp đồng đổi NGHĨA một trường đã có" — Đã gây: KH-VI-2, v32 `so_du_vi` gồm quà → điều kiện
  `co_pin === false && so_du_vi > 0` của PinBatBuoc đổi nghĩa (soát vòng 1 bắt). Dấu hiệu: ghi chú hợp đồng có câu "X nay gồm / đã gồm …". Chặn: grep mọi điều kiện
  dùng trường đó, mỗi chỗ một ca thử hoặc một `## Câu hỏi` — không để ở "Phát hiện" trong kế hoạch.
- KHOÁ (đề xuất `tu_chay/cong.js` — ngoài Phạm vi, khung đóng băng): `chay` tự đặt `KHONG_TRINH_DUYET=1` khi chạy bài thử để A16 đếm đúng số GitHub; ca đỏ: chạy
  cổng ở máy có Playwright với bằng chứng ghi số không trình duyệt → hiện ✗ A16 dù GitHub sẽ xanh (gặp ở việc này).
- NGUYÊN TẮC (đề xuất): bài thử tua đồng hồ (`clock.fastForward`) thì POS giả cũng phải trôi `bay_gio` — App hỏi lại /gio-hoat-dong mỗi phút, POS giả trả giờ cũ làm ca
  chập chờn (ca "qua mốc het_han" đỏ 1/3 lần khi máy bận; sửa ở c4d8c05).
- NGUYÊN TẮC (đề xuất): chứng từ theo BẢN CUỐI — sửa bài thử sau soát thì chạy lại trên gốc và dán lại đầu ra; kết quả đột biến ghi vào bang_chung_do (soát vòng 2).
- BỎ: lệnh bị người gác chặn (B-PHANTICH heredoc sau cd, B-BIMAT-CHU bài thử / ghi chú có chữ khoá → commit trước / dùng Edit, B-CHUONGTRINH for / until, GIT-ADD thư mục,
  B-CD-VITRI, GIT-LENH worktree) — đều đúng luật sẵn có, làm lại theo hướng dẫn được ngay.
- BỎ: thu_KHLUU1 B5 đếm cứng số setItem — ràng buộc cố ý (canh số điện thoại thô), đổi đúng cách khi thêm khoá.

HEAD ĐÃ KIỂM: 12afa5d
