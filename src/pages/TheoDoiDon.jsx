import { useEffect, useRef, useState } from 'react';
import { layToi, layVi } from '../api.js';
import { dungTai } from '../dungTai.js';
import { dongNapCuaDon } from '../viTien.js';
import { dinhDangGia, dinhDangNgay } from '../dinhDang.js';
import { nd, ndAnh, ndDau, ndHien, ndPhan } from '../noiDung/nd.js';
import Chu from '../components/Chu.jsx';
import DonHuy from '../components/DonHuy.jsx';
import HoiXoa, { HOI_HUY } from '../components/HoiXoa.jsx';
import PinBatBuoc from '../components/PinBatBuoc.jsx';
import { bayGio, mocTuChuoi } from '../bayGio.js';
import { banGhiCuaDon, buocTienTrinh, conLaiQR, daThanhToan, hangCuaDon, hanMoiThe, hetHanTuChu, huyDon, laDonChiNap, laDonChiQua, laDonChiThe, theCuaBanGhi, xongChua } from '../datDon.js';
import { dungGia } from '../heThong.js';
import { dungTheoDoi } from '../dungDatDon.js';
import { tachBieuTuong } from '../quangCao.js';
import { docHoaDon, soDon } from '../hoaDon.js';
import { LIEN_HE } from '../noiDung/lienHe.js';
import Man, { DauManCon } from '../components/Man.jsx';
import { KhungLoi } from '../components/TrangTai.jsx';
import { Ico, IcoVe, Med } from '../components/BieuTuong.jsx';
import HoaDonKhach, { DongTopping } from '../components/HoaDonKhach.jsx';
import { MonTrongCombo, monTuThanhPhan } from '../components/ComboO.jsx';
import TheQR from '../components/TheQR.jsx';
import { TheGiao } from '../components/KhoiGiao.jsx';
import { TheMoiThongBao } from '../components/ThongBaoDon.jsx';
import { moiKhiVui } from '../danhGiaApp.js';
import { ghiDiaChiDaGiao, ketThucGiao } from '../giaoHang.js';
import { TheHoiVienChung, TheHoiVienToi } from '../components/TheHoiVien.jsx';
import '../giaoDien/the_hang.css';
import '../giaoDien/vi_tien.css';

// Theo dõi đơn theo demo (tracking), đường dẫn /don/<ma>. Đơn chờ trả: QR lấy từ GET /don/:ma (tải lại / máy khác vẫn thấy), đếm ngược tới het_han
// theo "bây giờ" của POS, hỏi trạng thái mỗi 3 giây; hết hạn → "Tạo mã mới" / "Huỷ đơn". Số giữ ví / QR còn lại: `cach_tra`, `giu_vi`, `con_lai` của
// GET /don/:ma (v7 — tải lại / máy khác vẫn đúng; đơn quầy null → không dòng ví); POS chưa trả các trường đó → bản ghi lần gửi trên máy này (kh_don_gui),
// không có thì ẩn dòng ví và số cạnh QR (không hiện tổng sai cho đơn ví + QR). App không tự tính số nào.
// Đã trả: số đơn to để đọc cho nhân viên + các bước tien_trinh, hỏi lại mỗi 10 giây tới khi xong.
// Đơn giao tận nơi (KH-MUA-2, `giao` khác null): thẻ giao (TheGiao — tài xế, Gọi tài xế; KHÔNG bản đồ) thay ô số đơn, các bước theo giao.trang_thai, hỏi lại 20 giây.
const dongHo = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function TraQR({ qr, soTra, soHd, taoMaMoi, dang }) {
  const [, ve] = useState(0);
  useEffect(() => { const id = setInterval(() => ve((x) => x + 1), 1000); return () => clearInterval(id); }, []);
  const con = conLaiQR(qr.hetHan, bayGio());
  if (con === 0) {
    return (
      <>
        <div className="nt-state" role="alert"><Ico ten="warning" s={16} /><Chu k="td.qr.hetHan" as="div" /></div>
        <button type="button" className={`checkout-btn${dang ? ' btn-disabled' : ''}`} onClick={dang ? undefined : taoMaMoi}><Chu k="td.qr.taoMoi" /><span>→</span></button>
      </>
    );
  }
  return (
    <>
      <TheQR chuoi={qr.chuoi} soTien={soTra} soHd={soHd} />
      <div className="care-disclaimer qr-chu" {...ndDau('td.qr.quet')}>{nd('td.qr.quet')}{soTra !== null && <> <b {...ndDau('td.tien')}>{dinhDangGia(soTra)}</b></>}{con !== null && <><span {...ndDau('td.qr.con')}>{` · ${nd('td.qr.con')} `}</span><b {...ndDau('td.so')}>{dongHo(con)}</b></>}</div>
    </>
  );
}

