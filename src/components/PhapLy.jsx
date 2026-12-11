// Thông tin bắt buộc theo Luật TMĐT 2025 + NĐ 248/2026 (KH-PHAP-LY-1, thư POS 10.12): BỐN nhóm dùng chung — Hộ kinh doanh · Liên hệ · Chính sách · Hỗ trợ khách hàng —
// cho chân trang web (`ChanTrang`, CHỈ Trang chủ — NĐ 52/2013 công bố trên trang chủ, chủ quán 11.12; mọi cỡ màn; không hiện trong App iPhone) và trang "Về Tứ Quý Đường & chính sách" (pages/VeTuQuyDuong.jsx).
// Số liệu (hộ kinh doanh, điện thoại, email, Zalo, địa chỉ, link bản đồ, giờ) lấy từ POS (`/quan`, `/gio-hoat-dong`) — trường nào trống thì ẨN dòng đó, không hiện "……".
import { useState } from 'react';
import { HKD, LIEN_HE, dungQuan, linkBct } from '../noiDung/lienHe.js';
import { linkZalo, linkBanDo } from '../dinhDang.js';
import { duongAppStore } from '../caiApp.js';
import { dungKho } from '../kho.js';
import { khoGioHoatDong } from '../gioHoatDong.js';
import { coLienHe } from '../noiDung/lienHe.js';
import { nd, ndAnh, ndDau, ndHien, ndPhan } from '../noiDung/nd.js';
import Chu from './Chu.jsx';
import { bam } from './bam.js';
import '../giaoDien/phap_ly.css';

// Điều kiện giao dịch chung (POS soạn cho chủ quán duyệt — thư 10.12): CHƯA đăng → 5 dòng của nó ẩn, nhóm Chính sách chỉ có Chính sách riêng tư.
// Khi đăng: tệp cố định như chính sách riêng tư + một tuyến trong duongDan.js, rồi điền tuyến vào đây (mỗi dòng một mục của tài liệu).
const DIEU_KIEN = null;
const CS_DIEU_KIEN = ['pl.cs.dkgd', 'pl.cs.giao', 'pl.cs.doiTra', 'pl.cs.thanhToan', 'pl.cs.khieuNai'];

const ngoai = { target: '_blank', rel: 'noopener noreferrer' };

/** Giờ mở cửa hôm nay của POS; chưa có → null (ẩn, không bịa). */
function dungGioHomNay() {
  const gh = dungKho(khoGioHoatDong);
  return gh && gh.hom_nay && typeof gh.hom_nay.mo === 'string' && typeof gh.hom_nay.dong === 'string' ? gh.hom_nay : null;
}

/** Các dòng Chính sách (khoá chữ + việc khi chạm): Điều kiện giao dịch chung chưa đăng → chỉ Chính sách riêng tư. Dùng chung chân trang + trang Về Tứ Quý Đường. */
export const dsChinhSach = (mo) => [
  ...(DIEU_KIEN ? CS_DIEU_KIEN.slice(0, 4).map((k) => ({ khoa: k, chon: () => mo(DIEU_KIEN) })) : []),
  { khoa: 'pl.cs.riengTu', chon: () => mo('chinhsach') },
  ...(DIEU_KIEN ? [{ khoa: 'pl.cs.khieuNai', chon: () => mo(DIEU_KIEN) }] : []),
];
/** Các dòng Hỗ trợ khách hàng: Tra cứu đơn · Góp ý & khiếu nại (khi quán có cách liên hệ). */
export const dsHoTro = (mo) => [
  { khoa: 'pl.ht.don', chon: () => mo('donhang'), bt: 'package' },
  ...(coLienHe(LIEN_HE) ? [{ khoa: 'pl.ht.gopY', chon: () => mo('hotro'), bt: 'chat' }] : []),
];
export { dungGioHomNay };

/** Bốn nhóm → [{ id, t: khoá tiêu đề, dong: [phần tử] }]; nhóm không còn dòng nào bị bỏ. `mo(trang)` mở một trang của App. */
export function dungNhomPhapLy(mo) {
  dungQuan();
  const pos = ndDau('ct.pos');
  const gio = dungGioHomNay();
  const { dienThoai, email, diaChi, banDo } = LIEN_HE;
  const zalo = linkZalo(LIEN_HE.zalo);
  const dong = (khoa, bien, k) => <div key={k || khoa} className="pl-d" {...ndDau(khoa)}>{ndPhan(khoa, bien)}</div>;
  const gt = (x) => <span key="x" {...pos}>{x}</span>;
  const link = (khoa, chon) => <button key={khoa} type="button" className="pl-l" {...ndDau(khoa)} {...bam(chon)}>{nd(khoa)}</button>;
  const hkd = [
    HKD.ten && <div key="ten" className="pl-d pl-ten" {...pos}>{HKD.ten}</div>,
    diaChi && dong('pl.hkd.diaChi', { x: gt(diaChi) }),
    HKD.soDk && (
      <div key="dk" className="pl-d" {...ndDau('pl.hkd.dk')}>
        {ndPhan('pl.hkd.dk', { so: gt(HKD.soDk) })}
        {HKD.noiCap && HKD.ngayCap && <span {...ndDau('pl.hkd.cap')}>{ndPhan('pl.hkd.cap', { noi: <span key="n" {...pos}>{HKD.noiCap}</span>, ngay: <span key="g" {...pos}>{HKD.ngayCap}</span> })}</span>}
      </div>
    ),
    HKD.mst && dong('pl.hkd.mst', { x: gt(HKD.mst) }),
    HKD.daiDien && dong('pl.hkd.daiDien', { x: gt(HKD.daiDien) }),
  ];
  const lh = [
    dienThoai && <a key="dt" className="pl-d" href={`tel:${dienThoai.replace(/[^\d+]/g, '')}`} {...ndDau('pl.lh.dienThoai')}>{ndPhan('pl.lh.dienThoai', { x: gt(dienThoai) })}</a>,
    email && <a key="em" className="pl-d" href={`mailto:${email}`} {...ndDau('pl.lh.email')}>{ndPhan('pl.lh.email', { x: gt(email) })}</a>,
    zalo && <a key="za" className="pl-d" href={zalo.href} {...ngoai} {...ndDau('pl.lh.zalo')}>{ndPhan('pl.lh.zalo', { x: gt(zalo.chu) })}</a>,
    gio && dong('pl.lh.gio', { mo: <span key="mo" {...pos}>{gio.mo}</span>, dong: <span key="dong" {...pos}>{gio.dong}</span> }),
    (banDo || diaChi) && <a key="bd" className="pl-l" href={banDo || linkBanDo(diaChi)} {...ngoai} {...ndDau('pl.lh.chiDuong')}>{nd('pl.lh.chiDuong')}</a>,
  ];
  const cs = dsChinhSach(mo).map((x) => link(x.khoa, x.chon));
  const ht = dsHoTro(mo).map((x) => link(x.khoa, x.chon));
  return [['hkd', 'pl.hkd.t', hkd], ['lh', 'pl.lh.t', lh], ['cs', 'pl.cs.t', cs], ['ht', 'pl.ht.t', ht]]
    .map(([id, t, ds]) => ({ id, t, dong: ds.filter(Boolean) }))
    .filter((g) => g.dong.length);
}

