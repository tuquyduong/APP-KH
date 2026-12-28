import { Ico } from './BieuTuong.jsx';
import { bam } from './bam.js';
import { nd, ndPhan, ndDau } from '../noiDung/nd.js';
import { THU_NGAN, WD } from '../noiDung/coDinh/lich.js';
import { luoiThang, thongTinNgay } from '../kehoach.js';
import { danhDauNgay, jd } from '../kehoachLap.js';

/**
 * Lịch tháng của demo (ngày dương, ngày âm, tiết khí, chuông việc, chấm lễ) — một chỗ cho màn Kế hoạch và bảng "Đặt việc nhắc" (KH-NHAC-4).
 * `thang` = { m, y }; `chon` = ngày đang chọn; `bangNhac` = bangCoNhac(…); `cham(d, m, y)`; `moQua` = làm mờ ngày đã qua; `lop` = lớp thêm của thẻ; `children` = chú thích dưới lưới.
 */
export default function LichThang({ thang, datThang, homNay, chon, bangNhac, cham, moQua = false, lop = '', children }) {
  const l0 = jd({ d: 1, m: thang.m, y: thang.y }) - 7, h = jd(homNay);
  const dauNgay = danhDauNgay(bangNhac, l0, l0 + 50, homNay); // phủ cả ô tháng trước / sau trên lưới
  const o = luoiThang(thang.y, thang.m, homNay, chon, (d, m, y) => dauNgay.get(jd({ d, m, y })));
  const doiThang = (n) => { const t = thang.y * 12 + thang.m - 1 + n; datThang({ y: Math.floor(t / 12), m: (t % 12) + 1 }); };
  return (
    <div className={`cal-card ${lop}`}>
      <div className="cal-nav"><span aria-label={nd('kh.thangTruoc')} {...bam(() => doiThang(-1))}>‹</span><b {...ndDau('kh.thang')}>{ndPhan('kh.thang', { m: thang.m, y: thang.y })}</b><span aria-label={nd('kh.thangSau')} {...bam(() => doiThang(1))}>›</span></div>
      <div className="cal-wd" {...ndDau('kh.lich')}>{[...THU_NGAN.slice(1), THU_NGAN[0]].map((t, i) => <span key={t} className={i === 6 ? 'sun' : undefined}>{t}</span>)}</div>
      <div className="cal-grid">
        {o.map((c) => (
          <div key={`${c.y}-${c.m}-${c.d}`} className={`cd ${[c.ngoai ? 'out' : '', c.homNay ? 'today' : '', c.chon ? 'sel' : '', c.cn ? 'sun' : '', c.le ? 'hol' : '', moQua && jd(c) < h ? 'cu' : ''].join(' ')}`}
            aria-label={`${WD[thongTinNgay(c.d, c.m, c.y).wd]} ${c.d}/${c.m}, ${c.am}`} aria-current={c.chon ? 'date' : undefined} {...bam(() => cham(c.d, c.m, c.y))}>
            <b>{c.d}</b><small>{c.am}</small>{c.tiet && <em>{c.tiet}</em>}
            <span className="dots">{c.coViec && <Ico ten="bell" s={10} lop={`cd-chuong ${c.coViec}`} />}{c.le && <i className="dh" />}</span>
          </div>
        ))}
      </div>
      {children}
    </div>
  );
}
