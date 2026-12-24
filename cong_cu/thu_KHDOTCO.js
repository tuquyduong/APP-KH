#!/usr/bin/env node
// THỬ KH-DOT-CO — hợp đồng v54 (đợt giảm giá theo món, "Ghi chú v54") + v55 (cỡ ly, "Ghi chú v55"); quyết định chủ quán 22:10 11.12 ("Ưu đãi nhiều nhất" chỉ món có uu_dai).
// Phần 1 thuần (giá ưu đãi của khách, cỡ ly trong giỏ / thân báo giá / đặt đơn, Ưu đãi nhiều nhất, dòng giảm đợt, tờ hoá đơn, danh mục /admin, K5 POS cũ / giỏ cũ).
// Phần 2 Chromium + POS giả (viec/KH-THU-TONG-1/pos_gia.js, cờ tinh.dotCo) — KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA.
// Chạy: node cong_cu/thu_KHDOTCO.js → "n đạt · m hỏng". LUU_ANH_DIR=<thư mục> → lưu ảnh.
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const J = (x) => JSON.stringify(x);
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const thu = (f) => { try { return f(); } catch (e) { return `LỖI ${e && e.message}`; } };
let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }

// Món mẫu theo hợp đồng v54 / v55 (cùng số với POS giả)
const UU_TLB = { gia: 28000, pt: 20, hang: [{ hang_id: 1, gia: 26600, pt: 24 }, { hang_id: 2, gia: 25200, pt: 28 }] };
const CO_TLB = [{ ma: 'thuong', ten: 'Thường', ten_ngan: 'M', gia: 35000, gia_hang: [{ hang_id: 2, gia: 25200 }] }, { ma: 'lon', ten: 'Lớn', ten_ngan: 'L', gia: 45000, gia_hang: [{ hang_id: 2, gia: 32400 }] }];
const TLB = { ma: 'TLB', ten: 'Trà Lục Bảo', gia: 35000, con_hang: true, gia_hang: [{ hang_id: 2, gia: 25200 }], uu_dai: UU_TLB, co: CO_TLB,
  topping: [{ ma: 'TCH', ten: 'Trân châu', gia: 5000, gia_hang: [{ hang_id: 2, gia: 3600 }], dot: { ten: 'Khai trương', pt: 20 }, gia_dot: 4000 }] };
const NEC = { ma: 'NEC', ten: 'Nước ép', gia: 45000, con_hang: true, gia_hang: [], uu_dai: { gia: 33750, pt: 25, hang: [{ hang_id: 2, gia: 33750, pt: 25 }] }, co: null };
const THH = { ma: 'THH', ten: 'Tàu hũ', gia: 25000, con_hang: true, uu_dai: { gia: 21250, pt: 15, hang: [] }, co: null };
const TPN = { ma: 'TPN', ten: 'Phổ Nhĩ', gia: 39000, con_hang: true, gia_hang: [{ hang_id: 2, gia: 35100 }], uu_dai: null, co: [{ ma: 'thuong', ten: 'Thường', ten_ngan: 'M', gia: 39000, gia_hang: [] }, { ma: 'lon', ten: 'Lớn', ten_ngan: 'L', gia: 49000, gia_hang: [{ hang_id: 2, gia: 44100 }] }] };
const CFM = { ma: 'CFM', ten: 'Cà phê', gia: 39000, con_hang: true, gia_hang: [{ hang_id: 2, gia: 35100 }], uu_dai: null, co: null };
const HET = { ma: 'HET', ten: 'Hết', gia: 30000, con_hang: false, uu_dai: { gia: 3000, pt: 90, hang: [] } };
const VANG = { id: 2, ten: 'Vàng' }, BAC = { id: 1, ten: 'Bạc' };

