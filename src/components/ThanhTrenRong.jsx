// Màn rộng ≥ 1024 px (KH-UI-4, mẫu thiet_ke/mau_man_to/): thanh trên cùng (logo + 5 mục của thanh tab + nút Mã thành viên) và chân trang màu mận.
// Cả hai mang thuộc tính `hidden`: dưới 1024 px trình duyệt tự ẩn (không cần luật CSS ngoài @media); man_rong.css chỉ HIỆN chúng ở ≥ 1024 px.
// Mục, biểu tượng, chữ, trạng thái đang chọn: chung với thanh tab dưới (CAC_TAB, tab.*).
import { nd, ndAnh, ndDau, ndHien, ndPhan } from '../noiDung/nd.js';
import { dungKho } from '../kho.js';
import { khoGioHoatDong } from '../gioHoatDong.js';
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

export function ChanTrangRong() {
  const gh = dungKho(khoGioHoatDong);
  const gio = gh && gh.hom_nay && typeof gh.hom_nay.mo === 'string' && typeof gh.hom_nay.dong === 'string' ? gh.hom_nay : null; // POS chưa trả → ẩn, không bịa
  const diaChi = nd('mr.chan.diaChi').trim();
  if (!ndHien('hien.mr.chan')) return null;
  return (
    <footer className="mr-chan" hidden>
      <div className="mr-tr">
        <div><b {...ndDau('brand.ten')}>{nd('brand.ten')}</b><Chu k="mr.chan.moTa" bien={{ khauHieu: nd('brand.slogan') }} />{diaChi && <><br /><Chu k="mr.chan.diaChi" /></>}</div>
        {/* giờ: chữ quanh là mục sửa được, riêng giờ POS mang khoá 🔒 (khuôn ndPhan như Menu.jsx vt.goi.so) — hai nút không chồng nhau */}
        <div>{gio && <><Chu k="mr.chan.gio.t" as="b" /><div {...ndDau('mr.chan.gio')}>{ndPhan('mr.chan.gio', { mo: <span key="mo" {...ndDau('mr.chan.gioPos')}>{gio.mo}</span>, dong: <span key="dong" {...ndDau('mr.chan.gioPos')}>{gio.dong}</span> })}</div></>}</div>
        <div><Chu k="mr.chan.cai.t" as="b" /><Chu k="mr.chan.cai" as="div" /></div>
      </div>
    </footer>
  );
}
