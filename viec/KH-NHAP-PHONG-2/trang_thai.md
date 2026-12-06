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
  - `chuanLaiKhungNhin` (sửa ở vòng soát 1): máy khác giữ nguyên cách cũ (tạm `…, maximum-scale=1` rồi trả gốc). Máy iOS: thẻ đã sẵn bản cố định, ghi lại y hệt thì không đổi gì
    → tạm ghi chuỗi KHÁC `…, maximum-scale=1, minimum-scale=1` (khoá tỉ lệ về 1) rồi 100 ms sau trả về bản cố định; không bao giờ gỡ `maximum-scale=1` trên iOS.
    Hàm lọc `boGioiHan` bỏ cả `maximum-scale` lẫn `minimum-scale` App tự thêm → hai lần gọi nối nhau (visibilitychange + pageshow) không lấy bản tạm làm gốc.
    Có thu màn thật trên iPhone hay không: máy không thử được (Chromium không mô phỏng phóng của iOS) — thử tay K4.
- Không đổi `index.html`, CSS, cỡ chữ. Không thêm thư viện.

## Bảng "chỗ vá → đột biến" (`viec/KH-NHAP-PHONG-2/dot_bien_tay.js`, việc chỉ đổi `src/` → đột biến tay như KH-VI-2)
| Chỗ vá | Đột biến | Kết quả |
|---|---|---|
| `theoDoiKhungNhin` gọi `khoaTuPhongIOS` lúc mở App | BV-BO-DONG-THEM-MAXIMUM-SCALE | bắt (41 · 3) |
| `khoaTuPhongIOS` chỉ trên iOS | VS-DAT-CA-TREN-ANDROID | bắt (38 · 6) |
| `chuanLaiKhungNhin` không trả gốc trên iOS | BV-CHUAN-LAI-LOC-MAT-BAN-CO-DINH | bắt (40 · 4) |
| `laMayIOS` nhận iPadOS | VS-NHAN-NHAM-IPADOS | bắt (38 · 6) |
| `laMayIOS` không nhận Mac thật | VS-MAC-THAT-LA-IOS | bắt (42 · 2) |
| `mayIOS` gồm khung App iPhone | BV-BO-KHUNG-APP-IPHONE | bắt (43 · 1) |
| `khoaTuPhongIOS` lọc bản cũ (không nhân đôi) | VS-NHAN-DOI-MAXIMUM-SCALE | bắt (41 · 3) |
| iOS đang phóng: ghi chuỗi KHÁC bản cố định (vòng soát 1) | BV-IOS-GHI-LAI-Y-HET | bắt (40 · 4) |
| `boGioiHan` lọc cả minimum-scale (vòng soát 1) | VS-LOC-THIEU-MINIMUM-SCALE | bắt (42 · 2) |

Tên đột biến: BV-BO-DONG-THEM-MAXIMUM-SCALE, VS-DAT-CA-TREN-ANDROID, BV-CHUAN-LAI-LOC-MAT-BAN-CO-DINH, VS-NHAN-NHAM-IPADOS, VS-MAC-THAT-LA-IOS, BV-BO-KHUNG-APP-IPHONE, VS-NHAN-DOI-MAXIMUM-SCALE, BV-IOS-GHI-LAI-Y-HET, VS-LOC-THIEU-MINIMUM-SCALE.
Đối chứng xanh (44 · 0 có Chromium; 30 · 0 không trình duyệt). Không trình duyệt: cả 9 cũng bị bắt.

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
| /kehoach/xeco — hạng mục bảo dưỡng (`XeCo.jsx:68, 72, 73`) và nhật ký: việc khác / phí / nơi (`XeCo.jsx:102, 104, 105`) | input.tl-in[text] · .tl-in[number] ×2 · .tl-in[text] · .tl-in[number] · .tl-in[text] | 16 ×6 | cùng lớp `.tl-in` đã đo (ô dò `.sheet .tl-in` và "Thêm" xe = 16) + kiểm tĩnh (luật `.tl-in` 14px (0,1,0) thua luật 16px (1,1,1)) |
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

- **Quy tắc nhận máy iOS nay ở 3 chỗ** (agent soát bắt): `src/khungNhin.js` `laMayIOS` (mới), `src/caiApp.js:23` (trong `loaiMay`) và `src/caiApp.js:34` (`laKhungIphone`) — cùng biểu thức
  `/iPhone|iPad|iPod/ || (/Macintosh/ && cảm ứng)`. Không dùng lại được `loaiMay` (Zalo / trình duyệt nhỏ đi nhánh `trinh-duyet-nho` TRƯỚC khi xét iOS — `caiApp.js:21`), sửa `caiApp.js` thì ra ngoài Phạm vi.
  Đề xuất việc sau: `caiApp.js` gọi `laMayIOS` của `khungNhin.js` (hoặc chuyển hàm về một tệp chung) + phép kiểm tĩnh chặn biểu thức `iPhone|iPad|iPod` xuất hiện ở hơn MỘT tệp `src/`.
- (soát vòng 2) Sau việc này iOS không tự phóng nữa, nên "đang phóng" trên iOS chỉ còn do khách TỰ chụm. Đường rời ô nhập (KH-NHAP-PHONG-1, `src/khungNhin.js` `sauKhiRoiO`) vì thế sẽ
  thu lại cả phóng CÓ CHỦ Ý: khách chụm để đọc ô địa chỉ, gõ xong rời ô → 300 ms sau màn bật về. Phiếu dặn giữ đường này làm lớp dự phòng nên KHÔNG đổi; chủ quán xem khi thử tay — thấy phiền thì
  việc sau có thể tắt đường rời ô trên iOS (giữ trên Android).
- Bước thử tay K4(2) của phiếu nói "Giỏ hàng → ô ghi chú": Giỏ hàng chỉ có ô mã giảm (`src/pages/GioHang.jsx:178`); ghi chú món ở Trang món (`src/pages/TrangMon.jsx:113`). Đã chỉnh trong mục Thử tay dưới đây.

