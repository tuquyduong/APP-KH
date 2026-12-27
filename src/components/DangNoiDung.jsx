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

/**
 * `nhap`: khoá → nháp · `nut`: chữ nút khi đăng ngay · `dang({ luc?, giu })`: gửi, trả Promise đúng / sai — `giu` = các nháp để riêng, không gửi lần này · `ten`: tên ngắn của khoá (nếu có).
 */
export default function DangNoiDung({ nhap, nut, khoa, dang, bao, ten = () => '' }) {
  const [hen, datHen] = useState(false);
  const [gio, datGio] = useState('');
  const [hoi, datHoi] = useState(null); // { trung: khoá[], luc: giờ sớm nhất }
  const [doc, datDoc] = useState(false);
  const cho = Object.values(nhap), so = cho.length;
  const gui = async (giu) => { const duoc = await dang({ ...(hen ? { luc: `${gio}:00` } : {}), giu }); datHoi(null); if (duoc) { datHen(false); datGio(''); } }; // hỏng (giờ đã qua…) → giữ ô giờ để sửa
  const bam = async () => {
    datDoc(true);
    try {
      const lich = lichCuaKhoa((await layHen()).data), trung = cho.map((x) => x.khoa).filter((x) => lich[x]);
      if (trung.length) datHoi({ trung, luc: trung.map((x) => lich[x]).sort()[0] }); else await gui([]);
    } catch { bao(qt('henKhongDoc')); }
    datDoc(false);
  };
  const tat = khoa || doc;
  if (hoi) {
    const con = so - hoi.trung.length;
    return (
      <div className="cs-hoi" id="dang-hoi" role="alert">
        <b>{qt('henTrung', { so: hoi.trung.length, luc: hoi.luc })}</b>
        <small>{tenMuc(hoi.trung, ten)}</small>
        <small>{qt(hen ? 'henTrungHen' : 'henTrungNgay')}</small>
        {con > 0 && <button type="button" className="cs-pub" disabled={tat} onClick={() => gui(cho.filter((x) => hoi.trung.includes(x.khoa)))}>{qt(hen ? 'henConLaiHen' : 'henConLai', { so: con })}</button>}
        <button type="button" className="cs-next" disabled={tat} onClick={() => gui([])}>{qt(hen ? 'henTatCaHen' : 'henTatCa', { so })}</button>
        <button type="button" className="cs-undo" disabled={tat} onClick={() => datHoi(null)}>{qt('henDeSau')}</button>
      </div>
    );
  }
  return (
    <>
      <label className="cs-tick"><input type="checkbox" checked={hen} disabled={tat} onChange={(e) => datHen(e.target.checked)} />{qt('henCo')}</label>
      {hen && <><input className="cs-in" type="datetime-local" value={gio} aria-label={qt('henGio')} onChange={(e) => datGio(e.target.value)} /><div className="cs-hint">{qt('henPhu')}</div></>}
      <button type="button" className="cs-pub" disabled={tat || (hen && !gio)} onClick={bam}>{hen ? qt('henNut', { so }) : nut}</button>
    </>
  );
}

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
                <button type="button" className="dg" disabled={khoa} onClick={() => (huy === h.id ? (datHuy(null), lam(() => huyHen(h.id), qt('henHuyXong'))) : datHuy(h.id))}>{qt(huy === h.id ? 'henHuyCo' : 'henHuy')}</button>
                {huy === h.id && <button type="button" onClick={() => datHuy(null)}>{qt('henGiu')}</button>}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Câu báo sau khi đăng / hẹn xong. */
export const cauXong = (r) => [r.hen ? qt('henXong', { luc: r.hen.luc, so: r.hen.so_muc }) : qt('daCapNhat', { so: r.so_ban }), r.mat ? qt('henMat', { so: r.mat }) : ''].filter(Boolean).join('. ');
/** "đã hẹn khoảng …" cạnh một nháp. */
export const chuDaHen = (luc) => (luc ? ` · ${qt('henDaHen', { luc })}` : '');
