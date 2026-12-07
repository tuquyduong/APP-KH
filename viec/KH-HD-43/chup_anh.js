#!/usr/bin/env node
// Chụp các màn KH-HD-43 bằng Chromium + POS giả (viec/KH-THU-TONG-1/pos_gia.js) — công cụ nháp của việc, không phải bài thử.
// node viec/KH-HD-43/chup_anh.js <nhan> <che_do>   che_do: v42 (POS cũ) · macdinh (trường v43, ảnh null) · anh (tinh.anhV43: có ảnh, null, ảnh 404, /quan có số)
// Ảnh: viec/KH-HD-43/so_anh/<nhan>_<man>_<rộng>.png (390, 360, 430 × 844). Khách mẫu đăng nhập, hạng Vàng (để Ưu đãi có thẻ hội viên).
'use strict';
const fs = require('fs');
const path = require('path');
const PG = require('../KH-THU-TONG-1/pos_gia.js');

const [nhan, cheDo] = process.argv.slice(2);
if (!nhan || !['v42', 'macdinh', 'anh'].includes(cheDo)) { console.log('dùng: chup_anh.js <nhan> v42|macdinh|anh'); process.exit(2); }
const RA = path.join(__dirname, 'so_anh');
fs.mkdirSync(RA, { recursive: true });
const SDT = '0909123456';
const MAN = [
  ['menu', '/menu', null], ['menu_luoi', '/menu', '#catGrid'], ['menu_the', '/menu/the-thanh-vien', '#catGrid'], ['menu_nap', '/menu/nap-tien', '#catGrid'],
  ['uudai', '/uudai', null], ['hang', '/uudai/hang', null], ['vi_goi', '/uudai/vi?nap=1', null], ['doiqua', '/uudai/doi-qua', '.sec-head'],
  ['taikhoan', '/taikhoan', null], ['hotro', '/taikhoan/hotro', null],
];

(async () => {
  const pw = require('playwright');
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  for (const rong of [390, 360, 430]) {
    for (const [ten, duong, cuon] of MAN) {
      const pos = PG.taoPos();
      pos.tinh.v42 = cheDo === 'v42'; pos.tinh.anhV43 = cheDo === 'anh';
      pos.khach.get(SDT).hang = { id: 2, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, het_han: '2027-12-09T23:59:59' };
      pos.nd.ban.push({ so_ban: 1, gia_tri: { 'hien.dq': true }, ghi_chu: '', nguoi: 'thu', luc: '', tu_ban: null }); pos.nd.dangChay = 1; // bật Đổi quà (hien.dq mặc định tắt)
      const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', reducedMotion: 'reduce' });
      await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
      const tk = pos.capToken(SDT);
      await ctx.addInitScript(({ tk }) => {
        if (sessionStorage.getItem('da_gieo')) return;
        sessionStorage.setItem('da_gieo', '1');
        localStorage.setItem('kh_ngay_man_dau', '2026-12-09');
        localStorage.setItem('kh_token', tk); localStorage.setItem('kh_nd_ban', JSON.stringify({ so_ban: 1, gia_tri: { 'hien.dq': true } }));
      }, { tk });
      await PG.ganVao(ctx, pos);
      const t = await ctx.newPage();
      await t.goto(PG.URL0 + duong);
      await t.getByText('Để sau', { exact: true }).click({ timeout: 2500 }).catch(() => {});
      await t.waitForLoadState('networkidle').catch(() => {});
      await t.waitForTimeout(900);
      if (cuon) await t.evaluate((s) => { const el = document.querySelector(`.screen.active ${s}`) || document.querySelector(s); const sc = el && el.closest('.screens'); if (sc) sc.scrollTop += el.getBoundingClientRect().top - sc.getBoundingClientRect().top - 8; }, cuon);
      await t.waitForTimeout(500);
      await t.screenshot({ path: path.join(RA, `${nhan}_${ten}_${rong}.png`) });
      await ctx.close();
    }
  }
  await trinh.close();
  console.log(`đã chụp ${MAN.length * 3} ảnh → ${path.relative(process.cwd(), RA)}/${nhan}_*`);
})().catch((e) => { console.error(e); process.exit(1); });
