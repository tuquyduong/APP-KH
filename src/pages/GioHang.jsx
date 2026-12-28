import { Fragment, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import '../giaoDien/gio_xoa.css';
import '../giaoDien/voucher.css';
import { dinhDangGia, dinhDangSo } from '../dinhDang.js';
import { bieuTuongMon, toppingCua } from '../menuLoc.js';
import { giaHinhDungCombo } from '../combo.js';
import { HinhCombo, MonTrongCombo, monCuaChon, monTuThanhPhan } from '../components/ComboO.jsx';
import { laCombo, boTopping, boToppingKhongCon, chenDong, demMon, doiSoLuong, duocThanhToan, giaHinhDung, hangTopCua, khoaDong, trangThaiDong, xoaDong } from '../gio.js';
import { dungBaoGia } from '../dungDatDon.js';
import { laGiamPhiGiao, laLoiCombo, tenGiam } from '../datDon.js';
import { coMa, laShip, trangThaiVoucher, xetVoucher } from '../voucherGio.js';
import { dungGia } from '../heThong.js';
import { tenTheoCo, gvThangDot } from '../giaHang.js';
import Man from '../components/Man.jsx';
import Chu from '../components/Chu.jsx';
import { nd, ndPhan, ndDau, ndHien } from '../noiDung/nd.js';
import { AnhMon } from '../components/MonO.jsx';
import { DongTopping } from '../components/HoaDonKhach.jsx';
import { Ico, IcoVe, En } from '../components/BieuTuong.jsx';
import { MA_TOI_DA } from '../maSanSale.js'; // ô mã giảm nhận đủ mã dài nhất (mã săn sale ≤ 64 — KH-SAN-SALE soát vòng 1)

// Giỏ hàng theo demo (cart). Khách chưa đăng nhập vẫn thêm / xem giỏ; "Tiếp tục" → Thanh toán (cần đăng nhập, App tự đưa qua /dangnhap?tiep=).
// Mã giảm: POS áp (dòng giảm loai "ma_giam") → nút "✓ Đã áp dụng" như demo; không áp → hiện `ma_giam_loi.error` dưới ô mã.
// App KHÔNG tính tiền: giá trên dòng = giá một ly (như Menu) × số lượng, chỉ để hình dung; tạm tính / giảm / phí / tổng CHỈ từ báo giá POS.
// Voucher (KH-VC-2, Màn 7): App gửi MỘT mảng `vouchers` (App.jsx tính bằng dsGui) — ô tích CHỈ khi POS tính; POS không tính → câu POS màu đỏ; khách bỏ tay → không tích.
// v51 (KH-VOUCHER-3): POS trả `vouchers_xet` → voucher `dung_duoc: false` MỜ, không chạm được, `ly_do` của POS ngay dưới (thay câu đỏ / nhãn ship); POS cũ → như trên.

// Một dòng giảm (tên theo `loai`, số của POS). "Mã Ahamove" gắn data-nd để sửa chữ ở /admin (KH-GIAO-2).
function DongGiam({ g, hang }) {
  return <div className="summary-row discount"><span {...(g.loai === 'ma_ahamove' ? ndDau('giam.maAhamove') : {})}>{tenGiam(g, hang)}</span><span>−{dinhDangGia(g.soTien)}</span></div>;
}

/**
 * Bảng tiền (demo cartSum / bảng ở checkout): mọi số lấy nguyên từ báo giá POS; không hỏi được → một dòng chờ, không số. Đang tính lại (KH-NHANH-2 B1): còn
 * báo giá cũ của màn → hiện số cũ MỜ + vòng nhỏ trước Tổng (nút trả tiền vẫn theo báo giá mới); chưa từng có → "Đang tính tiền…". Lỗi → không số cũ.
 * Thứ tự (KH-GIAO-2): dòng giảm tiền món → Phí giao (gốc) → dòng trừ phí giao (Mã Ahamove, voucher ship) — đúng thứ tự mảng POS.
 */
// `phiChu` (KH-MUA-2): tên dòng phí giao của Thanh toán giao tận nơi ("Phí giao Ahamove (3,2 km)"); không có → mục chung gio.phiGiao.
// `hienQua` (KH-VI-2b): chỉ Thanh toán truyền, khi khách trả bằng tài khoản → thêm dòng THÔNG TIN "Trong đó trả bằng Quà chào mừng X" (X = số POS báo `quaDung`) NGAY DƯỚI Tổng cộng, không dấu −, không lớp discount (quà là MỘT PHẦN tiền trả bằng tài khoản, không phải khoản giảm — phiếu bản 4). App không trừ, tổng giữ nguyên.
export function BangTien({ bg, loi, bgCu, dangTinh, tenMon, phiChu, hienQua }) {
  const { hangToi } = dungGia();
  const cu = dangTinh && !bg && !loi ? bgCu : null;
  if (cu) bg = cu;
  return (
    <div className={`card bang-tien${cu ? ' cho-mo' : ''}`} aria-busy={dangTinh || undefined}>
      {loi && <div className="nt-state" role="alert"><Ico ten="warning" s={16} /><div>{loi}</div></div>}
      {bg ? (
        <>
          {tenMon && bg.dong.some((d) => d.topping.length || d.thanhPhan) && bg.dong.map((d, i) => (
            <Fragment key={i}><div className="summary-row" {...ndDau('gio.tien')}><span>{`${d.ten || tenMon(d.ma, d.co)} ×${d.soLuong}`}</span><span>{dinhDangGia(d.thanhTien)}</span></div>{d.thanhPhan ? <MonTrongCombo ds={monTuThanhPhan(d.thanhPhan)} /> : <DongTopping ds={d.topping} />}</Fragment>
          ))}
          {bg.tamTinh !== null && <div className="summary-row"><Chu k="gio.tienHang" /><span {...ndDau('gio.tien')}>{dinhDangGia(bg.tamTinh)}</span></div>}
          {bg.giam.filter((g) => !laGiamPhiGiao(g)).map((g, i) => <DongGiam key={i} g={g} hang={hangToi && hangToi.ten} />)}
          {bg.phiGiao > 0 && <div className="summary-row">{phiChu ? <span {...ndDau('gh.tien.phi')}>{phiChu}</span> : <Chu k="gio.phiGiao" />}<span {...ndDau('gio.tien')}>{dinhDangGia(bg.phiGiao)}</span></div>}
          {bg.giam.filter(laGiamPhiGiao).map((g, i) => <DongGiam key={`p${i}`} g={g} hang={hangToi && hangToi.ten} />)}
          <div className="summary-row total"><Chu k="gio.tong" /><span>{cu && <span className="cho-xoay" aria-hidden="true" />}<span {...ndDau('gio.tien')}>{dinhDangGia(bg.tong)}</span></span></div>
          {hienQua && bg.quaDung > 0 && ndHien('hien.don.qua') && <div className="summary-row"><Chu k="tt.qua.tra" /><span {...ndDau('gio.tien')}>{dinhDangGia(bg.quaDung)}</span></div>}
          {bg.diemDuKien > 0 && !(hienQua && bg.quaDung > 0) && ndHien('hien.gio.diemDuKien') && <div className="summary-row diem-du-kien" {...ndDau('gio.diemDuKien')}><span>{ndPhan('gio.diemDuKien', { so: <b key="so">{dinhDangSo(bg.diemDuKien)}</b> })}</span></div>}{/* v64: số POS báo lần báo giá mới nhất; POS tính khi KHÔNG trả bằng quà chào mừng → đang trả một phần bằng quà thì ẩn (số không đúng) */}
        </>
      ) : dangTinh ? <div className="summary-row"><span className="cho-tinh"><span className="cho-xoay" aria-hidden="true" /><Chu k="gio.dangTinh" /></span></div>
        : <div className="summary-row"><Chu k="gio.chuaTong" /></div>}
    </div>
  );
}

const GIAY_HOAN_TAC = 5000; // thông báo "Đã xoá … · Hoàn tác" hiện ngần này mili-giây

/** Thông báo nổi có nút (khuôn `.toast` của demo, như Thongbao.jsx). `daXoa` rỗng = không hiện. */
function ThongBaoXoa({ daXoa, hoanTac, het }) {
  useEffect(() => {
    if (!daXoa) return undefined;
    const h = setTimeout(het, GIAY_HOAN_TAC);
    return () => clearTimeout(h);
  }, [daXoa]);
  if (!daXoa || typeof document === 'undefined') return null;
  return createPortal(
    <div className="toast show wrap co-nut" role="status" {...ndDau('gio.daXoa')}>{ndPhan('gio.daXoa', { ten: daXoa.ten })}<button type="button" onClick={hoanTac} {...ndDau('gio.hoanTac')}>{nd('gio.hoanTac')}</button></div>,
    document.querySelector('.phone') || document.body,
  );
}

// Topping trên dòng giỏ (Câu 4a): MỘT dòng chữ "+ Táo đỏ ×2 · Kỳ tử ×1"; topping hết (con_hang false trên /menu, hoặc POS vừa báo HET_HANG đúng mã topping) → dòng đỏ
// "Hết …" + nút "Bỏ topping này". Mã POS vừa báo (`maLoi`) là của món → đánh dấu DÒNG; nằm trong topping của dòng → đánh dấu TOPPING (thư POS 28.11: mã không trùng).
function DongGio({ dong, i, gio, ds, doi, monLoi, xoa, chonLaiCo }) {
  const { tt, maGv, hangToi } = dungGia();
  const { mon, topHet, monHet: het, coHet } = trangThaiDong(dong, ds);
  const dangGv = !!mon && !!tt && tt.pha === 'dang' && maGv.has(mon.ma); // /gio-vang đang chạy cho món — giá theo giaMotLy (uu_dai v54 của khách; POS cũ: giá gốc)
  const gia = mon && !coHet ? giaHinhDung(mon, hangToi, dong.so_luong, dong.topping, hangTopCua(tt, maGv, hangToi), dong.co, dangGv) : null; // null (cỡ ≠ Thường trong Giờ vàng / đợt mà POS không có số đúng) → ẩn
  const coMenu = ds.length > 0; // chưa có menu (đang tải / POS đòi đăng nhập) → chưa biết món còn bán không: không cảnh báo, không giá
  const tops = toppingCua(mon);
  const tenTop = (t) => (tops.find((x) => x.ma === t.ma) || {}).ten;
  const dsTop = (dong.topping || []).filter(tenTop);
  const hetTop = dsTop.filter((t) => (monLoi && monLoi.ma === t.ma) || topHet.some((x) => x.ma === t.ma));
  const loiPos = monLoi && monLoi.ma === dong.ma ? monLoi.chu : '';
  const monHet = coMenu && het; // lời cảnh báo của MÓN theo chính món (trangThaiDong.monHet) — topping hết / mất không làm món "Hết hàng"
  const canhBao = loiPos || (monHet ? (mon ? nd('gio.hetHang') : nd('gio.khongCon')) : ''); // loiPos: POS vừa báo HET_HANG / MON_KHONG_BAN cho mã món này
  return (
    <div className={`cart-item${coMenu && !het && coHet ? ' co-het' : ''}`}>
      <button type="button" className="cart-xoa" aria-label={nd('gio.xoaAria')} {...ndDau('gio.xoaAria')} onClick={() => xoa(i)}><Ico ten="close" s={14} /></button>
      <div className="cart-thumb" style={mon ? { background: bieuTuongMon(mon).bg } : undefined}>{mon ? <AnhMon mon={mon} s={40} phu /> : <Ico ten="package" s={28} />}</div>
      <div className="cart-info">
        <div className="cart-name" {...ndDau(mon ? (dong.co && !coHet ? 'gio.co.ten' : 'gio.mon') : coMenu ? 'gio.ngungBan' : 'gio.mon')}>{mon ? tenTheoCo(mon, dong.co) : coMenu ? nd('gio.ngungBan') : dong.ma}</div>
        {coMenu && !het && coHet && <div className="cart-opt"><b {...ndDau('gio.co.het')}>{nd('gio.co.het')}</b><button type="button" className="top-bo" onClick={() => chonLaiCo(i)} {...ndDau('gio.co.lai')}>{nd('gio.co.lai')}</button></div>}
        {dsTop.length > 0 && <div className="cart-opt" {...ndDau('gio.top')}>{nd('gio.top', { ds: dsTop.map((t) => `${tenTop(t)} ×${t.so_phan}`).join(' · ') })}</div>}
        {hetTop.map((t) => <div className="cart-opt" key={t.ma}><b {...ndDau('gio.top.het')}>{nd('gio.top.het', { ten: tenTop(t) })}</b><button type="button" className="top-bo" onClick={() => doi(boTopping(gio, i, t.ma))} {...ndDau('gio.top.bo')}>{nd('gio.top.bo')}</button></div>)}
        {(canhBao || dong.ghi_chu) && <div className="cart-opt">{canhBao && <b {...(loiPos ? {} : ndDau(mon ? 'gio.hetHang' : 'gio.khongCon'))}>{canhBao}</b>}{canhBao && dong.ghi_chu && ' · '}{dong.ghi_chu && `“${dong.ghi_chu}”`}</div>}
        {gia !== null && <div className="cart-price" {...ndDau('gio.mon')}>{dinhDangGia(gia)}{dangGv && (!mon.dot || gvThangDot(mon)) && <span className="gio-gv" {...ndDau('gio.gvNhan')}><IcoVe ten="bolt" s={10} /> {nd('gio.gvNhan')}</span>}</div>}{/* luật chủ quán 20.12: Menu hiện giá thường, giỏ là chỗ POS giảm Giờ vàng → nhãn cho khách hiểu (món có đợt: chỉ khi Giờ vàng thắng đợt — gvThangDot) */}
      </div>
      <div className="qty-ctrl">
        <button type="button" aria-label={nd('khung.bot')} onClick={() => doi(doiSoLuong(gio, i, dong.so_luong - 1))}>−</button>
        <span>{dong.so_luong}</span>
        <button type="button" aria-label={nd('khung.them')} onClick={() => doi(doiSoLuong(gio, i, dong.so_luong + 1))}>+</button>
      </div>
    </div>
  );
}

/**
 * Dòng combo trong giỏ (KH-COMBO-1): tên, từng món một dòng (tiền chênh bên phải, topping thụt vào), "Sửa món", số lượng. Quán đổi món / món đã chọn vừa hết →
 * dòng đỏ + "Sửa món" (App KHÔNG tự đổi món). Mã POS vừa báo (`monLoi.ma`) là của MÓN bên trong hoặc topping.
 */
function DongGioCombo({ dong, i, gio, ds, dsCombo, doi, monLoi, xoa, suaCombo }) {
  const { tt, maGv, hangToi } = dungGia();
  const { combo, luaChon, chonLai, topHet, monHet } = trangThaiDong(dong, ds, null, null, null, dsCombo);
  const coMenu = ds.length > 0;
  const gia = combo ? giaHinhDungCombo(combo, hangToi, luaChon, dong.chon, ds, dong.so_luong, hangTopCua(tt, maGv, hangToi)) : null;
  const tops = dong.chon.map((x) => toppingCua(ds.find((m) => m.ma === x.ma)));
  const top = (x, j) => (x.topping || []).map((t) => ({ ...t, ten: (tops[j].find((y) => y.ma === t.ma) || {}).ten })).filter((t) => t.ten);
  const hetTop = coMenu ? [...new Map([...topHet, ...tops.flat().filter((t) => monLoi && t.ma === monLoi.ma && dong.chon.some((x) => (x.topping || []).some((y) => y.ma === t.ma)))].map((t) => [t.ma, t])).values()] : [];
  const loiMon = monLoi && luaChon.find((x) => x && x.ma === monLoi.ma); // POS vừa báo món này hết / ngừng bán
  const kLoiMon = loiMon && combo.o[luaChon.indexOf(loiMon)].ds.length === 1 ? 'cb.gio.monHetCoDinh' : 'cb.gio.monHet'; // ô chỉ có một món: không mời "Sửa món" (không có gì để đổi)
  const canhBao = !coMenu ? '' : monHet ? (combo ? 'gio.hetHang' : 'gio.khongCon') : chonLai ? 'cb.gio.doiMon' : '';
  return (
    <div className={`cart-item cb-gio${canhBao ? ' co-het' : ''}`}>
      <button type="button" className="cart-xoa" aria-label={nd('gio.xoaAria')} {...ndDau('gio.xoaAria')} onClick={() => xoa(i)}><Ico ten="close" s={14} /></button>
      <div className="cb-gio-dau">
        {combo && <HinhCombo combo={combo} dsMon={monCuaChon(luaChon, ds)} />}
        <div><div className="cart-name" {...ndDau(combo ? 'cb.pos' : 'gio.ngungBan')}>{combo ? combo.ten : coMenu ? nd('gio.ngungBan') : dong.ma}</div><Chu k="cb.gio.soMon" as="small" className="cb-gio-phu" bien={{ so: dong.chon.length }} /></div>
      </div>
      {canhBao && <div className="cart-opt"><b {...ndDau(canhBao)}>{nd(canhBao)}</b></div>}
      {loiMon && !canhBao && <div className="cart-opt"><b {...ndDau(kLoiMon)}>{nd(kLoiMon, { ten: loiMon.ten })}</b></div>}
      {hetTop.map((t) => <div className="cart-opt" key={t.ma}><b {...ndDau('gio.top.het')}>{nd('gio.top.het', { ten: t.ten })}</b><button type="button" className="top-bo" onClick={() => doi(boTopping(gio, i, t.ma))} {...ndDau('gio.top.bo')}>{nd('gio.top.bo')}</button></div>)}
      {combo && <MonTrongCombo ds={luaChon.map((x, j) => x && { ten: x.ten, chenh: x.chenh, top: top(dong.chon[j], j) }).filter(Boolean)} />}
      {dong.ghi_chu && <div className="cart-opt">{`“${dong.ghi_chu}”`}</div>}
      <div className="cb-gio-chan">
        {gia !== null && <div className="cart-price" {...ndDau('cb.pos')}>{dinhDangGia(gia)}</div>}
        {combo && !combo.het && <Chu k="cb.gio.sua" as="button" type="button" className="cb-gio-sua" onClick={() => suaCombo(combo, dong)} />}
        <div className="qty-ctrl">
          <button type="button" aria-label={nd('khung.bot')} onClick={() => doi(doiSoLuong(gio, i, dong.so_luong - 1))}>−</button>
          <span>{dong.so_luong}</span>
          <button type="button" aria-label={nd('khung.them')} onClick={() => doi(doiSoLuong(gio, i, dong.so_luong + 1))}>+</button>
        </div>
      </div>
    </div>
  );
}

/**
 * Mục "Voucher của bạn" (Màn 7): mỗi voucher của ví một ô chạm. Ô tích CHỈ theo báo giá POS (`bg` — khi đang chờ báo giá mới, GioHang đưa báo giá CUỐI để không
 * nhấp nháy; báo giá lỗi / không hỏi → không ô nào tích). App không tích trước khi POS trả lời. Voucher ship → mờ, không chạm. Ví chưa tải / trống → không có mục.
 */
function VoucherGio({ vi, bg, boTay, cham, maGiam }) {
  if (!vi || !vi.length) return null;
  // Các mã ĐANG tích (POS tính, khách chưa bỏ) — khách bỏ một mã thì giữ đúng các mã này, thôi tự lấp chỗ (KH-VOUCHER-3, chamVoucher)
  const dangTich = vi.filter((v) => !laShip(v) && !coMa(boTay, v.code) && trangThaiVoucher(v.code, bg, maGiam) === 'dung' && !coMa([maGiam], v.code)).map((v) => v.code);
  return (
    <>
      <div className="sec-head"><Chu k="gio.vc.tieuDe" as="h2" /><Chu k="gio.vc.phai" className="vc-dau-phai" /></div>
      {vi.map((v) => {
        const ship = laShip(v), bo = coMa(boTay, v.code), tt = trangThaiVoucher(v.code, bg, maGiam);
        const xet = xetVoucher(bg, v.code); // v51: POS xét voucher trên giỏ này (POS cũ → null, giữ cách cũ)
        const khongDung = !!xet && xet.dungDuoc === false && tt !== 'dung'; // MỜ, không chạm, lý do POS ngay dưới (VOUCHER-3); POS ĐÃ tính giảm (vd mã ở ô mã) → số POS thắng lời xét
        const tich = !ship && !bo && !khongDung && tt === 'dung';
        const theoMa = tich && coMa([maGiam], v.code); // mã đang áp bằng ô mã: gỡ ở ô mã, không chạm ở đây
        const loi = !ship && !bo && !tich && !khongDung && tt.loi;
        const lyDo = khongDung && (xet.lyDo || (tt && tt.loi) || ''); // POS không gửi ly_do → lời voucher_loi (như Thanh toán)
        return (
          <button type="button" key={v.id ?? v.code} className={`vc-chon${tich ? ' vc-co' : ''}${ship || khongDung ? ' vc-tat' : ''}`} aria-pressed={tich} disabled={ship || theoMa || khongDung} onClick={() => cham(v.code, tich, dangTich)}>
            <span className="vc-o">{tich && <Ico ten="check" s={14} />}</span>
            <span className="vc-than">
              <span className="vc-t" {...ndDau(v.mo_ta || v.reward_name ? 'gio.vc.moTa' : 'ud.voucher.tenChung')}>{v.mo_ta || v.reward_name || nd('ud.voucher.tenChung')}</span>
              <span className="vc-ma" {...ndDau('gio.vc.moTa')}>{v.code}</span>
              {ship && !lyDo && <span className="vc-sap" {...ndDau('gio.vc.ship')}>{nd('gio.vc.ship')}</span>}
              {lyDo && <span className="vc-ly" {...ndDau('gio.vc.lyDo')}>{lyDo}</span>}
              {loi && <span className="vc-loi" {...ndDau('gio.vc.loi')}>{loi}</span>}
            </span>
          </button>
        );
      })}
    </>
  );
}

export default function GioHang({ gio, ds, doi, dangNhap, maGiam, datMaGiam, tiepTuc, moMenu, monLoi, vi, vouchers, boTay, chamVc, taiLaiMenu, chonMon, dsCombo = [], suaCombo }) {
  const [o, datO] = useState(maGiam);
  const [daXoa, datDaXoa] = useState(null); // { dong, vitri, ten } của món vừa xoá — để Hoàn tác
  const coMenu = ds.length > 0;
  const tenDong = (d) => { if (laCombo(d)) { const c = dsCombo.find((x) => x.ma === d.ma); return c ? c.ten : nd('gio.monChung'); } const m = trangThaiDong(d, ds).mon; return m ? tenTheoCo(m, d.co) : nd('gio.monChung'); };
  // v55 cỡ không còn bán: "Chọn lại cỡ" CHỈ mở Trang món của món đó — dòng cũ GIỮ nguyên trong giỏ (mờ + cảnh báo, giữ số lượng / topping / ghi chú), khách tự xoá bằng ✕;
  // nút đi tiếp khoá tới khi dòng đó được xoá (trangThaiDong.coHet). App KHÔNG tự đổi sang cỡ khác, không tự xoá.
  const chonLaiCo = (i) => { const m = trangThaiDong(gio[i], ds).mon; if (m) chonMon(m); };
  // Topping quán không còn bán (mã không còn trong topping của món): bỏ khỏi giỏ một lần khi có menu, kèm chữ nhắc (C4).
  const [daBoTop, datDaBoTop] = useState(false);
  useEffect(() => {
    if (!coMenu) return;
    const { gio: g, bo } = boToppingKhongCon(gio, ds);
    if (bo) { doi(g); datDaBoTop(true); }
  }, [gio, ds]);
  const xoaMon = (i) => { const d = gio[i]; datDaXoa({ dong: d, vitri: i, ten: tenDong(d) }); doi(xoaDong(gio, i)); };
  const hoanTac = () => { doi(chenDong(gio, daXoa.dong, daXoa.vitri)); datDaXoa(null); };
  const topLoi = !!monLoi && gio.some((d) => (laCombo(d) ? d.chon.some((x) => x.ma === monLoi.ma || (x.topping || []).some((t) => t.ma === monLoi.ma)) : (d.topping || []).some((t) => t.ma === monLoi.ma))); // POS vừa báo HET_HANG mã topping: còn dòng mang nó → chưa đi tiếp (C4)
  const coMo = (coMenu ? duocThanhToan(gio, ds, null, null, null, dsCombo) : gio.length > 0) && !topLoi; // chưa có menu: vẫn cho đi tiếp (đăng nhập), Thanh toán kiểm lại khi có menu
  const hoi = dangNhap && coMenu && coMo; // có hỏi POS báo giá không
  const { bg, bgCu, dangTinh, loi, loiMa } = dungBaoGia(gio, { maGiam, vouchers }, hoi);
  useEffect(() => { if (loiMa === 'CO_KHONG_BAN' || laLoiCombo(loiMa)) taiLaiMenu(); }, [loiMa]); // v55: quán vừa ẩn cỡ → lấy lại /menu, dòng cỡ đó hiện "chọn lại cỡ"
  const coThe = coMo && !dangTinh; // đang tính lại: nút đi tiếp KHOÁ, số trên nút chỉ theo báo giá mới (KH-NHANH-2 B2)
  const bgVc = bg || (hoi && !loi ? bgCu : null); // ô voucher: báo giá POS; ĐANG chờ báo giá mới → báo giá cuối; lỗi / không hỏi → không tích
  const daApMa = !!maGiam && o.trim() === maGiam && !!bg && bg.giam.some((g) => g.loai === 'ma_giam');
  return (
    <Man id="cart">
      <div className="topbar"><div><Chu k="gio.tieuDe" as="h1" />{gio.length > 0 && <div className="sub" {...ndDau('gio.soMon')}>{ndPhan('gio.soMon', { so: demMon(gio) })}</div>}</div></div>
      {gio.length === 0 ? (
        <div className="empty-cart">
          <En ten="basket" s={84} />
          <Chu k="gio.rong.t" as="div" className="t" />
          <Chu k="gio.rong.s" as="div" className="s" />
          <button type="button" className="ghost-btn" onClick={moMenu} {...ndDau('gio.rong.nut')}>{nd('gio.rong.nut')}</button>
        </div>
      ) : (
        <>
          {daBoTop && <div className="nt-state" role="status"><Ico ten="warning" s={16} /><div {...ndDau('gio.top.boLa')}>{nd('gio.top.boLa')}</div></div>}
          {gio.map((d, i) => laCombo(d) ? <DongGioCombo key={khoaDong(d)} dong={d} i={i} gio={gio} ds={ds} dsCombo={dsCombo} doi={doi} monLoi={monLoi} xoa={xoaMon} suaCombo={suaCombo} /> : <DongGio key={khoaDong(d)} dong={d} i={i} gio={gio} ds={ds} doi={doi} monLoi={monLoi} xoa={xoaMon} chonLaiCo={chonLaiCo} />)}
          {dangNhap && <VoucherGio vi={vi} bg={bgVc} boTay={boTay} cham={chamVc} maGiam={maGiam} />}
          <div className="sec-head vc-dau-ma"><Chu k="gio.ma.tieuDe" as="h2" /><Chu k="gio.ma.mot" className="vc-dau-phai" /></div>
          <div className="promo-box">
            <input placeholder={nd('gio.ma.goiYKm')} aria-label={nd('gio.ma.aria')} {...ndDau('gio.ma.goiYKm')} maxLength={MA_TOI_DA} value={o} onChange={(e) => datO(e.target.value)} />
            <button type="button" onClick={() => datMaGiam(o.trim())} {...ndDau(daApMa ? 'gio.ma.daAp' : 'gio.ma.ap')}>{nd(daApMa ? 'gio.ma.daAp' : 'gio.ma.ap')}</button>
          </div>
          {bg && bg.maGiamLoi && <div className="nt-state" role="alert"><Ico ten="warning" s={16} /><div {...ndDau('gio.maLoi')}>{bg.maGiamLoi.error}</div></div>}
          <BangTien bg={bg} loi={loi} bgCu={bgCu} dangTinh={dangTinh} />
          <button type="button" className={`checkout-btn${coThe ? '' : ' btn-disabled'}`} aria-disabled={!coThe} onClick={coThe ? tiepTuc : undefined}>
            <span {...ndDau('gio.tiepTuc')}>{nd('gio.tiepTuc')}</span><span>{bg ? `${dinhDangGia(bg.tong)} →` : '→'}</span>
          </button>
        </>
      )}
      <ThongBaoXoa daXoa={daXoa} hoanTac={hoanTac} het={() => datDaXoa(null)} />
    </Man>
  );
}
