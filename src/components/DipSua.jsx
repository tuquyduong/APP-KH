// Bảng sửa "Áo dịp lễ" ở /admin (KH-DIP-LE, chủ quán duyệt bản dùng thử 25.12.2026): danh sách dịp → thêm / sửa / nhân bản / xoá. Mục `dip.ds`; nháp, cập nhật, lịch sử dùng khung CheDoSuaBang.
import { useRef, useState } from 'react';
import { ndAnh, nd, ndHien, duongAnh } from '../noiDung/nd.js';
import { CHE_DIP, DIP_SAN, DUONG_LICH, LAP_DIP, MAU_DIP, dipTrung } from '../dipLe.js';
import { dinhDangNgay } from '../dinhDang.js';
import { bayGio } from '../bayGio.js';
import { qt } from '../noiDung/quanTri.js';
import { LoiVaoAo } from '../pages/QuanTriAo.jsx';

const TRONG = { ten: '', tu: '', den: '', lap: '1', che: 'lich', xen: 'ngan', chuc: '', nho: '', mau: 'do', nen: 'toi', anhMo: '', anhGoc: '', anhThe: '', anhRoi: '' };
const TET = { ma: 'tet', che: 'lich' };
const ANH = [['anhMo', '9:16', 720, 1280], ['anhGoc', '', 300, 200], ['anhThe', '', 150, 200], ['anhRoi', '', 40, 40]]; // khoá, tỉ lệ cắt ('' = giữ nguyên), cỡ nhỏ nhất
const NGUONG_SANG = 150;

/** Xem ảnh chủ quán chọn: cỡ, tỉ lệ, nền trong suốt; ảnh màn mở thêm nền giữa sáng / tối (để chọn màu chữ). */
async function xetAnh(tep, k, wMin, hMin) {
  const url = URL.createObjectURL(tep);
  try {
    const im = await new Promise((ok, hong) => { const i = new Image(); i.onload = () => ok(i); i.onerror = hong; i.src = url; });
    const w = im.naturalWidth, h = im.naturalHeight, cv = document.createElement('canvas');
    cv.width = 20; cv.height = 20;
    const x = cv.getContext('2d');
    if (k === 'anhMo') x.drawImage(im, w * 0.25, h * 0.35, w * 0.5, h * 0.3, 0, 0, 20, 20); else x.drawImage(im, 0, 0, 20, 20);
    const d = x.getImageData(0, 0, 20, 20).data;
    let sang = 0, trong = 0;
    for (let i = 0; i < d.length; i += 4) { sang += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; if (d[i + 3] < 200) trong++; }
    const ra = k === 'anhMo' ? { nen: sang / 400 > NGUONG_SANG ? 'sang' : 'toi' } : {};
    if (w < wMin || h < hMin) return { ...ra, loi: qt('dip.anhNho', { w, h }) };
    if (k === 'anhMo' && Math.abs(w / h - 9 / 16) > 0.04) return { ...ra, loi: qt('dip.anhTiLe', { w, h }) };
    if (k !== 'anhMo' && trong < 20) return { ...ra, loi: qt('dip.anhNen') };
    return { ...ra, dat: qt('dip.anhDat', { w, h }) };
  } catch { return {}; } finally { URL.revokeObjectURL(url); }
}

