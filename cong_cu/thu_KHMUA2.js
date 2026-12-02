#!/usr/bin/env node
// THỬ KH-MUA-2 — khách đặt GIAO TẬN NƠI (Ahamove) trên App (hợp đồng /api/kh v23): địa chỉ "Ahamove hiểu là", phí giao, theo dõi tài xế.
// Phần 1: hàm thuần + đọc nguồn + danh mục (chạy ở mọi nơi) · Phần 2: App thật trong Chromium 360 · 390 · 430 (máy giả của thu_KHMUA1b.js; bài này đè
// /giao/*, /gio/bao-gia, /toi, /voucher, /don/:ma). KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng).
// Chạy: node cong_cu/thu_KHMUA2.js → dòng cuối "n đạt · m hỏng".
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
const khoGia = (chan = false) => {
  const m = new Map();
  const ném = () => { if (chan) throw new Error('chặn'); };
  return { m, getItem: (x) => { ném(); return m.has(x) ? m.get(x) : null; }, setItem: (x, v) => { ném(); m.set(x, String(v)); }, removeItem: (x) => { ném(); m.delete(x); } };
};

const MA_GIAO = ['BAO_PHI_KHONG_HOP_LE', 'BAO_PHI_DA_DUNG', 'BAO_PHI_HET_HAN', 'GIAO_THIEU_NGUOI_NHAN', 'AHAMOVE_CHUA_CAI', 'NGOAI_GIO_GIAO', 'CHUA_CAI_DIEM_LAY',
  'DIA_CHI_PHAI_CHON_GOI_Y', 'GOI_Y_KHONG_CO', 'DIA_CHI_TRONG', 'QUA_KHOANG_CACH', 'AHAMOVE_PHI_0', 'AHAMOVE_LOI', 'DA_TRA_GOI_QUAN', 'CHUA_GIAO'];
const CHU_KHONG_HOAN = 'Giao không thành công do người nhận (không nghe máy, sai địa chỉ) thì quán không hoàn tiền đơn và phí giao.';
const CAI_DAT = { success: true, mo: true, dang_nhan: true, gio_nhan: '', km_toi_da: 10, goi_y: false, chu_khong_hoan: CHU_KHONG_HOAN };
const AHA = '12 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh';
const BP = (ma, them = {}) => ({ success: true, ma_bao_phi: ma, phi: 18000, km: 3.2, het_han: '2026-10-30T21:00:00', dia_chi: '12 nguyen hue q1', dia_chi_ahamove: AHA, can_xac_nhan: true, ...them });

