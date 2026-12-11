import { useEffect, useRef, useState } from 'react';
import { bam } from './bam.js';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import { trongAppIphone } from '../iphone.js';
import { dongBoNhac } from './dungKeHoach.js';
import { batDauGhiAm, chuanTen, dsTieng, ghiAmDuocPhep, hoiGhiAmMay, LAP_MAC_DINH, LAP_TOI_DA, LAP_TOI_THIEU, luuTieng, phatTieng, TIENG_TOI_DA, TIENG_TOI_DA_GIAY, xoaTieng } from '../tiengNhac.js';

const SO_LAN = Array.from({ length: LAP_TOI_DA - LAP_TOI_THIEU + 1 }, (_, i) => LAP_TOI_THIEU + i);
const Chip = ({ on, f, children, ...them }) => <div className={`filter-pill${on ? ' active' : ''}`} {...bam(f)} {...them}>{children}</div>;

/**
 * Khối "Tiếng nhắc" trong khung "Hẹn giờ nhắc" của bảng việc (KH-NHAC-2): chọn Chuông của App hoặc một tiếng tự ghi âm (ghi · nghe thử · đặt tên · lưu · xoá) + số lần lặp.
 * `tieng` = { id, ten, lan } | null; `datTieng` đổi lựa chọn. Chỉ xin micro khi khách bấm "Ghi âm". Ẩn khi không có MediaRecorder / công tắc hien.kh.ghiAm tắt;
 * App iPhone: hiện khi khung cầu nối v3 + công tắc hien.ip.ghiAm (KH-IOS-GHIAM) — hỏi khung lúc mở khối rồi vẽ lại.
 */
