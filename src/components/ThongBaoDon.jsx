// Thông báo "Đơn đã sẵn sàng" (KH-TB-WEB): dòng công tắc ở Tài khoản + thẻ mời ở Theo dõi đơn. Luật ở src/thongBaoDay.js (component chỉ vẽ + gọi).
// Khuôn chép demo: dòng .menu-item.acc-it (Tài khoản › "Thông báo & âm thanh", huy hiệu m-bell) với .switch của màn Thông báo; thẻ .nt-state + chuông + .hq-b ("Thông báo đang tắt … Bật").
// KHÔNG hỏi quyền khi chưa chạm: batNhan chỉ chạy trong cú chạm công tắc / nút "Bật thông báo". Trong khung App iPhone v2 (KH-TB-IOS): cùng hai khối, đi đường APNs;
// khung cũ → ẩn. iPhone đã từ chối quyền → nút "Mở Cài đặt" (hàm 14).
import { useEffect, useState } from 'react';
import { batNhan, dangNhanMay, deSauMoi, docLuu, docQuyenIos, hoTroDay, layKhoa, nenMoi, quyenThongBao, tatNhan } from '../thongBaoDay.js';
import { trongAppIphone, moCaiDatApp, khiQuayLaiApp } from '../iphone.js';
import { bayGio, mocTuChuoi } from '../bayGio.js';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import Chu from './Chu.jsx';
import { Ico, MedVe } from './BieuTuong.jsx';
import { bam } from './bam.js';
import '../giaoDien/thong_bao.css';

const bayMs = () => mocTuChuoi(bayGio());

/** Trạng thái chung của hai khối. `hoiKhoa` = có hỏi POS khoá của quán không (thẻ mời: chỉ khi máy hỗ trợ). */
function dungThongBao(hoiKhoa) {
  const [s, datS] = useState(() => ({ khoa: '', quanBat: null, quyen: quyenThongBao(), dangNhan: dangNhanMay(), dang: false, loi: '' }));
  useEffect(() => {
    if (!hoiKhoa) return undefined;
    let huy = false;
    // quyền / đang nhận đọc lại SAU khi có khoá: trong App iPhone quyền chỉ biết sau lần hỏi khung (layKhoa)
    // Mở (lại) màn: App iPhone đọc LẠI quyền từ khung (khách có thể vừa bật / tắt trong Cài đặt từ màn khác) — layKhoa chỉ nhớ công tắc của quán
    layKhoa().then((khoa) => (khoa && trongAppIphone() ? docQuyenIos().then(() => khoa, () => khoa) : khoa))
      .then((khoa) => { if (!huy) datS((x) => ({ ...x, khoa, quanBat: !!khoa, quyen: quyenThongBao(), dangNhan: dangNhanMay() })); });
    // App iPhone: khách bấm "Mở Cài đặt", bật thông báo rồi quay lại → đọc lại quyền (không phải tắt hẳn App)
    const go = khiQuayLaiApp((mo) => { if (mo) docQuyenIos().then(() => { if (!huy) datS((x) => ({ ...x, quyen: quyenThongBao(), dangNhan: dangNhanMay() })); }); });
    return () => { huy = true; go(); };
  }, []);
  // batNhan / tatNhan được gọi NGAY trong cú chạm (đối số tính trước) — lời hỏi quyền còn trong cú chạm.
  const chay = (lenh) => { datS((x) => ({ ...x, dang: true, loi: '' })); lenh.then((r) => datS((x) => ({ ...x, ...r, dang: false }))); };
  return { ...s, hoTro: hoTroDay(), bat: () => { if (!s.dang) chay(batNhan(s.khoa)); }, tat: () => { if (!s.dang) chay(tatNhan()); } };
}

/** Dòng ở Tài khoản › Cài đặt. Quán chưa bật (404 / khoá rỗng) → không vẽ. Trình duyệt không nhận được Web Push → một dòng hướng dẫn, không công tắc. */
export function DongThongBao() {
  const t = dungThongBao(true);
  if (t.quanBat !== true || !ndHien('hien.tb.tk')) return null;
  const chan = t.quyen === 'denied';
  const ios = trongAppIphone();
  const on = t.dangNhan && t.quyen === 'granted';
  const cham = chan ? () => {} : on ? t.tat : t.bat;
  return (
    <div className={`menu-item acc-it tb-dong${chan ? ' dim' : ''}`}>
      <div className="ic"><MedVe ten="bell" s={44} /></div>
      <div className="t">
        <Chu k="tb.tk.ten" />
        <Chu k={!t.hoTro ? 'tb.tk.themApp' : chan ? (ios ? 'tb.tk.chanIos' : 'tb.tk.chan') : 'tb.tk.loiIch'} as="small" />
        {chan && ios && <Chu k="tb.moCaiDat" as="button" type="button" className="hq-b tb-cai-dat" onClick={() => { moCaiDatApp(); }} />}
        {t.loi && <small role="alert" {...ndDau('tb.loi')}>{t.loi}</small>}
      </div>
      {t.hoTro && <div className={`switch${on ? ' on' : ''}`} {...bam(cham)} role="switch" aria-checked={on} aria-disabled={chan || t.dang} aria-label={nd('tb.tk.ten')} />}
    </div>
  );
}

/** Thẻ mời ở Theo dõi đơn (đơn nhận tại quán). `cau`: 'datXong' (vừa đặt, chờ làm) | 'dangLam' (mở lại đơn đang làm). */
export function TheMoiThongBao({ cau }) {
  const t = dungThongBao(hoTroDay());
  const [daAn, datDaAn] = useState(false);
  const [vuaBat, datVuaBat] = useState(false);
  if (!ndHien('hien.tb.moi')) return null;
  if (vuaBat && t.dangNhan) return <div className="nt-state on tb-moi" role="status"><Ico ten="check" s={16} /><Chu k="tb.moi.daBat" as="div" /></div>;
  if (daAn || !nenMoi({ ...t, luu: docLuu(), bay: bayMs() })) return null;
  return (
    <div className="nt-state tb-moi">
      <Ico ten="bell" s={16} />
      <div>
        <Chu k="tb.moi.tieuDe" />
        <Chu k={cau === 'dangLam' ? 'tb.moi.dangLam' : 'tb.moi.datXong'} as="small" />
        {t.loi && <small role="alert" {...ndDau('tb.loi')}>{t.loi}</small>}
        <div className="hq-btns">
          <Chu k="tb.moi.bat" as="button" type="button" className={`hq-b${t.dang ? ' btn-disabled' : ''}`} onClick={() => { datVuaBat(true); t.bat(); }} />
          <Chu k="tb.moi.deSau" as="button" type="button" className="hq-b ghost" onClick={() => { deSauMoi(bayMs()); datDaAn(true); }} />
        </div>
      </div>
    </div>
  );
}
