import { nhanMon } from '../monPos.js';
import { ndDau } from '../noiDung/nd.js';
import '../giaoDien/menu_deu.css'; // chip nhãn (.nhan-mon) — Trang chủ có thể vẽ trước khi Menu nạp

// Chip nhãn món của POS (hợp đồng v52, KH-NHAN-MON): tên + màu nền / màu chữ do chủ quán đặt ở POS (Cài đặt › App khách hàng › Nhãn món) — nhóm A, App vẽ nguyên
// đúng thứ tự, không lọc / cắt. Màu là DỮ LIỆU POS gán thẳng vào style (không phải màu của App — K9 chỉ soát màu viết trong mã). Không nhãn → không vẽ gì.
// `giuCho` (thẻ món): không nhãn vẫn vẽ một dòng trống cùng cao → mọi thẻ trong hàng lưới có tên, giá thẳng hàng (KH-THE-MON-1 A1).
export default function NhanMon({ mon, lop = '', giuCho = false }) {
  const ds = nhanMon(mon);
  if (!ds.length) return giuCho ? <div className={`nhan-mon nhan-trong${lop ? ` ${lop}` : ''}`} aria-hidden="true" /> : null;
  return (
    <div className={`nhan-mon${lop ? ` ${lop}` : ''}`} {...ndDau('mon.nhan')}>
      {ds.map((n, i) => <span key={`${n.ma || ''}${i}`} className="nhan-chip" style={{ ...(n.mau ? { background: n.mau } : {}), ...(n.mauChu ? { color: n.mauChu } : {}) }}>{n.ten}</span>)}
    </div>
  );
}
