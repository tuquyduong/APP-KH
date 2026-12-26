// Cầu nối App web ↔ khung App iPhone (KH-IOS-WEB-1) — CHỖ DUY NHẤT nói chuyện với khung (bộ kiểm K12 / K12b). Hợp đồng: thiet_ke/HOP_DONG_CAU_NOI_IOS.md v2 (hàm 9–15 từ khung bản 9)
// + mục 2c v3 (hàm 16–17, hàm 4 mở rộng — KH-IOS-GHIAM): chỉ gọi khi khung báo cau_noi >= 3 (khungV3), khung cũ → { bo_qua: true } như ngoài khung.
// Ngoài khung (Safari, Chrome, Zalo, máy tính): mọi hàm trả { bo_qua: true } ngay, hàm "nghe" trả hàm gỡ rỗng — không ném lỗi, không đụng gì.
// Trong khung: mọi lời gọi là Promise đã bắt lỗi → { loi: '<MÃ>' } (mục 3). Khung tiêm window.Capacitor; App web không nhập gói thư viện nào của khung.
// Chuỗi / mã lỗi thật của plugin chưa biết chắc → đọc MỀM (cả code lẫn message); kho iPhone ghi lại chuỗi thật trên TestFlight, đổi cách đọc không đổi hợp đồng.

import { ghepDiaChi } from './dinhDang.js';
import { LOAI_DANG_NHAP_QUAY, duongTinDay, laMoHopLe } from './moTin.js';

export const CAU_NOI_PHIEN_BAN = 3;
const HEN_VI_TRI_MS = 16000; // hẹn giờ riêng: plugin tự hết giờ ở 15 s (VI_TRI_PLUGIN_MS), plugin không trả lời thì nút không treo
const VI_TRI_PLUGIN_MS = 15000;
const HEN_DONG_BO_MS = 10000;
const HEN_DANG_KY_MS = 10000; // hàm 9: chờ sự kiện registration tối đa ngần này (sau khi khách đã trả lời hộp xin quyền)
const HOP_TEP_TOI_DA = 2 * 1024 * 1024; // hàm 12: khung nhận tệp ≤ 2 MB // mỗi lần đồng bộ nhắc chờ tối đa ngần này (plugin treo thì bỏ lần đó)
const HOP_TIENG_TOI_DA = 2 * 1024 * 1024; // hàm 16: chuỗi base64 gửi khung ≤ 2 MB (tiếng ghi ≤ 25 giây chỉ vài trăm KB)
const HEN_LUU_TIENG_MS = 20000; // hàm 16: khung đổi tiếng sang chuông (caf) — plugin không trả lời thì nút Lưu không treo
const MA_TIENG = /^[A-Za-z0-9_-]{1,40}$/; // id tiếng của tiengNhac.js
const AM_THANH = /^tqd_tieng_[A-Za-z0-9_-]{1,40}\.caf$/; // tên chuông khung trả ở hàm 16
const TOI_DA_NHAC = 60; // iOS giữ tối đa 64 nhắc chờ
const HOST_APP = 'tuquyduong.com';
const LINK_NGOAI = /^(tel:|mailto:|https:|zalo:)/i;
const BO_QUA = { bo_qua: true };
const DUONG_THE_VI = ghepDiaChi('', '/the-vi'); // hàm 11: đường dẫn TƯƠNG ĐỐI (khung tự ghép gốc POS dựng sẵn) — ghép ở dinhDang.js như mọi cửa /api/kh (K2)

const khung = () => (typeof window !== 'undefined' ? window.Capacitor : undefined);
/** Đang chạy trong khung App iPhone (hợp đồng mục 0.3 — KHÔNG dò user-agent). */
export function trongAppIphone() {
  try { const c = khung(); return c?.isNativePlatform?.() === true && c.getPlatform() === 'ios'; } catch { return false; }
}
const trong = (f) => (...a) => (trongAppIphone() ? f(...a) : Promise.resolve(BO_QUA));

