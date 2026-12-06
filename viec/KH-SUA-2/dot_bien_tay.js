#!/usr/bin/env node
// Đột biến tay KH-SUA-2: mỗi đột biến làm hỏng MỘT chỗ vá trên BẢN SAO (thư mục tạm), chạy cong_cu/thu_KHSUA2.js ở đó; bài thử phải ĐỎ (thoát khác 0).
// Chạy với KHONG_TRINH_DUYET=1 (nhanh, đúng như cổng GitHub): MỌI đột biến được bắt bằng ca thuần / nguồn (regex), KHÔNG bằng Chromium — hành vi trình duyệt (B5, B9, B13, B17, B22, B23) chỉ có ca Chromium ở máy làm việc, chưa có đột biến Chromium. Đột biến có thể đánh dấu `tr` để chạy có Chromium (hiện chưa dùng).
// Có đối chứng nền (bản chưa đột biến phải xanh ở cả hai chế độ) và buộc ca ✗ thuộc đúng mục `B<số>` của đột biến.
// Không đụng kho thật. Chạy: node viec/KH-SUA-2/dot_bien_tay.js → dòng cuối "n bị bắt · m lọt".
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const ma = (s) => String.fromCharCode(...s);
// Mỗi đột biến: ['<tên>', [[tệp, hàm đổi], …], { tr?: true }]
const DOT_BIEN = [
  ['VS-B1-LE-QUA-KHONG-THEO-MA', [['src/kehoach.js', (s) => s.replace('tenTheoMa.get(x.ten) ?? x.ten', 'x.ten')]]],
  ['BV-B1-KHOP-LAI-THEO-TEN', [['src/kehoach.js', (s) => s.replace('b.ma[k] = MA_LE[khoa][k] ?? ten;', 'b.ma[k] = ten;')]]],
  ['VS-B1-THEM-COT-MA-VAO-DANH-MUC', [['src/noiDung/nd/keHoach.js', (s) => s.replace("{ ngay: 'chu', ten: 'chu' }),\n  ds('kh.leAmLich'", "{ ngay: 'chu', ten: 'chu', ma: 'chu' }),\n  ds('kh.leAmLich'")]]],
  ['BV-B2-BO-DATA-ND-NUT-XOA', [['src/pages/GioHang.jsx', (s) => s.replace(" {...ndDau('gio.xoaAria')}", '')]]],
  ['BV-B3-LAI-NHAC-KIEMKHOP-O-SW', [['public/sw.js', (s) => s.replace("p === '/sw.js') return null", "p === '/kiemkhop' || p === '/sw.js') return null")]]],
  ['BV-B4-LAI-KY-TU-AN-O-QUANG-CAO', [['src/quangCao.js', (s) => s.replace('\\uFE0F', ma([0xFE0F]))]]],
  ['BV-B5-BO-DIEU-KIEN-HAN-THAY-THE', [['src/pages/TheoDoiDon.jsx', (s) => s.replace('thay={hetHan !== undefined && han && ', 'thay={han && ')]]],
  ['BV-B6-TEN-MUC-CHIP-CU', [['src/noiDung/nd/taiKhoan.js', (s) => s.replace('(cả chưa có hạng lẫn có hạng)', '(chưa có hạng)')]]],
  ['BV-B7-CHU-THICH-KIEMKHOP-CU', [['src/pages/KiemKhop.jsx', (s) => s.replace('// Trang nội bộ trong khu quản trị: /admin/kiemkhop', '// TRANG TẠM, CÔNG KHAI: /kiemkhop')]]],
  ['BV-B8-BO-LOP-1-GIO-HANG-DUNG-BG-CU-KHI-KHONG-HOI', [['src/pages/GioHang.jsx', (s) => s.replace('(hoi && !loi ? bgCu : null)', '(!loi ? bgCu : null)')]]],
  ['BV-B8-BO-LOP-2-DUNG-BAO-GIA-TRA-BG-CU-KHI-KHONG-HOI', [['src/dungDatDon.js', (s) => s.replace('bgCu: bat ? cu.current : null', 'bgCu: cu.current')]]],
  ['BV-B9-BO-XOA-BAO-GIA-CU-KHI-LOI', [['src/dungDatDon.js', (s) => s.replace('{ cu.current = null; datTt({ bg: null', '{ datTt({ bg: null')]]],
  ['BV-B10-GUI-LAI-MA-TRUNG-TRONG-VOUCHERS', [['src/datDon.js', (s) => s.replace('.filter((v) => !trungMa(v))', '.filter(() => true)')]]],
  ['VS-B10-SO-MA-PHAN-BIET-HOA-THUONG', [['src/datDon.js', (s) => s.replace('String(v).toUpperCase() === t.ma_giam.toUpperCase()', 'String(v) === t.ma_giam')]]],
  ['BV-B13-BO-HUY-LUOT-DUOI-KHI-KHONG-HOI', [['src/dungDatDon.js', (s) => s.replace('if (!bat) { gop.current.huy(); return undefined; }', 'if (!bat) return undefined;')]]],
  ['BV-B15-BO-DONG-MA-GIAM-O-HAM', [['src/voucherGio.js', (s) => s.replace("  if (hoa(maGiam) && hoa(maGiam) === hoa(ma) && (bg.giam || []).some((g) => g.loai === 'ma_giam')) return 'dung';\n", '')]]],
  ['VS-B15-GIO-KHONG-TRUYEN-MA-GIAM', [['src/pages/GioHang.jsx', (s) => s.replace('trangThaiVoucher(v.code, bg, maGiam)', 'trangThaiVoucher(v.code, bg)')]]],
  ['BV-B15-BO-KHOA-O-TRUNG-MA', [['src/pages/GioHang.jsx', (s) => s.replace('disabled={ship || theoMa}', 'disabled={ship}')]]],
  ['BV-B16-HAN-CHI-NGAY-NHU-CU', [['src/voucherGio.js', (s) => s.replace('`${s}T23:59:59`', 's')]]],
  ['VS-B16-HAN-CHI-NGAY-DAU-NGAY', [['src/voucherGio.js', (s) => s.replace('T23:59:59', 'T00:00:00')]]],
  ['BV-B17-BO-LUAT-CACH-NUT-XEM-VI', [['src/giaoDien/the_hang.css', (s) => s.replace('.huy-vi{ margin-bottom:12px; }', '.huy-vi{ }')]]],
  ['VS-B17-CACH-8PX', [['src/giaoDien/the_hang.css', (s) => s.replace('.huy-vi{ margin-bottom:12px; }', '.huy-vi{ margin-bottom:8px; }')]]],
  ['BV-B18-DAU-CHECK-LAI-18', [['src/components/DonHuy.jsx', (s) => s.replace('<Ico ten="check" s={16} />', '<Ico ten="check" s={18} />')]]],
  ['VS-B18-DOC-DON-LAP-BIEU-THUC', [['src/datDon.js', (s) => s.replace('hoanVaoTaiKhoan: huy ? soHoan(d) : null, lyDoHuy: huy ? lyDoHuy(d) : null', "hoanVaoTaiKhoan: d.tien_trinh === 'da_huy' ? soHoan(d) : null, lyDoHuy: d.tien_trinh === 'da_huy' ? lyDoHuy(d) : null")]]],
  ['BV-B19-HOSO-LAI-LOI-DAT-PIN', [['src/pages/HoSo.jsx', (s) => s.replace("import Chu from '../components/Chu.jsx';", "import Chu from '../components/Chu.jsx';\nimport PinSheet from '../components/PinSheet.jsx';")]]],
  ['VS-B19-BO-LUON-PINSHEET-O-MAT-KHAU', [['src/pages/MatKhauPin.jsx', (s) => s.replace('{bang && <PinSheet ', '{bang && <PinSheetX ')]]],
  ['BV-B19-DONG-PHU-THONG-TIN-LAI-CHU-PIN', [['src/noiDung/nd/taiKhoan.js', (s) => s.replace("'Xưng hô, địa chỉ'", "'Xưng hô, mã PIN, địa chỉ'")]]],
  ['BV-B19-DONG-PHU-HO-SO-LAI-CHU-PIN', [['src/noiDung/nd/taiKhoan.js', (s) => s.replace("'Xưng hô, tên và địa chỉ'", "'Xưng hô, tên, địa chỉ và mã PIN'")]]],
  ['BV-B19-TEN-MUC-HS-PIN-BO-GHI-CHU-KHONG-CON-DUNG', [['src/noiDung/nd/taiKhoan.js', (s) => s.replace('Hồ sơ: dòng Mã PIN (KHÔNG CÒN DÙNG)', 'Hồ sơ: dòng Mã PIN')]]],
  ['BV-B4-VOUCHERGIO-LAI-KY-TU-AN-FFFF', [['src/voucherGio.js', (s) => s.replace('\\uFFFF', ma([0xFFFF]))]]],
  ['BV-B1-NHAC-LE-LAI-THEO-TEN-O-MAN-NGAY-LE', [['src/pages/TienIch.jsx', (s) => s.replace('bang.leNhac[h.ma]', 'bang.leNhac[h.n]').replace('doiNhac(h.ma)', 'doiNhac(h.n)')]]],
  ['VS-B1-NHAC-LE-MA-LA-TEN-HIEN-TAI', [['src/kehoach.js', (s) => s.replace('a.push({ n, ma: ba.ma[k], j,', 'a.push({ n, ma: n, j,').replace('return { n, ma: bd.ma[k], j: tiepDuong', 'return { n, ma: n, j: tiepDuong')]]],
  ['BV-B1-BO-DI-CHUYEN-KHOA-NHAC-LE-THEO-TEN-CU', [['src/kehoach.js', (s) => s.replace("bang.forEach((b) => Object.keys(b.ten).forEach((k) => { if (!ra.has(b.ten[k])) ra.set(b.ten[k], b.ma[k]); }));", '')]]],
  ['BV-B22-DA-NAP-LAI-THEO-KHOI-HIEN', [['src/pages/TheoDoiDon.jsx', (s) => s.replace('{napXong && <DaNap', '{daNap && <DaNap')]]],
  ['BV-B23-BO-KHOA-NUT-KHI-CHUA-CO-CAI-DAT-GIAO', [['src/pages/ThanhToan.jsx', (s) => s.replace('(chonGiao && !cheDoThe && !cheDoNap && caiDat === null) || ', '')]]],
  ['VS-B23-KHOA-CA-CHE-DO-THE-VA-NAP', [['src/pages/ThanhToan.jsx', (s) => s.replace('(chonGiao && !cheDoThe && !cheDoNap && caiDat === null)', '(chonGiao && caiDat === null)')]]],
];

