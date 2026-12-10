// Hộp xin quyền thông báo ĐÚNG LÚC trong App iPhone (KH-TB-IOS — thư iPhone 08.12b mục 2). Mở khi dungKeHoach.js phát SU_KIEN_CAN_QUYEN (khách vừa lưu một nhắc mà iPhone chưa cho phép).
// Chưa hỏi → "Bật" (lời gọi ĐẦU của cú chạm: xinQuyenNhacMay) / "Để sau". Đã từ chối → hướng dẫn + "Mở Cài đặt" (hàm 14, chỉ khung bản 9). Ngoài App iPhone: không bao giờ mở.
// Ô "Nhận thông báo về khuyến mãi và quà tặng" của thư CHƯA làm: POS chưa có tin khuyến mãi (THONG-BAO-KM-1) — thêm khi POS gộp.
import { useEffect, useState } from 'react';
import { xinQuyenNhacMay, moCaiDatApp } from '../iphone.js';
import { dongBoNhac, SU_KIEN_CAN_QUYEN } from './dungKeHoach.js';
import { dungKhungV2 } from '../dungKhung.js';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import Chu from './Chu.jsx';
import BangNoi from './BangNoi.jsx';

export default function HopQuyenNhac() {
  const [mo, datMo] = useState(null); // null | { tuChoi }
  const v2 = dungKhungV2();
  useEffect(() => {
    const nghe = (e) => datMo({ tuChoi: !!(e.detail && e.detail.tuChoi) });
    window.addEventListener(SU_KIEN_CAN_QUYEN, nghe);
    return () => window.removeEventListener(SU_KIEN_CAN_QUYEN, nghe);
  }, []);
  if (!mo || !ndHien('hien.ip.hop')) return null;
  const dong = () => datMo(null);
  const bat = () => xinQuyenNhacMay().then((r) => { if (r.quyen === 'cho_phep') { dongBoNhac(); dong(); } else if (r.quyen === 'tu_choi') datMo({ tuChoi: true }); else dong(); });
  return (
    <BangNoi tieuDe={nd('ip.hop.tieuDe')} dong={dong}>
      <Chu k={mo.tuChoi ? 'ip.dai.tuChoi' : 'ip.hop.chu'} as="p" />
      <div className="bn-cuoi">
        <button type="button" className="bn-phu" onClick={dong} {...ndDau('ip.hop.deSau')}>{nd('ip.hop.deSau')}</button>
        {!mo.tuChoi && <button type="button" className="bn-xong" onClick={bat} {...ndDau('ip.dai.nut')}>{nd('ip.dai.nut')}</button>}
        {mo.tuChoi && v2 && <button type="button" className="bn-xong" onClick={() => { moCaiDatApp(); dong(); }} {...ndDau('tb.moCaiDat')}>{nd('tb.moCaiDat')}</button>}
      </div>
    </BangNoi>
  );
}
