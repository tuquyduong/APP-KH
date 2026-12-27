// Ba nấc của sáu tiện ích trong Lịch (KH-TIENICH-BT, chủ quán 27.12.2026): 'mo' dùng bình thường · 'sap' ô mờ + "Sắp ra mắt", chưa mở được · 'an' không thấy ô. Đặt ở /admin.
// Tiện ích không ở nấc 'mo' thì cũng THÔI hiện ở "Sắp tới" và THÔI nhắc; dữ liệu khách đã ghi trên máy giữ nguyên, mở lại là có đủ.
import { ndNac } from './noiDung/nd.js';
import { bangDeHien } from './appAndroid.js';

export const KHOA_NAC = { theomua: 'hien.ocTheoMua', vankhan: 'hien.ocVanKhan', ngaycannho: 'hien.ocNgayNho', xeco: 'hien.ocXe', uongthuoc: 'hien.ocThuoc', chuky: 'hien.ocChuKy' };
/** Nấc đặt ở /admin (chưa tính luật App Android và xưng hô — xem ocNac ở dungKeHoach.js). */
export const nacDat = (id) => ndNac(KHOA_NAC[id]);
export const dangMo = (id) => nacDat(id) === 'mo';
/** Chữ gộp sáu nấc: đổi nấc giữa phiên thì App.jsx đồng bộ lại nhắc trên iPhone. */
export const dauNac = () => Object.keys(KHOA_NAC).map(nacDat).join();

/** Bản Kế hoạch để HIỆN và NHẮC: bỏ phần của tiện ích chưa mở (và luật App Android). Chỉ để tính, không bao giờ lưu bản này. */
export function bangDangMo(bangGoc) {
  const b = bangDeHien(bangGoc), bo = {};
  if (!dangMo('ngaycannho')) bo.nguoi = [];
  if (!dangMo('vankhan')) bo.vk = { ...b.vk, nhac: {} };
  if (!dangMo('xeco')) bo.xe = [];
  if (!dangMo('uongthuoc')) bo.thuoc = [];
  if (!dangMo('chuky')) bo.chuKy = { ...b.chuKy, bat: false };
  return Object.keys(bo).length ? { ...b, ...bo } : b;
}
