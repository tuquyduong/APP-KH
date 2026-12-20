import { dungGia, dungHoiKhiToiGio } from '../heThong.js';
import GvDem from './GvDem.jsx';
import { bam } from './bam.js';
import { ndDau } from '../noiDung/nd.js';
import Chu from './Chu.jsx';

/** KH-UUDAI-GON PA-A (12.12): Trang chủ chỉ vẽ ô khi Giờ vàng ĐANG chạy và có món ghép được (POS tắt / chưa tới / đã qua / chưa tải → không ô; ô Trắc nghiệm chiếm cả hàng).
 *  Ô ẩn ở pha 'truoc' / 'cho' nên Trang chủ tự hỏi lại /gio-vang khi tới giờ (dungHoiKhiToiGio — cùng chỗ với GvDem) để ô hiện ngay khi POS báo "đang chạy". */
export function dungCoGioVang() {
  const { tt, maGv, coMenu } = dungGia();
  dungHoiKhiToiGio();
  return !!tt && tt.pha === 'dang' && !(coMenu && maGv.size === 0);
}

/** Ô "Giờ vàng" ở Trang chủ (demo hb-t-flash, hbFlash): −X%, số món, đếm ngược. Không chữ về suất. Trang chủ CHỈ vẽ ô khi Giờ vàng đang chạy và có món ghép được
 *  (dungCoGioVang — KH-UUDAI-GON PA-A, chủ quán 12.12 09:36–09:45); ô mờ "Hiện chưa có" của KH-UI-3c đã bỏ (KH-DON-4). */
export default function OGioVang({ mo }) {
  const { tt, maGv, coMenu, soMon } = dungGia();
  if (!tt) return null; // Trang chủ đã lọc bằng dungCoGioVang — chốt chặn khi dùng chỗ khác
  const n = coMenu ? maGv.size : soMon;
  return (
    <div className="hb-tile hb-t-flash" {...bam(mo)}>
      <div className="hb-ic" {...ndDau('home.gv.so')}>{tt.den && <Chu k="home.gv.den" as="small" className="hb-den" />}<b className="hb-off">−{tt.phanTram}%</b></div>{/* v62: các món khác % → "tới −X%" (X = % cao nhất) */}
      <div className="hb-tx">
        <Chu k="home.gvk" as="div" className="hb-k" />
        <Chu k="home.gv.dang" as="div" className="hb-h" bien={{ so: n }} />
        <div className="hb-s live"><GvDem kieu="short" /></div>
      </div>
    </div>
  );
}
