# KH-ND-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Phiên 06.12 (mở lại): máy mở từ bản chụp cũ HEAD 5745434 · FETCH_HEAD 2d7a18b; kho nông → `fetch --unshallow`; HEAD là tổ tiên → `pull --ff-only` tới 2d7a18b.
  Việc đã xong ở phiên trước (báo cáo 7 mục, `HEAD ĐÃ KIỂM: 80de5cb`); phiên này không sửa code. Log sau khi kéo:
  ```
  2d7a18b KH-ND-2: ket qua kiem cuoi, bao cao 7 muc, bai hoc, HEAD DA KIEM
  80de5cb KH-ND-2: trang thai soat vong 3 + vong sua 3
  2a39896 KH-ND-2: dot bien o nhieu dong khong ve (bai thu_KHADMIN1)
  ```
- HEAD 5745434 · FETCH_HEAD 5745434 (bằng nhau, không kéo)
```
5745434 PHIEU: KH-ND-2
dd62785 TIEN-DO: mo KH-ND-2 (Opus, gop KH-VIDEO-1); so v91
9c8391f TIEN-DO: KH-CHU-MA-1 xong (chat gop 05.12); chu quan lui khai truong, xong het truoc 09.12, chat duyet thay
```

## Tiến độ
- Bước 3 kế hoạch (ke_hoach.md) + soát agent phụ chỉ đọc — xong. Bước 4 bài thử `cong_cu/thu_KHND2.js` đỏ trên gốc (bang_chung_do.txt) — xong.
- Bước 5 sửa code — xong; bài mới 118/118 (Chromium) · 23/23 (KHONG_TRINH_DUYET=1).
- Bước 8 soát vòng 3: KHÔNG ĐẠT — một lỗi bài thử (ca A3 ô nhiều dòng chỉ là regex trên mã nguồn; code đúng). Vòng sửa 3 (cuối, `so_vong_sua_toi_da` = 3):
  ca trình duyệt trong `thu_KHADMIN1.js` (D6 → /mon/… → Chữ của màn này → mon.chiTiet → Thêm dòng → `textarea.cs-ta[aria-label="gioi_thieu"]` gõ
  "Dòng một\nDòng hai" giữ nguyên; ô youtube vẫn một dòng) → 175/0; đột biến VS-O-NHIEU-DONG-KHONG-VE (chạy với thu_KHADMIN1) BẮT (173 · 2) → 20/20.
  Hết 3 vòng sửa → KHÔNG mở soát vòng 4; vòng sửa 3 chưa được agent độc lập soát lại — chat soát cuối xem (## Câu hỏi 3).
- Bước 8 soát vòng 2: KHÔNG ĐẠT (báo cáo nguyên văn ở `## Soát vòng 2`). Đã sửa: (1) ca trình duyệt `uu-dai-gio-vang` (Giờ vàng đang chạy cho
  Cà Phê Đen → Ưu đãi bỏ món đó) + đột biến VS-TRANG-CHU-BO-QUA-GIO-VANG ở đúng dòng nối TrangChu; (2) chép `.cms-on .guide-card` / `.cms-on .gc-x` của
  demo (Chế độ sửa không bấm được ✕) + ca + BV-CMS-HIEN-NUT-X; (3) hai chỗ khác demo: QĐ 5 ghi nguyên văn trong phiếu, QĐ 4 (khung tại chỗ thay lớp
  phủ) → ## Câu hỏi 2; (4) ô nhiều dòng dùng lớp `cs-ta` như ô "doan" khác + VS-O-NHIEU-DONG-SAI-LOP; thu_KHADMIN1 chọn ô theo tên trường.
  Bài mới 128/128 (Chromium) · 26/26; đột biến 19/19. Thêm sửa trước soát 2: `npm test` lần đầu 81 · 2 hỏng (thu_KHADMIN1 F2/D3 + E2, thu_KHND3a E1 —
  đều do việc này: guide.ds nhiều trường, tên mới home.feat, món mẫu thiếu nhu_cau POS) → sửa bài thử (đã có từ trước vòng 1, xác nhận trên bản cd2c295).
- Bước 8 soát vòng 1: KHÔNG ĐẠT (báo cáo nguyên văn ở `## Soát vòng 1`). Đã sửa: Ưu đãi theo D5 (bỏ món đang Giờ vàng, chặn giá 0 / âm), regex YouTube
  nhận live/ · embed/ · music. · www.youtu.be · chữ hoa, `gioi_thieu` loại "doan" + bảng sửa /admin vẽ textarea cho trường "doan" của danh sách, nhớ tab
  Bán chạy / Ưu đãi như demo (`kh_trang_chu_seg`), `key` cho VideoYT theo món, ảnh bìa `referrerPolicy="no-referrer"`, nhãn ca "constructor" của thu_KHUI2.
  Bài thử thêm ca (đỏ trên gốc) → 124/124 · 26/26; đột biến 16/16.
- Commit `56e8572` (monPos.js) mang theo luôn việc xoá `src/noiDung/mon.js` (đã `git rm` trước đó, nằm sẵn trong chỉ mục) — không sửa lịch sử (luật: không amend);
  commit "bo ban tam noiDung/mon.js" vì vậy không thành.

## Đột biến (dot_bien_tay.js — việc chỉ đổi src/, không server/ client/src/ → không dot_bien.py)
| Chỗ vá | Đột biến |
|---|---|
| youTube.js link nhúng nocookie | VS-NHUNG-YOUTUBE-KHONG-NOCOOKIE |
| youTube.js playsinline | BV-BO-PLAYSINLINE |
| youTube.js maYouTube chặt dạng link | VS-LINK-SAI-VAN-VE |
| monPos.js chuMon trống → "" | VS-CHU-MAU-KHI-POS-THIEU |
| bỏ mon.js | BV-CON-DOC-MON-JS |
| monPos.js uuDaiNhieuNhat chỉ số POS | VS-BIA-GIA-UU-DAI |
| monPos.js mã lạ bỏ qua | VS-MA-LA-KHONG-BO |
| monPos.js dsBanChay theo thứ tự /admin | VS-BAN-CHAY-THEO-THU-TU-MENU |
| VideoYT chỉ nạp iframe sau khi bấm (không tự phát) | VS-NAP-IFRAME-TRUOC-KHI-BAM |
| TrangMon vẽ video | BV-TRANG-MON-BO-VIDEO |
| TheHuongDan × nhớ trên máy | BV-AN-THE-KHONG-NHO |
| TheHuongDan ẩn khi không link | VS-THE-HIEN-KHI-KHONG-LINK |
| monPos.js Ưu đãi bỏ món đang Giờ vàng (D5) — vòng soát 1 | VS-UU-DAI-BO-QUA-GIO-VANG |
| nd/menu.js gioi_thieu loại "doan" → /admin ô nhiều dòng — vòng soát 1 | BV-O-GIOI-THIEU-MOT-DONG |
| youTube.js nhận live/ · embed/ — vòng soát 1 | BV-YOUTUBE-BO-LIVE-EMBED |
| TrangChu nhớ tab Bán chạy / Ưu đãi — vòng soát 1 | BV-KHONG-NHO-TAB |
| TrangChu truyền món Giờ vàng vào Ưu đãi (dòng nối D5) — vòng soát 2 | VS-TRANG-CHU-BO-QUA-GIO-VANG |
| video.css Chế độ sửa ẩn ✕ — vòng soát 2 | BV-CMS-HIEN-NUT-X |
| CheDoSuaBang ô nhiều dòng lớp cs-ta — vòng soát 2 | VS-O-NHIEU-DONG-SAI-LOP |
| CheDoSuaBang vẽ textarea cho trường "doan" (bài thu_KHADMIN1, ca trình duyệt /admin) — vòng soát 3 | VS-O-NHIEU-DONG-KHONG-VE |
Kết quả `node viec/KH-ND-2/dot_bien_tay.js --trinh-duyet` (sau vòng soát 3): ĐỐI CHỨNG XANH (128 đạt · 0 hỏng; thu_KHADMIN1 không đột biến 175 · 0); 20/20 BẮT ĐƯỢC —
"TẤT CẢ ĐỘT BIẾN BỊ BẮT". (VS-O-NHIEU-DONG-SAI-LOP chỉ bị ca dấu vết nguồn bắt; VS-O-NHIEU-DONG-KHONG-VE là ca hành vi.)

## Bài thử cũ sửa
(phiếu K3: chat duyệt khi soát — cổng A11 đọc mục này trong PHIẾU, nên xin chat chép vào phiếu, xem ## Câu hỏi)
- cong_cu/thu_KHND3b.js — món mẫu juice_1 thêm `nhu_cau: ['dep_da', 'bo_khi']` (nhu cầu nay từ POS, bỏ bảng tạm noiDung/mon.js — KH-ND-2 QĐ 2); không đổi ca, số ca giữ 21
- cong_cu/thu_KHNAP2.js — món mẫu juice_1 thêm `nhu_cau: ['dep_da', 'bo_khi']` (như trên); không đổi ca, số ca giữ 21
- cong_cu/thu_KHND3a.js — món mẫu juice_1 thêm `nhu_cau: ['dep_da', 'bo_khi']` (ca Chromium E1 chờ khối nhu cầu); không đổi ca, số ca giữ 73
- (đỏ trên gốc, không cần miễn) cong_cu/thu_KHUI2.js D2 đọc nhu_cau[] POS; cong_cu/thu_KHADMIN1.js F2 / D4 dùng home.banChay thay home.feat.mon
  (vòng soát 1 thêm: ca Chromium D3 điền dòng trùng theo số trường của danh sách — guide.ds 3 trường; E2 nhận tên mới của home.feat)

## Câu hỏi
1. (không chặn việc — phiếu cho chat duyệt khi soát) Xin chat chép vào `viec/KH-ND-2/phieu.md` mục:
   ```
   ## Bài thử cũ sửa
   - cong_cu/thu_KHND3b.js — món mẫu thêm nhu_cau[] POS (bỏ noiDung/mon.js, KH-ND-2 QĐ 2); không đổi ca
   - cong_cu/thu_KHNAP2.js — món mẫu thêm nhu_cau[] POS (bỏ noiDung/mon.js, KH-ND-2 QĐ 2); không đổi ca
   - cong_cu/thu_KHND3a.js — món mẫu thêm nhu_cau[] POS (bỏ noiDung/mon.js, KH-ND-2 QĐ 2); không đổi ca
   ```
   Thiếu thì cổng `chay` báo ✗ [A11] các bài này xanh trên gốc.
2. (không chặn việc — soát vòng 2) Trang món: demo mở video bằng nút "▶ Xem giới thiệu" trên ảnh → lớp phủ toàn màn (`.vp`); phiếu QĐ 4 chỉ ghi
   "ảnh bìa trước, bấm mới nạp iframe 16:9" — máy làm khung 16:9 TẠI CHỖ dưới phần giới thiệu (`.yt-khung`). Chủ quán giữ cách này hay muốn như demo
   (lớp phủ)? Đổi là một chỗ trong `src/pages/TrangMon.jsx` + CSS.
3. (không chặn việc) Đã dùng hết 3 vòng sửa (soát 1, 2, 3 đều KHÔNG ĐẠT; vòng 3 chỉ còn một lỗi bài thử, đã vá ở vòng sửa 3). Vòng sửa 3 chưa có agent
   độc lập soát lại — xin chat soát cuối (theo luật, máy không mở vòng soát 4).

## Phát hiện
- **Dữ liệu POS cần nhập trước khi gộp:** bỏ bảng tạm `mon.js` → khối "Chăm sóc theo nhu cầu" và nhãn nhu cầu chỉ hiện khi POS đã nhập `nhu_cau` cho món
  (POS › Cài đặt › Sản phẩm). Bảng tạm cũ (chủ quán duyệt 30.10) để chép lại: juice_1 Đẹp da + Bổ khí · juice_2 Bổ khí · juice_5, juice_6 Giải nhiệt ·
  juice_7 Ấm bụng · juice_8 Ngủ ngon · tea_1 Đẹp da · tea_2 Giải nhiệt + Đẹp da · tea_3 Ngủ ngon · caphe_1 Tỉnh táo.
- `mon.chiTiet` KHÔNG có `khoaCauTruc` (phiếu QĐ 3 ghi "khoaCauTruc cho máy"): `hopLe` (src/noiDung/nd.js dòng 38–44) bắt mọi dòng khớp khoá cấu trúc của
  `macDinh` — macDinh rỗng thì chủ quán không thêm được dòng nào. Máy đọc `ma_mon` theo tên trường, không cần khoá cấu trúc.
- KHÔNG thêm `hien.home.banChay`: khối "Bán chạy | Ưu đãi" bật / tắt bằng `hien.home.feat` — khoá SECS của demo cho đúng khối này (demo dòng 5493) và bài
  thu_KHND3a đòi; hai công tắc cho một khối là thừa. `home.feat` (chữ) giữ làm tên đọc cho máy đọc màn hình của khối.
- Bán chạy do chủ quán chọn tay (`home.banChay`) — demo ghi "POS đếm 7 ngày"; khi POS có số bán thì đổi nguồn (việc POS).
- Ưu đãi nhiều nhất chỉ gồm giá hạng (phiếu QĐ 6); combo (chưa có) và Giờ vàng của demo chưa gộp.
- "Hợp thể chất của bạn" (`.mine`) + chạm chip → Trắc nghiệm của demo chưa làm: Trang món chưa nhận đường mở Trắc nghiệm (`App.jsx` ngoài Phạm vi).
- Ghép món ↔ thể chất của Trắc nghiệm (`TU_KHOA_MON` theo TÊN món, `TracNghiemKetQua.jsx`, `KeHoach.jsx`, `TienIch.jsx`) là nguồn thứ hai, khác `the_chat[]`
  của POS — nên chuyển sang `theChatMon` (src/monPos.js) ở việc sau.
- `src/iphone.js` không có (không có `moNgoai`) → iframe YouTube tự xử lý link ra ngoài (phiếu QĐ 7).
- Demo dùng sprite `p-scale` cho chip "Hợp:" — sprite không có trong `index.html` (cấm sửa) → App dùng ảnh `/anh/the-chat-scale.svg` (cùng hình, mục `home.q.anh`).
- Ảnh bìa (i.ytimg.com) tải trước khi bấm — phiếu QĐ 4 đòi ảnh bìa; "không tải gì của YouTube trước khi bấm" hiểu là KHÔNG tải trình phát
  (youtube.com / youtube-nocookie.com) — bài thử đếm đúng hai tên miền đó.
- Thẻ "Xem cách dùng app": ✕ của demo kèm lời nhắc "Xem lại ở Tài khoản › Hỗ trợ" — Hỗ trợ chưa có danh sách video → App không nhắc (việc sau).
- Chú thích `src/noiDung/nd.js` dòng 44 còn nhắc `home.feat.mon` (tệp ngoài Phạm vi — sửa khi chạm tới).
- Mã nhu cầu / thể chất LẠ bị BỎ QUA (phiếu QĐ 1) — hợp đồng `thiet_ke/HOP_DONG_API_KH.md` dòng 371 ghi App "hiện nguyên mã lạ". Làm theo phiếu (sổ chủ quán
  thắng hồ sơ); nếu chủ quán muốn hiện mã lạ thì đổi `doiMa` trong `src/monPos.js` (một chỗ). Chat xin chép lại hợp đồng cho khớp.
- Ảnh bìa i.ytimg.com tải trước khi bấm (phiếu QĐ 4) → Google thấy IP khách; đã thêm `referrerPolicy="no-referrer"` (không lộ đường dẫn /mon/…).
  Muốn tuyệt đối không gọi Google trước khi bấm thì phải tự lưu ảnh bìa (việc sau, cần kho ảnh /admin).
- "Tiết kiệm −x" ở Ưu đãi = giá thường − giá hạng (hai số đều của POS, App trừ để HIỆN như demo; không gửi đi đâu). Muốn POS tính sẵn thì là việc POS.
- Đổi khoá `home.feat.mon` → `home.banChay` không chuyển dữ liệu: nếu kho nội dung thật đã có bản cập nhật chứa `home.feat.mon`, sau gộp cần chọn lại
  "Bán chạy" ở /admin (chưa ai chọn thì không ảnh hưởng — khi trống, khối chỉ còn "Ưu đãi").
- (soát 3) Công tắc `hien.home.guide` chưa có ca hành vi (chỉ kiểm danh mục); `SECS_APP` của `thu_KHND3a.js` chưa có `home.guide` — thêm khi chạm tới
  (code đúng: `TrangChu.jsx` `ndHien('hien.home.guide') &&`). Tiêu đề bảng video (`BangNoi` `<h3>`) không có ✎ tại chỗ — như mọi BangNoi khác; tới được qua danh sách.
- (soát 3) Phiếu QĐ 6 ghi công tắc `hien.home.banChay`; máy dùng `hien.home.feat` (khoá SECS của demo) — đã giải thích ở dòng trên; chat xác nhận.
- `.yt-khung` dùng `aspect-ratio` (CSS của demo dùng khắp nơi) — WebView rất cũ (iOS < 15) chưa thử; nút `.gc-x` 30 px, `.hseg` ~35 px chép nguyên demo (< 44 px).
- (soát) `THE_CHAT_POS` có thể dời sang `src/noiDung/theChat.js` cạnh `THE_CHAT`; `video.css` chứa cả khối Trang chủ / Trang món — để nguyên (đơn giản, một tệp CSS
  của việc này), đổi tên khi chạm tới.
- (soát 2) Link "mã nhúng" `youtube-nocookie.com/embed/…` hoặc cả đoạn `<iframe…>` dán vào /admin bị bỏ (không vẽ) mà /admin không báo "link không nhận" —
  gợi ý ô đã ghi các dạng nhận; báo lỗi ngay trong bảng sửa là việc của khuôn /admin (KH-ADMIN), không thuộc phiếu này.
- (soát 2) `guide.ds` trống → thẻ không vẽ, kể cả trong Chế độ sửa (demo luôn hiện khi cms-on); mục vẫn tới được qua "Chữ của màn này" / "Tìm chữ".
- (soát 2) Ưu đãi lấy nhãn "Giá <hạng>" từ `dsHang` thô (như `bacThang`, `src/giaHang.js`); màn Ưu đãi (`UuDai.jsx`) dùng `hangCoGiam` — thống nhất khi chạm tới.

## Thử tay (K4) — trên điện thoại
1. /admin (đăng nhập POS) → Bật Chế độ sửa → Đi tới màn Trang món → Chữ của màn này → "Giới thiệu + video từng món" → Thêm dòng: mã món POS, vài dòng giới thiệu,
   link YouTube (watch?v= / youtu.be / shorts) → Lưu → Cập nhật toàn bộ.
2. Mở App ở chế độ khách → Menu → chạm đúng món đó: thấy mô tả / thành phần / công dụng / chip nhu cầu, "Hợp: …" từ POS, đoạn giới thiệu xuống dòng đúng,
   khung video có ảnh bìa → bấm ▶: video phát ngay tại chỗ (iPhone không bung toàn màn).
3. /admin › Trang chủ › "Video hướng dẫn" thêm một dòng (tên, thời lượng, link) và "Bán chạy" chọn vài mã → Cập nhật toàn bộ → Trang chủ: thẻ "Xem cách dùng app"
   → bấm → danh sách → bấm video phát; bấm ✕ thì thẻ ẩn và mở lại App vẫn ẩn; "Bán chạy nhất | Ưu đãi nhiều nhất" chuyển qua lại, mở lại nhớ tab.

## Soát vòng 1 (agent độc lập, báo cáo nguyên văn)
```
KHÔNG ĐẠT

Kết luận ngắn: code chạy được. Mọi bài thử tôi chạy đều xanh: thu_KHND2 cho 118/0 khi có Chromium và 23/0 khi đặt KHONG_TRINH_DUYET=1; npm test cho 83/0; --day-du cho 86/0; thu_KHADMIN2 cho 30/0; dot_bien_tay --trinh-duyet bắt cả 12/12 đột biến. Nhưng có 3 lý do không đạt: cổng `chay` ĐỎ ở HEAD; Ưu đãi nhiều nhất bỏ qua luật Giờ vàng D5; K3 và K4 của phiếu không có bằng chứng.

LỖI TÌM ĐƯỢC:
- src/monPos.js:45-52 + src/pages/TrangChu.jsx:113, 159-168 — "Ưu đãi nhiều nhất" vẫn hiện giá hạng cho món ĐANG Giờ vàng. Ở các đường song song, MonO.jsx:47 và TrangMon.jsx:36 đều có luật D5 (`gv.pha === 'dang'` thì không hiện giá hạng). Hợp đồng HOP_DONG_API_KH.md:443 ghi quầy KHÔNG giảm hạng khi đơn có món giờ vàng. Hậu quả: khách thấy giá mà quầy sẽ không tính. Không có ca thử Giờ vàng nào, cũng không có đột biến cho chỗ này. Thuộc K4 và đường tiền.
- Cổng `node tu_chay/cong.js chay . 5745434^ HEAD viec/KH-ND-2` (tôi đã chạy) báo "✗ [A11] thu_KHNAP2.js / thu_KHND3b.js XANH trên code gốc → CỔNG ĐỎ (CHẠY) — 2 lý do". Phiếu chưa có mục `## Bài thử cũ sửa`; trang_thai.md đang ghi xin chat chép vào. trang_thai.md không ghi kết quả npm test, --day-du, cổng tinh/chay, cũng không có `HEAD ĐÃ KIỂM`. Nghiệm thu K3 của phiếu chưa thoả. Thuộc K3.
- src/components/CheDoSuaBang.jsx:166 — mọi trường của danh sách ở /admin là `<input>` một dòng, nên `mon.chiTiet.gioi_thieu` ("đoạn giới thiệu dài", phiếu QĐ3) không xuống dòng được. Vậy mà video.css:33 đặt `white-space:pre-line`, và ca cong_cu/thu_KHND2.js:195 "giữ xuống dòng" thử một trạng thái mà /admin không bao giờ tạo ra (bài thử gieo thẳng `\n` vào kh_nd_ban). Bài thử xanh trên đường không có thật. Thuộc K3/K5. CheDoSuaBang.jsx nằm trong Phạm vi `src/components/*.jsx`, nên sửa được trong việc này.
- src/youTube.js:5 — chặn oan link hợp lệ, không báo gì cho chủ quán: `youtube.com/live/<id>` (nút Chia sẻ của video phát trực tiếp đã lưu cho ra dạng này), `/embed/<id>`, `music.youtube.com`, chữ HOA trong tên miền (`YouTube.com`, `HTTPS://`), `www.youtu.be`. Tôi kiểm bằng script nháp: tất cả trả "". Phiếu chỉ đòi 3 dạng, nhưng /admin không báo "link không nhận" — dán sai thì video lặng lẽ biến mất. Thuộc K5.
- src/monPos.js:21 (bỏ mã lạ) trái với hợp đồng HOP_DONG_API_KH.md:370 ("App hiện nguyên mã lạ (đừng báo lỗi)"). Phiếu QĐ1 chọn "bỏ qua", nhưng chỗ lệch hợp đồng không được ghi `## Câu hỏi`/`## Phát hiện`. Thuộc K1.
- viec/KH-ND-2/doi_chieu_demo.md, bảng Trang chủ, dòng hseg: "demo nhớ tab — App không nhớ (đơn giản)". Lý do này nằm ngoài (a)–(e) của CLAUDE.md §5, nên phải là `## Câu hỏi`, không tự quyết.

NGHI NGỜ:
- src/pages/TrangMon.jsx:77 — `<VideoYT>` không có `key` theo mã món (TheHuongDan.jsx:30 thì có `key`). Nếu TrangMon đổi món mà không gỡ ra (App.jsx:300 không đặt key), `bam=true` giữ lại và video món mới tự phát không cần bấm. Tôi chưa tìm thấy thao tác nào đổi /mon/a sang /mon/b mà không qua màn khác, nên chưa kết luận lỗi.
- VideoYT.jsx:20 và TheHuongDan.jsx:34 — ảnh bìa i.ytimg.com tải TRƯỚC khi bấm, gửi IP và Referer (đường dẫn /mon/...) cho Google; không có `referrerPolicy="no-referrer"`. Phiếu QĐ4 tự mâu thuẫn ("ảnh bìa trước" và "không tải gì của YouTube trước khi bấm"); máy tự hiểu theo một cách (trang_thai.md, Phát hiện). Nên hỏi chủ quán.
- src/monPos.js:50 — `tiet = m.gia - re.gia` là số App tự trừ rồi hiện ra ("−10.000đ", TrangChu.jsx:165). Hai số gốc đều của POS và demo có hiện, nhưng phiếu QĐ6 ghi "chỉ sắp, không bịa số". Hơi lệch LUAT §2 ("màn hình chỉ hiển thị").
- monPos.js:47 nhận `gia` = 0 hoặc giá hạng âm: script nháp của tôi ra `giaUuDai: -5`. Hợp đồng dòng 443 cam kết POS không gửi, nên rủi ro thấp.
- Đổi `home.feat.mon` sang `home.banChay` mà không chuyển dữ liệu: nếu bản nội dung đã cập nhật có `home.feat.mon`, khối "Món nổi bật" sẽ âm thầm thành chỉ còn Ưu đãi, hoặc ẩn hẳn. Từ đây tôi không xem được kho /api/nd thật.
- video.css:34 dùng `aspect-ratio`: WebView cũ (iOS < 15, bản Zalo cũ) không hỗ trợ, khung cao 0 vì con đều `absolute`. Chưa thử.
- CHECKLIST C2: `.gc-x` 30 px và nút `.hseg` khoảng 35 px, dưới 44 px. Chép đúng demo.

NGHIỆM THU: 8/10 mục có bằng chứng · thiếu: K3, K4
- A1 có: thu_KHND2 ca trang-mon-360/390/430 + mon-thieu (dòng 186-226).
- A2 có: ca A2 dòng 76-83 + loc-nhu-cau.
- A3 có một phần: danh mục, hopLe, ndDs từ bản đã cập nhật (dòng 86-112, 195). Luồng Lưu nháp → Cập nhật toàn bộ qua giao diện /admin chỉ dựa vào bài cũ KHADMIN1. Ô giới thiệu một dòng: xem lỗi ở trên.
- A4 có: dòng 118-133 + ca trình duyệt (chưa bấm thì 0 lời gọi youtube.com/nocookie; i.ytimg được loại ra có chủ ý).
- A5 có: canTuPos.js:15 (đã có từ trước, ca dòng 147 khoá lại).
- A6 có: so_anh/ 36 ảnh + doi_chieu_demo.md.
- K1 có: bang_chung_do.txt; cổng A16 xác nhận gốc in 25 ca, đỏ.
- K2 có: 12 đột biến bị bắt; "tự phát" và "nạp iframe trước khi bấm" gộp thành một đột biến VS-NAP-IFRAME-TRUOC-KHI-BAM.
- K3 THIẾU: cổng chay ĐỎ A11; trang_thai không có npm test / --day-du / cổng / HEAD ĐÃ KIỂM.
- K4 THIẾU: không có dòng thao tác thử tay nào trong trang_thai.md (grep "Thử tay|K4" không ra).

Các mục soát theo thứ tự:
1. K3: bài thử đỏ trên gốc thật (2/25 ở KHONG_TRINH_DUYET, 36/99 có trình duyệt). Bài kiểm sự VẮNG mặt mẫu nguy hiểm: link sai không vẽ, không iframe trước bấm, không chữ mẫu, mon.js đã xoá. Marker suông không làm xanh được vì đột biến bắt cả 12. Chỗ yếu: ca "giữ xuống dòng" (dòng 195) và ca thu_KHUI2.js:86 (truyền 'constructor' làm TÊN NHÓM, không phải mã POS — nhãn ca nói sai).
2. K4: grep src/ tìm `noiDungMon|noiDung/mon|MON|feat.mon|nhu_cau|the_chat|youtube` ra 0 chỗ còn đọc mon.js. Đã chuyển đủ 5 chỗ: MonO, menuLoc, Menu, TrangChu, TrangMon. Chưa xử lý: (i) luật D5 Giờ vàng ở Ưu đãi (lỗi ở trên); (ii) Trắc nghiệm / Kế hoạch ghép món theo TÊN qua TU_KHOA_MON (tracNghiem.js:86, TracNghiemKetQua.jsx:49), là nguồn thể chất thứ hai — đã ghi Phát hiện; (iii) chú thích nd.js:44 còn nhắc home.feat.mon.
3. K5: luồng đi qua điều kiện mới — 7 dạng link đúng nhận được (dòng 118); 5 dạng hợp lệ bị chặn (ở trên); lọc mã lạ thì đúng hợp đồng về mã nhưng trái câu "hiện nguyên"; lọc Ưu đãi bỏ hết hàng, bỏ hạng không có trong /hang, bỏ giá hạng ≥ giá thường — hợp lý.
4. K1: các câu trong trang_thai tôi kiểm đều đúng (iphone.js không có; nd.js:39-42 khoaCauTruc; KHADMIN2 xanh; 12/12 đột biến). Không dẫn được: tỉ lệ lệch ảnh "17–19 % / 23–24 % / 25–26 %" trong doi_chieu_demo.md, vì công cụ ở nháp, không lệnh nào chạy lại được.
5. Đường tiền: App không giữ tiền, giá đều lấy từ POS, chỉ trừ ra số "tiết kiệm" (monPos.js:50). Lỗi thật là bỏ qua D5 Giờ vàng.
6. P1: dist/ nằm trong .gitignore (dòng 2), `git ls-files dist` rỗng, diff không có dist. Bản dựng có URL YouTube ngoài api.js; K2d vẫn đạt; không có CSP chặn (public/_headers chỉ có Cache-Control).
7. §11: chữ mới đều qua nd() + data-nd; K10 xanh trong npm test. `.gc-x` chỉ có aria-label qua nd('guide.dong'), không có data-nd, nhưng tới được qua "Chữ của màn này".

ĐƠN GIẢN:
- monPos.js:10 `THE_CHAT_POS` nằm ở monPos, còn bảng nhu cầu `NHOM_THEO_MA_POS` nằm ở noiDung/nhuCau.js:26. Hai bảng đổi mã cùng loại mà ở hai kiểu chỗ khác nhau. Gọn hơn: đưa THE_CHAT_POS vào noiDung/theChat.js (trong Phạm vi), cạnh THE_CHAT.
- TrangChu.jsx:159-168: dòng Ưu đãi viết JSX thẳng trong TrangChu. Tách thành `DongUuDai` (cùng chỗ MonO) để gắn luật Giờ vàng một lần.
- video.css chứa cả `.mon-gt`, `.benefit-chip.tc`, `.hseg`, `.deal-*` — không phải video. Tên tệp gây hiểu nhầm; nên đặt `monChiTiet.css`/`trangChuKhoi.css` hoặc đổi tên.
- TrangMon.jsx nạp video.css lần nữa, dù VideoYT.jsx đã nạp. Vô hại.

CHƯA SOÁT ĐƯỢC: thử tay trên điện thoại thật / trình duyệt Zalo / App iPhone; luồng /admin thật (đăng nhập POS → Lưu → Cập nhật toàn bộ) với kho /api/nd thật; bản nội dung đang chạy có `home.feat.mon` hay không; YouTube thật (video Không công khai, chặn nhúng); so ảnh bằng mắt từng cặp.

BÀI HỌC:
- KHOÁ: bài thử chung "mọi chỗ hiện giá hạng phải tôn trọng D5 Giờ vàng". Ví dụ: hàm `giaHangHien(mon, tt, maGv)` dùng chung cho MonO / TrangMon / Ưu đãi, và bài thử grep cấm đọc `gia_hang` ngoài giaHang.js/monPos qua hàm đó.
- KHOÁ: bài thử danh mục — trường `danhsach` có `white-space:pre-line` hoặc mô tả "đoạn" thì bảng /admin phải có textarea (hoặc khuôn có loại trường `doan`).
- NGUYÊN TẮC (KHUON_LOI): "Bài thử không được gieo dữ liệu mà giao diện nhập không tạo ra được" — đây là xanh giả kiểu K3.
- NGUYÊN TẮC: phiếu lệch hợp đồng /api/kh (vd mã lạ "hiện nguyên" và "bỏ qua") phải ghi Câu hỏi, dù phiếu đã chốt.
- KHOÁ quy trình: báo xong chỉ khi `cong.js chay` ĐẠT ở HEAD và trang_thai có `HEAD ĐÃ KIỂM`. Mục `## Bài thử cũ sửa` phải có trong phiếu TRƯỚC khi báo xong; xin chat sau là để cổng đỏ.
```

## Soát vòng 2 (agent độc lập, báo cáo nguyên văn)
```
KHÔNG ĐẠT

Đã kiểm lại các lỗi vòng 1, theo file:dòng.
- Ưu đãi D5 đã sửa, nhưng chỉ phần hàm. `src/monPos.js:47` có `!boMa.has(m.ma)`, và `src/pages/TrangChu.jsx:117` truyền `tt.pha==='dang' ? maGv : new Set()`. Logic này đúng, khớp với `MonO.jsx:45-47` và `TrangMon.jsx:35-36`. Phần nối vào màn hình thì chưa có bài thử nào canh (xem lỗi 1).
- Regex YouTube đã sửa (`src/youTube.js:6`). Nhận được live/, embed/, music., www.youtu.be, chữ hoa. Có ca kiểm ở `thu_KHND2.js:126-131` và đột biến BV-YOUTUBE-BO-LIVE-EMBED.
- Ô nhiều dòng đã sửa: `CheDoSuaBang.jsx:166-167` dùng textarea cho trường 'doan'; `nd/menu.js:62` khai `gioi_thieu: 'doan'`.
- Nhớ tab đã sửa (`TrangChu.jsx:46-47, 118-119`). Ca `thu_KHND2.js:258-259` bắt được, đột biến BV-KHONG-NHO-TAB bắt được.
- VideoYT đã có `key={mon.ma}` (`TrangMon.jsx:77`). Ảnh bìa đã có `referrerPolicy="no-referrer"` (`VideoYT.jsx:20`, `TheHuongDan.jsx:34`).
- Mã lạ trái hợp đồng: đã ghi ở `## Phát hiện` của trang_thai.md. doi_chieu_demo.md dòng hseg đã đổi thành "App nhớ như demo".

LỖI TÌM ĐƯỢC:
1. `src/pages/TrangChu.jsx:117` — chỗ vá D5 thật sự (nối Giờ vàng vào Ưu đãi) không có bài thử nào bắt. Tôi chép kho ra nháp, thay dòng này bằng `uuDaiNhieuNhat(ds, dsHang)` rồi chạy `node cong_cu/thu_KHND2.js` có Chromium: kết quả vẫn 124 đạt · 0 hỏng. Lý do: mọi ca trình duyệt đều chạy với máy giả có `/gio-vang` `dang_chay:false` (`thu_KHMUA1b.js:276`). Đột biến VS-UU-DAI-BO-QUA-GIO-VANG trong `dot_bien_tay.js` chỉ sửa ở `monPos.js`, không đụng TrangChu. Đây là lỗi đường tiền của vòng 1, nay vẫn có thể quay lại mà không ai biết. — K3 + đường tiền.
2. `src/giaoDien/video.css:4-12` và `src/components/TheHuongDan.jsx:19,25` — chưa chép quy tắc Chế độ sửa của demo `app_kh_demo.html:1595` (`.cms-on .guide-card{display:flex !important} .cms-on .gc-x{display:none}`).
   - Hậu quả: ở /admin vẫn bấm được ✕. Bấm xong thì ghi `kh_an_huong_dan` vĩnh viễn trên máy người sửa, thẻ biến mất cả trong Chế độ sửa, và không có chỗ nào mở lại.
   - Lý do khác demo này không thuộc (a)–(e) của CLAUDE.md §5, và trái tinh thần §11 ("trong Chế độ sửa, nút làm thật bị khoá").
   - `doi_chieu_demo.md` cũng không ghi chỗ khác này. — §5 / K4.
3. `viec/KH-ND-2/doi_chieu_demo.md` (bảng Trang món, dòng `.v-play`; bảng Trang chủ, dòng guide-card): hai chỗ khác demo ghi lý do là "phiếu QĐ 4/5". Đó là (i) video tại chỗ thay cho lớp phủ toàn màn, (ii) bấm thẻ mở danh sách video thay vì phát thẳng `guide.main`. Lý do này không thuộc (a)–(e). Phiếu QĐ 4 cũng không nói rõ là bỏ lớp phủ. Theo §5 đáng lẽ phải ghi `## Câu hỏi` (vòng 1 đã nêu cùng khuôn với hseg). — K1 / §5.
4. `src/components/CheDoSuaBang.jsx:167` — textarea mới dùng lớp `cs-in`, trong khi textarea của loại 'doan' (OChu, `CheDoSuaBang.jsx:95`) dùng `cs-ta`.
   - Vì vậy bài `thu_KHADMIN1.js:588,601` (nhận loại theo `textarea.cs-ta` và đếm `.cs-dong input.cs-in` theo `nT = số trường`) sẽ sai chỉ số khi danh sách có trường 'doan'. Với mon.chiTiet, `o2.nth(3)` rơi vào ô youtube của dòng 2, không phải ma_mon. Hiện chưa lộ, chỉ vì guide.ds được chọn trước.
   - Ca A3 ở `thu_KHND2.js:154` chỉ là regex trên mã nguồn, không mở /admin để thấy textarea thật. — K3 (bắt bằng dấu vết thay vì hành vi) / đơn giản.

NGHI NGỜ:
- `src/youTube.js:6`: link `youtube-nocookie.com/embed/<id>` (chủ quán chép từ "mã nhúng") và đoạn `<iframe…>` dán nguyên đều bị bỏ mà không báo gì. /admin không có lời báo "link không nhận". Đây là K5 nhẹ, chưa thấy chặn oan dạng phổ biến nào khác.
- TheHuongDan trả null khi `guide.ds` trống. Trong Chế độ sửa, thẻ vì thế không hiện để bấm ✎ (demo luôn hiện ở cms-on). Vẫn tới được qua "Chữ của màn này" / "Tìm chữ" nên chưa kết luận lỗi.
- `uuDaiNhieuNhat` dùng `dsHang` thô, nên có thể hiện "Giá <hạng chỉ cấp>" (chi_cap). Cách này giống `bacThang` (giaHang.js:15), nên song song nhất quán. Còn màn Ưu đãi (`UuDai.jsx:166`) thì dùng `hangCoGiam`.
- trang_thai.md `## Phát hiện` dẫn "HOP_DONG_API_KH.md dòng 370". Câu "hiện nguyên mã lạ" thực ra ở dòng 371 (lệch 1 dòng).
- Phần ✕ của thẻ hướng dẫn: khách đã ẩn thì không bao giờ thấy video mới. Đã ghi Phát hiện, chưa có đường mở lại.

NGHIỆM THU: 8/10 mục có bằng chứng · mục thiếu: K3 (một phần), K2 (một phần)
- A1: `thu_KHND2.js:55-72, 202-236`; Chromium chạy lại được 124/0 (tôi đã chạy).
- A2: `:75-82, 242, 288-294`.
- A3: danh mục `:86-111, 153-154`. Luồng Lưu → Cập nhật toàn bộ dựa vào thu_KHADMIN1. Ô textarea chỉ được kiểm bằng regex (lỗi 4).
- A4: `:114-134, 211-224, 262-273`.
- A5: `:157-158`.
- A6: `so_anh/` + doi_chieu_demo.md; còn 2 chỗ khác demo thiếu lý do hợp lệ (lỗi 3).
- K1: bang_chung_do.txt ghi gốc 2/26 (KHONG_TRINH_DUYET) và 36/66 (Chromium), đỏ thật.
- K2: có 16 đột biến, nhưng thiếu đột biến cho dòng nối D5 ở TrangChu (lỗi 1).
- K3 chưa đủ:
  - Chưa có `HEAD ĐÃ KIỂM`.
  - trang_thai.md chưa ghi kết quả npm test, `--day-du`, cổng tinh/chay.
  - Cổng chay sẽ còn ✗ A11 cho thu_KHND3b, thu_KHNAP2, thu_KHND3a cho tới khi chat chép `## Bài thử cũ sửa` vào phiếu; đã ghi ở `## Câu hỏi`. Theo lời dặn, phần này không tính là lỗi code.
- K4: có 3 bước thử tay (trang_thai.md `## Thử tay (K4)`), nhưng chưa ai chạy trên điện thoại thật.

Các mục soát khác:
- Đường tiền: App không gửi số nào đi. Chỉ hiện "tiết kiệm" = gia − gia_hang (`monPos.js:50`), cả hai số đều của POS. Rủi ro duy nhất là lỗi 1.
- dist/: có trong `.gitignore` dòng 2, `git ls-files dist` rỗng, diff không có dist.
- §11: mọi chữ mới đều đi qua nd()/ndDau (guide.*, home.seg.*, home.rk, home.deal.*, mon.hop, video.xem, mon.thongTin 🔒). `.gc-x` chỉ có aria-label qua nd.
- K4 song song: grep `bacThang(|giaChoKhach(|uuDaiNhieuNhat(` ra 3 chỗ hiện giá hạng (MonO:47, TrangMon:36, TrangChu:117), cả 3 đều có D5. gio.js:147 là giá hình dung trong giỏ, POS tính lại. grep `noiDung/mon|noiDungMon|feat.mon` trong src/ chỉ còn chú thích ở `src/noiDung/nd.js:44` (ngoài Phạm vi, đã ghi). TU_KHOA_MON của Trắc nghiệm là nguồn thể chất thứ hai, đã ghi Phát hiện.

CHƯA SOÁT ĐƯỢC:
- `npm test`, `--day-du`, cổng `tu_chay/cong.js tinh/chay`: tôi đã chạy npm test nền nhưng chưa có kết quả lúc nộp báo cáo.
- `dot_bien_tay.js --trinh-duyet` (16/16 theo trang_thai.md): tôi không chạy lại, chỉ tự làm đột biến riêng cho lỗi 1.
- Điện thoại thật, trình duyệt Zalo, App iPhone (WKWebView cũ, aspect-ratio).
- Kho /api/nd thật (bản đang chạy có `home.feat.mon` không).
- YouTube thật (video chặn nhúng, video "Không công khai").
- So ảnh bằng mắt từng cặp.

BÀI HỌC:
- KHOÁ: mỗi chỗ vá luật tiền/giá phải có đột biến ở ĐÚNG dòng nối vào màn hình, không chỉ ở hàm thuần. Bài thử trình duyệt phải có ít nhất một ca với trạng thái kích hoạt luật (ở đây: Giờ vàng `dang_chay:true` + món có gia_hang).
- KHOÁ: mỗi khối demo có quy tắc `.cms-on …` thì App phải chép quy tắc đó (bộ kiểm K9 có thể đối chiếu danh sách bộ chọn `.cms-on` của demo với CSS App cho các lớp đã dùng).
- NGUYÊN TẮC: bài thử /admin chọn ô theo vai trò/tên trường (`aria-label=<trường>`), không theo chỉ số × số trường. Ô cùng loại thì dùng cùng một lớp CSS (`cs-ta` cho mọi textarea).
- NGUYÊN TẮC: "phiếu QĐ x" không phải lý do khác demo hợp lệ theo §5 (a)–(e), trừ khi phiếu ghi rõ là bỏ khối demo đó. Có cách hiểu khác thì ghi `## Câu hỏi`.
```

## Soát vòng 3 (agent độc lập, báo cáo nguyên văn)
```
KHÔNG ĐẠT

Lý do không đạt là một lỗ hổng trong bài thử (K3), không phải lỗi code chạy. Code tôi đọc đều đúng, và mọi lỗi chức năng của vòng 2 đã sửa thật.

**Kiểm lại 4 lỗi vòng 2**
1. **D5 ở dòng nối TrangChu: ĐÃ SỬA.**
   - `src/pages/TrangChu.jsx:117` truyền `tt.pha==='dang' ? maGv : new Set()`.
   - Ca `uu-dai-gio-vang` (`cong_cu/thu_KHND2.js:264-272`) đè `/gio-vang` với `dang_chay:true` cho CF. Máy giả có `bay_gio` 20:30 (`thu_KHMUA1b.js:217,278`), nên pha là 'dang' thật.
   - Tôi chạy lại `dot_bien_tay.js --trinh-duyet`: VS-TRANG-CHU-BO-QUA-GIO-VANG bị bắt (127 đạt · 1 hỏng). Ca này kiểm hành vi.
2. **✕ trong Chế độ sửa: ĐÃ SỬA.**
   - `src/giaoDien/video.css:10` chép đúng quy tắc của demo (`app_kh_demo.html:1595`).
   - Ca `thu_KHND2.js:276-277` gắn `cms-on` lên `.phone` (chính khung mà `CheDoSua.jsx:94` gắn lớp) rồi kiểm `isVisible`. Đây là hành vi; BV-CMS-HIEN-NUT-X bị bắt.
3. **Lý do khác demo: ĐÃ SỬA.**
   - QĐ 4 đã thành `## Câu hỏi 2` trong `trang_thai.md` và `doi_chieu_demo.md` (bảng Trang món).
   - QĐ 5 trích nguyên văn phiếu (`phieu.md:14` "Bấm → bảng danh sách video, bấm một video → phát").
4. **Ô nhiều dòng: SỬA MỘT PHẦN.**
   - Đã sửa: lớp `cs-ta` (`src/components/CheDoSuaBang.jsx:167`). `thu_KHADMIN1.js:601-602` chọn ô theo `aria-label` tên trường.
   - Chưa sửa: ca A3 vẫn chỉ là regex trên mã nguồn (xem LỖI).

LỖI TÌM ĐƯỢC:
- `cong_cu/thu_KHND2.js:152-154` — ca A3 "bảng sửa /admin vẽ textarea cho trường doan của danh sách" chỉ so regex `/truong\[t\] === 'doan'[\s\S]{0,80}<textarea className="cs-ta"/` trên mã nguồn, không mở /admin.
  - Tôi thử trong nháp `/tmp/claude-0/s/849622283437/scratchpad/dbA3.js`. Đổi `CheDoSuaBang.jsx:166` thành `m.truong[t] === 'doan' && kc.includes(t)` hoặc `&& false`: textarea không bao giờ được vẽ, chủ quán lại chỉ có ô một dòng cho `gioi_thieu`, mà regex vẫn khớp, ca vẫn xanh.
  - Không bài trình duyệt nào mở danh sách có trường 'doan'. `thu_KHADMIN1.js:591` chỉ lấy danh sách ĐẦU TIÊN của màn đang đứng (Trang chủ), không phải `mon.chiTiet`.
  - Vì vậy đột biến VS-O-NHIEU-DONG-SAI-LOP "bị bắt" chỉ nhờ dấu vết này. Vòng 2 (lỗi 4, ý thứ hai) đã nêu chỗ này mà chưa sửa.
  - Hậu quả: nếu sau này ô "giới thiệu" lùi về một dòng (A3 / phiếu QĐ 3), cả bộ thử vẫn xanh.
  - Cách sửa: thêm một ca trình duyệt mở `[data-bang-sua="mon.chiTiet"]` → Thêm dòng → kiểm `textarea[aria-label="gioi_thieu"]` có và gõ được xuống dòng. — Khuôn: K3 (dấu vết thay vì hành vi).

NGHI NGỜ:
- **Công tắc `hien.home.guide` không có ca hành vi.** Chỉ có kiểm danh mục `loai battat` (`thu_KHND2.js:91`); `SECS_APP` của `thu_KHND3a.js:42` không có `home.guide`. Bỏ `ndHien('hien.home.guide') &&` (`TrangChu.jsx:61`) thì không ca nào đỏ. Code hiện đúng.
- **Thẻ hướng dẫn trong Chế độ sửa.** `TheHuongDan.jsx:18` trả null khi `an`. Nếu người sửa từng bấm ✕ trên chính máy đó (lúc là khách), thì `.cms-on .guide-card{display:flex !important}` vô tác dụng. Thẻ không hiện để bấm ✎ (demo luôn hiện khi cms-on). Vẫn tới được qua "Chữ của màn này".
- **Tiêu đề bảng video không có ✎.** `BangNoi.jsx:31` vẽ `<h3>{tieuDe}</h3>` không có `data-nd` → tiêu đề `guide.tieuDe` không có ✎ tại chỗ. Mục vẫn tới được qua danh sách, và cách này giống các chỗ dùng BangNoi khác.
- **Nhãn hạng ở Ưu đãi.** "Ưu đãi nhiều nhất" lấy giá thấp nhất trên mọi hạng của `dsHang` thô (`monPos.js:290-293`), kể cả hạng `chi_cap` khách không mua được. Đã ghi Phát hiện; `bacThang` cũng làm vậy.
- **Phiếu QĐ 6 ghi "Khối có `hien.home.banChay`".** Máy dùng `hien.home.feat` (khoá SECS của demo, dòng 5493) và đã ghi Phát hiện. Hợp lý, nhưng lệch chữ của phiếu.
- **Hai số trong tài liệu không kiểm lại được.**
  - `doi_chieu_demo.md` ghi tỉ lệ lệch ảnh "17–19 % / 23–24 % / 25–26 %"; công cụ đo nằm ở nháp nên không chạy lại được (K1, vòng 1 đã nêu).
  - `trang_thai.md` dẫn "nd.js dòng 39–43"; thật ra là 38–44.
- **Thẻ lồng nút.** `.guide-card` `role=button` chứa `<button class="gc-x">` (nút lồng trong vùng bấm). Enter trên ✕ vẫn ẩn thẻ đúng, vô hại.

NGHIỆM THU: 8/10 mục có bằng chứng · mục thiếu: K3, K4 (đều chờ bước cuối / chủ quán thử tay); A3 chỉ có bằng chứng một phần
- A1: `thu_KHND2.js:55-72, 203-236`.
- A2: `:75-82, 243, 302-308`.
- A3: danh mục `:86-111`; Lưu → Cập nhật toàn bộ dựa vào thu_KHADMIN1. Ô nhiều dòng chỉ có dấu vết (LỖI ở trên).
- A4: `:114-134, 212-225, 279-287`.
- A5: `:157-158`.
- A6: `so_anh/` + `doi_chieu_demo.md`. Còn Câu hỏi 2 (lớp phủ video) chờ chủ quán.
- K1: `bang_chung_do.txt`, gốc 2/26 và 38/67 (đỏ).
- K2: tôi chạy lại 19/19 BẮT, đối chứng 128/0.
- K3: chờ bước cuối (npm test, `--day-du`, cổng tinh + chay, `HEAD ĐÃ KIỂM`). [A11] cho thu_KHND3b / thu_KHNAP2 / thu_KHND3a chờ chat chép `## Bài thử cũ sửa` vào phiếu (Câu hỏi 1) — không tính lỗi code.
- K4: 3 bước thử tay đã ghi ở `trang_thai.md`, chưa chạy trên điện thoại.

Tôi đã chạy:
- `thu_KHND2.js` có Chromium: 128 đạt · 0 hỏng.
- Với `KHONG_TRINH_DUYET=1`: thu_KHND2 26/0, thu_KHUI2 78/0, thu_KHADMIN1 86/0 — khớp các dòng SỐ CA.

Các mục soát khác:
- **K4 song song:**
  - Giá hạng hiện ở 3 chỗ: `MonO.jsx:47`, `TrangMon.jsx:37`, `TrangChu.jsx:117`; cả 3 có D5.
  - YouTube chỉ bóc ở `src/youTube.js`; `VideoYT` và `TheHuongDan` đều đi qua đó.
  - Không còn tệp nào đọc `mon.js` / `noiDungMon` / `home.feat.mon`, trừ chú thích `nd.js:44` (ngoài Phạm vi, đã ghi Phát hiện).
  - Mọi lời gọi `locTheoNhuCau` / `nhuCauCoMon` đã đổi sang chữ ký 2 tham số.
- **Cms-on của demo cho các lớp mới chép:** `.guide-card` / `.gc-x` đã chép. Quy tắc `.cms-pen` dòng 1594 không áp dụng vì App vẽ bút ở lớp phủ riêng.
- **K5:** chưa thấy luồng hợp lệ nào bị chặn mới. Dòng `youtube` trống vẫn hợp lệ và chỉ không vẽ video.
- **Đường tiền:** App chỉ hiển thị. "Tiết kiệm" = gia − gia_hang, hai số đều của POS, không gửi đi đâu.
- **dist/:** có trong `.gitignore` dòng 2, `git ls-files dist` rỗng.
- **Phạm vi:** mọi tệp đổi đều nằm trong Phạm vi của phiếu.
- **§11:** chữ mới đều qua `nd()` / `ndDau` (guide.*, home.seg.*, home.rk, home.deal.*, mon.hop, video.xem, 🔒 mon.thongTin, home.deal.so). Các ký hiệu ▶ ✕ không phải chữ.

CHƯA SOÁT ĐƯỢC:
- npm test, `--day-du`, cổng `cong.js` tinh / chay (theo lời dặn: phiên chính đang chạy).
- Điện thoại thật, trình duyệt Zalo, WKWebView cũ (`aspect-ratio`).
- Kho `/api/nd` thật: bản đang chạy có `home.feat.mon` hay không.
- YouTube thật: video chặn nhúng, video Không công khai.
- So ảnh bằng mắt từng cặp.

BÀI HỌC:
- KHOÁ: mỗi đột biến trong `dot_bien_tay.js` phải bị bắt bởi ít nhất một ca HÀNH VI. Ca chỉ khớp regex trên mã nguồn không được tính là "bắt". Có thể ghi rõ nhóm "dấu vết" riêng để soát thấy ngay.
- NGUYÊN TẮC: thêm loại ô mới vào khuôn sinh bảng /admin (vd textarea cho trường 'doan' trong danh sách) thì bài trình duyệt /admin phải mở đúng mục có loại ô đó, không lấy "danh sách đầu tiên của màn".
- KHOÁ: mỗi công tắc `hien.<khối>` mới phải vào danh sách khối mà bài thử ẩn / hiện duyệt qua (`SECS_APP` hoặc tương đương).
```

## Kết quả kiểm cuối (ở 80de5cb, cây sạch)
- `node kiem_tra_truoc_khi_giao.js --day-du` (kiểm tĩnh + mọi `cong_cu/thu_*.js` + dựng app): **86 đạt · 0 hỏng** (Chromium có ở máy).
  (`npm test` là phần con của lệnh này; lần `npm test` riêng trước vòng soát 2 ra 81 · 2 hỏng — thu_KHADMIN1 F2/D3 + E2, thu_KHND3a E1 — đã sửa, xem Tiến độ.)
- `node tu_chay/cong.js tinh . 5745434^ HEAD viec/KH-ND-2`: chỉ `✗ [A19]` (thiếu dòng HEAD ĐÃ KIỂM — ghi ở cuối tệp này).
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 5745434^ HEAD viec/KH-ND-2` (như GitHub, không trình duyệt):
  ```
  ✗ [A11] bài thử `cong_cu/thu_KHNAP2.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
  ✗ [A11] bài thử `cong_cu/thu_KHND3a.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
  ✗ [A11] bài thử `cong_cu/thu_KHND3b.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
  ✗ CỔNG ĐỎ (CHẠY) — 3 lý do
  ```
  → chờ chat chép `## Bài thử cũ sửa` vào phiếu (## Câu hỏi 1). Ba bài chỉ thêm `nhu_cau[]` POS vào món mẫu.
- `node tu_chay/cong.js chay …` KHÔNG đặt `KHONG_TRINH_DUYET` (máy có Chromium): thêm `✗ [A16]` thu_KHND2 26 ≠ 128, thu_KHADMIN1 86 ≠ 175 (đúng như CLAUDE.md §9:
  SỐ CA ghi số GitHub đếm, không số của máy) và `✗ [A13] npm test / --day-du đỏ` không kèm lý do — cùng lúc đó `--day-du` chạy riêng XANH 86 · 0; nghi do cổng
  chạy bài trình duyệt song song / quá giờ trên máy này. CHƯA tìm ra chắc chắn — ghi ở CHƯA KIỂM.

## Báo cáo 7 mục
**VIỆC** — KH-ND-2: thông tin món đầy đủ đọc từ POS (`nhu_cau[]`, `the_chat[]`, `mo_ta`, `cong_dung`, `thanh_phan`, `anh`) + giới thiệu / video YouTube từng món nhập ở
/admin (`mon.chiTiet`) + Video hướng dẫn dùng App (gộp KH-VIDEO-1, `guide.*`) + "Bán chạy nhất | Ưu đãi nhiều nhất" (`home.banChay`, giá hạng POS, luật D5).

**ĐÃ SỬA** (21 tệp src/ + cong_cu/, +638 −91):
- Mới: `src/monPos.js` (đọc thông tin món POS, đổi mã nhu cầu / thể chất — một chỗ, Bán chạy, Ưu đãi + D5), `src/youTube.js` (mã 11 ký tự, ảnh bìa, link nhúng
  nocookie), `src/components/VideoYT.jsx` (ảnh bìa → bấm mới nạp iframe), `src/components/TheHuongDan.jsx`, `src/giaoDien/video.css` (chép demo).
- Xoá `src/noiDung/mon.js` (bảng tạm). `nhuCau.js` có mã POS; `menuLoc.js`, `MonO.jsx`, `Menu.jsx`, `TrangMon.jsx`, `TrangChu.jsx` đọc từ POS.
- Danh mục: `nd/menu.js` (`mon.chiTiet`, `mon.hop`, 🔒 `mon.thongTin`, `video.xem`), `nd/trangChu.js` (`guide.*`, `home.banChay`, `home.seg.*`, `home.rk`, `home.deal.*`,
  🔒 `home.deal.so`, `hien.home.guide`); `CheDoSuaBang.jsx` ô nhiều dòng cho trường "doan" của danh sách.
- Bài thử: `cong_cu/thu_KHND2.js` mới; sửa `thu_KHUI2`, `thu_KHADMIN1`, `thu_KHND3b`, `thu_KHNAP2`, `thu_KHND3a` (## Bài thử cũ sửa).

**BÀI THỬ** — nghiệm thu đếm đủ:
- A1 Trang món hiện thông tin POS, mon.js không còn đọc — `thu_KHND2` ca hàm thuần (chuMon / nhuCauMon / theChatMon, "mon.js còn dùng") + ca Chromium
  trang-mon-360/390/430, mon-thieu (trống → ẩn). XANH.
- A2 Menu / Trang chủ lọc theo `nhu_cau[]` — ca locTheoNhuCau / nhuCauCoMon + Chromium loc-nhu-cau, trang-chu-* (ô nhu cầu). XANH.
- A3 /admin sửa được `mon.chiTiet`, `guide.ds`, `home.banChay` — ca danh mục (hopLe, ndDs, kiemDanhMuc, manNhom), `thu_KHADMIN1` (D3 dòng trùng, Lưu → Cập nhật,
  ca trình duyệt ô giới thiệu nhiều dòng ở /admin thật), `thu_KHADMIN2` (tới được). XANH.
- A4 video: link → mã, nocookie + playsinline, 0 lời gọi youtube.com / nocookie trước khi bấm, iframe sau khi bấm — ca hàm thuần + Chromium (S.yt). XANH.
- A5 `canTuPos.js` menu_sp co:true đủ 6 trường — ca A5. XANH (đã có từ hợp đồng; ca khoá lại).
- A6 so ảnh demo ↔ App 360 / 390 / 430 — `so_anh/` + `doi_chieu_demo.md` (còn ## Câu hỏi 2: lớp phủ video).
- K1 đỏ trên gốc: `bang_chung_do.txt` — KHONG_TRINH_DUYET 2 · 26, Chromium 38 · 67 (log `do_goc_trinh_duyet.txt`); sau vá 26 · 0 / 128 · 0.
- K2 đột biến: `dot_bien_tay.js --trinh-duyet` 20/20 BẮT, đối chứng XANH.
- K3 `--day-du` 86 · 0; cổng tinh chỉ A19; cổng chay (như GitHub) chỉ A11 (chờ phiếu).
- K4 thử tay: 3 bước ở `## Thử tay (K4)` — CHƯA chạy trên điện thoại (chủ quán).

**ĐÃ RÀ K4 (đường song song)** — giá hạng hiện ở 3 chỗ (MonO, TrangMon, TrangChu Ưu đãi) đều theo D5; YouTube chỉ bóc ở `youTube.js`; không còn tệp đọc `mon.js` /
`home.feat.mon` (trừ chú thích `nd.js:44`, ngoài Phạm vi → Phát hiện); mọi lời gọi `locTheoNhuCau` / `nhuCauCoMon` đổi chữ ký; Trắc nghiệm ghép món theo TÊN
(`TU_KHOA_MON`) là nguồn thể chất thứ hai → Phát hiện.

**CHƯA KIỂM**
- Điện thoại thật, trình duyệt Zalo, App iPhone (WKWebView cũ — `aspect-ratio`); YouTube thật (video chặn nhúng / Không công khai); kho `/api/nd` thật (bản đang chạy
  có `home.feat.mon` không); so ảnh bằng mắt từng cặp (chat so lần cuối).
- Cổng `chay` CÓ trình duyệt trên máy này báo `✗ [A13]` không lý do, trong khi `--day-du` riêng XANH — chưa tìm ra nguyên nhân.
- Vòng sửa 3 chưa được agent độc lập soát lại (hết 3 vòng) — ## Câu hỏi 3.
- Công tắc `hien.home.guide` chưa có ca hành vi.

**GIT** — nhánh `viec/KH-ND-2`, 52 commit sau `PHIEU: KH-ND-2` (5745434), đã push. Không merge, không PR. Commit `56e8572` mang luôn việc xoá `mon.js` (ghi ở Tiến độ).

**BÀI HỌC** — xem `## Bài học`.

## Bài học
Sự cố của việc: soát 3 vòng KHÔNG ĐẠT (vòng 1: D5 Giờ vàng ở Ưu đãi, ô một dòng, regex YouTube hẹp; vòng 2: chỗ nối D5 ở màn không bài nào canh, ✕ bấm được khi sửa,
lý do khác demo; vòng 3: ca ô nhiều dòng chỉ là regex nguồn) · `npm test` đỏ 2 ca bài cũ do chính việc này (danh sách nhiều trường, đổi tên mục, món mẫu thiếu `nhu_cau`)
· người gác chặn: `sed -i`, `git -C`, `git worktree`, `$` trong lệnh, `until`, script chưa commit có TOKEN, lệnh script không đứng một mình — đều làm theo hướng dẫn.
- **KHOÁ** (đề xuất, ngoài Phạm vi: `tu_chay/` hoặc bài chung) — mỗi chỗ vá luật giá / tiền phải có đột biến ở ĐÚNG dòng nối vào màn (không chỉ hàm thuần) và
  bài trình duyệt có ca bật luật (Giờ vàng `dang_chay:true`). Đã làm trong việc này: ca `uu-dai-gio-vang` + VS-TRANG-CHU-BO-QUA-GIO-VANG. Đề xuất chung: máy giả
  `dungMay` (thu_KHMUA1b.js) nhận `S0.gioVang` để mọi bài bật được Giờ vàng.
- **KHOÁ** (đề xuất, bộ kiểm K9 ở `kiem_tra_truoc_khi_giao.js` — ngoài Phạm vi): lớp CSS chép từ demo mà demo có luật `.cms-on <lớp>` thì App phải chép luật đó
  (ca đỏ: bỏ `.cms-on .gc-x` khỏi video.css).
- **KHOÁ** (đề xuất): đột biến chỉ được tính "bắt" bởi ca HÀNH VI; ca so regex mã nguồn đánh dấu "dấu vết" riêng trong `dot_bien_tay.js`. Đã làm:
  VS-O-NHIEU-DONG-KHONG-VE chạy với ca /admin thật.
- **NGUYÊN TẮC** (đề xuất KHUON_LOI.md K4 mới — ngoài Phạm vi): "Bài thử /admin chọn ô theo tên trường (aria-label), không theo chỉ số; thêm loại ô mới thì bài
  phải mở đúng mục có loại ô đó." Đã gây: KH-ND-2 thu_KHADMIN1 F2/D3 đỏ khi guide.ds có 3 trường. Dấu hiệu: `.nth(1)` trên ô của danh sách. Chặn: chọn theo aria-label.
- **NGUYÊN TẮC** (đề xuất): "Phiếu QĐ x" chỉ là lý do khác demo khi phiếu ghi rõ khối demo bị bỏ / đổi; không thì ## Câu hỏi (KH-ND-2 lớp phủ video).
- **NGUYÊN TẮC**: bỏ một bảng dữ liệu tạm (mon.js) → grep mọi bài thử có món mẫu dựa vào bảng đó TRƯỚC khi chạy `npm test` (3 bài cũ phải thêm `nhu_cau`). Gộp
  vào K1 hiện có ("code là sự thật") — không mở mục mới.
- **BỎ**: commit monPos mang theo xoá mon.js (đã `git rm` sớm) — một lần, đã ghi.
- **KHOÁ** (đề xuất): công tắc `hien.<khối>` mới phải vào danh sách khối bài ẩn / hiện duyệt (`SECS_APP` của thu_KHND3a).

HEAD ĐÃ KIỂM: 80de5cb
