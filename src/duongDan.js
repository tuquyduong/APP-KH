// Bảng đường dẫn của app — MỘT chỗ khai báo (hàm thuần, không đụng DOM; bài thử cong_cu/thu_KHLINK1.js nạp thẳng).
// Đường dẫn theo TRANG, không theo thiết bị. Màn mới phải thêm một dòng vào BANG.
//   mau = mẫu đường dẫn (":ten" = tham số) · tab = tab sáng trên thanh tab (null = giữ tab trước) · canDN = khách phải đăng nhập
//   cha = nơi nút quay lại về khi trang được mở thẳng (không có lịch sử) · giuCho = chỉ giữ chỗ cho việc sau · cho = các giá trị hợp lệ của tham số
//   tv = tham số TRUY VẤN của trang { tên: [giá trị hợp lệ] | null (mã ngắn bất kỳ) } — giữ trong `chuan` (đăng nhập xong quay về đúng); tham số lạ bỏ
//   chaTv = tham số truy vấn `cha` giữ lại khi mở thẳng rồi bấm quay lại (Thanh toán thẻ → /uudai/hang?h=<id>)
import { boDau } from './menuLoc.js';
import { nd } from './noiDung/nd.js';

const TRANG_CHU = '/trangchu';
import { MA_DIP } from './noiDung/vanKhan.js';

/** Số Điều hợp lệ của ?dieu= ở trang Điều kiện giao dịch chung (KH-DKGD; bản v1 có 13 Điều) — số khác bỏ khỏi đường dẫn. */
const SO_DIEU = Array.from({ length: 13 }, (_, i) => String(i + 1));
/** Tiện ích của Kế hoạch (KH-UI-5b, 5e, 5f) — đường dẫn lạ dưới /kehoach về /kehoach. */
const TIEN_ICH = ['theomua', 'ngayle', 'saptoi', 'ngaycannho', 'vankhan', 'xeco', 'uongthuoc', 'chuky'];

