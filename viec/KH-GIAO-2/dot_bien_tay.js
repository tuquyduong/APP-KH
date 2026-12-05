#!/usr/bin/env node
// Đột biến chạy tay cho KH-GIAO-2 (việc chỉ đổi src/, không có server/ client/src/ → không dot_bien.py — như KH-VC-2): mỗi cái PHẢI làm cong_cu/thu_KHGIAO2.js ĐỎ.
// Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (hàm thuần / đọc nguồn); nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet (cần Playwright).
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. Bản sao trong thư mục nháp; kho không bị sửa.
// Chạy: node viec/KH-GIAO-2/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
// Đột biến "không có nút Lấy tại quầy" (K2 thứ 4) CHỜ file ngoài phạm vi (KhoiGiao.jsx, giaoHang.js) — xem trang_thai.md › Câu hỏi.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-giao-2-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const D = 'src/datDon.js', G = 'src/pages/GioHang.jsx', T = 'src/pages/TheoDoiDon.jsx', DN = 'src/pages/Don.jsx';
const DS = [
  ['BV-KHONG-NHAN-MA-AHAMOVE', [[D, "if (loai === 'ma_ahamove') return nd('giam.maAhamove');", '']]],
  // đảo thứ tự dòng: mọi dòng giảm vẽ TRƯỚC Phí giao (voucher ship / mã Ahamove không còn đứng sau)
  ['VS-DAO-THU-TU-DONG', [[G, 'bg.giam.filter((g) => !laGiamPhiGiao(g)).map(', 'bg.giam.map('], [G, 'bg.giam.filter(laGiamPhiGiao).map(', '[].map(']]],
  // hiện mã (POS lỡ gửi `ma`) cạnh tên dòng
  ['VS-HIEN-MA', [[D, "return nd('giam.maAhamove');", "return nd('giam.maAhamove') + (chu(g.ma) ? ` ${chu(g.ma)}` : '');"]]],
  // trừ hai lần: lấy phí ĐÃ trừ mã làm "phí gốc" rồi trừ tiếp ở dòng Mã Ahamove
  ['VS-TRU-HAI-LAN', [[D, '{ phi: d.phi_giao, sau:', '{ phi: d.phi_giao - g.filter(laGiamPhiGiao).reduce((a, x) => a + x.soTien, 0), sau:']]],
  ['VS-TU-SAP-DONG-GIAM', [[D, 'sau: g.filter(laGiamPhiGiao) }', 'sau: g.filter(laGiamPhiGiao).sort((a, b) => b.loai.localeCompare(a.loai)) }']]],
  ['VS-DOAN-PHI-GOC-KHI-THIEU', [[D, ' && so(d.phi_giao) && d.phi_giao > 0 ? {', ' ? {']]],
  ['VS-VE-MA-0-DONG', [[D, " && !(g.loai === 'ma_ahamove' && g.so_tien <= 0)", '']]],
  ['VS-VOUCHER-SHIP-KHONG-SAU-PHI', [[D, " || g.loai === 'voucher_ship')", ')']]],
  ['BV-DON-KHONG-DOC-TIEN-GIAO', [[D, '    tienGiao: tienGiaoDon(d),', '    tienGiao: null,']]],
  // vòng sửa 1 (/ra-soat): ca nguồn neo vào biểu thức thật; phi_giao 0 / âm; đơn nhận tại quán
  ['BV-CHI-TIET-KHONG-VE-DONG-MA', [[DN, 'tien={tienGiaoDon(don)}', 'tien={null}']]],
  ['BV-THEO-DOI-KHONG-VE-DONG-MA-NGUON', [[T, 'don.tienGiao.sau.map((g, i) => <DongGiam key={i} g={g} />)', '[]']]],
  ['VS-PHI-GOC-0-HOAC-AM', [[D, ' && d.phi_giao > 0', '']]],
  ['VS-DON-QUAY-CO-DONG-GIAO', [[D, 'd && d.giao ? docGiam(d.giam)', 'd ? docGiam(d.giam)']]],
];
const TRINH_DUYET = [
  ['BV-MA-AHAMOVE-KHONG-SUA-DUOC', [[G, "g.loai === 'ma_ahamove' ? ndDau('giam.maAhamove') : {}", '{}']]],
  ['BV-THEO-DOI-KHONG-VE-DONG-MA', [[T, '{giao && don.tienGiao ? (', '{false ? (']]],
];

function chay(ten, sua, trinhDuyet) {
  const goc = new Map();
  for (const [tep, tu, den] of sua) {
    const f = path.join(NHAP, tep), cu = goc.get(f) ?? fs.readFileSync(f, 'utf8');
    if (!goc.has(f)) goc.set(f, cu);
    const nay = fs.readFileSync(f, 'utf8');
    if (!nay.includes(tu)) { console.log(`? ${ten}: KHÔNG tìm thấy chỗ vá trong ${tep}`); for (const [g, v] of goc) fs.writeFileSync(g, v); return false; }
    fs.writeFileSync(f, nay.replace(tu, den));
  }
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHGIAO2.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  for (const [g, v] of goc) fs.writeFileSync(g, v);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dong})`);
  return bat;
}
let sot = 0;
// Đối chứng: bản chưa vá đột biến phải XANH.
{
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHGIAO2.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: process.argv.includes('--trinh-duyet') ? '' : '1' } });
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  console.log(`${r.status === 0 ? '✓ ĐỐI CHỨNG XANH' : '✗ ĐỐI CHỨNG ĐỎ'}  (${dong})`);
  if (r.status !== 0) sot++;
}
for (const [ten, sua] of DS) if (!chay(ten, sua, false)) sot++;
if (process.argv.includes('--trinh-duyet')) for (const [ten, sua] of TRINH_DUYET) if (!chay(ten, sua, true)) sot++;
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
