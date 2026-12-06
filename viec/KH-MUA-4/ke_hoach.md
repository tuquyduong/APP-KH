# KH-MUA-4 — kế hoạch

Việc thường (giao diện, không tiền, không đổi hợp đồng) → chạy thẳng, không chờ duyệt.

## Hàm dùng chung mới (một chỗ: `src/diaChiGiao.js`)
- `boMaCuoi(s)` — bỏ mã Plus Code ở CUỐI + dấu phẩy / khoảng trắng thừa (dùng `MA_PLUS_CUOI` có sẵn).
- `coTenHuyenCu(duong)` — có đoạn (sau dấu phẩy) bằng tên quận / huyện / thị xã cũ (`HUYEN_CU` có sẵn, so không dấu; chấp nhận chữ "Quận / Huyện / Thị xã / Q. / H." đứng trước).
- `nhanChip` đổi một chữ: không cắt 120 ký tự (để Chi tiết đơn không mất chữ của địa chỉ không tách được).

## Từng phần — phương án A / B
| Phần | A (chọn) | B | Chọn vì |
|---|---|---|---|
| A1 Don.jsx 2 chỗ `gh.ct.giao` | gọi `nhanChip(giao.diaChi)` — 1 dòng, 1 import (≈ 3 dòng) | viết hàm riêng trong Don.jsx (≈ 12 dòng, trùng quy tắc tách) | A: một quy tắc một chỗ; B trùng `tachDiaChi` |
| A2 hộp "Ahamove hiểu là" | `boMaCuoi(bp.diaChiAhamove)` (1 dòng KhoiGiao + 3 dòng hàm) | `.replace(MA_PLUS_CUOI,'')` thẳng ở màn (bỏ sót dấu phẩy thừa cuối) | A: chữ sạch, dùng được ở A1 |
| A3 điền hồ sơ | trong effect: `trong = !o.duong && !o.phuong`; chỉ khi `trong` mới điền đường + phường + `datDv` (≈ 4 dòng đổi) | thêm cờ `khachDaGo` ở `dat()` (≈ 8 dòng, thêm state) | A: dùng luôn `o` ở thời điểm `/toi` về, không thêm state |
| A4 nhắc quận / huyện cũ | `coTenHuyenCu(o.duong) && !o.phuong && !dv` → `BaoDong` dưới ô đường (≈ 3 dòng màn + 6 dòng hàm + 2 mục nd) | thêm state + effect (≈ 12 dòng) | A: suy ra từ trạng thái hiện có, không thêm state; không chặn, không đếm lần bấm |

Ước lượng: app ≈ 30 dòng (diaChiGiao.js ~12, KhoiGiao ~5, Don ~3, nd ~4, không CSS mới — dùng lại `gh-bao`), thử ≈ 150 dòng.
Khoá mới trong `nd/giaoHang.js`: `gh.huyenCu` (chữ nhắc, sửa được) + `hien.gh.huyenCu` (ẩn / hiện khối). `data-nd` do `BaoDong` đã gắn. K10: không chữ cứng mới ở ngoài `src/noiDung/**`.

## Ca thử ↔ nghiệm thu (bài mới `cong_cu/thu_KHMUA4.js`)
| Nghiệm thu | Ca |
|---|---|
| A1 | thuần: `nhanChip` có mã / không phường / chuỗi dài > 120 không cắt; Chromium 390: Chi tiết đơn (`giao.dia_chi` kèm mã + ", Hà Nội") và Lịch sử đơn không thấy mã, không ", Hà Nội"; địa chỉ không tách được hiện như cũ |
| A2 | thuần `boMaCuoi` (có / không mã, mã giữa chuỗi giữ nguyên); Chromium: hộp "Ahamove hiểu là" có `dia_chi_ahamove` kèm mã → không mã, chữ còn lại giữ nguyên; không mã thì không đổi |
| A3 | Chromium: `/toi` về MUỘN sau khi khách gõ ô đường → ô giữ chữ khách, không bật "Đã định vị"; gõ chỉ ô Phường → cũng không ghi đè; cả hai trống → điền như cũ (đối chứng K5) |
| A4 | thuần `coTenHuyenCu` (có / không dấu, "Quận X", đoạn đầu không tính, "Phường Hoàn Kiếm" không tính); Chromium: hiện khi đường có "…, Đống Đa" + phường trống + chưa định vị; ẩn khi chọn phường; ẩn khi định vị; không chặn bấm Tính phí (gọi POS ngay lần 1 khi có số nhà) |
| A5 | bài đỏ trên gốc; `npm test`, `--day-du`, cổng `tinh` + `chay`; K10 không tăng; danh mục (`kiemDanhMuc`, hai khoá mới) |

Mọi luồng hợp lệ KHÔNG bị chặn (K5): địa chỉ không có mã / chip có mã chạm chọn vẫn "Đã định vị"; hồ sơ có mã + khách chưa gõ gì vẫn tự "Đã định vị"; khách đã chọn phường rồi gõ tên quận cũ trong ô đường → không nhắc.
Đường song song cần canh: mọi chỗ in `diaChi` cho khách — grep `diaChi` / `dia_chi` / `diaChiAhamove` ở `src/`: Don.jsx (2 chỗ), KhoiGiao.jsx (hộp hiểu là, chip đã dùng nhanChip), TheoDoiDon.jsx:156 (CHỈ ghi vào chip đã giao — không in, mã phải giữ để chip nhớ vị trí) → không đụng.
