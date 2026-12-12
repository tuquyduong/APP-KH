import { dungGia } from '../heThong.js';
import { hangMenuThe, giaCot, coDacBiet } from '../giaHang.js';
import { dinhDangGia } from '../dinhDang.js';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import Chu from './Chu.jsx';
import { TheHoiVienChung } from './TheHoiVien.jsx';
import { DacQuyen } from './TheHangLon.jsx';

// Bảng các loại thẻ cho khách CHƯA đăng nhập ở Ưu đãi (KH-UUDAI-GON, góp ý 11:41 — thay thẻ "Trở thành hội viên"): mỗi hàng một loại thẻ, so với "Không thẻ".
// Số CHỈ từ GET /hang (phan_tram, phan_tram_nhom_dac_biet, gói) — cùng danh sách + thứ tự + chữ giá với Menu › Thẻ hội viên (hangMenuThe, giaCot, `menu.the.gia`);
// hạng chỉ cấp ghi đúng chữ của Menu (`menu.the.khongBan`). Cột không hạng nào có số → ẩn cả cột (K3); ô thiếu → "—". Chạm hàng / nút → màn Hạng thành viên.
// Góp ý 12:16: hạng có quyền lợi POS (`quyen_loi[]`) → nút "Đặc quyền ›" mở / gập danh sách ngay dưới hàng (DacQuyen dùng chung với thẻ lớn ở Tài khoản).
const POS = ndDau('ud.the.pos');
const so = (x) => typeof x === 'number' && Number.isFinite(x) && x > 0;
const Trong = () => <span {...ndDau('tier.cmp.trong')}>{nd('tier.cmp.trong')}</span>;
const Pt = ({ x }) => (so(x) ? <b {...POS}><span {...ndDau('tier.cmp.pt')}>{nd('tier.cmp.pt', { phanTram: x })}</span></b> : <Trong />);

function Gia({ h }) {
  if (h.chi_cap === true) return <Chu k="menu.the.khongBan" className="ud-bang-nho" />;
  const c = giaCot(h);
  if (c.gia === null) return <Chu k={c.k} className="ud-bang-nho" />;
  return <span {...POS}><Chu k="menu.the.gia" bien={{ gia: dinhDangGia(c.gia), donVi: nd(c.k, { so: c.so }) }} /></span>;
}

export default function BangLoaiThe({ moHang }) {
  const { dsHang } = dungGia();
  const ds = hangMenuThe(dsHang);
  if (!ndHien('hien.ud.bang') || !ds.length) return null;
  const coGiam = ds.some((h) => so(h.phan_tram)), coDb = coDacBiet(ds);
  const cot = ['ud.bang.the', coGiam && 'ud.bang.giam', coDb && 'ud.bang.db', 'ud.bang.gia'].filter(Boolean);
  const dauTien = ds.find((h) => h.chi_cap !== true) || ds[0];
  return (
    <div className="ud-bang-khoi">
      <div className="sec-head"><Chu k="ud.bang.tieuDe" as="h2" /></div>
      <div className="ud-bang" style={{ '--luoi': `minmax(0,1.25fr) ${'minmax(0,.8fr) '.repeat(cot.length - 2)}minmax(0,1.45fr)` }}>
        <div className="ud-bang-dau">{cot.map((k) => <Chu key={k} k={k} className="o" />)}</div>
        <div className="ud-bang-hang khong">
          <span className="o o-ten"><span className="thv-trong" aria-hidden="true" /><Chu k="ud.bang.khongThe" as="b" /></span>
          {coGiam && <span className="o"><Trong /></span>}
          {coDb && <span className="o"><Trong /></span>}
          <span className="o"><Chu k="tier.cmp.mienPhi" className="ud-bang-nho" /></span>
        </div>
        {ds.map((h) => (
          <div className="ud-bang-muc" key={h.id}>
            <button type="button" className={`ud-bang-hang${h.chi_cap === true ? ' l2' : ''}`} onClick={() => moHang(h.id)}>
              <span className="o o-ten"><TheHoiVienChung co="nho" hang={h} /><b {...POS}>{h.ten}</b></span>
              {coGiam && <span className="o"><Pt x={h.phan_tram} /></span>}
              {coDb && <span className="o"><Pt x={h.phan_tram_nhom_dac_biet} /></span>}
              <span className="o"><Gia h={h} /></span>
            </button>
            <DacQuyen h={h} k={['ud.bang.dq', 'ud.bang.dqGap']} lop="ud-bang-dq" />
          </div>
        ))}
        <div className="ud-bang-chan"><button type="button" className="ud-nut dam" onClick={() => moHang(dauTien.id)} {...ndDau('ud.the.nutMua')}>{nd('ud.the.nutMua')}</button></div>
      </div>
    </div>
  );
}
