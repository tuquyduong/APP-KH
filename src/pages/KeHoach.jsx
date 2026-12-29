import { useEffect, useState } from 'react';
import '../giaoDien/ke_hoach.css';
import '../giaoDien/tien_ich.css';
import { bayGio } from '../bayGio.js';
import { ghepMon } from '../tracNghiem.js';
import { TU_KHOA_MON } from '../noiDung/theChat.js';
import { homNayTuGio, ngayChuoi, docNgay, theNgay, leTrongThang, chuThich, upList, bangCoNhac, conLai, dayThang } from '../kehoach.js';
import { viecNgay, nhacDangCo, quaHan, timViec, tickLan, jd, dm } from '../kehoachLap.js';
import Man from '../components/Man.jsx';
import { Ico, DenLong } from '../components/BieuTuong.jsx';
import { AnhMon } from '../components/MonO.jsx';
import BangNgay, { HangViec } from '../components/BangNgay.jsx';
import LichThang from '../components/LichThang.jsx';
import BangQuaHan from '../components/BangQuaHan.jsx';
import { nd, ndPhan, ndDau, ndHien } from '../noiDung/nd.js';
import { quyenNhacMay, xinQuyenNhacMay, moCaiDatApp } from '../mayNhac.js';
import { dungKhungV2, dungMayAndroid } from '../dungKhung.js';
import Thongbao from '../components/Thongbao.jsx';
import { bam } from '../components/bam.js';
import { TranhTienIch } from '../components/BieuTuongTienIch.jsx';
import { dungKeHoach, dungPhut, layNgayMo, SU_KIEN_MO_NGAY, SU_KIEN_QUYEN_NHAC, hoSoKhach, moMucSapToi, tienIchCuaNhac, ocNac, dongBoNhac } from '../components/dungKeHoach.js';

// Lưới 6 ô của demo (patch35 TOOLS): [mã tiện ích, tên, biểu tượng, mã nhãn chuThich].
const TIEN_ICH = [['theomua', 'fan', 'mua'], ['vankhan', 'book', 'vk'], ['ngaycannho', 'gift', 'ngay'], ['xeco', 'scooter', 'xe'], ['uongthuoc', 'mortar', 'thuoc'], ['chuky', 'moon', 'chuky']]; // tên ô: khoá kh.o.<mã>

/** Biểu tượng tranh tròn (demo EN): file the-chat-<tên>.svg tách từ demo; đèn lồng vẽ thẳng. */
export function TranhTron({ ten, s }) {
  return ten === 'lantern' ? <DenLong s={s} /> : <img className="en" src={`/anh/the-chat-${ten}.svg`} width={s} height={s} alt="" />;
}

/** Đầu màn con kiểu demo (nút quay lại + tiêu đề + nút phải). */
export function DauMan({ tieuDe, phu, lui, phai, khoaTieuDe, khoaPhu }) {
  return (
    <div className="topbar" style={{ justifyContent: 'flex-start', gap: 12 }}>
      <div className="back-btn" aria-label={nd('khung.quayLai')} {...bam(lui)}><Ico ten="back" s={18} /></div>
      <div style={{ flex: 1, minWidth: 0 }}><h1 {...(khoaTieuDe ? ndDau(khoaTieuDe) : {})}>{tieuDe}</h1><div className="sub" {...(khoaPhu ? ndDau(khoaPhu) : {})}>{phu}</div></div>
      {phai}
    </div>
  );
}

