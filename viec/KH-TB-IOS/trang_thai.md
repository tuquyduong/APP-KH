# KH-TB-IOS — trạng thái

## Giai đoạn A–D: xong (10.12 18:00)
- Cầu nối v2 + hợp đồng v2, thông báo APNs, chạm tin, Ví Apple, Lưu tệp, hộp xin quyền đúng lúc, Mở Cài đặt, mời đánh giá App (công tắc tắt sẵn).
- Bộ kiểm (KHONG_TRINH_DUYET=1): 128 đạt · 0 hỏng.
- Có trình duyệt: thu_KHTBWEB 135/0 · thu_KHIOSWEB1 165/0 · thu_KHIOSWEB3 47/0 · thu_KHADMIN2 75/0 · thu_KHUI4 142/0. thu_KHTBIOS 47/0 sau vòng sửa 2 (không có phần trình duyệt).
- Ảnh khung v2 giả: so_anh/ (xem doi_chieu_demo.md).

SỐ CA thu_KHTBIOS: 49
SỐ CA thu_KHIOSWEB1: 47
SỐ CA thu_KHIOSWEB3: 30
SỐ CA thu_KHTBWEB: 54

## Soát độc lập vòng 1 (10.12 18:40) — KHÔNG ĐẠT → đã sửa
Báo cáo (tóm tắt nguyên ý):
1. thongBaoDay.js: nhánh iPhone không hỏi POS công tắc "Gửi thông báo cho khách" → quán tắt vẫn hiện công tắc, khách bấm thì iPhone hỏi quyền (một lần duy nhất) rồi 404. **Sửa:** khung v2 vẫn GET /thiet-bi/khoa-web (200 = bật, 404/400 = ẩn), hỏi POS TRƯỚC khi đụng quyền. Ca D1, D1b.
2. Quyền iOS nhớ ở biến tệp, đọc một lần → bấm "Mở Cài đặt" bật xong quay lại vẫn kẹt. **Sửa:** `docQuyenIos()` + ThongBaoDon đọc lại khi quay lại App (`khiQuayLaiApp`). Ca D9, F7.
3. Khách A hết phiên, khách B đăng nhập cùng iPhone → máy vẫn của A ở POS (tin đơn của A tới máy B). Web chuyển máy bằng POST cho_phep false; ở iPhone làm vậy là gửi mã máy của B khi B chưa bật (trái câu chính sách). **→ Câu hỏi 1** (dưới).
4. Sổ quyết định 08.12: mời đánh giá "sau đơn THỨ 2 hoàn thành" — phiếu bỏ mất. **Sửa:** đếm đơn xong trong `kh_danh_gia_app` ({ don, luc }); mời từ đơn thứ 2. Ca E1, E3.
5. Ghi mốc 120 ngày TRƯỚC khi kiểm khung → khung cũ mất lượt. **Sửa:** khungV2 trước, rồi ghi, rồi gọi. Ca E6, E7.
6. Huy hiệu `m-medal-gold` không có trong sprite → trống. **Sửa:** `m-chat`. Ca F9.
Nghi ngờ đã xử lý: hộp xin quyền chỉ khi lần lưu THÊM nhắc (F3) · thẻ mời hiện cả khi quyền iPhone đã có từ nhắc việc mà chưa từng bật tin đơn (D8) · Ví 404 / 503 → ẩn nút (F1b) · hợp đồng mục 1 ghi số 2 (+ ngoại lệ chưa lên Store) · tatNhan / guiLaiKhiMo không hỏi quyền khi quyền bị thu lại (D10).
Chưa xử lý (ghi lại): tiêu đề BangNoi không có data-nd (chung mọi bảng nổi — mục vẫn tới được qua Chữ của màn / Tìm chữ); ca hành vi "đơn CHUYỂN sang xong" vẫn kiểm bằng nguồn (F5).
Sau sửa: bộ kiểm 128/0 · thu_KHTBIOS 46/0 · thu_KHTBWEB 135/0 · thu_KHIOSWEB1 165/0 · thu_KHUI4 142/0 · ảnh lại so_anh/ (quán bật → dòng hiện; quán tắt → không có dòng).

