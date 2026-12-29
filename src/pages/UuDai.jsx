import { useEffect, useRef, useState } from 'react';
import { layVoucher, layChuongTrinh } from '../api.js';
import { dungTai } from '../dungTai.js';
import { dungCua, cuaDiem, cuaToi, cuaVoucher, cuaGoiNap, dungCoQuaDoi, dungChoKhoQua } from '../duLieuKhach.js';
import { goiNapDs } from '../viTien.js';
import { dungGia, dungHoiKhiToiGio } from '../heThong.js';
import { dungKho } from '../kho.js';
import { khoGioHoatDong } from '../gioHoatDong.js';
import { uuDaiNhieuNhat } from '../monPos.js';
import { chuaHoiVien, hangCoGiam, trangThaiTheUuDai, gvSapHien, gvCuaMon } from '../giaHang.js';
import { khoaGiam, ptMon } from '../gioVang.js';
import { dinhDangGia, dinhDangNgay, dinhDangSo, moTaGiam } from '../dinhDang.js';
import { nd, ndPhan, ndAnh, ndDau, ndHien, ndDs } from '../noiDung/nd.js';
import Chu from '../components/Chu.jsx';
import Man, { NutQR } from '../components/Man.jsx';
import TrangTai from '../components/TrangTai.jsx';
import { HangNhapMa } from './NhapMaBill.jsx';
import TheMoi from '../components/TheMoi.jsx';
import GvDem from '../components/GvDem.jsx';
import { bam } from '../components/bam.js';
import { Med } from '../components/BieuTuong.jsx';
import MonO, { AnhMon } from '../components/MonO.jsx';
import { bieuTuongMon } from '../menuLoc.js';
import { KhoiCombo } from '../components/ComboO.jsx';
import BangLoaiThe from '../components/BangLoaiThe.jsx';
import KhoiGoiNap from '../components/KhoiGoiNap.jsx';
import { TheHoiVienChung } from '../components/TheHoiVien.jsx';
import { dungCoGioVang } from '../components/OGioVang.jsx';
import { docChuongTrinh, sinhNhatHomNay } from '../chuongTrinh.js';
import { bayGio } from '../bayGio.js';
import '../giaoDien/chuong_trinh.css';
import '../giaoDien/uu_dai_gon.css';
import '../giaoDien/vi_tien.css';
import '../giaoDien/voucher.css';
import '../giaoDien/doi_qua.css';
import { laShip } from '../voucherGio.js';
import { khoSanSale, taiSanSale, ngayHan } from '../maSanSale.js';

// Ưu đãi theo demo (rewards), bố cục KH-UUDAI-GON (chủ quán 12.12 kiểu Highlands): thẻ hội viên thu gọn + 3 thanh Điểm · Voucher · Ví (thẻ lớn ở Tài khoản), banner Giờ vàng,
// hàng tab "Ưu đãi nhiều nhất" · "Giờ vàng" + lưới món, rồi khối Chương trình đặc biệt, mã săn sale, nhập mã, ví voucher, lịch sử điểm.
// Khối "Chương trình đặc biệt" (KH-CT-1) KHÔNG có trong demo: dữ liệu mới của POS (lý do a), chỉ hiển thị — áp dụng tại quán.
// Để trống (VIỆC SAU / chưa có dữ liệu POS): sưu tập Tứ Quý, nút nâng hạng, huy hiệu hạng (P3b). Kho quà đổi điểm: KH-DOI-1 + KH-DQ-LOI (chữ "Đổi quà ›" trên thanh Điểm khi POS có quà đang bật; công tắc `hien.dq`).
const LOAI_DIEM = { earn: 'ud.loai.earn', redeem: 'ud.loai.redeem', quan_tang: 'ud.loai.quan_tang' }; // loại → khoá nội dung
const TRANG_THAI_VOUCHER = { used: 'ud.voucher.daDung', expired: 'ud.voucher.hetHan', disabled: 'ud.voucher.chuaDung' };
const khoaNguonVoucher = { doi_diem: 'ud.vc.nguon.doi_diem', khach_moi: 'ud.vc.nguon.khach_moi', gioi_thieu: 'ud.vc.nguon.gioi_thieu', quan_tang: 'ud.vc.nguon.quan_tang' }; // nguồn lạ → không chip (v63: + quán tặng)
const dau = (n) => (n > 0 ? `+${n}` : String(n));

