#!/usr/bin/env node
// Đột biến chạy tay cho KH-TOPPING-1 (việc chỉ đổi src/ — không server/ client/src/ → không dot_bien.py, như KH-NHOM-1 / KH-VC-2): mỗi cái PHẢI làm
// cong_cu/thu_KHTOPPING1.js ĐỎ. Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (hàm thuần / đọc nguồn); nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet.
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. Bản sao trong thư mục nháp; kho không bị sửa.
// Chạy: node viec/KH-TOPPING-1/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-topping-1-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const GJ = 'src/gio.js', D = 'src/datDon.js', ML = 'src/menuLoc.js', MLU = 'src/menuLuu.js', A = 'src/App.jsx', TM = 'src/pages/TrangMon.jsx', GH = 'src/pages/GioHang.jsx', MO = 'src/components/MonO.jsx';
const DS = [
  ['VS-SO-DONG-THEO-THU-TU-BAM', [[GJ, '`${t.ma}:${t.so_phan}`).sort();', '`${t.ma}:${t.so_phan}`);']]],
  ['VS-GUI-TOPPING-RONG', [[D, '...(tp.length ? { topping: tp } : {}) };', 'topping: tp };']]],
  ['BV-DAT-LAI-BO-TOPPING', [[D, "ghi_chu: chu(m.ghi_chu), ...(topping.length ? { topping } : {}) });", "ghi_chu: chu(m.ghi_chu) });"]]],
  ['VS-GIA-HINH-DUNG-QUEN-SO-LY', [[GJ, 'return (g + them) * soLuong;', 'return g * soLuong + them;']]],
  ['VS-ANH-NHAN-HAI-GACH', [[ML, "if (!/^\\/(?![/\\\\])[^\\\\]*$/.test(a)) return '';", "if (!/^\\/[^\\\\]*$/.test(a)) return '';"]]],
  ['VS-GHEP-GHI-CHU-VUOT-200', [[GJ, "return moi.length <= GHI_CHU_TOI_DA ? moi : String(o || '');", 'return moi;']]],
  ['BV-GHI-CHU-CON-100', [[GJ, 'export const GHI_CHU_TOI_DA = 200;', 'export const GHI_CHU_TOI_DA = 100;']]],
  ['BV-MENU-LUU-BO-GIOI-HAN', [[MLU, ', topping_toi_da_phan: dl.topping_toi_da_phan }));', ' }));']]],
  ['VS-GIOI-HAN-KHONG-CHAN-99', [[ML, 'return Number.isInteger(n) && n >= 1 ? Math.min(n, TOI_DA_PHAN_TRAN) : null;', 'return Number.isInteger(n) && n >= 1 ? n : null;']]],
  ['VS-TOPPING-HET-VAN-BAN', [[GJ, "conBan: !monHet && !topHet.length && !topMat };", "conBan: !monHet && !topMat };"]]],
  ['BV-KHOA-REACT-CU', [[GH, 'key={khoaDong(d)}', 'key={`${d.ma}|${d.ghi_chu}`}']]],
  // soát vòng 1 / 2
  ['VS-GOP-CHI-DONG-TRUOC', [[GJ, 'if (!con || con.length === d.topping.length) return gopDong(g, d);', 'if (!con || con.length === d.topping.length) return [...g, d];']]],
  ['VS-NUT-PHAY-TACH-RIENG', [[GJ, 'const cp = phanGhiChu(chu);', 'const cp = [String(chu || \'\').trim()].filter(Boolean);']]],
  ['VS-MON-HET-SUY-TU-TOPPING', [[GJ, 'const monHet = !mon || mon.con_hang === false;', 'const monHet = !mon || mon.con_hang === false || topHet.length > 0;']]],
];
const TRINH_DUYET = [
  ['VS-GIOI-HAN-CUNG-3-KHI-NULL', [[TM, 'const toiDa = mon.toiDa || TOI_DA_PHAN_TRAN;', 'const toiDa = mon.toiDa || 3;']]],
  ['VS-THE-HET-VAN-BAM-DUOC', [[TM, 'onClick={q || hetTop ? undefined : () => doiPhan(t.ma, 1)}', 'onClick={q ? undefined : () => doiPhan(t.ma, 1)}']]],
  ['VS-HET-HANG-TOPPING-DANH-DONG-MON', [[GH, "const loiPos = monLoi && monLoi.ma === dong.ma ? monLoi.chu : '';", "const loiPos = monLoi && (monLoi.ma === dong.ma || (dong.topping || []).some((t) => t.ma === monLoi.ma)) ? monLoi.chu : '';"]]],
  ['BV-ANH-LOI-KHONG-VE-BIEU-TUONG', [[MO, ' onError={loi}', '']]],
  ['BV-DAT-LAI-APP-BO-TOPPING', [[A, 'themMon(g, d.ma, d.so_luong, d.ghi_chu, d.topping), gio)', 'themMon(g, d.ma, d.so_luong, d.ghi_chu), gio)']]],
  ['BV-THEM-VAO-GIO-BO-TOPPING', [[TM, 'them(mon, so, ghiChu, dsChon)', 'them(mon, so, ghiChu)']]],
  ['VS-NUT-GHI-CHU-KHONG-THEO-O', [[TM, "className={ghiChuNhanhCo(ghiChu, c) ? 'on' : ''}", "className=\"on\""]]],
  ['BV-ANH-POS-KHONG-PHU', [[MO, '<AnhMon mon={mon} s={64} phu />', '<AnhMon mon={mon} s={64} />']]],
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
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHTOPPING1.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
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