function CacBuoc({ tt, chiThe, chiNap, chiQua, phanTram, giao }) {
  const { ds, hien, xongBuocHien } = buocTienTrinh(tt, { chiThe, chiNap, chiQua, phanTram, giao });
  return ds.map((b, i) => {
    const xongBuoc = i < hien || (i === hien && xongBuocHien);
    const lop = xongBuoc ? 'done' : i === hien ? 'cur' : '';
    return (
      <div className={`tl-step ${lop}`} key={b.ma}>
        <div className="tl-cot"><div className="tl-dot">{!xongBuoc && (b.ic === 'bolt' || b.ic === 'wallet') ? <IcoVe ten={b.ic} s={12} /> : <Ico ten={xongBuoc ? 'check' : b.ic} s={12} />}</div>{i < ds.length - 1 && <div className="tl-line" />}</div>
        <div className={`tl-chu${i < ds.length - 1 ? ' giua' : ''}`}><div className="t" {...ndDau(b.kt)}>{b.t}</div>{b.s && <div className="s" {...ndDau(b.ks)}>{b.s}</div>}</div>
      </div>
    );
  });
}

// Đơn CHỈ thẻ hạng đã trả (POS đi thẳng cho_tra → xong, quầy không pha) → màn "Chào mừng hội viên" (bản thiết kế 14.11 Màn 4, KH-THE-2 D1; thẻ LỚN KH-THE-3) thay số đơn /
// các bước / danh sách món (hoá đơn vẫn xem ở Lịch sử đơn). Hạng: dòng thẻ của bản ghi lần gửi tra /hang (không chờ /toi), không có thì hạng hiện tại của khách; không biết → câu chung,
// không %. Thẻ lớn lấy tên + SĐT của /toi (TheHoiVienToi). Hạn trên thẻ = ngày đọc từ `ghi_chu` POS ("Hạn mới: dd/mm/yyyy"; App không tự tính); đọc không được → thẻ bỏ dòng hạn, hiện NGUYÊN chữ POS dưới thẻ.
// "Về giỏ · N món" chỉ khi giỏ còn đồ uống.
function ChaoMung({ don, hang, soMonGio, veGio, moMenu }) {
  const han = hanMoiThe(don), pos = ndDau('the.cm.pos'), hetHan = hetHanTuChu(han);
  return (
    <>
      <div className="cm-dau">
        <TheHoiVienToi hang={hang} het_han={hetHan} tang={!!hang && hang.chi_cap === true} chieu thay={hetHan !== undefined && han && <div className="cm-han" {...pos}>{han}</div>} />
        {han && hetHan === undefined && <div className="cm-han" {...pos}>{han}</div>}
        <h2 {...ndDau(hang ? 'the.cm.t' : 'the.cm.chung')}>{hang ? nd('the.cm.t', { hang: hang.ten }) : nd('the.cm.chung')}</h2>
        {hang && typeof hang.phan_tram === 'number' && <p {...ndDau('the.cm.p')}>{nd('the.cm.p', { phanTram: hang.phan_tram })}</p>}
        {don.tong !== null ? <span className="cm-don" {...ndDau('the.cm.don')}>{nd('the.cm.don', { so: soDon(don.soHd, don.ma), tong: dinhDangGia(don.tong) })}</span> : <span className="cm-don" {...ndDau('the.cm.donSo')}>{nd('the.cm.donSo', { so: soDon(don.soHd, don.ma) })}</span>}
      </div>
      <Chu k="the.cm.nut" as="button" type="button" className="checkout-btn cm-nut" onClick={moMenu} />
      {soMonGio > 0 && <><button type="button" className="ghost-btn cm-gio" onClick={veGio} {...ndDau('the.cm.veGio')}>{nd('the.cm.veGio', { so: soMonGio })}</button><Chu k="the.cm.nho" as="div" className="cm-nho" /></>}
    </>
  );
}

