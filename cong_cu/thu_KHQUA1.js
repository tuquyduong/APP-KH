#!/usr/bin/env node
// THỬ KH-QUA-1 — Thẻ quà tặng (bản hẹn POS QUA-TANG-1, thư 04.12 mục 1.3a): mua chỉ QR qua luồng đơn nạp, "Thẻ đã mua" + Chia sẻ, nhập mã ở Ví và
// link /nhanqua?ma= (xoá mã khỏi thanh địa chỉ, chưa đăng nhập → quay lại, khách BẤM mới gửi), dòng ví gift_card, Theo dõi đơn chỉ thẻ quà.
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): hàm thuần + đọc nguồn · Phần 2: App thật trong Chromium, POS giả dựng TỪ bản hẹn
// (không có Playwright / KHONG_TRINH_DUYET=1 → in "BỎ QUA", không tính ca). Chạy: node cong_cu/thu_KHQUA1.js → dòng cuối "n đạt · m hỏng".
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
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const doc = (f) => boChuThich(docTho(f));
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const thu = async (ten, f) => { try { await f(); } catch (e) { k(`${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } };
const bang = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const ham = (o, ten) => (o && typeof o[ten] === 'function' ? o[ten] : () => { throw new Error(`thiếu hàm ${ten}`); });

// Mệnh giá POS giả: thẻ 200K có khuyến mãi (khách trả 200.000đ, người nhận 220.000đ) — App phải hiện NGUYÊN hai số, không tự tính.
const MENH = [{ ma: 1, ten: 'Thẻ 100K', khach_tra: 100000, vao_tk: 100000 }, { ma: 2, ten: 'Thẻ 200K tặng 10%', khach_tra: 200000, vao_tk: 220000 }];
const MENH_SACH = [{ ma: 1, ten: 'Thẻ 100K', tra: 100000, vao: 100000 }, { ma: 2, ten: 'Thẻ 200K tặng 10%', tra: 200000, vao: 220000 }];
const QUA = (ma = 2) => ({ loai: 'gift', ma_menh_gia: ma });
const NAP = { loai: 'nap', ma_goi: 1 };
const THE = { loai: 'the', hang_id: 2, so_thang: 3 };
const LY = { ma: 'TLB', so_luong: 2, ghi_chu: '' };
const DA_MUA = [
  { ma_the: 'QT-7K2M-9PXA', menh_gia: 200000, mua_luc: '2026-12-01T09:15:00', trang_thai: 'chua_nhap', het_han_nhap: '2027-03-01T23:59:59' },
  { ma_the: 'QT-****-4BCD', menh_gia: 100000, mua_luc: '2026-11-20T18:00:00', trang_thai: 'da_nhap', het_han_nhap: '2027-02-20T23:59:59' },
  { ma_the: 'QT-****-1ZZZ', menh_gia: 100000, mua_luc: '2026-08-01T08:00:00', trang_thai: 'het_han', het_han_nhap: '2026-11-01T23:59:59' },
  { ma_the: 'QT-****-0AAA', menh_gia: 100000, mua_luc: '2026-11-02T08:00:00', trang_thai: 'da_huy', het_han_nhap: '2027-02-02T23:59:59' },
];

(async () => {
  console.log('Phần 1 — hàm thuần, đọc nguồn');
  let G = {}, D = {}, V = {}, ND = {}, DUONG = {};
  try { G = await nap('src/gio.js'); D = await nap('src/datDon.js'); V = await nap('src/viTien.js'); ND = await nap('src/noiDung/nd.js'); DUONG = await nap('src/duongDan.js'); } catch (e) { k('nạp các tệp hàm thuần', false, String(e.message).split('\n')[0]); }

  await thu('A1', async () => {
    const api = doc('src/api.js');
    k("A1 api.js: layTheQua = () => goi('GET', '/gift-card')", /export const layTheQua = \(\) => goi\('GET', '\/gift-card'\)/.test(api));
    k("A1 api.js: layTheDaMua = () => goi('GET', '/gift-card/da-mua')", /export const layTheDaMua = \(\) => goi\('GET', '\/gift-card\/da-mua'\)/.test(api));
    k("A1 api.js: nhapTheQua = (ma) => goi('POST', '/gift-card/nhap', { ma })", /export const nhapTheQua = \(ma\) => goi\('POST', '\/gift-card\/nhap', \{ ma \}\)/.test(api));
    const cong = /CUA_CONG_KHAI = \[([^\]]*)\]/.exec(api);
    k("A1 bản 3 P2: '/gift-card' (đúng cửa mệnh giá, KHÔNG '/gift-card/da-mua') nằm trong CUA_CONG_KHAI — không token", !!cong && /'\/gift-card'/.test(cong[1]) && !/da-mua|\/nhap/.test(cong[1]), cong && cong[1]);
    const kt = docTho('kiem_tra_truoc_khi_giao.js'), hen = /const DA_HEN_POS = \[([^\]]*)\]/.exec(kt);
    const ds = hen ? [...hen[1].matchAll(/'([^']+)'/g)].map((m) => m[1]) : [];
    k('A1 DA_HEN_POS KHÔNG còn 3 cửa thẻ quà (đã vào hợp đồng v35 — KH-HD-35)', ['GET /gift-card', 'GET /gift-card/da-mua', 'POST /gift-card/nhap'].every((c) => !ds.includes(c)), ds.join(', '));
    k("A1 DA_HEN_POS rỗng (GET /quan vào v43 — KH-HD-43; DOI-DIEM-1 gỡ ở KH-DOI-2; dong-y ở KH-HD-39 v39; 2 cửa XOA-TK-1 ở KH-HD-40 v40)", ds.length === 0, JSON.stringify(ds));
  });

  await thu('A6', async () => {
    const { CAN_TU_POS } = await nap('src/kiemKhop/canTuPos.js');
    const m = (cua) => CAN_TU_POS.filter((x) => x.cua === cua && x.viec_pos === 'QUA-TANG-1');
    k('A6 canTuPos: GET /gift-card, GET /gift-card/da-mua, POST /gift-card/nhap — co: true (hợp đồng v35, KH-HD-35), viec_pos QUA-TANG-1', ['GET /gift-card', 'GET /gift-card/da-mua', 'POST /gift-card/nhap'].every((c) => m(c).length === 1 && m(c)[0].co === true));
    k('A6 canTuPos: GET /gift-card/da-mua và POST /gift-card/nhap cần token', m('GET /gift-card/da-mua')[0]?.token === true && m('POST /gift-card/nhap')[0]?.token === true);
  });

  await thu('A2', async () => {
    k('A2 laQua', ham(G, 'laQua')(QUA()) && !G.laQua(NAP) && !G.laQua(THE) && !G.laQua(LY) && !G.laQua(null));
    const d = ham(G, 'dongQuaTuDuongDan');
    k("A2 dongQuaTuDuongDan({ menh: '2' }) → { loai: 'gift', ma_menh_gia: 2 }; mã chữ giữ chuỗi", bang(d({ menh: '2' }), QUA(2)) && bang(d({ menh: 'G100' }), QUA('G100')));
    k('A2 dongQuaTuDuongDan sai dạng → null', ['', undefined, '0', '../x', 'a b'].every((m) => d({ menh: m }) === null) && d() === null);
    k('A2 coDoUong: giỏ chỉ thẻ quà → false (mua mọi giờ)', G.coDoUong([QUA()]) === false && G.coDoUong([QUA(), LY]) === true);
    k('A2 chanDatGio: quán đóng + chỉ thẻ quà → ""', D.chanDatGio({ dang_mo: false, nhan_don: false, thong_bao: 'Đóng' }, [QUA()]) === '');
    const tt = G.trangThaiDong(QUA(2), [], null, null, MENH_SACH), mat = G.trangThaiDong(QUA(9), [], null, null, MENH_SACH), chua = G.trangThaiDong(QUA(2), [], null, null);
    k('A2 trangThaiDong dòng quà: mệnh giá còn → { menh, conBan: true }; không có / chưa có danh sách → false', tt.conBan === true && tt.menh === MENH_SACH[1] && mat.conBan === false && chua.conBan === false, JSON.stringify(tt));
    k('A2 duocThanhToan(gio quà, …, dsQua)', G.duocThanhToan([QUA(2)], [], null, null, MENH_SACH) === true && G.duocThanhToan([QUA(9)], [], null, null, MENH_SACH) === false);
    const td = D.thanDatDon([QUA(2)], { maGiam: '' }, { cachTra: 'vi', pin: '1234', khoaGui: 'k'.repeat(20), tongDaXem: 200000 });
    k('A2 dongGui dòng quà ĐÚNG { loai: gift, ma_menh_gia } (không so_luong / giá)', bang(td.mon, [QUA(2)]), JSON.stringify(td.mon));
    k('A2 dungViCho: có dòng quà → false (kể cả công tắc nhớ bật)', D.dungViCho([QUA()], true) === false && D.dungViCho([LY], true) === true);
    const tq = D.thanDatDon([QUA(2)], { maGiam: '' }, { cachTra: D.dungViCho([QUA(2)], true) ? 'vi' : 'qr', khoaGui: 'k'.repeat(20), tongDaXem: 200000 });
    k('A2 thân POST /don đơn quà: cach_tra qr, không pin / ma_giam / vouchers', tq.cach_tra === 'qr' && !('pin' in tq) && !('ma_giam' in tq) && !('vouchers' in tq), JSON.stringify(tq));
    k('A2 laDonChiQua', ham(D, 'laDonChiQua')({ mon: [{ loai: 'gift' }] }) && !D.laDonChiQua({ mon: [{ loai: 'gift' }, { ma: 'TLB' }] }) && !D.laDonChiQua({ mon: [] }) && !D.laDonChiQua({ mon: [{ loai: 'nap' }] }));
    k('A2 thamTaoMaMoi: bản ghi chỉ thẻ quà → Thanh toán thẻ quà đúng mệnh giá (mục 5)', bang(D.thamTaoMaMoi({ khoa_gui: 'k'.repeat(20), than: { mon: [QUA(2)] } }), { trang: 'thanhtoanqua', tham: { menh: 2 } }), JSON.stringify(D.thamTaoMaMoi({ than: { mon: [QUA(2)] } })));
    k('A2 thamTaoMaMoi nạp / thẻ / đồ uống không đổi', bang(D.thamTaoMaMoi({ than: { mon: [NAP] } }), { trang: 'napvi', tham: { goi: 1 } }) && bang(D.thamTaoMaMoi({ than: { mon: [LY] } }), { trang: 'thanhtoan', tham: {} }));
    k('A2 monDatLai: dòng quà bỏ qua, không đếm "không còn bán"', bang(D.monDatLai({ mon: [{ ma: null, loai: 'gift', so_luong: 1 }] }, [{ ma: 'TLB' }]), { them: [], boQua: 0 }));
    const b0 = D.buocTienTrinh('cho_tra', { chiQua: true }), b1 = D.buocTienTrinh('xong', { chiQua: true });
    k('2.7 buocTienTrinh chiQua: HAI bước "Chờ thanh toán" → "Thẻ quà sẵn sàng"', b0.ds.length === 2 && b0.ds[0].ma === 'cho_tra' && /Thẻ quà sẵn sàng/.test(b0.ds[1].t) && b0.hien === 0 && !b0.xongBuocHien, JSON.stringify(b0.ds.map((x) => x.t)));
    k('2.7 buocTienTrinh chiQua: tích bước 2 chỉ khi xong', b1.hien === 1 && b1.xongBuocHien === true && D.buocTienTrinh('da_tra', { chiQua: true }).xongBuocHien === false);
  });

  await thu('A3-A4-A5', async () => {
    k('A4 menhGiaDs: menh_gia[] → { ma, ten, tra, vao } NGUYÊN số POS, bỏ dòng hỏng', bang(ham(V, 'menhGiaDs')({ success: true, menh_gia: [...MENH, { ma: 3, ten: '', khach_tra: 1, vao_tk: 1 }, { ma: 4, ten: 'X', khach_tra: '1', vao_tk: 1 }, null] }), MENH_SACH));
    k('A4 menhGiaDs: thiếu / sai dạng → []', bang(V.menhGiaDs(null), []) && bang(V.menhGiaDs({ data: MENH }), []));
    const tm = ham(V, 'docTheDaMua')({ data: [...DA_MUA, { ma_the: '', menh_gia: 1 }, null] });
    k('A3 docTheDaMua: 4 thẻ, mã NGUYÊN như POS (đã che thì giữ che), trạng thái / ngày nguyên chuỗi', tm.length === 4 && tm[0].ma === 'QT-7K2M-9PXA' && tm[1].ma === 'QT-****-4BCD' && tm[0].trangThai === 'chua_nhap' && tm[0].menhGia === 200000 && tm[0].muaLuc === '2026-12-01T09:15:00' && tm[0].hetHan === '2027-03-01T23:59:59', JSON.stringify(tm[0]));
    const c = ham(V, 'chuanHoaMaQua');
    k('A4 chuanHoaMaQua: bỏ mọi khoảng trắng (cả giữa nhóm), giữ nguyên chữ; sai dạng → ""', c('  QT-7K2M-9PXA ') === 'QT-7K2M-9PXA' && c('abc123') === 'abc123' && c('ab') === '' && c('ABCD EFGH\tJKLM') === 'ABCDEFGHJKLM' && c('a b') === '' && c('<script>') === '' && c(undefined) === '' && c('x'.repeat(65)) === '');
    k('A3 linkNhanQua: https://tuquyduong.com/nhanqua?ma=<mã đã mã hoá>', ham(V, 'linkNhanQua')('QT-7K2M') === 'https://tuquyduong.com/nhanqua?ma=QT-7K2M' && V.linkNhanQua('a&b') === 'https://tuquyduong.com/nhanqua?ma=a%26b');
    const cs = ham(V, 'chiaSeQua'), goi = [];
    const navShare = { share: async (o) => { goi.push(['share', o]); }, clipboard: { writeText: async (s) => { goi.push(['chep', s]); } } };
    k('A3 chiaSeQua: có share → share({ text, url }), không sao chép', (await cs({ chu: 'Tặng bạn', url: 'https://x/nhanqua?ma=A' }, navShare)) === 'da_chia' && bang(goi, [['share', { text: 'Tặng bạn', url: 'https://x/nhanqua?ma=A' }]]), JSON.stringify(goi));
    goi.length = 0;
    const huy = await cs({ chu: 'T', url: 'U' }, { share: async () => { throw Object.assign(new Error('huỷ'), { name: 'AbortError' }); }, clipboard: navShare.clipboard });
    k('A3 chiaSeQua: khách huỷ bảng chia sẻ → "huy", KHÔNG rơi xuống sao chép', huy === 'huy' && goi.length === 0);
    const loiShare = await cs({ chu: 'T', url: 'U' }, { share: async () => { throw new Error('NotAllowed'); }, clipboard: navShare.clipboard });
    k('A3 chiaSeQua: share lỗi khác → sao chép "chu url"', loiShare === 'da_chep' && bang(goi, [['chep', 'T U']]), JSON.stringify(goi));
    goi.length = 0;
    k('A3 chiaSeQua: không share → sao chép', (await cs({ chu: 'T', url: 'U' }, { clipboard: navShare.clipboard })) === 'da_chep' && bang(goi, [['chep', 'T U']]));
    k('A3 chiaSeQua: không share, không sao chép → "tu_chep" (ô tự chép)', (await cs({ chu: 'T', url: 'U' }, {})) === 'tu_chep' && (await cs({ chu: 'T', url: 'U' }, { clipboard: { writeText: async () => { throw new Error('x'); } } })) === 'tu_chep');
    k('A3 (C5) cầu nối iPhone chưa có hàm chia sẻ: có window.Capacitor giả vẫn đi navigator.share', (await cs({ chu: 'T', url: 'U' }, { ...navShare, Capacitor: { isNativePlatform: () => true } })) === 'da_chia');
    const kq = ham(V, 'ketQuaNhap'), e = (status, code) => ({ status, code, message: `POS: ${code}` });
    k('A4 ketQuaNhap thành công → { xong, vao = vao_tk POS, soDu = so_du_vi POS }', bang(kq({ success: true, vao_tk: 120000, so_du_vi: 300600 }, null), { loai: 'xong', vao: 120000, soDu: 300600 }));
    k('P6 ketQuaNhap 200 KHÔNG da_nhap_truoc, thiếu vao_tk → xong (lần đầu) với vao null — không thành "đã nhận từ trước", không bịa số', bang(kq({ success: true }, null), { loai: 'xong', vao: null, soDu: null }));
    k('P6 ketQuaNhap 200 da_nhap_truoc:true (chính khách nhập lại) → da_nhan + số POS, KHÔNG "xong"', bang(kq({ success: true, vao_tk: 120000, so_du_vi: 300600, da_nhap_truoc: true }, null), { loai: 'da_nhan', vao: 120000, soDu: 300600 }));
    const MA5 = ['GIFT_KHONG_CO', 'GIFT_DA_NHAP', 'GIFT_DA_HUY', 'GIFT_HET_HAN', 'QUA_NHIEU_LAN'];
    k('A4 ketQuaNhap 5 mã lỗi (thêm GIFT_DA_HUY) → khoá câu gc.loi.<MÃ>', MA5.every((c) => bang(kq(null, e(409, c)), { loai: 'loi', khoa: `gc.loi.${c}` })));
    k('A4 mục 4: mất mạng / 5xx / 200 thiếu success → "chua_ro" (không tự gửi lại)', kq(null, e(0, 'MANG_LOI')).loai === 'chua_ro' && kq(null, e(503, 'BAN')).loai === 'chua_ro' && kq({}, null).loai === 'chua_ro');
    k('P6 409 GIFT_DA_NHAP LUÔN là lỗi "người khác đã dùng" (kể cả gọi kiểu cũ có cờ chưa rõ) — không bao giờ "da_nhan"', kq(null, e(409, 'GIFT_DA_NHAP')).loai === 'loi' && kq(null, e(409, 'GIFT_DA_NHAP'), true).loai === 'loi');
    k('A4 5 câu lỗi nhập mã có trong danh mục; GIFT_DA_NHAP = "Mã này đã được dùng", GIFT_DA_HUY = "Mã này đã bị huỷ"', MA5.every((c) => typeof ND.nd === 'function' && ND.nd(`gc.loi.${c}`).length > 5) && /Mã này đã được dùng/.test(ND.nd('gc.loi.GIFT_DA_NHAP')) && /Mã này đã bị huỷ/.test(ND.nd('gc.loi.GIFT_DA_HUY')));
    k('P5 3 mã lỗi đơn thẻ quà có câu riêng trong danh mục (MA_LOI_DON_QUA)', bang(V.MA_LOI_DON_QUA, ['GIFT_KHONG_BAN', 'GIFT_KM_HET_LUOT', 'GIFT_TRA_TIEN_THAT']) && V.MA_LOI_DON_QUA.every((c) => ND.nd(`gc.loi.${c}`).length > 10));
    const mh = ham(V, 'maHienThe');
    k('UI maHienThe: chua_nhap → mã đủ; đã nhập / hết hạn / huỷ → che, giữ 4 ký tự cuối', mh('ABCD-EFGH-JKMN', 'chua_nhap') === 'ABCD-EFGH-JKMN' && mh('ABCD-EFGH-JKMN', 'da_nhap') === '••••-••••-JKMN' && mh('QT-****-4BCD', 'het_han') === '••••-••••-4BCD' && !/ABCD/.test(mh('ABCD-EFGH-JKMN', 'da_huy')));
    k('A5 nhanLoaiVi("gift_card") → "Nhận thẻ quà tặng"', ham(V, 'nhanLoaiVi')('gift_card') === 'vt.loai.gift_card' && ND.nd('vt.loai.gift_card') === 'Nhận thẻ quà tặng');
    const r = ham(DUONG, 'docDuongDan')('/nhanqua?ma=ABC123'), q = DUONG.docDuongDan('/uudai/thequa'), m = DUONG.docDuongDan('/uudai/thequa/mua?menh=2');
    k('A4 /nhanqua: trang nhanqua, KHÔNG cần đăng nhập, chuan bỏ ?ma', r.trang === 'nhanqua' && !r.canDN && r.chuan === '/nhanqua', JSON.stringify(r));
    k('A4 /uudai/thequa (không cần đăng nhập, cha /uudai/vi); /uudai/thequa/mua?menh=2 (cần đăng nhập, cha /uudai/thequa)', q.trang === 'thequa' && !q.canDN && q.cha === '/uudai/vi' && m.trang === 'thanhtoanqua' && m.canDN && m.tham.menh === '2' && m.cha === '/uudai/thequa' && DUONG.taoDuongDan('thanhtoanqua', { menh: 2 }) === '/uudai/thequa/mua?menh=2', JSON.stringify(m));
    k('A4 tiepHopLe("/nhanqua") (đăng nhập xong quay về)', DUONG.tiepHopLe('/nhanqua') === '/nhanqua');
    const app = doc('src/App.jsx');
    k('A4 App.jsx: mã của /nhanqua KHÔNG vào mã hoá đơn (MA_TU_LINK) — biến riêng MA_QUA_TU_LINK', /MA_QUA_TU_LINK/.test(app));
    for (const f of ['src/components/NhapMaQua.jsx', 'src/pages/TheQua.jsx']) {
      const s = doc(f);
      k(`A4 ${f} có, không đụng localStorage / sessionStorage (không lưu mã thẻ trên máy)`, s.length > 200 && !/localStorage|sessionStorage/.test(s));
    }
  });

  await thu('§11', async () => {
    const IDX = await nap('src/noiDung/nd/index.js');
    k('§11 kiemDanhMuc(danh mục) không lỗi', ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 3).join(' · '));
    const MN = await nap('src/noiDung/manNhom.js');
    k('§11 manNhom: 3 tuyến mới gắn nhóm', ['thequa', 'thanhtoanqua', 'nhanqua'].every((t) => Array.isArray(MN.NHOM_THEO_TRANG[t]) && MN.NHOM_THEO_TRANG[t].length > 0));
    k('§11 khối mới có công tắc hien.*', ['hien.gc.mua', 'hien.gc.daMua', 'hien.vt.nhapQua', 'hien.vt.theQua'].every((h) => IDX.DANH_MUC.some((m) => m.khoa === h && m.loai === 'battat')));
    const css = docTho('src/giaoDien/the_qua.css');
    k('A7 the_qua.css chép lớp demo (giftcard-hero, denom-grid, denom-opt, giftcard-received)', ['.giftcard-hero', '.denom-grid', '.denom-opt', '.giftcard-received'].every((x) => css.includes(x)));
  });

  k('2.19 (KH-CHAN-TRANG-3, chủ quán 12.12 09:20) Đăng xuất từ Tài khoản ở lại /taikhoan (màn rút gọn) — vẫn dọn mã quà như cũ', /const dangXuat = \(\) => \{[^\n]*if \(trang === 'taikhoan'\) thay\(taoDuongDan\('taikhoan'\)\); else thay\('\/trangchu'\);/.test(docTho('src/App.jsx')));
  console.log('Phần 2 — App thật trong Chromium');
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await thu('Chromium', () => trinhDuyet(pw));
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

// ───────────── Phần 2 ─────────────
const BAY = (g) => `2026-12-05T${g}`;
const VI_1 = [
  { ngay: BAY('10:05:00'), loai: 'gift_card', so_tien: 120000, thuong: 0, ma_don: null, ghi_chu: 'Gift card 4BCD' },
  { ngay: BAY('09:12:00'), loai: 'tra_don', so_tien: -58200, thuong: 0, ma_don: 'TQD5', ghi_chu: 'Trả đơn APP0051' },
];

async function trinhDuyet(pw) {
  const esbuild = require('esbuild');
  const goiApp = (await esbuild.build({
    stdin: { contents: `import './main.jsx';`, resolveDir: path.join(GOC, 'src'), loader: 'jsx' },
    bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  })).outputFiles[0].text;
  const cssTron = (f) => docTho(f).replace(/@import\s+'\.\/([^']+)';/g, (_, t) => cssTron(path.posix.join(path.posix.dirname(f), t)));
  const dauCss = [...docTho('src/main.jsx').matchAll(/import '\.\/(giaoDien\/[^']+\.css)'/g)].map((m) => 'src/' + m[1]);
  const conCss = fs.readdirSync(path.join(GOC, 'src/giaoDien')).filter((f) => f.endsWith('.css')).map((f) => 'src/giaoDien/' + f).filter((f) => !dauCss.includes(f));
  const css = dauCss.concat(conCss).map(cssTron).join('\n');
  const HTML = docTho('index.html').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>').replace('</head>', `<style>${css}</style></head>`);
  const { DANH_MUC } = await nap('src/noiDung/nd/index.js');
  const KHOA_ND = new Set(DANH_MUC.map((m) => m.khoa));
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const URL0 = 'http://kh.test';
  const anhDir = process.env.LUU_ANH_DIR || '';
  const ndThieu = new Set();
  const chu0 = (await nap('src/luuMay.js')).dauVet('0909123456');

  async function may(ten, S0, chay) {
    const ctx = await trinh.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.clock.install({ time: new Date('2026-12-05T20:30:00+07:00') }); await ctx.clock.resume();
    const S = { menh: MENH, qua404: false, daMua: DA_MUA, vi: 180600, viTrang: VI_1, dong: false, kich: [], bgKich: [], nhapKich: [], nhap: [], goi: [], bg: [], datDon: [], don: new Map(), soDon: 6, loiTrang: [], dangNhap: true, luu: {}, chiaSe: [], ...S0 };
    await ctx.addInitScript(({ dangNhap, luu, chu0 }) => {
      navigator.share = async (o) => { window.__chiaSe = (window.__chiaSe || []).concat([o]); };
      if (location.protocol !== 'http:' || sessionStorage.getItem('da_gieo')) return;
      sessionStorage.setItem('da_gieo', '1');
      localStorage.setItem('kh_ngay_man_dau', '2026-12-05');
      localStorage.setItem('kh_chu', chu0);
      if (dangNhap) localStorage.setItem('kh_token', 'tok-A');
      for (const [kh, v] of Object.entries(luu)) localStorage.setItem(kh, v);
    }, { dangNhap: S.dangNhap, luu: S.luu, chu0 });
    const menhCua = (ma) => S.menh.find((g) => String(g.ma) === String(ma));
    const dongDon = (d) => ({ ma: d.ma, so_hd: d.soHd || null, ngay: BAY('20:31:00'), tong: d.tong, da_tra: d.tt === 'cho_tra' ? 0 : d.tong, trang_thai: null, thanh_toan: null, tien_trinh: d.tt, qr: d.tt === 'cho_tra' ? d.qr : null, tien_ve_cho_doi_soat: false, cach_tra: 'qr', giu_vi: 0, con_lai: d.tong, so_mon: 1, mon_dau: null });
    await ctx.route(`${URL0}/**`, async (r) => {
      const req = r.request(), u = new URL(req.url()), p = u.pathname, pt = req.method();
      const json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goiApp });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) || p.startsWith('/api/') ? r.fulfill({ status: 404, body: '' }) : r.fulfill({ contentType: 'text/html', body: HTML });
      const duong = p.slice('/api/kh'.length), auth = req.headers().authorization || '';
      let than = null; try { than = JSON.parse(req.postData()); } catch { /* không thân */ }
      S.goi.push({ pt, duong, auth });
      if (duong === '/gio-vang') return json(200, { success: true, dang_chay: false, bat_dau: null, ket_thuc: null, phan_tram: 0, mon: [] });
      if (duong === '/hang') return json(200, { success: true, data: [] });
      if (duong === '/gio-hoat-dong') return json(200, { success: true, bay_gio: BAY('20:30:00'), dang_mo: !S.dong, nhan_don: !S.dong, hom_nay: { mo: '08:00', dong: '22:00' }, mo_lai_luc: null, thong_bao: S.dong ? 'Quán đã đóng cửa' : '', lich_tuan: [], ngay_nghi: [] });
      if (duong === '/menu') return json(200, { success: true, data: [{ ma: 'TLB', ten: 'Trà Lục Bảo', nhom: 'Trà', gia: 30000, con_hang: true, gia_hang: [] }] });
      if (duong === '/chuong-trinh' || duong === '/quang-cao') return json(200, { success: true, bay_gio: BAY('20:30:00'), data: [] });
      if (duong === '/goi-nap') return json(200, { success: true, data: [] });
      if (duong === '/gift-card' && pt === 'GET') return S.qua404 ? json(404, { error: 'Không thấy', code: 'KHONG_THAY' }) : S.qua5xx ? json(503, { error: 'Bận', code: 'LOI_MAY_CHU' }) : json(200, { success: true, menh_gia: S.menh });
      if (duong === '/dang-nhap/xin-ma') return json(200, { success: true });
      if (duong === '/dang-nhap/xac-minh') return json(200, { success: true, token: 'tok-A', khach: { sdt: than.sdt, ten: 'Khách', xung_ho: 'chi' } });
      if (!/tok-A/.test(auth)) return json(401, { error: 'Phiên đăng nhập đã hết', code: 'KH_TOKEN_SAI' });
      if (duong === '/mat-khau') return json(200, { success: true, token: 'tok-A' });
      if (duong === '/toi') return json(200, { success: true, khach: { sdt: '0909123456', ten: 'Linh', xung_ho: 'chi', dia_chi: null, qr: 'QR', hang: null, so_du_vi: S.vi, co_pin: true, co_mat_khau: true } });
      if (duong === '/diem') return json(200, { success: true, points: 1250, history: [] });
      if (duong === '/voucher') return json(200, { success: true, data: [], ma_khach_moi: [] });
      if (duong === '/gia-han') return json(200, { success: true, token: 'tok-A', het_han: '2027-01-05T08:00:00' });
      if (duong === '/vi') return json(200, { success: true, trang: 1, con_nua: false, data: S.viTrang });
      if (duong === '/gift-card/da-mua') return json(200, { success: true, data: S.daMua });
      if (duong === '/gift-card/nhap' && pt === 'POST') {
        S.nhap.push(than);
        await new Promise((x) => setTimeout(x, 300)); // POS trả chậm: lần bấm thứ hai của bấm đúp tới khi lần đầu còn chờ
        const x = S.nhapKich.shift();
        if (x === 'mat_mang') return r.abort('internetdisconnected');
        if (x) return json(x.st, x.o);
        S.vi += 120000;
        return json(200, { success: true, vao_tk: 120000, so_du_vi: S.vi });
      }
      if (duong === '/gio/bao-gia') {
        S.bg.push(than);
        const xb = S.bgKich.shift();
        if (xb) return json(xb.st, xb.o);
        const q = than.mon.find((m) => m.loai === 'gift');
        if (!q) return json(200, { success: true, dong: [], tam_tinh: 60000, giam: [], phi_giao: 0, tong: 60000, ma_giam_loi: null, voucher_loi: [] });
        const g = menhCua(q.ma_menh_gia);
        if (!g) return json(400, { error: 'Mệnh giá này không còn bán', code: 'GIFT_MENH_GIA_KHONG_CO' });
        return json(200, { success: true, dong: [{ loai: 'gift', ma: null, so_luong: 1, don_gia: g.khach_tra, thanh_tien: g.khach_tra }], tam_tinh: g.khach_tra, giam: [], phi_giao: 0, tong: g.khach_tra, ma_giam_loi: null, voucher_loi: [] });
      }
      if (duong === '/don' && pt === 'POST') {
        S.datDon.push(than);
        const x = S.kich.shift();
        if (x) return json(x.st, x.o);
        const q = than.mon.find((m) => m.loai === 'gift'), g = q && menhCua(q.ma_menh_gia);
        if (q && than.cach_tra !== 'qr') return json(400, { error: 'Thẻ quà chỉ trả chuyển khoản', code: 'GIFT_CHI_QR' });
        const ma = 'TQD' + ++S.soDon, tong = g ? g.khach_tra : 60000;
        const d = { ma, soHd: 'APP00' + S.soDon, tong, tt: 'cho_tra', qr: { chuoi: '000201010212' + ma, het_han: BAY('20:45:00') }, mon: g ? [{ ma: null, loai: 'gift', ten: `🎁 ${g.ten}`, so_luong: 1, don_gia: tong, thanh_tien: tong, ghi_chu: null }] : null };
        S.don.set(ma, d);
        return json(200, { success: true, ma_don: ma, so_hd: d.soHd, tong, giu_vi: 0, con_lai: tong, tien_trinh: 'cho_tra', qr: d.qr, trung: false });
      }
      if (duong.startsWith('/don/') && pt === 'GET') {
        const d = S.don.get(decodeURIComponent(duong.slice(5)));
        if (!d) return json(404, { error: 'Không thấy đơn', code: 'KHONG_THAY_DON' });
        return json(200, { success: true, don: { ...dongDon(d), mon: d.mon || [{ ma: 'TLB', ten: 'Trà Lục Bảo', so_luong: 2, don_gia: 30000, thanh_tien: 60000, ghi_chu: '' }] } });
      }
      if (duong === '/don' && pt === 'GET') return json(200, { success: true, trang: 1, con_nua: false, data: [...S.don.values()].reverse().map(dongDon) });
      return json(500, { error: 'chưa giả', code: 'LOI_MAY_CHU' });
    });
    const t = await ctx.newPage(); t.on('pageerror', (e) => S.loiTrang.push(e.message)); t.setDefaultTimeout(6000);
    try { await chay(t, S); } catch (e) { k(`ca ${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, S.loiTrang.length === 0, S.loiTrang[0]);
    await ctx.close();
  }
  const mo = async (t, duong) => { await t.goto(URL0 + duong); await t.waitForSelector('.phone'); };
  const chu = (t, sel) => t.locator(sel).first().innerText().catch(() => '');
  const co = async (t, sel) => (await t.locator(sel).count()) > 0;
  const doi = async (t, fn, ms = 6000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn()) return true; await t.waitForTimeout(40); } return false; };
  const doiChu = (t, sel, mau, ms) => doi(t, async () => mau.test(await chu(t, sel)), ms);
  const duongDan = (t) => new URL(t.url()).pathname + new URL(t.url()).search;
  const doiUrl = (t, mau) => doi(t, async () => mau.test(duongDan(t)));
  const chup = async (t, ten) => { if (anhDir) await t.screenshot({ path: path.join(anhDir, ten + '.png') }); };
  const gomNd = async (t) => { for (const kh of await t.evaluate(() => [...document.querySelectorAll('[data-nd]')].map((e) => e.getAttribute('data-nd')))) if (!KHOA_ND.has(kh)) ndThieu.add(kh); };
  const nutDat = (t) => t.locator('#checkout .nut-dat').first();
  const nutKhoa = async (t) => (await nutDat(t).getAttribute('aria-disabled').catch(() => null)) === 'true';
  const khoMay = (t) => t.evaluate(() => JSON.stringify([Object.entries(localStorage), Object.entries(sessionStorage)]));
  const diTrong = (t, d) => t.evaluate((x) => { history.pushState(null, '', x); dispatchEvent(new PopStateEvent('popstate')); }, d);
  const tran = (t) => t.evaluate(() => [...document.querySelectorAll('.screen, .phone')].some((e) => e.scrollWidth > e.clientWidth + 1));
  const dangNhapUi = async (t, sdt) => {
    await t.waitForSelector('#login #mat-khau, #login #sdt');
    if (!(await t.locator('#login #sdt').count())) await t.getByText('Không phải bạn?', { exact: true }).click();
    await t.fill('#sdt', sdt); await t.getByText('Nhận mã qua Zalo', { exact: true }).click();
    await t.waitForSelector('#ma'); await t.fill('#ma', '123456'); await t.getByRole('button', { name: 'Xác nhận' }).click();
    await t.waitForSelector('#login #mat-khau-moi'); await t.fill('#login #mat-khau-moi', 'matKhau1'); await t.fill('#login #mat-khau-lai', 'matKhau1'); await t.locator('#login .checkout-btn').click();
    await t.waitForFunction(() => !!localStorage.getItem('kh_token'));
  };

  const CA = [];
  const them = (ten, S0, f) => CA.push(() => may(ten, S0, f));

  them('A5 Ví: lối vào + ô nhập + dòng gift_card', {}, async (t) => {
    await mo(t, '/uudai/vi'); await doi(t, async () => (await t.locator('#wallet .tx-item').count()) === 2);
    k('A5 lối vào "Thẻ quà tặng" ở Ví (menu-item như demo)', await doiChu(t, '#wallet .gc-vao', /Thẻ quà tặng/), await chu(t, '#wallet'));
    k('A4 ô nhập mã thẻ quà ở Ví', await co(t, '#wallet .gc-nhap input') && await co(t, '#wallet .gc-nhap .gc-nhan'));
    const d0 = await t.evaluate(() => { const e = document.querySelector('#wallet .tx-item'); return { t: e.querySelector('.t')?.textContent, so: e.querySelector('.amt')?.textContent }; });
    k('A5 dòng gift_card → "Nhận thẻ quà tặng", +120.000đ', d0.t === 'Nhận thẻ quà tặng' && d0.so === '+120.000đ', JSON.stringify(d0));
    k('P7 dòng gift_card hiện NGUYÊN ghi_chu POS "Gift card 4BCD" dưới tên dòng', /Gift card 4BCD/.test(await chu(t, '#wallet .tx-item')), await chu(t, '#wallet .tx-item'));
    await chup(t, 'vi_390'); await gomNd(t);
    for (const w of [360, 430]) { await t.setViewportSize({ width: w, height: 844 }); await t.waitForTimeout(150); k(`A7 Ví ${w}px không tràn ngang`, !(await tran(t))); await chup(t, `vi_${w}`); }
    await t.setViewportSize({ width: 390, height: 844 });
    await t.locator('#wallet .gc-vao').click();
    k('A5 bấm → /uudai/thequa', await doiUrl(t, /^\/uudai\/thequa$/), duongDan(t));
  });

  them('A3 màn Thẻ quà tặng + Thẻ đã mua + Chia sẻ', {}, async (t, S) => {
    await mo(t, '/uudai/thequa');
    await doi(t, async () => (await t.locator('#giftcard .denom-opt').count()) === 2);
    k('A3 tiêu đề "Thẻ quà tặng" + hero demo', /Thẻ quà tặng/.test(await chu(t, '#giftcard .topbar h1')) && await co(t, '#giftcard .giftcard-hero'));
    const o = await t.evaluate(() => [...document.querySelectorAll('#giftcard .denom-opt')].map((e) => e.innerText));
    k('A3 mệnh giá: tên POS + NGUYÊN khach_tra / vao_tk (200.000đ → 220.000đ)', /Thẻ 100K/.test(o[0]) && /Thẻ 200K tặng 10%/.test(o[1]) && /200\.000đ/.test(o[1]) && /220\.000đ/.test(o[1]), JSON.stringify(o));
    k('A3 không ô "SĐT người nhận"', !(await co(t, '#giftcard input[type="tel"]')));
    await doi(t, async () => (await t.locator('#giftcard .giftcard-received').count()) === 4);
    const the = await t.evaluate(() => [...document.querySelectorAll('#giftcard .giftcard-received')].map((e) => ({ tx: e.innerText, chia: !!e.querySelector('.gc-chia'), ma: e.querySelector('.gc-ma')?.textContent || '', chip: e.querySelector('.gc-chip')?.textContent || '', xam: !!e.querySelector('.gc-chip.xam') })));
    k('A3 4 thẻ đã mua', the.length === 4, JSON.stringify(the));
    k('A3 câu "Mã dùng một lần — giữ kín như tiền mặt"', /Mã dùng một lần — giữ kín như tiền mặt/.test(await chu(t, '#giftcard .gc-giu-kin')));
    k('A3 chua_nhap: mã đủ + nút Chia sẻ + chip xanh "Chưa nhập" + "Hạn 01/03/2027"', the[0] && the[0].ma === 'QT-7K2M-9PXA' && the[0].chia && the[0].chip === 'Chưa nhập' && !the[0].xam && /Hạn 01\/03\/2027/.test(the[0].tx), JSON.stringify(the[0]));
    k('A3 da_nhap: mã CHE (4 ký tự cuối), KHÔNG nút Chia sẻ, chip "Đã nhập"', the[1] && the[1].ma === '••••-••••-4BCD' && !the[1].chia && the[1].chip === 'Đã nhập' && the[1].xam && !the[1].tx.includes('QT-'), JSON.stringify(the[1]));
    k('A3 het_han / da_huy: chip "Hết hạn" / "Đã huỷ", mã che, KHÔNG nút Chia sẻ', the[2] && the[2].chip === 'Hết hạn' && !the[2].chia && /^••••/.test(the[2].ma) && the[3] && the[3].chip === 'Đã huỷ' && !the[3].chia && /^••••/.test(the[3].ma), JSON.stringify(the.slice(2)));
    k('A3 ô mệnh giá có quà: biểu tượng + nhãn "Khuyến mãi" chỉ ở ô vao > tra', await t.evaluate(() => { const o = [...document.querySelectorAll('#giftcard .denom-opt')]; return o.length === 2 && !o[0].querySelector('.gc-km') && /Khuyến mãi/.test(o[1].querySelector('.gc-km')?.textContent || '') && o.every((e) => e.querySelector('.gc-menh-ic')); }));
    const gGc = S.goi.filter((x) => x.duong === '/gift-card'), gDm = S.goi.filter((x) => x.duong === '/gift-card/da-mua');
    k('P2 GET /gift-card KHÔNG gửi Authorization (CUA_CONG_KHAI) dù đã đăng nhập; /gift-card/da-mua vẫn gửi', gGc.length > 0 && gGc.every((x) => x.auth === '') && gDm.length > 0 && gDm.every((x) => /tok-A/.test(x.auth)), JSON.stringify(gGc.concat(gDm)));
    await chup(t, 'the_qua_390'); await gomNd(t);
    for (const w of [360, 430]) { await t.setViewportSize({ width: w, height: 844 }); await t.waitForTimeout(150); k(`A7 Thẻ quà tặng ${w}px không tràn ngang`, !(await tran(t))); await chup(t, `the_qua_${w}`); }
    await t.setViewportSize({ width: 390, height: 844 });
    await t.locator('#giftcard .gc-chia').first().click();
    const cs = await doi(t, async () => t.evaluate(() => (window.__chiaSe || []).length === 1));
    const goi = await t.evaluate(() => window.__chiaSe || []);
    k('A3 Chia sẻ → navigator.share đúng link https://tuquyduong.com/nhanqua?ma=<mã> + câu có mệnh giá', cs && goi[0].url === 'https://tuquyduong.com/nhanqua?ma=QT-7K2M-9PXA' && /200\.000đ/.test(goi[0].text), JSON.stringify(goi));
  });

  them('A2 mua thẻ quà QR (quán đóng, công tắc ví nhớ BẬT)', { dong: true, luu: { kh_dung_vi: '1' }, vi: 900000 }, async (t, S) => {
    await mo(t, '/uudai/thequa');
    await doi(t, async () => (await t.locator('#giftcard .denom-opt').count()) === 2);
    await t.locator('#giftcard .denom-opt').nth(1).click();
    await t.locator('#giftcard .gc-mua').click();
    k('A2 Mua → /uudai/thequa/mua?menh=2', await doiUrl(t, /^\/uudai\/thequa\/mua\?menh=2$/), duongDan(t));
    await doi(t, async () => !(await nutKhoa(t)) && /Quét QR · 200\.000đ/.test(await chu(t, '#checkout .nut-dat')));
    k('A2 quán đóng vẫn mua được, nút "Quét QR · 200.000đ" dù ví 900.000đ + công tắc nhớ bật', !(await nutKhoa(t)) && /Quét QR · 200\.000đ/.test(await chu(t, '#checkout .nut-dat')), await chu(t, '#checkout .nut-dat'));
    k('A2 thẻ tóm tắt: tên POS + "Người nhận được 220.000đ"', /Thẻ 200K tặng 10%/.test(await chu(t, '#checkout .the-tom')) && /220\.000đ/.test(await chu(t, '#checkout .the-tom')));
    k('A2 không công tắc ví / ô mã / cách nhận / điểm', !(await co(t, '#checkout .switch')) && !(await co(t, '#checkout input')) && !(await co(t, '#checkout .mode-row')) && !/điểm/i.test(await chu(t, '#checkout')));
    k('A2 thân bao-gia: mon ĐÚNG [{ loai: gift, ma_menh_gia: 2 }], không ma_giam / vouchers', S.bg.length > 0 && S.bg.every((b) => bang(b.mon, [QUA(2)]) && !('ma_giam' in b) && !('vouchers' in b)), JSON.stringify(S.bg[0]));
    await chup(t, 'thanh_toan_qua'); await gomNd(t);
    await nutDat(t).dblclick();
    await doiUrl(t, /^\/don\/TQD7$/); await t.waitForTimeout(200);
    k('A2 bấm đúp → đúng MỘT POST /don', S.datDon.length === 1, String(S.datDon.length));
    const tb = S.datDon[0] || {};
    k('A2 thân POST /don: mon [{ loai: gift, ma_menh_gia: 2 }], cach_tra qr, KHÔNG pin / ma_giam / vouchers, tong_da_xem 200000', bang(tb.mon, [QUA(2)]) && tb.cach_tra === 'qr' && !('pin' in tb) && !('ma_giam' in tb) && !('vouchers' in tb) && tb.tong_da_xem === 200000, JSON.stringify(tb));
    await doi(t, async () => co(t, '#tracking .tl-step'));
    const buoc = await t.evaluate(() => [...document.querySelectorAll('#tracking .tl-step .t')].map((e) => e.textContent));
    k('2.7 Theo dõi đơn chỉ quà: 2 bước "Chờ thanh toán" → "Thẻ quà sẵn sàng", không pha chế, không số đơn ra quầy', buoc.length === 2 && /Thẻ quà sẵn sàng/.test(buoc[1]) && !/pha chế/i.test(await chu(t, '#tracking')) && !(await co(t, '#tracking .pick-num')), JSON.stringify(buoc));
    k('2.7 dòng món đơn quà không có "×"', !/×/.test(await chu(t, '#tracking .cart-item')), await chu(t, '#tracking .cart-item'));
    S.don.get('TQD7').tt = 'xong';
    k('2.7 xong → nút "Xem thẻ đã mua"', await doiChu(t, '#tracking', /Xem thẻ đã mua/, 8000), await chu(t, '#tracking'));
    k('2.7 xong → không nút Gọi quán / số đơn ra quầy', !(await co(t, '#tracking .pick-num')));
    await gomNd(t);
    await t.locator('#tracking button', { hasText: 'Xem thẻ đã mua' }).click();
    k('2.7 "Xem thẻ đã mua" → /uudai/thequa', await doiUrl(t, /^\/uudai\/thequa$/), duongDan(t));
    await mo(t, '/taikhoan/donhang/TQD7');
    await doiChu(t, '#orderdetail', /Thẻ 200K/);
    k('2.7 Chi tiết đơn ở Lịch sử: dòng quà mua 1 cái không có " × 1" (đọc cả màn — KH-CT-DON-2 bỏ .order-card)', /Thẻ 200K/.test(await chu(t, '#orderdetail')) && !/ × 1\b/.test(await chu(t, '#orderdetail')), await chu(t, '#orderdetail'));
  });

  them('A4 link /nhanqua — khách CHƯA đăng nhập', { dangNhap: false }, async (t, S) => {
    await mo(t, '/nhanqua?ma=QTABC123');
    k('A4 thanh địa chỉ /nhanqua (đã xoá ?ma=)', duongDan(t) === '/nhanqua', duongDan(t));
    k('A4 không chuyển sang Ưu đãi (không nhầm mã hoá đơn)', await doi(t, async () => co(t, '#nhanqua .gc-nhap')), duongDan(t));
    k('A4 ô mã điền sẵn', (await t.locator('#nhanqua .gc-nhap input').inputValue()) === 'QTABC123');
    k('A4 vãng lai: nút "Đăng nhập để nhận"', /Đăng nhập để nhận/.test(await chu(t, '#nhanqua .gc-nhap')));
    k('A4 mã KHÔNG nằm trong localStorage / sessionStorage', !(await khoMay(t)).includes('QTABC123'));
    await gomNd(t); await chup(t, 'nhan_qua_vang_lai');
    await t.locator('#nhanqua .gc-nhap button', { hasText: 'Đăng nhập để nhận' }).click();
    k('A4 → /dangnhap?tiep=/nhanqua', await doiUrl(t, /^\/dangnhap\?tiep=%2Fnhanqua$/), duongDan(t));
    await dangNhapUi(t, '0909123456');
    k('A4 đăng nhập xong → về /nhanqua', await doiUrl(t, /^\/nhanqua$/), duongDan(t));
    await t.waitForSelector('#nhanqua .gc-nhap .gc-nhan');
    k('A4 ô mã vẫn điền sẵn sau đăng nhập', (await t.locator('#nhanqua .gc-nhap input').inputValue()) === 'QTABC123');
    await t.waitForTimeout(600);
    k('A4 chưa bấm "Nhận" → KHÔNG có POST /gift-card/nhap', S.nhap.length === 0, String(S.nhap.length));
    k('A4 mã vẫn không nằm trong kho trình duyệt', !(await khoMay(t)).includes('QTABC123'));
    const toi0 = S.goi.filter((x) => x.duong === '/toi').length;
    await t.locator('#nhanqua .gc-nhan').evaluate((b) => { b.click(); b.click(); }); // hai lần bấm liền (bỏ qua pointer-events của .btn-disabled — kiểm chính khoá gửi)
    k('A4 thành công → "Đã cộng 120.000đ vào tài khoản · số dư mới 300.600đ" (vao_tk + so_du_vi POS)', await doiChu(t, '#nhanqua .gc-tb', /Đã cộng 120\.000đ vào tài khoản · số dư mới 300\.600đ/), await chu(t, '#nhanqua'));
    k('A4 bấm hai lần liền → đúng MỘT POST /gift-card/nhap { ma }', S.nhap.length === 1 && bang(S.nhap[0], { ma: 'QTABC123' }), JSON.stringify(S.nhap));
    k('A4 số dư tải lại (GET /toi gọi thêm)', await doi(t, async () => S.goi.filter((x) => x.duong === '/toi').length > toi0));
    await gomNd(t);
  });

  for (const [code, mau] of [['GIFT_KHONG_CO', /không đúng/], ['GIFT_DA_NHAP', /Mã này đã được dùng/], ['GIFT_DA_HUY', /Mã này đã bị huỷ/], ['GIFT_HET_HAN', /hết hạn/], ['QUA_NHIEU_LAN', /quá nhiều lần/]]) {
    them(`A4 lỗi ${code}`, { nhapKich: [{ st: code === 'GIFT_DA_NHAP' || code === 'GIFT_DA_HUY' ? 409 : code === 'QUA_NHIEU_LAN' ? 429 : code === 'GIFT_KHONG_CO' ? 404 : 400, o: { error: `Lời POS ${code}`, code } }] }, async (t, S) => {
      await mo(t, '/nhanqua?ma=QTABC123');
      await t.waitForSelector('#nhanqua .gc-nhan');
      await t.locator('#nhanqua .gc-nhan').click();
      k(`A4 ${code} → câu danh mục`, await doiChu(t, '#nhanqua .gc-tb', mau), await chu(t, '#nhanqua .gc-tb'));
      k(`A4 ${code}: một yêu cầu, không "Đã cộng"`, S.nhap.length === 1 && !/Đã cộng/.test(await chu(t, '#nhanqua')));
      await gomNd(t);
    });
  }

  them('A4 mục 4 (P6): mất mạng → chưa rõ, không tự gửi lại; bấm lại → 200 da_nhap_truoc = của mình', { nhapKich: ['mat_mang', { st: 200, o: { success: true, da_nhap_truoc: true, vao_tk: 120000, so_du_vi: 300600 } }] }, async (t, S) => {
    await mo(t, '/uudai/vi');
    await t.waitForSelector('#wallet .gc-nhap input');
    await t.fill('#wallet .gc-nhap input', ' QT-7K2M-9PXA ');
    await t.locator('#wallet .gc-nhan').click();
    k('4 mất mạng → câu "chưa rõ"', await doiChu(t, '#wallet .gc-tb', /Chưa rõ/), await chu(t, '#wallet .gc-tb'));
    await t.waitForTimeout(2500);
    k('4 KHÔNG tự gửi lại (vẫn 1 yêu cầu sau 2,5 giây)', S.nhap.length === 1 && bang(S.nhap[0], { ma: 'QT-7K2M-9PXA' }), JSON.stringify(S.nhap));
    const toi0 = S.goi.filter((x) => x.duong === '/toi').length;
    await t.locator('#wallet .gc-nhan').click();
    k('4 bấm lại → 200 da_nhap_truoc → "Thẻ này đã được nhận vào tài khoản của bạn (120.000đ)"', await doiChu(t, '#wallet .gc-tb', /Thẻ này đã được nhận vào tài khoản của bạn \(120\.000đ\)/), await chu(t, '#wallet .gc-tb'));
    k('4 da_nhap_truoc KHÔNG nói "Đã cộng" (POS không cộng lần hai)', !/Đã cộng/.test(await chu(t, '#wallet .gc-tb')));
    k('4 tải lại số dư', await doi(t, async () => S.goi.filter((x) => x.duong === '/toi').length > toi0));
    await gomNd(t);
  });

  them('A4 P6: mất mạng → bấm lại → 409 GIFT_DA_NHAP = NGƯỜI KHÁC → "Mã này đã được dùng"', { nhapKich: ['mat_mang', { st: 409, o: { error: 'Đã nhập', code: 'GIFT_DA_NHAP' } }] }, async (t, S) => {
    await mo(t, '/uudai/vi');
    await t.waitForSelector('#wallet .gc-nhap input');
    await t.fill('#wallet .gc-nhap input', 'QT-7K2M-9PXA');
    await t.locator('#wallet .gc-nhan').click();
    await doiChu(t, '#wallet .gc-tb', /Chưa rõ/);
    await t.locator('#wallet .gc-nhan').click();
    k('P6 409 GIFT_DA_NHAP sau lần chưa rõ → "Mã này đã được dùng" (không coi là của mình)', await doiChu(t, '#wallet .gc-tb', /Mã này đã được dùng/), await chu(t, '#wallet .gc-tb'));
    k('P6 không "đã được nhận vào tài khoản của bạn", không "Đã cộng"', !/tài khoản của bạn|Đã cộng/.test(await chu(t, '#wallet .gc-tb')) && S.nhap.length === 2);
  });

  for (const [ten, S0, mau] of [['bao-gia GIFT_KM_HET_LUOT', { bgKich: Array(6).fill({ st: 409, o: { error: 'Lời POS', code: 'GIFT_KM_HET_LUOT' } }) }, /Thẻ khuyến mãi tháng này đã hết lượt/], ['POST /don GIFT_KHONG_BAN', { kich: [{ st: 409, o: { error: 'Lời POS', code: 'GIFT_KHONG_BAN' } }] }, /Mệnh giá này hiện không bán/], ['POST /don GIFT_TRA_TIEN_THAT', { kich: [{ st: 400, o: { error: 'Lời POS', code: 'GIFT_TRA_TIEN_THAT' } }] }, /Thẻ quà chỉ trả bằng chuyển khoản QR/]]) {
    them(`P5 ${ten} → câu riêng + khoá nút + "Về Thẻ quà tặng"`, S0, async (t, S) => {
      const code = S0.bgKich ? 'GIFT_KM_HET_LUOT' : S0.kich[0].o.code;
      await mo(t, '/uudai/thequa/mua?menh=2');
      if (S0.kich) { await doi(t, async () => !(await nutKhoa(t))); await nutDat(t).click(); }
      const tb = await doiChu(t, '#checkout', mau);
      k(`P5 ${code} → câu danh mục gc.loi.${code} (không lời POS)`, tb && !/Lời POS/.test(await chu(t, '#checkout')), await chu(t, '#checkout'));
      k(`P5 ${code} → câu gắn ĐÚNG khoá data-nd="gc.loi.${code}" (sửa được ở /admin, không 🔒 tt.thongBao)`, await t.evaluate(([kh, re]) => [...document.querySelectorAll('#checkout [data-nd]')].some((e) => e.dataset.nd === kh && !e.dataset.ndKhoa && new RegExp(re).test(e.textContent)), [`gc.loi.${code}`, mau.source]));
      k(`P5 ${code} → nút đặt khoá`, await nutKhoa(t));
      k(`P5 ${code} → có nút "Về Thẻ quà tặng"`, /Về Thẻ quà tặng/.test(await chu(t, '#checkout')));
      k(`P5 ${code} → đúng một POST /don (không tự gửi lại)`, S.datDon.length === (S0.kich ? 1 : 0), String(S.datDon.length));
      await gomNd(t);
    });
  }

  them('2.20 401 khi bấm Nhận ở /nhanqua → còn mã, mời đăng nhập', { nhapKich: [{ st: 401, o: { error: 'Phiên đăng nhập đã hết', code: 'KH_TOKEN_SAI' } }] }, async (t, S) => {
    await mo(t, '/nhanqua?ma=QTABC123');
    await t.waitForSelector('#nhanqua .gc-nhan');
    await t.locator('#nhanqua .gc-nhan').click();
    k('2.20 401 → ở lại /nhanqua, nút "Đăng nhập để nhận"', (await doiChu(t, '#nhanqua .gc-nhap', /Đăng nhập để nhận/)) && duongDan(t) === '/nhanqua', duongDan(t));
    k('2.20 mã vẫn trong ô', (await t.locator('#nhanqua .gc-nhap input').inputValue()) === 'QTABC123');
    k('2.20 một yêu cầu', S.nhap.length === 1);
  });

  them('2.19 đăng xuất xoá mã quà của link', {}, async (t) => {
    await mo(t, '/nhanqua?ma=QTABC123');
    await t.waitForSelector('#nhanqua .gc-nhan');
    await diTrong(t, '/taikhoan');
    await t.waitForSelector('#account .acc-out');
    await t.locator('#account .acc-out').click();
    await doiUrl(t, /^\/taikhoan$/); // KH-CHAN-TRANG-3: ở lại màn Tài khoản rút gọn
    await diTrong(t, '/nhanqua');
    await t.waitForSelector('#nhanqua .gc-nhap input');
    k('2.19 sau Đăng xuất, /nhanqua ô trống', (await t.locator('#nhanqua .gc-nhap input').inputValue()) === '');
  });

  them('phiếu mục 6: POS chưa bật (404)', { qua404: true }, async (t, S) => {
    await mo(t, '/uudai/vi'); await doi(t, async () => (await t.locator('#wallet .tx-item').count()) === 2);
    await t.waitForTimeout(500);
    k('6 /gift-card 404 → Ví không có lối vào / ô nhập', !(await co(t, '#wallet .gc-vao')) && !(await co(t, '#wallet .gc-nhap')));
    await mo(t, '/uudai/thequa');
    k('6 mở thẳng /uudai/thequa → về /uudai/vi', await doiUrl(t, /^\/uudai\/vi$/), duongDan(t));
    S.qua404 = false; S.menh = [];
    await mo(t, '/uudai/vi'); await doi(t, async () => (await t.locator('#wallet .tx-item').count()) === 2); await t.waitForTimeout(500);
    k('6 menh_gia rỗng (POS đã bật, tạm không bán) → Ví VẪN có lối vào + ô nhập mã (thẻ đã trả tiền vẫn nhận / xem được)', (await co(t, '#wallet .gc-vao')) && (await co(t, '#wallet .gc-nhap input')));
    await mo(t, '/uudai/thequa'); await doiChu(t, '#giftcard', /Thẻ đã mua/); await t.waitForTimeout(300);
    k('6 menh_gia rỗng → màn Thẻ quà ở lại, không ô mệnh giá, vẫn có Thẻ đã mua', duongDan(t) === '/uudai/thequa' && !(await co(t, '#giftcard .denom-opt')) && /Thẻ đã mua/.test(await chu(t, '#giftcard')), duongDan(t));
    await mo(t, '/nhanqua?ma=ABC123'); await t.waitForSelector('#nhanqua .gc-nhap input'); await t.waitForTimeout(500);
    k('6 menh_gia rỗng → /nhanqua ở lại, ô mã điền sẵn', duongDan(t) === '/nhanqua' && (await t.locator('#nhanqua .gc-nhap input').inputValue()) === 'ABC123', duongDan(t));
  });

  them('phiếu mục 6: GET /gift-card lỗi 5xx — không chặn phần nhận', { qua5xx: true }, async (t) => {
    await mo(t, '/uudai/vi'); await doi(t, async () => (await t.locator('#wallet .tx-item').count()) === 2); await t.waitForTimeout(500);
    k('6 /gift-card 503 → Ví vẫn có ô nhập mã', await co(t, '#wallet .gc-nhap input'));
    await mo(t, '/nhanqua?ma=ABC123'); await t.waitForSelector('#nhanqua .gc-nhap input'); await t.waitForTimeout(500);
    k('6 /gift-card 503 → /nhanqua ở lại (không về Trang chủ)', duongDan(t) === '/nhanqua', duongDan(t));
  });

  // K5: mã ĐÃ BIẾT ở chế độ thẻ quà đi đúng nhánh riêng — không bị nhánh "4xx có code → khoá + về Thẻ quà" nuốt (đột biến VS-qua-loi-truoc).
  for (const [ten, st, o] of [['GIA_DA_DOI', 409, { error: 'Giá vừa đổi', code: 'GIA_DA_DOI' }], ['QUA_NHIEU_LAN', 429, { error: 'Lời POS: thử quá nhiều lần', code: 'QUA_NHIEU_LAN', thu_lai_sau_giay: 2 }], ['NGOAI_GIO', 400, { error: 'Lời POS: ngoài giờ nhận đơn', code: 'NGOAI_GIO' }]]) {
    them(`K5 thẻ quà: ${ten} đi đúng nhánh riêng`, { kich: [{ st, o }] }, async (t, S) => {
      await mo(t, '/uudai/thequa/mua?menh=2');
      await doi(t, async () => !(await nutKhoa(t)));
      await nutDat(t).click();
      const daXuLy = await doi(t, async () => S.datDon.length === 1 && (ten === 'GIA_DA_DOI' || (await chu(t, '#checkout')).includes(o.error)));
      k(`K5 ${ten} ở thẻ quà: đúng MỘT POST /don và lỗi đã hiện (kiểm khẳng định, không xanh suông)`, daXuLy, `${S.datDon.length} · ${(await chu(t, '#checkout')).slice(0, 200)}`);
      await t.waitForTimeout(300);
      const c = await chu(t, '#checkout');
      k(`K5 ${ten} ở thẻ quà → KHÔNG nút "Về Thẻ quà tặng"`, !/Về Thẻ quà tặng/.test(c), c.slice(0, 300));
      if (ten === 'GIA_DA_DOI') k('K5 GIA_DA_DOI ở thẻ quà → nút đặt mở lại (không khoá như lỗi đơn)', await doi(t, async () => !(await nutKhoa(t))));
    });
  }

  // Nhánh quà đứng TRƯỚC CHUA_CO_PIN / CACH_KHONG_KHOP: đơn quà chỉ QR — không mời đặt PIN (đột biến BV-qua-pin-truoc).
  them('thẻ quà: POS trả CHUA_CO_PIN → về Thẻ quà, KHÔNG mời đặt PIN', { kich: [{ st: 400, o: { error: 'Lời POS: chưa có PIN', code: 'CHUA_CO_PIN' } }] }, async (t, S) => {
    await mo(t, '/uudai/thequa/mua?menh=2');
    await doi(t, async () => !(await nutKhoa(t)));
    await nutDat(t).click();
    const c = (await doiChu(t, '#checkout', /Về Thẻ quà tặng/)) ? await chu(t, '#checkout') : '';
    k('thẻ quà CHUA_CO_PIN: một POST /don, có "Về Thẻ quà tặng", KHÔNG nút "Đặt mã PIN"', S.datDon.length === 1 && /Về Thẻ quà tặng/.test(c) && !/Đặt mã PIN/.test(c), c.slice(0, 300) || await chu(t, '#checkout'));
  });

  them('Thanh toán thẻ quà lấy mệnh giá MỚI + 4xx có code → về Thẻ quà', { kich: [{ st: 409, o: { error: 'Lời POS: mệnh giá tạm ngừng', code: 'MA_LA_CHUA_BIET' } }] }, async (t, S) => {
    await mo(t, '/uudai/thequa'); await doi(t, async () => (await t.locator('#giftcard .denom-opt').count()) === 2);
    S.menh = [MENH[0], { ...MENH[1], vao_tk: 230000 }];
    await t.locator('#giftcard .denom-opt').nth(1).click(); await t.locator('#giftcard .gc-mua').click();
    k('2.2 Thanh toán thẻ quà gọi GET /gift-card MỚI: "Người nhận được 230.000đ" (không số cũ 220.000đ của kho chung)', await doiChu(t, '#checkout .the-tom', /230\.000đ/), await chu(t, '#checkout .the-tom'));
    await doi(t, async () => !(await nutKhoa(t)));
    await nutDat(t).click();
    k('mục 5 ý 8: POST /don 4xx có code → lời POS + nút "Về Thẻ quà tặng", nút đặt khoá', (await doiChu(t, '#checkout', /mệnh giá tạm ngừng/)) && (await doiChu(t, '#checkout', /Về Thẻ quà tặng/)) && (await nutKhoa(t)), await chu(t, '#checkout'));
  });

  const CHUA_RO = JSON.stringify({ khoa_gui: 'K'.repeat(24), than: { mon: [QUA(2)], cach_nhan: 'tai_quan', cach_tra: 'qr', khoa_gui: 'K'.repeat(24), tong_da_xem: 200000 }, cach_tra: 'qr', luc: Date.parse('2026-12-05T20:20:00+07:00') });
  them('mục 5: đơn thẻ quà chưa rõ', { luu: { kh_don_gui: CHUA_RO } }, async (t) => {
    await mo(t, '/thanhtoan');
    k('2.18 Thanh toán đồ uống: khối "chưa rõ" hiện tên mệnh giá, chặn đặt mới', (await doiChu(t, '#checkout .bang-tien', /Thẻ 200K tặng 10%/)) && !/undefined/.test(await chu(t, '#checkout')), await chu(t, '#checkout .bang-tien'));
    await gomNd(t);
  });

  them('P5 gửi lại đơn quà chưa rõ từ Thanh toán đồ uống → POS GIFT_KM_HET_LUOT → câu danh mục, không lời POS', { luu: { kh_don_gui: CHUA_RO }, kich: [{ st: 409, o: { error: 'Lời POS', code: 'GIFT_KM_HET_LUOT' } }] }, async (t, S) => {
    await mo(t, '/thanhtoan');
    await doiChu(t, '#checkout .bang-tien', /Thẻ 200K tặng 10%/);
    await t.locator('#checkout button', { hasText: 'Gửi lại đúng đơn này' }).click();
    k('P5 gửi lại khác chế độ: đúng một POST /don, thân là ĐƠN QUÀ cũ', await doi(t, async () => S.datDon.length === 1) && bang(S.datDon[0].mon, [QUA(2)]), JSON.stringify(S.datDon));
    k('P5 gửi lại khác chế độ → câu gc.loi.GIFT_KM_HET_LUOT (không lời POS)', (await doiChu(t, '#checkout', /Thẻ khuyến mãi tháng này đã hết lượt/)) && !/Lời POS/.test(await chu(t, '#checkout')), await chu(t, '#checkout'));
    await gomNd(t);
  });

  them('hồi quy: mã hoá đơn ?ma= trên đường khác vẫn về Ưu đãi', {}, async (t) => {
    await mo(t, '/menu?ma=BILL123');
    k('1.13 (luật KH-NHAP-MA-2) /menu?ma=BILL123 → /nhapma (mã hoá đơn nhận ở màn Nhập mã)', await doiUrl(t, /^\/nhapma$/), duongDan(t));
  });

  const chay = async (ds, n) => { for (let i = 0; i < ds.length; i += n) await Promise.all(ds.slice(i, i + n).map((f) => f())); };
  await chay(CA, 4);
  k('§11 mọi data-nd trên các màn mới có trong danh mục nội dung', ndThieu.size === 0, [...ndThieu].join(', '));
  await trinh.close();
}
