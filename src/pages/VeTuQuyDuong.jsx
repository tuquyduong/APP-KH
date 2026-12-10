// Trang "Về Tứ Quý Đường & chính sách" (KH-PHAP-LY-1, thư POS 10.12): đúng 4 nhóm như chân trang web — Hộ kinh doanh · Liên hệ (Gọi / Nhắn Zalo / Chỉ đường) · Chính sách ·
// Hỗ trợ khách hàng. Ai cũng xem được (thông tin bắt buộc theo Luật TMĐT); trong App iPhone đây là chỗ duy nhất có các thông tin này (không có chân trang).
import { LIEN_HE } from '../noiDung/lienHe.js';
import { linkZalo } from '../dinhDang.js';
import { nd, ndDau } from '../noiDung/nd.js';
import Man, { DauManCon } from '../components/Man.jsx';
import Chu from '../components/Chu.jsx';
import { dungNhomPhapLy } from '../components/PhapLy.jsx';

const ngoai = { target: '_blank', rel: 'noopener noreferrer' };

export default function VeTuQuyDuong({ lui, mo }) {
  const nhom = dungNhomPhapLy(mo);
  const { dienThoai, banDo } = LIEN_HE;
  const zalo = linkZalo(LIEN_HE.zalo);
  const nut = [
    dienThoai && <a key="goi" href={`tel:${dienThoai.replace(/[^\d+]/g, '')}`} {...ndDau('ve.goi')}>{nd('ve.goi')}</a>,
    zalo && <a key="zalo" href={zalo.href} {...ngoai} {...ndDau('ve.zalo')}>{nd('ve.zalo')}</a>,
    banDo && <a key="bd" href={banDo} {...ngoai} {...ndDau('ve.chiDuong')}>{nd('ve.chiDuong')}</a>,
  ].filter(Boolean);
  return (
    <Man id="vetqd">
      <DauManCon tieuDe={nd('ve.tieuDe')} lui={lui} />
      {nhom.map((g) => (
        <section key={g.id} className="ve-the">
          <Chu k={g.t} as="h2" />
          {g.id === 'lh' ? g.dong.filter((x) => x.key !== 'bd') : g.dong}
          {g.id === 'lh' && nut.length > 0 && <div className="ve-nut">{nut}</div>}
        </section>
      ))}
    </Man>
  );
}
