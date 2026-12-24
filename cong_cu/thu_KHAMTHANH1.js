#!/usr/bin/env node
// THỬ KH-AMTHANH-1 — màn mở: tiếng đang tắt thì chạm LẦN ĐẦU bất kỳ chỗ nào = bật tiếng (ở lại màn mở); chạm lần sau = vào App (chủ quán 24.12).
// Phần 1: đọc nguồn (không trình duyệt) · Phần 2: App thật trong Chromium, `audio.play` được thay để đếm lượt phát (máy không cần loa).
// Chạy: node cong_cu/thu_KHAMTHANH1.js → dòng cuối "n đạt · m hỏng". KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng).
'use strict';
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const doc = (f) => (f.startsWith('src/') ? boChuThich(docTho(f)) : docTho(f));

(async () => {
  console.log('Phần 1 — đọc nguồn');
  const md = doc('src/components/ManDau.jsx');
  k('A1 cả màn mở nhận chạm qua MỘT hàm (chamMan), không gọi thẳng vao', /id="splashOverlay" role="presentation" onClick=\{chamMan\}/.test(md));
  k('A1 chamMan: tiếng tắt + chưa chạm bật tiếng → bật tiếng, nhớ trong phiên, KHÔNG vào app', /if \(tat && !daChamBatAm\.current\) \{ daChamBatAm\.current = true; batAm\(\); return; \}\s*vao\(\);/.test(md) && /const batAm = \(\) => \{ datTat\(false\); ghi\(KHOA_AM_THANH, 'on'\); phatAm\(\); \};/.test(md));
  k('A3 "Bỏ qua" vẫn vào app ngay (chặn nổi bọt lên màn)', /id="skipBtn" onClick=\{\(e\) => \{ e\.stopPropagation\(\); vao\(\); \}\}/.test(md));
  k('A3 tiếng vẫn mặc định TẮT (trình duyệt không cho tự phát) — giữ luật V5', /useState\(\(\) => doc\(KHOA_AM_THANH\) !== 'on'\)/.test(md));

  console.log('Phần 2 — App thật trong Chromium');
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw);
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const esbuild = require('esbuild');
  const goiApp = (await esbuild.build({
    stdin: { contents: `import './main.jsx';`, resolveDir: path.join(GOC, 'src'), loader: 'jsx' },
    bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  })).outputFiles[0].text;
  const cssTron = (f) => doc(f).replace(/@import\s+'\.\/([^']+)';/g, (_, t) => cssTron(path.posix.join(path.posix.dirname(f), t)));
  const css = [...doc('src/main.jsx').matchAll(/import '\.\/(giaoDien\/[^']+\.css)'/g)].map((m) => cssTron('src/' + m[1])).join('\n');
  const URL0 = 'http://kh.test';
  const HTML = doc('index.html').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>').replace('</head>', `<style>${css}</style></head>`);
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });

  /** Một lần mở App lần đầu trong ngày (có màn mở). `phatLoi`: máy không phát được tiếng. `amBat`: phiên này đã bật tiếng. */
  async function mo(ten, { phatLoi = false, amBat = false } = {}, chay) {
    const ctx = await trinh.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(({ phatLoi, amBat }) => {
      window.__phat = 0;
      HTMLMediaElement.prototype.play = function () { window.__phat++; if (phatLoi) return Promise.reject(new Error('không phát')); Object.defineProperty(this, 'paused', { value: false, configurable: true }); return Promise.resolve(); };
      HTMLMediaElement.prototype.pause = function () { Object.defineProperty(this, 'paused', { value: true, configurable: true }); };
      if (amBat) sessionStorage.setItem('kh_am_thanh_man_dau', 'on');
    }, { phatLoi, amBat });
    await ctx.route(`${URL0}/**`, (r) => {
      const p = new URL(r.request().url()).pathname;
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goiApp });
      if (p.startsWith('/api/')) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: [] }) });
      if (/\.[a-z0-9]+$/.test(p)) return r.fulfill({ status: 204, body: '' });
      return r.fulfill({ contentType: 'text/html', body: HTML });
    });
    const t = await ctx.newPage(); const loi = []; t.on('pageerror', (e) => loi.push(e.message)); t.setDefaultTimeout(4000);
    try { await t.goto(URL0 + '/trangchu'); await t.waitForSelector('#splashOverlay'); await chay(t); } catch (e) { k(`ca ${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } finally { await ctx.close(); }
    k(`ca ${ten}: không lỗi JS`, loi.length === 0, loi[0]);
  }
  const conMo = async (t) => (await t.locator('#splashOverlay:not(.hide)').count()) === 1;
  const daVao = async (t) => { for (let i = 0; i < 40; i++) { if ((await t.locator('#splashOverlay:not(.hide)').count()) === 0) return true; await t.waitForTimeout(25); } return false; };

  await mo('cham-bat-tieng', {}, async (t) => {
    await t.mouse.click(195, 420);
    await t.waitForTimeout(150);
    k('A1 chạm giữa màn mở lần đầu → phát tiếng, màn mở VẪN CÒN', (await t.evaluate(() => window.__phat)) === 1 && await conMo(t));
    k('A1 nút âm thanh chuyển sang đang phát (không còn "muted")', !(await t.locator('#sndBtn').getAttribute('class')).includes('muted'));
    k('A1 nhớ "đã bật tiếng" trong phiên', (await t.evaluate(() => sessionStorage.getItem('kh_am_thanh_man_dau'))) === 'on');
    await t.mouse.click(195, 600);
    k('A2 chạm lần hai → vào App', await daVao(t));
  });
  await mo('nut-bat-roi-tat', {}, async (t) => {
    await t.locator('#sndBtn').click(); await t.waitForTimeout(100);
    await t.locator('#sndBtn').click(); await t.waitForTimeout(100);
    const truoc = await t.evaluate(() => window.__phat);
    await t.mouse.click(195, 420);
    k('A2 khách bấm nút bật rồi TẮT tiếng → chạm màn là vào App, không phát lại (soát vòng 1)', truoc === 1 && await daVao(t) && (await t.evaluate(() => window.__phat)) === 1);
  });
  await mo('bo-qua', {}, async (t) => {
    await t.locator('#skipBtn').click();
    k('A3 "Bỏ qua" → vào App ngay, không phát tiếng', await daVao(t) && (await t.evaluate(() => window.__phat)) === 0);
  });
  await mo('da-bat-trong-phien', { amBat: true }, async (t) => {
    await t.waitForTimeout(100);
    const truoc = await t.evaluate(() => window.__phat);
    await t.mouse.click(195, 420);
    k('A2 tiếng đã bật trong phiên → chạm lần đầu vào App luôn (không phát lại)', await daVao(t) && (await t.evaluate(() => window.__phat)) === truoc);
  });
  await mo('phat-loi', { phatLoi: true }, async (t) => {
    await t.mouse.click(195, 420);
    await t.waitForTimeout(100);
    k('A2 máy không phát được: chạm lần đầu thử phát, màn mở còn', (await t.evaluate(() => window.__phat)) === 1 && await conMo(t));
    await t.mouse.click(195, 420);
    k('A2 máy không phát được: chạm lần hai vẫn vào App (không kẹt)', await daVao(t));
  });
  await trinh.close();
}
