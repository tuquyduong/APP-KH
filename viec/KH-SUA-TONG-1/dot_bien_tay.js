#!/usr/bin/env node
// Đột biến chạy tay cho KH-SUA-TONG-1 (việc chỉ đổi src/, không server/ client/src/ → không dot_bien.py — khuôn của KH-SUA-TONG-4): mỗi cái PHẢI làm cong_cu/thu_KHSUATONG1.js ĐỎ.
// Mỗi đột biến chạy HAI chế độ, in đúng chế độ bắt được:
//   "BẮT Ở CỔNG"        = đỏ khi KHONG_TRINH_DUYET=1 (đúng cách GitHub chạy — không có Chromium)
//   "CHỈ BẮT Ở CHROMIUM" = xanh ở cổng nhưng đỏ khi có Chromium (máy làm việc) — hành vi trên màn chỉ thử được bằng trình duyệt thật (CLAUDE.md §9)
//   "SÓT"                = xanh cả hai → bài thử phải sửa
// Đối chứng (không đột biến) phải XANH ở cả hai chế độ. Bản sao trong thư mục nháp; kho không bị sửa.
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. `--chi-cong` chỉ chạy chế độ cổng. `--ca-hai`: đột biến đã bắt ở cổng đo thêm bằng Chromium.
// Chạy: NODE_PATH=$(npm root -g) node viec/KH-SUA-TONG-1/dot_bien_tay.js [--chi-cong] [--ca-hai] → dòng cuối "BẮT Ở CỔNG n · CHỈ BẮT Ở CHROMIUM m · SÓT k".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-sua-tong-1-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html', 'viec/KH-THU-TONG-1']) { fs.mkdirSync(path.dirname(path.join(NHAP, d)), { recursive: true }); fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true }); }
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const TD = 'src/pages/TheoDoiDon.jsx', TT = 'src/pages/ThanhToan.jsx', DD = 'src/datDon.js', APP = 'src/App.jsx', DM = 'src/dungMenu.js', ML = 'src/menuLuu.js';
const DS = [
  // T-01 dòng giảm (Theo dõi đơn, hoa_don rỗng)
  ['BV-T01-BO-DONG-GIAM', [[TD, "            {don.giam > 0 && <div className=\"card the-tong\"><div className=\"summary-row discount\"><Chu k=\"td.giam\" /><span {...ndDau('td.tien')}>−{dinhDangGia(don.giam)}</span></div></div>}\n", '']]],
  ['VS-T01-GIAM-NHAN-CHU', [[DD, 'giam: so(d.giam) ? d.giam : null,', 'giam: d.giam != null ? d.giam : null,']]],
  ['VS-T01-GIAM-KHONG-TRU', [[TD, '−{dinhDangGia(don.giam)}', '{dinhDangGia(don.giam)}']]],
  // T-02 hết phiên có lời báo
  ['BV-T02-BO-LOI-BAO', [[APP, "const hetPhien = () => { datThongBao(nd('app.hetPhien')); donPhien(); };", 'const hetPhien = () => { donPhien(); };']]],
  ['VS-T02-VE-TRANG-CHU', [[APP, "const hetPhien = () => { datThongBao(nd('app.hetPhien')); donPhien(); };", "const hetPhien = () => { datThongBao(nd('app.hetPhien')); thay('/trangchu'); donPhien(); };"]]],
  ['VS-T02-DANG-XUAT-CUNG-BAO', [[APP, "datMaQua(''); thay('/trangchu'); donPhien(); };", "datMaQua(''); thay('/trangchu'); hetPhien(); };"]]],
  // T-03 món vừa hết ở Thanh toán
  ['BV-T03-BO-LOI-HET', [[TT, "      {hetMon && !monLoi && canhBao(nd('tt.hetMon', { mon: hetMon }), '', 'tt.hetMon')}\n", '']]],
  ['VS-T03-KHONG-NUT-VE-GIO', [[TT, ': (monLoi || !!hetMon) && <Chu k="tt.veGio"', ': monLoi && <Chu k="tt.veGio"']]],
  ['VS-T03-CHI-MON-KHONG-TEN', [[TT, "canhBao(nd('tt.hetMon', { mon: hetMon }), '', 'tt.hetMon')", "canhBao(nd('tt.hetMon', { mon: '' }), '', 'tt.hetMon')"]]],
  // T-04 hỏi lại trước khi huỷ (Theo dõi đơn + Thanh toán)
  ['BV-T04-TD-HUY-NGAY', [[TD, 'onClick={dangHuy ? undefined : () => datHoiHuy(true)}', 'onClick={dangHuy ? undefined : huy}']]],
  ['VS-T04-TD-KHONG-CUNG-HUY', [[TD, 'xoa={huy} huy={() => datHoiHuy(false)} />', 'xoa={huy} huy={huy} />']]],
  ['BV-T04-TT-HUY-NGAY', [[TT, 'onClick={dangHuy ? undefined : () => datHoiHuy(true)}', 'onClick={dangHuy ? undefined : huyDonCho}']]],
  ['VS-T04-TT-KHONG-CUNG-HUY', [[TT, 'xoa={huyDonCho} huy={() => datHoiHuy(false)} />', 'xoa={huyDonCho} huy={huyDonCho} />']]],
  // T-TB thẻ mời thông báo chỉ cho đơn App
  ['BV-TTB-BO-LOC-KENH', [[TD, '!motDong && !giao && donApp && <TheMoiThongBao', '!motDong && !giao && <TheMoiThongBao']]],
  ['VS-TTB-VANG-KENH-AN', [[TD, "const donApp = !!don && (!don.kenh || don.kenh === 'app');", "const donApp = !!don && don.kenh === 'app';"]]],
  // LM Menu tự làm mới
  ['BV-LM-BO-HIEN-LAI', [[DM, "    document.addEventListener('visibilitychange', khiHien);\n", '']]],
  ['BV-LM-BO-DONG-HO', [[DM, '    if (!dinhKy) return undefined;\n', '    return undefined;\n']]],
  ['VS-LM-GIONG-VAN-VE-LAI', [[DM, 'datTt((t) => (menuGiong(t.dl, dl) && !t.cu ? t :', 'datTt((t) => (false ? t :']]],
  ['VS-LM-LOI-NGAM-BAO-LOI', [[DM, '    }, () => { dangLay.current = false; });', '    }, (e) => { dangLay.current = false; datTt((t) => ({ ...t, ...chonMenu(e, null, null), dangTai: false })); });']]],
  ['VS-LM-DONG-HO-MOI-TRANG', [[DM, "const dinhKy = TRANG_LAM_MOI.includes(trang);", 'const dinhKy = true;']]],
  ['VS-LM-DONG-HO-10-PHUT', [[ML, 'export const GIAY_LAM_MOI_MENU = 60;', 'export const GIAY_LAM_MOI_MENU = 600;']]],
  ['VS-LM-CON-MOC-5-PHUT', [[DM, '    if (dangLay.current) return;\n', '    if (dangLay.current || menuConMoi(lanLay.current, Date.now())) return;\n']]],
];

