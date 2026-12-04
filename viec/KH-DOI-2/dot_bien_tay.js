#!/usr/bin/env node
// Đột biến chạy tay cho KH-DOI-2 (việc chỉ đổi src/, không server/ client/src/ → không dot_bien.py — như KH-DOI-1): mỗi cái PHẢI làm cong_cu/thu_KHDOI2.js ĐỎ.
// Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (hàm thuần / đọc nguồn); nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet (cần Playwright).
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. Bản sao trong thư mục tạm; kho không bị sửa. Lượt ĐỐI CHỨNG (không đột biến) phải XANH trước.
// Chạy: node viec/KH-DOI-2/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-doi-2-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'package-lock.json', 'index.html', 'kiem_tra_truoc_khi_giao.js']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const KK = 'src/pages/KiemKhop.jsx', APP = 'src/App.jsx';
const Q = 'src/doiQua.js', A = 'src/api.js', ND = 'src/noiDung/nd/doiQua.js', DQ = 'src/pages/DoiQua.jsx', PQ = 'src/pages/PhieuQua.jsx';
const DS = [
  ['VS-TEN-CUA-CU', [[A, "export const layKhoQua = () => goi('GET', '/qua');", "export const layKhoQua = () => goi('GET', '/kho-qua');"]]],
  ['BV-BO-MA-BAM', [[A, '{ ma_bam: maBam }, MS_CHO_DAT_DON', '{}, MS_CHO_DAT_DON']]],
  ['VS-CON-DOI-PIN', [[A, '{ ma_bam: maBam }, MS_CHO_DAT_DON', "{ ma_bam: maBam, pin: '' }, MS_CHO_DAT_DON"]]],
  ['VS-TU-SO-DIEM-KHI-POS-GUI-DU-DIEM', [[Q, "nut: q.du_diem !== true ? 'thieu'", "nut: !(soNguyen(dl.diem) && dl.diem >= q.diem) ? 'thieu'"]]],
  ['VS-NUT-DOI-CHO-HIEN-VAT', [[Q, "q.loai === 'hien_vat' || q.doi_o === 'quay' ? 'quay' : 'doi'", "'doi'"]]],
  ['VS-HIEN-QR-PHIEU', [[PQ, "import '../giaoDien/doi_qua.css';", "import '../giaoDien/doi_qua.css';\nimport { VeQR } from './ManQR.jsx';"], [PQ, '<div className="dq-ph-ma" {...POS}>{p.ma}</div>', '<div className="dq-ph-ma" {...POS}>{p.ma}</div><div className="khung-qr"><VeQR noiDung={p.ma} /></div>']]],
  ['BV-KHONG-LAM-MOI-SAU-DOI', [[DQ, 'const layMoiSauDoi = () => [cuaDiem, cuaVoucher, cuaQuaDaDoi].forEach((c) => c.layMoi());', 'const layMoiSauDoi = () => {};']]],
  ['BV-DUNG-LAI-GET-DANG-BAY', [[DQ, 'forEach((c) => c.layMoi());', 'forEach((c) => c.lay());']]],
  ['BV-KIEMKHOP-THIEU-HAM-GOI-QUA', [[KK, ", 'GET /qua': layKhoQua, 'GET /qua-da-doi': layQuaDaDoi }", ' }']]],
  ['VS-CONG-TAC-MAC-DINH-BAT', [[ND, "loai: 'battat', macDinh: false }", "loai: 'battat', macDinh: true }"]]],
];
const TRINH_DUYET = [
  ['VS-MA-BAM-MOI-MOI-LAN-GUI-LAI', [[DQ, 'doiDiemApp(t.id, t.maBam)', 'doiDiemApp(t.id, taoKhoaGui())']]],
  ['BV-DA-DOI-ROI-LA-LOI', [[DQ, ".catch((e) => { if (e.code === 'DA_DOI_ROI') return DA_DOI; throw e; })", ".catch((e) => { if (e.code === 'DA_DOI_ROI_X') return DA_DOI; throw e; })"]]],
  ['VS-DONG-HOP-GIU-MA-BAM', [[DQ, 'datHop({ q, maBam: taoKhoaGui(), tok: docToken(), chu: docChu() })', 'datHop({ q, maBam: (globalThis.maBamCu ||= taoKhoaGui()), tok: docToken(), chu: docChu() })']]],
  ['VS-BAM-DOI-GUI-HAI-LAN', [[DQ, 'const guiDoi = khoaGui((', 'const guiDoi = (('], [DQ, 'const bam = () => { if (dang) return; datDang(true);', 'const bam = () => { datDang(true);'], [DQ, 'className="checkout-btn giua" disabled={dang} onClick={bam}', 'className="checkout-btn giua" onClick={bam}']]],
  ['VS-TU-TINH-DIEM-CON', [[DQ, '{ ...kq, ten: kq.ten || q.ten }', '{ ...kq, diemCon: soDiem - q.diem, ten: kq.ten || q.ten }']]],
  ['BV-HAI-TAB-GUI-BANG-PHIEN-LA', [[DQ, '!!t && docDoiPhien() === doi && (t === tok || (!!chu && docChu() === chu))', 'true']]],
  ['VS-SO-PHIEN-THO-CHAN-GIA-HAN', [[DQ, '!!t && docDoiPhien() === doi && (t === tok || (!!chu && docChu() === chu))', '!!t && t === tok']]],
  ['BV-BO-DOI-PHIEN', [[DQ, '!!t && docDoiPhien() === doi && ', '!!t && ']]],
  ['VS-CHU-RONG-COI-LA-CUNG', [[DQ, '(!!chu && docChu() === chu)', '(docChu() === chu)']]],
  ['VS-BO-SO-DAU-VET-KHACH', [[DQ, '(!!chu && docChu() === chu)', 'true']]],
  ['BV-401-QUA-GIU-PHIEN', [[A, 'if (res.status === 401 && token) {', "if (res.status === 401 && token && duong !== '/qua') {"]]],
  ['VS-LOI-KHONG-DUNG-DANH-MUC', [[DQ, 'LOI_APP.includes(e.code) ? nd(`dq.loi.${e.code}`) : e.message', 'e.message']]],
  ['BV-DOI-TAI-QUAY-KHONG-DI-MA-THANH-VIEN', [[APP, 'moQR={moQR} />}', 'moQR={() => {}} />}']]],
  ['VS-HIEN-VAT-CO-HOP-DOI', [[DQ, "if (q.nut === 'doi') doi(q); else if (q.nut === 'quay') quay();", 'doi(q);']]],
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
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHDOI2.js'], { cwd: NHAP, encoding: 'utf8', timeout: 900000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  for (const [g, v] of goc) fs.writeFileSync(g, v);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  const bat = r.status !== 0;
  if (!sua.length) console.log(`${bat ? '✗ ĐỎ  ' : '✓ XANH'} ${ten}  (${dong})`);
  else console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dong})`);
  return bat;
}

const coTD = process.argv.includes('--trinh-duyet');
if (chay('ĐỐI CHỨNG (không đột biến)', [], coTD)) { console.log('ĐỐI CHỨNG ĐỎ — sửa bài thử / bản sao trước'); process.exit(1); }
let sot = 0;
for (const [ten, sua] of DS) if (!chay(ten, sua, false)) sot++;
if (coTD) {
  for (const [ten, sua] of TRINH_DUYET) if (!chay(ten, sua, true)) sot++;
} else console.log(`(bỏ ${TRINH_DUYET.length} đột biến trình duyệt — chạy kèm --trinh-duyet)`);
fs.rmSync(NHAP, { recursive: true, force: true });
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
