import { useEffect, useState } from 'react';
import { dungCua, cuaToi, cuaDiem, cuaVoucher } from '../duLieuKhach.js';
import { thongTinKhung, trongAppIphone } from '../iphone.js';
import { moVietDanhGia, daBamVietDanhGia } from '../danhGiaApp.js';
import { cheSdt, dinhDangSo, dinhDangGia, dinhDangNgay } from '../dinhDang.js';
import { THE_CHAT } from '../noiDung/theChat.js';
import { dungQuan } from '../noiDung/lienHe.js';
import NhomHoTroChinhSach from '../components/NhomHoTroChinhSach.jsx';
import { nd, ndAnh, ndDau, ndHien } from '../noiDung/nd.js';
import Chu from '../components/Chu.jsx';
import Man, { NutQR } from '../components/Man.jsx';
import TheDanhGia from '../components/TheDanhGia.jsx';
import TrangTai from '../components/TrangTai.jsx';
import DuLieuMay from '../components/DuLieuMay.jsx';
import { Med, MedVe } from '../components/BieuTuong.jsx';
import { bam } from '../components/bam.js';
import '../giaoDien/chinh_sach.css';
import DongCaiApp from '../components/DongCaiApp.jsx';
import DaiNhacAndroid from '../components/DaiNhacAndroid.jsx';
import { TheHangToi } from '../components/TheHangLon.jsx';
import { DongThongBao } from '../components/ThongBaoDon.jsx';
import { HangNhapMa } from './NhapMaBill.jsx';
import NutSuaApp from '../components/NutSuaApp.jsx';
import { dungChuong, dungGhiAm } from '../components/dungGhiAm.js';

// Tài khoản theo demo (account): thẻ tên GỌN một hàng (avatar · tên · SĐT che · Sửa ›) rồi thẻ hạng LỚN + nhắc gia hạn (KH-UUDAI-GON, chủ quán 12.12 08:41 + góp ý 11:21), nhóm "Của tôi" / "Cài đặt", đăng xuất.
// Bỏ: Ví & Thẻ quà tặng (nạp / tặng thẻ → KH-MUA-1), Gia đình (sau khai trương), Thông báo & âm thanh, Quản trị (không thuộc app khách).
// Ví · Điểm · Voucher: dòng "Điểm, ví và voucher" đầu nhóm Của tôi (→ Ưu đãi, nơi có đủ ba ô + Nạp tiền); 3 ô nhanh cũ trong thẻ tên bỏ cho thẻ gọn (góp ý 11:21). Đọc kho chung: có sẵn thì hiện ngay, chưa có số thì chỉ chữ chung.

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

