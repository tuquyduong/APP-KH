#!/usr/bin/env node
// Đột biến chạy tay cho KH-UI-4 (việc chỉ đổi src/, không có dot_bien.py): mỗi cái PHẢI làm bài thử thu_KHUI4.js ĐỎ.
// Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (đọc nguồn); nhóm TRINH_DUYET là đột biến nguồn KHÔNG soi được — chỉ đo trong Chromium (gọi kèm --trinh-duyet).
// Chạy: node viec/KH-UI-4/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-ui-4-')); // thư mục nháp mới mỗi lần chạy
for (const d of ['src', 'cong_cu', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const CSS = 'src/giaoDien/man_rong.css', TTR = 'src/components/ThanhTrenRong.jsx', APP = 'src/App.jsx', MAIN = 'src/main.jsx';
const DS = [
  // phiếu K2: bỏ @media của một luật (đưa luật ra ngoài khối)
  ['BV-LUAT-NGOAI-MEDIA', CSS, '@media (min-width:1024px){\n', '.phone{ max-width:none; }\n@media (min-width:1024px){\n'],
  // phiếu K2: món 3 cột
  ['VS-MON-3-COT', CSS, '#home .grid2{ grid-template-columns:repeat(4,1fr);', '#home .grid2{ grid-template-columns:repeat(3,1fr);'],
  // phiếu K2: thanh tab dưới không ẩn
  ['BV-TAB-DUOI-KHONG-AN', CSS, '  .mr-tren ~ .tabbar{ display:none; }\n', ''],
  // phiếu K2: thanh trên hiện ở 1023 (mất thuộc tính hidden)
  ['BV-THANH-TREN-MAT-HIDDEN', TTR, '<header className="mr-tren" hidden>', '<header className="mr-tren">'],
  ['BV-CHAN-TRANG-MAT-HIDDEN', TTR, '<footer className="mr-chan" hidden>', '<footer className="mr-chan">'],
  ['VS-NAP-CSS-TRUOC-APP', MAIN, "import App from './App.jsx'", "import './giaoDien/man_rong.css'\nimport App from './App.jsx'"],
  ['VS-TAB-RIENG-KHONG-CHUNG', TTR, "import { CAC_TAB } from './ThanhTab.jsx';", "const CAC_TAB = [];"],
  ['VS-CHAN-TRANG-NGOAI-KHUNG-CUON', APP, '<ChanTrangRong />\n', ''],
];
const TRINH_DUYET = [
  ['VS-MENU-3-COT', CSS, '#catalog .grid2{ grid-template-columns:repeat(4,1fr);', '#catalog .grid2{ grid-template-columns:repeat(3,1fr);'],
  ['VS-NHU-CAU-2-HANG', CSS, '#home .need-grid{ grid-template-columns:repeat(6,1fr);', '#home .need-grid{ grid-template-columns:repeat(3,1fr);'],
  ['BV-ANH-MON-KHONG-DINH', CSS, 'position:sticky; top:24px; height:460px;', 'top:24px; height:460px;'],
  ['VS-COT-760-THANH-900', CSS, '.screen > .trong-man{ max-width:760px;', '.screen > .trong-man{ max-width:900px;'],
  ['BV-BANG-NOI-KHONG-GIUA', CSS, '.sheet{ align-items:center; justify-content:center; }', '.sheet{ }'],
  ['BV-BAO-DON-TREN-THANH-TREN', CSS, '  .mr-tren{ order:-2; }', '  .mr-tren{ }'],
  ['BV-THANH-SUA-LO-LUNG', CSS, 'width:min(760px, calc(100% - 64px)); bottom:24px; }', 'width:min(760px, calc(100% - 64px)); }'],
  ['BV-CHAN-TRANG-BI-THANH-SUA-CHE', CSS, '  .cms-on .mr-chan{ padding-bottom:84px; }', ''],
  ['VS-THANH-SUA-KHONG-THEO-THANH-TREN', CSS, '  .mr-tren ~ .cms-bar{', '  .phone .cms-bar{'],
  ['VS-CHAN-TRANG-KHONG-THEO-THANH-TREN', CSS, '  .mr-tren ~ .screens .mr-chan{ display:block; }', '  .mr-chan{ display:block; }'],
  ['BV-CHU-CAI-APP-NOI-DONG', TTR, '<Chu k="mr.chan.cai" as="div" />', '<Chu k="mr.chan.cai" />'],
  ['BV-KHOA-GIO-POS-BOC-CHONG', TTR, "<div {...ndDau('mr.chan.gio')}>{ndPhan('mr.chan.gio', { mo: <span key=\"mo\" {...ndDau('mr.chan.gioPos')}>{gio.mo}</span>, dong: <span key=\"dong\" {...ndDau('mr.chan.gioPos')}>{gio.dong}</span> })}</div>", "<span {...ndDau('mr.chan.gioPos')}><Chu k=\"mr.chan.gio\" bien={gio} /></span>"],
  ['VS-CONG-MAN-MO-KHONG-DEM', CSS, 'padding:0 var(--mr-le);', 'padding:0;'],
];

function chay(ten, tep, tu, den, trinhDuyet) {
  const f = path.join(NHAP, tep), goc = fs.readFileSync(f, 'utf8');
  if (!goc.includes(tu)) { console.log(`? ${ten}: KHÔNG tìm thấy chỗ vá trong ${tep}`); return false; }
  fs.writeFileSync(f, goc.replace(tu, den));
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHUI4.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  fs.writeFileSync(f, goc);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dong})`);
  return bat;
}
let sot = 0;
for (const [ten, tep, tu, den] of DS) if (!chay(ten, tep, tu, den, false)) sot++;
if (process.argv.includes('--trinh-duyet')) for (const [ten, tep, tu, den] of [...DS.slice(0, 4), ...TRINH_DUYET]) if (!chay(ten, tep, tu, den, true)) sot++;
fs.rmSync(NHAP, { recursive: true, force: true });
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
