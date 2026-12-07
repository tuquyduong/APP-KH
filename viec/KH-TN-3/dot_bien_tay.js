#!/usr/bin/env node
// Đột biến chạy tay cho KH-TN-3 (việc chỉ đổi src/): mỗi cái PHẢI làm cong_cu/thu_KHTN3.js ĐỎ. Cách chạy và ý nghĩa dòng kết quả như viec/KH-VI-2b/dot_bien_tay.js.
// Bản sao trong thư mục nháp; kho không bị sửa. Chạy: node viec/KH-TN-3/dot_bien_tay.js [--chi-cong] [--ca-hai] → dòng cuối "BẮT Ở CỔNG n · CHỈ BẮT Ở CHROMIUM m · SÓT k".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-tn-3-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const KG = 'src/components/KhoiGoiYMon.jsx', LUU = 'src/tracNghiemLuu.js', TC = 'src/pages/TrangChu.jsx', KQ = 'src/pages/TracNghiemKetQua.jsx', MP = 'src/monPos.js', MN = 'src/noiDung/manNhom.js', TCD = 'src/noiDung/nd/trangChu.js';
const DS = [
  // A3: kiểu khối Trang chủ
  ['VS-GOI-Y-THE-CHO-MOI-KET-QUA (Dưới 80% / chưa trả lời cũng "theo thể")', [[LUU, 'dangNhap && klLuu && hienGoiYTheChat(klLuu.phuHop) ?', 'dangNhap && klLuu ?']]],
  ['VS-DOC-KET-QUA-KHI-CHUA-DANG-NHAP', [[LUU, 'dangNhap && klLuu && hienGoiYTheChat', 'klLuu && hienGoiYTheChat']]],
  ['VS-THE-KHONG-RONG-KHONG-DUNG-DANH-SACH-QUAN', [[KG, 'const dungThe = theThe.length > 0;', "const dungThe = kieuGoiYHomNay(dangNhap, klLuu) === 'the';"]]],
  ['BV-KHONG-AN-KHOI-HOME-KHI-TRONG', [[KG, 'if (!mon.length) return null;', '']]],
  ['BV-BO-CONG-TAC-HOME', [[KG, "if (!ndHien('hien.home.goiY')) return null;", '']]],
  ['VS-HOME-QUA-4-THE', [[KG, 'const TOI_DA_HOME = 4;', 'const TOI_DA_HOME = 6;']]],
  ['VS-XEM-KET-QUA-CHO-MOI-KHACH', [[KG, 'const xem = dungThe && <div', 'const xem = <div']]],
  ['VS-HOME-DAT-SAI-CHO (sau Chăm sóc theo nhu cầu)', [[TC, "      <GoiYHomNay dangNhap={dangNhap} klLuu={klLuu} ds={ds} chonMon={chonMon} moKetQua={moTracNghiem} />\n", ''], [TC, "      {dangNhap && moMoiBan && ndHien('hien.home.ref')", "      <GoiYHomNay dangNhap={dangNhap} klLuu={klLuu} ds={ds} chonMon={chonMon} moKetQua={moTracNghiem} />\n      {dangNhap && moMoiBan && ndHien('hien.home.ref')"]]],
  // A2: màn kết quả
  ['VS-KET-QUA-HIEN-KHOI-CHO-TREN80', [[KQ, '{!coGoiY && <GoiYKetQua', '{<GoiYKetQua']]],
  ['BV-KET-QUA-BO-KHOI', [[KQ, '{!coGoiY && <GoiYKetQua ds={dsMenu} chonMon={chonMon} />}', '']]],
  ['BV-KHONG-AN-KHOI-KET-QUA-KHI-TRONG', [[KG, 'if (!phan.length) return null;', '']]],
  ['BV-BO-CONG-TAC-KET-QUA', [[KG, "!ndHien('hien.tnk.goiYChung') || ", '']]],
  ['VS-THU-TU-PHAN-NGUOC', [[MP, '.filter((p) => p[2].length).map(', '.filter((p) => p[2].length).reverse().map(']]],
  ['VS-PHAN-TRONG-VAN-HIEN', [[MP, '.filter((p) => p[2].length).map(', '.map(']]],
  ['VS-GIO-VANG-KHONG-BO-O-UU-DAI', [[KG, "tt && tt.pha === 'dang' ? maGv : new Set()", 'new Set()']]],
  ['VS-BAN-CHAY-THAY-QUAN-GIOI-THIEU', [[MP, "['quan', 'goiY.seg.quan', dsBanChay(quan, menu)]", "['quan', 'goiY.seg.quan', dsBanChay(banChay, menu)]"]]],
  // A1 / A4: danh mục
  ['BV-KHONG-CO-MUC-GOI-Y-MON', [[TCD, "{ khoa: 'goiY.mon', man: G,", "{ khoa: 'goiY.mon2', man: G,"]]],
  ['VS-GOI-Y-MON-MAC-DINH-CO-MON', [[TCD, "truong: { ma: 'chu' }, macDinh: [],\n    goiY: 'Mã món POS (unique_id, vd juice_1), món muốn", "truong: { ma: 'chu' }, macDinh: [{ ma: 'juice_1' }],\n    goiY: 'Mã món POS (unique_id, vd juice_1), món muốn"]]],
  ['BV-KHONG-CO-KHOA-HIEN-HOME', [[TCD, "{ khoa: 'hien.home.goiY', man: G, ten: 'Hiện khối: Gợi ý hôm nay (Trang chủ)', loai: 'battat', macDinh: true },", '']]],
  ['BV-KHONG-GAN-NHOM-O-TRANG-CHU', [[MN, "trangchu: ['Trang chủ', 'Gợi ý món', ", "trangchu: ['Trang chủ', "]]],
  ['BV-KHONG-GAN-NHOM-O-KET-QUA', [[MN, "tracnghiemketqua: ['Trắc nghiệm', 'Gợi ý món'],", "tracnghiemketqua: ['Trắc nghiệm'],"]]],
  // §8 / không gửi đi
  ['VS-DOC-THANG-MAY-KHACH', [[KG, "import { bam } from './bam.js';", "import { bam } from './bam.js';\nconst _x = localStorage.getItem('kh_tracnghiem');"]]],
];

const chayBai = (trinhDuyet) => spawnSync(process.execPath, ['cong_cu/thu_KHTN3.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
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
