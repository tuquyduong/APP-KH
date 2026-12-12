#!/usr/bin/env node
// THỬ KH-THANH-DUOI-1 — thanh tab dưới to hơn một chút (chủ quán 07.12.2026).
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): src/giaoDien/thanh_duoi.css có các biến cỡ, ThanhTab.jsx nạp nó, vùng an toàn đáy iPhone còn trong luật.
// Phần 2 (Chromium): ở 360 / 390 / 430 × 844, chữ 100 % và 130 % (cỡ chữ tính ra của mọi phần tử × 1,3 — như thu_KHIOSWEB5.js):
//   biểu tượng +15–20 % so với 28 px của demo_1.css, chữ nhãn to hơn 1–2 px, thanh cao hơn; phần tử cuối Trang chủ / Menu / Tài khoản nằm TRÊN thanh;
//   chữ 130 % ở 360 px không tràn tab; ≥ 1024 px thanh trên không đổi (biểu tượng 22 px, số món đúng chỗ cũ); thứ tự nạp CSS đúng.
// LUU_ANH_DIR=<thư mục> → lưu ảnh mỗi cỡ × màn. Chạy: node cong_cu/thu_KHTHANHDUOI1.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 500) : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');

// Số của demo_1.css (dòng ~300-305, cũ): biểu tượng 28 px, chữ 10 px, thanh ≈ 6 + 28 + 2 + 11,5 (10 × 1,15) + 5 = 52,5 px.
const CU = { bieuTuong: 28, chu: 10, cao: 52.5 };

