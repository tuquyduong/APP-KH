import { useRef, useState } from 'react';
import { dinhDangGia } from '../dinhDang.js';
import { monChoTrang, TOI_DA_PHAN_TRAN, toppingCua } from '../menuLoc.js';
import { dungGia } from '../heThong.js';
import { bacThang, giaChoKhach, giaToppingChoKhach } from '../giaHang.js';
import { GHI_CHU_TOI_DA, giaHinhDung, hangTopCua } from '../gio.js';
import { chonSan, giaHinhDungCombo, khoaChon } from '../combo.js';
import Man, { DauManCon, NutQR } from '../components/Man.jsx';
import TrangTai, { KhungLoi } from '../components/TrangTai.jsx';
import KhongTimThay from './KhongTimThay.jsx';
import Chu from '../components/Chu.jsx';
import ChonTopping from '../components/ChonTopping.jsx';
import { AnhTron, GiaLe, HinhCombo, monCuaChon } from '../components/ComboO.jsx';
import { BacGiaChiTiet } from '../components/GiaMon.jsx';
import { DongMinhHoa } from '../components/XemAnhMon.jsx';
import { Ico } from '../components/BieuTuong.jsx';
import { nd, ndDau } from '../noiDung/nd.js';

// Màn chọn món trong combo (/combo/<tên>, KH-COMBO-1 — chủ quán duyệt trang bấm thử 28.12): mỗi ô hiện SẴN mọi món đổi được, chạm là chọn; "+…đ" khi đổi thêm tiền;
// topping từng món như món lẻ; mua kèm; ghi chú; số lượng. Món hết hàng mờ, không chọn được. Lựa chọn nhớ theo MÃ (menu làm mới đổi thứ tự không nhảy món).
// `sua` = dòng giỏ đang sửa ({ so_luong, ghi_chu, chon[] }) | null. Số trên nút chỉ để hình dung, tiền thật do quầy báo ở Giỏ.
const POS = ndDau('cb.pos');

function OChon({ o, x, chon, mon, top, doiTop, giaTop, ds }) {
  const [mo, datMo] = useState(false);
  const mot = o.ds.length === 1;
  const nhom = useRef(null);
  /** Phím mũi tên trong nhóm chọn: sang món còn hàng kế tiếp (chuẩn radiogroup). */
  const phim = (e, c) => {
    const di = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (c.conHang) chon(c); return; }
    if (!di) return;
    e.preventDefault();
    const con = o.ds.filter((y) => y.conHang), moi = con[(con.indexOf(c) + di + con.length) % con.length];
    if (moi) { chon(moi); const el = nhom.current && nhom.current.children[o.ds.indexOf(moi)]; if (el) el.focus(); }
  };
  const tops = mon ? mon.tops : [];
  const toiDa = (mon && mon.toiDa) || TOI_DA_PHAN_TRAN;
  const so = tops.reduce((s, t) => s + (top[t.ma] || 0), 0), tien = tops.reduce((s, t) => s + (top[t.ma] || 0) * giaTop(t), 0);
  return (
    <div className="cb-o">
      <div className="cb-o-dau"><b {...POS}>{o.ten}</b>{mot ? <Chu k="cb.coDinh" as="small" /> : <Chu k="cb.chonMot" as="small" bien={{ so: o.ds.length }} />}</div>
      <div ref={nhom} role={mot ? undefined : 'radiogroup'} aria-label={mot ? undefined : o.ten}>
        {o.ds.map((c, j) => {
          const on = c === x, f = () => c.conHang && chon(c);
          return (
            <div key={khoaChon(c)} className={`cb-dong${on ? ' on' : ''}${c.conHang ? '' : ' tat'}${mot ? ' mot' : ''}`} {...(mot ? {} : { role: 'radio', 'aria-checked': on, 'aria-disabled': !c.conHang, tabIndex: on ? 0 : -1, onClick: f, onKeyDown: (e) => phim(e, c) })}>
              <AnhTron mon={ds.find((m) => m.ma === c.ma)} ten={c.ten} />
              <span className="cb-dong-ten"><b {...POS}>{c.ten}</b>{!c.conHang ? <Chu k="cb.monHet" as="small" /> : j === 0 && !mot && <Chu k="cb.sanCo" as="small" />}</span>
              {j > 0 && c.conHang && (c.chenh > 0 ? <span className="cb-chenh" {...POS}>+{dinhDangGia(c.chenh)}</span> : <Chu k="cb.mienPhi" className="cb-chenh mp" />)}
              {!mot && <span className="cb-ck" aria-hidden="true">{on && <Ico ten="check" s={14} />}</span>}
            </div>
          );
        })}
      </div>
      {tops.length > 0 && (
        <>
          <button type="button" className="cb-mo-top" aria-expanded={mo} onClick={() => datMo(!mo)}>
            <Chu k="cb.top" />{so > 0 ? <Chu k="cb.top.tong" className="p" bien={{ so, gia: dinhDangGia(tien) }} /> : <Chu k="cb.top.tuyChon" className="p" />}<i aria-hidden="true">{mo ? '▴' : '▾'}</i>
          </button>
          {mo && <ChonTopping tops={tops} chon={top} toiDa={toiDa} gia={giaTop} doiPhan={(ma, n) => doiTop({ ...top, [ma]: Math.max(0, Math.min(toiDa, n)) })} />}
        </>
      )}
    </div>
  );
}

