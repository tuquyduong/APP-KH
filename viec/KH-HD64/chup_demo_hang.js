#!/usr/bin/env node
// KH-HD64 — ảnh demo (POS giả, DỮ LIỆU MẪU) cho chủ quán quyết: hội viên + món vừa đợt vừa Giờ vàng rẻ hơn, ngoài tab Giờ vàng. Không phải bài thử.
// Chạy: node viec/KH-HD64/chup_demo_hang.js → viec/KH-HD64/so_anh/demo_hang_*.png
'use strict';
const path = require('path');
const fs = require('fs');
const { taoPos, ganVao, URL0 } = require('../KH-THU-TONG-1/pos_gia.js');
const RA = path.join(__dirname, 'so_anh'); fs.mkdirSync(RA, { recursive: true });
const VANG = { id: 2, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, het_han: '2027-12-09T23:59:59' };
// Trà Lục Bảo: đợt Khai trương −20% (hội viên Vàng 25.200đ, −28%); Giờ vàng 10:00–12:00 −50% (17.500đ) — Giờ vàng rẻ hơn đợt.
const GV = { dang: true, bat_dau: '2026-12-09T10:00:00', ket_thuc: '2026-12-09T12:00:00', mon: { TLB: { pt: 50, gia: 17500 } } };
(async () => {
  const pw = require('playwright');
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  async function may(ten, { gv, hoiVien }, chay) {
    const pos = taoPos(); pos.tinh.dotCo = true; if (gv) pos.tinh.gvSap = GV;
    const kh = pos.khach.get('0909123456'); kh.hang = hoiVien ? VANG : null; kh.qua_chao_mung = null;
    const tok = pos.capToken('0909123456');
    const ctx = await trinh.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript((t) => { localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
      if (!sessionStorage.getItem('gieo')) { sessionStorage.setItem('gieo', '1'); localStorage.setItem('kh_token', t); } }, tok);
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(10000);
    await chay(t); await ctx.close(); console.log('  ✓', ten);
  }
  const cho = (t) => t.waitForTimeout(1000);
  const theMenu = async (t, ten) => {
    await t.goto(URL0 + '/menu'); await t.locator('#catalog .prod-card').first().waitFor(); await cho(t);
    const o = t.locator('#catalog .prod-card', { hasText: 'Trà Lục Bảo' }).first();
    await o.scrollIntoViewIfNeeded(); await cho(t);
    await o.screenshot({ path: path.join(RA, `demo_hang_${ten}_the.png`) });
  };
  const uuDai = async (t, ten) => {
    await t.goto(URL0 + '/uudai'); await t.locator('#rewards .ud-moi').first().waitFor(); await cho(t);
    await t.locator('#rewards .ud-moi').screenshot({ path: path.join(RA, `demo_hang_${ten}_uudai.png`) });
  };
  await may('hội viên ngoài giờ', { gv: false, hoiVien: true }, async (t) => { await theMenu(t, 'ngoai'); await uuDai(t, 'ngoai'); });
  await may('hội viên trong giờ', { gv: true, hoiVien: true }, async (t) => { await theMenu(t, 'trong'); await uuDai(t, 'trong'); });
  await may('vãng lai trong giờ', { gv: true, hoiVien: false }, async (t) => { await theMenu(t, 'vanglai'); });
  await trinh.close();
})().catch((e) => { console.error(e); process.exit(1); });
