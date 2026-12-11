#!/usr/bin/env node
// Đột biến tay KH-PHIEN-TAB: đổi src tạm thời → chạy cong_cu/thu_KHPHIENTAB.js → trả src như cũ. Đột biến phải làm bài ĐỎ; đối chứng (không đổi) phải XANH.
// Chạy: node viec/KH-PHIEN-TAB/dot_bien_tay.js            — chỉ phần Node (KHONG_TRINH_DUYET=1)
//       NODE_PATH=$(npm root -g) node viec/KH-PHIEN-TAB/dot_bien_tay.js --trinh-duyet   — đột biến có `ca` chạy thêm Chromium (chỉ ca đó, CHI_CA)
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const TRINH = process.argv.includes('--trinh-duyet');
const DOT = [
  { ten: 'BV-BO-NGHE-STORAGE', tep: 'src/App.jsx', cu: "window.addEventListener('storage', khiKho);", moi: 'void khiKho;', ca: 'C1' },
  { ten: 'BV-BO-SO-LAI-KHI-HIEN-LAI', tep: 'src/App.jsx', cu: "window.addEventListener('pageshow', khiHienLai);\n    document.addEventListener('visibilitychange', khiHienLai);", moi: 'void khiHienLai;', ca: 'C6' },
  { ten: 'BV-BO-NGHE-VISIBILITYCHANGE', tep: 'src/App.jsx', cu: "document.addEventListener('visibilitychange', khiHienLai);\n    return", moi: 'return', ca: 'C6b' },
  { ten: 'VS-SO-LAI-CA-PHIEN-BO-NHO', tep: 'src/App.jsx', cu: 'if (phienChiBoNho(docToken(), tokenKho)) return;', moi: '', ca: 'C4' },
  { ten: 'BV-ROI-VE-TOKEN-BO-NHO', tep: 'src/api.js', cu: "try { localStorage.setItem(KHOA_TOKEN, t); tokenBoNho = ''; } catch { tokenBoNho = t;", moi: "tokenBoNho = t; try { localStorage.setItem(KHOA_TOKEN, t); } catch { tokenBoNho = t;", ca: 'C1' },
  { ten: 'VS-NAP-LAI-KHI-CUNG-KHACH', tep: 'src/phienTab.js', cu: "return (chu || null) === (chuTab || null) ? '' : 'napLai';", moi: "return 'napLai';", ca: 'C3' },
  { ten: 'VS-THOAT-KHONG-VE-TRANG-CHU', tep: 'src/App.jsx', cu: "hetPhien(); docLaiGio(); if (r.canDN) thay(taoDuongDan('trangchu'));", moi: 'hetPhien(); docLaiGio();', ca: 'C1', chiTrinh: true },
  { ten: 'BV-KHONG-DOC-LAI-GIO-KHI-TAB-KHAC-DON', tep: 'src/App.jsx', cu: "else if (viec === 'docLai') docLaiGio();", moi: '', ca: 'C5', chiTrinh: true },
  { ten: 'VS-BO-QUA-SU-KIEN-KH-CHU', tep: 'src/phienTab.js', cu: "dangNhap ? 'thoat' : doiChu ? 'docLai' : ''", moi: "dangNhap ? 'thoat' : ''", ca: 'C5' },
  { ten: 'VS-KHO-CHAN-KHONG-GIU-BO-NHO', tep: 'src/api.js', cu: "catch { tokenBoNho = t; /* kho chặn", moi: "catch { tokenBoNho = ''; /* kho chặn", ca: 'C4' },
];

function chay(env) {
  const r = spawnSync(process.execPath, [path.join(GOC, 'cong_cu/thu_KHPHIENTAB.js')], { cwd: GOC, env: { ...process.env, ...env }, encoding: 'utf8', timeout: 600000 });
  const dong = (r.stdout || '').trim().split('\n').pop();
  return { dong, hong: r.status !== 0 };
}

let sai = 0;
const doi = chay({ KHONG_TRINH_DUYET: '1' });
console.log(`ĐỐI CHỨNG (Node): ${doi.dong}${doi.hong ? '  ← ĐỎ — đối chứng phải xanh' : ''}`);
if (doi.hong) sai++;
for (const d of DOT) {
  const f = path.join(GOC, d.tep), goc = fs.readFileSync(f, 'utf8');
  if (!goc.includes(d.cu)) { console.log(`✗ ${d.ten}: không tìm thấy chỗ đổi trong ${d.tep}`); sai++; continue; }
  fs.writeFileSync(f, goc.replace(d.cu, d.moi));
  try {
    const kq = [];
    if (!d.chiTrinh) { const n = chay({ KHONG_TRINH_DUYET: '1' }); kq.push(`Node ${n.dong}${n.hong ? '' : ' (không bắt)'}`); d.bat = n.hong; }
    if (TRINH && d.ca) { const t = chay({ CHI_CA: d.ca, KHONG_TRINH_DUYET: '' }); kq.push(`Chromium ${d.ca} ${t.dong}${t.hong ? '' : ' (không bắt)'}`); d.bat = d.bat || t.hong; }
    if (d.chiTrinh && !TRINH) { console.log(`- ${d.ten}: chỉ bắt được trong trình duyệt — chạy với --trinh-duyet`); continue; }
    console.log(`${d.bat ? '✓ BẮT ĐƯỢC' : '✗ KHÔNG BẮT'} ${d.ten}  (${kq.join(' · ')})`);
    if (!d.bat) sai++;
  } finally { fs.writeFileSync(f, goc); }
}
console.log(sai ? `\n${sai} đột biến / đối chứng SAI` : '\nMọi đột biến bị bắt, đối chứng xanh');
process.exit(sai ? 1 : 0);
