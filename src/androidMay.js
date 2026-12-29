// Cầu nối App web ↔ phần riêng của App Android (KH-AND-2) — CHỖ DUY NHẤT nói chuyện với phần riêng. Hợp đồng: thiet_ke/HOP_DONG_CAU_NOI_ANDROID.md (bản chép; gốc ở kho APP-KH-ANDROID).
// Tên hàm, dạng trả về giống src/iphone.js. Chrome đưa cửa (một MessagePort) cho trang sau khi tải xong; không có cửa (web thường, App Android bản cũ, Chrome cũ, App iPhone) thì
// mọi hàm trả { bo_qua: true }, không đổi gì. KHÔNG ghi tên việc ra nhật ký.
import { base64Cua } from './iphone.js';

/** Tên người gửi do Chrome xác nhận: Chrome cũ ghi kèm mã gói, Chrome mới chỉ ghi tên miền. So NGUYÊN chuỗi, khác là không nhận. */
const GOC_APP = ['android-app://tuquyduong.com/com.tuquyduong.app', 'android-app://tuquyduong.com'];
const CHAO_NHIEU_NHAT = 20;
const TOI_DA_NHAC = 60;
const DOAN_TIENG = 72000; // byte mỗi phần → 96.000 chữ base64, một tin tối đa 100.000 chữ
const TIENG_NANG_NHAT = 1500000;
const MA_TIENG = /^[A-Za-z0-9_-]{1,40}$/;
const AM_THANH = /^tqd_tieng_[A-Za-z0-9_-]{1,40}$/;
const BO_QUA = { bo_qua: true };
/** Đợi bao lâu (mili giây). Đối tượng để bài thử rút ngắn. */
export const HAN = { chao: 500, goi: 5000 };

let cua = null, khung = null, trangThai = 'khong'; // khong: chưa từng có cửa · dang_noi · noi · mat: có cửa mà phần riêng không trả lời
let soGoi = 0, lanChao = 0, dangChao = false;
let lanNoi = 0, coRot = false, daBaoRot = false; // có lời gọi bị rơi (phần riêng im một lúc rồi sống lại trên cùng cửa) → nối lại được thì báo App làm lại, mỗi cửa / mỗi lần khách quay lại chỉ MỘT lần kẻo lặp mãi
const dangLuu = new Set(); // các lần lưu tiếng đang gửi dở hoặc đợi tới lượt: { id, huy }
let hangTieng = Promise.resolve(); // máy chỉ nhận MỘT tiếng một lúc (hợp đồng 3.3): hai tiếng gửi xen nhau thì hỏng cả hai → xếp hàng
const cho = new Map(); // số của lời gọi → hàm nhận trả lời
const nghe = new Set();

function doiTrangThai(moi) {
  if (moi === trangThai) return;
  trangThai = moi;
  nghe.forEach((f) => f(moi));
}
export const trangThaiMay = () => trangThai;
/** Tăng mỗi khi App phải làm lại từ đầu (xoá nốt, đặt lại nhắc): vừa có cửa, hoặc máy vừa sống lại sau khi làm rơi lời gọi. */
export const soLanNoi = () => lanNoi;
/** Báo mỗi khi trạng thái đổi (nối xong thì App đồng bộ lại nhắc). Trả hàm gỡ. */
export const ngheMay = (f) => { nghe.add(f); return () => nghe.delete(f); };
/** Phần riêng bản này làm được hàm `ham` không (bản cũ hơn thì App ẩn phần đó). */
export const mayCo = (ham) => trangThai === 'noi' && khung.ham.includes(ham);

