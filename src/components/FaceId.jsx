import { useEffect, useRef, useState } from 'react';
import { dungCua, cuaToi } from '../duLieuKhach.js';
import { docQuaBao } from '../luuMay.js';
import { quaCanBao } from '../quaChaoMung.js';
import { luuToken, layPasskey, dangCheDoSua } from '../api.js';
import { hoTroPasskey, batPasskey, tatTrenMay, docMay, nenMoi, ghiDaMoi } from '../passkey.js';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import { bam } from './bam.js';
import { Ico } from './BieuTuong.jsx';
import BangNoi from './BangNoi.jsx';
import Chu from './Chu.jsx';
import IcoFaceId from './IcoFaceId.jsx';
import Thongbao from './Thongbao.jsx';
import { OMatKhau, OSdtAn } from '../pages/DangNhap.jsx';
import '../giaoDien/face_id.css';

/** Máy dùng được Face ID / vân tay VÀ quán đã mở ở /admin (`hien.faceid`). Chưa biết → null: không nháy nút. Chế độ sửa: hiện theo công tắc để sửa chữ được trên mọi máy. */
export function dungFaceId() {
  const [co, datCo] = useState(null);
  useEffect(() => { let con = true; hoTroPasskey().then((c) => { if (con) datCo(c); }); return () => { con = false; }; }, []);
  return ndHien('hien.faceid') && (dangCheDoSua() || co);
}

/** Bật cho khách đang đăng nhập → { xong, loi, ma } (loi '' = khách tự đóng hộp của máy, hoặc đã bật xong). */
async function bat(sdt, matKhau) {
  try { const r = await batPasskey(sdt, matKhau); if (r.token) luuToken(r.token); return { xong: true, loi: '' }; } catch (e) { return { xong: false, ma: e.code, loi: e.code === 'HUY' ? '' : e.message }; }
}

/** Tài khoản › Mật khẩu & mã PIN: mục "Đăng nhập nhanh" ở trên cùng. Gạt sáng = khoá của máy này CÒN trên POS. Máy không dùng được / chưa tải được → không vẽ gì. */
export function KhoiFaceId({ sdt }) {
  const co = dungFaceId();
  const [on, datOn] = useState(null); // null = chưa biết
  const [dang, datDang] = useState(false);
  const [loi, datLoi] = useState('');
  const [tb, datTb] = useState('');
  const [mk, datMk] = useState(null); // null = không hỏi; chuỗi = ô mật khẩu đang mở (POS đòi mật khẩu khi bật, như đổi mật khẩu)
  useEffect(() => {
    if (!co) return undefined;
    let con = true;
    layPasskey().then((r) => { const m = docMay(); if (con) datOn(!!m && r.data.some((x) => x.id === m.id)); }, () => { if (con && dangCheDoSua()) datOn(false); });
    return () => { con = false; };
  }, [co]);
  if (!co || on === null) return null;
  const bo = () => { datMk(null); datLoi(''); }; // gạt lại khi ô mật khẩu đang mở = thôi; chỉ nút "Bật" mới gửi
  const lam = async () => {
    if (dang) return;
    datDang(true); datLoi('');
    if (on) {
      try { await tatTrenMay(); datOn(false); } catch (e) { datLoi(e.message); }
    } else {
      const r = await bat(sdt, mk || undefined);
      if (r.xong) { datOn(true); datMk(null); datTb(nd('fd.daBat')); } else if (r.ma === 'PASSKEY_CAN_MAT_KHAU') datMk(''); else datLoi(r.loi);
    }
    datDang(false);
  };
  const gui = (e) => { e.preventDefault(); if (mk) lam(); };
  const gat = () => { if (dang) return undefined; return mk === null ? lam() : bo(); };
  const phu = on ? 'fd.phu.bat' : 'fd.phu.tat';
  return (
    <>
      <div className="sec-head"><Chu k="fd.nhom" as="h2" /></div>
      <div className={`menu-item acc-it fd-dong${dang ? ' dang' : ''}`} {...bam(gat)} role="switch" aria-checked={on} aria-label={nd('fd.ten')} aria-busy={dang}>
        <div className="fd-ic"><IcoFaceId /></div>
        <div className="t"><Chu k="fd.ten" /><Chu k={phu} as="small" /></div>
        <div className={`switch${on ? ' on' : ''}`} />
      </div>
      {mk !== null && (
        <form className="card pf-card fd-mk" onSubmit={gui} noValidate>
          <OSdtAn sdt={sdt} />
          <div className="pf-row"><Chu k="fd.mk" as="label" htmlFor="fd-mk" /><OMatKhau id="fd-mk" ac="current-password" value={mk} doi={datMk} /></div>
          <button type="submit" className="checkout-btn giua" disabled={dang || !mk} {...ndDau('fd.mk.nut')}>{nd('fd.mk.nut')}</button>
        </form>
      )}
      {loi && <div className="nt-state" role="alert"><Ico ten="warning" s={16} /><div {...ndDau('fd.loi')}>{loi}</div></div>}
      <Thongbao chu={tb} het={() => datTb('')} />
    </>
  );
}

