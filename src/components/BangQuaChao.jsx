import { useEffect, useRef, useState } from 'react';
import { dungCua, cuaToi } from '../duLieuKhach.js';
import { dungKho } from '../kho.js';
import { khoGioHoatDong } from '../gioHoatDong.js';
import { docQuaBao, ghiQuaBao } from '../luuMay.js';
import { quaBayGio } from '../quaChaoMung.js';
import { dinhDangGia } from '../dinhDang.js';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import BangNoi from './BangNoi.jsx';
import Chu from './Chu.jsx';

// Bảng báo Quà chào mừng LẦN ĐẦU (KH-VI-2, phiếu mục 5): hiện MỘT lần / khách khi /toi THẬT có `qua_chao_mung` còn hạn (theo giờ POS).
// `san` = App đã biết khách (luuMay.doiKhach xong → cờ của khách trước đã xoá). Cờ `kh_qua_bao` ghi NGAY khi bảng hiện (tải lại không hiện lại).
// `moVi` null (đang ở Ví) → "Xem ví" chỉ đóng. Số tiền, hạn từ POS; App không cộng / trừ gì.
export default function BangQuaChao({ san, moVi }) {
  const dl = dungCua(cuaToi, { that: true }).dl;
  dungKho(khoGioHoatDong); // bay_gio POS về → xét lại
  const daMo = useRef(null); // quà lúc mở bảng (giữ nguyên tới khi khách đóng)
  const [dong, datDong] = useState(false);
  if (!daMo.current && san && dl && ndHien('hien.vi.quaBao') && !docQuaBao()) daMo.current = quaBayGio(dl.khach);
  const q = daMo.current;
  useEffect(() => { if (q) ghiQuaBao(); }, [q]);
  if (!q || dong) return null;
  const tat = () => datDong(true);
  const so = dinhDangGia(q.soTien);
  return (
    <BangNoi tieuDe={<span {...ndDau('vt.qua.bang.t')}>{nd('vt.qua.bang.t', { so })}</span>} nhan={nd('vt.qua.bang.t', { so })}
      phu={<span {...ndDau('vt.qua.bang.p')}>{nd('vt.qua.bang.p', { ngay: q.ngayTron })}</span>} dong={tat}>
      <div className="bqc">
        <button type="button" className="checkout-btn" onClick={() => { tat(); if (moVi) moVi(); }}><Chu k="vt.qua.bang.xem" /><span>→</span></button>
        <Chu k="vt.qua.bang.sau" as="button" type="button" className="ghost-btn" onClick={tat} />
      </div>
    </BangNoi>
  );
}
