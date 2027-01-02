// Đọc nội dung App KH — MỘT chỗ (CLAUDE.md §11). Màn hình chỉ lấy chữ / ảnh / nút / danh sách / bật tắt qua các hàm ở đây và gắn `ndDau(khoa)`.
// Thứ tự lấy: (Chế độ sửa) lớp nháp → bản đã cập nhật (datBanNoiDung — khoNoiDung.js tải từ kho /api/nd) → `macDinh` trong danh mục. Giá trị hỏng → `macDinh` (một chữ hỏng không làm hỏng màn).
//
// Khuôn mục (src/noiDung/nd/<nhóm>.js): { khoa, man, ten, loai, macDinh, toiDa?, khoang?, bien?, goiY?, truong?, truongThem?, khoaCauTruc?, tiLe?, rongAnh? }
//   loai: chu (một dòng) · doan (nhiều dòng, "\n" = xuống dòng) · anh (đường dẫn, kèm tiLe) · nut ({ chu, dich } — dich thuộc DICH)
//         · danhsach (mảng đối tượng; `truong` khai mọi trường; `khoaCauTruc` = trường máy cần, không cho sửa; `truongThem` = trường thêm về sau, danh sách đã lưu được phép thiếu → coi như '') · battat (ẩn / hiện khối; `baNac: true` → thêm nấc 'sap' = "Sắp ra mắt", đọc bằng ndNac)
//   rongAnh: bề ngang tối đa khi nén ảnh ngang (mặc định 1080 — CheDoSuaBang.nenAnh).
//   bien: tên chỗ điền {…} trong chữ — bản cập nhật phải giữ đủ.
// Mục KHOÁ (không sửa ở App, /admin hiện 🔒 + chỉ đường): { khoa, man, ten, khoaBoi: 'pos' | 'tutinh' | 'khach', chiDuong } — chỉ dùng với ndDau().
import { DANH_MUC, DICH } from './nd/index.js';
import { KHOI_AN } from './khoiAn.js';

const LOAI = ['chu', 'doan', 'anh', 'nut', 'danhsach', 'battat'];
const KHOA_BOI = ['pos', 'tutinh', 'khach'];
const MA_DICH = DICH.map((d) => d[0]);
const ENV = import.meta.env || {};
const BAN_THAT = ENV.DEV === false; // bản dựng thật: khoá lạ → rỗng, không vỡ màn; dev / bài thử → báo lỗi ngay

const laChuoi = (x) => typeof x === 'string';
const laDoiTuong = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
/** Tên các chỗ điền {…} trong chữ. */
export const choDien = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
const cungTap = (a, b) => { const A = new Set(a), B = new Set(b); return A.size === B.size && [...A].every((x) => B.has(x)); };
const chuDung = (m, s) => laChuoi(s) && cungTap(choDien(s), m.bien || []) && (!m.toiDa || s.length <= m.toiDa);
/** Mục `chu` có `khoang: [nhỏ nhất, lớn nhất]` → chỉ nhận số nguyên trong khoảng. */
const soDung = (m, s) => !m.khoang || (/^\d+$/.test(s) && Number(s) >= m.khoang[0] && Number(s) <= m.khoang[1]);
const cauTruc = (m, x) => (m.khoaCauTruc || []).map((t) => x[t]).join('\u0001');
// Ảnh (KH-ADMIN-1 B3): CHỈ ảnh có sẵn của App (/anh/…, không "..") hoặc ảnh kho nội dung /api/nd/anh/<SHA-256 hex>. Mọi thứ khác (http…, //…, data:, javascript:…) → macDinh.
const ANH_APP = /^\/anh\/(?!.*\.\.)[\w./-]+$/;
const ANH_KHO = /^\/api\/nd\/anh\/[0-9a-f]{64}$/;
export const anhDung = (s) => laChuoi(s) && (ANH_APP.test(s) || ANH_KHO.test(s));
export const dongTrung = (m, gt) => new Set(gt.map((x) => JSON.stringify(Object.keys(m.truong).map((t) => x[t] ?? '')))).size !== gt.length;

/** Một trường của một dòng danh sách: trường thêm về sau (`truongThem`) được thiếu; còn lại là chuỗi, ảnh thì đúng luật ảnh. */
const truongDung = (m, t, v) => (v === undefined ? (m.truongThem || []).includes(t)
  : laChuoi(v) && (m.truong[t] !== 'anh' || anhDung(v)) && (m.truong[t] !== 'anhTrong' || v === '' || anhDung(v)));

