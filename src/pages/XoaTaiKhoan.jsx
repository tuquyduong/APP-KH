import { useCallback, useEffect, useRef, useState } from 'react';
import { layTruocKhiXoa, xoaTaiKhoan, xinMa } from '../api.js';
import { dungCua, cuaToi } from '../duLieuKhach.js';
import { dinhDangGia, dinhDangSo, dinhDangNgay } from '../dinhDang.js';
import { buocSauXinMa } from '../luongDangNhap.js';
import { GIAY_CHO_GUI_LAI, loiMa } from '../noiDung/dangNhap.js';
import { nd, ndDau, ndPhan } from '../noiDung/nd.js';
import Chu from '../components/Chu.jsx';
import Man, { DauManCon } from '../components/Man.jsx';
import TrangTai from '../components/TrangTai.jsx';
import { Ico } from '../components/BieuTuong.jsx';
import { OMatKhau, OSdtAn } from './DangNhap.jsx';
import '../giaoDien/chinh_sach.css';

// Tài khoản › "Xoá tài khoản" (KH-IOS-WEB-2 B — Apple 5.1.1(v), hợp đồng ĐÃ HẸN XOA-TK-1). Mở màn → GET /toi/truoc-khi-xoa; POS chưa có cửa (mọi 404) → "đang tạm đóng".
// Xoá xong (`da_xoa: true`) → App đăng xuất như bấm "Đăng xuất" + quên số máy nhớ (`xoaXong`), rồi hiện DaXoaTaiKhoan.
const CHAN_BIET = ['CON_DON_DANG_LAM', 'TK_GIA_DINH'];
const duong = (x) => typeof x === 'number' && Number.isFinite(x) && x > 0;

/** Những thứ khách sẽ MẤT — chỉ dòng có giá trị: [khoá nội dung, chỗ điền, phần ghi tiếp cùng dòng?]. */
export function dongSeMat(dl) {
  const d = [];
  // Quà chào mừng NẰM TRONG số dư ví (hợp đồng v32 / v40) → ghi cùng dòng: "Số dư ví: 30.000đ (trong đó Quà chào mừng: 30.000đ)" (KH-SUA-THU-1 N2, chủ quán 21:45 11.12).
  // Quà chỉ ghi khi POS gửi số > 0; ví không còn số dư thì không có quà để mất.
  const qua = dl.qua_chao_mung && typeof dl.qua_chao_mung === 'object' && duong(dl.qua_chao_mung.so_tien) ? dl.qua_chao_mung.so_tien : 0;
  if (duong(dl.so_du_vi)) d.push(['xtk.mat.vi', { so: dinhDangGia(dl.so_du_vi) }, ...(qua ? [['xtk.mat.quaChao', { so: dinhDangGia(qua) }]] : [])]);
  if (duong(dl.diem)) d.push(['xtk.mat.diem', { so: dinhDangSo(dl.diem) }]);
  if (duong(dl.voucher_chua_dung)) d.push(['xtk.mat.voucher', { so: dinhDangSo(dl.voucher_chua_dung) }]);
  if (duong(dl.qua_hien_vat_cho_nhan)) d.push(['xtk.mat.quaDoi', { so: dinhDangSo(dl.qua_hien_vat_cho_nhan) }]); // XOA-TB-1 (hợp đồng v46): quà đổi điểm chờ nhận; POS cũ chưa có trường → bỏ qua
  const the = dl.the;
  if (the && typeof the === 'object' && the.hang_ten) d.push(the.het_han ? ['xtk.mat.theHan', { hang: the.hang_ten, het: dinhDangNgay(String(the.het_han).slice(0, 10)) }] : ['xtk.mat.the', { hang: the.hang_ten }]);
  for (const g of Array.isArray(dl.goi_tra_truoc_con) ? dl.goi_tra_truoc_con : []) if (g && g.ten && duong(g.con_lai)) d.push(['xtk.mat.goi', { ten: g.ten, so: dinhDangSo(g.con_lai) }]);
  return d;
}

