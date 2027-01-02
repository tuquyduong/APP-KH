#!/usr/bin/env node
// THỬ KH-AND-6 (thư Android 02.01.2027): ẩn phần thể trạng (trắc nghiệm) CHỈ trong App Android; một chỗ bật lại; web, Chrome Android, iPhone giữ nguyên.
// Phần 1 thuần; phần 2 Chromium + POS giả (KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA). Chạy: node cong_cu/thu_KHAND6.js → "n đạt · m hỏng".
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

const SDT = '0909123456'; // khách mẫu của POS giả
const APP = 'android-app://com.tuquyduong.app/';
const UA_AND = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const UA_IP = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const UA_PC = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const HOM = '2026-12-09'; // POS giả: 09.12.2026
const CAM = /trắc nghiệm|thể trạng|thể chất|khảo sát|hợp với thể|Hợp: /i;
const soi = (chu) => (/.{0,30}(trắc nghiệm|thể trạng|thể chất|khảo sát|hợp với thể|Hợp: ).{0,30}/i.exec(chu) || [])[0];
// Khách nữ, thể chính Khí hư, đã trả lời "Trên 80%" → bản web có "Gợi ý theo thể" ở Trang chủ.
const KQ = J({ gioiTinh: 'nu', ngay: '2026-12-01 10:00:00', diem: { bh: 30, kh: 72, dh: 20, ah: 15, dt: 18, tn: 10, hu: 12, ku: 16, db: 8 }, khiHau: 'deu', chinh: 'kh', phu: null, phuHop: 'tren80' });
const NUT_TN = { 'home.fmore': { chu: 'Khảo sát thể chất ›', dich: 'tracnghiem' }, 'today.cta': { chu: 'Làm trắc nghiệm ›', dich: 'tracnghiem' } };
const QC_TN = { id: 9, chu_dai: '🌿 Làm trắc nghiệm thể trạng nhận quà', tieu_de: 'Bạn thuộc thể chất nào?', phu: 'Trắc nghiệm 7 phút', chu_nut: 'Làm ngay', dich: 'tracnghiem', ma_mon: null, tu_gio: null, den_gio: null, uu_tien: 0 };
const QC_MENU = { id: 1, chu_dai: '🎉 Khai trương giảm 20%', tieu_de: 'Mừng khai trương', phu: '', chu_nut: 'Xem menu', dich: 'menu', ma_mon: null, tu_gio: null, den_gio: null, uu_tien: 1 };

