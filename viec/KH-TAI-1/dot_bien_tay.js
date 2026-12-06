#!/usr/bin/env node
// Đột biến chạy tay cho KH-TAI-1 (việc chỉ đổi src/, không có dot_bien.py): mỗi cái PHẢI làm bài thử thu_KHTAI1.js ĐỎ.
// Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (hàm thuần / đọc nguồn); nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet (cần Playwright).
// Đối chứng (không đột biến) chạy trước: phải XANH, nếu không thì mọi "bắt được" bên dưới vô nghĩa.
// Chạy: node viec/KH-TAI-1/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-tai-1-')); // thư mục nháp mới mỗi lần chạy
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const TAI = 'src/pages/TaiApp.jsx', APP = 'src/App.jsx', CA = 'src/caiApp.js';
const DS = [
  ['VS-DOC-MA-BANG-HAM-RIENG', TAI, 'export default function TaiApp({ ma, thay, vaoDiem, vaoApp }) {', "export default function TaiApp({ ma, thay, vaoDiem, vaoApp }) {\n  const maRieng = new URLSearchParams(location.search).get('ma');"],
  ['VS-LUU-MA-VAO-LOCALSTORAGE', TAI, 'const sao = async () => {', "const sao = async () => {\n    localStorage.setItem('ma_tai', ma);"],
  ['VS-TRONG-APP-IPHONE-VAN-MOI-TAI', CA, "if (loai === 'da-cai' || laKhungIphone(ua, loai, chamDuoc)) return 'trong-app';", "if (loai === 'da-cai') return 'trong-app';"],
  ['VS-IPAD-GIA-UA-MAC-KHONG-NHAN', CA, '(/iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && chamDuoc === true))', '/iPhone|iPad|iPod/.test(u)'],
  ['VS-LINK-APP-STORE-KHONG-CHOT-DANG', CA, "duongAppStore(linkAppStore) ? 'ios-appstore'", "linkAppStore ? 'ios-appstore'"],
  ['BV-BO-MA-KHOI-MAC-CHO', APP, '<TaiApp ma={maCho}', '<TaiApp ma=""'],
  ['BV-BO-CONG-TAT-KHOI-MA', TAI, "ndHien('hien.tai.ma')", 'true'],
  ['VS-GIU-MA-TREN-DIA-CHI', APP, "taiApp ? '/tai' + boMaKhoiDiaChi(window.location.search) + window.location.hash", "taiApp ? '/tai' + window.location.search + window.location.hash"],
  ['VS-LUU-MA-CHO-VAO-LOCALSTORAGE-O-APP', APP, 'const MA_TU_LINK = docVaXoaMaTrenDiaChi();', "const MA_TU_LINK = docVaXoaMaTrenDiaChi();\ntry { localStorage.setItem('kh_ma_cho', MA_TU_LINK); } catch { /* kho chặn */ }"],
];
const TRINH_DUYET = [
  ['VS-NUT-CHE-DO-SUA-BI-DA-RA', TAI, "nhanh === 'trong-app' && !dangSua();", "nhanh === 'trong-app';"],
  ['BV-TAI-BI-DAY-SANG-UUDAI', APP, "docDuongDan(window.location.pathname).trang === 'tai'", 'false'],
  ['VS-IPHONE-CO-LINK-KHONG-HIEN-MA', TAI, "nhanh === 'ios-appstore' && ndHien('hien.tai.ma')", "nhanh === 'ios-appstore-x' && ndHien('hien.tai.ma')"],
  ['VS-NUT-CAI-VIET-LAI-KHONG-QUA-CHAMVAO', TAI, 'onClick={chamVao}', 'onClick={() => {}}'],
  ['VS-SAO-CHEP-BAO-XONG-KHI-LOI', TAI, "} catch { datTt('loi'); }", "} catch { datTt('xong'); }"],
  ['VS-TRONG-APP-THEM-LICH-SU', TAI, 'useLayoutEffect(() => { if (trongApp) thay(', 'useLayoutEffect(() => { if (trongApp) window.history.pushState(null, "", "/tai"), thay('],
  ['VS-NUT-WEB-KHONG-QUA-MA', TAI, 'onClick={ma ? vaoDiem : vaoApp}', 'onClick={vaoApp}'],
];

function chay(ten, tep, tu, den, trinhDuyet) {
  const f = path.join(NHAP, tep), goc = fs.readFileSync(f, 'utf8');
  if (!goc.includes(tu)) { console.log(`? ${ten}: KHÔNG tìm thấy chỗ vá trong ${tep}`); return false; }
  fs.writeFileSync(f, goc.replace(tu, den));
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHTAI1.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  fs.writeFileSync(f, goc);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dong})`);
  return bat;
}
const doiChung = (trinhDuyet) => {
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHTAI1.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  console.log(`${r.status === 0 ? '✓' : '✗'} ĐỐI CHỨNG ${trinhDuyet ? 'trình duyệt' : 'thuần'} XANH (${(r.stdout || '').trim().split('\n').pop()})`);
  return r.status === 0;
};
let sot = 0;
if (!doiChung(false)) sot++;
for (const [ten, tep, tu, den] of DS) if (!chay(ten, tep, tu, den, false)) sot++;
if (process.argv.includes('--trinh-duyet')) {
  if (!doiChung(true)) sot++;
  for (const [ten, tep, tu, den] of TRINH_DUYET) if (!chay(ten, tep, tu, den, true)) sot++;
}
fs.rmSync(NHAP, { recursive: true, force: true });
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
