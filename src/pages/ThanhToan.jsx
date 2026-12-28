import { useEffect, useRef, useState } from 'react';
import { layCaiDatGiao, layDon, layGoiNap, layToi } from '../api.js';
import { dungTai } from '../dungTai.js';
import { dungKho } from '../kho.js';
import { khoGioHoatDong } from '../gioHoatDong.js';
import { dinhDangGia } from '../dinhDang.js';
import { laCombo, duocThanhToan, laNap, laQua, laThe, trangThaiDong } from '../gio.js';
import { timLuaChon } from '../combo.js';
import { toppingCua } from '../menuLoc.js';
import { MA_LOI_DON_QUA, goiNapDs, menhGiaDs } from '../viTien.js';
import { canNhacQua } from '../quaChaoMung.js';
import { layMenhGia } from './TheQua.jsx';
import { dungGia } from '../heThong.js';
import { tenDongThe, khoaDongThe, tenTheoCo } from '../giaHang.js';
import { soDon } from '../hoaDon.js';
import {
  laLoiCombo, KHOA_DON_GUI, banGhiGui, canGuiLai, chanBoiBanGhi, conChuaRo, cachTraDuoc, dungViCho, traBangTaiKhoan, chanDatGio, docBaoGia, laLoiNap, laLoiThe, maDonDaTra, docGuiDo, ghiGuiDo, guiDonAnToan, huyDon, khoaGui, taoKhoaGui, thanDatDon, viThieu,
} from '../datDon.js';
import { DAT_ONLINE } from '../noiDung/caiDat.js';
import { nd, ndDau, ndPhan } from '../noiDung/nd.js';
import { docDungVi, ghiDungVi } from '../luuMay.js';
import { dungBaoGia } from '../dungDatDon.js';
import Man, { DauManCon } from '../components/Man.jsx';
import PinSheet from '../components/PinSheet.jsx';
import PinBatBuoc from '../components/PinBatBuoc.jsx';
import HoiXoa, { HOI_HUY } from '../components/HoiXoa.jsx';
import { Ico, IcoVe, Med } from '../components/BieuTuong.jsx';
import { KhungLoi } from '../components/TrangTai.jsx';
import { bam } from '../components/bam.js';
import Chu from '../components/Chu.jsx';
import { TheHoiVienChung } from '../components/TheHoiVien.jsx';
import { BangTien } from './GioHang.jsx';
import KhoiGiao, { dungGiao, layHenMoGiao, nhoCaiDat } from '../components/KhoiGiao.jsx';
import { dinhDangKm, docCaiDat } from '../giaoHang.js';
import { dsChuaDung } from '../voucherGio.js';
import '../giaoDien/thanh_toan.css';
import '../giaoDien/vi_tien.css';
import '../giaoDien/voucher.css';

// Thanh toán theo demo (checkout), hợp đồng v9. Cách nhận: Lấy tại quầy (mặc định); Giao tận nơi (Ahamove, KH-MUA-2 — hợp đồng v23): GET /giao/cai-dat mỗi lần mở
// (mo false / POS cũ → ẩn; dang_nhan false → mờ + giờ nhận); khối "Giao đến" ở components/KhoiGiao.jsx; báo giá / đặt đơn chỉ khi báo phí còn hạn + đã xác nhận đúng mã.
// Cách trả: MỘT công tắc "Trừ từ số dư ví" (khuôn .notif-row + .switch của demo; ví 0đ → ẩn): tắt → QR cả đơn; bật + số dư ≥ tổng → vi;
// bật + 0 < số dư < tổng → vi_qr (số giữ / còn lại do POS trả). Dùng ví thì hỏi PIN (PinSheet). Mọi số tiền từ báo giá POS.
// Chống đơn thứ hai: một lần bấm = một khoá gửi (datDon.guiDonAnToan tự gửi lại CÙNG khoá + thân khi chưa rõ); lần gửi chưa rõ nhớ ở kh_don_gui
// (tải lại / tab khác vẫn chặn) tới khi "Gửi lại đúng đơn này" ra kết quả; KHOA_GUI_DA_DUNG → giữ bản ghi (da_dung), mời xem Lịch sử đơn / khách tự bỏ qua.
// Mở màn hỏi GET /don — có đơn chờ trả thì mời tiếp tục / huỷ trước.
const MA_PIN = ['PIN_SAI', 'PIN_DANG_KHOA'];      // bảng PIN hiện lời POS, khách nhập lại
const MA_NGOAI_GIO = ['NGOAI_GIO', 'QUA_GIO_NHAN_DON'];
const MA_MON = { HET_HANG: 'tt.monHetHang', MON_KHONG_BAN: 'tt.monKhongBan' }; // mã POS → khoá chữ nhãn món (danh mục nội dung)
const layDonDau = () => layDon(1);
const KHOA_LOI_APP = ['loi.GIA_DA_DOI', 'loi.GIA_DA_DOI_CU', 'loi.CHUA_MO', 'loi.CHUA_RO', 'loi.NGOAI_GIO', ...MA_LOI_DON_QUA.map((c) => `gc.loi.${c}`)]; // câu App tự viết (sửa được); câu khác là lời POS (🔒 tt.thongBao)
const khoaLoi = (s) => KHOA_LOI_APP.find((k) => nd(k) === s) || 'tt.thongBao';

