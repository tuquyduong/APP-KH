import { useRef, useState } from 'react';
import { nhapTheQua } from '../api.js';
import { khoaGui } from '../datDon.js';
import { cuaToi, lamMoi } from '../duLieuKhach.js';
import { dinhDangGia } from '../dinhDang.js';
import { chuanHoaMaQua, ketQuaNhap } from '../viTien.js';
import { nd, ndDau } from '../noiDung/nd.js';
import Chu from './Chu.jsx';

// Ô nhập mã thẻ quà (KH-QUA-1 mục 3–4) — ở Ví và màn /nhanqua. Khách BẤM "Nhận" mới gửi POST /gift-card/nhap (không tự gửi khi mở, kể cả mã điền sẵn từ link).
// Một lần bấm = một yêu cầu (khoaGui). Mất mạng / 5xx → "chưa rõ", KHÔNG tự gửi lại; bấm lại CÙNG mã mà POS báo GIFT_DA_NHAP → "đã nhận" (không ghi số tiền).
// Số tiền "Đã cộng" = vao_tk POS trả. Xong → tải lại số dư (/toi) + `khiXong` (Ví tải lại lịch sử). Mã chỉ ở bộ nhớ trang (state), không lưu máy.
// Chưa đăng nhập: nút "Đăng nhập để nhận" → `moDangNhap(ma)` (App giữ mã trong bộ nhớ trang, đăng nhập xong quay lại đúng màn, mã điền sẵn).
export default function NhapMaQua({ dangNhap, maSan = '', moDangNhap, khiXong }) {
  const [ma, datMa] = useState(maSan);
  const [dang, datDang] = useState(false);
  const [tb, datTb] = useState(null); // { lop, khoa, chu }
  const chuaRo = useRef('');          // mã của lần gửi "chưa rõ" gần nhất (chỉ trong khối này)
  const gui = useRef(null);
  if (!gui.current) gui.current = khoaGui(nhapTheQua);

  const ketQua = (kq, m) => {
    chuaRo.current = kq.loai === 'chua_ro' ? m : '';
    if (kq.loai === 'xong') datTb({ lop: 'ok', khoa: 'gc.nhan.xong', chu: nd('gc.nhan.xong', { so: dinhDangGia(kq.vao) }) });
    else if (kq.loai === 'da_nhan') datTb({ lop: 'ok', khoa: 'gc.nhan.daNhan', chu: nd('gc.nhan.daNhan') });
    else if (kq.loai === 'chua_ro') datTb({ lop: '', khoa: 'gc.nhan.chuaRo', chu: nd('gc.nhan.chuaRo') });
    else datTb({ lop: 'loi', khoa: kq.khoa || 'gc.nhap.pos', chu: kq.khoa ? nd(kq.khoa) : kq.chu });
    if (kq.loai === 'xong' || kq.loai === 'da_nhan') { datMa(''); lamMoi([cuaToi]); if (khiXong) khiXong(); }
  };
  const nhan = () => {
    if (!dangNhap) { moDangNhap(ma); return; }
    const m = chuanHoaMaQua(ma);
    if (!m) { datTb({ lop: 'loi', khoa: 'gc.loi.GIFT_KHONG_CO', chu: nd('gc.loi.GIFT_KHONG_CO') }); return; }
    const p = gui.current(m);
    if (!p) return; // đang gửi: bấm thêm không gửi lần hai
    const daChuaRo = chuaRo.current === m;
    datDang(true); datTb(null);
    p.then((r) => ketQua(ketQuaNhap(r, null, daChuaRo), m), (e) => { if (e.status !== 401) ketQua(ketQuaNhap(null, e, daChuaRo), m); })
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
