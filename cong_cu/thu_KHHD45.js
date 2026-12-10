#!/usr/bin/env node
// THỬ KH-HD-45 — chép hợp đồng /api/kh v45 (QUAN-TT-1): GET /quan thêm `ban_do` (link chỉ đường Google Maps, https); mỗi ô có tích "Hiện trên web",
// `null` = KHÔNG hiện. App: POS đã trả /quan → POS là nguồn duy nhất của liên hệ (không lấy /admin thay); hàng địa chỉ Hỗ trợ mở `ban_do` + "Chỉ đường ›".
// Phần 1 luôn chạy. Phần 2 Chromium (POS giả viec/KH-THU-TONG-1/pos_gia.js; KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA).
// Chạy: node cong_cu/thu_KHHD45.js → "n đạt · m hỏng".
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
const khoGia = () => { const m = new Map(); return { getItem: (x) => (m.has(x) ? m.get(x) : null), setItem: (x, v) => m.set(x, String(v)), removeItem: (x) => m.delete(x), clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
globalThis.localStorage = khoGia();
globalThis.sessionStorage = khoGia();
globalThis.document = { visibilityState: 'visible', addEventListener: () => {}, querySelector: () => null };

let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }
const BAN_DO = 'https://maps.app.goo.gl/TqdThu9';

(async () => {
  console.log('Phần 1 — hợp đồng, hàm thuần, nguồn, danh mục');
  const hd = docTho('thiet_ke/HOP_DONG_API_KH.md');
  k('A1 bản chép v45 còn nguyên; thiet_ke/HOP_DONG_API_KH.md từ v45 trở lên và còn "Ghi chú v45" (KH-HD-47 chép v47)', /^PHIEN_BAN: 45$/m.test(docTho('viec/KH-HD-45/hop_dong_v45.md')) && Number((/^PHIEN_BAN: (\d+)$/m.exec(hd) || [])[1]) >= 45 && /Ghi chú v45/.test(hd));
  const LH = await nap('src/noiDung/lienHe.js');
  const L = LH.linkChiDuong || (() => 'thiếu');
  const dung = ['https://maps.app.goo.gl/abc', 'https://maps.google.com/?q=1', 'https://goo.gl/maps/xyz', 'https://www.google.com/maps/place/x', 'https://google.com/maps?q=y'];
  const sai = ['http://maps.app.goo.gl/abc', 'https://evil.com/maps', 'https://goo.gl/abc', 'https://www.google.com/search?q=x', 'javascript:alert(1)', 'maps.app.goo.gl/abc', 'https://maps.app.goo.gl.evil.com/x', null, 5, 'https://maps.app.goo.gl/' + 'a'.repeat(500)];
  k('A2 linkChiDuong nhận đúng 5 dạng link Google Maps https của hợp đồng', dung.every((x) => L(x) !== ''), J(dung.map(L)));
  k('A2 linkChiDuong từ chối http, máy khác, goo.gl không /maps, google.com/search, javascript:, thiếu https, tên máy giả, không phải chữ, > 500 ký tự → ""', sai.every((x) => L(x) === ''), J(sai.map(L)));
  const q = LH.docQuan ? LH.docQuan({ dia_chi: '9 phố', dien_thoai: null, zalo: 'zalo.me/1', email: null, ban_do: ` ${BAN_DO} ` }) : null;
  k('A3 docQuan đọc ban_do (cắt khoảng trắng, kiểm hợp lệ) → banDo', !!q && q.banDo === BAN_DO && q.dienThoai === '' && q.zalo === 'zalo.me/1', J(q));
  k('A3 docQuan: ban_do không hợp lệ → banDo ""', LH.docQuan && LH.docQuan({ ban_do: 'http://x.vn' }).banDo === '');
  LH.khoQuan && LH.khoQuan.dat(q);
  k('A4 POS đã trả /quan: LIEN_HE lấy POS (SĐT null → "" chứ không lấy /admin), banDo có', LH.LIEN_HE && LH.LIEN_HE.dienThoai === '' && LH.LIEN_HE.diaChi === '9 phố' && LH.LIEN_HE.banDo === BAN_DO && LH.posThayMuc('ht.dienThoai'), J(LH.LIEN_HE && { ...LH.LIEN_HE }));
  const ht = docTho('src/pages/HoTro.jsx');
  k('A5 HoTro.jsx: hàng địa chỉ có khi (diaChi || banDo), href = banDo || linkBanDo(diaChi), chữ "Chỉ đường ›" (ht.chiDuong) khi có banDo', /\(diaChi \|\| banDo\) && \{ bt: 'pin'/.test(ht) && /href: banDo \|\| linkBanDo\(diaChi\)/.test(ht) && /h\.chiDuong && <div className="csrt-cd" \{\.\.\.ndDau\('ht\.chiDuong'\)\}>\{nd\('ht\.chiDuong'\)\}/.test(ht));
  const DM = await nap('src/noiDung/nd/index.js');
  const muc = (x) => (DM.DANH_MUC || []).find((m) => m.khoa === x) || {};
  k('A6 danh mục: ht.chiDuong "Chỉ đường ›" (Hỗ trợ, sửa được); ht.pos chỉ đường POS › Cài đặt › Thông tin quán', muc('ht.chiDuong').macDinh === 'Chỉ đường ›' && muc('ht.chiDuong').man === 'Hỗ trợ' && /^POS › Cài đặt › Thông tin quán/.test(muc('ht.pos').chiDuong || ''), J([muc('ht.chiDuong'), muc('ht.pos').chiDuong]));
  k('A7 canTuPos: GET /quan có trường ban_do (v47 thêm 6 ô sau nó)', /cua: 'GET \/quan', token: false, truong: \['ten', 'dia_chi', 'dien_thoai', 'zalo', 'email', 'ban_do'[\],]/.test(docTho('src/kiemKhop/canTuPos.js')));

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
  const doi = async (t, fn, ms = 6000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn().catch(() => false)) return true; await t.waitForTimeout(60); } return false; };
  for (const rong of [360, 390]) {
    const pos = taoPos(); pos.tinh.anhV43 = true;
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
    await ctx.addInitScript((tk) => { if (sessionStorage.getItem('da_gieo')) return; sessionStorage.setItem('da_gieo', '1'); localStorage.setItem('kh_ngay_man_dau', '2026-12-09'); localStorage.setItem('kh_token', tk); }, pos.capToken('0909123456'));
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try {
      await t.goto(URL0 + '/taikhoan/hotro'); await t.getByText('Để sau', { exact: true }).click({ timeout: 1500 }).catch(() => {});
      await doi(t, async () => (await t.locator('.screen.active a.support-row .csrt-cd').count()) > 0);
      const h = await t.evaluate(() => [...document.querySelectorAll('.screen.active a.support-row')].map((a) => ({ href: a.getAttribute('href'), gt: (a.querySelector('.csrt-gt') || {}).innerText || '', cd: (a.querySelector('.csrt-cd') || {}).innerText || '', khoa: (a.querySelector('.csrt-gt') || { dataset: {} }).dataset.ndKhoa || '', ra: a.getAttribute('target') }))).catch(() => []);
      const pin = h.find((x) => x.cd) || {};
      k(`B1 [${rong}] Hỗ trợ: hàng địa chỉ POS mở ĐÚNG link chỉ đường của POS (tab mới), có "Chỉ đường ›", chữ địa chỉ khoá 🔒 POS`, pin.href === BAN_DO && pin.cd === 'Chỉ đường ›' && pin.gt === 'Số 9 phố Thử, Hà Nội' && pin.khoa === 'pos' && pin.ra === '_blank', J(h));
      k(`B2 [${rong}] Zalo / email POS null → không có hàng Zalo / email (không lấy /admin)`, !h.some((x) => /^mailto:|zalo/.test(x.href || '')), J(h));
      k(`B3 [${rong}] không tràn ngang`, await t.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth) === true);
    } catch (e) { k(`[${rong}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${rong}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  await trinh.close();
}
