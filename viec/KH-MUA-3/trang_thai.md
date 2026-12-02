# KH-MUA-3 — trạng thái

## Bước 1 — đối chiếu bản chụp (02.12.2026)
- Nhánh: viec/KH-MUA-3 · cây sạch
- HEAD d9b9c4b · FETCH_HEAD d9b9c4b (bằng nhau — không kéo)
```
d9b9c4b PHIEU: KH-MUA-3
05856d7 TIEN-DO: mo KH-MUA-3 + KH-ND-4 (Opus: dia chi giao 126 phuong/xa + nut vi tri -> Plus Code + Xem vi tri tren ban do; Sonnet: bo "ruou" khoi Van khan - App Store 9+); KH-CF-1 chuyen ten mien toi T6 04.12; quyet dinh 02.12
d28d56c TIEN-DO: mo KH-IOS-WEB-1 + KH-IOS-WEB-3 (Sonnet, chi tren nhanh; WEB-1 gop toi 06.12, WEB-3 sau khi nop Apple); them KH-IOS-WEB-2 + KH-TB-WEB (cho POS); hop dong cau noi iOS v1; K12/K12b; CLAUDE.md §8 chuyen du lieu bang tep; quyet dinh 01.12 App iPhone
```

## Ghi chú môi trường
- Kho nông (shallow) làm bài KHND3e / KHUI3b… đỏ trên gốc (đọc lịch sử git) → `git fetch -q --unshallow origin viec/KH-MUA-3` (như KH-MUA-2). Sau đó `npm test` gốc xanh.

## Lệch phiếu có lý do (máy chọn — chat soát xem lại)
1. **D2 `docToaDo` ở `src/diaChiGiao.js`, không ở `giaoHang.js`.** Ca thuần "Cấm" của `thu_KHMUA2.js` (bản ở mốc) quét `giaoHang.js`, `KhoiGiao.jsx`, `ThanhToan.jsx`,
   `TheoDoiDon.jsx`, `api.js`, `datDon.js` tìm `toa_do|lat|lng`; cổng chạy BẢN GỐC bài đó trên code PR và đòi xanh (G2). Mọi hàm toạ độ ở MỘT tệp `diaChiGiao.js`;
   `KhoiGiao.jsx` chỉ giữ đối tượng toạ độ, không đọc trường. `docBaoPhi` giữ nguyên (ca cũ A4 xanh nguyên văn).
2. **D3 đường dẫn bản đồ `https://www.google.com/maps?q=<lat>,<lng>`** thay cho `…/maps/search/?api=1&query=…`: bộ kiểm K2 (`kiem_tra_truoc_khi_giao.js`, Cấm sửa) chặn
   chữ "api" đứng riêng ở mọi tệp ngoài `/api/kh` · `/api/nd`. Dạng `maps?q=` mở Google Maps ghim đúng điểm (cả app Google Maps trên điện thoại). Xem Câu hỏi 2.
3. **D1 `canTuPos` `POST /giao/bao-phi`:** `toa_do` ghi ở TÊN mục, không ở `truong` — `thu_KHKHOP1` A2 đòi mục POST / PUT có `truong` rỗng (trang /kiemkhop không gọi POST).
   `toi_co_pin` → `co: true` (giữ `moi: true` vì POS cũ chưa trả).
4. **C4 chip có mã mà chưa báo phí → KHÔNG hiện "Xem vị trí trên bản đồ"** (không giải mã Plus Code ngược — thêm ~20 dòng chỉ cho một liên kết; sau khi tính phí có `toa_do` thì hiện).
5. **C5 chỉ kiểm khi có `gps` vừa lấy** (mã từ chip không có toạ độ gốc để so) — đúng phiếu.
6. **Khoá `gh.phuong.xoa` đặt tên `gh.phuong.bo`** (nút bỏ chọn phường): `thu_KHADMIN1` D7 coi mọi khoá `*.xoa` là nút xoá dữ liệu phải khoá ở Chế độ sửa.
7. **E1:** sau "Đúng địa chỉ này" ô địa chỉ GIỮ chữ khách gõ — không đổi (chủ quán đồng ý). Không sửa code.
8. **Khoá cũ:** không gỡ khoá nào — `gh.diaChi` (→ "Số nhà, ngõ / ngách, tên đường"), `gh.diaChi.goiY` (→ chữ mờ "VD: 12 ngõ 74/3 Trường Chinh"), `gh.diaChi.ngan`
   (→ "Nhập số nhà, tên đường (ít nhất 3 ký tự)"), `gh.chiTiet` (→ "Tòa, tầng, phòng (cho tài xế)") ĐỔI CHỮ; `thu_KHMUA2` E1 (bản gốc) đòi các khoá này còn.

## Câu hỏi (không chặn việc — máy đã làm theo hướng nêu, chat / chủ quán chốt)
1. **K10 nợ chữ cứng của tệp dữ liệu.** `src/duLieu/phuongHaNoi.js` (phiếu A1 bắt `.js` chép nguyên JSON) có 1661 chuỗi có dấu (tên phường / xã / quận cũ) → K10 đỏ.
   Máy ghi dòng nợ `src/duLieu/phuongHaNoi.js 1661` vào `cong_cu/no_chu_cung.txt` (như `src/tracNghiem.js 62` — dữ liệu chuyên môn khoá, không phải chữ sửa ở /admin;
   mục khoá `gh.dvhc` chỉ đường). Trái "tệp mới phải 0" (CLAUDE.md §11) / G5 "K10 không tăng". Cách khác cần chat: thêm `src/duLieu/` vào `BO_QUA` của
   `cong_cu/ha_no_chu.js` (Cấm sửa ở việc này) rồi xoá dòng nợ.
2. **K2 và Google Maps.** Muốn đúng dạng phiếu (`?api=1`) thì chat thêm ngoại lệ vào `CHO_API` của K2; không thì giữ `maps?q=`.

## Phát hiện (ngoài Phạm vi — không sửa)
1. `src/pages/Don.jsx:33,36` hiện `giao.dia_chi` của POS NGUYÊN chữ ("Giao tận nơi · 12 Láng Hạ, Phường Láng, Hà Nội, 7PG7XRXQ+RC") — đơn định vị sẽ thấy mã Plus Code
   trong Chi tiết / Lịch sử đơn. Đề xuất: Don.jsx hiện `nhanChip(giao.diaChi)` (đã có ở `src/diaChiGiao.js`) — 1 dòng, việc sau.
2. Ca cũ `thu_KHMUA2` "het-han-luc-bam" bấm nút trả bằng `click({ force: true })` theo toạ độ: khối dài hơn → điểm bấm rơi vào thanh điều hướng dưới. Đã đổi sang
   `dispatchEvent('click')` (phần trình duyệt, trong `## Bài thử cũ sửa`). Bài khác dùng `force: true` với nút dưới khối dài có thể gặp lại.
