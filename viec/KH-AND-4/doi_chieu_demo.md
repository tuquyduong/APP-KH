# KH-AND-4 — đối chiếu demo
Demo (`thiet_ke/app_kh_demo.html`) không có phần App Android. So với màn đã có của KH-AND-2 (chủ quán trả lời 30.12.2026). Không khoá nội dung mới, không khuôn mới. Chỉ hiện trong App Android bản mới, lúc máy mất nối hoặc Cài đặt không mở được.

| Khối | Đã làm | Khác trước, lý do |
|---|---|---|
| Dải "Xoá nốt" ở Tài khoản khi đã đăng nhập | cùng dải, cùng chỗ (dưới tiêu đề) như Tài khoản của khách vãng lai | thêm chỗ hiện: người đăng nhập sau cũng phải thấy (riêng tư) |
| Câu của dải "Xoá nốt" | "Điện thoại chưa xoá xong lời nhắc cũ. Chạm để xoá nốt." | bỏ chữ "của lần đăng nhập trước": sai khi khách tự xoá Kế hoạch. Chủ quán CHƯA xem câu mới; sửa được ở /admin |
| Hộp xin quyền, bấm "Mở Cài đặt" mà không mở được | hộp còn, đổi sang câu chỉ đường hoặc mời bật lại | dùng lại câu đã có của dải (`ad.chiDuong`, `ad.matNoi.*`) |
| Đóng màn "Đã xoá tài khoản" lúc App Android còn lời nhắc chưa xoá | về Tài khoản thay vì Trang chủ | nơi có dải "Xoá nốt"; máy nối tốt thì về Trang chủ như trước |
| Hộp xin quyền, bấm "Bật" mà máy mất nối | hộp còn, mời bật lại | trước đây hộp đóng im lặng |
| Web thường, App iPhone, App Android bản cũ | không đổi | như trước |

Ảnh: `so_anh/` (App dựng thật, dữ liệu giả; máy thử không có mạng nên vài biểu tượng trống).
