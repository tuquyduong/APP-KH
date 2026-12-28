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
import { Dong } from '../components/HoaDonKhach.jsx';
import { thanhPhanDong, docSoQua } from '../datDon.js';
import { MonTrongCombo, monTuThanhPhan } from '../components/ComboO.jsx';
import { docGiao } from '../giaoHang.js';
import { nhanChip } from '../diaChiGiao.js';
import { cachTra, cauTienVe, chiaDonGon, daTraSauHoan, heSoDong, kenhDon, khoanQuanTra, laDongGiam, lyDoHuy, soDon, soHoan, tenVaCo } from '../hoaDon.js';
import { chuHeSo } from '../giaHang.js';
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

// Khoản quán hoàn / đền (KH-HOAN-NGOAI, KH-HD75) ở Lịch sử đơn: mỗi khoản một dòng. Không có khoản / tắt ở /admin → không vẽ. Chi tiết đơn: khối "Quán đã hoàn" (DonGon).
// App ghép câu từ cách hoàn + số tiền (POS dặn) — mỗi cách một khoá chữ sửa được ở /admin.
const KHOA_HOAN = { tien_mat: 'dh.hoanNgoai.tien_mat', chuyen_khoan: 'dh.hoanNgoai.chuyen_khoan', tai_khoan: 'dh.hoanNgoai.tai_khoan', den: 'dh.hoanNgoai.den' };
function DongHoanNgoai({ don }) {
  const ds = khoanQuanTra(don);
  if (ds.length === 0 || !ndHien('hien.don.hoanNgoai')) return null;
  return ds.map((k, i) => <div key={i} className="date" {...ndDau(KHOA_HOAN[k.cach])}>{nd(KHOA_HOAN[k.cach], { so: dinhDangGia(k.soTien) })}</div>);
}

// ===== Chi tiết đơn GỌN (KH-CT-DON — thư POS 20.12, chủ quán duyệt thiết kế 3 màn) =====
// Không chép nguyên tờ giấy; khung, màu, chữ theo thiết kế duyệt (chủ quán 24.12 13:20, KH-CT-DON-2). Thứ tự khối theo thiết kế: Món · Thanh toán · Quán đã hoàn (màn 3) · Điểm · Giao tới (màn 2). Món / Thanh toán / Điểm lấy từ tờ POS (`chiaDonGon`).
// Mọi số là chữ / số POS trả — App không cộng trừ, không đọc chữ để đoán số. Từ Lịch sử đơn, đơn chưa trả / đang làm mở Theo dõi đơn (App.jsx, moTheoDoi);
// Ví mở thẳng màn này theo mã đơn (mọi trạng thái) — như trước việc này.
const KHOA_KENH = { app: 'dh.ct.kenh.app', quay: 'dh.ct.kenh.quay' };
const KHOA_TRA = { tai_khoan: 'dh.ct.tra.tai_khoan', tai_khoan_me: 'dh.ct.tra.tai_khoan_me', chuyen_khoan: 'dh.ct.tra.chuyen_khoan', tien_mat: 'dh.ct.tra.tien_mat' };
const KHOA_HOAN_CT = { tien_mat: 'dh.ct.hoan.tien_mat', chuyen_khoan: 'dh.ct.hoan.chuyen_khoan', tai_khoan: 'dh.ct.hoan.tai_khoan', den: 'dh.ct.hoan.den' };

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
  if (khoanQuanTra(don).some((k) => k.cach !== 'den')) return <Chu k="dh.nhan.hoan" as="div" className="order-status shipping" />;
  const giao = docGiao(don.giao);
  if (giao && giao.trangThai === 'da_giao') {
    const gio = dinhDangNgay(giao.capNhatLuc).split(' ')[0];
    return <div className="order-status done" {...ndDau('dh.nhan.daGiao')}>{nd('dh.nhan.daGiao')}{gio && gio.includes(':') ? ` · ${gio}` : ''}</div>;
  }
  return <NhanDon don={don} />;
}

function Khoi({ k, hien, children, vien, tieuDe = true }) {
  if (hien && !ndHien(hien)) return null;
  return (
    <section className={`ct-khoi${vien ? ' ct-hoan' : ''}`}>
      {tieuDe && <Chu k={k} as="h2" className="ct-tieu-de" />}
      {children}
    </section>
  );
}

