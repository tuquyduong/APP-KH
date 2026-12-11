import { useEffect } from 'react';
import { dieuKienHienTai } from '../chinhSach.js';
import { nd, ndDau } from '../noiDung/nd.js';
import Man, { DauManCon } from '../components/Man.jsx';
import { VanBan } from './ChinhSach.jsx';
import '../giaoDien/chinh_sach.css';

// Trang Điều kiện giao dịch chung (KH-DKGD): nội dung CỐ ĐỊNH trong mã (`noiDung/coDinh/dieu_kien_v<N>.md`, chép nguyên văn bản POS chủ quán duyệt 11.12 12:55),
// trình bày đúng khuôn trang Chính sách riêng tư (`VanBan`: mỗi Điều một thẻ, số Điều trong ô tròn). Ai cũng đọc được; không chân trang (KH-CHAN-TRANG-2), chạy cả trong App iPhone.
// `dieu` (?dieu=<số> của đường dẫn — các dòng "Giao hàng", "Đổi trả…", "Thanh toán", "Khiếu nại" ở chân trang) → cuộn tới thẻ Điều đó; số lạ → đứng đầu trang.
export default function DieuKien({ lui, dieu }) {
  useEffect(() => { // useEffect chạy SAU useLayoutEffect đặt lại vị trí cuộn khi đổi màn (App.jsx) → không bị kéo về đầu
    const the = dieu ? document.getElementById(`dieu-${dieu}`) : null;
    if (the) the.scrollIntoView({ block: 'start' });
  }, [dieu]);
  return (
    <Man id="dieukien">
      <DauManCon tieuDe={<span {...ndDau('dkgd.tieuDe')}>{nd('dkgd.tieuDe')}</span>} lui={lui} />
      <VanBan md={dieuKienHienTai()} neo />
    </Man>
  );
}
