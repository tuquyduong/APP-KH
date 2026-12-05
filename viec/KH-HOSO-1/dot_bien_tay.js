#!/usr/bin/env node
// Đột biến tay KH-HOSO-1 (K2): mỗi lần chép kho (bỏ .git / node_modules / viec) sang thư mục tạm, vá SAI đúng một chỗ, chạy thu_KHHOSO1 (CÓ Chromium) — phải ĐỎ.
// Đối chứng (không vá) phải XANH. Chạy: node viec/KH-HOSO-1/dot_bien_tay.js → in từng đột biến + dòng cuối "n/m đột biến bị bắt".
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const BO = new Set(['.git', 'node_modules', 'viec', 'dist', '.claude']);

function banSao() {
  const dich = fs.mkdtempSync(path.join(os.tmpdir(), 'khhoso1-dotbien-'));
  fs.cpSync(GOC, dich, { recursive: true, filter: (s) => !BO.has(path.relative(GOC, s).split(path.sep)[0]) });
  fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(dich, 'node_modules'), 'dir');
  return dich;
}
const va = (dich, tep, tu, den) => {
  const f = path.join(dich, tep), s = fs.readFileSync(f, 'utf8');
  if (!s.includes(tu)) throw new Error(`đột biến không tìm thấy chỗ vá trong ${tep}`);
  fs.writeFileSync(f, s.replace(tu, den));
};
const chay = (dich) => spawnSync(process.execPath, ['cong_cu/thu_KHHOSO1.js'], { cwd: dich, encoding: 'utf8', timeout: 240000 });

const HS = 'src/pages/HoSo.jsx';
// [tên, hàm vá(dich)] — mọi đột biến là VÁ SAI (VS-) hoặc BỎ VÁ (BV-) đúng một chỗ của việc này.
const DOT_BIEN = [
  ['VS-CONG-TAC-MAC-DINH-BAT', (d) => va(d, 'src/noiDung/nd/taiKhoan.js', "loai: 'battat', macDinh: false },\n  cH('hs.tt.t'", "loai: 'battat', macDinh: true },\n  cH('hs.tt.t'")],
  ['VS-GUI-EMAIL-KHI-TAT', (d) => va(d, HS, 's.luu({ ten: ten.trim() })', 's.luu({ ten: ten.trim(), email: ho.email ?? null })')],
  ['VS-GUI-CA-HAI-KHOA', (d) => va(d, HS, '{ ...(doiEm ? { email: emMoi || null } : {}), ...(doiGt ? { gioi_tinh: gt } : {}) }', '{ email: emMoi || null, gioi_tinh: gt }')],
  ['VS-MAT-O-KHI-LOI', (d) => va(d, HS, "if (e.code === 'EMAIL_SAI') datLoiEm(true);", "if (e.code === 'EMAIL_SAI') { datLoiEm(true); datEm(''); }")],
  ['VS-LUU-EMAIL-VAO-MAY', (d) => va(d, HS, 'datEm(null); datGt(undefined); datHoi(false); datLoiEm(false);', "localStorage.setItem('kh_email', String(khach.email)); datEm(null); datGt(undefined); datHoi(false); datLoiEm(false);")],
  ['VS-O-CU-KHI-POS-DOI', (d) => va(d, HS, "const [em, datEm] = useState(null);", "const [em, datEm] = useState(ho.email || '');")],
  ['VS-SO-BO-CHAN-HAN', (d) => va(d, HS, 'if (doiEm && emMoi && !loiEm && !emailSoBo(emMoi)) datLoiEm(true);', 'if (doiEm && emMoi && !emailSoBo(emMoi)) datLoiEm(true);')],
  ['BV-BO-HOI-XOA-EMAIL', (d) => va(d, HS, 'else if (doiEm && !emMoi) datHoi(true);', 'else if (doiEm && !emMoi) gui();')],
  ['BV-BO-CONG-TAC-O-HOSO', (d) => va(d, HS, "{ndHien('hien.hoso.thongTinThem') && <ThongTinThem", '{true && <ThongTinThem')],
];

let bat = 0;
const dich0 = banSao();
try {
  const dc = chay(dich0);
  console.log(`ĐỐI CHỨNG (không vá): thu_KHHOSO1 thoát ${dc.status} — ${(dc.stdout || '').trim().split('\n').pop()}`);
  if (dc.status !== 0) { console.log('✗ đối chứng phải xanh'); process.exit(1); }
} finally { fs.rmSync(dich0, { recursive: true, force: true }); }

for (const [ten, vaCho] of DOT_BIEN) {
  const d = banSao();
  try {
    vaCho(d);
    const r = chay(d);
    const dong = (r.stdout || '').trim().split('\n').pop();
    if (r.status !== 0) { bat++; console.log(`✓ ${ten}: ĐỎ (bị bắt) — ${dong}`); } else console.log(`✗ ${ten}: vẫn XANH (lọt) — ${dong}`);
  } catch (e) { console.log(`✗ ${ten}: lỗi dựng đột biến — ${e.message}`); } finally { fs.rmSync(d, { recursive: true, force: true }); }
}
console.log(`\n${bat}/${DOT_BIEN.length} đột biến bị bắt`);
process.exit(bat === DOT_BIEN.length ? 0 : 1);
