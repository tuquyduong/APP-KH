// Giỏ hàng (hàm thuần, không đụng DOM / mạng — bài thử cong_cu/thu_KHMUA1.js nạp thẳng). Kho tiêm vào để thử (như tracNghiemLuu.js).
// Giỏ lưu TRÊN MÁY khoá `kh_gio`, mỗi dòng CHỈ { ma, so_luong, ghi_chu, topping? [{ ma, so_phan }], co? } (topping v20, KH-TOPPING-1; `co` v55 — mã cỡ, CHỈ khi khác
// cỡ Thường: giỏ cũ không `co` = Thường, KH-DOT-CO) — KHÔNG lưu giá (giá thật do POS báo lúc đặt). Xoá theo luật luuMay.js.
// Thẻ hạng KHÔNG vào giỏ (KH-THE-2, chủ quán 14.11): mua thẳng ở Thanh toán thẻ — dòng { loai: 'the', hang_id, so_thang } dựng từ đường dẫn (dongTheTuDuongDan).
// Bản lưu cũ còn dòng thẻ → đọc bỏ dòng đó.
// Dòng combo (v74, KH-COMBO-1): { ma, so_luong, ghi_chu, chon: [{ ma, co?, topping? }] } — `chon` theo đúng thứ tự ô; cỡ / topping nằm ở từng ô, không ở dòng.
import { goiBan, giaMotLy, giaToppingChoKhach, coConBan, CO_THUONG } from './giaHang.js';
import { toppingCua, TOI_DA_PHAN_TRAN } from './menuLoc.js';
import { sachChon, khoaChon, trangThaiCombo } from './combo.js';

export const KHOA_GIO = 'kh_gio';
export const GHI_CHU_TOI_DA = 200; // hợp đồng v5: ghi_chu ≤ 200
const TOPPING_TOI_DA = 10; // hợp đồng v20: ≤ 10 topping một dòng
const SO_LUONG_TOI_DA = 99;
const kho = () => localStorage;
const lay = (k) => (typeof k === 'function' ? k() : k);
const kep = (n) => Math.min(SO_LUONG_TOI_DA, n);

export const laThe = (d) => !!d && d.loai === 'the';
export const laNap = (d) => !!d && d.loai === 'nap'; // dòng nạp ví (v17, KH-NAP-1): không vào giỏ — Thanh toán nạp dựng từ đường dẫn (dongNapTuDuongDan)
export const laCombo = (d) => !!d && Array.isArray(d.chon); // dòng combo (v74)
export const laQua = (d) => !!d && d.loai === 'gift'; // dòng thẻ quà (KH-QUA-1, bản hẹn QUA-TANG-1): khuôn dòng nạp — không vào giỏ, dựng từ đường dẫn (dongQuaTuDuongDan)

/** Topping của dòng → [{ ma, so_phan }] sạch: mã chuỗi khác rỗng, so_phan nguyên 1…99, mỗi mã một lần, ≤ 10. Giữ thứ tự khách chọn. */
function sachTopping(ds) {
  const ra = [];
  for (const t of Array.isArray(ds) ? ds : []) {
    if (t && typeof t.ma === 'string' && t.ma && Number.isInteger(t.so_phan) && t.so_phan >= 1 && t.so_phan <= TOI_DA_PHAN_TRAN && !ra.some((x) => x.ma === t.ma)) ra.push({ ma: t.ma, so_phan: t.so_phan });
  }
  return ra.slice(0, TOPPING_TOI_DA);
}
const CO_TOI_DA = 20; // hợp đồng v55: `co` chuỗi ≤ 20 ký tự
/** Mã cỡ của dòng: chuỗi 1–20 ký tự khác cỡ Thường → giữ; trống / "thuong" / sai kiểu → '' (= cỡ Thường, không gửi `co`). */
const sachCo = (co) => (typeof co === 'string' && co && co.length <= CO_TOI_DA && co !== CO_THUONG ? co : '');
/** Dòng món dựng từ các phần; topping rỗng → KHÔNG có trường topping; cỡ Thường → KHÔNG có trường co (giỏ cũ, thân gửi POS y như trước). */
function dong(ma, soLuong, ghiChu, topping, co) {
  const tp = sachTopping(topping), c = sachCo(co);
  return { ma, so_luong: kep(soLuong), ghi_chu: ghiChu, ...(tp.length ? { topping: tp } : {}), ...(c ? { co: c } : {}) };
}

