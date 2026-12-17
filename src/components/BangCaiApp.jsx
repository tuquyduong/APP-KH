import { useState, useSyncExternalStore } from 'react';
import BangNoi from './BangNoi.jsx';
import { nd, ndDau, ndPhan, ndHien } from '../noiDung/nd.js';
import { docLoaiMay, ngheCaiApp, moHopCai, tenTrinhDuyetNho, duongAppStore, laIphoneUa, maTrinhDuyet, moiMoChrome, duongMoChrome } from '../caiApp.js';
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
    const iphoneNho = loai === 'trinh-duyet-nho' && laIphoneUa(navigator.userAgent, (navigator.maxTouchPoints || 0) > 1); // KH-CAI-2: iPhone ở Zalo / Facebook… cũng mở thẳng App Store
    if (link && !dangSua() && (loai === 'ios-safari' || loai === 'ios-khac' || iphoneNho)) { location.href = link; return; } // đã có App trên App Store → mở thẳng, không hướng dẫn (chủ quán 03.12); đang ở Chế độ sửa thì hiện bảng, không rời /admin
    datKieu(KIEU_BANG[loai] || 'android');
  };
  return { loai, chamVao, bang: kieu ? <BangCaiApp kieu={kieu} loai={loai} dong={() => datKieu(null)} /> : null };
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
// KH-CAI-2: bước 1–2 theo trình duyệt đang dùng; bước 3 (hộp xác nhận) chung. Chrome / Edge / Cốc Cốc giữ bước cũ; Xiaomi / UC / lạ → bước chung.
// Khoá viết nguyên chữ (không ghép chuỗi) để bộ kiểm thấy đủ khoá đang dùng.
const BUOC_CHUNG = ['cai.td.chung.b1', 'cai.td.chung.b2'];
const BUOC_RIENG = {
  samsung: ['cai.td.samsung.b1', 'cai.td.samsung.b2'], huawei: ['cai.td.huawei.b1', 'cai.td.huawei.b2'],
  opera: ['cai.td.opera.b1', 'cai.td.opera.b2'], firefox: ['cai.td.firefox.b1', 'cai.td.firefox.b2'],
  xiaomi: BUOC_CHUNG, uc: BUOC_CHUNG, chung: BUOC_CHUNG,
};
const TEN_TRINH_DUYET = {
  chrome: 'cai.td.chrome.ten', edge: 'cai.td.edge.ten', coccoc: 'cai.td.coccoc.ten', samsung: 'cai.td.samsung.ten', huawei: 'cai.td.huawei.ten',
  xiaomi: 'cai.td.xiaomi.ten', opera: 'cai.td.opera.ten', firefox: 'cai.td.firefox.ten', uc: 'cai.td.uc.ten',
};
export function buocAndroid(ma) {
  const r = BUOC_RIENG[ma];
  return r ? [mau(r[0], []), mau(r[1], []), BUOC_ANDROID[2]] : BUOC_ANDROID;
}
/** Nhãn "Bạn đang dùng …" (không đoán được trình duyệt → không hiện). */
export function ChipTrinhDuyet({ ma }) {
  const k = TEN_TRINH_DUYET[ma];
  if (!k) return null;
  return <span className="cai-chip" {...ndDau('cai.and.chip')}>{ndPhan('cai.and.chip', { ten: <span key="t" {...ndDau(k)}>{nd(k)}</span> })}</span>;
}
/** Nút "Mở bằng Chrome để cài nhanh" — link intent của Android (người bấm mới mở; không có Chrome → đường lui cùng trang). Hiện hay không: moiMoChrome (một chỗ). Chế độ sửa: khoá (NUT_KHOA_KHI_SUA). */
export function NutMoChrome({ loai }) {
  const duong = duongMoChrome(location.origin);
  if (!ndHien('hien.cai.moChrome') || !duong || !moiMoChrome({ ua: navigator.userAgent, loai })) return null;
  return (
    <>
      <a className="cai-chrome" href={duong} {...ndDau('cai.and.moChrome')}>{nd('cai.and.moChrome')}</a>
      <p className="cai-nho-loi" {...ndDau('cai.and.moChrome.phu')}>{nd('cai.and.moChrome.phu')}</p>
    </>
  );
}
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

function BangAndroid({ loai }) {
  const ma = maTrinhDuyet(navigator.userAgent);
  return (
    <div className="cai-bang" data-cai="android" data-trinh-duyet={ma}>
      <ChipTrinhDuyet ma={ma} />
      <NutMoChrome loai={loai} />
      {buocAndroid(ma).map((b, i) => <Buoc key={b.k} so={i + 1} k={b.k} bien={b.bien} />)}
      <p className="cai-nho-loi" {...ndDau('cai.and.ghiChu')}>{nd('cai.and.ghiChu')}</p>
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
      <NutMoChrome loai="trinh-duyet-nho" />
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

export default function BangCaiApp({ kieu, loai, dong }) {
  const k = TIEU[kieu];
  return (
    <BangNoi tieuDe={<span {...ndDau(k)}>{nd(k)}</span>} nhan={nd(k)} dong={dong}>
      {kieu === 'ios' && <BangIphone dong={dong} />}
      {kieu === 'android' && <BangAndroid loai={loai} />}
      {kieu === 'nho' && <BangTrinhDuyet />}
    </BangNoi>
  );
}
