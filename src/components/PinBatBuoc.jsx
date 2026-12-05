import { useCallback, useEffect, useRef, useState } from 'react';
import { ngam, dangCheDoSua } from '../api.js';
import { dungCua, cuaToi } from '../duLieuKhach.js';
import { docCoPin } from '../luongDangNhap.js';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import Chu from './Chu.jsx';
import PinSheet from './PinSheet.jsx';
import { soDuKhongQua } from '../quaChaoMung.js';

let soGiu = 0;
/**
 * Giữ nút Back của máy khi `bat` (KH-MK-1): đẩy MỘT mục lịch sử cùng địa chỉ, có dấu riêng — bộ định tuyến thấy địa chỉ không đổi.
 * Back → `khiBack()` (mục đệm đã dùng hết); không có `khiBack` → đẩy lại (Back không làm gì). Trả `boDem()`: rời trạng thái bằng đường KHÁC Back (xong việc)
 * thì gọi TRƯỚC khi điều hướng — mục đệm còn trên cùng thì gỡ (history.back), để Back sau đó về đúng trang trước. Tắt `bat` mà chưa gỡ → tự gỡ nếu còn trên cùng.
 */
export function dungGiuBack(bat, khiBack) {
  const goi = useRef(khiBack);
  goi.current = khiBack;
  const bo = useRef(() => {});
  useEffect(() => {
    if (!bat) return undefined;
    const dau = `giu-${++soGiu}`;
    const day = () => window.history.pushState({ ...(window.history.state || {}), giuBack: dau }, '', window.location.href);
    let conDem = true;
    const lui = () => { if (goi.current) { conDem = false; goi.current(); } else day(); };
    bo.current = () => { if (conDem && window.history.state && window.history.state.giuBack === dau) { conDem = false; window.removeEventListener('popstate', lui); window.history.back(); } };
    day();
    window.addEventListener('popstate', lui);
    return () => { window.removeEventListener('popstate', lui); bo.current(); bo.current = () => {}; };
  }, [bat]);
  return useCallback(() => bo.current(), []);
}

// PIN bắt buộc sau lần nạp đầu (KH-MK-1 C, chủ quán 30.11 "3a"). Tự đọc kho /toi (GET /toi `co_pin`, `so_du_vi`):
//   `sauNap` (màn "Đã nạp") → mở khi `co_pin` chưa là true (chưa biết: POS trả CAN_PIN_CU thì đóng êm); `so` = số vừa nạp (chữ) cho dòng "✓ Đã nạp".
//   không `sauNap` (Ví, Thanh toán bật trả bằng số dư) → chỉ mở khi `co_pin === false` và số dư KHÔNG kể Quà chào mừng > 0 (khách thoát giữa
//   chừng lần trước; chỉ có quà thì không bắt — chủ quán 05.12, KH-VI-2 bản 2).
// Không nút đóng; chạm nền / Esc không đóng (PinSheet `batBuoc`); Back của máy không đóng (dungGiuBack); đặt xong gỡ mục đệm.
// Đặt xong → lấy lại /toi ngầm (PinSheet đã ghi `co_pin: true` vào kho).
export default function PinBatBuoc({ sauNap = false, so = '' }) {
  const k = (dungCua(cuaToi, { that: true }).dl || {}).khach;
  const coPin = docCoPin(k);
  const [het, datHet] = useState(false);
  const daMo = useRef(false); // đã mở thì giữ tới khi khách bấm Xong (đặt xong kho /toi thành co_pin: true — không được tắt trước màn "Đã lưu")
  if (!!k && ndHien('hien.vt.pinBatBuoc') && !dangCheDoSua() /* /admin chặn PUT /pin — bảng không đóng được sẽ kẹt người sửa */ && (sauNap ? coPin !== true : coPin === false && soDuKhongQua(k) > 0)) daMo.current = true;
  const mo = !het && daMo.current;
  const boDem = dungGiuBack(mo);
  if (!mo) return null;
  const xong = () => { boDem(); datHet(true); ngam(() => cuaToi.layMoi()); };
  const dau = so ? <div className="mk-da-nap" {...ndDau('vt.pin.daNap')}>{nd('vt.pin.daNap', { so })}</div> : null;
  return <PinSheet batBuoc dong={xong} khiCoPin={xong} khoaTieuDe="vt.pin.t" tren={<Chu k="vt.pin.p" as="div" className="pin-sub" />} dau={dau} />;
}
