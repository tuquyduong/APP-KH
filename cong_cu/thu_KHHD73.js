#!/usr/bin/env node
// THỬ KH-HD73 (hợp đồng v73 OTP-QUAY-2): tin "Đăng nhập bằng mã tại quầy" trong hộp tin + tin đẩy. Chữ tin do POS soạn, App chỉ thêm nhãn "Tài khoản" + nút "Không phải bạn? Đổi mật khẩu".
// Phần 1 tĩnh / thuần; phần 2 Chromium + POS giả (KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA). Chạy: node cong_cu/thu_KHHD73.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message) }; } };
const J = JSON.stringify;
const khoMay = new Map();
globalThis.localStorage = { getItem: (x) => (khoMay.has(x) ? khoMay.get(x) : null), setItem: (x, v) => khoMay.set(x, String(v)), removeItem: (x) => khoMay.delete(x) };
const GOI = [];
globalThis.fetch = async (u, o) => { GOI.push(`${o && o.method} ${u}`); return { ok: true, status: 200, json: async () => ({}) }; };

const TIN_Q = { id: 'q7', nhom: 'tai_khoan', tieu_de: 'Đăng nhập bằng mã tại quầy', noi_dung: 'Tài khoản của bạn vừa đăng nhập bằng mã cấp tại quầy lúc 10:05 09/12.', luc: '2026-12-09T10:05:00', het_han: null, mo: 'trang_chu' };
const DAY = { tieu_de: TIN_Q.tieu_de, noi_dung: TIN_Q.noi_dung, loai: 'dang_nhap_quay' };

function napSW() {
  const S = { tin: [], mo: [] }, nghe = {};
  const khoGia = { put: async () => {}, match: async () => undefined, keys: async () => [], delete: async () => true };
  const self = {
    location: { origin: 'https://tuquyduong.com' }, addEventListener: (t, f) => { (nghe[t] = nghe[t] || []).push(f); }, skipWaiting: () => {},
    registration: { showNotification: async (t, o) => { S.tin.push({ t, o }); } },
    clients: { claim: () => {}, openWindow: async (u) => { S.mo.push(u); return null; }, matchAll: async () => [] },
  };
  vm.runInContext(docTho('public/sw.js'), vm.createContext({ self, caches: { open: async () => khoGia, match: async () => undefined, keys: async () => [], delete: async () => true }, fetch: () => new Promise(() => {}), Response, URL, URLSearchParams, setTimeout, clearTimeout, Promise, JSON }), { filename: 'sw.js' });
  const phat = async (ten, e) => { const c = []; (nghe[ten] || []).forEach((f) => f({ waitUntil: (p) => c.push(p), ...e })); await Promise.all(c); };
  return { S, phat };
}
async function chamDay(o) {
  const { S, phat } = napSW();
  await phat('push', { data: { json: () => o } });
  await phat('notificationclick', { notification: { close() {}, data: S.tin[0].o.data } });
  return { tin: S.tin[0], mo: S.mo[0] };
}

