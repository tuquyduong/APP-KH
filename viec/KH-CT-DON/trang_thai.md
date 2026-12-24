# KH-CT-DON — trạng thái
- 24.12: làm xong màn gọn + bài thử; Chromium chạy thật ở máy: KHCTDON 92/0, KHHOANNGOAI 26/0, KHHD1 87/0, KHSOHD1 103/0, KHMUA2 214/0, KHMUA4 58/0;
  bài Chromium khác chạm Chi tiết đơn vẫn xanh: KHHUY1 99/0, KHGIAO2 96/0, KHBAO1 106/0, KHNAP1 128/0, KHND3e 43/0, KHQUA1 186/0, KHSUATONG1 53/0, KHTOPPING1 158/0, KHVI2b 108/0,
  KHDOTCO 140/0, KHLINK1 97/0, KHMUA1 130/0, KHMUA1b 261/0, KHSUATONG3 31/0. KHIOSWEB5 A1 đỏ có sẵn trên main (không do việc này — việc KH-THU-NHAPMA).
- Ảnh (dữ liệu mẫu): so_anh/ — 3 màn × 360 / 390 / 430.
- Soát vòng 1 (agent độc lập): KHÔNG ĐẠT — dòng dưới tên màn thiếu data-nd; Theo dõi đơn còn vẽ nguyên tờ; đơn không tờ thiếu "Đã giảm"; khối có thể rỗng / mon[] thiếu ném lỗi;
  thiếu cặp ảnh + ảnh tô lệch; thiếu kết quả cổng; lý do lệch ngoài (a)–(e); bài thử chỉ có danh sách đen. → Đã sửa hết (trừ Theo dõi đơn: chuyển `## Câu hỏi` 1 cho chủ quán);
  nghi ngờ nhóm `chan` / nhãn ưu đãi theo dòng → hỏi POS trong thư.
- Sau sửa: Chromium KHCTDON 121/0, KHHD1 87/0, KHHOANNGOAI 26/0, KHSOHD1 103/0, KHMUA2 214/0, KHMUA4 58/0, KHND3e 43/0, các bài Chromium chạm đơn khác xanh (danh sách trên).
- Cổng `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 3212d141 HEAD viec/KH-CT-DON`: ✓ CỔNG CHẠY ĐẠT (cảnh báo A16: KHCTDON trên gốc dừng sớm ở 2 ca — đúng, hàm chưa có).
- Soát vòng 2: KHÔNG ĐẠT (thứ tự khối màn 3, kiểu giờ hoàn, hộp cảnh báo chưa đối chiếu; nghi ngờ ảnh khác dữ liệu, công tắc /admin không có ca trình duyệt) → đã sửa.
- Soát vòng 3: **ĐẠT** — không lỗi chặn. Nghi ngờ không chặn đã xử lý chữ: thư POS ghi thứ tự khối mới; bảng đối chiếu thêm dòng "Đơn APP0015" (so_hd) và topping không dựng trong ảnh.
- Chromium trên HEAD cuối: KHCTDON 120/0, KHHOANNGOAI 26/0, KHHD1 87/0, KHSOHD1 103/0, KHMUA2 214/0, KHMUA4 58/0, KHHUY1 99/0, KHGIAO2 96/0, KHQUA1 186/0, KHVI2b 108/0,
  KHNAP1 128/0, KHTOPPING1 158/0, KHND3e 43/0, KHBAO1 106/0, KHLINK1 97/0, KHDOTCO 140/0, KHSUATONG1 53/0. npm test 184/0 · --day-du 187/0.
