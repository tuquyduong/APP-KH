import { docHoaDon, laDongGiam, nhomHoaDon } from '../hoaDon.js';
import { dinhDangGia } from '../dinhDang.js';
import { Ico } from './BieuTuong.jsx';
import { nd, ndDau } from '../noiDung/nd.js';
import '../giaoDien/hoa_don.css';

// Vẽ tờ hoá đơn giao khách (don.hoa_don[]) đúng thứ tự POS trả. Không tính tiền: chữ ở `trai` / `phai` đã dựng sẵn. Một dòng — dùng chung với Chi tiết đơn gọn (Don.jsx).
export function Dong({ d }) {
  const nhom = nhomHoaDon(d.loai);
  if (!d.trai && !d.phai) return null; // dòng POS gửi trống (hoặc số bill rỗng): không vẽ khối trống
  if (d.loai === 'so_bill' && !d.phai) return null;
  if (nhom === 'canh_bao') return <div className="nt-state" role="alert"><Ico ten="warning" s={16} /><div {...ndDau('hd.dong')}>{[d.trai, d.phai].filter(Boolean).join(' ')}</div></div>;
  if (nhom === 'dau') {
    const chu = d.loai === 'so_bill' ? nd('hd.soBill', { so: d.phai }) : d.loai === 'gio' ? [d.trai, d.phai].filter(Boolean).join(' · ') : [d.trai, d.phai].filter(Boolean).join(' ');
    return <div className={`hd-dau${d.dam ? ' dam' : ''}`} {...ndDau(d.loai === 'so_bill' ? 'hd.soBill' : 'hd.dong')}>{chu}</div>;
  }
  if (nhom === 'tieu_de') return <div className="hd-tieu-de" {...ndDau('hd.dong')}>{d.trai || d.phai}</div>;
  if (nhom === 'chan') return <div className="hd-chan" {...ndDau('hd.dong')}>{[d.trai, d.phai].filter(Boolean).join(' ')}</div>;
  const giam = laDongGiam(d.loai);
  const tong = d.loai === 'tong';
  return (
    <div {...ndDau('hd.dong')} className={`summary-row hd-dong${giam ? ' discount' : ''}${tong ? ' total' : ''}${d.dam && !tong ? ' dam' : ''}`}>
      <span>{d.trai}{d.ghiChu && <div className="hd-ghi">{d.ghiChu}</div>}</span>
      <span>{d.gach && <span className="hd-gach">{d.gach}</span>}{d.phai}</span>
    </div>
  );
}

/** Dòng topping dưới một ly (v20, `toppingDong` của datDon.js): "+ Táo đỏ ×2   10.000đ" thụt vào — số tiền NGUYÊN `thanh_tien` POS, App không tự cộng. */
export function DongTopping({ ds }) {
  return (ds || []).map((t) => (
    <div className="summary-row top-dong" key={t.ma}><span {...ndDau('gio.top')}>{nd('gio.top', { ds: `${t.ten || t.ma} ×${t.so_phan}` })}</span><span {...ndDau('gio.tien')}>{dinhDangGia(t.thanh_tien)}</span></div>
  ));
}

export default function HoaDonKhach({ don }) {
  return docHoaDon(don).map((d, i) => <Dong d={d} key={i} />);
}
