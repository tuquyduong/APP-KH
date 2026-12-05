import { useEffect, useRef, useState } from 'react';
import { bam } from './bam.js';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import { batDauGhiAm, chuanTen, dsTieng, ghiAmDuocPhep, LAP_MAC_DINH, LAP_TOI_DA, LAP_TOI_THIEU, luuTieng, phatTieng, TIENG_TOI_DA, TIENG_TOI_DA_GIAY, xoaTieng } from '../tiengNhac.js';

const SO_LAN = Array.from({ length: LAP_TOI_DA - LAP_TOI_THIEU + 1 }, (_, i) => LAP_TOI_THIEU + i);
const Chip = ({ on, f, children, ...them }) => <div className={`filter-pill${on ? ' active' : ''}`} {...bam(f)} {...them}>{children}</div>;

/**
 * Khối "Tiếng nhắc" trong khung "Hẹn giờ nhắc" của bảng việc (KH-NHAC-2): chọn Chuông của App hoặc một tiếng tự ghi âm (ghi · nghe thử · đặt tên · lưu · xoá) + số lần lặp.
 * `tieng` = { id, ten, lan } | null; `datTieng` đổi lựa chọn. Chỉ xin micro khi khách bấm "Ghi âm". Ẩn khi App iPhone / không có MediaRecorder / công tắc hien.kh.ghiAm tắt.
 */