const noiDungLoi = (e) => `${e && e.code} ${e && e.message} ${typeof e === 'string' ? e : ''}`.toLowerCase();
const chuaCoHam = (e) => /unimplemented|not implemented/.test(noiDungLoi(e));
/** Một lời gọi plugin: ném NGAY lúc gọi bằng TypeError = thiếu plugin / hàm (khung cũ hơn hợp đồng); lời hứa bị từ chối → `maLoi(e)`. Không bao giờ ném. */
async function goi(f, maLoi = () => 'LOI') {
  let hua;
  try { hua = f(); } catch (e) { return { loi: e instanceof TypeError ? 'KHONG_CO_PLUGIN' : 'LOI' }; }
  try { const r = await hua; return r && typeof r === 'object' ? r : {}; } catch (e) { return { loi: chuaCoHam(e) ? 'KHONG_CO_PLUGIN' : maLoi(e) }; }
}
/** Đăng ký bộ nghe: `dang()` trả Promise<{ remove }>; trả hàm gỡ (gọi remove khi handle về). */
function nghe(dang) {
  let h;
  try { h = Promise.resolve(dang()).catch(() => null); } catch { return () => {}; }
  return () => { h.then((x) => x && x.remove && x.remove()).catch(() => {}); };
}
/** Đường dẫn nội bộ của App: bắt đầu "/" và không "//" (không "/\"). */
export const duongNoiBo = (d) => typeof d === 'string' && /^\/(?![/\\])/.test(d);

// ----- 1–2: thông tin khung, báo gói web chạy được -----
export const thongTinKhung = trong(async () => {
  const r = await goi(() => khung().Plugins.TQDKhung.thongTin());
  return r.loi ? r : { cau_noi: r.cau_noi, phien_ban_app: r.phien_ban_app, ma_goi_web: r.ma_goi_web, ...(r.passkey === true ? { passkey: true } : {}) }; // passkey: v4
});
let daBaoSanSang = false;
/** Gọi ĐÚNG MỘT lần sau lần vẽ đầu của App (gói mới không báo trong 10 giây → khung quay về gói trước). */
export const baoGoiSanSang = trong(async () => {
  if (daBaoSanSang) return BO_QUA;
  daBaoSanSang = true;
  return goi(() => khung().Plugins.TQDKhung.goiSanSang());
});

// ----- 3–5: nhắc việc trên máy -----
const QUYEN = { granted: 'cho_phep', denied: 'tu_choi' };
const quyenTu = (r) => (r.loi ? r : { quyen: QUYEN[r.display] || 'chua_hoi' });
export const quyenNhacMay = trong(async () => quyenTu(await goi(() => khung().Plugins.LocalNotifications.checkPermissions())));
export const xinQuyenNhacMay = trong(async () => quyenTu(await goi(() => khung().Plugins.LocalNotifications.requestPermissions())));

