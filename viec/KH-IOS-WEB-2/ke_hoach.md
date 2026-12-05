# KH-IOS-WEB-2 — kế hoạch (máy soạn 02.12.2026)

Phiếu KHÔNG chờ duyệt kế hoạch. Đã đọc code thật: `src/App.jsx`, `src/duongDan.js`, `src/api.js`, `src/luongDangNhap.js`, `src/pages/{DangNhap,TaiKhoan,HoTro}.jsx`,
`src/components/BangNoi.jsx`, `src/duLieuKhach.js` (`gopToi`, `cuaToi`), `src/noiDung/nd/{index,khungChung}.js`, `src/dinhDang.js` (`LOI_DU_PHONG`), `cong_cu/thu_KHMK1.js` (khuôn bài thử + POS giả).

## Điểm kỹ thuật phải chốt trước (phiếu viết `?raw`)
Bài thử của ≥ 15 tệp `cong_cu/thu_*.js` tự dựng cả App bằng esbuild (`loader: {'.css','.json'}` — không có `?raw`); một `import x from '….md?raw'` trong cây import của App làm
vỡ HẾT các bản dựng đó (cả phần chạy trên GitHub không trình duyệt: `thu_KHLINK1`, `thu_KHND3a` dựng trang bằng esbuild).
- **Phương án A (phiếu)**: `import … ?raw` — vỡ ~15 bài cũ, phải sửa từng bài (mỗi bài một lần xin `## Bài thử cũ sửa`). Loại.
- **Phương án B (chọn)**: `import.meta.glob('./noiDung/coDinh/chinh_sach_v*.md', { query: '?raw', import: 'default', eager: true })` bọc `try/catch` (esbuild không có `import.meta.glob` →
  ném → bắt → bảng rỗng; Vite thay bằng đối tượng thật). Bảng `{ <số bản>: chữ }` suy từ TÊN TỆP — đúng "mỗi phiên bản một tệp", `v2` sau này chỉ thêm tệp.
  Vẫn dùng đúng cơ chế `?raw` của Vite, không thư viện, không sửa bài cũ. Bài thử mới chứng minh bản dựng THẬT của Vite chứa đủ chữ chính sách (gọi `vite.build` ghi vào bộ nhớ).
  Bài thử trình duyệt mới tiêm bảng giả bằng `define: { 'import.meta.glob': … }` trong bản dựng RIÊNG của nó.

## Phần việc (phương án ít dòng nhất)
| Phần | File | Dòng ước |
|---|---|---|
| A1 chép nguyên chính sách | `src/noiDung/coDinh/chinh_sach_v1.md` | (tệp) |
| A2 hàm thuần `khoiChinhSach`, `PHIEN_BAN_CHINH_SACH`, `canHoiDongY` | `src/chinhSach.js` | ~70 |
| A3 trang + khối dựng chung (dùng ở bảng nổi C1 / C4) | `src/pages/ChinhSach.jsx` (+ tuyến `chinhsach` ở `duongDan.js`) | ~45 |
| A4 lối vào | `TaiKhoan.jsx` (+3 dòng), `HoTro.jsx` (+3 dòng) | ~8 |
| B màn xoá TK + màn "Đã xoá" | `src/pages/XoaTaiKhoan.jsx` | ~150 |
| C1/C2 ô đồng ý lúc đăng ký | `DangNhap.jsx` (+~12), `luongDangNhap.js` (+~6) | ~18 |
| C3–C5 màn khách cũ | `src/components/ManDongY.jsx` | ~70 |
| C6 nội dung sửa được | `src/noiDung/nd/chinhSach.js` + 2 dòng `nd/index.js` | ~110 |
| D1 / D2 nối | `api.js` (+3), `canTuPos.js` (+4), `dinhDang.js` (+1 danh sách mã lỗi) | ~10 |
| D3 App | `App.jsx`: 3 import, 2 tuyến, 2 lớp phủ, 3 prop — không đổi dòng cũ | ~14 |
| D4 CSS | `src/giaoDien/chinh_sach.css` (nhập từ component — `main.jsx` ngoài Phạm vi) | ~50 |
Tổng app ≈ 390 dòng (ngân sách ~380). Thử ≈ 450 dòng.