(async () => {
  console.log('Phần 1 — hàm thuần + nguồn');
  const A = await nap('src/appAndroid.js');
  const an = A.anTheTrang || (() => 'thiếu');
  k('A1 trong App Android: ẩn; ngoài App: không ẩn', an(true) === true && an(false) === false && an() === false);
  k('A2 một chỗ bật lại: bỏ chữ "thetrang" khỏi danh sách là hết ẩn, hai tiện ích kia vẫn ẩn', an(true, ['uongthuoc', 'chuky']) === false && an(true, ['thetrang']) === true && J(A.AN_TRONG_APP_ANDROID) === J(['uongthuoc', 'chuky', 'thetrang']), J(A.AN_TRONG_APP_ANDROID));
  const Q = await nap('src/quangCao.js');
  const chon = (quangCao, anTn) => (Q.chonQuangCao ? Q.chonQuangCao({ gioVang: null, chuongTrinh: null, bayGio: `${HOM} 10:30:00`, quangCao, anTn }) : {});
  const c = chon([QC_TN, QC_MENU], true);
  k('A3 đang ẩn: dòng quảng cáo dẫn tới trắc nghiệm bị bỏ, dòng kế tiếp của quán lên thay ở cả dải lẫn banner', c.chu === QC_MENU.chu_dai && c.tieuDe === QC_MENU.tieu_de && c.dich === 'menu', J(c));
  const c2 = chon([QC_TN], true), c3 = chon([QC_TN, QC_MENU], false), c4 = chon([QC_TN, QC_MENU]);
  k('A3 đang ẩn mà chỉ có dòng đó: về chữ mặc định, không dải; không ẩn thì như cũ', c2.macDinh === true && c2.chu === '' && !!c3.chu && c3.chu === QC_TN.chu_dai && c3.dich === 'tracnghiem' && J(c3) === J(c4), J([c2, c3]));
  const ND = await nap('src/noiDung/nd.js');
  ND.datBanNoiDung({ so_ban: 3, gia_tri: NUT_TN });
  const nut = (kh, bo) => ND.ndNut(kh, bo);
  k('A1 quán đặt nút dẫn tới trắc nghiệm: đang ẩn thì về cả chữ lẫn đích mặc định; không ẩn thì giữ đúng chữ quán', ['home.fmore', 'today.cta'].every((kh) => nut(kh, 'tracnghiem').dich === 'menu' && !CAM.test(nut(kh, 'tracnghiem').chu) && J(nut(kh)) === J(NUT_TN[kh]) && J(nut(kh, 'uudai')) === J(NUT_TN[kh])));
  const b1 = chon([], true), b2 = chon([], false);
  k('A1 banner mặc định cũng vậy: đang ẩn không hiện chữ quán đặt, không ẩn thì giữ', b1.dich === 'menu' && !!b1.nut && !CAM.test(b1.nut) && b2.dich === 'tracnghiem' && b2.nut === NUT_TN['today.cta'].chu, J([b1, b2]));
  ND.datBanNoiDung(null);
  const IDX = await nap('src/noiDung/nd/index.js');
  const m = (IDX.DANH_MUC || []).find((x) => x.khoa === 'dl.luu.canhBaoKhongTn');
  k('A4 câu cảnh báo tệp lưu: không nhắc trắc nghiệm, vẫn nói có dữ liệu sức khoẻ và dặn đừng gửi; sửa được ở /admin', !!m && !CAM.test(m.macDinh) && /sức khoẻ/.test(m.macDinh) && /đừng gửi/.test(m.macDinh) && m.man === 'Tài khoản');
  const noi = ['src/App.jsx', 'src/pages/TrangMon.jsx', 'src/components/DuLieuMay.jsx'];
  k('A5 mọi chỗ ẩn đều hỏi anTheTrang(), không tự hỏi lấy; không đụng công tắc chung hien.home.quiz', noi.every((f) => /anTheTrang\(\)/.test(docTho(f))) && !/trongAppAndroid/.test(docTho('src/pages/TrangChu.jsx') + docTho('src/pages/TaiKhoan.jsx') + docTho('src/pages/KeHoach.jsx') + docTho('src/pages/TrangMon.jsx')));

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
  const { js } = await PG.dungApp();
  const LM = await nap('src/luuMay.js');
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luu = process.env.LUU_ANH_DIR;
  const chup = async (t, ten, full = false) => { if (luu) { await dongQua(t); fs.mkdirSync(luu, { recursive: true }); await t.waitForTimeout(400); await t.screenshot({ path: path.join(luu, `${ten}.png`), fullPage: full }); } };
  async function may(ten, { rong = 390, ua = UA_AND, ref = '', dauMay = false, dn = true, kq = true, gv = false, qc = null, batLai = false, nd = null } = {}, chay) {
    const pos = taoPos();
    if (gv) pos.tinh.gvSap = { mon: { TLB: { pt: 50, gia: 17500 } }, bat_dau: '10:00', ket_thuc: '12:00', dang: true };
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, userAgent: ua, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.clock.install({ time: new Date(`${HOM}T10:30:00+07:00`) }); await ctx.clock.resume();
    await ctx.addInitScript(({ tk, ref, dauMay, kq, hom, chuDt, nd }) => {
      const dau = !sessionStorage.getItem('da_gieo');
      Object.defineProperty(document, 'referrer', { get: () => (dau ? ref : ''), configurable: true });
      if (ref) { const mm = window.matchMedia.bind(window); window.matchMedia = (q) => (/display-mode:\s*standalone/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } : mm(q)); } // trong App: cửa sổ riêng
      if (!dau) return;
      sessionStorage.setItem('da_gieo', '1');
      localStorage.setItem('kh_ngay_man_dau', hom);
      if (nd) localStorage.setItem('kh_nd_ban', nd); // bản nội dung quán đã Cập nhật, máy giữ sẵn
      if (dauMay) localStorage.setItem('kh_may_app_android', '1');
      if (tk) { localStorage.setItem('kh_token', tk); localStorage.setItem('kh_chu', chuDt); if (kq) localStorage.setItem('kh_tracnghiem', kq); }
    }, { tk: dn ? pos.capToken(SDT) : '', ref, dauMay, kq: kq ? KQ : '', hom: HOM, chuDt: LM.dauVet(SDT), nd: nd ? J({ so_ban: 3, gia_tri: nd }) : '' });
    await ganVao(ctx, pos);
    if (qc) await ctx.route(/\/api\/kh\/quang-cao/, (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: J({ bay_gio: `${HOM}T10:30:00`, data: qc }) }));
    if (nd) await ctx.route(/\/api\/nd\/ban-dang-chay/, (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: J({ success: true, khong_doi: true, so_ban: 3 }) }));
    if (batLai) { // đúng việc "đổi một chữ ở appAndroid.js": bỏ 'thetrang' khỏi danh sách trong bản đã dựng
      const moi = js.replace(/(\["uongthuoc",\s*"chuky"),\s*"thetrang"\]/, '$1]');
      k('[bật lại] thay được đúng một chỗ trong bản dựng', moi !== js);
      await ctx.route(/\.js(\?|$)/, async (r) => { const x = await layJs(r, js); return x ? r.fulfill({ contentType: 'text/javascript', body: moi }) : r.fallback(); });
    }
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (x) => loi.push(x.message));
    try { await chay(t); } catch (x) { k(`[${ten}] chạy hết luồng`, false, String(x && x.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  const layJs = async (r, goc) => r.request().resourceType() === 'script' && new URL(r.request().url()).origin === URL0 && !!goc;
  const dongQua = (t) => t.getByRole('button', { name: 'Để sau' }).click({ timeout: 5000 }).catch(() => {});
  const mo = async (t, duong, cho) => { await t.goto(URL0 + duong); await t.locator(cho).first().waitFor(); await t.waitForTimeout(500); };
  const chuTrang = async (t) => `${await t.title()}\n${await t.locator('body').innerText()}`;
  const sach = async (t, ten) => { const c = await chuTrang(t); k(ten, !CAM.test(c), soi(c)); };
  const moTep = async (t) => { await t.getByText('Lưu dữ liệu ra tệp').first().click(); await t.getByRole('button', { name: 'Lưu tệp' }).waitFor(); };
  // Mọi màn không cần mã trong đường dẫn + tiện ích; trừ hai văn bản pháp lý (Chính sách, Điều kiện giao dịch: chữ đã ban hành, dùng chung mọi nơi).
  const DP = await nap('src/duongDan.js');
  const MAN = [...(DP.DS_MAN || []).map((x) => x.mau).filter((x) => !/:|^\/tracnghiem|^\/chinh-sach|^\/dieu-kien|^\/trangchu$/.test(x)), ...['theomua', 'ngayle', 'saptoi', 'ngaycannho', 'vankhan', 'xeco'].map((x) => `/kehoach/${x}`)];
  const MON = '/mon/tra-luc-bao'; // POS giả: the_chat Khí hư, Bình hoà

  // ── Trong App Android ──
  for (const [ten, o] of [['app, đã có kết quả', {}], ['app, chưa làm bài', { kq: false }]]) await may(ten, { ref: APP, ...o }, async (t) => {
    await mo(t, '/trangchu', '#home'); await dongQua(t); await t.locator('#home .grid2').first().waitFor();
    await sach(t, `[${ten}] Trang chủ không còn chữ nào về thể trạng`);
    k(`[${ten}] không Giờ vàng, không ô trắc nghiệm → không còn khung trống`, (await t.locator('.hb-tiles').count()) === 0);
    await chup(t, `app_trangchu_${o.kq === false ? 'chua' : 'co'}`);
    await mo(t, '/taikhoan', '#account .acc-it'); await sach(t, `[${ten}] Tài khoản: không nhóm Sức khoẻ, không dòng Thể trạng`);
    k(`[${ten}] Tài khoản: nhóm Sức khoẻ mất, các nhóm khác còn`, !/Sức khỏe/i.test(await t.locator('#account').innerText()) && /Lịch sử đơn|Đơn hàng/i.test(await t.locator('#account').innerText()) && /Dữ liệu ra tệp|Lưu dữ liệu ra tệp/i.test(await t.locator('#account').innerText()));
    await chup(t, `app_taikhoan_${o.kq === false ? 'chua' : 'co'}`, true);
    if (o.kq !== false) { await moTep(t); await sach(t, `[${ten}] bảng lưu tệp không nhắc trắc nghiệm`); k(`[${ten}] bảng lưu tệp vẫn dặn có dữ liệu sức khoẻ`, /sức khoẻ của bạn/.test(await chuTrang(t))); if (luu) await t.screenshot({ path: path.join(luu, 'app_luu_tep.png') }); await t.getByRole('button', { name: 'Để sau' }).click(); }
    await mo(t, '/kehoach', '#calTip'); await sach(t, `[${ten}] Kế hoạch không còn lời mời khảo sát`);
    await chup(t, `app_kehoach_${o.kq === false ? 'chua' : 'co'}`);
    await mo(t, MON, '#detail .detail-name'); await sach(t, `[${ten}] Trang món không còn nhãn "Hợp: …"`);
    k(`[${ten}] Trang món còn nhãn nhu cầu và câu "không phải thuốc"`, (await t.locator('#detail .benefit-chip').count()) === 2 && (await t.locator('#detail .o-luu-y').count()) === 1, await t.locator('#detail .benefit-chip').count());
    await chup(t, `app_mon_${o.kq === false ? 'chua' : 'co'}`);
    for (const d of MAN) { await t.goto(URL0 + d); await t.waitForTimeout(700); const c = await chuTrang(t); if (CAM.test(c)) k(`[${ten}] ${d} sạch`, false, soi(c)); }
    k(`[${ten}] đã rà hết ${MAN.length} màn còn lại của App`, MAN.length >= 30, MAN.length);
    for (const d of ['/tracnghiem', '/tracnghiem/lam', '/tracnghiem/ketqua']) {
      await t.goto(URL0 + d); await t.locator('#home').waitFor(); await t.waitForTimeout(300);
      k(`[${ten}] mở thẳng ${d} → Trang chủ`, new URL(t.url()).pathname === '/trangchu' && !CAM.test(await t.title()), t.url());
    }
    k(`[${ten}] kết quả khách đã lưu còn nguyên từng byte`, (await t.evaluate(() => localStorage.getItem('kh_tracnghiem'))) === (o.kq === false ? null : KQ));
  });
  await may('app, khách vãng lai', { ref: APP, dn: false }, async (t) => {
    await mo(t, '/trangchu', '#home'); await sach(t, '[app, vãng lai] Trang chủ sạch');
    await chup(t, 'app_trangchu_vanglai');
    await mo(t, '/tracnghiem', '#home'); k('[app, vãng lai] /tracnghiem → Trang chủ, không bắt đăng nhập', new URL(t.url()).pathname === '/trangchu', t.url());
    await mo(t, '/taikhoan', '.phone'); await sach(t, '[app, vãng lai] Tài khoản sạch');
    await t.goto(`${URL0}/dangnhap?tiep=%2Ftracnghiem`); await t.waitForTimeout(600); await sach(t, '[app, vãng lai] màn Đăng nhập mang đích cũ cũng không có chữ');
  });
  await may('app, đang Giờ vàng', { ref: APP, gv: true }, async (t) => {
    await mo(t, '/trangchu', '#home .hb-t-flash'); await sach(t, '[app, Giờ vàng] Trang chủ sạch');
    k('[app, Giờ vàng] chỉ ô Giờ vàng, chiếm cả hàng', (await t.locator('.hb-tiles.mot > *').count()) === 1 && (await t.locator('.hb-t-quiz').count()) === 0);
    await dongQua(t); await chup(t, 'app_trangchu_giovang');
  });
  await may('app, quảng cáo trắc nghiệm', { ref: APP, qc: [QC_TN, QC_MENU] }, async (t) => {
    await mo(t, '/trangchu', '#home'); await t.getByText('Mừng khai trương').first().waitFor(); await sach(t, '[app, quảng cáo] banner: dòng dẫn tới trắc nghiệm không hiện, dòng sau lên thay');
    await mo(t, '/menu', '#catalog'); await t.getByText('Khai trương giảm 20%').first().waitFor(); await sach(t, '[app, quảng cáo] dải đầu trang cũng vậy');
  });
  await may('app, quán đặt nút', { ref: APP, nd: NUT_TN }, async (t) => {
    await mo(t, '/trangchu', '#home'); await sach(t, '[app, quán đặt nút dẫn tới trắc nghiệm] Trang chủ không hiện chữ đó');
    await t.locator('.more-l span[data-nd="home.fmore"]').evaluate((e) => e.click()); await t.waitForURL(/\/menu/); k('[app, quán đặt nút] chạm "Xem tất cả" vào Menu', true);
  });
  await may('web, quán đặt nút', { nd: NUT_TN }, async (t) => {
    await mo(t, '/trangchu', '#home'); const c = await chuTrang(t);
    k('[web, quán đặt nút] vẫn đúng chữ quán đặt, chạm vào trắc nghiệm', c.includes(NUT_TN['home.fmore'].chu));
    await t.locator('.more-l span[data-nd="home.fmore"]').evaluate((e) => e.click()); await t.waitForURL(/\/tracnghiem/);
  });
  await may('bật lại', { ref: APP, batLai: true }, async (t) => dayDu(t, 'App Android sau khi bỏ chữ thetrang'));

  // ── Phải KHÔNG đổi ──
  async function dayDu(t, ten) {
    await mo(t, '/trangchu', '.hb-t-quiz'); await dongQua(t);
    const c = await t.locator('#home').innerText();
    k(`[${ten}] Trang chủ: ô Thể trạng có kết quả, gợi ý theo thể`, /Thể trạng/i.test(await t.locator('.hb-t-quiz').innerText()) && /Hợp với thể Khí hư của bạn/.test(c), c.slice(0, 200));
    await mo(t, '/taikhoan', '#account .acc-it'); k(`[${ten}] Tài khoản: nhóm Sức khoẻ, dòng Thể trạng của tôi`, /Sức khỏe/i.test(await t.locator('#account').innerText()) && /Thể trạng của tôi/.test(await t.locator('#account').innerText()));
    await mo(t, MON, '#detail .detail-name'); k(`[${ten}] Trang món: nhãn "Hợp: Khí hư, …"`, /Hợp: .*Khí hư/.test(await t.locator('#detail').innerText()));
    await mo(t, '/trangchu', '.hb-t-quiz'); await dongQua(t); await t.waitForFunction(() => /Khí hư/.test((document.querySelector('.hb-t-quiz') || {}).innerText || '')); await t.locator('.hb-t-quiz').click(); await t.waitForTimeout(500);
    k(`[${ten}] chạm ô → mở kết quả`, new URL(t.url()).pathname === '/tracnghiem/ketqua' && CAM.test(await chuTrang(t)), t.url());
    await mo(t, '/tracnghiem', '.screen'); k(`[${ten}] mở được màn trắc nghiệm`, new URL(t.url()).pathname === '/tracnghiem', t.url());
  }
  await may('chrome-android', { dauMay: true }, async (t) => dayDu(t, 'Chrome Android trên máy có App'));
  await may('iphone', { ua: UA_IP }, async (t) => dayDu(t, 'iPhone'));
  await may('may-tinh', { ua: UA_PC, rong: 1280 }, async (t) => dayDu(t, 'máy tính'));
  await may('web, chưa làm bài', { kq: false }, async (t) => {
    await mo(t, '/kehoach', '#calTip'); k('[web, chưa làm bài] Kế hoạch còn lời mời khảo sát', /Làm khảo sát thể chất/.test(await t.locator('#calTip').innerText()));
  });
  await may('web, vãng lai', { dn: false }, async (t) => {
    await mo(t, '/trangchu', '.hb-t-quiz'); k('[web, vãng lai] ô Trắc nghiệm mờ còn', /Trắc nghiệm/i.test(await t.locator('.hb-t-quiz').innerText()));
    await t.goto(`${URL0}/tracnghiem`); await t.waitForTimeout(600); k('[web, vãng lai] /tracnghiem vẫn mời đăng nhập', new URL(t.url()).pathname === '/dangnhap', t.url());
  });
  await may('web, quảng cáo trắc nghiệm', { qc: [QC_TN, QC_MENU] }, async (t) => {
    await mo(t, '/trangchu', '#home'); await t.getByText('Trắc nghiệm 7 phút').first().waitFor(); k('[web] quảng cáo trắc nghiệm vẫn hiện', true);
  });
  await trinh.close();
}
