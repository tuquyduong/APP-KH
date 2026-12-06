#!/usr/bin/env node
// Đột biến chạy tay cho KH-NHU-CAU-2 (việc chỉ đổi src/ — không có server/ client/src/ → không dot_bien.py): mỗi cái PHẢI làm cong_cu/thu_KHNHUCAU2.js ĐỎ.
// Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (hàm thuần / đọc nguồn / danh mục); nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet (cần Playwright).
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. Bản sao trong thư mục nháp; kho không bị sửa.
// Chạy: node viec/KH-NHU-CAU-2/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-nhu-cau-2-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const ML = 'src/menuLoc.js', MP = 'src/monPos.js', MO = 'src/components/MonO.jsx', MENU = 'src/pages/Menu.jsx', TC = 'src/pages/TrangChu.jsx', NDM = 'src/noiDung/nd/menu.js', CSS = 'src/giaoDien/menu_deu.css';
const DS = [
  ['BV-BO-THU-TU-POS-NHU-CAU', [[ML, '  return ra;\n}\n\n/** Món có nhu cầu', '  return ra.sort((a, b) => a.ten.localeCompare(b.ten));\n}\n\n/** Món có nhu cầu']]],
  ['VS-NHU-CAU-RONG-VAN-HIEN-6-CU', [[ML, 'if (!Array.isArray(dl.nhu_cau_ds)) return', 'if (!Array.isArray(dl.nhu_cau_ds) || !dl.nhu_cau_ds.length) return']]],
  ['VS-NHAN-MOI-KHI-MOI-FALSE', [[MP, 'mon.moi === true', 'mon.moi !== undefined']]],
  ['VS-ICON-LA-KHONG-MAC-DINH', [[ML, ': BIEU_TUONG_NHU_CAU_MAC_DINH });', ': `need-${n.icon}` });']]],
  ['VS-MA-LA-KHONG-BO-QUA', [[MP, 'map((m) => theoMa.get(m)).filter(Boolean)', 'map((m) => theoMa.get(m) || { ma: m, ten: m, anh: "", bieuTuong: "need-moon" })']]],
  ['BV-BO-NHU-CAU-CHO-TRANG-MON-MO-THANG', [[ML, ', nhuCauDs: layNhuCauDs(dl) };', ' };']]],
  ['BV-BO-LAM-MO-THE-HET', [[CSS, '.prod-card.het{ opacity:.55; }', '.prod-card.het{ }']]],
  ['BV-BO-LOP-HET-O-THE-MON', [[MO, "${het ? ' het' : ''}", '']]],
  ['VS-NHAN-HET-HANG-VE-CHU-CU', [[NDM, "cC('mon.hetHang', 'Nhãn \"Đã bán hết\" trên ảnh món (Menu, Trang chủ, Trang món)', 'Đã bán hết')", "cC('mon.hetHang', 'Nhãn \"Đã bán hết\" trên ảnh món (Menu, Trang chủ, Trang món)', 'Hết hàng')"]]],
];
const TRINH_DUYET = [
  ['VS-AN-LAI-NHOM-HET-HANG-CHI-HIEN-NHOM-CON-BAN', [[MENU, 'const ds = tai.dl ? tai.dl.data : [];', 'const ds0 = tai.dl ? tai.dl.data : []; const ds = ds0.filter((m) => ds0.some((x) => x.con_hang !== false && khoaNhom(x) === khoaNhom(m)));']]],
  ['VS-ANH-NHU-CAU-KHONG-UU-TIEN-HON-ICON', [[TC, 'if (nhu.anh && loi !== nhu.anh)', 'if (!nhu.bieuTuong && nhu.anh && loi !== nhu.anh)']]],
  ['VS-NHAN-MOI-DE-BEN-TRAI-DE-NHAN-GIAM', [[CSS, '.prod-tag.moi{ left:auto; right:6px; }', '.prod-tag.moi{ }']]],
  ['BV-BO-NHAN-MOI-O-THE-MON', [[MO, '{laMonMoi(mon) && <span className="prod-tag moi"', '{false && <span className="prod-tag moi"']]],
  ['VS-LOC-NHU-CAU-BO-MA-MOI-DAI', [[ML, "return ds.filter((m) => Array.isArray(m.nhu_cau) && m.nhu_cau.includes(ma));", "return ds.filter((m) => Array.isArray(m.nhu_cau) && m.nhu_cau.some((x) => x === ma && x.length < 9));"]]],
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
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHNHUCAU2.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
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