(async () => {
  console.log('Phần 1 — hàm thuần, thân gửi POS, danh mục');
  const GH = await nap('src/giaHang.js'), G = await nap('src/gio.js'), D = await nap('src/datDon.js'), MP = await nap('src/monPos.js'), HD = await nap('src/hoaDon.js');
  const ml = MP.uuDaiNhieuNhat ? (...a) => thu(() => MP.uuDaiNhieuNhat(...a).map((x) => x.mon.ma)) : () => 'thiếu';
  const menu = [CFM, THH, TLB, NEC, TPN, HET];

  // A — giá ưu đãi của khách (v54)
  const uu = GH.uuDaiChoKhach || (() => 'thiếu');
  k('A1 uuDaiChoKhach: vãng lai → uu_dai.gia/pt; hạng Vàng → dòng hạng 2; hạng không có dòng (Bạc) → uu_dai.gia/pt; uu_dai null / thiếu → null',
    J(thu(() => [uu(TLB, null), uu(TLB, VANG), uu(NEC, BAC), uu(CFM, VANG), uu({ ma: 'x', gia: 1 }, null)])) === J([{ gia: 28000, pt: 20 }, { gia: 25200, pt: 28 }, { gia: 33750, pt: 25 }, null, null]), J(GH.loiNap));
  k('A1 uuDaiChoKhach: sai dạng (pt 0 / gia chữ) → null (không vẽ số bịa)', J(thu(() => [uu({ uu_dai: { gia: 1000, pt: 0 } }, null), uu({ uu_dai: { gia: '1000', pt: 10 } }, null)])) === '[null,null]');
  const gt = GH.giaToppingChoKhach || (() => 'thiếu');
  k('A2 giá topping trong đợt: vãng lai gia_dot 4000; hạng Vàng gia_hang 3600 (đã gồm đợt); topping không đợt → gia', J(thu(() => [gt(TLB.topping[0], null), gt(TLB.topping[0], VANG), gt({ gia: 5000, gia_hang: [] }, null)])) === J([4000, 3600, 5000]));
  const mt = (await nap('src/menuLoc.js')).toppingCua;
  k('A2 toppingCua giữ dot / gia_dot của topping (POS v54); topping không đợt không thêm trường', thu(() => mt(TLB)[0].gia_dot === 4000 && !!mt(TLB)[0].dot && !('dot' in mt(CFM.topping ? CFM : { topping: [{ ma: 'a', ten: 'A', gia: 1 }] })[0])));

  // B — Ưu đãi nhiều nhất (quyết định 22:10 11.12)
  k('A3 Ưu đãi nhiều nhất (vãng lai): CHỈ món có uu_dai, % lớn → nhỏ: NEC 25 · TLB 20 · THH 15; món không uu_dai (CFM, TPN) và món hết không vào', J(ml(menu, 5, null)) === J(['NEC', 'TLB', 'THH']), J(ml(menu, 5, null)));
  k('A3 Ưu đãi nhiều nhất (hạng Vàng): theo pt của HẠNG khách: TLB 28 · NEC 25 · THH 15', J(ml(menu, 5, VANG)) === J(['TLB', 'NEC', 'THH']), J(ml(menu, 5, VANG)));
  k('A3 trần số món /admin (2) giữ; không món nào có uu_dai (POS cũ) → [] (tab / nhóm ẩn)', J(ml(menu, 2, VANG)) === J(['TLB', 'NEC']) && J(ml([CFM, TPN, { ...CFM, ma: 'C2', gia_hang: [{ hang_id: 2, gia: 1000 }] }], 5, VANG)) === '[]');
  const r0 = thu(() => MP.uuDaiNhieuNhat([TLB], 5, VANG)[0]);
  k('A3 phần tử trả { mon, gia, giaUuDai, pt } — số POS', r0 && r0.gia === 35000 && r0.giaUuDai === 25200 && r0.pt === 28, J(r0));

  // C — cỡ ly trong giỏ (v55)
  k('B1 coCua: mảng ≥ 2 cỡ hợp lệ → mảng; null / 1 cỡ / thiếu → null', thu(() => GH.coCua(TLB).length === 2 && GH.coCua(CFM) === null && GH.coCua({ co: [CO_TLB[0]] }) === null && GH.coCua({}) === null));
  const TLBD = { ...TLB, dot: { ten: 'Khai trương', pt: 20, cong_hang: true } }; // TLB có đợt (dot khác null)
  const TPNG = { ...TPN, dot: null, uu_dai: { gia: 27300, pt: 30, hang: [{ hang_id: 2, gia: 26000, pt: 33 }] } }; // TPN đang Giờ vàng (uu_dai không đợt)
  k('B1 giaMotLy: Thường có đợt → giá ưu đãi của khách; Lớn hạng Vàng (đợt) → co[].gia_hang 32400 (POS đã gồm đợt); cỡ lạ → null',
    J(thu(() => [GH.giaMotLy(TLBD, null, ''), GH.giaMotLy(TLBD, VANG, ''), GH.giaMotLy(TLBD, VANG, 'lon'), GH.giaMotLy(TLBD, null, 'xl')])) === J([28000, 25200, 32400, null]));
  k('B5 giaMotLy KHÔNG hiện số sai: Lớn + đợt + khách không hạng → null (co[] chưa có giá sau đợt); Lớn + Giờ vàng (uu_dai không đợt, hoặc /gio-vang đang chạy) → null kể cả có hạng',
    J(thu(() => [GH.giaMotLy(TLBD, null, 'lon'), GH.giaMotLy(TLBD, BAC, 'lon'), GH.giaMotLy(TPNG, VANG, 'lon'), GH.giaMotLy(TPN, VANG, 'lon', true)])) === J([null, null, null, null]));
  k('B5 Lớn không khuyến mãi → bảng cỡ: vãng lai co[].gia 49000, hạng Vàng 44100', J(thu(() => [GH.giaMotLy(TPN, null, 'lon'), GH.giaMotLy(TPN, VANG, 'lon')])) === J([49000, 44100]));
  k('B5 Giờ vàng: giá Thường theo HẠNG khách trong uu_dai.hang[] (26000 Vàng, 27300 vãng lai) — không bỏ hạng (luật D5 cũ chỉ còn cho POS cũ chưa có uu_dai)',
    J(thu(() => [GH.giaMotLy(TPNG, VANG, '', true), GH.giaMotLy(TPNG, null, '', true), GH.giaMotLy(TPN, VANG, '', true), GH.laGioVangMon(TPNG), GH.laGioVangMon(TLBD)])) === J([26000, 27300, 39000, true, false]));
  let gio = thu(() => G.themMon([], 'TLB', 1, '', [], ''));
  gio = thu(() => G.themMon(gio, 'TLB', 2, '', [], 'lon'));
  gio = thu(() => G.themMon(gio, 'TLB', 1, '', [], 'thuong'));
  k('B2 cùng món khác cỡ = dòng RIÊNG; thêm lại cùng cỡ cộng dồn; "thuong" = cỡ Thường (không mang co)', J(gio) === J([{ ma: 'TLB', so_luong: 2, ghi_chu: '' }, { ma: 'TLB', so_luong: 2, ghi_chu: '', co: 'lon' }]), J(gio));
  k('B2 khoaDong gồm cỡ (L ≠ Thường)', thu(() => G.khoaDong({ ma: 'TLB', ghi_chu: '' }) !== G.khoaDong({ ma: 'TLB', ghi_chu: '', co: 'lon' })));
  const kho = (v) => ({ d: v, getItem() { return this.d; }, setItem(_, x) { this.d = x; } });
  const k1 = kho(null);
  k('B2 lưu / đọc giỏ giữ co; co sai (số, quá 20 ký tự) bỏ → Thường', thu(() => G.ghiGio([...gio, { ma: 'CFM', so_luong: 1, ghi_chu: '', co: 5 }, { ma: 'NEC', so_luong: 1, ghi_chu: '', co: 'x'.repeat(21) }], k1)
    && J(G.docGio(k1)) === J([...gio, { ma: 'CFM', so_luong: 1, ghi_chu: '' }, { ma: 'NEC', so_luong: 1, ghi_chu: '' }])), k1.d);
  k('K5 giỏ cũ trên máy (không co) đọc y nguyên = cỡ Thường', J(thu(() => G.docGio(kho('[{"ma":"TLB","so_luong":2,"ghi_chu":"","topping":[{"ma":"TCH","so_phan":1}]}]')))) === J([{ ma: 'TLB', so_luong: 2, ghi_chu: '', topping: [{ ma: 'TCH', so_phan: 1 }] }]));
  k('B2 boToppingKhongCon giữ cỡ khi bỏ topping quán không còn bán', J(thu(() => G.boToppingKhongCon([{ ma: 'TLB', so_luong: 1, ghi_chu: '', topping: [{ ma: 'BO', so_phan: 1 }], co: 'lon' }], [TLB]).gio)) === J([{ ma: 'TLB', so_luong: 1, ghi_chu: '', co: 'lon' }]));
  k('B2 chenDong / boTopping / boDongDaGui giữ đúng cỡ', thu(() => {
    const g1 = G.chenDong([gio[0]], gio[1], 1);
    const g2 = G.boTopping([{ ma: 'TLB', so_luong: 1, ghi_chu: '', topping: [{ ma: 'TCH', so_phan: 1 }], co: 'lon' }], 0, 'TCH');
    const g3 = G.boDongDaGui(gio, [{ ma: 'TLB', so_luong: 2, co: 'lon' }]);
    return J(g1) === J(gio) && J(g2) === J([{ ma: 'TLB', so_luong: 1, ghi_chu: '', co: 'lon' }]) && J(g3) === J([gio[0]]);
  }));
  const tt = (d, ds) => thu(() => G.trangThaiDong(d, ds));
  const anL = { ...TLB, co: null };
  k('B4 trangThaiDong: cỡ Lớn khi quán ẩn cỡ (co null / thiếu mã) → coHet, không bán; dòng Thường vẫn bán; cỡ còn → bán',
    tt(gio[1], [anL]).coHet === true && tt(gio[1], [anL]).conBan === false && tt(gio[0], [anL]).conBan === true && tt(gio[1], [TLB]).conBan === true && tt(gio[1], [TLB]).coHet === false, J([tt(gio[1], [anL]), tt(gio[0], [anL])]));
  k('B1 giaHinhDung theo cỡ: Lớn ×2 + Trân châu (hạng Vàng, đợt) = (32400 + 3600) × 2 = 72000; Thường ×1 vãng lai = 28000; Lớn vãng lai có đợt → null (ẩn, không số sai)',
    thu(() => G.giaHinhDung(TLBD, VANG, 2, [{ ma: 'TCH', so_phan: 1 }], () => VANG, 'lon')) === 72000 && thu(() => G.giaHinhDung(TLBD, null, 1, [], () => null, '')) === 28000
    && thu(() => G.giaHinhDung(TLBD, null, 1, [], () => null, 'lon')) === null);

  // D — thân gửi POS (đụng tiền)
  const than = thu(() => D.thanBaoGia(gio));
  k('B2 thân báo giá: dòng Lớn có co "lon", dòng Thường KHÔNG có trường co', J(than.mon) === J([{ ma: 'TLB', so_luong: 2 }, { ma: 'TLB', so_luong: 2, co: 'lon' }]), J(than));
  const tdd = thu(() => D.thanDatDon(gio, {}, { cachTra: 'qr', khoaGui: 'k'.repeat(20), tongDaXem: 1 }));
  k('B3 thân đặt đơn: co đi đúng dòng; bản ghi lần gửi (banGhiGui) giữ co', J(tdd.mon) === J(than.mon) && J(thu(() => D.banGhiGui(tdd, 1).than.mon)) === J(than.mon));
  const cu = [{ ma: 'CFM', so_luong: 1, ghi_chu: 'Ít đá' }, { ma: 'TLB', so_luong: 2, ghi_chu: '', topping: [{ ma: 'TCH', so_phan: 1 }] }];
  k('K5 giỏ không cỡ: thân báo giá / đặt đơn Y NHƯ TRƯỚC (không trường co → băm khoa_gui của POS không đổi)',
    J(thu(() => D.thanBaoGia(cu))) === J({ mon: [{ ma: 'CFM', so_luong: 1, ghi_chu: 'Ít đá' }, { ma: 'TLB', so_luong: 2, topping: [{ ma: 'TCH', so_phan: 1 }] }], cach_nhan: 'tai_quan' }));
  const bg = thu(() => D.docBaoGia({ dong: [{ ma: 'TLB', co: 'thuong', so_luong: 1, thanh_tien: 35000 }, { ma: 'TLB', co: 'lon', so_luong: 1, thanh_tien: 45000 }, { ma: 'CFM', co: null, so_luong: 1, thanh_tien: 39000 }],
    tam_tinh: 119000, giam: [{ loai: 'hang', so_tien: 5000 }, { loai: 'dot', so_tien: 16000, ten: 'Khai trương' }], phi_giao: 0, tong: 98000 }));
  k('B2 docBaoGia đọc dong[].co (null với món một cỡ / POS cũ)', J(bg.dong.map((d) => d.co)) === J(['thuong', 'lon', null]), J(bg.dong));
  k('A4 giam[] loai "dot" giữ tên đợt, xếp ĐẦU các dòng giảm', J(bg.giam) === J([{ loai: 'dot', soTien: 16000, ten: 'Khai trương' }, { loai: 'hang', soTien: 5000 }]), J(bg.giam));
  k('A4 tenGiam dot → "Ưu đãi Khai trương"; thiếu tên → "Ưu đãi đợt giảm giá"', thu(() => D.tenGiam({ loai: 'dot', ten: 'Khai trương' })) === 'Ưu đãi Khai trương' && thu(() => D.tenGiam({ loai: 'dot' })) === 'Ưu đãi đợt giảm giá');
  k('B3 "Đặt lại" theo mon[].co (hợp đồng v56 — KH-HD56); dòng không co = cỡ Thường, không suy cỡ từ tên "(L)"',
    J(thu(() => D.monDatLai({ mon: [{ ma: 'TLB', ten: 'Trà Lục Bảo (L)', so_luong: 1, co: 'lon' }, { ma: 'TLB', ten: 'Trà Lục Bảo (L)', so_luong: 2 }] }, [TLB]))) === J({ them: [{ ma: 'TLB', so_luong: 1, ghi_chu: '', co: 'lon' }, { ma: 'TLB', so_luong: 2, ghi_chu: '' }], boQua: 0 })
    && !('co' in thu(() => D.docDon({ don: { ma: 'A1', mon: [{ ma: 'TLB', ten: 'Trà (L)', so_luong: 1, co: 'lon' }] } }).mon[0])));
  k('B2 tên dòng có cỡ: "Trà Lục Bảo (L)"; Thường → tên món; cỡ không còn → tên món (không hiện mã máy — dòng có cảnh báo)', J(thu(() => [GH.tenTheoCo(TLB, 'lon'), GH.tenTheoCo(TLB, ''), GH.tenTheoCo(anL, 'lon')])) === J(['Trà Lục Bảo (L)', 'Trà Lục Bảo', 'Trà Lục Bảo']));
  k('A4 tờ hoá đơn: dòng uu_dai_dot vào nhóm tiền, vẽ màu giảm', thu(() => HD.nhomHoaDon('uu_dai_dot') === 'tien' && HD.laDongGiam('uu_dai_dot') === true));

  // E — danh mục /admin (CLAUDE.md §11)
  const IDX = await nap('src/noiDung/nd/index.js'), MN = await nap('src/noiDung/manNhom.js'), ND = await nap('src/noiDung/nd.js');
  const DM = Object.fromEntries((IDX.DANH_MUC || []).map((m) => [m.khoa, m]));
  const MOI = ['mon.co.t', 'mon.co.giaThuong', 'hien.mon.co', 'gio.co.ten', 'gio.co.het', 'gio.co.lai', 'tt.coHet', 'mon.dot.nhan', 'giam.dot', 'giam.dotTron'];
  k('C1 chữ mới là mục sửa được của danh mục (không khoá)', MOI.every((x) => DM[x] && !DM[x].khoaBoi), MOI.filter((x) => !DM[x]).join(', '));
  k('C1 khối hàng cỡ có công tắc hien.mon.co (battat, mặc định bật)', DM['hien.mon.co'] && DM['hien.mon.co'].loai === 'battat' && DM['hien.mon.co'].macDinh === true);
  k('C1 phần POS là mục KHOÁ có chỉ đường: mon.co "POS › Cài đặt › Cỡ ly", mon.dot "POS › Cài đặt › Khuyến mãi › Đợt giảm giá" (GIAO-DIEN-6, KH-HD58)',
    DM['mon.co'] && DM['mon.co'].khoaBoi === 'pos' && DM['mon.co'].chiDuong === 'POS › Cài đặt › Cỡ ly' && DM['mon.dot'] && DM['mon.dot'].khoaBoi === 'pos' && DM['mon.dot'].chiDuong === 'POS › Cài đặt › Khuyến mãi › Đợt giảm giá');
  // KH-UUDAI-GON PA-A (chủ quán 12.12): Trang chủ bỏ tab "Ưu đãi nhiều nhất" → mục khoá home.deal.so (thứ tự tab đó) bỏ cùng; luật 22:10 còn ở nhóm Menu / phần gợi ý (home.uuDai.so).
  k('C1 home.deal.so (thứ tự tab Ưu đãi nhiều nhất ở Trang chủ) đã bỏ cùng tab (KH-UUDAI-GON); home.uuDai.so còn, nói luật 22:10', !DM['home.deal.so'] && DM['home.uuDai.so'] && /đợt giảm \/ Giờ vàng/.test(DM['home.uuDai.so'].ten), J(DM['home.uuDai.so']));
  k('C1 mục mới tới được ở /admin › Chữ của màn này (Trang món / Giỏ / Thanh toán / Trang chủ)', [['mon', 'mon.co.t'], ['mon', 'mon.co'], ['mon', 'mon.dot'], ['mon', 'mon.dot.nhan'], ['giohang', 'gio.co.lai'], ['giohang', 'giam.dot'], ['thanhtoan', 'tt.coHet'], ['trangchu', 'mon.dot']]
    .every(([t, x]) => DM[x] && MN.nhomCuaTrang(t).includes(DM[x].man)));
  k('C1 kiemDanhMuc sạch', J(thu(() => ND.kiemDanhMuc(IDX.DANH_MUC))) === '[]', J(thu(() => ND.kiemDanhMuc(IDX.DANH_MUC))).slice(0, 200));
  const tm = docTho('src/pages/TrangMon.jsx'), mo = docTho('src/components/MonO.jsx');
  k('C1 màn gắn data-nd: Trang món hàng cỡ (mon.co.t, mon.co, mon.co.giaThuong, hien.mon.co); thẻ món nhãn −% + giá (mon.dot.nhan, GiaUuDai → mon.dot)',
    /<Chu k="mon\.co\.t"/.test(tm) && /ndDau\('mon\.co'\)/.test(tm) && /ndDau\('mon\.co\.giaThuong'\)/.test(tm) && /ndHien\('hien\.mon\.co'\)/.test(tm) && /ndDau\('mon\.dot\.nhan'\)/.test(mo) && /ndDau\('mon\.dot'\)/.test(docTho('src/components/GiaMon.jsx')));
  const demo = docTho('thiet_ke/app_kh_demo.html').split('\n'), css = docTho('src/giaoDien/demo_dot.css');
  k('C1 CSS giá gạch + hàng cỡ CHÉP NGUYÊN dòng demo (183, 202, 724–728, 941–942) và được nạp ở main.jsx', [183, 202, 724, 725, 726, 727, 728, 941, 942].every((n) => demo[n - 1] && css.includes(demo[n - 1]))
    && /import '\.\/giaoDien\/demo_dot\.css'/.test(docTho('src/main.jsx')));
  k('C1 hợp đồng v54 / v55 có trong bản chép (uu_dai, co, CO_KHONG_BAN)', /Ghi chú v54/.test(docTho('thiet_ke/HOP_DONG_API_KH.md')) && /CO_KHONG_BAN/.test(docTho('thiet_ke/HOP_DONG_API_KH.md')));
  k('C1 quyết định 22:10 11.12 ghi ở sổ (Ưu đãi nhiều nhất theo uu_dai)', /22:10[^\n]*Ưu đãi nhiều nhất/.test(docTho('thiet_ke/QUYET_DINH_APPKH.md')));
  k('K5 POS giả mặc định (POS cũ): /menu không có dot / uu_dai / co — bài cũ chạy như trước; bật dotCo thì có', !!PG && PG.menuGoc().data.every((m) => !('co' in m) && !('uu_dai' in m))
    && typeof PG.menuDotCo === 'function' && PG.menuDotCo(PG.menuGoc(), '').data.find((m) => m.ma === 'TLB').co.length === 2);

  console.log('Phần 2 — App thật trong Chromium');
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
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luu = process.env.LUU_ANH_DIR;
  if (luu) fs.mkdirSync(luu, { recursive: true });
  const anh = async (t, ten) => { if (luu) await t.screenshot({ path: path.join(luu, ten) }); };
  const HANG_VANG = { id: 2, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, het_han: '2027-12-09T23:59:59' };
  async function may(ten, { rong = 390, dotCo = true, dangNhap = false, hang = null, gio = null, gv = '' } = {}, chay) {
    const pos = taoPos();
    pos.tinh.dotCo = dotCo; pos.tinh.gv = gv;
    const kh = pos.khach.get('0912000111');
    if (hang) kh.hang = hang;
    kh.so_du_vi = 0;
    const tok = dangNhap ? pos.capToken('0912000111') : '';
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(([t, g]) => {
      localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
      if (!sessionStorage.getItem('gieo')) { sessionStorage.setItem('gieo', '1'); if (t) localStorage.setItem('kh_token', t); if (g) localStorage.setItem('kh_gio', g); }
    }, [tok, gio]);
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try { await chay(t, pos); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  const the = (t) => t.locator('#catalog .prod-card').evaluateAll((es) => Object.fromEntries(es.map((c) => [c.querySelector('.prod-name').textContent.trim(), {
    now: (c.querySelector('.prod-price .now') || {}).textContent || '', old: (c.querySelector('.prod-price .old') || {}).textContent || '',
    gach: c.querySelector('.prod-price .old') ? getComputedStyle(c.querySelector('.prod-price .old')).textDecorationLine : '',
    tag: (c.querySelector('.prod-img .prod-tag') || {}).textContent || '', lad: !!c.querySelector('.lad'), khoa: c.querySelector('.prod-price') ? c.querySelector('.prod-price').getAttribute('data-nd-khoa') : null,
  }])));
  const tranNgang = (t) => t.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  const thanCuoi = (pos, duong) => { const g = pos.goi.filter((x) => x.duong === duong && x.pt === 'POST'); return g.length ? g[g.length - 1].than : null; };
  const nhoGoi = (pos) => { const goc = pos.traLoiKh; if (pos.goi) return; pos.goi = []; pos.traLoiKh = (pt, d, tv, than, a) => { pos.goi.push({ pt, duong: d, than }); return goc(pt, d, tv, than, a); }; };

  for (const rong of [390, 360, 430]) {
    await may(`menu vãng lai ${rong}`, { rong }, async (t) => {
      await t.goto(URL0 + '/menu'); await t.locator('#catalog .prod-card').first().waitFor(); await t.waitForTimeout(300);
      const d = await the(t);
      const tlb = d['Trà Lục Bảo'] || {}, nec = d['Nước ép Cần tây Táo xanh'] || {}, cfm = d['Cà phê Muối'] || {};
      k(`M1 [${rong}] thẻ có đợt: Trà Lục Bảo giá 28.000đ (uu_dai.gia) + 35.000đ gạch + nhãn -20%; Nước ép 33.750đ / 45.000đ / -25%`,
        /28\.000/.test(tlb.now) && /35\.000/.test(tlb.old) && tlb.gach === 'line-through' && tlb.tag === '-20%' && /33\.750/.test(nec.now) && /45\.000/.test(nec.old) && nec.tag === '-25%', J([tlb, nec]));
      k(`M1 [${rong}] giá ưu đãi gắn khoá POS (data-nd-khoa); món không đợt (Cà phê) không gạch, không nhãn −%`, tlb.khoa === 'pos' && !cfm.old && !cfm.tag, J(cfm));
      k(`M1 [${rong}] không tràn ngang`, !(await tranNgang(t)));
      await anh(t, `the_mon_dot_${rong}.png`);
      await t.goto(URL0 + '/mon/tra-luc-bao'); await t.locator('#detail .size-row').waitFor(); await t.waitForTimeout(200);
      const oL = await t.locator('#detail .size-opt', { hasText: 'Lớn' }).textContent();
      await t.locator('#detail .size-opt', { hasText: 'Lớn' }).click(); await t.waitForTimeout(200);
      const nut = await t.locator('#detail .detail-addcart').textContent();
      k(`B5 [${rong}] vãng lai + đợt + cỡ Lớn: ô chỉ "Lớn-20%" (không giá gốc cỡ), chọn Lớn → nút không số, không hàng giá`, oL === 'Lớn-20%' && !/\d/.test(nut)
        && (await t.locator('#detail .detail-price-row, #detail .ladd').count()) === 0, J([oL, nut]));
      // KH-UUDAI-GON PA-A: Trang chủ bỏ tab "Ưu đãi nhiều nhất" — cùng hàm uuDaiNhieuNhat vẽ món ở lưới "Ưu đãi mới" của tab Ưu đãi (thẻ món, không thẻ chương trình / mã)
      await t.goto(URL0 + '/uudai'); await t.locator('#rewards .ud-luoi > .prod-card:not(.ud-o)').first().waitFor(); await t.waitForTimeout(300);
      const ds = await t.locator('#rewards .ud-luoi > .prod-card:not(.ud-o) .prod-name').allInnerTexts();
      k(`M2 [${rong}] Ưu đãi mới (vãng lai): món có đợt, % lớn trước: Nước ép 25 · Trà Lục Bảo 20 · Tàu hũ 15`, J(ds) === J(['Nước ép Cần tây Táo xanh', 'Trà Lục Bảo', 'Tàu hũ Gừng']), J(ds));
      await anh(t, `uu_dai_moi_${rong}.png`);
    });
  }
  await may('Ưu đãi theo hạng Vàng', { dangNhap: true, hang: HANG_VANG }, async (t) => {
    await t.goto(URL0 + '/uudai'); await t.locator('#rewards .ud-luoi > .prod-card:not(.ud-o)').first().waitFor(); await t.waitForTimeout(1200);
    const ds = await t.locator('#rewards .ud-luoi > .prod-card:not(.ud-o) .prod-name').allInnerTexts();
    k('M2 Ưu đãi mới (khách hạng Vàng): xếp theo % của hạng: Trà Lục Bảo 28 · Nước ép 25 · Tàu hũ 15', J(ds) === J(['Trà Lục Bảo', 'Nước ép Cần tây Táo xanh', 'Tàu hũ Gừng']), J(ds));
    const tag = await t.locator('#rewards .ud-luoi > .prod-card:not(.ud-o)').first().locator('.prod-tag').textContent();
    k('M2 nhãn −% của khách hạng Vàng trên Trà Lục Bảo = -28%', tag === '-28%', tag);
  });
  await may('POS cũ (không uu_dai)', { dotCo: false }, async (t) => {
    // KH-UUDAI-GON (góp ý 14:11): LUÔN 2 tab — tab "Ưu đãi nhiều nhất" không món thì hiện câu nhẹ (ud.tab.nhieu.trong), không thẻ món
    await t.goto(URL0 + '/uudai'); await t.locator('#rewards .ud-moi').waitFor(); await t.waitForTimeout(1200);
    const mon = await t.locator('#rewards .ud-moi .prod-card').count();
    k('M3 POS chưa có đợt / Giờ vàng (không món nào uu_dai) → tab Ưu đãi nhiều nhất KHÔNG có thẻ món, chỉ câu nhẹ (bỏ luật "giá hạng thấp hơn"; KH-UUDAI-GON: tab Trang chủ đã bỏ)', mon === 0 && (await t.locator('#rewards .ud-moi [data-nd="ud.tab.nhieu.trong"]').count()) === 1, mon);
    await t.goto(URL0 + '/menu'); await t.locator('#catalog .prod-card').first().waitFor(); await t.waitForTimeout(300);
    const d = await the(t);
    k('K5 POS cũ: thẻ món như trước (bậc giá hạng, không gạch, không nhãn −%)', Object.values(d).every((x) => !x.old && !x.tag) && d['Trà Lục Bảo'].lad, J(d['Trà Lục Bảo']));
    await t.goto(URL0 + '/mon/tra-luc-bao'); await t.locator('#detail .detail-name').waitFor(); await t.waitForTimeout(200);
    k('K5 POS cũ: Trang món không hàng cỡ', (await t.locator('#detail .size-row').count()) === 0);
  });

  // Trang món + giỏ + thanh toán (khách đăng nhập, hạng Vàng)
  for (const rong of [390, 360, 430]) await may(`cỡ ly ${rong}`, { rong, dangNhap: true, hang: HANG_VANG }, async (t, pos) => {
    nhoGoi(pos);
    await t.goto(URL0 + '/mon/tra-luc-bao'); await t.locator('#detail .size-row').waitFor(); await t.waitForTimeout(300);
    const oCo = () => t.locator('#detail .size-opt').evaluateAll((es) => es.map((e) => ({ ten: e.querySelector('b').textContent, on: e.classList.contains('on'), chu: e.textContent })));
    const c0 = await oCo();
    k('B1 Trang món: hàng cỡ "Thường" · "Lớn" (chữ POS), Thường chọn sẵn; Thường = giá ưu đãi hạng 25.200đ, Lớn = giá hạng cỡ 32.400đ + "Giá thường 45.000đ"',
      J(c0.map((x) => [x.ten, x.on])) === J([['Thường', true], ['Lớn', false]]) && /25\.200/.test(c0[0].chu) && /32\.400/.test(c0[1].chu) && /Giá thường 45\.000/.test(c0[1].chu), J(c0));
    const giaTren = async () => t.evaluate(() => ({ now: (document.querySelector('#detail .detail-price-row .now') || {}).textContent || '', old: (document.querySelector('#detail .detail-price-row .old') || {}).textContent || '',
      tag: (document.querySelector('#detail .detail-hero .tag') || {}).textContent || '', nut: document.querySelector('#detail .detail-addcart').textContent }));
    const g0 = await giaTren();
    k('A2 Trang món có đợt (Thường): 25.200đ + 35.000đ gạch + nhãn -28%; nút Thêm vào giỏ 25.200đ', /25\.200/.test(g0.now) && /35\.000/.test(g0.old) && g0.tag === '-28%' && /25\.200/.test(g0.nut), J(g0));
    const tp = await t.locator('#detail .tcard', { hasText: 'Trân châu' }).first().textContent();
    k('A2 topping trong đợt: Trân châu giá hạng Vàng sau đợt 3.600đ', /3\.600/.test(tp), tp);
    await t.locator('#detail .size-row').evaluate((e) => e.scrollIntoView({ block: 'center' })); await anh(t, `trang_mon_co_thuong_${rong}.png`);
    await t.locator('#detail .size-opt', { hasText: 'Lớn' }).click(); await t.waitForTimeout(200);
    const g1 = await giaTren(), c1 = await oCo();
    k('B1 chọn Lớn: ô Lớn sáng; nút Thêm vào giỏ theo giá Lớn 32.400đ; hết nhãn −% / giá gạch của cỡ Thường', c1[1].on && !c1[0].on && /32\.400/.test(g1.nut) && !g1.old && !g1.tag, J([g1, c1]));
    k(`B1 [${rong}] không tràn ngang`, !(await tranNgang(t)));
    await t.locator('#detail .size-row').evaluate((e) => e.scrollIntoView({ block: 'center' })); await anh(t, `trang_mon_co_lon_${rong}.png`);
    await t.locator('#detail .detail-addcart').click(); await t.waitForTimeout(400);
    await t.goto(URL0 + '/mon/tra-luc-bao'); await t.locator('#detail .size-row').waitFor();
    await t.locator('#detail .detail-addcart').click(); await t.waitForTimeout(400);
    const gioMay = await t.evaluate(() => JSON.parse(localStorage.getItem('kh_gio')));
    k('B2 giỏ trên máy: Lớn và Thường là HAI dòng; dòng Lớn có co "lon", dòng Thường không co', J(gioMay) === J([{ ma: 'TLB', so_luong: 1, ghi_chu: '', co: 'lon' }, { ma: 'TLB', so_luong: 1, ghi_chu: '' }]), J(gioMay));
    await t.goto(URL0 + '/mon/ca-phe-muoi'); await t.locator('#detail .detail-name').waitFor(); await t.waitForTimeout(200);
    k('B1 món một cỡ (co null): không hàng cỡ', (await t.locator('#detail .size-row').count()) === 0);
    await t.goto(URL0 + '/giohang'); await t.locator('#cart .cart-item').first().waitFor(); await t.waitForTimeout(1500);
    const ten = await t.locator('#cart .cart-name').allInnerTexts();
    k('B2 Giỏ: "Trà Lục Bảo (L)" và "Trà Lục Bảo" là hai dòng', J(ten) === J(['Trà Lục Bảo (L)', 'Trà Lục Bảo']), J(ten));
    const bgThan = thanCuoi(pos, '/gio/bao-gia');
    k('B2 báo giá gửi co "lon" ở dòng Lớn, KHÔNG gửi co ở dòng Thường', bgThan && J(bgThan.mon) === J([{ ma: 'TLB', so_luong: 1, co: 'lon' }, { ma: 'TLB', so_luong: 1 }]), J(bgThan));
    const giam = await t.locator('#cart .bang-tien .summary-row.discount').allInnerTexts();
    k('A4 Giỏ: dòng "Ưu đãi Khai trương" đứng ĐẦU các dòng giảm (số POS 16.000đ)', /^Ưu đãi Khai trương/.test(giam[0] || '') && /16\.000/.test(giam[0] || ''), J(giam));
    await anh(t, `gio_hai_co_${rong}.png`);
    await t.locator('#cart .checkout-btn').click(); await t.locator('#checkout .nut-dat').waitFor(); await t.waitForTimeout(1500);
    const giamTt = await t.locator('#checkout .bang-tien .summary-row.discount').allInnerTexts();
    k('A4 Thanh toán: dòng "Ưu đãi Khai trương" đứng đầu các dòng giảm', /^Ưu đãi Khai trương/.test(giamTt[0] || ''), J(giamTt));
    await t.locator('#checkout .bang-tien').evaluate((e) => e.scrollIntoView({ block: 'center' })); await anh(t, `thanh_toan_uu_dai_dot_${rong}.png`);
    await t.locator('#checkout .nut-dat').click(); await t.waitForURL(/\/don\//, { timeout: 8000 }); await t.waitForTimeout(500);
    const donThan = thanCuoi(pos, '/don');
    const ghi = await t.evaluate(() => JSON.parse(localStorage.getItem('kh_don_gui') || 'null'));
    k('B3 đặt đơn gửi co đúng dòng; bản ghi kh_don_gui giữ co (gửi lại đúng thân)', donThan && J(donThan.mon) === J(bgThan.mon) && ghi && J(ghi.than.mon) === J(bgThan.mon), J([donThan && donThan.mon, ghi && ghi.than.mon]));
    const kh = pos.khach.get('0912000111'), ma = kh.don[0].ma;
    k('B3 POS đặt tên dòng "Trà Lục Bảo (L)"', kh.don[0].mon[0].ten === 'Trà Lục Bảo (L)', kh.don[0].mon[0].ten);
    pos.traTien('0912000111', ma);
    for (let i = 0; i < 30; i++) { const g = await t.evaluate(() => localStorage.getItem('kh_gio')); if (g === '[]') break; await t.waitForTimeout(300); }
    k('B3 đơn trả xong: giỏ dọn ĐÚNG hai dòng đã gửi (khớp theo cỡ)', (await t.evaluate(() => localStorage.getItem('kh_gio'))) === '[]', await t.evaluate(() => localStorage.getItem('kh_gio')));
    await t.goto(URL0 + `/taikhoan/donhang/${ma}`); await t.locator('#orderdetail .ct-dong').first().waitFor(); await t.waitForTimeout(300);
    const hd = await t.locator('#orderdetail .ct-giam').allInnerTexts(); // KH-CT-DON-2: dòng giảm của màn gọn
    k('A4 Chi tiết đơn: dòng hoá đơn uu_dai_dot "Ưu đãi Khai trương −16.000đ" vẽ như dòng giảm', hd.some((x) => /Ưu đãi Khai trương/.test(x) && /16\.000/.test(x)), J(hd));
  });

  // CO_KHONG_BAN — quán vừa ẩn cỡ Lớn
  await may('CO_KHONG_BAN', { dangNhap: true, gio: '[{"ma":"TLB","so_luong":1,"ghi_chu":"","co":"lon"},{"ma":"TLB","so_luong":2,"ghi_chu":""}]' }, async (t, pos) => {
    nhoGoi(pos);
    await t.goto(URL0 + '/trangchu'); await t.locator('#home').waitFor(); await t.waitForTimeout(800); // menu (còn cỡ Lớn) đã về
    pos.tinh.coAn = 'lon';
    const lanMenu = pos.goi.filter((x) => x.duong === '/menu').length;
    await t.locator('.tabbar .tab', { hasText: 'Giỏ hàng' }).click(); // chuyển màn trong App (không tải lại trang): menu đang giữ vẫn còn cỡ Lớn — chỉ CO_KHONG_BAN mới làm App lấy lại /menu
    await t.locator('#cart .cart-item').first().waitFor(); await t.waitForTimeout(2500);
    const dong = await t.locator('#cart .cart-item').evaluateAll((es) => es.map((e) => ({ ten: e.querySelector('.cart-name').textContent, chu: e.textContent, nut: !!e.querySelector('[data-nd="gio.co.lai"]') })));
    k('B4 sau CO_KHONG_BAN App tải lại /menu', pos.goi.filter((x) => x.duong === '/menu').length > lanMenu);
    k('B4 dòng Lớn bị đánh dấu "Quán không còn bán cỡ này" + nút "Chọn lại cỡ"; dòng Thường KHÔNG bị đánh dấu', dong.length === 2 && dong[0].nut && /Quán không còn bán cỡ này/.test(dong[0].chu) && !dong[1].nut, J(dong));
    k('B4 nút đi tiếp khoá (không tự đặt), giỏ KHÔNG tự đổi Lớn sang Thường', (await t.locator('#cart .checkout-btn.btn-disabled').count()) === 1
      && J(await t.evaluate(() => JSON.parse(localStorage.getItem('kh_gio')))) === J([{ ma: 'TLB', so_luong: 1, ghi_chu: '', co: 'lon' }, { ma: 'TLB', so_luong: 2, ghi_chu: '' }]));
    await anh(t, 'gio_co_khong_ban_390.png');
    k('B4 dòng cỡ hết mờ (co-het: ảnh / tên / số lượng), nút ✕ và "Chọn lại cỡ" vẫn rõ', await t.evaluate(() => { const e = document.querySelector('#cart .cart-item'); const n = e && e.querySelector('[data-nd="gio.co.lai"]');
      return !!e && e.classList.contains('co-het') && getComputedStyle(e.querySelector('.cart-name')).opacity === '0.55' && !!n && getComputedStyle(n).opacity === '1'; }),
      await t.evaluate(() => { const e = document.querySelector('#cart .cart-item'); return e ? e.className + ' | ' + getComputedStyle(e.querySelector('.cart-name')).opacity : 'không có'; }));
    await t.locator('#cart [data-nd="gio.co.lai"]').click(); await t.locator('#detail .detail-name').waitFor(); await t.waitForTimeout(300);
    k('B4 "Chọn lại cỡ": mở Trang món Trà Lục Bảo (không còn ô Lớn) và KHÔNG xoá dòng cũ (giữ số lượng / ghi chú — khách tự xoá)', /Trà Lục Bảo/.test(await t.locator('#detail .detail-name').textContent())
      && (await t.locator('#detail .size-row').count()) === 0 && J(await t.evaluate(() => JSON.parse(localStorage.getItem('kh_gio')))) === J([{ ma: 'TLB', so_luong: 1, ghi_chu: '', co: 'lon' }, { ma: 'TLB', so_luong: 2, ghi_chu: '' }]));
    await t.goBack(); await t.locator('#cart .cart-item').first().waitFor(); await t.waitForTimeout(400);
    k('B4 Back về giỏ: dòng cỡ hết vẫn đó, vẫn đánh dấu; nút đi tiếp vẫn khoá', (await t.locator('#cart .cart-item.co-het').count()) === 1 && (await t.locator('#cart .checkout-btn.btn-disabled').count()) === 1);
    await t.locator('#cart .cart-item.co-het .cart-xoa').click(); await t.waitForTimeout(2000);
    k('B4 khách xoá dòng cỡ hết bằng ✕ → còn dòng Thường, nút đi tiếp mở lại (báo giá chạy)', (await t.locator('#cart .cart-item').count()) === 1 && (await t.locator('#cart .checkout-btn.btn-disabled').count()) === 0);
  });

  // CO_KHONG_BAN ở BƯỚC ĐẶT ĐƠN (Thanh toán) — báo giá còn được, quán ẩn cỡ đúng lúc bấm đặt
  await may('CO_KHONG_BAN đặt đơn', { dangNhap: true, gio: '[{"ma":"TLB","so_luong":1,"ghi_chu":"","co":"lon"}]' }, async (t, pos) => {
    nhoGoi(pos);
    await t.goto(URL0 + '/thanhtoan'); await t.locator('#checkout .nut-dat:not(.btn-disabled)').waitFor({ timeout: 10000 }); await t.waitForTimeout(300);
    pos.tinh.coAn = 'lon';
    const lanMenu = pos.goi.filter((x) => x.duong === '/menu').length, lanDon = pos.goi.filter((x) => x.duong === '/don' && x.pt === 'POST').length;
    await t.locator('#checkout .nut-dat').click(); await t.waitForTimeout(2000);
    k('B4 đặt đơn bị POS trả CO_KHONG_BAN → App tải lại /menu, KHÔNG gửi lại / không tự đổi cỡ', pos.goi.filter((x) => x.duong === '/menu').length > lanMenu
      && pos.goi.filter((x) => x.duong === '/don' && x.pt === 'POST').length === lanDon + 1 && pos.khach.get('0912000111').don.length === 0);
    k('B4 Thanh toán: câu báo của mã + nút "Về giỏ hàng", nút đặt khoá', /CO_KHONG_BAN|cỡ/.test(await t.locator('#checkout').innerText()) && (await t.locator('#checkout [data-nd="tt.veGio"]').count()) === 1
      && (await t.locator('#checkout .nut-dat.btn-disabled').count()) === 1);
    await anh(t, 'thanh_toan_co_khong_ban_390.png');
  });

  // Giờ vàng (v54 uu_dai không đợt) — khách hạng Vàng: giá + % theo HẠNG; cỡ Lớn không có số đúng → chỉ tên + %
  // Luật chủ quán 20.12 (KH-GV-TRONG-TAB): giá Giờ vàng CHỈ hiện trong tab Giờ vàng (+ Trang món mở từ tab đó) — Menu nhóm thường / "Ưu đãi nhiều nhất" giữ giá thường.
  const moTuGv = async (t) => { // mở Trang món Phổ Nhĩ bằng cách chạm thẻ trong tab Giờ vàng (đường khách thật đi)
    await t.goto(URL0 + '/menu/gio-vang'); await t.locator('#catalog .prod-card', { hasText: 'Trà Phổ Nhĩ Táo Đỏ' }).first().waitFor(); await t.waitForTimeout(500);
    const d = await the(t);
    await t.locator('#catalog .prod-card', { hasText: 'Trà Phổ Nhĩ Táo Đỏ' }).first().click(); await t.locator('#detail .size-row').waitFor(); await t.waitForTimeout(300);
    return d['Trà Phổ Nhĩ Táo Đỏ'] || {};
  };
  await may('Giờ vàng hạng Vàng', { dangNhap: true, hang: HANG_VANG, gv: 'TPN' }, async (t) => {
    await t.goto(URL0 + '/menu'); await t.locator('#catalog .prod-card').first().waitFor(); await t.waitForTimeout(800);
    const d = await the(t), tpn = d['Trà Phổ Nhĩ Táo Đỏ'] || {};
    k('G1 Menu nhóm thường: thẻ món đang Giờ vàng giữ giá thường — không 26.000đ / -33% (giá Giờ vàng chỉ trong tab Giờ vàng)', !/26\.000|27\.300/.test(tpn.now + tpn.old) && !tpn.tag, J(tpn));
    await t.goto(URL0 + '/uudai'); await t.locator('#rewards .ud-luoi > .prod-card:not(.ud-o)').first().waitFor(); await t.waitForTimeout(800);
    const ds = await t.locator('#rewards .ud-luoi > .prod-card:not(.ud-o)').evaluateAll((es) => es.map((e) => [e.querySelector('.prod-name').textContent, (e.querySelector('.prod-tag') || {}).textContent]));
    k('G1 lưới Ưu đãi mới (hạng Vàng) KHÔNG có món chỉ giảm nhờ Giờ vàng; còn lại xếp theo % in trên thẻ: Lục Bảo -28% · Nước ép -25% · Tàu hũ -15%', J(ds) === J([['Trà Lục Bảo', '-28%'], ['Nước ép Cần tây Táo xanh', '-25%'], ['Tàu hũ Gừng', '-15%']]), J(ds));
    const gvThe = await moTuGv(t);
    k('G1 tab Giờ vàng: thẻ Phổ Nhĩ giá + nhãn theo HẠNG khách (26.000đ, 39.000đ gạch, -33%)', /26\.000/.test(gvThe.now) && /39\.000/.test(gvThe.old) && gvThe.tag === '-33%', J(gvThe));
    const tag = await t.locator('#detail .detail-hero .tag').textContent();
    k('G2 Trang món Giờ vàng, giá hạng Vàng (33%) THẤP hơn Giờ vàng (30%): nhãn ảnh chỉ "-33%" — KHÔNG chữ "Giờ vàng" (33% là ưu đãi hạng; chat quyết 12.12)', tag === '-33%', tag);
    await t.locator('#detail .detail-hero').evaluate((e) => e.scrollIntoView({ block: 'start' })); await anh(t, 'trang_mon_gio_vang_hang_390.png');
    const oL = await t.locator('#detail .size-opt', { hasText: 'Lớn' }).textContent();
    k('G2 ô Lớn trong Giờ vàng: CHỈ tên cỡ + "-33%" (không giá — App không có số đúng)', oL === 'Lớn-33%', oL);
    await t.locator('#detail .size-opt', { hasText: 'Lớn' }).click(); await t.waitForTimeout(200);
    const nut = await t.locator('#detail .detail-addcart').textContent();
    k('G2 chọn Lớn: nút Thêm vào giỏ KHÔNG có số; không hàng giá / bậc giá sai', !/\d/.test(nut) && (await t.locator('#detail .detail-price-row, #detail .ladd').count()) === 0, nut);
    await t.locator('#detail .size-row').evaluate((e) => e.scrollIntoView({ block: 'center' })); await anh(t, 'trang_mon_gio_vang_lon_390.png');
    await t.locator('#detail .detail-addcart').click(); await t.waitForTimeout(400);
    await moTuGv(t); await t.locator('#detail .detail-addcart').click(); await t.waitForTimeout(400); // + một ly Thường
    await t.goto(URL0 + '/giohang'); await t.locator('#cart .cart-item').first().waitFor(); await t.waitForTimeout(800);
    const dong = await t.locator('#cart .cart-item').evaluateAll((es) => es.map((e) => ({ ten: e.querySelector('.cart-name').textContent, gia: (e.querySelector('.cart-price') || {}).textContent || '' })));
    k('G2 dòng giỏ "Trà Phổ Nhĩ Táo Đỏ (L)" KHÔNG giá hình dung (tổng chỉ từ báo giá)', dong[0] && dong[0].ten === 'Trà Phổ Nhĩ Táo Đỏ (L)' && !dong[0].gia, J(dong));
    k('G3 dòng giỏ cỡ Thường đang Giờ vàng: giá hình dung theo HẠNG khách 26.000đ (không quay về luật D5 cũ — giá Giờ vàng chung 27.300đ)', dong[1] && dong[1].ten === 'Trà Phổ Nhĩ Táo Đỏ' && /26\.000/.test(dong[1].gia), J(dong));
    await anh(t, 'gio_gio_vang_390.png');
  });
  // Giờ vàng — khách vãng lai: % của khách BẰNG % Giờ vàng (giá khách là giá Giờ vàng) → nhãn ảnh "-30% Giờ vàng" như demo
  await may('Giờ vàng vãng lai', { gv: 'TPN' }, async (t) => {
    const tpn = await moTuGv(t);
    k('G4 tab Giờ vàng: thẻ món (vãng lai) 27.300đ + 39.000đ gạch + -30%', /27\.300/.test(tpn.now) && /39\.000/.test(tpn.old) && tpn.tag === '-30%', J(tpn));
    const tag = await t.locator('#detail .detail-hero .tag').textContent();
    k('G4 Trang món (mở từ tab Giờ vàng): % khách = % Giờ vàng (30%) → nhãn ảnh "-30% Giờ vàng" như demo', tag === '-30% Giờ vàng', tag);
    await anh(t, 'trang_mon_gio_vang_vang_lai_390.png');
    await t.goto(URL0 + '/trangchu'); await t.locator('#home').waitFor(); // (cùng địa chỉ = tải lại → trình duyệt giữ dấu "mở từ tab Giờ vàng"; đó là đúng ý)
    await t.goto(URL0 + '/mon/tra-pho-nhi-tao-do'); await t.locator('#detail .detail-name').waitFor(); await t.waitForTimeout(300);
    { const tg = await t.locator('#detail .detail-hero .tag').allTextContents(), tx = await t.locator('#detail').innerText();
      k('G4 Trang món mở thẳng (không từ tab Giờ vàng): không nhãn Giờ vàng, không 27.300đ', !tg.some((x) => /Giờ vàng|-30%/.test(x)) && !/27\.300/.test(tx), J([tg, tx.slice(0, 300)])); }
  });

  // K5 — giỏ cũ trên máy, POS có cỡ
  await may('giỏ cũ', { dangNhap: true, gio: '[{"ma":"TLB","so_luong":2,"ghi_chu":""},{"ma":"CFM","so_luong":1,"ghi_chu":""}]' }, async (t, pos) => {
    nhoGoi(pos);
    await t.goto(URL0 + '/giohang'); await t.locator('#cart .cart-item').first().waitFor(); await t.waitForTimeout(1800);
    const ten = await t.locator('#cart .cart-name').allInnerTexts();
    const bgThan = thanCuoi(pos, '/gio/bao-gia');
    k('K5 giỏ cũ (không co) mở được = cỡ Thường; báo giá như trước (không co); nút đi tiếp mở', J(ten) === J(['Trà Lục Bảo', 'Cà phê Muối']) && bgThan && J(bgThan.mon) === J([{ ma: 'TLB', so_luong: 2 }, { ma: 'CFM', so_luong: 1 }])
      && (await t.locator('#cart .checkout-btn.btn-disabled').count()) === 0, J([ten, bgThan]));
  });
  await trinh.close();
}
