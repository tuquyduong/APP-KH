// Bảng điều khiển Áo App (/admin/ao, KH-DIP-4, chủ quán duyệt 28.12.2026) — hàm thuần: đọc mọi áo từ bộ giá trị (bản đang chạy + nháp) và tính các khoá phải ghi khi chủ quán đổi một thứ.
// Không có luật ngày riêng ở đây: trongDip, chonAo, ghepDat, lanMac ở dipLe.js là luật App khách đang dùng.
import { DIP_SAN, DUONG_LICH, TRUONG_DAT, aoCuaNgay, boDip, dipTrung, doiNgay, lanMac } from './dipLe.js';
import { HO_GUOM } from './noiDung/nd/dipCoSan.js';

/** Tám hình của một áo, đúng số thứ tự hiện trên bảng (1 → 8). */
export const KHOA_ANH = ['anhMo', 'anhNgang', 'anhLon', 'anhKhach', 'anhGoc', 'anhThe', 'anhNha', 'anhKhac'];
/** Áo Tết giữ các mục ảnh riêng có từ trước; chỗ nào không có mục thì không đổi được. */
const ANH_TET = { anhMo: 'dip.tet.anhManMo', anhNgang: 'dip.tet.anhNgang', anhGoc: 'dip.tet.anhGoc', anhThe: 'dip.tet.anhThe', anhNha: 'dip.tet.anhHoaNha', anhKhac: 'dip.tet.anhHoa' };
const khoaRieng = (t) => (t === 'anhKhac' ? 'anhRoi' : t); // dịp tự thêm: hình nhỏ mang tên cũ `anhRoi`
export const DONG_RIENG = { ten: '', tu: '', den: '', lap: '1', che: 'lich', xen: 'ngan', chuc: '', nho: '', mau: 'do', nen: 'sang', anhMo: '', anhGoc: '', anhThe: '', anhRoi: '', anhNgang: '', anhLon: '', anhKhach: '', anhNha: '', cd: 'lap', bangRon: '', uu: '' };

/** Bộ đọc cho dipLe.boDip từ hàm `gt(khoá)`. */
export const docTu = (gt) => ({ hien: (k) => gt(k) !== false, chu: (k) => String(gt(k) ?? ''), ds: (k) => (Array.isArray(gt(k)) ? gt(k) : []) });
const anhTu = (f) => Object.fromEntries(KHOA_ANH.map((t) => [t, f(t) || '']));

/** Mọi áo: { id, kieu, ma, ten, ngay, d (dịp đã ghép phần đặt lại), bat, chuc, nho, mau: [{ ten, toi, a }], hinh, sua: chỗ nào đổi được }. */
export function dsAo(gt) {
  const doc = docTu(gt), bo = boDip(doc), tim = (ma) => [...bo.tet, ...bo.san].find((x) => x.ma === ma);
  const san = DIP_SAN.map((x) => {
    const d = tim(x.ma), them = doc.ds(`dip.${x.ma}.mauThem`);
    const mau = [{ ten: '', toi: !!d.toi, a: anhTu((t) => gt(`dip.${x.ma}.${t}`)) }, ...them.map((m) => ({ ten: m.ten, toi: m.nen === 'toi', a: anhTu((t) => m[t]) }))];
    return { id: x.ma, kieu: 'san', ma: x.ma, ten: x.ten, ngay: x.ngay, d, bat: d.che !== 'tat', chuc: doc.chu(`dip.${x.ma}.chuc`), nho: doc.chu(`dip.${x.ma}.nho`), mau, hinh: mau[d.hinh] ? d.hinh : 0, sua: { ngay: true, mau: true, cd: true, themMau: true } };
  });
  const tetAnh = { ten: '', toi: true, a: anhTu((t) => ANH_TET[t] && gt(ANH_TET[t])) }, dl = tim(DUONG_LICH.ma), hoGuom = doc.hien('dip.duongLich.hoGuom');
  const tet = [
    { id: 'duongLich', kieu: 'duongLich', ma: 'duongLich', ten: 'duongLich', d: hoGuom ? { ...HO_GUOM, ...dl, mau: dl.mau || HO_GUOM.mau, cd: dl.cd || HO_GUOM.cd } : { ...dl, mau: 'do', cd: 'roi', bangRon: '' }, bat: dl.che !== 'tat', chuc: doc.chu('dip.duongLich.chuc'), nho: doc.chu('dip.duongLich.chao'),
      mau: [tetAnh, { ten: '', toi: !!dl.toi, a: anhTu((t) => gt(`dip.duongLich.${t}`)) }], hinh: hoGuom ? 1 : 0, sua: { ngay: true, mau: hoGuom, cd: hoGuom } },
    { id: 'tet', kieu: 'tet', ma: 'tet', ten: 'tet', d: { ...tim('tet'), mau: 'do', cd: 'roi' }, bat: tim('tet').che !== 'tat', chuc: doc.chu('dip.tet.chuc'), nho: doc.chu('dip.tet.chao'), mau: [tetAnh], hinh: 0, sua: {} },
  ];
  const rieng = doc.ds('dip.ds').map((x, i) => ({ id: `r${i}`, so: i, kieu: 'rieng', ten: x.ten, d: { ...DONG_RIENG, cd: '', ...x, uu: x.uu === '1', toi: x.nen === 'toi' }, bat: x.che !== 'tat', chuc: x.chuc, nho: x.nho,
    mau: [{ ten: '', toi: x.nen === 'toi', a: anhTu((t) => x[khoaRieng(t)]) }], hinh: 0, sua: { ngay: true, mau: true, cd: true } }));
  return [...rieng, ...tet, ...san];
}
export const mauCua = (ao) => ao.mau[ao.hinh] || ao.mau[0];
/** Dịp có ngày App tự tính (không chọn ngày): Tết Nguyên đán, dịp theo Chủ nhật, ngày sale. */
/** Tên chưa áo nào dùng: "Noel (bản sao)", "Noel (bản sao) 2"… */
export function tenMoi(ten, ds) { const co = new Set(ds.map((x) => x.ten)); let t = ten.slice(0, 24); for (let i = 2; co.has(t); i++) t = `${ten.slice(0, 21)} ${i}`; return t; }
export const tuTinh = (ao) => ao.kieu === 'tet' || ao.d.lap === 'cn' || ao.d.lap === 'sale';
export const lanCua = (ao, hom) => (ao.kieu !== 'tet' && !tuTinh(ao) && (!ao.d.tu || !ao.d.den) ? null : lanMac(ao.d, hom));

