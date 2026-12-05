# KH-GIAO-2 — đối chiếu demo (patch39)

Việc chỉ THÊM một loại dòng vào bảng tiền sẵn có — dùng nguyên lớp `.summary-row.discount` của dòng "Giảm phí giao" (không CSS mới, không màu / phông mới → bộ kiểm K9 không đổi).

| Màn | Khối trong demo | Đã làm | Khác gì / lý do |
|---|---|---|---|
| Thanh toán (giao tận nơi) — bảng tiền | `.summary-row` Tiền hàng · dòng giảm (`.discount`, "−x") · Phí giao · Tổng | giữ đủ khối; dòng giảm tiền món đứng TRƯỚC Phí giao; "Mã Ahamove −5.000đ" và "Giảm phí giao −10.000đ" đứng SAU Phí giao (đúng mảng POS) | (a) dữ liệu POS: `giam[]` `ma_ahamove` là BẢN HẸN POS GIAO-MA-1 (chưa vào hợp đồng); không có phần tử → không vẽ dòng. `voucher_ship` nay đứng sau Phí giao (hôm nay đứng trước) — theo mục 3 / A1 của phiếu |
| Giỏ hàng | cùng `BangTien` | như Thanh toán (giỏ nhận tại quầy không có Phí giao / dòng phí) | không khác |
| Theo dõi đơn, Chi tiết đơn (tờ hoá đơn POS `hoa_don[]`) | `.summary-row` Phí giao · dòng giảm (`.discount`) · Tổng | dòng `ma_ahamove` do POS dựng ("Mã Ahamove  -5.000đ") vẽ bằng lớp `.discount` như các dòng giảm; chữ / số NGUYÊN POS, đứng đúng chỗ POS xếp (sau Phí giao). Bản 2: App KHÔNG tự dựng dòng từ `giam[]` | (a) dòng này do POS dựng — đơn không có tờ hoá đơn → như cũ ("Phí giao" = `giao.phi`), không đoán |
| Báo phí (hộp `.gh-phi`) — dòng nhỏ "Mã Ahamove của quán giảm X" | `.gh-phi`: dòng đậm "Phí giao …", dòng nhỏ "… km · giữ giá tới …", nút Đổi địa chỉ | thêm một `<small>` cùng kiểu dòng nhỏ có sẵn (`.gh-phi small`, không CSS mới) khi `giam_ma_ahamove` > 0; số `phi` hiện NGUYÊN của POS (không trừ) | (a) trường POS là bản hẹn GIAO-MA-1 (`co:false`) — không có / 0 / null → không dòng. Demo không có dòng này |
| Thanh toán — báo phí lỗi `AHAMOVE_KHOA_SAI` | khối lỗi giao `.nt-state.gh-loi` (icon cảnh báo, chữ đỏ đậm) + nút chuyển "Nhận tại quầy" (`.gh-ve-quay`, như lỗi QUA_KHOANG_CACH) | dùng nguyên khối + nút sẵn; chữ là câu của App "Giao hàng đang tạm ngưng, quán đang xử lý — bạn có thể chọn Lấy tại quầy" (sửa được ở /admin), KHÔNG hiện chữ kỹ thuật của POS | (a) lỗi mới của POS v28; nút giữ chữ sẵn "Nhận tại quầy" (phiếu bản 3) |

Ảnh so: `so_anh/` — Thanh toán 360 · 390 · 430 có / không mã, Theo dõi đơn và Chi tiết đơn có tờ hoá đơn `ma_ahamove`, lỗi khoá sai `khoa-sai_360/390/430.png`, báo phí có mã `bao-phi-co-giam_390.png` (chụp bằng `LUU_ANH_DIR`, cùng dữ liệu mẫu của bài thử bản 2). Demo không có dòng "Mã Ahamove" nên không có ảnh demo để chồng; so bằng mắt với dòng "Giảm phí giao" cạnh nó (cùng lớp, cùng cỡ chữ / màu).
