// Hộp xin quyền thông báo ĐÚNG LÚC trong App iPhone (KH-TB-IOS — thư iPhone 08.12b mục 2). Mở khi dungKeHoach.js phát SU_KIEN_CAN_QUYEN (khách vừa lưu một nhắc mà iPhone chưa cho phép).
// Chưa hỏi → "Bật" (lời gọi ĐẦU của cú chạm: xinQuyenNhacMay) / "Để sau". Đã từ chối → hướng dẫn + "Mở Cài đặt" (hàm 14, chỉ khung bản 9). Ngoài App iPhone: không bao giờ mở.
// Ô "Nhận cả tin ưu đãi, món mới, khuyến mãi và quà tặng" (KH-THONG-BAO, hợp đồng v49 THONG-BAO-KM-1): KHÔNG tích sẵn; chỉ hiện khi quán bật gửi thông báo
// (layKhoa) và máy chưa bật "Ưu đãi & tin mới". Khách tích + "Bật" được quyền → batNhan(…, 'uu') (POST cho_phep.uu_dai true — Apple 4.5.4: khách tự đồng ý câu có chữ "ưu đãi").
import { useEffect, useState, useSyncExternalStore } from 'react';
import { xinQuyenNhacMay, moCaiDatApp } from '../mayNhac.js';
import { duongNoiLai } from '../androidMay.js';
import { datCaiDat, ketQuaCaiDat, ngheNhacMay } from '../nhacAndroid.js';
import { layKhoa, batNhan, docLuu } from '../thongBaoDay.js';
import '../giaoDien/chinh_sach.css';
import { dongBoNhac, SU_KIEN_CAN_QUYEN } from './dungKeHoach.js';
import { dungKhungV2, dungLanNoi, dungMayAndroid } from '../dungKhung.js';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import Chu from './Chu.jsx';
import BangNoi from './BangNoi.jsx';

export default function HopQuyenNhac() {
  const [mo, datMo] = useState(null); // null | { tuChoi }
  const [khoa, datKhoa] = useState(''); // khoá của quán ('' = quán chưa bật → không có ô ưu đãi)
  const [uu, datUu] = useState(false);
  const khungV2 = dungKhungV2(), may = dungMayAndroid();
  const v2 = khungV2 || may !== 'khong'; // máy mở được Cài đặt: App iPhone khung v2, App Android bản mới (KH-AND-2)
  useEffect(() => { if (mo && !mo.tuChoi) { datUu(false); layKhoa().then(datKhoa, () => datKhoa('')); } }, [mo]);
  useEffect(() => {
    const nghe = (e) => { datCaiDat(''); datMo({ tuChoi: !!(e.detail && e.detail.tuChoi) }); };
    window.addEventListener(SU_KIEN_CAN_QUYEN, nghe);
    return () => window.removeEventListener(SU_KIEN_CAN_QUYEN, nghe);
  }, []);
  const lanNoi = dungLanNoi();
  useEffect(() => { if (ketQuaCaiDat() === 'mat') datCaiDat(''); }, [lanNoi]); // máy im một lúc rồi sống lại trên cùng cửa: thôi mời "Bật lại"
  // App Android: bấm "Bật", "Mở Cài đặt" mà máy không làm được thì nói ngay tại hộp (màn tiện ích không có dải của Kế hoạch để nói thay). `may` có thể mất nối lúc hộp đang mở: vẫn là chữ của App Android.
  const ketQua = useSyncExternalStore(ngheNhacMay, ketQuaCaiDat, ketQuaCaiDat), android = may !== 'khong';
  if (!mo || !ndHien(android ? 'hien.ad.hop' : 'hien.ip.hop')) return null;
  const dong = () => datMo(null);
  const kq = !android ? '' : may === 'mat' ? 'mat' : ketQua; // '' chưa bấm hay mở được · 'ket' máy không có màn đó → chỉ đường · 'mat' phần riêng vừa bị máy tắt → bật lại
  const choCaiDat = () => { if (android) document.addEventListener('visibilitychange', dong, { once: true }); /* khách sang Cài đặt thật */ else dong(); };
  const dangCho = may === 'dang_noi'; // đang chào máy (nhiều nhất khoảng 10 giây): bấm lúc này là bấm vào chỗ không
  const coUu = !!khoa && !docLuu().uu;
  const bat = () => xinQuyenNhacMay().then((r) => {
    if (r.quyen === 'cho_phep') { dongBoNhac(); if (coUu && uu) batNhan(khoa, globalThis, 'uu'); dong(); } else if (r.quyen === 'tu_choi') datMo({ tuChoi: true }); else if (android && r.loi) datCaiDat('mat'); else dong();
  });
  return (
    <BangNoi tieuDe={nd('ip.hop.tieuDe')} dong={dong}>
      <Chu k={kq ? (kq === 'mat' ? 'ad.matNoi.chu' : 'ad.chiDuong') : android ? (mo.tuChoi ? 'ad.tuChoi' : 'ad.hop.chu') : mo.tuChoi ? 'ip.dai.tuChoi' : 'ip.hop.chu'} as="p" />
      {!mo.tuChoi && !kq && coUu && <label className="dy-o tb-hop-uu"><input type="checkbox" checked={uu} onChange={(e) => datUu(e.target.checked)} /><span {...ndDau('ip.hop.uu')}>{nd('ip.hop.uu')}</span></label>}
      <div className="bn-cuoi">
        <button type="button" className="bn-phu" onClick={dong} {...ndDau('ip.hop.deSau')}>{nd('ip.hop.deSau')}</button>
        {!mo.tuChoi && !kq && <button type="button" className="bn-xong" disabled={dangCho} onClick={bat} {...ndDau('ip.dai.nut')}>{nd('ip.dai.nut')}</button>}
        {kq === 'mat' && <a className="bn-xong" style={{ textAlign: 'center', textDecoration: 'none' }} href={duongNoiLai(window.location.pathname)} {...ndDau('ad.matNoi.nut')}>{nd('ad.matNoi.nut')}</a>}
        {kq !== 'mat' && mo.tuChoi && v2 && <button type="button" className="bn-xong" disabled={dangCho} onClick={() => { moCaiDatApp(); choCaiDat(); }} {...ndDau('tb.moCaiDat')}>{nd('tb.moCaiDat')}</button>}
      </div>
    </BangNoi>
  );
}
