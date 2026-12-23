#!/usr/bin/env node
// KH-HD64 — ảnh bản đã làm (POS giả, DỮ LIỆU MẪU): nhãn điểm trên ảnh món (chủ quán chọn 23.12: F + ngày như G). Không phải bài thử.
// Chạy: node viec/KH-HD64/chup_diem_anh.js → viec/KH-HD64/so_anh/demo_diem_anh_*.png
'use strict';
const path = require('path');
const { taoPos, ganVao, URL0 } = require('../KH-THU-TONG-1/pos_gia.js');
const RA = path.join(__dirname, 'so_anh');
(async () => {
  const pw = require('playwright');
  const br = await pw.chromium.launch({ args: ['--no-sandbox'] });
  for (const rong of [390, 360]) {
    const pos = taoPos(); pos.tinh.dotCo = true;
    Object.assign(pos.tinh, { heSo: { CFM: 1.5, TPN: 3 }, nhanDot: { NEC: { he_so: 2, den: '2026-12-25' }, TLB: { he_so: 2, den: '2026-12-25' } } });
    const ctx = await br.newContext({ viewport: { width: rong, height: 844 }, deviceScaleFactor: 2, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(() => localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)));
    await ganVao(ctx, pos);
    const t = await ctx.newPage();
    await t.goto(URL0 + '/menu'); await t.locator('#catalog .prod-card').first().waitFor(); await t.waitForTimeout(1200);
    const o1 = t.locator('#catalog .prod-card', { hasText: 'Trà Lục Bảo' }).first(); await o1.scrollIntoViewIfNeeded(); await t.waitForTimeout(300);
    const b1 = await o1.boundingBox();
    await t.screenshot({ path: path.join(RA, `demo_diem_anh_menu_${rong}.png`), clip: { x: 0, y: Math.max(0, b1.y - 6), width: rong, height: b1.height + 12 } });
    await t.goto(URL0 + '/mon/nuoc-ep-can-tay-tao-xanh'); await t.locator('#detail .detail-name').waitFor(); await t.waitForTimeout(1000);
    await t.screenshot({ path: path.join(RA, `demo_diem_anh_mon_${rong}.png`), clip: { x: 0, y: 0, width: rong, height: 560 } });
    await ctx.close();
  }
  await br.close();
})().catch((e) => { console.error(e); process.exit(1); });
