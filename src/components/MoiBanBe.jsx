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

export default function MoiBanBe({ gt, ten, lui }) {
  const [thongBao, datThongBao] = useState('');
  const chia = async () => {
    const bien = { ma: gt.ma, link: linkMoi(gt.ma) };
    const kq = await chiaSe(ten ? nd('gt.chiaSe', { ...bien, ten }) : nd('gt.chiaSeKhongTen', bien));
    if (kq === 'chep') datThongBao(nd('gt.daSaoChep'));
    else if (kq === 'loi') datThongBao(nd('gt.khongSaoChep'));
  };
  // Dòng số theo mẫu chủ quán: "Đã mời: {n} người · Tháng này đã nhận quà: {k} / {N}" — thiếu số nào bỏ phần đó (không hiện 0).
  const thuong = gt.daThuong === null ? null : gt.tran === null ? dinhDangSo(gt.daThuong) : `${dinhDangSo(gt.daThuong)} / ${dinhDangSo(gt.tran)}`;
  const dongSo = [gt.daMoi !== null && nd('gt.daMoi', { so: dinhDangSo(gt.daMoi) }), thuong !== null && nd('gt.thuong', { so: thuong })].filter(Boolean).join(' · ');
  return (
    <Man id="referral">
      <DauManCon tieuDe={<span {...ndDau('gt.tieuDe')}>{nd('gt.tieuDe')}</span>} lui={lui} />
      <div className="ref-code-box"><Chu k="gt.ma.nhan" as="div" className="lbl" /><div className="code" {...ndDau('gt.ma')}>{gt.ma}</div></div>
      <div className="ref-share"><button type="button" className="chia" onClick={chia} {...ndDau('gt.chia')}>{nd('gt.chia')}</button></div>
      <Chu k="gt.giaiThich" as="div" className="ref-note" />
      {dongSo && <div className="ref-line" {...ndDau('gt.so')}>{dongSo}</div>}
      <Thongbao chu={thongBao} het={() => datThongBao('')} />
    </Man>
  );
}
