# KH-IOS-WEB-3 — kế hoạch

## Phương án
| Phần | A (chọn) | B | 
|---|---|---|
| Hàm thuần | 1 tệp mới `src/chuyenDuLieu.js` (~75 dòng): `KHOA_CHUYEN`, `taoTepDuLieu`, `docTepDuLieu`, `ghiDuLieu`, `trongAppIphone` (tạm), `tenTep`; `luuMay.js` chỉ thêm `export` cho `KHOA_DU_LIEU` (để bài thử chứng minh `KHOA_CHUYEN ⊆ KHOA_DU_LIEU`, tức Đăng xuất xoá hết thứ đã xuất) | thêm hàm vào `luuMay.js` (>500 dòng rủi ro, đổi luật xoá) — loại |
| Màn | 1 component `src/components/DuLieuMay.jsx` (~80 dòng: hai dòng menu + bảng xác nhận lưu + bảng xác nhận nhập, dùng `BangNoi` / `HoiXoa` và lớp CSS có sẵn) + 1 dòng gắn vào `TaiKhoan.jsx` | viết thẳng vào `TaiKhoan.jsx` — loại (TaiKhoan còn WEB-1 sửa chung, giữ dòng sửa tối thiểu) |
| Chữ | `src/noiDung/nd/duLieuMay.js` (~35 mục) + 1 dòng ở `nd/index.js` | — |
| Bài thử | `cong_cu/thu_KHIOSWEB3.js` (~250 dòng): thuần + Chromium | — |
Ước lượng app ~160 dòng + chữ ~35 dòng; thử ~280. Trong ngân sách ×1,5 (chữ danh mục tính riêng, như các việc trước).

## Ca thử ↔ nghiệm thu
- A1: khoá cấm không bao giờ có trong tệp (gieo cả `kh_token`, `kh_sdt_may`, `kh_gio`, `kh_don_gui`, `kh_chu`, `kh_gia_han`, `kh_tom_tat`, `kh_dung_vi`); `dau_vet` = `dauVet(sdt)`, không chứa số thô; `loai`, `phien_ban`, `ngay`.
- A2: không JSON / `loai` sai → `TEP_LA`; `phien_ban` 2 → `TEP_MOI_HON`; dấu vết khác → `KHAC_KHACH`; chưa đăng nhập (sdt rỗng) → `KHAC_KHACH`; > 2 MB → `TEP_LON`; khoá lạ bỏ qua; giá trị không phải chuỗi JSON → bỏ khoá.
- A3: ghi đúng khoá, trả số khoá; không ghi khoá lạ; kho chặn không vỡ và không đếm khoá chưa ghi. Vòng tròn: lưu → xoá máy → nhập → giống từng byte.
- B1–B4 (Chromium + nguồn): chưa đăng nhập không thấy mục; đăng nhập → bảng xác nhận (có câu cảnh báo) → tải tệp tên `TQD-du-lieu-<ngày>.json`, nội dung đúng → Đăng xuất (xoá) → đăng nhập lại → nhập → Kế hoạch hiện lại; khách KHÁC nhập → từ chối, không ghi gì; danh mục chữ qua `kiemDanhMuc`, mọi chữ của màn từ `nd()`.
- C2: K1/K2/K2c/K6/K12 nằm trong `npm test`.
- C3 đột biến tay ≥ 6 (dot_bien.py): token vào tệp · bỏ kiểm dấu vết · nhập khi chưa đăng nhập · ghi khoá lạ · bỏ bảng xác nhận lưu · bỏ giới hạn 2 MB.
Luồng hợp lệ không bị chặn (K5): cùng khách nhập tệp của chính mình → ghi; tệp thiếu một số khoá → ghi các khoá có; kho chặn → báo không lưu được, không báo "đã lưu".
Đường song song: Đăng xuất xoá `KHOA_DU_LIEU` (đã gồm 3 khoá chuyển) · `doiKhach` khi tải lại: cùng khách giữ dữ liệu vừa nhập.

## Bổ sung sau soát kế hoạch (agent phụ)
- `dot_bien.py` đặt ở `viec/KH-IOS-WEB-3/dot_bien.py` (trong Phạm vi `viec/KH-IOS-WEB-3/**`); việc đổi `src/` nên cần đột biến VS- và BV-.
- Nhập xong: `location.reload()` (trang giữ bản cũ trong bộ nhớ: `dungKeHoach.js`, `tnGoc` ở `App.jsx`; không tải lại thì ghi đè sau có thể đè bản vừa nhập) — ca Chromium kiểm khoá đúng giá trị sau tải lại.
- `kh_chu` đã có lúc nhập (đăng nhập → `doiKhach` ghi), nên tải lại không rơi vào nhánh `chuaBiet` xoá dữ liệu; ca Chromium "nhập rồi còn sau tải lại" bao.
- B1 ẩn Lưu khi `trongAppIphone()` và B2 nhánh `canShare({ files })`: kiểm bằng nguồn (Chromium Linux không có Web Share, và hàm iPhone là hàm tạm).
- Câu lỗi trên màn: Chromium kiểm KHAC_KHACH, TEP_LA, TEP_LON; TEP_MOI_HON kiểm ở hàm thuần + khoá danh mục.
- `kh_dia_chi_giao`: bộ đọc `dsDiaChiDaGiao` đã cắt tối đa 3 — không thêm giới hạn. Nút "Xoá toàn bộ dữ liệu Kế hoạch" (`xoaKeHoach`) là đường xoá riêng của khách, không đổi.
