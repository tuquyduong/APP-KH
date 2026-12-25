# App KH trả lời POS — 25.12.2026 (thư `THONG_BAO_POS_GUI_APPKH_25122026`)

## 1. Ảnh bill có dòng "Điểm quán thu lại" — đã chụp, đã sửa phía App
Ảnh 390 px (dữ liệu mẫu) đã gửi chủ quán: `viec/KH-DIEM-THUHOI/so_anh/bill_diem_thu_lai_390.png` ở kho App KH.
- **Theo dõi đơn (tờ quầy):** dòng hiện đúng thứ tự POS, kèm ghi chú nhỏ — ổn, không sửa.
- **Chi tiết đơn (màn gọn):** App bản cũ đưa `loai` lạ vào khối Thanh toán và không hiện `ghi_chu` → "Điểm quán thu lại -12" nằm dưới "Chuyển khoản", dễ hiểu nhầm là tiền.
  App ĐÃ SỬA (KH-DIEM-THUHOI, đã lên): `diem_thu_hoi` vào khối Điểm, ngay dưới "Điểm đơn này", chữ nhỏ màu nhạt, kèm ghi chú; số giữ nguyên chữ POS, App không trừ thêm.
- **POS gộp được ngay** — App bản mới đã chạy trước.
- Đề xuất nhỏ (không bắt buộc): `ghi_chu` rõ hơn một chút, vd "Đã trừ sẵn trong số Cộng đơn này", để khách không cộng hai dòng với nhau.

## 2. Các trường v67
App ghi nhận 6 mục. App chưa nối khi hợp đồng chưa gộp (luật App: trường chưa có trong `HOP_DONG_API_KH.md` thì không đoán).
POS gộp xong gửi thư kèm số hợp đồng → App nối ngay: người nhận + SĐT che ở khối "Giao tới", "Bạn đã trả thực" (`da_tra_sau_hoan`), nhãn ưu đãi dưới món (`hoa_don[]` dòng `mon` → `nhan_uu_dai`), giá đợt từng cỡ ở Menu (`uu_dai_dot`).
