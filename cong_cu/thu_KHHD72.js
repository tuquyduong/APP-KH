#!/usr/bin/env node
// THỬ KH-HD72 — hợp đồng POS v72 (TIEN-THUA-2): tiền trả lại khách để lại vào ví / nhận qua mã bill. Chữ mẫu lấy đúng "Ghi chú v72".
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const GOC = path.join(__dirname, '..');
const doc = (f) => fs.readFileSync(path.join(GOC, f), 'utf8');
let dat = 0, hong = 0;
const k = (ten, f) => { let d = false, x = ''; try { d = !!f(); } catch (e) { x = ' — ' + e.message; } if (d) { dat++; console.log('  ✓ ' + ten); } else { hong++; console.log('  ✗ ' + ten + x); } };
(async () => {
  globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
  const H = await nap('src/hoaDon.js'), V = await nap('src/viTien.js');
  const pb = (s) => +((/^PHIEN_BAN: (\d+)$/m.exec(s) || [])[1] || 0), hd = doc('thiet_ke/HOP_DONG_API_KH.md'), chep = fs.existsSync(path.join(GOC, 'viec/KH-HD72/hop_dong_v72.md')) ? doc('viec/KH-HD72/hop_dong_v72.md') : '';
  k('A1 hợp đồng ≥ v72; cùng số thì chép từng byte', () => pb(chep) === 72 && (pb(hd) === 72 ? hd === chep : pb(hd) > 72) && hd.includes('### Ghi chú v72'));
  const L = (loai, trai, phai = '') => ({ loai, trai, phai, dam: false, gach: '', ghi_chu: '' });
  const CHO = 'Tiền trả lại +17.000đ — nhập mã bill trong App trước 12:00 02/01';
  const don = { hoa_don: [L('mon', '1 x Trà', '83.000đ'), L('tong', 'TỔNG', '83.000đ'), L('tm', 'Tiền mặt', '100.000đ'), L('dua_tra', 'Khách đưa', '0đ'), L('tien_thoi_vi', 'Tiền trả lại vào ví', '+17.000đ'), L('so_du_vi', 'Số dư', '17.000đ'), L('tien_thoi', CHO)] };
  k('B1 hai dòng mới là loại biết tên (nhóm trả)', () => H.nhomHoaDon('tien_thoi_vi') === 'tra' && H.nhomHoaDon('tien_thoi') === 'tra');
  k('B2 Chi tiết đơn: khối Thanh toán có đủ hai dòng, đúng thứ tự, chữ + số POS nguyên văn', () => { const t = H.chiaDonGon(don).tien; return t.map((d) => d.loai).join() === 'tong,tm,tien_thoi_vi,tien_thoi' && t[2].phai === '+17.000đ' && t[3].trai === CHO; });
  k('B3 Don.jsx vẽ hai dòng chữ nhỏ, không đổi chữ POS', () => { const s = doc('src/pages/Don.jsx'); return /tien_thoi_vi: 'ct-nho', tien_thoi: 'ct-nho'/.test(s) && !/NHAN_TO = \{[^}]*tien_thoi/.test(s); });
  k('C1 Ví: dòng tien_thua + và − (thu hồi đơn thử) giữ ghi chú POS', () => [[17000, 'Tiền trả lại đơn #HD0012'], [-17000, 'Thu hồi tiền trả lại đơn thử']].every(([so_tien, ghi_chu]) => { const d = V.dongVi({ ngay: '2026-12-26T12:00:00', loai: 'tien_thua', so_tien, ghi_chu }); return d.soTien === so_tien && d.ghiChu === ghi_chu; }));
  k('D1 index.html không khai black-translucent (iOS 26 phủ vệt mờ đầu màn)', () => !/black-translucent/.test(doc('index.html')));
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
