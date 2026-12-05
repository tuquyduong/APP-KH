# KH-ND-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- HEAD 5745434 · FETCH_HEAD 5745434 (bằng nhau, không kéo)
```
5745434 PHIEU: KH-ND-2
dd62785 TIEN-DO: mo KH-ND-2 (Opus, gop KH-VIDEO-1); so v91
9c8391f TIEN-DO: KH-CHU-MA-1 xong (chat gop 05.12); chu quan lui khai truong, xong het truoc 09.12, chat duyet thay
```

## Tiến độ
- Bước 3 kế hoạch (ke_hoach.md) + soát agent phụ chỉ đọc — xong. Bước 4 bài thử `cong_cu/thu_KHND2.js` đỏ trên gốc (bang_chung_do.txt) — xong.
- Bước 5 sửa code — xong; bài mới 118/118 (Chromium) · 23/23 (KHONG_TRINH_DUYET=1).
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
Kết quả `node viec/KH-ND-2/dot_bien_tay.js --trinh-duyet`: ĐỐI CHỨNG XANH (118 đạt · 0 hỏng); 12/12 BẮT ĐƯỢC — "TẤT CẢ ĐỘT BIẾN BỊ BẮT".

## Bài thử cũ sửa
(phiếu K3: chat duyệt khi soát — cổng A11 đọc mục này trong PHIẾU, nên xin chat chép vào phiếu, xem ## Câu hỏi)
- cong_cu/thu_KHND3b.js — món mẫu juice_1 thêm `nhu_cau: ['dep_da', 'bo_khi']` (nhu cầu nay từ POS, bỏ bảng tạm noiDung/mon.js — KH-ND-2 QĐ 2); không đổi ca, số ca giữ 21
- cong_cu/thu_KHNAP2.js — món mẫu juice_1 thêm `nhu_cau: ['dep_da', 'bo_khi']` (như trên); không đổi ca, số ca giữ 21
- (đỏ trên gốc, không cần miễn) cong_cu/thu_KHUI2.js D2 đọc nhu_cau[] POS; cong_cu/thu_KHADMIN1.js F2 / D4 dùng home.banChay thay home.feat.mon

## Câu hỏi
1. (không chặn việc — phiếu cho chat duyệt khi soát) Xin chat chép vào `viec/KH-ND-2/phieu.md` mục:
   ```
   ## Bài thử cũ sửa
   - cong_cu/thu_KHND3b.js — món mẫu thêm nhu_cau[] POS (bỏ noiDung/mon.js, KH-ND-2 QĐ 2); không đổi ca
   - cong_cu/thu_KHNAP2.js — món mẫu thêm nhu_cau[] POS (bỏ noiDung/mon.js, KH-ND-2 QĐ 2); không đổi ca
   ```
   Thiếu thì cổng `chay` báo ✗ [A11] hai bài này xanh trên gốc.

## Phát hiện
- **Dữ liệu POS cần nhập trước khi gộp:** bỏ bảng tạm `mon.js` → khối "Chăm sóc theo nhu cầu" và nhãn nhu cầu chỉ hiện khi POS đã nhập `nhu_cau` cho món
  (POS › Cài đặt › Sản phẩm). Bảng tạm cũ (chủ quán duyệt 30.10) để chép lại: juice_1 Đẹp da + Bổ khí · juice_2 Bổ khí · juice_5, juice_6 Giải nhiệt ·
  juice_7 Ấm bụng · juice_8 Ngủ ngon · tea_1 Đẹp da · tea_2 Giải nhiệt + Đẹp da · tea_3 Ngủ ngon · caphe_1 Tỉnh táo.
- `mon.chiTiet` KHÔNG có `khoaCauTruc` (phiếu QĐ 3 ghi "khoaCauTruc cho máy"): `hopLe` (src/noiDung/nd.js dòng 39–43) bắt mọi dòng khớp khoá cấu trúc của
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