Quyết định nhỏ (đã cân phương án B đơn giản hơn A):
- **Màn "Đã xoá tài khoản"** sống ở App (state `daXoa`), vì sau `dangXuat()` trang `/taikhoan/xoa` (cần đăng nhập) bị gỡ. Lớp phủ nhỏ trong `XoaTaiKhoan.jsx`.
- **Quyết định hiện màn C3 = MỘT hàm** `canHoiDongY(khach)` ở `chinhSach.js` (vắng khoá → không; null / số < bản hiện tại → có).
- **`duDieuKienHoanTat({ ten, xungHo, dongY = true })`**: ba bài cũ gọi hai đối số vẫn đúng; DangNhap truyền `dongY` thật.
- Ghi số đồng ý vào `/toi` bằng `gopToi(cuaToi, { dong_y_phien_ban })` có sẵn (không viết mới).
- "Để sau": `xoaToken()` + `donPhien()` (thoát phiên như hết phiên — GIỮ dữ liệu trên máy, chủ quán 05.12; trước đó là `dangXuat()`) + `thay('/menu')`, KHÔNG `xoaSdtMay`.

## Ca thử ↔ mục nghiệm thu (`cong_cu/thu_KHIOSWEB2.js`)
| Mục | Ca |
|---|---|
| A1 | sha256 tệp ở `src/noiDung/coDinh/` = sha tệp ở `viec/…` = hằng ghim; tệp có đủ 12 mục `##` |
| A2 | `khoiChinhSach`: đủ 12 h2, chữ đậm, `- `, xuống dòng; ghép lại chữ = chữ gốc bỏ dấu md; chữ lạ `[Xoá tài khoản]` giữ nguyên; bảng phiên bản từ glob; Vite thật dựng ra chữ chính sách |
| A3 | `/chinh-sach-rieng-tu` trong bảng đường dẫn (trang, không canDN, cha Trang chủ); Chromium: chưa đăng nhập mở thẳng, đủ 12 tiêu đề, không tràn ngang 360/390/430/768 |
| A4 | Tài khoản có dòng "Chính sách riêng tư" (kể cả khi `coLienHe` sai), Hỗ trợ có dòng cuối; bấm → trang |
| B1 | công tắc `hien.xoaTK` mặc định bật; dòng "Xoá tài khoản" dưới Đăng xuất; POS 404 → khối "đang tạm đóng" + nút Hỗ trợ, KHÔNG nút xoá |
| B2 | chỉ dòng có giá trị; không có gì → một dòng "không còn số dư…" |
| B3 | `chan` → lý do, không phần xác nhận |
| B4 | có mật khẩu → ô mật khẩu (`autocomplete=current-password`); không → gửi mã (xinMa SĐT chính khách) + ô 6 số; nút mờ tới khi đủ; không đánh sẵn |
| B5 | `MAT_KHAU_SAI` hiện chữ POS; mã mới có câu dự phòng trong danh mục + `LOI_DU_PHONG`; nút khoá khi đang gửi |
| B6 | xoá xong: token + kho máy rỗng (kể cả `kh_sdt_may`), màn "Đã xoá", không gọi cửa nào sau đó |
| C1 | ô không đánh sẵn; chưa đánh → nút Hoàn tất mờ + dòng xám; bảng chính sách mở / đóng, chữ đã gõ còn, không tự đánh dấu |
| C2 | `dong_y_chinh_sach: 1` chỉ ở bước `thongtin`; bước `ma` không gửi |
| C3 | hàm quyết định: vắng / null / 0 / 1 / 2 / lạ; Chromium: có khoá null → màn che; vắng khoá → không, không gọi gì; không che `/chinh-sach-rieng-tu` |
| C4 | chữ chủ quán chốt đủ, "Để sau" ngang hàng nút chính, không ô đánh dấu |
| C5 | Đồng ý → `POST /toi/dong-y { phien_ban: 1 }` đúng thân → màn đóng, không hiện lại khi chuyển màn; lỗi → câu dưới nút, màn còn; "Để sau" → đăng xuất, `kh_sdt_may` còn, vào Menu |
| C6 | `kiemDanhMuc` sạch, mọi khoá dùng trong 5 tệp mới có trong danh mục, 0 chữ cứng ở tệp mới (`ha_no_chu`) |
| D1 | `api.js` ba lời gọi viết thẳng đúng chuỗi; không thêm `fetch` |
| D2 | `canTuPos`: 3 cửa `co:false` + trường `khach.dong_y_phien_ban` `moi:true` |
| D3/D4 | `App.jsx` chỉ thêm; CSS tiền tố `cs-` / `xtk-` / `dy-`; K9 qua |
| E2 | `dot_bien_tay.js` ≥ 10 đột biến, mỗi cái ĐỎ (liệt kê ở phiếu) |
Đường song song / không chặn oan (K5): khách cũ ĐÃ đồng ý (số ≥ bản hiện tại) không bị che; đăng ký đã đánh dấu vẫn hoàn tất được; xoá TK khách không `chan` + đủ điều kiện bấm được;
chưa có `/toi/truoc-khi-xoa` (404) không làm vỡ Tài khoản; POS chưa gộp DONG-Y-1 (vắng khoá) → App chạy như cũ.

