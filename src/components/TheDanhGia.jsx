import { useEffect, useState } from 'react';
import { layDanhGia, moDanhGia, daDanhGia, dangCheDoSua } from '../api.js';
import { nd, ndDau } from '../noiDung/nd.js';
import Chu from './Chu.jsx';
import { bam } from './bam.js';
import { trongAppIphone, moNgoai } from '../iphone.js';

// Thẻ mời đánh giá quán trên Google ở Tài khoản (hợp đồng v29, KH-GOOGLE-1). POS giữ cài đặt, bảng lời mời, luật mời — App chỉ hỏi `moi` và gửi hai sự kiện.
// `moi` null / lỗi → KHÔNG vẽ gì (cả chỗ trống). Câu `cau_moi` hiện NGUYÊN VĂN (chữ, không HTML).

// Chỉ mở link bắt đầu đúng hai tiền tố này (POS đã kiểm, App kiểm lại — link sai thì không mở). Tiền tố gồm cả dấu `/` sau tên miền nên "host giả" không lọt.
const LINK_DUOC_MO = ['https://g.page/', 'https://search.google.com/local/writereview'];
export const linkGoogleHopLe = (link) => typeof link === 'string' && LINK_DUOC_MO.some((p) => link.startsWith(p));

/** Mở link ở tab ngoài. Tab được mở NGAY khi khách bấm (còn trong cú bấm — Safari / Zalo chặn tab mở sau khi chờ mạng), địa chỉ gán sau.
 *  MỘT chỗ: trong App iPhone dùng cầu nối `moNgoai` (KH-IOS-WEB-1, đã có). */
function moTabNgoai() {
  if (trongAppIphone()) return { mo: (link) => { moNgoai(link); }, dong: () => {} }; // App iPhone: WKWebView không mở tab mới → mở bằng cầu nối (Safari / App Google Maps); chat gộp 05.12
  const tab = window.open('', '_blank');
  if (!tab) return null; // trình duyệt / WebView chặn cửa sổ → người gọi báo lỗi, KHÔNG ghi "đã mở" lên POS
  return { mo: (link) => { tab.opener = null; tab.location.href = link; }, dong: () => tab.close() };
}

/** Phần vẽ (thuần): `loi` = chữ lỗi của POS, hoặc `true` = liên kết không mở được. */
export function TheDanhGiaHien({ moi, dang, loi, khiMo, khiDa }) {
  return (
    <>
      <Chu k="tk.danhGia.tieuDe" as="div" className="acc-g" />
      <div className="order-card dg-the">
        {typeof moi.cau_moi === 'string' && moi.cau_moi && <div className="items" {...ndDau('tk.danhGia.cau')}>{moi.cau_moi}</div>}
        <Chu k="tk.danhGia.nut" as="button" type="button" className={`checkout-btn giua${dang ? ' btn-disabled' : ''}`} disabled={dang} onClick={khiMo} />
        {loi && <div className="nt-state" role="alert">{loi === true ? <span {...ndDau('tk.danhGia.loiLink')}>{nd('tk.danhGia.loiLink')}</span> : loi}</div>}
        <Chu k="tk.danhGia.da" as="div" className="acc-out" {...bam(khiDa)} />
      </div>
    </>
  );
}

export default function TheDanhGia() {
  const [moi, datMoi] = useState(null);
  const [dang, datDang] = useState(false);
  const [loi, datLoi] = useState('');

  // Đọc MỘT lần khi vào Tài khoản. Lỗi / định dạng lạ → không thẻ. Rời màn (đăng xuất, đổi khách) → bỏ kết quả bay về muộn.
  useEffect(() => {
    let huy = false;
    layDanhGia().then((r) => { if (!huy && r && r.moi && typeof r.moi === 'object') datMoi(r.moi); }, () => {});
    return () => { huy = true; };
  }, []);

  // `moLink`: true = nút "Đánh giá" (mở link POS trả ra); false = nút "Tôi đã đánh giá" (ẩn thẻ). 404 KHONG_TIM_THAY = POS tắt / hết lời mời → ẩn thẻ, không báo lỗi.
  const gui = async (moLink) => {
    if (dang) return;
    const sua = dangCheDoSua(); // Chế độ sửa: không mở tab, để goiThat chặn POST (423) và báo
    const tab = moLink && !sua ? moTabNgoai() : null;
    if (moLink && !sua && !tab) { datLoi(true); return; }
    datDang(true); datLoi('');
    try {
      const r = await (moLink ? moDanhGia() : daDanhGia());
      if (!moLink) datMoi(null);
      else if (tab && linkGoogleHopLe(r && r.link)) tab.mo(r.link);
      else { if (tab) tab.dong(); datLoi(true); }
    } catch (e) {
      if (tab) tab.dong();
      if (e.code === 'KHONG_TIM_THAY') datMoi(null); else datLoi(e.message);
    }
    datDang(false);
  };

  return moi ? <TheDanhGiaHien moi={moi} dang={dang} loi={loi} khiMo={() => gui(true)} khiDa={() => gui(false)} /> : null;
}
