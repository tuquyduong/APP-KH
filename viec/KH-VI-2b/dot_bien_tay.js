#!/usr/bin/env node
// Đột biến chạy tay cho KH-VI-2b (việc chỉ đổi src/, không server/ client/src/ → không dot_bien.py — như KH-VI-2): mỗi cái PHẢI làm cong_cu/thu_KHVI2b.js ĐỎ.
// Đối chứng: bản KHÔNG đột biến phải XANH. Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1; nhóm TRINH_DUYET chỉ chạy kèm --trinh-duyet (cần Playwright).
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. Bản sao trong thư mục nháp; kho không bị sửa.
// Chạy: node viec/KH-VI-2b/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-vi-2b-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const DD = 'src/datDon.js', T = 'src/pages/ThanhToan.jsx', TD = 'src/pages/TheoDoiDon.jsx', DJ = 'src/pages/Don.jsx', V = 'src/noiDung/nd/viTien.js', M = 'src/noiDung/manNhom.js', C = 'src/kiemKhop/canTuPos.js';
const DS = [
  // 4 đột biến phiếu K2
  ['VS-HIEN-KHI-TRA-QR', [[T, "cachTra !== 'qr' && bg.quaDung > 0", 'bg.quaDung > 0']]],
  ['VS-TRU-THEM-VAO-TONG', [[DD, 'tong: r.tong,\n    quaDung', 'tong: r.tong - docSoQua(r.qua_chao_mung_dung_duoc),\n    quaDung']]],
  ['VS-HIEN-KHI-0', [[DD, 'export const docSoQua = (n) => (Number.isInteger(n) && n > 0 ? n : 0);', 'export const docSoQua = (n) => (Number.isInteger(n) ? n : 0);'], [TD, 'don.traQua > 0 &&', 'don.traQua >= 0 &&'], [T, 'bg.quaDung > 0 &&', 'bg.quaDung >= 0 &&']]],
  ['BV-BO-DONG-O-CHI-TIET-DON', [[DJ, 'docSoQua(don.tra_qua_chao_mung) > 0 && ndHien', 'false && ndHien']]],
  // thêm
  ['BV-BO-DONG-O-THEO-DOI-DON', [[TD, 'don.traQua > 0 && ndHien', 'false && ndHien']]],
  ['BV-BO-DONG-O-THANH-TOAN', [[T, 'bg.quaDung > 0 && ndHien', 'false && ndHien']]],
  ['VS-DOC-CHUOI-THANH-SO', [[DD, 'Number.isInteger(n) && n > 0 ? n : 0', 'Number(n) > 0 ? Number(n) : 0']]],
  ['VS-DOC-SO-LE', [[DD, 'Number.isInteger(n) && n > 0 ? n : 0', 'Number.isFinite(n) && n > 0 ? n : 0']]],
  ['VS-DOC-AM', [[DD, 'Number.isInteger(n) && n > 0 ? n : 0', 'Number.isInteger(n) ? n : 0']]],
  ['VS-DON-DOC-TRUONG-SAI-TEN', [[DD, 'traQua: docSoQua(d.tra_qua_chao_mung)', 'traQua: docSoQua(d.qua_chao_mung_dung_duoc)']]],
  ['VS-DAT-DON-DOC-TRUONG-SAI-TEN', [[DD, 'traQua: docSoQua(r.tra_qua_chao_mung)', 'traQua: docSoQua(r.qua_chao_mung_dung_duoc)']]],
  ['VS-BAO-GIA-DOC-TRUONG-SAI-TEN', [[DD, 'quaDung: docSoQua(r.qua_chao_mung_dung_duoc)', 'quaDung: docSoQua(r.tra_qua_chao_mung)']]],
  ['VS-CHI-TIET-CHEP-QUY-TAC', [[DJ, 'docSoQua(don.tra_qua_chao_mung) > 0', 'don.tra_qua_chao_mung > 0']]],
  ['BV-KHONG-GAN-MAN-NHOM-DON', [[M, "don: ['Đơn hàng', 'Quà chào mừng ở đơn'],", "don: ['Đơn hàng'],"]]],
  ['BV-KHONG-CO-KHOA-HIEN', [[V, "  hien('hien.don.qua', 'dòng Quà chào mừng ở Thanh toán, Theo dõi đơn, Chi tiết đơn', QD),\n", '']]],
  ['BV-CAN-TU-POS-DA-CO', [[C, "khi: T, co: false, moi: true, viec_pos: 'VI-QUA-2' }", "khi: T, co: true, moi: true, viec_pos: 'VI-QUA-2' }"]]],
];
const TRINH_DUYET = [
  ['VS-HIEN-THEO-BAO-GIA-DON', [[TD, "{don.traQua > 0 && ndHien('hien.don.qua') && <div className=\"card the-tong\"><div className=\"summary-row\"><Chu k=\"vt.qua.daTra\" /><span {...ndDau('td.tien')}>{dinhDangGia(don.traQua)}", "{don.tong > 0 && ndHien('hien.don.qua') && <div className=\"card the-tong\"><div className=\"summary-row\"><Chu k=\"vt.qua.daTra\" /><span {...ndDau('td.tien')}>{dinhDangGia(20000)}"]]],
  ['VS-HIEN-DAU-CONG', [[T, '−{dinhDangGia(bg.quaDung)}', '+{dinhDangGia(bg.quaDung)}']]],
];

const chayBai = (trinhDuyet) => spawnSync(process.execPath, ['cong_cu/thu_KHVI2b.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
const dongCuoi = (r) => (r.stdout || '').trim().split('\n').pop() || '';

function chay(ten, sua, trinhDuyet) {
  const goc = new Map();
  for (const [tep, tu, den] of sua) {
    const f = path.join(NHAP, tep), cu = goc.get(f) ?? fs.readFileSync(f, 'utf8');
    if (!goc.has(f)) goc.set(f, cu);
    const nay = fs.readFileSync(f, 'utf8');
    if (!nay.includes(tu)) { console.log(`? ${ten}: KHÔNG tìm thấy chỗ vá trong ${tep}`); for (const [g, v] of goc) fs.writeFileSync(g, v); return false; }
    fs.writeFileSync(f, nay.replace(tu, den));
  }
  const r = chayBai(trinhDuyet);
  for (const [g, v] of goc) fs.writeFileSync(g, v);
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dongCuoi(r)})`);
  return bat;
}
const td = process.argv.includes('--trinh-duyet');
const dc = chayBai(td);
console.log(`${dc.status === 0 ? '✓ ĐỐI CHỨNG XANH' : '✗ ĐỐI CHỨNG ĐỎ'}  (${dongCuoi(dc)})`);
let sot = dc.status === 0 ? 0 : 1;
for (const [ten, sua] of DS) if (!chay(ten, sua, td)) sot++;
if (td) for (const [ten, sua] of TRINH_DUYET) if (!chay(ten, sua, true)) sot++;
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
