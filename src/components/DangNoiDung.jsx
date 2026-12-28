// Nút đăng nội dung cho khách, kèm hẹn giờ (KH-HEN-1, bản dùng thử chủ quán duyệt 25.12: ô "Hẹn giờ đăng" ngay chỗ Đăng) — MỘT chỗ cho trang /admin (QuanTriNhanh) và bảng Xem lại (CheDoSua).
// Hợp đồng /api/nd v2: đăng (hay hẹn) là gửi MỌI nháp đang có, kể cả nháp đang chờ ở lịch khác → trước khi gửi đọc lại lịch; có nháp đang chờ thì HỎI, không lặng lẽ cho khách thấy sớm.
import { useState } from 'react';
import { DANH_MUC } from '../noiDung/nd/index.js';
import { layHen, huyHen, coQuyen } from '../noiDung/khoNoiDung.js';
import { qt } from '../noiDung/quanTri.js';
import { tenNguoi } from './CheDoSuaBang.jsx';

const TEN = new Map(DANH_MUC.map((m) => [m.khoa, m.ten]));
const TEN_TOI_DA = 3; // quá số này thì "…và N chỗ khác"
const tenMuc = (khoa, ten) => { const ds = khoa.slice(0, TEN_TOI_DA).map((x) => ten(x) || TEN.get(x) || x).join(' · '); return khoa.length > TEN_TOI_DA ? qt('henConNua', { ds, so: khoa.length - TEN_TOI_DA }) : ds; };

/** Lịch đang chờ của từng khoá: khoá → giờ đăng sớm nhất (danh sách của máy chủ: sớm trước). */
export function lichCuaKhoa(lich) {
  const ra = {};
  for (const h of lich || []) if (h.trang_thai === 'cho') for (const x of h.khoa || []) if (!ra[x]) ra[x] = h.luc;
  return ra;
}

/** Dấu của danh sách nháp đang hiện (khoá + giờ lưu) — để biết từ lúc xem tới lúc bấm Đăng có ai lưu thêm không. */
const dauNhap = (b) => Object.values(b).map((x) => `${x.khoa}@${x.luc}`).sort().join('|');
const CHO_BAM = 600; // ms: câu hỏi vừa hiện ra dưới ngón tay — bấm đúp nút Đăng không được thành "Đăng tất cả"

/**
 * `nhap`: khoá → nháp ĐANG HIỆN · `taiLai()`: đọc lại nháp từ kho, vẽ lại màn, trả khoá → nháp (lỗi thì ném) · `dang({ luc?, giu })`: gửi, trả Promise đúng / sai — `giu` = các nháp để riêng, không gửi lần này
 * `nut`: chữ nút khi đăng ngay · `phu`: dòng nhỏ dưới nút khi đăng ngay · `ten`: tên ngắn của khoá (nếu có).
 * Luật: NGAY TRƯỚC khi gửi luôn đọc lại nháp và lịch. Khác với những gì đang hiện (máy khác vừa lưu / vừa hẹn) → hiện ra cho xem, không gửi.
 */
export default function DangNoiDung({ nhap, nut, phu, khoa, taiLai, dang, bao, ten = () => '' }) {
  const [hen, datHen] = useState(false);
  const [gio, datGio] = useState('');
  const [hoi, datHoi] = useState(null); // { trung: khoá[] đang chờ ở lịch khác, luc: giờ sớm nhất, tu: lúc hiện (ms) }
  const [doc, datDoc] = useState(false);
  const so = Object.keys(nhap).length;
  /** `kieu`: '' = bấm nút Đăng · 'rieng' = chỉ phần chưa hẹn · 'het' = đăng tất cả (hai kiểu sau trả lời câu hỏi đang hiện). */
  const gui = async (kieu) => {
    if (kieu && Date.now() - hoi.tu < CHO_BAM) return;
    datDoc(true);
    try {
      const moi = await taiLai();
      if (dauNhap(moi) !== dauNhap(nhap)) { datHoi(null); bao(qt('nhapVuaDoi')); return; }
      const lich = lichCuaKhoa((await layHen().catch(() => { throw new Error(qt('henKhongDoc')); })).data);
      const trung = Object.keys(moi).filter((x) => lich[x]).sort();
      const luc = trung.map((x) => lich[x]).sort()[0];
      if (kieu ? hoi.trung.join() !== trung.join() || hoi.luc !== luc : trung.length) { datHoi(trung.length ? { trung, luc, tu: Date.now() } : null); if (kieu) bao(qt('henVuaDoi')); return; }
      const duoc = await dang({ ...(hen ? { luc: `${gio}:00` } : {}), giu: kieu === 'rieng' ? trung.map((x) => moi[x]) : [] });
      datHoi(null);
      if (duoc) { datHen(false); datGio(''); } // hỏng (giờ đã qua…) → giữ ô giờ để sửa
    } catch (e) { bao(e.message); } finally { datDoc(false); }
  };
  const tat = khoa || doc;
  if (hoi) {
    const con = so - hoi.trung.length;
    return (
      <div className="cs-hoi" id="dang-hoi" role="alert">
        <b>{qt('henTrung', { so: hoi.trung.length, luc: hoi.luc })}</b>
        <small>{tenMuc(hoi.trung, ten)}</small>
        <small>{qt(hen ? 'henTrungHen' : 'henTrungNgay')}</small>
        {con > 0 && !coQuyen('nd_sua') && <small>{qt('henKhongTach')}</small>}
        {con > 0 && coQuyen('nd_sua') && <button type="button" className="cs-pub" disabled={tat} onClick={() => gui('rieng')}>{qt(hen ? 'henConLaiHen' : 'henConLai', { so: con })}</button>}
        <button type="button" className="cs-next" disabled={tat} onClick={() => gui('het')}>{qt(hen ? 'henTatCaHen' : 'henTatCa', { so })}</button>
        <button type="button" className="cs-undo" disabled={tat} onClick={() => datHoi(null)}>{qt('henDeSau')}</button>
      </div>
    );
  }
  return (
    <>
      <label className="cs-tick"><input type="checkbox" checked={hen} disabled={tat} onChange={(e) => datHen(e.target.checked)} />{qt('henCo')}</label>
      {hen && <><input className="cs-in" type="datetime-local" value={gio} aria-label={qt('henGio')} onChange={(e) => datGio(e.target.value)} /><div className="cs-hint">{qt('henPhu')}</div></>}
      <button type="button" className="cs-pub" disabled={tat || (hen && !gio)} onClick={() => gui('')}>{hen ? qt('henNut', { so }) : nut}</button>
      {phu && !hen && <div className="cs-hint" style={{ textAlign: 'center' }}>{phu}</div>}
    </>
  );
}

