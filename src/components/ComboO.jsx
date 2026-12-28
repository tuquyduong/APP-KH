import { dinhDangGia } from '../dinhDang.js';
import { bieuTuongMon, duongAnhMon } from '../menuLoc.js';
import { dungGia } from '../heThong.js';
import { bacThang, giaChoKhach } from '../giaHang.js';
import { nd, ndDau } from '../noiDung/nd.js';
import { AnhPos, dungAnhPos } from './MonO.jsx';
import { BacGia } from './GiaMon.jsx';
import { En } from './BieuTuong.jsx';
import Chu from './Chu.jsx';
import { bam } from './bam.js';
import '../giaoDien/combo.css';

const GOC_POS = (import.meta.env || {}).VITE_POS_API;
const POS = ndDau('cb.pos');

/** Ảnh một món trong combo: TRỌN ảnh trong khung vuông, không cắt góc (chủ quán 28.12 13:15). Món không có ở /menu hoặc chưa có ảnh → biểu tượng nhóm. */
export function AnhTron({ mon, ten, s = 40 }) {
  const m = mon || { ten };
  return <span className="cb-anh" style={{ background: bieuTuongMon(m).bg }}><AnhPos duong={duongAnhMon(m, GOC_POS)} lop="cb-anh-img" alt={ten} dau={POS} thay={<En ten={bieuTuongMon(m).ic} s={s} />} /></span>;
}

/** Hình của combo: ảnh quán đặt cho combo; chưa có → ảnh từng món (`dsMon` = [{ mon, ten }]). */
export function HinhCombo({ combo, dsMon, lon = false }) {
  const [anh, loi] = dungAnhPos(duongAnhMon(combo, GOC_POS));
  if (anh) return <span className={`cb-hinh${lon ? ' lon' : ''}`}><span className="cb-anh" style={{ background: bieuTuongMon({}).bg }}><img className="cb-anh-img" src={anh} alt={combo.ten} loading="lazy" decoding="async" onError={loi} {...POS} /></span></span>;
  const tung = <span className="cb-hinh-tung" data-so={Math.min(dsMon.length, 4)}>{dsMon.slice(0, 4).map((x, i) => <AnhTron key={i} mon={x.mon} ten={x.ten} s={lon ? 72 : 34} />)}</span>;
  return <span className={`cb-hinh${lon ? ' lon' : ''}`}>{tung}</span>;
}

/** [{ mon, ten }] của các lựa chọn để vẽ hình. */
export const monCuaChon = (luaChon, ds) => luaChon.filter(Boolean).map((x) => ({ mon: ds.find((m) => m.ma === x.ma), ten: x.ten }));

/** Thẻ combo ở Menu / Ưu đãi: hình · tên · từng món một dòng · "Mua lẻ" gạch · bảng giá các hạng (hoặc một giá). Hết → mờ, vẫn mở xem được. */
export default function ComboO({ combo, ds, mo }) {
  const { dsHang, hangToi } = dungGia();
  const sanCo = combo.o.map((o) => o.ds[0]);
  const bac = combo.motGia ? null : bacThang(dsHang, combo, hangToi);
  return (
    <div className={`prod-card cb-the${combo.het ? ' het' : ''}`} {...bam(() => mo(combo))}>
      <div className="cb-hang">
        <HinhCombo combo={combo} dsMon={monCuaChon(sanCo, ds)} />
        <div className="cb-chu">
          <div className="cb-ten" {...POS}>{combo.ten}</div>
          <ul {...POS}>{sanCo.map((x, i) => <li key={i}>{x.ten}</li>)}</ul>
          {combo.het ? <Chu k="cb.het" as="div" className="cb-het-chu" /> : combo.giaLe !== null && <GiaLe gia={combo.giaLe} />}
        </div>
      </div>
      {bac ? <BacGia bac={bac} /> : <div className="cb-mot-gia"><b {...POS}>{dinhDangGia(giaChoKhach(combo, hangToi))}</b>{combo.motGia && <Chu k="cb.motGia" as="small" />}</div>}
    </div>
  );
}

/** "Mua lẻ 50.000đ" gạch — tổng giá lẻ quầy gửi, chỉ khi cao hơn giá combo. */
export const GiaLe = ({ gia, lop = '' }) => <div className={`cb-gia-le ${lop}`}><Chu k="cb.muaLe" /> <s {...POS}>{dinhDangGia(gia)}</s></div>;

/** Khối "Combo" (tiêu đề + các thẻ) dùng chung Menu và Ưu đãi; không combo → không vẽ. `dau` = phần tử tiêu đề. */
export function KhoiCombo({ dsCombo, ds, mo, dau }) {
  if (!dsCombo.length) return null;
  return <div className="cb-khoi">{dau}<div className="cb-luoi">{dsCombo.map((c) => <ComboO key={c.ma} combo={c} ds={ds} mo={mo} />)}</div></div>;
}

/** Từng món của một dòng combo: tên bên trái, tiền chênh bên phải, topping thụt vào. `ds` = [{ ten, chenh, top: [{ ma, ten, so_phan, tien? }] }]. */
export function MonTrongCombo({ ds }) {
  return (
    <div className="cb-gom">
      {ds.map((x, i) => (
        <div key={i}>
          <div className="cb-gom-d" {...POS}><span>{x.ten}</span>{x.chenh > 0 && <em>+{dinhDangGia(x.chenh)}</em>}</div>
          {x.top.map((t) => <div className="cb-gom-d tp" key={t.ma} {...ndDau('gio.top')}><span>{nd('gio.top', { ds: `${t.ten || t.ma} ×${t.so_phan}` })}</span>{t.tien !== undefined && t.tien !== null && <em {...POS}>{dinhDangGia(t.tien)}</em>}</div>)}
        </div>
      ))}
    </div>
  );
}
/** Dòng combo của đơn (thanhPhanDong) → dữ liệu MonTrongCombo (tiền topping = số quầy ghi). */
export const monTuThanhPhan = (tp) => tp.map((x) => ({ ten: x.ten, chenh: x.chenh, top: x.topping.map((t) => ({ ma: t.ma, ten: t.ten, so_phan: t.so_phan, tien: t.thanh_tien })) }));
