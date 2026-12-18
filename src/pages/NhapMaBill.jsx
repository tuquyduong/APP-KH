import { useEffect, useState } from 'react';
import { nhapMaBill } from '../api.js';
import { nd, ndAnh, ndDau, ndHien } from '../noiDung/nd.js';
import { chuanHoaMa, docKetQua, maTho, nhomMa, soNguyen } from '../maBill.js';
import { dungCua, cuaDiem, cuaToi, cuaVoucher, lamMoi } from '../duLieuKhach.js';
import { dinhDangGia, dinhDangSo } from '../dinhDang.js';
import Man, { DauManCon } from '../components/Man.jsx';
import Chu from '../components/Chu.jsx';
import { Ico, Med } from '../components/BieuTuong.jsx';
import { bam } from '../components/bam.js';
import '../giaoDien/nhap_ma.css';

// Màn NHẬP MÃ HOÁ ĐƠN (KH-NHAP-MA — khung chuẩn chủ quán 16.12 17:41, thư POS THONG_BAO_POS_GUI_APPKH_16122026 mục 3).
// KH-NHAP-MA-2: cửa POST /nhap-ma-bill (LAM-TRON-1b) → { diem, he_so, ly_do_diem, tien_thua, so_du_vi, tong_diem, da_nhan_truoc }: điểm (× hệ số), tiền thừa vào ví,
// số dư ví, tổng điểm; `ly_do_diem.error` POS hiện dưới số điểm (cả khi ×1 thay ×k); gửi lại cùng mã → kết quả cũ + "Mã này bạn đã nhận rồi".
// 429 → đếm ngược `thu_lai_sau_giay`, KHOÁ nút tới hết (hợp đồng v61); POS thiếu trường → lời POS (không số bịa). App KHÔNG tính số nào — hiện nguyên số POS.
// Ô mã: chia nhóm 4 như in trên bill, dán được (maTho bỏ ký tự lạ), nút sáng khi đúng dạng (chuanHoaMa — một hàm với link QR). Lỗi POS hiện nguyên dưới ô, GIỮ mã;
// mất mạng (MANG_LOI) → câu riêng + nút "Thử lại" (gửi lại cùng mã). Thành công → thẻ ✓ "+N điểm" (diem_cong của POS) + điểm hiện có (đọc lại /diem).
// KH-BILL-MAU: dưới nút là khối "Mã nằm ở đâu?" + ảnh bill mẫu (nmb.anhBill, công tắc hien.nmb.anhBill) — chỉ ở trạng thái nhập, không ở thẻ kết quả.
// `maSan`: mã từ link QR bill CŨ (?ma=, in trước v61) — điền sẵn, KHÔNG tự gửi; thử một lần (khiThu) thì App thôi giữ mã.
export default function NhapMaBill({ maSan = '', khiThu, lui, moVi, veTrangChu }) {
  const [ma, datMa] = useState(maTho(maSan));
  const [dang, datDang] = useState(false);
  const [loi, datLoi] = useState(null); // { chu, khoa, mang }
  const [kq, datKq] = useState(null); // docKetQua(r) — mọi số đã kiểm kiểu
  const diem = dungCua(cuaDiem);
  const maGui = chuanHoaMa(maTho(ma));
  const [choDen, datChoDen] = useState(0); // 429: mốc đồng hồ máy được gửi lại (chỉ đếm giây — CLAUDE.md §6)
  const [, datNhip] = useState(0);
  useEffect(() => {
    if (!choDen) return undefined;
    const id = setInterval(() => { if (Date.now() >= choDen) datChoDen(0); datNhip((n) => n + 1); }, 1000);
    return () => clearInterval(id);
  }, [choDen]);
  const conGiay = choDen ? Math.max(0, Math.ceil((choDen - Date.now()) / 1000)) : 0;
  useEffect(() => { if (maSan) datMa(maTho(maSan)); }, [maSan]); // link QR cũ tới khi đang đứng ở màn này (App iPhone) → ô nhận mã mới

  async function gui() {
    if (!maGui || dang || conGiay > 0) return;
    if (khiThu) khiThu();
    datDang(true); datLoi(null);
    try {
      datKq(docKetQua(await nhapMaBill(maGui)));
      datMa('');
      lamMoi([cuaDiem, cuaVoucher, cuaToi]);
    } catch (e) {
      if (e && e.code === 'MANG_LOI') datLoi({ chu: nd('nmb.loiMang'), khoa: 'nmb.loiMang', mang: true });
      else if (e && e.status === 429 && soNguyen(e.duLieu && e.duLieu.thu_lai_sau_giay, 1)) datChoDen(Date.now() + e.duLieu.thu_lai_sau_giay * 1000);
      else datLoi({ chu: (e && e.message) || nd('loi.chung'), khoa: 'nm.loi' });
    } finally {
      datDang(false);
    }
  }

  if (kq) {
    const tong = kq.tong !== null ? kq.tong : diem.dl && Number.isFinite(diem.dl.points) ? diem.dl.points : null;
    return (
      <Man id="nhapma">
        <DauManCon tieuDe={nd('nmb.tieuDe')} lui={lui} />
        <div className="card nmb-ok" role="status">
          <div className="nmb-ok-ic"><Ico ten="check" s={30} /></div>
          <Chu k={kq.daNhan ? 'nmb.ok.daNhan' : 'nmb.ok.tieuDe'} as="div" className="nmb-ok-t" />
          {kq.diem ? <div className="nmb-ok-so" {...ndDau('nmb.ok.diem')}>{nd('nmb.ok.diem', { so: dinhDangSo(kq.diem) })}</div>
            : kq.lyDo ? <div className="nmb-ok-p" {...ndDau('nm.loi')}>{kq.lyDo}</div> : !kq.tienThua && <Chu k="nmb.ok.chung" as="div" className="nmb-ok-p" />}
          {kq.diem && kq.heSo && <div className="nmb-ok-p" {...ndDau('nmb.ok.heSo')}>{nd('nmb.ok.heSo', { he_so: String(kq.heSo).replace('.', ',') })}</div>}
          {kq.diem && kq.lyDo && <div className="nmb-ok-p" {...ndDau('nm.loi')}>{kq.lyDo}</div>}
          {kq.tienThua > 0 && <div className="nmb-ok-so" {...ndDau('nmb.ok.tienThua')}>{nd('nmb.ok.tienThua', { so: dinhDangGia(kq.tienThua) })}</div>}
          {kq.tienThua > 0 && kq.soDu !== null && <div className="nmb-ok-p" {...ndDau('nmb.ok.soDu')}>{nd('nmb.ok.soDu', { so: dinhDangGia(kq.soDu) })}</div>}
          {tong !== null && <div className="nmb-ok-p" {...ndDau('nmb.ok.tong')}>{nd('nmb.ok.tong', { so: dinhDangSo(tong) })}</div>}
        </div>
        <button type="button" className="checkout-btn nmb-nut" onClick={moVi} {...ndDau('nmb.ok.vi')}>{nd('nmb.ok.vi')}</button>
        <div className="nmb-hai">
          <button type="button" className="ghost-btn" onClick={veTrangChu} {...ndDau('nmb.ok.trangChu')}>{nd('nmb.ok.trangChu')}</button>
          <button type="button" className="ghost-btn" onClick={() => datKq(null)} {...ndDau('nmb.ok.khac')}>{nd('nmb.ok.khac')}</button>
        </div>
      </Man>
    );
  }

  return (
    <Man id="nhapma">
      <DauManCon tieuDe={nd('nmb.tieuDe')} lui={lui} />
      <Chu k="nmb.moTa" as="p" className="nmb-mo" />
      <label className="nmb-nhan" htmlFor="nmb-o" {...ndDau('nmb.nhan')}>{nd('nmb.nhan')}</label>
      <input id="nmb-o" className={`nmb-o${loi ? ' loi' : ''}`} value={nhomMa(ma)} onChange={(e) => { datMa(maTho(e.target.value)); if (loi && !loi.mang) datLoi(null); }}
        onKeyDown={(e) => { if (e.key === 'Enter') gui(); }} placeholder={nd('nmb.goiY')} inputMode="numeric" autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false}
        aria-invalid={loi ? 'true' : undefined} aria-describedby={loi ? 'nmb-loi' : undefined} {...ndDau('nmb.goiY')} />
      {loi && !conGiay && <div id="nmb-loi" className="nmb-loi" role="alert"><Ico ten="warning" s={16} /><span {...ndDau(loi.khoa)}>{loi.chu}</span></div>}
      {conGiay > 0 && <div id="nmb-loi" className="nmb-loi" role="alert"><Ico ten="warning" s={16} /><span {...ndDau('nmb.loiNhieuLan')}>{nd('nmb.loiNhieuLan', { giay: conGiay })}</span></div>}
      <button type="button" className="checkout-btn nmb-nut" disabled={!maGui || dang || conGiay > 0} aria-busy={dang || undefined} onClick={gui}
        {...ndDau(dang ? 'nmb.dangGui' : loi && loi.mang ? 'nmb.thuLai' : 'nmb.nut')}>
        {dang ? nd('nmb.dangGui') : loi && loi.mang ? nd('nmb.thuLai') : nd('nmb.nut')}
      </button>
      {ndHien('hien.nmb.anhBill') && (
        <div className="card nmb-bill">
          <Chu k="nmb.anhBill.t" as="div" className="nmb-bill-t" />
          <Chu k="nmb.anhBill.p" as="div" className="nmb-bill-p" />
          <img className="nmb-bill-anh" src={ndAnh('nmb.anhBill')} width="660" height="960" alt={nd('nmb.anhBill.p')} loading="lazy" decoding="async" {...ndDau('nmb.anhBill')} />
        </div>
      )}
    </Man>
  );
}

export { docKetQua } from '../maBill.js'; // hàm thuần ở maBill.js (bài thử nạp thẳng)

/** Hàng lối vào "Nhập mã hoá đơn" (Ví, Trang chủ) — khuôn hàng .menu-item.acc-it như "Thẻ quà tặng" ở Ví. */
export function HangNhapMa({ mo }) {
  return (
    <div className="menu-item acc-it nmb-vao" {...bam(mo)}>
      <div className="ic"><Med ten="ticket" s={44} /></div>
      <div className="t"><span {...ndDau('nmb.vao')}>{nd('nmb.vao')}</span><small {...ndDau('nmb.vao.phu')}>{nd('nmb.vao.phu')}</small></div>
      <div className="chev">›</div>
    </div>
  );
}
