#!/usr/bin/env node
// THỬ KH-CAU-NOI-3 — số cầu nối App iPhone 2 → 3 sau khi chat iPhone gộp IOS-9 (khung v3). Chạy: node cong_cu/thu_KHCAUNOI3.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); } };
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const tep = (() => { try { return JSON.parse(docTho('public/cau_noi.json')).cau_noi; } catch { return null; } })();
const so = Number((/export const CAU_NOI_PHIEN_BAN = (\d+);/.exec(docTho('src/iphone.js')) || [])[1]);
const hd = docTho('thiet_ke/HOP_DONG_CAU_NOI_IOS.md');
k('A1 public/cau_noi.json = { "cau_noi": 3 }', tep === 3, String(tep));
k('A1 src/iphone.js CAU_NOI_PHIEN_BAN = 3', so === 3, String(so));
k('A1 hợp đồng PHIEN_BAN: 3 (dòng đầu) và "phien_ban": 3 (khối máy đọc)', /^PHIEN_BAN: 3$/m.test(hd) && hd.includes('"phien_ban": 3') && !hd.includes('"phien_ban": 2'));
k('A2 hợp đồng mục 2c có dòng thôi phát tiếng trong trang khi nhắc có tiếng đã đặt trên máy (KH-IOS-NHO)', /2c[\s\S]*thôi phát[\s\S]*## 3\./.test(hd));
k('A2 nhật ký: v3 đã tăng số (gộp 12.12)', /- v3 · 12\.12\.2026[^\n]*2 → 3/.test(hd));
console.log(`\n${dat} đạt · ${hong} hỏng`);
process.exit(hong ? 1 : 0);
