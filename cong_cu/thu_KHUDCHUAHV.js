#!/usr/bin/env node
// THỬ KH-UD-CHUA-HV — đầu Ưu đãi: khách chưa là hội viên (chưa hạng / hết hạn) → thẻ mờ + "Chưa là hội viên", chạm → Hạng thành viên (chủ quán 18.12 19:22).
// Phần 1 (luôn chạy): nguồn + danh mục. Phần 2: App thật trong Chromium (không có / KHONG_TRINH_DUYET=1 → "BỎ QUA").
// Chạy: node cong_cu/thu_KHUDCHUAHV.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const J = JSON.stringify;
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch { return null; } };
const KHOA = ['ud.the.chuaHv', 'ud.the.chuaHv.p', 'hien.ud.the.mo'];

async function tinh() {
  console.log('A — nguồn đầu Ưu đãi (DaiHang)');
  const src = docTho('src/pages/UuDai.jsx');
  const dai = (/function DaiHang\([\s\S]*?\n\}\n/.exec(src) || [''])[0];
  // KH-CHUA-HV-2: điều kiện gom về MỘT hàm chung chuaHoiVien (giaHang.js) — /toi THẬT (không tuMay), /hang về, chưa hạng / hết hạn, có hạng bán được; bài thuần ở thu_KHCHUAHV2.js
  k('A1 điều kiện mờ: hàm chung chuaHoiVien(toi.dl, dsHang, bayGio()) + công tắc hien.ud.the.mo', /const chuaHv = chuaHoiVien\(toi\.dl, dsHang, bayGio\(\)\) && ndHien\('hien\.ud\.the\.mo'\);/.test(dai), dai.slice(0, 200));
  k('A1 chạm thẻ: chưa hội viên → moHang() (Hạng thành viên); còn lại → moTaiKhoan', /bam\(chuaHv \? \(\) => moHang\(\) : moTaiKhoan\)/.test(dai) && /<DaiHang moTaiKhoan=\{moTaiKhoan\} moHang=\{moHang\}/.test(src));
  k('A1 hai dòng chữ qua <Chu k="ud.the.chuaHv"> / <Chu k="ud.the.chuaHv.p"> (có data-nd), chỉ khi chuaHv', /\{chuaHv && <div className="ud-the-mo"><Chu k="ud\.the\.chuaHv" as="b" \/><Chu k="ud\.the\.chuaHv\.p" as="small" \/><\/div>\}/.test(dai));
  k('A1 nút QR vẫn là anh em NGOÀI thẻ (không bị mờ, không lồng nút)', /<\/div>\s*<div className="ud-qr"><NutQR moQR=\{moQR\} \/><\/div>/.test(dai));
  const css = docTho('src/giaoDien/uu_dai_gon.css');
  k('A4 CSS: chỉ phần thẻ (.ud-the-chua) mờ, dải chữ đè đáy thẻ, chừa chỗ nút QR bên phải', /\.chua-hv \.ud-the-chua\{[^}]*opacity:/.test(css) && /\.ud-the-mo\{[^}]*position:absolute;[^}]*bottom:0;[^}]*padding:[^;}]*44px/.test(css));

  console.log('B — danh mục');
  const ND = await nap('src/noiDung/nd.js'), DM = await nap('src/noiDung/nd/index.js');
  const ds = DM ? (DM.DANH_MUC || []) : [];
  const m = Object.fromEntries(KHOA.map((x) => [x, ds.find((y) => y.khoa === x)]));
  // KH-CHUA-HV-2: công tắc hien.ud.the.mo dùng ở cả Trang chủ / Ưu đãi / Tài khoản → nhóm "Trang chủ" (ba tuyến đều gắn nhóm này)
  k('B1 3 khoá mới: chữ nhóm "Ưu đãi", công tắc nhóm "Trang chủ" (tới được ở /admin › Đi tới màn Ưu đãi)', ['ud.the.chuaHv', 'ud.the.chuaHv.p'].every((x) => m[x] && m[x].man === 'Ưu đãi') && !!m['hien.ud.the.mo'] && m['hien.ud.the.mo'].man === 'Trang chủ', KHOA.filter((x) => !m[x]).join(','));
  k('B1 công tắc bật sẵn; chữ mặc định "Chưa là hội viên" + lời mời không rỗng', !!m['hien.ud.the.mo'] && m['hien.ud.the.mo'].loai === 'battat' && m['hien.ud.the.mo'].macDinh === true
    && !!m['ud.the.chuaHv'] && m['ud.the.chuaHv'].macDinh === 'Chưa là hội viên' && !!m['ud.the.chuaHv.p'] && !!m['ud.the.chuaHv.p'].macDinh);
  const tk = docTho('src/pages/TaiKhoan.jsx');
  const sauNhom = (tk.split('<Chu k="tk.nhomCuaToi" as="div" className="acc-g" />')[1] || '').split('\n')[1] || '';
  k('A5 Tài khoản: hàng HangNhapMa là dòng NGAY sau tiêu đề "Của tôi", bọc công tắc hien.tk.nhapMa; App.jsx truyền moNhapMa → /nhapma', /\{moNhapMa && ndHien\('hien\.tk\.nhapMa'\) && <HangNhapMa mo=\{moNhapMa\} \/>\}/.test(sauNhom)
    && /<TaiKhoan moHang=\{moHang\} moNhapMa=\{\(\) => di\(taoDuongDan\('nhapma'\)\)\}/.test(docTho('src/App.jsx')), sauNhom.slice(0, 160));
  const mTk = ds.find((y) => y.khoa === 'hien.tk.nhapMa'), mUd = ds.find((y) => y.khoa === 'hien.ud.nhapMa');
  k('A5 danh mục: hien.tk.nhapMa bật sẵn; hien.ud.nhapMa mặc định TẮT (Ưu đãi không còn khối, bật lại được); manNhom taikhoan gắn nhóm "Nhập mã hoá đơn"', !!mTk && mTk.macDinh === true && mTk.loai === 'battat'
    && !!mUd && mUd.macDinh === false && mUd.loai === 'battat' && /taikhoan: \[[^\n]*'Nhập mã hoá đơn'/.test(docTho('src/noiDung/manNhom.js')));
  k('B1 kiemDanhMuc sạch', !!ND && ND.kiemDanhMuc(ds).length === 0, ND ? J(ND.kiemDanhMuc(ds)).slice(0, 200) : 'không nạp được nd.js');
}

