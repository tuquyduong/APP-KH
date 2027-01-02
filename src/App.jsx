import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { docToken, xoaToken, datKhiHetPhien, datKhiBiKhoa, datKhiBoPhien, datDauKhach, layChiTietDon, layChuongTrinh, layQuangCao, ngam, KHOA_TOKEN } from './api.js';
import { PHUT_KIEM } from './dangKySW.js';
import { cuaToi, cuaDiem, cuaDon, cuaVoucher, dungCoQuaDoi, CUA_KHACH, lamMoi, xoaKhoKhach, napTomTat, luuTomTat, dungLamMoiNgam } from './duLieuKhach.js';
import { dsGui, chamVoucher, CHON_RONG } from './voucherGio.js';
import { docMaTuDiaChi, boMaKhoiDiaChi } from './maBill.js';
import { dungDuongDan, dauLichSu, viTriCuonKhiDoiMan } from './dieuHuong.js';
import { taoDuongDan, docDuongDan, slugMon, timMonTheoSlug, tieuDeTrang } from './duongDan.js';
import { dungMenu } from './dungMenu.js';
import { dungTracNghiem } from './dungTracNghiem.js';
import { dungHeThong, dungNguCanhGia, NguCanhGia, khoGioVang } from './heThong.js';
import { khoaLamMoiMenuGv } from './gioVang.js';
import { chonQuangCao, coDai, DICH_GV } from './quangCao.js';
import { docChuongTrinh } from './chuongTrinh.js';
import { LIEN_HE, coLienHe, napQuan, dungQuan } from './noiDung/lienHe.js';
import { xoaMenuLuu } from './menuLuu.js';
import { monChoTrang } from './menuLoc.js';
import { docComboDs } from './combo.js';
import Combo from './pages/Combo.jsx';
import { doiKhach, xoaTatCa, docChu, KHOA_CHU } from './luuMay.js';
import { xetPhienTab, docTokenKho, phienChiBoNho } from './phienTab.js';
import { giaHanNeuCan } from './giaHan.js';
import { bayGio, coBayGio } from './bayGio.js';
import { khoGioHoatDong } from './gioHoatDong.js';
import { dungKho } from './kho.js';
import { canDangNhap, dichSauDangNhap, ghiSdtMay, xoaSdtMay, laDuongMoi, docMaLinkMoi, datMaGioiThieu, xoaMaGioiThieu, docGioiThieu } from './luongDangNhap.js';
import { canHoiDongY } from './chinhSach.js';
import { docHoiDongY, ngheHoiDongY, traLoiDongY } from './hoiDongY.js';
import { guiLaiKhiMo, huyKhiDangXuat, goKhiDeSau } from './thongBaoDay.js';
import { dichCuaMo, docTinDay, boTinKhoiTruyVan } from './moTin.js';
import { chamMotTin, khoHopTin, quenHopTin, laCuaPhien, taiHopTin } from './hopTin.js';
import { taiSanSale, timMa, CHO_MO_MS } from './maSanSale.js';
import { docGio, ghiGio, themMon, themCombo, themDong, suaCombo, khoaDong, laCombo, demMon, boDongDaGui, dongTheTuDuongDan, dongNapTuDuongDan, dongQuaTuDuongDan } from './gio.js';
import { chuanHoaMaQua } from './viTien.js';
import { banGhiCuaDon, docGuiDo, ghiGuiDo, maDonDaTra, moTheoDoi, monDatLai, thamTaoMaMoi } from './datDon.js';
import { DAT_ONLINE } from './noiDung/caiDat.js';
import { SPRITE_MUA } from './noiDung/bieuTuongMua.js';
import { nd, ndHien, ngheNoiDung, phienNoiDung } from './noiDung/nd.js';
import Thongbao from './components/Thongbao.jsx';
import VongCho from './components/VongCho.jsx';
import BaoDonXong from './components/BaoDonXong.jsx';
import DaiNhacViec from './components/DaiNhacViec.jsx';
import BangQuaChao from './components/BangQuaChao.jsx';
import { MoiFaceId } from './components/FaceId.jsx';
import { quenMayCua } from './passkey.js';
import DaiQuangCao from './components/DaiQuangCao.jsx';
import GioHang from './pages/GioHang.jsx';
import ThanhToan from './pages/ThanhToan.jsx';
import { henMoGiao } from './components/KhoiGiao.jsx';
import TheoDoiDon from './pages/TheoDoiDon.jsx';
import ThanhTab from './components/ThanhTab.jsx';
import ThanhTrenRong from './components/ThanhTrenRong.jsx'; // màn rộng ≥ 1024 px (KH-UI-4)
import { ChanTrang } from './components/PhapLy.jsx'; // chân trang web theo Luật TMĐT (KH-PHAP-LY-1): CHỈ Trang chủ (chủ quán 11.12, KH-CHAN-TRANG-2), trừ trong App iPhone; ≥ 1024 px kiểu B đầy đủ, < 1024 px một dòng gọn (KH-CHAN-TRANG-3)
import VeTuQuyDuong from './pages/VeTuQuyDuong.jsx'; // KH-PHAP-LY-1: trang "Về Tứ Quý Đường & chính sách" (4 nhóm như chân trang)
import ManDau from './components/ManDau.jsx';
import { tatManDau } from './ngayManDau.js';
import DipLe from './components/DipLe.jsx';
import DangNhap from './pages/DangNhap.jsx';
import TrangChu from './pages/TrangChu.jsx';
import Menu from './pages/Menu.jsx';
import MonTheoDuong from './pages/MonTheoDuong.jsx';
import KhongTimThay from './pages/KhongTimThay.jsx';
import UuDai from './pages/UuDai.jsx';
import TaiKhoan from './pages/TaiKhoan.jsx';
import TaiKhoanVangLai from './pages/TaiKhoanVangLai.jsx';
import CaiApp from './pages/CaiApp.jsx';
import NhapMaBill from './pages/NhapMaBill.jsx';
import TaiApp from './pages/TaiApp.jsx';
import HoSo from './pages/HoSo.jsx';
import HoTro from './pages/HoTro.jsx';
import ChinhSach from './pages/ChinhSach.jsx';
import XoaTaiKhoanCong from './pages/XoaTaiKhoanCong.jsx'; // KH-ANDROID-3: hướng dẫn xoá tài khoản, không cần đăng nhập
import DieuKien from './pages/DieuKien.jsx'; // KH-DKGD: Điều kiện giao dịch chung (chữ cố định, cùng khuôn trang Chính sách)
import XoaTaiKhoan, { DaXoaTaiKhoan } from './pages/XoaTaiKhoan.jsx';
import ManDongY from './components/ManDongY.jsx';
import HopQuyenNhac from './components/HopQuyenNhac.jsx';
import ManQR from './pages/ManQR.jsx';
import TracNghiem from './pages/TracNghiem.jsx';
import TracNghiemLam from './pages/TracNghiemLam.jsx';
import TracNghiemKetQua from './pages/TracNghiemKetQua.jsx';
import LichSuDon, { ChiTietDon } from './pages/Don.jsx';
import KeHoach from './pages/KeHoach.jsx';
import TienIch from './pages/TienIch.jsx';
import HangThanhVien from './pages/HangThanhVien.jsx';
import ViTien from './pages/ViTien.jsx';
import MatKhauPin from './pages/MatKhauPin.jsx';
import Chuong from './pages/Chuong.jsx';
import DoiQua from './pages/DoiQua.jsx';
import QuaCuaToi from './pages/QuaCuaToi.jsx';
import PhieuQua from './pages/PhieuQua.jsx';
import HopTin from './pages/HopTin.jsx';
import { quenKeHoach, docLaiKeHoach, dongBoNhac, datNgayMo } from './components/dungKeHoach.js';
import { dauNac } from './tienIchNac.js';
import { batDauKhung, baoGoiSanSang, khiQuayLaiApp, dongBoNhacMay, duongNoiBo, trongAppIphone } from './iphone.js';
import { hoiGhiAmMay, dsTieng } from './tiengNhac.js';
import { choPhepDat, conXoaHet, donMayVangLai, lamNotLenhXoa, xoaHetMay } from './nhacAndroid.js';
import { anTheTrang, trongAppAndroid } from './appAndroid.js';
import { dungLanNoi, dungMayAndroid } from './dungKhung.js';
import { docNgay } from './kehoach.js';
import MoiBanBe from './components/MoiBanBe.jsx';
import TheQua, { NhanQua } from './pages/TheQua.jsx';
import CheDoSua from './components/CheDoSua.jsx'; // Chế độ sửa của /admin (KH-ADMIN-1) — chỉ khi có vé quản trị
import { coVe } from './noiDung/khoNoiDung.js';

