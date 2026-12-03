#!/usr/bin/env node
// Đột biến chạy tay cho KH-CAI-1 (việc chỉ đổi src/, không có dot_bien.py): mỗi cái PHẢI làm bài thử thu_KHCAI1.js ĐỎ.
// Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (hàm thuần / đọc nguồn); nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet (cần Playwright).
// Chạy: node viec/KH-CAI-1/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-cai-1-')); // thư mục nháp mới mỗi lần chạy
for (const d of ['src', 'cong_cu', 'thiet_ke', 'viec/KH-CAI-1', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const MAIN = 'src/main.jsx', CA = 'src/caiApp.js', DAI = 'src/components/DaiCaiApp.jsx', DONG = 'src/components/DongCaiApp.jsx', MF = 'public/manifest.webmanifest';
const DS = [
  ['VS-NGHE-MUON-SAU-KHI-DUNG', MAIN, '\nbatDauNghe()\n', '\nsetTimeout(batDauNghe, 400)\n'],
  ['BV-BO-PREVENT-DEFAULT', CA, 'e.preventDefault(); hop = e;', 'hop = e;'],
  ['VS-ZALO-XET-SAU-ANDROID', CA, "if (TRINH_DUYET_NHO.test(u)) return 'trinh-duyet-nho';", "if (TRINH_DUYET_NHO.test(u) && !/Android/.test(u)) return 'trinh-duyet-nho';"],
  ['VS-30-THANH-3-NGAY', CA, 'export const SO_NGAY_AN = 30;', 'export const SO_NGAY_AN = 3;'],
  ['VS-NHAN-LINK-KHONG-PHAI-APPLE', CA, 'x.startsWith(DAU_LINK_APPSTORE)', "x.startsWith('https://')"],
  ['BV-BO-ID-MANIFEST', MF, '  "id": "/",\n', ''],
  ['VS-GHI-AN-KHONG-LUU-MOC-GIO', CA, 'setItem(KHOA_AN, String(bay))', "setItem(KHOA_AN, '1')"],
  ['VS-CAI-APP-QUYET-THEO-MAY', 'src/pages/CaiApp.jsx', 'const ios = MAY_IOS.includes(loai);', "const ios = new URLSearchParams(location.search).get('may') === 'iphone';"],
  ['VS-HOP-DUNG-HAI-LAN', CA, '  hop = null;\n  bao();\n  try {', '  bao();\n  try {'],
];
const TRINH_DUYET = [
  ['VS-NGHE-MUON-TRONG-TRINH-DUYET', MAIN, '\nbatDauNghe()\n', '\nwindow.setTimeout(batDauNghe, 400)\n'],
  ['VS-HIEN-DAI-KHI-DA-CAI', DAI, "'trinh-duyet-nho']; // máy", "'trinh-duyet-nho', 'da-cai']; // máy"],
  ['BV-DONG-DA-CAI-BAM-DUOC', DONG, '<div className="menu-item acc-it cai-dong cai-da">', '<div className="menu-item acc-it cai-dong cai-da" {...bam(chamVao)}>'],
  ['VS-BANG-DONG-THEO-DAI', DAI, '      {bang}\n    </>', '      {(xong || hien) && bang}\n    </>'],
  ['BV-X-KHONG-AN-DAI', DAI, '{ ghiAn(); datAn(true); }', '{ ghiAn(); }'],
  ['VS-CO-LINK-VAN-MO-BANG-5-BUOC', 'src/components/BangCaiApp.jsx', "if (link && !dangSua() && (loai === 'ios-safari' || loai === 'ios-khac'))", "if (false && link)"],
  ['BV-CHAM-VAO-BO-KIEM-CHE-DO-SUA', 'src/components/BangCaiApp.jsx', "if (link && !dangSua() && (loai === 'ios-safari'", "if (link && (loai === 'ios-safari'"],
  ['VS-CAI-APP-IOS-CO-LINK-KHONG-CHUYEN', 'src/pages/CaiApp.jsx', 'if (ios && link && !daDi.current && !dangSua()) { daDi.current = true; location.replace(link); return; }', 'if (false) { daDi.current = true; }'],
  ['BV-CAI-APP-BO-CHOT-LINK', 'src/pages/CaiApp.jsx', "const link = duongAppStore(nd('cai.appStore'));", "const link = nd('cai.appStore');"],
  ['VS-CAI-APP-CO-CHUNG-MOT-CO', 'src/pages/CaiApp.jsx', 'if (ios && link && !daDi.current && !dangSua()) {', 'if (ios && link && !daDi.current && !daMo.current && !dangSua()) {'],
  ['BV-CAI-APP-BO-KIEM-CHE-DO-SUA', 'src/pages/CaiApp.jsx', 'if (ios && link && !daDi.current && !dangSua()) {', 'if (ios && link && !daDi.current) {'],
  ['BV-NUT-HIEU-CANH-TRAI', 'src/giaoDien/cai_app.css', 'min-height:44px; text-align:center; }\n.cai-hieu{', 'min-height:44px; }\n.cai-hieu{'],
  ['BV-DAI-NUT-X-NHO-HON-44', 'src/giaoDien/cai_app.css', 'min-width:44px; min-height:44px; text-align:center; }', 'min-width:28px; min-height:36px; text-align:center; }'],
  ['VS-ANDROID-HOP-MO-CA-BANG', 'src/components/BangCaiApp.jsx', "if (loai === 'android-hop' && (await moHopCai()) !== 'khong-co') return;", "if (loai === 'android-hop') moHopCai();"],
];

function chay(ten, tep, tu, den, trinhDuyet) {
  const f = path.join(NHAP, tep), goc = fs.readFileSync(f, 'utf8');
  if (!goc.includes(tu)) { console.log(`? ${ten}: KHÔNG tìm thấy chỗ vá trong ${tep}`); return false; }
  fs.writeFileSync(f, goc.replace(tu, den));
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHCAI1.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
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
