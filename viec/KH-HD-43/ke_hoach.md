# KH-HD-43 — kế hoạch

Trường POS dùng: ĐÚNG danh sách đầu phiếu (thư POS 07.12 18:30, hợp đồng v43 chưa gộp): `/menu` `nhom_ds[] { ma, ten, anh, thu_tu }`, `o_co_dinh { tat_ca, nap, the }`;
`/hang[].anh`, `/goi-nap[].anh`, `/qua[].anh`; `GET /quan` (không token) `{ ten, dia_chi, dien_thoai, zalo, email }`. Không đoán thêm.

## 1. Một hàm ảnh POS dùng chung (A1–A4)
- A (chọn): `duongAnhMon(x, goc)` ĐÃ tổng quát — nhận MỌI bản ghi có `anh` tương đối "/…" (món, nhu cầu v37). Dùng lại nó cho nhóm, ô cố định (`{ anh: o.tat_ca }`), hạng, gói, quà.
  Thêm ở `src/components/MonO.jsx` (chỗ đang giữ `ANH_HONG` của ảnh món) một hook `dungAnhPos(duong)` → `[url còn dùng được, báo lỗi]` + thành phần `AnhPos({ duong, thay, s, lop, dau })`
  ("có ảnh thì ảnh, lỗi / trống thì `thay` = biểu tượng cũ"); `AnhMon` viết lại bằng `AnhPos` (DOM y hệt). ~25 dòng.
- B: mỗi màn tự `<img onError>` + state riêng (như TrangChu need) — 5 bản chép, ~40 dòng, lệch luật "một quy tắc một chỗ" → bỏ.

## 2. Menu (A1, A2) — `src/menuLoc.js`, `src/pages/Menu.jsx`
- `anhNhomPos(dl, goc)` (menuLoc): `nhom_ds` → `nhom: Map(ma → url)`, `thuTu: Map(ma → thu_tu)`; `o_co_dinh` → `tatCa / nap / the` (url hoặc ""). POS cũ (vắng trường) → Map rỗng, "" → như hôm nay.
- `thuTuNhom(m, bangThuTu)` / `nhomTheoTen(ds, bangThuTu)`: `nhom_thu_tu` của món THẮNG; chỉ món thiếu số mới lấy `nhom_ds[].thu_tu` theo mã (A1). Không tham số → y như cũ.
- Menu: mỗi ô (`oChon`) mang `anh`; ô nhóm, ô thu nhỏ, tiêu đề nhóm (kể cả tiêu đề Thẻ / Nạp) vẽ `AnhPos` với `thay` = biểu tượng cũ. Ô Topping: Menu KHÔNG có ô riêng — nhóm `topping`
  là nhóm POS thường nên tự nhận ảnh nhóm `topping` (A2 "nếu có").
- Ảnh ô / tiêu đề dùng lớp `pimg` của demo (tròn, viền vàng — cùng khuôn ảnh món tròn), cỡ = cỡ biểu tượng cũ (34 / 26 / 22). Không CSS mới.

## 3. Thẻ hạng (A3) — `src/theHoiVien.js`, `src/components/TheHoiVien.jsx`, `src/pages/UuDai.jsx`
- `anhHang(hang, dsHang, goc)` (thuần): `hang.anh` nếu bản ghi có (Menu, Hạng thành viên đưa bản /hang) → không thì tìm trong /hang theo `id`, rồi theo `ten` (thẻ ở Theo dõi đơn chỉ có tên).
- `TheHoiVienChung`: có ảnh → lớp `co-anh` + `<img class="thv-anh">` phủ kín (object-fit: cover, bo góc của thẻ — `overflow:hidden` sẵn có), ẩn vân / hoa văn / lấp lánh;
  chữ App (tên hạng, hội viên, hạn, giá) vẫn đè lên như thẻ hiện nay — **lựa chọn: ảnh chỉ làm NỀN** (ảnh của quán có chữ in sẵn thì chủ quán dùng ảnh nền trơn; ghi ở doi_chieu_demo).
  Ảnh lỗi → về đúng thẻ tô màu cũ (hook báo lỗi bỏ lớp `co-anh`). Cỡ nhỏ (mini / vừa) cũng dùng ảnh.
- UuDai truyền thêm `id` vào thẻ. CSS mới: `src/giaoDien/anh_pos.css` (chỉ hình học, không màu).
- Trang chủ (khối `tier-card`, không phải TheHoiVien) và Tài khoản (không có thẻ) nằm NGOÀI phạm vi / không có thẻ → ghi Câu hỏi.

## 4. Gói nạp, quà (A4) — `src/pages/ViTien.jsx`, `src/pages/Menu.jsx`, `src/pages/DoiQua.jsx`
- `goiNapDs` / `docKhoQua` (viTien.js, doiQua.js — ngoài phạm vi) bỏ `anh` → màn tra ảnh từ bản POS thô theo `ma` / `id` bằng hàm `anhTheoMa(ds, truong, gt, goc)` (menuLoc, ~4 dòng).
- Gói: ảnh 40 px bo góc trước chữ (`vt-goi-anh` trong anh_pos.css) ở bảng chọn gói (Ví) và nhóm Nạp (Menu); không ảnh → không chèn gì (DOM y cũ).
- Quà: `.dq-the .ic` đã có luật `img` phủ kín (doi_qua.css) → `AnhPos` không lớp, `thay` = huy hiệu cũ.

