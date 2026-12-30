import { useEffect, useRef, useState } from 'react';
import { Ico } from './BieuTuong.jsx';
import { bam } from './bam.js';
import BangNoi from './BangNoi.jsx';
import HoiXoa from './HoiXoa.jsx';
import TiengNhac from './TiengNhac.jsx';
import LichThang from './LichThang.jsx';
import { BanhNhac, ChonGio } from './BanhXoay.jsx';
import { WD } from '../noiDung/coDinh/lich.js';
import { nd, ndPhan, ndDau } from '../noiDung/nd.js';
import { bayGio } from '../bayGio.js';
import { hieuCau } from '../hieuCau.js';
import { trongAppIphone } from '../iphone.js';
import { dungMayAndroid } from '../dungKhung.js';
import { chuongChoNhacMoi } from '../chuongCuaBan.js';
import { amLichChu, bangCoNhac, docNgay, ngayChuoi, thongTinNgay, themViec, suaViec, xoaViec } from '../kehoach.js';
import {
  SAU_NGAY, NHAC_CO_GIO, NHAC_CA_NGAY, chuLap, chuNhac, chuHan, gioPhut, ngayDauLap, moTaLap, donViLap, hangLap, nhacRaPhut, nhacTuPhut, phutGio, phutTuGio, tickLan, viecNgay, jd, dm,
} from '../kehoachLap.js';

const GIO_MAC_DINH = '08:00';
/** Giờ để sẵn trên con lăn: hôm nay = giờ tròn kế tiếp, ngày khác = 08:00. */
const gioSan = (ngay, bay) => { const nay = Math.floor(bay / 1440); return jd(docNgay(ngay)) === nay ? phutGio(Math.min(1439, (Math.floor((bay % 1440) / 60) + 1) * 60)) : GIO_MAC_DINH; };
const NHAC_KHAC_MAC_DINH = { k: 'luc', ngay: 1, g: '20:00' }; // "Chọn ngày giờ khác…" bắt đầu ở: hôm trước lúc 20:00
const LAP_HANG = ['ngay', 'tuan', 'thang', 'nam', 'namam']; // chữ "Hằng …" ở danh mục (hangLap)
const DON_VI = ['ngay', 'tuan', 'thang']; // chữ ngày / tuần / tháng ở danh mục (donViLap)
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const tuongTac = (f) => ({ role: 'button', tabIndex: 0, onClick: f, onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } } });
const Chip = ({ on, f, children }) => <div className={`filter-pill${on ? ' active' : ''}`} {...tuongTac(f)}>{children}</div>;

/** Một việc trong danh sách (dùng ở bảng ngày, dưới lịch, kết quả tìm): tick · giờ · tên ↻ · hạn bằng chữ · 🔔. Chạm tên → `mo`. */
export function HangViec({ v, homNay, tick, mo }) {
  const han = chuHan(v.ngay, v.xong, homNay), nh = typeof v.nhac === 'number' ? chuNhac(nhacTuPhut(v.nhac, v.gio)) : '';
  return (
    <div className={`ag${v.xong ? ' done' : ''}`}>
      <span className="ck" role="button" tabIndex={0} aria-label={nd(v.xong ? 'bn.boXongAria' : 'bn.xongAria')} {...bam(tick)}>{v.xong ? <Ico ten="check" s={12} /> : null}</span>
      {v.gio && <span className="tm">{v.gio}</span>}
      <div className="ti" role="button" tabIndex={0} onClick={mo} onKeyDown={(e) => { if (e.key === 'Enter') mo(); }}>
        <b>{v.tieu}{v.lap ? ' ↻' : ''}</b>
        <small><span className={han.qua && !v.xong ? 'han-qua' : ''}>{han.chu}</span>{nh && <> · <Ico ten="bell" s={11} /> {nh}</>}</small>
        {v.lap && <small>{moTaLap({ ngay: v.goc, lap: v.lap }, homNay)}</small>}
      </div>
    </div>
  );
}

/**
 * Bảng "Đặt việc nhắc" / "Sửa việc nhắc" (KH-NHAC-4, chủ quán duyệt 28.12.2026): lịch tháng có ngày âm → ngày đang chọn → ô tên (hiểu câu "8 giờ tối mai gọi mẹ") → con lăn giờ để sẵn
 * → Lặp lại, chuông → MỘT nút to ghi rõ nhắc lúc nào → việc đã có trong ngày. `viec` có = đang sửa. Khách bấm / lăn thì thắng điều App hiểu từ câu gõ; `gui(nhap)` trả lời lỗi (chữ) hoặc ''.
 */
