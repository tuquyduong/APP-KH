#!/usr/bin/env node
// THỬ KH-NHAN-MON (hợp đồng v52, "Ghi chú v52"): GET /menu mọi món có `nhan[] { ma, ten, mau, mau_chu }` (POS đã lọc + xếp, ≤ 2).
// (a) chip nhãn (màu POS) ngay trên tên món ở thẻ Menu / Trang chủ và Trang món; (b) tab Trang chủ + nhóm Menu Highlands theo `ma` POS (nhãn ma null chỉ là chip);
// (c) bỏ danh sách "Bán chạy" ở /admin (home.banChay) — một nguồn POS, POS chưa có nhãn → tab ẩn; (d) không vẽ "Mới" từ trường `moi`.
// Phần 1 thuần; phần 2 Chromium + POS giả (KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA). Chạy: node cong_cu/thu_KHNHANMON.js → "n đạt · m hỏng".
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
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }
const tatCaTep = (d) => fs.readdirSync(path.join(GOC, d), { recursive: true }).filter((f) => /\.(jsx?)$/.test(f)).map((f) => docTho(path.join(d, f))).join('\n');

(async () => {
  console.log('Phần 1 — hàm thuần, nguồn, danh mục');
  const P = await nap('src/monPos.js');
  const nm = P.nhanMon || (() => 'thiếu');
  const BC = { ma: 'ban_chay', ten: 'Bán chạy', mau: '#8E1B4C', mau_chu: '#FFFFFF' };
  k('A1 nhanMon: đúng thứ tự POS → { ma, ten, mau, mauChu }; nhãn quán tự thêm giữ ma null', J(nm({ nhan: [BC, { ma: null, ten: ' Món của tuần ', mau: '#FFF6F3', mau_chu: '#7A2647' }] }))
    === J([{ ma: 'ban_chay', ten: 'Bán chạy', mau: '#8E1B4C', mauChu: '#FFFFFF' }, { ma: null, ten: 'Món của tuần', mau: '#FFF6F3', mauChu: '#7A2647' }]), J(P.loiNap));
  k('A1 nhanMon: màu sai dạng (không #rrggbb, chữ CSS lạ) → "" (màu dự phòng, không đoán); nhãn thiếu tên / null bỏ; món thiếu nhan → []',
    J(nm({ nhan: [{ ma: 'hot', ten: 'Hot', mau: 'red;background:url(x)', mau_chu: '#12345' }, { ma: 'moi', ten: '' }, null] })) === J([{ ma: 'hot', ten: 'Hot', mau: '', mauChu: '' }])
    && J(nm({ moi: true })) === '[]' && J(nm(null)) === '[]');
  k('A1 App vẽ NGUYÊN mảng POS (không tự cắt ≤ 2 — POS đã cắt)', nm({ nhan: [BC, BC, BC] }).length === 3);
  const nb = P.monNoiBat ? P.monNoiBat([{ ma: 'a', nhan: [BC, { ma: 'hot', ten: 'Hot' }] }, { ma: 'b', moi: true, nhan: [] }, { ma: 'c', nhan: [{ ma: null, ten: 'Bán chạy' }, { ma: 'moi', ten: 'Mới' }] }, { ma: 'd', nhan: [{ ma: 'dac_biet', ten: 'Đặc biệt' }] }]) : {};
  k('A2 monNoiBat theo `ma` POS: Bán chạy a · Mới c · Hot a · Đặc biệt d; nhãn ma null tên "Bán chạy" KHÔNG vào nhóm; moi:true không nhãn KHÔNG thành Món mới',
    J([nb.ban, nb.moi, nb.hot, nb.dacBiet].map((x) => (x || []).map((m) => m.ma))) === J([['a'], ['c'], ['a'], ['d']]), J(nb));
  k('A2 POS chưa gắn nhãn nào (hoặc POS cũ không trả nhan) → mọi nhóm rỗng (tab / nhóm ẩn), không danh sách /admin', P.monNoiBat && Object.values(P.monNoiBat([{ ma: 'x', moi: true }, { ma: 'y', nhan: [] }])).every((x) => x.length === 0)
    && P.monNoiBat.length === 1 && P.coNhanPos === undefined && P.laMonMoi === undefined);

  const IDX = await nap('src/noiDung/nd/index.js'), MN = await nap('src/noiDung/manNhom.js');
  const DM = Object.fromEntries((IDX.DANH_MUC || []).map((m) => [m.khoa, m]));
  k('A3 /admin: BỎ home.banChay (danh sách Bán chạy), home.rk (#1 #2), mon.moi (chữ "Mới" App tự vẽ) — một nguồn POS', !DM['home.banChay'] && !DM['home.rk'] && !DM['mon.moi']);
  const mn = DM['mon.nhan'];
  k('A3 /admin: nhãn món là mục KHOÁ 🔒 POS mon.nhan, chỉ đường Cài đặt › App khách hàng › Nhãn món; tới được ở Menu / Trang chủ / Trang món', !!mn && mn.khoaBoi === 'pos' && /Nhãn món/.test(mn.chiDuong || '')
    && ['menu', 'trangchu', 'mon'].every((t) => MN.nhomCuaTrang(t).includes(mn.man)), J(mn));
  k('A3 mô tả nhóm Highlands "Bán chạy" không còn nhắc danh sách /admin', DM['menu.hl.banChay'] && !/danh sách/.test(DM['menu.hl.banChay'].ten), DM['menu.hl.banChay'] && DM['menu.hl.banChay'].ten);
  const src = tatCaTep('src');
  k('A4 mã nguồn: không còn laMonMoi / coNhanPos / ndDs(\'home.banChay\') / mon.moi / home.rk ở src/', !/laMonMoi|coNhanPos|home\.banChay|'mon\.moi'|home\.rk/.test(src));
  const nmx = docTho('src/components/NhanMon.jsx');
  k('A4 NhanMon.jsx: màu gán từ dữ liệu POS (style), không màu viết cứng; gắn data-nd mon.nhan; MonO + TrangMon dùng NhanMon', /background: n\.mau/.test(nmx) && /color: n\.mauChu/.test(nmx) && !/#[0-9a-f]{3,6}\b/i.test(nmx)
    && /ndDau\('mon\.nhan'\)/.test(nmx) && /<NhanMon mon=\{mon\} lop="nhan-the" giuCho=\{coNhan\} \/>/.test(docTho('src/components/MonO.jsx')) && /<NhanMon mon=\{mon\} lop="nhan-mon-ct" \/>/.test(docTho('src/pages/TrangMon.jsx')));
  const mon0 = docTho('src/components/MonO.jsx');
  k('A4 thẻ món chừa đúng MỘT dòng chip khi menu có nhãn (dungCoNhanMenu) → tên, giá thẳng hàng; CSS .nhan-the một dòng (nowrap, cao cố định)', /const coNhan = dungCoNhanMenu\(\)/.test(mon0)
    && /\.nhan-mon\.nhan-the\{[^}]*flex-wrap:nowrap;[^}]*height:18px/.test(docTho('src/giaoDien/menu_deu.css')) && /giuCho \? <div className=\{`nhan-mon nhan-trong/.test(docTho('src/components/NhanMon.jsx')));
  k('A5 hợp đồng v52: /menu có nhan[] { ma, ten, mau, mau_chu }', /nhan\[\] \{ ma, ten, mau, mau_chu \}/.test(docTho('thiet_ke/HOP_DONG_API_KH.md')));
  k('A6 POS giả: mọi món /menu có nhan[] (v52 — khoá luôn có mặt)', !!PG && PG.menuGoc().data.every((m) => Array.isArray(m.nhan)));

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
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luu = process.env.LUU_ANH_DIR;
  if (luu) fs.mkdirSync(luu, { recursive: true });
  async function may(ten, { rong = 390, khongNhan = false, hl = false } = {}, chay) {
    const pos = taoPos();
    if (khongNhan) pos.menu.data.forEach((m) => { m.nhan = []; });
    if (hl) { pos.nd.ban.push({ so_ban: 1, gia_tri: { 'menu.kieuHL': true }, ghi_chu: '', nguoi: 'linh', luc: '2026-12-11T09:00:00' }); pos.nd.dangChay = 1; }
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(() => { localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); });
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try { await chay(t, pos); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  // Thẻ món theo tên: chip { chu, nen, chuMau }, chip nằm trên tên, trong thẻ, số chữ "Mới"
  const docThe = (t, sel) => t.locator(sel).evaluateAll((es) => Object.fromEntries(es.map((c) => {
    const ten = c.querySelector('.prod-name').textContent.trim(), r = c.getBoundingClientRect(), nm = c.querySelector('.nhan-mon');
    return [ten, {
      chip: [...c.querySelectorAll('.nhan-chip')].map((x) => ({ chu: x.textContent.trim(), nen: getComputedStyle(x).backgroundColor, mau: getComputedStyle(x).color })),
      trenTen: nm ? nm.getBoundingClientRect().bottom <= c.querySelector('.prod-name').getBoundingClientRect().top + 0.5 : null,
      trongThe: [...c.querySelectorAll('.nhan-chip')].every((x) => { const b = x.getBoundingClientRect(); return b.left >= r.left - 0.5 && b.right <= r.right + 0.5; }),
      khoa: nm ? nm.getAttribute('data-nd-khoa') : null,
      moi: [...c.querySelectorAll('*')].filter((x) => !x.children.length && x.textContent.trim() === 'Mới').length, tagMoi: !!c.querySelector('.prod-tag.moi, .tag.moi'),
    }];
  })));
  const tranNgang = (t) => t.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  const TRANG = 'rgb(255, 255, 255)';

  for (const rong of [360, 390, 430]) {
    await may(`menu ${rong}`, { rong }, async (t) => {
      await t.goto(URL0 + '/menu'); await t.locator('#catalog .prod-card').first().waitFor(); await t.waitForTimeout(300);
      const d = await docThe(t, '#catalog .prod-card');
      const chu = (ten) => (d[ten] ? d[ten].chip.map((x) => x.chu) : null);
      k(`B1 [${rong}] chip đúng nhãn POS, đúng thứ tự: Trà Lục Bảo [Bán chạy, Hot 🔥] · Phổ Nhĩ [Mới] · Nước ép [Đặc biệt, Món của tuần] · Cà phê [Món của tuần] · Tàu hũ []`,
        J(chu('Trà Lục Bảo')) === J(['Bán chạy', 'Hot 🔥']) && J(chu('Trà Phổ Nhĩ Táo Đỏ')) === J(['Mới']) && J(chu('Nước ép Cần tây Táo xanh')) === J(['Đặc biệt', 'Món của tuần'])
        && J(chu('Cà phê Muối')) === J(['Món của tuần']) && J(chu('Tàu hũ Gừng')) === '[]', J(Object.fromEntries(Object.entries(d).map(([a, b]) => [a, b.chip.map((x) => x.chu)]))));
      const tlb = d['Trà Lục Bảo'] || { chip: [] };
      k(`B1 [${rong}] màu chip = màu POS (nền #8E1B4C / chữ trắng; nhãn quán tự thêm nền #FFF6F3 chữ #7A2647)`, tlb.chip[0] && tlb.chip[0].nen === 'rgb(142, 27, 76)' && tlb.chip[0].mau === TRANG
        && d['Cà phê Muối'] && d['Cà phê Muối'].chip[0].nen === 'rgb(255, 246, 243)' && d['Cà phê Muối'].chip[0].mau === 'rgb(122, 38, 71)', J([tlb.chip, d['Cà phê Muối']]));
      k(`B1 [${rong}] chip ngay TRÊN tên món, nằm trong thẻ; khối chip gắn khoá POS (data-nd-khoa)`, Object.values(d).filter((x) => x.chip.length).every((x) => x.trenTen === true && x.trongThe && x.khoa === 'pos'), J(Object.values(d).map((x) => [x.trenTen, x.trongThe, x.khoa])));
      k(`B1 [${rong}] (d) không vẽ "Mới" từ trường moi: Trà Lục Bảo (moi:true, đủ 2 nhãn) KHÔNG có chữ "Mới"; mọi thẻ tối đa một "Mới"; không còn nhãn ảnh .prod-tag.moi`,
        tlb.moi === 0 && Object.values(d).every((x) => x.moi <= 1 && !x.tagMoi), J(Object.entries(d).map(([a, b]) => [a, b.moi, b.tagMoi])));
      const lech = await t.locator('#catalog .prod-card').evaluateAll((es) => { const h = {}; for (const c of es) { const k = Math.round(c.getBoundingClientRect().top); (h[k] = h[k] || []).push(c.querySelector('.prod-name').getBoundingClientRect().top); }
        return Math.max(0, ...Object.values(h).map((a) => Math.max(...a) - Math.min(...a))); });
      k(`B1 [${rong}] thẻ có nhãn / không nhãn cùng hàng: tên món thẳng hàng (chừa dòng chip — lệch ≤ 1px)`, lech <= 1, String(lech));
      k(`B1 [${rong}] không tràn ngang`, !(await tranNgang(t)));
      if (luu) await t.screenshot({ path: path.join(luu, `menu-nhan_${rong}.png`) });
      if (rong !== 390) return;
      await t.locator('#catalog .prod-card', { hasText: 'Trà Lục Bảo' }).first().click(); await t.locator('#detail .detail-name').waitFor(); await t.waitForTimeout(200);
      const ct = await t.evaluate(() => { const nm = document.querySelector('#detail .nhan-mon-ct'), ten = document.querySelector('#detail .detail-name');
        return { chip: [...document.querySelectorAll('#detail .nhan-mon-ct .nhan-chip')].map((x) => x.textContent.trim()), tren: !!nm && nm.getBoundingClientRect().bottom <= ten.getBoundingClientRect().top + 0.5,
          moi: [...document.querySelectorAll('#detail *')].filter((x) => !x.children.length && x.textContent.trim() === 'Mới').length, tran: document.documentElement.scrollWidth > innerWidth + 1 }; });
      k('B2 Trang món: chip [Bán chạy, Hot 🔥] ngay trên tên món; không "Mới" từ moi; không tràn', J(ct.chip) === J(['Bán chạy', 'Hot 🔥']) && ct.tren && ct.moi === 0 && !ct.tran, J(ct));
      if (luu) await t.screenshot({ path: path.join(luu, 'trang-mon-nhan_390.png') });
    });
  }

  await may('trang chủ', {}, async (t) => {
    await t.goto(URL0 + '/trangchu'); await t.locator('#home .hseg button').first().waitFor(); await t.waitForTimeout(300);
    const tab = (await t.locator('#home .hseg button').allInnerTexts()).map((x) => x.trim());
    k('B3 Trang chủ: tab theo `ma` nhãn POS — Bán chạy nhất, Món mới, Hot, Đặc biệt có (nhãn ma null "Món của tuần" KHÔNG thành tab)', ['Bán chạy nhất', 'Món mới', 'Hot', 'Đặc biệt'].every((x) => tab.includes(x)) && !tab.includes('Món của tuần'), J(tab));
    const luoi = async (ten) => { await t.locator('#home .hseg button', { hasText: ten }).first().click(); await t.waitForTimeout(250); return t.locator('#home .hseg + .grid2 .prod-name').allInnerTexts(); };
    const r = { ban: await luoi('Bán chạy nhất'), moi: await luoi('Món mới'), hot: await luoi('Hot'), db: await luoi('Đặc biệt') };
    k('B3 mỗi tab đúng món theo mã: Bán chạy [Trà Lục Bảo] · Món mới [Phổ Nhĩ] · Hot [Trà Lục Bảo] · Đặc biệt [Nước ép]; không nhãn thứ hạng #1',
      J(r) === J({ ban: ['Trà Lục Bảo'], moi: ['Trà Phổ Nhĩ Táo Đỏ'], hot: ['Trà Lục Bảo'], db: ['Nước ép Cần tây Táo xanh'] }) && (await t.locator('#home .rk').count()) === 0, J(r));
    if (luu) { await t.locator('#home .hseg button', { hasText: 'Bán chạy nhất' }).first().click(); await t.locator('#home .hseg').scrollIntoViewIfNeeded(); await t.screenshot({ path: path.join(luu, 'trang-chu-tab-nhan_390.png') }); }
  });
  await may('POS chưa gắn nhãn', { khongNhan: true }, async (t) => {
    await t.goto(URL0 + '/trangchu'); await t.locator('#home').waitFor(); await t.waitForTimeout(1200);
    const tab = (await t.locator('#home .hseg button').allInnerTexts()).map((x) => x.trim());
    k('B4 POS chưa gắn nhãn: Trang chủ KHÔNG tab Bán chạy / Món mới / Hot / Đặc biệt (không danh sách /admin, không suy từ moi)', !tab.some((x) => ['Bán chạy nhất', 'Món mới', 'Hot', 'Đặc biệt'].includes(x)), J(tab));
    await t.goto(URL0 + '/menu'); await t.locator('#catalog .prod-card').first().waitFor(); await t.waitForTimeout(300);
    k('B4 Menu: không chip nào; Trà Lục Bảo (moi:true) không chữ "Mới"', (await t.locator('.nhan-chip').count()) === 0 && (await t.locator('#catalog .prod-card', { hasText: 'Trà Lục Bảo' }).first().evaluate((c) => [...c.querySelectorAll('*')].filter((x) => !x.children.length && x.textContent.trim() === 'Mới').length)) === 0);
  });
  await may('Highlands', { hl: true }, async (t) => {
    await t.goto(URL0 + '/menu'); await t.locator('#catalog .hl-chon').waitFor(); await t.locator('#catalog .hl-chon').click(); await t.locator('.hl-tam').waitFor();
    const o = (await t.locator('.hl-tam .hl-o').allInnerTexts()).map((x) => x.trim());
    k('B5 Menu Highlands: nhóm Bán chạy · Món mới · Hot · Đặc biệt theo mã nhãn POS; nhãn ma null "Món của tuần" không thành nhóm', ['Bán chạy', 'Món mới', 'Hot', 'Đặc biệt'].every((x) => o.some((y) => y.startsWith(x))) && !o.some((y) => /Món của tuần/.test(y)), J(o));
  });
  await trinh.close();
}
