// Bảng sửa TỰ SINH từ MỘT mục danh mục nội dung (KH-ADMIN-1 D3) — không làm tay từng màn. Kiểm bằng CHÍNH hopLe của nd.js (một luật với khách).
// Không cắt khoảng trắng đầu / cuối (vài chữ cố ý có dấu cách). Ảnh: cắt đúng tiLe + nén WebP bằng canvas (như cmsPic của demo) → POST /anh → url.
import { useEffect, useRef, useState } from 'react';
import { hopLe, choDien, duongAnh, banDangDung, anhDung, dongTrung } from '../noiDung/nd.js';
import { DANH_MUC, DICH } from '../noiDung/nd/index.js';
import { luuNhap, boNhap, taiAnhLen, GIOI_HAN } from '../noiDung/khoNoiDung.js';
import { qt } from '../noiDung/quanTri.js';
import { posThayMuc } from '../noiDung/lienHe.js';
import { thieuDip } from '../dipLe.js';
import DipSua from './DipSua.jsx';

// Mục liên hệ Hỗ trợ mà POS đã có giá trị → khoá như ht.pos (KH-DON-3): sửa ở /admin không có tác dụng vì POS thắng.
export const mucHien = (m) => (posThayMuc(m.khoa) ? { ...m, khoaBoi: 'pos', chiDuong: (DANH_MUC.find((x) => x.khoa === 'ht.pos') || {}).chiDuong } : m);
export const loiKhoa = (m) => (!m ? '' : m.khoaBoi === 'pos' ? qt('khoaPos', { chiDuong: m.chiDuong }) : m.khoaBoi === 'tutinh' ? qt('khoaTuTinh') : qt('khoaKhach'));
export const giaTriNhap = (bang) => Object.fromEntries(Object.values(bang).map((x) => [x.khoa, x.gia_tri]));

/** Khung bảng nổi (demo #sheetCms) — role="dialog" để dangKySW không tự tải lại khi đang gõ. */
export const Tam = ({ dong, children, lop = '' }) => (
  <div className="sheet show" id="sheetCms" onClick={(e) => { if (e.target === e.currentTarget) dong(); }}>
    <div className={`panel ${lop}`} role="dialog" aria-modal="true">{children}</div>
  </div>
);

const sao = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
/** Giá trị của mục `m` trong một bộ giá trị (bản đang chạy / một phiên bản) — sai luật hoặc thiếu → macDinh. */
export const giaTriTrong = (m, giaTri) => { const g = giaTri ? giaTri[m.khoa] : undefined; return g !== undefined && hopLe(m, g) ? g : m.macDinh; };
export const giaTriChay = (m) => giaTriTrong(m, banDangDung().gia_tri);
/** Tên người của nháp / phiên bản: hợp đồng v1 chưa ghi dạng `nguoi` → nhận chuỗi hoặc { ten_hien, ten_dang_nhap }; khác → rỗng (không vẽ object). */
export const tenNguoi = (n) => (typeof n === 'string' ? n : n && typeof n === 'object' ? String(n.ten_hien || n.ten_dang_nhap || '') : '');
/** Nháp này do CHÍNH người đang đăng nhập lưu? So mã tài khoản (ten_dang_nhap) khi có; `nguoi` dạng chuỗi so với cả tên đăng nhập lẫn tên hiện của vé. */
export function laToi(n, ve) {
  const v = (ve && ve.nguoi) || {};
  if (typeof n === 'string') return !!n && (n === v.ten_dang_nhap || n === v.ten_hien);
  if (!n || typeof n !== 'object') return false;
  return n.ten_dang_nhap ? n.ten_dang_nhap === v.ten_dang_nhap : !!n.ten_hien && n.ten_hien === v.ten_hien;
}
const cat = (s) => { const t = String(s); return t.length > 70 ? t.slice(0, 70) + '…' : t; };

/** Ba nấc của mục `baNac` theo thứ tự hiện: [giá trị lưu, chữ] (KH-TIENICH-BT) — bảng sửa và trang /admin dùng chung. */
export const baNac = () => [[true, qt('bat')], ['sap', qt('sapRaMat')], [false, qt('an')]];

