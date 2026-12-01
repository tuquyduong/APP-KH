# KH-MK-1 — kế hoạch

## Đọc code (căn cứ)
- `src/pages/DangNhap.jsx:15-123` — 3 bước sdt → ma → thongtin; xac-minh xong `luuToken` + `khiXong(r.khach)`.
- `src/api.js:13-23` token (localStorage + bộ nhớ trang `tokenBoNho`); `:131` `datPin(pin, pinLai)`; `:42` `DUOC_GHI_KHI_SUA`.
- `src/components/PinSheet.jsx:156-222` — bước moi → lai (đặt) hoặc tra (nhập để trả); `khoaTieuDe`/`tren`.
- `src/App.jsx:298` `khiXong` của DangNhap; `:221` `dangXuat` (xoaToken + luuMay.xoaTatCa — `kh_sdt_may` KHÔNG thuộc luuMay → giữ).
- `src/pages/TheoDoiDon.jsx:92-115` khối `DaNap`; `src/pages/ViTien.jsx:101-118`; `src/pages/ThanhToan.jsx:109,175` (`cachTra`).
- `src/duLieuKhach.js:48,75` `cuaToi`, `gopToi` (gộp trường vào kho /toi).
- `src/tomTatLuu.js` (kh_tomtat: tên + xưng hô của chủ máy, xoá khi Đăng xuất) — nguồn "Chào chị Linh" ở A3.

## Phương án
### 1. Đăng nhập (A)
- A (chọn): giữ luồng mã hiện có, thay bước 1 bằng bước `mk` (máy mới / máy đã dùng theo `sdtMay()`), thêm bước `taomk` sau mã.
  Token sau mã giữ TRONG BỘ NHỚ (`api.datTokenTam`) tới khi `PUT /mat-khau` trả token mới → `luuToken` → `khiXong`. Rời màn khi chưa xong → `xoaToken()`
  (Back của máy, tắt App giữa chừng: không còn token trên máy → không vào App mà chưa có mật khẩu). DangNhap.jsx ~+70 dòng, luongDangNhap.js ~+35.
- B: màn mới `TaoMatKhau.jsx` + đường dẫn riêng. Nhiều dòng hơn (đường dẫn, chặn mở thẳng, chuyền token) → bỏ.
### 2. Mật khẩu & mã PIN (B)
- A (chọn): `MatKhauPin.jsx` một tệp: khối Mật khẩu (đổi / đặt; `CAN_MAT_KHAU_CU` → nhận mã tại chỗ), khối PIN (đổi / quên / đặt). Luồng "nhận mã" làm tại chỗ
  (thành phần nhỏ `NhanMa` trong tệp) vì khách đang đăng nhập — không đi qua màn Đăng nhập (sẽ đổi phiên). ~130 dòng.
- B: tái dùng DangNhap.jsx cho quên PIN → phải thêm chế độ, rối luồng phiên → bỏ.
### 3. PIN (B3, C)
- A (chọn): `PinSheet` thêm bước `cu` (prop `doi`), tự chuyển sang hỏi PIN cũ khi POS trả `CAN_PIN_CU` (B4), prop `batBuoc` (không đóng bằng nền / Esc),
  `khiCoPin` (CAN_PIN_CU ở bảng bắt buộc → đóng êm), `dau` (dòng "✓ Đã nạp"). `PinBatBuoc.jsx` (~45 dòng) tự đọc `cuaToi`: mở khi `co_pin === false`
  (+ số dư > 0) hoặc `sauNap` và `co_pin !== true`; chặn Back bằng một mục lịch sử đệm; xong → `gopToi({co_pin:true})` + lấy lại /toi ngầm.
  Gọi: TheoDoiDon (một dòng trong `DaNap`), ViTien (một dòng), ThanhToan (một dòng, chỉ khi `cachTra !== 'qr'`).
- B: viết bảng PIN riêng cho bắt buộc → trùng bàn phím → bỏ.
### 4. api / lỗi / canTuPos (D)
- api.js: `dangNhapMatKhau`, `datMatKhau(moi, cu)`, `datPin(pin, lai, cu)`, `datTokenTam`; cho `dang-nhap/mat-khau` qua Chế độ sửa (đăng nhập như xac-minh).
- dinhDang.js `LOI_DU_PHONG` + 5 mã; khungChung.js `loi.<mã>`; canTuPos.js 2 cửa + 2 trường.
### 5. Máy nhớ số (A1): `sdtMay/ghiSdtMay/xoaSdtMay(kho)` trong luongDangNhap.js (kho tiêm), khoá `kh_sdt_may` chỉ số; App.jsx ghi ở `khiXong`.

Ước lượng: app ~330 dòng (ngân sách ~300 + 50 CSS), thử ~450 + sửa 7 bài cũ đi qua màn đăng nhập.

