#!/usr/bin/env node
// THỬ KH-ADMIN-3c — nhấn giữ chữ / ảnh để sửa · 👁 Như khách · chỗ đang ẩn vẫn thấy (viền nâu) · nấc "Sắp ra mắt" ba ô Trang chủ · "Xong" tự lưu · Khôi phục một chạm.
// Phần 1 (luôn chạy): kho chữ + nguồn. Phần 2: App thật trong Chromium, POS + kho nội dung giả. Chạy: node cong_cu/thu_KHADMIN3C.js → "n đạt · m hỏng". LUU_ANH_DIR=<thư mục> để chụp.
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them !== '' ? '  — ' + String(them).slice(0, 400) : ''}`); } };
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href).catch((e) => ({ loiNap: String(e && e.message) }));
const J = JSON.stringify;
const BA = ['hien.home.cal', 'hien.home.quiz', 'hien.home.ref'];

(async () => {
  console.log('Phần 1 — kho chữ và nguồn');
  const N = await nap('src/noiDung/nd.js'), DM = (await nap('src/noiDung/nd/index.js')).DANH_MUC || [], KA = await nap('src/noiDung/khoiAn.js'), QT = await nap('src/noiDung/quanTri.js');
  const MN = await nap('src/noiDung/manNhom.js');
  const muc = (x) => DM.find((m) => m.khoa === x) || {};
  const cach = (c) => { if (N.datCachXem) N.datCachXem(c); };
  const AN = KA.KHOI_AN || {};
  k('A1 ba ô Trang chủ có ba nấc, mặc định vẫn Bật; danh mục sạch', BA.every((x) => muc(x).baNac === true && muc(x).macDinh === true) && J(N.kiemDanhMuc(DM)) === '[]');
  k('A2 nhãn "Sắp ra mắt" là mục sửa được, tới được ở Trang chủ › Chữ của màn này và ô Tìm', muc('home.sapRaMat').loai === 'chu' && MN.nhomCuaTrang('trangchu').includes(muc('home.sapRaMat').man) && MN.timChu(DM, 'sắp ra mắt', (m) => m.macDinh).some((m) => m.khoa === 'home.sapRaMat'));
  k('A3 mọi khối "vẫn thấy khi ẩn" là công tắc có thật, không phải kiểu hai thẻ, không thuộc áo dịp lễ', Object.keys(AN).length >= 25 && Object.keys(AN).every((x) => muc(x).loai === 'battat' && !muc(x).chon && !/dip/.test(x)), Object.keys(AN).filter((x) => muc(x).loai !== 'battat'));
  k('A4 không khai công tắc kéo theo việc khác (gọi POS, hỏi quyền, bảng bắt buộc)', ['hien.dq', 'hien.vt.pinBatBuoc', 'hien.faceid', 'hien.faceid.moi', 'hien.ip.danhGia', 'hien.vi.quaBao', 'hien.ip.ghiAm', 'hien.kh.ghiAm', 'hien.vt.nap'].every((x) => Object.keys(AN).length > 0 && !(x in AN)));
  // khách: KHÔNG BAO GIỜ thấy khối đã tắt
  N.datBanNoiDung({ so_ban: 1, gia_tri: { 'hien.home.needs': false, 'hien.dq': false, 'hien.home.quiz': 'sap', 'home.needs': 'Bản khách' } });
  k('B1 khách: khối tắt là tắt, "Sắp ra mắt" là hiện mờ', N.ndHien('hien.home.needs') === false && N.ndNac('hien.home.quiz') === 'sap' && N.ndHien('hien.home.quiz') === true);
  N.datLopNhap({ 'home.needs': 'Chữ nháp', 'hien.home.cal': false });
  k('B2 có lớp nháp nhưng chưa đặt cách xem (vd khung xem áo) → khối tắt vẫn tắt', N.ndHien('hien.home.needs') === false && N.ndHien('hien.home.cal') === false);
  cach('sua');
  k('B3 đang sửa: khối tắt vẫn vẽ ra để sửa; công tắc ngoài danh sách vẫn theo đúng giá trị', N.ndHien('hien.home.needs') === true && N.ndHien('hien.home.cal') === true && N.ndHien('hien.dq') === false && N.nd('home.needs') === 'Chữ nháp' && N.ndNac('hien.home.needs') === 'an');
  cach('khach');
  k('B4 Như khách: đúng bản đang chạy, không nháp, khối tắt biến mất', N.nd('home.needs') === 'Bản khách' && N.ndHien('hien.home.needs') === false && N.ndHien('hien.home.cal') === true && N.dangXemNhap() === false);
  cach(null); N.datLopNhap(null);
  k('B5 tắt sửa: về như khách', N.ndHien('hien.home.needs') === false && N.nd('home.needs') === 'Bản khách' && (N.dangThayCho || (() => true))() === false);
  N.datBanNoiDung(null);
  const cds = doc('src/components/CheDoSua.jsx'), sap = doc('src/components/KhoiSap.jsx');
  k('C1 tắt sửa / rời màn luôn trả cách xem về null; chỉ CheDoSua đặt cách xem', /return \(\) => \{ datCachXem\(null\);/.test(cds) && !fs.readdirSync(path.join(GOC, 'src'), { recursive: true }).some((f) => /\.jsx?$/.test(f) && !/CheDoSua\.jsx$|noiDung[\\/]nd\.js$/.test(f) && doc('src/' + f).includes('datCachXem')));
  k('C2 ô không ở nấc "Sắp ra mắt" → trả nguyên con, không thêm phần tử', /if \(ndNac\(k\) !== 'sap'\) return children;/.test(sap));
  k('C3 thanh sửa đủ bốn thứ: ☰ · câu nhắc · Như khách · Đăng; chữ ở quanTri.js', /onClick=\{moMenu\}>☰/.test(cds) && /qt\(khach \? 'khachDangThay' : 'giuDeSua'\)/.test(cds) && /aria-pressed=\{khach\}/.test(cds) && (QT.qt || String)('dangN', { so: 3 }) === 'Đăng (3)');

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null; try { pw = process.env.KHONG_TRINH_DUYET === '1' ? null : require('playwright'); } catch { /* không có */ }
  if (!pw) console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 hoặc không có Playwright — các ca trong trình duyệt không chạy ở đây');
  else await trinhDuyet(pw, { DM, AN, QT }).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw, { AN, QT }) {
  const { taoPos, ganVao, URL0 } = require('../viec/KH-THU-TONG-1/pos_gia.js');
  const { giu, diem, muc } = require('./giu_de_sua.js');
  const b = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luu = process.env.LUU_ANH_DIR; if (luu) fs.mkdirSync(luu, { recursive: true });
  const anh = async (t, ten) => { if (luu) await t.screenshot({ path: path.join(luu, `${ten}.png`) }); };
  const doi = async (t, fn, ms = 5000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn().catch(() => false)) return true; await t.waitForTimeout(40); } return false; };
  const chu = (t, s) => t.locator(s).first().textContent().catch(() => '');
  const url = (t) => new URL(t.url()).pathname;
  async function may(ten, { rong = 390, ban = null, sua = false, dn = true, cham = false } = {}, chay) {
    const pos = taoPos(); Object.assign(pos.tinh, { gv: 'CFM' });
    if (sua) pos.nd.ve.set('ve-3c', 'linh');
    if (ban) { pos.nd.ban.push({ so_ban: 1, gia_tri: ban, ghi_chu: '', nguoi: 'linh', luc: '2026-12-09T09:00:00' }); pos.nd.dangChay = 1; }
    pos.khach.get('0909123456').qua_chao_mung = null;
    const ctx = await b.newContext({ viewport: { width: rong, height: rong >= 1024 ? 900 : 844 }, timezoneId: 'Asia/Ho_Chi_Minh', hasTouch: cham, isMobile: cham });
    await ctx.addInitScript((x) => {
      localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
      if (sessionStorage.getItem('gieo')) return;
      sessionStorage.setItem('gieo', '1'); if (x.tok) localStorage.setItem('kh_token', x.tok);
      if (x.sua) { sessionStorage.setItem('nd_ve', JSON.stringify({ ve: 've-3c', het_han: '2026-12-31T23:00:00', quyen: ['nd_xem', 'nd_sua', 'nd_cap_nhat', 'nd_xuat_nhap'], nguoi: { ten_dang_nhap: 'linh', ten_hien: 'Chủ quán Linh' } })); sessionStorage.setItem('nd_sua', '1'); }
    }, { tok: dn ? pos.capToken('0909123456') : '', sua });
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(6000); const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try { await chay(t, pos); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); if (luu) await t.screenshot({ path: path.join(luu, `loi_${ten}.png`) }).catch(() => {}); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  const vao = async (t, d = '/trangchu') => { await t.goto(URL0 + d); await t.locator('.screen.active').first().waitFor(); await t.waitForTimeout(700); };
  const bangSua = (t, x) => t.locator(`[data-bang-sua="${x}"]`);
  const khung = (t) => t.evaluate(() => [...document.querySelectorAll('.cms-an')].map((e) => [e.dataset.khoiAn, e.textContent]));
  const TAT = { 'hien.home.needs': false, 'hien.home.guide': false, 'hien.home.cal': false, 'hien.home.quiz': 'sap', 'hien.home.ref': 'sap' };

  for (const rong of [360, 390, 768, 1280]) {
    await may(`sửa ${rong}`, { rong, sua: true, ban: TAT, cham: rong < 768 }, async (t, pos) => {
      await vao(t); await t.locator('.phone.cms-on').waitFor();
      // thanh
      const tb = await t.evaluate(() => { const n = document.querySelector('.cms-bar'), q = n.getBoundingClientRect(), p = document.querySelector('.phone').getBoundingClientRect(); return { nut: [...n.querySelectorAll('button')].map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), Math.round(r.top)]; }), trong: q.left >= p.left && q.right <= p.right, tran: n.scrollWidth > n.clientWidth + 1, trang: document.documentElement.scrollWidth > innerWidth + 1 }; });
      k(`D1 [${rong}] thanh sửa: ba nút cùng một hàng, cao ≥ 40, không tràn; không còn bút ✎`, tb.nut.length === 3 && tb.nut.every((x) => x[1] >= 40 && x[2] === tb.nut[0][2]) && tb.trong && !tb.tran && !tb.trang && (await t.locator('.cms-pen').count()) === 0, J(tb));
      await anh(t, `${rong}_sua_trang_chu`);
      // khung nâu
      const kh = await khung(t), ten = kh.map((x) => x[0]);
      k(`D2 [${rong}] khối đang ẩn vẫn thấy, có viền nâu + nhãn đúng nấc`, ['hien.home.guide', 'hien.home.cal', 'hien.home.quiz'].filter((x) => x !== 'hien.home.guide' || AN[x]).every((x) => x === 'hien.home.guide' || ten.includes(x)) && kh.some((x) => x[0] === 'hien.home.cal' && /không thấy/.test(x[1])) && kh.some((x) => x[0] === 'hien.home.quiz' && /Sắp ra mắt/.test(x[1])), J(kh));
      const khop = await t.evaluate(() => { const e = document.querySelector('.cms-an[data-khoi-an="hien.home.cal"]').getBoundingClientRect(), g = document.querySelector('#home .util.cal').getBoundingClientRect(); return [e.left - g.left, e.top - g.top, e.width - g.width, e.height - g.height].map(Math.round); });
      k(`D3 [${rong}] khung ôm đúng khối (lệch ≤ 2 px)`, khop.every((x) => Math.abs(x) <= 2), J(khop));
      // chạm thường = App chạy; giữ chưa đủ = không mở
      const d = await diem(t, 'home.sub');
      await t.mouse.move(d.x, d.y); await t.mouse.down(); await t.waitForTimeout(200); await t.mouse.up(); await t.waitForTimeout(500);
      k(`E1 [${rong}] giữ chưa đủ lâu → không mở bảng`, (await t.locator('#sheetCms').count()) === 0);
      await t.mouse.move(d.x, d.y); await t.mouse.down(); await t.mouse.move(d.x, d.y + 30, { steps: 3 }); await t.waitForTimeout(650); await t.mouse.up();
      k(`E2 [${rong}] đang kéo / cuộn (ngón lệch 30 px) → không mở bảng`, (await t.locator('#sheetCms').count()) === 0);
      await giu(t, 'home.sub');
      k(`E3 [${rong}] nhấn giữ chữ → mở đúng bảng sửa chỗ đó`, await doi(t, async () => (await bangSua(t, 'home.sub').count()) === 1));
      await anh(t, `${rong}_bang_sua`);
      const o = bangSua(t, 'home.sub').locator('input.cs-in'); const cu = await o.inputValue();
      await o.fill(cu + ' mới');
      k(`E4 [${rong}] gõ tới đâu màn đổi tới đó; bảng ghi chữ khách đang thấy`, await doi(t, async () => / mới$/.test(await chu(t, '#home [data-nd="home.sub"]'))) && /Khách đang thấy/.test(await chu(t, '[data-bang-sua="home.sub"]')));
      await bangSua(t, 'home.sub').locator('.cs-h button').click();
      k(`E5 [${rong}] "Xong" tự lưu nháp rồi đóng; thanh "Đăng (1)"; dải báo bản nháp`, await doi(t, async () => pos.nd.nhap.has('home.sub') && (await t.locator('#sheetCms').count()) === 0 && (await chu(t, '.cms-bar .pri')) === 'Đăng (1)' && /chỉ máy quản trị thấy/.test(await chu(t, '.cms-dai'))), J([...pos.nd.nhap.keys()]));
      const vien = await t.evaluate(() => getComputedStyle(document.querySelector('#home [data-nd="home.sub"]')).outlineColor);
      k(`E6 [${rong}] chữ đang có nháp viền đậm khác chữ thường`, vien === 'rgb(180, 42, 96)', vien);
      // Như khách
      await t.locator('.cms-bar .kh').click();
      k(`F1 [${rong}] Như khách: không viền, không khung, khối ẩn biến mất, chữ về bản khách thấy`, await doi(t, async () => (await t.locator('.phone.cms-on, .cms-an, .cms-dai').count()) === 0 && (await t.locator('#home .util.cal').count()) === 0 && (await chu(t, '#home [data-nd="home.sub"]')) === cu.replace('{khauHieu}', 'Đông Y Dưỡng Thể')), await chu(t, '#home [data-nd="home.sub"]'));
      k(`F2 [${rong}] Như khách: ô "Sắp ra mắt" mờ, có nhãn, không bấm được`, await t.evaluate(() => { const e = document.querySelector('.khoi-sap[data-sap="hien.home.quiz"]'); return !!e && e.inert === true && /Sắp ra mắt/.test(getComputedStyle(e.firstElementChild, '::before').content); }));
      await giu(t, 'home.sub'); await t.waitForTimeout(150);
      k(`F3 [${rong}] Như khách: nhấn giữ không mở gì`, (await t.locator('#sheetCms').count()) === 0);
      await anh(t, `${rong}_nhu_khach`);
      await t.locator('.cms-bar .kh').click();
      k(`F4 [${rong}] bấm lại → nháp và khối ẩn hiện lại`, await doi(t, async () => (await t.locator('#home .util.cal').count()) === 1 && / mới$/.test(await chu(t, '#home [data-nd="home.sub"]'))));
      // nhãn khung → công tắc ba nấc → đổi → khung đổi
      await t.locator('.cms-an[data-khoi-an="hien.home.cal"] button').click(); await bangSua(t, 'hien.home.cal').waitFor();
      k(`G1 [${rong}] chạm nhãn khung nâu → công tắc của khối, ba nấc Bật · Sắp ra mắt · Ẩn`, J(await bangSua(t, 'hien.home.cal').locator('.cs-chon.ba button').allTextContents()) === J(['Bật', 'Sắp ra mắt', 'Ẩn']));
      await bangSua(t, 'hien.home.cal').locator('.cs-chon.ba button').first().click(); await bangSua(t, 'hien.home.cal').locator('.cs-h button').click();
      k(`G2 [${rong}] bật lại rồi "Xong" → hết khung nâu của khối đó, nháp đã lưu`, await doi(t, async () => pos.nd.nhap.has('hien.home.cal') && !(await khung(t)).some((x) => x[0] === 'hien.home.cal')));
      // ☰
      await t.locator('.cms-bar .mn').click();
      k(`H1 [${rong}] ☰ có Về trang quản trị · Chữ của màn này · Đi tới màn · Thoát quản trị`, J(await t.locator('#sheetCms [data-menu]').evaluateAll((ds) => ds.map((e) => e.dataset.menu))) === J(['veTrangQT', 'chuMan', 'diToi', 'thoatSua']));
      await anh(t, `${rong}_menu`);
      await t.locator('#sheetCms .cs-h button').click();
      // đăng
      await t.locator('.cms-bar .pri').click(); await t.locator('#sheetCms .cs-pub').click();
      k(`H2 [${rong}] Đăng → thành bản mới, hết nháp`, await doi(t, async () => pos.nd.dangChay === 2 && (await chu(t, '.cms-bar .pri')) === 'Đăng (0)'));
    });
  }

  await may('chạm thật', { sua: true, cham: true }, async (t) => {
    await vao(t); await t.locator('.phone.cms-on').waitFor();
    const cdp = await t.context().newCDPSession(t);
    const cham = async (x, y, ms) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await t.waitForTimeout(ms); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
    const d = await diem(t, 'home.cala'); await cham(d.x, d.y, 650);
    k('I1 ngón tay thật: nhấn giữ chữ trên ô Kế hoạch → mở bảng sửa, KHÔNG nhảy sang Kế hoạch', await doi(t, async () => (await bangSua(t, 'home.cala').count()) === 1) && url(t) === '/trangchu', url(t));
    await t.waitForTimeout(500);
    k('I2 thả tay xong bảng vẫn mở (không bị cú chạm của chính lần giữ đó đóng mất)', (await bangSua(t, 'home.cala').count()) === 1);
    await bangSua(t, 'home.cala').locator('.cs-h button').click(); await doi(t, async () => (await t.locator('#sheetCms').count()) === 0);
    await cham(d.x, d.y, 60);
    k('I3 chạm thường ngay sau đó → App đi màn như khách', await doi(t, async () => url(t) === '/kehoach'), url(t));
  });

  await may('chuột', { sua: true }, async (t, pos) => {
    await vao(t); await t.locator('.phone.cms-on').waitFor();
    await giu(t, 'home.cala'); await bangSua(t, 'home.cala').waitFor(); await t.waitForTimeout(500);
    k('I4 chuột: nhấn giữ trên ô bấm được → không nhảy màn, bảng còn mở', url(t) === '/trangchu' && (await bangSua(t, 'home.cala').count()) === 1);
    const khac = await bangSua(t, 'home.cala').locator('[data-cho-khac] button').count();
    await bangSua(t, 'home.cala').locator('.cs-h button').click();
    // ảnh
    await vao(t, '/uudai'); await t.locator('.rw-ban .gv-anh').waitFor().catch(() => {});
    await giu(t, 'ud.gv.anh'); const coAnh = await doi(t, async () => (await bangSua(t, 'ud.gv.anh').count()) === 1);
    k('I5 ảnh nền không nhận chạm (khối Giờ vàng) vẫn nhấn giữ sửa được', coAnh, khac);
    await t.locator('#sheetCms').click({ position: { x: 8, y: 8 } });
    // nút đang mờ
    await vao(t, '/taikhoan/matkhau'); const dm = await diem(t, 'mk.dat') || await diem(t, 'mk.doi');
    k('I6 chữ trên nút đang mờ (disabled) vẫn có chỗ nhấn giữ', !!dm);
    if (dm) { await t.mouse.move(dm.x, dm.y); await t.mouse.down(); await t.waitForTimeout(620); await t.mouse.up(); k('I7 giữ nút mờ → mở bảng chữ của nút', await doi(t, async () => /^mk\.(dat|doi)$/.test(await t.locator('[data-bang-sua]').getAttribute('data-bang-sua')))); }
    // khoá
    await vao(t, '/menu'); await t.locator('.prod-card').first().waitFor(); await giu(t, 'menu.mon');
    k('I8 giữ tên / giá món → báo sửa ở POS, không mở bảng', await doi(t, async () => /🔒 Lấy từ POS/.test(await chu(t, '.toast.show'))) && (await t.locator('#sheetCms').count()) === 0);
    // thoát
    await vao(t); await muc(t, 'thoatSua');
    k('J1 Thoát quản trị → hết vé, hết lớp, màn như khách', await doi(t, async () => (await t.locator('.cms-bar, .cms-lop, .cms-on, .cms-khach').count()) === 0 && !(await t.evaluate(() => sessionStorage.getItem('nd_ve')))));
    void pos;
  });

  // từng khối khai trong khoiAn.js mà màn mẫu có dữ liệu: ẩn đi → máy quản trị thấy khung; khách không có phần tử
  const MAN = { '/trangchu': ['hien.home.member', 'hien.home.cal', 'hien.home.hb', 'hien.home.quiz', 'hien.home.needs', 'hien.home.feat', 'hien.home.nhapMa', 'hien.home.ref', 'hien.ct'], '/uudai': ['hien.ud.dai', 'hien.ud.moi', 'hien.ud.nhapMa'], '/taikhoan': ['hien.tk.nhapMa', 'hien.tk.quaDaDoi', 'hien.tk.moi', 'hien.tk.mk', 'hien.xoaTK'], '/uudai/hang': ['hien.tier.cmp', 'hien.tier.ben', 'hien.tier.note'], '/uudai/vi': ['hien.vt.nhapMa', 'hien.vt.luat'] };
  const tatHet = Object.fromEntries(Object.values(MAN).flat().map((x) => [x, false]));
  const ra = {};
  for (const sua of [true, false]) await may(sua ? 'mọi khối tắt — máy quản trị' : 'mọi khối tắt — khách', { sua, ban: tatHet }, async (t) => {
    for (const d of Object.keys(MAN)) {
      await vao(t, d);
      ra[`${sua}${d}`] = await t.evaluate((ds) => ds.map(([khoa, [cho, bao]]) => { const e = document.querySelector(cho); return [khoa, !!(e && (bao ? e.closest(bao) : e)), !!document.querySelector(`.cms-an[data-khoi-an="${khoa}"]`)]; }), MAN[d].map((x) => [x, AN[x]]));
      if (sua) { await t.evaluate(() => { const s = document.querySelector('.screens'); s.scrollTop = s.scrollHeight; }); await t.waitForTimeout(250); const them = await khung(t); ra[`${sua}${d}`].forEach((x) => { if (them.some((y) => y[0] === x[0])) x[2] = true; }); }
    }
  });
  for (const d of Object.keys(MAN)) {
    // khối con nằm trong khối cha đang tắt (banner chứa ô Trắc nghiệm) với khách cũng không có
    k(`K1 ${d}: khối tắt vẫn thấy ở máy quản trị`, ra[`true${d}`].every((x) => x[1]), J(ra[`true${d}`].filter((x) => !x[1]).map((x) => x[0])));
    k(`K2 ${d}: khách không có phần tử nào của khối tắt`, ra[`false${d}`].every((x) => !x[1] && !x[2]), J(ra[`false${d}`].filter((x) => x[1] || x[2])));
  }

  // khách, mọi thứ mặc định: không dấu vết của quản trị, ba ô như cũ
  await may('khách thường', { sua: false }, async (t) => {
    await vao(t);
    k('L1 khách: không thanh, không lớp phủ, không lớp bọc "Sắp ra mắt"', (await t.locator('.cms-bar, .cms-lop, .cms-an, .cms-on, .cms-khach, .khoi-sap').count()) === 0);
    await giu(t, 'home.sub'); k('L2 khách nhấn giữ → không có gì mở', (await t.locator('#sheetCms').count()) === 0);
    await t.locator('#home .util.cal').click(); k('L3 khách chạm ô Kế hoạch → vào Kế hoạch', await doi(t, async () => url(t) === '/kehoach'));
  });
  for (const [ten, dn] of [['đã đăng nhập', true], ['chưa đăng nhập', false]]) await may(`khách "Sắp ra mắt" ${ten}`, { dn, ban: { 'hien.home.cal': 'sap', 'hien.home.quiz': 'sap', 'hien.home.ref': 'sap', 'home.sapRaMat': 'Đang chuẩn bị' } }, async (t) => {
    await vao(t);
    const r = await t.evaluate(() => [...document.querySelectorAll('.khoi-sap')].map((e) => { const c = e.firstElementChild, q = c.getBoundingClientRect(), s = getComputedStyle(c, '::before'); return { k: e.dataset.sap, nhan: s.content, mo: getComputedStyle(c.firstElementChild).opacity, inert: e.inert, cao: Math.round(q.height), rong: Math.round(q.width) }; }));
    k(`M1 ${ten}: các ô mờ, nhãn theo chữ sửa ở /admin, không bấm được`, r.length === (dn ? 3 : 2) && r.every((x) => /Đang chuẩn bị/.test(x.nhan) && Number(x.mo) < 0.6 && x.inert && x.cao > 30), J(r));
    const che = await t.evaluate(() => { const g = (e) => { const x = document.createRange(); x.selectNodeContents(e); return x.getBoundingClientRect(); }; // nhãn không đè tên ô
      return [...document.querySelectorAll('.khoi-sap')].map((e) => { const c = e.firstElementChild, q = c.getBoundingClientRect(), s = getComputedStyle(c, '::before'), ten = c.querySelector('.u-tag, .hb-k, b'); const w = parseFloat(s.width) + 16, h = parseFloat(s.height), n = { l: q.right - parseFloat(s.right) - w, t: q.bottom - parseFloat(s.bottom) - h }; const a = g(ten); return a.right > n.l && a.bottom > n.t && a.top < n.t + h; }); });
    k(`M3 ${ten}: nhãn không đè tên ô; không còn lời "Đăng nhập để mở khoá"`, che.every((x) => !x) && (await t.locator('.khoi-sap .khoa-nhan:visible, .khoi-sap .hb-khoa:visible').count()) === 0, J(che));
    await anh(t, `390_sap_ra_mat_${dn ? 'dn' : 'vl'}`);
    if (dn) { await t.locator('#home .ref-mini').scrollIntoViewIfNeeded(); await anh(t, '390_sap_moi_ban'); await t.evaluate(() => { document.querySelector('.screens').scrollTop = 0; }); }
    const o = await t.locator('#home .util.cal').first().boundingBox(); await t.mouse.click(o.x + o.width / 2, o.y + o.height / 2); await t.waitForTimeout(400);
    k(`M2 ${ten}: chạm vào ô → không đi đâu`, url(t) === '/trangchu', url(t));
  });

  // lịch sử: khôi phục một chạm
  await may('lịch sử', { sua: true, ban: { 'home.sub': 'Bản một — {khauHieu}' } }, async (t, pos) => {
    pos.nd.ban.push({ so_ban: 2, gia_tri: {}, ghi_chu: '', nguoi: 'linh', luc: '2026-12-09T10:00:00' }); pos.nd.dangChay = 2;
    await t.goto(URL0 + '/admin/lichsu'); await t.locator('[data-khoi-phuc="1"]').waitFor();
    k('N1 bản đang chạy không có nút Khôi phục; bản cũ có ngay ở dòng', (await t.locator('[data-khoi-phuc]').count()) === 1);
    await anh(t, '390_lich_su');
    await t.locator('[data-khoi-phuc="1"]').click();
    k('N2 chạm Khôi phục → cho xem chỗ khác nhau và hỏi lại, chưa gửi gì', await doi(t, async () => /Khôi phục nội dung bản 1\?/.test(await chu(t, '#qt-mot-ban')) && (await t.locator('#qt-mot-ban [data-khac="home.sub"]').count()) === 1) && pos.nd.ban.length === 2);
    await t.locator('#qt-mot-ban .cs-next').click();
    k('N3 đồng ý → thành bản mới mang nội dung bản 1, không xoá bản nào', await doi(t, async () => pos.nd.ban.length === 3 && pos.nd.dangChay === 3 && /Bản một/.test(pos.nd.ban[2].gia_tri['home.sub'])));
  });
  void QT;
  await b.close();
}