## Câu hỏi
- **Khung App iPhone và Zalo / Facebook trên iPhone có thể MẤT chụm phóng** (agent soát nêu; máy không thử được). Safari bỏ qua `maximum-scale` với thao tác chụm (nên phiếu nói "vẫn chụm phóng được"),
  nhưng khung App iPhone (Capacitor), trình duyệt trong Zalo / Facebook / Messenger và Chrome / Firefox / Edge trên iPhone (đều có UA "iPhone" → `laMayIOS` đặt maximum-scale=1) là WKWebView — mặc định WKWebView TÔN TRỌNG `maximum-scale` (cài đặt `ignoresViewportScaleLimits` mặc định tắt) → ở đó
  chạm ô nhập hết tự phóng, nhưng khách cũng KHÔNG chụm phóng được (giống Android nếu đặt). Hợp đồng cầu nối (`thiet_ke/HOP_DONG_CAU_NOI_IOS.md`) không nói khung có bật cài đặt đó.
  Máy làm ĐÚNG phiếu (A1 ghi rõ "khung App iPhone"); chủ quán chọn sau khi thử tay bước 2 (làm trong Safari, App iPhone, Zalo — mục Thử tay dưới đây):
  (a) giữ như bây giờ — hết tự phóng ở mọi nơi trên iPhone; trong App iPhone / Zalo không chụm phóng được;
  (b) như (a) + nhờ kho iPhone bật `ignoresViewportScaleLimits = true` cho khung App (khi đó App iPhone vẫn chụm phóng được; Zalo thì App không điều khiển được) — đề xuất của máy;
  (c) chỉ đặt trên Safari, bỏ khung App / Zalo / Chrome iOS (App iPhone sẽ còn tự phóng như lỗi chủ quán báo 06.12).

## Bài thử cũ sửa
Không sửa bài cũ: `thu_KHNHAP1` (28 · 0), `thu_KHIOSWEB5` (337 · 0) xanh nguyên — máy giả của hai bài không có `navigator` và Chromium không phải iOS → đi đường "máy khác" (cách cũ).

## Thử tay cho chủ quán (iPhone — đóng hẳn App / tải lại một lần cho bản mới)
Làm trong **Safari**, **App iPhone** và **Zalo** (mở link tuquyduong.com trong Zalo); nơi nào chụm phóng KHÔNG được thì ghi lại (cho mục Câu hỏi).
1. Menu → chạm ô tìm món; Trang món → ô ghi chú; Thanh toán → Giao tận nơi → ô địa chỉ; Ví → ô nhập mã thẻ quà; Đăng nhập → ô mã 6 số: màn KHÔNG phóng.
2. Chụm hai ngón → phóng to được; thả, kéo về bình thường.
3. Đang phóng (chụm) → vuốt về màn hình chính → mở lại: màn trở về bình thường (lớp dự phòng KH-IOS-WEB-5).

## Soát độc lập — vòng 1 (agent soát, chép nguyên)
```
KHÔNG ĐẠT

Kết luận ngắn: code đúng phạm vi và bài thử có giá trị thật. Nhưng việc dựa trên hai khẳng định về iOS mà không có căn cứ. Một trong hai có thể làm khách dùng App iPhone và Zalo mất chụm phóng. K3 cũng chưa được ghi, và cổng tĩnh đang đỏ.

LỖI TÌM ĐƯỢC:
- src/khungNhin.js:21-22, viec/KH-NHAP-PHONG-2/ke_hoach.md:39, phieu.md:11 — Câu "iOS bỏ qua maximum-scale với thao tác người dùng → khách vẫn chụm phóng" chỉ đúng với Safari. Nhưng `mayIOS` (khungNhin.js:18) cố ý gồm cả khung App iPhone (`trongAppIphone()`, WKWebView), và nhận theo userAgent "iPhone" nên cũng gồm Zalo / Facebook trên iPhone (WKWebView). Với WKWebView, cài đặt `ignoresViewportScaleLimits` mặc định là false, tức là nó TÔN TRỌNG maximum-scale=1. Nếu vậy, khách dùng App iPhone và Zalo trên iPhone sẽ MẤT chụm phóng, giống Android — đúng điều phiếu muốn tránh. Kho này không có hợp đồng nào nói khung App bật cài đặt đó: grep `ignoresViewportScaleLimits|zoom|WKWebView` trong thiet_ke/HOP_DONG_CAU_NOI_IOS.md cho 0 kết quả. Bước thử tay K4 (phieu.md:34-35) chỉ thử Safari tại tuquyduong.com, nên không phủ luồng này. — K1 (khẳng định không căn cứ) + K5 (có thể chặn oan).
- viec/KH-NHAP-PHONG-2/trang_thai.md:18 và ke_hoach.md:16 — Câu "đặt lại để iOS tính lại khung nhìn, lớp dự phòng KH-IOS-WEB-5 / KH-NHAP-PHONG-1 vẫn chạy" không có căn cứ.
  - Trên iOS, thẻ meta đã là `…, maximum-scale=1`, nên khungNhin.js:45 ghi lại ĐÚNG chuỗi cũ. Trước khi vá, cách chuẩn lại chạy được là nhờ ĐỔI nội dung thẻ: thêm maximum-scale khiến tỉ lệ bị kẹp về 1.
  - Ghi chuỗi giống hệt rất có thể không làm gì, nên cách sửa "App mở lại còn phóng ~1,2" (KH-IOS-WEB-5) trên iOS có thể đã mất tác dụng.
  - Bài thử (thu_KHNHAP2.js:85-90, 135-142) chỉ so chuỗi thẻ meta trên máy giả hoặc Chromium, không chứng minh được việc thu lại thật trên iOS.
  — K1 + K5 (có thể làm hỏng lại KH-IOS-WEB-5 trên iOS).
- src/khungNhin.js:16 — Cách nhận máy iOS bây giờ nằm ở 3 chỗ: thêm `laMayIOS` cạnh src/caiApp.js:23 (`loaiMay`) và src/caiApp.js:34 (`laKhungIphone`), cùng một biểu thức `/iPhone|iPad|iPod/ … Macintosh && chạm`. Trái luật "một quy tắc — một hàm" (LUAT §2, tiêu chí 3–4). Kế hoạch (ke_hoach.md:42) chỉ rà chỗ nào đụng thẻ meta, bỏ sót quy tắc nhận máy. Ít nhất phải ghi `## Phát hiện` (caiApp.js nằm ngoài Phạm vi). — K4 (đường song song).
- Chưa ghi K3:
  - trang_thai.md không có kết quả npm test / --day-du / cổng, cũng không có "HEAD ĐÃ KIỂM".
  - `node tu_chay/cong.js tinh . 9b1f494^ HEAD viec/KH-NHAP-PHONG-2` → "✗ [A19] … thiếu dòng HEAD ĐÃ KIỂM — CỔNG ĐỎ (TĨNH)".
  — Nghiệm thu, đây là phần máy làm được.
- trang_thai.md không có 1–3 thao tác để chủ quán thử tay (LUAT §6.4). Ngoài ra bước K4(2) trong phiếu nói "Giỏ hàng → ô ghi chú", nhưng ô đó không có: src/pages/GioHang.jsx chỉ có một ô nhập (dòng 178, mã giảm); ghi chú món nằm ở /mon (input.note-in, TrangMon.jsx:113). Báo cáo không chỉnh lại bước này. — K1 (nhẹ).

