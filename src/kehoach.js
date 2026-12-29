// Kế hoạch và nhắc việc (KH-UI-5b): hàm tính CHÉP NGUYÊN logic demo (dayInfo, renderCal, holList, upList, SEASON…) thành hàm thuần,
// và phần LƯU TRÊN MÁY (khoá kh_kehoach). Bài thử cong_cu/thu_KHUI5b.js so từng ô với bảng lấy từ chính hàm của demo (thu_KHUI5b_mau.json).
// "Hôm nay" luôn là tham số { d, m, y } lấy từ giờ POS (bayGio()) — KHÔNG đọc đồng hồ máy, KHÔNG new Date(chuỗi giờ POS) (CLAUDE.md §6).
// Chữ ở danh mục noiDung/nd/keHoach.js (đọc qua nd()); thứ / Can / Chi / tiết khí cố định ở noiDung/coDinh/lich.js; LUNAR + tipTiet ở lich.js.
import { LUNAR, TERM_TIPS, tipTiet } from './lich.js';
import { nd, ndDs } from './noiDung/nd.js';
import { boMa } from './diaChiGiao.js';
import { KE_HOACH } from './noiDung/nd/keHoach.js';
import { SEASON, WD, THU_NGAN } from './noiDung/coDinh/lich.js';
import { tiengDoc } from './tiengNhac.js';
import { chuongCuaGio } from './chuongCuaBan.js';
import { luiDoc, viecHoan } from './nhacHoan.js';
import { docNgay, ngayChuoi, viecNgay, cacLan, daXongLan as daXong, jd as jdNgay, chuoiJd, GIO_RE, HAN_NHAC, LAN_XONG_TOI_DA, chuNhac, nhacTuPhut, gioPhut, amSangDuong, ngayKeTiep, soNgayThang, lichAm, CHU_KY, sapHang, trangThaiHang, trangThaiGiay, homNayThuoc, chuKyHomNay, trangThaiXe, chuHang, chuGiay, gioThuocChuaUong, chuKyTrong } from './kehoachLap.js';
export { themXe, suaXe, datKmXe, xoaXe, doiNhacXe, ghiXongHang, ghiLanSua, luuHang, xoaHang, datNgayGiay, themThuoc, xoaThuoc, doiNhacThuoc, doiUong, bayNgayThuoc } from './kehoachXe.js';
export { chuHang, chuGiay, chuLich, chuXe, gioThuocChuaUong, chuKyTrong, batChuKy, tatChuKy, ghiKyMoi, doiDaiChuKy, doiHanhChuKy, doiNhacChuKy } from './kehoachLap.js';
import { VK, MA_DIP } from './noiDung/vanKhan.js';
import { so, idMoi, TOI_DA, xeDoc, thuocDoc, thuocXongDoc, chuKyDoc } from './kehoachXe.js';
import { bangDangMo, dangMo } from './tienIchNac.js';
import { vkNext, dipSapXep, tenNganDip, tenDip } from './vanKhan.js';

export { TERM_TIPS };
export const KHOA_KE_HOACH = 'kh_kehoach';
export const SO_NGAY_SAP_TOI = 30;
// Ngày lễ (danh mục kh.leDuong / kh.leAmLich — sửa được ở /admin): bảng tra { 'd/m': tên }. Dòng sai dạng (không phải d/m trong lịch) bị BỎ QUA; trùng ngày thì dòng đầu thắng.
const DANG_NGAY = /^(\d{1,2})\/(\d{1,2})$/;
const nhoLe = new WeakMap();
// MÃ lễ (KH-SUA-2 B1) = tên MẶC ĐỊNH của dòng cùng ngày d/m trong danh mục: đổi tên ở /admin không đổi mã; các dòng cùng mã là MỘT lễ (ba ngày Tết 1–3/1 âm); gợi ý quà
// (`kh.leQua`) khớp theo mã. Ngày /admin thêm mới (không có ở mặc định) → mã là tên hiện tại. Không thêm cột vào danh mục: bản nội dung đã lưu (không có cột đó) vẫn hợp lệ.
function maMacDinh(khoa) {
  const ra = {};
  KE_HOACH.find((m) => m.khoa === khoa).macDinh.forEach(({ ngay, ten }) => { const t = DANG_NGAY.exec(ngay), k = +t[1] + '/' + +t[2]; if (!(k in ra)) ra[k] = ten; });
  return ra;
}
const MA_LE = { 'kh.leDuong': maMacDinh('kh.leDuong'), 'kh.leAmLich': maMacDinh('kh.leAmLich') };
function bangLe(khoa, toiDaNgay) {
  const ds = ndDs(khoa);
  let b = nhoLe.get(ds);
  if (!b) {
    b = { ten: {}, ma: {} };
    ds.forEach(({ ngay, ten }) => { const t = DANG_NGAY.exec(String(ngay).trim()); if (t && +t[1] >= 1 && +t[1] <= toiDaNgay && +t[2] >= 1 && +t[2] <= 12 && String(ten).trim()) { const k = +t[1] + '/' + +t[2]; if (!(k in b.ten)) { b.ten[k] = ten; b.ma[k] = MA_LE[khoa][k] ?? ten; } } });
    nhoLe.set(ds, b);
  }
  return b;
}
export const leDuong = () => bangLe('kh.leDuong', 31).ten;
export const leAmLich = () => bangLe('kh.leAmLich', 30).ten;
/** Tên HIỆN TẠI của các ngày lễ có gợi ý quà tặng (khớp theo mã trong `kh.leQua`; không có lễ nào mang mã đó → giữ chữ của dòng). */
export function leCoQua() {
  const tenTheoMa = new Map();
  for (const b of [bangLe('kh.leDuong', 31), bangLe('kh.leAmLich', 30)]) for (const k of Object.keys(b.ten)) if (!tenTheoMa.has(b.ma[k])) tenTheoMa.set(b.ma[k], b.ten[k]);
  return ndDs('kh.leQua').map((x) => tenTheoMa.get(x.ten) ?? x.ten);
}
const DAI_TIEU_DE = 120;
const TOI_DA_VIEC = 500;
// demo upList: các lễ này đã có ở tiện ích Cúng — nhận theo NGÀY ÂM (Tết 1–3/1, Đoan ngọ 5/5, Vu Lan 15/7, Trung thu 15/8), KHÔNG theo tên: chủ quán đổi tên lễ ở /admin vẫn lọc đúng (KH-ADMIN-1 F1)
const KHONG_VAO_SAP_TOI = new Set(['1/1', '2/1', '3/1', '5/5', '15/7', '15/8']);

