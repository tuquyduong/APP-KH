# KH-GOOGLE-1 — kế hoạch

Đã đọc (có dòng): `viec/KH-GOOGLE-1/phieu.md`; `thiet_ke/HOP_DONG_API_KH.md:57-59` (3 cửa), `:62-68` (ghi chú v29), `:561-563` (khối máy đọc); `src/pages/TaiKhoan.jsx` (71 dòng, `TrangTai` bọc thẻ tên → mọi thứ trong đó chỉ dựng khi đã có phiên);
`src/api.js:100-150` (mọi cửa qua `goi`; 401 → `khiHetPhien`); `src/kiemKhop/canTuPos.js:62-65` (mục cũ `danh_gia_google` co:false, "chưa chốt tên cửa"); `src/pages/KiemKhop.jsx:11` (bảng `GOI` cửa GET);
`src/kiemKhop/kiemKhop.js:25-37` (`moi:null` → 'rong', không ✗); `src/noiDung/nd/taiKhoan.js:36-62` (nhóm "Tài khoản", khuôn `cT / kT / battat`); `src/noiDung/manNhom.js:30` (`taikhoan` đã gắn nhóm "Tài khoản" → mục mới tự tới được ở /admin);
`cong_cu/thu_KHHUY1.js` + `thu_KHMUA1b.js:202-354` (máy giả: `/danh-gia` chưa giả → 500 → thẻ không vẽ; ca của tôi tự thêm `ctx.route` sau, chạy trước).

## Phương án
**P1 — API (`src/api.js`)**
- A: 3 hàm một dòng (`layDanhGia` bọc `ngam` vì là thẻ phụ, khách không đợi; `moDanhGia`; `daDanhGia`) — +4 dòng. B: kho chung `taoCua` ở `duLieuKhach.js` — ngoài Phạm vi + thẻ này chỉ cần ở Tài khoản. **Chọn A.**

**P2 — Thẻ (`src/components/TheDanhGia.jsx`, mới ~70 dòng) + `TaiKhoan.jsx` (+2 dòng)**
- A: thành phần tự giữ trạng thái (`useEffect` đọc `GET /danh-gia` một lần lúc dựng; `moi` | null; huỷ kết quả bay khi tháo). B: nhét vào TaiKhoan.jsx (đã 71 dòng, nhiều việc hơn) — **chọn A** (mỗi phần một việc).
- Đặt TRONG `TrangTai` (sau thẻ tên, trước nhóm "Của tôi") → chỉ đọc khi đã có phiên, đổi khách là dựng lại thẻ.
- Lỗi `GET` (mạng / 401 / 404 / định dạng lạ) → `moi = null` → KHÔNG vẽ gì. Thẻ hiện khi `moi` là đối tượng (đúng phiếu mục 1); link chỉ kiểm LÚC MỞ (từ câu trả lời `POST /mo`).
- Bấm "Đánh giá trên Google": mở tab trống NGAY trong cú bấm (Safari / Zalo chặn tab mở sau khi chờ mạng), `POST /danh-gia/mo`, kiểm `link` trả ra (`https://g.page/` hoặc `https://search.google.com/local/writereview`, qua `new URL` + tiền tố) → đặt địa chỉ cho tab; sai / lỗi → đóng tab trống, không mở. Thẻ VẪN CÒN. 404 `KHONG_TIM_THAY` → ẩn thẻ, không báo lỗi; lỗi khác → một dòng báo lỗi (lời của `loiTheoCode`) dưới nút.
- "Tôi đã đánh giá": `POST /danh-gia/da-danh-gia` → ẩn thẻ; `KHONG_TIM_THAY` → ẩn thẻ không báo lỗi; lỗi khác → báo lỗi, thẻ còn.
- Hai nút khoá khi đang gửi (chống bấm đúp). Trong Chế độ sửa (`dangCheDoSua()`) bấm nút KHÔNG mở tab, chỉ báo lỗi chặn của `goiThat` (423).

**P3 — Nội dung sửa được (`src/noiDung/nd/taiKhoan.js`, +6 mục)**
`tk.danhGia.tieuDe` (chu) · `tk.danhGia.nut` (chu) · `tk.danhGia.da` (chu) · `hien.tk.danhGia` (battat, mặc định bật) · `tk.danhGia.cau` (khoá: `pos`, "POS › Đánh giá" — `cau_moi` nguyên văn) · `tk.danhGia.loi`? — KHÔNG: lời lỗi là của POS / `loiTheoCode` (đã có nhóm lỗi). `manNhom.js`: nhóm "Tài khoản" đã gắn cho `taikhoan` → không cần sửa; bài `thu_KHADMIN2` vẫn xanh.
CSS: dùng lớp có sẵn (`order-card`, `checkout-btn giua`, `acc-out`, `acc-g`, `nt-state`); nếu cần thì MỘT tệp `src/giaoDien/danh_gia.css` chỉ dùng biến màu demo (K9) — quyết khi so ảnh.

