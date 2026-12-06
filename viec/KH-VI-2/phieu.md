# KH-VI-2 — Quà chào mừng trong Ví: dòng "Trong đó Quà chào mừng X đ · còn N ngày" + lịch sử ví + nhắc "không dùng cho…" + bảng báo quà lần đầu

<!-- Chat App KH soạn 04.12.2026. **Opus**, KHÔNG chờ duyệt kế hoạch (chủ quán duyệt trang "duyệt một lần" 03.12 15:57, phiếu 2; việc có TIỀN nhưng App CHỈ HIỆN — số do POS tính). Gộp T3 08.12.
     Hợp đồng `thiet_ke/HOP_DONG_API_KH.md` v32 "Ghi chú v32" (main 444650d). POS mặc định TẮT quà chào mừng → `qua_chao_mung` = null → App không vẽ gì (không chỗ trống).
     Đọc CLAUDE.md §4, §5, §6 (giờ VN), §8, §11; `src/pages/ViTien.jsx`, `src/viTien.js`, `src/noiDung/nd/viTien.js`, `src/pages/ThanhToan.jsx`, `src/luuMay.js`, `src/bayGio.js`. -->

## Vì sao
Khách mới thật đăng ký lần đầu được quán tặng tiền vào tài khoản MỘT lần (có hạn). Khách phải THẤY mình có quà, còn bao lâu, dùng được cho gì — và hiểu vì sao thẻ / nạp / gift card / gói không dùng quà được.

## Quyết định chủ quán + hợp đồng v32 (chép; trái → dừng, ghi `## Câu hỏi`)
1. `GET /toi` → `khach.qua_chao_mung: { so_tien, het_han } | null` (null = chưa từng có / hết hạn / dùng hết). `so_du_vi` ĐÃ gồm quà còn hạn — App hiện ô "Số dư ví" = `so_du_vi` NGUYÊN, KHÔNG cộng thêm. KHÔNG có trường `so_du_nap` (đừng tự tách).
2. Dòng dưới số dư: "Trong đó Quà chào mừng {số tiền} — còn N ngày M giờ" khi `qua_chao_mung` khác null. Đếm ngược theo `bay_gio` của `/gio-hoat-dong` (CLAUDE.md §6), KHÔNG theo đồng hồ điện thoại; đúng mốc `het_han` là đã hết → dòng tự ẩn, App KHÔNG tự trừ số dư (POS tính; lần tải sau số dư tự giảm).
3. `GET /vi` → `qua_chao_mung` (cùng giá trị `/toi`) + loại dòng mới `qua_chao_mung` ("Quà chào mừng", +) và `qua_het_han` ("Quà chào mừng hết hạn", −; `thuong` = 0). Loại lạ → hiện nguyên `ghi_chu` (như mọi loại đã có).
4. Phần trả bằng quà KHÔNG tích điểm. Quà chào mừng KHÔNG dùng cho: thẻ hạng, nạp tiền, gift card, gói trả trước (POS chặn: `THE_KHONG_TRA_VI` / `NAP_CHI_TIEN_MAT_QR` / `SO_DU_KHONG_DU`). App chỉ thêm DÒNG NHẮC (chữ sửa được ở /admin) ở: ô Ví khi có quà, và màn thanh toán đơn có thẻ / nạp / (gift card, gói khi có).
5. Lần đầu có quà: bảng báo MỘT lần "Bạn được tặng Quà chào mừng {X} đ, dùng trong {N} ngày" (nút "Xem ví" / "Để sau"). Cờ "đã báo" lưu trên máy: thêm khoá `kh_qua_bao` vào `src/luuMay.js` (cùng luật xoá khi Đăng xuất / khách khác — CLAUDE.md §8). `qua_chao_mung` = null → KHÔNG hiện bảng.
6. **PHẦN CHỜ POS (KHÔNG làm, không đoán tên trường):** dòng "Quà chào mừng −X" TÁCH RIÊNG ở báo giá / thanh toán / Theo dõi đơn — hợp đồng v32 CHƯA có trường báo phần trả bằng quà (chat đã hỏi POS ở thư 04.12). Có tên trường → chat mở việc nhỏ KH-VI-2b. Việc này chỉ chừa chỗ: ghi vào `trang_thai.md` vị trí sẽ gắn.
7. Chữ mới sửa được ở /admin (CLAUDE.md §11) + công tắc `hien.vi.quaChao` (ẩn / hiện dòng quà) + gắn `manNhom.js`.

