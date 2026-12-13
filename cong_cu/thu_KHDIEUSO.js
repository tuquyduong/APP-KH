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
  k('A4 phiên bản đồng ý Điều kiện giữ 1 (sửa lỗi đánh số không bắt khách đồng ý lại)', CS.PHIEN_BAN_DIEU_KIEN === 1);
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