export default function TiengNhac({ tieng, datTieng }) {
  const [ds, datDs] = useState([]), [daTai, datDaTai] = useState(false);
  const [pha, datPha] = useState('nghi'); // 'nghi' | 'ghi' | 'dat' (đã ghi, chờ đặt tên)
  const [ban, datBan] = useState(null), [ten, datTen] = useState(''), [tb, datTb] = useState({ chu: '', loi: false });
  const [hoiXoa, datHoiXoa] = useState(false);
  const ghi = useRef(null), nghe = useRef(null), soTieng = useRef(0);
  soTieng.current = ds.length;
  const lamMoi = () => dsTieng().then((x) => { datDs(x); datDaTai(true); });
  useEffect(() => { lamMoi(); return () => { if (ghi.current) ghi.current.huy(); if (nghe.current) nghe.current.tat(); }; }, []);
  if (!ndHien('hien.kh.ghiAm') || !ghiAmDuocPhep()) return null;

  const bao = (chu, loi = false) => datTb({ chu, loi });
  const dungNghe = () => { if (nghe.current) { nghe.current.tat(); nghe.current = null; } };
  const khiXong = (kq) => {
    ghi.current = null;
    if (kq.loi) { datPha('nghi'); bao(nd('kh.tieng.loiGhi'), true); return; }
    datBan(kq); datTen(nd('kh.tieng.tenMau', { so: soTieng.current + 1 })); datPha('dat'); bao('');
  };
  const ghiAm = async () => {
    if (ds.length >= TIENG_TOI_DA) { bao(nd('kh.tieng.daDay', { so: TIENG_TOI_DA }), true); return; }
    dungNghe(); bao('');
    const r = await batDauGhiAm(khiXong);
    if (r.loi) { bao(nd(r.loi === 'TU_CHOI' ? 'kh.tieng.tuChoi' : 'kh.tieng.loiGhi'), true); return; }
    ghi.current = r; datPha('ghi');
  };
  const luu = async () => {
    const tenDat = chuanTen(ten) || nd('kh.tieng.tenMau', { so: ds.length + 1 });
    const r = await luuTieng({ ten: tenDat, blob: ban.blob, giay: ban.giay });
    if (r.loi) { bao(nd('kh.tieng.khongLuu'), true); return; } // KHÔNG báo "đã lưu" khi chưa lưu
    dungNghe(); datBan(null); datPha('nghi'); await lamMoi();
    datTieng({ id: r.id, ten: tenDat, lan: tieng ? tieng.lan : LAP_MAC_DINH });
    bao(nd('kh.tieng.daLuu', { ten: tenDat }));
  };
  const xoa = async () => {
    if (!hoiXoa) { datHoiXoa(true); return; }
    const ten0 = tieng.ten;
    datHoiXoa(false);
    if (await xoaTieng(tieng.id)) { datTieng(null); await lamMoi(); bao(nd('kh.tieng.daXoa', { ten: ten0 })); }
  };
  const chon = (t) => { datTieng(t ? { id: t.id, ten: t.ten, lan: tieng ? tieng.lan : LAP_MAC_DINH } : null); datHoiXoa(false); bao(''); };
  const thieu = daTai && tieng && !ds.some((t) => t.id === tieng.id);

  return (
    <div className="bn-tieng">
      <h4 {...ndDau('kh.tieng.nhan')}>{nd('kh.tieng.nhan')}</h4>
      <div className="bn-chips">
        <Chip on={!tieng} f={() => chon(null)} {...ndDau('kh.tieng.chuong')}>{nd('kh.tieng.chuong')}</Chip>
        {ds.map((t) => <Chip key={t.id} on={!!tieng && tieng.id === t.id} f={() => chon(t)}>{t.ten} · {nd('kh.tieng.giay', { giay: t.giay })}</Chip>)}
        {thieu && <Chip on f={() => {}}>{tieng.ten}{nd('kh.tieng.chuaCo')}</Chip>}
      </div>
      {thieu && <small className="bn-loi" {...ndDau('kh.tieng.thieu')}>{nd('kh.tieng.thieu', { ten: tieng.ten })}</small>}
      {tieng && (
        <div className="bn-chips">
          <small {...ndDau('kh.tieng.lanNhan')}>{nd('kh.tieng.lanNhan')}</small>
          {SO_LAN.map((so) => <Chip key={so} on={tieng.lan === so} f={() => datTieng({ ...tieng, lan: so })}>{nd('kh.tieng.lan', { so })}</Chip>)}
          {!thieu && <button type="button" className="bn-phu bn-xoa" onClick={xoa} {...ndDau(hoiXoa ? 'kh.tieng.xoaHoiLai' : 'kh.tieng.xoa')}>{nd(hoiXoa ? 'kh.tieng.xoaHoiLai' : 'kh.tieng.xoa')}</button>}
        </div>
      )}
      {pha === 'nghi' && <button type="button" className="bn-phu" onClick={ghiAm} {...ndDau('kh.tieng.ghiAm')}>{nd('kh.tieng.ghiAm')}</button>}
      {pha === 'ghi' && (
        <div className="bn-hanh">
          <small {...ndDau('kh.tieng.dangGhi')}>{nd('kh.tieng.dangGhi', { giay: TIENG_TOI_DA_GIAY })}</small>
          <button type="button" className="bn-xong" onClick={() => ghi.current && ghi.current.dung()} {...ndDau('kh.tieng.dung')}>{nd('kh.tieng.dung')}</button>
        </div>
      )}
      {pha === 'dat' && ban && (
        <div>
          <input type="text" value={ten} maxLength={40} placeholder={nd('kh.tieng.tenGoiY')} aria-label={nd('kh.tieng.tenAria')} onChange={(e) => datTen(e.target.value)} />
          <div className="bn-hanh">
            <button type="button" className="bn-phu" onClick={() => { dungNghe(); nghe.current = phatTieng(ban.blob, 1); }} {...ndDau('kh.tieng.nghe')}>{nd('kh.tieng.nghe')}</button>
            <button type="button" className="bn-phu" onClick={() => { dungNghe(); datBan(null); datPha('nghi'); ghiAm(); }} {...ndDau('kh.tieng.ghiLai')}>{nd('kh.tieng.ghiLai')}</button>
            <button type="button" className="bn-xong" onClick={luu} {...ndDau('kh.tieng.luu')}>{nd('kh.tieng.luu')}</button>
          </div>
        </div>
      )}
      {tb.chu && <small className={tb.loi ? 'bn-loi' : ''} role="status">{tb.chu}</small>}
      <small {...ndDau('kh.tieng.micGiaiThich')}>{nd('kh.tieng.micGiaiThich')}</small>
      <small {...ndDau('kh.tieng.gioiHan')}>{nd('kh.tieng.gioiHan')}</small>
    </div>
  );
}
