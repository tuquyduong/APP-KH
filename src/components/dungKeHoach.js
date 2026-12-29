import { useEffect, useState, useSyncExternalStore } from 'react';
import { bayGio } from '../bayGio.js';
import { docKeHoach, docNgay, ghiKeHoach, xoaKeHoach, keHoachTrong, coChuKy } from '../kehoach.js';
import { cuaToi } from '../duLieuKhach.js';
import { taoDuongDan } from '../duongDan.js';
import { nd } from '../noiDung/nd.js';
import { trongAppIphone, dongBoNhacMay } from '../iphone.js';
import { quyenNhacMay, xinQuyenNhacMay } from '../mayNhac.js';
import { dangNoiMay, dongBoMay } from '../nhacAndroid.js';
import { AN_TRONG_APP_ANDROID, trongAppAndroid } from '../appAndroid.js';
import { KHOA_NAC, nacDat } from '../tienIchNac.js';
import { dsNhacMay } from '../nhacMay.js';
import { xoaKhoTieng, tiengLamChuongMay, tiengCoTrenMay, guiLaiTieng } from '../tiengNhac.js';
import { ghiChuong } from '../chuongCuaBan.js';

// Bản Kế hoạch (kh_kehoach) giữ ở MỘT chỗ trong bộ nhớ trang để ô Trang chủ, màn Kế hoạch, màn tiện ích cùng thấy một bản.
// `san` = đã biết khách là ai (luuMay.doiKhach xong, như trắc nghiệm): chưa biết thì CHƯA hiện / CHƯA ghi bản của người trước.
let bang = null;
const nghe = new Set();
const lay = () => { if (!bang) bang = docKeHoach(); return bang; };
const KHONG = keHoachTrong();
const phat = () => nghe.forEach((f) => f());
const dangKy = (f) => { nghe.add(f); return () => nghe.delete(f); };

/**
 * Trong khung App iPhone: đặt lại nhắc trên điện thoại theo bản Kế hoạch `b` (mặc định bản đang giữ). MỘT chỗ — mọi nơi ghi bản Kế hoạch (luu / xoaHet) và App.jsx (mở App, quay lại,
 * vừa biết khung v3) đi qua đây. Khung v3 + công tắc hien.ip.ghiAm: việc có tiếng tự ghi âm CÓ trên máy nhắc bằng chính tiếng đó, kêu số lần đặt ở Chuông của bạn (KH-IOS-GHIAM). Ngoài khung: không làm gì.
 * Đồng bộ (không chờ hỏi khung): lần gọi sau luôn thay lần gọi trước theo đúng thứ tự (đăng xuất không bị lần cũ đè).
 */
export function dongBoNhac(b = lay()) {
  if (dangNoiMay()) dongBoAndroid(b);
  if (!trongAppIphone()) return;
  try { dongBoNhacMay(dsNhacMay(b, bayGio(), hoSoKhach().xung_ho, { coTieng: tiengLamChuongMay() ? tiengCoTrenMay : null })); } catch { /* nhắc trên máy hỏng thì thôi, không làm vỡ việc lưu Kế hoạch */ }
}

/** App Android bản mới (KH-AND-2): cùng danh sách nhắc, mỗi mốc một nhắc, máy tự kêu lại đủ số lần. */
function dongBoAndroid(b) {
  try { dongBoMay(dsNhacMay(b, bayGio(), hoSoKhach().xung_ho, { coTieng: tiengCoTrenMay, gop: true }), guiLaiTieng); } catch { /* như App iPhone: không làm vỡ việc lưu Kế hoạch */ }
}

// Xin quyền ĐÚNG LÚC (KH-TB-IOS, thư iPhone 08.12b mục 2): khách vừa lưu một thứ có nhắc (việc có giờ nhắc, chuông ngày lễ, nhắc thuốc / xe / chu kỳ — mọi đường đều qua `luu`)
// mà iPhone chưa cho phép thông báo → phát sự kiện; App.jsx vẽ MỘT hộp (HopQuyenNhac). Không hỏi quyền ở đây — chỉ khi khách bấm "Bật" trong hộp. Mỗi lần mở App hiện tối đa một lần.
export const SU_KIEN_CAN_QUYEN = 'tqd-can-quyen-nhac';
export const SU_KIEN_QUYEN_NHAC = 'tqd-quyen-nhac'; // khách vừa trả lời hộp hỏi của iPhone (detail.quyen) — màn Kế hoạch đổi dải theo
let daMoiQuyen = false;
const soNhac = (b) => dsNhacMay(b, bayGio(), hoSoKhach().xung_ho).length;
/**
 * Chỉ khi lần lưu này THÊM nhắc (bản mới nhiều nhắc hơn bản trước) — lưu việc không nhắc / xoá nhắc không mời.
 * `xinNgay` (nút "Nhắc tôi" — chủ quán 28.12: hộp Cho phép hiện luôn lúc khách đặt nhắc): máy chưa hỏi bao giờ → mở thẳng hộp hỏi của iPhone, không qua hộp của App.
 */