/** Giá trị `gt` có dùng được cho mục `m` không (cùng luật cho macDinh, bản cập nhật, nháp và bảng sửa ở /admin). */
export function hopLe(m, gt) {
  switch (m.loai) {
    case 'chu': case 'doan': return chuDung(m, gt) && soDung(m, gt);
    case 'anh': return anhDung(gt);
    case 'nut': return laDoiTuong(gt) && chuDung(m, gt.chu) && MA_DICH.includes(gt.dich);
    case 'battat': return typeof gt === 'boolean' || (m.baNac === true && gt === 'sap');
    case 'danhsach': {
      if (!Array.isArray(gt) || !laDoiTuong(m.truong)) return false;
      const goc = new Set((Array.isArray(m.macDinh) ? m.macDinh : []).map((x) => cauTruc(m, x)));
      const kc = (m.khoaCauTruc || []).length > 0;
      return gt.every((x) => laDoiTuong(x) && Object.keys(x).every((t) => t in m.truong)
        && Object.keys(m.truong).every((t) => truongDung(m, t, x[t])) && (!kc || goc.has(cauTruc(m, x))))
        && (!kc || new Set(gt.map((x) => cauTruc(m, x))).size === gt.length) // mỗi ô một khoá cấu trúc (khoá React, lọc món)
        && !dongTrung(m, gt); // F2: không hai dòng giống hệt ở MỌI danh sách (vd home.feat.mon trùng mã → trùng khoá React)
    }
    default: return false;
  }
}

/** Kiểm danh mục → mảng lời báo lỗi (rỗng = đúng). Bài thử chạy trên TOÀN BỘ danh mục. */
export function kiemDanhMuc(ds) {
  const loi = [], da = new Set();
  for (const m of ds) {
    const t = `«${m && m.khoa}»`, bao = (x) => loi.push(`${t} ${x}`);
    if (!laChuoi(m.khoa) || !/^\w+(\.\w+)+$/.test(m.khoa)) bao('khoá sai dạng <nhóm>.<tên>');
    if (da.has(m.khoa)) bao('khoá trùng'); da.add(m.khoa);
    if (!m.man) bao('thiếu man');
    if (!m.ten) bao('thiếu ten');
    if (m.khoaBoi !== undefined || m.chiDuong !== undefined) {
      if (!KHOA_BOI.includes(m.khoaBoi)) bao('khoaBoi phải là pos | tutinh | khach');
      if (!m.chiDuong) bao('mục khoá thiếu chiDuong');
      continue;
    }
    if (!LOAI.includes(m.loai)) { bao(`loai lạ hoặc thiếu loai (${m.loai})`); continue; }
    if (m.macDinh === undefined) { bao('thiếu macDinh'); continue; }
    const chu = m.loai === 'nut' ? (m.macDinh || {}).chu : m.macDinh;
    if (['chu', 'doan', 'nut'].includes(m.loai) && laChuoi(chu)) {
      if (!cungTap(choDien(chu), m.bien || [])) bao(`bien [${m.bien || ''}] khác chỗ điền trong macDinh [${choDien(chu)}]`);
      if (m.toiDa && chu.length > m.toiDa) bao(`toiDa ${m.toiDa} < độ dài mặc định ${chu.length}`);
    }
    if (m.loai === 'nut' && !MA_DICH.includes((m.macDinh || {}).dich)) bao(`nut.dich lạ (${(m.macDinh || {}).dich}) — phải thuộc DICH`);
    if (m.baNac !== undefined && (m.baNac !== true || m.loai !== 'battat' || m.chon)) bao('baNac chỉ dùng cho battat không có chon');
    if (m.loai === 'anh' && !m.tiLe) bao('ảnh thiếu tiLe');
    if (m.loai === 'danhsach') {
      const la = laDoiTuong(m.truong) && Array.isArray(m.macDinh) ? [...new Set(m.macDinh.flatMap((x) => Object.keys(x)))].filter((x) => !(x in m.truong)) : [];
      if (!laDoiTuong(m.truong)) bao('danhsach thiếu truong'); else if (la.length) bao(`danhsach có trường không khai: ${la}`);
      if ([...(m.khoaCauTruc || []), ...(m.truongThem || [])].some((x) => !laDoiTuong(m.truong) || !(x in m.truong))) bao('khoaCauTruc / truongThem có trường không khai');
      if ((m.truongThem || []).some((x) => (m.truong || {})[x] === 'anh' || (m.khoaCauTruc || []).includes(x))) bao('truongThem không được là ảnh bắt buộc (dùng anhTrong) hay khoá cấu trúc');
    }
    if (!loi.some((x) => x.startsWith(t)) && !hopLe(m, m.macDinh)) bao(`macDinh sai loại ${m.loai}`);
  }
  return loi;
}
const MUC = new Map(DANH_MUC.map((m) => [m.khoa, m]));
let ban = { so_ban: 0, gia_tri: {} };
let lopNhap = null; // Chế độ sửa (KH-ADMIN-1 D4): nháp của /admin + chữ đang gõ — CHỈ khoNoiDung / CheDoSua đặt khi có vé quản trị VÀ đang sửa
let cachXem = null; // KH-ADMIN-3c, CHỈ CheDoSua đặt: 'sua' = thấy cả khối đang tắt (KHOI_AN) · 'khach' = đúng bản khách đang thấy (bỏ qua lớp nháp) · null = khách và mọi nơi khác
let gocAnh = null; // địa chỉ kho nội dung (khoNoiDung.js đặt lúc nạp) — ghép vào ảnh kho ở MỘT chỗ khi vẽ; chưa đặt → giữ đường dẫn tương đối
let nhoAnh = new WeakMap();
let phien = 0;
const nguoiNghe = new Set();