## 5. Thông tin quán (A5) — `src/api.js`, `src/noiDung/lienHe.js`, `src/pages/HoTro.jsx`, `src/pages/TaiKhoan.jsx`, `src/App.jsx`
- api: `layQuan = () => goi('GET', '/quan')`; `'/quan'` vào `CUA_CONG_KHAI` (không token). KHÔNG thêm vào `CUA_NGAM` (thu_KHNHANH2 giữ đúng danh sách) — gọi trong `ngam()`.
- lienHe.js (MỘT chỗ): `docQuan(dl)` thuần; `khoQuan` (kho nhỏ, nạp từ bản lưu `kh_quan` lúc mở — dữ liệu công khai của quán như `kh_menu`, không phải dữ liệu khách nên KHÔNG vào luuMay);
  `napQuan()` gọi khi mở App (App.jsx), lỗi → giữ bản đang có. `LIEN_HE.<x>` = giá trị POS nếu khác rỗng, không thì /admin. `dauLienHe(x)` → `ndDau('ht.pos')` (🔒 "POS › Cài đặt quán") khi
  POS đang trả, `ndDau('ht.<x>')` khi không. `dungQuan()` để HoTro / TaiKhoan / App vẽ lại khi /quan về.
- B (bỏ): đổi `nd.js` / `CheDoSua.jsx` để danh sách "Chữ của màn này" tự khoá `ht.dienThoai` — ngoài phạm vi; bút trên màn đã 🔒 đúng → ghi Câu hỏi.

## 6. A6, A7
- `DA_HEN_POS = ['GET /quan']` (kiem_tra — commit riêng, ghi lý do). canTuPos: 5 mục `co: false, viec_pos: 'ANH-APP-1'` (trường mới trên cửa có sẵn thì `moi: true`). KiemKhop: thêm `'GET /quan': layQuan` vào GOI (chat chỉ cần lật `co`).
- POS giả: trả trường mới (mặc định ảnh `null`, `/quan` trống); công tắc `tinh.anhV43` (có ảnh thật + số / địa chỉ quán) và `tinh.v42` (POS cũ: không trường mới, `/quan` 404); phục vụ ảnh `/api/pos/anh-app/*`.
- Danh mục: `menu.nhom.anh` (Menu), `the.thv.anh` (khối thẻ), `vt.goi.anh` (Bảng chọn gói nạp), `dq.anh` (Kho quà), `ht.pos` (Hỗ trợ) — đều mục khoá `pos`, nhóm `man` có sẵn ở manNhom (tới được ở /admin).
- Bài cũ có thể đỏ: `thu_KHMUA1b.js:51` chặn mục `moi` trên `GET /menu` ngoài danh sách việc → thêm `'ANH-APP-1'` (ghi `## Bài thử cũ sửa`).

## Ca thử (cong_cu/thu_KHHD43.js) ↔ nghiệm thu
| Nghiệm thu | Ca thuần (KHONG_TRINH_DUYET=1) | Ca Chromium |
|---|---|---|
| A1 | anhNhomPos có / null / sai dạng / POS cũ; nhomTheoTen: `nhom_thu_tu` thắng, thiếu → `nhom_ds.thu_tu`, không tham số y cũ; Menu đọc qua AnhPos | ô nhóm + tiêu đề nhóm có `<img>` đúng URL; ảnh 404 → biểu tượng cũ; v42 → không `<img>` |
| A2 | o_co_dinh → tatCa/nap/the; null → "" | ô Tất cả / Nạp / Thẻ có ảnh; null → biểu tượng cũ; nhóm `topping` có ảnh |
| A3 | anhHang theo anh / id / ten / không có | thẻ Ưu đãi + Menu có `.thv-anh`, lớp `co-anh`; 404 → thẻ màu cũ; v42 → như cũ |
| A4 | anhTheoMa | gói (Ví, Menu) + quà có ảnh; null → như cũ |
| A5 | docQuan; LIEN_HE: POS thắng, null → /admin; dauLienHe khoá / không; lỗi mạng giữ bản lưu; api CUA_CONG_KHAI | Hỗ trợ hiện số POS, `data-nd="ht.pos"` khoá; POS null → số /admin; /quan 404 → /admin, không vỡ; không gửi token |
| A6 | DA_HEN_POS có 'GET /quan'; canTuPos 5 mục; pos_gia có trường + công tắc | — |
| A7 | 5 khoá mới trong danh mục, khoá `pos`, `man` có trong manNhom | ảnh mang `data-nd-khoa="pos"` |
| K5 | không tham số → y cũ | v42: Menu / Ưu đãi / Ví / Đổi quà / Hỗ trợ: không `<img>` mới, không lỗi JS; so ảnh trước/sau (ảnh ở so_anh/) |
Đường song song: menu lưu trên máy (`kh_menu`, menuLuu.js — ngoài phạm vi) KHÔNG giữ `nhom_ds` → mở máy mất mạng hiện biểu tượng cũ tới khi /menu về (ghi Phát hiện).
