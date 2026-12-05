#!/usr/bin/env node
// THỬ KH-ND-2 — thông tin món đọc từ POS (/menu v4 + ảnh v21), phần giới thiệu / video YouTube nhập ở /admin, video hướng dẫn dùng App, "Bán chạy | Ưu đãi".
// Phần 1: hàm thuần + đọc nguồn + danh mục (chạy ở mọi nơi) · Phần 2: App thật trong Chromium 360 · 390 · 430 (máy giả của thu_KHMUA1b.js; bài này đè /menu,
// phục vụ giả ảnh bìa i.ytimg.com + trình phát youtube-nocookie.com và ĐẾM mọi lời gọi tới YouTube). KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA.
// Chạy: node cong_cu/thu_KHND2.js → dòng cuối "n đạt · m hỏng".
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
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const thu = async (ten, f) => { try { const [dung, them] = [].concat(await f()); k(ten, dung, them); } catch (e) { k(ten, false, String(e && e.message).split('\n')[0]); } };
const J = (x) => JSON.stringify(x);

const ID = 'dQw4w9WgXcQ';
// Menu POS giả theo hợp đồng v4 + v21. Hạng Vàng (id 2) của máy giả.
const MON = (ma, ten, them = {}) => ({ ma, ten, nhom: 'tea', nhom_ten: 'Trà', nhom_thu_tu: 1, gia: 45000, con_hang: true, ton_cu: false, ton_luc: null, gia_hang: [], nhu_cau: [], the_chat: [], mo_ta: null, cong_dung: null, thanh_phan: null, anh: null, ghi_chu_nhanh: [], topping: [], ...them });
const MENU = [
  MON('TPN', 'Trà Phổ Nhĩ', { gia_hang: [{ hang_id: 2, gia: 40000 }], nhu_cau: ['ngu_ngon', 'ma_la', 'dep_da'], the_chat: ['khi_hu', 'khong_co', 'duong_hu'],
    mo_ta: 'Trà ủ lâu năm, vị êm.', cong_dung: 'Ấm bụng sau bữa ăn.', thanh_phan: 'Lá trà phổ nhĩ, táo đỏ.' }),
  MON('TLB', 'Trà Lục Bảo', { gia: 30000, nhu_cau: ['khong_ro'], mo_ta: '   ', cong_dung: null, thanh_phan: '' }),
  MON('CF', 'Cà Phê Đen', { nhom: 'cf', nhom_ten: 'Cà phê', gia: 30000, gia_hang: [{ hang_id: 2, gia: 20000 }], nhu_cau: ['tinh_tao'] }),
  MON('DN', 'Dưỡng Nhan Lộ', { gia: 50000, gia_hang: [{ hang_id: 2, gia: 45000 }], nhu_cau: ['dep_da'] }),
];
const CHI_TIET = [
  { ma_mon: 'TPN', gioi_thieu: 'Câu chuyện Phổ Nhĩ.\nDùng nóng ngon hơn.', youtube: `https://youtube.com/shorts/${ID}` },
  { ma_mon: 'CF', gioi_thieu: 'Cà phê rang mộc.', youtube: 'https://evil.example/watch?v=dQw4w9WgXcQ' },
];
const GUIDE = [
  { ten: 'Đặt món và trả bằng ví', thoi_luong: '1 phút', youtube: `https://www.youtube.com/watch?v=${ID}` },
  { ten: 'Video hỏng', thoi_luong: '30 giây', youtube: 'khong-phai-link' },
];
const BAN_ND = { so_ban: 7, gia_tri: { 'mon.chiTiet': CHI_TIET, 'guide.ds': GUIDE, 'home.banChay': [{ ma: 'CF' }, { ma: 'KHONG_CO' }, { ma: 'TPN' }] } };

