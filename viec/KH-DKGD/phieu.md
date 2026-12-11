# KH-DKGD — Trang Điều kiện giao dịch chung (chữ cố định) + công tắc bật cùng Chính sách bản 3
<!-- Chat App KH giao máy làm việc 11.12 (sau thư POS 13:05: chủ quán duyệt bản CHỐT v4 lúc 12:55; App chép NGUYÊN VĂN). Việc thường [Th].
     Chính sách bản 3 (đoạn 2.6 máy dùng chung) chat chính đã chép lên main b5f3f22 — ở đây chỉ kiểm. -->
## Mục tiêu
1. Trang `/dieu-kien-giao-dich`: chữ CỐ ĐỊNH trong mã App (`src/noiDung/coDinh/dieu_kien_v1.md` = `DIEU_KIEN_GIAO_DICH_CHUNG_v4_CHOT.md`, trùng từng byte), trình bày ĐÚNG khuôn
   trang Chính sách riêng tư (dùng lại `VanBan` của `ChinhSach.jsx`: mỗi Điều một thẻ, số Điều trong ô tròn). Ai cũng đọc được; mở thẳng / tải lại / Back đều đúng; không chân trang; chạy trong App iPhone.
2. 5 dòng nhóm "Chính sách" (chân trang Trang chủ + trang Về Tứ Quý Đường) trỏ vào trang: Điều kiện GD chung → đầu trang; Giao hàng → Điều 10; Đổi trả, huỷ đơn & hoàn tiền → Điều 9;
   Thanh toán → Điều 5; Giải quyết khiếu nại → Điều 12 (`?dieu=<số>` cuộn tới thẻ). Sau công tắc `BAT_DIEU_KIEN` (src/chinhSach.js, cạnh `PHIEN_BAN_CHINH_SACH`) mặc định **TẮT**:
   chủ quán chốt bật cùng Chính sách bản 3 ở lần gộp cuối (QĐ 10.12 19:25). Tắt: trang vẫn mở bằng đường dẫn, 5 dòng ẩn như trước.
## Phạm vi
src/noiDung/coDinh/dieu_kien_v1.md (mới), src/chinhSach.js (BAT_DIEU_KIEN, PHIEN_BAN_DIEU_KIEN, BANG_DIEU_KIEN, dieuKienHienTai, DIEU_CUA_DONG, dongChinhSach),
src/pages/DieuKien.jsx (mới), src/pages/ChinhSach.jsx (`VanBan({ md, neo })`), src/components/PhapLy.jsx (dsChinhSach ← dongChinhSach; bỏ `DIEU_KIEN = null`),
src/App.jsx (vẽ trang; `mo(trang, tham)` cho chân trang + trang Về), src/duongDan.js (tuyến `dieukien`), src/noiDung/nd/chinhSach.js (`dkgd.tieuDe`), src/noiDung/nd/khungChung.js
(`tieuDe.dieukien`), src/noiDung/manNhom.js, src/giaoDien/chinh_sach.css (`scroll-margin-top`). Bài mới cong_cu/thu_KHDKGD.js; sửa theo: cong_cu/thu_KHSUATONG3.js (danh sách "Đi tới màn" +1).
Vòng soát 1 thêm: src/pages/DangNhap.jsx, src/components/ManDongY.jsx, src/components/LienKetVanBan.jsx (mới), src/noiDung/nd/chinhSach.js (dy.dk2.* / dy2.*).
KHÔNG làm: `PHIEN_BAN_CHINH_SACH` giữ 1; câu lưu ý "không phải là thuốc" ở trang món / trắc nghiệm (chờ chủ quán chọn — thư POS 13:05).
## Nghiệm thu
- A1 Tệp Điều kiện trùng từng byte bản CHỐT v4 (sha256 ghim trong bài); trang hiện đủ 13 Điều 1 → 13, câu "không phải là thuốc và không có tác dụng thay thế thuốc chữa bệnh" (đậm), ngày hiệu lực; không mất chữ nào.
- A2 Cùng khuôn Chính sách (thẻ Điều + số tròn), cỡ 360 / 390 / 430 / 820 / 1440 không tràn ngang, không chân trang; App iPhone (khung giả) chạy được.
- A3 `/dieu-kien-giao-dich` mở thẳng, tải lại, Back / Tiến, nút lùi khi mở thẳng → Trang chủ; `?dieu=10` cuộn tới Điều 10; `?dieu` lạ / số không có → đầu trang.
- A4 Công tắc TẮT (mặc định): chân trang + trang Về chỉ có Chính sách riêng tư. BẬT (bản dựng thử): đủ 6 dòng đúng thứ tự, chạm từng dòng mở đúng trang / đúng Điều.
- A5 Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin: `dkgd.tieuDe` (nhóm "Điều kiện giao dịch chung"), `tieuDe.dieukien` (Khung chung). Mục mới tới được ở /admin:
  Đi tới màn → "Điều kiện giao dịch chung" → Chữ của màn này / Tìm chữ (manNhom `dieukien`; thu_KHADMIN2 xanh). Nội dung văn bản là ngoại lệ §11 (chữ cố định, chủ quán 02.12).
