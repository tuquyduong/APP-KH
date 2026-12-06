# KH-IOS-WEB-2 — Xoá tài khoản + trang Chính sách riêng tư + ô đồng ý khi đăng ký (khách cũ hỏi một lần)

<!-- Chat App KH soạn 02.12.2026 19:30. **Sonnet**, KHÔNG chờ duyệt kế hoạch (chủ quán đã chốt chữ + cách làm 02.12 17:33 và 18:32). Máy làm 03–04.12;
     **GỘP tối CN 06.12 sau giờ đóng cửa, TRƯỚC khi POS gộp DONG-Y-1** — không gộp sớm hơn. Apple bắt buộc (5.1.1(v) xoá tài khoản + đường dẫn chính sách) cho lần nộp T2 07.12.
     HỢP ĐỒNG POS (chưa gộp — ba cửa đã vào `DA_HEN_POS` ở commit chat mở việc): XOA-TK-1 = mục "ĐÃ HẸN — App iPhone" của `thiet_ke/HOP_DONG_API_KH.md` (v26) với 2 điểm
     POS báo thêm 02.12: `voucher_chua_dung` là SỐ (đếm), `qua_chao_mung` hôm nay luôn null; công tắc POS tắt / POS chưa gộp → 404 `KHONG_TIM_THAY`. DONG-Y-1 = BẢNG CHỐT POS
     02.12 18:30 chép ở mục C dưới (đủ tên / thân / trả về — không cần thư khác). Chính sách: `viec/KH-IOS-WEB-2/chinh_sach_v1.md` (chat iPhone soạn, chủ quán duyệt trước
     trưa 03.12 — nếu chủ quán đổi chữ, chat thay tệp này bằng commit "PHIEU: KH-IOS-WEB-2 …" và máy chép lại). Đọc CLAUDE.md §4, §5, §8, §11.
     Song song: KH-IOS-WEB-1 (App.jsx, TaiKhoan.jsx, nd/index.js), KH-IOS-WEB-3 (luuMay.js, TaiKhoan.jsx, nd/index.js), KH-MUA-4, KH-NAP-2 (Menu.jsx, App.jsx một dòng).
     Chạm tệp chung (App.jsx, TaiKhoan.jsx, nd/index.js) THẬT ÍT, đúng chỗ ghi dưới — chat gộp xung đột bằng script. -->

## Vì sao
Nộp App iPhone 07.12: Apple bắt App có nút xoá tài khoản ngay trong App và đường dẫn Chính sách riêng tư thật. Luật Bảo vệ dữ liệu cá nhân 91/2025 + NĐ 356/2025 đòi khách
đồng ý rõ ràng, kiểm chứng được (POS lưu giờ + số phiên bản) và không đánh dấu sẵn. Khách cũ / khách quầy tạo hộ được hỏi MỘT lần trên App.

## Quyết định chủ quán (02.12)
- 17:33: làm chung một việc; khách dễ thao tác; KHÔNG thêm vế tuổi; màn khách cũ có "Để sau" + câu nói rõ cần đồng ý.
- 18:32: **nội dung chính sách CỐ ĐỊNH trong mã App** (không sửa ở /admin — ngoại lệ §11, đã ghi `thiet_ke/QUYET_DINH_APPKH.md` 02.12): mỗi phiên bản một tệp, KHÔNG sửa đè bản đã
  phát hành (git giữ nguyên văn mọi bản = bằng chứng khách đồng ý nội dung gì). Đổi chính sách = tệp mới `v2` + số phiên bản mới (việc sau).
- Chat App KH (đã báo chủ quán): nút Xoá tài khoản HIỆN sẵn (`hien.xoaTK` mặc định BẬT); POS chưa có cửa → 404 `KHONG_TIM_THAY` → màn báo "đang tạm đóng" (mục B1),
  không bắt chủ quán bật công tắc sau khi POS gộp. Tệp `apple-app-site-association` KHÔNG làm ở việc này (cần Team ID — việc iPhone sau).

## Nghiệm thu