NGHI NGỜ:
- Chuyện WKWebView có tôn trọng maximum-scale hay không (lỗi 1) và chuyện ghi lại chuỗi y hệt có thu được màn hay không (lỗi 2): từ đây không thử được trên iPhone thật. Phải thử tay trong khung App iPhone và trong Zalo trên iPhone: (a) chụm phóng, (b) đang phóng → xuống nền → mở lại.
- Chỉ phóng / thu được bằng thao tác người dùng (Safari), không có lệnh nào làm thay. Cách 1 chặn tự phóng; nhưng khách TỰ chụm phóng rồi rời ô / quay lại App thì có thể không còn cách nào thu về trên iOS. Cách gọn hơn nên xét: lúc đang phóng trên iOS, ghi một chuỗi KHÁC (ví dụ thêm `initial-scale=1` tạm thời) rồi trả về bản cố định.

Trả lời 8 mục:
1. K3 — bài thử có giá trị. Tôi chạy bài mới trên code gốc (chép vào nháp): `KHONG_TRINH_DUYET=1` → "3 đạt · 3 hỏng", khớp bang_chung_do.txt:3-16. Ca đỏ có ca hành vi (thu_KHNHAP2.js:81-84: iPhone mở App → meta chưa có maximum-scale), không chỉ ca "có hàm". Đã vá: 40·0 (có Chromium), 28·0 (không trình duyệt). Viết hàm suông không qua được, vì có các ca Android / Windows / Mac không được đụng thẻ meta (thu_KHNHAP2.js:66-76) và ca chống nhân đôi (dòng 42, 57-59). Đột biến: tôi chạy lại dot_bien_tay.js, bắt đủ 7/7, đối chứng xanh. Lỗ hổng: không ca nào kiểm được thu khung thật trên iOS (xem NGHI NGỜ).
2. K4 — grep `viewport|maximum-scale|visualViewport|userAgent|maxTouchPoints|iPad|Macintosh|user-scalable` trong src/ + index.html.
   - Thẻ meta: chỉ src/khungNhin.js (24-25, 41-46) và index.html:5. Cả hai đã xử lý; index.html không đổi.
   - Nhận máy iOS theo userAgent: còn 4 chỗ ngoài khungNhin là caiApp.js:23, :34, :100, TaiApp.jsx:41. Không chỗ nào đụng thẻ meta, nhưng trùng quy tắc (lỗi 3). BangCaiApp.jsx:86 chỉ đọc tên trình duyệt.
3. K5 — các luồng:
   - Android Chrome và máy tính: không đổi (khungNhin.js:24; ca thu_KHNHAP2.js:73-76, 145). Android vẫn chụm phóng được.
   - Mac thật (maxTouchPoints 0): không đổi.
   - Khung Capacitor Android: không đổi (dòng 67-70).
   - Không có navigator: laMayIOS trả false (dòng 53).
   - iPhone / iPad / iPadOS / Chrome iOS / Safari "xem bản máy tính": có maximum-scale=1.
   - Khung App iPhone và Zalo / Facebook trên iPhone: có maximum-scale=1 → nghi mất chụm phóng (lỗi 1).
   - Tải lại App trên iOS khi đang phóng: không chắc còn thu về (lỗi 2).
4. K1 — các trích dẫn trong ke_hoach.md khớp code: khungNhin.js:16-31 bản gốc, main.jsx:31, index.html:5, iphone.js:17. Mục Phát hiện `.otp-in` 13.5px ĐÚNG: `.pf-card input:not([type=checkbox])` (demo_1.css:373, độ ưu tiên (0,2,1), 13.5px) thắng `.otp-in` (demo_1.css:399, (0,1,0), 26px); giaoDien.css:141 loại `.otp-in`; giaoDien.css:67 chỉ đặt margin. Hai ô nằm trong `.card.pf-card` (DangNhap.jsx:151/181, MatKhauPin.jsx:43/45); trong demo ô này ở bảng nổi xPanel (app_kh_demo.html ~4639). Câu kiểm tĩnh "không !important trên ô, không style fontSize, không contenteditable" đúng theo grep. Câu sai / chưa có căn cứ: lỗi 1, lỗi 2.
5. Tiền — không đụng. Diff chỉ có khungNhin.js và bài thử, không gọi mạng hay dùng trường tiền nào.
6. dist — không commit. `--day-du` → 106 đạt · 0 hỏng (vite build xanh, K2d xanh), cây vẫn sạch.
7. Nghiệm thu: xem dòng dưới.
8. Đơn giản:
   - khungNhin.js:26 `return !!the` không ai dùng → bỏ.
   - khungNhin.js:18 `mayIOS(win)` lấy navigator từ `win` truyền vào nhưng `trongAppIphone()` đọc `window` toàn cục. Vì vậy bài thử phải gán `globalThis.window` (thu_KHNHAP2.js:63-70). Nên thống nhất một nguồn.
   - khungNhin.js:16 chép thêm quy tắc iOS (lỗi 3).
   - dot_bien_tay.js:140 tạo thư mục tạm bằng mkdtemp trong os.tmpdir() mà không dọn.
   - Nhãn ở thu_KHNHAP2.js:74 ghi "(Android: giữ chụm phóng)" cho cả windows / mac.
   - Phần còn lại gọn (khoảng 20 dòng code, một tệp, đúng Phạm vi).

NGHIỆM THU: 6/8 mục có bằng chứng.
- A1 — có: thu_KHNHAP2.js:49-96 + Chromium 141-142, chạy 40·0. Lưu ý: chỉ kiểm chuỗi meta, không kiểm chụm phóng / thu thật.
- A2 — có: thu_KHNHAP2.js:66-76, 92-96, 143-146. Tôi chạy lại thu_KHNHAP1 28·0 và thu_KHIOSWEB5 337·0 (có Chromium).
- A3 — có: trang_thai.md:35-69. Công cụ đo ở nháp, tôi không chạy lại; riêng `.otp-in` tôi đã kiểm bằng luật CSS.
- A4 — có: thu_KHNHAP2.js:101-103.
- K1 — có: bang_chung_do.txt, và tôi tái hiện được 3 hỏng trên code gốc.
- K2 — có: tôi chạy lại, 7/7 bị bắt.
- K3 — THIẾU, máy làm được. Tôi chạy: npm test 103·0, --day-du 106·0, cổng chay ĐẠT. Nhưng cổng tĩnh ĐỎ (A19) và trang_thai.md chưa ghi gì.
- K4 — chờ chủ quán thử tay. Các bước nên thêm khung App iPhone + Zalo, và sửa bước "Giỏ hàng → ô ghi chú".

CHƯA SOÁT ĐƯỢC:
- Hành vi thật trên iPhone: Safari, khung App (Capacitor — cấu hình WKWebView ở kho iPhone, không có ở đây), Zalo. Cụ thể: có còn tự phóng khi chạm ô nhập không, chụm phóng còn được không, đang phóng thì có thu về không.
- Toàn bộ bảng A3 (công cụ quét không có trong kho).
- Cổng trên GitHub.

