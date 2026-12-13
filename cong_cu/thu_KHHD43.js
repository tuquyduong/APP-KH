#!/usr/bin/env node
// THỬ KH-HD-43 — ảnh nhóm / ô cố định / thẻ hạng / gói nạp / quà + thông tin quán (GET /quan) lấy từ POS (hẹn hợp đồng v43, việc POS ANH-APP-1 — chưa gộp).
// Phần 1 (luôn chạy): hàm thuần (menuLoc, theHoiVien, lienHe), đọc nguồn, danh mục, POS giả. Phần 2 (Chromium, POS giả viec/KH-THU-TONG-1/pos_gia.js —
// công tắc tinh.anhV43 / tinh.v42): App thật 390 × 844 (+ 360, 430 cho thẻ / Menu). KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng).
// Chạy: node cong_cu/thu_KHHD43.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const thu = async (ten, f) => { try { const [dung, them] = [].concat(await f()); k(ten, !!dung, them); } catch (e) { k(ten, false, String(e && e.message).split('\n')[0]); } };
const J = (x) => JSON.stringify(x);
const tong = () => { console.log(`  (chạy hết ${Math.round(process.uptime())} giây — bộ kiểm cắt ở 120 giây)`); console.log(`\n${dat} đạt · ${hong} hỏng`); process.exit(hong ? 1 : 0); };
const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');

let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }
const SDT = '0909123456';
const POS = 'https://pos.vn/';
const A = (t) => `/api/pos/anh-app/${t}/v1`;

