// Địa chỉ giao có cấu trúc (KH-MUA-3, chủ quán 01–02.12.2026) — hàm thuần, KHÔNG gọi mạng, KHÔNG lưu máy.
// Dạng gửi POS (thử Ahamove 01.12: ghim đúng 7/7): "<số nhà, ngõ, đường>[, <Phường|Xã> <tên MỚI>], Hà Nội[, <Plus Code>]" — mã LUÔN ở cuối (Ahamove theo mã).
// Tên phường / xã cũ chỉ để TÌM (không bao giờ vào dia_chi). Mọi hàm toạ độ (vị trí vừa lấy, toa_do của báo phí v26, bản đồ) cũng ở đây — một chỗ.
import { PHUONG_HN, TEN_LOAI, TINH } from './duLieu/phuongHaNoi.js';
import { maPlus, MA_PLUS_CUOI, MA_PLUS_DAU } from './plusCode.js';
import { nd } from './noiDung/nd.js';

export const DUONG_TOI_DA = 120;  // ô "Số nhà, ngõ / ngách, tên đường"
export const DIA_CHI_TOI_DA = 200; // trần `dia_chi` của POST /giao/bao-phi (hợp đồng: chữ 5–200 ký tự; POS utils/giaoHang.js DIA_CHI_TOI_DA.GO) — quá → POS trả DIA_CHI_TRONG
export const DUONG_TOI_THIEU = 3;
const SO_DONG = 8;                // danh sách gợi ý ô Phường
const LECH_TOI_DA = 200;          // mét — toa_do của báo phí xa vị trí vừa lấy hơn thế → bỏ mã (C5)

/** Bỏ dấu, thường hoá, đ → d, gộp khoảng trắng. */
export const boDau = (s) => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/\s+/g, ' ').trim();
// Bản bỏ dấu GIỮ ĐỘ DÀI từng ký tự (để cắt chuỗi gốc theo vị trí khớp).
const boDauGiu = (s) => [...s.normalize('NFC')].map((c) => (/[đĐ]/.test(c) ? 'd' : c.normalize('NFD')[0].toLowerCase())).join('');
const TEN = PHUONG_HN.map((p) => boDau(p.ten));
const TEN_CU = PHUONG_HN.map((p) => p.cu.map((c) => boDau(c[1])));
const doiCu = ([loai, ten, loaiHuyen, huyen, biChia]) => ({ loai, ten, loaiHuyen, huyen, biChia });

/** "Phường Giảng Võ" / "Xã Phúc Thọ". */
export const tenDayDu = (p) => (p ? `${TEN_LOAI[p.loai]} ${p.ten}` : '');
// Chữ loại người dùng gõ kèm ("phường", "xã", "thị trấn", "p.", "tt.") — chỉ cắt khi cả chuỗi không khớp gì (tên như "Phương Liệt" giữ nguyên).
const catLoai = (q) => q.replace(/^(?:phuong|xa|thi tran|tt\.?|p\.)\s*|^p\s+/, '').trim();
const khopTen = (q) => {
  const dau = [], giua = [];
  TEN.forEach((t, i) => { if (t.startsWith(q)) dau.push(i); else if (t.includes(q)) giua.push(i); });
  return [...dau, ...giua];
};
const khopCu = (q) => TEN_CU.map((ds, i) => [i, ds.map((t, j) => (t.includes(q) ? j : -1)).filter((j) => j >= 0)]).filter(([, j]) => j.length);
const chuanQ = (q) => {
  const q0 = boDau(q);
  if (q0.length < 2) return '';
  const q1 = catLoai(q0);
  return khopTen(q0).length || khopCu(q0).length || q1.length < 2 ? q0 : q1;
};

/** Ô Phường: ≤ 8 dòng { phuong, khop: 'ten' | 'cu', cu?: [{ loai, ten, loaiHuyen, huyen, biChia }] } — tên MỚI (bắt đầu bằng q, rồi chứa q) trước, rồi tên CŨ. */
export function timPhuong(q) {
  const qq = chuanQ(q);
  if (!qq) return [];
  const da = new Set(), ra = [];
  for (const i of khopTen(qq)) { da.add(i); ra.push({ phuong: PHUONG_HN[i], khop: 'ten' }); }
  for (const [i, js] of khopCu(qq)) if (!da.has(i)) ra.push({ phuong: PHUONG_HN[i], khop: 'cu', cu: js.map((j) => doiCu(PHUONG_HN[i].cu[j])) });
  return ra.slice(0, SO_DONG);
}

