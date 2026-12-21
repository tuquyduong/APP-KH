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
// v52 (KH-NHAN-MON): Bán chạy = món POS gắn nhãn ma "ban_chay" (thay danh sách /admin home.banChay đã bỏ).
const NHAN_BAN = { ma: 'ban_chay', ten: 'Bán chạy', mau: '#8E1B4C', mau_chu: '#FFFFFF' };
// KH-DOT-CO (chủ quán 22:10 11.12): "Ưu đãi nhiều nhất" CHỈ món có `uu_dai` (v54) — món mẫu mang uu_dai cùng số giảm như trước (CF 33% · TPN 11% · DN 10%).
const UU = (gia, pt) => ({ gia, pt, hang: [{ hang_id: 2, gia, pt }] });
// Hợp đồng v54: `uu_dai` không `dot` chỉ có thể là Giờ vàng → món mẫu giảm của ĐỢT mang thêm `dot` + `gia_dot` (soát KH-GV-TRONG-TAB 21.12).
const DOT = (gia, pt) => ({ dot: { ten: 'Khai trương', pt, cong_hang: false, den: null }, gia_dot: gia, uu_dai: UU(gia, pt) });
const MENU = [
  MON('TPN', 'Trà Phổ Nhĩ', { gia_hang: [{ hang_id: 2, gia: 40000 }], nhu_cau: ['ngu_ngon', 'ma_la', 'dep_da'], the_chat: ['khi_hu', 'khong_co', 'duong_hu'],
    mo_ta: 'Trà ủ lâu năm, vị êm.', cong_dung: 'Ấm bụng sau bữa ăn.', thanh_phan: 'Lá trà phổ nhĩ, táo đỏ.',
    gioi_thieu: 'Câu chuyện Phổ Nhĩ.\nDùng nóng ngon hơn.', youtube: `https://youtube.com/shorts/${ID}`, nhan: [NHAN_BAN], ...DOT(40000, 11) }), // v42: giới thiệu + video từ POS · v52 nhãn Bán chạy · v54 uu_dai (KH-DOT-CO)
  MON('TLB', 'Trà Lục Bảo', { gia: 30000, nhu_cau: ['khong_ro'], mo_ta: '   ', cong_dung: null, thanh_phan: '' }),
  MON('CF', 'Cà Phê Đen', { nhom: 'cf', nhom_ten: 'Cà phê', gia: 30000, gia_hang: [{ hang_id: 2, gia: 20000 }], nhu_cau: ['tinh_tao'], gioi_thieu: 'Cà phê rang mộc.', youtube: 'https://evil.example/watch?v=dQw4w9WgXcQ', nhan: [NHAN_BAN], ...DOT(20000, 33) }),
  MON('DN', 'Dưỡng Nhan Lộ', { gia: 50000, gia_hang: [{ hang_id: 2, gia: 45000 }], nhu_cau: ['dep_da'], ...DOT(45000, 10) }),
];
const GUIDE = [
  { ten: 'Đặt món và trả bằng ví', thoi_luong: '1 phút', youtube: `https://www.youtube.com/watch?v=${ID}` },
  { ten: 'Video hỏng', thoi_luong: '30 giây', youtube: 'khong-phai-link' },
];
const BAN_ND = { so_ban: 7, gia_tri: { 'guide.ds': GUIDE } };
const DS_QUAN = [{ ma: 'CF' }, { ma: 'KHONG_CO' }, { ma: 'TPN' }]; // danh sách mã kiểu /admin (goiY.mon) cho dsBanChay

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
  await thu('A1 nhuCauMon(mon, danh sách nhu cầu): mã POS → nhu cầu (6 cũ khi POS chưa có v37); mã lạ bỏ qua, trùng bỏ, giữ thứ tự POS; thiếu / không mảng → [] (KH-NHU-CAU-2)', () => {
    const cu = L.layNhuCauDs({ data: [] }), t = (m) => P.nhuCauMon(m, cu).map((x) => x.ten);
    const r = [t(MENU[0]), t(MENU[1]), t({ nhu_cau: ['dep_da', 'dep_da', 7] }), t({}), t({ nhu_cau: 'ngu_ngon' }), t(null)];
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
  await thu('A2 locTheoNhuCau(ds, MÃ): theo nhu_cau[] POS; món không mã nào không vào (KH-NHU-CAU-2: lọc theo mã, không theo tên)', () => {
    const r = [L.locTheoNhuCau(MENU, 'dep_da').map((m) => m.ma), L.locTheoNhuCau(MENU, 'tinh_tao').map((m) => m.ma), L.locTheoNhuCau(MENU, 'bo_khi').map((m) => m.ma)];
    return [J(r) === J([['TPN', 'DN'], ['CF'], []]), J(r)];
  });
  await thu('A2 nhuCauCoMon(dsNhuCau, ds): chỉ giữ ô có món (Ngủ ngon, Đẹp da, Tỉnh táo); menu rỗng → []', () => {
    const r = L.nhuCauCoMon(NC, MENU).map((n) => n.ten);
    return [J(r) === J(['Ngủ ngon', 'Đẹp da', 'Tỉnh táo']) && L.nhuCauCoMon(NC, []).length === 0, J(r)];
  });

  // ── A3 /admin ──
  const m3 = (x) => DM[x] || {};
  k('A3 v42 (KH-HD-42): mục /admin mon.chiTiet đã BỎ — giới thiệu dài + video nhập ở POS (chủ quán 07.12 15:51)', !DM['mon.chiTiet']);
  k('A3 guide.ds: danh sách { ten, thoi_luong, youtube } ở Trang chủ, macDinh [] (không link → ẩn thẻ); guide.t / guide.s theo demo; hien.home.guide',
    m3('guide.ds').loai === 'danhsach' && J(Object.keys(m3('guide.ds').truong || {})) === J(['ten', 'thoi_luong', 'youtube']) && J(m3('guide.ds').macDinh) === '[]' && m3('guide.ds').man === 'Trang chủ'
      && m3('guide.t').macDinh === 'Xem cách dùng app trong 60 giây' && m3('guide.s').macDinh === 'Đặt món, trả bằng ví, Giờ vàng, nhắc việc' && m3('hien.home.guide').loai === 'battat');
  k('A3 home.banChay ĐÃ BỎ (v52 KH-NHAN-MON: Bán chạy chỉ theo nhãn POS — một nguồn); home.feat.mon không có; khối vẫn bật / tắt bằng hien.home.feat (khoá SECS của demo)',
    !DM['home.banChay'] && !DM['home.feat.mon'] && m3('hien.home.feat').loai === 'battat');
  k('A3 mon.thongTin: mục khoá 🔒 chỉ đúng chỗ POS (v42; tên ô đổi 07.12 NHAN-RO-1: … › (món) › Mô tả hiển thị trên web), gồm cả giới thiệu dài + video', m3('mon.thongTin').khoaBoi === 'pos' && m3('mon.thongTin').chiDuong === 'POS › Kho › Thiết lập › Món & công thức › (món) › Mô tả hiển thị trên web' && /giới thiệu dài, video/.test(m3('mon.thongTin').ten || ''), m3('mon.thongTin').chiDuong);
  k('A3 chữ mới đều có mục: home.seg.ban / home.seg.uu (demo), mon.hop, guide.tieuDe, guide.dong, lớp phủ video (video.xemGT / datMon / dong / gioiThieu, guide.nhan / daHieu) — home.deal.tag / tiet bỏ 11.12 (tab Ưu đãi dạng lưới, KH-MENU-HL-2)',
    ['home.seg.ban', 'home.seg.uu', 'mon.hop', 'guide.tieuDe', 'guide.dong', 'video.xemGT', 'video.datMon', 'video.dong', 'video.gioiThieu', 'guide.nhan', 'guide.daHieu'].every((x) => DM[x] && DM[x].loai === 'chu')
      && m3('home.seg.ban').macDinh === 'Bán chạy nhất' && m3('home.seg.uu').macDinh === 'Ưu đãi nhiều nhất'
      && !DM['home.deal.tag'] && !DM['home.deal.tiet'] // KH-MENU-HL-2: hết danh sách Ưu đãi → hai chữ đó không còn chỗ hiện, bỏ khỏi /admin (không để mục chết)
      && m3('video.xemGT').macDinh === '▶ Xem giới thiệu' && m3('video.datMon').macDinh === 'Đặt món này' && m3('guide.daHieu').macDinh === 'Đã hiểu'
      && m3('guide.nhan').macDinh === 'Video hướng dẫn · Tứ Quý Đường' && !DM['video.xem']
      && !DM['home.rk']); // KH-NHAN-MON: nhãn thứ hạng #1 #2 chỉ có với danh sách /admin — bỏ cùng danh sách
  k('A3 video.gia: mục khoá 🔒 "POS › …" (giá trên dải dưới lớp phủ lấy từ POS, không sửa ở /admin)', m3('video.gia').khoaBoi === 'pos' && /^POS ›/.test(m3('video.gia').chiDuong || ''), m3('video.gia').chiDuong);
  k('A3 kiemDanhMuc sạch', ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 3).join(' | '));
  k('A3 tới được ở /admin: Trang món ↔ tuyến mon, Trang chủ ↔ trangchu (manNhom.js)', MN.NHOM_THEO_TRANG.mon.includes(m3('mon.thongTin').man) && MN.NHOM_THEO_TRANG.trangchu.includes(m3('guide.ds').man) && MN.NHOM_THEO_TRANG.trangchu.includes(m3('home.seg.ban').man));
  await thu('A3 v42: giới thiệu + link video đọc từ /menu (chuMon / linkVideoMon); chỉ chuỗi, cắt khoảng trắng; thiếu → ""', () => {
    const ok = ND.hopLe(m3('guide.ds'), GUIDE);
    const r = [P.chuMon(MENU[0], 'gioi_thieu'), P.linkVideoMon(MENU[0]), P.linkVideoMon({ youtube: '  https://youtu.be/x  ' }), P.linkVideoMon({ youtube: 5 }), P.linkVideoMon({}), P.linkVideoMon(null)];
    return [ok && r[0] === 'Câu chuyện Phổ Nhĩ.\nDùng nóng ngon hơn.' && r[1] === `https://youtube.com/shorts/${ID}` && r[2] === 'https://youtu.be/x' && r[3] === '' && r[4] === '' && r[5] === '', J(r)];
  });
  await thu('A3 dsBanChay: theo thứ tự chủ quán chọn, bỏ mã không có trên menu', () => {
    const r = P.dsBanChay(DS_QUAN, MENU).map((m) => m.ma);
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
  k('A4 linkNhung (Trang món, như demo openVideo): nocookie + autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1&loop=1&playlist=<mã>',
    Y.linkNhung && Y.linkNhung(ID, true) === `https://www.youtube-nocookie.com/embed/${ID}?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1&loop=1&playlist=${ID}`, Y.linkNhung && Y.linkNhung(ID, true));
  k('A4 linkNhung (video hướng dẫn, như demo openGuide): không loop / playlist',
    Y.linkNhung && Y.linkNhung(ID) === `https://www.youtube-nocookie.com/embed/${ID}?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1`, Y.linkNhung && Y.linkNhung(ID));
  k('A4 anhBia: https://i.ytimg.com/vi/<mã>/hqdefault.jpg', Y.anhBia && Y.anhBia(ID) === `https://i.ytimg.com/vi/${ID}/hqdefault.jpg`);

  // ── Ưu đãi nhiều nhất ──
  await thu('Ưu đãi (KH-DOT-CO): CHỈ món có uu_dai, % giảm lớn trước; giá hạng thấp hơn mà không uu_dai / hết hàng / pt sai kiểu → không có; tối đa 5', () => {
    const ds = [...MENU, MON('X1', 'Chỉ giá hạng', { gia: 10000, gia_hang: [{ hang_id: 2, gia: 1000 }] }), MON('X2', 'Hết', { con_hang: false, uu_dai: UU(1000, 90) }),
      MON('X4', 'pt hỏng', { uu_dai: { gia: 1000, pt: '90', hang: [] } })];
    const r = P.uuDaiNhieuNhat(ds, 5, { id: 2, ten: 'Vàng' });
    const nhieu = P.uuDaiNhieuNhat(Array.from({ length: 8 }, (_, i) => MON(`M${i}`, `M${i}`, { uu_dai: UU(40000 - i * 1000, i + 1) })), 5, null);
    return [J(r.map((x) => [x.mon.ma, x.gia, x.giaUuDai, x.pt])) === J([['CF', 30000, 20000, 33], ['TPN', 45000, 40000, 11], ['DN', 50000, 45000, 10]])
      && nhieu.length === 5 && nhieu[0].mon.ma === 'M7' && J(P.uuDaiNhieuNhat(MENU.map(({ uu_dai: _b, ...m }) => m), 5, null)) === '[]', J(r.map((x) => x.mon.ma))];
  });

  await thu('Ưu đãi (KH-DOT-CO): món Giờ vàng đang chạy có uu_dai (POS) VẪN vào (thôi luật D5 bỏ món); pt 0 / giá âm → không có', () => {
    const r = P.uuDaiNhieuNhat([...MENU, MON('Z0', 'pt 0', { uu_dai: { gia: 1000, pt: 0, hang: [] } }), MON('Z1', 'Âm', { uu_dai: { gia: -1000, pt: 50, hang: [] } })], 5, null);
    return [J(r.map((x) => x.mon.ma)) === J(['CF', 'TPN', 'DN']), J(r.map((x) => x.mon.ma))];
  });
  const csb = docTho('src/components/CheDoSuaBang.jsx');
  k('A3 bảng sửa /admin vẽ ô nhiều dòng (textarea) cho trường "doan" của danh sách', /truong\[t\] === 'doan'[\s\S]{0,80}<textarea className="cs-ta"/.test(csb));

  // ── A5 ──
  const sp = C.CAN_TU_POS.find((x) => x.ma === 'menu_sp');
  k('A5 canTuPos menu_sp: co true, đủ nhu_cau, the_chat, mo_ta, cong_dung, thanh_phan (v4) + anh (v21) + gioi_thieu, youtube (v42)', !!sp && sp.co === true && J(sp.truong) === J(['data[].nhu_cau', 'data[].the_chat', 'data[].mo_ta', 'data[].cong_dung', 'data[].thanh_phan', 'data[].anh', 'data[].gioi_thieu', 'data[].youtube']));

  // ── nguồn ──
  const vt = docTho('src/components/VideoYT.jsx');
  k('Nguồn: LopPhuVideo dựng iframe nocookie CHỈ khi lớp phủ mở (không nạp trước); allowfullscreen; allow autoplay; encrypted-media; picture-in-picture; fullscreen; không còn khung tại chỗ',
    /export default function LopPhuVideo/.test(vt) && /<iframe/.test(vt) && /allowFullScreen/.test(vt) && /allow="autoplay; encrypted-media; picture-in-picture; fullscreen"/.test(vt) && /linkNhung\(/.test(vt)
      && !/yt-khung|useState/.test(vt) && !/yt-khung/.test(docTho('src/giaoDien/video.css')) && !/<VideoYT\b/.test(docTho('src/pages/TrangMon.jsx') + docTho('src/components/TheHuongDan.jsx')));
  const maVt = vt.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter((d) => !/^\s*(\/\/|\*)/.test(d)).join('\n'); // chỉ mã, không chú thích (chú thích không làm ca xanh)
  k('Nguồn: lớp phủ đóng bằng Esc bắt ở window pha capture + stopImmediatePropagation (trước bảng bên dưới) và Back của máy (dungGiuBack)',
    /e\.key === 'Escape'\) \{ e\.stopImmediatePropagation\(\); dong\(\)/.test(maVt) && /window\.addEventListener\('keydown', phim, true\)/.test(maVt) && /^\s*dungGiuBack\(true, dong\);/m.test(maVt));
  k('Nguồn: iframe CHỈ vẽ sau khi khách bấm — TrangMon `{xemVideo && maVideo && (<LopPhuVideo` và nút ▶ đặt state; TheHuongDan `{dang && (<LopPhuVideo` (cổng GitHub không có Chromium vẫn đỏ khi nạp trước)',
    /\{xemVideo && maVideo && \(\s*<LopPhuVideo/.test(docTho('src/pages/TrangMon.jsx')) && /onClick=\{\(e\) => \{ e\.stopPropagation\(\); datXemVideo\(true\); \}\}/.test(docTho('src/pages/TrangMon.jsx'))
      && /\{dang && \(\s*<LopPhuVideo/.test(docTho('src/components/TheHuongDan.jsx')));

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
      S.giaMon = (await t.locator('.ladd .me b, .detail-price-row .now').first().innerText().catch(() => '')).trim();
      k(`A1 [${rong}] Trang món: mô tả POS`, (await chu(t, '.detail-desc')) === MENU[0].mo_ta, await chu(t, '.detail-desc'));
      const ingr = await t.locator('.detail-ingr').allInnerTexts();
      k(`A1 [${rong}] thành phần + công dụng POS`, ingr.length === 2 && ingr[0].includes(MENU[0].thanh_phan) && ingr[1].includes(MENU[0].cong_dung), J(ingr));
      const chip = await t.locator('.benefit-row .benefit-chip').allInnerTexts();
      k(`A1 [${rong}] chip nhu cầu từ nhu_cau[] (mã lạ bỏ) + "Hợp: Khí hư, Dương hư" từ the_chat[]`, J(chip.map((x) => x.trim())) === J(['Ngủ ngon', 'Đẹp da', 'Hợp: Khí hư, Dương hư']), J(chip));
      k(`A1 [${rong}] phần POS gắn 🔒 mon.thongTin`, (await t.locator('.detail-desc[data-nd="mon.thongTin"]').count()) === 1);
      k(`A3 [${rong}] giới thiệu dài (POS gioi_thieu, v42) hiện dưới thông tin POS, giữ xuống dòng, 🔒 mon.thongTin`, /Câu chuyện Phổ Nhĩ\.\s*\n\s*Dùng nóng ngon hơn\./.test(await chu(t, '.mon-gt')) && (await t.locator('.mon-gt[data-nd="mon.thongTin"]').count()) === 1, await chu(t, '.mon-gt'));
      const play = t.locator('.detail-hero .v-play');
      k(`A1 [${rong}] nút "▶ Xem giới thiệu" nằm TRÊN ảnh món (góc dưới trái, như demo), sửa được ở /admin (video.xemGT); không còn khung video tại chỗ`,
        (await play.count()) === 1 && (await chu(t, '.detail-hero .v-play')) === '▶ Xem giới thiệu' && (await play.getAttribute('data-nd')) === 'video.xemGT' && (await t.locator('.yt-khung').count()) === 0
        && await play.evaluate((e) => { const h = e.parentElement.getBoundingClientRect(), b = e.getBoundingClientRect(); return Math.abs(b.left - h.left - 12) < 1.5 && Math.abs(h.bottom - b.bottom - 12) < 1.5; }));
      await t.waitForTimeout(400);
      k(`A3 [${rong}] chưa bấm: 0 iframe, 0 lời gọi tới youtube.com / youtube-nocookie.com`, (await t.locator('iframe').count()) === 0 && ytPhat(S).length === 0, J(ytPhat(S)));
      await chup(t, `trang-mon_${rong}`);
      await play.click();
      const lop = t.locator('.phone > .vp.yt'), ifr = lop.locator('iframe');
      k(`A1 [${rong}] bấm → lớp phủ toàn màn trong .phone, iframe nocookie đúng tham số demo (autoplay mute playsinline rel modestbranding loop playlist), allowfullscreen`,
        await doi(t, async () => (await ifr.count()) === 1)
        && (await ifr.getAttribute('src')) === `https://www.youtube-nocookie.com/embed/${ID}?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1&loop=1&playlist=${ID}` && (await ifr.getAttribute('allowfullscreen')) !== null
        && /picture-in-picture/.test(await ifr.getAttribute('allow')) && await lop.evaluate((e) => { const a = e.getBoundingClientRect(), b = e.parentElement.getBoundingClientRect(); return Math.abs(a.width - b.width) < 1 && Math.abs(a.height - b.height) < 1 && getComputedStyle(e).backgroundColor === 'rgb(17, 17, 17)'; }),
        await ifr.getAttribute('src').catch(() => ''));
      k(`A3 [${rong}] sau khi bấm mới có lời gọi tới youtube-nocookie.com (không youtube.com)`, await doi(t, async () => ytPhat(S).length > 0) && ytPhat(S).every((u) => /^https:\/\/www\.youtube-nocookie\.com\//.test(u)), J(ytPhat(S)));
      const dai = lop.locator('.vp-b.yt');
      const gia = (await chu(t, '.vp-b.yt span')).trim();
      k(`A1 [${rong}] dải dưới: tên món · giá khách thấy (cùng giá Trang món: ${S.giaMon}) · nút "Đặt món này"; ✕ có nhãn "Đóng"`,
        (await chu(t, '.vp-b.yt b')) === 'Trà Phổ Nhĩ' && gia === S.giaMon && (await chu(t, '.vp-b.yt button')) === 'Đặt món này' && (await lop.locator('.vp-x').getAttribute('aria-label')) === 'Đóng'
        && (await lop.locator('.vp-b.yt button').getAttribute('data-nd')) === 'video.datMon' && (await dai.locator('span').getAttribute('data-nd-khoa')) === 'pos', gia);
      k(`A4 [${rong}] không tràn ngang; ✕ và dải dưới nằm trọn trong màn`, !(await tranNgang(t)) && await lop.evaluate((e) => { const p = e.getBoundingClientRect(); return ['.vp-x', '.vp-b'].every((q) => { const r = e.querySelector(q).getBoundingClientRect(); return r.left >= p.left - 0.5 && r.right <= p.right + 0.5 && r.top >= p.top && r.bottom <= p.bottom + 0.5; }); }));
      await t.evaluate(() => document.documentElement.style.setProperty('--an-tren', '47px'));
      k(`A4 [${rong}] vùng tai thỏ (--an-tren 47px): ✕ hạ xuống tránh tai thỏ, không bị che`, (await lop.locator('.vp-x').boundingBox()).y >= 47 + 50 - 0.5);
      await t.evaluate(() => document.documentElement.style.removeProperty('--an-tren'));
      await chup(t, `trang-mon-video_${rong}`);
      await lop.locator('.vp-x').click();
      k(`A1 [${rong}] ✕ đóng: lớp phủ và iframe gỡ hết (video dừng), ở lại Trang món`, await doi(t, async () => (await t.locator('.vp').count()) === 0 && (await t.locator('iframe').count()) === 0) && (await t.locator('.detail-name').count()) === 1);
      if (rong === 390) {
        await play.click(); await doi(t, async () => (await ifr.count()) === 1);
        await t.keyboard.press('Escape');
        k('A1 [390] Esc đóng lớp phủ, gỡ iframe', await doi(t, async () => (await t.locator('.vp').count()) === 0 && (await t.locator('iframe').count()) === 0));
        const dc = t.url();
        await play.click(); await doi(t, async () => (await ifr.count()) === 1);
        await t.goBack();
        k('A1 [390] Back của máy đóng lớp phủ, gỡ iframe, vẫn ở đúng Trang món (cùng địa chỉ)', await doi(t, async () => (await t.locator('.vp').count()) === 0 && (await t.locator('iframe').count()) === 0) && t.url() === dc && (await t.locator('.detail-name').count()) === 1, t.url());
        await play.click(); await doi(t, async () => (await ifr.count()) === 1);
        await lop.locator('.vp-b.yt button').click();
        k('A1 [390] "Đặt món này" đóng lớp phủ, ở lại Trang món (khách đang ở đó rồi)', await doi(t, async () => (await t.locator('.vp').count()) === 0 && (await t.locator('iframe').count()) === 0) && (await t.locator('.detail-name').count()) === 1);
        await t.goBack();
        k('A1 [390] lịch sử không bị dư: Back sau khi đóng bằng nút quay về màn trước (Menu), không kẹt ở Trang món', await doi(t, async () => (await t.locator('.detail-name').count()) === 0 && (await t.locator('.prod-card').count()) > 0), t.url());
        await vaoMon(t, 'Trà Phổ Nhĩ');
        await t.evaluate(() => document.querySelector('.phone').classList.add('cms-on'));
        k('A1 [390] Chế độ sửa (cms-on): nút ▶ ẩn như demo (!CMS.on)', !(await play.isVisible()));
        await t.evaluate(() => document.querySelector('.phone').classList.remove('cms-on'));
      }
    });
  }
  them('mon-thieu', { gio: [] }, async ({ t, S }) => {
    await vaoMon(t, 'Trà Lục Bảo');
    k('A1 món POS thiếu mọi thông tin (mã nhu cầu lạ, mô tả chỉ dấu cách) → khách KHÔNG THẤY mô tả, thành phần / công dụng, chip (ô trống chỉ hiện ở Chế độ sửa — KH-GT-MON-1 / v42)', (await t.locator('.detail-desc:visible, .detail-ingr:visible, .benefit-row:visible').count()) === 0);
    k('A1 không chữ mẫu khi POS thiếu ("đang cập nhật", "chưa có")', !/đang cập nhật|chưa có, chạm/.test(await chu(t, '#detail')));
    k('A3 món không có giới thiệu → không vẽ .mon-gt, không nút ▶', (await t.locator('.mon-gt, .v-play').count()) === 0);
    await t.evaluate(() => document.querySelector('.phone').classList.add('cms-on'));
    k('A3 Chế độ sửa (cms-on): MỘT ô trống 🔒 mon.thongTin chỉ đường POS (v42 — không còn ô ✎ Giới thiệu)', (await t.locator('.detail-desc.trong:visible[data-nd="mon.thongTin"]').count()) === 1 && (await t.locator('.mon-gt').count()) === 0);
    await t.evaluate(() => document.querySelector('.phone').classList.remove('cms-on'));
    await vaoMon(t, 'Cà Phê Đen');
    k('A4 link sai dạng → giới thiệu vẫn hiện, KHÔNG vẽ video', (await t.locator('.mon-gt').count()) === 1 && (await t.locator('.v-play').count()) === 0);
    k('A4 không lời gọi YouTube nào', S.yt.length === 0, J(S.yt));
  });
  them('mon-khong-gia', { gio: [], S0: { menu: [MON('KG', 'Món Chưa Giá', { gia: null, youtube: `https://youtu.be/${ID}` })] } }, async ({ t }) => {
    await mo(t, '/menu');
    await doi(t, async () => (await t.locator('.prod-card').count()) === 1);
    await t.locator('.prod-card').first().click();
    await doi(t, async () => (await t.locator('.detail-name').count()) === 1);
    k('A6 món có link nhưng chưa có giới thiệu: không .mon-gt, vẫn có nút ▶', (await t.locator('.mon-gt').count()) === 0 && (await t.locator('.detail-hero .v-play').count()) === 1);
    await t.locator('.detail-hero .v-play').click();
    k('A1 giá POS không đọc được → dải dưới chỉ có tên món + nút, KHÔNG hiện giá / số bịa (K3)', await doi(t, async () => (await t.locator('.vp-b.yt b').count()) === 1) && (await chu(t, '.vp-b.yt b')) === 'Món Chưa Giá'
      && (await t.locator('.vp-b.yt span').count()) === 0 && !/NaN|undefined|null|0đ/.test(await chu(t, '.vp-b.yt')), await chu(t, '.vp-b.yt'));
  });
  for (const rong of [360, 390, 430]) {
    them(`trang-chu-${rong}`, { rong, gio: [] }, async ({ t, S }) => {
      await mo(t, '/trangchu');
      const the = t.locator('.guide-card');
      k(`A6 [${rong}] thẻ video hướng dẫn: chữ guide.t / guide.s của demo`, await doi(t, async () => (await the.count()) === 1) && /Xem cách dùng app trong 60 giây/.test(await the.innerText()) && /Đặt món, trả bằng ví/.test(await the.innerText()));
      k(`A2 [${rong}] ô nhu cầu chỉ nhóm có món theo nhu_cau[] POS`, await doi(t, async () => J(await t.locator('.need-grid .need .t').allInnerTexts()) === J(['Ngủ ngon', 'Đẹp da', 'Tỉnh táo'])), J(await t.locator('.need-grid .need .t').allInnerTexts()));
      // KH-UUDAI-GON PA-A (chủ quán 12.12): Trang chủ bỏ tab "Ưu đãi nhiều nhất"; POS giả chỉ gắn nhãn Bán chạy → MỘT nhóm → tiêu đề khối, không hàng tab
      const tdBan = t.locator('#home .sec-head h2[data-nd="home.seg.ban"]');
      k(`A6 [${rong}] chỉ một nhóm "Bán chạy nhất" → tiêu đề khối (không hàng tab, không tab Ưu đãi nhiều nhất)`, await doi(t, async () => (await tdBan.count()) === 1) && (await tdBan.innerText()) === 'Bán chạy nhất' && (await t.locator('#home .hseg').count()) === 0);
      const ban = await t.locator('#home .grid2 .prod-card .prod-name').allInnerTexts();
      k(`A3 [${rong}] Bán chạy = món POS gắn nhãn "ban_chay" theo thứ tự menu (v52); không nhãn thứ hạng #1 #2; chip nhãn POS trên thẻ`, J(ban) === J(['Trà Phổ Nhĩ', 'Cà Phê Đen']) && (await t.locator('#home .grid2 .rk').count()) === 0
        && J(await t.locator('#home .grid2 .prod-card .nhan-chip').allInnerTexts()) === J(['Bán chạy', 'Bán chạy']), J(ban));
      k(`A4 [${rong}] Trang chủ chưa bấm video: 0 lời gọi youtube.com / nocookie`, ytPhat(S).length === 0, J(ytPhat(S)));
      k(`A6 [${rong}] không tràn ngang`, !(await tranNgang(t)));
      await chup(t, `trang-chu_${rong}`);
      await mo(t, '/uudai'); // món đang giảm: lưới "Ưu đãi mới" của tab Ưu đãi (cùng hàm uuDaiNhieuNhat — KH-UUDAI-GON)
      const dong = t.locator('#rewards .ud-luoi > .prod-card:not(.ud-o)');
      k(`Ưu đãi [${rong}] lưới Ưu đãi mới: thẻ món sắp theo % giảm uu_dai (Cà Phê Đen 33% trước — KH-DOT-CO)`, await doi(t, async () => (await dong.count()) === 3)
        && /Cà Phê Đen/.test(await dong.first().locator('.prod-name').innerText()) && (await t.locator('.deal-list').count()) === 0, await dong.first().innerText().catch(() => ''));
      k(`Ưu đãi [${rong}] không tràn ngang`, !(await tranNgang(t)));
      await chup(t, `uu-dai-moi_${rong}`);
      await dong.first().click();
      k(`Ưu đãi [${rong}] chạm thẻ → Trang món`, await doi(t, async () => /Cà Phê Đen/.test(await chu(t, '.detail-name'))));
    });
  }
  // KH-DOT-CO (22:10 11.12): Giờ vàng ĐANG chạy cho Cà Phê Đen — món có uu_dai (POS gửi) vẫn ở Ưu đãi nhiều nhất (thôi luật D5 bỏ món khỏi danh sách)
  // Luật chủ quán 20.12 (KH-GV-TRONG-TAB): món chỉ giảm nhờ Giờ vàng thì KHÔNG ở đây; Cà Phê Đen có ĐỢT −33% (Giờ vàng không rẻ hơn) → vẫn ở đây với số đợt.
  them('uu-dai-gio-vang', { gio: [], S0: { gvMon: ['CF'] } }, async ({ t }) => {
    await mo(t, '/uudai'); // KH-UUDAI-GON: món đang giảm ở lưới "Ưu đãi mới"
    const dong = t.locator('#rewards .ud-luoi > .prod-card:not(.ud-o) .prod-name');
    await doi(t, async () => (await dong.count()) > 0);
    const ten = await dong.allInnerTexts();
    k('Ưu đãi mới (màn thật, KH-DOT-CO): Giờ vàng đang chạy cho Cà Phê Đen (món có đợt −33%) → món vẫn trong lưới theo uu_dai đợt của POS (3 món, Cà Phê Đen đầu)', ten.length === 3 && /Cà Phê Đen/.test(ten[0]), J(ten));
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
    const lop = t.locator('.phone > .vp.yt'), ifr = lop.locator('iframe');
    k('A2 bấm một video → lớp phủ toàn màn (cùng lớp phủ Trang món) với iframe nocookie đúng tham số demo (không loop)', await doi(t, async () => (await ifr.count()) === 1)
      && (await ifr.getAttribute('src')) === `https://www.youtube-nocookie.com/embed/${ID}?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1` && (await t.locator('.bang-noi iframe').count()) === 0, await ifr.getAttribute('src').catch(() => ''));
    k('A2 dải dưới: tên video · "Video hướng dẫn · Tứ Quý Đường" · nút "Đã hiểu" (sửa được ở /admin)', (await chu(t, '.vp-b.yt b')) === 'Đặt món và trả bằng ví' && /Video hướng dẫn · Tứ Quý Đường/.test(await chu(t, '.vp-b.yt span'))
      && (await chu(t, '.vp-b.yt button')) === 'Đã hiểu' && (await lop.locator('.vp-b.yt button').getAttribute('data-nd')) === 'guide.daHieu' && (await lop.locator('.vp-b.yt small').getAttribute('data-nd')) === 'guide.nhan');
    k('A4 lớp phủ video hướng dẫn không tràn ngang', !(await tranNgang(t)));
    await chup(t, 'huong-dan-phat_390');
    await t.keyboard.press('Escape');
    k('A2 Esc đóng lớp phủ trước (gỡ iframe), bảng danh sách vẫn mở', await doi(t, async () => (await t.locator('.vp').count()) === 0 && (await t.locator('iframe').count()) === 0) && (await t.locator('.bang-noi').count()) === 1);
    await hang.click(); await doi(t, async () => (await ifr.count()) === 1);
    await lop.locator('.vp-b.yt button').click();
    k('A2 "Đã hiểu" đóng lớp phủ, gỡ iframe, quay về bảng danh sách', await doi(t, async () => (await t.locator('.vp').count()) === 0 && (await t.locator('iframe').count()) === 0) && (await t.locator('.bang-noi').count()) === 1);
    await t.keyboard.press('Escape');
    await doi(t, async () => (await t.locator('.bang-noi').count()) === 0);
    await t.locator('.guide-card .gc-x').click();
    k('× ẩn thẻ', await doi(t, async () => (await t.locator('.guide-card').count()) === 0));
    await t.reload(); await t.waitForSelector('.phone');
    await doi(t, async () => (await t.locator('#home .grid2 .prod-card').count()) > 0);
    k('× nhớ trên máy: tải lại vẫn ẩn', (await t.locator('.guide-card').count()) === 0);
  });
  them('khong-link', { gio: [], S0: { menu: MENU.map((m) => ({ ...m, nhan: [] })), ban: { so_ban: 8, gia_tri: { 'guide.ds': [{ ten: 'Hỏng', thoi_luong: '', youtube: 'abc' }] } } } }, async ({ t }) => {
    await mo(t, '/trangchu');
    await doi(t, async () => (await t.locator('.need-grid').count()) === 1);
    k('A6 không link YouTube đúng nào → ẩn thẻ hướng dẫn', (await t.locator('.guide-card').count()) === 0);
    k('A3 POS chưa gắn nhãn nào → không tab / tiêu đề Bán chạy, không khối món nổi bật (KH-UUDAI-GON PA-A: Trang chủ không còn tab Ưu đãi nhiều nhất)', (await t.locator('#home .hseg').count()) === 0 && (await t.locator('#home .sec-head h2[data-nd^="home.seg"]').count()) === 0);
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
