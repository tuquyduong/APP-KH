// Combo trên App (KH-COMBO-1, hợp đồng v74 "Ghi chú v74") — MỘT chỗ đọc `combo[]` của /menu và các quy tắc chọn món (hàm thuần; bài thử cong_cu/thu_KHCOMBO1.js nạp thẳng).
// Combo = giá cố định, gồm nhiều ô; mỗi ô có món mặc định + món đổi được (`chenh` = tiền thêm). Cỡ CỐ ĐỊNH theo từng lựa chọn, khách không đổi cỡ.
// App KHÔNG tính tiền phải trả: giá ở đây chỉ để khách hình dung (giá quầy gửi + chênh + topping); số phải trả luôn từ POST /gio/bao-gia.
import { giaChoKhach, giaToppingChoKhach, CO_THUONG } from './giaHang.js';
import { toppingCua, boDau } from './menuLoc.js';

const chu = (s) => (typeof s === 'string' ? s.trim() : '');
const laTien = (n) => typeof n === 'number' && Number.isFinite(n) && n >= 0;
const mang = (x) => (Array.isArray(x) ? x : []);
const coSach = (co) => (chu(co) === CO_THUONG ? '' : chu(co));

/** Khoá của một lựa chọn trong ô: mã món + cỡ (trống = cỡ Thường — `co: null` và "thuong" là một). */
export const khoaChon = (x) => `${x.ma}|${coSach(x.co)}`;

const luaChon = (x, chenh) => (x && chu(x.ma) && chu(x.ten) && laTien(chenh) ? { ma: chu(x.ma), co: coSach(x.co), ten: chu(x.ten), chenh, conHang: x.con_hang !== false } : null);

/** Một ô POS → { ten, ds: [món mặc định (chênh 0), …món đổi] }; thiếu món mặc định → null. Lựa chọn hỏng / trùng bỏ. */
function docO(o) {
  const dau = o && luaChon(o.mac_dinh, 0);
  if (!dau) return null;
  const ds = [dau];
  for (const d of mang(o.doi)) { const x = luaChon(d, d && d.chenh); if (x && !ds.some((y) => khoaChon(y) === khoaChon(x))) ds.push(x); }
  return { ten: chu(o.ten), ds };
}

/**
 * `combo[]` của /menu → [{ ma, ten, anh, moTa, gia, gia_hang, giaLe, o[], muaKem[], motGia, tichDiem, choVoucher, hanDen, het }] giữ thứ tự POS.
 * Combo thiếu mã / tên / giá, hoặc có ô hỏng → bỏ CẢ combo (không vẽ combo thiếu món). POS cũ không có trường → [].
 */
export function docComboDs(dl) {
  const ra = [];
  for (const c of mang(dl && dl.combo)) {
    const ma = chu(c && c.ma), ten = chu(c && c.ten), o = mang(c && c.o).map(docO);
    if (!ma || !ten || !laTien(c.gia) || !o.length || o.some((x) => !x) || ra.some((x) => x.ma === ma)) continue;
    ra.push({
      ma, ten, anh: c.anh, moTa: chu(c.mo_ta), gia: c.gia, gia_hang: mang(c.gia_hang), giaLe: laTien(c.gia_le) && c.gia_le > c.gia ? c.gia_le : null, o,
      muaKem: mang(c.mua_kem).filter((x) => chu(x)), motGia: c.cong_giam_hang === false, tichDiem: c.tich_diem !== false, choVoucher: c.cho_voucher !== false,
      hanDen: /^\d{4}-\d{2}-\d{2}$/.test(chu(c.han_den)) ? c.han_den : '', het: c.het_hang === true || o.some((x) => x.ds.every((y) => !y.conHang)),
    });
  }
  return ra;
}

/** Combo có tên, hoặc có món bên trong, chứa `tu` (không dấu cũng ra); ô trống → giữ nguyên. */
export function timCombo(ds, tu) {
  const k = boDau(tu).trim();
  return k ? ds.filter((c) => boDau(c.ten).includes(k) || c.o.some((o) => boDau(o.ds[0].ten).includes(k))) : ds;
}

