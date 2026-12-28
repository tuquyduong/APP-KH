// Khung xem trước của bảng Áo App (/admin/ao): màn mở, Trang chủ, máy tính, màn khách — vẽ thu nhỏ bằng CHÍNH ảnh, lời chúc, băng rôn, chuyển động của áo. `so` = hiện số thứ tự từng hình (bản đồ "Tám hình nằm ở đâu").
import { useState } from 'react';
import { nd, ndAnh, duongAnh } from '../noiDung/nd.js';
import { qa, qaDs } from '../noiDung/aoApp.js';
import { mauCua } from '../aoApp.js';
import { MAU_AO } from '../dipLe.js';
import AoChay from './AoChay.jsx';
import BangRon, { laBangRon } from './BangRon.jsx';

const nen = (u) => (u ? { backgroundImage: `url("${duongAnh(u)}")` } : undefined);
const Hinh = ({ u, lop }) => (u ? <img className={lop} src={duongAnh(u)} alt="" /> : null);
const So = ({ n, co, cho }) => (co ? <em className={`aq-so ${cho}`}>{n}</em> : null);
const VI_TRI = [4, 30, 52, 74, 92];
/** Hình bay theo kiểu chuyển động của áo (luật thật trên App: dip_tet.css mục 11). */
const Bay = ({ ao, n = 5 }) => {
  const cd = ao.d.cd || 'roi', u = mauCua(ao).a.anhKhac;
  if (cd === 'dung' || (!u && cd !== 'tuyet' && cd !== 'khoi')) return null;
  return <div className={`aq-bay f-${cd}`} aria-hidden="true">{VI_TRI.slice(0, n).map((l, i) => <i key={l} style={{ left: `${l}%`, animationDelay: `${-i * 1.7}s`, ...(cd === 'tuyet' || cd === 'khoi' ? {} : nen(u)) }} />)}</div>;
};
/** Chỗ điền của lời chúc trong bản xem: ngày sale hiện số mẫu. */
const chucXem = (ao) => String(ao.chuc || '').replace('{so}', '3.3');
const Cum = ({ ao }) => {
  const chuc = chucXem(ao), sang = !mauCua(ao).toi;
  return (
    <div className="aq-cum"><img src={ndAnh('splash.logo')} alt="" /><img src={ndAnh('splash.chu')} alt={nd('brand.ten')} />
      {laBangRon(ao.d.bangRon, chuc) ? <BangRon kieu={ao.d.bangRon} chu={chuc} nenSang={sang} phu={{ chu: nd('brand.slogan'), dau: {} }} /> : <b>{chuc}</b>}</div>
  );
};
/** Áo đỏ son (Tết, Tết Dương) có bố cục riêng: logo và lời chúc giữa màn. */
export const laDoSon = (ao) => ao.kieu === 'tet' || (ao.kieu === 'duongLich' && !ao.hinh);
const lopNen = (ao) => `${mauCua(ao).toi ? ' toi' : ''}${laDoSon(ao) || (ao.kieu === 'rieng' && !ao.d.cd) ? ' tet' : ''}`; // áo quán thêm từ trước (chưa có `cd`) cũng theo bố cục cũ
export const XemMo = ({ ao, so }) => { const a = mauCua(ao).a; return <div className={`aq-mm${lopNen(ao)}`} data-dip-mau={ao.d.mau} style={nen(a.anhMo)}>{!so && <Bay ao={ao} />}<Cum ao={ao} /><So n={1} co={so} cho="duoi" /></div>; };
export const XemPc = ({ ao, so }) => { const a = mauCua(ao).a; return <div className={`aq-mm pc${lopNen(ao)}${ao.d.giua ? ' giua' : ''}`} data-dip-mau={ao.d.mau} style={nen(a.anhNgang)}>{!so && <Bay ao={ao} />}<Cum ao={ao} /><So n={2} co={so} cho="duoi" /></div>; };
export const XemKhach = ({ ao, so }) => { const a = mauCua(ao).a; return <div className={`aq-mm pc mk${lopNen(ao)}${ao.d.giua ? ' giua' : ''}`} data-dip-mau={ao.d.mau} style={nen(a.anhKhach || a.anhNgang)}>{!so && <Bay ao={ao} />}<Cum ao={ao} /><So n={4} co={so} cho="duoi" /></div>; };
const XemThucDon = ({ ao }) => <div className="aq-mk2"><Hinh u={mauCua(ao).a.anhGoc} lop="goc" /><h5>{qa('khach.tieu')}</h5><div>{qaDs('khach.mon').map((t) => <span key={t}><u />{t}</span>)}</div></div>;
const NUT = [['#E9A24B', 'anhNha', 7], ['#4F9E68'], ['#D9CBB5'], ['#D9553F'], ['#3B63A8', 'anhKhac', 8]];
export const XemNha = ({ ao, so }) => {
  const a = mauCua(ao).a, dong = so || ao.d.cd === 'dung', mau = MAU_AO.includes(ao.d.mau) ? ao.d.mau : 'do';
  return (
    <div className={`aq-tc m-${mau}`}>
      {!so && <Bay ao={ao} n={4} />}
      <Hinh u={a.anhGoc} lop={`goc${dong ? '' : ' du'}`} /><So n={5} co={so} cho="goc5" />
      <h4>{qa('nha.chao')}</h4><div className="ch">{chucXem(ao)}</div>
      <div className="hv">{qa('nha.the')}<Hinh u={a.anhThe} /><So n={6} co={so} cho="trai" /></div>
      <div className="lon"><Hinh u={a.anhLon} /><div><p>{qa('nha.hoi')}</p><i>{qa('nha.xem')}</i></div><So n={3} co={so} cho="phai" /></div>
      <div className="tb">{qaDs('nha.tab').map((t, i) => <span key={t}><u style={{ background: NUT[i][0] }}><Hinh u={NUT[i][1] && a[NUT[i][1]]} lop={dong ? '' : 'lac'} /><So n={NUT[i][2]} co={so && NUT[i][1]} cho="tren" /></u>{t}</span>)}</div>
    </div>
  );
};

