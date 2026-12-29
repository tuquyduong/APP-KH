// Nhắc việc trong App Android bản mới (KH-AND-2): luật ĐẶT và luật XOÁ, đứng giữa App và cầu nối src/androidMay.js. Web thường, App iPhone, App Android bản cũ: không có cửa → không làm gì.
// Điều phải giữ: khách đăng xuất hay đổi khách thì nhắc và chuông của người trước KHÔNG được ở lại máy, kể cả khi lúc đó máy đang mất nối, hoặc khách bấm Đăng xuất ở Chrome
// ngoài App (App Android dùng chung kho với Chrome). Lệnh xoá chưa có máy trả lời "xong" thì ghi dấu trên máy, lần nối sau làm tiếp.
import { dongBoNhacMay, luuTiengNhac, mayCo, quyenNhacMay, xoaTiengNhac } from './androidMay.js';

/** Dấu của MÁY (không số, không mã, không phải dữ liệu khách → không ở luuMay.js, sống qua Đăng xuất): '1' = từng nối được với phần riêng; hai chữ còn lại = kèm lệnh xoá chưa xong. */
export const KHOA_MAY_NHAC = 'kh_may_nhac_android';
const TUNG_NOI = '1', CON_XOA_TIENG = 'xoa_tieng', CON_XOA_HET = 'xoa_het';
const docDau = () => { try { return localStorage.getItem(KHOA_MAY_NHAC) || ''; } catch { return ''; } };
const ghiDau = (v) => { try { localStorage.setItem(KHOA_MAY_NHAC, v); } catch { /* kho chặn: chỉ không nhớ */ } };
const xong = (r) => !r.loi && !r.bo_qua;

/** Máy này từng nối được: phân biệt App Android bản mới đang mất nối với bản cũ (bản cũ không có gì để bật lại). */
export const tungNoiMay = () => docDau() !== '';
/** Đang nối với phần riêng của App Android và đặt nhắc được. */
export const dangNoiMay = () => mayCo('dongBoNhacMay');

// ----- xoá -----
let lanXoa = 0;
/** Lấy TRƯỚC một việc dài rồi so lại: khác là máy vừa được xoá sạch, phải thôi. */
export const soLanXoa = () => lanXoa;
/** Xoá HẾT nhắc và chuông trong máy (đăng xuất, đổi khách, xoá Kế hoạch). Ghi dấu TRƯỚC, máy trả lời xong cả hai lệnh mới bỏ dấu. */
export async function xoaHetMay() {
  if (!docDau() && !dangNoiMay()) return;
  const lan = ++lanXoa;
  lanDat++; daDat = new Map();
  ghiDau(CON_XOA_HET);
  const r = await Promise.all([dongBoNhacMay([]), xoaTiengNhac()]);
  if (lan === lanXoa && r.every(xong)) ghiDau(TUNG_NOI);
}
/** Khách xoá một chuông. Máy chưa làm được thì lần nối sau xoá hết chuông trong máy, cái nào còn dùng App tự gửi lại. */
export async function xoaTiengMay(id) {
  if (!xong(await xoaTiengNhac(id)) && docDau() === TUNG_NOI) ghiDau(CON_XOA_TIENG);
}
/** Gọi mỗi lần vừa nối xong hay quay lại App, TRƯỚC khi đặt nhắc: làm nốt lệnh xoá còn dở. Không có dấu (lần đầu, hoặc khách vừa xoá dữ liệu trình duyệt) thì không biết máy còn giữ gì của ai → xoá hết. */
export async function lamNotLenhXoa() {
  const dau = docDau();
  if (dau === CON_XOA_HET || !dau) { await xoaHetMay(); return; }
  const lan = lanXoa;
  if (dau === CON_XOA_TIENG && xong(await xoaTiengNhac()) && lan === lanXoa) ghiDau(TUNG_NOI);
}

