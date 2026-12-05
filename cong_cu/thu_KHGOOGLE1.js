#!/usr/bin/env node
// THỬ KH-GOOGLE-1 — thẻ "Đánh giá quán trên Google" ở Tài khoản (hợp đồng v29: GET /danh-gia, POST /danh-gia/mo, POST /danh-gia/da-danh-gia).
// Phần 1: đọc nguồn + hàm thuần + dựng thẻ bằng react-dom/server (chạy ở mọi nơi) · Phần 2: App thật trong Chromium (POS giả của thu_KHMUA1b.js, thêm cửa /danh-gia tại chỗ).
// KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng). Chạy: node cong_cu/thu_KHGOOGLE1.js → dòng cuối "n đạt · m hỏng".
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
// Một ca: ném lỗi (thiếu hàm / tệp…) → tính HỎNG, không làm đứt cả bài.
const thu = async (ten, f) => { try { const [dung, them] = [].concat(await f()); k(ten, dung, them); } catch (e) { k(ten, false, String(e && e.message).split('\n')[0]); } };

const CAU = 'Cảm ơn bạn đã ghé Tứ Quý Đường! Mời bạn chấm sao cho quán nhé <b>&</b>';
const LINK = 'https://search.google.com/local/writereview?placeid=ChIJabc';
const MOI = { link: LINK, cau_moi: CAU, moi_luc: '2026-12-04T10:00:00', het_han: '2027-03-04T10:00:00', da_mo: false };

