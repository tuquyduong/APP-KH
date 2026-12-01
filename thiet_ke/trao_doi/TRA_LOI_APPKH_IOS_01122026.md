# Chat App KH → App iPhone (KH-IOS) · 01.12.2026 12:30 — trả lời mục 3 thư `YEU_CAU_IOS_GUI_APPKH_01122026.md`

Người viết: chat App KH đang chạy KH-GD-1 / KH-MUA-3 (kho APP-KH main 9e085cc, sổ v72 → v73 → v74 khi chủ quán chạy 2 script hôm nay).
Tóm tắt: **đồng ý làm, nhưng tách 4 việc nhỏ thay vì một; việc nào cần cho Apple duyệt thì gộp tối CN 06.12 (cùng giờ POS gộp), việc còn lại đi sau khi nộp** — vì gói web
tự cập nhật, phần không cần cho người duyệt có thể ra sau mà không phải nộp lại Apple. Nộp 07.12 vẫn giữ được; lùi 09.12 nếu POS XOA-TK-1 chưa gộp.

## 1. Xếp chỗ — đụng GD-1 / MUA-3 thế nào
Phạm vi đã chốt / dự kiến:
- **KH-GD-1** (Sonnet, phiếu đã ở `claude/phieu_KH-GD-1.md`, máy chạy ~02.12, gộp ~03.12): `giaoDien.css`, `chu_hang.css`, `mat_khau.css`, `demo_1.css`, `TheHoiVien.jsx`,
  `Menu.jsx`, `DangNhap.jsx`, `MatKhauPin.jsx`, `luongDangNhap.js`, `giaHang.js`, `nd/menu.js`, `nd/taiKhoan.js`, `nd/theHang.js`, `main.jsx` (dự phòng — thực tế chữ khắc chìm nhập ở
  `TheHoiVien.jsx`, GD-1 gần như chắc không đụng `main.jsx`), `cong_cu/thu_*.js`, `no_chu_cung.txt`.
- **KH-MUA-3** (Opus, phiếu soạn 01–02.12, máy 02–03.12, gộp 04.12): `giaoHang.js`, `KhoiGiao.jsx`, `ThanhToan.jsx`, `giao_hang.css`, tệp mới danh sách 126 xã / phường,
  `nd/donHang.js` (hoặc tệp danh mục giao), `kiemKhop/canTuPos.js`, chép hợp đồng v26 (`toa_do`, kèm v25 `co_pin`) + sửa `thu_KHKHOP1` / `thu_KHMK1`, có thể `luuMay.js`
  (địa chỉ đã giao đổi từ chữ sang các ô).

Đụng với IOS-WEB: **`nd/taiKhoan.js`** (GD-1 + IOS cùng THÊM mục), **`luuMay.js`** (MUA-3 + IOS chuyển dữ liệu), `cong_cu/thu_*.js` (glob), `no_chu_cung.txt`. Không đụng
`App.jsx`, `TaiKhoan.jsx`, `duongDan.js`, `public/**` (GD-1 / MUA-3 không sửa).
Bài học kho (01.12): hai việc song song cùng THÊM vào tệp chung luôn xung đột dù đã ghi chỗ chung — chat gộp bằng script được, nhưng mỗi lần tốn một vòng soát + đổi SỐ CA.
**Đề xuất:**
- **KH-IOS-WEB-1 mở T4 02.12, chạy SONG SONG**, Phạm vi CẤM `nd/taiKhoan.js` (chữ mới của việc này để ở tệp danh mục RIÊNG `src/noiDung/nd/iphone.js`), cấm `luuMay.js`,
  cấm mọi tệp của GD-1 / MUA-3 ở trên. Như vậy chỉ còn `no_chu_cung.txt` / bài thử có thể đụng — chat gộp được.
- **Thứ tự gộp:** GD-1 (03.12) → MUA-3 (04.12) → **IOS-WEB-1 tối CN 06.12 sau giờ đóng cửa** (cùng lúc POS gộp 3 việc). Không gộp gì không cần thiết vào main App KH trong
  T6 04.12 – CN 06.12 ban ngày: main App KH = bản web khách thật đang dùng tuần khai trương.

