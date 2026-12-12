// Tài khoản › hai nhóm "Hỗ trợ" · "Chính sách" kiểu Highlands (KH-CHAN-TRANG-3, chủ quán 12.12 08:41) — dùng chung cho Tài khoản của khách đã đăng nhập (pages/TaiKhoan.jsx)
// và màn Tài khoản rút gọn của khách vãng lai (pages/TaiKhoanVangLai.jsx, chủ quán 09:20). Gom dòng Hỗ trợ + "Về Tứ Quý Đường & chính sách" cũ, không trùng.
// Hỗ trợ khách hàng: khi quán đã khai cách liên hệ (như dòng cũ, KH-HD-43); Liên hệ <số>: khi có số; Điều kiện giao dịch chung: khi bật BAT_DIEU_KIEN (KH-DKGD).
import { LIEN_HE, coLienHe, dungQuan, tuPos } from '../noiDung/lienHe.js';
import { BAT_DIEU_KIEN } from '../chinhSach.js';
import { ndDau, ndPhan } from '../noiDung/nd.js';
import Chu from './Chu.jsx';
import { bam } from './bam.js';
import '../giaoDien/tai_khoan.css';

/** Dòng kiểu Highlands: chữ + ›. `href` → thẻ <a> (gọi điện); không thì chạm gọi `chon`. */
function DongGon({ k, bien, href, chon }) {
  const than = <><span className="tk-gon-t" {...ndDau(k)}>{ndPhan(k, bien)}</span><span className="tk-gon-chev" aria-hidden="true">›</span></>;
  return href ? <a className="tk-gon-d" href={href}>{than}</a> : <div className="tk-gon-d" {...bam(chon)}>{than}</div>;
}

/** `moVe()` trang Về Tứ Quý Đường · `moHoTro()` Liên hệ hỗ trợ · `moTrang(trang)` trang Chính sách / Điều kiện giao dịch chung. */
export default function NhomHoTroChinhSach({ moVe, moHoTro, moTrang }) {
  dungQuan(); // số / Zalo / email của quán từ /quan về → dòng hiện ngay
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