/** Dòng combo; lựa chọn hỏng → null. */
function dongCombo(ma, soLuong, ghiChu, chon) {
  const c = sachChon(chon, sachTopping);
  return c && { ma, so_luong: kep(soLuong), ghi_chu: ghiChu, chon: c };
}

/** Một dòng món hợp lệ → bản sạch; dòng thẻ / sai dạng → null. */
function sach(d) {
  if (!d || d.loai !== undefined || typeof d.ma !== 'string' || !d.ma || !Number.isInteger(d.so_luong) || d.so_luong < 1) return null;
  if (d.chon !== undefined) return dongCombo(d.ma, d.so_luong, typeof d.ghi_chu === 'string' ? d.ghi_chu.slice(0, GHI_CHU_TOI_DA) : '', d.chon);
  return dong(d.ma, d.so_luong, typeof d.ghi_chu === 'string' ? d.ghi_chu.slice(0, GHI_CHU_TOI_DA) : '', d.topping, d.co);
}

/** Khoá so dòng — MỘT hàm cho themMon / chenDong / boDongDaGui / khoá React: cùng mã + cùng ghi chú + cùng tập topping (xếp theo mã, cùng so_phan) + cùng cỡ (v55). */
export function khoaDong(d) {
  const kTop = (ds) => sachTopping(ds).map((t) => `${t.ma}:${t.so_phan}`).sort();
  if (laCombo(d)) return JSON.stringify(['combo', d.ma, d.ghi_chu || '', (sachChon(d.chon, sachTopping) || []).map((x) => [khoaChon(x), kTop(x.topping)])]); // nhận cả dạng đã gửi POS (có `o`)
  const tp = kTop(d.topping);
  return JSON.stringify([d.ma, d.ghi_chu || '', tp, sachCo(d.co)]);
}
const timDong = (gio, d) => { const k = khoaDong(d); return gio.findIndex((x) => khoaDong(x) === k); };

const sachGio = (ds) => ds.map(sach).filter(Boolean);

/** Đọc giỏ đã lưu; không có / hỏng / kho chặn → []. */
export function docGio(k = kho) {
  try {
    const o = JSON.parse(lay(k).getItem(KHOA_GIO));
    return Array.isArray(o) ? sachGio(o) : [];
  } catch { return []; }
}

/** Lưu giỏ (chỉ các trường của dòng); kho bị chặn → false. */
export function ghiGio(gio, k = kho) {
  try { lay(k).setItem(KHOA_GIO, JSON.stringify(sachGio(gio))); return true; } catch { return false; }
}

const SO_NGUYEN = /^[1-9]\d{0,5}$/;
/** Dòng thẻ của Thanh toán thẻ từ tham số đường dẫn `?h=&thang=` (chuỗi chỉ chữ số, > 0); sai → null. Còn bán hay không: trangThaiDong. */
export const dongTheTuDuongDan = ({ h, thang } = {}) => (SO_NGUYEN.test(String(h ?? '')) && SO_NGUYEN.test(String(thang ?? '')) ? { loai: 'the', hang_id: Number(h), so_thang: Number(thang) } : null);
/** Dòng nạp của Thanh toán nạp từ `?goi=` (chuỗi chỉ chữ số, > 0); sai → null. Còn bán hay không: trangThaiDong. */
export const dongNapTuDuongDan = ({ goi } = {}) => (SO_NGUYEN.test(String(goi ?? '')) ? { loai: 'nap', ma_goi: Number(goi) } : null);
/** ?menh=<mã mệnh giá> → dòng thẻ quà: số nguyên giữ kiểu số, mã chữ giữ chuỗi (POS chưa chốt kiểu — P4); sai dạng → null. */
export const dongQuaTuDuongDan = ({ menh } = {}) => {
  const s = String(menh ?? '');
  return SO_NGUYEN.test(s) ? { loai: 'gift', ma_menh_gia: Number(s) } : /^[A-Za-z][\w-]{0,39}$/.test(s) ? { loai: 'gift', ma_menh_gia: s } : null;
};
export const coDoUong = (gio) => gio.some((d) => !laThe(d) && !laNap(d) && !laQua(d));

