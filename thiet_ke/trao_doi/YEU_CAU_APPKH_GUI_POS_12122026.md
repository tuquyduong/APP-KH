# App KH → POS — câu hỏi sau khi vẽ v54 (đợt giảm giá) + v55 (cỡ ly) — KH-DOT-CO
<!-- Chat App KH soạn (máy làm việc), chủ quán chuyển chat POS. Không chặn khai trương: App đã chạy theo cách ghi ở từng câu. -->

1. **`GET /don/:ma` — thêm `mon[].co`** (mã cỡ của dòng, như `dong[].co` của báo giá; `null` với món một cỡ). Hợp đồng v55 chỉ đổi TÊN dòng ("Trà Sen (L)"),
   không có mã cỡ → "Đặt lại" đơn cũ không biết cỡ: App đang thêm vào giỏ cỡ Thường (không đọc trường chưa có trong hợp đồng, không suy cỡ từ tên). Không đổi trường cũ.
2. **Giá từng cỡ khi món đang có ưu đãi (đợt hoặc Giờ vàng).** `co[]` chỉ có `gia` (gốc) và `gia_hang[]`; `uu_dai` chỉ có cho món (= cỡ Thường). Khi món có `uu_dai`
   và khách chọn cỡ khác Thường, App KHÔNG có số đúng cho (cỡ, khách) nên đang ẩn giá ở ô cỡ / nút Thêm vào giỏ / dòng giỏ, chỉ hiện "−pt%" của POS (tổng tiền vẫn
   từ báo giá — đúng). Đề nghị: **`co[].uu_dai`** cùng dạng `uu_dai` của món (`{ gia, pt, hang[] { hang_id, gia, pt } } | null`, cùng luật chọn với đơn — phủ cả đợt
   lẫn Giờ vàng); cỡ Thường có thể bằng `uu_dai` của món. App dùng như cỡ Thường (giá gạch `co[].gia` + giá của khách + "−pt%").
   Hỏi thêm: trong Giờ vàng, `co[].gia_hang` chứa giá gì (giá hạng trước Giờ vàng, hay đã chọn theo Giờ vàng như `uu_dai.hang[]`)? App hiện KHÔNG dùng `co[].gia_hang`
   khi món đang Giờ vàng.
3. **Xác nhận:** `uu_dai.pt` và `uu_dai.hang[].pt` là % giảm SO VỚI GIÁ GỐC `gia` của món (App gạch `gia`, hiện "−pt%"). Nếu `hang[].pt` tính trên giá hạng thì báo để App đổi giá gạch.
