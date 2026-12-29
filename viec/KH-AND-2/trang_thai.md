# KH-AND-2 — trạng thái
Phần 1 xong ở nhánh (viết trước trong lúc máy chạy thử Bước 5 của App Android, chưa tính là đã sang Bước 6): `src/androidMay.js` + bài `KHAND2` 30·0. **CHƯA nối vào màn nào, chưa tệp nào gọi tới, nên bản dựng web không đổi.**
## Ảnh hưởng
ĐỔI: chưa có gì khách thấy.
PHẢI GIỮ NGUYÊN: web thường, App iPhone (`src/iphone.js`, hợp đồng iPhone không đụng), App Android bản cũ (không có cửa thì mọi hàm trả `bo_qua`).
Chỗ sẽ nối ở phần 2 (đã đọc trên main 37ff7e98): `components/dungKeHoach.js` (`dongBoNhac`, `moiQuyenNeuCan`), `App.jsx` (đồng bộ khi đăng nhập / đăng xuất / quay lại), `HopQuyenNhac.jsx`, `pages/KeHoach.jsx` (`batNhacMay`), `tiengNhac.js` (`luuTieng`, `xoaTieng`, `xoaKhoTieng`), `nhacMay.js` (`dsNhacMay`: Android gửi MỘT nhắc kèm `lan`, không tách ba; `phatTrongTrang`), `DaiNhacViec.jsx`, `main.jsx` (gọi `batDauMay` trước khi trang tải xong).
## Nhớ cho phần 2
- Đăng xuất lúc cửa đang mất thì lệnh xoá không tới máy: mỗi lần `noi` mà khách chưa đăng nhập thì gửi lại danh sách rỗng và xoá hết tiếng.
- `thieu_tieng` → gửi lại tiếng từ IndexedDB; `tieng_tat` → nói rõ cho khách.
- Dấu "máy này từng có cửa" để phân biệt App Android bản cũ (không hiện Nối lại) với bản mới bị mất cửa.
- `assetlinks.json` cần thêm `delegate_permission/common.use_as_origin`: phần của Android, báo Face ID, giữ mọi vân tay.
- Hàm hỏi quyền thông báo thêm ở `thongBaoDay.js` (bài KHTBWEB A6 chỉ cho hỏi ở một tệp đó), đưa vào `xinQuyenNhacMay`.
- Chữ, nút mới: khai danh mục, chủ quán xem trước.
## Chưa kiểm
Trên trình duyệt thật và trong App Android; mới thử với phần riêng giả. Bộ kiểm chung chạy với `KHONG_TRINH_DUYET=1`; `--day-du` và hai cổng chưa chạy.
