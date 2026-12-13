// Dữ liệu của khách đang đăng nhập — MỘT kho chung cho cả app mỗi cửa GET (/toi, /diem, /voucher không ?all, /don trang 1). Các màn chỉ ĐỌC kho.
// Có dữ liệu thì hiện ngay; lấy mới NGẦM khi: màn mở mà bản quá 5 phút, khách quay lại app sau 60 giây, mỗi 5 phút, ngay sau thao tác đổi dữ liệu.
// Đổi phiên → xoá sạch kho (kết quả của lệnh bay từ phiên cũ bị bỏ). Thanh toán, Theo dõi đơn, Chi tiết đơn KHÔNG đọc kho (luôn lấy mới).
import { useEffect } from 'react';
import { layToi, layDiem, layVoucher, layDon, layGoiNap, layQuaDaDoi, layKhoQua, ngam } from './api.js';
import { taoKho, dungKho } from './kho.js';
import { dauVet, docChu, cungKhach } from './luuMay.js';
import { rutTomTat, ghiTomTat, docTomTat, tomTatCuaKhach } from './tomTatLuu.js';

export const PHUT_CON_MOI = 5;  // màn mở / đều đặn: bản chưa quá ngần này phút thì không hỏi lại POS
export const GIAY_QUAY_LAI = 60; // khách quay lại app: bản quá ngần này giây thì lấy lại

/** Bản lấy lúc `luc` (ms) còn mới trong `giay` giây tính tới `bay`? Chưa lấy (0) → cũ. */
export const conMoi = (luc, bay, giay) => luc > 0 && bay >= luc && bay - luc < giay * 1000;

/** Trạng thái màn hiện: có dữ liệu → không khung chờ, không báo lỗi. `that` = bỏ qua bản gieo từ máy (cần sdt / qr / địa chỉ thật). */
export function hienCua(s, that = false) {
  const dl = that && s.dl && s.dl.tuMay ? null : s.dl;
  return { dl, loi: dl ? '' : s.loi, dangTai: !dl && !s.loi };
}

/** Một cửa: kho { dl, luc, loi } + lay() dùng chung lệnh đang chờ (không bao giờ ném: lỗi → null). */
export function taoCua(ham) {
  const RONG = { dl: null, luc: 0, loi: '' };
  const kho = taoKho(RONG);
  let cho = null, phien = 0;
  const lay = () => {
    if (cho) return cho;
    const p = phien;
    if (kho.lay().loi) kho.dat({ ...kho.lay(), loi: '' });
    const xong = () => { if (p === phien) cho = null; };
    const coDl = kho.lay().dl && !kho.lay().dl.tuMay; // đã có dữ liệu THẬT trên màn → lấy mới ngầm (không vòng chờ); chỉ bản tóm tắt trên máy → như chưa có
    cho = (coDl ? ngam(ham) : ham()).then(
      (dl) => { xong(); if (p !== phien) return null; kho.dat({ dl, luc: Date.now(), loi: '' }); return dl; },
      (e) => { xong(); if (p === phien) kho.dat({ ...kho.lay(), loi: e.message }); return null; },
    );
    return cho;
  };
  return {
    kho, lay,
    napNeuCu: (giay = PHUT_CON_MOI * 60, bay = Date.now()) => (conMoi(kho.lay().luc, bay, giay) ? Promise.resolve(kho.lay().dl) : lay()),
    // Lấy mới SAU một lệnh ghi (KH-DOI-1): bỏ lệnh GET đang bay từ TRƯỚC lệnh ghi (kết quả của nó bị bỏ — không đè bản mới), giữ dữ liệu đang hiện.
    layMoi: () => { phien++; cho = null; return lay(); },
    xoa: () => { phien++; cho = null; kho.dat(RONG); },
  };
}

