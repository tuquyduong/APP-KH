#!/usr/bin/env node
// THỬ KH-CT-DON — Chi tiết đơn GỌN (thư POS 20.12, chủ quán duyệt thiết kế 3 màn: đơn quầy tiền mặt · đơn App giao hàng · đơn có hoàn tiền).
// Phần 1: hàm thuần src/hoaDon.js (chiaDonGon, cachTra, kenhDon) + nguồn + danh mục /admin. Phần 2: App thật trong Chromium (POS giả, DỮ LIỆU MẪU — không phải số thật).
// Chạy: node cong_cu/thu_KHCTDON.js → dòng cuối "n đạt · m hỏng". KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng).
// LUU_ANH_DIR=<thư mục> → lưu ảnh 3 màn ở 360 / 390 / 430.
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const doc = (f) => fs.readFileSync(path.join(GOC, f), 'utf8');
const L = (loai, trai = '', phai = '', o = {}) => ({ loai, trai, phai, dam: false, gach: '', ghi_chu: '', ...o });

// Tờ mẫu như máy chủ dựng (hợp đồng v7 + v59): đơn quầy trả tiền mặt có làm tròn, khách có tài khoản.
const TO_QUAY = [
  L('ten_quan', 'TỨ QUÝ ĐƯỜNG', '', { dam: true }), L('dia_chi', '1 Đường Mẫu'), L('so_bill', 'SỐ BILL', 'HD0001'), L('nhan', 'Tại quầy'), L('gio', '19/12/2026 14:32', 'NV Mẫu'),
  L('khach', 'Khách:', 'Khách Mẫu'),
  L('mon', '1 x Trà nhuận nhan (L)', '30.000đ', { ghi_chu: 'ít đường' }), L('mon', '+ Thạch hàm hương x1', '5.000đ'), L('mon', '1 x Hoa quả tươi thập cẩm ×1,5', '15.000đ'),
  L('gia_goc', 'Tổng tiền hàng', '50.000đ'), L('giam_hang', 'Ưu đãi hạng Vàng', '-2.400đ'), L('tong', 'TỔNG CỘNG', '47.600đ', { dam: true }),
  L('lam_tron', 'Làm tròn (tiền mặt)', '+400đ'), L('phai_tra', 'THANH TOÁN', '48.000đ', { dam: true }),
  L('tieu_de', 'THANH TOÁN'), L('tm', 'Tiền mặt', '48.000đ'), L('dua_tra', 'Khách đưa', '50.000đ'), L('ma_gd', 'Mã GD', 'FT0000MAU'),
  L('tien_le_vi', 'Tiền lẻ cộng vào ví', '+400đ'), L('so_du_vi', 'Số dư ví sau đơn', '120.400đ'),
  L('tieu_de', 'ĐIỂM THƯỞNG'), L('diem_truoc', 'Điểm trước', '100'), L('diem_cong', 'Điểm cộng', '+4'), L('diem_co', 'Điểm hiện có', '104'),
  L('chan', 'Cảm ơn quý khách!'), L('chan', 'Cần in lại hoá đơn? Báo quầy mã đơn HD0001.'),
];
const TO_APP = [
  L('so_bill', 'SỐ BILL', 'APP0015'), L('gio', '19/12/2026 19:05', ''),
  L('mon', '2 x An Mi Lộ', '50.000đ', { gach: '100.000đ' }), L('mon', '1 x Trà nhuận nhan', '25.000đ', { ghi_chu: 'không đá' }),
  L('gia_goc', 'Tổng tiền hàng', '75.000đ'), L('phi_giao', 'Phí giao', '18.000đ'), L('voucher', 'Voucher giảm phí giao', '-10.000đ'), L('tong', 'TỔNG CỘNG', '83.000đ', { dam: true }),
  L('tieu_de', 'THANH TOÁN'), L('tu_tk', 'Trả từ tài khoản', '20.000đ'), L('ck', 'Chuyển khoản', '63.000đ'), L('chan', 'Cảm ơn quý khách!'),
];
const TO_HOAN = [
  L('canh_bao', 'ĐƠN ĐÃ HOÀN MỘT PHẦN'), L('so_bill', 'SỐ BILL', 'HD0007'),
  L('mon', '1 x Canh hầm dưỡng nhan', '50.000đ'), L('mon', '1 x Trà nhuận nhan', '25.000đ'), L('tong', 'TỔNG CỘNG', '75.000đ', { dam: true }),
  L('tieu_de', 'THANH TOÁN'), L('ck', 'Chuyển khoản (QR)', '75.000đ'), L('diem_cong', 'Điểm cộng', '+7'),
];
const TO_LA = [L('mon', '1 x Trà nhuận nhan', '25.000đ', { gach: '30.000đ' }), L('tong', 'TỔNG CỘNG', '25.000đ', { dam: true }), L('loai_la_moi', 'Dòng lạ của POS', 'giữ')];
const GIAY = ['Làm tròn', 'TỔNG CỘNG', 'Tổng tiền hàng', 'THANH TOÁN', 'TỨ QUÝ ĐƯỜNG', '1 Đường Mẫu', 'SỐ BILL', 'NV Mẫu', 'Khách Mẫu', 'Khách đưa', 'Mã GD', 'FT0000MAU', 'Số dư ví sau đơn', 'Điểm trước', 'Điểm hiện có', 'Cảm ơn quý khách', 'Cần in lại', 'Báo quầy'];

