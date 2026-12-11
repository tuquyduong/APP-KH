# KH-DKGD — trạng thái
- Máy làm việc của chat App KH, 11.12 chiều, nhánh `viec/KH-DKGD` từ main b5f3f22. Nguồn chữ: `/home/claude/nguon/DIEU_KIEN_GIAO_DICH_CHUNG_v4_CHOT.md` (chat chính chép từ Project) —
  chép nguyên tệp (`cmp` trùng, sha256 f9d48539…40e3 ghim trong bài thử).
- Công tắc `BAT_DIEU_KIEN = false` (src/chinhSach.js). **Lần gộp cuối T7 12.12 CHỈ đổi 2 hằng**: `BAT_DIEU_KIEN = true` + `PHIEN_BAN_CHINH_SACH = 2` — không sửa bài nào
  (bài đọc giá trị thật; A5 thu_KHDKGD còn bắt hai hằng phải bật cùng nhau). Đã thử thật cả hai trạng thái (mục Vòng soát 1).
## Kiểm (máy làm việc)
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du` (sau commit 76b56c7): 136 đạt · 0 hỏng (thu_KHDKGD 21/0, thu_KHSUATONG3 18/0).
- Chromium (NODE_PATH=$(npm root -g)): thu_KHDKGD 70/0 · KHIOSWEB2 337/0 · KHPHAPLY1 13/0 · KHCHANTRANG2 19/0 · KHADMIN2 75/0 · KHLINK1 97/0 · KHSUATONG3 31/0 · KHUI4 142/0.
## Thử tay (chủ quán, điện thoại — sau khi gộp)
1. Mở `tuquyduong.com/dieu-kien-giao-dich` → mỗi Điều một thẻ trắng có số tròn 1 → 13, giống trang Chính sách riêng tư; cuối trang "Ngày có hiệu lực…".
2. Mở `tuquyduong.com/dieu-kien-giao-dich?dieu=10` → màn đứng ngay thẻ "10 Giao hàng"; bấm nút quay lại → Trang chủ.
3. (Trước khi bật) Tài khoản › Về Tứ Quý Đường & chính sách → nhóm Chính sách vẫn chỉ có "Chính sách riêng tư" (đúng — công tắc đang tắt).
## Cổng
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . b5f3f22 HEAD viec/KH-DKGD` (HEAD 76b56c7): ✓ CỔNG CHẠY ĐẠT (không ca đỏ nào, kể cả A6 / A7 / A10).
- Chưa chạy: soát độc lập `/ra-soat` (để chat App KH làm khi gộp).

## Soát độc lập vòng 1 (chat chính, 11.12) — KHÔNG ĐẠT → đã sửa (commit 0264db1, rebase lên main 8024cfa)
Báo cáo soát (chép):
1. cong_cu/thu_KHIOSWEB5.js:140-160, 175-177 — danh sách MAN chưa có tuyến `dieukien` (duongDan.js:45 đã thêm) → A1 đỏ khi có Chromium. Thêm tuyến, chạy Chromium bài này, cập nhật SỐ CA.
2. src/App.jsx:417 — màn che ManDongY chỉ chừa `chinhsach`; chủ quán muốn ai cũng đọc được Điều kiện → thêm `&& trang !== 'dieukien'` + ca Chromium khách đã đăng nhập mà chưa đồng ý
   mở /dieu-kien-giao-dich đọc được (như C3 của KHIOSWEB2). Câu Q2 — chat chính quyết: CÓ miễn.
3. trang_thai.md — hướng dẫn bật công tắc ghi sai/thiếu: (a) A6 thu_KHDKGD.js:56 kiểm mặc định tắt → đỏ khi bật; (b) B4 :206-207 đếm đúng 1 chỗ `BAT_DIEU_KIEN = false`;
   (c) :118 chỉ tiêm chinh_sach_v1.md — khi PHIEN_BAN_CHINH_SACH=2 trang Chính sách bản dựng thử trống; (d) thu_KHIOSWEB2.js:53-56 ghim PHIEN_BAN_CHINH_SACH===1.
   Tốt nhất: các ca đọc giá trị công tắc thật, gộp cuối chỉ đổi 2 hằng; thử thật bằng cách tạm đổi hằng (không commit).
4. Nhẹ: DieuKien.jsx:12-15 — từ ?dieu=10 sang không có dieu trong App thì không về đầu trang; duongDan.js:45 `dieu` chỉ nhận 1–13.
5. Ghi ## Câu hỏi: dieu_kien_v1.md:33 có chữ "không ghi nợ" (CLAUDE §5 cấm chữ "nợ") — chữ chủ quán đã chốt, máy không sửa, chỉ nêu.
Thêm việc: chủ quán 11.12 15:53 chọn A cho Q1 — một ô đồng ý hai văn bản (sau công tắc), chữ không gãy giữa dòng; màn khách cũ tiêu đề ngắn, hai liên kết.

