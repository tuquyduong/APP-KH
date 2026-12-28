import { nd } from '../noiDung/nd.js';

// Một màn như demo: nền "aurora" mờ + nội dung nằm trên. `hien` = màn đang xem (các màn khác ẩn nhưng giữ nguyên trạng thái, như demo).
export default function Man({ id, hien = true, children }) {
  return (
    <div className={`screen${hien ? ' active' : ''}`} id={id}>
      <div className="aurora-bg"><span className="a1" /><span className="a2" /><span className="a3" /><span className="a4" /></div>
      <div className="trong-man">{children}</div>
    </div>
  );
}

/** Thanh đầu màn con như demo: nút tròn quay lại + tiêu đề. MỘT kiểu cho mọi màn: tên màn sát nút (demo "Thông tin cá nhân").
 *  Demo có vài màn giãn hai đầu ("Lịch sử đơn hàng") làm tên màn dạt hết sang phải — chủ quán báo là lỗi 28.12 (KH-DAUMAN-1). */
export function DauManCon({ tieuDe, phu, lui }) {
  return (
    <div className="topbar trai">
      <button type="button" className="back-btn" aria-label={nd('khung.quayLai')} onClick={lui}><svg className="ico" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-back" /></svg></button>
      <div><h1>{tieuDe}</h1>{phu && <div className="sub">{phu}</div>}</div>
    </div>
  );
}

/** Nút QR tròn góc phải như demo (qr-header-btn). */
export function NutQR({ moQR }) {
  return (
    <button type="button" className="qr-header-btn" aria-label={nd('khung.maQR')} onClick={moQR}>
      <svg className="ico" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-qr" /></svg>
    </button>
  );
}