/** Lựa chọn đang bán ứng với `x` ({ ma, co }) trong ô thứ `i`; không còn → null. */
export const timLuaChon = (combo, i, x) => (combo && combo.o[i] && x ? combo.o[i].ds.find((y) => khoaChon(y) === khoaChon(x)) : null) || null;
/** Lựa chọn hiện sẵn của một ô: món mặc định, hết hàng thì món đầu tiên còn; không còn món nào → món mặc định. */
export const chonSan = (o) => o.ds.find((x) => x.conHang) || o.ds[0];

/**
 * Lựa chọn của một dòng → [{ ma, co?, topping? }] theo đúng thứ tự ô. Nhận cả dạng gửi POS (có `o`: 0…n−1, đủ và không trùng). Hỏng một ô → null (bỏ cả dòng).
 * `sachTopping` do giỏ đưa vào (cùng luật topping với món lẻ).
 */
export function sachChon(ds, sachTopping) {
  if (!Array.isArray(ds) || !ds.length) return null;
  const co = ds.some((x) => x && x.o !== undefined);
  const xep = co ? [...ds].sort((a, b) => (a && a.o) - (b && b.o)) : ds;
  if (co && !xep.every((x, i) => x && x.o === i)) return null;
  if (!xep.every((x) => x && typeof x.ma === 'string' && x.ma)) return null;
  return xep.map((x) => { const tp = sachTopping(x.topping), c = coSach(x.co); return { ma: x.ma, ...(c ? { co: c } : {}), ...(tp.length ? { topping: tp } : {}) }; });
}

/**
 * Dòng combo trong giỏ đối chiếu menu: { combo (null = không còn bán), luaChon[] (null = món không còn đổi được), chonLai, topHet[], monHet, coHet: false, conBan }.
 * `chonLai` = quán vừa đổi ô / bỏ món / món khách chọn vừa hết → khách bấm "Sửa món"; App KHÔNG tự đổi sang món khác.
 */
export function trangThaiCombo(dong, ds, dsCombo) {
  const combo = mang(dsCombo).find((c) => c.ma === dong.ma) || null;
  const lc = dong.chon.map((x, i) => timLuaChon(combo, i, x));
  const tops = dong.chon.map((x) => toppingCua(mang(ds).find((m) => m.ma === x.ma)));
  const topHet = [], monHet = !combo || combo.het;
  let topMat = false;
  dong.chon.forEach((x, i) => mang(x.topping).forEach((t) => {
    const y = tops[i].find((z) => z.ma === t.ma);
    if (!y) topMat = true; else if (y.con_hang === false && !topHet.some((z) => z.ma === y.ma)) topHet.push(y);
  }));
  const chonLai = !monHet && (combo.o.length !== dong.chon.length || lc.some((x) => !x || !x.conHang));
  return { combo, luaChon: lc, chonLai, topHet, monHet, coHet: false, conBan: !monHet && !chonLai && !topHet.length && !topMat };
}

/** Giá CHỈ để khách hình dung: (giá combo của khách quầy gửi + chênh + topping) × số suất. Thiếu lựa chọn → null (ẩn). `hangTop` như giaHinhDung của giỏ. */
export function giaHinhDungCombo(combo, hangToi, luaChonDs, chon, ds, soLuong = 1, hangTop = () => hangToi) {
  if (!combo || luaChonDs.some((x) => !x)) return null;
  const top = chon.reduce((s, x) => s + mang(x.topping).reduce((t, p) => {
    const y = toppingCua(mang(ds).find((m) => m.ma === x.ma)).find((z) => z.ma === p.ma);
    return t + (y ? giaToppingChoKhach(y, hangTop(y.ma)) * p.so_phan : 0);
  }, 0), 0);
  return (giaChoKhach(combo, hangToi) + luaChonDs.reduce((s, x) => s + x.chenh, 0) + top) * soLuong;
}

/** `thanh_phan[]` của dòng combo ở báo giá / đơn → [{ ma, co, ten, chenh, topping (thô) }]; không phải dòng combo → null. */
export const docThanhPhan = (m) => (m && Array.isArray(m.thanh_phan)
  ? m.thanh_phan.filter((x) => x && chu(x.ten)).map((x) => ({ ma: chu(x.ma), co: coSach(x.co), ten: chu(x.ten), chenh: laTien(x.chenh) ? x.chenh : 0, topping: mang(x.topping) })) : null);
