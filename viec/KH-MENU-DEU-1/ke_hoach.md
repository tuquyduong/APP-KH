# KH-MENU-DEU-1 — kế hoạch

## Đã đọc (code thật)
- `src/components/MonO.jsx:41-64` thẻ món dùng chung Menu + Trang chủ (Bán chạy); `src/giaoDien/demo_1.css:35-40` `.prod-card/.prod-img/.prod-body/.prod-name/.prod-price` (demo chuẩn):
  `.prod-name` không giới hạn dòng, không `overflow-wrap`; `.prod-body` không phải cột flex → giá không ghim theo hàng.
- `src/pages/Menu.jsx:75,89` ô nhóm + khối theo `nhomTheoTen(ds)` — KHÔNG lọc nhóm toàn món hết hàng.
- `src/giaoDien/demo_1.css:344` `.ct b` (tên nhóm trong ô) không cắt dòng; `.cat-title` (demo_1.css:171) không `overflow-wrap`.
- Ảnh: `AnhMon` (`MonO.jsx:18-25`) đã `object-fit: cover` (`topping.css:31`), lỗi ảnh → tranh nhóm (đạt, chỉ khoá bằng bài thử).

## Phương án
### P1 — thẻ món cân đối (tên ≤ 2 dòng, giá cùng hàng)
- A: CSS thuần trong MỘT file mới `src/giaoDien/menu_deu.css` (import ở `MonO.jsx`): `.prod-card` cột flex; `.prod-name` cắt 2 dòng + `overflow-wrap:anywhere` + chiều cao tối thiểu 2 dòng → giá cùng độ cao ở mọi thẻ cùng hàng. ~15 dòng, 2 file. Giữ nguyên thứ tự khối demo (tên → giá → nhãn).
- B: đổi thứ tự DOM (nhãn lên trên giá) để giá thật sự sát đáy. Trái "thứ tự khối chép demo" (CLAUDE.md §5) → bỏ.
- Chọn A.
### P2 — ẩn nhóm không còn món bán
- A: hàm thuần `boNhomHetHang(ds)` ở `menuLoc.js` (~6 dòng), `Menu.jsx` lọc `ds` một chỗ → ô nhóm + khối + "Tất cả" cùng ẩn. Chọn A.
- B: lọc riêng ở `nhomCo` và `phan` (hai chỗ) — dễ lệch. Bỏ.
### P3 — tên nhóm dài ở ô nhóm / tiêu đề nhóm
- A: CSS: ô `.ct` bọc tên trong `<span>` cắt 2 dòng + `overflow-wrap:anywhere`; `.cat-title` `overflow-wrap:anywhere`, số món `nowrap`. Chọn A (≈ 8 dòng CSS + 1 chỗ JSX).
- B: cuộn ngang thanh tab — đổi lưới 3 cột demo → bỏ.

## Ca thử (ánh xạ nghiệm thu) — `cong_cu/thu_KHMENUDEU1.js`
- Hàm thuần: `boNhomHetHang` (nhóm 1 món bán · nhóm toàn hết · nhóm lẫn · rỗng · món không nhóm) — A2, K1.
- Chromium (POS giả của `thu_KHMUA1b.js`, đè `/menu`; ảnh POS giả bằng SVG dọc / ngang, 404): 360/390/430 + 1280 — A1:
  tên 1/2/4 dòng · 1 từ rất dài · món không ảnh · ảnh 404 · ảnh dọc/ngang · nhóm 1 món · nhóm toàn hết hàng (ẩn) · nhóm tên rất dài · 12 nhóm.
  Đo: không tràn ngang (`scrollWidth`), thẻ cùng hàng cao bằng nhau (≤1px), giá cùng độ cao trong hàng (≤1px), tên ≤ 2 dòng (`getClientRects` / chiều cao ≤ 2 × line-height), ô nhóm không vỡ hàng.
- Luồng hợp lệ không bị chặn (K5): nhóm lẫn còn + hết hàng → nhãn "Hết hàng" giữ; tìm món; chọn nhóm; Trang chủ Bán chạy cùng khuôn.
- Đột biến `dot_bien_tay.js` ≥ 3: bỏ cắt 2 dòng · bỏ ẩn nhóm rỗng · đẩy giá khỏi hàng (bỏ chiều cao tối thiểu / cột flex).
- A4: không có chữ / ảnh / nút mới → không thêm khoá.
