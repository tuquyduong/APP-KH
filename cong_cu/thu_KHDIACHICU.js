#!/usr/bin/env node
// THỬ KH-DIACHI-CU — không dùng mẫu chữ iPhone dưới iOS 16.4 không đọc được; `coSoNha` cho kết quả y như cách viết cũ.
// Chạy: node cong_cu/thu_KHDIACHICU.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 400) : ''}`); } };

(async () => {
  // Quét mọi tệp chạy trên máy khách, KỂ CẢ chú thích và chuỗi: `(?<=` `(?<!`, và hai mảnh ghép chuỗi ra chúng
  const tep = [...fs.readdirSync(path.join(GOC, 'src'), { recursive: true }).filter((f) => /\.(jsx?|mjs)$/.test(f)).map((f) => `src/${f}`), 'public/sw.js', 'index.html'];
  const co = tep.flatMap((f) => fs.readFileSync(path.join(GOC, f), 'utf8').split('\n').map((d, i) => [`${f}:${i + 1}`, d]).filter(([, d]) => /\(\?<[=!]|\(\?<?['"`]\s*\+/.test(d)).map(([x]) => x));
  k('src/, public/sw.js, index.html không có mẫu nhìn lùi (?<= / (?<! — iPhone dưới iOS 16.4 báo lỗi khi chạy tới', co.length === 0, co.join(', '));
  const { coSoNha } = await import(pathToFileURL(path.join(GOC, 'src/diaChiGiao.js')).href);
  const CA = [['12 Trần Phú', true], ['nhà 12A/3', true], ['12-14 phố Huế', true], ['số 5, ngõ 9 Láng', true], ['ngõ 12', false], ['ngách 3 ngõ 12', false], ['tầng 3, tòa 5', false], ['P.12', false], ['Km 9', false], ['B2 Bách Khoa', false], ['Trần Phú', false], ['', false], ['ngõ 12/3', false], ['ngõ 9, 15 Láng', true]];
  const sai = CA.filter(([s, d]) => coSoNha(s) !== d);
  k(`coSoNha đúng ${CA.length} câu địa chỉ mẫu`, sai.length === 0, JSON.stringify(sai));
  // Đối chiếu với cách viết cũ (máy chạy bài thử đọc được mẫu nhìn lùi) trên chuỗi ghép ngẫu nhiên, hạt giống cố định
  const KHONG = /(?:^|[\s,])(?:ngo|ngach|hem|kiet|to|khu|tang|toa|phong|p|km)\.?\s*$/, CU = new RegExp('(?<![a-z0-9])\\d+[a-z]?(?:[/-]\\d+[a-z]?)*(?![0-9])', 'g');
  const boDau = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const cu = (s) => boDau(s).split(',').some((doan) => [...doan.matchAll(CU)].some((m) => !KHONG.test(doan.slice(0, m.index))));
  const MANH = ['ngõ ', 'ngách ', 'số ', 'tầng ', 'p.', 'P', '12', '3', '12A', '/', '-', ',', ' ', 'phố ', 'Km', 'tòa ', 'Trần Phú', 'a', '5', '.', 'B2', 'hẻm '];
  let h = 20261229, lech = 0, coSo = 0;
  const ngau = (n) => { h = (Math.imul(h, 1103515245) + 12345) & 0x7fffffff; return (h >> 8) % n; };
  for (let i = 0; i < 20000; i++) { let s = ''; for (let j = 0, n = 1 + ngau(7); j < n; j++) s += MANH[ngau(MANH.length)]; const c = cu(s); if (c) coSo++; if (coSoNha(s) !== c) lech++; }
  k('20.000 chuỗi ghép ngẫu nhiên: kết quả y như cách viết cũ (có cả câu có và không có số nhà)', lech === 0 && coSo > 1000 && coSo < 19000, `lệch ${lech}, có số ${coSo}`);
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
