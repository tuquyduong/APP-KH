import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { layDon, layChiTietDon } from '../api.js';
import { dungTai } from '../dungTai.js';
import { dungCua, cuaDon, cuaToi, lamMoi } from '../duLieuKhach.js';
import { dinhDangGia, dinhDangNgay } from '../dinhDang.js';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import Chu from '../components/Chu.jsx';
import DonHuy from '../components/DonHuy.jsx';
import Man, { DauManCon } from '../components/Man.jsx';
import TrangTai, { KhungLoi } from '../components/TrangTai.jsx';
import { Ico } from '../components/BieuTuong.jsx';
import { Dong, DongTopping } from '../components/HoaDonKhach.jsx';
import { docSoQua, toppingDong } from '../datDon.js';
import { docGiao } from '../giaoHang.js';
import { nhanChip } from '../diaChiGiao.js';
import { cachTra, cauTienVe, chiaDonGon, hoanNgoai, kenhDon, lyDoHuy, soDon, soHoan } from '../hoaDon.js';
import '../giaoDien/chi_tiet_don.css';
import { tachBieuTuong } from '../quangCao.js';

// Lịch sử đơn theo demo (orderhistory). Danh sách `/don` chưa có tên món → không dòng "items"; nút "Đặt lại" (KH-MUA-1, chỉ khi App truyền
// `datLai` — cùng cờ DAT_ONLINE) để App đọc chi tiết đơn rồi bỏ món vào giỏ theo `ma`;
// ô lọc (Đang giao / Hoàn thành / Đã hủy) ẩn vì POS chưa ghi giá trị `trang_thai`. Chỉ hiện trạng thái POS trả — KHÔNG tính tiền chưa trả.
// Đơn App chưa có đơn thật: trang_thai / thanh_toan = null (hợp đồng v5) → đọc tien_trinh.
function NhanDon({ don }) {
  if (don.trang_thai === 'cancelled' || don.tien_trinh === 'da_huy') return <Chu k="dh.nhan.huy" as="div" className="order-status cancelled" />;
  if (don.tien_trinh === 'cho_tra') return <Chu k="dh.nhan.cho" as="div" className="order-status shipping" />;
  if (don.thanh_toan === 'paid' || ['da_tra', 'dang_lam', 'xong'].includes(don.tien_trinh)) return <Chu k="dh.nhan.tra" as="div" className="order-status done" />;
  return null;
}

// Đơn giao tận nơi (KH-MUA-2, v23) ở Lịch sử đơn: "Giao tận nơi · <địa chỉ>". Đơn tại quầy (giao null) → không gì. Chi tiết đơn: khối "Giao tới" (DonGon).
function DongGiao({ giao }) {
  if (!giao) return null;
  return <div className="gh-don" {...ndDau('gh.ct.giao')}>{nd('gh.ct.giao', { diaChi: nhanChip(giao.diaChi) })}</div>;
}

// Phần đơn đã trả bằng Quà chào mừng (KH-VI-2b, bản hẹn POS VI-QUA-2): số POS trả > 0 mới vẽ (0 / thiếu / kiểu lạ → docSoQua = 0). App không tự trừ.
const DongQuaDaTra = ({ so }) => (so > 0 && ndHien('hien.don.qua') ? <div className="summary-row"><Chu k="vt.qua.daTra" /><span {...ndDau('dh.tien')}>{dinhDangGia(so)}</span></div> : null);

// Khoản quán hoàn NGOÀI tài khoản (KH-HOAN-NGOAI) ở Lịch sử đơn: mỗi khoản một dòng. Không có khoản / tắt ở /admin → không vẽ. Chi tiết đơn: khối "Quán đã hoàn" (DonGon).
// App ghép câu từ cách hoàn + số tiền (POS dặn) — mỗi cách một khoá chữ sửa được ở /admin.
const KHOA_HOAN = { tien_mat: 'dh.hoanNgoai.tien_mat', chuyen_khoan: 'dh.hoanNgoai.chuyen_khoan' };
function DongHoanNgoai({ don }) {
  const ds = hoanNgoai(don);
  if (ds.length === 0 || !ndHien('hien.don.hoanNgoai')) return null;
  return ds.map((k, i) => <div key={i} className="date" {...ndDau(KHOA_HOAN[k.cach])}>{nd(KHOA_HOAN[k.cach], { so: dinhDangGia(k.soTien) })}</div>);
}