## Câu hỏi nghiệp vụ
Không có. Hai điểm kỹ thuật ngoài văn bản phiếu (B ở trên; CSS nhập từ component vì `main.jsx` ngoài Phạm vi) ghi ở `trang_thai.md` › `## Phát hiện`.

## Cập nhật 05.12.2026 (phiếu đổi sau 02.12: A5, A3 kiểu pháp lý, `## Bài thử cũ sửa`)
Không đổi phương án (B: `import.meta.glob` bọc `try/catch`). Thêm:
- **A3 kiểu pháp lý**: `khoiChinhSach` có thêm khối `phu` / `mo` / `hieuLuc` (theo VỊ TRÍ / MẪU: `phu` = đoạn ngay sau `#` mà cả đoạn là `*(…)*`; `mo` = đoạn trước `##` đầu; `hieuLuc` = đoạn bắt đầu `**Ngày có hiệu lực`) và đoạn nghiêng `*…*` (lồng `**…**` → đậm nghiêng). CSS `csrt-` trong `chinh_sach.css` (+ ~25 dòng): chữ Inter của App, justify, h1/h2 hồng đậm, phu căn giữa + đường kẻ, hieuLuc căn phải.
- **A5 Hỗ trợ** (`HoTro.jsx` + `lienHe.js` + `nd/taiKhoan.js`): `LIEN_HE.diaChi` (`ht.diaChi`, mặc định "Liền kề 4 - 129 Trương Định, phường Tương Mai, Hà Nội"); hàng chỉ biểu tượng `Med` 48 + GIÁ TRỊ, `aria-label` = tên hàng; `phone` / `chat` / `mail` / `pin`; link bản đồ `https://www.google.com/maps?q=<mã hoá>`; `ht.zalo` dạng `https://zalo.me/…` dùng nguyên, dạng số → `zalo.me/<số>` như cũ; hàng "Chính sách riêng tư" cuối (biểu tượng `name`). `coLienHe` giữ 3 mục cũ (không đếm `diaChi`) → mục Hỗ trợ ở Tài khoản vẫn ẩn khi chỉ có địa chỉ mặc định (thu_KHND3c A1 ghim).
- **C2 kiểu number**: `dong_y_chinh_sach` chỉ có khi đã đồng ý (bỏ HẲN trường nếu không có số, không bao giờ `null`).
- **Bài cũ sửa (đã duyệt Q1, chỉ phần trình duyệt)**: `thu_KHMK1`, `thu_KHUI3b` (đánh ô đồng ý ở bước đăng ký), `thu_KHND3c` (hàng Hỗ trợ không còn chữ tên hàng + ô đồng ý). Ca thuần không đổi.
- **CSS trong bài thử trình duyệt**: `dungMay` chỉ nạp CSS nhập ở `main.jsx`; `chinh_sach.css` nhập từ component → bài mới tự nối thêm tệp CSS này vào HTML khi cần xét kiểu (căn đều / căn phải).
- **Bài trình duyệt mới** tiêm chữ chính sách cho bản dựng esbuild bằng plugin thay lời gọi `import.meta.glob(...)` bằng đối tượng chữ thật của tệp `chinh_sach_v1.md` (Vite thật dựng ở ca riêng bằng `vite.build` vào bộ nhớ).
