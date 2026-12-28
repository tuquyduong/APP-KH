import { useEffect, useMemo, useRef, useState } from 'react';
import { dinhDangNgay, dinhDangGia } from '../dinhDang.js';
import { ngam } from '../api.js';
import { slug } from '../duongDan.js';
import { timMon, locTheoNhuCau, nhuCauCoMon, nhomTheoTen, khoaNhom, bieuTuongNhom, NHOM_MAC_DINH, anhNhomPos } from '../menuLoc.js';
import Man, { NutQR } from '../components/Man.jsx';
import TrangTai from '../components/TrangTai.jsx';
import MonO, { AnhPos } from '../components/MonO.jsx';
import { Ico, IcoVe, En, Med, DenLong } from '../components/BieuTuong.jsx';
import GvDem from '../components/GvDem.jsx';
import { dungGia } from '../heThong.js';
import Chu from '../components/Chu.jsx';
import { nd, ndPhan, ndDau, ndHien, ndDs, ndChon } from '../noiDung/nd.js';
import { hangMenuThe, giaCot, gvCuaMon } from '../giaHang.js';
import { khoaGiam } from '../gioVang.js';
import { TheHoiVienChung } from '../components/TheHoiVien.jsx';
import { cuaGoiNap } from '../duLieuKhach.js';
import { dungKho } from '../kho.js';
import { dungNhuCauTuMenu, monNoiBat } from '../monPos.js';
import { dungUuDai } from '../components/KhoiGoiYMon.jsx';
import { xepNhomHL, nhomDangXemHL, MA_BAN_CHAY, MA_UU_DAI, MA_MOI, MA_HOT, MA_DAC_BIET, MA_TAT_CA_HL } from '../menuHL.js';
import { NutChonNhomHL, TamChonNhomHL, ThanhTimHL } from '../components/MenuHL.jsx';
import { goiNapDs } from '../viTien.js';
import KhoiGoiNap from '../components/KhoiGoiNap.jsx'; // KH-NAP-UUDAI: nhóm Nạp tiền vào ví — khối dùng chung với tab Ưu đãi
import { KhoiCombo } from '../components/ComboO.jsx';
import { docComboDs, timCombo } from '../combo.js';
import '../giaoDien/vi_tien.css';
import '../giaoDien/menu_nap.css';
import '../giaoDien/anh_pos.css'; // ảnh gói nạp POS (vt-goi-anh) — KH-HD-43
import '../giaoDien/menu_deu.css'; // cân đối thẻ món / ô nhóm — CSS toàn cục: Trang chủ (cùng MonO) cũng hưởng

// Menu theo demo: ô tìm + lưới ô nhóm món (nhóm của POS) + lưới món theo nhóm. Màn này luôn được giữ nguyên khi vào một món rồi quay lại
// (App giữ nó trong cây, chỉ ẩn) nên ô tìm, nhóm đang chọn và vị trí cuộn còn nguyên. Topping của demo → TOPPING-1.
// Ô "Giờ vàng" (đường dẫn /menu/gio-vang) chỉ có khi POS báo Giờ vàng bật và có món ghép được với menu.
const GV_SLUG = 'gio-vang';
// Nhóm "Thẻ thành viên" (KH-THE-1 E1): App tự ghép từ /hang (hạng bán được) — không phải nhóm món POS, tìm món không ra thẻ; bấm thẻ → màn Hạng thành viên.
const THE_SLUG = 'the-thanh-vien';
// Nhóm "Nạp tiền vào ví" (KH-NAP-2): mỗi gói của /goi-nap một thẻ + nút Nạp → Thanh toán nạp (luồng KH-NAP-1); cùng khuôn nhóm Thẻ — ô riêng, không phải nhóm món POS.
const NAP_SLUG = 'nap-tien';
// Nhóm "Combo" (KH-COMBO-1, chủ quán 28.12): đứng ĐẦU các ô / nhóm; khối thẻ combo hiện trên cùng ở màn Menu mở đầu và "Tất cả". Không phải nhóm món POS (`combo[]` riêng).
const CB_SLUG = 'combo';
const TAT_CA = { id: '', ic: NHOM_MAC_DINH.ic }; // chữ "Tất cả" đọc từ danh mục (menu.tatCa) khi vẽ
// Khoá chữ đếm ngược đang hiện (khớp chuGioVang, gioVang.js); ô nhóm chưa tới giờ chỉ hiện giờ mở → số tự tính, khoá 🔒.
const khoaDem = (tt, kieu) => ({ dang: 'gv.dem.con', cho: 'gv.dem.sap', sau: 'gv.dem.xong' }[tt.pha] || (kieu === 'tile' ? 'menu.gv.dem' : kieu === 'long' ? 'gv.dem.moSau' : 'gv.dem.mo'));
const LECH_CUON_NHOM = 60; // chừa chỗ cho thanh nhóm thu nhỏ khi nhảy tới lưới (demo catPick)
const ANH_NHOM = ndDau('menu.nhom.anh'); // ảnh nhóm / ô cố định của POS (v43) — mục khoá 🔒 POS
/** Hình của một ô / tiêu đề nhóm: ảnh POS (`o.anh`) nếu có, ảnh lỗi / không có → biểu tượng cũ (ví nét đơn cho ô Nạp, men cho ô khác). */
export const HinhO = ({ o, s }) => <AnhPos duong={o.anh} s={s} dau={ANH_NHOM} thay={o.med ? <Med ten={o.med} s={s} /> : o.ve ? <IcoVe ten={o.ve} s={s} lop="mn-nap-ico" /> : <En ten={o.ic} s={s} />} />;

