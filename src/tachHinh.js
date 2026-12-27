// Tự cắt ảnh cho áo dịp lễ (KH-DIP-4): tách nền một màu, cắt tờ 4 hình nhỏ, cắt ảnh lớn Trang chủ từ ảnh ngang, soi chỗ chừa trống. Hàm nhận / trả ImageData hoặc canvas, không gọi mạng.
const kep = (x) => Math.max(0, Math.min(1, x));
const taoCv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };

/** Màu nền = trung vị của các điểm ở mép ảnh. */
export function mauNen({ data, width: w, height: h }) {
  const r = [[], [], []], lay = (x, y) => { const i = (y * w + x) * 4; for (let k = 0; k < 3; k++) r[k].push(data[i + k]); };
  for (let i = 0; i < 60; i++) { const x = Math.floor((i / 60) * w), y = Math.floor((i / 60) * h); lay(x, 1); lay(x, h - 2); lay(1, y); lay(w - 2, y); }
  return r.map((a) => a.sort((m, n) => m - n)[a.length >> 1]);
}

/** Tách nền tại chỗ. Nền màu rực (xanh dương của câu lệnh) → tách theo màu, giữ được khói mờ; nền trắng / nhạt → loang từ mép vào, không ăn vào phần trắng bên trong hình. */
export function tachNen(im) {
  const { data: d, width: w, height: h } = im, nen = mauNen(im), c = nen.indexOf(Math.max(...nen)), kh = [0, 1, 2].filter((k) => k !== c), hieu = nen[c] - Math.max(nen[kh[0]], nen[kh[1]]);
  if (hieu > 70) {
    for (let i = 0; i < d.length; i += 4) {
      const x = d[i + c] - Math.max(d[i + kh[0]], d[i + kh[1]]), tham = d[i + c] > 30 ? x / d[i + c] : 0; // `tham`: bóng đổ trên nền cũng là nền, chỉ tối hơn → so theo tỉ lệ màu, không để lại viền đen
      const a = 1 - Math.max(kep((x - 14) / (hieu * 0.72 - 14)), kep((tham - 0.1) / ((hieu / nen[c]) * 0.72 - 0.1)));
      if (a > 0.02 && a < 1) for (let k = 0; k < 3; k++) d[i + k] = Math.round(255 * kep((d[i + k] - (1 - a) * nen[k]) / a / 255)); // trả lại màu thật ở viền (bỏ phần nền lẫn vào)
      d[i + c] = Math.min(d[i + c], Math.max(d[i + kh[0]], d[i + kh[1]]) + 6);
      d[i + 3] = Math.round(d[i + 3] * a);
    }
    return im;
  }
  const xa = (i) => Math.max(Math.abs(d[i] - nen[0]), Math.abs(d[i + 1] - nen[1]), Math.abs(d[i + 2] - nen[2])), da = new Uint8Array(w * h), hang = [];
  const vao = (p) => { if (!da[p] && xa(p * 4) < 26) { da[p] = 1; hang.push(p); } };
  for (let x = 0; x < w; x++) { vao(x); vao((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { vao(y * w); vao(y * w + w - 1); }
  while (hang.length) { const p = hang.pop(), x = p % w; d[p * 4 + 3] = 0; if (x) vao(p - 1); if (x < w - 1) vao(p + 1); if (p >= w) vao(p - w); if (p < w * (h - 1)) vao(p + w); }
  return im;
}

/** Khung bao phần còn thấy; trống trơn → null. */
export function khungHinh({ data, width: w, height: h }, nguong = 40) {
  let a = w, b = h, c = -1, e = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > nguong) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > e) e = y; }
  return c < 0 ? null : { x: a, y: b, w: c - a + 1, h: e - b + 1 };
}

/** Chùm góc phải dày ở bên PHẢI; máy vẽ hay vẽ ngược → cần lật ngang không. */
export function canLat({ data, width: w, height: h }) {
  let t = 0, p = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = data[(y * w + x) * 4 + 3]; if (x < w / 3) t += a; else if (x > (w * 2) / 3) p += a; }
  return t > p;
}