(async () => {
  console.log('Phần 1 — hàm thuần, đọc nguồn, danh mục');
  let G = {};
  try { G = await nap('src/giaoHang.js'); } catch (e) { k('src/giaoHang.js nạp được', false, String(e.message).split('\n')[0]); }
  const D = await nap('src/datDon.js');
  const VG = await nap('src/voucherGio.js');
  const LM = await nap('src/luuMay.js');
  const IDX = await nap('src/noiDung/nd/index.js');
  const ND = await nap('src/noiDung/nd.js');
  const C = await nap('src/kiemKhop/canTuPos.js');
  const DM = Object.fromEntries(IDX.DANH_MUC.map((m) => [m.khoa, m]));

  // ── A1 ──
  await thu('A1 docCaiDat: đủ trường → { mo, dangNhan, gioNhan, kmToiDa, chuKhongHoan }', () => {
    const r = G.docCaiDat(CAI_DAT);
    return [J(r) === J({ mo: true, dangNhan: true, gioNhan: '', kmToiDa: 10, chuKhongHoan: CHU_KHONG_HOAN }), J(r)];
  });
  await thu('A1 docCaiDat: thiếu / sai / mo khác true → mo false (dang_nhan false, gio_nhan giữ chữ)', () => {
    const sai = [null, undefined, 'x', {}, { mo: 'true' }, { mo: 1 }].map((x) => G.docCaiDat(x).mo);
    const tat = G.docCaiDat({ ...CAI_DAT, dang_nhan: false, gio_nhan: ' 07:00–21:00 ', km_toi_da: 'x' });
    return [sai.every((x) => x === false) && tat.mo === true && tat.dangNhan === false && tat.gioNhan === '07:00–21:00' && tat.kmToiDa === null, J(tat)];
  });
  // ── A2 ──
  await thu('A2 ghepGhiChu: "Chi tiết: …; ghi chú" · chỉ chi tiết · chỉ ghi chú · rỗng → ""', () => {
    const a = G.ghepGhiChu(' Tầng 3, phòng 302 ', ' Gọi khi tới cổng '), b = G.ghepGhiChu('Tầng 3', ''), c = G.ghepGhiChu('', 'Gọi khi tới'), d = G.ghepGhiChu('  ', ' ');
    return [a === 'Chi tiết: Tầng 3, phòng 302; Gọi khi tới cổng' && b === 'Chi tiết: Tầng 3' && c === 'Gọi khi tới' && d === '', J([a, b, c, d])];
  });
  await thu('A2 ghepGhiChu: > 300 → cắt phần GHI CHÚ trước, giữ nguyên chi tiết; chi tiết tự nó > 300 → cắt còn 300', () => {
    const ct = 'Hẻm 12/3 tòa B', gc = 'x'.repeat(400), a = G.ghepGhiChu(ct, gc), b = G.ghepGhiChu('y'.repeat(350), 'z');
    return [a.length === 300 && a.startsWith(`Chi tiết: ${ct}; x`) && b.length === 300 && !b.includes('z'), `${a.length} ${b.length}`];
  });
  // ── A3 ──
  await thu('A3 kiemNguoiNhan: tên cắt 1–100; SĐT bỏ khoảng trắng / chấm, 0 + 8–10 số', () => {
    const ok = G.kiemNguoiNhan('  Linh ', '0909 123.456');
    const ds = [['', '0909123456', 'ten'], ['a'.repeat(101), '0909123456', 'ten'], ['Linh', '909123456', 'sdt'], ['Linh', '0123', 'sdt'], ['Linh', '012345678901', 'sdt'], ['Linh', '01234567', 'sdt'], ['Linh', '012345678', ''], ['Linh', '01234567890', ''], ['a'.repeat(100), '0909123456', '']];
    const sai = ds.filter(([t, s, l]) => G.kiemNguoiNhan(t, s).loi !== l);
    return [ok.ten === 'Linh' && ok.sdt === '0909123456' && ok.loi === '' && sai.length === 0, J(sai)];
  });
  // ── A4 ──
  await thu('A4 docBaoPhi: giữ { ma, phi, km, hetHan, diaChi, diaChiAhamove, canXacNhan }; thiếu mã / phí không phải số → null', () => {
    const b = G.docBaoPhi(BP('BP1'));
    const n = G.docBaoPhi({ ...BP('BP1'), dia_chi_ahamove: null });
    return [J(b) === J({ ma: 'BP1', phi: 18000, km: 3.2, hetHan: '2026-10-30T21:00:00', diaChi: '12 nguyen hue q1', diaChiAhamove: AHA, canXacNhan: true })
      && n.diaChiAhamove === null && G.docBaoPhi({ ...BP(''), ma_bao_phi: '' }) === null && G.docBaoPhi({ ...BP('X'), phi: '18000' }) === null && G.docBaoPhi(null) === null, J(b)];
  });
  await thu('A4 conHan: trước het_han → true, đúng / sau → false (so giờ VN, không new Date)', () => {
    const b = G.docBaoPhi(BP('BP1'));
    return [G.conHan(b, '2026-10-30T20:59:59') && !G.conHan(b, '2026-10-30T21:00:00') && !G.conHan(b, '2026-10-30T21:30:00') && !G.conHan(null, '2026-10-30T20:00:00')];
  });
  await thu('A4 duocTra: can_xac_nhan → chỉ khi xác nhận ĐÚNG mã đang có; báo phí mới (mã khác) → phải xác nhận lại; ahamove null → không bao giờ; hết hạn → không', () => {
    const b1 = G.docBaoPhi(BP('BP1')), b2 = G.docBaoPhi(BP('BP2')), bn = G.docBaoPhi({ ...BP('BP3'), dia_chi_ahamove: null }), bk = G.docBaoPhi({ ...BP('BP4'), can_xac_nhan: false });
    const bay = '2026-10-30T20:30:00';
    return [!G.duocTra(b1, null, bay) && G.duocTra(b1, 'BP1', bay) && !G.duocTra(b2, 'BP1', bay) && !G.duocTra(b1, true, bay) && !G.duocTra(bn, 'BP3', bay)
      && G.duocTra(bk, null, bay) && !G.duocTra(b1, 'BP1', '2026-10-30T21:05:00') && !G.duocTra(null, 'BP1', bay)];
  });
  // ── A5 ──
  await thu('A5 địa chỉ đã giao: khoá kh_dia_chi_giao, tối đa 3, mới nhất trước, bỏ trùng theo chữ chuẩn hoá, cùng mã đơn không ghi lại', () => {
    const kh = khoGia();
    const ghi = (d, c, ma) => G.ghiDiaChiDaGiao({ diaChi: d, chiTiet: c, ma }, kh);
    ghi('1 Lê Lợi, Q1', 'Tầng 2', 'A'); ghi('2 Hai Bà Trưng', '', 'B'); ghi('3 Pasteur', 'P5', 'C'); ghi('  1  lê lợi,  q1 ', 'Tầng 9', 'D'); ghi('4 Nam Kỳ', '', 'E');
    const ds = G.dsDiaChiDaGiao(kh);
    ghi('4 Nam Kỳ', 'đổi', 'E'); // cùng đơn → không đổi
    const ds2 = G.dsDiaChiDaGiao(kh);
    return [G.KHOA_DIA_CHI_GIAO === 'kh_dia_chi_giao' && kh.m.has('kh_dia_chi_giao') && J(ds.map((x) => x.dia_chi)) === J(['4 Nam Kỳ', '1  lê lợi,  q1', '3 Pasteur'].map((s) => s.trim())) && ds[1].chi_tiet === 'Tầng 9'
      && J(ds2) === J(ds) && !/ma_bao_phi|09\d{8}/.test(kh.m.get('kh_dia_chi_giao')), J(ds)];
  });
  await thu('A5 bỏ trùng: "1 Lê Lợi", "2 Hai Bà Trưng", " 1  lê lợi " → còn 2 dòng, bản mới nhất đứng đầu', () => {
    const kh = khoGia();
    G.ghiDiaChiDaGiao({ diaChi: '1 Lê Lợi', chiTiet: '', ma: 'A' }, kh); G.ghiDiaChiDaGiao({ diaChi: '2 Hai Bà Trưng', chiTiet: '', ma: 'B' }, kh); G.ghiDiaChiDaGiao({ diaChi: ' 1  lê lợi ', chiTiet: 'T2', ma: 'C' }, kh);
    const ds = G.dsDiaChiDaGiao(kh);
    return [ds.length === 2 && ds[0].ma === 'C' && ds[1].ma === 'B', J(ds)];
  });
  await thu('A5 (soát vòng 2) đơn mới cùng địa chỉ mà chi tiết RỖNG (tải lại trang) → GIỮ chi tiết cũ, không đè bằng rỗng', () => {
    const kh = khoGia();
    G.ghiDiaChiDaGiao({ diaChi: '1 Lê Lợi', chiTiet: 'Tầng 3', ma: 'A' }, kh); G.ghiDiaChiDaGiao({ diaChi: '1 lê lợi', chiTiet: '', ma: 'B' }, kh);
    G.ghiDiaChiDaGiao({ diaChi: '1 Lê Lợi', chiTiet: 'Tầng 5', ma: 'C' }, kh);
    const ds = G.dsDiaChiDaGiao(kh);
    return [ds.length === 1 && ds[0].chi_tiet === 'Tầng 5' && ds[0].ma === 'C' && (() => { const k2 = khoGia(); G.ghiDiaChiDaGiao({ diaChi: '1 Lê Lợi', chiTiet: 'Tầng 3', ma: 'A' }, k2); G.ghiDiaChiDaGiao({ diaChi: '1 lê lợi', chiTiet: '', ma: 'B' }, k2); return G.dsDiaChiDaGiao(k2)[0].chi_tiet === 'Tầng 3'; })(), J(ds)];
  });
  await thu('A5 kho chặn → không ném, trả false / []', () => {
    const kh = khoGia(true);
    return [G.ghiDiaChiDaGiao({ diaChi: '1 Lê Lợi', chiTiet: '', ma: 'A' }, kh) === false && J(G.dsDiaChiDaGiao(kh)) === '[]'];
  });
  await thu('A5 luuMay: Đăng xuất (xoaTatCa) xoá kh_dia_chi_giao', () => {
    const kh = khoGia(); kh.setItem('kh_dia_chi_giao', '[]'); LM.xoaTatCa(kh);
    return [!kh.m.has('kh_dia_chi_giao')];
  });
  await thu('A5 luuMay: người đăng nhập sau KHÁC khách → xoá kh_dia_chi_giao', () => {
    const kh = khoGia(); LM.ghiChu('0909000111', kh); kh.setItem('kh_dia_chi_giao', '[{"dia_chi":"x"}]'); LM.doiKhach('0909000222', kh);
    return [!kh.m.has('kh_dia_chi_giao')];
  });
  // ── A6 ──
  await thu('A6 buocGiao: 9 mã → bước (0…4) + khoá chữ gh.td.<mã> có trong danh mục; lạ → hien -1, khoá rỗng, giữ nguyên mã', () => {
    const MA = ['cho_tra', 'cho_quan_nhan', 'dang_pha', 'tim_tai_xe', 'co_tai_xe', 'dang_giao', 'da_giao', 'giao_loi', 'da_huy'];
    const sai = MA.filter((m) => { const b = G.buocGiao(m); return !b || b.k !== `gh.td.${m}` || !DM[b.k] || !Number.isInteger(b.hien); });
    const la = G.buocGiao('bay_len_troi');
    return [sai.length === 0 && G.buocGiao('cho_tra').hien === 0 && G.buocGiao('dang_giao').hien === 3 && G.buocGiao('da_giao').hien === 4 && G.buocGiao('da_giao').xong === true
      && la.hien === -1 && la.k === '' && la.ma === 'bay_len_troi', J(sai)];
  });
  await thu('A6/C2 buocTienTrinh(tt, { giao }) vẽ 5 bước giao theo giao.trang_thai; mã giao lạ → theo tien_trinh, không vỡ', () => {
    const a = D.buocTienTrinh('xong', { giao: 'co_tai_xe' }), b = D.buocTienTrinh('dang_lam', { giao: 'da_giao' }), c = D.buocTienTrinh('dang_lam', { giao: 'la' }), d = D.buocTienTrinh('da_huy', { giao: 'da_huy' });
    return [J(a.ds.map((x) => x.ma)) === J(['cho_tra', 'da_tra', 'dang_lam', 'dang_giao', 'da_giao']) && a.hien === 3 && b.hien === 4 && b.xongBuocHien && c.ds.length === 4 && c.hien === 2 && d.ds.length === 1, J([a.hien, b.hien, c.hien])];
  });
  await thu('C1 docGiao / docDon: giao null (tại quầy) → null; có → { trangThai, diaChi, phi, taiXe { ten, sdt, bienSo } | null, capNhatLuc }', () => {
    const g = { trang_thai: 'co_tai_xe', dia_chi: AHA, phi: 18000, tai_xe: { ten: 'Anh Tuấn', sdt: '0901234567', bien_so: '59X1-123.45' }, cap_nhat_luc: '2026-10-30T20:40:00' };
    const d = D.docDon({ don: { ma: 'TQD9', tien_trinh: 'dang_lam', mon: [], giao: g } }), q = D.docDon({ don: { ma: 'TQD8', tien_trinh: 'xong', mon: [], giao: null } });
    return [J(d.giao) === J({ trangThai: 'co_tai_xe', diaChi: AHA, phi: 18000, taiXe: { ten: 'Anh Tuấn', sdt: '0901234567', bienSo: '59X1-123.45' }, capNhatLuc: '2026-10-30T20:40:00' })
      && q.giao === null && G.docGiao({ trang_thai: 'tim_tai_xe', tai_xe: null }).taiXe === null, J(d.giao)];
  });
  await thu('C2 ketThucGiao: da_giao / giao_loi / da_huy kết thúc; tim_tai_xe, dang_giao chưa', () => [['da_giao', 'giao_loi', 'da_huy'].every(G.ketThucGiao) && !['tim_tai_xe', 'dang_giao', 'cho_tra'].some(G.ketThucGiao)]);
  // ── B4 / B6 thân ──
  const GIO1 = [{ ma: 'TLB', so_luong: 2, ghi_chu: 'ít ngọt' }];
  const GIAO = { ma_bao_phi: 'BP1', ten: 'Linh', sdt: '0909123456', ghi_chu: 'Chi tiết: Tầng 3' };
  await thu('B4 thanBaoGia có giao → cach_nhan "giao" + giao { ma_bao_phi, ten, sdt, ghi_chu }; KHÔNG trường tiền / phí', () => {
    const t = D.thanBaoGia(GIO1, { maGiam: '', vouchers: ['SHIP10'], giao: GIAO });
    return [t.cach_nhan === 'giao' && J(t.giao) === J(GIAO) && J(t.vouchers) === '["SHIP10"]' && !/"(phi|phi_giao|km|gia|tong|tam_tinh)"/.test(J(t)), J(t)];
  });
  await thu('B4 K5 thanBaoGia không giao → y như cũ (tai_quan, không khối giao)', () => {
    const t = D.thanBaoGia(GIO1, { maGiam: 'GIAM10' });
    return [J(t) === J({ mon: [{ ma: 'TLB', so_luong: 2, ghi_chu: 'ít ngọt' }], ma_giam: 'GIAM10', cach_nhan: 'tai_quan' }), J(t)];
  });
  await thu('B6 thanDatDon giữ khối giao, cach_tra / khoa_gui / tong_da_xem; không số phí', () => {
    const t = D.thanDatDon(GIO1, { giao: GIAO }, { cachTra: 'qr', khoaGui: 'k'.repeat(20), tongDaXem: 117000 });
    return [t.cach_nhan === 'giao' && J(t.giao) === J(GIAO) && t.tong_da_xem === 117000 && !('pin' in t) && !/"(phi|phi_giao)"/.test(J(t)), J(t)];
  });
  await thu('Cấm: bản ghi lần gửi (kh_don_gui) trên kho KHÔNG có ma_bao_phi / SĐT người nhận / chi tiết địa chỉ; trong trang vẫn đọc được thân + chi tiết', () => {
    const kh = khoGia();
    const than = D.thanDatDon(GIO1, { giao: { ...GIAO, sdt: '0911222333' } }, { cachTra: 'qr', khoaGui: 'G'.repeat(20), tongDaXem: 117000 });
    D.ghiGuiDo({ ...D.banGhiGui(than), chi_tiet: 'Tầng 3' }, kh);
    const tho = kh.m.get('kh_don_gui') || '';
    const doc = D.docGuiDo(kh);
    D.ghiGuiDo(null, kh);
    return [!!tho && !/BP1|0911222333|ma_bao_phi|Tầng 3/.test(tho) && !!doc && doc.than.giao && doc.than.giao.ma_bao_phi === 'BP1' && doc.chi_tiet === 'Tầng 3' && D.canGuiLai(doc), tho];
  });
  await thu('B4 voucherGio.dsGui: giao → GIỮ voucher ship; không giao → bỏ như cũ (vẫn mờ ở tại quầy)', () => {
    const vi = [{ code: 'SHIP10', kieu: 'ship_tien', giam_ship: 10000, expires_at: '2026-12-31T00:00:00' }, { code: 'GIAM5', kieu: 'tien', expires_at: '2026-12-01T00:00:00' }];
    return [J(VG.dsGui(vi, VG.CHON_RONG, { giao: true })) === J(['GIAM5', 'SHIP10']) && J(VG.dsGui(vi, VG.CHON_RONG)) === J(['GIAM5']), J(VG.dsGui(vi, VG.CHON_RONG, { giao: true }))];
  });
  await thu('B7 viecLoiGiao: mã → việc App làm thêm', () => {
    const mong = { AHAMOVE_CHUA_CAI: 'quay', CHUA_CAI_DIEM_LAY: 'quay', QUA_KHOANG_CACH: 'quay', DIA_CHI_PHAI_CHON_GOI_Y: 'quay', GOI_Y_KHONG_CO: 'quay', NGOAI_GIO_GIAO: 'caiDat',
      DIA_CHI_TRONG: 'diaChi', AHAMOVE_PHI_0: 'tinhLai', AHAMOVE_LOI: 'tinhLai', QUA_NHIEU_LAN: 'cho', BAO_PHI_KHONG_HOP_LE: 'boBaoPhi', BAO_PHI_HET_HAN: 'boBaoPhi', BAO_PHI_DA_DUNG: 'boBaoPhi',
      GIAO_THIEU_NGUOI_NHAN: 'nguoiNhan', GIA_DA_DOI: '', HET_HANG: '' };
    const sai = Object.entries(mong).filter(([m, v]) => G.viecLoiGiao(m) !== v);
    return [sai.length === 0, J(sai)];
  });

  // ── D: gọi POS, tĩnh ──
  const api = boChuThich(docTho('src/api.js'));
  k('D1 api.js: layCaiDatGiao = GET /giao/cai-dat, baoPhiGiao = POST /giao/bao-phi — qua goi', /export const layCaiDatGiao = \(\) => goi\('GET', '\/giao\/cai-dat'\)/.test(api) && /export const baoPhiGiao = \(than\) => goi\('POST', '\/giao\/bao-phi', than\)/.test(api));
  k("D1 '/giao/cai-dat' là cửa công khai (không gửi token)", /CUA_CONG_KHAI = \[[^\]]*'\/giao\/cai-dat'/.test(api));
  k('D1 K1b: api.js vẫn đúng 2 chỗ fetch(; không fetch ở tệp mới', (api.match(/fetch\(/g) || []).length === 2 && !/fetch\(/.test(docTho('src/giaoHang.js') + docTho('src/components/KhoiGiao.jsx')));
  const tatCaSrc = ['src/giaoHang.js', 'src/components/KhoiGiao.jsx', 'src/pages/ThanhToan.jsx', 'src/pages/TheoDoiDon.jsx', 'src/api.js', 'src/datDon.js'].map(docTho).join('\n');
  k('Cấm: không gọi /giao/dia-chi, không gửi ma_goi_y, không trả khi nhận / hẹn giờ; toạ độ / bản đồ KHÔNG ở 6 tệp này (KH-MUA-3: chỉ ở src/diaChiGiao.js — thu_KHMUA3)', !/giao\/dia-chi|ma_goi_y|toa_do|\blat\b|\blng\b|tra_khi_nhan|\bcod\b|hen_gio/i.test(boChuThich(tatCaSrc)) && tatCaSrc.length > 2000);
  const cua = (c) => C.CAN_TU_POS.filter((m) => m.cua === c);
  k('D2 canTuPos: GET /giao/cai-dat (token false) + POST /giao/bao-phi co:true; không còn dòng POST /gio/phi-giao', cua('GET /giao/cai-dat').some((m) => m.co && m.token === false) && cua('POST /giao/bao-phi').some((m) => m.co) && cua('POST /gio/phi-giao').length === 0);
  k('D2 canTuPos: /gio/bao-gia + /don khối giao, /don, /don/:ma trường giao co:true', cua('POST /gio/bao-gia').some((m) => m.viec_pos === 'KH-MUA-2' && m.co) && cua('POST /don').some((m) => m.viec_pos === 'KH-MUA-2' && m.co)
    && cua('GET /don/:ma').some((m) => m.co && m.truong.includes('don.giao')) && cua('GET /don').some((m) => m.co && m.truong.includes('data[].giao')));
  k("D2 trang /kiemkhop có hàm gọi 'GET /giao/cai-dat'", /'GET \/giao\/cai-dat': layCaiDatGiao/.test(docTho('src/pages/KiemKhop.jsx')));
  const DD = docTho('src/dinhDang.js');
  const ldp = (/LOI_DU_PHONG = \[([^\]]*)\]/.exec(DD) || [])[1] || '';
  const thieuMa = MA_GIAO.filter((m) => !ldp.includes(`'${m}'`) || !DM[`loi.${m}`] || DM[`loi.${m}`].khoaBoi);
  k('D3/B7 LOI_DU_PHONG + danh mục loi.<mã> sửa được cho 13 mã giao + DA_TRA_GOI_QUAN + CHUA_GIAO (giữ cho App cũ)', thieuMa.length === 0, thieuMa.join(','));

  // ── E: danh mục, CSS ──
  const KHOA_MOI = ['gh.nhan.km', 'gh.nhan.phu', 'gh.nhan.gio', 'gh.nhan.ngung', 'gh.tieuDe', 'gh.diaChi', 'gh.diaChi.goiY', 'gh.diaChi.ngan', 'gh.chiTiet', 'gh.nguoi', 'gh.ten.goiY', 'gh.sdt.goiY',
    'gh.ten.loi', 'gh.sdt.loi', 'gh.ghiChu', 'gh.ghiChu.goiY', 'gh.tinh', 'gh.dangTinh', 'gh.hieu', 'gh.dung', 'gh.sua', 'gh.chuaNhan', 'gh.phi', 'gh.phi.phu', 'gh.doi', 'gh.hetHan', 'gh.tinhLai',
    'gh.veQuay', 'gh.choGiay', 'gh.luuY', 'gh.tien.phi', 'gh.gc.chiTiet', 'gh.td.capNhat', 'gh.td.capNhatTron', 'gh.td.xe', 'gh.td.goi', 'gh.td.lienHe', 'gh.td.daTra', 'gh.ct.giao', 'gh.ct.phi', 'gh.td.phi', 'hien.gh.chip', 'hien.gh.td'];
  const thieu = KHOA_MOI.filter((x) => !DM[x] || DM[x].khoaBoi);
  k('E1 mọi chữ mới là mục SỬA ĐƯỢC của danh mục (gh.*)', thieu.length === 0, thieu.join(', '));
  k('E1 mục khoá gh.pos (phí, km, địa chỉ Ahamove, tài xế, câu không hoàn) chỉ đường POS', !!DM['gh.pos'] && DM['gh.pos'].khoaBoi === 'pos' && /POS/.test(DM['gh.pos'].chiDuong || ''));
  k('E1 "Sắp có" đã bỏ (giao đã mở); không chữ "miễn phí giao từ", "GHN", "nợ" trong mục gh.*', !IDX.DANH_MUC.some((m) => /Sắp có/.test(String(m.macDinh || ''))) && !IDX.DANH_MUC.filter((m) => /^gh\./.test(m.khoa)).some((m) => /miễn phí giao từ|GHN|\bnợ\b/i.test(String(m.macDinh || ''))));
  k('E1 tệp danh mục giaoHang.js đăng ký ở index.js', /from '\.\/giaoHang\.js'/.test(docTho('src/noiDung/nd/index.js')));
  k('E1 kiemDanhMuc sạch', ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 3).join(' | '));
  const css = docTho('src/giaoDien/giao_hang.css'), demo = docTho('thiet_ke/app_kh_demo.html').replace(/data:[^"')\s]{100,}/g, '');
  const demoMau = docMau(demo), la = [...docMau(css)].filter((c) => !demoMau.has(c));
  k('E2 giao_hang.css có, 0 màu ngoài demo (thuật toán K9), nhập ở main.jsx', css.length > 300 && la.length === 0 && /import '\.\/giaoDien\/giao_hang\.css'/.test(docTho('src/main.jsx')), la.join(' · '));
  const lop = [...boChuThich(css).matchAll(/(?<![\w-])\.([a-z][\w-]*)/g)].map((m) => m[1]);
  const nho = [...boChuThich(css).matchAll(/min-height:\s*(\d+)px/g)].map((m) => +m[1]).filter((x) => x < 44);
  k('E2 (soát vòng 2) mọi min-height trong giao_hang.css ≥ 44px (nút chạm — CHECKLIST C2); .gh-chip/.gh-goi/.gh-dung/.gh-sua/.gh-doi/.gh-ve-quay có min-height', nho.length === 0
    && ['gh-chip', 'gh-goi', 'gh-dung', 'gh-sua', 'gh-doi', 'gh-ve-quay'].every((c) => new RegExp(`\\.${c}[^{]*\\{[^}]*min-height:\\s*44px`).test(boChuThich(css)) || new RegExp(`\\.${c}\\b[^{]*,[^{]*\\{[^}]*min-height:\\s*44px`).test(boChuThich(css))), nho.join(','));
  k('E2 lớp mới trong giao_hang.css đều mang tiền tố gh-', lop.length > 5 && lop.every((x) => x.startsWith('gh-') || ['mode-opt', 'mode-row', 'pf-row', 'btn-disabled', 'active', 'card', 'ico'].includes(x)), lop.filter((x) => !x.startsWith('gh-')).join(','));
  k('B5 ThanhToan: hộp lưu ý (chu_khong_hoan) dựng TRƯỚC nút đặt trong mã nguồn', (() => { const s = docTho('src/pages/ThanhToan.jsx'); const a = s.indexOf('gh-luu-y'), b = s.indexOf('checkout-btn nut-dat'); return a > 0 && a < b; })());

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

async function trinhDuyet(pw) {
  const { dungMay } = require('./thu_KHMUA1b.js');
  const { may, mo, chu, doi, doiChu, nut, nutKhoa, sanSang, bam, tranNgang, chup, loiPos } = await dungMay(pw, k);
  const CA = [];
  const json = (r, st, o) => r.fulfill({ status: st, contentType: 'application/json', body: J(o) }).catch(() => {});
  // Đè POS giả (đăng ký sau → xử lý trước). S.giao = log riêng các lần gọi đè.
  const datDe = async ({ ctx, S }) => {
    S.log = [];
    const ghi = (r) => { const q = r.request(); let than = null; try { than = JSON.parse(q.postData()); } catch { /* */ } S.log.push({ pt: q.method(), duong: new URL(q.url()).pathname.slice(7), than }); return than; };
    await ctx.route(/\/api\/kh\/giao\/cai-dat$/, (r) => { ghi(r); return S.caiDat === 404 ? json(r, 404, { error: 'Không thấy', code: 'KHONG_THAY' }) : json(r, 200, S.caiDat || CAI_DAT); });
    await ctx.route(/\/api\/kh\/giao\/dia-chi/, (r) => { ghi(r); return json(r, 200, { success: true, goi_y: true, data: [] }); });
    await ctx.route(/\/api\/kh\/giao\/bao-phi$/, (r) => {
      ghi(r); S.soBp = (S.soBp || 0) + 1;
      const x = (S.bpLoi || []).shift();
      if (x) return json(r, x.st, x.o);
      return json(r, 200, S.bp ? S.bp(S.soBp) : BP(`BP${S.soBp}`));
    });
    await ctx.route(/\/api\/kh\/gio\/bao-gia$/, (r) => {
      const than = ghi(r);
      const x = (S.bgLoi || []).shift();
      if (x) return json(r, x.st, x.o);
      const giao = than && than.cach_nhan === 'giao';
      const ship = giao && (than.vouchers || []).includes('SHIP10');
      return json(r, 200, { success: true, dong: [{ ma: 'TLB', so_luong: 2, don_gia: 30000, thanh_tien: 60000 }, { ma: 'CFM', so_luong: 1, don_gia: 39000, thanh_tien: 39000 }], tam_tinh: 99000,
        giam: ship ? [{ loai: 'voucher_ship', so_tien: 10000, ma: 'SHIP10' }] : [], phi_giao: giao ? 18000 : 0, tong: giao ? (ship ? 107000 : 117000) : 99000, ma_giam_loi: null, voucher_loi: [] });
    });
    await ctx.route(/\/api\/kh\/don$/, async (r) => {
      if (r.request().method() !== 'POST') return r.fallback();
      const than = ghi(r);
      S.bg = { ...S.bg, tong: than && than.cach_nhan === 'giao' ? (than.vouchers || []).includes('SHIP10') ? 107000 : 117000 : 99000 };
      return r.fallback();
    });
    await ctx.route(/\/api\/kh\/toi$/, (r) => json(r, 200, { success: true, khach: { sdt: '0909123456', ten: 'Linh', ngay_tao: '2026-10-30T08:00:00', xung_ho: 'chi', dia_chi: S.diaChiHoSo === undefined ? '12 nguyen hue q1' : S.diaChiHoSo, qr: 'QR', hang: null, so_du_vi: 0 } }));
    await ctx.route(/\/api\/kh\/voucher/, (r) => json(r, 200, { success: true, data: S.vi || [], ma_khach_moi: [] }));
    if (S.donGiao) {
      await ctx.route(new RegExp(`/api/kh/don/${S.donGiao.ma}$`), (r) => { ghi(r); return json(r, 200, { success: true, don: S.donGiao }); });
      await ctx.route(new RegExp(`/api/kh/don/${S.donGiao.ma}/huy$`), (r) => { ghi(r); S.donGiao.tien_trinh = 'da_huy'; return json(r, 200, { success: true, ma_don: S.donGiao.ma, tien_trinh: 'da_huy' }); });
      await ctx.route(/\/api\/kh\/don\?trang=/, (r) => json(r, 200, { success: true, trang: 1, con_nua: false, data: [S.donGiao] }));
    }
  };
  const goLoi = (f) => async (a) => { try { return await f(a); } catch (e) { if (process.env.IN_LOI) console.log(String(e.message).slice(0, 600)); throw e; } };
  const them = (ten, opt, f0) => { const f = goLoi(f0); if (!process.env.CHI_CA || ten.includes(process.env.CHI_CA)) CA.push(() => may(ten, opt, async (a) => { const t0 = Date.now(); a.t.once('close', () => { if (process.env.IN_LOI) console.log(`  ⏱ ${ten} ${Date.now() - t0} ms`); }); if (process.env.IN_LOI) a.t.on('pageerror', (e) => console.log(e.stack)); await datDe(a); return f(a); })); };
  const dem = (S, duong, pt = 'POST') => S.log.filter((x) => x.duong === duong && x.pt === pt);
  const giaoOpt = (t) => t.locator('#checkout .mode-opt', { hasText: 'Giao tận nơi' });
  const moTT = async (t) => { await mo(t, '/thanhtoan'); await doi(t, async () => (await t.locator('#checkout .mode-opt').count()) >= 1 && ((await t.locator('#checkout .the-vi').count()) === 0 || !/Đang/.test(await chu(t, '#checkout .the-vi .s')))); await t.waitForTimeout(150); };
  const chonGiao = async (t) => { await doi(t, async () => (await giaoOpt(t).count()) === 1); await giaoOpt(t).click(); await doi(t, async () => (await t.locator('.gh-khoi').count()) === 1); };
  const tinhPhi = async (t) => { await t.locator('.gh-tinh').click(); await doi(t, async () => (await t.locator('.gh-hieu, .gh-phi, .gh-loi').count()) > 0); };
  const tien = (t) => chu(t, '#checkout .card.bang-tien');

  for (const rong of [360, 390, 430]) {
    them(`luong-chinh-${rong}`, { rong, S0: { vi: [], treDon: 1500 } }, async ({ t, S }) => { // POST /don trả chậm: màn còn mở khi đang gửi (bắt hỏi lại báo giá giữa chừng)
      await moTT(t);
      k(`B1 [${rong}] mở Thanh toán → GET /giao/cai-dat đúng 1 lần, không token`, dem(S, '/giao/cai-dat', 'GET').length === 1);
      k(`B1 [${rong}] mặc định "Lấy tại quầy", chưa có khối giao`, /Lấy tại quầy/.test(await chu(t, '#checkout .mode-opt.active')) && (await t.locator('.gh-khoi').count()) === 0);
      k(`B1 [${rong}] nút giao ghi "Ahamove · trong 10 km"`, /Ahamove · trong 10 km/.test(await giaoOpt(t).innerText()));
      await chonGiao(t);
      k(`B2 [${rong}] ô địa chỉ điền sẵn địa chỉ hồ sơ; người nhận = tên + SĐT khách`, (await t.locator('.gh-dia-chi').inputValue()) === '12 nguyen hue q1' && (await t.locator('.gh-ten').inputValue()) === 'Linh' && (await t.locator('.gh-sdt').inputValue()) === '0909123456');
      k(`B2 [${rong}] (KH-MUA-3: ô đường) chữ mờ "VD: 12 ngõ 74/3 Trường Chinh"; chưa có chip (chưa giao đơn nào)`, (await t.locator('.gh-dia-chi').getAttribute('placeholder')) === 'VD: 12 ngõ 74/3 Trường Chinh' && (await t.locator('.gh-chip').count()) === 0);
      k(`B3 [${rong}] chưa tính phí → nút trả khoá, chưa hỏi báo giá giao`, await nutKhoa(t) && dem(S, '/gio/bao-gia').filter((x) => x.than.cach_nhan === 'giao').length === 0);
      await t.locator('.gh-chi-tiet').fill('Tầng 3, phòng 302');
      await t.locator('.gh-ghi-chu').fill('Gọi khi tới cổng');
      await tinhPhi(t);
      const bp = dem(S, '/giao/bao-phi');
      k(`B3 [${rong}] Tính phí → POST /giao/bao-phi { dia_chi } (không ma_goi_y)`, bp.length === 1 && J(bp[0].than) === J({ dia_chi: '12 nguyen hue q1, Hà Nội' }), J(bp));
      k(`4a [${rong}] hộp "Ahamove hiểu là" + địa chỉ Ahamove + nút "Đúng địa chỉ này" / "Sửa lại"`, /Ahamove hiểu là/.test(await chu(t, '.gh-hieu')) && (await chu(t, '.gh-hieu')).includes(AHA) && (await t.locator('.gh-dung').count()) === 1 && (await t.locator('.gh-sua').count()) === 1);
      k(`B3 [${rong}] hộp phí "Phí giao 18.000đ" · "3,2 km · giữ giá tới 21:00"`, /Phí giao 18\.000đ/.test(await chu(t, '.gh-phi')) && /3,2 km · giữ giá tới 21:00/.test(await chu(t, '.gh-phi')), await chu(t, '.gh-phi'));
      await t.waitForTimeout(800);
      k(`4a [${rong}] CHƯA bấm "Đúng địa chỉ này" → nút trả khoá, chưa báo giá giao`, await nutKhoa(t) && dem(S, '/gio/bao-gia').filter((x) => x.than.cach_nhan === 'giao').length === 0);
      await chup(t, `giao-hieu_${rong}`);
      await t.locator('.gh-dung').click();
      k(`4a [${rong}] bấm Đúng → nút trả mở (Thanh toán qua QR 117.000đ)`, await sanSang(t) && /117\.000đ/.test(await nut(t).innerText()));
      const bg = dem(S, '/gio/bao-gia').filter((x) => x.than.cach_nhan === 'giao');
      const tb = bg[bg.length - 1] && bg[bg.length - 1].than;
      k(`B4 [${rong}] thân báo giá: cach_nhan giao, giao { ma_bao_phi BP1, ten, sdt, ghi_chu "Chi tiết: …; …" }, không số phí`, !!tb && J(tb.giao) === J({ ma_bao_phi: 'BP1', ten: 'Linh', sdt: '0909123456', ghi_chu: 'Chi tiết: Tầng 3, phòng 302; Gọi khi tới cổng' }) && !/"(phi|phi_giao|km)"/.test(J(tb)), J(tb));
      const tt = await tien(t);
      k(`B4 [${rong}] bảng tiền: "Phí giao Ahamove (3,2 km)" 18.000đ, tổng 117.000đ (số POS)`, /Phí giao Ahamove \(3,2 km\)/.test(tt) && /18\.000đ/.test(tt) && /117\.000đ/.test(tt), tt);
      k(`B5 [${rong}] hộp "Lưu ý giao hàng" + nguyên chu_khong_hoan nằm NGAY TRÊN nút trả`, (await chu(t, '.gh-luu-y')).includes(CHU_KHONG_HOAN) && await t.evaluate(() => { const a = document.querySelector('.gh-luu-y'), b = document.querySelector('#checkout .nut-dat'); return !!a && !!b && a.nextElementSibling === b; }));
      k(`B5 [${rong}] không có "trả khi nhận"`, !/khi nhận hàng|trả khi nhận|COD/i.test(await chu(t, '#checkout')));
      k(`E1 [${rong}] khối giao có data-nd (sửa được ở /admin)`, (await t.locator('.gh-khoi [data-nd]').count()) >= 8);
      k(`F1 [${rong}] không tràn ngang`, !(await tranNgang(t)));
      await chup(t, `giao-phi_${rong}`);
      const truoc = dem(S, '/gio/bao-gia').length;
      await nut(t).dblclick();
      await doi(t, async () => /\/don\/TQD/.test(t.url()), 8000);
      const don = dem(S, '/don');
      k(`B6 [${rong}] bấm đúp → đúng 1 POST /don; không hỏi lại báo giá giữa hai lần bấm`, don.length === 1 && dem(S, '/gio/bao-gia').length === truoc, `${don.length} ${dem(S, '/gio/bao-gia').length - truoc}`);
      const td = don[0] && don[0].than;
      k(`B6 [${rong}] thân POST /don: cach_nhan giao, cùng khối giao, cach_tra qr, khoa_gui, tong_da_xem 117000, KHÔNG số phí`, !!td && td.cach_nhan === 'giao' && J(td.giao) === J(tb.giao) && td.cach_tra === 'qr' && td.tong_da_xem === 117000 && /^[A-Za-z0-9-]{16,64}$/.test(td.khoa_gui) && !/"(phi|phi_giao)"/.test(J(td)), J(td));
      const luu = await t.evaluate(() => JSON.stringify({ ...localStorage }));
      k(`Cấm [${rong}] localStorage không có ma_bao_phi / BP1`, !/ma_bao_phi|\\"BP1\\"/.test(luu));
      if (rong === 390) { // soát vòng 2: đơn vừa đặt trên máy này giao xong (cùng trang) → nhớ địa chỉ + CHI TIẾT đã gửi
        const ma = /\/don\/(TQD\d+)/.exec(t.url())[1];
        S.donGiao = { ma, so_hd: ma, ngay: '2026-10-30T20:31:00', tong: 117000, da_tra: 117000, trang_thai: null, thanh_toan: null, tien_trinh: 'dang_lam', qr: null, tien_ve_cho_doi_soat: false, mon: [], cach_tra: 'qr', giu_vi: 0, con_lai: 117000, cach_nhan: 'giao',
          giao: { trang_thai: 'da_giao', dia_chi: AHA, phi: 18000, tai_xe: null, cap_nhat_luc: '2026-10-30T21:00:00' } };
        await t.route(new RegExp(`/api/kh/don/${ma}$`), (r) => json(r, 200, { success: true, don: S.donGiao }));
        await t.evaluate(() => { history.pushState({}, '', '/trangchu'); dispatchEvent(new PopStateEvent('popstate')); });
        await t.evaluate((m) => { history.pushState({}, '', `/don/${m}`); dispatchEvent(new PopStateEvent('popstate')); }, ma);
        const ds = await doi(t, async () => /Tầng 3, phòng 302/.test(await t.evaluate(() => localStorage.getItem('kh_dia_chi_giao') || '')));
        k('A5 đơn đặt trên máy này giao xong → kh_dia_chi_giao có địa chỉ + chi tiết đã gửi ("Tầng 3, phòng 302")', ds, await t.evaluate(() => localStorage.getItem('kh_dia_chi_giao')));
      }
    });
  }

  them('sua-sau-khi-dung', { S0: { vi: [] } }, async ({ t, S }) => {
    await moTT(t); await chonGiao(t); await tinhPhi(t);
    await t.locator('.gh-dung').click(); await sanSang(t);
    await t.locator('.gh-dia-chi').fill('12 nguyen hue quan 1');
    await t.waitForTimeout(700);
    k('B3 bấm Đúng rồi sửa chữ địa chỉ → bỏ báo phí: nút trả khoá, lại có nút Tính phí', await nutKhoa(t) && (await t.locator('.gh-tinh').count()) === 1 && (await t.locator('.gh-phi').count()) === 0);
    await tinhPhi(t);
    k('A4 báo phí MỚI (BP2) → phải xác nhận lại (nút khoá, hộp Ahamove hiểu là hiện lại)', await nutKhoa(t) && (await t.locator('.gh-dung').count()) === 1);
    await t.locator('.gh-dung').click(); await sanSang(t);
    await t.locator('.gh-ten').fill('Linh Phạm'); await t.waitForTimeout(700);
    k('B3 đổi người nhận → bỏ báo phí', await nutKhoa(t) && (await t.locator('.gh-tinh').count()) === 1);
    await tinhPhi(t); await t.locator('.gh-dung').click(); await sanSang(t);
    await t.locator('.gh-doi').click(); await t.waitForTimeout(300);
    k('B3 "Đổi địa chỉ" → bỏ báo phí, khoá nút', await nutKhoa(t) && (await t.locator('.gh-tinh').count()) === 1);
    await tinhPhi(t); await t.locator('.gh-sua').click(); await t.waitForTimeout(300);
    k('4a "Sửa lại" → bỏ báo phí, không trả được', await nutKhoa(t) && (await t.locator('.gh-tinh').count()) === 1);
    await t.locator('.gh-sdt').fill('12345'); await tinhPhi(t); await t.locator('.gh-dung').click(); await t.waitForTimeout(800);
    k('A3 SĐT người nhận sai → báo dưới ô, không báo giá giao, nút khoá', /Số điện thoại người nhận chưa đúng/.test(await chu(t, '.gh-khoi')) && await nutKhoa(t) && !dem(S, '/gio/bao-gia').some((x) => x.than.giao && x.than.giao.sdt === '12345'));
    await t.locator('.gh-dia-chi').fill('ab'); await t.locator('.gh-sdt').fill('0909123456'); await t.locator('.gh-tinh').click(); await t.waitForTimeout(300);
    k('B2 (KH-MUA-3) ô đường < 3 ký tự → câu sửa ô, không gọi bao-phi', /Nhập số nhà, tên đường \(ít nhất 3 ký tự\)/.test(await chu(t, '.gh-khoi')) && !dem(S, '/giao/bao-phi').some((x) => /^ab,/.test(x.than.dia_chi)));
    await giaoOpt(t).locator('xpath=..').locator('.mode-opt', { hasText: 'Lấy tại quầy' }).click(); await sanSang(t);
    const cuoi = dem(S, '/gio/bao-gia').pop();
    k('K5 chuyển lại "Lấy tại quầy" → báo giá tai_quan, không khối giao, trả được 99.000đ', cuoi && cuoi.than.cach_nhan === 'tai_quan' && !('giao' in cuoi.than) && /99\.000đ/.test(await nut(t).innerText()) && (await t.locator('.gh-luu-y').count()) === 0);
  });

  them('khong-nhan-ra', { S0: { vi: [], bp: () => BP('BPN', { dia_chi_ahamove: null }) } }, async ({ t }) => {
    await moTT(t); await chonGiao(t); await tinhPhi(t); await t.waitForTimeout(600);
    k('4a dia_chi_ahamove null → câu "Ahamove chưa nhận ra địa chỉ", không nút Đúng, không hộp phí, không trả được', /Ahamove chưa nhận ra địa chỉ/.test(await chu(t, '.gh-khoi')) && (await t.locator('.gh-dung').count()) === 0 && (await t.locator('.gh-phi').count()) === 0 && await nutKhoa(t));
  });

  them('het-han', { S0: { vi: [], bp: (n) => BP(`BP${n}`, { het_han: n === 1 ? '2026-10-30T20:29:00' : '2026-10-30T21:00:00' }) } }, async ({ t }) => {
    await moTT(t); await chonGiao(t); await tinhPhi(t); await t.waitForTimeout(1500);
    k('B3 báo phí hết hạn (theo giờ POS) → "Giá giao đã hết hạn, bấm Tính phí lại", có nút Tính phí, nút trả khoá', /Giá giao đã hết hạn, bấm Tính phí lại/.test(await chu(t, '.gh-khoi')) && (await t.locator('.gh-tinh').count()) === 1 && await nutKhoa(t));
    await tinhPhi(t); await t.locator('.gh-dung').click();
    k('B3 Tính phí lại → trả được', await sanSang(t));
  });

  them('het-han-luc-bam', { S0: { vi: [], bp: () => BP('BPH', { het_han: '2026-10-30T20:31:00' }) } }, async ({ t, S, ctx }) => {
    await moTT(t); await chonGiao(t); await tinhPhi(t); await t.locator('.gh-dung').click(); await sanSang(t);
    await ctx.clock.setSystemTime(new Date('2026-10-30T20:31:30+07:00')); // đổi giờ KHÔNG chạy đồng hồ đếm → bấm trước nhịp kiểm 1 giây
    await nut(t).dispatchEvent('click'); await t.waitForTimeout(800); // KH-MUA-3: khối Giao đến dài hơn — bấm theo toạ độ (force) rơi vào thanh điều hướng dưới
    k('B3 hết hạn đúng lúc bấm trả → KHÔNG POST /don, bảo Tính phí lại', dem(S, '/don').length === 0 && /Giá giao đã hết hạn/.test(await chu(t, '.gh-khoi')));
  });

  them('goi-y-true', { S0: { vi: [], caiDat: { ...CAI_DAT, goi_y: true } } }, async ({ t, S }) => {
    await moTT(t); await chonGiao(t); await t.locator('.gh-dia-chi').fill('12 nguyen hue q1 ben nghe'); await t.waitForTimeout(800);
    await tinhPhi(t); await t.locator('.gh-dung').click();
    k('goi_y true từ POS → vẫn cách chữ "Ahamove hiểu là"; KHÔNG gọi /giao/dia-chi, không ma_goi_y', await sanSang(t) && S.log.every((x) => x.duong !== '/giao/dia-chi') && dem(S, '/giao/bao-phi').every((x) => !('ma_goi_y' in x.than)));
  });

  them('mo-false', { S0: { vi: [], caiDat: { ...CAI_DAT, mo: false } } }, async ({ t }) => {
    await moTT(t); await t.waitForTimeout(400);
    k('B1 mo false → không có nút "Giao tận nơi", chỉ một ô "Lấy tại quầy", trả được như cũ', (await giaoOpt(t).count()) === 0 && (await t.locator('#checkout .mode-opt').count()) === 1 && await sanSang(t));
    k('B1 mo false: không tràn ngang', !(await tranNgang(t)));
  });

  them('pos-cu-404', { S0: { vi: [], caiDat: 404 } }, async ({ t, S }) => {
    await moTT(t); await t.waitForTimeout(400);
    k('POS cũ (v21, /giao/* 404) → chỉ nhận tại quầy như hôm nay, trả được', (await giaoOpt(t).count()) === 0 && await sanSang(t) && dem(S, '/gio/bao-gia').every((x) => x.than.cach_nhan === 'tai_quan'));
  });

  for (const [gioNhan, cau] of [['07:00–21:00', 'Quán nhận giao 07:00–21:00'], ['', 'Quán đang tạm ngưng giao']]) {
    them(`dang-nhan-false-${gioNhan ? 'gio' : 'rong'}`, { S0: { vi: [], caiDat: { ...CAI_DAT, dang_nhan: false, gio_nhan: gioNhan } } }, async ({ t }) => {
      await moTT(t); await doi(t, async () => (await giaoOpt(t).count()) === 1);
      const o = giaoOpt(t);
      k(`7a dang_nhan false → nút giao mờ, ghi "${cau}"`, /btn-disabled/.test(await o.getAttribute('class')) && (await o.innerText()).includes(cau), await o.innerText());
      await o.dispatchEvent('click'); await t.waitForTimeout(300); // bắn click thẳng vào nút (CSS mờ có thể chặn chuột — bài canh cả code)
      k('7a bấm nút mờ → không mở khối giao, vẫn "Lấy tại quầy"', (await t.locator('.gh-khoi').count()) === 0 && /Lấy tại quầy/.test(await chu(t, '#checkout .mode-opt.active')));
    });
  }

  them('qua-khoang-cach', { S0: { vi: [], bpLoi: [loiPos('X', { code: 'QUA_KHOANG_CACH', error: 'Địa chỉ cách quán 14 km, quá 10 km' })] } }, async ({ t }) => {
    await moTT(t); await chonGiao(t); await tinhPhi(t);
    k('B7 QUA_KHOANG_CACH → hiện nguyên lời POS + nút "Nhận tại quầy"', /cách quán 14 km/.test(await chu(t, '.gh-loi')) && (await t.locator('.gh-ve-quay').count()) === 1);
    await t.locator('.gh-ve-quay').click();
    k('B7 bấm "Nhận tại quầy" → chọn tại quầy, trả được', /Lấy tại quầy/.test(await chu(t, '#checkout .mode-opt.active')) && await sanSang(t));
  });

  for (const [ma, viec] of [['AHAMOVE_LOI', 'tinhLai'], ['DIA_CHI_TRONG', 'diaChi'], ['QUA_NHIEU_LAN', 'cho']]) {
    them(`loi-bao-phi-${ma}`, { S0: { vi: [], bpLoi: [{ st: ma === 'QUA_NHIEU_LAN' ? 429 : ma === 'AHAMOVE_LOI' ? 502 : 400, o: { error: `Lời POS ${ma}`, code: ma, ...(ma === 'QUA_NHIEU_LAN' ? { thu_lai_sau_giay: 30 } : {}) } }] } }, async ({ t }) => {
      await moTT(t); await chonGiao(t); await tinhPhi(t);
      const s = await chu(t, '.gh-khoi');
      const dung = viec === 'tinhLai' ? /Tính phí lại/.test(await chu(t, '.gh-tinh')) : viec === 'cho' ? /Thử lại sau 30 giây/.test(await chu(t, '.gh-tinh')) && /btn-disabled/.test(await t.locator('.gh-tinh').getAttribute('class')) : (await t.locator('.gh-dia-chi.gh-o-loi').count()) === 1;
      k(`B7 ${ma} → lời POS nguyên văn + ${viec}`, s.includes(`Lời POS ${ma}`) && dung && await nutKhoa(t), s);
    });
  }

  // soát vòng 1: NGOAI_GIO_GIAO ở MỌI cửa (bao-phi, bao-gia) → về chọn cách nhận + hỏi lại cài đặt; QUA_NHIEU_LAN của báo giá không khoá nút Tính phí.
  them('ngoai-gio-bao-phi', { S0: { vi: [], bpLoi: [{ st: 400, o: { error: 'Quán nhận giao từ 07:00 đến 21:00', code: 'NGOAI_GIO_GIAO' } }] } }, async ({ t, S }) => {
    await moTT(t); await chonGiao(t); await t.locator('.gh-tinh').click(); await t.waitForTimeout(800);
    k('B7 NGOAI_GIO_GIAO ở báo phí → về "Lấy tại quầy", hỏi lại GET /giao/cai-dat, hiện lời POS', /Lấy tại quầy/.test(await chu(t, '#checkout .mode-opt.active')) && (await t.locator('.gh-khoi').count()) === 0
      && dem(S, '/giao/cai-dat', 'GET').length === 2 && /Quán nhận giao từ 07:00/.test(await chu(t, '#checkout')));
    await giaoOpt(t).click(); await t.waitForTimeout(300);
    k('B7 (soát vòng 3) chọn lại "Giao tận nơi" → lời ngoài giờ giao biến mất', !/Quán nhận giao từ 07:00/.test(await chu(t, '#checkout')));
  });
  them('het-hang-roi-chon-giao', { S0: { vi: [], kich: [{ st: 400, o: { error: 'Món vừa hết hàng', code: 'HET_HANG', ma: 'TLB' } }] } }, async ({ t }) => {
    await moTT(t); await sanSang(t); await bam(t);
    await doi(t, async () => /Món vừa hết hàng/.test(await chu(t, '#checkout')));
    await giaoOpt(t).click(); await t.waitForTimeout(400);
    k('K5 (soát vòng 3) lời "hết hàng" (nút còn khoá) KHÔNG bị xoá khi khách chạm "Giao tận nơi"', /Món vừa hết hàng/.test(await chu(t, '#checkout')) && (await t.locator('.gh-khoi').count()) === 1);
  });
  them('ngoai-gio-bao-gia', { S0: { vi: [], bgLoi: [] } }, async ({ t, S }) => {
    await moTT(t); await chonGiao(t); await tinhPhi(t);
    S.bgLoi.push({ st: 400, o: { error: 'Quán vừa ngưng nhận giao', code: 'NGOAI_GIO_GIAO' } });
    await t.locator('.gh-dung').click(); await t.waitForTimeout(1200);
    k('B7 NGOAI_GIO_GIAO ở báo giá → về "Lấy tại quầy", hỏi lại cài đặt, hiện lời POS', /Lấy tại quầy/.test(await chu(t, '#checkout .mode-opt.active')) && dem(S, '/giao/cai-dat', 'GET').length === 2 && /Quán vừa ngưng nhận giao/.test(await chu(t, '#checkout')));
  });
  them('qua-luot-bao-gia', { S0: { vi: [], bgLoi: [] } }, async ({ t, S }) => {
    await moTT(t); await chonGiao(t); await tinhPhi(t);
    S.bgLoi.push({ st: 429, o: { error: 'Bạn thao tác nhanh quá', code: 'QUA_NHIEU_LAN', thu_lai_sau_giay: 30 } });
    await t.locator('.gh-dung').click(); await t.waitForTimeout(1200);
    const conPhi = (await t.locator('.gh-phi').count()) === 1;
    await t.locator('.gh-doi').click(); await t.waitForTimeout(300);
    k('K4 QUA_NHIEU_LAN của báo giá → không bỏ báo phí; "Đổi địa chỉ" xong nút Tính phí KHÔNG bị khoá đếm ngược (bao-phi đếm lượt riêng)', conPhi && !/Thử lại sau/.test(await chu(t, '.gh-tinh')) && !/btn-disabled/.test(await t.locator('.gh-tinh').getAttribute('class')));
  });

  them('bao-phi-da-dung', { S0: { vi: [], bgLoi: [] } }, async ({ t, S }) => {
    await moTT(t); await chonGiao(t); await tinhPhi(t);
    S.bgLoi.push({ st: 400, o: { error: 'Báo phí đã dùng cho đơn khác, mời tính phí lại', code: 'BAO_PHI_DA_DUNG' } });
    await t.locator('.gh-dung').click(); await t.waitForTimeout(1200);
    k('B7 BAO_PHI_DA_DUNG ở báo giá → bỏ báo phí, lời POS + nút Tính phí, nút trả khoá', /Báo phí đã dùng/.test(await chu(t, '.gh-khoi')) && (await t.locator('.gh-tinh').count()) === 1 && (await t.locator('.gh-phi').count()) === 0 && await nutKhoa(t));
    await tinhPhi(t); await t.locator('.gh-dung').click();
    k('B7 Tính phí lại → báo phí mới BP2 → trả được', await sanSang(t) && dem(S, '/gio/bao-gia').pop().than.giao.ma_bao_phi === 'BP2');
  });

  them('nguoi-nhan-pos', { S0: { vi: [], kich: [{ st: 400, o: { error: 'Số điện thoại người nhận chưa đúng', code: 'GIAO_THIEU_NGUOI_NHAN' } }] } }, async ({ t }) => {
    await moTT(t); await chonGiao(t); await tinhPhi(t); await t.locator('.gh-dung').click(); await sanSang(t);
    await bam(t); await t.waitForTimeout(800);
    k('B7 GIAO_THIEU_NGUOI_NHAN khi đặt → lời POS ở khối giao, ô người nhận đánh dấu', /Số điện thoại người nhận chưa đúng/.test(await chu(t, '.gh-khoi')) && (await t.locator('.gh-sdt.gh-o-loi, .gh-ten.gh-o-loi').count()) >= 1);
  });

  them('voucher-ship', { S0: { vi: [{ id: 'SHIP10', code: 'SHIP10', kieu: 'ship_tien', gia_tri: 10000, min_order: 0, giam_ship: 10000, expires_at: '2026-12-31T23:59:59', nguon: 'gioi_thieu', mo_ta: 'Giảm 10.000đ phí giao', status: 'available' }] } }, async ({ t, S }) => {
    await mo(t, '/giohang'); await t.waitForTimeout(1200);
    await moTT(t); await sanSang(t);
    k('B4 tại quầy: báo giá KHÔNG gửi voucher ship (vẫn mờ)', dem(S, '/gio/bao-gia').every((x) => !(x.than.vouchers || []).includes('SHIP10')));
    await chonGiao(t); await tinhPhi(t); await t.locator('.gh-dung').click(); await sanSang(t);
    const tb = dem(S, '/gio/bao-gia').pop().than;
    k('B4 giao: voucher ship gửi như voucher thường; dòng "Giảm phí giao" −10.000đ; tổng 107.000đ', (tb.vouchers || []).includes('SHIP10') && /Giảm phí giao/.test(await tien(t)) && /−10\.000đ/.test(await tien(t)) && /107\.000đ/.test(await nut(t).innerText()), J(tb));
  });

  // ── Theo dõi ──
  const DON = (tt, giao, them = {}) => ({ ma: 'TQD77', so_hd: 'TQD77', ngay: '2026-10-30T20:31:00', tong: 117000, da_tra: 117000, trang_thai: null, thanh_toan: null, tien_trinh: tt, qr: null,
    tien_ve_cho_doi_soat: false, mon: [{ ma: 'TLB', ten: 'Trà Lục Bảo', so_luong: 2, don_gia: 30000, thanh_tien: 60000, ghi_chu: '' }], cach_tra: 'qr', giu_vi: 0, con_lai: 117000, cach_nhan: 'giao',
    giao: { trang_thai: giao, dia_chi: AHA, phi: 18000, tai_xe: null, cap_nhat_luc: '2026-10-30T20:40:00' }, ...them });
  them('theo-doi', { gio: [], S0: { vi: [], donGiao: DON('dang_lam', 'tim_tai_xe') } }, async ({ t, S }) => {
    await mo(t, '/don/TQD77'); await doi(t, async () => (await t.locator('.gh-td').count()) === 1);
    k('C1 thẻ giao: "Ahamove · cập nhật 20:40" + "Đang tìm tài xế"; chưa tài xế → không nút Gọi', /Ahamove · cập nhật 20:40/.test(await chu(t, '.gh-td')) && /Đang tìm tài xế/.test(await chu(t, '.gh-td')) && (await t.locator('.gh-goi').count()) === 0);
    k('C1 đơn giao: không ô "Số đơn — đọc cho nhân viên"', (await t.locator('#tracking .pick-num').count()) === 0);
    k('C3 (soát vòng 3) Theo dõi đơn giao không tờ hoá đơn POS: dòng "Phí giao" = giao.phi 18.000đ trước Tổng', await t.evaluate(() => [...document.querySelectorAll('#tracking .the-tong .summary-row')].some((r) => /Phí giao/.test(r.innerText) && /18\.000đ/.test(r.innerText))));
    k('C4 đơn giao đã trả: không nút huỷ; câu "Đơn đã trả tiền — muốn huỷ hãy gọi quán"', (await t.locator('#tracking button.nut-huy').count()) === 0 && /Đơn đã trả tiền — muốn huỷ hãy gọi quán/.test(await chu(t, '#tracking')));
    k('C2 các bước theo giao: bước hiện tại "Đang giao đến bạn"', /Đang giao đến bạn/.test(await chu(t, '#tracking .tl-step.cur')));
    S.donGiao.giao = { ...S.donGiao.giao, trang_thai: 'co_tai_xe', tai_xe: { ten: 'Anh Tuấn', sdt: '0901234567', bien_so: '59X1-123.45' } };
    await mo(t, '/don/TQD77'); await doi(t, async () => (await t.locator('.gh-tx').count()) === 1);
    k('C1 co_tai_xe → tên, "Xe máy · 59X1-123.45", nút "Gọi tài xế" tel:0901234567', /Anh Tuấn/.test(await chu(t, '.gh-tx')) && /Xe máy · 59X1-123\.45/.test(await chu(t, '.gh-tx')) && (await t.locator('a.gh-goi[href="tel:0901234567"]').count()) === 1 && /Gọi tài xế/.test(await chu(t, '.gh-goi')));
    await chup(t, 'theo-doi-tai-xe_390');
    S.donGiao.giao = { ...S.donGiao.giao, trang_thai: 'dang_giao', tai_xe: { ten: 'Anh Tuấn', sdt: '', bien_so: '59X1-123.45' } };
    await mo(t, '/don/TQD77'); await doi(t, async () => /Tài xế đang giao tới bạn/.test(await chu(t, '.gh-td')));
    k('C1 tài xế không sdt → ẩn nút Gọi', (await t.locator('.gh-goi').count()) === 0 && (await t.locator('.gh-tx').count()) === 1);
    k('C1 không tràn ngang', !(await tranNgang(t)));
    S.donGiao.giao = { ...S.donGiao.giao, trang_thai: 'da_giao' };
    await mo(t, '/don/TQD77'); await doi(t, async () => /Đã giao xong/.test(await chu(t, '.gh-td')));
    const ds = await t.evaluate(() => JSON.parse(localStorage.getItem('kh_dia_chi_giao') || '[]'));
    k('A5 da_giao lần đầu → ghi kh_dia_chi_giao (chữ địa chỉ giao.dia_chi)', ds.length === 1 && ds[0].dia_chi === AHA, J(ds));
    await mo(t, '/taikhoan/donhang/TQD77'); await doi(t, async () => /Giao tận nơi/.test(await chu(t, '#orderdetail')));
    const ct = await chu(t, '#orderdetail');
    k('C3 Chi tiết đơn: "Giao tận nơi · <địa chỉ>" + dòng "Phí giao" 18.000đ', ct.includes(`Giao tận nơi · ${AHA}`) && /Phí giao/.test(ct) && /18\.000đ/.test(ct), ct.slice(0, 300));
    await mo(t, '/taikhoan/donhang'); await doi(t, async () => (await t.locator('#orderhistory .order-card').count()) === 1);
    k('C3 Lịch sử đơn: dòng "Giao tận nơi · …"', (await chu(t, '#orderhistory .order-card')).includes('Giao tận nơi'));
    await t.evaluate(() => localStorage.setItem('kh_gio', JSON.stringify([{ ma: 'TLB', so_luong: 1, ghi_chu: '' }])));
    await moTT(t); await chonGiao(t);
    k('5a lần sau: chip địa chỉ đã giao; chạm chip → điền ô địa chỉ', (await t.locator('.gh-chip').count()) === 1);
    await t.locator('.gh-dia-chi').fill(''); await t.locator('.gh-chip').click();
    k('5a chạm chip → ô địa chỉ = địa chỉ đã giao', (await t.locator('.gh-dia-chi').inputValue()) === AHA);
  });

  them('giao-loi', { gio: [], S0: { vi: [], donGiao: DON('dang_lam', 'giao_loi') } }, async ({ t }) => {
    await moTT(t); // nạp cài đặt (chu_khong_hoan) một lần, rồi chuyển màn TRONG App (không tải lại trang)
    await t.evaluate(() => { history.pushState({}, '', '/don/TQD77'); dispatchEvent(new PopStateEvent('popstate')); }); await doi(t, async () => (await t.locator('.gh-td').count()) === 1);
    const s = await chu(t, '.gh-td');
    k('C1 giao_loi → "Giao không thành công" + chu_khong_hoan + "Quán sẽ liên hệ bạn"', /Giao không thành công/.test(s) && s.includes(CHU_KHONG_HOAN) && /Quán sẽ liên hệ bạn/.test(s), s);
  });

  them('chua-tra-huy-duoc', { gio: [], S0: { vi: [], donGiao: DON('cho_tra', 'cho_tra', { qr: { chuoi: '000201', het_han: '2026-10-30T20:40:00' }, da_tra: 0 }) } }, async ({ t }) => {
    await mo(t, '/don/TQD77'); await doi(t, async () => (await t.locator('.gh-td').count()) === 1);
    k('C4 đơn giao chưa trả → nút "Huỷ đơn" như mọi đơn; thẻ "Chờ bạn chuyển khoản"', (await t.locator('#tracking button.nut-huy').count()) === 1 && /Chờ bạn chuyển khoản/.test(await chu(t, '.gh-td')));
  });

  them('tao-ma-moi-giao', { gio: [{ ma: 'TLB', so_luong: 1, ghi_chu: '' }], S0: { vi: [], donGiao: DON('cho_tra', 'cho_tra', { qr: { chuoi: '000201', het_han: '2026-10-30T20:20:00' }, da_tra: 0 }) } }, async ({ t }) => {
    await mo(t, '/don/TQD77'); await doi(t, async () => (await t.locator('#tracking .checkout-btn', { hasText: 'Tạo mã mới' }).count()) === 1);
    await t.locator('#tracking .checkout-btn', { hasText: 'Tạo mã mới' }).click();
    k('K4 "Tạo mã mới" của đơn GIAO → Thanh toán mở sẵn "Giao tận nơi" (không rơi về nhận tại quầy)', await doi(t, async () => /\/thanhtoan$/.test(t.url()) && (await t.locator('.gh-khoi').count()) === 1), t.url());
    await t.evaluate(() => { history.pushState({}, '', '/giohang'); dispatchEvent(new PopStateEvent('popstate')); });
    await t.waitForTimeout(300);
    await t.evaluate(() => { history.pushState({}, '', '/thanhtoan'); dispatchEvent(new PopStateEvent('popstate')); });
    await doi(t, async () => (await t.locator('#checkout .mode-opt').count()) === 2); await t.waitForTimeout(400);
    k('K4 (soát vòng 2) cờ "mở sẵn Giao" chỉ một lần: mở Thanh toán lần hai trong cùng trang → "Lấy tại quầy"', /Lấy tại quầy/.test(await chu(t, '#checkout .mode-opt.active')) && (await t.locator('.gh-khoi').count()) === 0);
  });

  them('chi-tiet-co-hoa-don', { gio: [], S0: { vi: [], donGiao: DON('xong', 'da_giao', { giao: { trang_thai: 'da_giao', dia_chi: AHA, phi: 8000, tai_xe: null, cap_nhat_luc: '2026-10-30T20:50:00' },
    hoa_don: [{ loai: 'mon', trai: 'Trà Lục Bảo x2', phai: '60.000đ' }, { loai: 'phi_giao', trai: 'Phí giao', phai: '18.000đ' }, { loai: 'giam_ship', trai: 'Giảm phí giao', phai: '-10.000đ' }, { loai: 'tong', trai: 'TỔNG CỘNG', phai: '68.000đ', dam: true }] }) } }, async ({ t }) => {
    await mo(t, '/taikhoan/donhang/TQD77'); await doi(t, async () => /Giao tận nơi/.test(await chu(t, '#orderdetail')));
    const ct = await chu(t, '#orderdetail');
    k('C3 đơn có tờ hoá đơn POS: dòng "Giao tận nơi · …" có, KHÔNG thêm dòng "Phí giao" thứ hai (giao.phi 8.000đ không hiện)', ct.includes(`Giao tận nơi · ${AHA}`) && (ct.match(/Phí giao/g) || []).length === 1 && !/(^|\s)8\.000đ/.test(ct), ct.slice(0, 400));
  });

  them('la-ma', { gio: [], S0: { vi: [], donGiao: DON('dang_lam', 'bay_len_troi') } }, async ({ t }) => {
    await mo(t, '/don/TQD77'); await doi(t, async () => (await t.locator('.gh-td').count()) === 1);
    k('A6 trạng thái giao lạ → hiện nguyên mã, không vỡ', /bay_len_troi/.test(await chu(t, '.gh-td')));
  });

  for (const ca of CA) await ca();
}