// Dựng bản sao (có node_modules để bài thử nạp được react / esbuild), áp các đổi, chạy bài. Trả { r, loi }.
function chayBan(doi, trinhDuyet) {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'dotbien-'));
  try {
    fs.cpSync(path.join(GOC, 'src'), path.join(tam, 'src'), { recursive: true });
    fs.cpSync(path.join(GOC, 'public'), path.join(tam, 'public'), { recursive: true });
    fs.copyFileSync(path.join(GOC, 'index.html'), path.join(tam, 'index.html'));
    fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(tam, 'node_modules'));
    fs.mkdirSync(path.join(tam, 'cong_cu'));
    for (const f of ['thu_KHSUA2.js', 'thu_KHMUA1b.js']) fs.copyFileSync(path.join(GOC, 'cong_cu', f), path.join(tam, 'cong_cu', f));
    for (const [tep, ham] of doi) {
      const goc = fs.readFileSync(path.join(tam, tep), 'utf8');
      const moi = ham(goc);
      if (moi === goc) return { loi: `đột biến không đổi gì ở ${tep} (sai mẫu thay)` };
      fs.writeFileSync(path.join(tam, tep), moi);
    }
    const env = { ...process.env };
    if (trinhDuyet) delete env.KHONG_TRINH_DUYET; else env.KHONG_TRINH_DUYET = '1';
    return { r: spawnSync('node', [path.join(tam, 'cong_cu/thu_KHSUA2.js')], { env, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }) };
  } finally { fs.rmSync(tam, { recursive: true, force: true }); }
}
const dongTong = (r) => (r.stdout.trim().split('\n').pop() || '');
const caDo = (r) => r.stdout.split('\n').filter((l) => /^\s*✗/.test(l)).map((l) => l.trim().slice(0, 90));

