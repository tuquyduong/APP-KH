import { useState } from 'react';
import { dungCua, cuaToi } from '../duLieuKhach.js';
import { dungGia } from '../heThong.js';
import { dungKho } from '../kho.js';
import { khoGioHoatDong } from '../gioHoatDong.js';
import { chuaHoiVien, hangCoGiam, trangThaiTheUuDai, giaCot, quyenLoiHang } from '../giaHang.js';
import { dinhDangGia, dinhDangNgay } from '../dinhDang.js';
import { nd, ndAnh, ndDau, ndHien } from '../noiDung/nd.js';
import Chu from './Chu.jsx';
import { TheHoiVienChung } from './TheHoiVien.jsx';
import { mauThe } from '../theHoiVien.js';
import { bayGio } from '../bayGio.js';
import '../giaoDien/hang.css';
import '../giaoDien/the_hang.css';

// KH-UUDAI-GON (chủ quán 12.12): thẻ hạng LỚN + nhắc gia hạn chuyển từ đầu Ưu đãi sang ĐẦU Tài khoản (kiểu Highlands). Ưu đãi chỉ còn dải thu gọn (UuDai.jsx).
// Thẻ hội viên theo tình trạng (bản thiết kế 14.11 "Thẻ ở Ưu đãi theo tình trạng", KH-THE-2 E2; thẻ LỚN dùng chung KH-THE-3): chưa hạng = khuôn thẻ vàng dập của demo (.tier-card); có hạng = thẻ lớn + chip + MỘT nút → Hạng thành viên.
// chua (chưa hạng / hết hạn) · co · sap (còn ≤ 7 ngày — cùng soNgayCon + NGAY_NHAC_GIA_HAN của Trang chủ, dải đỏ + lời nhắc dưới thẻ) · tang (hạng chỉ cấp, thẻ theo tên hạng). Không thanh tiến độ
// của bản thiết kế: POS chưa trả ngày bắt đầu gói (lý do a). Tên hạng, %, giá, hạn từ POS; số ngày còn App tự tính theo `bay_gio` POS.
const POS = ndDau('ud.the.pos'), TU_TINH = ndDau('ud.the.tutinh');
const ngayThe = (s) => dinhDangNgay(String(s || '').slice(0, 10));
const NutThe = ({ k, mo, dam }) => <button type="button" className={`ud-nut${dam ? ' dam' : ''}`} onClick={() => mo()} {...ndDau(k)}>{nd(k)}</button>;
const so = (x) => typeof x === 'number' && Number.isFinite(x);

/** Nút "Xem đặc quyền ›" mở / gập danh sách quyền lợi POS của hạng (`quyen_loi[]` /hang — chữ chủ quán nhập ở POS, góp ý 12:16). Hạng không có quyền lợi → không vẽ gì.
 *  `k` = [khoá chữ lúc gập, khoá chữ lúc mở] (Tài khoản / bảng các loại thẻ dùng chữ riêng, sửa được ở /admin). */
export function DacQuyen({ h, k = ['ud.the.dq', 'ud.the.dqGap'], lop = '' }) {
  const [mo, datMo] = useState(false);
  const ds = quyenLoiHang(h);
  if (!ds.length) return null;
  const kk = mo ? k[1] : k[0];
  return (
    <>
      <button type="button" className={`ud-dq ${lop}`} aria-expanded={mo} onClick={(e) => { e.stopPropagation(); datMo(!mo); }} {...ndDau(kk)}>{nd(kk)}</button>
      {mo && <ul className={`ud-ql ${lop}`}>{ds.map((t, i) => <li key={i} {...POS}>{t}</li>)}</ul>}
    </>
  );
}

