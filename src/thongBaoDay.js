// Thông báo "Đơn đã sẵn sàng" qua Web Push (KH-TB-WEB; hợp đồng v38 THONG-BAO-1 — thiet_ke/HOP_DONG_API_KH.md "Ghi chú v38"). MỘT chỗ cho mọi luật của tính năng:
// máy có nhận được không, quán bật chưa (GET /thiet-bi/khoa-web), bật / tắt / gửi lại khi mở / gỡ khi Đăng xuất, khi nào mời bật.
// KHÔNG tự hỏi quyền: Notification.requestPermission chỉ ở batNhan (và hoiQuyenTrinhDuyet của nhắc việc App Android) — lời gọi ĐẦU của cú chạm (Safari đòi đúng cú chạm).
// Trong khung App iPhone (KH-TB-IOS): cùng luật, cùng bản lưu, nhưng đi đường APNs — hàm 9 của cầu nối cho mã máy → POST /thiet-bi { loai: 'apns' }. Khung cũ (v1) → ẩn như quán chưa bật.
// Mã APNs KHÔNG lưu trên máy: cần lại thì hỏi khung (register khi quyền đã có không hiện hộp gì).
// Trên máy chỉ lưu { id, bat, lan, luc } ở khoá kh_thong_bao (luật xoá ở luuMay.js) — endpoint / keys chỉ trình duyệt giữ. Hàm nhận `w` (cửa sổ) để bài thử tiêm trình duyệt giả.
// Máy dùng chung (KH-MAY-CHUNG, chủ quán 11.12 chọn A): App iPhone nhớ cờ kh_may_tung_bat = '1' (KHÔNG trong luuMay — sống qua đổi khách; không số, không mã) →
// khách KHÁC đăng nhập thì POST máy với cho_phep false: POS chuyển máy sang khách mới (hợp đồng v38), khách trước thôi nhận tin trên máy này (như web làm với subscription).
// Khách chưa đồng ý Chính sách → máy gửi cho_phep false (giữ lựa chọn trên máy); "Để sau" ở màn Đồng ý → DELETE máy (goKhiDeSau).
// HAI công tắc (KH-THONG-BAO; hợp đồng v49 THONG-BAO-KM-1, QĐ 08.12 "như Shopee"): cho_phep { don_hang, uu_dai } + nen_tang. Bản lưu: `bat` = Đơn hàng (tên cũ — máy đã bật
// từ KH-TB-WEB giữ nguyên), `uu` = Ưu đãi & tin mới (máy cũ: không có → false). `uu_dai: true` CHỈ khi khách tự bật dòng "Ưu đãi & tin mới" hoặc tích ô ở hộp xin quyền
// (Apple 4.5.4) — không đâu tự bật. Mọi luật máy dùng chung / chưa đồng ý / chờ lời gửi lại áp cho CẢ HAI loại tin (cả hai cùng false).
import { layKhoaWeb, dangKyThietBi, xoaThietBi, dangCheDoSua } from './api.js';
import { trongAppIphone, khungV2, quyenThongBaoMay, dangKyThongBao } from './iphone.js';
import { KHOA_THONG_BAO } from './luuMay.js';
import { nd } from './noiDung/nd.js';

export const NGAY_HOAN_MOI = 7; // "Để sau" → thẻ mời không hiện lại ngần này ngày
export const SO_LAN_MOI = 3; // bấm "Để sau" ngần này lần → thôi mời (chỉ còn công tắc ở Tài khoản)
const NGAY_MS = 86400000;
const TEN_MAY_TOI_DA = 40; // hợp đồng v38: ten_may ≤ 40 ký tự
const KHOA_DANG = /^[A-Za-z0-9_-]{80,100}$/;
const KHOA_IOS = 'apns'; // layKhoa trong khung v2: "quán bật" (POS đã cài khoá APNs — v38), không có khoá web
const TEN_MAY_IOS = 'App iPhone';
const QUYEN_IOS = { cho_phep: 'granted', tu_choi: 'denied' };
export const KHOA_MAY_TUNG_BAT = 'kh_may_tung_bat';
const tungBat = () => { try { return localStorage.getItem(KHOA_MAY_TUNG_BAT) === '1'; } catch { return false; } };
const ghiTungBat = () => { try { localStorage.setItem(KHOA_MAY_TUNG_BAT, '1'); } catch { /* kho chặn: chỉ không nhớ */ } };
let quyenIos = 'default'; // quyền thông báo của App iPhone, đọc lại ở layKhoa / batNhan (hỏi khung là bất đồng bộ)
const ghiQuyenIos = (r) => { if (r && !r.loi) quyenIos = QUYEN_IOS[r.quyen] || 'default'; return quyenIos; };
/** App iPhone: đọc LẠI quyền thông báo từ khung (khách có thể vừa đổi trong Cài đặt) → 'default' | 'granted' | 'denied'. Ngoài khung: quyền trình duyệt. */
export async function docQuyenIos(w = globalThis) {
  if (!trongAppIphone()) return quyenThongBao(w);
  return ghiQuyenIos(await quyenThongBaoMay());
} // khoá VAPID công khai: 65 byte → 87 ký tự base64url
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