(async () => {
  console.log('Phần 1 — hàm thuần, đọc nguồn, danh mục');
  let P = {}, Y = {}, L = {}, NC = [];
  try { P = await nap('src/monPos.js'); } catch (e) { k('A1 nạp src/monPos.js', false, String(e.message).split('\n')[0]); }
  try { Y = await nap('src/youTube.js'); } catch (e) { k('A4 nạp src/youTube.js', false, String(e.message).split('\n')[0]); }
  L = await nap('src/menuLoc.js');
  NC = (await nap('src/noiDung/nhuCau.js')).NHU_CAU;
  const IDX = await nap('src/noiDung/nd/index.js');
  const ND = await nap('src/noiDung/nd.js');
  const MN = await nap('src/noiDung/manNhom.js');
  const C = await nap('src/kiemKhop/canTuPos.js');
  const DM = Object.fromEntries(IDX.DANH_MUC.map((m) => [m.khoa, m]));

  // ── A1 đọc trường POS ──
  await thu('A1 chuMon: chữ POS đã cắt; null / "" / chỉ dấu cách / không phải chữ → "" (ẩn, không chữ mẫu)', () => {
    const r = [P.chuMon(MENU[0], 'mo_ta'), P.chuMon(MENU[1], 'mo_ta'), P.chuMon(MENU[1], 'cong_dung'), P.chuMon(MENU[1], 'thanh_phan'), P.chuMon({ mo_ta: 5 }, 'mo_ta'), P.chuMon(null, 'mo_ta')];
    return [J(r) === J(['Trà ủ lâu năm, vị êm.', '', '', '', '', '']), J(r)];
  });
  await thu('A1 nhuCauMon: mã POS → tên nhóm App theo nhuCau.js; mã lạ bỏ qua, trùng bỏ, giữ thứ tự POS; thiếu / không mảng → []', () => {
    const r = [P.nhuCauMon(MENU[0]), P.nhuCauMon(MENU[1]), P.nhuCauMon({ nhu_cau: ['dep_da', 'dep_da', 7] }), P.nhuCauMon({}), P.nhuCauMon({ nhu_cau: 'ngu_ngon' }), P.nhuCauMon(null)];
    return [J(r) === J([['Ngủ ngon', 'Đẹp da'], [], ['Đẹp da'], [], [], []]), J(r)];
  });
  await thu('A1 theChatMon: mã chung POS → khoá App (bh…db) ở MỘT bảng; mã lạ bỏ qua; đủ 9 mã của hợp đồng v4', () => {
    const bang = P.THE_CHAT_POS || {};
    const du = J(Object.keys(bang).sort()) === J(['am_hu', 'binh_hoa', 'dac_bam', 'dam_thap', 'duong_hu', 'huyet_u', 'khi_hu', 'khi_uat', 'thap_nhiet'])
      && J(Object.values(bang).sort()) === J(['ah', 'bh', 'db', 'dh', 'dt', 'hu', 'kh', 'ku', 'tn']) && bang.binh_hoa === 'bh' && bang.dac_bam === 'db' && bang.khi_uat === 'ku';
    return [du && J(P.theChatMon(MENU[0])) === J(['kh', 'dh']) && J(P.theChatMon(MENU[1])) === '[]' && J(P.theChatMon({ the_chat: ['constructor', 'toString'] })) === '[]', J(P.theChatMon(MENU[0]))];
  });
  k('A1 6 nhóm nhu cầu có mã POS (`ma`) đúng hợp đồng v4', J(NC.map((n) => n.ma)) === J(['ngu_ngon', 'dep_da', 'am_bung', 'tinh_tao', 'bo_khi', 'giai_nhiet']), J(NC.map((n) => n.ma)));
  const dungMonJs = ['src/menuLoc.js', 'src/components/MonO.jsx', 'src/pages/Menu.jsx', 'src/pages/TrangChu.jsx', 'src/pages/TrangMon.jsx', 'src/noiDung/nd/menu.js', 'src/noiDung/nd/trangChu.js']
    .filter((f) => /noiDung\/mon\.js|from '\.\/mon\.js'|noiDungMon/.test(docTho(f)));
  k('A1 bỏ bản tạm: src/noiDung/mon.js đã xoá, không tệp nào còn đọc (noiDungMon / noiDung/mon.js)', !fs.existsSync(path.join(GOC, 'src/noiDung/mon.js')) && dungMonJs.length === 0, dungMonJs.join(', '));

  // ── A2 lọc nhu cầu ──
  await thu('A2 locTheoNhuCau(ds, tên): theo nhu_cau[] POS; món không mã nào không vào', () => {
    const r = [L.locTheoNhuCau(MENU, 'Đẹp da').map((m) => m.ma), L.locTheoNhuCau(MENU, 'Tỉnh táo').map((m) => m.ma), L.locTheoNhuCau(MENU, 'Bổ khí').map((m) => m.ma)];
    return [J(r) === J([['TPN', 'DN'], ['CF'], []]), J(r)];
  });
  await thu('A2 nhuCauCoMon(dsNhuCau, ds): chỉ giữ ô có món (Ngủ ngon, Đẹp da, Tỉnh táo); menu rỗng → []', () => {
    const r = L.nhuCauCoMon(NC, MENU).map((n) => n.ten);
    return [J(r) === J(['Ngủ ngon', 'Đẹp da', 'Tỉnh táo']) && L.nhuCauCoMon(NC, []).length === 0, J(r)];
  });

  // ── A3 /admin ──
  const m3 = (x) => DM[x] || {};
  k('A3 mon.chiTiet: danh sách { ma_mon, gioi_thieu, youtube }, màn Trang món, macDinh [], không khoaCauTruc (chủ quán thêm dòng được)',
    m3('mon.chiTiet').loai === 'danhsach' && J(Object.keys(m3('mon.chiTiet').truong || {})) === J(['ma_mon', 'gioi_thieu', 'youtube']) && m3('mon.chiTiet').man === 'Trang món'
      && J(m3('mon.chiTiet').macDinh) === '[]' && !(m3('mon.chiTiet').khoaCauTruc || []).length && /mã món/i.test(m3('mon.chiTiet').goiY || ''));
  k('A3 guide.ds: danh sách { ten, thoi_luong, youtube } ở Trang chủ, macDinh [] (không link → ẩn thẻ); guide.t / guide.s theo demo; hien.home.guide',
    m3('guide.ds').loai === 'danhsach' && J(Object.keys(m3('guide.ds').truong || {})) === J(['ten', 'thoi_luong', 'youtube']) && J(m3('guide.ds').macDinh) === '[]' && m3('guide.ds').man === 'Trang chủ'
      && m3('guide.t').macDinh === 'Xem cách dùng app trong 60 giây' && m3('guide.s').macDinh === 'Đặt món, trả bằng ví, Giờ vàng, nhắc việc' && m3('hien.home.guide').loai === 'battat');
  k('A3 home.banChay: danh sách mã món { ma } (thay home.feat.mon); khối vẫn bật / tắt bằng hien.home.feat (khoá SECS của demo)',
    m3('home.banChay').loai === 'danhsach' && J(Object.keys(m3('home.banChay').truong || {})) === '["ma"]' && !DM['home.feat.mon'] && m3('hien.home.feat').loai === 'battat');
  k('A3 mon.thongTin: mục khoá 🔒 "POS › Món"', m3('mon.thongTin').khoaBoi === 'pos' && /^POS › Món/.test(m3('mon.thongTin').chiDuong || ''), m3('mon.thongTin').chiDuong);
  k('A3 chữ mới đều có mục: home.seg.ban / home.seg.uu (demo), home.rk, home.deal.tag, home.deal.tiet, mon.hop, guide.tieuDe, guide.dong, video.xem',
    ['home.seg.ban', 'home.seg.uu', 'home.rk', 'home.deal.tag', 'home.deal.tiet', 'mon.hop', 'guide.tieuDe', 'guide.dong', 'video.xem'].every((x) => DM[x] && DM[x].loai === 'chu')
      && m3('home.seg.ban').macDinh === 'Bán chạy nhất' && m3('home.seg.uu').macDinh === 'Ưu đãi nhiều nhất');
  k('A3 kiemDanhMuc sạch', ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 3).join(' | '));
  k('A3 tới được ở /admin: Trang món ↔ tuyến mon, Trang chủ ↔ trangchu (manNhom.js)', MN.NHOM_THEO_TRANG.mon.includes(m3('mon.chiTiet').man) && MN.NHOM_THEO_TRANG.trangchu.includes(m3('guide.ds').man) && MN.NHOM_THEO_TRANG.trangchu.includes(m3('home.banChay').man));
  await thu('A3 dòng mới chủ quán thêm hợp lệ; bản đã cập nhật → khách đọc được (ndDs) → chiTietMon theo mã POS (dòng đầu thắng, mã lạ → null)', () => {
    const ok = ND.hopLe(m3('mon.chiTiet'), CHI_TIET) && ND.hopLe(m3('guide.ds'), GUIDE) && ND.hopLe(m3('home.banChay'), BAN_ND.gia_tri['home.banChay']);
    ND.datBanNoiDung({ so_ban: 7, gia_tri: { ...BAN_ND.gia_tri, 'mon.chiTiet': [...CHI_TIET, { ma_mon: 'TPN', gioi_thieu: 'dòng sau', youtube: '' }] } });
    const ct = ND.ndDs('mon.chiTiet');
    const r = [P.chiTietMon(ct, 'TPN'), P.chiTietMon(ct, 'KHONG'), P.chiTietMon(ct, 'constructor'), P.chiTietMon(null, 'TPN')];
    ND.datBanNoiDung(null);
    return [ok && r[0] && r[0].gioi_thieu === CHI_TIET[0].gioi_thieu && r[0].youtube === CHI_TIET[0].youtube && r[1] === null && r[2] === null && r[3] === null, J(r)];
  });
  await thu('A3 dsBanChay: theo thứ tự chủ quán chọn, bỏ mã không có trên menu', () => {
    const r = P.dsBanChay(BAN_ND.gia_tri['home.banChay'], MENU).map((m) => m.ma);
    return [J(r) === J(['CF', 'TPN']) && J(P.dsBanChay([], MENU)) === '[]', J(r)];
  });

  // ── A4 YouTube ──
  await thu('A4 maYouTube: watch?v= · youtu.be/ · shorts/ (+ www., m., tham số) → mã 11 ký tự', () => {
    const tot = [`https://www.youtube.com/watch?v=${ID}`, `https://youtube.com/watch?feature=share&v=${ID}&t=3`, `https://youtu.be/${ID}?si=abc`, `https://youtube.com/shorts/${ID}`,
      `https://m.youtube.com/watch?v=${ID}`, `youtu.be/${ID}`, `  https://www.youtube.com/shorts/${ID}?feature=share  `];
    const sai = tot.filter((u) => Y.maYouTube(u) !== ID);
    return [sai.length === 0, J(sai)];
  });
  await thu('A4 maYouTube: sai dạng / tên miền giả / mã ngắn / không phải chữ → "" (không vẽ)', () => {
    const xau = ['', 'abc', ID, `https://evil.example/youtu.be/${ID}`, `https://youtube.com.evil.example/watch?v=${ID}`, 'https://youtube.com/watch?v=ngan',
      `https://youtube.com/channel/${ID}`, `javascript:alert('${ID}')`, `https://notyoutube.com/watch?v=${ID}`, null, 5, `https://youtu.be/${ID}x`];
    const lot = xau.filter((u) => Y.maYouTube(u) !== '');
    return [lot.length === 0, J(lot)];
  });
  await thu('A4 maYouTube: live/ · embed/ · music. · www.youtu.be · chữ hoa ở tên miền → mã 11 ký tự (chủ quán dán link nào của YouTube cũng nhận)', () => {
    const tot = [`https://www.youtube.com/live/${ID}?si=x`, `https://www.youtube.com/embed/${ID}`, `https://music.youtube.com/watch?v=${ID}`, `https://www.youtu.be/${ID}`,
      `HTTPS://WWW.YOUTUBE.COM/watch?v=${ID}`, `https://YouTu.be/${ID}`];
    const sai = tot.filter((u) => Y.maYouTube(u) !== ID);
    return [sai.length === 0, J(sai)];
  });
  k('A4 linkNhung: youtube-nocookie.com/embed, playsinline=1, rel=0, modestbranding=1, autoplay=1 (chỉ dựng sau khi bấm)',
    Y.linkNhung && Y.linkNhung(ID) === `https://www.youtube-nocookie.com/embed/${ID}?playsinline=1&rel=0&modestbranding=1&autoplay=1`, Y.linkNhung && Y.linkNhung(ID));
  k('A4 anhBia: https://i.ytimg.com/vi/<mã>/hqdefault.jpg', Y.anhBia && Y.anhBia(ID) === `https://i.ytimg.com/vi/${ID}/hqdefault.jpg`);

  // ── Ưu đãi nhiều nhất ──
  await thu('Ưu đãi: sắp theo giá thường − giá hạng thấp nhất (POS gia_hang), thiếu giá hạng / giá hạng không thấp hơn / hết hàng → không có; tối đa 5', () => {
    const ds = [...MENU, MON('X1', 'Cao hơn', { gia: 10000, gia_hang: [{ hang_id: 2, gia: 12000 }] }), MON('X2', 'Hết', { con_hang: false, gia_hang: [{ hang_id: 2, gia: 1000 }] }),
      MON('X3', 'Hạng lạ', { gia_hang: [{ hang_id: 99, gia: 1000 }] }), MON('X4', 'Giá hỏng', { gia_hang: [{ hang_id: 2, gia: '1000' }] })];
    const hang = [{ id: 2, ten: 'Vàng' }];
    const r = P.uuDaiNhieuNhat(ds, hang);
    const nhieu = P.uuDaiNhieuNhat(Array.from({ length: 8 }, (_, i) => MON(`M${i}`, `M${i}`, { gia_hang: [{ hang_id: 2, gia: 40000 - i * 1000 }] })), hang);
    return [J(r.map((x) => [x.mon.ma, x.gia, x.giaUuDai, x.hang, x.tiet])) === J([['CF', 30000, 20000, 'Vàng', 10000], ['TPN', 45000, 40000, 'Vàng', 5000], ['DN', 50000, 45000, 'Vàng', 5000]])
      && nhieu.length === 5 && nhieu[0].mon.ma === 'M7' && J(P.uuDaiNhieuNhat(MENU, [])) === '[]', J(r.map((x) => x.mon.ma))];
  });

  await thu('Ưu đãi D5: món đang Giờ vàng (boMa) bỏ khỏi Ưu đãi; giá thường 0 / giá hạng âm → không có', () => {
    const hang = [{ id: 2, ten: 'Vàng' }];
    const r = P.uuDaiNhieuNhat([...MENU, MON('Z0', 'Giá 0', { gia: 0, gia_hang: [{ hang_id: 2, gia: -5 }] }), MON('Z1', 'Âm', { gia: 20000, gia_hang: [{ hang_id: 2, gia: -1000 }] })], hang, new Set(['CF']));
    return [J(r.map((x) => x.mon.ma)) === J(['TPN', 'DN']), J(r.map((x) => x.mon.ma))];
  });
  const csb = docTho('src/components/CheDoSuaBang.jsx');
  k('A3 mon.chiTiet.gioi_thieu là "doan" (nhiều dòng) và bảng sửa /admin vẽ ô nhiều dòng (textarea) cho trường "doan" của danh sách',
    (m3('mon.chiTiet').truong || {}).gioi_thieu === 'doan' && /truong\[t\] === 'doan'[\s\S]{0,80}<textarea className="cs-ta"/.test(csb), (m3('mon.chiTiet').truong || {}).gioi_thieu);

  // ── A5 ──
  const sp = C.CAN_TU_POS.find((x) => x.ma === 'menu_sp');
  k('A5 canTuPos menu_sp: co true, đủ nhu_cau, the_chat, mo_ta, cong_dung, thanh_phan (v4) + anh (v21)', !!sp && sp.co === true && J(sp.truong) === J(['data[].nhu_cau', 'data[].the_chat', 'data[].mo_ta', 'data[].cong_dung', 'data[].thanh_phan', 'data[].anh']));

  // ── nguồn ──
  const vt = docTho('src/components/VideoYT.jsx');
  k('Nguồn: VideoYT dựng iframe CHỈ khi đã bấm; allowfullscreen, loading="lazy", allow autoplay; encrypted-media; picture-in-picture', /<iframe/.test(vt) && /allowFullScreen/.test(vt) && /loading="lazy"/.test(vt) && /allow="autoplay; encrypted-media; picture-in-picture"/.test(vt) && /linkNhung\(/.test(vt));

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw);
  }
  console.log(`  (chạy hết ${Math.round(process.uptime())} giây — bộ kiểm cắt ở 120 giây)`);
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

