#!/usr/bin/env node
// KH-TN-1 — chạy cong_cu/thu_KHTN1.js (bản HIỆN TẠI) trên code GỐC: bản sao trong thư mục nháp, các tệp src đã sửa lấy lại từ commit gốc.
// Dùng: node viec/KH-TN-1/chay_tren_goc.js [--ban-2] [--khong-trinh-duyet] — mặc định gốc của bản 1 (dbafb0e); --ban-2: gốc của bản 2 (commit phiếu bản 2, 7214b8c).
// Bằng chứng ĐỎ cho bang_chung_do.txt. Chạy: node viec/KH-TN-1/chay_tren_goc.js [--khong-trinh-duyet]
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const BAN2 = process.argv.includes('--ban-2');
const MOC = BAN2 ? '7214b8c' : 'dbafb0e'; // bản 1: commit PHIEU — code trước khi sửa; bản 2: commit PHIEU bản 2 — code ngay trước khi sửa theo bản 2
const SUA = BAN2
  ? ['src/tracNghiem.js', 'src/tracNghiemLuu.js', 'src/dungTracNghiem.js', 'src/pages/TracNghiemKetQua.jsx', 'src/pages/TracNghiemLam.jsx', 'src/noiDung/nd/taiKhoan.js', 'src/noiDung/tracNghiemMenu.json']
  : ['src/tracNghiemLuu.js', 'src/dungTracNghiem.js', 'src/components/KhoiTheChat.jsx', 'src/pages/TracNghiemKetQua.jsx', 'src/noiDung/nd/tienIch.js'];
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'goc-kh-tn-1-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));
for (const f of SUA) {
  const r = spawnSync('git', ['show', `${MOC}:${f}`], { cwd: GOC, encoding: 'utf8', maxBuffer: 1 << 26 });
  if (r.status !== 0) { console.log(`KHÔNG lấy được ${f} ở ${MOC}`); process.exit(2); }
  fs.writeFileSync(path.join(NHAP, f), r.stdout);
}
const env = { ...process.env, KHONG_TRINH_DUYET: process.argv.includes('--khong-trinh-duyet') ? '1' : '' };
const r = spawnSync(process.execPath, ['cong_cu/thu_KHTN1.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env });
console.log((r.stdout || '').trim().split('\n').slice(-60).join('\n'));
if (r.stderr) console.log(r.stderr.trim().split('\n').slice(0, 8).join('\n'));
