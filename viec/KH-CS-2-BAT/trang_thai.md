# KH-CS-2-BAT — trạng thái
- Nhánh viec/KH-CS-2-BAT từ cb67838 (đỉnh KH-GV-ANH-MON, đã gộp main 18:31). Chỉ đổi 2 hằng src/chinhSach.js + bài thử.
- `KHONG_TRINH_DUYET=1 npm test` trên nhánh: 156/0. thu_KHCS2BAT gốc 1/2 → nhánh 3/0.
- Chromium (bản BẬT, từng bài một): KHDKGD 115/0 · KHDONGY2 98/0 (sau sửa ca ghi cứng bản 1) · KHHOSO1 78/0 · KHIOSWEB2 337/0 · KHCHANTRANG3 123/0 · KHUI3b 176/0 (sau sửa) · KHCHUMA1 35/0.
- Cổng chạy lần cuối: clone /tmp/cong_cs2d base cb67838 head 811e54f ✓ CỔNG CHẠY ĐẠT. Trước đó: (clone /tmp/cong_cs2, npm ci thật) base cb67838 trên bản trước khi sửa 2 bài: ĐẠT; chạy lại sau sửa: `cong.js chay . cb67838` (clone /tmp/cong_cs2c, npm ci thật) ✓ CỔNG CHẠY ĐẠT (2 bài thử cũ sửa được miễn A11).

## Thử tay (chủ quán, điện thoại — sau khi gõ 2 ở POS)
1. Mở App bằng tài khoản cũ → hiện màn đồng ý Chính sách riêng tư bản 3 + Điều kiện giao dịch chung một lần → Tôi đồng ý → dùng tiếp bình thường.
2. Chân trang / Tài khoản › "Về Tứ Quý Đường & chính sách": có Điều kiện giao dịch chung.
3. Tài khoản › Thông tin: có ô Email, Giới tính.

## Soát độc lập vòng 1 (18:45) — code src/ ĐẠT (đổi đúng 2 hằng; khách cũ hỏi lại 1 lần, đăng ký mới gửi 2, POS chưa gõ 2 vẫn chạy); KHÔNG ĐẠT vì 3 bài trình duyệt cũ ghi cứng trạng thái tắt
- Đã sửa: thu_KHTHONGBAO 85/0, thu_KHND3c 81/0, thu_KHSUA2 93/0 (Chromium, bản bật).
- Còn lại: ~100 bài trình duyệt khác chưa chạy ở bản bật — chạy cả bộ tối nay trong KH-THU-TONG-2 (sau gộp); bài nào đỏ do ghi cứng trạng thái tắt thì sửa bài thử (App không đổi).
- Nghi ngờ để chủ quán: chinh_sach_v2.md dòng hiệu lực ghi "dự kiến 12 tháng 12 năm 2026" (bản POS đã duyệt, App không tự sửa).
HEAD ĐÃ KIỂM: 811e54f
