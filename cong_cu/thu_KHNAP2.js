#!/usr/bin/env node
// THỬ KH-NAP-2 — nút Nạp tiền ngay trong Menu: ô "Nạp tiền" (sau ô Thẻ thành viên, trước "Tất cả") + nhóm "Nạp tiền vào ví" (mỗi gói một thẻ có nút Nạp)
// → /uudai/vi/nap?goi=<ma> (luồng nạp KH-NAP-1, chưa đăng nhập thì qua Đăng nhập rồi quay về). KHÔNG đụng tiền: chỉ thêm lối vào.
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): đọc nguồn + danh mục · Phần 2: App thật trong Chromium, POS giả `/goi-nap` (khuôn thu_KHNAP1 / thu_KHGD1; máy giả dùng chung thu_KHMUA1b).
// Chạy: node cong_cu/thu_KHNAP2.js → dòng cuối "n đạt · m hỏng". Không có Playwright / KHONG_TRINH_DUYET=1 → phần 2 "BỎ QUA" (không tính ca).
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
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const doc = (f) => boChuThich(docTho(f));
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const thu = async (ten, f) => { try { await f(); } catch (e) { k(`${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } };
// Hàm đọc màu của K9 (chép từ thu_KHNAP1.js).
const docMau = (txt) => {
  const ra = new Set();
  for (const m of txt.matchAll(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b/g)) {
    let h = m[1].toLowerCase();
    if (h.length <= 4) h = [...h].map((c) => c + c).join('');
    ra.add([parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length === 8 ? Math.round(parseInt(h.slice(6, 8), 16) / 255 * 1000) / 1000 : 1].join(','));
  }
  for (const m of txt.matchAll(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)/g)) {
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    ra.add([+m[1], +m[2], +m[3], Math.round(a * 1000) / 1000].join(','));
  }
  return ra;
};

// Gói nạp POS giả — thứ tự quầy CỐ Ý không theo số tiền: 200K thưởng 10K, 100K thưởng 5K, 50K không thưởng.
const GOI = [{ ma: 2, ten: 'Gói 200K', tra: 200000, vao: 210000 }, { ma: 1, ten: 'Gói 100K', tra: 100000, vao: 105000 }, { ma: 3, ten: 'Nạp 50K', tra: 50000, vao: 50000 }];
const GOI_DAI = [{ ma: 7, ten: 'Gói nạp thành viên vàng mùa lễ hội 2026.', tra: 10000000, vao: 11000000 }, ...GOI.slice(1)]; // tên 40 ký tự, số 10.000.000đ
const HANG = [{ id: 2, ten: 'Vàng', phan_tram: 3, phan_tram_nhom_dac_biet: 4, chi_cap: false, goi: [{ so_thang: 3, gia: 295000 }], thu_bac: 2, gia_the: 100000, thu_tu: 2, quyen_loi: [] }];
const MENU = [
  { ma: 'TLB', ten: 'Trà Lục Bảo', nhom: 'Trà Đông Y', gia: 30000, con_hang: true, ton_cu: false, ton_luc: null, gia_hang: [] },
  { ma: 'juice_1', ten: 'Hồng Tân Sinh', nhom: 'Trà Đông Y', gia: 35000, con_hang: true, ton_cu: false, ton_luc: null, gia_hang: [], nhu_cau: ['dep_da', 'bo_khi'] }, // nhu cầu "Đẹp da" / "Bổ khí" từ POS (KH-ND-2; trước: noiDung/mon.js) → Trang chủ hiện ô nhu cầu
  { ma: 'CFM', ten: 'Cà phê Muối', nhom: 'Cà phê', gia: 39000, con_hang: true, ton_cu: false, ton_luc: null, gia_hang: [] },
];
const SDT = '0909123456';
const BAT_ND = (o) => JSON.stringify({ so_ban: 3, gia_tri: o });

(async () => {
  console.log('Phần 1 — đọc nguồn, danh mục');
  // KH-NAP-UUDAI: thẻ gói + nút Nạp nằm ở khối DÙNG CHUNG src/components/KhoiGoiNap.jsx (Menu và Ưu đãi cùng dùng) — các ca đọc nguồn Menu đọc cả tệp đó.
  const khoi = doc('src/components/KhoiGoiNap.jsx'), menuRieng = doc('src/pages/Menu.jsx');
  const menu = menuRieng + khoi, app = doc('src/App.jsx'), css = docTho('src/giaoDien/menu_nap.css');

  await thu('A1', async () => {
    k("A1 Menu.jsx: NAP_SLUG = 'nap-tien' (slug riêng, khác THE_SLUG / GV_SLUG)", /const NAP_SLUG = 'nap-tien'/.test(menu));
    k('A1 Menu.jsx: ô Nạp đứng NGAY SAU ô Thẻ, trước "Tất cả" (một nguồn oChon cho cả cat-tiles và cat-mini)', /\.\.\.oThe,\s*\.\.\.oNap,\s*\{ \.\.\.TAT_CA/.test(menu));
    k('A1 Menu.jsx: mã nhóm POS trùng slug nap-tien không có ô riêng (nhomCo lọc NAP_SLUG như THE_SLUG)', /s !== THE_SLUG && s !== NAP_SLUG/.test(menu));
    k('A1 Menu.jsx: đã chọn ô Nạp thì nhom = NAP_SLUG (nhóm Thẻ không lẫn vào)', /chonNap \? NAP_SLUG/.test(menu));
    k("A1 Menu.jsx: biểu tượng ô / tiêu đề nhóm Nạp = ví (IcoVe wallet), không phải sprite En 'token' (đèn lồng)", /ve: 'wallet'/.test(menu) && /<IcoVe ten="wallet"/.test(menu) && !/token/.test(menu));
    k('K5 Menu.jsx: câu "không khớp" chỉ bị bỏ khi ô thẻ / ô nạp đang chọn VÀ chưa tìm (chonKhoi), không bỏ khi đã gõ tìm', /const chonKhoi = \(chonThe \|\| chonNap\) && !q/.test(menu) && /loc\.length === 0 && !chonKhoi/.test(menu));
    k('K5 Menu.jsx: gói nạp hỏi lại mỗi lần bấm tab Menu (cuaGoiNap.napNeuCu theo lanVao) — Menu nằm trong cây, không tự gắn lại — và NGẦM (ngam), không vòng giữa màn (thu_KHNHANH2 A1)', /useEffect\(\(\) => \{ ngam\(\(\) => cuaGoiNap\.napNeuCu\(\)\); \}, \[lanVao\]\)/.test(menu));
  });
  await thu('A2', async () => {
    k("A2 Menu.jsx: điều kiện hiện = có gói (goiNapDs của cuaGoiNap) VÀ hien.vt.nap VÀ hien.menu.nap", /goiNapDs\(dungKho\(cuaGoiNap\.kho\)\.dl\)/.test(menu) && /ndHien\('hien\.vt\.nap'\)/.test(menu) && /ndHien\('hien\.menu\.nap'\)/.test(menu));
    k('A2 Menu.jsx: không đọc lỗi của /goi-nap (lỗi → ẩn lặng)', !/cuaGoiNap\)\.loi|goiNap\.loi/.test(menu));
  });
  await thu('A3-A4', async () => {
    k('A3 Menu.jsx: không ô chọn (radio), không sắp xếp lại gói', !/radio|aria-checked/.test(menu) && !/dsGoi\.(slice\()?[^;]*\.sort\(|\.sort\([^)]*\)[^;]*dsGoi/.test(menu));
    k('A3 Menu.jsx: thẻ gói dùng lại lớp vt-goi, chữ vt.goi.so / vt.goi.thuong / vt.goi.nho, nhãn thưởng từ thuongGoi', /vt-goi/.test(menu) && /vt\.goi\.so/.test(menu) && /vt\.goi\.thuong/.test(menu) && /vt\.goi\.nho/.test(menu) && /thuongGoi\(/.test(menu));
    k('A4 Menu.jsx: nút Nạp gọi moNapGoi(mã gói)', /moNapGoi\(\w+\.ma\)/.test(menu) && /moNapGoi/.test(menu.split('export default function Menu')[1].split(')')[0]));
    k('A4 KH-NAP-UUDAI: thẻ gói + nút Nạp ở khối dùng chung KhoiGoiNap.jsx; Menu vẽ <KhoiGoiNap moNapGoi={moNapGoi} …> (tiêu đề cat-title menu.nap.tieuDe), không tự vẽ thẻ gói',
      /moNapGoi\(g\.ma\)/.test(khoi) && /className="vt-goi mn-nap-goi"/.test(khoi) && /<KhoiGoiNap moNapGoi=\{moNapGoi\} tieuDe=\{<div className="cat-title" \{\.\.\.ndDau\('menu\.nap\.tieuDe'\)\}>/.test(menuRieng) && !/vt-goi/.test(menuRieng));
    k("A4 App.jsx: <Menu … moNapGoi={(ma) => di(taoDuongDan('napvi', { goi: ma }))} />", /<Menu [^\n]*moNapGoi=\{\(ma\) => di\(taoDuongDan\('napvi', \{ goi: ma \}\)\)\}/.test(app));
  });
  await thu('A5', async () => {
    const demo = docTho('thiet_ke/app_kh_demo.html').replace(/data:[^"')\s]{100,}/g, '');
    const demoMau = docMau(demo), la = [...docMau(css)].filter((c) => !demoMau.has(c));
    k('A5 menu_nap.css có, 0 màu ngoài demo (thuật toán K9)', css.length > 60 && la.length === 0, la.join(' · '));
    const lop = [...boChuThich(css).matchAll(/(?<![\w-])\.([a-z][\w-]*)/g)].map((m) => m[1]);
    k('A5 lớp trong menu_nap.css đều tiền tố mn-nap- hoặc vt-goi (dùng lại)', lop.length > 0 && lop.every((x) => /^(mn-nap-|vt-goi)/.test(x)), [...new Set(lop.filter((x) => !/^(mn-nap-|vt-goi)/.test(x)))].join(', '));
    k('A5 Menu.jsx nạp menu_nap.css và vi_tien.css (lớp vt-goi*)', /import '\.\.\/giaoDien\/menu_nap\.css'/.test(docTho('src/pages/Menu.jsx')) && /import '\.\.\/giaoDien\/vi_tien\.css'/.test(docTho('src/pages/Menu.jsx')));
  });
  await thu('A6', async () => {
    const ND = await nap('src/noiDung/nd.js'), IDX = await nap('src/noiDung/nd/index.js');
    const DM = Object.fromEntries(IDX.DANH_MUC.map((m) => [m.khoa, m]));
    const MAC = { 'menu.nap.ten': 'Nạp tiền', 'menu.nap.tieuDe': 'Nạp tiền vào ví', 'menu.nap.phu': 'Nạp trước, trả bằng số dư khi mua — gói lớn có thưởng.', 'menu.nap.nut': 'Nạp' };
    const sai = Object.entries(MAC).filter(([kh, v]) => !DM[kh] || DM[kh].khoaBoi || DM[kh].loai !== 'chu' || DM[kh].macDinh !== v).map(([kh]) => kh);
    k('A6 bốn chữ mới (ô, tiêu đề nhóm, dòng phụ, nút Nạp) có trong danh mục, sửa được, đúng chữ mặc định', sai.length === 0, sai.join(', '));
    k('A6 menu.nap.aria (câu đọc nút Nạp, có {ten} {tra} {vao}) sửa được', !!DM['menu.nap.aria'] && !DM['menu.nap.aria'].khoaBoi && ['ten', 'tra', 'vao'].every((b) => (DM['menu.nap.aria'].bien || []).includes(b)));
    k('A6 công tắc hien.menu.nap: loại battat, mặc định BẬT, màn Menu', !!DM['hien.menu.nap'] && DM['hien.menu.nap'].loai === 'battat' && DM['hien.menu.nap'].macDinh === true && DM['hien.menu.nap'].man === 'Menu');
    k('A6 kiemDanhMuc sạch', ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 3).join(' | '));
    k('A6 Menu.jsx gắn data-nd cho chữ mới (ndDau menu.nap.*)', ['menu.nap.tieuDe', 'menu.nap.phu', 'menu.nap.nut'].every((kh) => menu.includes(`'${kh}'`) || menu.includes(`"${kh}"`)) &&/khoa: 'menu\.nap\.ten'/.test(menu));
  });

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await thu('Chromium', () => trinhDuyet(pw));
  }
  console.log(`  (chạy hết ${Math.round(process.uptime())} giây — bộ kiểm cắt ở 120 giây)`);
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const { dungMay } = require('./thu_KHMUA1b.js');
  const { may, mo, chu, doi, doiChu, tranNgang, chup } = await dungMay(pw, k);
  const khongDuoi = new Set(fs.readdirSync(path.join(GOC, 'src/giaoDien')));
  // CSS của tệp do component nhập (không nằm trong main.jsx nên máy giả chưa nạp): nạp thêm các tệp còn lại, menu_nap.css sau cùng.
  const cssThem = (() => {
    const trongMain = new Set([...docTho('src/main.jsx').matchAll(/giaoDien\/([\w]+\.css)/g)].map((m) => m[1]));
    const ds = [...khongDuoi].filter((f) => /\.css$/.test(f) && !trongMain.has(f) && !/^demo|^giaoDien\.css$/.test(f) && f !== 'menu_nap.css').sort();
    return [...ds, 'menu_nap.css'].filter((f) => khongDuoi.has(f)).map((f) => docTho('src/giaoDien/' + f)).join('\n');
  })();
  const giaPos = async (ctx, S) => {
    await ctx.addInitScript(({ nd, dn }) => {
      if (location.protocol !== 'http:' || sessionStorage.getItem('da_gieo_nap2')) return;
      sessionStorage.setItem('da_gieo_nap2', '1');
      if (nd) localStorage.setItem('kh_nd_ban', nd);
      if (!dn) localStorage.setItem('kh_sdt_may', '0909123456'); // máy đã dùng: màn Đăng nhập chỉ hỏi mật khẩu
    }, { nd: S.nd || '', dn: S.dn !== false });
    await ctx.route(/\/api\/kh\//, async (r) => {
      const req = r.request(), duong = new URL(req.url()).pathname.slice('/api/kh'.length), pt = req.method();
      let than = null; try { than = JSON.parse(req.postData() || 'null'); } catch { /* không thân */ }
      const json = (st, o) => r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
      if (duong === '/hang') return json(200, { success: true, data: HANG });
      if (duong === '/menu') return json(200, { success: true, data: MENU });
      if (duong === '/goi-nap') { S.goiNapGoi++; return S.goiLoi ? json(500, { error: 'Lỗi máy chủ', code: 'LOI_MAY_CHU' }) : json(200, { success: true, data: S.goiNap }); }
      if (duong === '/dang-nhap/mat-khau' && pt === 'POST') return json(200, { success: true, token: 'tok-A', khach: { sdt: SDT, ten: 'Linh', ngay_tao: '2026-10-30T08:00:00', xung_ho: 'chi', dia_chi: null, ngay_sinh: null, qr: 'QR', hang: null, so_du_vi: 0, co_mat_khau: true, co_pin: true } });
      if (duong === '/gio/bao-gia') {
        S.bgThan.push(than);
        const n = than && Array.isArray(than.mon) ? than.mon.find((m) => m.loai === 'nap') : null;
        const g = n && S.goiNap.find((x) => x.ma === n.ma_goi);
        if (!g) return json(400, { error: 'Gói nạp này không còn bán', code: 'GOI_NAP_KHONG_CO' });
        return json(200, { success: true, dong: [{ loai: 'nap', ma_goi: g.ma, ma: null, so_luong: 1, don_gia: g.tra, thanh_tien: g.tra }], tam_tinh: g.tra, giam: [], phi_giao: 0, tong: g.tra, ma_giam_loi: null, voucher_loi: [] });
      }
      return r.fallback();
    });
  };
  const CA = [];
  const them = (ten, opt, S0, f) => CA.push(() => may(ten, { gio: [], rong: opt.rong || 390, dn: opt.dn !== false }, async (a) => {
    const S = { goiNap: GOI, goiLoi: false, goiNapGoi: 0, bgThan: [], nd: '', dn: opt.dn, ...S0 };
    await giaPos(a.ctx, S);
    return f({ ...a, S });
  }));
  const url = (t) => { const u = new URL(t.url()); return u.pathname + u.search; };
  const doiUrl = (t, mau) => doi(t, async () => mau.test(url(t)));
  const vaoMenu = async (t, duong = '/menu') => { await t.goto('http://kh.test' + duong); await t.waitForSelector('.phone'); await t.addStyleTag({ content: cssThem }); await t.waitForSelector('.cat-tiles .ct'); };
  const tenO = (t) => t.evaluate(() => [...document.querySelectorAll('.cat-tiles .ct b')].map((e) => e.textContent.trim()));
  const tenMini = (t) => t.evaluate(() => [...document.querySelectorAll('.cat-mini .cm')].map((e) => e.getAttribute('title')));
  const theGoi = (t) => t.evaluate(() => [...document.querySelectorAll('#catGrid .mn-nap .vt-goi')].map((e) => ({
    ten: (e.querySelector('.vt-goi-ten') || {}).textContent, so: (e.querySelector('.vt-goi-so') || {}).textContent, thuong: ((e.querySelector('.vt-goi-thuong') || {}).textContent || '').trim(), nut: ((e.querySelector('.mn-nap-nut') || {}).textContent || '').trim(), radio: e.getAttribute('role') === 'radio' })));
  const co = async (t, sel) => (await t.locator(sel).count()) > 0;
  const nutDat = (t) => t.locator('#checkout .nut-dat').first();

  them('co-goi 390 — ô, nhóm, thứ tự, nhãn thưởng', {}, {}, async ({ t }) => {
    await vaoMenu(t);
    await doi(t, async () => (await tenO(t)).includes('Nạp tiền'));
    const o = await tenO(t), m = await tenMini(t);
    const i = o.indexOf('Nạp tiền');
    k('A1 có gói → ô "Nạp tiền" đứng NGAY SAU "Thẻ thành viên" và ngay trước "Tất cả" (cat-tiles)', i > 0 && o[i - 1] === 'Thẻ thành viên' && o[i + 1] === 'Tất cả' && i + 2 === o.length, JSON.stringify(o));
    const j = m.indexOf('Nạp tiền');
    const bt = await t.evaluate(() => { const e = [...document.querySelectorAll('.cat-tiles .ct')].find((x) => x.textContent.includes('Nạp tiền')); return e ? { ve: !!e.querySelector('svg.ico'), men: !!e.querySelector('svg.en') } : null; });
    k('A1 ô Nạp vẽ biểu tượng ví nét đơn (svg.ico), không phải tranh men (svg.en)', !!bt && bt.ve && !bt.men, JSON.stringify(bt));
    k('A1 …và ở hàng ô nhỏ cat-mini (cùng thứ tự)',j > 0 && m[j - 1] === 'Thẻ thành viên' && m[j + 1] === 'Tất cả' && j + 2 === m.length, JSON.stringify(m));
    await doi(t, async () => co(t, '#catGrid .mn-nap'));
    const g = await theGoi(t);
    k('A3 "Tất cả": nhóm có đủ 3 thẻ ĐÚNG thứ tự /goi-nap (200K, 100K, 50K), mỗi thẻ một nút "Nạp", không ô chọn', JSON.stringify(g.map((x) => x.ten)) === JSON.stringify(['Gói 200K', 'Gói 100K', 'Nạp 50K']) && g.every((x) => x.nut === 'Nạp' && !x.radio), JSON.stringify(g));
    k('A3 dòng "Trả X → vào ví Y" đúng từng gói', JSON.stringify(g.map((x) => x.so)) === JSON.stringify(['Trả 200.000đ → vào ví 210.000đ', 'Trả 100.000đ → vào ví 105.000đ', 'Trả 50.000đ → vào ví 50.000đ']), JSON.stringify(g.map((x) => x.so)));
    k('A3 nhãn thưởng: 200K "+10.000đ", 100K "+5.000đ", gói 50K (không thưởng) KHÔNG nhãn', JSON.stringify(g.map((x) => x.thuong)) === JSON.stringify(['+10.000đ', '+5.000đ', '']), JSON.stringify(g.map((x) => x.thuong)));
    const tx = await t.evaluate(() => { const e = document.querySelector('#catGrid .mn-nap'); return e ? { tieu: (e.querySelector('.cat-title') || {}).textContent, phu: (e.querySelector('.mn-nap-phu') || {}).textContent, nho: (e.querySelector('.vt-goi-nho') || {}).textContent } : null; });
    k('A3 tiêu đề "Nạp tiền vào ví" + dòng phụ + dòng nhỏ cuối nhóm (vt.goi.nho)', !!tx && /Nạp tiền vào ví/.test(tx.tieu) && tx.phu === 'Nạp trước, trả bằng số dư khi mua — gói lớn có thưởng.' && /Chỉ trả bằng chuyển khoản QR\. Tiền đã nạp không hoàn lại\./.test(tx.nho), JSON.stringify(tx));
    const sau = await t.evaluate(() => { const a = document.querySelector('#catGrid .the-luoi'), b = document.querySelector('#catGrid .mn-nap'); return !!a && !!b && !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING); });
    k('A3 "Tất cả": nhóm Nạp đứng SAU nhóm Thẻ thành viên', sau);
    await chup(t, 'menu_nap_tat_ca_390');
    await t.fill('.search-box input', 'trà');
    await t.waitForTimeout(200);
    k('A3 đang tìm món → KHÔNG hiện nhóm Nạp', !(await co(t, '#catGrid .mn-nap')));
    await t.fill('.search-box input', '');
    await doi(t, async () => co(t, '#catGrid .mn-nap'));
    await t.locator('.cat-tiles .ct', { hasText: 'Nạp tiền' }).click();
    await doiUrl(t, /^\/menu\/nap-tien$/);
    await t.fill('.search-box input', 'zzzz');
    k('K5 đang ở ô Nạp mà gõ tìm không ra món → hiện câu "Chưa có món phù hợp" (không để trống), không nhóm Nạp', (await doi(t, async () => co(t, '#catGrid .empty-note'))) && !(await co(t, '#catGrid .mn-nap')));
    await t.fill('.search-box input', '');
    await doi(t, async () => co(t, '#catGrid .mn-nap'));
    k('A1 chọn ô Nạp → /menu/nap-tien', await doiUrl(t, /^\/menu\/nap-tien$/), url(t));
    await t.waitForTimeout(250);
    k('A3 chọn ô Nạp → có nhóm Nạp, KHÔNG nhóm Thẻ, KHÔNG lưới món, không câu "chưa có món"', (await co(t, '#catGrid .mn-nap')) && !(await co(t, '#catGrid .the-luoi')) && !(await co(t, '#catGrid .grid2')) && !(await co(t, '#catGrid .empty-note')));
    await chup(t, 'menu_nap_chon_390');
    await t.locator('.cat-tiles .ct', { hasText: 'Thẻ thành viên' }).click();
    await doiUrl(t, /^\/menu\/the-thanh-vien$/); await t.waitForTimeout(250);
    k('A3 chọn ô Thẻ → có nhóm Thẻ, KHÔNG nhóm Nạp', (await co(t, '#catGrid .the-luoi')) && !(await co(t, '#catGrid .mn-nap')));
    k('[390] không tràn ngang', !(await tranNgang(t)));
  });

  them('bam-nap da dang nhap', {}, {}, async ({ t, S }) => {
    await vaoMenu(t);
    await doi(t, async () => co(t, '#catGrid .mn-nap'));
    await t.locator('#catGrid .mn-nap .vt-goi').nth(1).locator('.mn-nap-nut').click(); // gói 100K = mã 1 (thứ hai trong danh sách)
    k('A4 bấm Nạp ở "Tất cả" (gói 100K, mã 1) → /uudai/vi/nap?goi=1', await doiUrl(t, /^\/uudai\/vi\/nap\?goi=1$/), url(t));
    k('A4 màn Thanh toán nạp hiện đúng 100.000đ', await doi(t, async () => /100\.000đ/.test(await nutDat(t).innerText().catch(() => ''))), await nutDat(t).innerText().catch(() => ''));
    k('A4 POS nhận báo giá đúng { loai: nap, ma_goi: 1 }', S.bgThan.some((b) => b && Array.isArray(b.mon) && b.mon.length === 1 && b.mon[0].loai === 'nap' && b.mon[0].ma_goi === 1), JSON.stringify(S.bgThan));
    await vaoMenu(t, '/menu/nap-tien');
    await doi(t, async () => co(t, '#catGrid .mn-nap'));
    await t.locator('#catGrid .mn-nap .vt-goi').nth(2).locator('.mn-nap-nut').click(); // gói 50K = mã 3
    k('A4 bấm Nạp ở nhóm đã chọn (gói 50K, mã 3) → /uudai/vi/nap?goi=3', await doiUrl(t, /^\/uudai\/vi\/nap\?goi=3$/), url(t));
    await t.goto('http://kh.test/uudai/vi?nap=1'); await t.waitForSelector('.phone');
    k('K5 luồng cũ Ví › Nạp tiền (bảng chọn gói ?nap=1) vẫn mở như cũ', await doiChu(t, '.bang-noi', /Chọn gói nạp/), await chu(t, '.bang-noi'));
  });

  them('bam-nap chua dang nhap', { dn: false }, {}, async ({ t, S }) => {
    await vaoMenu(t, '/menu/nap-tien');
    await doi(t, async () => co(t, '#catGrid .mn-nap'));
    k('A2 chưa đăng nhập vẫn thấy ô + nhóm Nạp (cửa /goi-nap công khai)', (await tenO(t)).includes('Nạp tiền'));
    await t.locator('#catGrid .mn-nap .vt-goi').nth(0).locator('.mn-nap-nut').click(); // gói 200K = mã 2
    k('A4 chưa đăng nhập → bấm Nạp → màn Đăng nhập (/dangnhap?tiep=…)', await doiUrl(t, /^\/dangnhap/), url(t));
    await t.waitForSelector('#login #mat-khau');
    await t.fill('#login #mat-khau', 'matkhau99');
    await t.locator('#login .checkout-btn', { hasText: 'Đăng nhập' }).click();
    k('A4 đăng nhập xong → về ĐÚNG Thanh toán nạp gói đó /uudai/vi/nap?goi=2', await doiUrl(t, /^\/uudai\/vi\/nap\?goi=2$/), url(t));
    k('A4 …và Thanh toán nạp hiện đúng 200.000đ', await doi(t, async () => /200\.000đ/.test(await nutDat(t).innerText().catch(() => ''))), await nutDat(t).innerText().catch(() => ''));
  });

  them('loc nhu cau — không nhóm Nạp', {}, {}, async ({ t }) => {
    await t.goto('http://kh.test/trangchu'); await t.waitForSelector('.phone');
    await t.waitForSelector('#home .need');
    await t.locator('#home .need').first().click();
    k('A3 lọc theo nhu cầu từ Trang chủ → sang Menu, thanh "Đang lọc theo" hiện', await doiUrl(t, /^\/menu/) && await doi(t, async () => co(t, '.active-filter-bar.show')), url(t));
    await t.addStyleTag({ content: cssThem });
    await t.waitForTimeout(400);
    k('A3 đang lọc nhu cầu → KHÔNG hiện nhóm Nạp (ô Nạp vẫn còn)', !(await co(t, '#catGrid .mn-nap')) && (await tenO(t)).includes('Nạp tiền'));
    await t.locator('.active-filter-bar .x').click();
    k('A3 bỏ lọc → nhóm Nạp hiện lại ở "Tất cả"', await doi(t, async () => co(t, '#catGrid .mn-nap')));
  });

  them('goi-nap lỗi lúc mở, bấm lại tab Menu → ô Nạp hiện', {}, { goiLoi: true }, async ({ t, S }) => {
    await vaoMenu(t);
    await doi(t, async () => S.goiNapGoi > 0);
    await t.waitForTimeout(300);
    k('K5 /goi-nap lỗi lúc mở → chưa có ô Nạp', !(await tenO(t)).includes('Nạp tiền'));
    S.goiLoi = false;
    await t.locator('.tabbar').getByText('Menu', { exact: true }).click();
    k('K5 POS hết lỗi, khách bấm lại tab Menu → ô + nhóm Nạp hiện (không phải ghé Ưu đãi / Ví)', await doi(t, async () => (await tenO(t)).includes('Nạp tiền')) && await doi(t, async () => co(t, '#catGrid .mn-nap')));
  });

  const AN = [
    ['an: không có gói', { goiNap: [] }],
    ['an: /goi-nap lỗi 500', { goiLoi: true }],
    ['an: hien.vt.nap tắt', { nd: BAT_ND({ 'hien.vt.nap': false }) }],
    ['an: hien.menu.nap tắt', { nd: BAT_ND({ 'hien.menu.nap': false }) }],
  ];
  for (const [ten, S0] of AN) {
    them(ten, {}, S0, async ({ t, S }) => {
      await vaoMenu(t);
      await doi(t, async () => S.goiNapGoi > 0);
      await t.waitForTimeout(500);
      const o = await tenO(t), m = await tenMini(t);
      k(`A2 [${ten}] không ô Nạp (cat-tiles + cat-mini), ô Thẻ và "Tất cả" vẫn còn`, !o.includes('Nạp tiền') && !m.includes('Nạp tiền') && o.includes('Thẻ thành viên') && o.includes('Tất cả'), JSON.stringify(o));
      k(`A2 [${ten}] không nhóm Nạp ở "Tất cả", không câu lỗi trong Menu`, !(await co(t, '#catGrid .mn-nap')) && !/Lỗi|lỗi/.test(await chu(t, '#catalog')));
      await vaoMenu(t, '/menu/nap-tien');
      await t.waitForTimeout(500);
      k(`A2 [${ten}] mở thẳng /menu/nap-tien → không nhóm Nạp (rơi về "Tất cả")`, !(await co(t, '#catGrid .mn-nap')) && (await t.locator('.cat-tiles .ct.on').first().innerText()).trim() === 'Tất cả');
    });
  }

  for (const rong of [360, 768, 1280]) {
    them(`vua-khit ${rong}`, { rong }, { goiNap: GOI_DAI }, async ({ t }) => {
      await vaoMenu(t, '/menu/nap-tien');
      await doi(t, async () => co(t, '#catGrid .mn-nap'));
      const dh = await t.evaluate(() => { const the = [...document.querySelectorAll('#catGrid .mn-nap .vt-goi')].map((e) => { const b = e.getBoundingClientRect(), n = e.querySelector('.mn-nap-nut').getBoundingClientRect(); return { tran: e.scrollWidth > e.clientWidth + 1, nutRa: n.right > b.right + 0.5 || n.left < b.left - 0.5 }; }); return { the, ten: ((document.querySelector('#catGrid .mn-nap .vt-goi-ten') || {}).textContent || '').length }; });
      k(`A5 [${rong}] tên gói 40 ký tự + số 10.000.000đ: thẻ không tràn, nút Nạp nằm trong thẻ`, dh.ten === 40 && dh.the.length === 3 && dh.the.every((x) => !x.tran && !x.nutRa), JSON.stringify(dh));
      k(`A5 [${rong}] không tràn ngang cả trang`, !(await tranNgang(t)));
      await chup(t, `menu_nap_${rong}`);
    });
  }

  await Promise.all(CA.map((f) => f()));
}
