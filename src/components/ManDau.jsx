import { useEffect, useRef, useState } from 'react';
import { nd, ndAnh, ndDau, ndHien } from '../noiDung/nd.js';
import { NenManMo, dipHienTai, tetCo } from './DipLe.jsx';
import { cachNgay, canHienManDau, docNgayDaXem, ghiNgayDaXem, homNayMay, moTuCua, ngheTatManDau } from '../ngayManDau.js';
import { dangXemAo } from '../xemAo.js';
import { baoManDau } from './VongCho.jsx';
import BangRon, { laBangRon } from './BangRon.jsx';

// Màn mở "Mái đình" (demo patch18–23): hiện lại sau `splash.soNgay` ngày (dịp lễ: `splash.soNgayDip`; ngayManDau.js; đã xem trong phiên này thì cũng thôi). Dịp lễ: lần đầu đủ dài, các ngày sau chạy nhanh gấp đôi. Vào app: nút "Bỏ qua" hoặc tự vào sau vài giây.
// Âm thanh MẶC ĐỊNH TẮT (trình duyệt chỉ cho phát sau một lần chạm), nhớ trong phiên. KH-AMTHANH-2 (chủ quán 25.12): chạm bất kỳ chỗ nào trên màn mở CHỈ để
// phát tiếng, không vào app. KH-AMTHANH-4 (chủ quán 25.12 08:11): chỗ nút âm thanh cũ CHỈ còn hình cái loa (gạch khi chưa phát, sóng khi đang phát), không chữ.
// prefers-reduced-motion → bỏ chuyển động.
const KHOA_DA_XEM = 'kh_da_xem_man_dau';
const KHOA_AM_THANH = 'kh_am_thanh_man_dau';
const doc = (khoa) => { try { return sessionStorage.getItem(khoa); } catch { return null; } };
const ghi = (khoa, gt) => { try { sessionStorage.setItem(khoa, gt); } catch { /* không ghi được thì lần sau hiện lại */ } };
const MS_TU_DONG_VAO = 5900;
const MS_TU_DONG_VAO_GIAM_CHUYEN_DONG = 1200;
const MS_CHU_HIEN_XONG = 4600;
const MS_MO_DAN = 600;
const GIAY_AM_TOI_DA = 4.5;
const AM_LUONG = 0.8;
const NHANH = 2; // các ngày sau của cùng một dịp: ~3 giây
const DIP_CU_NGAY = 60; // xem lâu hơn thế → là dịp của năm trước, tính lần đầu
// Đọc địa chỉ LÚC NẠP tệp — App.jsx xoá `?mo=` / `?ma=` khỏi thanh địa chỉ ngay sau đó.
const TU_CUA = typeof window === 'undefined' || moTuCua(window.location.pathname, window.location.search);
const MS_NHOE_AM = 700;

