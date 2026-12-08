#!/usr/bin/env node
// THỬ KH-GIO-AM-1 — Ngày giỗ LUÔN theo âm lịch (chủ quán 08.12 08:51: "Phần nhắc lịch giỗ là nhớ phải theo lịch âm").
// Thêm / sửa giỗ dương lịch → từ chối; form giỗ không còn nút Dương / Âm (hiện "Ngày giỗ tính theo âm lịch"); giỗ dương lưu trước 08.12 mở ra sửa → đổi sang ngày âm của lần giỗ tới.
// Không có phần trình duyệt (phần form trong Chromium ở thu_KHUI5e B3). Chạy: node cong_cu/thu_KHGIOAM1.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const doc = (f) => fs.readFileSync(path.join(GOC, f), 'utf8');
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);

(async () => {
  const KH = await nap('src/kehoach.js');
  const LP = await nap('src/kehoachLap.js');
  const b0 = KH.keHoachTrong();
  k('A1 thêm giỗ dương lịch → null; giỗ âm lịch → thêm được (cal am)', KH.themNguoi(b0, { loai: 'gio', ten: 'Ông', cal: 'duong', d: 5, m: 6 }) === null
    && (KH.themNguoi(b0, { loai: 'gio', ten: 'Ông', cal: 'am', d: 5, m: 6 }) || { nguoi: [{}] }).nguoi[0].cal === 'am');
  const g = KH.themNguoi(b0, { loai: 'gio', ten: 'Bà', cal: 'am', d: 10, m: 3 });
  k('A1 sửa giỗ sang dương lịch → null; sửa giỗ âm → được', KH.suaNguoi(g, g.nguoi[0].id, { loai: 'gio', ten: 'Bà', cal: 'duong', d: 10, m: 3 }) === null
    && !!KH.suaNguoi(g, g.nguoi[0].id, { loai: 'gio', ten: 'Bà nội', cal: 'am', d: 11, m: 3 }));
  k('A1 sinh nhật vẫn chọn được Dương hoặc Âm', !!KH.themNguoi(b0, { loai: 'sn', ten: 'Mẹ', cal: 'duong', d: 5, m: 6 }) && !!KH.themNguoi(b0, { loai: 'sn', ten: 'Mẹ', cal: 'am', d: 5, m: 6 }));
  const cu = { ...b0, nguoi: [{ id: 'x', loai: 'gio', ten: 'Cụ', cal: 'duong', d: 25, m: 11, nam: null, nhac: -240 }] };
  const ao = KH.bangCoNhac(cu, { d: 10, m: 11, y: 2026 });
  k('A2 giỗ dương đã lưu trước 08.12 vẫn đọc + vẫn nhắc (không mất dữ liệu cũ)', KH.nguoiSapXep(cu, { d: 10, m: 11, y: 2026 }).length === 1 && ao.viec.some((v) => v.ao && v.ngay === '2026-11-25'));
  const nt = doc('src/components/NguoiThan.jsx');
  k('A3 form: giỗ → không có nút Dương / Âm, hiện ngt.gioAm; sinh nhật giữ hai nút', /f\.loai === 'sn'\s*\?\s*<div className="pf-chips sm"[^\n]*ngt\.chipDuong/.test(nt) && /ndDau\('ngt\.gioAm'\)/.test(nt));
  k('A3 form: đổi sang giỗ → cal am; mở giỗ dương cũ để sửa → đổi sang ngày âm lần giỗ tới (veAmNeuGio: ngayKeTiep duong → lichAm)', /const cal = loai === 'gio' \? 'am'/.test(nt)
    && /function veAmNeuGio[^]*ngayKeTiep\('duong', p\.d, p\.m, homNay\)[^]*lichAm\(j\)/.test(nt) && /\.\.\.veAmNeuGio\(nguoi, homNay\)/.test(nt));
  const j = LP.ngayKeTiep('duong', 25, 11, { d: 10, m: 11, y: 2026 }), l = LP.lichAm(j);
  k('A3 ví dụ: giỗ dương 25/11 (từ 10/11/2026) → ngày âm của 25/11/2026', l && l.m >= 1 && l.m <= 12 && l.d >= 1 && l.d <= 30, JSON.stringify(l));
  const { DANH_MUC } = await nap('src/noiDung/nd/index.js');
  const m = DANH_MUC.find((x) => x.khoa === 'ngt.gioAm') || {};
  k('A4 mục ngt.gioAm "Ngày giỗ tính theo âm lịch" sửa được ở /admin', m.macDinh === 'Ngày giỗ tính theo âm lịch', JSON.stringify(m));

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