/** Dọn giỏ sau khi đơn đã trả: bỏ ĐÚNG các dòng đã gửi (`monGui` = mon[] của thân đơn) — món trừ đúng số đã gửi (dòng thẻ không có trong giỏ); dòng thêm sau giữ. */
export function boDongDaGui(gio, monGui) {
  let con = gio;
  for (const m of monGui || []) {
    const i = timDong(con, m);
    if (i >= 0) con = doiSoLuong(con, i, con[i].so_luong - m.so_luong);
  }
  return con;
}

/** Thêm món: cùng dòng (khoaDong: mã + ghi chú + tập topping + cỡ) thì cộng số lượng, khác thì thành dòng mới. `co` = mã cỡ (trống = Thường). */
export function themMon(gio, ma, soLuong = 1, ghiChu = '', topping = [], co = '') {
  return gopDong(gio, dong(ma, soLuong, String(ghiChu || '').trim().slice(0, GHI_CHU_TOI_DA), topping, co));
}

/** Thêm combo: cùng combo + cùng lựa chọn từng ô + cùng ghi chú thì cộng số lượng, khác thì thành dòng mới. */
export function themCombo(gio, ma, soLuong, ghiChu, chon) {
  const d = dongCombo(ma, soLuong, String(ghiChu || '').trim().slice(0, GHI_CHU_TOI_DA), chon);
  return d ? gopDong(gio, d) : gio;
}
/** Thêm nguyên một dòng (món hoặc combo) — "Đặt lại". */
export const themDong = (gio, d) => { const s = sach(d); return s ? gopDong(gio, s) : gio; };
/** Sửa món của dòng combo i: thay tại chỗ; thành giống hệt dòng khác → gộp. */
export const suaCombo = (gio, i, soLuong, ghiChu, chon) => { const d = dongCombo(gio[i].ma, soLuong, String(ghiChu || '').trim().slice(0, GHI_CHU_TOI_DA), chon); return d ? chenDong(xoaDong(gio, i), d, i) : gio; };