## Soát độc lập vòng 2 (10.12 19:00) — KHÔNG ĐẠT (1 lỗi) → đã sửa
1. ThongBaoDon.jsx: quyền chỉ đọc lại khi quay lại App LÚC màn đang mở; mở lại màn sau khi đổi quyền (vd bấm Mở Cài đặt ở hộp Kế hoạch) vẫn thấy quyền cũ. **Sửa:** lúc mở màn, App iPhone đọc lại quyền (docQuyenIos) rồi mới vẽ. Ca D9b, F7.
Nghi ngờ đã xử lý: thứ tự `const truoc = lay(); bang = moi;` có ca (F3) · luật thẻ mời iPhone không lan sang web (D8) · huy hiệu dòng Đánh giá đổi `m-ticket` (khác dòng Hỗ trợ ngay trên).
Ghi lại cho chủ quán:
- "Đơn thứ 2" App hiểu là lần thứ 2 App thấy một đơn chuyển sang hoàn thành trên máy này (đếm lại sau Đăng xuất) — mời thưa hơn sổ, không dày hơn.
- Trong App iPhone, quán bật "Gửi thông báo cho khách" là App cho bật; nếu POS chưa cài khoá APNs thì khách bật được mà không nhận tin (hợp đồng không có trường "đã cài APNs"). Chat POS báo khoá APNs đã cài ở Render (bàn giao iPhone 10.12).
- Còn kiểm bằng nguồn (chưa có ca hành vi): đơn CHUYỂN sang xong (F5), chặn Chế độ sửa ở batNhanIos.

## Soát độc lập vòng 3 (10.12 19:15) — ĐẠT
Không lỗi mới; nghiệm thu 10/10 (D có ghi chú: tiêu đề BangNoi chưa data-nd, chung mọi bảng nổi). Đột biến N6 / N8 / P1 / P2 đều làm bài đỏ (D8 / F3 / F7 / F9).
Còn kiểm bằng nguồn: đọc lại quyền khi mở màn (F7), đơn chuyển sang xong (F5), chặn Chế độ sửa ở batNhanIos. Chưa soát được: khung thật bản 9, CORS POS cho /thiet-bi/khoa-web từ capacitor://localhost.

## Gộp — 10.12 19:20
- Chat iPhone báo (TRA_LOI_IOS_GUI_APPKH_10122026 + 10122026b): khung v2 = TestFlight **bản dựng 21** (16:11), goi.yml `KHUNG_CAU_NOI: '2'` → đủ hai điều kiện → gộp main.
- Thêm trước khi gộp: tên tệp luuTep đúng luật khung (`^[A-Za-z0-9_-][A-Za-z0-9._-]{0,79}\.json$`, ca E9); dòng "Đánh giá App" bấm rồi thì ẩn + thôi mời (chủ quán 10.12 18:57 — App Store không báo khách đã viết xong; ca E8, F6).
- Kiểm lúc gộp: bộ kiểm 128/0 · thu_KHTBIOS 49/0 · thu_KHTBWEB 135/0 · thu_KHIOSWEB1 165/0 · thu_KHUI4 142/0 · thu_KHIOSWEB2 337/0 · dựng OK.
- Máy chủ quán đang cài bản 7–8 (khung v1) sẽ từ chối gói `cau_noi: 2` → cài bản 21.

## Phát hiện
1. Nút Ví dùng nút chữ của App. Apple khuyên dùng huy hiệu "Add to Apple Wallet" chính thức (tải từ trang Apple, App KH không tải được) — chat iPhone xem trước khi nộp Store; nếu cần, gửi tệp SVG cho App KH.
2. Khách khác đăng nhập trên cùng iPhone mà KHÔNG đăng xuất (hết phiên rồi người khác vào): máy vẫn đăng ký ở POS cho khách trước tới khi khách mới bật thông báo (POS chuyển máy theo token). Web có cùng giới hạn khi chưa có subscription. Đề xuất POS: khi xác minh đăng nhập cho số khác trên cùng mã máy → gỡ máy khỏi khách cũ (việc sau).
3. Ô "Nhận thông báo về khuyến mãi và quà tặng" trong hộp xin quyền + công tắc thứ hai "Ưu đãi & tin mới" (chính sách bản 3 mục 2.6): chờ POS THONG-BAO-KM-1.

## Câu hỏi
1. **Khách khác đăng nhập trên cùng iPhone sau khi người trước HẾT PHIÊN (không bấm Đăng xuất):** máy vẫn đăng ký nhận tin cho người trước ở POS.
   - A (đề xuất): App giữ một cờ trên máy "máy này đã từng bật thông báo" (không số điện thoại, không mã) — khách mới đăng nhập thì App báo POS chuyển máy sang khách mới ở trạng thái TẮT (giống web). Mã máy của khách mới được gửi dù họ chưa bật → cần thêm một câu vào chính sách 2.6.
   - B: POS tự gỡ máy khỏi khách cũ khi máy đó có lời gọi từ token của khách khác (POS làm, App không gửi gì thêm).
   - C: giữ như hiện nay. Ca này gặp khi: hết phiên 30 ngày, HOẶC khách bấm "Để sau" ở màn Đồng ý chính sách (thoát phiên mà không gỡ máy) — khi đăng bản 3, mọi khách cũ gặp màn này nên không còn hiếm.
   - Lưu ý: B chỉ làm được nếu App gửi gì đó (POS không biết máy nào của khách mới nếu App im lặng) → thực chất B cần A.
   - Đề xuất kèm: "Để sau" ở màn Đồng ý gỡ luôn máy nhận tin (như Đăng xuất) — khách chưa đồng ý bản mới thì không nhận tin.