export function TheHang({ hangKhach, moHang, khach, chuaHv = false }) {
  const { dsHang } = dungGia();
  dungKho(khoGioHoatDong); // "bây giờ" theo giờ POS (về sau /toi) — vẽ lại để đếm ngày đúng
  if (!Array.isArray(dsHang)) return null; // /hang chưa về / lỗi: chưa biết hạng của khách là hạng bán hay quán tặng → chưa vẽ (không chớp sai thẻ)
  const ds = hangCoGiam(dsHang);
  const tt = trangThaiTheUuDai(ds, hangKhach, bayGio());
  if (!tt || !ndHien('hien.ud.the')) return null;
  const h = tt.hang, mo = () => moHang(h.id);
  const pt = so(h.phan_tram) ? h.phan_tram : (ds.find((x) => x.id === h.id) || {}).phan_tram;
  if (tt.kieu === 'chua') {
    const c = giaCot(h);
    return (
      <div className={`tier-card the-ud${chuaHv ? ' chua-hv' : ''}`}>{/* chuaHv (KH-CHUA-HV-2): biết chắc khách chưa là hội viên → nền + chữ nhạt, nút mua giữ đậm, nhãn góc to (the_hang.css) */}
        <div className="ud-hang"><div className="hang-logo"><img className="tqd-logo" src={ndAnh('home.logo')} alt="" {...ndDau('home.logo')} /><div className="brand"><Chu k="home.the.nhan" /><Chu k="home.the.phu" as="small" /></div></div>{chuaHv ? <Chu k="ud.the.chuaHvNhan" className="ud-nhan" /> : <Chu k="ud.the.chuaCo" className="ud-nhan" />}</div>
        <Chu k="ud.the.moi" as="div" className="ud-nho ud-tren" />
        <div className="ud-ten" {...POS}>{h.ten}</div>
        <div className="ud-chip"><span {...ndDau('ud.the.chipGiam')}>{nd('ud.the.chipGiam', { phanTram: h.phan_tram })}</span>{h.phan_tram_nhom_dac_biet > 0 && <span {...ndDau('ud.the.chipDb')}>{nd('ud.the.chipDb', { phanTram: h.phan_tram_nhom_dac_biet })}</span>}</div>
        <div className="ud-day">
          {c.gia !== null ? <div className="ud-gia"><Chu k="ud.the.tu" /><b {...POS}>{dinhDangGia(c.gia)}<span {...ndDau(c.so === 1 ? 'ud.the.moiThang' : 'ud.the.moiNThang')}>{nd(c.so === 1 ? 'ud.the.moiThang' : 'ud.the.moiNThang', { so: c.so })}</span></b></div> : <span />}
          <NutThe k="ud.the.nutMua" mo={mo} dam />
        </div>
      </div>
    );
  }
  const tang = tt.kieu === 'tang', sap = tt.kieu === 'sap';
  const db = h.phan_tram_nhom_dac_biet;
  return (
    <div className="ud-the">
      <Chu k="ud.the.cua" as="div" className="ud-nho" />
      <TheHoiVienChung hang={{ id: h.id, ten: h.ten, phan_tram: pt }} khach={khach} het_han={h.het_han} tang={tang} />
      <div className={`ud-duoi${mauThe(h.ten) === 'kc' ? ' kc-chip' : ''}`}>
        <div className="ud-hang">
          <div className="ud-chip">{so(pt) && <span {...ndDau('ud.the.giam')}>{nd('ud.the.giam', { phanTram: pt })}</span>}{db > 0 && <span {...ndDau('ud.the.chipDb')}>{nd('ud.the.chipDb', { phanTram: db })}</span>}</div>
          <DacQuyen h={dsHang.find((x) => x && x.id === h.id) || h} />
          {tang ? <DongTang h={h} /> : !sap && (h.het_han ? <span className="ud-con"><span {...ndDau('ud.the.hetHan')}>{nd('ud.the.hetHan', { ngay: ngayThe(h.het_han) })}</span>{tt.soNgay !== null && <> · <span {...TU_TINH}><span {...ndDau('ud.the.con')}>{nd('ud.the.con', { so: tt.soNgay })}</span></span></>}</span> : h.het_han === null && <Chu k="ud.the.khongHan" />)}
        </div>
        {sap && <div className="ud-do" {...TU_TINH}><span {...ndDau(tt.soNgay === 0 ? 'ud.the.homNay' : 'ud.the.nhan')}>{tt.soNgay === 0 ? nd('ud.the.homNay') : nd('ud.the.nhan', { so: tt.soNgay })}</span></div>}
        {sap && <div className="ud-loi" {...ndDau('ud.the.nhac')}>{nd('ud.the.nhac', { ngay: ngayThe(h.het_han).slice(0, 5) })}</div>}
        <NutThe k={tang ? 'ud.the.nutTang' : sap ? 'ud.the.nutGiaHan' : 'ud.the.nutCo'} mo={mo} dam={sap} />
      </div>
    </div>
  );
}
/** Dòng dưới của thẻ quán tặng: có hạn → "· hết hạn …"; het_han null → "· không thời hạn"; POS không gửi hẳn het_han → không nói gì về hạn (không bịa). */
function DongTang({ h }) {
  const k = h.het_han ? 'ud.the.tangHan' : h.het_han === null ? 'ud.the.tang' : 'ud.the.tangChung'; return <span {...ndDau(k)}>{nd(k, { ngay: ngayThe(h.het_han) })}</span>;
}
/** Khách đã đăng nhập: hạng từ /toi; /toi chưa về → chưa vẽ (không chớp "Chưa có thẻ"). */
export function TheHangToi({ moHang }) {
  const toi = dungCua(cuaToi);
  const { dsHang } = dungGia();
  const chuaHv = chuaHoiVien(toi.dl, dsHang, bayGio()) && ndHien('hien.ud.the.mo'); // KH-CHUA-HV-2: cùng quy tắc với Ưu đãi / Trang chủ
  return toi.dl && toi.dl.khach ? <TheHang hangKhach={toi.dl.khach.hang || null} moHang={moHang} khach={toi.dl.khach} chuaHv={chuaHv} /> : null;
}
