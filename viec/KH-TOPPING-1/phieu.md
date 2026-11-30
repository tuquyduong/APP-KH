# KH-TOPPING-1 — Topping + nút ghi chú nhanh theo từng món (hợp đồng v20) + ảnh món của POS (v21) — chép hợp đồng v21

<!-- Chat App KH soạn 29.11.2026. **Opus** ([T] — có tiền: giá hình dung + dòng báo giá), KHÔNG chờ duyệt kế hoạch (thiết kế chủ quán đã duyệt). Hạn 30.11 (khai trương T7 05.12).
     Mở trên main 65954ca (sổ v70) + commit sổ v71 của chat: chép `thiet_ke/HOP_DONG_API_KH.md` = POS v21 (main POS d4f446a9), `viec/KH-TOPPING-1/hop_dong_v21.md` cùng bản byte,
     thư `thiet_ke/trao_doi/YEU_CAU_APPKH_GUI_POS_29112026.md`, ảnh thiết kế `viec/KH-TOPPING-1/anh/`.
     THIẾT KẾ ĐÃ DUYỆT (chủ quán 29.11, trang https://claude.ai/artifact/UutQwkDSG71PQ7jB7knxxZ): Câu 2a · 3a · 4a · 5b · 6a; Câu 1 và Câu 7 BỎ (chốt MỘT ảnh tĩnh / món, ảnh của POS).
     Ảnh đề xuất: `viec/KH-TOPPING-1/anh/de_mon_top.webp` (trang món: topping + ghi chú nhanh), `anh/de_gio.webp` (giỏ). CSS + HTML mẫu topping trong demo:
     `thiet_ke/app_kh_demo.html` dòng 1045–1075 (lớp `tsub tgrid tcard top-head tstep tq`) và dòng ~3450 (khối "Thêm topping") — chép Ý + CSS, KHÔNG chép nguyên.
     Đọc CLAUDE.md §4, §5, §6, §8, §11; hợp đồng v21: dòng `GET /menu`, "Ghi chú v20", "Ghi chú v21", "Đặt đơn (v5)", "Mã lỗi"; thư `thiet_ke/trao_doi/TRA_LOI_POS_28112026.md`. -->

## Vì sao
POS đã gộp TOPPING-1 (v20) và ANH-MON-1 (v21). Khách chưa chọn được topping, chưa bấm được nút ghi chú nhanh quán cài, và App chưa hiện ảnh món của POS
(App vẫn vẽ biểu tượng nhóm). Khai trương T7 05.12 cần đủ ba thứ.

## Quyết định chủ quán (29.11)
- **Không giới hạn số phần topping.** App đọc `topping_toi_da_phan` của POS: số nguyên ≥ 1 → nút + mờ khi đủ; `null` / thiếu / không phải số nguyên dương → KHÔNG giới hạn ở App
  (chặn trên 99 để khỏi tràn). POS hôm nay còn trả 3 — chat App đã xin POS (thư 29.11) cho trả `null` = không giới hạn; App phải chạy đúng cả hai.
- **Câu 2a:** topping `con_hang: false` vẫn hiện, mờ, chữ "Hết hôm nay", không bấm được.
- **Câu 3a:** chạm nút ghi chú nhanh → nút sáng hồng, chữ tự vào ô ghi chú (ghép `", "`); chạm lại → bỏ đúng chữ đó khỏi ô; khách vẫn gõ thêm tự do.
- **Câu 4a:** giỏ hiện topping thành MỘT dòng chữ dưới tên món: `+ Táo đỏ ×2 · Kỳ tử ×1` (không ảnh nhỏ từng topping).
- **Câu 5b:** topping bán riêng (`nhom: "topping"`) hiện **y như một món bình thường** (cùng thẻ `MonO`, cùng cỡ, cùng ảnh của POS) — KHÔNG làm kiểu thẻ nhỏ riêng.
- **Câu 6a:** món không topping, không nút ghi chú → chạm ở Menu vẫn mở trang món như hôm nay (không thêm thẳng vào giỏ).
- **Ảnh món:** MỘT ảnh vuông / món, lấy từ `anh` của POS, dùng ở mọi chỗ (ảnh tĩnh, không ảnh động, không nhiều ảnh, không sửa ảnh ở /admin).

## Nghiệm thu

### A. Đọc dữ liệu (MỘT chỗ — hàm thuần ở `src/menuLoc.js`, giỏ ở `src/gio.js`)
- A1 `toppingCua(mon)` → mảng `{ ma, ten, gia, gia_hang, con_hang }` hợp lệ của món (bỏ phần tử thiếu `ma` / `ten`, `gia` không phải số ≥ 0); không có mảng → `[]`.
  `ghiChuNhanh(mon)` → mảng chữ đã cắt, khác rỗng, bỏ trùng, giữ thứ tự POS. `toiDaPhan(menu)` → số nguyên ≥ 1 hoặc `null` (= không giới hạn) theo "Quyết định" ở trên.
  Nơi giữ `topping_toi_da_phan` (cấp ngoài của `/menu`): đọc cùng chỗ đang đọc `/menu` (`dungMenu.js` / `menuLuu.js`) — máy chọn chỗ gọn nhất, ghi lý do.
- A2 **Dòng giỏ** thêm `topping: [{ ma, so_phan }]` (bỏ khi rỗng). Hai dòng là MỘT khi cùng `ma` + cùng `ghi_chu` + cùng tập topping (so theo `ma` đã xếp, cùng `so_phan`) —
  thứ tự khách bấm không làm thành hai dòng. Đọc giỏ cũ (không `topping`) chạy nguyên. Mọi hàm giỏ (`chuan`, `themMon`, `chenDong`, `boDongDaGui`, khoá React của dòng) dùng
  CÙNG một hàm so dòng. `so_phan` nguyên 1…(giới hạn hoặc 99); một dòng ≤ 10 topping (hợp đồng).
- A3 `GHI_CHU_TOI_DA` 100 → **200** (hợp đồng: `ghi_chu` ≤ 200). Ghép ghi chú nhanh không vượt 200 (đủ chỗ mới thêm; không đủ → không thêm, nút không sáng).
- A4 Giá hình dung (`giaHinhDung`) cộng topping: `Σ (giá topping theo hạng của khách — `gia_hang` như món — × so_phan)` cho MỘT ly, × số ly. Chỉ để hiện trên nút / giỏ;
  giá thật vẫn do báo giá POS (`thanh_tien` dòng = chỉ ly; tiền topping ở `dong[].topping[].thanh_tien`; `tam_tinh` đã gồm). Giờ vàng: không tự giảm topping ở App
  (POS lo) — trừ khi chính mã topping có trong danh sách Giờ vàng thì áp như món.

### B. Gửi POS (`src/datDon.js` — KHÔNG thêm lối fetch, không đổi `api.js`)
- B1 `dongGui`: dòng món có topping → `{ ma, so_luong, ghi_chu?, topping: [{ ma, so_phan }] }`; không topping → giữ y như hôm nay (không gửi `topping: []`).
- B2 Đọc báo giá / đơn: giữ `dong[].topping[] { ma, ten, so_phan, don_gia, thanh_tien }` và `don.mon[].topping[]` (đơn đã trả). Thiếu / sai dạng → coi như không topping.
- B3 Lỗi mới `TOPPING_KHONG_CHO_MON`, `TOPPING_SO_PHAN`, `TOPPING_KHONG_BAN_RIENG` → chữ ở danh mục (khoá `loi.*`, `src/dinhDang.js` `LOI_DU_PHONG` + `src/noiDung/nd/*.js`);
  POS gửi `error` thì hiện nguyên `error` như mọi mã. `HET_HANG` kèm `ma` là MÃ TOPPING → đánh dấu mọi dòng giỏ có topping đó (xem C4), không đánh nhầm dòng món cùng mã.
- B4 "Đặt lại" đơn cũ (`datDon.js` ~dòng 324): mang theo topping của dòng nếu mã topping còn trong `toppingCua(món)` hôm nay; topping không còn → bỏ topping đó, vẫn thêm ly.

### C. Màn (theo ảnh đã duyệt; CSS mới chép Ý từ demo 1045–1075, đặt ở `src/giaoDien/topping.css` (tệp mới, nhập 1 lần), màu CHỈ biến bảng demo — K9)
- C1 **Trang món** (`TrangMon.jsx`) khi món có topping: khối "Thêm topping" (`top-head`: tiêu đề + dòng phụ; góc phải `N phần · +X đ` khi đã chọn), lưới 3 cột thẻ topping:
  tên + `+giá` (giá theo hạng như món). Chạm thẻ chưa chọn → 1 phần, thẻ sáng + số `×N`; dưới thẻ đã chọn có `− giá +` (`tstep`); − về 0 → bỏ chọn. Đủ giới hạn → + mờ.
  `con_hang: false` → thẻ mờ, chữ "Hết hôm nay", không bấm (Câu 2a). Ảnh thẻ topping: món `nhom: "topping"` trên `/menu` có CÙNG `ten` (đã cắt, không phân biệt hoa thường)
  và có `anh` → dùng ảnh đó; không thì biểu tượng nhóm topping (`bieuTuongNhom`). Món không có topping → không có khối này.
- C2 **Nút ghi chú nhanh** (Câu 3a): hàng nút (`pf-chips` sẵn có hoặc lớp mới ở `topping.css`) ngay trên ô "Ghi chú cho quán"; trạng thái nút suy ra từ chữ trong ô (khách gõ
  xoá tay chữ đó thì nút tự tắt). Món không có `ghi_chu_nhanh` → như hôm nay (chỉ ô gõ).
- C3 Nút "Thêm vào giỏ" hiện giá hình dung đã cộng topping × số ly (A4). Thêm vào giỏ → dòng có `topping`; cùng món khác topping = dòng mới.
- C4 **Giỏ** (`GioHang.jsx`, Câu 4a): dưới tên món một dòng `+ Táo đỏ ×2 · Kỳ tử ×1` (tên lấy từ `toppingCua` của món; mã không còn → bỏ khỏi dòng hiển thị VÀ khỏi dòng
  giỏ, kèm chữ nhắc một lần), rồi ghi chú trong ngoặc kép như hôm nay. Topping hết (`con_hang: false` trên `/menu`, hoặc POS báo `HET_HANG` mã topping) → dòng báo đỏ
  "Hết <tên topping>" + nút nhỏ "Bỏ topping này" (gộp với dòng giống hệt nếu có); dòng còn lỗi thì không cho thanh toán (`duocThanhToan`), y như món hết.
- C5 **Thanh toán** (`ThanhToan.jsx`), **Theo dõi đơn** / **Lịch sử đơn** / **hoá đơn khách** (`TheoDoiDon.jsx`, `Don.jsx`, `HoaDonKhach.jsx` — chỗ nào đang liệt kê món):
  dòng topping hiện dưới ly, thụt vào: `+ Táo đỏ ×2   12.000đ` (số tiền = `thanh_tien` POS). Không tự cộng / trừ ở App. `so_mon` không đếm topping.
- C6 **Ảnh món của POS (v21)** — `AnhMon` (`MonO.jsx`) là MỘT chỗ duy nhất:
  - đường dẫn: `anh` là chuỗi bắt đầu `/` và KHÔNG bắt đầu `//`, không chứa `\`, không có `:` trước dấu `/` đầu → URL = gốc của `VITE_POS_API` (đã bỏ `/` cuối) + `anh`
    (hàm thuần `duongAnhMon(mon)` ở `menuLoc.js`, cạnh `ghepDiaChi` của `dinhDang.js`). Sai dạng / `null` → không ảnh. KHÔNG tự ghép `/api/pos/products/anh/...`.
  - thứ tự: ảnh POS → ảnh nội dung App cũ (`noiDungMon(MON).anh`, giữ cho món chưa có ảnh POS) → biểu tượng nhóm (như hôm nay).
  - ô ảnh lớn (Menu `prod-img`, Trang món `detail-hero`, Giỏ `cart-thumb`): ảnh PHỦ kín ô, `object-fit: cover; object-position: center` (ảnh vuông bị cắt trên / dưới
    ở ô ngang — chủ quán đã làm ảnh theo vùng an toàn), `loading="lazy"`, `decoding="async"`, `alt` = tên món, nhãn Giờ vàng / "Hết hàng" / vòng `ring` vẫn nằm trên ảnh.
    Ô nhỏ (`ds-p` 30px ở Tiện ích / Kế hoạch): ảnh vuông bo tròn cùng cỡ.
  - ảnh lỗi (`onError`, 404 `ANH_KHONG_CO`) → biểu tượng nhóm, không nhấp nháy lại (nhớ mã lỗi trong lượt chạy).
  - Trang món: MỘT ảnh (không trượt, không chấm, không phim).
  - `public/sw.js` KHÔNG đổi (ảnh khác nguồn đã bị sw bỏ qua — kiểm lại và ghi vào `trang_thai.md`).
- C7 Topping bán riêng (Câu 5b): món `nhom: "topping"` hiện y như món thường ở Menu / Trang món / Giỏ (đã có từ KH-NHOM-1) — chỉ kiểm bằng ca thử, không làm giao diện riêng.
- C8 `src/kiemKhop/canTuPos.js`: dòng `topping` → `cua: 'GET /menu'`, `co: true`, `truong: ['data[].topping', 'data[].ghi_chu_nhanh', 'topping_toi_da_phan']`, `moi: true`;
  `menu_sp` giữ `data[].anh`. Trang /kiemkhop + `thu_KHKHOP1` xanh.
- C9 Danh mục nội dung (`src/noiDung/nd/menu.js`, `donHang.js`): mọi chữ mới là mục danh mục (sửa được ở /admin): tiêu đề / dòng phụ "Thêm topping", "N phần · +X",
  "Hết hôm nay", "Bỏ topping này", "Hết {ten}", 3 mã lỗi mới, chữ nhắc topping không còn. Mục `menu.mon` sửa mô tả nguồn thành "POS › Sản phẩm (ảnh, topping, ghi chú nhanh)".
  Không chữ cứng (K-no_chu_cung).

### D. Kiểm
- D1 Bài MỚI `cong_cu/thu_KHTOPPING1.js` (chạy cả `KHONG_TRINH_DUYET=1`; khuôn `thu_KHNHOM1.js`, POS giả theo hợp đồng v21):
  - hàm thuần: `toppingCua` / `ghiChuNhanh` / `toiDaPhan` (3 · null · 0 · "3" · 1.5 · thiếu) · so dòng giỏ (khác thứ tự = một dòng; khác `so_phan` = hai dòng; giỏ cũ) ·
    `dongGui` (có / không topping) · `giaHinhDung` có topping + giá hạng · ghép ghi chú nhanh (thêm / bỏ / chạm 200) · `duongAnhMon` (`/api/pos/...` đúng; `null`; `//x.com/a`;
    `https://x.com/a`; `javascript:`; `/a\b`; chuỗi rỗng);
  - Chromium 360 · 390 · 430: trang món có 6 topping (1 hết, giới hạn 3 rồi `null`) → chọn 2 loại, ×3, + mờ khi đủ (giới hạn 3) và không mờ khi `null`; thẻ hết mờ không bấm;
    nút ghi chú nhanh bật / tắt đúng chữ trong ô; nút "Thêm vào giỏ" đúng tiền; giỏ có 2 dòng cùng món khác topping + một dòng chữ topping; POS giả trả `HET_HANG` mã topping →
    đúng dòng đỏ, "Bỏ topping này" chạy; báo giá có `topping[]` → Thanh toán hiện dòng topping + tiền POS; thân `POST /don` chứa `topping` đúng; xem đơn có topping;
    "Đặt lại" mang topping; món `nhom: "topping"` hiện như món thường; ảnh POS hiện ở Menu / Trang món / Giỏ (POS giả phục vụ ảnh), ảnh 404 → biểu tượng; POS cũ (v19, không
    topping, `anh: null`) → y như hôm nay. Đỏ trên gốc (ca thuần + ca màn).