export { ngayChuoi, docNgay, viecNgay };
/** Giờ VN "YYYY-MM-DD…" (bayGio()) → { d, m, y }; không đọc được → null. */
export const homNayTuGio = (gio) => docNgay(String(gio || '').slice(0, 10));

const jd = jdNgay;
const tuJd = (j) => LUNAR.jdToDate(j);
const thuCua = (d, m, y) => new Date(y, m - 1, d).getDay(); // dựng từ thành phần ngày → không lệ thuộc múi giờ máy

/** Demo dayInfo: ngày âm, tiết khí, ngày lễ (dương + âm, không tính tháng nhuận), thứ. */
export function thongTinNgay(d, m, y) {
  const l = LUNAR.solar2lunar(d, m, y), tm = LUNAR.term(l.jd);
  const le = [leDuong()[d + '/' + m], !l.leap && leAmLich()[l.d + '/' + l.m]].filter(Boolean);
  return { l, tm, le, wd: thuCua(d, m, y) };
}

/** Mùa của một ngày (demo SEASON(LUNAR.term(TJ()).idx)): { n: 'Đông', ic: 'moon' }. */
export const muaNgay = (n) => SEASON(LUNAR.term(jd(n)).idx);

/** Thẻ ngày `calHero` của demo: mọi chữ đã ghép sẵn. `chon` = ngày đang chọn, `homNay` = hôm nay. */
export function theNgay(chon, homNay) {
  const x = thongTinNgay(chon.d, chon.m, chon.y), se = SEASON(x.tm.idx), la = chon.d === homNay.d && chon.m === homNay.m && chon.y === homNay.y;
  const con = x.tm.endJd - x.l.jd;
  return {
    thu: la ? nd('kh.thuHomNay', { thu: WD[x.wd] }) : WD[x.wd], lon: String(chon.d), thang: nd('kh.thangNam', { m: chon.m, y: chon.y }),
    am: `${x.l.d}/${x.l.m}${x.l.leap ? nd('kh.nhuan') : ''}`, ngayAm: x.l.d, thangAm: `/${x.l.m}${x.l.leap ? nd('kh.nhuan') : ''}`,
    namCanChi: nd('kh.namCC', { cc: LUNAR.yearName(x.l.y) }), thangNgayCanChi: nd('kh.thangNgayCC', { t: LUNAR.monthName(x.l.m, x.l.y), n: LUNAR.dayName(x.l.jd) }),
    mua: se, tiet: x.tm.name, chip: nd('kh.chipTiet', { mua: se.n, tiet: x.tm.name }),
    conLai: x.tm.startsToday ? nd('kh.tietBatDau') : con <= 0 ? nd('kh.tietMai', { tiet: x.tm.nextName }) : nd('kh.tietCon', { so: con + 1, tiet: x.tm.nextName }),
    le: x.le.join(' · '), tip: tipTiet(x.tm.idx), tietIdx: x.tm.idx,
  };
}

/**
 * Lưới tháng của demo (tuần bắt đầu thứ Hai, 35 hoặc 42 ô). `coViec(d, m, y)` cho biết ngày đó có việc chưa xong ('viec'), có việc quá hạn ('qua') hay không (rỗng) — chuông "Việc của tôi".
 * Chấm "Từ TQD" không có (POS chưa có dữ liệu).
 */
export function luoiThang(y, m, homNay, chon, coViec = () => false) {
  const batDau = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const j0 = LUNAR.jdFromDate(1, m, y) - batDau;
  const o = [];
  for (let i = 0; i < 42; i++) {
    const dt = tuJd(j0 + i), trong = dt.m === m;
    if (i === 35 && !trong) break;
    const l = LUNAR.solar2lunar(dt.d, dt.m, dt.y), tk = LUNAR.term(l.jd);
    const le = !!(leDuong()[dt.d + '/' + dt.m] || (!l.leap && leAmLich()[l.d + '/' + l.m]));
    o.push({
      d: dt.d, m: dt.m, y: dt.y, ngoai: !trong, homNay: dt.d === homNay.d && dt.m === homNay.m && dt.y === homNay.y,
      chon: dt.d === chon.d && dt.m === chon.m && dt.y === chon.y, cn: i % 7 === 6, le,
      am: l.d === 1 ? l.d + '/' + l.m : String(l.d), tiet: tk.startsToday ? tk.name : '', coViec: coViec(dt.d, dt.m, dt.y) || '',
    });
  }
  return o;
}

/** "Ngày lễ trong tháng" của demo: [{ d, n, al }]. */
export function leTrongThang(y, m) {
  const le = [], daCo = new Set(), soNgay = new Date(y, m, 0).getDate(), bd = bangLe('kh.leDuong', 31), ba = bangLe('kh.leAmLich', 30);
  for (let d = 1; d <= soNgay; d++) {
    const l = LUNAR.solar2lunar(d, m, y), kd = d + '/' + m, ka = l.d + '/' + l.m;
    [kd in bd.ten && { n: bd.ten[kd], ma: bd.ma[kd], al: '' }, !l.leap && ka in ba.ten && { n: ba.ten[ka], ma: ba.ma[ka], al: nd('kh.leAm', { d: l.d, m: l.m }) }].filter(Boolean).forEach(({ n, ma, al }) => {
      if (!daCo.has(ma)) { daCo.add(ma); le.push({ d, n, al }); }
    });
  }
  return le;
}