function muc(khoa) {
  const m = MUC.get(khoa);
  if (!m && !BAN_THAT) throw new Error(`nd: khoá "${khoa}" không có trong danh mục nội dung (src/noiDung/nd/)`);
  return m;
}
function lay(khoa) {
  const m = muc(khoa);
  if (!m || m.khoaBoi) { if (m && !BAN_THAT) throw new Error(`nd: "${khoa}" là mục khoá (${m.khoaBoi}) — chỉ dùng ndDau()`); return undefined; }
  const nhap = lopNhap && cachXem !== 'khach' ? lopNhap[khoa] : undefined;
  if (nhap !== undefined && hopLe(m, nhap)) return nhap;
  const gt = ban.gia_tri[khoa];
  return gt !== undefined && hopLe(m, gt) ? gt : m.macDinh;
}
const dien = (s, bien) => String(s).replace(/\{(\w+)\}/g, (x, t) => (bien && bien[t] != null ? String(bien[t]) : x));
/** Đường dẫn ảnh để vẽ: ảnh kho /api/nd/anh/<mã> → <địa chỉ kho>/anh/<mã>; ảnh có sẵn của App giữ nguyên. */
const TIEN_TO_KHO = /^\/api\/nd(?=\/)/;
export const duongAnh = (s) => (gocAnh !== null && typeof s === 'string' && TIEN_TO_KHO.test(s) ? s.replace(TIEN_TO_KHO, gocAnh) : s);

