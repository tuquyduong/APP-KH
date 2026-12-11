# App KH → POS — câu hỏi sau khi vẽ v54 (đợt giảm giá) + v55 (cỡ ly) — KH-DOT-CO
<!-- Chat App KH soạn (máy làm việc), chủ quán chuyển chat POS. Không chặn khai trương: App đã chạy theo cách ghi ở từng câu. -->

1. **`GET /don/:ma` — thêm `mon[].co`** (mã cỡ của dòng, như `dong[].co` của báo giá; `null` với món một cỡ). Hợp đồng v55 chỉ đổi TÊN dòng ("Trà Sen (L)"),
   không có mã cỡ → "Đặt lại" đơn cũ không biết cỡ, đang thêm vào giỏ cỡ Thường. App đã đọc sẵn `mon[].co` khi có (giữ cỡ nếu món còn bán cỡ đó; cỡ không còn → báo
   "không còn bán", không tự đổi cỡ). Không đổi trường cũ.
2. **Giá cỡ SAU đợt cho khách không hạng.** `co[]` chỉ có `gia` (gốc) và `gia_hang[]` (đã gồm đợt). Món có đợt: khách vãng lai / không hạng chọn cỡ Lớn thấy `co[].gia`
   (giá gốc) trên Trang món và dòng giỏ, trong khi báo giá tính giá sau đợt (`giam[]` dòng "dot" vẫn đúng — tổng tiền đúng). Đề nghị một trong hai:
   (a) `co[].gia_dot` (null khi món không đợt) — App gạch `co[].gia`, hiện `gia_dot`; hoặc (b) `co[].uu_dai` cùng dạng `uu_dai` của món ({ gia, pt, hang[] } | null) — App dùng
   như cỡ Thường. App KHÔNG tự nhân % (luật: App không tính tiền).
3. **Xác nhận:** `uu_dai.pt` và `uu_dai.hang[].pt` là % giảm SO VỚI GIÁ GỐC `gia` của món (App gạch `gia`, hiện "−pt%"). Nếu `hang[].pt` tính trên giá hạng thì báo để App đổi giá gạch.