// Thẻ voucher (Màn 6, KH-VC-2): có `moTa` (câu POS, v15) → tên = câu POS NGUYÊN VĂN + chip nguồn + mã nét đứt; không có → cách cũ (tên + dòng mã · giảm · đơn từ · hạn).
// Nút: nhãn trạng thái (Xem tất cả) › voucher ship "Dùng khi đặt giao hàng" (mờ, không nút) › "Dùng ngay" (`dung`).
function TheVoucher({ ten, khoaTen, ma, loai, giaTri, toiThieu, han, nhan, khoaNhan, moTa, nguon, ship, dung }) {
  const phu = [ma, moTaGiam(loai, giaTri), toiThieu > 0 && nd('ud.voucher.donTu', { gia: dinhDangGia(toiThieu) }), han && nd('ud.voucher.han', { ngay: dinhDangNgay(han) })].filter(Boolean).join(' · ');
  return (
    <div className={`voucher${ship ? ' vc-ship' : ''}`}>
      <div className="strip" />
      <div className="body vc-body">
        {moTa ? (
          <div className="vc-than"><div className="t" {...ndDau('ud.vc.moTa')}>{moTa}</div><div className="vc-dong">{khoaNguonVoucher[nguon] && <span className="vc-chip" {...ndDau(khoaNguonVoucher[nguon])}>{nd(khoaNguonVoucher[nguon])}</span>}<span className="vc-ma" {...ndDau('ud.khach')}>{ma}</span></div></div>
        ) : <div className="vc-than"><div className="t" {...ndDau(khoaTen || (ten ? 'ud.khach' : 'ud.voucher.tenChung'))}>{ten || nd('ud.voucher.tenChung')}</div><div className="s" {...ndDau('ud.khach')}>{phu}</div></div>}
        {nhan ? <div className="use" {...ndDau(khoaNhan)}>{nhan}</div>
          : ship ? <div className="vc-sap" {...ndDau('ud.vc.ship')}>{nd('ud.vc.ship')}</div>
            : dung && <button type="button" className="use vc-nut" onClick={dung} {...ndDau('ud.vc.dungNgay')}>{nd('ud.vc.dungNgay')}</button>}
      </div>
    </div>
  );
}

// "Xem tất cả" (`?all=1`) gọi khi khách bấm, không giữ trong kho (A4); mã còn dùng đọc kho chung.
const layTatCa = () => layVoucher(true);
const VoucherTatCa = ({ dungVoucher }) => <DanhSachVoucher tai={dungTai(layTatCa)} dungVoucher={dungVoucher} />;
const VoucherConDung = ({ dungVoucher }) => <DanhSachVoucher tai={dungCua(cuaVoucher)} dungVoucher={dungVoucher} />;

// `dungVoucher(ma, laMaChung)`: voucher ví → chọn sẵn ở Giỏ; `ma_khach_moi` (trước v15, mã = mã bill) → điền ô mã khuyến mãi. App.jsx mở Giỏ hàng.
function DanhSachVoucher({ tai, dungVoucher }) {
  return (
    <TrangTai tai={tai}>
      {(dl) => {
        const dung = dl.data; // không `?all`: POS chỉ trả mã còn dùng; `?all`: thêm mã đã dùng / hết hạn (nhãn)
        return (
          <>
            {dl.ma_khach_moi.length === 0 && dung.length === 0 && <Chu k="ud.voucher.chua" as="div" className="empty-note" />}
            {dl.ma_khach_moi.map((v) => (
              <TheVoucher key={v.code} ten={nd('ud.voucher.khachMoi')} khoaTen="ud.voucher.khachMoi" ma={v.code} loai={v.discount_type} giaTri={v.discount_value} toiThieu={v.min_order} han={v.valid_to} dung={dungVoucher && (() => dungVoucher(v.code, true))} />
            ))}
            {dung.map((v) => (
              <TheVoucher key={v.id} ten={v.reward_name} ma={v.code} loai={v.discount_type} giaTri={v.discount_value} han={v.expires_at} nhan={TRANG_THAI_VOUCHER[v.status] ? nd(TRANG_THAI_VOUCHER[v.status]) : undefined} khoaNhan={TRANG_THAI_VOUCHER[v.status]}
                moTa={v.mo_ta} nguon={v.nguon} ship={laShip(v)} dung={dungVoucher && (() => dungVoucher(v.code, false))} />
            ))}
          </>
        );
      }}
    </TrangTai>
  );
}

// Banner Giờ vàng (demo rw-ban): chỉ khi POS có Giờ vàng chưa kết thúc (đang / chưa tới / chờ POS báo) và có món ghép được; chữ lấy từ POS.
// Hình trong khối Giờ vàng (12:39 → 14:51 → 15:53 → 16:37 chủ quán chốt, mới thắng) — hai hình RIÊNG, đặt THẲNG trong .rw-ban (lớp bọc có z-index / mask / opacity / filter tạo
// isolation làm hỏng hoà màu), CSS .gv-anh / .gv-dongho ở uu_dai_gon.css; không nhận chạm; `data-nd-nen` để nhấn giữ ở Chế độ sửa vẫn trúng (CheDoSua.timCho):
// · ảnh món: ảnh ĐẦU của /admin `ud.gv.anh` (mặc định ảnh 4 món ghép sẵn, nền trắng), hiện MỜ sát góc phải dưới, nền trắng "nhân" vào nền hồng; /admin xoá hết → không ảnh;
//   công tắc `hien.ud.gv.anh`; ảnh lỗi → bỏ ảnh.
// · đồng hồ vàng góc phải trên: `ud.gv.dongho` (ảnh), công tắc RIÊNG `hien.ud.gv.dongho` (tắt đồng hồ vẫn giữ ảnh món và ngược lại); ảnh lỗi → bỏ.
// Ảnh lỗi chỉ nhớ cho ĐÚNG đường ảnh đang vẽ: đường ảnh đổi (kể cả đổi về ảnh từng lỗi) → quên lỗi cũ, thử tải lại; khối dựng lại cũng thử lại (KH-DON-4).
function HinhGv({ khoa, hien, lop, anh }) {
  const [loi, datLoi] = useState('');
  useEffect(() => { if (loi && loi !== anh) datLoi(''); }, [anh, loi]);
  if (!ndHien(hien) || !anh || loi === anh) return null;
  return <img className={lop} src={anh} alt="" aria-hidden="true" decoding="async" data-nd-nen="" {...ndDau(khoa)} onError={() => datLoi(anh)} />;
}
function BannerGioVang({ mo }) {
  const { tt, maGv, coMenu } = dungGia();
  if (!tt || tt.pha === 'sau' || (coMenu && maGv.size === 0)) return null;
  return (
    <div className="rw-ban" {...bam(mo)}>
      <HinhGv khoa="ud.gv.anh" hien="hien.ud.gv.anh" lop="gv-anh" anh={(ndDs('ud.gv.anh').find((x) => x && x.anh) || {}).anh} />
      <HinhGv khoa="ud.gv.dongho" hien="hien.ud.gv.dongho" lop="gv-dongho" anh={ndAnh('ud.gv.dongho')} />
      <div className="rw-in">
        <div className="rw-k"><span {...ndDau('ud.gv.k')}>{nd('ud.gv.k')}</span> <span {...ndDau('ud.gv.so')}><GvDem kieu="short" /></span></div>
        <div className="rw-h" {...ndDau('ud.gv.so')}>{ndPhan('ud.gv.khung', { batDau: tt.batDau, ketThuc: tt.ketThuc })}<br /><span {...ndDau(khoaGiam(tt, 'ud.gv.giam', 'ud.gv.giamDen'))}>{ndPhan(khoaGiam(tt, 'ud.gv.giam', 'ud.gv.giamDen'), { phanTram: tt.phanTram })}</span></div>
        <button className="rw-b" type="button" {...ndDau('ud.gv.nut')}>{nd('ud.gv.nut')}</button>
      </div>
    </div>
  );
}