export default function TiengNhac({ tieng, datTieng }) {
  const [ds, datDs] = useState([]), [daTai, datDaTai] = useState(false);
  const [pha, datPha] = useState('nghi'); // 'nghi' | 'ghi' | 'dat' (đã ghi, chờ đặt tên)
  const [ban, datBan] = useState(null), [ten, datTen] = useState(''), [tb, datTb] = useState({ khoa: '', chu: '', loi: false });
  const [hoiXoa, datHoiXoa] = useState(false), [, datBietKhung] = useState(false), [luuDang, datLuuDang] = useState(false);
  const ghi = useRef(null), nghe = useRef(null), soTieng = useRef(0), dangXin = useRef(false), daGo = useRef(false), dangLuu = useRef(false);
  soTieng.current = ds.length;
  const lamMoi = () => dsTieng().then((x) => { datDs(x); datDaTai(true); });
  useEffect(() => {
    daGo.current = false;
    let daMo = false;
    const moKho = () => { if (!daMo && !daGo.current && ndHien('hien.kh.ghiAm') && ghiAmDuocPhep()) { daMo = true; lamMoi(); } }; // khối ẩn thì không mở kho
    moKho();
    hoiGhiAmMay().then((co) => { if (co && !daGo.current) { datBietKhung(true); moKho(); } }); // App iPhone: khung v3 trả lời → vẽ lại (ngoài khung / khung cũ: false, không vẽ lại)
    return () => { daGo.current = true; if (ghi.current) ghi.current.huy(); if (nghe.current) nghe.current.tat(); };
  }, []);
  if (!ndHien('hien.kh.ghiAm') || !ghiAmDuocPhep()) return null;

  const bao = (khoa, loi = false, bien) => datTb({ khoa, chu: khoa ? nd(khoa, bien) : '', loi }); // câu báo = MỘT mục danh mục (gắn data-nd ở chỗ hiện)
  const dungNghe = () => { if (nghe.current) { nghe.current.tat(); nghe.current = null; } };
  const khiXong = (kq) => {
    ghi.current = null;
    if (kq.loi) { datPha('nghi'); bao('tieng.loiGhi', true); return; }
    datBan(kq); datTen(nd('tieng.tenMau', { so: soTieng.current + 1 })); datPha('dat'); bao('');
  };
  const ghiAm = async () => {
    if (dangXin.current || ghi.current || dangLuu.current) return; // đang chờ hộp xin quyền / đang ghi / đang lưu: bấm thêm không mở micro lần nữa
    if (ds.length >= TIENG_TOI_DA) { bao('tieng.daDay', true, { so: TIENG_TOI_DA }); return; }
    dungNghe(); bao('');
    dangXin.current = true;
    const r = await batDauGhiAm(khiXong);
    dangXin.current = false;
    if (r.loi) { if (!daGo.current) bao(r.loi === 'TU_CHOI' ? 'tieng.tuChoi' : 'tieng.loiGhi', true); return; }
    if (daGo.current) { r.huy(); return; } // khung đã đóng trong lúc chờ khách bấm "Cho phép": nhả micro ngay
    ghi.current = r; datPha('ghi');
  };
  const luu = async () => {
    if (dangLuu.current) return; // đang lưu (App iPhone chờ khung nhận tiếng, tới 20 giây): bấm thêm không lưu bản thứ hai
    dangLuu.current = true; datLuuDang(true);
    try {
      const tenDat = chuanTen(ten) || nd('tieng.tenMau', { so: ds.length + 1 });
      const r = await luuTieng({ ten: tenDat, blob: ban.blob, giay: ban.giay });
      if (r.loi) { bao(r.loi === 'KHUNG' ? 'tieng.loiMay' : 'tieng.khongLuu', true); return; } // KHÔNG báo "đã lưu" khi chưa lưu; iPhone không nhận làm chuông → việc giữ Chuông của App
      dungNghe(); datBan(null); datPha('nghi'); await lamMoi();
      datTieng({ id: r.id, ten: tenDat, lan: tieng ? tieng.lan : LAP_MAC_DINH });
      bao('tieng.daLuu', false, { ten: tenDat });
    } finally { dangLuu.current = false; if (!daGo.current) datLuuDang(false); }
  };
  const xoa = async () => {
    if (!hoiXoa) { datHoiXoa(true); return; }
    const ten0 = tieng.ten;
    datHoiXoa(false);
    if (await xoaTieng(tieng.id)) { datTieng(null); await lamMoi(); dongBoNhac(); bao('tieng.daXoa', false, { ten: ten0 }); } // App iPhone: nhắc đã đặt của việc trỏ tiếng này về chuông App ngay (ngoài khung: không làm gì)
  };
  const chon = (t) => { datTieng(t ? { id: t.id, ten: t.ten, lan: tieng ? tieng.lan : LAP_MAC_DINH } : null); datHoiXoa(false); bao(''); };
  const thieu = daTai && tieng && !ds.some((t) => t.id === tieng.id);
  const gioiHan = trongAppIphone() ? 'tieng.gioiHanIp' : 'tieng.gioiHan'; // App iPhone v3: tiếng là chuông của thông báo nhắc, kêu cả khi App đóng

  return (
    <div className="bn-tieng">
      <h4 {...ndDau('tieng.nhan')}>{nd('tieng.nhan')}</h4>
      <div className="bn-chips">
        <Chip on={!tieng} f={() => chon(null)} {...ndDau('tieng.chuong')}>{nd('tieng.chuong')}</Chip>
        {ds.map((t) => <Chip key={t.id} on={!!tieng && tieng.id === t.id} f={() => chon(t)}>{t.ten} · {nd('tieng.giay', { giay: t.giay })}</Chip>)}
        {thieu && <Chip on f={() => {}}>{tieng.ten}{nd('tieng.chuaCo')}</Chip>}
      </div>
      {thieu && <small className="bn-loi" {...ndDau('tieng.thieu')}>{nd('tieng.thieu', { ten: tieng.ten })}</small>}
      {tieng && (
        <div className="bn-chips">
          <small {...ndDau('tieng.lanNhan')}>{nd('tieng.lanNhan')}</small>
          {SO_LAN.map((so) => <Chip key={so} on={tieng.lan === so} f={() => datTieng({ ...tieng, lan: so })}>{nd('tieng.lan', { so })}</Chip>)}
          {!thieu && <button type="button" className="bn-phu bn-xoa" onClick={xoa} {...ndDau(hoiXoa ? 'tieng.xoaHoiLai' : 'tieng.xoa')}>{nd(hoiXoa ? 'tieng.xoaHoiLai' : 'tieng.xoa')}</button>}
        </div>
      )}
      {pha === 'nghi' && <button type="button" className="bn-phu" onClick={ghiAm} {...ndDau('tieng.ghiAm')}>{nd('tieng.ghiAm')}</button>}
      {pha === 'ghi' && (
        <div className="bn-hanh">
          <small {...ndDau('tieng.dangGhi')}>{nd('tieng.dangGhi', { giay: TIENG_TOI_DA_GIAY })}</small>
          <button type="button" className="bn-xong" onClick={() => ghi.current && ghi.current.dung()} {...ndDau('tieng.dung')}>{nd('tieng.dung')}</button>
        </div>
      )}
      {pha === 'dat' && ban && (
        <div>
          <input type="text" value={ten} maxLength={40} placeholder={nd('tieng.tenGoiY')} aria-label={nd('tieng.tenAria')} onChange={(e) => datTen(e.target.value)} />
          <div className="bn-hanh">
            <button type="button" className="bn-phu" disabled={luuDang} onClick={() => { dungNghe(); nghe.current = phatTieng(ban.blob, 1); }} {...ndDau('tieng.nghe')}>{nd('tieng.nghe')}</button>
            <button type="button" className="bn-phu" disabled={luuDang} onClick={() => { if (dangLuu.current) return; dungNghe(); datBan(null); datPha('nghi'); ghiAm(); }} {...ndDau('tieng.ghiLai')}>{nd('tieng.ghiLai')}</button>
            <button type="button" className="bn-xong" disabled={luuDang} onClick={luu} {...ndDau(luuDang ? 'tieng.dangLuu' : 'tieng.luu')}>{nd(luuDang ? 'tieng.dangLuu' : 'tieng.luu')}</button>
          </div>
        </div>
      )}
      {tb.chu && <small className={tb.loi ? 'bn-loi' : ''} role="status" {...ndDau(tb.khoa)}>{tb.chu}</small>}
      <small {...ndDau('tieng.micGiaiThich')}>{nd('tieng.micGiaiThich')}</small>
      <small {...ndDau(gioiHan)}>{nd(gioiHan)}</small>
    </div>
  );
}
