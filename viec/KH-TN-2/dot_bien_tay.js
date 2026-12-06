#!/usr/bin/env node
// Đột biến chạy tay cho KH-TN-2 (việc chỉ đổi src/ — không server/ client/src/ → không dot_bien.py): mỗi cái PHẢI làm cong_cu/thu_KHTN2.js ĐỎ;
// bản không đột biến (ĐỐI CHỨNG) phải XANH. Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1. Bản sao trong thư mục nháp; kho không bị sửa.
// Chạy: node viec/KH-TN-2/dot_bien_tay.js → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-tn-2-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const TN = 'src/tracNghiem.js', MP = 'src/monPos.js';
const DS = [
  ['BV-BO-DU-PHONG', [[TN, ': ghepMon(dsMenu, mNen, tuKhoa);', ': [];']]],
  ['VS-DUNG-TEN-KHI-DA-CO-THE-CHAT', [[TN, 'theChatMon(m).some((g) => kl.picks.includes(g)))', '(theChatMon(m).some((g) => kl.picks.includes(g)) || ghepMon([m], mNen, tuKhoa).length > 0))']]],
  ['VS-KHONG-LOC-MON-HET', [[TN, 'dsMenu.filter((m) => m.con_hang !== false && ', 'dsMenu.filter((m) => ']]],
  ['VS-KHONG-BO-COMBO', [[TN, '&& !/^combo\\b/.test(boDau(m.ten)) && theChatMon', '&& theChatMon']]],
  ['VS-CHI-THE-DAU-TIEN', [[TN, 'kl.picks.includes(g)))\n', 'g === kl.picks[0]))\n']]],
  ['VS-CO-THE-CHAT-CHI-XET-MON-DAU', [[TN, '(dsMenu || []).some((m) => theChatMon(m).length)', '(dsMenu || []).slice(0, 1).some((m) => theChatMon(m).length)']]],
  ['VS-MA-LA-KHONG-BO', [[MP, "filter((m) => typeof m === 'string' && coKhoa(bang, m))", "filter((m) => typeof m === 'string')"]]],
];

function chay(sua) {
  const goc = new Map();
  for (const [tep, tu, den] of sua) {
    const f = path.join(NHAP, tep), nay = fs.readFileSync(f, 'utf8');
    if (!goc.has(f)) goc.set(f, nay);
    if (!nay.includes(tu)) { for (const [g, v] of goc) fs.writeFileSync(g, v); return { loi: `KHÔNG tìm thấy chỗ vá trong ${tep}` }; }
    fs.writeFileSync(f, nay.replace(tu, den));
  }
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHTN2.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: '1' } });
  for (const [g, v] of goc) fs.writeFileSync(g, v);
  return { hong: r.status !== 0, dong: (r.stdout || '').trim().split('\n').pop() || '' };
}
const doiChung = chay([]);
console.log(`${doiChung.hong ? '✗ ĐỐI CHỨNG ĐỎ' : '✓ ĐỐI CHỨNG XANH'}  (${doiChung.dong})`);
let sot = doiChung.hong ? 1 : 0;
for (const [ten, sua] of DS) {
  const r = chay(sua);
  if (r.loi) { console.log(`? ${ten}: ${r.loi}`); sot++; continue; }
  console.log(`${r.hong ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${r.dong})`);
  if (!r.hong) sot++;
}
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