function BieuMau({ san, ngayDau, homNay, bang, viec, gui, xoa, thoat, children }) {
  const may = dungMayAndroid(); // App Android bản mới tự báo cả khi App đã đóng (KH-AND-2)
  const bay = phutTuGio(bayGio());
  const [cau, datCau] = useState(viec ? viec.tieu : '');
  const [boHieu, datBoHieu] = useState(false); // "Không phải": giữ nguyên chữ đã gõ
  const [ngayTay, datNgayTay] = useState(viec ? viec.ngay : ''); // chọn tay thì thắng câu gõ: ngày '' · giờ null ('' = cả ngày) · lặp, nhắc undefined = chưa chọn tay
  const [gioTay, datGioTay] = useState(viec ? viec.gio : null);
  const [lapTay, datLapTay] = useState(viec ? viec.lap || null : undefined);
  const [nhacTay, datNhac] = useState(viec ? nhacTuPhut(viec.nhac, viec.gio) : undefined); // dạng tương đối; đổi ra phút khi lưu
  const [tiengTay, datTieng] = useState(viec ? viec.tieng || null : undefined); // chuông { id, ten } | null = Chuông của App · undefined = chưa chọn tay → chuông mặc định (KH-NHAC-3)
  const tieng = tiengTay === undefined ? chuongChoNhacMoi(san) : tiengTay;
  const [saiGio, datSaiGio] = useState(false);
  const [mo, datMo] = useState(''); // khung đang mở: '' | 'nhac' | 'lap'
  const [khac, datKhac] = useState(false);
  const [moiN, datMoiN] = useState(!!(viec && viec.lap && viec.lap.n > 1 && viec.lap.k !== 'sau'));
  const [loi, datLoi] = useState('');
  const [hoiXoa, datHoiXoa] = useState(false);
  const oTen = useRef(null);

  const hieu = (c) => (viec || boHieu ? { tieu: c.trim(), ngay: '', gio: '', lap: null, thay: false } : hieuCau(c, bay, ngayTay || ngayDau));
  const h = hieu(cau);
  const ngay = ngayTay || h.ngay || ngayDau, gio = gioTay ?? (h.gio || gioSan(ngay, bay)), lap = lapTay === undefined ? h.lap : lapTay;
  const nhacCaNgay = !lap && ngay === ngayChuoi(homNay) && bay % 1440 >= gioPhut(NHAC_CA_NGAY[0].g) ? null : NHAC_CA_NGAY[0]; // cả ngày hôm nay mà đã quá 08:00: không còn giờ nhắc sẵn nào kịp
  const nhac = nhacTay === undefined ? (gio ? NHAC_CO_GIO[0] : nhacCaNgay) : nhacTay && nhacTay.k === 'truoc' && !gio ? nhacCaNgay : nhacTay;
  const n = docNgay(ngay), x = thongTinNgay(n.d, n.m, n.y);
  const [thang, datThang] = useState({ m: n.m, y: n.y });
  useEffect(() => { datThang({ m: n.m, y: n.y }); }, [ngay]); // câu gõ đổi ngày thì lịch lật theo

  const datCauMoi = (c) => { // gõ thêm điều mới (ngày / giờ / lặp) thì điều vừa gõ thắng lựa chọn tay cũ
    datCau(c); datLoi('');
    if (viec) return;
    if (!c.trim()) datBoHieu(false); // đã bấm "Không phải" thì thôi hiểu cho tới khi xoá trắng ô
    if (boHieu) return;
    const m = hieuCau(c, bay, ngayTay || ngayDau);
    if (m.ngayRo && m.ngay !== h.ngay) datNgayTay('');
    if (m.gio && m.gio !== h.gio) datGioTay(null);
    if (m.lap && JSON.stringify(m.lap) !== JSON.stringify(h.lap)) datLapTay(undefined);
  };
  const datGio = (g) => { if (!gio && (!nhacTay || same(nhacTay, NHAC_CA_NGAY[0]))) datNhac(NHAC_CO_GIO[0]); datGioTay(g); datLoi(''); }; // từ "cả ngày" đặt lại giờ → nhắc đúng giờ
  const moKhung = (k) => { datMo(mo === k ? '' : k); datKhac(false); };
  const datLap = (l) => datLapTay(l);
  const datL = (k, so) => (lap && lap.k === k && lap.n === so ? datLap(lap) : datLap({ k, n: so, den: lap ? lap.den : '' })); // chọn lại đúng kiểu đang có: giữ nguyên (cả d30)
  const modeLap = !lap ? 'khong' : lap.k === 'amlich' ? 'amlich' : lap.k === 'sau' ? 'sau' : moiN || lap.n > 1 ? 'moi' : 'hang';

  const phut = nhacRaPhut(nhac, gio), doi = !viec || ngay !== viec.ngay || gio !== viec.gio || phut !== viec.nhac;
  const daQua = doi && (!lap || lap.k === 'sau') && phut !== null && jd(n) * 1440 + phut <= bay; // tới lúc nhắc rồi thì máy không nhắc được nữa
  const ngayLuu = viec ? ngay : ngayDauLap({ ngay, gio, nhac: phut, lap }, bay), jLuu = jd(docNgay(ngayLuu)); // việc lặp mới: lần đầu còn kịp
  const lech = jLuu - jd(homNay), tenNgay = lech === 0 ? nd('kh.homNay') : lech === 1 ? nd('bn.ngayMai') : `${lap ? '' : WD[x.wd] + ' '}${dm(jLuu, homNay)}`;
  const khi = `${lap ? nd('bn.khiLap', { lap: chuLap(lap), ngay: tenNgay.toLowerCase() }) : tenNgay}, ${gio || nd('kh.caNgay').toLowerCase()}`;
  const vuong = saiGio ? 'bn.gioSai' : daQua ? (lech < 0 ? 'bn.ngayQua' : gio && jd(n) * 1440 + gioPhut(gio) <= bay ? 'bn.gioQua' : 'bn.nhacQua') : !h.tieu ? 'bn.nutTen' : '';
  const khoaNut = vuong || (viec || !nhac ? 'bn.nutLuu' : 'bn.nutNhac');
  const luu = () => {
    if (vuong) { datLoi(''); if (vuong === 'bn.nutTen' && oTen.current) oTen.current.focus(); return; }
    datLoi(gui({ tieu: h.tieu, ngay: ngayLuu, gio, nhac: phut, lap, tieng }, khi));
  };
  const am = amLichChu(n), nhan = [...x.le, ...(x.tm.startsToday ? [nd('bn.tietNhan', { tiet: x.tm.name })] : [])];
  const chuongChu = !nhac ? nd('bn.chuongTat') : nd('bn.nhacDat', { nhac: nhac.k === 'truoc' && nhac.p === 0 ? (tieng ? tieng.ten : nd('tieng.chuong')) : chuNhac(nhac) });
  const khungDong = <button type="button" className="bn-xong" onClick={() => datMo('')} {...ndDau('bn.xong')}>{nd('bn.xong')}</button>;

  return (
    <>
      <LichThang lop="nv-lich" thang={thang} datThang={datThang} homNay={homNay} chon={n} bangNhac={bang} moQua cham={(d, m, y) => { datNgayTay(ngayChuoi({ d, m, y })); datLoi(''); }} />
      <div className="nv-ngay" {...ndDau('kh.lich')}><b>{WD[x.wd]}, {dm(jd(n), homNay)}</b><span>{am}</span>{nhan.length > 0 && <em>{nhan.join(' · ')}</em>}</div>
      <input type="text" id="addTitle" className="nv-o" ref={oTen} placeholder={nd('bn.goiY')} maxLength={120} autoComplete="off" aria-label={nd('bn.tenAria')} {...ndDau('bn.goiY')} value={cau}
        onChange={(e) => datCauMoi(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') luu(); }} />
      {h.thay && <div className="bn-xem-ngay" {...ndDau('bn.seNhac')}>{ndPhan('bn.seNhac', { tieu: h.tieu || '…', khi })}<button type="button" onClick={() => datBoHieu(true)} {...ndDau('bn.khongPhai')}>{nd('bn.khongPhai')}</button></div>}
      {gio
        ? <ChonGio nhan={<span {...ndDau('bn.nhacLuc')}>{nd('bn.nhacLuc')}</span>} gio={gio} doi={datGio} bao={datSaiGio} phu={<button type="button" onClick={() => { datSaiGio(false); datGioTay(''); }} {...ndDau('kh.caNgay')}>{nd('kh.caNgay')}</button>} />
        : <div className="nv-gio nv-ca"><span {...ndDau('kh.caNgay')}>{nd('kh.caNgay')}</span><button type="button" onClick={() => datGio(gioSan(ngay, bay))} {...ndDau('bn.datGio')}>{nd('bn.datGio')}</button></div>}
      <div className="bn-hang nv-hai">
        <div className={`filter-pill${lap ? ' dat' : ''}${mo === 'lap' ? ' active' : ''}`} {...bam(() => moKhung('lap'))} aria-expanded={mo === 'lap'} {...ndDau(lap ? 'bn.lapDat' : 'bn.lapChua')}>{lap ? nd('bn.lapDat', { lap: chuLap(lap) }) : nd('bn.lapChua')}</div>
        <div className={`filter-pill dat${mo === 'nhac' ? ' active' : ''}`} {...bam(() => moKhung('nhac'))} aria-expanded={mo === 'nhac'} {...ndDau(nhac ? 'bn.nhacDat' : 'bn.chuongTat')}>{chuongChu}</div>
      </div>
      {mo === 'lap' && (
        <div className="bn-khung">
          <div className="bn-chips">
            <Chip on={modeLap === 'khong'} f={() => { datLap(null); datMoiN(false); }} {...ndDau('lap.khong')}>{nd('lap.khong')}</Chip>
            {LAP_HANG.map((k) => <Chip key={k} on={modeLap === 'hang' && lap.k === k} f={() => { datL(k, 1); datMoiN(false); }}>{hangLap(k)}</Chip>)}
            <Chip on={modeLap === 'moi'} f={() => { datMoiN(true); datL(lap && DON_VI.includes(lap.k) ? lap.k : 'ngay', lap && lap.n > 1 && lap.k !== 'sau' ? lap.n : 2); }} {...ndDau('bn.moiN')}>{nd('bn.moiN')}</Chip>
            <Chip on={modeLap === 'amlich'} f={() => { datL('amlich', 1); datMoiN(false); }} {...ndDau('lap.amlich')}>{nd('lap.amlich')}</Chip>
            <Chip on={modeLap === 'sau'} f={() => { datL('sau', 30); datMoiN(false); }} {...ndDau('bn.sauXong')}>{nd('bn.sauXong')}</Chip>
          </div>
          {modeLap === 'moi' && (
            <div className="bn-chips">
              <span {...ndDau('bn.moi')}>{nd('bn.moi')}</span><input type="number" min="1" max="365" inputMode="numeric" aria-label={nd('bn.soLan')} className="bn-n" value={lap.n} onChange={(e) => datL(lap.k, Math.min(365, Math.max(1, Math.floor(+e.target.value) || 1)))} />
              {DON_VI.map((k) => <Chip key={k} on={lap.k === k} f={() => datL(k, lap.n)}>{donViLap(k)}</Chip>)}
            </div>
          )}
          {modeLap === 'sau' && <div className="bn-chips">{SAU_NGAY.map((n) => <Chip key={n} on={lap.n === n} f={() => datL('sau', n)}>{ndPhan('bn.sauNgay', { n })}</Chip>)}</div>}
          {lap && (
            <label className="bn-den" {...ndDau('bn.denNgay')}>{nd('bn.denNgay')}
              <input type="date" aria-label={nd('bn.denNgayAria')} value={lap.den} onChange={(e) => datLap({ ...lap, den: e.target.value })} />
            </label>
          )}
          <div className="bn-cuoi"><span />{khungDong}</div>
        </div>
      )}
      {mo === 'nhac' && (
        <div className="bn-khung">
          <div className="bn-chips">
            {(gio ? NHAC_CO_GIO : NHAC_CA_NGAY).map((x) => <Chip key={chuNhac(x)} on={!khac && same(x, nhac)} f={() => { datNhac(x); datKhac(false); }}>{gio ? chuNhac(x) : x.ngay ? nd('bn.toiTruoc', { g: x.g }) : nd('bn.sangCung', { g: x.g })}</Chip>)}
            <Chip on={khac} f={() => { datKhac(true); if (!nhac || nhac.k !== 'luc') datNhac(NHAC_KHAC_MAC_DINH); }} {...ndDau('bn.chonKhac')}>{nd('bn.chonKhac')}</Chip>
            <Chip on={!nhac} f={() => { datNhac(null); datKhac(false); }} {...ndDau('kh.khongNhac')}>{nd('kh.khongNhac')}</Chip>
          </div>
          {khac && nhac && nhac.k === 'luc' && <BanhNhac k={nhac} doi={(x) => datNhac({ k: 'luc', ...x })} />}
          {nhac && <TiengNhac san={san} tieng={tieng} datTieng={datTieng} macDinh={tiengTay === undefined} />}
          <div className="bn-cuoi"><span />{khungDong}</div>
        </div>
      )}
      {viec && lap && lap.k !== 'sau' && ngay !== viec.ngay && <small className="nv-ghi" {...ndDau('bn.tinhLai')}>{nd('bn.tinhLai')}</small>}
      {nhac && !trongAppIphone() && may !== 'noi' && <small className="nv-ghi" {...ndDau('bn.nhacGhiChu')}>{nd('bn.nhacGhiChu')}</small>}
      {loi && <div className="loi-nho" role="alert" style={{ fontSize: 12, color: 'var(--pink-dark)', margin: '6px 2px' }}>{loi}</div>}
      <button type="button" className={`checkout-btn giua nv-luu${vuong ? ' cho' : ''}`} onClick={luu} {...ndDau(khoaNut)}>{nd(khoaNut, { khi })}</button>
      {viec
        ? (hoiXoa
          ? <HoiXoa tieu={viec.tieu} lap={!!viec.lap && viec.lap.k !== 'sau'} xoa={xoa} huy={() => datHoiXoa(false)} />
          : <div className="bn-cuoi nv-duoi"><button type="button" className="bn-phu" onClick={thoat} {...ndDau('bn.huy')}>{nd('bn.huy')}</button><button type="button" className="bn-phu bn-xoa" onClick={() => datHoiXoa(true)} {...ndDau('bn.xoaViec')}>{nd('bn.xoaViec')}</button></div>)
        : children(ngay)}
    </>
  );
}

/**
 * Bảng mở từ thẻ ngày, từ một ngày trên lịch, từ "Việc hôm nay" (`suaId` = mở thẳng việc đó), hoặc từ lời nhắc / kết quả tìm (`xem` = cuộn tới việc đã có trong ngày). `lam(bangMoi, chữ, { xinNgay })` lưu + báo.
 */
export default function BangNgay({ san, ngay, homNay, bang, xung, lam, dong, suaId = '', xem = false }) {
  const [sua, datSua] = useState(suaId); // id việc đang sửa
  const viec = sua && bang.viec.find((v) => v.id === sua); // bản GỐC (ngày bắt đầu, lặp, nhắc đã lưu), không phải bản của một lần
  const ds = useRef(null), dau = useRef(null);
  useEffect(() => { if (xem && ds.current) ds.current.scrollIntoView({ block: 'end' }); }, []);
  const moSua = (id) => { datSua(id); if (dau.current) dau.current.scrollIntoView({ block: 'end' }); };

  const them = (nhap, khi) => {
    const moi = themViec(bang, nhap);
    if (!moi) return nd('bn.daDay');
    if (!lam(moi, nd(nhap.nhac === null ? 'bn.daThem' : 'bn.daHen', { tieu: nhap.tieu, khi }), { xinNgay: nhap.nhac !== null })) return nd('bn.chuaLuu');
    dong();
    return '';
  };
  const luuSua = (nhap) => {
    const moi = suaViec(bang, sua, nhap);
    if (!moi) return nd('bn.nhapTen');
    if (!lam(moi, nd('bn.daLuu'), { xinNgay: nhap.nhac !== null })) return nd('bn.chuaLuu');
    dong();
    return '';
  };
  const bangNhac = bangCoNhac(bang, homNay, xung); // chuông trên lịch: cả sinh nhật, giỗ, dịp cúng đã bật nhắc
  return (
    <BangNoi tieuDe={nd(viec ? 'bn.tieuSua' : 'bn.tieuDat')} dong={dong}>
      <span ref={dau} />
      <BieuMau key={viec ? viec.id : 'moi'} san={san} ngayDau={viec ? viec.ngay : ngay} homNay={homNay} bang={bangNhac} viec={viec || null} gui={viec ? luuSua : them} thoat={() => (suaId ? dong() : datSua(''))}
        xoa={() => { if (lam(xoaViec(bang, viec.id), nd('bn.daXoa', { tieu: viec.tieu }))) dong(); }}>
        {(ngayXem) => {
          const co = viecNgay(bang, ngayXem);
          return co.length > 0 && (
            <div className="bn-muc nv-co" ref={ds}>
              <h4 {...ndDau('bn.daCo')}>{nd('bn.daCo')}</h4>
              {co.map((v) => <HangViec key={v.id} v={v} homNay={homNay} mo={() => moSua(v.id)} tick={() => lam(tickLan(bang, v.id, v.ngay, homNay), v.xong ? nd('kh.boDau') : nd('kh.daXong', { tieu: v.tieu }))} />)}
            </div>
          );
        }}
      </BieuMau>
    </BangNoi>
  );
}