BÀI HỌC:
- NGUYÊN TẮC (KHUON_LOI.md): "Hành vi của trình duyệt / WebView (iOS, Zalo, khung App) là khẳng định, phải có nguồn hoặc thử máy thật. Safari ≠ WKWebView. Mỗi luồng nhận máy (Safari, khung App, trình duyệt trong app) phải có một dòng thử tay riêng."
- NGUYÊN TẮC: "Cách sửa dựa trên ĐỔI thuộc tính (ghi tạm rồi trả lại) sẽ mất tác dụng khi thuộc tính đã sẵn giá trị đó. Thêm một điều kiện vào cách cũ thì phải chứng minh cách cũ vẫn có tác dụng."
- KHOÁ (bộ kiểm tĩnh): chặn biểu thức nhận máy iOS (`iPhone|iPad|iPod` / `Macintosh` + maxTouchPoints) xuất hiện ngoài MỘT tệp, để cùng một quy tắc không có hai chỗ.
```

### Xử lý vòng 1
- Lỗi 2 (ghi lại y hệt trên iOS) → SỬA trong Phạm vi: tạm ghi chuỗi khác (`…, minimum-scale=1`) rồi trả bản cố định; bài thêm ca "có ghi chuỗi KHÁC" (máy giả + Chromium); bài bắt thêm lỗi dính `minimum-scale` của bản sửa giữa chừng → `boGioiHan` lọc cả hai. Đột biến +2.
- Lỗi 1 (WKWebView) → `## Câu hỏi` (phiếu chốt A1 gồm khung App; chủ quán chọn sau thử tay bước 2 trong Safari / App iPhone / Zalo).
- Lỗi 3 (quy tắc iOS 3 chỗ) → `## Phát hiện` (caiApp.js ngoài Phạm vi).
- K3 / HEAD ĐÃ KIỂM / thử tay / bước Giỏ hàng → ghi trong tệp này.
- Đơn giản: bỏ `return !!the`; sửa nhãn ca Windows / Mac. Giữ: `trongAppIphone()` đọc `window` toàn cục (hàm của `iphone.js`, không sửa ngoài Phạm vi); thư mục tạm của đột biến (cùng khuôn KH-VI-2, chỉ ở /tmp).

