import { useEffect, useRef, useState } from 'react';
import { ngam, dangCheDoSua } from '../api.js';
import { dungCua, cuaToi } from '../duLieuKhach.js';
import { docCoPin } from '../luongDangNhap.js';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import Chu from './Chu.jsx';
import PinSheet from './PinSheet.jsx';

// PIN bắt buộc sau lần nạp đầu (KH-MK-1 C, chủ quán 30.11 "3a"). Tự đọc kho /toi (GET /toi `co_pin`, `so_du_vi`):
//   `sauNap` (màn "Đã nạp") → mở khi `co_pin` chưa là true (chưa biết: POS trả CAN_PIN_CU thì đóng êm); `so` = số vừa nạp (chữ) cho dòng "✓ Đã nạp".
//   không `sauNap` (Ví, Thanh toán bật trả bằng số dư) → chỉ mở khi `co_pin === false` và số dư > 0 (khách thoát giữa chừng lần trước).
// Không nút đóng; chạm nền / Esc không đóng (PinSheet `batBuoc`); Back của máy không đóng (đẩy lại mục lịch sử cùng địa chỉ — bộ định tuyến thấy địa chỉ không đổi).
// Đặt xong → lấy lại /toi ngầm (PinSheet đã ghi `co_pin: true` vào kho).
export default function PinBatBuoc({ sauNap = false, so = '' }) {
  const k = (dungCua(cuaToi, { that: true }).dl || {}).khach;
  const coPin = docCoPin(k);
  const [het, datHet] = useState(false);
  const daMo = useRef(false); // đã mở thì giữ tới khi khách bấm Xong (đặt xong kho /toi thành co_pin: true — không được tắt trước màn "Đã lưu")
  if (!!k && ndHien('hien.vt.pinBatBuoc') && !dangCheDoSua() /* /admin chặn PUT /pin — bảng không đóng được sẽ kẹt người sửa */ && (sauNap ? coPin !== true : coPin === false && k.so_du_vi > 0)) daMo.current = true;
  const mo = !het && daMo.current;
  useEffect(() => {
    if (!mo) return undefined;
    const giu = () => window.history.pushState(window.history.state, '', window.location.href);
    giu();
    window.addEventListener('popstate', giu);
    return () => window.removeEventListener('popstate', giu);
  }, [mo]);
  if (!mo) return null;
  const xong = () => { datHet(true); ngam(() => cuaToi.layMoi()); };
  const dau = so ? <div className="mk-da-nap" {...ndDau('vt.pin.daNap')}>{nd('vt.pin.daNap', { so })}</div> : null;
  return <PinSheet batBuoc dong={xong} khiCoPin={xong} khoaTieuDe="vt.pin.t" tren={<Chu k="vt.pin.p" as="div" className="pin-sub" />} dau={dau} />;
}
