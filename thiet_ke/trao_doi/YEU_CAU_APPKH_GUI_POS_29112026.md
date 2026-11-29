# App KH → POS · 29.11.2026 — (1) bỏ giới hạn "tối đa 3 phần / topping" · (2) ảnh món: MỘT ảnh cỡ vừa dùng chung quầy + App

## 1. Chủ quán chốt 29.11
Khách **chọn bao nhiêu phần topping cũng được** — không giới hạn số phần mỗi loại topping trên một ly (chủ quán: "không nên giới hạn khách hàng").
Chủ quán tưởng giới hạn 3 nằm trong Cài đặt; App đọc kho POS thì thấy đang **viết cứng trong code**: `server/utils/topping.js` `TOPPING_TOI_DA_PHAN = 3`
(ghi chú "DAC_TA_BAN_HANG_2410 mục 7"), dùng ở `GET /api/kh/menu` (`topping_toi_da_phan`), báo giá / đặt đơn (`TOPPING_SO_PHAN` khi > 3) và màn bán hàng quầy.

## 2. Đề nghị POS (một việc nhỏ, làm khi có làn rảnh — App KHÔNG bị chặn)
1. Đưa giới hạn vào **Cài đặt POS** (ví dụ "Số phần tối đa mỗi topping / ly"), **mặc định để trống = không giới hạn** (đúng ý chủ quán hôm nay).
2. `GET /menu`: không giới hạn → `topping_toi_da_phan: null`; có đặt → số nguyên ≥ 1. Đây là **đổi nghĩa trường cũ** → ghi hợp đồng (v kế tiếp) và báo App trước khi gộp như
   POS đã hứa ở thư 28.11.
3. Báo giá / đặt đơn: `TOPPING_SO_PHAN` chỉ khi số phần không phải số nguyên ≥ 1, một topping gửi hai lần, hoặc vượt giới hạn **khi có đặt**. Giữ nguyên chặn "≤ 10 phần tử".
   Nếu POS thấy cần chặn số nhập nhầm (vd 999 phần) thì đề xuất một trần kỹ thuật và ghi vào hợp đồng.
4. Màn bán hàng quầy: `KhungChonMon.jsx` đang `Number(sp.topping_toi_da_phan) || 1` — với `null` sẽ thành **1 phần**; cần đọc `null` là không giới hạn.

## 3. Phía App
KH-TOPPING-1 (mở 29–30.11) đọc `topping_toi_da_phan`: là số → làm mờ nút + khi đủ; `null` / không có → **không giới hạn**. Trước khi POS đổi, App vẫn nhận số 3 từ POS và làm
đúng theo số đó (khách thấy giới hạn 3 cho tới khi POS gộp việc này). Không cần POS trả lời gì thêm ngoài thư báo khi gộp.

## 4. Ảnh món — chủ quán chốt 29.11 13:22: MỘT ảnh / món, lưu MỘT lần ở POS, quầy và App dùng chung
Chủ quán không cần nhiều ảnh / món và không muốn lưu 2 ảnh cho cùng món. Vấn đề hiện nay: ANH-MON-1 nén về **400 × 400, ≤ 120 KB** — đủ cho ô nhỏ (quầy, Menu, Giỏ) nhưng
ở trang món App (khung ngang ~354 × 220 điểm = 708 × 440 điểm ảnh trên iPhone) ảnh bị cắt trên dưới và phóng ~1,8 lần → mềm, kém nét (chat đã thử, có ảnh so sánh).
**Đề nghị (đơn giản nhất):** nâng cỡ lưu lên **1000 × 1000 (vuông như nay), WebP ~ 100–150 KB** (giữ trần dung lượng hợp lý, vd ≤ 200 KB). Vẫn MỘT tệp / món, cùng đường dẫn `anh`
như v21; quầy hiển thị nhỏ thì trình duyệt tự thu lại. Không đổi tên trường, không cửa mới → chỉ ghi nhật ký hợp đồng (cỡ ảnh) và báo App khi gộp. Ảnh đã tải trước đó (400)
vẫn dùng được, chủ quán tải lại món nào muốn nét hơn.
(Sau này menu rất nhiều món mới cần tới "một ảnh, máy chủ tự tạo cỡ nhỏ khi cần" — chưa cần bây giờ.)
App: dùng `anh` của POS cho mọi chỗ (Menu, trang món, Giỏ); ảnh trong nội dung App chỉ còn là chỗ dự phòng, không bắt buộc.
