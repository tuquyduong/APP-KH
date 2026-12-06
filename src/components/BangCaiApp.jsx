import { useState, useSyncExternalStore } from 'react';
import BangNoi from './BangNoi.jsx';
import { nd, ndDau, ndPhan } from '../noiDung/nd.js';
import { docLoaiMay, ngheCaiApp, moHopCai, tenTrinhDuyetNho, duongAppStore } from '../caiApp.js';
import { dangSua } from '../noiDung/khoNoiDung.js';

// Hướng dẫn cài App (KH-CAI-1, mẫu viec/KH-CAI-1/mau.html bản 2). Bảng iPhone CHỈ hiện khi chưa có link App Store (có link → mở thẳng App Store). Dựng trên BangNoi (bảng trượt từ dưới) — hình minh hoạ vẽ bằng HTML / CSS, không ảnh chụp.
// Chữ nút in đậm trong mỗi bước = chỗ điền {ten} lấy từ khoá riêng (cai.*.ten): hệ điều hành đổi chữ thì chủ quán sửa ở /admin.

const KIEU_BANG = { 'ios-safari': 'ios', 'ios-khac': 'nho', 'trinh-duyet-nho': 'nho' }; // loại máy → bảng; còn lại (Android) → 'android'

/** Hành vi dùng chung của dải Trang chủ, dòng Tài khoản và trang /cai-app: loại máy, bấm thì làm gì, bảng đang mở (state ở ĐÂY để dải ẩn không kéo bảng đóng theo). */
export function dungCaiApp() {
  const loai = useSyncExternalStore(ngheCaiApp, docLoaiMay, () => 'khong');
  const [kieu, datKieu] = useState(null);
  const chamVao = async () => {
    if (loai === 'android-hop' && (await moHopCai()) !== 'khong-co') return; // hộp của Android hiện; chưa có / đã dùng → rơi xuống bảng hướng dẫn
    const link = duongAppStore(nd('cai.appStore'));
    if (link && !dangSua() && (loai === 'ios-safari' || loai === 'ios-khac')) { location.href = link; return; } // đã có App trên App Store → mở thẳng, không hướng dẫn (chủ quán 03.12); đang ở Chế độ sửa thì hiện bảng, không rời /admin
    datKieu(KIEU_BANG[loai] || 'android');
  };
  return { loai, chamVao, bang: kieu ? <BangCaiApp kieu={kieu} dong={() => datKieu(null)} /> : null };
}

const mau = (k, bien) => ({ k, bien });
// Mỗi bước: khoá câu + các khoá tên nút (điền vào {ten}, {ten2}); `hinh` = hình minh hoạ.
const BUOC_IOS = [
  mau('cai.ios.b1', ['cai.ios.b1.ten']), mau('cai.ios.b2', ['cai.ios.b2.ten']), mau('cai.ios.b3', ['cai.ios.b3.ten']),
  mau('cai.ios.b4', ['cai.ios.b4.ten']), mau('cai.ios.b5', ['cai.ios.b5.ten']),
];
export const BUOC_ANDROID = [
  mau('cai.and.b1', ['cai.and.b1.ten']), mau('cai.and.b2', ['cai.and.b2.ten', 'cai.and.b2.ten2']), mau('cai.and.b3', ['cai.and.b3.ten', 'cai.and.b3.ten2']),
];
const BUOC_NHO = [mau('cai.nho.b1', ['cai.nho.b1.ten']), mau('cai.nho.b2', ['cai.nho.b2.ten']), mau('cai.nho.b3', ['cai.nho.b3.ten'])];

const Dam = ({ k }) => <b {...ndDau(k)}>{nd(k)}</b>;
const TEN_BIEN = ['ten', 'ten2'];

export function Buoc({ so, k, bien, hinh }) {
  const dien = Object.fromEntries(bien.map((kb, i) => [TEN_BIEN[i], <Dam key={kb} k={kb} />]));
  return (
    <div className="cai-b">
      <span className="cai-so">{so}</span>
      <div className="cai-nd">
        <p {...ndDau(k)}>{ndPhan(k, dien)}</p>
        {hinh}
      </div>
    </div>
  );
}