export default function DipSua({ v, doi, bao, ChonAnh, dangTai = false, khiTai }) {
  const [so, datSo] = useState(-1); // dịp đang mở; -1 = danh sách
  const [xoa, datXoa] = useState(-1);
  const [ghi, datGhi] = useState({}); // lời nhắc của từng ảnh vừa chọn
  const moi = useRef(v), soMo = useRef(so); // ảnh tải xong SAU khi chủ quán đã gõ tiếp / chọn ảnh khác → ghép vào danh sách mới nhất, không đè bản cũ
  moi.current = v; soMo.current = so;
  const homNay = String(bayGio()).slice(0, 10);
  // Đang sửa dịp nào thì App phía sau mặc thử dịp đó (chỉ bản xem trước)
  const ra = (ds, i) => { moi.current = ds; doi(ds, i >= 0 ? ds.map((x, j) => (j === i ? { ...x, che: 'bat' } : { ...x, che: x.che === 'bat' ? 'lich' : x.che })) : ds); };
  const mo = (ds, i) => { datSo(i); datXoa(-1); datGhi({}); ra(ds, i); };
  const them = (x) => mo([...v, x], v.length);
  const d = v[so];

  if (!d) {
    return (
      <div className="dip-ds">
        <LoiVaoAo />
        <div className="cs-dong"><b>{qt('dip.tet')}</b><div className="cs-hint">{qt('dip.tetGhi')}</div></div>
        <div className="cs-dong"><b>{qt('dip.duongLich')}</b><div className="cs-hint">{qt('dip.duongLichGhi')}</div></div>
        {!v.length && <div className="cs-hint">{qt('dip.trong')}</div>}
        {v.map((x, i) => (
          <div className="cs-dong" key={i} data-dip={i}>
            <b>{x.ten || qt('dip.moi')}</b>
            <div className="cs-hint">{dinhDangNgay(x.tu)} → {dinhDangNgay(x.den)} · {qt(`dip.lap.${x.lap}`)}</div>
            <select value={x.che} aria-label={qt('dip.f.che')} onChange={(e) => doi(v.map((y, j) => (j === i ? { ...y, che: e.target.value } : y)))}>{CHE_DIP.map((c) => <option key={c} value={c}>{qt(`dip.che.${c}`)}</option>)}</select>
            <div className="cs-go">
              <button type="button" onClick={() => mo(v, i)}>{qt('dip.sua')}</button>
              <button type="button" onClick={() => them({ ...x, ten: qt('dip.banSao', { ten: x.ten }), che: 'lich' })}>{qt('dip.nhanBan')}</button>
              <button type="button" onClick={() => { if (xoa !== i) { datXoa(i); return; } datXoa(-1); doi(v.filter((_, j) => j !== i)); }}>{qt(xoa === i ? 'dip.xoaChac' : 'dip.xoa')}</button>
            </div>
          </div>
        ))}
        <button type="button" className="cs-undo" onClick={() => them({ ...TRONG })}>{qt('dip.them')}</button>
        <div className="cs-l">{qt('dip.sanTen')}</div>
        {DIP_SAN.map((x) => <div className="cs-dong" key={x.ma} data-dip-san={x.ma}><b>{x.ten}</b>{!ndHien(`hien.dip.${x.ma}`) && <div className="cs-hint loi">{qt('dip.sanTat')}</div>}<div className="cs-hint">{qt('dip.sanGhi', { ngay: x.ngay, ten: x.ten })}</div></div>)}
      </div>
    );
  }

  const dat = (x) => ra(moi.current.map((y, j) => (j === so ? { ...y, ...x } : y)), soMo.current);
  const o = (k, loai, them2 = {}) => <><div className="cs-l">{qt(`dip.f.${k}`)}</div><input className="cs-in" type={loai} value={d[k]} aria-label={qt(`dip.f.${k}`)} onChange={(e) => dat({ [k]: e.target.value })} {...them2} /></>;
  const chon = (k, ds) => <><div className="cs-l">{qt(`dip.f.${k}`)}</div><select value={d[k]} aria-label={qt(`dip.f.${k}`)} onChange={(e) => dat({ [k]: e.target.value })}>{ds.map((x) => <option key={x} value={x}>{qt(`dip.${k}.${x}`)}</option>)}</select></>;
  const trung = dipTrung(d, [...v, ...DIP_SAN.map((x) => ({ ...x, che: ndHien(`hien.dip.${x.ma}`) ? 'lich' : 'tat' })), { ...DUONG_LICH, ten: qt('dip.duongLich'), che: ndHien('hien.dip.duongLich') ? 'lich' : 'tat' }, TET], homNay);
  return (
    <div className="dip-form">
      <button type="button" className="cs-undo" disabled={dangTai} onClick={() => mo(v, -1)}>{qt('dip.veDs')}</button>
      {o('ten', 'text', { maxLength: 24 })}
      <div className="dip-ngay"><div>{o('tu', 'date')}</div><div>{o('den', 'date')}</div></div>
      {chon('lap', LAP_DIP)}
      {trung.length > 0 && <><div className="cs-hint loi">{qt('dip.trung', { ds: trung.map((x) => x.ten || qt('dip.tet')).join(', ') })}</div>{chon('xen', ['ngan', 'xen'])}</>}
      {o('chuc', 'text', { maxLength: 32 })}
      {o('nho', 'text', { maxLength: 24 })}
      <div className="cs-l">{qt('dip.f.mau')}</div>
      <div className="dip-mau" role="radiogroup" aria-label={qt('dip.f.mau')}>{MAU_DIP.map((x) => <button key={x} type="button" role="radio" aria-checked={d.mau === x} aria-label={qt(`dip.mau.${x}`)} title={qt(`dip.mau.${x}`)} className={`dip-${x}${d.mau === x ? ' on' : ''}`} onClick={() => dat({ mau: x })} />)}</div>
      {ANH.map(([k, tiLe, w, h]) => (
        <div key={k} data-anh-dip={k}>
          <div className="cs-l">{qt(`dip.${k}`)}</div>
          <div className="cs-hint">{qt(`dip.${k}.yc`)}</div>
          <ChonAnh v={d[k]} tiLe={tiLe} bao={bao} nho khiTai={khiTai} xet={(tep) => xetAnh(tep, k, w, h)} doi={(url, x = {}) => { datGhi((g) => ({ ...g, [k]: x })); dat({ [k]: url, ...(x.nen ? { nen: x.nen } : {}) }); }} />
          {ghi[k] && (ghi[k].loi || ghi[k].dat) && <div className={`cs-hint${ghi[k].loi ? ' loi' : ''}`}>{ghi[k].loi || ghi[k].dat}</div>}
          {d[k] && k !== 'anhMo' && <button type="button" className="cs-undo" onClick={() => dat({ [k]: '' })}>{qt('dip.boAnh')}</button>}
        </div>
      ))}
      {d.anhMo && <>
        <div className="cs-l">{qt('dip.xemTruoc')}</div>
        <div className={`dip-xem${d.nen === 'sang' ? ' nen-sang' : ''}`} style={{ backgroundImage: `url("${duongAnh(d.anhMo)}")` }}><img src={ndAnh('splash.logo')} alt="" /><b>{nd('brand.ten')}</b><span>{d.chuc}</span></div>
        <div className="cs-hint">{qt('dip.xemGhi')}</div>
      </>}
    </div>
  );
}
