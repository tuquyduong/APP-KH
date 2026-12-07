#!/usr/bin/env node
// Đột biến chạy tay cho KH-HD-43 (việc chỉ đổi src/, không server/ client/src/ → không dot_bien.py — như KH-VI-2b): mỗi cái PHẢI làm cong_cu/thu_KHHD43.js ĐỎ.
//   "BẮT Ở CỔNG"        = đỏ khi KHONG_TRINH_DUYET=1 (đúng cách GitHub chạy — không có Chromium)
//   "CHỈ BẮT Ở CHROMIUM" = xanh ở cổng nhưng đỏ khi có Chromium (phần vẽ màn chỉ thử được bằng trình duyệt thật — CLAUDE.md §9)
//   "SÓT"                = xanh cả hai → bài thử phải sửa
// Đối chứng (không đột biến) phải XANH ở cả hai chế độ. Bản chép trong thư mục nháp; kho không bị sửa. Mỗi đột biến: [tên, [[tệp, từ, thành], …]].
// Chạy: NODE_PATH=$(npm root -g) node viec/KH-HD-43/dot_bien_tay.js [--chi-cong] [--chi=<TÊN>] → dòng cuối "BẮT Ở CỔNG n · CHỈ BẮT Ở CHROMIUM m · SÓT k".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-hd-43-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html', 'kiem_tra_truoc_khi_giao.js', 'viec/KH-THU-TONG-1']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const ML = 'src/menuLoc.js', MO = 'src/components/MonO.jsx', ME = 'src/pages/Menu.jsx', TH = 'src/theHoiVien.js', TV = 'src/components/TheHoiVien.jsx',
  VI = 'src/pages/ViTien.jsx', DQ = 'src/pages/DoiQua.jsx', API = 'src/api.js', LH = 'src/noiDung/lienHe.js', HT = 'src/pages/HoTro.jsx', APP = 'src/App.jsx', KT = 'kiem_tra_truoc_khi_giao.js',
  CT = 'src/kiemKhop/canTuPos.js', NTK = 'src/noiDung/nd/taiKhoan.js', CSS = 'src/giaoDien/anh_pos.css';
