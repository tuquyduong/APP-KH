#!/usr/bin/env node
// Đột biến chạy tay cho KH-VI-2 (việc chỉ đổi src/, không server/ client/src/ → không dot_bien.py — như KH-VC-2): mỗi cái PHẢI làm cong_cu/thu_KHVI2.js ĐỎ.
// Đối chứng: bản KHÔNG đột biến phải XANH. Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1; nhóm TRINH_DUYET chỉ chạy kèm --trinh-duyet (cần Playwright).
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. Bản sao trong thư mục nháp; kho không bị sửa.
// Chạy: node viec/KH-VI-2/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-vi-2-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const QC = 'src/quaChaoMung.js', L = 'src/luuMay.js', V = 'src/pages/ViTien.jsx', B = 'src/components/BangQuaChao.jsx', T = 'src/pages/ThanhToan.jsx';
const SO_DU = 'dinhDangGia(toi.dl.khach.so_du_vi)';
const DS = [
  // 6 đột biến phiếu K2
  ['VS-CONG-QUA-VAO-SO-DU', [[V, SO_DU, 'dinhDangGia(toi.dl.khach.so_du_vi + ((toi.dl.khach.qua_chao_mung || {}).so_tien || 0))']]],
  ['VS-DEM-THEO-DONG-HO-MAY', [[QC, 'khach && coBayGio() ? conLai(khach.qua_chao_mung, bayGio(mayMs))', 'khach ? conLai(khach.qua_chao_mung, new Date((mayMs || Date.now()) + 25200000).toISOString().slice(0, 19))']]],
  ['VS-HIEN-DONG-KHI-QUA-NULL', [[QC, "if (!q || typeof q !== 'object'", "if (!q) return { soTien: 0, hetHan: '2099-01-01T00:00:00' };\n  if (typeof q !== 'object'"]]],
  ['BV-DANG-XUAT-GIU-CO', [[L, 'export function xoaTatCa(k = kho) {\n  xoaDuLieu(k);', 'export function xoaTatCa(k = kho) {\n  const giu = docQuaBao(k); xoaDuLieu(k); if (giu) ghiQuaBao(k);']]],
  ['VS-TRU-SO-DU-KHI-HET-HAN', [[V, SO_DU, 'dinhDangGia(toi.dl.khach.so_du_vi - (toi.dl.khach.qua_chao_mung && !quaBayGio(toi.dl.khach) ? toi.dl.khach.qua_chao_mung.so_tien : 0))']]],
  // thêm
  ['BV-KHACH-KHAC-GIU-CO', [[L, 'KHOA_DIA_CHI_GIAO, KHOA_QUA_BAO];', 'KHOA_DIA_CHI_GIAO];']]],
  ['VS-LAM-TRON-LEN', [[QC, 'ngay: Math.floor(con / NGAY)', 'ngay: Math.round(con / NGAY)']]],
  ['VS-DUNG-MOC-CON-HAN', [[QC, 'if (con <= 0) return null;', 'if (con < 0) return null;']]],
  ['VS-NHAC-MOI-DON', [[T, 'gio.some((m) => laThe(m) || laNap(m)) && ', '']]],
];
const TRINH_DUYET = [
  ['BV-BANG-HIEN-MOI-LAN-MO', [[B, "ndHien('hien.vi.quaBao') && !docQuaBao()", "ndHien('hien.vi.quaBao') && (docQuaBao() || true)"]]],
  ['BV-THANH-TOAN-KHONG-NHAC', [[T, '{nhacQua && !khongBan &&', '{false && nhacQua && !khongBan &&']]],
  ['BV-BANG-KHONG-GHI-CO', [[B, 'useEffect(() => { if (q) ghiQuaBao(); }, [q]);', 'useEffect(() => { if (q && ghiQuaBao.length < 0) ghiQuaBao(); }, [q]);']]],
  ['VS-HIEN-DONG-KHI-HET-HAN-TREN-MAN', [[V, 'const id = setInterval(() => ve((x) => x + 1), 60000);', 'const id = setInterval(() => {}, 60000);']]],
];

const chayBai = (trinhDuyet) => spawnSync(process.execPath, ['cong_cu/thu_KHVI2.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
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
