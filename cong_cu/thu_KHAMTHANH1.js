#!/usr/bin/env node
// THỬ KH-AMTHANH-1…4 — màn mở: chạm bất kỳ chỗ nào CHỈ để phát tiếng (không vào App); vào App bằng "Bỏ qua" hoặc tự vào; góc trên trái chỉ hình cái loa, không chữ (chủ quán 25.12 08:11).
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
  k('A1 chamMan CHỈ phát tiếng (nhớ trong phiên), không bao giờ vào app', /const chamMan = \(\) => \{ if \(dangPhat\) return; ghi\(KHOA_AM_THANH, 'on'\); phatAm\(\); \};/.test(md) && !/chamMan[^\n]*vao\(/.test(md));
  k('A2 không còn nút âm thanh bật / tắt (KH-AMTHANH-2): không sndBtn / doiAm; khoá splash.am / splash.batAm bỏ khỏi danh mục', !/sndBtn|doiAm/.test(md) && !/splash\.(am|batAm)'/.test(doc('src/noiDung/nd/khungChung.js')));
  k('A4 góc trên trái CHỈ hình cái loa (KH-AMTHANH-4): ô e3-snd chi-loa, không chữ, không phải nút (aria-hidden, không role / onClick); khoá splash.chamAm bỏ',
    /<div className=\{`e3-snd chi-loa \$\{dangPhat \? 'playing' : 'muted'\}`\} id="nhanAm" aria-hidden="true">\s*<svg className="on"[\s\S]*?<svg className="off"[\s\S]*?<\/svg>\s*<\/div>/.test(md)
    && !/splash\.chamAm/.test(md + doc('src/noiDung/nd/khungChung.js')) && !/id="nhanAm"[^>]*(role=|onClick)/.test(md));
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

  /** Một lần mở App lần đầu trong ngày (có màn mở). `phatLoi`: máy không phát được tiếng. */
  async function mo(ten, { phatLoi = false } = {}, chay) {
    const ctx = await trinh.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(({ phatLoi }) => {
      window.__phat = 0;
      HTMLMediaElement.prototype.play = function () { window.__phat++; if (phatLoi) return Promise.reject(new Error('không phát')); Object.defineProperty(this, 'paused', { value: false, configurable: true }); return Promise.resolve(); };
      HTMLMediaElement.prototype.pause = function () { Object.defineProperty(this, 'paused', { value: true, configurable: true }); };
    }, { phatLoi });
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

  await mo('cham-phat-tieng', {}, async (t) => {
    k('A2 không còn nút âm thanh trên màn mở; còn nút "Bỏ qua"', (await t.locator('#sndBtn, [role=button].e3-snd').count()) === 0 && (await t.locator('#skipBtn').count()) === 1);
    await t.waitForTimeout(1300);
    k('A4 góc màn mở có hình loa gạch, không chữ, trước khi chạm', (await t.locator('#nhanAm.muted').innerText()).trim() === '' && await t.locator('#nhanAm svg.off').isVisible() && !(await t.locator('#nhanAm svg.on').isVisible()));
    await t.locator('#nhanAm').click();
    await t.waitForTimeout(150);
    k('A4 chạm vào hình loa cũng phát tiếng (như chạm màn), không vào App', (await t.evaluate(() => window.__phat)) === 1 && await conMo(t));
    k('A4 đang phát → hình loa có sóng (loa gạch ẩn)', (await t.locator('#nhanAm.playing').count()) === 1 && await t.locator('#nhanAm svg.on').isVisible() && !(await t.locator('#nhanAm svg.off').isVisible()));
    await t.mouse.click(195, 420);
    await t.waitForTimeout(150);
    k('A1 chạm giữa màn mở khi đang phát → không phát lại, màn mở VẪN CÒN', (await t.evaluate(() => window.__phat)) === 1 && await conMo(t));
    k('A1 nhớ "đã bật tiếng" trong phiên', (await t.evaluate(() => sessionStorage.getItem('kh_am_thanh_man_dau'))) === 'on');
    await t.mouse.click(195, 600); await t.waitForTimeout(150);
    k('A1 chạm lần nữa khi đang phát → KHÔNG vào App, không phát chồng', await conMo(t) && (await t.evaluate(() => window.__phat)) === 1);
    await t.locator('#skipBtn').click();
    k('A3 "Bỏ qua" → vào App', await daVao(t));
  });
  await mo('cham-giua-man', {}, async (t) => {
    await t.mouse.click(195, 420); await t.waitForTimeout(150);
    k('A1 chạm giữa màn mở → phát tiếng, màn mở VẪN CÒN', (await t.evaluate(() => window.__phat)) === 1 && await conMo(t));
  });
  await mo('bo-qua', {}, async (t) => {
    await t.locator('#skipBtn').click();
    k('A3 "Bỏ qua" ngay từ đầu → vào App, không phát tiếng', await daVao(t) && (await t.evaluate(() => window.__phat)) === 0);
  });
  await mo('phat-loi', { phatLoi: true }, async (t) => {
    await t.mouse.click(195, 420); await t.waitForTimeout(100);
    await t.mouse.click(195, 420); await t.waitForTimeout(100);
    k('A1 máy không phát được: chạm thử lại, màn mở còn (không vào App nhầm)', (await t.evaluate(() => window.__phat)) === 2 && await conMo(t));
    k('A3 máy không phát được: App vẫn tự vào sau vài giây (không kẹt)', await (async () => { for (let i = 0; i < 80; i++) { if (!(await conMo(t))) return true; await t.waitForTimeout(100); } return false; })());
  });
  await trinh.close();
}
