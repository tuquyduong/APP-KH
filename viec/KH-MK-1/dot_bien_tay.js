#!/usr/bin/env node
// Đột biến chạy tay cho KH-MK-1 (việc chỉ đổi src/ — không server/ client/src/ → không dot_bien.py, như KH-TOPPING-1): mỗi cái PHẢI làm
// cong_cu/thu_KHMK1.js ĐỎ. Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (hàm thuần / đọc nguồn); nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet.
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. Bản sao trong thư mục nháp; kho không bị sửa.
// Chạy: node viec/KH-MK-1/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-mk-1-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const L = 'src/luongDangNhap.js', API = 'src/api.js', DN = 'src/pages/DangNhap.jsx', MP = 'src/pages/MatKhauPin.jsx', PS = 'src/components/PinSheet.jsx', A = 'src/App.jsx';
const DS = [
  ['VS-LUU-MAT-KHAU-VAO-MAY', [[DN, 'const r = await dangNhapMatKhau(sdt.trim(), mk);', "const r = await dangNhapMatKhau(sdt.trim(), mk); localStorage.setItem('kh_mat_khau', mk);"]]],
  ['BV-DOI-PIN-KHONG-GUI-PIN-CU', [[API, ', ...(pinCu ? { pin_cu: pinCu } : {}) });', ' });']]],
  ['VS-LUAT-TRUNG-SDT-BO-84', [[L, "return [so, goc, '84' + goc, '+84' + goc];", 'return [so, goc];']]],
  ['VS-QUEN-PIN-VAN-BAT-DAT-MK-HAM', [[L, "(quenPin ? 'xong' : 'datmoi')", "'datmoi'"]]],
  ['VS-CO-PIN-THIEU-COI-LA-FALSE', [[L, "typeof khach.co_pin === 'boolean' ? khach.co_pin : null", '!!khach.co_pin']]],
  ['BV-SDT-MAY-GHI-RAC', [[L, "if (!/^\\+?\\d{8,15}$/.test(so)) return;", '']]],
];
const TRINH_DUYET = [
  ['BV-DANG-XUAT-XOA-SO', [[A, 'const dangXuat = () => { xoaToken();', "const dangXuat = () => { localStorage.removeItem('kh_sdt_may'); xoaToken();"]]],
  ['BV-BO-BUOC-TAO-MAT-KHAU', [[DN, "datCoMk(buocSauMa(co, false) === 'datmoi'); datMkMoi(''); datBuoc('tao');", 'xong(r.token, r.khach);']]],
  ['VS-PIN-SAU-NAP-DONG-DUOC', [[PS, 'if (!dang && !batBuoc) dong();', 'if (!dang) dong();']]],
  ['BV-DOI-PIN-BO-PIN-CU-O-BANG', [[PS, 'guiDat(so, cu);', 'guiDat(so);'], [PS, 'if (moi) guiDat(moi, so); else', 'if (moi) guiDat(moi); else']]],
  ['BV-KHONG-THAY-TOKEN-SAU-DOI-MK', [[MP, 'luuToken(r.token); datCu(\'\');', "datCu('');"]]],
  ['VS-CAU-SAI-MK-LO-LOI-POS', [[DN, "throw e.code === 'MAT_KHAU_SAI' ? new Error(nd('loi.MAT_KHAU_SAI')) : e;", 'throw e;']]],
  ['VS-AUTOCOMPLETE-SAI-LOAI', [[DN, '<OMatKhau id="mat-khau" ac="current-password"', '<OMatKhau id="mat-khau" ac="new-password"']]],
  ['VS-QUEN-PIN-VAN-BAT-DAT-MK', [[MP, 'buocSauMa(khach.co_mat_khau === true, true)', 'buocSauMa(khach.co_mat_khau === true, false)']]],
  ['BV-TOKEN-TAM-GHI-VAO-MAY', [[DN, 'datTokenTam(r.token); khachTam.current', 'luuToken(r.token); khachTam.current']]],
  ['BV-ROI-MAN-GIU-PHIEN-TAM', [[DN, 'if (khachTam.current && !daXong.current) xoaToken();', '']]],
  ['BV-PIN-BAT-BUOC-BACK-DONG', [['src/components/PinBatBuoc.jsx', 'goi.current(); } else day(); };', 'goi.current(); } };']]],
  // soát vòng 1
  ['BV-BACK-TAO-MK-ROI-MAN', [[DN, "const boDem = dungGiuBack(buoc === 'tao',", 'const boDem = dungGiuBack(false,']]],
  ['VS-QUEN-PIN-TAO-MK-TRUOC', [[MP, "const sauMa = () => { datQuen('pin'); datBang('dat'); };", "const sauMa = () => { if (buocSauMa(khach.co_mat_khau === true, true) === 'xong') { datQuen('pin'); datBang('dat'); } else datQuen('mk'); };"]]],
  ['VS-KHOA-PIN-DONG-IM-MOI-CHO', [[PS, "if (e.code === 'PIN_DANG_KHOA' && doi)", "if (e.code === 'PIN_DANG_KHOA')"]]],
  // soát vòng 2
  ['BV-KHONG-GO-MUC-DEM', [['src/components/PinBatBuoc.jsx', "bo.current = () => { if (conDem", "bo.current = () => { if (false && conDem"]]],
  ['BV-DANG-NHAP-KHONG-GO-DEM', [[DN, 'const xong = (token, khach) => { boDem(); luuToken', 'const xong = (token, khach) => { luuToken']]],
  ['VS-BO-BANG-VAN-SANG-MAT-KHAU', [[MP, 'datQuen(daDat.current && buocSauMa', 'datQuen(buocSauMa']]],
  ['VS-CAN-PIN-CU-SAU-NAP-HOI-PIN-CU', [[PS, "if (e.code === 'CAN_PIN_CU' && khiCoPin)", "if (e.code === 'CAN_PIN_CU' && false)"]]],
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
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHMK1.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  for (const [g, v] of goc) fs.writeFileSync(g, v);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dong})`);
  return bat;
}
let sot = 0;
const chi = process.argv.slice(2).filter((x) => !x.startsWith('--')); // tên đột biến cần chạy (bỏ trống = tất cả)
const chon = ([ten]) => !chi.length || chi.includes(ten);
for (const [ten, sua] of DS.filter(chon)) if (!chay(ten, sua, false)) sot++;
if (process.argv.includes('--trinh-duyet')) for (const [ten, sua] of TRINH_DUYET.filter(chon)) if (!chay(ten, sua, true)) sot++;
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