/** Dòng "Chuông của bạn" (KH-NHAC-3): dòng phụ nói chuông mặc định đang dùng; máy không tự ghi âm được → ẩn. */
function DongChuong({ san, chon }) {
  const duoc = dungGhiAm(), { mac } = dungChuong();
  if (!duoc || !ndHien('hien.tk.chuong')) return null;
  return (
    <div className="menu-item acc-it" {...bam(chon)}>
      <div className="ic"><MedVe ten="mic" s={44} /></div>
      <div className="t"><Chu k="chuong.tieuDe" />{san && mac ? <small {...ndDau('chuong.dangDung')}>{nd('chuong.dangDung', { ten: mac.ten })}</small> : <Chu k="chuong.phu" as="small" />}</div>
      <div className="chev">›</div>
    </div>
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

export default function TaiKhoan({ san = false, moHang, moNhapMa, luu, klLuu, moDon, moQR, moHoSo, moHoTro, moTracNghiem, moUuDai, moVi, moChuong, moMatKhau, moMoiBan, moVe, moTrang, moXoaTK, moQuaDaDoi, dangXuat }) {
  const tai = dungCua(cuaToi);
  dungQuan(); // số / Zalo / email của quán từ /quan (KH-HD-43) về → dòng Hỗ trợ hiện ngay
  const diem = dungCua(cuaDiem);
  const voucher = dungCua(cuaVoucher);
  const iphone = trongAppIphone();
  const [daViet, datDaViet] = useState(daBamVietDanhGia); // đã bấm "Đánh giá App" → ẩn dòng
  // `/voucher` không `?all` chỉ trả mã còn dùng (hợp đồng) → đếm thẳng, không dựa trường trạng thái ngoài hợp đồng.
  const soVoucher = voucher.dl ? voucher.dl.ma_khach_moi.length + voucher.dl.data.length : null;
  const khachToi = tai.dl && tai.dl.khach;
  const soTk = [khachToi && typeof khachToi.so_du_vi === 'number' && `${nd('tk.vi')} ${dinhDangGia(khachToi.so_du_vi)}`, diem.dl && `${nd('tk.diem')} ${dinhDangSo(diem.dl.points)}`, soVoucher !== null && `${nd('tk.voucher')} ${soVoucher}`].filter(Boolean);
  return (
    <Man id="account">
      <div className="topbar"><div><Chu k="tk.tieuDe" as="h1" /></div><NutQR moQR={moQR} /></div>
      <NutSuaApp />
      <DaiNhacAndroid coViec={false} trang="taikhoan" />{/* người trước đăng xuất, mất phiên lúc máy mất nối: người đăng nhập sau cũng phải thấy lời mời xoá nốt (KH-AND-4) */}
      <TrangTai tai={tai}>
        {({ khach }) => (
          <div className="tk-hai-cot">{/* màn rộng (góp ý 12:39): cột trái thẻ tên + thẻ hạng, cột phải các nhóm dòng — điện thoại: một cột, thứ tự y nguyên */}
            <div className="tk-cot-trai">
            <div className="acc-card tk-ten" {...bam(moHoSo)}>{/* thẻ tên GỌN một hàng, đứng TRƯỚC thẻ hạng (góp ý 11:21); số ví / điểm / voucher → dòng "Điểm, ví và voucher" dưới */}
              <div className="acc-top">
                <div className="avatar" {...ndDau('tk.khach')}>{(khach.ten || '?').trim().charAt(0).toUpperCase()}</div>
                <div className="acc-n" {...ndDau('tk.khach')}><b>{khach.ten}</b><small>{cheSdt(khach.sdt)}</small></div>
                <Chu k="tk.sua" className="acc-edit" />
              </div>
            </div>
            <TheHangToi moHang={moHang} />
            {ndHien('hien.tk.danhGia') && <TheDanhGia />}
            </div>
            <div className="tk-cot-phai">
            <Chu k="tk.nhomCuaToi" as="div" className="acc-g" />
            {moNhapMa && ndHien('hien.tk.nhapMa') && <HangNhapMa mo={moNhapMa} />}{/* KH-UD-CHUA-HV (chủ quán 18.12 19:25): Nhập mã hoá đơn chuyển từ Ưu đãi về ĐẦU mục Của tôi — khách vừa đăng nhập thấy ngay */}
            <div className="menu-item acc-it" {...bam(moUuDai)}>{/* lối tới ví / điểm / voucher (khu trên cùng của Ưu đãi — góp ý 11:21) */}
              <div className="ic"><Med ten="card" s={44} /></div>
              <div className="t"><Chu k="tk.uuDai" />{soTk.length ? <small {...ndDau('tk.khach')}>{soTk.join(' · ')}</small> : <Chu k="tk.uuDai.phu" as="small" />}</div>
              <div className="chev">›</div>
            </div>
            {ndHien('hien.dq') && ndHien('hien.tk.quaDaDoi') && <DongMenu bieuTuong="gift" ten="tk.quaDaDoi" phu="tk.quaDaDoi.phu" chon={moQuaDaDoi} />}{/* KH-QUA-DA-DOI: phiếu quà đã đổi xem lúc nào cũng được — không theo POS có quà (Tài khoản không gọi /qua) */}
            <DongMenu bieuTuong="package" ten="tk.donHang" phu="tk.donHang.phu" chon={moDon} />
            {moMoiBan && ndHien('hien.tk.moi') && <DongMenu bieuTuong="ban" ten="tk.moi" phu="tk.moi.phu" chon={moMoiBan} />}
            {moTracNghiem && <>{/* App Android ẩn phần thể trạng → không có moTracNghiem (KH-AND-6) */}
            <Chu k="tk.nhomSucKhoe" as="div" className="acc-g" />
            <div className="menu-item acc-it" {...bam(moTracNghiem)}>
              <div className="ic"><img className="en" src={ndAnh('tk.tracNghiem.anh')} width="40" height="40" alt="" {...ndDau('tk.tracNghiem.anh')} /></div>
              <div className="t"><Chu k="tk.tracNghiem" />{klLuu ? <small {...ndDau('tk.tracNghiem.kq')}>{`${THE_CHAT[klLuu.picks[0]].phai} · ${dinhDangNgay(luu.ngay.slice(0, 10))}`}</small> : <Chu k="tk.tracNghiem.chua" as="small" />}</div>
              <div className="chev">›</div>
            </div>
            </>}
            <Chu k="tk.nhomCaiDat" as="div" className="acc-g" />
            <DongMenu bieuTuong="name" ten="tk.thongTin" phu="tk.thongTin.phu" chon={moHoSo} />
            <DongChuong san={san} chon={moChuong} />
            <DongCaiApp />
            <DongThongBao />
            {ndHien('hien.tk.mk') && <DongMenu bieuTuong="khoa" ten="tk.mk" phu={khach.co_mat_khau === false ? 'tk.mk.phuChua' : 'tk.mk.phu'} chon={moMatKhau} />}
            {ndHien('hien.tk.dulieu') && <DuLieuMay sdt={khach.sdt} />}
            {iphone && ndHien('hien.ip.danhGia') && !daViet && <DongMenu bieuTuong="chat" ten="ip.dg.ten" phu="ip.dg.phu" chon={() => { moVietDanhGia(); datDaViet(true); }} />}
            <NhomHoTroChinhSach moVe={moVe} moHoTro={moHoTro} moTrang={moTrang} />
            <Chu k="tk.dangXuat" as="div" className="acc-out" {...bam(dangXuat)} />
            {ndHien('hien.xoaTK') && <Chu k="xtk.lien" as="div" className="xtk-lien" {...bam(moXoaTK)} />}
            <PhienBanApp />
            </div>
          </div>
        )}
      </TrangTai>
    </Man>
  );
}
