import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import { dungGiuBack } from './PinBatBuoc.jsx';
import '../giaoDien/video.css';

/** Dòng chữ nhỏ "Hình ảnh minh hoạ…" (KH-ANH-MINH-HOA, chủ quán 14.12). Công tắc /admin `hien.mon.anhMinhHoa` tắt = không vẽ. */
export function DongMinhHoa({ lop = 'anh-minh-hoa' }) {
  return ndHien('hien.mon.anhMinhHoa') ? <small className={lop} {...ndDau('mon.anhMinhHoa')}>{nd('mon.anhMinhHoa')}</small> : null;
}

/**
 * Xem ảnh món cỡ lớn (KH-ANH-MINH-HOA): lớp phủ toàn màn như lớp phủ video (`.vp`, demo openVideo) — ảnh giữ tỉ lệ (contain), dải dưới: tên món + dòng minh hoạ.
 * Đóng bằng ✕ · chạm nền · Esc · Back của máy. Ảnh lỗi → tự đóng (không khung trống).
 */
export default function XemAnhMon({ anh, ten, dong }) {
  useEffect(() => {
    const phim = (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); dong(); } };
    window.addEventListener('keydown', phim, true);
    return () => window.removeEventListener('keydown', phim, true);
  }, [dong]);
  dungGiuBack(true, dong);
  const noi = (
    <div className="vp anh show" role="dialog" aria-modal="true" aria-label={ten} onClick={dong}>
      <div className="vp-anh"><img src={anh} alt={ten} decoding="async" onError={dong} /></div>
      <button type="button" className="vp-x" aria-label={nd('mon.anhTo.dong')} {...ndDau('mon.anhTo.dong')} onClick={dong}>✕</button>
      <div className="vp-b anh">
        <b {...ndDau('menu.mon')}>{ten}</b>
        <DongMinhHoa lop="" />
      </div>
    </div>
  );
  return typeof document === 'undefined' ? noi : createPortal(noi, document.querySelector('.phone') || document.body);
}