// ----- ngày lễ sắp tới (demo nextLunar, nextSolar, holList; âm → dương: kehoachLap.amSangDuong) -----
function tiepAm(ld, lm, homNay) {
  let y = LUNAR.solar2lunar(homNay.d, homNay.m, homNay.y).y;
  for (let i = 0; i < 3; i++, y++) { const j = amSangDuong(ld, lm, y); if (j !== null && j >= jd(homNay)) return j; }
  return null;
}
function tiepDuong(d, m, homNay) {
  let j = LUNAR.jdFromDate(d, m, homNay.y);
  if (j < jd(homNay)) j = LUNAR.jdFromDate(d, m, homNay.y + 1);
  return j;
}

/** Demo holList: ngày lễ gần nhất trước — [{ n, j, cal }]. */
export function holList(homNay) {
  const bd = bangLe('kh.leDuong', 31), ba = bangLe('kh.leAmLich', 30);
  const a = Object.entries(bd.ten).map(([k, n]) => { const [d, m] = k.split('/').map(Number); return { n, ma: bd.ma[k], j: tiepDuong(d, m, homNay), cal: nd('kh.calDuong', { d, m }) }; });
  const thay = new Set();
  Object.entries(ba.ten).forEach(([k, n]) => {
    if (thay.has(ba.ma[k])) return;
    thay.add(ba.ma[k]);
    const [d, m] = k.split('/').map(Number), j = tiepAm(d, m, homNay);
    if (j) a.push({ n, ma: ba.ma[k], j, cal: nd('kh.calAm', { d, m }) });
  });
  return a.sort((x, y) => x.j - y.j);
}

/** Số ngày từ hôm nay tới `j` → "Hôm nay" / "N ngày" (demo tl-date). */
export const conLai = (j, homNay) => (j - jd(homNay) === 0 ? nd('kh.conHom') : nd('kh.conNgay', { so: j - jd(homNay) }));
/** "d/m" (kèm /năm nếu khác năm nay) của một ngày Julius — demo fJ(j).split(', ')[1]. */
export function ngayNgan(j, homNay) { const x = tuJd(j); return x.d + '/' + x.m + (x.y !== homNay.y ? '/' + x.y : ''); }
export const dayThang = (j) => { const x = tuJd(j); return x.d + '/' + x.m; };

/**
 * Demo upList (bản cuối): việc của tôi chưa xong, sinh nhật / giỗ, ngày cúng (mọi dịp trừ Cúng giỗ), ngày lễ — trong 30 ngày, gần nhất trước. `bang` = bản Kế hoạch đã lưu.
 * Mỗi mục { j, t, s, k, di, ngay?, dip? } — `di` = chỗ mở khi bấm: 'viec' (kèm `ngay` 'YYYY-MM-DD') · 'nguoi' · 'cung' (kèm `dip`) · 'le'.
 */
export function upList(homNay, bangGoc, xung) {
  const bang = bangDangMo(bangGoc);
  const out = [], tj = jd(homNay), cuoi = tj + SO_NGAY_SAP_TOI;
  bang.viec.forEach((v) => cacLan(v, tj, cuoi).forEach((j) => {
    if (daXong(v, j)) return;
    out.push({ j, t: v.tieu, s: (v.gio || nd('kh.caNgay')) + ' · ' + (typeof v.nhac === 'number' ? chuNhac(nhacTuPhut(v.nhac, v.gio)) : nd('kh.khongNhac')), k: nd('kh.tagViec'), di: 'viec', ngay: chuoiJd(j) });
  }));
  bang.nguoi.forEach((p) => {
    const j = ngayKeTiep(p.cal, p.d, p.m, homNay);
    if (j !== null && j <= cuoi) out.push({ j, t: nd(p.loai === 'gio' ? 'kh.gioTen' : 'kh.snTen', { ten: p.ten }), s: thuNgayNgan(j, homNay), k: nd(p.loai === 'gio' ? 'kh.tagGio' : 'kh.tagSn'), di: 'nguoi' });
  });
  if (dangMo('vankhan')) VK.filter((v) => !v.gio).forEach((v) => {
    const j = vkNext(v, homNay, bang.nguoi);
    if (j && j <= cuoi) { const l = lichAm(j); out.push({ j, t: nd(`vkd.${v.id}.ten`), s: nd('kh.calAm', { d: l.d, m: l.m }), k: nd('kh.tagCung'), di: 'cung', dip: v.id }); }
  });
  const boLe = new Set(Object.entries(leAmLich()).filter(([k]) => KHONG_VAO_SAP_TOI.has(k)).map(([, n]) => n)); // tên HIỆN TẠI của các lễ đó (đổi tên vẫn lọc)
  if (dangMo('ngaycannho')) holList(homNay).filter((h) => h.j <= cuoi && !boLe.has(h.n)).forEach((h) => out.push({ j: h.j, t: h.n, s: h.cal, k: nd('kh.tagLe'), di: 'le' }));
  bang.xe.forEach((x) => {
    sapHang(x, tj).forEach(({ hang, st }) => { if (st.soon || (st.denJ !== null && st.denJ <= cuoi)) out.push({ j: Math.max(tj, st.denJ ?? tj), t: `${hang.ten} · ${x.ten}`, s: chuHang(st), k: nd('ti.tagXe'), di: 'xe' }); });
    x.giayTo.forEach((g) => { const st = trangThaiGiay(g, tj); if (st.j !== null && st.j <= cuoi) out.push({ j: Math.max(tj, st.j), t: `${g.ten} · ${x.ten}`, s: chuGiay(st, homNay), k: nd('ti.tagXe'), di: 'xe' }); });
  });
  const gioChuaUong = gioThuocChuaUong(bang, tj);
  gioChuaUong.forEach((g) => out.push({ j: tj, t: nd('thuoc.nhacTieu'), s: g, k: nd('ti.tagThuoc'), di: 'thuoc' }));
  if (bang.chuKy.bat && coChuKy(xung)) {
    const n = chuKyHomNay(bang.chuKy, tj);
    if (n.nextJ <= cuoi && n.nextJ >= tj) out.push({ j: n.nextJ, t: nd('chuky.sapToi'), s: nd('chuky.sapToiPhu', { so: bang.chuKy.dai }), k: nd('ti.tagChuKy'), di: 'chuky' });
  }
  return out.sort((a, b) => a.j - b.j);
}

