#!/usr/bin/env node
// THỬ KH-SO-DIA-CHI — sổ địa chỉ (hợp đồng /api/kh v48, POS SO-DIA-CHI-1): Tài khoản › Thông tin cá nhân › Giao hàng có tối đa 5 địa chỉ có tên, một mặc định;
// Thanh toán › Giao tận nơi chọn địa chỉ đã lưu → báo phí { dia_chi_id } + tự điền ghi chú cho shipper; ghi chú máy (kh_ghi_chu_giao) lên sổ MỘT lần.
// Phần 1 thuần (mọi nơi); phần 2 Chromium + POS giả (KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA). Chạy: node cong_cu/thu_KHSODIACHI.js → "n đạt · m hỏng".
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

const MA = '7PH7VJ5Q+XW'; // mã thật (bảng chữ Plus Code không có Y — ví dụ 7PH7VJ5Q+XY của hợp đồng không hợp lệ)
const SO = [
  { id: 4, ten: 'Cơ quan', dia_chi: `${MA}, 45 Trần Duy Hưng, Hà Nội`, chu: '45 Trần Duy Hưng', phuong: null, ma_vi_tri: MA, ghi_chu: null, mac_dinh: false },
  { id: 2, ten: 'Nhà', dia_chi: '12 Láng Hạ, Phường Láng, Hà Nội', chu: '12 Láng Hạ', phuong: 'Phường Láng', ma_vi_tri: null, ghi_chu: 'Toà B tầng 5', mac_dinh: true },
  { id: null, ten: 'hỏng', dia_chi: 'x' }, { id: 7, ten: '  ', dia_chi: 'y' },
];