Đã sửa:
1. thu_KHIOSWEB5 MAN thêm `['dieukien', '/dieu-kien-giao-dich', false]` → Chromium 361 đạt · 0 hỏng (lần chạy đầu 77 hỏng `page.goto` 5 s khi máy tải cao — load ~10–13;
   cùng lúc main 8024cfa chạy 355/0; chạy lại nhánh 361/0, không ca nào khác thời gian).
2. App.jsx chừa `dieukien`; ca B6 thu_KHDKGD (khách đăng nhập `dong_y` = 0: Trang chủ có màn che — đối chứng; /dieu-kien-giao-dich không che, đọc đủ 13 Điều). thu_KHIOSWEB2 A4 nguồn theo.
3. Công tắc đọc thật: thu_KHDKGD A5 (bật ⇔ bản ≥ 2, tệp phiên bản có thật), A6 mặc định theo công tắc, B0 bản dựng THẬT + hai bản ÉP tắt / bật, tiêm đúng tệp `chinh_sach_v<PHIEN_BAN>.md`;
   B3 dùng bản ép tắt, B4 / B7 bản ép bật. thu_KHIOSWEB2: `PB` đọc từ mã (A2, C2, C3, C5, CS-DY); bản dựng của nó ép `BAT_DIEU_KIEN = false` (kiểm chữ bản tắt).
   Thử thật (tạm sửa src/chinhSach.js, đã trả về, `git diff` trống): BẬT + bản 2 → thu_KHDKGD 23/0 · Chromium 103/0; thu_KHIOSWEB2 49/0 · Chromium 337/0; bộ kiểm không trình duyệt 133/0.
   TẮT + bản 1 → cùng số xanh.
4. DieuKien.jsx: vắng `dieu` → vùng cuộn về 0 (ca B2 trong App: pushState ?dieu=10 → Back); duongDan `dieu` chỉ 1…13 (A7: 0, 14, 99, 1a, -1, <script> bỏ).
5. Ghi phieu.md Q3. Thêm Q4 (khối đồng ý cuối trang Chính sách sẽ ghi đồng ý chung số phiên bản).
Cách A: phieu.md "Quyết định trong việc"; ca B7 thu_KHDKGD (bật 360/390/430: câu đúng, hai `<a>`, mỗi dòng trừ dòng cuối ≥ 70% bề ngang, chữ sát ô tích, chạm liên kết mở bảng nổi
   không đánh ô; màn khách cũ tiêu đề một dòng + hai liên kết hai dòng, bảng nổi Điều kiện; tắt 390: y như cũ). Ảnh `so_anh/dang-ky-bat_*`, `dong-y-bat_*`, `dong-y-tat_390`.
Kiểm sau sửa (nhánh rebase lên 8024cfa):
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 137 đạt · 0 hỏng.
- Chromium: thu_KHDKGD 103/0 · KHIOSWEB2 337/0 · KHIOSWEB5 361/0 · KHPHAPLY1 13/0 · KHCHANTRANG2 19/0 · KHADMIN2 75/0 · KHGT1 120/0 · KHMK1 208/0
  (KHMK1 lần đầu 207/1 — D1 "Chào bạn" thay vì "Chào chị Linh", chạy lại 208/0; không đụng tệp của ca này).
- Cổng `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 8024cfa HEAD viec/KH-DKGD` (HEAD 8a39da5): ✓ CỔNG CHẠY ĐẠT. Lần chạy trước đỏ A11 vì phieu.md "## Bài thử cũ sửa" ghi cả thu_KHIOSWEB2 /
  thu_KHSUATONG3 (xin miễn thì bản gốc phải xanh trên code PR — hai bài này đổi theo luật mới nên bản gốc đỏ) → chỉ để thu_KHIOSWEB5 trong mục miễn; hai bài kia là đỏ hợp lệ trên gốc.
- Không có A6 / A7 / A10 đỏ.

## Trả lời Q3 / Q4 (chat chính 11.12)
- Q3: giữ nguyên "không ghi nợ" (không sửa văn bản). Q4: khối "Tôi đồng ý" cuối trang Chính sách theo công tắc — bật: `csrt.dy2.chu` / `csrt.dy2.dk` / `csrt.dy2.nut` (nói cả hai văn bản,
  liên kết đọc Điều kiện tại chỗ), tắt: như cũ. Ca B8 thu_KHDKGD (bật 360 / 390, tắt 390). Ảnh `so_anh/chinh-sach-dong-y-bat_{360,390}.png`.
- Hai trạng thái công tắc (tạm sửa src/chinhSach.js, đã trả, `git diff` trống): BẬT + bản 2 → thu_KHDKGD 23/0 · Chromium 113/0; thu_KHIOSWEB2 49/0 · Chromium 337/0.
  TẮT + bản 1 → thu_KHDKGD 23/0 · Chromium 113/0; thu_KHIOSWEB2 49/0 · Chromium 337/0.
- Cổng `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 8024cfa HEAD viec/KH-DKGD` (HEAD 66761fc): ✓ CỔNG CHẠY ĐẠT. `--day-du` 137 đạt · 0 hỏng.

