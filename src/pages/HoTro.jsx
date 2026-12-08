import { LIEN_HE, dungQuan, tuPos } from '../noiDung/lienHe.js';
import { linkZalo, linkBanDo } from '../dinhDang.js';
import { nd, ndDau } from '../noiDung/nd.js';
import Man, { DauManCon } from '../components/Man.jsx';
import { Med } from '../components/BieuTuong.jsx';
import { bam } from '../components/bam.js';
import '../giaoDien/chinh_sach.css';

// Liên hệ hỗ trợ theo demo (support): mỗi cách liên hệ một hàng. Chủ quán 03.12: hàng CHỈ có biểu tượng men + GIÁ TRỊ (số / Zalo / email / địa chỉ), không chữ tên hàng
// (tên hàng chỉ là aria-label cho máy đọc màn hình). Chỉ hiện hàng có giá trị. Cuối màn: dòng Chính sách riêng tư (luật bắt buộc, không công tắc ẩn).
// KH-HD-43: giá trị POS (/quan) thắng /admin (lienHe.js) — hàng đó (`pos` khác rỗng) gắn mục khoá 🔒 ht.pos ("POS › Cài đặt quán") thay cho mục /admin.
export default function HoTro({ lui, moChinhSach }) {
  dungQuan(); // vẽ lại khi /quan về
  const { dienThoai, email, diaChi, banDo } = LIEN_HE;
  const zalo = linkZalo(LIEN_HE.zalo);
  const hang = [
    dienThoai && { bt: 'phone', ten: 'ht.goi', so: 'ht.dienThoai', pos: tuPos('dienThoai'), phu: dienThoai, href: `tel:${dienThoai.replace(/[^\d+]/g, '')}` },
    zalo && { bt: 'chat', ten: 'ht.zalo.t', so: 'ht.zalo', pos: tuPos('zalo'), phu: zalo.chu, href: zalo.href, ngoai: true },
    email && { bt: 'mail', ten: 'ht.email.t', so: 'ht.email', pos: tuPos('email'), phu: email, href: `mailto:${email}` },
    // v45: POS có link chỉ đường (`ban_do`) → hàng địa chỉ mở đúng link đó + dòng nhỏ "Chỉ đường ›"; không có → tìm địa chỉ trên Google Maps như cũ.
    (diaChi || banDo) && { bt: 'pin', ten: 'ht.diaChi.t', so: 'ht.diaChi', pos: tuPos('diaChi'), phu: diaChi, href: banDo || linkBanDo(diaChi), ngoai: true, chiDuong: !!banDo },
  ].filter(Boolean);
  return (
    <Man id="support">
      <DauManCon tieuDe={nd('ht.tieuDe')} lui={lui} />
      {hang.map((h) => (
        <a className="support-row" key={h.bt} href={h.href} aria-label={nd(h.ten)} {...ndDau(h.ten)} {...(h.ngoai ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          <div className="ic"><Med ten={h.bt} s={48} /></div>
          <div className="info">
            {h.phu && <div className="csrt-gt" {...(h.pos ? ndDau('ht.pos') : ndDau(h.so))}>{h.phu}</div>}
            {h.chiDuong && <div className="csrt-cd" {...ndDau('ht.chiDuong')}>{nd('ht.chiDuong')}</div>}
          </div>
        </a>
      ))}
      <div className="support-row" {...bam(moChinhSach)}>
        <div className="ic"><Med ten="name" s={48} /></div>
        <div className="info"><div className="csrt-gt" {...ndDau('csrt.dongHoTro')}>{nd('csrt.dongHoTro')}</div></div>
      </div>
    </Man>
  );
}
