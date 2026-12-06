import { useEffect, useState } from 'react';
import { layTheDaMua, layTheQua } from '../api.js';
import { dungTai } from '../dungTai.js';
import { hienCua, taoCua } from '../duLieuKhach.js';
import { dungKho } from '../kho.js';
import { dinhDangGia, dinhDangNgay } from '../dinhDang.js';
import { chiaSeQua, docTheDaMua, linkNhanQua, maHienThe, menhGiaDs } from '../viTien.js';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import Chu from '../components/Chu.jsx';
import Man, { DauManCon } from '../components/Man.jsx';
import { KhungLoi } from '../components/TrangTai.jsx';
import { Med } from '../components/BieuTuong.jsx';
import NhapMaQua from '../components/NhapMaQua.jsx';
import '../giaoDien/the_qua.css';

// Thẻ quà tặng (KH-QUA-1) — chép demo #giftcard. Mệnh giá, số tiền, mã thẻ, trạng thái NGUYÊN POS (GET /gift-card, /gift-card/da-mua); App không tính khuyến mãi.
// POS CHƯA BẬT (GET /gift-card 404) → lối vào ở Ví + ô nhập mã ẩn, mở thẳng màn này thì về Ví, /nhanqua về Trang chủ.
// Danh sách đang bán rỗng / POS lỗi KHÔNG chặn phần của thẻ đã trả tiền (nhập mã, thẻ đã mua) — chỉ không có ô mệnh giá. Thông tin công khai: kho riêng, không xoá khi đăng xuất.
export const layMenhGia = () => layTheQua().catch((e) => { if (e.status === 404) return { menh_gia: [], chua_bat: true }; throw e; }); // chua_bat: dấu của App, không phải trường POS
export const cuaTheQua = taoCua(layMenhGia);
/** ds: mệnh giá đang bán (null = chưa biết). moNhan: hiện phần của thẻ đã trả tiền — POS đã trả lời mà không phải 404, hoặc POS lỗi (POST nhập mã tự báo). chuaBat: 404. */
export function dungMenhGia() {
  const s = hienCua(dungKho(cuaTheQua.kho));
  useEffect(() => { cuaTheQua.napNeuCu(); }, []);
  const chuaBat = !!(s.dl && s.dl.chua_bat);
  return { ...s, taiLai: cuaTheQua.lay, ds: s.dl ? menhGiaDs(s.dl) : null, chuaBat, moNhan: s.dl ? !chuaBat : !!s.loi };
}
const ngay = (s) => dinhDangNgay(String(s || '').slice(0, 10));
const pos = ndDau('gc.pos');

function TheDaMua() {
  const t = dungTai(layTheDaMua);
  const [chia, datChia] = useState(null); // { i, kq, chu } kết quả lần Chia sẻ gần nhất
  const ds = t.dl ? docTheDaMua(t.dl) : [];
  const chiaSe = async (x, i) => {
    const chu = nd('gc.chiaSe.chu', { menh: dinhDangGia(x.menhGia) }), url = linkNhanQua(x.ma);
    datChia({ i, kq: await chiaSeQua({ chu, url }), chu: `${chu} ${url}` });
  };
  return (
    <>
      <div className="sec-head" style={{ marginTop: 0 }}><Chu k="gc.daMua" as="h2" /></div>
      {t.dangTai && <div className="khung-tai" aria-busy="true" />}
      {t.loi && <KhungLoi loi={t.loi} thuLai={t.taiLai} />}
      {t.dl && !ds.length && <Chu k="gc.daMua.rong" as="div" className="empty-note" />}
      {ds.length > 0 && <Chu k="gc.daMua.giuKin" as="div" className="gc-giu-kin" />}
      {ds.map((x, i) => {
        const cho = x.trangThai === 'chua_nhap';
        return (
          <div key={`${i}|${x.ma}`}>
            <div className="giftcard-received">
              <div className="ic"><Med ten="gift" s={44} /></div>
              <div className="info">
                <div className="t" {...ndDau('gc.the.t')}>{nd('gc.the.t', { menh: dinhDangGia(x.menhGia) })}</div>
                <div className="gc-ma" {...pos}>{maHienThe(x.ma, x.trangThai)}</div>
                <div className="d">
                  <span {...ndDau('gc.the.mua')}>{nd('gc.the.mua', { ngay: ngay(x.muaLuc) })}</span>
                  {cho && x.hetHan && <span {...ndDau('gc.the.han')}>{' · '}{nd('gc.the.han', { ngay: ngay(x.hetHan) })}</span>}
                </div>
              </div>
              <div className="gc-ben">
                {x.trangThai && <Chu k={`gc.chip.${x.trangThai}`} className={`gc-chip${cho ? '' : ' xam'}`} />}
                {cho && <Chu k="gc.chiaSe" as="button" type="button" className="gc-chia" onClick={() => chiaSe(x, i)} />}
              </div>
            </div>
            {chia && chia.i === i && chia.kq === 'da_chep' && <Chu k="gc.chiaSe.daChep" as="div" className="gc-tb ok" />}
            {chia && chia.i === i && chia.kq === 'tu_chep' && (
              <>
                <Chu k="gc.chiaSe.tuChep" as="div" className="gc-tb" />
                <input className="gc-tu-chep" readOnly value={chia.chu} onFocus={(e) => e.target.select()} aria-label={nd('gc.chiaSe.tuChep')} />
              </>
            )}
          </div>
        );
      })}
    </>
  );
}

