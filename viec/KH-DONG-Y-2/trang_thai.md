# KH-DONG-Y-2 — trạng thái
- Máy làm việc dựng sẵn 11.12 trên nhánh `viec/KH-DONG-Y-2` (gốc main b5f3f22; soát vòng 1 xong thì rebase lên 8024cfa — xung đột duy nhất ở `tinh` của pos_gia.js, giữ cả `soDiaChi` lẫn `banBatBuoc` / `cauDongY`) theo hợp đồng TẠM DONG-Y-2 (POS chưa gộp). Chờ POS gộp + xác nhận "## Câu hỏi" ở phiếu.
- Chỗ chung: `src/api.js` (`goi`, `CUA_CAN_DONG_Y`) + kho `src/hoiDongY.js`; App.jsx mở `ManDongY` (prop `loiPos`); không sửa màn nào trong 5 màn thao tác.
- Kiểm (máy làm việc):
  - `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 136 đạt · 0 hỏng (dựng thử xanh; K10 xanh; thu_KHADMIN2 30/0; thu_KHDONGY2 35/0).
  - Chromium: thu_KHDONGY2 59/0 · KHIOSWEB2 337/0 · KHNHANH2 72/0 · KHDOI2 99/0 · KHQUA1 185/0 · KHTONG1 56/0 · KHMUA1 130/0 · KHMUA1b 261/0 · KHSUANHO3 22/0 ·
    KHADMIN1 179/0 · KHNAP1 128/0 · KHTHE2 155/0 · KHVI2 100/0.
  - KHIOSWEB5 (đo tràn ngang mọi màn): lần 3 354 đạt · 1 hỏng — ca hỏng duy nhất là `page.goto: Timeout 5000ms` ở tienich-xeco 430px (máy chạy song song nhiều Chromium
    của việc khác, tải 10–15; hai lần trước 21 / 1 hỏng cũng chỉ vì hết giờ chờ / đóng ngữ cảnh). Không ca nào hỏng vì đo tràn. Chat chạy lại khi máy rảnh.
  - Cổng: `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . b5f3f22 HEAD viec/KH-DONG-Y-2` → ✓ CỔNG CHẠY ĐẠT (một CẢNH BÁO A16: trên gốc bài dừng sớm ở 8 ca vì
    chưa có src/hoiDongY.js — đúng như bang_chung_do.txt).
- Thử tay (sau khi POS gộp DONG-Y-2 và bật bản bắt buộc cho một tài khoản thử chưa đồng ý):
  1. Giỏ có món → Thanh toán → bấm đặt: hiện màn "Chính sách riêng tư" có câu POS ở trên cùng → bấm "Đồng ý và tiếp tục" → App tự đặt, mở Theo dõi đơn (Lịch sử đơn chỉ có MỘT đơn).
  2. Lặp lại với tài khoản chưa đồng ý khác → bấm "Để sau": màn đóng, Thanh toán hiện câu POS, vẫn đăng nhập, không có đơn.
  3. Ưu đãi › nhập mã bill → "Nhận điểm" → màn đồng ý → đồng ý → điểm cộng một lần.

## Soát độc lập vòng 1 (chat, 11.12) — KHÔNG ĐẠT → đã sửa
1. LỖI (đường tiền) — ThanhToan.jsx + api.js: `kh_don_gui` ghi TRƯỚC khi gửi; POS trả 403 CHUA_DONG_Y thì `goi` đứng chờ khách → tải lại / tắt App iPhone lúc màn đồng ý
   đang mở thì bản ghi còn, lần mở sau báo "Lần đặt trước chưa rõ kết quả" và chặn đặt, dù POS chắc CHƯA tạo đơn.
   → Sửa: `goi(…, tuy)` gọi `tuy.khiCho()` ngay khi 403 về (trước khi chờ) và `tuy.truocGuiLai()` ngay trước lần gửi lại (false = thôi gửi). Thanh toán: lần gửi ĐẦU của đơn MỚI
   → `khiCho` xoá bản ghi; đồng ý → `truocGuiLai` ghi lại ĐÚNG bản ghi đó (cùng `khoa_gui`), trừ khi cửa sổ khác đã có lần gửi chưa rõ khác. `guiDonAnToan` chỉ đưa `dongY`
   ở lần gửi đầu (403 sau một lần chưa rõ → giữ bản ghi); "Gửi lại đúng đơn này" (`cu`) giữ bản ghi. Lỗi 4xx chỉ xoá bản ghi CỦA chính lần gửi (`conChuaRo`).
   Ca Chromium B8 (403 → màn đồng ý → tải lại → không "chưa rõ", đặt được, POS một đơn) — ĐỎ trên bản nhánh trước khi sửa, XANH sau sửa; B1 (đồng ý → một đơn) giữ.
2. Nghi ngờ — đã sửa: (a) so cùng KHÁCH thay vì chỉ cùng token: `api.datDauKhach` (App đặt `luuMay.docChu`; api.js không nạp luuMay để khỏi vòng nạp) — token đổi do gia hạn /
   đổi mật khẩu mà vẫn cùng `kh_chu` → vẫn gửi lại (ca A10); khách khác → không. (b) 403 về MUỘN của lệnh gửi trước lúc khách vừa đồng ý → gửi lại thẳng, không mở màn lần
   hai: `hoiDongY.baoDaDongY / soLanDongY`, `dungDongY` gọi `baoDaDongY` (ca A11).
3. Câu hỏi POS 5 (trần 10 lượt / 10 phút của `/don` có tính lượt 403 không) — đã thêm vào phiếu.
- Thêm ca: B9 ví + PIN gặp CHUA_DONG_Y (màn đồng ý trên bảng PIN, một đơn trừ ví một lần, 2 lượt cùng khoa_gui + PIN); B10 401 lúc đang hỏi (thoát phiên về
  /dangnhap?tiep=%2Fthanhtoan, không gửi lại, không đơn, không bản ghi "chưa rõ").
- Bài cũ: thu_KHBAO1 C3 đọc nguồn `ghiGuiDo(null);\n      datMoPin(null);` → chú thích đưa lên dòng trên để giữ khuôn (không sửa bài cũ).

## Kết quả sau soát vòng 1 (nhánh đã rebase lên 8024cfa)
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 137 đạt · 0 hỏng (thu_KHDONGY2 43/0, thu_KHSODIACHI 27/0, K10 xanh).
- Cổng `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 8024cfa HEAD viec/KH-DONG-Y-2` → ✓ CỔNG CHẠY ĐẠT (CẢNH BÁO A16: trên gốc bài dừng sớm ở 9 ca — chưa có hoiDongY.js).
- Chromium: thu_KHDONGY2 76/0 · KHMUA1b 261/0 · KHNHANH2 72/0 · KHBAO1 106/0 · KHSODIACHI 87/0 · KHDOI2 99/0 · KHQUA1 185/0 · KHMUA1 130/0 · KHIOSWEB2 337/0 ·
  KHTONG1 56/0 (lần đầu 52/1: L2 đăng ký hết giờ chờ 15 s lúc máy tải cao — chạy lại xanh; trước rebase KHMUA1b cũng có một lần 260/1 hết giờ chờ, chạy lại xanh).

## Soát độc lập vòng 2 (chat, 11.12) — KHÔNG ĐẠT (1 lỗi đường tiền do cách sửa vòng 1) → đã sửa
1. LỖI — ThanhToan.jsx `truocGuiLai` chỉ thôi gửi khi bản ghi khoá khác CHƯA có ma_don: cửa sổ 1 nhận 403 → `khiCho` xoá bản ghi A → cửa sổ 2 đặt xong đơn B (bản ghi B có
   ma_don) → cửa sổ 1 Đồng ý → ghi đè B bằng A và gửi A → hai đơn cùng giỏ (ví trừ hai lần), mất giu_vi / con_lai của B.
   → Sửa: có bản ghi mang khoá khác (bất kể ma_don) → `truocGuiLai` trả false (đánh dấu `biChan`). Ca Chromium B11 hai cửa sổ: ĐỎ với ThanhToan.jsx của ed696d9
   (cửa sổ 1 vẫn gửi A, bản ghi B bị xoá), XANH sau sửa (POS một đơn, bản ghi B còn nguyên).
2. Khi thôi gửi: KHÔNG hiện lại câu "cần đồng ý" — nhánh lỗi thấy `biChan` thì chỉ đóng PIN + vẽ lại; màn hiện luồng chặn có sẵn (`chanBoiBanGhi`: "Bạn vừa đặt đơn … ở
   cửa sổ khác" `tt.donKhac.*` — đã có ở /admin; hoặc "chưa rõ" nếu lần gửi kia chưa rõ). Không thêm chữ mới.
3. Nhánh MA_PIN: `if (!cu && conChuaRo(docGuiDo(), ghi.khoa_gui)) ghiGuiDo(null)` — thống nhất với nhánh chung (chỉ xoá bản ghi của chính lần gửi).
- Bài: thêm N9 (đọc nguồn — GitHub không trình duyệt) + B11 (Chromium).

## Kết quả sau soát vòng 2 (commit 51d7903, gốc 8024cfa)
- thu_KHDONGY2: `KHONG_TRINH_DUYET=1` 44/0 · Chromium 81/0. KHMUA1b Chromium 261/0.
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 137 đạt · 0 hỏng.
- Cổng `chay . 8024cfa HEAD viec/KH-DONG-Y-2` → ✓ CỔNG CHẠY ĐẠT (CẢNH BÁO A16: trên gốc bài dừng sớm ở 10 ca — chưa có hoiDongY.js).

## Soát độc lập vòng 3 (11.12): ĐẠT
Không lỗi. Lỗi vòng 2 (hai cửa sổ → hai đơn) sửa thật (ThanhToan.jsx truocGuiLai, ca B11); không chặn oan (bản ghi khoá khác lúc gửi lại chỉ có thể do cửa sổ khác ghi trong lúc chờ). Đường tiền: không đơn trùng, không lặp, không mất dấu đơn, không gửi lại cho khách khác, nhánh PIN thống nhất.
Nghi ngờ rất hiếm (không chặn gộp): khe vài trăm ms khi cửa sổ khác đăng xuất / đăng nhập lại / đặt xong trong lúc 403 đang về; đua daTra giữa hai tab làm màn im lặng (không mất tiền).
Thu_KHDONGY2: Node 44/0 · Chromium 81/0.
CHỜ GỘP: POS chốt hợp đồng DONG-Y-2 + trả lời 5 câu (thư TRA_LOI_APPKH_GUI_POS_11122026c).

## Đối chiếu hợp đồng v50 chính thức (POS main 96d543b; App main chép v52 e4e3c47) — nhánh rebase lên 3b45ee7
- Khớp sẵn: 5 cửa có token → màn đồng ý → `POST /toi/dong-y` → làm lại đúng thao tác (cùng `khoa_gui` / `ma_bam`); "Để sau" dừng, không thoát phiên; CHUA_DONG_Y trả trước mọi
  kiểm, không tính trần lượt (App gửi lại MỘT lần — 2 lượt / lần bấm, không ảnh hưởng trần). POS giả trả TRƯỚC khoa_gui như v50.
- Sửa theo v50:
  1. "Luật 4xx" v50: CHUA_DONG_Y trả TRƯỚC khi xét `khoa_gui` → "Gửi lại đúng đơn này" (đơn cũ CÓ THỂ đã có) mà khách "Để sau" thì GIỮ bản ghi "chưa rõ" (trước đây nhánh lỗi chung
     xoá) — nhánh riêng như `CHUA_MO`. Đơn mới (khoá mới, lần gửi đầu) vẫn xoá lúc chờ. Ca B13: ĐỎ với ThanhToan.jsx trước sửa (bản ghi bị xoá), XANH sau sửa; đồng ý → một đơn.
  2. Cửa thứ 6 `POST /dang-nhap/xac-minh` (đăng ký khách mới, sau CAN_TEN): không qua màn đồng ý chung (chưa token). Ô đồng ý ở form bắt buộc tích mới bấm Hoàn tất và App đã
     gửi `dong_y_chinh_sach` = PHIEN_BAN_CHINH_SACH → chỉ gặp 403 khi số bắt buộc > bản App; gửi lại cùng số vô ích → KHÔNG tự gửi lại, form hiện câu POS, ở nguyên bước
     "Thông tin của bạn" (mã chưa dùng — bấm lại với CÙNG mã khi số khớp là qua). Ca B12 + A13 — bài GIỮ HÀNH VI (đúng sẵn, không phải đỏ → xanh; sửa ghi chú ở KH-DONG-Y-2b).
  3. Lời POS chuẩn v50 "Để tiếp tục, bạn cần đọc và đồng ý Chính sách của quán" — POS giả + bài dùng câu này. Khoá `data-nd` của câu trên màn đồng ý theo đúng thứ tự
     `loiTheoCode` (ô Báo lỗi từ quầy `loiQuay.CHUA_DONG_Y` gõ đè → mục đó; lời POS → 🔒 `dy.pos`; không lời → `loi.CHUA_DONG_Y` / `_DK`) qua hàm mới `dinhDang.khoaLoiTheoCode`
     (`loiTheoCode` dùng chung hàm đó; chỉ dinhDang.js nhắc loiQuay — thu_KHCHUMA1 A5).
  4. `src/kiemKhop/canTuPos.js`: dòng `dong_y_bat_buoc` (POST /don, co: true, DONG-Y-2). POS giả: giữ `tinh.banBatBuoc`; `xac-minh` khách mới < N → 403.
  5. Phiếu: bỏ câu hỏi POS 1, 2, 3, 5 (v50 đã trả lời); phần hợp đồng viết lại theo v50.
- Rebase lên 3b45ee7 (KH-THONG-BAO): xung đột ở `donPhien` (App.jsx — giữ `quenHopTin()` + thêm `traLoiDongY(false)`) và `tinh` của pos_gia.js (giữ `hopTin` + `banBatBuoc`, `cauDongY`).
- Kết quả (nhánh trên 3b45ee7):
  - thu_KHDONGY2: `KHONG_TRINH_DUYET=1` 49/0 · Chromium 93/0. KHMUA1b 261/0 · KHUI3b 176/0 · KHCHUMA1 35/0 · KHSUATONG3 31/0.
  - KHTONG1: 54/2 (L3 bấm đôi / tiền QR về) và trước đó 52/1 (L2 đăng ký hết giờ 15 s) — bài này chập chờn cả trên main 3b45ee7 (máy chat chạy lại: lần 1 56/0, lần 2 43/3 cùng
    kiểu hết giờ); chạy lại trên nhánh hai lần đều 56/0 (in thêm số lượt POST /don: đúng một lượt khi bấm đôi).
  - `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 139 đạt · 0 hỏng. Cổng: dòng dưới.
  - Cổng `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 3b45ee7 HEAD viec/KH-DONG-Y-2` → ✓ CỔNG CHẠY ĐẠT (CẢNH BÁO A16: trên gốc bài dừng sớm ở 15 ca — chưa có hoiDongY.js).
