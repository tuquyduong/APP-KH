# KH-MK-1 — Đăng nhập bằng mật khẩu + Face ID tự điền (v22); mã Zalo chỉ khi cần; đổi / quên PIN; PIN bắt buộc sau lần nạp đầu

<!-- Chat App KH soạn 30.11.2026. **Opus** ([T] — PIN giữ tiền ví), KHÔNG chờ duyệt kế hoạch (thiết kế chủ quán đã duyệt). Hạn 02.12 (khai trương T7 05.12).
     Chạy SONG SONG với KH-MUA-2 (giao Ahamove) — chỗ chung xem "## Chỗ chung với KH-MUA-2". Mở trên main SAU khi KH-TOPPING-1 gộp; hợp đồng `/api/kh` v24 (POS main 10fa29c5; v22 MATKHAU-1, v23 KH-MUA-2, v24 TOPPING-2) đã chép
     (`thiet_ke/HOP_DONG_API_KH.md` + `viec/KH-MK-1/hop_dong_v24.md`), thư POS `thiet_ke/trao_doi/TRA_LOI_POS_29112026.md`, `TRA_LOI_POS_30112026.md`,
     thư App `YEU_CAU_APPKH_GUI_POS_30112026.md` (xin `co_pin` ở `GET /toi`).
     THIẾT KẾ ĐÃ DUYỆT (chủ quán 30.11, bản 2, https://claude.ai/artifact/7WUrnxt7inTJEvJGLR9EWG): "MK + Giao: 1a 2a 3a …" — ảnh đề xuất ở `viec/KH-MK-1/anh/`:
     `d_dn1.webp` (máy mới), `d_dn2.webp` (máy đã dùng + Face ID), `d_dn3.webp` (tạo mật khẩu sau mã), `d_tk.webp`, `d_bm.webp` (Mật khẩu & mã PIN), `d_napin.webp` (PIN sau nạp đầu).
     Đọc CLAUDE.md §4–§6, §8, §11; hợp đồng v23: bảng cửa (`POST /dang-nhap/mat-khau`, `PUT /mat-khau`, `PUT /pin`, `GET /toi`), "Ghi chú v22", mã lỗi `PUT /pin`. -->

## Vì sao
POS gộp MATKHAU-1 (v22). Chủ quán 30.11: khách quen KHÔNG phải chờ mã Zalo mỗi lần; mã Zalo chỉ cho khách mới / máy mới chưa có mật khẩu / quên mật khẩu; có Face ID;
tạo mật khẩu ngay; PIN không mời sớm mà bắt buộc đặt ngay sau lần NẠP TIỀN đầu tiên (có giải thích); đổi PIN từ v22 cần PIN cũ.

## Quyết định chủ quán (30.11, bản 2)
- **1a** Sau đăng nhập bằng mã Zalo: bước **"Tạo mật khẩu" BẮT BUỘC** (không "Để sau"). Đã có mật khẩu mà vẫn vào bằng mã (quên) → bước "Đặt mật khẩu mới" bắt buộc.
  Ngoại lệ DUY NHẤT: luồng "Quên mã PIN" (dưới) khi khách ĐÃ có mật khẩu → không bắt đặt lại mật khẩu.
- **2a** Face ID = iPhone / Android TỰ ĐIỀN mật khẩu đã lưu trong máy (ô đúng loại `autocomplete`). KHÔNG làm passkey / WebAuthn (sau khai trương, POS chưa có cửa).
- **3a** PIN bắt buộc đặt ngay sau lần nạp tiền đầu tiên (bảng không có nút đóng, có câu giải thích); đổi / quên PIN ở Tài khoản › "Mật khẩu & mã PIN".
- Không màn mời đặt PIN ở chỗ khác. Chỗ App hôm nay đã hỏi đặt PIN (trả bằng số dư ở Thanh toán, Đổi quà) GIỮ NGUYÊN.

## Nghiệm thu

### A. Màn đăng nhập (`DangNhap.jsx`, `luongDangNhap.js` — hàm thuần ở `luongDangNhap.js`)
- A1 **Máy nhớ số:** sau mỗi lần đăng nhập thành công (mật khẩu hoặc mã) App lưu SĐT trên máy (khoá riêng `kh_sdt_may`, chỉ số, không lưu mật khẩu); "Đăng xuất" GIỮ số;
  "Không phải bạn?" xoá số. Hàm thuần `sdtMay(kho)` / `ghiSdtMay` / `xoaSdtMay` (kho tiêm vào để thử).
- A2 **Máy mới** (không có `kh_sdt_may`) — ảnh `d_dn1`: tiêu đề "Đăng nhập"; ô SĐT (`type="tel"`, `autocomplete="username"`, `name="username"`), ô Mật khẩu
  (`type="password"`, `autocomplete="current-password"`, nút "Hiện" / "Ẩn"), nút chính **Đăng nhập** → `POST /dang-nhap/mat-khau { sdt, mat_khau }` → `luuToken` → như xác minh hôm nay
  (`khiXong(khach)`). Dưới gạch: chữ "Khách mới, máy mới chưa đặt mật khẩu, hoặc quên mật khẩu?" + nút phụ **Nhận mã qua Zalo** → luồng mã HIỆN CÓ (xin mã → mã → thông tin
  nếu `CAN_TEN`) với SĐT đã gõ.
- A3 **Máy đã dùng** (có `kh_sdt_may`) — ảnh `d_dn2`: tiêu đề "Chào {xưng hô} {tên}" nếu App còn nhớ tên trên máy (không thì "Chào bạn"); dòng số che (`cheSdt`) + "Không phải bạn?"
  (→ A2); CHỈ ô Mật khẩu (`current-password`) + ô SĐT ẩn mang `autocomplete="username"` đã điền (để iPhone khớp mật khẩu đã lưu → Face ID tự điền); nút Đăng nhập; dòng
  "Quên mật khẩu? **Nhận mã qua Zalo**".
- A4 Lỗi: `MAT_KHAU_SAI` → MỘT câu chung (danh mục) "Số điện thoại hoặc mật khẩu chưa đúng"; 429 / khoá → hiện `error` POS (có số giây nếu POS trả); mọi mã khác: hiện nguyên
  `error`. Không nói SĐT có tồn tại hay không.
- A5 **Bước "Tạo mật khẩu"** (ảnh `d_dn3`) — sau MỌI lần đăng nhập bằng mã (kể cả khách mới sau bước thông tin), trừ ngoại lệ 1a: tiêu đề "Tạo mật khẩu" (khách đã có mật khẩu
  → "Đặt mật khẩu mới"); dòng giải thích; ô mật khẩu `autocomplete="new-password"` + ô SĐT ẩn `username`; luật hiện dưới ô "Ít nhất 6 ký tự, không dùng số điện thoại";
  nút **"Lưu mật khẩu & vào App"** → `PUT /mat-khau { mat_khau_moi }` (trong 10 phút sau mã, không cần mật khẩu cũ) → token MỚI → `luuToken` → vào App. KHÔNG có ✕, không
  "Để sau" (Back của máy về bước 1 + xoá token vừa có). Biết khách đã có mật khẩu hay chưa: `GET /toi` `co_mat_khau` (gọi một lần sau xác minh; lỗi mạng → coi như chưa có).
  Kiểm luật ở App trước khi gửi (≥ 6 ký tự, không toàn một ký tự, không trùng SĐT dạng 0… / 84… / +84…) để khỏi tốn lượt; POS vẫn là nơi quyết (`MAT_KHAU_YEU`,
  `MAT_KHAU_TRUNG_SDT` → câu danh mục).
- A6 Đăng nhập thành công → ghi `kh_sdt_may` (A1). Hạn phiên 90 ngày là của POS (App không đổi gì ngoài `gia-han` như hôm nay).

### B. Tài khoản › "Mật khẩu & mã PIN" (màn mới `src/pages/MatKhauPin.jsx`, đường `/taikhoan/matkhau`, `canDN`)
- B1 `TaiKhoan.jsx`: thêm MỘT mục ở nhóm Cài đặt (sau "Thông tin cá nhân", khuôn `menu-item acc-it`): "Mật khẩu & mã PIN", dòng nhỏ theo `co_mat_khau` / có PIN.
- B2 Khối Mật khẩu (ảnh `d_bm`): đã có mật khẩu → ô "Mật khẩu hiện tại" (`current-password`) + "Mật khẩu mới" (`new-password`) + nút "Đổi mật khẩu" →
  `PUT /mat-khau { mat_khau_cu, mat_khau_moi }` → token mới → `luuToken`; câu "Đã đổi mật khẩu" + "các máy khác phải đăng nhập lại". Chưa có (hiếm — khách vào trước khi App
  bắt tạo) → chỉ ô mới, nút "Đặt mật khẩu" (POS đòi `CAN_MAT_KHAU_CU` nếu quá 10 phút sau mã → hiện câu + nút "Nhận mã qua Zalo" → luồng mã → A5).
- B3 Khối Mã PIN: "Đổi mã PIN" → `PinSheet` thêm bước **PIN cũ** (bước 1/3) trước 2 bước cũ, gửi `PUT /pin { pin, pin_lai, pin_cu }`; `PIN_SAI` → hiện nguyên lời, về bước PIN cũ;
  `PIN_DANG_KHOA` → hiện lời, đóng. "Quên mã PIN" → luồng mã Zalo cho CHÍNH SĐT đang đăng nhập (xin mã → mã, KHÔNG bước Tạo mật khẩu nếu `co_mat_khau` true) → `PinSheet` đặt
  PIN mới KHÔNG hỏi PIN cũ (POS cho trong 10 phút). Khách chưa có PIN → dòng "Bạn sẽ đặt mã PIN khi nạp tiền lần đầu" + nút "Đặt mã PIN" (PinSheet như hôm nay).
- B4 Biết có PIN: `GET /toi` `co_pin` (App đã xin POS — thư 30.11). Chưa có trường → `null` = "chưa biết": màn B3 hiện CẢ "Đổi mã PIN" và "Đặt mã PIN"; đặt mà POS trả
  `CAN_PIN_CU` → chuyển sang luồng đổi (hỏi PIN cũ).

### C. PIN bắt buộc sau lần nạp đầu (ảnh `d_napin`)
- C1 Khi App thấy đơn NẠP chuyển sang đã nạp (chỗ hôm nay hiện "Đã nạp" — `TheoDoiDon.jsx`, MỘT dòng gọi khối mới) VÀ khách chưa có PIN (`co_pin === false`; `null` → thử như
  B4: mở bảng, `CAN_PIN_CU` → đóng êm, ghi nhớ đã có PIN) → mở `PinBatBuoc` (thành phần mới, dùng lại `PinSheet`): dòng "✓ Đã nạp {số}đ vào ví", tiêu đề "Đặt mã PIN cho ví",
  câu giải thích (danh mục); KHÔNG nút đóng, chạm nền không đóng; Back của máy không đóng.
- C2 Khách thoát App giữa chừng → lần sau vào màn Ví (`ViTien.jsx`) hoặc trả bằng số dư mà `co_pin === false` và số dư > 0 → mở lại `PinBatBuoc`.
- C3 Đặt xong → `GET /toi` làm mới (ngầm) để `co_pin` = true.

### D. Gọi POS (`src/api.js` — CHỈ thêm hàm qua `goi`, không thêm lối fetch)
- D1 `dangNhapMatKhau(sdt, matKhau)` → `POST /dang-nhap/mat-khau`; `datMatKhau(moi, cu)` → `PUT /mat-khau` (bỏ `mat_khau_cu` khi không có); `datPin(pin, pinLai, pinCu)` thêm
  `pin_cu` khi có. Token mới của `PUT /mat-khau` thay ngay. 401 sau khi đổi mật khẩu ở máy KHÁC → như hôm nay (về đăng nhập; A3 vì máy nhớ số).
- D2 `canTuPos.js`: 2 cửa mới `co: true` (`POST /dang-nhap/mat-khau`, `PUT /mat-khau`); `GET /toi` thêm `co_mat_khau` (`co: true`) và `co_pin` (`co: false`, `moi: true` — đã xin POS).
- D3 Mã lỗi mới (`MAT_KHAU_SAI`, `MAT_KHAU_YEU`, `MAT_KHAU_TRUNG_SDT`, `CAN_MAT_KHAU_CU`, `CAN_PIN_CU`) → câu danh mục (`dinhDang.js` `LOI_DU_PHONG` + nd); POS có `error` → hiện nguyên.

### E. Nội dung, giao diện
- E1 Mọi chữ mới là mục danh mục (`src/noiDung/nd/taiKhoan.js`, `viTien.js`) — sửa được ở /admin; không chữ cứng (K10).
- E2 CSS mới ở `src/giaoDien/mat_khau.css` (tiền tố `mk-`), nhập ở `main.jsx`; màu chỉ biến bảng demo (K9). Khối dùng lại: `pf-card`, `pf-row`, `checkout-btn`, `ghost-btn`,
  `otp-re`, `menu-item acc-it`, `sheet pin-sheet`.

### F. Kiểm
- F1 Bài MỚI `cong_cu/thu_KHMK1.js` (khuôn `thu_KHNHOM1.js` / `thu_KHDOI1.js`, POS giả theo v23), chạy cả `KHONG_TRINH_DUYET=1`:
  - hàm thuần: `sdtMay` / ghi / xoá (kho chặn) · luật mật khẩu App (6 ký tự, lặp, trùng SĐT 0 / 84 / +84) · quyết định bước sau mã (khách mới → thông tin → tạo; có mật khẩu → đặt mới;
    quên PIN + có mật khẩu → bỏ bước) · `co_pin` true / false / thiếu;
  - Chromium 360 · 390 · 430: máy mới đăng nhập mật khẩu đúng / sai (câu chung) / khoá 429 · máy đã dùng (ô username ẩn có số, autocomplete đúng) · "Không phải bạn?" · mã Zalo →
    khách mới → thông tin → TẠO MẬT KHẨU bắt buộc (không ✕) → vào App + thân `PUT /mat-khau` đúng + token mới được dùng · Tài khoản đổi mật khẩu (đúng / `MAT_KHAU_SAI`) ·
    đổi PIN 3 bước + `pin_cu` trong thân · quên PIN (mã → đặt PIN không pin_cu, không bước mật khẩu) · nạp xong lần đầu → PinBatBuoc không đóng được → đặt xong biến mất ·
    `co_pin` thiếu + `CAN_PIN_CU` → đóng êm · không tràn ngang. Đỏ trên gốc.
- F2 Đột biến tay (`viec/KH-MK-1/dot_bien_tay.js`) ≥ 8, mỗi cái ĐỎ: lưu mật khẩu vào máy · "Đăng xuất" xoá số · bỏ bước tạo mật khẩu · bảng PIN sau nạp đóng được ·
  đổi PIN không gửi `pin_cu` · không thay token sau `PUT /mat-khau` · câu sai mật khẩu lộ "số không tồn tại" · autocomplete sai loại · quên PIN vẫn bắt đặt mật khẩu.
- F3 Ảnh 390 → `viec/KH-MK-1/so_anh/` đặt cạnh `anh/d_*.webp`; khác chỗ nào ghi lý do. Màn ngoài phạm vi không đổi (soát cuối so `LUU_ANH_DIR`).
- F4 `npm test`, `--day-du`, cổng `tinh` + `chay` (`KHONG_TRINH_DUYET=1`) ĐẠT; K8 / K9 / K10 không tăng; `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>` TRƯỚC `/ra-soat`.
  Bài cũ đổi có chủ đích → sửa thẳng VÀ có ca thuần đỏ trên gốc khi `KHONG_TRINH_DUYET=1` (bài học KH-TOPPING-1 A11).
- F5 Thử tay chủ quán (iPhone thật): đăng ký số mới bằng mã → tạo mật khẩu → iPhone hỏi lưu → đăng xuất → vào lại: chạm ô → Face ID tự điền → vào; nạp 10.000đ lần đầu → bảng PIN.

## Chỗ chung với KH-MUA-2 (song song)
`src/api.js` (mỗi việc chỉ THÊM hàm của mình, cuối tệp, có dòng chú thích tên việc), `src/kiemKhop/canTuPos.js` (mỗi việc chỉ dòng của mình), `src/dinhDang.js` (`LOI_DU_PHONG`: chỉ
thêm mã của mình), `src/pages/TheoDoiDon.jsx` (MK-1: MỘT dòng gọi `PinBatBuoc` ở khối "Đã nạp"; KHÔNG sửa chỗ khác), `src/App.jsx` (MK-1: đường `/taikhoan/matkhau` + ghi
`kh_sdt_may` sau đăng nhập), `src/main.jsx` (một dòng nhập CSS), `cong_cu/no_chu_cung.txt`. Việc gộp sau: chat gộp main mới vào nhánh bằng script.

## Phạm vi
- viec/KH-MK-1/**
- src/api.js
- src/luongDangNhap.js
- src/noiDung/dangNhap.js
- src/pages/DangNhap.jsx
- src/pages/TaiKhoan.jsx
- src/pages/MatKhauPin.jsx
- src/pages/ViTien.jsx
- src/pages/TheoDoiDon.jsx
- src/pages/ThanhToan.jsx
- src/components/PinSheet.jsx
- src/components/PinBatBuoc.jsx
- src/App.jsx
- src/duongDan.js
- src/duLieuKhach.js
- src/dinhDang.js
- src/kiemKhop/canTuPos.js
- src/noiDung/nd/taiKhoan.js
- src/noiDung/nd/viTien.js
- src/noiDung/nd/khungChung.js
- src/giaoDien/mat_khau.css
- src/main.jsx
- cong_cu/thu_KHMK1.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~300 dòng app (đăng nhập ~110, MatKhauPin ~80, PinSheet + PinBatBuoc ~60, api / lỗi / canTuPos ~30, máy nhớ số ~20) + ~50 CSS + ~450 thử.
**Phương án đơn giản nhất đã xét:** luồng mã HIỆN CÓ giữ nguyên, chỉ thêm bước cuối; `PinSheet` thêm một bước thay vì màn mới; quyết định bước là hàm thuần ở `luongDangNhap.js`.
Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG lưu mật khẩu / PIN ở bất kỳ đâu trên máy (localStorage, sessionStorage, IndexedDB, nhật ký, URL); KHÔNG gửi mật khẩu trong đường dẫn; KHÔNG `console.log` thân có mật khẩu.
- KHÔNG làm passkey / WebAuthn / Face ID riêng; KHÔNG thêm lối fetch; KHÔNG sửa `public/sw.js`, `thiet_ke/**`, `tu_chay/`, `.claude/`, `.github/`, `kiem_tra_truoc_khi_giao.js`,
  `TIEN_DO_APPKH.json`, `CLAUDE.md`, phần giao hàng (`ThanhToan.jsx` CHỈ được đụng khối hỏi đặt PIN khi trả bằng số dư nếu cần cho C2).
- Chỉ push `git push -u origin viec/KH-MK-1`. Không đụng `main`, không merge, không tạo PR.
