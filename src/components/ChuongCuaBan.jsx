import { useEffect, useRef, useState } from 'react';
import '../giaoDien/chuong.css';
import '../giaoDien/bang_ngay.css';
import '../giaoDien/tien_ich.css';
import { bam } from './bam.js';
import { Ico } from './BieuTuong.jsx';
import Thongbao from './Thongbao.jsx';
import { dungChuong, dungGhiAm } from './dungGhiAm.js';
import { dungKeHoach, dongBoNhac } from './dungKeHoach.js';
import { nd, ndDau } from '../noiDung/nd.js';
import { trongAppIphone } from '../iphone.js';
import { dungMayAndroid } from '../dungKhung.js';
import { docChuong, doiChuongTrongBang, ghiChuong } from '../chuongCuaBan.js';
import { batDauGhiAm, chuanTen, docTieng, doiTenTieng, dsTieng, LAP_TOI_DA, LAP_TOI_THIEU, luuTieng, phatTieng, TEN_TIENG_TOI_DA, TIENG_TOI_DA, TIENG_TOI_DA_GIAY, xoaTieng } from '../tiengNhac.js';

const SO_LAN = Array.from({ length: LAP_TOI_DA - LAP_TOI_THIEU + 1 }, (_, i) => LAP_TOI_THIEU + i);
const CUA_APP = ''; // "id" của hàng Chuông của App

/**
 * Quản lý "Chuông của bạn" (KH-NHAC-3, chủ quán duyệt 28.12.2026): danh sách (nghe thử · đổi tên · xoá · đặt mặc định), ghi âm, số lần kêu dùng chung. Dùng ở màn /taikhoan/chuong và trong
 * bảng nổi mở từ lúc đặt nhắc (TiengNhac.jsx). `daLuu({ id, ten }, muon)` = vừa lưu chuông mới (`muon`: lưu xong SAU khi khách đã đóng bảng) · `daDoi(id, ten)` = vừa đổi tên / xoá (ten '') — cho nơi đang chọn dở. Chỉ xin micro khi khách bấm "Bắt đầu ghi âm".
 */
