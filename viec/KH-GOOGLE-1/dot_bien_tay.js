#!/usr/bin/env node
// Đột biến chạy tay cho KH-GOOGLE-1 (việc chỉ đổi src/ — không có server/ client/src/ → không dot_bien.py, như KH-VC-2): mỗi cái PHẢI làm cong_cu/thu_KHGOOGLE1.js ĐỎ; bản không đột biến (đối chứng) PHẢI XANH.
// Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (đọc nguồn / hàm thuần / dựng tĩnh); nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet (cần Playwright).
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. Bản sao trong thư mục nháp; kho không bị sửa.
// Chạy: node viec/KH-GOOGLE-1/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-google-1-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const T = 'src/components/TheDanhGia.jsx', A = 'src/api.js', TK = 'src/pages/TaiKhoan.jsx', KK = 'src/pages/KiemKhop.jsx', ND = 'src/noiDung/nd/taiKhoan.js';
const DS = [
  ['VS-MO-LINK-KHONG-KIEM', [[T, "typeof link === 'string' && LINK_DUOC_MO.some((p) => link.startsWith(p))", "typeof link === 'string'"]]],
  ['VS-MO-LINK-HOST-GIA', [[T, "'https://g.page/'", "'https://g.page'"]]],
  ['VS-MO-LINK-LAY-TU-GET', [[T, 'linkGoogleHopLe(r && r.link)', 'linkGoogleHopLe(moi && moi.link)']]],
  ['VS-SUA-CAU-MOI', [[T, '{moi.cau_moi}</div>', '{String(moi.cau_moi).toUpperCase()}</div>']]],
  ['VS-BAO-LOI-KHI-404', [[T, "if (e.code === 'KHONG_TIM_THAY') datMoi(null); else datLoi(e.message);", "if (e.code === 'KHONG_TIM_THAY') datLoi(e.message); else datLoi(e.message);"]]],
  ['VS-DA-DANH-GIA-SAI-DUONG', [[A, "goi('POST', '/danh-gia/da-danh-gia')", "goi('POST', '/danh-gia/da')"]]],
  ['VS-CAU-MOI-KHONG-KHOA-POS', [[ND, "'POS › Đánh giá'", "'POS › Cài đặt'"]]],
  ['VS-POPUP-CHAN-VAN-GOI-POS', [[T, 'if (moLink && !sua && !tab) { datLoi(true); return; }', 'if (moLink && !sua && !tab) { datLoi(true); }']]],
  ['VS-CAU-MOI-KHONG-CHUOI', [[T, "typeof moi.cau_moi === 'string' && moi.cau_moi && <div", 'moi.cau_moi && <div']]],
  ['BV-THE-KHONG-THEO-CONG-TAT', [[TK, "{ndHien('hien.tk.danhGia') && <TheDanhGia />}", '<TheDanhGia />']]],
  ['BV-KIEMKHOP-KHONG-GOI-GET', [[KK, ", 'GET /danh-gia': layDanhGia", '']]],
];
const TRINH_DUYET = [
  ['VS-HIEN-KHI-MOI-NULL', [[T, "if (!huy && r && r.moi && typeof r.moi === 'object') datMoi(r.moi);", 'if (!huy && r) datMoi(r.moi || {});']]],
  ['BV-DA-DANH-GIA-KHONG-AN-THE', [[T, 'if (!moLink) datMoi(null);', 'if (!moLink) datLoi("");']]],
  ['VS-KHONG-DONG-TAB-KHI-LINK-SAI', [[T, 'else { if (tab) tab.dong(); datLoi(true); }', 'else { datLoi(true); }']]],
  ['VS-THE-BIEN-MAT-SAU-KHI-MO', [[T, 'else if (tab && linkGoogleHopLe(r && r.link)) tab.mo(r.link);', 'else if (tab && linkGoogleHopLe(r && r.link)) { tab.mo(r.link); datMoi(null); }']]],
  ['VS-POPUP-CHAN-NHUNG-VAN-BAM', [[T, 'if (!tab) return null;', 'if (!tab) return { mo() {}, dong() {} };']]],
  ['VS-KHOA-NUT-KHONG-MO-LAI', [[T, '    datDang(false);\n  };', '  };']]],
  ['BV-KHONG-DONG-TAB-KHI-LOI', [[T, '      if (tab) tab.dong();\n      if (e.code', '      if (e.code']]],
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
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHGOOGLE1.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  for (const [g, v] of goc) fs.writeFileSync(g, v);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dong})`);
  return bat;
}
// Đối chứng: không đột biến → phải XANH (bài thử không đỏ oan).
const doiChung = spawnSync(process.execPath, ['cong_cu/thu_KHGOOGLE1.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: process.argv.includes('--trinh-duyet') ? '' : '1' } });
const dongDc = (doiChung.stdout || '').trim().split('\n').pop() || '';
console.log(`${doiChung.status === 0 ? '✓ ĐỐI CHỨNG XANH' : '✗ ĐỐI CHỨNG ĐỎ OAN'}  (${dongDc})`);
let sot = doiChung.status === 0 ? 0 : 1;
for (const [ten, sua] of DS) if (!chay(ten, sua, false)) sot++;
if (process.argv.includes('--trinh-duyet')) for (const [ten, sua] of TRINH_DUYET) if (!chay(ten, sua, true)) sot++;
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
