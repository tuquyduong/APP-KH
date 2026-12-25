import { useEffect } from 'react';
import { nd, ndAnh, ndDau, ndHien } from '../noiDung/nd.js';
import { CHO_TET, dipDangBat, namTet } from '../dipLe.js';
import { bayGio } from '../bayGio.js';
import { khoGioHoatDong } from '../gioHoatDong.js';
import { dungKho } from '../kho.js';
import '../giaoDien/dip_tet.css';

/** Dịp đang khoác ('tet' | null) + tên năm âm — theo giờ POS và công tắc /admin. Dùng ở màn mở, Trang chủ, khung. */
export function dipHienTai() {
  const hom = bayGio();
  const dip = dipDangBat(hom, { theoLich: ndHien('hien.dip.tet'), batNgay: ndHien('dip.tet.batNgay') });
  return { dip, nam: dip ? namTet(hom) : '' };
}
/** Chỗ `cho` của áo Tết có đang bật không (dịp đang khoác + công tắc chỗ đó). */
export const tetCo = (cho) => dipHienTai().dip === 'tet' && ndHien(`hien.dip.tet.${cho}`);

// Khung (KH-TET-1): đặt lớp `dip-tet` + `tetco-<chỗ>` lên <html> và đường ảnh (biến CSS) — CSS ở giaoDien/dip_tet.css làm phần còn lại; cánh mai rơi chỉ ở Trang chủ.
export default function DipLe() {
  dungKho(khoGioHoatDong); // giờ POS về → tính lại
  const { dip } = dipHienTai();
  const bat = dip === 'tet' ? CHO_TET.filter((c) => ndHien(`hien.dip.tet.${c}`)) : [];
  const anh = { goc: ndAnh('dip.tet.anhGoc'), the: ndAnh('dip.tet.anhThe'), canh: ndAnh('dip.tet.anhCanh') };
  const khoa = `${dip}|${bat.join(',')}|${anh.goc}|${anh.the}|${anh.canh}`;
  useEffect(() => {
    const h = document.documentElement;
    const cu = [...h.classList].filter((c) => c === 'dip-tet' || c.startsWith('tetco-'));
    cu.forEach((c) => h.classList.remove(c));
    if (dip === 'tet') { h.classList.add('dip-tet'); bat.forEach((c) => h.classList.add(`tetco-${c}`)); }
    Object.entries(anh).forEach(([k, v]) => h.style.setProperty(`--tet-${k}`, v ? `url("${v}")` : 'none'));
  }, [khoa]);
  if (dip !== 'tet' || !bat.includes('roi')) return null;
  return <div className="tet-roi" aria-hidden="true">{[8, 22, 37, 51, 66, 80, 92].map((x, i) => <i key={x} style={{ left: `${x}%`, animationDelay: `${(i * 1.3) % 9}s`, animationDuration: `${8 + (i % 3) * 2}s` }} />)}</div>;
}

/** Nhãn năm trên banner Trang chủ ("Tết Đinh Mùi"). */
export function NhanTet() {
  const { dip, nam } = dipHienTai();
  if (dip !== 'tet' || !ndHien('hien.dip.tet.banner')) return null;
  return <span className="tet-nhan" {...ndDau('dip.tet.nhan')}>{nd('dip.tet.nhan', { nam })}</span>;
}
/** Bông mai ở thẻ hội viên. */
export const MaiThe = () => (tetCo('the') ? <i className="tet-the" aria-hidden="true" {...ndDau('dip.tet.anhThe')} /> : null);
