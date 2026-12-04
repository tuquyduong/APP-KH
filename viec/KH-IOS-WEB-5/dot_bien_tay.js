#!/usr/bin/env node
// Đột biến chạy tay cho KH-IOS-WEB-5 (việc chỉ đổi src/, không có server/ client/src/ → không dot_bien.py): mỗi cái PHẢI làm cong_cu/thu_KHIOSWEB5.js ĐỎ.
// Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (hàm thuần / đọc nguồn / css); nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet (cần Playwright).
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. Bản sao trong thư mục nháp; kho không bị sửa.
// Đối chứng: "DOI-CHUNG-KHONG-DOI" (không sửa gì) PHẢI XANH.
// Chạy: node viec/KH-IOS-WEB-5/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-ios-web-5-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const CSS = 'src/giaoDien/giaoDien.css', KN = 'src/khungNhin.js', MAIN = 'src/main.jsx';
const RUT = ':root{ --khung-rong:720px; }';
const DS = [
  ['BV-BO-TOUCH-ACTION', [[CSS, 'html{ touch-action:manipulation; ', 'html{ ']]],
  ['BV-BO-TEXT-SIZE-ADJUST', [[CSS, ' -webkit-text-size-adjust:100%;', '']]],
  // soát vòng 2: text-size-adjust không tiền tố có thể tắt phóng chữ theo cài đặt máy (Chrome Android)
  ['VS-TEXT-SIZE-ADJUST-KHONG-TIEN-TO', [[CSS, '-webkit-text-size-adjust:100%; }', '-webkit-text-size-adjust:100%; text-size-adjust:100%; }']]],
  ['BV-BO-CHUAN-LAI-KHUNG-NHIN', [[KN, '  if (!khungNhinLech({ scrollX: win.scrollX, scale }) && !lechTrong.length) return false;', '  return false;']]],
  ['BV-BO-CHO-GOI-MAIN', [[MAIN, '\ntheoDoiKhungNhin()', '']]],
  ['VS-CHI-CUON-KHONG-BO-PHONG', [[KN, "    the.setAttribute('content', `${goc}, maximum-scale=1`);\n", '']]],
  ['VS-KHOA-PHONG-VINH-VIEN', [[KN, "    win.setTimeout(() => the.setAttribute('content', goc), 100);\n", '']]],
  // soát vòng 1: "gốc" đọc từ DOM KHÔNG lọc maximum-scale → gọi hai lần nối nhau (visibilitychange + pageshow) thì kẹt maximum-scale=1
  ['VS-DOC-LAI-GOC-KHONG-LOC', [[KN, ".replace(/,\\s*maximum-scale=[^,]*/g, '');", ';']]],
  ['BV-BO-KEO-VUNG-CUON', [[KN, '  for (const e of lechTrong) e.scrollLeft = 0;\n', '']]],
  ['VS-CHI-XET-PHONE', [[KN, "const VUNG_CUON = ['.phone', '.screens'];", "const VUNG_CUON = ['.phone'];"]]],
  // soát vòng 2: .phone overflow:hidden vẫn cuộn được (iOS tự cuộn tới ô nhập)
  ['VS-CHI-XET-SCREENS', [[KN, "const VUNG_CUON = ['.phone', '.screens'];", "const VUNG_CUON = ['.screens'];"]]],
  ['VS-NGUONG-SCALE-KHONG', [[KN, 'Math.abs(scale - 1) > 0.01', 'scale !== 1']]],
  ['VS-CUON-VE-DAU-TRANG', [[KN, 'win.scrollTo(0, win.scrollY || 0);', 'win.scrollTo(0, 0);']]],
  ['VS-CHAY-KHI-AN', [[KN, "  if (doc.visibilityState === 'hidden') return false;\n", '']]],
];
const TRINH_DUYET = [
  ['VS-THE-MIN-WIDTH-420', [[CSS, RUT, `${RUT}\n.pf-card{ min-width:420px; }`]]],
  // (".sheet .panel{width:110vw}" KHÔNG tràn: .sheet là flex, .panel tự co — đặt cho chính lớp phủ, và bản panel không co)
  ['VS-LOP-PHU-110VW', [[CSS, RUT, `${RUT}\n.sheet{ width:110vw; }`]]],
  ['VS-BANG-TRUOT-110VW-KHONG-CO', [[CSS, RUT, `${RUT}\n.sheet .panel{ width:110vw; flex-shrink:0; }`]]],
  ['BV-BO-TOUCH-ACTION-HANH-VI', [[CSS, 'html{ touch-action:manipulation; ', 'body{ touch-action:manipulation; } html{ ']]],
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
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHIOSWEB5.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  for (const [g, v] of goc) fs.writeFileSync(g, v);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dong})`);
  return bat;
}
let sot = 0;
const doiChung = (td) => { const xanh = !chay(`DOI-CHUNG-KHONG-DOI${td ? '-TRINH-DUYET' : ''}`, [], td); if (!xanh) sot++; console.log(xanh ? '  (đối chứng XANH — đúng)' : '  (đối chứng ĐỎ — bài thử hỏng)'); };
doiChung(false);
for (const [ten, sua] of DS) if (!chay(ten, sua, false)) sot++;
if (process.argv.includes('--trinh-duyet')) { doiChung(true); for (const [ten, sua] of TRINH_DUYET) if (!chay(ten, sua, true)) sot++; }
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