/** Ô Chu kỳ ẩn khi khách xưng anh / chú / bác / ông (A2); chưa biết xưng hô → vẫn hiện. */
export const coChuKy = (xungHo) => !['anh', 'chu', 'bac', 'ong'].includes(xungHo);
/** Dòng nhỏ dưới mỗi ô tiện ích (demo toolBadge): 'mua' · 'vk' · 'ngay' · 'xe' · 'thuoc' · 'chuky'. */
export function chuThich(id, homNay, bang) {
  const nay = (j) => (j - jd(homNay) ? nd('kh.badgeNg', { so: j - jd(homNay) }) : nd('kh.badgeNay'));
  if (id === 'mua') return nd('kh.badgeMua', { mua: muaNgay(homNay).n });
  if (id === 'vk') { const a = dipSapXep(homNay, bang.nguoi).find((x) => x.j); return a ? tenNganDip(a.v, a.j) + ' · ' + nay(a.j) : ''; }
  if (id === 'ngay') {
    const a = [...bang.nguoi.map((p) => ({ n: p.ten, j: ngayKeTiep(p.cal, p.d, p.m, homNay) })).filter((x) => x.j !== null), ...holList(homNay)].sort((x, y) => x.j - y.j)[0];
    return a ? a.n.replace(nd('kh.badgeBoTienTo'), '') + ' · ' + nay(a.j) : '';
  }
  if (id === 'xe') {
    const n = bang.xe.filter((x) => trangThaiXe(x, jd(homNay)).soon).length;
    return bang.xe.length ? nd('xe.badgeCo', { xe: bang.xe.length, them: n ? nd('xe.badgeSap', { so: n }) : nd('xe.badgeOn') }) : nd('xe.badgeTrong');
  }
  if (id === 'thuoc') { const t = homNayThuoc(bang, jd(homNay)); return t.all ? nd('thuoc.badge', { xong: t.done, tong: t.all }) : nd('thuoc.badgeTrong'); }
  const ck = bang.chuKy; // 'chuky'
  return !ck.bat ? nd('chuky.badgeBat') : nd('chuky.badgeNgay', { so: chuKyHomNay(ck, jd(homNay)).day });
}

// ----- LƯU TRÊN MÁY (D1) -----
// Một bản duy nhất ở khoá kh_kehoach: { v:1, viec:[{ id, ngay, gio ('' = cả ngày), tieu, nhac (phút từ 00:00 của ngày việc, âm = trước; null = không), xong,
// lap:{ k, n, den }|null, lanXong:['YYYY-MM-DD'…≤24], moc }], leNhac:{ <mã lễ — tên mặc định của lễ, xem MA_LE>:true },
// nguoi:[{ id, loai:'sn'|'gio', ten, cal:'duong'|'am', d, m, nam (năm sinh|null), nhac (phút như việc cả ngày: 480 = 8h cùng ngày, -240 = 20h hôm trước, -3840 = 8h trước 3 ngày; null = không) }]  (KH-UI-5e),
// vk:{ ten, ho, dc, nm, fs (cỡ chữ 14–26), tick:{ '<dịp>:<năm>':[chỉ số lễ vật đã sắm] }, nhac:{ <dịp>:true } } }. Thiếu nguoi / vk (bản 5b–5d) → mặc định. (Bản cũ có trường anBanner — nút ✕ đã bỏ ở KH-UI-5d — đọc bỏ qua.)
// Bản 5b cũ (không có lap / lanXong; nhac là true / false) đọc được: nhac true → đúng giờ của việc. Không gửi gì lên máy chủ.
// Quy tắc xoá (đăng xuất / đổi khách) ở luuMay.js. Kho tiêm vào để thử.
const kho = () => localStorage;
const lay = (k) => (typeof k === 'function' ? k() : k);
/** Khoá nhắc lễ → MÃ lễ hiện có. Nhận MÃ, hoặc TÊN hiện tại của một lễ (bản lưu cũ khoá theo tên, kể cả tên đã đổi ở /admin); mã thắng tên; khoá lạ → không có. */
function maTheoKhoa() {
  const bang = [bangLe('kh.leDuong', 31), bangLe('kh.leAmLich', 30)], ra = new Map();
  bang.forEach((b) => Object.keys(b.ten).forEach((k) => ra.set(b.ma[k], b.ma[k])));
  bang.forEach((b) => Object.keys(b.ten).forEach((k) => { if (!ra.has(b.ten[k])) ra.set(b.ten[k], b.ma[k]); }));
  return ra;
}
export const TOI_DA_NGUOI = 100;
export const TEN_NGUOI_TOI_DA = 40;
export const CO_CHU = { nho: 14, lon: 26, mac: 17, buoc: 2 };
const TOI_DA_TICK = 60; // số cặp dịp:năm giữ lại
const vkTrong = () => ({ ten: null, ho: null, dc: null, nm: null, fs: CO_CHU.mac, tick: {}, nhac: {} });
export const keHoachTrong = () => ({ viec: [], leNhac: {}, nguoi: [], vk: vkTrong(), xe: [], thuoc: [], thuocXong: {}, chuKy: chuKyTrong(), lui: [] });
const MOC_NHAC_NGUOI = [null, 480, -240, -3840]; // giá trị lưu (phút): không · 8h cùng ngày · 20h hôm trước · 8h trước 3 ngày
/** [[chữ, giá trị]…] của chọn "Nhắc trước" ở bảng người thân — chữ ở danh mục (kh.nhacNguoi0–3). */
export const nhacNguoi = () => MOC_NHAC_NGUOI.map((ph, i) => [nd(`kh.nhacNguoi${i}`), ph]);
const LOAI_LAP = ['ngay', 'tuan', 'thang', 'nam', 'namam', 'amlich', 'sau'];

