# KH-HD70 — trạng thái
- Hợp đồng v70 chép từng byte (POS main 446a6a5, gộp 25.12 18:01).
- thu_KHHD70 14/0 tĩnh, 26/0 có Chromium; KHCTDON 146/0, KHHD64 86/0, KHDOTCO 140/0, KHHD1 87/0, KHMUA2 214/0 (Chromium). `KHONG_TRINH_DUYET=1 … --day-du` xanh.
- /admin: `dh.ct.traThuc` sửa được (Chữ của màn này / Tìm chữ); `dh.nguoiNhan` mục khoá POS. Ảnh: dữ liệu mẫu, không phải số thật.
- Thử tay: Tài khoản › Đơn hàng › một đơn giao → "Giao tới" có tên + số che; một đơn quán đã hoàn → "Bạn đã trả thực".

## Soát độc lập lượt 1 — KHÔNG ĐẠT (bài thử, giấy tờ; không lỗi code chặn gộp) → đã sửa
- Phần hiển thị chưa có bài canh → thêm E1–E5 Chromium (đỏ khi đặt Don.jsx của main). Thêm cặp ảnh + ảnh lệch, dòng "Điểm lúc mua" ở bảng đối chiếu, chú thích cũ ở giaHang.js.
- Nhãn ưu đãi mất khi POS gửi `thanh_tien_ca_ly` → nay luôn hiện.
- Còn lại, thuộc POS: đơn chưa huỷ hoàn một phần VÀO TÀI KHOẢN không có dòng riêng → "Bạn đã trả thực" (số POS) thấp hơn các dòng hoàn khách thấy; `da_tra_sau_hoan` chưa trừ tiền đền. Đã ghi thư HENGIO. App không tự cộng trừ (thu_KHCTDON B3) nên hiện nguyên số POS.

## Soát độc lập lượt 2 — ĐẠT
- Sửa nốt: thư HENGIO thêm ý tiền đền; ca E6 (thanh_tien_ca_ly); hai dòng còn thiếu ở bảng đối chiếu.


## 26.12 — ghép main 4d621851 (Face ID, áo dịp lễ)
- Vướng hai tệp giấy tờ: hợp đồng lấy bản v71 của POS (gồm đủ v70); sổ quyết định giữ cả hai đoạn. Không vướng tệp code.
- Chủ quán 09:18 đồng ý đẩy lên main.

HEAD ĐÃ KIỂM: 570385cd210ab1ed5cf78175b36877f0dea4add2