(async () => {
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  console.log('Phần 1 — hàm thuần, hợp đồng, danh mục, mã nguồn');
  const S = await nap('src/soDiaChi.js');
  k('P0 nạp được src/soDiaChi.js', !S.loiNap, S.loiNap);
  if (!S.loiNap) {
    const ds = S.docSo({ dia_chi_ds: SO });
    k('P1 docSo: bỏ dòng thiếu id / tên; đọc tên, chữ, vị trí, ghi chú, mặc định', ds.length === 2 && ds[0].ten === 'Cơ quan' && ds[0].ma === MA && ds[0].duong === '45 Trần Duy Hưng' && ds[1].ghiChu === 'Toà B tầng 5' && ds[1].macDinh === true, J(ds));
    k('P1 docSo: đọc thẳng trường phuong POS trả → mục Phường / Xã của App', ds[1].phuong && /Láng/.test(ds[1].phuong.ten), J(ds[1].phuong));
    const [x1, x2] = S.docSo({ dia_chi_ds: [{ id: 1, ten: 'A', dia_chi: '45 ngõ 10, Kim Liên, Hà Nội', chu: '45 ngõ 10, Kim Liên', phuong: null, ma_vi_tri: null, ghi_chu: null, mac_dinh: true },
      { id: 2, ten: 'B', dia_chi: '12 Láng Hạ, P. Lạ, Hà Nội', chu: '12 Láng Hạ', phuong: 'P. Lạ', ma_vi_tri: null, ghi_chu: null, mac_dinh: false }] });
    k('P1 không tách lại chuỗi ghép (soát vòng 1): chữ có tên phường nhưng phuong null → không lặp phường; tên phường App không nhận ra → vẫn hiện nguyên', S.chuDong(x1) === '45 ngõ 10, Kim Liên' && S.chuDong(x2) === '12 Láng Hạ, P. Lạ', J([S.chuDong(x1), S.chuDong(x2)]));
    k('P1 tachMaDuong (dùng chung Hồ sơ + sổ): dán mã vị trí vào ô chữ → tách thành vị trí', J(S.tachMaDuong(`${MA} 12 Láng Hạ`)) === J({ duong: '12 Láng Hạ', ma: MA }) && S.tachMaDuong('12 Láng Hạ').ma === '');
    k('P1 coSo: chỉ khi dia_chi_ds là mảng (POS cũ → ô một địa chỉ như trước)', S.coSo({ dia_chi_ds: [] }) && !S.coSo({ dia_chi: 'x' }) && !S.coSo(null));
    k('P1 diaChiMacDinh: dòng mac_dinh, không có thì dòng đầu, sổ trống null', S.diaChiMacDinh(ds).id === 2 && S.diaChiMacDinh([ds[0]]).id === 4 && S.diaChiMacDinh([]) === null);
    const t1 = S.thanDiaChi({ ten: '  Nhà ', duong: ' 12  Láng Hạ ', phuong: ds[1].phuong, ma: '', ghiChu: '  ', macDinh: false });
    k('P2 thanDiaChi: cắt khoảng trắng; ghi chú rỗng → null; không vị trí thì gửi phường; không mac_dinh khi không chọn', t1.ten === 'Nhà' && t1.chu === '12 Láng Hạ' && /Láng/.test(t1.phuong) && t1.ma_vi_tri === null && t1.ghi_chu === null && !('mac_dinh' in t1), J(t1));
    const t2 = S.thanDiaChi({ ten: 'CQ', duong: '', phuong: ds[1].phuong, ma: MA, ghiChu: 'Gọi trước', macDinh: true });
    k('P2 thanDiaChi: có vị trí → không gửi phường, chữ rỗng = null, mac_dinh: true khi chọn', t2.phuong === null && t2.chu === null && t2.ma_vi_tri === MA && t2.mac_dinh === true && t2.ghi_chu === 'Gọi trước', J(t2));
    k('P2 thanDiaChi: tên cắt 30, ghi chú cắt 200 (đúng trần hợp đồng v48)', S.thanDiaChi({ ten: 'a'.repeat(40), duong: '12345', ma: '', ghiChu: 'b'.repeat(250) }).ten.length === 30 && S.thanDiaChi({ ten: 'a', duong: '12345', ma: '', ghiChu: 'b'.repeat(250) }).ghi_chu.length === 200);
    k('P3 kiemDiaChi: có vị trí, không chữ → hợp lệ (v48 bỏ chặn chữ ngắn khi có vị trí)', S.kiemDiaChi({ ten: 'CQ', duong: '', ma: MA }) === '');
    k('P3 kiemDiaChi: không vị trí, chữ < 5 → "duong"; tên trống → "ten"', S.kiemDiaChi({ ten: 'Nhà', duong: '12 L', ma: '' }) === 'duong' && S.kiemDiaChi({ ten: ' ', duong: '12 Láng Hạ', ma: '' }) === 'ten');
    k('P4 docKetQuaSo: trả { dia_chi_ds, dia_chi }; sai dạng → null', J(S.docKetQuaSo({ success: true, dia_chi_ds: [], dia_chi: null })) === J({ dia_chi_ds: [], dia_chi: null }) && S.docKetQuaSo({ success: true }) === null);
    k('P4 chuDong: chữ + phường, không mã, không tỉnh; chỉ vị trí → ""', S.chuDong(ds[1]).startsWith('12 Láng Hạ, Phường Láng') && !/Hà Nội/.test(S.chuDong(ds[1])) && S.chuDong({ duong: '', phuong: null, ma: MA }) === '');
  }
  // api.js: ba cửa ghi đúng phương thức + đường
  const goi = [];
  globalThis.fetch = async (url, o) => { goi.push([o.method, String(url).replace(/^.*\/api\/kh/, ''), o.body ? JSON.parse(o.body) : null]); return { ok: true, status: 200, json: async () => ({ success: true, dia_chi_ds: [], dia_chi: null }) }; };
  const A = await nap('src/api.js');
  if (A.loiNap || !A.themDiaChi) k('P5 api.js có themDiaChi / suaDiaChi / xoaDiaChi', false, A.loiNap || 'thiếu hàm');
  else {
    await A.themDiaChi({ ten: 'Nhà', chu: '12 Láng Hạ' }); await A.suaDiaChi(5, { mac_dinh: true }); await A.xoaDiaChi(5);
    k('P5 api: POST /toi/dia-chi · PUT /toi/dia-chi/5 · DELETE /toi/dia-chi/5 (đúng hợp đồng v48)', J(goi.map((g) => [g[0], g[1]])) === J([['POST', '/toi/dia-chi'], ['PUT', '/toi/dia-chi/5'], ['DELETE', '/toi/dia-chi/5']]) && J(goi[1][2]) === J({ mac_dinh: true }), J(goi));
  }
  const hd = docTho('thiet_ke/HOP_DONG_API_KH.md');
  k('P6 bản chép v48 còn nguyên; thiet_ke/HOP_DONG_API_KH.md PHIEN_BAN ≥ 56 (bản mới nhất — luật KH-HD57), còn Ghi chú v48', /^PHIEN_BAN: 48$/m.test(docTho('viec/KH-SO-DIA-CHI/hop_dong_v48.md')) && +((/^PHIEN_BAN: (\d+)$/m.exec(hd || '') || [])[1]) >= 56 && /Ghi chú v48/.test(hd));
  const C = await nap('src/kiemKhop/canTuPos.js');
  const m = (x) => (C.CAN_TU_POS || []).find((y) => y.ma === x) || {};
  k('P6 kiểm khớp: GET /toi đòi dia_chi_ds[] + ba cửa ghi có trong danh sách', (m('toi_so_dia_chi').truong || []).includes('khach.dia_chi_ds[].mac_dinh') && m('them_dia_chi').cua === 'POST /toi/dia-chi' && m('sua_dia_chi').cua === 'PUT /toi/dia-chi/:id' && m('xoa_dia_chi').cua === 'DELETE /toi/dia-chi/:id');
  const ND = await nap('src/noiDung/nd.js'), IDX = await nap('src/noiDung/nd/index.js');
  const DM = Object.fromEntries(((IDX && IDX.DANH_MUC) || []).map((x) => [x.khoa, x]));
  const moi = ['hs.so.macDinh', 'hs.so.datMacDinh', 'hs.so.sua', 'hs.so.bo', 'hs.so.boHoi', 'hs.so.boCo', 'hs.so.huy', 'hs.so.them', 'hs.so.day', 'hs.so.trong', 'hs.so.ten', 'hs.so.tenGoiY', 'hs.so.ten.goiY', 'hs.so.moiMacDinh', 'hs.so.loi.ten', 'hs.so.loi.duong', 'hs.so.daXoa', 'hs.so.goiY', 'gh.so'];
  const thieu = moi.filter((x) => !DM[x] || DM[x].khoaBoi);
  k('P7 mọi chữ mới của sổ là mục SỬA ĐƯỢC ở /admin (danh mục nội dung)', thieu.length === 0, thieu.join(', '));
  k('P7 tên gợi ý Nhà · Cơ quan · Khác là danh sách sửa được', J((DM['hs.so.tenGoiY'] || {}).macDinh) === J([{ ten: 'Nhà' }, { ten: 'Cơ quan' }, { ten: 'Khác' }]));
  k('P7 ô ghi chú dùng ĐÚNG chữ dùng chung với quầy (bảng "Từ dùng chung" v48)', (DM['gh.ghiChu'] || {}).macDinh === 'Ghi chú cho shipper' && (DM['hs.dc.ghiChu.goiY'] || {}).macDinh === 'VD: Toà B tầng 5, gọi trước khi tới' && (DM['gh.ghiChu.goiY'] || {}).macDinh === 'VD: Toà B tầng 5, gọi trước khi tới' && (DM['gh.da'] || {}).macDinh === 'Đã xác định được vị trí giao hàng' && (DM['gh.banDo'] || {}).macDinh === 'Xem vị trí trên bản đồ ›');
  k('P7 kiemDanhMuc sạch', !!ND.kiemDanhMuc && ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, ND.kiemDanhMuc ? ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 3).join(' | ') : '');
  const DK = await nap('src/duLieuKhach.js'), LM = await nap('src/luuMay.js');
  if (DK.loiNap || LM.loiNap) k('P10 nạp duLieuKhach / luuMay', false, DK.loiNap || LM.loiNap);
  else {
    let ghiKho = null; const cua = { kho: { lay: () => ({ dl: { khach: { sdt: '0909123456', ten: 'Linh' } } }), dat: (x) => { ghiKho = x; } }, lay() {} };
    DK.gopToi(cua, { dia_chi_ds: [{ id: 9 }], dia_chi: 'x', sdt: '0912000111' });
    const khac = ghiKho; DK.gopToi(cua, { dia_chi_ds: [{ id: 9 }], dia_chi: 'x', sdt: '0909123456' });
    k('P10 sổ trả về muộn của khách KHÁC (sdt kèm theo) không gộp vào hồ sơ khách đang giữ máy; cùng khách thì gộp', khac === null && ghiKho && ghiKho.dl.khach.dia_chi_ds[0].id === 9 && ghiKho.dl.khach.ten === 'Linh');
  }
  const KH = await nap('src/kehoach.js');
  k('P9 văn khấn lấy địa chỉ tài khoản: bỏ mã vị trí ĐẦU (v48 dia_chi = chuỗi ghép mã đầu)', !KH.loiNap && KH.thongTinVk({}, { dia_chi: `${MA}, 12 Láng Hạ, Hà Nội` }).dc === '12 Láng Hạ, Hà Nội', KH.loiNap || J(KH.thongTinVk && KH.thongTinVk({}, { dia_chi: `${MA}, 12 Láng Hạ, Hà Nội` })));
  const hs = boCT(docTho('src/pages/HoSo.jsx')), kg = boCT(docTho('src/components/KhoiGiao.jsx')), sd = boCT(docTho('src/components/SoDiaChi.jsx'));
  k('P8 Hồ sơ: POS có sổ → SoDiaChi; POS cũ → ô một địa chỉ cũ', /coSo\(ho\) \? <SoDiaChi ho=\{ho\} doi=\{doi\} \/> : <DiaChi ho=\{ho\} doi=\{doi\} \/>/.test(hs));
  k('P8 Thanh toán: địa chỉ trong sổ báo phí bằng { dia_chi_id } (POS đọc sổ — App không gửi chữ)', /baoPhiGiao\(\{ dia_chi_id: id \}\)/.test(kg) && /if \(k === 'duong' \|\| k === 'phuong'\) datSoId\(null\)/.test(kg));
  k('P8 ghi chú máy lên sổ MỘT lần bằng PUT địa chỉ mặc định { ghi_chu } rồi bỏ bản máy', /suaDiaChi\(md\.id, \{ ghi_chu: gc \}\)/.test(sd) && /luuGhiChuGiao\(''\)/.test(sd) && /chuyenGhiChuMay\(kh,/.test(kg));
  k('P8 không viết thẳng chữ khách thấy trong SoDiaChi.jsx (chữ qua nd / Chu)', !/>[^<{}\n]*[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹ][^<{}\n]*</i.test(sd));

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
  const SDT = '0912000111'; // khách Nam: không có bảng Quà chào mừng che màn
  const LM = await nap('src/luuMay.js'); const CHU = LM.dauVet(SDT); // kh_chu của khách: dữ liệu máy là CỦA khách này (luuMay.doiKhach không xoá)
  async function mo({ rong = 390, so = true, may = {}, gio = false } = {}) {
    const pos = PG.taoPos(); pos.tinh.soDiaChi = so;
    const tok = pos.capToken(SDT);
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(({ t, may, gio, chu }) => {
      if (sessionStorage.getItem('gieo')) return; sessionStorage.setItem('gieo', '1');
      localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); localStorage.setItem('kh_token', t); localStorage.setItem('kh_chu', chu);
      for (const [x, v] of Object.entries(may)) localStorage.setItem(x, v);
      if (gio) localStorage.setItem('kh_gio', JSON.stringify([{ ma: 'TLB', so_luong: 1, ghi_chu: '' }]));
    }, { t: tok, may, gio, chu: CHU });
    await PG.ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    return { pos, ctx, t, loi, ghi: () => pos.goi.filter((g) => /^\/toi\/dia-chi/.test(g.duong)).map((g) => [g.pt, g.duong, g.than]) };
  }
  const doi = async (f, ms = 6000) => { const h = Date.now() + ms; while (Date.now() < h) { if (await f()) return true; await new Promise((r) => setTimeout(r, 60)); } return false; };
  const ten = (t) => t.locator('.so-dong .so-dau b').allInnerTexts();
  const luuBang = async (t) => { await t.locator('.so-bang .hq-b').click(); };

  // ── Hồ sơ ──
  for (const rong of [360, 390, 430]) {
    const { ctx, t, loi, ghi, pos } = await mo({ rong });
    try {
      await t.goto(PG.URL0 + '/taikhoan/thongtin'); await t.locator('.so-dc').waitFor();
      k(`B1 [${rong}] sổ trống: câu "Chưa có địa chỉ…" + nút Thêm; không còn ô một địa chỉ cũ`, (await t.locator('.so-dc .so-trong').count()) === 1 && (await t.locator('.so-them').count()) === 1 && (await t.locator('#dia-chi-toi').count()) === 0);
      await t.locator('.so-them').click(); await t.locator('.so-bang').waitFor();
      await luuBang(t);
      k(`B8 [${rong}] thiếu tên → báo, KHÔNG gửi POS`, (await t.locator('[data-nd="hs.so.loi.ten"]').count()) === 1 && ghi().length === 0);
      await t.locator('.so-ten-goi-y .gh-chip', { hasText: 'Nhà' }).click();
      await t.locator('#so-duong').fill('12 Láng Hạ'); await t.locator('#so-ghi-chu').fill('Toà B tầng 5');
      if (luu) { fs.mkdirSync(luu, { recursive: true }); await t.locator('.so-bang').scrollIntoViewIfNeeded(); await t.screenshot({ path: path.join(luu, `hoso_so_them_${rong}.png`) }); }
      await luuBang(t); await doi(async () => (await t.locator('.so-bang').count()) === 0);
      const g1 = ghi()[0] || [];
      k(`B2 [${rong}] Thêm "Nhà": POST /toi/dia-chi { ten, chu, ghi_chu } (địa chỉ đầu tiên — mac_dinh từ ô tích bật sẵn)`, g1[0] === 'POST' && g1[2].ten === 'Nhà' && g1[2].chu === '12 Láng Hạ' && g1[2].ghi_chu === 'Toà B tầng 5' && g1[2].ma_vi_tri === null, J(g1));
      k(`B2 [${rong}] danh sách hiện Nhà + nhãn Mặc định + chữ + ghi chú; báo đã lưu`, J(await ten(t)) === J(['Nhà']) && (await t.locator('.so-nhan').count()) === 1 && /12 Láng Hạ/.test(await t.locator('.so-chu').innerText()) && (await t.locator('.so-ghi-chu').innerText()) === 'Toà B tầng 5' && (await t.locator('.save-ok').count()) === 1);
      if (rong === 390) {
        await t.locator('.so-them').click(); await t.locator('.so-bang').waitFor();
        await t.locator('.so-ten-goi-y .gh-chip', { hasText: 'Cơ quan' }).click(); await t.locator('#so-duong').fill('45 Trần Duy Hưng');
        await t.locator('.so-bang .so-mac-dinh input').check(); await luuBang(t); await doi(async () => (await t.locator('.so-bang').count()) === 0);
        k('B3 thêm "Cơ quan" + tích mặc định → mac_dinh: true; Cơ quan đứng đầu, mang nhãn Mặc định', (ghi()[1] || [])[2] && ghi()[1][2].mac_dinh === true && J(await ten(t)) === J(['Cơ quan', 'Nhà']) && (await t.locator('.so-dong').first().locator('.so-nhan').count()) === 1, J(ghi()[1]));
        if (luu) { fs.mkdirSync(luu, { recursive: true }); await t.locator('.so-dc').scrollIntoViewIfNeeded(); await t.screenshot({ path: path.join(luu, `hoso_so_${rong}.png`) }); }
        await t.locator('.so-dong').nth(1).locator('[data-nd="hs.so.datMacDinh"]').click(); await doi(async () => J(await ten(t)) === J(['Nhà', 'Cơ quan']));
        const g3 = ghi()[2] || [];
        k('B4 "Đặt làm mặc định" trên Nhà → PUT /toi/dia-chi/<id> { mac_dinh: true }; Nhà lên đầu', g3[0] === 'PUT' && J(g3[2]) === J({ mac_dinh: true }) && J(await ten(t)) === J(['Nhà', 'Cơ quan']), J(g3));
        await t.locator('.so-dong').first().locator('[data-nd="hs.so.sua"]').click(); await t.locator('.so-bang').waitFor();
        k('B5 Sửa: bảng điền sẵn tên / chữ / ghi chú của địa chỉ; ô tích mặc định ẩn với địa chỉ đang mặc định', (await t.locator('#so-ten').inputValue()) === 'Nhà' && (await t.locator('#so-duong').inputValue()) === '12 Láng Hạ' && (await t.locator('#so-ghi-chu').inputValue()) === 'Toà B tầng 5' && (await t.locator('.so-bang .so-mac-dinh').count()) === 0);
        if (luu) await t.screenshot({ path: path.join(luu, `hoso_so_sua_${rong}.png`) });
        await t.locator('#so-ghi-chu').fill('Gọi trước khi tới'); await luuBang(t); await doi(async () => (await t.locator('.so-bang').count()) === 0);
        const g4 = ghi()[3] || [];
        k('B5 Sửa chỉ ghi chú → PUT gửi ĐÚNG khoá đã đổi { ghi_chu }', g4[0] === 'PUT' && J(g4[2]) === J({ ghi_chu: 'Gọi trước khi tới' }), J(g4));
        await t.locator('.so-dong').nth(1).locator('[data-nd="hs.so.bo"]').click();
        k('B6 Xoá hỏi lại trước ("Xoá địa chỉ "Cơ quan"?"), chưa gửi gì', /Cơ quan/.test(await t.locator('.so-hoi').innerText()) && ghi().length === 4);
        await t.locator('.so-hoi .so-xoa-co').click(); await doi(async () => (await t.locator('.so-dong').count()) === 1);
        k('B6 xác nhận → DELETE /toi/dia-chi/<id>; còn Nhà', (ghi()[4] || [])[0] === 'DELETE' && J(await ten(t)) === J(['Nhà']));
        for (const x of ['A', 'B', 'C', 'D']) pos.themSo(SDT, { ten: `Khác ${x}`, chu: `${x} 99 Phố Huế` });
        await t.reload(); await t.locator('.so-dong').nth(4).waitFor();
        k('B7 sổ đủ 5 → ẩn nút Thêm, hiện "Sổ đã đủ 5 địa chỉ…"', (await t.locator('.so-them').count()) === 0 && (await t.locator('[data-nd="hs.so.day"]').count()) === 1);
        pos.khach.get(SDT).so.pop(); await t.reload(); await t.locator('.so-them').waitFor();
        await t.locator('.so-them').click(); await t.locator('.so-bang').waitFor(); await t.locator('#so-ten').fill('Nhà mẹ');
        await t.locator('#so-duong').fill(`${MA} 8 Phố Huế`); await t.waitForTimeout(100);
        k('B11 dán mã vị trí vào ô chữ (KH-GIAO-TK-1 giữ ở sổ) → ô xanh "Đã xác định…", ô chữ còn phần chữ, không hiện mã', (await t.locator('.so-bang .gh-da').count()) === 1 && (await t.locator('#so-duong').inputValue()) === '8 Phố Huế' && !(await t.locator('.so-bang').innerText()).includes(MA));
        const n = ghi().length; await luuBang(t); await doi(async () => ghi().length > n);
        k('B11 Lưu → POST { ma_vi_tri: mã, chu: phần chữ } (mã không lọt vào chữ)', (ghi()[n] || [])[2] && ghi()[n][2].ma_vi_tri === MA && ghi()[n][2].chu === '8 Phố Huế', J(ghi()[n]));
        const xoaId = pos.khach.get(SDT).so.find((x) => x.ten === 'Khác A').id; pos.khach.get(SDT).so = pos.khach.get(SDT).so.filter((x) => x.id !== xoaId); // quầy xoá mất địa chỉ
        await t.locator('.so-dong', { hasText: 'Khác A' }).locator('[data-nd="hs.so.datMacDinh"]').click();
        await doi(async () => (await t.locator('.so-dong', { hasText: 'Khác A' }).count()) === 0);
        k('B12 địa chỉ đã bị xoá ở nơi khác → POS 404 DIA_CHI_KHONG_CO: báo lời POS và lấy lại sổ (dòng đó biến mất)', (await t.locator('.so-dong', { hasText: 'Khác A' }).count()) === 0 && (await t.locator('.so-dc .nt-state').count()) === 1);
        await t.locator('.so-dong', { hasText: 'Khác B' }).locator('[data-nd="hs.so.sua"]').click(); await t.locator('.so-bang').waitFor();
        pos.khach.get(SDT).so = pos.khach.get(SDT).so.filter((x) => x.ten !== 'Khác B'); // quầy xoá đúng địa chỉ đang sửa
        await t.locator('#so-ghi-chu').fill('x'); await luuBang(t); await doi(async () => (await t.locator('.so-dong', { hasText: 'Khác B' }).count()) === 0 && (await t.locator('.so-dc .nt-state').count()) === 1);
        k('B13 đang sửa mà địa chỉ bị xoá ở nơi khác → bảng đóng, vẫn có câu báo + nút Thêm + nút Sửa của dòng khác (không kẹt — soát vòng 2)', (await t.locator('.so-bang').count()) === 0 && (await t.locator('.so-dc .nt-state').count()) === 1 && (await t.locator('.so-them').count()) === 1 && (await t.locator('[data-nd="hs.so.sua"]').count()) >= 1, J([await t.locator('.so-bang').count(), await t.locator('.so-dc .nt-state').count(), await t.locator('.so-them').count(), await t.locator('[data-nd="hs.so.sua"]').count(), await ten(t)]));
      }
    } catch (e) { k(`[${rong}] Hồ sơ chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${rong}] không tràn ngang, trang không báo lỗi JS`, !(await t.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth).catch(() => true)) && loi.length === 0, loi[0]);
    await ctx.close();
  }
  { // B9 ghi chú máy (trước khi có sổ) lên địa chỉ mặc định MỘT lần
    const { ctx, t, ghi, pos } = await mo({ may: { kh_ghi_chu_giao: JSON.stringify('Để ở bảo vệ') } });
    pos.themSo(SDT, { ten: 'Nhà', chu: '12 Láng Hạ' });
    try {
      await t.goto(PG.URL0 + '/taikhoan/thongtin'); await t.locator('.so-dong').waitFor();
      await doi(async () => ghi().length > 0 && (await t.locator('.so-ghi-chu').count()) === 1);
      const g = ghi();
      k('B9 ghi chú máy → PUT /toi/dia-chi/<id mặc định> { ghi_chu } MỘT lần; sổ hiện ghi chú; bản máy bỏ', g.length === 1 && g[0][0] === 'PUT' && J(g[0][2]) === J({ ghi_chu: 'Để ở bảo vệ' }) && (await t.locator('.so-ghi-chu').innerText()) === 'Để ở bảo vệ' && (await t.evaluate(() => localStorage.getItem('kh_ghi_chu_giao'))) === null, J(g));
      await t.reload(); await t.locator('.so-dong').waitFor(); await t.waitForTimeout(400);
      k('B9 mở lại → không gửi lần hai', ghi().length === 1);
    } catch (e) { k('B9 chạy hết luồng', false, String(e && e.message).split('\n')[0]); }
    await ctx.close();
  }
  { // B10 POS cũ (chưa có sổ) → ô một địa chỉ như trước
    const { ctx, t } = await mo({ so: false });
    try {
      await t.goto(PG.URL0 + '/taikhoan/thongtin'); await t.locator('#dia-chi-toi').waitFor();
      k('B10 POS chưa có sổ (trước v48) → vẫn ô một địa chỉ cũ, không có sổ', (await t.locator('.so-dc').count()) === 0);
    } catch (e) { k('B10 chạy hết luồng', false, String(e && e.message).split('\n')[0]); }
    await ctx.close();
  }

  // ── Thanh toán › Giao tận nơi ──
  for (const rong of [360, 390, 430, 1440]) {
    const { ctx, t, loi, pos } = await mo({ rong, gio: true });
    const idNha = pos.themSo(SDT, { ten: 'Nhà', chu: '12 Láng Hạ', ghi_chu: 'Toà B tầng 5' });
    const idCq = pos.themSo(SDT, { ten: 'Cơ quan', chu: null, ma_vi_tri: MA, ghi_chu: 'Gọi trước' });
    const bp = () => pos.goi.filter((g) => g.duong === '/giao/bao-phi').map((g) => g.than);
    try {
      await t.goto(PG.URL0 + '/thanhtoan'); await t.locator('#checkout .mode-opt', { hasText: 'Giao tận nơi' }).click(); await t.locator('.gh-khoi').waitFor();
      await doi(async () => (await t.locator('.gh-so .gh-chip').count()) === 2);
      k(`C1 [${rong}] hàng "Địa chỉ đã lưu" có 2 địa chỉ; Nhà (mặc định) chọn sẵn; ô chữ + ghi chú điền theo Nhà; không hiện 3 địa chỉ đã giao trên máy`,
        (await t.locator('.gh-so .gh-chip.on').innerText()).startsWith('Nhà') && (await t.locator('.gh-dia-chi').inputValue()) === '12 Láng Hạ' && (await t.locator('.gh-ghi-chu').inputValue()) === 'Toà B tầng 5' && (await t.locator('.gh-chip:not(.gh-so .gh-chip)').count()) === 0);
      if (luu) { await t.locator('.gh-khoi').scrollIntoViewIfNeeded(); await t.screenshot({ path: path.join(luu, `thanhtoan_so_${rong}.png`) }); }
      await t.locator('.gh-tinh').click(); await doi(async () => bp().length === 1);
      k(`C2 [${rong}] Tính phí với địa chỉ trong sổ → bao-phi { dia_chi_id } (không gửi chữ)`, J(bp()[0]) === J({ dia_chi_id: idNha }), J(bp()));
      await t.locator('.gh-so .gh-chip', { hasText: 'Cơ quan' }).click(); await t.waitForTimeout(150);
      k(`C3 [${rong}] chạm Cơ quan: ô xanh "Đã xác định được vị trí giao hàng", không mã Plus Code, ghi chú đổi theo Cơ quan, giá cũ bỏ`,
        (await t.locator('.gh-khoi .gh-da').innerText()).includes('Đã xác định được vị trí giao hàng') && !(await t.locator('.gh-khoi').innerText()).includes(MA) && (await t.locator('.gh-ghi-chu').inputValue()) === 'Gọi trước' && (await t.locator('.gh-phi').count()) === 0);
      await t.locator('.gh-tinh').click(); await doi(async () => bp().length === 2);
      k(`C3 [${rong}] Tính phí → { dia_chi_id: Cơ quan }`, J(bp()[1]) === J({ dia_chi_id: idCq }), J(bp()));
      await t.locator('.gh-so .gh-chip', { hasText: 'Nhà' }).click(); await t.locator('.gh-dia-chi').fill('12 Láng Hạ, ngõ 3'); await t.waitForTimeout(100);
      k(`C4 [${rong}] khách sửa ô chữ → bỏ chọn địa chỉ sổ`, (await t.locator('.gh-so .gh-chip.on').count()) === 0);
      await t.locator('.gh-tinh').click(); await doi(async () => bp().length === 3, 3000);
      if (bp().length < 3) { await t.locator('.gh-tinh').click(); await doi(async () => bp().length === 3); } // nhắc thiếu số nhà một lần (B5 cũ) — bấm lần nữa vẫn tính
      k(`C4 [${rong}] Tính phí sau khi sửa → gửi chữ { dia_chi } như cũ`, bp()[2] && typeof bp()[2].dia_chi === 'string' && bp()[2].dia_chi.includes('12 Láng Hạ, ngõ 3') && !('dia_chi_id' in bp()[2]), J(bp()[2]));
      if (rong === 390) {
        pos.khach.get(SDT).so = pos.khach.get(SDT).so.filter((x) => x.id !== idCq); // quầy xoá "Cơ quan" khi khách đang ở Thanh toán
        await t.locator('.gh-so .gh-chip', { hasText: 'Cơ quan' }).click(); await t.locator('.gh-tinh').click(); await doi(async () => bp().length === 4);
        await doi(async () => (await t.locator('.gh-so .gh-chip', { hasText: 'Cơ quan' }).count()) === 0);
        k('C6 địa chỉ đã bị xoá → POS 404 DIA_CHI_KHONG_CO: báo lỗi, chip đó biến khỏi hàng (không gửi lại cùng id)', (await t.locator('.gh-so .gh-chip', { hasText: 'Cơ quan' }).count()) === 0 && (await t.locator('.gh-loi').count()) >= 1 && bp().filter((x) => x.dia_chi_id === idCq).length === 2);
      }
    } catch (e) { k(`[${rong}] Thanh toán chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${rong}] Thanh toán: trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  { // C5 ghi chú máy + mặc định chưa có ghi chú → Thanh toán điền ghi chú máy vào ô, gửi lên sổ MỘT lần (soát vòng 1: trước đây ô thành trống)
    const { ctx, t, pos } = await mo({ gio: true, may: { kh_ghi_chu_giao: JSON.stringify('Để ở bảo vệ') } });
    pos.themSo(SDT, { ten: 'Nhà', chu: '12 Láng Hạ' }); pos.themSo(SDT, { ten: 'Cơ quan', chu: '45 Trần Duy Hưng' });
    try {
      await t.goto(PG.URL0 + '/thanhtoan'); await t.locator('#checkout .mode-opt', { hasText: 'Giao tận nơi' }).click(); await t.locator('.gh-so .gh-chip.on').waitFor();
      await doi(async () => pos.goi.some((g) => g.pt === 'PUT' && /^\/toi\/dia-chi\//.test(g.duong)));
      const put = pos.goi.filter((g) => g.pt === 'PUT' && /^\/toi\/dia-chi\//.test(g.duong));
      k('C5 ô "Ghi chú cho shipper" = ghi chú máy; PUT { ghi_chu } một lần; bản máy bỏ', (await t.locator('.gh-ghi-chu').inputValue()) === 'Để ở bảo vệ' && put.length === 1 && J(put[0].than) === J({ ghi_chu: 'Để ở bảo vệ' }) && (await t.evaluate(() => localStorage.getItem('kh_ghi_chu_giao'))) === null, J(put));
      await t.locator('.gh-so .gh-chip', { hasText: 'Cơ quan' }).click(); await t.locator('.gh-so .gh-chip', { hasText: 'Nhà' }).click(); await t.waitForTimeout(100);
      k('C7 chạm sang địa chỉ khác rồi chạm lại Nhà → ô ghi chú vẫn là ghi chú vừa chuyển lên (soát vòng 2)', (await t.locator('.gh-ghi-chu').inputValue()) === 'Để ở bảo vệ');
    } catch (e) { k('C5 chạy hết luồng', false, String(e && e.message).split('\n')[0]); }
    await ctx.close();
  }
  await trinh.close();
}
