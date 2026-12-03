import { useEffect, useRef, useState } from 'react';
import { dungCaiApp } from './BangCaiApp.jsx';
import { nd, ndAnh, ndDau, ndHien } from '../noiDung/nd.js';
import { docAn, ghiAn } from '../caiApp.js';

const LOAI_MOI = ['android-hop', 'android-khac', 'ios-safari', 'ios-khac', 'trinh-duyet-nho']; // máy cài được hoặc cần chỉ cách mở bằng trình duyệt thật
const MS_DA_CAI = 3000;

/**
 * Dải mời Cài App dưới lời chào Trang chủ (KH-CAI-1). KHÔNG bao giờ tự bật hộp cài, không chặn khách. × → ẩn 30 ngày (mốc ở máy).
 * Sau `appinstalled`: đổi "Đã cài ✓" ~3 giây rồi ẩn hẳn; bảng hướng dẫn đang mở (nếu có) KHÔNG đóng theo.
 */
export default function DaiCaiApp() {
  const { loai, chamVao, bang } = dungCaiApp();
  const [an, datAn] = useState(() => docAn());
  const [xong, datXong] = useState(false);
  const daHien = useRef(false);
  const hien = ndHien('hien.cai.dai') && !an && LOAI_MOI.includes(loai);
  useEffect(() => { if (hien) daHien.current = true; }, [hien]);
  useEffect(() => {
    if (loai !== 'da-cai' || !daHien.current) return undefined;
    datXong(true);
    const h = setTimeout(() => datXong(false), MS_DA_CAI);
    return () => clearTimeout(h);
  }, [loai]);
  return (
    <>
      {xong && (
        <div className="cai-dai cai-xong">
          <img className="cai-bt" src={ndAnh('cai.dai.anh')} alt="" {...ndDau('cai.dai.anh')} />
          <div className="cai-chu" {...ndDau('cai.dai.xong')}><b>{nd('cai.dai.xong')}</b></div>
        </div>
      )}
      {!xong && hien && (
        <div className="cai-dai">
          <img className="cai-bt" src={ndAnh('cai.dai.anh')} alt="" {...ndDau('cai.dai.anh')} />
          <div className="cai-chu"><b {...ndDau('cai.dai.tieu')}>{nd('cai.dai.tieu')}</b><span {...ndDau('cai.dai.phu')}>{nd('cai.dai.phu')}</span></div>
          <button type="button" className="cai-nut" onClick={chamVao} {...ndDau('cai.dai.nut')}>{nd('cai.dai.nut')}</button>
          <button type="button" className="cai-x" aria-label={nd('cai.dai.an')} {...ndDau('cai.dai.an')} onClick={() => { ghiAn(); datAn(true); }}>×</button>
        </div>
      )}
      {bang}
    </>
  );
}
