#!/usr/bin/env node
// THỬ KH-ANDROID-3 (thư Android 26.12): trang công khai /xoa-tai-khoan (Google Play) + ẩn Uống thuốc, Chu kỳ CHỈ trong App Android.
// Phần 1 thuần; phần 2 Chromium + POS giả (KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA). Chạy: node cong_cu/thu_KHANDROID3.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const J = JSON.stringify;
let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }

const APP = 'android-app://com.tuquyduong.app/';
const UA_AND = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const UA_IP = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const HOM = '2026-12-09'; // POS giả: 09.12.2026
const KE = { v: 1, viec: [], leNhac: {}, nguoi: [], vk: {}, xe: [],
  thuoc: [{ id: 't1', ten: 'Thuốc thử', lieu: '1 viên', ghi: '', gio: ['08:00'], bd: '2026-12-01', den: '', nhac: true }], thuocXong: {},
  chuKy: { bat: true, bd: '2026-11-18', dai: 28, hanh: 5, ls: [], nhac: true } };

(async () => {
  console.log('Phần 1 — hàm thuần + nguồn');
  const A = await nap('src/appAndroid.js');
  const la = A.laAppAndroid || (() => 'thiếu');
  k('A1 referrer của gói com.tuquyduong.app → là App', la({ referrer: APP, ua: UA_AND }) === true && la({ referrer: APP.slice(0, -1) }) === true);
  k('A2 đã nhận ra trong phiên này (tải lại trang, đổi màn) → vẫn là App', la({ phien: '1', ua: UA_AND }) === true);
  k('A3 mở từ thông báo: không referrer, phiên mới, máy từng mở App, chạy dạng ứng dụng → là App', la({ may: '1', dungRieng: true, ua: UA_AND }) === true);
  k('A4 KHÔNG ẩn nhầm: Chrome Android thường, kể cả máy đã từng mở App (App và Chrome dùng chung kho)', la({ ua: UA_AND }) === false && la({ may: '1', dungRieng: false, ua: UA_AND }) === false);
  k('A4 KHÔNG ẩn nhầm: web cài màn hình chính máy chưa có App, iPhone, máy tính, gói app khác', la({ dungRieng: true, ua: UA_AND }) === false && la({ may: '1', dungRieng: true, ua: UA_IP }) === false && la({}) === false
    && la({ referrer: 'android-app://com.zing.zalo/' }) === false && la({ referrer: 'android-app://com.tuquyduong.app.gia/' }) === false && la({ referrer: 'https://x.vn/?r=android-app://com.tuquyduong.app' }) === false);
  k('A5 ngoài trình duyệt (bài thử, dựng) → không phải App', !!A.trongAppAndroid && A.trongAppAndroid() === false);
  const b = A.bangDeHien ? A.bangDeHien(KE, true) : KE;
  k('A6 bản để hiện / nhắc trong App bỏ thuốc + chu kỳ, KHÔNG đụng bản gốc; ngoài App trả đúng bản gốc', b.thuoc.length === 0 && b.chuKy.bat === false && KE.thuoc.length === 1 && KE.chuKy.bat === true && !!A.bangDeHien && A.bangDeHien(KE, false) === KE);

  const DP = await nap('src/duongDan.js');
  const r = DP.docDuongDan('/xoa-tai-khoan');
  const e = (DP.DS_MAN || []).find((x) => x.trang === 'xoatkcong');
  k('B1 /xoa-tai-khoan là một màn, KHÔNG cần đăng nhập; /taikhoan/xoa vẫn cần', !!r && r.trang === 'xoatkcong' && !!e && !e.canDN && DP.DS_MAN.find((x) => x.trang === 'xoatk').canDN === true, J(r));
  const CS = await nap('src/chinhSach.js');
  const td = CS.trichDieu || (() => '');
  const md = docTho('src/noiDung/coDinh/chinh_sach_v3.md');
  const d7 = td(md, 7);
  k('B2 trích Điều 7 đúng nguyên văn: có mở đầu, có "13 tháng", dừng trước Điều 8', md.includes(d7) && /^## Điều 7\. /.test(d7) && d7.includes('tối đa 13 tháng') && !d7.includes('Điều 8'), d7.slice(0, 60));
  k('B2 trích Điều cuối và Điều không có', td('## Điều 1. A\n- x\n\n## Điều 2. B\n- y', 2) === '## Điều 2. B\n- y' && td(md, 99) === '' && td(undefined, 7) === '' && !!CS.trichDieu);
  k('B3 email dự phòng lấy từ Điều 1 của Chính sách', CS.emailChinhSach && CS.emailChinhSach(md) === 'lienhe@tuquyduong.com');
  const IDX = await nap('src/noiDung/nd/index.js');
  const DM = Object.fromEntries((IDX.DANH_MUC || []).map((m) => [m.khoa, m]));
  const MN = await nap('src/noiDung/manNhom.js');
  k('B4 chữ của trang sửa được ở /admin và tới được từ màn này', ['xtc.tieuDe', 'xtc.mo', 'xtc.b1', 'xtc.b2', 'xtc.b3', 'xtc.b4', 'xtc.nut', 'xtc.khac.p', 'xtc.csrt', 'tieuDe.xoatkcong'].every((x) => DM[x]) && !!DM['xtc.mo'] && J(Object.values(MN).find((v) => v && v.xoatkcong) || {}).includes(DM['xtc.mo'].man), J(Object.keys(MN)));
  k('B5 thời hạn trên trang khớp Chính sách ("chậm nhất 30 ngày")', !!DM['xtc.khac.p'] && DM['xtc.khac.p'].macDinh.includes('chậm nhất 30 ngày') && td(md, 8).includes('chậm nhất 30 ngày'));

  k('B6 màn che "Đồng ý chính sách" chừa trang này (khách cũ chưa đồng ý bản mới vẫn đọc được)', /canHoiDongY\(khachToi\)[^\n]*trang !== 'xoatkcong'[^\n]*<ManDongY/.test(docTho('src/App.jsx')));
  k('B7 gợi ý tên tiếng nhắc không nhắc tới thuốc (hiện cả trong App Android)', !!DM['tieng.tenGoiY'] && !/thuốc/i.test(DM['tieng.tenGoiY'].macDinh));

  console.log('Phần 2 — App thật trong Chromium');
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else if (!PG) console.log('  BỎ QUA: không có POS giả');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw).catch((x) => k('Phần 2 chạy không lỗi', false, x && x.stack));
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((x) => { console.error(x); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const LM = await nap('src/luuMay.js');
  // Bản dựng thử (esbuild) không nạp tệp Chính sách → trang /xoa-tai-khoan chạy trên bản Vite THẬT, đúng như trên web.
  const { build } = await import('vite');
  const ra = [].concat(await build({ root: GOC, logLevel: 'silent', build: { write: false, reportCompressedSize: false } })).flatMap((x) => x.output || []);
  const VITE = new Map(ra.map((o) => ['/' + o.fileName, o.type === 'chunk' ? o.code : o.source]));
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luu = process.env.LUU_ANH_DIR;
  const chup = async (t, ten) => { if (luu) { fs.mkdirSync(luu, { recursive: true }); await t.waitForTimeout(400); await t.screenshot({ path: path.join(luu, `${ten}.png`) }); } };
  // `ref` = document.referrer của lần tải ĐẦU (tải lại thì rỗng như thật); `rieng` = display-mode standalone; `dauMay` = máy từng mở App.
  async function may(ten, { rong = 390, ua = UA_AND, ref = '', rieng = false, dauMay = false, dn = true, that = false, dongY = null } = {}, chay) {
    const pos = taoPos();
    if (dongY !== null) pos.khach.get(SDT).dong_y = dongY;
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, userAgent: ua, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.clock.install({ time: new Date(`${HOM}T10:30:00+07:00`) }); await ctx.clock.resume();
    await ctx.addInitScript(({ tk, ref, rieng, dauMay, ke, hom, chuDt }) => {
      const dau = !sessionStorage.getItem('da_gieo');
      Object.defineProperty(document, 'referrer', { get: () => (dau ? ref : ''), configurable: true });
      if (rieng) { const mm = window.matchMedia.bind(window); window.matchMedia = (q) => (/display-mode:\s*standalone/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } : mm(q)); }
      if (!dau) return;
      sessionStorage.setItem('da_gieo', '1');
      localStorage.setItem('kh_ngay_man_dau', hom);
      if (tk) localStorage.setItem('kh_token', tk);
      if (dauMay) localStorage.setItem('kh_may_app_android', '1');
      if (tk) { localStorage.setItem('kh_kehoach', JSON.stringify(ke)); if (chuDt) localStorage.setItem('kh_chu', chuDt); }
    }, { tk: dn ? pos.capToken(SDT) : '', ref, rieng, dauMay, ke: KE, hom: HOM, chuDt: LM.dauVet(SDT) });
    await ganVao(ctx, pos);
    if (that) await ctx.route(`${URL0}/**`, (r) => {
      const p = new URL(r.request().url()).pathname;
      if (VITE.has(p)) return r.fulfill({ contentType: /\.css$/.test(p) ? 'text/css' : /\.js$/.test(p) ? 'text/javascript' : undefined, body: Buffer.from(VITE.get(p)) });
      if (r.request().resourceType() === 'document') return r.fulfill({ contentType: 'text/html', body: Buffer.from(VITE.get('/index.html')) });
      return r.fallback();
    });
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (x) => loi.push(x.message));
    try { await chay(t); } catch (x) { k(`[${ten}] chạy hết luồng`, false, String(x && x.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  // Khách mẫu có bảng "Quà chào mừng" nổi lên lần đầu: bấm Để sau như khách thật.
  const dongQua = (t) => t.getByRole('button', { name: 'Để sau' }).click({ timeout: 4000 }).catch(() => {});
  const oLuoi = (t) => t.locator('#toolGrid .tl b').allTextContents();
  const lich = async (t) => { await t.goto(`${URL0}/kehoach`); await t.locator('#toolGrid .tl').first().waitFor(); };
  const dayDu = async (t, ten) => {
    await lich(t);
    const o = await oLuoi(t), chu = await t.locator('#lich').innerText();
    k(`[${ten}] vẫn đủ hai ô, dòng Sắp tới "Kỳ kinh dự kiến", lời nhắc uống thuốc`, o.includes('Uống thuốc') && o.includes('Chu kỳ') && chu.includes('Kỳ kinh dự kiến') && chu.includes('Đến giờ uống thuốc'), o.join(','));
    await t.goto(`${URL0}/kehoach/uongthuoc`); await t.getByText('Thuốc thử').first().waitFor();
    k(`[${ten}] /kehoach/uongthuoc mở được`, true);
  };
  const an = async (t, ten) => {
    const o = await oLuoi(t), chu = await t.locator('#lich').innerText();
    k(`[${ten}] không ô Uống thuốc / Chu kỳ, bốn ô khác còn`, !o.includes('Uống thuốc') && !o.includes('Chu kỳ') && o.length === 4, o.join(','));
    k(`[${ten}] Kế hoạch không còn chữ nào về thuốc / kỳ kinh`, !/uống thuốc|kỳ kinh|chu kỳ/i.test(chu), (/.{0,20}(uống thuốc|kỳ kinh|chu kỳ).{0,20}/i.exec(chu) || [])[0]);
  };

  await may('app', { ref: APP, rieng: true }, async (t) => {
    await lich(t); await an(t, 'app'); if (luu) { await dongQua(t); await chup(t, 'app_ke_hoach'); }
    for (const x of ['uongthuoc', 'chuky']) {
      await t.goto(`${URL0}/kehoach/${x}`); await t.locator('#toolGrid .tl').first().waitFor();
      k(`[app] mở thẳng /kehoach/${x} → về Kế hoạch`, new URL(t.url()).pathname === '/kehoach', t.url());
    }
    await an(t, 'app, sau khi tải lại');
    await t.goto(`${URL0}/kehoach/saptoi`); await t.waitForTimeout(500);
    k('[app] danh sách Sắp tới đầy đủ cũng không có', !/kỳ kinh|uống thuốc/i.test(await t.locator('body').innerText()));
    await t.goto(`${URL0}/trangchu`); await t.waitForTimeout(500);
    k('[app] Trang chủ không có', !/kỳ kinh|uống thuốc/i.test(await t.locator('body').innerText()));
    const ke = JSON.parse(await t.evaluate(() => localStorage.getItem('kh_kehoach')));
    k('[app] dữ liệu của khách trên máy còn NGUYÊN', ke.thuoc.length === 1 && ke.thuoc[0].ten === 'Thuốc thử' && ke.chuKy.bat === true, J(ke).slice(0, 200));
  });
  await may('app-thong-bao', { rieng: true, dauMay: true }, async (t) => { await lich(t); await an(t, 'app mở từ thông báo'); });
  await may('chrome-android', { dauMay: true }, async (t) => dayDu(t, 'Chrome Android trên máy có App'));
  await may('iphone', { ua: UA_IP }, async (t) => dayDu(t, 'iPhone'));
  await may('may-tinh', { rong: 1280, ua: UA_AND.replace(/\(Linux.*?\)/, '(Windows NT 10.0; Win64; x64)').replace(' Mobile', '') }, async (t) => dayDu(t, 'máy tính'));

  for (const rong of [360, 390, 1280]) await may(`xoa-tk ${rong}`, { rong, dn: false, that: true }, async (t) => {
    await t.goto(`${URL0}/xoa-tai-khoan`); await t.locator('#xoatkcong').waitFor();
    const chu = await t.locator('#xoatkcong').innerText();
    k(`[xoa-tk ${rong}] khách vãng lai đọc được: tên App, cách xoá, email, thời hạn sao lưu`, chu.includes('Xoá tài khoản Tứ Quý Đường') && chu.includes('Đăng nhập để xoá tài khoản') && /lienhe@tuquyduong\.com/.test(chu) && chu.includes('tối đa 13 tháng'), chu.slice(0, 200));
    k(`[xoa-tk ${rong}] không tràn ngang`, await t.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    await chup(t, `xoa_tai_khoan_${rong}`);
    if (luu) { await t.locator('#xoatkcong').screenshot({ path: path.join(luu, `xoa_tai_khoan_${rong}_ca.png`) }); }
    await t.getByRole('button', { name: 'Đăng nhập để xoá tài khoản' }).click(); await t.waitForTimeout(500);
    const u = new URL(t.url());
    k(`[xoa-tk ${rong}] bấm nút → màn Đăng nhập, xong quay về đúng /taikhoan/xoa`, u.pathname === '/dangnhap' && decodeURIComponent(u.search).includes('/taikhoan/xoa'), t.url());
  });
  await may('xoa-tk da-dn', { that: true }, async (t) => {
    await t.goto(`${URL0}/xoa-tai-khoan`); await dongQua(t); await t.getByRole('button', { name: 'Tới trang xoá tài khoản' }).click(); await t.waitForTimeout(500);
    k('[xoa-tk đã đăng nhập] nút tới thẳng /taikhoan/xoa', new URL(t.url()).pathname === '/taikhoan/xoa', t.url());
  });
  await may('xoa-tk chưa đồng ý bản mới', { that: true, dongY: 2 }, async (t) => {
    await t.goto(`${URL0}/xoa-tai-khoan`); await t.waitForTimeout(1500);
    k('[xoa-tk, khách cũ chưa đồng ý bản mới] trang không bị màn Đồng ý che', (await t.locator('.dy-man').count()) === 0 && await t.locator('#xoatkcong').isVisible());
    await t.goto(`${URL0}/taikhoan`); await t.locator('.dy-man').waitFor();
    k('[đối chứng] màn khác vẫn hỏi đồng ý', true);
  });
  await trinh.close();
}
const SDT = '0909123456'; // khách mẫu của POS giả