/** Giá trị để xem nhanh (Xem lại, Lịch sử) — luôn là CHỮ / ảnh, không HTML. */
export function hienGiaTri(m, v) {
  if (!m) return <span>{cat(JSON.stringify(v))}</span>;
  if (!hopLe(m, v)) return <span>{qt('saiLuat')}</span>; // nháp / phiên bản sai luật: khách dùng macDinh — không vẽ giá trị thô
  if (m.loai === 'anh') return anhDung(v) ? <img className="cs-mini" src={duongAnh(v)} alt="" /> : <span>{qt('trong')}</span>;
  if (m.baNac) return <span>{baNac().find(([x]) => x === v)[1]}</span>;
  if (m.loai === 'battat') return <span>{Array.isArray(m.chon) && m.chon.length === 2 ? m.chon[v === false ? 0 : 1] : v === false ? qt('an') : qt('hien')}</span>;
  if (m.loai === 'nut') return <span>{cat(v && v.chu)} → {((DICH.find((d) => d[0] === (v && v.dich)) || [])[1]) || ''}</span>;
  if (m.loai === 'danhsach') return <span>{qt('soDong', { so: Array.isArray(v) ? v.length : 0 })}{Array.isArray(v) && v.length ? ' · ' + cat(v.map((x) => Object.values(x)[0]).join(', ')) : ''}</span>;
  return <span>{v === '' ? qt('trong') : cat(v)}</span>;
}

/** Ảnh trên canvas có điểm trong suốt (alpha < 255) không — JPEG không giữ được (vùng trong suốt thành ô đen). */
const coTrongSuot = (cv) => { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] < 255) return true; return false; };
/** Đuôi tên tệp gửi kho theo loại thật (kho nhận dạng theo byte đầu — tên chỉ để đọc). */
export const duoiAnh = (b) => (b && b.type === 'image/webp' ? 'anh.webp' : b && b.type === 'image/png' ? 'anh.png' : 'anh.jpg');
/** Cắt giữa theo tỉ lệ "a:b" ("tự do" = giữ nguyên tỉ lệ), nén WebP tới ≤ GIOI_HAN.anh_toi_da_byte. Trình duyệt không xuất được WebP (Safari): ảnh có vùng trong suốt → PNG
 *  (giữ trong suốt — đồng hồ, ảnh ghép nền trong), ảnh kín → JPEG. `rong` = bề ngang tối đa của ảnh NGANG (KH-ADMIN-3a, nền màn rộng); trên 1080 thì không phóng to quá phần ảnh dùng được. */
export const RONG_NGANG = 1080;
export async function nenAnh(tep, tiLe, rong = RONG_NGANG) {
  const url = URL.createObjectURL(tep);
  try {
    const im = await new Promise((ok, hong) => { const i = new Image(); i.onload = () => ok(i); i.onerror = hong; i.src = url; });
    const t = /^(\d+):(\d+)$/.exec(tiLe || '');
    const ratio = t ? t[1] / t[2] : im.width / im.height;
    const sr = im.width / im.height;
    let sw = im.width, sh = im.height, sx = 0, sy = 0;
    if (sr > ratio) { sw = im.height * ratio; sx = (im.width - sw) / 2; } else { sh = im.width / ratio; sy = (im.height - sh) / 2; }
    let w = ratio > 1 ? Math.min(rong, Math.max(RONG_NGANG, Math.floor(sw))) : 640;
    if (!t) w = Math.min(w, im.width);
    const cv = document.createElement('canvas');
    const ra = (loai, q) => new Promise((ok) => cv.toBlob(ok, loai, q));
    const nhoNhat = Math.min(160, w); // hình nhỏ sẵn (vd hình rơi 40 × 40) vẫn nén được, không báo "quá lớn"
    let trong = null, coTrong = false; // KH-DON-4: dò điểm trong suốt (đọc cả ảnh) MỘT lần mỗi cỡ, không lặp lại theo từng mức nén
    for (let q = 0.8; w >= nhoNhat;) {
      cv.width = Math.round(w); cv.height = Math.round(w / ratio);
      cv.getContext('2d').drawImage(im, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
      let b = await ra('image/webp', q);
      if (!b || b.type !== 'image/webp') {
        if (trong !== cv.width) { coTrong = coTrongSuot(cv); trong = cv.width; }
        b = coTrong ? await ra('image/png') : await ra('image/jpeg', q);
      }
      if (b && b.size <= GIOI_HAN.anh_toi_da_byte) return b;
      if (q > 0.5 && !(b && b.type === 'image/png')) q -= 0.15; else w *= 0.8; // PNG không có mức nén: còn lớn thì thu cỡ ngay
    }
    throw new Error(qt('anhLon', { kb: Math.round(GIOI_HAN.anh_toi_da_byte / 1024) }));
  } finally { URL.revokeObjectURL(url); }
}

/** Ô chọn ảnh: chọn → nén → tải lên kho → `doi(url)`. */
function ChonAnh({ v, tiLe, rong, doi, bao, nho, xet, khiTai = () => {} }) {
  const [dang, datDang] = useState(false);
  const chon = async (e) => {
    const tep = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!tep) return;
    datDang(true); khiTai(1); bao(qt('anhDangNen'));
    try {
      const b = await nenAnh(tep, tiLe, rong);
      const r = await taiAnhLen(b, duoiAnh(b));
      doi(r.url, xet ? await xet(tep) : undefined);
      bao(qt('anhXong', { truoc: Math.round(tep.size / 1024), sau: Math.round(b.size / 1024) }));
    } catch (x) { bao((x && x.message) || qt('anhLoi')); }
    datDang(false); khiTai(-1);
  };
  return (
    <div className="cs-img">
      {anhDung(v) ? <img src={duongAnh(v)} alt="" className={/^\d+:\d+$/.test(tiLe || '') ? '' : 'tu-do'} style={nho ? { width: 56, height: 56 } : undefined} /> : <div className="cs-ph" />}
      <div>
        <label className="cs-up">{dang ? qt('anhDangNen') : v ? qt('anhDoi') : qt('anhChon')}<input type="file" accept="image/*" onChange={chon} disabled={dang} /></label>
        {tiLe && <div className="cs-hint">{qt('tiLe', { tiLe })}</div>}
      </div>
    </div>
  );
}

