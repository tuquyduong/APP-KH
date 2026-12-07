import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { linkNhung } from '../youTube.js';
import { nd, ndDau } from '../noiDung/nd.js';
import { dungGiuBack } from './PinBatBuoc.jsx';
import '../giaoDien/video.css';

/**
 * Lớp phủ video toàn màn (KH-ND-2b, đúng demo `.vp.yt`): nền đen, ✕ đóng, dải dưới có tên + `phu` (giá / dòng phụ) + một nút (`nut` = khoá chữ; bấm = đóng).
 * Dùng chung cho Trang món (`lap`: demo openVideo) và video hướng dẫn (demo openGuide). Component CHỈ được vẽ khi khách đã bấm — đóng (bỏ vẽ) thì iframe gỡ, video dừng;
 * trước đó không tải gì của YouTube. Đóng bằng ✕ · nút dưới · Esc (bắt trước bảng bên dưới, vd bảng danh sách video) · Back của máy (dungGiuBack, địa chỉ không đổi).
 */
export default function LopPhuVideo({ ma, ten, tieuDe, khoaTieuDe, phu, nut, lap = false, dong, bamNut }) { // bamNut: nút dưới (mặc định = đóng); từ thẻ món = đóng + vào Trang món (demo openVideo)
  useEffect(() => {
    const phim = (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); dong(); } };
    window.addEventListener('keydown', phim, true);
    return () => window.removeEventListener('keydown', phim, true);
  }, [dong]);
  dungGiuBack(true, dong);
  const noi = (
    <div className="vp yt show" role="dialog" aria-modal="true" aria-label={ten}>
      <div className="vp-yt">
        <iframe src={linkNhung(ma, lap)} title={ten} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      </div>
      <button type="button" className="vp-x" aria-label={nd('video.dong')} {...ndDau('video.dong')} onClick={dong}>✕</button>
      <div className="vp-b yt">
        <b {...ndDau(khoaTieuDe)}>{tieuDe}</b>
        {phu}
        <button type="button" {...ndDau(nut)} onClick={bamNut || dong}>{nd(nut)}</button>
      </div>
    </div>
  );
  return typeof document === 'undefined' ? noi : createPortal(noi, document.querySelector('.phone') || document.body);
}