const BIEU_TUONG_CT = { sinh_nhat: 'ticket', hoc_sinh_gioi: 'card', khac: 'package' };

// Thẻ chương trình (khuôn .voucher của demo). `ghiChu` = dòng chúc mừng / mời nhập ngày sinh (chỉ thẻ sinh nhật của khách đã đăng nhập).
function TheChuongTrinh({ ct, noiBat, ghiChu }) {
  const [anhLoi, datAnhLoi] = useState(''); // đường ảnh đã lỗi (404 sau khi quầy đổi ảnh, mất mạng) → như khi null: biểu tượng theo loại
  return (
    <div className={`voucher${noiBat ? ' ct-sn' : ''}`}>
      <div className="strip" />
      <div className="body">
        <span className="ct-ic">{ct.anh && anhLoi !== ct.anh ? <img className="ct-anh" src={ct.anh} alt="" loading="lazy" onError={() => datAnhLoi(ct.anh)} {...ndDau('ud.ct.pos')} /> : <Med ten={BIEU_TUONG_CT[ct.loai]} s={36} />}</span>
        <div>
          <div className="t" {...ndDau('ud.ct.pos')}>{ct.ten}</div>
          {ct.moTa && <div className="s" {...ndDau('ud.ct.pos')}>{ct.moTa}</div>}
          {ct.den && <div className="ct-den" {...ndDau('ud.ct.den')}>{nd('ud.ct.den', { ngay: ct.den })}</div>}
          {ghiChu}
        </div>
        {ct.taiQuan && <Chu k="ud.ct.apDung" as="div" className="use" />}
      </div>
    </div>
  );
}

// Khách đã đăng nhập: ngày sinh từ /toi (kho cuaToi). `undefined` = chưa biết → không hiện gì; `null` = chưa nhập → mời nhập.
function ChuongTrinhToi({ ds, moHoSo }) {
  const toi = dungCua(cuaToi);
  const ngaySinh = toi.dl && toi.dl.khach ? toi.dl.khach.ngay_sinh : undefined;
  dungKho(khoGioHoatDong); // vẽ lại khi POS báo `bay_gio` (về sau /toi) — "hôm nay" theo giờ POS, không theo đồng hồ máy
  const homNay = sinhNhatHomNay(ngaySinh, bayGio().slice(0, 10));
  const xep = homNay ? [...ds.filter((c) => c.loai === 'sinh_nhat'), ...ds.filter((c) => c.loai !== 'sinh_nhat')] : ds;
  const dauTien = xep.findIndex((c) => c.loai === 'sinh_nhat'); // dòng chúc mừng / mời nhập chỉ ở thẻ sinh nhật ĐẦU TIÊN
  return xep.map((c, i) => {
    const sn = c.loai === 'sinh_nhat';
    let ghiChu = null;
    if (sn && i === dauTien && homNay) ghiChu = <Chu k="ud.ct.chuc" as="div" className="ct-chuc" />;
    else if (sn && i === dauTien && ngaySinh === null) ghiChu = <Chu k="ud.ct.moiNhap" className="ct-moi" {...bam(moHoSo)} />;
    return <TheChuongTrinh key={c.ma || c.ten} ct={c} noiBat={sn && homNay} ghiChu={ghiChu} />;
  });
}

// Chương trình đặc biệt (GET /chuong-trinh, không token): mở cho cả khách vãng lai. Rỗng / lỗi / 429 → ẩn cả khối.
function KhoiChuongTrinh({ dangNhap, moHoSo }) {
  const { dl } = dungTai(layChuongTrinh);
  const ds = docChuongTrinh(dl);
  if (ds.length === 0) return null;
  return (
    <div className="ct-khoi">
      <div className="sec-head"><Chu k="ud.ct.tieuDe" as="h2" /></div>
      {dangNhap
        ? <ChuongTrinhToi ds={ds} moHoSo={moHoSo} />
        : ds.map((c) => <TheChuongTrinh key={c.ma || c.ten} ct={c} />)}
    </div>
  );
}