/** Ô chữ (một dòng / nhiều dòng) + chip chỗ điền + đếm ký tự. */
function OChu({ m, v, doi, nhieuDong }) {
  const bien = m.bien || [];
  const co = choDien(v);
  const O = nhieuDong ? 'textarea' : 'input';
  return (
    <>
      <O className={nhieuDong ? 'cs-ta' : 'cs-in'} rows={nhieuDong ? 4 : undefined} value={v} inputMode={m.khoang ? 'numeric' : undefined} onChange={(e) => doi(e.target.value)} aria-label={m.ten} />
      <div className="cs-hint">{m.toiDa ? qt('kyTu', { so: v.length, toiDa: m.toiDa }) : qt('kyTuKhong', { so: v.length })}</div>
      {bien.length > 0 && (
        <>
          <div className="cs-l">{qt('chipCan')}</div>
          <div className="cs-chips">{bien.map((b) => <button type="button" key={b} className={co.includes(b) ? 'on' : ''} onClick={() => doi(v + `{${b}}`)}>{`{${b}}`}</button>)}</div>
        </>
      )}
    </>
  );
}

/** Lý do chưa Lưu được (chỉ để hiện — luật thật là hopLe). */
function lyDo(m, v) {
  if (hopLe(m, v)) return '';
  const chu = m.loai === 'nut' ? v && v.chu : v;
  if (['chu', 'doan', 'nut'].includes(m.loai) && typeof chu === 'string') {
    const co = choDien(chu), can = m.bien || [];
    const thieu = can.filter((b) => !co.includes(b)), thua = [...new Set(co.filter((b) => !can.includes(b)))];
    if (thieu.length) return qt('thieuChip', { ds: thieu.map((b) => `{${b}}`).join(' ') });
    if (thua.length) return qt('thuaChip', { ds: thua.map((b) => `{${b}}`).join(' ') });
    if (m.toiDa && chu.length > m.toiDa) return qt('quaDai', { toiDa: m.toiDa });
  }
  if (m.loai === 'danhsach' && Array.isArray(v) && dongTrung(m, v)) return qt('trungDong');
  if (m.khoang) return qt('soTrong', { a: m.khoang[0], b: m.khoang[1] });
  return qt('khongHopLe');
}

