#!/usr/bin/env node
// THỬ KH-CHUA-HV-2 — thẻ của khách CHƯA là hội viên mờ ở Trang chủ + Tài khoản như Ưu đãi; MỘT quy tắc chung chuaHoiVien (giaHang.js). Chủ quán 19.12.
// Phần 1 (luôn chạy): hàm thuần + nguồn + danh mục. Phần 2: App thật trong Chromium (không có / KHONG_TRINH_DUYET=1 → "BỎ QUA").
// Chạy: node cong_cu/thu_KHCHUAHV2.js → dòng cuối "n đạt · m hỏng".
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

async function tinh() {
  console.log('A — hàm chung chuaHoiVien (giaHang.js)');
  const G = await nap('src/giaHang.js');
  const f = G && typeof G.chuaHoiVien === 'function' ? G.chuaHoiVien : null;
  k('A1 giaHang.js có hàm chuaHoiVien', !!f);
  if (f) {
    const DS = [
      { id: 1, ten: 'Bạc', phan_tram: 5, chi_cap: false, goi: [{ so_thang: 6, gia: 150000 }] },
      { id: 3, ten: 'Kim cương', phan_tram: 15, chi_cap: true, goi: [] },
    ];
    const BAY = '2026-12-19T10:00:00';
    const toi = (hang, them = {}) => ({ khach: { ten: 'A', hang }, ...them });
    k('A1 chưa hạng, /toi thật, có hạng bán được → true', f(toi(null), DS, BAY) === true);
    k('A1 hạng bán đã quá hạn → true', f(toi({ id: 1, ten: 'Bạc', het_han: '2026-12-01T23:59:59' }), DS, BAY) === true);
    k('A1 có hạng còn hạn → false', f(toi({ id: 1, ten: 'Bạc', het_han: '2027-06-01T23:59:59' }), DS, BAY) === false);
    k('A1 hạng quán tặng (chi_cap) còn hạn → false', f(toi({ id: 3, ten: 'Kim cương', het_han: '2027-06-01T23:59:59' }), DS, BAY) === false);
    k('A1 chỉ có bản tóm tắt trên máy (tuMay) → false (khách có thể vừa mua thẻ)', f(toi(null, { tuMay: true }), DS, BAY) === false);
    k('A1 /toi chưa về / lỗi (null) → false', f(null, DS, BAY) === false);
    k('A1 /hang chưa về (không mảng) → false', f(toi(null), undefined, BAY) === false && f(toi(null), null, BAY) === false);
    k('A1 quán không có hạng bán được → false', f(toi(null), DS.map((h) => ({ ...h, goi: [] })), BAY) === false);
  }

  console.log('B — ba màn cùng gọi hàm chung');
  const ud = docTho('src/pages/UuDai.jsx'), tc = docTho('src/pages/TrangChu.jsx'), thl = docTho('src/components/TheHangLon.jsx');
  k('B1 Ưu đãi: chuaHv = chuaHoiVien(toi.dl, dsHang, bayGio()) && ndHien(hien.ud.the.mo)', /const chuaHv = chuaHoiVien\(toi\.dl, dsHang, bayGio\(\)\) && ndHien\('hien\.ud\.the\.mo'\);/.test(ud));
  k('B1 Trang chủ: cùng hàm + cùng công tắc; chạm → moHang() khi chưa hội viên, còn lại moUuDai', /const chuaHv = chuaHoiVien\(toi\.dl, dsHang, bayGio\(\)\) && ndHien\('hien\.ud\.the\.mo'\);/.test(tc)
    && /const moThe = chuaHv \? \(\) => moHang\(\) : moUuDai;/.test(tc) && /onClick=\{moThe\}/.test(tc));
  k('B1 Tài khoản (TheHangToi): cùng hàm + cùng công tắc, truyền chuaHv vào TheHang', /const chuaHv = chuaHoiVien\(toi\.dl, dsHang, bayGio\(\)\) && ndHien\('hien\.ud\.the\.mo'\);/.test(thl) && /<TheHang [^>]*chuaHv=\{chuaHv\} \/>/.test(thl));
  k('B2 Trang chủ: 2 dòng chữ qua <Chu> (data-nd) chỉ khi chuaHv, ngay sau card-top (điểm giữ ở card-bottom)', /<\/div>\s*\{chuaHv && <div className="hv-mo"><Chu k="home\.the\.chuaHv" as="b" \/><Chu k="home\.the\.chuaHv\.p" as="small" \/><\/div>\}\s*<div className="card-bottom">/.test(tc));
  k('B3 Tài khoản: thẻ "chưa" thêm lớp chua-hv khi chuaHv; nút mua NutThe không bị lớp mờ', /className=\{`tier-card the-ud\$\{chuaHv \? ' chua-hv' : ''\}`\}/.test(thl));
  const css = docTho('src/giaoDien/the_hang.css').split('KH-CHUA-HV-2')[1] || '';
  k('B3 CSS: phần mờ chỉ ở logo / hạng / chip / giá (không .ud-day, không nút); nhãn góc 15px', /\.the-ud\.chua-hv \.ud-gia\{ opacity:\.45;/.test(css)
    && !/\.chua-hv \.ud-day|\.chua-hv \.ud-nut|\.chua-hv button/.test(css) && /\.the-ud\.chua-hv \.ud-nhan\{ font-size:15px;/.test(css), css.slice(0, 200));
  k('B3 Tài khoản: nhãn góc "Chưa là hội viên" (ud.the.chuaHvNhan) CHỈ khi chuaHv; còn lại ud.the.chuaCo như cũ', /\{chuaHv \? <Chu k="ud\.the\.chuaHvNhan" className="ud-nhan" \/> : <Chu k="ud\.the\.chuaCo" className="ud-nhan" \/>\}/.test(thl));
  k('B2 Trang chủ: nhãn "Hạng …" chỉ khi hạng CÒN hạn (trangThaiTheUuDai, không kieu chua)', /const hienHang = !!hang && !\(Array\.isArray\(dsHang\) && \(!ttHang \|\| ttHang\.kieu === 'chua'\)\);/.test(tc) && /\{hienHang && <div className="tier"/.test(tc));

  console.log('C — danh mục');
  const ND = await nap('src/noiDung/nd.js'), DM = await nap('src/noiDung/nd/index.js');
  const ds = DM ? (DM.DANH_MUC || []) : [];
  const m = (x) => ds.find((y) => y.khoa === x);
  k('C1 home.the.chuaHv / .p nhóm Trang chủ; mặc định "Chưa là hội viên" / "Xem & mua thẻ ›"', !!m('home.the.chuaHv') && m('home.the.chuaHv').man === 'Trang chủ' && m('home.the.chuaHv').macDinh === 'Chưa là hội viên'
    && !!m('home.the.chuaHv.p') && m('home.the.chuaHv.p').man === 'Trang chủ' && m('home.the.chuaHv.p').macDinh === 'Xem & mua thẻ ›');
  k('C1 nhãn góc: ud.the.chuaCo giữ "Chưa có thẻ", ud.the.chuaHvNhan "Chưa là hội viên"; công tắc hien.ud.the.mo ghi rõ cả 3 màn', !!m('ud.the.chuaCo') && m('ud.the.chuaCo').macDinh === 'Chưa có thẻ' && !!m('ud.the.chuaHvNhan') && m('ud.the.chuaHvNhan').macDinh === 'Chưa là hội viên'
    && !!m('hien.ud.the.mo') && /Trang chủ/.test(m('hien.ud.the.mo').ten) && /Tài khoản/.test(m('hien.ud.the.mo').ten));
  k('C1 kiemDanhMuc sạch', !!ND && ND.kiemDanhMuc(ds).length === 0, ND ? J(ND.kiemDanhMuc(ds)).slice(0, 200) : 'không nạp được nd.js');
}

async function trinhDuyet(pw) {
  console.log('Phần 2 — Chromium');
  const PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js'));
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luuAnh = process.env.LUU_ANH_DIR;
  const BAC = { id: 1, ten: 'Bạc', phan_tram: 5, phan_tram_nhom_dac_biet: 0, het_han: '2027-06-30T23:59:59' };
  async function may(ten, { rong = 390, hang = null, nd = null } = {}, chay) {
    const pos = taoPos();
    pos.khach.get('0909123456').hang = hang;
    if (nd) { pos.nd.ban.push({ so_ban: 1, gia_tri: nd, ghi_chu: '', nguoi: 'linh', luc: '2026-12-19T19:00:00' }); pos.nd.dangChay = 1; }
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
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message.split('\n')[0]));
    try { await chay(t, toiHong); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] không lỗi JS`, loi.length === 0, J(loi));
    await ctx.close();
  }
  const vao = async (t, duong) => { await t.goto(URL0 + duong); await t.getByText('Để sau', { exact: true }).click({ timeout: 1500 }).catch(() => {}); await t.waitForTimeout(1000); };
  const TC = '#home .points-card.pc-mini', TK = '#account .the-ud';

  for (const rong of [360, 390, 430]) {
    await may(`D1 chưa hạng ${rong}`, { rong }, async (t) => {
      await vao(t, '/trangchu');
      await t.locator(`${TC}.chua-hv`).waitFor();
      const h = await t.evaluate((S) => {
        const c = document.querySelector(S), mo = c.querySelector('.hv-mo'), top = c.querySelector('.card-top'), num = c.querySelector('.card-bottom .num');
        const r = c.getBoundingClientRect();
        const chu = [...mo.children].map((x) => ({ t: x.textContent, nd: x.getAttribute('data-nd'), cat: x.scrollWidth > x.clientWidth + 1, motDong: x.getBoundingClientRect().height <= parseFloat(getComputedStyle(x).lineHeight) * 1.3 }));
        const trong = [mo, num].every((x) => { const q = x.getBoundingClientRect(); return q.left >= r.left - 0.5 && q.right <= r.right + 0.5 && q.bottom <= r.bottom + 0.5; });
        return { opTop: Number(getComputedStyle(top).opacity), opNum: Number(getComputedStyle(num).opacity), num: num.textContent, chu, trong, tran: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 };
      }, TC);
      k(`D1 [${rong}] Trang chủ: tên quán mờ, số điểm RÕ`, h.opTop < 1 && h.opNum === 1 && /\d/.test(h.num), J(h));
      k(`D1 [${rong}] Trang chủ: "Chưa là hội viên" + "Xem & mua thẻ ›", data-nd đúng, mỗi dòng một dòng, không cắt`, h.chu.length === 2 && h.chu[0].t === 'Chưa là hội viên' && h.chu[0].nd === 'home.the.chuaHv' && h.chu[1].nd === 'home.the.chuaHv.p' && h.chu.every((c) => !c.cat && c.motDong), J(h.chu));
      k(`D1 [${rong}] Trang chủ: chữ + điểm nằm trong thẻ, trang không tràn ngang`, h.trong && !h.tran, J(h));
      if (luuAnh) await t.screenshot({ path: path.join(luuAnh, `trangchu_chua_hv_${rong}.png`) });
      await t.locator(TC).click(); await t.waitForTimeout(500);
      k(`D1 [${rong}] Trang chủ: chạm thẻ → Hạng thành viên`, new URL(t.url()).pathname === '/uudai/hang', t.url());
      await vao(t, '/taikhoan');
      await t.locator(`${TK}.chua-hv`).waitFor();
      const a = await t.evaluate((S) => {
        const c = document.querySelector(S), nhan = c.querySelector('.ud-nhan'), nut = c.querySelector('.ud-day button, .ud-day [role=button], .ud-day a') || c.querySelector('button'), ten = c.querySelector('.ud-ten');
        const op = (x) => { let o = 1; for (let e = x; e && e !== c.parentElement; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o; };
        const r = c.getBoundingClientRect(), rn = nhan.getBoundingClientRect();
        return { nhan: nhan.textContent, nd: nhan.getAttribute('data-nd'), co: parseFloat(getComputedStyle(nhan).fontSize), opNhan: op(nhan), opNut: nut ? op(nut) : -1, opTen: op(ten), trong: rn.right <= r.right + 0.5 && rn.left >= r.left - 0.5, tran: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 };
      }, TK);
      k(`D2 [${rong}] Tài khoản: nhãn "Chưa là hội viên" 15px, rõ, data-nd ud.the.chuaHvNhan`, a.nhan === 'Chưa là hội viên' && a.nd === 'ud.the.chuaHvNhan' && a.co === 15 && a.opNhan === 1, J(a));
      k(`D2 [${rong}] Tài khoản: tên hạng mờ, nút "Xem & mua thẻ" RÕ; không tràn`, a.opTen < 1 && a.opNut === 1 && a.trong && !a.tran, J(a));
      if (luuAnh) await t.screenshot({ path: path.join(luuAnh, `taikhoan_chua_hv_${rong}.png`) });
    });
  }
  await may('D3 có hạng', { hang: BAC }, async (t) => {
    await vao(t, '/trangchu');
    await t.locator(TC).waitFor();
    k('D3 có hạng: Trang chủ không mờ, không chữ "Chưa là hội viên"', (await t.locator(`${TC}.chua-hv`).count()) === 0 && (await t.locator('#home .hv-mo').count()) === 0);
    await t.locator(TC).click(); await t.waitForTimeout(500);
    k('D3 có hạng: chạm thẻ Trang chủ → Ưu đãi (như cũ)', new URL(t.url()).pathname === '/uudai', t.url());
    await vao(t, '/taikhoan');
    k('D3 có hạng: Tài khoản không có thẻ mờ', (await t.locator('#account .chua-hv').count()) === 0);
  });
  await may('D3b hạng đã quá hạn', { hang: { ...BAC, het_han: '2026-01-01T23:59:59' } }, async (t) => {
    await vao(t, '/trangchu');
    await t.locator(`${TC}.chua-hv`).waitFor();
    k('D3b hạng quá hạn: Trang chủ mờ "Chưa là hội viên" và KHÔNG còn nhãn "Hạng …"', (await t.locator('#home .pc-mini .tier').count()) === 0 && /Chưa là hội viên/.test(await t.locator(TC).innerText()));
  });
  await may('D4 tóm tắt + /toi lỗi', {}, async (t, toiHong) => {
    await vao(t, '/trangchu');
    await t.locator(`${TC}.chua-hv`).waitFor();
    toiHong.bat = true;
    await t.reload(); await t.waitForTimeout(1500);
    k('D4 chỉ có bản tóm tắt trên máy, /toi lỗi → Trang chủ KHÔNG mờ, không "Chưa là hội viên"', (await t.locator(`${TC}.chua-hv`).count()) === 0 && (await t.locator('#home .hv-mo').count()) === 0);
    await vao(t, '/taikhoan'); await t.waitForTimeout(800);
    k('D4 Tài khoản (chỉ tóm tắt): không mờ, không nói "Chưa là hội viên"', (await t.locator('#account .chua-hv').count()) === 0 && !/Chưa là hội viên/.test(await t.locator('#account').innerText()));
  });
  await may('D5 tắt công tắc', { nd: { 'hien.ud.the.mo': false } }, async (t) => {
    await vao(t, '/trangchu');
    await t.locator(TC).waitFor();
    k('D5 hien.ud.the.mo tắt → Trang chủ không mờ', (await t.locator(`${TC}.chua-hv`).count()) === 0);
    await vao(t, '/taikhoan');
    await t.locator(TK).waitFor();
    k('D5 hien.ud.the.mo tắt → Tài khoản không mờ, nhãn góc "Chưa có thẻ" như cũ', (await t.locator('#account .chua-hv').count()) === 0 && (await t.locator('#account .ud-nhan').innerText()) === 'Chưa có thẻ');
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