## Bài cũ phải sửa (luồng đăng nhập đổi — mọi đăng nhập bằng mã nay kết thúc ở "Tạo mật khẩu")
thu_KHDOI1, thu_KHLUU1, thu_KHND3c, thu_KHNHANH1, thu_KHUI3b, thu_KHUI3d (trình duyệt: thêm cửa giả `PUT /mat-khau` + bước tạo mật khẩu),
thu_KHXEM1 (khoá `dn.sdt.phu` bỏ). Mỗi bài thêm MỘT ca thuần đỏ trên gốc khi `KHONG_TRINH_DUYET=1` (F4) → cần `## Bài thử cũ sửa` trong phiếu (hỏi chủ quán).

## Ca thử (cong_cu/thu_KHMK1.js) ↔ nghiệm thu
| Nghiệm thu | Ca |
|---|---|
| A1 | thuần: sdtMay/ghi/xoá + kho chặn; trình duyệt: đăng nhập xong có `kh_sdt_may`, Đăng xuất giữ, "Không phải bạn?" xoá; không mật khẩu trong kho |
| A2 | trình duyệt: máy mới — ô tel/username, password/current-password, Hiện/Ẩn, POST /dang-nhap/mat-khau thân đúng, vào App |
| A3 | máy đã dùng — "Chào chị Linh", số che, ô username ẩn có số, chỉ một ô mật khẩu |
| A4 | MAT_KHAU_SAI → câu chung danh mục (không lộ lời POS); 429 → lời POS |
| A5 | thuần buocSauMa; trình duyệt: mã → khách mới → thông tin → Tạo mật khẩu (không ✕) → PUT /mat-khau {mat_khau_moi} → token mới dùng cho /toi; luật App chặn trước khi gửi; rời màn → token tạm bị xoá |
| A6 | ghi `kh_sdt_may` sau mã + tạo mật khẩu |
| B1 | Tài khoản có mục "Mật khẩu & mã PIN" → /taikhoan/matkhau |
| B2 | đổi mật khẩu đúng (thân có cu, token mới) / MAT_KHAU_SAI (lời POS); CAN_MAT_KHAU_CU → Nhận mã → đặt |
| B3 | đổi PIN 3 bước + pin_cu; PIN_SAI về bước cũ; quên PIN: mã → PIN không pin_cu, không bước mật khẩu |
| B4/C1 | co_pin thiếu + CAN_PIN_CU: Tài khoản chuyển sang hỏi PIN cũ; sau nạp đóng êm |
| C1–C3 | nạp xong lần đầu → PinBatBuoc không đóng (nền, Esc, Back) → đặt xong biến mất; Ví co_pin false + số dư > 0 → mở lại |
| D1–D3 | thuần: đọc nguồn api.js (không fetch mới), canTuPos dòng mới, LOI_DU_PHONG + nd |
| E1 | kiemDanhMuc sạch; mọi khoá mới dùng có trong danh mục; tệp mới 0 chữ cứng |
| E2 | mat_khau.css tiền tố mk-, nhập ở main.jsx |
| F2 | dot_bien_tay.js ≥ 9 đột biến, mỗi cái làm bài đỏ |
Đường song song canh: Đổi quà / Thanh toán vẫn hỏi đặt PIN như cũ (K5: luồng trả ví có PIN không bị bảng bắt buộc chặn — co_pin true); đăng nhập mật khẩu không đi qua bước tạo.

## Soát kế hoạch (agent chỉ đọc) → đã sửa
- PinSheet tự chuyển sang hỏi PIN cũ khi `CAN_PIN_CU` (mọi nơi mở bảng: HoSo.jsx:143 ngoài phạm vi, DoiQua, ThanhToan được luôn) và sau MỌI lần đặt thành công tự
  `gopToi(cuaToi, { co_pin: true })` (C2 không mở lại vì dữ liệu cũ).
- A3 sau "Đăng xuất": tên trong `kh_tom_tat` bị luuMay xoá → "Chào bạn" (phiếu: "nếu App còn nhớ tên… không thì Chào bạn"); hết phiên (401) → "Chào chị Linh".
- Chế độ sửa: chỉ `dang-nhap/mat-khau` qua được; `PUT /mat-khau` vẫn bị chặn — đăng nhập bằng mã ở /admin BỎ bước tạo mật khẩu (đi tới màn kế, §11). Ghi ở Phát hiện. (sửa khi soát vòng 1)
- 401 của token tạm khi đang "Tạo mật khẩu" → đường hết phiên chung (về Trang chủ, đăng nhập lại) — chấp nhận, ghi CHƯA KIỂM.
- Thêm ca: B4 null hiện cả Đổi + Đặt · B2 chưa có mật khẩu (chỉ ô mới) · B3 PIN_DANG_KHOA đóng + hiện lời · A4 mã khác hiện nguyên lời · A5 "Đặt mật khẩu mới" ·
  C2 Thanh toán bật ví · C3 /toi gọi lại · D1 401 do máy khác đổi mật khẩu → A3.
- Giữ dòng ThanhToan cho C2 (phiếu ghi rõ "hoặc trả bằng số dư"); chỉ một dòng, khi `cachTra !== 'qr'`.
