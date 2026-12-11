#!/usr/bin/env node
// THỬ KH-KHONG-THUOC — câu pháp lý "không phải thuốc" (chủ quán chốt 11.12 16:11; Điều kiện giao dịch chung Điều 4.1):
//   Trang món: ô vàng ⓘ khi món có BẤT KỲ thông tin công dụng — nhãn nhu cầu, chip "Hợp: thể…", dòng "Công dụng:" (KH-KHONG-THUOC-2, chủ quán 11.12) —
//   đặt NGAY TRƯỚC khối công dụng đầu tiên (sau hàng nhãn nếu có, không thì trước dòng "Công dụng:"), trên nút Thêm vào giỏ, không ẩn sau chạm.
//   Kết quả trắc nghiệm: LUÔN có ô vàng ⓘ dưới phần gợi ý đồ uống; màn mở đầu KHÔNG có.
//   Hai câu là mục danh mục sửa được ở /admin (macDinh đúng từng chữ); KHÔNG có công tắc hien.* — chủ quán 11.12: "Không được ẩn ô này".
// Phần 1 thuần (mọi nơi); phần 2 Chromium + POS giả (KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA). Chạy: node cong_cu/thu_KHKHONGTHUOC.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); } };
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const J = (x) => JSON.stringify(x);
let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }

const CAU_MON = 'Nhãn tham khảo theo dưỡng sinh. Không phải thuốc, không thay việc chữa bệnh.'; // đúng từng chữ chủ quán chốt 11.12
const CAU_TN = 'Kết quả để tham khảo, không phải chẩn đoán bệnh.';
const K_MON = 'mon.khongThuoc', K_TN = 'tnk.khongChanDoan', H_MON = 'hien.mon.khongThuoc', H_TN = 'hien.tnk.khongChanDoan';