const DS = [
  // A1 — ảnh nhóm, thứ tự, một hàm ảnh
  ['BV-O-NHOM-KHONG-ANH', [[ME, 'anh: anh.nhom.get(id) }', "anh: '' }"]]],
  ['BV-TIEU-DE-NHOM-KHONG-ANH', [[ME, '<HinhO o={{ ic: bieuTuongNhom(ten).ic, anh: anh.nhom.get(khoa) }} s={22} />', '<HinhO o={{ ic: bieuTuongNhom(ten).ic }} s={22} />']]],
  ['VS-ANH-NHOM-KHONG-KIEM-DANG', [[ML, 'nhom.set(ma, duongAnhMon(n, goc));', "nhom.set(ma, typeof n.anh === 'string' ? n.anh : '');"]]],
  ['VS-NHOM-DS-THU-TU-THANG', [[ML, 'm && Number.isFinite(m.nhom_thu_tu) ? m.nhom_thu_tu : (bangThuTu && bangThuTu.get(maNhom(m))) ?? 9999', '(bangThuTu && bangThuTu.get(maNhom(m))) ?? (m && Number.isFinite(m.nhom_thu_tu) ? m.nhom_thu_tu : 9999)']]],
  ['VS-MA-TRUNG-DONG-SAU-THANG', [[ML, 'if (!ma || nhom.has(ma)) continue;', 'if (!ma) continue;']]],
  ['BV-ANH-LOI-KHONG-VE-BIEU-TUONG', [[MO, "const anh = duong && !ANH_HONG.has(duong) ? duong : '';", "const anh = duong || '';"]]],
  ['VS-ANH-NHOM-KHONG-DAU-ND', [[ME, "const ANH_NHOM = ndDau('menu.nhom.anh');", "const ANH_NHOM = ndDau('menu.nhom');"]]],
  // A2 — ô cố định
  ['BV-O-TAT-CA-KHONG-ANH', [[ME, "ten: nd('menu.tatCa'), anh: anh.tatCa }", "ten: nd('menu.tatCa') }"]]],
  ['VS-O-NAP-LAY-ANH-THE', [[ME, "khoa: 'menu.nap.ten', anh: anh.nap }", "khoa: 'menu.nap.ten', anh: anh.the }"]]],
  ['VS-O-CO-DINH-SAI-TRUONG', [[ML, "tatCa: co('tat_ca')", "tatCa: co('tatCa')"]]],
  // A3 — thẻ hạng
  ['BV-THE-KHONG-ANH', [[TV, 'dungAnhPos(anhHang(hang, dungGia().dsHang))', "dungAnhPos('')"]]],
  ['BV-THE-KHONG-TIM-THEO-ID', [[TH, '(hang.id != null && ds.find((x) => x.id === hang.id)) || ', '']]],
  ['VS-THE-LOI-GIU-LOP-ANH', [[TV, "const lopAnh = anh ? ' co-anh' : '';", "const lopAnh = anhHang(hang, dungGia().dsHang) ? ' co-anh' : '';"]]],
  ['VS-THE-LUON-CO-ANH', [[TV, "const lopAnh = anh ? ' co-anh' : '';", "const lopAnh = ' co-anh';"]]],
  ['VS-ANH-DE-LEN-CHU', [[CSS, 'display:block;z-index:0;pointer-events:none}', 'display:block;z-index:3;pointer-events:none}']]],
  ['VS-ANH-THE-MEO', [[CSS, '.thv-anh{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;', '.thv-anh{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;']]],
  // A4 — gói nạp, quà
  ['BV-VI-GOI-KHONG-ANH', [[VI, "<AnhPos duong={anhTheoMa(goc, 'ma', x.ma)} lop=\"vt-goi-anh\" dau={ndDau('vt.goi.anh')} />", '']]],
  ['BV-MENU-GOI-KHONG-ANH', [[ME, "<AnhPos duong={anhTheoMa(goiPos && goiPos.data, 'ma', g.ma)} lop=\"vt-goi-anh\" dau={ndDau('vt.goi.anh')} />", '']]],
  ['VS-QUA-TIM-THEO-MA', [[DQ, "anhTheoMa(dl.data, 'id', q.id)", "anhTheoMa(dl.data, 'ma', q.id)"]]],
  ['VS-GOI-ANH-HET-CHO', [[ML, 'return duongAnhMon(Array.isArray(ds) ? ds.find((x) => x && x[truong] === gt) : null, goc);', 'return duongAnhMon(Array.isArray(ds) ? ds.find((x) => x && x.anh) : null, goc);']]],
  // A5 — thông tin quán
  ['VS-ADMIN-THANG-POS', [[LH, "get dienThoai() { return tuPos('dienThoai') || nd('ht.dienThoai').trim(); },", "get dienThoai() { return nd('ht.dienThoai').trim() || tuPos('dienThoai'); },"], [LH, "get diaChi() { return tuPos('diaChi') || nd('ht.diaChi').trim(); },", "get diaChi() { return nd('ht.diaChi').trim() || tuPos('diaChi'); },"]]],
  ['VS-QUAN-GUI-TOKEN', [[API, "'/gift-card', '/quan'];", "'/gift-card'];"]]],
  ['BV-KHONG-NAP-QUAN-KHI-MO', [[APP, 'useEffect(() => { napQuan(); }, []);', '']]],
  ['BV-KHONG-LUU-MAY', [[LH, 'try { k().setItem(KHOA_QUAN,', 'try { if (0) k().setItem(KHOA_QUAN,']]],
  ['VS-LOI-XOA-BAN-DANG-CO', [[LH, '  }, () => {});', '  }, () => { khoQuan.dat(null); });']]],
  ['VS-HO-TRO-KHONG-KHOA', [[HT, "{...(h.pos ? ndDau('ht.pos') : ndDau(h.so))}", '{...ndDau(h.so)}']]],
  ['BV-HO-TRO-KHONG-NGHE-QUAN', [[HT, '  dungQuan(); // vẽ lại khi /quan về\n', '']]],
  ['VS-DOC-QUAN-KHONG-CAT', [[LH, "const chu = (x) => (typeof x === 'string' ? x.trim() : '');", "const chu = (x) => (typeof x === 'string' ? x : '');"]]],
  // A6
  ['BV-DA-HEN-RONG', [[KT, "const DA_HEN_POS = ['GET /quan'];", 'const DA_HEN_POS = [];']]],
  ['BV-CAN-TU-POS-KHONG-QUAN', [[CT, "  { ma: 'quan',", "  { ma: 'quan_x', viec_pos_cu: 1,"], [CT, "cua: 'GET /quan', token: false,", "cua: 'GET /quan-x', token: false,"]]],
  // A7
  ['BV-KHONG-MUC-HT-POS', [[NTK, "  { khoa: 'ht.pos', man: 'Hỗ trợ',", "  { khoa: 'ht.posx', man: 'Hỗ trợ',"], [HT, "ndDau('ht.pos')", "ndDau('ht.posx')"]]],
  ['VS-MUC-ANH-THE-SUA-DUOC', [[TV, "{...ndDau('the.thv.anh')}", "{...ndDau('the.thv.hoiVien')}"]]],
];

