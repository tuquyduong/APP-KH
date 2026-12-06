import { useState } from 'react';
import { nd, ndDs, ndDau } from '../noiDung/nd.js';
import { maYouTube, anhBia } from '../youTube.js';
import BangNoi from './BangNoi.jsx';
import LopPhuVideo from './VideoYT.jsx';
import '../giaoDien/video.css';

// Thẻ "Xem cách dùng app" (demo guide-card, KH-ND-2): danh sách guide.ds ở /admin; chỉ video có link YouTube đúng; không có → ẩn thẻ.
// Nút × ẩn thẻ, nhớ trên máy (khoá của MÁY, không phải dữ liệu khách — không thuộc luuMay.js). Bấm thẻ → bảng danh sách; bấm một video → lớp phủ toàn màn (LopPhuVideo, KH-ND-2b).
const KHOA_AN = 'kh_an_huong_dan';
const daAn = () => { try { return localStorage.getItem(KHOA_AN) === '1'; } catch { return false; } };

export default function TheHuongDan() {
  const [an, datAn] = useState(daAn);
  const [mo, datMo] = useState(false);
  const [dang, datDang] = useState(null);
  const ds = ndDs('guide.ds').filter((v) => maYouTube(v.youtube));
  if (an || !ds.length) return null;
  const anThe = (e) => { e.stopPropagation(); try { localStorage.setItem(KHOA_AN, '1'); } catch { /* kho chặn: chỉ ẩn lượt này */ } datAn(true); };
  const dong = () => { datMo(false); datDang(null); };
  return (
    <>
      <div className="guide-card" role="button" tabIndex={0} onClick={() => datMo(true)} onKeyDown={(e) => { if (e.key === 'Enter') datMo(true); }} {...ndDau('guide.ds')}>
        <div className="gc-play"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg></div>
        <div className="gc-t"><b {...ndDau('guide.t')}>{nd('guide.t')}</b><small {...ndDau('guide.s')}>{nd('guide.s')}</small></div>
        <button className="gc-x" type="button" aria-label={nd('guide.dong')} onClick={anThe}>✕</button>
      </div>
      {mo && (
        <BangNoi tieuDe={nd('guide.tieuDe')} dong={dong}>
          <div className="gd-list" {...ndDau('guide.ds')}>
            {ds.map((v) => (
              <div key={v.youtube + v.ten} className="gd-row" role="button" tabIndex={0} onClick={() => datDang(v)} onKeyDown={(e) => { if (e.key === 'Enter') datDang(v); }}>
                <div className="gd-th"><img src={anhBia(maYouTube(v.youtube))} alt="" loading="lazy" referrerPolicy="no-referrer" /><i>▶</i></div>
                <div className="gd-i"><b>{v.ten}</b>{v.thoi_luong && <small>{v.thoi_luong}</small>}</div>
              </div>
            ))}
          </div>
        </BangNoi>
      )}
      {dang && (
        <LopPhuVideo key={dang.youtube} ma={maYouTube(dang.youtube)} ten={dang.ten} tieuDe={dang.ten} khoaTieuDe="guide.ds" nut="guide.daHieu" dong={() => datDang(null)}
          phu={<span><small {...ndDau('guide.nhan')}>{nd('guide.nhan')}</small></span>} />
      )}
    </>
  );
}