export const cuaToi = taoCua(layToi);
export const cuaDiem = taoCua(layDiem);
export const cuaVoucher = taoCua(() => layVoucher(false));
export const cuaDon = taoCua(() => layDon(1));
export const CUA_KHACH = [cuaToi, cuaDiem, cuaVoucher, cuaDon];
// Gói nạp (GET /goi-nap, KH-NAP-1): thông tin CÔNG KHAI của quán — không thuộc CUA_KHACH (không xoá khi đăng xuất); Ưu đãi, Ví, Thanh toán nạp cùng đọc.
export const cuaGoiNap = taoCua(layGoiNap);
// Quà đã đổi (GET /qua-da-doi, v31 — KH-DOI-2): KHÔNG thuộc CUA_KHACH — mảng đó làm mới ngầm mỗi 5 phút, sẽ gọi cửa này cả khi công tắc `hien.dq` tắt.
// Chỉ màn Kho quà / Quà đã đổi / Phiếu quà đọc (các màn này chỉ vẽ khi công tắc bật); đăng xuất / đổi khách vẫn xoá (xoaKhoKhach).
export const cuaQuaDaDoi = taoCua(layQuaDaDoi);
// Kho quà (GET /qua, v31 — KH-DQ-LOI): Ưu đãi chỉ cần biết POS có ≥ 1 quà đang bật để hiện lối Đổi quà. Cùng lý do trên: ngoài CUA_KHACH; chỉ gọi khi công tắc `hien.dq` bật.
export const cuaKhoQua = taoCua(layKhoQua);

export const lamMoi = (ds) => ds.forEach((c) => c.lay());
export const xoaKhoKhach = () => [...CUA_KHACH, cuaQuaDaDoi, cuaKhoQua].forEach((c) => c.xoa());
/** Khách quay lại app: kho đã có mà quá 60 giây → lấy lại. */
export const lamMoiKhiQuayLai = (ds, bay = Date.now()) => ds.forEach((c) => { if (c.kho.lay().dl) c.napNeuCu(GIAY_QUAY_LAI, bay); });

/** Lưu hồ sơ xong: POS trả hồ sơ → gộp vào kho (không gọi lại); không trả → lấy lại /toi. */
export function gopToi(cua, khach) {
  const s = cua.kho.lay();
  const cu = s.dl && !s.dl.tuMay && s.dl.khach;
  if (!cu) return; // kho trống (đã đổi / hết phiên): không có gì để gộp, mở màn sau sẽ lấy mới
  if (khach && khach.sdt && cu.sdt && dauVet(khach.sdt) !== dauVet(cu.sdt)) return; // trả lời của phiên trước về muộn: không gộp hồ sơ người khác
  if (!khach || !Object.keys(khach).length) { cua.lay(); return; }
  cua.kho.dat({ ...s, dl: { ...s.dl, khach: { ...cu, ...khach } } });
}

/** Tên + xưng hô App còn nhớ của số `sdt` (bản tóm tắt trên máy — xoá khi Đăng xuất); không có → null. Màn Đăng nhập (máy đã dùng) chào tên (KH-MK-1 A3). */
export function tenNhoTrenMay(sdt, k) {
  const ban = tomTatCuaKhach(docTomTat(k), dauVet(sdt));
  return ban && String(ban.ten || '').trim() ? { ten: ban.ten, xung_ho: ban.xung_ho } : null;
}

/** Gieo bản tóm tắt trên máy vào kho /toi, /diem (luc = 0 → vẫn lấy mới ngay). Chỉ bản của đúng khách đang giữ máy (`kh_chu`). `k` = kho tiêm để thử. */
export function napTomTat(k) {
  const ban = tomTatCuaKhach(docTomTat(k), docChu(k));
  if (!ban) return;
  const { ten, xung_ho, hang, so_du_vi, points } = ban;
  if (!cuaToi.kho.lay().dl) cuaToi.kho.dat({ dl: { tuMay: true, khach: { ten, xung_ho, hang, so_du_vi } }, luc: 0, loi: '' });
  if (typeof points === 'number' && !cuaDiem.kho.lay().dl) cuaDiem.kho.dat({ dl: { tuMay: true, points }, luc: 0, loi: '' });
}

