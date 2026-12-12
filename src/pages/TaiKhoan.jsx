import { useEffect, useState } from 'react';
import { dungCua, cuaToi, cuaDiem, cuaVoucher } from '../duLieuKhach.js';
import { thongTinKhung, trongAppIphone } from '../iphone.js';
import { moVietDanhGia, daBamVietDanhGia } from '../danhGiaApp.js';
import { cheSdt, dinhDangSo, dinhDangGia, dinhDangNgay } from '../dinhDang.js';
import { THE_CHAT } from '../noiDung/theChat.js';
import { LIEN_HE, coLienHe, dungQuan, tuPos } from '../noiDung/lienHe.js';
import { BAT_DIEU_KIEN } from '../chinhSach.js';
import { nd, ndAnh, ndDau, ndHien, ndPhan } from '../noiDung/nd.js';
import Chu from '../components/Chu.jsx';
import Man, { NutQR } from '../components/Man.jsx';
import TheDanhGia from '../components/TheDanhGia.jsx';
import TrangTai from '../components/TrangTai.jsx';
import DuLieuMay from '../components/DuLieuMay.jsx';
import { Med } from '../components/BieuTuong.jsx';
import { bam } from '../components/bam.js';
import '../giaoDien/chinh_sach.css';
import '../giaoDien/tai_khoan.css';
import DongCaiApp from '../components/DongCaiApp.jsx';
import { DongThongBao } from '../components/ThongBaoDon.jsx';

// Tài khoản theo demo (account): thẻ tên + 3 ô nhanh, nhóm "Của tôi" / "Cài đặt", đăng xuất.
// Bỏ: Ví & Thẻ quà tặng (nạp / tặng thẻ → KH-MUA-1), Gia đình (sau khai trương), Thông báo & âm thanh, Quản trị (không thuộc app khách).
// Ô nhanh Ví · Điểm · Voucher; hạng cạnh số điện thoại. Đọc kho chung (duLieuKhach.js): có sẵn thì hiện ngay, cập nhật ngầm; chưa có số thì ẩn ô.

// `ten` / `phu` = KHOÁ nội dung (không phải chữ): chữ lấy từ danh mục.
function DongMenu({ bieuTuong, ten, phu, chon }) {
  return (
    <div className="menu-item acc-it" {...bam(chon)}>
      <div className="ic"><Med ten={bieuTuong} s={44} /></div>
      <div className="t"><Chu k={ten} /><Chu k={phu} as="small" /></div>
      <div className="chev">›</div>
    </div>
  );
}

/** Dòng kiểu Highlands: chữ + ›. `href` → thẻ <a> (gọi điện); không thì chạm gọi `chon`. */
function DongGon({ k, bien, href, chon }) {
  const than = <><span className="tk-gon-t" {...ndDau(k)}>{ndPhan(k, bien)}</span><span className="tk-gon-chev" aria-hidden="true">›</span></>;
  return href ? <a className="tk-gon-d" href={href}>{than}</a> : <div className="tk-gon-d" {...bam(chon)}>{than}</div>;
}

/** Hai nhóm "Hỗ trợ" · "Chính sách" kiểu Highlands (KH-CHAN-TRANG-3, chủ quán 12.12 08:41) — gom dòng Hỗ trợ + "Về Tứ Quý Đường & chính sách" cũ, không trùng.
 *  Hỗ trợ khách hàng: khi quán đã khai cách liên hệ (như dòng cũ, KH-HD-43); Liên hệ <số>: khi có số; Điều kiện giao dịch chung: khi bật BAT_DIEU_KIEN (KH-DKGD). */
function NhomHoTroChinhSach({ moVe, moHoTro, moTrang }) {
  const so = LIEN_HE.dienThoai;
  const pos = tuPos('dienThoai') ? ndDau('ht.pos') : ndDau('ht.dienThoai'); // số POS 🔒 như màn Hỗ trợ (KH-HD-43); chưa có POS → mục /admin
  return (
    <>
      <Chu k="tk.ho.t" as="div" className="acc-g" />
      <div className="tk-gon">
        <DongGon k="tk.ho.ve" chon={moVe} />
        {coLienHe(LIEN_HE) && <DongGon k="tk.hoTro" chon={moHoTro} />}
        {so && <DongGon k="tk.ho.lienHe" bien={{ so: <span key="s" {...pos}>{so}</span> }} href={`tel:${so.replace(/[^\d+]/g, '')}`} />}
      </div>
      <Chu k="tk.cs.t" as="div" className="acc-g" />
      <div className="tk-gon">
        {BAT_DIEU_KIEN && <DongGon k="tk.cs.dkgd" chon={() => moTrang('dieukien')} />}
        <DongGon k="tk.cs.riengTu" chon={() => moTrang('chinhsach')} />
      </div>
    </>
  );
}

/** Trong khung App iPhone: dòng nhỏ "Phiên bản App … · <7 ký tự gói web>" (KH-IOS-WEB-1 B4); ngoài khung / khung báo lỗi → ẩn. */
function PhienBanApp() {
  const [tt, datTt] = useState(null);
  useEffect(() => {
    let huy = false;
    thongTinKhung().then((r) => { if (!huy && r && r.phien_ban_app && r.ma_goi_web) datTt(r); }, () => {});
    return () => { huy = true; };
  }, []);
  if (!tt || !ndHien('hien.ip.phienBan')) return null;
  return <div className="care-disclaimer" {...ndDau('ip.phienBan')}>{nd('ip.phienBan', { phienBan: tt.phien_ban_app, goi: String(tt.ma_goi_web).slice(0, 7) })}</div>;
}