- D2 Bài CŨ đổi có chủ đích (vd khoá dòng giỏ, `GHI_CHU_TOI_DA`, ảnh món) → sửa thẳng đúng ca, ghi rõ trong `trang_thai.md` bài nào, vì sao. KHÔNG dùng `## Bài thử cũ sửa`.
- D3 Đột biến tay (`viec/KH-TOPPING-1/dot_bien_tay.js`) ≥ 8, mỗi cái ĐỎ: so dòng theo thứ tự bấm · gửi `topping: []` · bỏ topping khi đặt lại · giới hạn cứng 3 khi `null` ·
  thẻ hết vẫn bấm được · giá hình dung quên × số ly · `HET_HANG` topping đánh dấu dòng theo mã món · ảnh nhận `//x.com` · ảnh lỗi không về biểu tượng · ghép ghi chú vượt 200.
- D4 Ảnh 390 trước / sau → `viec/KH-TOPPING-1/so_anh/` (Trang món có topping + ghi chú nhanh, Giỏ 2 dòng, Thanh toán, Menu có ảnh POS); đặt cạnh `anh/de_mon_top.webp`,
  `anh/de_gio.webp` — khác ảnh đề xuất chỗ nào thì ghi lý do. Soát cuối so ảnh `LUU_ANH_DIR` gốc ↔ nhánh: màn KHÔNG liên quan không đổi.