/** Máy nhận được Web Push không (iPhone Safari chưa thêm App ra màn hình chính: không PushManager). */
export const hoTroDay = (w = globalThis) => trongAppIphone() || (!!w.navigator && 'serviceWorker' in w.navigator && 'PushManager' in w && 'Notification' in w && !!w.Notification);
/** Mở hộp hỏi quyền của trình duyệt cho nhắc việc trong App Android (KH-AND-2; một quyền dùng chung với thông báo đơn). CHỈ gọi trong cú chạm của khách; không bật nhận tin nào của quán. */
export const hoiQuyenTrinhDuyet = (w = globalThis) => w.Notification.requestPermission();
/** 'default' | 'granted' | 'denied'. */
export function quyenThongBao(w = globalThis) {
  if (trongAppIphone()) return quyenIos;
  try { return w.Notification.permission || 'default'; } catch { return 'default'; }
}

/** Bản lưu trên máy; hỏng / sai kiểu → rỗng. `bat` = Đơn hàng, `uu` = Ưu đãi & tin mới. */
export function docLuu() {
  let v = null;
  try { v = JSON.parse(localStorage.getItem(KHOA_THONG_BAO)); } catch { /* hỏng / kho chặn */ }
  const o = v && typeof v === 'object' ? v : {};
  return { id: Number.isInteger(o.id) ? o.id : null, bat: o.bat === true, uu: o.uu === true, lan: Number.isInteger(o.lan) && o.lan > 0 ? o.lan : 0, luc: Number.isFinite(o.luc) ? o.luc : 0 };
}
/** Loại tin → khoá trong bản lưu: 'don' (Đơn hàng) | 'uu' (Ưu đãi & tin mới). */
const KHOA_LOAI = { don: 'bat', uu: 'uu' };
const TAT_CA = { bat: false, uu: false };
const chonCua = (l) => ({ bat: l.bat, uu: l.uu });
/** Thân `cho_phep` (hợp đồng v49): luôn gửi ĐỦ hai trường — thiếu `don_hang` POS hiểu là BẬT. */
export const choPhep = (c) => ({ don_hang: c.bat === true, uu_dai: c.uu === true });
/** `nen_tang` (hợp đồng v49): App iPhone → ios · trình duyệt Android → android · còn lại → web. */
export const nenTang = (w = globalThis) => (trongAppIphone() ? 'ios' : /Android/.test((w.navigator && w.navigator.userAgent) || '') ? 'android' : 'web');
function ghiLuu(them) {
  try { localStorage.setItem(KHOA_THONG_BAO, JSON.stringify({ ...docLuu(), ...them })); } catch { /* kho chặn: chỉ không nhớ */ }
}
/** Máy này đang nhận loại tin `loai` ('don' | 'uu') — khách đã bật + trình duyệt / iPhone còn cho phép. */
export const dangNhanMay = (w = globalThis, loai = 'don') => docLuu()[KHOA_LOAI[loai] || 'bat'] === true && quyenThongBao(w) === 'granted';

// Khoá của quán — hỏi tối đa MỘT lần mỗi lần mở trang. 404 (quán tắt) / 400 / POST bị 404, 400 → thôi trong lần mở này; mạng, 5xx, 401 → lần sau hỏi lại.
let hoiKhoa = null, biChan = false;
/** Khoá VAPID công khai của quán, hoặc '' = quán chưa bật (ẩn mục, không báo lỗi). */
export function layKhoa() {
  if (biChan) return Promise.resolve('');
  if (trongAppIphone()) {
    // App iPhone khung v2: vẫn hỏi POS công tắc "Gửi thông báo cho khách" (GET /thiet-bi/khoa-web — 200 = quán bật, kể cả khi chưa cài Web Push; 404 = tắt → ẩn như web).
    // Hỏi POS TRƯỚC khi đụng quyền: quán tắt thì không bao giờ để khách gặp hộp "Cho phép" của iPhone (iOS chỉ hỏi được một lần).
    if (!hoiKhoa) {
      hoiKhoa = khungV2().then((v2) => (!v2 ? '' : layKhoaWeb().then(() => docQuyenIos().then(() => KHOA_IOS), (e) => {
        if (e.status === 404 || e.status === 400) biChan = true; else hoiKhoa = null;
        return '';
      })), () => '');
    }
    return hoiKhoa;
  }
  if (!hoiKhoa) {
    hoiKhoa = layKhoaWeb().then((r) => (r && typeof r.khoa_cong_khai === 'string' && KHOA_DANG.test(r.khoa_cong_khai) ? r.khoa_cong_khai : ''), (e) => {
      if (e.status === 404 || e.status === 400) biChan = true; else hoiKhoa = null;
      return '';
    });
  }
  return hoiKhoa;
}