function nhacChoMay(n) { // { id, tieu_de, noi_dung, luc | lap, duong_dan, am_thanh? } → thông báo của plugin; sai dạng / đã qua → null
  if (!n || !Number.isInteger(n.id) || n.id <= 0 || typeof n.tieu_de !== 'string' || typeof n.noi_dung !== 'string' || !duongNoiBo(n.duong_dan) || !!n.luc === !!n.lap) return null;
  const nhac = { id: n.id, title: n.tieu_de, body: n.noi_dung, extra: { duong_dan: n.duong_dan }, ...(typeof n.am_thanh === 'string' && AM_THANH.test(n.am_thanh) ? { sound: n.am_thanh } : {}) };
  if (n.luc) {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::([0-5]\d))?$/.exec(n.luc); // v3: thêm giây (lần lặp cách 30 giây của tiếng nhắc)
    const at = m && new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], m[6] ? +m[6] : 0); // giờ của máy (không đọc chuỗi giờ như UTC)
    return at && at.getTime() > Date.now() ? { ...nhac, schedule: { at } } : null;
  }
  const { gio, phut, thu, giay } = n.lap;
  if (giay !== undefined && !(Number.isInteger(giay) && giay >= 0 && giay <= 59)) return null;
  return Number.isInteger(gio) && Number.isInteger(phut) ? { ...nhac, schedule: { on: { hour: gio, minute: phut, ...(thu ? { weekday: thu } : {}), ...(giay !== undefined ? { second: giay } : {}) }, repeats: true } } : null;
}
let thuTu = 0; // số thứ tự của lần đồng bộ mới nhất
// KH-IOS-KEU-DOI: nhắc có chuông riêng (`sound`) của lần `schedule` gần nhất THÀNH CÔNG — id → "luc|sound". Lần đồng bộ mới xoá NGAY (trước khi huỷ nhắc cũ); lỗi / chưa có quyền /
// quá hạn / bị lần mới thay → rỗng. App web chỉ thôi phát tiếng trong trang khi nhắc của chính mốc đó có ở đây (nhacMay.phatTrongTrang); không chắc → phát (thà kêu đôi còn hơn câm).
let daDatCoTieng = new Map();
/** Nhắc `id` với `luc` đã được khung NHẬN đặt (lần schedule gần nhất thành công) kèm chuông `amThanh` chưa. Đọc ngay; ngoài khung / khung cũ → false. */
export const nhacDaDatCoTieng = (id, luc, amThanh) => daDatCoTieng.get(id) === `${luc}|${amThanh}`;
async function dongBo(ds, tu) {
  // Lần đã quá hẹn giờ (hoặc bị lần mới hơn thay) mà plugin trả lời muộn: bỏ phần còn lại, KHÔNG được đặt lại nhắc sau lần huỷ của đăng xuất (nhắc của người trước)
  const hetHan = () => tu !== thuTu;
  const cap = (Array.isArray(ds) ? ds : []).map((n) => [n, nhacChoMay(n)]).filter((x) => x[1]).slice(0, TOI_DA_NHAC); // [nhắc của App, thông báo của plugin]
  const moi = cap.map((x) => x[1]);
  if (hetHan()) return BO_QUA;
  // HUỶ HẾT trước, kiểm quyền sau: huỷ không cần quyền, và lần mới (dù thoát sớm vì chưa có quyền) vẫn dọn nhắc của người trước thay cho lần `[]` đã bị nó thay
  const cho = await goi(() => khung().Plugins.LocalNotifications.getPending());
  if (cho.loi) return cho;
  if (hetHan()) return BO_QUA;
  const cu = (Array.isArray(cho.notifications) ? cho.notifications : []).map(({ id }) => ({ id }));
  if (cu.length) { const h = await goi(() => khung().Plugins.LocalNotifications.cancel({ notifications: cu })); if (h.loi) return h; }
  if (!moi.length) return { da_dat: 0 };
  const q = await quyenNhacMay();
  if (q.loi) return q;
  if (q.quyen !== 'cho_phep') return { loi: 'TU_CHOI' }; // KHÔNG xin quyền ở đây — chỉ khi khách bấm "Bật"
  if (hetHan()) return BO_QUA;
  const d = await goi(() => khung().Plugins.LocalNotifications.schedule({ notifications: moi }));
  if (d.loi) return d;
  if (!hetHan()) daDatCoTieng = new Map(cap.filter(([n, p]) => p.sound && n.luc).map(([n, p]) => [n.id, `${n.luc}|${p.sound}`]));
  return { da_dat: moi.length };
}
let hang = Promise.resolve(); // hai lần đồng bộ chồng nhau (huỷ hết rồi đặt lại) sẽ làm nhắc đã xoá sống lại → xếp hàng nối đuôi
/** MỘT hàm đồng bộ: huỷ HẾT nhắc của App rồi đặt lại danh sách (≤ 60 nhắc đầu). `[]` = huỷ hết (đăng xuất / khách khác). Mỗi lần có hẹn giờ: một lời gọi plugin treo không chặn các lần sau (đăng xuất vẫn huỷ được). */
export const dongBoNhacMay = trong((ds) => {
  const tu = ++thuTu;
  daDatCoTieng = new Map(); // lần mới bắt đầu: chưa chắc nhắc nào còn → App web phát trong trang tới khi lần này đặt xong
  const kq = hang.then(() => chiChoDen(dongBo(ds, tu), HEN_DONG_BO_MS)).catch(() => ({ loi: 'LOI' }));
  hang = kq;
  return kq;
});
export const khiChamNhac = (cb) => (!trongAppIphone() ? () => {} : nghe(() => khung().Plugins.LocalNotifications.addListener('localNotificationActionPerformed', (e) => {
  const d = e && e.notification && e.notification.extra && e.notification.extra.duong_dan;
  if (duongNoiBo(d)) cb(d);
})));

