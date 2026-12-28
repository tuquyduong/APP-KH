// Khung "Xem chạy thật" (/admin/ao): mở đúng App khách, mặc áo đang sửa, chạy từ màn mở vào Trang chủ. Chỉ để xem: khung không nhận chạm, nên không đặt đơn hay đăng xuất nhầm trên máy đang cầm. Cách App nhận áo: src/xemAo.js.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { qa } from '../noiDung/aoApp.js';
import { giaTriXem } from '../aoApp.js';
import { MUC, laKhoaAo } from '../khoAo.js';
import { batSua, dangSua } from '../noiDung/khoNoiDung.js';
import { Chon } from './AoXem.jsx';

const CO = { dt: [390, 844], pc: [1280, 800] };
const THANH = 60, LE = 12; // chiều cao thanh trên, lề quanh khung (px)
const MAY_NHO = 600; // dưới bề rộng này khung điện thoại phủ kín màn, đúng cỡ máy đang cầm

export default function AoChay({ gt, ao, dong }) {
  const [may, datMay] = useState('dt');
  const [lan, datLan] = useState(0);
  const [man, datMan] = useState(() => [window.innerWidth, window.innerHeight]);
  useState(() => dangSua() && batSua(false)); // khung dùng chung phiên của tab: còn Chế độ sửa thì App trong khung hiện thanh sửa thay vì áo
  window.__aoXem = giaTriXem(gt, ao, [...MUC.keys()].filter(laKhoaAo));
  useEffect(() => {
    const cu = document.activeElement, esc = (e) => { if (e.key === 'Escape') dong(); }, doi = () => datMan([window.innerWidth, window.innerHeight]);
    document.addEventListener('keydown', esc); window.addEventListener('resize', doi);
    return () => { document.removeEventListener('keydown', esc); window.removeEventListener('resize', doi); delete window.__aoXem; if (cu && cu.focus) cu.focus(); };
  }, []);
  const kin = may === 'dt' && man[0] < MAY_NHO, [w, h] = kin ? [man[0], man[1] - THANH] : CO[may];
  const tl = kin ? 1 : Math.min(1, (man[0] - LE * 2) / w, (man[1] - THANH - LE * 2) / h);
  const giam = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return createPortal(
    <div className="aq aq-chay" id="ao-chay" role="dialog" aria-modal="true" aria-label={qa('chay')}>
      <div className="aq-chay-t"><button type="button" className="aq-nut trong" autoFocus onClick={dong}>{qa('chay.dong')}</button>
        <Chon nhan={qa('chay')} v={may} doi={datMay} ds={['dt', 'pc'].map((x) => [x, qa(`chay.${x}`)])} />
        <button type="button" className="aq-nut trong" onClick={() => datLan(lan + 1)}>{qa('chay.lai')}</button></div>
      {giam && <p className="aq-nho">{qa('chay.giam')}</p>}
      <div className="aq-chay-k" style={{ width: w * tl, height: h * tl }}><iframe inert key={`${may}${lan}`} src="/" title={qa('chay')} style={{ width: w, height: h, transform: `scale(${tl})` }} /></div>
    </div>, document.body);
}
