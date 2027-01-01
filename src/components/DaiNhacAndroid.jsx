// Dải nhắc việc ở màn Kế hoạch (và Tài khoản khi máy chưa xoá xong lời nhắc cũ), chỉ trong App Android bản mới (KH-AND-2; hợp đồng cầu nối Android mục 1, 3.2, 3.3). Mỗi lúc MỘT dải, việc cần nhất trước; không có gì phải làm thì không hiện.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { duongNoiLai } from '../androidMay.js';
import { trongAppAndroid } from '../appAndroid.js';
import { dungMayAndroid } from '../dungKhung.js';
import { quyenNhacMay, xinQuyenNhacMay, moCaiDatApp } from '../mayNhac.js';
import { anDungGio, chonDai, coChuongBiTat, conXoaHet, daAnDungGio, datCaiDat, ketQuaCaiDat, ngheNhacMay, tungNoiMay } from '../nhacAndroid.js';
import { taoDuongDan } from '../duongDan.js';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import { Ico } from './BieuTuong.jsx';
import { bam } from './bam.js';
import { dongBoNhac, SU_KIEN_QUYEN_NHAC } from './dungKeHoach.js';
import '../giaoDien/bao_don.css';

const CHO_CUA_MS = 5000; // hợp đồng mục 1: quá ngần này chưa có cửa thì mời bật lại
const dungNhacMay = (doc) => useSyncExternalStore(ngheNhacMay, doc, doc);

/** @param {{ coViec: boolean, trang?: string }} props `coViec`: khách có việc hẹn nhắc · `trang`: màn đang đứng, bật lại xong thì về đúng màn đó */
export default function DaiNhacAndroid({ coViec, trang = 'kehoach' }) {
  const may = dungMayAndroid(), chuongTat = dungNhacMay(coChuongBiTat), conXoa = dungNhacMay(conXoaHet), caiDat = dungNhacMay(ketQuaCaiDat);
  const [q, datQ] = useState(null), [quaHan, datQuaHan] = useState(false), [daAn, datDaAn] = useState(daAnDungGio);
  useEffect(() => { const id = setTimeout(() => datQuaHan(true), CHO_CUA_MS); return () => clearTimeout(id); }, []);
  useEffect(() => {
    if (may !== 'noi') return undefined;
    let con = true;
    const hoi = () => { if (document.visibilityState === 'visible') quyenNhacMay().then((r) => { if (con && r.quyen) datQ(r); }); };
    hoi(); datCaiDat('');
    const veLai = () => { if (document.visibilityState === 'visible') datCaiDat(''); hoi(); };
    document.addEventListener('visibilitychange', veLai); // khách vừa từ Cài đặt quay lại
    window.addEventListener(SU_KIEN_QUYEN_NHAC, hoi); // vừa trả lời hộp hỏi mở từ nút "Nhắc tôi"
    return () => { con = false; document.removeEventListener('visibilitychange', veLai); window.removeEventListener(SU_KIEN_QUYEN_NHAC, hoi); };
  }, [may]);
  const dai = !trongAppAndroid() ? '' : chonDai({ may: caiDat === 'mat' ? 'mat' : may, quaHan, tungNoi: tungNoiMay(), q, chuongTat, daAn, conXoa, coViec });
  if (!dai || (dai !== 'xoaNot' && !ndHien('hien.ad.dai'))) return null; // "Xoá nốt" luôn hiện: nhắc của người trước còn trong máy thì không được giấu
  const xin = () => xinQuyenNhacMay().then((r) => { if (r.quyen) datQ(r); if (r.quyen === 'cho_phep') dongBoNhac(); });
  const batLai = (khoa, nut) => <><span {...ndDau(khoa)}>{nd(khoa)}</span><b><a href={duongNoiLai(taoDuongDan(trang))} style={{ display: 'block', margin: '-4px -12px', padding: '4px 12px', color: 'inherit', textDecoration: 'none' }} {...ndDau(nut)}>{nd(nut)}</a></b></>;
  const cau = (khoa, nut, lam) => <><span {...ndDau(khoa)}>{nd(khoa)}</span><b {...bam(lam)} {...ndDau(nut)}>{nd(nut)}</b></>;
  const chu = (khoa) => (caiDat === 'ket' ? 'ad.chiDuong' : khoa); // vừa bấm mà màn Cài đặt không hiện: đổi thành câu chỉ đường, nút vẫn còn
  return (
    <div className="nt-bar" id="androidNhac" data-dai={dai}>
      {dai === 'xoaNot' && batLai('ad.xoaNot.chu', 'ad.xoaNot.nut')}
      {dai === 'matNoi' && batLai('ad.matNoi.chu', 'ad.matNoi.nut')}
      {dai === 'quyen' && cau('ad.quyen.chu', 'ad.quyen.nut', xin)}
      {dai === 'tuChoi' && cau(chu('ad.tuChoi'), 'ad.moCaiDat', () => moCaiDatApp('thong_bao'))}
      {dai === 'hanChe' && cau(chu('ad.hanChe'), 'ad.moCaiDat', () => moCaiDatApp('app'))}
      {dai === 'chuongTat' && cau(chu('ad.chuongTat'), 'ad.moCaiDat', () => moCaiDatApp('thong_bao'))}
      {dai === 'dungGio' && <>{cau(chu('ad.dungGio.chu'), 'ad.dungGio.nut', () => moCaiDatApp('dung_gio'))}<i style={{ margin: -8, padding: 8, lineHeight: 0, cursor: 'pointer' }} aria-label={nd('ad.dungGio.dong')} {...ndDau('ad.dungGio.dong')} {...bam(() => { anDungGio(); datDaAn(true); })}><Ico ten="close" s={14} /></i></>}
    </div>
  );
}
