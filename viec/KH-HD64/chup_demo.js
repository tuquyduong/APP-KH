#!/usr/bin/env node
// KH-HD64 — chụp ảnh THẬT của App (POS giả, dữ liệu MẪU) cho trang demo chủ quán duyệt: Giờ vàng trước giờ (v62), nhãn ×N điểm + Dự kiến nhận điểm (v64), Quán tặng (v63).
// Chạy: node viec/KH-HD64/chup_demo.js → ảnh ở viec/KH-HD64/so_anh/demo_*.png. Không phải bài thử.
'use strict';
const path = require('path');
const fs = require('fs');
const { taoPos, ganVao, URL0 } = require('../KH-THU-TONG-1/pos_gia.js');

const RA = path.join(__dirname, 'so_anh');
fs.mkdirSync(RA, { recursive: true });
// Dữ liệu MẪU (không phải số thật): Giờ vàng 14:00–16:00; Trà Lục Bảo −50%, Cà phê Muối "còn 25.000đ" (−36%), Tàu hũ Gừng −20% (hết hàng).
const GV = (dang) => ({ dang, bat_dau: dang ? '2026-12-09T10:00:00' : '2026-12-09T14:00:00', ket_thuc: dang ? '2026-12-09T12:00:00' : '2026-12-09T16:00:00', // giờ máy POS giả 10:30
  mon: { TLB: { pt: 50, gia: 17500 }, CFM: { pt: 36, gia: 25000 }, THH: { pt: 20, gia: 20000 } } });
const HE_SO = { TPN: 3, NEC: 2 };

(async () => {
  const pw = require('playwright');
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  async function may(ten, { rong = 390, cao = 844, dang = false, dangNhap = true } = {}, chay) {
    const pos = taoPos();
    Object.assign(pos.tinh, { gvSap: GV(dang), heSo: HE_SO, diemDuKien: 12, hetHang: 'THH' });
    const kh = pos.khach.get('0909123456');
    kh.qua_chao_mung = null;
    kh.lsDiem = [{ id: 3, type: 'quan_tang', points: 20, order_id: null, expires_at: null, reason: 'Quán tặng', created_at: '2026-12-09T10:05:00' },
      { id: 2, type: 'earn', points: 4, order_id: 12, expires_at: null, reason: 'Điểm đơn #HD0012 (×1)', created_at: '2026-12-08T17:20:00' }];
    kh.vc = [{ code: 'TANG20K', mo_ta: 'Giảm 20.000đ cho đơn từ 0đ', nguon: 'quan_tang', kieu: 'tien', min_order: 0, giam_ship: 0, ap_dung: 'tat_ca', chinh_chu: 1, status: 'available', discount_type: 'fixed', discount_value: 20000, expires_at: '2026-12-31T23:59:59' }];
    const tok = dangNhap ? pos.capToken('0909123456') : '';
    const ctx = await trinh.newContext({ viewport: { width: rong, height: cao }, deviceScaleFactor: 2, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript((t) => {
      localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
      if (!sessionStorage.getItem('gieo')) { sessionStorage.setItem('gieo', '1'); if (t.tok) localStorage.setItem('kh_token', t.tok); }
    }, { tok });
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(10000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    await chay(t, pos);
    if (loi.length) console.log(`  ! ${ten}: ${loi[0]}`);
    await ctx.close();
  }
  const chup = (t, ten, opt = {}) => t.screenshot({ path: path.join(RA, `demo_${ten}.png`), ...opt }).then(() => console.log('  ✓', ten));
  const cho = (t) => t.waitForTimeout(900);

  for (const [rong, cao, hau] of [[390, 844, ''], [820, 1180, '_tab']]) {
    await may(`menu ${rong}`, { rong, cao }, async (t) => {
      await t.goto(URL0 + '/menu'); await t.locator('.prod-card').first().waitFor(); await cho(t);
      await chup(t, `menu_truoc${hau}`);
      await t.goto(URL0 + '/uudai'); await t.locator('#rewards .ud-moi').first().waitFor(); await cho(t);
      const tab = t.locator('#rewards .ud-moi .hseg button', { hasText: 'Giờ vàng' });
      if (await tab.count()) await tab.click();
      await cho(t);
      await t.locator('#rewards .ud-moi').scrollIntoViewIfNeeded();
      await t.evaluate(() => { const e = document.querySelector('#rewards .rw-ban') || document.querySelector('#rewards .ud-moi'); window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 70); });
      await cho(t);
      await chup(t, `uudai_truoc${hau}`);
      await t.goto(URL0 + '/mon/tra-luc-bao'); await t.locator('#detail').waitFor(); await cho(t);
      await t.evaluate(() => { const e = document.querySelector('#detail .gv-note'); if (e) window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 260); });
      await cho(t);
      await chup(t, `mon_truoc${hau}`);
      await t.goto(URL0 + '/mon/tra-pho-nhi-tao-do'); await t.locator('#detail').waitFor(); await cho(t);
      await chup(t, `mon_heso${hau}`);
    });
  }
  await may('đang chạy', { dang: true }, async (t) => {
    await t.goto(URL0 + '/uudai'); await t.locator('#rewards .ud-moi').first().waitFor(); await cho(t);
    await chup(t, 'uudai_dang');
    await t.goto(URL0 + '/trangchu'); await cho(t); await cho(t);
    await chup(t, 'trangchu_dang');
  });
  await may('giỏ', {}, async (t) => {
    await t.goto(URL0 + '/mon/tra-pho-nhi-tao-do'); await t.locator('#detail').waitFor(); await cho(t);
    await t.locator('#detail .add-btn, #detail button:has-text("Thêm vào giỏ")').first().click();
    await cho(t);
    await t.goto(URL0 + '/giohang'); await cho(t); await cho(t);
    await t.evaluate(() => { const e = document.querySelector('.bang-tien'); if (e) window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 300); });
    await cho(t);
    await chup(t, 'gio_diem');
    await t.goto(URL0 + '/uudai'); await t.locator('#rewards .ud-moi').first().waitFor(); await cho(t);
    await t.evaluate(() => { const e = document.getElementById('ud-vi-voucher'); if (e) window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 70); });
    await cho(t);
    await chup(t, 'uudai_voucher');
    await t.locator('#rewards .tx-item').last().scrollIntoViewIfNeeded(); await cho(t);
    const hop = await t.locator('#ud-lich-su').evaluate((e) => { const r = e.getBoundingClientRect(); return { x: 0, y: Math.max(0, r.top - 8), width: window.innerWidth, height: 250 }; });
    await chup(t, 'uudai_quantang', { clip: hop });
  });
  await trinh.close();
})().catch((e) => { console.error(e); process.exit(1); });