// `nhomSlug` = nhóm đang chọn lấy từ đường dẫn (/menu/<nhom>); chọn nhóm khác → doiNhom(slug) thay đường dẫn, không thêm lịch sử.
export default function Menu({ tai, hien, lanVao, nhuCau, boNhuCau, chonNhuCau, chonMon, moQR, nhomSlug: slugDuong, doiNhom, moHang, moNapGoi, moCombo }) {
  // Menu được giữ trong cây nên hỏi lại menu mỗi lần khách BẤM tab Menu (lanVao tăng; menu lấy chưa quá 5 phút thì dungMenu bỏ qua); quay lại từ màn con thì giữ nguyên.
  const lanTruoc = useRef(lanVao);
  useEffect(() => {
    if (lanTruoc.current !== lanVao) { lanTruoc.current = lanVao; (tai.dl ? ngam(tai.taiLai) : tai.taiLai()); } // đã có menu: lấy mới ngầm (KH-NHANH-2)
  }, [lanVao, tai.taiLai]);
  const [tu, datTu] = useState('');
  const hl = ndHien('menu.kieuHL'); // KH-MENU-HL: Kiểu Menu ở /admin (Hiện tại / Highlands) — nằm trong nội dung có phiên bản
  const [tim, datTim] = useState(false); // kiểu Highlands: đang ở chế độ tìm (nút 🔍)
  const [moTam, datMoTam] = useState(false); // kiểu Highlands: tấm chọn nhóm đang mở
  const [mini, datMini] = useState(false);
  const oNhom = useRef(null);
  const luoi = useRef(null);
  // Món hết hàng KHÔNG ẩn (chủ quán 06.12): thẻ làm mờ + "Đã bán hết"; nhóm toàn món hết vẫn có ô + khối.
  const ds = tai.dl ? tai.dl.data : [];
  const anh = useMemo(() => anhNhomPos(tai.dl), [tai.dl]); // ảnh nhóm + ô cố định + thứ tự nhóm dự phòng (hẹn v43); POS cũ → rỗng = như cũ
  const dsNhuCau = dungNhuCauTuMenu(tai.dl); // nhu cầu do quán đặt ở POS (nhu_cau_ds), cùng nguồn với Trang chủ

  useEffect(() => {
    const el = oNhom.current;
    if (!el || typeof IntersectionObserver !== 'function') return undefined;
    const io = new IntersectionObserver((es) => es.forEach((e) => datMini(!e.isIntersecting && e.boundingClientRect.top < 0)), { root: el.closest('.screens'), threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [tai.dl]);

  const chonNhom = (id) => {
    doiNhom(id ? slug(id) : '');
    requestAnimationFrame(() => {
      const g = luoi.current; const sc = g && g.closest('.screens');
      if (!g || !sc) return;
      const lech = g.getBoundingClientRect().top - sc.getBoundingClientRect().top;
      if (lech < LECH_CUON_NHOM) sc.scrollTop += lech - LECH_CUON_NHOM;
    });
  };

  const { tt, maGv, coMenu, dsHang } = dungGia();
  // Kiểu Highlands: nhóm đặc biệt (cùng nguồn với tab món nổi bật ở Trang chủ) + thứ tự nhóm của /admin (menu.hl.thuTu); nhóm đầu = nhóm khách thấy khi mở Menu.
  // `anh` = ảnh POS của nhóm (o_co_dinh, hẹn ANH-O-2 — KH-ANH-NHAN); trống → biểu tượng `med`. Nút chọn, tấm, tiêu đề nhóm cùng vẽ qua HinhO.
  const noiBat = monNoiBat(ds); // theo `ma` nhãn POS (v52, KH-NHAN-MON)
  const uuDai = dungUuDai(ds).map((x) => x.mon); // hook — gọi mọi lần vẽ (cả kiểu cũ)
  const dacBiet = !hl ? [] : [
    { id: MA_BAN_CHAY, ten: nd('menu.hl.banChay'), khoa: 'menu.hl.banChay', med: 'coffee', anh: anh.dacBiet.ban_chay, mon: noiBat.ban },
    { id: MA_UU_DAI, ten: nd('menu.hl.uuDai'), khoa: 'menu.hl.uuDai', med: 'ticket', anh: anh.dacBiet.uu_dai, mon: uuDai },
    { id: MA_MOI, ten: nd('menu.hl.moi'), khoa: 'menu.hl.moi', med: 'gift', anh: anh.dacBiet.moi, mon: noiBat.moi },
    { id: MA_HOT, ten: nd('menu.hl.hot'), khoa: 'menu.hl.hot', med: 'bag', anh: anh.dacBiet.hot, mon: noiBat.hot },
    { id: MA_DAC_BIET, ten: nd('menu.hl.db'), khoa: 'menu.hl.db', med: 'package', anh: anh.dacBiet.dac_biet, mon: noiBat.dacBiet },
  ];
  const dsThe = ndHien('hien.menu.the') ? hangMenuThe(dsHang) : []; // bán được trước, thẻ khách hàng đặc biệt (chỉ cấp) cuối
  // Gói nạp: lần đầu + MỖI lần bấm tab Menu (Menu nằm trong cây, không tự gắn lại) hỏi POS NGẦM (bản mới dưới 5 phút thì bỏ qua; lỗi → hỏi lại). Lỗi / chưa tải → rỗng → ẩn lặng.
  useEffect(() => { ngam(() => cuaGoiNap.napNeuCu()); }, [lanVao]);
  const dsGoi = goiNapDs(dungKho(cuaGoiNap.kho).dl);
  const coNap = dsGoi.length > 0 && ndHien('hien.vt.nap') && ndHien('hien.menu.nap');
  const coGv = !!tt && (!coMenu || maGv.size > 0); // Giờ vàng tắt / không món ghép được → ẩn mọi chỗ
  // Ô nhóm theo MÃ POS; mã có đường dẫn trùng ô riêng của App (hoặc rỗng) không có ô — nhóm vẫn hiện ở "Tất cả".
  const nhomCo = nhomTheoTen(ds, anh.thuTu).map(([ten, , id]) => ({ id, ten, ic: bieuTuongNhom(ten).ic, anh: anh.nhom.get(id) })).filter((n, i, a) => { const s = slug(n.id); return s && s !== GV_SLUG && s !== THE_SLUG && s !== NAP_SLUG && s !== CB_SLUG && a.findIndex((x) => slug(x.id) === s) === i; }); // hai mã cùng đường dẫn: chỉ ô đầu
  const oThe = dsThe.length ? [{ id: THE_SLUG, ten: nd('menu.the.ten'), ic: 'member', khoa: 'menu.the.ten', anh: anh.the }] : [];
  const oNap = coNap ? [{ id: NAP_SLUG, ten: nd('menu.nap.ten'), ve: 'wallet', khoa: 'menu.nap.ten', anh: anh.nap }] : []; // biểu tượng ví nét đơn có sẵn (IcoVe wallet — cùng chiếc ví của màn Ví); bộ En men không có ví
  const dsCombo = useMemo(() => (moCombo ? docComboDs(tai.dl) : []), [tai.dl, !!moCombo]);
  const coCombo = dsCombo.length > 0 && ndHien('hien.menu.combo');
  const oCombo = coCombo ? [{ id: CB_SLUG, ten: nd('menu.cb.ten'), ic: 'gaiwan', khoa: 'menu.cb.ten' }] : [];
  const dsXep = hl ? xepNhomHL(ndDs('menu.hl.thuTu'), dacBiet, nhomCo) : [];
  const oChon = hl ? [...oCombo, ...dsXep, ...oThe, ...oNap, { ...TAT_CA, id: MA_TAT_CA_HL, ten: nd('menu.tatCa'), anh: anh.tatCa }] : [...oCombo, ...nhomCo, ...oThe, ...oNap, { ...TAT_CA, ten: nd('menu.tatCa'), anh: anh.tatCa }];
  const nhomSlug = hl ? (nhuCau && !slugDuong ? '' : nhomDangXemHL(slugDuong, dsXep)) : slugDuong; // lọc nhu cầu (chạm từ Trang chủ) → lọc trên Tất cả như kiểu cũ // kiểu Highlands: /menu trống → nhóm đầu; /menu/tat-ca → Tất cả
  const dbXem = hl ? dacBiet.find((d) => d.id === nhomSlug) : null;
  const chonGv = coGv && nhomSlug === GV_SLUG;
  const chonCombo = coCombo && nhomSlug === CB_SLUG;
  const chonThe = oThe.length > 0 && nhomSlug === THE_SLUG;
  const chonNap = oNap.length > 0 && nhomSlug === NAP_SLUG;
  const nhom = chonGv ? GV_SLUG : chonCombo ? CB_SLUG : chonThe ? THE_SLUG : chonNap ? NAP_SLUG : dbXem ? dbXem.id : (nhomCo.find((n) => slug(n.id) === nhomSlug) || TAT_CA).id;
  // Kiểu Highlands: nhóm đang xem (cho nút chọn) + danh sách của tấm (Giờ vàng đứng đầu khi đang có; Tất cả mang mã "tat-ca").
  const oGv = coGv ? [{ id: GV_SLUG, ten: nd('menu.gv.ten'), khoa: 'menu.gv.ten', gv: true }] : [];
  const oTam = hl ? [...oGv, ...oChon] : [];
  const oDangXem = !hl ? null : oTam.find((o) => (o.id === MA_TAT_CA_HL ? '' : o.id) === nhom) || oTam[oTam.length - 1];
  const q = tu.trim();
  let loc = nhuCau ? locTheoNhuCau(ds, nhuCau) : ds;
  loc = timMon(loc, tu);
  if (chonGv && !q) loc = loc.filter((m) => gvCuaMon(tt, maGv, m)); // v62: cùng luật với thẻ món / Ưu đãi (bỏ món POS báo trước giá null)
  else if (dbXem && !q) { const co = new Set(loc.map((m) => m.ma)); loc = dbXem.mon.filter((m) => co.has(m.ma)); } // nhóm đặc biệt: giữ thứ tự của nhóm (bán chạy / tiền giảm)
  else if (nhom && !q) loc = loc.filter((m) => khoaNhom(m) === nhom);
  const chonKhoi = (chonThe || chonNap) && !q || chonCombo && !q; // ô thẻ / ô nạp / ô combo đang chọn, chưa tìm: chỉ hiện khối riêng, không lưới món
  if (chonKhoi) loc = [];
  const phan = q ? [[null, loc]] : chonGv ? [[GV_SLUG, loc]] : dbXem ? [[dbXem.ten, loc, dbXem.id]] : chonThe || chonNap || chonCombo ? [] : nhomTheoTen(loc, anh.thuTu);
  const hienThe = !q && !nhuCau && (chonThe || !nhom) && dsThe.length > 0; // nhóm thẻ: khi chọn ô thẻ, và ở cuối "Tất cả"; không khi đang tìm / lọc nhu cầu
  const hienNap = !q && !nhuCau && (chonNap || !nhom) && coNap; // như nhóm thẻ: khi chọn ô Nạp, và ở cuối "Tất cả" (sau nhóm thẻ)
  // Khối combo trên cùng: màn Menu mở đầu (đường dẫn trống), "Tất cả", ô Combo; đang tìm thì chỉ combo khớp tên; lọc nhu cầu thì ẩn (combo không gắn nhu cầu).
  const comboHien = !coCombo || nhuCau ? [] : q ? timCombo(dsCombo, q) : chonCombo || !slugDuong || !nhom ? dsCombo : [];
  const conHang = ds.filter((m) => m.con_hang !== false).length;
  const nhanNhuCau = (dsNhuCau.find((n) => n.ma === nhuCau) || { ten: '' }).ten; // `ma` để lọc, `ten` để hiện (một nguồn với Trang chủ)

  return (
    <Man id="catalog" hien={hien}>
      {hl && tim ? <ThanhTimHL tu={tu} datTu={datTu} dong={() => { datTu(''); datTim(false); }} /> : (
      <div className="topbar">
        <div><Chu k="menu.tieuDe" as="h1" />{tai.dl && (tai.cu ? <Chu k="menu.giaCu" as="div" className="sub" bien={{ ngay: dinhDangNgay(tai.luc) }} /> : <Chu k="menu.conMon" as="div" className="sub" bien={{ so: conHang }} />)}</div>
        <div className="hl-nut-dau">{hl && <button type="button" className="qr-header-btn hl-tim-nut" aria-label={nd('menu.hl.tim')} {...ndDau('menu.hl.tim')} onClick={() => datTim(true)}><Ico ten="search" s={20} /></button>}<NutQR moQR={moQR} /></div>
      </div>
      )}
      {/* Chế độ sửa (/admin): nhãn chỉ hiện khi đang sửa — chạm ✎ mở mục "Kiểu Menu" (khách không thấy) */}
      <div className="cms-chi" {...ndDau('menu.kieuHL')}>{nd('menu.kieuHL.chi', { kieu: ndChon('menu.kieuHL') })}</div>
      <div className={`active-filter-bar${nhuCau ? ' show' : ''}`}>
        <span {...ndDau('menu.dangLoc')}>{ndPhan('menu.dangLoc', { nhuCau: nhanNhuCau })}</span>
        <span className="x" role="button" tabIndex={0} onClick={boNhuCau} onKeyDown={(e) => { if (e.key === 'Enter') boNhuCau(); }} {...ndDau('menu.xoaLoc')}>{nd('menu.xoaLoc')} <Ico ten="close" s={12} /></span>
      </div>
      {!hl && (
      <div className="search-box">
        <Ico ten="search" s={16} />
        <input type="text" enterKeyHint="search" aria-label={nd('menu.timAria')} placeholder={nd('menu.timGoiY')} {...ndDau('menu.timGoiY')} value={tu} onChange={(e) => datTu(e.target.value)} />
      </div>
      )}
      {hl && !tim && tai.dl && <NutChonNhomHL o={oDangXem} Hinh={HinhO} mo={() => datMoTam(true)} />}
      {hl && moTam && <TamChonNhomHL ds={oTam} dangChon={nhom || MA_TAT_CA_HL} Hinh={HinhO} chon={(o) => { boNhuCau(); chonNhom(o.id); }} nhuCau={nhuCau} dsNhuCau={nhuCauCoMon(dsNhuCau, ds) /* N1: như Trang chủ — nhu cầu không có món thì không liệt kê */} chonNhuCau={(ma) => { chonNhom(MA_TAT_CA_HL); chonNhuCau(ma); }} dong={() => datMoTam(false)} />}
      <TrangTai tai={{ ...tai, taiLai: () => tai.taiLai(true) }}>
        {() => (
          <>
            {!hl && <>
            <div className="cat-tiles" ref={oNhom}>
              {coGv && (
                <div className={`ct gv${tt.pha === 'dang' ? ' live' : ''}${chonGv ? ' on' : ''}`} role="button" tabIndex={0} onClick={() => chonNhom(GV_SLUG)} onKeyDown={(e) => { if (e.key === 'Enter') chonNhom(GV_SLUG); }}>
                  <DenLong s={34} /><b {...ndDau('menu.gv.ten')}>{nd('menu.gv.ten')}</b><small {...ndDau(khoaDem(tt, 'tile'))}><GvDem kieu="tile" /></small>
                </div>
              )}
              {oChon.map((o) => (
                <div key={o.id || 'tat-ca'} className={`ct${nhom === o.id ? ' on' : ''}`} role="button" tabIndex={0} onClick={() => chonNhom(o.id)} onKeyDown={(e) => { if (e.key === 'Enter') chonNhom(o.id); }}>
                  <HinhO o={o} s={34} /><b {...ndDau(o.khoa || (o.id ? 'menu.nhom' : 'menu.tatCa'))}>{o.ten}</b>
                </div>
              ))}
            </div>
            <div className="cat-mini-wrap">
              <div className={`cat-mini${mini ? ' show' : ''}`}>
                {coGv && (
                  <div className={`cm${chonGv ? ' on' : ''}${tt.pha === 'dang' ? ' live' : ''}`} role="button" tabIndex={0} title={nd('menu.gv.ten')} aria-label={nd('menu.gv.ten')} onClick={() => chonNhom(GV_SLUG)} onKeyDown={(e) => { if (e.key === 'Enter') chonNhom(GV_SLUG); }}>
                    <DenLong s={26} />
                  </div>
                )}
                {oChon.map((o) => (
                  <div key={o.id || 'tat-ca'} className={`cm${nhom === o.id ? ' on' : ''}`} role="button" tabIndex={0} title={o.ten} aria-label={o.ten} onClick={() => chonNhom(o.id)} onKeyDown={(e) => { if (e.key === 'Enter') chonNhom(o.id); }}>
                    <HinhO o={o} s={26} />
                  </div>
                ))}
              </div>
            </div>
            </>}
            <div id="catGrid" ref={luoi} className={hl ? 'hl-luoi-mon' : undefined}>
              {ds.length === 0 && <Chu k="menu.rong" as="div" className="empty-note" />}
              {ds.length > 0 && loc.length === 0 && !chonKhoi && comboHien.length === 0 && <Chu k="menu.khongKhop" as="div" className="empty-note" />}
              <KhoiCombo dsCombo={comboHien} ds={ds} mo={moCombo} dau={<div className="cat-title" {...ndDau('menu.cb.ten')}><En ten="gaiwan" s={22} /> {nd('menu.cb.ten')}<span {...ndDau('cb.so')}>{ndPhan('cb.so', { so: comboHien.length })}</span></div>} />
              {phan.map(([ten, mon, khoa]) => (
                <div key={khoa || ten || 'tim'}>
                  {ten === GV_SLUG && (
                    <div className={`gv-head${tt.pha === 'dang' ? ' live' : ''}`}>
                      <DenLong s={46} />
                      <div className="gv-ht">
                        <Chu k="menu.gv.dau" as="b" />
                        <small {...ndDau(khoaGiam(tt, 'menu.gv.khung', 'menu.gv.khungDen'))}>{ndPhan(khoaGiam(tt, 'menu.gv.khung', 'menu.gv.khungDen'), { batDau: tt.batDau, ketThuc: tt.ketThuc, phanTram: tt.phanTram })}</small>
                        <span className="gv-st"><i /><span {...ndDau(khoaDem(tt, 'long'))}><GvDem kieu="long" /></span></span>
                      </div>
                    </div>
                  )}
                  {ten && ten !== GV_SLUG && <div className="cat-title" {...ndDau(dbXem && khoa === dbXem.id ? dbXem.khoa : 'menu.nhom')}><HinhO o={dbXem && khoa === dbXem.id ? dbXem : { ic: bieuTuongNhom(ten).ic, anh: anh.nhom.get(khoa) }} s={22} /> {ten}<span {...ndDau('menu.soMon')}>{ndPhan('menu.soMon', { so: mon.length })}</span></div>}
                  <div className="grid2">{mon.map((m) => <MonO key={m.ma} mon={m} chon={chonMon} trongGv={ten === GV_SLUG} moTa nhanAnh={hl} />)}</div>
                  {ten === GV_SLUG && <Chu k="menu.gv.luuY" as="div" className="care-disclaimer" style={{ marginTop: 10 }} />}
                </div>
              ))}
              {hienThe && (
                <div>
                  <div className="cat-title" {...ndDau('menu.the.ten')}><HinhO o={{ ic: 'member', anh: anh.the }} s={22} /> {nd('menu.the.ten')}</div>
                  <div className="the-luoi">{dsThe.map((h) => {
                    const mo = () => moHang(h.id);
                    if (h.chi_cap === true) return <div key={h.id}><TheHoiVienChung hang={h} co="lon" ban={{ khongBan: true, mo }} /><Chu k="menu.the.khongBan" as="div" className="the-khong-ban" /></div>;
                    const c = giaCot(h); return <TheHoiVienChung key={h.id} hang={h} co="lon" ban={{ gia: dinhDangGia(c.gia), donVi: nd(c.k, { so: c.so }), mo }} />;
                  })}</div>
                </div>
              )}
              {hienNap && <KhoiGoiNap moNapGoi={moNapGoi} tieuDe={<div className="cat-title" {...ndDau('menu.nap.tieuDe')}><AnhPos duong={anh.nap} s={22} dau={ANH_NHOM} thay={<IcoVe ten="wallet" s={22} lop="mn-nap-ico" />} /> {nd('menu.nap.tieuDe')}</div>} />}
            </div>
          </>
        )}
      </TrangTai>
    </Man>
  );
}