## Nghiệm thu
- A1 Hàm thuần (`src/viTien.js` hoặc tệp mới `src/quaChaoMung.js`): đọc `qua_chao_mung` (đủ hai trường, số nguyên > 0, `het_han` đúng dạng giờ VN), tính "còn N ngày M giờ" từ `bay_gio` (quy tắc làm tròn ghi trong bài thử), hết hạn → null; trường hỏng → null (không số bịa).
- A2 `ViTien.jsx`: số dư = `so_du_vi`; dòng "Trong đó Quà chào mừng …"; lịch sử đọc loại `qua_chao_mung` / `qua_het_han`; nhắc "không dùng cho thẻ hạng, nạp tiền, gift card, gói trả trước".
- A3 Bảng báo lần đầu (A5 trên): hiện đúng MỘT lần / khách, đóng được, không hiện khi `qua_chao_mung` null, không hiện lại sau tải lại / đăng nhập lại cùng khách; khách KHÁC cùng máy thì được báo.
- A4 `ThanhToan.jsx`: dòng nhắc khi đơn có thẻ / nạp (và khi có quà) — KHÔNG đổi cách tính, KHÔNG đổi chọn cách trả; số tiền chỉ lấy từ POS.
- A5 /admin: mọi chữ mới là mục `src/noiDung/nd/viTien.js` (+ `hien.vi.quaChao`); dòng nghiệm thu: mục mới tới được ở /admin qua Đi tới màn → Chữ của màn này / Tìm chữ.
- A6 Không hiện chữ "nợ"; không hiện số tiền khi POS chưa trả (ẩn dòng).

## Kiểm
- K1 Bài MỚI `cong_cu/thu_KHVI2.js` (cả `KHONG_TRINH_DUYET=1`): POS giả theo v32 — có quà / không quà / sắp hết hạn / quá hạn đúng mốc; `so_du_vi` KHÔNG bị cộng thêm; lịch sử có 2 loại dòng mới + loại lạ; bảng báo một lần (ca nhiều khách một máy). Chromium 390×844. Đỏ trên gốc.
- K2 Đột biến `viec/KH-VI-2/dot_bien_tay.js` ≥ 6, mỗi cái ĐỎ, đối chứng XANH: cộng quà vào số dư lần hai · đếm ngược theo đồng hồ máy · hiện dòng khi `qua_chao_mung` null · không xoá cờ khi Đăng xuất · bảng hiện mỗi lần mở · tự trừ số dư khi hết hạn.
- K3 `npm test`, `--day-du` (so ảnh: chỉ Ví / Thanh toán có đổi), cổng `tinh` + `chay` ĐẠT; ảnh 390×844: Ví có quà, Ví hết quà, bảng báo lần đầu, lịch sử ví, nhắc ở Thanh toán vào `viec/KH-VI-2/so_anh/`; `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>`.
- K4 Ghi 2 thao tác thử tay (sau khi quán bật quà chào mừng ở POS): đăng ký số mới → thấy bảng báo → Ví có dòng quà; mua một đơn → xem dòng tự giảm.

## Phạm vi
- viec/KH-VI-2/**
- src/viTien.js
- src/quaChaoMung.js
- src/pages/ViTien.jsx
- src/pages/ThanhToan.jsx
- src/noiDung/nd/viTien.js
- src/noiDung/nd/index.js
- src/noiDung/manNhom.js
- src/luuMay.js
- src/components/BangQuaChao.jsx
- src/App.jsx
- src/duLieuKhach.js
- src/kiemKhop/canTuPos.js
- src/giaoDien/*.css
- cong_cu/thu_KHVI2.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt
- src/components/PinBatBuoc.jsx

## Ngân sách
~250 dòng + ~250 dòng thử. **Phương án đơn giản nhất đã xét:** thêm một hàm thuần đọc `qua_chao_mung` + một dòng trong `ViTien.jsx` + một bảng nhỏ; không động vào luồng đặt đơn. Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG tự tính tiền quà, không cộng / trừ số dư, không đoán tên trường "trả bằng quà". Không đổi nạp tiền (KH-NAP-1/2). Không sửa `thiet_ke/**`, `CHECKLIST_CODE.md`, `kiem_tra_truoc_khi_giao.js`, `tu_chay/**`, `public/**`, `index.html`; không sửa kho POS.
- Chỉ push `git push -u origin viec/KH-VI-2`. Không đụng `main`, không merge, không tạo PR.

## Bản 2 (chat App KH, 05.12.2026 11:45 — chủ quán duyệt Câu hỏi 1, 05.12 08:27 "đồng ý")
**Quyết định:** tài khoản CHỈ có tiền Quà chào mừng thì KHÔNG bắt đặt mã PIN. PIN để giữ tiền khách tự bỏ ra; khách nạp tiền thật thì mới bắt như cũ.
- `src/components/PinBatBuoc.jsx` (nhánh KHÔNG `sauNap`): điều kiện "số dư > 0" đổi thành "số dư KHÔNG kể quà > 0" = `so_du_vi − (qua_chao_mung?.so_tien ‖ 0) > 0` (hàm thuần trong `src/quaChaoMung.js`, kiểu lạ / thiếu → coi quà = 0 → giữ hành vi cũ). Nhánh `sauNap` (màn "Đã nạp") KHÔNG đổi.
- Không thêm trường POS. Ca thử: chỉ quà → không mở; quà + tiền nạp → mở; không quà (null) → như cũ; `sauNap` → như cũ. Đột biến ≥ 3 (bỏ trừ quà · trừ quà ở nhánh sauNap · quà thiếu → bắt PIN), mỗi cái ĐỎ, đối chứng XANH.
- Sửa bài cũ nếu có ca khoá điều kiện cũ (ghi `## Bài thử cũ sửa` vào `trang_thai.md`, chat duyệt khi soát).
Làm tiếp: `/lam-viec KH-VI-2 tiep`.
