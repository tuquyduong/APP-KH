# KH-NHU-CAU-2 — Nhu cầu món do quán tự đặt ở POS (tên, ảnh, biểu tượng, thứ tự) + nhãn "Mới" trên thẻ món

<!-- Chat App KH soạn 06.12.2026 20:45. **Sonnet**, việc giao diện thường, KHÔNG chờ duyệt kế hoạch (chủ quán 05.12: chat duyệt thay).
     Nguồn: hợp đồng v37 (NHU-CAU-1) — `thiet_ke/HOP_DONG_API_KH.md` "Ghi chú v37"; thư `TRA_LOI_POS_06122026d.md`; App đã đề nghị đúng tên trường ở thư 06.12.
     Chủ quán 06.12: muốn TỰ đặt tên, thêm / bớt / ẩn / đổi thứ tự nhu cầu và ảnh từng nhu cầu ở POS; chọn CÓ nhãn "Mới" (POS: 7 ngày, chỉnh được).
     Đọc CLAUDE.md §5, §11; `src/noiDung/nhuCau.js` (6 nhu cầu đang viết cứng: ma / ten / anh / bieuTuong), `src/monPos.js` (`NHOM_THEO_MA_POS`, `nhu_cau[]`),
     `src/noiDung/nd/trangChu.js` (danh sách sửa được `home.need`), `src/pages/TrangChu.jsx` (hàng "Chăm sóc theo nhu cầu"), `src/pages/Menu.jsx` + `src/menuLoc.js` (lọc theo nhu cầu),
     `src/components/MonO.jsx` (thẻ món, nhãn nhu cầu), `src/pages/TrangMon.jsx`, demo `thiet_ke/app_kh_demo.html` (khối .need, biểu tượng need-*). -->

## Quyết định (chat chốt 06.12)
1. **Nguồn danh sách = POS** (`GET /menu` cấp ngoài `nhu_cau_ds[] { id, ten, anh, icon, thu_tu }`, đã xếp, chỉ cái đang hiện). Một hàm đọc ở MỘT chỗ (vd `monPos.js`
   `layNhuCauDs(menu)` → `[{ ma: id, ten, anh, icon }]`). Mọi chỗ đang đọc `NHU_CAU` / `NHOM_THEO_MA_POS` (Trang chủ, Menu lọc, nhãn trên thẻ, trang món) đọc từ đây.
2. **Vẽ ô nhu cầu:** có `anh` → ảnh tròn 64px (`object-fit: cover`, đường ảnh như ảnh món v21); không `anh` → biểu tượng theo `icon`; mã lạ → biểu tượng mặc định (chọn một trong 6 có sẵn).
   Bộ biểu tượng App: 6 có sẵn `moon blossom flame sun swirl drop` + VẼ THÊM 3: `leaf` (lá), `heart` (tim), `tea` (tách trà) — SVG cùng nét / cỡ / màu với 6 cái demo (không màu mới — K9).
3. **Rỗng / thiếu:** `nhu_cau_ds` rỗng → ẨN khối "Chăm sóc theo nhu cầu" (không chữ mẫu). POS cũ chưa có trường (`nhu_cau_ds` vắng mặt) → dùng 6 nhu cầu cũ ở `nhuCau.js`
   làm dự phòng (giữ tới khi bỏ được — ghi Phát hiện).
4. **/admin:** tên + ảnh nhu cầu CHUYỂN sang nhóm A (POS): danh sách `home.need` thành mục KHOÁ 🔒 "Lấy từ POS — sửa ở POS › Cài đặt quán › App khách hàng" (chữ tiêu đề khối
   `home.needs` và `hien.home.needs` vẫn sửa được ở /admin). Không còn hai chỗ sửa một thứ.
