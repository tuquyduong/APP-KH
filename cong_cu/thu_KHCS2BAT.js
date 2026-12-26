#!/usr/bin/env node
// THỬ KH-CS-2-BAT — lần gộp cuối 19:30 T7 12.12: bật Chính sách riêng tư bản 3 (PHIEN_BAN_CHINH_SACH = 2) CÙNG Điều kiện giao dịch chung (BAT_DIEU_KIEN = true).
// Chạy: node cong_cu/thu_KHCS2BAT.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); } };
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
(async () => {
  const cs = docTho('src/chinhSach.js');
  const so = Number((/export const PHIEN_BAN_CHINH_SACH = (\d+);/.exec(cs) || [])[1]);
  k('A1 PHIEN_BAN_CHINH_SACH từ 4 trở lên (KH-CS-4; số đúng ghim ở bài của bản mới nhất)', so >= 4, String(so));
  k('A2 BAT_DIEU_KIEN = true (Điều kiện giao dịch chung bật CÙNG chính sách bản 3 — QĐ 10.12 19:25)', /export const BAT_DIEU_KIEN = true;/.test(cs));
  k('A3 có tệp chữ chính sách của số đang dùng (src/noiDung/coDinh/chinh_sach_v<số>.md, không rỗng)', docTho(`src/noiDung/coDinh/chinh_sach_v${so}.md`).length > 200);
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