- A6 Chính sách bản 3 (`chinh_sach_v2.md`) có đoạn 2.6 máy dùng chung (POS SACH). `PHIEN_BAN_CHINH_SACH` = 1, `BAT_DIEU_KIEN` = false (bật ⇔ bản ≥ 2, bài kiểm).
- A7 Khách đã đăng nhập mà chưa đồng ý đọc được /dieu-kien-giao-dich (màn che không phủ). Trong App, từ ?dieu=10 về trang không ?dieu → đầu trang; ?dieu chỉ nhận 1…13.
- A8 Cách A: bật → ô đồng ý một câu hai liên kết chảy liền (không gãy giữa dòng ở 360/390/430), màn khách cũ tiêu đề ngắn + hai liên kết; tắt → y như cũ. Mọi chữ mới có khoá /admin.
## Quyết định trong việc (vòng soát 1, 11.12 chiều)
- Q1 → **chủ quán 11.12 15:53 chọn A**: MỘT ô đồng ý ghi cả hai văn bản, dùng chung số phiên bản đồng ý (`PHIEN_BAN_CHINH_SACH` / `dong_y_phien_ban`), POS không đổi.
  Chủ quán dặn: "sắp xếp lại chữ nhìn cho chuyên nghiệp, bây giờ đang bị xuống dòng ở giữa dòng" (liên kết là nút `<button>` = khối nguyên nên cả cụm nhảy xuống dòng riêng).
  Làm theo công tắc `BAT_DIEU_KIEN` (tắt → y như hiện nay; bật → chữ mới):
  - Ô đồng ý (DangNhap.jsx): `dy.dk2.cau` "Tôi đã đọc và đồng ý với {dk} và {cs} của Tứ Quý Đường." — hai liên kết `<a>` (`LienKetVanBan.jsx`, lớp `.dy-lk-dong` display:inline)
    chảy liền trong câu, căn trái sát ô tích; chạm → bảng nổi đọc tại chỗ (`BangDieuKien` / `BangChinhSach`), ô không bị đánh. Dòng nhắc `dy.dk2.can`.
  - Màn khách cũ (ManDongY.jsx): tiêu đề `dy2.tieuDe` "Cập nhật điều khoản" (một dòng ở 360), lời `dy2.p` (đã ban hành Điều kiện + cập nhật Chính sách), hai liên kết
    `dy2.docDk` / `dy2.docCs` mỗi văn bản một dòng; nút "Đồng ý và tiếp tục" / "Để sau" giữ nguyên, vẫn POST `PHIEN_BAN_CHINH_SACH`.
  - Khoá mới (nhóm "Đồng ý chính sách", tới được ở /admin › Đi tới màn Đăng nhập → Chữ của màn này / Tìm chữ): dy.dk2.cau · dy.dk2.dk · dy.dk2.cs · dy.dk2.can · dy2.tieuDe · dy2.p · dy2.docDk · dy2.docCs.
  - Ảnh thật (công tắc tạm bật trong bản dựng thử, KHÔNG commit trạng thái bật): `so_anh/dang-ky-bat_{360,390,430}.png`, `dang-ky-bat-man_390.png`, `dong-y-bat_{360,390,430}.png`; bản tắt `dong-y-tat_390.png`.
- Q2 → **chat chính 11.12: CÓ miễn** — màn che đồng ý không phủ `/dieu-kien-giao-dich` (App.jsx, như `/chinh-sach-rieng-tu`); ca B6.
- Gộp cuối CHỈ đổi 2 hằng trong src/chinhSach.js (`BAT_DIEU_KIEN = true`, `PHIEN_BAN_CHINH_SACH = 2`): mọi bài đọc giá trị thật (thu_KHDKGD A5/A6/B0/B3/B4/B7; thu_KHIOSWEB2 dùng `PB`
  đọc từ mã, bản dựng của nó ép công tắc TẮT để giữ kiểm chữ bản tắt — bản bật do thu_KHDKGD B7 kiểm). Đã thử thật cả hai trạng thái (xem trang_thai.md).
