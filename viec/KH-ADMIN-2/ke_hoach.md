# Kế hoạch KH-ADMIN-2

Phiếu không chờ duyệt kế hoạch. Kế hoạch ghi SAU khi đọc code (CheDoSua.jsx, che_do_sua.css, duongDan.js, nd/index.js, thu_KHADMIN1.js) và TRƯỚC khi sửa code chạy thật.

## Phần A — "Chữ của màn này" theo màn đang đứng + ô Tìm
- **Phương án A (chọn):** tệp mới `src/noiDung/manNhom.js` (~75 dòng): bảng tuyến → nhóm viết tay, `nhomCuaTrang(trang, nhomBut)`, `timChu(ds, hoi, giaTri)` thuần. `CheDoSua.jsx` `moChuMan` gọi `nhomCuaTrang(docDuongDan(location…).trang, nhómBút)`; bảng chữ có ô `.cs-tim`. ~35 dòng sửa ở CheDoSua + 4 chuỗi ở quanTri.js. Rủi ro: bảng viết tay có thể lệch khi thêm nhóm / tuyến → bài thử C1 (a)(b)(c) canh.
- **Phương án B (bỏ):** gắn bút cho từng mục ẩn trong từng màn (sửa `src/pages/**` — phiếu CẤM) hoặc suy nhóm của màn bằng cách quét mã nguồn lúc chạy (mong manh, chậm).
- Tuyến hiện tại: đọc từ `window.location` + `docDuongDan` ngay lúc bấm (không sửa App.jsx — cấm); `docDuongDan` đã có sẵn, không viết lại.
- Mục khoá (khoaBoi) không có giá trị → timChu bỏ qua phần giá trị, vẫn tìm theo tên / nhóm / khoá.

## Phần B — hiển thị
- Chỉ CSS (~8 dòng): `.cs-dau` sticky (top:-18px bù đệm panel — đo ở Chromium: top:0 dính cách mép 18px), `.panel.cao` 85%, `.panel.day` height 85% cho "Chữ của màn này", `.cs-todo > span` thay `.cs-todo span`, cắt một dòng có "…".

## Phần C — canh về sau
- `cong_cu/thu_KHADMIN2.js` (Phần 1 thuần + Phần 2 Chromium), `viec/KH-ADMIN-2/dot_bien_tay.js` (≥ 5 đột biến).

## Ánh xạ ca nghiệm thu → bài thử (thu_KHADMIN2.js)
| Mục | Ca |
|---|---|
| A1 | A1 manNhom xuất đủ hàm; tuyến chỉ một nhóm một lần |
| A2 | nhomCuaTrang hotro/taikhoan/bút/tuyến lạ; Chromium: Hỗ trợ trống → đủ 7 mục ht.*, đứng đầu, Khung chung cuối |
| A3 | timChu (B…); Chromium: ô Tìm "email" ở Trang chủ → ht.email có tên nhóm; hoa/không dấu; chuỗi lạ; 1 ký tự; chạm → bảng sửa |
| B1 | CSS sticky + 85%; Chromium: cuộn tới cuối, đầu bảng dính; cao 75–90% khung |
| B2 | CSS `> span`; Chromium: font giá trị 11,5px ≤ 12, mũi tên 18px, nowrap |
| B3 | Chromium 360 / 768 / 1280 không tràn ngang |
| C1 (a)(b)(c)(d) | đúng bốn nhóm ca Phần 1 + ca Chromium Hỗ trợ → Lưu nháp → hàng Gọi quán |
| C2 | dot_bien_tay.js |
| C3 | npm test, --day-du, cổng tinh + chay, ảnh so_anh |
| C4 | thu_KHADMIN1 D5 đổi (`=` → `⊇`) → `## Câu hỏi` xin `## Bài thử cũ sửa` |
| C5 | mục "Rà soát §11" trong trang_thai.md |

Luồng hợp lệ không được chặn (K5): màn khác (Menu, Trang chủ…) vẫn thấy nhóm của bút đang thấy (HỢP, không thay thế); tuyến không có trong bảng vẫn mở được (giữ cách cũ); bảng sửa một mục giữ cao 62% như cũ.
