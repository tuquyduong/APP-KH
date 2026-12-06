# KH-MUA-4 — Không lộ mã vị trí cho khách + nhắc chọn Phường mới khi địa chỉ có tên quận cũ (việc nhỏ sau KH-MUA-3)

<!-- Chat App KH soạn 02.12.2026 từ "Phát hiện" 1, 7, 8, 9 của KH-MUA-3 (viec/KH-MUA-3/trang_thai.md). **Sonnet**, KHÔNG chờ duyệt kế hoạch. Hạn 04.12 (trước khai trương).
     Mở trên main SAU khi gộp KH-MUA-3. Không đụng tiền, không đổi hợp đồng. -->

## Vì sao
Đơn đã định vị gửi POS địa chỉ có mã Plus Code ở cuối (vd "12 Láng Hạ, Phường Láng, Hà Nội, 7PG7XRXQ+RC"). Ô nhập và chip đã giấu mã, nhưng Chi tiết / Lịch sử đơn và hộp
"Ahamove hiểu là" vẫn in nguyên chữ → khách thấy chuỗi lạ. Địa chỉ hồ sơ kiểu cũ ("…, Láng Thượng, Đống Đa, Hà Nội") vẫn gửi nguyên — đúng dạng thử Ahamove bị đẩy xa 13 km.

## Nghiệm thu
- A1 `src/pages/Don.jsx` (dòng `gh.ct.giao`, 2 chỗ): hiện `nhanChip(giao.diaChi)` (đã có ở `src/diaChiGiao.js`) thay cho `giao.diaChi` nguyên chữ — không mã, không ", Hà Nội".
  Địa chỉ không tách được → hiện như cũ (trừ mã cuối nếu có).
- A2 Hộp "Ahamove hiểu là" (`KhoiGiao.jsx`, `bp.diaChiAhamove`): bỏ mã Plus Code ở CUỐI nếu có (dùng `MA_PLUS_CUOI`); phần chữ giữ nguyên.
- A3 (Phát hiện 7) Điền địa chỉ hồ sơ khi `/toi` về: CHỈ khi ô đường VÀ ô Phường đều còn trống (khách đã gõ thì không ghi đè, không bật "Đã định vị" theo mã hồ sơ).
- A4 (Phát hiện 9) Ô đường có tên một QUẬN / HUYỆN / THỊ XÃ cũ của Hà Nội đứng riêng một đoạn (sau dấu phẩy, so không dấu — dùng tập `HUYEN_CU` đã có) và ô Phường trống và CHƯA định vị →
  dòng nhắc dưới ô (không chặn, không đếm lần bấm): "Địa chỉ có tên quận / huyện cũ — chọn Phường / Xã mới ở ô dưới để tính đúng phí." (khoá chữ mới trong `nd/giaoHang.js`,
  sửa được ở /admin). Chọn phường hoặc định vị → dòng ẩn.
- A5 Bài MỚI `cong_cu/thu_KHMUA4.js` (POS giả, khuôn `thu_KHMUA3.js`): ca thuần A2 / A4; Chromium 390: Chi tiết đơn có `giao.dia_chi` kèm mã → không thấy mã; hộp "Ahamove hiểu là"
  không mã; A3 (/toi về muộn sau khi gõ); A4 hiện / ẩn đúng. Đỏ trên gốc. `npm test`, `--day-du` CÓ Chromium, cổng `tinh` + `chay` ĐẠT; K10 không tăng; `HEAD ĐÃ KIỂM` trước `/ra-soat`.

## Phạm vi
- viec/KH-MUA-4/**
- src/pages/Don.jsx
- src/components/KhoiGiao.jsx
- src/diaChiGiao.js
- src/noiDung/nd/giaoHang.js
- src/giaoDien/giao_hang.css
- cong_cu/thu_KHMUA4.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~40 dòng app + ~150 dòng thử. **Phương án đơn giản nhất đã xét:** dùng lại `nhanChip` / `MA_PLUS_CUOI` / `HUYEN_CU` có sẵn; không thêm dữ liệu.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa `src/api.js`, `src/datDon.js`, `src/luuMay.js`, `src/viTri.js`, `src/plusCode.js`, `src/duLieu/**`, `thiet_ke/**`, `kiem_tra_truoc_khi_giao.js`, `TIEN_DO_APPKH.json`, `CLAUDE.md`.
  Không thêm màu ngoài bảng demo.
- Chỉ push `git push -u origin viec/KH-MUA-4`. Không đụng `main`, không merge, không tạo PR.
