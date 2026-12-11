#!/usr/bin/env node
// THỬ KH-THE-MON-1 — mô tả ngắn 2 dòng trên thẻ món ở Menu (chủ quán chọn Mẫu A 07.12) · nút ▶ trên ảnh thẻ món (demo vCard) · nút "🔊 Nghe giới thiệu" ở Trang món (demo sayDesc).
// Phần 1: đọc nguồn + danh mục + hàm thuần (chạy ở mọi nơi) · Phần 2: App thật trong Chromium 390 (máy giả của thu_KHMUA1b.js; bài này đè /menu, giả YouTube, giả speechSynthesis).
// KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA. Chạy: node cong_cu/thu_KHTHEMON1.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const J = (x) => JSON.stringify(x);

const ID = 'dQw4w9WgXcQ';
const MON = (ma, ten, them = {}) => ({ ma, ten, nhom: 'tea', nhom_ten: 'Trà', nhom_thu_tu: 1, gia: 30000, con_hang: true, ton_cu: false, ton_luc: null, gia_hang: [], nhu_cau: [], the_chat: [],
  mo_ta: null, cong_dung: null, thanh_phan: null, anh: null, ghi_chu_nhanh: [], topping: [], ...them });
const DAI = 'Phổ nhĩ ủ lâu năm phối cúc hoa, kỷ tử, quyết minh tử — vị êm, hậu ngọt, thơm nhẹ mùi hoa, hợp uống chiều.';
// v52 (KH-NHAN-MON): Trang chủ Bán chạy = món POS gắn nhãn ma 'ban_chay' (danh sách /admin home.banChay đã bỏ).
const BAN_CHAY = { ma: 'ban_chay', ten: 'Bán chạy', mau: '#8E1B4C', mau_chu: '#FFFFFF' };
const MENU = [
  MON('TPN', 'Trà Phổ Nhĩ Minh Mục', { mo_ta: DAI, thanh_phan: 'Lá phổ nhĩ, cúc hoa', youtube: `https://youtu.be/${ID}`, nhan: [BAN_CHAY] }), // v42: video từ POS · v52 nhãn Bán chạy
  MON('TLB', 'Trà Lục Bảo', { mo_ta: null }),
  MON('TDN', 'Trà Dưỡng Nhan', { mo_ta: 'Hoa hồng, táo đỏ.', nhan: [BAN_CHAY] }),
  MON('TAB', 'Trà Ấm Bụng', { mo_ta: '   ' }),
  MON('CF', 'Cà Phê Đen', { nhom: 'cf', nhom_ten: 'Cà phê', nhom_thu_tu: 2 }),
  MON('CS', 'Cà Phê Sữa', { nhom: 'cf', nhom_ten: 'Cà phê', nhom_thu_tu: 2 }),
];
const BAN = { so_ban: 3, gia_tri: {} };
const ANH = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 27"><rect width="48" height="27" fill="#8A6420"/></svg>';

