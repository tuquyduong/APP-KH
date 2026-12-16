// Thông tin bắt buộc theo Luật TMĐT 2025 + NĐ 248/2026 (KH-PHAP-LY-1, thư POS 10.12): BỐN nhóm dùng chung — Hộ kinh doanh · Liên hệ · Chính sách · Hỗ trợ khách hàng —
// cho chân trang web (`ChanTrang`, CHỈ Trang chủ — NĐ 52/2013 công bố trên trang chủ, chủ quán 11.12; ≥ 1024 px kiểu B đầy đủ, < 1024 px một dòng gọn — KH-CHAN-TRANG-3; không hiện trong App iPhone) và trang "Về Tứ Quý Đường & chính sách" (pages/VeTuQuyDuong.jsx).
// Số liệu (hộ kinh doanh, điện thoại, email, Zalo, địa chỉ, link bản đồ, giờ) lấy từ POS (`/quan`, `/gio-hoat-dong`) — trường nào trống thì ẨN dòng đó, không hiện "……".
import { useState } from 'react';
import { HKD, LIEN_HE, dungQuan, linkBct } from '../noiDung/lienHe.js';
import { linkZalo, linkBanDo } from '../dinhDang.js';
import { duongAppStore } from '../caiApp.js';
import { dungKho } from '../kho.js';
import { khoGioHoatDong } from '../gioHoatDong.js';
import { gioPhut } from '../gioVang.js';
import { coLienHe } from '../noiDung/lienHe.js';
import { nd, ndAnh, ndDau, ndHien, ndPhan } from '../noiDung/nd.js';
import Chu from './Chu.jsx';
import { bam } from './bam.js';
import { Ico } from './BieuTuong.jsx';
import { dongChinhSach } from '../chinhSach.js';
import '../giaoDien/phap_ly.css';

// Điều kiện giao dịch chung (KH-DKGD): các dòng nhóm Chính sách + Điều mỗi dòng mở + công tắc BAT_DIEU_KIEN ở src/chinhSach.js (cạnh PHIEN_BAN_CHINH_SACH).
// Công tắc tắt → 5 dòng của Điều kiện ẩn, nhóm Chính sách chỉ có Chính sách riêng tư (trang /dieu-kien-giao-dich vẫn mở được bằng đường dẫn).

const ngoai = { target: '_blank', rel: 'noopener noreferrer' };
/** Số giấy tờ bỏ cách / dấu để so (MST trùng số ĐKKD dù gõ khác cách → không lặp). */
const soGon = (x) => String(x || '').replace(/[^0-9A-Za-z]/g, '').toUpperCase();
/** Liên kết gọi: chỉ giữ số và dấu +. */
const telHref = (so) => `tel:${so.replace(/[^\d+]/g, '')}`;

/** Giờ mở cửa hôm nay của POS dạng HH:mm — POS trả "07:00" hoặc giờ đầy đủ "2026-12-14T07:00:00" (`dong` qua nửa đêm là ngày hôm sau) → lấy giờ:phút
 *  (KH-GIO-HN; dùng lại gioPhut của Giờ vàng). Chưa có / không đọc được → null (ẩn, không bịa). */
function dungGioHomNay() {
  const gh = dungKho(khoGioHoatDong);
  const mo = gioPhut(gh && gh.hom_nay && gh.hom_nay.mo), dong = gioPhut(gh && gh.hom_nay && gh.hom_nay.dong);
  return mo && dong ? { mo, dong } : null;
}

/** Các dòng Chính sách (khoá chữ + việc khi chạm): `mo(trang, tham)`. Dùng chung chân trang + trang Về Tứ Quý Đường. */
export const dsChinhSach = (mo) => dongChinhSach().map((x) => ({ khoa: x.khoa, chon: () => mo(x.trang, x.tham) }));
/** Các dòng Hỗ trợ khách hàng: Tra cứu đơn · Góp ý & khiếu nại (khi quán có cách liên hệ). */
export const dsHoTro = (mo) => [
  { khoa: 'pl.ht.don', chon: () => mo('donhang'), bt: 'package' },
  ...(coLienHe(LIEN_HE) ? [{ khoa: 'pl.ht.gopY', chon: () => mo('hotro'), bt: 'chat' }] : []),
];
export { dungGioHomNay };

