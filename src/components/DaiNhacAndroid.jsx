// Dải nhắc việc ở màn Kế hoạch, chỉ trong App Android bản mới (KH-AND-2; hợp đồng cầu nối Android mục 1, 3.2, 3.3). Mỗi lúc MỘT dải, việc cần nhất trước; không có gì phải làm thì không hiện.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { duongNoiLai } from '../androidMay.js';
import { trongAppAndroid } from '../appAndroid.js';
import { dungMayAndroid } from '../dungKhung.js';
import { quyenNhacMay, xinQuyenNhacMay, moCaiDatApp } from '../mayNhac.js';
import { anDungGio, chonDai, coChuongBiTat, daAnDungGio, ngheChuongBiTat, tungNoiMay } from '../nhacAndroid.js';
import { taoDuongDan } from '../duongDan.js';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import { Ico } from './BieuTuong.jsx';
import { bam } from './bam.js';
import { dongBoNhac, SU_KIEN_QUYEN_NHAC } from './dungKeHoach.js';
import '../giaoDien/bao_don.css';

const CHO_CUA_MS = 5000; // hợp đồng mục 1: quá ngần này chưa có cửa thì mời bật lại

export default function DaiNhacAndroid() {
  const may = dungMayAndroid(), chuongTat = useSyncExternalStore(ngheChuongBiTat, coChuongBiTat, coChuongBiTat);
  const [q, datQ] = useState(null), [quaHan, datQuaHan] = useState(false), [daAn, datDaAn] = useState(daAnDungGio), [hong, datHong] = useState(false);
  useEffect(() => { const id = setTimeout(() => datQuaHan(true), CHO_CUA_MS); return () => clearTimeout(id); }, []);
  useEffect(() => {
    if (may !== 'noi') return undefined;
    let con = true;
    const hoi = () => { if (document.visibilityState === 'visible') quyenNhacMay().then((r) => { if (con && r.quyen) datQ(r); }); };
    hoi(); datHong(false);
    document.addEventListener('visibilitychange', hoi); // khách vừa từ Cài đặt quay lại
    window.addEventListener(SU_KIEN_QUYEN_NHAC, hoi); // vừa trả lời hộp hỏi mở từ nút "Nhắc tôi"
    return () => { con = false; document.removeEventListener('visibilitychange', hoi); window.removeEventListener(SU_KIEN_QUYEN_NHAC, hoi); };
  }, [may]);
  const dai = !trongAppAndroid() || !ndHien('hien.ad.dai') ? '' : hong ? 'matNoi' : chonDai({ may, quaHan, tungNoi: tungNoiMay(), q, chuongTat, daAn });
  if (!dai) return null;
  const caiDat = (muc) => moCaiDatApp(muc).then((r) => { if (r.da_mo !== true) datHong(true); }); // phần riêng vừa bị máy tắt: Android không cho mở màn khác, phải bật lại trước
  const xin = () => xinQuyenNhacMay().then((r) => { if (r.quyen) datQ(r); if (r.quyen === 'cho_phep') dongBoNhac(); });
  const cau = (khoa, nut, lam) => <><span {...ndDau(khoa)}>{nd(khoa)}</span><b {...bam(lam)} {...ndDau(nut)}>{nd(nut)}</b></>;
  return (
    <div className="nt-bar" id="androidNhac" data-dai={dai}>
      {dai === 'matNoi' && <><span {...ndDau('ad.matNoi.chu')}>{nd('ad.matNoi.chu')}</span><b><a href={duongNoiLai(taoDuongDan('kehoach'))} style={{ display: 'block', margin: '-4px -12px', padding: '4px 12px', color: 'inherit', textDecoration: 'none' }} {...ndDau('ad.matNoi.nut')}>{nd('ad.matNoi.nut')}</a></b></>}
      {dai === 'quyen' && cau('ad.quyen.chu', 'ad.quyen.nut', xin)}
      {dai === 'tuChoi' && cau('ad.tuChoi', 'ad.moCaiDat', () => caiDat('thong_bao'))}
      {dai === 'hanChe' && cau('ad.hanChe', 'ad.moCaiDat', () => caiDat('app'))}
      {dai === 'chuongTat' && cau('ad.chuongTat', 'ad.moCaiDat', () => caiDat('thong_bao'))}
      {dai === 'dungGio' && <>{cau('ad.dungGio.chu', 'ad.dungGio.nut', () => caiDat('dung_gio'))}<i style={{ margin: -8, padding: 8, lineHeight: 0, cursor: 'pointer' }} aria-label={nd('ad.dungGio.dong')} {...ndDau('ad.dungGio.dong')} {...bam(() => { anDungGio(); datDaAn(true); })}><Ico ten="close" s={14} /></i></>}
    </div>
  );
}
