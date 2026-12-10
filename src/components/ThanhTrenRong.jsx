// Màn rộng ≥ 1024 px (KH-UI-4, mẫu thiet_ke/mau_man_to/): thanh trên cùng (logo + 5 mục của thanh tab + nút Mã thành viên). Chân trang: components/PhapLy.jsx (KH-PHAP-LY-1).
// Mang thuộc tính `hidden`: dưới 1024 px trình duyệt tự ẩn (không cần luật CSS ngoài @media); man_rong.css chỉ HIỆN nó ở ≥ 1024 px.
// Mục, biểu tượng, chữ, trạng thái đang chọn: chung với thanh tab dưới (CAC_TAB, tab.*).
import { nd, ndAnh, ndDau, ndHien } from '../noiDung/nd.js';
import { CAC_TAB } from './ThanhTab.jsx';
import Chu from './Chu.jsx';

export default function ThanhTrenRong({ tab, chon, soMon = 0, moQR }) {
  if (!ndHien('hien.mr.tren')) return null;
  return (
    <header className="mr-tren" hidden>
      <div className="mr-tr">
        <button type="button" className="mr-logo" aria-label={nd('brand.ten')} onClick={() => chon('trangchu')}><img src={ndAnh('home.logo')} alt="" {...ndDau('home.logo')} /></button>
        <nav aria-label={nd('tab.aria')}>
          {CAC_TAB.map(([ma, bt, mau]) => (
            <button key={ma} type="button" className={ma === tab ? 'on' : ''} style={{ '--c': mau }} aria-current={ma === tab ? 'page' : undefined} onClick={() => chon(ma)}>
              <svg className="med" width="22" height="22" viewBox="0 0 64 64" aria-hidden="true"><use href={`#${bt}`} /></svg>
              <Chu k={`tab.${ma}`} />
              {ma === 'giohang' && soMon > 0 && <span className="tab-so" aria-label={nd('tab.soMon', { so: soMon })}>{soMon}</span>}
            </button>
          ))}
        </nav>
        <button type="button" className="mr-qr" onClick={moQR} {...ndDau('mqr.tieuDe')}>{nd('mqr.tieuDe')}</button>
      </div>
    </header>
  );
}
