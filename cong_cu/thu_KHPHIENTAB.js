#!/usr/bin/env node
// THỬ KH-PHIEN-TAB (việc bảo mật — chủ quán duyệt kế hoạch 21:40 11.12): mở App ở HAI tab cùng trình duyệt; tab A Đăng xuất (hoặc khách khác đăng nhập ở tab A)
// → tab B KHÔNG được còn là khách cũ. Lỗi gốc: docToken (src/api.js) rơi về token giữ trong bộ nhớ trang khi localStorage đã bị tab khác xoá; POS không thu hồi token
// khi đăng xuất → tab B gọi POS bằng token khách cũ và hiện dữ liệu khách cũ tới khi tải lại.
// Phần 1: api.js + phienTab.js trong Node (kho giả đổi được giữa chừng như tab khác ghi) + đọc nguồn (luôn chạy).
// Phần 2: App thật trong Chromium + POS giả (viec/KH-THU-TONG-1/pos_gia.js), HAI trang cùng ngữ cảnh (cùng localStorage) — KHONG_TRINH_DUYET=1 hoặc không có
// Playwright → BỎ QUA (không tính hỏng). Chạy: node cong_cu/thu_KHPHIENTAB.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const J = (x) => JSON.stringify(x);
// Kho giả; `chan`: 'het' = mọi lệnh ném (cửa sổ riêng tư chặn dữ liệu) · 'ghi' = đọc được, ghi ném (hết hạn mức — Safari riêng tư cũ)
const khoGia = (chan = '') => {
  const m = new Map();
  const ne = (ghi) => { if (chan === 'het' || (chan === 'ghi' && ghi)) throw new Error('SecurityError'); };
  return { getItem: (x) => { ne(false); return m.has(x) ? m.get(x) : null; }, setItem: (x, v) => { ne(true); m.set(x, String(v)); }, removeItem: (x) => { ne(true); m.delete(x); },
    clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } };
};
globalThis.localStorage = khoGia();
globalThis.sessionStorage = khoGia();
globalThis.document = { visibilityState: 'visible', addEventListener: () => {}, querySelector: () => null };

let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }

