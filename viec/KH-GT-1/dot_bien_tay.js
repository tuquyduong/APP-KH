#!/usr/bin/env node
// Đột biến chạy tay cho KH-GT-1 (việc chỉ đổi src/ — không server/ client/src/ → không dot_bien.py, như KH-MK-1): mỗi cái PHẢI làm
// cong_cu/thu_KHGT1.js ĐỎ. Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (hàm thuần / đọc nguồn); nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet.
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. Bản sao trong thư mục nháp; kho không bị sửa.
// Chạy: node viec/KH-GT-1/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-gt-1-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const L = 'src/luongDangNhap.js', DN = 'src/pages/DangNhap.jsx', A = 'src/App.jsx', MB = 'src/components/MoiBanBe.jsx';
const DS = [
  ['VS-GUI-MA-RONG', [[L, 'if (gt) t.ma_gioi_thieu = gt;', 't.ma_gioi_thieu = gt;']]],
  ['VS-KHONG-CAT-16', [[L, '.toUpperCase().slice(0, MA_GT_TOI_DA)', '.toUpperCase()']]],
  ['VS-LUU-MA-VAO-LOCALSTORAGE', [[L, 'export const datMaGioiThieu = (ma) => { maGtPhien = chuanHoaMaGioiThieu(ma); };', "export const datMaGioiThieu = (ma) => { maGtPhien = chuanHoaMaGioiThieu(ma); localStorage.setItem('kh_gt', maGtPhien); };"]]],
  ['VS-HIEN-MUC-KHI-BAT-FALSE', [[L, 'if (!g || g.bat !== true || typeof g.ma', 'if (!g || typeof g.ma']]],
  ['VS-BAO-LOI-KHI-MA-SAI', [[DN, '    xoaMaGioiThieu(); // đăng ký xong', "    if (maGt && r && r.ma_gioi_thieu_hop_le === false) throw new Error(nd('loi.MA_GT_SAI'));\n    xoaMaGioiThieu(); // đăng ký xong"]]],
  ['BV-KHONG-XOA-MA-SAU-DANG-KY', [[DN, '    xoaMaGioiThieu(); // đăng ký xong (hoặc khách cũ) — mã rời bộ nhớ; lỗi ở trên thì mã còn nguyên để gửi lại\n', '']]],
  ['VS-SO-KHONG-PHAI-SO-VAN-HIEN', [[L, "typeof v === 'number' && Number.isFinite(v) ? v : null", 'v']]],
  ['VS-HUY-CHIA-SE-VAN-SAO-CHEP', [[MB, "if (e && e.name === 'AbortError') return 'huy'; ", '']]],
  ['VS-VOUCHER-CU-NHAT', [[L, 'so(v) > so(tot)', 'so(v) < so(tot)']]],
  ['VS-CHON-VOUCHER-KHONG-XET-NGUON', [[L, 'const co = tuMoi.length ? tuMoi : moi;', 'const co = moi;']]],
  ['VS-HOI-VI-LAY-CA-VOUCHER-DA-DUNG', [[DN, 'layVoucher(false).then', 'layVoucher(true).then']]],
  ['VS-LINK-MOI-KHONG-CHUAN-HOA-HOA', [[L, 'chuanHoaMaGioiThieu(new URLSearchParams(String(tim || \'\')).get(\'ma\') || \'\')', 'new URLSearchParams(String(tim || \'\')).get(\'ma\') || \'\'']]],
];
const TRINH_DUYET = [
  ['VS-GIU-MA-TREN-DIA-CHI', [[A, "'/moi' + boMaKhoiDiaChi(window.location.search) + window.location.hash", "'/moi' + window.location.search + window.location.hash"]]],
  ['BV-KHONG-GIU-MA-TRONG-BO-NHO', [[A, 'datMaGioiThieu(docMaLinkMoi(window.location.pathname, window.location.search));', '']]],
  ['VS-LINK-MOI-LA-MA-HOA-DON', [[A, 'if (laDuongMoi(window.location.pathname)) {', 'if (false) {']]],
  ['VS-HIEN-MUC-KHI-BAT-FALSE-O-APP', [[A, 'daBiet && toiKho.dl ? docGioiThieu(toiKho.dl.khach) : null', "daBiet && toiKho.dl ? { ma: 'X', daMoi: null, daThuong: null, tran: null } : null"]]],
  ['VS-BAO-DA-SAO-CHEP-KHI-HONG', [[MB, "else if (kq === 'loi') datThongBao(nd('gt.khongSaoChep'));", "else if (kq === 'loi') datThongBao(nd('gt.daSaoChep'));"]]],
  ['VS-GUI-MA-O-BUOC-MA', [[DN, "r = await xacMinh(sdt.trim(), ma.trim(), buoc === 'thongtin' ? ten.trim() : undefined, them);", "r = await xacMinh(sdt.trim(), ma.trim(), buoc === 'thongtin' ? ten.trim() : undefined, buoc === 'thongtin' ? them : truongThem('', '', maGt));"]]],
  ['BV-KHONG-XOA-MA-KHI-DA-DANG-NHAP', [[A, "{ xoaMaGioiThieu(); thay(layDichSau() || dichSauDangNhap(r.tham.tiep, maCho)); }", "{ thay(dichSauDangNhap(r.tham.tiep, maCho)); }"]]],
  ['VS-GUI-NGAM-KHI-O-BI-AN', [[DN, "ndHien('hien.dn.gt') ? maGt : ''", 'maGt']]],
  ['BV-CHAO-MUNG-BO-CONG-TAC', [[DN, "daGuiMa.current && ndHien('hien.dn.cm')", 'daGuiMa.current']]],
  ['VS-LUU-TOKEN-SOM', [[DN, 'datTokenTam(token); tokenMoi.current = token;', 'luuToken(token); datTokenTam(token); tokenMoi.current = token;']]],
  ['BV-ROI-MAN-CHAO-MUNG-MAT-PHIEN', [[DN, 'if (tokenMoi.current) { luuToken(tokenMoi.current); khiXongMoi.current(khachTam.current); }', 'if (false) { luuToken(tokenMoi.current); khiXongMoi.current(khachTam.current); }']]],
  ['VS-ROI-MAN-CHAO-MUNG-LUU-MA-KHONG-DANG-NHAP', [[DN, 'luuToken(tokenMoi.current); khiXongMoi.current(khachTam.current); }', 'luuToken(tokenMoi.current); }']]],
  ['VS-DE-SAU-VAO-VI', [[DN, "bam(() => xong(tokenMoi.current, khachTam.current))", "bam(() => { datDichSau('/uudai'); xong(tokenMoi.current, khachTam.current); })"]]],
  ['VS-CHAO-MUNG-KHI-KHONG-CO-MA', [[DN, "daGuiMa.current && ndHien('hien.dn.cm')", "ndHien('hien.dn.cm')"]]],
  ['VS-VOUCHER-LOI-HIEN-LOI', [[DN, '.then((r) => datChao({ voucher: voucherMoiNhat(r && r.data) })).catch(() => {});', '.then((r) => datChao({ voucher: voucherMoiNhat(r && r.data) }));']]],
  ['VS-XEM-VI-VE-TRANG-CHU', [[DN, "datDichSau('/uudai')", "datDichSau('/trangchu')"]]],
  ['VS-DEM-SO-BIA-0', [[MB, 'gt.daThuong === null ? null :', "gt.daThuong === null ? '0' :"]]],
  ['VS-CAU-CHIA-SE-LUON-CO-TEN', [[MB, "ten ? nd('gt.chiaSe', { ...bien, ten })", "true ? nd('gt.chiaSe', { ...bien, ten })"]]],
  ['VS-KHACH-DA-DANG-NHAP-VAN-O-LAI-DANG-NHAP', [[A, "{ xoaMaGioiThieu(); thay(layDichSau() || dichSauDangNhap(r.tham.tiep, maCho)); }", "thay(taoDuongDan('dangnhap'));"]]],
  ['VS-MO-THANG-KHI-TAT-VAN-VAO-MAN', [[A, "if (dangNhap && daBiet && trang === 'moibanbe' && !gioiThieu) thay(taoDuongDan('taikhoan'));", '']]],
];

