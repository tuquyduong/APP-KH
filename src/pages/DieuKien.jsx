import { useEffect } from 'react';
import { dieuKienHienTai } from '../chinhSach.js';
import { nd, ndDau } from '../noiDung/nd.js';
import Man, { DauManCon } from '../components/Man.jsx';
import BangNoi from '../components/BangNoi.jsx';
import { VanBan } from './ChinhSach.jsx';
import '../giaoDien/chinh_sach.css';

// Trang Điều kiện giao dịch chung (KH-DKGD): nội dung CỐ ĐỊNH trong mã (`noiDung/coDinh/dieu_kien_v<N>.md`, chép nguyên văn bản POS chủ quán duyệt 11.12 12:55),
// trình bày đúng khuôn trang Chính sách riêng tư (`VanBan`: mỗi Điều một thẻ, số Điều trong ô tròn). Ai cũng đọc được; không chân trang (KH-CHAN-TRANG-2), chạy cả trong App iPhone.
// `dieu` (?dieu=<số> của đường dẫn — các dòng "Giao hàng", "Đổi trả…", "Thanh toán", "Khiếu nại" ở chân trang) → cuộn tới thẻ Điều đó; vắng → đầu trang.
/** Bảng nổi đọc Điều kiện tại chỗ (ô đồng ý lúc đăng ký, màn đồng ý của khách cũ — khi bật BAT_DIEU_KIEN): không rời màn đang đứng, như BangChinhSach. */
export function BangDieuKien({ dong }) {
  return <BangNoi tieuDe={nd('dkgd.tieuDe')} dong={dong}><div className="csrt-bang"><VanBan md={dieuKienHienTai()} /></div></BangNoi>;
}

export default function DieuKien({ lui, dieu }) {
  useEffect(() => { // useEffect chạy SAU useLayoutEffect đặt lại vị trí cuộn khi đổi màn (App.jsx) → không bị kéo về đầu
    const the = dieu ? document.getElementById(`dieu-${dieu}`) : null;
    if (the) the.scrollIntoView({ block: 'start' });
    else { // vắng `dieu` (vd từ ?dieu=10 sang /dieu-kien-giao-dich trong App — cùng màn nên App không tự đặt lại vị trí cuộn) → về đầu trang
      const khung = document.getElementById('dieukien')?.closest('.screens');
      if (khung) khung.scrollTop = 0;
    }
  }, [dieu]);
  return (
    <Man id="dieukien">
      <DauManCon tieuDe={<span {...ndDau('dkgd.tieuDe')}>{nd('dkgd.tieuDe')}</span>} lui={lui} />
      <VanBan md={dieuKienHienTai()} neo />
    </Man>
  );
}
