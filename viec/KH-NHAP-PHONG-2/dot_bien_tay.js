#!/usr/bin/env node
// Đột biến chạy tay cho KH-NHAP-PHONG-2 (chỉ đổi src/ → không dot_bien.py, như KH-VI-2): mỗi cái PHẢI làm cong_cu/thu_KHNHAP2.js ĐỎ khi KHONG_TRINH_DUYET=1.
// Đối chứng: bản KHÔNG đột biến phải XANH. --trinh-duyet: chạy cả phần Chromium. Bản sao trong thư mục nháp; kho không bị sửa.
// Chạy: node viec/KH-NHAP-PHONG-2/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-nhap-phong-2-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const KN = 'src/khungNhin.js';
const DS = [
  // 4 đột biến phiếu K2
  ['BV-BO-DONG-THEM-MAXIMUM-SCALE', [[KN, '  khoaTuPhongIOS(window, document);\n', '']]],
  ['VS-DAT-CA-TREN-ANDROID', [[KN, 'const the = mayIOS(win) && doc.querySelector', 'const the = doc.querySelector']]],
  ['BV-CHUAN-LAI-LOC-MAT-BAN-CO-DINH', [[KN, 'the.setAttribute(\'content\', ios ? tam : goc)', 'the.setAttribute(\'content\', goc)']]],
  ['VS-NHAN-NHAM-IPADOS', [[KN, " || (/Macintosh/.test(ua) && nav.maxTouchPoints > 1)", '']]],
  // thêm
  ['VS-MAC-THAT-LA-IOS', [[KN, 'nav.maxTouchPoints > 1', 'nav.maxTouchPoints >= 0']]],
  ['BV-BO-KHUNG-APP-IPHONE', [[KN, 'laMayIOS(win && win.navigator) || trongAppIphone()', 'laMayIOS(win && win.navigator)']]],
  ['VS-NHAN-DOI-MAXIMUM-SCALE', [[KN, '`${boGioiHan(the.getAttribute(\'content\') || \'\')}, maximum-scale=1`', '`${the.getAttribute(\'content\') || \'\'}, maximum-scale=1`']]],
  // vòng soát 1: lớp dự phòng KH-IOS-WEB-5 trên iOS phải ghi chuỗi KHÁC, và bản tạm không được dính lại
  ['BV-IOS-GHI-LAI-Y-HET', [[KN, 'ios ? `${tam}, minimum-scale=1` : tam', 'tam']]],
  ['VS-LOC-THIEU-MINIMUM-SCALE', [[KN, '(maximum|minimum)-scale', 'maximum-scale']]],
];

const chayBai = (trinhDuyet) => spawnSync(process.execPath, ['cong_cu/thu_KHNHAP2.js'], { cwd: NHAP, encoding: 'utf8', timeout: 300000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
const dongCuoi = (r) => (r.stdout || '').trim().split('\n').pop() || '';

function chay(ten, sua, trinhDuyet) {
  const goc = new Map();
  for (const [tep, tu, den] of sua) {
    const f = path.join(NHAP, tep), cu = goc.get(f) ?? fs.readFileSync(f, 'utf8');
    if (!goc.has(f)) goc.set(f, cu);
    const nay = fs.readFileSync(f, 'utf8');
    if (!nay.includes(tu)) { console.log(`? ${ten}: KHÔNG tìm thấy chỗ vá trong ${tep}`); for (const [g, v] of goc) fs.writeFileSync(g, v); return false; }
    fs.writeFileSync(f, nay.replace(tu, den));
  }
  const r = chayBai(trinhDuyet);
  for (const [g, v] of goc) fs.writeFileSync(g, v);
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dongCuoi(r)})`);
  return bat;
}
const td = process.argv.includes('--trinh-duyet');
const dc = chayBai(td);
console.log(`${dc.status === 0 ? '✓ ĐỐI CHỨNG XANH' : '✗ ĐỐI CHỨNG ĐỎ'}  (${dongCuoi(dc)})`);
let sot = dc.status === 0 ? 0 : 1;
for (const [ten, sua] of DS) if (!chay(ten, sua, td)) sot++;
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