function chay(ten, sua, trinhDuyet) {
  const goc = new Map();
  for (const [tep, tu, den] of sua) {
    const f = path.join(NHAP, tep), cu = goc.get(f) ?? fs.readFileSync(f, 'utf8');
    if (!goc.has(f)) goc.set(f, cu);
    const nay = fs.readFileSync(f, 'utf8');
    if (!nay.includes(tu)) { console.log(`? ${ten}: KHÔNG tìm thấy chỗ vá trong ${tep}`); for (const [g, v] of goc) fs.writeFileSync(g, v); return false; }
    fs.writeFileSync(f, nay.replace(tu, () => den));
  }
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHGT1.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  for (const [g, v] of goc) fs.writeFileSync(g, v);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dong})`);
  return bat;
}
let sot = 0;
const chi = process.argv.slice(2).filter((x) => !x.startsWith('--')); // tên đột biến cần chạy (bỏ trống = tất cả)
const chon = ([ten]) => !chi.length || chi.includes(ten);
// Đối chứng: bản chưa vá PHẢI xanh (nếu không, mọi "bắt được" bên dưới vô nghĩa)
const dc = spawnSync(process.execPath, ['cong_cu/thu_KHGT1.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: process.argv.includes('--trinh-duyet') ? '' : '1' } });
console.log(`${dc.status === 0 ? '✓' : '✗'} ĐỐI CHỨNG bản gốc xanh  (${(dc.stdout || '').trim().split('\n').pop()})`);
if (dc.status !== 0) sot++;
for (const [ten, sua] of DS.filter(chon)) if (!chay(ten, sua, false)) sot++;
if (process.argv.includes('--trinh-duyet')) for (const [ten, sua] of TRINH_DUYET.filter(chon)) if (!chay(ten, sua, true)) sot++;
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
