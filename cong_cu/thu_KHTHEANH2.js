#!/usr/bin/env node
// THỬ KH-THE-ANH-2 (chủ quán 10.12 "khung % hơi lệch lên trên — xem lại ảnh gốc"): ảnh thẻ hạng của POS là ảnh VUÔNG 420 có thẻ đặt giữa nền kem →
// App tìm đúng hình thẻ trong ảnh (src/khungThe.js) và phóng / cắt cho thẻ phủ kín khung; khung −% về đúng hàng logo như mẫu.
// Phần 1 luôn chạy (hàm thuần trên ảnh dựng tay). Phần 2 Chromium (POS giả + ảnh vuông viec/KH-THE-ANH-2/the_vuong.png); KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA.
// Chạy: node cong_cu/thu_KHTHEANH2.js → "n đạt · m hỏng".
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
let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }

// Ảnh RGBA dựng tay: nền (n), hình chữ nhật [x0,y0,x1,y1] màu (m).
function dung(W, H, n, hop, m) {
  const d = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, trong = hop && x >= hop[0] && x <= hop[2] && y >= hop[1] && y <= hop[3], c = trong ? m : n;
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
  }
  return d;
}
const KEM = [247, 240, 229], VANG = [214, 176, 96], XANH = [34, 50, 79];