// ===== Chi tiết đơn GỌN (KH-CT-DON — thư POS 20.12, chủ quán duyệt thiết kế 3 màn) =====
// Không chép nguyên tờ giấy. Thứ tự khối theo thiết kế duyệt: Món · Thanh toán · Quán đã hoàn (màn 3) · Điểm · Giao tới (màn 2). Món / Thanh toán / Điểm lấy từ tờ POS (`chiaDonGon`).
// Mọi số là chữ / số POS trả — App không cộng trừ, không đọc chữ để đoán số. Từ Lịch sử đơn, đơn chưa trả / đang làm mở Theo dõi đơn (App.jsx, moTheoDoi);
// Ví mở thẳng màn này theo mã đơn (mọi trạng thái) — như trước việc này.
const KHOA_KENH = { app: 'dh.ct.kenh.app', quay: 'dh.ct.kenh.quay' };
const KHOA_TRA = { tai_khoan: 'dh.ct.tra.tai_khoan', tai_khoan_me: 'dh.ct.tra.tai_khoan_me', chuyen_khoan: 'dh.ct.tra.chuyen_khoan', tien_mat: 'dh.ct.tra.tien_mat' };
const KHOA_HOAN_CT = { tien_mat: 'dh.ct.hoan.tien_mat', chuyen_khoan: 'dh.ct.hoan.chuyen_khoan' };

/** Giờ POS → "dd/mm/yyyy · HH:mm" như thiết kế 20.12 (chỉ đổi cách viết, chuỗi giờ VN của POS — không đổi múi giờ); không đọc được → "". */
const ngayGio = (chuoi) => { const [gio, ngay] = dinhDangNgay(chuoi).split(' '); return ngay ? `${ngay} · ${gio}` : gio || ''; };

/** Dòng dưới tên màn (thiết kế 20.12): "dd/mm/yyyy · HH:mm · Tại quầy / Đặt trên App (kênh lạ: chữ POS) · Giao hàng" — mỗi phần gắn khoá của nó (Chế độ sửa). [] khi không có gì. */
function phanDuoiTen(don) {
  const kenh = kenhDon(don);
  const ng = ngayGio(don.ngay);
  const phan = [
    ng ? <span {...ndDau('dh.so')}>{ng}</span> : null,
    kenh && KHOA_KENH[kenh] ? <span {...ndDau(KHOA_KENH[kenh])}>{nd(KHOA_KENH[kenh])}</span> : kenh ? <span {...ndDau('dh.kenh')}>{kenh}</span> : null,
    don.cach_nhan === 'giao' || docGiao(don.giao) ? <span {...ndDau('dh.ct.kenh.giao')}>{nd('dh.ct.kenh.giao')}</span> : null,
  ].filter(Boolean);
  return phan.map((el, i) => <Fragment key={i}>{i > 0 && ' · '}{el}</Fragment>);
}

// Nhãn trạng thái: huỷ > quán đã hoàn > đã giao (giờ POS ghi bước cuối) > nhãn như Lịch sử đơn. "Đã hoàn" không chia một phần / toàn bộ (phải cộng trừ — App không làm).
function NhanChiTiet({ don }) {
  if (don.trang_thai === 'cancelled' || don.tien_trinh === 'da_huy') return <NhanDon don={don} />;
  if (hoanNgoai(don).length > 0) return <Chu k="dh.nhan.hoan" as="div" className="order-status shipping" />;
  const giao = docGiao(don.giao);
  if (giao && giao.trangThai === 'da_giao') {
    const gio = dinhDangNgay(giao.capNhatLuc).split(' ')[0];
    return <div className="order-status done" {...ndDau('dh.nhan.daGiao')}>{nd('dh.nhan.daGiao')}{gio && gio.includes(':') ? ` · ${gio}` : ''}</div>;
  }
  return <NhanDon don={don} />;
}

function Khoi({ k, hien, children, vien }) {
  if (hien && !ndHien(hien)) return null;
  return (
    <section className={`order-card ct-khoi${vien ? ' ct-hoan' : ''}`}>
      <Chu k={k} as="h2" className="ct-tieu-de" />
      {children}
    </section>
  );
}

// Món khi không có tờ POS (đơn cũ / máy chủ không dựng được tờ): vẽ từ mon[] như trước.
const monDon = (don) => (Array.isArray(don.mon) ? don.mon.filter((m) => m && typeof m === 'object') : []);
const MonTuDon = ({ don }) => monDon(don).map((m, i) => (
  <Fragment key={i}>
    <div className="summary-row" {...ndDau('dh.tien')}>
      <span>{m.loai === 'nap' || m.loai === 'gift' ? tachBieuTuong(m.ten).chu : <>{m.so_luong} × {m.ten}</>}{m.ghi_chu && <div className="date">{m.ghi_chu}</div>}</span>
      <span>{dinhDangGia(m.thanh_tien)}</span>
    </div>
    <DongTopping ds={toppingDong(m)} />
  </Fragment>
));

