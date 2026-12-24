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

/** Nhãn điểm của món — chủ quán chọn 23.12 (kiểu F + ngày như G): viên nhỏ góc phải trên ẢNH món (thẻ Menu và Trang món).
 *  Dòng 1 "✦ ×N điểm" (hệ số món v64/v65, lẻ viết "×1,5"; món trong đợt nhân điểm v65 thì là hệ số đợt — một nhãn, không vẽ cả hai);
 *  dòng 2 (chỉ đợt) "tới dd/mm". Quán tắt ở /admin (`hien.mon.heSo`) hoặc món đang giảm Giờ vàng (`anGv` — gvDangGiam) → không vẽ. Đặt TRONG khung ảnh (.prod-img / .detail-hero). */
export function NhanHeSo({ mon, anGv = false }) {
  if (anGv || !ndHien('hien.mon.heSo')) return null; // món đang giảm Giờ vàng: đơn không tích điểm → không hứa "×N điểm" (Điều kiện 8.3)
  const dot = nhanDiemDot(mon), so = dot ? dot.heSo : heSoDiem(mon);
  if (!so) return null;
  return (
    <span className="nhan-he-so">
      <span className="dong" {...ndDau('mon.heSo')}><IcoVe ten="sparkle" s={10} /> {nd('mon.heSo', { so: chuHeSo(so) })}</span>
      {dot && <small {...ndDau('mon.heSoDen')}>{nd('mon.heSoDen', { den: dot.den })}</small>}
    </span>
  );
}