const layViDau = () => layVi(1);
const viNap = (dl) => (dl && dl.khach ? dl.khach.so_du_vi : null);

// Đơn CHỈ nạp đã trả (v17: tiền về đủ → `xong` ngay) → màn "Đã nạp" (bản thiết kế 16.11 Màn 5, khuôn Chào mừng). Số đã nạp + thưởng = dòng `nap` của ĐÚNG đơn này trong
// GET /vi (đọc khi mở màn); không thấy → tiêu đề chung, không số. Số dư mới = `so_du_vi` của GET /toi gọi MỚI khi màn mở (không đọc kho chung — có thể là số cũ).
// `hien` (khối hien.nap.dn) chỉ ẩn phần chữ chúc mừng; bảng PIN bắt buộc luôn đứng riêng — bản nội dung mới đổi khối khi bảng đang mở không được gỡ nó.
function DaNap({ don, moMenu, moVi, hien }) {
  const toiMoi = viNap(dungTai(layToi).dl);
  const dong = dongNapCuaDon(dungTai(layViDau).dl, don.ma);
  const pos = ndDau('nap.dn.pos');
  const so = dong && dinhDangGia(dong.soTien);
  return (
    <>
      {hien && <>
      <div className="cm-dau">
        {typeof toiMoi === 'number' && (
          <div className="vt-hero vt-moi">
            <Chu k="nap.dn.soDu" as="div" className="lbl" />
            <div className="amt" {...pos}>{dinhDangGia(toiMoi)}</div>
            {so && <span className="vt-cong-nhan" {...ndDau('nap.dn.vua')}>{nd('nap.dn.vua', { so })}</span>}
          </div>
        )}
        <h2 {...ndDau(so ? 'nap.dn.t' : 'nap.dn.chung')}>{so ? nd('nap.dn.t', { so }) : nd('nap.dn.chung')}</h2>
        {dong && dong.thuong > 0 ? <p {...ndDau('nap.dn.p')}>{nd('nap.dn.p', { thuong: dinhDangGia(dong.thuong) })}</p> : <Chu k="nap.dn.pKhong" as="p" />}
        {don.tong !== null ? <span className="cm-don" {...ndDau('nap.dn.don')}>{nd('nap.dn.don', { so: soDon(don.soHd, don.ma), tong: dinhDangGia(don.tong) })}</span> : <span className="cm-don" {...ndDau('nap.dn.donSo')}>{nd('nap.dn.donSo', { so: soDon(don.soHd, don.ma) })}</span>}
      </div>
      <Chu k="nap.dn.nut" as="button" type="button" className="checkout-btn cm-nut" onClick={moMenu} />
      <Chu k="nap.dn.xemVi" as="button" type="button" className="ghost-btn cm-gio" onClick={moVi} />
      </>}
      <PinBatBuoc sauNap so={so} />
    </>
  );
}

// Dòng thẻ ở "Chi tiết đơn": thẻ NHỎ đúng mẫu của hạng thay ô hộp. Tên chữ App "Thẻ hội viên {hạng}" + "{so} tháng" khi biết hạng (bản ghi lần gửi); không biết → `ten` POS bỏ biểu tượng đầu dòng.
function DongThe({ m, hang, soThang }) {
  const ten = hang ? nd('the.td.dong', { hang: hang.ten }) : tachBieuTuong(m.ten).chu;
  return (
    <div className="cart-item the-dong">
      <TheHoiVienChung co="nho" hang={{ ten: hang ? hang.ten : m.ten }} />
      <div className="cart-info" {...ndDau('td.tien')}>
        <div className="cart-name" {...ndDau(hang ? 'the.td.dong' : 'the.td.pos')}>{ten}</div>
        {hang && soThang > 0 && <div className="cart-opt" {...ndDau('the.td.dongThang')}>{nd('the.td.dongThang', { so: soThang })}</div>}
        <div className="cart-price">{dinhDangGia(m.thanh_tien)}</div>
      </div>
    </div>
  );
}

