#!/usr/bin/env node
// THỬ KH-DIA-CHI-CS — địa chỉ người bán ở Điều 1 Chính sách riêng tư (bản đang dùng) + Điều kiện giao dịch chung đúng giấy chứng nhận ATTP (chủ quán 13.12 16:26).
// Sửa lỗi chữ, KHÔNG đổi phiên bản đồng ý (khách đã đồng ý không bị hỏi lại). Không trình duyệt.
// Chạy: node cong_cu/thu_KHDIACHICS.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const DUNG = 'Địa chỉ: Nhà liền kề 4, ngõ 129D đường Trương Định, phường Tương Mai, thành phố Hà Nội';
const CU = 'Liền kề 4 - 129 Trương Định';

(async () => {
  let CS = {};
  try { CS = await import(pathToFileURL(path.join(GOC, 'src/chinhSach.js')).href); } catch (e) { CS = { loi: String(e && e.message) }; }
  // Điều kiện lên bản 2 (chủ quán 24.12, KH-HD64): phiên bản ĐỒNG Ý (= Chính sách) lúc đó giữ 2; lên 3 ngày 25.12 vì thêm dữ liệu Face ID (FACEID-1); địa chỉ đúng ở cả bản 1 (đã phát hành) lẫn bản đang dùng.
  k('A0 phiên bản đồng ý: Chính sách từ 4 trở lên (KH-CS-4, chủ quán 26.12); Điều kiện đang dùng bản 2', CS.PHIEN_BAN_CHINH_SACH >= 4 && CS.PHIEN_BAN_DIEU_KIEN === 2, JSON.stringify(CS));
  for (const [ten, tep] of [['Chính sách riêng tư (bản trước)', 'src/noiDung/coDinh/chinh_sach_v2.md'], ['Chính sách riêng tư (bản 3)', 'src/noiDung/coDinh/chinh_sach_v3.md'], ['Chính sách riêng tư (đang dùng)', `src/noiDung/coDinh/chinh_sach_v${CS.PHIEN_BAN_CHINH_SACH}.md`], ['Điều kiện giao dịch chung (bản 1)', 'src/noiDung/coDinh/dieu_kien_v1.md'], ['Điều kiện giao dịch chung (bản 2)', 'src/noiDung/coDinh/dieu_kien_v2.md']]) {
    const s = doc(tep), dong = s.split('\n');
    const d1 = dong.slice(dong.findIndex((x) => /^## Điều 1\./.test(x)), dong.findIndex((x) => /^## Điều 2\./.test(x)));
    k(`A1 ${ten}: Điều 1 có đúng dòng "${DUNG}" (theo giấy ATTP)`, d1.includes(DUNG), d1.find((x) => /^Địa chỉ:/.test(x)));
    k(`A2 ${ten}: không còn địa chỉ cũ "${CU}"`, s.length > 200 && !s.includes(CU));
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
