#!/usr/bin/env node
// Đột biến chạy tay cho KH-GD-1 (việc chỉ đổi src/, không có dot_bien.py): mỗi cái PHẢI làm bài thử thu_KHGD1.js ĐỎ.
// Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (hàm thuần / đọc nguồn); nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet (cần Playwright).
// Chạy: node viec/KH-GD-1/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-gd-1-')); // thư mục nháp mới mỗi lần chạy
for (const d of ['src', 'cong_cu', 'thiet_ke', 'viec/KH-GD-1/mau_chu_hang.css', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const LD = 'src/luongDangNhap.js', TV = 'src/components/TheHoiVien.jsx', CSS = 'src/giaoDien/giaoDien.css', DN = 'src/pages/DangNhap.jsx', MK = 'src/pages/MatKhauPin.jsx';
const DS = [
  ['VS-BAO-SAI-KHI-GO-DO', LD, "return b.length >= a.length || roiO ? 'sai' : 'trong';", "return 'sai';"],
  ['VS-CHU-HANG-NHAP-TRUOC-THE', TV, "import '../giaoDien/the_hoi_vien.css';\nimport '../giaoDien/chu_hang.css'; // chữ tên hạng khắc chìm (KH-GD-1) — PHẢI sau the_hoi_vien.css để đè đúng", "import '../giaoDien/chu_hang.css';\nimport '../giaoDien/the_hoi_vien.css';"],
  ['BV-BO-QUY-TAC-16PX', CSS, 'textarea, select){ font-size:16px; }', 'textarea, select){ }'],
  ['VS-NHAN-KHOA-VE-GIUA-O', CSS, 'left:50%; top:auto; bottom:12px; transform:translateX(-50%);', 'left:50%; top:50%; transform:translate(-50%,-50%);'],
  ['VS-GUI-O-NHAP-LAI-LEN-POS-TAO-MK', DN, 'datMatKhau(mkMoi)', 'datMatKhau(mkMoi, lai)'],
  ['VS-GUI-O-NHAP-LAI-LEN-POS-DOI-MK', MK, 'datMatKhau(moi, hienCu ? cu : undefined)', 'datMatKhau(moi, hienCu ? cu : lai)'],
  ['BV-THE-MENU-MAT-ROLE-BUTTON', TV, "{ role: 'button', tabIndex: 0,", "{ role: 'img', tabIndex: 0,"],
  ['VS-NUT-LUU-MO-KHI-CHUA-KHOP', DN, 'disabled={dang || !khop}', 'disabled={dang || !mkMoi}'],
  ['BV-NUT-DOI-MK-MO-KHI-CHUA-KHOP', MK, 'disabled={v.dang || !khop || (hienCu && !cu)}', 'disabled={v.dang || !moi || (hienCu && !cu)}'],
  ['BV-THE-MENU-MAT-KHOA-POS', TV, "{...(ban ? ndDau('menu.the.pos') : {})} ", ''],
];
const TRINH_DUYET = [
  ['BV-ENTER-O1-GUI-LUON', DN, 'sang="mat-khau-lai" />', ' />'],
  ['VS-KHOA-POS-CHONG-BUT-GIA-THE', TV, '<div><Chu k="menu.the.nhanGia"', '<div {...ndDau(\'menu.the.pos\')}><Chu k="menu.the.nhanGia"'],
  ['VS-NUT-HIEN-TINH-LA-ROI-O', DN, '!e.currentTarget.contains(e.relatedTarget)', 'true'],
  ['BV-BACK-KHONG-XOA-O-NHAP-LAI', DN, "datMkMoi(''); datLai(''); veBuoc1();", "datMkMoi(''); veBuoc1();"],
  ['BV-HIEN-MOUSEDOWN-GIU-TIEU-DIEM', DN, ' onMouseDown={(e) => e.preventDefault()}', ''],
  ['VS-THE-MOI-XEP-NGANG', CSS, '.the-moi .card-bottom{ flex-direction:column;', '.the-moi .card-bottom{ flex-direction:row;'],
];

function chay(ten, tep, tu, den, trinhDuyet) {
  const f = path.join(NHAP, tep), goc = fs.readFileSync(f, 'utf8');
  if (!goc.includes(tu)) { console.log(`? ${ten}: KHÔNG tìm thấy chỗ vá trong ${tep}`); return false; }
  fs.writeFileSync(f, goc.replace(tu, den));
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHGD1.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  fs.writeFileSync(f, goc);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dong})`);
  return bat;
}
let sot = 0;
for (const [ten, tep, tu, den] of DS) if (!chay(ten, tep, tu, den, false)) sot++;
if (process.argv.includes('--trinh-duyet')) for (const [ten, tep, tu, den] of TRINH_DUYET) if (!chay(ten, tep, tu, den, true)) sot++;
fs.rmSync(NHAP, { recursive: true, force: true });
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
