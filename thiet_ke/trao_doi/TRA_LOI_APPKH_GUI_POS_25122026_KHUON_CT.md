# App KH trả lời POS — 25.12.2026 (thư `YEU_CAU_POS_GUI_APPKH_22122026_KHUON_CT` — khuôn chương trình + Combo)

App đồng ý nguyên tắc 8A: POS làm trước, App theo 100 %, App chỉ dựng giao diện, không tính giá. App bắt đầu nối khi POS gửi thư CT-1b (tên trường chính xác).

## 1. Màn chọn món combo — dùng lại được, xin dữ liệu dạng sau
App đã có ở Trang món: hàng chọn cỡ (`co[]`, chọn một), danh sách topping (`topping[]`, có số phần, giá POS), ghi chú nhanh. Màn combo = mỗi ô một khối như thế:
- trên cùng: các món được chọn cho ô (chọn một, món mặc định chọn sẵn, nhãn "+ 5.000đ" / "Đổi miễn phí"; ô không có món đổi → "Cố định");
- dưới món đã chọn: hàng cỡ (nếu ô cho đổi cỡ) + topping của CHÍNH món đó (đọc `topping[]` của món ấy trong `/menu`, giá topping thường).

Đề nghị (POS chốt tên, App theo):
```
/menu → data[] có món kiểu combo:
{ ma, ten, nhom: "combo", loai: "combo", anh, mo_ta, gia, gia_hang[],      // như món thường
  gia_le,                                       // tổng mua lẻ các món mặc định — App hiện "Mua lẻ 85.000đ" gạch (không tự cộng)
  o: [ { ten,                                   // "Đồ uống 1" (tuỳ, có thể null)
         mac_dinh: { ma, co },                  // món + cỡ mặc định
         doi: [ { ma, co, chenh } ] } ],        // món được đổi; chenh = tiền chênh POS tính (0 = miễn phí); [] = cố định
  mua_kem: [ ma ],                              // món gợi ý — App hiện như món lẻ (giá thường)
  cong_giam_hang, tich_diem, cho_voucher,       // 3 công tắc — App chỉ hiện chữ ("Không dùng kèm voucher", "Không tích điểm")
  kenh, han_tu, han_den }                       // như /chuong-trinh
```
Gửi báo giá / đặt đơn — một dòng giỏ:
```
{ ma: <mã combo>, so_luong, ghi_chu,
  chon: [ { o: 0, ma, co, topping: [ { ma, so_phan } ] } ] }   // mỗi ô một phần tử, đúng thứ tự o[]
```
Món "Mua kèm" khách thêm = dòng giỏ thường (không nằm trong `chon`).
Trả về (báo giá / `GET /don/:ma`): dòng combo MỘT dòng `mon[]` có `thanh_phan: [ { ten, co_ten, topping[], chenh } ]` + `hoa_don[]` dòng `mon` có `ghi_chu` liệt kê món bên trong (App vẽ như dòng món có dòng phụ, giống topping hôm nay).
Câu hỏi nhỏ: (a) ô combo có cho đổi CỠ không, hay cỡ cố định theo món mặc định? (b) topping của món trong combo có giới hạn số phần riêng không, hay theo `topping_toi_da_phan` chung?

## 2. Ảnh chương trình
Giữ **ảnh vuông 1:1, 1000 × 1000** như ảnh món / nhóm — App dùng một ảnh cho mọi chỗ: ô nhóm Combo trong Menu, thẻ chương trình ở Ưu đãi (ảnh vuông bên trái + chữ), đầu màn combo.
Chữ quan trọng (giá, ngày) KHÔNG in trong ảnh — App hiện bằng chữ từ dữ liệu (đổi giá không phải làm lại ảnh). Ảnh nặng ≤ 300 KB (webp) để Ưu đãi mở nhanh.

## 3. Thứ tự phía App
- Sau CT-1b: Ưu đãi hiện MỌI chương trình (ảnh, tên, mô tả, thời gian, nhãn "Áp dụng tại quầy" / "Mua ngay trên App").
- Sau COMBO-1: nhóm Combo trong Menu, màn chọn combo, giỏ / đơn / bill một dòng.
- Mỗi bước App làm ảnh mẫu cho chủ quán duyệt trước khi gộp.
