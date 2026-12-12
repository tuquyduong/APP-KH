import { dungGia, dungHoiKhiToiGio } from '../heThong.js';
import GvDem from './GvDem.jsx';
import { bam } from './bam.js';
import { nd, ndDau } from '../noiDung/nd.js';
import Chu from './Chu.jsx';

/** KH-UUDAI-GON PA-A (12.12): Trang chủ chỉ vẽ ô khi Giờ vàng ĐANG chạy và có món ghép được (POS tắt / chưa tới / đã qua / chưa tải → không ô; ô Trắc nghiệm chiếm cả hàng).
 *  Ô ẩn ở pha 'truoc' / 'cho' nên Trang chủ tự hỏi lại /gio-vang khi tới giờ (dungHoiKhiToiGio — cùng chỗ với GvDem) để ô hiện ngay khi POS báo "đang chạy". */
export function dungCoGioVang() {
  const { tt, maGv, coMenu } = dungGia();
  dungHoiKhiToiGio();
  return !!tt && tt.pha === 'dang' && !(coMenu && maGv.size === 0);
}

/** Ô "Giờ vàng" ở Trang chủ (demo hb-t-flash, hbFlash): −X%, số món, đếm ngược. Không chữ về suất. Từ KH-UUDAI-GON PA-A Trang chủ chỉ vẽ ô khi đang chạy (dungCoGioVang);
 *  nhánh ô MỜ "Hiện chưa có" (POS tắt / không món ghép được / chưa tải) tạm giữ tới khi chủ quán duyệt PA-A — duyệt thì dọn (## Phát hiện của phiếu KH-UUDAI-GON). */
export default function OGioVang({ mo }) {
  const { tt, maGv, coMenu, soMon } = dungGia();
  if (!tt || (coMenu && maGv.size === 0)) {
    return (
      <div className="hb-tile hb-t-flash hb-mo">
        <div className="hb-ic"><b className="hb-off">−%</b></div>
        <div className="hb-tx">
          <Chu k="home.gvk" as="div" className="hb-k" />
          <Chu k="home.gv.chua" as="div" className="hb-h" />
        </div>
      </div>
    );
  }
  const dang = tt.pha === 'dang';
  const n = coMenu ? maGv.size : soMon;
  return (
    <div className="hb-tile hb-t-flash" {...bam(mo)}>
      <div className="hb-ic" {...ndDau('home.gv.so')}><b className="hb-off">−{tt.phanTram}%</b></div>
      <div className="hb-tx">
        <Chu k="home.gvk" as="div" className="hb-k" />
        <Chu k={dang ? 'home.gv.dang' : 'home.gv.cuoi'} as="div" className="hb-h" bien={{ so: n }} />
        <div className={`hb-s${dang ? ' live' : ''}`}><GvDem kieu="short" /></div>
      </div>
    </div>
  );
}