// Thanh toán khi không có tờ POS: phí giao (POS) · Đã giảm (`giam`, v12 — số POS) · Tổng (`tong`) · từng cách trả (`tra[]`).
function TienTuDon({ don }) {
  const giao = docGiao(don.giao);
  return (
    <>
      {giao && giao.phi !== null && <div className="summary-row"><Chu k="gh.ct.phi" /><span {...ndDau('dh.tien')}>{dinhDangGia(giao.phi)}</span></div>}
      {Number.isInteger(don.giam) && don.giam > 0 && <div className="summary-row discount"><Chu k="dh.ct.giam" /><span {...ndDau('dh.tien')}>−{dinhDangGia(don.giam)}</span></div>}
      <div className="summary-row total"><Chu k="dh.ct.tong" /><span {...ndDau('dh.tien')}>{dinhDangGia(don.tong)}</span></div>
      {cachTra(don).map((t, i) => <div className="summary-row ct-tra" key={i}><Chu k={KHOA_TRA[t.cach]} /><span {...ndDau('dh.tien')}>{dinhDangGia(t.soTien)}</span></div>)}
    </>
  );
}

function DonGon({ don, moVi }) {
  const khoi = chiaDonGon(don);
  const giao = docGiao(don.giao);
  const hoan = hoanNgoai(don);
  return (
    <>
      <div className="ct-nhan"><NhanChiTiet don={don} /></div>
      {don.tien_trinh === 'da_huy' && <DonHuy lyDo={lyDoHuy(don)} hoan={soHoan(don)} moVi={moVi} />}
      {cauTienVe(don) && <div className="nt-state" role="alert"><Ico ten="warning" s={16} /><div {...ndDau('dh.cauTienVe')}>{cauTienVe(don)}</div></div>}
      {khoi.canhBao.map((d, i) => <Dong d={d} key={i} />)}
      {(khoi.mon.length > 0 || monDon(don).length > 0) && <Khoi k="dh.ct.mon" hien="hien.don.ct.mon">{khoi.mon.length > 0 ? khoi.mon.map((d, i) => <Dong d={d} key={i} />) : <MonTuDon don={don} />}</Khoi>}
      <Khoi k="dh.ct.thanhToan" hien="hien.don.ct.thanhToan">
        {khoi.tien.length > 0 ? khoi.tien.map((d, i) => <Dong d={d} key={i} />) : <TienTuDon don={don} />}
        <DongQuaDaTra so={docSoQua(don.tra_qua_chao_mung)} />
      </Khoi>
      {hoan.length > 0 && <Khoi k="dh.ct.hoan" hien="hien.don.hoanNgoai" vien>
        {hoan.map((h, i) => (
          <div className="summary-row ct-dong-hoan" key={i}>
            <span><Chu k={KHOA_HOAN_CT[h.cach]} />{ngayGio(h.luc) && <div className="date" {...ndDau('dh.ngayHoan')}>{ngayGio(h.luc)}</div>}</span>
            <span {...ndDau('dh.ct.hoan.so')}>{nd('dh.ct.hoan.so', { so: dinhDangGia(h.soTien) })}</span>
          </div>
        ))}
      </Khoi>}
      {khoi.diem.length > 0 && <Khoi k="dh.ct.diem" hien="hien.don.ct.diem">{khoi.diem.map((d, i) => <Dong d={d} key={i} />)}</Khoi>}
      {giao && giao.diaChi && <Khoi k="dh.ct.giaoToi" hien="hien.don.ct.giao"><div className="ct-dia-chi" {...ndDau('dh.diaChi')}>{nhanChip(giao.diaChi)}</div></Khoi>}
    </>
  );
}

export function ChiTietDon({ ma, lui, moVi }) {
  const tai = dungTai(useCallback(() => layChiTietDon(ma), [ma]));
  // Đơn quán huỷ đã hoàn vào ví: làm mới số dư ngầm MỘT lần khi biết số hoàn (ô Số dư ở Ưu đãi / Tài khoản đúng ngay)
  const don = tai.dl && tai.dl.don;
  const hoan = don && don.tien_trinh === 'da_huy' ? soHoan(don) : null;
  useEffect(() => { if (hoan > 0) lamMoi([cuaToi]); }, [hoan]);
  return (
    <Man id="orderdetail">
      <DauManCon tieuDe={don ? nd('dh.ct.tieuDe', { so: soDon(don.so_hd, don.ma || ma) }) : nd('dh.ct.tieuDe.cho')} phu={don && phanDuoiTen(don).length > 0 ? phanDuoiTen(don) : ''} lui={lui} />
      <TrangTai tai={tai}>{({ don: d }) => <DonGon don={d} moVi={moVi} />}</TrangTai>
    </Man>
  );
}

