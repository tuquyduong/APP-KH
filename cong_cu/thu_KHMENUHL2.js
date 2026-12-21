#!/usr/bin/env node
// THỬ KH-MENU-HL-2 (chủ quán 11.12 12:39): Trang chủ có tab món nổi bật theo nhãn POS (Bán chạy · Mới · Hot · Đặc biệt) + Ưu đãi nhiều nhất, mọi tab dạng LƯỚI;
// "Nhiều ưu đãi nhất" — từ KH-DOT-CO (chủ quán 22:10 11.12, hợp đồng v54): CHỈ món có `uu_dai` (đợt / Giờ vàng đang chạy), % giảm của khách lớn trước (số món ở /admin);
// tấm chọn nhóm Menu Highlands: nhóm đặc biệt SAU nhóm của quán.
// Phần 1 thuần; phần 2 Chromium + POS giả (KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA). Chạy: node cong_cu/thu_KHMENUHL2.js → "n đạt · m hỏng".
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
const J = (x) => JSON.stringify(x);
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }

const HANG = [{ id: 1, ten: 'Bạc' }, { id: 2, ten: 'Vàng' }, { id: 3, ten: 'Kim Cương' }];
const M = (ma, gia, gh, them = {}) => ({ ma, ten: ma, gia, con_hang: true, gia_hang: gh, ...them });
const MENU = [
  M('a', 100000, [{ hang_id: 1, gia: 95000 }, { hang_id: 3, gia: 60000 }]),  // Bạc −5k · Kim Cương −40k
  M('b', 50000, [{ hang_id: 1, gia: 40000 }, { hang_id: 3, gia: 45000 }]),   // Bạc −10k · Kim Cương −5k
  M('c', 30000, [{ hang_id: 1, gia: 29000 }]),                               // Bạc −1k
  M('d', 20000, [{ hang_id: 3, gia: 10000 }]),                               // chỉ Kim Cương −10k
];

