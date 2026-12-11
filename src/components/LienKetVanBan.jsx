import { nd, ndDau } from '../noiDung/nd.js';
import { taoDuongDan } from '../duongDan.js';

// Liên kết tới một văn bản pháp lý NẰM TRONG câu chữ (ô đồng ý lúc đăng ký — KH-DKGD, chủ quán 11.12 15:53): thẻ <a> thật nên chảy liền theo dòng như chữ thường
// (nút <button> luôn là khối nguyên → cả cụm "Điều kiện giao dịch chung" nhảy xuống dòng riêng). Chạm → `mo()` (bảng nổi đọc tại chỗ), không rời màn; href để mở tab mới / máy đọc màn hình.
export default function LienKetVanBan({ khoa, trang, mo }) {
  return <a className="dy-lk dy-lk-dong" href={taoDuongDan(trang)} onClick={(e) => { e.preventDefault(); e.stopPropagation(); mo(); }} {...ndDau(khoa)}>{nd(khoa)}</a>;
}