export default function TaiKhoan({ luu, klLuu, moDon, moQR, moHoSo, moHoTro, moTracNghiem, moUuDai, moVi, moMatKhau, moMoiBan, moVe, moTrang, moXoaTK, dangXuat }) {
  const tai = dungCua(cuaToi);
  dungQuan(); // số / Zalo / email của quán từ /quan (KH-HD-43) về → dòng Hỗ trợ hiện ngay
  const diem = dungCua(cuaDiem);
  const voucher = dungCua(cuaVoucher);
  const iphone = trongAppIphone();
  const [daViet, datDaViet] = useState(daBamVietDanhGia); // đã bấm "Đánh giá App" → ẩn dòng
  // `/voucher` không `?all` chỉ trả mã còn dùng (hợp đồng) → đếm thẳng, không dựa trường trạng thái ngoài hợp đồng.
  const soVoucher = voucher.dl ? voucher.dl.ma_khach_moi.length + voucher.dl.data.length : null;
  return (
    <Man id="account">
      <div className="topbar"><div><Chu k="tk.tieuDe" as="h1" /></div><NutQR moQR={moQR} /></div>
      <TrangTai tai={tai}>
        {({ khach }) => (
          <>
            <div className="acc-card" {...bam(moHoSo)}>
              <div className="acc-top">
                <div className="avatar" {...ndDau('tk.khach')}>{(khach.ten || '?').trim().charAt(0).toUpperCase()}</div>
                <div className="acc-n" {...ndDau('tk.khach')}><b>{khach.ten}</b><small>{[cheSdt(khach.sdt), khach.hang && nd('tk.hang', { hang: khach.hang.ten })].filter(Boolean).join(' · ')}</small></div>
                <Chu k="tk.sua" className="acc-edit" />
              </div>
              {(typeof khach.so_du_vi === 'number' || diem.dl || soVoucher !== null) && (
                <div className="acc-q" onClick={(e) => e.stopPropagation()}>
                  {typeof khach.so_du_vi === 'number' && <div {...bam(moVi)} {...ndDau('tk.khach')}><b>{dinhDangGia(khach.so_du_vi)}</b><Chu k="tk.vi" as="small" /></div>}
                  {diem.dl && <div {...bam(moUuDai)} {...ndDau('tk.khach')}><b>{dinhDangSo(diem.dl.points)}</b><Chu k="tk.diem" as="small" /></div>}
                  {soVoucher !== null && <div {...bam(moUuDai)} {...ndDau('tk.khach')}><b>{soVoucher}</b><Chu k="tk.voucher" as="small" /></div>}
                </div>
              )}
            </div>
            {ndHien('hien.tk.danhGia') && <TheDanhGia />}
            <Chu k="tk.nhomCuaToi" as="div" className="acc-g" />
            <DongMenu bieuTuong="package" ten="tk.donHang" phu="tk.donHang.phu" chon={moDon} />
            {moMoiBan && ndHien('hien.tk.moi') && <DongMenu bieuTuong="gift" ten="tk.moi" phu="tk.moi.phu" chon={moMoiBan} />}
            <Chu k="tk.nhomSucKhoe" as="div" className="acc-g" />
            <div className="menu-item acc-it" {...bam(moTracNghiem)}>
              <div className="ic"><img className="en" src={ndAnh('tk.tracNghiem.anh')} width="40" height="40" alt="" {...ndDau('tk.tracNghiem.anh')} /></div>
              <div className="t"><Chu k="tk.tracNghiem" />{klLuu ? <small {...ndDau('tk.tracNghiem.kq')}>{`${THE_CHAT[klLuu.picks[0]].phai} · ${dinhDangNgay(luu.ngay.slice(0, 10))}`}</small> : <Chu k="tk.tracNghiem.chua" as="small" />}</div>
              <div className="chev">›</div>
            </div>
            <Chu k="tk.nhomCaiDat" as="div" className="acc-g" />
            <DongMenu bieuTuong="name" ten="tk.thongTin" phu="tk.thongTin.phu" chon={moHoSo} />
            <DongCaiApp />
            <DongThongBao />
            {ndHien('hien.tk.mk') && <DongMenu bieuTuong="name" ten="tk.mk" phu={khach.co_mat_khau === false ? 'tk.mk.phuChua' : 'tk.mk.phu'} chon={moMatKhau} />}
            {ndHien('hien.tk.dulieu') && <DuLieuMay sdt={khach.sdt} />}
            {iphone && ndHien('hien.ip.danhGia') && !daViet && <DongMenu bieuTuong="ticket" ten="ip.dg.ten" phu="ip.dg.phu" chon={() => { moVietDanhGia(); datDaViet(true); }} />}
            <NhomHoTroChinhSach moVe={moVe} moHoTro={moHoTro} moTrang={moTrang} />
            <Chu k="tk.dangXuat" as="div" className="acc-out" {...bam(dangXuat)} />
            {ndHien('hien.xoaTK') && <Chu k="xtk.lien" as="div" className="xtk-lien" {...bam(moXoaTK)} />}
            <PhienBanApp />
          </>
        )}
      </TrangTai>
    </Man>
  );
}
