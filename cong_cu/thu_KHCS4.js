#!/usr/bin/env node
// THỬ KH-CS-4 — Chính sách riêng tư bản 4: thêm App trên điện thoại Android (chủ quán duyệt chữ 26.12 19:34). Lên bản 5 thì sửa A1 và chuyển phần ghim sang bài mới.
// Chạy: node cong_cu/thu_KHCS4.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');
const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); } };
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href).catch((e) => ({ loi: String(e && e.message) }));
(async () => {
  const CS = await nap('src/chinhSach.js');
  const v3 = doc('src/noiDung/coDinh/chinh_sach_v3.md'), v4 = doc('src/noiDung/coDinh/chinh_sach_v4.md');
  const dieu = (n) => CS.trichDieu(v4, n);
  k('A1 App dùng Chính sách số 4; khách đồng ý bản 3 được hỏi một lần, đồng ý bản 4 rồi thì thôi, khách chưa đăng nhập không hỏi',
    CS.PHIEN_BAN_CHINH_SACH === 4 && CS.canHoiDongY({ dong_y_phien_ban: 3 }) && !CS.canHoiDongY({ dong_y_phien_ban: 4 }) && !CS.canHoiDongY(null), String(CS.PHIEN_BAN_CHINH_SACH));
  k('A2 bản 3 đã phát hành giữ từng byte', crypto.createHash('sha256').update(v3).digest('hex') === 'bd0258420363dfaec3e0c34c80ecb74c98a79dea12295ffbd962394fe9ef36b8');
  const a = v3.split('\n'), b = v4.split('\n'), khac = b.map((x, i) => (x !== a[i] ? i : -1)).filter((i) => i >= 0);
  k('A3 bản 4 cùng số dòng, chỉ khác đúng 5 dòng: áp dụng, mở đầu, hai đoạn Điều 4, hiệu lực', a.length === b.length && khac.length === 5
    && /^\*\(Áp dụng/.test(b[khac[0]]) && /^Hộ kinh doanh/.test(b[khac[1]]) && /^Kế hoạch, nhắc/.test(b[khac[2]]) && /^Khi bạn đăng xuất/.test(b[khac[3]]) && /^\*\*Ngày có hiệu lực/.test(b[khac[4]]), JSON.stringify(khac));
  const goBo = [ // bỏ đúng những cụm đã duyệt thì phải ra lại bản 3 → không lọt chữ nào chủ quán chưa duyệt
    ' và điện thoại Android,', ' và điện thoại Android,', ' hoặc App trên Android', ' Mục nhắc uống thuốc và chu kỳ chỉ có trên App iPhone và trang web, không có trong App trên Android.',
    ' Riêng App trên Android dùng chung bộ nhớ với trình duyệt trên máy, nên gỡ App có thể chưa xoá các dữ liệu này. Bạn đăng xuất trước khi gỡ App (còn lại hai mục nêu trên), hoặc xoá dữ liệu của trang tuquyduong.com trong trình duyệt để xoá hết.',
  ];
  const boHieuLuc = (t) => t.replace(/ So với bản trước[^\n]*/, '');
  k('A4 bỏ các cụm chủ quán duyệt → ra lại đúng bản 3 (trừ câu "So với bản trước")', !!v4 && boHieuLuc(goBo.reduce((t, c) => (t.includes(c) ? t.replace(c, '') : t + '!'), v4)) === boHieuLuc(v3));
  k('A5 dòng hiệu lực: có ngày, nói bản này thêm App trên điện thoại Android', /\*\*Ngày có hiệu lực: \d+ tháng \d+ năm 2026\.\*\* So với bản trước, bản này bổ sung nội dung về App trên điện thoại Android/.test(v4));

  // Chữ "đăng xuất … còn lại hai mục" phải đúng việc App làm: chạy đăng xuất thật trên kho giả
  const LM = await nap('src/luuMay.js');
  const kho = new Map(); const k1 = { getItem: (x) => (kho.has(x) ? kho.get(x) : null), setItem: (x, y) => kho.set(x, String(y)), removeItem: (x) => kho.delete(x) };
  for (const x of [...(LM.KHOA_DU_LIEU || []), LM.KHOA_CHU, 'kh_sdt_may', 'kh_passkey_may']) k1.setItem(typeof x === 'string' ? x : String(x), '1');
  if (LM.xoaTatCa) LM.xoaTatCa(k1);
  k('A6 đăng xuất xoá mọi dữ liệu khách trên máy, còn đúng hai mục: số điện thoại đăng nhập gần nhất, dấu Face ID — khớp Điều 4', !!v4 && kho.size === 2 && kho.has('kh_sdt_may') && kho.has('kh_passkey_may')
    && /KHOA_SDT_MAY = 'kh_sdt_may'/.test(doc('src/luongDangNhap.js')) && /KHOA_MAY = 'kh_passkey_may'/.test(doc('src/passkey.js')) && /trừ số điện thoại đăng nhập gần nhất .* và dấu ghi nhớ đăng nhập bằng Face ID/.test(dieu(4)), [...kho.keys()].join(','));
  k('A7 Điều 7 (trang /xoa-tai-khoan trích) và email liên hệ không đổi so với bản 3', dieu(7).length > 500 && dieu(7) === CS.trichDieu(v3, 7) && CS.emailChinhSach(v4) === 'lienhe@tuquyduong.com');
  const dem = (t) => CS.khoiChinhSach(t).map((x) => x.loai).join(' ');
  k('A8 trang Chính sách chia khối bản 4 y như bản 3', !!v4 && dem(v4) === dem(v3));
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