const TRINH_DUYET = [['Zalo', /Zalo/], ['Coc Coc', /coc_coc/i], ['Edge', /Edg(A|iOS)?\//], ['Samsung', /SamsungBrowser/], ['Opera', /OPR\//], ['Firefox', /Firefox|FxiOS/], ['Chrome', /Chrome|CriOS/], ['Safari', /Safari/]];
const HE_MAY = [['Android', /Android/], ['iPhone', /iPhone|iPod/], ['iPad', /iPad/], ['Windows', /Windows/], ['Mac', /Macintosh|Mac OS X/], ['Linux', /Linux|CrOS/]];
const ten = (ds, ua) => (ds.find(([, re]) => re.test(ua)) || [''])[0];
/** Tên máy cho POS ("Chrome · Android") từ user-agent; không nhận ra → ''. */
export function tenMay(ua) {
  const u = typeof ua === 'string' ? ua : '';
  return [ten(TRINH_DUYET, u), ten(HE_MAY, u)].filter(Boolean).join(' · ').slice(0, TEN_MAY_TOI_DA);
}

/** Khoá base64url → mảng byte (applicationServerKey). */
export function khoaThanhMang(s) {
  const ra = [];
  let dem = 0, bit = 0;
  for (const c of String(s)) {
    const v = B64.indexOf(c);
    if (v < 0) continue;
    dem = ((dem << 6) | v) & 0xffff; bit += 6;
    if (bit >= 8) { bit -= 8; ra.push((dem >> bit) & 255); }
  }
  return new Uint8Array(ra);
}
const cungKhoa = (sub, mang) => {
  const k = sub.options && sub.options.applicationServerKey;
  if (!k) return true; // trình duyệt không cho đọc khoá → coi như cùng
  const a = new Uint8Array(k);
  return a.length === mang.length && a.every((x, i) => x === mang[i]);
};

async function laySub(w) {
  if (!hoTroDay(w)) return null;
  const dk = await w.navigator.serviceWorker.getRegistration();
  return dk ? dk.pushManager.getSubscription() : null;
}
// Chữ tin mặc định (khi tin của quán hỏng) là mục danh mục → đưa cho sw.js (nó không đọc được danh mục).
function guiChuTin(w) {
  Promise.resolve(w.navigator.serviceWorker.ready).then((dk) => dk && dk.active && dk.active.postMessage({ loai: 'chuTin', tieuDe: nd('tb.sw.tieuDe'), noiDung: nd('tb.sw.noiDung') })).catch(() => {});
}
// POST /thiet-bi — CHỈ các trường của hợp đồng (v38 + v49). Nhớ id POS trả (để DELETE khi Đăng xuất). `cua` = { bat, uu } gửi POS; `luu` = lựa chọn của khách giữ trên máy
// (khác `cua` khi khách chưa đồng ý Chính sách: POS nhận false, máy vẫn nhớ khách đã chọn bật → đồng ý xong gửi lại true).
async function gui(sub, cua, w, luu = cua) {
  const tm = tenMay(w.navigator.userAgent);
  const r = await dangKyThietBi({ loai: 'webpush', subscription: sub.toJSON(), ...(tm ? { ten_may: tm } : {}), cho_phep: choPhep(cua), nen_tang: nenTang(w) });
  ghiLuu({ ...chonCua(luu), ...(r && Number.isInteger(r.id) ? { id: r.id } : {}) });
  guiChuTin(w);
}
// App iPhone: POST /thiet-bi { loai: 'apns', token } — token hex nguyên như khung trả (POS tự đổi chữ thường). Bật thành công → cờ máy từng bật.
// `nhoId` false = chỉ CHUYỂN máy sang khách đang đăng nhập (khách chưa từng chọn trên máy này): không nhớ id — `nenMoi` coi "có id" là khách đã tự chọn, nhớ id sẽ tắt oan thẻ mời.
async function guiIos(token, cua, luu = cua, nhoId = true) {
  const r = await dangKyThietBi({ loai: 'apns', token, ten_may: TEN_MAY_IOS, cho_phep: choPhep(cua), nen_tang: 'ios' });
  ghiLuu({ ...chonCua(luu), ...(nhoId && r && Number.isInteger(r.id) ? { id: r.id } : {}) });
  if (cua.bat || cua.uu) ghiTungBat();
}
/** Mã máy khi quyền ĐÃ có (không hiện hộp) — '' khi không lấy được. */
async function maIosKhongHoi() {
  if (!(await khungV2())) return '';
  if (ghiQuyenIos(await quyenThongBaoMay()) !== 'granted') return '';
  const r = await dangKyThongBao();
  return r.token || '';
}
async function batNhanIos(khoa, loai) {
  if (dangCheDoSua() || khoa !== KHOA_IOS) return {};
  const r = await dangKyThongBao(); // lời gọi ĐẦU của cú chạm: hộp "Cho phép" của iPhone (nếu chưa hỏi)
  if (r.loi === 'TU_CHOI') { quyenIos = 'denied'; return { quyen: quyenIos, dangNhan: false }; }
  if (r.loi === 'KHONG_CO_PLUGIN') { biChan = true; return { quanBat: false }; }
  if (!r.token) return { quyen: quyenIos, dangNhan: false, loi: nd('tb.loi') };
  quyenIos = 'granted';
  try { await choGuiLai(); await guiIos(r.token, { ...chonCua(docLuu()), [KHOA_LOAI[loai]]: true }); return { quyen: quyenIos, dangNhan: true }; } catch (e) { return { quyen: quyenIos, dangNhan: false, ...theoLoi(e) }; }
}

// Lời gửi lại lúc mở App đang chạy: cú chạm Bật / Tắt CHỜ nó xong rồi mới gửi + ghi — không để lời cũ (đọc lựa chọn trước khi chạm) về sau đè lựa chọn mới (soát độc lập 11.12).
let dangGuiLai = Promise.resolve();
const choGuiLai = () => dangGuiLai.catch(() => {});

// 404 (quán vừa tắt) / 400 → ẩn, không thử lại trong lần mở này; lỗi khác → lời báo, khách bấm lại được.
function theoLoi(e) {
  if (e && (e.status === 404 || e.status === 400)) { biChan = true; return { quanBat: false }; }
  return { loi: nd('tb.loi') };
}

/**
 * Khách chạm "Bật" loại tin `loai` ('don' Đơn hàng | 'uu' Ưu đãi & tin mới): hỏi quyền → đăng ký đẩy (khoá của quán) → POST cho_phep (loại này true, loại kia giữ lựa chọn).
 * Trả phần trạng thái mới { quyen, dangNhan, loi?, quanBat? }. `uu` chỉ được gọi từ cú chạm của khách lên dòng / ô có câu xin phép "khuyến mãi và quà tặng" (tb.tk.uu.loiIch).
 */
export async function batNhan(khoa, w = globalThis, loai = 'don') {
  if (!KHOA_LOAI[loai]) return {};
  if (trongAppIphone()) return batNhanIos(khoa, loai);
  if (dangCheDoSua() || !hoTroDay(w) || !khoa) return {};
  const quyen = await w.Notification.requestPermission();
  if (quyen !== 'granted') return { quyen, dangNhan: false };
  await choGuiLai();
  try {
    const sw = w.navigator.serviceWorker;
    if (!(await sw.getRegistration())) throw new Error('sw');
    const dk = await sw.ready;
    const mang = khoaThanhMang(khoa);
    let sub = await dk.pushManager.getSubscription();
    if (sub && !cungKhoa(sub, mang)) { await sub.unsubscribe(); sub = null; } // quán đổi khoá
    if (!sub) sub = await dk.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: mang });
    await gui(sub, { ...chonCua(docLuu()), [KHOA_LOAI[loai]]: true }, w);
    return { quyen, dangNhan: true };
  } catch (e) {
    return { quyen, dangNhan: false, ...theoLoi(e) };
  }
}

