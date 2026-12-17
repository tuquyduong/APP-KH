#!/usr/bin/env node
// KH-HD58 — chép hợp đồng /api/kh v58 (POS #235 ANH-O-2: ảnh 5 nhóm đặc biệt trong `o_co_dinh`) + chữ chỉ đường POS mới. Bài tĩnh, không cần trình duyệt.
// Hành vi App với 5 khoá đã có bài thử từ KH-ANH-NHAN (thu_KHANHNHAN.js) — bài này giữ hồ sơ, trang Kiểm khớp và chữ /admin khớp POS thật.
// Chạy: node cong_cu/thu_KHHD58.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const NAM = ['ban_chay', 'moi', 'hot', 'dac_biet', 'uu_dai'];

console.log('KH-HD58 — hợp đồng v58');
const hd = docTho('thiet_ke/HOP_DONG_API_KH.md');
const banChep = docTho('viec/KH-HD58/hop_dong_v58.md');
k('A1 bản chép v58 còn nguyên; thiet_ke/HOP_DONG_API_KH.md PHIEN_BAN ≥ 59 (bản mới nhất từ KH-HD59), có "Ghi chú v58"',
  !!hd && /^PHIEN_BAN: 58$/m.test(banChep) && +((/^PHIEN_BAN: (\d+)$/m.exec(hd) || [])[1]) >= 59 && /### Ghi chú v58/.test(hd));
let mayDoc = null; try { mayDoc = JSON.parse(/<!-- HOP_DONG_MAY_DOC -->\s*```json\n([\s\S]*?)\n```/.exec(hd)[1]); } catch { /* thiếu */ }
const menuTra = mayDoc ? JSON.stringify(mayDoc) : '';
k('A1 khối máy đọc: phien_ban ≥ 59 (từ KH-HD59), GET /menu trả đủ 5 khoá o_co_dinh mới + 3 khoá cũ',
  !!mayDoc && mayDoc.phien_ban >= 59 && [...NAM, 'tat_ca', 'nap', 'the'].every((x) => menuTra.includes(`"o_co_dinh.${x}"`)));
k('A1 hợp đồng còn các Ghi chú cũ App đang dùng (v43 ảnh nhóm, v52 nhãn, v57 đổi quà tắt)', /### Ghi chú v43/.test(hd) && /Ghi chú v52/.test(hd) && /### Ghi chú v57/.test(hd));

const ck = docTho('src/kiemKhop/canTuPos.js');
const dongV58 = (/^\s*\{ ma: 'menu_o_dac_biet_v58'[^\n]*$/m.exec(ck) || [''])[0];
k('A2 trang Kiểm khớp: mục menu_o_dac_biet_v58 — GET /menu, đủ 5 trường o_co_dinh mới, việc POS ANH-O-2',
  /cua: 'GET \/menu'/.test(dongV58) && NAM.every((x) => dongV58.includes(`'o_co_dinh.${x}'`)) && /viec_pos: 'ANH-O-2'/.test(dongV58), dongV58);

const ml = docTho('src/menuLoc.js');
k('A3 menuLoc.js: chú thích ghi v58, hết "hẹn ANH-O-2"', /ANH-O-2 \(hợp đồng v58/.test(ml) && !/[Hh]ẹn ANH-O-2/.test(ml));

const mn = docTho('src/noiDung/nd/menu.js');
const dongAnh = (/^\s*kM\('menu\.nhom\.anh'[^\n]*$/m.exec(mn) || [''])[0];
k('A4 /admin 🔒 menu.nhom.anh chỉ đường "Cài đặt › Cài đặt quán › Nhãn món (Mới · Hot · Bán chạy · Đặc biệt)" cho 5 nhóm đặc biệt',
  dongAnh.includes('Cài đặt › Cài đặt quán › Nhãn món (Mới · Hot · Bán chạy · Đặc biệt)') && /Nhiều ưu đãi nhất/.test(dongAnh), dongAnh);
const tatCa = ['src/noiDung/nd/menu.js', 'src/noiDung/nd/doiQua.js', 'src/noiDung/nd/theHang.js', 'src/noiDung/nd/viTien.js'].map(docTho).join('\n');
k('A4 không còn chỉ đường "POS › Quản lý ›" (POS đổi tab thành "Cài đặt" — GIAO-DIEN-6)', !/Quản lý ›/.test(tatCa));
k('A4 menu.nhom chỉ "POS › Kho › Thiết lập › Món & công thức" (GON-MENU-1); mon.dot chỉ "POS › Cài đặt › Khuyến mãi › Đợt giảm giá"',
  /kM\('menu\.nhom', [^\n]*'POS › Kho › Thiết lập › Món & công thức/.test(mn) && /'mon\.dot', [^\n]*'POS › Cài đặt › Khuyến mãi › Đợt giảm giá'/.test(mn));

console.log(`\n${dat} đạt · ${hong} hỏng`);
process.exit(hong ? 1 : 0);
