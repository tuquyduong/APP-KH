#!/usr/bin/env node
// THỬ KH-TOPPING-1 — topping + nút ghi chú nhanh theo từng món (hợp đồng v20) + ảnh món của POS (v21).
// Phần 1: hàm thuần + đọc nguồn + danh mục (chạy ở mọi nơi) · Phần 2: App thật trong Chromium 360 · 390 · 430 (máy giả của thu_KHMUA1b.js; bài này đè /menu,
// /gio/bao-gia, /don/:ma và phục vụ ảnh /api/pos/products/anh/*). KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng).
// Chạy: node cong_cu/thu_KHTOPPING1.js → dòng cuối "n đạt · m hỏng".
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
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const thu = async (ten, f) => { try { const [dung, them] = [].concat(await f()); k(ten, dung, them); } catch (e) { k(ten, false, String(e && e.message).split('\n')[0]); } };
const J = (x) => JSON.stringify(x);

// Menu POS giả theo hợp đồng v21 (v20 topping + v21 ảnh). Hạng khách: Vàng (id 2).
const TOP = [
  { ma: 'TDN', ten: 'Thạch Dưỡng Nhan', gia: 8000, gia_hang: [], con_hang: true },
  { ma: 'TNT', ten: 'Thạch Ngọc Thanh', gia: 8000, gia_hang: [], con_hang: null },
  { ma: 'QH', ten: 'Quế hoa', gia: 6000, gia_hang: [], con_hang: true },
  { ma: 'TD', ten: 'Táo đỏ', gia: 6000, gia_hang: [{ hang_id: 2, gia: 5000 }], con_hang: true },
  { ma: 'KT', ten: 'Kỳ tử', gia: 6000, gia_hang: [], con_hang: true },
  { ma: 'TY', ten: 'Tuyết Yến', gia: 15000, gia_hang: [], con_hang: false },
];
const GCN = ['Ít đá', 'Không đá', 'Ít ngọt', 'Nóng'];
const MON = (ma, ten, them = {}) => ({ ma, ten, nhom: 'tea', nhom_ten: 'Trà', nhom_thu_tu: 1, gia: 45000, con_hang: true, ton_cu: false, ton_luc: null, gia_hang: [], nhu_cau: [], the_chat: [], mo_ta: null, cong_dung: null, thanh_phan: null, anh: null, ghi_chu_nhanh: [], topping: [], ...them });
const MENU = [
  MON('TPN', 'Trà Phổ Nhĩ', { gia_hang: [{ hang_id: 2, gia: 40500 }], anh: '/api/pos/products/anh/1/v1', ghi_chu_nhanh: GCN, topping: TOP }),
  MON('TLB', 'Trà Lục Bảo', { gia: 30000, anh: '/api/pos/products/anh/404/v1' }),
  MON('QH', 'Quế hoa', { nhom: 'topping', nhom_ten: 'Topping', nhom_thu_tu: 5, gia: 10000, anh: '/api/pos/products/anh/9/v1' }),
];
// POS cũ (v19): không topping / ghi_chu_nhanh, anh null
const MENU_CU = [{ ma: 'TPN', ten: 'Trà Phổ Nhĩ', nhom: 'tea', nhom_ten: 'Trà', nhom_thu_tu: 1, gia: 45000, con_hang: true, ton_cu: false, ton_luc: null, gia_hang: [], anh: null }];

