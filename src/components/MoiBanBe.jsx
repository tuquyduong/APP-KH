import { useState } from 'react';
import { linkMoi } from '../luongDangNhap.js';
import { dinhDangSo } from '../dinhDang.js';
import { nd, ndDau } from '../noiDung/nd.js';
import Chu from './Chu.jsx';
import Man, { DauManCon } from './Man.jsx';
import Thongbao from './Thongbao.jsx';
import { IcoVe } from './BieuTuong.jsx';
import { bam } from './bam.js';
import '../giaoDien/gioi_thieu.css';

// Giới thiệu bạn bè (KH-GT-1, demo #referral + thẻ .ref-mini ở Trang chủ). Mọi con số và mã là của POS (`khach.gioi_thieu`) — App chỉ hiện; thưởng là voucher trong ví, App không làm màn thưởng riêng.
// Màn đặt ở components/ vì Phạm vi phiếu không có tệp pages/ mới.

/** Chia sẻ câu mời: hộp chia sẻ của máy (navigator.share) → không có / lỗi thì Sao chép. Trả 'chia' | 'huy' (khách bấm Huỷ) | 'chep' | 'loi' (cả hai hỏng).
 *  MỘT chỗ gọi — khi App iPhone có cầu nối chia sẻ thì thay ở đây. */
export async function chiaSe(cau) {
  if (navigator.share) {
    try { await navigator.share({ text: cau }); return 'chia'; } catch (e) { if (e && e.name === 'AbortError') return 'huy'; }
  }
  try { await navigator.clipboard.writeText(cau); return 'chep'; } catch { return 'loi'; }
}

/** Thẻ nhỏ cuối Trang chủ (demo `.ref-mini`) — chỉ vẽ khi App có `mo` (POS bật giới thiệu cho khách này). */
export function TheMoiBan({ mo }) {
  return (
    <div className="ref-mini" {...bam(mo)}>
      <IcoVe ten="invite" s={18} lop="ico-white" />
      <div style={{ flex: 1 }}><Chu k="home.refb" as="b" /><Chu k="home.refs" as="small" /></div>
      <Chu k="home.refn" />
    </div>
  );
}

export default function MoiBanBe({ gt, lui }) {
  const [thongBao, datThongBao] = useState('');
  const chia = async () => {
    const kq = await chiaSe(nd('gt.chiaSe', { ma: gt.ma, link: linkMoi(gt.ma) }));
    if (kq === 'chep') datThongBao(nd('gt.daSaoChep'));
    else if (kq === 'loi') datThongBao(nd('gt.khongSaoChep'));
  };
  const thuong = gt.daThuong === null ? null : gt.tran === null ? dinhDangSo(gt.daThuong) : `${dinhDangSo(gt.daThuong)} / ${dinhDangSo(gt.tran)}`;
  return (
    <Man id="referral">
      <DauManCon tieuDe={<span {...ndDau('gt.tieuDe')}>{nd('gt.tieuDe')}</span>} lui={lui} />
      <div className="ref-hero"><Chu k="rf.h" as="div" className="amt" /><Chu k="rf.s" as="div" className="s" /></div>
      <div className="ref-code-box"><Chu k="gt.ma.nhan" as="div" className="lbl" /><div className="code" {...ndDau('gt.ma')}>{gt.ma}</div></div>
      <div className="ref-share"><button type="button" className="chia" onClick={chia} {...ndDau('gt.chia')}>{nd('gt.chia')}</button></div>
      {(gt.daMoi !== null || thuong !== null) && (
        <div className="ref-stats" {...ndDau('gt.so')}>
          {gt.daMoi !== null && <div className="box"><div className="n">{dinhDangSo(gt.daMoi)}</div><Chu k="gt.daMoi" as="div" className="l" /></div>}
          {thuong !== null && <div className="box"><div className="n">{thuong}</div><Chu k="gt.thuong" as="div" className="l" /></div>}
        </div>
      )}
      <Thongbao chu={thongBao} het={() => datThongBao('')} />
    </Man>
  );
}