(async () => {
  console.log('Phần 1 — hợp đồng, luật tin, tin đẩy');
  const hd = docTho('thiet_ke/HOP_DONG_API_KH.md');
  const pb = Number((/^PHIEN_BAN: (\d+)$/m.exec(hd) || [])[1]);
  k('A1 hợp đồng ≥ v73, có "Ghi chú v73"', pb >= 73 && /### Ghi chú v73 /.test(hd), pb);
  const H = await nap('src/hopTin.js'), M = await nap('src/moTin.js'), IP = await nap('src/iphone.js');
  const t = H.docTin(TIN_Q);
  k('B1 tin nhóm "tai_khoan" giữ đúng nhóm, chữ POS nguyên văn', !!t && t.nhom === 'tai_khoan' && t.tieuDe === TIN_Q.tieu_de && t.noiDung === TIN_Q.noi_dung, J(t));
  k('B1 nhóm lạ khác vẫn hiện như Tin quán', H.docTin({ ...TIN_Q, nhom: 'gi_do' }).nhom === 'tin_quan');
  GOI.length = 0; khoMay.clear();
  H.chamMotTin('q7', 'hop'); H.chamMotTin('d5', 'hop'); const rieng = GOI.length; H.chamMotTin('31', 'hop'); await new Promise((r) => setTimeout(r, 20));
  k('B2 chạm tin q7 (và tin đơn d5) KHÔNG gọi /cham nhưng nhớ đã đọc; tin quán vẫn gọi', rieng === 0 && GOI.length === 1 && /\/thong-bao\/31\/cham/.test(GOI[0]) && H.docDaDoc().has('q7'), J(GOI));
  k('B3 App iPhone: chạm tin đẩy dang_nhap_quay → /thongbao; tin đơn, tin ưu đãi như cũ', IP.duongTuTin({ loai: 'dang_nhap_quay' }) === '/thongbao'
    && IP.duongTuTin({ loai: 'don_san_sang', ma_don: 'A5' }) === '/don/A5' && IP.duongTuTin({ loai: 'khuyen_mai', mo: 'menu', id: '3' }) === '/trangchu?mo=menu&tin=3', IP.duongTuTin({ loai: 'dang_nhap_quay' }));
  const w = await chamDay(DAY);
  k('B4 web: tin đẩy hiện chữ POS, chạm → /thongbao', w.tin.t === DAY.tieu_de && w.tin.o.body === DAY.noi_dung && w.mo === 'https://tuquyduong.com/thongbao', J(w));
  const w2 = await chamDay({ tieu_de: 'x', noi_dung: 'y', loai: 'don_san_sang', ma_don: 'A5' });
  k('B4 web: tin đơn vẫn mở /don/A5, dữ liệu tin không đổi', w2.mo === 'https://tuquyduong.com/don/A5' && J(w2.tin.o.data) === J({ ma_don: 'A5' }), J(w2));
  const DM = Object.fromEntries(((await nap('src/noiDung/nd/index.js')).DANH_MUC || []).map((m) => [m.khoa, m]));
  k('B5 hai chữ mới sửa được ở /admin, cùng nhóm Hộp tin', ['tin.nhom.tai_khoan', 'tin.khongPhai'].every((x) => DM[x] && DM[x].man === DM['tin.tieuDe'].man));
  void M;

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  try { pw = require('playwright'); } catch { /* không có */ }
  if (process.env.KHONG_TRINH_DUYET === '1' || !pw) console.log('  BỎ QUA: không có trình duyệt / KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else await trinhDuyet(pw).catch((x) => k('Phần 2 chạy không lỗi', false, x && x.stack));
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((x) => { console.error(x); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js'));
  const { taoPos, ganVao, URL0 } = PG, SDT = '0909123456';
  await PG.dungApp();
  const vet = (await nap('src/luuMay.js')).dauVet(SDT);
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luu = process.env.LUU_ANH_DIR;
  for (const rong of [360, 390, 1280]) {
    const pos = taoPos(); pos.tinh.hopTin = true;
    pos.tin = [TIN_Q, { id: 'd5', nhom: 'don_hang', tieu_de: 'Đơn APP0005 đã sẵn sàng', noi_dung: 'Mời bạn tới quầy nhận.', luc: '2026-12-09T09:00:00', het_han: null, mo: 'don:A5' },
      { id: '31', nhom: 'uu_dai', tieu_de: 'Giờ vàng', noi_dung: 'x', luc: '2026-12-08T09:00:00', het_han: null, mo: 'menu' }, { id: '30', nhom: 'tin_quan', tieu_de: 'Tin quán', noi_dung: 'x', luc: '2026-12-08T08:00:00', het_han: null, mo: 'menu' }]; // đủ bốn nhóm: hàng lọc năm nút chật nhất
    pos.token.set('tok-q', SDT);
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript((v) => { localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); localStorage.setItem('kh_token', localStorage.getItem('kh_token') || 'tok-q'); localStorage.setItem('kh_chu', v); localStorage.setItem('kh_qua_bao', '1'); }, vet);
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    await t.goto(`${URL0}/thongbao`);
    const the = t.locator('#hoptin .tin-o', { hasText: 'Đăng nhập bằng mã tại quầy' }), nut = the.getByRole('button', { name: 'Không phải bạn? Đổi mật khẩu' });
    await nut.waitFor();
    k(`C1 [${rong}] tin có nhãn "Tài khoản", có nút; tin đơn không có nút`, /Tài khoản ·/.test(await the.innerText()) && (await t.locator('#hoptin [data-nd="tin.khongPhai"]').count()) === 1);
    k(`C1 [${rong}] nút lọc "Tài khoản" có, không tràn ngang`, (await t.locator('#hoptin .tin-loc [role=tab]').allTextContents()).includes('Tài khoản') && await t.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#hoptin .tin-loc button')].every((b) => b.scrollWidth <= b.clientWidth + 1 && b.offsetHeight < 60)));
    if (luu) { fs.mkdirSync(luu, { recursive: true }); await t.waitForTimeout(300); await t.screenshot({ path: path.join(luu, `hop_tin_${rong}.png`) }); }
    await the.locator('.t').click(); await t.waitForTimeout(300);
    k(`C2 [${rong}] chạm chữ → đã đọc, vẫn ở hộp tin, nút còn`, new URL(t.url()).pathname === '/thongbao' && /\bda\b/.test(await the.getAttribute('class')) && await nut.isVisible());
    await nut.focus(); await t.keyboard.press('Enter'); await t.waitForURL(/\/taikhoan\/matkhau$/); await t.locator('#mk-moi').waitFor();
    k(`C3 [${rong}] bấm nút (cả bằng phím) → màn Mật khẩu & mã PIN; không gọi /cham`, !pos.cham.length);
    await t.goBack(); await nut.waitFor(); await nut.click(); await t.waitForURL(/\/taikhoan\/matkhau$/);
    k(`C3 [${rong}] lùi về hộp tin rồi chạm nút vẫn mở đúng; không lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  // C4 (soát vòng 1): App iPhone đang mở, chuông VỪA hỏi hộp tin (chưa có tin) → tin đẩy tới, khách chạm trong 60 giây → phải thấy tin + nút; đang đứng sẵn ở /thongbao cũng vậy.
  for (const dau of ['/trangchu', '/thongbao']) {
    const pos = taoPos(); pos.tinh.hopTin = true; pos.tin = []; pos.token.set('tok-q', SDT);
    const ctx = await trinh.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript((v) => {
      localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); localStorage.setItem('kh_token', localStorage.getItem('kh_token') || 'tok-q'); localStorage.setItem('kh_chu', v); localStorage.setItem('kh_qua_bao', '1');
      window.__nghe = {};
      window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', isPluginAvailable: () => true, Plugins: new Proxy({}, { get: () => new Proxy({}, { get: (_, f) => (f === 'addListener' ? (ev, cb) => { (window.__nghe[ev] = window.__nghe[ev] || []).push(cb); return Promise.resolve({ remove() {} }); } : () => Promise.resolve({})) }) }) };
    }, vet);
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    await t.goto(`${URL0}${dau}`);
    const soHoi = () => pos.goi.filter((g) => g.duong === '/thong-bao').length;
    for (let i = 0; i < 40 && !soHoi(); i++) await t.waitForTimeout(100);
    await t.waitForTimeout(500);
    const truoc = soHoi(); pos.tin = [TIN_Q];
    await t.evaluate(() => (window.__nghe.pushNotificationActionPerformed || []).forEach((f) => f({ notification: { data: { loai: 'dang_nhap_quay' } } })));
    const thay = await t.getByRole('button', { name: 'Không phải bạn? Đổi mật khẩu' }).waitFor({ timeout: 4000 }).then(() => true, () => false);
    k(`C4 App iPhone đang ở ${dau}: chạm tin đẩy ngay sau khi hộp tin vừa hỏi → hỏi lại, thấy tin và nút`, truoc >= 1 && soHoi() > truoc && thay, J({ truoc, sau: soHoi(), thay }));
    await ctx.close();
  }
  await trinh.close();
}
