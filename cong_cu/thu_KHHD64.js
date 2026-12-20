#!/usr/bin/env node
// KH-HD64 — hợp đồng /api/kh v62 + v63 + v64 (POS origin/main 2be4389):
//   v62 GIOVANG-1: Giờ vàng mức riêng từng món (`gia_mon[]`, `phan_tram` = % cao nhất) + giá báo trước `uu_dai_gv_sap` (luật chủ quán GV-TRUOC-1: giá mờ + "Mở lúc HH:MM", chưa mua được giá Giờ vàng);
//   v63 TANG-TAY-1: dòng điểm / nguồn voucher "quan_tang" → "Quán tặng"; v64 DIEM-HESO-2: `he_so_diem` → nhãn "×N điểm", `diem_du_kien` → "Dự kiến nhận N điểm".
// Phần 1 tĩnh + hàm thuần (GitHub chạy). Phần 2 App thật trong Chromium với POS giả (viec/KH-THU-TONG-1/pos_gia.js) — không Playwright / KHONG_TRINH_DUYET=1 → BỎ QUA.
// Chạy: node cong_cu/thu_KHHD64.js → "n đạt · m hỏng".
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
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch { return null; } };
const J = JSON.stringify;
const an = (f) => { try { return f(); } catch { return false; } }; // hàm chưa có (code gốc) → ca ĐỎ, không văng

