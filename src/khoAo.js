// Đọc / ghi nháp cho bảng Áo App: đổi tới đâu tự lưu nháp tới đó, từng khoá một, gộp các lần đổi liền nhau. Khách chỉ thấy sau khi Đăng (cùng cửa kho với Chế độ sửa — khoNoiDung.js).
import { useEffect, useRef, useState } from 'react';
import { DANH_MUC } from './noiDung/nd/index.js';
import { banDangDung, hopLe } from './noiDung/nd.js';
import { boNhap, hoiBanMoi, layHen, layNhap, luuNhap } from './noiDung/khoNoiDung.js';
import { giaTriChay } from './components/CheDoSuaBang.jsx';

export const MUC = new Map(DANH_MUC.map((m) => [m.khoa, m]));
export const laKhoaAo = (k) => /^(hien\.)?dip\./.test(k);
const CHO_GOM = 700; // ms: gõ chữ, kéo ngày liền tay thì gom thành một lần lưu
const xep = (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v);
const giong = (a, b) => JSON.stringify(a, xep) === JSON.stringify(b, xep); // kho có thể trả các trường theo thứ tự khác

/** `khiTrung(khoá[])`: gọi ngay khi thấy chỗ máy khác vừa sửa nên không ghi đè. */
export function dungKhoAo(khiTrung) {
  const [nhap, datNhap] = useState(null); // khoá → nháp trên kho; null = chưa tải
  const [tam, datTam] = useState({}); // khoá → giá trị chưa lưu xong
  const [lich, datLich] = useState(null);
  const [loi, datLoi] = useState('');
  const [dangLuu, datDangLuu] = useState(false);
  const r = useRef({ nhap: {}, tam: {}, nen: {}, soBan: banDangDung().so_ban, hen: 0, chay: null, cuoi: {} }).current;
  /** Giá trị trên kho (nháp, không có thì bản đang chạy) — `gt` thêm phần đang sửa chưa lưu. */
  const tren = (k) => { const m = MUC.get(k), n = r.nhap[k]; return n && hopLe(m, n.gia_tri) ? n.gia_tri : giaTriChay(m); };
  const gt = (k) => (!MUC.has(k) ? undefined : k in r.tam ? r.tam[k] : tren(k));

  const tai = async () => {
    const d = await layNhap();
    if (d.so_ban !== banDangDung().so_ban) await hoiBanMoi();
    r.nhap = Object.fromEntries((d.nhap || []).map((x) => [x.khoa, x])); r.soBan = d.so_ban; r.cuoi = d;
    datNhap(r.nhap);
    layHen().then((x) => datLich(x.data || []), () => datLich(null));
    return r.nhap;
  };
  /**
   * Gửi hết phần chưa lưu. Trả true khi không còn gì chờ; hỏng → giữ nguyên trên màn, hiện lý do, chờ "Thử lại".
   * Trước khi ghi luôn đọc lại kho: chỗ nào giá trị trên kho đã khác lúc bắt đầu sửa (máy khác vừa đổi) → KHÔNG đè, lấy bản mới về và báo.
   */
  const xa = () => {
    clearTimeout(r.hen);
    if (r.chay) return r.chay.then(() => (Object.keys(r.tam).length ? xa() : true));
    datLoi('');
    if (!Object.keys(r.tam).length) return tai().then(() => true, (e) => { datLoi(e.message || '…'); return false; });
    datDangLuu(true);
    r.chay = (async () => {
      try {
        await tai();
        const trung = Object.keys(r.tam).filter((k) => { const co = tren(k); return !giong(co, r.nen[k]) && !giong(co, r.tam[k]); });
        for (const k of trung) { delete r.tam[k]; delete r.nen[k]; }
        if (trung.length) khiTrung(trung);
        for (const [k, v] of Object.entries(r.tam)) {
          if (giong(v, giaTriChay(MUC.get(k)))) { if (r.nhap[k]) await boNhap(k).catch((e) => { if (e.status !== 404) throw e; }); } else if (!giong(v, tren(k))) await luuNhap(k, v, r.soBan);
          r.nhap = { ...r.nhap }; if (giong(v, giaTriChay(MUC.get(k)))) delete r.nhap[k]; else r.nhap[k] = { ...r.nhap[k], khoa: k, gia_tri: v }; // để màn không nháy về giá trị cũ trong lúc đọc lại
          r.nen[k] = v; // trên kho nay là `v`; trong lúc gửi mà chủ quán đổi tiếp thì phần mới vẫn chờ
          if (r.tam[k] === v) { delete r.tam[k]; delete r.nen[k]; }
        }
        await tai().catch(() => datNhap(r.nhap)); // đã lưu xong: đọc lại hỏng không phải là lưu hỏng
        return true;
      } catch (e) { datLoi(e.message || '…'); return false; } finally { r.chay = null; datTam({ ...r.tam }); datDangLuu(false); }
    })();
    return r.chay.then((ok) => (ok && Object.keys(r.tam).length ? xa() : ok));
  };
  /** `ds` = [[khoá, giá trị], …] hoặc hàm nhận bộ đọc mới nhất (ảnh tải xong sau khi đã đổi thứ khác). Có giá trị sai luật kho → không ghi gì, trả false. */
  const ghi = (ds) => {
    const m = typeof ds === 'function' ? ds(gt) : ds;
    if (m.some(([k, v]) => !hopLe(MUC.get(k), v))) return false;
    for (const [k, v] of m) { if (!(k in r.tam) && !(k in r.nen)) r.nen[k] = gt(k); r.tam[k] = v; }
    datTam({ ...r.tam });
    clearTimeout(r.hen); r.hen = setTimeout(xa, CHO_GOM);
    return true;
  };
  /** Bỏ mọi nháp về áo (không đụng nháp của chỗ khác). */
  const boAo = async () => {
    clearTimeout(r.hen); if (r.chay) await r.chay;
    r.tam = {}; r.nen = {}; datTam({});
    for (const k of Object.keys(r.nhap).filter(laKhoaAo)) await boNhap(k).catch((e) => { if (e.status !== 404) throw e; });
    await tai();
  };
  useEffect(() => {
    const roi = (e) => { if (Object.keys(r.tam).length) { xa(); e.preventDefault(); e.returnValue = ''; } };
    const lai = () => { if (document.visibilityState === 'visible' && !r.chay && !Object.keys(r.tam).length) tai().catch(() => {}); };
    window.addEventListener('beforeunload', roi); document.addEventListener('visibilitychange', lai);
    return () => { window.removeEventListener('beforeunload', roi); document.removeEventListener('visibilitychange', lai); };
  }, []);
  return { nhap, tam, lich, loi, dangLuu, gt, ghi, xa, tai, boAo, soBan: () => r.soBan, docCuoi: () => r.cuoi };
}