const BANG = [
  { trang: 'trangchu', mau: '/trangchu', tab: 'trangchu', tieuDe: 'tieuDe.trangchu' },
  { trang: 'menu', mau: '/menu', tab: 'menu', tieuDe: 'tieuDe.menu' },
  { trang: 'menu', mau: '/menu/:nhom', tab: 'menu', tieuDe: 'tieuDe.menu' },
  { trang: 'mon', mau: '/mon/:slug', tab: 'menu', tieuDe: 'tieuDe.mon', cha: '/menu' },
  { trang: 'combo', mau: '/combo/:slug', tab: 'menu', tieuDe: 'tieuDe.combo', cha: '/menu' }, // KH-COMBO-1: chọn món trong combo
  { trang: 'giohang', mau: '/giohang', tab: 'giohang', tieuDe: 'tieuDe.giohang' },
  { trang: 'thanhtoan', mau: '/thanhtoan', tab: 'giohang', canDN: true, tieuDe: 'tieuDe.thanhtoan', cha: '/giohang' },
  { trang: 'theodoi', mau: '/don/:ma', tab: 'giohang', canDN: true, tieuDe: 'tieuDe.theodoi', cha: '/taikhoan/donhang' },
  { trang: 'uudai', mau: '/uudai', tab: 'uudai', tieuDe: 'tieuDe.uudai' },
  { trang: 'hang', mau: '/uudai/hang', tab: 'uudai', tieuDe: 'tieuDe.hang', cha: '/uudai', tv: { h: null } },
  { trang: 'thanhtoanthe', mau: '/uudai/hang/thanhtoan', tab: 'uudai', canDN: true, tieuDe: 'tieuDe.thanhtoan', cha: '/uudai/hang', tv: { h: null, thang: null }, chaTv: ['h'] }, // KH-THE-2: Thanh toán thẻ (chỉ QR)
  { trang: 'vi', mau: '/uudai/vi', tab: 'uudai', canDN: true, tieuDe: 'tieuDe.vi', cha: '/uudai', tv: { nap: ['1'] } }, // KH-NAP-1: Ví (?nap=1 = bảng chọn gói đang mở)
  { trang: 'napvi', mau: '/uudai/vi/nap', tab: 'uudai', canDN: true, tieuDe: 'tieuDe.napvi', cha: '/uudai/vi', tv: { goi: null } }, // KH-NAP-1: Thanh toán nạp (chỉ QR)
  // KH-QUA-1: Thẻ quà tặng (vãng lai xem mệnh giá), Thanh toán thẻ quà (chỉ QR), Nhận thẻ quà (link /nhanqua?ma= — App.jsx đọc mã rồi xoá khỏi địa chỉ)
  { trang: 'thequa', mau: '/uudai/thequa', tab: 'uudai', tieuDe: 'tieuDe.thequa', cha: '/uudai/vi' },
  { trang: 'thanhtoanqua', mau: '/uudai/thequa/mua', tab: 'uudai', canDN: true, tieuDe: 'tieuDe.thanhtoanqua', cha: '/uudai/thequa', tv: { menh: null } },
  { trang: 'nhanqua', mau: '/nhanqua', tab: 'uudai', tieuDe: 'tieuDe.nhanqua', cha: '/uudai/vi' },
  // KH-DOI-1: Kho quà · Quà của tôi · Phiếu quà (công tắc `hien.dq` tắt → App.jsx thay về /uudai)
  { trang: 'doiqua', mau: '/uudai/doi-qua', tab: 'uudai', canDN: true, tieuDe: 'tieuDe.doiqua', cha: '/uudai' },
  { trang: 'quatoi', mau: '/uudai/qua', tab: 'uudai', canDN: true, tieuDe: 'tieuDe.quatoi', cha: '/taikhoan' }, // KH-QUA-DA-DOI: mở thẳng rồi lùi → Tài khoản (lối vào luôn có; Kho quà bị đá về khi POS không quà)
  { trang: 'phieuqua', mau: '/uudai/qua/:ma', tab: 'uudai', canDN: true, tieuDe: 'tieuDe.phieuqua', cha: '/uudai/qua' },
  { trang: 'taikhoan', mau: '/taikhoan', tab: 'taikhoan', tieuDe: 'tieuDe.taikhoan' }, // KH-CHAN-TRANG-3 (chủ quán 12.12 09:20): mở cho vãng lai — màn rút gọn (TaiKhoanVangLai.jsx); trang con vẫn canDN
  { trang: 'moibanbe', mau: '/taikhoan/moiban', tab: 'taikhoan', canDN: true, tieuDe: 'tieuDe.moibanbe', cha: '/taikhoan' }, // KH-GT-1: Giới thiệu bạn bè (chỉ khi POS bật)
  { trang: 'thongtin', mau: '/taikhoan/thongtin', tab: 'taikhoan', canDN: true, tieuDe: 'tieuDe.thongtin', cha: '/taikhoan' },
  { trang: 'matkhau', mau: '/taikhoan/matkhau', tab: 'taikhoan', canDN: true, tieuDe: 'tieuDe.matkhau', cha: '/taikhoan' }, // KH-MK-1
  { trang: 'chuong', mau: '/taikhoan/chuong', tab: 'taikhoan', canDN: true, tieuDe: 'tieuDe.chuong', cha: '/taikhoan' }, // KH-NHAC-3: Chuông của bạn
  { trang: 'donhang', mau: '/taikhoan/donhang', tab: 'taikhoan', canDN: true, tieuDe: 'tieuDe.donhang', cha: '/taikhoan' },
  { trang: 'don', mau: '/taikhoan/donhang/:ma', tab: 'taikhoan', canDN: true, tieuDe: 'tieuDe.don', cha: '/taikhoan/donhang' },
  { trang: 'xoatk', mau: '/taikhoan/xoa', tab: 'taikhoan', canDN: true, tieuDe: 'tieuDe.xoatk', cha: '/taikhoan' }, // KH-IOS-WEB-2
  { trang: 'chinhsach', mau: '/chinh-sach-rieng-tu', tab: null, tieuDe: 'tieuDe.chinhsach' }, // KH-IOS-WEB-2: ai cũng đọc được (Apple bắt buộc); nút lùi về trang trước, mở thẳng thì Trang chủ
  { trang: 'xoatkcong', mau: '/xoa-tai-khoan', tab: null, tieuDe: 'tieuDe.xoatkcong' }, // KH-ANDROID-3: hướng dẫn xoá tài khoản, KHÔNG cần đăng nhập (Google Play bắt buộc); xoá thật ở /taikhoan/xoa
  { trang: 'dieukien', mau: '/dieu-kien-giao-dich', tab: null, tieuDe: 'tieuDe.dieukien', tv: { dieu: SO_DIEU } }, // KH-DKGD: ai cũng đọc được; ?dieu=1…13 = cuộn tới Điều đó (dòng chân trang)
  { trang: 'vetqd', mau: '/ve-tu-quy-duong', tab: null, tieuDe: 'tieuDe.vetqd' }, // KH-PHAP-LY-1: ai cũng xem được (thông tin bắt buộc theo Luật TMĐT)
  { trang: 'thongbao', mau: '/thongbao', tab: 'trangchu', tieuDe: 'tieuDe.thongbao', cha: '/trangchu' }, // KH-THONG-BAO: hộp tin 🔔 (ai cũng xem — chưa đăng nhập: tin chung)
  { trang: 'hotro', mau: '/taikhoan/hotro', tab: 'taikhoan', tieuDe: 'tieuDe.hotro', cha: '/taikhoan' },
  { trang: 'qr', mau: '/mathanhvien', tab: null, canDN: true, tieuDe: 'tieuDe.qr' },
  { trang: 'dangnhap', mau: '/dangnhap', tab: null, tieuDe: 'tieuDe.dangnhap' },
  { trang: 'caiapp', mau: '/cai-app', tab: null, tieuDe: 'tieuDe.caiapp', tv: { may: ['iphone', 'android'] } }, // KH-CAI-1: đích 2 mã QR ở quầy (?may chỉ để thống kê, trang tự nhận máy)
  { trang: 'dangnhap', mau: '/moi', tab: null, tieuDe: 'tieuDe.dangnhap' }, // KH-GT-1: link mời bạn bè `/moi?ma=<mã>` — chuẩn hoá về /dangnhap (App.jsx giữ mã trong bộ nhớ phiên)
  { trang: 'nhapma', mau: '/nhapma', tab: null, canDN: true, tieuDe: 'tieuDe.nhapma' }, // KH-NHAP-MA: màn nhập mã hoá đơn (lối vào ở Ví, Trang chủ)
  { trang: 'tai', mau: '/tai', tab: null, tieuDe: 'tieuDe.tai' }, // KH-TAI-1: đích MỘT mã QR trên hoá đơn (tải App + nhận điểm); `?ma=` do App.jsx đọc, không nằm trong đường dẫn chuẩn
  { trang: 'tracnghiem', mau: '/tracnghiem', tab: null, canDN: true, tieuDe: 'tieuDe.tracnghiem' },
  { trang: 'tracnghiemlam', mau: '/tracnghiem/lam', tab: null, canDN: true, tieuDe: 'tieuDe.tracnghiem', cha: '/tracnghiem' },
  { trang: 'tracnghiemketqua', mau: '/tracnghiem/ketqua', tab: null, canDN: true, tieuDe: 'tieuDe.tracnghiemketqua' },
  { trang: 'kehoach', mau: '/kehoach', tab: 'trangchu', canDN: true, tieuDe: 'tieuDe.kehoach' },
  { trang: 'tienich', mau: '/kehoach/:tienich', tab: 'trangchu', canDN: true, tieuDe: 'tieuDe.kehoach', cha: '/kehoach', cho: TIEN_ICH },
  { trang: 'tienich', mau: '/kehoach/:tienich/:dip', tab: 'trangchu', canDN: true, tieuDe: 'tieuDe.vankhan', cha: '/kehoach/vankhan', cho: { tienich: ['vankhan'], dip: MA_DIP } },
];
// Khu quản trị (KH-ADMIN-1): main.jsx dựng RIÊNG (không vỏ App khách, không thanh tab); không có tieuDe (QuanTri.jsx tự đặt tên tab).
BANG.push(
  { trang: 'quantri', mau: '/admin', tab: null, quanTri: true },
  { trang: 'quantrilichsu', mau: '/admin/lichsu', tab: null, quanTri: true },
  { trang: 'quantriao', mau: '/admin/ao', tab: null, quanTri: true }, // bảng điều khiển Áo App (KH-DIP-4)
  { trang: 'quantrikiemkhop', mau: '/admin/kiemkhop', tab: null, quanTri: true }, // trang Kiểm khớp POS (KH-KHOP-1) — đường công khai /kiemkhop đã đóng (QĐ 31.10)
);
/** Màn khách cho "Đi tới màn" của Chế độ sửa (/admin D6). */
export const DS_MAN = BANG.filter((e) => !e.quanTri && !e.giuCho);
const GIU_CHO = BANG.filter((e) => e.giuCho).map((e) => e.trang);
const tenThamSo = (e) => [...e.mau.matchAll(/:(\w+)/g)].map((m) => m[1]);

