import { useEffect, useRef, useState } from 'react';
import { xinMa, xacMinh, luuToken, datMatKhau } from '../api.js';
import { dungCua, cuaToi, gopToi } from '../duLieuKhach.js';
import { buocSauXinMa, buocSauMa, docCoPin, kiemMatKhau, soMatKhau } from '../luongDangNhap.js';
import { loiMa } from '../noiDung/dangNhap.js';
import { cheSdt } from '../dinhDang.js';
import { nd, ndDau } from '../noiDung/nd.js';
import Chu from '../components/Chu.jsx';
import Man, { DauManCon } from '../components/Man.jsx';
import TrangTai from '../components/TrangTai.jsx';
import PinSheet from '../components/PinSheet.jsx';
import { Ico } from '../components/BieuTuong.jsx';
import { bam } from '../components/bam.js';
import { KhoiFaceId } from '../components/FaceId.jsx';
import { OMatKhau, OSdtAn, NhapLaiMatKhau } from './DangNhap.jsx';

// Tài khoản › "Mật khẩu & mã PIN" (KH-MK-1 B, thiết kế chủ quán 30.11 bản 2 — ảnh d_bm). Hợp đồng v22:
//   Mật khẩu: đã có → mật khẩu hiện tại + mới (PUT /mat-khau, token MỚI thay ngay); chưa có → chỉ ô mới. POS đòi CAN_MAT_KHAU_CU (quá 10 phút sau mã) → "Nhận mã qua Zalo" tại chỗ.
//   Mã PIN: Đổi (PinSheet hỏi PIN cũ) · Quên (mã Zalo cho CHÍNH số đang đăng nhập → đặt PIN không cần PIN cũ; chưa có mật khẩu thì tạo trước) · Đặt (chưa có / chưa biết).
const Loi = ({ chu }) => (chu ? <div className="nt-state" role="alert"><Ico ten="warning" s={16} /><div {...ndDau('mk.loi')}>{chu}</div></div> : null);
const DongPin = ({ ten, phu, chon }) => (
  <div className="menu-item acc-it mk-dong" {...bam(chon)}>
    <div className="t"><Chu k={ten} /><Chu k={phu} as="small" /></div>
    <div className="chev">›</div>
  </div>
);
/** Một việc có chờ POS: { dang, loi, lam(f) } — lỗi → lời (POS hoặc danh mục). */
function dungViec() {
  const [dang, datDang] = useState(false);
  const [loi, datLoi] = useState('');
  const lam = async (f) => { datDang(true); datLoi(''); try { await f(); } catch (e) { datLoi(e.message); } finally { datDang(false); } };
  return { dang, loi, datLoi, lam };
}

// Nhận mã Zalo tại chỗ (khách ĐANG đăng nhập): mở là xin mã; xác minh xong → token mới mang quyền "vừa xác minh" 10 phút (đặt mật khẩu / PIN không cần cái cũ).
function NhanMa({ sdt, khiXong }) {
  const [ma, datMa] = useState('');
  const [taiQuay, datTaiQuay] = useState(false);
  const v = dungViec();
  const guiMa = () => v.lam(async () => { datTaiQuay(buocSauXinMa(await xinMa(sdt)).taiQuay); });
  useEffect(() => { guiMa(); }, []);
  const xacNhan = () => v.lam(async () => { const r = await xacMinh(sdt, ma.trim()); luuToken(r.token); khiXong(); });
  return (
    <div className="card pf-card">
      <div className="otp-s" {...ndDau(taiQuay ? 'dn.ma.quay' : cheSdt(sdt) ? 'dn.ma.zalo' : 'dn.ma.zaloChung')}>{loiMa(taiQuay, sdt)}</div>
      <input className="otp-in" id="ma" aria-label={nd('dn.ma.aria')} inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="••••••" value={ma} onChange={(e) => datMa(e.target.value.replace(/\D/g, ''))} />
      <button type="button" className="checkout-btn giua" disabled={v.dang || ma.length < 6} onClick={xacNhan} {...ndDau('dn.ma.nut')}>{nd('dn.ma.nut')}</button>
      <div className="otp-re"><b {...bam(guiMa)} {...ndDau('dn.ma.guiLai')}>{nd('dn.ma.guiLai')}</b></div>
      <Loi chu={v.loi} />
    </div>
  );
}

