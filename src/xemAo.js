// "Xem chạy thật" của bảng Áo App (KH-DIP-4, chủ quán 28.12.2026 13:17): trang /admin/ao mở chính App này trong một khung, App trong khung mặc áo đang sửa mà không cần đăng.
// Trang cha (cùng tên miền) để sẵn `window.__aoXem` = { khoá: giá trị }; ở đây phủ lên bản nội dung bằng lớp nháp có sẵn của nd.js. Chỉ nằm trong bộ nhớ của khung: không lưu máy, không gửi kho, mọi lệnh ghi bị chặn như Chế độ sửa.
import { datLopNhap } from './noiDung/nd.js';
import { datCheDoSua } from './api.js';

function docCha() {
  try { return typeof window !== 'undefined' && window.parent !== window && window.parent.__aoXem ? window.parent.__aoXem : null; } catch { return null; } // khung khác tên miền → trình duyệt chặn đọc
}
const giaTri = docCha();
/** App đang chạy trong khung "Xem chạy thật". */
export const dangXemAo = () => giaTri !== null;
// main.jsx nạp bản trên máy (và đặt lại lớp nháp) ngay sau khi mọi mô-đun chạy xong; việc chờ này chạy liền sau đó, trước lần vẽ đầu.
if (giaTri) queueMicrotask(() => { datCheDoSua(true); datLopNhap(giaTri); });