## Soát độc lập — vòng 2 (agent soát, chép nguyên)
```
KHÔNG ĐẠT (chỉ vì K3 chưa ghi. Phiên chính đang chạy và sẽ ghi K3 sau, nên nếu K3 xanh và có dòng HEAD ĐÃ KIỂM thì việc này thành ĐẠT có điều kiện, kèm các sửa nhẹ dưới đây. Không tìm thấy lỗi nặng trong code.)

LỖI TÌM ĐƯỢC:
- Chú thích trong code còn ghi một câu mà vòng 1 đã thừa nhận là sai với WKWebView (khuôn K1, nhẹ):
  - src/khungNhin.js:21-22 ghi "khách vẫn chụm phóng được (iOS bỏ qua maximum-scale…)", không có điều kiện gì.
  - Cùng ý đó ở src/khungNhin.js:31 và cong_cu/thu_KHNHAP2.js:3.
  - Trong khi đó trang_thai.md:89-91 (## Câu hỏi) đã nhận câu này chỉ đúng với Safari. mayIOS (khungNhin.js:18) cố ý gồm cả khung App và Zalo.
  - Cách sửa: ghi "Safari" và trỏ tới Câu hỏi.
- src/khungNhin.js:42 vẫn ghi "nội dung đã LỌC maximum-scale", nhưng boGioiHan (dòng 19) nay lọc cả minimum-scale. Chú thích cũ (K1, rất nhẹ).
- Câu hỏi WKWebView (trang_thai.md:89-95) và bước thử tay 4 (dòng 104) bỏ sót một luồng cùng khuôn (K4/K5):
  - Chrome, Firefox, Edge trên iPhone (CriOS/FxiOS/EdgiOS, đã được nhận riêng là 'ios-khac' ở src/caiApp.js:24) cũng là WKWebView.
  - Facebook và Messenger được nêu trong Câu hỏi nhưng không có bước thử tay.
  - Tất cả đều có UA "iPhone", nên laMayIOS (khungNhin.js:16) đặt maximum-scale=1 cho chúng. Chụm phóng ở đó cũng chưa biết còn hay mất.
  - Nên thêm vào Câu hỏi và bước 4 (gộp lại để giữ 1–3 thao tác).
- Thử tay trong trang_thai.md:100-104 có 4 bước, trong khi LUAT §6.4 ghi "đúng 1–3 thao tác". Gộp bước 4 vào bước 1–2 (ghi "làm trong Safari, App iPhone, Zalo"). Nhẹ.
- Bảng A3 (trang_thai.md:65-66) chưa đủ các ô ở màn Xe cộ (A3, nhẹ):
  - Đã có XeCo.jsx:44-46, 99, 149.
  - Còn thiếu XeCo.jsx:68, 72, 73 (hạng mục bảo dưỡng) và 102, 104, 105 (nhật ký: việc khác, phí, nơi).
  - Phép kiểm tĩnh ở trang_thai.md:42-43 vẫn suy ra 16px cho các ô này. Nhưng phiếu A3 đòi "có số px từng ô", nên nên thêm dòng (ghi là "ô dò" hoặc "suy từ luật").

NGHI NGỜ:
- Cách xử lý lỗi 2 (tạm ghi `…, maximum-scale=1, minimum-scale=1` rồi 100 ms sau trả về bản cố định, khungNhin.js:43-46): logic đúng.
  - Gọi nối hai lần vẫn đúng nhờ boGioiHan (dòng 19).
  - Trên máy không phải iOS thì không bao giờ có minimum-scale.
  - Trong WKWebView vốn tôn trọng giới hạn, tỉ lệ luôn là 1, nên nhánh đặt lại thẻ meta không chạy.
  - Tác hại của minimum-scale=1 trong 100 ms: không thấy. Với width=device-width, bề rộng bố cục không đổi. Cùng lắm trang tính lại bố cục một lần.
  - Việc Safari (vốn bỏ qua giới hạn tỉ lệ với thao tác người dùng) có thật sự thu về 1 khi đổi thẻ meta hay không thì không kiểm được. Điều này cũng đúng với cách cũ của KH-IOS-WEB-5 trên iOS ≥ 10. Thử tay bước 3 phủ chuyện này, và trang_thai.md:21 đã ghi rõ.
- Hệ quả mới trên iOS Safari: sau khi vá, iOS không tự phóng nữa, nên tỉ lệ khác 1 chỉ còn do khách TỰ chụm. Vì vậy đường rời ô nhập (khungNhin.js:66-68, 76) giờ chỉ còn tác dụng xoá phóng CÓ CHỦ Ý của khách: khách chụm để đọc ô địa chỉ, gõ xong, sau 300 ms màn bật về. Phiếu dặn "giữ làm lớp dự phòng" nên đây không phải lỗi. Nên ghi Phát hiện để chủ quán biết sau thử tay K4.
- Lỗi 1, chuyển thành Câu hỏi: hợp lý, vì phiếu A1 ghi rõ "khung App iPhone" và máy không thử được. Câu "mặc định WKWebView tôn trọng maximum-scale (ignoresViewportScaleLimits = false)" là tài liệu Apple, kho không có nguồn. grep `ignoresViewport|zoom|scale|WKWebView` trong thiet_ke/HOP_DONG_CAU_NOI_IOS.md cho 0 dòng, khớp với lời trang_thai. Tôi không xác minh được Capacitor hay Zalo có bật cài đặt đó không.
- Lỗi 3, chuyển thành Phát hiện: hợp lý.
  - caiApp.js nằm ngoài Phạm vi.
  - loaiMay xét 'trinh-duyet-nho' trước iOS (caiApp.js:21-22) nên không dùng lại được.
  - laKhungIphone (caiApp.js:32-35) cũng không dùng thay được.

NGHIỆM THU: 6/8 mục có bằng chứng · mục thiếu: K3 (phiên chính đang chạy, ghi sau), K4 (thử tay chủ quán, chờ).
- A1 — thu_KHNHAP2.js:49-104 (máy giả) và :146-148 (Chromium iPhone + iPadOS). Tôi chạy: 44 đạt · 0 hỏng có Chromium; 30 · 0 với KHONG_TRINH_DUYET=1. Chỉ kiểm chuỗi trong thẻ meta, không kiểm phóng thật.
- A2 — thu_KHNHAP2.js:68-77, 82-88 (Android), 105-108, 150-151. Tôi chạy lại thu_KHNHAP1: 28 · 0. thu_KHIOSWEB5 tôi không tự chạy; trang_thai.md:98 ghi 337 · 0.
- A3 — trang_thai.md:40-74 (thiếu vài ô Xe cộ, xem trên).
- A4 — thu_KHNHAP2.js:111-114, xanh.
- K1 — tôi chạy trên cây gốc (/tmp/claude-0/s/838305370037/scratchpad/cay_goc, src/khungNhin.js giống `git show 9b1f494^`, bài thử giống hệt bản HEAD theo `diff -q`): 3 đạt · 3 hỏng, khớp bang_chung_do.txt:5-17.
  - Ca đỏ có ca hành vi, không chỉ ca "có hàm": dòng 10, theoDoiKhungNhin trên iPhone mà meta chưa có maximum-scale.
  - Bài kiểm sự VẮNG mặt mẫu nguy hiểm: Android / Windows / Mac / Capacitor Android không bị ghi (thu_KHNHAP2.js:71, 76). maximum-scale không nhân đôi (dòng 40-41, coDinh). Mọi lần ghi trên iOS đều còn maximum-scale=1 (dòng 98). Có ghi chuỗi KHÁC bản cố định (dòng 99-100).
  - Điểm yếu nhỏ: ca "chuỗi KHÁC" chỉ so `!==`, nên một đột biến ghi thêm dấu cách vẫn lọt.
- K2 — tôi chạy `node viec/KH-NHAP-PHONG-2/dot_bien_tay.js`: đối chứng xanh 30 · 0, bắt cả 9/9 đột biến (phiếu đòi ≥ 4).
- K3 — THIẾU, đúng như dự kiến.
  - Cổng tĩnh: `node tu_chay/cong.js tinh . 9b1f494^ HEAD viec/KH-NHAP-PHONG-2` → chỉ đỏ một lý do "[A19] thiếu HEAD ĐÃ KIỂM".
  - Tôi đã chạy `node kiem_tra_truoc_khi_giao.js --day-du` nhưng nó bị DỪNG khi hết hạn chạy nền 10 phút, không có kết quả. Lúc đó npm test của phiên chính chạy song song, nên hai lần dựng có thể tranh nhau. Tôi không chạy lại. Cây vẫn sạch (`git status` rỗng).
  - Phiên chính phải ghi kết quả npm test, --day-du, cổng chay và HEAD ĐÃ KIỂM.
- K4 — chờ chủ quán (trang_thai.md:100-104).

Trả lời 8 mục:
1. K3 bài thử: có giá trị, đỏ trên gốc (chi tiết ở dòng K1 trên).
2. K4 đường song song:
   - grep `viewport|maximum-scale|minimum-scale|user-scalable|visualViewport|iPhone\|iPad|Macintosh|maxTouchPoints` trong src/, index.html, public/.
   - Chỗ GHI thẻ meta viewport: chỉ src/khungNhin.js:25 và :45-46, cả hai đã xử lý. index.html:5 giữ nguyên.
   - QuanTri.jsx:204 và KiemKhop.jsx:27 chỉ thêm meta robots, không liên quan.
   - visualViewport chỉ ở khungNhin.js:35.
   - Ba sự kiện visibilitychange, pageshow, focusout đều đi qua chuanLaiKhungNhin (khungNhin.js:73-76), một chỗ sửa phủ cả ba.
   - Quy tắc nhận iOS theo UA: 3 chỗ có cùng biểu thức (khungNhin.js:16, caiApp.js:23, caiApp.js:34) và 2 chỗ chỉ đọc maxTouchPoints (caiApp.js:100, TaiApp.jsx:41). Đã ghi Phát hiện.
3. K5 chặn nhầm:
   - Android, máy tính, Mac thật (maxTouchPoints 0), Capacitor Android, không có navigator: thẻ meta không đổi.
   - iPhone, iPad, iPod, iPadOS: có maximum-scale=1.
   - Khung App iPhone, Zalo, Facebook, Chrome iOS: có thể mất chụm phóng (Câu hỏi; còn thiếu Chrome iOS).
   - Gọi nối visibilitychange + pageshow + focusout: hai hẹn giờ đều trả về bản cố định. Bản tạm không dính lại, nhờ boGioiHan, và đã có đột biến kiểm.
   - minimum-scale=1 tạm 100 ms: không thấy tác hại (xem Nghi ngờ).
4. K1: các trích dẫn trong ke_hoach.md và bang_chung_do.txt khớp code.
   - "Bản vá ĐẦU (8014869)" là commit trang_thai; code của bản vá đầu ở c77c41d, nhưng cây tại 8014869 chứa đúng code đó, nên chấp nhận được.
   - Chỗ chưa đúng: các chú thích nêu ở LỖI.
5. Tiền: không đụng. Thay đổi trong src/ chỉ có khungNhin.js; grep các từ tiền, điểm, ví, /api/kh trong phần thêm vào cho 0 dòng.
6. P1 dist: `.gitignore:2 dist/`, `git ls-files dist` rỗng, không commit dist. Không cần dựng lại để commit; --day-du tự dựng thử.
7. Nghiệm thu: xem dòng NGHIỆM THU.
8. Đơn giản:
   - Code gọn: khoảng 20 dòng, một tệp, đúng Phạm vi.
   - Gộp bước thử tay 4 vào 1–2.
   - Sửa 3 chú thích cũ.
   - dot_bien_tay.js:11 tạo thư mục tạm bằng mkdtemp mà không dọn (vòng 1 đã nêu, giữ lại có lý do; chấp nhận).

CHƯA SOÁT ĐƯỢC:
- Hành vi thật trên iPhone: còn tự phóng hay không; trong Safari, App iPhone, Zalo, Chrome iOS còn chụm phóng được không; minimum-scale tạm có thu màn về 1 không.
- Kết quả --day-du (bị dừng vì hết giờ).
- thu_KHIOSWEB5 (tôi không chạy lại).
- Bảng A3 (công cụ quét ở nháp, tôi không chạy lại).
- Cổng trên GitHub.

BÀI HỌC:
- NGUYÊN TẮC: khi đã thừa nhận một khẳng định là sai hoặc có điều kiện (đưa vào Câu hỏi), phải sửa luôn chú thích trong code và bài thử nói khẳng định đó. Không để code nói một đằng, trang_thai nói một nẻo.
- NGUYÊN TẮC: nhận máy theo UA "iPhone" là gồm MỌI WebView trên iPhone (Safari, Chrome/Firefox/Edge iOS, Zalo, Facebook, khung App). Câu hỏi và bước thử tay phải liệt kê đủ các luồng này.
- KHOÁ (đề xuất lại từ vòng 1): phép kiểm tĩnh chặn biểu thức `iPhone|iPad|iPod` xuất hiện ở hơn một tệp trong src/.
```