const nhacHopLe = (n) => n === null || typeof n === 'boolean' || (Number.isInteger(n) && n >= HAN_NHAC[0] && n <= HAN_NHAC[1]);
/** Kiểu lặp đọc từ bản lưu: hỏng → undefined (việc coi như không lặp). */
function lapDoc(l) {
  if (!l || typeof l !== 'object' || !LOAI_LAP.includes(l.k) || !Number.isInteger(l.n) || l.n < 1 || l.n > 365) return undefined;
  return { k: l.k, n: l.k === 'amlich' || l.k === 'namam' ? 1 : l.n, den: docNgay(l.den) ? l.den : '', ...(l.k === 'namam' && l.d30 === true ? { d30: true } : {}) }; // d30: giỗ ngày 30 âm — năm thiếu nhắc 29, năm đủ vẫn 30
}
function viecHopLe(v) {
  return v && typeof v === 'object' && typeof v.id === 'string' && v.id && !!docNgay(v.ngay) && (v.gio === '' || GIO_RE.test(v.gio))
    && typeof v.tieu === 'string' && v.tieu.trim() && v.tieu.length <= DAI_TIEU_DE && nhacHopLe(v.nhac) && typeof v.xong === 'boolean';
}
function viecDoc(v) {
  const ra = { id: v.id, ngay: v.ngay, gio: v.gio, tieu: v.tieu.trim(), nhac: v.nhac === true ? (gioPhut(v.gio) ?? 480) : typeof v.nhac === 'number' ? v.nhac : null, xong: v.xong };
  const lap = lapDoc(v.lap);
  if (lap) {
    ra.lap = lap;
    ra.lanXong = (Array.isArray(v.lanXong) ? v.lanXong.filter((x) => !!docNgay(x)) : []).sort().slice(-LAN_XONG_TOI_DA);
    if (docNgay(v.moc)) ra.moc = v.moc;
  }
  const tieng = ra.nhac === null ? null : tiengDoc(v.tieng); // chuông tự ghi âm (KH-NHAC-2): chỉ { id, ten }, và chỉ khi việc có nhắc
  if (tieng) ra.tieng = tieng;
  return ra;
}

/** Một người thân đọc từ bản lưu: hỏng → null. */
function nguoiDoc(p) {
  if (!p || typeof p !== 'object' || typeof p.id !== 'string' || !p.id || (p.loai !== 'sn' && p.loai !== 'gio') || (p.cal !== 'duong' && p.cal !== 'am')) return null;
  const ten = typeof p.ten === 'string' ? p.ten.trim().slice(0, TEN_NGUOI_TOI_DA) : '';
  if (!ten || !so(p.m, 1, 12) || !so(p.d, 1, p.cal === 'am' ? 30 : soNgayThang(p.m, 2000))) return null;
  return { id: p.id, loai: p.loai, ten, cal: p.cal, d: p.d, m: p.m, nam: p.loai === 'sn' && so(p.nam, 1800, 2200) ? p.nam : null, nhac: MOC_NHAC_NGUOI.includes(p.nhac) ? p.nhac : null };
}
/** Thông tin văn khấn đọc từ bản lưu: thiếu / hỏng → mặc định từng phần. */
function vkDoc(o) {
  const vk = vkTrong();
  if (!o || typeof o !== 'object' || Array.isArray(o)) return vk;
  const chuoiHoacNull = (x, dai) => (typeof x === 'string' ? x.slice(0, dai) : null); // null = chưa nhập (hiện gợi ý); '' = khách chủ ý để trống
  vk.ten = chuoiHoacNull(o.ten, 80); vk.ho = chuoiHoacNull(o.ho, 40); vk.dc = chuoiHoacNull(o.dc, 300); vk.nm = chuoiHoacNull(o.nm, 80);
  if (so(o.fs, CO_CHU.nho, CO_CHU.lon)) vk.fs = o.fs;
  if (o.tick && typeof o.tick === 'object' && !Array.isArray(o.tick)) {
    Object.keys(o.tick).slice(-TOI_DA_TICK).forEach((k) => {
      const [dip, nam] = k.split(':');
      if (MA_DIP.includes(dip) && /^\d{4}$/.test(nam) && Array.isArray(o.tick[k])) vk.tick[k] = [...new Set(o.tick[k].filter((i) => so(i, 0, 29)))].sort((a, b) => a - b);
    });
  }
  if (o.nhac && typeof o.nhac === 'object' && !Array.isArray(o.nhac)) Object.keys(o.nhac).forEach((k) => { if (o.nhac[k] === true && MA_DIP.includes(k)) vk.nhac[k] = true; });
  return vk;
}