// Mã săn sale (KH-SAN-SALE, hợp đồng v53; khối không có trong demo — dữ liệu mới của POS, lý do a): khuôn thẻ .voucher như thẻ voucher có câu POS (KH-VC-2) —
// câu `mo_ta` nguyên văn, mã nét đứt, "Hạn đến dd/mm" / "Còn N lượt" chỉ khi POS gửi; nút "Dùng mã" như "Dùng ngay". Rỗng / lỗi / 404 → ẩn cả khối.
// `noiBat` = mã vừa mở từ tin (`mo: "ma:<MÃ>"`, App.jsx) → thẻ đó viền nổi + cuộn tới.
const SS_POS = ndDau('ud.ss.pos');
function TheSanSale({ m, noiBat, dung }) {
  return (
    <div className={`voucher vc-ss${noiBat ? ' vc-noi' : ''}`} data-ma={m.ma}>
      <div className="strip" />
      <div className="body vc-body">
        <div className="vc-than">
          {m.moTa && <div className="t" {...SS_POS}>{m.moTa}</div>}
          <div className="vc-dong"><span className="vc-ma" {...SS_POS}>{m.ma}</span>
            {m.hetHan && <span className="vc-ss-phu" {...ndDau('ud.ss.han')}>{nd('ud.ss.han', { ngay: ngayHan(m.hetHan) })}</span>}
            {m.conLuot !== null && <span className="vc-ss-phu" {...ndDau('ud.ss.luot')}>{nd('ud.ss.luot', { so: m.conLuot })}</span>}</div>
        </div>
        <button type="button" className="use vc-nut" onClick={dung} {...ndDau('ud.ss.nut')}>{nd('ud.ss.nut')}</button>
      </div>
    </div>
  );
}
function KhoiSanSale({ noiBat, dungMa }) {
  const kho = dungKho(khoSanSale);
  const khung = useRef(null);
  const ds = kho && kho.ds;
  useEffect(() => { taiSanSale(); }, []);
  useEffect(() => {
    const the = noiBat && ds && khung.current ? khung.current.querySelector(`[data-ma="${noiBat}"]`) : null;
    if (the) the.scrollIntoView({ block: 'center' });
  }, [noiBat, ds]);
  if (!ds || !ds.length) return null;
  return (
    <div className="vc-ss-khoi" ref={khung}>
      <div className="sec-head"><Chu k="ud.ss.tieuDe" as="h2" /></div>
      {ds.map((m) => <TheSanSale key={m.ma} m={m} noiBat={m.ma === noiBat} dung={() => dungMa(m.ma)} />)}
    </div>
  );
}