/** Khách tắt loại tin `loai`: giữ máy ở POS, chỉ không nhận loại đó (loại kia giữ lựa chọn). */
export async function tatNhan(w = globalThis, loai = 'don') {
  if (dangCheDoSua() || !KHOA_LOAI[loai]) return {};
  await choGuiLai();
  const tat = { [KHOA_LOAI[loai]]: false };
  try {
    if (trongAppIphone()) {
      const token = await maIosKhongHoi();
      if (token) await guiIos(token, { ...chonCua(docLuu()), ...tat }); else ghiLuu(tat);
      return { dangNhan: false };
    }
    const sub = await laySub(w);
    if (sub) await gui(sub, { ...chonCua(docLuu()), ...tat }, w); else ghiLuu(tat);
    return { dangNhan: false };
  } catch (e) {
    return theoLoi(e);
  }
}

/**
 * Mỗi lần mở App (đã đăng nhập + đã biết khách): có subscription và quyền còn → POST lại (trình duyệt có thể đổi endpoint), không hỏi gì.
 * Máy không có bản ghi của khách đang đăng nhập (khách KHÁC vừa đăng nhập — luuMay đã xoá) → gửi cho_phep false: POS chuyển máy sang khách này,
 * khách trước thôi nhận tin trên máy này, và không tự bật tin cho người chưa chọn.
 * `daDongY` false (khách chưa đồng ý Chính sách) → POS nhận cho_phep false, máy giữ lựa chọn; App gọi lại khi khách đồng ý (App.jsx).
 */
