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
  ['BV-GIU-DAU-CU', P, "if (cu) ghiMay(cu.id, cu.ma, cu.chu); else quenMay();", '', 'D[23]'],
  ['VS-KHO-CHAN-HOI-MAI', P, "=== null; } catch { return false; }", '=== null; } catch { return true; }', 'A4'],
  ['VS-KHUNG-CU', I, "n >= 4 && coPasskey", 'coPasskey', 'E1 khung v3 lạ'],
  ['VS-IOS15', I, "n >= 4 && coPasskey", 'n >= 4', 'E1 khung v4 iOS 15'],
  ['VS-MAC-DINH-BAT', N, "macDinh: false },\n  { khoa: 'hien.faceid.moi'", "macDinh: true },\n  { khoa: 'hien.faceid.moi'", 'F3'],
  ['BV-CONG-TAC', F, "return ndHien('hien.faceid') && (dang", 'return (dang', 'F6|G3'],
  ['VS-NUT-MOI-MAY', D, "dungFaceId() && (!!docMay() || dangCheDoSua())", 'dungFaceId()', 'F7'],
  ['BV-XOA-TK', A, "quenMayCua(khachToi && khachToi.sdt); ", '', 'F8'],
  ['VS-GAT-LA-GUI', F, 'return mk === null ? lam() : bo(); };', 'return lam(); };', 'G11'],
  ['BV-KHOA-DE-SAU', F, 'className="ghost-btn" disabled={dang}', 'className="ghost-btn"', 'G12'],
  ['BV-VUA-GO-MK', D, "vuaGoMk(mk); xong(", 'xong(', 'F7'],
  // soát vòng 1
  ['BV-NHUONG-QUA', P, " && !coQua && ", ' && ', 'G2'],
  ['VS-DOC-QUA-MUON', F, "nenMoi({ trang, coQua: coQua.current })", "nenMoi({ trang, coQua: !!quaCanBao(dl.khach, docQuaBao()) })", 'G2'],
  ['BV-TRANG-MOI', P, "TRANG_MOI.includes(trang) && ", '', 'G3'],
  ['BV-CHUA-MOI', P, " && !docMay() && chuaMoi();", ' && !docMay();', 'G3'],
  ['BV-MAY-DA-BAT', P, " && !docMay() && chuaMoi();", ' && chuaMoi();', 'G3'],
  ['BV-GHI-DA-MOI', F, "if (moi) ghiDaMoi(); else if (thoi) het();", 'if (thoi) het();', 'G1'],
  ['BV-HET-NGAY', F, " else if (thoi) het();", '', 'G2'],
  ['VS-LUON-SANG', F, "datOn(!!m && r.data.some((x) => x.id === m.id));", 'datOn(true);', 'G7'],
  ['VS-SANG-THEO-DAU', F, "!!m && r.data.some((x) => x.id === m.id)", '!!m', 'G7'],
  ['BV-LUU-TOKEN', F, "if (r.token) luuToken(r.token); ", '', 'G6'],
  ['BV-MK-VUA-GO', F, "await bat(dl.khach.sdt, matKhau);", 'await bat(dl.khach.sdt);', 'G4'],
  ['BV-HOI-MK', F, "else if (r.ma === 'PASSKEY_CAN_MAT_KHAU') datMk(''); ", '', 'G8'],
  ['VS-MAY-CHUNG', P, "if (!(m && m.chu && v && m.chu !== v)) quenMay(kho);", 'quenMay(kho);', 'A7'],
  ['VS-GUI-MK-O-XONG', P, "await xongBatPasskey(traLoi);", 'await xongBatPasskey({ ...traLoi, mk: matKhau });', 'D4'],
  ['BV-BO-MK', A, "datMoiFd(''); datDaVaoMenu", 'datDaVaoMenu', 'F9'],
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
