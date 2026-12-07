#!/usr/bin/env node
// Đột biến chạy tay cho KH-SUA-TONG-4 (việc chỉ đổi src/, không server/ client/src/ → không dot_bien.py — như KH-VI-2): mỗi cái PHẢI làm cong_cu/thu_KHVI2b.js ĐỎ.
// Mỗi đột biến chạy HAI chế độ, in đúng chế độ bắt được:
//   "BẮT Ở CỔNG"        = đỏ khi KHONG_TRINH_DUYET=1 (đúng cách GitHub chạy — không có Chromium)
//   "CHỈ BẮT Ở CHROMIUM" = xanh ở cổng nhưng đỏ khi có Chromium (máy làm việc) — phần vẽ màn chỉ thử được bằng trình duyệt thật (CLAUDE.md §9)
//   "SÓT"                = xanh cả hai → bài thử phải sửa
// Đối chứng (không đột biến) phải XANH ở cả hai chế độ. Bản sao trong thư mục nháp; kho không bị sửa.
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. `--chi-cong` chỉ chạy chế độ cổng (nhanh, không đo Chromium).
// `--ca-hai`: đột biến đã bắt ở cổng còn được đo thêm bằng Chromium (cho biết ca HÀNH VI có bắt không, hay chỉ ca đọc nguồn).
// Chạy: node viec/KH-SUA-TONG-4/dot_bien_tay.js [--chi-cong] [--ca-hai] → dòng cuối "BẮT Ở CỔNG n · CHỈ BẮT Ở CHROMIUM m · SÓT k"; kết quả lưu ở ket_qua_dot_bien.txt.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-sua-tong-4-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html', 'viec/KH-THU-TONG-1']) { fs.mkdirSync(path.dirname(path.join(NHAP, d)), { recursive: true }); fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true }); }
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const B = 'src/noiDung/bieuTuongMua.js', DH = 'src/noiDung/nd/donHang.js', P = 'src/components/PinSheet.jsx', C = 'src/giaoDien/giaoDien.css';
const DS = [
  // T-06 biểu tượng cửa hàng
  ['BV-T06-BO-VA-CUNG-CUOI', [[B, '2.2 2.2 0 01-2.2 0z', '2.2 2.2 0 010z']]],
  ['VS-T06-CUNG-THIEU-Y', [[B, '2.2 2.2 0 01-2.2 0z', '2.2 2.2 0 01-2.2z']]],
  // T-08 chính tả
  ['BV-T08-DA-HUY-NHAN', [[DH, "'Nhãn đơn: đã huỷ', 'Đã huỷ'", "'Nhãn đơn: đã huỷ', 'Đã hủy'"]]],
  ['VS-T08-HUY-O-MO-TA', [[DH, "'Nhãn đơn: đã huỷ'", "'Nhãn đơn: đã hủy'"]]],
  // T-11 Enter xác nhận PIN
  ['BV-T11-PHA-NOI', [[P, "window.addEventListener('keydown', phim, true)", "window.addEventListener('keydown', phim)"], [P, "window.removeEventListener('keydown', phim, true)", "window.removeEventListener('keydown', phim)"]]],
  ['VS-T11-ENTER-KHONG-XAC-NHAN', [[P, 'if (xong) dong(); else xacNhan(); }', 'if (xong) dong(); }']]],
  // T-12 giỏ hàng 360 px
  ['BV-T12-GOI-Y-CO-16', [[C, '.promo-box input::placeholder{ font-size:12.5px; }', '']]],
  ['VS-T12-GOI-Y-CO-14', [[C, '.promo-box input::placeholder{ font-size:12.5px; }', '.promo-box input::placeholder{ font-size:14px; }']]],
  ['BV-T12-NUT-LE-20', [[C, '@media (max-width:380px){ .checkout-btn{ padding-left:15px; padding-right:15px; } }', '']]],
];

const chayBai = (trinhDuyet) => spawnSync(process.execPath, ['cong_cu/thu_KHSUATONG4.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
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