const chayBai = (trinhDuyet) => spawnSync(process.execPath, ['cong_cu/thu_KHSUATONG1.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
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
    const them = process.argv.includes('--ca-hai') ? (() => { const c = vaChay(ten, sua, true); return c && c.status !== 0 ? `  · Chromium cũng bắt: ${dongCuoi(c)}` : '  · Chromium KHÔNG bắt (chỉ bắt bằng đọc nguồn)'; })() : '';
    console.log(`✓ BẮT Ở CỔNG         ${ten}  (${dongCuoi(a)})${them}`); continue;
  }
  if (chiCong) { chiTd++; console.log(`· xanh ở cổng (chưa đo Chromium) ${ten}`); continue; }
  const b = vaChay(ten, sua, true);
  if (b && b.status !== 0) { chiTd++; console.log(`✓ CHỈ BẮT Ở CHROMIUM ${ten}  (${dongCuoi(b)})`); } else { sot++; console.log(`✗ SÓT                ${ten}  (${b ? dongCuoi(b) : '?'})`); }
}
console.log(`BẮT Ở CỔNG ${cong} · CHỈ BẮT Ở CHROMIUM ${chiTd} · SÓT ${sot}`);
fs.rmSync(NHAP, { recursive: true, force: true });
process.exit(sot ? 1 : 0);
