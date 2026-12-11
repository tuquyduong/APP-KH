import { useRef, useState } from 'react';
import { dongYChinhSach } from '../api.js';
import { cuaToi, gopToi } from '../duLieuKhach.js';
import { PHIEN_BAN_CHINH_SACH, BAT_DIEU_KIEN } from '../chinhSach.js';
import { nd, ndDau } from '../noiDung/nd.js';
import Chu from './Chu.jsx';
import { Ico } from './BieuTuong.jsx';
import { BangChinhSach } from '../pages/ChinhSach.jsx';
import { BangDieuKien } from '../pages/DieuKien.jsx';
import '../giaoDien/chinh_sach.css';

// Màn che toàn trang cho khách cũ / khách quầy tạo hộ chưa đồng ý bản chính sách hiện tại (KH-IOS-WEB-2 C3–C5). App.jsx quyết định HIỆN bằng `canHoiDongY(khach)`.
// "Đồng ý và tiếp tục" → POST /toi/dong-y → ghi số đã đồng ý vào bản /toi đang nhớ (màn tự đóng, không tải lại App). "Để sau" → `deSau` (App đăng xuất, về Menu).
/** "Đồng ý" bản chính sách hiện tại — dùng chung cho màn che này và khối cuối trang Chính sách (chủ quán 10.12). */
export function dungDongY() {
  const [dang, datDang] = useState(false);
  const [loi, datLoi] = useState('');
  const ban = useRef(false); // cờ đồng bộ: bấm đúp không gửi hai lần
  const dongY = async () => {
    if (ban.current) return;
    ban.current = true; datDang(true); datLoi('');
    try {
      const r = await dongYChinhSach(PHIEN_BAN_CHINH_SACH);
      gopToi(cuaToi, { dong_y_phien_ban: r && Number.isFinite(r.dong_y_phien_ban) ? r.dong_y_phien_ban : PHIEN_BAN_CHINH_SACH });
      cuaToi.layMoi(); // bỏ lệnh GET /toi đang bay từ TRƯỚC lệnh ghi (bản cũ còn `null` sẽ đè số vừa gộp → màn che hiện lại)
    } catch (e) { datLoi(e.message); } finally { ban.current = false; datDang(false); }
  };
  return { dang, loi, dongY };
}

export default function ManDongY({ deSau }) {
  const { dang, loi, dongY } = dungDongY();
  const [doc, datDoc] = useState(''); // '' · 'cs' · 'dk' — bảng nổi đang đọc
  const docNut = (khoa, vb) => <button key={khoa} type="button" className="dy-lk dy-doc" onClick={() => datDoc(vb)} {...ndDau(khoa)}>{nd(khoa)}</button>;
  return (
    <div className="dy-man" role="dialog" aria-modal="true" aria-labelledby="dy-tieu">
      {/* KH-DKGD: bật BAT_DIEU_KIEN → tiêu đề / lời mới nói cả hai văn bản, hai liên kết đọc mỗi văn bản một dòng (chủ quán 11.12 15:53); tắt → như cũ */}
      <Chu k={BAT_DIEU_KIEN ? 'dy2.tieuDe' : 'dy.tieuDe'} as="h1" id="dy-tieu" />
      <Chu k={BAT_DIEU_KIEN ? 'dy2.p' : 'dy.p'} as="p" />
      {BAT_DIEU_KIEN ? [docNut('dy2.docDk', 'dk'), docNut('dy2.docCs', 'cs')] : docNut('dy.doc', 'cs')}
      <button type="button" className="checkout-btn giua" disabled={dang} onClick={dongY} {...ndDau('dy.dongY')}>{nd('dy.dongY')}</button>
      <button type="button" className="ghost-btn" disabled={dang} onClick={deSau} {...ndDau('dy.deSau')}>{nd('dy.deSau')}</button>
      <Chu k="dy.deSau.phu" as="div" className="dy-phu" />
      {loi && <div className="nt-state dy-loi" role="alert"><Ico ten="warning" s={16} /><div {...ndDau('dy.loi')}>{loi}</div></div>}
      {doc === 'cs' && <BangChinhSach dong={() => datDoc('')} />}
      {doc === 'dk' && <BangDieuKien dong={() => datDoc('')} />}
    </div>
  );
}