/** Chữ (điền `{bien}`; thiếu biến thì giữ nguyên `{…}`, không bịa). */
export const nd = (khoa, bien) => { const v = lay(khoa); return v === undefined ? '' : dien(v, bien); };
/** Chữ thành MẢNG phần (chỗ điền là phần riêng) — React vẽ mỗi phần một nút chữ, y như JSX `{so} việc…` cũ (giữ nguyên điểm ảnh). */
export const ndPhan = (khoa, bien) => {
  const v = lay(khoa);
  return v === undefined ? [] : String(v).split(/(\{\w+\})/).filter(Boolean).map((p) => { const t = /^\{(\w+)\}$/.exec(p); return t && bien && bien[t[1]] != null ? bien[t[1]] : p; });
};
/** Nút → { chu, dich }. `boDich`: trang đang ẩn ở nơi này — quán đặt nút dẫn tới đó thì dùng cả chữ lẫn đích mặc định (KH-AND-6). */
export const ndNut = (khoa, boDich = '') => { const v = lay(khoa); return (v && boDich && v.dich === boDich ? muc(khoa).macDinh : v) || { chu: '', dich: '' }; };
/** Ảnh → đường dẫn (đã ghép địa chỉ kho nếu là ảnh kho). */
export const ndAnh = (khoa) => duongAnh(lay(khoa) || '');
/** Danh sách → mảng (trường ảnh đã ghép địa chỉ kho; cùng bản → cùng mảng, để nơi nhớ theo mảng — kehoach.js — không tính lại). */
export function ndDs(khoa) {
  const v = lay(khoa) || [];
  const m = MUC.get(khoa);
  const tAnh = m && m.truong ? Object.keys(m.truong).filter((t) => m.truong[t] === 'anh' || m.truong[t] === 'anhTrong') : []; // anhTrong = ảnh được để trống (KH-DIP-LE)
  const them = (m && m.truongThem) || []; // trường thêm về sau: dòng đã lưu chưa có → ''
  if (!v.some((x) => tAnh.some((t) => TIEN_TO_KHO.test(String(x[t]))) || them.some((t) => x[t] === undefined))) return v;
  if (!nhoAnh.has(v)) nhoAnh.set(v, v.map((x) => ({ ...Object.fromEntries(them.map((t) => [t, ''])), ...x, ...Object.fromEntries(tAnh.map((t) => [t, duongAnh(x[t] ?? '')])) })));
  return nhoAnh.get(v);
}
/** Mục bật / tắt có hai thẻ chọn (`chon`, vd Kiểu Menu) → chữ của lựa chọn đang dùng; mục khác → ''. */
export const ndChon = (khoa) => { const m = muc(khoa); return m && Array.isArray(m.chon) ? m.chon[lay(khoa) === false ? 0 : 1] : ''; };
/** Bật / tắt khối (khoá lạ ở bản thật → hiện). */
export const ndHien = (khoa) => lay(khoa) !== false || (cachXem === 'sua' && khoa in KHOI_AN);
/** Mục bật / tắt ba nấc (`baNac`) → 'mo' · 'sap' (Sắp ra mắt) · 'an'. */
export const ndNac = (khoa) => { const v = lay(khoa); return v === false ? 'an' : v === 'sap' ? 'sap' : 'mo'; };
/** Thuộc tính đánh dấu chỗ sửa: { 'data-nd': khoá } (+ 'data-nd-khoa' cho mục khoá) — Chế độ sửa dựa vào đây để viền vàng / hiện 🔒. */
export function ndDau(khoa) {
  const m = muc(khoa);
  if (!m) return {};
  return m.khoaBoi ? { 'data-nd': khoa, 'data-nd-khoa': m.khoaBoi } : { 'data-nd': khoa };
}

const bao = () => { phien++; nguoiNghe.forEach((f) => f()); };
/** Đặt bản nội dung đã cập nhật { so_ban, gia_tri: { khoá: giá trị } } (null / sai dạng = về mặc định) rồi báo người nghe. */
export function datBanNoiDung(b) {
  ban = laDoiTuong(b) && laDoiTuong(b.gia_tri) ? { so_ban: Number.isInteger(b.so_ban) ? b.so_ban : 0, gia_tri: b.gia_tri } : { so_ban: 0, gia_tri: {} };
  bao();
}
/** Bản đang dùng { so_ban, gia_tri } (chỉ đọc). */
export const banDangDung = () => ban;
/** Lớp nháp của Chế độ sửa: { khoá: giá trị } — thắng bản đang chạy khi hợp lệ; null = bỏ lớp (khách KHÔNG BAO GIỜ có lớp này). */
export function datLopNhap(lop) { lopNhap = laDoiTuong(lop) ? lop : null; bao(); }
/** Đang ở Chế độ sửa (có lớp nháp) — khách luôn false. */
export const dangXemNhap = () => lopNhap !== null && cachXem !== 'khach';
/** Chế độ sửa: 'sua' | 'khach' | null (xem `cachXem`). Tắt sửa / thoát thì PHẢI đặt lại null. */
export function datCachXem(c) { if (c !== cachXem) { cachXem = c; bao(); } }
export const dangThayCho = () => cachXem === 'sua';
/** Địa chỉ kho nội dung (để ghép ảnh kho khi vẽ). */
export function datGocAnh(goc) { gocAnh = String(goc || '').replace(/\/+$/, ''); nhoAnh = new WeakMap(); }
/** Nghe bản mới (trả hàm bỏ nghe) — dạng của useSyncExternalStore. */
export const ngheNoiDung = (f) => { nguoiNghe.add(f); return () => nguoiNghe.delete(f); };
/** Số lần đổi bản (tăng mỗi lần datBanNoiDung / datLopNhap) — để vỏ App vẽ lại. */
export const phienNoiDung = () => phien;
