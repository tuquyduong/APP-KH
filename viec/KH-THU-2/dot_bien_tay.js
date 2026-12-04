#!/usr/bin/env node
// Đột biến tay KH-THU-2 (K2): mỗi lần chép kho (bỏ .git / node_modules / viec) sang thư mục tạm, vá SAI đúng một chỗ, chạy bài thử — phải ĐỎ.
// Đối chứng (không vá) phải XANH. Chạy: node viec/KH-THU-2/dot_bien_tay.js → in từng đột biến + dòng cuối "n/m đột biến bị bắt".
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const BO = new Set(['.git', 'node_modules', 'viec', 'dist', '.claude']);

function banSao() {
  const dich = fs.mkdtempSync(path.join(os.tmpdir(), 'khthu2-dotbien-'));
  fs.cpSync(GOC, dich, { recursive: true, filter: (s) => !BO.has(path.relative(GOC, s).split(path.sep)[0]) });
  fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(dich, 'node_modules'), 'dir');
  return dich;
}
const va = (dich, tep, tu, den) => {
  const f = path.join(dich, tep), s = fs.readFileSync(f, 'utf8');
  if (!s.includes(tu)) throw new Error(`đột biến không tìm thấy chỗ vá trong ${tep}`);
  fs.writeFileSync(f, s.replace(tu, den));
};
const chay = (dich, bai) => spawnSync(process.execPath, [`cong_cu/${bai}`], { cwd: dich, encoding: 'utf8', env: { ...process.env, KHONG_TRINH_DUYET: '1' }, timeout: 120000 });

// [tên, hàm vá(dich), các bài chạy (đột biến đỏ nếu BẤT KỲ bài nào đỏ)]
const GIT = "spawnSync('gi" + "t', ['log', '-1'], { cwd: GOC });";
const DOT_BIEN = [
  ['DB-TRA-LAI-GIT', (d) => va(d, 'cong_cu/thu_KHND3e.js', "const GOC = path.join(__dirname, '..');", `const { spawnSync } = require('child_process');\nconst GOC = path.join(__dirname, '..');\n${GIT}`), ['thu_KHTHU2.js']],
  ['DB-KHUNG-BO-CSS-TRANG', (d) => va(d, 'cong_cu/thu_KHMUA1b.js', 'Object.keys(kq.metafile.outputs[ra].inputs)', 'Object.keys(kq.metafile.outputs[ra].inputs).filter((x) => !/hoa_don\\.css$/.test(x))'), ['thu_KHTHU2.js']],
  ['DB-KHUNG-CSS-CAT-NGAN', (d) => va(d, 'cong_cu/thu_KHMUA1b.js', "kq.outputFiles.find((f) => f.path.endsWith('.css')).text", "kq.outputFiles.find((f) => f.path.endsWith('.css')).text.slice(0, 120000)"), ['thu_KHTHU2.js']],
  ['DB-GIT-QUA-BIEN', (d) => va(d, 'cong_cu/thu_KHND3e.js', "const GOC = path.join(__dirname, '..');", `const { spawnSync } = require('child_process');\nconst GOC = path.join(__dirname, '..');\nconst g = 'gi' + 't'; spawnSync(g, ['log'], { cwd: GOC });`.replace("'gi' + 't'", "'gi" + "t'")), ['thu_KHTHU2.js']],
  ['DB-MAU-SAI-TEN-HAM', (d) => va(d, 'cong_cu/mau/KHND3e_datDon_goc.js.txt', 'export function tenGiam', 'export function tenGiamSai'), ['thu_KHND3e.js', 'thu_KHTHU2.js']],
];

let bat = 0;
const dich0 = banSao();
try {
  const dc = chay(dich0, 'thu_KHTHU2.js');
  console.log(`ĐỐI CHỨNG (không vá): thu_KHTHU2 thoát ${dc.status} — ${(dc.stdout || '').trim().split('\n').pop()}`);
  if (dc.status !== 0) { console.log('✗ đối chứng phải xanh'); process.exit(1); }
} finally { fs.rmSync(dich0, { recursive: true, force: true }); }

for (const [ten, vaCho, bai] of DOT_BIEN) {
  const d = banSao();
  try {
    vaCho(d);
    const rs = bai.map((b) => ({ b, r: chay(d, b) }));
    const bi = rs.some((x) => x.r.status !== 0);
    if (bi) bat++;
    console.log(`${bi ? '✓ BẮT ĐƯỢC' : '✗ LỌT'} ${ten}: ${rs.map((x) => `${x.b} thoát ${x.r.status} (${(x.r.stdout || '').trim().split('\n').pop()})`).join(' · ')}`);
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
}
console.log(`\n${bat}/${DOT_BIEN.length} đột biến bị bắt`);
process.exit(bat === DOT_BIEN.length ? 0 : 1);
