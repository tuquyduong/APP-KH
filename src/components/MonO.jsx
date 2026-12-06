import { useState } from 'react';
import { dinhDangGia, dinhDangNgay } from '../dinhDang.js';
import { bieuTuongMon, duongAnhMon } from '../menuLoc.js';
import { nhuCauMon } from '../monPos.js';
import { nd, ndPhan, ndDau, ndDs } from '../noiDung/nd.js';
import { Ico, En } from './BieuTuong.jsx';
import { dungGia } from '../heThong.js';
import { bacThang } from '../giaHang.js';
import { BacGia, NhanGioVang } from './GiaMon.jsx';
import '../giaoDien/menu_deu.css';

const ANH_HONG = new Set(); // URL ảnh đã lỗi trong lượt chạy này → không thử lại (không nhấp nháy)
const GOC_POS = (import.meta.env || {}).VITE_POS_API;

/**
 * Hình món — MỘT chỗ cho mọi ô ảnh: ảnh POS (`anh` v21) → tranh tròn theo nhóm món (demo PIMG). Ảnh lỗi (404 ANH_KHONG_CO…) → mức sau.
 * `phu` = phủ kín ô lớn (Menu, Trang món, Giỏ — object-fit cover); không `phu` = ảnh tròn cỡ `s` (ô nhỏ Tiện ích / Kế hoạch, thẻ topping).
 */
export function AnhMon({ mon, s, phu = false, lop = '' }) {
  const [, ve] = useState(0);
  const goc = duongAnhMon(mon, GOC_POS);
  const anh = goc && !ANH_HONG.has(goc) ? goc : '';
  if (!anh) return <En ten={bieuTuongMon(mon).ic} s={s} lop={lop} />;
  const loi = () => { ANH_HONG.add(anh); ve((x) => x + 1); };
  return <img className={phu ? 'anh-pos' : `pimg ${lop}`} src={anh} alt={mon.ten} loading="lazy" decoding="async" onError={loi} style={phu ? undefined : { width: s, height: s }} />;
}

/** Nhãn của món (demo prod-tags): nhãn Giờ vàng (nếu món đang trong Giờ vàng) rồi nhãn nhu cầu theo `nhu_cau[]` của POS. */
export function NhanNhuCau({ mon, gv }) {
  const goc = ndDs('home.need'); // MỘT nguồn nhãn nhu cầu: `ten` để khớp với món, `nhan` để hiện
  const ds = nhuCauMon(mon).map((t) => goc.find((n) => n.ten === t)).filter(Boolean);
  if (!ds.length && !gv) return null;
  return <div className="prod-tags">{gv && <NhanGioVang tt={gv} />}{ds.map((n) => <span className="pill" key={n.ten}><Ico ten={n.bieuTuong} s={11} /> {n.nhan}</span>)}</div>;
}

/** Dòng "theo số lúc …" khi tồn là số cũ. */
export function DongTonCu({ mon }) {
  return mon.ton_cu && mon.ton_luc ? <div className="care-disclaimer" {...ndDau('mon.tonCu')}>{ndPhan('mon.tonCu', { ngay: dinhDangNgay(mon.ton_luc) })}</div> : null;
}

/** Thẻ món trong lưới Menu / Trang chủ (demo prodCard). con_hang === false → "Hết hàng"; null / true → không hiện chữ. `hang` = số thứ hạng "Bán chạy" (demo .rk). */
export default function MonO({ mon, chon, hang }) {
  const { tt, maGv, dsHang, hangToi } = dungGia();
  const het = mon.con_hang === false;
  const gia = dinhDangGia(mon.gia);
  const gv = tt && maGv.has(mon.ma) ? tt : null;
  const dangGv = !!gv && gv.pha === 'dang';
  const bac = dangGv ? null : bacThang(dsHang, mon, hangToi); // D5: món đang Giờ vàng không hiện giá hạng
  return (
    <div className="prod-card" role="button" tabIndex={0} onClick={() => chon(mon)} onKeyDown={(e) => { if (e.key === 'Enter') chon(mon); }}>
      <div className={`prod-img${het ? ' dim' : ''}`} style={{ background: bieuTuongMon(mon).bg }}>
        <AnhMon mon={mon} s={64} phu />
        {dangGv && <span className="prod-tag">-{gv.phanTram}%</span>}
        {het && <div className="stock-out" {...ndDau('mon.hetHang')}>{nd('mon.hetHang')}</div>}
      </div>
      <div className="prod-body">
        {hang && <span className="rk" {...ndDau('home.rk')}>{nd('home.rk', { so: hang })}</span>}
        <div className="prod-name" {...ndDau('menu.mon')}>{mon.ten}</div>
        {bac ? <BacGia bac={bac} /> : gia && <div className="prod-price"><span className="now">{gia}</span></div>}
        <NhanNhuCau mon={mon} gv={gv} />
        <DongTonCu mon={mon} />
      </div>
    </div>
  );
}
