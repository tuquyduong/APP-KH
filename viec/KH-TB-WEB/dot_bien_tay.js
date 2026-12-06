#!/usr/bin/env node
// Đột biến chạy tay cho KH-TB-WEB (việc chỉ đổi src/ + public/sw.js — không có server/ client/src/ → không dot_bien.py, như KH-GOOGLE-1): mỗi cái PHẢI làm cong_cu/thu_KHTBWEB.js ĐỎ;
// bản không đột biến (đối chứng) PHẢI XANH. Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (đọc nguồn / thongBaoDay.js với trình duyệt giả / sw.js trong vm);
// nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet (cần Playwright). Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. Bản sao trong thư mục nháp; kho không bị sửa.
// Chạy: node viec/KH-TB-WEB/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-tb-web-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const TB = 'src/thongBaoDay.js', SW = 'public/sw.js', APP = 'src/App.jsx', TD = 'src/pages/TheoDoiDon.jsx', TBD = 'src/components/ThongBaoDon.jsx';
const DS = [
  // năm đột biến phiếu đòi (K2)
  ['VS-TU-HOI-QUYEN-KHI-MO', [[TB, "if (trongAppIphone() || quyenThongBao(w) !== 'granted') return;", "if (trongAppIphone()) return;\n  if (quyenThongBao(w) !== 'granted') await w.Notification.requestPermission();"]]],
  ['BV-KHONG-DELETE-KHI-DANG-XUAT', [[TB, '  if (id !== null) xoaThietBi(id).catch(() => {});\n', ''], [APP, 'const dangXuat = () => { huyKhiDangXuat(); xoaToken();', 'const dangXuat = () => { xoaToken();']]],
  ['VS-GOI-THIET-BI-TRONG-IPHONE', [[TB, 'if (trongAppIphone() || biChan) return', 'if (biChan) return'], [TB, "if (trongAppIphone() || quyenThongBao(w) !== 'granted') return;", "if (quyenThongBao(w) !== 'granted') return;"]]],
  ['VS-NOTIFICATIONCLICK-SAI-DUONG', [[SW, '`/don/${ma}`', '`/theodoi/${ma}`']]],
  ['VS-404-HIEN-LOI', [[TB, 'if (e && (e.status === 404 || e.status === 400)) { biChan = true; return { quanBat: false }; }', 'if (e && e.status === 400) { biChan = true; return { quanBat: false }; }'], [TB, 'if (e.status === 404 || e.status === 400) biChan = true;', 'if (e.status === 400) biChan = true;']]],
  // hai đột biến bổ sung của chủ quán (A8)
  ['VS-THE-MOI-KHI-DA-BAT', [[TB, "quyen === 'default' && !dangNhan &&", "quyen !== 'denied' &&"]]],
  // thêm
  ['VS-THIEU-KEYS-SUBSCRIPTION', [[TB, 'subscription: sub.toJSON()', 'subscription: { endpoint: sub.endpoint }']]],
  ['VS-KHACH-KHAC-TU-BAT', [[TB, 'if (sub) await gui(sub, l.bat, w);', 'if (sub) await gui(sub, true, w);']]],
  ['BV-DE-SAU-KHONG-NHO', [[TB, '  ghiLuu({ lan: docLuu().lan + 1, luc: bay });\n', '']]],
  ['VS-KHONG-GIOI-HAN-3-LAN', [[TB, '&& luu.lan < SO_LAN_MOI && ', '&& ']]],
  ['VS-HOI-QUYEN-SAU-AWAIT', [[TB, '  const quyen = await w.Notification.requestPermission();\n  if (quyen', '  await Promise.resolve();\n  const quyen = await w.Notification.requestPermission();\n  if (quyen']]],
  ['BV-JSON-HONG-NEM-LOI', [[SW, '  try { d = data ? data.json() : null; } catch { /* JSON hỏng */ }', '  d = data ? data.json() : null;']]],
  ['VS-MOI-CA-DON-GIAO', [[TD, "!motDong && !giao && <TheMoiThongBao", "!motDong && <TheMoiThongBao"]]],
];
const TRINH_DUYET = [
  ['VS-HOI-QUYEN-NGAY-KHI-THE-HIEN', [[TBD, '  const [vuaBat, datVuaBat] = useState(false);\n', '  const [vuaBat, datVuaBat] = useState(false);\n  useEffect(() => { if (t.quanBat && !vuaBat) { datVuaBat(true); t.bat(); } }, [t.quanBat]);\n']]],
  ['BV-CONG-TAC-KHONG-TAT', [[TBD, 'const cham = chan ? () => {} : on ? t.tat : t.bat;', 'const cham = chan ? () => {} : t.bat;']]],
  ['VS-CONG-TAC-HIEN-KHI-QUAN-TAT', [[TBD, "if (t.an || t.quanBat !== true || !ndHien('hien.tb.tk')) return null;", "if (t.an || !ndHien('hien.tb.tk')) return null;"]]],
  ['VS-THE-MOI-KHONG-AN-SAU-DE-SAU', [[TBD, 'deSauMoi(bayMs()); datDaAn(true);', 'deSauMoi(bayMs());']]],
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
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHTBWEB.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  for (const [g, v] of goc) fs.writeFileSync(g, v);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dong})`);
  return bat;
}
// Đối chứng: không đột biến → phải XANH (bài thử không đỏ oan).
const doiChung = spawnSync(process.execPath, ['cong_cu/thu_KHTBWEB.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: process.argv.includes('--trinh-duyet') ? '' : '1' } });
const dongDc = (doiChung.stdout || '').trim().split('\n').pop() || '';
console.log(`${doiChung.status === 0 ? '✓ ĐỐI CHỨNG XANH' : '✗ ĐỐI CHỨNG ĐỎ OAN'}  (${dongDc})`);
let sot = doiChung.status === 0 ? 0 : 1;
for (const [ten, sua] of DS) if (!chay(ten, sua, false)) sot++;
if (process.argv.includes('--trinh-duyet')) for (const [ten, sua] of TRINH_DUYET) if (!chay(ten, sua, true)) sot++;
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