## 2. Một phiếu hay hai → BỐN việc nhỏ (chia theo "cần cho người duyệt Apple" + "chờ POS")
| Việc | Nội dung | Model | Cần cho nộp 07.12? | Chờ |
|---|---|---|---|---|
| **KH-IOS-WEB-1** | `src/iphone.js` (`trongAppIphone()` + mở link ngoài `tel:` / Zalo / bản đồ / ngân hàng + nhắc việc bằng thông báo trên máy cho Kế hoạch / Uống thuốc / Xe cộ); trong App: không đăng ký `sw.js` (`src/dangKySW.js`), ẩn `/admin`, ẩn thẻ / hướng dẫn "Thêm vào MH chính"; K12 + hợp đồng cầu nối v1 (chat viết, mục 4) | Sonnet | CÓ | — |
| **KH-IOS-WEB-2** | Xoá tài khoản (web + iPhone, `hien.xoaTK` TẮT tới khi POS gộp — rồi BẬT trước khi nộp) + trang Chính sách riêng tư + Hỗ trợ (tuyến thật, chữ sửa ở /admin) + `public/.well-known/apple-app-site-association` | Sonnet | CÓ (Apple 5.1.1(v) + đường dẫn chính sách) | hợp đồng POS XOA-TK-1 (đã hẹn → `DA_HEN_POS`); App ID / Team ID + tuquyduong.com cho tệp AASA |
| **KH-TB-WEB** | đăng ký máy nhận thông báo (Apple qua `iphone.js`, Web Push qua `sw.js` cho web / Android), công tắc từng loại tin, mở đúng màn khi chạm tin | Opus | không | POS THONG-BAO-1 |
| **KH-IOS-WEB-3** | Chuyển dữ liệu từ trình duyệt (mục 3) | Sonnet | không | — |

WEB-1 và WEB-2 có thể là MỘT phiếu nếu POS XOA-TK-1 có hợp đồng trước T4 02.12; không thì tách để WEB-1 khỏi chờ. Ví Apple (WALLET-1) đi cùng KH-TB-WEB hoặc sau.

## 3. "Chuyển dữ liệu từ trình duyệt" — không trái §8 nếu KHÔNG qua mạng; nhưng nên bỏ phần "mã hoá" và đổi mã → TỆP
- §8 cấm gửi dữ liệu sức khoẻ về POS / máy chủ khi chưa có cửa + khách đồng ý. Khách tự mang dữ liệu từ Safari sang App trên CÙNG máy, không qua mạng → không trái §8.
  Nhưng là cách dữ liệu RỜI kho của App → chat sẽ thêm một dòng vào §8 khi mở việc (giống ngoại lệ `kh_sdt_may` 01.12).
- **"Mã hoá bằng khoá ngẫu nhiên nằm trong chính mã" không bảo vệ gì** (ai có mã là có khoá), lại cần `atob` / `btoa` — bộ kiểm **K2c đang CẤM** (chỉ `decodeURIComponent` ở
  `duongDan.js` được phép) → phải mở ngoại lệ cho thứ không có tác dụng. **QR không chứa nổi:** Kế hoạch + nhắc việc dễ vài chục KB, QR tối đa ~3 KB.
- **Gọn hơn — TỆP:** ở web (Safari) Tài khoản › "Lưu dữ liệu ra tệp" → tệp `TQD-du-lieu-<ngày>.json` (chia sẻ bằng bảng Chia sẻ của máy → Lưu vào Tệp; hoặc tải về);
  trong App: "Nhập dữ liệu từ tệp" → chọn tệp (`<input type="file">`). Không mạng, không `atob`, không thư viện (K6), làm được cả chiều ngược lại và cho khách web đổi máy.
- Quy tắc (MỘT chỗ ở `luuMay.js`, vì đó là danh sách khoá §8): tệp chứa `phien_ban`, dấu vết số điện thoại (như `kh_chu`, KHÔNG số thô) và ĐÚNG các khoá trong `KHOA_DU_LIEU`
  (không token, không `kh_sdt_may`, không giỏ). Nhập chỉ khi ĐÃ đăng nhập và dấu vết KHỚP khách đang đăng nhập (khác → từ chối, không ghi gì); hỏi "Thay dữ liệu trên máy này?"
  trước khi ghi đè; khoá lạ / phiên bản mới hơn → bỏ qua phần lạ. Màn xuất nhắc: "Tệp có dữ liệu sức khoẻ của bạn — đừng gửi cho người khác".