/** Bảng sửa một mục. `nhap` = nháp trên máy chủ của khoá này (nếu có); `khiGo(v)` = xem trước trên trang; `khiDaLuu()` = tải lại nháp. */
// "Xong" (KH-ADMIN-3c): đã đổi mà chưa Lưu → tự lưu nháp rồi mới đóng; sai luật thì ở lại, nói lý do. Chạm ra ngoài bảng (`ngoai`) cũng tự lưu; chữ sai luật thì đóng, bỏ phần vừa gõ và nói rõ (danh sách, áo dịp lễ: ở lại, vì mất là mất cả lượt sửa). Không lưu được (sai luật, mất mạng, hết quyền) → có nút đóng, chỉ bỏ phần vừa gõ; nháp đã lưu trước đó còn nguyên ("Bỏ thay đổi" thì xoá cả nháp). `khac` = các mục khác ở đúng chỗ vừa giữ.
export default function CheDoSuaBang({ m, nhap, soBan, coSua, canhBao, khiGo, khiDaLuu, bao, dong, khac = [], moKhac, ngoai }) {
  const [v, datV] = useState(() => sao(nhap && hopLe(m, nhap.gia_tri) ? nhap.gia_tri : giaTriChay(m))); // nháp sai dạng (danh mục đổi loại…) → không vỡ bảng
  const [dang, datDang] = useState(false);
  const [soTai, datSoTai] = useState(0); // số ảnh của dịp lễ đang tải lên: chờ xong mới Lưu / rời dịp
  const con = useRef(true); // bảng còn mở — ảnh tải xong sau khi đóng thì bỏ, không đặt lại bản xem trước
  useEffect(() => { con.current = true; return () => { con.current = false; }; }, []);
  const doi = (x, xem) => { if (!con.current) return; datV(x); khiGo(xem === undefined ? x : xem); }; // `xem`: bản chỉ để xem trước (dịp lễ đang sửa) — không phải giá trị lưu
  const thieu = m.bang === 'dip' ? v.map(thieuDip).find(Boolean) : '';
  const ly = lyDo(m, v) || (thieu ? qt(`dip.thieu.${thieu}`) : '');
  const [goc, datGoc] = useState(v); // giá trị lúc mở / lần lưu gần nhất
  const daDoi = JSON.stringify(v) !== JSON.stringify(goc);
  const lam = async (f, chu) => {
    let duoc = false;
    datDang(true);
    try { await f(); duoc = true; bao(chu); await khiDaLuu(); } catch (e) { bao(e.message); }
    datDang(false);
    return duoc;
  };
  const luu = (gt) => lam(async () => { await luuNhap(m.khoa, gt, soBan); datGoc(gt); }, qt('daLuu'));
  const [luuHong, datLuuHong] = useState(false);
  const xong = async (tuNgoai) => {
    if (dang) return;
    if (!daDoi) { dong(); return; }
    if (!coSua) { bao(qt('chiXem')); dong(); return; }
    if (soTai > 0) { bao(qt('anhDangNen')); return; }
    if (ly) { const bo = tuNgoai && m.loai !== 'danhsach'; bao(qt(bo ? 'boChuSai' : 'chuaLuuSai')); if (bo) dong(); else datLuuHong(true); return; }
    if (await luu(v)) dong(); else datLuuHong(true);
  };
  useEffect(() => { if (!ngoai) return undefined; ngoai.current = () => xong(true); return () => { ngoai.current = null; }; });
  const boThayDoi = () => lam(async () => {
    if (nhap) try { await boNhap(m.khoa); } catch (e) { if (e.status !== 404) throw e; }
    const g = sao(giaTriChay(m)); datV(g); datGoc(g); khiGo(undefined);
  }, qt('daBo'));
  const veMacDinh = () => { const g = sao(m.macDinh); datV(g); khiGo(g); luu(g); };

  let o = null;
  if (m.loai === 'chu' || m.loai === 'doan') o = <OChu m={m} v={v} doi={doi} nhieuDong={m.loai === 'doan'} />;
  else if (m.loai === 'nut') {
    o = (
      <div className="cs-feat">
        <OChu m={m} v={v.chu} doi={(chu) => doi({ ...v, chu })} />
        <div className="cs-l">{qt('dich')}</div>
        <select value={v.dich} onChange={(e) => doi({ ...v, dich: e.target.value })} aria-label={qt('dich')}>{DICH.map(([ma, ten]) => <option key={ma} value={ma}>{ten}</option>)}</select>
      </div>
    );
  } else if (m.loai === 'anh') o = <ChonAnh v={v} tiLe={m.tiLe} rong={m.rongAnh} doi={doi} bao={bao} />;
  else if (m.baNac) o = <div className="cs-chon ba" role="radiogroup" aria-label={m.ten}>{baNac().map(([x, chu]) => <button key={String(x)} type="button" role="radio" aria-checked={v === x} className={v === x ? 'on' : ''} onClick={() => doi(x)}>{chu}</button>)}</div>;
  else if (m.loai === 'battat') {
    // Mục có `chon: [chữ khi tắt, chữ khi bật]` (vd Kiểu Menu — KH-MENU-HL): hai thẻ chọn rõ ràng thay ô tích Hiện / Ẩn.
    o = Array.isArray(m.chon) && m.chon.length === 2
      ? <div className="cs-chon" role="radiogroup" aria-label={m.ten}>{[false, true].map((x) => <button key={String(x)} type="button" role="radio" aria-checked={(v !== false) === x} className={(v !== false) === x ? 'on' : ''} onClick={() => doi(x)}>{m.chon[x ? 1 : 0]}</button>)}</div>
      : <label className="cs-bat"><input type="checkbox" checked={v !== false} onChange={(e) => doi(e.target.checked)} /> {v !== false ? qt('hien') : qt('an')}</label>;
  } else if (m.bang === 'dip') o = <DipSua v={v} doi={(x, xem) => doi(x, xem)} bao={bao} ChonAnh={ChonAnh} dangTai={soTai > 0} khiTai={(n) => datSoTai((x) => x + n)} />;
  else if (m.loai === 'danhsach') {
    const kc = m.khoaCauTruc || [];
    const doiDong = (i, t, x) => doi(v.map((d, j) => (j === i ? { ...d, [t]: x } : d)));
    const doiCho = (i, j) => { const a = v.slice(); [a[i], a[j]] = [a[j], a[i]]; doi(a); };
    o = (
      <div>
        {v.map((d, i) => (
          <div className="cs-dong" key={i}>
            {Object.keys(m.truong).map((t) => (
              <div key={t}>
                <div className="cs-l">{t}{kc.includes(t) ? ` · ${qt('khoaCauTruc')}` : ''}</div>
                {m.truong[t] === 'anh' && !kc.includes(t)
                  ? <ChonAnh v={d[t]} tiLe={m.tiLe || '1:1'} rong={m.rongAnh} doi={(x) => doiDong(i, t, x)} bao={bao} nho />
                  : m.truong[t] === 'doan' && !kc.includes(t)
                    ? <textarea className="cs-ta" rows={4} value={d[t] ?? ''} onChange={(e) => doiDong(i, t, e.target.value)} aria-label={t} />
                    : <input className="cs-in" value={d[t] ?? ''} readOnly={kc.includes(t)} onChange={(e) => doiDong(i, t, e.target.value)} aria-label={t} />}
              </div>
            ))}
            {!kc.length && (
              <div className="cs-go">
                <button type="button" disabled={i === 0} onClick={() => doiCho(i, i - 1)} aria-label={qt('len')}>{qt('len')}</button>
                <button type="button" disabled={i === v.length - 1} onClick={() => doiCho(i, i + 1)} aria-label={qt('xuong')}>{qt('xuong')}</button>
                <button type="button" onClick={() => doi(v.filter((_, j) => j !== i))} aria-label={qt('boDong')}>{qt('boDong')}</button>
              </div>
            )}
          </div>
        ))}
        {!kc.length && <button type="button" className="cs-undo" onClick={() => doi([...v, Object.fromEntries(Object.keys(m.truong).map((t) => [t, '']))])}>{qt('themDong')}</button>}
      </div>
    );
  }

  return (
    <div role="dialog" aria-modal="true" aria-label={m.ten} data-bang-sua={m.khoa}>
      <div className="cs-h"><b>{m.ten}</b><button type="button" disabled={dang} onClick={() => xong(false)}>{qt('xong')}</button></div>
      {canhBao && <div className="cs-hint loi">{canhBao}</div>}
      {nhap && !canhBao && <div className="cs-hint">{qt('coNhap', { nguoi: tenNguoi(nhap.nguoi), luc: nhap.luc })}</div>}
      {m.goiY && <div className="cs-hint">{m.goiY}</div>}
      <div style={{ marginTop: 10 }}>{o}</div>
      {['chu', 'doan', 'nut'].includes(m.loai) && (nhap || daDoi) && <div className="cs-hint">{qt('khachThay')} {hienGiaTri(m, giaTriChay(m))}</div>}
      {ly && <div className="cs-hint loi">{ly}</div>}
      <button type="button" className="cs-next" disabled={!!ly || dang || soTai > 0 || !coSua} onClick={() => luu(v)}>{soTai > 0 ? qt('anhDangNen') : dang ? qt('dangLuu') : qt('luu')}</button>
      <button type="button" className="cs-undo" disabled={dang || !coSua || !(nhap || daDoi)} onClick={boThayDoi}>{qt('boThayDoi')}</button>
      {luuHong && daDoi && <button type="button" className="cs-undo" data-dong-khong-luu="" disabled={dang} onClick={dong}>{qt('dongKhongLuu')}</button>}
      {m.bang !== 'dip' && <button type="button" className="cs-undo" disabled={dang || !coSua} onClick={veMacDinh}>{qt('veMacDinh')}</button>}
      {khac.length > 0 && <><div className="cs-l">{qt('choKhac')}</div><div className="cs-go" data-cho-khac="">{khac.map((x) => <button type="button" key={x.khoa} disabled={dang || daDoi} onClick={() => moKhac(x)}>{x.ten}</button>)}</div></>}
    </div>
  );
}