// ---- Món đã mua (thiết kế: tên đậm bên trái, dòng phụ nhỏ dưới, giá bên phải, giá gạch dưới giá) ----
// Có tờ POS: chữ món là `trai` POS NGUYÊN VĂN (hợp đồng v65: nhãn hệ số "×1,5" nằm trong `trai`; dòng thẻ có "Hạn mới…" ở `ghi_chu`; gift "3 x …") — không tách chữ.
// Topping: tờ in mỗi topping thành một dòng `mon` riêng ngay sau ly (POS dongHoaDon). Ghép theo CẤU TRÚC `mon[]` (mỗi ly = 1 dòng + số topping của ly) — khớp đủ
// thì dòng topping thành dòng phụ dưới ly; không khớp thì vẽ mọi dòng như POS in (không đoán). Không có tờ: vẽ từ `mon[]`.
const chu = (v) => (typeof v === 'string' ? v : '');
const monDon = (don) => (Array.isArray(don.mon) ? don.mon.filter((m) => m && typeof m === 'object') : []);
// Combo (v74): tờ in dòng tên combo (có tiền), dòng "không tích điểm" (combo tắt điểm — không dấu "·"), rồi từng món "· …" kèm topping của nó → các dòng sau tên combo là dòng phụ.
function soDongCombo(m, sau) {
  const mon = m.thanh_phan.flatMap((x) => [x, ...(x && Array.isArray(x.topping) ? x.topping : [])]).length;
  return 1 + mon + (sau && !sau.phai && !chu(sau.trai).startsWith('·') ? 1 : 0);
}
function ghepTo(ds, dongTo) {
  const ra = [];
  let i = 0;
  for (const m of ds) {
    const n = Array.isArray(m.thanh_phan) ? soDongCombo(m, dongTo[i + 1]) : 1 + (Array.isArray(m.topping) ? m.topping.length : 0); // đếm MỌI topping POS gửi (kể cả không mã) — đúng số dòng tờ in
    if (i + n > dongTo.length) return null;
    const tenMon = tachBieuTuong(chu(m.ten)).chu.trim();
    if (tenMon && !chu(dongTo[i].trai).includes(tenMon)) return null; // dòng tờ không phải món này → không ghép (tránh tên món này giá món khác)
    ra.push({ chinh: dongTo[i], top: dongTo.slice(i + 1, i + n) });
    i += n;
  }
  return i === dongTo.length ? ra : null;
}
// Nhãn ưu đãi của dòng (v70, `nhan_uu_dai`): chữ POS nguyên văn, dưới tên món như thiết kế ("Giờ vàng −50%").
const NhanUuDai = ({ d }) => (d && d.nhanUuDai ? <span className="ct-phu ct-uu-dai" {...ndDau('hd.dong')}>{d.nhanUuDai}</span> : null);
const DongPhu = ({ trai, phai, gach, ghiChu, khoa, uuDai }) => (
  <div className="ct-phu ct-phu-dong" {...ndDau(khoa)}>
    <span>{trai}<NhanUuDai d={uuDai} />{ghiChu && <span className="ct-phu">{ghiChu}</span>}</span>
    {(phai || gach) && <span>{phai}{gach && <span className="ct-gach">{gach}</span>}</span>}
  </div>
);
function MonO({ ten, phu, gia, gach, khoa }) {
  return (
    <div className="ct-mon">
      <div className="ct-mon-trai" {...ndDau(khoa)}><span className="ct-mon-ten">{ten}</span>{phu}</div>
      <div className="ct-mon-phai" {...ndDau(khoa)}><span className="ct-mon-gia">{gia}</span>{gach && <span className="ct-gach">{gach}</span>}</div>
    </div>
  );
}
// Một dòng món theo thiết kế từ `mon[]` (+ menu cho tên gốc / tên cỡ): "Tên × SL"; dòng nhỏ "Cỡ Lớn · ghi chú" / "Ghi chú: …" (thẻ: "Hạn mới…" của tờ); "Nhân 1,5 điểm" khi POS gửi hệ số;
// topping "+ tên" (tiền topping bên phải — POS tính riêng, App không cộng vào giá ly).
function MonThietKe({ m, ds, chinh, top }) {
  const sl = Number.isInteger(m.so_luong) ? m.so_luong : null;
  const laVe = m.loai === 'nap' || m.loai === 'gift';
  const { ten, co } = laVe ? { ten: m.ten, co: '' } : tenVaCo(m, ds);
  const tenHien = tachBieuTuong(chu(ten)).chu + (sl !== null && (!laVe || sl > 1) ? ` × ${sl}` : '');
  const ghi = m.loai === 'the' ? (chinh && chinh.ghiChu) || '' : chu(m.ghi_chu);
  const phu = co && ghi ? nd('dh.ct.coGhi', { co, ghi }) : co ? nd('dh.ct.co', { co }) : ghi ? (m.loai === 'the' ? ghi : nd('dh.ct.ghi', { ghi })) : '';
  const heSo = heSoDong(m);
  const tp = thanhPhanDong(m);
  const ds2 = Array.isArray(m.topping) ? m.topping.filter((t) => t && typeof t === 'object') : [];
  const caLy = Number.isInteger(m.thanh_tien_ca_ly) && Array.isArray(m.topping) && m.topping.length > 0 ? m.thanh_tien_ca_ly : null; // trường xin POS 24.12 (giá ly GỒM topping) — có thì topping chỉ ghi tên như thiết kế
  return (
    <MonO khoa="dh.tien" ten={tenHien} gia={caLy !== null ? dinhDangGia(caLy) : chinh ? chinh.phai : dinhDangGia(m.thanh_tien)} gach={caLy !== null ? '' : chinh ? chinh.gach : ''}
      phu={<>
        <NhanUuDai d={chinh} />
        {phu && <span className="ct-phu" {...ndDau(m.loai === 'the' ? 'hd.dong' : co && ghi ? 'dh.ct.coGhi' : co ? 'dh.ct.co' : 'dh.ct.ghi')}>{phu}</span>}
        {heSo && <span className="ct-phu ct-he-so" {...ndDau('dh.ct.heSo')}>{nd('dh.ct.heSo', { so: chuHeSo(heSo) })}</span>}
        {tp && (top && top.length ? top.map((t, j) => <DongPhu key={j} khoa="hd.dong" trai={t.trai} phai={t.phai} gach={t.gach} ghiChu={t.ghiChu} uuDai={null} />) : <MonTrongCombo ds={monTuThanhPhan(tp)} />)}
        {ds2.map((t, j) => <DongPhu key={j} khoa="dh.ct.top" trai={nd('dh.ct.top', { ds: Number.isInteger(t.so_phan) && t.so_phan > 1 ? `${chu(t.ten || t.ma)} ×${t.so_phan}` : chu(t.ten || t.ma) })}
          phai={caLy !== null ? '' : top && top[j] ? top[j].phai : Number.isFinite(t.thanh_tien) ? dinhDangGia(t.thanh_tien) : ''} gach={caLy !== null ? '' : top && top[j] ? top[j].gach : ''} ghiChu={top && top[j] ? top[j].ghiChu : ''}
          uuDai={top && top[j] && top[j].nhanUuDai !== chinh.nhanUuDai ? top[j] : null} />)}
      </>} />
  );
}
function MonDaMua({ don, dongTo, ds }) {
  const dsMon = monDon(don);
  if (dongTo.length > 0) {
    const ghep = ghepTo(dsMon, dongTo);
    if (ghep) return ghep.map(({ chinh, top }, i) => <MonThietKe key={i} m={dsMon[i]} ds={ds} chinh={chinh} top={top} />);
    // tờ không khớp cấu trúc mon[] → vẽ mọi dòng POS như in (không đoán)
    return dongTo.map((d, i) => <MonO key={i} khoa="hd.dong" ten={d.trai} gia={d.phai} gach={d.gach} phu={<><NhanUuDai d={d} />{d.ghiChu && <span className="ct-phu">{d.ghiChu}</span>}</>} />);
  }
  return dsMon.map((m, i) => <MonThietKe key={i} m={m} ds={ds} />);
}