/** Một phần của ảnh → canvas đã tách nền, cắt sát. `vuong`: đặt giữa khung vuông; `goc`: tự lật cho đúng góc phải. */
export function catHinh(im, { x = 0, y = 0, w = im.width, h = im.height, vuong = false, goc = false, nenAnh } = {}) {
  const le = nenAnh === false ? 0 : Math.round(Math.min(w, h) * 0.012); // bỏ viền ngoài: ảnh chụp / nén hay có một sọc lạ ở mép
  x += le; y += le; w -= le * 2; h -= le * 2;
  const cv = taoCv(w, h), g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(im, x, y, w, h, 0, 0, cv.width, cv.height);
  const dt = g.getImageData(0, 0, cv.width, cv.height);
  if (nenAnh !== false) tachNen(dt);
  g.putImageData(dt, 0, 0);
  const k = khungHinh(dt);
  if (!k) return null;
  const canh = vuong ? Math.max(k.w, k.h) * 1.06 : 0, ra = taoCv(canh || k.w, canh || k.h), q = ra.getContext('2d', { willReadFrequently: true });
  q.drawImage(cv, k.x, k.y, k.w, k.h, (ra.width - k.w) / 2, (ra.height - k.h) / 2, k.w, k.h);
  if (goc && canLat(q.getImageData(0, 0, ra.width, ra.height))) { const l = taoCv(ra.width, ra.height), n = l.getContext('2d'); n.translate(l.width, 0); n.scale(-1, 1); n.drawImage(ra, 0, 0); return l; }
  return ra;
}

/** Tờ 4 hình (2 × 2) → { anhGoc, anhThe, anhNha, anhKhac }; ô nào trống thì null. */
export function catTo(im, o = ['anhGoc', 'anhThe', 'anhNha', 'anhKhac']) {
  const w = im.width / 2, h = im.height / 2;
  return Object.fromEntries(o.map((k, i) => [k, catHinh(im, { x: (i % 2) * w, y: (i >> 1) * h, w, h, vuong: k === 'anhNha' || k === 'anhKhac', goc: k === 'anhGoc' })]));
}

/** Ảnh lớn Trang chủ cắt từ ảnh ngang (tỉ lệ 1200 × 650, lấy lệch xuống dưới — nơi có hình chính). */
export function catLon(im) {
  const h = Math.min(im.height, (im.width * 650) / 1200), cv = taoCv(Math.min(1200, im.width), (Math.min(1200, im.width) * h) / im.width);
  cv.getContext('2d').drawImage(im, 0, (im.height - h) * 0.7, im.width, h, 0, 0, cv.width, cv.height);
  return cv;
}

/** Chỗ phải chừa trống, phần trăm của ảnh (đo trên App ở KH-DIP-3). */
export const VUNG_TRONG = { anhMo: [12, 5, 76, 36], anhNgang: [8, 24, 40, 37], anhLon: [3, 6, 44, 88] };
/** Độ rối của chỗ chừa trống: độ lệch chuẩn độ sáng (0–255). Nền trơn có hoa văn chìm < 12; có người, đồ vật > 25. */
export function doRoi(im, k) {
  const v = VUNG_TRONG[k];
  if (!v) return 0;
  const cv = taoCv(48, 48), g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(im, (im.width * v[0]) / 100, (im.height * v[1]) / 100, (im.width * v[2]) / 100, (im.height * v[3]) / 100, 0, 0, 48, 48);
  const d = g.getImageData(0, 0, 48, 48).data, s = [];
  for (let i = 0; i < d.length; i += 4) s.push(d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11);
  const tb = s.reduce((a, b) => a + b, 0) / s.length;
  return Math.sqrt(s.reduce((a, b) => a + (b - tb) ** 2, 0) / s.length);
}