// Thanh toán thẻ (/uudai/hang/thanhtoan, KH-THE-2 — bản thiết kế 14.11 Màn 3): prop `the` (dòng thẻ dựng từ đường dẫn; null = tham số sai) → CHÍNH màn này với "giỏ"
// MỘT dòng thẻ (không đọc / ghi kh_gio), không mã giảm, cách trả LUÔN QR (dungViCho — thẻ không trả bằng số dư), không nhận hàng / công tắc ví / PIN.
// Khoá gửi, tong_da_xem, kh_don_gui, chưa rõ / gửi lại đúng đơn, đơn chờ trả, trần lượt, C7 dùng chung với đơn đồ uống (không đường đặt đơn thứ hai).
// Thanh toán nạp (/uudai/vi/nap?goi=, KH-NAP-1 — bản thiết kế 16.11 Màn 4): prop `nap` (dòng nạp dựng từ đường dẫn; null = tham số sai) → CÙNG khuôn "một dòng" của thẻ:
// không giỏ, không mã giảm, cách trả LUÔN QR (dungViCho), giỏ chỉ nạp đặt mọi giờ (chanDatGio). Gói đối chiếu GET /goi-nap (gọi mới khi mở màn).
// Thanh toán thẻ quà (/uudai/thequa/mua?menh=, KH-QUA-1): prop `qua` → CÙNG khuôn của nạp (khối KhoiNap, chữ gc.tt.*): chỉ QR, không mã giảm / voucher / điểm / ví.
// Mệnh giá đối chiếu GET /gift-card — lấy MỚI mỗi lần mở màn (dungLayMoi, như gói nạp), không đọc kho chung cuaTheQua.
const KHONG_MA = { maGiam: '' };
const laSo = (x) => typeof x === 'number' && Number.isFinite(x);
export default function ThanhToan({ gio: gioCa, the, nap, qua, ds, maGiam, vouchers, vouchersGiao, lui, xong, moLichSu, moDon, veGio, veHang, veVi, veQua, danhDauMon, sauHuy, daTra, taiLaiMenu = () => {}, dsCombo = [] }) {
  const { dsHang } = dungGia();
  const cheDoThe = the !== undefined;
  const cheDoNap = nap !== undefined;
  const cheDoQua = qua !== undefined;
  const motDong = cheDoNap || cheDoQua; // một dòng nạp / thẻ quà: khối KhoiNap, chữ theo tiền tố `tt`
  const tt = cheDoQua ? 'gc' : 'nap';
  const gio = cheDoThe ? (the ? [the] : []) : cheDoNap ? (nap ? [nap] : []) : cheDoQua ? (qua ? [qua] : []) : gioCa;
  const toi = dungTai(layToi);
  // Giao tận nơi (KH-MUA-2): cài đặt quán gọi MỚI mỗi lần mở Thanh toán đồ uống (không thẻ / nạp); lỗi / POS cũ → mo false (chỉ nhận tại quầy).
  const [caiDat, datCaiDat] = useState(null);
  const taiCaiDat = () => layCaiDatGiao().then((r) => docCaiDat(r), () => docCaiDat(null)).then((c) => { nhoCaiDat(c); datCaiDat(c); });
  useEffect(() => { if (!cheDoThe && !motDong) taiCaiDat(); }, []);
  const [chonGiao, datChonGiao] = useState(layHenMoGiao); // "Tạo mã mới" của đơn giao → mở sẵn Giao tận nơi
  const giao = chonGiao && !!caiDat && caiDat.mo && caiDat.dangNhan;
  const [loiGio, datLoiGio] = useState(''); // lời NGOAI_GIO_GIAO của POS — trạng thái RIÊNG: chọn lại Giao chỉ xoá lời này, không đụng thongBao dùng chung
  const kg = dungGiao(toi.dl && toi.dl.khach, { veCaiDat: (e) => { datChonGiao(false); taiCaiDat(); datLoiGio(e.message); } });
  // MỘT hàm cho lỗi giao của báo giá / đặt đơn (báo phí tự gọi kg.nhanLoi). QUA_NHIEU_LAN của /gio/bao-gia, /don đi đường chung (đếm ngược nút đặt), không khoá nút Tính phí.
  const loiGiao = (e) => giao && e.code !== 'QUA_NHIEU_LAN' && kg.nhanLoi(e);
  // vouchers: CÙNG mảng Giỏ hàng gửi (App.jsx — KH-VC-2); đang chọn giao → mảng có cả voucher giảm phí giao (vouchersGiao).
  const tuy = cheDoThe || cheDoNap ? KHONG_MA : giao ? { maGiam, vouchers: vouchersGiao, giao: kg.than } : { maGiam, vouchers };
  const tuyGui = cheDoQua ? KHONG_MA : tuy; // thẻ quà: không mã giảm / voucher (phiếu mục 1)
  const dsDon = dungTai(layDonDau); // gọi MỚI mỗi lần mở (không kho chung): đơn chờ trả của tab / lần mở trước
  const gh = dungKho(khoGioHoatDong);
  // Công tắc nhớ lần trước (kh_dung_vi). Bật SẴN chỉ có tác dụng khi ví bật được: cachTra bên dưới tự về QR lúc /toi lỗi / đang tải / ví 0đ.
  const [congTac, datCongTac] = useState(docDungVi);
  const datDungVi = (bat) => { datCongTac(bat); ghiDungVi(bat); };
  const dungVi = dungViCho(gio, congTac); // đơn có thẻ hạng: không bao giờ dùng ví (QR) — công tắc nhớ giữ nguyên, không ghi đè
  const [moPin, datMoPin] = useState(null);   // { cu?: bản ghi gửi lại } khi cần PIN
  const [moDatPin, datMoDatPin] = useState(false);
  const [dang, datDang] = useState(false);
  const [guiLai, datGuiLai] = useState(false);
  const [thongBao, datThongBao] = useState('');
  const [chanPos, datChanPos] = useState('');
  const [monLoi, datMonLoi] = useState(false);
  const [canPin, datCanPin] = useState(false);
  const [hetLuc, datHetLuc] = useState(0);
  const [, ve] = useState(0);
  // Bản ghi lần gửi (kh_don_gui) đọc LẠI mỗi lần vẽ và khi tab khác ghi (sự kiện storage) — không tin bản chụp lúc mở màn (tab mở trước, ra-soát vòng 1).
  const guiDo = docGuiDo();
  // Gói nạp (GET /goi-nap gọi MỚI — Thanh toán không đọc kho chung): Thanh toán nạp, hoặc màn khác khi bản ghi "chưa rõ" là đơn nạp (hiện đúng tên gói). Chưa có → null.
  const khoGoi = dungLayMoi(layGoiNap, cheDoNap || (!!guiDo && Array.isArray(guiDo.than.mon) && guiDo.than.mon.some(laNap)));
  const dsGoi = khoGoi.dl ? goiNapDs(khoGoi.dl) : null;
  // Mệnh giá thẻ quà: Thanh toán thẻ quà, hoặc bản ghi "chưa rõ" là đơn thẻ quà (hiện đúng tên mệnh giá). Chưa có → null.
  // Cùng cách của gói nạp: GET /gift-card gọi MỚI (không đọc kho chung — "Người nhận được" phải là số POS lúc này).
  const mg = dungLayMoi(layMenhGia, cheDoQua || (!!guiDo && Array.isArray(guiDo.than.mon) && guiDo.than.mon.some(laQua)));
  const dsQua = mg.dl ? menhGiaDs(mg.dl) : null;
  // Khoá của bản ghi ĐÃ CÓ ĐƠN lúc mở màn (khách đã biết đơn đó). Bản ghi CHƯA RÕ không tính: tab khác gửi lại thành công → màn này phải báo "vừa đặt".
  const daThay = useRef(guiDo && guiDo.ma_don ? guiDo.khoa_gui : null);
  useEffect(() => {
    const nghe = (e) => { if (!e.key || e.key === KHOA_DON_GUI) ve((x) => x + 1); };
    window.addEventListener('storage', nghe);
    return () => window.removeEventListener('storage', nghe);
  }, []);
  const [dangHuy, datDangHuy] = useState(false);
  const [hoiHuy, datHoiHuy] = useState(false); // T-04: "Huỷ đơn đó" hỏi lại một lần (khuôn HoiXoa, như Theo dõi đơn)
  const gui = useRef(null);
  // KH-DONG-Y-2: lần gửi đang chạy { ghi, cu, daXoa }. POS trả CHUA_DONG_Y ở lần gửi ĐẦU của đơn MỚI = chắc chưa tạo → xoá bản ghi trong lúc khách đọc màn đồng ý
  // (tải lại / tắt App lúc đó không kẹt "chưa rõ"); đồng ý → ghi lại ĐÚNG bản ghi đó (cùng khoa_gui) ngay trước lần gửi lại — trừ khi trong lúc chờ đã có bản ghi KHÁC khoá
  // (cửa sổ khác vừa gửi / vừa đặt xong, kể cả đã có ma_don — soát vòng 2: không ghi đè, không gửi đơn thứ hai) → thôi gửi, KHÔNG báo lỗi đồng ý: màn vẽ lại theo luồng
  // chặn có sẵn (chanBoiBanGhi — "chưa rõ" hoặc "Bạn vừa đặt đơn … ở cửa sổ khác", tt.donKhac.*).
  // Gửi lại đúng đơn cũ (`cu`): GIỮ bản ghi (403 không chứng minh lần trước chưa tạo). Đồng ý xong mà bản ghi KHÔNG còn là lần gửi chưa rõ đó (cửa sổ khác đã gửi lại xong,
  // hoặc đã "Đặt thêm đơn mới" → bản ghi khoá khác) → thôi gửi như trên (KH-DONG-Y-2b: không ghi đè bản ghi của cửa sổ khác).
  const lanGui = useRef(null);
  const dongYDon = useRef({
    khiCho: () => { const l = lanGui.current; if (l && !l.cu && conChuaRo(docGuiDo(), l.ghi.khoa_gui)) { ghiGuiDo(null); l.daXoa = true; } },
    truocGuiLai: () => {
      const l = lanGui.current;
      if (l && l.cu && !conChuaRo(docGuiDo(), l.ghi.khoa_gui)) { l.biChan = true; return false; }
      if (!l || !l.daXoa) return true;
      const g = docGuiDo();
      if (g && g.khoa_gui !== l.ghi.khoa_gui) { l.biChan = true; return false; }
      ghiGuiDo(l.ghi); l.daXoa = false;
      return true;
    },
  });
  if (!gui.current) gui.current = khoaGui((than) => guiDonAnToan(than, { khiGuiLai: () => datGuiLai(true), dongY: dongYDon.current }));

  // QUA_NHIEU_LAN: đếm ngược thu_lai_sau_giay (đồng hồ máy chỉ đếm giây).
  const conGiay = hetLuc ? Math.max(0, Math.ceil((hetLuc - Date.now()) / 1000)) : 0;
  useEffect(() => {
    if (!conGiay) return undefined;
    const id = setInterval(() => ve((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, [conGiay > 0]);

  const coThe = duocThanhToan(gio, ds, dsHang, dsGoi, dsQua, dsCombo);
  // T-03: giỏ đồ uống có món / topping con_hang false trên menu (mở thẳng, tải lại, Back, menu vừa làm mới) → tên POS của món đó; khoá nút vẫn do `coThe`.
  const hetMon = cheDoThe || motDong ? '' : gio.map((d) => trangThaiDong(d, ds, null, null, null, dsCombo)).map((x) => (x.monHet ? (x.mon || x.combo) && (x.mon || x.combo).ten : (x.topHet || [])[0] && x.topHet[0].ten)).find(Boolean) || '';
  // tham số sai / hạng hoặc gói (thẻ, nạp) không còn bán: không báo giá, không đặt
  const coHetTen = cheDoThe || motDong ? '' : gio.map((d) => [d, trangThaiDong(d, ds, null, null, null, dsCombo)]).filter(([, x]) => x.coHet && !x.monHet).map(([d, x]) => tenTheoCo(x.mon, d.co))[0] || ''; // v55: dòng có cỡ quán không còn bán
  const khongBan = cheDoThe ? (!the || (Array.isArray(dsHang) && !coThe)) : cheDoNap ? (!nap || (!!dsGoi && !coThe)) : cheDoQua && (!qua || (!!dsQua && !coThe));
  const comboDoi = cheDoThe || motDong ? '' : gio.map((d) => trangThaiDong(d, ds, null, null, null, dsCombo)).filter((x) => x.chonLai).map((x) => x.combo.ten)[0] || ''; // v74: quán đổi món trong combo — combo còn bán, chỉ cần chọn lại món
  const { bg, bgCu, dangTinh, loi, loiMa, datBg } = dungBaoGia(gio, tuyGui, coThe && (!giao || !!kg.than)); // giao: chỉ báo giá khi có báo phí còn hạn + đã xác nhận
  const chuaDung = dsChuaDung(bg, tuyGui.vouchers, tuyGui.maGiam); // khối "Voucher chưa dùng được" (KH-VC-2; v51 theo vouchers_xet — KH-VOUCHER-3)
  useEffect(() => { if (loiMa) loiGiao({ code: loiMa, message: loi }); }, [loiMa, loi]); // BAO_PHI_* ở báo giá → bỏ báo phí, mời tính lại
  useEffect(() => { if (loiMa === 'CO_KHONG_BAN' || laLoiCombo(loiMa)) taiLaiMenu(); }, [loiMa]); // v55: cỡ không còn bán → lấy lại /menu (giỏ đánh dấu dòng cần chọn lại cỡ)
  const soDu = toi.dl && toi.dl.khach ? toi.dl.khach.so_du_vi : null;
  // KH-VI-2: đơn có thẻ hạng / nạp mà khách đang có Quà chào mừng → một dòng nhắc (POS chặn; App không đổi cách trả, không tính tiền).
  const nhacQua = canNhacQua(gio, toi.dl && toi.dl.khach);
  const duoc = cachTraDuoc(bg && bg.tong, soDu);
  const thieu = viThieu(bg && bg.tong, soDu);
  const cachTra = !dungVi ? 'qr' : duoc.vi ? 'vi' : duoc.viQr ? 'vi_qr' : 'qr';
  const chanGhi = !dang && chanBoiBanGhi(guiDo, daThay.current); // MỘT luật: chưa rõ, hoặc đơn vừa đặt ở tab / cửa sổ khác
  const chuaRo = chanGhi && !guiDo.ma_don;
  const donKhac = chanGhi && !chuaRo ? guiDo.ma_don : '';
  const nhanDon = (ma) => soDon(((dsDon.dl && dsDon.dl.data) || []).find((d) => d.ma === ma)?.so_hd, ma); // số đơn hiện cho khách; ma chỉ để gọi API
  const donCho = dsDon.dl && Array.isArray(dsDon.dl.data) ? dsDon.dl.data.find((d) => d.tien_trinh === 'cho_tra') : null;
  // C7: GET /don của màn này thấy đơn vừa gửi ĐÃ trả (tiền QR về khi khách đã rời Theo dõi đơn) → dọn giỏ bằng CÙNG hàm daTra; nút khoá NGAY lần vẽ này (`khoa`) tới khi dọn xong — không mua thẻ hai lần.
  const maXong = dsDon.dl ? maDonDaTra(guiDo, dsDon.dl.data) : '';
  useEffect(() => { if (maXong) daTra(maXong); }, [maXong]);
  const chan = chanDatGio(gh, gio) || chanPos; // giỏ chỉ thẻ đặt mọi giờ (v13)
  const khoa = !DAT_ONLINE || !!chan || !coThe || !bg || dang || dsDon.dangTai || chuaRo || !!donKhac || !!donCho || conGiay > 0 || monLoi || (giao && !kg.than) || (chonGiao && !cheDoThe && !cheDoNap && caiDat === null) || !!maXong;

  function xuLyLoi(e) {
    const dl = e.duLieu || {};
    if (loiGiao(e)) return;
    if (e.code === 'GIA_DA_DOI') { const b = docBaoGia(dl.bao_gia); if (b) datBg(b); datThongBao(nd('loi.GIA_DA_DOI')); return; }
    if (e.code === 'QUA_NHIEU_LAN') { datHetLuc(Date.now() + (Number(dl.thu_lai_sau_giay) || 60) * 1000); datThongBao(e.message); return; }
    if (MA_NGOAI_GIO.includes(e.code)) { datChanPos(e.message); return; }
    if (laLoiThe(e) || laLoiNap(e)) { datMonLoi(true); datThongBao(e.message); return; } // lời POS nguyên văn; nút phụ về Hạng thành viên / về Ví
    if (e.code === 'CO_KHONG_BAN' || laLoiCombo(e.code)) { datMonLoi(true); datThongBao(e.message); taiLaiMenu(); return; } // v55: lời của mã (ô Báo lỗi từ quầy / POS); về Giỏ chọn lại cỡ — không tự đổi cỡ, không tự đặt
    if (MA_MON[e.code]) {
      const m = ds.find((x) => x.ma === dl.ma) || ds.flatMap(toppingCua).find((x) => x.ma === dl.ma) || dsCombo.flatMap((c) => c.o.flatMap((o) => o.ds)).find((x) => x.ma === dl.ma); // HET_HANG có thể kèm mã TOPPING (v20)
      datMonLoi(true); datThongBao(m ? `${e.message} — ${m.ten}` : e.message);
      danhDauMon({ ma: dl.ma, chu: nd(MA_MON[e.code]) });
      if (gio.some(laCombo)) taiLaiMenu(); // món trong combo hết: menu mới cho biết ô nào còn món đổi, combo nào hết hẳn
      return;
    }
    // Thẻ quà: 3 mã P5 có câu riêng (dòng dưới); 4xx CÓ code KHÁC chưa xử lý ở trên = POS từ chối đơn quà: lời POS + khoá nút + nút "Về Thẻ quà tặng" (kế hoạch mục 5 ý 8).
    // Đặt SAU các mã đã biết (giá đổi, quá nhiều lần, ngoài giờ, món) và TRƯỚC PIN / ví (đơn quà chỉ QR — không mời đặt PIN).
    // P5: 3 mã riêng của dòng thẻ quà → câu danh mục ở MỌI chế độ (đơn quà chưa rõ có thể được gửi lại từ Thanh toán chế độ khác — soát bản 3 vòng 1).
    if (MA_LOI_DON_QUA.includes(e.code)) { datMonLoi(true); datThongBao(chuLoiQua(e.code, e.message)); return; }
    if (cheDoQua && e.status >= 400 && e.status < 500 && e.code) { datMonLoi(true); datThongBao(e.message); return; }
    if (e.code === 'CHUA_CO_PIN') datCanPin(true);
    if (e.code === 'CACH_KHONG_KHOP') toi.taiLai(); // số dư mới đủ → công tắc đang bật tự thành trả ví
    datThongBao(e.message);
  }

  // `cu` = bản ghi lần gửi chưa rõ: gửi lại ĐÚNG thân + khoá đó (PIN nhập lại, không nhớ).
  const guiDon = (pin, cu) => {
    // ĐIỂM GỬI: kiểm lại bản ghi ở đây (không chỉ ở nút) — bảng PIN mở sẵn mà tab khác vừa gửi / vừa đặt xong thì không gửi khoá mới.
    // Gửi lại (cu): chỉ khi bản ghi HIỆN TẠI vẫn đúng khoá đó và vẫn chưa rõ. Đơn mới: không bị bản ghi chặn và báo giá đang hiện còn đó.
    const g = docGuiDo();
    if (cu ? !conChuaRo(g, cu.khoa_gui) : chanBoiBanGhi(g, daThay.current) || !bg) { datMoPin(null); ve((x) => x + 1); return Promise.resolve(); }
    const than = cu ? { ...cu.than, ...(cu.cach_tra !== 'qr' ? { pin } : {}) } : thanDatDon(gio, tuyGui, { cachTra, pin, khoaGui: taoKhoaGui(), tongDaXem: bg.tong });
    const p = gui.current(than);
    if (!p) return Promise.resolve(); // đang gửi: bấm thêm không tạo đơn thứ hai
    const ghi = cu || { ...banGhiGui(than), ...(giao ? { chi_tiet: kg.o.chiTiet.trim() } : {}) }; // chi_tiet: ghi "địa chỉ đã giao" khi đơn giao xong
    ghiGuiDo(ghi); // TRƯỚC khi gửi: tải lại / tab khác giữa chừng vẫn thấy "chưa rõ"
    lanGui.current = { ghi, cu: !!cu, daXoa: false, biChan: false };
    datDang(true); datGuiLai(false); datThongBao(''); datCanPin(false);
    return p.then((don) => {
      ghiGuiDo({ ...ghi, ma_don: don.ma, giu_vi: don.giuVi, con_lai: don.conLai });
      datDang(false); datMoPin(null); if (giao) kg.boBaoPhi(); xong(don); // một báo phí chỉ dùng cho MỘT đơn (đặt đơn mới cần báo phí mới)
    }, (e) => {
      datDang(false); datGuiLai(false);
      if (lanGui.current && lanGui.current.ghi === ghi && lanGui.current.biChan) { datMoPin(null); ve((x) => x + 1); return; } // KH-DONG-Y-2: bản ghi khác đã có → luồng chặn sẵn có hiện
      if (e.code === 'KHONG_BIET') {
        // Khoá đã dùng: đơn có thể đã đặt trước đó → GIỮ bản ghi (chỉ khi vẫn là của lần gửi này), không mời gửi lại / đặt lại.
        if (e.goc === 'KHOA_GUI_DA_DUNG' && conChuaRo(docGuiDo(), ghi.khoa_gui)) ghiGuiDo({ ...ghi, da_dung: true });
        datMoPin(null); return;
      }
      // POS trả 4xx: chắc chưa tạo → xoá bản ghi. Trừ gửi lại (cu) mà sai PIN: GIỮ bản ghi để nhập lại PIN gửi ĐÚNG khoá + thân cũ.
      // Gửi lại (cu) bị trần lượt: không chứng minh đơn cũ chưa tạo (chuỗi trước đã chưa rõ) → GIỮ bản ghi, đếm ngược rồi gửi lại đúng khoá.
      if (cu && e.code === 'QUA_NHIEU_LAN') { datMoPin(null); xuLyLoi(e); return; }
      // Cờ DAT_ONLINE tắt: chưa gửi gì tới POS nhưng bản ghi là của lần "chưa rõ" TRƯỚC → GIỮ (không coi là "chưa tạo").
      if (cu && e.code === 'CHUA_MO') { datMoPin(null); datThongBao(e.message); return; }
      // v50 "Luật 4xx": CHUA_DONG_Y trả TRƯỚC khi xét khoa_gui → gửi lại đúng đơn cũ mà khách "Để sau" thì đơn cũ CÓ THỂ đã có → GIỮ bản ghi (đồng ý rồi gửi lại cùng khoá là nhận đúng đơn đó).
      if (cu && e.code === 'CHUA_DONG_Y') { datMoPin(null); datThongBao(e.message); return; }
      if (MA_PIN.includes(e.code)) { if (!cu && conChuaRo(docGuiDo(), ghi.khoa_gui)) ghiGuiDo(null); throw e; } // chỉ bản ghi CỦA lần gửi này (như nhánh chung)
      // Chỉ xoá bản ghi CỦA lần gửi này (KH-DONG-Y-2: có thể đã xoá lúc chờ đồng ý, cửa sổ khác đã ghi lần gửi của nó).
      if (conChuaRo(docGuiDo(), ghi.khoa_gui)) ghiGuiDo(null);
      datMoPin(null);
      // Gửi lại đơn CŨ mà giá đã đổi: báo giá POS kèm theo là của giỏ cũ → KHÔNG đè bảng tiền của giỏ đang xem.
      if (cu && e.code === 'GIA_DA_DOI') { datThongBao(nd('loi.GIA_DA_DOI_CU')); return; }
      xuLyLoi(e);
    });
  };
  const xacNhan = () => {
    if (khoa || (giao && !kg.kiemHan())) return; // báo phí hết hạn đúng lúc bấm → bỏ, bảo Tính phí lại
    if (cachTra === 'qr') guiDon(); else datMoPin({});
  };
  const guiLaiDungDon = () => { if (conGiay > 0) return; if (guiDo.cach_tra === 'qr') guiDon(undefined, guiDo); else datMoPin({ cu: guiDo }); };
  const boQua = () => { ghiGuiDo(null); ve((x) => x + 1); };
  const datThem = () => { daThay.current = guiDo.khoa_gui; ve((x) => x + 1); };
  const huyDonCho = () => {
    datHoiHuy(false); datDangHuy(true); datThongBao('');
    const xong = () => { datDangHuy(false); dsDon.taiLai(); };
    huyDon(donCho.ma).then(() => { sauHuy(); xong(); }, (e) => { datThongBao(e.message); xong(); });
  };
  const khongGuiLai = guiDo && (guiDo.quaHan || guiDo.da_dung || !canGuiLai(guiDo)); // POS không nhận lại khoá này / đơn giao đã tải lại trang (khối giao không lưu) → chỉ xem Lịch sử / bỏ qua
  const tenMon = (ma, co) => { const m = ds.find((x) => x.ma === ma) || dsCombo.find((x) => x.ma === ma); return m ? tenTheoCo(m, co) : ma; }; // v55: "Tên (L)" theo cỡ
  const goiCua = (m) => (dsGoi || []).find((g) => g.ma === m.ma_goi) || null;
  const quaCua = (m) => (dsQua || []).find((g) => String(g.ma) === String(m.ma_menh_gia)) || null;
  const tenTop = (maMon, ma) => (toppingCua(ds.find((x) => x.ma === maMon)).find((x) => x.ma === ma) || {}).ten || ma;
  const dongTop = (m) => (m.topping ? ` ${nd('gio.top', { ds: m.topping.map((t) => `${tenTop(m.ma, t.ma)} ×${t.so_phan}`).join(' · ') })}` : ''); // lần gửi chưa rõ: topping cùng dòng
  const dongMot = (m) => (laQua(m) ? ['gc', quaCua(m)] : laNap(m) ? ['nap', goiCua(m)] : null); // dòng nạp / thẻ quà: [tt, gói POS hoặc null]
  const tenGui = (m) => { const g = dongMot(m); return g ? (g[1] ? g[1].ten : nd(khoaTt(g[0], 'dong'))) : laThe(m) ? tenDongThe(m, dsHang) : laCombo(m) ? `${tenMon(m.ma)} ×${m.so_luong}: ${m.chon.map((x, i) => `${(timLuaChon(dsCombo.find((c) => c.ma === m.ma), i, x) || { ten: tenMon(x.ma) }).ten}${dongTop(x)}`).join(', ')}` : `${tenMon(m.ma, m.co)} ×${m.so_luong}${dongTop(m)}`; };
  const khoaTenGui = (m) => { const g = dongMot(m); return g ? khoaTt(g[0], g[1] ? 'pos' : 'dong') : laThe(m) ? khoaDongThe(m, dsHang) : 'tt.so'; };

  // Số dư quyết định cách trả CHỈ lấy từ /toi gọi SAU khi mở màn (KH-NHANH-1 F1); chờ thì công tắc khoá.
  const viBat = cachTra !== 'qr';
  const loiSoDu = !toi.dangTai && soDu === null; // /toi lỗi: bấm dòng để đọc lại, KHÔNG tự đặt cách trả
  const [kVi, bienVi] = toi.dangTai ? ['tt.vi.dangTai'] : loiSoDu ? ['tt.vi.loi'] : !viBat ? ['tt.vi.soDu', { gia: dinhDangGia(soDu) }]
    : cachTra === 'vi' ? ['tt.vi.du', { gia: dinhDangGia(soDu) }] : ['tt.vi.thieu', { gia: dinhDangGia(soDu), thieu: dinhDangGia(thieu) }];
  const dongVi = nd(kVi, bienVi);
  const batDuocVi = duoc.vi || duoc.viQr;
  const [kNut, bienNut] = !DAT_ONLINE ? ['loi.CHUA_MO'] : dang ? [guiLai ? 'tt.nut.guiLai' : 'tt.nut.dangGui'] : dsDon.dangTai ? ['tt.nut.kiemTra']
    : chuaRo || donKhac || donCho ? ['tt.nut.xuLyTruoc'] : conGiay ? ['tt.nut.thuLai', { giay: conGiay }] : !bg ? ['tt.nut.xacNhan']
      : cachTra === 'qr' ? [cheDoThe ? 'the.tt.nut' : motDong ? `${tt}.tt.nut` : 'tt.nut.qr', { tong: dinhDangGia(bg.tong) }] : cachTra === 'vi' ? ['tt.nut.vi', { tong: dinhDangGia(bg.tong) }] : ['tt.nut.viQr', { vi: dinhDangGia(soDu), qr: dinhDangGia(thieu) }];
  const [kGuiLai, bienGuiLai] = !DAT_ONLINE ? ['loi.CHUA_MO'] : conGiay ? ['tt.guiLai.cho', { giay: conGiay }] : ['tt.guiLai.nut'];
  // Khối cảnh báo / chờ: khuôn .nt-state của demo (biểu tượng + dòng đậm + dòng nhỏ).
  // kT / kP = khoá chữ của dòng đậm / dòng nhỏ (danh mục nội dung) để gắn data-nd.
  // Dòng nhỏ của nút Giao tận nơi (7a): ngoài giờ nhận giao → "Quán nhận giao {gio}" / tạm ngưng; đang nhận → bán kính POS.
  const kGiaoPhu = !caiDat || !caiDat.mo ? '' : !caiDat.dangNhan ? (caiDat.gioNhan ? 'gh.nhan.gio' : 'gh.nhan.ngung') : caiDat.kmToiDa ? 'gh.nhan.km' : 'gh.nhan.phu';
  const canhBao = (tieuDe, phu, kT, kP) => <div className="nt-state" role="alert"><Ico ten="warning" s={18} /><div {...(kT ? ndDau(kT) : {})}>{tieuDe}{phu && <small {...(kP ? ndDau(kP) : {})}>{phu}</small>}</div></div>;

  return (
    <Man id="checkout">
      <DauManCon tieuDe={nd('tt.tieuDe')} phu={cheDoThe ? <span {...ndDau('the.tt.phu')}>{nd('the.tt.phu')}</span> : motDong ? <span {...ndDau(`${tt}.tt.phu`)}>{nd(`${tt}.tt.phu`)}</span> : nd('tt.phu')} lui={lui} />
      {chuaRo && (
        <>
          {guiDo.da_dung ? canhBao(nd('tt.daDung.t'), '', 'tt.daDung.t')
            : guiDo.quaHan ? canhBao(nd('tt.quaHan.t'), nd('tt.quaHan.p'), 'tt.quaHan.t', 'tt.quaHan.p')
              : canhBao(nd('tt.chuaRo.t'), nd('tt.chuaRo.p'), 'tt.chuaRo.t', 'tt.chuaRo.p')}
          <div className="card bang-tien">
            {guiDo.than.mon.map((m, i) => <div className="summary-row" key={i}><span {...ndDau(khoaTenGui(m))}>{tenGui(m)}</span></div>)}
            {Number.isInteger(guiDo.than.tong_da_xem) && <div className="summary-row total"><Chu k="tt.tong" /><span {...ndDau('tt.so')}>{dinhDangGia(guiDo.than.tong_da_xem)}</span></div>}
          </div>
          {/* Quá 24 giờ / POS đã báo KHOA_GUI_DA_DUNG → không mời gửi lại, chỉ xem Lịch sử / bỏ qua (khách tự bấm mới xoá bản ghi). */}
          {/* 429 khi gửi lại: khoá nút tới hết đếm ngược (cùng luật nút đặt) — bấm sớm chỉ thêm lượt bị chặn. */}
          {!khongGuiLai && <button type="button" className={`checkout-btn${conGiay || !DAT_ONLINE ? ' btn-disabled' : ''}`} aria-disabled={conGiay > 0 || !DAT_ONLINE} onClick={guiLaiDungDon}><span {...ndDau(kGuiLai)}>{nd(kGuiLai, bienGuiLai)}</span><span>→</span></button>}
          <Chu k="tt.lichSu" as="button" type="button" className="ghost-btn" onClick={moLichSu} />
          {khongGuiLai && <Chu k="tt.boQua" as="button" type="button" className="ghost-btn" onClick={boQua} />}
        </>
      )}
      {!chuaRo && donKhac && (
        <>
          {canhBao(nd('tt.donKhac.t', { don: nhanDon(donKhac) }), nd('tt.donKhac.p'), 'tt.donKhac.t', 'tt.donKhac.p')}
          <button type="button" className="checkout-btn" onClick={() => moDon(donKhac)}><Chu k="tt.donKhac.xem" bien={{ don: nhanDon(donKhac) }} /><span>→</span></button>
          <Chu k="tt.donKhac.them" as="button" type="button" className="ghost-btn" onClick={datThem} />
        </>
      )}
      {!chuaRo && !donKhac && donCho && (
        <>
          {canhBao(nd('tt.donCho.t', { don: nhanDon(donCho.ma) }), nd('tt.donCho.p'), 'tt.donCho.t', 'tt.donCho.p')}
          <button type="button" className="checkout-btn" onClick={() => moDon(donCho.ma)}><Chu k="tt.donCho.tiep" bien={{ don: nhanDon(donCho.ma) }} /><span>→</span></button>
          <Chu k="tt.donCho.huy" as="button" type="button" className={`ghost-btn${dangHuy ? ' btn-disabled' : ''}`} aria-disabled={dangHuy} onClick={dangHuy ? undefined : () => datHoiHuy(true)} />
          {hoiHuy && !dangHuy && <HoiXoa khoa={HOI_HUY} tieu={nhanDon(donCho.ma)} xoa={huyDonCho} huy={() => datHoiHuy(false)} />}
        </>
      )}
      {cheDoNap ? <KhoiNap goi={nap && goiCua(nap)} bg={bg} loi={loi} khongBan={khongBan} loiGoi={khoGoi.loi} thuLai={khoGoi.tai} canhBao={canhBao} />
      : cheDoQua ? <KhoiNap tt="gc" goi={qua && quaCua(qua)} bg={bg} loi={loi && chuLoiQua(loiMa, loi)} khongBan={khongBan} loiGoi={mg.loi} thuLai={mg.tai} canhBao={canhBao} />
      : cheDoThe ? <KhoiThe the={the} dsHang={dsHang} bg={bg} khongBan={khongBan} canhBao={canhBao} /> : (
        <>
        <div className="sec-head" style={chuaRo || donKhac || donCho ? undefined : { marginTop: 0 }}><Chu k="tt.nhan.tieuDe" as="h2" /></div>
        <div className="mode-row">
          {caiDat && caiDat.mo && (
            <div className={`mode-opt gh-chon${giao ? ' active' : ''}${caiDat.dangNhan ? '' : ' btn-disabled'}`} aria-disabled={!caiDat.dangNhan} {...(caiDat.dangNhan ? bam(() => { datChonGiao(true); datLoiGio(''); }) : {})}>
              <div className="e"><Med ten="scooter" s={50} /></div><Chu k="tt.nhan.giao" as="b" /><Chu k={kGiaoPhu} bien={{ km: caiDat.kmToiDa, gio: caiDat.gioNhan }} />
            </div>
          )}
          <div className={`mode-opt${giao ? '' : ' active'}`} {...(caiDat && caiDat.mo ? bam(() => datChonGiao(false)) : {})}><div className="e"><Med ten="store" s={50} /></div><Chu k="tt.nhan.quay" as="b" /><Chu k="tt.nhan.quay.phu" /></div>
        </div>
        {giao ? <KhoiGiao g={kg} veQuay={() => { kg.sua(); datChonGiao(false); }} /> : (
          <div className="card the-quay">
            <div className="quay-ten"><Ico ten="store" s={16} lop="ico-mint" /> <Chu k="tt.quay.ten" /></div>
            <div className="quay-chu" {...ndDau('tt.quay.chu')}>{ndPhan('tt.quay.chu', { so: <b key="so" {...ndDau('tt.quay.so')}>{nd('tt.quay.so')}</b> })}</div>
          </div>
        )}

        {soDu !== 0 && (
          <>
            <div className="sec-head"><Chu k="tt.tra.tieuDe" as="h2" /></div>
            {/* CẢ dòng là chỗ bấm (ngón tay trên iPhone không trúng ô 42×24); .switch chỉ là hình. */}
            <div className={`notif-row the-vi${batDuocVi || loiSoDu ? '' : ' the-vi-khoa'}`} {...(loiSoDu ? bam(toi.taiLai) : batDuocVi ? bam(() => datDungVi(!congTac)) : {})}
              role={loiSoDu ? 'button' : 'switch'} aria-label={loiSoDu ? undefined : nd('tt.vi.nhan')} aria-checked={loiSoDu ? undefined : viBat} aria-disabled={loiSoDu ? undefined : !batDuocVi}>
              <div><Chu k="tt.vi.nhan" as="div" className="t" /><div className="s" {...ndDau(kVi)}>{dongVi}</div></div>
              <div className={`switch${viBat ? ' on' : ''}`} aria-hidden="true" />
            </div>
          </>
        )}
        </>
      )}

      {nhacQua && !khongBan && <Chu k="tt.qua.nhac" as="div" className="vt-luat" />}
      {/* VI-QUA-2: dòng thông tin "Trong đó trả bằng Quà chào mừng" TRONG bảng tiền, ngay DƯỚI Tổng cộng (không dấu −) — chỉ khi trả bằng tài khoản (vi / vi_qr); số lấy từ báo giá đã có, đổi cách trả không gọi lại. App không trừ, không đổi tổng. */}
      {!khongBan && !motDong && <BangTien bg={bg} loi={loi} bgCu={bgCu} dangTinh={dangTinh} tenMon={tenMon} hienQua={traBangTaiKhoan(dungVi, soDu)} phiChu={giao && kg.bp && kg.bp.km !== null ? nd('gh.tien.phi', { km: dinhDangKm(kg.bp.km) }) : ''} />}
      {!cheDoThe && !motDong && chuaDung.length > 0 && ( /* v51 (KH-VOUCHER-3): có vouchers_xet → mã đã gửi mà POS xét không dùng được, MỜ + ly_do; POS cũ → voucher_loi như trước */
        <div className="vc-chua"><Chu k="tt.vc.chua" as="div" className="vc-chua-t" />{chuaDung.map((x) => <div key={x.ma} className={x.xet ? 'vc-ly' : 'vc-loi'} {...ndDau('tt.vc.dong')}>{ndPhan('tt.vc.dong', { ma: x.ma, loi: <span key="loi" {...ndDau(x.xet ? 'gio.vc.lyDo' : 'gio.vc.loi')}>{x.loi}</span> })}</div>)}</div>
      )}
      {chan && canhBao(chan, '', khoaLoi(chan))}
      {hetMon && !monLoi && canhBao(nd('tt.hetMon', { mon: hetMon }), '', 'tt.hetMon')}
      {!hetMon && comboDoi && !monLoi && canhBao(nd('cb.tt.doiMon', { ten: comboDoi }), '', 'cb.tt.doiMon')}
      {!hetMon && coHetTen && !monLoi && canhBao(nd('tt.coHet', { mon: coHetTen }), '', 'tt.coHet')}
      {dang && guiLai && canhBao(nd('tt.mang.t'), nd('tt.mang.p'), 'tt.mang.t', 'tt.mang.p')}
      {thongBao && canhBao(thongBao, '', khoaLoi(thongBao))}
      {loiGio && canhBao(loiGio, '', 'tt.thongBao')}
      {giao && caiDat.chuKhongHoan && <div className="card gh-luu-y"><Chu k="gh.luuY" as="b" /><p {...ndDau('gh.pos')}>{caiDat.chuKhongHoan}</p></div>}
      {!khongBan && (
        <button type="button" className={`checkout-btn nut-dat${khoa ? ' btn-disabled' : ''}`} aria-disabled={khoa} onClick={xacNhan}>
          <span>{dang && <span className="cho-xoay trang" aria-hidden="true" />}<span {...ndDau(kNut)}>{nd(kNut, bienNut)}</span></span><span>→</span>
        </button>
      )}
      {cheDoNap ? (monLoi || khongBan || !!loi || !!khoGoi.loi) && <Chu k="nap.tt.veVi" as="button" type="button" className="ghost-btn" onClick={veVi} />
        : cheDoQua ? (monLoi || khongBan || !!loi || !!mg.loi) && <Chu k={khoaTt('gc', 've')} as="button" type="button" className="ghost-btn" onClick={veQua} />
        : cheDoThe ? (monLoi || khongBan || !!loi) && <Chu k="the.tt.veHang" as="button" type="button" className="ghost-btn" onClick={veHang} />
        : (monLoi || !!hetMon || !!coHetTen || !!comboDoi) && <Chu k="tt.veGio" as="button" type="button" className="ghost-btn" onClick={veGio} />}
      {canPin && <Chu k="tt.datPin" as="button" type="button" className="ghost-btn" onClick={() => datMoDatPin(true)} />}
      {moPin && <PinSheet gui={(pin) => guiDon(pin, moPin.cu)} dong={() => datMoPin(null)} />}
      {moDatPin && <PinSheet dong={() => { datMoDatPin(false); datCanPin(false); }} />}
      {cachTra !== 'qr' && <PinBatBuoc />}
    </Man>
  );
}

// Phần riêng của Thanh toán thẻ (Màn 3): thẻ tóm tắt (thẻ VỪA dùng chung .thv.mini.vua, KH-THE-3), dòng kích hoạt, MỘT cách trả QR (không đổi được), dòng khoá.
// KHÔNG tự tính "hạn tới" (POS cộng nối khi gia hạn — hạn mới hiện ở màn Chào mừng từ hoá đơn POS). Giá = tổng báo giá POS.
function KhoiThe({ the, dsHang, bg, khongBan, canhBao }) {
  if (khongBan) return canhBao(nd('the.tt.khongBan'), nd('the.tt.khongBan.p'), 'the.tt.khongBan', 'the.tt.khongBan.p');
  const { hang } = trangThaiDong(the, null, dsHang);
  const pos = ndDau('the.tt.pos');
  return (
    <>
      <div className="card the-tom">
        <TheHoiVienChung co="vua" hang={hang} />
        <div className="the-tom-chu">
          <b {...ndDau(hang ? 'the.tt.ten' : 'the.tt.chung')}>{hang ? nd('the.tt.ten', { hang: hang.ten }) : nd('the.tt.chung')}</b>
          <span {...ndDau('the.tt.thang')}>{nd('the.tt.thang', { so: the.so_thang })}</span>
        </div>
        {bg && <span className="the-tom-gia" {...pos}>{dinhDangGia(bg.tong)}</span>}
      </div>
      {hang && laSo(hang.phan_tram) && <div className="nt-state on the-kich"><IcoVe ten="bolt" s={18} /><div {...ndDau('the.tt.kichHoat')}>{nd('the.tt.kichHoat', { phanTram: hang.phan_tram })}</div></div>}
      <div className="sec-head"><Chu k="the.tt.tra" as="h2" /></div>
      <div className="tt-qr" aria-checked="true" role="radio" aria-disabled="true">
        <span className="tt-qr-ic"><Ico ten="qr" s={20} /></span>
        <div><Chu k="the.tt.qr" as="b" /><Chu k="the.tt.qr.phu" as="small" /></div>
        <Ico ten="check" s={22} lop="tt-qr-v" />
      </div>
      <div className="the-khoa"><Ico ten="card" s={16} /><Chu k="the.tt.khongVi" /></div>
    </>
  );
}

// Phần riêng của Thanh toán nạp (Màn 4): thẻ tóm tắt (ô biểu tượng ví, tên gói POS, "Vào ví …", giá = tổng báo giá), dòng xanh, MỘT cách trả QR (không đổi được),
// dòng khoá, bảng tiền RIÊNG của nạp (Tiền nạp / Tổng cộng / Vào ví sau khi trả). Mọi số từ POS (/goi-nap, báo giá).
// Thẻ quà (tt="gc"): cùng khối, chữ gc.tt.*, biểu tượng quà; "Người nhận được" = vao_tk POS.
/** Lấy MỚI mỗi lần mở (khi `can`): { dl, loi, tai } — dl null tới khi có. Thanh toán không đọc kho chung (số trên màn = số POS lúc này). */
function dungLayMoi(lay, can) {
  const [s, dat] = useState({ dl: null, loi: '' });
  const tai = () => { dat((x) => ({ ...x, loi: '' })); lay().then((dl) => dat({ dl, loi: '' }), (e) => dat({ dl: null, loi: e.message })); };
  useEffect(() => { if (can) tai(); }, [can]);
  return { ...s, tai };
}
// P5: mã lỗi riêng của dòng thẻ quà (báo giá / đặt đơn) → câu sửa được ở /admin; mã khác → lời POS nguyên văn.
const chuLoiQua = (ma, chu) => (MA_LOI_DON_QUA.includes(ma) ? nd(`gc.loi.${ma}`) : chu);
const khoaTt = (tt, ...x) => [tt, 'tt', ...x].join('.'); // khoá chữ của khối nạp / thẻ quà (tt = 'nap' | 'gc')
function KhoiNap({ tt = 'nap', goi, bg, loi, khongBan, loiGoi, thuLai, canhBao }) {
  const k = (...x) => khoaTt(tt, ...x);
  if (khongBan) return canhBao(nd(k('khongBan')), nd(k('khongBan.p')), k('khongBan'), k('khongBan.p'));
  if (!goi) return loiGoi ? <KhungLoi loi={loiGoi} thuLai={thuLai} /> : <div className="khung-tai" aria-busy="true" />;
  const pos = ndDau(k('pos'));
  return (
    <>
      <div className="card the-tom">
        {tt === 'gc' ? <span className="vt-nap-ic"><Med ten="gift" s={30} /></span> : <span className="vt-nap-ic"><IcoVe ten="wallet" s={24} /></span>}
        <div className="the-tom-chu"><b {...pos}>{goi.ten}</b><span {...ndDau(k('vao'))}>{nd(k('vao'), { vao: dinhDangGia(goi.vao) })}</span></div>
        {bg && <span className="the-tom-gia" {...pos}>{dinhDangGia(bg.tong)}</span>}
      </div>
      <div className="nt-state on the-kich"><Ico ten="check" s={18} /><Chu k={k('ngay')} as="div" /></div>
      <div className="sec-head"><Chu k={k('tra')} as="h2" /></div>
      <div className="tt-qr" aria-checked="true" role="radio" aria-disabled="true">
        <span className="tt-qr-ic"><Ico ten="qr" s={20} /></span>
        <div><Chu k={k('qr')} as="b" /><Chu k={k('qr', 'phu')} as="small" /></div>
        <Ico ten="check" s={22} lop="tt-qr-v" />
      </div>
      <div className="the-khoa"><Ico ten="card" s={16} /><Chu k={k('khoa')} /></div>
      <div className="card bang-tien">
        {loi && <div className="nt-state" role="alert"><Ico ten="warning" s={16} /><div {...ndDau(khoaLoi(loi))}>{loi}</div></div>}
        {bg ? (
          <>
            {bg.tamTinh !== null && <div className="summary-row"><Chu k={k('tienNap')} /><span {...pos}>{dinhDangGia(bg.tamTinh)}</span></div>}
            <div className="summary-row total"><Chu k={k('tong')} /><span {...pos}>{dinhDangGia(bg.tong)}</span></div>
            <div className="summary-row vt-vao-vi"><Chu k={k('vaoSau')} /><span {...pos}>{dinhDangGia(goi.vao)}</span></div>
          </>
        ) : !loi && <div className="summary-row"><Chu k={k('chuaTong')} /></div>}
      </div>
    </>
  );
}
