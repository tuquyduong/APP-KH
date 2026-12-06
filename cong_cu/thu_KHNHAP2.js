#!/usr/bin/env node
// THỬ KH-NHAP-PHONG-2 (chủ quán 06.12) — iPhone: chạm ô nhập KHÔNG được tự phóng màn, không đổi cỡ chữ demo.
// Cách chắc chắn: trên máy iOS thẻ meta viewport LUÔN có maximum-scale=1 (không tự phóng khi chạm ô nhập; Safari vẫn cho chụm phóng — WKWebView thì chờ thử tay, xem trang_thai.md); Android / máy tính không đổi.
// Bài chỉ kiểm chuỗi thẻ meta (máy giả + Chromium) — việc iOS phóng / thu thật chỉ thử tay được.
// Phần 1 (luôn chạy): hàm thuần src/khungNhin.js với navigator / document giả. Phần 2 (Chromium, đổi userAgent): App thật mở /menu.
// Chạy: node cong_cu/thu_KHNHAP2.js → dòng cuối "n đạt · m hỏng". KHONG_TRINH_DUYET=1 → bỏ Phần 2.
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 500) : ''}`); }
};
const J = JSON.stringify;
const GOC_META = 'width=device-width, initial-scale=1.0, viewport-fit=cover';
const UA = {
  iPhone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
  iPad: 'Mozilla/5.0 (iPad; CPU OS 12_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/12.1 Mobile/15E148 Safari/604.1',
  iPod: 'Mozilla/5.0 (iPod touch; CPU iPhone OS 12_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
  android: 'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
  windows: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
};
const NAV = {
  iPhone: { userAgent: UA.iPhone, maxTouchPoints: 5 }, iPad: { userAgent: UA.iPad, maxTouchPoints: 5 }, iPod: { userAgent: UA.iPod, maxTouchPoints: 5 },
  iPadOS: { userAgent: UA.mac, maxTouchPoints: 5 }, mac: { userAgent: UA.mac, maxTouchPoints: 0 }, android: { userAgent: UA.android, maxTouchPoints: 5 },
  windows: { userAgent: UA.windows, maxTouchPoints: 0 }, rong: {},
};

// Máy giả: navigator + thẻ meta + hẹn giờ ghi lại (chạy hẹn bằng chayHen).
function mayGia(nav, { scale = 1, scrollX = 0 } = {}) {
  const ghi = [], hen = [];
  const the = { _c: GOC_META, getAttribute: () => the._c, setAttribute: (_, v) => { the._c = v; ghi.push(v); } };
  const win = { navigator: nav, scrollX, scrollY: 0, visualViewport: { scale }, scrollTo() {}, setTimeout: (f) => { hen.push(f); return hen.length; }, addEventListener() {} };
  const docu = { visibilityState: 'visible', querySelector: (s) => (/viewport/.test(s) ? the : null), addEventListener() {} };
  return { win, docu, the, ghi, chayHen: () => { while (hen.length) hen.shift()(); } };
}
const soMax = (c) => (c.match(/maximum-scale/g) || []).length;
const coDinh = (c) => soMax(c) === 1 && /maximum-scale=1$/.test(c) && c.startsWith(GOC_META);

(async () => {
  console.log('Phần 1 — src/khungNhin.js (hàm thuần)');
  let KN = {};
  try { KN = await import(pathToFileURL(path.join(GOC, 'src/khungNhin.js')).href); } catch (e) { k('nạp src/khungNhin.js', false, e && e.message); }
  const { laMayIOS, khoaTuPhongIOS, chuanLaiKhungNhin, theoDoiKhungNhin } = KN;

  k('A1 có hàm laMayIOS(navigator)', typeof laMayIOS === 'function');
  if (typeof laMayIOS === 'function') {
    for (const [ten, mong] of [['iPhone', true], ['iPad', true], ['iPod', true], ['iPadOS', true], ['mac', false], ['android', false], ['windows', false], ['rong', false]])
      k(`A1 laMayIOS(${ten}) = ${mong}`, laMayIOS(NAV[ten]) === mong);
    k('A1 laMayIOS() / laMayIOS(null) = false (không ném lỗi)', laMayIOS() === false && laMayIOS(null) === false);
  }

  k('A1 có hàm khoaTuPhongIOS(win, doc)', typeof khoaTuPhongIOS === 'function');
  if (typeof khoaTuPhongIOS === 'function') {
    for (const ten of ['iPhone', 'iPad', 'iPadOS']) {
      const m = mayGia(NAV[ten]);
      khoaTuPhongIOS(m.win, m.docu); khoaTuPhongIOS(m.win, m.docu);
      k(`A1 [${ten}] meta có maximum-scale=1 đúng MỘT lần, phần gốc giữ nguyên (gọi hai lần không nhân đôi)`, coDinh(m.the._c), m.the._c);
    }
    // khung App iPhone: userAgent không chứa iPhone mà window.Capacitor báo ios (src/iphone.js trongAppIphone)
    globalThis.window = { Capacitor: { isNativePlatform: () => true, getPlatform: () => 'ios' } };
    const m = mayGia(NAV.rong);
    khoaTuPhongIOS(m.win, m.docu);
    k('A1 [khung App iPhone, userAgent lạ] meta có maximum-scale=1', coDinh(m.the._c), m.the._c);
    globalThis.window = { Capacitor: { isNativePlatform: () => true, getPlatform: () => 'android' } };
    const ma = mayGia(NAV.android);
    khoaTuPhongIOS(ma.win, ma.docu);
    k('A2 [khung Capacitor Android] meta KHÔNG đổi', ma.ghi.length === 0 && ma.the._c === GOC_META, J(ma.ghi));
    delete globalThis.window;
    for (const ten of ['android', 'windows', 'mac']) {
      const x = mayGia(NAV[ten]);
      khoaTuPhongIOS(x.win, x.docu);
      k(`A2 [${ten}] khoaTuPhongIOS KHÔNG đụng thẻ meta (máy không phải iOS giữ nguyên)`, x.ghi.length === 0 && x.the._c === GOC_META, J(x.ghi));
    }
  }

  k('A1 có hàm theoDoiKhungNhin', typeof theoDoiKhungNhin === 'function');
  if (typeof theoDoiKhungNhin === 'function') {
    for (const [ten, mong] of [['iPhone', true], ['android', false]]) {
      const m = mayGia(NAV[ten]);
      globalThis.window = m.win; globalThis.document = m.docu;
      try { theoDoiKhungNhin(); } catch (e) { k(`theoDoiKhungNhin [${ten}] chạy không lỗi`, false, e && e.message); }
      delete globalThis.window; delete globalThis.document;
      k(`A${mong ? 1 : 2} [${ten}] mở App (theoDoiKhungNhin) → meta ${mong ? 'CÓ' : 'KHÔNG có'} maximum-scale`, mong ? coDinh(m.the._c) : m.the._c === GOC_META, m.the._c);
    }
  }

  if (typeof chuanLaiKhungNhin === 'function' && typeof khoaTuPhongIOS === 'function') {
    for (const ten of ['iPhone', 'iPadOS']) {
      const m = mayGia(NAV[ten], { scale: 1.3, scrollX: 20 });
      khoaTuPhongIOS(m.win, m.docu); const coDinhIOS = m.the._c, truocCL = m.ghi.length;
      chuanLaiKhungNhin(m.win, m.docu); chuanLaiKhungNhin(m.win, m.docu); m.chayHen();
      const ghiCL = m.ghi.slice(truocCL);
      k(`A1 [${ten}] đang phóng 1,3 → chuanLaiKhungNhin (gọi nối hai lần, chạy hết hẹn giờ) → mọi lần ghi VẪN có maximum-scale=1, cuối cùng đúng bản cố định`,
        m.the._c === coDinhIOS && coDinh(m.the._c) && ghiCL.every((c) => /maximum-scale=1\b/.test(c) && c.startsWith(GOC_META)), J(ghiCL));
      k(`A1 [${ten}] … và có ghi một chuỗi KHÁC bản cố định (ghi lại y hệt thì iOS không chuẩn lại — lớp dự phòng KH-IOS-WEB-5 phải còn tác dụng)`,
        ghiCL.some((c) => c !== coDinhIOS), J(ghiCL));
      const b = mayGia(NAV[ten]);
      khoaTuPhongIOS(b.win, b.docu); const truoc = b.ghi.length;
      k(`A1 [${ten}] không phóng → chuanLaiKhungNhin không đụng thẻ meta`, chuanLaiKhungNhin(b.win, b.docu) === false && (b.chayHen(), b.ghi.length === truoc && coDinh(b.the._c)), J(b.ghi));
    }
    const a = mayGia(NAV.android, { scale: 1.3 });
    khoaTuPhongIOS(a.win, a.docu); chuanLaiKhungNhin(a.win, a.docu);
    const tam = a.the._c; a.chayHen();
    k('A2 [android] đang phóng → tạm thêm maximum-scale=1 rồi trả lại đúng meta gốc (cách cũ KH-IOS-WEB-5)', /maximum-scale=1/.test(tam) && a.the._c === GOC_META, J(a.ghi));
  }

  console.log('A4. index.html giữ nguyên viewport gốc');
  const html = fs.readFileSync(path.join(GOC, 'index.html'), 'utf8');
  k('A4 index.html: <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover"> (không maximum-scale)',
    html.includes(`<meta name="viewport" content="${GOC_META}" />`) && !/maximum-scale/.test(html));

  console.log('Phần 2 — App thật trong Chromium (đổi userAgent)');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const { dungMay } = require('./thu_KHMUA1b.js');
  const { trinh, may, mo } = await dungMay(pw, k);
  const doMeta = (ten, nav, mong) => may(`nhap2-${ten}`, { dn: false }, async ({ t }) => {
    await t.addInitScript((n) => { for (const [x, v] of Object.entries(n)) Object.defineProperty(Navigator.prototype, x, { configurable: true, get: () => v }); }, nav);
    await mo(t, '/menu');
    const luc = await t.evaluate(() => document.querySelector('meta[name=viewport]').getAttribute('content'));
    // giả "đang phóng 1,2" rồi quay lại App (visibilitychange + pageshow) và rời ô tìm món (focusout) → chuanLaiKhungNhin chạy
    const { sau, ghi } = await t.evaluate(async () => {
      const meta = document.querySelector('meta[name=viewport]'), ghi = [];
      new MutationObserver(() => ghi.push(meta.getAttribute('content'))).observe(meta, { attributes: true });
      Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => ({ scale: 1.2, addEventListener() {}, removeEventListener() {} }) });
      document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pageshow'));
      const o = document.querySelector('input'); if (o) { o.focus(); o.blur(); }
      await new Promise((x) => setTimeout(x, 600));
      return { sau: meta.getAttribute('content'), ghi };
    });
    if (mong) {
      k(`A1 Chromium [${ten}] mở /menu → meta có maximum-scale=1`, coDinh(luc), luc);
      k(`A1 Chromium [${ten}] đang phóng → quay lại App + rời ô nhập → mọi lần ghi VẪN có maximum-scale=1, cuối cùng đúng bản cố định`, coDinh(sau) && ghi.every((c) => /maximum-scale=1\b/.test(c)), J({ sau, ghi }));
      k(`A1 Chromium [${ten}] … và có ghi chuỗi KHÁC bản cố định (chuẩn lại thật)`, ghi.some((c) => c !== sau), J(ghi));
    } else {
      k(`A2 Chromium [${ten}] mở /menu → meta KHÔNG có maximum-scale`, luc === GOC_META, luc);
      k(`A2 Chromium [${ten}] đang phóng → quay lại App → tạm thêm maximum-scale=1 rồi trả lại đúng meta gốc`, sau === GOC_META && ghi.some((c) => /maximum-scale=1/.test(c)), J({ sau, ghi }));
    }
  });
  await doMeta('iPhone', NAV.iPhone, true);
  await doMeta('iPadOS', NAV.iPadOS, true);
  await doMeta('android', NAV.android, false);
  await trinh.close();
}
