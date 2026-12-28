// Bộ hình của một áo và câu lệnh vẽ (/admin/ao): MỘT bảng dùng cho ba chỗ — trang "Bộ hình và câu lệnh", màn sửa từng áo, bước 2 của Làm áo mới. 3 ảnh phải vẽ, App cắt thành 8 hình.
import { useState } from 'react';
import { duongAnh } from '../noiDung/nd.js';
import { qa, qaDs, tenAo } from '../noiDung/aoApp.js';
import { KHOA_ANH, khoaHinh, mauCua } from '../aoApp.js';
import { nhanAnh } from '../anhAo.js';
import { VUNG_TRONG } from '../tachHinh.js';
import { lenhCaBo, lenhMotAnh } from '../noiDung/cauLenhVe.js';
import { laDoSon, XemKhach, XemMo, XemNha, XemPc } from './AoXem.jsx';

const VE = [['anhMo', '9/16', []], ['anhNgang', '3/2', ['anhLon', 'anhKhach']], ['to', '1', ['anhGoc', 'anhThe', 'anhNha', 'anhKhac']]];
const soCua = (t) => KHOA_ANH.indexOf(t) + 1;
/** Hình thật đang dùng ở một chỗ: chưa có nền màn khách riêng thì màn khách lấy ảnh ngang. */
const hinhCua = (a, t) => a[t] || (t === 'anhKhach' ? a.anhNgang : '');

/** Nút chép: báo ngay trên nút. */
export function NutChep({ chu, lay, lop = '' }) {
  const [tt, datTt] = useState('');
  const chep = async () => {
    let duoc = true;
    try { await navigator.clipboard.writeText(lay()); } catch {
      const o = document.createElement('textarea'); o.value = lay(); document.body.append(o); o.select();
      duoc = document.execCommand('copy'); o.remove();
    }
    datTt(duoc ? 'daChep' : 'chuaChep'); setTimeout(() => datTt(''), 1600);
  };
  return <button type="button" className={`aq-nut ${tt === 'daChep' ? 'xong' : ''} ${lop}`} onClick={chep}>{tt ? qa(tt) : chu}</button>;
}

export function LuoiHinh({ ao }) {
  const { a } = mauCua(ao);
  return <div className="aq-luoi8">{KHOA_ANH.map((t) => { const u = hinhCua(a, t); return <div key={t}><span>{u ? <img src={duongAnh(u)} alt="" /> : qa(laDoSon(ao) ? 'anhThuong' : 'chuaCo')}</span>{soCua(t)}. {qa(`h.${t}`)}</div>; })}</div>;
}

/** `khiCo(anh, nen)` có → được tải ảnh lên (nhận các url mới); không có → chỉ xem. `khoa`: đang bận / không quyền. */
export function BoHinh({ ao, khiCo, khoa, khiTai, y }) {
  const [bao, datBao] = useState({}); // khoá hình → { dat | loi, bien } của lần tải gần nhất
  const [dang, datDang] = useState('');
  const { a } = mauCua(ao);
  const tai = (k) => async (e) => {
    const tep = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!tep || dang) return;
    datDang(k); if (khiTai) khiTai(true);
    try {
      const r = await nhanAnh(k, tep);
      datBao((b) => ({ ...b, [k]: r }));
      if (r.anh && Object.keys(r.anh).length) khiCo(r.anh, r.nen);
    } catch (x) { datBao((b) => ({ ...b, [k]: { loi: 'gui', chu: x.message } })); }
    datDang(''); if (khiTai) khiTai(false);
  };
  const oTai = (k, chu, lop) => <label className={`${lop}${khoa || dang ? ' tat' : ''}`}>{dang === k ? qa('dangXuLy') : chu}<input type="file" accept="image/*" data-tai={k} aria-label={`${chu}: ${qa(`h.${k}`)}`} disabled={khoa || !!dang} onChange={tai(k)} /></label>;
  const loiBao = (k) => { const r = bao[k]; return r ? <p className={`aq-kq ${r.dat ? 'ok' : 'chu'}`} role="status">{r.chu || qa(`anh.${r.dat || r.loi}`, r.bien)}</p> : null; };
  const doiDuoc = (t) => khiCo && !!khoaHinh(ao, t);
  return VE.map(([k, tl, con], i) => {
    const [co, dang2] = qaDs(`co.${k}`), v = VUNG_TRONG[k], daCo = k === 'to' ? a.anhGoc : a[k];
    return (
      <div className="aq-a1" key={k} data-hinh={k}>
        <div className="v" style={{ aspectRatio: tl }}>
          {k === 'to' ? <div className="aq-to4">{con.map((t) => <span key={t}>{a[t] ? <img src={duongAnh(a[t])} alt="" /> : soCua(t)}</span>)}</div> : <>{a[k] && <img src={duongAnh(a[k])} alt="" />}{(!a[k] || !khiCo) && <span className="aq-trong" style={{ left: `${v[0]}%`, top: `${v[1]}%`, width: `${v[2]}%`, height: `${v[3]}%` }}>{qa(k === 'anhMo' ? 'trong' : 'trongNgan')}</span>}</>}
        </div>
        <div>
          <b>{qa('anhSo', { so: i + 1, ten: qa(`h.${k}`) })}</b><div className="aq-co">{co} <small>{dang2}</small></div>
          <ul>{qaDs(`yc.${k}`).map((t) => <li key={t}>{t}</li>)}</ul>
          <div className="aq-hang">{khiCo && (k === 'to' || doiDuoc(k)) && oTai(k, qa(daCo ? 'doiAnh' : 'taiAnh'), 'aq-nut nn')}<NutChep lop="trong nn" chu={qa('chepMot')} lay={() => lenhMotAnh(k, y)} /></div>
          {loiBao(k)}
        </div>
        {con.length > 0 && <div className="aq-con"><p className="aq-nho">{qa(con.length === 2 ? 'tuCat2' : 'tuCat4')}</p>{con.map((t) => (
          <div className="aq-c1" key={t}><span className="ch">{hinhCua(a, t) && <img src={duongAnh(hinhCua(a, t))} alt="" />}</span><span><b><em className="aq-so tinh">{soCua(t)}</em>{qa(`h.${t}`)}</b><small>{qa(`co.${t}`)}</small>{loiBao(t)}</span>{doiDuoc(t) && oTai(t, qa('doi'), 'aq-nut trong nn')}</div>))}</div>}
      </div>
    );
  });
}

