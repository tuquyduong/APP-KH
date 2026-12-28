import { dinhDangGia } from '../dinhDang.js';
import { nd, ndDau } from '../noiDung/nd.js';
import { AnhMon } from './MonO.jsx';
import { Ico } from './BieuTuong.jsx';

/** Lưới chọn topping (demo .tgrid.pick / .tstep) — dùng chung Trang món và màn combo. `chon` = { mã: số phần } · `gia(t)` = giá một phần cho khách · `doiPhan(mã, n)`. */
export default function ChonTopping({ tops, chon, toiDa, gia, doiPhan }) {
  return (
    <div className="tgrid pick">
      {tops.map((t) => {
        const q = chon[t.ma] || 0, hetTop = t.con_hang === false;
        return (
          <div key={t.ma} className={`tcard${q ? ' on' : ''}${hetTop ? ' dis' : ''}`} role="button" aria-disabled={hetTop} aria-pressed={q > 0} onClick={q || hetTop ? undefined : () => doiPhan(t.ma, 1)}>
            {q ? <span className="tq">×{q}</span> : !hetTop && <span className="ck"><Ico ten="plus" s={11} /></span>}
            <AnhMon mon={{ ma: t.ma, ten: t.ten, nhom: 'topping', anh: t.anh }} s={40} lop="timg" />
            <b {...ndDau('menu.mon')}>{t.ten}</b>
            {q ? (
              <div className="tstep" onClick={(e) => e.stopPropagation()}>
                <button type="button" aria-label={nd('khung.bot')} onClick={() => doiPhan(t.ma, q - 1)}>−</button>
                <em {...ndDau('menu.mon')}>{dinhDangGia(gia(t) * q)}</em>
                <button type="button" aria-label={nd('khung.them')} disabled={q >= toiDa} onClick={() => doiPhan(t.ma, q + 1)}>+</button>
              </div>
            ) : hetTop ? <span {...ndDau('mon.top.het')}>{nd('mon.top.het')}</span> : <span {...ndDau('mon.top.gia')}>{nd('mon.top.gia', { gia: dinhDangGia(gia(t)) })}</span>}
          </div>
        );
      })}
    </div>
  );
}