/** Đọc bản lưu; thiếu / hỏng / sai dạng → bỏ phần hỏng (không vỡ màn). */
export function docKeHoach(k = kho) {
  const bang = keHoachTrong();
  let tho;
  try { tho = JSON.parse(lay(k).getItem(KHOA_KE_HOACH)); } catch { return bang; }
  if (!tho || typeof tho !== 'object' || Array.isArray(tho)) return bang;
  if (Array.isArray(tho.viec)) {
    const ids = new Set();
    tho.viec.filter(viecHopLe).forEach((v) => { if (!ids.has(v.id) && bang.viec.length < TOI_DA_VIEC) { ids.add(v.id); bang.viec.push(viecDoc(v)); } });
  }
  if (tho.leNhac && typeof tho.leNhac === 'object' && !Array.isArray(tho.leNhac)) { const tuKhoa = maTheoKhoa(); Object.keys(tho.leNhac).forEach((khoa) => { const ma = tuKhoa.get(khoa); if (ma && tho.leNhac[khoa] === true) bang.leNhac[ma] = true; }); }
  if (Array.isArray(tho.nguoi)) {
    const ids = new Set();
    tho.nguoi.forEach((p) => { const x = nguoiDoc(p); if (x && !ids.has(x.id) && bang.nguoi.length < TOI_DA_NGUOI) { ids.add(x.id); bang.nguoi.push(x); } });
  }
  bang.vk = vkDoc(tho.vk);
  bang.lui = luiDoc(tho.lui);
  const ids = new Set();
  (Array.isArray(tho.xe) ? tho.xe : []).forEach((x) => { const v = xeDoc(x); if (v && !ids.has(v.id) && bang.xe.length < TOI_DA.xe) { ids.add(v.id); bang.xe.push(v); } });
  (Array.isArray(tho.thuoc) ? tho.thuoc : []).forEach((t) => { const v = thuocDoc(t); if (v && !ids.has(v.id) && bang.thuoc.length < TOI_DA.thuoc) { ids.add(v.id); bang.thuoc.push(v); } });
  bang.thuocXong = thuocXongDoc(tho.thuocXong);
  bang.chuKy = chuKyDoc(tho.chuKy);
  return bang;
}
/** Ghi bản lưu; kho bị chặn → false (màn KHÔNG được báo "đã lưu"). */
export function ghiKeHoach(bang, k = kho) {
  try { lay(k).setItem(KHOA_KE_HOACH, JSON.stringify({ v: 1, viec: bang.viec, leNhac: bang.leNhac, nguoi: bang.nguoi, vk: bang.vk, xe: bang.xe, thuoc: bang.thuoc, thuocXong: bang.thuocXong, chuKy: bang.chuKy, ...(bang.lui && bang.lui.length ? { lui: bang.lui } : {}) })); return true; } catch { return false; }
}
/** Nút "Xoá toàn bộ dữ liệu Kế hoạch trên máy này". Kho chặn → false. */
export function xoaKeHoach(k = kho) {
  try { lay(k).removeItem(KHOA_KE_HOACH); return true; } catch { return false; }
}

/** Chuẩn hoá phần nhập của một việc; tiêu đề trống / ngày sai → null (màn nhắc lại). `nhac` = phút hoặc null; `lap` = { k, n, den }|null. */
function viecTuNhap({ ngay, gio, tieu, nhac, lap, tieng }) {
  const t = String(tieu || '').trim().slice(0, DAI_TIEU_DE), g = GIO_RE.test(gio) ? gio : '';
  const l = lap ? lapDoc(lap) : undefined, nh = typeof nhac === 'number' && nhacHopLe(nhac) ? nhac : null, tg = nh === null ? null : tiengDoc(tieng);
  if (!t || !docNgay(ngay)) return null;
  return { ngay, gio: g, tieu: t, nhac: nh, xong: false, ...(tg ? { tieng: tg } : {}), ...(l ? { lap: l, lanXong: [] } : {}) };
}
/** Thêm việc: tiêu đề trống → null; không giờ = việc cả ngày. */
export function themViec(bang, nhap) {
  const v = viecTuNhap(nhap);
  if (!v || bang.viec.length >= TOI_DA_VIEC) return null;
  return { ...bang, viec: [...bang.viec, { id: idMoi(), ...v }] };
}
/** Sửa tên / ngày / giờ / lặp / nhắc của một việc (`nhap.ngay` sai / thiếu → giữ ngày cũ; việc lặp: ngày mới là ngày BẮT ĐẦU, lần đã xong giữ nguyên;
 *  đổi kiểu lặp thì làm lại danh sách lần đã xong). */
export function suaViec(bang, id, nhap) {
  const goc = bang.viec.find((x) => x.id === id), v = goc && viecTuNhap({ ...nhap, ngay: docNgay(nhap.ngay) ? nhap.ngay : goc.ngay });
  if (!v) return null;
  const giuLan = goc.lap && v.lap && goc.lap.k === v.lap.k && goc.lap.n === v.lap.n;
  const doiNhac = ['ngay', 'gio', 'nhac'].some((x) => goc[x] !== v[x]); // đổi lúc nhắc thì bỏ lần hoãn cũ
  const moi = { id, ...v, xong: goc.xong, ...(giuLan ? { lanXong: goc.lanXong, ...(goc.moc ? { moc: goc.moc } : {}) } : {}) };
  return { ...bang, viec: bang.viec.map((x) => (x.id === id ? moi : x)), ...(doiNhac && bang.lui ? { lui: bang.lui.filter((l) => l.id !== id) } : {}) };
}
export const xoaViec = (bang, id) => ({ ...bang, viec: bang.viec.filter((v) => v.id !== id), ...(bang.lui ? { lui: bang.lui.filter((l) => l.id !== id) } : {}) });
/** Bật / tắt nhắc một ngày lễ theo MÃ lễ (`holList(...)[i].ma`), không theo tên — đổi tên ở /admin không làm mất nhắc. */
export const doiNhacLe = (bang, khoa) => {
  const le = { ...bang.leNhac }, ma = maTheoKhoa().get(khoa);
  if (le[khoa]) delete le[khoa]; else if (ma && le[ma]) delete le[ma]; else if (ma) le[ma] = true;
  return { ...bang, leNhac: le };
};


