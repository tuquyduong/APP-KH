// Màn một áo của bảng Áo App (/admin/ao): xem trước · mẫu hình · ngày mặc · lời chúc · chuyển động · các hình · việc khác. Mọi thay đổi đi qua `ghi([[khoá, giá trị], …])` của trang (tự lưu nháp).
import { useEffect, useRef, useState } from 'react';
import { duongAnh } from '../noiDung/nd.js';
import { dinhDangNgay } from '../dinhDang.js';
import { qa, qaDs, tenAo } from '../noiDung/aoApp.js';
import { BANG_RON, CD_DIP, LAP_DIP, MAU_AO, TRUOC_TOI_DA, congNgay, doiNgay } from '../dipLe.js';
import { ghiAnh, ghiBat, ghiChonMau, ghiChu, ghiDat, ghiThemMau, mauCua, tuTinh } from '../aoApp.js';
import AoXem, { Chon } from './AoXem.jsx';
import { BANG_RON_TOI_DA } from './BangRon.jsx';
import { BoHinh, LuoiHinh } from './AoHinh.jsx';

const NGAY = /^\d{4}-\d{2}-\d{2}$/, NAM_DAU = '2020';
export const Gat = ({ ao, khoa, doi }) => <button type="button" className="aq-gat" role="switch" aria-checked={ao.bat} aria-label={qa('gat', { ten: tenAo(ao) })} disabled={khoa} onClick={doi}><i /></button>;
/** Ngày cuối của "một tháng" kể từ `tu`: 10/01 → 09/02; ngày 31 → hết tháng sau nếu tháng sau ngắn hơn. */
export function hetThang(tu) {
  const [y, m, d] = tu.split('-').map(Number), nam = m === 12 ? y + 1 : y, thang = m === 12 ? 1 : m + 1;
  const dau = `${nam}-${String(thang).padStart(2, '0')}-01`, cuoi = congNgay(congNgay(dau, 31).slice(0, 8) + '01', -1);
  const cung = `${dau.slice(0, 8)}${String(d).padStart(2, '0')}`;
  return cung > cuoi ? cuoi : congNgay(cung, -1);
}
const khoang = (l) => (l.so === 1 ? dinhDangNgay(l.tu) : qa('khoang', { tu: dinhDangNgay(l.tu), den: dinhDangNgay(l.den) }));
/** Câu kết quả dưới ô ngày: [kiểu, chữ]. */
export function kqNgay(ao, l) {
  if (!ao.bat) return ['', qa('kq.tat')];
  if (!tuTinh(ao) && (!NGAY.test(ao.d.tu) || !NGAY.test(ao.d.den))) return ['chu', qa('kq.chon')];
  if (!tuTinh(ao) && ao.d.den < ao.d.tu) return ['chu', qa('kq.nguoc')];
  if (!l) return ['chu', qa('kq.qua')];
  return ['ok', qa(l.con <= 0 ? 'kq.dang' : l.con === 1 ? 'kq.mai' : 'kq.con', { con: l.con, so: l.so, ngay: khoang(l) })];
}

/**
 * Một ô ngày. Gõ bằng bàn phím hay quay bánh xe thì ô đi qua nhiều ngày trung gian (28 → "2" rồi "28"): mọi lần đổi đều tính từ khoảng ngày LÚC VÀO Ô (`goc`), nên ô kia không bị kéo theo ngày trung gian.
 * Chưa thành ngày (năm chưa đủ bốn số, ô trống) thì chưa lưu; rời ô mà chưa xong thì về ngày cũ.
 */
