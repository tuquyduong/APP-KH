#!/usr/bin/env node
// Đột biến tay KH-NGHI-1 (K2): sửa cố ý code đã làm, chạy cong_cu/thu_KHNGHI1.js, bài thử PHẢI đỏ; luôn khôi phục file sau mỗi lần.
// VS- = vá sai (làm sai cách); BV- = bỏ vá. Chạy từ gốc kho: node viec/KH-NGHI-1/dot_bien_tay.js
// Cột cuối: true = cần Chromium mới bắt được (chạy cả phần 2); false = phần 1 đủ (đặt KHONG_TRINH_DUYET=1 cho nhanh).
// Đối chứng (code chưa đột biến, bài thử XANH): chạy `node cong_cu/thu_KHNGHI1.js` — xem trang_thai.md.
'use strict';
const fs = require('fs');
const { spawnSync } = require('child_process');

const GH = 'src/gioHoatDong.js', GD = 'src/giaoDien/giaoDien.css', TC = 'src/pages/TrangChu.jsx', TT = 'src/pages/ThanhToan.jsx';
const DOT_BIEN = [
  ['VS-HIEN-KHI-RONG', TC, '{nghi && <div className="sub bao-nghi"', '{<div className="sub bao-nghi"', true],
  ['VS-DOI-CHU-POS', GH, "gh.bao_nghi.trim() : '';", "gh.bao_nghi.trim().toUpperCase() : '';", false],
  ['VS-HIEN-O-GIO-HANG', TT, "import { khoGioHoatDong } from '../gioHoatDong.js';", "import { khoGioHoatDong, baoNghi } from '../gioHoatDong.js';", false],
  ['VS-TU-DUNG-CAU-TU-NGAY-NGHI', GH, "const kyTu = Array.from(s);", "if (!s && gh && Array.isArray(gh.ngay_nghi) && gh.ngay_nghi[0]) return `Quán nghỉ ${gh.ngay_nghi[0].ngay}`;\n  const kyTu = Array.from(s);", false],
  ['BV-CONG-TAC-AN-HIEN', TC, "ndHien('hien.home.baoNghi') ? baoNghi(gh) : ''", 'baoNghi(gh)', true],
  ['VS-CAT-QUA-NGAN', GH, 'BAO_NGHI_TOI_DA = 200;', 'BAO_NGHI_TOI_DA = 20;', false],
  ['VS-KIEU-LA-VAN-HIEN', GH, "typeof gh.bao_nghi === 'string' ? gh.bao_nghi.trim() : ''", "gh.bao_nghi != null ? String(gh.bao_nghi).trim() : ''", false],
  ['BV-BO-LUAT-CSS-XUONG-HANG', GD, '.topbar .bao-nghi{ overflow-wrap:anywhere; }', '', false],
  ['VS-CAT-DOI-EMOJI', GH, 'const kyTu = Array.from(s);', "const kyTu = s.split('');", false],
];

const chayThu = (trinhDuyet) => {
  const env = { ...process.env };
  if (!trinhDuyet) env.KHONG_TRINH_DUYET = '1';
  const r = spawnSync('node', ['cong_cu/thu_KHNGHI1.js'], { encoding: 'utf8', env });
  const dong = r.stdout.split('\n').filter((d) => d.trim());
  return [r.status, dong.length ? dong[dong.length - 1] : '(không có đầu ra)'];
};

const xanh = [];
for (const [ten, tep, cu, moi, trinhDuyet] of DOT_BIEN) {
  const goc = fs.readFileSync(tep, 'utf8');
  if (goc.split(cu).length - 1 !== 1) { console.log(`${ten}: KHÔNG ÁP ĐƯỢC (${JSON.stringify(cu.slice(0, 40))} xuất hiện ${goc.split(cu).length - 1} lần)`); xanh.push(ten); continue; }
  let ma, dong;
  try { fs.writeFileSync(tep, goc.replace(cu, () => moi)); [ma, dong] = chayThu(trinhDuyet); } finally { fs.writeFileSync(tep, goc); }
  console.log(`${ten}: ${ma ? 'ĐỎ (đúng)' : 'XANH (SAI — bài thử không bắt được)'} — ${dong}`);
  if (!ma) xanh.push(ten);
}
console.log(xanh.length ? `\n${xanh.length} đột biến KHÔNG bị bắt: ${xanh.join(', ')}` : `\nCả ${DOT_BIEN.length} đột biến đều bị bài thử bắt.`);
process.exit(xanh.length ? 1 : 0);