const chayBai = (trinhDuyet) => spawnSync(process.execPath, ['cong_cu/thu_KHHD43.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
const dongCuoi = (r) => (r.stdout || '').trim().split('\n').pop() || '';

function vaChay(sua, trinhDuyet) {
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
const chi = (process.argv.find((x) => x.startsWith('--chi=')) || '').slice(6); // --chi=<TÊN>: chỉ chạy một đột biến (đo lại sau khi sửa bài thử)
const dcCong = chayBai(false), dcTd = chiCong ? null : chayBai(true);
console.log(`${dcCong.status === 0 ? '✓ ĐỐI CHỨNG XANH (cổng)' : '✗ ĐỐI CHỨNG ĐỎ (cổng)'}  (${dongCuoi(dcCong)})`);
if (dcTd) console.log(`${dcTd.status === 0 ? '✓ ĐỐI CHỨNG XANH (Chromium)' : '✗ ĐỐI CHỨNG ĐỎ (Chromium)'}  (${dongCuoi(dcTd)})`);
let cong = 0, chiTd = 0, sot = (dcCong.status === 0 ? 0 : 1) + (dcTd && dcTd.status !== 0 ? 1 : 0);
for (const [ten, sua] of DS.filter(([t]) => !chi || t === chi)) {
  const a = vaChay(sua, false);
  if (!a) { console.log(`? KHÔNG TÌM THẤY CHỖ VÁ ${ten}`); sot++; continue; }
  if (a.status !== 0) { cong++; console.log(`✓ BẮT Ở CỔNG         ${ten}  (${dongCuoi(a)})`); continue; }
  if (chiCong) { chiTd++; console.log(`· xanh ở cổng (chưa đo Chromium) ${ten}`); continue; }
  const b = vaChay(sua, true);
  if (b && b.status !== 0) { chiTd++; console.log(`✓ CHỈ BẮT Ở CHROMIUM ${ten}  (${dongCuoi(b)})`); } else { sot++; console.log(`✗ SÓT                ${ten}  (${b ? dongCuoi(b) : '?'})`); }
}
console.log(`BẮT Ở CỔNG ${cong} · CHỈ BẮT Ở CHROMIUM ${chiTd} · SÓT ${sot}`);
fs.rmSync(NHAP, { recursive: true, force: true }); // node_modules chỉ là liên kết — rmSync gỡ liên kết, không xoá thư viện thật
process.exit(sot ? 1 : 0);