function NoiDungXoa({ dl, khach, xoaXong }) {
  const coMk = khach.co_mat_khau === true;
  const [hieu, datHieu] = useState(false);
  const [mk, datMk] = useState('');
  const [ma, datMa] = useState('');
  const [daGui, datDaGui] = useState(false);
  const [taiQuay, datTaiQuay] = useState(false);
  const [conLai, datConLai] = useState(0);
  const [dang, datDang] = useState(false);
  const [loi, datLoi] = useState('');
  const ban = useRef(false); // đang gửi: cờ đồng bộ (state còn cũ trong cùng một lượt bấm) — không gửi hai lần
  useEffect(() => {
    if (conLai <= 0) return undefined;
    const h = setTimeout(() => datConLai((c) => c - 1), 1000);
    return () => clearTimeout(h);
  }, [conLai]);
  async function lam(viec) {
    if (ban.current) return;
    ban.current = true; datDang(true); datLoi('');
    try { await viec(); } catch (e) { datLoi(e.message); } finally { ban.current = false; datDang(false); }
  }
  const guiMa = () => lam(async () => { datTaiQuay(buocSauXinMa(await xinMa(khach.sdt)).taiQuay); datDaGui(true); datConLai(GIAY_CHO_GUI_LAI); });
  const xoa = () => lam(async () => {
    const r = await xoaTaiKhoan({ xac_nhan: 'XOA', ...(coMk ? { mat_khau: mk } : { ma: ma.trim() }) });
    if (!r || r.da_xoa !== true) throw new Error(nd('loi.chung'));
    xoaXong();
  });
  if (dl.chan) return <div className="card pf-card"><div className="xtk-lydo" role="alert" {...ndDau(CHAN_BIET.includes(dl.chan) ? `xtk.chan.${dl.chan}` : 'xtk.chan.khac')}>{nd(CHAN_BIET.includes(dl.chan) ? `xtk.chan.${dl.chan}` : 'xtk.chan.khac')}</div></div>;
  const mat = dongSeMat(dl);
  const du = coMk ? !!mk : ma.trim().length === 6;
  return (
    <div className="card pf-card">
      <Chu k="xtk.mat.tieuDe" as="h3" />
      {mat.length ? <ul className="xtk-mat">{mat.map(([k, b, them]) => <li key={k + JSON.stringify(b)}><span {...ndDau(k)}>{nd(k, b)}</span>{them && <>{' '}<span {...ndDau(them[0])}>{nd(them[0], them[1])}</span></>}</li>)}</ul> : <Chu k="xtk.mat.khongCo" as="div" className="xtk-lydo" />}
      <Chu k={mat.length ? 'xtk.mat.cuoi' : 'xtk.mat.cuoiRong'} as="p" className="xtk-cuoi" />
      <label className="dy-o xtk-hieu"><input type="checkbox" checked={hieu} onChange={(e) => datHieu(e.target.checked)} /><span {...ndDau('xtk.hieu')}>{nd('xtk.hieu')}</span></label>
      {coMk ? (
        <div className="pf-row">
          <Chu k="xtk.mk" as="label" htmlFor="xtk-mat-khau" />
          <OSdtAn sdt={String(khach.sdt || '')} />
          <OMatKhau id="xtk-mat-khau" ac="current-password" value={mk} doi={datMk} />
        </div>
      ) : (
        <>
          <button type="button" className="ghost-btn" disabled={dang || conLai > 0} onClick={guiMa} {...ndDau(daGui ? 'dn.ma.guiLai' : 'xtk.guiMa')}>
            {daGui ? nd('dn.ma.guiLai') : nd('xtk.guiMa')}{conLai > 0 && ndPhan('dn.ma.guiLaiSau', { giay: conLai })}
          </button>
          {daGui && <div className="otp-s" {...ndDau(taiQuay ? 'dn.ma.quay' : 'dn.ma.zalo')}>{loiMa(taiQuay, khach.sdt)}</div>}
          <input className="otp-in" aria-label={nd('dn.ma.aria')} inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="••••••" value={ma} onChange={(e) => datMa(e.target.value.replace(/\D/g, ''))} />
        </>
      )}
      <button type="button" className="checkout-btn giua xtk-nut" disabled={dang || !hieu || !du} onClick={xoa} {...ndDau('xtk.nut')}>{nd('xtk.nut')}</button>
      {loi && <div className="nt-state xtk-loi" role="alert"><Ico ten="warning" s={16} /><div {...ndDau('xtk.loi')}>{loi}</div></div>}
    </div>
  );
}

export default function XoaTaiKhoan({ lui, moHoTro, xoaXong }) {
  const toi = dungCua(cuaToi, { that: true });
  const [tai, datTai] = useState({ dl: null, loi: '', tamDong: false, dangTai: true });
  const taiLai = useCallback(() => {
    datTai((t) => ({ ...t, loi: '', dangTai: true }));
    layTruocKhiXoa().then(
      (dl) => datTai({ dl, loi: '', tamDong: false, dangTai: false }),
      // 404 = POS chưa có cửa: JSON (KHONG_TIM_THAY) hay trang của máy chủ đều là "chưa mở"
      (e) => datTai({ dl: null, loi: e.message, tamDong: e.status === 404, dangTai: false }),
    );
  }, []);
  useEffect(() => { taiLai(); }, [taiLai]);
  const khach = toi.dl && toi.dl.khach;
  return (
    <Man id="xoatk">
      <DauManCon tieuDe={nd('xtk.tieuDe')} lui={lui} />
      {tai.tamDong ? (
        <div className="card pf-card">
          <Chu k="xtk.tamDong" as="p" className="xtk-lydo" />
          <button type="button" className="checkout-btn giua" onClick={moHoTro} {...ndDau('xtk.hoTro')}>{nd('xtk.hoTro')}</button>
        </div>
      ) : (
        <TrangTai tai={{ dl: tai.dl && khach ? tai.dl : null, loi: tai.loi || toi.loi, dangTai: tai.dangTai || toi.dangTai, taiLai: tai.loi ? taiLai : toi.taiLai }}>
          {(dl) => <NoiDungXoa dl={dl} khach={khach} xoaXong={xoaXong} />}
        </TrangTai>
      )}
    </Man>
  );
}

/** Màn sau khi xoá xong (App giữ cờ `daXoa` vì trang /taikhoan/xoa cần đăng nhập — đăng xuất xong nó bị gỡ). */
export function DaXoaTaiKhoan({ ve }) {
  return (
    <div className="xtk-xong" role="dialog" aria-modal="true" aria-labelledby="xtk-xong-t">
      <Chu k="xtk.xong.tieuDe" as="h1" id="xtk-xong-t" />
      <Chu k="xtk.xong.p" as="p" />
      <button type="button" className="checkout-btn giua" onClick={ve} {...ndDau('xtk.xong.nut')}>{nd('xtk.xong.nut')}</button>
    </div>
  );
}
