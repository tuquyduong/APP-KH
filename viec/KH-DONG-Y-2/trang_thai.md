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
