// Tiếng nhắc việc khách TỰ GHI ÂM (KH-NHAC-2) — chỗ DUY NHẤT của App chạm micro (getUserMedia / MediaRecorder), kho IndexedDB tiếng ghi âm và việc phát tiếng.
// Tiếng ghi âm CHỈ ở máy khách (IndexedDB `kh_tieng_nhac`; tệp lớn nên không dùng localStorage): KHÔNG gửi đi đâu, không vào tệp chuyển dữ liệu. Việc ở `kh_kehoach` chỉ giữ
// `tieng: { id, ten }` (không có âm thanh); số lần kêu là cài đặt chung ở chuongCuaBan.js. Xoá kho khi Đăng xuất / khách khác đăng nhập (luuMay.js) và khi khách bấm xoá. Hết phiên (401) không xoá.
// App iPhone (KH-IOS-GHIAM, cầu nối v3): ghi âm như web (MediaRecorder trong khung), Lưu → IndexedDB + giao khung làm chuông nhắc (hàm 16), xoá → hàm 17.
// App Android bản mới (KH-AND-2): cũng vậy, qua src/nhacAndroid.js (chưa nối được với máy thì để dành, lần nối sau gửi).
// Chỉ khi khung báo cau_noi >= 3 VÀ công tắc /admin `hien.ip.ghiAm` bật; khung cũ → ẩn như trước. Không tự viết lời gọi khung: mọi lời gọi qua src/iphone.js.
import { trongAppIphone, daBietKhungV3, khungV3, luuTiengNhac, xoaTiengNhac } from './iphone.js';
import { tenAmThanh as tenAmThanhAndroid } from './androidMay.js';
import { luuTiengMay, soLanXoa, xoaHetMay, xoaTiengMay } from './nhacAndroid.js';
import { ndHien } from './noiDung/nd.js';

export const TIENG_TOI_DA_GIAY = 25; // một tiếng ghi tối đa; tới đó tự dừng
export const LAP_GIAY = 30; // cách nhau giữa hai lần phát (tính từ lúc bắt đầu lần trước)
export const LAP_TOI_THIEU = 1;
export const LAP_TOI_DA = 3;
export const LAP_MAC_DINH = 2;
export const TEN_TIENG_TOI_DA = 30;
export const TIENG_TOI_DA = 10; // số tiếng giữ trên một máy
export const KHO_TIENG = 'kh_tieng_nhac';
const BANG = 'tieng';
const MA_HOP_LE = /^[A-Za-z0-9_-]{1,40}$/;
const KIEU_AM = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];

