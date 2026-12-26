import { chinhSachHienTai, emailChinhSach, trichDieu } from '../chinhSach.js';
import { linkZalo } from '../dinhDang.js';
import { LIEN_HE, dungQuan } from '../noiDung/lienHe.js';
import { nd, ndDau } from '../noiDung/nd.js';
import Chu from '../components/Chu.jsx';
import Man, { DauManCon } from '../components/Man.jsx';
import { VanBan } from './ChinhSach.jsx';
import '../giaoDien/chinh_sach.css';

// Trang /xoa-tai-khoan (KH-ANDROID-3): hướng dẫn xoá tài khoản, ai cũng mở được — Google Play đòi một địa chỉ công khai. Xoá THẬT vẫn ở /taikhoan/xoa (cần đăng nhập).
// Dữ liệu xoá / giữ / thời hạn: trích NGUYÊN VĂN Điều 7 của Chính sách đang dùng — đổi bản Chính sách thì trang này tự theo, không bao giờ nói khác.
const ngoai = { target: '_blank', rel: 'noopener noreferrer' };
export default function XoaTaiKhoanCong({ lui, daDn, moXoa, moChinhSach }) {
  dungQuan();
  const email = LIEN_HE.email || emailChinhSach();
  const zalo = linkZalo(LIEN_HE.zalo);
  const nut = daDn ? 'xtc.nutDn' : 'xtc.nut';
  const dieu7 = trichDieu(chinhSachHienTai(), 7);
  return (
    <Man id="xoatkcong">
      <DauManCon tieuDe={nd('xtc.tieuDe')} lui={lui} />
      <div className="csrt-van">
        <Chu k="xtc.mo" as="p" className="csrt-mo" />
        <section className="csrt-the">
          <Chu k="xtc.cach.t" as="h2" className="csrt-h1" />
          {['xtc.b1', 'xtc.b2', 'xtc.b3', 'xtc.b4'].map((k) => <div className="csrt-li" key={k} {...ndDau(k)}>{nd(k)}</div>)}
          <button type="button" className="checkout-btn giua" onClick={moXoa} {...ndDau(nut)}>{nd(nut)}</button>
        </section>
        <section className="csrt-the">
          <Chu k="xtc.khac.t" as="h2" className="csrt-h1" />
          <Chu k="xtc.khac.p" as="p" className="csrt-p" />
          {email && <div className="csrt-li"><Chu k="xtc.email" />{': '}<a className="dy-lk" href={`mailto:${email}`} {...ndDau('ht.pos')}>{email}</a></div>}
          {zalo && <div className="csrt-li"><Chu k="xtc.zalo" />{': '}<a className="dy-lk" href={zalo.href} {...ngoai} {...ndDau('ht.pos')}>{zalo.chu}</a></div>}
        </section>
        {dieu7 && <Chu k="xtc.duLieu.t" as="h2" className="csrt-h1" />}
      </div>
      {dieu7 && <VanBan md={dieu7} />}
      <button type="button" className="dy-lk dy-doc" onClick={moChinhSach} {...ndDau('xtc.csrt')}>{nd('xtc.csrt')}</button>
    </Man>
  );
}
