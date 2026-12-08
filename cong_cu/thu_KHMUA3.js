#!/usr/bin/env node
// THỬ KH-MUA-3 — địa chỉ giao có cấu trúc (126 phường / xã Hà Nội mới) + nút lấy vị trí → Plus Code + "Xem chỗ ghim" (hợp đồng /api/kh v26).
// Phần 1: hàm thuần + đọc nguồn + danh mục (chạy ở mọi nơi) · Phần 2: App thật trong Chromium 360 · 390 · 430 (máy giả của thu_KHMUA1b.js; bài này đè
// /giao/*, /gio/bao-gia, /toi, /voucher, /don/:ma). Vị trí giả bằng navigator.geolocation tiêm vào trang (http://kh.test không phải trang bảo mật nên
// Chromium từ chối vị trí thật — grantPermissions + setGeolocation không dùng được ở máy giả này). KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA.
// Chạy: node cong_cu/thu_KHMUA3.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { k(`${f} nạp được`, false, String(e.message).split('\n')[0]); return {}; } };
const thu = async (ten, f) => { try { const [dung, them] = [].concat(await f()); k(ten, dung, them); } catch (e) { k(ten, false, String(e && e.message).split('\n')[0]); } };
const J = (x) => JSON.stringify(x);
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');
// Hàm đọc màu của K9 (chép từ kiem_tra_truoc_khi_giao.js).
const docMau = (txt) => {
  const ra = new Set();
  for (const m of txt.matchAll(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b/g)) {
    let h = m[1].toLowerCase();
    if (h.length <= 4) h = [...h].map((c) => c + c).join('');
    ra.add([parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length === 8 ? Math.round(parseInt(h.slice(6, 8), 16) / 255 * 1000) / 1000 : 1].join(','));
  }
  for (const m of txt.matchAll(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)/g)) {
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    ra.add([+m[1], +m[2], +m[3], Math.round(a * 1000) / 1000].join(','));
  }
  return ra;
};

const SHA_JSON = '973ded69da52d0911e5feb6bcec80f69feb43ad602de2779ca8a328eeaffb59c';
const CAU_CHU_QUAN = 'Vị trí chỉ dùng để giao hàng — hãy bấm khi bạn đang ở nơi nhận hàng. Định vị chính xác giúp đơn được giao đúng nơi, đúng phí.';
const LOI_VI_TRI = 'Chưa lấy được vị trí chính xác. Bạn vui lòng nhập địa chỉ bên dưới.';
const TU_CHOI = 'Bạn chưa cho phép truy cập vị trí. Bạn vẫn có thể nhập địa chỉ bên dưới.';
const THIEU_SO = 'Thêm số nhà (vd 12, 12A) để tài xế tìm đúng cửa và tính đúng phí — hoặc bấm nút lấy vị trí ở trên.';
const GPS = { lat: 20.99955, lng: 105.83852 }, MA = '7PG7XRXQ+RC';
// Ca chính thức của Open Location Code (github.com/google/open-location-code, test_data/encoding.csv: "lat,lng,độ dài,mã").
const CA_OLC = [[20.3700625, 2.7821875, '7FG49QCJ+2V'], [47.0000625, 8.0000625, '8FVC2222+22'], [-41.2730625, 174.7859375, '4VCPPQGP+Q9']];