/** Áo khách thấy hôm nay theo bộ giá trị `gt` (null = áo ngày thường). */
export function aoHomNay(gt, hom) {
  const bo = boDip(docTu(gt)), d = aoCuaNgay(bo, hom);
  if (!d) return null;
  const ds = dsAo(gt);
  return (d.ma ? ds.find((x) => x.ma === d.ma) : ds.find((x) => x.kieu === 'rieng' && x.d.ten === d.ten && x.d.anhMo === d.anhMo && x.d.tu === d.tu)) || null;
}
/** Áo đang bị giữ "mặc ngay" (null = theo lịch). */
export const aoMacNgay = (gt) => dsAo(gt).find((x) => x.d.che === 'bat') || null;
/** Các áo đang bật có ngày trùng với `ao` trong một năm kể từ lần mặc tới của nó (`l`). */
export function trungNgay(ao, ds, l) {
  if (!l || !ao.bat) return [];
  const co = new Map(ds.filter((x) => x.id !== ao.id && x.bat).map((x) => [x.d, x]));
  return dipTrung(ao.d, [...co.keys()], l.tu).map((d) => co.get(d));
}

// ---------- Ghi: mỗi hàm trả [[khoá, giá trị mới], …] ----------
const riengMoi = (gt, i, f) => [['dip.ds', docTu(gt).ds('dip.ds').map((x, j) => (j === i ? f(x) : x))]];
const giaTriDat = (d) => ({ tu: d.tu || '', den: d.den || '', lap: d.lap || '1' });
/** Đổi phần đặt lại: ngày (`tu`, `den`, `lap`, `truoc`), `uu`, `mau`, `nen`, `cd`, `bangRon`, `hinh`. */
export function ghiDat(gt, ao, x) {
  const coNgay = 'tu' in x || 'den' in x, y = coNgay ? { ...x, ...doiNgay(ao.d, x) } : x;
  if (ao.kieu === 'rieng') return riengMoi(gt, ao.so, (z) => ({ ...z, ...(y.bangRon && !z.cd ? { cd: 'roi' } : {}), ...y })); // băng rôn chỉ có ở bố cục mới (áo có `cd`)
  const k = `dip.${ao.ma}.dat`, cu = docTu(gt).ds(k)[0] || {}, ngay = coNgay || 'lap' in x ? giaTriDat(ao.d) : {};
  const moi = Object.fromEntries(TRUONG_DAT.map((t) => [t, String({ ...cu, ...ngay, ...y }[t] ?? '')]));
  return [[k, Object.values(moi).some(Boolean) ? [moi] : []]];
}
/** Bật / tắt áo. */
export const ghiBat = (gt, ao, bat) => (ao.kieu === 'rieng' ? riengMoi(gt, ao.so, (y) => ({ ...y, che: bat ? 'lich' : 'tat' }))
  : [[`hien.dip.${ao.ma}`, bat], ...(!bat && gt('dip.macNgay') === ao.ma ? [['dip.macNgay', '']] : []), ...(!bat && ao.kieu === 'tet' ? [['dip.tet.batNgay', false]] : [])]);