## Bài thử cũ sửa
- cong_cu/thu_KHIOSWEB5.js — MAN thêm tuyến dieukien (A1 phủ mọi trang chỉ chạy khi có Chromium; phần không trình duyệt giống bản gốc)
- cong_cu/thu_KHUI3b.js — G1 so dong_y_chinh_sach với PHIEN_BAN_CHINH_SACH đọc từ src/chinhSach.js thay vì ghim 1 (soát vòng 2; bản gốc vẫn xanh trên code PR vì bản hiện tại = 1)
## Bài thử cũ đổi theo luật mới (ĐỎ trên gốc — không xin miễn)
- thu_KHSUATONG3.js: K5 danh sách "Đi tới màn" thêm /dieu-kien-giao-dich (37 đường dẫn).
- thu_KHIOSWEB2.js: đọc `PHIEN_BAN_CHINH_SACH` thật (A2, C2, C3, C5, CS-DY); A4 nguồn App.jsx chừa cả `dieukien`; C4 nguồn ManDongY `datDoc('')`; bản dựng ép `BAT_DIEU_KIEN = false`.
## Soát vòng 2 (11.12) — sửa
- viec/KH-THU-TONG-1/pos_gia.js: khách mẫu mặc định `dong_y_phien_ban` = PHIEN_BAN_CHINH_SACH đọc từ src/chinhSach.js (trước: 1 → bật bản 2 thì màn che phủ mọi bài đăng nhập).
- Khi bật: lời dự phòng `CHUA_DONG_Y` dùng khoá mới `loi.CHUA_DONG_Y_DK` "Bạn cần đồng ý Điều kiện giao dịch chung và Chính sách riêng tư để tiếp tục." (src/dinhDang.js
  `LOI_KHI_BAT_DK`; tắt → `loi.CHUA_DONG_Y` như cũ; lời quầy / lời POS vẫn thắng như trước).
- Đã xong: Q1 (chọn A, làm sau công tắc), Q2 (có miễn), Q3 (chat chính 11.12: GIỮ nguyên văn "không ghi nợ" — văn bản chủ quán đã duyệt, không sửa),
  Q4 (chat chính 11.12: CÓ — khi bật, khối cuối trang Chính sách dùng khoá mới `csrt.dy2.chu` "Bạn chưa đồng ý {dk} và Chính sách riêng tư hiện hành. …" ({dk} = liên kết
  `csrt.dy2.dk` mở bảng nổi Điều kiện) + nút `csrt.dy2.nut` "Tôi đồng ý Điều kiện và Chính sách"; tắt → csrt.dy.* như cũ; trang Điều kiện KHÔNG có khối đồng ý — ca B8).
  Nội dung cũ giữ dưới đây để tra.
- Q3 (chỉ nêu, máy KHÔNG sửa): dieu_kien_v1.md dòng 33 (Điều 5.1) có chữ "không ghi nợ" — CLAUDE.md §5 cấm App hiện chữ "nợ". Đây là chữ chủ quán đã duyệt (bản CHỐT 12:55, nguyên văn),
  ý câu là quán KHÔNG có công nợ; máy giữ nguyên văn. Chủ quán xác nhận giữ, hoặc POS soạn bản v2 bỏ chữ đó.
- Q4 (chỉ nêu): khi bật, khối "Bạn chưa đồng ý bản Chính sách này…" cuối trang Chính sách (csrt.dy.*) ghi đồng ý CHUNG số phiên bản → đồng ý ở đó là đồng ý cả Điều kiện, mà chữ chỉ nói Chính sách.
  Chữ sửa được ở /admin; trang Điều kiện không có khối đồng ý. Chủ quán có muốn đổi chữ khối đó (vd "…bản Điều kiện giao dịch chung và Chính sách này…") không?
- Q1 (chủ quán / POS, trước khi bật): Điều 2.2 ghi "khi đăng ký … tự đánh dấu vào ô đồng ý Điều kiện này và Chính sách riêng tư"; 2.3 ghi tài khoản chưa đồng ý bản Điều kiện đang áp dụng
  thì chưa đặt đơn… Hiện ô đồng ý lúc đăng ký (`dy.dk.*`) và màn hỏi khách cũ chỉ nói Chính sách riêng tư, POS chỉ ghi `dong_y_phien_ban` của Chính sách. Bật Điều kiện mà không sửa ô / màn
  đồng ý thì App lệch với 2.2–2.3. Cần chốt: (a) đổi chữ ô đồng ý thành "…đồng ý Điều kiện giao dịch chung và Chính sách riêng tư" (hai liên kết) — chỉ sửa chữ ở /admin + thêm liên kết,
  dùng chung số phiên bản đồng ý; hay (b) POS ghi riêng phiên bản Điều kiện khách đã đồng ý (đổi hợp đồng /api/kh).
- Q2 (chat App KH): màn che "Đồng ý chính sách" (ManDongY) hiện trên mọi trang trừ /chinh-sach-rieng-tu — khách cũ chưa đồng ý mở /dieu-kien-giao-dich cũng bị che. Có miễn trang này như trang Chính sách không?
