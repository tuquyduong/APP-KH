import { dungCua, cuaToi, cuaDiem } from '../duLieuKhach.js';
import { useLayoutEffect, useRef, useState } from 'react';
import { loiChao, dinhDangSo } from '../dinhDang.js';
import { bayGio, coBayGio } from '../bayGio.js';
import { nhuCauCoMon } from '../menuLoc.js';
import { monNoiBat, dungNhuCauTuMenu } from '../monPos.js';
import { trongAppIphone } from '../iphone.js';
import { nd, ndNut, ndAnh, ndDs, ndHien, ndDau } from '../noiDung/nd.js';
import Chu from '../components/Chu.jsx';
import Man, { NutQR } from '../components/Man.jsx';
import MonO from '../components/MonO.jsx';
import TheHuongDan from '../components/TheHuongDan.jsx';
import BannerHomNay from '../components/BannerHomNay.jsx';
import TheMoi from '../components/TheMoi.jsx';
import { MaiThe, NhanTet, dipHienTai, tetCo } from '../components/DipLe.jsx';
import OTracNghiem from '../components/OTracNghiem.jsx';
import KhoiSap from '../components/KhoiSap.jsx';
import OGioVang, { dungCoGioVang } from '../components/OGioVang.jsx';
import { IcoVe } from '../components/BieuTuong.jsx';
import { GoiYHomNay } from '../components/KhoiGoiYMon.jsx';
import OKeHoach from '../components/OKeHoach.jsx';
import KhoaTienIch from '../components/KhoaTienIch.jsx';
import DaiCaiApp from '../components/DaiCaiApp.jsx';
import { dungKeHoach } from '../components/dungKeHoach.js';
import { homNayTuGio, ngayChuoi } from '../kehoach.js';
import { viecNgay, quaHan } from '../kehoachLap.js';
import { taoDuongDan } from '../duongDan.js';
import '../giaoDien/ke_hoach.css';
import { khoGioHoatDong, trangThaiQuan, baoNghi } from '../gioHoatDong.js';
import { dungKho } from '../kho.js';
import { tenXungHo } from '../noiDung/dangNhap.js';
import { dungGia } from '../heThong.js';
import { chuaHoiVien, hangCoGiam, nhacGiaHan, trangThaiTheUuDai } from '../giaHang.js';
import '../giaoDien/the_hang.css'; // KH-CHUA-HV-2: kiểu thẻ mờ "Chưa là hội viên" (#home .pc-mini.chua-hv)
import { Ico } from '../components/BieuTuong.jsx';
import { TheMoiBan } from '../components/MoiBanBe.jsx';
import { HangNhapMa } from './NhapMaBill.jsx';
import ChuongTin, { dungChuong } from '../components/ChuongTin.jsx';

// Trang chủ theo demo, đúng thứ tự khối. Khối thuộc VIỆC SAU để TRỐNG (không thay bằng gì):
//   Mời bạn bè, combo → sau khai trương. Thẻ "Xem cách dùng app" + "Bán chạy | Ưu đãi" (KH-ND-2) theo demo. Ô "Kế hoạch và nhắc việc" (KH-UI-5b) nằm cạnh thẻ hội viên như demo.
// Demo không có dòng "quán đang mở / đóng": thêm MỘT dòng nhỏ (kiểu `.sub`) dưới lời chào, chữ lấy từ `/gio-hoat-dong` (xem `## Phát hiện` của KH-UI-3a).
// Mọi chữ / ảnh / nút đọc qua nd() (danh mục src/noiDung/nd/trangChu.js); phần POS / tự tính gắn ndDau(<mục khoá>). Khối ẩn / hiện theo `hien.<mã SECS demo>`.
// Đầu Trang chủ (lời chào + QR + thẻ). Tách hai bản để chỉ khách ĐÃ đăng nhập mới gọi /toi và /diem.
// Nhắc gia hạn thẻ (KH-THE-1 D4) ngay dưới thẻ hội viên: hạng bán được còn ≤ NGAY_NHAC_GIA_HAN ngày (đếm theo giờ POS) → mở màn Hạng thành viên của hạng đó.
function NhacGiaHan({ hang, moHang }) {
  const { dsHang } = dungGia();
  const nh = ndHien('hien.nhacGiaHan') && coBayGio() ? nhacGiaHan(dsHang, hang, bayGio()) : null;
  if (!nh) return null;
  const k = nh.soNgay > 0 ? 'home.nhac.giaHan' : 'home.nhac.homNay';
  return <div className="nt-state" role="button" tabIndex={0} onClick={() => moHang(nh.id)} onKeyDown={(e) => { if (e.key === 'Enter') moHang(nh.id); }}><Ico ten="warning" s={16} /><div {...ndDau(k)}>{nd(k, { hang: nh.ten, so: nh.soNgay })}</div></div>;
}