const ANH = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 27"><rect width="48" height="27" fill="#8A6420"/><circle cx="24" cy="13" r="8" fill="#FBE3A2"/></svg>';

async function trinhDuyet(pw) {
  const { dungMay } = require('./thu_KHMUA1b.js');
  const { may, mo, chu, doi, chup, tranNgang } = await dungMay(pw, k);
  const CA = [];
  // Đè /menu; phục vụ giả YouTube (ảnh bìa + trình phát) và ghi lại mọi lời gọi tới YouTube; gieo bản nội dung đã cập nhật lên máy (kh_nd_ban).
  const dat = async ({ ctx, S }) => {
    S.yt = [];
    ctx.on('request', (r) => { if (/youtube|ytimg|youtu\.be/.test(r.url())) S.yt.push(r.url()); });
    await ctx.route(/\/api\/kh\/menu$/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: J({ success: true, data: S.menu || MENU }) }));
    if (S.gvMon) await ctx.route(/\/api\/kh\/gio-vang$/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: J({ success: true, dang_chay: true, bat_dau: '2026-10-30T20:00:00', ket_thuc: '2026-10-30T21:00:00', phan_tram: 30, mon: S.gvMon }) }));
    await ctx.route(/^https:\/\/i\.ytimg\.com\//, (r) => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: ANH }));
    await ctx.route(/youtube(-nocookie)?\.com\//, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<html><body style="background:#111"></body></html>' }));
    await ctx.addInitScript((ban) => { if (!sessionStorage.getItem('nd_gieo')) { sessionStorage.setItem('nd_gieo', '1'); localStorage.setItem('kh_nd_ban', JSON.stringify(ban)); } }, S.ban === undefined ? BAN_ND : S.ban);
  };
  const them = (ten, opt, f) => { if (!process.env.CHI_CA || ten.includes(process.env.CHI_CA)) CA.push(() => may(ten, opt, async (a) => { await dat(a); return f(a); })); };
  const vaoMon = async (t, ten) => {
    await mo(t, '/menu');
    await doi(t, async () => (await t.locator('.prod-card').count()) === MENU.length);
    await t.locator('.prod-card', { hasText: ten }).first().click();
    await doi(t, async () => (await t.locator('.detail-name').count()) === 1);
  };
  const ytPhat = (S) => S.yt.filter((u) => /youtube(-nocookie)?\.com/.test(u));

  for (const rong of [360, 390, 430]) {
    them(`trang-mon-${rong}`, { rong, gio: [] }, async ({ t, S }) => {
      await vaoMon(t, 'Trà Phổ Nhĩ');
      k(`A1 [${rong}] Trang món: mô tả POS`, (await chu(t, '.detail-desc')) === MENU[0].mo_ta, await chu(t, '.detail-desc'));
      const ingr = await t.locator('.detail-ingr').allInnerTexts();
      k(`A1 [${rong}] thành phần + công dụng POS`, ingr.length === 2 && ingr[0].includes(MENU[0].thanh_phan) && ingr[1].includes(MENU[0].cong_dung), J(ingr));
      const chip = await t.locator('.benefit-row .benefit-chip').allInnerTexts();
      k(`A1 [${rong}] chip nhu cầu từ nhu_cau[] (mã lạ bỏ) + "Hợp: Khí hư, Dương hư" từ the_chat[]`, J(chip.map((x) => x.trim())) === J(['Ngủ ngon', 'Đẹp da', 'Hợp: Khí hư, Dương hư']), J(chip));
      k(`A1 [${rong}] phần POS gắn 🔒 mon.thongTin`, (await t.locator('.detail-desc[data-nd="mon.thongTin"]').count()) === 1);
      k(`A3 [${rong}] giới thiệu (nhập ở /admin) hiện dưới thông tin POS, giữ xuống dòng`, /Câu chuyện Phổ Nhĩ\.\s*\n\s*Dùng nóng ngon hơn\./.test(await chu(t, '.mon-gt')) && (await t.locator('.mon-gt[data-nd="mon.chiTiet"]').count()) === 1, await chu(t, '.mon-gt'));
      const bia = t.locator('.yt-khung img').first();
      k(`A4 [${rong}] ảnh bìa i.ytimg.com, phủ khung (object-fit cover)`, await doi(t, () => bia.evaluate((e) => e.complete && e.naturalWidth > 0 && e.src === 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg' && getComputedStyle(e).objectFit === 'cover').catch(() => false)));
      await t.waitForTimeout(400);
      k(`A4 [${rong}] chưa bấm: 0 iframe, 0 lời gọi tới youtube.com / youtube-nocookie.com`, (await t.locator('iframe').count()) === 0 && ytPhat(S).length === 0, J(ytPhat(S)));
      const khung = await t.locator('.yt-khung').first().boundingBox();
      k(`A4 [${rong}] khung 16:9, nằm trong màn`, !!khung && Math.abs(khung.width / khung.height - 16 / 9) < 0.03 && khung.x >= 0 && khung.x + khung.width <= rong, J(khung));
      await chup(t, `trang-mon_${rong}`);
      await t.locator('.yt-khung button').first().click();
      const ifr = t.locator('.yt-khung iframe');
      k(`A4 [${rong}] bấm → iframe nocookie (playsinline, rel=0, autoplay sau khi bấm), allowfullscreen, lazy`, await doi(t, async () => (await ifr.count()) === 1)
        && (await ifr.getAttribute('src')) === `https://www.youtube-nocookie.com/embed/${ID}?playsinline=1&rel=0&modestbranding=1&autoplay=1` && (await ifr.getAttribute('allowfullscreen')) !== null
        && (await ifr.getAttribute('loading')) === 'lazy' && /picture-in-picture/.test(await ifr.getAttribute('allow')), await ifr.getAttribute('src').catch(() => ''));
      k(`A4 [${rong}] sau khi bấm mới có lời gọi tới youtube-nocookie.com (không youtube.com)`, await doi(t, async () => ytPhat(S).length > 0) && ytPhat(S).every((u) => /^https:\/\/www\.youtube-nocookie\.com\//.test(u)), J(ytPhat(S)));
      k(`A4 [${rong}] không tràn ngang`, !(await tranNgang(t)));
      await chup(t, `trang-mon-video_${rong}`);
    });
  }
  them('mon-thieu', { gio: [] }, async ({ t, S }) => {
    await vaoMon(t, 'Trà Lục Bảo');
    k('A1 món POS thiếu mọi thông tin (mã nhu cầu lạ, mô tả chỉ dấu cách) → không mô tả, không thành phần / công dụng, không chip', (await t.locator('.detail-desc, .detail-ingr, .benefit-row').count()) === 0);
    k('A1 không chữ mẫu khi POS thiếu ("đang cập nhật", "chưa có")', !/đang cập nhật|chưa có, chạm/.test(await chu(t, '#detail')));
    k('A3 món không có dòng giới thiệu → không vẽ gì thêm', (await t.locator('.mon-gt, .yt-khung').count()) === 0);
    await vaoMon(t, 'Cà Phê Đen');
    k('A4 link sai dạng → giới thiệu vẫn hiện, KHÔNG vẽ video', (await t.locator('.mon-gt').count()) === 1 && (await t.locator('.yt-khung').count()) === 0);
    k('A4 không lời gọi YouTube nào', S.yt.length === 0, J(S.yt));
  });
  for (const rong of [360, 390, 430]) {
    them(`trang-chu-${rong}`, { rong, gio: [] }, async ({ t, S }) => {
      await mo(t, '/trangchu');
      const the = t.locator('.guide-card');
      k(`A6 [${rong}] thẻ video hướng dẫn: chữ guide.t / guide.s của demo`, await doi(t, async () => (await the.count()) === 1) && /Xem cách dùng app trong 60 giây/.test(await the.innerText()) && /Đặt món, trả bằng ví/.test(await the.innerText()));
      k(`A2 [${rong}] ô nhu cầu chỉ nhóm có món theo nhu_cau[] POS`, await doi(t, async () => J(await t.locator('.need-grid .need .t').allInnerTexts()) === J(['Ngủ ngon', 'Đẹp da', 'Tỉnh táo'])), J(await t.locator('.need-grid .need .t').allInnerTexts()));
      const seg = t.locator('.hseg button');
      k(`A6 [${rong}] "Bán chạy nhất | Ưu đãi nhiều nhất"`, await doi(t, async () => J(await seg.allInnerTexts()) === J(['Bán chạy nhất', 'Ưu đãi nhiều nhất'])), J(await seg.allInnerTexts()));
      const ban = await t.locator('#home .grid2 .prod-card .prod-name').allInnerTexts();
      k(`A3 [${rong}] Bán chạy = danh sách mã ở /admin theo thứ tự (mã lạ bỏ), nhãn #1 #2`, J(ban) === J(['Cà Phê Đen', 'Trà Phổ Nhĩ']) && J(await t.locator('#home .grid2 .rk').allInnerTexts()) === J(['#1', '#2']), J(ban));
      k(`A4 [${rong}] Trang chủ chưa bấm video: 0 lời gọi youtube.com / nocookie`, ytPhat(S).length === 0, J(ytPhat(S)));
      k(`A6 [${rong}] không tràn ngang`, !(await tranNgang(t)));
      await chup(t, `trang-chu_${rong}`);
      await seg.nth(1).click();
      const dong = t.locator('.deal-list .dr');
      k(`Ưu đãi [${rong}] sắp theo số tiền tiết kiệm (Cà Phê −10.000đ trước), giá thường gạch, giá hạng`, await doi(t, async () => (await dong.count()) === 3)
        && /Cà Phê Đen/.test(await dong.first().innerText()) && (await dong.first().locator('s').innerText()) === '30.000đ' && (await dong.first().locator('.dr-p b').innerText()) === '20.000đ' && /10\.000đ/.test(await dong.first().locator('em').innerText()), await dong.first().innerText().catch(() => ''));
      k(`Ưu đãi [${rong}] không tràn ngang`, !(await tranNgang(t)));
      await chup(t, `trang-chu-uu-dai_${rong}`);
      await dong.first().click();
      k(`Ưu đãi [${rong}] chạm dòng → Trang món`, await doi(t, async () => /Cà Phê Đen/.test(await chu(t, '.detail-name'))));
      await mo(t, '/trangchu');
      k(`Ưu đãi [${rong}] mở lại Trang chủ vẫn ở "Ưu đãi nhiều nhất" (nhớ trên máy như demo)`, await doi(t, async () => (await t.locator('.hseg button.on').count()) === 1 && (await t.locator('.hseg button.on').innerText()) === 'Ưu đãi nhiều nhất' && (await t.locator('.deal-list .dr').count()) === 3));
    });
  }
  // D5 nối vào màn: Giờ vàng ĐANG chạy cho Cà Phê Đen (món tiết kiệm nhiều nhất) → Ưu đãi không hiện giá hạng của nó (quầy không giảm hạng món giờ vàng)
  them('uu-dai-gio-vang', { gio: [], S0: { gvMon: ['CF'] } }, async ({ t }) => {
    await mo(t, '/trangchu');
    await doi(t, async () => (await t.locator('.hseg button').count()) === 2);
    await t.locator('.hseg button').nth(1).click();
    const dong = t.locator('.deal-list .dr');
    await doi(t, async () => (await dong.count()) > 0);
    const ten = await dong.allInnerTexts();
    k('Ưu đãi D5 (màn thật): Giờ vàng đang chạy cho Cà Phê Đen → Ưu đãi chỉ còn 2 món, không có Cà Phê Đen', ten.length === 2 && !ten.some((x) => /Cà Phê Đen/.test(x)), J(ten));
  });
  them('huong-dan', { gio: [] }, async ({ t, S }) => {
    await mo(t, '/trangchu');
    await doi(t, async () => (await t.locator('.guide-card').count()) === 1);
    await t.evaluate(() => document.querySelector('.guide-card').closest('.phone, #root').classList.add('cms-on'));
    k('Chế độ sửa (lớp cms-on, như demo dòng 1595): ✕ ẩn — người sửa không ẩn thẻ vĩnh viễn trên máy mình', !(await t.locator('.gc-x').isVisible()));
    await t.evaluate(() => document.querySelector('.cms-on').classList.remove('cms-on'));
    await t.locator('.guide-card').click();
    const hang = t.locator('.gd-row');
    k('A6 bấm thẻ → bảng danh sách video: chỉ video có link đúng (1), tên + thời lượng, ảnh bìa', await doi(t, async () => (await hang.count()) === 1) && /Đặt món và trả bằng ví/.test(await hang.innerText()) && /1 phút/.test(await hang.innerText()) && (await hang.locator('img').count()) === 1);
    k('A4 mở bảng: chưa có iframe, chưa gọi trình phát', (await t.locator('iframe').count()) === 0 && ytPhat(S).length === 0, J(ytPhat(S)));
    await chup(t, 'huong-dan-bang_390');
    await hang.click();
    k('A4 bấm một video → iframe nocookie trong bảng', await doi(t, async () => (await t.locator('.bang-noi iframe').count()) === 1) && /^https:\/\/www\.youtube-nocookie\.com\/embed\/dQw4w9WgXcQ\?playsinline=1/.test(await t.locator('.bang-noi iframe').getAttribute('src')));
    k('A4 bảng có video không tràn ngang', !(await tranNgang(t)));
    await chup(t, 'huong-dan-phat_390');
    await t.keyboard.press('Escape');
    await doi(t, async () => (await t.locator('.bang-noi').count()) === 0);
    await t.locator('.guide-card .gc-x').click();
    k('× ẩn thẻ', await doi(t, async () => (await t.locator('.guide-card').count()) === 0));
    await t.reload(); await t.waitForSelector('.phone');
    await doi(t, async () => (await t.locator('.hseg').count()) === 1);
    k('× nhớ trên máy: tải lại vẫn ẩn', (await t.locator('.guide-card').count()) === 0);
  });
  them('khong-link', { gio: [], S0: { ban: { so_ban: 8, gia_tri: { 'guide.ds': [{ ten: 'Hỏng', thoi_luong: '', youtube: 'abc' }] } } } }, async ({ t }) => {
    await mo(t, '/trangchu');
    await doi(t, async () => (await t.locator('.need-grid').count()) === 1);
    k('A6 không link YouTube đúng nào → ẩn thẻ hướng dẫn', (await t.locator('.guide-card').count()) === 0);
    k('A3 home.banChay trống → chỉ còn "Ưu đãi nhiều nhất"', J(await t.locator('.hseg button').allInnerTexts()) === J(['Ưu đãi nhiều nhất']) && (await t.locator('.deal-list .dr').count()) === 3);
  });
  them('loc-nhu-cau', { gio: [] }, async ({ t }) => {
    await mo(t, '/trangchu');
    await doi(t, async () => (await t.locator('.need-grid .need').count()) === 3);
    await t.locator('.need-grid .need', { hasText: 'Đẹp da' }).click();
    k('A2 Trang chủ → Menu lọc "Đẹp da": đúng món có dep_da trong nhu_cau[] POS', await doi(t, async () => J(await t.locator('#catalog .prod-card .prod-name').allInnerTexts()) === J(['Trà Phổ Nhĩ', 'Dưỡng Nhan Lộ'])), J(await t.locator('#catalog .prod-card .prod-name').allInnerTexts()));
    k('A2 thẻ món Menu: nhãn nhu cầu từ POS', /Đẹp da/.test(await chu(t, '#catalog .prod-card .prod-tags')));
  });

  for (const ca of CA) await ca();
}
