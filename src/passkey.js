// KH-FACEID-1 — đăng nhập bằng Face ID / vân tay (passkey, hợp đồng POS v71). CHỖ DUY NHẤT nói chuyện với máy xác thực: web + App Android dùng navigator.credentials;
// App iPhone gọi hộp của Apple qua cầu nối v4 (iphone.taoPasskey / dungPasskey). Khuôn mặt / vân tay KHÔNG BAO GIỜ rời máy; POS chỉ giữ khoá công khai.
// Lỗi ném ra là Error như api.js (có `code`); khách tự đóng hộp của máy → code 'HUY' (màn không báo gì).
import { batDauBatPasskey, xongBatPasskey, batDauVaoPasskey, xongVaoPasskey, tatPasskey } from './api.js';
import { trongAppIphone, khungPasskey, taoPasskey, dungPasskey } from './iphone.js';
import { dauVet } from './luuMay.js';
import { nd } from './noiDung/nd.js';

export const TEN_MIEN = 'tuquyduong.com'; // khoá gắn với tên miền này — bản xem thử ở địa chỉ khác không dùng được

// Dấu "máy này đang bật": { id: số máy ở POS, ma: mã khoá, chu: dấu vết khách (luuMay.dauVet) } — không SĐT, không token, không bí mật. Như kh_sdt_may (CLAUDE.md §8): KHÔNG thuộc luuMay.js, sống qua Đăng xuất
// (không thì nút Face ID biến mất đúng lúc cần đăng nhập lại); xoá khi khách tắt, POS báo khoá không còn, hoặc xoá tài khoản.
const KHOA_MAY = 'kh_passkey_may';
const KHOA_DA_MOI = 'kh_passkey_moi'; // '1' = đã mời bật một lần trên máy này
const khoMay = () => localStorage;
export function docMay(kho = khoMay) {
  try { const m = JSON.parse(kho().getItem(KHOA_MAY)); return m && Number.isInteger(m.id) && typeof m.ma === 'string' ? m : null; } catch { return null; }
}
export function ghiMay(id, ma, chu, kho = khoMay) { try { kho().setItem(KHOA_MAY, JSON.stringify({ id, ma, chu })); } catch { /* kho chặn: chỉ không nhớ */ } }
export function quenMay(kho = khoMay) { try { kho().removeItem(KHOA_MAY); } catch { /* kho chặn */ } }
/** Khoá máy đang nhớ có dùng được cho màn đang hiện số `sdt` không — máy hai khách dùng chung: hiện số của B thì KHÔNG mời quét vào tài khoản A (FACEID-3, soát vòng 1–2). Bấm "Không phải bạn?" (không còn số) → cũng không. */
export function mayCuaSo(sdt, kho = khoMay) { const m = docMay(kho); return !!m && !!sdt && m.chu === dauVet(sdt); }
/** Khách `sdt` xoá tài khoản → quên dấu máy, TRỪ khi dấu là của khách khác dùng chung máy. */
export function quenMayCua(sdt, kho = khoMay) { const m = docMay(kho), v = dauVet(sdt); if (!(m && m.chu && v && m.chu !== v)) quenMay(kho); }
/** Chưa mời lần nào trên máy này. Kho bị chặn → coi như đã mời (không nhớ được thì đừng hỏi mãi). */
export function chuaMoi(kho = khoMay) { try { return kho().getItem(KHOA_DA_MOI) === null; } catch { return false; } }
export function ghiDaMoi(kho = khoMay) { try { kho().setItem(KHOA_DA_MOI, '1'); } catch { /* kho chặn */ } }

// Màn được hiện bảng mời: bốn tab chính. Màn việc dở (Ví, Thanh toán, Theo dõi đơn…) có bảng riêng (đặt PIN…) — không đè, lần đăng nhập sau mời.
const TRANG_MOI = ['trangchu', 'menu', 'uudai', 'taikhoan'];
/** Có mời bật không, xét MỘT lần ngay sau đăng nhập bằng mật khẩu: đang phải báo quà → nhường; máy đã bật hoặc đã mời → thôi. */
export const nenMoi = ({ trang, coQua }) => TRANG_MOI.includes(trang) && !coQua && !docMay() && chuaMoi();

