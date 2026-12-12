#!/usr/bin/env node
// THỬ KH-MENU-HL (chủ quán 09.12 17:08 + 10.12): Menu kiểu Highlands — một nút chọn nhóm mở tấm (Nhóm món + Theo nhu cầu, phương án C), nút 🔍 tìm có gợi ý,
// nhãn nhu cầu ở góc ảnh, ba nhóm đặc biệt (Bán chạy / Nhiều ưu đãi nhất / Món mới), thứ tự nhóm ở /admin; "Kiểu Menu" là mục /admin (hai thẻ chọn) nằm trong
// nội dung có phiên bản (đổi → Lưu → Cập nhật toàn bộ). Mặc định: Menu hiện tại (chủ quán bật Highlands ở /admin → thành một phiên bản).
// Phần 1 luôn chạy. Phần 2 Chromium + POS giả (KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA). Chạy: node cong_cu/thu_KHMENUHL.js → "n đạt · m hỏng".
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
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const J = (x) => JSON.stringify(x);
let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }

(async () => {
  console.log('Phần 1 — hàm thuần + nguồn');
  const H = await nap('src/menuHL.js');
  const x = H.xepNhomHL || (() => []);
  const DB = [{ id: 'ban-chay', ten: 'Bán chạy', mon: [1] }, { id: 'nhieu-uu-dai-nhat', ten: 'Nhiều ưu đãi nhất', mon: [1] }, { id: 'mon-moi', ten: 'Món mới', mon: [] }];
  const POS = [{ id: 'tra', ten: 'Trà Đông Y' }, { id: 'ep', ten: 'Nước ép' }, { id: 'cf', ten: 'Cà phê' }];
  const ids = (a) => a.map((o) => o.id).join(',');
  k('A1 mặc định (Bán chạy, Nhiều ưu đãi, Món mới, *): nhóm đặc biệt rỗng bị bỏ, "*" = nhóm POS theo thứ tự POS', ids(x([{ nhom: 'Bán chạy' }, { nhom: 'Nhiều ưu đãi nhất' }, { nhom: 'Món mới' }, { nhom: '*' }], DB, POS)) === 'ban-chay,nhieu-uu-dai-nhat,tra,ep,cf', H.loiNap);
  k('A1 khớp tên không dấu / không phân biệt hoa thường; nhóm POS đặt trước "*" không lặp lại', ids(x([{ nhom: 'CA PHE' }, { nhom: 'nhieu uu dai nhat' }, { nhom: '*' }], DB, POS)) === 'cf,nhieu-uu-dai-nhat,tra,ep');
  k('A1 bỏ dòng = ẩn nhóm (không "*" → chỉ nhóm được liệt kê); dòng lạ / trống bỏ', ids(x([{ nhom: 'Nước ép' }, { nhom: 'xyz' }, { nhom: '' }, null], DB, POS)) === 'ep');
  k('A1 danh sách hỏng → như "*" (chỉ nhóm POS)', ids(x(null, DB, POS)) === 'tra,ep,cf');
  k('A2 nhomDangXemHL: đường dẫn trống → nhóm đầu; "tat-ca" → Tất cả (""); khác → giữ', H.nhomDangXemHL && H.nhomDangXemHL('', [{ id: 'ban-chay' }]) === 'ban-chay' && H.nhomDangXemHL('tat-ca', [{ id: 'x' }]) === '' && H.nhomDangXemHL('tra', [{ id: 'x' }]) === 'tra' && H.nhomDangXemHL('', []) === '');
  const IDX = await nap('src/noiDung/nd/index.js'), ND = await nap('src/noiDung/nd.js');
  const DM = Object.fromEntries((IDX.DANH_MUC || []).map((m) => [m.khoa, m]));
  const km = DM['menu.kieuHL'] || {};
  k('A3 mục /admin "Kiểu Menu": battat, mặc định Menu hiện tại (false), hai thẻ chọn [Menu hiện tại, Kiểu Highlands]', km.loai === 'battat' && km.macDinh === false && J(km.chon) === J(['Menu hiện tại', 'Kiểu Highlands']) && km.man === 'Menu');
  k('A3 thứ tự nhóm sửa được (danhsach, mặc định * · Bán chạy · Nhiều ưu đãi nhất · Món mới · Hot · Đặc biệt — chủ quán 11.12 nhóm đặc biệt sau nhóm quán) + gợi ý tìm', DM['menu.hl.thuTu'] && DM['menu.hl.thuTu'].loai === 'danhsach' && J(DM['menu.hl.thuTu'].macDinh.map((r) => r.nhom)) === J(['*', 'Bán chạy', 'Nhiều ưu đãi nhất', 'Món mới', 'Hot', 'Đặc biệt']) && DM['menu.hl.goiY'] && DM['menu.hl.goiY'].loai === 'danhsach');
  k('A3 mọi chữ mới có khoá (menu.hl.*) thuộc nhóm Menu; kiemDanhMuc sạch', ['menu.hl.banChay', 'menu.hl.uuDai', 'menu.hl.moi', 'menu.hl.chon', 'menu.hl.tam', 'menu.hl.phanNhom', 'menu.hl.phanNhuCau', 'menu.hl.tim', 'menu.hl.huy', 'menu.hl.goiY.t'].every((x2) => DM[x2] && DM[x2].man === 'Menu')
    && (ND.kiemDanhMuc ? ND.kiemDanhMuc(IDX.DANH_MUC).length === 0 : false));
  const me = docTho('src/pages/Menu.jsx'), bs = docTho('src/components/CheDoSuaBang.jsx'), mo = docTho('src/components/MonO.jsx');
  k('A4 Menu.jsx đọc kiểu từ ndHien("menu.kieuHL") — một chỗ; kiểu cũ giữ nguyên ô nhóm + ô tìm', /const hl = ndHien\('menu\.kieuHL'\)/.test(me) && /\{!hl && <>\s*<div className="cat-tiles"/.test(me) && /\{!hl && \(\s*<div className="search-box">/.test(me));
  k('A4 bảng sửa: mục battat có `chon` → hai thẻ chọn (radiogroup), không ô tích', /Array\.isArray\(m\.chon\) && m\.chon\.length === 2/.test(bs) && /role="radiogroup"/.test(bs));
  k('A4 thẻ món: nhanAnh → nhu cầu đầu ở góc ảnh, bỏ dòng nhãn nhu cầu dưới giá (Giờ vàng vẫn giữ)', /nhanAnh && !het && <NhanGocAnh mon=\{mon\} \/>/.test(mo) && /<NhanNhuCau mon=\{mon\} gv=\{gv\} boNhuCau=\{nhanAnh\} \/>/.test(mo));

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
  const doi = async (t, fn, ms = 6000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn().catch(() => false)) return true; await t.waitForTimeout(50); } return false; };
  const url = (t) => new URL(t.url()).pathname;
  const anh = async (t, ten) => { if (luu) { fs.mkdirSync(luu, { recursive: true }); await t.screenshot({ path: path.join(luu, `${ten}.png`) }); } };
  async function may(ten, { rong = 390, nd = null } = {}, chay) {
    const pos = taoPos();
    if (nd) { pos.nd.ban.push({ so_ban: 1, gia_tri: nd, ghi_chu: '', nguoi: 'linh', luc: '2026-12-10T09:00:00' }); pos.nd.dangChay = 1; }
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(() => { if (sessionStorage.getItem('da_gieo')) return; sessionStorage.setItem('da_gieo', '1'); localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); });
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try { await chay(t, pos); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }

  await may('mac-dinh', {}, async (t) => {
    await t.goto(URL0 + '/menu'); await t.locator('#catalog .cat-tiles').waitFor();
    k('B0 khách thường không thấy nhãn "Kiểu Menu" của Chế độ sửa', !(await t.locator('.cms-chi').isVisible()));
    k('B1 mặc định (chưa bật ở /admin): Menu hiện tại — có ô nhóm + ô tìm, không nút chọn nhóm', (await t.locator('#catalog .hl-chon').count()) === 0 && (await t.locator('#catalog > .trong-man > .search-box').count()) === 1);
  });

  // Thứ tự đặt ở /admin: nhóm đặc biệt TRƯỚC (thứ tự mặc định từ 11.12 là nhóm quán trước — thu_KHMENUHL2 B4); các ca dưới thử chủ quán tự xếp được
  const ND_HL = { 'menu.kieuHL': true, 'menu.hl.thuTu': [{ nhom: 'Bán chạy' }, { nhom: 'Nhiều ưu đãi nhất' }, { nhom: 'Món mới' }, { nhom: '*' }] };
  // KH-DOT-CO (sau bài này): nhóm "Nhiều ưu đãi nhất" chỉ có món khi POS gửi `uu_dai` (v54) — POS giả bật dotCo để nhóm có món (không thì nhóm rỗng tự ẩn, B4 / B8b đỏ oan).
  await may('hl-390', { nd: ND_HL }, async (t, pos) => {
    pos.tinh.dotCo = true;
    await t.goto(URL0 + '/menu'); await t.locator('#catalog .hl-chon').waitFor();
    k('B2 Highlands: không ô nhóm / ô tìm cũ; nút chọn nhóm ghi nhóm ĐẦU của thứ tự (Bán chạy)', (await t.locator('#catalog .cat-tiles').count()) === 0 && (await t.locator('#catalog .hl-chon-ten').textContent()) === 'Bán chạy');
    const ten = await t.locator('#catGrid .prod-name').allTextContents();
    k('B2 nhóm Bán chạy: món POS gắn nhãn ma "ban_chay" (v52 — danh sách /admin home.banChay đã bỏ)', J(ten) === J(['Trà Lục Bảo']), J(ten));
    k('B3b nút + tròn trên ảnh mỗi thẻ món còn hàng; chạm → mở Trang món (chọn ghi chú, topping, số lượng)', (await t.locator('#catGrid .prod-card .hl-cong').count()) === 1);
    k('B3 nhãn nhu cầu ở góc ảnh (Trà Lục Bảo → Ngủ ngon), không còn dòng nhãn nhu cầu dưới giá', /Ngủ ngon/.test(await t.locator('#catGrid .prod-card').first().locator('.prod-img .hl-nhan-anh').textContent()) && (await t.locator('#catGrid .prod-body .prod-tags .pill').count()) === 0);
    await anh(t, 'hl_390_mo');
    await t.locator('#catGrid .prod-card .hl-cong').first().click();
    k('B3b chạm + → Trang món của món đó', await doi(t, async () => /^\/mon\//.test(url(t))), url(t));
    await t.goBack(); await t.locator('#catalog .hl-chon').waitFor();
    await t.locator('#catalog .hl-chon').click();
    await t.locator('.hl-tam').waitFor();
    const nhom = await t.locator('.hl-tam .hl-o').allTextContents();
    k('B4 tấm chọn: Bán chạy, Nhiều ưu đãi nhất trước nhóm POS; Thẻ / Nạp / Tất cả cuối; nhóm đang xem sáng', nhom[0] === 'Bán chạy' && nhom[1] === 'Nhiều ưu đãi nhất' && nhom[nhom.length - 1] === 'Tất cả' && (await t.locator('.hl-tam .hl-o.on').textContent()) === 'Bán chạy', J(nhom));
    k('B4 lưới nhóm 3 cột; có phần "Theo nhu cầu" (phương án C, cùng tấm)', await t.evaluate(() => getComputedStyle(document.querySelector('.hl-luoi')).gridTemplateColumns.split(' ').length === 3) && (await t.locator('.hl-tam .hl-nhu button').count()) >= 1 && /Theo nhu cầu/i.test(await t.locator('.hl-tam').textContent()));
    await anh(t, 'hl_390_tam');
    await t.locator('.hl-tam .hl-o', { hasText: 'Tất cả' }).click();
    k('B5 chọn Tất cả → /menu/tat-ca, tấm đóng, đủ món', await doi(t, async () => url(t) === '/menu/tat-ca' && (await t.locator('.hl-tam').count()) === 0 && (await t.locator('#catGrid .prod-card').count()) >= 6), url(t));
    await t.locator('#catalog .hl-chon').click(); await t.locator('.hl-tam').waitFor();
    await t.locator('.hl-tam .hl-nhu button', { hasText: 'Ngủ ngon' }).click();
    k('B6 chạm nhu cầu → lọc trên Tất cả, thanh "Đang lọc" hiện', await doi(t, async () => url(t) === '/menu/tat-ca' && (await t.locator('#catalog .active-filter-bar.show').count()) === 1));
    await t.locator('#catalog .active-filter-bar .x').click();
    // nhu cầu chạm từ Trang chủ (App gọi vaoTab menu + đặt nhu cầu, /menu trống) → lọc trên Tất cả như kiểu cũ (soát độc lập 10.12)
    await t.goto(URL0 + '/trangchu'); await t.locator('.need-grid .need', { hasText: 'Ấm bụng' }).click();
    k('B6b nhu cầu từ Trang chủ (kiểu Highlands) → nút ghi Tất cả, đủ món Ấm bụng (Trà Phổ Nhĩ + Tàu hũ Gừng)', await doi(t, async () => (await t.locator('#catalog .hl-chon-ten').textContent()) === 'Tất cả' && (await t.locator('#catGrid .prod-name').allTextContents()).length === 2), J(await t.locator('#catGrid .prod-name').allTextContents()));
    await t.goto(URL0 + '/menu'); await t.locator('#catalog .hl-chon').waitFor();
    await t.locator('#catalog .hl-tim-nut').click();
    k('B7 🔍 → thanh tìm (ô tự focus) + gợi ý nhanh; nút chọn nhóm ẩn', await doi(t, async () => (await t.locator('.hl-tim input').evaluate((e) => e === document.activeElement)) && (await t.locator('.hl-goiy button').count()) === 4 && (await t.locator('#catalog .hl-chon').count()) === 0));
    await t.locator('.hl-goiy button', { hasText: 'phổ nhĩ' }).click();
    k('B7 chạm gợi ý "phổ nhĩ" → điền ô tìm, ra Trà Phổ Nhĩ (không dấu vẫn khớp)', await doi(t, async () => (await t.locator('.hl-tim input').inputValue()) === 'phổ nhĩ' && (await t.locator('#catGrid .prod-name').allTextContents()).includes('Trà Phổ Nhĩ Táo Đỏ')));
    await anh(t, 'hl_390_tim');
    await t.locator('.hl-huy').click();
    k('B7 Huỷ → xoá chữ tìm, nút chọn nhóm trở lại', await doi(t, async () => (await t.locator('#catalog .hl-chon').count()) === 1 && (await t.locator('.hl-tim').count()) === 0));
  });

  await may('hl-thu-tu', { nd: { 'menu.kieuHL': true, 'menu.hl.thuTu': [{ nhom: 'Cà phê' }, { nhom: '*' }] } }, async (t) => {
    await t.goto(URL0 + '/menu'); await t.locator('#catalog .hl-chon').waitFor();
    k('B8 thứ tự /admin: nhóm đầu "Cà phê" = nhóm khách thấy khi mở Menu', (await t.locator('#catalog .hl-chon-ten').textContent()) === 'Cà phê');
    await t.locator('#catalog .hl-chon').click(); await t.locator('.hl-tam').waitFor();
    const nhom = await t.locator('.hl-tam .hl-o').allTextContents();
    k('B8 bỏ dòng Bán chạy / Nhiều ưu đãi → hai nhóm đó ẩn', !nhom.includes('Bán chạy') && !nhom.includes('Nhiều ưu đãi nhất') && nhom[0] === 'Cà phê', J(nhom));
  });

  await may('hl-doi-ten', { nd: { 'menu.kieuHL': true, 'menu.hl.uuDai': 'Giảm giá sâu', 'menu.hl.thuTu': [{ nhom: 'Nhiều ưu đãi nhất' }, { nhom: '*' }] } }, async (t, pos) => {
    pos.tinh.dotCo = true; // như hl-390: nhóm ưu đãi cần món có `uu_dai`
    await t.goto(URL0 + '/menu'); await t.locator('#catalog .hl-chon').waitFor();
    k('B8b đổi tên "Nhiều ưu đãi nhất" ở /admin → nhóm vẫn đứng đúng chỗ (khớp theo mã, không theo tên)', (await t.locator('#catalog .hl-chon-ten').textContent()) === 'Giảm giá sâu');
  });

  for (const rong of [360, 430, 1440]) {
    await may(`hl-${rong}`, { rong, nd: ND_HL }, async (t) => {
      await t.goto(URL0 + '/menu'); await t.locator('#catalog .hl-chon').waitFor();
      const r = await t.evaluate(() => { const s = document.querySelector('#catalog .trong-man'), b = document.querySelector('.hl-chon'); const tr = document.documentElement.scrollWidth > innerWidth + 1; return { tran: tr, cw: s.scrollWidth <= s.clientWidth + 1, nut: b.getBoundingClientRect().width > 200, tim: getComputedStyle(document.querySelector('.hl-tim-nut')).display !== 'none' }; });
      k(`B9 [${rong}] trang không cuộn ngang; nút chọn nhóm rộng; nút 🔍 hiện (kể cả màn rộng)`, !r.tran && r.nut && r.tim, J(r));
      if (rong === 1440) await anh(t, 'hl_1440');
    });
  }

  // /admin: đổi "Kiểu Menu" như chủ quán — Chữ của màn này → Kiểu Menu → thẻ "Kiểu Highlands" → Lưu → Xem lại → Cập nhật toàn bộ → khách thấy Menu mới
  await may('admin-doi-kieu', {}, async (t, pos) => {
    await t.goto(URL0 + '/admin'); await t.locator('#qt-dang-nhap').waitFor();
    await t.fill('input[name="ten"]', 'linh'); await t.fill('input[name="mat_khau"]', 'dung'); await t.click('#qt-dang-nhap button[type="submit"]');
    await t.locator('#qt-bang').waitFor();
    await t.locator('#qt-bang button', { hasText: 'Bật Chế độ sửa' }).click();
    await t.locator('.cms-bar').waitFor();
    await t.goto(URL0 + '/menu'); await t.locator('.cms-bar').waitFor(); await t.locator('#catalog .cat-tiles').waitFor();
    k('C0 Chế độ sửa: đầu Menu có nhãn "Kiểu Menu: Menu hiện tại ✎" (khách không thấy) + bút ✎ riêng', await doi(t, async () => (await t.locator('.cms-chi').isVisible()) && /Kiểu Menu: Menu hiện tại/.test(await t.locator('.cms-chi').textContent()) && (await t.locator('.cms-lop .cms-pen[data-but="menu.kieuHL"]').count()) === 1));
    await anh(t, 'admin_menu_nhan_kieu');
    await t.locator('.cms-lop .cms-pen[data-but="menu.kieuHL"]').click();
    const bang = t.locator('[data-bang-sua="menu.kieuHL"]');
    await bang.waitFor();
    k('C1 bảng sửa "Kiểu Menu": hai thẻ Menu hiện tại / Kiểu Highlands, đang chọn Menu hiện tại', J(await bang.locator('.cs-chon button').allTextContents()) === J(['Menu hiện tại', 'Kiểu Highlands']) && (await bang.locator('.cs-chon button.on').textContent()) === 'Menu hiện tại');
    await anh(t, 'admin_kieu_menu_truoc');
    await bang.locator('.cs-chon button', { hasText: 'Kiểu Highlands' }).click();
    k('C1 chạm "Kiểu Highlands" → thẻ sáng; Menu đổi ngay trên máy đang sửa (xem trước)', await doi(t, async () => (await bang.locator('.cs-chon button.on').textContent()) === 'Kiểu Highlands' && (await t.locator('#catalog .hl-chon').count()) === 1));
    await anh(t, 'admin_kieu_menu_sau');
    await bang.locator('.cs-next').click();
    await t.waitForTimeout(300);
    await bang.locator('.cs-h button').click();
    await t.locator('.cms-bar button', { hasText: 'Xem lại' }).click();
    await t.locator('#sheetCms .cs-pub').click();
    k('C2 Cập nhật toàn bộ → thành phiên bản mới (kho có "menu.kieuHL": true)', await doi(t, async () => pos.nd.ban.length === 1 && pos.nd.ban[0].gia_tri['menu.kieuHL'] === true), J(pos.nd.ban.map((b) => b.gia_tri)));
  });
  await trinh.close();
}
