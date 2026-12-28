// Kho nội dung App KH — MỘT tệp nói chuyện với kho /api/nd (hợp đồng RIÊNG thiet_ke/HOP_DONG_API_ND.md v2; POS giữ hộ — CLAUDE.md §11).
// Sau này tách máy chủ (KH-TACH-1) chỉ đổi MỘT địa chỉ: biến VITE_ND_API (thiếu → cùng gốc với VITE_POS_API + /api/nd — VITE_POS_API là GỐC máy,
// dinhDang.ghepDiaChi tự thêm /api/kh). Lệnh fetch thật ở src/api.js (goiKho).
//   Khách: bản gần nhất trên máy (`kh_nd_ban`, nội dung CÔNG KHAI — không thuộc luuMay.js, giữ khi đăng xuất / đổi khách) → datBanNoiDung TRƯỚC lần vẽ đầu;
//          rồi hỏi "có số bản mới không" MỘT lần lúc mở + khi quay lại App sau ≥ PHUT_KIEM phút. Lỗi / không mạng → giữ bản đang có, không báo.
//   Quản trị: vé (`POST /dang-nhap`) chỉ ở sessionStorage (đóng tab là thoát; không localStorage, không mật khẩu). quyen[] chỉ để ẩn / hiện nút — máy chủ quyết.
import { goiKho, datCheDoSua } from '../api.js';
import { datBanNoiDung, banDangDung, datLopNhap, datGocAnh } from './nd.js';
import { denLucKiem } from '../dangKySW.js'; // cùng luật "quay lại sau ≥ PHUT_KIEM phút" với tự lên bản App

const ENV = import.meta.env || {};
/** Địa chỉ kho (thuần — bài thử nạp thẳng). */
export function diaChiKho(env) {
  const bo = (s) => (typeof s === 'string' ? s.trim().replace(/\/+$/, '') : '');
  return bo(env.VITE_ND_API) || `${bo(env.VITE_POS_API)}/api/nd`;
}
export const DIA_CHI_KHO = diaChiKho(ENV);

/** Giới hạn App kiểm TRƯỚC khi gửi — đúng số `gioi_han` của hợp đồng (bài thử so). */
export const GIOI_HAN = { khoa_toi_da: 80, ban_toi_da_byte: 1048576, anh_toi_da_byte: 512000, nhap_toan_bo_toi_da_byte: 52428800, ghi_chu_toi_da: 500 };

const KHOA_BAN_MAY = 'kh_nd_ban';
const KHOA_VE = 'nd_ve';
const KHOA_SUA = 'nd_sua';
const KHOA_MAY_QT = 'kh_may_quan_tri'; // dấu "máy này từng vào /admin" (KH-ADMIN-3a, chủ quán 26.12) — chỉ '1', KHÔNG vé / tên / số; chỉ để hiện nút ở Tài khoản, không cấp quyền gì
const thu = (f, du) => { try { return f(); } catch { return du; } };
let veBoNho = null; // sessionStorage bị chặn → chỉ giữ trong trang
let khiHetVe = () => {
  const p = location.pathname + location.search;
  location.assign(`/admin?tiep=${encodeURIComponent(p)}`);
};
export const datKhiHetVe = (f) => { khiHetVe = f; };

// ----- vé quản trị -----
export function docVe() {
  const v = thu(() => JSON.parse(sessionStorage.getItem(KHOA_VE)), null) || veBoNho;
  return v && typeof v.ve === 'string' && v.ve ? v : null;
}
export function luuVe(v) {
  const gon = { ve: v.ve, het_han: v.het_han || '', quyen: Array.isArray(v.quyen) ? v.quyen : [], nguoi: v.nguoi || {} };
  veBoNho = gon;
  thu(() => sessionStorage.setItem(KHOA_VE, JSON.stringify(gon)));
}
export function xoaVe() { veBoNho = null; thu(() => sessionStorage.removeItem(KHOA_VE)); }
export const coVe = () => !!docVe();
export const coQuyen = (q) => { const v = docVe(); return !!v && v.quyen.includes(q); };

