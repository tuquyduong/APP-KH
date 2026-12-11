#!/usr/bin/env node
// KH-THU-TONG-2a — máy THỬ đi các luồng như khách thật trên BẢN DỰNG VITE THẬT (dist/) + POS giả của KH-THU-TONG-1 (pos_gia.js, không sửa).
// Hai trạng thái: TT=a (kho như hiện tại) · TT=b (sau lần gộp cuối 19:30 T7: PHIEN_BAN_CHINH_SACH = 2, BAT_DIEU_KIEN = true; POS dong_y_bat_buoc = 2).
// Bản dựng làm ở /tmp (không đụng kho):  git archive HEAD src public index.html vite.config.mjs package.json | tar -x -C /tmp/thu2a/a ; (b: sửa 2 hằng src/chinhSach.js) ; npx vite build
// Chạy: TT=a DIST=/tmp/thu2a/a/dist NODE_PATH=$(npm root -g) node viec/KH-THU-TONG-2a/di_thu.js [luồng ...]   (ảnh + nhật ký ở $LUU, mặc định /tmp/thu2a/anh/<TT>)
'use strict';
const fs = require('fs');
const path = require('path');
const { taoPos, URL0 } = require('../KH-THU-TONG-1/pos_gia.js');

const TT = process.env.TT || 'a';
const DIST = process.env.DIST || `/tmp/thu2a/${TT}/dist`;
const DIR = process.env.LUU || `/tmp/thu2a/anh/${TT}`;
fs.mkdirSync(DIR, { recursive: true });
const NK = []; const QS = [];
const BO_QUA = [/Failed to load resource/, /ERR_(TUNNEL|FAILED|BLOCKED|ABORTED|NAME)/, /ServiceWorker|sw\.js/i, /net::/, /bad HTTP response code \(404\) was received when fetching the script/];

// ── POS giả như sáng CN 13.12 (POS đã gộp v48–v52): sổ địa chỉ, hộp tin, voucher xét, ảnh + thông tin quán, Web Push bật ──
const TIN = (id, luc, o) => ({ id, nhom: 'uu_dai', tieu_de: '', noi_dung: '', luc, het_han: null, mo: 'trang_chu', ...o });
function posChuan({ batBuoc = TT === 'b' ? 2 : 0 } = {}) {
  const pos = taoPos();
  Object.assign(pos.tinh, { soDiaChi: true, hopTin: true, vcXet: true, anhV43: true, thongBao: true, banBatBuoc: batBuoc });
  pos.tinChung = [TIN('41', '2026-12-09T09:00:00', { tieu_de: 'Khai trương — giảm 20%', noi_dung: 'Giảm 20% mọi món hôm nay tại quán và trên App.', mo: 'menu' }),
    TIN('40', '2026-12-08T15:00:00', { tieu_de: 'Món mới: Trà Phổ Nhĩ Táo Đỏ', nhom: 'tin_quan', noi_dung: 'Ấm bụng ngày se lạnh.', mo: 'mon:TPN' })];
  pos.tinKhach = {
    '0909123456': [TIN('d7', '2026-12-09T10:20:00', { nhom: 'don_hang', tieu_de: 'Đơn A0999 đã sẵn sàng', noi_dung: 'Mời chị Linh ra quầy nhận món', mo: 'don:A0999' }), ...pos.tinChung,
      TIN('39', '2026-12-07T09:00:00', { tieu_de: 'Riêng hội viên Bạc: quà sinh nhật', noi_dung: 'Chỉ khách hạng Bạc nhận tin này.', mo: 'uu_dai' })],
    '0912000111': [...pos.tinChung],
  };
  const linh = pos.khach.get('0909123456');
  linh.vc.push({ code: 'SHIP15', mo_ta: 'Giảm 15.000đ phí giao', nguon: 'khach_moi', kieu: 'ship_tien', min_order: 0, giam_ship: 15000, ap_dung: 'tat_ca', chinh_chu: 1, status: 'available', discount_type: 'fixed', discount_value: 15000, expires_at: '2026-12-31T23:59:59' });
  linh.vc.push({ code: 'TU200K', mo_ta: 'Giảm 30.000đ cho đơn từ 200.000đ', nguon: 'khach_moi', kieu: 'tien', min_order: 200000, giam_ship: 0, ap_dung: 'tat_ca', chinh_chu: 1, status: 'available', discount_type: 'fixed', discount_value: 30000, expires_at: '2026-12-31T23:59:59' });
  pos.themSo('0909123456', { ten: 'Nhà', chu: '12 Láng Hạ, ngõ 3', phuong: 'Phường Láng', ghi_chu: 'Gọi trước khi tới' });
  pos.themSo('0909123456', { ten: 'Cơ quan', chu: '45 Trần Duy Hưng', phuong: 'Phường Yên Hòa', ghi_chu: null });
  const tlb = pos.menu.data.find((m) => m.ma === 'TLB');
  Object.assign(tlb, { youtube: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', gioi_thieu: 'Trà lục bảo hái sớm, sao nhẹ lửa, giữ vị thanh và hậu ngọt.' });
  // POS giả gốc: /toi khách cũ vắng `dong_y` = PHIEN_BAN của KHO (1) → ở b khách cũ "đã đồng ý bản 1" (đúng ca phiếu). anDongY: /toi bỏ khoá dong_y_phien_ban (ca thử DONG-Y-2).
  const goc = pos.traLoiKh;
  pos.traLoiKh = (pt, duong, tv, than, auth) => {
    const x = goc(pt, duong, tv, than, auth);
    if (pos.anDongY && pt === 'GET' && duong === '/toi' && x.st === 200) delete x.o.khach.dong_y_phien_ban;
    if (pos.thieu && pt === 'GET' && duong === '/menu' && x.st === 200) x.o.data.forEach((m) => { if (m.ma === 'NEC') { m.gia_hang = []; m.nhan = []; } if (m.ma === 'CFM') m.mo_ta = null; });
    return x;
  };
  return pos;
}
/** Bản nội dung /admin đã "Cập nhật toàn bộ" (vd bật Menu Highlands, bật Đổi quà). */
const datNoiDung = (pos, gt) => { pos.nd.ban.push({ so_ban: 1, gia_tri: gt, ghi_chu: 'máy thử', tom_tat: '', nguoi: { ten_dang_nhap: 'linh', ten_hien: 'Chủ quán Linh' }, luc: '2026-12-09T09:00:00', tu_ban: null }); pos.nd.dangChay = 1; };

async function ganDist(ctx, pos) {
  await ctx.route('**/*', async (r) => {
    const req = r.request(); const u = new URL(req.url());
    if (u.origin !== URL0) return r.abort().catch(() => {});
    const p = u.pathname, pt = req.method();
    const json = (st, o) => r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
    let than; try { than = JSON.parse(req.postData()); } catch { than = undefined; }
    if (p.startsWith('/api/nd/')) { const x = pos.traLoiNd(pt, p.slice(7), u.searchParams, than, req.headers().authorization || ''); return json(x.st, x.o); }
    if (p.startsWith('/api/kh/')) { const x = pos.traLoiKh(pt, p.slice(7), u.searchParams, than, req.headers().authorization || ''); return json(x.st, x.o); }
    if (p.startsWith('/api/pos/anh-app/') && pos.tepAnh(p)) return r.fulfill({ path: pos.tepAnh(p) });
    if (p.startsWith('/api/')) return json(404, { error: 'không có', code: 'KHONG_TIM_THAY' });
    if (p === '/sw.js') return r.fulfill({ status: 404, body: '' });
    const f = path.join(DIST, decodeURIComponent(p));
    if (p !== '/' && fs.existsSync(f) && fs.statSync(f).isFile()) return r.fulfill({ path: f });
    if (/\.[a-z0-9]+$/i.test(p)) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ path: path.join(DIST, 'index.html'), contentType: 'text/html' });
  });
}