### A. Trang Chính sách riêng tư `/chinh-sach-rieng-tu`
- A1 Chép NGUYÊN `viec/KH-IOS-WEB-2/chinh_sach_v1.md` thành `src/noiDung/coDinh/chinh_sach_v1.md` (byte giống hệt; bài thử ghim sha256 — bản CUỐI chủ quán duyệt 03.12 07:35:
  13 641 byte, sha256 `b4acdb0e8e3fbd6afa47612982d1c040c448c6cbc23dd64007e74b1e87f0a600` — bản 07:35 BỎ số điện thoại ở Điều 1 theo chủ quán 07:55; tệp đã đổi ở commit PHIEU 03.12 — máy chép LẠI nếu đã chép bản cũ; sau khi gộp không ai được sửa).
- A2 `src/chinhSach.js` (thuần, không React): `PHIEN_BAN_CHINH_SACH = 1` (số này CHỈ trong mã, KHÔNG hiện trên trang); bảng `{ 1: <nội dung v1 nhập bằng `?raw`> }`;
  hàm `khoiChinhSach(md)` → mảng khối `{ loai: 'h1'|'phu'|'mo'|'h2'|'p'|'li'|'hieuLuc', dong: [[{ chu, dam, nghieng }]] }` hiểu ĐÚNG những gì tệp dùng: `# `, `## `, `- `,
  `**…**` (đậm), `*…*` (nghiêng — có thể chứa `**…**` → đậm nghiêng), dòng trống tách đoạn, dòng liền nhau trong một đoạn = xuống dòng. Khối riêng theo VỊ TRÍ / MẪU (không đoán chữ):
  `phu` = đoạn ngay sau `#` mà cả đoạn là `*(…)*`; `mo` = các đoạn trước `##` đầu tiên (đoạn mở đầu); `hieuLuc` = đoạn bắt đầu `**Ngày có hiệu lực`. Không thư viện, không
  `dangerouslySetInnerHTML` (dựng phần tử React). Chữ lạ để nguyên.