(async () => {
  console.log('Phần 1 — hàm thuần');
  const P = await nap('src/monPos.js');
  if (P.loiNap) { k('nạp src/monPos.js', false, P.loiNap); } else {
    const ma = (r) => r.map((x) => x.mon.ma);
    // KH-DOT-CO (22:10 11.12): luật mới — theo `uu_dai` v54, không theo giá hạng thấp hơn giá thường
    const U = (gia, pt, hang) => ({ uu_dai: { gia, pt, hang } });
    const MU = [M('a', 100000, [{ hang_id: 1, gia: 95000 }], U(90000, 10, [{ hang_id: 1, gia: 70000, pt: 30 }])), M('b', 50000, [{ hang_id: 1, gia: 40000 }]),
      M('c', 30000, [], U(24000, 20, [{ hang_id: 1, gia: 24000, pt: 20 }])), M('d', 20000, [], U(15000, 25, [])), M('e', 20000, [], { con_hang: false, ...U(2000, 90, []) })];
    const khach = P.uuDaiNhieuNhat(MU, 5, { id: 1, ten: 'Bạc' });
    k('U1 khách hạng Bạc → pt của hạng Bạc: a (30) · d (25, không dòng Bạc → pt chung) · c (20); b chỉ có giá hạng, KHÔNG uu_dai → không vào; món hết không vào', J(ma(khach)) === J(['a', 'd', 'c']) && khach[0].pt === 30 && khach[0].giaUuDai === 70000, J(khach));
    const vang = P.uuDaiNhieuNhat(MU, 5, null);
    k('U2 chưa đăng nhập / chưa có hạng → uu_dai.pt: d (25) · c (20) · a (10)', J(ma(vang)) === J(['d', 'c', 'a']), J(ma(vang)));
    k('U3 POS cũ (không uu_dai) → [] dù có giá hạng thấp hơn (tab / nhóm ẩn)', J(P.uuDaiNhieuNhat(MENU, 5, { id: 1 })) === '[]');
    k('U4 số món: cắt theo toiDa (2) — Trang chủ và Menu dùng chung', J(ma(P.uuDaiNhieuNhat(MU, 2, null))) === J(['d', 'c']));
    k('U6 soMonUuDai: "5"→5 · " 12 "→12 · "20"→20; "0" / "21" / "abc" / "" / "2.5" / null → 5', P.soMonUuDai('5') === 5 && P.soMonUuDai(' 12 ') === 12 && P.soMonUuDai('20') === 20
      && ['0', '21', 'abc', '', '2.5', '1e1', '-3', null].every((x) => P.soMonUuDai(x) === 5));

    // KH-NHAN-MON (v52): MỘT nguồn — nhãn POS theo `ma`; không danh sách /admin, không `moi`, không suy từ tên.
    const cu = [M('x', 1, []), M('y', 1, [], { moi: true }), M('z', 1, [])];
    const nb1 = P.monNoiBat(cu);
    k('N1 POS chưa gửi nhãn → mọi nhóm trống (tab / nhóm ẩn); `moi` KHÔNG thành Món mới', [nb1.ban, nb1.moi, nb1.hot, nb1.dacBiet].every((x) => Array.isArray(x) && x.length === 0), J(nb1));
    const nhan = [M('x', 1, [], { nhan: [{ ma: 'ban_chay', ten: 'Bán chạy', mau: '#8E1B4C', mau_chu: '#FFFFFF' }, { ma: 'hot', ten: 'Hot', mau: '#C0392B', mau_chu: '#FFFFFF' }] }),
      M('y', 1, [], { moi: true, nhan: [] }), M('z', 1, [], { nhan: [{ ma: 'dac_biet', ten: 'Đặc biệt' }, { ma: 'moi', ten: 'Mới' }] }), M('w', 1, [], { nhan: [{ ma: null, ten: 'Bán chạy' }, { ten: 'Hot' }] })];
    const nb2 = P.monNoiBat(nhan);
    k('N2 nhãn POS theo `ma` → mỗi nhóm đúng món; nhãn `ma: null` / thiếu `ma` KHÔNG vào nhóm dù tên trùng (không suy từ tên); `moi` không dùng', J(nb2.ban.map((m) => m.ma)) === J(['x']) && J(nb2.moi.map((m) => m.ma)) === J(['z'])
      && J(nb2.hot.map((m) => m.ma)) === J(['x']) && J(nb2.dacBiet.map((m) => m.ma)) === J(['z']), J(nb2));
    const nb3 = P.monNoiBat([M('q', 1, [], { nhan: [{ ma: 'hot', ten: 'Nóng hổi' }] })]);
    k('N3 khớp theo mã (chủ quán đổi chữ hiển thị vẫn đúng tab)', nb3.hot.length === 1 && nb3.ban.length === 0, J(nb3));
    const gy = P.phanGoiYChung(nhan, { quan: [], uuDai: [] });
    k('N4 khối gợi ý chung (màn kết quả trắc nghiệm) — phần Bán chạy CÙNG nguồn Trang chủ: nhãn POS ban_chay', gy.length === 1 && gy[0].ma === 'ban' && J(gy[0].mon.map((m) => m.ma)) === J(['x']), J(gy));
  }
  const MH = await nap('src/menuHL.js');
  const IDX = await nap('src/noiDung/nd/index.js');
  const DM = IDX.DANH_MUC ? Object.fromEntries(IDX.DANH_MUC.map((x) => [x.khoa, x])) : {};
  if (!MH.loiNap && DM['menu.hl.thuTu']) {
    const pos = [{ id: 'tra', ten: 'Trà' }, { id: 'ep', ten: 'Nước ép' }];
    const db = [{ id: MH.MA_BAN_CHAY, ten: 'Bán chạy', mon: [1] }, { id: MH.MA_UU_DAI, ten: 'Nhiều ưu đãi nhất', mon: [1] }, { id: MH.MA_MOI, ten: 'Món mới', mon: [1] }, { id: MH.MA_HOT, ten: 'Hot', mon: [] }, { id: MH.MA_DAC_BIET, ten: 'Đặc biệt', mon: [1] }];
    const xep = MH.xepNhomHL(DM['menu.hl.thuTu'].macDinh, db, pos).map((o) => o.id);
    k('X1 thứ tự mặc định: nhóm của quán TRƯỚC, rồi Bán chạy · Ưu đãi · Món mới · (Hot trống → ẩn) · Đặc biệt', J(xep) === J(['tra', 'ep', MH.MA_BAN_CHAY, MH.MA_UU_DAI, MH.MA_MOI, MH.MA_DAC_BIET]), J(xep));
  } else k('nạp menuHL / danh mục', false, MH.loiNap || 'thiếu menu.hl.thuTu');
  const ND = await nap('src/noiDung/nd.js');
  // KH-UUDAI-GON (góp ý 11:41): Trang chủ chỉ còn 2 tab → home.seg.hot / home.seg.db bỏ khỏi danh mục (Hot / Đặc biệt vẫn ở Menu — menu.hl.hot / db)
  k('D1 chữ mới có mục /admin: home.seg.moi + home.uuDai.so (Trang chủ), menu.hl.hot / db (Menu); home.seg.hot / db bỏ cùng tab (KH-UUDAI-GON 11:41); kiemDanhMuc sạch',
    ['home.seg.moi', 'home.uuDai.so'].every((x) => DM[x] && DM[x].man === 'Trang chủ') && ['menu.hl.hot', 'menu.hl.db'].every((x) => DM[x] && DM[x].man === 'Menu') && !DM['home.seg.hot'] && !DM['home.seg.db']
    && (ND.kiemDanhMuc ? ND.kiemDanhMuc(IDX.DANH_MUC).length === 0 : false));
  const tc = doc('src/pages/TrangChu.jsx'), me = doc('src/pages/Menu.jsx'), gy = doc('src/components/KhoiGoiYMon.jsx');
  // KH-UUDAI-GON PA-A (chủ quán 12.12): Trang chủ BỎ tab "Ưu đãi nhiều nhất" (món đang giảm ở lưới "Ưu đãi mới" của tab Ưu đãi); Bán chạy đứng đầu.
  k('S1 Trang chủ: CHỈ 2 tab (ban · moi — góp ý 11:41: không uu / hot / db), tab rỗng ẩn, mỗi tab công tắc hien.home.tab.<ma> (góp ý 11:21), mọi tab lưới grid2 + MonO; không còn danh sách deal-list', /const seg = \[\['ban', 'home\.seg\.ban', noiBat\.ban\], \['moi', 'home\.seg\.moi', noiBat\.moi\]\]\.filter/.test(tc)
    && !/'home\.seg\.(uu|hot|db)'/.test(tc) && /filter\(\(x\) => x\[2\]\.length > 0 && ndHien\(`hien\.home\.tab\.\$\{x\[0\]\}`\)\)/.test(tc) && /className="grid2"[^\n]*\n\s*\{\(seg\.find/.test(tc) && !tc.includes('deal-list'));
  const css = doc('src/giaoDien/video.css');
  k('S4 luật vuốt ngang tab CHỈ ở Trang chủ (#home .hseg) — khối gợi ý 3 tab ở màn kết quả trắc nghiệm giữ đúng demo (soát vòng 2)', /#home \.hseg\{ overflow-x:auto/.test(css) && /#home \.hseg button\{ flex:1 1 0/.test(css) && !/^\.hseg button\{ flex:1 1 0/m.test(css) && !/^\.hseg\{ overflow-x/m.test(css));
  k('S3 Trang chủ không còn nhãn thứ hạng #1 #2 (danh sách /admin bỏ — KH-NHAN-MON)', !/<MonO [^>]*hang=/.test(tc) && !/coNhanPos/.test(tc));
  // KH-HD64 (luật chủ quán 20.12, KH-GV-TRONG-TAB): danh sách loại món chỉ giảm nhờ Giờ vàng → truyền thêm maGv.
  k('S2 Ưu đãi dùng chung (dungUuDai): số món /admin + hạng khách (hangToi) + maGv (bỏ món chỉ giảm nhờ Giờ vàng); Menu Highlands lấy cùng danh sách, không còn Infinity', /uuDaiNhieuNhat\(ds, soMonUuDai\(nd\('home\.uuDai\.so'\)\), hangToi, maGv, !!tt && tt\.pha === 'dang'\)/.test(gy)
    && me.includes('const uuDai = dungUuDai(ds)') && !me.includes('Infinity') && /monNoiBat\(ds\)/.test(me) && /monNoiBat\(ds\)/.test(tc) && !/home\.banChay/.test(me + tc));

  console.log('Phần 2 — App thật trong Chromium');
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

async function trinhDuyet(pw) {
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luu = process.env.LUU_ANH_DIR;
  for (const rong of [390, 1440]) {
    const pos = PG.taoPos();
    pos.tinh.dotCo = true; // KH-DOT-CO: Ưu đãi nhiều nhất theo uu_dai v54 (POS giả: 3 món có đợt)
    pos.nd.ban.push({ so_ban: 1, gia_tri: { 'menu.kieuHL': true, 'home.uuDai.so': '2' }, ghi_chu: '', nguoi: 'linh', luc: '2026-12-11T09:00:00' }); pos.nd.dangChay = 1;
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(() => { localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); });
    await PG.ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try {
      await t.goto(PG.URL0 + '/trangchu'); await t.locator('.hseg button').first().waitFor();
      const tab = await t.locator('.hseg button').allInnerTexts();
      // KH-UUDAI-GON PA-A (chủ quán 12.12): Trang chủ bỏ tab "Ưu đãi nhiều nhất" — món đang giảm ở lưới "Ưu đãi mới" của tab Ưu đãi (không cắt theo home.uuDai.so)
      k(`B1 [${rong}] Trang chủ: tab theo nhãn POS v52 (POS giả gắn đủ 4 mã) — CHỈ Bán chạy nhất · Món mới (KH-UUDAI-GON 11:41: không Ưu đãi nhiều nhất / Hot / Đặc biệt)`, J(tab) === J(['Bán chạy nhất', 'Món mới']), J(tab));
      await t.goto(PG.URL0 + '/uudai'); await t.locator('#rewards .ud-luoi > .prod-card:not(.ud-o)').first().waitFor(); await t.waitForTimeout(300);
      const soUu = await t.locator('#rewards .ud-luoi > .prod-card:not(.ud-o)').count();
      k(`B2 [${rong}] Ưu đãi mới: lưới thẻ món, đủ 3 món có đợt (lưới không cắt theo số món /admin); không còn danh sách cũ`, soUu === 3 && (await t.locator('.deal-list').count()) === 0, String(soUu));
      await t.goto(PG.URL0 + '/trangchu'); await t.locator('.hseg button').first().waitFor();
      await t.locator('.hseg button', { hasText: 'Món mới' }).click(); await t.waitForTimeout(300);
      k(`B3 [${rong}] tab Món mới dạng lưới (món POS gắn nhãn ma "moi")`, (await t.locator('#home .hseg + .grid2 .prod-card').count()) >= 1);
      if (luu) { fs.mkdirSync(luu, { recursive: true }); await t.locator('.hseg').scrollIntoViewIfNeeded(); await t.screenshot({ path: path.join(luu, `trangchu_tab_${rong}.png`) }); }
      await t.goto(PG.URL0 + '/menu'); await t.locator('#catalog .hl-chon').waitFor(); await t.locator('#catalog .hl-chon').click(); await t.locator('.hl-tam').waitFor();
      const o = await t.locator('.hl-tam .hl-o').allInnerTexts();
      const viTri = (s) => o.findIndex((x) => x.includes(s));
      k(`B4 [${rong}] tấm chọn: nhóm của quán trước, Bán chạy… sau (Ưu đãi · Món mới đứng sau Trà Đông Y, trước Tất cả)`, viTri('Trà Đông Y') >= 0 && viTri('Nhiều ưu đãi nhất') > viTri('Trà Đông Y') && viTri('Món mới') > viTri('Nhiều ưu đãi nhất') && viTri('Tất cả') > viTri('Món mới'), J(o));
      if (luu) await t.screenshot({ path: path.join(luu, `menu_tam_${rong}.png`) });
    } catch (e) { k(`[${rong}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${rong}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  // Khách đăng nhập hạng Bạc (5%) + POS gửi nhãn món: tab theo nhãn, Ưu đãi mới theo giá Bạc; 2 tab ở 360 / 390 / 430 không vỡ, tab cuối vẫn tới được
  for (const rong of [360, 390, 430]) {
    const pos = PG.taoPos();
    pos.tinh.dotCo = true; // KH-DOT-CO: Ưu đãi theo uu_dai v54
    pos.nd.ban.push({ so_ban: 1, gia_tri: { 'menu.kieuHL': true }, ghi_chu: '', nguoi: 'linh', luc: '2026-12-11T09:00:00' }); pos.nd.dangChay = 1;
    const kh = pos.khach.get('0912000111'); kh.hang = { id: 1, ten: 'Bạc', het_han: '2027-06-01T23:59:59' };
    const NH = { TLB: [{ ma: 'ban_chay', ten: 'Bán chạy', mau: '#8E1B4C', mau_chu: '#FFFFFF' }, { ma: 'hot', ten: 'Hot', mau: '#C0392B', mau_chu: '#FFFFFF' }], TPN: [{ ma: 'moi', ten: 'Mới', mau: '#2F6B3A', mau_chu: '#FFFFFF' }], CFM: [{ ma: 'dac_biet', ten: 'Đặc biệt', mau: '#B8860B', mau_chu: '#FFFFFF' }] }; // v52: có `ma`
    pos.menu.data.forEach((m) => { m.nhan = NH[m.ma] || []; });
    const tok = pos.capToken('0912000111'); // khách Nam: không có bảng Quà chào mừng che màn
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript((t) => { localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); if (!sessionStorage.getItem('gieo')) { sessionStorage.setItem('gieo', '1'); localStorage.setItem('kh_token', t); } }, tok);
    await PG.ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try {
      await t.goto(PG.URL0 + '/trangchu'); await t.locator('.hseg button').nth(1).waitFor();
      const tab = await t.locator('.hseg button').allInnerTexts();
      k(`C1 [${rong}] đăng nhập + POS có nhãn → 2 tab: Bán chạy nhất · Món mới (KH-UUDAI-GON 11:41)`, J(tab) === J(['Bán chạy nhất', 'Món mới']), J(tab));
      const ban = await t.locator('#home .hseg + .grid2 .prod-name').allInnerTexts();
      k(`C2 [${rong}] tab Bán chạy = món gắn nhãn (không theo danh sách /admin), không nhãn #1`, J(ban) === J(['Trà Lục Bảo']) && (await t.locator('#home .hseg + .grid2 .rk').count()) === 0, J(ban));
      const ngang = await t.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      k(`C3 [${rong}] 2 tab không làm tràn trang`, !ngang);
      await t.locator('.hseg button', { hasText: 'Món mới' }).click(); await t.waitForTimeout(300);
      k(`C4 [${rong}] chạm tab cuối "Món mới" → đúng món, tab nằm trong tầm nhìn`, J(await t.locator('#home .hseg + .grid2 .prod-name').allInnerTexts()) === J(['Trà Phổ Nhĩ Táo Đỏ'])
        && await t.evaluate(() => { const b = document.querySelector('.hseg button.on'), h = b.parentElement.getBoundingClientRect(), r = b.getBoundingClientRect(); return r.left >= h.left - 1 && r.right <= h.right + 1; }));
      await t.reload(); await t.locator('.hseg button').nth(1).waitFor(); await t.waitForTimeout(400);
      k(`C6 [${rong}] tải lại khi tab đã nhớ là "Món mới" (cuối) → tab đó vẫn sáng VÀ nằm trong tầm nhìn (soát vòng 3)`, (await t.locator('.hseg button.on').innerText()) === 'Món mới'
        && await t.evaluate(() => { const b = document.querySelector('.hseg button.on'), h = b.parentElement.getBoundingClientRect(), r = b.getBoundingClientRect(); return r.left >= h.left - 1 && r.right <= h.right + 1; }));
      if (luu) { fs.mkdirSync(luu, { recursive: true }); await t.locator('.hseg').scrollIntoViewIfNeeded(); await t.screenshot({ path: path.join(luu, `trangchu_2tab_${rong}.png`) }); }
      await t.goto(PG.URL0 + '/uudai'); await t.locator('#rewards .ud-luoi > .prod-card:not(.ud-o)').first().waitFor(); await t.waitForTimeout(300);
      const the = t.locator('#rewards .ud-luoi > .prod-card:not(.ud-o)');
      const uuTen = await t.locator('#rewards .ud-luoi > .prod-card:not(.ud-o) .prod-name').allInnerTexts();
      k(`C5 [${rong}] khách hạng Bạc: lưới Ưu đãi mới = 3 món có đợt, xếp theo % của hạng Bạc: Nước ép 25 · Trà Lục Bảo 24 · Tàu hũ 15`, (await the.count()) === 3
        && J(uuTen) === J(['Nước ép Cần tây Táo xanh', 'Trà Lục Bảo', 'Tàu hũ Gừng']), J(uuTen));
    } catch (e) { if (luu) await t.screenshot({ path: path.join(luu, `loi_${rong}.png`) }).catch(() => {}); k(`[${rong}] chạy hết luồng (đăng nhập)`, false, String(e && e.message).split('\n').slice(0, 12).join(' | ')); }
    k(`[${rong}] trang không báo lỗi JS (đăng nhập)`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  await trinh.close();
}
