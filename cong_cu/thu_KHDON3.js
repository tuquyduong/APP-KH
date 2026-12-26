#!/usr/bin/env node
// THỬ KH-DON-3 (chủ quán 08.12 14:14 "dọn lỗi luôn chiều nay") — 2 lỗi nhỏ máy HD-43 nêu:
//  A. Menu mất mạng: bản menu lưu trên máy giữ cả `nhom_ds` / `o_co_dinh` (ảnh nhóm, ô cố định của POS) → ô nhóm vẫn có ảnh.
//  B. /admin "Chữ của màn này" / "Tìm chữ": mục liên hệ Hỗ trợ (ht.dienThoai, ht.zalo, ht.email, ht.diaChi) mà POS đã có giá trị → 🔒 "Lấy từ POS".
// (Lỗi thứ 3 — thẻ điểm Trang chủ dùng ảnh hạng — BỎ: ảnh thẻ của POS là thẻ hoàn chỉnh có chữ (KH-THE-ANH-1), đặt làm nền thẻ điểm sẽ chồng chữ lại.)
// Phần 1 luôn chạy. Phần 2 Chromium (KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA). Chạy: node cong_cu/thu_KHDON3.js → "n đạt · m hỏng".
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
const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const J = (x) => JSON.stringify(x);
const khoGia = () => { const m = new Map(); return { getItem: (x) => (m.has(x) ? m.get(x) : null), setItem: (x, v) => m.set(x, String(v)), removeItem: (x) => m.delete(x), clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
globalThis.localStorage = khoGia();
globalThis.sessionStorage = khoGia();
globalThis.document = { visibilityState: 'visible', addEventListener: () => {}, querySelector: () => null };

let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }

(async () => {
  console.log('Phần 1 — hàm thuần, nguồn');
  const ML = await nap('src/menuLuu.js');
  const kho = khoGia();
  const DL = { data: [{ ma: 'a' }], topping_toi_da_phan: 3, nhom_ds: [{ ma: 'tra', anh: '/api/pos/anh-app/tra/v1' }], o_co_dinh: { tat_ca: '/x', nap: null, the: null } };
  ML.ghiMenuLuu && ML.ghiMenuLuu(DL, '2026-12-08 14:00:00', 5, kho);
  const doc = ML.docMenuLuu ? ML.docMenuLuu(kho) : null;
  k('A1 ghi rồi đọc bản menu trên máy: giữ nguyên nhom_ds + o_co_dinh (ảnh nhóm khi mất mạng)', !!doc && J(doc.dl) === J(DL), ML.loiNap || J(doc && doc.dl));
  const kho2 = khoGia();
  ML.ghiMenuLuu && ML.ghiMenuLuu({ data: [{ ma: 'a' }], topping_toi_da_phan: 2 }, 'x', 1, kho2);
  const doc2 = ML.docMenuLuu ? ML.docMenuLuu(kho2) : null;
  k('A1 POS cũ (không nhom_ds / o_co_dinh) → bản lưu không có hai khoá đó (y như trước)', !!doc2 && J(Object.keys(doc2.dl)) === J(['data', 'topping_toi_da_phan']) && !/nhom_ds|o_co_dinh/.test(kho2.getItem('kh_menu')), J(doc2 && doc2.dl));
  const kho3 = khoGia();
  ML.ghiMenuLuu && ML.ghiMenuLuu({ data: [{ ma: 'a' }], nhom_ds: 'x', o_co_dinh: 5 }, 'x', 1, kho3);
  k('A1 nhom_ds / o_co_dinh sai dạng → không lưu', !/nhom_ds|o_co_dinh/.test(kho3.getItem('kh_menu') || ''), kho3.getItem('kh_menu'));

  const LH = await nap('src/noiDung/lienHe.js');
  const truoc = LH.posThayMuc ? ['ht.dienThoai', 'ht.diaChi', 'ht.zalo', 'ht.email'].map(LH.posThayMuc) : null;
  LH.khoQuan && LH.khoQuan.dat({ dien_thoai: 'x', dienThoai: '0900 000 111', diaChi: 'Số 9 phố Thử', zalo: '', email: null });
  const sau = LH.posThayMuc ? ['ht.dienThoai', 'ht.diaChi', 'ht.zalo', 'ht.email', 'ht.tieuDe', 'menu.the.ten'].map(LH.posThayMuc) : null;
  k('B1 posThayMuc: POS chưa có gì → không mục nào bị khoá', J(truoc) === J([false, false, false, false]), LH.loiNap || J(truoc));
  k('B1 posThayMuc (v45 KH-HD-45): POS đã trả /quan → khoá cả 4 mục liên hệ /admin (POS là nguồn duy nhất, kể cả trường trống); mục khác không đụng', J(sau) === J([true, true, true, true, false, false]), J(sau));
  const cds = boCT(docTho('src/components/CheDoSua.jsx'));
  k('B2 CheDoSua + trang /admin: danh sách "Chữ của màn này" + "Tìm chữ" đi qua mucHien (posThayMuc → khoaBoi pos, chỉ đường của ht.pos)',
    /export const mucHien = \(m\) => \(posThayMuc\(m\.khoa\) \? \{ \.\.\.m, khoaBoi: 'pos', chiDuong: \(DANH_MUC\.find\(\(x\) => x\.khoa === 'ht\.pos'\) \|\| \{\}\)\.chiDuong \} : m\)/.test(boCT(docTho('src/components/CheDoSuaBang.jsx'))) && /\.slice\(0, TIM_TOI_DA\) : ds2\)\.map\(mucHien\)/.test(cds)
    && /\.slice\(0, TIM_TOI_DA\)\.map\(mucHien\)/.test(boCT(docTho('src/components/QuanTriNhanh.jsx')))); // KH-ADMIN-3b: mucHien dùng chung cho Chế độ sửa và trang /admin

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
  const oNhom = (t) => t.evaluate(() => [...document.querySelectorAll('.screen.active .cat-tiles .ct')].map((o) => { const i = o.querySelector('img'); return [o.innerText.trim(), i ? i.getAttribute('src') : null]; })).catch(() => null);
  for (const rong of [360, 390]) {
    const pos = taoPos(); pos.tinh.anhV43 = true;
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
    await ctx.addInitScript(() => { if (sessionStorage.getItem('da_gieo')) return; sessionStorage.setItem('da_gieo', '1'); localStorage.setItem('kh_ngay_man_dau', '2026-12-09'); });
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try {
      await t.goto(URL0 + '/menu'); await t.getByText('Để sau', { exact: true }).click({ timeout: 1500 }).catch(() => {});
      await doi(t, async () => ((await oNhom(t)) || []).some((x) => x[1]));
      const coMang = (await oNhom(t)) || [];
      const luu = await t.evaluate(() => { try { const o = JSON.parse(localStorage.getItem('kh_menu')); return { nhom: Array.isArray(o.nhom_ds), o: !!o.o_co_dinh }; } catch { return null; } });
      k(`C1 [${rong}] có mạng: ô nhóm có ảnh POS; bản lưu trên máy có nhom_ds + o_co_dinh`, coMang.some((x) => /Trà Đông Y/.test(x[0]) && x[1]) && !!luu && luu.nhom && luu.o, J({ coMang, luu }));
      pos.tinh.loi500 = true; // mất mạng / POS lỗi: mọi cửa /api/kh trả 500
      await t.reload(); await t.getByText('Để sau', { exact: true }).click({ timeout: 1500 }).catch(() => {});
      await doi(t, async () => ((await oNhom(t)) || []).length > 0);
      await t.waitForTimeout(400);
      const matMang = (await oNhom(t)) || [];
      const anhTra = (coMang.find((x) => /Trà Đông Y/.test(x[0])) || [])[1];
      k(`C2 [${rong}] POS lỗi, mở lại Menu từ bản lưu: ô nhóm Trà Đông Y vẫn có ĐÚNG ảnh POS (trước đây về biểu tượng)`, !!anhTra && (matMang.find((x) => /Trà Đông Y/.test(x[0])) || [])[1] === anhTra, J(matMang));
    } catch (e) { k(`[${rong}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${rong}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  await trinh.close();
}