/** Bốn nhóm → [{ id, t: khoá tiêu đề, dong: [phần tử] }]; nhóm không còn dòng nào bị bỏ. `mo(trang, tham)` mở một trang của App. */
export function dungNhomPhapLy(mo) {
  dungQuan();
  const pos = ndDau('ct.pos');
  const gio = dungGioHomNay();
  const { dienThoai, email, diaChi, banDo } = LIEN_HE;
  const zalo = linkZalo(LIEN_HE.zalo);
  const dong = (khoa, bien, k) => <div key={k || khoa} className="pl-d" {...ndDau(khoa)}>{ndPhan(khoa, bien)}</div>;
  const gt = (x) => <span key="x" {...pos}>{x}</span>;
  const link = (khoa, chon) => <button key={khoa} type="button" className="pl-l" {...ndDau(khoa)} {...bam(chon)}>{nd(khoa)}</button>;
  // Hộ kinh doanh ghi theo Giấy chứng nhận (KH-CHAN-TRANG-3, chủ quán 12.12 08:30): nhãn vàng đậm (mục ct.hkd.*) + giá trị POS; MST chỉ khi khác số ĐKKD; trường null → bỏ phần đó.
  const nhan = (khoa) => <b className="ct-nhan" {...ndDau(khoa)}>{nd(khoa)}</b>;
  const mst = HKD.mst && soGon(HKD.mst) !== soGon(HKD.soDk) ? HKD.mst : '';
  const capK = HKD.ngayCap && HKD.noiCap ? 'ct.hkd.cap' : HKD.ngayCap ? 'ct.hkd.capNgay' : HKD.noiCap ? 'ct.hkd.capNoi' : '';
  // KH-HKD-MST (chủ quán 13.12 17:12): ngày / nơi cấp ở cuối dòng số GCN / MST — số GCN ẩn (trùng MST) thì nối sau MST, không mất, không nhãn trống
  const cap = capK && <span {...ndDau(capK)}>{ndPhan(capK, { ngay: <span key="g" {...pos}>{HKD.ngayCap}</span>, noi: <span key="n" {...pos}>{HKD.noiCap}</span> })}</span>;
  const hkd = [
    HKD.ten && <div key="ten" className="pl-d pl-ten" {...pos}>{HKD.ten}</div>,
    diaChi && <div key="dc" className="pl-d">{nhan('ct.hkd.diaChi')} {gt(diaChi)}</div>,
    (HKD.soDk || mst) && (
      <div key="dk" className="pl-d">
        {HKD.soDk && <>{nhan('ct.hkd.dk')} {gt(HKD.soDk)}</>}
        {mst && <>{HKD.soDk && ' · '}{nhan(HKD.soDk ? 'ct.hkd.mst' : 'ct.hkd.mstDau')} {gt(mst)}</>}
        {cap}
      </div>
    ),
    HKD.daiDien && <div key="ch" className="pl-d">{nhan('ct.hkd.chuHo')} {gt(HKD.daiDien)}</div>,
    // Điện thoại · Email hiện sẵn (KH-CHAN-TRANG-4, chủ quán 13.12 15:06 — NĐ 52/2013 Điều 29: trang chủ có số điện thoại + thư điện tử); phần nào trống thì bỏ phần đó.
    (dienThoai || email) && (
      <div key="lh" className="pl-d">
        {dienThoai && <>{nhan('ct.hkd.dienThoai')} <a href={telHref(dienThoai)} {...pos}>{dienThoai}</a></>}
        {email && <>{dienThoai && ' · '}{nhan('ct.hkd.email')} <a href={`mailto:${email}`} {...pos}>{email}</a></>}
      </div>
    ),
  ];
  // Liên hệ: chỉ biểu tượng + giá trị (KH-CHAN-TRANG-3); chữ pl.lh.* thành nhãn đọc cho người khiếm thị (aria-label).
  const lhDong = (k, href, ico, khoa, x, them = {}) => (
    <a key={k} className="pl-d ct-lh" href={href} aria-label={nd(khoa, { x })} {...them} {...ndDau(khoa)}><Ico ten={ico} s={14} lop="ct-ico" />{gt(x)}</a>
  );
  const lh = [
    dienThoai && lhDong('dt', telHref(dienThoai), 'phone', 'pl.lh.dienThoai', dienThoai),
    email && lhDong('em', `mailto:${email}`, 'mail', 'pl.lh.email', email),
    zalo && lhDong('za', zalo.href, 'chat', 'pl.lh.zalo', zalo.chu, ngoai),
    gio && dong('pl.lh.gio', { mo: <span key="mo" {...pos}>{gio.mo}</span>, dong: <span key="dong" {...pos}>{gio.dong}</span> }),
    (banDo || diaChi) && <a key="bd" className="pl-l" href={banDo || linkBanDo(diaChi)} {...ngoai} {...ndDau('pl.lh.chiDuong')}>{nd('pl.lh.chiDuong')}</a>,
  ];
  const cs = dsChinhSach(mo).map((x) => link(x.khoa, x.chon));
  const ht = dsHoTro(mo).map((x) => link(x.khoa, x.chon));
  return [['hkd', 'pl.hkd.t', hkd], ['lh', 'pl.lh.t', lh], ['cs', 'pl.cs.t', cs], ['ht', 'pl.ht.t', ht]]
    .map(([id, t, ds]) => ({ id, t, dong: ds.filter(Boolean) }))
    .filter((g) => g.dong.length);
}