(async () => {
  console.log('Phần 1 — hàm thuần, đọc nguồn, danh mục');
  const L = await nap('src/menuLoc.js');
  const G = await nap('src/gio.js');
  const D = await nap('src/datDon.js');
  const DD = await nap('src/dinhDang.js');
  const ML = await nap('src/menuLuu.js');
  const IDX = await nap('src/noiDung/nd/index.js');
  const ND = await nap('src/noiDung/nd.js');
  const C = await nap('src/kiemKhop/canTuPos.js');
  const tpn = MENU[0];

  // ── A1 ──
  await thu('A1 toppingCua: giữ phần tử hợp lệ { ma, ten, gia, gia_hang, con_hang }; bỏ thiếu ma / ten, gia không phải số ≥ 0; không mảng → []', () => {
    const m = { topping: [TOP[0], { ma: '', ten: 'x', gia: 1 }, { ma: 'A', ten: '', gia: 1 }, { ma: 'B', ten: 'b', gia: -1 }, { ma: 'C', ten: 'c', gia: '5' }, { ma: 'E', ten: 'e', gia: 0 }, null, 'x'] };
    const r = L.toppingCua(m);
    return [J(r.map((t) => t.ma)) === '["TDN","E"]' && J(r[0]) === J({ ma: 'TDN', ten: 'Thạch Dưỡng Nhan', gia: 8000, gia_hang: [], con_hang: true }) && J(L.toppingCua({})) === '[]' && J(L.toppingCua(null)) === '[]' && J(L.toppingCua({ topping: 'x' })) === '[]', J(r)];
  });
  await thu('A1 ghiChuNhanh: cắt khoảng trắng, bỏ rỗng / không phải chữ, bỏ trùng, giữ thứ tự POS; thiếu → []', () => {
    const r = L.ghiChuNhanh({ ghi_chu_nhanh: ['  Ít đá ', '', '  ', 'Nóng', 'Ít đá', 5, null, 'Ít ngọt'] });
    return [J(r) === J(['Ít đá', 'Nóng', 'Ít ngọt']) && J(L.ghiChuNhanh({})) === '[]' && J(L.ghiChuNhanh(null)) === '[]', J(r)];
  });
  await thu('A1 toiDaPhan: 3 → 3 · 1 → 1 · null / 0 / "3" / 1.5 / -2 / thiếu → null (không giới hạn) · 150 → 99 (chặn trên)', () => {
    const b = [[{ topping_toi_da_phan: 3 }, 3], [{ topping_toi_da_phan: 1 }, 1], [{ topping_toi_da_phan: null }, null], [{ topping_toi_da_phan: 0 }, null], [{ topping_toi_da_phan: '3' }, null], [{ topping_toi_da_phan: 1.5 }, null], [{ topping_toi_da_phan: -2 }, null], [{}, null], [null, null], [{ topping_toi_da_phan: 150 }, 99]];
    const bad = b.filter(([x, ra]) => L.toiDaPhan(x) !== ra);
    return [bad.length === 0, J(bad)];
  });
  await thu('A1 menuLuu giữ topping_toi_da_phan trong bản lưu trên máy (bản cũ không có → thiếu, đọc vẫn được)', () => {
    const m = new Map(); const kho = { getItem: (x) => (m.has(x) ? m.get(x) : null), setItem: (x, v) => m.set(x, v), removeItem: (x) => m.delete(x) };
    ML.ghiMenuLuu({ data: MENU, topping_toi_da_phan: 3 }, '2026-11-29 10:00:00', 1, kho);
    const a = ML.docMenuLuu(kho);
    m.set('kh_menu', J({ luc: 'x', at: 1, data: MENU }));
    const b = ML.docMenuLuu(kho);
    return [!!a && L.toiDaPhan(a.dl) === 3 && !!b && L.toiDaPhan(b.dl) === null, J(a && a.dl.topping_toi_da_phan)];
  });
  await thu('A1/C1 monChoTrang: tops = toppingCua + ảnh của món "topping" CÙNG tên (cắt, không phân biệt hoa thường); toiDa từ menu', () => {
    const dl = { data: [...MENU, MON('X', '  QUẾ HOA ', { nhom: 'topping', anh: null })], topping_toi_da_phan: 3 };
    const m = L.monChoTrang(tpn, dl);
    const qh = m.tops.find((t) => t.ma === 'QH'), td = m.tops.find((t) => t.ma === 'TD');
    return [m.toiDa === 3 && m.tops.length === 6 && qh.anh === '/api/pos/products/anh/9/v1' && !td.anh && m.ma === 'TPN' && L.monChoTrang(null, dl) === null, J(qh)];
  });

  // ── A2 ──
  await thu('A2 dòng giỏ: cùng món + ghi chú + cùng tập topping khác THỨ TỰ bấm → MỘT dòng (cộng số lượng)', () => {
    let g = G.themMon([], 'TPN', 1, 'Ít đá', [{ ma: 'TD', so_phan: 2 }, { ma: 'KT', so_phan: 1 }]);
    g = G.themMon(g, 'TPN', 2, 'Ít đá', [{ ma: 'KT', so_phan: 1 }, { ma: 'TD', so_phan: 2 }]);
    return [g.length === 1 && g[0].so_luong === 3 && G.khoaDong(g[0]) === G.khoaDong({ ma: 'TPN', ghi_chu: 'Ít đá', topping: [{ ma: 'KT', so_phan: 1 }, { ma: 'TD', so_phan: 2 }] }), J(g)];
  });
  await thu('A2 khác so_phan → HAI dòng; có topping ≠ không topping → hai dòng; không topping → dòng KHÔNG có trường topping', () => {
    let g = G.themMon([], 'TPN', 1, '', [{ ma: 'TD', so_phan: 2 }]);
    g = G.themMon(g, 'TPN', 1, '', [{ ma: 'TD', so_phan: 1 }]);
    g = G.themMon(g, 'TPN', 1, '');
    g = G.themMon(g, 'TPN', 1, '', []);
    return [g.length === 3 && g[2].so_luong === 2 && !('topping' in g[2]) && J(g[0].topping) === J([{ ma: 'TD', so_phan: 2 }]), J(g)];
  });
  await thu('A2 docGio: giỏ cũ (không topping) đọc nguyên; topping xấu bị lọc (mã rỗng, so_phan 0 / lẻ / > 99, trùng mã); > 10 topping cắt còn 10; rỗng → bỏ trường', () => {
    const m = new Map(); const kho = { getItem: (x) => (m.has(x) ? m.get(x) : null), setItem: (x, v) => m.set(x, v) };
    const muoiHai = Array.from({ length: 12 }, (_, i) => ({ ma: 'T' + i, so_phan: 1 }));
    m.set('kh_gio', J([{ ma: 'TLB', so_luong: 2, ghi_chu: 'ít ngọt' }, { ma: 'TPN', so_luong: 1, ghi_chu: '', topping: [{ ma: '', so_phan: 1 }, { ma: 'A', so_phan: 0 }, { ma: 'B', so_phan: 1.5 }, { ma: 'C', so_phan: 120 }, { ma: 'TD', so_phan: 2 }, { ma: 'TD', so_phan: 3 }] }, { ma: 'TPN', so_luong: 1, ghi_chu: 'x', topping: muoiHai }, { ma: 'CFM', so_luong: 1, ghi_chu: '', topping: [{ ma: '' }] }]));
    const g = G.docGio(kho);
    return [J(g[0]) === J({ ma: 'TLB', so_luong: 2, ghi_chu: 'ít ngọt' }) && J(g[1].topping) === J([{ ma: 'TD', so_phan: 2 }]) && g[2].topping.length === 10 && !('topping' in g[3]), J(g)];
  });
  await thu('A2 chenDong (hoàn tác xoá) + boDongDaGui (dọn sau khi trả) dùng CÙNG phép so dòng (thứ tự topping khác vẫn khớp)', () => {
    const a = { ma: 'TPN', so_luong: 1, ghi_chu: '', topping: [{ ma: 'TD', so_phan: 2 }, { ma: 'KT', so_phan: 1 }] };
    const b = { ma: 'TPN', so_luong: 2, ghi_chu: '', topping: [{ ma: 'KT', so_phan: 1 }, { ma: 'TD', so_phan: 2 }] };
    const c = G.chenDong([b], a, 0);
    const d = G.boDongDaGui([a, { ma: 'TPN', so_luong: 1, ghi_chu: '' }], [{ ma: 'TPN', so_luong: 1, topping: [{ ma: 'KT', so_phan: 1 }, { ma: 'TD', so_phan: 2 }] }]);
    return [c.length === 1 && c[0].so_luong === 3 && d.length === 1 && !('topping' in d[0]), J([c, d])];
  });
  await thu('A2 boTopping: bỏ một topping khỏi dòng i, trùng dòng khác → gộp số lượng; hết topping → bỏ trường', () => {
    const g = [{ ma: 'TPN', so_luong: 1, ghi_chu: '', topping: [{ ma: 'TD', so_phan: 2 }, { ma: 'KT', so_phan: 1 }] }, { ma: 'TPN', so_luong: 2, ghi_chu: '', topping: [{ ma: 'KT', so_phan: 1 }] }];
    const r = G.boTopping(g, 0, 'TD');
    const r2 = G.boTopping([{ ma: 'TPN', so_luong: 1, ghi_chu: '', topping: [{ ma: 'TD', so_phan: 1 }] }], 0, 'TD');
    return [r.length === 1 && r[0].so_luong === 3 && J(r[0].topping) === J([{ ma: 'KT', so_phan: 1 }]) && r2.length === 1 && !('topping' in r2[0]), J([r, r2])];
  });
  await thu('C4 boToppingKhongCon: mã topping không còn trong toppingCua của món → bỏ (đếm `bo`); món không còn trên menu → giữ nguyên dòng', () => {
    const g = [{ ma: 'TPN', so_luong: 1, ghi_chu: '', topping: [{ ma: 'TD', so_phan: 1 }, { ma: 'CU', so_phan: 1 }] }, { ma: 'GONE', so_luong: 1, ghi_chu: '', topping: [{ ma: 'CU', so_phan: 1 }] }];
    const r = G.boToppingKhongCon(g, MENU);
    const r0 = G.boToppingKhongCon([{ ma: 'TPN', so_luong: 1, ghi_chu: '' }], MENU);
    return [r.bo === 1 && J(r.gio[0].topping) === J([{ ma: 'TD', so_phan: 1 }]) && J(r.gio[1]) === J(g[1]) && r0.bo === 0, J(r)];
  });
  await thu('C4 boToppingKhongCon (soát vòng 1): dòng sửa trùng dòng ĐỨNG SAU → gộp làm một (khoaDong duy nhất trên cả giỏ)', () => {
    const g = [{ ma: 'TPN', so_luong: 1, ghi_chu: '', topping: [{ ma: 'CU', so_phan: 1 }] }, { ma: 'TPN', so_luong: 2, ghi_chu: '' }, { ma: 'TLB', so_luong: 1, ghi_chu: '' }];
    const r = G.boToppingKhongCon(g, MENU);
    const khoa = r.gio.map(G.khoaDong);
    return [r.bo === 1 && r.gio.length === 2 && r.gio[0].so_luong === 3 && !('topping' in r.gio[0]) && r.gio[1].ma === 'TLB' && new Set(khoa).size === khoa.length, J(r)];
  });
  await thu('C4 trangThaiDong: topping con_hang false → topHet + không thanh toán được; topping con_hang null vẫn bán', () => {
    const a = G.trangThaiDong({ ma: 'TPN', so_luong: 1, ghi_chu: '', topping: [{ ma: 'TY', so_phan: 1 }, { ma: 'KT', so_phan: 1 }] }, MENU);
    const b = G.trangThaiDong({ ma: 'TPN', so_luong: 1, ghi_chu: '', topping: [{ ma: 'TNT', so_phan: 1 }] }, MENU);
    return [J(a.topHet.map((t) => t.ma)) === '["TY"]' && a.conBan === false && b.conBan === true && b.topHet.length === 0 && !G.duocThanhToan([{ ma: 'TPN', so_luong: 1, ghi_chu: '', topping: [{ ma: 'TY', so_phan: 1 }] }], MENU), J(a)];
  });

  // ── A3 ──
  await thu('A3 GHI_CHU_TOI_DA = 200 (hợp đồng: ghi_chu ≤ 200); themMon cắt ở 200', () => [G.GHI_CHU_TOI_DA === 200 && G.themMon([], 'X', 1, 'a'.repeat(250))[0].ghi_chu.length === 200]);
  await thu('A3 ghi chú nhanh: thêm ghép ", " · chạm lại bỏ đúng chữ đó · khách gõ thêm vẫn giữ · không đủ chỗ (200) → không thêm', () => {
    let o = G.doiGhiChuNhanh('', 'Ít đá');
    const a = o;
    o = G.doiGhiChuNhanh(o, 'Ít ngọt');
    const b = o;
    o = G.doiGhiChuNhanh(o + ', để riêng', 'Ít đá');
    const day = 'x'.repeat(195);
    return [a === 'Ít đá' && b === 'Ít đá, Ít ngọt' && o === 'Ít ngọt, để riêng' && G.ghiChuNhanhCo(b, 'Ít ngọt') && !G.ghiChuNhanhCo(o, 'Ít đá') && !G.ghiChuNhanhCo('Ít đá hơn', 'Ít đá')
      && G.doiGhiChuNhanh(day, 'Ít đá') === day && G.doiGhiChuNhanh('x'.repeat(191), 'Ít đá').length === 198, J([a, b, o])];
  });
  await thu('A3 nút ghi chú nhanh CÓ dấu phẩy (soát vòng 1, vd "Ít đá, ít ngọt"): sáng sau khi chạm · chạm lại bỏ đúng nút · không ghép hai lần', () => {
    const n = 'Ít đá, ít ngọt';
    const a = G.doiGhiChuNhanh('', n);
    const b = G.doiGhiChuNhanh(a + ', để riêng', n);
    const c = G.doiGhiChuNhanh('Nóng, ' + a, n);
    return [a === 'Ít đá, ít ngọt' && G.ghiChuNhanhCo(a, n) && b === 'để riêng' && c === 'Nóng' && !G.ghiChuNhanhCo('Ít đá', n) && !G.ghiChuNhanhCo('ít ngọt, Ít đá', n), J([a, b, c])];
  });

  // ── A4 ──
  await thu('A4 giaHinhDung: (giá ly theo hạng + Σ giá topping theo hạng × so_phan) × số ly; không topping → như cũ', () => {
    const hang = { id: 2, ten: 'Vàng' };
    const top = [{ ma: 'TD', so_phan: 3 }, { ma: 'KT', so_phan: 1 }];
    return [G.giaHinhDung(tpn, hang, 2, top) === (40500 + 5000 * 3 + 6000) * 2 && G.giaHinhDung(tpn, null, 1, top) === 45000 + 18000 + 6000 && G.giaHinhDung(tpn, hang, 3) === 121500, String(G.giaHinhDung(tpn, hang, 2, top))];
  });
  await thu('A4 Giờ vàng: topping KHÔNG trong Giờ vàng giữ giá hạng; mã topping nằm trong Giờ vàng đang chạy → giá gốc như món (hangTopCua)', () => {
    const hang = { id: 2, ten: 'Vàng' };
    const f = G.hangTopCua({ pha: 'dang' }, new Set(['TD']), hang);
    const f2 = G.hangTopCua({ pha: 'truoc' }, new Set(['TD']), hang);
    return [f('TD') === null && f('KT') === hang && f2('TD') === hang && G.giaHinhDung(tpn, null, 1, [{ ma: 'TD', so_phan: 1 }], f) === 45000 + 6000];
  });

  // ── B ──
  await thu('B1 dongGui: dòng có topping → { ma, so_luong, ghi_chu?, topping: [{ ma, so_phan }] }; không topping → y như cũ (không gửi topping: [])', () => {
    const t = D.thanBaoGia([{ ma: 'TPN', so_luong: 1, ghi_chu: 'Ít đá', topping: [{ ma: 'TD', so_phan: 2 }] }, { ma: 'TLB', so_luong: 2, ghi_chu: '' }, { ma: 'TPN', so_luong: 1, ghi_chu: '', topping: [] }]);
    return [J(t.mon) === J([{ ma: 'TPN', so_luong: 1, ghi_chu: 'Ít đá', topping: [{ ma: 'TD', so_phan: 2 }] }, { ma: 'TLB', so_luong: 2 }, { ma: 'TPN', so_luong: 1 }]), J(t.mon)];
  });
  await thu('B2 docBaoGia giữ dong[].topping[] { ma, ten, so_phan, thanh_tien }; thiếu / sai dạng → []', () => {
    const r = D.docBaoGia({ dong: [{ ma: 'TPN', so_luong: 1, don_gia: 40500, thanh_tien: 40500, topping: [{ ma: 'TD', ten: 'Táo đỏ', so_phan: 2, don_gia: 5000, thanh_tien: 10000 }, { ma: '', ten: 'x' }, 'x'] }, { ma: 'TLB', so_luong: 1, thanh_tien: 30000, topping: 'x' }], tam_tinh: 80500, giam: [], tong: 80500 });
    return [!!r && J(r.dong[0].topping) === J([{ ma: 'TD', ten: 'Táo đỏ', so_phan: 2, thanh_tien: 10000 }]) && J(r.dong[1].topping) === '[]' && r.dong[0].thanhTien === 40500, J(r && r.dong)];
  });
  await thu('B2 docDon giữ mon[].topping[] (đơn đã trả); thiếu → []', () => {
    const r = D.docDon({ don: { ma: 'TQD9', tien_trinh: 'xong', tong: 50500, mon: [{ ma: 'TPN', ten: 'Trà Phổ Nhĩ', so_luong: 1, thanh_tien: 40500, ghi_chu: '', topping: [{ ma: 'TD', ten: 'Táo đỏ', so_phan: 2, thanh_tien: 10000 }] }, { ma: 'TLB', ten: 'Trà Lục Bảo', so_luong: 1, thanh_tien: 30000 }] } });
    return [J(r.mon[0].topping) === J([{ ma: 'TD', ten: 'Táo đỏ', so_phan: 2, thanh_tien: 10000 }]) && J(r.mon[1].topping) === '[]', J(r.mon)];
  });
  await thu('B3 3 mã lỗi mới: có code + error → nguyên error; có code, không error → chữ danh mục loi.<MÃ> (không phải lời chung)', () => {
    const ok = ['TOPPING_KHONG_CHO_MON', 'TOPPING_SO_PHAN', 'TOPPING_KHONG_BAN_RIENG'].every((c) => DD.loiTheoCode(c, 'Lời POS') === 'Lời POS' && DD.loiTheoCode(c, '') === ND.nd(`loi.${c}`) && DD.loiTheoCode(c, '') !== ND.nd('loi.chung'));
    return [ok];
  });
  await thu('B4 monDatLai: mang topping còn trong toppingCua(món hôm nay); topping không còn → bỏ topping đó, vẫn thêm ly', () => {
    const don = { mon: [{ ma: 'TPN', so_luong: 2, ghi_chu: 'Ít đá', topping: [{ ma: 'TD', ten: 'Táo đỏ', so_phan: 2, thanh_tien: 10000 }, { ma: 'CU', ten: 'Cũ', so_phan: 1, thanh_tien: 5000 }] }, { ma: 'TLB', so_luong: 1, ghi_chu: '' }] };
    const r = D.monDatLai(don, MENU);
    return [r.them.length === 2 && J(r.them[0].topping) === J([{ ma: 'TD', so_phan: 2 }]) && !(r.them[1].topping || []).length && r.boQua === 0, J(r)];
  });

  // ── C6 ──
  await thu('C6 duongAnhMon: "/api/pos/..." → gốc VITE_POS_API (bỏ / cuối) + anh; null · "" · "//x.com/a" · "https://x.com/a" · "javascript:" · "/a\\b" → ""', () => {
    const m = (anh) => ({ anh });
    const ok = L.duongAnhMon(m('/api/pos/products/anh/1/v1'), 'https://pos.vn/') === 'https://pos.vn/api/pos/products/anh/1/v1'
      && L.duongAnhMon(m('/api/pos/products/anh/1/v1'), '') === '/api/pos/products/anh/1/v1'
      && L.duongAnhMon(m('/api/pos/products/anh/1/v1'), undefined) === '/api/pos/products/anh/1/v1'
      && [null, '', '//x.com/a', 'https://x.com/a', 'javascript:alert(1)', '/a\\b', 5].every((a) => L.duongAnhMon(m(a), 'https://pos.vn') === '')
      && L.duongAnhMon(null, 'x') === '';
    return [ok];
  });

  // ── nguồn ──
  const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/.*$/gm, '');
  const gioHang = boCT(docTho('src/pages/GioHang.jsx')), gioJs = boCT(docTho('src/gio.js')), monO = boCT(docTho('src/components/MonO.jsx'));
  k('A2 khoá React của dòng giỏ = khoaDong (không còn `${d.ma}|${d.ghi_chu}`)', /key=\{khoaDong\(d\)\}/.test(gioHang) && !/key=\{`\$\{d\.ma\}\|\$\{d\.ghi_chu\}`\}/.test(gioHang));
  k('A2 gio.js: không còn so dòng tay `d.ma === … && d.ghi_chu ===` (mọi chỗ qua khoaDong)', !/\.ma === [^&\n]+&& [a-z]+\.ghi_chu ===/.test(gioJs));
  k('C6 AnhMon là chỗ DUY NHẤT dựng URL ảnh POS (duongAnhMon), không tự ghép /api/pos/products/anh', /duongAnhMon\(/.test(monO) && !/api\/pos\/products\/anh/.test(['src/components/MonO.jsx', 'src/pages/TrangMon.jsx', 'src/pages/GioHang.jsx', 'src/pages/Menu.jsx', 'src/menuLoc.js'].map((f) => boCT(docTho(f))).join('\n')));
  k('C6 ảnh lớn: loading lazy + decoding async + alt tên món + object-fit cover, cắt lệch xuống 3/4 (topping.css)', /loading="lazy"/.test(monO) && /decoding="async"/.test(monO) && /alt=\{mon\.ten\}/.test(monO) && /object-fit:\s*cover/.test(docTho('src/giaoDien/topping.css')) && /\.anh-pos\{[^}]*object-position:\s*center 75%/.test(docTho('src/giaoDien/topping.css'))); // KH-CAT-ANH-1: lệch xuống 3/4 (chủ quán 07.12 18:21)
  k('C6 public/sw.js KHÔNG đổi (băm bản KH-HD73 — đổi có chủ ý thì cập nhật SW_BAM)', crypto.createHash('sha256').update(docTho('public/sw.js')).digest('hex').slice(0, 16) === SW_BAM, crypto.createHash('sha256').update(docTho('public/sw.js')).digest('hex').slice(0, 16));
  await thu('C4 trangThaiDong.monHet (soát vòng 1/2): xét chính món — món hết + topping hết → monHet; topping hết / mất, món còn → KHÔNG monHet; món không còn → monHet', () => {
    const het = MENU.map((m) => (m.ma === 'TPN' ? { ...m, con_hang: false } : m));
    const a = G.trangThaiDong({ ma: 'TPN', so_luong: 1, ghi_chu: '', topping: [{ ma: 'TY', so_phan: 1 }] }, het);
    const b = G.trangThaiDong({ ma: 'TPN', so_luong: 1, ghi_chu: '', topping: [{ ma: 'TY', so_phan: 1 }] }, MENU);
    const c = G.trangThaiDong({ ma: 'TPN', so_luong: 1, ghi_chu: '', topping: [{ ma: 'CU', so_phan: 1 }] }, MENU);
    const d = G.trangThaiDong({ ma: 'GONE', so_luong: 1, ghi_chu: '' }, MENU);
    return [a.monHet === true && a.topHet.length === 1 && b.monHet === false && b.conBan === false && c.monHet === false && c.conBan === false && d.monHet === true
      && /monHet/.test(gioHang) && !/conBan/.test(gioHang), J([a.monHet, b.monHet, c.monHet, d.monHet])];
  });
  k('C topping.css nhập ĐÚNG một lần (main.jsx)', (docTho('src/main.jsx').match(/giaoDien\/topping\.css/g) || []).length === 1 && !/topping\.css/.test(['src/App.jsx', 'src/pages/TrangMon.jsx', 'src/pages/GioHang.jsx'].map(docTho).join('')));
  k('B api.js không thêm lối fetch mới cho ảnh (vẫn đúng 2 chỗ fetch: goiThat, goiKho — KH-MK-1 thêm hàm qua goi nên bỏ phép so băm)', (docTho('src/api.js').match(/\bfetch\(/g) || []).length === 2);
  k('KH-MK-1 api.js đổi có chủ đích: hàm mới (dangNhapMatKhau, datMatKhau) đi qua goi — không lối riêng', /dangNhapMatKhau = \(sdt, matKhau\) => goi\('POST'/.test(docTho('src/api.js')) && /datMatKhau = \(moi, cu\) => goi\('PUT'/.test(docTho('src/api.js')));
  // KH-MUA-2 (phiếu D1): api.js được THÊM hàm gọi qua goi (cuối tệp) → không so băm cả tệp nữa; canh đúng ý gốc: vẫn 2 lối fetch, không đường ảnh mới.
  const apiNay = docTho('src/api.js');
  k('B api.js: không lối fetch mới cho ảnh (vẫn đúng 2 chỗ fetch(, không đường /products/anh)', (apiNay.match(/fetch\(/g) || []).length === 2 && !/products\/anh/.test(apiNay));
  k('B KH-MUA-2: api.js thêm layCaiDatGiao / baoPhiGiao qua goi (cuối tệp, ghi tên việc)', /\/\/ KH-MUA-2[^\n]*\nexport const layCaiDatGiao = \(\) => goi\('GET', '\/giao\/cai-dat'\);\nexport const baoPhiGiao = \(than\) => goi\('POST', '\/giao\/bao-phi', than\);\s*$/.test(apiNay));

  // ── C8 ──
  const dongTop = C.CAN_TU_POS.find((x) => x.ma === 'topping');
  k('C8 canTuPos: topping → GET /menu, co true, moi true, đủ 3 trường', !!dongTop && dongTop.cua === 'GET /menu' && dongTop.co === true && dongTop.moi === true && J(dongTop.truong) === J(['data[].topping', 'data[].ghi_chu_nhanh', 'topping_toi_da_phan']), J(dongTop));
  k('C8 canTuPos: menu_sp giữ data[].anh', C.CAN_TU_POS.find((x) => x.ma === 'menu_sp').truong.includes('data[].anh'));

  // ── C9 ──
  const DM = Object.fromEntries(IDX.DANH_MUC.map((m) => [m.khoa, m]));
  const can = ['mon.top.t', 'mon.top.s', 'mon.top.tong', 'mon.top.het', 'gio.top.het', 'gio.top.bo', 'gio.top.boLa', 'loi.TOPPING_KHONG_CHO_MON', 'loi.TOPPING_SO_PHAN', 'loi.TOPPING_KHONG_BAN_RIENG'];
  const thieu = can.filter((x) => !DM[x] || DM[x].khoaBoi);
  k('C9 danh mục có mục SỬA ĐƯỢC cho mọi chữ mới (topping, Hết hôm nay, Bỏ topping này, Hết {ten}, 3 mã lỗi, chữ nhắc)', thieu.length === 0, thieu.join(', '));
  k('C9 menu.mon: chỉ đường "POS › Sản phẩm (ảnh, topping, ghi chú nhanh)"', !!DM['menu.mon'] && DM['menu.mon'].chiDuong === 'POS › Sản phẩm (ảnh, topping, ghi chú nhanh)', DM['menu.mon'] && DM['menu.mon'].chiDuong);
  k('C9 kiemDanhMuc sạch', ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 3).join(' | '));

  k('C4 (KH-NHU-CAU-2) chữ mặc định món hết hàng ở giỏ = "Đã bán hết" (danh mục gio.hetHang)', /cG\('gio\.hetHang'[^\n]*'Đã bán hết'\)/.test(fs.readFileSync(path.join(GOC, 'src/noiDung/nd/menu.js'), 'utf8')));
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

const SW_BAM = 'da48af86d7a6dacf'; // 01.01.2027 KH-KIEU-1: sw.js xin lại tệp /assets hỏng (bài thu_KHKIEU1 canh) // 11.12 KH-THONG-BAO: sw.js đọc tin ưu đãi { id, mo } → /trangchu?mo=&tin= (bài thu_KHTHONGBAO canh) // KH-SUA-2 B3: sw.js bỏ /kiemkhop (trang nội bộ không còn công khai) — băm mới // 06.12 chat đổi có chủ ý: sw.js bỏ qua /.well-known/ (gop-10) // 07.12 KH-TB-WEB: sw.js thêm push / notificationclick / chuTin (bài thu_KHTBWEB canh)
// Ảnh món giả: vuông, ĐỤC (ảnh trong suốt làm lộ lớp sáng của khung — ảnh chụp so sánh dễ hiểu nhầm)
const ANH = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#8A6420"/><circle cx="20" cy="20" r="12" fill="#FBE3A2"/><rect y="34" width="40" height="6" fill="#C2185B"/></svg>';

async function trinhDuyet(pw) {
  const { dungMay, loiPos: _bo } = require('./thu_KHMUA1b.js');
  const { may, mo, chu, doi, doiChu, chup, tranNgang, loiPos } = await dungMay(pw, k);
  const CA = [];
  // Đè POS giả: /menu (S.menu + S.toiDa), báo giá (S.bg), một đơn có topping (S.donTop), ảnh món (đường /404/ → 404). Đăng ký sau → xử lý trước.
  const dat = async ({ ctx, S }) => {
    await ctx.route(/\/api\/kh\/menu$/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: J({ success: true, data: S.menu, ...(S.toiDa !== undefined ? { topping_toi_da_phan: S.toiDa } : {}) }) }));
    await ctx.route(/\/api\/pos\/products\/anh\//, (r) => { S.anh = (S.anh || 0) + 1; return /\/404\//.test(r.request().url()) ? r.fulfill({ status: 404, contentType: 'application/json', body: J({ error: 'Không có ảnh', code: 'ANH_KHONG_CO' }) }) : r.fulfill({ status: 200, contentType: 'image/svg+xml', body: ANH }); });
    if (S.donTop) await ctx.route(new RegExp(`/api/kh/don/${S.donTop.ma}$`), (r) => r.fulfill({ status: 200, contentType: 'application/json', body: J({ success: true, don: S.donTop }) }));
  };
  const them = (ten, opt, f) => { if (!process.env.CHI_CA || ten.includes(process.env.CHI_CA)) CA.push(() => may(ten, opt, async (a) => { await dat(a); return f(a); })); };
  const S0 = (x = {}) => ({ menu: MENU, toiDa: 3, ...x });
  const the = (t, ten) => t.locator('.tcard', { hasText: ten }).first();
  const gioMay = (t) => t.evaluate(() => JSON.parse(localStorage.getItem('kh_gio') || '[]'));
  const anhTai = (loc) => loc.evaluate((e) => !!e && e.tagName === 'IMG' && e.complete && e.naturalWidth > 0).catch(() => false);

  for (const rong of [360, 390, 430]) {
    them(`trang-mon-${rong}`, { rong, gio: [], S0: S0() }, async ({ t }) => {
      await mo(t, '/menu');
      await doi(t, async () => (await t.locator('.prod-card').count()) === 3);
      const oTPN = t.locator('.prod-card', { hasText: 'Trà Phổ Nhĩ' }).first();
      k(`C6 [${rong}] Menu: ảnh POS của Trà Phổ Nhĩ hiện (phủ ô, alt = tên món)`, await doi(t, () => anhTai(oTPN.locator('.prod-img img'))) && (await oTPN.locator('.prod-img img').getAttribute('alt')) === 'Trà Phổ Nhĩ');
      const oTLB = t.locator('.prod-card', { hasText: 'Trà Lục Bảo' }).first();
      k(`C6 [${rong}] Menu: ảnh 404 → biểu tượng nhóm (không còn <img>)`, await doi(t, async () => (await oTLB.locator('.prod-img img').count()) === 0 && (await oTLB.locator('.prod-img svg').count()) > 0));
      k(`C7 [${rong}] topping bán riêng (nhom "topping") hiện y như món thường (thẻ prod-card, ảnh POS)`, await doi(t, () => anhTai(t.locator('.prod-card', { hasText: 'Quế hoa' }).first().locator('.prod-img img'))));
      k(`C6 [${rong}] ảnh phủ kín ô Menu (rộng ảnh = rộng ô)`, await oTPN.evaluate((e) => { const o = e.querySelector('.prod-img'), i = o && o.querySelector('img'); return !!i && Math.abs(i.getBoundingClientRect().width - o.getBoundingClientRect().width) < 2 && getComputedStyle(i).objectFit === 'cover'; }));
      k(`C6 [${rong}] Menu: ảnh nằm TRÊN lớp sáng / vòng của khung (z-index ảnh ≥ 1, nhãn Hết hàng / Giờ vàng 2)`, await oTPN.evaluate((e) => Number(getComputedStyle(e.querySelector('.prod-img img')).zIndex) >= 1));
      await chup(t, `menu-anh_${rong}`);
      await oTPN.click();
      await doi(t, async () => (await t.locator('.tcard').count()) === 6);
      k(`C1 [${rong}] Trang món: khối "Thêm topping" + 6 thẻ`, (await t.locator('.top-head').count()) === 1 && /Thêm topping/.test(await chu(t, '.top-head')) && (await t.locator('.tcard').count()) === 6);
      k(`C6 [${rong}] Trang món: MỘT ảnh POS phủ ô detail-hero`, await anhTai(t.locator('.detail-hero img').first()) && (await t.locator('.detail-hero img').count()) === 1);
      await chup(t, `trang-mon-anh_${rong}`);
      k(`C1 [${rong}] ảnh thẻ topping: Quế hoa lấy ảnh của món "topping" cùng tên; Táo đỏ dùng biểu tượng`, await doi(t, () => anhTai(the(t, 'Quế hoa').locator('img'))) && (await the(t, 'Táo đỏ').locator('img').count()) === 0);
      const ty = the(t, 'Tuyết Yến');
      k(`C1 [${rong}] topping hết: thẻ mờ, "Hết hôm nay"`, /\bdis\b/.test(await ty.getAttribute('class')) && /Hết hôm nay/.test(await ty.innerText()));
      await ty.click({ force: true });
      k(`C1 [${rong}] bấm thẻ hết → không chọn`, !/\bon\b/.test(await ty.getAttribute('class')) && (await t.locator('.tcard.on').count()) === 0);
      await the(t, 'Táo đỏ').click();
      k(`C1 [${rong}] chạm thẻ → 1 phần, thẻ sáng ×1, giá theo hạng (+5.000đ)`, /\bon\b/.test(await the(t, 'Táo đỏ').getAttribute('class')) && /×1/.test(await the(t, 'Táo đỏ').innerText()) && /5\.000đ/.test(await the(t, 'Táo đỏ').innerText()));
      const cong = the(t, 'Táo đỏ').locator('.tstep button').last();
      await cong.click(); await cong.click();
      k(`C1 [${rong}] + hai lần → ×3; đủ giới hạn 3 → nút + mờ`, /×3/.test(await the(t, 'Táo đỏ').innerText()) && await cong.isDisabled());
      await cong.click({ force: true });
      k(`C1 [${rong}] bấm + khi đủ → vẫn ×3`, /×3/.test(await the(t, 'Táo đỏ').innerText()));
      await the(t, 'Kỳ tử').click();
      k(`C1 [${rong}] góc phải "4 phần · +21.000đ"`, /4 phần · \+21\.000đ/.test(await chu(t, '.top-head')), await chu(t, '.top-head'));
      k(`C3 [${rong}] nút "Thêm vào giỏ" = (40.500 + 21.000) × 1 = 61.500đ`, /61\.500đ/.test(await chu(t, '.detail-addcart')), await chu(t, '.detail-addcart'));
      await t.locator('.detail-qty-row button').last().click();
      k(`C3 [${rong}] số ly 2 → 123.000đ`, await doiChu(t, '.detail-addcart', /123\.000đ/));
      await the(t, 'Kỳ tử').locator('.tstep button').first().click();
      k(`C1 [${rong}] − về 0 → bỏ chọn Kỳ tử`, !/\bon\b/.test(await the(t, 'Kỳ tử').getAttribute('class')));
      await the(t, 'Kỳ tử').click();
      // ghi chú nhanh
      const chip = (ten) => t.locator('.gcn button', { hasText: new RegExp(`^${ten}$`) }).first();
      const o = t.locator('.note-in').first();
      k(`C2 [${rong}] 4 nút ghi chú nhanh đúng thứ tự POS, ngay trên ô ghi chú`, J(await t.locator('.gcn button').allInnerTexts()) === J(GCN));
      await chip('Ít đá').click(); await chip('Ít ngọt').click();
      k(`C2 [${rong}] chạm Ít đá, Ít ngọt → ô "Ít đá, Ít ngọt", hai nút sáng`, (await o.inputValue()) === 'Ít đá, Ít ngọt' && /\bon\b/.test(await chip('Ít đá').getAttribute('class')) && /\bon\b/.test(await chip('Ít ngọt').getAttribute('class')), await o.inputValue());
      await chip('Ít đá').click();
      k(`C2 [${rong}] chạm lại Ít đá → bỏ đúng chữ đó, nút tắt`, (await o.inputValue()) === 'Ít ngọt' && !/\bon\b/.test(await chip('Ít đá').getAttribute('class')));
      await o.fill('');
      k(`C2 [${rong}] khách xoá tay chữ → nút tự tắt`, !/\bon\b/.test(await chip('Ít ngọt').getAttribute('class')));
      await chip('Ít đá').click();
      k(`C [${rong}] không tràn ngang`, !(await tranNgang(t)));
      await chup(t, `trang-mon-topping_${rong}`);
      await t.locator('.detail-addcart').click();
      await doi(t, async () => (await gioMay(t)).length === 1);
      const g1 = await gioMay(t);
      k(`C3 [${rong}] thêm vào giỏ → dòng có topping [TD×3, KT×1], ghi chú "Ít đá", 2 ly`, g1.length === 1 && g1[0].so_luong === 2 && g1[0].ghi_chu === 'Ít đá' && J([...g1[0].topping].sort((a, b) => a.ma.localeCompare(b.ma))) === J([{ ma: 'KT', so_phan: 1 }, { ma: 'TD', so_phan: 3 }]), J(g1));
      // cùng món, chỉ Kỳ tử → dòng mới
      await mo(t, '/menu');
      await doi(t, async () => (await t.locator('.prod-card').count()) === 3);
      await t.locator('.prod-card', { hasText: 'Trà Phổ Nhĩ' }).first().click();
      await doi(t, async () => (await t.locator('.tcard').count()) === 6);
      await the(t, 'Kỳ tử').click();
      await t.locator('.detail-addcart').click();
      k(`C3 [${rong}] cùng món khác topping → dòng mới (2 dòng)`, await doi(t, async () => (await gioMay(t)).length === 2));
      await mo(t, '/giohang');
      await doi(t, async () => (await t.locator('.cart-item').count()) === 2);
      const dong = await t.locator('.cart-item').allInnerTexts();
      k(`C4 [${rong}] giỏ: dòng chữ "+ Táo đỏ ×3 · Kỳ tử ×1" dưới tên món, rồi ghi chú`, /\+ Táo đỏ ×3 · Kỳ tử ×1/.test(dong[0]) && /“Ít đá”/.test(dong[0]) && /\+ Kỳ tử ×1/.test(dong[1]), dong.join(' / '));
      k(`C6 [${rong}] giỏ: ảnh POS trong ô cart-thumb`, await anhTai(t.locator('.cart-thumb img').first()));
      k(`C4 [${rong}] giỏ không tràn ngang`, !(await tranNgang(t)));
      await chup(t, `gio-topping_${rong}`);
    });
  }

  them('khong-gioi-han', { gio: [], S0: S0({ toiDa: null }) }, async ({ t }) => {
    await mo(t, '/mon/tra-pho-nhi');
    await doi(t, async () => (await t.locator('.tcard').count()) === 6);
    await the(t, 'Táo đỏ').click();
    const cong = the(t, 'Táo đỏ').locator('.tstep button').last();
    for (let i = 0; i < 4; i++) await cong.click();
    k('A1/C1 topping_toi_da_phan null → không giới hạn: ×5, nút + KHÔNG mờ', /×5/.test(await the(t, 'Táo đỏ').innerText()) && !(await cong.isDisabled()), await the(t, 'Táo đỏ').innerText());
  });

  them('het-hang-topping', { gio: [{ ma: 'TPN', so_luong: 1, ghi_chu: '', topping: [{ ma: 'TD', so_phan: 2 }, { ma: 'KT', so_phan: 1 }] }, { ma: 'TPN', so_luong: 2, ghi_chu: '', topping: [{ ma: 'KT', so_phan: 1 }] }],
    S0: S0({ kich: [loiPos('HET_HANG', { ma: 'TD' })], bg: { dong: [], tam_tinh: 99000, giam: [], phi_giao: 0, tong: 99000, ma_giam_loi: null } }) }, async ({ t }) => {
    await mo(t, '/thanhtoan');
    await doi(t, async () => (await t.locator('#checkout .nut-dat').first().getAttribute('aria-disabled').catch(() => 'true')) !== 'true');
    await t.locator('#checkout .nut-dat').first().click();
    k('B3 POS báo HET_HANG mã topping → Thanh toán hiện lời POS kèm tên topping "Táo đỏ"', await doiChu(t, '#checkout', /HET_HANG[\s\S]*Táo đỏ/));
    await t.locator('#checkout button', { hasText: 'Về giỏ hàng' }).click();
    await doi(t, async () => (await t.locator('#cart .cart-item').count()) === 2);
    const dong = await t.locator('#cart .cart-item').allInnerTexts();
    k('B3/C4 giỏ: dòng CÓ Táo đỏ báo "Hết Táo đỏ" + nút "Bỏ topping này"; dòng kia không; không dòng nào "Đã bán hết" (mã món)', /Hết Táo đỏ/.test(dong[0]) && /Bỏ topping này/.test(dong[0]) && !/Hết/.test(dong[1]) && !/Đã bán hết/.test(dong.join(' ')), dong.join(' / '));
    k('C4 dòng còn lỗi → không cho tiếp tục', (await t.locator('#cart .checkout-btn').getAttribute('aria-disabled')) === 'true');
    await chup(t, 'gio-het-topping_390');
    await t.locator('#cart button', { hasText: 'Bỏ topping này' }).first().click();
    k('C4 "Bỏ topping này" → bỏ Táo đỏ, dòng trùng dòng kia → gộp thành MỘT dòng 3 ly', await doi(t, async () => { const g = await gioMay(t); return g.length === 1 && g[0].so_luong === 3 && J(g[0].topping) === J([{ ma: 'KT', so_phan: 1 }]); }), J(await gioMay(t)));
  });

  them('topping-het-tren-menu', { gio: [{ ma: 'TPN', so_luong: 1, ghi_chu: '', topping: [{ ma: 'TY', so_phan: 1 }] }, { ma: 'TPN', so_luong: 1, ghi_chu: 'x', topping: [{ ma: 'CU', so_phan: 1 }, { ma: 'KT', so_phan: 1 }] }], S0: S0() }, async ({ t }) => {
    await mo(t, '/giohang');
    await doi(t, async () => /Hết Tuyết Yến/.test(await chu(t, '#cart')));
    const dong = await t.locator('#cart .cart-item').allInnerTexts();
    k('C4 topping con_hang false trên /menu → "Hết Tuyết Yến" + "Bỏ topping này"', /Hết Tuyết Yến/.test(dong[0]) && /Bỏ topping này/.test(dong[0]), dong.join(' / '));
    k('C4 mã topping không còn → bỏ khỏi dòng giỏ + chữ nhắc', await doi(t, async () => { const g = await gioMay(t); return g[1] && J(g[1].topping) === J([{ ma: 'KT', so_phan: 1 }]); }) && /không còn/i.test(await chu(t, '#cart')), J(await gioMay(t)));
  });

  them('thanh-toan-topping', { gio: [{ ma: 'TPN', so_luong: 1, ghi_chu: 'Ít đá', topping: [{ ma: 'TD', so_phan: 2 }, { ma: 'KT', so_phan: 1 }] }, { ma: 'TLB', so_luong: 1, ghi_chu: '' }],
    S0: S0({ bg: { dong: [{ ma: 'TPN', so_luong: 1, don_gia: 40500, thanh_tien: 40500, topping: [{ ma: 'TD', ten: 'Táo đỏ', so_phan: 2, don_gia: 5000, thanh_tien: 10000 }, { ma: 'KT', ten: 'Kỳ tử', so_phan: 1, don_gia: 6000, thanh_tien: 6000 }] }, { ma: 'TLB', so_luong: 1, don_gia: 30000, thanh_tien: 30000 }], tam_tinh: 86500, giam: [], phi_giao: 0, tong: 86500, ma_giam_loi: null } }) }, async ({ t, S }) => {
    await mo(t, '/thanhtoan');
    await doi(t, async () => (await t.locator('#checkout .nut-dat').first().getAttribute('aria-disabled').catch(() => 'true')) !== 'true');
    const c = await chu(t, '#checkout');
    k('C5 Thanh toán: dòng topping dưới ly "+ Táo đỏ ×2 10.000đ", "+ Kỳ tử ×1 6.000đ" (tiền POS)', /\+ Táo đỏ ×2\s*10\.000đ/.test(c) && /\+ Kỳ tử ×1\s*6\.000đ/.test(c), c.slice(0, 400));
    await chup(t, 'thanh-toan-topping_390');
    await t.locator('#checkout .nut-dat').first().click();
    await doi(t, async () => S.guiDon.length === 1);
    const m = S.guiDon.length ? JSON.parse(S.guiDon[0]).mon : [];
    k('B1 thân POST /don: dòng có topping mang topping [{ ma, so_phan }]; dòng không topping KHÔNG có khoá topping', m.length === 2 && J(m[0].topping) === J([{ ma: 'TD', so_phan: 2 }, { ma: 'KT', so_phan: 1 }]) && !('topping' in m[1]), J(m));
  });

  const DON_TOP = { ma: 'TQD99', so_hd: 'APP0099', ngay: '2026-10-30T20:00:00', tong: 46500, tien_trinh: 'xong', da_tra: 46500, trang_thai: null, thanh_toan: 'paid', qr: null, mon: [{ ma: 'TPN', ten: 'Trà Phổ Nhĩ', so_luong: 1, don_gia: 40500, thanh_tien: 40500, ghi_chu: 'Ít đá', topping: [{ ma: 'TD', ten: 'Táo đỏ', so_phan: 2, don_gia: 5000, thanh_tien: 10000 }, { ma: 'CU', ten: 'Topping cũ', so_phan: 1, don_gia: 5000, thanh_tien: 5000 }] }], so_mon: 1 };
  them('xem-don-dat-lai', { gio: [], S0: S0({ donTop: DON_TOP, donCu: [{ ma: 'TQD99', tong: 46500, tt: 'xong', trangThai: 'completed', thanhToan: 'paid', daTra: true }] }) }, async ({ t }) => {
    await mo(t, '/taikhoan/donhang/TQD99');
    k('C5 Chi tiết đơn (không hoa_don): dòng topping dưới ly + tiền POS', await doiChu(t, '#orderdetail', /\+ Táo đỏ ×2\s*10\.000đ/), (await chu(t, '#orderdetail')).slice(0, 300));
    await mo(t, '/don/TQD99');
    k('C5 Theo dõi đơn: dòng topping dưới ly + tiền POS', await doiChu(t, '#tracking', /\+ Táo đỏ ×2\s*10\.000đ/), (await chu(t, '#tracking')).slice(0, 300));
    await mo(t, '/taikhoan/donhang');
    await doi(t, async () => (await t.locator('.reorder-btn').count()) > 0);
    await t.locator('.reorder-btn').first().click();
    k('B4 "Đặt lại" mang topping còn bán (Táo đỏ ×2), bỏ topping không còn, vẫn thêm ly', await doi(t, async () => { const g = await gioMay(t); return g.length === 1 && J(g[0].topping) === J([{ ma: 'TD', so_phan: 2 }]) && g[0].ghi_chu === 'Ít đá'; }), J(await gioMay(t)));
  });

  them('mon-het-va-topping-het', { gio: [{ ma: 'TPN', so_luong: 1, ghi_chu: '', topping: [{ ma: 'TY', so_phan: 1 }] }],
    S0: S0({ menu: MENU.map((m) => (m.ma === 'TPN' ? { ...m, con_hang: false } : m)) }) }, async ({ t }) => {
    await mo(t, '/giohang');
    await doi(t, async () => (await t.locator('#cart .cart-item').count()) === 1);
    const chu = await t.locator('#cart .cart-item').first().innerText();
    k('C4 (soát vòng 1) món hết + topping cũng hết → giỏ báo CẢ "Đã bán hết" của món lẫn "Hết Tuyết Yến"', /Đã bán hết/.test(chu) && /Hết Tuyết Yến/.test(chu), chu);
  });

  them('pos-cu', { gio: [], S0: { menu: MENU_CU } }, async ({ t }) => {
    await mo(t, '/menu');
    await doi(t, async () => (await t.locator('.prod-card').count()) === 1);
    k('POS cũ (v19): Menu không <img>, biểu tượng nhóm như hôm nay', (await t.locator('.prod-img img').count()) === 0 && (await t.locator('.prod-img svg').count()) > 0);
    await t.locator('.prod-card').first().click();
    await doi(t, async () => (await t.locator('.detail-addcart').count()) === 1);
    k('POS cũ: Trang món không khối topping, không nút ghi chú nhanh, chỉ ô gõ', (await t.locator('.top-head').count()) === 0 && (await t.locator('.gcn').count()) === 0 && (await t.locator('.note-in').count()) === 1);
    await t.locator('.detail-addcart').click();
    k('POS cũ: thêm vào giỏ → dòng { ma, so_luong, ghi_chu } KHÔNG trường topping', await doi(t, async () => { const g = await gioMay(t); return g.length === 1 && J(Object.keys(g[0]).sort()) === J(['ghi_chu', 'ma', 'so_luong']); }));
  });

  for (const ca of CA) await ca();
}
