# KH-MENU-DEU-1 — trạng thái

## Đồng bộ bản chụp (bước 1)
- Nhánh `viec/KH-MENU-DEU-1`; cây sạch; `git rev-parse --short HEAD FETCH_HEAD` = `7888fcf` · `7888fcf` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - `7888fcf PHIEU: KH-MENU-DEU-1`
  - `575eea8 gop-7: KH-HD-35 hop dong v35 + bai KHKHOP1 nhan /gift-card, so quyet dinh, TIEN-DO v99`
  - `c599e7a KH-HD-35: chep hop dong POS v35 (v33 GIAO-MA-1, v34 VI-QUA-2, v35 QUA-TANG-1) + canTuPos co:true, go DA_HEN_POS gift card, loiQuay MA_AHA_DA_HET + GIFT_KHONG_GOP, bai cu theo v35`

## Câu hỏi
(không)

## Phát hiện
- **"Ô ảnh vuông" (phiếu §Quyết định 1) lệch demo:** demo `.prod-img{ height:100px }` (rộng theo thẻ, không vuông); CLAUDE.md §5 bắt chép nguyên demo → GIỮ 100px, ảnh POS vẫn `object-fit: cover` cắt giữa; mọi thẻ cùng ô ảnh → vẫn cân đối. Chủ quán muốn vuông thật thì là quyết định giao diện mới (đổi demo), không làm ở đây.
- **"Giá + nút luôn ở ĐÁY thẻ":** thẻ App không có nút thêm (thêm món ở Trang món); thứ tự khối demo là tên → giá → nhãn nhu cầu → dòng tồn cũ, nên giá KHÔNG sát đáy khi thẻ có nhãn. Đã làm: tên luôn chiếm đúng 2 dòng → giá bắt đầu cùng độ cao ở mọi thẻ cùng hàng (lệch ≤ 2px: thanh bậc giá demo lề 7px, giá thường 5px) và hai thẻ cao bằng nhau. Muốn giá sát đáy thật phải đổi thứ tự khối (nhãn lên trên giá) — trái demo, chưa làm.
- **Ẩn nhóm hết hàng ẩn luôn món của nhóm** ở Menu: ô tìm không còn ra món hết hàng của nhóm đã ẩn (đúng ý "ẩn khối"). Trang món mở qua link vẫn thấy món. Trang chủ (Bán chạy / Ưu đãi / nhu cầu) KHÔNG đổi: nhu cầu không phải nhóm POS.
- **Nhãn "Mới" N ngày (phiếu §Quyết định 5): KHÔNG làm** — hợp đồng `/api/kh/menu` chưa có trường ngày tạo món. Cần POS thêm `ngay_tao` cho món (chủ quán chuyển chat POS) nếu muốn.
- `TracNghiemKetQua.jsx` cũng vẽ thẻ bằng `MonO` + `.grid2` → hưởng CSS mới (chỉ cân đối hơn, không có ca thử riêng).
- Bài cũ phụ thuộc selector Menu (`thu_KHNHOM1.js`, `thu_KHUI4.js`) không đổi, phải xanh trong `npm test`.
- `man_rong.css` (`#catalog .grid2` 4 cột, ô nhóm một hàng) KHÔNG sửa: ca 1280 xanh sau vá (13 ô nhóm một hàng, tên cắt 2 dòng).

## Bảng đo A1 (bài `cong_cu/thu_KHMENUDEU1.js`, POS giả; trước = cây e106b15, sau = HEAD)
| Chỉ tiêu (360 / 390 / 430 / 1280) | Trước | Sau |
|---|---|---|
| Tên liền chữ (77 ký tự) tràn khỏi thẻ | chữ tràn 313–436px ngoài thẻ (bị cắt cụt) ở cả 4 cỡ | 0 |
| Tên ≤ 2 dòng (tên 2 / 4 dòng, liền chữ) | 3–6 dòng | ≤ 2 dòng |
| Giá cùng độ cao trong hàng | lệch 18–81px | ≤ 2px (lề thanh bậc giá của demo) |
| Thẻ cùng hàng cao bằng nhau | đạt (≤ 1px) | đạt |
| Món không ảnh / ảnh 404 / ảnh dọc / ảnh ngang | đạt (tranh nhóm / cover) | đạt |
| Ô nhóm: tên dài, liền chữ | hàng ô cao 244px (118px ở 1280), thò khỏi màn | ≤ 2 dòng, ô bằng ô "Tất cả", trong màn |
| Tiêu đề nhóm liền chữ + "n món" | tràn 179–249px, "n món" vỡ dòng | không tràn, một dòng |
| Nhóm toàn món hết hàng | còn ô + khối + món | ẩn |
| Nhóm lẫn / nhóm 1 món / thứ tự `nhom_thu_tu` | đạt | đạt |
| 12 nhóm | đạt | đạt (bài khoá) |
Kết quả: trước `68 đạt · 35 hỏng`; sau `103 đạt · 0 hỏng` (Chromium) · `7 đạt · 0 hỏng` (`KHONG_TRINH_DUYET=1`).

## Bảng "chỗ vá → đột biến" (`dot_bien_tay.js`, việc chỉ đổi `src/` nên không có `dot_bien.py`)
| Chỗ vá | Đột biến |
|---|---|
| `boNhomHetHang` + gọi ở `Menu.jsx` | BV-BO-AN-NHOM-HET-HANG-O-MENU · VS-AN-NHOM-NULL-LA-HET-HANG · VS-AN-NHOM-CHI-BO-MON-HET-HANG |
| `MonO.jsx` nạp `menu_deu.css` | BV-BO-NAP-CSS-CAN-DOI |
| `.prod-name` cắt 2 dòng | BV-BO-CAT-TEN-2-DONG |
| `.prod-name` chừa 2 dòng (giá cùng hàng) | VS-DAY-GIA-LECH-HANG-BO-CHO-2-DONG |
| bẻ chữ liền (`overflow-wrap`) | VS-TEN-LIEN-CHU-NOI-COT-LUOI |
| `.ct b` cắt 2 dòng | BV-BO-CAT-TEN-O-NHOM |
| `.cat-title span` một dòng | VS-SO-MON-TIEU-DE-VO-DONG |
Kết quả: `node viec/KH-MENU-DEU-1/dot_bien_tay.js --trinh-duyet` → "TẤT CẢ ĐỘT BIẾN BỊ BẮT" (9/9).

## Bài cũ
- Không sửa bài cũ; bài mới `thu_KHMENUDEU1.js` tự đè đường `/menu` + ảnh POS của POS giả `thu_KHMUA1b.js` (không đụng bài đó). Không dùng `## Bài thử cũ sửa`.

## Khoá /admin (A4)
- Không thêm chữ / ảnh / nút / khối mới cho khách → không thêm khoá danh mục; không có chữ cứng mới (K10 chỉ giảm).

## Ghi chú
- Ảnh trước / sau 360 · 390 · 430 · 1280: `so_anh/truoc`, `so_anh/sau`; đối chiếu: `doi_chieu_demo.md`.
- Agent phụ soát kế hoạch (4 câu): trong Phạm vi; đường song song đã rà (`TracNghiemKetQua` dùng chung MonO, `.ct` / `.cat-title` chỉ ở Menu). Đã ghi các điểm lệch phiếu vào `## Phát hiện`.
