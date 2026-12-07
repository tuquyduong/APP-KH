#!/usr/bin/env node
// Đột biến chạy tay cho KH-SUA-TONG-3 (việc chỉ đổi src/ → không dot_bien.py): mỗi cái PHẢI làm cong_cu/thu_KHSUATONG3.js ĐỎ.
// Mỗi đột biến chạy HAI chế độ, in đúng chế độ bắt được:
//   "BẮT Ở CỔNG"        = đỏ khi KHONG_TRINH_DUYET=1 (đúng cách GitHub chạy — không có Chromium)
//   "CHỈ BẮT Ở CHROMIUM" = xanh ở cổng nhưng đỏ khi có Chromium (máy làm việc) — phần vẽ màn chỉ thử được bằng trình duyệt thật (CLAUDE.md §9)
//   "SÓT"                = xanh cả hai → bài thử phải sửa
// Đối chứng (không đột biến) phải XANH ở cả hai chế độ. Bản sao trong thư mục nháp; kho không bị sửa.
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. `--chi-cong` chỉ chạy chế độ cổng (nhanh, không đo Chromium).
// `--ca-hai`: đột biến đã bắt ở cổng còn được đo thêm bằng Chromium (cho biết ca HÀNH VI có bắt không, hay chỉ ca đọc nguồn).
// Chạy: node viec/KH-SUA-TONG-3/dot_bien_tay.js [--chi-cong] [--ca-hai] → dòng cuối "BẮT Ở CỔNG n · CHỈ BẮT Ở CHROMIUM m · SÓT k"; kết quả lưu ở ket_qua_dot_bien.txt.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-sua-tong-3-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const CD = 'src/components/CheDoSua.jsx', QT = 'src/pages/QuanTri.jsx', Q = 'src/noiDung/quanTri.js';
const BUTTON = "{x.dn && <small data-dn=\"1\">🔒 {qt('canDangNhapKhach')}</small>}";
const DS = [
  // T-05 (a) dấu 🔒 cần đăng nhập khách
  ['BV-BO-DAU-KHOA-DN', [[CD, BUTTON, '']]],
  ['VS-KHOA-NGUOC-MUC', [[CD, '{x.dn && <small', '{!x.dn && <small']]],
  ['VS-CHAN-MUC-KHOA-DN', [[CD, 'onClick={() => { datBang(null); di(x.duong); }}', 'onClick={() => { if (!x.dn) { datBang(null); di(x.duong); } }}']]],
  ['VS-CO-DN-SAI', [[Q, 'dn: !!e.canDN', 'dn: !e.canDN']]],
  ['BV-BO-CHU-DN', [[Q, "  canDangNhapKhach: 'cần đăng nhập khách',\n", '']]],
  // T-07 giờ dễ đọc
  ['BV-QT-BO-DOI-GIO', [[Q, "String(t === 'luc' ? gioDeDoc(bien[t]) : bien[t])", 'String(bien[t])']]],
  ['VS-LICH-SU-GIO-THO', [[QT, '{gioDeDoc(b.luc)}', '{b.luc}']]],
  ['VS-XEM-LAI-GIO-THO', [[CD, 'gioDeDoc(x.luc)', 'x.luc']]],
  ['VS-GIO-DUNG-NEW-DATE', [[Q, "dinhDangNgay(chuoi) || String(chuoi)", "new Date(chuoi).toLocaleString('vi-VN')"]]],
  // T-10 tên không trùng
  ['BV-BO-PHAN-BIET-TEN', [[Q, 'if (dem[x.ten] < 2) continue;', 'continue;']]],
  ['VS-PHAN-BIET-SAI-CHU', [[Q, "'pb.thanhtoanthe': 'thẻ hạng'", "'pb.thanhtoanthe': 'đơn hàng'"]]],
  ['VS-LO-MA-THO-TIEN-ICH', [[Q, 'nd(KHOA_TEN_TIEN_ICH[tham.tienich] || `kh.o.${tham.tienich}`)', 'tham.tienich']]],
  ['VS-DOI-THU-TU-MUC', [[Q, 'ra.push({ duong, ten, dn: !!e.canDN, trang: e.trang });', 'ra.unshift({ duong, ten, dn: !!e.canDN, trang: e.trang });']]],
];

const chayBai = (trinhDuyet) => spawnSync(process.execPath, ['cong_cu/thu_KHSUATONG3.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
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