// ----- cờ Chế độ sửa (giữ khi tải lại trang, còn vé) -----
let suaBoNho = false;
export const dangSua = () => coVe() && (thu(() => sessionStorage.getItem(KHOA_SUA) === '1', false) || suaBoNho);
export function batSua(b) {
  suaBoNho = !!b;
  thu(() => (b ? sessionStorage.setItem(KHOA_SUA, '1') : sessionStorage.removeItem(KHOA_SUA)));
  datCheDoSua(dangSua());
  if (!dangSua()) datLopNhap(null);
}
/** Thoát quản trị (nút "Thoát quản trị" ở /admin và nút "✕ Thoát" trên thanh Chế độ sửa): xoá vé + tắt sửa + bỏ lớp nháp. */
export function thoatQuanTri() { xoaVe(); batSua(false); }

// ----- máy của người quản trị: nút "Chỉnh sửa App" ở Tài khoản -----
export const mayQuanTri = () => thu(() => localStorage.getItem(KHOA_MAY_QT) === '1', false);
/** CHỈ nút "Thoát quản trị" ở /admin gọi: máy này thôi hiện nút ("✕ Thoát" trên thanh sửa và vé hết hạn giữ dấu). */
export const quenMayQuanTri = () => thu(() => localStorage.removeItem(KHOA_MAY_QT));

// ----- bản nội dung của khách -----
const ghiMay = (b) => thu(() => localStorage.setItem(KHOA_BAN_MAY, JSON.stringify({ so_ban: b.so_ban, gia_tri: b.gia_tri })));
/** Đọc bản trên máy (ĐỒNG BỘ, trước lần vẽ đầu) + bật chặn ghi nếu đang sửa (có vé + cờ). */
export function napBanMay() {
  datGocAnh(DIA_CHI_KHO);
  const b = thu(() => JSON.parse(localStorage.getItem(KHOA_BAN_MAY)), null);
  datBanNoiDung(b && typeof b === 'object' ? b : null);
  const sua = dangSua();
  datCheDoSua(sua);
  datLopNhap(sua ? {} : null);
}
/** Hỏi kho có bản mới không (một lần). Bản khác → áp + lưu máy. Lỗi → im. */
export async function hoiBanMoi() {
  const co = banDangDung().so_ban;
  try {
    const d = await goiCong('GET', `/ban-dang-chay?co=${co}`);
    if (d.khong_doi || !d.gia_tri || typeof d.gia_tri !== 'object') return;
    const b = { so_ban: d.so_ban, gia_tri: d.gia_tri };
    datBanNoiDung(b);
    ghiMay(b);
  } catch { /* giữ bản đang có */ }
}
/** Mở App: nạp bản máy, hỏi một lần, rồi hỏi lại khi quay lại sau ≥ PHUT_KIEM phút (dangKySW.denLucKiem). */
export function batDauNoiDung() {
  napBanMay();
  hoiBanMoi();
  // Back / Forward trả lại trang cũ đang "đông" (bfcache) mà lúc rời đi đã bật sửa (nút "Chỉnh sửa App") → tải lại: không thì trang trông bình thường nhưng mọi lệnh ghi vẫn bị chặn
  if (globalThis.addEventListener) globalThis.addEventListener('pageshow', (e) => { if (e.persisted && suaBoNho) location.reload(); });
  let lucAn = 0, lanKiem = Date.now();
  document.addEventListener('visibilitychange', () => {
    const bay = Date.now();
    if (document.visibilityState !== 'visible') { lucAn = bay; return; }
    if (denLucKiem(lucAn, lanKiem, bay)) { lanKiem = bay; hoiBanMoi(); }
  });
}

