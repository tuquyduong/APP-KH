#!/usr/bin/env node
// Đột biến chạy tay cho KH-MENU-DEU-1 (việc chỉ đổi src/ — không có server/ client/src/ → không dot_bien.py): mỗi cái PHẢI làm cong_cu/thu_KHMENUDEU1.js ĐỎ.
// Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (hàm thuần / đọc nguồn); nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet (cần Playwright).
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. Bản sao trong thư mục nháp; kho không bị sửa.
// Chạy: node viec/KH-MENU-DEU-1/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-menu-deu-1-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const L = 'src/menuLoc.js', MN = 'src/pages/Menu.jsx', CSS = 'src/giaoDien/menu_deu.css';
const DS = [
  ['BV-BO-AN-NHOM-HET-HANG-O-MENU', [[MN, 'boNhomHetHang(tai.dl ? tai.dl.data : [])', '(tai.dl ? tai.dl.data : [])']]],
  ['VS-AN-NHOM-NULL-LA-HET-HANG', [[L, 'm.con_hang !== false).map(khoaNhom)', 'm.con_hang === true).map(khoaNhom)']]],
  ['VS-AN-NHOM-CHI-BO-MON-HET-HANG', [[L, 'return mang.filter((m) => conBan.has(khoaNhom(m)));', 'return mang.filter((m) => m.con_hang !== false);']]],
  ['VS-NHU-CAU-LOC-TREN-DS-DA-BO-NHOM', [[MN, 'locTheoNhuCau(dsDay, nhuCau)', 'locTheoNhuCau(ds, nhuCau)']]],
  ['VS-GIO-VANG-LOC-TREN-DS-DA-BO-NHOM', [[MN, 'chonGv && !q ? dsDay : ds', 'ds']]],
  ['VS-CA-MENU-HET-HANG-AN-HET', [[L, 'return conBan.size ? mang.filter((m) => conBan.has(khoaNhom(m))) : mang;', 'return mang.filter((m) => conBan.has(khoaNhom(m)));']]],
  ['BV-BO-NAP-CSS-CAN-DOI', [[MN, "import '../giaoDien/menu_deu.css';", '']]],
];
const TRINH_DUYET = [
  ['BV-BO-CAT-TEN-2-DONG', [[CSS, '.prod-card .prod-name{ display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; line-clamp:2;', '.prod-card .prod-name{ display:block;']]],
  ['VS-DAY-GIA-LECH-HANG-BO-CHO-2-DONG', [[CSS, ' min-height:2.6em; }', ' }']]],
  ['VS-TEN-LIEN-CHU-NOI-COT-LUOI', [[CSS, ' overflow-wrap:anywhere; min-height:2.6em;', ' min-height:2.6em;'], [CSS, '.cat-title{ min-width:0; overflow-wrap:anywhere; }', '.cat-title{ min-width:0; }']]],
  ['BV-BO-CAT-TEN-O-NHOM', [[CSS, '.ct b{ display:-webkit-box; -webkit-box-orient:vertical; -webkit-box-pack:center; -webkit-line-clamp:2; line-clamp:2; overflow:hidden; overflow-wrap:anywhere; max-width:100%; }', '.ct b{ max-width:100%; }']]],
  ['VS-SO-MON-TIEU-DE-VO-DONG', [[CSS, '.cat-title span{ flex-shrink:0; white-space:nowrap; }', '']]],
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
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHMENUDEU1.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  for (const [g, v] of goc) fs.writeFileSync(g, v);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dong})`);
  return bat;
}
let sot = 0;
for (const [ten, sua] of DS) if (!chay(ten, sua, false)) sot++;
if (process.argv.includes('--trinh-duyet')) for (const [ten, sua] of TRINH_DUYET) if (!chay(ten, sua, true)) sot++;
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