/** Một nhóm của chân trang: Hộ kinh doanh luôn mở. Kiểu B (KH-CHAN-TRANG-3): 3 nhóm còn lại là nút tròn một hàng, nội dung mở xuống NGUYÊN chiều ngang dưới hàng nút
 *  (CSS: display:contents + order), mỗi lúc một nhóm — `ChanTrang` giữ nhóm đang mở. */
function Gap({ g, moRa, chon }) {
  const luonMo = g.id === 'hkd';
  return (
    <section className={`ctw-gap ctw-${g.id}${luonMo || moRa ? ' mo' : ''}${luonMo ? ' luon' : ''}`}>
      {luonMo ? <Chu k={g.t} as="h4" />
        : <h4 {...ndDau(g.t)}><button type="button" aria-expanded={moRa} aria-controls={`ctw-bd-${g.id}`} onClick={chon}>{nd(g.t)}<span className="ctw-mui" aria-hidden="true">▾</span></button></h4>}
      <div className="ctw-bd" id={`ctw-bd-${g.id}`}>{g.dong}</div>
    </section>
  );
}

/** Biểu tượng "Đã thông báo Bộ Công Thương" — đúng như đoạn mã online.gov.vn cấp: ảnh của cổng, bấm mở trang xác nhận của cổng. Chưa dán link (chưa được duyệt) → không hiện gì. */
export function NhanBct() {
  const link = linkBct(nd('ct.bct.link')), anh = linkBct(nd('ct.bct.anh'));
  if (!link || !anh) return null;
  return <a className="nhan-bct" href={link} {...ngoai} {...ndDau('ct.bct.link')}><img src={anh} alt={nd('ct.bct.chu')} title={nd('ct.bct.chu')} loading="lazy" {...ndDau('ct.bct.anh')} /></a>;
}

/** Chân trang web: ≥ 1024 px 3 tầng kiểu B (KH-CHAN-TRANG-3); < 1024 px một dòng gọn `.ctw-gon` (chủ quán 12.12 08:41). `mo(trang, tham)` mở một trang của App. Ẩn khi tắt `hien.ct`. */
export function ChanTrang({ mo }) {
  const [moNhom, datMoNhom] = useState(null);
  const nhom = dungNhomPhapLy(mo);
  const pos = ndDau('ct.pos');
  const appStore = duongAppStore(nd('cai.appStore'));
  const zalo = linkZalo(LIEN_HE.zalo);
  if (!ndHien('hien.ct')) return null;
  const coBct = !!linkBct(nd('ct.bct.link'));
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
      <div className="ctw-giua"><div className="ctw-tr">{nhom.map((g) => <Gap key={g.id} g={g} moRa={moNhom === g.id} chon={() => datMoNhom(moNhom === g.id ? null : g.id)} />)}</div></div>
      {/* < 1024 px (chủ quán 12.12 08:41): khối trên ẩn (CSS) — chỉ MỘT dòng nhỏ: © + "Thông tin quán ›" mở trang Về Tứ Quý Đường (đủ thông tin hộ kinh doanh; khách vãng lai không vào Tài khoản) */}
      <div className="ctw-gon">
        {HKD.ten && <><span {...ndDau('ct.banQuyen')}>{ndPhan('ct.banQuyen', { ten: <span key="t" {...pos}>{HKD.ten}</span> })}</span><span aria-hidden="true"> · </span></>}
        <button type="button" className="ctw-gon-mo" {...ndDau('ct.gon.mo')} onClick={() => mo('vetqd')}>{nd('ct.gon.mo')}</button>
      </div>
      {(HKD.ten || coBct) && (
        <div className="ctw-duoi">
          <div className="ctw-tr">
            {/* Hàng dưới chỉ bản quyền (KH-CHAN-TRANG-3: số ĐKKD / MST đã ở khối Hộ kinh doanh, không lặp) */}
            {HKD.ten && <span className="ctw-bq" {...ndDau('ct.banQuyen')}>{ndPhan('ct.banQuyen', { ten: <span key="t" {...pos}>{HKD.ten}</span> })}</span>}
            <NhanBct />
          </div>
        </div>
      )}
    </footer>
  );
}