// ---- Thanh toán (thiết kế: Tiền món · Phí giao · dòng giảm · Tổng · ô cách trả · tiền lẻ) ----
// Nhãn của dòng biết tên là CHỮ App (khoá /admin, chủ quán 24.12: chữ theo thiết kế); số là chữ POS (`phai`) nguyên văn. Dòng giảm, tiền thừa, dòng lạ: chữ POS.
const NHAN_TO = { gia_goc: 'dh.ct.tienMon', phi_giao: 'gh.ct.phi', tong: 'dh.ct.tong', tm: 'dh.ct.tra.tien_mat', ck: 'dh.ct.tra.chuyen_khoan', tu_tk: 'dh.ct.tra.tai_khoan',
  tu_tk_me: 'dh.ct.tra.tai_khoan_me', tien_le_vi: 'dh.ct.tienLe' };
const KIEU_TO = { tong: 'ct-tong', tm: 'ct-o', ck: 'ct-o', tu_tk: 'ct-o', tu_tk_me: 'ct-o', tien_le_vi: 'ct-nho', tien_thua: 'ct-nho', tien_thoi_vi: 'ct-nho', tien_thoi: 'ct-nho' };
function DongTien({ d }) {
  if (!d.trai && !d.phai) return null;
  const kieu = laDongGiam(d.loai) ? 'ct-giam' : KIEU_TO[d.loai] || '';
  return (
    <div className={`ct-dong ${kieu}`}>
      {NHAN_TO[d.loai] ? <Chu k={NHAN_TO[d.loai]} /> : <span {...ndDau('hd.dong')}>{d.trai}</span>}
      <span {...ndDau('hd.dong')}>{d.phai}</span>
    </div>
  );
}

