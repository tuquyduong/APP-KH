#!/usr/bin/env node
// Đột biến chạy tay cho KH-ADMIN-2 (việc chỉ đổi src/, không có server/ client/src/ → không dot_bien.py): mỗi cái PHẢI làm cong_cu/thu_KHADMIN2.js ĐỎ.
// Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (hàm thuần / đọc nguồn / css); nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet (cần Playwright).
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. Bản sao trong thư mục nháp; kho không bị sửa.
// Chạy: node viec/KH-ADMIN-2/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-admin-2-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const MN = 'src/noiDung/manNhom.js', CD = 'src/components/CheDoSua.jsx', CSS = 'src/giaoDien/che_do_sua.css';
const DS = [
  // C2 (1) bỏ nhóm "Hỗ trợ" khỏi bảng — hai bản: chỉ màn Hỗ trợ (mục ẩn không tới được) · mọi tuyến (nhóm mồ côi — C1(a))
  ['BV-BO-NHOM-HO-TRO-KHOI-MAN-HO-TRO', [[MN, "hotro: ['Hỗ trợ'],", 'hotro: [],']]],
  ['BV-BO-NHOM-HO-TRO-KHOI-BANG', [[MN, "hotro: ['Hỗ trợ'],", 'hotro: [],'], [MN, "taikhoan: ['Tài khoản', 'Hỗ trợ'],", "taikhoan: ['Tài khoản'],"]]],
  // C2 (2) bỏ một tuyến
  ['BV-BO-TUYEN-HO-TRO', [[MN, "  hotro: ['Hỗ trợ'],\n", '']]],
  ['BV-BO-TUYEN-VI', [[MN, "  vi: ['Ví của tôi', 'Bảng chọn gói nạp', 'Bảng PIN sau nạp'],\n", '']]],
  // (c) gõ sai tên nhóm
  ['VS-GO-SAI-TEN-NHOM', [[MN, "hotro: ['Hỗ trợ'],", "hotro: ['Hổ trợ'],"]]],
  // C2 (3) tìm phân biệt dấu / hoa thường
  ['VS-TIM-PHAN-BIET-DAU', [[MN, 'ds.filter((m) => boDau(`${m.ten}', 'ds.filter((m) => (`${m.ten}']]],
  ['VS-TIM-MOT-KY-TU', [[MN, 'const TIM_TOI_THIEU = 2;', 'const TIM_TOI_THIEU = 1;']]],
  ['VS-TIM-CHI-THEO-TEN', [[MN, '${m.ten} ${m.man} ${m.khoa} ${m.khoaBoi', '${m.ten} ${m.khoaBoi']]],
  // soát độc lập: bảng gắn LỆCH màn thật (nhóm có thật nhưng sai màn) · dòng kết quả mất bàn phím
  ['VS-GIO-HANG-THIEU-NHOM-THANH-TOAN', [[MN, "giohang: ['Giỏ hàng', 'Thanh toán', 'Ưu đãi'],", "giohang: ['Giỏ hàng', 'Ưu đãi'],"]]],
  ['VS-THEO-DOI-THIEU-NHOM-CHAO-MUNG', [[MN, "'Đã nạp (Theo dõi đơn chỉ nạp)', 'Chào mừng hội viên', 'Bảng PIN'],", "'Đã nạp (Theo dõi đơn chỉ nạp)', 'Bảng PIN'],"]]],
  ['VS-QUA-CUA-TOI-THIEU-NHOM-KHO-QUA', [[MN, "quatoi: ['Quà của tôi', 'Kho quà (Đổi quà bằng điểm)'],", "quatoi: ['Quà của tôi'],"]]],
  ['BV-DONG-KET-QUA-MAT-BAN-PHIM', [[CD, "onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); chamDong(m); } }}>", '>']]],
  // C2 (4) moChuMan chỉ theo bút (cách cũ)
  ['VS-CHU-MAN-CHI-THEO-BUT', [[CD, "man: nhomCuaTrang(docDuongDan(window.location.pathname + window.location.search).trang, [...new Set(buts.map((b) => (MUC.get(b.khoa) || {}).man).filter(Boolean))]) });", 'man: [...new Set(buts.map((b) => (MUC.get(b.khoa) || {}).man).filter(Boolean))] });']]],
  ['VS-NHOM-MOI-MAN-RONG', [[MN, "export const NHOM_MOI_MAN = ['Khung chung'];", 'export const NHOM_MOI_MAN = [];']]],
  // C2 (5) trả lại quy tắc 18px đè giá trị · bỏ cắt một dòng · bỏ đầu bảng đứng yên
  ['VS-CSS-SPAN-18PX-DE-GIA-TRI', [[CSS, '.cs-todo > span{', '.cs-todo span{']]],
  ['BV-CSS-BO-CAT-MOT-DONG', [[CSS, 'white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .cs-todo > span', '} .cs-todo > span']]],
  ['BV-CSS-BO-DAU-BANG-DUNG-YEN', [[CSS, '.cs-dau{ position:sticky;', '.cs-dau{ position:relative;']]],
];
const TRINH_DUYET = [
  // cùng đột biến "chỉ theo bút" nhưng bằng chứng là HÀNH VI (Hỗ trợ trống không ra 7 mục ht.*), không chỉ marker nguồn
  ['VS-CHU-MAN-CHI-THEO-BUT-HANH-VI', [[CD, "man: nhomCuaTrang(docDuongDan(window.location.pathname + window.location.search).trang, [...new Set(buts.map((b) => (MUC.get(b.khoa) || {}).man).filter(Boolean))]) });", 'man: nhomCuaTrang("khongthay", [...new Set(buts.map((b) => (MUC.get(b.khoa) || {}).man).filter(Boolean))]) });']]],
  ['VS-CAT-60-DONG-BO', [[CD, 'ds2.slice(0, TIM_TOI_DA)', 'ds2']]],
  ['VS-DAU-BANG-DINH-SAI-CHO', [[CSS, 'top:-18px; z-index:2;', 'top:0; z-index:2;']]],
  ['BV-BANG-LAI-THAP', [[CSS, '#sheetCms .panel.day{ height:85%; }', '']]],
  ['VS-LOP-BANG-BO-DAY', [[CD, 'lop="cao day"', 'lop="cao"']]],
  ['BV-O-TIM-KHONG-LOC-TOAN-DANH-MUC', [[CD, 'timChu(DANH_MUC, hoi,', 'timChu(bang.man.flatMap((g) => DANH_MUC.filter((m) => m.man === g)), hoi,']]],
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
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHADMIN2.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  for (const [g, v] of goc) fs.writeFileSync(g, v);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dong})`);
  return bat;
}
let sot = 0;
for (const [ten, sua] of DS) if (!chay(ten, sua, false)) sot++;
if (process.argv.includes('--trinh-duyet')) for (const [ten, sua] of TRINH_DUYET) if (!chay(ten, sua, true)) sot++;
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
