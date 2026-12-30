// Tài khoản rút gọn cho khách CHƯA đăng nhập (chủ quán 12.12 09:20, KH-CHAN-TRANG-3): bấm tab Tài khoản không bắt đăng nhập ngay — thẻ mời "Đăng nhập / Đăng ký"
// (mở /dangnhap?tiep=/taikhoan, xong quay về đây) + đúng hai nhóm Hỗ trợ · Chính sách như khách đã đăng nhập. Không có gì của riêng khách (ví, điểm, đơn…).
// Các tuyến con /taikhoan/* cần đăng nhập giữ canDN (duongDan.js). Đăng nhập xong App vẽ pages/TaiKhoan.jsx thay màn này.
import { nd, ndAnh } from '../noiDung/nd.js';
import Chu from '../components/Chu.jsx';
import Man from '../components/Man.jsx';
import TheMoi from '../components/TheMoi.jsx';
import NutSuaApp from '../components/NutSuaApp.jsx';
import DaiNhacAndroid from '../components/DaiNhacAndroid.jsx';
import NhomHoTroChinhSach from '../components/NhomHoTroChinhSach.jsx';

export default function TaiKhoanVangLai({ moDangNhap, moVe, moHoTro, moTrang }) {
  return (
    <Man id="account">
      <div className="topbar"><div><Chu k="tk.tieuDe" as="h1" /></div></div>
      <NutSuaApp />
      <DaiNhacAndroid coViec={false} trang="taikhoan" />{/* vừa đăng xuất mà máy chưa xoá xong nhắc của người trước (KH-AND-2) */}
      <div className="top-row mot tk-moi">
        <TheMoi chu={{ tieuDe: nd('tk.vl.t'), phu: nd('tk.vl.p'), nut: nd('tk.vl.nut') }} khoa={{ tieuDe: 'tk.vl.t', phu: 'tk.vl.p', nut: 'tk.vl.nut', anh: 'tk.vl.anh' }} anh={ndAnh('tk.vl.anh')} moDangNhap={moDangNhap} />
      </div>
      <NhomHoTroChinhSach moVe={moVe} moHoTro={moHoTro} moTrang={moTrang} />
    </Man>
  );
}
