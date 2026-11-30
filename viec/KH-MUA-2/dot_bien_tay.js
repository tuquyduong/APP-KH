#!/usr/bin/env node
// Đột biến chạy tay cho KH-MUA-2 (việc chỉ đổi src/, không có server/ client/src/ → không dot_bien.py — như KH-VC-2): mỗi cái PHẢI làm cong_cu/thu_KHMUA2.js ĐỎ.
// Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (hàm thuần / đọc nguồn); nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet (cần Playwright).
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. Bản sao trong thư mục nháp; kho không bị sửa.
// Chạy: node viec/KH-MUA-2/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-mua-2-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const GH = 'src/giaoHang.js', D = 'src/datDon.js', A = 'src/api.js', VG = 'src/voucherGio.js', LM = 'src/luuMay.js', T = 'src/pages/ThanhToan.jsx', K = 'src/components/KhoiGiao.jsx';
const DS = [
  ['VS-GUI-SO-PHI-LEN-POS', [[D, 'ma_bao_phi: giao.ma_bao_phi, ten: giao.ten,', 'ma_bao_phi: giao.ma_bao_phi, phi: 18000, ten: giao.ten,']]],
  ['BV-TRA-KHI-CHUA-BAM-DUNG', [[GH, '(!bp.canXacNhan || (!!bp.diaChiAhamove && xacNhan === bp.ma))', 'true']]],
  ['VS-XAC-NHAN-KHONG-GAN-MA', [[GH, '(!!bp.diaChiAhamove && xacNhan === bp.ma)', '(!!bp.diaChiAhamove && !!xacNhan)']]],
  ['VS-GOI-GIAO-DIA-CHI', [[A, "export const baoPhiGiao = (than) => goi('POST', '/giao/bao-phi', than);", "export const baoPhiGiao = (than) => goi('POST', '/giao/bao-phi', than);\nexport const goiYDiaChi = (q) => goi('GET', `/giao/dia-chi?q=${q}`);"]]],
  ['VS-GHI-CHU-QUA-300', [[GH, 'return con > 0 ? `${dau}; ${gc.slice(0, con)}`', 'return con > 0 ? `${dau}; ${gc}`']]],
  ['VS-SHIP-VAN-MO-KHI-GIAO', [[VG, '(giao || !laShip(v))', '!laShip(v)']]],
  ['BV-LUU-MA-BAO-PHI-TREN-MAY', [[D, 'JSON.stringify(boGiao(con))', 'JSON.stringify(con)']]],
  ['BV-DANG-XUAT-GIU-DIA-CHI', [[LM, 'KHOA_DUNG_VI, KHOA_KE_HOACH, KHOA_DIA_CHI_GIAO];', 'KHOA_DUNG_VI, KHOA_KE_HOACH];']]],
  ['VS-NHO-DIA-CHI-KHONG-BO-TRUNG', [[GH, '...ds.filter((x) => x !== cu)', '...ds']]],
  ['VS-DE-CHI-TIET-BANG-RONG', [[GH, "chi_tiet: chu(chiTiet) || (cu && chu(cu.chi_tiet)) || ''", 'chi_tiet: chu(chiTiet)']]],
  ['VS-BUOC-GIAO-LA-VO', [[GH, ": { ma: chu(tt), k: '', hien: -1, xong: false };", ": { ma: chu(tt), k: `gh.td.${tt}`, hien: 0, xong: false };"]]],
];
const TRINH_DUYET = [
  ['BV-BO-CHU-KHONG-HOAN', [[T, '{giao && caiDat.chuKhongHoan && <div className="card gh-luu-y">', '{false && <div className="card gh-luu-y">']]],
  ['VS-SUA-DIA-CHI-VAN-XAC-NHAN', [[K, "const DOI_BO_PHI = ['diaChi', 'ten', 'sdt'];", "const DOI_BO_PHI = ['ten', 'sdt'];"]]],
  ['VS-HOI-LAI-BAO-GIA-KHI-GUI', [[T, 'dungBaoGia(gio, tuy, coThe && (!giao || !!kg.than))', 'dungBaoGia(gio, { ...tuy, dang }, coThe && (!giao || !!kg.than))']]],
  ['VS-NUT-GOI-KHI-KHONG-SDT', [[K, '{tx.sdt && <a className="gh-goi"', '{<a className="gh-goi"']]],
  ['VS-MO-FALSE-VAN-HIEN-GIAO', [[T, '{caiDat && caiDat.mo && (', '{caiDat && (']]],
  ['BV-DANG-NHAN-FALSE-VAN-BAM', [[T, "{...(caiDat.dangNhan ? bam(() => { datChonGiao(true); datThongBao(''); }) : {})}", "{...bam(() => { datChonGiao(true); datThongBao(''); })}"], [T, 'const giao = chonGiao && !!caiDat && caiDat.mo && caiDat.dangNhan;', 'const giao = chonGiao && !!caiDat && caiDat.mo;']]],
  ['BV-KHONG-KHOA-KHI-CHUA-BAO-PHI', [[T, ' || (giao && !kg.than) || !!maXong;', ' || !!maXong;'], [T, 'coThe && (!giao || !!kg.than)', 'coThe']]],
  ['BV-LOI-BAO-PHI-KHONG-MOI-QUAY', [[K, "{loi.viec === 'quay' && <Chu k=\"gh.veQuay\"", "{false && <Chu k=\"gh.veQuay\""]]],
  // soát vòng 1
  ['BV-NGOAI-GIO-KHONG-VE-CHON-CACH', [[K, "    if (viec === 'caiDat') { boBaoPhi(); veCaiDat(e); return true; }", ""]]],
  ['BV-QUA-LUOT-BAO-GIA-KHOA-TINH-PHI', [[T, "const loiGiao = (e) => giao && e.code !== 'QUA_NHIEU_LAN' && kg.nhanLoi(e);", "const loiGiao = (e) => giao && kg.nhanLoi(e);"]]],
  ['BV-TAO-MA-MOI-GIAO-VE-QUAY', [['src/App.jsx', "if (giao && m.trang === 'thanhtoan') henMoGiao(); ", ""]]],
  ['BV-HAI-DONG-PHI-GIAO', [['src/pages/Don.jsx', "coPhi={docHoaDon(don).length === 0}", "coPhi"]]],
  ['BV-PHI-KHI-AHAMOVE-KHONG-NHAN', [[K, "{bp && !(bp.canXacNhan && !bp.diaChiAhamove) ? (", "{bp ? ("]]],
  // soát vòng 2
  ['VS-CHI-TIET-KHONG-GHI-KHI-DA-GIAO', [['src/pages/TheoDoiDon.jsx', 'chiTiet: (banGhiCuaDon(ma) || {}).chi_tiet, ma })', "chiTiet: '', ma })"]]],
  ['BV-CO-MO-GIAO-KHONG-XOA', [[K, 'export const layHenMoGiao = () => { const x = moGiaoSau; moGiaoSau = false; return x; };', 'export const layHenMoGiao = () => moGiaoSau;']]],
  // soát vòng 3
  ['VS-CHON-GIAO-XOA-MOI-LOI-BAO', [[T, "bam(() => { datChonGiao(true); datLoiGio(''); })", "bam(() => { datChonGiao(true); datLoiGio(''); datThongBao(''); })"]]],
  ['BV-LOI-NGOAI-GIO-KHONG-MAT', [[T, "bam(() => { datChonGiao(true); datLoiGio(''); })", "bam(() => { datChonGiao(true); })"]]],
  ['BV-THEO-DOI-KHONG-DONG-PHI', [['src/pages/TheoDoiDon.jsx', '{giao && giao.phi !== null && <div className="card the-tong">', '{false && <div className="card the-tong">']]],
  ['BV-DA-GIAO-KHONG-NHO-DIA-CHI', [['src/pages/TheoDoiDon.jsx', "if (gtt === 'da_giao') ghiDiaChiDaGiao(", "if (gtt === 'khong_co') ghiDiaChiDaGiao("]]],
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
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHMUA2.js'], { cwd: NHAP, encoding: 'utf8', timeout: 900000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  for (const [g, v] of goc) fs.writeFileSync(g, v);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dong})`);
  return bat;
}

const trinhDuyet = process.argv.includes('--trinh-duyet');
let sot = 0;
for (const [ten, sua] of DS) if (!chay(ten, sua, false)) sot++;
if (trinhDuyet) { for (const [ten, sua] of TRINH_DUYET) if (!chay(ten, sua, true)) sot++; } else console.log(`(bỏ qua ${TRINH_DUYET.length} đột biến cần trình duyệt — chạy kèm --trinh-duyet)`);
fs.rmSync(NHAP, { recursive: true, force: true });
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
