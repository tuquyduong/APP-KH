// Trang "Về Tứ Quý Đường & chính sách" (KH-PHAP-LY-1, thư POS 10.12): cùng 4 nhóm thông tin như chân trang web — Hộ kinh doanh · Liên hệ · Chính sách · Hỗ trợ — nhưng
// trình bày như các màn của App (chủ quán 10.12 15:19 "không ăn nhập"): thẻ thương hiệu, tiêu đề nhóm nhỏ như Tài khoản, dòng có huy hiệu + mũi tên như Tài khoản / Hỗ trợ,
// thông tin hộ kinh doanh dạng nhãn — giá trị như Hồ sơ. Ai cũng xem được; trong App iPhone đây là chỗ duy nhất có các thông tin này (không có chân trang).
import { HKD, LIEN_HE, dungQuan } from '../noiDung/lienHe.js';
import { linkZalo, linkBanDo } from '../dinhDang.js';
import { nd, ndAnh, ndDau, ndPhan } from '../noiDung/nd.js';
import Man, { DauManCon } from '../components/Man.jsx';
import Chu from '../components/Chu.jsx';
import { Med } from '../components/BieuTuong.jsx';
import { bam } from '../components/bam.js';
import { dsChinhSach, dsHoTro, dungGioHomNay, NhanBct } from '../components/PhapLy.jsx';
import '../giaoDien/phap_ly.css';

const ngoai = { target: '_blank', rel: 'noopener noreferrer' };

/** Dòng như Tài khoản: huy hiệu men + tên + dòng phụ + ›. `href` → thẻ <a> (gọi / Zalo / bản đồ); `chon` → mở trang trong App; không cả hai → dòng thông tin. */
function Dong({ bt, ten, phu, href, chon }) {
  const than = (
    <>
      <div className="ic"><Med ten={bt} s={44} /></div>
      <div className="t"><Chu k={ten} />{phu}</div>
      {(href || chon) && <div className="chev">›</div>}
    </>
  );
  if (href) return <a className="menu-item acc-it ve-dong" href={href} {...(/^https?:/.test(href) ? ngoai : {})}>{than}</a>;
  return <div className={`menu-item acc-it ve-dong${chon ? '' : ' ve-tinh'}`} {...(chon ? bam(chon) : {})}>{than}</div>;
}

export default function VeTuQuyDuong({ lui, mo }) {
  dungQuan();
  const gio = dungGioHomNay();
  const pos = ndDau('ct.pos');
  const { dienThoai, email, diaChi, banDo } = LIEN_HE;
  const zalo = linkZalo(LIEN_HE.zalo);
  const phu = (x) => <small {...pos}>{x}</small>;
  const cap = HKD.noiCap && HKD.ngayCap && <span {...ndDau('ve.hkd.cap')}>{ndPhan('ve.hkd.cap', { noi: HKD.noiCap, ngay: HKD.ngayCap })}</span>;
  const hkd = [
    HKD.ten && ['ve.hkd.ten', HKD.ten],
    diaChi && ['ve.hkd.diaChi', diaChi],
    HKD.soDk && ['ve.hkd.dk', <>{HKD.soDk}{cap}</>],
    HKD.mst && ['ve.hkd.mst', <>{HKD.mst}{!HKD.soDk && cap}</>], // KH-HKD-MST: số GCN ẩn (trùng MST) → nơi / ngày cấp nối sau MST
    HKD.daiDien && ['ve.hkd.daiDien', HKD.daiDien],
  ].filter(Boolean);
  const lh = [
    dienThoai && <Dong key="dt" bt="phone" ten="ve.goi" phu={phu(dienThoai)} href={`tel:${dienThoai.replace(/[^\d+]/g, '')}`} />,
    zalo && <Dong key="za" bt="chat" ten="ve.zalo" phu={phu(zalo.chu)} href={zalo.href} />,
    email && <Dong key="em" bt="mail" ten="ve.email" phu={phu(email)} href={`mailto:${email}`} />,
    (banDo || diaChi) && <Dong key="bd" bt="pin" ten="ve.chiDuong" phu={diaChi ? phu(diaChi) : null} href={banDo || linkBanDo(diaChi)} />,
    gio && <Dong key="gio" bt="home" ten="ve.gio" phu={<small {...ndDau('ve.gio.phu')}>{ndPhan('ve.gio.phu', { mo: <span key="m" {...pos}>{gio.mo}</span>, dong: <span key="d" {...pos}>{gio.dong}</span> })}</small>} />,
  ].filter(Boolean);
  return (
    <Man id="vetqd">
      <DauManCon tieuDe={nd('ve.tieuDe')} lui={lui} />
      <div className="ve-tm">
        <img src={ndAnh('home.logo')} alt="" {...ndDau('home.logo')} />
        <div><b {...ndDau('brand.ten')}>{nd('brand.ten')}</b><small {...ndDau('brand.slogan')}>{nd('brand.slogan')}</small></div>
      </div>
      {hkd.length > 0 && (
        <>
          <Chu k="pl.hkd.t" as="div" className="acc-g" />
          <div className="ve-the">
            {hkd.map(([k, gt]) => <div key={k} className="ve-tt"><Chu k={k} as="small" /><div {...pos}>{gt}</div></div>)}
            <div className="ve-bct"><NhanBct /></div>
          </div>
        </>
      )}
      {lh.length > 0 && <><Chu k="pl.lh.t" as="div" className="acc-g" />{lh}</>}
      <Chu k="pl.cs.t" as="div" className="acc-g" />
      {dsChinhSach(mo).map((x) => <Dong key={x.khoa} bt="name" ten={x.khoa} chon={x.chon} />)}
      <Chu k="pl.ht.t" as="div" className="acc-g" />
      {dsHoTro(mo).map((x) => <Dong key={x.khoa} bt={x.bt} ten={x.khoa} chon={x.chon} />)}
    </Man>
  );
}