(async () => {
  console.log('Phần 1 — hàm thuần, nguồn, danh mục, POS giả');
  const L = await nap('src/menuLoc.js');
  const TH = await nap('src/theHoiVien.js');
  const LH = await nap('src/noiDung/lienHe.js');
  const ND = await nap('src/noiDung/nd.js');
  const DM = await nap('src/noiDung/nd/index.js');
  const MN = await nap('src/noiDung/manNhom.js');
  const CT = await nap('src/kiemKhop/canTuPos.js');

  // ── A1 / A2: ảnh nhóm + ô cố định ──
  const DL = {
    data: [{ ma: 'a', nhom: 'tra', nhom_thu_tu: 1 }],
    nhom_ds: [{ ma: 'tra', ten: 'Trà', anh: A('tra'), thu_tu: 5 }, { ma: 'ep', ten: 'Ép', anh: null, thu_tu: 2 }, { ma: 'cf', ten: 'Cà phê', anh: 'http://x.vn/a.png', thu_tu: 3 },
      { ma: 'tra', ten: 'Trà 2', anh: A('khac'), thu_tu: 0 }, { ma: 'topping', ten: 'Topping', anh: A('top'), thu_tu: 9 }, { ma: 'lo', anh: '//x.vn/a', thu_tu: 'x' }],
    o_co_dinh: { tat_ca: A('tat'), nap: null, the: '\\a' },
  };
  await thu('A1 anhNhomPos: ảnh nhóm theo `ma` ghép gốc POS; null / sai dạng (http…, //…) → ""; mã trùng giữ dòng đầu; nhóm topping có ảnh', () => {
    const r = L.anhNhomPos(DL, POS);
    return [r.nhom.get('tra') === `https://pos.vn${A('tra')}` && r.nhom.get('ep') === '' && r.nhom.get('cf') === '' && r.nhom.get('lo') === '' && r.nhom.get('topping') === `https://pos.vn${A('top')}`,
      J([...r.nhom])];
  });
  await thu('A1 anhNhomPos: `thu_tu` số hữu hạn theo mã (dòng đầu thắng; "x" bỏ)', () => {
    const r = L.anhNhomPos(DL, POS);
    return [r.thuTu.get('tra') === 5 && r.thuTu.get('ep') === 2 && !r.thuTu.has('lo'), J([...r.thuTu])];
  });
  await thu('A2 anhNhomPos: o_co_dinh tat_ca có ảnh; nap null → ""; the sai dạng → ""', () => {
    const r = L.anhNhomPos(DL, POS);
    return [r.tatCa === `https://pos.vn${A('tat')}` && r.nap === '' && r.the === '', J(r)];
  });
  await thu('A1/A2/K5 POS cũ (không nhom_ds / o_co_dinh) hoặc chưa có menu → không ảnh nào (y như hôm nay)', () => {
    const a = L.anhNhomPos({ data: [] }, POS), b = L.anhNhomPos(null, POS), c = L.anhNhomPos({ nhom_ds: 'x', o_co_dinh: 5 }, POS);
    return [[a, b, c].every((r) => r.nhom.size === 0 && r.thuTu.size === 0 && r.tatCa === '' && r.nap === '' && r.the === ''), J(a)];
  });
  await thu('A1 thứ tự nhóm: `nhom_thu_tu` của món THẮNG; món thiếu số mới lấy nhom_ds[].thu_tu; không bảng → như cũ (9999 cuối)', () => {
    const M = (ma, nhom, tt) => ({ ma, nhom, nhom_ten: nhom, ...(tt === undefined ? {} : { nhom_thu_tu: tt }) });
    const ds = [M('1', 'tra', 3), M('2', 'ep'), M('3', 'cf', 1)];
    const bang = new Map([['ep', 0], ['tra', 0]]);
    const co = L.nhomTheoTen(ds, bang).map((g) => g[2]).join(), khong = L.nhomTheoTen(ds).map((g) => g[2]).join();
    return [co === 'ep,cf,tra' && khong === 'cf,tra,ep' && L.thuTuNhom(M('x', 'ep'), bang) === 0 && L.thuTuNhom(M('x', 'tra', 3), bang) === 3 && L.thuTuNhom(M('x', 'zz'), bang) === 9999, `${co} | ${khong}`];
  });
  await thu('A4 anhTheoMa: ảnh bản ghi POS theo mã (gói `ma`, quà `id`); thiếu / null / sai dạng → ""', () => {
    const ds = [{ ma: 1, anh: A('g1') }, { ma: 2, anh: null }, { id: 'q', anh: A('q') }];
    return [L.anhTheoMa(ds, 'ma', 1, POS) === `https://pos.vn${A('g1')}` && L.anhTheoMa(ds, 'ma', 2, POS) === '' && L.anhTheoMa(ds, 'id', 'q', POS) === `https://pos.vn${A('q')}`
      && L.anhTheoMa(ds, 'ma', 9, POS) === '' && L.anhTheoMa(null, 'ma', 1, POS) === ''];
  });

  // ── A3: thẻ hạng ──
  await thu('A3 anhHang: `anh` của bản ghi /hang → theo id trong /hang → theo tên; không có → ""', () => {
    const ds = [{ id: 1, ten: 'Bạc', anh: A('bac') }, { id: 2, ten: 'Vàng', anh: null }, { id: 3, ten: 'Kim cương', anh: A('kc') }];
    const r = [TH.anhHang({ id: 1, ten: 'Bạc', anh: A('bac') }, null, POS), TH.anhHang({ id: 3, ten: 'x' }, ds, POS), TH.anhHang({ ten: ' Kim cương ' }, ds, POS),
      TH.anhHang({ id: 2, ten: 'Vàng' }, ds, POS), TH.anhHang({ ten: 'Lạ' }, ds, POS), TH.anhHang(null, ds, POS), TH.anhHang({ id: 1 }, null, POS)];
    return [J(r) === J([`https://pos.vn${A('bac')}`, `https://pos.vn${A('kc')}`, `https://pos.vn${A('kc')}`, '', '', '', '']), J(r)];
  });

  // ── A5: thông tin quán ──
  await thu('A5 docQuan: { dienThoai, diaChi, zalo, email } đã cắt; null / thiếu / không phải chữ → ""; không phải đối tượng → null', () => {
    const q = LH.docQuan({ ten: 'Q', dia_chi: ' 9 phố ', dien_thoai: '0900', zalo: null, email: 5 });
    return [J(q) === J({ dienThoai: '0900', diaChi: '9 phố', zalo: '', email: '', banDo: '', tenHoKd: '', soDkhkd: '', noiCapDkhkd: '', ngayCapDkhkd: '', maSoThue: '', nguoiDaiDien: '' }) && LH.docQuan(null) === null && LH.docQuan([1]) === null && LH.docQuan('x') === null, J(q)];
  });
  await thu('A5 LIEN_HE (v45 KH-HD-45): POS đã trả /quan → POS là nguồn duy nhất, trường trống / bỏ tích = KHÔNG hiện (không lấy /admin); POS chưa trả → /admin; coLienHe theo số POS', () => {
    LH.khoQuan.dat({ dienThoai: '0900 111', diaChi: '', zalo: '', email: 'q@x.vn' });
    const r = [LH.LIEN_HE.dienThoai, LH.LIEN_HE.diaChi, LH.LIEN_HE.email, LH.coLienHe(LH.LIEN_HE)];
    LH.khoQuan.dat(null);
    const s = [LH.LIEN_HE.dienThoai, LH.LIEN_HE.diaChi];
    return [r[0] === '0900 111' && r[1] === '' && r[2] === 'q@x.vn' && r[3] === true && s[0] === ND.nd('ht.dienThoai').trim() && s[1] === ND.nd('ht.diaChi').trim() && s[1] !== '', J([r, s])];
  });
  await thu('A5 tuPos: giá trị POS của từng cách liên hệ (khác rỗng = hàng lấy của POS, 🔒 ht.pos); POS chưa có → ""', () => {
    LH.khoQuan.dat({ dienThoai: '0900', diaChi: '', zalo: '', email: '' });
    const r = [LH.tuPos('dienThoai'), LH.tuPos('diaChi'), LH.tuPos('zalo')];
    LH.khoQuan.dat(null);
    return [J(r) === J(['0900', '', '']) && LH.tuPos('dienThoai') === '', J(r)];
  });
  await thu('A5 napQuan: về được → kho + lưu máy (kh_quan); lỗi mạng → GIỮ bản đang có, không ném; kho máy bị chặn → không vỡ', async () => {
    const m = new Map(), kho = { getItem: (x) => (m.has(x) ? m.get(x) : null), setItem: (x, v) => m.set(x, String(v)) };
    await LH.napQuan(() => Promise.resolve({ ten: 'Q', dia_chi: 'Phố A', dien_thoai: '0911', zalo: null, email: null }), () => kho);
    const sau1 = LH.khoQuan.lay(), luu = LH.docQuanLuu(() => kho);
    await LH.napQuan(() => Promise.reject(Object.assign(new Error('x'), { status: 0 })), () => kho);
    const sau2 = LH.khoQuan.lay();
    await LH.napQuan(() => Promise.resolve({ dien_thoai: '0922' }), () => { throw new Error('chặn'); });
    const sau3 = LH.khoQuan.lay();
    LH.khoQuan.dat(null);
    return [sau1 && sau1.dienThoai === '0911' && luu && luu.diaChi === 'Phố A' && [...m.keys()].join() === 'kh_quan' && sau2 === sau1 && sau3 && sau3.dienThoai === '0922', J([sau1, luu, sau3, [...m.keys()]])];
  });

  // ── Nguồn ──
  const api = boCT(docTho('src/api.js'));
  k("A5 api.js: layQuan = goi('GET', '/quan') và '/quan' trong CUA_CONG_KHAI (không gửi token); CUA_NGAM giữ nguyên",
    /export const layQuan = \(\) => goi\('GET', '\/quan'\)/.test(api) && /CUA_CONG_KHAI = \[[^\]]*'\/quan'/.test(api) && /CUA_NGAM = \['\/hang', '\/gio-vang', '\/gio-hoat-dong'\]/.test(api));
  const app = boCT(docTho('src/App.jsx')), lh = boCT(docTho('src/noiDung/lienHe.js'));
  k('A5 App.jsx đọc /quan khi mở App (napQuan) và vẽ lại khi về (dungQuan); lienHe.js là MỘT chỗ gộp POS + /admin', /napQuan\(\)/.test(app) && /dungQuan\(\)/.test(app) && /khoQuan/.test(lh) && /ngam\(/.test(lh));
  const hoTro = boCT(docTho('src/pages/HoTro.jsx')), tk = boCT(docTho('src/pages/TaiKhoan.jsx'));
  k('A5/A7 HoTro.jsx: hàng có giá trị POS (pos: tuPos(…)) gắn mục khoá ht.pos, không thì mục /admin (ndDau(h.so)); HoTro + TaiKhoan nghe dungQuan()', /h\.pos \? ndDau\('ht\.pos'\) : ndDau\(h\.so\)/.test(hoTro) && (hoTro.match(/pos: tuPos\('(dienThoai|zalo|email|diaChi)'\)/g) || []).length === 4 && /dungQuan\(\)/.test(hoTro) && /dungQuan\(\)/.test(tk));
  const menu = boCT(docTho('src/pages/Menu.jsx')), monO = boCT(docTho('src/components/MonO.jsx')), thv = boCT(docTho('src/components/TheHoiVien.jsx'));
  const vi = boCT(docTho('src/pages/ViTien.jsx')), dq = boCT(docTho('src/pages/DoiQua.jsx')), ud = boCT(docTho('src/components/TheHangLon.jsx')); // KH-UUDAI-GON: thẻ hạng lớn (truyền id hạng) chuyển từ UuDai.jsx sang TheHangLon.jsx (đầu Tài khoản)
  k('A1 MỘT hàm ảnh dùng chung: MonO.jsx xuất AnhPos + dungAnhPos; AnhMon đi qua AnhPos; Menu / Ví / Đổi quà dùng AnhPos, thẻ dùng dungAnhPos',
    /export function AnhPos\(/.test(monO) && /export function dungAnhPos\(/.test(monO) && /function AnhMon[\s\S]*?<AnhPos /.test(monO)
    && /<AnhPos /.test(menu) && /<AnhPos /.test(vi) && /<AnhPos /.test(dq) && /dungAnhPos\(/.test(thv) && /anhNhomPos\(/.test(menu));
  k('A3 TheHoiVien.jsx: ảnh thẻ (anhHang + lớp thv-anh / co-anh), data-nd the.thv.anh; thẻ hạng lớn (TheHangLon) truyền id hạng', /anhHang\(/.test(thv) && /thv-anh/.test(thv) && /co-anh/.test(thv) && /'the\.thv\.anh'/.test(thv) && /hang=\{\{ id: h\.id,/.test(ud));
  // KH-NAP-UUDAI: thẻ gói nạp của Menu (và Ưu đãi) chuyển vào khối dùng chung src/components/KhoiGoiNap.jsx
  const khoiNap = boCT(docTho('src/components/KhoiGoiNap.jsx'));
  k('A4 Ví + khối gói nạp dùng chung (Menu, Ưu đãi) đọc ảnh /goi-nap; Đổi quà đọc ảnh /qua — cùng anhTheoMa', /anhTheoMa\(/.test(vi) && /anhTheoMa\(/.test(khoiNap) && /<AnhPos /.test(khoiNap) && /<KhoiGoiNap /.test(menu) && /anhTheoMa\(/.test(dq));
  const css = docTho('src/giaoDien/anh_pos.css');
  k('A3 CSS ảnh POS ở tệp App thêm (anh_pos.css): ảnh thẻ object-fit cover phủ kín; không màu (K9); demo*.css không đổi', /\.thv-anh\{[^}]*object-fit:cover/.test(css.replace(/\s/g, '')) && !/#[0-9a-f]{3,8}\b|rgba?\(/i.test(css));

  // ── A6 ──
  const daHen = (/const DA_HEN_POS = \[([^\]]*)\]/.exec(docTho('kiem_tra_truoc_khi_giao.js')) || [])[1] || '';
  k("A6 DA_HEN_POS không còn 'GET /quan' (đã vào hợp đồng v43 — chat gộp 07.12)", !/'GET \/quan'/.test(daHen), daHen);
  const ds = (CT.CAN_TU_POS || []).filter((m) => m.viec_pos === 'ANH-APP-1');
  const coTr = (cua, t) => ds.some((m) => m.cua === cua && m.co === true && m.truong.includes(t));
  k('A6 canTuPos: mục ANH-APP-1 co:true (POS gộp v43) cho nhom_ds / o_co_dinh (/menu), /hang, /goi-nap, /qua `anh`, GET /quan (không token)',
    coTr('GET /menu', 'nhom_ds[].anh') && coTr('GET /menu', 'o_co_dinh.tat_ca') && coTr('GET /hang', 'data[].anh') && coTr('GET /goi-nap', 'data[].anh') && coTr('GET /qua', 'data[].anh')
    && ds.some((m) => m.cua === 'GET /quan' && m.co === true && m.token === false && m.truong.includes('dien_thoai')), J(ds.map((m) => m.ma)));
  k("A6 KiemKhop.jsx có hàm gọi 'GET /quan' (chat chỉ cần lật co khi POS gộp)", /'GET \/quan': layQuan/.test(docTho('src/pages/KiemKhop.jsx')));
  await thu('A6 POS giả: mặc định có trường v43 (ảnh null, /quan chỉ tên); anhV43 có ảnh + null; v42 bỏ trường, /quan 404', () => {
    const P = PG.taoPos(), q = new URLSearchParams(), g = (d) => P.traLoiKh('GET', d, q, undefined, '');
    const a = g('/menu').o, b = g('/quan');
    P.tinh.anhV43 = true; const c = g('/menu').o, h = g('/hang').o.data, n = g('/goi-nap').o.data, qq = g('/quan').o;
    P.tinh.anhV43 = false; P.tinh.v42 = true; const d = g('/menu').o, e = g('/quan');
    return [Array.isArray(a.nhom_ds) && a.nhom_ds.every((x) => x.anh === null) && b.st === 200 && b.o.dien_thoai === null
      && c.nhom_ds.some((x) => x.anh) && c.nhom_ds.some((x) => x.anh === null) && c.o_co_dinh.tat_ca && h[0].anh && h[2].anh === null && n[0].anh && qq.dien_thoai
      && !('nhom_ds' in d) && !('o_co_dinh' in d) && e.st === 404 && !!P.tepAnh(c.nhom_ds[0].anh), J([b.o, qq])];
  });

  // ── A7 ──
  const MOI = ['menu.nhom.anh', 'the.thv.anh', 'vt.goi.anh', 'dq.anh', 'ht.pos'];
  const muc = (DM.DANH_MUC || []).filter((m) => MOI.includes(m.khoa));
  const manCo = new Set(Object.values(MN.NHOM_THEO_TRANG || {}).flat());
  k(`A7 danh mục có ${MOI.length} mục khoá POS mới (${MOI.join(', ')}), chỉ đường "POS › …", nhóm màn có ở manNhom (tới được ở /admin)`,
    muc.length === MOI.length && muc.every((m) => m.khoaBoi === 'pos' && /^POS › /.test(m.chiDuong) && manCo.has(m.man)), J(muc));
  k('A7 ht.pos chỉ đường "POS › Cài đặt › Thông tin quán…" (v45 QUAN-TT-1); kiemDanhMuc toàn danh mục không lỗi', /^POS › Cài đặt › Thông tin quán/.test((muc.find((m) => m.khoa === 'ht.pos') || {}).chiDuong || '') && ND.kiemDanhMuc && ND.kiemDanhMuc(DM.DANH_MUC).length === 0);

  console.log('Phần 2 — App thật trong Chromium');
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else if (!PG) console.log('  BỎ QUA: không có POS giả');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  }
  return tong();
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const doi = async (t, fn, ms = 5000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn().catch(() => false)) return true; await t.waitForTimeout(60); } return false; };
  const ev = (t, f, a) => t.evaluate(f, a).catch(() => null);
  async function may(ten, { rong = 390, che = 'anh', sua = null, chan = [] } = {}, chay) {
    const pos = taoPos();
    pos.tinh.anhV43 = che === 'anh'; pos.tinh.v42 = che === 'v42';
    pos.khach.get(SDT).hang = { id: 2, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, het_han: '2027-12-09T23:59:59' };
      pos.nd.ban.push({ so_ban: 1, gia_tri: { 'hien.dq': true }, ghi_chu: '', nguoi: 'thu', luc: '', tu_ban: null }); pos.nd.dangChay = 1; // bật Đổi quà (hien.dq mặc định tắt)
    if (sua) sua(pos);
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
    const tk = pos.capToken(SDT);
    await ctx.addInitScript(({ tk }) => {
      if (sessionStorage.getItem('da_gieo')) return;
      sessionStorage.setItem('da_gieo', '1');
      localStorage.setItem('kh_ngay_man_dau', '2026-12-09');
      localStorage.setItem('kh_token', tk); localStorage.setItem('kh_nd_ban', JSON.stringify({ so_ban: 1, gia_tri: { 'hien.dq': true } }));
    }, { tk });
    await ganVao(ctx, pos);
    for (const c of chan) await ctx.route(`${URL0}${c}`, (r) => r.fulfill({ status: 404, contentType: 'application/json', body: '{"error":"x","code":"ANH_KHONG_CO"}' })); // đăng ký SAU → thắng ganVao
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loiTrang = [];
    t.on('pageerror', (e) => loiTrang.push(e.message));
    const mo = async (d) => { await t.goto(URL0 + d); await t.getByText('Để sau', { exact: true }).click({ timeout: 1500 }).catch(() => {}); };
    try { await chay({ t, pos, mo, ctx }); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loiTrang.length === 0, loiTrang[0]);
    await ctx.close();
  }
  // Ô nhóm (Menu): [{ ten, img: src | null, nd, khoa, svg }]
  const oNhom = (t) => ev(t, () => [...document.querySelectorAll('.screen.active .cat-tiles .ct')].map((o) => { const i = o.querySelector('img'); return { ten: o.innerText.trim(), img: i ? i.getAttribute('src') : null, nd: i && i.dataset.nd, khoa: i && i.dataset.ndKhoa, svg: !!o.querySelector('svg'), w: i ? Math.round(i.getBoundingClientRect().width) : 0 }; }));
  const coAnh = (ds, ten) => (ds || []).find((o) => o.ten === ten) || {};

  await may('anh 390', {}, async ({ t, mo, pos }) => {
    await mo('/menu');
    await doi(t, async () => (await oNhom(t) || []).some((o) => o.img));
    await t.waitForTimeout(400); // ảnh 404 (Ăn vặt) kịp báo lỗi
    const o = await oNhom(t);
    k('A1 ô nhóm có ảnh POS (Trà Đông Y, Nước ép, Topping) — đúng đường, cỡ 34 như biểu tượng, data-nd menu.nhom.anh + data-nd-khoa pos',
      coAnh(o, 'Trà Đông Y').img === A('nhom-tra') && coAnh(o, 'Nước ép').img === A('nhom-ep') && coAnh(o, 'Topping').img === A('nhom-topping')
      && coAnh(o, 'Trà Đông Y').w === 34 && coAnh(o, 'Trà Đông Y').nd === 'menu.nhom.anh' && coAnh(o, 'Trà Đông Y').khoa === 'pos', J(o));
    k('A1 nhóm ảnh null (Cà phê) và ảnh lỗi 404 (Ăn vặt) → biểu tượng cũ, không <img>', !coAnh(o, 'Cà phê').img && coAnh(o, 'Cà phê').svg && !coAnh(o, 'Ăn vặt').img && coAnh(o, 'Ăn vặt').svg, J(o));
    k('A2 ô cố định: Tất cả + Nạp tiền dùng o_co_dinh; Thẻ thành viên (null) → biểu tượng cũ', coAnh(o, 'Tất cả').img === A('o-tat-ca') && coAnh(o, 'Nạp tiền').img === A('o-nap') && !coAnh(o, 'Thẻ thành viên').img && coAnh(o, 'Thẻ thành viên').svg, J(o));
    const tieu = await ev(t, () => [...document.querySelectorAll('.screen.active .cat-title')].map((c) => { const i = c.querySelector('img'); return [c.firstChild && c.innerText.split('\n')[0].trim(), i ? i.getAttribute('src') : null, i ? Math.round(i.getBoundingClientRect().width) : 0]; }));
    const tTra = (tieu || []).find((x) => /Trà Đông Y/.test(x[0])) || [], tCf = (tieu || []).find((x) => /Cà phê/.test(x[0])) || [], tNap = (tieu || []).find((x) => /Nạp tiền vào ví/.test(x[0])) || [];
    k('A1 tiêu đề nhóm cùng ảnh nhóm (Trà 22 px), nhóm không ảnh giữ biểu tượng; tiêu đề nhóm Nạp dùng ảnh ô Nạp', tTra[1] === A('nhom-tra') && tTra[2] === 22 && tCf[1] === null && tNap[1] === A('o-nap'), J(tieu));
    const mini = await ev(t, () => [...document.querySelectorAll('.screen.active .cat-mini .cm')].map((c) => { const i = c.querySelector('img'); return i ? i.getAttribute('src') : null; }));
    k('A1 thanh nhóm thu nhỏ cùng ảnh', (mini || []).includes(A('nhom-tra')) && (mini || []).includes(A('o-tat-ca')), J(mini));
    await mo('/menu/the-thanh-vien');
    await doi(t, async () => (await t.locator('.screen.active .the-luoi .thv').count()) > 0);
    const the = await ev(t, () => [...document.querySelectorAll('.screen.active .the-luoi .thv')].map((x) => { const i = x.querySelector('img.thv-anh'); const r = i && i.getBoundingClientRect(), R = x.getBoundingClientRect(); const g = x.querySelector('.thv-giam'); return { ten: x.getAttribute('aria-label'), co: x.classList.contains('co-anh') && x.classList.contains('chi-anh'), src: i && i.getAttribute('src'), kin: !!r && Math.abs(r.width - R.width) < 1 && Math.abs(r.height - R.height) < 1, fit: i && getComputedStyle(i).objectFit, khoa: i && i.dataset.ndKhoa, chuApp: !!x.querySelector('.thv-than, .thv-van'), giam: g && g.innerText }; }));
    const bac = (the || []).find((x) => /Bạc/.test(x.ten || '')) || {};
    k('A3 Menu › Thẻ thành viên: thẻ Bạc có ảnh POS phủ kín (object-fit cover), lớp co-anh chi-anh; data-nd-khoa pos; KH-THE-ANH-1: không chữ App trên ảnh, chỉ khung −5%', bac.co && bac.src === A('the-bac') && bac.kin && bac.fit === 'cover' && bac.khoa === 'pos' && !bac.chuApp && bac.giam === '−5%', J(the));
    await mo('/taikhoan'); // KH-UUDAI-GON: thẻ hạng lớn ở đầu Tài khoản
    await doi(t, async () => (await t.locator('.screen.active .ud-the .thv').count()) > 0);
    await t.waitForTimeout(300);
    const ud = await ev(t, () => { const x = document.querySelector('.screen.active .ud-the .thv'); const i = x && x.querySelector('img.thv-anh'); const g = x && x.querySelector('.thv-giam'); const rg = g && g.getBoundingClientRect(), rx = x && x.getBoundingClientRect();
      if (i) i.style.pointerEvents = 'auto'; // ảnh có pointer-events:none — bật lại để elementFromPoint thấy nó nếu nó nằm TRÊN khung %
      const tren = rg && document.elementFromPoint(rg.left + rg.width / 2, rg.top + rg.height / 2);
      return x && { co: x.classList.contains('chi-anh'), src: i && i.getAttribute('src'), giam: g && g.innerText, trong: rg && rg.top >= rx.top && rg.right <= rx.right, giamTren: !!tren && !!tren.closest('.thv-giam'), chuApp: !!x.querySelector('.thv-than') }; });
    k('A3 Tài khoản (thẻ hạng lớn — chuyển từ Ưu đãi, KH-UUDAI-GON): thẻ hội viên (hạng Vàng, khách có id) dùng ảnh /hang; KH-THE-ANH-1: chỉ ảnh + khung "−10%" nằm trong thẻ, ĐÈ lên ảnh; không chữ App khác', !!ud && ud.co && ud.src === A('the-vang') && ud.giam === '−10%' && ud.trong && ud.giamTren && !ud.chuApp, J(ud));
    await mo('/uudai/hang');
    await doi(t, async () => (await t.locator('.screen.active .thv.mini').count()) > 0);
    const mn = await ev(t, () => [...document.querySelectorAll('.screen.active .thv.mini')].map((x) => [x.classList.contains('co-anh'), (x.querySelector('img') || { getAttribute: () => null }).getAttribute('src')]));
    k('A3 thẻ nhỏ (Hạng thành viên) cũng dùng ảnh khi có; Kim cương (null) giữ màu', (mn || []).some((x) => x[0] && x[1] === A('the-bac')) && (mn || []).some((x) => !x[0] && x[1] === null), J(mn));
    await mo('/uudai/vi?nap=1');
    await doi(t, async () => (await t.locator('.vt-goi-ds .vt-goi').count()) > 1);
    const goi = await ev(t, () => [...document.querySelectorAll('.vt-goi-ds .vt-goi')].map((g) => { const i = g.querySelector('img'); return [i && i.getAttribute('src'), i && i.className, i && i.dataset.nd, i ? Math.round(i.getBoundingClientRect().width) : 0]; }));
    k('A4 Ví › bảng chọn gói: gói 1 có ảnh /goi-nap (40 px, vt.goi.anh); gói 2 (null) không chèn ảnh', J(goi) === J([[A('goi-1'), 'vt-goi-anh', 'vt.goi.anh', 40], [null, null, null, 0]]), J(goi));
    await mo('/menu/nap-tien');
    await doi(t, async () => (await t.locator('.screen.active .mn-nap-goi').count()) > 1);
    const goiM = await ev(t, () => [...document.querySelectorAll('.screen.active .mn-nap-goi')].map((g) => { const i = g.querySelector('img'); return i && i.getAttribute('src'); }));
    k('A4 Menu › Nạp tiền: gói 1 có ảnh, gói 2 không', J(goiM) === J([A('goi-1'), null]), J(goiM));
    await mo('/uudai/doi-qua');
    await doi(t, async () => (await t.locator('.screen.active .dq-the').count()) > 1);
    const qua = await ev(t, () => [...document.querySelectorAll('.screen.active .dq-the .ic')].map((c) => { const i = c.querySelector('img'); return [i && i.getAttribute('src'), i && i.dataset.nd, !!c.querySelector('svg')]; }));
    k('A4 Đổi quà: quà 1 có ảnh /qua (dq.anh, phủ ô .ic); quà 2 (null) giữ huy hiệu cũ', J(qua) === J([[A('qua-1'), 'dq.anh', false], [null, null, true]]), J(qua));
    await mo('/taikhoan/hotro');
    await doi(t, async () => (await t.locator('.screen.active .support-row a, .screen.active a.support-row').count()) > 0 && /0900 000 111/.test(await t.locator('.screen.active').innerText()));
    const ht = await ev(t, () => [...document.querySelectorAll('.screen.active a.support-row')].map((a) => { const v = a.querySelector('.csrt-gt'); return [a.getAttribute('href'), v.innerText, v.dataset.nd, v.dataset.ndKhoa || '']; }));
    k('A5 Hỗ trợ: số + địa chỉ từ /quan THẮNG /admin, gắn mục khoá ht.pos (🔒 POS › Cài đặt quán)', (ht || []).some((r) => r[0] === 'tel:0900000111' && r[1] === '0900 000 111' && r[2] === 'ht.pos' && r[3] === 'pos')
      && (ht || []).some((r) => r[1] === 'Số 9 phố Thử, Hà Nội' && r[2] === 'ht.pos') && !(ht || []).some((r) => /Liền kề 4/.test(r[1])), J(ht));
    const gq = pos.goi.filter((g) => g.duong === '/quan');
    k('A5 GET /quan gọi khi mở App, KHÔNG gửi token dù đã đăng nhập', gq.length >= 1 && gq.every((g) => g.auth === ''), J(gq.map((g) => g.auth)));
    k('A5 bản lưu nhẹ kh_quan trên máy', /0900 000 111/.test(await ev(t, () => localStorage.getItem('kh_quan')) || ''));
    await mo('/taikhoan');
    k('A5 Tài khoản: có số POS → dòng Hỗ trợ hiện (coLienHe theo số POS)', await doi(t, async () => (await t.locator('.screen.active [data-nd="tk.hoTro"]').count()) === 1));
    pos.tinh.loi500 = true; // POS lỗi → dùng bản lưu, không vỡ
    await mo('/taikhoan/hotro');
    await t.waitForTimeout(800);
    k('A5 /quan lỗi (500) → dùng bản lưu: vẫn hiện số POS đã lưu, không vỡ', /0900 000 111/.test(await t.locator('.screen.active').innerText()));
  });

  await may('anh — thẻ Vàng ảnh 404', { chan: ['/api/pos/anh-app/the-vang/v1'] }, async ({ t, mo }) => {
    await mo('/taikhoan'); // KH-UUDAI-GON: thẻ hạng lớn ở đầu Tài khoản
    await doi(t, async () => (await t.locator('.screen.active .ud-the .thv').count()) > 0);
    await t.waitForTimeout(600);
    const x = await ev(t, () => { const e = document.querySelector('.screen.active .ud-the .thv'); return e && [e.className, !!e.querySelector('img.thv-anh'), getComputedStyle(e.querySelector('.thv-van')).display]; });
    k('A3 ảnh thẻ lỗi (404) → về thẻ tô màu cũ (không co-anh, không img, vân hiện)', !!x && /\bvang\b/.test(x[0]) && !/co-anh/.test(x[0]) && !x[1] && x[2] !== 'none', J(x));
  });

  for (const rong of [360, 430]) {
    await may(`anh ${rong}`, { rong }, async ({ t, mo }) => {
      await mo('/taikhoan'); // KH-UUDAI-GON: thẻ hạng lớn ở đầu Tài khoản
      await doi(t, async () => (await t.locator('.screen.active .ud-the .thv.co-anh').count()) > 0);
      const r = await ev(t, () => { const x = document.querySelector('.screen.active .ud-the .thv'); const i = x.querySelector('img'); const a = x.getBoundingClientRect(), b = i.getBoundingClientRect(); return [a.width / a.height * 100, b.left <= a.left + 0.5 && b.top <= a.top + 0.5 && b.right >= a.right - 0.5 && b.bottom >= a.bottom - 0.5, document.documentElement.scrollWidth <= innerWidth + 1]; }); // ảnh PHỦ KÍN khung (ảnh mẫu vuông có nền kem được phóng — KH-THE-ANH-2; ảnh đúng khung thì bằng khung)
      k(`A3 ${rong}px: thẻ giữ tỉ lệ 85,6 × 54 (158), ảnh phủ kín, không tràn ngang`, !!r && Math.abs(r[0] - 158.5) <= 1 && r[1] && r[2], J(r));
      await mo('/menu');
      await doi(t, async () => (await oNhom(t) || []).some((o) => o.img));
      const tran = await ev(t, () => { const ds = [...document.querySelectorAll('.screen.active .ct img')]; return document.documentElement.scrollWidth <= innerWidth + 1 && ds.length >= 3 && ds.every((i) => i.getBoundingClientRect().width === 34); });
      k(`A1 ${rong}px: Menu có ảnh nhóm, ảnh 34 px, không tràn ngang`, tran === true);
    });
  }

  // K5 — POS chưa có trường mới (v42) và POS có trường nhưng ảnh null (mặc định): App y như hôm nay
  for (const che of ['v42', 'macdinh']) {
    await may(`K5 ${che}`, { che }, async ({ t, mo, pos }) => {
      await mo('/menu');
      await doi(t, async () => (await oNhom(t) || []).length > 5);
      const o = await oNhom(t);
      k(`K5 ${che}: Menu — mọi ô nhóm / ô cố định vẽ biểu tượng cũ, không <img>`, (o || []).length >= 8 && o.every((x) => !x.img && x.svg), J(o));
      k(`K5 ${che}: Menu — tiêu đề nhóm không <img>`, await ev(t, () => document.querySelectorAll('.screen.active .cat-title img').length) === 0);
      await mo('/menu/nap-tien');
      await doi(t, async () => (await t.locator('.screen.active .mn-nap-goi').count()) > 1);
      k(`K5 ${che}: Menu › Nạp tiền không ảnh gói`, await ev(t, () => document.querySelectorAll('.screen.active .mn-nap-goi img').length) === 0);
      await mo('/taikhoan'); // KH-UUDAI-GON: thẻ hạng lớn ở đầu Tài khoản
      await doi(t, async () => (await t.locator('.screen.active .ud-the .thv').count()) > 0);
      k(`K5 ${che}: Tài khoản (thẻ hạng lớn) — thẻ tô màu cũ (không co-anh / thv-anh)`, await ev(t, () => { const x = document.querySelector('.screen.active .ud-the .thv'); return /\bvang\b/.test(x.className) && !/co-anh/.test(x.className) && !x.querySelector('img.thv-anh'); }) === true);
      await mo('/uudai/vi?nap=1');
      await doi(t, async () => (await t.locator('.vt-goi-ds .vt-goi').count()) > 1);
      k(`K5 ${che}: Ví — bảng gói không ảnh`, await ev(t, () => document.querySelectorAll('.vt-goi-ds img').length) === 0);
      await mo('/uudai/doi-qua');
      await doi(t, async () => (await t.locator('.screen.active .dq-the').count()) > 1);
      k(`K5 ${che}: Đổi quà — huy hiệu cũ, không ảnh`, await ev(t, () => document.querySelectorAll('.screen.active .dq-the .ic img').length === 0 && document.querySelectorAll('.screen.active .dq-the .ic svg').length >= 2) === true);
      await mo('/taikhoan/hotro');
      await doi(t, async () => (await t.locator('.screen.active a.support-row').count()) > 0);
      await t.waitForTimeout(400);
      const ht = await ev(t, () => [...document.querySelectorAll('.screen.active a.support-row .csrt-gt')].map((v) => [v.innerText, v.dataset.nd, v.dataset.ndKhoa || '']));
      if (che === 'v42') k(`K5 ${che}: Hỗ trợ — POS chưa có /quan → địa chỉ /admin (ht.diaChi, sửa được), không hàng số (/admin trống), không 🔒`, J(ht) === J([['Liền kề 4 - 129 Trương Định, phường Tương Mai, Hà Nội', 'ht.diaChi', '']]), J(ht));
      else k(`K5 ${che}: Hỗ trợ — POS trả /quan với địa chỉ, SĐT null (bỏ tích) → KHÔNG hiện chữ địa chỉ / số (v45: không lấy /admin thay)`, J(ht) === '[]', J(ht));
      if (che === 'v42') k('K5 v42: GET /quan 404 không làm App báo lỗi / vỡ (đã hỏi, lặng lẽ dùng /admin)', pos.goi.some((g) => g.duong === '/quan'));
      await mo('/taikhoan');
      await doi(t, async () => (await t.locator('.screen.active').innerText().catch(() => '')).length > 20);
      k(`K5 ${che}: Tài khoản — dòng Hỗ trợ ẩn như hôm nay (chưa có số / Zalo / email)`, await ev(t, () => document.querySelectorAll('.screen.active [data-nd="tk.hoTro"]').length) === 0);
    });
  }
  await trinh.close();
}