/** Mời bật MỘT lần trên mỗi máy, sau khi khách đăng nhập bằng mật khẩu (công tắc /admin `hien.faceid.moi`; luật ở passkey.nenMoi). Không mời → gọi `het` ngay, không tự hiện giữa chừng.
 * `matKhau`: mật khẩu khách VỪA gõ, chỉ ở bộ nhớ tới khi bảng đóng — để bật một chạm, không hỏi lại. */
export function MoiFaceId({ het, matKhau, trang }) {
  const co = dungFaceId();
  const dl = dungCua(cuaToi, { that: true }).dl;
  const quyet = useRef(null); // chốt một lần: true = mời, false = thôi
  const [dang, datDang] = useState(false);
  const [loi, datLoi] = useState('');
  const [tb, datTb] = useState('');
  const coQua = useRef(null); // chụp ở lần vẽ ĐẦU có /toi: BangQuaChao ghi cờ "đã báo" ngay sau đó, đọc muộn là tưởng không còn quà
  if (coQua.current === null && dl) coQua.current = !!quaCanBao(dl.khach, docQuaBao());
  if (quyet.current === null && (co === false || (co && dl))) quyet.current = co && ndHien('hien.faceid.moi') && !dangCheDoSua() && nenMoi({ trang, coQua: coQua.current });
  const moi = quyet.current === true;
  const thoi = quyet.current === false;
  useEffect(() => { if (moi) ghiDaMoi(); else if (thoi) het(); }, [moi, thoi]);
  if (tb) return <Thongbao chu={tb} het={het} />;
  if (!moi) return null;
  const batNgay = async () => {
    if (dang) return;
    datDang(true); datLoi('');
    const r = await bat(dl.khach.sdt, matKhau);
    datDang(false);
    if (r.xong) datTb(nd('fd.daBat')); else datLoi(r.loi);
  };
  return (
    <BangNoi tieuDe={<Chu k="fd.moi.t" />} nhan={nd('fd.moi.t')} dong={dang ? () => {} : het}>
      <div className="fd-moi">
        <div className="fd-ic"><IcoFaceId /></div>
        <Chu k="fd.moi.p" as="p" />
        <button type="button" className="checkout-btn giua" disabled={dang} onClick={batNgay} {...ndDau('fd.moi.bat')}>{nd('fd.moi.bat')}</button>
        <Chu k="fd.moi.sau" as="button" type="button" className="ghost-btn" disabled={dang} onClick={het} />
        {loi && <div className="nt-state" role="alert"><Ico ten="warning" s={16} /><div {...ndDau('fd.loi')}>{loi}</div></div>}
      </div>
    </BangNoi>
  );
}