### Xử lý vòng 2
- Chú thích `src/khungNhin.js` (Safari / WKWebView + trỏ Câu hỏi; lọc max/min) và đầu `cong_cu/thu_KHNHAP2.js` → sửa (chỉ chú thích; bài chạy lại trên gốc 3 · 3 hỏng, vá 30 · 0 — `bang_chung_do.txt`).
- Câu hỏi thêm Chrome / Firefox / Edge iOS, Facebook / Messenger; thử tay gộp còn 3 bước (làm trong Safari, App iPhone, Zalo); bảng A3 thêm 6 ô Xe cộ; Phát hiện "đường rời ô nhập thu cả phóng có chủ ý trên iOS".
- Điểm yếu nhỏ "chuỗi KHÁC chỉ so !==": giữ (đột biến chỉ thêm dấu cách không phải lỗi có thật; ca đã bắt BV-IOS-GHI-LAI-Y-HET).
- K3: chạy ở HEAD sau sửa (xem mục K3).

## Soát độc lập — vòng 3 (agent soát, chép nguyên)
```
ĐẠT. Code và bài thử đúng. Còn 3 lỗi chữ trong giấy tờ, không đụng code. Nên sửa cùng lúc ghi K3 và dòng HEAD ĐÃ KIỂM vào trang_thai.md, không phải chạy lại bài.

LỖI TÌM ĐƯỢC:
- viec/KH-NHAP-PHONG-2/trang_thai.md:96 (và :182) — Mục Câu hỏi bảo chủ quán "chọn sau khi thử tay bước (4) dưới đây". Nhưng mục Thử tay nay chỉ còn 3 bước, vì vòng 2 rút xuống theo luật 1–3. Bước (4) không có, chủ quán sẽ đi tìm. Việc thử WKWebView thật ra nằm ở câu dẫn ("Làm trong Safari, App iPhone và Zalo… nơi nào chụm phóng KHÔNG được thì ghi lại") cộng với bước 2. Sửa thành "sau khi thử tay bước 2 (trong Safari, App iPhone, Zalo)". — K1
- viec/KH-NHAP-PHONG-2/trang_thai.md:27-28 — Bảng "chỗ vá → đột biến" ghi BV-BO-DONG-THEM-MAXIMUM-SCALE "37 · 3" và VS-DAT-CA-TREN-ANDROID "34 · 6". Hai số này của bản bài cũ (40 ca). bang_chung_do.txt ghi 41 · 3 và 38 · 6 (tổng 44), khớp đối chứng 44 · 0. Bảy dòng còn lại đã khớp. — K1, số cũ
- viec/KH-NHAP-PHONG-2/ke_hoach.md:39 — Vẫn còn câu "iOS vẫn chụm phóng (Apple bỏ qua maximum-scale với thao tác người dùng)" không nói điều kiện. Vòng 1 đã nêu đúng dòng này. Vòng 2 đã sửa ở khungNhin.js:21-23 và thu_KHNHAP2.js:3, nhưng bỏ sót ke_hoach.md. Chỉ đúng với Safari; WKWebView xem mục Câu hỏi. — K1, nhẹ (tệp kế hoạch)

NGHI NGỜ:
- src/khungNhin.js:49-50 — Chú thích của `sauKhiRoiO` vẫn tả lý do cũ: "iPhone tự phóng khi chạm ô < 16px… KHÔNG tự thu lại". Đây là lịch sử của KH-NHAP-PHONG-1 nên không sai. Nhưng sau việc này, trên iOS đường đó chỉ còn thu phóng do khách tự chụm. Ý này đã ghi ở Phát hiện, chú thích code thì chưa. Không bắt buộc sửa.
- Có chuẩn lại thật trên iOS hay không vẫn chưa ai chứng minh: ghi tạm `…, maximum-scale=1, minimum-scale=1` rồi trả về bản cố định. Bài thử chỉ so chuỗi thẻ meta. Đã đưa vào thử tay bước 3, nên hợp lệ.
- Tôi tự lần qua đường gọi nối nhau (visibilitychange + pageshow trong 100 ms): lần ghi thứ hai trùng chuỗi đang có, cả hai hẹn giờ đều trả về `tam`, không dính `minimum-scale`. Đúng như ca thu_KHNHAP2.js:85-90.

Kết quả soát theo 8 mục:
1. K3, bài thử có giá trị: có.
   - Chạy bài cuối trên cây gốc (/tmp/claude-0/s/838305370037/scratchpad/cay_goc; đã kiểm src/khungNhin.js trùng `git show 9b1f494` và bài trùng HEAD) với `KHONG_TRINH_DUYET=1` → 3 đạt · 3 hỏng, đúng 3 dòng ✗ trong bang_chung_do.txt.
   - Có một ca đỏ về hành vi: [iPhone] mở App → meta chưa có maximum-scale.
   - Trên code đã vá: 30 · 0 khi không có trình duyệt, 44 · 0 khi có Chromium.
   - Dòng `SỐ CA … 30` đúng với số GitHub đếm.
   - dot_bien_tay.js khi không có trình duyệt: đối chứng xanh 30 · 0, bắt đủ 9/9 đột biến.
2. K4, đường song song: grep `viewport|maximum-scale|minimum-scale|visualViewport` trong src/ và index.html. Chỉ khungNhin.js và index.html:5 đụng thẻ meta. Cả ba đường (visibilitychange, pageshow, focusout) đều đi qua `chuanLaiKhungNhin`. Cách nhận máy iOS bị chép ở caiApp.js:23 và :34; đã ghi Phát hiện vì ngoài Phạm vi.
3. K5, chặn nhầm: Android, Windows, Mac thật, khung Capacitor Android và trường hợp không có navigator đều không đụng thẻ meta (bài kiểm). thu_KHNHAP1 28 · 0, thu_KHIOSWEB5 31 · 0 (không trình duyệt), không sửa bài cũ. Chuyện WKWebView mất chụm phóng đã ghi ở Câu hỏi.
4. K1: các sửa vòng 2 đã đúng.
   - khungNhin.js:21-23 và 32-33 nói Safari / WKWebView, và nói lọc cả max lẫn min ở dòng 43.
   - thu_KHNHAP2.js:3 đã sửa.
   - Câu hỏi có đủ Zalo / Facebook / Messenger, Chrome / Firefox / Edge trên iPhone, và khớp chú thích code.
   - Bảng A3 có XeCo.jsx:68,72,73,102,104,105 (tệp ở src/components/XeCo.jsx); tôi đã soát grep từng dòng.
   - Lớp CSS dẫn trong A3 đúng: giaoDien.css:141 (1,1,1), tien_ich.css:27 `.tl-in` 14px, demo_1.css:373 và :399.
   - Phát hiện "đường rời ô nhập thu cả phóng có chủ ý" đã có.
   - Còn sai: 3 lỗi chữ ở trên.
5. Tiền: không đụng. Diff chỉ có khungNhin.js, bài thử và giấy tờ việc.
6. dist: không commit (`git diff --name-only | grep dist/` → 0), cây sạch.
7. Nghiệm thu: xem dòng NGHIỆM THU.
8. Đơn giản: code khoảng 20 dòng trong 1 tệp, đúng Phạm vi, không thấy cách gọn hơn.

NGHIỆM THU:    7/8 mục có bằng chứng.
- A1, A2, A4: thu_KHNHAP2, tôi chạy lại 44 · 0.
- A3: bảng ở trang_thai.md. Công cụ đo ở nháp nên tôi không chạy lại, chỉ kiểm từng dòng bằng grep và đọc CSS.
- K1: tôi tái hiện được trên gốc.
- K2: 9/9 bị bắt.
- K3: theo kết quả --day-du 106 · 0 phiên chính báo, cộng cổng chay sẽ ghi. Lưu ý: ở HEAD 0f4fb38, trang_thai.md chưa có mục K3 và dòng HEAD ĐÃ KIỂM. Cổng `tinh` hiện chỉ đỏ A19 (tôi đã chạy).
- Mục thiếu: K4 (chủ quán thử tay, đang chờ, hợp lệ).

CHƯA SOÁT ĐƯỢC:
- Hành vi thật trên iPhone: Safari, khung App, Zalo, Chrome iOS (tự phóng, chụm phóng, thu lại khi mở lại).
- Chạy lại công cụ đo A3 (không có trong kho).
- dot_bien_tay.js `--trinh-duyet` (tôi chỉ chạy bản không trình duyệt).
- Cổng chay và cổng trên GitHub (theo lệnh, không chạy).

BÀI HỌC:
- Bớt hay đánh số lại các bước thử tay thì phải grep mọi chỗ trỏ tới số bước ("bước (n)") trong trang_thai.md, ke_hoach.md và Câu hỏi.
- Sửa một khẳng định theo lời soát thì grep câu đó ở MỌI tệp của việc (code, bài thử, ke_hoach, trang_thai), không chỉ sửa ở tệp người soát dẫn.
- Bảng số đột biến trong trang_thai.md nên chép từ đầu ra của lần chạy cuối (bang_chung_do.txt), không giữ số của bản bài cũ.
```