// ── "Ưu đãi mới" (KH-UUDAI-GON, chủ quán 12.12 kiểu lưới Highlands; góp ý 11:41 + 12:16 + 14:11): lưới thẻ món MonO y như Menu (.grid2; giá, nhãn −% từ POS — App không tự tính; chạm → Trang món),
// hàng tab kiểu Trang chủ (.hseg) đứng thẳng dưới Giờ vàng, KHÔNG tiêu đề "Ưu đãi mới" (góp ý 12:39; chữ đó chỉ còn là tên đọc màn hình của hàng tab).
// Góp ý 14:11: LUÔN 2 tab "Ưu đãi nhiều nhất" (mọi món đang giảm — uuDaiNhieuNhat, % của khách lớn trước) · "Giờ vàng":
//   đang chạy → món Giờ vàng như bản 5 (MonO, bấm được, giá uu_dai của POS) · chưa tới giờ / tới giờ chờ POS báo → món SẼ áp dụng hiện MỜ, không bấm được (MonGvSap) ·
//   đã qua → câu nhẹ `ud.tab.gv.het` · hôm nay không bật / không món ghép được → câu nhẹ `ud.tab.gv.khong`. Tab không món đang giảm → câu nhẹ `ud.tab.nhieu.trong`.
// Tắt ở /admin (`hien.ud.tab.<ma>`) → ẩn tab đó; còn một tab → tên tab thành tiêu đề khối (không nút tab đơn độc); không tab nào / menu chưa có → ẩn khối. Công tắc `hien.ud.moi`.
// Chương trình đặc biệt + mã săn sale là khối riêng dưới lưới (KhoiChuongTrinh / KhoiSanSale — góp ý 12:16).
const TAB_UU_DAI = [{ ma: 'nhieu', khoa: 'ud.tab.nhieu', bat: 'hien.ud.tab.nhieu' }, { ma: 'gv', khoa: 'ud.tab.gv', bat: 'hien.ud.tab.gv' }]; // khoá viết rõ (bài KHND3c đọc được chỗ dùng)
// Món Giờ vàng CHƯA tới giờ (góp ý 14:11): khuôn thẻ món (.prod-card) mờ, không bấm được (không mở Trang món, không thêm giỏ — pointer-events tắt, aria-disabled), nhãn "Mở lúc HH:MM"
// (giờ POS hiện đúng chuỗi — gioPhut). Giá (v62 GIOVANG-1, KH-HD64 — luật chủ quán GV-TRUOC-1): POS báo trước `uu_dai_gv_sap` → giá Giờ vàng + giá gốc gạch (thẻ mờ, chưa mua được);
// món hết hàng (`con_hang: false`) thêm "Đã bán hết". POS cũ (không có khoá `uu_dai_gv_sap`) / tới giờ chờ POS báo → như trước: "−X% lúc HH:MM" (% riêng của món nếu có `gia_mon`). App không tự tính tiền.
function MonGvSap({ mon, tt }) {
  const sap = gvSapHien(mon, tt);
  const goc = dinhDangGia(mon.gia);
  return (
    <div className={`prod-card ud-gv-sap${mon.con_hang === false ? ' het' : ''}`} role="button" aria-disabled="true">
      <div className="prod-img" style={{ background: bieuTuongMon(mon).bg }}>
        <AnhMon mon={mon} s={64} phu />
        <span className="prod-tag" {...ndDau('ud.gv.moLuc')}>{nd('ud.gv.moLuc', { batDau: tt.batDau })}</span>
        {mon.con_hang === false && <div className="stock-out" {...ndDau('mon.hetHang')}>{nd('mon.hetHang')}</div>}
      </div>
      <div className="prod-body">
        <div className="prod-name" {...ndDau('menu.mon')}>{mon.ten}</div>
        {sap ? <div className="prod-price" {...ndDau('mon.dot')}><span className="now">{dinhDangGia(sap.gia)}</span>{goc && sap.gia !== mon.gia && <span className="old">{goc}</span>}</div>
          : <div className="prod-price"><span className="now" {...ndDau('ud.gv.ptLuc')}>{nd('ud.gv.ptLuc', { phanTram: ptMon(tt, mon.ma), batDau: tt.batDau })}</span></div>}
      </div>
    </div>
  );
}
function NoiDungTabGv({ menu, chonMon }) {
  const { tt, maGv } = dungGia();
  const coGv = dungCoGioVang(); // hook (đang chạy + có món ghép được; tự hỏi lại /gio-vang khi tới giờ) — gọi mọi lượt vẽ
  const mon = menu.filter((m) => gvCuaMon(tt, maGv, m)); // v62: món thật sự giảm (gia_mon); trước giờ bỏ món POS báo trước giá null (đợt đã rẻ hơn)
  if (coGv) return <div className="grid2 ud-luoi">{mon.map((m) => <MonO key={m.ma} mon={m} chon={chonMon} trongGv />)}</div>;
  if (tt && (tt.pha === 'truoc' || tt.pha === 'cho') && mon.length) return <div className="grid2 ud-luoi ud-luoi-sap">{mon.map((m) => <MonGvSap key={m.ma} mon={m} tt={tt} />)}</div>;
  // Đã qua → "đã kết thúc"; quán không bật (không tt) → "chưa có Giờ vàng"; có Giờ vàng (đang / sắp chạy) mà không món nào ghép được trên menu App → "chưa có món Giờ vàng" (KH-DON-4)
  return <Chu k={!tt ? 'ud.tab.gv.khong' : tt.pha === 'sau' ? 'ud.tab.gv.het' : 'ud.tab.gv.khongMon'} as="div" className="empty-note ud-tab-trong" />;
}
function KhoiUuDaiMoi({ menu, chonMon }) {
  const { hangToi, maGv, tt } = dungGia();
  dungHoiKhiToiGio(); // tab Giờ vàng chưa mở vẫn phải biết lúc POS báo "đang chạy" (ô / món đổi ngay, không chờ nhịp phút)
  const [chon, datChon] = useState('');
  const tab = TAB_UU_DAI.filter((x) => ndHien(x.bat));
  const dang = (tab.find((x) => x.ma === chon) || tab[0] || {}).ma;
  if (!ndHien('hien.ud.moi') || !tab.length || !menu.length) return null;
  const mon = dang === 'nhieu' ? uuDaiNhieuNhat(menu, menu.length, hangToi, maGv, !!tt && tt.pha === 'dang').map((x) => x.mon) : [];
  return (
    <div className="ud-moi">
      {tab.length > 1 ? (
        <div className="hseg" role="tablist" aria-label={nd('ud.moi.tieuDe')}>
          {tab.map((x) => <button type="button" role="tab" key={x.ma} aria-selected={dang === x.ma} className={dang === x.ma ? 'on' : ''} onClick={() => datChon(x.ma)} {...ndDau(x.khoa)}>{nd(x.khoa)}</button>)}
        </div>
      ) : <div className="sec-head"><Chu k={tab[0].khoa} as="h2" /></div>}
      {dang === 'gv' ? <NoiDungTabGv menu={menu} chonMon={chonMon} />
        : mon.length ? <div className="grid2 ud-luoi">{mon.map((m) => <MonO key={m.ma} mon={m} chon={chonMon} />)}</div>
          : <Chu k="ud.tab.nhieu.trong" as="div" className="empty-note ud-tab-trong" />}
    </div>
  );
}