// ----- hàm thuần -----
/** Số lần lặp: số nguyên 1–3 (ngoài khoảng → kẹp); thiếu / không phải số nguyên → mặc định 2. */
export const soLanLap = (n) => (Number.isInteger(n) ? Math.min(LAP_TOI_DA, Math.max(LAP_TOI_THIEU, n)) : LAP_MAC_DINH);
/** Các mốc phát (giây kể từ lúc tới giờ nhắc): [0], [0,30] hoặc [0,30,60]. */
export const lichLap = (lan) => Array.from({ length: soLanLap(lan) }, (_, i) => i * LAP_GIAY);
/** Tên tiếng: bỏ khoảng trắng thừa, tối đa 30 ký tự; rỗng → "". */
export const chuanTen = (ten) => String(ten == null ? '' : ten).trim().replace(/\s+/g, ' ').slice(0, TEN_TIENG_TOI_DA).trim();
/** Phần của việc gắn với tiếng (đọc từ bản lưu / nhập): chỉ { id, ten }; bản lưu cũ có thêm `lan` → bỏ (KH-NHAC-3: số lần kêu dùng chung); hỏng → null. */
export function tiengDoc(t) {
  if (!t || typeof t !== 'object' || Array.isArray(t) || typeof t.id !== 'string' || !MA_HOP_LE.test(t.id)) return null;
  const ten = chuanTen(t.ten);
  return ten ? { id: t.id, ten } : null;
}
/** Tới giờ nhắc: phát tiếng của việc (`phat`) hay dùng Chuông của App; `thieu` = tên tiếng chưa có trên máy này (máy mới / đã xoá) để báo khách. */
export function chonTiengPhat(tieng, dsId) {
  if (!tieng) return { phat: false, thieu: '' };
  return dsId.includes(tieng.id) ? { phat: true, thieu: '' } : { phat: false, thieu: tieng.ten };
}
const tuMay = () => ({
  iphone: trongAppIphone(),
  v3: daBietKhungV3(),
  batIp: ndHien('hien.ip.ghiAm'),
  coMediaRecorder: typeof MediaRecorder !== 'undefined',
  coMic: !!(typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
});
/** Có cho khách ghi âm không: cần MediaRecorder + micro; App iPhone thêm: khung cầu nối v3 VÀ công tắc hien.ip.ghiAm bật (khung cũ → ẩn). */
export function ghiAmDuocPhep({ iphone, v3, batIp, coMediaRecorder, coMic } = tuMay()) { return (!iphone || (!!v3 && !!batIp)) && !!coMediaRecorder && !!coMic; }
/** App iPhone: tiếng tự ghi âm làm chuông của thông báo nhắc (hàm 4 kèm am_thanh, lặp `lan` lần) — khung v3 + công tắc hien.ip.ghiAm. Đọc ngay, không hỏi khung. */
export const tiengLamChuongMay = () => daBietKhungV3() && ndHien('hien.ip.ghiAm');
/** App iPhone: hỏi khung (một lần) có ghi âm được không; có → nạp tập id tiếng trên máy (tiengCoTrenMay) rồi trả true để màn vẽ lại / nhắc đồng bộ lại. Ngoài khung / khung cũ → false. */
export const hoiGhiAmMay = () => khungV3().then((co) => (co ? dsTieng().then(() => true) : false));

// Tập id tiếng đang có trong kho trên máy — đọc NGAY (đồng bộ) khi đặt nhắc trên điện thoại: việc trỏ tiếng không có trên máy (tệp chuyển dữ liệu chỉ mang tên tiếng,
// tiếng đã xoá mà việc khác còn trỏ) nhắc bằng chuông App một lần, như web (chonTiengPhat). Cập nhật ở dsTieng / luuTieng / xoaTieng / xoaKhoTieng.
let idTrenMay = new Set();
let lanXoaKho = 0; // tăng mỗi lần xoá CẢ kho (Đăng xuất / khách khác / xoá Kế hoạch) — lần Lưu đang chờ khung thấy số đổi thì bỏ tiếng của mình (§8)
/** Tiếng `id` có trong kho trên máy không (theo lần đọc / ghi kho gần nhất; chưa đọc kho → false). */
export const tiengCoTrenMay = (id) => idTrenMay.has(id);

// ----- kho IndexedDB (mỗi thao tác mở rồi ĐÓNG ngay, để xoá cả kho không bị chặn) -----
const khoMay = () => { try { return globalThis.indexedDB; } catch { return undefined; } };
function moKho(idb) {
  return new Promise((xong, loi) => {
    if (!idb) { loi(new Error('KHONG_CO_KHO')); return; }
    const r = idb.open(KHO_TIENG, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(BANG, { keyPath: 'id' });
    r.onsuccess = () => xong(r.result);
    r.onerror = () => loi(r.error);
    r.onblocked = () => loi(new Error('BI_CHAN'));
  });
}
async function lamViec(idb, kieu, f) {
  const db = await moKho(idb);
  try {
    const tx = db.transaction(BANG, kieu);
    const ketThuc = new Promise((xong, loi) => { tx.oncomplete = () => xong(); tx.onerror = () => loi(tx.error); tx.onabort = () => loi(tx.error || new Error('HUY')); });
    const kq = await new Promise((xong, loi) => { const r = f(tx.objectStore(BANG)); r.onsuccess = () => xong(r.result); r.onerror = () => loi(r.error); });
    await ketThuc;
    return kq;
  } finally { db.close(); }
}
/**
 * Lưu một tiếng → { id } | { loi } (kho bị chặn / đầy: KHÔNG có id — màn không được báo "đã lưu").
 * App iPhone v3: lưu kho xong giao khung làm chuông (hàm 16); khung không nhận → bỏ bản trong kho, { loi: 'KHUNG' } (việc vẫn dùng Chuông của App).
 */
export async function luuTieng({ ten, blob, giay }, idb = khoMay()) {
  let id;
  const lanXoa = lanXoaKho;
  const daXoaKho = async () => { if (lanXoa === lanXoaKho) return false; await xoaTieng(id, idb); return true; }; // kho bị xoá trong lúc lưu → bỏ bản này (kho + chuông trong khung)
  try {
    id = `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
    await lamViec(idb, 'readwrite', (b) => b.put({ id, ten: chuanTen(ten), giay, mime: blob.type || '', blob, luc: Date.now() }));
  } catch { return { loi: 'KHONG_LUU' }; }
  if (await daXoaKho()) return { loi: 'HUY' };
  let k = await luuTiengNhac(id, blob);
  if (k && k.bo_qua) k = await luuTiengMay(id, blob); // không phải App iPhone: App Android bản mới thì giao cho máy, còn lại vẫn bỏ qua
  if (await daXoaKho()) return { loi: 'HUY' }; // khung lưu xong SAU lần xoá kho (tới 20 giây): tiếng của khách trước không được ở lại máy
  if (k && k.loi) { await xoaTieng(id, idb); return { loi: 'KHUNG' }; }
  idTrenMay.add(id);
  return { id };
}
/** Các tiếng trên máy (mới nhất trước), không kèm âm thanh: [{ id, ten, giay }]; kho chặn → []. */
export async function dsTieng(idb = khoMay()) {
  try {
    const ra = await lamViec(idb, 'readonly', (b) => b.getAll());
    idTrenMay = new Set(ra.map((x) => x.id));
    return ra.sort((a, b) => b.luc - a.luc).map(({ id, ten, giay }) => ({ id, ten, giay }));
  } catch { idTrenMay = new Set(); return []; }
}
/** Một tiếng đầy đủ { id, ten, giay, blob } hoặc null. */
export async function docTieng(id, idb = khoMay()) {
  try { return (await lamViec(idb, 'readonly', (b) => b.get(id))) || null; } catch { return null; }
}
/** Đổi tên một tiếng (đọc + ghi trong MỘT giao dịch: kho vừa bị xoá thì không ghi lại tiếng cũ). Tên trống / không còn tiếng / kho chặn → false. */
export async function doiTenTieng(id, ten, idb = khoMay()) {
  const moi = chuanTen(ten);
  if (!moi) return false;
  try { return !!(await lamViec(idb, 'readwrite', (b) => { const r = b.get(id); r.addEventListener('success', () => { if (r.result) b.put({ ...r.result, ten: moi }); }); return r; })); } catch { return false; }
}
/** Xoá một tiếng khỏi kho; App iPhone v3: xoá cả chuông của nó trong khung (hàm 17). */
export async function xoaTieng(id, idb = khoMay()) {
  xoaTiengNhac(id); xoaTiengMay(id);
  idTrenMay.delete(id);
  try { await lamViec(idb, 'readwrite', (b) => b.delete(id)); return true; } catch { return false; }
}
/** Xoá CẢ kho tiếng (Đăng xuất / khách khác / nút xoá Kế hoạch) + mọi chuông tiếng trong khung App iPhone. Không có kho / bị chặn → không làm gì, không ném. */
export function xoaKhoTieng(idb = khoMay()) {
  idTrenMay = new Set();
  lanXoaKho++;
  xoaTiengNhac(); // App iPhone v3: xoá HẾT chuông tiếng của App trong khung (hàm 17 không id); ngoài khung / khung cũ: không làm gì
  xoaHetMay(); // App Android bản mới: xoá cả nhắc lẫn chuông trong máy, máy đang mất nối thì lần nối sau xoá
  return new Promise((xong) => {
    try {
      const r = idb.deleteDatabase(KHO_TIENG);
      r.onsuccess = () => xong(true); r.onerror = () => xong(false); r.onblocked = () => xong(false);
    } catch { xong(false); }
  });
}

const mayKhongNhan = new Set(), dangGuiLai = new Map(); // id tiếng: máy không phát được (thôi gửi tới lần mở sau) · đang gửi dở (gọi thêm thì đợi chung)
async function guiLaiMot(id, moc, idb) {
  const t = await docTieng(id, idb);
  if (!t || !t.blob || !idTrenMay.has(id) || moc !== soLanXoa()) return false; // trong lúc đọc kho khách vừa xoá chuông, đăng xuất hay hết phiên: không gửi nữa
  const r = await luuTiengMay(id, t.blob);
  if (r.loi && r.loi !== 'HUY') mayKhongNhan.add(id);
  return !!r.am_thanh;
}
/** App Android báo thiếu các chuông `ds` (khách cài lại App, hoặc ghi lúc máy mất nối) → lấy từ kho gửi lại; trả số chuông gửi được. Máy bị xoá sạch từ sau `moc` → thôi ngay. */
export async function guiLaiTieng(ds, moc, idb = khoMay()) {
  let so = 0;
  for (const ten of ds) {
    const id = [...idTrenMay].find((x) => tenAmThanhAndroid(x) === ten);
    if (!id || mayKhongNhan.has(id)) continue;
    if (!dangGuiLai.has(id)) dangGuiLai.set(id, guiLaiMot(id, moc, idb).finally(() => dangGuiLai.delete(id)));
    if (await dangGuiLai.get(id)) so++;
  }
  return so;
}

// ----- ghi âm -----
/**
 * Bấm "Ghi âm": xin micro (CHỈ lúc này), bắt đầu ghi, tự dừng ở 25 giây. `khiXong({ blob, giay } | { loi })` gọi đúng một lần khi dừng (bấm Dừng hoặc hết giờ), không gọi khi `huy()`.
 * Trả { dung, huy } hoặc { loi: 'TU_CHOI' | 'KHONG_HO_TRO' | 'LOI' }.
 */
export async function batDauGhiAm(khiXong) {
  const md = typeof navigator !== 'undefined' ? navigator.mediaDevices : null;
  if (!md || !md.getUserMedia || typeof MediaRecorder === 'undefined') return { loi: 'KHONG_HO_TRO' };
  let luong;
  try { luong = await md.getUserMedia({ audio: true }); } catch (e) { return { loi: e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? 'TU_CHOI' : 'LOI' }; }
  const nhaMic = () => luong.getTracks().forEach((t) => t.stop());
  const kieu = KIEU_AM.find((x) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x));
  let may;
  try { may = kieu ? new MediaRecorder(luong, { mimeType: kieu }) : new MediaRecorder(luong); } catch { nhaMic(); return { loi: 'LOI' }; }
  const manh = [], bat = Date.now();
  let daHuy = false, hen = null;
  may.ondataavailable = (e) => { if (e.data && e.data.size) manh.push(e.data); };
  may.onstop = () => {
    clearTimeout(hen); nhaMic();
    if (daHuy) return;
    const blob = new Blob(manh, { type: may.mimeType || kieu || 'audio/webm' });
    khiXong(blob.size ? { blob, giay: Math.min(TIENG_TOI_DA_GIAY, Math.max(1, Math.round((Date.now() - bat) / 1000))) } : { loi: 'LOI' });
  };
  may.onerror = () => { daHuy = true; clearTimeout(hen); nhaMic(); khiXong({ loi: 'LOI' }); };
  const dung = () => { if (may.state !== 'inactive') may.stop(); };
  hen = setTimeout(dung, TIENG_TOI_DA_GIAY * 1000);
  try { may.start(); } catch { clearTimeout(hen); nhaMic(); return { loi: 'LOI' }; } // không bắt đầu được → nhả micro ngay, không để bộ hẹn 25 giây treo
  return { dung, huy: () => { daHuy = true; dung(); clearTimeout(hen); nhaMic(); } };
}

// ----- phát -----
/** Phát `blob` `lan` lần (1–3), cách nhau 30 giây kể từ lúc bắt đầu lần trước. Trả { tat() } — dừng NGAY và huỷ các lần còn lại. Trình duyệt chặn phát → bỏ qua lặng lẽ. */
let amChung = null; // MỘT phần tử audio dùng lại: lần phát đầu từ thao tác của khách (Nghe thử) "mở khoá" cho các lần tự phát sau (iOS Safari chặn phát khi không có thao tác)
export function phatTieng(blob, lan) {
  const url = URL.createObjectURL(blob), hen = [];
  const am = amChung || (amChung = new Audio());
  am.src = url;
  let tatRoi = false;
  const tat = () => {
    if (tatRoi) return;
    tatRoi = true; hen.forEach(clearTimeout);
    if (am.src === url) { try { am.pause(); } catch { /* không có gì để dừng */ } } // lần phát mới hơn đã dùng chung phần tử → không dừng nhầm
    URL.revokeObjectURL(url);
  };
  const lich = lichLap(lan);
  const phat = (i) => {
    if (tatRoi) return;
    try { am.currentTime = 0; } catch { /* chưa nạp xong */ }
    try { const p = am.play(); if (p && p.catch) p.catch(() => {}); } catch { /* bị chặn: dải nhắc vẫn hiện */ }
    if (i === lich.length - 1) hen.push(setTimeout(tat, (TIENG_TOI_DA_GIAY + 1) * 1000)); // lần cuối xong thì giải phóng
  };
  lich.forEach((giay, i) => { if (giay === 0) phat(i); else hen.push(setTimeout(() => phat(i), giay * 1000)); }); // lần đầu phát NGAY (hợp lệ khi gọi từ thao tác của khách)
  return { tat };
}