### Xử lý vòng 3
- Ba lỗi chữ đã sửa: Câu hỏi trỏ "bước 2 (Safari, App iPhone, Zalo)" (cả dòng Xử lý vòng 1); bảng đột biến 41 · 3 / 38 · 6; `ke_hoach.md` câu chụm phóng nói rõ Safari / WKWebView.
- Chú thích `sauKhiRoiO` (nghi ngờ, không bắt buộc): giữ — đổi `src/` thì phải chạy lại toàn bộ kiểm; ý đã nằm ở Phát hiện.

## K3 — kiểm (ở HEAD 0f4fb38; các commit sau chỉ đổi tệp trong viec/KH-NHAP-PHONG-2/)
- `node kiem_tra_truoc_khi_giao.js --day-du` (gồm toàn bộ `npm test` + dựng app) ở 36d65b0 (commit đổi code cuối; 0f4fb38 chỉ thêm bang_chung_do) → **106 đạt · 0 hỏng**: K10 chữ cứng xanh, thu_KHNHAP1 28 · 0, thu_KHNHAP2 44 · 0, thu_KHIOSWEB5 337 · 0, vite build thành công, K2d xanh.
- `node tu_chay/cong.js chay . 9b1f494^ HEAD viec/KH-NHAP-PHONG-2` lần 1 (CÓ trình duyệt — sai cách, phiếu dặn KHONG_TRINH_DUYET=1) → CỔNG ĐỎ 3 lý do: [A16] SỐ CA 30 ≠ 44 (đếm có Chromium);
  [A13] thu_KHNAP1 127 · 1 (bài nạp ví chập chờn khi máy bận — chạy riêng ngay sau: 128 · 0; trong --day-du: 128 · 0; không liên quan khungNhin).
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 9b1f494^ HEAD viec/KH-NHAP-PHONG-2` (đúng như GitHub) → dòng cuối:

✓ CỔNG CHẠY ĐẠT

## Bài học
| Sự cố | Ngăn | Lý do / đề xuất |
|---|---|---|
| Bản vá đầu: iOS ghi lại thẻ meta y hệt → lớp thu màn KH-IOS-WEB-5 mất tác dụng (soát vòng 1) | **KHOÁ** (đã làm, trong Phạm vi) | ca "có ghi chuỗi KHÁC bản cố định" trong `thu_KHNHAP2.js` (máy giả + Chromium) + đột biến `BV-IOS-GHI-LAI-Y-HET` |
| Bản sửa giữa chừng dính `minimum-scale=1` khi hai lần gọi nối nhau (bài tự bắt) | **KHOÁ** (đã làm) | ca "mọi lần ghi … cuối cùng đúng bản cố định" + đột biến `VS-LOC-THIEU-MINIMUM-SCALE` |
| Khẳng định "iOS vẫn chụm phóng" chỉ đúng Safari, không đúng WKWebView (khung App, Zalo, Chrome iOS) — vòng 1, rồi còn sót trong chú thích / kế hoạch ở vòng 2, 3 | **NGUYÊN TẮC** (ngoài Phạm vi → đề xuất) | `KHUON_LOI.md` mục mới K4-bis/K9: "Đã gây: KH-NHAP-PHONG-2 06.12 — coi Safari = mọi trình duyệt iPhone. Dấu hiệu: khẳng định hành vi trình duyệt / WebView không nguồn, không thử máy thật. Chặn: ghi rõ luồng (Safari / khung App / Zalo / Chrome iOS) + mỗi luồng một dòng thử tay; sửa khẳng định thì grep nó ở MỌI tệp của việc." Giữ ≤ 120 dòng: gộp vào K1 nếu cần. |
| Quy tắc nhận máy iOS nay ở 3 chỗ (`khungNhin.js`, `caiApp.js:23`, `:34`) | **KHOÁ** (ngoài Phạm vi → đề xuất) | bộ kiểm `kiem_tra_truoc_khi_giao.js` thêm phép "biểu thức `iPhone\|iPad\|iPod` chỉ ở MỘT tệp `src/`"; ca đỏ = cây hiện tại (3 chỗ); việc sau gộp `caiApp.js` dùng `laMayIOS` |
| Ô mã `.otp-in` 13.5px (demo 26px) vì `.pf-card input` đè | BỎ (không phải bài học quy trình) | đã ghi `## Phát hiện` để chủ quán mở việc CSS |
| Chạy cổng `chay` có trình duyệt → A16 đỏ (đếm 44 thay 30) | **BỎ** | CLAUDE.md §9 + phiếu K3 đã dặn KHONG_TRINH_DUYET=1; lỗi tay một lần |
| Người gác chặn: B-PHANTICH ×3 (nối lệnh sau `node <script>`), B-CHUONGTRINH ×2 (xargs, until), B-CD-VITRI ×1 (cd giữa lệnh), SED-I ×1, B-BIMAT-CHU ×1 (chạy dot_bien_tay.js có `process.env` trước khi commit) | **BỎ** | luật đã ghi trong skill `/lam-viec`; làm lại đúng dạng ngay |
| `npm test` tiền cảnh quá 600 s bị đẩy nền, chạy trên bản cũ → phải chạy lại | **BỎ** | thao tác; dùng `--day-du` chạy nền một lần ở HEAD cuối |
| Bảng đột biến / số bước thử tay lệch sau khi sửa (soát vòng 3) | gộp vào NGUYÊN TẮC trên | "chép số từ lần chạy cuối; đổi số bước thì grep mọi chỗ trỏ tới" |
Dọn: không có lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` vừa có phép kiểm làm thay.

## Báo cáo 7 mục
- **VIỆC:** KH-NHAP-PHONG-2 — iPhone chạm ô nhập không tự phóng màn; không đổi cỡ chữ demo.
- **ĐÃ SỬA:** `src/khungNhin.js` (~25 dòng): `laMayIOS`, `khoaTuPhongIOS` (máy iOS luôn có `maximum-scale=1`, gọi từ `theoDoiKhungNhin` lúc mở App), `chuanLaiKhungNhin` trên iOS không gỡ bản cố định và tạm ghi chuỗi khác để chuẩn lại; Android / máy tính như cũ. `index.html`, CSS, `main.jsx` không đổi.
- **BÀI THỬ:** `cong_cu/thu_KHNHAP2.js` mới — gốc 3 · 3 hỏng (7 hỏng có Chromium), vá 30 · 0 (44 · 0 có Chromium); SỐ CA 30. Đột biến tay 9/9 bị bắt. Bài cũ thu_KHNHAP1 / thu_KHIOSWEB5 / thu_KHCAI1 xanh, không sửa. `--day-du` 106 · 0; ✓ CỔNG CHẠY ĐẠT.
- **ĐÃ RÀ K4:** chỗ ghi thẻ meta chỉ `khungNhin.js` (+ `index.html:5` không đổi); 3 đường visibilitychange / pageshow / focusout cùng qua `chuanLaiKhungNhin`. Quy tắc nhận iOS lặp ở `caiApp.js:23, :34` → Phát hiện. Rà MỌI ô nhập (A3): tất cả 16px trừ ô mã `.otp-in` 13.5px → Phát hiện.
- **CHƯA KIỂM:** hành vi thật trên iPhone (máy không có WebKit / iOS): còn tự phóng không, chụm phóng còn được không (đặc biệt App iPhone, Zalo, Chrome iOS — `## Câu hỏi`), đang phóng mở lại có thu về không. Chủ quán thử tay 3 bước ở mục Thử tay.
- **GIT:** nhánh `viec/KH-NHAP-PHONG-2`, mốc `9b1f494` (PHIEU); các commit KH-NHAP-PHONG-2 từ `19e4daf` tới HEAD; đã push. Không merge, không PR.
- **BÀI HỌC:** xem mục Bài học — 2 KHOÁ đã làm trong bài thử; 1 NGUYÊN TẮC (Safari ≠ WKWebView, grep khẳng định ở mọi tệp) và 1 KHOÁ (quy tắc iOS một tệp) đề xuất cho chat soát vì ngoài Phạm vi.

