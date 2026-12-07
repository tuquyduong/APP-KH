#!/usr/bin/env node
// Đột biến chạy tay cho KH-THANH-DUOI-1 (việc chỉ đổi src/ — không dot_bien.py): mỗi cái PHẢI làm cong_cu/thu_KHTHANHDUOI1.js ĐỎ.
// Mỗi đột biến chạy HAI chế độ: "BẮT Ở CỔNG" = đỏ khi KHONG_TRINH_DUYET=1 (cách GitHub chạy); "CHỈ BẮT Ở CHROMIUM" = xanh ở cổng, đỏ khi có Chromium; "SÓT" = xanh cả hai.
// Đối chứng (không đột biến) phải XANH cả hai. Bản sao ở thư mục nháp, kho không bị sửa. `--chi-cong` chỉ chạy chế độ cổng.
// Chạy: NODE_PATH=$(npm root -g) node viec/KH-THANH-DUOI-1/dot_bien_tay.js [--chi-cong] → dòng cuối "BẮT Ở CỔNG n · CHỈ BẮT Ở CHROMIUM m · SÓT k".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-thanh-duoi-1-'));
for (const d of ['src', 'cong_cu', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const C = 'src/giaoDien/thanh_duoi.css', T = 'src/components/ThanhTab.jsx';
const DS = [
  ['BV-BO-NAP-CSS', [[T, "import '../giaoDien/thanh_duoi.css';", '']]],
  ['BV-BO-DEM-DAY-MAN', [[C, '.screens :where(.screen){ padding-bottom:calc(var(--thanh-cao) + var(--thanh-chua)); }', '']]],
  ['VS-BIEUTUONG-QUA-TO', [[C, '--thanh-bieutuong:33px;', '--thanh-bieutuong:40px;']]],
  ['VS-BIEUTUONG-NHU-CU', [[C, '--thanh-bieutuong:33px;', '--thanh-bieutuong:28px;']]],
  ['VS-CHU-QUA-TO', [[C, '--thanh-chu:11px; ', '--thanh-chu:13px; ']]],
  ['VS-MAT-VUNG-AN-TOAN', [[C, 'calc(var(--thanh-dem-duoi) + env(safe-area-inset-bottom, 0px)) !important', 'var(--thanh-dem-duoi) !important']]],
  ['VS-DEM-NGANG-4PX', [[C, '--thanh-dem-ngang:0px;', '--thanh-dem-ngang:4px;']]],
  ['VS-SO-MON-LUAT-CHUNG', [[C, '.tabbar .tab-so{', '.tab-so{']]],
];
const chay = (khongTrinhDuyet) => {
  const r = spawnSync('node', ['cong_cu/thu_KHTHANHDUOI1.js'], { cwd: NHAP, encoding: 'utf8', env: { ...process.env, ...(khongTrinhDuyet ? { KHONG_TRINH_DUYET: '1' } : {}) }, timeout: 280000 });
  return r.status === 0;
};
const xep = (ten, sua) => {
  const goc = {};
  for (const [f, tu, thanh] of sua) {
    const p = path.join(NHAP, f); goc[f] = goc[f] ?? fs.readFileSync(p, 'utf8');
    const s = fs.readFileSync(p, 'utf8');
    if (!s.includes(tu)) { console.log(`  ! ${ten}: không thấy chuỗi cần đổi trong ${f}`); process.exitCode = 2; }
    fs.writeFileSync(p, s.replace(tu, thanh));
  }
  const cong = !chay(true), trinh = cong ? null : !chay(false);
  for (const [f, s] of Object.entries(goc)) fs.writeFileSync(path.join(NHAP, f), s);
  return cong ? 'BẮT Ở CỔNG' : trinh ? 'CHỈ BẮT Ở CHROMIUM' : 'SÓT';
};
const chiCong = process.argv.includes('--chi-cong');
const dem = { 'BẮT Ở CỔNG': 0, 'CHỈ BẮT Ở CHROMIUM': 0, 'SÓT': 0 };
console.log(`Đối chứng (không đột biến): cổng ${chay(true) ? 'XANH' : 'ĐỎ ✗'}${chiCong ? '' : ', Chromium ' + (chay(false) ? 'XANH' : 'ĐỎ ✗')}`);
for (const [ten, sua] of DS) { const kq = chiCong ? (xep(ten, sua) === 'BẮT Ở CỔNG' ? 'BẮT Ở CỔNG' : '(cần Chromium)') : xep(ten, sua); if (dem[kq] !== undefined) dem[kq]++; console.log(`  ${kq === 'SÓT' ? '✗' : '✓'} ${ten}: ${kq}`); }
console.log(`\nBẮT Ở CỔNG ${dem['BẮT Ở CỔNG']} · CHỈ BẮT Ở CHROMIUM ${dem['CHỈ BẮT Ở CHROMIUM']} · SÓT ${dem['SÓT']}`);
fs.rmSync(NHAP, { recursive: true, force: true });
process.exit(dem['SÓT'] ? 1 : 0);
