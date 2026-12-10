// Menu kiểu Highlands (KH-MENU-HL, chủ quán 09.12 + 10.12): nút chọn nhóm (ảnh + tên + ▾) mở tấm từ dưới lên — phần "Nhóm món" (lưới 3 cột ảnh tròn) và phần
// "Theo nhu cầu" (phương án C: gộp vào cùng tấm, không lẫn với nút chọn nhóm) — và thanh tìm (nút 🔍 ở đầu Menu) có gợi ý nhanh. Dữ liệu / lọc vẫn ở pages/Menu.jsx.
import { useEffect, useRef } from 'react';
import { nd, ndDau, ndDs } from '../noiDung/nd.js';
import { Ico, DenLong } from './BieuTuong.jsx';
import BangNoi from './BangNoi.jsx';
import Chu from './Chu.jsx';
import '../giaoDien/menu_hl.css';

/** Nút chọn nhóm (dính đầu màn khi cuộn). `o` = nhóm đang xem { ten, khoa?, gv? }; `Hinh` = ảnh / biểu tượng của nhóm (HinhO của Menu). */
export function NutChonNhomHL({ o, Hinh, mo }) {
  return (
    <div className="hl-dinh">
      <button type="button" className="hl-chon" onClick={mo} aria-label={nd('menu.hl.chon', { nhom: o.ten })} aria-haspopup="dialog">
        <span className="hl-chon-anh">{o.gv ? <DenLong s={34} /> : <Hinh o={o} s={34} />}</span>
        <span className="hl-chon-ten" {...ndDau(o.khoa || (o.gv ? 'menu.gv.ten' : 'menu.nhom'))}>{o.ten}</span>
        <span className="hl-mui" aria-hidden="true">▾</span>
      </button>
    </div>
  );
}

/** Tấm chọn: nhóm (kể cả Giờ vàng khi đang có) + nhu cầu do quán đặt ở POS (chạm nhu cầu → lọc trên Tất cả). */
export function TamChonNhomHL({ ds, dangChon, Hinh, chon, nhuCau, dsNhuCau, chonNhuCau, dong }) {
  return (
    <BangNoi tieuDe={nd('menu.hl.tam')} dong={dong}>
      <div className="hl-tam">
        {dsNhuCau.length > 0 && <Chu k="menu.hl.phanNhom" as="div" className="hl-phan" />}
        <div className="hl-luoi">
          {ds.map((o) => (
            <button key={o.id || 'tat-ca'} type="button" className={`hl-o${!nhuCau && dangChon === o.id ? ' on' : ''}`} onClick={() => { chon(o); dong(); }}>
              <span className="hl-o-anh">{o.gv ? <DenLong s={64} /> : <Hinh o={o} s={64} />}</span>
              <span {...ndDau(o.khoa || (o.gv ? 'menu.gv.ten' : 'menu.nhom'))}>{o.ten}</span>
            </button>
          ))}
        </div>
        {dsNhuCau.length > 0 && (
          <>
            <Chu k="menu.hl.phanNhuCau" as="div" className="hl-phan" />
            <div className="hl-nhu" {...ndDau('home.need')}>
              {dsNhuCau.map((n) => (
                <button key={n.ma} type="button" className={nhuCau === n.ma ? 'on' : ''} onClick={() => { chonNhuCau(n.ma); dong(); }}>
                  <Ico ten={n.bieuTuong} s={18} /><span>{n.ten}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </BangNoi>
  );
}

/** Thanh tìm (thay đầu màn khi bấm 🔍): ô tìm tự focus + "Huỷ"; ô trống thì hiện gợi ý nhanh (mục /admin menu.hl.goiY). */
export function ThanhTimHL({ tu, datTu, dong }) {
  const o = useRef(null);
  useEffect(() => { if (o.current) o.current.focus(); }, []);
  const goiY = ndDs('menu.hl.goiY').map((x) => (x && typeof x.chu === 'string' ? x.chu.trim() : '')).filter(Boolean);
  return (
    <div className="hl-tim">
      <div className="hl-tim-o">
        <div className="search-box"><Ico ten="search" s={16} />
          <input ref={o} type="text" enterKeyHint="search" aria-label={nd('menu.timAria')} placeholder={nd('menu.timGoiY')} {...ndDau('menu.timGoiY')} value={tu} onChange={(e) => datTu(e.target.value)} />
        </div>
        <button type="button" className="hl-huy" onClick={dong} {...ndDau('menu.hl.huy')}>{nd('menu.hl.huy')}</button>
      </div>
      {!tu.trim() && goiY.length > 0 && (
        <div className="hl-goiy">
          <Chu k="menu.hl.goiY.t" as="span" />
          {goiY.map((g) => <button key={g} type="button" onClick={() => datTu(g)} {...ndDau('menu.hl.goiY')}>{g}</button>)}
        </div>
      )}
    </div>
  );
}