function OMotNgay({ nhan, dau, d, doi, khoa }) {
  const [go, datGo] = useState(null), goc = useRef(null);
  const sua = (x) => { if (!goc.current) goc.current = { tu: d.tu || '', den: d.den || '' }; if (NGAY.test(x) && x >= NAM_DAU) { datGo(null); doi(doiNgay(goc.current, { [dau]: x })); } else datGo(x); };
  return <label className="aq-o">{nhan}<input type="date" value={go === null ? d[dau] || '' : go} disabled={khoa} onFocus={() => { goc.current = { tu: d.tu || '', den: d.den || '' }; }} onBlur={() => { goc.current = null; datGo(null); }} onChange={(e) => sua(e.target.value)} /></label>;
}
/** Ngày mặc. `doi({ tu, den, lap, truoc, uu })`; `trung` = các áo trùng ngày. */
export function ONgay({ ao, l, trung, hom, doi, khoa }) {
  const { d } = ao, [kieu, chu] = kqNgay(ao, l), tu = NGAY.test(d.tu) ? d.tu : congNgay(hom, 1);
  return (
    <>
      {tuTinh(ao) ? <>
        <p className="aq-nho">{qa('tuTinh', { ngay: ao.kieu === 'tet' ? qa('ngayTet') : ao.ngay })}</p>
        {ao.kieu !== 'tet' && <label className="aq-o">{qa('macSom')}<select value={Number.isInteger(d.truoc) ? d.truoc : d.lap === 'cn' ? 1 : 0} disabled={khoa} onChange={(e) => doi({ truoc: e.target.value })}>{Array.from({ length: TRUOC_TOI_DA + 1 }, (_, i) => <option key={i} value={i}>{i ? qa('soNgay', { so: i }) : qa('dungNgay')}</option>)}</select></label>}
      </> : <>
        <div className="aq-ng">
          <OMotNgay nhan={qa('tuNgay')} dau="tu" d={d} khoa={khoa} doi={doi} />
          <OMotNgay nhan={qa('denNgay')} dau="den" d={d} khoa={khoa} doi={doi} />
        </div>
        <div className="aq-hang"><button type="button" className="aq-nut" disabled={khoa} onClick={() => doi({ tu, den: congNgay(tu, 6) })}>{qa('motTuan')}</button><button type="button" className="aq-nut" disabled={khoa} onClick={() => doi({ tu, den: hetThang(tu) })}>{qa('motThang')}</button></div>
        <label className="aq-o tren">{qa('lap')}<select value={d.lap} disabled={khoa} onChange={(e) => doi({ lap: e.target.value })}>{LAP_DIP.map((x) => <option key={x} value={x}>{qa(`lap.${x}`)}</option>)}</select></label>
      </>}
      <p className={`aq-kq ${kieu}`} data-kq>{chu}</p>
      {trung.length > 0 && <p className="aq-nho" data-trung>{qa('trung', { ds: trung.map(tenAo).join(', ') })} {qa(d.uu ? 'trungUu' : 'trungNgan')} {ao.sua.ngay && <button type="button" className="aq-nut trong nn" disabled={khoa} onClick={() => doi({ uu: d.uu ? '' : '1' })}>{qa(d.uu ? 'boUu' : 'uuTien')}</button>}</p>}
    </>
  );
}

/** Ô chữ: gõ tới đâu lưu tới đó; chữ sai luật (quá dài, mất chỗ điền) thì giữ trên màn và nói rõ là chưa lưu. `kiem(v)` → '' hoặc câu báo. */
export function OChu({ nhan, v, doi, kiem, khoa, ...them }) {
  const [go, datGo] = useState(null); // chữ đang gõ mà chưa lưu được
  useEffect(() => { datGo(null); }, [v]);
  const loi = go === null ? '' : kiem(go);
  return <label className="aq-o">{nhan}<input value={go === null ? v : go} disabled={khoa} onChange={(e) => { const x = e.target.value; if (kiem(x)) datGo(x); else { datGo(null); doi(x); } }} {...them} />{loi && <span className="aq-kq chu">{loi}</span>}</label>;
}

export function MauVaBangRon({ ao, doi, khoa }) {
  if (!ao.sua.mau) return null;
  return (
    <>
      <div className="aq-l">{qa('kieuChuc')}</div>
      <Chon nhan={qa('kieuChuc')} v={ao.d.bangRon || ''} doi={(x) => !khoa && doi({ bangRon: x || (ao.kieu === 'rieng' ? '' : 'khong') })} ds={['', ...BANG_RON].map((x) => [x, qa(`br.${x}`)])} />
      {ao.d.bangRon && String(ao.chuc).length > BANG_RON_TOI_DA && <p className="aq-kq chu">{qa('bangRonDai', { so: BANG_RON_TOI_DA })}</p>}
      <div className="aq-l">{qa('mauAo')}</div>
      <div className="aq-mau" role="group" aria-label={qa('mauAo')}>{MAU_AO.map((x) => <button type="button" key={x} className={`m-${x}`} aria-pressed={ao.d.mau === x} aria-label={qa(`mau.${x}`)} title={qa(`mau.${x}`)} disabled={khoa} onClick={() => doi({ mau: x })} />)}</div>
    </>
  );
}
export function ChuyenDong({ ao, doi, khoa }) {
  return (
    <div className="aq-the"><h3>{qa('chuyenDong')}</h3>
      <div className="aq-cds">{CD_DIP.map((x) => { const [t, g] = qaDs(`cd.${x}`); return <button type="button" key={x} data-cd={x} aria-pressed={(ao.d.cd || 'roi') === x} disabled={khoa} onClick={() => doi({ cd: x })}><b>{t}</b>{g && <small>{g}</small>}</button>; })}</div>
      <p className="aq-nho">{qa('cdGhi')}</p></div>
  );
}
const tenMau = (ao, i) => (ao.kieu === 'duongLich' ? qa(`mau.duongLich.${i}`) : ao.mau[i].ten || qa('mauGoc'));

