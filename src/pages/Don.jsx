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
import HoaDonKhach, { DongTopping } from '../components/HoaDonKhach.jsx';
import { docSoQua, toppingDong } from '../datDon.js';
import { docGiao } from '../giaoHang.js';
import { nhanChip } from '../diaChiGiao.js';
import { cauTienVe, docHoaDon, hoanNgoai, lyDoHuy, soDon, soHoan } from '../hoaDon.js';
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

// Đơn giao tận nơi (KH-MUA-2, v23): "Giao tận nơi · <địa chỉ>" + "Phí giao" (giao.phi — phí khách trả sau voucher ship) CHỈ khi không có tờ hoá đơn POS
// (tờ POS đã in phí gốc + "Giảm phí giao" — không vẽ thêm dòng tiền cạnh nó). Đơn tại quầy (giao null) → không gì.
function DongGiao({ giao, gon, coPhi = true }) {
  if (!giao) return null;
  if (gon) return <div className="gh-don" {...ndDau('gh.ct.giao')}>{nd('gh.ct.giao', { diaChi: nhanChip(giao.diaChi) })}</div>;
  return (
    <>
      <div className="summary-row" {...ndDau('gh.ct.giao')}><span>{nd('gh.ct.giao', { diaChi: nhanChip(giao.diaChi) })}</span></div>
      {coPhi && giao.phi !== null && <div className="summary-row"><Chu k="gh.ct.phi" /><span {...ndDau('dh.tien')}>{dinhDangGia(giao.phi)}</span></div>}
    </>
  );
}

// Phần đơn đã trả bằng Quà chào mừng (KH-VI-2b, bản hẹn POS VI-QUA-2): số POS trả > 0 mới vẽ (0 / thiếu / kiểu lạ → docSoQua = 0). App không tự trừ.
const DongQuaDaTra = ({ so }) => (so > 0 && ndHien('hien.don.qua') ? <div className="summary-row"><Chu k="vt.qua.daTra" /><span {...ndDau('dh.tien')}>{dinhDangGia(so)}</span></div> : null);

// Khoản quán hoàn NGOÀI tài khoản (KH-HOAN-NGOAI): mỗi khoản một dòng; chi tiết đơn kèm giờ POS. Không có khoản / tắt ở /admin → không vẽ.
// App ghép câu từ cách hoàn + số tiền (POS dặn) — mỗi cách một khoá chữ sửa được ở /admin.
const KHOA_HOAN = { tien_mat: 'dh.hoanNgoai.tien_mat', chuyen_khoan: 'dh.hoanNgoai.chuyen_khoan' };
function DongHoanNgoai({ don, gio }) {
  const ds = hoanNgoai(don);
  if (ds.length === 0 || !ndHien('hien.don.hoanNgoai')) return null;
  return ds.map((k, i) => (
    <div key={i} className="date" {...ndDau(KHOA_HOAN[k.cach])}>{nd(KHOA_HOAN[k.cach], { so: dinhDangGia(k.soTien) })}{gio && k.luc ? ` · ${dinhDangNgay(k.luc)}` : ''}</div>
  ));
}

export function ChiTietDon({ ma, lui, moVi }) {
  const tai = dungTai(useCallback(() => layChiTietDon(ma), [ma]));
  // Đơn quán huỷ đã hoàn vào ví: làm mới số dư ngầm MỘT lần khi biết số hoàn (ô Số dư ở Ưu đãi / Tài khoản đúng ngay)
  const hoan = tai.dl && tai.dl.don && tai.dl.don.tien_trinh === 'da_huy' ? soHoan(tai.dl.don) : null;
  useEffect(() => { if (hoan > 0) lamMoi([cuaToi]); }, [hoan]);
  return (
    <Man id="orderdetail">
      <DauManCon tieuDe={tai.dl && tai.dl.don ? nd('dh.ct.tieuDe', { so: soDon(tai.dl.don.so_hd, tai.dl.don.ma || ma) }) : nd('dh.ct.tieuDe.cho')} lui={lui} />
      <TrangTai tai={tai}>
        {({ don }) => (
          <div className="order-card">
            <div className="top">
              <div><div className="code" {...ndDau('dh.so')}>{soDon(don.so_hd, don.ma || ma)}</div><div className="date" {...ndDau('dh.so')}>{dinhDangNgay(don.ngay)}</div></div>
              <NhanDon don={don} />
            </div>
            {don.tien_trinh === 'da_huy' && <DonHuy lyDo={lyDoHuy(don)} hoan={soHoan(don)} moVi={moVi} />}
            <DongHoanNgoai don={don} gio />
            <DongGiao giao={docGiao(don.giao)} coPhi={docHoaDon(don).length === 0} />
            {cauTienVe(don) && <div className="nt-state" role="alert"><Ico ten="warning" s={16} /><div {...ndDau('dh.cauTienVe')}>{cauTienVe(don)}</div></div>}
            {docHoaDon(don).length > 0 ? <HoaDonKhach don={don} /> : <>
              {don.mon.map((m, i) => (
                <Fragment key={i}>
                  <div className="summary-row" {...ndDau('dh.tien')}>
                    <span>{m.loai === 'nap' || m.loai === 'gift' ? tachBieuTuong(m.ten).chu : <>{m.so_luong} × {m.ten}</>}{m.ghi_chu && <div className="date">{m.ghi_chu}</div>}</span>
                    <span>{dinhDangGia(m.thanh_tien)}</span>
                  </div>
                  <DongTopping ds={toppingDong(m)} />
                </Fragment>
              ))}
              <div className="summary-row total"><Chu k="dh.ct.tong" /><span {...ndDau('dh.tien')}>{dinhDangGia(don.tong)}</span></div>
            </>}
            <DongQuaDaTra so={docSoQua(don.tra_qua_chao_mung)} />
          </div>
        )}
      </TrangTai>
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
          <DongGiao giao={docGiao(d.giao)} gon />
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
