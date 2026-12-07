import { nd, ndDau } from '../noiDung/nd.js';

/** Bộ khoá chữ của câu hỏi lại trước khi huỷ đơn chờ trả (Theo dõi đơn, Thanh toán — KH-SUA-TONG-1 T-04). */
export const HOI_HUY = { hoi: 'hh.hoi', khong: 'hh.khong', co: 'hh.co', aria: 'hh.aria' };

/**
 * Hỏi lại MỘT lần ngay tại chỗ khi xoá một việc (hoặc một người thân — `loai`; KH-UI-5d C1, KH-UI-5e B2; không dùng hộp thoại của trình duyệt, không Hoàn tác). `lap` = việc lặp.
 * `khoa` = bộ khoá chữ khác { hoi, khong, co, aria } (vd HOI_HUY); vắng → chữ "xoá" mặc định (hx.*).
 */
export default function HoiXoa({ tieu, lap, xoa, huy, loai, khoa: bo }) {
  const k = bo || { hoi: lap ? 'hx.lap' : 'hx.thuong', khong: 'hx.huy', co: 'hx.xoa', aria: 'hx.aria' };
  const dauKhong = bo ? ndDau(bo.khong) : ndDau('hx.huy'); // khoá mặc định viết thẳng (bài thu_KHND3d dò data-nd của từng khoá hx.*)
  return (
    <div className="hoi-xoa" role="alertdialog" aria-label={nd(k.aria)}>
      <div {...ndDau(k.hoi)}>{nd(k.hoi, { tieu, loai: loai ?? nd('hx.loaiViec') })}</div>
      <div className="bn-cuoi"><button type="button" className="bn-phu" onClick={huy} {...dauKhong}>{nd(k.khong)}</button><button type="button" className="bn-phu bn-xoa" onClick={xoa} {...ndDau(k.co)}>{nd(k.co)}</button></div>
    </div>
  );
}
