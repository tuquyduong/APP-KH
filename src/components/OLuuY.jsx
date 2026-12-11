import Chu from './Chu.jsx';
import { IcoVe } from './BieuTuong.jsx';

// Ô lưu ý vàng ⓘ (KH-KHONG-THUOC): dáng khối lưu ý của demo (.tc-note + màu .tc-note.warn — chép ở giaoDien/luu_y.css) + chữ là mục danh mục `k`
// (sửa được ở /admin, gắn data-nd qua <Chu>). Luôn mở sẵn — không "Xem thêm", không ẩn sau chạm. Câu pháp lý: Điều kiện giao dịch chung Điều 4.1.
// Lớp riêng o-luu-y (không dùng .warn): .warn của kết quả trắc nghiệm là khung cảnh báo an toàn đã bỏ ở bản 2 (bài thu_KHTN1 B1 canh).
export default function OLuuY({ k }) {
  return <div className="tc-note o-luu-y" role="note"><IcoVe ten="info" s={16} /><Chu k={k} /></div>;
}
