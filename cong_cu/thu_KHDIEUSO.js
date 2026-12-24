#!/usr/bin/env node
// THỬ KH-DIEU-SO — Điều kiện giao dịch chung 3.3 / 3.6 dẫn đúng Điều 9 (hoàn tiền), không còn "theo Điều 8"; phiên bản đồng ý giữ 1. Không trình duyệt.
// Chạy: node cong_cu/thu_KHDIEUSO.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
(async () => {
  const s = fs.readFileSync(path.join(GOC, 'src/noiDung/coDinh/dieu_kien_v1.md'), 'utf8').split('\n');
  const dong = (so) => s.find((x) => x.startsWith(so + '. ')) || '';
  const ten = (n) => (s.find((x) => x.startsWith(`## Điều ${n}.`)) || '');
  k('A0 Điều 9 là "Huỷ đơn, hoàn tiền và xử lý sự cố"; Điều 8 là "Gói trả trước, gift card, điểm và voucher"', /hoàn tiền/.test(ten(9)) && /Gói trả trước/.test(ten(8)));
  k('A1 3.3 hoàn tiền phần món "theo Điều 9."', /hoàn tiền phần món đó theo Điều 9\.$/.test(dong('3.3')), dong('3.3'));
  k('A2 3.6 quán hoàn đủ tiền "theo Điều 9."', /hoàn đủ tiền theo Điều 9\.$/.test(dong('3.6')), dong('3.6'));
  k('A3 không dòng nào ở Điều 3 còn dẫn "theo Điều 8"', !s.filter((x) => /^3\.\d+\. /.test(x)).some((x) => /theo Điều 8/.test(x)));
  let CS = {};
  try { CS = await import(pathToFileURL(path.join(GOC, 'src/chinhSach.js')).href); } catch { CS = {}; }
  // Điều kiện lên bản 2 (chủ quán 24.12, KH-HD64): bản đang dùng cũng dẫn đúng Điều 9 ở 3.3 / 3.6.
  const s2 = (() => { try { return fs.readFileSync(path.join(GOC, `src/noiDung/coDinh/dieu_kien_v${CS.PHIEN_BAN_DIEU_KIEN}.md`), 'utf8').split('\n'); } catch { return []; } })();
  const dong2 = (so) => s2.find((x) => x.startsWith(so + '. ')) || '';
  k('A4 Điều kiện đang dùng là bản 2 và 3.3 / 3.6 vẫn dẫn "theo Điều 9."', CS.PHIEN_BAN_DIEU_KIEN === 2 && /hoàn tiền phần món đó theo Điều 9\.$/.test(dong2('3.3')) && /hoàn đủ tiền theo Điều 9\.$/.test(dong2('3.6')));
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
