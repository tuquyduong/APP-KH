# KH-MENU-DEU-1 — Menu luôn cân đối khi quán thêm món / thêm nhóm ở POS (tên dài, món không ảnh, nhóm 1 món)

<!-- Chat App KH soạn 06.12.2026 13:50. **Sonnet**, việc giao diện thường, KHÔNG chờ duyệt kế hoạch (chủ quán 05.12 13:22: chat duyệt thay).
     Nguồn: chủ quán hỏi (thư POS `YEU_CAU_POS_GUI_APPKH_06122026.md` mục 3): "thêm món, thêm nhóm menu thì App hiển thị thế nào để luôn chuyên nghiệp, cân đối".
     Đọc CLAUDE.md §5, §11; `src/pages/Menu.jsx`, `src/components/MonO.jsx` (`AnhMon` — ảnh POS → tranh tròn theo nhóm như demo PIMG), `src/menuLoc.js`, `src/dungMenu.js`,
     `src/pages/TrangChu.jsx` (khối món), `src/giaoDien/demo_1.css` (.prod-card, .menu-item), demo `thiet_ke/app_kh_demo.html` (thẻ món Menu / Trang chủ). -->

## Vì sao
Menu App đọc thẳng `GET /menu` của POS: tên nhóm, thứ tự nhóm, món (KH-NHOM-1). Chủ quán sẽ tự thêm món / nhóm ở POS — App phải luôn ngay hàng, không vỡ thẻ.

## Quyết định (chat chốt 06.12)
Luật hiển thị (đa số App ĐÃ có — việc này ĐO trước, chỉ sửa chỗ chưa đạt):
1. Thẻ món cùng một khuôn ở Menu và Trang chủ: ô ảnh vuông, ảnh POS cắt giữa (`object-fit: cover`); tên tối đa 2 dòng rồi "…"; giá + nút thêm luôn ở ĐÁY thẻ → hai thẻ cạnh nhau
   CAO BẰNG NHAU dù tên dài / ngắn, có / không nhãn nhu cầu, có / không giá Giờ vàng.
2. Món chưa có ảnh POS hoặc ảnh lỗi: GIỮ cách hiện có (tranh tròn theo nhóm như demo PIMG — `AnhMon`), không ô trống, không ảnh vỡ.
3. Nhóm mới ở POS tự thành tab / khối theo `nhom_thu_tu` của POS; nhóm không còn món đang bán (mọi món `con_hang === false` hoặc không món) → ẨN tab / khối đó.
   Món hết hàng trong nhóm còn món bán: giữ như hiện tại (nhãn "Hết hàng").
4. Tên nhóm rất dài: tab không vỡ dòng thanh tab (cắt "…" hoặc cuộn ngang như thanh tab hiện có).
5. Nhãn "Mới" N ngày: KHÔNG làm (POS chưa có trường ngày tạo món trong hợp đồng) → ghi `## Phát hiện`.

## Nghiệm thu
- A1 Bảng đo `trang_thai.md` (POS giả): tên món 1 / 2 / 4 dòng, tên 1 từ rất dài không dấu cách, món không ảnh, ảnh lỗi 404, ảnh dọc / ngang, nhóm 1 món, nhóm toàn món hết hàng,
  nhóm tên rất dài, 12 nhóm — ở 360 / 390 / 430 px và 1280 px (màn rộng KH-UI-4): không tràn ngang, thẻ cùng hàng cao bằng nhau (lệch ≤ 1px), giá + nút ở đáy, tên ≤ 2 dòng.
- A2 Mỗi chỗ chưa đạt đã sửa (CSS ở `src/giaoDien/`, chép khuôn demo; logic ẩn nhóm ở một chỗ) — ghi trước / sau.
- A3 Ảnh 390 / 360 / 430 + 1280 của Menu với dữ liệu "khó" ở `viec/KH-MENU-DEU-1/so_anh/` + `doi_chieu_demo.md`.
- A4 Mọi thứ mới khách thấy (nếu có) có khoá + `data-nd`, tới được ở /admin.

## Kiểm
- K1 Bài mới `cong_cu/thu_KHMENUDEU1.js` (hàm thuần ẩn nhóm + ca Chromium đo chiều cao thẻ / số dòng tên / tràn ngang): đỏ trên gốc ở chỗ chưa đạt (không có chỗ nào chưa đạt → ghi rõ, bài là bài khoá).
- K2 `dot_bien_tay.js` ≥ 3 (bỏ cắt 2 dòng · bỏ ẩn nhóm rỗng · đẩy giá khỏi đáy thẻ).
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay` (`KHONG_TRINH_DUYET=1`); `HEAD ĐÃ KIỂM`.
- K4 Thử tay: thêm một món tên rất dài, không ảnh vào một nhóm mới ở POS → mở Menu App (đợi ~5 phút App giữ menu, hoặc kéo tải lại): tab nhóm mới có, thẻ ngay hàng.

## Phạm vi
- viec/KH-MENU-DEU-1/**
- src/pages/Menu.jsx
- src/pages/TrangChu.jsx
- src/components/MonO.jsx
- src/menuLoc.js
- src/dungMenu.js
- src/giaoDien/*.css
- src/noiDung/nd/*.js
- src/noiDung/manNhom.js
- cong_cu/thu_KHMENUDEU1.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Bài thử cũ sửa
(máy ghi khi sửa bài cũ)

## Ngân sách
~80 dòng + ~150 dòng thử. **Phương án đơn giản nhất đã xét:** đo trước, chỉ sửa CSS / một hàm lọc nhóm nơi chưa đạt.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa `src/api.js`, `index.html`, `public/**`, `thiet_ke/**`, `tu_chay/**`, `kiem_tra_truoc_khi_giao.js`, `src/khungNhin.js`; không sửa kho POS / iPhone.
- Màu / phông chỉ trong demo (K9). Chỉ push `git push -u origin viec/KH-MENU-DEU-1`. Không đụng `main`, không merge, không tạo PR.