function nhanTra(e) {
  let t;
  try { t = JSON.parse(e.data); } catch { return; }
  if (!t || t.tqd !== 1 || !cho.has(t.so)) return;
  const xong = cho.get(t.so);
  cho.delete(t.so);
  xong(t.loi ? { loi: String(t.loi) } : t.ket && typeof t.ket === 'object' ? t.ket : { loi: 'LOI' });
}
function guiTin(ham, du_lieu, han) {
  const so = ++soGoi;
  return new Promise((xong) => {
    const hen = setTimeout(() => { cho.delete(so); xong({ loi: 'HET_GIO' }); }, han);
    cho.set(so, (r) => { clearTimeout(hen); xong(r); });
    cua.postMessage(JSON.stringify({ tqd: 1, so, ham, du_lieu }));
  });
}
/** Chào tới khi có trả lời (cửa vừa mở thì tin gửi ngay có thể mất im lặng). Cửa mới tới hay lần chào mới hơn thì lần này bỏ. */
async function chao() {
  const lan = ++lanChao;
  dangChao = true;
  for (let i = 0; i < CHAO_NHIEU_NHAT; i++) {
    const r = await guiTin('thongTinKhung', {}, HAN.chao);
    if (lan !== lanChao) return;
    if (!r.loi && Array.isArray(r.ham)) {
      dangChao = false; khung = r;
      if (trangThai !== 'noi') { lanNoi++; doiTrangThai('noi'); } else if (coRot && !daBaoRot) { daBaoRot = true; lanNoi++; nghe.forEach((f) => f('noi')); }
      coRot = false;
      return;
    }
  }
  dangChao = false;
  doiTrangThai('mat');
}
function nhanCua(e) {
  const c = e.ports && e.ports[0];
  if (!c || !GOC_APP.includes(e.origin)) return;
  if (cua) cua.close();
  cua = c;
  cua.onmessage = nhanTra;
  daBaoRot = false;
  doiTrangThai('dang_noi');
  chao();
}
/** Trang hiện ra lại: khách có thể vừa buộc dừng App, cửa cũ im mà không báo. Hỏi lại, không có trả lời thì thành "mat". Đang hỏi dở thì thôi: hỏi chồng là đếm lại từ đầu, lâu mới biết đã mất. */
export function hoiLai() { if (cua && !dangChao) chao(); }
/** Gọi một lần lúc khởi động, TRƯỚC khi trang tải xong. Trả hàm gỡ. */
export function batDauMay(w = window) {
  const hienLai = () => { if (w.document.visibilityState === 'visible') { daBaoRot = false; hoiLai(); } };
  w.addEventListener('message', nhanCua);
  w.document.addEventListener('visibilitychange', hienLai);
  return () => { w.removeEventListener('message', nhanCua); w.document.removeEventListener('visibilitychange', hienLai); };
}
/** Liên kết "Nối lại": khách phải CHẠM thì Chrome mới cho mở. Trang tải lại từ đầu nên phải lưu việc đang gõ dở trước. */
export const duongNoiLai = (duong) => `intent://tuquyduong.com${duong}#Intent;scheme=https;package=com.tuquyduong.app;end`;

async function goi(ham, du_lieu = {}) {
  if (!mayCo(ham)) return trangThai === 'mat' ? { loi: 'HET_GIO' } : BO_QUA;
  const r = await guiTin(ham, du_lieu, HAN.goi);
  if (r.loi === 'HET_GIO') { coRot = true; hoiLai(); }
  return r;
}

// ----- nhắc việc -----
/** @param {string} web Notification.permission: phần riêng không phân biệt được "chưa hỏi" với "đã từ chối". Web `granted` mà máy chưa cho (Chrome cũ có hộp hỏi riêng) thì cũng phải mở Cài đặt. */
export async function quyenNhacMay(web = globalThis.Notification && globalThis.Notification.permission) {
  const r = await goi('quyenNhacMay');
  if (r.loi || r.bo_qua) return r;
  return { ...r, quyen: r.quyen === 'cho_phep' ? 'cho_phep' : web === 'default' ? 'chua_hoi' : 'tu_choi' };
}
/**
 * CHỈ gọi trong cú chạm của khách. `hoi` mở hộp hỏi của trình duyệt rồi trả kết quả của nó; hàm hỏi nằm ở src/thongBaoDay.js, chỗ duy nhất được hỏi quyền thông báo.
 * Trình duyệt nói `granted` chưa chắc máy đã cho, nên xong là BẮT BUỘC hỏi lại máy.
 */