/** Bỏ dấu → chữ thường → ký tự khác chữ / số thành "-", gộp, bỏ "-" hai đầu: "Trà Đông Y" → "tra-dong-y". */
export const slug = (chuoi) => boDau(chuoi).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const giaiMa = (s) => { try { return decodeURIComponent(s); } catch { return s; } };
const MA_TV = /^[\w-]{1,40}$/;
/** Tham số truy vấn hợp lệ của dòng `e` lấy từ `lay(tên)` → { tên: giá trị }. */
const docTv = (e, lay) => Object.fromEntries(Object.entries(e.tv || {}).map(([t]) => [t, String(lay(t) ?? '')]).filter(([t, v]) => MA_TV.test(v) && (!e.tv[t] || e.tv[t].includes(v))));

/** `tiep` (trang quay về sau đăng nhập) chỉ nhận đường dẫn nội bộ của app → trả đường dẫn chuẩn; lạ / ra ngoài / chính trang đăng nhập → ''. */
export function tiepHopLe(tiep) {
  if (typeof tiep !== 'string' || !/^\/(?![/\\])/.test(tiep)) return '';
  const r = docDuongDan(tiep);
  return r.trang === 'khongthay' || r.trang === 'dangnhap' || r.quanTri ? '' : r.chuan; // trang quản trị không phải chỗ quay về của đăng nhập KHÁCH
}