export default function ManDau() {
  const [{ hien0, he }] = useState(() => {
    if (dangXemAo()) return { hien0: true, he: 1 }; // khung "Xem chạy thật" ở /admin/ao: luôn chạy đủ dài
    const daXem = docNgayDaXem(), hom = homNayMay(), coAo = tetCo('manMo');
    const hien0 = TU_CUA && doc(KHOA_DA_XEM) !== '1' && canHienManDau(daXem, hom, Number(nd(coAo ? 'splash.soNgayDip' : 'splash.soNgay')));
    return { hien0, he: coAo && cachNgay(daXem, hom) < DIP_CU_NGAY && dipHienTai().co(daXem) ? NHANH : 1 };
  });
  const [hien, datHien] = useState(hien0);
  const khung = useRef(null);
  const [an, datAn] = useState(false);
  const [chuXong, datChuXong] = useState(false);
  const [tat] = useState(() => doc(KHOA_AM_THANH) !== 'on');
  const [dangPhat, datDangPhat] = useState(false);
  const amThanh = useRef(null);
  const batDau = useRef(0);

  const phatAm = () => {
    const a = amThanh.current;
    if (!a) return;
    try { a.currentTime = Math.min((performance.now() - batDau.current) / 1000, GIAY_AM_TOI_DA); } catch { /* chưa tải xong */ }
    a.volume = AM_LUONG;
    const kq = a.play();
    if (kq && kq.then) kq.then(() => datDangPhat(true)).catch(() => {});
  };

  const vao = () => {
    const a = amThanh.current;
    if (a && !a.paused) {
      const v0 = a.volume; const t0 = performance.now();
      const buoc = () => { const k = Math.min(1, (performance.now() - t0) / MS_NHOE_AM); a.volume = v0 * (1 - k); if (k < 1) requestAnimationFrame(buoc); else a.pause(); };
      buoc();
    }
    datAn(true);
  };

  useEffect(() => {
    if (!hien) return undefined;
    batDau.current = performance.now();
    const giam = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t1 = setTimeout(vao, giam ? MS_TU_DONG_VAO_GIAM_CHUYEN_DONG : MS_TU_DONG_VAO / he);
    const t2 = setTimeout(() => datChuXong(true), MS_CHU_HIEN_XONG / he);
    if (he > 1 && khung.current && khung.current.getAnimations) khung.current.getAnimations({ subtree: true }).forEach((a) => { if (a.effect && a.effect.getTiming().iterations !== Infinity) a.playbackRate = he; });
    if (!tat) phatAm();
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [hien]);

  useEffect(() => ngheTatManDau(() => { if (amThanh.current) amThanh.current.pause(); datHien(false); }), []);

  useEffect(() => { baoManDau(hien && !an); return () => baoManDau(false); }, [hien, an]);

  useEffect(() => {
    if (!an) return undefined;
    if (!dangXemAo()) { ghi(KHOA_DA_XEM, '1'); ghiNgayDaXem(homNayMay()); } // xem thử không tính là đã xem
    const t = setTimeout(() => datHien(false), MS_MO_DAN);
    return () => clearTimeout(t);
  }, [an]);

  if (!hien) return null;
  const dip = dipHienTai();

  const chamMan = () => { if (dangPhat) return; ghi(KHOA_AM_THANH, 'on'); phatAm(); }; // chỉ phát tiếng — vào app bằng "Bỏ qua" / tự vào
  const chu = (lop) => <span className={`e3-w ${lop}${chuXong ? ' done' : ''}`}><img src={ndAnh('splash.chu')} alt="" {...ndDau('splash.chu')} /></span>;

  return (
    <div className={`splash-screen e3s${an ? ' hide' : ''}`} ref={khung} data-he={he} id="splashOverlay" role="presentation" onClick={chamMan}>
      <span className="e3-roof">
        <svg viewBox="0 0 264 86" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <path pathLength="1" className="r1" d="M132 30H168C194 44 224 54 258 58c3-6 2-12-4-16" strokeWidth="1.4" />
            <path pathLength="1" className="r1" d="M132 30H96C70 44 40 54 6 58c-3-6-2-12 4-16" strokeWidth="1.4" />
            <path pathLength="1" className="r2" d="M132 40H160C184 52 212 62 244 66" strokeWidth="1" opacity=".6" />
            <path pathLength="1" className="r2" d="M132 40H104C80 52 52 62 20 66" strokeWidth="1" opacity=".6" />
            <path pathLength="1" className="r3" d="M96 30h72" strokeWidth="2.2" />
            <path pathLength="1" className="r4" d="M60 52v14M84 42v16M108 34v14M132 34v14M156 34v14M180 42v16M204 52v14" strokeWidth=".8" opacity=".45" />
            <path pathLength="1" className="r5" d="M132 74H234M132 74H30" strokeWidth="1" />
            <path pathLength="1" className="r5" d="M132 80H224M132 80H40" strokeWidth=".8" opacity=".5" />
            <path pathLength="1" className="r6" d="M112 30c4-8 12-10 20-10s16 2 20 10" strokeWidth="1" />
          </g>
          <g className="pearl"><circle cx="132" cy="14" r="6" fill="none" stroke="currentColor" strokeWidth="1.2" /><circle cx="132" cy="14" r="2.4" fill="currentColor" /></g>
        </svg>
      </span>
      <span className="e3-col l" /><span className="e3-col r" />
      <button type="button" className="e3-skip" id="skipBtn" onClick={(e) => { e.stopPropagation(); vao(); }} {...ndDau('splash.boQua')}>{nd('splash.boQua')}</button>
      <div className={`e3-snd chi-loa ${dangPhat ? 'playing' : 'muted'}`} id="nhanAm" aria-hidden="true">
        <svg className="on" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor" fillOpacity=".25" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /></g></svg>
        <svg className="off" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor" fillOpacity=".25" /><path d="M16 9.5l5 5M21 9.5l-5 5" /></g></svg>
      </div>
      <NenManMo />
      <audio ref={amThanh} preload="none" src="/am_thanh/man_dau.mp3" />
      <div className="e3-brand">
        <div className="e3-em"><img src={ndAnh('splash.logo')} alt="" {...ndDau('splash.logo')} /></div>
        <div className="e3-tw" role="img" aria-label={nd('brand.ten')}>{chu('w1')}{chu('w2')}{chu('w3')}</div>
        {/* Áo dịp lễ: bố cục thoáng (chủ quán 25.12) — chỉ logo, tên quán, MỘT lời chúc; ngày thường giữ khẩu hiệu */}
        {tetCo('manMo') ? (dip.ao.chuc && laBangRon(dip.ao.bangRon) ? <BangRon kieu={dip.ao.bangRon} chu={dip.ao.chuc} nenSang={dip.ao.nenSang} phu={{ chu: nd('brand.slogan'), dau: ndDau('brand.slogan') }} {...ndDau(dip.dau('chuc'))} />
          : dip.ao.chuc ? <div className={`tet-chuc${dip.ao.nenSang ? ' nen-sang' : ''}`} {...ndDau(dip.dau('chuc'))}>{dip.ao.chuc}</div> : null) : <>
          <div className="e3-dv" aria-hidden="true"><i /><b /><i /></div>
          <div className="e3-tg khau-hieu" {...ndDau('brand.slogan')}>{nd('brand.slogan')}</div>
        </>}
      </div>
      <div className="e3-prog"><i /></div>
      <div className="e3-veil" />
    </div>
  );
}
