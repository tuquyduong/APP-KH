#!/usr/bin/env node
// THỬ KH-HD75 — hợp đồng v75 (KH-THEM-TT-2): App nói rõ "Hoàn vào tài khoản của bạn" khi đơn chưa huỷ và "Đền vào tài khoản của bạn". Bảy hàng đúng bảng "Ghi chú v75" của hợp đồng.
// Phần 1 tĩnh; Phần 2 Chi tiết đơn + Lịch sử đơn thật trong Chromium (KHONG_TRINH_DUYET=1 → bỏ). LUU_ANH_DIR=… để chụp ảnh. Chạy: node cong_cu/thu_KHHD75.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, f) => {
  let dung = false, loi = '';
  try { dung = f() === true; } catch (e) { loi = String(e && e.message).split('\n')[0]; }
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${loi ? `  — ${loi}` : ''}`); }
};
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const J = JSON.stringify;

// [mã, đơn POS trả (đơn 55.000 trả đủ), khoản App phải hiện, "Bạn đã trả thực" (null = không hiện)]
const HN = (so_tien, cach) => ({ so_tien, cach, luc: '2026-12-27T11:05:00' });
const D = (mp, den, huy, hn, sau, daHuy = false) => ({ tong: 55000, da_tra: 55000, trang_thai: daHuy ? 'cancelled' : 'completed', tien_trinh: daHuy ? 'da_huy' : 'xong', ly_do_huy: daHuy ? 'Khác' : null,
  hoan_vao_tai_khoan_mot_phan: mp, den_bu: den, hoan_vao_tai_khoan: huy, hoan_ngoai: hn, da_tra_sau_hoan: sau });
const BANG = [
  ['1', D(0, 0, null, [], 55000), [], null],
  ['2', D(15000, 0, null, [], 40000), [['tai_khoan', 15000]], 40000],
  ['3', D(5000, 0, null, [HN(7000, 'tien_mat'), HN(4000, 'chuyen_khoan')], 39000), [['tien_mat', 7000], ['chuyen_khoan', 4000], ['tai_khoan', 5000]], 39000],
  ['4', D(0, 10000, null, [], 45000), [['den', 10000]], 45000],
  ['5', D(15000, 10000, null, [], 30000), [['tai_khoan', 15000], ['den', 10000]], 30000],
  ['6', D(0, 10000, 45000, [], 0, true), [['den', 10000]], null],
  ['7', D(0, 10000, 45000, [], 45000, true), [['den', 10000]], null],
];

(async () => {
  const H = await nap('src/hoaDon.js'), IDX = await nap('src/noiDung/nd/index.js'), ND = await nap('src/noiDung/nd.js'), KK = await nap('src/kiemKhop/canTuPos.js');
  const hd = doc('thiet_ke/HOP_DONG_API_KH.md'), chep = doc('viec/KH-HD75/hop_dong_v75.md');
  const pb = (s) => +((/^PHIEN_BAN: (\d+)$/m.exec(s) || [])[1] || 0);
  k('A1 hợp đồng ≥ v75, có "Ghi chú v75" + hai trường mới ở cả hai cửa; bản chép v75 từng byte', () => pb(chep) === 75 && (pb(hd) === 75 ? hd === chep : pb(hd) > 75) && /### Ghi chú v75 /.test(hd)
    && ['"data[].hoan_vao_tai_khoan_mot_phan"', '"data[].den_bu"', '"don.hoan_vao_tai_khoan_mot_phan"', '"don.den_bu"'].every((x) => hd.includes(x)));
  k('A2 khoanQuanTra: đúng bảy hàng của bảng hợp đồng, giữ nguyên số POS và thứ tự', () => BANG.every(([, d, can]) => J(H.khoanQuanTra(d).map((x) => [x.cach, x.soTien])) === J(can)));
  k('A3 POS cũ (thiếu trường) / 0 / âm / lẻ / chuỗi / null → không có khoản', () => [{}, null, undefined, ...[0, -1, 1.5, '15000', null, true].map((v) => ({ hoan_vao_tai_khoan_mot_phan: v, den_bu: v }))].every((d) => H.khoanQuanTra(d).length === 0));
  k('A4 không sửa đơn gốc: gọi hai lần ra như nhau', () => { const d = BANG[2][1], truoc = J(d); H.khoanQuanTra(d); return J(d) === truoc && H.khoanQuanTra(d).length === 3; });
  k('A5 "Bạn đã trả thực" lấy số POS (đã trừ tiền đền); đơn huỷ → không', () => BANG.every(([ma, d, , tt]) => H.daTraSauHoan(d) === (ma === '1' ? 55000 : tt)));
  const muc = (x) => IDX.DANH_MUC.find((m) => m.khoa === x) || {};
  k('B1 bốn câu mới sửa được ở /admin; danh mục sạch', () => muc('dh.hoanNgoai.tai_khoan').macDinh === 'Quán đã hoàn {so} vào tài khoản của bạn' && muc('dh.hoanNgoai.den').macDinh === 'Quán đã đền {so} vào tài khoản của bạn'
    && muc('dh.ct.hoan.tai_khoan').macDinh === 'Hoàn vào tài khoản của bạn' && muc('dh.ct.hoan.den').macDinh === 'Đền vào tài khoản của bạn' && ND.kiemDanhMuc(IDX.DANH_MUC).length === 0);
  k('B2 trang Kiểm khớp dò hai trường mới ở /don và /don/:ma', () => ['don_hoan_v75', 'don_ds_hoan_v75'].every((m) => J(KK).includes(`"${m}"`)));
  k('B3 năm mã lỗi COMBO_* khách thấy có ô chữ, đúng nghĩa quầy; COMBO_CHI_VOUCHER_TIEN chỉ ở báo giá → không ô', () => !muc('loiQuay.COMBO_CHI_VOUCHER_TIEN').khoa && /chương trình khác/.test(muc('loiQuay.COMBO_KHONG_GOP').ten) && ['KHONG_HOP_LE', 'THIEU_O', 'MON_KHONG_DOI', 'MON_NGUNG', 'KHONG_GOP'].every((x) => hd.includes(`"COMBO_${x}"`) && muc(`loiQuay.COMBO_${x}`).loai === 'chu'));

  k('B4 mỗi khoản nối đúng câu của nó ở cả hai màn (cổng GitHub không có trình duyệt nên canh ở nguồn)', () => { const d = doc('src/pages/Don.jsx'); return ['tai_khoan', 'den'].every((x) => d.includes(`${x}: 'dh.hoanNgoai.${x}'`) && d.includes(`${x}: 'dh.ct.hoan.${x}'`)) && /if \(donVeTien\) lamMoi\(\[cuaToi\]\); \}, \[donVeTien\]\)/.test(d); });

  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1');
  else { try { pw = require('playwright'); } catch { console.log('  BỎ QUA: không có Playwright ở máy này'); } }
  if (pw) await trinhDuyet(pw);
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const goi = (await require('esbuild').build({
    stdin: { contents: "import './main.jsx';", resolveDir: path.join(GOC, 'src'), loader: 'jsx' }, bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  })).outputFiles[0].text;
  const cssTron = (f) => doc(f).replace(/@import\s+'\.\/([^']+)';/g, (_, t) => cssTron(path.posix.join(path.posix.dirname(f), t)));
  const css = [...doc('src/main.jsx').matchAll(/import '\.\/(giaoDien\/[^']+\.css)'/g)].map((m) => cssTron('src/' + m[1])).join('\n') + doc('src/giaoDien/chi_tiet_don.css');
  const HTML = doc('index.html').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>').replace('</head>', `<style>${css}</style></head>`);
  const DON = Object.fromEntries(BANG.map(([ma, d]) => [ma, { ma, so_hd: 'HD0' + ma, ngay: '2026-12-27T10:12:00', thanh_toan: 'paid', kenh: 'quay', cach_nhan: 'tai_quan', tra: [], giao: null, so_mon: 1, mon_dau: 'Trà A',
    mon: [{ ma: 'A', ten: 'Trà A', co: null, so_luong: 1, don_gia: 55000, thanh_tien: 55000, ghi_chu: null }], hoa_don: [{ loai: 'mon', trai: '1 x Trà A', phai: '55.000đ' }, { loai: 'tong', trai: 'TỔNG CỘNG', phai: '55.000đ', dam: true }], ...d }]));
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  let soLanToi = 0;
  const mo = async (ma, rong = 390, khoa = null) => {
    soLanToi = 0;
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(() => { localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); localStorage.setItem('kh_token', 'tok-A'); });
    await ctx.route('**/*', (r) => {
      const u = new URL(r.request().url()), p = u.pathname, json = (o) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ success: true, ...o }) });
      if (u.host !== 'kh.test') return r.abort();
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: HTML });
      const m = /\/don\/([^/]+)$/.exec(p);
      if (m) return json({ don: DON[m[1]] });
      if (p === '/api/kh/toi') soLanToi++;
      if (p === '/api/kh/don') return json({ trang: 1, con_nua: false, data: Object.values(DON) });
      if (p.endsWith('/toi')) return json({ khach: { sdt: '0909123456', ten: 'Linh', xung_ho: 'chi', hang: null } });
      return json({ data: [], points: 0, history: [], mon: [], token: 'tok-A' });
    });
    const t = await ctx.newPage(); const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    const ds = ma === 'LICHSU', man = ds ? '#orderhistory' : '#orderdetail';
    if (khoa) await ctx.addInitScript((gt) => localStorage.setItem('kh_nd_ban', JSON.stringify({ so_ban: 5, gia_tri: gt })), khoa);
    const [dau, sau] = ma.split('>');
    await t.goto(`http://kh.test/taikhoan/donhang${ds ? '' : '/' + dau}`);
    await t.waitForSelector(ds ? '#orderhistory .order-card' : '#orderdetail .ct-khoi');
    if (sau) { await t.waitForTimeout(250); await t.evaluate((m) => { history.pushState({ kh: 1 }, '', '/taikhoan/donhang/' + m); window.dispatchEvent(new PopStateEvent('popstate')); }, sau); await t.waitForSelector('#orderdetail >> text=Đền vào'); } await t.waitForTimeout(250);
    const chu = (await t.locator(man).innerText()).replace(/\s+/g, ' ');
    const the = ds ? (await t.locator('#orderhistory .order-card').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ')) : [];
    const tran = await t.evaluate((m) => [...document.querySelectorAll(`${m} .ct-khoi, ${m} .order-card`)].some((e) => e.scrollWidth > e.clientWidth + 1), man);
    if (process.env.LUU_ANH_DIR) await t.screenshot({ path: path.join(process.env.LUU_ANH_DIR, `${ma}_${rong}${khoa ? '_tat' : ''}.png`) });
    await ctx.close();
    return { chu, the, toi: soLanToi, ok: !tran && loi.length === 0 };
  };
  const CT = { tien_mat: 'Hoàn tiền mặt', chuyen_khoan: 'Hoàn chuyển khoản', tai_khoan: 'Hoàn vào tài khoản của bạn', den: 'Đền vào tài khoản của bạn' };
  const LS = { tien_mat: (s) => `Quán đã hoàn ${s} tiền mặt`, chuyen_khoan: (s) => `Quán đã hoàn ${s} chuyển khoản`, tai_khoan: (s) => `Quán đã hoàn ${s} vào tài khoản của bạn`, den: (s) => `Quán đã đền ${s} vào tài khoản của bạn` };
  const so = (n) => `${n / 1000}.000đ`;
  const lan = {};
  for (const [ma, , khoan, tt] of BANG) {
    const g = lan[ma] = await mo(ma);
    k(`C1 đơn hàng ${ma}: Chi tiết đơn hiện đúng ${khoan.length} khoản${tt ? ` và "Bạn đã trả thực ${so(tt)}"` : ', không "trả thực"'}`, () => g.ok && Object.keys(CT).every((c) => { const x = khoan.find(([y]) => y === c); return x ? new RegExp(`${CT[c]}[^−]*−${so(x[1]).replace('.', '\\.')}`).test(g.chu) : !g.chu.includes(CT[c]); })
      && (tt ? g.chu.includes(`Bạn đã trả thực ${so(tt)}`) : !g.chu.includes('trả thực')) && g.chu.includes('Quán đã hoàn') === khoan.length > 0);
  }
  k('C2 nhãn "Đã hoàn" khi có hoàn (kể cả vào tài khoản); chỉ đền thì vẫn "Hoàn thành"', () => /Đã hoàn /.test(lan['2'].chu.replace(/Quán đã hoàn/g, '')) && !/Đã hoàn /.test(lan['4'].chu.replace(/Quán đã hoàn/g, '')));
  k('C3 đơn huỷ có tiền đền: phần hoàn lúc huỷ và phần đền là hai dòng riêng', () => /45\.000đ/.test(lan['7'].chu) && /Đền vào tài khoản của bạn −10\.000đ/.test(lan['7'].chu));
  k('C4 có tiền về tài khoản → tải lại số dư một lần; đơn không có gì thì không', () => lan['2'].toi === lan['1'].toi + 1 && lan['4'].toi === lan['1'].toi + 1);
  for (const rong of [320, 360, 430, 1280]) {
    const ls = await mo('LICHSU', rong), ct = await mo('3', rong);
    k(`C5 [${rong}] Lịch sử đơn: mỗi khoản một dòng đúng đơn, đơn không có khoản thì không dòng nào; không tràn`, () => ls.ok && ct.ok && BANG.every(([ma, , khoan], i) => ls.the[i].includes(ma) && (ls.the[i].match(/Quán đã (hoàn|đền)/g) || []).length === khoan.length && khoan.every(([c, n]) => ls.the[i].includes(LS[c](so(n))))));
  }
  const chuyen = await mo('2>4');
  k('C7 chuyển thẳng từ đơn có tiền về sang đơn khác cũng có tiền về → tải lại số dư lần nữa', () => chuyen.toi === lan['2'].toi + 1 && /Đền vào tài khoản/.test(chuyen.chu));
  const tat = await mo('5', 390, { 'hien.don.hoanNgoai': false });
  k('C6 tắt ở /admin → khối ẩn hẳn', () => tat.ok && !/Quán đã hoàn|Đền vào/.test(tat.chu));
  await trinh.close();
}