// Link QR trên hoá đơn: `?ma=<mã>` — đọc một lần, xoá khỏi thanh địa chỉ NGAY (và đi thẳng Ưu đãi để nhận điểm, trên MỌI đường dẫn),
// giữ mã trong bộ nhớ trang (không lưu localStorage).
// Link nhận thẻ quà (KH-QUA-1): `/nhanqua?ma=<mã thẻ>` — mã KHÔNG phải mã hoá đơn: vào MA_QUA_TU_LINK, địa chỉ còn `/nhanqua` (bỏ ?ma=), cũng chỉ bộ nhớ trang.
const LA_NHAN_QUA = /^\/nhanqua\/?$/.test(window.location.pathname);
// Ngoại lệ (KH-GT-1): link mời `/moi?ma=<mã>` — mã là MÃ GIỚI THIỆU, không phải mã hoá đơn → giữ trong bộ nhớ phiên cho ô ở màn đăng ký, xoá khỏi địa chỉ, không đi Ưu đãi.
function docVaXoaMaTrenDiaChi() {
  if (laDuongMoi(window.location.pathname)) {
    datMaGioiThieu(docMaLinkMoi(window.location.pathname, window.location.search));
    window.history.replaceState(window.history.state, '', '/moi' + boMaKhoiDiaChi(window.location.search) + window.location.hash);
    return '';
  }
  const ma = LA_NHAN_QUA ? chuanHoaMaQua(new URLSearchParams(window.location.search).get('ma') || '') : docMaTuDiaChi(window.location.search);
  if (new URLSearchParams(window.location.search).has('ma')) {
    const taiApp = docDuongDan(window.location.pathname).trang === 'tai'; // /tai (KH-TAI-1): ở lại trang mời tải App, mã giữ ở `maCho`
    window.history.replaceState(window.history.state, '', LA_NHAN_QUA ? '/nhanqua' + boMaKhoiDiaChi(window.location.search) + window.location.hash
      : taiApp ? '/tai' + boMaKhoiDiaChi(window.location.search) + window.location.hash : '/nhapma' + boMaKhoiDiaChi(window.location.search) + window.location.hash); // KH-NHAP-MA-2: link QR bill cũ → Nhập mã hoá đơn
  }
  return ma;
}
datDauKhach(() => docChu()); // KH-DONG-Y-2: api.js so dấu vết khách (gửi lại sau khi đồng ý khi token đổi mà vẫn cùng khách)
const MA_DOC = docVaXoaMaTrenDiaChi();
// Chạm tin đẩy (KH-THONG-BAO): sw.js / App iPhone mở `/trangchu?mo=<mo>&tin=<id>` — đọc MỘT lần, xoá khỏi thanh địa chỉ NGAY (như ?ma=), App mở theo `mo` + báo /cham (tu "day").
function docVaXoaTinTrenDiaChi() {
  const tin = docTinDay(window.location.search);
  if (tin) window.history.replaceState(window.history.state, '', window.location.pathname + boTinKhoiTruyVan(window.location.search) + window.location.hash);
  return tin ? { ...tin, tu: 'day' } : null;
}
const TIN_TU_LINK = docVaXoaTinTrenDiaChi();
const MA_TU_LINK = LA_NHAN_QUA ? '' : MA_DOC;
const MA_QUA_TU_LINK = LA_NHAN_QUA ? MA_DOC : '';
const RONG = [];
const GOM_QUAY_LAI_MS = 1000; // trong khung: appStateChange và visibilitychange cùng báo "quay lại App" thì chỉ làm mới MỘT lần

// Chương trình đặc biệt lần gần nhất (thông tin CÔNG KHAI của quán — không phải dữ liệu riêng của khách, nên không nằm trong luuMay.js và không xoá khi đăng xuất):
// lần mở sau banner Trang chủ có ngay tên chương trình, không nháy chữ mặc định trong lúc chờ /chuong-trinh. Chỉ { ma, ten, moTa, loai }; đọc hỏng → rỗng; kho bị chặn → bỏ qua.
const KHOA_CT_MAY = 'kh_chuong_trinh';
const LOAI_CT = ['sinh_nhat', 'hoc_sinh_gioi', 'khac'];
function docCtMay() {
  try {
    const v = JSON.parse(localStorage.getItem(KHOA_CT_MAY));
    return Array.isArray(v) ? v.filter((c) => c && typeof c.ten === 'string' && c.ten.trim()).map((c) => ({ ma: c.ma, ten: c.ten.trim(), moTa: typeof c.moTa === 'string' ? c.moTa : '', loai: LOAI_CT.includes(c.loai) ? c.loai : 'khac' })) : [];
  } catch { return []; }
}
const gonCt = (ds) => ds.map(({ ma, ten, moTa, loai }) => ({ ma, ten, moTa, loai })); // chỉ bốn trường công khai
function ghiCtMay(ds) {
  try { if (ds.length) localStorage.setItem(KHOA_CT_MAY, JSON.stringify(gonCt(ds))); else localStorage.removeItem(KHOA_CT_MAY); } catch { /* kho bị chặn: bỏ qua */ }
}