// Hình minh hoạ iPhone (bước 1, 2, 4) — dựng bằng thẻ + CSS.
const HinhSafari = () => (
  <div className="cai-hinh cai-saf" aria-hidden="true">
    <span className="cai-url" {...ndDau('cai.ios.url')}>{nd('cai.ios.url')}</span><span className="cai-sbt">↻</span><span className="cai-sbt cai-sang">≡</span>
  </div>
);
const HinhMenu = ({ dong, sang, bt }) => (
  <div className="cai-hinh cai-ds" aria-hidden="true">
    <div><span {...ndDau(dong)}>{nd(dong)}</span><span>{bt[0]}</span></div>
    <div className="cai-sang"><span {...ndDau(sang)}>{nd(sang)}</span><span>{bt[1]}</span></div>
  </div>
);
const HINH_IOS = [<HinhSafari key="1" />, <HinhMenu key="2" dong="cai.ios.dong1" sang="cai.ios.b2.ten" bt="☆⇪" />, null, <HinhMenu key="4" dong="cai.ios.dong2" sang="cai.ios.b4.ten" bt="⧉⊞" />, null]; // biểu tượng như mẫu: bước 2 sao + chia sẻ, bước 4 sao chép + thêm vào

function BangIphone({ dong }) {
  return (
    <div className="cai-bang" data-cai="ios">
      {BUOC_IOS.map((b, i) => <Buoc key={b.k} so={i + 1} k={b.k} bien={b.bien} hinh={HINH_IOS[i]} />)}
      <button type="button" className="cai-hieu" onClick={dong} {...ndDau('cai.ios.hieu')}>{nd('cai.ios.hieu')}</button>
    </div>
  );
}

function BangAndroid() {
  return (
    <div className="cai-bang" data-cai="android">
      {BUOC_ANDROID.map((b, i) => <Buoc key={b.k} so={i + 1} k={b.k} bien={b.bien} />)}
    </div>
  );
}

function BangTrinhDuyet() {
  const [tt, datTt] = useState('chua'); // 'chua' | 'xong' | 'loi'
  const duong = `${location.origin}/`;
  const ten = tenTrinhDuyetNho(navigator.userAgent);
  const sao = async () => {
    try { await navigator.clipboard.writeText(duong); datTt('xong'); } catch { datTt('loi'); }
  };
  return (
    <div className="cai-bang" data-cai="nho">
      {ten
        ? <span className="cai-chip" {...ndDau('cai.nho.chip')}>{ndPhan('cai.nho.chip', { ten: <span key="t" {...ndDau('cai.nho.ten')}>{ten}</span> })}</span>
        : <span className="cai-chip" {...ndDau('cai.nho.chipChung')}>{nd('cai.nho.chipChung')}</span>}
      <p className="cai-mo" {...ndDau('cai.nho.mo')}>{ndPhan('cai.nho.mo', { chrome: <Dam key="c" k="cai.nho.chrome" />, safari: <Dam key="s" k="cai.nho.safari" /> })}</p>
      {BUOC_NHO.map((b, i) => <Buoc key={b.k} so={i + 1} k={b.k} bien={b.bien} />)}
      <button type="button" className="cai-sao" onClick={sao} {...ndDau(tt === 'xong' ? 'cai.nho.daSao' : 'cai.nho.sao')}>{nd(tt === 'xong' ? 'cai.nho.daSao' : 'cai.nho.sao')}</button>
      {tt === 'loi' && (
        <>
          <p className="cai-nho-loi" {...ndDau('cai.nho.chuaSao')}>{nd('cai.nho.chuaSao')}</p>
          <div className="cai-link">{duong}</div>
        </>
      )}
    </div>
  );
}

const TIEU = { ios: 'cai.ios.tieu', nho: 'cai.nho.tieu', android: 'cai.and.tieu' };

export default function BangCaiApp({ kieu, dong }) {
  const k = TIEU[kieu];
  return (
    <BangNoi tieuDe={<span {...ndDau(k)}>{nd(k)}</span>} nhan={nd(k)} dong={dong}>
      {kieu === 'ios' && <BangIphone dong={dong} />}
      {kieu === 'android' && <BangAndroid />}
      {kieu === 'nho' && <BangTrinhDuyet />}
    </BangNoi>
  );
}