// Tab món nổi bật đang chọn (Bán chạy nhất · Món mới) — nhớ trên máy như demo (tqd.homev); khoá của MÁY, không phải dữ liệu khách.
const KHOA_SEG = 'kh_trang_chu_seg';
const docSeg = () => { try { return localStorage.getItem(KHOA_SEG) || 'ban'; } catch { return 'ban'; } };
/** Tab đang chọn luôn nằm trong tầm nhìn khi thanh tab phải vuốt ngang (Trang chủ còn 2 tab từ góp ý 11:41 — giữ cho chữ to / màn hẹp): gọi khi đổi tab / đổi số tab. */
const hienTab = (el) => {
  const p = el && el.parentElement;
  if (!p || p.scrollWidth <= p.clientWidth) return;
  const r = el.getBoundingClientRect(), h = p.getBoundingClientRect();
  if (r.left < h.left || r.right > h.right) p.scrollLeft += r.left - h.left - 16; // chỉ cuộn khi tab bị khuất — tab đang thấy trọn thì không nhảy
};

function DauChung({ chao, moQR, the, ke, nhac, chuong }) {
  const gh = dungKho(khoGioHoatDong);
  const quan = trangThaiQuan(gh);
  const nghi = ndHien('hien.home.baoNghi') ? baoNghi(gh) : ''; // KH-NGHI-1: câu báo kỳ nghỉ sắp tới của POS, chỉ ở Trang chủ
  return (
    <>
      <div className="topbar">
        <div>
          <h1 {...ndDau('chao.dau')}>{chao}</h1>
          {tetCo('chao') ? <div className="sub tet-chao" {...ndDau(dipHienTai().dau('chao'))}>{dipHienTai().ao.chao}</div> : <Chu k="home.sub" as="div" className="sub" bien={{ khauHieu: nd('brand.slogan') }} />}
          {quan && (quan.dangMo ? <Chu k="home.mo" as="div" className="sub" /> : <div className="sub" {...ndDau('home.quan')}>{quan.thongBao}</div>)}
          {nghi && <div className="sub bao-nghi" {...ndDau('home.baoNghi')}>{nghi}</div>}
        </div>
        <div className={`topbar-right${chuong ? ' co-chuong' : ''}`}><NutQR moQR={moQR} />{chuong}</div>
      </div>
      <DaiCaiApp />
      {ndHien('hien.home.guide') && <TheHuongDan />}
      <div className="top-row">{ndHien('hien.home.member') && the}{ndHien('hien.home.cal') && ke}</div>
      {nhac}
    </>
  );
}

// Ô Kế hoạch và nhắc việc (demo utilCal) bọc KhoaTienIch: chưa đăng nhập → mờ + khoá, chạm → đăng nhập rồi về /kehoach. Chưa đăng nhập không đếm việc (số của khách trước).
function OKeHoachTrangChu({ dangNhap, daBiet, moKeHoach, moDangNhapTai }) {
  const { bang } = dungKeHoach(daBiet);
  const homNay = homNayTuGio(bayGio());
  const so = dangNhap && daBiet ? viecNgay(bang, ngayChuoi(homNay)).filter((v) => !v.xong).length : null;
  const qua = dangNhap && daBiet ? quaHan(bang, homNay).length : 0; // số đỏ nhỏ: việc quá hạn (KH-UI-5c D1)
  return (
    <KhoiSap k="hien.home.cal"><KhoaTienIch dangNhap={dangNhap} tiep={taoDuongDan('kehoach')} moDangNhap={moDangNhapTai}>
      <OKeHoach homNay={homNay} soViec={so} quaHan={qua} mo={moKeHoach} />
    </KhoaTienIch></KhoiSap>
  );
}