async function may(trinh, luong, co, { dn = null, manDau = false, pos = posChuan(), kho = {}, ctxCu = null } = {}, chay) {
  const [w, h] = co === 1280 ? [1280, 800] : [co, 844];
  for (const f of fs.readdirSync(DIR)) if (f.startsWith(`${luong}_${co}_`)) fs.unlinkSync(path.join(DIR, f));
  const ctx = ctxCu || await trinh.newContext({ viewport: { width: w, height: h }, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN', permissions: ['geolocation'], geolocation: { latitude: 10.7769, longitude: 106.7009, accuracy: 15 } /* trùng toạ độ ghim POS giả trả (C5) */, hasTouch: co !== 1280, isMobile: co !== 1280, deviceScaleFactor: 1 });
  await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
  const tok = dn ? pos.capToken(dn) : '';
  await ctx.addInitScript(({ tok, manDau, kho }) => {
    if (sessionStorage.getItem('da_gieo')) return;
    sessionStorage.setItem('da_gieo', '1');
    if (!manDau) localStorage.setItem('kh_ngay_man_dau', '2026-12-09');
    if (tok) localStorage.setItem('kh_token', tok);
    for (const [k, v] of Object.entries(kho)) localStorage.setItem(k, v);
  }, { tok, manDau, kho });
  await ganDist(ctx, pos);
  const t = await ctx.newPage();
  const loi = [];
  t.on('pageerror', (e) => loi.push('pageerror: ' + e.message.split('\n')[0]));
  t.on('console', (m) => { if (m.type() === 'error' && !BO_QUA.some((r) => r.test(m.text()))) loi.push('console: ' + m.text().slice(0, 220)); });
  t.setDefaultTimeout(5000);
  let n = 0;
  const S = {
    t, pos, ctx, co,
    chup: async (ten, cho = 400, { full = false } = {}) => {
      await t.waitForTimeout(cho);
      const anh = `${luong}_${co}_${String(++n).padStart(2, '0')}_${ten}.png`;
      await t.screenshot({ path: path.join(DIR, anh), fullPage: full }).catch(() => {});
      const d = await t.evaluate(() => {
        const ra = { tran: Math.max(document.documentElement.scrollWidth, document.body ? document.body.scrollWidth : 0) - window.innerWidth };
        const chu = document.body ? document.body.innerText : '';
        ra.no = /(^|[^\p{L}])nợ([^\p{L}]|$)/iu.test(chu);
        ra.bia = (chu.match(/NaN|undefined|\[object|Infinity|null ?đ|\{[a-zA-Z_]+\}/g) || []).slice(0, 5);
        const s = document.querySelector('.screen.active') || document.querySelector('#root');
        const ph = [...document.querySelectorAll('.sheet.show, [role="dialog"], .toast.show, .dy-man')].map((x) => x.innerText).join(' | ');
        ra.chu = ((s ? s.innerText : '') + (ph ? `\n[PHỦ] ${ph}` : '')).replace(/\n{2,}/g, '\n');
        // phần tử thò ra ngoài màn (không nằm trong khung cuộn ngang)
        const tho = [];
        for (const e of document.querySelectorAll('body *')) {
          const r = e.getBoundingClientRect(); if (!r.width || r.right <= window.innerWidth + 2) continue;
          let cha = e.parentElement, cuon = false; while (cha) { const o = getComputedStyle(cha).overflowX; if (['auto', 'scroll', 'hidden', 'clip'].includes(o)) { cuon = true; break; } cha = cha.parentElement; }
          if (!cuon && getComputedStyle(e).position !== 'fixed') tho.push((e.className && String(e.className).slice(0, 40)) || e.tagName);
          if (tho.length > 4) break;
        }
        ra.tho = tho;
        return ra;
      }).catch(() => ({ tran: 0, no: false, bia: [], chu: '', tho: [] }));
      NK.push({ luong, co, buoc: ten, anh, url: await t.evaluate(() => location.pathname + location.search).catch(() => ''), loi: loi.splice(0), ...d, chu: d.chu.slice(0, 2000) });
    },
    ghi: (chu) => QS.push({ luong, co, chu }),
    thu: async (ten, f) => { try { await f(); } catch (e) { S.ghi(`HỎNG ở "${ten}": ${String(e.message).split('\n')[0]}`); await S.chup(`HONG_${ten}`, 0); } },
    bam: async (chu, { trong = '', exact = false } = {}) => { const l = (trong ? t.locator(trong) : t).getByText(chu, { exact }).filter({ visible: true }).first(); await l.scrollIntoViewIfNeeded().catch(() => {}); await l.click(); },
    nut: async (sel) => { const l = t.locator(sel).filter({ visible: true }).first(); await l.scrollIntoViewIfNeeded().catch(() => {}); await l.click(); },
    co: async (sel) => (await t.locator(sel).filter({ visible: true }).count()) > 0,
    dem: async (sel) => t.locator(sel).filter({ visible: true }).count(),
    boQua: async () => { await t.waitForTimeout(350); const x = t.locator('.sheet.show').getByText('Để sau', { exact: true }); if (await x.count()) await x.first().click().catch(() => {}); },
    url: () => t.evaluate(() => location.pathname + location.search),
    goi: (duong) => pos.goi.filter((g) => g.duong === duong),
    luu: () => t.evaluate(() => Object.keys(localStorage).sort().join(',')),
  };
  try { await chay(S); } catch (e) { S.ghi(`DỪNG GIỮA CHỪNG: ${String(e.message).split('\n')[0]}`); await S.chup('dung_giua_chung', 0); }
  if (loi.length) NK.push({ luong, co, buoc: 'cuoi', anh: '', url: '', loi: loi.splice(0), tran: 0, no: false, bia: [], chu: '', tho: [] });
  if (!ctxCu) await ctx.close();
}

const themMon = async (S, slug, so = 1) => {
  const { t } = S;
  await t.goto(URL0 + '/mon/' + slug); await t.locator('.detail-addcart').waitFor();
  for (let i = 1; i < so; i++) await S.nut('.qty-ctrl button[aria-label]:last-child');
  await S.nut('.detail-addcart'); await t.waitForTimeout(400);
};

// ── L1: khách vãng lai — Trang chủ, hộp tin, chân trang, Menu, Trang món, giỏ ──
async function L1(S) {
  const { t } = S;
  await t.goto(URL0 + '/'); await S.chup('man_mo', 800);
  await S.thu('bo_qua', async () => { await S.bam('Bỏ qua'); });
  await S.chup('trang_chu', 900);
  await S.thu('tab_nhan', async () => {
    const tabs = await t.locator('.hseg button').allInnerTexts(); S.ghi(`Tab Trang chủ: ${tabs.join(' · ')}`);
    for (let i = 0; i < tabs.length; i++) { await t.locator('.hseg button').nth(i).scrollIntoViewIfNeeded(); await t.locator('.hseg button').nth(i).click(); await S.chup(`tab_${i}`, 300); S.ghi(`tab "${tabs[i]}": ${(await t.locator('.grid2').first().innerText().catch(() => '')).replace(/\n/g, ' / ').slice(0, 260)}`); }
  });
  await S.thu('chuong', async () => {
    S.ghi(`Chuông: ${await S.dem('.tin-chuong')} · số: ${await t.locator('.tin-so').allInnerTexts()}`);
    await S.nut('.tin-chuong'); await S.chup('hop_tin_vang_lai', 700);
    const ds = t.locator('.screen.active').getByText('Khai trương — giảm 20%').first(); if (await ds.count()) { await ds.click(); await S.chup('cham_tin_mo_menu', 700); S.ghi(`chạm tin "Khai trương" → ${await S.url()}; POST cham: ${JSON.stringify(S.goi('/thong-bao/41/cham').map((g) => g.than))}`); }
  });
  await S.thu('chan_trang', async () => { await t.goto(URL0 + '/trangchu'); await t.waitForTimeout(700); await t.mouse.wheel(0, 20000); await t.waitForTimeout(400); await t.mouse.wheel(0, 20000); await S.chup('chan_trang', 500); S.ghi(`Chân trang: ${(await t.locator('.ctw').innerText().catch(() => 'KHÔNG CÓ')).replace(/\n/g, ' / ').slice(0, 600)}`); });
  await S.thu('menu', async () => {
    await t.goto(URL0 + '/menu'); await S.chup('menu', 900);
    S.ghi(`Menu chip nhãn: ${(await t.locator('.nhan-chip').allInnerTexts()).join(' | ')}`);
    await t.mouse.wheel(0, 600); await S.chup('menu_cuon', 300);
    if (await S.co('.cat-tiles .ct:nth-child(2)')) { await S.nut('.cat-tiles .ct:nth-child(2)'); await S.chup('menu_loc_nhom'); }
    if (await S.co('.search-box input')) { await t.locator('.search-box input').first().fill('tra'); await S.chup('menu_tim_tra'); await t.locator('.search-box input').first().fill('xyz'); await S.chup('menu_tim_khong_thay'); await t.locator('.search-box input').first().fill(''); }
  });
  await S.thu('trang_mon', async () => {
    await t.goto(URL0 + '/mon/tra-luc-bao'); await S.chup('trang_mon', 900);
    S.ghi(`Trang món TLB: ô vàng ${await S.dem('[data-nd="mon.khongThuoc"]')}, nút nghe ${await S.dem('.v-say')}, video ${await S.dem('.v-play')}, chip nhãn ${(await t.locator('.nhan-chip').allInnerTexts()).join('|')}`);
    await t.mouse.wheel(0, 700); await S.chup('trang_mon_cuon', 400);
    await t.mouse.wheel(0, 900); await S.chup('trang_mon_cuon2', 400);
    if (await S.co('.v-say')) { await S.nut('.v-say'); await S.chup('bam_nghe', 300); }
    const v = t.locator('.v-play').filter({ visible: true }).first(); await t.evaluate(() => window.scrollTo(0, 0)); await t.mouse.wheel(0, -3000); if (await v.count()) { await v.click().catch(() => {}); await S.chup('bam_video', 900); S.ghi(`Video: khung ${await S.dem('.vp.yt.show')}, iframe ${await t.locator('iframe').evaluateAll((d) => d.map((x) => x.src.slice(0, 90)))}`); await t.locator('.vp-x').click().catch(() => {}); }
    await t.goto(URL0 + '/mon/tau-hu-gung'); await S.chup('mon_khong_nhan_nhu_cau', 800); S.ghi(`Tàu hũ (có nhu cầu, không thể chất/công dụng): ô vàng ${await S.dem('[data-nd="mon.khongThuoc"]')}`);
    await t.goto(URL0 + '/mon/tran-chau'); await S.chup('mon_topping', 800); S.ghi(`Trân châu (không thông tin công dụng): ô vàng ${await S.dem('[data-nd="mon.khongThuoc"]')}`);
  });
  await S.thu('gio', async () => {
    await themMon(S, 'tra-luc-bao', 2); await t.goto(URL0 + '/giohang'); await S.chup('gio_hang', 900);
    if (await S.co('.checkout-btn')) { await S.nut('.checkout-btn'); await S.chup('tiep_tuc_moi_dang_nhap', 800); S.ghi(`giỏ → ${await S.url()}`); }
  });
  await S.thu('uu_dai', async () => { await t.goto(URL0 + '/uudai'); await S.chup('uu_dai_vang_lai', 900); });
  await S.thu('ve_tqd', async () => { await t.goto(URL0 + '/ve-tu-quy-duong'); await S.chup('ve_tqd', 900); await t.mouse.wheel(0, 3000); await S.chup('ve_tqd_cuon', 300); S.ghi(`Về TQĐ: ${(await t.locator('.screen.active').innerText().catch(() => '')).replace(/\n/g, ' / ').slice(0, 700)}`); });
  await S.thu('dkgd', async () => { await t.goto(URL0 + '/dieu-kien-giao-dich'); await S.chup('dieu_kien', 900); S.ghi(`/dieu-kien-giao-dich: ${(await t.locator('.screen.active').innerText().catch(() => '')).slice(0, 200).replace(/\n/g, ' / ')}`); await t.goto(URL0 + '/dieu-kien-giao-dich?dieu=10'); await S.chup('dieu_kien_dieu10', 900); });
  await S.thu('cs', async () => { await t.goto(URL0 + '/chinh-sach-rieng-tu'); await S.chup('chinh_sach', 900); S.ghi(`/chinh-sach-rieng-tu: ${(await t.locator('.screen.active').innerText().catch(() => '')).slice(0, 160).replace(/\n/g, ' / ')}`); });
}

// ── L1H: Menu kiểu Highlands (chủ quán bật ở /admin) ──
async function L1H(S) {
  const { t } = S;
  await t.goto(URL0 + '/menu'); await S.chup('menu_hl', 1000);
  await S.thu('hl_chon', async () => { if (await S.co('.hl-chon')) { await S.nut('.hl-chon'); await S.chup('hl_tam_chon_nhom', 500); S.ghi(`Tấm chọn nhóm HL: ${(await t.locator('.hl-tam').innerText().catch(() => '')).replace(/\n/g, ' · ').slice(0, 500)}`);
    const bc = t.locator('.hl-tam').getByText('Bán chạy', { exact: true }); if (await bc.count()) { await bc.first().click(); await S.chup('hl_ban_chay', 500); } else await t.keyboard.press('Escape'); } else S.ghi('Menu HL: không thấy .hl-chon'); });
  await S.thu('hl_tim', async () => { if (await S.co('.hl-tim')) { await S.nut('.hl-tim'); await t.keyboard.type('pho nhi'); await S.chup('hl_tim', 500); } });
  await S.thu('hl_nhu_cau', async () => { await t.goto(URL0 + '/menu'); await t.waitForTimeout(700); await S.nut('.hl-chon'); await t.waitForTimeout(300); await t.locator('.hl-nhu button', { hasText: 'Bổ khí' }).click(); await S.chup('hl_bo_khi', 600); S.ghi(`HL chọn nhu cầu Bổ khí (không món nào có): ${(await t.locator('.screen.active').innerText()).replace(/\n/g, ' / ').slice(0, 300)}`); });
}

// ── L2: khách MỚI đăng ký — ô đồng ý, tạo mật khẩu, Tài khoản / Hồ sơ / công tắc / pháp lý ──
async function L2(S) {
  const { t, pos } = S;
  await t.goto(URL0 + '/dangnhap?tiep=%2Fgiohang'); await S.chup('dang_nhap', 700);
  await t.fill('#sdt', '0987654321'); await S.bam('Nhận mã qua Zalo'); await S.chup('nhap_ma', 600);
  await t.fill('#ma', '123456'); await S.nut('form button[type="submit"]'); await S.chup('thong_tin_cua_ban', 700);
  await t.fill('#ten', 'Mai'); await t.locator('.xh-hang button', { hasText: 'chị' }).click(); await t.fill('#dia-chi', '8 Phố Huế, Hai Bà Trưng');
  await t.locator('.dy-o').scrollIntoViewIfNeeded(); await S.chup('o_dong_y', 300);
  S.ghi(`Ô đồng ý: "${(await t.locator('.dy-o').innerText()).replace(/\n/g, '⏎')}" · số dòng hộp ≈ ${await t.locator('.dy-o span').first().evaluate((e) => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight || '20'))).catch(() => '?')}`);
  S.ghi(`Liên kết trong ô: ${JSON.stringify(await t.locator('.dy-o').evaluate((o) => [...o.querySelectorAll('a,button')].map((a) => { const rs = [...a.getClientRects()]; return { chu: a.innerText, so_manh: rs.length }; })).catch(() => []))}`);
  await S.thu('bam_lien_ket_dk', async () => { const lk = t.locator('.dy-o a, .dy-o button').first(); await lk.click(); await S.chup('doc_van_ban_1', 700); S.ghi(`sau chạm liên kết 1: url ${await S.url()}, ô tích ${await t.locator('.dy-o input').isChecked().catch(() => '?')}`); await t.locator('.bang-noi .bn-x').first().click().catch(() => t.keyboard.press('Escape')); await t.waitForTimeout(300); });
  await S.chup('chua_tich', 200);
  S.ghi(`chưa tích: nút Hoàn tất bật? ${await t.locator('form button[type="submit"]').isEnabled()}`);
  await t.check('.dy-o input[type="checkbox"]'); await S.chup('da_tich', 200);
  await S.nut('form button[type="submit"]'); await S.chup('tao_mat_khau', 900);
  const xm = S.goi('/dang-nhap/xac-minh'); S.ghi(`xác minh gửi dong_y_chinh_sach = ${JSON.stringify(xm.map((g) => g.than.dong_y_chinh_sach))}; khách POS: ${JSON.stringify(pos.khach.get('0987654321') && { dong_y: pos.khach.get('0987654321').dong_y })}`);
  await S.thu('mk', async () => { await t.fill('#mat-khau-moi', 'maimai88'); await t.fill('#mat-khau-lai', 'maimai88'); await S.nut('form button[type="submit"]'); await S.chup('dang_ky_xong', 1000); S.ghi(`đăng ký xong → ${await S.url()}`); });
  await S.thu('qua_chao', async () => { if (await S.co('.sheet.show')) { await S.chup('bang_qua_chao_mung', 0); await S.boQua(); } });
  await S.thu('man_dy_khach_moi', async () => { S.ghi(`khách mới vừa đăng ký có bị hỏi đồng ý lại không: màn đồng ý ${await S.dem('.dy-man')}`); });
  await S.thu('tai_khoan', async () => { await t.goto(URL0 + '/taikhoan'); await S.chup('tai_khoan', 1000); await t.mouse.wheel(0, 900); await S.chup('tai_khoan_cuon', 400); await t.mouse.wheel(0, 2000); await S.chup('tai_khoan_cuoi', 400);
    S.ghi(`Tài khoản: ${(await t.locator('.screen.active').innerText()).replace(/\n/g, ' / ').slice(0, 900)}`);
    S.ghi(`Công tắc: ${JSON.stringify(await t.locator('.tb-dong, .tb-dong-uu').evaluateAll((d) => d.map((x) => x.innerText.replace(/\n/g, ' · '))))}`); });
  await S.thu('cong_tac', async () => { const sw = t.locator('.tb-dong-uu .switch'); if (await sw.count()) { await sw.click(); await S.chup('bat_uu_dai', 1200); S.ghi(`bật Ưu đãi → POST /thiet-bi: ${JSON.stringify(S.goi('/thiet-bi').map((g) => g.than && g.than.cho_phep))} · dòng: ${(await t.locator('.tb-dong-uu').innerText()).replace(/\n/g, ' · ')}`); } });
  await S.thu('ho_so', async () => { await t.goto(URL0 + '/taikhoan/thongtin'); await S.chup('ho_so', 1000); await t.mouse.wheel(0, 900); await S.chup('ho_so_cuon', 400); await t.mouse.wheel(0, 2000); await S.chup('ho_so_cuoi', 400);
    const c = await t.locator('.screen.active').innerText(); S.ghi(`Hồ sơ có Email: ${/Email/i.test(c)}, Giới tính: ${/Giới tính/.test(c)}, sổ địa chỉ: ${await S.dem('.so-dc')} (${(await t.locator('.so-dong').allInnerTexts()).join(' | ').replace(/\n/g, ' ')})`); });
  await S.thu('email_gioi_tinh', async () => {
    const em = t.locator('.screen.active input[type="email"], .screen.active #email').first();
    if (await em.count()) { await em.fill('mai@example.com'); await S.nut('[data-nd="hs.gt.nu"]'); await S.chup('ho_so_email_gt', 300);
      await S.nut('[data-nd="hs.tt.nut"]'); await S.chup('ho_so_luu', 900);
      S.ghi(`PUT /toi: ${JSON.stringify(S.goi('/toi').filter((g) => g.pt === 'PUT').map((g) => g.than))}`); }
  });
  await S.thu('ve_tqd_tk', async () => { await t.goto(URL0 + '/taikhoan'); await t.waitForTimeout(800); const v = t.locator('.screen.active').getByText(/Về Tứ Quý Đường/).first(); if (await v.count()) { await v.click(); await S.chup('ve_tqd_tu_tai_khoan', 900); S.ghi(`Tài khoản › Về TQĐ → ${await S.url()}`); } else S.ghi('Tài khoản: không thấy dòng "Về Tứ Quý Đường"'); });
  await S.thu('xoa_tk', async () => { await t.goto(URL0 + '/taikhoan/xoa'); await S.chup('xoa_tai_khoan', 1000); await t.mouse.wheel(0, 1500); await S.chup('xoa_tai_khoan_cuon', 400); S.ghi(`Xoá TK: ${(await t.locator('.screen.active').innerText()).replace(/\n/g, ' / ').slice(0, 700)}`);
    await t.locator('.screen.active input[type="checkbox"]').first().check(); await t.locator('.screen.active input[type="password"]').first().fill('maimai88');
    await t.locator('.screen.active button').filter({ hasText: /Xoá tài khoản vĩnh viễn/ }).click(); await S.chup('xoa_hoi_lai', 700);
    const xn = t.locator('.sheet.show button, [role="dialog"] button, .screen.active button').filter({ hasText: /^Xoá|Xác nhận|Xoá vĩnh viễn/ }).filter({ visible: true });
    if (await xn.count() && (await S.url()).includes('/taikhoan/xoa')) { await xn.last().click(); }
    await S.chup('xoa_xong', 1200); S.ghi(`Sau xoá: url ${await S.url()}, POS còn khách ${pos.khach.has('0987654321')}, token ${!!(await t.evaluate(() => localStorage.getItem('kh_token')))}, localStorage ${await S.luu()}`); });
}

// ── L3: khách CŨ (Linh) — mở App (b: hỏi đồng ý lại một lần), đặt tại quán, giao Ahamove + sổ địa chỉ, voucher mờ ──
async function L3(S) {
  const { t, pos } = S;
  await t.goto(URL0 + '/trangchu'); await S.chup('mo_app_khach_cu', 1200);
  S.ghi(`Mở App: màn đồng ý ${await S.dem('.dy-man')} · bảng nổi đè lên: ${(await t.locator('.sheet.show').allInnerTexts()).join(' | ').replace(/\n/g, ' / ').slice(0, 200)}`);
  await S.boQua();
  if (await S.co('.dy-man')) {
    await S.thu('doc_dk', async () => { const d = t.locator('.dy-man .dy-doc').first(); if (await d.count()) { await d.click(); await S.chup('man_dy_doc_van_ban', 800); await t.keyboard.press('Escape'); await t.locator('.bang-noi .bn-x').first().click().catch(() => {}); await t.waitForTimeout(300); await S.chup('man_dy_sau_doc', 200); } });
    await t.locator('.dy-man').getByText('Đồng ý và tiếp tục', { exact: true }).click(); await S.chup('da_dong_y', 1000);
    S.ghi(`Đồng ý → POST /toi/dong-y ${JSON.stringify(S.goi('/toi/dong-y').map((g) => g.than))}; màn còn ${await S.dem('.dy-man')}`);
    await t.reload(); await S.chup('tai_lai_khong_hoi_nua', 1200); S.ghi(`tải lại: màn đồng ý ${await S.dem('.dy-man')}`);
  }
  await S.boQua();
  await S.thu('chuong_khach', async () => { S.ghi(`Chuông khách: ${await S.dem('.tin-chuong')} số ${(await t.locator('.tin-so').allInnerTexts()).join()}`); await S.nut('.tin-chuong'); await S.chup('hop_tin_khach', 800); });
  // tại quán
  await S.thu('dat_tai_quan', async () => {
    await themMon(S, 'tra-luc-bao'); await themMon(S, 'tau-hu-gung');
    await t.goto(URL0 + '/giohang'); await S.chup('gio', 900);
    await S.nut('.screen.active .checkout-btn'); await S.chup('thanh_toan', 1200);
    await t.mouse.wheel(0, 600); await S.chup('thanh_toan_voucher', 400);
    S.ghi(`Voucher ở Thanh toán: ${(await t.locator('.screen.active').innerText()).match(/(VC20K|SHIP15|TU200K)[^\n]*(\n[^\n]*){0,2}/g)}`);
    const vx = S.goi('/gio/bao-gia').slice(-1)[0]; S.ghi(`báo giá cuối: vouchers=${JSON.stringify(vx && vx.than.vouchers)}`);
    await S.thu('cham_voucher_mo', async () => { const m = t.locator('.screen.active').getByText('SHIP15').first(); if (await m.count()) { await m.click(); await S.chup('cham_voucher_mo', 500); const vx2 = S.goi('/gio/bao-gia').slice(-1)[0]; S.ghi(`chạm voucher ship (mờ) → vouchers gửi ${JSON.stringify(vx2 && vx2.than.vouchers)}`); } });
    if (await t.locator('.the-vi .switch.on').count()) await S.nut('.the-vi');
    const truoc = pos.khach.get('0909123456').don.length;
    await S.nut('.nut-dat'); await S.chup('dat_qr', 1500);
    S.ghi(`Đặt tại quán (QR): đơn mới ${pos.khach.get('0909123456').don.length - truoc}, POST /don ${S.goi('/don').filter((g) => g.pt === 'POST').length}`);
    const d = pos.khach.get('0909123456').don[0]; if (d) { pos.traTien('0909123456', d.ma); await t.waitForTimeout(6500); await S.chup('tien_ve', 300); }
  });
  // giao Ahamove + sổ địa chỉ
  await S.thu('giao', async () => {
    await themMon(S, 'tra-luc-bao', 2); await t.goto(URL0 + '/thanhtoan'); await t.waitForTimeout(1200);
    await t.locator('#checkout .mode-opt, .mode-opt', { hasText: 'Giao tận nơi' }).first().click(); await S.chup('chon_giao', 900);
    S.ghi(`Giao: chip sổ ${(await t.locator('.gh-so .gh-chip').allInnerTexts()).join(' | ')} · ô ghi chú "${await t.locator('.gh-ghi-chu').first().inputValue().catch(() => '?')}"`);
    await t.locator('.gh-khoi').scrollIntoViewIfNeeded(); await S.chup('khoi_giao', 300);
    if (await S.co('.gh-so .gh-chip')) { await t.locator('.gh-so .gh-chip', { hasText: 'Cơ quan' }).click(); await S.chup('chon_co_quan', 400); S.ghi(`chọn Cơ quan: ô ghi chú "${await t.locator('.gh-ghi-chu').first().inputValue().catch(() => '?')}"`); }
    const gc = t.locator('.gh-ghi-chu').first(); if (await gc.count()) { await gc.fill('Để ở bảo vệ toà nhà'); }
    if (await S.co('.gh-tinh')) { await S.nut('.gh-tinh'); await S.chup('tinh_phi', 1500); }
    if (await S.co('.gh-dung')) { await S.nut('.gh-dung'); await S.chup('dung_dia_chi', 800); }
    S.ghi(`báo phí gửi: ${JSON.stringify(S.goi('/giao/bao-phi').map((g) => g.than))}`);
    await t.mouse.wheel(0, 1200); await S.chup('bang_tien_giao', 500);
    S.ghi(`Voucher khi giao: ${(await t.locator('.screen.active').innerText()).match(/(VC20K|SHIP15|TU200K)[^\n]*(\n[^\n]*){0,2}/g)}`);
    if (await t.locator('.the-vi .switch.on').count()) await S.nut('.the-vi');
    await S.nut('.nut-dat'); await S.chup('dat_giao', 1800);
    const d = pos.khach.get('0909123456').don[0]; const g = S.goi('/don').filter((x) => x.pt === 'POST').slice(-1)[0];
    S.ghi(`đơn giao: ${JSON.stringify({ ma: d.ma, cach_nhan: d.cach_nhan, tong: d.tong, giao: d.giao && d.giao.dia_chi, than_giao: g && g.than.giao })}`);
    pos.traTien('0909123456', d.ma); d.giao.trang_thai = 'co_tai_xe'; d.giao.tai_xe = { ten: 'Nguyễn Văn Tài', sdt: '0901112223', bien_so: '29X1-123.45' };
    await t.waitForTimeout(6500); await S.chup('theo_doi_tai_xe', 300);
  });
  await S.thu('giao_vi_tri', async () => {
    await themMon(S, 'tau-hu-gung'); await t.goto(URL0 + '/thanhtoan'); await t.waitForTimeout(1200);
    await t.locator('.mode-opt', { hasText: 'Giao tận nơi' }).first().click(); await t.waitForTimeout(600);
    await S.nut('.gh-gps'); await S.chup('lay_vi_tri', 1800); S.ghi(`Lấy vị trí: ${(await t.locator('.gh-khoi').innerText()).replace(/\n/g, ' / ').slice(0, 300)}`);
    await S.nut('.gh-tinh'); await S.chup('vi_tri_tinh_phi', 1500); if (await S.co('.gh-dung')) { await S.nut('.gh-dung'); await S.chup('vi_tri_dung', 700); }
    S.ghi(`báo phí theo vị trí: ${JSON.stringify(S.goi('/giao/bao-phi').slice(-1).map((g) => g.than))}`);
  });
  // sổ địa chỉ ở Hồ sơ: thêm / sửa / xoá / đặt mặc định
  await S.thu('so_dia_chi', async () => {
    await t.goto(URL0 + '/taikhoan/thongtin'); await t.locator('.so-dc').waitFor(); await t.locator('.so-dc').scrollIntoViewIfNeeded(); await S.chup('so_dia_chi', 500);
    await S.nut('.so-them'); await t.locator('.so-bang').waitFor(); await t.locator('#so-ten').fill('Nhà mẹ'); await t.locator('#so-duong').fill('8 Phố Huế'); await t.locator('#so-ghi-chu').fill('Cổng xanh');
    await S.chup('so_them_bang', 300);
    if (await S.co('.so-bang .gh-gps')) { await S.nut('.so-bang .gh-gps'); await S.chup('so_lay_vi_tri', 1500); }
    await t.locator('.so-bang .hq-b').click(); await t.waitForTimeout(800); await S.chup('so_da_them', 300);
    await t.locator('.so-dong', { hasText: 'Nhà mẹ' }).locator('[data-nd="hs.so.sua"]').click(); await t.locator('#so-ghi-chu').fill('Cổng xanh, gọi trước'); await t.locator('.so-bang .hq-b').click(); await t.waitForTimeout(700); await S.chup('so_da_sua', 300);
    await t.locator('.so-dong', { hasText: 'Nhà mẹ' }).locator('[data-nd="hs.so.datMacDinh"]').click(); await t.waitForTimeout(700); await S.chup('so_mac_dinh', 300);
    await t.locator('.so-dong', { hasText: 'Cơ quan' }).locator('[data-nd="hs.so.bo"]').click(); await S.chup('so_hoi_xoa', 300); await t.locator('.so-hoi .so-xoa-co').click(); await t.waitForTimeout(700); await S.chup('so_da_xoa', 300);
    S.ghi(`Sổ sau thao tác: ${(await t.locator('.so-dong').allInnerTexts()).join(' | ').replace(/\n/g, ' ')} · ghi POS ${JSON.stringify(pos.goi.filter((g) => /^\/toi\/dia-chi/.test(g.duong)).map((g) => [g.pt, g.than]))}`);
  });
}

// ── L4 (b): khách chưa đồng ý bấm đặt đơn / nhận điểm / đổi quà / nhập thẻ quà — DONG-Y-2. /toi không mang dong_y_phien_ban (App không tự hỏi lúc mở) ──
async function L4(S) {
  const { t, pos } = S;
  pos.anDongY = true; const k = pos.khach.get('0909123456');
  const xu = async (ten) => {
    await S.chup(`${ten}_giai_thich`, 900);
    S.ghi(`${ten}: màn đồng ý ${await S.dem('.dy-man')} · câu "${(await t.locator('.dy-man .dy-cau').innerText().catch(() => '')).trim()}"`);
    if (await S.co('.dy-man')) { await t.locator('.dy-man').getByText('Đồng ý và tiếp tục', { exact: true }).click(); await S.chup(`${ten}_tu_lam_tiep`, 1500); }
  };
  await t.goto(URL0 + '/trangchu'); await t.waitForTimeout(900); await S.boQua();
  await S.thu('dat_don', async () => {
    await themMon(S, 'tra-luc-bao'); await t.goto(URL0 + '/thanhtoan'); await t.waitForTimeout(1200);
    if (await t.locator('.the-vi .switch.on').count()) await S.nut('.the-vi');
    await S.nut('.nut-dat'); await xu('dat_don');
    const ps = S.goi('/don').filter((g) => g.pt === 'POST');
    S.ghi(`Đặt đơn: POST /don ${ps.length} lượt, khoá ${[...new Set(ps.map((g) => g.than.khoa_gui))].length}, đơn tạo ${k.don.length}, dong_y POS ${k.dong_y}, url ${await S.url()}`);
    const d = k.don[0]; if (d) { await t.evaluate(() => 0); }
  });
  // reset để thử cửa tiếp: khách lại "chưa đồng ý" (như khách khác)
  const lai = async () => { k.dong_y = 1; await t.goto(URL0 + '/trangchu'); await t.waitForTimeout(700); await t.reload(); await t.waitForTimeout(900); await S.boQua(); };
  await S.thu('nhan_diem', async () => { await lai(); await t.goto(URL0 + '/uudai'); await t.locator('#ma-bill').waitFor(); await t.fill('#ma-bill', 'BILL123'); await t.getByText('Nhận điểm', { exact: true }).click(); await xu('nhan_diem');
    S.ghi(`Nhận điểm: lượt ${S.goi('/nhan-diem').length}, điểm ${k.diem}, chữ: ${(await t.locator('.screen.active').innerText()).match(/[^\n]*điểm[^\n]*/gi)?.slice(0, 4)}`); });
  await S.thu('doi_qua', async () => { await lai(); await t.goto(URL0 + '/uudai/doi-qua'); await S.chup('kho_qua', 1000); const n = t.locator('.screen.active button').filter({ hasText: /^Đổi/ }).filter({ visible: true }); S.ghi(`Kho quà: nút Đổi ${await n.count()}`);
    if (await n.count()) { await n.first().click(); await S.chup('doi_qua_hoi', 600); const x = t.locator('.sheet.show button, [role="dialog"] button, .screen.active button').filter({ hasText: /Đổi|Xác nhận/ }).filter({ visible: true }); if (await x.count()) await x.last().click(); await xu('doi_qua'); }
    S.ghi(`Đổi quà: lượt ${S.goi('/qua/1/doi').length}, điểm ${k.diem}, voucher ${k.vc.map((v) => v.code).join(',')}`); });
  await S.thu('the_qua', async () => { await lai(); await t.goto(URL0 + '/nhanqua?ma=ABCD-EFGH-JKLM'); await S.chup('nhan_qua', 1000); const n = t.locator('.screen.active button').filter({ hasText: /Nhận|Nhập|Nạp/ }).filter({ visible: true }); if (await n.count()) { await n.first().click(); await xu('nhap_the_qua'); }
    S.ghi(`Nhập thẻ quà: lượt ${S.goi('/gift-card/nhap').length}, ví ${k.so_du_vi}`); });
  await S.thu('de_sau', async () => { await lai(); await t.fill('#ma-bill', 'BILL123').catch(async () => { await t.goto(URL0 + '/uudai'); await t.locator('#ma-bill').fill('BILL123'); }); await t.getByText('Nhận điểm', { exact: true }).click(); await t.waitForTimeout(800);
    if (await S.co('.dy-man')) { await t.locator('.dy-man').getByText('Để sau', { exact: true }).click(); await S.chup('de_sau', 800); } S.ghi(`Để sau: url ${await S.url()}, còn đăng nhập ${!!(await t.evaluate(() => localStorage.getItem('kh_token')))}, lượt nhận điểm ${S.goi('/nhan-diem').length}`); });
}

// ── L5: khách cũ chọn "Để sau" ở màn mở App (b) ──
async function L5(S) {
  const { t } = S;
  await t.goto(URL0 + '/trangchu'); await S.chup('mo_app', 1200); await S.boQua();
  if (await S.co('.dy-man')) { await t.locator('.dy-man').getByText('Để sau', { exact: true }).click(); await S.chup('de_sau', 1000); S.ghi(`Để sau (màn mở App): url ${await S.url()}, token ${!!(await t.evaluate(() => localStorage.getItem('kh_token')))}, kh_sdt_may ${!!(await t.evaluate(() => localStorage.getItem('kh_sdt_may')))}`); }
  else S.ghi('không có màn đồng ý khi mở App');
}

// ── L6: hai khách một máy — Linh dùng (sổ, tin, kế hoạch, trắc nghiệm) → Đăng xuất → Nam đăng nhập ──
async function L6(S) {
  const { t, pos } = S;
  await t.goto(URL0 + '/dangnhap'); await t.waitForTimeout(600);
  await t.fill('#sdt', '0909123456'); await t.fill('#mat-khau', 'matkhau1'); await S.nut('form button[type="submit"]'); await t.waitForTimeout(1200);
  await S.chup('linh_sau_dang_nhap', 0); await S.boQua();
  if (await S.co('.dy-man')) await t.locator('.dy-man').getByText('Đồng ý và tiếp tục', { exact: true }).click();
  await S.boQua(); await S.chup('linh_dang_nhap', 500);
  await S.thu('ke_hoach', async () => { await t.goto(URL0 + '/kehoach'); await S.chup('ke_hoach', 1000); await t.goto(URL0 + '/kehoach/uongthuoc'); await t.waitForTimeout(800); await S.bam('＋ Thêm').catch(() => {}); await t.waitForTimeout(400);
    const o = t.locator('.sheet.show input[type="text"], .sheet.show input:not([type])').first(); if (await o.count()) { await o.fill('Thuốc bổ của Linh'); const l = t.locator('.sheet.show button').filter({ hasText: /Lưu|Thêm/ }).filter({ visible: true }); if (await l.count()) await l.last().click(); } await S.chup('ke_hoach_them_thuoc', 700); });
  await S.thu('trac_nghiem', async () => {
    await t.goto(URL0 + '/tracnghiem'); await S.chup('trac_nghiem', 900);
    await S.nut('.sex').catch(() => {}); await S.nut('.screen.active .checkout-btn'); await t.waitForTimeout(600);
    for (let i = 0; i < 90 && /\/lam/.test(await S.url()); i++) {
      if (await S.co('.tc-opt.abcd')) { await t.locator('.tc-opt.abcd').filter({ visible: true }).nth(i % 3).click().catch(() => {}); await t.waitForTimeout(220); continue; }
      if (await S.co('.tc-opt')) { await S.nut('.tc-opt'); await S.bam('Xem kết quả').catch(() => {}); await t.waitForTimeout(700); break; }
      await t.waitForTimeout(250);
    }
    await S.chup('trac_nghiem_hoi_chia_se', 700);
    const dy = t.locator('.screen.active button').filter({ hasText: /Đồng ý/ }).filter({ visible: true }); if (await dy.count()) await dy.first().click();
    await S.chup('trac_nghiem_ket_qua', 900); await t.mouse.wheel(0, 2500); await S.chup('trac_nghiem_ket_qua_cuoi', 400);
    S.ghi(`Kết quả trắc nghiệm có câu "không phải chẩn đoán": ${/không phải chẩn đoán/i.test(await t.locator('.screen.active').innerText())}`);
  });
  await S.thu('hop_tin', async () => { await t.goto(URL0 + '/thongbao'); await S.chup('linh_hop_tin', 900); });
  await themMon(S, 'tra-pho-nhi-tao-do');
  S.ghi(`localStorage của Linh: ${await S.luu()}`);
  await t.goto(URL0 + '/taikhoan'); await t.waitForTimeout(800); await S.bam('Đăng xuất'); await S.chup('dang_xuat', 900);
  S.ghi(`sau Đăng xuất: ${await S.luu()}`);
  await t.goto(URL0 + '/dangnhap'); await S.chup('dang_nhap_may_nho_so', 700);
  if (await S.co('.mk-so')) await S.bam('Không phải bạn?');
  await t.fill('#sdt', '0912000111'); await t.fill('#mat-khau', 'matkhau2'); await S.nut('form button[type="submit"]'); await t.waitForTimeout(1200);
  await S.chup('nam_sau_dang_nhap', 0); await S.boQua();
  if (await S.co('.dy-man')) { await S.chup('nam_man_dong_y', 0); await t.locator('.dy-man').getByText('Đồng ý và tiếp tục', { exact: true }).click(); }
  await S.boQua(); await S.chup('nam_trang_chu', 800);
  await t.goto(URL0 + '/giohang'); await S.chup('nam_gio_hang', 800); S.ghi(`Nam giỏ: ${(await t.locator('.screen.active').innerText()).replace(/\n/g, ' / ').slice(0, 160)}`);
  S.ghi(`Nam: localStorage ${await S.luu()}`);
  await t.goto(URL0 + '/thongbao'); await S.chup('nam_hop_tin', 900); S.ghi(`Nam hộp tin: ${(await t.locator('.screen.active').innerText()).replace(/\n/g, ' / ').slice(0, 400)}`);
  await t.goto(URL0 + '/kehoach/uongthuoc'); await S.chup('nam_uong_thuoc', 900);
  await t.goto(URL0 + '/tracnghiem'); await S.chup('nam_trac_nghiem', 900);
  await t.goto(URL0 + '/taikhoan/thongtin'); await S.chup('nam_ho_so', 1000); S.ghi(`Nam sổ địa chỉ: ${(await t.locator('.so-dong').allInnerTexts()).join(' | ') || 'trống'}`);
  await themMon(S, 'tra-luc-bao'); await t.goto(URL0 + '/thanhtoan'); await t.waitForTimeout(1200); await t.locator('.mode-opt', { hasText: 'Giao tận nơi' }).first().click().catch(() => {}); await S.chup('nam_giao', 900);
  S.ghi(`Nam Thanh toán giao: ${(await t.locator('.gh-khoi').innerText().catch(() => '')).replace(/\n/g, ' / ').slice(0, 400)}`);
  await t.goto(URL0 + '/taikhoan/donhang'); await S.chup('nam_don_hang', 900);
  const toanBo = await t.evaluate(() => document.body.innerText + JSON.stringify(Object.fromEntries(Object.entries(localStorage))));
  S.ghi(`Nam thấy dấu của Linh? Láng Hạ ${/Láng Hạ/.test(toanBo)}, "Thuốc bổ của Linh" ${/Thuốc bổ của Linh/.test(toanBo)}, "Linh" ${/Linh/.test(toanBo)}, đơn A0999 ${/A0999/.test(toanBo)}`);
}

// ── L7: /admin — Chế độ sửa, Đi tới màn, Tìm chữ mới của hôm nay ──
async function L7(S) {
  const { t } = S;
  await t.goto(URL0 + '/admin'); await S.chup('admin', 800);
  await t.fill('input[name="ten"]', 'linh'); await t.fill('input[name="mat_khau"]', 'dung'); await S.nut('#qt-dang-nhap button[type="submit"]'); await S.chup('admin_bang', 900);
  await S.bam('Bật Chế độ sửa'); await S.chup('che_do_sua', 1000);
  await S.thu('di_toi_man', async () => { await S.bam('Đi tới màn', { trong: '.cms-bar' }); await S.chup('di_toi_man', 600);
    const ds = await t.locator('#sheetCms .cs-go button').allInnerTexts(); S.ghi(`Đi tới màn (${ds.length}): ${ds.join(' · ')}`);
    for (const ten of ['Về Tứ Quý Đường', 'Điều kiện', 'Thông báo', 'Hộp tin']) { const b = t.locator('#sheetCms .cs-go button', { hasText: ten }); if (await b.count()) { await b.first().click(); await S.chup(`di_toi_${ten.replace(/\s+/g, '_')}`, 900); await S.bam('Đi tới màn', { trong: '.cms-bar' }); await t.waitForTimeout(300); } else S.ghi(`Đi tới màn: KHÔNG có "${ten}"`); }
    await t.keyboard.press('Escape');
  });
  const tim = async (chu) => {
    await t.goto(URL0 + '/trangchu'); await t.locator('.cms-bar').waitFor(); await t.waitForTimeout(500);
    await S.bam('Chữ của màn này', { trong: '.cms-bar' }); await t.waitForTimeout(400);
    const o = t.locator('#sheetCms .cs-tim').first(); await o.fill(chu); await t.waitForTimeout(500);
    const kq = await t.locator('#sheetCms').innerText(); S.ghi(`Tìm chữ "${chu}": ${kq.replace(/\n/g, ' · ').slice(0, 300)}`);
    await S.chup(`tim_${chu.replace(/[^\p{L}\p{N}]+/gu, '_').slice(0, 20)}`, 100);
  };
  for (const c of ['Không phải thuốc', 'không phải chẩn đoán', 'Thông báo đơn hàng', 'Ưu đãi & tin mới', 'Điều kiện giao dịch', 'Ghi chú cho shipper', 'Địa chỉ đã lưu', 'Bán chạy', 'Ưu đãi nhiều nhất', 'Kiểu Menu', 'Về Tứ Quý Đường']) await S.thu(`tim_${c}`, () => tim(c));
  await S.thu('o_khong_thuoc_che_do_sua', async () => { await t.goto(URL0 + '/mon/tra-luc-bao'); await t.waitForTimeout(1200); await S.chup('mon_che_do_sua', 300); const b = t.locator('.cms-lop .cms-pen[data-but="mon.khongThuoc"]'); S.ghi(`bút ✎ ô không phải thuốc: ${await b.count()}`); if (await b.count()) { await b.first().click(); await S.chup('bang_sua_khong_thuoc', 500); S.ghi(`Bảng sửa: ${(await t.locator('[data-bang-sua="mon.khongThuoc"]').innerText().catch(() => '')).replace(/\n/g, ' · ').slice(0, 300)}`); } });
}

// ── L8: POS thiếu dữ liệu — không số bịa ──
async function L8(S) {
  const { t, pos } = S;
  pos.thieu = true; pos.tinh.anhV43 = false; pos.tinh.hopTin = false; pos.tinh.thongBao = false;
  await t.goto(URL0 + '/trangchu'); await S.chup('trang_chu_thieu', 1000); await t.mouse.wheel(0, 20000); await S.chup('chan_trang_thieu', 500);
  S.ghi(`chân trang khi /quan thiếu: ${(await t.locator('.ctw').innerText().catch(() => 'không có')).replace(/\n/g, ' / ').slice(0, 300)}`);
  await t.goto(URL0 + '/menu'); await S.chup('menu_thieu', 900);
  await t.goto(URL0 + '/mon/nuoc-ep-can-tay-tao-xanh'); await S.chup('mon_khong_gia_hang', 900);
  await t.goto(URL0 + '/mon/ca-phe-muoi'); await S.chup('mon_con_hang_null', 900);
  await t.goto(URL0 + '/ve-tu-quy-duong'); await S.chup('ve_tqd_thieu', 900);
  pos.tinh.v42 = true; await t.goto(URL0 + '/trangchu'); await S.chup('pos_cu_v42', 1000); await t.goto(URL0 + '/ve-tu-quy-duong'); await S.chup('ve_tqd_v42', 900);
}

// ── L9 (a + POS 2): App cũ còn mở (bản 1) khi chủ quán đã gõ bắt buộc 2 — khách bấm đặt đơn ──
async function L9(S) {
  const { t, pos } = S; const k = pos.khach.get('0909123456');
  await t.goto(URL0 + '/trangchu'); await t.waitForTimeout(900); await S.boQua(); await S.chup('mo', 200);
  await themMon(S, 'tra-luc-bao'); await t.goto(URL0 + '/thanhtoan'); await t.waitForTimeout(1200);
  if (await t.locator('.the-vi .switch.on').count()) await S.nut('.the-vi');
  await S.nut('.nut-dat'); await S.chup('dat_bi_chan', 900);
  if (await S.co('.dy-man')) { await t.locator('.dy-man').getByText('Đồng ý và tiếp tục', { exact: true }).click(); await S.chup('sau_dong_y', 1500); }
  S.ghi(`App bản 1 + POS bắt buộc 2: POST /toi/dong-y ${JSON.stringify(S.goi('/toi/dong-y').map((g) => g.than))}, POST /don ${S.goi('/don').filter((g) => g.pt === 'POST').length}, đơn ${k.don.length}, màn: ${(await t.locator('.screen.active').innerText()).replace(/\n/g, ' / ').slice(0, 300)} ${(await t.locator('.dy-man').innerText().catch(() => '')).slice(0, 200)}`);
}

// ── LP: địa chỉ sổ có tên phường cũ (quầy gõ) → ô Phường ở Thanh toán ──
async function LP(S) {
  const { t, pos } = S;
  pos.khach.get('0909123456').so.find((d) => d.ten === 'Cơ quan').phuong = 'Phường Trung Hoà';
  await t.goto(URL0 + '/trangchu'); await t.waitForTimeout(900); await S.boQua(); if (await S.co('.dy-man')) await t.locator('.dy-man').getByText('Đồng ý và tiếp tục', { exact: true }).click();
  await themMon(S, 'tra-luc-bao'); await t.goto(URL0 + '/thanhtoan'); await t.waitForTimeout(1200);
  await t.locator('.mode-opt', { hasText: 'Giao tận nơi' }).first().click(); await t.waitForTimeout(600);
  await t.locator('.gh-so .gh-chip', { hasText: 'Cơ quan' }).click(); await t.locator('.gh-phuong').scrollIntoViewIfNeeded(); await S.chup('phuong_cu', 500);
  S.ghi(`Ô Phường khi địa chỉ sổ có "Phường Trung Hoà": "${await t.locator('.gh-phuong').inputValue()}"`);
  await t.locator('.gh-dia-chi').fill('45 Trần Duy Hưng, ngõ 2'); await S.nut('.gh-tinh'); await t.waitForTimeout(1200); if (await S.co('.gh-tinh')) { await S.nut('.gh-tinh'); await t.waitForTimeout(1200); }
  await S.chup('phuong_cu_sua_chu', 300); S.ghi(`sửa chữ rồi tính phí: ${JSON.stringify(S.goi('/giao/bao-phi').map((g) => g.than))}`);
}

const LUONG = {
  L1: [L1, { manDau: true }], L1H: [L1H, { nd: { 'menu.kieuHL': true } }], L2: [L2, {}], L3: [L3, { dn: '0909123456' }], L4: [L4, { dn: '0909123456' }], L5: [L5, { dn: '0909123456' }],
  LP: [LP, { dn: '0909123456' }], L6: [L6, {}], L7: [L7, {}], L8: [L8, {}], L9: [L9, { dn: '0909123456', batBuoc: 2 }],
};
if (require.main === module) (async () => {
  const pw = require('playwright');
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox', '--disable-gpu'] });
  const chon = process.argv.slice(2).filter((x) => LUONG[x]);
  const cos = process.env.CO ? process.env.CO.split(',').map(Number) : [390];
  for (const ten of (chon.length ? chon : Object.keys(LUONG))) {
    const [f, o] = LUONG[ten];
    for (const co of cos) {
      const pos = posChuan(o.batBuoc !== undefined ? { batBuoc: o.batBuoc } : {});
      const nd = { ...(o.nd || {}) }; if (ten === 'L4') nd['hien.dq'] = true;
      if (Object.keys(nd).length) datNoiDung(pos, nd);
      await may(trinh, `${TT}${ten}`, co, { dn: o.dn || null, manDau: !!o.manDau, pos }, f);
    }
  }
  await trinh.close();
  const tep = path.join(DIR, `nhat_ky_${chon.join('_') || 'tat_ca'}_${process.env.CO || '390'}.json`);
  fs.writeFileSync(tep, JSON.stringify({ NK, QS }, null, 1));
  for (const x of NK) { const c = [x.loi.length ? '⚠ ' + x.loi.join(' ‖ ') : '', x.tran > 1 ? `TRÀN ${x.tran}px` : '', x.tho && x.tho.length ? `THÒ ${x.tho.join(',')}` : '', x.no ? 'CHỮ NỢ' : '', x.bia && x.bia.length ? `BỊA ${x.bia.join(',')}` : ''].filter(Boolean).join(' '); console.log(`[${x.luong} ${x.co}] ${x.buoc} ${x.url} ${c}`); }
  for (const q of QS) console.log(`QS [${q.luong} ${q.co}] ${q.chu}`);
  console.log('nhật ký:', tep);
})();
