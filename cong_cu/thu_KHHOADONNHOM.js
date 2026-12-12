#!/usr/bin/env node
// THỬ KH-HOADON-NHOM — tờ hoá đơn (hoa_don[] của GET /don/:ma): mọi loai hợp đồng có nhóm; dòng voucher vẽ màu giảm.
// Chạy: node cong_cu/thu_KHHOADONNHOM.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); } };
(async () => {
  let H = {};
  try { H = await import(pathToFileURL(path.join(GOC, 'src/hoaDon.js')).href); } catch (e) { k('nạp src/hoaDon.js', false, String(e.message)); }
  const { laDongGiam = () => null, nhomHoaDon = () => null, docHoaDon = () => [] } = H;
  k('A1 dòng voucher là dòng GIẢM (màu giảm như giam_ma)', laDongGiam('voucher') === true);
  k('A1 giam_ship / giam_ma / giam_hang / ma_ahamove / uu_dai_dot vẫn là dòng giảm', ['giam_ship', 'giam_ma', 'giam_hang', 'giam_flash', 'ma_ahamove', 'uu_dai_dot'].every(laDongGiam));
  k('A1 phi_giao / tong / mon / gia_goc / voucher_ship KHÔNG phải dòng giảm', ['phi_giao', 'tong', 'mon', 'gia_goc', 'the', ''].every((l) => !laDongGiam(l)) && !laDongGiam(null));
  k('A2 voucher, giam_ship thuộc nhóm tiền', nhomHoaDon('voucher') === 'tien' && nhomHoaDon('giam_ship') === 'tien', `${nhomHoaDon('voucher')} · ${nhomHoaDon('giam_ship')}`);
  k('A2 dòng thẻ (the) thuộc nhóm món', nhomHoaDon('the') === 'mon', nhomHoaDon('the'));
  // Mọi loai hợp đồng liệt kê cho hoa_don[] (thiet_ke/HOP_DONG_API_KH.md, mục hoa_don[] + v15 + v54) đều có nhóm.
  const HD = ['canh_bao', 'ten_quan', 'dia_chi', 'so_bill', 'nhan', 'gio', 'khach', 'mon', 'the', 'gia_goc', 'uu_dai_dot', 'giam_hang', 'giam_flash', 'giam_ma', 'voucher',
    'phi_giao', 'ma_ahamove', 'giam_ship', 'tong', 'tieu_de', 'tu_tk', 'tu_tk_me', 'ck', 'tm', 'ghi_no', 'dua_tra', 'ma_gd', 'diem_truoc', 'diem_doi', 'diem_cong', 'diem_co', 'chan'];
  const thieu = HD.filter((l) => nhomHoaDon(l) === 'la');
  k('A2 mọi loai hợp đồng của hoa_don[] có nhóm (không rơi vào "la")', thieu.length === 0, thieu.join(', '));
  k('A2 loai lạ vẫn là "la" (App vẫn vẽ trai / phai)', nhomHoaDon('xyz_moi') === 'la');
  const ds = docHoaDon({ hoa_don: [{ loai: 'giam_ma', trai: 'Mã', phai: '−5.000' }, { loai: 'voucher', trai: 'Voucher ABC', phai: '−10.000' }, { loai: 'ghi_no', trai: 'x', phai: 'y' }, { loai: 'tong', trai: 'Tổng', phai: '20.000', dam: true }] });
  k('A3 docHoaDon giữ thứ tự POS, bỏ ghi_no', ds.map((d) => d.loai).join(',') === 'giam_ma,voucher,tong' && ds[1].phai === '−10.000');
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