function DauHoiVien({ moQR, moUuDai, ke, moHang, chuong }) {
  const toi = dungCua(cuaToi);
  const diem = dungCua(cuaDiem);
  const hang = toi.dl && toi.dl.khach.hang; // null = chưa có hạng → không hiện nhãn hạng
  dungKho(khoGioHoatDong); // vẽ lại mỗi khi POS báo giờ (bayGio() đổi theo `bay_gio` của POS, KHÔNG theo đồng hồ máy)
  const k = toi.dl && toi.dl.khach;
  const { dsHang } = dungGia();
  // KH-CHUA-HV-2 (chủ quán 19.12): khách chưa là hội viên → thẻ MỜ + "Chưa là hội viên" (điểm vẫn rõ), chạm → Hạng thành viên. Cùng quy tắc với Ưu đãi / Tài khoản.
  const chuaHv = chuaHoiVien(toi.dl, dsHang, bayGio()) && ndHien('hien.ud.the.mo');
  const moThe = chuaHv ? () => moHang() : moUuDai;
  // Nhãn "Hạng …" chỉ khi hạng CÒN hạn (cùng trangThaiTheUuDai với Ưu đãi): /toi còn trả hạng đã quá hạn → không vừa "Chưa là hội viên" vừa "Hạng Vàng"
  const ttHang = hang && trangThaiTheUuDai(hangCoGiam(dsHang), hang, bayGio()); // hangCoGiam(không mảng) = [] → quá hạn ra null (như Ưu đãi)
  const hienHang = !!ttHang && ttHang.kieu !== 'chua';
  return (
    <DauChung
      chao={loiChao(coBayGio() ? bayGio() : '', tenXungHo(k && k.xung_ho), k && k.ten)}
      moQR={moQR}
      ke={ke}
      chuong={chuong}
      nhac={<NhacGiaHan hang={hang} moHang={moHang} />}
      the={(
        <div className={`points-card pc-mini${chuaHv ? ' chua-hv' : ''}`} role="button" tabIndex={0} onClick={moThe} onKeyDown={(e) => { if (e.key === 'Enter') moThe(); }}>
          <MaiThe />
          <div className="card-top">
            <div className="hang-logo"><img className="tqd-logo tqd-mini" src={ndAnh('home.logo')} alt="" {...ndDau('home.logo')} /><div className="brand"><Chu k="home.the.nhan" /><Chu k="home.the.phu" as="small" /></div></div>
          </div>
          {chuaHv && <div className="hv-mo"><Chu k="home.the.chuaHv" as="b" /><Chu k="home.the.chuaHv.p" as="small" /></div>}
          <div className="card-bottom">
            <div>
              {hienHang && <div className="tier" {...ndDau('home.hang.ten')}><IcoVe ten="crown" s={12} /> <Chu k="home.hang" bien={{ hang: hang.ten }} /></div>}
              <div className="num" {...ndDau('home.diem.so')}>{diem.dl ? dinhDangSo(diem.dl.points) : '—'} <Chu k="home.diem" /></div>
            </div>
          </div>
        </div>
      )}
    />
  );
}

/** Hình ô nhu cầu: có ảnh riêng (POS) → ảnh tròn; không ảnh / ảnh lỗi → biểu tượng của nhu cầu. */
function AnhNhuCau({ nhu }) {
  const [loi, datLoi] = useState('');
  if (nhu.anh && loi !== nhu.anh) return <div className="em ph-need"><img className="need-ph" src={nhu.anh} alt="" loading="lazy" onError={() => datLoi(nhu.anh)} /></div>;
  return <div className="em ph-need ph-ico"><Ico ten={nhu.bieuTuong} s={34} /></div>;
}