// ----- nháp bỏ tạm lúc "chỉ đăng phần chưa hẹn" (KH-HEN-1): nội dung App, không phải dữ liệu khách; cất tới khi lưu trả xong -----
const KHOA_GIU = 'nd_giu'; // [{ khoa, gia_tri, luc }] — `luc` = lệnh gần nhất của lượt đang giữ nó (ms); 0 = lượt đó xong rồi, lưu trả ngay được
const GIU_CHO = 60000; // ms: lượt đăng ở tab khác có thể đang chạy → chưa vội lưu trả (lưu trả giữa chừng là đăng luôn cả chúng)
function docGiu() { const g = thu(() => JSON.parse(localStorage.getItem(KHOA_GIU)), null); return Array.isArray(g) ? g.filter((x) => x && typeof x.khoa === 'string') : []; }
const ghiGiu = (ds) => thu(() => (ds.length ? localStorage.setItem(KHOA_GIU, JSON.stringify(ds)) : localStorage.removeItem(KHOA_GIU)));
const boKhoiGiu = (khoa) => ghiGiu(docGiu().filter((x) => x.khoa !== khoa));
/** Cất / làm mới hạn chờ của vài nháp; phần tab khác đang cất giữ nguyên. */
function catGiu(ds, luc) { const k = new Set(ds.map((x) => x.khoa)); ghiGiu([...docGiu().filter((x) => !k.has(x.khoa)), ...ds.map((x) => ({ khoa: x.khoa, gia_tri: x.gia_tri, luc }))]); }

// ----- cửa của hợp đồng -----
const goiCong = (pt, duong, than) => goiKho(DIA_CHI_KHO + duong, pt, than, '');
async function goiQT(pt, duong, than) {
  const v = docVe();
  try {
    return await goiKho(DIA_CHI_KHO + duong, pt, than, v ? v.ve : '');
  } catch (e) {
    if (e.status === 401 && v) { thoatQuanTri(); khiHetVe(); }
    throw e;
  }
}
const ma = (s) => encodeURIComponent(s);

export async function dangNhapQT(ten, matKhau) {
  const d = await goiCong('POST', '/dang-nhap', { ten_dang_nhap: ten, mat_khau: matKhau });
  luuVe(d);
  thu(() => localStorage.setItem(KHOA_MAY_QT, '1'));
  return d;
}
export const layBanDangChay = () => goiCong('GET', '/ban-dang-chay');
/**
 * Đọc nháp. Lượt đăng trước bỏ dở còn nháp cất trên máy này → lưu trả rồi đọc lại. Ai đó đã lưu nháp mới cho chỗ ấy → giữ bản của họ.
 * Kèm `daTra` = số nháp vừa lấy lại, `conLai` = số nháp còn cất (chưa trả được, hoặc lượt kia còn trong hạn chờ).
 */