export default function AoSua({ ao, gt, ghi, kiemChu, l, trung, hom, khoa, ve, hoiXoa, macNgay, nhanBan, moBo, khiTai, y }) {
  const [xem, datXem] = useState('mo');
  const [mo, datMo] = useState(false);
  const dat = (x) => ghi(ghiDat(gt, ao, x));
  const chu = (truong) => (v) => ghi(ghiChu(gt, ao, truong, v));
  const kiem = (truong) => (v) => kiemChu(ghiChu(gt, ao, truong, v));
  const themMau = () => { ghi(ghiThemMau(gt, ao, qa('mauThu', { so: ao.mau.length + 1 }))); datMo(true); };
  const rieng = ao.kieu === 'rieng', maxChuc = rieng ? { maxLength: 32 } : {}, maxNho = rieng ? { maxLength: 24 } : {};
  return (
    <>
      <div className="aq-dau"><button type="button" className="aq-nut trong ve" onClick={ve}>{qa('veLich')}</button><b>{tenAo(ao)}</b><Gat ao={ao} khoa={khoa} doi={() => ghi(ghiBat(gt, ao, !ao.bat))} /></div>
      <div className="aq-cthai">
        <div className="aq-the x"><AoXem ao={ao} xem={xem} doiXem={datXem} gt={gt} /></div>
        <div>
          {(ao.mau.length > 1 || ao.sua.themMau) && <div className="aq-the"><h3>{qa('mauHinh')}</h3>
            <div className="aq-hinhs">
              {ao.mau.map((m, i) => <button type="button" key={i} data-mau={i} aria-pressed={ao.hinh === i} disabled={khoa} onClick={() => ghi(ghiChonMau(gt, ao, i))}>{m.a.anhMo ? <img src={duongAnh(m.a.anhMo)} alt="" /> : <span>?</span>}{tenMau(ao, i)}</button>)}
              {ao.sua.themMau && <button type="button" data-them-mau disabled={khoa} onClick={themMau}><span>+</span>{qa('themMau')}</button>}
            </div>
            {ao.kieu === 'san' && ao.hinh > 0 && <>{!mauCua(ao).a.anhMo && <p className="aq-kq chu">{qa('mauTrong')}</p>}<button type="button" className="aq-nut trong nn" disabled={khoa} onClick={() => hoiXoa('mau')}>{qa('xoaMau')}</button></>}
            {ao.kieu === 'duongLich' && !ao.hinh && <p className="aq-nho">{qa('mauTet')}</p>}</div>}
          <div className="aq-the"><h3>{qa('ngayMac')}</h3><ONgay ao={ao} l={l} trung={trung} hom={hom} doi={dat} khoa={khoa} /></div>
          <div className="aq-the"><h3>{qa('loiChuc')}</h3>
            {rieng && <OChu nhan={qa('tenDip')} v={ao.ten} doi={chu('ten')} kiem={kiem('ten')} khoa={khoa} maxLength={24} />}
            <OChu nhan={qa('chucMo')} v={ao.chuc} doi={chu('chuc')} kiem={kiem('chuc')} khoa={khoa} {...maxChuc} />
            <OChu nhan={qa(ao.kieu === 'tet' || ao.kieu === 'duongLich' ? 'chaoNha' : 'nhoNha')} v={ao.nho} doi={chu('nho')} kiem={kiem('nho')} khoa={khoa} {...maxNho} />
            <MauVaBangRon ao={ao} doi={dat} khoa={khoa} /></div>
          {ao.sua.cd && <ChuyenDong ao={ao} doi={(x) => { dat(x); if (xem === 'pc') datXem('mo'); }} khoa={khoa} />}
          <div className="aq-the"><h3>{qa('cacHinh')}</h3><LuoiHinh ao={ao} />
            <details open={mo} onToggle={(e) => datMo(e.currentTarget.open)}><summary>{qa('doiHinh')}</summary>
              <BoHinh key={`${ao.id}.${ao.hinh}`} ao={ao} khoa={khoa} khiTai={khiTai} y={y} khiCo={(anh, nen) => ghi((g) => ghiAnh(g, ao, anh, nen))} />
              <button type="button" className="aq-nut rong" onClick={moBo}>{qa('moLenh')}</button></details></div>
          <div className="aq-the"><details><summary>{qa('viecKhac')}</summary><div className="aq-hang">
            <button type="button" className="aq-nut" disabled={khoa || !mauCua(ao).a.anhMo} onClick={macNgay}>{qa('macNgay')}</button>
            <button type="button" className="aq-nut" disabled={khoa} onClick={nhanBan}>{qa('nhanBan')}</button>
            {rieng && <button type="button" className="aq-nut do" disabled={khoa} onClick={() => hoiXoa('ao')}>{qa('xoaAo')}</button>}</div></details></div>
        </div>
      </div>
    </>
  );
}
