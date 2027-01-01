// Nhắc việc trong App Android bản mới (KH-AND-2): luật ĐẶT và luật XOÁ, đứng giữa App và cầu nối src/androidMay.js. Web thường, App iPhone, App Android bản cũ: không có cửa → không làm gì.
// Điều phải giữ: khách đăng xuất hay đổi khách thì nhắc và chuông của người trước KHÔNG được ở lại máy, kể cả khi lúc đó máy đang mất nối, hoặc khách bấm Đăng xuất ở Chrome
// ngoài App (App Android dùng chung kho với Chrome). Lệnh xoá chưa có máy trả lời "xong" thì ghi dấu trên máy, lần nối sau làm tiếp.
import { dongBoNhacMay, luuTiengNhac, mayCo, moCaiDatApp, quyenNhacMay, xoaTiengNhac } from './androidMay.js';

/** Dấu của MÁY (không số, không mã, không phải dữ liệu khách → không ở luuMay.js, sống qua Đăng xuất): '1' = từng nối được với phần riêng; hai chữ còn lại = kèm lệnh xoá chưa xong. */
export const KHOA_MAY_NHAC = 'kh_may_nhac_android';
const TUNG_NOI = '1', CON_XOA_TIENG = 'xoa_tieng', CON_XOA_HET = 'xoa_het';
let dauTam = null; // kho không ghi được (đầy, bị chặn): giữ dấu trong trang, kẻo lệnh xoá dở bị quên ngay cả khi App còn mở
const docDau = () => { if (dauTam !== null) return dauTam; try { return localStorage.getItem(KHOA_MAY_NHAC) || ''; } catch { return ''; } };
const nghe = new Set(); // dải nhắc việc nghe: dấu xoá, chuông bị tắt, kết quả mở Cài đặt vừa đổi
const bao = () => nghe.forEach((f) => f());
export const ngheNhacMay = (f) => { nghe.add(f); return () => nghe.delete(f); };
const ghiDau = (v) => { try { localStorage.setItem(KHOA_MAY_NHAC, v); dauTam = null; } catch { dauTam = v; } bao(); };
const xong = (r) => !r.loi && !r.bo_qua;

/** Máy này từng nối được: phân biệt App Android bản mới đang mất nối với bản cũ (bản cũ không có gì để bật lại). */
export const tungNoiMay = () => docDau() !== '';
/** Lệnh xoá hết (đăng xuất, đổi khách) chưa được máy làm xong: nhắc của người trước có thể còn trong máy. */
export const conXoaHet = () => docDau() === CON_XOA_HET;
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
/**
 * Trang đang nối mà không có khách (khách vãng lai, hoặc vừa thoát THEO trang khác): dọn máy cho chắc. Dấu đã là "từng nối" nghĩa là máy đã được xoá xong → KHÔNG ghi dấu mới:
 * trang nằm nền có thể chỉ TƯỞNG còn nối (phần riêng vừa bị máy tắt), ghi dấu rồi không ai trả lời là dấu kẹt, hiện oan dải "Xoá nốt" (KH-AND-5).
 */
export async function donMayVangLai() {
  if (docDau() !== TUNG_NOI) { await xoaHetMay(); return; }
  const lan = ++lanXoa;
  lanDat++; daDat = new Map();
  await Promise.all([dongBoNhacMay([]), xoaTiengNhac()]);
  if (lan === lanXoa && conXoaHet()) await xoaHetMay(); // (`lan`: chính trang này vừa xoá cho khách mới đăng nhập thì thôi, kẻo xoá cả nhắc của khách mới) trang kia bỏ phiên rồi mới ghi dấu: trang này nhận tin "đăng xuất" trước khi thấy dấu → xong thì nhìn lại một lần
}
let choXoaTieng = 0, doTruoc = false, hong = false; // số lệnh đang đợi máy · dấu đã có từ trước loạt này (lamNotLenhXoa lo) · loạt này có lệnh hỏng
/** Khách xoá một chuông. Ghi dấu TRƯỚC (App bị tắt giữa lúc đợi thì vẫn nhớ), mọi lệnh xong mới bỏ. Máy chưa làm được thì lần nối sau xoá hết chuông trong máy, cái nào còn dùng App tự gửi lại. */
export async function xoaTiengMay(id) {
  if (!choXoaTieng++) { doTruoc = docDau() === CON_XOA_TIENG; hong = false; }
  if (docDau() === TUNG_NOI) ghiDau(CON_XOA_TIENG);
  if (!xong(await xoaTiengNhac(id))) hong = true;
  if (--choXoaTieng) return;
  if (hong && docDau() === TUNG_NOI) ghiDau(CON_XOA_TIENG);
  if (!hong && !doTruoc && docDau() === CON_XOA_TIENG) ghiDau(TUNG_NOI);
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
export const coChuongBiTat = () => biTat;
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
  if (biTat !== !!r.tieng_tat) { biTat = !biTat; bao(); }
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
const DOI_MO_MS = 2000; // hợp đồng mục 3.2
let caiDat = ''; // lần mở Cài đặt vừa rồi: '' = được · 'mat' = phần riêng vừa bị máy tắt, phải bật lại trước · 'ket' = máy nói đã mở mà màn không hiện → chỉ đường cho khách tự vào
export const ketQuaCaiDat = () => caiDat;
export const datCaiDat = (v) => { if (v !== caiDat) { caiDat = v; bao(); } };
export async function moCaiDatMay(muc) {
  let daRoi = false;
  const roi = () => { if (document.visibilityState !== 'visible') daRoi = true; };
  document.addEventListener('visibilitychange', roi);
  const r = await moCaiDatApp(muc);
  const loiMay = !!r.loi && r.loi !== 'HET_GIO'; // máy sống mà không có màn đó
  if (r.da_mo !== true) { document.removeEventListener('visibilitychange', roi); datCaiDat(loiMay ? 'ket' : 'mat'); return r; }
  setTimeout(() => { document.removeEventListener('visibilitychange', roi); if (!daRoi) datCaiDat('ket'); }, DOI_MO_MS);
  return r;
}
/** Hàm thuần: tình trạng → tên dải phải hiện, hoặc ''. `q` = kết quả quyenNhacMay; `coViec` = khách có việc hẹn nhắc (không có thì chỉ còn dải xoá nốt là đáng hiện). */
export function chonDai({ may, quaHan, tungNoi, q, chuongTat, daAn, conXoa = false, coViec = true }) {
  const matNoi = may === 'mat' || (quaHan && tungNoi && may === 'khong');
  if (matNoi && conXoa) return 'xoaNot';
  if (!coViec) return '';
  if (matNoi) return 'matNoi';
  if (may !== 'noi' || !q || !q.quyen) return '';
  if (q.quyen !== 'cho_phep') return q.quyen === 'chua_hoi' ? 'quyen' : 'tuChoi';
  if (q.bi_han_che) return 'hanChe';
  if (chuongTat) return 'chuongTat';
  return !q.dung_gio && !daAn ? 'dungGio' : '';
}