// Điều hướng bằng đường dẫn thật (dieuHuong.js + duongDan.js): thanh địa chỉ là trạng thái, mở thẳng / tải lại / Back / Tiến đều đúng trang.
// Khách chưa đăng nhập vẫn xem Trang chủ / Menu / Trang món; vào trang cần tài khoản (Ưu đãi, Tài khoản, mã QR) thì thay bằng /dangnhap?tiep=<trang>
// và đăng nhập xong về đúng trang đó. Hết phiên / 401 → api.js xoá phiên và gọi `donPhien` → chế độ khách.
// Khung `.phone` / `.screens` / `.screen` y demo. Menu được GIỮ trong cây (chỉ ẩn) từ lần vào đầu → vào một món rồi quay lại còn nguyên ô tìm, nhóm, vị trí cuộn.
export default function App() {
  const [dangNhap, datDangNhap] = useState(() => !!docToken());
  const [maCho, datMaCho] = useState(MA_TU_LINK);
  const [maQua, datMaQua] = useState(MA_QUA_TU_LINK); // mã thẻ quà của link /nhanqua (bộ nhớ trang) — đăng xuất thì xoá
  const [tinCho, datTinCho] = useState(TIN_TU_LINK); // tin vừa chạm (đẩy / hộp tin) chờ mở theo `mo` — { mo, tin, tu }
  const { duong: r, di, thay, lui } = dungDuongDan();
  const trang = r.trang;
  const banNoiDung = useSyncExternalStore(ngheNoiDung, phienNoiDung); // bản nội dung mới (noiDung/nd.js) → vẽ lại cả cây, đổi tên tab trình duyệt
  const menu = dungMenu(dangNhap, trang); // làm mới ngầm món còn / hết theo trang đang đứng (dungMenu.js)
  const tnGoc = dungTracNghiem();
  dungHeThong(); // hạng, Giờ vàng, giờ hoạt động + "bây giờ" của POS: nạp một lần ở đây, các màn chỉ đọc
  useEffect(() => { napQuan(); }, []); // thông tin quán của POS (/quan, KH-HD-43): đọc khi mở App, lỗi → bản lưu / /admin
  dungQuan();
  dungLamMoiNgam(dangNhap); // dữ liệu khách (duLieuKhach.js): quay lại app sau 60 giây / mỗi 5 phút → lấy lại ngầm
  const coGioPos = dungKho(khoGioHoatDong) !== null && coBayGio();
  // Tự gia hạn đăng nhập (KH-UI-3b D): có phiên + đã biết giờ POS → giaHan.js tự giữ "tối đa một lần mỗi ngày"; không chặn màn nào.
  useEffect(() => { if (dangNhap && coGioPos) giaHanNeuCan(bayGio()); }, [dangNhap, coGioPos]);
  // Bản lưu trên máy chỉ hiện khi đã đăng nhập VÀ đã biết khách là ai (luuMay.doiKhach xong): chưa đăng nhập, hết phiên, hoặc đang chờ GET /toi thì
  // bản của khách trước không hiện ra. Lỗi mạng khi hỏi /toi → vẫn ẩn (an toàn hơn hiện nhầm).
  const [daBiet, datDaBiet] = useState(false);
  // Hạng của khách { id, ten } ĐỌC kho /toi (KH-THE-1 D1: mua thẻ xong lamMoi /toi → giá theo hạng mới ngay); chỉ khi đã biết khách. Không lưu trên máy.
  const toiKho = dungKho(cuaToi.kho);
  const hk = daBiet && toiKho.dl && toiKho.dl.khach ? toiKho.dl.khach.hang : null;
  const gioiThieu = daBiet && toiKho.dl ? docGioiThieu(toiKho.dl.khach) : null; // KH-GT-1: null (POS tắt / chưa trả) → ẩn mọi lối vào Mời bạn bè
  const hangToi = useMemo(() => (hk ? { id: hk.id, ten: hk.ten } : null), [hk && hk.id, hk && hk.ten]);
  // Khách cũ / khách quầy tạo hộ chưa đồng ý bản chính sách hiện tại (KH-IOS-WEB-2 C3): POS trả `khach.dong_y_phien_ban` null / nhỏ hơn → màn che; vắng khoá (POS chưa gộp) → không hiện.
  const khachToi = daBiet && toiKho.dl && !toiKho.dl.tuMay ? toiKho.dl.khach : null;
  const [daXoa, datDaXoa] = useState(false); // màn "Đã xoá tài khoản" — trang /taikhoan/xoa cần đăng nhập nên bị gỡ khi đăng xuất, cờ sống ở đây
  const tn = daBiet ? tnGoc : { ...tnGoc, luu: null, klLuu: null, hien: null };
  const anTn = anTheTrang(); // App Android: không lối vào, không chữ nào về thể trạng (KH-AND-6)
  const klLuu = anTn ? null : dangNhap ? tn.klLuu : null;
  const ds = menu.dl ? menu.dl.data : RONG;
  const nguCanhGia = dungNguCanhGia(ds, hangToi);
  const gioVangPos = dungKho(khoGioVang);
  const khoaGv = khoaLamMoiMenuGv(nguCanhGia.tt);
  const khoaGvTruoc = useRef(null); // null = /gio-vang chưa về lần nào (lần mở App: /menu và /gio-vang cùng tải — không gọi lại)
  useEffect(() => { // v62 (KH-HD64): Giờ vàng vừa bật / đổi giờ / vừa CHẠY → lấy lại /menu ngầm ngay (giá báo trước `uu_dai_gv_sap` ↔ giá thật `uu_dai` phải cùng lúc với /gio-vang), không chờ nhịp 60 giây
    if (!gioVangPos) return;
    const truoc = khoaGvTruoc.current; khoaGvTruoc.current = khoaGv;
    if (truoc !== null && truoc !== khoaGv && khoaGv) menu.lamMoiNgam(); // lối im lặng: POS lỗi → giữ menu đang hiện (không lật sang "giá cập nhật lúc …")
  }, [khoaGv, !!gioVangPos]);
  // /chuong-trinh cho dải và banner Trang chủ: tối đa MỘT lần mỗi lần mở App, hỏi khi tới Trang chủ hoặc trang có dải đầu tiên (Ưu đãi tự hỏi lấy rồi; dải ở đó thừa nên không hỏi trùng); lỗi mạng → bỏ nguồn này, không báo
  const [chuongTrinh, datChuongTrinh] = useState(docCtMay);
  const daHoiCt = useRef(false);
  useEffect(() => {
    if (daHoiCt.current || !(coDai(trang) || trang === 'trangchu') || trang === 'uudai') return;
    daHoiCt.current = true;
    layChuongTrinh().then((d) => { const ds = docChuongTrinh(d); datChuongTrinh(ds); ghiCtMay(ds); }, () => {});
  }, [trang]);
  // /quang-cao (KH-QC-1): chữ dải + banner do chủ quán đặt ở POS. Hỏi cùng nhịp /chuong-trinh (tới Trang chủ / trang có dải đầu tiên) và khi quay lại App sau ≥ PHUT_KIEM phút; KHÔNG chu kỳ, KHÔNG lưu máy; lỗi → [] (nguồn cũ)
  const [quangCaoPos, datQuangCaoPos] = useState([]);
  const daHoiQc = useRef(false);
  const hoiQuangCao = () => layQuangCao().then((d) => datQuangCaoPos(d && Array.isArray(d.data) ? d.data : []), () => datQuangCaoPos([]));
  useEffect(() => {
    if (daHoiQc.current || !(coDai(trang) || trang === 'trangchu')) return;
    daHoiQc.current = true;
    hoiQuangCao();
  }, [trang]);
  useEffect(() => {
    let luc = 0;
    const khiDoi = () => {
      if (document.visibilityState === 'hidden') luc = Date.now();
      else if (luc && daHoiQc.current && Date.now() - luc >= PHUT_KIEM * 60000) { luc = 0; ngam(hoiQuangCao); }
    };
    document.addEventListener('visibilitychange', khiDoi);
    return () => document.removeEventListener('visibilitychange', khiDoi);
  }, []);
  const [daVaoMenu, datDaVaoMenu] = useState(false);
  const [lanVaoMenu, datLanVaoMenu] = useState(0);
  const [nhuCau, datNhuCau] = useState('');
  // Giỏ hàng (KH-MUA-1): trên máy `kh_gio` (gio.js; luật xoá ở luuMay.js). Đơn vừa tạo { ma, qr } giữ trong bộ nhớ trang (QR chỉ có lúc tạo đơn).
  const [gio, datGio] = useState(docGio);
  const [maGiam, datMaGiam] = useState('');
  // Voucher (KH-VC-2): lựa chọn của khách (bỏ tay / chọn tay) trong bộ nhớ trang; MỘT mảng `vouchers` cho cả Giỏ hàng lẫn Thanh toán đồ uống.
  const [chonVc, datChonVc] = useState(CHON_RONG);
  const khoVc = dungKho(cuaVoucher.kho);
  const viVc = dangNhap && khoVc.dl && Array.isArray(khoVc.dl.data) ? khoVc.dl.data : null;
  const vouchers = useMemo(() => dsGui(viVc, chonVc), [viVc, chonVc]);
  const vouchersGiao = useMemo(() => dsGui(viVc, chonVc, { giao: true }), [viVc, chonVc]); // KH-MUA-2: Thanh toán đang chọn giao → gửi cả voucher giảm phí giao
  const chamVc = (ma, dangTich, dangTichDs) => datChonVc((c) => chamVoucher(c, ma, dangTich, dangTichDs)); // dangTichDs: Giỏ truyền khi khách bỏ (thôi tự lấp chỗ — KH-VOUCHER-3)
  const [thongBao, datThongBao] = useState('');
  const [moiFd, datMoiFd] = useState(false); // vừa đăng nhập bằng mật khẩu, chưa xét mời bật Face ID / vân tay (KH-FACEID-1)
  const [loiKhoa, datLoiKhoa] = useState(''); // v68: câu "tài khoản bị khoá" — màn Đăng nhập giữ ở ô lỗi (thông báo nổi có thể bị màn mở che)
  const [tieuXong, datTieuXong] = useState(''); // "(Xong) Đơn #…" do BaoDonXong đặt; thắng tiêu đề của trang tới khi khách tắt / xem đơn
  const [monLoi, datMonLoi] = useState(null); // { ma, chu } POS vừa báo HET_HANG / MON_KHONG_BAN — dòng giỏ đánh dấu tới khi giỏ đổi
  const doiGio = (g) => { datGio(g); ghiGio(g); datMonLoi(null); };
  const taiLaiMenu = () => menu.taiLai(true); // v55 CO_KHONG_BAN: POS báo cỡ không còn bán → lấy lại /menu (giỏ đánh dấu dòng cần chọn lại cỡ)
  const docLaiGio = () => { datGio(docGio()); datMaGiam(''); datChonVc(CHON_RONG); quenKeHoach(); }; // luuMay.doiKhach vừa xoá dữ liệu của khách trước
  const khungCuon = useRef(null);
  const viTriMenu = useRef(0);
  const quayLaiMenu = useRef(false);
  const tabCuoi = useRef('trangchu'); // trang không thuộc tab nào (QR, Đăng nhập, trang lạ) giữ tab đang sáng
  const nhomCuoi = useRef('');        // nhóm Menu đang chọn: giữ khi Menu bị ẩn lúc xem một món
  if (trang === 'menu' && !daVaoMenu) datDaVaoMenu(true);
  if (r.tab) tabCuoi.current = r.tab;
  if (trang === 'menu') nhomCuoi.current = r.tham.nhom || '';
  const dsCombo = useMemo(() => docComboDs(menu.dl), [menu.dl]); // KH-COMBO-1 (v74)
  const comboLink = trang === 'combo' ? timMonTheoSlug(dsCombo, r.tham.slug) : null;
  const comboSua = trang === 'combo' ? gio.find((d) => laCombo(d) && khoaDong(d) === dauLichSu('cbSua')) || null : null; // mở từ "Sửa món" trong giỏ
  const monLink = useMemo(() => (trang === 'mon' ? monChoTrang(timMonTheoSlug(ds, r.tham.slug), menu.dl) : null), [trang, ds, r.tham.slug, menu.dl]); // + topping, giới hạn phần (v20)

  // Dọn phiên ở MỘT chỗ cho cả đăng xuất lẫn 401 (hai đường từng dọn khác nhau) — chỉ dọn, không chuyển trang. Bản menu lưu trên máy cũng xoá (có thể mang giá theo hạng của khách trước).
  // Giỏ và bản ghi lần gửi đơn (kh_don_gui) GIỮ khi hết phiên (như dữ liệu trên máy, §8); mã giảm thuộc phiên → dọn cùng chỗ. `maCho` giữ để nhận sau khi đăng nhập lại.
  // Đăng xuất (dangXuat) → ở lại Tài khoản (màn rút gọn, KH-CHAN-TRANG-3) hoặc về Trang chủ khi rời phiên ở màn khác, không báo. 401 giữa phiên (hetPhien, KH-SUA-TONG-1 T-02)
  // → báo "Phiên đăng nhập đã hết…" và ĐỨNG YÊN: trang cần đăng nhập (Thanh toán, trang con Tài khoản…) được effect canDangNhap bên dưới đưa tới /dangnhap?tiep=<trang>, đăng nhập
  // lại về đúng trang; trang ai cũng xem (Trang chủ, Menu, /nhanqua, Tài khoản rút gọn) ở lại.
  const donPhien = () => { traLoiDongY(false) /* KH-DONG-Y-2: phiên mất lúc đang hỏi → thao tác dừng, không gửi lại */; datMaGiam(''); datChonVc(CHON_RONG); xoaMenuLuu(); datDangNhap(false); datMoiFd(false); datDaVaoMenu(false); datNhuCau(''); quayLaiMenu.current = false; viTriMenu.current = 0; datDaBiet(false); tnGoc.donBoNho(); xoaKhoKhach(); quenKeHoach(); quenHopTin() /* hộp tin của phiên vừa thoát (KH-THONG-BAO) */; };
  const hetPhien = () => { datThongBao(nd('app.hetPhien')); donPhien(); };
  useEffect(() => { datKhiHetPhien(hetPhien); });
  // v68 KHOA-KH-1: 403 TK_BI_KHOA (api.js đã xoá token) — khác hết phiên: câu của quán (+ "tới …"), dọn như hết phiên, VỀ màn Đăng nhập (hợp đồng "Ghi chú v68").
  const biKhoaTk = (loi) => { datLoiKhoa(loi.message); donPhien(); thay(taoDuongDan('dangnhap')); };
  useEffect(() => { datKhiBiKhoa(biKhoaTk); });
  // App Android: trang NÀY vừa bỏ phiên của khách → nhắc trong máy phải xoá, ghi dấu NGAY để lúc mất nối thì lần nối sau xoá nốt. Trang chỉ thoát THEO trang khác thì không ghi: trang kia đã lo,
  // ghi lại sau khi máy xoá xong là dấu kẹt mãi, hiện oan dải "Xoá nốt" (KH-AND-5). Khách vãng lai (màn Đăng nhập bỏ token tạm) không có gì để xoá.
  useEffect(() => { datKhiBoPhien(() => { if (dangNhap) xoaHetMay(); }); });
  // Tab KHÁC cùng trình duyệt đổi phiên (KH-PHIEN-TAB — sự kiện `storage` chỉ tới tab không ghi; luật ở phienTab.js). Xoá token (đăng xuất, hết phiên, "Để sau") → tab này
  // thoát như hết phiên: không xoá thêm dữ liệu máy, giỏ đọc lại từ kho (tab kia đã xoá theo §8), trang cần đăng nhập → Trang chủ. Khách KHÁC (hoặc tab này đang vãng lai
  // mà tab kia vừa đăng nhập) → nạp lại trang: không còn state nào của khách cũ (giỏ, hồ sơ, sổ địa chỉ, kế hoạch, tin…). Cùng khách (tự gia hạn) → không làm gì.
  // Tab bị đóng băng / lấy lại từ bộ nhớ đệm (bfcache, tab đông trên Android) có thể LỠ sự kiện `storage` → khi trang hiện lại (`pageshow` persisted, `visibilitychange`)
  // so lại kho với trạng thái tab bằng CÙNG đường xử lý (doiChu = false: không đọc lại giỏ mỗi lần hiện lại). Phiên chỉ ở bộ nhớ trang (kho chặn, token tạm) → bỏ qua.
  const chuTab = useRef(null); // dấu vết khách tab này đang hiện
  const theoTabKhac = useRef(null);
  theoTabKhac.current = (doiChu) => {
    const tokenKho = docTokenKho(KHOA_TOKEN);
    if (phienChiBoNho(docToken(), tokenKho)) return;
    const viec = xetPhienTab({ dangNhap, token: tokenKho, chu: docChu(), chuTab: chuTab.current, doiChu });
    if (viec === 'thoat') { hetPhien(); docLaiGio(); if (r.canDN) thay(taoDuongDan('trangchu')); }
    else if (viec === 'docLai') docLaiGio();
    else if (viec === 'napLai') { if (r.canDN) window.location.replace(taoDuongDan('trangchu')); else window.location.reload(); }
  };
  useEffect(() => {
    const khiKho = (e) => { if (e.key === null || e.key === KHOA_TOKEN || e.key === KHOA_CHU) theoTabKhac.current(e.key !== KHOA_TOKEN); };
    const khiHienLai = (e) => { if (e.type === 'pageshow' ? e.persisted : document.visibilityState === 'visible') theoTabKhac.current(false); };
    window.addEventListener('storage', khiKho);
    window.addEventListener('pageshow', khiHienLai);
    document.addEventListener('visibilitychange', khiHienLai);
    return () => { window.removeEventListener('storage', khiKho); window.removeEventListener('pageshow', khiHienLai); document.removeEventListener('visibilitychange', khiHienLai); };
  }, []);

  // Mỗi lần có phiên (mở app khi còn token, hoặc vừa đăng nhập): hiện ngay bản tóm tắt của đúng khách, tải trước CẢ BỐN cửa khách cùng lúc (KH-NHANH-1 B);
  // /toi về → biết khách là ai → khác khách trước thì xoá dữ liệu trên máy (luuMay.js), rồi nạp bản lưu. `cuaToi.lay()` dùng chung lệnh vừa gửi (không gọi trùng).
  // Thông báo đơn sẵn sàng (KH-TB-WEB): đã biết khách → máy đã đăng ký đẩy thì gửi lại POST /thiet-bi MỘT lần mỗi phiên (thongBaoDay.js — không hỏi gì).
  // Khách chưa đồng ý Chính sách → POS nhận cho_phep false; đồng ý xong (chuaDongY đổi) gửi lại theo lựa chọn trên máy (KH-MAY-CHUNG, chủ quán 11.12).
  const chuaDongY = canHoiDongY(khachToi);
  useEffect(() => { if (dangNhap && daBiet) guiLaiKhiMo(globalThis, !chuaDongY); }, [dangNhap, daBiet, chuaDongY]);

  useLayoutEffect(() => {
    if (!dangNhap) return undefined;
    chuTab.current = docChu();
    napTomTat();
    lamMoi(CUA_KHACH);
    // Nghe KHO chứ không đợi một lần gọi (KH-AND-4): mạng rớt đúng lúc mở App thì lần hỏi sau (có mạng lại, khách quay lại App, làm mới 5 phút) vẫn nhận ra khách, kẻo Kế hoạch không lưu được.
    const nhan = () => {
      const r = cuaToi.kho.lay().dl;
      if (!r || r.tuMay || !r.khach) return; // bản tóm tắt trên máy, lỗi mạng: chưa biết là ai; 401: api.js đã dọn phiên
      go();
      if (doiKhach(r.khach.sdt)) docLaiGio(); luuTomTat(); tnGoc.nap(); datDaBiet(true); // luuTomTat gọi tay SAU doiKhach: người nghe kho đã bỏ qua khi chủ máy chưa đúng
      chuTab.current = docChu(); // KH-PHIEN-TAB: khách tab này đang hiện
    };
    const hoiLaiKhach = () => { if (!document.hidden) cuaToi.lay(); };
    const ngheKho = cuaToi.kho.dangKy(nhan);
    window.addEventListener('online', hoiLaiKhach);
    document.addEventListener('visibilitychange', hoiLaiKhach);
    const go = () => { ngheKho(); window.removeEventListener('online', hoiLaiKhach); document.removeEventListener('visibilitychange', hoiLaiKhach); };
    return go;
  }, [dangNhap]);

  // Trang cần đăng nhập mà chưa đăng nhập → /dangnhap?tiep=<trang> (thay, không thêm lịch sử). Đăng nhập xong → rời /dangnhap tới tiep.
  // Phần thể trạng đang ẩn mà mở thẳng (gõ, liên kết cũ) → Trang chủ, hỏi TRƯỚC kẻo bắt đăng nhập oan.
  const chanTn = anTn && trang.startsWith('tracnghiem');
  useLayoutEffect(() => {
    if (chanTn) thay(taoDuongDan('trangchu'));
    else if (canDangNhap(trang, dangNhap, maCho)) thay(taoDuongDan('dangnhap', { tiep: r.chuan }));
    else if (dangNhap && trang === 'dangnhap') { xoaMaGioiThieu(); thay(dichSauDangNhap(r.tham.tiep, maCho)); } // đã có tài khoản mở link mời → về Trang chủ, mã bỏ
  }, [trang, dangNhap, r.chuan, maCho, chanTn]);

  // Mời bạn bè: mở thẳng mà POS không bật (hoặc chưa trả `gioi_thieu`) → về Tài khoản.
  useLayoutEffect(() => { if (dangNhap && daBiet && trang === 'moibanbe' && !gioiThieu) thay(taoDuongDan('taikhoan')); }, [trang, dangNhap, daBiet, !gioiThieu]);

  // Trắc nghiệm: mở thẳng /lam khi không có bài đang làm, hoặc /ketqua khi chưa có kết quả → về màn giới thiệu.
  useLayoutEffect(() => {
    if (dangNhap && !chanTn && ((trang === 'tracnghiemlam' && !tn.bai) || (trang === 'tracnghiemketqua' && !tn.hien))) thay(taoDuongDan('tracnghiem'));
  }, [trang, dangNhap, tn.bai, tn.hien, chanTn]);

  // Đổi quà (KH-DOI-1, câu 1a): công tắc `hien.dq` tắt (mặc định tới khi POS gộp DOI-DIEM-1) mà mở thẳng màn đổi quà → về Ưu đãi; màn không vẽ → không gọi POS.
  // KH-DQ-LOI: mở thẳng Kho quà mà POS không có quà đang bật (GET /qua data[] rỗng) → cũng về Ưu đãi. Quà đã đổi / Phiếu quà giữ (khách xem phiếu cũ — lối vào ở Tài khoản,
  // KH-QUA-DA-DOI; lùi khi mở thẳng về /taikhoan: `cha` ở duongDan.js).
  const coDoiQua = ndHien('hien.dq');
  const khongQua = dungCoQuaDoi(dangNhap && coDoiQua && trang === 'doiqua') === false;
  useLayoutEffect(() => {
    if ((!coDoiQua && ['doiqua', 'quatoi', 'phieuqua'].includes(trang)) || (khongQua && trang === 'doiqua')) thay(taoDuongDan('uudai'));
  }, [trang, coDoiQua, khongQua]);

  useEffect(() => { document.title = tieuDeTrang(trang, (monLink || comboLink || {}).ten); if (tieuXong) document.title = tieuXong; }, [trang, monLink, comboLink && comboLink.ten, tieuXong, banNoiDung]);

  useLayoutEffect(() => {
    if (khungCuon.current) khungCuon.current.scrollTop = viTriCuonKhiDoiMan({ tab: trang, coManCon: false, quayLaiMenu: quayLaiMenu.current, daLuu: viTriMenu.current });
  }, [trang]);

  // Bấm tab Menu khi đang ở Menu (kể cả /menu/<nhom>): không đổi địa chỉ, giữ nhóm đang chọn, chỉ làm mới menu.
  const vaoTab = (t) => {
    quayLaiMenu.current = false;
    if (t === 'menu') datLanVaoMenu((n) => n + 1);
    if (!(t === 'menu' && trang === 'menu')) di(taoDuongDan(t));
  };
  const chonTab = (t) => { datNhuCau(''); vaoTab(t); };
  const moDangNhap = (tiep) => di(taoDuongDan('dangnhap', { tiep }));
  // Đăng xuất từ Tài khoản → Ở LẠI /taikhoan: màn rút gọn của khách vãng lai (chủ quán 12.12 09:20, KH-CHAN-TRANG-3); từ màn khác (xoá tài khoản xong) → Trang chủ như cũ.
  const dangXuat = () => { huyKhiDangXuat(); xoaToken(); xoaTatCa(); ghiGuiDo(null) /* cả bản trong bộ nhớ trang khi kho bị chặn */; datGio([]); datMaCho(''); datMaQua(''); if (trang === 'taikhoan') thay(taoDuongDan('taikhoan')); else thay('/trangchu'); donPhien(); };
  const luiVe = () => lui(r.cha);
  const moChinhSach = () => di(taoDuongDan('chinhsach'));
  const xoaXongTK = () => { dangXuat(); xoaSdtMay(); datDaXoa(true); }; // như "Đăng xuất" + quên số máy nhớ (KH-IOS-WEB-2 B6)
  // Đóng màn "Đã xoá tài khoản" mà máy chưa xoá xong nhắc cũ → về Tài khoản, nơi có dải "Xoá nốt" (KH-AND-4); bình thường ở lại Trang chủ.
  useEffect(() => (daXoa ? () => { if (trongAppAndroid() && conXoaHet()) thay(taoDuongDan('taikhoan')); } : undefined), [daXoa]);
  // KH-DONG-Y-2: thao tác bị POS trả CHUA_DONG_Y (api.js → hoiDongY.js) → màn đồng ý kèm câu POS; đồng ý xong api.js tự gửi lại; "Để sau" → thao tác dừng, KHÔNG thoát phiên.
  const hoiDY = useSyncExternalStore(ngheHoiDongY, docHoiDongY);
  const deSauDongY = () => { goKhiDeSau() /* máy thôi nhận tin — gọi TRƯỚC khi bỏ token (KH-MAY-CHUNG) */; xoaToken(); donPhien(); thay(taoDuongDan('menu')); }; // "Để sau" (chủ quán 05.12): thoát phiên NHƯ HẾT PHIÊN — GIỮ dữ liệu trên máy (Kế hoạch, trắc nghiệm, giỏ) + số máy nhớ → xem Menu như khách

  // ── Khung App iPhone (KH-IOS-WEB-1; hợp đồng thiet_ke/HOP_DONG_CAU_NOI_IOS.md) — ngoài khung (Safari, Zalo, máy tính) mọi dòng dưới đây không làm gì ──
  // Mở từ liên kết (Universal Link, lối tắt biểu tượng) hoặc chạm nhắc việc: `?ngay=` → Kế hoạch mở bảng việc của ngày đó; `?ma=` (QR hoá đơn) → Ưu đãi nhận điểm, mã xoá khỏi địa chỉ (§7).
  const moDuongKhung = (p) => {
    const u = new URL(p, window.location.href);
    if (u.host !== window.location.host || !duongNoiBo(u.pathname)) return; // chỉ đường dẫn nội bộ ("//…", "/.//…" bỏ)
    tatManDau(); // vào thẳng chỗ khách muốn tới, không qua màn mở (KH-DIP-LE)
    const tinDay = docTinDay(u.search); // chạm tin APNs có `mo` (hàm 10 — iphone.duongTuTin) → mở theo `mo` + /cham "day"
    if (tinDay) { datTinCho({ ...tinDay, tu: 'day' }); return; }
    const ngay = u.searchParams.get('ngay'), ma = docMaTuDiaChi(u.search);
    if (ma) { datMaCho(ma); di(taoDuongDan('nhapma')); return; } // KH-NHAP-MA-2
    u.searchParams.delete('ngay');
    const dich = docDuongDan(u.pathname + u.search); // giữ tham số truy vấn hợp lệ của trang (vd /uudai/hang?h=2); duongDan.js bỏ tham số lạ
    if (dich.quanTri) { di(taoDuongDan('trangchu')); return; } // khu quản trị không có trong khung (B3)
    if (dich.trang === 'kehoach' && docNgay(ngay)) datNgayMo(ngay, true);
    if (dich.trang === 'thongbao') taiHopTin(dangNhap, bayGio(), true); // chạm tin đẩy (v73): hỏi lại NGAY — bản hộp tin vừa lấy trong 60 giây chưa có tin này
    di(dich.chuan);
  };
  const moDuongMoi = useRef(moDuongKhung);
  moDuongMoi.current = moDuongKhung;
  useEffect(() => { baoGoiSanSang(); /* ĐÚNG MỘT lần, sau lần vẽ đầu (không chờ màn mở tắt) */ return batDauKhung({ moDuong: (p) => moDuongMoi.current(p) }); }, []);
  // Quay lại App: khung báo bằng appStateChange — phát lại ĐÚNG sự kiện visibilitychange mà mọi chỗ làm mới đang nghe (heThong, duLieuKhach, kho nội dung…); đã có visibilitychange thật
  // trong ±1 giây thì không phát thêm. Đồng bộ nhắc việc lại. Đăng xuất / hết phiên → huỷ hết nhắc; vừa biết khách (kể cả khách KHÁC — luuMay vừa dọn) → đặt theo bản Kế hoạch của khách đó.
  // Khung v3 (KH-IOS-GHIAM): vừa biết khung ghi âm được + đã nạp tập id tiếng trên máy → đồng bộ lại để nhắc có tiếng dùng đúng tiếng (hỏi một lần; ngoài khung / khung cũ: không vẽ lại)
  // KH-IOS-KEU-DOI: công tắc /admin hien.ip.ghiAm đổi giữa phiên (bản nội dung mới — App vẽ lại theo banNoiDung) cũng đổi khung3 → đồng bộ lại nhắc ngay (cùng một hiệu ứng)
  const [biet3, datBiet3] = useState(false);
  useEffect(() => { let con = true; hoiGhiAmMay().then((x) => { if (con && x) datBiet3(true); }); return () => { con = false; }; }, []);
  const khung3 = biet3 && ndHien('hien.ip.ghiAm');
  useEffect(() => { if (!dangNhap) dongBoNhacMay([]); else if (daBiet) dongBoNhac(); }, [dangNhap, daBiet, khung3, dauNac()]); // đổi nấc tiện ích ở /admin → đặt lại nhắc (KH-TIENICH-BT)
  useEffect(() => {
    if (!trongAppIphone()) return undefined; // ngoài khung: không thêm bộ nghe nào
    let thuCuoi = 0, hen = 0;
    const ghiThat = () => { if (!document.hidden) thuCuoi = Date.now(); };
    document.addEventListener('visibilitychange', ghiThat);
    const go = khiQuayLaiApp((dangMo) => {
      if (!dangMo) return;
      const luc = Date.now();
      clearTimeout(hen);
      hen = setTimeout(() => { if (thuCuoi < luc - GOM_QUAY_LAI_MS) document.dispatchEvent(new Event('visibilitychange')); }, GOM_QUAY_LAI_MS);
      if (dangNhap && daBiet) dongBoNhac();
    });
    return () => { document.removeEventListener('visibilitychange', ghiThat); clearTimeout(hen); go(); };
  }, [dangNhap, daBiet]);

  // App Android bản mới (KH-AND-2): vừa nối được với máy → chưa đăng nhập thì xoá hết nhắc, chuông trong máy; đăng nhập rồi thì làm nốt lệnh xoá còn dở rồi đặt lại nhắc.
  // Quay lại App cũng đặt lại (khách có thể vừa sửa Kế hoạch ở Chrome, vừa cho phép thông báo trong Cài đặt). Web thường, App iPhone: `may` luôn 'khong', không làm gì.
  // `lanNoi`: máy im một lúc rồi sống lại trên cùng cửa thì cũng phải làm lại (lệnh vừa gửi có thể đã rơi).
  // Mất phiên lúc đang mất nối: dấu đã ghi ở datKhiBoPhien bên trên.
  const may = dungMayAndroid(), lanNoi = dungLanNoi();
  useEffect(() => {
    choPhepDat(dangNhap && daBiet);
    if (may !== 'noi') return undefined;
    let con = true;
    const dat = () => {
      lamNotLenhXoa();
      if (dangNhap && daBiet) { docLaiKeHoach(); dsTieng().then(() => { if (con) dongBoNhac(); }); }
    };
    if (dangNhap) dat(); else donMayVangLai(); // kể cả khi App vừa bị ẩn: xoá nốt hay máy vừa sống lại mà không đặt lại là mất nhắc
    const hien = () => { if (document.visibilityState === 'visible') dat(); };
    document.addEventListener('visibilitychange', hien);
    return () => { con = false; document.removeEventListener('visibilitychange', hien); };
  }, [may, lanNoi, dangNhap, daBiet, dauNac()]);

  const quangCaoTho = chonQuangCao({ gioVang: gioVangPos, chuongTrinh, bayGio: bayGio(), quangCao: quangCaoPos, anTn }); // MỘT lần: dải các trang + banner Trang chủ cùng đọc (có thể là hai dòng POS khác nhau)
  const quangCao = coDai(trang) && (dangNhap || !r.canDN) && quangCaoTho.chu && !(quangCaoTho.dai.dich === 'uudai' && trang === 'uudai') ? { ...quangCaoTho, ...quangCaoTho.dai } : null; // dải dẫn tới chính trang đang đứng thì thừa

  // Mở một món: đang ở Menu thì nhớ vị trí cuộn để quay lại đúng chỗ.
  // `tuGv` (thẻ trong tab / nhóm Giờ vàng): Trang món hiện giá Giờ vàng — mở từ chỗ khác thì giá thường (luật chủ quán 20.12, KH-GV-TRONG-TAB).
  const chonMon = (mon, tuGv = false) => {
    if (trang === 'menu' && khungCuon.current) { viTriMenu.current = khungCuon.current.scrollTop; quayLaiMenu.current = true; }
    di(taoDuongDan('mon', { slug: slugMon(mon, ds) }), tuGv === true ? { gv: 1 } : null);
  };
  /** Mở màn combo; `dong` = dòng giỏ đang sửa (nhớ ở bước lịch sử — tải lại / Back vẫn đúng). */
  const chonCombo = (c, dong = null) => {
    if (trang === 'menu' && khungCuon.current) { viTriMenu.current = khungCuon.current.scrollTop; quayLaiMenu.current = true; }
    di(taoDuongDan('combo', { slug: slugMon(c, dsCombo) }), dong ? { cbSua: khoaDong(dong) } : null);
  };
  const moQR = () => di(taoDuongDan('qr'));
  const moTracNghiem = anTn ? null : () => { if (klLuu) tn.xemBanLuu(); di(taoDuongDan(klLuu ? 'tracnghiemketqua' : 'tracnghiem')); };
  const moUuDai = () => chonTab('uudai');
  const moMenu = () => chonTab('menu');
  const moGioVang = () => { quayLaiMenu.current = false; datNhuCau(''); di(taoDuongDan('menu', { nhom: 'gio-vang' })); datLanVaoMenu((n) => n + 1); };
  const moDichQuangCao = ({ dich, maMon }) => {
    const mon = dich === 'mon' ? ds.find((m) => m.ma === maMon) : null;
    if (dich === 'uudai') moUuDai(); else if (dich === 'tracnghiem' && moTracNghiem) moTracNghiem(); else if (dich === DICH_GV) moGioVang(); else if (mon) chonMon(mon); else moMenu();
  };
  const taiTab = (t) => trang === t;
  const vaoGio = (chu) => { datThongBao(chu); di(taoDuongDan('giohang')); };
  // Thêm món xong QUAY LẠI trang trước (QĐ 31.10; mở thẳng link món → /menu, cha của /mon) — không nhảy vào giỏ.
  const themVaoGio = (mon, so, ghiChu, topping, co) => { doiGio(themMon(gio, mon.ma, so, ghiChu, topping, co)); datThongBao(nd('app.daThem', { ten: mon.ten })); luiVe(); };
  const xongCombo = ({ so, ghiChu, chon, kem }) => {
    const i = comboSua ? gio.indexOf(comboSua) : -1;
    const g = i >= 0 ? suaCombo(gio, i, so, ghiChu, chon) : kem.reduce((a, ma) => themMon(a, ma, 1), themCombo(gio, comboLink.ma, so, ghiChu, chon));
    doiGio(g); datThongBao(nd(i >= 0 ? 'cb.daLuu' : 'app.daThem', { ten: comboLink.ten })); luiVe();
  };
  // "Đặt lại" đọc `mon[].ma` (hợp đồng v5) + `mon[].co` (v56 — đúng cỡ) — mở cùng cờ DAT_ONLINE; vẫn vào giỏ (G2).
  const datLai = (ma) => (!ds.length ? Promise.resolve(datThongBao(nd('app.menuChua'))) : layChiTietDon(ma).then((r) => {
    const { them, boQua } = monDatLai(r.don, ds, dsCombo);
    const boChu = boQua ? nd('app.boQua', { so: boQua }) : '';
    if (!them.length) { datThongBao(boChu || nd('app.donRong')); return; }
    doiGio(them.reduce(themDong, gio));
    vaoGio(`${nd('app.daThemNhieu', { so: demMon(them) })}${boChu ? ' · ' + boChu : ''}`);
  }, (e) => datThongBao(e.message)));
  const xongDatDon = (don) => { datChonVc(CHON_RONG) /* đơn sau tự chọn voucher lại từ đầu (KH-VOUCHER-3 soát vòng 2) */; lamMoi([cuaToi, cuaDon, cuaDiem, cuaVoucher]); di(taoDuongDan('theodoi', { ma: don.ma })); };
  // Đơn vừa đặt từ máy này (bản ghi kh_don_gui, còn sau khi tải lại) đã trả → dọn giỏ + mã giảm MỘT lần (đánh dấu `xong`). Bản ghi GIỮ (không xoá) để tab
  // Thanh toán đang mở ở cửa sổ khác vẫn thấy "Bạn vừa đặt đơn …" (ra-soát vòng 1); đơn mới ghi đè, đăng xuất / đổi khách xoá. Huỷ → làm mới /don, /toi (ví nhả).
  // KH-THE-1/2: dọn ĐÚNG các dòng đã gửi (đơn thẻ không động giỏ đồ uống, không bỏ mã giảm — mã chỉ bỏ khi đơn có gửi mã); làm mới /toi + menu (hạng mới, giá mới).
  const daTra = (ma) => { lamMoi([cuaDon, cuaVoucher]) /* đơn QR vừa trả: dải báo đơn xong bắt đầu hỏi; voucher đã dùng rời ví */; const g = banGhiCuaDon(ma); if (g && !g.xong) { ghiGuiDo({ ...g, xong: true }); doiGio(boDongDaGui(gio, g.than.mon)); if (g.than.ma_giam) datMaGiam(''); lamMoi([cuaToi]); ngam(() => menu.taiLai(true)); } }; // sau lượt hỏi ngầm: lấy lại menu cũng ngầm
  // C7: đơn của bản ghi đã trả mà Theo dõi đơn không mở — kho /don (mở App, làm mới ngầm, dải báo đơn, Lịch sử đơn) thấy thì dọn giỏ, đúng MỘT lần (cờ xong).
  const khoDon = dungKho(cuaDon.kho);
  const maDaTra = dangNhap ? maDonDaTra(docGuiDo(), khoDon.dl && khoDon.dl.data) : '';
  useEffect(() => { if (maDaTra) daTra(maDaTra); }, [maDaTra]);
  const moHang = (h) => di(taoDuongDan('hang', h ? { h } : {}));
  // Mua / gia hạn thẻ (KH-THE-2 B5): cần đăng nhập (xong quay về đúng màn); đi thẳng Thanh toán thẻ đúng hạng + gói — KHÔNG thêm vào giỏ.
  const muaThe = (h, g) => (dangNhap ? di(taoDuongDan('thanhtoanthe', { h: h.id, thang: g.so_thang })) : moDangNhap(r.chuan));
  const veThanhToan = (ma, giao) => { const m = thamTaoMaMoi(banGhiCuaDon(ma)); if (giao && m.trang === 'thanhtoan') henMoGiao(); di(taoDuongDan(m.trang, m.tham)); }; // "Tạo mã mới": đơn chỉ thẻ → Thanh toán thẻ đúng hạng + gói
  const daHuy = () => lamMoi([cuaDon, cuaToi, cuaVoucher]);
  // Ví (KH-NAP-1): mở Ví; mở bảng chọn gói = thêm ?nap=1 (Back đóng bảng) — từ trang khác thì vào Ví trước để đóng bảng còn ở Ví.
  const moVi = () => di(taoDuongDan('vi'));
  const moDoiQua = () => di(taoDuongDan('doiqua'));
  const moTheQua = () => di(taoDuongDan('thequa'));
  const moNapVi = () => { if (trang !== 'vi') di(taoDuongDan('vi')); di(taoDuongDan('vi', { nap: '1' })); };
  // "Dùng ngay" ở Ví voucher (KH-VC-2): voucher ví → chọn sẵn (đứng đầu mảng gửi); mã khách mới cũ → điền ô mã khuyến mãi. Rồi mở Giỏ hàng.
  const dungVoucher = (ma, laMaChung) => { if (laMaChung) datMaGiam(ma); else chamVc(ma, false); di(taoDuongDan('giohang')); };
  // "Dùng mã" ở Mã săn sale (KH-SAN-SALE): chữ mã vào ô mã giảm của giỏ (như mã khách mới) — POS kiểm khi báo giá / đặt đơn. Giỏ trống → báo nhẹ + Menu, mã giữ cho lần vào giỏ.
  const dungMaSanSale = (ma) => { datMaGiam(ma); if (gio.length) di(taoDuongDan('giohang')); else { datThongBao(nd('ud.ss.gioRong', { ma })); moMenu(); } };
  // Thẻ mã săn sale vừa mở từ tin (`mo: "ma:<MÃ>"`): Ưu đãi làm nổi + cuộn tới; rời Ưu đãi thì bỏ.
  const [maNoiBat, datMaNoiBat] = useState('');
  useEffect(() => { if (trang !== 'uudai') datMaNoiBat(''); }, [trang]);

  // ── Hộp tin 🔔 (KH-THONG-BAO): chạm tin (hộp tin / tin đẩy) → báo /cham một lần (hopTin.js) + mở theo `mo` (moTin.js). Món cần menu → chờ menu về rồi mới mở.
  // Món không còn trong menu → Menu + "Món này tạm hết"; Giờ vàng đã hết (POS báo không chạy) → Menu + "Giờ vàng hôm nay đã kết thúc"; `ct:` → Ưu đãi; `mo` lạ → Trang chủ.
  // `ma:<MÃ>` (v53): hỏi lại /ma-san-sale → còn mã → Ưu đãi, thẻ đó nổi; hết (hoặc 404) → "Mã đã hết" + Trang chủ; lỗi mạng → Trang chủ (như `mo` lạ); khối tắt ở /admin → Ưu đãi.
  // Lời /ma-san-sale về muộn (quá CHO_MO_MS) hoặc khách đã sang màn khác trong lúc chờ → không kéo khách đi (soát vòng 1).
  const moMaSanSale = (ma) => {
    if (!ndHien('hien.uudai.sanSale')) { moUuDai(); return; }
    const tu = window.location.pathname, luc = Date.now();
    taiSanSale(true).then((ds) => {
      if (window.location.pathname !== tu || Date.now() - luc > CHO_MO_MS) return;
      const m = timMa(ds, ma);
      if (m) { datMaNoiBat(m.ma); moUuDai(); return; }
      if (ds) datThongBao(nd('tin.maHet'));
      di(taoDuongDan('trangchu'));
    });
  };
  const moTin = (tin) => { chamMotTin(tin.id, 'hop'); datTinCho({ mo: tin.mo, tin: '', tu: 'hop' }); };
  useEffect(() => {
    if (!tinCho) return;
    const d = dichCuaMo(tinCho.mo);
    if (d.mon && !menu.dl && !menu.loi) return; // menu chưa về (mở App từ tin đẩy): chờ
    datTinCho(null);
    if (tinCho.tu === 'day' && tinCho.tin) chamMotTin(tinCho.tin, 'day');
    if (d.gioVang) { moGioVang(); if (gioVangPos && gioVangPos.dang_chay === false) datThongBao(nd('tin.gvHet')); return; }
    if (d.mon) { const mon = ds.find((m) => m.ma === d.mon); if (mon) chonMon(mon); else { moMenu(); datThongBao(nd('tin.monHet')); } return; }
    if (d.ct) { moUuDai(); return; }
    if (d.ma) { moMaSanSale(d.ma); return; }
    if (d.don) { di(taoDuongDan('theodoi', { ma: d.don })); return; }
    if (d.trang === 'menu') moMenu(); else if (d.trang === 'uudai') moUuDai(); else di(taoDuongDan(d.trang));
  }, [tinCho, menu.dl, menu.loi]);
  // Quán tắt công tắc (404) mà đang đứng ở /thongbao → về Trang chủ.
  const khoTin = dungKho(khoHopTin);
  const hopTinTat = laCuaPhien(khoTin, dangNhap) && khoTin.trangThai === 'tat';
  useLayoutEffect(() => { if (trang === 'thongbao' && hopTinTat) thay(taoDuongDan('trangchu')); }, [trang, hopTinTat]);

  return (
    <NguCanhGia.Provider value={nguCanhGia}>
    <div className="phone">
      <ThanhTrenRong tab={r.tab || tabCuoi.current} chon={chonTab} soMon={demMon(gio)} moQR={moQR} />
      <div className="screens" ref={khungCuon}>
        {quangCao && <DaiQuangCao chu={quangCao.chu} khoa={quangCao.khoaDai} chon={quangCao.dich ? () => moDichQuangCao(quangCao) : null} />}
        {daVaoMenu && <Menu hien={taiTab('menu')} tai={menu} lanVao={lanVaoMenu} nhuCau={nhuCau} boNhuCau={() => datNhuCau('')} chonNhuCau={datNhuCau} chonMon={chonMon} moQR={moQR} nhomSlug={nhomCuoi.current} doiNhom={(nhom) => thay(taoDuongDan('menu', { nhom }))} moHang={moHang} moNapGoi={(ma) => di(taoDuongDan('napvi', { goi: ma }))} moCombo={chonCombo} dsCombo={dsCombo} />}
        {taiTab('giohang') && <GioHang gio={gio} ds={ds} doi={doiGio} dangNhap={dangNhap} maGiam={maGiam} datMaGiam={datMaGiam} tiepTuc={() => di(taoDuongDan('thanhtoan'))} moMenu={moMenu} monLoi={monLoi} vi={viVc} vouchers={vouchers} boTay={chonVc.boTay} chamVc={chamVc} taiLaiMenu={taiLaiMenu} chonMon={chonMon} dsCombo={dsCombo} suaCombo={chonCombo} />}
        {dangNhap && trang === 'thanhtoan' && <ThanhToan daTra={daTra} gio={gio} ds={ds} maGiam={maGiam} vouchers={vouchers} vouchersGiao={vouchersGiao} lui={luiVe} xong={xongDatDon} moLichSu={() => di(taoDuongDan('donhang'))} moDon={(ma) => di(taoDuongDan('theodoi', { ma }))} veGio={() => di(taoDuongDan('giohang'))} danhDauMon={datMonLoi} sauHuy={daHuy} taiLaiMenu={taiLaiMenu} dsCombo={dsCombo} />}
        {dangNhap && trang === 'theodoi' && <TheoDoiDon key={r.tham.ma} ma={r.tham.ma} lui={luiVe} daTra={daTra} daHuy={daHuy} veThanhToan={(giao) => veThanhToan(r.tham.ma, giao)} soMonGio={demMon(gio)} veGio={() => di(taoDuongDan('giohang'))} moMenu={moMenu} moVi={moVi} moTheQua={moTheQua} />}
        {dangNhap && trang === 'thanhtoanthe' && <ThanhToan key={`${r.tham.h}|${r.tham.thang}`} the={dongTheTuDuongDan(r.tham)} daTra={daTra} ds={ds} lui={luiVe} xong={xongDatDon} moLichSu={() => di(taoDuongDan('donhang'))} moDon={(ma) => di(taoDuongDan('theodoi', { ma }))} veHang={() => di(taoDuongDan('hang', { h: r.tham.h }))} danhDauMon={datMonLoi} sauHuy={daHuy} />}
        {dangNhap && trang === 'vi' && <ViTien moNhapMa={() => di(taoDuongDan('nhapma'))} nap={r.tham.nap === '1'} lui={luiVe} moNap={moNapVi} dongNap={() => lui(taoDuongDan('vi'))} chonGoi={(g) => di(taoDuongDan('napvi', { goi: g.ma }))} moDon={(ma) => di(taoDuongDan('don', { ma }))} moTheQua={moTheQua} />}
        {trang === 'thequa' && <TheQua dangNhap={dangNhap} lui={luiVe} mua={(g) => di(taoDuongDan('thanhtoanqua', { menh: g.ma }))} veVi={() => thay(taoDuongDan(dangNhap ? 'vi' : 'uudai'))} />}
        {dangNhap && trang === 'thanhtoanqua' && <ThanhToan key={`qua|${r.tham.menh}`} qua={dongQuaTuDuongDan(r.tham)} daTra={daTra} ds={ds} lui={luiVe} xong={xongDatDon} moLichSu={() => di(taoDuongDan('donhang'))} moDon={(ma) => di(taoDuongDan('theodoi', { ma }))} veQua={() => thay(taoDuongDan('thequa'))} danhDauMon={datMonLoi} sauHuy={daHuy} />}
        {trang === 'nhanqua' && <NhanQua dangNhap={dangNhap} maSan={maQua} lui={luiVe} moDangNhap={(ma) => { datMaQua(ma.trim()); moDangNhap('/nhanqua'); }} khiXong={() => datMaQua('')} moVi={moVi} veTrangChu={() => thay(taoDuongDan('trangchu'))} />}
        {dangNhap && coDoiQua && trang === 'doiqua' && <DoiQua lui={luiVe} moQuaToi={() => di(taoDuongDan('quatoi'))} bao={datThongBao} moQR={moQR} />}
        {dangNhap && coDoiQua && trang === 'quatoi' && <QuaCuaToi lui={luiVe} moPhieu={(ma) => di(taoDuongDan('phieuqua', { ma }))} />}
        {dangNhap && coDoiQua && trang === 'phieuqua' && <PhieuQua key={r.tham.ma} ma={r.tham.ma} lui={luiVe} />}
        {dangNhap && trang === 'napvi' && <ThanhToan key={`nap|${r.tham.goi}`} nap={dongNapTuDuongDan(r.tham)} daTra={daTra} ds={ds} lui={luiVe} xong={xongDatDon} moLichSu={() => di(taoDuongDan('donhang'))} moDon={(ma) => di(taoDuongDan('theodoi', { ma }))} veVi={() => thay(taoDuongDan('vi'))} danhDauMon={datMonLoi} sauHuy={daHuy} />}
        {dangNhap && trang === 'kehoach' && <KeHoach san={daBiet} lui={luiVe} moTienIch={(id) => di(taoDuongDan('tienich', { tienich: id }))} moTracNghiem={moTracNghiem} coKetQuaTn={!!klLuu} ds={ds} chonMon={chonMon} />}
        {dangNhap && trang === 'tienich' && <TienIch key={r.tham.tienich} id={r.tham.tienich} san={daBiet} veLich={() => di(taoDuongDan('kehoach'))} thayVeLich={() => thay(taoDuongDan('kehoach'))} moTienIch={(id) => di(taoDuongDan('tienich', { tienich: id }))} ds={ds} chonMon={chonMon} />}
        {trang === 'thongbao' && <HopTin dangNhap={dangNhap} lui={luiVe} mo={moTin} moDangNhap={() => moDangNhap('/thongbao')} moMatKhau={() => di(taoDuongDan('matkhau'))} />}
        {taiTab('trangchu') && <TrangChu moNhapMa={() => di(taoDuongDan('nhapma'))} moHopTin={() => di(taoDuongDan('thongbao'))} quangCao={quangCaoTho} moQuangCao={() => moDichQuangCao(quangCaoTho)} menu={menu} dangNhap={dangNhap} daBiet={daBiet} moKeHoach={() => di(taoDuongDan('kehoach'))} klLuu={klLuu} moTracNghiem={moTracNghiem} moDangNhapTai={moDangNhap} moQR={moQR} moMenu={moMenu} moGioVang={moGioVang} moUuDai={moUuDai} moDangNhap={() => moDangNhap('/uudai')} chonMon={chonMon} locNhuCau={(ten) => { vaoTab('menu'); datNhuCau(ten); }} moHang={moHang} moMoiBan={gioiThieu ? () => di(taoDuongDan('moibanbe')) : null} moVe={() => di(taoDuongDan('vetqd'))} />}
        {taiTab('uudai') && <UuDai dangNhap={dangNhap} menu={menu.dl ? menu.dl.data : []} chonMon={chonMon} moTaiKhoan={() => chonTab('taikhoan')} moHang={moHang} moNhapMa={() => di(taoDuongDan('nhapma'))} moQR={moQR} moGioVang={moGioVang} moDangNhap={() => moDangNhap('/uudai')} moHoSo={() => di(taoDuongDan('thongtin'))} moVi={moVi} moNap={moNapVi} moNapGoi={(ma) => di(taoDuongDan('napvi', { goi: ma }))} moDoiQua={moDoiQua} dungVoucher={dungVoucher} maNoiBat={maNoiBat} dungMaSanSale={dungMaSanSale} dsCombo={dsCombo} moCombo={chonCombo} />}
        {trang === 'hang' && <HangThanhVien daBiet={daBiet} hId={r.tham.h} doiHang={(h) => thay(taoDuongDan('hang', { h }))} lui={luiVe} mua={muaThe} />}
        {!dangNhap && taiTab('taikhoan') && <TaiKhoanVangLai moDangNhap={() => moDangNhap('/taikhoan')} moVe={() => di(taoDuongDan('vetqd'))} moHoTro={() => di(taoDuongDan('hotro'))} moTrang={(t) => di(taoDuongDan(t))} />}
        {dangNhap && taiTab('taikhoan') && <TaiKhoan moHang={moHang} moNhapMa={() => di(taoDuongDan('nhapma'))} luu={tn.luu} klLuu={klLuu} moTracNghiem={moTracNghiem} moQR={moQR} moDon={() => di(taoDuongDan('donhang'))} moHoSo={() => di(taoDuongDan('thongtin'))} moHoTro={() => di(taoDuongDan('hotro'))} moUuDai={moUuDai} moVi={moVi} moChuong={() => di(taoDuongDan('chuong'))} moMatKhau={() => di(taoDuongDan('matkhau'))} moMoiBan={gioiThieu ? () => di(taoDuongDan('moibanbe')) : null} moVe={() => di(taoDuongDan('vetqd'))} moTrang={(t) => di(taoDuongDan(t))} moXoaTK={() => di(taoDuongDan('xoatk'))} moQuaDaDoi={() => di(taoDuongDan('quatoi'))} dangXuat={dangXuat} san={daBiet} />}
        {dangNhap && trang === 'moibanbe' && gioiThieu && <MoiBanBe gt={gioiThieu} lui={luiVe} />}
        {dangNhap && trang === 'tracnghiem' && <TracNghiem tn={tn} lui={luiVe} vaoLam={() => di(taoDuongDan('tracnghiemlam'))} moKetQua={() => { tn.xemBanLuu(); di(taoDuongDan('tracnghiemketqua')); }} />}
        {dangNhap && trang === 'tracnghiemlam' && <TracNghiemLam tn={tn} thoat={() => { tn.bo(); thay(taoDuongDan('tracnghiem')); }} xemKetQua={() => thay(taoDuongDan('tracnghiemketqua'))} />}
        {dangNhap && trang === 'tracnghiemketqua' && <TracNghiemKetQua tn={tn} menu={menu} lui={luiVe} chonMon={chonMon} moHoTro={coLienHe(LIEN_HE) ? () => di(taoDuongDan('hotro')) : null} veGioiThieu={() => thay(taoDuongDan('tracnghiem'))} lamLai={() => { if (tn.batDau(tn.hien.kl.gioiTinh)) di(taoDuongDan('tracnghiemlam')); }} />}
        {trang === 'combo' && <Combo key={r.tham.slug} combo={comboLink} tai={menu} sua={comboSua} lui={luiVe} moQR={moQR} moMenu={moMenu} xong={xongCombo} />}
        {trang === 'mon' && <MonTheoDuong mon={monLink} tai={menu} lui={luiVe} moQR={moQR} moMenu={moMenu} them={themVaoGio} />}
        {!dangNhap && trang === 'dangnhap' && <DangNhap vuaGoMk={() => datMoiFd(true)} khiXong={(k) => { if (k) ghiSdtMay(k.sdt) /* máy nhớ số (KH-MK-1 A1) */; if (k && doiKhach(k.sdt)) docLaiGio(); datDangNhap(true); }} dong={luiVe} coMaHoaDon={!!maCho} loiDau={loiKhoa} khiDocLoiDau={() => datLoiKhoa('')} />}
        {dangNhap && trang === 'qr' && <ManQR lui={luiVe} />}
        {dangNhap && trang === 'donhang' && <LichSuDon chonDon={(d) => di(taoDuongDan(moTheoDoi(d.tien_trinh) ? 'theodoi' : 'don', { ma: d.ma }))} lui={luiVe} datLai={DAT_ONLINE ? datLai : null} />}
        {dangNhap && trang === 'don' && <ChiTietDon ma={r.tham.ma} lui={luiVe} moVi={moVi} ds={ds} />}
        {dangNhap && trang === 'thongtin' && <HoSo lui={luiVe} />}
        {dangNhap && trang === 'matkhau' && <MatKhauPin lui={luiVe} />}
        {dangNhap && trang === 'chuong' && <Chuong san={daBiet} lui={luiVe} />}
        {trang === 'hotro' && <HoTro lui={luiVe} moChinhSach={moChinhSach} />}
        {trang === 'chinhsach' && <ChinhSach lui={luiVe} canDongY={dangNhap && canHoiDongY(khachToi)} />}
        {trang === 'xoatkcong' && <XoaTaiKhoanCong lui={luiVe} daDn={dangNhap} moXoa={() => di(taoDuongDan('xoatk'))} moChinhSach={moChinhSach} />}
        {trang === 'dieukien' && <DieuKien lui={luiVe} dieu={r.tham.dieu} />}
        {trang === 'vetqd' && <VeTuQuyDuong lui={luiVe} mo={(t, tham) => di(taoDuongDan(t, tham))} />}
        {dangNhap && trang === 'xoatk' && <XoaTaiKhoan lui={luiVe} moHoTro={() => di(taoDuongDan('hotro'))} xoaXong={() => { quenMayCua(khachToi && khachToi.sdt); xoaXongTK(); }} />}
        {trang === 'caiapp' && <CaiApp vao={() => di(taoDuongDan('trangchu'))} />}
        {dangNhap && trang === 'nhapma' && <NhapMaBill maSan={maCho} khiThu={() => datMaCho('')} lui={luiVe} moVi={moVi} veTrangChu={() => thay(taoDuongDan('trangchu'))} />}
        {trang === 'tai' && <TaiApp ma={maCho} thay={thay} vaoDiem={() => di(taoDuongDan('nhapma'))} vaoApp={() => di(taoDuongDan('trangchu'))} />}
        {(trang === 'khongthay' || r.giuCho) && <KhongTimThay chon={() => vaoTab('trangchu')} />}
        {!trongAppIphone() && trang === 'trangchu' && <ChanTrang mo={(t, tham) => di(taoDuongDan(t, tham))} />}
      </div>
      <ThanhTab tab={r.tab || tabCuoi.current} chon={chonTab} soMon={demMon(gio)} />
      <VongCho />
      <Thongbao chu={thongBao} het={() => datThongBao('')} />
      <HopQuyenNhac />
      {dangNhap && <BaoDonXong moDon={(ma) => di(taoDuongDan('theodoi', { ma }))} datTieuDe={datTieuXong} />}
      {dangNhap && <DaiNhacViec san={daBiet} moNgay={() => di(taoDuongDan('kehoach'))} />}
      {moiFd && dangNhap && khachToi && !chuaDongY && !hoiDY && <MoiFaceId het={() => datMoiFd(false)} trang={trang} />}
      {dangNhap && khachToi && !chuaDongY && !hoiDY && <BangQuaChao san={daBiet} moVi={trang === 'vi' ? null : moVi} />} {/* KH-SUA-THU-1 C1: còn phải hỏi đồng ý → chưa báo quà (bảng .sheet z 90 đè màn đồng ý z 80); đồng ý xong mới báo, cờ báo chưa ghi nên không mất */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: SPRITE_MUA }} />
      <DipLe />
      <ManDau />
      {/* Màn che đồng ý chừa các trang ai cũng phải đọc được: Chính sách, Điều kiện giao dịch chung (KH-DKGD, chat chính 11.12), hướng dẫn xoá tài khoản */}
      {dangNhap && hoiDY && <ManDongY key="dy-thao-tac" loiPos={hoiDY.loi} deSau={() => traLoiDongY(false)} khiDongY={() => traLoiDongY(true)} />}
      {dangNhap && !hoiDY && canHoiDongY(khachToi) && trang !== 'chinhsach' && trang !== 'dieukien' && !coVe() && trang !== 'xoatkcong' /* KH-ANDROID-3 */ && <ManDongY deSau={deSauDongY} />}
      {daXoa && <DaXoaTaiKhoan ve={() => datDaXoa(false)} />}
      {coVe() && <CheDoSua dsCombo={dsCombo} di={di} ds={ds} />}
    </div>
    </NguCanhGia.Provider>
  );
}
