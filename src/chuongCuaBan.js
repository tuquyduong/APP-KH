// Cài đặt "Chuông của bạn" (KH-NHAC-3, chủ quán 28.12.2026): chuông mặc định cho nhắc MỚI + số lần kêu dùng chung — MỘT chỗ. Chỉ trên máy khách, khoá `kh_chuong` = { mac: { id, ten } | null, lan }.
// Âm thanh ở IndexedDB (tiengNhac.js); việc / thuốc chỉ giữ { id, ten } của chuông. Xoá cùng mọi dữ liệu khách ở luuMay.js; không vào tệp chuyển dữ liệu (âm thanh không đi theo tệp).
import { ghiAmDuocPhep, soLanLap, tiengDoc } from './tiengNhac.js';
import { ndHien } from './noiDung/nd.js';
import { gioThuocChuaUong } from './kehoachLap.js';

export const KHOA_CHUONG = 'kh_chuong';
const kho = () => localStorage;
const lay = (k) => (typeof k === 'function' ? k() : k);
const doc = (tho) => {
  let o = null;
  try { o = JSON.parse(tho); } catch { /* bản lưu hỏng: về mặc định */ }
  return { mac: tiengDoc(o && o.mac), lan: soLanLap(o && o.lan) };
};
let tho = null, ban = doc(null); // nhớ bản vừa đọc: useSyncExternalStore cần cùng một đối tượng khi chưa đổi

/** { mac: { id, ten } | null (= Chuông của App), lan: 1–3 }; chưa đặt / hỏng / kho chặn → { null, 2 }. */
export function docChuong(k = kho) {
  let moi = null;
  try { moi = lay(k).getItem(KHOA_CHUONG); } catch { /* kho chặn */ }
  if (moi !== tho) { tho = moi; ban = doc(moi); }
  return ban;
}
const nghe = new Set();
export const ngheChuong = (f) => { nghe.add(f); return () => nghe.delete(f); };
/** Đổi một phần cài đặt; kho chặn → false (màn KHÔNG được báo "đã đặt"). */
export function ghiChuong(doi, k = kho) {
  try { lay(k).setItem(KHOA_CHUONG, JSON.stringify({ ...docChuong(k), ...doi })); } catch { return false; }
  nghe.forEach((f) => f());
  return true;
}
/** Số lần kêu mỗi lần nhắc của MỌI chuông tự ghi (Chuông của App luôn kêu một lần). */
export const soLanKeu = () => docChuong().lan;
/** Chuông cho một nhắc MỚI: chuông mặc định; chưa biết khách là ai (`san` false) hoặc máy không dùng được chuông tự ghi (công tắc tắt, khung iPhone cũ) → null = Chuông của App. */
export const chuongChoNhacMoi = (san) => (san && ndHien('hien.kh.ghiAm') && ghiAmDuocPhep() ? docChuong().mac : null);
/** Lời nhắc uống thuốc giờ `g` ngày Julius `j`: cùng giờ nhiều thuốc = MỘT lời nhắc → { tieng } của thuốc đầu tiên có chuông riêng, còn bật nhắc và chưa uống; không có → {} (Chuông của App). */
export function chuongCuaGio(bang, g, j) {
  const co = bang.thuoc.find((t) => t.nhac && t.tieng && gioThuocChuaUong({ ...bang, thuoc: [t] }, j).includes(g));
  return co ? { tieng: co.tieng } : {};
}
/** Chuông `id` vừa đổi tên (`ten`) hoặc vừa xoá (`ten` = '') → sửa ở mọi chỗ đang dùng nó: việc, thuốc, lần hoãn (xoá = về Chuông của App). Không chỗ nào dùng → đúng bản cũ. */
export function doiChuongTrongBang(bang, id, ten) {
  const dung = (x) => !!x.tieng && x.tieng.id === id;
  const sua = (ds) => ds.map((x) => { if (!dung(x)) return x; const { tieng, ...con } = x; return ten ? { ...con, tieng: { id, ten } } : con; });
  const lui = bang.lui || [];
  if (![...bang.viec, ...bang.thuoc, ...lui].some(dung)) return bang;
  return { ...bang, viec: sua(bang.viec), thuoc: sua(bang.thuoc), lui: sua(lui) };
}