(async () => {
  console.log('Phần 1 — nguồn, danh mục, hàm thuần');
  const IDX = await nap('src/noiDung/nd/index.js');
  const DM = Object.fromEntries(IDX.DANH_MUC.map((m) => [m.khoa, m]));
  k('D1 danh mục: video.theMon (chữ, Menu) · hien.menu.moTa (bật tắt) · mon.nghe (chữ, Trang món) · hien.mon.nghe (bật tắt)',
    DM['video.theMon'] && DM['video.theMon'].loai === 'chu' && DM['hien.menu.moTa'] && DM['hien.menu.moTa'].loai === 'battat' && DM['hien.menu.moTa'].macDinh === true
    && DM['mon.nghe'] && DM['mon.nghe'].macDinh === '🔊 Nghe giới thiệu' && DM['hien.mon.nghe'] && DM['hien.mon.nghe'].loai === 'battat');
  const P = await nap('src/monPos.js');
  k('D2 linkVideoMon (v42): một chỗ đọc link video = `youtube` của món POS (cắt khoảng trắng; không chuỗi → "")',
    P.linkVideoMon({ ma: 'A', youtube: ' https://youtu.be/x ' }) === 'https://youtu.be/x' && P.linkVideoMon({ ma: 'B' }) === '' && P.linkVideoMon({ youtube: 5 }) === '' && P.linkVideoMon(null) === '');
  const tm = docTho('src/pages/TrangMon.jsx'), mo = docTho('src/components/MonO.jsx'), me = docTho('src/pages/Menu.jsx');
  k('D2 Trang món + thẻ món cùng đọc linkVideoMon(mon) (không tự đọc .youtube, không còn mon.chiTiet)', /linkVideoMon\(mon\)/.test(tm) && /linkVideoMon\(mon\)/.test(mo) && !/\.youtube/.test(tm + mo) && !/mon\.chiTiet/.test(tm + mo));
  k('D3 chỉ Menu bật mô tả trên thẻ (moTa); Trang chủ / gợi ý không', /<MonO [^>]*moTa( nhanAnh=\{hl\})? \/>/.test(me) && !/moTa/.test(docTho('src/pages/TrangChu.jsx')) && !/moTa/.test(docTho('src/components/KhoiGoiYMon.jsx')));
  const css = docTho('src/giaoDien/video.css');
  k('D4 CSS: .v-card chép nguyên demo (rgba(46,36,48,.78), 30px) · .v-say chép demo (#FFF1DC / #9E5A12) · ẩn cả hai khi .cms-on',
    /\.v-card\{[^}]*background:rgba\(46,36,48,\.78\)/.test(css) && /\.v-say\{[^}]*background:#FFF1DC; color:#9E5A12/.test(css) && /\.cms-on \.v-card\{ display:none/.test(css) && /\.cms-on \.v-say\{ display:none/.test(css));
  const D = await nap('src/docTo.js');
  k('D5 docTo: máy không có speechSynthesis → coDocTo() false, docTo không ném lỗi', D.coDocTo() === false && (() => { D.docTo('x'); return true; })());

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw);
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const { dungMay } = require('./thu_KHMUA1b.js');
  const { may, mo, chu, doi, chup } = await dungMay(pw, k);
  const dat0 = async ({ ctx, S }, ban = BAN, menu = MENU) => {
    S.yt = [];
    ctx.on('request', (r) => { if (/youtube|ytimg|youtu\.be/.test(r.url())) S.yt.push(r.url()); });
    await ctx.route(/\/api\/kh\/menu$/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: J({ success: true, data: menu }) }));
    await ctx.route(/^https:\/\/i\.ytimg\.com\//, (r) => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: ANH }));
    await ctx.route(/youtube(-nocookie)?\.com\//, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<html><body></body></html>' }));
    await ctx.addInitScript((b) => {
      if (!sessionStorage.getItem('nd_gieo')) { sessionStorage.setItem('nd_gieo', '1'); localStorage.setItem('kh_nd_ban', JSON.stringify(b)); }
      window.__doc = [];
      class U { constructor(t) { this.text = t; } }
      window.SpeechSynthesisUtterance = U;
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { speaking: false, getVoices: () => [{ lang: 'vi-VN', name: 'vi' }], speak(u) { window.__doc.push({ t: u.text, lang: u.lang, rate: u.rate, voice: u.voice && u.voice.lang }); this.speaking = true; }, cancel() { this.speaking = false; window.__doc.push({ huy: true }); } } });
    }, ban);
  };
  const vaoMenu = async (t) => { await mo(t, '/menu'); await doi(t, async () => (await t.locator('#catalog .prod-card').count()) === MENU.length); await t.waitForTimeout(150); };
  const the = (t, ten) => t.locator('#catalog .prod-card', { hasText: ten }).first();

  await may('the-mon', { gio: [] }, async (a) => {
    const { t, S } = a; await dat0(a);
    await vaoMenu(t);
    const mt = await t.locator('#catalog .prod-card').evaluateAll((cs) => cs.map((c) => { const m = c.querySelector('.prod-mt'); return m ? { chu: m.textContent, hien: getComputedStyle(m).display !== 'none', cao: m.getBoundingClientRect().height } : null; }));
    k('A1 thẻ có mô tả POS hiện mô tả dưới tên; mô tả trống / chỉ dấu cách → ô rỗng', mt[0].chu === DAI && mt[0].hien && mt[2].chu === 'Hoa hồng, táo đỏ.' && mt[1].chu === '' && mt[3].chu === '', J(mt));
    const lh = await the(t, 'Phổ Nhĩ').locator('.prod-mt').evaluate((e) => parseFloat(getComputedStyle(e).lineHeight));
    k('A1 mô tả dài cắt ở 2 dòng ("…")', Math.abs(mt[0].cao - 2 * lh) <= 1.5 && await the(t, 'Phổ Nhĩ').locator('.prod-mt').evaluate((e) => e.scrollHeight > e.clientHeight + 1), `${mt[0].cao} ${lh}`);
    const gia = await t.locator('#catalog .grid2').first().locator('.prod-card').evaluateAll((cs) => cs.map((c) => ({ top: Math.round(c.getBoundingClientRect().top), g: (c.querySelector('.prod-price, .lad') || c).getBoundingClientRect().top })));
    const hang = Object.values(gia.reduce((o, x) => ((o[x.top] = o[x.top] || []).push(x.g), o), {}));
    k('A1 nhóm có món có mô tả: mọi thẻ chừa 2 dòng → giá thẳng hàng trong một hàng (lệch ≤ 1px)', hang.length === 2 && hang.every((h) => Math.max(...h) - Math.min(...h) <= 1), J(hang));
    k('A1 nhóm KHÔNG món nào có mô tả (Cà phê): ô mô tả ẩn, không chừa chỗ', (await t.locator('#catalog .grid2').nth(1).locator('.prod-mt').evaluateAll((ms) => ms.every((m) => getComputedStyle(m).display === 'none'))));
    k('A1 mô tả trên thẻ gắn 🔒 mon.thongTin (sửa ở POS)', (await t.locator('#catalog .prod-mt[data-nd="mon.thongTin"][data-nd-khoa="pos"]').count()) === MENU.length);
    await chup(t, 'the-mon-menu_390');
    // ▶ trên thẻ
    k('A2 nút ▶ chỉ ở thẻ món có link YouTube; chưa bấm: không lời gọi YouTube', (await t.locator('#catalog .v-card').count()) === 1 && (await the(t, 'Phổ Nhĩ').locator('.v-card').count()) === 1
      && (await the(t, 'Phổ Nhĩ').locator('.v-card').getAttribute('aria-label')) === 'Xem video giới thiệu' && S.yt.filter((u) => /youtube/.test(u)).length === 0);
    await the(t, 'Phổ Nhĩ').locator('.v-card').click();
    k('A2 bấm ▶: mở lớp phủ video, KHÔNG chuyển sang Trang món', await doi(t, async () => (await t.locator('.phone > .vp.yt iframe').count()) === 1) && (await t.evaluate(() => location.pathname)) === '/menu');
    await chup(t, 'the-mon-video_390');
    await t.locator('.vp.yt .vp-x').click();
    k('A2 ✕ đóng video, vẫn ở Menu (sự kiện không nổi lên thẻ)', await doi(t, async () => (await t.locator('.vp').count()) === 0) && (await t.evaluate(() => location.pathname)) === '/menu');
    await the(t, 'Phổ Nhĩ').locator('.v-card').click();
    await doi(t, async () => (await t.locator('.vp.yt').count()) === 1);
    await t.locator('.vp.yt .vp-b button').click();
    k('A2 "Đặt món này" trong video (mở từ thẻ) → đóng video, vào Trang món (demo openVideo)', await doi(t, async () => (await t.evaluate(() => location.pathname)).startsWith('/mon/') && (await t.locator('.vp').count()) === 0 && (await t.locator('.detail-name').count()) === 1));
    // 🔊 ở Trang món
    const nghe = t.locator('#detail .v-say');
    k('A3 Trang món có mô tả: nút "🔊 Nghe giới thiệu" ngay dưới mô tả', (await nghe.count()) === 1 && (await chu(t, '#detail .v-say')) === '🔊 Nghe giới thiệu'
      && await nghe.evaluate((b) => b.previousElementSibling && b.previousElementSibling.classList.contains('detail-desc')));
    await nghe.click();
    const doc = await t.evaluate(() => window.__doc);
    k('A3 bấm: đọc "tên. mô tả. Thành phần: …" giọng tiếng Việt, tốc độ 0,95 (demo sayDesc)', doc.length === 1 && doc[0].t === `Trà Phổ Nhĩ Minh Mục. ${DAI}. Thành phần: Lá phổ nhĩ, cúc hoa` && doc[0].lang === 'vi-VN' && doc[0].rate === 0.95 && doc[0].voice === 'vi-VN', J(doc));
    await nghe.click();
    k('A3 bấm lần nữa khi đang đọc → dừng', J((await t.evaluate(() => window.__doc)).slice(1)) === J([{ huy: true }]));
    await chup(t, 'the-mon-nghe_390');
    await t.evaluate(() => document.querySelector('.phone').classList.add('cms-on'));
    k('A4 Chế độ sửa (cms-on): ẩn nút 🔊 (demo !CMS.on)', !(await nghe.isVisible()));
    await t.evaluate(() => document.querySelector('.phone').classList.remove('cms-on'));
    await t.goBack();
    await doi(t, async () => (await t.locator('#catalog .prod-card').count()) === MENU.length);
    await t.evaluate(() => document.querySelector('.phone').classList.add('cms-on'));
    k('A4 Chế độ sửa: ẩn nút ▶ trên thẻ', !(await the(t, 'Phổ Nhĩ').locator('.v-card').isVisible()));
  });

  await may('trang-chu', { gio: [] }, async (a) => {
    const { t } = a; await dat0(a);
    await mo(t, '/trangchu');
    await doi(t, async () => (await t.locator('.prod-card').count()) >= 2);
    k('A5 Trang chủ (Bán chạy): KHÔNG mô tả trên thẻ; vẫn có ▶ ở món có video', (await t.locator('.prod-card .prod-mt').count()) === 0 && (await t.locator('.prod-card .v-card').count()) === 1);
  });

  await may('tat-bat', { gio: [] }, async (a) => {
    const { t } = a; await dat0(a, { so_ban: 4, gia_tri: { ...BAN.gia_tri, 'hien.menu.moTa': false, 'hien.mon.nghe': false } });
    await vaoMenu(t);
    k('A6 tắt hien.menu.moTa ở /admin → thẻ Menu không mô tả', (await t.locator('#catalog .prod-mt').count()) === 0);
    await the(t, 'Phổ Nhĩ').click();
    await doi(t, async () => (await t.locator('.detail-name').count()) === 1);
    k('A6 tắt hien.mon.nghe → Trang món không nút 🔊 (mô tả vẫn hiện)', (await t.locator('#detail .v-say').count()) === 0 && (await chu(t, '#detail .detail-desc')) === DAI);
  });

  await may('khong-giong-doc', { gio: [] }, async (a) => {
    const { t, ctx } = a; await dat0(a);
    await ctx.addInitScript(() => { try { delete window.speechSynthesis; } catch (e) { /* */ } Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: undefined }); });
    await vaoMenu(t);
    await the(t, 'Phổ Nhĩ').click();
    await doi(t, async () => (await t.locator('.detail-name').count()) === 1);
    k('A3 máy không có giọng đọc (speechSynthesis) → ẩn nút 🔊', (await t.locator('#detail .v-say').count()) === 0);
  });
}
