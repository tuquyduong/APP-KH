// Bảng điều khiển Áo App — /admin/ao (KH-DIP-4, chủ quán duyệt bản bấm thử 28.12.2026 12:46). QuanTri.jsx dựng trang này sau khi đã đăng nhập quản trị.
//   Trái (điện thoại: màn đầu): khách đang thấy gì, áo nào thiếu ngày / thiếu ảnh, lịch áo có nút gạt, làm áo mới · Phải: màn một áo (AoSua.jsx) hoặc làm áo mới (AoMoi.jsx) · Mục thứ hai: bộ hình + câu lệnh (AoHinh.jsx).
//   Mọi thay đổi tự lưu NHÁP (khoAo.js); "Đăng cho khách" dùng chung nút và luật hẹn giờ của trang quản trị (DangNoiDung.jsx).
import { useEffect, useMemo, useRef, useState } from 'react';
import { duongAnh, hopLe, ndAnh } from '../noiDung/nd.js';
import { bayGio } from '../bayGio.js';
import { dinhDangNgay } from '../dinhDang.js';
import { coQuyen, dangNoiDung, hoiBanMoi } from '../noiDung/khoNoiDung.js';

import { qa, tenAo } from '../noiDung/aoApp.js';
import { gioDeDoc } from '../noiDung/quanTri.js';
import { KHOA_ANH, aoHomNay, aoMacNgay, dsAo, ghiBat, ghiMacNgay, ghiNhanBan, ghiXoaAo, ghiXoaMau, lanCua, mauCua, tenMoi, trungNgay } from '../aoApp.js';
import { MUC, dungKhoAo, laKhoaAo } from '../khoAo.js';
import { giaTriChay, hienGiaTri } from '../components/CheDoSuaBang.jsx';
import DangNoiDung, { DanhSachHen, cauXong, chuLayLai, chuMat, gopCau, lichCuaKhoa } from '../components/DangNoiDung.jsx';
import AoSua, { Gat } from '../components/AoSua.jsx';
import AoMoi, { boDo, docDo, giuDo } from '../components/AoMoi.jsx';
import TrangBoHinh from '../components/AoHinh.jsx';
import { Chon } from '../components/AoXem.jsx';
import '../giaoDien/quan_tri_ao.css';

const RONG = 900; // từ bề rộng này hai cột hiện cùng lúc
const SAP_TOI = 6;
const con = (l) => (l.con <= 0 ? qa('con.dang') : l.con === 1 ? qa('con.mai') : qa('con.ngay', { so: l.con }));
const gon = (n) => dinhDangNgay(n).slice(0, 5);
const ngayChu = (l) => (!l ? qa('chuaNgay') : l.so === 1 ? gon(l.tu) : `${gon(l.tu)} → ${gon(l.den)}`);
const bia = (ao) => duongAnh(mauCua(ao).a.anhMo || '') || ndAnh('splash.logo');