/** Câu lệnh tổng hợp: ba ô điền, câu lệnh đổi theo ngay. `y` = { dip, canh, mau, toi }. `coTen`: hiện ô tên dịp (trang Bộ hình). */
export function KhoiLenh({ y, doi, coTen }) {
  const yDu = { ...y, dip: y.dip || qa('dipTrong') };
  const o = (k, nhan, goi, them) => <label className="aq-o">{nhan}<input value={y[k]} placeholder={goi} onChange={(e) => doi({ ...y, [k]: e.target.value })} {...them} /></label>;
  return (
    <>
      {coTen && o('dip', qa('tenDip'), qa('tenGoi'), { maxLength: 24 })}
      {o('canh', qa('canh'), qa('canhGoi'))}
      {o('mau', qa('mauChinh'), qa('mauGoi'))}
      <label className="aq-tich"><input type="checkbox" checked={!!y.toi} onChange={(e) => doi({ ...y, toi: e.target.checked })} />{qa('nenToi')}</label>
      <pre className="aq-lenh" tabIndex={0}>{lenhCaBo(yDu)}</pre>
      <NutChep lop="hong rong" chu={qa('chepBo')} lay={() => lenhCaBo(yDu)} />
      <ol className="aq-cach">{['1', '2', '3', coTen ? '4moi' : '4'].map((x) => <li key={x}>{qa(`cach.${x}`)}</li>)}</ol>
    </>
  );
}

const Ds = ({ k, so }) => { const O = so ? 'ol' : 'ul'; return <O className="aq-ds">{qaDs(k).map((x) => <li key={x}>{x}</li>)}</O>; };
/** Trang "Bộ hình và câu lệnh". */
export default function TrangBoHinh({ ds, y, doiY, moi, khoa, tenDo }) {
  const du = ds.filter((x) => { const { a } = mauCua(x); return a.anhNgang && a.anhLon && a.anhGoc; });
  const [chon, datChon] = useState('noel');
  const ao = du.find((x) => x.id === chon) || du[0];
  return (
    <div className="aq-bohai">
      <div>
        {ao && <div className="aq-the"><h3>{qa('hinhODau')}</h3>
          <label className="aq-o">{qa('xemTheo')}<select value={ao.id} onChange={(e) => datChon(e.target.value)}>{du.map((x) => <option key={x.id} value={x.id}>{tenAo(x)}</option>)}</select></label>
          <div className="aq-bando"><XemMo ao={ao} so /><XemNha ao={ao} so /></div>
          <div className="aq-bando"><div><XemPc ao={ao} so /><p className="aq-nho">{qa('xem.pc')}</p></div><div><XemKhach ao={ao} so /><p className="aq-nho">{qa('h.anhKhach')}</p></div></div>
          <p className="aq-nho">{qa('oDauPhu')}</p></div>}
        {ao && <div className="aq-the"><h3>{qa('ve3')}</h3><BoHinh ao={ao} y={{ ...y, dip: y.dip || qa('dipTrong') }} /></div>}
      </div>
      <div>
        <div className="aq-the kem"><h3>{qa('lenhTieu')}</h3><KhoiLenh y={y} doi={doiY} coTen /><button type="button" className="aq-nut vang rong" disabled={khoa} onClick={moi}>{tenDo ? qa('moiTiep', { ten: tenDo }) : y.dip ? qa('moiTen', { ten: y.dip }) : qa('moi')}</button></div>
        <div className="aq-the"><h3>{qa('chiLam')}</h3><Ds k="chiLamDs" so /><h3>{qa('appLam')}</h3><Ds k="appLamDs" /></div>
      </div>
    </div>
  );
}