export const layNhap = () => (docGiu().length && coQuyen('nd_sua') ? (luotTra = luotTra.catch(() => {}).then(docVaTra)) : goiQT('GET', '/nhap'));
let luotTra = Promise.resolve(); // đang có nháp cất: các lần đọc xếp hàng, lần sau thấy đủ nháp lần trước vừa trả
async function docVaTra() {
  const d = await goiQT('GET', '/nhap'), co = new Set((d.nhap || []).map((x) => x.khoa));
  let daTra = 0, conLai = 0;
  for (const x of docGiu()) {
    if (Date.now() - x.luc < GIU_CHO) { conLai++; continue; }
    if (!co.has(x.khoa)) {
      try { await luuNhap(x.khoa, x.gia_tri, d.so_ban); daTra++; } catch (e) { if (e.status !== 400) { conLai++; continue; } } // chỉ thôi cất khi khoá / giá trị sai luật (400); máy chủ bận (409 KHO_BAN), mất mạng, hết vé, thiếu quyền → giữ, lần sau thử lại
    }
    boKhoiGiu(x.khoa);
  }
  return { ...(daTra ? await goiQT('GET', '/nhap') : d), daTra, conLai };
}
export const luuNhap = (khoa, giaTri, banGoc) => goiQT('PUT', '/nhap', { khoa, gia_tri: giaTri, ban_goc: banGoc });
export const boNhap = (khoa) => goiQT('DELETE', `/nhap/${ma(khoa)}`);
/** Đăng ngay, hoặc HẸN GIỜ khi có `luc` ("YYYY-MM-DDTHH:mm:ss" giờ VN). Đăng ngay thì KHÔNG gửi trường `luc` (hợp đồng v2: null / rỗng → 400). */
export const capNhat = (banGoc, ghiChu, luc) => goiQT('POST', '/cap-nhat', { ban_goc: banGoc, ...(ghiChu ? { ghi_chu: ghiChu } : {}), ...(luc === undefined ? {} : { luc }) });
export const layHen = () => goiQT('GET', '/hen');
export const huyHen = (id) => goiQT('DELETE', `/hen/${ma(id)}`);
/**
 * Đăng / hẹn mà để riêng vài nháp (`giu`: đang chờ ở lịch khác): máy chủ luôn gửi MỌI nháp nên bỏ tạm các nháp đó, gửi, rồi lưu trả lại nguyên giá trị — kể cả khi gửi lỗi.
 * Trước khi bỏ, cất chúng trên máy này (KHOA_GIU): đóng trang / máy chủ hỏng giữa chừng thì lần đọc nháp sau (layNhap) tự lưu trả.
 * Trả câu trả lời của máy chủ + `mat` = số nháp chưa lưu trả được (đã thử hai lần), `giuMay` = các nháp đó còn cất trên máy. Gửi lỗi → lỗi ném ra cũng mang hai số này.
 */
export async function dangNoiDung({ soBan, ghiChu, luc, giu = [] }) {
  const daBo = [], chua = [];
  let kq = {}, loi = null;
  const giuTiep = () => { if (giu.length) catGiu(giu, Date.now()); }; // hạn chờ tính từ lệnh gần nhất: lịch nhiều chỗ bỏ lần lượt
  try {
    for (const x of giu) {
      giuTiep();
      daBo.push(x); // trước khi gọi: mất mạng lúc chờ trả lời thì máy chủ có thể ĐÃ bỏ
      try { await boNhap(x.khoa); } catch (e) { if (e.status >= 400 && e.status < 500) daBo.pop(); throw e; }
    }
    giuTiep();
    kq = await capNhat(soBan, ghiChu, luc);
  } catch (e) { loi = e; }
  for (const x of giu) {
    const tra = () => luuNhap(x.khoa, x.gia_tri, kq.so_ban || soBan);
    if (daBo.includes(x)) try { await tra().catch(tra); } catch { chua.push(x); continue; }
    boKhoiGiu(x.khoa); // đã trả, hoặc chưa hề bỏ
  }
  if (chua.length) catGiu(chua, 0); // lượt này xong: lần đọc nháp sau lưu trả ngay
  const them = { mat: chua.length, giuMay: chua.length > 0 && docGiu().some((x) => x.khoa === chua[0].khoa) };
  if (loi) throw Object.assign(loi, them);
  return { ...kq, ...them };
}
export const layDsPhienBan = () => goiQT('GET', '/phien-ban');
export const layPhienBan = (so) => goiQT('GET', `/phien-ban/${ma(so)}`);
export const quayLai = (so, banGoc, ghiChu) => goiQT('POST', '/quay-lai', { so, ban_goc: banGoc, ...(ghiChu ? { ghi_chu: ghiChu } : {}) });
export function taiAnhLen(tep, ten) {
  const f = new FormData();
  f.append('anh', tep, ten);
  return goiQT('POST', '/anh', f);
}
export const xuatToanBo = () => goiQT('GET', '/xuat');
export const nhapToanBo = (tep) => goiQT('POST', '/nhap-toan-bo', tep);
