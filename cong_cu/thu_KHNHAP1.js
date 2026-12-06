#!/usr/bin/env node
// THỬ KH-NHAP-PHONG-1 (chủ quán 06.12) — iPhone tự phóng khi chạm ô nhập chữ < 16px và không thu lại khi nhập xong.
// Chủ quán chọn: GIỮ cỡ chữ demo, App tự thu lại khi rời ô nhập (src/khungNhin.js: laONhap, sauKhiRoiO; theoDoiKhungNhin nghe focusout).
// Chỉ hàm thuần + đọc code (không cần trình duyệt: Chromium không mô phỏng được việc iPhone tự phóng). Dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 400) : ''}`); }
};
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const doc = (f) => { try { return boChuThich(fs.readFileSync(path.join(GOC, f), 'utf8')); } catch { return ''; } };

// Máy giả: thẻ meta + hẹn giờ ghi lại; activeElement đặt được.
function mayGia({ scale = 1.3, active = null } = {}) {
  const goc = 'width=device-width, initial-scale=1.0, viewport-fit=cover';
  const ghi = [];
  const the = { _c: goc, getAttribute: () => the._c, setAttribute: (_, v) => { the._c = v; ghi.push(v); } };
  const hen = [];
  const win = { scrollX: 0, scrollY: 0, visualViewport: { scale }, scrollTo: () => {}, setTimeout: (f, ms) => { hen.push([f, ms]); return hen.length; } };
  const docu = { visibilityState: 'visible', activeElement: active, querySelector: (s) => (/viewport/.test(s) ? the : null) };
  return { win, docu, the, goc, ghi, hen, chayHen: () => { while (hen.length) hen.shift()[0](); } };
}

(async () => {
  let KN;
  try { KN = await import(pathToFileURL(path.join(GOC, 'src/khungNhin.js')).href); } catch (e) { KN = {}; k('nạp src/khungNhin.js', false, e && e.message); }

  console.log('A1. laONhap — chỗ gõ chữ làm iPhone tự phóng');
  const f = KN.laONhap;
  k('A1 có hàm laONhap', typeof f === 'function');
  if (typeof f === 'function') {
    const ca = [
      [{ tagName: 'INPUT', type: 'text' }, true, 'ô chữ'], [{ tagName: 'INPUT', type: 'tel' }, true, 'ô số điện thoại'],
      [{ tagName: 'INPUT', type: 'password' }, true, 'ô mật khẩu'], [{ tagName: 'INPUT', type: 'search' }, true, 'ô tìm món'],
      [{ tagName: 'INPUT', type: 'date' }, true, 'ô ngày'], [{ tagName: 'INPUT' }, true, 'input không ghi type = text'],
      [{ tagName: 'input', type: 'email' }, true, 'tên thẻ chữ thường'], [{ tagName: 'TEXTAREA' }, true, 'ô ghi chú'], [{ tagName: 'SELECT' }, true, 'ô chọn'],
      [{ tagName: 'DIV', isContentEditable: true }, true, 'vùng contenteditable'],
      [{ tagName: 'INPUT', type: 'checkbox' }, false, 'ô tích'], [{ tagName: 'INPUT', type: 'radio' }, false, 'nút chọn'],
      [{ tagName: 'INPUT', type: 'button' }, false, 'nút'], [{ tagName: 'INPUT', type: 'file' }, false, 'chọn tệp'],
      [{ tagName: 'BUTTON' }, false, 'nút bấm'], [{ tagName: 'DIV' }, false, 'khối thường'], [null, false, 'null'], [{}, false, 'không tagName'],
    ];
    for (const [el, mong, ten] of ca) k(`A1 laONhap(${ten}) = ${mong}`, f(el) === mong);
  }

  console.log('A2. sauKhiRoiO — rời ô nhập thì thu lại, sang ô khác thì để yên');
  const g = KN.sauKhiRoiO;
  k('A2 có hàm sauKhiRoiO và CHO_ROI_O (ms, 100–1000)', typeof g === 'function' && Number.isInteger(KN.CHO_ROI_O) && KN.CHO_ROI_O >= 100 && KN.CHO_ROI_O <= 1000);
  if (typeof g === 'function') {
    let m = mayGia({ scale: 1.3, active: { tagName: 'BODY' } });
    g(m.win, m.docu);
    k('A2 KHÔNG làm gì ngay (chờ hẹn giờ CHO_ROI_O)', m.ghi.length === 0 && m.hen.length === 1 && m.hen[0][1] === KN.CHO_ROI_O);
    m.chayHen();
    k('A2 đang phóng 1,3, rời ô (không ô nào được chọn) → tạm maximum-scale=1 rồi trả lại đúng thẻ meta gốc (vẫn chụm phóng được)',
      m.ghi.some((v) => /maximum-scale=1/.test(v)) && m.the._c === m.goc, JSON.stringify(m.ghi));
    m = mayGia({ scale: 1.3, active: { tagName: 'INPUT', type: 'text' } });
    g(m.win, m.docu); m.chayHen();
    k('A2 rời ô này sang ô nhập khác → để yên (không thu khi khách đang nhập tiếp)', m.ghi.length === 0, JSON.stringify(m.ghi));
    m = mayGia({ scale: 1, active: null });
    g(m.win, m.docu); m.chayHen();
    k('A2 không phóng → không đụng thẻ meta', m.ghi.length === 0, JSON.stringify(m.ghi));
  }

  console.log('A3. Chỗ gọi');
  const kn = doc('src/khungNhin.js');
  k('A3 theoDoiKhungNhin nghe focusout (pha bắt) và chỉ gọi sauKhiRoiO khi đích là ô nhập',
    /document\.addEventListener\('focusout',\s*\(e\)\s*=>\s*\{\s*if \(laONhap\(e\.target\)\) sauKhiRoiO\(window, document\);\s*\},\s*true\)/.test(kn));
  k('A3 vẫn nghe visibilitychange + pageshow (KH-IOS-WEB-5 giữ nguyên)', /addEventListener\('visibilitychange', chay\)/.test(kn) && /addEventListener\('pageshow', chay\)/.test(kn));
  k('A3 không thêm maximum-scale cố định vào index.html (chủ quán 05.12: không cấm chụm phóng)', !/maximum-scale/.test(doc('index.html')));
  const css = fs.readdirSync(path.join(GOC, 'src/giaoDien')).filter((x) => x.endsWith('.css')).map((x) => doc('src/giaoDien/' + x)).join('\n');
  k('A3 không đổi cỡ chữ ô nhập lên 16px cho mọi ô (chủ quán chọn GIỮ cỡ chữ demo)', !/(^|\})\s*(input|textarea|select)(\s*,\s*(input|textarea|select))*\s*\{[^}]*font-size\s*:\s*16px/.test(css));

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
