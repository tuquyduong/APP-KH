import { useRef, useState } from 'react';
import { nhapTheQua } from '../api.js';
import { khoaGui } from '../datDon.js';
import { cuaToi, lamMoi } from '../duLieuKhach.js';
import { dinhDangGia } from '../dinhDang.js';
import { chuanHoaMaQua, ketQuaNhap } from '../viTien.js';
import { nd, ndDau } from '../noiDung/nd.js';
import Chu from './Chu.jsx';

// Ô nhập mã thẻ quà (KH-QUA-1 mục 3–4) — ở Ví và màn /nhanqua. Khách BẤM "Nhận" mới gửi POST /gift-card/nhap (không tự gửi khi mở, kể cả mã điền sẵn từ link).
// Một lần bấm = một yêu cầu (khoaGui). Mất mạng / 5xx → "chưa rõ", KHÔNG tự gửi lại; khách bấm lại → POS trả 200 `da_nhap_truoc` nếu lần trước đã vào (P6 —
// "Thẻ này đã được nhận vào tài khoản của bạn"); 409 GIFT_DA_NHAP = người KHÁC đã nhập. Số tiền "Đã cộng" = vao_tk, "số dư mới" = so_du_vi POS trả. Xong → tải lại số dư (/toi) + `khiXong` (Ví tải lại lịch sử). Mã chỉ ở bộ nhớ trang (state), không lưu máy.
// Chưa đăng nhập: nút "Đăng nhập để nhận" → `moDangNhap(ma)` (App giữ mã trong bộ nhớ trang, đăng nhập xong quay lại đúng màn, mã điền sẵn).
export default function NhapMaQua({ dangNhap, maSan = '', moDangNhap, khiXong }) {
  const [ma, datMa] = useState(maSan);
  const [dang, datDang] = useState(false);
  const [tb, datTb] = useState(null); // { lop, khoa, chu }
  const gui = useRef(null);
  if (!gui.current) gui.current = khoaGui(nhapTheQua);

  const bao = (lop, khoa, bien) => datTb({ lop, khoa, chu: nd(khoa, bien) });
  const ketQua = (kq) => {
    const bien = { so: dinhDangGia(kq.vao), soDu: dinhDangGia(kq.soDu) };
    if (kq.loai === 'xong') bao('ok', kq.vao === null ? 'gc.nhan.xongKhongSo' : kq.soDu === null ? 'gc.nhan.xong' : 'gc.nhan.xongSoDu', bien);
    else if (kq.loai === 'da_nhan') bao('ok', kq.vao === null ? 'gc.nhan.daNhan' : 'gc.nhan.daNhanSo', bien);
    else if (kq.loai === 'chua_ro') bao('', 'gc.nhan.chuaRo');
    else datTb({ lop: 'loi', khoa: kq.khoa || 'gc.nhap.pos', chu: kq.khoa ? nd(kq.khoa) : kq.chu });
    if (kq.loai === 'xong' || kq.loai === 'da_nhan') { datMa(''); lamMoi([cuaToi]); if (khiXong) khiXong(); }
  };
  const nhan = () => {
    if (!dangNhap) { moDangNhap(ma); return; }
    const m = chuanHoaMaQua(ma);
    if (!m) { bao('loi', 'gc.loi.GIFT_KHONG_CO'); return; }
    const p = gui.current(m);
    if (!p) return; // đang gửi: bấm thêm không gửi lần hai
    datDang(true); datTb(null);
    p.then((r) => ketQua(ketQuaNhap(r, null)), (e) => { if (e.status !== 401) ketQua(ketQuaNhap(null, e)); })
      .finally(() => datDang(false));
  };
  const kNut = !dangNhap ? 'gc.nhap.dn' : dang ? 'gc.nhap.dang' : 'gc.nhap.nut';
  return (
    <div className="gc-nhap">
      <div className="sec-head" style={{ marginTop: 0 }}><Chu k="gc.nhap.t" as="h2" /></div>
      <div className="gc-nhap-o">
        <input value={ma} onChange={(e) => datMa(e.target.value)} placeholder={nd('gc.nhap.o')} {...ndDau('gc.nhap.o')} autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={64} aria-label={nd('gc.nhap.t')} />
        <button type="button" className={`${dangNhap ? 'gc-nhan' : 'gc-dn'}${dang ? ' btn-disabled' : ''}`} aria-disabled={dang} onClick={nhan}><span {...ndDau(kNut)}>{nd(kNut)}</span></button>
      </div>
      {tb && <div className={`gc-tb ${tb.lop}`} role="status" {...ndDau(tb.khoa)}>{tb.chu}</div>}
    </div>
  );
}
