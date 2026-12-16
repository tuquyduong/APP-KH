import { useState } from 'react';
import { nhanDiem } from '../api.js';
import { nd, ndDau } from '../noiDung/nd.js';
import { chuanHoaMa, maTho, nhomMa } from '../maBill.js';
import { dungCua, cuaDiem, cuaToi, cuaVoucher, lamMoi } from '../duLieuKhach.js';
import { dinhDangSo } from '../dinhDang.js';
import Man, { DauManCon } from '../components/Man.jsx';
import Chu from '../components/Chu.jsx';
import { Ico, Med } from '../components/BieuTuong.jsx';
import { bam } from '../components/bam.js';
import '../giaoDien/nhap_ma.css';

// Màn NHẬP MÃ HOÁ ĐƠN (KH-NHAP-MA — khung chuẩn chủ quán 16.12 17:41, thư POS THONG_BAO_POS_GUI_APPKH_16122026 mục 3).
// Chạy trên cửa hiện có POST /nhan-diem (hợp đồng v57). Cửa mới /nhap-ma-bill + tiền thừa (LAM-TRON-1) chưa vào hợp đồng → chưa hiện dòng tiền thừa (không đoán trường).
// Ô mã: chia nhóm 4 như in trên bill, dán được (maTho bỏ ký tự lạ), nút sáng khi đúng dạng (chuanHoaMa — một hàm với link QR). Lỗi POS hiện nguyên dưới ô, GIỮ mã;
// mất mạng (MANG_LOI) → câu riêng + nút "Thử lại" (gửi lại cùng mã). Thành công → thẻ ✓ "+N điểm" (diem_cong của POS) + điểm hiện có (đọc lại /diem).
export default function NhapMaBill({ lui, moVi, veTrangChu }) {
  const [ma, datMa] = useState('');
  const [dang, datDang] = useState(false);
  const [loi, datLoi] = useState(null); // { chu, khoa, mang }
  const [kq, datKq] = useState(null); // { diem } — diem null = POS không báo số
  const diem = dungCua(cuaDiem);
  const maGui = chuanHoaMa(maTho(ma));

  async function gui() {
    if (!maGui || dang) return;
    datDang(true); datLoi(null);
    try {
      const r = await nhanDiem(maGui);
      datKq({ diem: r && Number.isInteger(r.diem_cong) && r.diem_cong > 0 ? r.diem_cong : null });
      datMa('');
      lamMoi([cuaDiem, cuaVoucher, cuaToi]);
    } catch (e) {
      datLoi(e && e.code === 'MANG_LOI' ? { chu: nd('nmb.loiMang'), khoa: 'nmb.loiMang', mang: true } : { chu: (e && e.message) || nd('loi.chung'), khoa: 'nm.loi' });
    } finally {
      datDang(false);
    }
  }

  if (kq) {
    const tong = diem.dl && Number.isFinite(diem.dl.points) ? diem.dl.points : null;
    return (
      <Man id="nhapma">
        <DauManCon tieuDe={nd('nmb.tieuDe')} lui={lui} />
        <div className="card nmb-ok" role="status">
          <div className="nmb-ok-ic"><Ico ten="check" s={30} /></div>
          <Chu k="nmb.ok.tieuDe" as="div" className="nmb-ok-t" />
          {kq.diem ? <div className="nmb-ok-so" {...ndDau('nmb.ok.diem')}>{nd('nmb.ok.diem', { so: dinhDangSo(kq.diem) })}</div>
            : <Chu k="nmb.ok.chung" as="div" className="nmb-ok-p" />}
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
        onKeyDown={(e) => { if (e.key === 'Enter') gui(); }} placeholder={nd('nmb.goiY')} inputMode="text" autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false}
        aria-invalid={loi ? 'true' : undefined} aria-describedby={loi ? 'nmb-loi' : undefined} {...ndDau('nmb.goiY')} />
      {loi && <div id="nmb-loi" className="nmb-loi" role="alert"><Ico ten="warning" s={16} /><span {...ndDau(loi.khoa)}>{loi.chu}</span></div>}
      <button type="button" className="checkout-btn nmb-nut" disabled={!maGui || dang} aria-busy={dang || undefined} onClick={gui}
        {...ndDau(dang ? 'nmb.dangGui' : loi && loi.mang ? 'nmb.thuLai' : 'nmb.nut')}>
        {dang ? nd('nmb.dangGui') : loi && loi.mang ? nd('nmb.thuLai') : nd('nmb.nut')}
      </button>
    </Man>
  );
}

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
