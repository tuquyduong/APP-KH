#!/usr/bin/env node
// Đột biến chạy tay cho KH-IOS-WEB-4 (việc chỉ đổi CSS, không có dot_bien.py): mỗi cái PHẢI làm bài thử thu_KHIOSWEB4.js ĐỎ.
// Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (đọc nguồn); nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet (cần Playwright) — đột biến mà ca đọc nguồn KHÔNG thấy.
// Chạy: node viec/KH-IOS-WEB-4/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-ios-web-4-')); // thư mục nháp mới mỗi lần chạy
for (const d of ['src', 'cong_cu', 'thiet_ke', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const GD = 'src/giaoDien/giaoDien.css', BAO = 'src/giaoDien/bao_don.css', QC = 'src/giaoDien/dai_quang_cao.css';
const DS = [
  ['VS-BO-VAR-AN-TREN-O-SCREEN', GD, '.screen{ padding-top:calc(44px + var(--an-tren)); }', '.screen{ padding-top:44px; }'],
  ['VS-CONG-HAI-LAN-O-DAI-BAO-DON-BO-GAN-LAI-0', BAO, '.phone:has(> .bao-don) .screens{ --an-tren:0px; }', ''],
  ['VS-DAI-THU-HAI-CONG-LAI-AN-TREN', BAO, '.phone .bao-don ~ .bao-don{ margin-top:8px; }', ''],
  ['VS-AN-TREN-MAC-DINH-KHAC-0', GD, 'env(safe-area-inset-top, 0px)', 'env(safe-area-inset-top, 4px)'],
  ['BV-BO-CHUA-O-LOP-PHU-MEP-TREN-CAT-MINI', GD, '.cat-mini{ padding-top:calc(8px + var(--an-tren)); }', ''],
  ['BV-BO-CHUA-O-DAI-BAO-DON', BAO, 'margin:calc(8px + var(--an-tren)) 12px 0;', 'margin:8px 12px 0;'],
  ['BV-BO-CHUA-O-DAI-QUANG-CAO', QC, '.dai-qc{ margin-top:calc(12px + var(--an-tren)); }', ''],
  ['VS-LOP-CO-DINH-MEP-TREN-MOI-KHONG-CHUA', GD, '.cat-mini{ padding-top', '.hop-ma-moi{ position:fixed; top:0; } .cat-mini{ padding-top'],
];
const TRINH_DUYET = [
  ['VS-SCREEN-CONG-HAI-LAN-AN-TREN', GD, '.screen{ padding-top:calc(44px + var(--an-tren)); }', '.screen{ padding-top:calc(44px + var(--an-tren) * 2); }'],
  ['VS-CAT-MINI-CONG-HAI-LAN', GD, '.cat-mini{ padding-top:calc(8px + var(--an-tren)); }', '.cat-mini{ padding-top:calc(8px + var(--an-tren) * 2); }'],
  ['VS-DAI-BAO-DON-CONG-HAI-LAN', BAO, 'margin:calc(8px + var(--an-tren)) 12px 0;', 'margin:calc(8px + var(--an-tren) * 2) 12px 0;'],
  ['VS-DAI-QUANG-CAO-LECH-AN-TREN', QC, 'margin-top:calc(12px + var(--an-tren));', 'margin-top:calc(12px + var(--an-tren) + 3px);'],
  ['VS-AN-TREN-CONG-NHAM-VAO-DEM-DUOI-SCREEN', GD, '.screen{ padding-top:calc(44px + var(--an-tren)); }', '.screen{ padding-top:calc(44px + var(--an-tren)); padding-bottom:calc(78px + var(--an-tren)); }'],
  ['VS-SCREEN-DUNG-MOT-NUA-AN-TREN', GD, '.screen{ padding-top:calc(44px + var(--an-tren)); }', '.screen{ padding-top:calc(44px + var(--an-tren) / 2); }'],
];

function chay(ten, tep, tu, den, trinhDuyet) {
  const f = path.join(NHAP, tep), goc = fs.readFileSync(f, 'utf8');
  if (!goc.includes(tu)) { console.log(`? ${ten}: KHÔNG tìm thấy chỗ vá trong ${tep}`); return false; }
  fs.writeFileSync(f, goc.replace(tu, den));
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHIOSWEB4.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  fs.writeFileSync(f, goc);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dong})`);
  return bat;
}
let sot = 0;
for (const [ten, tep, tu, den] of DS) if (!chay(ten, tep, tu, den, false)) sot++;
if (process.argv.includes('--trinh-duyet')) for (const [ten, tep, tu, den] of TRINH_DUYET) if (!chay(ten, tep, tu, den, true)) sot++;
fs.rmSync(NHAP, { recursive: true, force: true });
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
