import { useState } from 'react';
import { DL, MENU, THE_CHAT, TU_KHOA_MON } from '../noiDung/theChat.js';
import { nd, ndDs, ndHien, ndDau } from '../noiDung/nd.js';
import { goiYMon } from '../tracNghiem.js';
import { kieuGoiYHomNay } from '../tracNghiemLuu.js';
import { dsBanChay, uuDaiNhieuNhat, phanGoiYChung, soMonUuDai } from '../monPos.js';
import { dungGia } from '../heThong.js';
import { bayGio } from '../bayGio.js';
import Chu from './Chu.jsx';
import MonO from './MonO.jsx';
import { bam } from './bam.js';

const TOI_DA_HOME = 4; // số thẻ của "Gợi ý hôm nay" ở Trang chủ (phiếu KH-TN-3 A3)

/** Khối món dùng chung hai màn: tiêu đề + (nhiều phần thì có nút chọn phần, khuôn `.hseg` của "Bán chạy | Ưu đãi") + lưới `.grid2` thẻ MonO. `phan` = [{ ma, khoa, mon }]. */
export default function KhoiGoiYMon({ khoaTieuDe, bien, phan, chonMon, cuoi = null }) {
  const [chon, datChon] = useState('');
  if (!phan.length) return null;
  const dang = phan.find((p) => p.ma === chon) || phan[0];
  return (
    <>
      <div className="sec-head"><h2 {...ndDau(khoaTieuDe)}>{nd(khoaTieuDe, bien)}</h2></div>
      {phan.length > 1 && (
        <div className="hseg" role="tablist">
          {phan.map((p) => <button type="button" role="tab" key={p.ma} aria-selected={dang.ma === p.ma} className={dang.ma === p.ma ? 'on' : ''} onClick={() => datChon(p.ma)} {...ndDau(p.khoa)}>{nd(p.khoa)}</button>)}
        </div>
      )}
      <div className="grid2">{dang.mon.map((m) => <MonO key={m.ma} mon={m} chon={chonMon} />)}</div>
      {cuoi}
    </>
  );
}

/** "Ưu đãi nhiều nhất" của menu `ds` (một chỗ cho Trang chủ và màn kết quả): món đang Giờ vàng bỏ (luật D5: không có giá hạng). */
/** "Ưu đãi nhiều nhất" dùng chung (Trang chủ, Menu Highlands, gợi ý): số món ở /admin (home.uuDai.so), theo hạng khách đang đăng nhập (chủ quán 11.12). */
export function dungUuDai(ds) {
  const { dsHang, tt, maGv, hangToi } = dungGia();
  return uuDaiNhieuNhat(ds, dsHang, tt && tt.pha === 'dang' ? maGv : new Set(), soMonUuDai(nd('home.uuDai.so')), hangToi);
}

/** Màn kết quả trắc nghiệm, khách Dưới 80% / chưa trả lời: Quán giới thiệu · Bán chạy nhất · Ưu đãi nhiều nhất (phần trống ẩn, cả ba trống → không khối). `ds` = menu của App. */
export function GoiYKetQua({ ds, chonMon }) {
  const uuDai = dungUuDai(ds);
  if (!ndHien('hien.tnk.goiYChung') || !ds) return null;
  const phan = phanGoiYChung(ds, { quan: ndDs('goiY.mon'), banChay: ndDs('home.banChay'), uuDai });
  return <KhoiGoiYMon khoaTieuDe="goiY.kq.tieuDe" phan={phan} chonMon={chonMon} />;
}

/**
 * Trang chủ, khối "Gợi ý hôm nay" (mọi khách): đã đăng nhập + Trên 80% → món theo thể (cùng nguồn màn kết quả: goiYMon); còn lại → danh sách "Món quán giới thiệu".
 * Hết món → ẩn khối. `klLuu` do App truyền vào (chỉ có khi đã đăng nhập) — không đọc máy khách ở đây.
 */
export function GoiYHomNay({ dangNhap, klLuu, ds, chonMon, moKetQua }) {
  if (!ndHien('hien.home.goiY')) return null;
  const theThe = kieuGoiYHomNay(dangNhap, klLuu) === 'the' ? goiYMon(DL, MENU, TU_KHOA_MON, klLuu, ds, bayGio()).mon.slice(0, TOI_DA_HOME) : [];
  const dungThe = theThe.length > 0; // không món nào hợp thể → dùng danh sách quán, không đề "Hợp với thể" cho món không hợp
  const mon = dungThe ? theThe : dsBanChay(ndDs('goiY.mon'), ds).slice(0, TOI_DA_HOME);
  if (!mon.length) return null;
  const xem = dungThe && <div className="more-l"><span {...bam(moKetQua)} {...ndDau('home.q.xem')}>{nd('home.q.xem')}</span></div>;
  return (
    <>
      <KhoiGoiYMon khoaTieuDe={dungThe ? 'goiY.tieuDe.the' : 'goiY.tieuDe.quan'} bien={dungThe ? { the: THE_CHAT[klLuu.picks[0]].ten } : undefined} phan={[{ ma: 'x', khoa: '', mon }]} chonMon={chonMon} cuoi={xem} />
      <Chu k="home.disc" as="div" className="care-disclaimer" />
    </>
  );
}
