#!/usr/bin/env node
// Đột biến chạy tay cho KH-SUA-NHO-3 (việc chỉ đổi src/ → không dot_bien.py): mỗi cái PHẢI làm cong_cu/thu_KHSUANHO3.js ĐỎ.
// Hai chế độ: "BẮT Ở CỔNG" (KHONG_TRINH_DUYET=1) / "CHỈ BẮT Ở CHROMIUM" / "SÓT" (xanh cả hai → sửa bài thử). Đối chứng (không đột biến) phải XANH cả hai.
// Bản sao ở thư mục nháp; kho không bị sửa. `--chi-cong` chỉ chạy chế độ cổng. Kết quả: ket_qua_dot_bien.txt.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-sua-nho-3-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const API = 'src/api.js', TD = 'src/giaoDien/thanh_duoi.css', CS = 'src/giaoDien/che_do_sua.css', TN = 'src/giaoDien/demo_tracnghiem.css';
const DS = [
  // A3 — api.js
  ['VS-401-MUON-XOA-PHIEN-MOI', [[API, 'res.status === 401 && token && docToken() === token', 'res.status === 401 && token']]],
  ['BV-BO-VA-401-MUON', [[API, 'res.status === 401 && token && docToken() === token', 'res.status === 401 && token']]],
  ['VS-401-MUON-CHI-BAO-HET-PHIEN', [[API, 'res.status === 401 && token && docToken() === token) { xoaToken(); khiHetPhien(); }', 'res.status === 401 && token) { if (docToken() === token) xoaToken(); khiHetPhien(); }']]],
  ['VS-401-HIEN-TAI-KHONG-XOA', [[API, 'docToken() === token) { xoaToken(); khiHetPhien(); }', 'docToken() === token) { khiHetPhien(); }']]],
  // A1 — thanh sửa
  ['BV-THANH-SUA-VE-86PX', [[CS, 'bottom:calc(var(--thanh-cao, 52.5px) + var(--thanh-khe-sua, 33px));', 'bottom:86px;']]],
  ['VS-THANH-SUA-THIEU-KHE', [[CS, 'bottom:calc(var(--thanh-cao, 52.5px) + var(--thanh-khe-sua, 33px));', 'bottom:var(--thanh-cao);']]],
  ['VS-THANH-SUA-KHE-QUA-LON', [[TD, '--thanh-khe-sua:33px;', '--thanh-khe-sua:60px;']]],
  // A2 — lời báo nổi
  ['BV-TOAST-VE-96PX', [[TN, 'bottom:calc(var(--thanh-cao, 52.5px) + var(--thanh-khe-toast, 43px));', 'bottom:96px;']]],
  ['VS-TOAST-KHE-QUA-NHO', [[TD, '--thanh-khe-toast:43px;', '--thanh-khe-toast:10px;']]],
  ['VS-TOAST-MAN-RONG-DOI', [[TN, '@media (min-width:1024px){.toast{bottom:96px;}}', '@media (min-width:1024px){.toast{bottom:var(--thanh-cao);}}']]],
  ['BV-TOAST-SUA-VE-150PX', [[CS, '.cms-on .toast{ bottom:calc(var(--thanh-cao, 52.5px) + var(--thanh-khe-toast-sua, 97px)); }', '.cms-on .toast{ bottom:150px; }']]],
  ['BV-DEM-CUOI-MAN-SUA-VE-170PX', [[CS, '.cms-on .screen{ padding-bottom:calc(var(--thanh-cao, 52.5px) + var(--thanh-khe-man-sua, 117px)); }', '.cms-on .screen{ padding-bottom:170px; }']]],
];

const chayBai = (trinhDuyet) => spawnSync(process.execPath, ['cong_cu/thu_KHSUANHO3.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
const chiCong = process.argv.includes('--chi-cong');
const ra = [];
const ghi = (s) => { console.log(s); ra.push(s); };
const doc = (f) => fs.readFileSync(path.join(NHAP, f), 'utf8');
const dat = (f, s) => fs.writeFileSync(path.join(NHAP, f), s);

const doiChung = [chayBai(false), ...(chiCong ? [] : [chayBai(true)])];
ghi(`ĐỐI CHỨNG: cổng ${doiChung[0].status === 0 ? 'XANH' : 'ĐỎ (SAI)'}${chiCong ? '' : ` · Chromium ${doiChung[1].status === 0 ? 'XANH' : 'ĐỎ (SAI)'}`}`);
let cong = 0, chrom = 0, sot = 0, khongTim = 0;
for (const [ten, suas] of DS) {
  const goc = suas.map(([f]) => [f, doc(f)]);
  let loi = '';
  for (const [f, tu, thanh] of suas) { const s = doc(f); if (!s.includes(tu)) loi = `không tìm thấy chuỗi ở ${f}`; else dat(f, s.replace(tu, thanh)); }
  let kq;
  if (loi) { khongTim++; kq = `LỖI ĐỘT BIẾN (${loi})`; }
  else if (chayBai(false).status !== 0) { cong++; kq = 'BẮT Ở CỔNG'; }
  else if (!chiCong && chayBai(true).status !== 0) { chrom++; kq = 'CHỈ BẮT Ở CHROMIUM'; }
  else { sot++; kq = 'SÓT'; }
  for (const [f, s] of goc) dat(f, s);
  ghi(`${ten}: ${kq}`);
}
ghi(`BẮT Ở CỔNG ${cong} · CHỈ BẮT Ở CHROMIUM ${chrom} · SÓT ${sot} · LỖI ĐỘT BIẾN ${khongTim}`);
fs.writeFileSync(path.join(__dirname, 'ket_qua_dot_bien.txt'), ra.join('\n') + '\n');
process.exit(sot || khongTim ? 1 : 0);
