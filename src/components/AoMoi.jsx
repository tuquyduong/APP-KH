// Làm áo mới, ba bước: tên + ngày → hình → xem lại. Chưa lưu gì vào kho nội dung cho tới bước cuối (ảnh thì đã nằm trong kho ảnh).
// Phần làm dở nhớ trên máy của người quản trị: đi sang chỗ vẽ ảnh rồi quay lại, trang có tải lại cũng làm tiếp được.
import { useEffect, useMemo, useState } from 'react';
import { qa } from '../noiDung/aoApp.js';
import { DONG_RIENG, dsAo, ghiAnh, ghiDat, ghiThemAo, lanCua, mauCua, tenMoi, trungNgay } from '../aoApp.js';
import AoXem from './AoXem.jsx';
import { BoHinh, KhoiLenh } from './AoHinh.jsx';
import { ChuyenDong, MauVaBangRon, ONgay, kqNgay } from './AoSua.jsx';

const KHOA_DO = 'qt_ao_moi';
/** Áo đang làm dở: { dong, buoc } hoặc null. */
export function docDo() { try { const x = JSON.parse(localStorage.getItem(KHOA_DO)); return x && x.dong && typeof x.dong.ten === 'string' ? x : null; } catch { return null; } }
export function giuDo(x) { try { localStorage.setItem(KHOA_DO, JSON.stringify(x)); } catch { /* không nhớ được thì làm một mạch */ } }
export function boDo() { try { localStorage.removeItem(KHOA_DO); } catch { /* kho bị chặn: vốn chưa nhớ được */ } }

export default function AoMoi({ gt, ds, hom, y, doiY, thoi, bo, xong, khiTai }) {
  const [dong, datDong] = useState(() => ({ ...DONG_RIENG, che: 'lich', ...(docDo() || { dong: { ten: y.dip || '' } }).dong }));
  const [buoc, datBuoc] = useState(() => (docDo() || {}).buoc || 0);
  useEffect(() => { if (dong.ten || dong.chuc || dong.anhMo) giuDo({ dong, buoc }); }, [dong, buoc]);
  const [xem, datXem] = useState('mo');
  const [ban, datBan] = useState(false);
  const [hoi, datHoi] = useState(false);
  const rieng = (k) => (k === 'dip.ds' ? [dong] : gt(k)); // chỉ áo đang làm, để dùng lại đúng các hàm của màn sửa
  const ao = useMemo(() => dsAo(rieng).find((x) => x.id === 'r0'), [dong]);
  const l = useMemo(() => lanCua(ao, hom), [dong.lap, dong.tu, dong.den, hom]), trung = useMemo(() => trungNgay({ ...ao, id: 'moi' }, ds, l), [l, ds, dong.lap, dong.tu, dong.den]);
  const nhan = (ghi) => datDong((d) => { const g = (k) => (k === 'dip.ds' ? [d] : gt(k)); return ghi(g)[0][1][0]; });
  const dat = (x) => nhan((g) => ghiDat(g, ao, x));
  const o = (k, nhanO, goi, max) => <label className="aq-o">{nhanO}<input value={dong[k]} placeholder={goi} maxLength={max} onChange={(e) => datDong({ ...dong, [k]: e.target.value })} data-o={k} /></label>;
  const du = buoc === 0 ? !!dong.ten.trim() : buoc === 1 ? !!mauCua(ao).a.anhMo : true;
  const toi = () => { if (buoc === 0) doiY({ ...y, dip: dong.ten.trim() }); if (buoc < 2) { datBuoc(buoc + 1); return; } xong(ghiThemAo(gt, { ...dong, ten: tenMoi(dong.ten.trim(), ds) })); };
  return (
    <div id="ao-moi">
      <div className="aq-dau"><button type="button" className="aq-nut trong" onClick={thoi}>‹ {qa('thoi')}</button><b>{dong.ten || qa('aoMoi')}</b>{(dong.ten || dong.anhMo) && <button type="button" className={`aq-nut nn${hoi ? ' do' : ' trong'}`} onClick={() => (hoi ? bo() : datHoi(true))}>{qa(hoi ? 'boLamHoi' : 'boLam')}</button>}</div>
      <div className="aq-buoc">{[0, 1, 2].map((i) => <span key={i} className={i <= buoc ? 'on' : ''}>{qa(`buoc.${i}`)}</span>)}</div>
      {buoc === 0 && <div className="aq-the">{o('ten', qa('tenDip'), qa('tenGoi'), 24)}{o('chuc', qa('chucMo'), qa('chucGoi'), 32)}{o('nho', qa('nhoNha'), '', 24)}<ONgay ao={ao} l={l} trung={trung} hom={hom} doi={dat} /></div>}
      {buoc === 1 && <>
        <div className="aq-the kem"><details open={!mauCua(ao).a.anhMo}><summary>{qa('lenhVe')}</summary><KhoiLenh y={y} doi={doiY} /></details></div>
        <div className="aq-the"><h3>{qa('tai3')}</h3><BoHinh ao={ao} y={y} khiTai={(b) => { datBan(b); khiTai(b); }} khiCo={(anh, nen) => nhan((g) => ghiAnh(g, ao, anh, nen))} /></div>
      </>}
      {buoc === 2 && <div className="aq-cthai"><div className="aq-the x"><AoXem ao={ao} xem={xem} doiXem={datXem} gt={rieng} /></div>
        <div><div className="aq-the"><h3>{dong.ten}</h3><p>{kqNgay(ao, l)[1]}</p><p className="aq-nho">{qa('luuPhu')}</p><MauVaBangRon ao={ao} doi={dat} /></div><ChuyenDong ao={ao} doi={dat} /></div></div>}
      <div className="aq-hang cuoi">{buoc > 0 && <button type="button" className="aq-nut" disabled={ban} onClick={() => datBuoc(buoc - 1)}>{qa('quayLai')}</button>}<button type="button" className="aq-nut hong day" disabled={!du || ban} onClick={toi}>{qa(buoc === 2 ? 'luuVao' : 'tiep')}</button></div>
    </div>
  );
}