**P4 — Kiểm khớp (`canTuPos.js`, `KiemKhop.jsx`)**
Thay mục cũ `danh_gia_google` (co:false) bằng 3 mục co:true: `GET /danh-gia` (truong `moi.link … moi.da_mo`, token), `POST /danh-gia/mo`, `POST /danh-gia/da-danh-gia` (truong [], viec_pos `DANH-GIA-1`, khi giữ nhóm sau khai trương). `KiemKhop.jsx`: thêm `'GET /danh-gia': layDanhGia` vào bảng `GOI` (cửa POST không gọi thử). Lưu ý: `GET` dùng cho `kiemTruong` — `moi:null` ra 'rong' (không ✗) — đúng với POS đang TẮT.

## Bài thử (`cong_cu/thu_KHGOOGLE1.js`) ↔ nghiệm thu
| Mục | Ca |
|---|---|
| A1 | đọc nguồn `api.js`: 3 hàm đúng phương thức + đường; hợp đồng v29 có 3 cửa (đối chiếu qua `thu_KHKHOP1`) |
| A2 / mục 1 | dựng `TheDanhGia` bằng react-dom/server qua `fetch` giả: `moi` null → rỗng; `moi` có → câu NGUYÊN VĂN + 2 nút; lỗi GET → rỗng; câu có `<b>` / ký tự lạ → hiện chữ, không HTML |
| A2 / mục 2 | hàm `linkGoogleHopLe` bảng ca: 2 tiền tố đúng → true; `http://`, `https://g.page.evil.com/`, `https://evil.com/?https://g.page/`, `javascript:`, `//g.page/`, rỗng, không phải chuỗi → false. Trình duyệt: link lạ → KHÔNG mở tab nào, tab trống đóng; link đúng → tab mở đúng link; thẻ còn |
| A2 / mục 3 | trình duyệt: "Tôi đã đánh giá" → POST + thẻ ẩn; 404 `KHONG_TIM_THAY` ở cả hai POST → thẻ ẩn, không chữ lỗi; lỗi khác → chữ lỗi, thẻ còn |
| mục 4 | đếm gọi: vào Tài khoản đúng MỘT `GET /danh-gia`; không gọi lại khi bấm nút |
| A3 | `canTuPos`: 3 mục co:true, GET có `truong`, POST `[]`; `KiemKhop.jsx` chứa `'GET /danh-gia': layDanhGia`, không gọi `POST /danh-gia` |
| mục 5 / A4 | `kiemDanhMuc` sạch; 5 khoá có đúng loại / chữ mặc định; `hien.tk.danhGia` tắt → không dựng; nút / tiêu đề đổi theo bản nội dung; `data-nd` + `data-nd-khoa` trên các chỗ; `cau_moi` là mục khoá `pos` "POS › Đánh giá"; manNhom `taikhoan` ⊇ nhóm "Tài khoản" |
| A4 ảnh | Chromium 390 / 360 / 430: không tràn ngang; ảnh lưu `viec/KH-GOOGLE-1/so_anh/` |
| K5 (hợp lệ không bị chặn) | `moi` có `da_mo: true` vẫn hiện thẻ; link `https://search.google.com/local/writereview?placeid=…` mở được; hai lần bấm "Đánh giá" liên tiếp (thẻ còn) đều mở |
Đột biến tay (`dot_bien_tay.js`, ≥ 4, mỗi cái ĐỎ, đối chứng XANH): mở link không kiểm (VS) · hiện thẻ khi `moi` null (VS) · sửa `cau_moi` (VS: tự viết hoa / cắt) · hiện lỗi khi 404 (VS) · bỏ ẩn thẻ sau "đã đánh giá" (BV) · không đóng tab trống khi link sai (VS).

## Đường song song cần canh
Đổi khách / đăng xuất (thẻ dựng lại, kết quả bay bị bỏ) · hết phiên giữa lúc bấm (401 → `khiHetPhien` đã lo) · Chế độ sửa (POST bị chặn 423) · máy iPhone (cầu nối chưa có — ghi Phát hiện) · `/kiemkhop` chỉ gọi GET.

## Ngân sách
`api.js` +4 · `TheDanhGia.jsx` ~70 · `TaiKhoan.jsx` +2 · `taiKhoan.js` +6 · `canTuPos.js` ~+3 · `KiemKhop.jsx` +2 · bài thử ~180. Trong ~120 + ~180 của phiếu (nhích nhẹ vì tab trống chống chặn cửa sổ: ~10 dòng).
