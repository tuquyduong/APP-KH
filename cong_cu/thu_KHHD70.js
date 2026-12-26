#!/usr/bin/env node
// THỬ KH-HD70 — nối hợp đồng POS v70 (KH-THEM-TT-1): giá đợt tách Giờ vàng, người nhận + SĐT che, đã trả thực, nhãn ưu đãi dòng món.
// Phần 1 tĩnh; Phần 2 màn Chi tiết đơn thật trong Chromium (KHONG_TRINH_DUYET=1 → bỏ). LUU_ANH_DIR=… để chụp ảnh. Chạy: node cong_cu/thu_KHHD70.js → "n đạt · m hỏng".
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

(async () => {
  globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  const GH = await nap('src/giaHang.js'), GI = await nap('src/giaoHang.js'), H = await nap('src/hoaDon.js'), MP = await nap('src/monPos.js');
  const IDX = await nap('src/noiDung/nd/index.js'), ND = await nap('src/noiDung/nd.js');
  const hd = doc('thiet_ke/HOP_DONG_API_KH.md'), chep = doc('viec/KH-HD70/hop_dong_v70.md');
  const pb = (s) => +((/^PHIEN_BAN: (\d+)$/m.exec(s) || [])[1] || 0);

  k('A1 hợp đồng chép v70 từng byte; có đủ tên trường mới', () => pb(chep) === 70 && (pb(hd) === 70 ? hd === chep : pb(hd) > 70)
    && ['uu_dai_dot', 'da_tra_sau_hoan', 'giao.nguoi_nhan', 'giao.sdt_nhan_che', 'nhan_uu_dai', 'diem_thu_hoi'].every((t) => hd.includes(t)));

  // Món vừa có đợt vừa đang Giờ vàng (Giờ vàng thắng) — POS v70 gửi thêm uu_dai_dot đủ % theo hạng
  const mon = { ma: 'C', gia: 35000, dot: { ten: 'Khai trương', pt: 10 }, gia_dot: 31500, gia_hang: [{ hang_id: 2, gia: 29900 }], uu_dai: { gia: 17500, pt: 50, hang: [{ hang_id: 2, gia: 17500, pt: 50 }] },
    uu_dai_dot: { gia: 31500, pt: 10, hang: [{ hang_id: 2, gia: 29900, pt: 15 }] }, uu_dai_gv_sap: { gia: 1, pt: 1, bat_dau: 'x' },
    co: [{ ma: 'thuong', ten: 'Thường', gia: 35000, uu_dai: { gia: 17500, pt: 50 }, uu_dai_dot: { gia: 31500, pt: 10, hang: [{ hang_id: 2, gia: 29900, pt: 15 }] } },
      { ma: 'lon', ten: 'Lớn', gia: 45000, gia_hang: [{ hang_id: 2, gia: 38500 }], uu_dai: { gia: 27500, pt: 39 }, uu_dai_dot: { gia: 40500, pt: 10, hang: [{ hang_id: 2, gia: 38500, pt: 14 }] } }] };
  const a = GH.anGioVang(mon, new Set(['C']), true);
  k('B1 ngoài tab Giờ vàng: vãng lai giá đợt + % đợt; khách có hạng giá hạng + % THẬT của hạng (trước v70: không có %)', () => JSON.stringify([GH.uuDaiChoKhach(a, null), GH.uuDaiChoKhach(a, { id: 2 })]) === '[{"gia":31500,"pt":10},{"gia":29900,"pt":15}]');
  k('B2 cỡ Lớn: vãng lai nay có số đợt 40.500đ (trước: trống); hạng 38.500đ; không lọt 27.500đ Giờ vàng', () => GH.giaMotLy(a, null, 'lon') === 40500 && GH.giaMotLy(a, { id: 2 }, 'lon') === 38500);
  k('B3 không đổi món gốc; giá báo trước Giờ vàng bị bỏ; maGv null → nguyên', () => mon.uu_dai.gia === 17500 && mon.co[1].uu_dai.gia === 27500 && a.uu_dai_gv_sap === null && a.co[1].uu_dai_gv_sap === null && GH.anGioVang(mon, null) === mon);
  const chiGv = { ma: 'A', gia: 30000, gia_hang: [{ hang_id: 2, gia: 28500 }], uu_dai: { gia: 15000, pt: 50, hang: [{ hang_id: 2, gia: 15000, pt: 50 }] }, uu_dai_dot: null, co: [{ ma: 'thuong', ten: 'Thường', gia: 30000, uu_dai: { gia: 15000, pt: 50 }, uu_dai_dot: null }, { ma: 'lon', ten: 'Lớn', gia: 40000, uu_dai: { gia: 25000, pt: 38 }, uu_dai_dot: null }] };
  const b = GH.anGioVang(chiGv, new Set(['A']), true);
  k('B4 món CHỈ có Giờ vàng (uu_dai_dot null) → giá thường / giá hạng, không nhãn giảm, mọi cỡ', () => b.uu_dai === null && GH.giaMotLy(b, null) === 30000 && GH.giaMotLy(b, { id: 2 }) === 28500 && GH.giaMotLy(b, null, 'lon') === 40000);
  k('B5 cỡ thiếu khoá uu_dai_dot → không lọt giá Giờ vàng của cỡ', () => { const m = { ...mon, co: [mon.co[0], { ma: 'lon', ten: 'Lớn', gia: 45000, uu_dai: { gia: 27500, pt: 39 } }] }; return GH.giaMotLy(GH.anGioVang(m, new Set(['C']), true), null, 'lon') === null; });
  k('B6 "Ưu đãi nhiều nhất": hội viên lại thấy món có đợt khi Giờ vàng đang thắng, đúng % hạng; món chỉ Giờ vàng vẫn không vào', () => JSON.stringify(MP.uuDaiNhieuNhat([chiGv, mon], 10, { id: 2 }, new Set(['A', 'C']), true).map((x) => [x.mon.ma, x.pt])) === '[["C",15]]');
  k('B7 POS cũ / menu lưu trên máy (không khoá uu_dai_dot) → đường cũ: hạng 29.900đ không %', () => { const { uu_dai_dot: _x, ...cu } = mon; const c = GH.anGioVang({ ...cu, co: null }, new Set(['C']), true); return GH.uuDaiChoKhach(c, { id: 2 }) === null && GH.giaMotLy(c, { id: 2 }) === 29900; });

  k('C1 docGiao: người nhận + SĐT che hiện NGUYÊN chữ POS; null / thiếu → không khoá', () => { const g = GI.docGiao({ trang_thai: 'da_giao', nguoi_nhan: ' Chị Lan ', sdt_nhan_che: '096****555' }), n = GI.docGiao({ nguoi_nhan: null, sdt_nhan_che: null }); return g.nguoiNhan === 'Chị Lan' && g.sdtNhan === '096****555' && !('nguoiNhan' in n) && !('sdtNhan' in n); });
  const HN = [{ so_tien: 25000, cach: 'chuyen_khoan', luc: '2026-12-18T11:05:00' }];
  const T = (v, them = {}) => H.daTraSauHoan({ da_tra: 75000, hoan_ngoai: HN, da_tra_sau_hoan: v, ...them });
  k('C2 daTraSauHoan: giữ NGUYÊN số POS (kể cả 0); thiếu / âm / chuỗi / lẻ → null', () => T(50000) === 50000 && T(0, { da_tra: 25000 }) === 0 && [undefined, null, -1, '50000', 1.5].every((v) => T(v) === null) && H.daTraSauHoan(null) === null);
  k('C3 daTraSauHoan: đơn đã huỷ → null (hợp đồng: số không trừ tiền hoàn lúc huỷ)', () => T(50000, { trang_thai: 'cancelled' }) === null && T(50000, { tien_trinh: 'da_huy' }) === null);
  k('C4 docHoaDon: nhan_uu_dai giữ nguyên chữ; dòng không giảm → rỗng', () => { const d = H.docHoaDon({ hoa_don: [{ loai: 'mon', trai: 'A', nhan_uu_dai: 'Giờ vàng −50%' }, { loai: 'mon', trai: 'B' }] }); return d[0].nhanUuDai === 'Giờ vàng −50%' && d[1].nhanUuDai === ''; });
  k('C5 diem_thu_hoi: khối Điểm, giữ chữ + ghi chú POS', () => { const d = H.chiaDonGon({ hoa_don: [{ loai: 'diem_thu_hoi', trai: 'Điểm quán thu lại', phai: '-3', ghi_chu: 'Đã trừ sẵn trong số Cộng đơn này' }] }); return d.tien.length === 0 && d.diem[0].phai === '-3' && d.diem[0].ghiChu === 'Đã trừ sẵn trong số Cộng đơn này'; });
  k('D1 chữ mới sửa được ở /admin (dh.ct.traThuc), người nhận là mục khoá POS; danh mục hợp lệ', () => { const co = (x) => IDX.DANH_MUC.find((m) => m.khoa === x); return co('dh.ct.traThuc').macDinh === 'Bạn đã trả thực' && !!co('dh.nguoiNhan') && ND.kiemDanhMuc(IDX.DANH_MUC).length === 0; });

  k('D2 Don.jsx: khối "Quán đã hoàn" hiện cả khi số POS sau hoàn khác số đã trả (hoàn vào tài khoản không có dòng hoan_ngoai)', () => /const coHoan = hoan\.length > 0 \|\| \(traThuc !== null && Number\.isInteger\(don\.da_tra\) && traThuc !== don\.da_tra\);/.test(doc('src/pages/Don.jsx')) && /\{coHoan && <Khoi k="dh\.ct\.hoan"/.test(doc('src/pages/Don.jsx')));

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
  const L = (loai, trai, phai = '', them = {}) => ({ loai, trai, phai, dam: false, gach: '', ghi_chu: '', ...them });
  const M = (ma, ten, thanh_tien, them = {}) => ({ ma, ten, co: null, so_luong: 1, don_gia: thanh_tien, thanh_tien, ghi_chu: null, ...them });
  const goc = { so_hd: 'HD0007', ngay: '2026-12-18T10:12:00', trang_thai: 'completed', thanh_toan: 'paid', tien_trinh: 'xong', kenh: 'quay', cach_nhan: 'tai_quan', hoan_ngoai: [], tra: [], giao: null };
  const GV = 'Giờ vàng −50%', TOP = [{ ma: 'TH', ten: 'Thạch', so_phan: 1, don_gia: 10000, thanh_tien: 10000 }, { ma: 'TR', ten: 'Trân châu', so_phan: 1, don_gia: 10000, thanh_tien: 10000 }];
  const DON = {
    GIAO: { ...goc, ma: 'GIAO', so_hd: 'APP0015', kenh: 'app', cach_nhan: 'giao', tong: 68000, da_tra: 68000, mon: [M('G1', 'An Mi Lộ', 100000, { so_luong: 2, topping: TOP }), M('T3', 'Trà nhuận nhan', 25000)],
      hoa_don: [L('mon', '2 x An Mi Lộ', '50.000đ', { gach: '100.000đ', nhan_uu_dai: GV }), L('mon', '+ Thạch', '5.000đ', { gach: '10.000đ', nhan_uu_dai: GV }), L('mon', '+ Trân châu', '9.000đ', { gach: '10.000đ', nhan_uu_dai: 'Giá hạng Vàng −10%' }),
        L('mon', '1 x Trà nhuận nhan', '25.000đ'), L('tong', 'TỔNG CỘNG', '89.000đ', { dam: true })],
      giao: { trang_thai: 'da_giao', dia_chi: 'Ngõ 1 Đường Mẫu', phi: 18000, tai_xe: null, cap_nhat_luc: '2026-12-19T19:41:00', nguoi_nhan: 'Chị Lan', sdt_nhan_che: '096****555' } },
    LECH: { ...goc, ma: 'LECH', tong: 30000, da_tra: 30000, mon: [M('A', 'Trà A', 30000)], hoa_don: [L('mon', '1 x Trà A', '15.000đ', { gach: '30.000đ', nhan_uu_dai: GV }), L('mon', 'Dòng thêm', '15.000đ'), L('tong', 'TỔNG CỘNG', '30.000đ')] },
    HOAN: { ...goc, ma: 'HOAN', tong: 75000, da_tra: 75000, da_tra_sau_hoan: 50000, hoan_ngoai: [{ so_tien: 25000, cach: 'chuyen_khoan', luc: '2026-12-18T11:05:00' }], mon: [M('C1', 'Canh hầm', 75000)],
      hoa_don: [L('mon', '1 x Canh hầm', '75.000đ'), L('tong', 'TỔNG CỘNG', '75.000đ'), L('diem_cong', 'Cộng đơn này', '+4'), L('diem_thu_hoi', 'Điểm quán thu lại', '-3', { ghi_chu: 'Đã trừ sẵn trong số Cộng đơn này' })] },
  };
  DON.HOANVI = { ...DON.HOAN, ma: 'HOANVI', hoan_ngoai: [] }; DON.KHONGHOAN = { ...DON.HOANVI, ma: 'KHONGHOAN', da_tra_sau_hoan: 75000 };
  DON.HUY = { ...DON.HOAN, ma: 'HUY', trang_thai: 'cancelled', tien_trinh: 'da_huy', hoan_vao_tai_khoan: 0 };
  DON.CALY = { ...DON.GIAO, ma: 'CALY', mon: [M('G1', 'An Mi Lộ', 100000, { so_luong: 2, topping: TOP, thanh_tien_ca_ly: 64000 }), DON.GIAO.mon[1]] };
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const mo = async (ma, rong = 390) => {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(() => { localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); localStorage.setItem('kh_token', 'tok-A'); });
    await ctx.route('**/*', (r) => {
      const u = new URL(r.request().url()), p = u.pathname, json = (o) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ success: true, ...o }) });
      if (u.host !== 'kh.test') return r.abort();
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: HTML });
      const m = /\/don\/([^/]+)$/.exec(p);
      if (m) return json({ don: DON[m[1]] });
      if (p.endsWith('/toi')) return json({ khach: { sdt: '0909123456', ten: 'Linh', xung_ho: 'chi', hang: null } });
      return json({ data: [], points: 0, history: [], mon: [], token: 'tok-A' });
    });
    const t = await ctx.newPage(); const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    await t.goto(`http://kh.test/taikhoan/donhang/${ma}`);
    await t.waitForSelector('#orderdetail .ct-khoi');
    const chu = (await t.locator('#orderdetail').innerText()).replace(/\s+/g, ' ');
    const nhan = await t.locator('#orderdetail .ct-uu-dai').allInnerTexts();
    const tran = await t.evaluate(() => [...document.querySelectorAll('#orderdetail .ct-khoi')].some((e) => e.scrollWidth > e.clientWidth + 1));
    if (process.env.LUU_ANH_DIR) await t.screenshot({ path: path.join(process.env.LUU_ANH_DIR, `${ma}_${rong}.png`) });
    await ctx.close();
    return { chu, nhan, ok: !tran && loi.length === 0 };
  };
  for (const rong of [360, 390, 430]) {
    const g = await mo('GIAO', rong), h = await mo('HOAN', rong);
    k(`E1 [${rong}] nhãn ưu đãi dưới tên món; topping cùng nhãn không lặp, khác nhãn thì hiện; món không giảm không nhãn`, () => g.ok && JSON.stringify(g.nhan) === JSON.stringify([GV, 'Giá hạng Vàng −10%']));
    k(`E2 [${rong}] Giao tới: tên + số POS đã che, rồi địa chỉ`, () => /Giao tới Chị Lan · 096\*{4}555 Ngõ 1 Đường Mẫu/.test(g.chu));
    k(`E3 [${rong}] đơn hoàn một phần: "Bạn đã trả thực 50.000đ" cuối khối Quán đã hoàn; dòng điểm thu lại + ghi chú`, () => h.ok && /−25\.000đ Bạn đã trả thực 50\.000đ/.test(h.chu) && /Điểm quán thu lại Đã trừ sẵn trong số Cộng đơn này -3 điểm/.test(h.chu));
  }
  const lech = await mo('LECH'), huy = await mo('HUY'), caLy = await mo('CALY');
  k('E4 tờ không khớp mon[] → vẽ đủ dòng POS, nhãn vẫn hiện', () => lech.ok && lech.nhan.join() === GV && /Dòng thêm/.test(lech.chu));
  k('E5 đơn đã huỷ → KHÔNG hiện "Bạn đã trả thực"', () => huy.ok && !/trả thực/.test(huy.chu));
  k('E6 POS gửi giá ly gồm topping (thanh_tien_ca_ly) → nhãn ưu đãi của ly vẫn hiện', () => caLy.ok && caLy.nhan[0] === GV && /64\.000đ/.test(caLy.chu));
  const vi = await mo('HOANVI'), kh0 = await mo('KHONGHOAN');
  k('E7 hoàn vào tài khoản, đơn chưa huỷ (hoan_ngoai rỗng): vẫn hiện "Quán đã hoàn … Bạn đã trả thực 50.000đ"; đơn không hoàn → không hiện', () => vi.ok && /Quán đã hoàn Bạn đã trả thực 50\.000đ/.test(vi.chu) && kh0.ok && !/Quán đã hoàn|trả thực/.test(kh0.chu));
  await trinh.close();
}
