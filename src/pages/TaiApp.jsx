import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Man from '../components/Man.jsx';
import Chu from '../components/Chu.jsx';
import { dungCaiApp } from '../components/BangCaiApp.jsx';
import { nhanhTai } from '../caiApp.js';
import { taoDuongDan } from '../duongDan.js';
import { nd, ndAnh, ndDau, ndHien } from '../noiDung/nd.js';
import { dangSua } from '../noiDung/khoNoiDung.js';
import '../giaoDien/tai_app.css';

// Trang /tai (KH-TAI-1) — đích của MỘT mã QR trên hoá đơn: mời tải App + giữ mã điểm của đơn vừa mua. Không cần đăng nhập.
// `ma` = mã hoá đơn do App.jsx đọc từ `?ma=` (maCho — cùng luồng Nhận điểm sẵn có); trang KHÔNG tự đọc địa chỉ, KHÔNG lưu mã ra máy.
// Nút cài / App Store dùng lại `chamVao` của KH-CAI-1 (hộp cài Android; iPhone có link → mở thẳng App Store).

function KhoiMa({ ma }) {
  const [tt, datTt] = useState('chua'); // 'chua' | 'xong' | 'loi'
  const o = useRef(null);
  useEffect(() => { if (tt === 'loi' && o.current) o.current.select(); }, [tt]);
  const sao = async () => {
    try { await navigator.clipboard.writeText(ma); datTt('xong'); } catch { datTt('loi'); }
  };
  const khoa = tt === 'xong' ? 'tai.ma.daSao' : 'tai.ma.sao';
  return (
    <div className="tai-ma">
      <span className="tai-ma-nhan" {...ndDau('tai.ma.nhan')}>{nd('tai.ma.nhan')}</span>
      <b className="tai-ma-so">{ma}</b>
      <button type="button" className="tai-sao" onClick={sao} {...ndDau(khoa)}>{nd(khoa)}</button>
      {tt === 'loi' && (
        <>
          <p className="tai-ma-loi" {...ndDau('tai.ma.chuaSao')}>{nd('tai.ma.chuaSao')}</p>
          <input ref={o} className="tai-ma-o" readOnly value={ma} aria-label={nd('tai.ma.nhan')} onFocus={(e) => e.target.select()} />
        </>
      )}
      <p className="tai-ma-huong" {...ndDau('tai.ma.huong')}>{nd('tai.ma.huong')}</p>
    </div>
  );
}

export default function TaiApp({ ma, thay, vaoDiem, vaoApp }) {
  const { loai, chamVao, bang } = dungCaiApp();
  const nhanh = nhanhTai({ loai, ua: navigator.userAgent, chamDuoc: (navigator.maxTouchPoints || 0) > 1, linkAppStore: nd('cai.appStore') });
  const trongApp = nhanh === 'trong-app' && !dangSua(); // Chế độ sửa (/admin) mở bằng PWA / App iPhone: giữ trang để chủ quán còn sửa chữ (như /cai-app)
  // Trong App / PWA đã cài: bỏ lời mời tải, đi thẳng Nhận điểm (có mã) hoặc Trang chủ. Thay chỗ (không thêm lịch sử) để Back không kẹt ở /tai; layout effect → không nháy lời mời.
  useLayoutEffect(() => { if (trongApp) thay(taoDuongDan(ma ? 'nhapma' : 'trangchu')); }, [trongApp, ma]); // KH-NHAP-MA-2: mã bill → Nhập mã hoá đơn
  if (trongApp) return null;

  const hienMoi = ndHien('hien.tai.moi');
  const nutMoi = nhanh === 'android' || nhanh === 'nho' ? 'tai.nut.cai' : nhanh === 'ios-appstore' ? 'tai.nut.appStore' : ''; // nho (KH-CAI-2): điện thoại ở Zalo / Facebook → bảng Mở bằng trình duyệt
  const nutWeb = ma && nhanh !== 'ios-web' ? 'tai.nut.diem' : 'tai.nut.web';
  return (
    <Man id="tai">
      <div className="tai-trang">
        <img className="tai-anh" src={ndAnh('tai.anh')} alt="" {...ndDau('tai.anh')} />
        <Chu k="tai.ten" as="h1" className="tai-ten" />
        <Chu k="brand.slogan" as="p" className="tai-slogan" />
        {ma && (nhanh === 'ios-appstore' || nhanh === 'nho') && ndHien('hien.tai.ma') && <KhoiMa ma={ma} />}
        {hienMoi && nutMoi && <button type="button" className="tai-nut" onClick={chamVao} {...ndDau(nutMoi)}>{nd(nutMoi)}</button>}
        <button type="button" className="tai-web" onClick={ma ? vaoDiem : vaoApp} {...ndDau(nutWeb)}>{nd(nutWeb)}</button>
      </div>
      {bang}
    </Man>
  );
}