// ----- NGƯỜI THÂN (sinh nhật · giỗ) -----
/** Chuẩn hoá phần nhập: tên trống / ngày sai (30/2 dương, 31 âm, tháng ngoài 1–12) → null. */
function nguoiTuNhap({ loai, ten, cal, d, m, nam, nhac }) {
  const x = nguoiDoc({ id: 'x', loai, ten, cal, d: +d, m: +m, nam: nam ? +nam : null, nhac: nhac === undefined ? null : nhac });
  return x && { loai: x.loai, ten: x.ten, cal: x.cal, d: x.d, m: x.m, nam: x.nam, nhac: x.nhac };
}
/** Giỗ LUÔN tính theo âm lịch (chủ quán 08.12 08:51): nhập giỗ dương lịch → từ chối (form đã đổi sang âm trước khi lưu). */
const hopLoaiLich = (x) => x && (x.loai !== 'gio' || x.cal === 'am') ? x : null;
export function themNguoi(bang, nhap) {
  const x = hopLoaiLich(nguoiTuNhap(nhap));
  return x && bang.nguoi.length < TOI_DA_NGUOI ? { ...bang, nguoi: [...bang.nguoi, { id: idMoi(), ...x }] } : null;
}
export function suaNguoi(bang, id, nhap) {
  const x = hopLoaiLich(nguoiTuNhap(nhap));
  return x && bang.nguoi.some((p) => p.id === id) ? { ...bang, nguoi: bang.nguoi.map((p) => (p.id === id ? { id, ...x } : p)) } : null;
}
export const xoaNguoi = (bang, id) => ({ ...bang, nguoi: bang.nguoi.filter((p) => p.id !== id) });
/** Danh sách người thân, lần tới gần nhất trước: [{ p, j }] (j = số ngày Julius dương). */
export const nguoiSapXep = (bang, homNay) => bang.nguoi.map((p) => ({ p, j: ngayKeTiep(p.cal, p.d, p.m, homNay) })).filter((x) => x.j !== null).sort((a, b) => a.j - b.j);
/** "Tròn N tuổi" của lần sinh nhật ở ngày `j`: cần năm sinh; chưa tới tuổi 1 → ''. */
export const tronTuoi = (p, j) => (p.loai === 'sn' && p.nam && tuJd(j).y - p.nam >= 1 ? nd('kh.tronTuoi', { so: tuJd(j).y - p.nam }) : '');

// ----- VĂN KHẤN: thông tin, lễ vật đã sắm, nhắc dịp cúng, cỡ chữ -----
/** Đổi một hay nhiều trường ten · ho · dc · nm của Tín chủ. */
export const datThongTinVk = (bang, truong) => ({ ...bang, vk: vkDoc({ ...bang.vk, ...truong }) });
/** Tick / bỏ tick lễ vật số `i` của dịp `dip` ở năm `nam`. */
export function tickLeVat(bang, dip, nam, i) {
  const k = `${dip}:${nam}`, cu = bang.vk.tick[k] || [];
  const moi = cu.includes(i) ? cu.filter((x) => x !== i) : [...cu, i];
  return { ...bang, vk: vkDoc({ ...bang.vk, tick: { ...bang.vk.tick, [k]: moi } }) };
}
export const doiNhacDip = (bang, dip) => {
  const nhac = { ...bang.vk.nhac };
  if (nhac[dip]) delete nhac[dip]; else nhac[dip] = true;
  return { ...bang, vk: vkDoc({ ...bang.vk, nhac }) };
};
export const doiCoChu = (bang, buoc) => ({ ...bang, vk: { ...bang.vk, fs: Math.min(CO_CHU.lon, Math.max(CO_CHU.nho, bang.vk.fs + buoc * CO_CHU.buoc)) } });

// ----- NHẮC NGÀY CẦN NHỚ + DỊP CÚNG (B4, C4) -----
const KHUNG_NHAC = 1100; // ngày: dựng mốc nhắc / chuông cho ngần này ngày tới
const NHAC_XE = -7 * 1440 + 480; // xe: 08:00 trước hạn 7 ngày
const NHAC_DIP = -240;   // dịp cúng: 20:00 hôm trước ("nhắc trước 1 ngày để kịp sắm lễ")
function lanTrongKhung(tinh, tu, den) {
  const ra = [];
  for (let t = tu; t <= den;) { const j = tinh(tuJd(t)); if (!j || j > den) break; ra.push(j); t = j + 1; }
  return ra;
}
/**
 * Bản Kế hoạch + các "việc ảo" để TÍNH nhắc và chuông trên lịch (không lưu, không hiện ở danh sách việc): mỗi lần sinh nhật / giỗ tới (chuông luôn có, nhắc theo `nhac`),
 * và dịp cúng đã bật nhắc (Mùng 1 & Rằm dùng kiểu lặp âm lịch sẵn có). Chỉ từ hôm nay trở đi → không bao giờ "quá hạn".
 */