/** Màn Kế hoạch và nhắc việc (demo màn `lich`). `san` = đã biết khách là ai. */
export default function KeHoach({ san = true, lui, moTienIch, moTracNghiem, coKetQuaTn = false, ds = [], chonMon, homNay: homNayCho, gio: gioCho, xungHo: xungCho }) {
  dungPhut(); // chữ đếm "10 phút nữa" vẽ lại mỗi khi phút (giờ POS) đổi
  const homNay = homNayCho || homNayTuGio(bayGio());
  const { bang, luu, xoaHet } = dungKeHoach(san);
  const [mo0] = useState(layNgayMo); // { ngay, moBang }: mở từ "Sắp tới" / dải nhắc việc / kết quả tìm
  const [chon, datChon] = useState(() => docNgay(mo0.ngay) || homNay);
  const [thang, datThang] = useState(() => ({ y: chon.y, m: chon.m }));
  const [bangNgay, datBangNgay] = useState(mo0.moBang && docNgay(mo0.ngay) ? { xem: true } : null); // bảng Đặt việc nhắc: null | { suaId?, xem? }
  const [bangQua, datBangQua] = useState(false);
  const [tim, datTim] = useState('');
  const [tb, datTb] = useState('');
  const [hoiXoa, datHoiXoa] = useState(false);
  // Nhắc trên điện thoại (KH-IOS-WEB-1 C3): CHỈ trong khung App iPhone (ngoài khung quyenNhacMay() trả { bo_qua } → không dải). 'hoi' = chưa hỏi quyền · 'huongdan' = khách đã từ chối (không hỏi lại, chỉ đường mở Cài đặt).
  const [dai, datDai] = useState(null);
  const theoQuyen = (q) => datDai(q === 'chua_hoi' ? 'hoi' : q === 'tu_choi' ? 'huongdan' : null);
  const may = dungMayAndroid();
  useEffect(() => { // App Android bản mới (KH-AND-2): hỏi khi vừa nối được với máy, và mỗi lần khách quay lại (có thể vừa đổi trong Cài đặt)
    if (may !== 'noi') return undefined;
    let huy = false;
    const hoi = () => { if (document.visibilityState === 'visible') quyenNhacMay().then((r) => { if (!huy && r.quyen) theoQuyen(r.quyen); }); };
    hoi();
    document.addEventListener('visibilitychange', hoi);
    return () => { huy = true; document.removeEventListener('visibilitychange', hoi); };
  }, [may]);
  useEffect(() => {
    let huy = false;
    quyenNhacMay().then((r) => { if (!huy && r) theoQuyen(r.quyen); });
    const nghe = (e) => theoQuyen(e.detail && e.detail.quyen); // vừa trả lời hộp hỏi mở từ nút "Nhắc tôi"
    window.addEventListener(SU_KIEN_QUYEN_NHAC, nghe);
    return () => { huy = true; window.removeEventListener(SU_KIEN_QUYEN_NHAC, nghe); };
  }, []);
  const khungV2 = dungKhungV2(), khungMoi = khungV2 || may === 'noi';
  const batNhacMay = () => xinQuyenNhacMay().then((r) => { if (r.quyen === 'cho_phep') dongBoNhac(bang); if (r.quyen) theoQuyen(r.quyen); });

  // Lưu + báo (chủ quán 09.11: xoá rồi thì xoá luôn; tick nhầm thì bấm lại ô tròn).
  const lam = (moi, chu, tuy) => {
    if (!san) { datTb(nd('ti.chuaSan')); return false; }
    if (!luu(moi, tuy)) { datTb(nd('kh.loiKho')); return false; }
    datTb(chu);
    return true;
  };
  const moNgay = (d, m, y, cach = {}) => { chonNgay(d, m, y); datBangNgay(cach); };
  useEffect(() => {
    const nhay = () => { const { ngay, moBang } = layNgayMo(); const n = docNgay(ngay); if (n) { datChon(n); datThang({ y: n.y, m: n.m }); datBangNgay(null); datBangQua(false); if (moBang) setTimeout(() => datBangNgay({ xem: true }), 0); } };
    window.addEventListener(SU_KIEN_MO_NGAY, nhay);
    return () => window.removeEventListener(SU_KIEN_MO_NGAY, nhay);
  }, []);
  const chonNgay = (d, m, y) => { datChon({ d, m, y }); if (m !== thang.m) datThang({ y, m }); };
  const veHomNay = () => { datChon(homNay); datThang({ y: homNay.y, m: homNay.m }); };
  const xungKh = xungCho !== undefined ? xungCho : hoSoKhach().xung_ho;
  const bangNhac = bangCoNhac(bang, homNay, xungKh); // + sinh nhật, giỗ, dịp cúng đã bật nhắc (việc ảo chỉ để tính chuông / nhắc)

  const the = theNgay(chon, homNay);
  const viec = viecNgay(bang, ngayChuoi(chon)), viecNay = viecNgay(bang, ngayChuoi(homNay));
  const hangViec = (v) => (
    <HangViec key={v.id} v={v} homNay={homNay} mo={() => { const n = docNgay(v.ngay); moNgay(n.d, n.m, n.y, { suaId: v.id }); }}
      tick={() => lam(tickLan(bang, v.id, v.ngay, homNay), v.xong ? nd('kh.boDau') : nd('kh.daXong', { tieu: v.tieu }))} />
  );
  const nhac = nhacDangCo(bangNhac, gioCho || bayGio(), homNay);
  const nQua = quaHan(bang, homNay).length, ketQuaTim = timViec(bang, tim).slice(0, 20);
  const xung = xungKh, sapToi = upList(homNay, bang, xung);
  const oTienIch = TIEN_ICH.map((x) => [...x, ocNac(x[0], xung)]).filter((x) => x[3] !== 'an');
  const monTiet = [];
  the.tip[1].forEach((id) => ghepMon(ds, [TU_KHOA_MON[id]], TU_KHOA_MON).forEach((m) => monTiet.includes(m) || monTiet.push(m)));

  return (
    <Man id="lich">
      <DauMan tieuDe={nd('kh.tieuDe')} phu={nd('kh.phu')} khoaTieuDe="kh.tieuDe" khoaPhu="kh.phu" lui={lui}
        phai={<div className="today-btn" {...bam(veHomNay)} {...ndDau('kh.homNay')}>{nd('kh.homNay')}</div>} />
      <div id="calNoti">
        {nhac.map((x) => <div key={x.v.id + x.ngay} className="nt-bar on" {...bam(() => { const di = tienIchCuaNhac(x.v); if (di) { moTienIch(di); return; } const n = docNgay(x.ngay); moNgay(n.d, n.m, n.y, { xem: true }); })}><span>🔔 {x.chu}</span></div>)}
      </div>
      {dai && ndHien('hien.ip.dai') && bangNhac.viec.some((v) => typeof v.nhac === 'number') && (dai === 'hoi'
        ? <div className="nt-bar" id="iphoneNhac"><span {...ndDau('ip.dai.chu')}>{nd('ip.dai.chu')}</span><b {...bam(batNhacMay)} {...ndDau('ip.dai.nut')}>{nd('ip.dai.nut')}</b></div>
        : <div className="nt-bar" id="iphoneNhacTuChoi"><span {...ndDau('ip.dai.tuChoi')}>{nd('ip.dai.tuChoi')}</span>{khungMoi && <b {...bam(() => moCaiDatApp())} {...ndDau('ip.dai.moCaiDat')}>{nd('ip.dai.moCaiDat')}</b>}</div>)}
      {nQua > 0 && <div className="nt-state qua-han" id="calQuaHan" role="button" tabIndex={0} {...bam(() => datBangQua(true))}><span {...ndDau('kh.quaHan')}>{ndPhan('kh.quaHan', { so: nQua })}</span><span>›</span></div>}
      <div className="tim-viec"><input type="search" id="timViec" placeholder={nd('kh.timGoiY')} aria-label={nd('kh.timAria')} value={tim} onChange={(e) => datTim(e.target.value)} /></div>
      {tim.trim() && (
        <div id="timKetQua">
          {ketQuaTim.length
            ? ketQuaTim.map((v) => <div key={v.id} className="tl-row" {...bam(() => { const n = docNgay(v.ngay); moNgay(n.d, n.m, n.y, { suaId: v.id }); })}><div className="tl-rt"><b>{v.tieu}</b><small>{dm(jd(docNgay(v.ngay)), null)}{v.gio ? ' · ' + v.gio : ''}{v.lap ? ' · ↻' : ''}</small></div></div>)
            : <div className="empty-note" {...ndDau('kh.timKhong')}>{nd('kh.timKhong')}</div>}
        </div>
      )}

      <div className="cal-hero cham" id="calHero" {...bam(() => datBangNgay({}))} {...ndDau('kh.lich')}>
        <div className="ch-ring"><TranhTron ten={the.mua.ic} s={40} /></div>
        <div className="ch-l"><div className="wd">{the.thu}</div><div className="big">{the.lon}</div><div className="my">{the.thang}</div></div>
        <div className="ch-r"><div className="k" {...ndDau('kh.am')}>{nd('kh.am')}</div><div className="ld">{the.ngayAm}<small>{the.thangAm}</small></div>
          <div className="cc">{the.namCanChi}<br />{the.thangNgayCanChi}</div></div>
        <div className="ch-term"><span className="tchip"><TranhTron ten="sprig" s={16} /> {the.chip}</span><span className="tleft">{the.conLai}</span></div>
        {the.le && <div className="ch-hol"><Ico ten="flag" s={13} /> {the.le}</div>}
        <div className="ch-cham" {...ndDau('kh.chamThe')}>{nd('kh.chamThe')}</div>
      </div>

      {viecNay.length > 0 && ndHien('hien.kh.viecNay') && <div id="viecNay"><div className="tl-h" {...ndDau('kh.viecNay')}>{nd('kh.viecNay')}</div>{viecNay.map(hangViec)}</div>}

      <div className="tl-grid" id="toolGrid">
        {oTienIch.length > 0 && <div className="tl-h" {...ndDau('kh.tienIch')}>{nd('kh.tienIch')}</div>}
        <div className="tl-g six">
          {oTienIch.map(([id, ic, nhan, nac]) => (
            <div key={id} className={nac === 'sap' ? 'tl sap' : 'tl'} {...(nac === 'sap' ? {} : bam(() => moTienIch(id)))}>
              <div className="tl-ic"><TranhTienIch ten={ic} s={38} /></div><b {...ndDau(`kh.o.${id}`)}>{nd(`kh.o.${id}`)}</b>{nac === 'sap' ? <small {...ndDau('kh.sapRaMat')}>{nd('kh.sapRaMat')}</small> : <small>{chuThich(nhan, homNay, bang)}</small>}
            </div>
          ))}
        </div>
        <div className="up-strip">
          <div className="up-h"><b {...ndDau('kh.sapToi')}>{nd('kh.sapToi')}</b>{sapToi.length ? <span {...bam(() => moTienIch('saptoi'))} {...ndDau('kh.xemTatCa')}>{ndPhan('kh.xemTatCa', { so: sapToi.length })}</span> : <span />}</div>
          {sapToi.slice(0, 3).map((e, i) => (
            <div className="up-r" key={`${e.j}-${i}`} {...bam(() => moMucSapToi(e, { moViec: (ngay) => { const n = docNgay(ngay); chonNgay(n.d, n.m, n.y); }, moTienIch }))}>
              <i>{dayThang(e.j)}</i><span>{e.t}</span><small>{conLai(e.j, homNay)}</small>
            </div>
          ))}
          {!sapToi.length && <div className="up-r"><span className="muted" {...ndDau('kh.sapToiTrong')}>{nd('kh.sapToiTrong')}</span></div>}
        </div>
      </div>

      <LichThang thang={thang} datThang={datThang} homNay={homNay} chon={chon} bangNhac={bangNhac} cham={moNgay}>
        <div className="cal-legend"><span><Ico ten="bell" s={10} lop="cd-chuong viec" /><span {...ndDau('kh.chuViec')}>{nd('kh.chuViec')}</span></span><span><i className="dh" /><span {...ndDau('kh.chuLe')}>{nd('kh.chuLe')}</span></span><span><em>Aa</em><span {...ndDau('kh.chuTiet')}>{nd('kh.chuTiet')}</span></span></div>
      </LichThang>

      <div className="ds-card" id="calTip">
        <div className="ds-h" {...ndDau('kh.duongSinh')}>{ndPhan('kh.duongSinh', { tiet: the.tiet })}</div>
        <div className="ds-t">{the.tip[0]}</div>
        {monTiet.length > 0 && (
          <>
            <div className="ds-k" {...ndDau('kh.monHop')}>{nd('kh.monHop')}</div>
            <div className="ds-prods">{monTiet.map((m) => <div key={m.ma} className="ds-p" style={{ background: 'var(--cream)' }} {...bam(() => chonMon(m))}><AnhMon mon={m} s={30} /><span>{m.ten}</span></div>)}</div>
          </>
        )}
        {!coKetQuaTn && moTracNghiem && <div className="ds-tc cta" {...bam(moTracNghiem)}><TranhTron ten="fan" s={22} /> <span {...ndDau('kh.khaoSat')}>{nd('kh.khaoSat')}</span></div>}
      </div>

      <div className="sec-head" id="calAgendaHead"><h2 {...ndDau('kh.viecCua')}>{ndPhan('kh.viecCua', { d: chon.d, m: chon.m })}</h2><span className="more" {...bam(() => datBangNgay({}))}><Ico ten="plus" s={13} /> <span {...ndDau('kh.themViec')}>{nd('kh.themViec')}</span></span></div>
      <div id="calAgenda">
        {viec.length ? viec.map(hangViec) : <div className="empty-note" {...ndDau('kh.viecTrong')}>{nd('kh.viecTrong')}</div>}
      </div>

      <div className="sec-head"><h2 {...ndDau('kh.leThang')}>{nd('kh.leThang')}</h2></div>
      <div className="hol-list" id="calHols" {...ndDau('kh.leDuong')}>
        {(() => {
          const le = leTrongThang(thang.y, thang.m);
          return le.length ? le.map((h) => <div key={h.n} className="hl" {...bam(() => chonNgay(h.d, thang.m, thang.y))}><b>{h.d}/{thang.m}</b><span>{h.n}{h.al}</span></div>) : <div className="empty-note" {...ndDau('kh.leTrong')}>{nd('kh.leTrong')}</div>;
        })()}
      </div>
      <div className="care-disclaimer" style={{ marginTop: 14 }} {...ndDau('kh.ghiChuLich')}>{nd('kh.ghiChuLich')}</div>
      <div className="care-disclaimer" style={{ marginTop: 8 }} {...ndDau('kh.ghiChuLuu')}>{nd('kh.ghiChuLuu')}</div>
      <div className="tl-acts" style={{ justifyContent: 'center', marginTop: 10 }}>
        {hoiXoa
          ? <span {...bam(() => { datTb(xoaHet() ? nd('kh.daXoaHet') : nd('kh.khongXoaDuoc')); datHoiXoa(false); })} {...ndDau('kh.xoaHoiLai')}>{nd('kh.xoaHoiLai')}</span>
          : <span {...bam(() => datHoiXoa(true))} {...ndDau('kh.xoaHet')}>{nd('kh.xoaHet')}</span>}
      </div>

      {bangNgay && <BangNgay {...bangNgay} san={san} ngay={ngayChuoi(chon)} homNay={homNay} bang={bang} xung={xungKh} lam={lam} dong={() => datBangNgay(null)} />}
      {bangQua && <BangQuaHan homNay={homNay} bang={bang} lam={lam} dong={() => datBangQua(false)} />}
      <Thongbao chu={tb} het={() => datTb('')} />
    </Man>
  );
}