5. **Nhãn "Mới":** `data[].moi === true` → nhãn nhỏ "Mới" trên thẻ món (Menu, Trang chủ, kết quả trắc nghiệm — mọi chỗ dùng `MonO`) và ở Trang món. Dùng lớp / màu CÓ SẴN trong demo
   (vd kiểu nhãn nhỏ đang dùng cho nhãn nhu cầu / Giờ vàng), không màu mới. Chữ "Mới" là mục danh mục sửa được (`data-nd`). Trường vắng mặt / false → không nhãn.
6. Không đổi bố cục thẻ của KH-MENU-DEU-1 (thẻ cùng hàng vẫn cao bằng nhau khi có / không nhãn "Mới").

## Nghiệm thu
- A1 POS giả có `nhu_cau_ds` 7 mục (thứ tự đảo, 1 mục có `anh`, 1 mục `icon: "tea"`, 1 mục `icon: "laxa"`) → Trang chủ đúng thứ tự, đúng tên, ảnh / biểu tượng đúng; lọc Menu theo nhu cầu mới chạy.
- A2 Món có `nhu_cau: ["nc_ab12cd34"]` hiện đúng nhãn nhu cầu mới; mã không có trong `nhu_cau_ds` → bỏ qua (không nhãn trống).
- A3 `nhu_cau_ds: []` → khối ẩn; trường vắng → 6 nhu cầu cũ.
- A4 `moi: true` → nhãn "Mới" ở thẻ (360 / 390 / 430 / 1280) + Trang món; thẻ cùng hàng cao bằng nhau.
- A5 /admin: `home.need` hiện 🔒 có chỉ đường; chữ "Mới" sửa được, tới được ở /admin (Đi tới màn → Chữ của màn này / Tìm chữ).
- A6 `canTuPos.js`: thêm mục `nhu_cau_ds` (GET /menu) và `data[].moi` — co:true (hợp đồng v37), viec_pos NHU-CAU-1; `/kiemkhop` không lỗi.

## Kiểm
- K1 Bài mới `cong_cu/thu_KHNHUCAU2.js` (hàm thuần + Chromium): đỏ trên gốc, xanh sau. Bài cũ khoá 6 nhu cầu cứng → sửa, ghi `## Bài thử cũ sửa`.
- K2 `dot_bien_tay.js` ≥ 4 (bỏ thứ tự POS · bỏ ẩn khi rỗng · ảnh không ưu tiên hơn icon · nhãn Mới khi moi false).
- K3 So ảnh demo ↔ App (Trang chủ khối nhu cầu, thẻ món có nhãn Mới) 360 / 390 / 430 → `viec/KH-NHU-CAU-2/so_anh/` + `doi_chieu_demo.md`.
- K4 `npm test`, `--day-du`, cổng `tinh` + `chay` (`KHONG_TRINH_DUYET=1`); `HEAD ĐÃ KIỂM`.
- K5 Thử tay: POS › Cài đặt quán › App khách hàng: đổi tên một nhu cầu + đổi thứ tự → App (kéo tải lại / đợi ~5 phút) thấy đổi; thêm món mới → thẻ có nhãn "Mới".

