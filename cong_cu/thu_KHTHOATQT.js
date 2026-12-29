#!/usr/bin/env node
// THỬ KH-THOAT-QT — thanh Chế độ sửa có nút "✕ Thoát" ghi chữ rõ: tắt sửa + đăng xuất quản trị (chủ quán 11.12 22:15: "chưa có nút thoát chế độ admin").
// Phần bấm thật (trình duyệt): thu_KHADMIN1 D1 / D4 (☰ › Thoát quản trị). Chạy: node cong_cu/thu_KHTHOATQT.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); } };
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
(async () => {
  let QT = {};
  try { QT = await import(pathToFileURL(path.join(GOC, 'src/noiDung/quanTri.js')).href); } catch (e) { k('nạp quanTri.js', false, e.message); }
  const qt = QT.qt || ((x) => `?${x}`);
  k('A1 chữ nút có sẵn và ghi rõ "Thoát" (không chỉ dấu ✕)', /Thoát/.test(qt('thoatSua')) && qt('thoatSua') !== '✕', qt('thoatSua'));
  k('A1 câu báo sau khi thoát nói rõ nháp đã Lưu vẫn giữ', /thoát/i.test(qt('thoatXong')) && /nháp/i.test(qt('thoatXong')), qt('thoatXong'));
  const cds = doc('src/components/CheDoSua.jsx');
  k('A2 (KH-ADMIN-3c) "Thoát quản trị" nằm trong ☰ của thanh sửa, hiện nguyên chữ, bấm là chạy `tat`', /\['thoatSua', 'thoatPhu', tat\]/.test(cds) && /data-menu=\{ten\} onClick=\{lam\}><b>\{qt\(ten\)\}<\/b>/.test(cds) && qt('thoatSua') === '✕ Thoát quản trị', qt('thoatSua'));
  const tat = /const tat = \(\) => \{([^\n]*)\};/.exec(cds);
  k('A3 bấm "✕ Thoát" = đăng xuất quản trị (thoatQuanTri: xoá vé + tắt sửa), báo thoatXong', !!tat && /thoatQuanTri\(\)/.test(tat[1]) && /thoatXong/.test(tat[1]) && !/batSua\(false\)/.test(tat[1]), tat ? tat[1] : '');
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
