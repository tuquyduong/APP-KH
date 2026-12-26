import { useEffect } from 'react';
import { nd, ndAnh, ndDau, ndDs, ndHien } from '../noiDung/nd.js';
import { CHO_TET, MAU_DIP, chonDip, dipDangBat, namTet, trongDip } from '../dipLe.js';
import { bayGio } from '../bayGio.js';
import { khoGioHoatDong } from '../gioHoatDong.js';
import { dungKho } from '../kho.js';
import '../giaoDien/dip_tet.css';

/**
 * Áo đang khoác — theo giờ POS và /admin. `dip`: 'tet' (áo Tết có sẵn) | 'them' (dịp chủ quán tự thêm, `dip.ds`) | null.
 * `ao`: chữ + ảnh của áo; `dau`: khoá /admin để gắn `data-nd` cho từng chỗ. Dùng ở màn mở, Trang chủ, khung.
 */
export function dipHienTai() {
  const hom = bayGio();
  const batNgay = ndHien('dip.tet.batNgay');
  const tet = { ma: 'tet', che: batNgay ? 'bat' : dipDangBat(hom, { theoLich: ndHien('hien.dip.tet') }) ? 'lich' : 'tat' };
  const d = chonDip([...ndDs('dip.ds'), tet], hom);
  if (!d) return { dip: null, nam: '' };
  const co = (ngay) => trongDip(d, ngay); // ngày `ngay` có thuộc chính dịp này không (màn mở: lần đầu của dịp)
  if (d.ma !== 'tet') {
    const dau = () => 'dip.ds';
    return { dip: 'them', nam: '', dau, co, ao: { mau: MAU_DIP.includes(d.mau) ? d.mau : 'do', nenSang: d.nen === 'sang', chuc: d.chuc, chao: [d.chuc, d.nho].filter(Boolean).join(' — '), nhan: d.ten,
      mo: d.anhMo, goc: d.anhGoc, the: d.anhThe, canh: d.anhRoi, hoa: d.anhRoi, hoaNha: d.anhRoi } };
  }
  const nam = namTet(hom), mauA = ndHien('dip.tet.mauA');
  const dau = (k) => ({ chuc: 'dip.tet.chuc', chao: 'dip.tet.chao', nhan: 'dip.tet.nhan', the: 'dip.tet.anhThe', mo: mauA ? 'dip.tet.anhManMoA' : 'dip.tet.anhManMo' }[k]);
  return { dip: 'tet', nam, dau, co, ao: { mau: 'do', nenSang: mauA, chuc: nd('dip.tet.chuc'), chao: nd('dip.tet.chao', { nam }), nhan: nd('dip.tet.nhan', { nam }),
    mo: ndAnh(dau('mo')), goc: ndAnh('dip.tet.anhGoc'), the: ndAnh('dip.tet.anhThe'), canh: ndAnh('dip.tet.anhCanh'), hoa: ndAnh('dip.tet.anhHoa'), hoaNha: ndAnh('dip.tet.anhHoaNha') } };
}
const CAN = { manMo: 'mo', goc: 'goc', the: 'the', roi: 'canh', chao: 'chao', banner: 'nhan' }; // chỗ cần ảnh / chữ: dịp tự thêm bỏ trống → bỏ chỗ đó
const choBat = (h, cho) => !!h.dip && (h.dip === 'tet' ? ndHien(`hien.dip.tet.${cho}`) : !CAN[cho] || !!h.ao[CAN[cho]]);
/** Chỗ `cho` của áo đang khoác có bật không. */
export const tetCo = (cho) => choBat(dipHienTai(), cho);

// Khung (KH-TET-1): đặt lớp `dip-tet` + `tetco-<chỗ>` + bảng màu lên <html> và đường ảnh (biến CSS) — CSS ở giaoDien/dip_tet.css làm phần còn lại; hình rơi chỉ ở Trang chủ.
export default function DipLe() {
  dungKho(khoGioHoatDong); // giờ POS về → tính lại
  const h0 = dipHienTai();
  const { dip } = h0;
  const bat = CHO_TET.filter((c) => choBat(h0, c));
  if (bat.includes('tab') && h0.ao.hoa) bat.push('hoa'); // hoa ở nút đang chọn đi cùng công tắc "thanh tab"
  const anh = dip ? { goc: h0.ao.goc, the: h0.ao.the, canh: h0.ao.canh, hoa: h0.ao.hoa, hoanha: h0.ao.hoaNha } : {};
  const mau = dip ? h0.ao.mau : '';
  const khoa = [dip, mau, bat.join(','), ...Object.values(anh)].join('|');
  useEffect(() => {
    const h = document.documentElement;
    const cu = [...h.classList].filter((c) => c === 'dip-tet' || c.startsWith('tetco-'));
    cu.forEach((c) => h.classList.remove(c));
    if (dip) { h.classList.add('dip-tet'); bat.forEach((c) => h.classList.add(`tetco-${c}`)); h.dataset.dipMau = mau; } else delete h.dataset.dipMau;
    Object.entries(anh).forEach(([k, v]) => h.style.setProperty(`--tet-${k}`, v ? `url("${v}")` : 'none'));
  }, [khoa]);
  if (!bat.includes('roi')) return null;
  return <div className="tet-roi" aria-hidden="true">{[8, 22, 37, 51, 66, 80, 92].map((x, i) => <i key={x} style={{ left: `${x}%`, animationDelay: `${(i * 1.3) % 9}s`, animationDuration: `${8 + (i % 3) * 2}s` }} />)}</div>;
}

/** Nhãn trên banner Trang chủ ("Tết Đinh Mùi" / tên dịp). */
export function NhanTet() {
  const h = dipHienTai();
  return choBat(h, 'banner') ? <span className="tet-nhan" {...ndDau(h.dau('nhan'))}>{h.ao.nhan}</span> : null;
}
/** Hình ở thẻ hội viên. */
export function MaiThe() {
  const h = dipHienTai();
  return choBat(h, 'the') ? <i className="tet-the" aria-hidden="true" {...ndDau(h.dau('the'))} /> : null;
}
/** Nền màn mở của áo: ảnh phóng nhẹ + vài hình nhỏ rơi (ManDau.jsx đặt sau cụm thương hiệu). */
export function NenManMo() {
  const h = dipHienTai();
  if (!choBat(h, 'manMo')) return null;
  return (
    <div className={`tet-mo${h.ao.nenSang ? ' nen-sang' : ''}`} style={{ backgroundImage: `url("${h.ao.mo}")` }} {...ndDau(h.dau('mo'))}>
      {choBat(h, 'roi') && [12, 38, 64, 88].map((x, i) => <i key={x} style={{ left: `${x}%`, animationDelay: `${-i * 2.1}s` }} />)}
    </div>
  );
}