// `menu` = menu của App (tải một chỗ, kể cả khi chưa đăng nhập). Chưa đăng nhập: "Chào bạn!" + thẻ mời thay thẻ hội viên; khối cần dữ liệu riêng của khách bị ẩn.
export default function TrangChu({ quangCao, moQuangCao, menu, dangNhap, daBiet = false, klLuu, moQR, moMenu, moGioVang, moUuDai, moDangNhap, moDangNhapTai, moTracNghiem, moKeHoach, locNhuCau, chonMon, moHang, moMoiBan, moVe, moHopTin, moNhapMa }) {
  const ds = menu.dl ? menu.dl.data : [];
  const ke = <OKeHoachTrangChu dangNhap={dangNhap} daBiet={daBiet} moKeHoach={moKeHoach} moDangNhapTai={moDangNhapTai} />;
  const nhuCau = nhuCauCoMon(dungNhuCauTuMenu(menu.dl), ds); // nhu cầu do quán đặt ở POS (nhu_cau_ds), đúng thứ tự POS
  const noiBat = monNoiBat(ds); // Bán chạy · Món mới (Trang chủ dùng 2 nhóm này) theo `ma` nhãn POS (v52, KH-NHAN-MON); POS chưa có nhãn → tab ẩn
  const [chonSeg, datSegMay] = useState(docSeg);
  const datSeg = (ma) => { datSegMay(ma); try { localStorage.setItem(KHOA_SEG, ma); } catch { /* kho chặn: chỉ nhớ lượt này */ } };
  // Tab món nổi bật (chủ quán 11.12): theo nhãn POS; tab không có món ẩn; mọi tab dạng lưới 2 cột như Menu.
  // KH-UUDAI-GON PA-A (12.12): bỏ tab "Ưu đãi nhiều nhất" — món đang giảm đã có ở lưới "Ưu đãi mới" của tab Ưu đãi. Chỉ còn MỘT nhóm → tiêu đề khối (.sec-head), không nút tab đơn độc.
  // Góp ý 11:21 + 11:41: Trang chủ CHỈ 2 tab Bán chạy nhất · Món mới (Hot / Đặc biệt bỏ khỏi Trang chủ — vẫn ở Menu); mỗi tab có công tắc /admin `hien.home.tab.<ma>`; tab không món tự ẩn.
  const seg = [['ban', 'home.seg.ban', noiBat.ban], ['moi', 'home.seg.moi', noiBat.moi]].filter((x) => x[2].length > 0 && ndHien(`hien.home.tab.${x[0]}`));
  const dangSeg = seg.some((x) => x[0] === chonSeg) ? chonSeg : seg.length ? seg[0][0] : '';
  const thanhTab = useRef(null);
  useLayoutEffect(() => { const p = thanhTab.current; hienTab(p && p.querySelector('button.on')); }, [dangSeg, seg.length]); // cả khi tải lại mà tab đã nhớ nằm cuối (soát vòng 3)
  const fmore = ndNut('home.fmore', moTracNghiem ? '' : 'tracnghiem');
  const coGv = dungCoGioVang(); // hook — gọi mọi lượt vẽ
  const hienGv = ndHien('hien.home.gv') && coGv; // PA-A: ô Giờ vàng CHỈ khi Giờ vàng đang chạy (không ô mờ "Hiện chưa có")
  const DICH = { menu: moMenu, giovang: moGioVang, tracnghiem: moTracNghiem, kehoach: moKeHoach, uudai: moUuDai, hang: moHang }; // mọi mã trong DICH (noiDung/nd/index.js)
  const di = (dich) => () => DICH[dich]();
  const moi = { tieuDe: nd('home.moi.t'), phu: nd('home.moi.p'), nut: nd('home.moi.nut') };
  const { bang: keHoach } = dungKeHoach(daBiet);
  const ch = dungChuong(dangNhap);
  const chuong = moHopTin && ch.hien ? <ChuongTin so={ch.so} mo={moHopTin} /> : null; // KH-THONG-BAO: chuông hộp tin (demo .icon-btn) — ẩn khi quán tắt / chưa có dữ liệu / không thuộc phiên

  return (
    <Man id="home">
      {dangNhap
        ? <DauHoiVien moQR={moQR} moUuDai={moUuDai} ke={ke} moHang={moHang} chuong={chuong} />
        : <DauChung chao={loiChao('', '', '')} moQR={moQR} chuong={chuong} the={<TheMoi chu={moi} khoa={{ tieuDe: 'home.moi.t', phu: 'home.moi.p', nut: 'home.moi.nut', anh: 'home.logo' }} anh={ndAnh('home.logo')} moDangNhap={moDangNhap} />} ke={ke} />}

      {ndHien('hien.home.hb') && (
      <div className="hb-one">
        <NhanTet />
        <div id="todayHome"><BannerHomNay anh={ndAnh('today.bg')} qc={quangCao} chon={!quangCao.dich ? null : quangCao.macDinh ? di(quangCao.dich) : moQuangCao} /></div>
        {/* App Android ẩn phần thể trạng → App không đưa moTracNghiem: chỉ còn ô Giờ vàng, không có thì bỏ luôn khung (KH-AND-6) */}
        {moTracNghiem ? (
        <div className={`hb-tiles${hienGv && ndHien('hien.home.quiz') ? '' : ' mot'}`}>{hienGv && <OGioVang mo={moGioVang} />}{ndHien('hien.home.quiz') && <OTracNghiem dangNhap={dangNhap} klLuu={klLuu} mo={moTracNghiem} moDangNhap={moDangNhapTai} />}</div>
        ) : hienGv && <div className="hb-tiles mot"><OGioVang mo={moGioVang} /></div>}
      </div>
      )}

      {moNhapMa && ndHien('hien.home.nhapMa') && <div className="nmb-home"><HangNhapMa mo={moNhapMa} /></div>}

      <GoiYHomNay dangNhap={dangNhap} klLuu={klLuu} ds={ds} chonMon={chonMon} moKetQua={moTracNghiem} />

      {ndHien('hien.home.needs') && nhuCau.length > 0 && (
        <>
          <div className="sec-head"><Chu k="home.needs" as="h2" /></div>
          <div className="need-grid" {...ndDau('home.need')}>
            {nhuCau.map((n) => (
              <div key={n.ma} className="need" role="button" tabIndex={0} onClick={() => locNhuCau(n.ma)} onKeyDown={(e) => { if (e.key === 'Enter') locNhuCau(n.ma); }}>
                <AnhNhuCau nhu={n} />
                <div className="t">{n.ten}</div>
              </div>
            ))}
          </div>
          <Chu k="home.disc" as="div" className="care-disclaimer" />
        </>
      )}

      {ndHien('hien.home.feat') && seg.length > 0 && (
        <>
          {seg.length === 1 ? <div className="sec-head"><h2 {...ndDau(seg[0][1])}>{nd(seg[0][1])}</h2></div> : (
            <div className="hseg" role="tablist" aria-label={nd('home.feat')} ref={thanhTab}>
              {seg.map(([ma, k]) => <button type="button" role="tab" key={ma} aria-selected={dangSeg === ma} className={dangSeg === ma ? 'on' : ''} onClick={() => datSeg(ma)} {...ndDau(k)}>{nd(k)}</button>)}
            </div>
          )}
          <div className="grid2" {...ndDau('home.mon')}>
            {(seg.find((x) => x[0] === dangSeg) || seg[0])[2].map((m) => <MonO key={m.ma} mon={m} chon={chonMon} />)}
          </div>
          <div className="more-l"><span role="button" tabIndex={0} onClick={di(fmore.dich)} onKeyDown={(e) => { if (e.key === 'Enter') di(fmore.dich)(); }} {...ndDau('home.fmore')}>{fmore.chu}</span></div>
        </>
      )}
      {dangNhap && moMoiBan && ndHien('hien.home.ref') && <KhoiSap k="hien.home.ref"><TheMoiBan mo={moMoiBan} /></KhoiSap>}
      {/* KH-PHAP-LY-1: trong App iPhone không có chân trang web → lối vào thông tin người bán cho cả khách chưa đăng nhập (Tài khoản cần đăng nhập) */}
      {trongAppIphone() && moVe && <div className="more-l"><span role="button" tabIndex={0} onClick={moVe} onKeyDown={(e) => { if (e.key === 'Enter') moVe(); }} {...ndDau('ve.trangChu')}>{nd('ve.trangChu')}</span></div>}
    </Man>
  );
}