export async function xinQuyenNhacMay(hoi) {
  if (!mayCo('quyenNhacMay')) return BO_QUA;
  let web;
  try { web = await hoi(); } catch { return { loi: 'LOI' }; }
  return quyenNhacMay(web);
}
/** Thay TOÀN BỘ nhắc trong máy; `[]` là xoá hết (đăng xuất, đổi khách). Lần gọi sau luôn thay lần trước: máy nhận theo đúng thứ tự gửi. */
export function dongBoNhacMay(ds) {
  return goi('dongBoNhacMay', { ds: ds.slice(0, TOI_DA_NHAC).map(({ id, tieu_de, noi_dung, luc, duong_dan, am_thanh, lan }) => ({
    id, tieu_de, noi_dung, luc, duong_dan, ...(AM_THANH.test(am_thanh) ? { am_thanh } : {}), ...(lan > 1 ? { lan } : {}),
  })) });
}
/** @param {'thong_bao' | 'dung_gio' | 'app'} muc */
export const moCaiDatApp = (muc) => goi('moCaiDatApp', { muc });

// ----- chuông của bạn -----
/** Tên chuông của tiếng `id` trong App Android (khác iPhone: không có đuôi). */
export const tenAmThanh = (id) => `tqd_tieng_${id}`;
/** Giao một tiếng vừa ghi cho máy → { am_thanh, giay } | { loi }. Khách xoá hết tiếng (đăng xuất) giữa chừng thì bỏ hẳn: gửi lại là tiếng của khách trước quay về máy. */
export async function luuTiengNhac(id, blob) {
  if (!mayCo('luuTiengNhac')) return goi('luuTiengNhac');
  if (typeof id !== 'string' || !MA_TIENG.test(id) || !blob || !(blob.size > 0) || blob.size > TIENG_NANG_NHAT) return { loi: 'LOI' };
  const viec = { id, huy: false };
  dangLuu.add(viec);
  const luot = hangTieng.then(async () => {
    try { return await guiTieng(viec, new Uint8Array(await blob.arrayBuffer())); } catch { return { loi: 'LOI' }; } finally { dangLuu.delete(viec); }
  });
  hangTieng = luot;
  return luot;
}
async function guiTieng(viec, u) {
  const { id } = viec;
  const tong_phan = Math.ceil(u.length / DOAN_TIENG);
  for (let lan = 0; ; lan++) {
    let r, phan = 0;
    do {
      if (viec.huy) return { loi: 'HUY' };
      phan++;
      r = await goi('luuTiengNhac', { id, phan, tong_phan, du_lieu: base64Cua(u.subarray((phan - 1) * DOAN_TIENG, phan * DOAN_TIENG)) });
    } while (!r.loi && !r.bo_qua && phan < tong_phan);
    if (!r.loi && !r.bo_qua) return r.am_thanh === tenAmThanh(id) ? { am_thanh: r.am_thanh, giay: r.giay } : { loi: 'LOI' };
    const nenGuiLai = r.loi === 'HET_GIO' || (r.loi === 'LOI' && phan > 1); // phần riêng vừa bị tắt giữa chừng
    if (!nenGuiLai || lan > 0) return r.bo_qua ? { loi: 'HET_GIO' } : r;
  }
}
/** Có `id`: xoá một; không: xoá HẾT (đăng xuất, đổi khách, xoá Kế hoạch). */
export function xoaTiengNhac(id) {
  if (id !== undefined && (typeof id !== 'string' || !MA_TIENG.test(id))) return Promise.resolve({ loi: 'LOI' });
  dangLuu.forEach((v) => { if (id === undefined || v.id === id) v.huy = true; });
  return goi('xoaTiengNhac', id === undefined ? { tat_ca: true } : { id });
}