/** Mặc ngay một áo (null = về theo lịch): mỗi lúc chỉ một áo bị giữ. */
export function ghiMacNgay(gt, ao) {
  const ds = docTu(gt).ds('dip.ds'), ra = [];
  const dsMoi = ds.map((x, i) => (ao && ao.kieu === 'rieng' && ao.so === i ? { ...x, che: 'bat' } : x.che === 'bat' ? { ...x, che: 'lich' } : x));
  if (JSON.stringify(dsMoi) !== JSON.stringify(ds)) ra.push(['dip.ds', dsMoi]);
  return [...ra, ['dip.macNgay', ao && ['san', 'duongLich'].includes(ao.kieu) ? ao.ma : ''], ['dip.tet.batNgay', !!ao && ao.kieu === 'tet']];
}
/** Bộ giá trị để App trong khung "Xem chạy thật" mặc đúng áo `ao`, bất kể ngày và đang bật hay tắt. */
export function giaTriXem(gt, ao, khoa) {
  const ra = Object.fromEntries(khoa.map((k) => [k, gt(k)]));
  if (ao.kieu !== 'rieng') ra[`hien.dip.${ao.ma}`] = true;
  return { ...ra, ...Object.fromEntries(ghiMacNgay(gt, ao)) };
}
/** Lời chúc (`chuc`) và dòng ở Trang chủ (`nho`); dịp tự thêm có thêm `ten`. */
export function ghiChu(gt, ao, truong, v) {
  if (ao.kieu === 'rieng') return riengMoi(gt, ao.so, (y) => ({ ...y, [truong]: v }));
  return [[`dip.${ao.ma}.${truong === 'nho' && ao.kieu !== 'san' ? 'chao' : truong}`, v]];
}
/** Khoá nội dung của một hình trong mẫu đang dùng; '' = hình này không đổi được. */
export const khoaHinh = (ao, t) => (ao.kieu === 'rieng' || (ao.kieu === 'san' && ao.hinh > 0) ? t : ao.kieu === 'tet' || (ao.kieu === 'duongLich' && !ao.hinh) ? ANH_TET[t] || '' : `dip.${ao.ma}.${t}`);
/** Thay hình của mẫu đang dùng. `anh` = { anhMo: url, … }; `nen` = 'sang' | 'toi' khi đổi ảnh màn mở. */
export function ghiAnh(gt, ao, anh, nen = '') {
  const co = Object.entries(anh).filter(([t]) => khoaHinh(ao, t));
  if (ao.kieu === 'rieng') return riengMoi(gt, ao.so, (y) => ({ ...y, ...Object.fromEntries(co.map(([t, u]) => [khoaRieng(t), u])), ...(nen ? { nen } : {}) }));
  if (ao.kieu === 'san' && ao.hinh > 0) {
    const k = `dip.${ao.ma}.mauThem`;
    return [[k, docTu(gt).ds(k).map((x, i) => (i === ao.hinh - 1 ? { ...x, ...Object.fromEntries(co), ...(nen ? { nen } : {}) } : x))]];
  }
  return [...co.map(([t, u]) => [khoaHinh(ao, t), u]), ...(nen && (ao.kieu === 'san' || (ao.kieu === 'duongLich' && ao.hinh)) ? ghiDat(gt, ao, { nen }) : [])];
}
/** Chọn mẫu hình thứ `i` (0 = mẫu gốc). */
export const ghiChonMau = (gt, ao, i) => (ao.kieu === 'duongLich' ? [['dip.duongLich.hoGuom', i === 1]] : ghiDat(gt, ao, { hinh: i ? String(i) : '' }));
/** Thêm một mẫu trống cho dịp có sẵn rồi dùng luôn mẫu đó (chưa có ảnh màn mở thì App vẫn mặc mẫu gốc). */
export function ghiThemMau(gt, ao, ten) {
  const k = `dip.${ao.ma}.mauThem`, ds = docTu(gt).ds(k);
  return [[k, [...ds, { ten, nen: 'sang', ...Object.fromEntries(KHOA_ANH.map((t) => [t, ''])) }]], ...ghiDat(gt, ao, { hinh: String(ds.length + 1) })];
}
export function ghiXoaMau(gt, ao) {
  const k = `dip.${ao.ma}.mauThem`;
  return [[k, docTu(gt).ds(k).filter((_, i) => i !== ao.hinh - 1)], ...ghiDat(gt, ao, { hinh: '' })];
}
export const ghiThemAo = (gt, dong) => [['dip.ds', [...docTu(gt).ds('dip.ds'), { ...DONG_RIENG, ...dong }]]];
/** Nhân bản thành áo của quán: giữ hình, chữ, màu; ngày để trống cho chủ quán đặt. */
export function ghiNhanBan(gt, ao, ten) {
  const m = mauCua(ao), chu = (s) => String(s || '').replace(/\s*\{\w+\}/g, '');
  return ghiThemAo(gt, { ten: ten.slice(0, 24), chuc: chu(ao.chuc), nho: ao.kieu === 'san' || ao.kieu === 'rieng' ? chu(ao.nho) : '', mau: ao.d.mau || 'do', cd: ao.d.cd || 'roi', bangRon: ao.d.bangRon || '', nen: m.toi ? 'toi' : 'sang', ...Object.fromEntries(KHOA_ANH.map((t) => [khoaRieng(t), m.a[t]])) });
}
export const ghiXoaAo = (gt, ao) => [['dip.ds', docTu(gt).ds('dip.ds').filter((_, i) => i !== ao.so)]];