## Phạm vi
- viec/KH-NHU-CAU-2/**
- src/noiDung/nhuCau.js
- src/monPos.js
- src/menuLoc.js
- src/pages/TrangChu.jsx
- src/pages/Menu.jsx
- src/pages/TrangMon.jsx
- src/components/MonO.jsx
- src/components/*.jsx
- src/giaoDien/*.css
- src/noiDung/nd/*.js
- src/noiDung/manNhom.js
- src/kiemKhop/canTuPos.js
- src/pages/KiemKhop.jsx
- cong_cu/thu_KHNHUCAU2.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Bài thử cũ sửa
- cong_cu/thu_KHMUA1.js — chữ cảnh báo món hết hàng ở giỏ đổi "Hết hàng" → "Đã bán hết" (bổ sung chủ quán 06.12); chỉ khác ở phần Chromium.
- cong_cu/thu_KHTOPPING1.js — như trên (dòng giỏ báo "Đã bán hết" của món; topping vẫn "Hết <tên>"); chỉ khác ở phần Chromium.
- cong_cu/thu_KHMENUDEU1.js — bỏ luật ẩn nhóm hết hàng (bổ sung 06.12): ca ẩn nhóm → ca "nhóm toàn món hết vẫn hiện, thẻ mờ".
- cong_cu/thu_KHND2.js — nhu cầu của món / lọc đọc theo danh sách + MÃ của POS (v37), không theo bảng tên cứng.
- cong_cu/thu_KHND3a.js — home.need thành mục khoá (POS): ca danh sách sửa được chuyển sang danh sách còn lại (tnl.khiHau).
- cong_cu/thu_KHND3b.js — MonO / TrangMon / Menu đọc nhu cầu của POS, chữ hết hàng mặc định "Đã bán hết".
- cong_cu/thu_KHUI2.js — lọc nhu cầu theo mã POS.
- cong_cu/thu_KHADMIN1.js — ca ảnh trong danh sách không còn dùng home.need (đã sang POS).
- cong_cu/thu_KHMUA1b.js — ngoại lệ NHU-CAU-1 của ca "mục /menu không còn moi" (hợp đồng v37).

## Ngân sách
~150 dòng + 3 biểu tượng SVG + ~200 dòng thử. **Phương án đơn giản nhất đã xét:** một hàm đọc danh sách POS, các màn đọc qua hàm đó; nhãn Mới một chỗ trong `MonO`.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa `src/api.js`, `index.html`, `public/**`, `thiet_ke/**`, `tu_chay/**`, `kiem_tra_truoc_khi_giao.js`, `src/khungNhin.js`; không sửa kho POS / iPhone.
- Không đụng trắc nghiệm thể trạng (`the_chat`, `src/tracNghiem.js`). Màu / phông chỉ trong demo (K9).
- Chỉ push `git push -u origin viec/KH-NHU-CAU-2`. Không đụng `main`, không merge, không tạo PR.

## Bổ sung trước khi chạy (chủ quán 06.12 22:16) — món hết hàng: LÀM MỜ + "Đã bán hết", KHÔNG ẩn
Chủ quán: "món nào hết hàng thay vì ẩn thì làm mờ và có chữ 'Đã bán hết'".
1. **Bỏ luật ẩn nhóm** của KH-MENU-DEU-1 (`src/menuLoc.js` — hàm bỏ món của nhóm không còn món bán): nhóm toàn món hết hàng VẪN hiện ô nhóm + khối như nhóm thường.
   Sửa bài `cong_cu/thu_KHMENUDEU1.js` ca ẩn nhóm → ca "nhóm toàn món hết vẫn hiện, mọi thẻ mờ" (ghi `## Bài thử cũ sửa`).
2. **Thẻ món hết hàng** (`con_hang === false`, mọi chỗ dùng `MonO` + Trang món): CẢ THẺ mờ (dùng `opacity`, không màu mới — K9) + nhãn trên ảnh giữ khuôn `.stock-out` của demo
   với chữ mặc định **"Đã bán hết"** (đổi `macDinh` của `mon.hetHang`; nút Trang món `mon.nutHet` → "Đã bán hết"; giỏ `gio.hetHang` → "Đã bán hết"). Chữ vẫn sửa được ở /admin.
   Thẻ vẫn bấm vào xem được (Trang món), chỉ không thêm vào giỏ (như hiện tại). Thứ tự món giữ nguyên như POS.
3. Thêm nghiệm thu: A7 nhóm toàn món hết → hiện, thẻ mờ + "Đã bán hết" (360 / 390 / 430 / 1280; thẻ cùng hàng vẫn cao bằng nhau); món hết trong nhóm còn bán → mờ, không ẩn.
   Thêm đột biến: "ẩn lại nhóm hết hàng" · "bỏ mờ thẻ hết".
4. Phạm vi thêm: `cong_cu/thu_KHMENUDEU1.js` (đã có `cong_cu/thu_*.js`).
