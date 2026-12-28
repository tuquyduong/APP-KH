import { useEffect } from 'react';
import { nd, ndAnh, ndDau, ndDs, ndHien } from '../noiDung/nd.js';
import { CHO_TET, DUONG_LICH, MAU_AO, aoCuaNgay, boDip, namTet, soSaleGan, trongDip } from '../dipLe.js';
import { HO_GUOM } from '../noiDung/nd/dipCoSan.js';
import { bayGio } from '../bayGio.js';
import { khoGioHoatDong } from '../gioHoatDong.js';
import { dungKho } from '../kho.js';
import '../giaoDien/dip_tet.css';

// Nền ngang có sẵn vẽ theo ảnh dọc mẫu B có sẵn: chủ quán thay ảnh dọc mà chưa thay ảnh ngang → bỏ nền ngang (khỏi lệch bộ), màn rộng dùng ảnh dọc + hai bên mờ.
const nenNgang = (mauA, mo, ngang) => (mauA || (/\/tet\/man_mo_b_ngang\.webp$/.test(ngang) && !/\/tet\/man_mo_b\.webp$/.test(mo)) ? '' : ngang);

/** Bộ ảnh đang dùng của dịp có sẵn: mẫu gốc = các mục `dip.<mã>.anh…`; mẫu chủ quán thêm = dòng `d.hinh` của `dip.<mã>.mauThem` (1 = dòng đầu; dòng đã xoá → về mẫu gốc). */
function boAnh(d) {
  const them = d.hinh > 0 && d !== HO_GUOM ? ndDs(`dip.${d.ma}.mauThem`)[d.hinh - 1] : null;
  return them && them.anhMo ? { toi: them.nen === 'toi', lay: (t) => them[t] || '' } : { toi: d.toi, lay: (t) => ndAnh(`dip.${d.ma}.${t}`) };
}
// Áo của dịp có sẵn (KH-DIP-3): chữ + ảnh ở mục `dip.<mã>.*`; bố cục, màu, chuyển động ở DIP_SAN, chủ quán đặt lại ở `dip.<mã>.dat` (KH-DIP-4). Hồ Gươm (Tết Dương lịch) mượn chữ `dip.duongLich.*`.
function aoSan(d, hom) {
  const k = (t) => `dip.${d.ma}.${t}`, bien = d.lap === 'sale' ? { so: soSaleGan(hom, d.truoc) || '3.3' } : undefined, h = boAnh(d), a = h.lay; // sale mặc thử ngoài ngày → số mẫu
  const chuc = nd(k('chuc'), bien), hoGuom = d.anh === HO_GUOM.anh;
  const ao = { mau: d.mau, bangRon: d.bangRon || '', nenSang: !h.toi, cd: d.cd, giua: !!d.giua, chuc, chao: hoGuom ? nd(k('chao')) : [chuc, nd(k('nho'))].filter(Boolean).join(' — '), nhan: nd(k('nhan'), bien),
    mo: a('anhMo'), ngang: a('anhNgang'), lon: ndHien('hien.dip.anhLon') ? a('anhLon') : '', goc: a('anhGoc'), the: a('anhThe'), canh: d.roi.startsWith('/') ? d.roi : a(d.roi === 'nha' ? 'anhNha' : 'anhKhac'), hoa: a('anhKhac'), hoaNha: a('anhNha') };
  return { dip: 'san', nam: '', ao, dau: (t) => k({ chao: hoGuom ? 'chao' : 'chuc', mo: 'anhMo', the: 'anhThe' }[t] || t) };
}

/**
 * Áo đang khoác — theo giờ POS và /admin. `dip`: 'tet' (áo Tết có sẵn) | 'san' (21 dịp có sẵn, Hồ Gươm) | 'them' (dịp chủ quán tự thêm, `dip.ds`) | null.
 * `ao`: chữ + ảnh của áo; `dau`: khoá /admin để gắn `data-nd` cho từng chỗ. Dùng ở màn mở, Trang chủ, khung.
 */