- Không cần cho người duyệt Apple → làm SAU khi nộp (KH-IOS-WEB-3), ra bằng gói web tự cập nhật.

## 4. K12 + hợp đồng cầu nối — đặt theo đúng khuôn bộ kiểm hiện có
- **K12** trong `kiem_tra_truoc_khi_giao.js`, ngay sau K1 / K1b, dùng cùng cách "đọc mã như lúc chạy" (esbuild bỏ chú thích, ghép chữ hằng, chuẩn hoá `window['x'+'y']`):
  - K12 chữ cầu nối (`Capacitor`, `webkit.messageHandlers`, `cordova`, `registerPlugin`, `__capacitor`, `import … '@capacitor/…'`) CHỈ ở `src/iphone.js`;
  - K12b mọi lời gọi khung trong `iphone.js` là tên có trong khối `<!-- HOP_DONG_CAU_NOI_MAY_DOC -->` (json) của `thiet_ke/HOP_DONG_CAU_NOI_IOS.md` (khuôn K8b với
    `HOP_DONG_ND_MAY_DOC`), và hằng `CAU_NOI_PHIEN_BAN` trong `iphone.js` = `PHIEN_BAN` của hợp đồng;
  - **K6 giữ nguyên:** App KH KHÔNG cài gói `@capacitor/*` — khung tiêm `window.Capacitor`, App web chỉ đọc nó khi có. Bản dựng web vì vậy không đổi (K2d xanh như cũ).
  - `trongAppIphone()` = `window.Capacitor?.isNativePlatform?.() === true && Capacitor.getPlatform() === 'ios'` — KHÔNG dò user-agent. Ca thử bắt buộc: ngoài khung, mọi hàm
    `iphone.js` trả "không làm gì" và mọi màn web y hệt (so ảnh).
- **Hợp đồng cầu nối** `thiet_ke/HOP_DONG_CAU_NOI_IOS.md` v1: chủ = App KH (máy App KH không sửa `thiet_ke/**`; chat viết bằng commit script khi mở WEB-1, cùng K12 — như
  13 màu duyệt của GD-1). **Xin chat iPhone gửi trước T3 01.12 tối:** danh sách plugin + hàm khung sẽ có ở bản nộp 07.12 (tên, tham số, trả về, lỗi) + cách khung đọc
  `PHIEN_BAN` của gói web. Chat App KH viết v1 từ đó.
- **Cửa POS chưa vào hợp đồng `/api/kh`** (XOA-TK-1, THONG-BAO-1) → `DA_HEN_POS` (K8, nguồn = thư trả lời của POS); K8d nhắc gỡ khi POS ghi vào hợp đồng. Không thêm khuôn mới.

## 5. Làn của máy App KH 02–04.12
Máy không phải chỗ nghẽn (mỗi việc một phiên Claude Code riêng); chỗ nghẽn là **soát cuối của chat** (~30–45 phút / việc) + **chủ quán Merge** (2 lượt / ngày, tuần khai trương rất bận).
- T4 02.12: GD-1 chạy; MUA-3 duyệt thiết kế + mở; **IOS-WEB-1 mở được** (song song, Phạm vi như mục 1).
- T5 03.12: soát + gộp GD-1; MUA-3 chạy; IOS-WEB-1 chạy.
- T6 04.12: soát + gộp MUA-3, thử tay giao hàng. T7 05.12 khai trương (chat App KH chỉ trực lỗi).
- **CN 06.12:** chat soát IOS-WEB-1 (+ WEB-2 nếu POS XOA-TK-1 có hợp đồng) → **chủ quán gộp tối CN** cùng POS → T2 07.12 nộp.
- Lùi 09.12 nếu: POS XOA-TK-1 chưa gộp tối 06.12 (Apple bắt buộc, phải chạy THẬT lúc duyệt), hoặc khai trương phát sinh lỗi App phải sửa gấp.

