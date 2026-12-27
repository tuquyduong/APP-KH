#!/usr/bin/env node
// Đột biến tay FACEID-3: vá sai (VS-) / bỏ vá (BV-) → cong_cu/thu_KHFACEID1.js phải ĐỎ đúng ca. Chạy: node viec/FACEID-3/dot_bien_tay.js
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const GOC = path.join(__dirname, '..', '..');
const P = 'src/passkey.js';
const DB = [
  ['BV-ANDROID-HOP-GOOGLE', P, "residentKey: 'discouraged', requireResidentKey: false", "residentKey: 'required', requireResidentKey: true", 'K1'],
  ['VS-KHONG-BAT-QUET', P, "requireResidentKey: false }", "requireResidentKey: false, userVerification: 'discouraged' }", 'K1'],
  ['BV-ANDROID-KHONG-NEU', P, "(trongAppIphone() || laAndroid()) ?", "trongAppIphone() ?", 'K2'],
  ['BV-IPHONE-KHONG-NEU', P, "(trongAppIphone() || laAndroid()) ?", "laAndroid() ?", 'E2'],
  ['VS-DOI-CA-SAFARI', P, "/Android/.test(navigator.userAgent || '')", "/Android|iPhone/.test(navigator.userAgent || '')", 'K4 Safari'],
  ['VS-DOI-CA-MAY-TINH', P, "/Android/.test(navigator.userAgent || '')", "/Android|Windows/.test(navigator.userAgent || '')", 'K4 máy tính'],
  ['VS-DA-CO-DUNG-KHOA-MAY-NHO', P, "vaoBangPasskey((t.excludeCredentials || []).map((k) => k.id))", "vaoBangPasskey()", 'E4'],
  ['VS-NEU-KHOA-RONG', P, "(m ? [m.ma] : [])", "[m && m.ma]", 'K'],
  ['BV-MAY-DUNG-CHUNG', P, "!!sdt && m.chu === dauVet(sdt);", "true;", 'K6'],
  ['BV-KHONG-PHAI-BAN', P, "return !!m && !!sdt && m.chu === dauVet(sdt);", "return !!m && (!sdt || m.chu === dauVet(sdt));", 'K6'],
  ['BV-QUEN-DAU-KHACH-KHAC', P, " && !dsKhoa) quenMay", ") quenMay", 'E7'],
  ['BV-NUT-KHONG-SO-SDT', 'src/pages/DangNhap.jsx', 'mayCuaSo(sdtNho)', 'mayCuaSo()', 'F7'],
  ['BV-MAT-KHOA-NHO-MAI', P, "if (e.code === 'KHONG_HO_TRO' && trongAppIphone() && !dsKhoa) quenMay();", ";", 'E6'],
  ['VS-LOI-CUNG-QUEN', P, "e.code === 'KHONG_HO_TRO' && trongAppIphone()", "trongAppIphone()", 'E6'],
];
let bat = 0;
const chay = (m) => {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'db_khfd_'));
  try {
    for (const d of ['src', 'cong_cu', 'thiet_ke', 'viec/FACEID-1', 'viec/FACEID-2', 'viec/FACEID-3']) fs.cpSync(path.join(GOC, d), path.join(tam, d), { recursive: true });
    fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(tam, 'node_modules'));
    if (m) { const f = path.join(tam, m[1]), s = fs.readFileSync(f, 'utf8'); if (s.split(m[2]).length !== 2) return `HỎNG neo khớp ${s.split(m[2]).length - 1} lần`; fs.writeFileSync(f, s.replace(m[2], () => m[3])); }
    const r = spawnSync('node', ['cong_cu/thu_KHFACEID1.js'], { cwd: tam, encoding: 'utf8', timeout: 60000 }), x = (r.stdout.match(/✗ .*/g) || []);
    if (!/\d+ đạt · \d+ hỏng/.test(r.stdout)) return 'LẠC bài sập';
    if (!m) return r.status === 0 ? 'XANH' : 'ĐỎ ' + x.join(' / ');
    return r.status === 0 ? 'SỐNG' : x.some((l) => new RegExp('✗ ' + m[4]).test(l)) ? 'BẮT — ' + x[0].slice(0, 90) : 'LẠC — ' + x[0];
  } finally { fs.rmSync(tam, { recursive: true, force: true }); }
};
const dc = chay(null); console.log('ĐỐI CHỨNG', dc); if (dc !== 'XANH') process.exit(2);
for (const m of DB) { const r = chay(m); if (r.startsWith('BẮT')) bat++; console.log(`${m[0]}: ${r}`); }
console.log(`${bat}/${DB.length} BẮT`); process.exit(bat === DB.length ? 0 : 1);
