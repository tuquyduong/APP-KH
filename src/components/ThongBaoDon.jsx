// Thông báo (KH-TB-WEB → KH-THONG-BAO): HAI dòng công tắc ở Tài khoản ("Đơn hàng" · "Ưu đãi & tin mới", QĐ 08.12) + thẻ mời ở Theo dõi đơn (chỉ Đơn hàng).
// Luật ở src/thongBaoDay.js (component chỉ vẽ + gọi). Dòng "Ưu đãi & tin mới" có câu xin phép "khuyến mãi và quà tặng" (tb.tk.uu.loiIch) ngay dưới tên — chạm công tắc là đồng ý (Apple 4.5.4).
// Khuôn chép demo: dòng .menu-item.acc-it (Tài khoản › "Thông báo & âm thanh", huy hiệu m-bell) với .switch của màn Thông báo; thẻ .nt-state + chuông + .hq-b ("Thông báo đang tắt … Bật").
// KHÔNG hỏi quyền khi chưa chạm: batNhan chỉ chạy trong cú chạm công tắc / nút "Bật thông báo". Trong khung App iPhone v2 (KH-TB-IOS): cùng hai khối, đi đường APNs;
// khung cũ → ẩn. iPhone đã từ chối quyền → nút "Mở Cài đặt" (hàm 14).
import { useEffect, useState } from 'react';
import { batNhan, dangNhanMay, deSauMoi, docLuu, docQuyenIos, hoTroDay, layKhoa, nenMoi, quyenThongBao, tatNhan } from '../thongBaoDay.js';
import { trongAppIphone, moCaiDatApp, khiQuayLaiApp } from '../iphone.js';
import { bayGio, mocTuChuoi } from '../bayGio.js';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import Chu from './Chu.jsx';
import { Ico, Med, MedVe } from './BieuTuong.jsx';
import { bam } from './bam.js';
import '../giaoDien/thong_bao.css';

const bayMs = () => mocTuChuoi(bayGio());

const docNhan = () => ({ quyen: quyenThongBao(), dangNhan: dangNhanMay(), dangNhanUu: dangNhanMay(globalThis, 'uu') });

/** Trạng thái chung của các khối. `hoiKhoa` = có hỏi POS khoá của quán không (thẻ mời: chỉ khi máy hỗ trợ). */
function dungThongBao(hoiKhoa) {
  const [s, datS] = useState(() => ({ khoa: '', quanBat: null, quyen: quyenThongBao(), dangNhan: dangNhanMay(), dangNhanUu: dangNhanMay(globalThis, 'uu'), dang: false, loi: '', loiLoai: '' }));
  useEffect(() => {
    if (!hoiKhoa) return undefined;
    let huy = false;
    // quyền / đang nhận đọc lại SAU khi có khoá: trong App iPhone quyền chỉ biết sau lần hỏi khung (layKhoa)
    // Mở (lại) màn: App iPhone đọc LẠI quyền từ khung (khách có thể vừa bật / tắt trong Cài đặt từ màn khác) — layKhoa chỉ nhớ công tắc của quán
    layKhoa().then((khoa) => (khoa && trongAppIphone() ? docQuyenIos().then(() => khoa, () => khoa) : khoa))
      .then((khoa) => { if (!huy) datS((x) => ({ ...x, khoa, quanBat: !!khoa, ...docNhan() })); });
    // App iPhone: khách bấm "Mở Cài đặt", bật thông báo rồi quay lại → đọc lại quyền (không phải tắt hẳn App)
    const go = khiQuayLaiApp((mo) => { if (mo) docQuyenIos().then(() => { if (!huy) datS((x) => ({ ...x, ...docNhan() })); }); });
    return () => { huy = true; go(); };
  }, []);
  // batNhan / tatNhan được gọi NGAY trong cú chạm (đối số tính trước) — lời hỏi quyền còn trong cú chạm. Xong → đọc lại CẢ HAI loại từ bản lưu (loại kia giữ nguyên).
  const chay = (lenh, loai) => { datS((x) => ({ ...x, dang: true, loi: '', loiLoai: loai })); lenh.then((r) => datS((x) => ({ ...x, ...r, ...docNhan(), dang: false }))); };
  return { ...s, hoTro: hoTroDay(), bat: (loai = 'don') => { if (!s.dang) chay(batNhan(s.khoa, globalThis, loai), loai); }, tat: (loai = 'don') => { if (!s.dang) chay(tatNhan(globalThis, loai), loai); } };
}

// Hai dòng: [loại, lớp, khoá tên, khoá câu lợi ích, công tắc /admin]. Dòng Đơn hàng giữ lớp `tb-dong` (KH-TB-WEB); câu hướng dẫn (chặn / thêm App) chỉ ở dòng đầu.
const DONG = [['don', 'tb-dong', 'tb.tk.ten', 'tb.tk.loiIch', 'hien.tb.tk'], ['uu', 'tb-dong-uu', 'tb.tk.uu.ten', 'tb.tk.uu.loiIch', 'hien.tb.uu']];

/** Một dòng công tắc. */
function DongMot({ t, loai, lop, kTen, kLoiIch, dau }) {
  const chan = t.quyen === 'denied';
  const ios = trongAppIphone();
  const on = (loai === 'uu' ? t.dangNhanUu : t.dangNhan) && t.quyen === 'granted';
  const cham = chan ? () => {} : on ? () => t.tat(loai) : () => t.bat(loai);
  return (
    <div className={`menu-item acc-it ${lop}${chan ? ' dim' : ''}`}>
      <div className="ic">{loai === 'uu' ? <Med ten="gift" s={44} /> : <MedVe ten="bell" s={44} />}</div>
      <div className="t">
        <Chu k={kTen} />
        <Chu k={dau && !t.hoTro ? 'tb.tk.themApp' : dau && chan ? (ios ? 'tb.tk.chanIos' : 'tb.tk.chan') : kLoiIch} as="small" />
        {dau && chan && ios && <Chu k="tb.moCaiDat" as="button" type="button" className="hq-b tb-cai-dat" onClick={() => { moCaiDatApp(); }} />}
        {t.loi && t.loiLoai === loai && <small role="alert" {...ndDau('tb.loi')}>{t.loi}</small>}
      </div>
      {t.hoTro && <div className={`switch${on ? ' on' : ''}`} {...bam(cham)} role="switch" aria-checked={on} aria-disabled={chan || t.dang} aria-label={nd(kTen)} />}
    </div>
  );
}

/** Hai dòng ở Tài khoản › Cài đặt. Quán chưa bật (404 / khoá rỗng) → không vẽ. Trình duyệt không nhận được Web Push → dòng hướng dẫn, không công tắc. */
export function DongThongBao() {
  const t = dungThongBao(true);
  if (t.quanBat !== true) return null;
  const hien = DONG.filter((d) => ndHien(d[4]) && (d[0] === 'don' || t.hoTro));
  return hien.map(([loai, lop, kTen, kLoiIch], i) => <DongMot key={loai} t={t} loai={loai} lop={lop} kTen={kTen} kLoiIch={kLoiIch} dau={i === 0} />);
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
          <Chu k="tb.moi.bat" as="button" type="button" className={`hq-b${t.dang ? ' btn-disabled' : ''}`} onClick={() => { datVuaBat(true); t.bat('don'); }} />
          <Chu k="tb.moi.deSau" as="button" type="button" className="hq-b ghost" onClick={() => { deSauMoi(bayMs()); datDaAn(true); }} />
        </div>
      </div>
    </div>
  );
}
