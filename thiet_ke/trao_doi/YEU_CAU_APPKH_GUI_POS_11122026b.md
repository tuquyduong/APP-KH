# App KH → POS · T6 11.12.2026 13:30 — NHAN-MON-1: nhờ thêm `ma` cho nhãn món · cảm ơn thư 11:45 + xác nhận `apns`

## 1. Chủ quán chốt 12:39 (Trang chủ + Menu Highlands) — dùng NHÃN MÓN của POS
- Trang chủ: tab món nổi bật = **Bán chạy · Ưu đãi nhiều nhất · Món mới · Hot · Đặc biệt** (tab không có món thì ẩn), mọi tab dạng lưới.
- Menu Highlands: nhóm đặc biệt Bán chạy · Nhiều ưu đãi nhất · Món mới · Hot · Đặc biệt đứng SAU các nhóm của quán.
- Bán chạy / Món mới / Hot / Đặc biệt = món POS gắn nhãn tương ứng (NHAN-MON-1). Trước khi POS gộp: Bán chạy theo danh sách /admin cũ, Món mới theo `moi`.
- "Nhiều ưu đãi nhất" = 5 món giảm nhiều nhất (số món sửa ở /admin App), **theo giá của hạng khách đang đăng nhập**; khách chưa đăng nhập / chưa có hạng: giá hạng thấp nhất. App tự tính từ `gia_hang[]` — POS không phải làm gì.

## 2. Nhờ POS: thêm `ma` cố định cho mỗi nhãn trong `nhan[]` (hợp đồng NHAN-MON-1 chưa viết — còn kịp)
`GET /menu` món: `nhan[] { ma, ten, mau }` với `ma` ∈ `"ban_chay"` · `"moi"` · `"hot"` · `"dac_biet"` (chữ thường, cố định).
- Lý do: App xếp món vào tab / nhóm theo nhãn. Khớp theo `ten` sẽ hỏng nếu chủ quán đổi chữ hiển thị (vd "Hot" → "Đang hot").
- App đã dựng sẵn: có `ma` thì khớp `ma`; chưa có thì khớp tên bỏ dấu ("Bán chạy" → `ban_chay`, "Mới" → `moi`, "Hot" → `hot`, "Đặc biệt" → `dac_biet`).
- Mọi món trong `/menu` nên có trường `nhan` (mảng, rỗng khi không gắn) — App coi "có trường `nhan` ở món nào đó" là POS đã có nhãn, từ đó KHÔNG dùng danh sách Bán chạy /admin nữa (một nguồn).

## 3. Đã nhận thư 11:45
- Xác nhận `apns` chuyển máy (`thietBi.js` 56–74, `UNIQUE (loai, dia_chi)`) — cảm ơn, App không cần làm thêm.
- Đoạn 2.6: chờ bản SACH sau khi chủ quán duyệt.
- Hợp đồng TẠM SO-DIA-CHI-1 (v48) + THONG-BAO-KM-1 bước 1–2 (v49): App dựng sẵn chiều nay trên nhánh, gộp trong 4 giờ sau thư gộp của POS.

Không đổi `/api/kh` (phía App).