/** Đổi số lượng dòng i; ≤ 0 → bỏ dòng. */
export const doiSoLuong = (gio, i, soLuong) => (soLuong <= 0 ? xoaDong(gio, i) : gio.map((d, j) => (j === i ? { ...d, so_luong: kep(soLuong) } : d)));
export const xoaDong = (gio, i) => gio.filter((_, j) => j !== i);
/** Hoàn tác xoá: trả `dong` về vị trí cũ; đã có dòng cùng mã + ghi chú (khách vừa thêm lại) thì cộng số lượng như `themMon`. */
export function chenDong(gio, d, vitri) {
  if (timDong(gio, d) >= 0) return gopDong(gio, d);
  const i = Math.min(Math.max(vitri, 0), gio.length);
  return [...gio.slice(0, i), d, ...gio.slice(i)];
}
/** Các ô của combo, chỉ giữ topping thoả `giu(t, ô)`. */
const boTopChon = (chon, giu) => chon.map(({ topping, ...x }) => { const tp = (topping || []).filter((t) => giu(t, x)); return tp.length ? { ...x, topping: tp } : x; });
/** Dòng i bỏ topping `ma` (nút "Bỏ topping này"); dòng thành giống hệt dòng khác → gộp số lượng. */
export function boTopping(gio, i, ma) {
  const d = gio[i];
  if (laCombo(d)) return chenDong(xoaDong(gio, i), { ...d, chon: boTopChon(d.chon, (t) => t.ma !== ma) }, i);
  return chenDong(xoaDong(gio, i), dong(d.ma, d.so_luong, d.ghi_chu, (d.topping || []).filter((t) => t.ma !== ma), d.co), i);
}
/** Nối dòng `d` vào `g`; đã có dòng cùng khoaDong (đứng trước HAY sau dòng vừa sửa) → cộng số lượng vào dòng đó. */
function gopDong(g, d) {
  const i = timDong(g, d);
  return i < 0 ? [...g, d] : g.map((x, j) => (j === i ? { ...x, so_luong: kep(x.so_luong + d.so_luong) } : x));
}
/** Bỏ khỏi giỏ các mã topping không còn trong toppingCua của món (món còn trên menu) → { gio, bo: số topping đã bỏ }. Gộp dòng trùng sau khi bỏ (trên CẢ giỏ). */
export function boToppingKhongCon(gio, ds) {
  let bo = 0;
  const ra = gio.reduce((g, d) => {
    if (laCombo(d)) { // món trong combo không có ở /menu (nhóm đang tắt "hiện trên App") → không có danh sách topping → topping cũ bỏ
      let mat = 0;
      const chon = boTopChon(d.chon, (t, x) => toppingCua((ds || []).find((m) => m.ma === x.ma)).some((y) => y.ma === t.ma) || (mat += 1, false));
      bo += mat;
      return gopDong(g, mat ? { ...d, chon } : d);
    }
    const mon = (ds || []).find((m) => m.ma === d.ma);
    const con = mon && d.topping ? d.topping.filter((t) => toppingCua(mon).some((x) => x.ma === t.ma)) : null;
    if (!con || con.length === d.topping.length) return gopDong(g, d);
    bo += d.topping.length - con.length;
    return gopDong(g, dong(d.ma, d.so_luong, d.ghi_chu, con, d.co));
  }, []);
  return { gio: bo ? ra : gio, bo };
}
export const demMon = (gio) => gio.reduce((s, d) => s + d.so_luong, 0);

/**
 * Dòng giỏ đối chiếu menu: { mon (null = không còn trong menu), conBan, coHet }. `con_hang` null (chưa biết) vẫn bán. `coHet` (v55): dòng có cỡ mà món
 * không còn bán cỡ đó (quán ẩn cỡ / tắt nhiều cỡ — sau CO_KHONG_BAN App tải lại /menu) → khách chọn lại cỡ; App KHÔNG tự đổi sang cỡ khác.
 * Dòng thẻ đối chiếu /hang (`dsHang`): { hang, goi, conBan } — còn bán = hạng còn trong /hang, không chỉ cấp, gói `so_thang` còn bán.
 * Dòng nạp đối chiếu /goi-nap (`dsGoi`, tuỳ chọn): { goi, conBan } — còn bán = gói còn trong danh sách; chưa có danh sách → chưa bán.
 * Dòng combo đối chiếu `dsCombo` (combo.docComboDs): trangThaiCombo.
 * Dòng thẻ quà đối chiếu /gift-card (`dsQua` = viTien.menhGiaDs, tuỳ chọn): { menh, conBan } — như dòng nạp.
 */
export function trangThaiDong(dong, ds, dsHang, dsGoi, dsQua, dsCombo) {
  if (laCombo(dong)) return trangThaiCombo(dong, ds, dsCombo);
  if (laQua(dong)) {
    const menh = (Array.isArray(dsQua) ? dsQua : []).find((g) => g && String(g.ma) === String(dong.ma_menh_gia)) || null;
    return { menh, conBan: !!menh };
  }
  if (laNap(dong)) {
    const goi = (Array.isArray(dsGoi) ? dsGoi : []).find((g) => g && g.ma === dong.ma_goi) || null;
    return { goi, conBan: !!goi };
  }
  if (laThe(dong)) {
    const hang = (Array.isArray(dsHang) ? dsHang : []).find((h) => h && h.id === dong.hang_id) || null;
    const goi = goiBan(hang).find((g) => g.so_thang === dong.so_thang) || null;
    return { hang, goi, conBan: !!goi };
  }
  const mon = (ds || []).find((m) => m.ma === dong.ma) || null;
  const tops = toppingCua(mon);
  const topHet = (dong.topping || []).map((t) => tops.find((x) => x.ma === t.ma)).filter((x) => x && x.con_hang === false);
  const topMat = (dong.topping || []).some((t) => !tops.some((x) => x.ma === t.ma)); // topping không còn: giỏ tự bỏ (boToppingKhongCon), tới lúc đó chưa bán
  const monHet = !mon || mon.con_hang === false; // lời "Hết hàng" / "Không còn" của MÓN xét chính món, không suy từ conBan (topping hết / mất)
  const coHet = !!mon && !coConBan(mon, sachCo(dong.co));
  return { mon, topHet, monHet, coHet, conBan: !monHet && !coHet && !topHet.length && !topMat };
}