// ----- 6: mở link ngoài -----
export const moNgoai = trong(async (url) => {
  if (typeof url !== 'string' || !LINK_NGOAI.test(url)) return { loi: 'URL_LA' };
  const r = await goi(() => khung().Plugins.AppLauncher.openUrl({ url }));
  return r.loi ? r : { da_mo: !!r.completed };
});

// ----- 7–8: mở từ liên kết, quay lại App -----
function duongTuLink(url) { // https://tuquyduong.com/<đường dẫn> → pathname + search; host khác → ''
  try { const u = new URL(url); return u.protocol === 'https:' && u.hostname === HOST_APP && !u.username && !u.password ? u.pathname + u.search : ''; } catch { return ''; }
}
export const khiMoTuLink = (cb) => (!trongAppIphone() ? () => {} : nghe(() => khung().Plugins.App.addListener('appUrlOpen', (e) => {
  const d = duongTuLink(e && e.url);
  if (duongNoiBo(d)) cb(d);
})));
export const khiQuayLaiApp = (cb) => (!trongAppIphone() ? () => {} : nghe(() => khung().Plugins.App.addListener('appStateChange', (e) => cb(!!e && e.isActive === true))));

// ----- số cầu nối của khung: hỏi khung MỘT lần (khung cũ / ngoài khung → 0: App ẩn phần của bản cao hơn) -----
let hoiCauNoi = null, soCauNoi = 0, coPasskey = false;
function cauNoiKhung() {
  if (!hoiCauNoi) hoiCauNoi = thongTinKhung().then((r) => { coPasskey = !r.loi && r.passkey === true; return (soCauNoi = (!r.loi && Number(r.cau_noi)) || 0); }, () => 0);
  return hoiCauNoi;
}
/** Khung có đủ hàm v2 (bản 9) không. */
export function khungV2() { return trongAppIphone() ? cauNoiKhung().then((n) => n >= 2) : Promise.resolve(false); }
/** Khung có đủ hàm v3 (ghi âm nhắc việc — hàm 16, 17, chuông riêng ở hàm 4) không. */
export function khungV3() { return trongAppIphone() ? cauNoiKhung().then((n) => n >= 3) : Promise.resolve(false); }
/** Đọc NGAY (không hỏi khung): đã biết khung v3 chưa — chưa hỏi xong / khung cũ / ngoài khung → false. Màn vẽ lại khi khungV3() trả lời. */
export const daBietKhungV3 = () => trongAppIphone() && soCauNoi >= 3;
const trong3 = (f) => (...a) => khungV3().then((co) => (co ? f(...a) : BO_QUA)).catch(() => ({ loi: 'LOI' }));

/** Khung v4 VÀ iPhone dùng được passkey (iOS 16+, khung tự báo `passkey: true` ở hàm 1) — KH-FACEID-1. */
export function khungPasskey() { return trongAppIphone() ? cauNoiKhung().then((n) => n >= 4 && coPasskey) : Promise.resolve(false); }

// ----- 9a, 9, 10: thông báo đẩy APNs (đơn sẵn sàng, tin của quán) -----
const quyenDay = (r) => (r.loi ? r : { quyen: QUYEN[r.receive] || 'chua_hoi' });
export const quyenThongBaoMay = trong(async () => quyenDay(await goi(() => khung().Plugins.PushNotifications.checkPermissions())));
/** Chờ MỘT trong hai sự kiện registration / registrationError (gắn TRƯỚC register), tối đa HEN_DANG_KY_MS; gỡ cả hai bộ nghe khi xong. */
function choMaThietBi() {
  let goDung, goLoi;
  const hua = new Promise((xong) => {
    goDung = nghe(() => khung().Plugins.PushNotifications.addListener('registration', (e) => {
      const t = e && typeof e.value === 'string' ? e.value.trim() : '';
      xong(/^[0-9A-Fa-f]{64,200}$/.test(t) ? { token: t } : { loi: 'LOI' });
    }));
    goLoi = nghe(() => khung().Plugins.PushNotifications.addListener('registrationError', () => xong({ loi: 'LOI' })));
  });
  return chiChoDen(hua, HEN_DANG_KY_MS).then((r) => { goDung(); goLoi(); return r; });
}
/** Hàm 9 — CHỈ gọi trong cú chạm Bật của khách: quyền (hỏi nếu chưa) → register → { token } (hex, gửi nguyên cho POST /thiet-bi). */
export const dangKyThongBao = trong(async () => {
  const q = await quyenThongBaoMay();
  if (q.loi) return q;
  if (q.quyen === 'tu_choi') return { loi: 'TU_CHOI' };
  if (q.quyen !== 'cho_phep') {
    const x = quyenDay(await goi(() => khung().Plugins.PushNotifications.requestPermissions()));
    if (x.loi) return x;
    if (x.quyen !== 'cho_phep') return { loi: 'TU_CHOI' };
  }
  const cho = choMaThietBi();
  const r = await goi(() => khung().Plugins.PushNotifications.register());
  if (r.loi) return r;
  return cho;
});
/**
 * Tin → đường dẫn nội bộ: `mo` là đường dẫn nội bộ → nguyên; `mo` theo danh sách hợp đồng v49 (KH-THONG-BAO: `menu`, `mon:<mã>`…) hoặc tin `khuyen_mai`
 * → `/trangchu?mo=<mo>&tin=<id>` (App.jsx mở theo `mo` + báo /cham "day"; `mo` lạ của tin ưu đãi → Trang chủ); không thì đơn sẵn sàng → /don/<ma_don>.
 * Hàm 10 của khung KHÔNG đổi (chỉ đọc `notification.data` — trường riêng ngoài `aps`).
 */