Nghiệm thu từng mục: A1 ✓ (thu_KHNHAP2 ca iPhone / iPad / iPadOS / khung App + Chromium iPhone, iPadOS) · A2 ✓ (ca Android / Windows / Mac / Capacitor Android + Chromium Android; thu_KHNHAP1 28 · 0, thu_KHIOSWEB5 337 · 0) · A3 ✓ (bảng rà ô nhập ở trên, 390 px, số px từng ô) · A4 ✓ (ca A4 đọc index.html) · K1 ✓ (bang_chung_do.txt) · K2 ✓ (9 đột biến ≥ 4, đủ 4 loại phiếu đòi) · K3 ✓ (--day-du 106 · 0, cổng chay ĐẠT, HEAD ĐÃ KIỂM dưới đây) · K4 ⏳ chờ chủ quán thử tay.

HEAD ĐÃ KIỂM: 0f4fb38

## Chat App KH khi gộp (06.12.2026)
- Câu hỏi chụm phóng → CHAT CHỐT (a): giữ như bản này — trên mọi máy iOS (Safari, App iPhone, Zalo / Chrome iOS) chạm ô nhập không còn tự phóng; trong App iPhone / Zalo có thể
  không chụm phóng được (như app thường). Không nhờ kho iPhone đổi gì lúc này (đơn giản, kịp khai trương); chủ quán thử tay xong muốn chụm phóng trong App iPhone thì làm (b) sau.
- Bảng rà ô nhập: mọi ô gõ chữ đo được đều 16px (giaoDien.css KH-GD-1 thắng) → lỗi phóng chủ quán gặp nhiều khả năng do bản cũ ở `app-kh.pages.dev`; việc này chặn hẳn ở iOS.