/** (trang, tham số) → đường dẫn. Trang không có trong bảng → Trang chủ. */
export function taoDuongDan(trang, tham = {}) {
  const e = BANG.filter((x) => x.trang === trang).sort((a, b) => tenThamSo(b).length - tenThamSo(a).length).find((x) => tenThamSo(x).every((t) => tham[t]));
  if (!e) return TRANG_CHU;
  const p = e.mau.replace(/:(\w+)/g, (_, t) => encodeURIComponent(tham[t]));
  const tiep = trang === 'dangnhap' ? tiepHopLe(tham.tiep) : '';
  if (tiep) return `${p}?tiep=${encodeURIComponent(tiep)}`;
  const tv = new URLSearchParams(docTv(e, (t) => tham[t])).toString();
  return tv ? `${p}?${tv}` : p;
}

function ra(e, tham) {
  const chaTv = new URLSearchParams(Object.fromEntries((e.chaTv || []).filter((t) => tham[t]).map((t) => [t, tham[t]]))).toString();
  return { trang: e.trang, tham, chuan: taoDuongDan(e.trang, tham), tab: e.tab || null, canDN: !!e.canDN, cha: (e.cha || TRANG_CHU) + (chaTv ? `?${chaTv}` : ''), giuCho: !!e.giuCho };
}