/** Máy này dùng được không: App iPhone → khung v4 trên iOS 16+; web → đúng tên miền + máy có Face ID / vân tay / mã máy. Không dùng được / lỗi → false (ẩn hết). */
export async function hoTroPasskey() {
  try {
    if (trongAppIphone()) return await khungPasskey();
    return window.location.hostname === TEN_MIEN && !!window.PublicKeyCredential && await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable() === true;
  } catch { return false; }
}

// ── base64url ↔ byte (không btoa / atob — K2c) ──
const B64U = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export function maHoa(dem) {
  const u = new Uint8Array(dem);
  let ra = '';
  for (let i = 0; i < u.length; i += 3) {
    const n = (u[i] << 16) | ((u[i + 1] || 0) << 8) | (u[i + 2] || 0), con = u.length - i;
    ra += B64U[(n >> 18) & 63] + B64U[(n >> 12) & 63] + (con > 1 ? B64U[(n >> 6) & 63] : '') + (con > 2 ? B64U[n & 63] : '');
  }
  return ra;
}
export function giaiMa(chuoi) {
  const s = String(chuoi).replace(/=+$/, ''), ra = new Uint8Array(Math.floor(s.length * 6 / 8));
  let n = 0, bit = 0, j = 0;
  for (const c of s) {
    n = ((n << 6) | B64U.indexOf(c)) & 0xffffff; bit += 6;
    if (bit >= 8) { bit -= 8; ra[j++] = (n >> bit) & 255; }
  }
  return ra;
}

const kemMa = (ds) => (ds || []).map((k) => ({ ...k, id: giaiMa(k.id) }));
const loiMay = (code) => { const e = new Error(code === 'HUY' ? '' : nd('fd.loi')); e.code = code; return e; };
const MA_WEB = { NotAllowedError: 'HUY', AbortError: 'HUY', InvalidStateError: 'DA_CO', NotSupportedError: 'KHONG_HO_TRO' };
async function trenWeb(viec) {
  let c;
  try { c = await viec(); } catch (e) { throw loiMay(MA_WEB[e && e.name] || 'LOI'); }
  if (!c) throw loiMay('LOI');
  const r = c.response, chung = { id: c.id, rawId: c.id, type: c.type, clientExtensionResults: {}, ...(c.authenticatorAttachment ? { authenticatorAttachment: c.authenticatorAttachment } : {}) };
  return r.attestationObject
    ? { ...chung, response: { clientDataJSON: maHoa(r.clientDataJSON), attestationObject: maHoa(r.attestationObject), transports: r.getTransports ? r.getTransports() : [] } }
    : { ...chung, response: { clientDataJSON: maHoa(r.clientDataJSON), authenticatorData: maHoa(r.authenticatorData), signature: maHoa(r.signature), ...(r.userHandle ? { userHandle: maHoa(r.userHandle) } : {}) } };
}
async function trongKhung(hua, ten) {
  const r = await hua;
  if (r.loi || !r[ten]) throw loiMay(r.loi || 'LOI');
  return r[ten];
}
// FACEID-3 (chủ quán 27.12: gạt là quét ngay như app ngân hàng). Android: khoá CHỈ trong máy (không "discoverable") → điện thoại hỏi thẳng vân tay / khuôn mặt, không qua hộp lưu khoá của Google.
const laAndroid = () => !trongAppIphone() && /Android/.test(navigator.userAgent || '');
const chiTrongMay = (t) => (laAndroid() ? { ...t, authenticatorSelection: { ...t.authenticatorSelection, residentKey: 'discouraged', requireResidentKey: false } } : t);
/** Nêu đúng khoá được dùng → không hộp chọn tài khoản; khoá chỉ-trong-máy BẮT BUỘC phải nêu mới tìm thấy. Safari / máy tính: giữ như POS gửi. */
const neuKhoa = (t, ds) => (ds.length && (trongAppIphone() || laAndroid()) ? { ...t, allowCredentials: ds.map((id) => ({ id, type: 'public-key', transports: ['internal'] })) } : t);
const taoKhoa = (t) => (trongAppIphone() ? trongKhung(taoPasskey(t), 'credential') : trenWeb(() => navigator.credentials.create({ publicKey: {
  ...chiTrongMay(t), challenge: giaiMa(t.challenge), user: { ...t.user, id: giaiMa(t.user.id) }, excludeCredentials: kemMa(t.excludeCredentials) } })));
