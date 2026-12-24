# KH-CT-DON-2 — trạng thái
- 24.12: màn Chi tiết đơn theo đúng thiết kế (chủ quán 13:20). Chromium chạy thật ở máy: KHCTDON 126/0, KHHD1 87/0, KHGIAO2 96/0, KHNAP1 128/0, KHTOPPING1 158/0, KHDOTCO 140/0,
  KHHOANNGOAI 26/0, KHSOHD1 103/0, KHMUA2 214/0, KHMUA4 58/0, KHHUY1 99/0, KHQUA1 186/0, KHVI2b 108/0, KHND3e 43/0, KHBAO1 106/0, KHLINK1 97/0, KHSUATONG1 53/0, KHSUATONG3 31/0,
  KHMUA1 130/0, KHMUA1b 261/0. npm test 184/0 · --day-du 187/0.
- Theo dõi đơn: không đổi (chủ quán chọn A).
- Soát vòng 1: KHÔNG ĐẠT (thẻ mất "Hạn mới", nhãn hệ số v65 mất, gift mất SL, KHQUA1 luôn đạt, đột biến tu_tk_me / ghép gạch không bị bắt) → đã sửa; Chromium sau sửa:
  KHCTDON 129/0, KHQUA1 186/0, KHNAP1 128/0, KHHD1 87/0, KHGIAO2 96/0, KHTOPPING1 158/0 (bài không đổi), KHDOTCO 140/0, KHTHE1 91/0, KHTHE2 157/0 và các bài chạm đơn khác xanh.
- Soát vòng 2: KHÔNG ĐẠT (topping mất gạch / ghi chú; chốt ghép không có ca; đếm topping bỏ topping không mã) → đã sửa; KHCTDON Chromium 132/0.
- Soát vòng 3: KHÔNG ĐẠT vì một lỗi bố cục (giá gạch topping nằm trên giá) → sửa 1 dòng + ca kiểm vị trí (đột biến đỏ). Đã hết 3 vòng soát → hỏi chủ quán trước khi gộp.
- Chủ quán 19:10 → món theo thiết kế (mon[] + /menu) + chờ trường POS (phiếu đã duyệt, thư YEU_CAU_APPKH_GUI_POS_24122026_PHIEU_CT.md). Chromium: KHCTDON 133/0, KHHD1 87/0, KHNAP1 128/0,
  KHQUA1 186/0, KHGIAO2 96/0, KHDOTCO 140/0, KHTOPPING1 158/0, KHTHE1 91/0, KHTHE2 157/0, KHHOANNGOAI 26/0, KHSOHD1 103/0, KHMUA2 214/0, KHMUA4 58/0, KHHUY1 99/0, KHVI2b 108/0,
  KHND3e 43/0, KHBAO1 106/0, KHLINK1 97/0, KHSUATONG1 53/0, KHSUATONG3 31/0, KHMUA1 130/0, KHMUA1b 261/0. npm test 184/0 · --day-du 187/0.

## Soát độc lập phần thiết kế mới (chủ quán 24.12 19:10) — KHÔNG ĐẠT → đã sửa
Báo cáo người soát (tóm đúng ý, HEAD 93852c71):
1. `hoaDon.js` tenVaCo — đơn cũ hiện tên món / cỡ của menu HIỆN TẠI (khác bill giấy) → SỬA: chỉ tách khi tên POS lúc bán đúng bằng "tên menu (tên ngắn cỡ)" (khuôn coLy.tenCo), khác → tên POS nguyên văn.
2. `Don.jsx` — có `thanh_tien_ca_ly` là mất giá gạch kể cả ly không topping → SỬA: chỉ dùng giá ly khi dòng có topping; thư POS ghi rõ "chỉ gửi ở ly có topping" + `gach_ca_ly`.
3. Bài thử bỏ lọt 4 đột biến (data-nd dòng cỡ, hệ số 1, cỡ ẩn, tiền topping không tờ); hàm thuần chỉ thử trong trình duyệt → SỬA: B6 (hàm thuần, chạy cả GitHub), C1 data-nd, C5 tiền topping; mỗi đột biến nay đỏ (bang_chung_do.txt).
4. doi_chieu_demo.md dòng Món cũ → SỬA.
5. Import `toppingDong` thừa; topping thiếu tên hiện "+ " trống → SỬA (dự phòng `t.ten || t.ma`).
Nghi ngờ đã xử lý: ghép tờ theo vị trí không đối tên → thêm đối tên (C20); thư POS mục 2: `he_so_diem` = null khi quán tắt nhãn (v65).
Nghi ngờ để nguyên (chấp nhận): tên nhấp nháy lúc /menu chưa về (giữ tên POS tới khi có menu); "Cỡ Thường" hiện dưới ly cỡ gốc (đúng dữ liệu, chủ quán chưa yêu cầu bỏ).
Sau sửa: npm test 184/0 · --day-du 187/0 · KHCTDON tĩnh 47/0 · Chromium 144/0.
Chromium sau sửa: KHCTDON 144 · KHHD1 87 · KHNAP1 128 · KHQUA1 186 · KHGIAO2 96 · KHDOTCO 140 · KHTOPPING1 158 · KHSOHD1 103 · KHMUA2 214 · KHHOANNGOAI 26 · KHTHE1 91 · KHADMIN2 75 — 0 hỏng.