/** Đúng MỘT tên cũ bị chia (biChia 1) khớp q → { loai, ten, huyen, n (số đơn vị mới nhận phần của nó), moi: chữ loại các đơn vị mới }; không → null. */
export function tenCuBiChia(q) {
  const qq = chuanQ(q);
  if (!qq) return null;
  const nhom = new Map();
  for (const [i, js] of khopCu(qq)) {
    for (const j of js) {
      const c = doiCu(PHUONG_HN[i].cu[j]);
      if (!c.biChia) continue;
      const k = `${c.loai}|${boDau(c.ten)}|${boDau(c.huyen)}`;
      if (!nhom.has(k)) nhom.set(k, { ...c, moi: new Set() });
      nhom.get(k).moi.add(PHUONG_HN[i].loai);
    }
  }
  if (nhom.size !== 1) return null;
  const [c] = nhom.values();
  const loaiMoi = [...c.moi];
  const n = PHUONG_HN.filter((p) => p.cu.some((x) => x[0] === c.loai && x[1] === c.ten && x[3] === c.huyen)).length;
  return { loai: c.loai, ten: c.ten, huyen: c.huyen, n, moi: loaiMoi.length === 1 ? TEN_LOAI[loaiMoi[0]].toLowerCase() : `${TEN_LOAI.p.toLowerCase()} / ${TEN_LOAI.x.toLowerCase()}` };
}
/** Dòng tên cũ dưới một gợi ý; `ten` thay chỗ tên (màn chèn dấu để tô <mark>). */
export const chuCu = (c, ten = c.ten) => nd(`gh.cu${c.biChia ? 'Mot' : ''}.${c.loai}`, { ten, huyen: c.huyen });
/** Dòng đầu danh sách khi tên cũ bị chia (A3). */
export const chuChia = (c, ten = c.ten) => nd('gh.chia', { loai: TEN_LOAI[c.loai], ten, n: c.n, moi: c.moi });

/** Chữ ô đường đã làm sạch (gộp khoảng trắng, bỏ dấu phẩy thừa cuối) — kiểm độ dài trên chữ này. */
export const sachDuong = (s) => String(s || '').replace(/\s+/g, ' ').replace(/^[\s,]+|[\s,]+$/g, '');
/** dia_chi gửi POST /giao/bao-phi: "<mã>, <đường>, <Phường …>, Hà Nội". `phuong` = mục PHUONG_HN hoặc null; `ma` = Plus Code hoặc ''.
 *  Mã ĐẦU (chat thử Ahamove 07.12: mã cuối bị Ahamove bỏ qua với địa chỉ "ngách … ngõ …"; mã đầu được theo 3/3).
 *  Không vượt DIA_CHI_TOI_DA nếu còn cách: giữ mã + đường + Phường đã chọn; tên phường sổ App không nhận ra (`phuongChu`, ≤ 60) quá chỗ thì
 *  BỎ hẳn (không cắt dở — cắt theo từ có thể thành tên phường khác). Chỉ đường (+ mã) đã quá trần thì trả nguyên — màn kiểm bằng `diaChiQuaDai` và nhắc khách rút gọn. */
export function ghepDiaChi({ duong, phuong, phuongChu = '', ma }) { // phuongChu: tên phường sổ App không nhận ra (ngoài 126 phường mới) — giữ nguyên khi chưa chọn Phường (N4)
  const ghep = (p) => [ma || '', sachDuong(duong), p, TINH].filter(Boolean).join(', ');
  if (phuong) return ghep(tenDayDu(phuong));
  const p = sachDuong(phuongChu);
  return p && ghep(p).length > DIA_CHI_TOI_DA ? ghep('') : ghep(p); // không vừa → BỎ hẳn tên phường sổ (cắt theo từ có thể ra tên một phường khác có thật — soát KH-KHOP-2)
}
/** true khi chữ địa chỉ dài quá trần POS (đếm như POS: gộp khoảng trắng, cắt hai đầu). */
export const diaChiQuaDai = (s) => String(s || '').trim().replace(/\s+/g, ' ').length > DIA_CHI_TOI_DA;
/** Tách Plus Code ở ĐẦU (dạng mới) hoặc CUỐI (địa chỉ lưu trước 07.12) → { ma, con } (con = chữ còn lại, bỏ dấu phẩy / khoảng trắng thừa). */
function tachMa(s) {
  const t = String(s == null ? '' : s).normalize('NFC').trim();
  const d = MA_PLUS_DAU.exec(t);
  if (d) return { ma: d[1].toUpperCase(), con: t.slice(d[0].length).trim() };
  const m = MA_PLUS_CUOI.exec(t);
  return m ? { ma: m[1].toUpperCase(), con: t.slice(0, m.index).trim().replace(/,$/, '') } : { ma: '', con: t };
}

// Cụm số nhà: số (12, 12A, 12/3, 12-14) KHÔNG đứng ngay sau các chữ dưới (đó là số ngõ / tầng / tòa…).
const KHONG_PHAI_SO_NHA = /(?:^|[\s,])(?:ngo|ngach|hem|kiet|to|khu|tang|toa|phong|p|km)\.?\s*$/;
/** true khi chữ đường có số nhà (B5 — chỉ để nhắc, không chặn). */
export function coSoNha(duong) {
  for (const doan of boDauGiu(String(duong || '')).split(',')) {
    for (const m of doan.matchAll(/(^|[^a-z0-9])\d+[a-z]?(?:[/-]\d+[a-z]?)*(?![0-9])/g)) { // không dùng `(?<!…)`: iPhone dưới iOS 16.4 không đọc được mẫu đó
      if (!KHONG_PHAI_SO_NHA.test(doan.slice(0, m.index + m[1].length))) return true;
    }
  }
  return false;
}