function moiQuyenNeuCan(truoc, moi, xinNgay) {
  if (dangNoiMay()) { if (daMoiQuyen) return; } else if (daMoiQuyen || !trongAppIphone()) return;
  let co = xinNgay; // danh sách nhắc chặn ở 60 nên có việc hằng ngày rồi thì đếm không tăng: nút "Nhắc tôi" tự nói là có nhắc
  try { co = co || soNhac(moi) > soNhac(truoc); } catch { /* bản hỏng: không mời */ }
  if (!co) return;
  quyenNhacMay().then((r) => {
    if (daMoiQuyen || !r || r.loi || r.quyen === 'cho_phep') return;
    daMoiQuyen = true;
    if (xinNgay && r.quyen === 'chua_hoi') {
      xinQuyenNhacMay().then((q) => { if (q.quyen === 'cho_phep') dongBoNhac(); window.dispatchEvent(new CustomEvent(SU_KIEN_QUYEN_NHAC, { detail: q })); });
      return;
    }
    window.dispatchEvent(new CustomEvent(SU_KIEN_CAN_QUYEN, { detail: { tuChoi: r.quyen === 'tu_choi' } }));
  }, () => {});
}

/** Quên bản trong bộ nhớ (đăng xuất / hết phiên / đổi khách): lần đọc sau lấy lại từ máy. */
export function quenKeHoach() { bang = null; phat(); }

/** Kho trên máy vừa đổi ở Chrome ngoài App (App Android dùng chung kho) → lấy bản mới; không đổi thì thôi, màn không vẽ lại. */
export function docLaiKeHoach() { const moi = docKeHoach(); if (JSON.stringify(moi) !== JSON.stringify(lay())) { bang = moi; phat(); } }

/** { bang, luu(moi, { xinNgay }) → true nếu ghi được trên máy, xoaHet() → true nếu xoá được }. */
export function dungKeHoach(san = true) {
  const b = useSyncExternalStore(dangKy, lay, lay);
  return {
    bang: san ? b : KHONG,
    luu: (moi, { xinNgay = false } = {}) => { if (!san) return false; const truoc = lay(); bang = moi; const ok = ghiKeHoach(moi); phat(); if (ok) { dongBoNhac(moi); moiQuyenNeuCan(truoc, moi, xinNgay); } return ok; },
    xoaHet: () => { const ok = xoaKeHoach(); bang = null; phat(); if (ok) dongBoNhac(KHONG); if (ok) { xoaKhoTieng(); ghiChuong({ mac: null }); } return ok; }, // xoá Kế hoạch thì xoá cả chuông tự ghi âm (KH-NHAC-2) → chuông mặc định về Chuông của App
  };
}

/** Cho các màn tiện ích: { bang, luuBao(moi, chu) → true nếu đã ghi được (chu rỗng = lưu lặng lẽ), xoaHet, tb, datTb }. Chưa biết khách / kho chặn → báo lỗi, KHÔNG báo "đã lưu". */
export function dungLuuBao(san) {
  const { bang: b, luu, xoaHet } = dungKeHoach(san);
  const [tb, datTb] = useState('');
  const luuBao = (moi, chu) => {
    if (!san) { datTb(nd('ti.chuaSan')); return false; }
    const ok = luu(moi);
    if (!ok) datTb(nd('ti.loiKho')); else if (chu) datTb(chu);
    return ok;
  };
  return { bang: b, luuBao, xoaHet, tb, datTb };
}