// ĐỐI CHỨNG NỀN: bản chưa đột biến phải XANH (cả hai chế độ) — không thì "bị bắt" chỉ là bài thử sập vì môi trường.
for (const tr of [false, true]) {
  const { r, loi } = chayBan([], tr);
  if (loi || r.status !== 0 || caDo(r).length) { console.log(`✗ NỀN ĐỎ${tr ? ' [Chromium]' : ''}: ${loi || dongTong(r)} — dừng, đột biến vô nghĩa`); process.exit(2); }
  console.log(`  ✓ nền xanh${tr ? ' [Chromium]' : ''} — ${dongTong(r)}`);
}

let lot = 0;
for (const [ten, doi, tuyChon = {}] of DOT_BIEN) {
  const { r, loi } = chayBan(doi, !!tuyChon.tr);
  if (loi) { console.log(`  ? ${ten}: ${loi}`); lot++; continue; }
  // "Bị bắt" = bài thử ĐỎ ở một ca cụ thể (✗) CỦA ĐÚNG MỤC của đột biến (tên ca bắt đầu `B<số>` như tên đột biến `…-B<số>-…`) — không phải chỉ thoát khác 0 (sập môi trường), cũng không phải ca của mục khác.
  const muc = (ten.match(/-(B\d+)-/) || [])[1], ca = caDo(r).filter((l) => l.startsWith(`✗ ${muc} `)), bat = r.status !== 0 && ca.length > 0;
  if (!bat) lot++;
  console.log(`  ${bat ? '✓ bị bắt' : '✗ LỌT'} ${ten} (${doi.map((d) => d[0]).join(' + ')})${tuyChon.tr ? ' [Chromium]' : ''} — ${dongTong(r)}${ca[0] ? ` · ca đỏ: ${ca[0]}` : ''}`);
}
console.log(`\n${DOT_BIEN.length - lot} bị bắt · ${lot} lọt`);
process.exit(lot ? 1 : 0);