// ── Khu trên cùng (KH-UUDAI-GON; góp ý 11:21 + 11:41 + 12:16): MỘT dòng — trái là THẺ HỘI VIÊN THẬT (thẻ dùng chung TheHoiVienChung: ảnh thẻ POS + khung −%, không ảnh → thẻ App tự vẽ
// có logo, tên hạng, −%) + nút mã thành viên đè góc dưới phải; chạm thẻ → Tài khoản. Phải là 3 THANH DẸT xếp chồng, tổng cao bằng thẻ (nền chuyển màu của demo): Điểm tích lũy
// (chạm → Đổi quà khi có lối Đổi quà — POS có quà đang bật + `hien.dq` bật; không có → cuộn tới Lịch sử điểm) · Voucher trong ví (chạm → cuộn tới danh sách voucher) · Số dư ví (chạm → Ví; nút "+" gọn trong thanh khi quán có gói nạp). Chưa hạng / hạng hết hạn
// → thẻ "Thẻ hội viên" mời xem hạng (cùng hàm kiểm hạn thẻ lớn). Số chưa về → ẩn thanh đó (không số bịa). Công tắc `hien.ud.dai`.
// Một thanh dẹt của khu trên cùng: biểu tượng · số · nhãn trên MỘT hàng; CẢ THANH là vùng chạm (góp ý 12:39), có "›" nhỏ khi bấm được (không có nút phụ).
// Phần chữ là một <button>; nút phụ (`children`, vd "+" nạp) là ANH EM, không lồng nút (bài KHNAP1).
function Thanh({ lop, ico, so, k, mo, nhan, cho, children }) {
  const an = cho ? ' cho-an' : ''; // KH-DIEM-CHO: dữ liệu quyết định chữ chưa về → nhãn + dấu › giữ chỗ nhưng ẩn (không nhảy chữ)
  const than = <><Med ten={ico} s={16} lop="ud-thanh-ico" /><span className={`ud-thanh-chu${an}`}><b className="n" {...ndDau('ud.khach')}>{so}</b><Chu k={k} className="l" /></span></>;
  return (
    <div className={`ud-thanh ${lop}`} onClick={mo || undefined}>
      {mo ? <button type="button" className="ud-thanh-nut" aria-label={nhan} onClick={(e) => { e.stopPropagation(); mo(); }}>{than}</button> : <span className="ud-thanh-nut">{than}</span>}
      {children || (mo && <span className={`ud-thanh-chev${an}`} aria-hidden="true">›</span>)}
    </div>
  );
}
const coSo = (x) => typeof x === 'number' && Number.isFinite(x);
function DaiHang({ moTaiKhoan, moHang, moQR, moKho, moLichSu, moVi, moNap, moDoiQua }) {
  const toi = dungCua(cuaToi);
  const { dsHang } = dungGia();
  const diem = dungCua(cuaDiem);
  const voucher = dungCua(cuaVoucher);
  const coNap = goiNapDs(dungCua(cuaGoiNap).dl).length > 0 && ndHien('hien.vt.nap');
  dungKho(khoGioHoatDong); // "bây giờ" theo giờ POS — hạng quá hạn đổi đúng lúc
  // KH-DQ-LOI: lối Đổi quà hiện khi POS có ≥ 1 quà đang bật (chủ quán bật / tắt quà ở POS) VÀ công tắc /admin `hien.dq` bật (ẩn khẩn cấp). Công tắc tắt → không gọi /qua.
  const batDq = ndHien('hien.dq') && ndHien('hien.ud.dai');
  const coDoi = dungCoQuaDoi(batDq) === true && batDq;
  const choQua = dungChoKhoQua(batDq); // KH-DIEM-CHO: /qua chưa về → thanh Điểm chỉ hiện số, nhãn + dấu › giữ chỗ (ẩn); lỗi → như cũ (không kẹt)
  if (!ndHien('hien.ud.dai')) return null;
  // /toi chưa về → giữ chỗ thẻ (ô trống cùng khổ thẻ), KHÔNG vẽ thẻ "Thẻ hội viên" chung rồi đổi sang thẻ hạng (không chớp — như TheHangToi); /toi lỗi → thẻ chung như cũ
  if (toi.dangTai) return <div className="ud-dai" aria-hidden="true"><div className="ud-the-boc"><div className="ud-the-cho" /></div><div /></div>;
  const khach = toi.dl && toi.dl.khach;
  const hangKhach = khach ? khach.hang : null;
  const tt = hangKhach ? trangThaiTheUuDai(hangCoGiam(dsHang), hangKhach, bayGio()) : null; // CÙNG hàm kiểm hạn của thẻ lớn: quá hạn → kieu 'chua' → như chưa có hạng
  const hang = tt && tt.kieu !== 'chua' ? hangKhach : null;
  const pt = hang && (coSo(hang.phan_tram) ? hang.phan_tram : (hangCoGiam(dsHang).find((x) => x.id === hang.id) || {}).phan_tram); // như thẻ lớn: /toi thiếu % → % của hạng trong /hang (số POS)
  const soVc = voucher.dl ? voucher.dl.ma_khach_moi.length + voucher.dl.data.length : null; // `/voucher` không `?all` chỉ trả mã còn dùng (như Tài khoản)
  const vi = khach ? dinhDangGia(khach.so_du_vi) : '';
  // KH-UD-CHUA-HV / KH-CHUA-HV-2: BIẾT CHẮC khách chưa là hội viên → thẻ MỜ + "Chưa là hội viên", chạm → Hạng thành viên. Quy tắc chung chuaHoiVien (giaHang.js) — cùng Trang chủ, Tài khoản.
  const chuaHv = chuaHoiVien(toi.dl, dsHang, bayGio()) && ndHien('hien.ud.the.mo');
  return (
    <div className="ud-dai">
      <div className="ud-the-boc">{/* nút QR là ANH EM của thẻ bấm được (đặt đè góc), không lồng nút trong phần tử role=button */}
        <div className={`ud-the-nho${chuaHv ? ' chua-hv' : ''}`} {...bam(chuaHv ? () => moHang() : moTaiKhoan)}>
          {hang ? <TheHoiVienChung hang={{ id: hang.id, ten: hang.ten, phan_tram: pt }} />
            : <div className="points-card pc-mini ud-the-chua"><img className="tqd-logo" src={ndAnh('home.logo')} alt="" {...ndDau('home.logo')} /><Chu k="home.the.nhan" as="b" className="brand" /><Chu k="home.the.phu" as="small" /></div>}
          {chuaHv && <div className="ud-the-mo"><Chu k="ud.the.chuaHv" as="b" /><Chu k="ud.the.chuaHv.p" as="small" /></div>}
        </div>
        <div className="ud-qr"><NutQR moQR={moQR} /></div>
      </div>
      {(diem.dl || vi || soVc !== null) && (
        <div className="ud-thanh-cot">
          {/* KH-DQ-LOI (chủ quán chọn kiểu A 12.12 21:46): có lối Đổi quà → thanh ghi "120 điểm" + chữ nhỏ "Đổi quà ›" thay dấu › (không nút riêng) */}
          {diem.dl && <Thanh lop="o-diem" cho={choQua} ico="gift" so={dinhDangSo(diem.dl.points)} k={coDoi ? 'dq.ud.diem' : 'ud.diem'} mo={coDoi ? moDoiQua : moLichSu} nhan={coDoi ? `${dinhDangSo(diem.dl.points)} ${nd('dq.ud.diem')} · ${nd('dq.ud.nut')}` : undefined}>{coDoi ? <Chu k="dq.ud.nut" className="ud-thanh-dq" /> : null}</Thanh>}
          {soVc !== null && <Thanh lop="o-vc" ico="ticket" so={soVc} k="ud.dai.kho" mo={moKho} />}
          {/* KH-NAP-1: thanh ví → màn Ví; nút "+" (anh em trong thanh, chặn lan) GỌN TRONG mép phải thanh (góp ý 12:39) chỉ khi quán có ≥ 1 gói → Ví + bảng chọn gói. */}
          {/* góp ý 14:11: dấu "+" vẽ bằng CSS hai vạch căn giữa tuyệt đối (.ud-nap::before / ::after) — không dựa ký tự "+" của phông (lệch theo phông); chữ đọc là `vt.ud.nap` */}
          {vi && <Thanh lop="o-vi" ico="card" so={vi} k="ud.vi" mo={moVi}>{coNap && <button type="button" className="ud-nap" aria-label={nd('vt.ud.nap')} onClick={(e) => { e.stopPropagation(); moNap(); }} {...ndDau('vt.ud.nap')} />}</Thanh>}
        </div>
      )}
    </div>
  );
}

