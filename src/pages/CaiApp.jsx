import { useEffect, useRef, useState } from 'react';
import Man from '../components/Man.jsx';
import Chu from '../components/Chu.jsx';
import { dungCaiApp, Buoc, buocAndroid, ChipTrinhDuyet, NutMoChrome } from '../components/BangCaiApp.jsx';
import { nd, ndAnh, ndDau } from '../noiDung/nd.js';
import { moHopCai, duongAppStore, maTrinhDuyet, laIphoneUa } from '../caiApp.js';
import { dangSua } from '../noiDung/khoNoiDung.js';

// Trang /cai-app (KH-CAI-1 A9, mẫu cảnh 6) — đích của 2 mã QR in ở quầy (?may=iphone / ?may=android). Không cần đăng nhập.
// Trang tự nhận máy bằng loaiMay (dungCaiApp); tham số ?may chỉ nằm ở đường dẫn (thống kê), KHÔNG quyết định gì — quét nhầm mã vẫn đúng.
const MAY_IOS = ['ios-safari', 'ios-khac'];

export default function CaiApp({ vao }) {
  const { loai, chamVao, bang } = dungCaiApp();
  const [som, datSom] = useState(false); // Android bấm khi Chrome chưa cho hộp cài → hiện 2 bước menu và VẪN chờ sự kiện
  const link = duongAppStore(nd('cai.appStore'));
  const ios = MAY_IOS.includes(loai) || (loai === 'trinh-duyet-nho' && laIphoneUa(navigator.userAgent, (navigator.maxTouchPoints || 0) > 1)); // KH-CAI-2: iPhone ở Zalo… cũng đi thẳng App Store (kể cả link tới muộn)
  const ma = maTrinhDuyet(navigator.userAgent);
  const daMo = useRef(false), daDi = useRef(false); // hai việc một lần RIÊNG: link có thể tới muộn (bản nội dung về sau lần vẽ đầu) — vẫn phải đi thẳng dù bảng đã mở
  useEffect(() => {
    if (ios && link && !daDi.current && !dangSua()) { daDi.current = true; location.replace(link); return; } // iPhone có link App Store → đi thẳng (trừ Chế độ sửa ở /admin: chủ quán còn phải sửa chữ của trang này)
    if (daMo.current || daDi.current) return;
    if (ios || loai === 'trinh-duyet-nho') { daMo.current = true; chamVao(); } // chưa có link / trình duyệt nhỏ → mở sẵn bảng hướng dẫn
  }, [loai, ios, link]);

  const android = loai === 'android-hop' || loai === 'android-khac';
  const bam = async () => {
    if (!android) { chamVao(); return; }
    if (loai === 'android-hop' && (await moHopCai()) !== 'khong-co') return;
    datSom(true);
  };
  let phu = <Chu k="cai.trang.phu" as="p" className="cai-t-phu" />;
  if (loai === 'da-cai') phu = <p className="cai-t-phu"><b {...ndDau('cai.tk.daCai')}>{nd('cai.tk.daCai')}</b><br /><span {...ndDau('cai.tk.daCai.phu')}>{nd('cai.tk.daCai.phu')}</span></p>;
  else if (loai === 'khong') phu = <Chu k="cai.trang.may" as="p" className="cai-t-phu" />;
  else if (som) phu = <Chu k={loai === 'android-hop' ? 'cai.trang.sanSang' : 'cai.trang.cho'} as="p" className="cai-t-phu" />;

  return (
    <Man id="cai-app">
      <div className="cai-trang">
        <img className="cai-t-anh" src={ndAnh('cai.trang.anh')} alt="" {...ndDau('cai.trang.anh')} />
        <Chu k="cai.trang.ten" as="h1" className="cai-t-ten" />
        <Chu k="brand.slogan" as="p" className="cai-t-slogan" />
        {loai !== 'da-cai' && loai !== 'khong' && <button type="button" className="cai-t-nut" onClick={bam} {...ndDau('cai.trang.nut')}>{nd('cai.trang.nut')}</button>}
        {phu}
        {som && android && (
          <div className="cai-t-buoc" data-cai="android-trang">
            <ChipTrinhDuyet ma={ma} />
            <NutMoChrome loai={loai} />
            {buocAndroid(ma).slice(0, 2).map((b, i) => <Buoc key={b.k} so={i + 1} k={b.k} bien={b.bien} />)}
          </div>
        )}
        <button type="button" className="cai-t-vao" onClick={vao} {...ndDau('cai.trang.vao')}>{nd('cai.trang.vao')}</button>
      </div>
      {bang}
    </Man>
  );
}
