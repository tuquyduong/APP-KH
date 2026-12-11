#!/usr/bin/env node
// THỬ KH-CS-2-SAN — lần gộp cuối Chính sách bản 3 (19:30 T7 12.12) chỉ đổi 2 hằng ở src/chinhSach.js: ô Email / Giới tính ở Hồ sơ tự bật theo số chính sách.
// Chạy: node cong_cu/thu_KHCS2SAN.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); } };
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
(async () => {
  const cs = docTho('src/chinhSach.js');
  const so = Number((/export const PHIEN_BAN_CHINH_SACH = (\d+);/.exec(cs) || [])[1]);
  k('A1 src/chinhSach.js có đúng hai hằng của lần gộp cuối (PHIEN_BAN_CHINH_SACH, BAT_DIEU_KIEN)', Number.isInteger(so) && /export const BAT_DIEU_KIEN = (true|false);/.test(cs));
  let IDX = {};
  try { IDX = await import(pathToFileURL(path.join(GOC, 'src/noiDung/nd/index.js')).href); } catch (e) { k('A2 nạp danh mục', false, String(e.message)); }
  const m = (IDX.DANH_MUC || []).find((x) => x.khoa === 'hien.hoso.thongTinThem');
  k('A2 công tắc Email / Giới tính ở Hồ sơ bật THEO số chính sách (bản 1 → tắt, bản ≥ 2 → bật) — không phải sửa tay lúc gộp cuối', !!m && m.macDinh === (so >= 2) && /macDinh: PHIEN_BAN_CHINH_SACH >= 2/.test(docTho('src/noiDung/nd/taiKhoan.js')), JSON.stringify(m));
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