const boLich = (id) => huyHen(id).catch((e) => { throw e.status === 404 ? new Error(qt('henHetLich')) : e; });

/** Danh sách lịch ở /admin: đang chờ (huỷ được) và lịch không đăng được trong 7 ngày (lý do của máy chủ). Không có lịch → không vẽ. */
export function DanhSachHen({ lich, nhap, lam, khoa, ten = () => '' }) {
  const [huy, datHuy] = useState(null); // id lịch đang hỏi lại
  if (!lich || !lich.length) return null;
  return (
    <div className="qn-cho" id="qt-hen">
      <b>{qt('henTieu')}</b>
      {lich.map((h) => {
        const mat = (h.khoa || []).filter((x) => !nhap[x]).length; // nháp đã bỏ / đã đăng: nội dung chỉ còn trong lịch
        return (
          <div className="cs-ch" key={h.id} data-hen={h.id}>
            <div className="cs-cw"><b>{qt('henLuc', { luc: h.luc })}</b><div>{tenMuc(h.khoa || [], ten)}</div><small>{[tenNguoi(h.nguoi), h.ghi_chu].filter(Boolean).join(' · ')}</small>
              {h.trang_thai === 'loi' && <div className="cs-hint loi">{qt('henLoi', { ly_do: h.ly_do || '' })}</div>}
              {huy === h.id && <div className="cs-hint loi" role="alert">{mat ? qt('henHuyMat', { so: mat }) : qt('henHuyCon')}</div>}</div>
            {h.trang_thai === 'cho' && coQuyen('nd_cap_nhat') && (
              <div className="cs-cb">
                {/* hỏi lại: "Giữ lịch" thế đúng chỗ nút vừa bấm → bấm đúp không thành huỷ thật */}
                {huy === h.id ? <button type="button" onClick={() => datHuy(null)}>{qt('henGiu')}</button> : <button type="button" className="dg" disabled={khoa} onClick={() => datHuy(h.id)}>{qt('henHuy')}</button>}
                {huy === h.id && <button type="button" className="dg" disabled={khoa} onClick={() => { datHuy(null); lam(() => boLich(h.id), qt('henHuyXong')); }}>{qt('henHuyCo')}</button>}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Câu về nháp để riêng của lần đăng bị dở, theo lần đọc nháp gần nhất `d` (layNhap): vừa lấy lại / còn cất trên máy này. */
export const chuLayLai = (d) => (d.daTra ? qt('henDaTra', { so: d.daTra }) : d.conLai ? qt('henConCat', { so: d.conLai }) : '');
export const gopCau = (...c) => c.filter(Boolean).map((x) => x.replace(/\.$/, '')).join('. ');
/** Câu báo sau khi đăng / hẹn xong. */
export const cauXong = (r) => (r.hen ? qt('henXong', { luc: r.hen.luc, so: r.hen.so_muc }) : qt('daCapNhat', { so: r.so_ban }));
/** Nháp chưa lưu trả được mà máy cũng không cất được (trình duyệt chặn kho): nói rõ phần nào phải nhập lại. */
export const chuMat = (r) => (r.mat && !r.giuMay ? qt('henMatHan', { so: r.mat }) : '');
/** "đã hẹn khoảng …" cạnh một nháp. */
export const chuDaHen = (luc) => (luc ? ` · ${qt('henDaHen', { luc })}` : '');