## Soát vòng 2 (chat chính, 11.12) — KHÔNG ĐẠT → đã sửa
Báo cáo soát (chép): mã cho khách đúng, nhưng "gộp cuối chỉ đổi 2 hằng" chưa đúng.
1. viec/KH-THU-TONG-1/pos_gia.js:250 (+ chú thích :266) — khách mẫu trả `dong_y_phien_ban` mặc định 1 → khi PHIEN_BAN_CHINH_SACH=2 màn che phủ mọi trang, Chromium các bài đăng nhập
   bằng capToken đỏ hàng loạt. Sửa: mặc định = PHIEN_BAN_CHINH_SACH đọc từ src/chinhSach.js.
2. cong_cu/thu_KHUI3b.js:491 ca G1 ghim `"dong_y_chinh_sach":1` → so với PHIEN_BAN_CHINH_SACH đọc từ mã (bài cũ sửa — đúng luật cổng).
3. Chứng minh thật: tạm bật 2 hằng, chạy Chromium các bài đăng nhập khách, ghi kết quả, trả hằng về.
4. doi_chieu_demo.md: bỏ ghi Q1 còn mở; thêm bảng cho 3 màn cách A.
5. Khi bật: loi.CHUA_DONG_Y chỉ nói Chính sách — thêm khoá bản bật nói cả hai văn bản nếu gọn.
Đã sửa:
1. pos_gia.js: `PHIEN_BAN_CS` đọc bằng regex từ src/chinhSach.js (CommonJS không nạp được tệp ESM đó), mặc định `dong_y_phien_ban` = bản hiện tại.
   Đối chứng (bật, gỡ riêng chỗ vá): thu_KHMENUHL2 38/3, thu_KHSODIACHI 40/8 — màn che phủ; có vá: 47/0, 87/0.
2. thu_KHUI3b G1 so với `PHIEN_BAN_CS` đọc từ mã; ghi vào phieu.md "## Bài thử cũ sửa" (bản gốc xanh trên code PR vì bản hiện tại = 1).
3. Bật (BAT_DIEU_KIEN = true + PHIEN_BAN_CHINH_SACH = 2, tạm — script tự trả về, `git diff src/chinhSach.js` trống), Chromium lần lượt, mỗi bài một lần, không bài nào chập chờn:
   KHCHANTRANG2 19/0 · KHDKGD 114/0 · KHDON3 12/0 · KHHD43 68/0 · KHHD45 17/0 · KHMENUHL 44/0 · KHMENUHL2 47/0 · KHPHAPLY1 13/0 · KHSODIACHI 87/0 · KHSUATONG1 51/0 ·
   KHSUATONG4 26/0 · KHTHEANH1 40/0 · KHTHEANH2 26/0 · KHTONG1 56/0 · KHUI3b 176/0 · KHGT1 120/0; trước đó cùng trạng thái: KHIOSWEB2 337/0.
   Danh sách = mọi bài dùng POS giả chung (pos_gia.js — chỉ POS giả này trả `dong_y_phien_ban`; `grep dong_y_phien_ban cong_cu viec` chỉ còn thu_KHIOSWEB2 / thu_KHDKGD tự đặt)
   + bài đăng ký gửi `dong_y_chinh_sach` (KHUI3b, KHIOSWEB2, KHGT1). Các bài capToken / kh_token khác có POS giả riêng KHÔNG trả `dong_y_phien_ban` → `canHoiDongY` = không → không màn che, không phụ thuộc số bản.
   Không có bài KHDONGY trong kho này. Tắt (mã thật): KHDKGD 114/0 · KHUI3b 176/0 · KHIOSWEB2 337/0.
4. doi_chieu_demo.md: dòng Q1 thay bằng quyết định 15:53; thêm 3 bảng (ô đồng ý đăng ký, màn khách cũ, khối cuối trang Chính sách) + ảnh.
5. `loi.CHUA_DONG_Y_DK` (Khung chung, sửa được ở /admin) + `LOI_KHI_BAT_DK` ở src/dinhDang.js; ca A11 thu_KHDKGD; thu_KHIOSWEB2 (lời dự phòng) theo công tắc.
- Sau sửa: `--day-du` 137 đạt · 0 hỏng; cổng `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 8024cfa HEAD viec/KH-DKGD` (HEAD f3d377e): ✓ CỔNG CHẠY ĐẠT (miễn A11: KHIOSWEB5, KHUI3b).

## Soát độc lập vòng 3 (11.12): ĐẠT
Không lỗi. Lỗi vòng 2 sửa thật; mặc định "đã đồng ý" của POS giả không che ca nào (B6 có đối chứng). Văn bản 13 Điều trùng byte bản chốt v4; công tắc tắt không lọt gì; bật đủ chữ cách A; một đường đồng ý duy nhất; §5, K9, K10 đạt. Bật tạm 2 hằng: KHDKGD 24/0, KHUI3b 59/0, Chromium KHSODIACHI 87/0.
Nghi ngờ: chữ "không ghi nợ" (Điều 5.1) — xin chủ quán xác nhận giữ nguyên văn, ghi sổ quyết định trước 19:30 T7.