const DUOI_TINH = new RegExp(`,?\\s*(?:(?:tp|thanh pho)\\.?\\s*)?${boDau(TINH)}\\s*$`);
const DAU_LOAI = /^(?:phuong|xa|thi tran)\s+/;
const HUYEN_CU = new Set(PHUONG_HN.flatMap((p) => p.cu.map((c) => boDau(c[3]))));
/** Ngược ghepDiaChi: chữ địa chỉ (hồ sơ, chip đã giao) → { duong, phuong (mục | null), ma }. Không tách được → cả chuỗi vào đường (cắt `toiDa`, mặc định 120 — ô nhập). */
export function tachDiaChi(s, toiDa = DUONG_TOI_DA) {
  const tm = tachMa(s), { ma } = tm;
  let { con } = tm;
  const t = DUOI_TINH.exec(boDauGiu(con));
  if (t) con = con.slice(0, t.index);
  let phuong = null;
  const phay = con.lastIndexOf(',');
  if (phay > 0) {
    const cuoi = boDau(con.slice(phay + 1)), loai = DAU_LOAI.exec(cuoi);
    let i = HUYEN_CU.has(cuoi) ? -1 : TEN.indexOf(cuoi); // tên trơn (kể cả "Phương Liệt") — trừ tên trùng QUẬN / HUYỆN cũ (Đống Đa, Hoàn Kiếm…): đó là địa chỉ kiểu cũ
    if (i < 0 && loai) { i = TEN.indexOf(cuoi.slice(loai[0].length)); if (i >= 0 && loai[0].trim() !== boDau(TEN_LOAI[PHUONG_HN[i].loai])) i = -1; }
    if (i >= 0) { phuong = PHUONG_HN[i]; con = con.slice(0, phay); }
  }
  return { duong: sachDuong(con).slice(0, toiDa), phuong, ma };
}
/** Chữ địa chỉ cho khách xem (chip đã giao, Chi tiết / Lịch sử đơn): "<đường>, <Phường …>" — không mã, không tỉnh; không cắt chữ dài. */
export const nhanChip = (s) => { const t = tachDiaChi(s, Infinity); return [t.duong, tenDayDu(t.phuong)].filter(Boolean).join(', '); };
/** Bỏ Plus Code ở ĐẦU hoặc CUỐI chữ địa chỉ (khách không cần thấy) cùng dấu phẩy / khoảng trắng thừa — hộp "Ahamove hiểu là". */
export const boMa = (s) => tachMa(s).con;
const DAU_HUYEN = /^(?:(?:quan|huyen|thi xa)\s+|[qh]\.\s*)/;
/** true khi ô đường có một đoạn SAU dấu phẩy là tên quận / huyện / thị xã cũ (kèm hay không chữ "Quận / Huyện / Thị xã / Q. / H.") — địa chỉ kiểu cũ, cần chọn Phường / Xã mới. */
export const coTenHuyenCu = (duong) => String(duong || '').split(',').slice(1).some((d) => { const x = boDau(d); return HUYEN_CU.has(x) || HUYEN_CU.has(x.replace(DAU_HUYEN, '')); });

// ── Toạ độ ──
const so = (x) => typeof x === 'number' && Number.isFinite(x);
/** Vị trí vừa lấy (viTri.js) → { ma: Plus Code, gps: { lat, lng } } — chỉ giữ trong bộ nhớ trang. */
export const dinhVi = (v) => ({ ma: maPlus(v.lat, v.lng), gps: { lat: v.lat, lng: v.lng } });
/** toa_do của POST /giao/bao-phi (v26) → { lat, lng } khi hai số trong khung Việt Nam (vĩ 8–24, kinh 102–110); không → null. Không lưu, không gửi lại POS. */
export function docToaDo(r) {
  const t = r && r.toa_do;
  return t && so(t.lat) && so(t.lng) && t.lat >= 8 && t.lat <= 24 && t.lng >= 102 && t.lng <= 110 ? { lat: t.lat, lng: t.lng } : null;
}
/** Khoảng cách hai điểm (mét, haversine). */
export function khoangCach(a, b) {
  const R = 6371000, rad = (x) => (x * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
export const lechXa = (a, b) => khoangCach(a, b) > LECH_TOI_DA;
/** Đường dẫn mở Google Maps tại điểm (thẻ mới). */
export const duongBanDo = (d) => (d ? `https://www.google.com/maps?q=${d.lat},${d.lng}` : '');
