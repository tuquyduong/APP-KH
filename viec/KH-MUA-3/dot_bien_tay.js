#!/usr/bin/env node
// Đột biến chạy tay cho KH-MUA-3 (việc chỉ đổi src/, không có server/ client/src/ → không dot_bien.py — như KH-MUA-2): mỗi cái PHẢI làm cong_cu/thu_KHMUA3.js ĐỎ.
// Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (hàm thuần / đọc nguồn); nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet (cần Playwright).
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. Bản sao trong thư mục nháp; kho không bị sửa.
// Chạy: node viec/KH-MUA-3/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-mua-3-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'viec/KH-MUA-3', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const DC = 'src/diaChiGiao.js', PC = 'src/plusCode.js', VT = 'src/viTri.js', K = 'src/components/KhoiGiao.jsx', DD = 'src/dungDatDon.js';
const DS = [
  ['VS-MA-GIUA-CHUOI', [[DC, "[sachDuong(duong), phuong ? tenDayDu(phuong) : '', TINH, ma || '']", "[sachDuong(duong), ma || '', phuong ? tenDayDu(phuong) : '', TINH]"]]],
  ['VS-MA-NGAN-6-KY-TU', [[PC, 'for (let i = 0; i < 5; i++)', 'for (let i = 0; i < 3; i++)']]],
  ['BV-BO-CHOT-16-GIAY', [[VT, "hen = g.setTimeout(() => tra({ loi: 'HET_GIO' }), CHOT_MS);", '']]],
  ['VS-NHAN-SAI-SO-150M', [[VT, 'export const SAI_SO_TOI_DA = 100;', 'export const SAI_SO_TOI_DA = 200;']]],
  ['VS-TIM-CHI-TEN-MOI', [[DC, 'for (const [i, js] of khopCu(qq)) if (!da.has(i))', 'for (const [i, js] of []) if (!da.has(i))']]],
  ['VS-NGO-5-LA-SO-NHA', [[DC, '(?:ngo|ngach|', '(?:ngach|']]],
  ['VS-TOA-DO-NGOAI-KHUNG-VN', [[DC, 't.lat >= 8 && t.lat <= 24 && t.lng >= 102 && t.lng <= 110', 'true']]],
  ['VS-LUU-TOA-DO-VAO-MAY', [[K, '  const datViTri = (d) => { luotViTri.current++;', "  const datViTri = (d) => { try { localStorage.setItem('kh_vi_tri', JSON.stringify(d)); } catch { /* */ } luotViTri.current++;"]]],
  ['VS-NHAN-TEN-QUAN-CU-TRON', [[DC, 'let i = HUYEN_CU.has(cuoi) ? -1 : TEN.indexOf(cuoi);', 'let i = TEN.indexOf(cuoi);']]],
  ['VS-TACH-SAI-LOAI', [[DC, "if (i >= 0 && loai[0].trim() !== boDau(TEN_LOAI[PHUONG_HN[i].loai])) i = -1;", '']]],
];
const TRINH_DUYET = [
  ['BV-BO-TU-KIEM-C5', [[K, 'if (gps && ghim && lechXa(ghim, gps))', 'if (false)']]],
  ['VS-TU-HOI-LAI-SAU-TU-CHOI', [[K, "datLoiViTri(v.loi === 'TU_CHOI' ? 'TU_CHOI' : 'LOI'); }", "datLoiViTri(v.loi === 'TU_CHOI' ? 'TU_CHOI' : 'LOI'); setTimeout(() => layViTriGiao(), 300); }"]]],
  ['VS-XEM-CHO-GHIM-KHI-TOA-DO-NULL', [[K, '{!dv && bp.ghim && <a className="gh-ghim"', '{!dv && <a className="gh-ghim"']]],
  ['BV-BO-NHAC-SO-NHA', [[K, "if (!dv && !nhacSo && !coSoNha(duong)) { datNhacSo(true); return; }", '']]],
  ['VS-CHIP-HIEN-MA', [[K, '{nhanChip(x.dia_chi)}</button>', '{x.dia_chi}</button>']]],
  ['BV-ROI-O-GIU-CHU-GO', [[K, 'onKeyDown={phim} onBlur={dong}', 'onKeyDown={phim} onBlur={() => datHl(-1)}']]],
  ['BV-DONG-HO-CHO-KHONG-TAT', [[K, 'if (choDen && Date.now() >= choDen) datChoDen(0); ', '']]],
  ['BV-GIAO-LA-HOI-MAI', [[DD, 'if (la && Date.now() - batDau >= SO_LAN_GIAO_LA * GIAY_HOI_GIAO * 1000)', 'if (false)']]],
  // soát vòng 1
  ['VS-GIAO-LA-DEM-NHIP', [[DD, 'const batDau = Date.now();', 'let soLan = 0;'], [DD, 'if (la && Date.now() - batDau >= SO_LAN_GIAO_LA * GIAY_HOI_GIAO * 1000)', 'if (la && ++soLan > SO_LAN_GIAO_LA)']]],
  ['VS-DUONG-CHI-DAU-PHAY', [[K, '    const duong = sachDuong(o.duong);', '    const duong = o.duong.trim();']]],
  ['VS-GPS-BAM-LAP', [[K, '    if (dangViTri) return;\n', '']]],
  ['BV-BO-VI-TRI-GIU-MA', [[K, 'boViTri: () => datViTri(null),', 'boViTri: () => { datLoiViTri(\'\'); },']]],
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
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHMUA3.js'], { cwd: NHAP, encoding: 'utf8', timeout: 900000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  for (const [g, v] of goc) fs.writeFileSync(g, v);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dong})`);
  return bat;
}

const trinhDuyet = process.argv.includes('--trinh-duyet');
let sot = 0;
for (const [ten, sua] of DS) if (!chay(ten, sua, false)) sot++;
if (trinhDuyet) { for (const [ten, sua] of TRINH_DUYET) if (!chay(ten, sua, true)) sot++; } else console.log(`(bỏ qua ${TRINH_DUYET.length} đột biến cần trình duyệt — chạy kèm --trinh-duyet)`);
fs.rmSync(NHAP, { recursive: true, force: true });
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