// Bấm một việc ở "Sắp tới" → mở lịch đúng ngày đó (demo calPick + go('lich')). Đọc MỘT lần.
// `moBang` = mở luôn bảng việc của ngày đó (bấm "Xem" ở dải nhắc việc, hoặc kết quả tìm). Đọc MỘT lần.
let ngayMo = null, moBangNgay = false;
export const SU_KIEN_MO_NGAY = 'kh-mo-ngay'; // màn Kế hoạch đang mở thì nghe sự kiện này để nhảy tới ngày
export const datNgayMo = (ngay, moBang = false) => { ngayMo = ngay; moBangNgay = moBang; if (typeof window !== 'undefined') window.dispatchEvent(new Event(SU_KIEN_MO_NGAY)); };
/** App Android: chạm lời nhắc là máy mở THẲNG /kehoach?ngay=… (tải trang mới, không qua cầu nối như iPhone). Gọi một lần trước lần vẽ đầu. */
export function nhanNgayTuDiaChi({ pathname, search } = window.location) {
  const ngay = new URLSearchParams(search).get('ngay');
  if (pathname === taoDuongDan('kehoach') && docNgay(ngay)) datNgayMo(ngay, true);
}
export const layNgayMo = () => { const n = ngayMo, b = moBangNgay; ngayMo = null; moBangNgay = false; return { ngay: n, moBang: b }; };

/** Vẽ lại màn mỗi khi PHÚT theo giờ POS (`bayGio`) đổi — để chữ đếm "10 phút nữa" / "Còn 2 giờ" chạy, hết giờ thì tự đổi / ẩn. Hỏi 5 giây một lần, chỉ vẽ khi đổi phút. */
export function dungPhut() {
  const [, ve] = useState(bayGio().slice(0, 16));
  useEffect(() => {
    const id = setInterval(() => ve((p) => { const n = bayGio().slice(0, 16); return n === p ? p : n; }), 5000);
    return () => clearInterval(id);
  }, []);
}

/** Mở một địa chỉ của app từ màn không nhận hàm điều hướng riêng (vd. /kehoach/vankhan/<dịp>): đẩy lịch sử rồi báo cho bộ định tuyến (dieuHuong.js nghe `popstate`). */
export function diDen(duong) {
  const buoc = (window.history.state && window.history.state.kh) || 0;
  window.history.pushState({ kh: buoc + 1 }, '', duong);
  window.dispatchEvent(new PopStateEvent('popstate'));
}
/** Quay lại: có lịch sử trong app → Back; mở thẳng (không lịch sử) → thay bằng `veNeuHet`. */
export function luiDen(veNeuHet) {
  if (((window.history.state && window.history.state.kh) || 0) > 0) { window.history.back(); return; }
  window.history.replaceState({ kh: 0 }, '', veNeuHet);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

/**
 * Nấc của ô tiện ích `ma` với khách này: 'mo' · 'sap' · 'an' — MỘT chỗ quyết định cho lưới (KeHoach.jsx) và chỗ mở màn (TienIch.jsx): nấc đặt ở /admin; Uống thuốc, Chu kỳ luôn ẩn trong
 * App Android; Chu kỳ luôn ẩn khi xưng hô anh / chú / bác / ông. Ngày lễ là một phần của Ngày cần nhớ; "Sắp tới" không có công tắc.
 */
export function ocNac(ma, xung) {
  const id = ma === 'ngayle' ? 'ngaycannho' : ma;
  if ((AN_TRONG_APP_ANDROID.includes(id) && trongAppAndroid()) || (id === 'chuky' && !coChuKy(xung))) return 'an';
  return KHOA_NAC[id] ? nacDat(id) : 'mo';
}

/** Hồ sơ khách đang đăng nhập đã có sẵn trong kho chung của App (không gọi mạng): { ten, xung_ho }; chưa biết → {}. */
export const hoSoKhach = () => { const s = cuaToi.kho.lay(); return (s.dl && s.dl.khach) || {}; };

export { tienIchCuaNhac } from '../kehoach.js'; // chuyển sang kehoach.js (cạnh bangCoNhac đặt id việc ảo; nhacMay.js dùng) — nơi cũ vẫn xuất lại

/** Bấm một dòng của "Sắp tới" (`upList`) → mở đúng chỗ. `moViec(ngay)` mở việc trên lịch; `moTienIch(id)` mở một tiện ích. */
export function moMucSapToi(e, { moViec, moTienIch }) {
  if (e.di === 'viec') moViec(e.ngay);
  else if (e.di === 'nguoi') moTienIch('ngaycannho');
  else if (e.di === 'xe') moTienIch('xeco');
  else if (e.di === 'thuoc') moTienIch('uongthuoc');
  else if (e.di === 'chuky') moTienIch('chuky');
  else if (e.di === 'cung') diDen(taoDuongDan('tienich', { tienich: 'vankhan', dip: e.dip }));
  else moTienIch('ngayle');
}
