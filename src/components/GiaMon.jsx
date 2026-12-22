import { dinhDangGia, dinhDangSoTien } from '../dinhDang.js';
import { chuNhanMon } from '../gioVang.js';
import { heSoDiem, nhanDiemDot, chuHeSo } from '../giaHang.js';
import { nd, ndPhan, ndDau, ndHien } from '../noiDung/nd.js';
import { IcoVe } from './BieuTuong.jsx';
import GvDem from './GvDem.jsx';

// Phần giá của demo: bậc thang giá các hạng (ladder / ladderD), nhãn Giờ vàng (gvTag), ghi chú ở Trang món (gvDetail).
// `bac` từ giaHang.bacThang: [{ ten, gia, laToi }] — số cột theo số hạng POS trả (demo cố định 3). Mọi con số là giá POS gửi, App không tính.
const lopMau = (i) => `l${Math.min(i, 2)}`;

export function BacGia({ bac }) {
  return (
    <div className="lad" style={{ gridTemplateColumns: `repeat(${bac.length},1fr)` }}>
      {bac.map((c, i) => <div key={i} className={c.laToi ? `me ${lopMau(i)}` : ''}><small>{c.ten}</small><b>{dinhDangSoTien(c.gia)}</b></div>)}
    </div>
  );
}

export function BacGiaChiTiet({ bac }) {
  return (
    <div className="ladd" style={{ gridTemplateColumns: bac.map((c) => (c.laToi ? '1.25fr' : '1fr')).join(' ') }}>
      {bac.map((c, i) => (
        <div key={i} className={c.laToi ? `me ${lopMau(i)}` : ''}>
          <small>{c.laToi && <span className="gem" />}{c.ten}</small><b>{dinhDangGia(c.gia)}</b><span className="tag" {...(c.laToi ? ndDau('gia.cuaBan') : {})}>{c.laToi ? nd('gia.cuaBan') : ' '}</span>
        </div>
      ))}
    </div>
  );
}

/** Giá món có ưu đãi đang chạy (v54 — demo prodCard / renderDetail khi p.flash): giá của khách đậm + giá gốc gạch (`.old`). `lon` = Trang món (.detail-price-row). Số POS (🔒 mon.dot). */
export function GiaUuDai({ uu, goc, lon = false }) {
  const g = dinhDangGia(goc);
  return (
    <div className={lon ? 'detail-price-row' : 'prod-price'} {...ndDau('mon.dot')}>
      <span className="now">{dinhDangGia(uu.gia)}</span>{g && goc !== uu.gia && <span className="old">{g}</span>}
    </div>
  );
}

/**
 * Nhãn trên ô món Giờ vàng: đang giảm → "Giờ vàng −50%" (nền đỏ); ngoài giờ → "… từ 20:00". `pt` = % của CHÍNH món (ptMon — v62 mức riêng).
 * v62 `sap` (gvSapHien của món — POS báo trước giá Giờ vàng, CHƯA chạy): nhãn MỜ "Mở lúc 19:00 · 15.000đ" (luật GV-TRUOC-1); khách vẫn mua giá thường tới giờ.
 */
export function NhanGioVang({ tt, pt = tt.phanTram, sap = null }) {
  const dang = tt.pha === 'dang';
  if (sap) return <span className="pill gv gv-sap" {...ndDau('gv.nhan.truocGia')}><IcoVe ten="clock" s={11} /> {nd('gv.nhan.truocGia', { batDau: sap.batDau, gia: dinhDangGia(sap.gia) })}</span>;
  const khoa = `gv.nhan.${['dang', 'sau', 'cho'].includes(tt.pha) ? tt.pha : 'truoc'}`; // khớp chuNhanMon (gioVang.js)
  return <span className={`pill gv${dang ? ' on' : ''}`} {...ndDau(khoa)}><IcoVe ten={dang ? 'bolt' : 'clock'} s={11} /> {chuNhanMon(tt, pt)}</span>;
}

/** Ghi chú Giờ vàng ở Trang món. `pt` = % của món (v62); `sap` = giá báo trước của cỡ đang chọn (v62) → "…: còn 15.000đ (−50%). Đặt trước 19:00 vẫn tính giá thường." */
export function GhiChuGioVang({ tt, pt = tt.phanTram, sap = null }) {
  if (tt.pha === 'dang') {
    return (
      <div className="gv-note on"><IcoVe ten="bolt" s={14} /> <span><b {...ndDau('gv.ghi.dangB')}>{ndPhan('gv.ghi.dangB', { phanTram: pt })}</b> · <GvDem kieu="short" />{`. ${nd('gv.ghi.dangDuoi')}`}</span></div>
    );
  }
  const cuoi = sap
    ? <span {...ndDau('gv.ghi.sapC')}>{ndPhan('gv.ghi.sapC', { gia: dinhDangGia(sap.gia), phanTram: sap.pt, batDau: sap.batDau })}</span>
    : ndPhan('gv.ghi.truocC', { phanTram: pt });
  return (
    <div className="gv-note"><IcoVe ten="clock" s={14} /> <span>{ndPhan('gv.ghi.truocA')}<b {...ndDau('gv.ghi.truocB')}>{ndPhan('gv.ghi.truocB', { batDau: tt.batDau, ketThuc: tt.ketThuc })}</b>{cuoi}</span></div>
  );
}

/** Nhãn điểm của món: v64/v65 "×N điểm" (hệ số món > 1, lẻ được) hoặc v65 "×N điểm tới dd/mm" (đợt nhân điểm — thay nhãn món); quán tắt ở /admin (`hien.mon.heSo`) → không vẽ. `lop` = lớp thêm theo chỗ đặt. */
export const coNhanHeSo = (mon) => (!!nhanDiemDot(mon) || !!heSoDiem(mon)) && ndHien('hien.mon.heSo'); // v65: món hệ số 1 trong đợt nhân điểm cũng có nhãn
// v65: đợt nhân điểm (nhan_diem_dot) THAY nhãn hệ số món — không vẽ cả hai; hệ số lẻ viết "×1,5".
export function NhanHeSo({ mon, lop = '' }) {
  if (!ndHien('hien.mon.heSo')) return null;
  const dot = nhanDiemDot(mon), n = dot ? null : heSoDiem(mon);
  if (!dot && !n) return null;
  const khoa = dot ? 'mon.heSoDot' : 'mon.heSo';
  return <span className={`nhan-he-so${lop ? ` ${lop}` : ''}`} {...ndDau(khoa)}><IcoVe ten="sparkle" s={10} /> {dot ? nd(khoa, { so: chuHeSo(dot.heSo), den: dot.den }) : nd(khoa, { so: chuHeSo(n) })}</span>;
}