export function duongTuTin(d) {
  if (!d || typeof d !== 'object') return '';
  if (duongNoiBo(d.mo)) return d.mo;
  if (d.loai === LOAI_DANG_NHAP_QUAY) return '/thongbao'; // v73
  if (laMoHopLe(d.mo)) return duongTinDay(d.mo, d.id);
  if (d.loai !== 'don_san_sang' && (d.loai === 'khuyen_mai' || (typeof d.mo === 'string' && d.mo))) return duongTinDay('trang_chu', d.id); // `mo` lạ → Trang chủ, vẫn báo chạm (như sw.js); tin đơn cũ giữ /don/<mã>
  const ma = typeof d.ma_don === 'string' || Number.isInteger(d.ma_don) ? String(d.ma_don) : '';
  return d.loai === 'don_san_sang' && /^[A-Za-z0-9_-]{1,40}$/.test(ma) ? `/don/${ma}` : '';
}
export const khiChamThongBao = (cb) => (!trongAppIphone() ? () => {} : nghe(() => khung().Plugins.PushNotifications.addListener('pushNotificationActionPerformed', (e) => {
  const d = duongTuTin(e && e.notification && e.notification.data);
  if (d) cb(d);
})));

// ----- 11, 12, 14, 15: hàm riêng của khung (TQDKhung trả lỗi bằng { loi, ma? }, không reject) -----
/** Hàm 11 — thẻ hội viên vào Ví Apple. `token` = token khách (khung tự gửi tới gốc POS dựng sẵn). → { da_them } | { loi, ma? }. */
export const themTheVi = trong(async (token) => {
  if (typeof token !== 'string' || !token || token.length > 4096) return { loi: 'LOI_TAI' };
  const r = await goi(() => khung().Plugins.TQDKhung.themTheVi({ duong_dan: DUONG_THE_VI, token }));
  return r.loi ? { loi: r.loi, ...(typeof r.ma === 'string' && r.ma ? { ma: r.ma } : {}) } : { da_them: r.da_them === true };
});
/** Hàm 12 — lưu tệp .json qua bảng Chia sẻ. → { da_chia_se } | { loi: 'HUY' | 'LOI' | … }. */
export const luuTep = trong(async (ten, noiDung) => {
  if (typeof ten !== 'string' || !/^[A-Za-z0-9_-][A-Za-z0-9._-]{0,79}\.json$/.test(ten) || typeof noiDung !== 'string') return { loi: 'LOI' };
  if (new TextEncoder().encode(noiDung).length > HOP_TEP_TOI_DA) return { loi: 'LOI' };
  const r = await goi(() => khung().Plugins.TQDKhung.luuTep({ ten, noi_dung: noiDung }));
  return r.loi ? r : { da_chia_se: r.da_chia_se === true };
});
/** Hàm 14 — mở Cài đặt của App (sau khi khách đã từ chối quyền). */
export const moCaiDatApp = trong(async () => {
  const r = await goi(() => khung().Plugins.TQDKhung.moCaiDat());
  return r.loi ? r : { da_mo: r.da_mo === true };
});
/** Hàm 15 — nhờ iPhone hỏi khách đánh giá App (Apple tự quyết có hiện hộp không). */
export const xinDanhGiaApp = trong(async () => {
  const r = await goi(() => khung().Plugins.TQDKhung.xinDanhGia());
  return r.loi ? r : { ok: r.ok === true };
});