export default function TheoDoiDon({ ma, lui, daTra, daHuy, veThanhToan, soMonGio = 0, veGio, moMenu, moVi, moTheQua }) {
  const { don, loi, taiLai } = dungTheoDoi(ma);
  const { dsHang } = dungGia();
  const [loiHuy, datLoiHuy] = useState('');
  const [dangHuy, datDangHuy] = useState(false);
  // T-04: "Huỷ đơn" hỏi lại một lần — nút gốc giữ chỗ, khung hỏi ngay dưới (chạm đúp không trúng nút "Huỷ"); bấm "Huỷ" là khung tắt + nút khoá (dangHuy) → không gọi hai lần.
  const [hoiHuy, datHoiHuy] = useState(false);
  const tt = don ? don.tienTrinh : '';
  const choTra = tt === 'cho_tra';
  // Cách trả + số ví đã giữ: POS trước (v7), không có trường thì bản ghi trên máy; đơn quầy (cach_tra null) → null.
  const tra = don && don.cachTra !== undefined ? (don.cachTra && { cach_tra: don.cachTra, giu_vi: don.giuVi, con_lai: don.conLai }) : banGhiCuaDon(ma);
  const viQr = !!tra && tra.cach_tra === 'vi_qr' && tra.giu_vi > 0;
  // Số cạnh QR: QR cả đơn → tổng; ví + QR → phần còn lại POS trả; không biết → ẩn.
  const soTra = !tra ? null : tra.cach_tra === 'qr' ? (don && don.tong) : Number.isFinite(tra.con_lai) ? tra.con_lai : null;
  useEffect(() => {
    if (daThanhToan(tt)) daTra(ma);
    if (tt === 'da_huy') daHuy();
  }, [tt]);
  const giao = don && don.giao;
  const gtt = giao ? giao.trangThai : '';
  // Đơn giao xong (lần đầu thấy da_giao) → nhớ địa chỉ + chi tiết đã gửi (bản ghi lần gửi của ĐÚNG đơn này trên máy) để lần sau chọn lại (5a).
  // Mời đánh giá App (KH-TB-IOS): đơn hoàn thành của khách (không phải đơn chỉ nạp / chỉ thẻ) — danhGiaApp.js tự lo App iPhone / công tắc /admin / 120 ngày.
  // Chỉ lúc đơn CHUYỂN sang hoàn thành khi khách đang xem (không mời khi mở lại đơn cũ đã xong).
  const ttTruoc = useRef('');
  useEffect(() => {
    const truoc = ttTruoc.current; ttTruoc.current = tt;
    if (tt === 'xong' && truoc && truoc !== 'xong' && truoc !== 'da_huy' && don && !laDonChiNap(don) && !laDonChiThe(don)) moiKhiVui(mocTuChuoi(bayGio()));
  }, [tt]);
  useEffect(() => { if (gtt === 'da_giao') ghiDiaChiDaGiao({ diaChi: giao.diaChi, chiTiet: (banGhiCuaDon(ma) || {}).chi_tiet, ma }); }, [gtt]);
  // "Tạo mã mới" = huỷ đơn chờ trả rồi về Thanh toán — CHỈ khi huỷ thành công (POS từ chối, vd đơn vừa được trả → hiện lời POS, hỏi lại trạng thái).
  const taoMoi = () => {
    datDangHuy(true); datLoiHuy('');
    huyDon(ma).then(() => { daHuy(); veThanhToan(!!(don && don.giao)); }, (e) => { datDangHuy(false); datLoiHuy(e.message); taiLai(); });
  };
  const huy = () => {
    datHoiHuy(false); datDangHuy(true); datLoiHuy('');
    const xong = () => { datDangHuy(false); taiLai(); };
    huyDon(ma).then(xong, (e) => { datLoiHuy(e.message); xong(); });
  };
  const banGhi = banGhiCuaDon(ma), hangDon = hangCuaDon(banGhi, dsHang), theDon = theCuaBanGhi(banGhi);
  const phanTramThe = hangDon && typeof hangDon.phan_tram === 'number' ? hangDon.phan_tram : null; // mức giảm của hạng đang mua (bản ghi lần gửi); không biết → bỏ câu nói mức giảm
  const theXong = !!don && tt === 'xong' && laDonChiThe(don); // đơn chỉ thẻ đã trả: không bước pha chế / số đơn ra quầy (KH-THE-1 D2)
  const chaoMung = theXong && ndHien('hien.the.cm'); // tắt khối → chỉ ẩn màn chúc mừng, còn hoá đơn POS (có hạn mới)
  const chiNap = !!don && laDonChiNap(don); // đơn chỉ nạp: 2 bước, không pha chế / ra quầy / số đơn ra quầy (KH-NAP-1)
  const napXong = chiNap && tt === 'xong';
  const daNap = napXong && ndHien('hien.nap.dn');
  const chiQua = !!don && laDonChiQua(don); // đơn chỉ thẻ quà (KH-QUA-1): 2 bước như nạp; xong → nút xem Thẻ đã mua (mã thẻ ở đó)
  const motDong = chiNap || chiQua;
  const donApp = !!don && (!don.kenh || don.kenh === 'app'); // v12: thẻ mời bật thông báo chỉ cho đơn đặt từ App (đơn quầy `quay` không có tin "sẵn sàng")
  return (
    <Man id="tracking">
      <DauManCon tieuDe={don ? nd('td.tieuDe', { so: soDon(don.soHd, don.ma) }) : nd('td.tieuDe.cho')} phu={don && dinhDangNgay(don.ngay) ? nd('td.phu', { ngay: dinhDangNgay(don.ngay) }) : ''} lui={lui} />
      {!don && (loi ? <KhungLoi loi={loi} thuLai={taiLai} /> : <div className="khung-tai" aria-busy="true" />)}
      {don && (
        <>
          {tt === 'da_huy' && <DonHuy lyDo={don.lyDoHuy} hoan={don.hoanVaoTaiKhoan} moVi={moVi} />}
          {choTra && don.qr && <TraQR qr={don.qr} soTra={soTra} soHd={don.soHd} taoMaMoi={taoMoi} dang={dangHuy} />}
          {giao && <TheGiao giao={giao} />}
          {choTra && viQr && <div className="care-disclaimer qr-chu qr-vi" {...ndDau('td.vi.giu')}>{ndPhan('td.vi.giu', { giu: <b key="giu" {...ndDau('td.tien')}>{dinhDangGia(tra.giu_vi)}</b>, qr: <b key="qr" {...ndDau('td.tien')}>{dinhDangGia(tra.con_lai)}</b> })}</div>}
          {(don.cauTienVe || don.tienVeChoDoiSoat) && <div className="nt-state" role="alert"><Ico ten="warning" s={16} /><div {...ndDau(don.cauTienVe ? 'td.cauTienVe' : 'td.tienVe')}>{don.cauTienVe || nd('td.tienVe')}</div></div>}
          {chaoMung && <ChaoMung don={don} hang={hangDon} soMonGio={soMonGio} veGio={veGio} moMenu={moMenu} />}
          {napXong && <DaNap don={don} moMenu={moMenu} moVi={moVi} hien={daNap} />}
          {!theXong && !motDong && !giao && tt && !choTra && tt !== 'da_huy' && <div className="pick-num"><Chu k="td.soDon" as="div" className="pick-chu" /><div className="n" {...ndDau('td.so')}>{soDon(don.soHd, don.ma)}</div></div>}
          {tt === 'xong' && !theXong && !motDong && !giao && <div className="nt-state on" role="status"><Ico ten="check" s={18} /><Chu k="td.xong" as="div" /></div>}
          {(tt === 'da_tra' || tt === 'dang_lam') && !motDong && !giao && <Chu k="td.giuApp" as="div" className="care-disclaimer qr-chu" />}
          {(tt === 'da_tra' || tt === 'dang_lam') && !motDong && !giao && donApp && <TheMoiThongBao cau={tt === 'da_tra' ? 'datXong' : 'dangLam'} />}
          {!theXong && !napXong && <div className="card the-buoc"><CacBuoc tt={tt} chiThe={laDonChiThe(don)} chiNap={chiNap} chiQua={chiQua} phanTram={phanTramThe} giao={gtt} /></div>}
          {chiQua && tt === 'xong' && <Chu k="gc.td.xem" as="button" type="button" className="checkout-btn giua" onClick={moTheQua} />}
          {chaoMung || daNap ? null : docHoaDon(don).length > 0 ? <div className="order-card"><HoaDonKhach don={don} /></div> : <>
            {don.mon.length > 0 && <div className="sec-head" style={{ marginTop: 0 }}><Chu k="td.chiTiet" as="h2" /></div>}
            {don.mon.map((m, i) => m.loai === 'the' ? <DongThe key={i} m={m} hang={hangDon} soThang={theDon && theDon.so_thang} /> : m.loai === 'nap' || m.loai === 'gift' ? (
              <div className="cart-item" key={i}>
                <div className="cart-thumb vt-thumb">{m.loai === 'gift' ? <Med ten="gift" s={34} /> : <IcoVe ten="wallet" s={28} />}</div>
                <div className="cart-info" {...ndDau(m.loai === 'gift' ? 'gc.td.pos' : 'nap.dn.pos')}><div className="cart-name">{tachBieuTuong(m.ten).chu}</div><div className="cart-price">{dinhDangGia(m.thanh_tien)}</div></div>
              </div>
            ) : (
              <div className="cart-item" key={i}>
                <div className="cart-thumb"><Ico ten="package" s={28} /></div>
                <div className="cart-info" {...ndDau('td.tien')}><div className="cart-name">{m.ten} ×{m.so_luong}</div>{m.ghi_chu && <div className="cart-opt">“{m.ghi_chu}”</div>}<div className="cart-price">{dinhDangGia(m.thanh_tien)}</div>{m.thanhPhan ? <MonTrongCombo ds={monTuThanhPhan(m.thanhPhan)} /> : <DongTopping ds={m.topping} />}</div>
              </div>
            ))}
            {giao && giao.phi !== null && <div className="card the-tong"><div className="summary-row"><Chu k="gh.td.phi" /><span {...ndDau('td.tien')}>{dinhDangGia(giao.phi)}</span></div></div>}
            {don.giam > 0 && <div className="card the-tong"><div className="summary-row discount"><Chu k="td.giam" /><span {...ndDau('td.tien')}>−{dinhDangGia(don.giam)}</span></div></div>}
            {don.tong !== null && <div className="card the-tong"><div className="summary-row total"><Chu k="td.tong" /><span {...ndDau('td.tien')}>{dinhDangGia(don.tong)}</span></div></div>}
          </>}
          {don.traQua > 0 && ndHien('hien.don.qua') && <div className="card the-tong"><div className="summary-row"><Chu k="vt.qua.daTra" /><span {...ndDau('td.tien')}>{dinhDangGia(don.traQua)}</span></div></div>}
          {loiHuy && <div className="nt-state" role="alert"><Ico ten="warning" s={16} /><div {...ndDau('td.loiPos')}>{loiHuy}</div></div>}
          {choTra && <button type="button" className={`ghost-btn nut-huy${dangHuy ? ' btn-disabled' : ''}`} onClick={dangHuy ? undefined : () => datHoiHuy(true)} {...ndDau('td.huy')}>{nd('td.huy')}</button>}
          {choTra && hoiHuy && !dangHuy && <HoiXoa khoa={HOI_HUY} tieu={soDon(don.soHd, don.ma)} xoa={huy} huy={() => datHoiHuy(false)} />}
          {giao && !choTra && tt !== 'da_huy' && !ketThucGiao(gtt) && <Chu k="gh.td.daTra" as="div" className="care-disclaimer qr-chu" />}
          {!choTra && !xongChua(tt) && !motDong && LIEN_HE.dienThoai && <a className="ghost-btn nut-huy" href={`tel:${LIEN_HE.dienThoai.replace(/[^\d+]/g, '')}`} {...ndDau('td.goi')}>{nd('td.goi')}</a>}
        </>
      )}
    </Man>
  );
}