// Phần riêng của khách đã đăng nhập (dưới lưới Ưu đãi mới): nhập mã (cột trái màn rộng, cùng chương trình / mã săn sale) · ví voucher + lịch sử điểm (cột phải).
// Điểm / Ví ở khu trên cùng (DaiHang). KH-NHAP-MA-2 (v61): ô nhập mã cũ (+ nút "Nhận ưu đãi khách mới" — POS tắt) thay bằng hàng mở màn Nhập mã hoá đơn
// (một chỗ nhận điểm × hệ số + tiền thừa — POST /nhap-ma-bill), cùng khuôn hàng ở Ví / Trang chủ.
function UuDaiNhapMa({ moNhapMa }) {
  if (!ndHien('hien.ud.nhapMa')) return null;
  return (
    <div className="ud-nhap-ma">
      <div className="sec-head"><Chu k="ud.nhapMa" as="h2" /></div>
      <HangNhapMa mo={moNhapMa} />
    </div>
  );
}
/** Tên dòng lịch sử điểm: lý do POS (`reason`) — trừ dòng quán tặng (v63: luôn chữ /admin "Quán tặng", không lộ lý do nội bộ — luật chủ quán 13.12) hoặc POS không ghi lý do → chữ /admin theo loại. */
function TenDongDiem({ h }) {
  const khoa = LOAI_DIEM[h.type] || 'ud.loai.khac';
  const chuApp = h.type === 'quan_tang' || !h.reason;
  return <div className="t" {...ndDau(chuApp ? khoa : 'ud.khach')}>{chuApp ? nd(khoa) : h.reason}</div>;
}
function UuDaiVoucherDiem({ dungVoucher }) {
  const tai = dungCua(cuaDiem);
  const [tatCa, datTatCa] = useState(false);
  return (
    <>
      <div className="sec-head" id={VE_VOUCHER}><Chu k="ud.viVoucher" as="h2" /></div>
      {tatCa ? <VoucherTatCa dungVoucher={dungVoucher} /> : <VoucherConDung dungVoucher={dungVoucher} />}
      <div className="more-l"><span role="button" tabIndex={0} onClick={() => datTatCa(!tatCa)} onKeyDown={(e) => { if (e.key === 'Enter') datTatCa(!tatCa); }} {...ndDau(tatCa ? 'ud.chiConDung' : 'ud.xemTatCa')}>{nd(tatCa ? 'ud.chiConDung' : 'ud.xemTatCa')}</span></div>

      <div className="sec-head" id={VE_LICH_SU}><Chu k="ud.lichSu" as="h2" /></div>
      {tai.dl && !tai.dl.tuMay && (tai.dl.history.length === 0
        ? <Chu k="ud.lichSu.chua" as="div" className="empty-note" />
        : tai.dl.history.map((h) => (
          <div className="tx-item" key={h.id}>
            <div className="ic"><Med ten="ticket" s={44} /></div>
            <div className="info"><TenDongDiem h={h} /><div className="d" {...ndDau('ud.khach')}>{dinhDangNgay(h.created_at)}</div></div>
            {typeof h.points === 'number' && <div className={`amt ${h.points > 0 ? 'plus' : 'minus'}`} {...ndDau('ud.khach')}>{dau(h.points)}</div>}
          </div>
        )))}
    </>
  );
}