export function dipHienTai() {
  const hom = bayGio(), bo = boDip({ hien: ndHien, chu: nd, ds: ndDs });
  const d = aoCuaNgay(bo, hom);
  if (!d) return { dip: null, nam: '' };
  // Ngày `ngay` có thuộc chính dịp này không (màn mở: lần đầu của dịp chạy đủ dài). Hôm đó mặc áo khác (Ông Táo trước Tết, 22/12 trước Noel, đợt sale trước) → không.
  const co = (ngay) => { if (!trongDip(d, ngay)) return false; const c = aoCuaNgay(bo, ngay); return c === d ? d.lap !== 'sale' || soSaleGan(ngay, d.truoc) === soSaleGan(hom, d.truoc) : !(d.anh || (c && c.anh)); };
  if (!d.ma) { // dịp chủ quán tự thêm (dip.ds không có `ma`)
    const dau = () => 'dip.ds', moi = !!d.cd; // áo làm ở /admin/ao: đủ hình, bố cục mới; dịp thêm từ trước giữ bố cục cũ
    return { dip: 'them', nam: '', dau, co, ao: { mau: MAU_AO.includes(d.mau) ? d.mau : 'do', bangRon: moi ? d.bangRon : '', cd: d.cd || '', nenSang: d.nen === 'sang', chuc: d.chuc, chao: [d.chuc, d.nho].filter(Boolean).join(' — '), nhan: d.ten,
      mo: d.anhMo, ngang: d.anhNgang || '', lon: ndHien('hien.dip.anhLon') ? d.anhLon || '' : '', goc: d.anhGoc, the: d.anhThe, canh: d.anhRoi, hoa: d.anhRoi, hoaNha: d.anhNha || d.anhRoi } }; // ndDs đã ghép địa chỉ kho cho mọi ảnh
  }
  if (d.lap && d.anh) return { ...aoSan(d, hom), co };
  if (d.ma === DUONG_LICH.ma && ndHien('dip.duongLich.hoGuom')) return { ...aoSan({ ...HO_GUOM, ...(d.mau ? { mau: d.mau } : {}), ...(d.cd ? { cd: d.cd } : {}), toi: !!d.toi, bangRon: d.bangRon || '' }, hom), co };
  // Tết Nguyên đán và Tết Dương lịch: chung ảnh + 9 công tắc của áo Tết, khác chữ (Tết Dương lịch không nhắc năm âm)
  const nam = namTet(hom), mauA = ndHien('dip.tet.mauA'), goc = d.ma === DUONG_LICH.ma ? 'dip.duongLich' : 'dip.tet';
  const dau = (k) => ({ chuc: `${goc}.chuc`, chao: `${goc}.chao`, nhan: `${goc}.nhan`, the: 'dip.tet.anhThe', mo: mauA ? 'dip.tet.anhManMoA' : 'dip.tet.anhManMo' }[k]);
  return { dip: 'tet', nam, dau, co, ao: { mau: 'do', nenSang: mauA, chuc: nd(dau('chuc')), chao: nd(dau('chao'), { nam }), nhan: nd(dau('nhan'), { nam }),
    mo: ndAnh(dau('mo')), ngang: nenNgang(mauA, ndAnh(dau('mo')), ndAnh('dip.tet.anhNgang')), goc: ndAnh('dip.tet.anhGoc'), the: ndAnh('dip.tet.anhThe'), canh: ndAnh('dip.tet.anhCanh'), hoa: ndAnh('dip.tet.anhHoa'), hoaNha: ndAnh('dip.tet.anhHoaNha') } };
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
  if (h0.ao && h0.ao.lon) bat.push('lon');
  const anh = dip ? { goc: h0.ao.goc, the: h0.ao.the, canh: h0.ao.canh, hoa: h0.ao.hoa, hoanha: h0.ao.hoaNha } : {};
  const mau = dip ? h0.ao.mau : '', cd = (dip && h0.ao.cd) || '', giua = !!(dip && h0.ao.giua);
  const khoa = [dip, mau, cd, giua, bat.join(','), ...Object.values(anh)].join('|');
  useEffect(() => {
    const h = document.documentElement;
    const cu = [...h.classList].filter((c) => c === 'dip-tet' || c.startsWith('tetco-'));
    cu.forEach((c) => h.classList.remove(c));
    if (dip) { h.classList.add('dip-tet'); bat.forEach((c) => h.classList.add(`tetco-${c}`)); h.dataset.dipMau = mau; } else delete h.dataset.dipMau;
    if (cd) h.dataset.dipCd = cd; else delete h.dataset.dipCd; // có kiểu chuyển động = bố cục của dịp có sẵn (dip_tet.css mục 11)
    if (giua) h.dataset.dipGiua = '1'; else delete h.dataset.dipGiua;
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
/** Ảnh lớn Trang chủ của dịp có sẵn (KH-DIP-3): { doc, ngang, khoa } hoặc null → banner giữ ảnh thường. */
export function anhLonDip() {
  const h = dipHienTai();
  return h.ao && h.ao.lon ? { doc: h.ao.lon, ngang: h.ao.ngang, khoa: h.dau('anhLon') } : null;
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
    <div className={`tet-mo${h.ao.nenSang ? ' nen-sang' : ''}${h.ao.ngang ? ' co-ngang' : ''}`} style={{ backgroundImage: `url("${h.ao.mo}")`, '--tet-ngang': h.ao.ngang ? `url("${h.ao.ngang}")` : undefined }} {...ndDau(h.dau('mo'))}>
      {!h.ao.ngang && <b />}
      {choBat(h, 'roi') && [12, 38, 64, 88].map((x, i) => <i key={x} style={{ left: `${x}%`, animationDelay: `${-i * 2.1}s` }} />)}
    </div>
  );
}