async function trinhDuyet(pw) {
  console.log('Phần 2 — Chromium');
  const PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js'));
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luuAnh = process.env.LUU_ANH_DIR;
  const VANG = { id: 2, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, het_han: '2027-06-30T23:59:59' };
  async function may(ten, { rong = 390, hang = null, toiLoi = false, nd = null, khongBan = false } = {}, chay) {
    const pos = taoPos();
    pos.khach.get('0909123456').hang = hang;
    if (khongBan) { const goc = pos.traLoiKh; pos.traLoiKh = (pt, d, ...r) => { const x = goc(pt, d, ...r); if (pt === 'GET' && d === '/hang' && x.st === 200) x.o.data = x.o.data.map((h) => ({ ...h, goi: [] })); return x; }; }
    if (nd) { pos.nd.ban.push({ so_ban: 1, gia_tri: nd, ghi_chu: '', nguoi: 'linh', luc: '2026-12-18T19:30:00' }); pos.nd.dangChay = 1; } // bản /admin đang chạy (kho nội dung) + bản trên máy
    const tok = pos.capToken('0909123456');
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN' });
    await ctx.addInitScript(({ tok, nd }) => {
      if (sessionStorage.getItem('g')) return; sessionStorage.setItem('g', '1');
      localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
      localStorage.setItem('kh_token', tok);
      if (nd) localStorage.setItem('kh_nd_ban', JSON.stringify({ so_ban: 1, gia_tri: nd }));
    }, { tok, nd });
    await ganVao(ctx, pos);
    const toiHong = { bat: false };
    await ctx.route(`${URL0}/api/kh/toi`, (r) => (toiHong.bat ? r.fulfill({ status: 500, contentType: 'application/json', body: J({ error: 'Lỗi máy chủ', code: 'LOI_MAY_CHU' }) }) : r.fallback()));
    if (toiLoi) await ctx.route(`${URL0}/api/kh/toi`, (r) => r.fulfill({ status: 500, contentType: 'application/json', body: J({ error: 'Lỗi máy chủ', code: 'LOI_MAY_CHU' }) }));
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message.split('\n')[0]));
    try { await chay(t, toiHong); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] không lỗi JS`, loi.length === 0, J(loi));
    await ctx.close();
  }
  const vao = async (t, duong) => { await t.goto(URL0 + duong); await t.getByText('Để sau', { exact: true }).click({ timeout: 1500 }).catch(() => {}); await t.waitForTimeout(900); };
  const THE = '#rewards .ud-the-nho';

  for (const rong of [360, 390, 430]) {
    await may(`C1 chưa hạng ${rong}`, { rong }, async (t) => {
      await vao(t, '/uudai');
      await t.locator(`${THE}.chua-hv`).waitFor();
      const d = await t.evaluate((S) => {
        const the = document.querySelector(S), mo = the.querySelector('.ud-the-mo'), the0 = the.querySelector('.ud-the-chua'), qr = document.querySelector('#rewards .ud-qr');
        const r = the.getBoundingClientRect(), rm = mo.getBoundingClientRect(), rq = qr.getBoundingClientRect();
        const chu = [...mo.children].map((x) => ({ t: x.textContent, nd: x.getAttribute('data-nd'), tran: x.scrollWidth > x.clientWidth + 1, motDong: x.getBoundingClientRect().height <= parseFloat(getComputedStyle(x).lineHeight) * 1.3, phai: x.getBoundingClientRect().right }));
        return { op: getComputedStyle(the0).opacity, opQr: getComputedStyle(qr).opacity, chu, trong: rm.left >= r.left - 0.5 && rm.right <= r.right + 0.5 && rm.bottom <= r.bottom + 0.5, quaQr: chu.every((c) => c.phai <= rq.left + 1), tranNgang: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 };
      }, THE);
      k(`C1 [${rong}] thẻ mờ (opacity < 1), nút QR rõ (opacity 1)`, Number(d.op) < 1 && Number(d.opQr) === 1, J(d));
      k(`C1 [${rong}] chữ "Chưa là hội viên" + lời mời, có data-nd đúng khoá`, d.chu.length === 2 && d.chu[0].t === 'Chưa là hội viên' && d.chu[0].nd === 'ud.the.chuaHv' && d.chu[1].nd === 'ud.the.chuaHv.p' && /›/.test(d.chu[1].t), J(d.chu));
      k(`C1 [${rong}] dải chữ nằm trong thẻ, không đè nút QR, mỗi dòng chữ MỘT dòng, không bị cắt; trang không tràn ngang`, d.trong && d.quaQr && d.chu.every((c) => !c.tran && c.motDong) && !d.tranNgang, J(d));
      if (luuAnh) await t.locator('#rewards .ud-dai').screenshot({ path: path.join(luuAnh, `uudai_chua_hv_${rong}.png`) });
      if (luuAnh && rong === 390) await t.screenshot({ path: path.join(luuAnh, 'uudai_chua_hv_man_390.png') });
      await t.locator(THE).click(); await t.waitForTimeout(500);
      k(`C1 [${rong}] chạm thẻ → Hạng thành viên (/uudai/hang)`, new URL(t.url()).pathname === '/uudai/hang', t.url());
    });
  }
  await may('C2 hạng hết hạn', { hang: { ...VANG, het_han: '2026-01-01T23:59:59' } }, async (t) => {
    await vao(t, '/uudai');
    k('C2 hạng đã hết hạn → cũng mờ "Chưa là hội viên"', (await t.locator(`${THE}.chua-hv .ud-the-mo`).count()) === 1);
  });
  await may('C3 có hạng', { hang: VANG }, async (t) => {
    await vao(t, '/uudai');
    await t.locator(`${THE} .thv`).waitFor();
    k('C3 có hạng: thẻ hạng, không mờ, không chữ "Chưa là hội viên"', (await t.locator(`${THE}.chua-hv`).count()) === 0 && (await t.locator('.ud-the-mo').count()) === 0);
    await t.locator(THE).click(); await t.waitForTimeout(500);
    k('C3 có hạng: chạm thẻ → Tài khoản (như cũ)', new URL(t.url()).pathname === '/taikhoan', t.url());
  });
  await may('C4 /toi lỗi', { toiLoi: true }, async (t) => {
    await vao(t, '/uudai');
    k('C4 /toi lỗi (chưa biết hạng): thẻ chung, KHÔNG mờ, không nói "Chưa là hội viên"', (await t.locator('#rewards .ud-the-chua').count()) === 1 && (await t.locator(`${THE}.chua-hv`).count()) === 0);
  });
  await may('C4b tóm tắt trên máy + /toi lỗi', {}, async (t, toiHong) => {
    await vao(t, '/uudai');
    await t.locator(`${THE}.chua-hv`).waitFor(); // lần đầu: /toi thật về → máy lưu bản tóm tắt (chưa hạng)
    toiHong.bat = true;
    await t.reload(); await t.waitForTimeout(1500);
    k('C4b mở lại, /toi lỗi, chỉ có bản tóm tắt trên máy → KHÔNG mờ, không nói "Chưa là hội viên" (khách có thể vừa mua thẻ)', (await t.locator('#rewards .ud-the-chua').count()) === 1 && (await t.locator(`${THE}.chua-hv`).count()) === 0 && !/Chưa là hội viên/.test(await t.locator('#rewards').innerText()));
  });
  await may('C3b tắt công tắc', { nd: { 'hien.ud.the.mo': false } }, async (t) => {
    await vao(t, '/uudai');
    await t.locator('#rewards .ud-the-chua').waitFor();
    k('C3b hien.ud.the.mo tắt → thẻ thường, không mờ', (await t.locator(`${THE}.chua-hv`).count()) === 0);
    await t.locator(THE).click(); await t.waitForTimeout(500);
    k('C3b tắt → chạm thẻ → Tài khoản (như cũ)', new URL(t.url()).pathname === '/taikhoan', t.url());
  });
  await may('C3c quán không bán hạng nào', { khongBan: true }, async (t) => {
    await vao(t, '/uudai');
    k('C3c không có hạng bán được → không mờ, không mời "mua thẻ"', (await t.locator(`${THE}.chua-hv`).count()) === 0);
  });
  await may('C6b bật lại nhập mã ở Ưu đãi', { nd: { 'hien.ud.nhapMa': true } }, async (t) => {
    await vao(t, '/uudai');
    k('C6b hien.ud.nhapMa bật ở /admin → Ưu đãi hiện lại khối nhập mã', (await t.locator('#rewards .nmb-vao').count()) === 1);
  });
  await may('C5 QR khi chưa hạng', {}, async (t) => {
    await vao(t, '/uudai');
    await t.locator(`${THE}.chua-hv`).waitFor();
    await t.locator('#rewards .ud-qr button').click(); await t.waitForTimeout(500);
    k('C5 nút QR vẫn mở mã thành viên (không sang Hạng thành viên)', new URL(t.url()).pathname !== '/uudai/hang' && /mathanhvien|Mã thành viên/i.test(t.url() + (await t.locator('body').innerText())), t.url());
  });
  await may('C6 Nhập mã sang Tài khoản', { hang: VANG }, async (t) => {
    await vao(t, '/uudai');
    k('C6 Ưu đãi: không còn khối "Nhập mã trên hoá đơn"', (await t.locator('#rewards .nmb-vao').count()) === 0 && !/Nhập mã trên hoá đơn/.test(await t.locator('#rewards').innerText()));
    await vao(t, '/taikhoan');
    k('C6 Tài khoản: hàng "Nhập mã hoá đơn" là hàng ĐẦU mục Của tôi', await t.evaluate(() => { const g = document.querySelector('#account .acc-g'); const s = g && g.nextElementSibling; return !!s && s.classList.contains('nmb-vao') && /Nhập mã hoá đơn/.test(s.textContent); }));
    if (luuAnh) await t.screenshot({ path: path.join(luuAnh, 'taikhoan_nhap_ma_390.png') });
    await t.locator('#account .nmb-vao').click(); await t.waitForTimeout(500);
    k('C6 chạm → /nhapma', new URL(t.url()).pathname === '/nhapma', t.url());
  });
  await trinh.close();
}

(async () => {
  await tinh();
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('Phần 2 — BỎ QUA (KHONG_TRINH_DUYET=1)');
  else { let pw = null; try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('Phần 2 — BỎ QUA (không có Playwright)'); else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack)); }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
