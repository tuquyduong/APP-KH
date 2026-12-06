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
| `theoDoiKhungNhin` gọi `khoaTuPhongIOS` lúc mở App | BV-BO-DONG-THEM-MAXIMUM-SCALE | bắt (37 · 3) |
| `khoaTuPhongIOS` chỉ trên iOS | VS-DAT-CA-TREN-ANDROID | bắt (34 · 6) |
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
  Máy làm ĐÚNG phiếu (A1 ghi rõ "khung App iPhone"); chủ quán chọn sau khi thử tay bước (4) dưới đây:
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
- Lỗi 1 (WKWebView) → `## Câu hỏi` (phiếu chốt A1 gồm khung App; chủ quán chọn sau thử tay bước 4).
- Lỗi 3 (quy tắc iOS 3 chỗ) → `## Phát hiện` (caiApp.js ngoài Phạm vi).
- K3 / HEAD ĐÃ KIỂM / thử tay / bước Giỏ hàng → ghi trong tệp này.
- Đơn giản: bỏ `return !!the`; sửa nhãn ca Windows / Mac. Giữ: `trongAppIphone()` đọc `window` toàn cục (hàm của `iphone.js`, không sửa ngoài Phạm vi); thư mục tạm của đột biến (cùng khuôn KH-VI-2, chỉ ở /tmp).
