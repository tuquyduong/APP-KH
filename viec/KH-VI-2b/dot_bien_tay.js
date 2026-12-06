#!/usr/bin/env node
// Đột biến chạy tay cho KH-VI-2b (việc chỉ đổi src/, không server/ client/src/ → không dot_bien.py — như KH-VI-2): mỗi cái PHẢI làm cong_cu/thu_KHVI2b.js ĐỎ.
// Mỗi đột biến chạy HAI chế độ, in đúng chế độ bắt được:
//   "BẮT Ở CỔNG"        = đỏ khi KHONG_TRINH_DUYET=1 (đúng cách GitHub chạy — không có Chromium)
//   "CHỈ BẮT Ở CHROMIUM" = xanh ở cổng nhưng đỏ khi có Chromium (máy làm việc) — phần vẽ màn chỉ thử được bằng trình duyệt thật (CLAUDE.md §9)
//   "SÓT"                = xanh cả hai → bài thử phải sửa
// Đối chứng (không đột biến) phải XANH ở cả hai chế độ. Bản sao trong thư mục nháp; kho không bị sửa.
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. `--chi-cong` chỉ chạy chế độ cổng (nhanh, không đo Chromium).
// `--ca-hai`: đột biến đã bắt ở cổng còn được đo thêm bằng Chromium (cho biết ca HÀNH VI có bắt không, hay chỉ ca đọc nguồn).
// Chạy: node viec/KH-VI-2b/dot_bien_tay.js [--chi-cong] [--ca-hai] → dòng cuối "BẮT Ở CỔNG n · CHỈ BẮT Ở CHROMIUM m · SÓT k"; kết quả lưu ở ket_qua_dot_bien.txt.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-vi-2b-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const DD = 'src/datDon.js', T = 'src/pages/ThanhToan.jsx', GH = 'src/pages/GioHang.jsx', TD = 'src/pages/TheoDoiDon.jsx', DJ = 'src/pages/Don.jsx', V = 'src/noiDung/nd/viTien.js', M = 'src/noiDung/manNhom.js';
const DS = [
  // 4 đột biến phiếu K2
  ['VS-HIEN-KHI-TRA-QR', [[T, 'hienQua={traBangTaiKhoan(dungVi, soDu)}', 'hienQua={true}']]],
  ['VS-TRA-BANG-TAI-KHOAN-BO-SO-DU', [[DD, '!!dungVi && Number.isFinite(soDu) && soDu > 0', '!!dungVi']]],
  ['VS-HIEN-QUA-THEO-BAO-GIA', [[T, 'hienQua={traBangTaiKhoan(dungVi, soDu)}', "hienQua={cachTra !== 'qr'}"]]], // chỉ bắt bằng đọc nguồn (hành vi y hệt khi có báo giá — không dựng được trạng thái "tính lại" ở bản dựng thử)
  ['VS-TRU-THEM-VAO-TONG', [[DD, 'tong: r.tong,\n    quaDung', 'tong: r.tong - docSoQua(r.qua_chao_mung_dung_duoc),\n    quaDung']]],
  ['VS-HIEN-KHI-0', [[DD, 'export const docSoQua = (n) => (Number.isInteger(n) && n > 0 ? n : 0);', 'export const docSoQua = (n) => (Number.isInteger(n) ? n : 0);'], [TD, 'don.traQua > 0 &&', 'don.traQua >= 0 &&'], [GH, 'hienQua && bg.quaDung > 0 &&', 'hienQua && bg.quaDung >= 0 &&']]],
  ['BV-BO-DONG-O-CHI-TIET-DON', [[DJ, "so > 0 && ndHien('hien.don.qua') ?", 'false ?']]],
  // thêm
  ['BV-BO-DONG-O-THEO-DOI-DON', [[TD, 'don.traQua > 0 && ndHien', 'false && ndHien']]],
  ['BV-BO-DONG-O-THANH-TOAN', [[GH, 'hienQua && bg.quaDung > 0 && ndHien', 'false && ndHien']]],
  // bản 4: dòng quà phải nằm NGAY DƯỚI Tổng cộng → đột biến dời nó LÊN TRÊN Tổng cộng (bản 3 cũ) phải đỏ
  ['VS-DONG-QUA-SAU-TONG-CONG', [[GH, 'hienQua && bg.quaDung > 0 && ndHien', 'false && ndHien'], [GH, '          <div className="summary-row total">','          {hienQua && bg.quaDung > 0 && <div className="summary-row"><Chu k="tt.qua.tra" /><span>{dinhDangGia(bg.quaDung)}</span></div>}\n          <div className="summary-row total">']]],
  ['VS-DONG-QUA-LA-DONG-GIAM', [[GH, '<div className="summary-row"><Chu k="tt.qua.tra" />', '<div className="summary-row discount"><Chu k="tt.qua.tra" />']]],
  ['VS-DONG-QUA-LA-DONG-TONG', [[GH, '<div className="summary-row"><Chu k="tt.qua.tra" />', '<div className="summary-row total"><Chu k="tt.qua.tra" />']]], // soát bản 4: dòng quà phải chữ thường (không lớp total) — đột biến chữ đậm 15px
  ['VS-DAU-TRU-O-THEO-DOI-DON', [[TD, '>{dinhDangGia(don.traQua)}', '>−{dinhDangGia(don.traQua)}']]],
  ['VS-DAU-TRU-O-CHI-TIET-DON', [[DJ, '>{dinhDangGia(so)}', '>−{dinhDangGia(so)}']]],
  ['BV-BO-CONG-TAC-O-CHI-TIET-DON', [[DJ, "so > 0 && ndHien('hien.don.qua') ?", 'so > 0 ?']]],
  ['BV-BO-CONG-TAC-O-THEO-DOI-DON', [[TD, "don.traQua > 0 && ndHien('hien.don.qua') &&", 'don.traQua > 0 &&']]],
  ['BV-BO-CONG-TAC-O-THANH-TOAN', [[GH, "bg.quaDung > 0 && ndHien('hien.don.qua') &&", 'bg.quaDung > 0 &&']]],
  ['VS-GIO-HANG-TRUYEN-HIENQUA', [[GH, '<BangTien bg={bg} loi={loi} bgCu={bgCu} dangTinh={dangTinh} />', '<BangTien bg={bg} loi={loi} bgCu={bgCu} dangTinh={dangTinh} hienQua />']]],
  ['VS-GIO-HANG-MAC-DINH-HIEN-QUA', [[GH, 'phiChu, hienQua })', 'phiChu, hienQua = true })']]],
  ['VS-DOC-CHUOI-THANH-SO', [[DD, 'Number.isInteger(n) && n > 0 ? n : 0', 'Number(n) > 0 ? Number(n) : 0']]],
  ['VS-DOC-SO-LE', [[DD, 'Number.isInteger(n) && n > 0 ? n : 0', 'Number.isFinite(n) && n > 0 ? n : 0']]],
  ['VS-DON-DOC-TRUONG-SAI-TEN', [[DD, 'traQua: docSoQua(d.tra_qua_chao_mung)', 'traQua: docSoQua(d.qua_chao_mung_dung_duoc)']]],
  ['VS-DAT-DON-DOC-TRUONG-SAI-TEN', [[DD, 'traQua: docSoQua(r.tra_qua_chao_mung)', 'traQua: docSoQua(r.qua_chao_mung_dung_duoc)']]],
  ['VS-BAO-GIA-DOC-TRUONG-SAI-TEN', [[DD, 'quaDung: docSoQua(r.qua_chao_mung_dung_duoc)', 'quaDung: docSoQua(r.tra_qua_chao_mung)']]],
  ['VS-CHI-TIET-CHEP-QUY-TAC', [[DJ, 'so={docSoQua(don.tra_qua_chao_mung)}', 'so={don.tra_qua_chao_mung}']]],
  ['BV-KHONG-GAN-MAN-NHOM-DON', [[M, "don: ['Đơn hàng', 'Quà chào mừng ở đơn'],", "don: ['Đơn hàng'],"]]],
  ['BV-KHONG-GAN-MAN-NHOM-GIOHANG', [[M, "giohang: ['Giỏ hàng', 'Thanh toán', 'Ưu đãi', 'Quà chào mừng ở đơn'],", "giohang: ['Giỏ hàng', 'Thanh toán', 'Ưu đãi'],"]]],
  ['BV-KHONG-CO-KHOA-HIEN', [[V, "  hien('hien.don.qua', 'dòng Quà chào mừng ở Thanh toán, Theo dõi đơn, Chi tiết đơn', QD),\n", '']]],
  ['VS-HIEN-THEO-BAO-GIA-DON', [[TD, "{don.traQua > 0 && ndHien('hien.don.qua') && <div className=\"card the-tong\"><div className=\"summary-row\"><Chu k=\"vt.qua.daTra\" /><span {...ndDau('td.tien')}>{dinhDangGia(don.traQua)}", "{don.tong > 0 && ndHien('hien.don.qua') && <div className=\"card the-tong\"><div className=\"summary-row\"><Chu k=\"vt.qua.daTra\" /><span {...ndDau('td.tien')}>{dinhDangGia(20000)}"]]],
  ['BV-BO-TO-HOA-DON-O-THEO-DOI-DON', [[TD, 'chaoMung || daNap ? null : docHoaDon(don).length > 0 ?', 'chaoMung || daNap ? null : false ?']]],
  ['BV-BO-TO-HOA-DON-O-CHI-TIET-DON', [[DJ, '{docHoaDon(don).length > 0 ? <HoaDonKhach', '{false ? <HoaDonKhach']]],
  ['VS-HIEN-DAU-CONG', [[GH, '>{dinhDangGia(bg.quaDung)}', '>−{dinhDangGia(bg.quaDung)}']]], // bản 4: thêm dấu − (quà không phải khoản giảm) phải đỏ
  ['VS-LAY-SO-BAO-GIA-VE-DON', [[TD, 'dinhDangGia(don.traQua)', 'dinhDangGia(don.tong)']]],
];