// Thanh toán khi tờ POS không có dòng tiền: phí giao (POS) · Đã giảm (`giam`, v12) · Tổng (`tong`) · ô từng cách trả (`tra[]`).
function TienTuDon({ don }) {
  const giao = docGiao(don.giao);
  return (
    <>
      {giao && giao.phi !== null && <div className="ct-dong"><Chu k="gh.ct.phi" /><span {...ndDau('dh.tien')}>{dinhDangGia(giao.phi)}</span></div>}
      {Number.isInteger(don.giam) && don.giam > 0 && <div className="ct-dong ct-giam"><Chu k="dh.ct.giam" /><span {...ndDau('dh.tien')}>−{dinhDangGia(don.giam)}</span></div>}
      <div className="ct-dong ct-tong"><Chu k="dh.ct.tong" /><span {...ndDau('dh.tien')}>{dinhDangGia(don.tong)}</span></div>
      {cachTra(don).map((t, i) => <div className="ct-dong ct-o" key={i}><Chu k={KHOA_TRA[t.cach]} /><span {...ndDau('dh.tien')}>{dinhDangGia(t.soTien)}</span></div>)}
    </>
  );
}

// ---- Điểm (thiết kế: một dòng "Điểm đơn này … +4 điểm") ----
// Số là chữ POS (`phai`) nguyên văn + chữ "điểm" (khoá); `ghi_chu` của dòng (lý do, nếu POS gửi) hiện nhỏ bên dưới. POS không in dòng điểm khi 0 điểm. Dòng điểm khác: chữ POS.
function DongDiem({ d }) {
  if (d.loai === 'ct_khong_diem') return <div className="ct-dong ct-khong-diem"><b {...ndDau('hd.dong')}>{d.trai}</b></div>; // v69: chữ POS nguyên văn, không số
  const thuHoi = d.loai === 'diem_thu_hoi'; // dòng giải thích (POS 25.12): chữ nhỏ, màu nhạt — số "Điểm đơn này" đã trừ sẵn, App không trừ thêm
  return (
    <div className={`ct-dong${thuHoi ? ' ct-nho ct-thu-hoi' : ''}`}>
      <span>{d.loai === 'diem_cong' ? <Chu k="dh.ct.diem" /> : <span {...ndDau('hd.dong')}>{d.trai}</span>}{d.ghiChu && <span className="ct-phu" {...ndDau('hd.dong')}>{d.ghiChu}</span>}</span>
      <span className={thuHoi ? '' : 'ct-diem-so'} {...ndDau('dh.ct.diem.so')}>{nd('dh.ct.diem.so', { so: d.phai })}</span>
    </div>
  );
}

