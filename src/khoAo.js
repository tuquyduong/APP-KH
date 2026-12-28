// Đọc / ghi nháp cho bảng Áo App: đổi tới đâu tự lưu nháp tới đó, từng khoá một, gộp các lần đổi liền nhau. Khách chỉ thấy sau khi Đăng (cùng cửa kho với Chế độ sửa — khoNoiDung.js).
import { useEffect, useRef, useState } from 'react';
import { DANH_MUC } from './noiDung/nd/index.js';
import { banDangDung, hopLe } from './noiDung/nd.js';
import { boNhap, hoiBanMoi, layHen, layNhap, luuNhap } from './noiDung/khoNoiDung.js';
import { giaTriChay } from './components/CheDoSuaBang.jsx';

export const MUC = new Map(DANH_MUC.map((m) => [m.khoa, m]));
export const laKhoaAo = (k) => /^(hien\.)?dip\./.test(k);
const CHO_GOM = 700; // ms: gõ chữ, kéo ngày liền tay thì gom thành một lần lưu
const giong = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function dungKhoAo() {
  const [nhap, datNhap] = useState(null); // khoá → nháp trên kho; null = chưa tải
  const [tam, datTam] = useState({}); // khoá → giá trị chưa lưu xong
  const [lich, datLich] = useState(null);
  const [loi, datLoi] = useState('');
  const [dangLuu, datDangLuu] = useState(false);
  const r = useRef({ nhap: {}, tam: {}, soBan: banDangDung().so_ban, hen: 0, chay: null, cuoi: {} }).current;
  const gt = (k) => { const m = MUC.get(k); if (!m) return undefined; if (k in r.tam) return r.tam[k]; const n = r.nhap[k]; return n && hopLe(m, n.gia_tri) ? n.gia_tri : giaTriChay(m); };

  const tai = async () => {
    const d = await layNhap();
    if (d.so_ban !== banDangDung().so_ban) await hoiBanMoi();
    r.nhap = Object.fromEntries((d.nhap || []).map((x) => [x.khoa, x])); r.soBan = d.so_ban; r.cuoi = d;
    datNhap(r.nhap);
    layHen().then((x) => datLich(x.data || []), () => datLich(null));
    return r.nhap;
  };
  /** Gửi hết phần chưa lưu. Trả true khi không còn gì chờ; hỏng → giữ nguyên trên màn, hiện lý do, chờ "Thử lại". */
  const xa = () => {
    clearTimeout(r.hen);
    if (r.chay) return r.chay.then(() => (Object.keys(r.tam).length ? xa() : true));
    if (!Object.keys(r.tam).length) return Promise.resolve(true);
    datDangLuu(true); datLoi('');
    r.chay = (async () => {
      try {
        for (const [k, v] of Object.entries(r.tam)) {
          if (giong(v, giaTriChay(MUC.get(k)))) { if (r.nhap[k]) await boNhap(k).catch((e) => { if (e.status !== 404) throw e; }); } else await luuNhap(k, v, r.soBan);
          if (r.tam[k] === v) { delete r.tam[k]; r.nhap = { ...r.nhap, [k]: { khoa: k, gia_tri: v } }; if (giong(v, giaTriChay(MUC.get(k)))) delete r.nhap[k]; } // trong lúc gửi mà chủ quán đổi tiếp thì phần mới vẫn chờ
        }
        await tai().catch(() => {});
        return true;
      } catch (e) { datLoi(e.message || '…'); return false; } finally { r.chay = null; datTam({ ...r.tam }); datDangLuu(false); }
    })();
    return r.chay.then((ok) => (ok && Object.keys(r.tam).length ? xa() : ok));
  };
  /** `ds` = [[khoá, giá trị], …] hoặc hàm nhận bộ đọc mới nhất (ảnh tải xong sau khi đã đổi thứ khác). Giá trị sai luật → không ghi. */
  const ghi = (ds) => {
    const m = (typeof ds === 'function' ? ds(gt) : ds).filter(([k, v]) => hopLe(MUC.get(k), v));
    for (const [k, v] of m) r.tam[k] = v;
    datTam({ ...r.tam });
    clearTimeout(r.hen); r.hen = setTimeout(xa, CHO_GOM);
  };
  /** Bỏ mọi nháp về áo (không đụng nháp của chỗ khác). */
  const boAo = async () => {
    clearTimeout(r.hen); if (r.chay) await r.chay;
    r.tam = {}; datTam({});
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