(async () => {
  console.log('Phần 1 — hàm thuần src/hoaDon.js');
  const h = await nap('src/hoaDon.js');
  const ok = typeof h.chiaDonGon === 'function' && typeof h.cachTra === 'function' && typeof h.kenhDon === 'function';
  k('A0 có chiaDonGon / cachTra / kenhDon', ok);
  if (ok) {
    const q = h.chiaDonGon({ hoa_don: TO_QUAY });
    const loai = (ds) => ds.map((d) => d.loai).join(',');
    k('A1 khối Món = 3 dòng mon (ly · topping · ly) đúng thứ tự, giữ ghi chú', loai(q.mon) === 'mon,mon,mon' && q.mon[0].ghiChu === 'ít đường', loai(q.mon));
    k('A1 khối Thanh toán = tiền + cách trả + tiền lẻ, đúng thứ tự POS (bỏ "THANH TOÁN" + "Làm tròn" — chủ quán 24.12 theo thiết kế)', loai(q.tien) === 'gia_goc,giam_hang,tong,tm,tien_le_vi', loai(q.tien));
    k('A1 khối Điểm = chỉ điểm của đơn này (bỏ điểm trước / hiện có)', loai(q.diem) === 'diem_cong', loai(q.diem));
    const tatCa = [...q.mon, ...q.tien, ...q.diem];
    k('A2 bỏ mọi phần chỉ dành cho tờ giấy (quán, số bill, giờ, khách, tiêu đề, chân, Mã GD, khách đưa, số dư)',
      !tatCa.some((d) => ['ten_quan', 'dia_chi', 'so_bill', 'nhan', 'gio', 'khach', 'tieu_de', 'chan', 'phai_tra', 'lam_tron', 'canh_bao', 'ma_gd', 'dua_tra', 'so_du_vi', 'diem_truoc', 'diem_co'].includes(d.loai)), loai(tatCa));
    k('A2 không còn câu "Cần in lại hoá đơn? Báo quầy…" (chủ quán 20.12)', !tatCa.some((d) => /in lại|Báo quầy/.test(d.trai)));
    const hn = h.chiaDonGon({ hoa_don: TO_HOAN });
    k('A3 hộp cảnh báo của POS bỏ (chủ quán 24.12 theo thiết kế); loại lạ vẫn vẽ ở Thanh toán (hợp đồng v6)', !('canhBao' in hn) && ![...hn.mon, ...hn.tien, ...hn.diem].some((d) => d.loai === 'canh_bao') && h.chiaDonGon({ hoa_don: TO_LA }).tien.some((d) => d.loai === 'loai_la_moi'));
    k('A3 không chữ / số nào bị đổi (App không tính)', q.tien[2].phai === '47.600đ' && q.tien[3].phai === '48.000đ' && q.mon[2].phai === '15.000đ');
    // Danh sách TRẮNG (soát vòng 1): mọi dòng khách CẦN phải còn, đúng khối
    const PHAI_GIU = { mon: ['mon', 'the'], tien: ['gia_goc', 'uu_dai_dot', 'giam_hang', 'giam_flash', 'giam_ma', 'voucher', 'phi_giao', 'ma_ahamove', 'giam_ship', 'tong', 'tu_tk', 'tu_tk_me', 'ck', 'tm', 'tien_le_vi', 'tien_thua'],
      diem: ['diem_doi', 'diem_cong'] };
    for (const [kh, ls] of Object.entries(PHAI_GIU)) for (const l of ls) {
      const r = h.chiaDonGon({ hoa_don: [L(l, `Dòng ${l}`, '1đ')] });
      k(`A7 giữ dòng ${l} ở khối ${kh}`, r[kh].length === 1 && r[kh][0].trai === `Dòng ${l}`, JSON.stringify(r));
    }
    const rong = h.chiaDonGon({ hoa_don: [] });
    k('A4 không có tờ → ba khối rỗng', ['mon', 'tien', 'diem'].every((x) => Array.isArray(rong[x]) && rong[x].length === 0) && h.chiaDonGon(null).mon.length === 0);
    k('A4 tờ chỉ có ghi_no → rỗng (App không bao giờ hiện nợ)', h.chiaDonGon({ hoa_don: [L('ghi_no', 'Ghi nợ', '5.000đ')] }).tien.length === 0);
    const t = h.cachTra({ tra: [{ cach: 'tai_khoan', so_tien: 20000 }, { cach: 'chuyen_khoan', so_tien: 63000 }, { cach: 'ghi_no', so_tien: 5000 }, { cach: 'tien_mat', so_tien: 0 },
      { cach: 'tien_mat', so_tien: '9000' }, { cach: 'tien_mat', so_tien: 1.5 }, null, { cach: 'tai_khoan_me', so_tien: 7000 }] });
    k('A5 cachTra: giữ cách biết tên + số nguyên > 0, đúng thứ tự; bỏ ghi_no / 0 / chuỗi / lẻ / rác', JSON.stringify(t) === JSON.stringify([{ cach: 'tai_khoan', soTien: 20000 }, { cach: 'chuyen_khoan', soTien: 63000 }, { cach: 'tai_khoan_me', soTien: 7000 }]), JSON.stringify(t));
    k('A5 cachTra: thiếu / sai kiểu → []', h.cachTra({}).length === 0 && h.cachTra({ tra: 'x' }).length === 0 && h.cachTra(null).length === 0);
    k('A6 kenhDon: app / quay / chữ lạ giữ nguyên / thiếu → ""', h.kenhDon({ kenh: 'app' }) === 'app' && h.kenhDon({ kenh: ' grab ' }) === 'grab' && h.kenhDon({}) === '' && h.kenhDon(null) === '');
  }

  console.log('Phần 1b — nguồn + danh mục /admin');
  const don = doc('src/pages/Don.jsx'), css = doc('src/giaoDien/chi_tiet_don.css'), demo = doc('thiet_ke/app_kh_demo.html');
  const ct = (/export function ChiTietDon[\s\S]*?\n\}/.exec(don) || [''])[0], gon = (/function DonGon[\s\S]*?\n\}/.exec(don) || [''])[0];
  k('B1 Chi tiết đơn KHÔNG còn vẽ nguyên tờ giấy (không HoaDonKhach)', !!gon && !/HoaDonKhach/.test(ct + gon) && /chiaDonGon\(don\)/.test(gon));
  k('B1 năm khối có tiêu đề, thứ tự THEO THIẾT KẾ duyệt: Món · Thanh toán · Quán đã hoàn (màn 3) · Điểm · Giao tới (màn 2)', ['dh.ct.mon', 'dh.ct.thanhToan', 'dh.ct.hoan', 'dh.ct.diem', 'dh.ct.giaoToi'].every((x, i, a) => gon.indexOf(`"${x}"`) > (i ? gon.indexOf(`"${a[i - 1]}"`) : -1)));
  k('B2 dòng dưới tên màn: ngày · kênh (+ Giao hàng), mỗi phần gắn khoá', /phu=\{don && phanDuoiTen\(don\)\.length > 0 \? phanDuoiTen\(don\) : ''\}/.test(ct) && /<span \{\.\.\.ndDau\('dh\.so'\)\}>/.test(don) && /<span \{\.\.\.ndDau\('dh\.kenh'\)\}>/.test(don) && /<span \{\.\.\.ndDau\(KHOA_KENH\[kenh\]\)\}>/.test(don));
  k('B2 năm công tắc ẩn / hiện khối đúng khoá', ['"dh.ct.mon" hien="hien.don.ct.mon"', '"dh.ct.thanhToan" hien="hien.don.ct.thanhToan"', '"dh.ct.diem" hien="hien.don.ct.diem"', '"dh.ct.hoan" hien="hien.don.hoanNgoai"', '"dh.ct.giaoToi" hien="hien.don.ct.giao"'].every((x) => gon.includes(x)));
  k('B3 App không tự cộng trừ (không Number / parse / reduce / phép trừ tiền trong Don.jsx, hoaDon.js)', !/parseInt|parseFloat|Number\(|\.reduce\(|da_tra\s*-/.test(don + doc('src/hoaDon.js')));
  const kiem = doc('kiem_tra_truoc_khi_giao.js');
  const duyet = (m) => new RegExp(`gia_tri: '${m}', tep: \\[[^\\]]*'src/giaoDien/chi_tiet_don\\.css'`, 'i').test(kiem);
  const mauLa = (css.match(/#[0-9a-fA-F]{3,8}\b/g) || []).filter((m) => !demo.toLowerCase().includes(m.toLowerCase()) && !duyet(m));
  k('B4 CSS nạp ở Don.jsx; màu ngoài demo đều có trong DUYET_NGOAI_DEMO cho chi_tiet_don.css (chủ quán 24.12, KH-CT-DON-2)', /import '\.\.\/giaoDien\/chi_tiet_don\.css'/.test(don) && mauLa.length === 0, mauLa.join(' '));
  k('B4 đầu màn đỏ đậm của thiết kế', /#orderdetail \.topbar\{[^}]*background:#8a1c1c/.test(css));
  let DM = null;
  try { DM = await nap('src/noiDung/nd/index.js'); } catch (e) { k('B5 nạp danh mục', false, e.message); }
  if (DM) {
    const ds = DM.DANH_MUC || [];
    const KHOA = ['dh.ct.kenh.app', 'dh.ct.kenh.quay', 'dh.ct.kenh.giao', 'dh.nhan.daGiao', 'dh.nhan.hoan', 'dh.ct.mon', 'dh.ct.thanhToan', 'dh.ct.diem', 'dh.ct.hoan', 'dh.ct.hoan.tien_mat',
      'dh.ct.hoan.chuyen_khoan', 'dh.ct.hoan.so', 'dh.ct.giaoToi', 'dh.ct.giam', 'dh.ct.tienMon', 'dh.ct.tienLe', 'dh.ct.top', 'dh.ct.diem.so', 'dh.ct.tra.tai_khoan', 'dh.ct.tra.tai_khoan_me', 'dh.ct.tra.chuyen_khoan', 'dh.ct.tra.tien_mat',
      'hien.don.ct.mon', 'hien.don.ct.thanhToan', 'hien.don.ct.diem', 'hien.don.ct.giao', 'dh.diaChi', 'dh.kenh', 'dh.ngayHoan', 'dh.ct.co', 'dh.ct.coGhi', 'dh.ct.ghi', 'dh.ct.heSo'];
    const thieu = KHOA.filter((x) => !ds.some((m) => m.khoa === x && m.man === 'Đơn hàng'));
    k('B5 mọi chữ / khối mới là mục danh mục nhóm "Đơn hàng" (sửa / ẩn được ở /admin)', thieu.length === 0, thieu.join(', '));
    k('B5 mọi khoá mới đều được màn dùng (không mục thừa)', KHOA.filter((x) => !x.startsWith('hien.')).every((x) => don.includes(`'${x}'`) || don.includes(`"${x}"`)), KHOA.filter((x) => !don.includes(x)).join(', '));
    k('B5 công tắc khối mới bật sẵn', KHOA.filter((x) => x.startsWith('hien.')).every((x) => ds.find((m) => m.khoa === x).macDinh === true));
  }

  // Hàm thuần (chạy cả trên GitHub — không cần trình duyệt)
  const HD = await nap('src/hoaDon.js');
  const MN = [{ ma: 'T1', ten: 'Trà nhuận nhan', co: [{ ma: 'thuong', ten: 'Thường', ten_ngan: 'M' }, { ma: 'lon', ten: 'Lớn', ten_ngan: 'L' }, { ma: 'vua', ten: 'Vừa', ten_ngan: null }] }];
  const tv = (ten, co, ma = 'T1', ds = MN) => JSON.stringify(HD.tenVaCo({ ma, ten, co }, ds));
  k('B6 tenVaCo: tên POS đúng "tên menu (tên ngắn)" → tách "Trà nhuận nhan" + "Lớn"; cỡ gốc "(M)" → "Thường"; cỡ không tên ngắn → tên trơn',
    tv('Trà nhuận nhan (L)', 'lon') === JSON.stringify({ ten: 'Trà nhuận nhan', co: 'Lớn' }) && tv('Trà nhuận nhan (M)', 'thuong') === JSON.stringify({ ten: 'Trà nhuận nhan', co: 'Thường' })
      && tv('Trà nhuận nhan', 'vua') === JSON.stringify({ ten: 'Trà nhuận nhan', co: 'Vừa' }));
  k('B6 tenVaCo: quán đã đổi tên món / tên cỡ, cỡ đã ẩn, món không còn trong menu, menu lỗi → tên POS nguyên văn (khớp bill), không dòng cỡ',
    [tv('Trà sen (L)', 'lon'), tv('Trà nhuận nhan (XL)', 'lon'), tv('Trà nhuận nhan (S)', 'nho'), tv('Trà nhuận nhan (L)', 'lon', 'T9'), tv('Trà nhuận nhan (L)', 'lon', 'T1', null)]
      .every((x, i) => x === JSON.stringify({ ten: ['Trà sen (L)', 'Trà nhuận nhan (XL)', 'Trà nhuận nhan (S)', 'Trà nhuận nhan (L)', 'Trà nhuận nhan (L)'][i], co: '' })));
  k('B7 dòng "diem_thu_hoi" (POS thư 25.12) thuộc khối Điểm — không lọt vào Thanh toán như dòng tiền', HD.nhomHoaDon('diem_thu_hoi') === 'diem'
    && JSON.stringify(HD.chiaDonGon({ hoa_don: [{ loai: 'tong', trai: 'TỔNG CỘNG', phai: '45.000đ' }, { loai: 'diem_cong', trai: 'Cộng đơn này', phai: '+3' }, { loai: 'diem_thu_hoi', trai: 'Điểm quán thu lại', phai: '-12', ghi_chu: 'Đã trừ trong điểm của đơn này' }, { loai: 'diem_co', trai: 'Điểm hiện có', phai: '1.241' }] }).diem.map((d) => d.loai)) === JSON.stringify(['diem_cong', 'diem_thu_hoi']));
  k('B6 heSoDong: chỉ số > 1 (1,5 → 1,5); 1, 0, âm, chuỗi "1.5", NaN, thiếu → null (không hiện "nhân 1 lần")',
    HD.heSoDong({ he_so_diem: 1.5 }) === 1.5 && HD.heSoDong({ he_so_diem: 2 }) === 2 && [1, 0, -2, '1.5', NaN, Infinity, undefined, null].every((v) => HD.heSoDong({ he_so_diem: v }) === null) && HD.heSoDong(null) === null);
  k('B6 dòng cỡ / ghi chú / nhân điểm của món gắn khoá (data-nd) — Chế độ sửa thấy',
    /ndDau\(m\.loai === 'the' \? 'hd\.dong' : co && ghi \? 'dh\.ct\.coGhi' : co \? 'dh\.ct\.co' : 'dh\.ct\.ghi'\)/.test(don) && /ndDau\('dh\.ct\.heSo'\)/.test(don));

  console.log('Phần 2 — App thật trong Chromium (dữ liệu mẫu)');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw);
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const esbuild = require('esbuild');
  const goi = (await esbuild.build({
    stdin: { contents: `import './main.jsx';`, resolveDir: path.join(GOC, 'src'), loader: 'jsx' },
    bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  })).outputFiles[0].text;
  const cssTron = (f) => doc(f).replace(/@import\s+'\.\/([^']+)';/g, (_, t) => cssTron(path.posix.join(path.posix.dirname(f), t)));
  const css = [...doc('src/main.jsx').matchAll(/import '\.\/(giaoDien\/[^']+\.css)'/g)].map((m) => cssTron('src/' + m[1])).join('\n') + '\n' + doc('src/giaoDien/hoa_don.css') + '\n' + doc('src/giaoDien/chi_tiet_don.css');
  const HTML = doc('index.html').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>').replace('</head>', `<style>${css}</style></head>`);
  const URL0 = 'http://kh.test';
  const anhDir = process.env.LUU_ANH_DIR || '';
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const MON = [{ ma: 'T1', ten: 'Trà nhuận nhan (L)', co: 'lon', so_luong: 1, don_gia: 30000, thanh_tien: 30000, ghi_chu: 'ít đường', topping: [{ ma: 'TH', ten: 'Thạch hàm hương', so_phan: 1, don_gia: 5000, thanh_tien: 5000 }] }, { ma: 'T2', ten: 'Hoa quả tươi thập cẩm', co: null, so_luong: 1, don_gia: 15000, thanh_tien: 15000, he_so_diem: 1.5, ghi_chu: null }];
  const MONM = (ma, ten, gia, them = {}) => ({ ma, ten, nhom: 'tra', nhom_ten: 'Trà', nhom_thu_tu: 1, gia, con_hang: true, ton_cu: false, ton_luc: null, gia_hang: [], nhu_cau: [], the_chat: [], mo_ta: null,
    cong_dung: null, thanh_phan: null, anh: null, gioi_thieu: null, youtube: null, moi: false, nhan: [], ghi_chu_nhanh: [], topping: [], co: null, ...them });
  // /menu mẫu: tên gốc + tên cỡ của quán (App lấy "Trà nhuận nhan" + "Cỡ Lớn" từ đây, không cắt "(L)" khỏi tên POS)
  const MENU = [MONM('T1', 'Trà nhuận nhan', 25000, { co: [{ ma: 'thuong', ten: 'Thường', ten_ngan: 'M', gia: 25000, gia_hang: [] }, { ma: 'lon', ten: 'Lớn', ten_ngan: 'L', gia: 30000, gia_hang: [] }] }),
    MONM('T2', 'Hoa quả tươi thập cẩm', 15000)];
  const MON_APP = [{ ma: 'G1', ten: 'An Mi Lộ', co: null, so_luong: 2, don_gia: 25000, thanh_tien: 50000, ghi_chu: null }, { ma: 'T3', ten: 'Trà nhuận nhan', co: null, so_luong: 1, don_gia: 25000, thanh_tien: 25000, ghi_chu: 'không đá' }];
  const MON_HOAN = [{ ma: 'C1', ten: 'Canh hầm dưỡng nhan', co: null, so_luong: 1, don_gia: 50000, thanh_tien: 50000, ghi_chu: null }, { ma: 'T3', ten: 'Trà nhuận nhan', co: null, so_luong: 1, don_gia: 25000, thanh_tien: 25000, ghi_chu: null }];
  const goc = { tien_ve_cho_doi_soat: 0, tien_ve_da_cong_vi: 0, thong_bao_tien_ve: null, hoan_vao_tai_khoan: null, ly_do_huy: null, hoan_ngoai: [], qr: null, cach_tra: null, giu_vi: null, con_lai: null, giao: null, tra_qua_chao_mung: 0 };
  const DON = {
    QUAY: { ...goc, ma: 'HD0001', so_hd: 'HD0001', ngay: '2026-12-19T14:32:00', tong: 47600, da_tra: 47600, trang_thai: 'completed', thanh_toan: 'paid', tien_trinh: 'xong', kenh: 'quay', cach_nhan: 'tai_quan',
      tra: [{ cach: 'tien_mat', so_tien: 47600 }], mon: MON, hoa_don: TO_QUAY },
    APP: { ...goc, ma: 'A2415MAU', so_hd: 'APP0015', ngay: '2026-12-19T19:05:00', tong: 83000, da_tra: 83000, trang_thai: 'completed', thanh_toan: 'paid', tien_trinh: 'xong', kenh: 'app', cach_nhan: 'giao',
      tra: [{ cach: 'tai_khoan', so_tien: 20000 }, { cach: 'chuyen_khoan', so_tien: 63000 }], mon: MON_APP, hoa_don: TO_APP,
      giao: { trang_thai: 'da_giao', dia_chi: 'Ngõ 129D Trương Định, Phường Tương Mai', phi: 8000, tai_xe: null, cap_nhat_luc: '2026-12-19T19:41:00' } },
    HOAN: { ...goc, ma: 'HD0007', so_hd: 'HD0007', ngay: '2026-12-18T10:12:00', tong: 75000, da_tra: 75000, trang_thai: 'completed', thanh_toan: 'paid', tien_trinh: 'xong', kenh: 'quay', cach_nhan: 'tai_quan',
      tra: [{ cach: 'chuyen_khoan', so_tien: 75000 }], mon: MON_HOAN, hoa_don: TO_HOAN, hoan_ngoai: [{ so_tien: 25000, cach: 'chuyen_khoan', luc: '2026-12-18T11:05:00' }] },
    CU: { ...goc, ma: 'CU0001', so_hd: null, ngay: '2026-11-05T13:00:00', tong: 83000, da_tra: 83000, trang_thai: 'completed', thanh_toan: 'paid', tien_trinh: 'xong', kenh: 'app', cach_nhan: 'giao',
      tra: [{ cach: 'tai_khoan', so_tien: 20000 }, { cach: 'chuyen_khoan', so_tien: 63000 }], mon: MON, hoa_don: [],
      giao: { trang_thai: 'dang_giao', dia_chi: 'Ngõ 1 Đường Mẫu', phi: 18000, tai_xe: null, cap_nhat_luc: '2026-11-05T13:20:00' }, giam: 5000 },
    HUYHOAN: { ...goc, ma: 'HH0001', so_hd: 'HD0009', ngay: '2026-12-18T09:00:00', tong: 30000, da_tra: 30000, trang_thai: 'cancelled', thanh_toan: 'refunded', tien_trinh: 'da_huy', kenh: 'quay', cach_nhan: null,
      tra: [{ cach: 'tien_mat', so_tien: 30000 }], mon: MON, hoa_don: [L('canh_bao', 'ĐƠN ĐÃ HUỶ'), L('mon', '1 x Trà mẫu', '30.000đ'), L('tong', 'TỔNG CỘNG', '30.000đ', { dam: true })],
      hoan_ngoai: [{ so_tien: 30000, cach: 'tien_mat', luc: '2026-12-18T09:30:00' }] },
    GIAONULL: { ...goc, ma: 'GN0001', so_hd: 'HD0010', ngay: '2026-12-18T09:00:00', tong: 30000, da_tra: 30000, trang_thai: 'completed', thanh_toan: 'paid', tien_trinh: 'xong', kenh: 'grab', cach_nhan: 'giao',
      tra: [], mon: [], hoa_don: [L('tong', 'TỔNG CỘNG', '30.000đ', { dam: true })] },
    LA: { ...goc, ma: 'LA0001', so_hd: 'HD0012', ngay: '2026-12-18T09:00:00', tong: 25000, da_tra: 25000, trang_thai: 'completed', thanh_toan: 'paid', tien_trinh: 'xong', kenh: 'quay', cach_nhan: 'tai_quan',
      tra: [], mon: MON, hoa_don: TO_LA },
    THE: { ...goc, ma: 'TH0001', so_hd: 'APP0020', ngay: '2026-12-24T09:00:00', tong: 300000, da_tra: 300000, trang_thai: 'completed', thanh_toan: 'paid', tien_trinh: 'xong', kenh: 'app', cach_nhan: 'tai_quan',
      tra: [{ cach: 'tai_khoan_me', so_tien: 300000 }], mon: [{ ma: null, loai: 'the', ten: '🎟️ Thẻ hội viên Vàng · 3 tháng', so_luong: 1, don_gia: 300000, thanh_tien: 300000, ghi_chu: null }],
      hoa_don: [L('the', '1 x Thẻ hội viên Vàng · 3 tháng', '300.000đ', { ghi_chu: 'Hạn mới: 24/03/2027' }), L('tong', 'TỔNG CỘNG', '300.000đ', { dam: true }), L('tu_tk_me', 'Tài khoản mẹ', '300.000đ')] },
    GIFT: { ...goc, ma: 'GF0001', so_hd: 'APP0021', ngay: '2026-12-24T09:00:00', tong: 600000, da_tra: 600000, trang_thai: 'completed', thanh_toan: 'paid', tien_trinh: 'xong', kenh: 'app', cach_nhan: 'tai_quan',
      tra: [{ cach: 'chuyen_khoan', so_tien: 600000 }], mon: [{ ma: null, loai: 'gift', ten: '🎁 Thẻ quà 200K', so_luong: 3, don_gia: 200000, thanh_tien: 600000, ghi_chu: null }],
      hoa_don: [L('mon', '3 x Thẻ quà 200K', '600.000đ'), L('tong', 'TỔNG CỘNG', '600.000đ', { dam: true })] },
    GIFTCU: { ...goc, ma: 'GF0002', so_hd: 'APP0022', ngay: '2026-12-24T09:00:00', tong: 600000, da_tra: 600000, trang_thai: 'completed', thanh_toan: 'paid', tien_trinh: 'xong', kenh: 'app', cach_nhan: 'tai_quan',
      tra: [], mon: [{ ma: null, loai: 'gift', ten: '🎁 Thẻ quà 200K', so_luong: 3, don_gia: 200000, thanh_tien: 600000, ghi_chu: null }], hoa_don: [] },
    TOPGACH: { ...goc, ma: 'TG0001', so_hd: 'HD0030', ngay: '2026-12-24T09:00:00', tong: 31500, da_tra: 31500, trang_thai: 'completed', thanh_toan: 'paid', tien_trinh: 'xong', kenh: 'quay', cach_nhan: 'tai_quan',
      tra: [], mon: [{ ma: 'TA', ten: 'Trà A', co: null, so_luong: 1, don_gia: 27000, thanh_tien: 27000, ghi_chu: null, topping: [{ ma: null, ten: 'Thạch', so_phan: 1, don_gia: 4500, thanh_tien: 4500 }] }],
      hoa_don: [L('mon', '1 x Trà A', '27.000đ', { gach: '30.000đ' }), L('mon', '+ Thạch', '4.500đ', { gach: '5.000đ', ghi_chu: 'ít' }), L('tong', 'TỔNG CỘNG', '31.500đ', { dam: true }),
        L('diem_cong', 'Điểm cộng', '0', { ghi_chu: 'Lý do mẫu của POS' })] },
    THUA: { ...goc, ma: 'TU0001', so_hd: 'HD0031', ngay: '2026-12-24T09:00:00', tong: 40000, da_tra: 40000, trang_thai: 'completed', thanh_toan: 'paid', tien_trinh: 'xong', kenh: 'quay', cach_nhan: 'tai_quan',
      tra: [], mon: [{ ma: 'TA', ten: 'Trà A', co: null, so_luong: 1, don_gia: 30000, thanh_tien: 30000, ghi_chu: null }],
      hoa_don: [L('mon', '1 x Trà A', '30.000đ'), L('mon', 'Dòng món thêm của POS', '10.000đ'), L('tong', 'TỔNG CỘNG', '40.000đ', { dam: true })] },
    CALY: { ...goc, ma: 'CL0001', so_hd: 'HD0040', ngay: '2026-12-24T09:00:00', tong: 35000, da_tra: 35000, trang_thai: 'completed', thanh_toan: 'paid', tien_trinh: 'xong', kenh: 'quay', cach_nhan: 'tai_quan',
      tra: [], hoa_don: [], mon: [{ ma: 'T1', ten: 'Trà nhuận nhan (L)', co: 'lon', so_luong: 1, don_gia: 30000, thanh_tien: 30000, thanh_tien_ca_ly: 35000, ghi_chu: 'ít đường', topping: [{ ma: 'TH', ten: 'Thạch hàm hương', so_phan: 1, don_gia: 5000, thanh_tien: 5000 }] }] },
    THUHOI: { ...goc, ma: 'TT0050', so_hd: 'HD0050', ngay: '2026-12-25T09:15:00', tong: 45000, da_tra: 45000, trang_thai: 'completed', thanh_toan: 'paid', tien_trinh: 'xong', kenh: 'quay', cach_nhan: 'tai_quan', tra: [], mon: [],
      hoa_don: [L('mon', '1 x Hoa quả tươi thập cẩm', '45.000đ'), L('tong', 'TỔNG CỘNG', '45.000đ', { dam: true }), L('ck', 'Chuyển khoản', '45.000đ'), L('diem_truoc', 'Điểm trước', '1.250'), L('diem_cong', 'Cộng đơn này', '+3'),
        L('diem_thu_hoi', 'Điểm quán thu lại', '-12', { ghi_chu: 'Đã trừ trong điểm của đơn này' }), L('diem_co', 'Điểm hiện có', '1.241')] },
    CALYKHONG: { ...goc, ma: 'CK0001', so_hd: 'HD0041', ngay: '2026-12-24T09:00:00', tong: 25000, da_tra: 25000, trang_thai: 'completed', thanh_toan: 'paid', tien_trinh: 'xong', kenh: 'quay', cach_nhan: 'tai_quan',
      tra: [], mon: [{ ma: 'T1', ten: 'Trà nhuận nhan (L)', co: 'lon', so_luong: 1, don_gia: 25000, thanh_tien: 25000, thanh_tien_ca_ly: 25000, ghi_chu: null, topping: [] }],
      hoa_don: [L('mon', '1 x Trà nhuận nhan (L)', '25.000đ', { gach: '30.000đ' }), L('tong', 'TỔNG CỘNG', '25.000đ', { dam: true })] },
    DOITEN: { ...goc, ma: 'DT0001', so_hd: 'HD0042', ngay: '2026-10-02T09:00:00', tong: 30000, da_tra: 30000, trang_thai: 'completed', thanh_toan: 'paid', tien_trinh: 'xong', kenh: 'quay', cach_nhan: 'tai_quan',
      tra: [], hoa_don: [], mon: [{ ma: 'T1', ten: 'Trà sen cũ (L)', co: 'lon', so_luong: 1, don_gia: 30000, thanh_tien: 30000, ghi_chu: null }] },
    LECH: { ...goc, ma: 'LC0001', so_hd: 'HD0043', ngay: '2026-12-24T09:00:00', tong: 45000, da_tra: 45000, trang_thai: 'completed', thanh_toan: 'paid', tien_trinh: 'xong', kenh: 'quay', cach_nhan: 'tai_quan',
      tra: [], mon: [{ ma: 'T1', ten: 'Trà nhuận nhan (L)', co: 'lon', so_luong: 1, don_gia: 30000, thanh_tien: 30000, ghi_chu: null }, { ma: 'T2', ten: 'Hoa quả tươi thập cẩm', co: null, so_luong: 1, don_gia: 15000, thanh_tien: 15000, ghi_chu: null }],
      hoa_don: [L('mon', '1 x Hoa quả tươi thập cẩm', '15.000đ'), L('mon', '1 x Trà nhuận nhan (L)', '30.000đ'), L('tong', 'TỔNG CỘNG', '45.000đ', { dam: true })] },
    THIEUMON: { ...goc, ma: 'TM0001', so_hd: 'HD0011', ngay: '2026-12-18T09:00:00', tong: 30000, da_tra: 30000, trang_thai: 'completed', thanh_toan: 'paid', tien_trinh: 'xong', kenh: 'quay', cach_nhan: 'tai_quan',
      tra: [], hoa_don: [L('mon', '1 x Trà mẫu', '30.000đ')] },
  };
  async function mo(rong, ma, nd = null) {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    if (nd) await ctx.addInitScript((gt) => { localStorage.setItem('kh_nd_ban', JSON.stringify({ so_ban: 1, gia_tri: gt })); }, nd);
    await ctx.addInitScript(() => { localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); localStorage.setItem('kh_token', 'tok-A'); }); // hôm nay (giờ VN) → không màn mở che ảnh
    const loiTrang = [];
    await ctx.route(`${URL0}/**`, async (r) => {
      const p = new URL(r.request().url()).pathname;
      const json = (o, status = 200) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: HTML });
      const duong = p.slice(7);
      const m = /^\/don\/([^/]+)$/.exec(duong);
      if (m) { const d = Object.values(DON).find((x) => x.ma === m[1]); return d ? json({ success: true, don: d }) : json({ error: 'Không thấy đơn', code: 'KHONG_THAY_DON' }, 404); }
      if (duong === '/menu') return json({ success: true, data: MENU, nhu_cau_ds: [], topping_toi_da_phan: 10, nhom_ds: [], o_co_dinh: { tat_ca: null, nap: null, the: null } });
      if (duong === '/toi') return json({ success: true, khach: { sdt: '0909123456', ten: 'Linh', ngay_tao: '2026-11-01T08:00:00', xung_ho: 'chi', dia_chi: null, qr: 'QR', hang: null } });
      if (duong === '/gio-hoat-dong') return json({ success: true, bay_gio: '2026-12-19T20:00:00', dang_mo: true, nhan_don: true, hom_nay: null, mo_lai_luc: null, thong_bao: '', lich_tuan: [], ngay_nghi: [] });
      if (duong === '/gia-han') return json({ success: true, token: 'tok-A', het_han: '2027-01-19T08:00:00' });
      return json({ success: true, data: [], points: 0, history: [], dang_chay: false, mon: [] });
    });
    const t = await ctx.newPage();
    t.on('pageerror', (e) => loiTrang.push(e.message));
    t.setDefaultTimeout(6000);
    await t.goto(`${URL0}/taikhoan/donhang/${ma}`);
    await t.waitForSelector('#orderdetail .ct-nhan', { state: 'attached' });
    return { t, ctx, loiTrang };
  }
  const chu = (t, s) => t.locator(s).innerText();
  const tieuDe = (t) => t.locator('#orderdetail .ct-tieu-de').allInnerTexts();
  const tranNgang = (t) => t.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1 || [...document.querySelectorAll('#orderdetail .ct-khoi')].some((e) => e.scrollWidth > e.clientWidth + 1));
  const chup = async (t, ten, rong) => { if (anhDir) { fs.mkdirSync(anhDir, { recursive: true }); await t.screenshot({ path: path.join(anhDir, `${ten}_${rong}.png`), fullPage: true }); } };

  const nen = (t, sel) => t.locator(sel).first().evaluate((e) => getComputedStyle(e).backgroundColor).catch(() => '');
  for (const rong of [360, 390, 430]) {
    const { t, ctx, loiTrang } = await mo(rong, 'HD0001');
    const tat = await chu(t, '#orderdetail');
    k(`C1 [${rong}] đơn quầy: tên màn "Đơn HD0001" + dòng dưới "19/12/2026 · 14:32 · Tại quầy" (như thiết kế)`, /Đơn HD0001/.test(await chu(t, '#orderdetail .topbar')) && (await chu(t, '#orderdetail .topbar .sub')) === '19/12/2026 · 14:32 · Tại quầy');
    k(`C1 [${rong}] dòng cỡ · ghi chú và dòng nhân điểm gắn khoá dh.ct.coGhi / dh.ct.heSo (Chế độ sửa thấy)`, await t.locator('#orderdetail .ct-mon .ct-phu[data-nd]').evaluateAll((es) => es.map((e) => e.getAttribute('data-nd')))
      .then((a) => a.includes('dh.ct.coGhi') && a.includes('dh.ct.heSo')));
    k(`C1 [${rong}] đầu màn dải đỏ đậm của thiết kế (rgb 138,28,28), chữ trắng`, (await nen(t, '#orderdetail .topbar')) === 'rgb(138, 28, 28)' && (await t.locator('#orderdetail .topbar h1').evaluate((e) => getComputedStyle(e).color)) === 'rgb(255, 255, 255)');
    k(`C7 [${rong}] dòng dưới tên màn: mỗi phần gắn khoá (ngày dh.so · kênh dh.ct.kenh.quay) — Chế độ sửa thấy`, JSON.stringify(await t.locator('#orderdetail .topbar .sub [data-nd]').evaluateAll((es) => es.map((e) => e.getAttribute('data-nd')))) === JSON.stringify(['dh.so', 'dh.ct.kenh.quay']));
    k(`C1 [${rong}] nhãn "Đã thanh toán" (nền xanh nhạt của thiết kế)`, (await chu(t, '#orderdetail .ct-nhan')) === 'Đã thanh toán' && (await nen(t, '#orderdetail .ct-nhan .order-status')) === 'rgb(227, 241, 230)');
    k(`C1 [${rong}] tiêu đề khối: Món đã mua · Thanh toán (dòng điểm không tiêu đề, như thiết kế)`, JSON.stringify(await tieuDe(t)) === JSON.stringify(['Món đã mua', 'Thanh toán']), JSON.stringify(await tieuDe(t)));
    await t.waitForFunction(() => /Cỡ Lớn/.test(document.querySelector('#orderdetail').innerText), null, { timeout: 6000 }).catch(() => {});
    const tat2 = await chu(t, '#orderdetail');
    k(`C1 [${rong}] món như thiết kế (chủ quán 24.12): "Trà nhuận nhan × 1" + "Cỡ Lớn · ít đường" (tên gốc + tên cỡ từ /menu) + "+ Thạch hàm hương" (tiền topping bên phải) · 30.000đ; "Hoa quả tươi thập cẩm × 1" + "Món được nhân 1,5 lần điểm" · 15.000đ`,
      /Trà nhuận nhan × 1\s+Cỡ Lớn · ít đường\s+\+ Thạch hàm hương\s+5\.000đ\s+30\.000đ/.test(tat2) && /Hoa quả tươi thập cẩm × 1\s+Món được nhân 1,5 lần điểm\s+15\.000đ/.test(tat2) && (await t.locator('#orderdetail .ct-mon').count()) === 2 && !/\(L\)/.test(tat2), tat2.slice(0, 400));
    k(`C1 [${rong}] Thanh toán chữ theo thiết kế: Tiền món 50.000đ · giảm hạng (chữ POS, màu xanh) · Tổng 47.600đ · ô Tiền mặt 48.000đ · Tiền lẻ cộng vào tài khoản +400đ`,
      /Tiền món\s+50\.000đ/.test(tat) && /Ưu đãi hạng Vàng\s+-2\.400đ/.test(tat) && /Tổng\s+47\.600đ/.test(tat) && /Tiền lẻ cộng vào tài khoản\s+\+400đ/.test(tat)
      && (await chu(t, '#orderdetail .ct-o')).replace(/\s+/g, ' ') === 'Tiền mặt 48.000đ' && (await t.locator('#orderdetail .ct-giam').count()) === 1 && (await t.locator('#orderdetail .ct-tong').count()) === 1);
    k(`C1 [${rong}] ô cách trả nền be của thiết kế`, (await nen(t, '#orderdetail .ct-o')) === 'rgb(246, 239, 228)');
    k(`C1 [${rong}] điểm: "Điểm đơn này +4 điểm"`, /Điểm đơn này\s+\+4 điểm/.test(tat));
    const lo = GIAY.filter((x) => tat.includes(x));
    k(`C2 [${rong}] không hiện: Làm tròn, TỔNG CỘNG / Tổng tiền hàng (nhãn POS thay bằng chữ thiết kế), phần tờ giấy, "Cần in lại… Báo quầy"`, lo.length === 0, lo.join(' | '));
    k(`C1 [${rong}] không tràn ngang · không lỗi JS`, !(await tranNgang(t)) && loiTrang.length === 0, loiTrang[0]);
    await chup(t, '1_don_quay', rong);
    await ctx.close();
  }
  for (const rong of [360, 390, 430]) {
    const { t, ctx, loiTrang } = await mo(rong, 'A2415MAU');
    const tat = await chu(t, '#orderdetail');
    k(`C3 [${rong}] đơn App giao: "Đơn APP0015" + "19/12/2026 · 19:05 · Đặt trên App · Giao hàng"`, /Đơn APP0015/.test(await chu(t, '#orderdetail .topbar')) && (await chu(t, '#orderdetail .topbar .sub')) === '19/12/2026 · 19:05 · Đặt trên App · Giao hàng');
    k(`C3 [${rong}] nhãn "Đã giao · 19:41"`, (await chu(t, '#orderdetail .ct-nhan')) === 'Đã giao · 19:41', await chu(t, '#orderdetail .ct-nhan'));
    k(`C3 [${rong}] khối: Món đã mua · Thanh toán · (điểm) · Giao tới`, JSON.stringify(await tieuDe(t)) === JSON.stringify(['Món đã mua', 'Thanh toán', 'Giao tới']), JSON.stringify(await tieuDe(t)));
    k(`C3 [${rong}] "An Mi Lộ × 2" 50.000đ + giá gạch 100.000đ dưới giá (gạch của dòng POS); "Trà nhuận nhan × 1" + "Ghi chú: không đá" (như thiết kế)`,
      /An Mi Lộ × 2\s+50\.000đ\s+100\.000đ/.test(tat) && (await t.locator('#orderdetail .ct-gach', { hasText: '100.000đ' }).evaluate((e) => getComputedStyle(e).textDecorationLine).catch(() => '')) === 'line-through'
      && /Trà nhuận nhan × 1\s+Ghi chú: không đá\s+25\.000đ/.test(tat), tat.slice(0, 300));
    k(`C3 [${rong}] Tiền món 75.000đ · Phí giao 18.000đ · Voucher giảm phí giao -10.000đ · Tổng 83.000đ · ô Trừ tài khoản 20.000đ · ô Chuyển khoản (QR) 63.000đ; KHÔNG phí 8.000đ`,
      /Tiền món\s+75\.000đ/.test(tat) && /Phí giao\s+18\.000đ/.test(tat) && /Voucher giảm phí giao\s+-10\.000đ/.test(tat) && /Tổng\s+83\.000đ/.test(tat)
      && JSON.stringify((await t.locator('#orderdetail .ct-o').allInnerTexts()).map((x) => x.replace(/\s+/g, ' '))) === JSON.stringify(['Trừ tài khoản 20.000đ', 'Chuyển khoản (QR) 63.000đ']) && !/(^|\s)8\.000đ/.test(tat));
    k(`C3 [${rong}] POS không in dòng điểm (đơn Giờ vàng 0 điểm) → không dòng điểm`, !/Điểm đơn này/.test(tat));
    k(`C3 [${rong}] Giao tới: địa chỉ của POS`, /Giao tới\s+Ngõ 129D Trương Định, Phường Tương Mai/.test(tat));
    k(`C3 [${rong}] không tràn ngang · không lỗi JS`, !(await tranNgang(t)) && loiTrang.length === 0, loiTrang[0]);
    await chup(t, '2_don_app_giao', rong);
    await ctx.close();
  }
  for (const rong of [360, 390, 430]) {
    const { t, ctx, loiTrang } = await mo(rong, 'HD0007');
    const tat = await chu(t, '#orderdetail');
    k(`C4 [${rong}] đơn hoàn: nhãn "Đã hoàn tiền" (nền cam nhạt của thiết kế); KHÔNG hộp đỏ cảnh báo (chủ quán 24.12)`, (await chu(t, '#orderdetail .ct-nhan')) === 'Đã hoàn tiền' && (await nen(t, '#orderdetail .ct-nhan .order-status')) === 'rgb(253, 240, 220)' && !/ĐƠN ĐÃ HOÀN MỘT PHẦN/.test(tat));
    k(`C4 [${rong}] khối "Quán đã hoàn" TRƯỚC điểm (thiết kế màn 3): Hoàn chuyển khoản · 18/12/2026 · 11:05 · −25.000đ`, JSON.stringify(await tieuDe(t)) === JSON.stringify(['Món đã mua', 'Thanh toán', 'Quán đã hoàn'])
      && /Hoàn chuyển khoản\s+18\/12\/2026 · 11:05\s+−25\.000đ/.test(await chu(t, '#orderdetail .ct-hoan')) && tat.indexOf('Quán đã hoàn') < tat.indexOf('Điểm đơn này'), await chu(t, '#orderdetail .ct-hoan').catch(() => ''));
    k(`C4 [${rong}] Thanh toán: "Tổng 75.000đ" ngay dưới tiêu đề + ô "Chuyển khoản (QR) 75.000đ"; điểm "+7 điểm"`, /Thanh toán\s+Tổng\s+75\.000đ/.test(tat) && (await chu(t, '#orderdetail .ct-o')).replace(/\s+/g, ' ') === 'Chuyển khoản (QR) 75.000đ' && /Điểm đơn này\s+\+7 điểm/.test(tat));
    k(`C4 [${rong}] không "Bạn đã trả thực" / không "Thu lại khi hoàn" (POS chưa trả số — App không tự trừ)`, !/trả thực|Thu lại/.test(tat));
    k(`C4 [${rong}] không tràn ngang · không lỗi JS`, !(await tranNgang(t)) && loiTrang.length === 0, loiTrang[0]);
    await chup(t, '3_don_hoan', rong);
    await ctx.close();
  }
  {
    const { t, ctx, loiTrang } = await mo(390, 'CU0001');
    await t.waitForFunction(() => /Cỡ Lớn/.test(document.querySelector('#orderdetail').innerText), null, { timeout: 6000 }).catch(() => {});
    const tat = await chu(t, '#orderdetail');
    k('C5 đơn không có tờ POS: món từ mon[] ("Trà nhuận nhan × 1" + "Cỡ Lớn · ít đường"), phí giao 18.000đ, "Đã giảm −5.000đ" (giam của POS), Tổng 83.000đ', /Trà nhuận nhan × 1\s+Cỡ Lớn · ít đường/.test(tat) && /Phí giao\s+18\.000đ/.test(tat) && /Đã giảm\s+−5\.000đ/.test(tat) && /Tổng\s+83\.000đ/.test(tat));
    k('C5 cách trả từ tra[] (ô be): "Trừ tài khoản 20.000đ" + "Chuyển khoản (QR) 63.000đ"; tên màn "Đơn #CU0001"', JSON.stringify((await t.locator('#orderdetail .ct-o').allInnerTexts()).map((x) => x.replace(/\s+/g, ' '))) === JSON.stringify(['Trừ tài khoản 20.000đ', 'Chuyển khoản (QR) 63.000đ']) && /Đơn #CU0001/.test(await chu(t, '#orderdetail .topbar')));
    k('C5 không có tờ: topping lấy tiền POS gửi ("+ Thạch hàm hương 5.000đ") — App không cộng vào giá ly', /\+ Thạch hàm hương\s+5\.000đ/.test(tat) && /Trà nhuận nhan × 1[^]*?30\.000đ/.test(tat));
    k('C5 đơn đang giao: không nhãn "Đã giao"; không khối Điểm (POS không gửi dòng điểm)', !/Đã giao/.test(tat) && !/Điểm đơn này/.test(tat));
    k('C5 không lỗi JS', loiTrang.length === 0, loiTrang[0]);
    await ctx.close();
  }
  {
    const { t, ctx, loiTrang } = await mo(390, 'LA0001');
    k('C11 dòng loại lạ của POS vẫn hiện ở Thanh toán (hợp đồng v6)', /Dòng lạ của POS\s+giữ/.test(await chu(t, '#orderdetail')) && loiTrang.length === 0);
    k('C11 tờ 1 dòng món ≠ cấu trúc mon[] → vẽ dòng POS như in (không ghép đoán); giá gạch là của chính dòng POS', (await t.locator('#orderdetail .ct-mon').count()) === 1 && (await chu(t, '#orderdetail .ct-gach')) === '30.000đ');
    await ctx.close();
  }
  {
    const { t, ctx, loiTrang } = await mo(390, 'TH0001');
    const tat = await chu(t, '#orderdetail');
    k('C13 đơn thẻ: "Thẻ hội viên Vàng · 3 tháng × 1" (bỏ biểu tượng) + "Hạn mới: 24/03/2027" (ghi_chu của tờ, v13); ô "Trừ tài khoản gia đình 300.000đ" (tu_tk_me)', /Thẻ hội viên Vàng · 3 tháng × 1\s+Hạn mới: 24\/03\/2027\s+300\.000đ/.test(tat)
      && (await chu(t, '#orderdetail .ct-o')).replace(/\s+/g, ' ') === 'Trừ tài khoản gia đình 300.000đ' && loiTrang.length === 0, tat.slice(0, 300));
    await ctx.close();
  }
  {
    const { t, ctx, loiTrang } = await mo(390, 'GF0001');
    k('C14 gift mua 3 cái (có tờ): "Thẻ quà 200K × 3" — giữ số lượng', /Thẻ quà 200K × 3\s+600\.000đ/.test(await chu(t, '#orderdetail')) && loiTrang.length === 0);
    await ctx.close();
  }
  {
    const { t, ctx, loiTrang } = await mo(390, 'GF0002');
    k('C14 gift mua 3 cái (không tờ, từ mon[]): "Thẻ quà 200K × 3" — bỏ biểu tượng, giữ số lượng', /Thẻ quà 200K × 3\s+600\.000đ/.test(await chu(t, '#orderdetail')) && !/🎁/.test(await chu(t, '#orderdetail')) && loiTrang.length === 0);
    await ctx.close();
  }
  {
    const { t, ctx, loiTrang } = await mo(390, 'TG0001');
    k('C15 ly có topping (topping không mã — đếm theo mảng topping POS): một ô món; giá gạch của ly 30.000đ dưới giá ly, của topping 5.000đ ở dòng phụ + ghi chú topping "ít"',
      (await t.locator('#orderdetail .ct-mon').count()) === 1 && (await chu(t, '#orderdetail .ct-mon-phai .ct-gach')) === '30.000đ' && (await chu(t, '#orderdetail .ct-phu-dong .ct-gach')) === '5.000đ'
      && /\+ Thạch\s+ít/.test(await chu(t, '#orderdetail .ct-phu-dong')) && loiTrang.length === 0
      && await t.evaluate(() => { const d = document.querySelector('#orderdetail .ct-phu-dong > span:last-child'); const g = d && d.querySelector('.ct-gach'); return !!g && g.getBoundingClientRect().top > d.firstChild.parentNode.getBoundingClientRect().top && g.previousSibling !== null; }), await chu(t, '#orderdetail .ct-khoi >> nth=0').catch(() => ''));
    k('C15 dòng điểm có ghi_chu của POS → hiện lý do dưới "Điểm đơn này"', /Điểm đơn này\s+Lý do mẫu của POS\s+0 điểm/.test(await chu(t, '#orderdetail')));
    await ctx.close();
  }
  {
    const { t, ctx, loiTrang } = await mo(390, 'TU0001');
    k('C16 tờ NHIỀU dòng món hơn cấu trúc mon[] → vẽ ĐỦ mọi dòng POS như in (không bỏ dòng thừa)', (await t.locator('#orderdetail .ct-mon').count()) === 2 && /Dòng món thêm của POS\s+10\.000đ/.test(await chu(t, '#orderdetail')) && loiTrang.length === 0);
    await ctx.close();
  }
  {
    const { t, ctx, loiTrang } = await mo(390, 'CL0001');
    await t.waitForFunction(() => /Cỡ Lớn/.test(document.querySelector('#orderdetail').innerText), null, { timeout: 6000 }).catch(() => {});
    k('C17 POS gửi giá ly gồm topping (thanh_tien_ca_ly — trường xin 24.12): "Trà nhuận nhan × 1" 35.000đ, topping "+ Thạch hàm hương" KHÔNG tiền (đúng thiết kế màn 1)',
      /Trà nhuận nhan × 1\s+Cỡ Lớn · ít đường\s+\+ Thạch hàm hương\s+35\.000đ/.test(await chu(t, '#orderdetail')) && !/(^|\s)5\.000đ/.test(await chu(t, '#orderdetail .ct-mon')) && loiTrang.length === 0, await chu(t, '#orderdetail .ct-mon').catch(() => ''));
    await ctx.close();
  }
  {
    const { t, ctx, loiTrang } = await mo(390, 'TT0050');
    const khoi = await t.locator('#orderdetail .ct-khoi').allInnerTexts();
    const tt = khoi.find((x) => /Thanh toán/.test(x)) || '', diem = khoi.find((x) => /Điểm đơn này/.test(x)) || '';
    k('C21 dòng "Điểm quán thu lại -12" ở khối Điểm (dưới "Điểm đơn này +3 điểm") kèm ghi chú POS, KHÔNG ở Thanh toán; chữ nhỏ màu nhạt (dòng giải thích)',
      !/thu lại/.test(tt) && /Điểm đơn này\s+\+3 điểm\s+Điểm quán thu lại\s+Đã trừ trong điểm của đơn này\s+-12 điểm/.test(diem) && (await t.locator('#orderdetail .ct-dong.ct-thu-hoi.ct-nho').count()) === 1
      && (await t.locator('#orderdetail .ct-thu-hoi .ct-diem-so').count()) === 0 && loiTrang.length === 0, JSON.stringify(khoi));
    await ctx.close();
  }
  {
    const { t, ctx, loiTrang } = await mo(390, 'CK0001');
    await t.waitForFunction(() => /Cỡ Lớn/.test(document.querySelector('#orderdetail').innerText), null, { timeout: 6000 }).catch(() => {});
    k('C18 ly KHÔNG topping mà POS gửi thanh_tien_ca_ly: vẫn giữ giá gạch giá hạng của tờ (25.000đ / 30.000đ)', /Trà nhuận nhan × 1\s+Cỡ Lớn\s+25\.000đ\s+30\.000đ/.test(await chu(t, '#orderdetail'))
      && (await t.locator('#orderdetail .ct-mon .ct-gach').count()) === 1 && loiTrang.length === 0, await chu(t, '#orderdetail .ct-mon').catch(() => ''));
    await ctx.close();
  }
  {
    const { t, ctx, loiTrang } = await mo(390, 'DT0001');
    await t.waitForTimeout(800);
    const tat = await chu(t, '#orderdetail');
    k('C19 đơn cũ, quán đã đổi tên món: hiện tên POS lúc bán "Trà sen cũ (L) × 1" (khớp bill giấy), không lấy tên menu mới, không dòng cỡ', /Trà sen cũ \(L\) × 1/.test(tat) && !/Trà nhuận nhan/.test(tat) && !/Cỡ Lớn/.test(tat) && loiTrang.length === 0);
    await ctx.close();
  }
  {
    const { t, ctx, loiTrang } = await mo(390, 'LC0001');
    await t.waitForTimeout(800);
    const tat = await chu(t, '#orderdetail');
    k('C20 tờ POS lệch thứ tự với mon[] (cùng số dòng): không ghép tên món này với giá món khác — vẽ dòng POS nguyên văn', /1 x Hoa quả tươi thập cẩm\s+15\.000đ/.test(tat) && /1 x Trà nhuận nhan \(L\)\s+30\.000đ/.test(tat) && !/Trà nhuận nhan × 1/.test(tat) && loiTrang.length === 0, tat.slice(0, 300));
    await ctx.close();
  }
  {
    const tat = { 'hien.don.ct.mon': false, 'hien.don.ct.thanhToan': false, 'hien.don.ct.diem': false, 'hien.don.ct.giao': false };
    const { t, ctx, loiTrang } = await mo(390, 'A2415MAU', tat);
    k('C12 /admin tắt 4 công tắc khối → Món / Thanh toán / Điểm / Giao tới biến mất (nhãn trạng thái còn)', (await t.locator('#orderdetail .ct-khoi').count()) === 0 && /Đã giao/.test(await chu(t, '#orderdetail .ct-nhan')) && loiTrang.length === 0,
      JSON.stringify(await tieuDe(t)));
    await ctx.close();
  }
  {
    const { t, ctx, loiTrang } = await mo(390, 'HH0001');
    k('C8 đơn huỷ có hoàn ngoài: nhãn "Đã huỷ" (huỷ đứng trước hoàn) + khối "Quán đã hoàn"', (await chu(t, '#orderdetail .ct-nhan')) === 'Đã huỷ' && (await tieuDe(t)).includes('Quán đã hoàn') && loiTrang.length === 0, await chu(t, '#orderdetail .ct-nhan'));
    await ctx.close();
  }
  {
    const { t, ctx, loiTrang } = await mo(390, 'GN0001');
    k('C9 cach_nhan giao + giao null + kênh lạ: dòng dưới "18/12/2026 · 09:00 · grab · Giao hàng"; không khối Giao tới; không khối Món rỗng', (await chu(t, '#orderdetail .topbar .sub')) === '18/12/2026 · 09:00 · grab · Giao hàng'
      && JSON.stringify(await tieuDe(t)) === JSON.stringify(['Thanh toán']) && loiTrang.length === 0, JSON.stringify(await tieuDe(t)));
    await ctx.close();
  }
  {
    const { t, ctx, loiTrang } = await mo(390, 'TM0001');
    k('C10 tờ có món nhưng không dòng tiền, mon[] thiếu: không lỗi; Thanh toán lấy Tổng của đơn (không khối trống); giam thiếu → không "Đã giảm"', loiTrang.length === 0 && /Thanh toán\s+Tổng\s+30\.000đ/.test(await chu(t, '#orderdetail')) && !/Đã giảm/.test(await chu(t, '#orderdetail')), loiTrang[0] || await chu(t, '#orderdetail'));
    await ctx.close();
  }
  {
    const { t, ctx } = await mo(360, 'A2415MAU');
    await t.addStyleTag({ content: 'html{font-size:200% !important}' });
    k('C6 chữ to gấp đôi (cài đặt máy) vẫn không tràn ngang ở 360', await t.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
    await ctx.close();
  }
  await trinh.close();
}
