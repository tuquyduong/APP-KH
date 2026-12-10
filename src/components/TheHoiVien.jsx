import { nd, ndAnh, ndDau } from '../noiDung/nd.js';
import Chu from './Chu.jsx';
import { dungCua, cuaToi } from '../duLieuKhach.js';
import { mauThe, nguoiTrenThe, hanTrenThe, anhHang } from '../theHoiVien.js';
import { dungGia } from '../heThong.js';
import { dungAnhPos } from './MonO.jsx';
import { dungKhungThe } from '../khungThe.js';
import '../giaoDien/the_hoi_vien.css';
import '../giaoDien/chu_hang.css'; // chữ tên hạng khắc chìm (KH-GD-1) — PHẢI sau the_hoi_vien.css để đè đúng
import '../giaoDien/anh_pos.css'; // ảnh thẻ của POS (KH-HD-43) — sau the_hoi_vien.css

// Khối thẻ hội viên DÙNG CHUNG (KH-THE-3, bản thiết kế chủ quán duyệt 15.11): đúng tỉ lệ thẻ thật 85,6 × 54, ba cỡ.
//   co="lon"  — thẻ đủ chữ (Ưu đãi, Chào mừng); role="img" + aria-label đọc tên hạng, người, hạn.
//   co="vua"  — 64 px (Thanh toán thẻ)   ·   co="nho" — 56 px mặc định (So sánh nhanh 44 px, dòng thẻ ở Chi tiết đơn 72 px; chỉnh bằng css của nơi dùng): KHÔNG chữ, aria-hidden.
// hang = { ten, phan_tram? } (bản ghi /hang hoặc hạng của khách); khach = { xung_ho, ten, sdt }; het_han: chuỗi giờ POS | null (không thời hạn) | undefined (POS không gửi — bỏ dòng hạn);
// tang: hạng quán tặng; chieu: màn Chào mừng — ánh lướt chạy MỘT lần.
// Ảnh thẻ (KH-HD-43, hẹn v43 `/hang[].anh`): ảnh POS là thẻ HOÀN CHỈNH (chủ quán 08.12, KH-THE-ANH-1) → thẻ lớn chỉ hiện ảnh + khung −% (kiểu theo hạng: mauThe),
//   App không ghi chữ nào khác lên ảnh; thẻ nhỏ = ảnh. Không ảnh / ảnh lỗi → thẻ App tự vẽ như cũ.
// ban = { gia, donVi, mo } (KH-GD-1, thẻ bán ở Menu): chân thẻ đổi thành "Giá thẻ / Từ <giá> <đơn vị>" + "Xem chi tiết ›"; cả thẻ là NÚT (role="button", Enter / Space) mở màn hạng.
//   ban = { khongBan: true, mo }: hạng chỉ cấp (thẻ khách hàng đặc biệt) — chân thẻ tự vẽ chỉ còn "Xem chi tiết ›"; nhãn "không bán" do nơi dùng đặt dưới thẻ.
const KIM_CUONG = (
  <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
    <path d="M8 5h16l6 8-14 15L2 13z" /><path d="M2 13h28M12 5l-4 8 8 15 8-15-4-8M12 5l4 8 4-8" />
  </svg>
);
const so = (x) => typeof x === 'number' && Number.isFinite(x);