const TRANG_SAU_RONG = { ds: [], trang: 1, conNua: null, dang: false, loi: '' };

export default function LichSuDon({ chonDon, lui, datLai }) {
  const dau = dungCua(cuaDon); // trang 1 ở kho chung (tải trước khi mở app); trang 2 trở đi gọi khi khách bấm "Xem thêm" (không giữ)
  const [sau, datSau] = useState(TRANG_SAU_RONG);
  // Trang 1 làm mới mà danh sách mã ĐỔI (đơn mới đẩy đơn cũ sang trang sau — phân trang OFFSET): bỏ các trang sau đã xem, tránh hụt dòng.
  // So NỘI DUNG (mã đơn), không so đối tượng: làm mới ngầm không có đơn mới thì giữ nguyên các trang khách đã mở.
  const khoaTrang1 = dau.dl ? dau.dl.data.map((d) => d.ma).join(',') : '';
  const khoaTruoc = useRef(khoaTrang1);
  useEffect(() => {
    if (khoaTruoc.current && khoaTrang1 !== khoaTruoc.current) datSau(TRANG_SAU_RONG);
    khoaTruoc.current = khoaTrang1;
  }, [khoaTrang1]);
  const conNua = sau.conNua === null ? !!(dau.dl && dau.dl.con_nua) : sau.conNua;
  // Phân trang theo OFFSET: đơn mới làm trang sau lặp lại đơn cuối trang trước → bỏ đơn đã có (key trùng).
  const ds = (dau.dl ? dau.dl.data : []).concat(sau.ds).filter((d, i, a) => a.findIndex((c) => c.ma === d.ma) === i);
  const dang = dau.dangTai || sau.dang;
  const loi = dau.loi || sau.loi;

  async function xemThem() {
    const t = sau.trang + 1;
    datSau((s) => ({ ...s, dang: true, loi: '' }));
    try {
      const r = await layDon(t);
      datSau((s) => ({ ds: [...s.ds, ...r.data], trang: t, conNua: r.con_nua, dang: false, loi: '' }));
    } catch (e) {
      datSau((s) => ({ ...s, dang: false, loi: e.message }));
    }
  }
  const thuLai = dau.loi ? dau.taiLai : xemThem;

  return (
    <Man id="orderhistory">
      <DauManCon tieuDe={nd('dh.tieuDe')} phu={ds.length > 0 && !conNua ? nd('dh.soDon', { so: ds.length }) : ''} lui={lui} />
      {ds.length === 0 && !dang && !loi && <Chu k="dh.rong" as="div" className="empty-note" />}
      {ds.map((d) => (
        <div className="order-card" key={d.ma} role="button" tabIndex={0} onClick={() => chonDon(d)} onKeyDown={(e) => { if (e.key === 'Enter') chonDon(d); }}>
          <div className="top">
            <div><div className="code" {...ndDau('dh.so')}>{soDon(d.so_hd, d.ma)}</div><div className="date" {...ndDau('dh.so')}>{dinhDangNgay(d.ngay)}</div></div>
            <NhanDon don={d} />
          </div>
          <DongGiao giao={docGiao(d.giao)} />
          <div className="bottom"><div className="total" {...ndDau('dh.tien')}>{dinhDangGia(d.tong)}</div>{datLai && <Chu k="dh.datLai" as="button" type="button" className="reorder-btn" onClick={(e) => { e.stopPropagation(); datLai(d.ma); }} />}</div>
          {d.tien_trinh === 'da_huy' && soHoan(d) > 0 && ndHien('hien.don.huy') && <div className="date" {...ndDau('dh.huy.hoan')}>{nd('dh.huy.hoan', { so: dinhDangGia(soHoan(d)) })}</div>}
          <DongHoanNgoai don={d} />
        </div>
      ))}
      {dang && <div className="khung-tai" aria-busy="true" />}
      {loi && <KhungLoi loi={loi} thuLai={thuLai} />}
      {conNua && !dang && !loi && <div className="more-l"><span role="button" tabIndex={0} onClick={xemThem} onKeyDown={(e) => { if (e.key === 'Enter') xemThem(); }} {...ndDau('dh.xemThem')}>{nd('dh.xemThem')}</span></div>}
    </Man>
  );
}