/** Mỗi nháp về áo thành một câu cho hộp "Đăng cho khách?". `cu`, `moi`: áo theo bản đang chạy / theo nháp. */
function cauNhap(k, gtMoi, cu, moi) {
  const v = gtMoi(k), chay = giaTriChay(MUC.get(k)), m = /^(hien\.)?dip\.(\w+)(?:\.(\w+))?$/.exec(k) || [];
  if (k === 'dip.ds') {
    const ra = [], A = cu.filter((x) => x.kieu === 'rieng'), B = moi.filter((x) => x.kieu === 'rieng'), con2 = [...A], conTen = new Set(B.map((x) => x.ten)), moiTen = new Set(A.map((x) => x.ten));
    for (const b of B) {
      const cung = (f) => con2.findIndex(f), i0 = cung((a) => a.ten === b.ten), i = i0 >= 0 || moiTen.has(b.ten) ? i0 : cung((a) => !conTen.has(a.ten) && a.mau[0].a.anhMo && a.mau[0].a.anhMo === b.mau[0].a.anhMo), a = i >= 0 ? con2.splice(i, 1)[0] : null;
      if (!a) { ra.push(qa('mt.them', { ten: tenAo(b), ngay: b.d.tu && b.d.den ? qa('mt.moc', { tu: gon(b.d.tu), den: gon(b.d.den) }) : qa('chuaNgay').toLowerCase() })); continue; }
      const y = [['ngay', ['tu', 'den', 'lap', 'uu']], ['chu', ['chuc', 'nho', 'bangRon']], ['bat', ['che']], ['ten', ['ten']], ['khac', ['mau', 'cd', 'nen']]].filter(([, t]) => t.some((x) => a.d[x] !== b.d[x])).map(([t]) => t);
      if (KHOA_ANH.some((t) => a.mau[0].a[t] !== b.mau[0].a[t])) y.push('hinh');
      if (y.length) ra.push(qa('mt.sua', { ten: tenAo(b), y: y.map((t) => qa(`mt.y.${t}`)).join(', ') }));
    }
    return [...ra, ...con2.map((a) => qa('mt.xoa', { ten: tenAo(a) }))];
  }
  if (k === 'dip.macNgay' || k === 'dip.tet.batNgay') { const x = moi.find((a) => a.d.che === 'bat'); return [x ? qa('mt.ngay', { ten: tenAo(x) }) : qa('mt.lich')]; }
  const ao = moi.find((x) => x.id === m[2]);
  if (!ao || (m[1] && m[3])) return [`${MUC.get(k).ten}`];
  const ten = tenAo(ao);
  if (m[1]) return [qa(v === false ? 'mt.tat' : 'mt.bat', { ten })];
  if (m[3] === 'dat') {
    const o = v[0] || {}, g = chay[0] || {}, y = [], khac = (...t) => t.some((x) => (o[x] || '') !== (g[x] || ''));
    if (khac('tu', 'den', 'lap') && o.tu) y.push(qa('mt.moc', { tu: gon(o.tu), den: gon(o.den) }));
    if (khac('truoc') && o.truoc) y.push(qa('mt.som', { so: o.truoc }));
    if (khac('uu') && o.uu) y.push(qa('mt.uu'));
    if (khac('hinh')) y.push(qa('mt.hinh', { so: Number(o.hinh || 0) + 1 }));
    if (khac('cd') && o.cd) y.push(qa('mt.cd', { ten: qa(`cd.${o.cd}`).split('|')[0].toLowerCase() }));
    if (khac('bangRon')) y.push(qa(`br.${o.bangRon === 'khong' ? '' : o.bangRon || ''}`).toLowerCase());
    if (khac('mau') && o.mau) y.push(qa('mt.mauAo', { ten: qa(`mau.${o.mau}`).toLowerCase() }));
    return [qa('mt.dat', { ten, y: y.join(', ') || qa('mt.goc') })];
  }
  if (m[3] === 'hoGuom') return [qa('mt.dat', { ten, y: qa(`mau.duongLich.${v ? 1 : 0}`) })];
  if (m[3] === 'mauThem') return [qa('mt.mau', { ten })];
  if (m[3] === 'chuc') return [qa('mt.chuc', { ten, v })];
  if (m[3] === 'nho' || m[3] === 'chao') return [qa('mt.nho', { ten, v })];
  if (KHOA_ANH.includes(m[3])) return [qa('mt.anh', { ten, hinh: qa(`h.${m[3]}`).toLowerCase() })];
  return [`${MUC.get(k).ten}`];
}

/** Hộp hỏi: chạm ngoài hoặc Esc là đóng; tiêu điểm vào hộp khi mở, về nút cũ khi đóng. */
function Hop({ ten, dong, children }) {
  const o = useRef(null);
  useEffect(() => {
    const cu = document.activeElement, esc = (e) => { if (e.key === 'Escape') dong(); };
    o.current.focus(); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('keydown', esc); if (cu && cu.focus) cu.focus(); };
  }, []);
  return <div className="aq-phu" onClick={(e) => { if (e.target === e.currentTarget) dong(); }}><div className="aq-hop" role="dialog" aria-modal="true" aria-label={ten} tabIndex={-1} ref={o}><h3>{ten}</h3>{children}</div></div>;
}