/**
 * Địa chỉ (đường dẫn + ?truy vấn) → { trang, tham, chuan, tab, canDN, cha, giuCho }. `chuan` = dạng chuẩn để thay vào thanh địa chỉ
 * ("/" → "/trangchu", "/Menu/" → "/menu", "/kiemkhop" → "/trangchu", "/admin/<lạ>" → "/admin" — trang quản trị có thêm `quanTri: true`); trang lạ → trang 'khongthay', chuan = nguyên địa chỉ.
 */
export function docDuongDan(diaChi) {
  const s = String(diaChi || '').split('#')[0];
  const i = s.indexOf('?');
  const doan = (i < 0 ? s : s.slice(0, i)).split('/').filter(Boolean).map(giaiMa);
  const truyVan = new URLSearchParams(i < 0 ? '' : s.slice(i + 1));
  const dau = (doan[0] || '').toLowerCase();
  if (!doan.length || (dau === 'kiemkhop' && doan.length === 1)) return ra(BANG[0], {}); // /kiemkhop công khai đã đóng (KH-ADMIN-1) → Trang chủ
  for (const e of BANG) {
    const mau = e.mau.split('/').filter(Boolean);
    if (mau.length !== doan.length) continue;
    const tham = {};
    const khop = mau.every((m, j) => {
      if (m[0] !== ':') return m === doan[j].toLowerCase();
      tham[m.slice(1)] = m === ':ma' ? doan[j] : slug(doan[j]);
      return !!tham[m.slice(1)] && (!e.cho || (Array.isArray(e.cho) ? e.cho : e.cho[m.slice(1)] || []).includes(tham[m.slice(1)]));
    });
    if (!khop) continue;
    if (e.trang === 'dangnhap') { const t = tiepHopLe(truyVan.get('tiep')); if (t) tham.tiep = t; }
    Object.assign(tham, docTv(e, (t) => truyVan.get(t)));
    return e.quanTri ? { ...ra(e, tham), quanTri: true } : ra(e, tham);
  }
  if (dau === 'kehoach') return ra(BANG.find((e) => e.trang === 'kehoach'), {}); // /kehoach/<tiện ích lạ> → màn Kế hoạch
  if (dau === 'admin') return { ...ra(BANG.find((e) => e.trang === 'quantri'), {}), quanTri: true }; // /admin/<lạ> → bảng quản trị
  if (GIU_CHO.includes(dau)) return { ...ra(BANG.find((e) => e.trang === dau), {}), chuan: '/' + doan.map(encodeURIComponent).join('/') };
  return { trang: 'khongthay', tham: {}, chuan: s, tab: null, canDN: false, cha: TRANG_CHU, giuCho: false };
}

export const trangCanDangNhap = (trang) => BANG.some((e) => e.trang === trang && e.canDN);

/** Tiêu đề tab trình duyệt: "Menu · Tứ Quý Đường", "<Tên món> · Tứ Quý Đường". `tieuDe` trong BANG là khoá nội dung (src/noiDung/nd/khungChung.js). */
export function tieuDeTrang(trang, tenMon) {
  const e = BANG.find((x) => x.trang === trang);
  const man = trang === 'mon' || trang === 'combo' ? tenMon || nd(e.tieuDe) : nd(e ? e.tieuDe : 'tieuDe.khongthay');
  return nd('tieuDe.mau', { man });
}

const goc = (m) => slug(m.ten) || slug(m.ma);

/** Slug trong đường dẫn của một món: tên bỏ dấu; trùng tên với món khác thì thêm "-<mã>". */
export function slugMon(mon, ds) {
  const g = goc(mon);
  return (ds || []).some((m) => m.ma !== mon.ma && goc(m) === g) ? `${g}-${slug(mon.ma)}` : g;
}

/** Món có slug này trong menu; không có (đã ngừng bán / chưa có menu) → null. */
export function timMonTheoSlug(ds, s) {
  const can = slug(s);
  return (ds || []).find((m) => slugMon(m, ds) === can) || null;
}