// ----- đặt -----
let lanDat = 0;
let choDat = false;
/** App.jsx báo: có khách đang đăng nhập VÀ đã biết là ai. Chưa thì không đặt gì: hết phiên lúc hộp hỏi quyền đang mở, Kế hoạch vẫn còn trên máy (§8) nhưng nhắc không được quay lại. */
export const choPhepDat = (co) => { choDat = co; };
let daDat = new Map(); // id nhắc → "luc|chuông": máy chắc chắn kêu đúng giờ bằng đúng chuông đó
/** Máy đã nhận nhắc này và sẽ tự kêu đúng giờ đúng chuông chưa. Không chắc → false (App phát trong trang: thà kêu đôi còn hơn câm). */
export const mayDaDat = (id, luc, amThanh) => dangNoiMay() && daDat.get(id) === `${luc}|${amThanh}`;
let biTat = false; // khách tắt một chuông đang dùng trong Cài đặt của máy → màn Kế hoạch nói rõ
const nghe = new Set();
export const coChuongBiTat = () => biTat;
export const ngheChuongBiTat = (f) => { nghe.add(f); return () => nghe.delete(f); };
/**
 * Thay TOÀN BỘ nhắc trong máy. `guiLai(ds, moc)` gửi lại những chuông máy báo thiếu (khách cài lại App) rồi trả số chuông gửi được; gửi được cái nào thì đặt lại một lần cho chắc.
 * Lần gọi sau (kể cả lần xoá hết) luôn thắng lần trước: lần cũ trả lời muộn thì bỏ, không đặt lại.
 */
export async function dongBoMay(ds, guiLai, daGuiLai = false) {
  if (!choDat) return { bo_qua: true };
  const lan = ++lanDat, moc = lanXoa;
  daDat = new Map();
  const r = await dongBoNhacMay(ds);
  if (!xong(r)) return r;
  if (biTat !== !!r.tieng_tat) { biTat = !biTat; nghe.forEach((f) => f()); }
  if (r.thieu_tieng && !daGuiLai && await guiLai(r.thieu_tieng, moc) > 0) return lan === lanDat ? dongBoMay(ds, guiLai, true) : r;
  const q = await quyenNhacMay();
  if (lan === lanDat && q.quyen === 'cho_phep' && q.dung_gio && !q.bi_han_che) {
    const khongKeu = [...(r.thieu_tieng || []), ...(r.tieng_tat || [])];
    daDat = new Map(ds.filter((n) => n.am_thanh && !khongKeu.includes(n.am_thanh)).map((n) => [n.id, `${n.luc}|${n.am_thanh}`]));
  }
  return r;
}
/** Giao chuông vừa ghi cho máy. Máy đang mất nối thì thôi, KHÔNG phải lỗi: chuông đã nằm trong kho của App, lần nối sau máy báo thiếu thì gửi. */
export async function luuTiengMay(id, blob) {
  const r = await luuTiengNhac(id, blob);
  return r.loi === 'HET_GIO' ? { bo_qua: true } : r;
}

// ----- dải ở màn Kế hoạch (DaiNhacAndroid.jsx) -----
const KHOA_AN_DUNG_GIO = 'kh_an_dai_dung_gio'; // khách đã đóng dải mời giờ chính xác trên máy này
export const daAnDungGio = () => { try { return localStorage.getItem(KHOA_AN_DUNG_GIO) === '1'; } catch { return false; } };
export const anDungGio = () => { try { localStorage.setItem(KHOA_AN_DUNG_GIO, '1'); } catch { /* kho chặn: chỉ đóng trong lần mở này */ } };
/** Hàm thuần: tình trạng → tên dải phải hiện, hoặc ''. `q` = kết quả quyenNhacMay. */
export function chonDai({ may, quaHan, tungNoi, q, chuongTat, daAn }) {
  if (may === 'mat' || (quaHan && tungNoi && may === 'khong')) return 'matNoi';
  if (may !== 'noi' || !q || !q.quyen) return '';
  if (q.quyen !== 'cho_phep') return q.quyen === 'chua_hoi' ? 'quyen' : 'tuChoi';
  if (q.bi_han_che) return 'hanChe';
  if (chuongTat) return 'chuongTat';
  return !q.dung_gio && !daAn ? 'dungGio' : '';
}