export function TheHoiVienChung({ hang, co = 'lon', khach, het_han, tang = false, chieu = false, ban = null }) {
  const mau = mauThe(hang && hang.ten);
  const [anh, loiAnh] = dungAnhPos(anhHang(hang, dungGia().dsHang));
  const lopAnh = anh ? ' co-anh' : '';
  const khung = dungKhungThe(anh); // ảnh vuông có thẻ giữa nền trơn → phóng cho thẻ phủ kín khung (KH-THE-ANH-2)
  const nen = anh && <img className="thv-anh" src={anh} alt="" loading="lazy" decoding="async" onError={loiAnh} style={co === 'lon' ? khung : undefined} {...ndDau('the.thv.anh')} />;
  if (co !== 'lon') return <span className={`thv mini ${mau}${co === 'vua' ? ' vua' : ''}${lopAnh}`} aria-hidden="true"><i className="thv-van" />{nen}</span>;
  const khoaNhan = typeof het_han === 'string' ? 'the.thv.hetHan' : tang ? 'the.thv.tang' : 'the.thv.khongHan'; // khoá của chữ nhãn hạn (hanTrenThe)
  const ten = (hang && hang.ten) || '', nguoi = nguoiTrenThe(khach), han = hanTrenThe(het_han, tang);
  const nhan = [nd('the.thv.aria', { hang: ten }), nguoi, han && [han.nhan, han.gia_tri].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  const thuocTinh = ban ? { role: 'button', tabIndex: 0, onClick: ban.mo, onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ban.mo(); } } } : { role: 'img' };
  const coGiam = so(hang && hang.phan_tram) && hang.phan_tram > 0; // hạng không giảm → câu đọc bỏ cụm "giảm X%"
  const khoaDoc = !ban ? null : ban.khongBan ? 'menu.the.ariaKhongBan' : coGiam ? 'menu.the.aria' : 'menu.the.ariaKhongGiam';
  const doc = ban ? nd(khoaDoc, { hang: ten, phanTram: hang.phan_tram, gia: ban.gia, donVi: ban.donVi }) : nhan;
  const giam = coGiam && <span className="thv-giam" {...ndDau('the.thv.giam')}>{nd('the.thv.giam', { phanTram: hang.phan_tram })}</span>;
  if (anh) return <div className={`thv ${mau} co-anh chi-anh`} {...thuocTinh} {...(ban ? ndDau('menu.the.pos') : {})} aria-label={doc}>{nen}{giam}</div>;
  return (
    <div className={`thv ${mau}${chieu ? ' chieu' : ''}`} {...thuocTinh} {...(ban ? ndDau('menu.the.pos') : {})} aria-label={doc}>
      <i className="thv-van" />
      {mau === 'kc' && <span className="thv-lap"><i /><i /><i /></span>}
      <i className="thv-sang" />
      <div className="thv-than">
        <div className="thv-dau">
          <div className="thv-hieu">
            <img src={ndAnh('home.logo')} alt="" {...ndDau('home.logo')} />
            <div><Chu k="home.the.nhan" as="b" /><Chu k="home.the.phu" as="small" /></div>
          </div>
          {giam}
        </div>
        <div className="thv-ten">{mau === 'kc' && KIM_CUONG}<span {...ndDau('the.thv.pos')}>{ten}</span></div>
        {ban ? (
          <div className="thv-chan">
            <div>{!ban.khongBan && <><Chu k="menu.the.nhanGia" as="small" /><Chu k="menu.the.gia" as="b" bien={{ gia: ban.gia, donVi: ban.donVi }} /></>}</div>
            <div className="phai"><Chu k="menu.the.xem" as="b" /></div>
          </div>
        ) : (
        <div className="thv-chan">
          <div>{nguoi && <><Chu k="the.thv.hoiVien" as="small" /><b {...ndDau('the.thv.khach')}>{nguoi}</b></>}</div>
          {han && <div className="phai">{han.gia_tri ? <><small {...ndDau(khoaNhan)}>{han.nhan}</small><b {...ndDau('the.thv.pos')}>{han.gia_tri}</b></> : <b {...ndDau(khoaNhan)}>{han.nhan}</b>}</div>}
        </div>
        )}
      </div>
    </div>
  );
}

/** Thẻ lớn của khách đang đăng nhập (Chào mừng): tên + SĐT lấy từ /toi trong kho chung; không biết hạng đơn → hạng hiện tại của khách (/toi); không có cả hai → không vẽ thẻ, hiện `thay` (vd chữ hạn của POS). */
export function TheHoiVienToi({ hang, thay = null, ...con }) {
  const toi = dungCua(cuaToi), khach = toi.dl && toi.dl.khach, h = hang || (khach && khach.hang);
  return h ? <TheHoiVienChung hang={h} khach={khach} {...con} /> : thay;
}