export function bangCoNhac(bangGoc, homNay, xung) {
  const bang = bangDangMo(bangGoc);
  const h = jd(homNay), den = h + KHUNG_NHAC, ao = [];
  const them = (id, j, tieu, nhac, them2 = {}) => ao.push({ id: `${id}:${j}`, ngay: chuoiJd(j), gio: '', tieu, nhac, xong: false, ao: true, ...them2 });
  bang.nguoi.forEach((p) => lanTrongKhung((n) => ngayKeTiep(p.cal, p.d, p.m, n), h, den).forEach((j) => them('ng' + p.id, j, nd(p.loai === 'gio' ? 'kh.gioTen' : 'kh.snTen', { ten: p.ten }), p.nhac)));
  VK.filter((v) => !v.gio && bang.vk.nhac[v.id]).forEach((v) => {
    if (v.kieu === 'mot15') ao.push({ id: 'vk' + v.id, ngay: chuoiJd(h), gio: '', tieu: tenDip(v), nhac: NHAC_DIP, xong: false, ao: true, lap: { k: 'amlich', n: 1, den: '' } });
    else lanTrongKhung((n) => vkNext(v, n, bang.nguoi), h, den).forEach((j) => them('vk' + v.id, j, tenDip(v), NHAC_DIP));
  });
  bang.xe.filter((x) => x.nhac).forEach((x) => { // nhắc trước 7 ngày, 08:00: hạng mục có hạn theo tháng, giấy tờ có ngày
    x.lich.forEach((hang, k) => { const st = trangThaiHang(x, hang, h); if (st.denJ !== null) them(`xe${x.id}h${k}`, Math.max(h, st.denJ), `${hang.ten} · ${x.ten}`, NHAC_XE); });
    x.giayTo.forEach((g, k) => { const st = trangThaiGiay(g, h); if (st.j !== null) them(`xe${x.id}g${k}`, Math.max(h, st.j), `${g.ten} · ${x.ten}`, NHAC_XE); });
  });
  const hnThuoc = bang.thuoc.some((t) => t.nhac) ? gioThuocChuaUong({ ...bang, thuoc: bang.thuoc.filter((t) => t.nhac) }, h) : []; // SỨC KHOẺ: lời nhắc KHÔNG tên thuốc, KHÔNG lên lịch (rieng)
  hnThuoc.forEach((g) => ao.push({ id: `th:${g}`, ngay: chuoiJd(h), gio: g, tieu: nd('thuoc.nhacTieu'), nhac: gioPhut(g), xong: false, ao: true, rieng: true, ...chuongCuaGio(bang, g, h) }));
  if (bang.chuKy.bat && bang.chuKy.nhac && coChuKy(xung)) {
    const n = chuKyHomNay(bang.chuKy, h);
    if (n.nextJ >= h) ao.push({ id: 'ck', ngay: chuoiJd(n.nextJ), gio: '', tieu: nd('chuky.loiNhac'), nhac: -CHU_KY.nhacTruoc * 1440 + 480, xong: false, ao: true, rieng: true });
  }
  ao.push(...viecHoan(bang, ao));
  return ao.length ? { ...bang, viec: [...bang.viec, ...ao] } : bang;
}

/** Việc ảo của dải / thanh nhắc (id do bangCoNhac đặt) → tiện ích cần mở (thuốc · xe · chu kỳ); việc khác → null (mở bảng ngày). */
export const tienIchCuaNhac = (v) => (!v.ao ? null : v.lui ? v.lui.di || null : /^th:/.test(v.id) ? 'uongthuoc' : /^xe/.test(v.id) ? 'xeco' : v.id === 'ck' ? 'chuky' : null);

// ----- VĂN KHẤN: giá trị điền sẵn (E1) -----
/** Chữ đầu của họ tên ("Nguyễn Văn An" → "Nguyễn"). */
export const chuDauTen = (ten) => String(ten || '').trim().split(/\s+/)[0] || '';
/** Thông tin khi khấn đang dùng: khách đã sửa (kể cả để trống '') thì theo khách; chưa nhập (null) → lấy từ tài khoản: Tín chủ = tên, Địa chỉ = dia_chi (bỏ mã vị trí), Họ gia tiên = chữ đầu của Tín chủ. */
export function thongTinVk(vk, hoSo = {}) {
  const ten = vk.ten ?? (hoSo.ten || '');
  return { ten, ho: vk.ho ?? chuDauTen(ten), dc: vk.dc ?? boMa(hoSo.dia_chi || '') }; // v48: dia_chi là chuỗi ghép có mã vị trí ĐẦU — khách không thấy mã
}


/** Demo fJ: "T7, 20/11" (kèm /năm nếu khác năm nay). */
export function thuNgayNgan(j, homNay) { const x = tuJd(j); return THU_NGAN[thuCua(x.d, x.m, x.y)] + ', ' + ngayNgan(j, homNay); }
/** Tên tiết khí của một ngày (dòng "Dưỡng sinh theo tiết …" ở Theo mùa). */
export const tenTiet =(homNay) => LUNAR.term(jd(homNay)).name;
/** Thứ trong tuần của một ngày { d, m, y }: 0 = Chủ nhật … 6 = Thứ Bảy (chỉ số của WD). */
export const thuTrongTuan = (n) => thuCua(n.d, n.m, n.y);

/** Dòng âm lịch của bảng ngày: "Rằm tháng 10 âm" · "Mùng 5 tháng 11 âm · nhuận · tháng thiếu". */
export function amLichChu(n) {
  const l = LUNAR.solar2lunar(n.d, n.m, n.y), dau = l.jd - l.d + 1;
  const x = tuJd(dau + 29), thieu = LUNAR.solar2lunar(x.d, x.m, x.y).d === 1; // ngày thứ 30 đã sang tháng sau = tháng thiếu (29 ngày)
  const ngay = l.d === 15 ? nd('kh.alRam') : l.d <= 10 ? nd('kh.alMung', { d: l.d }) : nd('kh.alNgay', { d: l.d });
  return nd('kh.alThang', { ngay, m: l.m, nhuan: l.leap ? nd('kh.alNhuan') : '', thieu: thieu ? nd('kh.alThieu') : '' });
}
