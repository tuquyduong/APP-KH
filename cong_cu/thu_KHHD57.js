#!/usr/bin/env node
// KH-HD57 — chép hợp đồng /api/kh v57 (POS #229 DOI-QUA-TAT-1: công tắc đổi quà). Bài tĩnh, không cần trình duyệt.
// Hành vi App khi POS tắt đổi quà đã có bài thử trình duyệt ở thu_KHQUADADOI.js (E6) và thu_KHDQLOI.js (A4).
// Chạy: node cong_cu/thu_KHHD57.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };

console.log('KH-HD57 — hợp đồng v57');
const hd = docTho('thiet_ke/HOP_DONG_API_KH.md');
const banChep = docTho('viec/KH-HD57/hop_dong_v57.md');
k('A1 bản chép v57 còn nguyên; thiet_ke/HOP_DONG_API_KH.md PHIEN_BAN ≥ 58 (bản mới nhất từ KH-HD58), có "Ghi chú v57"',
  !!hd && /^PHIEN_BAN: 57$/m.test(banChep) && +((/^PHIEN_BAN: (\d+)$/m.exec(hd) || [])[1]) >= 58 && /### Ghi chú v57/.test(hd));
let mayDoc = null; try { mayDoc = JSON.parse(/<!-- HOP_DONG_MAY_DOC -->\s*```json\n([\s\S]*?)\n```/.exec(hd)[1]); } catch { /* thiếu */ }
k('A1 khối máy đọc: phien_ban ≥ 58 (từ KH-HD58), danh sách mã lỗi còn DOI_QUA_TAT', !!mayDoc && mayDoc.phien_ban >= 58 && JSON.stringify(mayDoc).includes('"DOI_QUA_TAT"'));
k('A1 hợp đồng còn các Ghi chú cũ App đang dùng (v31 đổi quà, v50 đồng ý, v56 cỡ)', /Ghi chú v31/.test(hd) && /Ghi chú v50/.test(hd) && /### Ghi chú v56/.test(hd));

const dq = docTho('src/pages/DoiQua.jsx');
const dongLoi = (/^const LOI_APP = \[[^\]]*\];[^\n]*$/m.exec(dq) || [''])[0];
k('A2 DoiQua.jsx: DOI_QUA_TAT trong LOI_APP; chú thích ghi hợp đồng v57, hết "chưa vào hợp đồng"',
  /'DOI_QUA_TAT'/.test(dongLoi) && /hợp đồng v57/.test(dongLoi) && !/chưa vào hợp đồng|mã hẹn/.test(dongLoi), dongLoi);
k('A2 DoiQua.jsx: 403 DOI_QUA_TAT → làm mới kho quà + báo lời (giữ nguyên nhánh KH-DQ-LOI)',
  /e\.code === 'DOI_QUA_TAT'\) \{ cuaKhoQua\.layMoi\(\);/.test(dq));
const nd = docTho('src/noiDung/nd/doiQua.js');
const mucTat = (/^\s*chu\('dq\.loi\.DOI_QUA_TAT'[^\n]*$/m.exec(nd) || [''])[0];
k('A2 mục /admin dq.loi.DOI_QUA_TAT ghi hợp đồng v57, chữ mặc định giữ "Quán đang tạm dừng đổi quà."',
  /hợp đồng v57/.test(mucTat) && !/mã hẹn/.test(mucTat) && /'Quán đang tạm dừng đổi quà\.'\)/.test(mucTat), mucTat);
k('A2 kho quà rỗng giữ câu chung dq.kho.rong (POS không gửi cờ tắt — App không phân biệt)',
  /chu\('dq\.kho\.rong', [^\n]*'Quán chưa có quà để đổi\. Hẹn bạn lần sau nhé\.'\)/.test(nd));

const lq = docTho('src/noiDung/nd/loiQuay.js');
k('A2 ô sửa lời quầy loiQuay.DOI_QUA_TAT có (mã mới v57 — luật KH-CHU-MA-1)', /^\s*DOI_QUA_TAT: '[^']+',/m.test(lq));

console.log(`\n${dat} đạt · ${hong} hỏng`);
process.exit(hong ? 1 : 0);