- A3 `src/pages/ChinhSach.jsx` + tuyến `chinhsach` `/chinh-sach-rieng-tu` ở `src/duongDan.js` (KHÔNG cần đăng nhập, mở được cả khi chưa đăng nhập / trong khung iPhone; nút lùi về trang
  trước, mở thẳng thì về Trang chủ). Đầu màn (thanh đầu + nút lùi + nền) GIỮ như các màn App khác; thân = khối A2 trình bày **KIỂU VĂN BẢN PHÁP LÝ** (chủ quán 03.12 07:33, giống bản
  PDF chat iPhone gửi; mẫu đã xem: cảnh 3 trang https://claude.ai/artifact/AbSp1KanKYbA3sf6rU7iz8): **CHỮ CỦA APP** (Inter như mọi màn — chủ quán 07:55: chữ có chân "hơi nặng nề"),
  thân 15px, dòng ~1,65, đậm 600, màu chữ chính App; `h1` + `h2` + ngày hiệu lực màu hồng đậm App; `h1` căn giữa đậm (chữ hoa như tệp); `phu` căn giữa nghiêng, chữ nhạt + đường kẻ mảnh màu viền App bên dưới; đoạn căn đều hai bên
  (`text-align: justify`), đoạn `mo` thụt đầu dòng; `h2` "Điều X." đậm, cách trên rõ hơn đoạn thường; mục con `**2.1. …**` đậm (từ `**…**`); gạch đầu dòng dấu "–" thụt vào;
  `hieuLuc` căn phải, đậm nghiêng, cách trên một khoảng. CÙNG một kiểu cho bảng nổi chính sách ở màn đăng ký (C1) và màn khách cũ (C4). Điện thoại 360 trước; máy tính dòng ≤ ~70
  ký tự. Màu chữ chỉ từ demo (K9 — màu đường kẻ dùng biến / giá trị có trong demo). CSS lớp `csrt-` (D4).
- A4 Lối vào: Tài khoản › nhóm Cài đặt thêm dòng "Chính sách riêng tư" (sau Hỗ trợ, LUÔN hiện — không phụ thuộc `coLienHe`); màn Hỗ trợ thêm dòng cuối "Chính sách riêng tư".
  Không công tắc ẩn (luật bắt buộc có — ghi lý do trong danh mục).
- A5 **Thông tin quán ở màn Hỗ trợ** (chủ quán 02.12 19:09: lấy thông tin quán đã chốt với chat iPhone — cùng mục 1 của chính sách): (1) hàng MỚI "Đến quán" (khoá `ht.diaChi.t`)
  hiện địa chỉ `ht.diaChi` (mục MỚI, mặc định "Liền kề 4 - 129 Trương Định, phường Tương Mai, Hà Nội"; trống = ẩn hàng) → link mở ngoài
  `https://www.google.com/maps?q=<encodeURIComponent(địa chỉ)>` (KHÔNG dạng có chữ "api" — K2), biểu tượng có sẵn `store` (hoặc `pin`); (2) `ht.zalo` nhận SỐ (như hôm nay →
  `zalo.me/<số>`) HOẶC đường dẫn bắt đầu `https://zalo.me/` (dùng NGUYÊN — Zalo OA của quán), hàng hiện chữ bỏ `https://`; (3) `LIEN_HE` thêm `diaChi`; `coLienHe` GIỮ NGUYÊN
  (chỉ 3 mục cũ — bài `thu_KHND3c` A1 ghim mặc định). Số điện thoại / email / Zalo vẫn để TRỐNG mặc định (chủ quán nhập ở /admin). Mục mới vào `nd/taiKhoan.js` nhóm Hỗ trợ.
  (4) **Chủ quán 03.12 07:28 — hàng Hỗ trợ KHÔNG ghi chữ tên hàng** ("Gọi quán", "Zalo", "Email", "Đến quán"): mỗi hàng chỉ biểu tượng men `Med` cỡ 48 + GIÁ TRỊ
  (số / Zalo / email / địa chỉ) làm dòng chữ chính (15–16px, đậm vừa, màu chữ chính; địa chỉ dài xuống dòng). Biểu tượng: điện thoại `phone`, Zalo `chat`, email `mail`,
  **Đến quán `pin` (định vị)**; hàng "Chính sách riêng tư" (A4, không có giá trị) giữ chữ, biểu tượng có sẵn hợp nhất (vd `name`, ghi lý do). Tên hàng (`ht.goi`,
  `ht.zalo.t`, `ht.email.t`, `ht.diaChi.t`) KHÔNG hiện nhưng vẫn là `aria-label` của hàng (máy đọc màn hình) và vẫn sửa được ở /admin (giữ mục, sửa tên mục cho rõ "tên đọc cho máy
  đọc màn hình"). Mẫu đã duyệt: cảnh 5 trang https://claude.ai/artifact/AbSp1KanKYbA3sf6rU7iz8 . Màu chỉ từ demo (K9).

### B. Xoá tài khoản `/taikhoan/xoa` (cần đăng nhập)
- B1 Tài khoản: dưới "Đăng xuất" một dòng chữ nhỏ màu nhạt "Xoá tài khoản" (công tắc `hien.xoaTK`, mặc định BẬT) → màn mới `src/pages/XoaTaiKhoan.jsx`. Mở màn → `GET /toi/truoc-khi-xoa`.
  404 `KHONG_TIM_THAY` → một khối "Chức năng xoá tài khoản trên App đang tạm đóng. Bạn liên hệ quán qua Hỗ trợ để được xoá." + nút Hỗ trợ (không nút xoá).
- B2 Khối "Khi xoá, bạn sẽ mất" — chỉ dòng có giá trị: số dư ví (`so_du_vi` > 0), quà chào mừng (khác null), điểm (> 0), voucher chưa dùng (số > 0), thẻ hạng (`the.hang_ten` + hết hạn),
  mỗi gói trả trước còn (`ten` · còn `con_lai` lượt). Không có gì → một dòng "Tài khoản không còn số dư, điểm, quà hay gói nào." Câu cố định dưới khối: "Đơn và hoá đơn cũ được giữ ở
  dạng không còn nhận ra bạn. Thao tác này không hoàn tác được."
- B3 `chan` khác null → hiện lý do (`CON_DON_DANG_LAM`: còn đơn đang làm, chờ đơn xong rồi xoá · `TK_GIA_DINH`: đang dùng ví gia đình, nhờ quầy gỡ trước), KHÔNG có phần xác nhận.
- B4 Xác nhận (ít chạm nhất): một ô đánh dấu (không đánh sẵn) "Tôi hiểu những thứ trên sẽ mất và không lấy lại được" + `khach.co_mat_khau` true → ô Mật khẩu (`OMatKhau` có sẵn,
  `autocomplete="current-password"`); false → nút "Gửi mã xác nhận" (`xinMa` với SĐT của chính khách từ `/toi`, đếm ngược gửi lại như màn Đăng nhập, xử lý `lay_ma_tai_quay` như Đăng nhập)
  + ô mã 6 số. Nút đỏ "Xoá tài khoản vĩnh viễn" chỉ bấm được khi đã đánh dấu + đã gõ mật khẩu / đủ 6 số. Gửi `POST /toi/xoa-tai-khoan` `{ xac_nhan: "XOA", mat_khau | ma }`.
- B5 Lỗi: hiện nguyên `error` POS (đường `loiTheoCode` có sẵn); thêm câu dự phòng vào `LOI_DU_PHONG` + danh mục `loi.*` cho `XAC_NHAN_SAI`, `CON_DON_DANG_LAM`, `TK_GIA_DINH`,
  `CHUA_DONG_Y` (POS bật sau) — chỉ những mã CÓ trong các thư POS ghi ở đầu phiếu. Đang gửi → nút khoá (không gửi 2 lần).
- B6 Xoá xong (`da_xoa: true`): làm ĐÚNG như "Đăng xuất" (hàm `dangXuat` có sẵn ở `App.jsx` — gọi lại, không chép) + xoá số máy nhớ (`xoaSdtMay` có sẵn ở `luongDangNhap.js`) →
  màn báo "Đã xoá tài khoản" (một câu + nút "Về Trang chủ"). Không gọi thêm cửa nào sau khi xoá. Lỗi 401 giữa chừng → như mọi màn (đăng nhập lại).

### C. Đồng ý chính sách
- C1 **Đăng ký** (Đăng nhập, bước `thongtin` — chỗ DUY NHẤT tạo tài khoản trên App): trên nút Hoàn tất một ô đánh dấu KHÔNG đánh sẵn: "Tôi đã đọc và đồng ý với **Chính sách riêng tư**"
  (chữ đậm bấm được). Chưa đánh → nút Hoàn tất mờ (`disabled`, như điều kiện cũ) + dòng nhỏ xám "Cần đồng ý Chính sách riêng tư để tạo tài khoản." (không chữ đỏ). Bấm "Chính sách
  riêng tư" → mở chính sách trong BẢNG NỔI ngay trên màn (dùng `BangNoi` có sẵn + khối A2) — KHÔNG rời màn, tên / xưng hô / địa chỉ đã gõ còn nguyên; đóng bảng không tự đánh dấu.
- C2 Gửi `dong_y_chinh_sach: PHIEN_BAN_CHINH_SACH` trong `POST /dang-nhap/xac-minh` CHỈ ở bước `thongtin` (qua `truongThem` ở `src/luongDangNhap.js` — một chỗ). Bước `ma` (khách cũ) không
  gửi. Hợp đồng POS (thư 03.12 07:10, PR POS #135): số nguyên 1–9999 kiểu **number** (KHÔNG chuỗi "1"), tuỳ chọn (POS chưa bắt buộc); không đồng ý / không có số → BỎ HẲN trường (gửi `null` = sai kiểu → khách mới nhận 400); sai kiểu → 400 `YEU_CAU_KHONG_HOP_LE`; POS chưa gộp DONG-Y-1 bỏ qua trường lạ (đã kiểm main POS 9d63f72) → không cần chờ.
- C3 **Khách cũ / khách quầy tạo hộ:** sau khi `/toi` tải xong, nếu khối `khach` của `GET /toi` CÓ khoá `dong_y_phien_ban` (số lớn nhất đã đồng ý | `null`; POS đã gộp — hai cửa đăng nhập KHÔNG trả khoá này) VÀ giá trị `null` hoặc < `PHIEN_BAN_CHINH_SACH` → màn che toàn
  trang `src/components/ManDongY.jsx` (trên mọi màn khách, kể cả thanh tab; KHÔNG che `/chinh-sach-rieng-tu`, `/admin`). KHÔNG có khoá (POS chưa gộp) → không hiện, không gọi gì.
- C4 Màn C3 (chữ chủ quán chốt): tiêu đề "Chính sách riêng tư" · "Tứ Quý Đường đã cập nhật Chính sách riêng tư theo quy định mới về bảo vệ dữ liệu cá nhân. Để tiếp tục dùng tài khoản,
  bạn vui lòng đọc và đồng ý." · đường dẫn "Đọc Chính sách riêng tư" (mở bảng nổi C1) · nút chính "Đồng ý và tiếp tục" · nút phụ CÙNG CỠ, ngang hàng / ngay dưới: "Để sau" + dòng nhỏ
  "Chưa đồng ý thì bạn vẫn xem Menu được, nhưng chưa đặt món, dùng ví và tích điểm bằng tài khoản." KHÔNG ô đánh dấu ở màn này (chat iPhone xác nhận đủ luật: nút chữ "Đồng ý" + đường dẫn
  + "Để sau" ngang hàng + không tự đồng ý).
- C5 "Đồng ý và tiếp tục" → `POST /toi/dong-y` `{ phien_ban: PHIEN_BAN_CHINH_SACH }` (token) → 200 `{ success: true, dong_y_phien_ban }` (số ≤ số đang lưu: không lỗi, trả số đang lưu; sai kiểu → 400 `YEU_CAU_KHONG_HOP_LE`) → ghi số đó vào bản `/toi` đang nhớ (không tải lại cả App) → màn
  đóng. Lỗi → câu lỗi dưới nút, màn còn đó, bấm lại được. "Để sau" → `dangXuat` (như B6 nhưng GIỮ số máy nhớ) → về Menu.
- C6 Mọi chữ mới (trừ nội dung chính sách và mục Hỗ trợ A5) vào danh mục MỚI `src/noiDung/nd/chinhSach.js` (+ khai ở `src/noiDung/nd/index.js`) — sửa được ở /admin. `nd/taiKhoan.js` CHỈ thêm mục A5.

### D. Nối
- D1 `src/api.js`: ba hàm viết thẳng `goi('GET', '/toi/truoc-khi-xoa')`, `goi('POST', '/toi/xoa-tai-khoan', …)`, `goi('POST', '/toi/dong-y', …)` (ba cửa đã trong `DA_HEN_POS`).
  `xacMinh` giữ nguyên chữ ký (trường mới đi qua `them`).
- D2 `src/kiemKhop/canTuPos.js`: thêm dòng cho 3 cửa (`co: false`, `viec_pos` XOA-TK-1 / DONG-Y-1) + trường `khach.dong_y_phien_ban` của `/toi` (`moi: true`, `viec_pos: 'DONG-Y-1'`).
- D3 `src/App.jsx`: CHỈ thêm tuyến 2 màn + gắn `ManDongY` + truyền 2 hàm cho TaiKhoan (`moChinhSach`, `moXoaTK`). `TaiKhoan.jsx`: CHỈ 2 dòng B1 + A4 (đặt cuối nhóm, không đổi dòng cũ).
- D4 CSS mới một tệp `src/giaoDien/chinh_sach.css`, lớp tiền tố `csrt-` / `xtk-` / `dy-` (KHÔNG dùng `cs-` — đã là lớp của Chế độ sửa / /admin); màu chỉ biến / giá trị có trong demo (K9) — đỏ nút xoá dùng màu cảnh báo có sẵn của App.

### E. Kiểm
- E1 Bài MỚI `cong_cu/thu_KHIOSWEB2.js` (chạy cả `KHONG_TRINH_DUYET=1`; POS giả có ĐỦ ba cửa mới theo hai thư; khuôn `thu_KHMK1.js`). Ca thuần: `khoiChinhSach` trên v1 (1 `h1`, 1 `phu`, 2 `mo`, 1 `hieuLuc`, nghiêng `*…*` + đậm nghiêng lồng nhau đúng; đủ 12 mục h2,
  chữ đậm, gạch đầu dòng, không mất ký tự nào — ghép lại chữ = chữ tệp bỏ dấu md); sha256 `src/noiDung/coDinh/chinh_sach_v1.md` = sha của `viec/KH-IOS-WEB-2/chinh_sach_v1.md` = ghim;
  hàm quyết định hiện màn C3 (vắng khoá → không; null → có; 0 → có; 1 → không; 2 → không). Chromium: `/chinh-sach-rieng-tu` chưa đăng nhập mở được, đủ tiêu đề 12 mục; đăng ký: ô chưa đánh
  → nút mờ + dòng xám, mở bảng chính sách rồi đóng → chữ đã gõ còn, đánh dấu → gửi đúng `dong_y_chinh_sach: 1`; bước `ma` không gửi; `/toi` có `dong_y_phien_ban: null` → màn C3, Đồng ý →
  gọi `/toi/dong-y` đúng thân → màn đóng, KHÔNG hiện lại khi chuyển màn; "Để sau" → đăng xuất, số máy còn; vắng khoá → không màn; xoá TK: 404 → khối tạm đóng; đủ dòng "sẽ mất"; `chan` →
  không nút; có mật khẩu → ô mật khẩu; không mật khẩu → gửi mã; nút mờ tới khi đủ; lỗi `MAT_KHAU_SAI` hiện chữ POS; xoá xong → kho máy rỗng (cả `kh_sdt_may`), màn "Đã xoá"; Hỗ trợ: hàng không hiện chữ tên hàng (chỉ biểu tượng + giá trị, có `aria-label`), hàng địa chỉ dùng biểu tượng `pin`, có địa chỉ mặc định + link bản đồ đúng, `ht.zalo` = `https://zalo.me/abc` → link dùng nguyên, `ht.zalo` = số → `zalo.me/<số>` như cũ. Đỏ trên gốc.
- E2 Đột biến tay `viec/KH-IOS-WEB-2/dot_bien_tay.js` ≥ 8, mỗi cái ĐỎ: ô đồng ý đánh sẵn · nút Hoàn tất bấm được khi chưa đánh · gửi `dong_y_chinh_sach` ở bước `ma` · màn C3 hiện khi vắng
  khoá · màn C3 không hiện khi `null` · bỏ "Để sau" · xoá TK không xoá `kh_sdt_may` · nút xoá bấm được khi `chan` · sửa 1 ký tự tệp chính sách · bỏ nghiêng `*…*` · bỏ căn đều / bỏ căn phải ngày hiệu lực (trình duyệt) · bảng chính sách rời màn đăng ký.
- E3 `npm test`, `--day-du`, cổng `tinh` + `chay` (`KHONG_TRINH_DUYET=1`) ĐẠT; ảnh 360 + 768 của 4 màn mới vào `viec/KH-IOS-WEB-2/so_anh/`; `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>` trước `/ra-soat`.
- E4 Bài cũ chỉ đổi PHẦN TRÌNH DUYỆT (vd ca đăng ký của `thu_KHMK1` phải đánh dấu ô mới) → máy ghi `## Câu hỏi` xin chủ quán thêm `## Bài thử cũ sửa` (đừng tự thêm ca để cổng đổi màu).
  **03.12 chủ quán đã duyệt Q1:** 3 bài ở `## Bài thử cũ sửa` dưới — máy sửa ĐÚNG phần trình duyệt các bài đó (đánh ô đồng ý / đọc hàng Hỗ trợ mới), không đổi ca thuần.

## Bài thử cũ sửa
<!-- Chủ quán duyệt 03.12 (câu hỏi Q1 của máy). Cổng chạy BẢN GỐC từng bài trên code PR và đòi XANH — máy báo `KHONG_TRINH_DUYET=1 npm test` 77 đạt, chỉ thu_KHND3e đỏ do kho nông. -->
- cong_cu/thu_KHMK1.js — bước đăng ký mới có ô đồng ý Chính sách KHÔNG đánh sẵn (C1), nút Hoàn tất mờ tới khi đánh → 3 ca đăng ký đánh thêm ô đồng ý; chỉ phần trình duyệt đổi
- cong_cu/thu_KHUI3b.js — như trên — các bước đăng ký mới đánh thêm ô đồng ý; chỉ phần trình duyệt đổi
- cong_cu/thu_KHND3c.js — màn Hỗ trợ không hiện chữ tên hàng (A5 (4), chủ quán 03.12) + màn Đăng ký thêm ô đồng ý → 2 ca đọc nhãn / hàng đổi theo; chỉ phần trình duyệt đổi

## Phạm vi
- viec/KH-IOS-WEB-2/**
- src/chinhSach.js
- src/noiDung/coDinh/chinh_sach_v1.md
- src/pages/ChinhSach.jsx
- src/pages/XoaTaiKhoan.jsx
- src/components/ManDongY.jsx
- src/giaoDien/chinh_sach.css
- src/noiDung/nd/chinhSach.js
- src/noiDung/nd/index.js
- src/noiDung/nd/khungChung.js
- src/dinhDang.js
- src/api.js
- src/duongDan.js
- src/luongDangNhap.js
- src/pages/DangNhap.jsx
- src/pages/TaiKhoan.jsx
- src/pages/HoTro.jsx
- src/noiDung/lienHe.js
- src/noiDung/nd/taiKhoan.js
- src/App.jsx
- src/kiemKhop/canTuPos.js
- cong_cu/thu_KHIOSWEB2.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~380 dòng app (chính sách ~70, xoá TK ~150, đồng ý ~90, nối ~70) + ~450 dòng thử. **Phương án đơn giản nhất đã xét:** chính sách = tệp Markdown cố định + một hàm đọc 4 kiểu dòng
(không thư viện); MỘT hàm quyết định hiện màn đồng ý; xoá xong dùng lại `dangXuat` + `xoaSdtMay` (không viết quy tắc xoá mới). Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không (App). POS lo bảng đồng ý (DONG-Y-1).

## Thư viện mới
không — không thư viện Markdown (K6).

## Cấm
- KHÔNG sửa: `src/luuMay.js` (KH-IOS-WEB-3), `src/iphone.js` / `src/nhacMay.js` / `src/dangKySW.js` (KH-IOS-WEB-1), `src/pages/Menu.jsx` / `src/noiDung/nd/menu.js` (KH-NAP-2),
  `src/pages/Don.jsx` / `src/components/KhoiGiao.jsx` / `src/diaChiGiao.js` / `src/noiDung/nd/giaoHang.js` (KH-MUA-4), `thiet_ke/**`,
  `kiem_tra_truoc_khi_giao.js`, `CHECKLIST_CODE.md`, `tu_chay/**`, `public/**` (KHÔNG thêm `apple-app-site-association`).
- KHÔNG sửa `src/noiDung/coDinh/chinh_sach_v1.md` sau khi chép (chỉ chép lại nguyên khi chat thay tệp ở `viec/`). Không đưa nội dung chính sách vào danh mục /admin.
- KHÔNG làm: thông báo đẩy / thẻ Ví (KH-TB-WEB), chuyển dữ liệu (KH-IOS-WEB-3), bắt buộc đồng ý phía POS (`CHUA_DONG_Y` — việc sau).
- Chỉ push `git push -u origin viec/KH-IOS-WEB-2`. Không đụng `main`, không merge, không tạo PR.

## Bản 2 (chat App KH, 06.12.2026 22:05) — **Opus**: ghép main mới nhất vào nhánh + dùng DONG-Y-1 thật (hợp đồng v39)
Nhánh dựng trên main cũ (04–05.12); main nay `51e135e` đã có thêm: KH-GT-1 (ô Mã giới thiệu ở đăng ký), KH-QUA-1 (thẻ quà), KH-TAI-1, KH-CAI-1, KH-IOS-WEB-1/4/5 (khối khung iPhone ở App.jsx,
`PhienBanApp` ở Tài khoản), KH-DOI-2, KH-GOOGLE-1, hợp đồng v39 (`thiet_ke/HOP_DONG_API_KH.md` — DONG-Y-1 đã lên: `dong_y_chinh_sach`, `khach.dong_y_phien_ban`, `POST /toi/dong-y`;
XOA-TK-1 CHƯA lên — vẫn trong `DA_HEN_POS` 2 cửa).
1. `git merge origin/main` vào nhánh, giải đụng GIỮ CẢ HAI phía (chat đã thử gộp — 8 tệp đụng):
   - `src/App.jsx`: giữ nguyên khối khung iPhone của main + thêm `moChinhSach` / `xoaXongTK` / `deSauDongY` và tuyến `chinhsach`, `xoatk`; giữ `moibanbe`, `caiapp`, `tai` của main. Import gộp cả hai.
   - `src/api.js`: giữ cửa đánh giá Google (main) + 3 cửa của việc này (sửa chú thích: DONG-Y-1 đã có ở v39, XOA-TK-1 còn hẹn).
   - `src/kiemKhop/canTuPos.js`: giữ ĐÚNG các mục của main (DOI-DIEM-1 v31 `/qua`…, gift card co:true…) — BỎ mục DOI-DIEM cũ `/kho-qua`… của nhánh; thêm 4 mục của việc này:
     `dong_y` (POST /toi/dong-y) và `toi_dong_y` (GET /toi `khach.dong_y_phien_ban`) → `co: true` (v39); hai mục XOA-TK-1 → `co: false`.
   - `src/luongDangNhap.js`: `truongThem(xungHo, diaChi, maGioiThieu, dongY)` gửi CẢ `ma_gioi_thieu` (khi có) và `dong_y_chinh_sach` (khi đánh ô) — sửa mọi nơi gọi + bài thử.
   - `src/pages/DangNhap.jsx`: bước "Thông tin của bạn" có CẢ ô Mã giới thiệu (main, `hien.dn.gt`) VÀ ô đồng ý chính sách (nhánh) — thứ tự: Tên, Xưng hô, Địa chỉ, Mã giới thiệu, ô đồng ý, nút.
   - `src/pages/TaiKhoan.jsx`: giữ `DongCaiApp` + `PhienBanApp` (main) + dòng "Xoá tài khoản" và css chính sách (nhánh); props gộp (`moMoiBan` + `moChinhSach`, `moXoaTK`).
   - `src/noiDung/nd/index.js`: DANH_MUC có đủ nhóm của main + `CHINH_SACH`.
   - `cong_cu/thu_KHND3c.js` (ca E1 nhãn bước 3): nhãn gồm cả "Mã giới thiệu" và ô đồng ý theo thứ tự mới.
   - Sau gộp chỉnh nếu đỏ: `src/noiDung/manNhom.js` (tuyến `chinhsach`, `xoatk`), `thu_KHIOSWEB5.js` (quét mọi tuyến), `thu_KHADMIN2.js`, `thu_KHKHOP1.js`, `src/pages/KiemKhop.jsx`.
2. Ca thử mới: đăng ký khách mới có CẢ mã giới thiệu và ô đồng ý → thân xac-minh có đủ hai trường đúng kiểu; không đánh ô → nút Hoàn tất khoá (như bản 1) và không gửi `dong_y_chinh_sach`.
3. `GET /toi` có `dong_y_phien_ban` < bản App (hoặc null) → màn đồng ý; trường VẮNG → không hỏi (như bản 1). XOA-TK-1 404 → khối "tạm đóng" (như bản 1).
4. `npm test`, `--day-du`, cổng `tinh` + `chay` (`KHONG_TRINH_DUYET=1`); `HEAD ĐÃ KIỂM`. Phạm vi bản 2 thêm: `src/App.jsx`, `src/api.js`, `src/kiemKhop/canTuPos.js`, `src/luongDangNhap.js`,
   `src/pages/DangNhap.jsx`, `src/pages/TaiKhoan.jsx`, `src/noiDung/nd/index.js`, `src/noiDung/manNhom.js`, `src/pages/KiemKhop.jsx`, `cong_cu/thu_*.js`, `cong_cu/no_chu_cung.txt`
   và mọi tệp main mang vào qua `git merge` (không sửa nội dung tệp main ngoài chỗ đụng).
5. Thử tay (chủ quán): đăng ký số mới trên tuquyduong.com → bước thông tin có ô Mã giới thiệu + ô đồng ý; khách cũ mở App → màn đồng ý một lần; "Để sau" → về Menu, dữ liệu trên máy còn.