export default function TheQua({ dangNhap, lui, mua, veVi }) {
  const mg = dungMenhGia();
  useEffect(() => { if (mg.chuaBat) veVi(); }, [mg.chuaBat]);
  const [chon, datChon] = useState(null);
  const g = (mg.ds || []).find((x) => x.ma === chon) || null;
  return (
    <Man id="giftcard">
      <DauManCon tieuDe={nd('gc.tieuDe')} lui={lui} />
      <div className="giftcard-hero">
        <div className="ic"><Med ten="gift" s={44} /></div>
        <Chu k="gc.t" as="div" className="t" />
        <Chu k="gc.s" as="div" className="s" />
      </div>
      {mg.dangTai && <div className="khung-tai" aria-busy="true" />}
      {mg.loi && <KhungLoi loi={mg.loi} thuLai={mg.taiLai} />}
      {mg.ds && mg.ds.length > 0 && ndHien('hien.gc.mua') && (
        <>
          <div className="sec-head" style={{ marginTop: 0 }}><Chu k="gc.chon" as="h2" /></div>
          <div className="denom-grid" role="radiogroup" aria-label={nd('gc.chon')}>
            {mg.ds.map((x) => {
              const km = x.vao > x.tra;
              const kSo = km ? 'gc.menh.khuyenMai' : 'gc.menh.so';
              return (
                <button type="button" key={x.ma} className={`denom-opt${x.ma === chon ? ' active' : ''}`} role="radio" aria-checked={x.ma === chon} onClick={() => datChon(x.ma)}>
                  {km && <Chu k="gc.menh.km" className="pill gc-km" />}
                  <span className="gc-menh-ic"><Med ten="gift" s={28} /></span>
                  <span {...pos}>{x.ten}</span>
                  <small {...ndDau(kSo)}>{nd(kSo, { tra: dinhDangGia(x.tra), vao: dinhDangGia(x.vao) })}</small>
                </button>
              );
            })}
          </div>
          <button type="button" className={`gc-mua${g ? '' : ' btn-disabled'}`} aria-disabled={!g} onClick={() => { if (g) mua(g); }}>
            <span {...ndDau(g ? 'gc.mua' : 'gc.muaChon')}>{nd(g ? 'gc.mua' : 'gc.muaChon')}</span>
          </button>
        </>
      )}
      {dangNhap && mg.moNhan && ndHien('hien.gc.daMua') && <TheDaMua />}
    </Man>
  );
}

/** Màn /nhanqua — link người tặng gửi. Mã điền sẵn (bộ nhớ trang của App); khách BẤM "Nhận" mới gửi. POS chưa bật (404) → về Trang chủ. */
export function NhanQua({ dangNhap, maSan, lui, moDangNhap, khiXong, moVi, veTrangChu }) {
  const mg = dungMenhGia();
  useEffect(() => { if (mg.chuaBat) veTrangChu(); }, [mg.chuaBat]);
  const [xong, datXong] = useState(false);
  return (
    <Man id="nhanqua">
      <DauManCon tieuDe={nd('gc.nq.tieuDe')} lui={lui} />
      <div className="giftcard-hero">
        <div className="ic"><Med ten="gift" s={44} /></div>
        <Chu k="gc.nq.t" as="div" className="t" />
        <Chu k="gc.nq.s" as="div" className="s" />
      </div>
      <NhapMaQua dangNhap={dangNhap} maSan={maSan} moDangNhap={moDangNhap} khiXong={() => { datXong(true); khiXong(); }} />
      {xong && dangNhap && <Chu k="gc.nq.xemVi" as="button" type="button" className="gc-mua" onClick={moVi} />}
    </Man>
  );
}
