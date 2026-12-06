#!/usr/bin/env node
// Đột biến chạy tay cho KH-ND-2b (việc chỉ đổi src/ — không server/ client/src/ → không dot_bien.py, như KH-ND-2): mỗi cái PHẢI làm
// cong_cu/thu_KHND2.js ĐỎ; bản không đột biến (ĐỐI CHỨNG) phải XANH. Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1; nhóm TRINH_DUYET chỉ chạy kèm --trinh-duyet.
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …], bài?]. Bản sao trong thư mục nháp; kho không bị sửa.
// Chạy: node viec/KH-ND-2b/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-nd-2b-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const YT = 'src/youTube.js', VY = 'src/components/VideoYT.jsx', TM = 'src/pages/TrangMon.jsx', VC = 'src/giaoDien/video.css';
const DS = [
  ['VS-NHUNG-YOUTUBE-KHONG-NOCOOKIE', [[YT, 'https://www.youtube-nocookie.com/embed/', 'https://www.youtube.com/embed/']]],
  ['BV-BO-AUTOPLAY-MUTE', [[YT, '?autoplay=1&mute=1&playsinline=1', '?playsinline=1']]],
  ['BV-BO-LOOP-VIDEO-MON', [[YT, "${lap ? `&loop=1&playlist=${ma}` : ''}", '']]],
  ['BV-BO-GIU-BACK', [[VY, 'dungGiuBack(true, dong);', '']]],
  ['VS-NAP-IFRAME-TRUOC-KHI-BAM', [[TM, '{xemVideo && maVideo && (', '{maVideo && (']]], // bị bắt cả không Chromium (ca nguồn) lẫn trong trình duyệt (0 iframe trước khi bấm)
  ['VS-ESC-KHONG-CHAN-BANG-DUOI', [[VY, 'e.stopImmediatePropagation(); ', '']]],
];
const TRINH_DUYET = [
  ['VS-DONG-KHONG-GO-IFRAME', [[TM, 'dong={() => datXemVideo(false)}', 'dong={() => {}}']]],
  ['BV-NUT-HIEN-KHI-SUA', [[VC, '.cms-on .v-play{ display:none; }', '']]],
  ['VS-GIA-LECH-GIA-HANG', [[TM, "const giaVideo = giaHinhDung(mon, gv && gv.pha === 'dang' ? null : hangToi, 1, [], hangTop);", 'const giaVideo = mon.gia;']]],
  ['VS-GIA-HIEN-KHI-KHONG-DOC-DUOC', [[TM, 'phu={giaVideo !== null && <span', 'phu={<span']]],
  ['VS-ESC-DONG-CA-BANG', [[VY, "window.addEventListener('keydown', phim, true);\n    return () => window.removeEventListener('keydown', phim, true);", "document.addEventListener('keydown', phim);\n    return () => document.removeEventListener('keydown', phim);"]]],
  ['VS-NUT-DUOI-KHONG-DONG', [[VY, '<button type="button" {...ndDau(nut)} onClick={dong}>', '<button type="button" {...ndDau(nut)}>']]],
  ['BV-X-KHONG-TRANH-TAI-THO', [[VC, 'top:calc(50px + var(--an-tren)); right:14px', 'top:50px; right:14px']]],
];

function chay(ten, sua, trinhDuyet, bai = 'cong_cu/thu_KHND2.js') {
  const goc = new Map();
  for (const [tep, tu, den] of sua) {
    const f = path.join(NHAP, tep), cu = goc.get(f) ?? fs.readFileSync(f, 'utf8');
    if (!goc.has(f)) goc.set(f, cu);
    const nay = fs.readFileSync(f, 'utf8');
    if (!nay.includes(tu)) { console.log(`? ${ten}: KHÔNG tìm thấy chỗ vá trong ${tep}`); for (const [g, v] of goc) fs.writeFileSync(g, v); return { hong: false, dong: 'không tìm thấy chỗ vá' }; }
    fs.writeFileSync(f, nay.replace(tu, () => den));
  }
  const r = spawnSync(process.execPath, [bai], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  for (const [g, v] of goc) fs.writeFileSync(g, v);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  return { hong: r.status !== 0, dong };
}
const td = process.argv.includes('--trinh-duyet');
const doiChung = chay('ĐỐI CHỨNG', [], td);
console.log(`${doiChung.hong ? '✗ ĐỐI CHỨNG ĐỎ' : '✓ ĐỐI CHỨNG XANH'}  (${doiChung.dong})`);
let sot = doiChung.hong ? 1 : 0;
for (const [ten, sua, bai] of [...DS, ...(td ? TRINH_DUYET : [])]) {
  const r = chay(ten, sua, td && TRINH_DUYET.some((x) => x[0] === ten), bai);
  console.log(`${r.hong ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${r.dong})`);
  if (!r.hong) sot++;
}
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