export function Chon({ ds, v, doi, nhan, lop = '' }) {
  return <div className={`aq-seg ${lop}`} role="group" aria-label={nhan}>{ds.map(([x, t]) => <button type="button" key={x} aria-pressed={v === x} onClick={() => doi(x)}>{t}</button>)}</div>;
}
/** `gt`: bộ đọc giá trị đang sửa, cho nút "Xem chạy thật". */
export default function AoXem({ ao, xem, doiXem, gt }) {
  const [chay, datChay] = useState(false);
  const a = mauCua(ao).a, co2 = a.anhNgang, thieu = <p className="aq-nho aq-thieu">{qa('xem.thieu2')}</p>;
  return (
    <>
      {a.anhMo && <button type="button" className="aq-nut hong rong chay" onClick={() => datChay(true)}>{qa('chay')}</button>}
      {chay && <AoChay gt={gt} ao={ao} dong={() => datChay(false)} />}
      <Chon nhan={qa('ten')} v={xem} doi={doiXem} ds={['mo', 'nha', 'pc', 'khach'].map((x) => [x, qa(`xem.${x}`)])} />
      {xem === 'mo' && <div className="aq-khung">{a.anhMo ? <XemMo ao={ao} /> : <p className="aq-nho aq-thieu">{qa('xem.thieu1')}</p>}</div>}
      {xem === 'nha' && <><div className="aq-khung"><XemNha ao={ao} /></div><p className="aq-nho">{qa('xem.banner')}</p></>}
      {xem === 'pc' && (co2 ? <div className="aq-khung r"><XemPc ao={ao} /></div> : thieu)}
      {xem === 'khach' && (co2 || a.anhKhach ? <div className="aq-khung r"><XemKhach ao={ao} /><p className="aq-nho">{qa('xem.khach1')}</p><XemThucDon ao={ao} /><p className="aq-nho">{qa('xem.khach2')}</p><p className="aq-nho">{qa('xem.khachGhi')}</p></div> : thieu)}
    </>
  );
}