function DonGon({ don, moVi, ds }) {
  const khoi = chiaDonGon(don);
  const giao = docGiao(don.giao);
  const hoan = khoanQuanTra(don);
  const traThuc = daTraSauHoan(don);
  // Quầy bản trước v75 không gửi khoản hoàn vào tài khoản: số POS đã khác số đã trả thì vẫn phải nói cho khách
  const coHoan = hoan.length > 0 || (traThuc !== null && Number.isInteger(don.da_tra) && traThuc !== don.da_tra);
  const nguoiNhan = giao ? [giao.nguoiNhan, giao.sdtNhan].filter(Boolean).join(' · ') : ''; // SĐT POS đã che sẵn
  return (
    <>
      <div className="ct-nhan"><NhanChiTiet don={don} /></div>
      {don.tien_trinh === 'da_huy' && <DonHuy lyDo={lyDoHuy(don)} hoan={soHoan(don)} moVi={moVi} />}
      {cauTienVe(don) && <div className="nt-state" role="alert"><Ico ten="warning" s={16} /><div {...ndDau('dh.cauTienVe')}>{cauTienVe(don)}</div></div>}
      {(khoi.mon.length > 0 || monDon(don).length > 0) && <Khoi k="dh.ct.mon" hien="hien.don.ct.mon"><MonDaMua don={don} dongTo={khoi.mon} ds={ds} /></Khoi>}
      <Khoi k="dh.ct.thanhToan" hien="hien.don.ct.thanhToan">
        {khoi.tien.length > 0 ? khoi.tien.map((d, i) => <DongTien d={d} key={i} />) : <TienTuDon don={don} />}
        <DongQuaDaTra so={docSoQua(don.tra_qua_chao_mung)} />
      </Khoi>
      {coHoan && <Khoi k="dh.ct.hoan" hien="hien.don.hoanNgoai" vien>
        {hoan.map((h, i) => (
          <div className="ct-dong ct-dong-hoan" key={i}>
            <span><Chu k={KHOA_HOAN_CT[h.cach]} />{ngayGio(h.luc) && <span className="ct-phu" {...ndDau('dh.ngayHoan')}>{ngayGio(h.luc)}</span>}</span>
            <span {...ndDau('dh.ct.hoan.so')}>{nd('dh.ct.hoan.so', { so: dinhDangGia(h.soTien) })}</span>
          </div>
        ))}
        {traThuc !== null && <div className="ct-dong ct-tra-thuc"><Chu k="dh.ct.traThuc" /><span {...ndDau('dh.tien')}>{dinhDangGia(traThuc)}</span></div>}
      </Khoi>}
      {khoi.diem.length > 0 && <Khoi k="dh.ct.diem" hien="hien.don.ct.diem" tieuDe={false}>{khoi.diem.map((d, i) => <DongDiem d={d} key={i} />)}</Khoi>}
      {giao && (giao.diaChi || nguoiNhan) && <Khoi k="dh.ct.giaoToi" hien="hien.don.ct.giao">
        {nguoiNhan && <div className="ct-nguoi-nhan" {...ndDau('dh.nguoiNhan')}>{nguoiNhan}</div>}
        {giao.diaChi && <div className="ct-dia-chi" {...ndDau('dh.diaChi')}>{nhanChip(giao.diaChi)}</div>}
      </Khoi>}
    </>
  );
}

export function ChiTietDon({ ma, lui, moVi, ds }) {
  const tai = dungTai(useCallback(() => layChiTietDon(ma), [ma]));
  // Đơn quán huỷ đã hoàn vào ví, hoặc quán hoàn một phần / đền vào tài khoản: làm mới số dư ngầm MỘT lần khi biết số hoàn (ô Số dư ở Ưu đãi / Tài khoản đúng ngay)
  const don = tai.dl && tai.dl.don;
  const hoan = don && don.tien_trinh === 'da_huy' ? soHoan(don) : null;
  const donVeTien = hoan > 0 || khoanQuanTra(don).some((k) => k.cach === 'tai_khoan' || k.cach === 'den') ? don.ma || ma : ''; // theo MÃ đơn: chuyển thẳng sang đơn khác cũng có tiền về thì tải lại
  useEffect(() => { if (donVeTien) lamMoi([cuaToi]); }, [donVeTien]);
  return (
    <Man id="orderdetail">
      <DauManCon tieuDe={don ? nd('dh.ct.tieuDe', { so: soDon(don.so_hd, don.ma || ma) }) : nd('dh.ct.tieuDe.cho')} phu={don && phanDuoiTen(don).length > 0 ? phanDuoiTen(don) : ''} lui={lui} />
      <TrangTai tai={tai}>{({ don: d }) => <DonGon don={d} moVi={moVi} ds={ds} />}</TrangTai>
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