// ----- 16, 17 (v3): tiếng nhắc tự ghi âm làm chuông thông báo nhắc việc (TQDKhung trả lỗi bằng { loi }, không reject) -----
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
/** Byte → base64 (không dùng btoa — K2c). */
export function base64Cua(u) {
  const ra = [];
  for (let i = 0; i < u.length; i += 3) {
    const n = (u[i] << 16) | ((u[i + 1] || 0) << 8) | (u[i + 2] || 0);
    ra.push(B64[(n >> 18) & 63], B64[(n >> 12) & 63], i + 1 < u.length ? B64[(n >> 6) & 63] : '=', i + 2 < u.length ? B64[n & 63] : '=');
  }
  return ra.join('');
}
/** Tên chuông khung đặt cho tiếng `id` (hợp đồng 2c — hàm 16 trả đúng tên này; nhắc ở hàm 4 gửi kèm làm `am_thanh`). */
export const tenAmThanh = (id) => `tqd_tieng_${id}.caf`;
/** Hàm 16 — giao tiếng vừa ghi (blob của MediaRecorder) cho khung làm chuông → { am_thanh, giay } | { loi }. Khung cũ / ngoài khung → { bo_qua: true }. */
export const luuTiengNhac = trong3(async (id, blob) => {
  if (typeof id !== 'string' || !MA_TIENG.test(id) || !blob || typeof blob.arrayBuffer !== 'function' || !(blob.size > 0) || Math.ceil(blob.size / 3) * 4 > HOP_TIENG_TOI_DA) return { loi: 'LOI' };
  let duLieu;
  try { duLieu = base64Cua(new Uint8Array(await blob.arrayBuffer())); } catch { return { loi: 'LOI' }; }
  const r = await chiChoDen(goi(() => khung().Plugins.TQDKhung.luuTieng({ id, du_lieu: duLieu })), HEN_LUU_TIENG_MS);
  if (r.loi) return { loi: r.loi };
  return r.am_thanh === tenAmThanh(id) ? { am_thanh: r.am_thanh, giay: Number.isFinite(r.giay) ? r.giay : 0 } : { loi: 'LOI' };
});
/** Hàm 17 — xoá chuông của tiếng `id`; không `id` → xoá HẾT tiếng của App (Đăng xuất / khách khác / xoá Kế hoạch) → { da_xoa } | { loi }. */
export const xoaTiengNhac = trong3(async (id) => {
  if (id !== undefined && (typeof id !== 'string' || !MA_TIENG.test(id))) return { loi: 'LOI' };
  const r = await goi(() => khung().Plugins.TQDKhung.xoaTieng(id === undefined ? {} : { id }));
  return r.loi ? r : { da_xoa: Number.isInteger(r.da_xoa) ? r.da_xoa : 0 };
});

// ----- 18, 19 (v4): Face ID / vân tay (passkey) — khung gọi hộp của Apple. `tuyChon` = NGUYÊN `tuy_chon` của POS; trả nguyên câu trả lời dạng JSON (base64url) để gửi lại POS -----
const trong4 = (f) => (...a) => khungPasskey().then((co) => (co ? f(...a) : BO_QUA)).catch(() => ({ loi: 'LOI' }));
/** Hàm 18 → { credential } | { loi: 'HUY' | 'DA_CO' | 'KHONG_HO_TRO' | 'LOI' }. Không hẹn giờ: khách đang nhìn hộp của Apple. */
export const taoPasskey = trong4(async (tuyChon) => {
  const r = await goi(() => khung().Plugins.TQDKhung.taoPasskey({ tuy_chon: tuyChon }));
  return r.loi ? { loi: r.loi } : r.credential ? { credential: r.credential } : { loi: 'LOI' };
});
/** Hàm 19 → { assertion } | { loi }. */
export const dungPasskey = trong4(async (tuyChon) => {
  const r = await goi(() => khung().Plugins.TQDKhung.dungPasskey({ tuy_chon: tuyChon }));
  return r.loi ? { loi: r.loi } : r.assertion ? { assertion: r.assertion } : { loi: 'LOI' };
});