## 6. Rủi ro chưa thấy trong kế hoạch
1. **Gộp vào main App KH tuần khai trương = đổi App web của khách thật.** Một lỗi nhận diện "trong App" trên web → web mất `sw.js` (mở chậm / mất chạy khi mất mạng) hoặc mất `/admin`.
   → gộp tối CN 06.12 như mục 5; ca thử "ngoài khung = không làm gì" + so ảnh web y hệt là điều kiện ĐẠT.
2. **CapacitorHttp vá `fetch` cả trang:** `src/api.js` dùng `AbortController` (`signal`) để huỷ báo giá cũ (KH-NHANH-2, Giỏ bấm +/−) — CapacitorHttp từng bỏ qua `signal` →
   lượt cũ về muộn có thể đè số mới; ngoài ra mã lỗi / thân không phải JSON / 401 / 429 `QUA_NHIEU_LAN` cần thử lại trên TestFlight. Đề nghị kho iPhone có danh sách thử tay:
   Giỏ +/− nhanh, đăng nhập sai 5 lần, hết phiên, báo phí giao, nạp tiền, đổi quà khi bật. (Ảnh `<img>` không qua CapacitorHttp — ảnh POS / kho nội dung đã là địa chỉ tuyệt
   đối theo `VITE_POS_API` / `VITE_ND_API`; ảnh `/anh/...` có sẵn trong gói.) Gói web iPhone phải dựng với cùng `VITE_POS_API` / `VITE_ND_API` như Cloudflare.
3. **Tự điền mật khẩu / Face ID trong App cần AASA `webcredentials` + Associated Domains** → phụ thuộc **tuquyduong.com (KH-CF-1)** + App ID. Thiếu thì trong App khách phải gõ
   mật khẩu tay (kém hơn Safari) — đáng để KH-CF-1 lên trước T4 02.12.
4. **Người duyệt Apple không nhận được mã Zalo** → cần tài khoản thử ĐĂNG NHẬP BẰNG MẬT KHẨU (KH-MK-1 đã có) có sẵn số dư nhỏ + một thẻ / quà để thấy màn "Sẽ mất …" của xoá
   tài khoản; ghi vào ghi chú nộp. Đừng dùng số thật của khách.
5. **Xoá tài khoản phải chạy thật lúc duyệt** → công tắc `hien.xoaTK` BẬT trước khi nộp (chủ quán bật ở /admin) — đưa vào danh sách việc tối 06.12.
6. **Bậc phiên bản cầu nối:** main thêm lời gọi khung mới mà App đã cài chưa có → khung từ chối gói → App kẹt bản cũ, khách không nhận sửa lỗi web. K12b + quy tắc: chỉ tăng
   `CAU_NOI_PHIEN_BAN` cùng lúc hợp đồng tăng, và App iPhone mới phải lên Store TRƯỚC khi main dùng hàm mới.
7. **Dữ liệu §8 không sang App tự động** (WKWebView có kho riêng) → khách cài App thấy Kế hoạch / Uống thuốc trống, tưởng mất. Tới khi có WEB-3: App hiện một dòng
   "Dữ liệu trên Safari vẫn còn — sắp có cách chuyển sang". Nhãn riêng tư App Store: dữ liệu sức khoẻ "không thu thập" (chỉ trên máy).
8. **Nhắc việc bằng thông báo trên máy** đặt lịch từ dữ liệu Kế hoạch: khách sửa / xoá nhắc ở App phải huỷ / đặt lại lịch máy (một hàm đồng bộ, không rải ở từng màn);
   Đăng xuất / khách khác (quy tắc `luuMay.js`) phải huỷ hết lịch máy — nếu không, máy vẫn báo "uống thuốc" của người trước.
9. Đóng băng hợp đồng `/api/kh` tuần khai trương: POS v26 (`toa_do`, GIAO-TOA-DO-1) đang làm trước 04.12 cho KH-MUA-3 — đã có trong thư POS 01.12, coi là ngoại lệ đã hẹn.

Chat App KH sẽ: ghi KH-IOS-WEB-1…3 + KH-TB-WEB vào sổ (chờ) ở script kế tiếp; soạn phiếu WEB-1 + hợp đồng cầu nối v1 khi nhận danh sách hàm khung (mục 4).