/** Ghi bản tóm tắt khi có hồ sơ THẬT của đúng khách đang giữ máy (khác khách: chờ luuMay.doiKhach dọn trước). `k` = kho tiêm để thử. */
export function luuTomTat(k) {
  const toi = cuaToi.kho.lay().dl;
  const sdt = toi && !toi.tuMay && toi.khach && toi.khach.sdt;
  if (!sdt || cungKhach(sdt, k) !== true) return;
  const chu = dauVet(sdt);
  const diem = cuaDiem.kho.lay().dl;
  const cu = tomTatCuaKhach(docTomTat(k), chu); // /diem chưa về (hoặc lỗi): giữ điểm của bản lưu cũ cùng khách
  const ban = rutTomTat(toi, diem && !diem.tuMay ? diem : cu && { points: cu.points }, chu, Date.now());
  if (ban) ghiTomTat(ban, k);
}
const ghiKhiDoi = () => luuTomTat();
cuaToi.kho.dangKy(ghiKhiDoi);
cuaDiem.kho.dangKy(ghiKhiDoi);

/** Màn đọc một cửa: { dl, loi, dangTai, taiLai } (cùng dạng dungTai → dùng được TrangTai). Mở màn → lấy ngầm nếu bản quá 5 phút. */
export function dungCua(cua, { that = false } = {}) {
  const s = dungKho(cua.kho);
  useEffect(() => { cua.napNeuCu(); }, [cua]);
  return { ...hienCua(s, that), taiLai: cua.lay };
}

/** KH-DQ-LOI — MỘT chỗ trả lời "POS có quà đổi điểm đang bật không" (GET /qua data[] không rỗng): true / false; chưa biết (chưa hỏi, đang tải, lỗi) → null.
 *  `bat` false (công tắc /admin `hien.dq` tắt, chưa đăng nhập…) → chỉ đọc kho, KHÔNG gọi POS. Ưu đãi (lối vào) và App.jsx (mở thẳng Kho quà) cùng dùng.
 *  KH-QUA-DA-DOI: khi bật, khách quay lại App (visibilitychange) → lấy lại nếu bản đã cũ ≥ PHUT_CON_MOI phút (POS có thể vừa tắt Đổi quà). */
export function dungCoQuaDoi(bat) {
  const s = dungKho(cuaKhoQua.kho);
  useEffect(() => {
    if (!bat) return undefined;
    cuaKhoQua.napNeuCu();
    const khiHien = () => { if (!document.hidden) cuaKhoQua.napNeuCu(); };
    document.addEventListener('visibilitychange', khiHien);
    return () => document.removeEventListener('visibilitychange', khiHien);
  }, [bat]);
  return s.dl && Array.isArray(s.dl.data) ? s.dl.data.length > 0 : null;
}

/** KH-DIEM-CHO: kho quà đang chờ lần đầu (công tắc bật, chưa có dữ liệu, chưa lỗi) — Ưu đãi giữ chỗ nhãn thanh Điểm thay vì vẽ "Điểm tích lũy ›" rồi đổi chữ. */
export function dungChoKhoQua(bat) {
  const s = dungKho(cuaKhoQua.kho);
  return !!bat && !s.dl && !s.loi;
}

/** Gọi ở App: có phiên → quay lại app sau 60 giây thì lấy lại; app đang hiện thì mỗi 5 phút. */
export function dungLamMoiNgam(dangNhap) {
  useEffect(() => {
    if (!dangNhap) return undefined;
    const khiHien = () => { if (!document.hidden) lamMoiKhiQuayLai(CUA_KHACH); };
    const id = setInterval(() => { if (!document.hidden) lamMoi(CUA_KHACH); }, PHUT_CON_MOI * 60000);
    document.addEventListener('visibilitychange', khiHien);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', khiHien); };
  }, [dangNhap]);
}
