#!/usr/bin/env node
// THỬ KH-AASA-1 (+ KH-FACEID-0) — tệp apple-app-site-association: link tuquyduong.com mở thẳng App iPhone, trừ /admin; webcredentials cho Face ID tự điền mật khẩu. Chỉ đọc tệp tĩnh (không mạng, không trình duyệt).
// Chạy: node cong_cu/thu_KHAASA1.js → dòng cuối "n đạt · m hỏng". Có dist/ (sau vite build) thì so thêm bản dựng.
'use strict';
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const TEP = 'public/.well-known/apple-app-site-association';
const ID_APP = 'H63NR49G2U.com.tuquyduong.app';
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const co = (f) => fs.existsSync(path.join(GOC, f));
const doc = (f) => fs.readFileSync(path.join(GOC, f), 'utf8');

// Khối _headers: dòng đường dẫn (không thụt) + các dòng thụt 2 dấu cách kế tiếp.
const khoiHeaders = (txt) => {
  const kq = [];
  for (const dong of txt.split(/\r?\n/)) {
    if (/^\S/.test(dong)) kq.push({ duong: dong.trim(), dong: [] });
    else if (dong.trim() && kq.length) kq[kq.length - 1].dong.push(dong);
  }
  return kq;
};

console.log('— A1 tệp apple-app-site-association');
k('tệp có ở public/.well-known/ (không đuôi)', co(TEP) && !co(TEP + '.json'), co(TEP + '.json') ? 'có đuôi .json' : 'chưa có tệp');
let nd = null, goc = '';
if (co(TEP)) {
  const buf = fs.readFileSync(path.join(GOC, TEP));
  goc = buf.toString('utf8');
  k('cỡ ≤ 128 KB', buf.length <= 128 * 1024, buf.length + ' byte');
  k('mã UTF-8 sạch, không BOM, không ký tự lỗi', buf[0] !== 0xEF && !goc.includes('�'));
  try { nd = JSON.parse(goc); } catch (e) { nd = null; }
  k('JSON hợp lệ', nd !== null);
  k('thụt bằng dấu cách, mỗi cấp 2 dấu cách (không tab)', !/\t/.test(goc) && goc.split('\n').every((d) => (d.match(/^ */)[0].length % 2) === 0));
}
const chiTiet = nd && nd.applinks && Array.isArray(nd.applinks.details) ? nd.applinks.details : [];
const d0 = chiTiet[0] || {};
const tp = Array.isArray(d0.components) ? d0.components : [];
k('applinks.details có đúng MỘT mục', chiTiet.length === 1);
k(`appIDs đúng MỘT chuỗi ${ID_APP}`, Array.isArray(d0.appIDs) && d0.appIDs.length === 1 && d0.appIDs[0] === ID_APP, JSON.stringify(d0.appIDs));
k('components có đúng hai thành phần', tp.length === 2);
k('thành phần ĐẦU loại /admin* (exclude: true)', !!tp[0] && tp[0]['/'] === '/admin*' && tp[0].exclude === true, JSON.stringify(tp[0]));
k('thành phần SAU là /* (không loại)', !!tp[1] && tp[1]['/'] === '/*' && !tp[1].exclude, JSON.stringify(tp[1]));
k('thành phần loại /admin* giữ chữ có dấu trong comment', !!tp[0] && typeof tp[0].comment === 'string' && /quản trị/.test(tp[0].comment) && /App/.test(tp[0].comment));
// KH-FACEID-0 (chủ quán 25.12): mở webcredentials để iPhone tự điền mật khẩu đã lưu (Face ID) cả trong App iPhone — cùng MỘT App ID, không thêm gì khác
const wc = nd && nd.webcredentials;
k(`webcredentials.apps đúng MỘT chuỗi ${ID_APP} (Face ID tự điền mật khẩu trong App iPhone)`, !!wc && Array.isArray(wc.apps) && wc.apps.length === 1 && wc.apps[0] === ID_APP && Object.keys(wc).length === 1, JSON.stringify(wc));
k('tệp chỉ có hai khoá applinks + webcredentials', nd !== null && JSON.stringify(Object.keys(nd)) === JSON.stringify(['applinks', 'webcredentials']), nd ? Object.keys(nd).join(', ') : '');

console.log('— A2 public/_headers');
const kh = khoiHeaders(co('public/_headers') ? doc('public/_headers') : '');
const AASA = kh.find((b) => b.duong === '/.well-known/apple-app-site-association');
k('có khối /.well-known/apple-app-site-association', !!AASA);
k('khối đó đúng một dòng "  Content-Type: application/json" (thụt 2 dấu cách)', !!AASA && AASA.dong.length === 1 && AASA.dong[0] === '  Content-Type: application/json', AASA ? JSON.stringify(AASA.dong) : '');

console.log('— A4 khối _headers cũ giữ nguyên, thứ tự cũ');
const cu = [['/sw.js', 'no-cache'], ['/index.html', 'no-cache'], ['/', 'no-cache'], ['/assets/*', 'public, max-age=31536000, immutable']];
cu.forEach(([duong, cc], i) => {
  const b = kh[i];
  k(`khối ${i + 1} vẫn là ${duong} → Cache-Control: ${cc}`, !!b && b.duong === duong && b.dong.length === 1 && b.dong[0] === '  Cache-Control: ' + cc, b ? b.duong + ' ' + JSON.stringify(b.dong) : 'thiếu khối');
});

console.log('— A3 bản dựng (chỉ khi có dist/)');
if (!co('dist')) console.log('  · không có dist/ — bỏ qua (kiểm ở node kiem_tra_truoc_khi_giao.js --day-du)');
else {
  const dTep = 'dist/.well-known/apple-app-site-association';
  k('dist/.well-known/apple-app-site-association có và y hệt tệp nguồn (byte)', co(dTep) && co(TEP) && fs.readFileSync(path.join(GOC, dTep)).equals(fs.readFileSync(path.join(GOC, TEP))));
  k('dist/_headers y hệt public/_headers', co('dist/_headers') && doc('dist/_headers') === doc('public/_headers'));
}

console.log(`\n${dat} đạt · ${hong} hỏng`);
process.exit(hong ? 1 : 0);
