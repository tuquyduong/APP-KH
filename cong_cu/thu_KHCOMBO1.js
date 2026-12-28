#!/usr/bin/env node
// THỬ KH-COMBO-1 — bán combo trên App (hợp đồng v74). Phần 1 tĩnh: đọc combo[], giỏ, thân gửi POS, đặt lại, dọn giỏ, danh mục chữ. Phần 2: luồng thật trong Chromium với quầy giả
// (Menu → chọn món → Giỏ → sửa món → Thanh toán → QR → đã trả), ảnh món không bị cắt, không tràn ngang. KHONG_TRINH_DUYET=1 → bỏ phần 2. Chạy: node cong_cu/thu_KHCOMBO1.js
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const ghi = (ten, dung, loi = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${loi ? `  — ${loi}` : ''}`); } };
const k = (ten, f) => { let d = false, l = ''; try { const r = f(); d = r === true; if (!d) l = JSON.stringify(r); } catch (e) { l = String(e && e.message).split('\n')[0]; } ghi(ten, d, l); };
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href).catch(() => ({}));
const J = JSON.stringify, bang = (a, b) => (J(a) === J(b) ? true : a);
const kho = (o = {}) => ({ getItem: (x) => (x in o ? o[x] : null), setItem: (x, v) => { o[x] = String(v); }, removeItem: (x) => { delete o[x]; }, o });

(async () => {
  const PG = require('../viec/KH-THU-TONG-1/pos_gia.js');
  const MAU = PG.COMBO_MAU ? PG.COMBO_MAU() : [], menu = PG.menuGoc();
  const C = await nap('src/combo.js'), G = await nap('src/gio.js'), D = await nap('src/datDon.js'), ML = await nap('src/menuLuu.js'), H = await nap('src/giaHang.js'), DD = await nap('src/duongDan.js');
  const IDX = await nap('src/noiDung/nd/index.js'), KK = await nap('src/kiemKhop/canTuPos.js'), DL = await nap('src/dungMenu.js');
  void DL;
  const ds = menu.data, dl = { ...menu, combo: MAU };
  const dsC = () => C.docComboDs(dl), DN = () => dsC()[0];
  const CHON = [{ ma: 'TPN', co: 'lon', topping: [{ ma: 'TCH', so_phan: 2 }] }, { ma: 'THH' }];

  console.log('A. Đọc combo[] của quầy');
  k('A1 ba combo mẫu, đúng thứ tự; ô đầu: món mặc định đứng đầu (chênh 0) rồi ba món đổi', () => bang(dsC().map((c) => [c.ma, c.het]), [['cb_duong_nhan', false], ['cb_sang', false], ['cb_het', true]]) === true
    && bang(DN().o[0].ds.map((x) => [x.ma, x.co, x.chenh, x.conHang]), [['TLB', '', 0, true], ['TPN', '', 0, true], ['TPN', 'lon', 10000, true], ['CFM', '', 5000, false]]));
  k('A2 quầy cũ không có trường / sai kiểu → [] (App không vẽ gì)', () => [undefined, null, {}, 'x'].every((x) => C.docComboDs(x).length === 0) && C.docComboDs({ combo: {} }).length === 0 && C.docComboDs({ data: ds }).length === 0);
  k('A3 combo thiếu mã / tên / giá, ô hỏng, trùng mã → bỏ CẢ combo đó, combo khác vẫn hiện', () => { const t = MAU[0];
    return bang(C.docComboDs({ combo: [null, { ...t, ma: '' }, { ...t, ten: ' ' }, { ...t, gia: '55000' }, { ...t, o: [] }, { ...t, o: [t.o[0], { ten: 'X' }] }, MAU[1], MAU[1]] }).map((c) => c.ma), ['cb_sang']); });
  k('A4 món đổi hỏng (chênh thiếu / âm) hoặc trùng → bỏ món đó, không bỏ combo', () => { const t = MAU[0]; const c = C.docComboDs({ combo: [{ ...t, o: [{ ...t.o[0], doi: [{ ma: 'A', ten: 'A' }, { ma: 'B', ten: 'B', chenh: -1 }, { ma: 'TLB', co: 'thuong', ten: 'Trà Lục Bảo', chenh: 0 }, t.o[0].doi[0]] }] }] })[0]; return bang(c.o[0].ds.map((x) => x.ma), ['TLB', 'TPN']); });
  k('A5 "Mua lẻ" chỉ hiện khi quầy gửi và CAO hơn giá combo', () => bang([DN().giaLe, dsC()[1].giaLe, C.docComboDs({ combo: [{ ...MAU[0], gia_le: 55000 }] })[0].giaLe], [60000, null, null]));
  k('A6 món hiện sẵn: món mặc định hết thì món đầu tiên còn; hết cả ô → combo hết', () => { const t = MAU[0], o = { ...t.o[0], mac_dinh: { ...t.o[0].mac_dinh, con_hang: false } }; const c = C.docComboDs({ combo: [{ ...t, o: [o] }, { ...t, ma: 'z', o: [{ ...o, doi: [] }] }] });
    return C.chonSan(c[0].o[0]).ma === 'TPN' && c[0].het === false && c[1].het === true; });
  k('A7 tìm: tên combo hoặc tên món bên trong, không dấu cũng ra', () => bang(['duong nhan', 'tau hu', 'zzz', ''].map((q) => C.timCombo(dsC(), q).length), [1, 2, 0, 3]));

  console.log('B. Giỏ');
  k('B1 dòng combo: thêm, lưu, đọc lại y nguyên; giỏ cũ (món lẻ) giữ nguyên', () => { const g0 = G.themMon([], 'TLB', 2, 'ít đá'), g = G.themCombo(g0, 'cb_duong_nhan', 1, ' ít ngọt ', CHON), s = kho(); G.ghiGio(g, s);
    return bang(G.docGio(s), [g0[0], { ma: 'cb_duong_nhan', so_luong: 1, ghi_chu: 'ít ngọt', chon: CHON }]); });
  k('B2 cùng lựa chọn → cộng số lượng; khác một món / cỡ / topping / ghi chú → dòng riêng', () => { let g = G.themCombo([], 'c', 1, '', CHON); g = G.themCombo(g, 'c', 2, '', CHON); const sau = g[0].so_luong;
    [[{ ma: 'TPN' }, CHON[1]], [{ ma: 'TPN', co: 'lon' }, CHON[1]], [CHON[0], { ma: 'NEC' }]].forEach((c) => { g = G.themCombo(g, 'c', 1, '', c); }); g = G.themCombo(g, 'c', 1, 'x', CHON); return bang([sau, g.length], [3, 5]); });
  k('B3 bản lưu hỏng (chon rỗng, thiếu mã, ô trùng) → bỏ dòng đó, dòng khác giữ', () => { const s = kho({ kh_gio: J([{ ma: 'c', so_luong: 1, chon: [] }, { ma: 'c', so_luong: 1, chon: [{}] }, { ma: 'c', so_luong: 1, chon: [{ o: 0, ma: 'a' }, { o: 0, ma: 'b' }] }, { ma: 'c', so_luong: 1, chon: 'x' }, { ma: 'TLB', so_luong: 1 }]) }); return bang(G.docGio(s).map((d) => d.ma), ['TLB']); });
  k('B4 còn bán: đủ món → bán; món đã chọn vừa hết / quán bỏ món / đổi số ô → "chọn lại", KHÔNG tự đổi; combo tắt → không còn', () => { const d = { ma: 'cb_duong_nhan', so_luong: 1, ghi_chu: '', chon: CHON }, tt = (x, c = dsC()) => { const r = G.trangThaiDong(x, ds, null, null, null, c); return [r.conBan, r.chonLai, r.monHet]; };
    const it = C.docComboDs({ combo: [{ ...MAU[0], o: [{ ...MAU[0].o[0], doi: [] }, MAU[0].o[1]] }] }), bot = C.docComboDs({ combo: [{ ...MAU[0], o: [MAU[0].o[0]] }] });
    return bang([tt(d), tt({ ...d, chon: [{ ma: 'CFM' }, { ma: 'THH' }] }), tt(d, it), tt(d, bot), tt(d, []), tt({ ...d, ma: 'cb_het', chon: [{ ma: 'TLB' }, { ma: 'TPN' }, { ma: 'THH' }] })],
      [[true, false, false], [false, true, false], [false, true, false], [false, true, false], [false, false, true], [false, false, true]]); });
  k('B5 topping hết hàng → chưa bán, báo đúng topping; bỏ topping → bán lại', () => { const m = ds.map((x) => ({ ...x, topping: (x.topping || []).map((t) => ({ ...t, con_hang: false })) })), g = G.themCombo([], 'cb_duong_nhan', 1, '', CHON), r = G.trangThaiDong(g[0], m, null, null, null, dsC());
    const g2 = G.boTopping(g, 0, 'TCH'); return bang([r.conBan, r.topHet.map((t) => t.ma), G.trangThaiDong(g2[0], m, null, null, null, dsC()).conBan, g2[0].chon], [false, ['TCH'], true, [{ ma: 'TPN', co: 'lon' }, { ma: 'THH' }]]); });
  k('B5b topping quán vừa bỏ (chưa kịp dọn giỏ) → chưa bán', () => { const m = ds.map((x) => ({ ...x, topping: [] })); return bang([G.trangThaiDong({ ma: 'cb_duong_nhan', so_luong: 1, chon: CHON }, m, null, null, null, dsC()).conBan], [false]); });
  k('B6 topping quán bỏ hẳn → giỏ tự bỏ, đếm đúng, dòng combo còn; món lẻ không đụng', () => { const m = ds.map((x) => ({ ...x, topping: [] })), r = G.boToppingKhongCon(G.themMon(G.themCombo([], 'cb_duong_nhan', 1, '', CHON), 'NEC', 1), m); return bang([r.bo, r.gio.length, r.gio[0].chon[0]], [1, 2, { ma: 'TPN', co: 'lon' }]); });
  k('B7 sửa món: thay tại chỗ, giữ thứ tự; thành giống dòng khác → gộp', () => { let g = G.themCombo([], 'c', 1, '', [{ ma: 'A' }]); g = G.themMon(g, 'TLB', 1); g = G.themCombo(g, 'c', 1, '', [{ ma: 'B' }]); const a = G.suaCombo(g, 0, 2, 'x', [{ ma: 'C' }]), b = G.suaCombo(g, 0, 2, '', [{ ma: 'B' }]);
    return bang([a.map((d) => [d.ma, d.so_luong]), b.map((d) => [d.ma, d.so_luong])], [[['c', 2], ['TLB', 1], ['c', 1]], [['TLB', 1], ['c', 3]]]); });
  k('B8 hoàn tác xoá dòng combo → về đúng chỗ', () => { let g = G.themCombo([], 'c', 1, '', [{ ma: 'A' }]); g = G.themMon(g, 'TLB', 1); return bang(G.chenDong(G.xoaDong(g, 0), g[0], 0), g); });
  k('B9 giá hình dung = giá combo của hạng + chênh + topping, × số suất; thiếu lựa chọn → ẩn', () => { const l = CHON.map((x, i) => C.timLuaChon(DN(), i, x)); return bang([C.giaHinhDungCombo(DN(), null, l, CHON, ds, 2), C.giaHinhDungCombo(DN(), { id: 2 }, l, [{ ma: 'TPN', co: 'lon' }, { ma: 'THH' }], ds, 1), C.giaHinhDungCombo(DN(), null, [null, l[1]], CHON, ds)], [150000, 59500, null]); });

  console.log('C. Gửi quầy, đọc lại');
  const than = () => D.thanBaoGia([{ ma: 'cb_duong_nhan', so_luong: 1, ghi_chu: 'ít ngọt', chon: CHON }, { ma: 'TLB', so_luong: 1, ghi_chu: '' }], {});
  k('C1 thân gửi: ĐỦ mọi ô, đánh số từ 0, cỡ và topping nằm ở từng ô; không giá, không chênh, không tên', () => bang(than().mon, [{ ma: 'cb_duong_nhan', so_luong: 1, ghi_chu: 'ít ngọt', chon: [{ o: 0, ma: 'TPN', co: 'lon', topping: [{ ma: 'TCH', so_phan: 2 }] }, { o: 1, ma: 'THH' }] }, { ma: 'TLB', so_luong: 1 }]));
  k('C2 đơn đã trả → dọn đúng dòng combo đã gửi (thân có `o`), dòng khác giữ', () => { const g = [...G.themCombo([], 'cb_duong_nhan', 3, 'ít ngọt', CHON), ...G.themCombo([], 'cb_duong_nhan', 1, '', [{ ma: 'TLB' }, { ma: 'THH' }])]; return bang(G.boDongDaGui(g, than().mon).map((d) => d.so_luong), [2, 1]); });
  const DON = { mon: [{ ma: 'cb_duong_nhan', ten: 'Combo Dưỡng Nhan', so_luong: 2, thanh_tien: 150000, thanh_phan: [{ ma: 'TPN', ten: 'Trà Phổ Nhĩ Táo Đỏ (L)', co: 'lon', co_ten: 'L', chenh: 10000, topping: [{ ma: 'TCH', ten: 'Trân châu', so_phan: 2, thanh_tien: 20000 }] }, { ma: 'THH', ten: 'Tàu hũ Gừng', co: 'thuong', chenh: 0, topping: [] }] }] };
  k('C3 đọc đơn: từng món + chênh + topping; dòng thường không có `thanhPhan`', () => { const t = D.thanhPhanDong(DON.mon[0]); return bang([t.map((x) => [x.ten, x.chenh, x.topping.length]), D.thanhPhanDong({ ma: 'TLB' })], [[['Trà Phổ Nhĩ Táo Đỏ (L)', 10000, 1], ['Tàu hũ Gừng', 0, 0]], null]); });
  k('C4 đặt lại: đúng lựa chọn cũ; combo tắt / hết / món không còn đổi được → tính là không còn bán', () => { const a = D.monDatLai(DON, ds, dsC()), it = C.docComboDs({ combo: [{ ...MAU[0], o: [{ ...MAU[0].o[0], doi: [] }, MAU[0].o[1]] }] }); const doi = (f) => { const t = JSON.parse(J(MAU[0])); f(t); return D.monDatLai(DON, ds, C.docComboDs({ combo: [t] })).them.length; };
    return bang([G.themDong([], a.them[0])[0], a.boQua, D.monDatLai(DON, ds, []).boQua, D.monDatLai(DON, ds, it).them.length, doi((t) => { t.het_hang = true; }), doi((t) => { t.o[0].doi[1].con_hang = false; }), doi((t) => { t.o.push(t.o[1]); })], [{ ma: 'cb_duong_nhan', so_luong: 2, ghi_chu: '', chon: CHON }, 0, 1, 0, 0, 0, 0]); });
  k('C4b báo giá: dòng combo mang tên + từng món của quầy; dòng thường không', () => { const b = D.docBaoGia({ tong: 1, dong: [{ ...DON.mon[0], don_gia: 75000 }, { ma: 'TLB', so_luong: 1, thanh_tien: 35000 }] }); return bang([b.dong[0].ten, b.dong[0].thanhPhan.map((x) => [x.ten, x.topping.length]), 'thanhPhan' in b.dong[1]], ['Combo Dưỡng Nhan', [['Trà Phổ Nhĩ Táo Đỏ (L)', 1], ['Tàu hũ Gừng', 0]], false]); });
  k('C5 menu lưu trên máy giữ combo; đổi phiên bỏ giá hạng của combo', () => { const s = kho(); ML.ghiMenuLuu(dl, '2026-12-09 10:00:00', 1, s); const b = ML.docMenuLuu(s); return b.dl.combo.length === 3 && H.boGiaHang(b.dl).combo.every((c) => c.gia_hang === undefined) && H.boGiaHang({ data: [] }).combo === undefined; });
  k('C6 mã lỗi combo giữa chừng → App lấy lại menu', () => ['COMBO_KHONG_HOP_LE', 'COMBO_THIEU_O', 'COMBO_MON_KHONG_DOI', 'COMBO_MON_NGUNG'].every((m) => D.laLoiCombo(m)) && !D.laLoiCombo('HET_HANG') && (doc('src/pages/GioHang.jsx').match(/laLoiCombo\(loiMa\)/g) || []).length === 1 && (doc('src/pages/ThanhToan.jsx').match(/laLoiCombo\(/g) || []).length === 2);

  console.log('D. Đường dẫn, danh mục chữ, kiểm khớp');
  k('D1 /combo/<tên> đúng trang, sáng tab Menu, lùi về Menu', () => { const r = DD.docDuongDan('/combo/combo-duong-nhan'); return bang([r.trang, r.tab, r.cha, DD.taoDuongDan('combo', { slug: 'combo-duong-nhan' })], ['combo', 'menu', '/menu', '/combo/combo-duong-nhan']); });
  k('D2 mọi khoá cb.* dùng trong mã đều có trong danh mục, và ngược lại', () => { const co = new Set((IDX.DANH_MUC || []).map((m) => m.khoa)), ma = ['src/pages/Combo.jsx', 'src/components/ComboO.jsx', 'src/pages/GioHang.jsx', 'src/pages/Menu.jsx', 'src/pages/UuDai.jsx', 'src/pages/ThanhToan.jsx', 'src/App.jsx', 'src/duongDan.js'].map(doc).join('\n');
    const dung = [...new Set(ma.match(/'(cb\.[\w.]+|menu\.cb\.ten|ud\.cb\.tieuDe|hien\.(menu|ud)\.combo)'|k="(cb\.[\w.]+|ud\.cb\.tieuDe)"/g) || [])].map((x) => x.replace(/^k=/, '').replace(/['"]/g, ''));
    const thieu = dung.filter((x) => !co.has(x)), thua = [...co].filter((x) => /^(cb\.|menu\.cb|ud\.cb)/.test(x) && !dung.includes(x)); return dung.length > 20 && bang([thieu, thua], [[], []]); });
  k('D3 trang Kiểm khớp: combo là trường `combo` của GET /menu, App đã dùng', () => { const x = (KK.CAN_TU_POS || KK.default || Object.values(KK).find(Array.isArray) || []).find((y) => y.ma === 'combo'); return bang([x.cua, x.truong, x.co], ['GET /menu', ['combo'], true]); });
  k('D4 ảnh món trong combo: CSS trọn ảnh (contain), không chỗ nào cắt (cover)', () => { const c = doc('src/giaoDien/combo.css'); return /\.cb-anh-img\{[^}]*object-fit:contain/.test(c) && !/cover/.test(c) && /\.cb-anh\{[^}]*padding:4px;[^}]*border-radius:12px;/.test(c) && /\.lon \.cb-anh\{ padding:6px; border-radius:18px;/.test(c) && !/overflow:hidden/.test(c); });

  let pw = null;
  if (process.env.KHONG_TRINH_DUYET !== '1') { try { pw = require('playwright'); } catch { pw = null; } }
  if (!pw || !PG.COMBO_MAU) { console.log('BỎ QUA phần trình duyệt'); console.log(`${dat} đạt · ${hong} hỏng`); process.exit(hong ? 1 : 0); }

  console.log('E. Luồng thật trong Chromium');
  PG.dungApp();
  const b = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const mo = async (w, them = {}) => {
    const pos = PG.taoPos(); pos.tinh.combo = PG.COMBO_MAU(); pos.tinh.comboTo = true; Object.assign(pos.tinh, them.tinh || {}); if (them.sua) them.sua(pos);
    const ctx = await b.newContext({ viewport: { width: w, height: w > 800 ? 900 : 844 }, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN' });
    await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
    await ctx.addInitScript(([t, hl]) => { localStorage.setItem('kh_ngay_man_dau', '2026-12-09'); if (t) localStorage.setItem('kh_token', t); localStorage.setItem('kh_nd_ban', JSON.stringify({ so_ban: 6, gia_tri: { 'menu.kieuHL': hl } })); }, [them.vangLai ? '' : pos.capToken('0909123456'), them.hl !== false]);
    await PG.ganVao(ctx, pos);
    await ctx.route('**/api/nd/ban-dang-chay**', (r) => r.fulfill({ json: { success: true, khong_doi: true, so_ban: 6 } }));
    const t = await ctx.newPage(); const loi = []; t.on('pageerror', (e) => loi.push(e.message)); t.setDefaultTimeout(8000);
    const di = async (p) => { await t.goto(PG.URL0 + p); await t.waitForTimeout(700); const x = t.locator('.sheet.show').getByText('Để sau', { exact: true }); if (await x.count()) await x.first().click(); };
    return { t, pos, ctx, loi, di };
  };
  const ca = async (ten, f) => { let l = ''; try { const r = await f(); if (r !== true) l = J(r); } catch (e) { l = String(e.message).split('\n')[0]; } ghi(ten, !l, l); };
  const tran = (t) => t.evaluate(() => { const s = document.querySelector('.screen.active'), W = innerWidth; return [document.documentElement.scrollWidth > W, [...s.querySelectorAll('[class*="cb-"], [class*="cb-"] *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > W + 0.5 || r.left < -0.5); }).length]; });
  const chu = (t, s) => t.locator(s).allInnerTexts().then((a) => a.map((x) => x.replace(/\s+/g, ' ').trim()));

  for (const w of [320, 360, 390, 1180]) {
    await ca(`E1 ${w}px: Menu → chọn món → Giỏ → sửa món → Thanh toán → QR → đã trả; số phải trả là số quầy; không tràn`, async () => {
      const { t, pos, ctx, loi, di } = await mo(w), so = [];
      await di('/menu'); so.push(await tran(t));
      const dau = await t.evaluate(() => { const l = document.querySelector('#catGrid'); return l.querySelector('.cb-khoi') === l.firstElementChild; });
      await t.locator('.cb-the').first().click(); await t.waitForTimeout(300); so.push(await tran(t));
      const san = await t.locator('.cb-o').first().locator('.cb-dong').count();
      await t.locator('.cb-o').first().locator('.cb-dong').nth(3).click({ force: true }); const hetKhongChon = await t.locator('.cb-o').first().locator('.cb-dong').nth(0).getAttribute('aria-checked');
      await t.locator('.cb-o').first().locator('.cb-dong').nth(2).click(); await t.locator('.cb-mo-top').first().click(); await t.locator('.cb-o .tcard').first().click(); so.push(await tran(t));
      const nut = (await chu(t, '.detail-addcart'))[0]; await t.locator('.detail-addcart').click(); await t.waitForTimeout(300);
      await di('/giohang'); so.push(await tran(t)); const gom = await chu(t, '.cb-gio .cb-gom-d');
      await t.locator('.cb-gio-sua').click(); await t.waitForTimeout(300); const nho = await t.locator('.cb-o').first().locator('.cb-dong').nth(2).getAttribute('aria-checked');
      await t.locator('.cb-o').first().locator('.cb-dong').nth(1).click(); await t.locator('.detail-addcart').click(); await t.waitForTimeout(1500);
      const gom2 = await chu(t, '.cb-gio .cb-gom-d'), dong = await t.locator('.cb-gio').count(), tong = (await chu(t, '#cart .total'))[0];
      await t.locator('#cart .checkout-btn').click(); await t.waitForTimeout(1500); const ttMon = await chu(t, '.bang-tien .cb-gom-d'); so.push(await tran(t)); await t.locator('.nut-dat').click(); await t.locator('#tracking .the-buoc').waitFor(); so.push(await tran(t));
      const guiDi = pos.khach.get('0909123456').don[0].than.mon; pos.traTien('0909123456', 'A1001'); await t.waitForTimeout(3600);
      const gioSau = await t.evaluate(() => localStorage.getItem('kh_gio')); await di('/taikhoan/donhang/A1001'); const ct = (await chu(t, '.ct-mon'))[0]; const la = pos.ngoaiHopDong; await ctx.close();
      return bang([ttMon, dau, san, hetKhongChon, nut, gom, nho, gom2, dong, tong, guiDi, gioSau, ct, loi, la, so.every((x) => !x[0] && !x[1])],
        [['Trà Phổ Nhĩ Táo Đỏ', '+ Trân châu ×1 5.000đ', 'Tàu hũ Gừng'], true, 4, 'true', 'Thêm vào giỏ 70.000đ →', ['Trà Phổ Nhĩ Táo Đỏ (L) +10.000đ', '+ Trân châu ×1', 'Tàu hũ Gừng'], 'true', ['Trà Phổ Nhĩ Táo Đỏ', '+ Trân châu ×1', 'Tàu hũ Gừng'], 1, 'Tổng cộng 40.000đ',
          [{ ma: 'cb_duong_nhan', so_luong: 1, chon: [{ o: 0, ma: 'TPN', topping: [{ ma: 'TCH', so_phan: 1 }] }, { o: 1, ma: 'THH' }] }], '[]', 'Combo Dưỡng Nhan × 1 · Trà Phổ Nhĩ Táo Đỏ + Trân châu x1 5.000đ · Tàu hũ Gừng 55.000đ', [], [], true]);
    });
  }
  await ca('E2 ảnh món trọn khung: ảnh vuông lẫn ảnh ngang không bị cắt (contain, cả ảnh nằm trong khung) ở Menu, màn chọn món, giỏ', async () => {
    const ANH = '/api/kh/anh/mon/x?v=1', { t, ctx, di } = await mo(390, { sua: (p) => p.menu.data.forEach((m) => { m.anh = ANH; }) });
    await ctx.route('**/api/kh/anh/**', (r) => r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260"><rect width="400" height="260" fill="#a55"/></svg>' }));
    const do_ = () => t.evaluate(() => [...document.querySelectorAll('.screen.active .cb-anh-img')].map((i) => { const k0 = i.closest('.cb-anh'), a = k0.getBoundingClientRect(), r = i.getBoundingClientRect(), bo = parseFloat(getComputedStyle(k0).borderTopLeftRadius); return [getComputedStyle(i).objectFit, i.naturalWidth, Math.abs(i.clientWidth - i.clientHeight) < 2 && getComputedStyle(i).borderRadius === '0px' && Math.min(r.left - a.left, r.top - a.top, a.right - r.right, a.bottom - r.bottom) >= bo * 0.29]; }));
    await di('/menu'); const a = await do_(); await t.locator('.cb-the').first().click(); await t.waitForTimeout(400); const c = await do_(); await t.locator('.detail-addcart').click(); await di('/giohang'); const g = await do_(); await ctx.close();
    return [a, c, g].every((x) => x.length > 0 && x.every((y) => y[0] === 'contain' && y[1] === 400 && y[2])) || [a.slice(0, 3), c.slice(0, 3), g];
  });
  await ca('E2b combo có ảnh riêng → một ảnh trọn khung; ảnh lỗi → ảnh từng món', async () => {
    const { t, ctx, di } = await mo(390, { sua: (p) => { p.tinh.combo[0].anh = '/api/kh/anh/cb/1'; p.tinh.combo[1].anh = '/api/kh/anh/hong/1'; } });
    await ctx.route('**/api/kh/anh/**', (r) => (r.request().url().includes('hong') ? r.fulfill({ status: 404, body: '' }) : r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="#a55"/></svg>' })));
    await di('/menu'); const n = await t.evaluate(() => [...document.querySelectorAll('.cb-the')].slice(0, 2).map((e) => [e.querySelectorAll('.cb-hinh > .cb-anh img').length, e.querySelectorAll('.cb-hinh-tung .cb-anh').length])); await ctx.close(); return bang(n, [[1, 0], [0, 2]]);
  });
  await ca('E3 combo tắt điểm / không voucher / một giá: nói rõ trên màn; đơn có dòng "không tích điểm"', async () => {
    const { t, pos, ctx, di } = await mo(390); await di('/combo/combo-tinh-tao-buoi-sang'); const y = await chu(t, '.cb-luu-y p'), g = (await chu(t, '.cb-mot-gia'))[0]; await t.locator('.detail-addcart').click(); await di('/thanhtoan'); await t.waitForTimeout(1200);
    await t.locator('.nut-dat').click(); await t.locator('#tracking .the-buoc').waitFor(); pos.traTien('0909123456', 'A1001'); await di('/taikhoan/donhang/A1001'); const ct = (await chu(t, '.ct-mon'))[0]; await ctx.close();
    return bang([y, g, ct], [['Combo này không dùng kèm mã giảm, voucher.', 'Món trong combo không tích điểm.'], '60.000đ Một giá cho mọi hạng', 'Combo Tỉnh Táo Buổi Sáng × 1 không tích điểm · Cà phê Muối · Bánh Gừng 60.000đ']);
  });
  await ca('E4 món đã chọn vừa hết: giỏ báo đúng, khoá nút, KHÔNG tự đổi món; Sửa món → chọn lại được', async () => {
    const { t, pos, ctx, di } = await mo(390); await di('/combo/combo-duong-nhan'); await t.locator('.cb-o').first().locator('.cb-dong').nth(1).click(); await t.locator('.detail-addcart').click();
    pos.tinh.combo[0].o[0].doi[0].con_hang = false; await di('/giohang'); await t.waitForTimeout(500); const bao = (await chu(t, '.cb-gio .cart-opt'))[0], khoa = await t.locator('#cart .checkout-btn').getAttribute('aria-disabled'), mon = await t.evaluate(() => JSON.parse(localStorage.getItem('kh_gio'))[0].chon[0].ma);
    await t.locator('.cb-gio-sua').click(); await t.locator('.detail-addcart').click(); await t.waitForTimeout(1200); const sau = await t.locator('#cart .checkout-btn').getAttribute('aria-disabled'); await ctx.close();
    return bang([bao, khoa, mon, sau], ['Món đã chọn không còn, bạn bấm Sửa món để chọn lại', 'true', 'TPN', 'false']);
  });
  await ca('E4b quầy báo món cố định vừa hết lúc đặt đơn: giỏ nói rõ combo hết, khoá nút, không mời "Sửa món"; Thanh toán lấy lại menu', async () => {
    const { t, pos, ctx, di } = await mo(390); await di('/combo/combo-duong-nhan'); await t.locator('.detail-addcart').click(); await di('/thanhtoan'); await t.waitForTimeout(1300);
    pos.tinh.hetHang = 'THH'; pos.tinh.combo[0].o[1].mac_dinh.con_hang = false; await t.locator('.nut-dat').click(); await t.waitForTimeout(1200); await t.getByText('Về giỏ hàng').first().click().catch(() => {}); await t.waitForTimeout(700);
    const a = [new URL(t.url()).pathname, await chu(t, '.cb-gio .cart-opt'), await t.locator('#cart .checkout-btn').getAttribute('aria-disabled')]; await ctx.close(); return bang(a, ['/giohang', ['Đã bán hết'], 'true']);
  });
  await ca('E4c quầy báo món ĐỔI ĐƯỢC vừa hết mà menu chưa kịp đổi: dòng combo nêu tên món, nút đi tiếp khoá', async () => {
    const { t, pos, ctx, di } = await mo(390); await di('/combo/combo-duong-nhan'); await t.locator('.detail-addcart').click(); await di('/thanhtoan'); await t.waitForTimeout(1300); pos.tinh.hetHang = 'TLB';
    await t.locator('.nut-dat').click(); await t.waitForTimeout(1200); await t.locator('#checkout .ghost-btn, .screen.active .ghost-btn').last().click(); await t.waitForTimeout(500);
    const a = [await chu(t, '.cb-gio .cart-opt'), await t.locator('#cart .checkout-btn').getAttribute('aria-disabled')]; await ctx.close(); return bang(a, [['Trà Lục Bảo vừa hết hàng, bạn bấm Sửa món để chọn lại'], 'true']);
  });
  await ca('E4d mở thẳng Thanh toán khi quán vừa đổi món trong combo: bảo về Giỏ chọn lại, KHÔNG bảo bỏ combo', async () => {
    const { t, pos, ctx, di } = await mo(390); await di('/combo/combo-duong-nhan'); await t.locator('.cb-o').first().locator('.cb-dong').nth(1).click(); await t.locator('.detail-addcart').click(); pos.tinh.combo[0].o[0].doi.shift(); await di('/thanhtoan'); await t.waitForTimeout(900);
    const a = [(await t.locator('.screen.active').innerText()).includes('Combo Dưỡng Nhan: món đã chọn không còn, bạn về Giỏ hàng bấm Sửa món'), (await t.locator('.screen.active').innerText()).includes('vừa hết'), await t.locator('.nut-dat').getAttribute('aria-disabled')]; await ctx.close(); return bang(a, [true, false, 'true']);
  });
  await ca('E4e mua kèm vào giỏ thành dòng riêng; sửa món giữ ghi chú, số lượng; topping vừa hết thì màn sửa không tính nữa; phím mũi tên đổi món', async () => {
    const { t, pos, ctx, di } = await mo(390); await di('/combo/combo-duong-nhan'); await t.locator('.cb-o').first().locator('.cb-dong').nth(1).click(); await t.locator('.cb-mo-top').first().click(); await t.locator('.cb-o .tcard').first().click(); await t.locator('.cb-dong[role=checkbox]').click(); await t.locator('.note-in').fill('để đá riêng'); await t.locator('.detail-qty-row button').last().click();
    const nut = (await chu(t, '.detail-addcart'))[0]; await t.locator('.detail-addcart').click(); await t.waitForTimeout(300); const g1 = await t.evaluate(() => JSON.parse(localStorage.getItem('kh_gio')).map((d) => [d.ma, d.so_luong, d.ghi_chu]));
    pos.menu.data.forEach((m) => m.topping.forEach((x) => { x.con_hang = false; })); await di('/giohang'); await t.waitForTimeout(300); await t.locator('.cb-gio-sua').click(); await t.waitForTimeout(300); const dong = await chu(t, '.cb-mo-top .p'), kem = await t.locator('.cb-dong[role=checkbox]').count();
    await t.locator('.cb-o').first().locator('.cb-dong').nth(1).focus(); await t.keyboard.press('ArrowUp'); await t.locator('.detail-addcart').click(); await t.waitForTimeout(300);
    const g2 = await t.evaluate(() => JSON.parse(localStorage.getItem('kh_gio')).filter((d) => d.chon).map((d) => [d.so_luong, d.ghi_chu, d.chon[0]])); await ctx.close();
    return bang([nut, g1, dong[0], kem, g2], ['Thêm vào giỏ 165.000đ →', [['cb_duong_nhan', 2, 'để đá riêng'], ['NEC', 1, '']], 'Tuỳ chọn', 0, [[2, 'để đá riêng', { ma: 'TLB' }]]]);
  });
  await ca('E4f mất mạng lúc gửi đơn: khối "chưa rõ" ghi đúng tên combo và từng món; giảm số lượng thì gỡ được báo "không đủ"', async () => {
    const { t, pos, ctx, di } = await mo(390); await di('/combo/combo-duong-nhan'); await t.locator('.detail-qty-row button').last().click(); await t.locator('.detail-addcart').click(); await di('/thanhtoan'); await t.waitForTimeout(1300); pos.tinh.hetHang = 'THH';
    await t.locator('.nut-dat').click(); await t.waitForTimeout(1200); await t.locator('.screen.active .ghost-btn').last().click(); await t.waitForTimeout(500); const a = await chu(t, '.cb-gio .cart-opt'); pos.tinh.hetHang = '';
    await t.locator('.cb-gio .qty-ctrl button').first().click(); await t.waitForTimeout(400); const k = await t.locator('#cart .checkout-btn').getAttribute('aria-disabled');
    await t.locator('#cart .checkout-btn').click(); await t.waitForTimeout(1300); await ctx.route('**/api/kh/don', (r) => (r.request().method() === 'POST' ? r.abort('internetdisconnected') : r.fallback())); await t.locator('.nut-dat').click(); await t.getByText('Combo Dưỡng Nhan ×1:').waitFor({ timeout: 40000 }).catch(() => {});
    const c = (await t.locator('.screen.active').innerText()).replace(/\s+/g, ' '); await ctx.close(); return bang([a, k, c.includes('Combo Dưỡng Nhan ×1: Trà Lục Bảo, Tàu hũ Gừng')], [['Tàu hũ Gừng vừa hết hoặc không đủ, bạn thử giảm số lượng'], 'false', true]) === true || [a, k, c.slice(0, 700)];
  });
  await ca('E5 quầy tắt combo giữa chừng: giỏ báo không còn, không trả tiền được; mở link cũ → "Không tìm thấy món"', async () => {
    const { t, pos, ctx, di } = await mo(390); await di('/combo/combo-duong-nhan'); await t.locator('.detail-addcart').click(); pos.tinh.combo = [PG.COMBO_MAU()[1]]; await di('/giohang'); await t.waitForTimeout(500);
    const a = [(await chu(t, '.cb-gio .cart-opt'))[0], await t.locator('#cart .checkout-btn').getAttribute('aria-disabled')]; await di('/combo/combo-duong-nhan'); await t.waitForTimeout(600); const m = await chu(t, '.screen.active h1'); await ctx.close();
    return a[1] === 'true' && /không còn|ngừng/i.test(a[0]) && m[0] === 'Không tìm thấy món' ? true : [a, m];
  });
  await ca('E6 mã giảm theo % với đơn có combo: quầy từ chối, App hiện lời quầy, tổng không trừ', async () => {
    const { t, ctx, di } = await mo(390); await di('/combo/combo-duong-nhan'); await t.locator('.detail-addcart').click(); await di('/giohang'); await t.locator('.promo-box input').fill('GIAM10'); await t.locator('.promo-box button').click(); await t.waitForTimeout(1500);
    const a = await chu(t, '#cart .nt-state'); await ctx.close(); return bang(a, ['Đơn có combo chỉ dùng được mã giảm tiền']);
  });
  await ca('E7 trang Ưu đãi có khối Combo, chạm vào thẳng combo; khách vãng lai xem và thêm giỏ được', async () => {
    const { t, ctx, di, loi } = await mo(390, { vangLai: true }); await di('/uudai'); const n = await t.locator('#rewards .cb-the').count(); await t.locator('#rewards .cb-the').first().click(); await t.waitForTimeout(300); const u = new URL(t.url()).pathname; await t.locator('.detail-addcart').click(); await t.waitForTimeout(300); const g = await t.evaluate(() => JSON.parse(localStorage.getItem('kh_gio')).length); await ctx.close();
    return bang([n, u, g, loi], [3, '/combo/combo-duong-nhan', 1, []]);
  });
  await ca('E8 Menu kiểu cũ: ô Combo đứng đầu; tìm "tau hu" ra combo; nhóm khác không hiện combo; quầy không có combo → không dấu vết', async () => {
    const a = await mo(390, { hl: false }); await a.di('/menu'); const o1 = (await chu(a.t, '.cat-tiles .ct b'))[0]; await a.t.locator('.search-box input').fill('tau hu'); await a.t.waitForTimeout(200); const tim = await a.t.locator('.cb-the').count(); await a.di('/menu/tra'); const k2 = await a.t.locator('.cb-the').count(); await a.ctx.close();
    const c = await mo(390, { tinh: { combo: [] } }); await c.di('/menu'); const h = await c.t.locator('[class*="cb-"]').count(); await c.di('/uudai'); const h2 = await c.t.locator('[class*="cb-"]').count(); await c.ctx.close();
    return bang([o1, tim, k2, h, h2], ['Combo', 2, 0, 0, 0]);
  });
  await b.close();
  console.log(`${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
