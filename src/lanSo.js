// Cú gạt của con lăn (KH-LAN-1). Để trình duyệt tự cuộn cột thì gạt ở khe giữa / mép khung, hoặc lăn tới số cuối, là kéo luôn bảng và trang (chủ quán báo 28.12.2026).
// Ở đây khung `.bx` giữ trọn cú gạt: cột gần ngón tay nhất chạy theo, thả ra thì trôi theo đà rồi dừng đúng một số. Vừa thả tay là báo ngay số sẽ dừng (sự kiện `chon-so`) — khách gạt xong bấm Lưu liền thì vẫn lưu đúng giờ, không chờ con lăn trôi hết. Trôi xong báo `lan-xong` để cột về đúng giá trị thật (vd gạt tới 31 mà tháng chỉ có 28 ngày).
export const CAO = 36; // px mỗi dòng (khớp .bx-cot trong bang_ngay.css)
const NGUONG = 5; // px: ít hơn là chạm, không phải gạt
const DA = 340; // ms: đà của cú gạt
const NGHI = 60; // ms: giữ yên tay lâu hơn rồi mới thả → không có đà

/** Chỗ dừng (px, bội của CAO) khi thả ở `top` với vận tốc `v` (px/ms), cột có `so` dòng. */
export const choDung = (top, v, so) => Math.min(so - 1, Math.max(0, Math.round((top + v * DA) / CAO))) * CAO;

/** Gắn vào khung `.bx`; trả hàm gỡ. */
export function ganLan(z) {
  let keo = null, lucGat = -1e9;
  const chay = new Map(); // cột → việc đang trôi
  const dung = (c) => { cancelAnimationFrame(chay.get(c)); chay.delete(c); c.dangTroi = false; };
  const xong = (c) => { dung(c); c.dispatchEvent(new Event('lan-xong')); };
  const troi = (c, dich, ms) => {
    dung(c);
    c.dangTroi = true; // BanhXoay không kéo cột nhảy cóc trong lúc trôi
    c.dispatchEvent(new CustomEvent('chon-so', { detail: dich / CAO }));
    const a = c.scrollTop, t0 = performance.now();
    const buoc = () => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      c.scrollTop = a + (dich - a) * (1 - (1 - k) ** 3);
      if (k < 1) chay.set(c, requestAnimationFrame(buoc)); else xong(c);
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { c.scrollTop = dich; xong(c); return; }
    chay.set(c, requestAnimationFrame(buoc));
  };
  const cotGan = (x) => [...z.querySelectorAll('.bx-cot')].map((c) => { const r = c.getBoundingClientRect(); return [Math.abs(x - (r.left + r.right) / 2), c]; }).sort((a, b) => a[0] - b[0])[0]?.[1];
  const an = (e) => {
    lucGat = -1e9;
    if ((keo && keo.id !== e.pointerId) || e.button) return;
    const c = cotGan(e.clientX);
    if (!c) return;
    const dangTroi = chay.has(c);
    dung(c);
    keo = { c, id: e.pointerId, y0: e.clientY, s0: c.scrollTop, gat: dangTroi, vet: [[performance.now(), e.clientY]] }; // chạm khi đang trôi = giữ lại, không phải chọn số
  };
  const di = (e) => {
    if (!keo || e.pointerId !== keo.id) return;
    if (e.pointerType === 'mouse' && !e.buttons) { keo = null; return; } // chuột đã thả ở ngoài khung
    const d = e.clientY - keo.y0;
    if (!keo.giu) {
      if (Math.abs(d) < NGUONG) return;
      keo.gat = keo.giu = true;
      try { z.setPointerCapture(e.pointerId); } catch { /* ngón đã nhấc */ }
    }
    keo.c.scrollTop = keo.s0 - d;
    keo.vet.push([performance.now(), e.clientY]);
    if (keo.vet.length > 6) keo.vet.shift();
  };
  const tha = (e) => {
    if (!keo || e.pointerId !== keo.id) return;
    const { c, gat, vet } = keo;
    keo = null;
    if (!gat) return;
    const nay = lucGat = performance.now(), [t1, y1] = vet[0], dt = nay - t1;
    const v = vet.length > 1 && dt > 0 && nay - vet[vet.length - 1][0] < NGHI ? (y1 - e.clientY) / dt : 0;
    troi(c, choDung(c.scrollTop, v, c.children.length), Math.min(850, 220 + Math.abs(v) * 200));
  };
  const chanCham = (e) => { if (performance.now() - lucGat < 300) { lucGat = -1e9; e.stopPropagation(); e.preventDefault(); } }; // thả tay sau khi gạt không tính là chạm vào số
  const chanTrang = (e) => { if (keo && keo.giu && e.cancelable) e.preventDefault(); };
  const phim = (e) => { if (chay.has(e.target) && /^Arrow(Up|Down)$/.test(e.key)) xong(e.target); }; // ↑ ↓ khi đang trôi: về số vừa nhận rồi mới đổi một nấc; phím khác không đụng
  let lucTrang = -1e9; // chuột đang lăn bảng mà trôi qua con lăn: để bảng cuộn tiếp, không đổi giờ (con lăn nay luôn mở, KH-NHAC-4)
  const lanTrang = (e) => { if (!z.contains(e.target) || performance.now() - lucTrang < 250) lucTrang = performance.now(); };
  const chuot = (e) => {
    const c = cotGan(e.clientX);
    if (!c || e.ctrlKey) return;
    e.preventDefault();
    if (performance.now() - lucTrang < 250) { (z.closest('.panel') || document.scrollingElement).scrollTop += e.deltaMode ? e.deltaY * CAO : e.deltaY; return; }
    dung(c);
    c.scrollTop += Math.max(-CAO, Math.min(CAO, e.deltaMode ? e.deltaY * CAO : e.deltaY));
    clearTimeout(c.henLan);
    c.henLan = setTimeout(() => troi(c, choDung(c.scrollTop, 0, c.children.length), 80), 70);
  };
  const viec = [['pointerdown', an], ['pointermove', di], ['click', chanCham, true], ['keydown', phim, true], ['touchmove', chanTrang, { passive: false }], ['wheel', chuot, { passive: false }]];
  const ngoai = ['pointerup', 'pointercancel']; // nghe ở cả trang: ngón / chuột thả ra ngoài khung vẫn biết
  viec.forEach(([ten, f, o]) => z.addEventListener(ten, f, o));
  ngoai.forEach((ten) => document.addEventListener(ten, tha));
  document.addEventListener('wheel', lanTrang, { passive: true, capture: true });
  return () => {
    viec.forEach(([ten, f, o]) => z.removeEventListener(ten, f, o));
    ngoai.forEach((ten) => document.removeEventListener(ten, tha));
    document.removeEventListener('wheel', lanTrang, { capture: true });
    [...chay.keys()].forEach(dung);
    z.querySelectorAll('.bx-cot').forEach((c) => clearTimeout(c.henLan));
  };
}