// Khối mật khẩu. `daMa` (vừa xác minh mã) hoặc chưa có mật khẩu → chỉ ô mới. `sauKhiDat` (luồng quên PIN khi chưa có mật khẩu) thay câu "Đã đổi".
function KhoiMatKhau({ khach, daMa = false, sauKhiDat, tien = '' }) { // tien: tiền tố id (khối thứ hai của luồng quên PIN)
  const coMk = khach.co_mat_khau === true;
  const [cu, datCu] = useState('');
  const [moi, datMoi] = useState('');
  const [lai, datLai] = useState(''); // ô nhập lại: chỉ để so, không gửi
  const [xong, datXong] = useState(false);
  const [canMa, datCanMa] = useState(false);
  const [nhanMa, datNhanMa] = useState(false);
  const [vuaMa, datVuaMa] = useState(daMa);
  const v = dungViec();
  const hienCu = coMk && !vuaMa;
  const khop = soMatKhau(moi, lai) === 'khop';
  const luu = (e) => {
    e.preventDefault();
    if (v.dang || !khop) return;
    datXong(false);
    v.lam(async () => {
      const sai = kiemMatKhau(moi, khach.sdt);
      if (sai) throw new Error(nd(`loi.${sai}`));
      try {
        const r = await datMatKhau(moi, hienCu ? cu : undefined);
        luuToken(r.token); datCu(''); datMoi(''); datLai(''); datCanMa(false); datVuaMa(false); gopToi(cuaToi, { co_mat_khau: true });
        if (sauKhiDat) sauKhiDat(); else datXong(true);
      } catch (loi) { datCanMa(loi.code === 'CAN_MAT_KHAU_CU'); throw loi; }
    });
  };
  return (
    <>
      <form className="card pf-card" onSubmit={luu} noValidate>
        <OSdtAn sdt={khach.sdt} />
        {hienCu && <div className="pf-row"><Chu k="mk.cu" as="label" htmlFor={`${tien}mk-cu`} /><input id={`${tien}mk-cu`} name="current-password" type="password" autoComplete="current-password" value={cu} onChange={(e) => datCu(e.target.value)} /></div>}
        <div className="pf-row">
          <Chu k="mk.moi" as="label" htmlFor={`${tien}mk-moi`} />
          <OMatKhau id={`${tien}mk-moi`} ac="new-password" value={moi} doi={datMoi} sang={`${tien}mk-lai`} />
          <Chu k="mk.luat" as="small" />
        </div>
        <NhapLaiMatKhau id={`${tien}mk-lai`} mk={moi} lai={lai} doi={datLai} />
        <button type="submit" className="checkout-btn giua" disabled={v.dang || !khop || (hienCu && !cu)} {...ndDau(hienCu ? 'mk.doi' : 'mk.dat')}>{nd(hienCu ? 'mk.doi' : 'mk.dat')}</button>
        <Loi chu={v.loi} />
        {xong && <div className="save-ok" role="status"><Ico ten="check" s={14} /> <span {...ndDau('mk.xong')}>{nd('mk.xong')}</span></div>}
        {canMa && !nhanMa && <button type="button" className="ghost-btn" onClick={() => datNhanMa(true)} {...ndDau('mk.zalo')}>{nd('mk.zalo')}</button>}
      </form>
      {nhanMa && <NhanMa sdt={khach.sdt} khiXong={() => { datNhanMa(false); datCanMa(false); datVuaMa(true); v.datLoi(''); }} />}
    </>
  );
}

function KhoiPin({ khach }) {
  const coPin = docCoPin(khach);
  const [bang, datBang] = useState(null); // 'doi' | 'dat' — PinSheet đang mở
  const [quen, datQuen] = useState(''); // '' | 'ma' (đang nhận mã) | 'pin' (đặt PIN không PIN cũ) | 'mk' (chưa có mật khẩu — tạo SAU khi đặt PIN)
  const [loi, datLoi] = useState('');
  const mo = (b) => () => { datLoi(''); datQuen(''); datBang(b); };
  // Quên PIN: đặt PIN NGAY sau mã (token còn quyền "vừa xác minh" — PUT /mat-khau trả token mới MẤT quyền đó, v22), rồi mới tạo mật khẩu nếu chưa có (1a).
  const sauMa = () => { datQuen('pin'); datBang('dat'); };
  const daDat = useRef(false); // PIN của luồng quên đã đặt xong chưa (chạm nền bỏ bảng → chưa, không sang bước mật khẩu)
  const dongBang = (l) => {
    datBang(null); datLoi(typeof l === 'string' ? l : '');
    if (quen === 'pin') datQuen(daDat.current && buocSauMa(khach.co_mat_khau === true, true) !== 'xong' ? 'mk' : '');
    daDat.current = false;
  };
  return (
    <>
      <div className="sec-head"><Chu k="mk.pin.nhom" as="h2" /></div>
      {coPin !== false && <DongPin ten="mk.pin.doi" phu="mk.pin.doi.phu" chon={mo('doi')} />}
      {coPin !== false && <DongPin ten="mk.pin.quen" phu="mk.pin.quen.phu" chon={() => { datLoi(''); datQuen('ma'); }} />}
      {coPin === false && <Chu k="mk.pin.chua" as="div" className="mk-nho" />}
      {coPin !== true && <DongPin ten="mk.pin.dat" phu="mk.pin.dat.phu" chon={mo('dat')} />}
      {quen === 'ma' && <NhanMa sdt={khach.sdt} khiXong={sauMa} />}
      {quen === 'mk' && <KhoiMatKhau khach={khach} daMa tien="q-" sauKhiDat={() => datQuen('')} />}
      <Loi chu={loi} />
      {bang && <PinSheet doi={bang === 'doi'} dong={dongBang} khiDat={() => { daDat.current = true; }} />}
    </>
  );
}

export default function MatKhauPin({ lui }) {
  const tai = dungCua(cuaToi, { that: true });
  return (
    <Man id="matkhau">
      <DauManCon tieuDe={nd('mk.tieuDe')} lui={lui} canTrai />
      <TrangTai tai={tai}>
        {({ khach }) => (
          <>
            <KhoiFaceId sdt={khach.sdt} />
            <div className="sec-head"><Chu k="mk.nhom" as="h2" /></div>
            <KhoiMatKhau khach={khach} />
            <KhoiPin khach={khach} />
          </>
        )}
      </TrangTai>
    </Man>
  );
}