async function tinh() {
  console.log('Phần 1 — tĩnh + hàm thuần');
  const hd = docTho('thiet_ke/HOP_DONG_API_KH.md');
  k('A1 thiet_ke/HOP_DONG_API_KH.md = bản chép v64 (viec/KH-HD64/hop_dong_v64.md) từng byte, PHIEN_BAN ≥ 64, có Ghi chú v62 + v63 + v64',
    !!hd && /^PHIEN_BAN: 64$/m.test(docTho('viec/KH-HD64/hop_dong_v64.md')) && +((/^PHIEN_BAN: (\d+)$/m.exec(hd) || [])[1]) >= 64
    && (/^PHIEN_BAN: 64$/m.test(hd) ? hd === docTho('viec/KH-HD64/hop_dong_v64.md') : true) && ['62', '63', '64'].every((v) => hd.includes(`### Ghi chú v${v}`)));
  let may = null; try { may = JSON.parse(/<!-- HOP_DONG_MAY_DOC -->\s*```json\n([\s\S]*?)\n```/.exec(hd)[1]); } catch { /* thiếu */ }
  const tra = (pt, d) => ((may && may.cua.find((c) => c.pt === pt && c.duong === d)) || {}).tra || [];
  k('A1 khối máy đọc: /gio-vang trả gia_mon; /menu trả uu_dai_gv_sap + he_so_diem; /gio/bao-gia trả diem_du_kien',
    !!may && may.phien_ban >= 64 && tra('GET', '/gio-vang').includes('gia_mon') && ['data[].uu_dai_gv_sap', 'data[].he_so_diem'].every((x) => tra('GET', '/menu').includes(x)) && tra('POST', '/gio/bao-gia').includes('diem_du_kien'));

  // ---- v62: mức riêng từng món ----
  const GV = await nap('src/gioVang.js'), GH = await nap('src/giaHang.js'), DD = await nap('src/datDon.js'), QC = await nap('src/quangCao.js');
  const gv = (them) => ({ dang_chay: false, bat_dau: '2026-12-09T14:00:00', ket_thuc: '2026-12-09T16:00:00', phan_tram: 50, mon: ['A', 'B', 'C'], ...them });
  const BAY = '2026-12-09T10:30:00';
  const tt = an(() => GV.trangThaiGioVang(gv({ gia_mon: [{ ma: 'A', pt: 50, gia: 15000 }, { ma: 'B', pt: 36, gia: 25000 }] }), BAY));
  k('B1 trangThaiGioVang: các món khác % → den true; % món A 50, B 36; món không có mức → % chung', an(() => !!tt && tt.den === true && GV.ptMon(tt, 'A') === 50 && GV.ptMon(tt, 'B') === 36 && GV.ptMon(tt, 'Z') === 50), J(tt && { den: tt.den }));
  const tt1 = an(() => GV.trangThaiGioVang(gv({ gia_mon: [{ ma: 'A', pt: 50, gia: 15000 }, { ma: 'B', pt: 50, gia: 20000 }] }), BAY));
  k('B1 cùng % → den false; POS cũ (không gia_mon) → den false, muc null (đột biến: đếm "khác %" sai → đỏ)', an(() => !!tt1 && tt1.den === false && GV.trangThaiGioVang(gv({}), BAY).den === false && GV.trangThaiGioVang(gv({}), BAY).muc === null));
  const ds = [{ ma: 'A' }, { ma: 'B' }, { ma: 'C' }];
  k('B2 maGioVang v62: món thật sự giảm = gia_mon (C tích ở mon[] mà không có mức → KHÔNG giảm); POS cũ → mon[]',
    an(() => !!GV && J([...GV.maGioVang(gv({ gia_mon: [{ ma: 'A', pt: 50, gia: 1 }] }), ds)]) === J(['A']) && J([...GV.maGioVang(gv({}), ds)]) === J(['A', 'B', 'C'])));
  k('B2 gia_mon [] (mọi món bị luật an toàn bỏ) → không món nào giảm', an(() => !!GV && GV.maGioVang(gv({ gia_mon: [] }), ds).size === 0));
  k('B2 dòng gia_mon hỏng / pt ≤ 0 bị bỏ', an(() => !!GV && J([...GV.mucMon({ gia_mon: [{ ma: 'A', pt: 0 }, null, { pt: 30 }, { ma: 'B', pt: 30 }] })]) === J([['B', 30]])));
  k('B3 nhãn món dùng % của món (chuNhanMon(tt, pt))', an(() => !!GV && /−36%/.test(GV.chuNhanMon({ ...tt, pha: 'dang' }, 36)) && /−50%/.test(GV.chuNhanMon({ ...tt, pha: 'dang' }))));
  k('B3 khoaGiam: khác % → khoá "đến"; cùng % → khoá thường', an(() => !!GV && GV.khoaGiam(tt, 'x', 'xDen') === 'xDen' && GV.khoaGiam(tt1, 'x', 'xDen') === 'x' && GV.khoaGiam(null, 'x', 'xDen') === 'x'));

  // ---- v62: giá báo trước ----
  k('C1 gvSap: { gia, pt, bat_dau } → { gia, pt, batDau "HH:MM" }', an(() => !!GH && J(GH.gvSap({ uu_dai_gv_sap: { gia: 15000, pt: 50, bat_dau: '2027-04-05T19:00:00' } })) === J({ gia: 15000, pt: 50, batDau: '19:00' })));
  k('C1 gvSap: null / thiếu / giá âm / pt 0 / giờ hỏng → null (không số bịa — K3)', an(() => !!GH && [null, {}, { uu_dai_gv_sap: null }, { uu_dai_gv_sap: { gia: -1, pt: 50, bat_dau: '2027-04-05T19:00:00' } },
    { uu_dai_gv_sap: { gia: 15000, pt: 0, bat_dau: '2027-04-05T19:00:00' } }, { uu_dai_gv_sap: { gia: 15000, pt: 50, bat_dau: 'x' } }, { uu_dai_gv_sap: { gia: '15000', pt: 50, bat_dau: '2027-04-05T19:00:00' } }].every((x) => GH.gvSap(x) === null)));
  k('C1 coKhoaGvSap: POS v62 có khoá (kể cả null) → true; POS cũ → false', an(() => !!GH && GH.coKhoaGvSap({ uu_dai_gv_sap: null }) === true && GH.coKhoaGvSap({}) === false));
  const monO = docTho('src/components/MonO.jsx');
  k('C2 gvCuaMon: trước giờ, POS v62 báo trước giá null cho món (đợt đã rẻ hơn) → món KHÔNG dính Giờ vàng', /export const gvCuaMon = \(tt, maGv, mon\) => \(tt && maGv\.has\(mon\.ma\) && !\(tt\.pha === 'truoc' && coKhoaGvSap\(mon\) && !gvSap\(mon\)\) \? tt : null\);/.test(monO));
  const gm = docTho('src/components/GiaMon.jsx');
  k('C3 nhãn mờ trước giờ "Mở lúc {batDau} · {gia}" chỉ khi pha truoc + có giá báo trước; data-nd gv.nhan.truocGia',
    /if \(sap && tt\.pha === 'truoc'\) return <span className="pill gv gv-sap" \{\.\.\.ndDau\('gv\.nhan\.truocGia'\)\}>/.test(gm) && /nd\('gv\.nhan\.truocGia', \{ batDau: sap\.batDau, gia: dinhDangGia\(sap\.gia\) \}\)/.test(gm));
  k('C3 App KHÔNG đưa giá báo trước vào giỏ / tổng: gvSap chỉ dùng ở màn hiện (GiaMon, MonO, TrangMon, UuDai)',
    ['src/gio.js', 'src/datDon.js', 'src/dungDatDon.js', 'src/pages/GioHang.jsx', 'src/pages/ThanhToan.jsx'].every((f) => !/gvSap|uu_dai_gv_sap/.test(docTho(f))));
  const app = docTho('src/App.jsx');
  k('C4 Giờ vàng vừa chạy → lấy lại /menu ngay (không chờ nhịp 60 giây)', /if \(phaGv === 'dang' && truoc && truoc !== 'dang'\) ngam\(\(\) => menu\.taiLai\(true\)\);/.test(app));

  // ---- v63 ----
  const ud = docTho('src/pages/UuDai.jsx');
  k('D1 lịch sử điểm: quan_tang → chữ /admin ud.loai.quan_tang (không hiện reason POS); nguồn voucher quan_tang → chip ud.vc.nguon.quan_tang',
    /quan_tang: 'ud\.loai\.quan_tang'/.test(ud) && /const LOAI_DIEM_CHU_APP = new Set\(\['quan_tang'\]\);/.test(ud) && /quan_tang: 'ud\.vc\.nguon\.quan_tang'/.test(ud));

  // ---- v64 ----
  k('E1 heSoDiem: 2–5 → số; 1 / 6 / chuỗi / thiếu → null', an(() => !!GH && GH.heSoDiem({ he_so_diem: 3 }) === 3 && GH.heSoDiem({ he_so_diem: 5 }) === 5
    && [1, 6, '3', 2.5, null, undefined].every((n) => GH.heSoDiem({ he_so_diem: n }) === null)));
  const bg = (them) => DD && DD.docBaoGia({ tong: 39000, dong: [], giam: [], ...them });
  k('E2 docBaoGia: diem_du_kien nguyên > 0 → diemDuKien; 0 / âm / lẻ / thiếu → 0 (dòng ẩn)', an(() => !!DD && bg({ diem_du_kien: 12 }).diemDuKien === 12
    && [0, -3, 1.5, '12', undefined].every((n) => bg({ diem_du_kien: n }).diemDuKien === 0)));
  const gh = docTho('src/pages/GioHang.jsx');
  k('E2 Bảng tiền: dòng gio.diemDuKien dưới Tổng cộng chỉ khi diemDuKien > 0 và /admin bật hien.gio.diemDuKien', /\{bg\.diemDuKien > 0 && ndHien\('hien\.gio\.diemDuKien'\) && <div className="summary-row diem-du-kien" \{\.\.\.ndDau\('gio\.diemDuKien'\)\}>/.test(gh));

  // ---- quảng cáo / banner "đến" ----
  if (QC) {
    const gvD = { dang_chay: true, bat_dau: '2026-12-09T10:00:00', ket_thuc: '2026-12-09T12:00:00', phan_tram: 50, mon: ['A', 'B'], gia_mon: [{ ma: 'A', pt: 50, gia: 1 }, { ma: 'B', pt: 30, gia: 1 }] };
    const r = QC.chonQuangCao({ gioVang: gvD, chuongTrinh: [], bayGio: BAY, quangCao: [] });
    const r1 = QC.chonQuangCao({ gioVang: { ...gvD, gia_mon: [{ ma: 'A', pt: 50, gia: 1 }] }, chuongTrinh: [], bayGio: BAY, quangCao: [] });
    k('F1 banner + dải App tự viết: khác % → "giảm đến 50%" / "tới −50%"; cùng % → câu cũ', /giảm đến 50%/.test(r.tieuDe) && r.khoaDai === 'qc.dai.gvDen' && /tới −50%/.test(r.chu)
      && r1.khoaDai === 'qc.dai.gv' && /Giờ vàng: giảm 50%/.test(r1.tieuDe), J([r.tieuDe, r.chu, r1.tieuDe]));
  } else k('F1 nạp src/quangCao.js', false);

  // ---- danh mục /admin ----
  const DM = await nap('src/noiDung/nd/index.js');
  const dm = DM ? DM.DANH_MUC || [] : [];
  const m = (kh) => dm.find((x) => x.khoa === kh);
  const KHOA = ['gv.nhan.truocGia', 'gv.ghi.sapC', 'mon.heSo', 'hien.mon.heSo', 'gio.diemDuKien', 'hien.gio.diemDuKien', 'qc.dai.gvDen', 'qc.gv.tieuDeDen', 'ud.gv.giamDen', 'ud.vc.nguon.quan_tang', 'ud.loai.quan_tang', 'home.gv.den'];
  k('G1 mọi chữ mới là mục danh mục sửa được ở /admin (12 khoá)', KHOA.every((x) => !!m(x)), KHOA.filter((x) => !m(x)).join(','));
  k('G1 mặc định đúng chữ đã đưa chủ quán duyệt', !!m('ud.loai.quan_tang') && m('ud.loai.quan_tang').macDinh === 'Quán tặng' && m('ud.vc.nguon.quan_tang').macDinh === 'Quán tặng'
    && m('mon.heSo').macDinh === '×{so} điểm' && m('gio.diemDuKien').macDinh === 'Dự kiến nhận {so} điểm' && m('gv.nhan.truocGia').macDinh === 'Mở lúc {batDau} · {gia}'
    && m('hien.mon.heSo').macDinh === true && m('hien.gio.diemDuKien').macDinh === true);
  const ck = docTho('src/kiemKhop/canTuPos.js');
  k('G2 Kiểm khớp: gio_vang kiểm gia_mon; dòng mới menu_gv_sap_v62, diem_quan_tang_v63, voucher_quan_tang_v63, menu_he_so_v64, bao_gia_diem_v64',
    /ma: 'gio_vang'[^\n]*'gia_mon'/.test(ck) && ['menu_gv_sap_v62', 'diem_quan_tang_v63', 'voucher_quan_tang_v63', 'menu_he_so_v64', 'bao_gia_diem_v64'].every((x) => ck.includes(`ma: '${x}'`)));
  const css = docTho('src/giaoDien/gio_vang_diem.css') + docTho('src/giaoDien/menu_deu.css');
  const demo = docTho('thiet_ke/app_kh_demo.html').toLowerCase();
  k('G3 CSS mới: mọi màu #hex có trong demo (K9); nạp ở main.jsx trước man_rong.css', (css.match(/#[0-9a-fA-F]{3,8}\b/g) || []).every((h) => demo.includes(h.toLowerCase()))
    && /import '\.\/giaoDien\/gio_vang_diem\.css'[\s\S]*import '\.\/giaoDien\/man_rong\.css'/.test(docTho('src/main.jsx')));
  k('G4 "Đã bán hết" phủ cả ảnh thẻ (".prod-img > .stock-out" absolute — trước bị ".prod-img > *" đè thành relative)', /\.prod-img > \.stock-out\{ position:absolute; \}/.test(css));
}

async function trinhDuyet() {
  console.log('Phần 2 — App thật trong Chromium');
  if (process.env.KHONG_TRINH_DUYET === '1') { console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây'); return; }
  let pw = null; try { pw = require('playwright'); } catch { /* không có */ }
  if (!pw) { console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy'); return; }
  const { taoPos, ganVao, URL0 } = require('../viec/KH-THU-TONG-1/pos_gia.js');
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const GV = (dang) => ({ dang, bat_dau: dang ? '2026-12-09T10:00:00' : '2026-12-09T14:00:00', ket_thuc: dang ? '2026-12-09T12:00:00' : '2026-12-09T16:00:00',
    mon: { TLB: { pt: 50, gia: 17500 }, CFM: { pt: 36, gia: 25000 }, THH: { pt: 20, gia: 20000 } } });
  async function may(ten, { rong = 390, dang = false, gvSap = true, diem = 12 } = {}, chay) {
    const pos = taoPos();
    Object.assign(pos.tinh, { gvSap: gvSap ? GV(dang) : null, heSo: { TPN: 3 }, diemDuKien: diem, hetHang: 'THH' });
    const kh = pos.khach.get('0909123456');
    kh.qua_chao_mung = null;
    kh.lsDiem = [{ id: 3, type: 'quan_tang', points: 20, order_id: null, expires_at: null, reason: 'Lý do nội bộ', created_at: '2026-12-09T10:05:00' },
      { id: 2, type: 'earn', points: 4, order_id: 12, expires_at: null, reason: 'Điểm đơn #HD0012 (×1)', created_at: '2026-12-08T17:20:00' }];
    kh.vc = [{ code: 'TANG20K', mo_ta: 'Giảm 20.000đ', nguon: 'quan_tang', kieu: 'tien', min_order: 0, giam_ship: 0, ap_dung: 'tat_ca', chinh_chu: 1, status: 'available', discount_type: 'fixed', discount_value: 20000, expires_at: '2026-12-31T23:59:59' }];
    const tok = pos.capToken('0909123456');
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript((t) => {
      localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
      if (!sessionStorage.getItem('gieo')) { sessionStorage.setItem('gieo', '1'); localStorage.setItem('kh_token', t); }
    }, tok);
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try { await chay(t, pos); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  const cho = (t) => t.waitForTimeout(700);
  const the = (t, ten) => t.locator('.prod-card', { hasText: ten }).first();

  await may('trước giờ 390', {}, async (t) => {
    await t.goto(URL0 + '/menu'); await the(t, 'Trà Lục Bảo').waitFor(); await cho(t);
    const nhan = await the(t, 'Trà Lục Bảo').locator('.pill.gv').innerText();
    k('H1 Menu trước giờ: thẻ Trà Lục Bảo nhãn mờ "Mở lúc 14:00 · 17.500đ"; giá thường vẫn hiện (mua giá thường)', /Mở lúc 14:00 · 17\.500đ/.test(nhan)
      && await the(t, 'Trà Lục Bảo').locator('.pill.gv.gv-sap').count() === 1 && /35\.000/.test(await the(t, 'Trà Lục Bảo').locator('.prod-body').innerText()), nhan);
    k('H1 nhãn mờ (opacity < 1)', +(await the(t, 'Trà Lục Bảo').locator('.pill.gv').evaluate((e) => getComputedStyle(e).opacity)) < 1);
    k('H2 Menu: món hệ số 3 có nhãn "×3 điểm"; món hệ số 1 không có', /×3 điểm/.test(await the(t, 'Phổ Nhĩ').innerText()) && await the(t, 'Trà Lục Bảo').locator('.nhan-he-so').count() === 0);
    k('H3 "Đã bán hết" phủ cả ảnh thẻ (position absolute)', (await the(t, 'Tàu hũ').locator('.stock-out').evaluate((e) => getComputedStyle(e).position)) === 'absolute');
    k('H4 không tràn ngang', !(await t.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)));
    await t.goto(URL0 + '/uudai'); await t.locator('#rewards .ud-moi').first().waitFor(); await cho(t);
    k('H5 banner Ưu đãi: "giảm đến 50%" (các món khác %)', /giảm đến 50%/.test(await t.locator('#rewards .rw-ban').innerText()));
    await t.locator('#rewards .ud-moi .hseg button', { hasText: 'Giờ vàng' }).click(); await cho(t);
    const sap = await t.locator('#rewards .ud-gv-sap').evaluateAll((es) => es.map((e) => [e.querySelector('.prod-name').textContent, (e.querySelector('.prod-price .now') || {}).textContent, (e.querySelector('.prod-price .old') || {}).textContent || '', e.classList.contains('het'), !!e.querySelector('.stock-out')]));
    k('H5 tab Giờ vàng trước giờ: giá POS báo trước + giá gốc gạch; Tàu hũ hết hàng → " het" + "Đã bán hết"',
      J(sap) === J([['Trà Lục Bảo', '17.500đ', '35.000đ', false, false], ['Cà phê Muối', '25.000đ', '39.000đ', false, false], ['Tàu hũ Gừng', '20.000đ', '25.000đ', true, true]]), J(sap));
    const url0 = t.url(); await t.locator('#rewards .ud-gv-sap').first().click({ force: true }); await cho(t);
    k('H5 chạm thẻ chưa tới giờ → không mở Trang món', t.url() === url0, t.url());
    await t.goto(URL0 + '/mon/tra-luc-bao'); await t.locator('#detail .gv-note').waitFor(); await cho(t);
    const note = await t.locator('#detail .gv-note').innerText();
    k('H6 Trang món trước giờ: "…: còn 17.500đ (−50%). Đặt trước 14:00 vẫn tính giá thường."', /Giờ vàng 14:00–16:00: còn 17\.500đ \(−50%\)\. Đặt trước 14:00 vẫn tính giá thường\./.test(note), note);
    await t.goto(URL0 + '/mon/tra-pho-nhi-tao-do'); await t.locator('#detail').waitFor(); await cho(t);
    k('H6 Trang món hệ số 3: nhãn "×3 điểm"', /×3 điểm/.test(await t.locator('#detail .nhan-he-so').innerText()));
    await t.locator('#detail .add-btn, #detail button:has-text("Thêm vào giỏ")').first().click(); await cho(t);
    await t.goto(URL0 + '/giohang'); await t.locator('.bang-tien .summary-row.total').waitFor(); await cho(t);
    k('H7 Giỏ: "Dự kiến nhận 12 điểm" dưới Tổng cộng', /Dự kiến nhận 12 điểm/.test(await t.locator('.bang-tien .diem-du-kien').innerText()));
    await t.goto(URL0 + '/uudai'); await t.locator('#ud-lich-su').waitFor(); await t.locator('#rewards .tx-item').first().waitFor(); await cho(t);
    const ls = await t.locator('#rewards .tx-item .info .t').allInnerTexts();
    k('H8 Lịch sử điểm: dòng quan_tang hiện "Quán tặng" (không lộ lý do nội bộ); dòng khác giữ reason POS', J(ls) === J(['Quán tặng', 'Điểm đơn #HD0012 (×1)']), J(ls));
    k('H8 Ví voucher: chip nguồn "Quán tặng"', /Quán tặng/.test(await t.locator('#rewards .vc-chip').first().innerText()));
  });
  await may('đang chạy', { dang: true }, async (t) => {
    await t.goto(URL0 + '/menu'); await the(t, 'Cà phê Muối').waitFor(); await cho(t);
    const cf = await the(t, 'Cà phê Muối').innerText();
    k('H9 đang chạy: nhãn mỗi món đúng % riêng (Cà phê Muối −36%, không −50%)', /Giờ vàng −36%/.test(cf) && !/−50%/.test(cf), cf.replace(/\n/g, ' | '));
    await t.goto(URL0 + '/trangchu'); await t.locator('.hb-t-flash').waitFor(); await cho(t);
    k('H9 Trang chủ ô Giờ vàng: "tới" trên −50%', /tới/.test(await t.locator('.hb-t-flash .hb-ic').innerText()));
  });
  await may('điểm 0 + POS cũ', { gvSap: false, diem: 0 }, async (t) => {
    await t.goto(URL0 + '/mon/tra-pho-nhi-tao-do'); await t.locator('#detail').waitFor(); await cho(t);
    await t.locator('#detail .add-btn, #detail button:has-text("Thêm vào giỏ")').first().click(); await cho(t);
    await t.goto(URL0 + '/giohang'); await t.locator('.bang-tien .summary-row.total').waitFor(); await cho(t);
    k('H10 diem_du_kien 0 → không dòng "Dự kiến nhận"', await t.locator('.bang-tien .diem-du-kien').count() === 0);
  });
  await trinh.close();
}

(async () => {
  console.log('KH-HD64 — hợp đồng v62 + v63 + v64');
  await tinh();
  await trinhDuyet();
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
