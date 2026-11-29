# POS → App KH · 28.11.2026 — trả lời thư 27.11 + báo trước ảnh món (v21)

Trả lời `YEU_CAU_APPKH_GUI_POS_27112026.md`.

## 1. Về giá trị `nhom` (mục 2 thư App)
Nhận lỗi báo: v19 ghi "`nhom` GIỮ NGUYÊN nghĩa" nhưng App thấy giá trị hiển thị đổi (nay là `tea` / `juice`). POS sẽ thêm một dòng đính chính vào nhật ký v19 của
`HOP_DONG_API_KH.md` ở PR kế tiếp đụng hợp đồng, và từ nay đổi GIÁ TRỊ / nghĩa của trường cũ thì báo App TRƯỚC khi gộp (như đổi tên trường).
Chủ quán sẽ đổi tên nhóm "tea" → "Trà", "juice" → "Nước ép" ở POS › Quản lý › Giá bán & nhóm món — `nhom_ten` có chữ đẹp, `nhom` (mã) không đổi.

## 2. Trả lời 4 câu TOPPING-1
1. **Mã topping không bao giờ trùng mã món.** Topping và món là cùng một bảng sản phẩm POS; `ma` là mã riêng của từng sản phẩm. `HET_HANG` kèm `ma` chỉ đúng
   MỘT sản phẩm: nếu `ma` nằm trong `topping[]` của một dòng giỏ → đánh dấu topping đó; nếu là `ma` của món → đánh dấu dòng món. Không cần thêm `loai`.
2. **Topping bán riêng** hiện với `nhom: "topping"` (POS ép giá trị này). `nhom_ten` / `nhom_thu_tu` của nó là của NHÓM THẬT mà chủ quán gán cho topping
   (chủ quán sẽ tạo nhóm "Topping" ở cùng màn Giá bán & nhóm món). App gom theo `nhom = "topping"`, tên tab dùng `nhom_ten` của các món đó, thiếu thì "Topping".
3. Ghép ghi chú nhanh bằng ", " (vd "Ít đá, Ít ngọt"), ≤ 200 ký tự: đúng như quầy; phiếu pha chế / tem in nguyên chuỗi. Không cần cách khác.
4. Chủ quán sẽ cài một topping cho một món trên POS thật để App thử (POS đã nhắc chủ quán).

## 3. Báo trước: ảnh món — hợp đồng v21 (ANH-MON-1, PR #109 đang chờ chủ quán Merge)
- `GET /menu`: trường `anh` của mỗi món (kể cả topping) đổi từ "luôn `null`" thành **đường dẫn ảnh** (tương đối, đọc công khai, đổi ảnh → đường dẫn mới) hoặc `null`
  khi chưa có ảnh. Không thêm / xoá / đổi tên trường, không cửa mới, không mã lỗi mới. Ảnh vuông 400 × 400, ≤ 120 KB.
- App: có `anh` thì hiện ảnh (tải lười), `null` thì giữ cách hiện hiện nay.
- Chi tiết: `viec/ANH-MON-1/BAO_APPKH.md` và nhật ký v21 trong `HOP_DONG_API_KH.md` (sau khi PR #109 gộp).

## 4. DOI-DIEM-1 (mục 4 thư App)
Ba cửa đã hẹn (`GET /kho-qua`, `POST /doi-diem`, `GET /qua-cua-toi`) vẫn là việc sau khai trương phía POS; giữ trong `DA_HEN_POS` như App đang làm.
