// KH-KIEU-1 — tệp kiểu / tệp JS chính tải hỏng thì trang tự xin lại (trước đây hỏng một lần là mất hết màu tới lần mở sau).
// Phần 1: đoạn mã ở index.html và sw.js chạy trong vm. Phần 2: App dựng thật trong Chromium, máy chủ cố ý trả hỏng. KHONG_TRINH_DUYET=1 → bỏ phần 2.
// Chạy: node cong_cu/thu_KHKIEU1.js → dòng cuối "n đạt · m hỏng".
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const http = require('http');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const thu = async (ten, f) => { try { await f(); } catch (e) { k(`${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } };
const html = fs.readFileSync(path.join(GOC, 'index.html'), 'utf8');
const MIEN = 'https://tuquyduong.com';

/** Chạy đoạn mã của index.html với trang giả → { no(the), them: [thẻ xin lại], cho: [giây chờ] }. */
function trangGia() {
  const ma = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((x) => x.includes('lai=')) || '';
  const nghe = [], them = [], cho = [];
  const ctx = vm.createContext({
    location: { origin: MIEN }, Math,
    setTimeout: (f, ms) => { cho.push(ms); f(); },
    document: { createElement: (t) => ({ tagName: t.toUpperCase() }), head: { appendChild: (x) => them.push(x) },
      addEventListener: (ten, f, bat) => { if (bat === true) nghe.push([ten, f]); } },
  });
  if (ma) vm.runInContext(ma, ctx);
  const bao = (type) => (the) => nghe.forEach(([ten, f]) => ten === type && f({ type, target: the }));
  return { co: !!ma && nghe.map(([t]) => t).sort().join() === 'error,load', no: bao('error'), xong: bao('load'), them, cho };
}
const css = (href) => ({ tagName: 'LINK', rel: 'stylesheet', href });
const js = (src) => ({ tagName: 'SCRIPT', type: 'module', src });

/** sw.js với mạng giả: `tra` là danh sách câu trả lời lần lượt. */
async function hoiSW(tra, { putLoi = false, putTre = false } = {}) {
  const res = (than, loai, status) => ({ ok: status < 400, status, type: 'basic', redirected: false, headers: { get: () => loai }, clone: () => res(than, loai, status), than });
  const kho = new Map(), xin = [], diaChi = [], nghe = {}, nen = [];
  const caches = { match: async (x) => kho.get(x), open: async () => ({ put: async (p, r) => { if (putTre) await new Promise((x) => setTimeout(x, 20)); if (putLoi) throw new Error('QuotaExceededError'); kho.set(p, r); }, match: async (p) => kho.get(p) }), keys: async () => [] };
  const self = { location: { origin: MIEN }, addEventListener: (t, f) => { nghe[t] = nghe[t] || f; }, skipWaiting() {}, clients: { claim() {} } };
  const ctx = vm.createContext({ self, caches, URL, setTimeout, Promise, Response: { error: () => ({ loi: true }) },
    fetch: async (p, o) => { xin.push(o && o.cache); diaChi.push(p); const x = tra[xin.length - 1]; if (!x) throw new TypeError('Failed to fetch'); return res(...x); } });
  vm.runInContext(fs.readFileSync(path.join(GOC, 'public/sw.js'), 'utf8'), ctx, { filename: 'sw.js' });
  let kq;
  nghe.fetch({ request: { url: `${MIEN}/assets/index-A.css?lai=1`, method: 'GET', mode: 'cors' }, respondWith: (h) => { kq = h; }, waitUntil: (h) => nen.push(h) });
  const r = await Promise.resolve(kq).catch(() => ({ nem: true }));
  await Promise.all(nen);
  return { r, xin, diaChi, luu: kho.get('/assets/index-A.css') };
}
const DEP = ['css', 'text/css', 200], HTM = ['<html>', 'text/html', 200], H503 = ['x', 'text/plain', 503];

(async () => {
  console.log('Phần 1 — đoạn mã ở index.html, sw.js');
  await thu('B', async () => {
    const t = trangGia();
    k('B1 index.html có đoạn mã nghe lỗi tải (bắt ở pha đi xuống), đứng trước mọi tệp kiểu', t.co && html.indexOf('lai=') < html.indexOf('rel="stylesheet" href'));
    t.no(css(`${MIEN}/assets/index-A.css`));
    k('B2 tệp kiểu hỏng → xin lại NGAY, địa chỉ khác bản trình duyệt đã nhớ', t.them.length === 1 && t.them[0].tagName === 'LINK' && t.them[0].rel === 'stylesheet' && t.them[0].href === `${MIEN}/assets/index-A.css?lai=1` && t.cho[0] === 0, JSON.stringify(t.them));
    for (let i = 0; i < 20; i++) t.no(css(t.them[t.them.length - 1] && t.them[t.them.length - 1].href));
    k('B3 hỏng mãi: giãn dần, tối đa 8 lần, không lặp vô hạn', t.them.length === 8 && t.cho.join() === '0,1000,3000,9000,10000,10000,10000,10000' && t.them[7].href.endsWith('.css?lai=8'), `${t.them.length} · ${t.cho.join()}`);
    const j = trangGia();
    j.no(js(`${MIEN}/assets/index-A.js`));
    k('B4 tệp JS chính hỏng → xin lại dạng module', j.them.length === 1 && j.them[0].type === 'module' && j.them[0].src === `${MIEN}/assets/index-A.js?lai=1`, JSON.stringify(j.them));
    const h = trangGia();
    h.xong({ ...css(`${MIEN}/assets/index-A.css`), sheet: { cssRules: { length: 2890 } } }); h.xong(js(`${MIEN}/assets/index-A.js`));
    const truoc = h.them.length;
    h.xong({ ...css(`${MIEN}/assets/index-A.css`), sheet: { cssRules: { length: 0 } } }); h.xong({ ...css(`${MIEN}/assets/index-A.css?lai=1`), sheet: null });
    const r = trangGia(); r.xong({ ...css(`${MIEN}/assets/index-A.css`), sheet: { get cssRules() { throw new Error('SecurityError'); } } });
    k('B7 trình duyệt không cho đọc nội dung tệp kiểu → không kết luận là hỏng, không xin lại', r.co && r.them.length === 0);
    k('B6 tải xong mà tệp kiểu rỗng (máy chủ trả HTML) → xin lại; tệp có nội dung thì thôi', h.co && truoc === 0 && h.them.length === 2, `${truoc} ${h.them.length}`);
    const l = trangGia();
    [css('https://fonts.googleapis.com/css2?family=Inter'), css(`${MIEN}/fonts/a.css`), { tagName: 'IMG', src: `${MIEN}/assets/a.webp` }, { tagName: 'LINK', rel: 'preload', href: `${MIEN}/assets/a.css` },
      js('https://la.vn/assets/x.js'), css(`${MIEN}.la.vn/assets/x.css`), undefined].forEach((x) => l.no(x));
    k('B5 Google Fonts, ảnh, tệp khác miền, lỗi mã thường → không đụng', l.co && l.them.length === 0, JSON.stringify(l.them));
  });
  await thu('S', async () => {
    const a = await hoiSW([DEP]);
    k('S1 tải đúng: một yêu cầu, trả tệp, lưu kho theo tên không kèm ?lai', a.r.than === 'css' && a.xin.join() === 'default' && !!a.luu, a.xin.join());
    const b = await hoiSW([HTM, DEP]);
    k('S2 máy chủ trả HTML thay tệp → xin lại, bỏ bộ nhớ đệm, trả tệp đúng', b.r.than === 'css' && b.xin.join() === 'default,reload' && b.luu.than === 'css', b.xin.join());
    k('S2b lần sau hỏi đúng địa chỉ trang xin (giữ ?lai=), lưu kho vẫn theo tên gốc', b.diaChi.join() === `/assets/index-A.css,${MIEN}/assets/index-A.css?lai=1`, b.diaChi.join());
    const c = await hoiSW([null, DEP]), d = await hoiSW([H503, DEP]);
    k('S3 đứt mạng hoặc 503 một lần → xin lại, trả tệp đúng', c.r.than === 'css' && d.r.than === 'css');
    const e = await hoiSW([HTM, HTM, DEP]), f = await hoiSW([]);
    k('S4 hỏng cả hai lần: dừng ở hai, KHÔNG lưu bản hỏng, không ném lỗi', e.xin.length === 2 && !e.luu && f.xin.length === 2 && f.r.loi === true, `${e.xin.length} ${f.xin.length}`);
    const g = await hoiSW([DEP], { putLoi: true });
    k('S5 kho đầy: khách vẫn nhận được tệp', g.r.than === 'css' && g.xin.length === 1, JSON.stringify(g.r));
    const h = await hoiSW([DEP], { putTre: true });
    k('S6 lưu kho chậm: trình duyệt được dặn đợi lưu xong (waitUntil)', !!h.luu);
  });

  console.log('Phần 2 — App thật trong Chromium');
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await thu('T', () => trinhDuyet(pw));
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();

async function trinhDuyet(pw) {
  const RA = fs.mkdtempSync(path.join(os.tmpdir(), 'thu-khkieu1-'));
  const dung = spawnSync(process.execPath, [path.join(GOC, 'node_modules/vite/bin/vite.js'), 'build', '--outDir', RA, '--emptyOutDir', '--logLevel', 'error'], { cwd: GOC, encoding: 'utf8', timeout: 60000 });
  k('T0 vite build được', dung.status === 0, (dung.stderr || '').slice(0, 200));
  if (dung.status !== 0) return;
  const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
  const S = { hong: () => null, xin: [] };
  const may = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x'), p = u.pathname, tepA = p.startsWith('/assets/index-');
    if (tepA) S.xin.push(p.slice(-3) + u.search);
    const loi = tepA ? S.hong(path.extname(p), u.search) : null;
    if (loi === 'dut') { req.socket.destroy(); return; }
    const f = path.join(RA, p), co = p !== '/' && loi !== 'html' && fs.existsSync(f) && fs.statSync(f).isFile();
    const dem = { 'cache-control': p.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache' }; // như Cloudflare: tệp thiếu vẫn là 200 + HTML + nhớ lâu
    if (loi === '503') { res.writeHead(503, dem); res.end('x'); return; }
    res.writeHead(200, { ...dem, 'content-type': co ? MIME[path.extname(f)] || 'application/octet-stream' : 'text/html' });
    res.end(fs.readFileSync(co ? f : path.join(RA, 'index.html')));
  });
  await new Promise((r) => may.listen(0, '127.0.0.1', r));
  const G = `http://localhost:${may.address().port}`;
  // Chặn mạng ngoài bằng tên miền, KHÔNG dùng route(): route() tắt bộ nhớ đệm của trình duyệt, sẽ che mất ca "HTML nhớ lâu".
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost'] });
  /** Mở /taikhoan với kiểu hỏng cho trước → có kiểu không (thẻ nav dán đáy, nền body…), số tệp đã xin. */
  const mo = async (hongGi, { sw = 'block', doi = 6000, lan = 1 } = {}) => {
    const ctx = await trinh.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: sw });
    const ra = [];
    S.hong = hongGi;
    for (let i = 0; i < lan; i++) {
      S.xin = [];
      const t = await ctx.newPage();
      await t.goto(`${G}/taikhoan`, { waitUntil: 'commit' });
      const dep = await t.waitForFunction(() => !!document.querySelector('nav button') && [...document.styleSheets].some((s) => { try { return (s.href || '').includes('/assets/') && s.cssRules.length > 500; } catch { return false; } }), null, { timeout: doi }).then(() => true, () => false);
      ra.push({ dep, xin: S.xin.slice() });
      if (sw === 'allow') await t.waitForTimeout(800);
      await t.close();
    }
    await ctx.close();
    return lan === 1 ? ra[0] : ra;
  };
  const dem = (duoi, n, kieu) => { let i = 0; return (d) => (d === duoi && i++ < n ? kieu : null); };
  try {
    const a = await mo(() => null);
    k('T1 mở thường: đẹp, mỗi tệp đúng một yêu cầu, không ?lai', a.dep && a.xin.slice().sort().join() === '.js,css', a.xin.join());
    for (const kieu of ['503', 'html', 'dut']) {
      const b = await mo(dem('.css', kieu === 'dut' ? 2 : 1, kieu));
      k(`T2 tệp kiểu hỏng lần đầu (${kieu}) → trang tự đẹp lại, không phải tải lại`, b.dep, b.xin.join());
    }
    const c = await mo(dem('.css', 3, '503'), { doi: 9000 });
    k('T3 tệp kiểu hỏng ba lần liền → vẫn tự đẹp lại', c.dep && c.xin.filter((x) => x.startsWith('css')).length === 4, c.xin.join());
    for (const kieu of ['503', 'html']) {
      const d = await mo(dem('.js', 1, kieu));
      k(`T4 tệp JS chính hỏng lần đầu (${kieu}) → App vẫn lên, không trắng màn`, d.dep, d.xin.join());
    }
    const e = await mo(dem('.css', 1, 'html'), { sw: 'allow', lan: 2 });
    k('T5 có service worker: lần đầu tự chữa, lần mở sau đẹp', e[0].dep && e[1].dep, JSON.stringify(e));
    // Máy đã có sw.js thật nắm trang, bản mới lên, nút mạng nhớ bản HTML ở địa chỉ gốc: chỉ `?lai=` mới lấy được tệp đúng
    const ctx = await trinh.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'allow' });
    S.hong = () => null; const t = await ctx.newPage();
    await t.goto(`${G}/taikhoan`); await t.waitForFunction(() => !!navigator.serviceWorker.controller); await t.waitForTimeout(800);
    await t.evaluate(async () => { for (const ten of await caches.keys()) { const kho = await caches.open(ten); for (const r of await kho.keys()) if (new URL(r.url).pathname.startsWith('/assets/')) await kho.delete(r); } });
    await (await ctx.newCDPSession(t)).send('Network.clearBrowserCache');
    S.hong = (d, tham) => (d === '.css' && !tham ? 'html' : null); S.xin = [];
    await t.goto(`${G}/taikhoan`, { waitUntil: 'commit' });
    const dep = await t.waitForFunction(() => !!document.querySelector('nav button') && [...document.styleSheets].some((s) => { try { return (s.href || '').includes('/assets/') && s.cssRules.length > 500; } catch { return false; } }), null, { timeout: 6000 }).then(() => true, () => false);
    const quaSW = await t.evaluate(() => !!navigator.serviceWorker.controller);
    const daLuu = await t.evaluate(async () => { for (let i = 0; i < 20; i++) { for (const ten of await caches.keys()) for (const r of await (await caches.open(ten)).keys()) if (/\/assets\/index-[^?]*\.css$/.test(r.url)) return (await (await caches.open(ten)).match(r)).headers.get('content-type'); await new Promise((x) => setTimeout(x, 100)); } return ''; });
    k('T6 sw.js đang nắm trang mà địa chỉ gốc cứ trả HTML → vẫn tự đẹp lại, kho lưu đúng tệp kiểu', dep && quaSW && /css/.test(daLuu), `${dep} ${quaSW} ${daLuu} ${S.xin.join()}`);
    await ctx.close();
  } finally { await trinh.close(); may.close(); fs.rmSync(RA, { recursive: true, force: true }); }
}