export const duocThanhToan = (gio, ds, dsHang, dsGoi, dsQua, dsCombo) => gio.length > 0 && gio.every((d) => trangThaiDong(d, ds, dsHang, dsGoi, dsQua, dsCombo).conBan);

/**
 * Giá CHỈ để khách hình dung: (giá một ly của cỡ `co` tra bảng POS như Menu — giaMotLy, luôn theo hạng khách; `dangGv` = /gio-vang đang chạy cho món + Σ giá topping theo hạng / đợt × so_phan) × số lượng. Không phải số → null (ẩn). Tổng thật do POS báo.
 * `hangTop(ma)` = hạng dùng cho từng topping (mặc định hạng khách; topping trong Giờ vàng đang chạy → null — hangTopCua).
 */
export function giaHinhDung(mon, hangToi, soLuong, topping = [], hangTop = () => hangToi, co = '', dangGv = false) {
  const so = (n) => typeof n === 'number' && Number.isFinite(n);
  const g = giaMotLy(mon, hangToi, sachCo(co), dangGv); // v54: giá ưu đãi của khách (cỡ Thường); v55: giá của cỡ đã chọn — null (không có số đúng) → ẩn
  if (!so(g)) return null;
  const tops = toppingCua(mon);
  const them = (topping || []).reduce((s, t) => { const x = tops.find((y) => y.ma === t.ma); const gt = x && giaToppingChoKhach(x, hangTop(x.ma)); return s + (so(gt) ? gt * t.so_phan : 0); }, 0);
  return (g + them) * soLuong;
}
/** Hạng tính giá topping `ma`: mã đó nằm trong Giờ vàng đang chạy → null (giá gốc, như món); còn lại hạng khách. App không tự giảm Giờ vàng — POS lo. */
export const hangTopCua = (tt, maGv, hangToi) => (ma) => (tt && tt.pha === 'dang' && maGv && maGv.has(ma) ? null : hangToi);

const phanGhiChu = (o) => String(o || '').split(',').map((x) => x.trim()).filter(Boolean);
/** Vị trí các phần của nút `chu` (nút quán cài có thể chứa dấu phẩy, vd "Ít đá, ít ngọt") nằm liền nhau trong `phan`; không có → -1. */
function viTriNut(phan, chu) {
  const cp = phanGhiChu(chu);
  if (!cp.length) return -1;
  for (let i = 0; i + cp.length <= phan.length; i += 1) if (cp.every((x, j) => phan[i + j] === x)) return i;
  return -1;
}
/** Ghi chú có chứa đúng chữ nút `chu` không (so theo phần tách bằng dấu phẩy) — nút ghi chú nhanh sáng theo chữ trong ô. */
export const ghiChuNhanhCo = (o, chu) => viTriNut(phanGhiChu(o), chu) >= 0;
/** Chạm nút ghi chú nhanh: có → bỏ đúng các phần của nút; chưa có → ghép ", " ở cuối, vượt GHI_CHU_TOI_DA thì giữ nguyên. */
export function doiGhiChuNhanh(o, chu) {
  const phan = phanGhiChu(o);
  const i = viTriNut(phan, chu);
  if (i >= 0) return [...phan.slice(0, i), ...phan.slice(i + phanGhiChu(chu).length)].join(', ');
  const moi = [...phan, ...phanGhiChu(chu)].join(', ');
  return moi.length <= GHI_CHU_TOI_DA ? moi : String(o || '');
}
