// Ảnh thẻ hạng của POS đôi khi là ảnh VUÔNG có thẻ đặt giữa nền trơn (ô bán hàng POS cắt vuông — ANH_THE_NHOM_DA_TAI_07122026). Phủ thẳng vào khung thẻ (object-fit: cover)
// thì quanh thẻ lộ viền nền và khung −% trông lệch lên trên (chủ quán 10.12). Ở đây tìm đúng hình thẻ trong ảnh để App phóng / cắt cho thẻ phủ kín khung. KH-THE-ANH-2.
// Hàm thuần (bài thử nạp thẳng) + một hook đọc điểm ảnh bằng canvas (không fetch — K1: chỉ api.js gọi mạng); đọc không được (CORS, trình duyệt cũ) → cover như cũ.
import { useEffect, useState } from 'react';

const NGUONG = 150; // tổng chênh R+G+B so với màu nền: dưới ngưỡng là nền / bóng mờ, trên là thân thẻ
const NEN_GIONG = 40; // 4 góc ảnh phải gần cùng một màu mới coi là "nền trơn"
const TI_LE_MIN = 1.45, TI_LE_MAX = 1.75; // thẻ thật 85,6 × 54 ≈ 1,585
const RONG_MIN = 0.6; // thẻ chiếm ít nhất 60% bề ngang ảnh

/** RGBA `d` (W × H) → { x0, y0, w, h } của hình thẻ nằm giữa nền trơn; không có nền trơn quanh thẻ / không giống thẻ → null. */
export function timKhungThe(d, W, H) {
  if (!d || !(W > 0) || !(H > 0) || d.length < W * H * 4) return null;
  const px = (x, y) => { const i = (y * W + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
  const chenh = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
  const goc = [px(1, 1), px(W - 2, 1), px(1, H - 2), px(W - 2, H - 2)];
  if (goc.some((g) => chenh(g, goc[0]) > NEN_GIONG)) return null;
  const nen = goc[0];
  // Đo theo nhiều hàng / cột rồi lấy mép ngoài cùng: thẻ có vùng sáng gần màu nền (ánh kim giữa thẻ Vàng) không làm hụt mép.
  const mep = (n, dai, lay) => { let a = 0; while (a < dai && chenh(lay(a), nen) <= NGUONG) a++; let b = dai - 1; while (b > a && chenh(lay(b), nen) <= NGUONG) b--; return [a, b]; };
  let x0 = W, x1 = -1, y0 = H, y1 = -1;
  for (const f of [0.3, 0.5, 0.7]) { const y = Math.floor(H * f), [a, b] = mep(y, W, (x) => px(x, y)); if (a < b) { x0 = Math.min(x0, a); x1 = Math.max(x1, b); } }
  for (const f of [0.2, 0.35, 0.5, 0.65, 0.8]) { const x = Math.floor(W * f), [a, b] = mep(x, H, (y) => px(x, y)); if (a < b) { y0 = Math.min(y0, a); y1 = Math.max(y1, b); } }
  if (x1 < x0 || y1 < y0) return null;
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  if (x0 === 0 && y0 === 0 && w === W && h === H) return null; // không có viền nền: ảnh đã đúng khung thẻ
  if (w < W * RONG_MIN || !(h > 0) || w / h < TI_LE_MIN || w / h > TI_LE_MAX) return null;
  return { x0, y0, w, h };
}

/** Khung thẻ trong ảnh → kiểu cho <img> (đơn vị cqw của khung .thv): thẻ trong ảnh phủ đúng bề ngang khung, phần nền ra ngoài bị cắt. */
export function kieuKhungThe(k, W) {
  if (!k || !(W > 0)) return undefined;
  const cq = (n) => `${Math.round(n * 1000) / 1000}cqw`;
  return { inset: 'auto', left: cq((-100 * k.x0) / k.w), top: cq((-100 * k.y0) / k.w), width: cq((100 * W) / k.w), height: 'auto', objectFit: 'fill' };
}

const DA_DO = new Map(); // src → kiểu | null (đo một lần mỗi ảnh trong phiên)

/** Hook: kiểu phóng / cắt cho ảnh thẻ `src` (undefined khi chưa đo xong hoặc không cần). */
export function dungKhungThe(src) {
  const [, ve] = useState(0);
  useEffect(() => {
    if (!src || DA_DO.has(src) || typeof document === 'undefined') return undefined;
    let huy = false;
    DA_DO.set(src, null); // chặn đo trùng khi nhiều thẻ cùng ảnh
    const hinh = new Image(); // ảnh riêng để đọc điểm ảnh (crossOrigin: POS cho phép CORS); ảnh khách thấy vẫn là <img> thường — đọc hỏng chỉ mất phần cắt
    hinh.crossOrigin = 'anonymous'; hinh.decoding = 'async';
    hinh.onload = () => {
      try {
        const W = hinh.naturalWidth, H = hinh.naturalHeight;
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(hinh, 0, 0);
        DA_DO.set(src, kieuKhungThe(timKhungThe(g.getImageData(0, 0, W, H).data, W, H), W) || null);
        if (!huy) ve((x) => x + 1);
      } catch { /* canvas bị chặn → giữ cover như cũ */ }
    };
    hinh.src = src;
    return () => { huy = true; };
  }, [src]);
  return (src && DA_DO.get(src)) || undefined;
}