function ChonCombo({ combo, dl, sua, lui, moQR, xong }) {
  const { tt, maGv, dsHang, hangToi } = dungGia();
  const ds = dl.data;
  const cu = (i) => (sua && sua.chon[i]) || null;
  const [chon, datChon] = useState(() => combo.o.map((o, i) => (cu(i) ? khoaChon(cu(i)) : '')));
  const [top, datTop] = useState(() => combo.o.map((_, i) => Object.fromEntries(((cu(i) || {}).topping || []).map((t) => [t.ma, t.so_phan]))));
  const [so, datSo] = useState(sua ? sua.so_luong : 1);
  const [ghiChu, datGhiChu] = useState(sua ? sua.ghi_chu : '');
  const [kem, datKem] = useState({}); // mã món mua kèm đã chọn
  const doiO = (ds0, i, v) => combo.o.map((_, j) => (j === i ? v : ds0[j]));
  // Lựa chọn thật của từng ô: món khách chọn còn bán → món đó; chưa chọn / vừa hết → món hiện sẵn.
  const lc = combo.o.map((o, i) => o.ds.find((x) => khoaChon(x) === chon[i] && x.conHang) || chonSan(o));
  const mon = lc.map((x) => monChoTrang(ds.find((m) => m.ma === x.ma) || null, dl));
  const hangTop = hangTopCua(tt, maGv, hangToi), giaTop = (t) => giaToppingChoKhach(t, hangTop(t.ma));
  const topCua = (i) => toppingCua(mon[i]).filter((t) => (top[i] || {})[t.ma] && t.con_hang !== false).map((t) => ({ ma: t.ma, so_phan: top[i][t.ma] })); // đổi món: chỉ giữ topping món mới cũng có
  const dong = lc.map((x, i) => ({ ma: x.ma, co: x.co, topping: topCua(i) }));
  const het = combo.het || lc.some((x) => !x.conHang);
  const gia = giaHinhDungCombo(combo, hangToi, lc, dong, ds, so, hangTop);
  const dsKem = sua ? [] : combo.muaKem.map((ma) => ds.find((m) => m.ma === ma)).filter((m) => m && m.con_hang !== false);
  const giaKem = (m) => giaHinhDung(m, hangToi, 1, [], hangTop, '', !!tt && tt.pha === 'dang' && maGv.has(m.ma));
  const kemChon = dsKem.filter((m) => kem[m.ma]);
  const tong = gia === null ? null : kemChon.reduce((s, m) => (s === null || giaKem(m) === null ? null : s + giaKem(m)), gia);
  const bac = combo.motGia ? null : bacThang(dsHang, combo, hangToi);
  const luuY = [combo.hanDen && ['cb.han', { ngay: `${combo.hanDen.slice(8)}/${combo.hanDen.slice(5, 7)}` }], [combo.choVoucher ? 'cb.voucherTien' : 'cb.khongVoucher'], !combo.tichDiem && ['cb.khongDiem']].filter(Boolean);
  return (
    <Man id="detail">
      <div className="topbar">
        <button type="button" className="back-btn" aria-label={nd('khung.quayLai')} onClick={lui}><Ico ten="back" s={18} /></button>
        <NutQR moQR={moQR} />
      </div>
      <div className="cb-cot-anh"><HinhCombo combo={combo} dsMon={monCuaChon(lc, ds)} lon /><DongMinhHoa lop="cb-minh-hoa" /></div>
      <div className="detail-name" {...POS}>{combo.ten}</div>
      {bac ? <BacGiaChiTiet bac={bac} /> : <div className="cb-mot-gia lon"><b {...POS}>{dinhDangGia(giaChoKhach(combo, hangToi))}</b>{combo.motGia && <Chu k="cb.motGia" as="small" />}</div>}
      {combo.giaLe !== null && <GiaLe gia={combo.giaLe} lop="lon" />}
      {combo.moTa && <div className="detail-desc" {...POS}>{combo.moTa}</div>}
      {combo.o.map((o, i) => (
        <OChon key={i} o={o} x={lc[i]} ds={ds} mon={mon[i]} top={Object.fromEntries(topCua(i).map((t) => [t.ma, t.so_phan]))} giaTop={giaTop} chon={(c) => datChon(doiO(chon, i, khoaChon(c)))} doiTop={(t) => datTop(doiO(top, i, t))} />
      ))}
      {dsKem.length > 0 && (
        <div className="cb-o">
          <div className="cb-o-dau"><Chu k="cb.kem" as="b" /><Chu k="cb.kem.phu" as="small" /></div>
          {dsKem.map((m) => {
            const on = !!kem[m.ma], f = () => datKem({ ...kem, [m.ma]: !on });
            return (
              <div key={m.ma} className={`cb-dong${on ? ' on' : ''}`} role="checkbox" aria-checked={on} tabIndex={0} onClick={f} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }}>
                <AnhTron mon={m} ten={m.ten} />
                <span className="cb-dong-ten"><b {...ndDau('menu.mon')}>{m.ten}</b></span>
                {giaKem(m) !== null && <span className="cb-chenh" {...ndDau('menu.mon')}>+{dinhDangGia(giaKem(m))}</span>}
                <span className="cb-ck vuong" aria-hidden="true">{on && <Ico ten="check" s={14} />}</span>
              </div>
            );
          })}
        </div>
      )}
      <Chu k="mon.ghiChu" as="div" className="opt-title" />
      <input className="note-in" placeholder={nd('cb.ghiChuGoiY')} aria-label={nd('mon.ghiChu')} {...ndDau('cb.ghiChuGoiY')} maxLength={GHI_CHU_TOI_DA} value={ghiChu} onChange={(e) => datGhiChu(e.target.value)} />
      <div className="cb-luu-y">{luuY.map(([k, bien]) => <Chu key={k} k={k} as="p" bien={bien} />)}</div>
      <div className="detail-qty-row">
        <Chu k="mon.soLuong" as="div" className="sl-chu" />
        <div className="qty-ctrl">
          <button type="button" aria-label={nd('khung.bot')} onClick={() => datSo(Math.max(1, so - 1))}>−</button><span>{so}</span><button type="button" aria-label={nd('khung.them')} onClick={() => datSo(Math.min(99, so + 1))}>+</button>
        </div>
      </div>
      <button type="button" className={`detail-addcart${het ? ' btn-disabled' : ''}`} aria-disabled={het} onClick={het ? undefined : () => xong({ so, ghiChu, chon: dong, kem: kemChon.map((m) => m.ma) })}>
        <span {...ndDau(het ? 'cb.nutHet' : sua ? 'cb.nutLuu' : 'mon.nutThem')}>{nd(het ? 'cb.nutHet' : sua ? 'cb.nutLuu' : 'mon.nutThem')}</span><span>{tong !== null ? `${dinhDangGia(tong)} →` : '→'}</span>
      </button>
    </Man>
  );
}

/** Mở bằng đường dẫn: chưa có menu → đang tải / lỗi như Trang món; combo không còn bán → "Không tìm thấy" + Xem Menu. */
export default function Combo({ combo, tai, sua, lui, moQR, moMenu, xong }) {
  if (combo) return <ChonCombo key={combo.ma} combo={combo} dl={tai.dl} sua={sua} lui={lui} moQR={moQR} xong={xong} />;
  if (tai.dangTai && (!tai.dl || tai.cu)) return <Man id="detail"><DauManCon tieuDe={nd('cb.tieuDe')} lui={lui} /><TrangTai tai={tai}>{() => null}</TrangTai></Man>;
  if (!tai.dl && tai.loi) return <Man id="detail"><DauManCon tieuDe={nd('cb.tieuDe')} lui={lui} /><KhungLoi loi={tai.loi} thuLai={() => tai.taiLai(true)} /></Man>;
  return <KhongTimThay loai="mon" chon={moMenu} />;
}
