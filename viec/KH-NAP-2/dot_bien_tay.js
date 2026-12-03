#!/usr/bin/env node
// Đột biến chạy tay cho KH-NAP-2 (việc chỉ đổi src/, không có dot_bien.py): mỗi cái PHẢI làm bài thử thu_KHNAP2.js ĐỎ.
// Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (đọc nguồn); nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet (cần Playwright) — đây là đột biến mà ca đọc nguồn KHÔNG thấy.
// Chạy: node viec/KH-NAP-2/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-nap-2-')); // thư mục nháp mới mỗi lần chạy
for (const d of ['src', 'cong_cu', 'thiet_ke', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const MENU = 'src/pages/Menu.jsx', APP = 'src/App.jsx';
const DS = [
  ['VS-O-NAP-DUNG-TRUOC-O-THE', MENU, '...oThe, ...oNap, { ...TAT_CA', '...oNap, ...oThe, { ...TAT_CA'],
  ['BV-BO-DIEU-KIEN-HIEN-VT-NAP', MENU, "ndHien('hien.vt.nap') && ndHien('hien.menu.nap')", "ndHien('hien.menu.nap')"],
  ['BV-BO-CONG-TAC-HIEN-MENU-NAP', MENU, "ndHien('hien.vt.nap') && ndHien('hien.menu.nap')", "ndHien('hien.vt.nap')"],
  ['BV-NHOM-MA-POS-TRUNG-NAP-SLUG-CO-O-RIENG', MENU, 's !== THE_SLUG && s !== NAP_SLUG', 's !== THE_SLUG'],
  ['BV-CHON-NAP-KHONG-DAT-NHOM', MENU, 'chonThe ? THE_SLUG : chonNap ? NAP_SLUG : (', 'chonThe ? THE_SLUG : ('],
  ['VS-NUT-NAP-SAI-GOI', MENU, 'moNapGoi(g.ma)', 'moNapGoi(g.ma === 1 ? 2 : g.ma)'],
  ['VS-APP-TRUYEN-GOI-CUNG', APP, "taoDuongDan('napvi', { goi: ma })", "taoDuongDan('napvi', { goi: 1 })"],
];
const TRINH_DUYET = [
  ['VS-NHAN-THUONG-KHI-VAO-BANG-TRA', MENU, '{th > 0 && <span className="vt-goi-thuong"', '{<span className="vt-goi-thuong"'],
  ['VS-DAO-THU-TU-GOI', MENU, 'dsGoi.map((g) => {', '[...dsGoi].reverse().map((g) => {'],
  ['VS-HIEN-NHOM-KHI-DANG-TIM', MENU, 'const hienNap = !q && !nhuCau &&', 'const hienNap = !nhuCau &&'],
  ['VS-NHOM-NAP-DUNG-TRUOC-NHOM-THE', MENU, '(chonNap || !nhom) && coNap', '(chonNap || !nhom || chonThe) && coNap'],
  ['VS-HIEN-NHOM-KHI-LOC-NHU-CAU', MENU, 'const hienNap = !q && !nhuCau &&', 'const hienNap = !q &&'],
  ['VS-CAU-KHONG-KHOP-MAT-KHI-TIM-TRONG-O-NAP', MENU, 'loc.length === 0 && !chonKhoi &&', 'loc.length === 0 && !chonThe && !chonNap &&'],
  ['BV-GOI-NAP-KHONG-HOI-LAI-KHI-BAM-TAB-MENU', MENU, '[lanVao]);\n  const dsGoi', '[]);\n  const dsGoi'],
  ['VS-GOI-NAP-HOI-LAI-KHONG-NGAM-HIEN-VONG-GIUA-MAN', MENU, 'ngam(() => cuaGoiNap.napNeuCu())', 'cuaGoiNap.napNeuCu()'],
  ['VS-BIEU-TUONG-O-NAP-LA-DEN-LONG', MENU, '{o.ve ? <IcoVe ten={o.ve} s={34} lop="mn-nap-ico" /> : <En ten={o.ic} s={34} />}', '<En ten="token" s={34} />'],
  ['VS-THE-GOI-DUNG-NUT-LECH-RA-NGOAI', 'src/giaoDien/menu_nap.css', '.mn-nap-nut{ flex:none;', '.mn-nap-nut{ flex:none; margin-right:-40px;'],
];

function chay(ten, tep, tu, den, trinhDuyet) {
  const f = path.join(NHAP, tep), goc = fs.readFileSync(f, 'utf8');
  if (!goc.includes(tu)) { console.log(`? ${ten}: KHÔNG tìm thấy chỗ vá trong ${tep}`); return false; }
  fs.writeFileSync(f, goc.replace(tu, den));
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHNAP2.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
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