- D5 `npm test`, `--day-du`, cổng `tinh` + `chay` (`KHONG_TRINH_DUYET=1`) ĐẠT; K8 / K9 / K10 không tăng; `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>` (đầu dòng) TRƯỚC `/ra-soat`.
- D6 Chủ quán thử tay sau gộp (POS thật): cài 1 topping thật cho 1 món + 2 nút ghi chú nhanh + 1 ảnh món → App: chọn topping ×2, bấm "Ít đá", đặt đơn QR nhỏ → quầy thấy
  đúng topping + ghi chú; ảnh món hiện ở Menu / Trang món / Giỏ.

## Phạm vi
- viec/KH-TOPPING-1/**
- src/menuLoc.js
- src/gio.js
- src/datDon.js
- src/dinhDang.js
- src/dungMenu.js
- src/menuLuu.js
- src/App.jsx
- src/kiemKhop/canTuPos.js
- src/pages/TrangMon.jsx
- src/pages/GioHang.jsx
- src/pages/ThanhToan.jsx
- src/pages/TheoDoiDon.jsx
- src/pages/Don.jsx
- src/pages/Menu.jsx
- src/components/MonO.jsx
- src/components/HoaDonKhach.jsx
- src/giaoDien/topping.css
- src/main.jsx
- src/noiDung/nd/menu.js
- src/noiDung/nd/donHang.js
- src/noiDung/nd/khungChung.js
- cong_cu/thu_KHTOPPING1.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~260 dòng app (đọc dữ liệu + so dòng ~50, gửi / đọc báo giá ~30, trang món ~80, giỏ ~40, thanh toán / đơn ~35, ảnh ~25) + ~60 dòng CSS + ~400 dòng thử.
**Phương án đơn giản nhất đã xét:** dữ liệu topping + so dòng + đường ảnh là hàm thuần ở `menuLoc.js` / `gio.js`; MỘT `AnhMon` cho mọi ô ảnh; không thêm lượt hỏi POS,
không thêm trạng thái toàn cục (topping đang chọn là state của Trang món). Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa `src/api.js` (không thêm lối fetch — ảnh dùng `<img>`), `public/sw.js`, `src/duLieuKhach.js`, `src/doiQua.js`, `thiet_ke/**`, `tu_chay/`, `.claude/`, `.github/`,
  `cong_cu/ha_no_chu.js`, `kiem_tra_truoc_khi_giao.js`, `TIEN_DO_APPKH.json`, `LUAT_XAY_APP.md`, `CLAUDE.md`. Không thêm màu ngoài bảng demo (K9).
- KHÔNG làm: nhiều ảnh / trượt ảnh / ảnh động / sửa ảnh món ở /admin; thẻ topping nhỏ riêng ở Menu (Câu 5b); combo; cỡ ly / mức đường; giao Ahamove; KH-SUA-2; KH-DOI-2.
- KHÔNG tự tính tiền thật ở App (chỉ giá hình dung); không gửi giá topping lên POS.
- Chỉ push `git push -u origin viec/KH-TOPPING-1`. Không đụng `main`, không merge, không tạo PR.
