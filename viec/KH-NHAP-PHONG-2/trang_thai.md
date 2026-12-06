# KH-NHAP-PHONG-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (06.12.2026)
- Nhánh `viec/KH-NHAP-PHONG-2`, cây sạch, kho nông (`is-shallow-repository` = true).
- HEAD `9b1f494` · FETCH_HEAD `9b1f494` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  9b1f494 PHIEU: KH-NHAP-PHONG-2
  575eea8 gop-7: KH-HD-35 hop dong v35 + bai KHKHOP1 nhan /gift-card, so quyet dinh, TIEN-DO v99
  c599e7a KH-HD-35: chep hop dong POS v35 (v33 GIAO-MA-1, v34 VI-QUA-2, v35 QUA-TANG-1) + canTuPos co:true, go DA_HEN_POS gift card, loiQuay MA_AHA_DA_HET + GIFT_KHONG_GOP, bai cu theo v35
  ```

## Đã làm
- `src/khungNhin.js`:
  - `laMayIOS(nav)` — iPhone / iPad / iPod theo `userAgent`, iPadOS ("Macintosh" + `maxTouchPoints > 1`); `mayIOS(win)` = `laMayIOS(win.navigator) || trongAppIphone()` (khung App iPhone, `src/iphone.js:17`).
  - `khoaTuPhongIOS(win, doc)` — máy iOS: thẻ meta viewport thêm `maximum-scale=1` (lọc bản cũ trước, không nhân đôi). Máy khác: không đụng.
  - `theoDoiKhungNhin()` (gọi một lần từ `src/main.jsx:31`) gọi `khoaTuPhongIOS(window, document)` đầu tiên → `main.jsx` KHÔNG phải sửa.
  - `chuanLaiKhungNhin`: dòng đặt tạm `…, maximum-scale=1` giữ nguyên (trên iOS chính là bản cố định — đặt lại để iOS tính lại khung nhìn, lớp dự phòng KH-IOS-WEB-5 / KH-NHAP-PHONG-1 vẫn chạy); hẹn "trả lại gốc" CHỈ khi không phải iOS.
- Không đổi `index.html`, CSS, cỡ chữ. Không thêm thư viện.

## Bảng "chỗ vá → đột biến" (`viec/KH-NHAP-PHONG-2/dot_bien_tay.js`, việc chỉ đổi `src/` → đột biến tay như KH-VI-2)
| Chỗ vá | Đột biến | Kết quả |
|---|---|---|
| `theoDoiKhungNhin` gọi `khoaTuPhongIOS` lúc mở App | BV-BO-DONG-THEM-MAXIMUM-SCALE | bắt (37 · 3) |
| `khoaTuPhongIOS` chỉ trên iOS | VS-DAT-CA-TREN-ANDROID | bắt (34 · 6) |
| `chuanLaiKhungNhin` không trả gốc trên iOS | BV-CHUAN-LAI-LOC-MAT-BAN-CO-DINH | bắt (36 · 4) |
| `laMayIOS` nhận iPadOS | VS-NHAN-NHAM-IPADOS | bắt (34 · 6) |
| `laMayIOS` không nhận Mac thật | VS-MAC-THAT-LA-IOS | bắt (38 · 2) |
| `mayIOS` gồm khung App iPhone | BV-BO-KHUNG-APP-IPHONE | bắt (39 · 1) |
| `khoaTuPhongIOS` lọc bản cũ (không nhân đôi) | VS-NHAN-DOI-MAXIMUM-SCALE | bắt (37 · 3) |

Tên đột biến: BV-BO-DONG-THEM-MAXIMUM-SCALE, VS-DAT-CA-TREN-ANDROID, BV-CHUAN-LAI-LOC-MAT-BAN-CO-DINH, VS-NHAN-NHAM-IPADOS, VS-MAC-THAT-LA-IOS, BV-BO-KHUNG-APP-IPHONE, VS-NHAN-DOI-MAXIMUM-SCALE.
Đối chứng xanh (40 · 0 có Chromium; 28 · 0 không trình duyệt). Không trình duyệt: cả 7 cũng bị bắt.

## A3 — bảng rà ô nhập (390 px, cỡ chữ TÍNH RA bằng `getComputedStyle` trong Chromium, App thật dựng bằng esbuild + đủ 37/37 tệp CSS theo thứ tự thật)
Công cụ ở nháp (không vào kho): mở từng tuyến + thao tác mở bảng nổi; ô chỉ hiện sau thao tác khó dựng (POS giả chưa có) → "ô dò": đặt đúng thẻ + lớp + chuỗi lớp tổ tiên lấy từ JSX vào màn đang mở, đọc cỡ chữ theo CSS thật.
Kiểm tĩnh kèm theo: mọi luật `font-size` nhắm ô nhập trong `src/giaoDien/*.css` có độ ưu tiên ≤ (0,2,1), không `!important`, không `style={{fontSize}}` trên ô, không vùng contenteditable
→ luật KH-GD-1 `:is(#root, body) :is(input:not(…, .otp-in), textarea, select){font-size:16px}` (1,1,1) thắng ở MỌI ô, trừ `.otp-in` (bị loại khỏi luật đó).

| Màn / bảng | Ô (thẻ, id / lớp, loại) | px | Cách đo |
|---|---|---|---|
| /menu — tìm món | input[text] (menu.timGoiY) | 16 | mở tuyến |
| /mon/<món> — ghi chú món | input.note-in | 16 | mở tuyến |
| /giohang — mã giảm | input[text] (gio.ma) | 16 | mở tuyến |
| /thanhtoan — Giao tận nơi (địa chỉ giao) | input.gh-dia-chi · .gh-phuong · .gh-chi-tiet · .gh-ten · .gh-sdt[tel] · .gh-ghi-chu | 16 · 16 · 16 · 16 · 16 · 16 | mở tuyến + chạm "Giao" |
| /uudai/vi — nhập mã thẻ quà | input[text] (NhapMaQua) | 16 | mở tuyến |
| /nhanqua — mã thẻ quà | input[text] (NhapMaQua) | 16 | mở tuyến |
| /uudai — mã hoá đơn tích điểm | input#ma-bill | 16 | mở tuyến |
| /dangnhap — SĐT, mật khẩu | input#sdt[tel] · input#mat-khau[password] | 16 · 16 | mở tuyến |
| /dangnhap — bước mã | **input#ma.otp-in** | **13.5** | mở tuyến + nhận mã — xem Phát hiện |
| /dangnhap — Thông tin của bạn | input#ten · #dia-chi · #ma-gioi-thieu | 16 · 16 · 16 | mở tuyến + mã |
| /taikhoan/thongtin — hồ sơ | input#ten-toi · #ngay-sinh[date] · #dia-chi-toi | 16 · 16 · 16 | mở tuyến |
| /taikhoan/thongtin — email | input#email-toi[email] (trong .card.pf-card > .pf-row) | 16 | ô dò |
| /taikhoan/matkhau — mật khẩu | input#mk-cu · #mk-moi · #mk-lai [password]; input.mk-an (ẩn, aria-hidden, chỉ đọc) | 16 · 16 · 16 · 16 | mở tuyến |
| /taikhoan/matkhau — nhận mã (NhanMa trong .card.pf-card) | **input#ma.otp-in** | **13.5** | ô dò — xem Phát hiện |
| /kehoach — tìm việc | input#timViec[search] | 16 | mở tuyến |
| /kehoach — bảng thêm việc | input#addTitle | 16 | chạm "Thêm việc" |
| /kehoach — bảng thêm việc: lặp n lần / đến ngày / tên tiếng nhắc | input.bn-n[number] · input[date] (.bn-den) · input[text] (.bn-tieng) | 16 · 16 · 16 | ô dò |
| /kehoach/ngaycannho — người thân | input.tl-in[text] · .tl-in[number] | 16 · 16 | chạm "Thêm" |
| /kehoach/xeco — xe | input.tl-in[text] ×2 · .tl-in[number] | 16 | chạm "Thêm" |
| /kehoach/xeco — nhật ký km / km nhanh | input.tl-in[number] (.sheet) · input[number] (.car-km) | 16 · 16 | ô dò |
| /kehoach/uongthuoc — thuốc | input.tl-in[text] ×3 | 16 | chạm "Thêm" |
| /kehoach/vankhan — văn khấn | input[text] ×3 (tín chủ…) · input#vk-nm | 16 | mở tuyến / chạm "Thêm" |
| /tracnghiem/ketqua — góp ý | textarea.note-in (.card.tcr-sec.tcr-det) | 16 | ô dò |
| /uudai/thequa — chia sẻ tự chép | input.gc-tu-chep (chỉ đọc) | 16 | ô dò |
| /tai — mã tải App | input.tai-ma-o (chỉ đọc) | 16 | ô dò |
| /admin — đăng nhập tài khoản POS | input.cs-in[text] · .cs-in[password] | 16 · 16 | mở tuyến |
| /admin — Chế độ sửa: tìm chữ / ghi chú / bảng sửa | input.cs-in.cs-tim[search] · textarea.cs-ta · input.cs-in · select (.cs-feat) | 16 · 16 · 16 · 16 | ô dò |
Tiện ích theomua / ngayle / saptoi / chuky: không có ô nhập (mở tuyến + chạm mọi nút "Thêm/+": 0 ô).

## Phát hiện
- **Ô mã 6 số `.otp-in` tính ra 13.5px (demo 26px)** ở /dangnhap bước nhập mã (`src/pages/DangNhap.jsx:181`) và Đổi mật khẩu / Quên PIN — nhận mã (`src/pages/MatKhauPin.jsx:45`).
  Vì sao: trong demo ô này ở bảng nổi `xPanel` (`thiet_ke/app_kh_demo.html:4639`, 26px); App đặt nó trong `.card.pf-card` → luật demo `.pf-card input:not([type=checkbox])` 13.5px (`src/giaoDien/demo_1.css:373`, (0,2,1))
  thắng `.otp-in` 26px (`demo_1.css:399`, (0,1,0)); luật 16px của KH-GD-1 (`giaoDien.css:141`) cố ý loại `.otp-in` vì tưởng 26px. Không do demo (khác vị trí so với demo).
  Đây là ô iPhone hay tự phóng nhất (khách nào đăng nhập cũng chạm). Việc này KHÔNG sửa (phiếu cấm đổi CSS; cách 1 đã chặn tự phóng trên iOS). Đề xuất việc sau (chủ quán chọn):
  trả ô mã về 26px như demo, ví dụ `.pf-card .otp-in{ font-size:26px; }` ở `src/giaoDien/giaoDien.css` (cạnh dòng 67) — đúng demo, ≥ 16px.

## Câu hỏi
(không)

## Bài thử cũ sửa
Không sửa bài cũ: `thu_KHNHAP1` (28 · 0), `thu_KHIOSWEB5` (337 · 0) xanh nguyên — máy giả của hai bài không có `navigator` và Chromium không phải iOS → đi đường "máy khác" (cách cũ).