export function guiLaiKhiMo(w = globalThis, daDongY = true) {
  const p = guiLaiMot(w, daDongY);
  dangGuiLai = p;
  return p;
}
async function guiLaiMot(w, daDongY) {
  if (trongAppIphone()) {
    // App iPhone: máy khách đã từng bật (có bản ghi), hoặc máy TỪNG bật cho người khác (cờ — KH-MAY-CHUNG): quyền thông báo của iPhone dùng chung với nhắc việc,
    // có quyền chưa chắc khách đã chọn nhận tin → máy chưa từng bật thì không đụng
    const l = docLuu();
    const chiChuyen = l.id === null && !l.bat && !l.uu; // khách này chưa từng chọn trên máy: chỉ chuyển máy (tắt), vẫn được mời bật như máy mới
    if (chiChuyen && !tungBat()) return;
    try { const token = await maIosKhongHoi(); if (token) await guiIos(token, daDongY ? chonCua(l) : TAT_CA, chonCua(l), !chiChuyen); } catch (e) { theoLoi(e); }
    return;
  }
  if (quyenThongBao(w) !== 'granted') return;
  try {
    const sub = await laySub(w);
    const l = docLuu();
    if (sub) await gui(sub, daDongY ? chonCua(l) : TAT_CA, w, chonCua(l));
    else if (l.id !== null || l.bat || l.uu) ghiLuu({ id: null, ...TAT_CA });
  } catch (e) {
    theoLoi(e);
  }
}

/** "Để sau" ở màn Đồng ý (KH-MAY-CHUNG): DELETE máy (gọi TRƯỚC khi App bỏ token) — máy thôi nhận tin; GIỮ lựa chọn bật trên máy (bỏ id) → đồng ý lại thì guiLaiKhiMo đăng ký lại. */
export function goKhiDeSau() {
  const { id } = docLuu();
  if (id === null) return;
  xoaThietBi(id).catch(() => {});
  ghiLuu({ id: null });
}

/** "Đăng xuất": DELETE máy (gọi TRƯỚC khi App xoá token — lời gọi bắt đầu ngay, còn token) + gỡ đăng ký đẩy. Lỗi bỏ qua. */
export function huyKhiDangXuat(w = globalThis) {
  const { id } = docLuu();
  if (id !== null) xoaThietBi(id).catch(() => {});
  if (trongAppIphone()) return; // APNs: POS xoá máy là đủ (khung không có hàm huỷ đăng ký)
  laySub(w).then((s) => s && s.unsubscribe()).catch(() => {});
}

/** Thẻ mời bật thông báo hiện không. `bay` = giờ POS (ms), `luu` = docLuu(). */
export function nenMoi({ hoTro, quanBat, quyen, dangNhan, luu, bay }) {
  // App iPhone: quyền thông báo dùng chung với nhắc việc → có thể đã "granted" mà khách CHƯA từng bật tin đơn (chưa có id máy) — vẫn mời; đã bật rồi tắt (có id) → không mời lại
  const chuaChon = quyen === 'default' || (trongAppIphone() && quyen === 'granted' && luu.id === null && !luu.bat && !luu.uu);
  return !!hoTro && quanBat === true && chuaChon && !dangNhan
    && luu.lan < SO_LAN_MOI && (!luu.luc || bay - luu.luc >= NGAY_HOAN_MOI * NGAY_MS);
}
/** Khách bấm "Để sau". */
export function deSauMoi(bay) {
  ghiLuu({ lan: docLuu().lan + 1, luc: bay });
}
