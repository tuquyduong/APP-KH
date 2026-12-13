#!/usr/bin/env node
// THỬ KH-HD-47 — chép hợp đồng /api/kh v46 (XOA-TB-1: `qua_hien_vat_cho_nhan` ở GET /toi/truoc-khi-xoa) + v47 (QUAN-TT-2: 6 ô hộ kinh doanh ở GET /quan).
// Điểm sửa: `ngay_cap_dkhkd` là CHỮ quán gõ → App hiện NGUYÊN VĂN (trước đây đổi `YYYY-MM-DD` → `DD/MM/YYYY`, trái hợp đồng v47).
// Không trình duyệt. Chạy: node cong_cu/thu_KHHD47.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const khoGia = () => { const m = new Map(); return { getItem: (x) => (m.has(x) ? m.get(x) : null), setItem: (x, v) => m.set(x, String(v)), removeItem: (x) => m.delete(x), clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
globalThis.localStorage = khoGia();
globalThis.sessionStorage = khoGia();
globalThis.document = { visibilityState: 'visible', addEventListener: () => {}, querySelector: () => null };

const SAU = ['ten_ho_kd', 'so_dkhkd', 'ngay_cap_dkhkd', 'noi_cap_dkhkd', 'ma_so_thue', 'nguoi_dai_dien'];

(async () => {
  console.log('Hợp đồng v47, kiểm khớp, ngày cấp nguyên văn');
  const hd = docTho('thiet_ke/HOP_DONG_API_KH.md');
  k('A1 bản chép v47 còn nguyên; thiet_ke/HOP_DONG_API_KH.md PHIEN_BAN ≥ 56 (bản mới nhất — luật KH-HD57), còn Ghi chú v46 + v47',
    /^PHIEN_BAN: 47$/m.test(docTho('viec/KH-HD-47/hop_dong_v47.md')) && +((/^PHIEN_BAN: (\d+)$/m.exec(hd || '') || [])[1]) >= 56 && /Ghi chú v46/.test(hd) && /Ghi chú v47/.test(hd));

  const C = await nap('src/kiemKhop/canTuPos.js');
  const ds = C.CAN_TU_POS || C.CAN || Object.values(C).find((x) => Array.isArray(x) && x.some((m) => m && m.ma === 'quan')) || [];
  const m = (ma) => ds.find((x) => x && x.ma === ma) || { truong: [] };
  k('A2 kiểm khớp GET /quan đòi đủ 6 ô hộ kinh doanh v47', SAU.every((t) => m('quan').truong.includes(t)), JSON.stringify(m('quan').truong));
  k('A2 kiểm khớp GET /toi/truoc-khi-xoa đòi `qua_hien_vat_cho_nhan` v46', m('toi_truoc_khi_xoa').truong.includes('qua_hien_vat_cho_nhan'), JSON.stringify(m('toi_truoc_khi_xoa').truong));
  // Mọi trường kiểm khớp đòi ở hai cửa này phải có trong "Phần máy đọc" của hợp đồng (không đòi trường POS chưa hứa).
  const may = (duong) => { const r = new RegExp(`"duong": "${duong.replace(/[/-]/g, '\\$&')}"[^\\n]*"tra": \\[([^\\]]*)\\]`).exec(hd); return r ? JSON.parse(`[${r[1]}]`) : []; };
  k('A2 trường kiểm khớp ⊆ hợp đồng phần máy đọc (/quan, /toi/truoc-khi-xoa)',
    m('quan').truong.every((t) => may('/quan').includes(t)) && m('toi_truoc_khi_xoa').truong.every((t) => may('/toi/truoc-khi-xoa').includes(t)));

  const L = await nap('src/noiDung/lienHe.js');
  const q = L.docQuan && L.docQuan({ ngay_cap_dkhkd: '2024-03-05', so_dkhkd: '01A8000123', ma_so_thue: '0123456789-001' });
  if (L.khoQuan) L.khoQuan.dat(q);
  k('A3 ngày cấp "2024-03-05" hiện nguyên văn (không đổi thành 05/03/2024)', L.HKD && L.HKD.ngayCap === '2024-03-05', L.HKD && L.HKD.ngayCap);
  if (L.khoQuan) L.khoQuan.dat(L.docQuan({ ngay_cap_dkhkd: '  05/03/2024 ', noi_cap_dkhkd: 'Phòng TC-KH quận Hoàng Mai' }));
  k('A3 ngày cấp "05/03/2024" giữ nguyên (chỉ cắt khoảng trắng hai đầu); nơi cấp đọc đúng', L.HKD && L.HKD.ngayCap === '05/03/2024' && L.HKD.noiCap === 'Phòng TC-KH quận Hoàng Mai');
  if (L.khoQuan) L.khoQuan.dat(L.docQuan({ ngay_cap_dkhkd: null }));
  k('A3 ngày cấp null → "" (dòng ẩn)', L.HKD && L.HKD.ngayCap === '');

  const xtk = docTho('src/pages/XoaTaiKhoan.jsx');
  k('A4 Xoá tài khoản hiện dòng quà đổi điểm chờ nhận khi > 0 (đọc `qua_hien_vat_cho_nhan`)', /duong\(dl\.qua_hien_vat_cho_nhan\)/.test(xtk) && /xtk\.mat\.quaDoi/.test(xtk));

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