(async () => {
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  console.log('Phần 1 — danh mục, mã nguồn');
  const ND = await nap('src/noiDung/nd.js'), IDX = await nap('src/noiDung/nd/index.js'), MN = await nap('src/noiDung/manNhom.js');
  const DM = Object.fromEntries(((IDX && IDX.DANH_MUC) || []).map((x) => [x.khoa, x]));
  const m1 = DM[K_MON] || {}, m2 = DM[K_TN] || {};
  k(`N1 ${K_MON}: mục SỬA ĐƯỢC của Trang món, macDinh đúng từng chữ`, m1.macDinh === CAU_MON && !m1.khoaBoi && m1.man === 'Trang món', J(m1));
  k(`N1 ${K_TN}: mục SỬA ĐƯỢC của Trắc nghiệm, macDinh đúng từng chữ`, m2.macDinh === CAU_TN && !m2.khoaBoi && m2.man === 'Trắc nghiệm', J(m2));
  k('N1 tên mục ghi rõ đây là câu pháp lý (Điều kiện giao dịch Điều 4.1)', /4\.1/.test(m1.ten || '') && /4\.1/.test(m2.ten || ''), J([m1.ten, m2.ten]));
  const h1 = DM[H_MON] || {}, h2 = DM[H_TN] || {};
  k(`N2 KHÔNG có công tắc ẩn ${H_MON} / ${H_TN} (câu pháp lý không được ẩn — chủ quán 11.12), không mục nào khác trỏ tới hai câu`, !DM[H_MON] && !DM[H_TN] && Object.keys(DM).filter((x) => /khongThuoc|khongChanDoan/.test(x)).length === 2, J([h1, h2]));
  k('N2 kiemDanhMuc sạch', !!ND.kiemDanhMuc && ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, ND.kiemDanhMuc ? ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 3).join(' | ') : ND.loiNap);
  const nt = (MN && MN.NHOM_THEO_TRANG) || {};
  k('N3 mục mới tới được ở /admin: tuyến mon có nhóm "Trang món", tuyến tracnghiemketqua có nhóm "Trắc nghiệm"', (nt.mon || []).includes('Trang món') && (nt.tracnghiemketqua || []).includes('Trắc nghiệm'));

  const tm = boCT(docTho('src/pages/TrangMon.jsx')), kq = boCT(docTho('src/pages/TracNghiemKetQua.jsx')), mo = boCT(docTho('src/pages/TracNghiem.jsx'));
  const oLuuY = boCT(docTho('src/components/OLuuY.jsx'));
  const css = docTho('src/giaoDien/luu_y.css');
  k('N4 ô dùng chung OLuuY: dáng khối lưu ý demo (tc-note) + màu .tc-note.warn của demo (#FFF6E8 / #F0C98A / #B06A12), biểu tượng ⓘ, chữ qua <Chu k> (data-nd)', /className="tc-note o-luu-y"/.test(oLuuY) && /<IcoVe ten="info"/.test(oLuuY) && /<Chu k=\{k\}/.test(oLuuY) && /\.tc-note\.o-luu-y\{background:#FFF6E8; box-shadow:0 0 0 1px #F0C98A;\}/.test(css) && /\.o-luu-y \.ico\{color:#B06A12/.test(css) && /import '\.\/giaoDien\/luu_y\.css'/.test(docTho('src/main.jsx')));
  k('N4 OLuuY.jsx không viết thẳng chữ tiếng Việt', oLuuY.length > 0 && !/[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹ]/i.test(oLuuY));
  const bt = docTho('src/components/BieuTuong.jsx');
  k('N4 biểu tượng info (ⓘ) có trong bộ vẽ thẳng ICO_NHUNG, cùng lớp nét tq-* của demo', /\binfo: \(/.test(bt) && /info: \([\s\S]{0,40}<>[\s\S]*?tq-s[\s\S]*?<\/>/.test(bt));
  const iBen = tm.indexOf('benefit-row'), iMon = tm.indexOf(`k="${K_MON}"`), iDesc = tm.indexOf('detail-desc'), iNut = tm.indexOf('detail-addcart');
  k('N5 Trang món: MỘT ô dùng chung (khai một lần), không qua công tắc ẩn', (tm.match(new RegExp(`<OLuuY k="${K_MON}" />`, 'g')) || []).length === 1 && !tm.includes(H_MON));
  k('N5 Trang món: có hàng nhãn (nhu cầu HOẶC chip "Hợp:") → ô NGAY sau hàng nhãn, trước mô tả', /const coNhan = nhuCau\.length > 0 \|\| hop\.length > 0;/.test(tm) && /\{coNhan && \(\s*<div className="benefit-row"/.test(tm)
    && (() => { const i = tm.indexOf('{coNhan && oKhongThuoc}'); return i > iBen && i < iDesc && iDesc < iNut; })(), J([iBen, tm.indexOf('{coNhan && oKhongThuoc}'), iDesc, iNut]));
  const iCD = tm.indexOf('{congDung && <div className="detail-ingr">'), iO2 = tm.indexOf('{!coNhan && congDung && oKhongThuoc}');
  k('N5 Trang món: không hàng nhãn mà có "Công dụng:" → ô NGAY trước dòng Công dụng, trên nút thêm giỏ', iO2 > 0 && iCD > iO2 && /\{!coNhan && congDung && oKhongThuoc\}\s*\{congDung && <div className="detail-ingr">/.test(tm) && iCD < iNut, J([iO2, iCD, iNut]));
  k('N8 Trang món: dòng mô tả giữ dấu cách "{moTa ? <div" như cũ', tm.includes('{moTa ? <div className="detail-desc"') && !tm.includes('{moTa ?<div'));
  const iGoi = kq.lastIndexOf('tnk.luuYThuong'), iTn = kq.indexOf(`k="${K_TN}"`), iDiem = kq.indexOf('tnk.diemTungNhom'), iKhoiGoi = kq.lastIndexOf('<GoiYKetQua');
  k('N6 Kết quả: ô nằm SAU phần gợi ý đồ uống (cả hai nhánh), trước Điểm từng nhóm', iTn > iGoi && iTn > iKhoiGoi && iGoi > 0 && iTn < iDiem, J([iKhoiGoi, iGoi, iTn, iDiem]));
  const dongTn = (kq.split('\n').find((l) => l.includes(`k="${K_TN}"`)) || '').trim();
  k('N6 Kết quả: LUÔN hiện — không điều kiện (không coGoiY / menu / công tắc ẩn)', dongTn === `<OLuuY k="${K_TN}" />` && !kq.includes(H_TN), dongTn);
  k('N7 màn mở đầu trắc nghiệm KHÔNG có ô', mo.length > 0 && !mo.includes(K_TN) && !mo.includes('OLuuY'));

  console.log('Phần 2 — App thật trong Chromium + POS giả');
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
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luu = process.env.LUU_ANH_DIR;
  if (luu) fs.mkdirSync(luu, { recursive: true });
  const SDT = '0912000111';
  const LM = await nap('src/luuMay.js'); const CHU = LM.dauVet(SDT);
  const G = ['bh', 'kh', 'dh', 'ah', 'dt', 'tn', 'hu', 'ku', 'db'];
  const diem = Object.fromEntries(G.map((g) => [g, 10])); diem.kh = 62; // Khí hư rõ
  const BAN = (phuHop) => J({ gioiTinh: 'nu', ngay: '2026-12-04T10:00:00', diem, khiHau: 'deu', ...(phuHop ? { phuHop } : {}) });
  async function mo({ rong = 390, dn = false, tn = null } = {}) {
    const pos = PG.taoPos();
    for (const m of pos.menu.data) { // NEC: không nhãn, không công dụng · TPN: chỉ chip thể chất "Hợp:" · CFM: chỉ dòng "Công dụng:"
      if (m.ma === 'NEC' || m.ma === 'TPN') m.nhu_cau = [];
      if (m.ma === 'CFM') { m.nhu_cau = []; m.the_chat = []; m.cong_dung = 'Tỉnh táo, tập trung.'; m.mo_ta = 'Cà phê phin, kem muối.'; m.thanh_phan = 'Cà phê, kem, muối hồng.'; }
    }
    const tok = dn ? pos.capToken(SDT) : null;
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(({ t, chu, tn }) => {
      if (sessionStorage.getItem('gieo')) return; sessionStorage.setItem('gieo', '1');
      localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
      if (t) { localStorage.setItem('kh_token', t); localStorage.setItem('kh_chu', chu); }
      if (tn) localStorage.setItem('kh_tracnghiem', tn);
    }, { t: tok, chu: CHU, tn });
    await PG.ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(10000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    return { ctx, t, loi };
  }
  const tran = (t) => t.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth).catch(() => true);
  const o = (t) => t.locator('.o-luu-y').locator('visible=true');
  const hop = async (l) => (await l.count()) ? l.first().boundingBox() : null;

  // ── Trang món ──
  for (const rong of [360, 390, 430]) {
    const { ctx, t, loi } = await mo({ rong });
    try {
      await t.goto(PG.URL0 + '/mon/tra-luc-bao'); await t.locator('#detail .detail-name').locator('visible=true').first().waitFor();
      await t.locator('#detail .detail-addcart').locator('visible=true').first().waitFor();
      const ds = o(t);
      const chu = (await ds.count()) === 1 ? (await ds.first().innerText()).trim() : '';
      k(`M1 [${rong}] món CÓ nhãn nhu cầu (Trà Lục Bảo): đúng một ô, đúng từng chữ, thấy ngay (không "Xem thêm")`, chu === CAU_MON && !/xem thêm/i.test(chu), J(chu));
      k(`M1 [${rong}] chữ gắn data-nd="${K_MON}" (sửa được ở /admin), có biểu tượng ⓘ`, (await t.locator(`.o-luu-y [data-nd="${K_MON}"]`).count()) === 1 && (await t.locator('.o-luu-y svg.ico').count()) === 1);
      const bNhan = await hop(t.locator('#detail .benefit-row').locator('visible=true')), bO = await hop(ds), bNut = await hop(t.locator('#detail .detail-addcart').locator('visible=true'));
      k(`M2 [${rong}] ô nằm dưới nhãn nhu cầu và trên nút Thêm vào giỏ`, !!(bNhan && bO && bNut) && bO.y >= bNhan.y + bNhan.height - 1 && bO.y + bO.height <= bNut.y + 1, J([bNhan, bO, bNut]));
      k(`M2 [${rong}] ô là phần tử NGAY sau khối nhãn (không chen gì giữa)`, await t.evaluate(() => { const b = [...document.querySelectorAll('#detail .benefit-row')].find((x) => x.offsetParent); return !!(b && b.nextElementSibling && b.nextElementSibling.classList.contains('o-luu-y')); }));
      const nen = await ds.first().evaluate((e) => getComputedStyle(e).backgroundColor).catch(() => '');
      k(`M2 [${rong}] nền vàng nhạt của khối lưu ý demo (#FFF6E8)`, nen === 'rgb(255, 246, 232)', nen);
      k(`M2 [${rong}] ô không tràn khung, chữ không bị cắt`, !!bO && bO.x >= 0 && bO.x + bO.width <= rong + 0.5 && await ds.first().evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1));
      if (luu && rong === 390) { await ds.first().scrollIntoViewIfNeeded(); await t.waitForTimeout(150); await t.screenshot({ path: path.join(luu, 'mon_co_nhan_390.png') }); }
      if (luu && rong !== 390) { await ds.first().scrollIntoViewIfNeeded(); await t.waitForTimeout(150); await t.screenshot({ path: path.join(luu, `mon_co_nhan_${rong}.png`) }); }
      k(`M3 [${rong}] không tràn ngang, không lỗi JS`, !(await tran(t)) && loi.length === 0, loi[0]);
      if (rong === 390) {
        await t.goto(PG.URL0 + '/mon/nuoc-ep-can-tay-tao-xanh'); await t.locator('#detail .detail-name', { hasText: 'Nước ép' }).locator('visible=true').first().waitFor();
        await t.locator('#detail .detail-addcart').locator('visible=true').first().waitFor();
        k('M4 món KHÔNG có nhãn nhu cầu, chip "Hợp:", dòng "Công dụng:" (Nước ép): không có ô', (await t.locator('.o-luu-y').count()) === 0 && !(await t.locator('body').innerText()).includes('Không phải thuốc'));
        await t.waitForTimeout(150); if (luu) await t.screenshot({ path: path.join(luu, 'mon_khong_nhan_390.png') });
        await t.goto(PG.URL0 + '/mon/tra-pho-nhi-tao-do'); await t.locator('#detail .detail-name', { hasText: 'Phổ Nhĩ' }).locator('visible=true').first().waitFor();
        k('M5 món chỉ có chip thể chất "Hợp:" (không nhãn nhu cầu): CÓ ô, ngay sau hàng nhãn (KH-KHONG-THUOC-2)', (await t.locator('#detail .benefit-chip.tc').locator('visible=true').count()) === 1 && (await o(t).count()) === 1
          && await t.evaluate(() => { const b = [...document.querySelectorAll('#detail .benefit-row')].find((x) => x.offsetParent); return !!(b && b.nextElementSibling && b.nextElementSibling.classList.contains('o-luu-y')); }));
        await t.waitForTimeout(150); if (luu) { await o(t).first().scrollIntoViewIfNeeded(); await t.screenshot({ path: path.join(luu, 'mon_chi_hop_390.png') }); }
        await t.goto(PG.URL0 + '/mon/ca-phe-muoi'); await t.locator('#detail .detail-name', { hasText: 'Cà phê' }).locator('visible=true').first().waitFor();
        await t.locator('#detail .detail-addcart').locator('visible=true').first().waitFor();
        const cd = t.locator('#detail .detail-ingr', { has: t.locator('[data-nd="mon.congDung"]') }).locator('visible=true');
        const bO5 = await hop(o(t)), bCd = await hop(cd), bNut5 = await hop(t.locator('#detail .detail-addcart').locator('visible=true')), bTp = await hop(t.locator('#detail .detail-ingr', { has: t.locator('[data-nd="mon.thanhPhan"]') }).locator('visible=true'));
        k('M5 món chỉ có dòng "Công dụng:" (không nhãn, không chip): CÓ đúng một ô, không hàng nhãn', (await o(t).count()) === 1 && (await t.locator('#detail .benefit-row').count()) === 0);
        k('M5 … ô là phần tử NGAY trước dòng "Công dụng:", dưới mô tả / Thành phần, trên nút Thêm vào giỏ', !!(bO5 && bCd && bNut5 && bTp) && bTp.y + bTp.height <= bO5.y + 1 && bO5.y + bO5.height <= bCd.y + 1 && bCd.y < bNut5.y
          && await cd.first().evaluate((e) => !!(e.previousElementSibling && e.previousElementSibling.classList.contains('o-luu-y'))), J([bTp, bO5, bCd, bNut5]));
        await t.waitForTimeout(150); if (luu) { await o(t).first().scrollIntoViewIfNeeded(); await t.screenshot({ path: path.join(luu, 'mon_chi_cong_dung_390.png') }); }
        await t.goto(PG.URL0 + '/mon/tau-hu-gung'); await t.locator('#detail .detail-name', { hasText: 'Tàu hũ' }).locator('visible=true').first().waitFor();
        k('M4 món khác có nhãn nhu cầu (Tàu hũ Gừng): có ô', (await o(t).count()) === 1);
        k('M4 không lỗi JS khi chuyển món', loi.length === 0, loi[0]);
      }
    } finally { await ctx.close(); }
  }

  // ── Trắc nghiệm ──
  for (const [rong, phuHop] of [[360, 'tren80'], [390, 'tren80'], [430, 'tren80'], [390, null]]) {
    const nhan = `${rong}${phuHop ? ' · Trên 80%' : ' · chưa chọn % phù hợp'}`;
    const { ctx, t, loi } = await mo({ rong, dn: true, tn: BAN(phuHop) });
    try {
      await t.goto(PG.URL0 + '/tracnghiem'); await t.locator('.tc-prev').locator('visible=true').first().waitFor();
      k(`T1 [${nhan}] màn mở đầu: KHÔNG có ô`, (await t.locator('.o-luu-y').count()) === 0 && !(await t.locator('body').innerText()).includes(CAU_TN));
      await t.locator('.tc-prev').locator('visible=true').first().click(); await t.locator('.tcr-hero').locator('visible=true').first().waitFor(); await t.waitForTimeout(300);
      const ds = o(t);
      const chu = (await ds.count()) === 1 ? (await ds.first().innerText()).trim() : '';
      k(`T2 [${nhan}] màn kết quả: đúng một ô, đúng từng chữ, data-nd="${K_TN}", có ⓘ`, chu === CAU_TN && (await t.locator(`.o-luu-y [data-nd="${K_TN}"]`).count()) === 1 && (await t.locator('.o-luu-y svg.ico').count()) === 1, J(chu));
      const goiY = phuHop ? t.locator('[data-nd="tnk.nenChon"]').locator('xpath=ancestor::div[contains(@class,"tcr-sec")][1]') : t.locator('[data-nd="tnk.phuHopHoi"]').locator('xpath=ancestor::div[contains(@class,"tcr-sec")][1]');
      const bGoi = await hop(goiY.locator('visible=true')), bO = await hop(ds), bDiem = await hop(t.locator('[data-nd="tnk.diemTungNhom"]').locator('visible=true'));
      k(`T3 [${nhan}] ô nằm dưới phần gợi ý đồ uống, trên "Điểm từng nhóm"`, !!(bGoi && bO && bDiem) && bO.y >= bGoi.y + bGoi.height - 1 && bO.y + bO.height <= bDiem.y, J([bGoi, bO, bDiem]));
      if (phuHop) k(`T3 [${nhan}] lưới "Thức uống gợi ý tại quán" ở TRÊN ô`, await t.evaluate(() => { const h = document.querySelector('[data-nd="tnk.monQuan"]'), o = document.querySelector('.o-luu-y'); return !!(h && o && (h.compareDocumentPosition(o) & Node.DOCUMENT_POSITION_FOLLOWING)); }));
      const nen = await ds.first().evaluate((e) => getComputedStyle(e).backgroundColor).catch(() => '');
      k(`T3 [${nhan}] nền vàng nhạt (#FFF6E8), ô không tràn khung`, nen === 'rgb(255, 246, 232)' && !!bO && bO.x >= 0 && bO.x + bO.width <= rong + 0.5, nen);
      if (luu && phuHop) { await ds.first().scrollIntoViewIfNeeded(); await t.waitForTimeout(150); await t.screenshot({ path: path.join(luu, `tracnghiem_ketqua_${rong}.png`) }); }
      if (luu && !phuHop) { await ds.first().scrollIntoViewIfNeeded(); await t.waitForTimeout(150); await t.screenshot({ path: path.join(luu, `tracnghiem_ketqua_chua_chon_${rong}.png`) }); }
      k(`T4 [${nhan}] không tràn ngang, không lỗi JS`, !(await tran(t)) && loi.length === 0, loi[0]);
    } finally { await ctx.close(); }
  }
  await trinh.close();
}