export default function QuanTriAo() {
  const kho = dungKhoAo((k) => { datTb(qa('luuTrung')); if (k.includes('dip.ds') && nho.moi) giuDo(nho.moi); nho.moi = null; }), { gt, tam, nhap } = kho;
  const [tab, datTab] = useState('lich');
  const [chon, datChon] = useState(() => new URLSearchParams(location.search).get('ao') || ''); // id áo đang mở; 'moi' = làm áo mới
  const [loc, datLoc] = useState('sap');
  const [hop, datHop] = useState(null); // 'dang' | 'bo' | 'mac' | { xoa: 'ao' | 'mau' }
  const [y, datY] = useState({ dip: '', canh: '', mau: '', toi: false });
  const [tb, datTb] = useState('');
  const [ban, datBan] = useState(false); // đang tải ảnh / đang gửi
  const [hong, datHong] = useState('');
  const goc = useRef(null), nho = useRef({}).current;
  const hom = String(bayGio()).slice(0, 10), khoa = !coQuyen('nd_sua'), rong = typeof matchMedia === 'function' && matchMedia(`(min-width:${RONG}px)`).matches;
  const bao = (t) => { datTb(t); }, ghi = (g) => { const duoc = kho.ghi(g); if (!duoc) bao(qa('saiLuat')); return duoc; };
  useEffect(() => { if (!tb) return undefined; const h = setTimeout(() => datTb(''), 3200); return () => clearTimeout(h); }, [tb]);
  const taiDau = () => { datHong(''); kho.tai().then(() => { const c = chuLayLai(kho.docCuoi()); if (c) bao(c); }, (e) => datHong(e.message)); };
  useEffect(() => { document.title = qa('tieuDe'); taiDau(); }, []);
  useEffect(() => { if (!('dip.ds' in tam)) nho.moi = null; }, [tam]); // áo mới đã lên kho: thôi giữ bản làm dở

  const ds = useMemo(() => (nhap ? dsAo(gt) : []), [nhap, tam]);
  /** Lần mặc tới của một áo, nhớ theo ngày của nó (tính 23 áo × 14 tháng mỗi lần gõ phím thì chậm). */
  const lan = (ao) => { const { d } = ao, k = [ao.kieu === 'rieng' ? '' : ao.ma, d.lap, d.tu, d.den, d.truoc, hom].join('|'); if (!(k in nho)) nho[k] = lanCua(ao, hom); return nho[k]; };
  /** Áo trùng ngày trong một năm, nhớ theo ngày của mọi áo đang bật. */
  const trung = (ao) => { const k = JSON.stringify([ao.id, ...ds.filter((x) => x.bat || x === ao).map((x) => [x.id, x.d.lap, x.d.tu, x.d.den, x.d.truoc])]); if (nho.trungK !== k) { nho.trungK = k; nho.trungV = trungNgay(ao, ds, lan(ao)).map((x) => x.id); } return nho.trungV.map((id) => ds.find((x) => x.id === id)); };
  if (!nhap) return <div className="aq" id="qt-ao"><div className="aq-o2">{hong ? <><p className="aq-kq chu">{hong}</p><button type="button" className="aq-nut" onClick={taiDau}>{qa('taiLai')}</button></> : <p className="aq-nho">{qa('dangTai')}</p>}</div></div>;

  const xep = [...ds].sort((a, b) => ((lan(a) || {}).tu || '9').localeCompare((lan(b) || {}).tu || '9'));
  const gtChay = (k) => giaTriChay(MUC.get(k)), dsChay = dsAo(gtChay);
  const nay = aoHomNay(gt, hom), nayChay = aoHomNay(gtChay, hom), giu = aoMacNgay(gt), tiep = xep.find((x) => x.bat && lan(x) && lan(x).con > 0);
  const mo = (id) => { datChon(id); if (!rong && goc.current) goc.current.scrollTo(0, 0); };
  const ao = ds.find((x) => x.id === chon) || (chon !== 'moi' && rong ? tiep || xep[0] : null), dangMoi = chon === 'moi';
  const kiemChu = (g) => { const [k, v] = g[0], m = MUC.get(k); if (hopLe(m, v)) return ''; return m.toiDa && String(v).length > m.toiDa ? qa('chuDai', { so: m.toiDa }) : qa('chuSai', { ds: (m.bien || []).map((b) => `{${b}}`).join(' ') }); };

  const cho = Object.keys({ ...nhap, ...tam }).filter((k) => MUC.has(k)), choAo = cho.filter(laKhoaAo), choKhac = cho.filter((k) => !laKhoaAo(k)), chuaXong = Object.keys(tam).length > 0;
  const cau = hop === 'dang' || hop === 'bo' ? [...new Set(choAo.flatMap((k) => cauNhap(k, gt, dsChay, ds)))] : [];
  const dang = async ({ luc, giu: rieng }) => {
    datBan(true);
    let duoc = false, chu = '', r = {};
    try { r = await dangNoiDung({ soBan: kho.soBan(), luc, giu: rieng }); await hoiBanMoi(); chu = cauXong(r); duoc = true; datHop(null); } catch (e) { r = e; chu = e.message; }
    await kho.tai().catch(() => {});
    bao(gopCau(chu, chuMat(r), duoc ? '' : chuLayLai(kho.docCuoi()))); datBan(false);
    return duoc;
  };
  const thieu = ds.filter((x) => x.bat && !(x.kieu !== 'rieng' && x.d.lap !== '1') && (!x.d.tu || !x.d.den)), thieuAnh = ds.filter((x) => x.kieu === 'rieng' && x.bat && !mauCua(x).a.anhMo);
  const hien = loc === 'tat' ? xep.filter((x) => !x.bat) : loc === 'ca' ? xep : xep.filter((x) => x.bat && lan(x)).slice(0, SAP_TOI);

  const do_ = docDo(), lich = lichCuaKhoa(kho.lich), coHen = choAo.filter((k) => lich[k]), luc = coHen.map((k) => lich[k]).sort()[0];
  const lamHen = async (f, chu) => { datBan(true); try { await f(); bao(chu); } catch (e) { bao(e.message); } await kho.tai().catch(() => {}); datBan(false); };
  const danhSach = (
    <div className="aq-o2" id="ao-ds">
      <DanhSachHen lich={kho.lich} nhap={nhap} lam={lamHen} khoa={ban} />
      <div className="aq-the"><div className="aq-nay"><span className="h">{nayChay ? <img src={bia(nayChay)} alt="" /> : <img className="logo" src={ndAnh('splash.logo')} alt="" />}</span><div>
        <span className="aq-nho">{qa('nay.nhan')}</span><strong>{nayChay ? tenAo(nayChay) : qa('nay.thuong')}</strong>
        {(nay ? tenAo(nay) : '') !== (nayChay ? tenAo(nayChay) : '') && <p className="aq-kq ok">{qa('nay.sap', { ten: nay ? tenAo(nay) : qa('nay.thuong') })}</p>}
        {giu ? <p className="aq-nho">{qa('nay.dangGiu')}</p> : tiep && <p className="aq-nho">{qa('nay.tiep', { ten: tenAo(tiep), ngay: ngayChu(lan(tiep)), con: con(lan(tiep)) })}</p>}
        <button type="button" className="aq-nut" disabled={khoa} onClick={() => (giu ? ghi(ghiMacNgay(gt, null)) : datHop('mac'))}>{qa(giu ? 'nay.veLich' : 'nay.macKhac')}</button></div></div></div>
      {thieu.map((x) => <div className="aq-the aq-can" key={x.id}><span>{qa('thieuNgay', { ten: tenAo(x) })}</span><button type="button" className="aq-nut" onClick={() => mo(x.id)}>{qa('datNgay')}</button></div>)}
      {thieuAnh.map((x) => <div className="aq-the aq-can" key={x.id}><span>{qa('thieuAnh', { ten: tenAo(x) })}</span><button type="button" className="aq-nut" onClick={() => mo(x.id)}>{qa('themAnh')}</button></div>)}
      <h3 className="aq-l">{qa('tab.lich')}</h3>
      <div className="aq-loc">{['sap', 'ca', 'tat'].map((x) => <button type="button" key={x} data-loc={x} aria-pressed={loc === x} onClick={() => datLoc(x)}>{qa(`loc.${x}`)}</button>)}</div>
      {hien.map((x) => { const l = lan(x); return (
        <div className={`aq-d1${x.bat ? '' : ' tat'}${ao && ao.id === x.id && !dangMoi ? ' on' : ''}`} key={x.id}>
          <button type="button" className="mo" data-ao={x.id} onClick={() => mo(x.id)}><img src={bia(x)} alt="" loading="lazy" /><span><b>{tenAo(x)}</b><small>{ngayChu(l)}{l && x.bat ? `, ${con(l)}` : ''}</small></span></button>
          <Gat ao={x} khoa={khoa} doi={() => ghi(ghiBat(gt, x, !x.bat))} /></div>); })}
      {!hien.length && <p className="aq-nho">{qa('loc.trong')}</p>}
      <button type="button" className="aq-nut vang rong" disabled={khoa} onClick={() => { datY({ ...y, dip: do_ ? do_.dong.ten : '' }); mo('moi'); }}>{do_ && do_.dong.ten ? qa('moiTiep', { ten: do_.dong.ten }) : qa('moi')}</button>
    </div>
  );
  const chiTiet = dangMoi
    ? <AoMoi gt={gt} ds={ds} hom={hom} y={y} doiY={datY} khiTai={datBan} thoi={() => mo('')} bo={() => { boDo(); mo(''); }} xong={(g) => { const giu = docDo(); if (!ghi(g)) return; nho.moi = giu; boDo(); datLoc('ca'); mo(`r${ds.filter((x) => x.kieu === 'rieng').length}`); bao(qa('daLuuVao')); }} />
    : ao ? <AoSua key={ao.id} ao={ao} gt={gt} ghi={ghi} kiemChu={kiemChu} l={lan(ao)} trung={trung(ao)} hom={hom} khoa={khoa} khiTai={datBan} y={{ ...y, dip: tenAo(ao), toi: mauCua(ao).toi }}
      ve={() => mo('')} hoiXoa={(x) => datHop({ xoa: x })} macNgay={() => ghi(ghiMacNgay(gt, ao))} moBo={() => { datY({ ...y, dip: tenAo(ao), toi: mauCua(ao).toi }); datTab('bo'); }}
      nhanBan={() => { if (!ghi(ghiNhanBan(gt, ao, tenMoi(qa('banSao', { ten: tenAo(ao) }), ds)))) return; datLoc('ca'); mo(`r${ds.filter((x) => x.kieu === 'rieng').length}`); }} />
      : <p className="aq-nho">{qa('chonBen')}</p>;

  return (
    <div className="aq" id="qt-ao" ref={goc}>
      <div className="aq-top"><button type="button" className="aq-nut trong" onClick={() => location.assign('/admin')}>{qa('veQuanTri')}</button><h1>{qa('ten')}</h1></div>
      <div className="aq-than">
        {khoa && <p className="aq-kq chu">{qa('chiXem')}</p>}
        {!dangMoi && <Chon lop="tab" nhan={qa('ten')} v={tab} doi={(x) => { datTab(x); if (!rong) datChon(''); }} ds={['lich', 'bo'].map((x) => [x, qa(`tab.${x}`)])} />}
        {tab === 'bo' && !dangMoi ? <div className="aq-o2"><TrangBoHinh ds={ds} y={y} doiY={datY} khoa={khoa} moi={() => { if (docDo()) datY({ ...y, dip: docDo().dong.ten }); datTab('lich'); mo('moi'); }} tenDo={(do_ || { dong: {} }).dong.ten} /></div>
          : <div className="aq-hai" data-xem={ao || dangMoi ? (chon ? 'ct' : 'ds') : 'ds'}>{danhSach}<div className="aq-o2" id="ao-ct">{chiTiet}</div></div>}
      </div>
      {cho.length > 0 && !dangMoi && <div className="aq-dang" id="ao-dang"><span>{kho.loi ? qa('luuHong', { ly: kho.loi }) : kho.dangLuu || chuaXong ? qa('dangLuu') : luc ? qa('daHen', { so: cho.length, hen: coHen.length, luc: gioDeDoc(luc) }) : qa('chuaDang', { so: cho.length })}</span>
        {kho.loi ? <button type="button" className="aq-nut" onClick={kho.xa}>{qa('thuLai')}</button> : <>
          {choAo.length > 0 && !khoa && <button type="button" className="aq-nut trong" disabled={ban} onClick={() => datHop('bo')}>{qa('boHet')}</button>}
          <button type="button" className="aq-nut hong" disabled={ban || chuaXong} onClick={() => datHop('dang')}>{qa('xemDang')}</button></>}</div>}
      {hop === 'dang' && <Hop ten={qa('dangHoi')} dong={() => datHop(null)}>
        {cau.length > 0 && <><p>{qa('khachThay')}</p><ul>{cau.map((x) => <li key={x}>{x}</li>)}</ul></>}
        {choKhac.length > 0 && <><p>{qa('phanKhac')}</p><ul>{choKhac.map((k) => <li key={k}>{MUC.get(k).ten}: {hienGiaTri(MUC.get(k), gt(k))}</li>)}</ul></>}
        {coQuyen('nd_cap_nhat') ? <DangNoiDung nhap={nhap} nut={qa('dangNut')} khoa={ban} taiLai={async () => { await kho.xa(); return kho.tai(); }} dang={dang} bao={bao} ten={(k) => (laKhoaAo(k) && MUC.has(k) ? cauNhap(k, gt, dsChay, ds)[0] || '' : '')} /> : <p className="aq-kq chu">{qa('khongQuyen')}</p>}
        <button type="button" className="aq-nut trong rong" onClick={() => datHop(null)}>{qa('deSau')}</button></Hop>}
      {hop === 'bo' && <Hop ten={qa('boHoi')} dong={() => datHop(null)}><ul>{cau.map((x) => <li key={x}>{x}</li>)}</ul>{luc && <p className="aq-kq chu">{qa('boHen')}</p>}
        <div className="aq-hang"><button type="button" className="aq-nut" onClick={() => datHop(null)}>{qa('giuLai')}</button><button type="button" className="aq-nut hong" disabled={ban} onClick={async () => { datBan(true); try { await kho.boAo(); mo(''); } catch (e) { bao(e.message); } datBan(false); datHop(null); }}>{qa('boNut')}</button></div></Hop>}
      {hop === 'mac' && <Hop ten={qa('nay.macKhac')} dong={() => datHop(null)}><p className="aq-nho">{qa('nay.chon')}</p>
        <div className="aq-luoi3">{xep.filter((x) => mauCua(x).a.anhMo).map((x) => <button type="button" key={x.id} data-mac={x.id} onClick={() => { ghi(ghiMacNgay(gt, x)); datHop(null); }}><img src={bia(x)} alt="" loading="lazy" />{tenAo(x)}</button>)}</div><button type="button" className="aq-nut rong" onClick={() => datHop(null)}>{qa('thoi')}</button></Hop>}
      {hop && hop.xoa && ao && <Hop ten={qa(hop.xoa === 'ao' ? 'xoaHoi' : 'xoaMauHoi', { ten: hop.xoa === 'ao' ? tenAo(ao) : mauCua(ao).ten })} dong={() => datHop(null)}><p className="aq-nho">{qa('xoaPhu')}</p>
        <div className="aq-hang"><button type="button" className="aq-nut" onClick={() => datHop(null)}>{qa('giuLai')}</button><button type="button" className="aq-nut hong" disabled={ban} onClick={() => { ghi(hop.xoa === 'ao' ? ghiXoaAo(gt, ao) : ghiXoaMau(gt, ao)); datHop(null); if (hop.xoa === 'ao') mo(''); }}>{qa('xoa')}</button></div></Hop>}
      <div className="aq-tb" role="status" hidden={!tb}>{tb}</div>
    </div>
  );
}

/** Ô "Áo App" ở đầu trang /admin (QuanTri.jsx đặt). Đọc bản khách đang dùng, không cần nháp. */
export function LoiVaoAo() {
  const hom = String(bayGio()).slice(0, 10), g = (k) => giaTriChay(MUC.get(k)), ds = dsAo(g), nay = aoHomNay(g, hom);
  const co = ds.filter((x) => x.bat).map((x) => [x, lanCua(x, hom)]).filter(([, l]) => l && l.con > 0).sort((a, b) => a[1].con - b[1].con)[0];
  return (
    <button type="button" className="aq-vao" id="qt-vao-ao" onClick={() => location.assign('/admin/ao')}>
      <img className={nay ? undefined : 'logo'} src={nay ? bia(nay) : ndAnh('splash.logo')} alt="" /><span><b>{qa('ten')}</b>{nay ? qa('vao.dangMac', { ten: tenAo(nay) }) : qa('vao.thuong')}{co && <small>{qa('vao.tiep', { ten: tenAo(co[0]), con: con(co[1]) })}</small>}</span><i aria-hidden="true">›</i>
    </button>
  );
}