(async () => {
  console.log('Phần 1 — CSS + chỗ nạp');
  const css = boChuThich(docTho('src/giaoDien/thanh_duoi.css'));
  k('A1 có src/giaoDien/thanh_duoi.css', css.length > 0);
  const bien = (ten) => { const m = css.match(new RegExp(`--${ten}\\s*:\\s*([^;]+);`)); return m ? m[1].trim() : null; };
  const px = (v) => (v && /^[\d.]+px$/.test(v) ? parseFloat(v) : NaN);
  const bt = px(bien('thanh-bieutuong')), chu = px(bien('thanh-chu'));
  k('A1 biến --thanh-bieutuong trong [32,2 ; 33,6] px (+15–20 % so với 28 px)', bt >= CU.bieuTuong * 1.15 && bt <= CU.bieuTuong * 1.2, bien('thanh-bieutuong'));
  k('A1 biến --thanh-chu to hơn 1–2 px so với 10 px', chu >= CU.chu + 1 && chu <= CU.chu + 2, bien('thanh-chu'));
  k('A1 có biến --thanh-cao (chiều cao thanh, một chỗ) và gồm env(safe-area-inset-bottom)', /--thanh-cao\s*:[^;]*env\(safe-area-inset-bottom/.test(css));
  k('C (chủ quán 07.12 14:27) đệm đáy THÊM = max(0, 6px − vùng an toàn): App iPhone / máy có vạch vuốt thêm 0, web giữ 6 px', /--thanh-dem-duoi\s*:\s*max\(\s*0px\s*,\s*calc\(\s*6px\s*-\s*env\(safe-area-inset-bottom/.test(css));
  k('A1 .tabbar giữ vùng an toàn đáy iPhone (env(safe-area-inset-bottom))', /\.tabbar\s*\{[^}]*env\(safe-area-inset-bottom/.test(css));
  k('A2 đệm đáy .screen tính theo --thanh-cao', /\.screens :where\(\.screen\)\s*\{[^}]*padding-bottom\s*:\s*calc\([^}]*var\(--thanh-cao\)/.test(css));
  k('A1 số trên thanh KHÔNG đặt lệch ở thanh trên màn rộng (luật .tab-so chỉ trong .tabbar)', !/(^|[,}])\s*\.tab-so\s*\{/.test(css) && /\.tabbar\s+\.tab-so/.test(css));
  const tt = docTho('src/components/ThanhTab.jsx');
  k('A1 ThanhTab.jsx nạp thanh_duoi.css', /import\s+'\.\.\/giaoDien\/thanh_duoi\.css'/.test(tt));
  k('A3 không dùng @media min-width:1024 trong thanh_duoi.css (màn rộng không do tệp này lo)', !/min-width\s*:\s*1024/.test(css));

  console.log('Phần 2 — App thật trong Chromium');
  if (process.env.KHONG_TRINH_DUYET === '1') { console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây'); return; }
  let pw = null;
  try { pw = require('playwright'); } catch { /* không có */ }
  if (!pw) { console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy'); return; }
  await trinhDuyet(pw);
})().then(() => { console.log(`\n${dat} đạt · ${hong} hỏng`); process.exit(hong ? 1 : 0); })
  .catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const { cssNhuApp } = require('./thu_KHMUA1b.js');
  const esbuild = require('esbuild');
  const goiApp = (await esbuild.build({
    stdin: { contents: `import './main.jsx';`, resolveDir: path.join(GOC, 'src'), loader: 'jsx' },
    bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  })).outputFiles[0].text;
  const { css, tep } = await cssNhuApp();
  const iTD = tep.findIndex((f) => /giaoDien\/thanh_duoi\.css$/.test(f)), iDemo = tep.findIndex((f) => /giaoDien\/demo_1\.css$/.test(f)), iRong = tep.findIndex((f) => /giaoDien\/man_rong\.css$/.test(f));
  k('A1 thứ tự nạp CSS: demo_1.css < thanh_duoi.css < man_rong.css', iDemo >= 0 && iTD > iDemo && iRong > iTD, JSON.stringify({ iDemo, iTD, iRong }));

  const URL0 = 'http://kh.test', BAY = '2026-12-07T09:00:00', SDT = '0909123456';
  const HTML = docTho('index.html').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>').replace('</head>', `<style>${css}</style></head>`);
  const MENU = ['TLB', 'CHE', 'SC', 'NEP'].map((ma, i) => ({ ma, ten: `Món thử ${i + 1}`, nhom: 'Trà Đông Y', gia: 30000 + i * 5000, con_hang: true, ton_cu: false, ton_luc: null, gia_hang: [{ hang_id: 1, gia: 27000 }], nhu_cau: [], the_chat: [], mo_ta: 'Mô tả thử' }));
  const GIO = [{ ma: 'TLB', ten: 'Trà Lục Bảo', gia: 30000, so_luong: 2, ghi_chu: '' }];
  const ANH = process.env.LUU_ANH_DIR || '';
  if (ANH) fs.mkdirSync(ANH, { recursive: true });
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });

  async function may(rong, chay) {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', hasTouch: rong < 1024, isMobile: rong < 1024, deviceScaleFactor: 1 });
    await ctx.clock.install({ time: new Date('2026-12-07T09:00:00+07:00') }); await ctx.clock.resume();
    await ctx.addInitScript(({ gio }) => {
      if (sessionStorage.getItem('da_gieo')) return;
      sessionStorage.setItem('da_gieo', '1');
      localStorage.setItem('kh_ngay_man_dau', '2026-12-07'); localStorage.setItem('kh_token', 'tok-A'); localStorage.setItem('kh_gio', JSON.stringify(gio));
    }, { gio: GIO });
    await ctx.route(`${URL0}/**`, async (r) => {
      const p = new URL(r.request().url()).pathname;
      const json = (o) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goiApp });
      if (p.startsWith('/api/nd/')) return json({ success: true, so_ban: 0, gia_tri: {} });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: HTML });
      const d = p.slice('/api/kh'.length);
      if (d === '/gio-hoat-dong') return json({ success: true, bay_gio: BAY, dang_mo: true, nhan_don: true, hom_nay: { mo: '08:00', dong: '22:00' }, mo_lai_luc: null, thong_bao: '', lich_tuan: [], ngay_nghi: [] });
      if (d === '/hang') return json({ success: true, data: [{ id: 1, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, gia_the: 199000, thu_tu: 1 }] });
      if (d === '/gio-vang') return json({ success: true, dang_chay: false, bat_dau: null, ket_thuc: null, phan_tram: 0, mon: [] });
      if (d === '/giao/cai-dat') return json({ success: true, mo: true, dang_nhan: true, gio_nhan: '', km_toi_da: 10, goi_y: false, chu_khong_hoan: '' });
      if (d === '/quang-cao') return json({ success: true, bay_gio: BAY, data: [] });
      if (d === '/menu') return json({ success: true, data: MENU });
      if (d === '/toi') return json({ success: true, khach: { sdt: SDT, ten: 'Nguyễn Thị Phương Linh', ngay_tao: BAY, xung_ho: 'chi', dia_chi: '12 Trường Chinh, Hà Nội', qr: 'QR', hang: { id: 1, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, het_han: '2027-01-15T23:59:59' }, so_du_vi: 1250000, co_mat_khau: true, co_pin: true } });
      if (d === '/diem') return json({ success: true, points: 1234, history: [] });
      if (d.startsWith('/voucher')) return json({ success: true, data: [], ma_khach_moi: [] });
      if (d.startsWith('/vi')) return json({ success: true, trang: 1, con_nua: false, data: [] });
      if (d === '/kho-qua') return json({ success: true, diem: 1234, data: [] });
      if (d === '/qua-cua-toi') return json({ success: true, data: [] });
      if (d === '/don') return json({ success: true, trang: 1, con_nua: false, data: [] });
      if (d === '/goi-nap') return json({ success: true, data: [] });
      if (d === '/chuong-trinh') return json({ success: true, data: [] });
      return json({ success: true, data: [] });
    });
    const t = await ctx.newPage(); t.setDefaultTimeout(5000); t.on('pageerror', (e) => console.log('PAGEERR', String(e.stack).slice(0, 400)));
    try { return await chay(t); } finally { await ctx.close(); }
  }
  // "Chữ 130 %": cỡ chữ tính ra của MỌI phần tử × 1,3 (CSS của App gần như toàn px) — cùng cách thu_KHIOSWEB5.js.
  const PHONG_CHU = (he) => {
    const ds = [...document.querySelectorAll('body *')].map((e) => [e, parseFloat(getComputedStyle(e).fontSize)]);
    for (const [e, f] of ds) if (f > 0) e.style.setProperty('font-size', `${(f * he).toFixed(2)}px`, 'important');
  };
  const DO = () => {
    const tb = document.querySelector('.tabbar'), r = tb.getBoundingClientRect();
    const tabs = [...tb.querySelectorAll('.tab')];
    const nhan = tabs.map((e) => { const c = [...e.childNodes].find((n) => n.nodeType === 1 && n.tagName !== 'svg' && !n.classList.contains('tab-so')) || e; const g = c.getBoundingClientRect(); return { rong: g.width, cao: g.height, tab: e.clientWidth, cuon: e.scrollWidth }; });
    const bieu = getComputedStyle(tb.querySelector('.tab .tabmed')); // cỡ khai báo, không tính transform scale của tab đang chọn
    return { cao: r.height, top: r.top, bottom: r.bottom, H: innerHeight, bieu: parseFloat(bieu.width), bieuC: parseFloat(bieu.height), chu: parseFloat(getComputedStyle(tabs[0]).fontSize), nhan, so: !!tb.querySelector('.tab-so'), sw: document.documentElement.scrollWidth, W: innerWidth };
  };
  // Phần tử cuối thấy được của màn đang mở, sau khi cuộn hết cỡ — phải nằm trên mép trên thanh.
  const CUOI = (sel) => {
    const man = document.querySelector(sel), kh = document.querySelector('.screens');
    kh.scrollTop = kh.scrollHeight;
    const con = [...man.querySelectorAll('*')].filter((e) => { const g = e.getBoundingClientRect(); return g.height > 2 && g.width > 2 && getComputedStyle(e).position !== 'fixed' && getComputedStyle(e).position !== 'absolute'; });
    const duoi = Math.max(...con.map((e) => e.getBoundingClientRect().bottom));
    return { duoi, top: document.querySelector('.tabbar').getBoundingClientRect().top, soCon: con.length };
  };
  const MAN = [['trangchu', '/trangchu', '#home'], ['menu', '/menu', '#catalog'], ['taikhoan', '/taikhoan', '#account']];

  for (const rong of [360, 390, 430]) {
    for (const cu of [100, 130]) {
      await may(rong, async (t) => {
        const ten = `[${rong}px chữ ${cu}%]`;
        let a = null; const moiNhan = []; // nhãn ở MỌI màn (mỗi màn một tab đang chọn, chữ đậm hơn)
        for (const [ma, d, sel] of MAN) {
          await t.goto(URL0 + d); await t.waitForSelector('.tabbar'); await t.waitForTimeout(900);
          if (cu !== 100) { await t.evaluate(PHONG_CHU, cu / 100); await t.waitForTimeout(150); }
          const o = await t.evaluate(DO); if (!a) a = o; moiNhan.push(...o.nhan.map((n) => ({ ...n, man: ma })));
          const c = await t.evaluate(CUOI, sel);
          k(`A2 ${ten} cuối ${ma} nằm trên thanh dưới (đáy nội dung ${Math.round(c.duoi)} ≤ mép trên thanh ${Math.round(c.top)})`, c.soCon > 0 && c.duoi <= c.top + 0.5, JSON.stringify(c));
          if (ANH) await t.screenshot({ path: path.join(ANH, `${ma}_${rong}_${cu}.png`) });
        }
        if (cu === 100) {
          k(`A1 ${ten} biểu tượng ${a.bieu}×${a.bieuC} px: +15–20 % so với 28 px`, a.bieu >= CU.bieuTuong * 1.15 - 0.3 && a.bieu <= CU.bieuTuong * 1.2 + 0.3 && Math.abs(a.bieu - a.bieuC) < 0.5);
          k(`A1 ${ten} chữ nhãn ${a.chu} px: to hơn 1–2 px so với 10 px`, a.chu >= CU.chu + 1 && a.chu <= CU.chu + 2);
          k(`A1 ${ten} thanh cao ${a.cao} px, cao hơn cũ (${CU.cao}) ít nhất 6 px; số món hiện`, a.cao >= CU.cao + 6 && a.so);
        }
        k(`A4 ${ten} nhãn mọi tab không tràn tab (rộng nhãn ≤ rộng tab, không cuộn ngang, một dòng)`, moiNhan.length === 15 && moiNhan.every((n) => n.rong <= n.tab + 0.5 && n.cuon <= n.tab + 0.5 && n.cao <= a.chu * (cu / 100) * 1.4), JSON.stringify(moiNhan.filter((n) => n.rong > n.tab)));
        k(`A4 ${ten} trang không tràn ngang`, a.sw <= a.W);
      });
    }
  }
  // A3 — màn rộng: thanh dưới ẩn, thanh trên không đổi.
  await may(1280, async (t) => {
    await t.goto(URL0 + '/trangchu'); await t.waitForSelector('.mr-tren'); await t.waitForTimeout(800);
    const r = await t.evaluate(() => { const b = document.querySelector('.mr-tren nav button svg'), s = document.querySelector('.mr-tren nav .tab-so'); return { tab: getComputedStyle(document.querySelector('.tabbar')).display, bieu: b.getBoundingClientRect().width, cao: document.querySelector('.mr-tren').getBoundingClientRect().height, left: s && getComputedStyle(s).left, ml: s && getComputedStyle(s).marginLeft }; });
    k('A3 [1280px] thanh dưới ẩn; thanh trên giữ biểu tượng 22 px, cao 73 px (72 + viền), số món left 30 px / margin 0', r.tab === 'none' && r.bieu === 22 && r.cao >= 72 && r.cao <= 73 && r.left === '30px' && r.ml === '0px', JSON.stringify(r));
    // KH-CHAN-TRANG-2/3 (sau bài này): Trang chủ có chân trang web ngay sau màn → đệm đáy màn 28 px (phap_ly.css); màn không chân trang giữ 64 px của man_rong.css.
    const pb = () => t.evaluate(() => { const s = document.querySelector('.screen.active'); return s ? getComputedStyle(s).paddingBottom : ''; });
    const pbTc = await pb();
    await t.goto(URL0 + '/menu'); await t.waitForSelector('.mr-tren'); await t.waitForTimeout(800);
    const pbMenu = await pb();
    k('A3 [1280px] đệm đáy .screen: màn không chân trang (Menu) vẫn 64 px của man_rong.css; Trang chủ có chân trang web → 28 px', pbMenu === '64px' && pbTc === '28px', JSON.stringify({ pbMenu, pbTc }));
  });
  await trinh.close();
}