const dungKhoa = (t) => (trongAppIphone() ? trongKhung(dungPasskey(t), 'assertion') : trenWeb(() => navigator.credentials.get({ publicKey: {
  ...t, challenge: giaiMa(t.challenge), allowCredentials: kemMa(t.allowCredentials) } })));

/** Báo máy bỏ khoá POS không còn nhận (trình duyệt mới có hàm này) — để hộp của máy lần sau không mời khoá chết. Không được cũng không sao. */
function baoKhoaChet(ma) {
  try { const f = window.PublicKeyCredential && window.PublicKeyCredential.signalUnknownCredential; if (f) f.call(window.PublicKeyCredential, { rpId: TEN_MIEN, credentialId: ma }).catch(() => {}); } catch { /* bỏ qua */ }
}

/** Đăng nhập → { token, khach } như đăng nhập mật khẩu (người gọi luuToken). `dsKhoa` = mã khoá được dùng; bỏ trống = khoá máy đang nhớ. POS báo khoá không còn → quên dấu máy, ném lỗi của POS. */
export async function vaoBangPasskey(dsKhoa) {
  const m = docMay();
  let traLoi;
  try { traLoi = await dungKhoa(neuKhoa((await batDauVaoPasskey()).tuy_chon, dsKhoa || (m ? [m.ma] : []))); } catch (e) {
    if (e.code === 'KHONG_HO_TRO' && trongAppIphone() && !dsKhoa) quenMay(); // khung: máy không còn khoá (đổi máy từ bản sao lưu, bỏ mã khoá màn hình) → ẩn nút, gạt bật lại được
    throw e;
  }
  try {
    const r = await xongVaoPasskey(traLoi);
    ghiMay(r.passkey_id, traLoi.id, dauVet(r.khach.sdt));
    return r;
  } catch (e) {
    if (e.code === 'PASSKEY_KHONG_CON') { quenMay(); baoKhoaChet(traLoi.id); }
    throw e;
  }
}

/** Bật cho khách ĐANG đăng nhập (`sdt`). Máy đã có sẵn khoá của khách (cài lại App, khoá đồng bộ từ máy khác) → xác nhận bằng chính khoá đó, không tạo thêm.
 *  → { token } mới khi đi đường xác nhận, {} khi vừa tạo khoá. Khoá của người khác → lỗi, KHÔNG đổi phiên. */
export async function batPasskey(sdt) {
  let traLoi;
  const { tuy_chon: t } = await batDauBatPasskey();
  try { traLoi = await taoKhoa(t); } catch (e) {
    if (e.code !== 'DA_CO') throw e;
    const cu = docMay(), r = await vaoBangPasskey((t.excludeCredentials || []).map((k) => k.id));
    if (r.khach.sdt === sdt) return { token: r.token };
    if (cu) ghiMay(cu.id, cu.ma, cu.chu); else quenMay();
    throw loiMay('LOI');
  }
  const r = await xongBatPasskey(traLoi);
  ghiMay(r.passkey.id, traLoi.id, dauVet(sdt));
  return {};
}

/** Tắt trên máy này: POS xoá khoá rồi mới quên dấu. POS nói "không còn" → coi như đã tắt. */
export async function tatTrenMay() {
  const m = docMay();
  if (!m) return;
  try { await tatPasskey(m.id); } catch (e) { if (e.code !== 'PASSKEY_KHONG_CO') throw e; }
  quenMay(); baoKhoaChet(m.ma);
}