(async () => {
  console.log('Phần 1 — api.js / phienTab.js (Node) + nguồn');
  const A = await nap('src/api.js');
  const P = await nap('src/phienTab.js');
  const coApi = !A.loiNap && typeof A.docToken === 'function';
  k('N0 nạp được src/api.js', coApi, A.loiNap);
  if (coApi) {
    // N1 tab này lưu token (đăng nhập / tự gia hạn) → tab KHÁC xoá khoá (đăng xuất) → docToken KHÔNG rơi về token trong bộ nhớ trang
    globalThis.localStorage = khoGia();
    A.xoaToken(); A.luuToken('tk-cu');
    const truoc = A.docToken();
    globalThis.localStorage.removeItem('kh_token'); // tab khác đăng xuất
    k('N1 kho ghi được: tab khác xoá token → docToken() rỗng (không rơi về token cũ trong bộ nhớ trang)', truoc === 'tk-cu' && A.docToken() === '', J({ truoc, sau: A.docToken() }));
    // N2 tab khác đăng nhập khách khác → docToken đọc token MỚI trong kho
    A.luuToken('tk-cu'); globalThis.localStorage.setItem('kh_token', 'tk-khach-2');
    k('N2 tab khác ghi token khách khác → docToken() = token mới trong kho', A.docToken() === 'tk-khach-2', A.docToken());
    // N3 token tạm (KH-MK-1: xác minh mã khi chưa tạo mật khẩu) vẫn chỉ ở bộ nhớ trang; luuToken bản thật → kho, bộ nhớ trống
    globalThis.localStorage = khoGia(); A.xoaToken();
    A.datTokenTam('tk-tam');
    const tam = A.docToken(), tamKho = globalThis.localStorage.getItem('kh_token');
    A.luuToken('tk-that'); globalThis.localStorage.removeItem('kh_token');
    k('N3 (K5) token tạm dùng được, không vào kho; luuToken token thật rồi tab khác xoá → rỗng', tam === 'tk-tam' && tamKho === null && A.docToken() === '', J({ tam, tamKho, sau: A.docToken() }));
    // N4 (K5) kho chặn hết → token giữ trong bộ nhớ trang, đăng nhập vẫn dùng được; đăng xuất xoá được
    globalThis.localStorage = khoGia('het'); A.xoaToken();
    let ne = null; try { A.luuToken('tk-rieng'); } catch (e) { ne = e; }
    const n4 = A.docToken(); A.xoaToken();
    k('N4 (K5) cửa sổ chặn kho: luuToken không ném, docToken() = token trong bộ nhớ; xoaToken → rỗng', !ne && n4 === 'tk-rieng' && A.docToken() === '', J({ ne: ne && ne.message, n4, sau: A.docToken() }));
    // N5 (K5) kho đọc được nhưng không ghi được (hết hạn mức) → vẫn dùng token trong bộ nhớ
    globalThis.localStorage = khoGia('ghi'); A.xoaToken();
    ne = null; try { A.luuToken('tk-ghi-chan'); } catch (e) { ne = e; }
    k('N5 (K5) kho không ghi được: docToken() = token trong bộ nhớ', !ne && A.docToken() === 'tk-ghi-chan', A.docToken());
    globalThis.localStorage = khoGia(); A.xoaToken();
  }

  const coP = !P.loiNap && typeof P.xetPhienTab === 'function';
  k('N6 có src/phienTab.js (xetPhienTab, docTokenKho)', coP && typeof P.docTokenKho === 'function', P.loiNap);
  { // chạy cả khi thiếu phienTab.js (gốc): mọi ca vẫn được đếm — số ca trên gốc = số ca ở head
    const x = (o) => (coP ? P.xetPhienTab(o) : undefined);
    const bang = [
      [{ dangNhap: true, token: '', chu: null, chuTab: 'aa' }, 'thoat', 'đang đăng nhập, tab khác xoá token → thoat'],
      [{ dangNhap: true, token: 'tk2', chu: 'bb', chuTab: 'aa' }, 'napLai', 'đang đăng nhập, token + dấu vết khách KHÁC → napLai'],
      [{ dangNhap: true, token: 'tk1b', chu: 'aa', chuTab: 'aa' }, '', '(K5) token đổi, CÙNG khách (tự gia hạn) → không làm gì'],
      [{ dangNhap: false, token: 'tk2', chu: 'bb', chuTab: null }, 'napLai', 'tab vãng lai, tab khác vừa đăng nhập → napLai'],
      [{ dangNhap: false, token: '', chu: null, chuTab: null }, '', '(K5) vãng lai, không token → không làm gì'],
      [{ dangNhap: true, token: 'tk1', chu: null, chuTab: null }, '', '(K5) chưa có dấu vết hai bên → không làm gì'],
      [{ dangNhap: false, token: '', chu: null, chuTab: null, doiChu: true }, 'docLai', 'vãng lai, tab khác vừa dọn dữ liệu (kh_chu bị xoá) → đọc lại giỏ'],
      [{ dangNhap: true, token: '', chu: null, chuTab: 'aa', doiChu: true }, 'thoat', 'đang đăng nhập, sự kiện kh_chu tới trước token → vẫn thoat'],
    ];
    for (const [vao, mong, ten] of bang) k(`N7 xetPhienTab: ${ten}`, x(vao) === mong, J({ vao, ra: x(vao) }));
    const cb = (a, b) => (coP && typeof P.phienChiBoNho === 'function' ? P.phienChiBoNho(a, b) : undefined);
    k('N12 phienChiBoNho: token đang dùng chỉ ở bộ nhớ (kho chặn / token tạm) → true (không so lại); trùng kho / không token → false',
      cb('tk-rieng', '') === true && cb('tk1', 'tk1') === false && cb('', '') === false && cb('', 'tk2') === false, J([cb('tk-rieng', ''), cb('tk1', 'tk1'), cb('', ''), cb('', 'tk2')]));
    k('N8 docTokenKho: kho chặn → "" (không ném); kho có → đúng token', coP && P.docTokenKho('kh_token', () => khoGia('het')) === ''
      && P.docTokenKho('kh_token', () => { const g = khoGia(); g.setItem('kh_token', 'tkx'); return g; }) === 'tkx');
  }

  // Nguồn: MỘT chỗ nghe `storage` ở App.jsx, dùng xetPhienTab; api.js chỉ giữ token trong bộ nhớ khi kho không ghi được
  const app = boCT(docTho('src/App.jsx')), api = docTho('src/api.js').replace(/\/\*[^*\n]*\*\//g, ''); // api.js: chỉ bỏ chú thích /* … */ trên một dòng (đầu tệp có "/api/kh/*")
  k('N9 App.jsx nghe sự kiện storage MỘT chỗ, theo xetPhienTab (khoá token + kh_chu)',
    (app.match(/addEventListener\('storage'/g) || []).length === 1 && /xetPhienTab\(/.test(app) && /KHOA_TOKEN/.test(app) && /KHOA_CHU/.test(app));
  const thanLuu = (/export function luuToken\(t\) \{([\s\S]*?)\n\}/.exec(api) || [])[1] || '';
  k('N13 App.jsx so lại kho khi trang hiện lại (pageshow persisted + visibilitychange) bằng CÙNG đường xử lý; bỏ qua phiên chỉ ở bộ nhớ',
    /addEventListener\('pageshow', khiHienLai\)/.test(app) && /document\.addEventListener\('visibilitychange', khiHienLai\)/.test(app)
    && /e\.persisted/.test(app) && /theoTabKhac\.current\(false\)/.test(app) && /phienChiBoNho\(docToken\(\), tokenKho\)/.test(app));
  k('N10 api.js luuToken: ghi kho được thì bộ nhớ trang để trống (tokenBoNho = \'\' sau setItem; gán token chỉ trong catch)',
    /setItem\(KHOA_TOKEN, t\);\s*tokenBoNho = '';/.test(thanLuu) && /catch \{\s*tokenBoNho = t;/.test(thanLuu) && !/^\s*tokenBoNho = t;/m.test(thanLuu), thanLuu);
  k('N11 không đụng src/hopTin.js (nghe storage riêng của hộp tin ở nhánh KH-SUA-NHO-4)', !/KH-PHIEN-TAB/.test(docTho('src/hopTin.js')));

  console.log('Phần 2 — App thật, HAI tab cùng ngữ cảnh (Chromium + POS giả)');
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else if (!PG) console.log('  BỎ QUA: không có POS giả');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

// ───────────── Phần 2 ─────────────
const SDT1 = '0909123456', SDT2 = '0912000111'; // Linh (khách 1), Nam (khách 2) — khách mẫu của POS giả

async function trinhDuyet(pw) {
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const doi = async (t, fn, ms = 10000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn().catch(() => false)) return true; await t.waitForTimeout(60); } return false; };
  const chuMan = (t) => t.locator('.screens').first().innerText().catch(() => '');
  const url = (t) => t.evaluate(() => location.pathname).catch(() => '');
  const boBangQua = async (t) => { await t.locator('.sheet.show').getByText('Để sau', { exact: true }).click({ timeout: 1500 }).catch(() => {}); };
  const vaoTab = async (t, ten) => { await boBangQua(t); await t.locator('.tabbar .tab', { hasText: ten }).click(); };

  // Một ngữ cảnh = một trình duyệt (localStorage chung cho mọi tab). `chan`: kho bị chặn ghi (cửa sổ riêng tư).
  async function may(ten, chay, { dn = true, chan = false } = {}) {
    if (process.env.CHI_CA && !ten.startsWith(process.env.CHI_CA)) return; // chạy riêng một ca khi gỡ lỗi (vd CHI_CA=C3)
    const pos = taoPos();
    const ctx = await trinh.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
    const tk = dn ? pos.capToken(SDT1) : '';
    await ctx.addInitScript(({ tk, chan }) => {
      if (chan) { Storage.prototype.setItem = function () { throw new DOMException('chặn', 'QuotaExceededError'); }; return; }
      if (localStorage.getItem('da_gieo')) return; // gieo MỘT lần cho cả trình duyệt (tab thứ hai không gieo lại)
      localStorage.setItem('da_gieo', '1');
      localStorage.setItem('kh_ngay_man_dau', '2026-12-09');
      if (tk) localStorage.setItem('kh_token', tk);
    }, { tk, chan });
    await ganVao(ctx, pos);
    const loiTrang = [];
    const moTab = async (ten) => {
      const t = await ctx.newPage(); t.setDefaultTimeout(10000);
      t.on('pageerror', (e) => loiTrang.push(`${ten}: ${e.message}`));
      t.goi = []; // lượt /api/kh của RIÊNG tab này + header Authorization
      t.on('request', (q) => { const u = new URL(q.url()); if (u.pathname.startsWith('/api/kh/')) t.goi.push({ duong: u.pathname.slice(7), pt: q.method(), auth: (q.headers().authorization || '').replace(/^Bearer /, '') }); });
      return t;
    };
    const cuaKhach = (tok) => pos.token.get(tok) || ''; // token → số khách (POS không thu hồi token khi đăng xuất — như POS thật)
    try { await chay({ pos, ctx, moTab, cuaKhach }); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] không lỗi JS ở các tab`, loiTrang.length === 0, loiTrang[0]);
    await ctx.close();
  }
  // Tab B mở TRƯỚC và tự gia hạn (luuToken trong chính tab B — đúng đường làm lỗi gốc: token nằm cả ở bộ nhớ trang B); rồi mới mở tab A.
  const moHaiTab = async ({ moTab }, duongB, duongA = '/taikhoan') => {
    const b = await moTab('B');
    await b.goto(URL0 + duongB); await boBangQua(b);
    await doi(b, async () => !!(await b.evaluate(() => localStorage.getItem('kh_gia_han'))));
    await doi(b, async () => (await chuMan(b)).includes('Linh'));
    const a = await moTab('A');
    await a.goto(URL0 + duongA); await boBangQua(a);
    await doi(a, async () => (await chuMan(a)).includes('Linh'));
    await b.evaluate(() => { window.__tabB = 1; }); // dấu để biết B có bị nạp lại không
    return { a, b };
  };
  const dangXuatA = async (a) => {
    if ((await url(a)) !== '/taikhoan') await vaoTab(a, 'Tài khoản');
    await boBangQua(a); await a.locator('.acc-out').click();
    await doi(a, async () => !(await a.evaluate(() => localStorage.getItem('kh_token'))));
  };
  const dangNhapMk = async (t, sdt, mk) => {
    await t.waitForSelector('#login #mat-khau');
    if (await t.locator('#login #sdt').count()) await t.fill('#login #sdt', sdt);
    await t.fill('#login #mat-khau', mk);
    await t.locator('#login .checkout-btn', { hasText: 'Đăng nhập' }).click();
  };
  const tokenCu = (t, cuaKhach, sdt, tu) => t.goi.slice(tu).filter((g) => g.auth && cuaKhach(g.auth) === sdt);

  // ── C1: A Đăng xuất, B đang ở trang CẦN đăng nhập (Tài khoản) ──
  await may('C1 đăng xuất ở tab A — B ở Tài khoản', async (m) => {
    const { a, b } = await moHaiTab(m, '/taikhoan');
    k('C1 trước: cả hai tab là Linh ở Tài khoản', (await chuMan(b)).includes('Linh') && (await url(b)) === '/taikhoan');
    const tu = b.goi.length;
    await dangXuatA(a);
    // KH-CHAN-TRANG-3 (chủ quán 12.12 09:20): /taikhoan mở cho vãng lai → B ở lại Tài khoản, thành màn rút gọn (thẻ mời Đăng nhập), không nạp lại trang
    k('C1 B ở lại /taikhoan thành màn rút gọn của khách vãng lai (thẻ mời), không nạp lại trang', await doi(b, async () => (await url(b)) === '/taikhoan' && (await b.locator('#account .the-moi').count()) === 1) && await b.evaluate(() => window.__tabB === 1), await url(b));
    k('C1 B không còn tên / số khách cũ', await doi(b, async () => { const s = await chuMan(b); return !s.includes('Linh') && !s.includes('3456'); }), (await chuMan(b)).slice(0, 200));
    await vaoTab(b, 'Ưu đãi'); await b.waitForTimeout(800);
    await vaoTab(b, 'Menu'); await b.waitForTimeout(800);
    await b.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await b.waitForTimeout(500);
    const cu = tokenCu(b, m.cuaKhach, SDT1, tu);
    k('C1 sau đăng xuất B KHÔNG gọi POS bằng token khách cũ (POS giả ghi Authorization)', cu.length === 0 && b.goi.length > tu, J(cu.slice(0, 4)));
    k('C1 Ưu đãi ở B là khách vãng lai (không điểm / ví khách cũ)', !(await chuMan(b)).includes('Linh'));
    k('C1 B không xoá thêm dữ liệu máy: kh_sdt_may của A (nếu có) / kh_ngay_man_dau còn', !!(await b.evaluate(() => localStorage.getItem('kh_ngay_man_dau'))));
  });

  // ── C1b: B đang ở trang công khai (Menu) → đứng yên ở Menu, như khách vãng lai ──
  await may('C1b đăng xuất ở tab A — B ở Menu', async (m) => {
    const { a, b } = await moHaiTab(m, '/trangchu');
    await vaoTab(b, 'Menu'); await doi(b, async () => (await url(b)) === '/menu');
    const tu = b.goi.length;
    await dangXuatA(a);
    await b.waitForTimeout(800);
    k('C1b B ở nguyên Menu, không nạp lại trang', (await url(b)) === '/menu' && await b.evaluate(() => window.__tabB === 1), await url(b));
    await vaoTab(b, 'Ưu đãi'); await b.waitForTimeout(800);
    await vaoTab(b, 'Tài khoản');
    k('C1b B bấm Tài khoản → màn Tài khoản rút gọn có thẻ mời Đăng nhập (đã là khách vãng lai — KH-CHAN-TRANG-3)', await doi(b, async () => (await url(b)) === '/taikhoan' && (await b.locator('#account .the-moi').count()) === 1 && !(await chuMan(b)).includes('Linh')), await url(b));
    const cu = tokenCu(b, m.cuaKhach, SDT1, tu);
    k('C1b B không gọi POS bằng token khách cũ', cu.length === 0, J(cu.slice(0, 4)));
  });

  // ── C5: giỏ của khách cũ ở B (kho đã bị A xoá khi Đăng xuất — §8) → B không còn giữ giỏ đó trong bộ nhớ trang ──
  await may('C5 giỏ khách cũ ở tab B', async (m) => {
    const { a, b } = await moHaiTab(m, '/trangchu');
    await b.evaluate(() => { history.pushState(history.state, '', '/mon/tra-luc-bao'); dispatchEvent(new PopStateEvent('popstate', { state: history.state })); });
    await boBangQua(b); await b.locator('.detail-addcart').click();
    const coGio = await doi(b, async () => (await b.locator('.tabbar .tab-so').count()) > 0 && !!(await b.evaluate(() => localStorage.getItem('kh_gio'))));
    await dangXuatA(a);
    k('C5 B có giỏ của Linh trước khi A đăng xuất; sau đó giỏ ở B trống (kho và màn)', coGio && await doi(b, async () => (await b.locator('.tabbar .tab-so').count()) === 0)
      && !(await b.evaluate(() => localStorage.getItem('kh_gio'))), J({ coGio, so: await b.locator('.tabbar .tab-so').count() }));
  });

  // ── C6: tab B bị đóng băng (bfcache / tab đông) LỠ sự kiện storage → hiện lại thì so lại kho ──
  // Giả lập "lỡ sự kiện": ĐÓNG tab A (không còn tab nào khác tự nạp lại / ghi kh_chu rồi phát sự kiện tới B), rồi chính trang B ghi kho thô (không qua App) —
  // trình duyệt KHÔNG phát `storage` cho trang tự ghi, giống tab đông không nhận được sự kiện. Chỉ một lệnh phát sự kiện hiện lại cứu được B.
  const dongA = async (a, b) => { await a.close(); await b.waitForTimeout(400); await b.evaluate(() => { window.__tabB = 1; }); };
  await may('C6a lỡ storage — đăng xuất ở A, B hiện lại bằng pageshow', async (m) => {
    const { a, b } = await moHaiTab(m, '/taikhoan');
    await dongA(a, b);
    await b.evaluate(() => { localStorage.removeItem('kh_token'); localStorage.removeItem('kh_chu'); localStorage.removeItem('kh_gio'); }); // như A Đăng xuất
    await b.waitForTimeout(600);
    const vanCu = (await url(b)) === '/taikhoan' && (await chuMan(b)).includes('Linh');
    await b.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))).catch(() => {});
    k('C6a (đối chứng: B đã lỡ sự kiện, vẫn hiện Linh) → pageshow persisted → B thành màn Tài khoản rút gọn (KH-CHAN-TRANG-3), không còn Linh',
      vanCu && await doi(b, async () => (await url(b)) === '/taikhoan' && (await b.locator('#account .the-moi').count()) === 1 && !(await chuMan(b)).includes('Linh')), J({ vanCu, url: await url(b) }));
    const tu = b.goi.length;
    await vaoTab(b, 'Ưu đãi'); await b.waitForTimeout(800);
    const cu = tokenCu(b, m.cuaKhach, SDT1, tu);
    k('C6a sau đó B không gọi POS bằng token khách cũ', cu.length === 0, J(cu.slice(0, 3)));
  });
  await may('C6b lỡ storage — khách khác ở A, B hiện lại bằng visibilitychange', async (m) => {
    const { a, b } = await moHaiTab(m, '/trangchu');
    await dongA(a, b);
    const tk2 = m.pos.capToken(SDT2);
    await b.evaluate(({ tk2 }) => { localStorage.setItem('kh_token', tk2); localStorage.setItem('kh_chu', 'dau-vet-khach-khac'); }, { tk2 });
    await b.waitForTimeout(600);
    const vanCu = await b.evaluate(() => window.__tabB === 1);
    await b.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))).catch(() => {}); // B nạp lại ngay trong lệnh này → bối cảnh cũ mất: bỏ qua lỗi
    k('C6b (đối chứng: B lỡ sự kiện, chưa nạp lại) → visibilitychange → B nạp lại thành Nam, không còn Linh',
      vanCu && await doi(b, async () => (await b.evaluate(() => window.__tabB)) === undefined && (await chuMan(b)).includes('Nam') && !(await chuMan(b)).includes('Linh'), 12000), J({ vanCu }));
  });

  // ── C2: A Đăng xuất rồi khách 2 (Nam) đăng nhập ở A → B thành Nam ──
  await may('C2 khách khác đăng nhập ở tab A', async (m) => {
    const { a, b } = await moHaiTab(m, '/taikhoan');
    await dangXuatA(a);
    await vaoTab(a, 'Tài khoản'); await a.locator('#account .the-moi .nut').click(); await dangNhapMk(a, SDT2, 'matkhau2'); // KH-CHAN-TRANG-3: Tài khoản rút gọn → thẻ mời
    await doi(a, async () => (await chuMan(a)).includes('Nam'));
    const tu = b.goi.length;
    k('C2 B nạp lại thành khách 2 (Nam), không còn Linh', await doi(b, async () => { const s = await chuMan(b); return s.includes('Nam') && !s.includes('Linh'); }, 12000), (await chuMan(b)).slice(0, 200));
    await vaoTab(b, 'Tài khoản');
    k('C2 Tài khoản ở B là Nam (không còn tên khách cũ)', await doi(b, async () => { const s = await chuMan(b); return s.includes('Nam') && !s.includes('Linh'); }), (await chuMan(b)).slice(0, 200));
    const cu = tokenCu(b, m.cuaKhach, SDT1, tu);
    k('C2 B không gọi POS bằng token Linh; có gọi bằng token Nam', cu.length === 0 && b.goi.slice(tu).some((g) => m.cuaKhach(g.auth) === SDT2), J(cu.slice(0, 3)));
  });

  // ── C2b: tab khác ghi token + dấu vết khách KHÁC một lượt (không qua bước đăng xuất) → B đang ở Ví (cần đăng nhập) → nạp lại về Trang chủ của Nam ──
  await may('C2b token khách khác ghi thẳng', async (m) => {
    const { a, b } = await moHaiTab(m, '/uudai/vi', '/trangchu');
    const tk2 = m.pos.capToken(SDT2);
    await a.evaluate(({ tk2 }) => { localStorage.setItem('kh_token', tk2); localStorage.setItem('kh_chu', 'dau-vet-khach-khac'); }, { tk2 });
    k('C2b B (đang ở Ví của Linh) nạp lại, về Trang chủ, là Nam', await doi(b, async () => (await url(b)) === '/trangchu' && (await b.evaluate(() => window.__tabB)) === undefined && (await chuMan(b)).includes('Nam'), 12000), await url(b));
    k('C2b B không còn Linh', !(await chuMan(b)).includes('Linh'));
  });

  // ── C3 (K5): tự gia hạn ở A (token MỚI, CÙNG khách) → B giữ nguyên, không thoát, không nạp lại, dùng token mới ──
  await may('C3 gia hạn cùng khách ở A', async (m) => {
    const { a, b } = await moHaiTab(m, '/taikhoan');
    const truoc = await b.evaluate(() => localStorage.getItem('kh_token'));
    await a.evaluate(() => localStorage.removeItem('kh_gia_han')); await a.reload(); // A mở lại → tự gia hạn (POST /gia-han, luuToken)
    const doiTk = await doi(b, async () => { const s = await b.evaluate(() => localStorage.getItem('kh_token')); return !!s && s !== truoc; });
    await b.waitForTimeout(800);
    k('C3 A gia hạn xong (token trong kho đổi, cùng Linh)', doiTk && m.cuaKhach(await b.evaluate(() => localStorage.getItem('kh_token'))) === SDT1);
    k('C3 B giữ nguyên: vẫn Tài khoản của Linh, không thoát, không nạp lại, không báo hết phiên', (await url(b)) === '/taikhoan' && (await chuMan(b)).includes('Linh')
      && await b.evaluate(() => window.__tabB === 1) && !(await b.locator('body').innerText()).includes('Phiên đăng nhập đã hết'), await url(b));
    await b.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); });
    await b.waitForTimeout(600);
    k('C3 B hiện lại (visibilitychange + pageshow persisted) sau gia hạn cùng khách → vẫn nguyên, không nạp lại', (await url(b)) === '/taikhoan' && (await chuMan(b)).includes('Linh')
      && await b.evaluate(() => window.__tabB === 1), await url(b));
    const tu = b.goi.length, moi = await b.evaluate(() => localStorage.getItem('kh_token'));
    await b.evaluate(() => { history.pushState(history.state, '', '/uudai/vi'); dispatchEvent(new PopStateEvent('popstate', { state: history.state })); }); // đi trong App (không tải lại): Ví hỏi GET /vi
    await doi(b, async () => b.goi.slice(tu).some((g) => g.duong.startsWith('/vi')));
    const sau = b.goi.slice(tu).filter((g) => g.auth);
    k('C3 lượt POS sau đó của B mang token MỚI', sau.length > 0 && sau.every((g) => g.auth === moi), J(sau.slice(0, 3)));
  });

  // ── C4 (K5): cửa sổ chặn ghi kho (riêng tư) → đăng nhập vẫn dùng được (token trong bộ nhớ trang) ──
  await may('C4 kho bị chặn', async (m) => {
    const t = await m.moTab('R');
    await t.goto(URL0 + '/dangnhap?tiep=/taikhoan');
    await dangNhapMk(t, SDT1, 'matkhau1');
    k('C4 đăng nhập được, tới Tài khoản của Linh', await doi(t, async () => (await url(t)) === '/taikhoan' && (await chuMan(t)).includes('Linh')), await url(t));
    await t.evaluate(() => { window.__tabR = 1; document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); });
    await t.waitForTimeout(600);
    k('C4 hiện lại (visibilitychange + pageshow persisted) → vẫn đăng nhập, không thoát, không nạp lại (phiên chỉ ở bộ nhớ trang)',
      (await url(t)) === '/taikhoan' && (await chuMan(t)).includes('Linh') && await t.evaluate(() => window.__tabR === 1) && !(await t.locator('body').innerText()).includes('Phiên đăng nhập đã hết'), await url(t));
    const tu = t.goi.length;
    await vaoTab(t, 'Ưu đãi'); await t.waitForTimeout(800); await vaoTab(t, 'Tài khoản');
    k('C4 đi tiếp trong App vẫn đăng nhập (Tài khoản không chuyển Đăng nhập), lượt POS mang token của Linh',
      await doi(t, async () => (await url(t)) === '/taikhoan' && (await chuMan(t)).includes('Linh')) && t.goi.slice(tu).some((g) => m.cuaKhach(g.auth) === SDT1), await url(t));
  }, { dn: false, chan: true });

  await trinh.close();
}
