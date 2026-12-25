#!/usr/bin/env node
// Đột biến tay KH-FACEID-1: vá sai (VS-) / bỏ vá (BV-) → cong_cu/thu_KHFACEID1.js phải ĐỎ đúng ca. Chạy: node viec/FACEID-1/dot_bien_tay.js
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const GOC = path.join(__dirname, '..', '..');
const P = 'src/passkey.js', I = 'src/iphone.js', F = 'src/components/FaceId.jsx', D = 'src/pages/DangNhap.jsx', N = 'src/noiDung/nd/faceId.js', A = 'src/App.jsx';
const DB = [
  ['VS-TEN-MIEN', P, "window.location.hostname === TEN_MIEN && ", 'true && ', 'B2'],
  ['VS-KHONG-HOI-MAY', P, "await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable() === true", 'true', 'B3'],
  ['BV-QUEN-KHI-CHET', P, "{ quenMay(); baoKhoaChet(traLoi.id); }", '{}', 'C5'],
  ['VS-QUEN-MOI-LOI', P, "if (e.code === 'PASSKEY_KHONG_CON') {", '{', 'C6'],
  ['VS-TAT-GIA', P, "if (e.code !== 'PASSKEY_KHONG_CO') throw e;", '', 'C8'],
  ['VS-HUY-BAO-LOI', P, "code === 'HUY' ? '' : nd('fd.loi')", "nd('fd.loi')", 'C4 NotAllowed'],
  ['VS-KHACH-KHAC', P, "if (r.khach.sdt === sdt) return", 'if (r.khach.sdt) return', 'D2'],
  ['BV-GIU-DAU-CU', P, "if (cu) ghiMay(cu.id, cu.ma); else quenMay();", '', 'D[23]'],
  ['VS-KHO-CHAN-HOI-MAI', P, "=== null; } catch { return false; }", '=== null; } catch { return true; }', 'A4'],
  ['VS-KHUNG-CU', I, "n >= 4 && coPasskey", 'coPasskey', 'E1 khung v3 lạ'],
  ['VS-IOS15', I, "n >= 4 && coPasskey", 'n >= 4', 'E1 khung v4 iOS 15'],
  ['VS-MAC-DINH-BAT', N, "macDinh: false },\n  { khoa: 'hien.faceid.moi'", "macDinh: true },\n  { khoa: 'hien.faceid.moi'", 'F3'],
  ['BV-CONG-TAC', F, "return ndHien('hien.faceid') && (co", 'return (co', 'F6'],
  ['VS-NUT-MOI-MAY', D, "dungFaceId() && (!!docMay() || dangCheDoSua())", 'dungFaceId()', 'F7'],
  ['BV-XOA-TK', A, "quenMay(); datDaXoa", 'datDaXoa', 'F8'],
];
let bat = 0;
const chay = (m) => {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'db_khfd_'));
  try {
    for (const d of ['src', 'cong_cu', 'thiet_ke', 'viec/FACEID-1']) fs.cpSync(path.join(GOC, d), path.join(tam, d), { recursive: true });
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
