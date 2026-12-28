// Nhận ảnh chủ quán tải lên ở /admin/ao (KH-DIP-4): soi cỡ, tỉ lệ, chỗ chừa trống; cắt, tách nền (tachHinh.js) thành các hình của áo; nén rồi gửi kho. Trả { anh: { khoá hình: url }, nen, dat, loi, bien }.
import { catHinh, catLon, catTo, doRoi } from './tachHinh.js';
import { GIOI_HAN, taiAnhLen } from './noiDung/khoNoiDung.js';
import { duoiAnh } from './components/CheDoSuaBang.jsx';

/** Bề ngang tối đa khi lưu từng hình (điện thoại nét ba lần vẫn đủ mịn, cả bộ dưới 1 MB). */
export const RONG = { anhMo: 960, anhNgang: 1500, anhLon: 1000, anhKhach: 1280, anhGoc: 480, anhThe: 320, anhNha: 192, anhKhac: 192 };
const TI_LE = { anhMo: 9 / 16, anhNgang: 1.5, anhLon: 1200 / 650, anhKhach: 1.6 };
const LECH = 0.12; // lệch tỉ lệ quá mức này thì báo App sẽ cắt bớt
const ROI = 22, SANG = 120;
const NHO = { anhMo: 720, anhNgang: 1000, to: 900 };

const taoCv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
export async function moAnh(tep) {
  const url = URL.createObjectURL(tep);
  try { const i = new Image(); i.src = url; await i.decode(); return i; } finally { URL.revokeObjectURL(url); }
}
/** Cắt ảnh kín theo tỉ lệ: ảnh dọc giữ mép trên (chỗ logo), ảnh ngang cắt đều hai phía. */
function catTiLe(im, tl, rong, giuTren) {
  const w0 = im.width, h0 = im.height, w = Math.min(w0, h0 * tl), h = w / tl, cv = taoCv(Math.min(rong, w), Math.min(rong, w) / tl);
  cv.getContext('2d').drawImage(im, (w0 - w) / 2, giuTren ? 0 : (h0 - h) / 2, w, h, 0, 0, cv.width, cv.height);
  return cv;
}
const thuNho = (cv, rong) => { if (cv.width <= rong) return cv; const o = taoCv(rong, (cv.height * rong) / cv.width); o.getContext('2d').drawImage(cv, 0, 0, o.width, o.height); return o; };
/** Độ sáng phần trên (nơi có lời chúc) → nền tối thì chữ vàng. */
const nenCua = (im) => { const c = taoCv(8, 8), g = c.getContext('2d'); g.drawImage(im, 0, 0, im.width, im.height * 0.4, 0, 0, 8, 8); const d = g.getImageData(0, 0, 8, 8).data; let t = 0; for (let i = 0; i < d.length; i += 4) t += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; return t / 64 < SANG ? 'toi' : 'sang'; };
/** Góc ảnh đã trong suốt sẵn → không tách nền nữa. */
const daTach = (im) => { const c = taoCv(12, 12), g = c.getContext('2d'); g.drawImage(im, 0, 0, 12, 12); const d = g.getImageData(0, 0, 12, 12).data; return [0, 11, 132, 143].some((p) => d[p * 4 + 3] < 200); };

async function guiKho(cv, kin) {
  const ra = (c, loai, q) => new Promise((ok) => c.toBlob(ok, loai, q));
  for (let c = cv, q = 0.86; ;) {
    let b = await ra(c, 'image/webp', q);
    if (!b || b.type !== 'image/webp') b = kin ? await ra(c, 'image/jpeg', q) : await ra(c, 'image/png'); // Safari không xuất WebP: ảnh nền trong phải là PNG
    if (b.size <= GIOI_HAN.anh_toi_da_byte || c.width < 120) return (await taiAnhLen(b, duoiAnh(b))).url;
    if (q > 0.6 && b.type !== 'image/png') q -= 0.12; else c = thuNho(c, c.width * 0.8);
  }
}

/** `k` = khoá hình, hoặc 'to' (tờ 4 hình nhỏ). Ảnh ngang tự ra thêm banner Trang chủ và nền màn khách; tờ 4 hình ra bốn hình. */
export async function nhanAnh(k, tep) {
  let im;
  try { im = await moAnh(tep); } catch { return { loi: 'mo' }; }
  const co = { w: im.width, h: im.height };
  if (k === 'to') {
    const o = Object.entries(catTo(im)).filter(([, c]) => c), anh = {};
    for (const [t, c] of o) anh[t] = await guiKho(thuNho(c, RONG[t]), false);
    return { anh, ...(o.length === 4 ? { dat: 'du4' } : { loi: 'thieu4' }), bien: { so: o.length } };
  }
  if (!TI_LE[k]) {
    const c = catHinh(im, { vuong: k === 'anhNha' || k === 'anhKhac', goc: k === 'anhGoc', nenAnh: daTach(im) ? false : undefined });
    return c ? { anh: { [k]: await guiKho(thuNho(c, RONG[k]), false) }, dat: 'dat', bien: co } : { loi: 'trong' };
  }
  const tl = TI_LE[k], anh = { [k]: await guiKho(catTiLe(im, tl, RONG[k], k === 'anhMo'), true) };
  if (k === 'anhNgang') { anh.anhLon = await guiKho(thuNho(catLon(im), RONG.anhLon), true); anh.anhKhach = await guiKho(catTiLe(im, TI_LE.anhKhach, RONG.anhKhach), true); }
  const loi = Math.abs(im.width / im.height / tl - 1) > LECH ? 'tiLe' : im.width < (NHO[k] || 0) ? 'nho' : doRoi(im, k) > ROI ? 'roi' : '';
  return { anh, nen: k === 'anhMo' ? nenCua(im) : '', ...(loi ? { loi } : { dat: 'dat' }), bien: co };
}
