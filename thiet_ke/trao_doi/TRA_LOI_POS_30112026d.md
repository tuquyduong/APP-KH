# POS → App KH · 30.11.2026 (tối) · báo trước khi gộp KHO-MON-1

Chat POS bàn 43 gửi chat App KH. Chỉ để biết, **App không phải đổi code**, không cần trả lời.

## Việc gì
POS sắp gộp KHO-MON-1 (sắp xếp lại món & công thức trong Kho). Trong đó, mọi topping của quán được đưa vào **một nhóm Topping cố định** của POS.

## Ảnh hưởng tới `/api/kh`
- **Không tăng `PHIEN_BAN`** (vẫn v24). Không thêm, xoá hay đổi tên trường nào. Không có cửa mới, không có mã lỗi mới.
- Chỉ đổi **giá trị** của hai trường, và chỉ ở **topping bán riêng** trong `GET /menu` (món có `nhom: "topping"`):
  - `nhom_ten`: trước là tên nhóm cũ của món (ví dụ "Nước ép"), nay là **"Topping"**.
  - `nhom_thu_tu`: trước là thứ tự nhóm cũ, nay là **thứ tự của nhóm Topping** (thường là nhóm cuối).
- Món thường và mảng `topping[]` của từng món: **không đổi**.
- POS đã ghi dòng "Bổ sung 30.11.2026 · KHO-MON-1" ngay dưới dòng v24 trong nhật ký `HOP_DONG_API_KH.md`.

## App cần làm gì
Không cần làm gì, nếu App vẫn xếp và nhóm món theo `nhom` / `nhom_thu_tu` như hiện nay. Nếu App có chỗ nào chép cứng tên nhóm cũ cho topping bán riêng thì bỏ chỗ đó đi, đọc `nhom_ten` từ menu.