const chayBai = (trinhDuyet) => spawnSync(process.execPath, ['cong_cu/thu_KHVI2b.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
const dongCuoi = (r) => (r.stdout || '').trim().split('\n').pop() || '';

function vaChay(ten, sua, trinhDuyet) {
  const goc = new Map();
  for (const [tep, tu, den] of sua) {
    const f = path.join(NHAP, tep), cu = goc.get(f) ?? fs.readFileSync(f, 'utf8');
    if (!goc.has(f)) goc.set(f, cu);
    const nay = fs.readFileSync(f, 'utf8');
    if (!nay.includes(tu)) { for (const [g, v] of goc) fs.writeFileSync(g, v); return null; }
    fs.writeFileSync(f, nay.replace(tu, den));
  }
  const r = chayBai(trinhDuyet);
  for (const [g, v] of goc) fs.writeFileSync(g, v);
  return r;
}

const chiCong = process.argv.includes('--chi-cong');
const dcCong = chayBai(false), dcTd = chiCong ? null : chayBai(true);
console.log(`${dcCong.status === 0 ? '✓ ĐỐI CHỨNG XANH (cổng)' : '✗ ĐỐI CHỨNG ĐỎ (cổng)'}  (${dongCuoi(dcCong)})`);
if (dcTd) console.log(`${dcTd.status === 0 ? '✓ ĐỐI CHỨNG XANH (Chromium)' : '✗ ĐỐI CHỨNG ĐỎ (Chromium)'}  (${dongCuoi(dcTd)})`);
let cong = 0, chiTd = 0, sot = (dcCong.status === 0 ? 0 : 1) + (dcTd && dcTd.status !== 0 ? 1 : 0);
for (const [ten, sua] of DS) {
  const a = vaChay(ten, sua, false);
  if (!a) { console.log(`? KHÔNG TÌM THẤY CHỖ VÁ ${ten}`); sot++; continue; }
  if (a.status !== 0) {
    cong++;
    // --ca-hai: đo THÊM bằng Chromium cho đột biến đã bắt ở cổng → biết ca hành vi (không chỉ đọc nguồn) có bắt được không
    const them = process.argv.includes('--ca-hai') ? (() => { const c = vaChay(ten, sua, true); return c && c.status !== 0 ? `  · Chromium cũng bắt: ${dongCuoi(c)}` : '  · Chromium KHÔNG bắt (chỉ bắt bằng đọc nguồn)'; })() : '';
    console.log(`✓ BẮT Ở CỔNG         ${ten}  (${dongCuoi(a)})${them}`); continue;
  }
  if (chiCong) { chiTd++; console.log(`· xanh ở cổng (chưa đo Chromium) ${ten}`); continue; }
  const b = vaChay(ten, sua, true);
  if (b && b.status !== 0) { chiTd++; console.log(`✓ CHỈ BẮT Ở CHROMIUM ${ten}  (${dongCuoi(b)})`); } else { sot++; console.log(`✗ SÓT                ${ten}  (${b ? dongCuoi(b) : '?'})`); }
}
console.log(`BẮT Ở CỔNG ${cong} · CHỈ BẮT Ở CHROMIUM ${chiTd} · SÓT ${sot}`);
fs.rmSync(NHAP, { recursive: true, force: true }); // dọn bản chép (node_modules chỉ là liên kết — rmSync gỡ liên kết, không xoá thư viện thật)
process.exit(sot ? 1 : 0);