(async () => {
  console.log('Phần 1 — hàm thuần');
  const K = await nap('src/khungThe.js');
  const t = K.timKhungThe || (() => 'thiếu');
  k('A1 ảnh vuông 420, thẻ vàng (14,92)–(405,339) giữa nền kem → tìm đúng khung', J(t(dung(420, 420, KEM, [14, 92, 405, 339], VANG), 420, 420)) === J({ x0: 14, y0: 92, w: 392, h: 248 }), K.loiNap || J(t(dung(420, 420, KEM, [14, 92, 405, 339], VANG), 420, 420)));
  k('A1 thẻ xanh đậm (Kim Cương) cũng tìm đúng', J(t(dung(420, 420, KEM, [14, 92, 405, 339], XANH), 420, 420)) === J({ x0: 14, y0: 92, w: 392, h: 248 }));
  k('A2 ảnh đã đúng khung thẻ (không viền nền) → null (cover như cũ)', t(dung(856, 540, VANG, null, VANG), 856, 540) === null);
  k('A2 bốn góc khác màu (không phải nền trơn) → null', (() => { const d = dung(420, 420, KEM, [14, 92, 405, 339], VANG); d[(418 * 420 + 418) * 4] = 0; d[(418 * 420 + 418) * 4 + 1] = 0; return t(d, 420, 420) === null; })());
  k('A2 hình giữa quá nhỏ (< 60% bề ngang) hoặc sai tỉ lệ thẻ (vuông) → null', t(dung(420, 420, KEM, [150, 170, 270, 245], VANG), 420, 420) === null && t(dung(420, 420, KEM, [60, 60, 360, 360], VANG), 420, 420) === null);
  k('A1b thẻ có dải sáng gần màu nền ở giữa (ánh kim thẻ Vàng thật) → vẫn lấy mép ngoài cùng (y 92)', (() => { const d = dung(420, 420, KEM, [14, 92, 405, 339], VANG); for (let y = 92; y < 100; y++) for (let x = 180; x < 300; x++) { const i = (y * 420 + x) * 4; d[i] = 240; d[i + 1] = 232; d[i + 2] = 215; } return J(t(d, 420, 420)) === J({ x0: 14, y0: 92, w: 392, h: 248 }); })());
  k('A2 dữ liệu hỏng / thiếu → null', t(null, 420, 420) === null && t(new Uint8ClampedArray(10), 420, 420) === null);
  const s = K.kieuKhungThe ? K.kieuKhungThe({ x0: 14, y0: 92, w: 392, h: 248 }, 420) : {};
  k('A3 kieuKhungThe: ảnh rộng 107,143cqw, lệch trái −3,571cqw, lên −23,56cqw (thẻ phủ kín khung, lệch giữa)', s.width === '107.143cqw' && s.left === '-3.571cqw' && s.top === '-23.56cqw' && s.height === 'auto' && s.inset === 'auto', J(s));
  const s2 = K.kieuKhungThe ? K.kieuKhungThe({ x0: 14, y0: 92, w: 392, h: 224 }, 420) : {}; // thẻ dẹt (tỉ lệ 1,75): phủ theo chiều CAO — không lộ dải nền ở đáy (soát độc lập 10.12)
  k('A3b thẻ tỉ lệ 1,75 (dẹt hơn khung): phủ theo chiều cao, cắt hai bên — rộng 118,283cqw, trái −9,141cqw', s2.width === '118.283cqw' && s2.left === '-9.141cqw' && s2.top === '-25.91cqw', J(s2));
  k('A3 kieuKhungThe(null) → undefined', K.kieuKhungThe && K.kieuKhungThe(null, 420) === undefined);
  const thv = docTho('src/components/TheHoiVien.jsx');
  k('A4 TheHoiVien.jsx: gọi dungKhungThe(anh) trước mọi lối ra sớm; chỉ thẻ lớn dùng kiểu cắt (thẻ nhỏ container-type normal)', /const khung = dungKhungThe\(anh\);[\s\S]*if \(co !== 'lon'\) return/.test(thv) && /style=\{co === 'lon' \? khung : undefined\}/.test(thv));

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
  const vuong = fs.readFileSync(path.join(GOC, 'viec/KH-THE-ANH-2/the_vuong.png'));
  const luu = process.env.LUU_ANH_DIR;
  for (const rong of [360, 390, 430]) {
    const pos = taoPos(); pos.tinh.anhV43 = true;
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(() => { if (sessionStorage.getItem('da_gieo')) return; sessionStorage.setItem('da_gieo', '1'); localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); });
    await ganVao(ctx, pos);
    await ctx.route(`${URL0}/api/pos/anh-app/the-vang/v1`, (r) => r.fulfill({ status: 200, contentType: 'image/png', body: vuong })); // sau ganVao → thắng
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try {
      await t.goto(URL0 + '/menu/the-thanh-vien'); await t.getByText('Để sau', { exact: true }).click({ timeout: 1500 }).catch(() => {});
      const ok = await (async () => { const t0 = Date.now(); while (Date.now() - t0 < 6000) { const w = await t.evaluate(() => { const i = document.querySelector('.the-luoi .thv.vang img.thv-anh'); return i && i.style.width; }).catch(() => ''); if (w) return true; await t.waitForTimeout(80); } return false; })();
      const m = await t.evaluate(() => {
        const x = document.querySelector('.the-luoi .thv.vang'), i = x.querySelector('img.thv-anh'), g = x.querySelector('.thv-giam');
        const R = x.getBoundingClientRect(), r = i.getBoundingClientRect(), p = g.getBoundingClientRect();
        const bac = document.querySelector('.the-luoi .thv:not(.vang) img.thv-anh');
        return { W: R.width, H: R.height, imgL: r.left - R.left, imgT: r.top - R.top, imgW: r.width, pillT: p.top - R.top, pillH: p.height, bacStyle: bac ? bac.getAttribute('style') : 'khong' };
      }).catch((e) => ({ loi: String(e) }));
      const s = m.W / 392; // điểm ảnh gốc → điểm màn
      k(`B1 [${rong}] thẻ Vàng (ảnh vuông có nền kem): App đo xong và đặt kiểu cắt`, ok, J(m));
      k(`B2 [${rong}] thẻ trong ảnh phủ kín khung: mép trái thẻ (x 14) trùng mép khung, mép trên thẻ (y 92) trùng mép khung (±1 px)`, Math.abs(m.imgL + 14 * s) <= 1 && Math.abs(m.imgT + 92 * s) <= 1.5 && Math.abs(m.imgW - 420 * s) <= 1, J(m));
      k(`B3 [${rong}] khung −% cách mép trên ~6cqw (hàng logo của mẫu), nằm trong thẻ`, Math.abs(m.pillT - 0.06 * m.W) <= 1 && m.pillT + m.pillH < m.H / 2, J(m));
      k(`B4 [${rong}] thẻ có ảnh đúng khung (ảnh Bạc của POS giả, không viền nền) → không kiểu cắt (cover như cũ)`, !m.bacStyle || !/cqw/.test(m.bacStyle), J(m.bacStyle));
      if (luu) { fs.mkdirSync(luu, { recursive: true }); await t.waitForTimeout(3500); const e = await t.$('.the-luoi .thv.vang'); if (e) await e.screenshot({ path: path.join(luu, `the_vang_${rong}.png`) }); }
    } catch (e) { k(`[${rong}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${rong}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  await trinh.close();
}