// ----- 13: vị trí -----
function maLoiViTri(e) {
  const m = noiDungLoi(e);
  if (/denied|permission/.test(m)) return 'TU_CHOI';
  if (/time ?out|timed out/.test(m)) return 'HET_GIO';
  if (/services?|disabled|not enabled|unavailable/.test(m)) return 'KHONG_HO_TRO';
  return 'LOI';
}
/** Chờ `hua` tối đa `ms`; quá giờ → { loi: 'HET_GIO' } (kết quả muộn của plugin bị bỏ). */
function chiChoDen(hua, ms) {
  return new Promise((xong) => {
    const hen = setTimeout(() => xong({ loi: 'HET_GIO' }), ms);
    hua.then((r) => { clearTimeout(hen); xong(r); }, () => { clearTimeout(hen); xong({ loi: 'LOI' }); });
  });
}
async function viTriTuKhung() {
  // Hẹn giờ 16 s CHỈ bao lần lấy vị trí (plugin không trả lời), KHÔNG bao hộp thoại xin quyền: khách đọc hộp thoại lâu rồi bấm Cho phép vẫn lấy được.
  const q = await goi(() => khung().Plugins.Geolocation.checkPermissions(), maLoiViTri);
  if (q.loi) return q;
  if (q.location === 'denied') return { loi: 'TU_CHOI' }; // iOS không cho hỏi lại
  if (q.location !== 'granted') {
    const x = await goi(() => khung().Plugins.Geolocation.requestPermissions({ permissions: ['location'] }), maLoiViTri);
    if (x.loi) return x;
    if (x.location !== 'granted') return { loi: 'TU_CHOI' };
  }
  const v = await chiChoDen(goi(() => khung().Plugins.Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: VI_TRI_PLUGIN_MS, maximumAge: 0 }), maLoiViTri), HEN_VI_TRI_MS);
  if (v.loi) return v;
  const c = v.coords || {};
  return [c.latitude, c.longitude, c.accuracy].every(Number.isFinite) ? { lat: c.latitude, lng: c.longitude, sai_so_m: c.accuracy } : { loi: 'LOI' };
}
/** → { lat, lng, sai_so_m } | { loi } — chỉ gọi khi khách BẤM nút lấy vị trí (quyền chỉ xin lúc đó). */
export const layViTri = trong(() => viTriTuKhung().catch(() => ({ loi: 'LOI' })));

// ----- khởi động: nghe liên kết / chạm nhắc + MỘT bộ nghe bấm chung cho link ngoài -----
function khiBam(e) {
  const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
  if (!a || e.defaultPrevented) return;
  let u;
  try { u = new URL(a.href, window.location.href); } catch { return; }
  const ngoai = /^(tel|mailto|zalo):$/.test(u.protocol) || (u.protocol === 'https:' && u.host !== window.location.host && u.hostname !== HOST_APP && u.hostname !== `www.${HOST_APP}`);
  if (!ngoai) return;
  e.preventDefault();
  // Khung không mở được (thiếu plugin / lỗi) → đi như web thường, để nút gọi điện / Zalo / mail không chết âm thầm
  moNgoai(a.href).then((r) => { if (r && r.loi) window.location.href = a.href; }, () => {});
}
/** MỘT hàm App gọi lúc khởi động. `moDuong(duong_dan)` mở đúng màn. Trả hàm gỡ. Ngoài khung: không làm gì. */
export function batDauKhung({ moDuong }) {
  if (!trongAppIphone()) return () => {};
  const vao = (d) => { try { moDuong(d); } catch { /* màn không vỡ vì một đường dẫn */ } };
  const go = [khiMoTuLink(vao), khiChamNhac(vao), khiChamThongBao(vao)]; // hàm 10 gắn SỚM: chạm tin lúc App đã tắt hẳn, plugin giữ sự kiện tới khi có bộ nghe
  document.addEventListener('click', khiBam, true);
  return () => { go.forEach((g) => g()); document.removeEventListener('click', khiBam, true); };
}