// Ưu đãi mở cho khách vãng lai (chủ quán chốt 30.10): xem Giờ vàng, Ưu đãi mới; điểm, ví, voucher, nhập mã chỉ khi đã đăng nhập.
// KH-UUDAI-GON (chủ quán 12.12 kiểu Highlands; góp ý 11:21 → 12:39): thứ tự điện thoại = khu trên cùng (thẻ hội viên + 3 thanh) → Giờ vàng → hàng tab + lưới món → chương trình,
// mã săn sale, nhập mã → ví voucher, lịch sử điểm; vãng lai: thẻ mời đăng nhập trên, bảng các loại thẻ cuối. Thẻ hạng lớn ở Tài khoản.
// Màn rộng (man_rong.css, góp ý 12:39): .ud-tren = [khu trên cùng | Giờ vàng] một hàng cùng cao; .ud-hai-cot = hai cột cân (cột trái: chương trình, mã, nhập mã; cột phải: voucher,
// lịch sử / bảng thẻ) — trên điện thoại hai lớp bọc này chỉ là khối thường, thứ tự giữ nguyên.
// Đã đăng nhập: nút mã thành viên nằm trên thẻ (thanh trên bỏ nút QR — không hai nút giống nhau trên một màn); tắt `hien.ud.dai` → nút về thanh trên.
const VE_VOUCHER = 'ud-vi-voucher', VE_LICH_SU = 'ud-lich-su';
const cuonToi = (id) => () => { const d = document.getElementById(id); if (d) d.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
// KH-NAP-UUDAI (chủ quán 13.12 15:06 "Phần nạp tiền nên có trong mục Ưu đãi"): khối gói nạp dùng chung với Menu ở cột phải, ngay dưới ví voucher + lịch sử điểm (đã đăng nhập) /
// bảng các loại thẻ (vãng lai); tiêu đề kiểu mục của Ưu đãi (sec-head, hoa của demo). Bấm Nạp → `moNapGoi` (chưa đăng nhập: App đưa qua Đăng nhập rồi về đúng gói).
export default function UuDai({ dangNhap, menu, chonMon, moTaiKhoan, moHang, moNhapMa, moQR, moGioVang, moDangNhap, moHoSo, moVi, moNap, moNapGoi, moDoiQua, dungVoucher, maNoiBat, dungMaSanSale, dsCombo = [], moCombo }) {
  const daiTrongDai = dangNhap && ndHien('hien.ud.dai');
  return (
    <Man id="rewards">
      <div className="topbar"><div><Chu k={dangNhap ? 'ud.tieuDeToi' : 'ud.tieuDe'} as="h1" /></div>{!daiTrongDai && <NutQR moQR={moQR} />}</div>
      <div className="ud-tren">
        {dangNhap
          ? <DaiHang moTaiKhoan={moTaiKhoan} moHang={moHang} moQR={moQR} moKho={cuonToi(VE_VOUCHER)} moLichSu={cuonToi(VE_LICH_SU)} moVi={moVi} moNap={moNap} moDoiQua={moDoiQua} />
          : <div className="top-row mot"><TheMoi chu={{ tieuDe: nd('ud.moi.t'), phu: nd('ud.moi.p'), nut: nd('ud.moi.nut') }} khoa={{ tieuDe: 'ud.moi.t', phu: 'ud.moi.p', nut: 'ud.moi.nut', anh: 'ud.moi.anh' }} anh={ndAnh('ud.moi.anh')} moDangNhap={moDangNhap} /></div>}
        <BannerGioVang mo={moGioVang} />
      </div>
      {ndHien('hien.ud.combo') && <KhoiCombo dsCombo={dsCombo} ds={menu} mo={moCombo} dau={<div className="sec-head"><Chu k="ud.cb.tieuDe" as="h2" /></div>} />}{/* KH-COMBO-1 (chủ quán 28.12, câu 3A): chạm là vào thẳng combo */}
      <KhoiUuDaiMoi menu={menu} chonMon={chonMon} />
      <div className="ud-hai-cot">
        <div className="ud-cot">
          <KhoiChuongTrinh dangNhap={dangNhap} moHoSo={moHoSo} />
          {ndHien('hien.uudai.sanSale') && <KhoiSanSale noiBat={maNoiBat} dungMa={dungMaSanSale} />}
          {dangNhap && <UuDaiNhapMa moNhapMa={moNhapMa} />}
        </div>
        <div className="ud-cot">
          {dangNhap ? <UuDaiVoucherDiem dungVoucher={dungVoucher} /> : <BangLoaiThe moHang={moHang} />}
          <KhoiGoiNap bat={ndHien('hien.ud.nap')} moNapGoi={moNapGoi} tieuDe={<div className="sec-head"><Chu k="ud.nap.tieuDe" as="h2" /></div>} />
        </div>
      </div>
    </Man>
  );
}