async function dungThe() {
  const kq = await require('esbuild').build({
    stdin: { contents: `export { TheDanhGiaHien, linkGoogleHopLe } from './components/TheDanhGia.jsx'; export * as ND from './noiDung/nd.js'; export { renderToStaticMarkup } from 'react-dom/server'; export { createElement } from 'react';`,
      resolveDir: path.join(GOC, 'src'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'import.meta.env': '{}' }, absWorkingDir: GOC,
  });
  const m = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(m, m.exports, require);
  return m.exports;
}

(async () => {
  console.log('Phần 1 — đọc nguồn, hàm thuần, thẻ dựng tĩnh');
  const { CAN_TU_POS } = await nap('src/kiemKhop/canTuPos.js');
  const IDX = await nap('src/noiDung/nd/index.js');
  const ND = await nap('src/noiDung/nd.js');
  const MN = await nap('src/noiDung/manNhom.js');
  const api = docTho('src/api.js'), tk = docTho('src/pages/TaiKhoan.jsx'), kk = docTho('src/pages/KiemKhop.jsx'), the = docTho('src/components/TheDanhGia.jsx');
  const DM = Object.fromEntries(IDX.DANH_MUC.map((m) => [m.khoa, m]));

  // A1 — api.js: 3 cửa đúng phương thức + đường; hợp đồng v29 có đủ 3 cửa
  k('A1 api.js: layDanhGia = GET /danh-gia (ngầm — thẻ phụ, khách không đợi)', /export const layDanhGia = \(\) => ngam\(\(\) => goi\('GET', '\/danh-gia'\)\)/.test(api));
  k('A1 api.js: moDanhGia = POST /danh-gia/mo, daDanhGia = POST /danh-gia/da-danh-gia (không gửi thân: khách lấy từ token)', /export const moDanhGia = \(\) => goi\('POST', '\/danh-gia\/mo'\)/.test(api) && /export const daDanhGia = \(\) => goi\('POST', '\/danh-gia\/da-danh-gia'\)/.test(api));
  let hd = null;
  try { hd = JSON.parse(/<!-- HOP_DONG_MAY_DOC -->\s*```json\n([\s\S]*?)\n```/.exec(docTho('thiet_ke/HOP_DONG_API_KH.md'))[1]); } catch { /* thiếu */ }
  k('A1 hợp đồng v29 có 3 cửa /danh-gia (K8 xanh, không thêm DA_HEN_POS)', !!hd && ['GET /danh-gia', 'POST /danh-gia/mo', 'POST /danh-gia/da-danh-gia'].every((c) => hd.cua.some((x) => `${x.pt} ${x.duong}` === c && x.token === true)));

  // A2 mục 2 — link chỉ mở khi bắt đầu đúng hai tiền tố
  const BANG_LINK = [[LINK, true], ['https://g.page/r/CabcDEF/review', true], ['http://g.page/r/x', false], ['https://g.page.evil.com/r/x', false], ['https://evil.com/?https://g.page/', false],
    ['https://g.page@evil.com/', false], ['https://evil.com/https://search.google.com/local/writereview', false], ['javascript:alert(1)', false], ['//g.page/x', false], ['https://search.google.com/maps', false], ['', false], [null, false], [undefined, false], [42, false], [{}, false]];
  const X = await dungThe().catch((e) => { k('dựng được src/components/TheDanhGia.jsx', false, String(e && e.message).split('\n')[0]); return null; });
  await thu('A2 linkGoogleHopLe: g.page/ · search.google.com/local/writereview → true; http · host giả · javascript: · rỗng · không phải chuỗi → false', () => {
    const bad = BANG_LINK.filter(([vao, ra]) => X.linkGoogleHopLe(vao) !== ra).map(([v]) => String(v));
    return [bad.length === 0, bad.join(' | ')];
  });
  const ve = (p) => X.renderToStaticMarkup(X.createElement(X.TheDanhGiaHien, { moi: MOI, dang: false, loi: '', khiMo() {}, khiDa() {}, ...p }));
  const chuThuan = (h) => h.replace(/<[^>]+>/g, '|');
  await thu('A2 thẻ: câu cau_moi NGUYÊN VĂN (ký tự < > & không thành HTML) + nút "Đánh giá trên Google" + nút nhỏ "Tôi đã đánh giá"', () => {
    const h = ve({}), t = chuThuan(h);
    return [h.includes('Cảm ơn bạn đã ghé Tứ Quý Đường! Mời bạn chấm sao cho quán nhé &lt;b&gt;&amp;&lt;/b&gt;') && /<button[^>]*>Đánh giá trên Google<\/button>/.test(h) && t.includes('Tôi đã đánh giá') && !/<b>/.test(h), t.slice(0, 200)];
  });
  await thu('A2 thẻ: cau_moi rỗng / thiếu → không dựng dòng câu (vẫn đủ hai nút)', () => [[{ ...MOI, cau_moi: '' }, { ...MOI, cau_moi: undefined }].every((moi) => { const h = ve({ moi }); return !/class="items"/.test(h) && /Đánh giá trên Google/.test(h) && /Tôi đã đánh giá/.test(h); })]);
  await thu('A2 thẻ: cau_moi không phải chuỗi (số / đối tượng / mảng) → không dựng dòng câu, KHÔNG ném lỗi (không làm sập Tài khoản)', () => [[42, {}, [1], true].every((cau_moi) => { const h = ve({ moi: { ...MOI, cau_moi } }); return !/class="items"/.test(h) && /Đánh giá trên Google/.test(h); })]);
  k('A2 popup bị chặn (window.open trả null) → moTabNgoai trả null, bấm báo lỗi NGAY và KHÔNG gọi POST /mo (không ghi "đã mở" khi không mở được); không mở link sau await', /if \(!tab\) return null/.test(the) && /moLink && !sua && !tab\) \{ datLoi\(true\); return; \}/.test(the) && !/window\.open\(link/.test(the));
  await thu('A2 thẻ: da_mo true vẫn đủ thẻ (Google không báo đã đánh giá — thẻ còn)', () => [/Đánh giá trên Google/.test(ve({ moi: { ...MOI, da_mo: true } }))]);
  await thu('A2 thẻ: lỗi chữ → hộp nt-state role=alert; lỗi link (true) → câu tk.danhGia.loiLink; không lỗi → không hộp', () => {
    const a = ve({ loi: 'Mạng chập chờn' }), b = ve({ loi: true }), c = ve({});
    return [/class="nt-state"[^>]*role="alert"/.test(a) && a.includes('Mạng chập chờn') && b.includes(ND.nd('tk.danhGia.loiLink')) && ND.nd('tk.danhGia.loiLink') !== '' && !/nt-state/.test(c)];
  });
  await thu('A2 thẻ: đang gửi → nút chính disabled (chống bấm đúp)', () => [/<button[^>]*disabled/.test(ve({ dang: true })) && !/<button[^>]*disabled/.test(ve({ dang: false }))]);
  await thu('A2 thẻ chỉ dùng lớp CSS có sẵn của demo (order-card, checkout-btn, acc-g, acc-out, nt-state) + dg-the; không tệp .css mới', () => {
    const lop = [...ve({ loi: 'x' }).matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/));
    const la = lop.filter((c) => !['order-card', 'dg-the', 'items', 'checkout-btn', 'giua', 'btn-disabled', 'acc-g', 'acc-out', 'nt-state'].includes(c));
    return [la.length === 0 && !/\.css/.test(the), la.join(',')];
  });

  // A2 nối dây TaiKhoan.jsx (mục 1, 4)
  k('A2 TaiKhoan.jsx: nhập TheDanhGia, dựng TRONG TrangTai, sau thẻ tên (acc-card) và trước nhóm "Của tôi", theo công tắc hien.tk.danhGia', /import TheDanhGia from '\.\.\/components\/TheDanhGia\.jsx'/.test(tk)
    && /ndHien\('hien\.tk\.danhGia'\) && <TheDanhGia \/>/.test(tk) && tk.indexOf('<TheDanhGia') > tk.indexOf('className="acc-card"') && tk.indexOf('<TheDanhGia') < tk.indexOf('tk.nhomCuaToi') && tk.indexOf('<TheDanhGia') > tk.indexOf('<TrangTai'));
  k('A2 TheDanhGia.jsx: đọc GET một lần lúc dựng (useEffect mảng rỗng), không setInterval / vòng gọi; không fetch trực tiếp', /useEffect\([\s\S]*?layDanhGia\(\)[\s\S]*?\}, \[\]\)/.test(the) && !/setInterval|setTimeout|fetch\(/.test(the));
  k('A2 TheDanhGia.jsx: link chỉ mở sau linkGoogleHopLe (link POST trả ra), tab ngoài có opener = null', /linkGoogleHopLe\(r && r\.link\)/.test(the) && /opener = null/.test(the));
  k('A2 TheDanhGia.jsx: KHONG_TIM_THAY → ẩn thẻ (datMoi(null)), không báo lỗi', /KHONG_TIM_THAY[^\n]*datMoi\(null\)/.test(the));

  // A3 — canTuPos + KiemKhop
  const mc = (cua) => CAN_TU_POS.find((x) => x.cua === cua);
  k('A3 canTuPos: GET /danh-gia co:true, token, trường moi.* đủ; hai POST co:true, truong []; mục cũ danh_gia_google (co:false) đã bỏ', !!mc('GET /danh-gia') && mc('GET /danh-gia').co === true && mc('GET /danh-gia').token === true
    && ['moi.link', 'moi.cau_moi', 'moi.moi_luc', 'moi.het_han', 'moi.da_mo'].every((t) => mc('GET /danh-gia').truong.includes(t)) && ['POST /danh-gia/mo', 'POST /danh-gia/da-danh-gia'].every((c) => mc(c) && mc(c).co === true && mc(c).truong.length === 0) && !CAN_TU_POS.some((m) => m.ma === 'danh_gia_google'));
  k('A3 KiemKhop.jsx: có hàm gọi \'GET /danh-gia\': layDanhGia; KHÔNG gọi cửa POST (moDanhGia / daDanhGia)', /import \{[^}]*layDanhGia[^}]*\} from '\.\.\/api\.js'/.test(kk) && kk.includes("'GET /danh-gia': layDanhGia") && !/moDanhGia|daDanhGia/.test(kk));

  // A4 / mục 5 — danh mục sửa được ở /admin
  const loai = (kh, l) => !!DM[kh] && DM[kh].loai === l && DM[kh].man === 'Tài khoản';
  k('A4 danh mục: tk.danhGia.tieuDe / .nut / .da là chữ, .loiLink là chữ, hien.tk.danhGia là công tắc bật sẵn (nhóm "Tài khoản")', loai('tk.danhGia.tieuDe', 'chu') && loai('tk.danhGia.nut', 'chu') && loai('tk.danhGia.da', 'chu') && loai('tk.danhGia.loiLink', 'chu') && loai('hien.tk.danhGia', 'battat') && DM['hien.tk.danhGia'].macDinh === true);
  k('A4 chữ mặc định: "Đánh giá trên Google" · "Tôi đã đánh giá"', !!DM['tk.danhGia.nut'] && DM['tk.danhGia.nut'].macDinh === 'Đánh giá trên Google' && !!DM['tk.danhGia.da'] && DM['tk.danhGia.da'].macDinh === 'Tôi đã đánh giá');
  k('A4 cau_moi là mục KHOÁ nhóm A: khoaBoi pos, chỉ đường "POS › Đánh giá"', !!DM['tk.danhGia.cau'] && DM['tk.danhGia.cau'].khoaBoi === 'pos' && /POS › Đánh giá/.test(DM['tk.danhGia.cau'].chiDuong || ''));
  k('A4 kiemDanhMuc sạch (không lỗi khuôn mục)', ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 3).join(' | '));
  k('A4 mục tới được ở /admin: manNhom taikhoan có nhóm "Tài khoản" (Đi tới màn → Chữ của màn này)', MN.NHOM_THEO_TRANG.taikhoan.includes('Tài khoản') && MN.nhomCuaTrang('taikhoan').includes('Tài khoản'));
  if (X) {
    await thu('A4 chỗ sửa được gắn data-nd (tiêu đề, nút, nút nhỏ) + data-nd-khoa trên câu cau_moi', () => { const h = ve({}); return [['data-nd="tk.danhGia.tieuDe"', 'data-nd="tk.danhGia.nut"', 'data-nd="tk.danhGia.da"', 'data-nd="tk.danhGia.cau"', 'data-nd-khoa="pos"'].every((s) => h.includes(s)), h.slice(0, 120)]; });
    await thu('A4 đổi chữ ở bản nội dung → thẻ hiện chữ mới; trả lại → về mặc định', () => {
      X.ND.datBanNoiDung({ so_ban: 1, gia_tri: { 'tk.danhGia.tieuDe': 'Góp ý cho quán', 'tk.danhGia.nut': 'Chấm sao', 'tk.danhGia.da': 'Xong rồi' } });
      const moi = ve({});
      X.ND.datBanNoiDung(null);
      const cu = ve({});
      return [/Góp ý cho quán/.test(moi) && />Chấm sao</.test(moi) && /Xong rồi/.test(moi) && !/Đánh giá trên Google/.test(moi) && />Đánh giá trên Google</.test(cu), chuThuan(moi).slice(0, 120)];
    });
  }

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
  const { may, mo, chu, doi, doiChu, chup, tranNgang } = await dungMay(pw, k);
  // POS giả cho /danh-gia (đăng ký SAU máy giả → chạy TRƯỚC nó). st = { moi, getLoi, mo: {st,o}, da: {st,o} }; ghi lại số lượt + tiêu đề Authorization.
  const KHONG = (code) => ({ st: 404, o: { error: 'Không có lời mời đánh giá', code } });
  async function giaPos(ctx, st) {
    const S = { get: 0, mo: 0, da: 0, token: [], ngoai: [], tab: [] };
    ctx.on('page', (p) => S.tab.push(p));
    await ctx.route((u) => u.pathname.startsWith('/api/kh/danh-gia'), (r) => {
      const req = r.request(), p = new URL(req.url()).pathname.slice('/api/kh'.length), tra = (x) => r.fulfill({ status: x.st, contentType: 'application/json', body: JSON.stringify(x.o) });
      S.token.push(req.headers().authorization || '');
      if (p === '/danh-gia' && req.method() === 'GET') { S.get++; return st.getLoi ? tra({ st: 500, o: { error: 'Lỗi máy chủ', code: 'LOI_MAY_CHU' } }) : tra({ st: 200, o: { success: true, moi: st.moi } }); }
      if (p === '/danh-gia/mo') { S.mo++; return tra(st.mo || { st: 200, o: { success: true, link: LINK } }); }
      if (p === '/danh-gia/da-danh-gia') { S.da++; return tra(st.da || { st: 200, o: { success: true } }); }
      return tra({ st: 500, o: { error: 'lạ', code: 'LOI_MAY_CHU' } });
    });
    await ctx.route(/^https:\/\/(g\.page|search\.google\.com)\//, (r) => r.fulfill({ contentType: 'text/html', body: '<p>google</p>' }));
    await ctx.route(/^https:\/\/evil\.example\//, (r) => { S.ngoai.push(r.request().url()); r.abort(); });
    return S;
  }
  const CA = [];
  const them = (ten, opt, f) => { if (!process.env.CHI_CA || ten.includes(process.env.CHI_CA)) CA.push(() => may(ten, opt, f)); };
  const co = (t) => t.locator('#account .dg-the').count();
  const nutChinh = (t) => t.locator('#account .dg-the button', { hasText: 'Đánh giá trên Google' });
  const nutDa = (t) => t.locator('#account .dg-the .acc-out');
  const vaoTk = async (t) => { await mo(t, '/taikhoan'); await doiChu(t, '#account', /Linh/); await t.waitForTimeout(400); };

  for (const rong of [360, 390, 430]) {
    them(`the-${rong}`, { rong, gio: [] }, async ({ t, ctx }) => {
      const P = await giaPos(ctx, { moi: MOI });
      await vaoTk(t);
      k(`A2 (1) [${rong}] có lời mời → thẻ hiện, câu NGUYÊN VĂN (ký tự lạ không thành HTML), hai nút`, (await co(t)) === 1 && (await chu(t, '#account .dg-the')).includes(CAU) && (await nutChinh(t).count()) === 1 && (await nutDa(t).count()) === 1);
      k(`A2 (1) [${rong}] thẻ nằm giữa thẻ tên và nhóm "Của tôi"`, await t.evaluate(() => { const a = document.querySelector('#account .acc-card'), b = document.querySelector('#account .dg-the'), c = [...document.querySelectorAll('#account .acc-g')].find((e) => /Của tôi/.test(e.textContent)); return !!a && !!b && !!c && !!(a.compareDocumentPosition(b) & 4) && !!(b.compareDocumentPosition(c) & 4); }));
      k(`A2 (4) [${rong}] đúng MỘT GET /danh-gia (có token khách), không gọi POST khi chỉ xem; không tràn ngang`, P.get === 1 && P.mo === 0 && P.da === 0 && P.token[0] === 'Bearer tok-A' && !(await tranNgang(t)), JSON.stringify({ g: P.get, tk: P.token[0] }));
      await t.waitForTimeout(1500);
      k(`A2 (4) [${rong}] không gọi lại liên tục (vẫn một GET sau 1,5 giây)`, P.get === 1);
      await chup(t, `the-danh-gia_${rong}`);
    });
  }
  them('moi-null', { gio: [] }, async ({ t, ctx }) => {
    const P = await giaPos(ctx, { moi: null });
    await vaoTk(t);
    k('A2 (1) moi null → không vẽ thẻ, không tiêu đề, không chỗ trống lạ', (await co(t)) === 0 && !/Đánh giá/.test(await chu(t, '#account')) && P.get === 1);
  });
  them('get-loi', { gio: [] }, async ({ t, ctx }) => {
    const P = await giaPos(ctx, { getLoi: true });
    await vaoTk(t);
    k('A2 (1) GET lỗi (500) → không thẻ, không chữ lỗi; Tài khoản vẫn dùng được', (await co(t)) === 0 && !/Lỗi máy chủ/.test(await chu(t, '#account')) && /Đăng xuất/.test(await chu(t, '#account')) && P.get === 1);
  });
  them('mo-link-dung', { gio: [] }, async ({ t, ctx }) => {
    const P = await giaPos(ctx, { moi: { ...MOI, da_mo: true } });
    await vaoTk(t);
    const [tab] = await Promise.all([ctx.waitForEvent('page'), nutChinh(t).click()]);
    k('K5 da_mo true vẫn hiện thẻ; bấm → POST /danh-gia/mo MỘT lần → tab mới mở ĐÚNG link POS trả (search.google.com/local/writereview…)', await doi(t, async () => tab.url() === LINK) && P.mo === 1, tab.url());
    k('A2 (2) thẻ VẪN CÒN sau khi mở; không gọi POST da-danh-gia', (await co(t)) === 1 && P.da === 0);
    const [tab2] = await Promise.all([ctx.waitForEvent('page'), nutChinh(t).click()]);
    k('K5 bấm lần nữa vẫn mở được (thẻ còn, nút không kẹt khoá)', await doi(t, async () => tab2.url() === LINK) && P.mo === 2);
  });
  them('mo-link-la', { gio: [] }, async ({ t, ctx }) => {
    const P = await giaPos(ctx, { moi: MOI, mo: { st: 200, o: { success: true, link: 'https://evil.example/phishing' } } });
    await vaoTk(t);
    const [tab] = await Promise.all([ctx.waitForEvent('page'), nutChinh(t).click()]);
    await doi(t, async () => tab.isClosed());
    k('A2 (2) POS trả link lạ → KHÔNG mở: tab trống đóng, không yêu cầu nào tới host lạ, hiện lời báo, thẻ còn', tab.isClosed() && P.ngoai.length === 0 && (await co(t)) === 1 && (await doi(t, async () => (await t.locator('#account .dg-the .nt-state').count()) === 1)), JSON.stringify(P.ngoai));
  });
  them('popup-chan', { gio: [] }, async ({ t, ctx }) => {
    const P = await giaPos(ctx, { moi: MOI });
    await ctx.addInitScript(() => { window.open = () => null; }); // WebView / Zalo chặn cửa sổ
    await vaoTk(t);
    await nutChinh(t).click();
    k('A2 (2) cửa sổ bị chặn → hiện lời báo, thẻ còn, KHÔNG gọi POST /mo (POS không ghi "đã mở")', (await doi(t, async () => (await t.locator('#account .dg-the .nt-state').count()) === 1)) && (await co(t)) === 1 && P.mo === 0 && !P.tab.length);
    await t.waitForTimeout(400);
    k('K5 sau lời báo nút vẫn bấm lại được (không kẹt khoá)', await nutChinh(t).isEnabled());
  });
  them('mo-404', { gio: [] }, async ({ t, ctx }) => {
    const P = await giaPos(ctx, { moi: MOI, mo: KHONG('KHONG_TIM_THAY') });
    await vaoTk(t);
    const [tab] = await Promise.all([ctx.waitForEvent('page'), nutChinh(t).click()]);
    await doi(t, async () => (await co(t)) === 0);
    k('A2 (3) POST /mo 404 KHONG_TIM_THAY → ẩn thẻ, KHÔNG báo lỗi, tab trống đóng', (await co(t)) === 0 && !/Không có lời mời/.test(await chu(t, '#account')) && (await doi(t, async () => tab.isClosed())) && P.mo === 1);
  });
  them('da-danh-gia', { gio: [] }, async ({ t, ctx }) => {
    const P = await giaPos(ctx, { moi: MOI });
    await vaoTk(t);
    await nutDa(t).click();
    k('A2 (3) "Tôi đã đánh giá" → POST /danh-gia/da-danh-gia MỘT lần → thẻ ẩn', (await doi(t, async () => (await co(t)) === 0)) && P.da === 1 && P.mo === 0 && !P.tab.length);
  });
  them('da-404', { gio: [] }, async ({ t, ctx }) => {
    const P = await giaPos(ctx, { moi: MOI, da: KHONG('KHONG_TIM_THAY') });
    await vaoTk(t);
    await nutDa(t).click();
    k('A2 (3) POST /da-danh-gia 404 → ẩn thẻ, KHÔNG báo lỗi', (await doi(t, async () => (await co(t)) === 0)) && !/Không có lời mời/.test(await chu(t, '#account')) && P.da === 1);
  });
  them('da-loi-khac', { gio: [] }, async ({ t, ctx }) => {
    await giaPos(ctx, { moi: MOI, da: { st: 500, o: { error: 'Máy chủ bận, thử lại', code: 'LOI_MAY_CHU' } } });
    await vaoTk(t);
    await nutDa(t).click();
    k('A2 (3) POST /da-danh-gia lỗi khác (500) → hiện lời lỗi của POS, thẻ CÒN (khách bấm lại được)', (await doi(t, async () => /Máy chủ bận, thử lại/.test(await chu(t, '#account .dg-the')))) && (await co(t)) === 1);
  });
  them('doi-khach-roi-man', { gio: [] }, async ({ t, ctx }) => {
    const P = await giaPos(ctx, { moi: MOI });
    await vaoTk(t);
    await t.locator('#account .acc-out', { hasText: 'Đăng xuất' }).click();
    await t.waitForTimeout(600);
    k('A2 (4) sau Đăng xuất không còn thẻ trên màn; không POST nào tự bắn', !/dg-the/.test(await t.content()) && P.mo === 0 && P.da === 0);
  });

  for (const c of CA) await c();
}