(async () => {
  console.log('Phần 1 — hàm thuần, đọc nguồn, danh mục');
  const DL = await nap('src/duLieu/phuongHaNoi.js');
  const DC = await nap('src/diaChiGiao.js');
  const PC = await nap('src/plusCode.js');
  const VT = await nap('src/viTri.js');
  const G = await nap('src/giaoHang.js');
  const C = await nap('src/kiemKhop/canTuPos.js');
  const IDX = await nap('src/noiDung/nd/index.js');
  const ND = await nap('src/noiDung/nd.js');
  const DM = Object.fromEntries((IDX.DANH_MUC || []).map((m) => [m.khoa, m]));
  const P = (ten) => (DL.PHUONG_HN || []).find((x) => x.ten === ten);

  // ── A1 ──
  const jsonTho = fs.readFileSync(path.join(GOC, 'viec/KH-MUA-3/phuong_hn.json'));
  k('A1 viec/KH-MUA-3/phuong_hn.json đúng sha256 (dữ liệu chat đối chiếu)', crypto.createHash('sha256').update(jsonTho).digest('hex') === SHA_JSON);
  await thu('A1 PHUONG_HN = dữ liệu JSON CHÉP NGUYÊN (export const PHUONG_HN = [...])', () => [J(DL.PHUONG_HN) === J(JSON.parse(jsonTho)) && /export const PHUONG_HN = \[/.test(docTho('src/duLieu/phuongHaNoi.js'))]);
  await thu('A1 126 mục: 51 phường, 75 xã; 526 tên cũ khác nhau, 198 tên cũ bị chia', () => {
    const d = DL.PHUONG_HN, cu = new Set(), chia = new Set();
    for (const p of d) for (const c of p.cu) { const x = c.slice(0, 4).join('|'); cu.add(x); if (c[4] === 1) chia.add(x); }
    const s = [d.length, d.filter((p) => p.loai === 'p').length, d.filter((p) => p.loai === 'x').length, cu.size, chia.size];
    return [J(s) === J([126, 51, 75, 526, 198]), J(s)];
  });

  // ── A2 ──
  await thu('A2 boDau: bỏ dấu, thường hoá, đ→d, gộp khoảng trắng', () => [DC.boDau('  Đường  KIM   Mã  ') === 'duong kim ma' && DC.boDau('Thượng Đình') === 'thuong dinh', DC.boDau('  Đường  KIM   Mã  ')]);
  const ten = (ds) => ds.map((x) => x.phuong.ten);
  await thu('A2 "kim ma" → Giảng Võ, Ba Đình, Ngọc Hà (khớp tên cũ, mỗi dòng "gồm một phần phường Kim Mã cũ (Ba Đình)")', () => {
    const ds = DC.timPhuong('kim ma');
    return [ds.length === 3 && J([...ten(ds)].sort()) === J(['Ba Đình', 'Giảng Võ', 'Ngọc Hà']) && ds.every((x) => x.khop === 'cu' && x.cu.length === 1 && DC.chuCu(x.cu[0]) === 'gồm một phần phường Kim Mã cũ (Ba Đình)'), J(ds.map((x) => [x.phuong.ten, x.khop, x.cu && DC.chuCu(x.cu[0])]))];
  });
  await thu('A2 có / không dấu, viết hoa, kèm "phường / p. / P." → cùng kết quả "kim ma"', () => {
    const goc = J(ten(DC.timPhuong('kim ma')));
    const sai = ['Kim Mã', 'KIM MA', 'phường kim mã', 'Phường Kim Mã', 'p. kim ma', 'P.Kim Mã', 'p kim ma'].filter((q) => J(ten(DC.timPhuong(q))) !== goc);
    return [sai.length === 0, J(sai)];
  });
  await thu('A2 "thanh liet" → Phường Thanh Liệt (khớp tên mới) đứng đầu, rồi Định Công, Hoàng Liệt (khớp xã Thanh Liệt cũ)', () => {
    const ds = DC.timPhuong('thanh liet');
    return [J(ten(ds)) === J(['Thanh Liệt', 'Định Công', 'Hoàng Liệt']) && ds[0].khop === 'ten' && ds[1].khop === 'cu' && DC.tenDayDu(ds[0].phuong) === 'Phường Thanh Liệt', J(ten(ds))];
  });
  await thu('A2 "phuc tho" → Xã Phúc Thọ đứng đầu (khớp tên mới)', () => { const ds = DC.timPhuong('phuc tho'); return [ds[0] && ds[0].khop === 'ten' && DC.tenDayDu(ds[0].phuong) === 'Xã Phúc Thọ', J(ten(ds))]; });
  await thu('A2 "phuong liet" / "phượng dực" → không cắt nhầm chữ đầu của tên (Phương Liệt, Phượng Dực đứng đầu)', () => [DC.timPhuong('phuong liet')[0].phuong.ten === 'Phương Liệt' && DC.timPhuong('phượng dực')[0].phuong.ten === 'Phượng Dực']);
  await thu('A2 tên MỚI bắt đầu bằng q đứng trước tên mới chứa q ("dinh" → Định Công trước Ba Đình)', () => { const t = ten(DC.timPhuong('dinh')); return [t[0] === 'Định Công' && t.indexOf('Định Công') < t.indexOf('Ba Đình'), J(t)]; });
  await thu('A2 q < 2 ký tự → []; tối đa 8 dòng; không trùng phường', () => {
    const nhieu = DC.timPhuong('an');
    return [J(DC.timPhuong('')) === '[]' && J(DC.timPhuong(' k ')) === '[]' && J(DC.timPhuong(null)) === '[]' && nhieu.length === 8 && new Set(ten(nhieu)).size === 8, nhieu.length];
  });
  await thu('A2 tên cũ KHÔNG bị chia → "gồm phường Quán Thánh cũ (Ba Đình)" (không chữ "một phần"); thị trấn / xã đúng loại', () => {
    const ds = DC.timPhuong('quan thanh'), vd = DC.timPhuong('van dien').find((x) => x.khop === 'cu');
    return [ds.length >= 1 && ds[0].phuong.ten === 'Ba Đình' && DC.chuCu(ds[0].cu[0]) === 'gồm phường Quán Thánh cũ (Ba Đình)' && !!vd && /^gồm (một phần )?thị trấn Văn Điển cũ \(Thanh Trì\)$/.test(DC.chuCu(vd.cu.find((c) => c.ten === 'Văn Điển'))),
      J([ds[0] && DC.chuCu(ds[0].cu[0]), vd && DC.chuCu(vd.cu[0])])];
  });
  // ── A3 ──
  await thu('A3 tenCuBiChia: "kim ma" → Phường Kim Mã cũ chia vào 3 phường; câu "Phường Kim Mã cũ nay chia vào 3 phường dưới."', () => {
    const c = DC.tenCuBiChia('kim ma');
    return [!!c && c.ten === 'Kim Mã' && c.n === 3 && DC.chuChia(c) === 'Phường Kim Mã cũ nay chia vào 3 phường dưới.', J(c)];
  });
  await thu('A3 tenCuBiChia: tên cũ không chia ("phuc tho", "quan thanh") / không khớp → null; "thanh liet" → Xã Thanh Liệt cũ, 3 phường', () => {
    const tl = DC.tenCuBiChia('thanh liet');
    return [DC.tenCuBiChia('phuc tho') === null && DC.tenCuBiChia('quan thanh') === null && DC.tenCuBiChia('zzz') === null && !!tl && DC.chuChia(tl) === 'Xã Thanh Liệt cũ nay chia vào 3 phường dưới.', J(tl)];
  });

  // ── B3 ──
  await thu('B3 ghepDiaChi: "<đường>, Phường <tên>, Hà Nội" · gộp khoảng trắng · bỏ dấu phẩy thừa cuối đường', () => {
    const a = DC.ghepDiaChi({ duong: ' 12  ngõ 74/3 Trường Chinh ,, ', phuong: P('Khương Đình'), ma: '' });
    return [a === '12 ngõ 74/3 Trường Chinh, Phường Khương Đình, Hà Nội', a];
  });
  await thu('B3 ghepDiaChi: mã LUÔN ở ĐẦU (chat thử Ahamove 07.12 — mã cuối bị bỏ qua với "ngách … ngõ …"); không phường → không đoạn phường; xã → "Xã …"', () => {
    const a = DC.ghepDiaChi({ duong: '12 ngõ 74/3 Trường Chinh', phuong: P('Khương Đình'), ma: MA }), b = DC.ghepDiaChi({ duong: '25 Liễu Giai', phuong: null, ma: '' }), c = DC.ghepDiaChi({ duong: 'Thôn 3', phuong: P('Phúc Thọ'), ma: MA });
    return [a === `${MA}, 12 ngõ 74/3 Trường Chinh, Phường Khương Đình, Hà Nội` && b === '25 Liễu Giai, Hà Nội' && c === `${MA}, Thôn 3, Xã Phúc Thọ, Hà Nội`, J([a, b, c])];
  });
  await thu('B3 tổng ≤ 200 ký tự với đường 120 + tên phường dài nhất + mã', () => {
    const dai = [...DL.PHUONG_HN].sort((x, y) => DC.tenDayDu(y).length - DC.tenDayDu(x).length)[0];
    const s = DC.ghepDiaChi({ duong: 'x'.repeat(DC.DUONG_TOI_DA), phuong: dai, ma: MA });
    return [DC.DUONG_TOI_DA === 120 && s.length <= 200 && s.startsWith(`${MA}, `), `${s.length} ${DC.tenDayDu(dai)}`];
  });
  await thu('B6 tachDiaChi nhận mã ĐẦU (dạng mới) và mã CUỐI (địa chỉ lưu trước 07.12); ghép lại → mã ĐẦU', () => {
    const moi = DC.tachDiaChi(`${MA}, Số 8 ngách 74/3 ngõ 74 Trường Chinh, Phường Kim Liên, Hà Nội`), cu = DC.tachDiaChi(`Số 8 ngách 74/3 ngõ 74 Trường Chinh, Phường Kim Liên, Hà Nội, ${MA}`);
    const ok = (t) => t.ma === MA && t.duong === 'Số 8 ngách 74/3 ngõ 74 Trường Chinh' && t.phuong === P('Kim Liên');
    const lai = DC.ghepDiaChi(cu);
    return [ok(moi) && ok(cu) && lai === `${MA}, Số 8 ngách 74/3 ngõ 74 Trường Chinh, Phường Kim Liên, Hà Nội`, J([moi.duong, cu.duong, lai])];
  });
  await thu('B6 mã ĐẦU chỉ nhận khi đứng riêng (sau là dấu phẩy / khoảng trắng / hết chuỗi); mã ngắn / dính chữ không nhận', () => {
    const a = DC.tachDiaChi(`${MA}`), b = DC.tachDiaChi(`${MA}Z, 12 Láng Hạ`), c = DC.tachDiaChi('7PG7XR+RC, 12 Láng Hạ'), d = DC.tachDiaChi(`${MA.toLowerCase()} 12 Láng Hạ`);
    return [a.ma === MA && a.duong === '' && b.ma === '' && c.ma === '' && d.ma === MA && d.duong === '12 Láng Hạ', J([a, b.ma, c.ma, d])];
  });
  // ── B5 ──
  await thu('B5 coSoNha: 6 ca của phiếu', () => {
    const ca = [['12 ngõ 74/3 Trường Chinh', true], ['Số 25 Liễu Giai', true], ['Chung cư X, 376 Bưởi', true], ['Ngõ 5 Láng Hạ', false], ['Ngách 74/3 Trường Chinh', false], ['Tòa B Vinhomes', false]];
    const sai = ca.filter(([s, d]) => DC.coSoNha(s) !== d);
    return [sai.length === 0, J(sai)];
  });
  await thu('B5 coSoNha: 12A · 12/3 · 12-14 · nhà 12 · sn 12 có; hẻm / kiệt / tổ / khu / tầng / tòa / phòng / P. / km + số, "B2" không', () => {
    const ca = [['12A Lý Thường Kiệt', true], ['12/3 Hàng Bài', true], ['12-14 Hàng Bài', true], ['nhà 12 Láng Thượng', true], ['sn 12 Kim Ngưu', true], ['Chung cư Hòa Bình Green, 376 Bưởi', true],
      ['Hẻm 5 Lê Lợi', false], ['Kiệt 3 Hùng Vương', false], ['Tổ 5 Phú Đô', false], ['Khu 3 Đông Anh', false], ['Tầng 5 Tòa B', false], ['P.502 Tòa C', false], ['Phòng 12 Tòa B2', false], ['Km 10 Đại lộ Thăng Long', false], ['', false]];
    const sai = ca.filter(([s, d]) => DC.coSoNha(s) !== d);
    return [sai.length === 0, J(sai)];
  });
  // ── B6 ──
  await thu('B6 tachDiaChi: có mã + "Phường" → đường, phường, mã', () => {
    const t = DC.tachDiaChi(`12 ngõ 74/3 Trường Chinh, Phường Khương Đình, Hà Nội, ${MA}`);
    return [t.duong === '12 ngõ 74/3 Trường Chinh' && t.phuong === P('Khương Đình') && t.ma === MA, J([t.duong, t.phuong && t.phuong.ten, t.ma])];
  });
  await thu('B6 tachDiaChi: không mã · không chữ "Phường" · không dấu · "Xã" · không phường', () => {
    const a = DC.tachDiaChi('Số 25 Liễu Giai, Ngọc Hà, Hà Nội'), b = DC.tachDiaChi('Số 25 Liễu Giai, phuong ngoc ha, ha noi'), c = DC.tachDiaChi('Thôn 3, Xã Phúc Thọ, Hà Nội'), d = DC.tachDiaChi(`25 Liễu Giai, Hà Nội, ${MA}`);
    return [a.duong === 'Số 25 Liễu Giai' && a.phuong === P('Ngọc Hà') && a.ma === '' && b.phuong === P('Ngọc Hà') && b.duong === 'Số 25 Liễu Giai' && c.phuong === P('Phúc Thọ') && c.duong === 'Thôn 3'
      && d.duong === '25 Liễu Giai' && d.phuong === null && d.ma === MA, J([a.duong, b.duong, c.duong, d])];
  });
  await thu('B6 (soát vòng 1) tachDiaChi: tên QUẬN / HUYỆN cũ trơn trùng tên phường mới (Đống Đa, Hoàn Kiếm, Hà Đông) KHÔNG nhận làm phường; có chữ "Phường" thì nhận', () => {
    const a = DC.tachDiaChi('12 Nguyễn Chí Thanh, Láng Thượng, Đống Đa, Hà Nội'), b = DC.tachDiaChi('12 Hàng Bài, Hoàn Kiếm, Hà Nội'), c = DC.tachDiaChi('5 Quang Trung, Hà Đông'), d = DC.tachDiaChi('12 Hàng Bài, Phường Hoàn Kiếm, Hà Nội');
    return [a.phuong === null && a.duong === '12 Nguyễn Chí Thanh, Láng Thượng, Đống Đa' && b.phuong === null && c.phuong === null && d.phuong === P('Hoàn Kiếm') && d.duong === '12 Hàng Bài', J([a, b.duong, c.duong])];
  });
  await thu('B6 tachDiaChi: chuỗi cũ không tách được → cả chuỗi vào ô đường (cắt 120), phường rỗng', () => {
    const a = DC.tachDiaChi('12 nguyen hue q1'), b = DC.tachDiaChi('y'.repeat(250)), c = DC.tachDiaChi(''), d = DC.tachDiaChi(null), e = DC.tachDiaChi('12 Kim Mã, Xã Giảng Võ, Hà Nội');
    return [a.duong === '12 nguyen hue q1' && a.phuong === null && a.ma === '' && b.duong.length === 120 && c.duong === '' && d.duong === ''
      && e.phuong === null && e.duong === '12 Kim Mã, Xã Giảng Võ', J([a, e.duong])]; // chữ loại sai (Giảng Võ là PHƯỜNG) → không nhận nhầm
  });
  await thu('B6 tachDiaChi ∘ ghepDiaChi = gốc (có / không mã, có / không phường)', () => {
    const ca = [{ duong: '12 ngõ 74/3 Trường Chinh', phuong: P('Khương Đình'), ma: MA }, { duong: '25 Liễu Giai', phuong: null, ma: '' }, { duong: 'Thôn 3', phuong: P('Phúc Thọ'), ma: '' }, { duong: '7 Văn Miếu', phuong: P('Văn Miếu - Quốc Tử Giám'), ma: MA }];
    const sai = ca.filter((x) => { const t = DC.tachDiaChi(DC.ghepDiaChi(x)); return t.duong !== x.duong || t.phuong !== x.phuong || t.ma !== x.ma; });
    return [sai.length === 0, J(sai.map((x) => x.duong))];
  });
  await thu('B6 nhanChip: "<đường>, <Phường …>" KHÔNG hiện mã, không "Hà Nội"; chuỗi cũ → nguyên chữ', () => {
    const a = DC.nhanChip(`12 ngõ 74/3 Trường Chinh, Phường Khương Đình, Hà Nội, ${MA}`), b = DC.nhanChip('12 nguyen hue q1');
    return [a === '12 ngõ 74/3 Trường Chinh, Phường Khương Đình' && b === '12 nguyen hue q1', J([a, b])];
  });
  await thu('B6 kh_dia_chi_giao: khoá + chữ ký ghiDiaChiDaGiao / dsDiaChiDaGiao giữ nguyên (lưu nguyên dia_chi POS đã giữ, có mã)', () => {
    const m = new Map(), kho = { getItem: (x) => (m.has(x) ? m.get(x) : null), setItem: (x, v) => m.set(x, String(v)), removeItem: (x) => m.delete(x) };
    G.ghiDiaChiDaGiao({ diaChi: `12 ngõ 74/3 Trường Chinh, Phường Khương Đình, Hà Nội, ${MA}`, chiTiet: 'Tầng 3', ma: 'A' }, kho);
    const ds = G.dsDiaChiDaGiao(kho);
    return [G.KHOA_DIA_CHI_GIAO === 'kh_dia_chi_giao' && ds.length === 1 && ds[0].dia_chi.endsWith(MA) && ds[0].chi_tiet === 'Tầng 3', J(ds)];
  });

  // ── C1 ──
  await thu(`C1 maPlus: (20.99955, 105.83852) → ${MA}; (20.99523, 105.85440) → 7PG7XVW3+3Q`, () => [PC.maPlus(20.99955, 105.83852) === MA && PC.maPlus(20.99523, 105.85440) === '7PG7XVW3+3Q', J([PC.maPlus(20.99955, 105.83852), PC.maPlus(20.99523, 105.8544)])]);
  await thu('C1 maPlus: 3 ca chính thức của bộ thử Open Location Code (encoding.csv, độ dài 10)', () => {
    const sai = CA_OLC.filter(([a, b, m]) => PC.maPlus(a, b) !== m);
    return [sai.length === 0, J(sai.map(([a, b]) => PC.maPlus(a, b)))];
  });
  await thu('C1 maPlus: số không hợp lệ (NaN, chuỗi, null, vĩ độ ngoài ±90, kinh độ ngoài ±180) → ""', () => [[[NaN, 1], ['20', 105], [null, 1], [1, undefined], [91, 0], [0, 181], [Infinity, 0]].every(([a, b]) => PC.maPlus(a, b) === '')]);
  await thu('C1 MA_PLUS_CUOI: nhận mã 10 ký tự ở CUỐI chữ (sau dấu phẩy / khoảng trắng); không nhận mã ngắn hay mã giữa chuỗi', () => {
    const R = PC.MA_PLUS_CUOI, m = (s) => { const x = R.exec(s); return x ? x[1] : ''; };
    return [m(`25 Liễu Giai, Hà Nội, ${MA}`) === MA && m(MA) === MA && m('x 7PG7XR+RC') === '' && m(`x ${MA} y`) === '' && m('x 7PG7XRXA+RC') === '' && m(`x,${MA} `) === MA];
  });
  // ── C2 ──
  const giaGeo = ({ tra, loi, nem, khongGeo, khongNav, baoMat = true } = {}) => {
    const g = { hen: [], goi: [], isSecureContext: baoMat };
    g.setTimeout = (f, ms) => { g.hen.push({ f, ms }); return g.hen.length; };
    g.clearTimeout = () => {};
    if (!khongNav) g.navigator = khongGeo ? {} : { geolocation: { getCurrentPosition: (ok, sai, tuy) => { g.goi.push(tuy); if (nem) throw new Error('x'); if (tra) ok(tra); else if (loi) sai({ code: loi }); } } };
    return g;
  };
  await thu('C2 layViTriGiao: được → { lat, lng, saiSo }; tuỳ chọn { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }; chốt 16 giây của App', async () => {
    const g = giaGeo({ tra: { coords: { latitude: GPS.lat, longitude: GPS.lng, accuracy: 20 } } });
    const r = await VT.layViTriGiao(g);
    return [J(r) === J({ lat: GPS.lat, lng: GPS.lng, saiSo: 20 }) && J(g.goi[0]) === J({ enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }) && g.hen.some((x) => x.ms === 16000), J([r, g.goi])];
  });
  await thu('C2 sai số 150 m → XA; 100 m → được', async () => {
    const a = await VT.layViTriGiao(giaGeo({ tra: { coords: { latitude: 21, longitude: 105.8, accuracy: 150 } } })), b = await VT.layViTriGiao(giaGeo({ tra: { coords: { latitude: 21, longitude: 105.8, accuracy: 100 } } }));
    return [a.loi === 'XA' && b.saiSo === 100 && !b.loi, J([a, b])];
  });
  await thu('C2 mã lỗi 1 → TU_CHOI · 2 → LOI · 3 → HET_GIO; getCurrentPosition ném → LOI', async () => {
    const r = await Promise.all([1, 2, 3].map((c) => VT.layViTriGiao(giaGeo({ loi: c })))), n = await VT.layViTriGiao(giaGeo({ nem: true }));
    return [J(r.map((x) => x.loi)) === J(['TU_CHOI', 'LOI', 'HET_GIO']) && n.loi === 'LOI', J([r, n])];
  });
  await thu('C2 trình duyệt im lặng → hết chốt 16 s → HET_GIO (không treo)', async () => {
    const g = giaGeo({});
    const p = VT.layViTriGiao(g);
    const h = g.hen.find((x) => x.ms === 16000); if (h) h.f();
    const r = await Promise.race([p, new Promise((x) => setTimeout(() => x({ treo: true }), 200))]);
    return [r.loi === 'HET_GIO', J(r)];
  });
  await thu('C2 không có navigator / geolocation / trang không bảo mật → KHONG_HO_TRO (không ném)', async () => {
    const r = await Promise.all([giaGeo({ khongNav: true }), giaGeo({ khongGeo: true }), giaGeo({ tra: { coords: { latitude: 21, longitude: 105, accuracy: 5 } }, baoMat: false })].map((g) => VT.layViTriGiao(g)));
    return [r.every((x) => x.loi === 'KHONG_HO_TRO'), J(r)];
  });
  await thu('C2 viTri.js là CHỖ DUY NHẤT gọi geolocation trong src/; không Capacitor', () => {
    const goi = [];
    const quet = (d) => { for (const t of fs.readdirSync(path.join(GOC, d), { withFileTypes: true })) { const p = path.posix.join(d, t.name); if (t.isDirectory()) quet(p); else if (/\.jsx?$/.test(t.name) && /geolocation/.test(boChuThich(docTho(p)))) goi.push(p); } };
    quet('src');
    return [J(goi) === J(['src/viTri.js']) && !/Capacitor/.test(docTho('src/viTri.js')), J(goi)];
  });
  await thu('C3 dinhVi: { lat, lng } → { ma (Plus Code), gps } — chỉ trong bộ nhớ', () => { const d = DC.dinhVi({ ...GPS, saiSo: 10 }); return [d.ma === MA && J(d.gps) === J(GPS), J(d)]; });
  k('C3 toạ độ / mã không lưu máy: diaChiGiao.js, viTri.js, plusCode.js, KhoiGiao.jsx không dùng localStorage / sessionStorage', !/localStorage|sessionStorage/.test(['src/diaChiGiao.js', 'src/viTri.js', 'src/plusCode.js', 'src/components/KhoiGiao.jsx'].map((f) => boChuThich(docTho(f))).join('\n')));
  // ── C5 / D2 / D3 ──
  await thu('C5 khoangCach (haversine, mét) + lechXa > 200 m', () => {
    const a = { lat: 21, lng: 105.8 }, b = { lat: 21.0045, lng: 105.8 }, c = { lat: 21.0009, lng: 105.8 };
    const d = DC.khoangCach(a, b);
    return [d > 490 && d < 510 && DC.lechXa(a, b) && !DC.lechXa(a, c), Math.round(d)];
  });
  await thu('D2 docToaDo: hai số hữu hạn trong khung Việt Nam → { lat, lng }; thiếu / null / chuỗi / ngoài khung → null', () => {
    const ok = DC.docToaDo({ toa_do: { lat: 21.01, lng: 105.8 } });
    const sai = [null, {}, { toa_do: null }, { toa_do: { lat: 21 } }, { toa_do: { lat: '21', lng: '105' } }, { toa_do: { lat: NaN, lng: 105 } }, { toa_do: { lat: 30, lng: 105 } }, { toa_do: { lat: 21, lng: 120 } }, { toa_do: { lat: 7.9, lng: 105 } }];
    return [J(ok) === J({ lat: 21.01, lng: 105.8 }) && sai.every((x) => DC.docToaDo(x) === null), J(sai.map((x) => DC.docToaDo(x)))];
  });
  await thu('D2 docBaoPhi GIỮ NGUYÊN (không thêm toa_do vào báo phí đọc)', () => {
    const b = G.docBaoPhi({ ma_bao_phi: 'BP1', phi: 18000, km: 3.2, het_han: '2026-10-30T21:00:00', dia_chi: 'x', dia_chi_ahamove: 'y', can_xac_nhan: true, toa_do: { lat: 21, lng: 105.8 } });
    return [J(b) === J({ ma: 'BP1', phi: 18000, km: 3.2, hetHan: '2026-10-30T21:00:00', diaChi: 'x', diaChiAhamove: 'y', canXacNhan: true }), J(b)];
  });
  await thu('D3 duongBanDo → https://www.google.com/maps?q=<lat>,<lng>; null → ""', () => [DC.duongBanDo({ lat: 21.01, lng: 105.8 }) === 'https://www.google.com/maps?q=21.01,105.8' && DC.duongBanDo(null) === '']);
  // ── D1 ──
  const hd = docTho('thiet_ke/HOP_DONG_API_KH.md');
  const banMoi = fs.readdirSync(path.join(GOC, 'viec')).flatMap((v) => { try { return fs.readdirSync(path.join(GOC, 'viec', v)).filter((x) => /^hop_dong_v\d+\.md$/.test(x)).map((x) => ({ f: path.join('viec', v, x), n: Number(/\d+/.exec(x)[0]) })); } catch { return []; } }).sort((x, y) => y.n - x.n)[0];
  k('D1 bản v26 của việc này còn nguyên (viec/KH-MUA-3/hop_dong_v26.md) và thiet_ke/HOP_DONG_API_KH.md = bản hop_dong_v<N> MỚI NHẤT (N ≥ 26) từng byte', docTho('viec/KH-MUA-3/hop_dong_v26.md').length > 1000 && /PHIEN_BAN: 26/.test(docTho('viec/KH-MUA-3/hop_dong_v26.md')) && !!banMoi && banMoi.n >= 26 && hd === docTho(banMoi.f) && new RegExp('PHIEN_BAN: ' + banMoi.n).test(hd), banMoi && banMoi.f);
  await thu('D1 canTuPos: POST /giao/bao-phi co: true, tên ghi toa_do (mục POST không có truong — thu_KHKHOP1); GET /toi khach.co_pin co: true (không còn "mới chờ POS")', () => {
    const bp = C.CAN_TU_POS.filter((m) => m.cua === 'POST /giao/bao-phi'), pin = C.CAN_TU_POS.filter((m) => m.truong.includes('khach.co_pin'));
    return [bp.some((m) => m.co && m.truong.length === 0 && /toa_do/.test(m.ten)) && pin.length === 1 && pin[0].co === true, J(pin)];
  });

  // ── Cấm + đọc nguồn ──
  const kg = boChuThich(docTho('src/components/KhoiGiao.jsx'));
  const moiSrc = ['src/diaChiGiao.js', 'src/plusCode.js', 'src/viTri.js', 'src/duLieu/phuongHaNoi.js', 'src/components/KhoiGiao.jsx'].map((f) => boChuThich(docTho(f))).join('\n');
  k('Cấm: không gọi /giao/dia-chi, không ô Quận, không "Tôi không chắc", không fetch ở tệp mới; không thư viện Plus Code', moiSrc.length > 3000 && !/giao\/dia-chi|ma_goi_y|Tôi không chắc|fetch\(|open-location-code/i.test(moiSrc) && !/gh\.quan\b/.test(kg));
  k('Cấm (lệch D2 có lý do): KhoiGiao.jsx / giaoHang.js không chứa toa_do / lat / lng (toạ độ chỉ ở diaChiGiao.js — ca "Cấm" của thu_KHMUA2 bản gốc)', kg.length > 1000 && !/toa_do|\blat\b|\blng\b/i.test(kg + boChuThich(docTho('src/giaoHang.js'))));
  k('B3 KhoiGiao gửi dia_chi bằng ghepDiaChi (MỘT hàm), không tự ghép chuỗi', /ghepDiaChi\(/.test(kg) && /baoPhiGiao\(\{ dia_chi: /.test(kg));
  const ddd = boChuThich(docTho('src/dungDatDon.js'));
  k('E3 dungDatDon: trạng thái giao lạ → hỏi lại tối đa 30 lần (hằng số có tên) rồi dừng', /=\s*30;/.test(ddd) && /buocGiao/.test(ddd));

  // ── F ──
  const KHOA_MOI = ['gh.gps', 'gh.gps.phu', 'gh.gps.dang', 'gh.hoac', 'gh.da', 'gh.da.km', 'gh.boViTri', 'gh.viTri.loi', 'gh.viTri.tuChoi', 'gh.phuong', 'gh.phuong.goiY', 'gh.phuong.phu', 'gh.phuong.bo',
    'gh.chiTiet.goiY', 'gh.cu.p', 'gh.cu.x', 'gh.cu.tt', 'gh.cuMot.p', 'gh.cuMot.x', 'gh.cuMot.tt', 'gh.chia', 'gh.chia.hoi', 'gh.chia.cach', 'gh.thieuSo', 'gh.ghim', 'gh.banDo', 'hien.gh.gps'];
  const thieu = KHOA_MOI.filter((x) => !DM[x] || DM[x].khoaBoi);
  k('F mọi chữ mới là mục SỬA ĐƯỢC của danh mục giaoHang.js', thieu.length === 0, thieu.join(', '));
  k('F câu dưới nút đúng chữ chủ quán (01.12 16:20); hai câu lỗi C3; câu thiếu số nhà', !!DM['gh.gps.phu'] && DM['gh.gps.phu'].macDinh === CAU_CHU_QUAN && (DM['gh.viTri.loi'] || {}).macDinh === LOI_VI_TRI && (DM['gh.viTri.tuChoi'] || {}).macDinh === TU_CHOI && (DM['gh.thieuSo'] || {}).macDinh === THIEU_SO);
  k('F khoá cũ đổi chữ: gh.diaChi "Số nhà, ngõ / ngách, tên đường", gh.diaChi.goiY "VD: 12 ngõ 74/3 Trường Chinh", gh.chiTiet "Tòa, tầng, phòng (cho tài xế)"',
    (DM['gh.diaChi'] || {}).macDinh === 'Số nhà, ngõ / ngách, tên đường' && (DM['gh.diaChi.goiY'] || {}).macDinh === 'VD: 12 ngõ 74/3 Trường Chinh' && (DM['gh.chiTiet'] || {}).macDinh === 'Tòa, tầng, phòng (cho tài xế)'
    && (DM['gh.phuong.goiY'] || {}).macDinh === 'Gõ tên phường, kể cả tên cũ' && (DM['gh.chiTiet.goiY'] || {}).macDinh === 'VD: Tòa B, tầng 5, P.502');
  k('F kiemDanhMuc sạch', !!ND.kiemDanhMuc && ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, ND.kiemDanhMuc ? ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 3).join(' | ') : '');
  // ── CSS ──
  const css = docTho('src/giaoDien/giao_hang.css'), demo = docTho('thiet_ke/app_kh_demo.html').replace(/data:[^"')\s]{100,}/g, '');
  const demoMau = docMau(demo), la = [...docMau(css)].filter((c) => !demoMau.has(c));
  k('B1 CSS: lớp mới gh-gps / gh-da-wrap / gh-ds / gh-ds-bao có; 0 màu ngoài demo (thuật toán K9); nền ô xanh #E9F6EE, dòng vàng #FFF1E8', ['gh-gps', 'gh-da-wrap', 'gh-ds', 'gh-ds-bao', 'gh-hoac'].every((c) => css.includes(`.${c}`)) && la.length === 0 && /#E9F6EE/i.test(css) && /#FFF1E8/i.test(css), la.join(' · '));
  const nho = [...boChuThich(css).matchAll(/min-height:\s*(\d+)px/g)].map((m) => +m[1]).filter((x) => x < 44);
  k('B1 CSS: mọi min-height ≥ 44px; nút GPS ≥ 48px', nho.length === 0 && /\.gh-gps\{[^}]*min-height:\s*48px/.test(css.replace(/\s*\{/g, '{')), nho.join(','));

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw);
  }
  console.log(`  (chạy hết ${Math.round(process.uptime())} giây)`);
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

// ───────────────────────── Phần 2 ─────────────────────────
const CAI_DAT = { success: true, mo: true, dang_nhan: true, gio_nhan: '', km_toi_da: 10, goi_y: false, chu_khong_hoan: '' };
const AHA = '12 Ngõ 74/3 Trường Chinh, Khương Đình, Hà Nội';
const GAN = { lat: 20.9996, lng: 105.8386 }, XA500 = { lat: GPS.lat + 0.0045, lng: GPS.lng };
const BP = (ma, them = {}) => ({ success: true, ma_bao_phi: ma, phi: 18000, km: 3.2, het_han: '2026-10-30T21:00:00', dia_chi: 'x', dia_chi_ahamove: AHA, can_xac_nhan: false, toa_do: { lat: 21.0012, lng: 105.8301 }, ...them });
const HO_SO = '12 ngõ 74/3 Trường Chinh, Phường Khương Đình, Hà Nội';

async function trinhDuyet(pw) {
  const { dungMay } = require('./thu_KHMUA1b.js');
  const { may, mo, chu, doi, tranNgang } = await dungMay(pw, k);
  // G4: chụp vùng "Giao đến" (tiêu đề + thẻ) khi đặt LUU_ANH_DIR — so với viec/KH-MUA-3/anh/d1–d4.
  const anhDir = process.env.LUU_ANH_DIR || '';
  const chup = async (t, ten) => {
    if (!anhDir) return;
    const vp = t.viewportSize();
    await t.setViewportSize({ width: vp.width, height: 2400 }); await t.waitForTimeout(150); // App cuộn trong khung riêng: nới cao để chụp trọn khối
    const v = await t.locator('.gh-khoi').evaluate((e) => { const a = e.previousElementSibling.getBoundingClientRect(), b = e.getBoundingClientRect(); return { y: a.top + scrollY - 8, h: b.bottom - a.top + 24, w: innerWidth }; });
    await t.screenshot({ path: path.join(anhDir, `${ten}.png`), clip: { x: 0, y: Math.max(0, v.y), width: v.w, height: v.h } });
    await t.setViewportSize(vp);
  };
  const { dauVet } = await import(pathToFileURL(path.join(GOC, 'src/luuMay.js')).href); // chip gieo sẵn phải "của" đúng khách đang đăng nhập (luuMay xoá dữ liệu chưa rõ chủ)
  const CA = [];
  const json = (r, st, o) => r.fulfill({ status: st, contentType: 'application/json', body: J(o) }).catch(() => {});
  const datDe = async ({ ctx, S }) => {
    S.log = [];
    const ghi = (r) => { const q = r.request(); let than = null; try { than = JSON.parse(q.postData()); } catch { /* */ } S.log.push({ pt: q.method(), duong: new URL(q.url()).pathname.slice(7), than }); return than; };
    await ctx.route(/\/api\/kh\/giao\/cai-dat$/, (r) => { ghi(r); return json(r, 200, CAI_DAT); });
    await ctx.route(/\/api\/kh\/giao\/dia-chi/, (r) => { ghi(r); return json(r, 200, { success: true, data: [] }); });
    await ctx.route(/\/api\/kh\/giao\/bao-phi$/, (r) => {
      ghi(r); S.soBp = (S.soBp || 0) + 1;
      const x = (S.bpLoi || []).shift();
      if (x) return json(r, x.st, x.o);
      return json(r, 200, S.bp ? S.bp(S.soBp) : BP(`BP${S.soBp}`));
    });
    await ctx.route(/\/api\/kh\/gio\/bao-gia$/, (r) => { ghi(r); return json(r, 200, { success: true, dong: [{ ma: 'TLB', so_luong: 2, don_gia: 30000, thanh_tien: 60000 }], tam_tinh: 60000, giam: [], phi_giao: 18000, tong: 78000, ma_giam_loi: null, voucher_loi: [] }); });
    await ctx.route(/\/api\/kh\/toi$/, (r) => json(r, 200, { success: true, khach: { sdt: '0909123456', ten: 'Linh', ngay_tao: '2026-10-30T08:00:00', xung_ho: 'chi', dia_chi: S.hoSo === undefined ? HO_SO : S.hoSo, qr: 'QR', hang: null, so_du_vi: 0 } }));
    await ctx.route(/\/api\/kh\/voucher/, (r) => json(r, 200, { success: true, data: [], ma_khach_moi: [] }));
    if (S.donGiao) await ctx.route(new RegExp(`/api/kh/don/${S.donGiao.ma}$`), (r) => { ghi(r); return json(r, 200, { success: true, don: S.donGiao }); });
    // Vị trí giả (trước khi trang chạy): S.geo = { tra: {lat,lng,acc}, loi: mã, im: true, khong: true, tre: ms }. window.__geo = số lần gọi.
    await ctx.addInitScript((geo) => {
      window.__geo = 0;
      Object.defineProperty(window, 'isSecureContext', { get: () => true });
      if (!geo) return;
      if (geo.khong) { Object.defineProperty(navigator, 'geolocation', { get: () => undefined }); return; }
      const gia = { getCurrentPosition(ok, sai) {
        window.__geo++;
        if (geo.im) return;
        setTimeout(() => (geo.tra ? ok({ coords: { latitude: geo.tra.lat, longitude: geo.tra.lng, accuracy: geo.tra.acc } }) : sai({ code: geo.loi })), geo.tre || 0);
      } };
      Object.defineProperty(navigator, 'geolocation', { get: () => gia });
    }, S.geo || null);
    // Đếm nhịp setInterval 1000 ms đang chạy (E2).
    await ctx.addInitScript(() => {
      const song = new Set(), si = window.setInterval, ci = window.clearInterval;
      window.setInterval = function (f, ms, ...a) { const id = si.call(window, f, ms, ...a); if (ms === 1000) song.add(id); return id; };
      window.clearInterval = function (id) { song.delete(id); return ci.call(window, id); };
      window.__nhip = () => song.size;
    });
    if (S.gieo) await ctx.addInitScript((g) => { if (sessionStorage.getItem('gieo_mua3')) return; sessionStorage.setItem('gieo_mua3', '1'); for (const [a, b] of Object.entries(g)) localStorage.setItem(a, b); }, S.gieo);
  };
  const them = (ten, opt, f) => { if (!process.env.CHI_CA || ten.includes(process.env.CHI_CA)) CA.push(() => may(ten, opt, async (a) => { await datDe(a); try { return await f(a); } catch (e) { if (process.env.IN_LOI) console.log(String(e.message).slice(0, 600)); throw e; } })); };
  const bp = (S) => S.log.filter((x) => x.duong === '/giao/bao-phi');
  const cuoi = (S) => { const x = bp(S); return x.length ? x[x.length - 1].than.dia_chi : ''; };
  const moTT = async (t) => { await mo(t, '/thanhtoan'); await doi(t, async () => (await t.locator('#checkout .mode-opt').count()) >= 1); await t.waitForTimeout(150); };
  const chonGiao = async (t) => { const g = t.locator('#checkout .mode-opt', { hasText: 'Giao tận nơi' }); await doi(t, async () => (await g.count()) === 1); await g.click(); await doi(t, async () => (await t.locator('.gh-khoi').count()) === 1); await t.waitForTimeout(100); };
  const tinh = async (t, S, cho = true) => { const n = bp(S).length; await t.locator('.gh-tinh').click(); if (cho) await doi(t, async () => bp(S).length > n && (await t.locator('.gh-phi, .gh-loi').count()) > 0); else await t.waitForTimeout(300); return bp(S).length > n; };
  const giaTri = (t, sel) => t.locator(sel).inputValue();
  const ngoai = async (t) => { await t.locator('.gh-khoi .sec-head, #checkout .sec-head').first().click({ position: { x: 2, y: 2 } }).catch(() => t.mouse.click(2, 2)); await t.waitForTimeout(120); };
  const goPhuong = async (t, q) => { await t.locator('.gh-phuong').click(); await t.locator('.gh-phuong').fill(q); await doi(t, async () => (await t.locator('.gh-ds').count()) === 1); };
  const kho = (t) => t.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }));

  for (const rong of [360, 390, 430]) {
    them(`chu-${rong}`, { rong, S0: { vi: [] } }, async ({ t, S }) => {
      await moTT(t); await chonGiao(t);
      const thuTu = await t.evaluate(() => ['.gh-gps', '.gh-gps-phu', '.gh-hoac', '.gh-dia-chi', '.gh-phuong', '.gh-chi-tiet', '.gh-ten', '.gh-ghi-chu', '.gh-tinh'].map((s) => document.querySelector(s))
        .every((e, i, a) => !!e && (i === 0 || (a[i - 1].compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING))));
      k(`B1 [${rong}] thứ tự: nút GPS · câu chủ quán · "hoặc nhập địa chỉ" · ô đường · ô Phường · ô Tòa · Người nhận · Ghi chú · Tính phí`, thuTu);
      k(`B1 [${rong}] câu dưới nút đúng chữ chủ quán; nút GPS ≥ 48px, có biểu tượng ngắm`, (await chu(t, '.gh-gps-phu')) === CAU_CHU_QUAN && (await t.locator('.gh-gps').boundingBox()).height >= 48 && (await t.locator('.gh-gps svg').count()) === 1);
      k(`B1 [${rong}] ô đường bắt buộc (*), maxLength 120, autocomplete address-line1; Tòa maxLength 120`, (await t.locator('.gh-dia-chi').getAttribute('maxlength')) === '120' && (await t.locator('.gh-dia-chi').getAttribute('autocomplete')) === 'address-line1'
        && (await t.locator('label.gh-bat').count()) === 1 && (await t.locator('.gh-chi-tiet').getAttribute('maxlength')) === '120');
      k(`B6 [${rong}] địa chỉ hồ sơ tách vào ô: đường "12 ngõ 74/3 Trường Chinh" + Phường "Phường Khương Đình"`, (await giaTri(t, '.gh-dia-chi')) === '12 ngõ 74/3 Trường Chinh' && (await giaTri(t, '.gh-phuong')) === 'Phường Khương Đình');
      k(`B1 [${rong}] ô Phường: role combobox, aria-expanded false, dòng nhỏ "Hà Nội có 126 phường / xã mới…"`, (await t.locator('.gh-phuong[role="combobox"]').count()) === 1 && (await t.locator('.gh-phuong').getAttribute('aria-expanded')) === 'false' && /Hà Nội có 126 phường \/ xã mới từ 01\.07\.2025/.test(await chu(t, '.gh-khoi')));
      const xoa = await t.locator('.gh-phuong-xoa').boundingBox();
      k(`B2 [${rong}] đã chọn → nút xoá nhỏ, vùng chạm ≥ 44px`, !!xoa && xoa.width >= 44 && xoa.height >= 44);
      await goPhuong(t, 'kim ma');
      const ds = await t.locator('.gh-ds').innerText();
      k(`A2/A3 [${rong}] gõ "kim ma" → listbox: dòng vàng ĐẦU "Phường Kim Mã cũ nay chia vào 3 phường dưới…" + 3 phường Giảng Võ / Ba Đình / Ngọc Hà`, (await t.locator('.gh-ds[role="listbox"] > :first-child.gh-ds-bao').count()) === 1
        && /Phường Kim Mã cũ nay chia vào 3 phường dưới\. Không chắc nhà mình thuộc phường nào\? Bấm nút lấy vị trí ở trên, hoặc để trống ô này — tài xế vẫn tìm theo số nhà, tên đường\./.test(ds.replace(/\s+/g, ' '))
        && (await t.locator('.gh-ds [role="option"]').count()) === 3 && ['Giảng Võ', 'Ba Đình', 'Ngọc Hà'].every((x) => ds.includes(`Phường ${x}`)) && (ds.match(/gồm một phần phường Kim Mã cũ \(Ba Đình\)/g) || []).length === 3
        && (await t.locator('.gh-phuong').getAttribute('aria-expanded')) === 'true', ds.slice(0, 300));
      k(`A3 [${rong}] dòng vàng không chọn được (không role option), tên cũ được tô <mark>`, (await t.locator('.gh-ds-bao[role="option"]').count()) === 0 && (await t.locator('.gh-ds mark').count()) >= 3);
      if (rong === 390) await chup(t, 'd2_390');
      const thu2 = (await t.locator('.gh-ds [role="option"]').nth(1).innerText()).split('\n')[0].trim();
      await t.keyboard.press('ArrowDown'); await t.keyboard.press('ArrowDown'); await t.keyboard.press('ArrowUp'); await t.keyboard.press('ArrowDown'); await t.keyboard.press('Enter');
      k(`B1 [${rong}] ↓ ↓ ↑ ↓ Enter → chọn dòng thứ 2 ("${thu2}"), danh sách đóng`, (await giaTri(t, '.gh-phuong')) === thu2 && (await t.locator('.gh-ds').count()) === 0, await giaTri(t, '.gh-phuong'));
      await goPhuong(t, 'giang'); await t.keyboard.press('Escape');
      k(`B1 [${rong}] Esc đóng danh sách`, (await t.locator('.gh-ds').count()) === 0);
      await ngoai(t);
      k(`B2 [${rong}] gõ rồi rời ô không chọn → ô về giá trị đã chọn ("${thu2}")`, (await giaTri(t, '.gh-phuong')) === thu2, await giaTri(t, '.gh-phuong'));
      await goPhuong(t, 'thanh xuan'); await ngoai(t);
      k(`B1 [${rong}] chạm ngoài → danh sách đóng, ô về giá trị cũ`, (await t.locator('.gh-ds').count()) === 0 && (await giaTri(t, '.gh-phuong')) === thu2);
      await t.locator('.gh-phuong-xoa').click();
      k(`B2 [${rong}] nút xoá → bỏ chọn (ô rỗng)`, (await giaTri(t, '.gh-phuong')) === '');
      await goPhuong(t, 'phuc tho'); await t.keyboard.press('Enter');
      k(`A2 [${rong}] "phuc tho" + Enter → "Xã Phúc Thọ" (dòng đầu, không dòng vàng)`, (await giaTri(t, '.gh-phuong')) === 'Xã Phúc Thọ');
      await t.locator('.gh-phuong').click(); await t.locator('.gh-phuong').fill(''); await ngoai(t);
      k(`B2 [${rong}] khách xoá chữ → bỏ chọn`, (await giaTri(t, '.gh-phuong')) === '');
      await goPhuong(t, 'khuong dinh'); await t.keyboard.press('Enter');
      await tinh(t, S);
      k(`B3 [${rong}] POST /giao/bao-phi { dia_chi: "12 ngõ 74/3 Trường Chinh, Phường Khương Đình, Hà Nội" } (dạng (a))`, J(bp(S).slice(-1)[0].than) === J({ dia_chi: HO_SO }), J(bp(S).slice(-1)[0]));
      const g = t.locator('.gh-phi .gh-ghim');
      k(`D3 [${rong}] báo phí có toa_do → "Xem chỗ ghim ›" dưới dòng km, mở Google Maps tại toa_do, tab mới`, (await g.count()) === 1 && /Xem chỗ ghim ›/.test(await g.innerText())
        && (await g.getAttribute('href')) === 'https://www.google.com/maps?q=21.0012,105.8301' && (await g.getAttribute('target')) === '_blank' && (await g.getAttribute('rel')) === 'noopener');
      k(`F [${rong}] khối Giao đến có data-nd cho chữ mới (gh.gps, gh.gps.phu, gh.hoac, gh.phuong, gh.ghim)`, (await t.evaluate(() => ['gh.gps', 'gh.gps.phu', 'gh.hoac', 'gh.phuong', 'gh.phuong.phu', 'gh.ghim'].every((x) => document.querySelector(`.gh-khoi [data-nd="${x}"]`)))));
      k(`F1 [${rong}] không tràn ngang`, !(await tranNgang(t)));
      S.bp = (n) => BP(`BP${n}`, { toa_do: null });
      await t.locator('.gh-doi').click();
      await t.locator('.gh-phuong-xoa').click();
      await tinh(t, S);
      k(`B4 [${rong}] Phường trống → vẫn tính phí, dia_chi "12 ngõ 74/3 Trường Chinh, Hà Nội"`, cuoi(S) === '12 ngõ 74/3 Trường Chinh, Hà Nội' && (await t.locator('.gh-phi').count()) === 1, cuoi(S));
      k(`D3 [${rong}] báo phí MỚI toa_do null → không "Xem chỗ ghim"`, (await t.locator('.gh-ghim').count()) === 0);
      await t.locator('.gh-doi').click(); await t.locator('.gh-dia-chi').fill('ab');
      const goi = await tinh(t, S, false);
      k(`B3 [${rong}] ô đường < 3 ký tự → báo lỗi ô, không gọi POS`, !goi && (await t.locator('.gh-dia-chi.gh-o-loi').count()) === 1);
      await t.locator('.gh-dia-chi').fill(' , , , ');
      const lan1 = await tinh(t, S, false), lan2 = await tinh(t, S, false); // bấm 2 lần: lời nhắc số nhà chỉ chặn lần đầu
      k(`B3 [${rong}] (soát vòng 1) ô đường chỉ dấu phẩy / khoảng trắng → câu "ít nhất 3 ký tự", bấm lại vẫn không gọi POS`, !lan1 && !lan2 && /Nhập số nhà, tên đường \(ít nhất 3 ký tự\)/.test(await chu(t, '.gh-khoi')));
    });
  }

  them('mo-dau', { rong: 390, S0: { vi: [], hoSo: '', gieo: { kh_chu: dauVet('0909123456'), kh_dia_chi_giao: J([{ dia_chi: `12 ngõ 74/3 Trường Chinh, Phường Khương Đình, Hà Nội, ${MA}`, chi_tiet: 'Tầng 3', ma: 'A' }, { dia_chi: '25 nguyen hue q1', chi_tiet: '', ma: 'B' }]) } } }, async ({ t, S }) => {
    await moTT(t); await chonGiao(t);
    await chup(t, 'd1_390');
    const chip = await t.locator('.gh-chip').allInnerTexts();
    k('B6 chip hiện "<đường>, <Phường …>" KHÔNG hiện mã; chip có mã có biểu tượng ngắm; chuỗi cũ nguyên chữ', chip.length === 2 && chip[0].trim() === '12 ngõ 74/3 Trường Chinh, Phường Khương Đình' && chip[1].trim() === '25 nguyen hue q1'
      && (await t.locator('.gh-chip').nth(0).locator('.gh-ico-gps').count()) === 1 && (await t.locator('.gh-chip').nth(1).locator('.gh-ico-gps').count()) === 0, J(chip));
    await t.locator('.gh-chip').nth(1).click();
    k('B6 chip chuỗi cũ → cả chuỗi vào ô đường, Phường rỗng, chưa định vị', (await giaTri(t, '.gh-dia-chi')) === '25 nguyen hue q1' && (await giaTri(t, '.gh-phuong')) === '' && (await t.locator('.gh-gps').count()) === 1);
    await t.locator('.gh-chip').nth(0).click();
    k('B6/C3 chạm chip có mã → "Đã định vị" (mã đã lưu), KHÔNG hỏi vị trí; ô điền đường + Phường + Tòa', (await t.locator('.gh-da-wrap').count()) === 1 && /Đã xác định được vị trí giao hàng/.test(await chu(t, '.gh-da-wrap')) && await t.evaluate(() => window.__geo) === 0
      && (await giaTri(t, '.gh-dia-chi')) === '12 ngõ 74/3 Trường Chinh' && (await t.locator('.gh-phuong').count()) === 0 /* KH-GIAO-TK-2: đã xác định vị trí → ẩn ô Phường (chủ quán 08.12) */ && (await giaTri(t, '.gh-chi-tiet')) === 'Tầng 3');
    k('C4 chip có mã, chưa báo phí → KHÔNG "Xem vị trí trên bản đồ" (App không giải mã ngược)', (await t.locator('.gh-ban-do').count()) === 0);
    S.bp = (n) => BP(`BP${n}`, { toa_do: XA500 });
    await tinh(t, S);
    k('B3 chip địa chỉ CŨ (lưu dạng mã cuối) → thân báo phí ghép lại mã ở ĐẦU (thử Ahamove 07.12)', cuoi(S) === `${MA}, ${HO_SO}`, cuoi(S));
    k('C5 mã từ chip (không gps vừa lấy) → không tự kiểm lệch: vẫn "Đã định vị · Cách quán 3,2 km" + bản đồ tại toa_do', /Đã xác định được vị trí giao hàng · Cách quán 3,2 km/.test(await chu(t, '.gh-da-wrap')) && (await t.locator('.gh-da-wrap .gh-ban-do').count()) === 1 && (await t.locator('.gh-phi .gh-ghim').count()) === 0);
  });

  them('gps-duoc', { rong: 390, S0: { vi: [], geo: { tra: { ...GPS, acc: 15 }, tre: 400 }, bp: (n) => BP(`BP${n}`, { toa_do: GAN }) } }, async ({ t, S }) => {
    await moTT(t); await chonGiao(t);
    await t.locator('.gh-gps').click();
    await t.waitForTimeout(60);
    const dang = await chu(t, '.gh-gps');
    await t.locator('.gh-gps').click({ force: true }).catch(() => {});
    k('C3 bấm nút → "Đang lấy vị trí…", khoá (bấm lặp không gọi lại)', /Đang lấy vị trí…/.test(dang) && (await t.locator('.gh-gps').getAttribute('aria-disabled')) === 'true', dang);
    await doi(t, async () => (await t.locator('.gh-da-wrap').count()) === 1);
    k('C3 được → ô xanh "Đã định vị" + "Bỏ vị trí"; nút GPS, câu, vạch biến mất; vị trí hỏi đúng 1 lần', /Đã xác định được vị trí giao hàng/.test(await chu(t, '.gh-da-wrap')) && /Bỏ vị trí/.test(await chu(t, '.gh-da-wrap'))
      && (await t.locator('.gh-gps, .gh-gps-phu, .gh-hoac').count()) === 0 && await t.evaluate(() => window.__geo) === 1);
    k('C4 ngay sau định vị (chưa báo phí) → "Xem vị trí trên bản đồ ›" tại gps vừa lấy', (await t.locator('.gh-da-wrap .gh-ban-do').getAttribute('href')) === `https://www.google.com/maps?q=${GPS.lat},${GPS.lng}` && /Xem vị trí trên bản đồ ›/.test(await chu(t, '.gh-ban-do')));
    await tinh(t, S);
    k('C3 thân báo phí: mã Plus Code ở ĐẦU dia_chi (07.12)', cuoi(S) === `${MA}, ${HO_SO}`, cuoi(S));
    k('C4 có báo phí → "Đã định vị · Cách quán 3,2 km"; bản đồ theo toa_do; hộp phí KHÔNG lặp "Xem chỗ ghim"', /Đã xác định được vị trí giao hàng · Cách quán 3,2 km/.test(await chu(t, '.gh-da-wrap'))
      && (await t.locator('.gh-ban-do').getAttribute('href')) === `https://www.google.com/maps?q=${GAN.lat},${GAN.lng}` && (await t.locator('.gh-phi .gh-ghim').count()) === 0);
    await chup(t, 'd3_390');
    const s = await kho(t);
    k('C3 toạ độ / mã KHÔNG nằm trong localStorage / sessionStorage', !s.includes('105.83') && !s.includes('20.99') && !s.includes('7PG7XRXQ'), s.slice(0, 200));
    await t.locator('.gh-doi').click(); await t.locator('.gh-dia-chi').fill('Ngõ 5 Láng Hạ');
    k('B5 đã định vị → không nhắc số nhà: bấm một lần là gọi POS', await tinh(t, S) && cuoi(S) === `${MA}, Ngõ 5 Láng Hạ, Phường Khương Đình, Hà Nội` && (await t.locator('.gh-bao-so').count()) === 0, cuoi(S));
    await t.locator('.gh-bo-vi-tri').click();
    k('C4 "Bỏ vị trí" → về nút GPS, bỏ báo phí, GIỮ chữ các ô', (await t.locator('.gh-gps').count()) === 1 && (await t.locator('.gh-da-wrap, .gh-phi').count()) === 0 && (await giaTri(t, '.gh-dia-chi')) === 'Ngõ 5 Láng Hạ' && (await giaTri(t, '.gh-phuong')) === 'Phường Khương Đình');
    const goi1 = await tinh(t, S, false);
    k('B5 chưa định vị + thiếu số nhà → lần bấm ĐẦU không gọi POS, câu nhắc + viền ô hồng', !goi1 && (await chu(t, '.gh-bao-so')) === THIEU_SO && (await t.locator('.gh-dia-chi.gh-o-loi').count()) === 1);
    k('B5 bấm lần nữa (chưa sửa ô) → tính phí bình thường; thân KHÔNG còn mã (đã Bỏ vị trí)', await tinh(t, S) && cuoi(S) === 'Ngõ 5 Láng Hạ, Phường Khương Đình, Hà Nội', cuoi(S));
    await t.locator('.gh-doi').click(); await t.locator('.gh-dia-chi').fill('Ngõ 6 Láng Hạ');
    k('B5 sửa ô đường → đếm lại: lần bấm đầu lại không gọi POS', !(await tinh(t, S, false)) && (await t.locator('.gh-bao-so').count()) === 1);
    await t.locator('.gh-dia-chi').fill('12 Ngõ 6 Láng Hạ');
    k('B5 có số nhà → gọi ngay', await tinh(t, S));
  });

  them('gps-tu-choi', { rong: 390, S0: { vi: [], geo: { loi: 1 } } }, async ({ t }) => {
    await moTT(t); await chonGiao(t);
    await t.locator('.gh-gps').click(); await doi(t, async () => (await t.locator('.gh-bao-vi-tri').count()) === 1);
    k('C3 từ chối → đúng câu "Bạn chưa cho phép truy cập vị trí…"', (await chu(t, '.gh-bao-vi-tri')) === TU_CHOI, await chu(t, '.gh-bao-vi-tri'));
    await t.waitForTimeout(1500);
    k('C3 App KHÔNG tự hỏi lại (1 lần sau 1,5 s)', await t.evaluate(() => window.__geo) === 1);
    await t.locator('.gh-gps').click(); await t.waitForTimeout(200);
    k('C3 khách bấm lần nữa mới gọi lại', await t.evaluate(() => window.__geo) === 2);
  });

  them('gps-xa', { rong: 390, S0: { vi: [], geo: { tra: { ...GPS, acc: 150 } }, hoSo: 'Ngõ 5 Láng Hạ, Phường Giảng Võ, Hà Nội' } }, async ({ t, S }) => {
    await moTT(t); await chonGiao(t);
    await t.locator('.gh-gps').click(); await doi(t, async () => (await t.locator('.gh-bao-vi-tri').count()) === 1);
    k('C3 sai số 150 m → "Chưa lấy được vị trí chính xác…", không định vị', (await chu(t, '.gh-bao-vi-tri')) === LOI_VI_TRI && (await t.locator('.gh-da-wrap').count()) === 0);
    await tinh(t, S, false);
    await chup(t, 'd4_390');
  });

  them('gps-im-lang', { rong: 390, S0: { vi: [], geo: { im: true } } }, async ({ t }) => {
    await moTT(t); await chonGiao(t);
    await t.locator('.gh-gps').click(); await t.waitForTimeout(100);
    await t.clock.fastForward(16500); await doi(t, async () => (await t.locator('.gh-bao-vi-tri').count()) === 1);
    k('C2/C3 trình duyệt im lặng → chốt 16 s của App → câu "Chưa lấy được…", nút bấm lại được', (await chu(t, '.gh-bao-vi-tri')) === LOI_VI_TRI && (await t.locator('.gh-gps').getAttribute('aria-disabled')) !== 'true');
  });

  them('khong-geo', { rong: 390, S0: { vi: [], geo: { khong: true } } }, async ({ t, S }) => {
    await moTT(t); await chonGiao(t);
    await t.locator('.gh-gps').click(); await doi(t, async () => (await t.locator('.gh-bao-vi-tri').count()) === 1);
    k('C3 trình duyệt không có vị trí (vd Zalo chặn) → câu "Chưa lấy được…"; nhập chữ vẫn tính phí được', (await chu(t, '.gh-bao-vi-tri')) === LOI_VI_TRI && await tinh(t, S));
  });

  them('c5-lech', { rong: 390, S0: { vi: [], geo: { tra: { ...GPS, acc: 10 } }, bp: (n) => BP(`BP${n}`, { toa_do: XA500 }) } }, async ({ t, S }) => {
    await moTT(t); await chonGiao(t);
    await t.locator('.gh-gps').click(); await doi(t, async () => (await t.locator('.gh-da-wrap').count()) === 1);
    await t.locator('.gh-tinh').click(); await doi(t, async () => bp(S).length === 1 && (await t.locator('.gh-bao-vi-tri').count()) === 1);
    k('C5 toa_do lệch 500 m so với vị trí vừa lấy → bỏ mã + báo phí, câu "Chưa lấy được…", về nút GPS', (await t.locator('.gh-da-wrap, .gh-phi').count()) === 0 && (await t.locator('.gh-gps').count()) === 1 && (await chu(t, '.gh-bao-vi-tri')) === LOI_VI_TRI);
    S.bp = (n) => BP(`BP${n}`);
    await tinh(t, S);
    k('C5 khách bấm Tính phí lại → theo chữ (không mã)', cuoi(S) === HO_SO, cuoi(S));
  });

  them('qua-nhieu-lan', { rong: 390, S0: { vi: [], bpLoi: [{ st: 429, o: { error: 'Bạn thử nhiều quá', code: 'QUA_NHIEU_LAN', thu_lai_sau_giay: 2 } }] } }, async ({ t, S }) => {
    await moTT(t); await chonGiao(t); await t.waitForTimeout(300);
    const nen = await t.evaluate(() => window.__nhip());
    await t.locator('.gh-tinh').click(); await doi(t, async () => /Thử lại sau/.test(await chu(t, '.gh-tinh')));
    const dem = await t.evaluate(() => window.__nhip());
    await t.waitForTimeout(3200);
    k('E2 đồng hồ chờ lượt về 0 → nút "Tính phí giao", hết khoá', (await chu(t, '.gh-tinh')).trim() === 'Tính phí giao' && !/btn-disabled/.test(await t.locator('.gh-tinh').getAttribute('class')));
    k('E2 về 0 → nhịp 1 giây tự tắt (số nhịp về như trước khi chờ)', dem > nen && await t.evaluate(() => window.__nhip()) === nen, `${nen} ${dem} ${await t.evaluate(() => window.__nhip())}`);
    k('E2 sau đó bấm được: gọi POS', await tinh(t, S));
  });

  const DON = (giao) => ({ ma: 'TQD77', so_hd: 'TQD77', ngay: '2026-10-30T20:31:00', tong: 78000, da_tra: 78000, trang_thai: null, thanh_toan: null, tien_trinh: 'dang_lam', qr: null, tien_ve_cho_doi_soat: false,
    mon: [{ ma: 'TLB', ten: 'Trà Lục Bảo', so_luong: 2, don_gia: 30000, thanh_tien: 60000, ghi_chu: '' }], cach_tra: 'qr', giu_vi: 0, con_lai: 78000, cach_nhan: 'giao',
    giao: { trang_thai: giao, dia_chi: AHA, phi: 18000, tai_xe: null, cap_nhat_luc: '2026-10-30T20:40:00' } });
  const demHoi = (S) => S.log.filter((x) => x.duong === '/don/TQD77' && x.pt === 'GET').length;
  const chay20 = async (t, n) => { for (let i = 0; i < n; i++) { await t.clock.runFor(20000); await t.waitForTimeout(60); } };
  them('giao-la', { gio: [], S0: { vi: [], donGiao: DON('bay_len_troi') } }, async ({ t, S }) => {
    await mo(t, '/don/TQD77'); await doi(t, async () => (await t.locator('.gh-td').count()) === 1);
    await chay20(t, 34);
    const a = demHoi(S);
    await chay20(t, 4);
    k('E3 giao.trang_thai lạ → hỏi lại 20 s tối đa 30 lần rồi dừng (1 lần mở + ≤ 30)', a >= 25 && a <= 31 && demHoi(S) === a, `${a} → ${demHoi(S)}`);
  });
  them('giao-la-cho-qr', { gio: [], S0: { vi: [], donGiao: { ...DON('bay_len_troi'), tien_trinh: 'cho_tra', da_tra: 0, qr: { chuoi: '000201', het_han: '2026-10-30T21:40:00' } } } }, async ({ t, S }) => {
    await mo(t, '/don/TQD77'); await doi(t, async () => (await t.locator('.gh-td').count()) === 1);
    await chay20(t, 24);
    const a = demHoi(S);
    await chay20(t, 2);
    const b = demHoi(S);
    await chay20(t, 10);
    const c = demHoi(S);
    await chay20(t, 3);
    k('E3 (soát vòng 1) chờ QR (nhịp 3 s) + trạng thái giao lạ → vẫn hỏi ở phút 8–9 (đếm theo THỜI GIAN, không theo số nhịp), quá 10 phút thì dừng', b > a && a > 40 && demHoi(S) === c, `${a} → ${b} → ${c} → ${demHoi(S)}`);
  });
  them('giao-biet', { gio: [], S0: { vi: [], donGiao: DON('dang_giao') } }, async ({ t, S }) => {
    await mo(t, '/don/TQD77'); await doi(t, async () => (await t.locator('.gh-td').count()) === 1);
    await chay20(t, 34);
    k('E3 trạng thái đã biết (dang_giao) → vẫn hỏi lại mỗi 20 s như cũ (không dừng sau 30)', demHoi(S) >= 33, demHoi(S));
  });

  for (const ca of CA) await ca();
}