export default function ChuongCuaBan({ san = false, daLuu, daDoi }) {
  const duoc = dungGhiAm(), { bang, luu: luuBang } = dungKeHoach(san), { mac, lan } = dungChuong();
  const mayAd = dungMayAndroid() === 'noi';
  const [ds, datDs] = useState([]), [daTai, datDaTai] = useState(false);
  const [pha, datPha] = useState('nghi'); // 'nghi' | 'ghi' | 'dat' (đã ghi, chờ đặt tên)
  const [giay, datGiay] = useState(0), [ban, datBan] = useState(null), [ten, datTen] = useState('');
  const [tb, datTb] = useState({ khoa: '', chu: '', loi: false }), [noi, datNoi] = useState('');
  const [mo, datMo] = useState({ viec: '', id: '' }), [tenSua, datTenSua] = useState(''), [luuDang, datLuuDang] = useState(false); // mo: hàng đang 'sua' (đổi tên) / 'xoa' (hỏi lại)
  const ghi = useRef(null), nghe = useRef(null), dangXin = useRef(false), daGo = useRef(false), dangLuu = useRef(false), tep = useRef({}), soChuong = useRef(0), bangMoi = useRef(bang);
  soChuong.current = ds.length; bangMoi.current = bang;

  const lamMoi = async () => {
    const moi = await dsTieng();
    if (daGo.current) return;
    datDs(moi); datDaTai(true);
    for (const t of moi) if (!tep.current[t.id]) { const d = await docTieng(t.id); if (d) tep.current[t.id] = d.blob; } // nạp sẵn: iPhone chỉ cho phát khi gọi NGAY trong cú chạm
  };
  useEffect(() => {
    daGo.current = false;
    return () => { daGo.current = true; if (ghi.current) ghi.current.huy(); if (nghe.current) nghe.current.tat(); };
  }, []);
  useEffect(() => { if (duoc && san) lamMoi(); }, [duoc, san]); // chưa biết khách là ai thì chưa mở kho (chuông có thể là của người trước)
  useEffect(() => {
    if (pha !== 'ghi') return undefined;
    const dau = Date.now(), h = setInterval(() => datGiay(Math.min(TIENG_TOI_DA_GIAY, Math.floor((Date.now() - dau) / 1000))), 250);
    datGiay(0);
    return () => clearInterval(h);
  }, [pha]);
  if (!duoc) return <div className="empty-note" {...ndDau('chuong.khongCo')}>{nd('chuong.khongCo')}</div>;
  if (!san) return <div className="empty-note" {...ndDau('chuong.cho')}>{nd('chuong.cho')}</div>;

  const bao = (khoa, loi = false, bien) => datTb({ khoa, chu: khoa ? nd(khoa, bien) : '', loi }); // câu báo của khối ghi âm = MỘT mục danh mục (gắn data-nd ở chỗ hiện)
  const dungNghe = () => { if (nghe.current) { nghe.current.tat(); nghe.current = null; } };
  const ngheThu = (blob) => { dungNghe(); if (blob) nghe.current = phatTieng(blob, 1); };
  const khiXong = (kq) => {
    ghi.current = null;
    if (kq.loi) { datPha('nghi'); bao('tieng.loiGhi', true); return; }
    datBan(kq); datTen(nd('tieng.tenMau', { so: soChuong.current + 1 })); datPha('dat'); bao('');
  };
  const ghiAm = async () => {
    if (dangXin.current || ghi.current || dangLuu.current) return; // đang chờ hộp xin quyền / đang ghi / đang lưu: bấm thêm không mở micro lần nữa
    if (ds.length >= TIENG_TOI_DA) { bao('tieng.daDay', true, { so: TIENG_TOI_DA }); return; }
    dungNghe(); bao('');
    dangXin.current = true;
    const r = await batDauGhiAm(khiXong);
    dangXin.current = false;
    if (r.loi) { if (!daGo.current) bao(r.loi === 'TU_CHOI' ? 'tieng.tuChoi' : 'tieng.loiGhi', true); return; }
    if (daGo.current) { r.huy(); return; } // màn đã đóng trong lúc chờ khách bấm "Cho phép": nhả micro ngay
    ghi.current = r; datPha('ghi');
  };
  const luu = async () => {
    if (dangLuu.current) return; // đang lưu (App iPhone chờ khung nhận tiếng, tới 20 giây): bấm thêm không lưu bản thứ hai
    dangLuu.current = true; datLuuDang(true);
    try {
      const tenDat = chuanTen(ten) || nd('tieng.tenMau', { so: ds.length + 1 });
      const r = await luuTieng({ ten: tenDat, blob: ban.blob, giay: ban.giay });
      if (r.loi) { bao(r.loi === 'KHUNG' ? 'tieng.loiMay' : 'tieng.khongLuu', true); return; } // KHÔNG báo "đã lưu" khi chưa lưu
      if (daGo.current) { if (daLuu) daLuu({ id: r.id, ten: tenDat }, true); return; } // khách đã đóng bảng trong lúc iPhone đang nhận chuông
      dungNghe(); datBan(null); datPha('nghi'); await lamMoi();
      datNoi(nd('tieng.daLuu', { ten: tenDat }));
      if (daLuu) daLuu({ id: r.id, ten: tenDat });
    } finally { dangLuu.current = false; if (!daGo.current) datLuuDang(false); }
  };
  /** Sau khi đổi tên / xoá: sửa mọi việc, thuốc đang dùng + chuông mặc định; App iPhone đặt lại nhắc (lưu bảng tự đồng bộ; bảng không đổi / không ghi được thì tự gọi). */
  const lanRa = (id, tenMoi) => {
    const moi = doiChuongTrongBang(bangMoi.current, id, tenMoi);
    if (moi === bangMoi.current || !luuBang(moi)) dongBoNhac();
    const macNay = docChuong().mac;
    if (macNay && macNay.id === id) ghiChuong({ mac: tenMoi ? { id, ten: tenMoi } : null });
    if (daDoi) daDoi(id, tenMoi);
  };
  const dongHang = () => datMo({ viec: '', id: '' });
  const doiTen = async (id) => {
    const moi = chuanTen(tenSua);
    if (!moi) return;
    if (await doiTenTieng(id, moi)) { lanRa(id, moi); await lamMoi(); } else datNoi(nd('chuong.loiKho'));
    if (!daGo.current) dongHang();
  };
  const xoa = async (t) => {
    dungNghe();
    if (await xoaTieng(t.id)) { delete tep.current[t.id]; lanRa(t.id, ''); await lamMoi(); datNoi(nd('tieng.daXoa', { ten: t.ten })); } else datNoi(nd('chuong.loiKho'));
    if (!daGo.current) dongHang();
  };
  const datMac = (t) => datNoi(ghiChuong({ mac: t && { id: t.id, ten: t.ten } }) ? nd('chuong.daMac', { ten: t ? t.ten : nd('tieng.chuong') }) : nd('chuong.loiKho'));
  const datLan = (so) => { if (ghiChuong({ lan: so })) dongBoNhac(); else datNoi(nd('chuong.loiKho')); }; // App iPhone: nhắc đã đặt kêu theo số lần mới
  const nut = (khoa, f, lop) => <button type="button" className={lop} onClick={f} {...ndDau(khoa)}>{nd(khoa)}</button>;
  const maMac = mac && (!daTai || ds.some((t) => t.id === mac.id)) ? mac.id : CUA_APP;

  const hang = (t) => {
    const id = t ? t.id : CUA_APP, on = maMac === id, sua = !!t && mo.viec === 'sua' && mo.id === id, hoi = !!t && mo.viec === 'xoa' && mo.id === id;
    return (
      <div key={id || 'app'} className={`tn-dong${on ? ' on' : ''}`}>
        {t ? <button type="button" className="tn-nghe" aria-label={nd('chuong.ngheAria', { ten: t.ten })} {...ndDau('chuong.ngheAria')} onClick={() => ngheThu(tep.current[id])}>▶</button> : <span className="tn-nghe tn-app"><Ico ten="bell" s={18} /></span>}
        <div className="tn-ten">
          {sua
            ? <input className="tl-in" autoFocus maxLength={TEN_TIENG_TOI_DA} aria-label={nd('tieng.tenAria')} value={tenSua} onChange={(e) => datTenSua(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') doiTen(id); if (e.key === 'Escape') { e.preventDefault(); dongHang(); } }} />
            : <><b {...(t ? {} : ndDau('tieng.chuong'))}>{t ? t.ten : nd('tieng.chuong')}</b><small {...ndDau(t ? 'tieng.giay' : 'chuong.coSan')}>{t ? nd('tieng.giay', { giay: t.giay }) : nd('chuong.coSan')}</small></>}
          {hoi && <small className="bn-loi" role="alert" {...ndDau('chuong.hoiLai')}>{nd('chuong.hoiLai')}</small>}
          {t && (
            <div className="tn-lenh">
              {sua && <>{nut('chuong.luuTen', () => doiTen(id))}{nut('chuong.thoi', dongHang)}</>}
              {hoi && <>{nut('chuong.xoa', () => xoa(t), 'do')}{nut('chuong.giuLai', dongHang)}</>}
              {!sua && !hoi && <>{nut('chuong.doiTen', () => { datTenSua(t.ten); datMo({ viec: 'sua', id }); })}{nut('chuong.bo', () => datMo({ viec: 'xoa', id }))}</>}
            </div>
          )}
        </div>
        <button type="button" className={`tn-mac${on ? ' on' : ''}`} aria-pressed={on} onClick={() => datMac(t)} {...ndDau(on ? 'chuong.macDinh' : 'chuong.datMac')}>{on && <Ico ten="check" s={13} />}{nd(on ? 'chuong.macDinh' : 'chuong.datMac')}</button>
      </div>
    );
  };
  const ip = trongAppIphone(), gioiHan = ip ? 'tieng.gioiHanIp' : 'tieng.gioiHan', lanPhu = ip ? 'chuong.mayLanPhuIp' : 'chuong.mayLanPhu';
  const khoaGioiHan = mayAd ? 'ad.chuong.gioiHan' : gioiHan, khoaLanPhu = mayAd ? 'ad.chuong.mayLanPhu' : lanPhu; // App Android bản mới: máy tự kêu cả khi App đã đóng (KH-AND-2)
  return (
    <div className="tn-quan-ly">
      {hang(null)}
      {ds.map(hang)}
      <div className="tn-ghi">
        {pha === 'nghi' && (
          <>
            <b {...ndDau('chuong.tuGhi')}>{nd('chuong.tuGhi')}</b><small {...ndDau('chuong.tuGhiPhu')}>{nd('chuong.tuGhiPhu', { giay: TIENG_TOI_DA_GIAY })}</small>
            {nut('tieng.ghiAm', ghiAm, 'checkout-btn giua')}
          </>
        )}
        {pha === 'ghi' && (
          <>
            <b className="tn-do" {...ndDau('tieng.dangGhi')}>{nd('tieng.dangGhi', { giay: TIENG_TOI_DA_GIAY })}</b>
            <div className="tn-gio" {...ndDau('chuong.dem')}>{nd('chuong.dem', { giay, toiDa: TIENG_TOI_DA_GIAY })}</div>
            <div className="tn-vach"><i style={{ width: `${(giay / TIENG_TOI_DA_GIAY) * 100}%` }} /></div>
            {nut('tieng.dung', () => ghi.current && ghi.current.dung(), 'checkout-btn giua')}
          </>
        )}
        {pha === 'dat' && ban && (
          <>
            <b {...ndDau('chuong.daGhi')}>{nd('chuong.daGhi', { giay: ban.giay })}</b>
            <label className="tl-lb"><span {...ndDau('tieng.tenGoiY')}>{nd('tieng.tenGoiY')}</span><input className="tl-in" maxLength={TEN_TIENG_TOI_DA} aria-label={nd('tieng.tenAria')} value={ten} onChange={(e) => datTen(e.target.value)} /></label>
            <div className="tn-ba">
              <button type="button" className="ghost-btn" disabled={luuDang} onClick={() => ngheThu(ban.blob)} {...ndDau('tieng.nghe')}>{nd('tieng.nghe')}</button>
              <button type="button" className="ghost-btn" disabled={luuDang} onClick={() => { if (dangLuu.current) return; dungNghe(); datBan(null); datPha('nghi'); ghiAm(); }} {...ndDau('tieng.ghiLai')}>{nd('tieng.ghiLai')}</button>
            </div>
            <button type="button" className="checkout-btn giua" disabled={luuDang} onClick={luu} {...ndDau(luuDang ? 'tieng.dangLuu' : 'tieng.luu')}>{nd(luuDang ? 'tieng.dangLuu' : 'tieng.luu')}</button>
          </>
        )}
        {tb.chu && <small className={tb.loi ? 'bn-loi' : ''} role="status" {...ndDau(tb.khoa)}>{tb.chu}</small>}
      </div>
      <div className="tn-lap">
        <b {...ndDau('chuong.mayLan')}>{nd('chuong.mayLan')}</b><small {...ndDau(khoaLanPhu)}>{nd(khoaLanPhu)}</small>
        <div className="bn-chips">{SO_LAN.map((so) => <div key={so} className={`filter-pill${lan === so ? ' active' : ''}`} aria-pressed={lan === so} {...bam(() => datLan(so))} {...ndDau('tieng.lan')}>{nd('tieng.lan', { so })}</div>)}</div>
      </div>
      <div className="tl-note"><span {...ndDau('tieng.micGiaiThich')}>{nd('tieng.micGiaiThich')}</span> <span {...ndDau(khoaGioiHan)}>{nd(khoaGioiHan)}</span></div>
      <Thongbao chu={noi} het={() => datNoi('')} />
    </div>
  );
}