/** Một nhóm của chân trang: Hộ kinh doanh luôn mở; nhóm khác trên điện thoại gập lại (chạm tiêu đề để mở) — màn rộng luôn mở (CSS). */
function Gap({ g }) {
  const [moRa, datMo] = useState(false);
  const luonMo = g.id === 'hkd';
  return (
    <section className={`ctw-gap${luonMo || moRa ? ' mo' : ''}${luonMo ? ' luon' : ''}`}>
      {luonMo ? <Chu k={g.t} as="h4" />
        : <h4 {...ndDau(g.t)}><button type="button" aria-expanded={moRa} onClick={() => datMo(!moRa)}>{nd(g.t)}<span className="ctw-mui" aria-hidden="true">▾</span></button></h4>}
      <div className="ctw-bd">{g.dong}</div>
    </section>
  );
}

/** Biểu tượng "Đã thông báo Bộ Công Thương" — đúng như đoạn mã online.gov.vn cấp: ảnh của cổng, bấm mở trang xác nhận của cổng. Chưa dán link (chưa được duyệt) → không hiện gì. */
export function NhanBct() {
  const link = linkBct(nd('ct.bct.link')), anh = linkBct(nd('ct.bct.anh'));
  if (!link || !anh) return null;
  return <a className="nhan-bct" href={link} {...ngoai} {...ndDau('ct.bct.link')}><img src={anh} alt={nd('ct.bct.chu')} title={nd('ct.bct.chu')} loading="lazy" {...ndDau('ct.bct.anh')} /></a>;
}

/** Chân trang web 3 tầng. `mo(trang)` mở một trang của App. Ẩn khi tắt `hien.ct`. */
export function ChanTrang({ mo }) {
  const nhom = dungNhomPhapLy(mo);
  const pos = ndDau('ct.pos');
  const appStore = duongAppStore(nd('cai.appStore'));
  const zalo = linkZalo(LIEN_HE.zalo);
  if (!ndHien('hien.ct')) return null;
  const duoi = [
    HKD.ten && <span key="bq" {...ndDau('ct.banQuyen')}>{ndPhan('ct.banQuyen', { ten: <span key="t" {...pos}>{HKD.ten}</span> })}</span>,
    HKD.soDk && <span key="dk" {...ndDau('ct.dk')}>{ndPhan('ct.dk', { so: <span key="s" {...pos}>{HKD.soDk}</span> })}</span>,
    HKD.mst && <span key="mst" {...ndDau('ct.mst')}>{ndPhan('ct.mst', { mst: <span key="m" {...pos}>{HKD.mst}</span> })}</span>,
  ].filter(Boolean);
  return (
    <footer className="ctw">
      <div className="ctw-tren">
        <div className="ctw-tr">
          <div className="ctw-tm">
            <img src={ndAnh('home.logo')} alt="" {...ndDau('home.logo')} />
            <div><b {...ndDau('brand.ten')}>{nd('brand.ten')}</b><Chu k="ct.moTa" bien={{ khauHieu: nd('brand.slogan') }} as="div" /></div>
          </div>
          {(appStore || zalo) && (
            <div className="ctw-nut">
              {appStore && <a href={appStore} {...ngoai} {...ndDau('ct.appStore')}>{nd('ct.appStore')}</a>}
              {zalo && <a href={zalo.href} {...ngoai} {...ndDau('ct.zalo')}>{nd('ct.zalo')}</a>}
            </div>
          )}
        </div>
      </div>
      <div className="ctw-giua"><div className="ctw-tr">{nhom.map((g) => <Gap key={g.id} g={g} />)}</div></div>
      {(duoi.length > 0 || linkBct(nd('ct.bct.link'))) && (
        <div className="ctw-duoi">
          <div className="ctw-tr">
            <span className="ctw-bq">{duoi.flatMap((x, i) => (i ? [<span key={`c${i}`} aria-hidden="true"> · </span>, x] : [x]))}</span>
            <NhanBct />
          </div>
        </div>
      )}
    </footer>
  );
}
