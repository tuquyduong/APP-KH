import { useState } from 'react';
import { suaHoSo } from '../api.js';
import { dungCua, cuaToi, gopToi, lamMoi } from '../duLieuKhach.js';
import { cheSdt, chiaLoiChao, hienNgaySinh, tachNgaySinh } from '../dinhDang.js';
import { bayGio, coBayGio } from '../bayGio.js';
import { XUNG_HO, tenXungHo } from '../noiDung/dangNhap.js';
import { layViTriGiao } from '../viTri.js';
import { docGhiChuGiao, GHI_CHU_DIA_CHI_TOI_DA, luuGhiChuGiao } from '../giaoHang.js';
import { boMa, dinhVi, duongBanDo, DUONG_TOI_DA, ghepDiaChi, sachDuong, tachDiaChi } from '../diaChiGiao.js';
import { NgamGps, OPhuong } from '../components/KhoiGiao.jsx';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import Chu from '../components/Chu.jsx';
import Man, { DauManCon } from '../components/Man.jsx';
import TrangTai from '../components/TrangTai.jsx';
import SoDiaChi from '../components/SoDiaChi.jsx';
import { coSo } from '../soDiaChi.js';
import { Ico } from '../components/BieuTuong.jsx';

// Thông tin cá nhân theo demo (profile): "Quán gọi bạn là" (xưng hô), Thông tin (tên, số điện thoại che giữa), Ngày sinh (nhập MỘT lần — KH-SINH-1),
// Giao hàng: sổ địa chỉ (≤ 5, v48 — components/SoDiaChi.jsx); POS chưa có sổ thì một địa chỉ như trước. Đặt / đổi mã PIN chỉ ở Tài khoản › Mật khẩu & mã PIN (KH-SUA-2 B19: bỏ lối thứ hai ở đây).
// Email + Giới tính (KH-HOSO-1, hợp đồng v30): thẻ riêng sau công tắc `hien.hoso.thongTinThem` (TẮT mặc định), chỉ gửi khoá ĐÃ SỬA, hai giá trị chỉ ở POS (không lưu trên máy).
// Bỏ: hoá đơn công ty, quên PIN bằng OTP, thiết bị đăng nhập, xoá tài khoản — POS chưa có cửa.
// Mọi nút lưu cùng đi `suaHoSo({ khoá_đổi })`: thân PUT /toi chỉ có khoá đang sửa.

/** Một thẻ lưu: { dang, loi, xong, luu(truong) → true nếu POS nhận }. `khiXong(khach)` nhận hồ sơ POS trả về; `khiLoi(e)` trả true = đã xử lý, không hiện lỗi. */
function dungLuu(khiXong, khiLoi) {
  const [tt, datTt] = useState({ dang: false, loi: '', xong: false });
  async function luu(truong) {
    datTt({ dang: true, loi: '', xong: false });
    try { const r = await suaHoSo(truong); khiXong(r.khach || {}); datTt({ dang: false, loi: '', xong: true }); return true; } catch (e) { datTt({ dang: false, loi: khiLoi && khiLoi(e) ? '' : e.message, xong: false }); return false; }
  }
  return { ...tt, luu, boXong: () => datTt((t) => ({ ...t, xong: false })) };
}
// `chu` = KHOÁ nội dung của câu báo đã lưu; lỗi là lời POS (hoặc câu lỗi chung của khung).
const Bao = ({ s, chu }) => (
  <>
    {s.loi && <div className="nt-state" role="alert"><Ico ten="warning" s={16} /><div {...ndDau('hs.loi')}>{s.loi}</div></div>}
    {s.xong && <div className="save-ok" role="status"><Ico ten="check" s={14} /> <span {...ndDau(chu)}>{nd(chu)}</span></div>}
  </>
);

function XungHo({ ho, doi }) {
  const s = dungLuu(doi);
  const { dau, coBuoi, xung, ten } = chiaLoiChao(coBayGio() ? bayGio() : '', tenXungHo(ho.xung_ho), ho.ten);
  return (
    <div className="card pf-card">
      <Chu k="hs.xh.t" as="div" className="tt" />
      <div className="pf-chips" {...ndDau('hs.xh.chu')}>
        {XUNG_HO.map((x) => <button key={x.ma} type="button" className={ho.xung_ho === x.ma ? 'on' : ''} disabled={s.dang} onClick={() => ho.xung_ho !== x.ma && s.luu({ xung_ho: x.ma })}>{x.ten}</button>)}
      </div>
      <div className="pf-prev"><Ico ten="chat" s={14} /> <span {...ndDau('chao.dau')}>“{dau}{coBuoi ? ',' : ''} {xung && <b>{xung}</b>}{xung && ten ? ' ' : ''}{ten}!”</span></div>
      <Bao s={s} chu="hs.xh.daLuu" />
    </div>
  );
}

function SuaTen({ ho, doi }) {
  const [ten, datTen] = useState(ho.ten || '');
  const s = dungLuu((khach) => { datTen(khach.ten ?? ten.trim()); doi(khach); });
  return (
    <div className="card pf-card">
      <Chu k="hs.ten.t" as="div" className="tt" />
      <div className="pf-row">
        <Chu k="hs.ten.nhan" as="label" htmlFor="ten-toi" />
        <input id="ten-toi" {...ndDau('hs.khach')} value={ten} onChange={(e) => { datTen(e.target.value); s.boXong(); }} />
      </div>
      <div className="hq-btns"><button type="button" className="hq-b" disabled={s.dang || !ten.trim()} onClick={() => s.luu({ ten: ten.trim() })} {...ndDau('hs.ten.nut')}>{nd('hs.ten.nut')}</button></div>
      <Bao s={s} chu="hs.ten.daLuu" />
      <div className="pf-row">
        <Chu k="hs.sdt.nhan" as="label" />
        <div className="pf-lock" {...ndDau('hs.khach')}>{cheSdt(ho.sdt)}</div>
        <Chu k="hs.sdt.phu" as="small" />
      </div>
    </div>
  );
}

/** Ngày sinh nhập MỘT lần (hợp đồng v9): chưa có → ô chọn ngày + hỏi lại + Lưu; đã có → chỉ xem (quán sửa ở POS). Không lưu trên máy. */
function NgaySinh({ ho, doi }) {
  const [v, datV] = useState('');
  const [hoi, datHoi] = useState(false);
  // NGAY_SINH_DA_CO (máy khác vừa nhập): đọc lại /toi, thẻ chuyển sang chế độ xem với ngày POS đang giữ — không hiện lỗi.
  const s = dungLuu((khach) => doi({ ...khach, ngay_sinh: khach.ngay_sinh ?? v }), (e) => e.code === 'NGAY_SINH_DA_CO' && (lamMoi([cuaToi]), true));
  const homNay = bayGio().slice(0, 10); // ngày lịch VN, chỉ để chặn ngày tương lai; tuổi do POS chặn
  const hopLe = !!tachNgaySinh(v) && v <= homNay;
  const gui = () => { datHoi(false); return s.luu({ ngay_sinh: v }); };
  const daCo = hienNgaySinh(ho.ngay_sinh);
  return (
    <div className="card pf-card">
      <Chu k="hs.ns.t" as="div" className="tt" />
      {daCo ? (
        <>
          <div className="pf-lock pf-ns-xem" {...ndDau('hs.khach')}>{daCo}</div>
          <Chu k="hs.ns.suaQuay" as="div" className="pf-note" />
        </>
      ) : hoi ? (
        <div className="pf-xn">
          <div className="pf-note" {...ndDau('hs.ns.hoi')}>{nd('hs.ns.hoi', { ngay: hienNgaySinh(v) })}</div>
          <div className="hq-btns"><button type="button" className="hq-b" disabled={s.dang} onClick={gui} {...ndDau('hs.ns.luu')}>{nd('hs.ns.luu')}</button><button type="button" className="hq-b ghost" onClick={() => datHoi(false)} {...ndDau('hs.ns.suaLai')}>{nd('hs.ns.suaLai')}</button></div>
        </div>
      ) : (
        <>
          <div className="pf-row">
            <Chu k="hs.ns.nhan" as="label" htmlFor="ngay-sinh" />
            <input id="ngay-sinh" type="date" max={homNay} value={v} onChange={(e) => { datV(e.target.value); s.boXong(); }} />
            <Chu k="hs.ns.goiY" as="small" />
          </div>
          <div className="hq-btns"><button type="button" className="hq-b" disabled={s.dang || !hopLe} onClick={() => datHoi(true)} {...ndDau('hs.ns.luu')}>{nd('hs.ns.luu')}</button></div>
        </>
      )}
      <Bao s={s} chu="hs.ns.daLuu" />
    </div>
  );
}

const EMAIL_TOI_DA = 120;
/** Kiểm sơ bộ trước khi gửi (chỉ để nhắc): một dấu @, có chữ hai bên, không khoảng trắng, ≤ EMAIL_TOI_DA. POS mới là bên quyết định (EMAIL_SAI). */
export const emailSoBo = (s) => { const t = String(s ?? '').trim(); const [a, b, ...du] = t.split('@'); return t.length <= EMAIL_TOI_DA && !!a && !!b && !du.length && !/\s/.test(t); };
// Mã giới tính của hợp đồng v30 (nu · nam · khac · khong_noi) ↔ khoá chữ ở danh mục.
const GIOI_TINH = [{ ma: 'nu', khoa: 'hs.gt.nu' }, { ma: 'nam', khoa: 'hs.gt.nam' }, { ma: 'khac', khoa: 'hs.gt.khac' }, { ma: 'khong_noi', khoa: 'hs.gt.khongNoi' }];

/** Báo lỗi một ô (khoá chữ ở danh mục). */
const LoiO = ({ khoa }) => <div className="nt-state" role="alert"><Ico ten="warning" s={16} /><div {...ndDau(khoa)}>{nd(khoa)}</div></div>;

/** Email + Giới tính, không bắt buộc. Ô chỉ giữ chữ khách ĐÃ GÕ / ĐÃ CHỌN (null / undefined = chưa đụng → hiện hồ sơ POS hiện tại, kể cả khi quầy sửa giữa chừng).
 *  Chỉ gửi khoá khách đã đổi; email để trống khi đã có → hỏi lại rồi gửi `null`; POS từ chối thì ô đang gõ GIỮ nguyên. */
function ThongTinThem({ ho, doi }) {
  const [em, datEm] = useState(null);
  const [gtChon, datGt] = useState(undefined);
  const [loiEm, datLoiEm] = useState(false);
  const [loiGt, datLoiGt] = useState(false);
  const [hoi, datHoi] = useState(false);
  const s = dungLuu((khach) => { datEm(null); datGt(undefined); datHoi(false); datLoiEm(false); datLoiGt(false); doi(khach); }, (e) => {
    if (e.code === 'EMAIL_SAI') datLoiEm(true);
    else if (e.code === 'GIOI_TINH_SAI') datLoiGt(true);
    else return false;
    return true;
  });
  const emHien = em ?? (ho.email || '');
  const gt = gtChon === undefined ? (ho.gioi_tinh || null) : gtChon;
  const emMoi = emHien.trim().toLowerCase();
  const doiEm = emMoi !== (ho.email || '');
  const doiGt = gt !== (ho.gioi_tinh || null);
  const gui = () => { datHoi(false); return s.luu({ ...(doiEm ? { email: emMoi || null } : {}), ...(doiGt ? { gioi_tinh: gt } : {}) }); };
  // Sơ bộ chỉ NHẮC: lần bấm đầu hiện nhắc, bấm lần nữa thì gửi để POS quyết (loiEm còn bật).
  const bam = () => {
    if (doiEm && emMoi && !loiEm && !emailSoBo(emMoi)) datLoiEm(true);
    else if (doiEm && !emMoi) datHoi(true);
    else gui();
  };
  return (
    <div className="card pf-card">
      <Chu k="hs.tt.t" as="div" className="tt" />
      <div className="pf-row">
        <Chu k="hs.em.nhan" as="label" htmlFor="email-toi" />
        <input id="email-toi" type="email" inputMode="email" autoComplete="email" maxLength={EMAIL_TOI_DA} {...ndDau('hs.khach')} value={emHien} onChange={(e) => { datEm(e.target.value); datLoiEm(false); datHoi(false); s.boXong(); }} />
        <Chu k="hs.em.goiY" as="small" />
        {loiEm && <LoiO khoa="hs.em.sai" />}
      </div>
      <div className="pf-row">
        <Chu k="hs.gt.nhan" as="label" />
        <div className="pf-chips">
          {GIOI_TINH.map((g) => <button key={g.ma} type="button" className={gt === g.ma ? 'on' : ''} aria-pressed={gt === g.ma} disabled={s.dang || hoi} {...ndDau(g.khoa)} onClick={() => { datGt(g.ma); datLoiGt(false); s.boXong(); }}>{nd(g.khoa)}</button>)}
        </div>
        {loiGt && <LoiO khoa="hs.gt.loi" />}
      </div>
      {hoi ? (
        <div className="pf-xn">
          <div className="pf-note" {...ndDau('hs.em.goHoi')}>{nd('hs.em.goHoi', { email: ho.email })}</div>
          <div className="hq-btns"><button type="button" className="hq-b" disabled={s.dang} onClick={gui} {...ndDau('hs.em.go')}>{nd('hs.em.go')}</button><button type="button" className="hq-b ghost" onClick={() => { datEm(null); datHoi(false); }} {...ndDau('hs.em.giu')}>{nd('hs.em.giu')}</button></div>
        </div>
      ) : (
        <div className="hq-btns">
          <button type="button" className="hq-b" disabled={s.dang || (!doiEm && !doiGt)} onClick={bam} {...ndDau('hs.tt.nut')}>{nd('hs.tt.nut')}</button>
          {gt && <button type="button" className="hq-b ghost" disabled={s.dang} onClick={() => { datGt(null); datLoiGt(false); s.boXong(); }} {...ndDau('hs.gt.bo')}>{nd('hs.gt.bo')}</button>}
        </div>
      )}
      <Bao s={s} chu="hs.tt.daLuu" />
    </div>
  );
}

// KH-GIAO-TK-2 (chủ quán 08.12 07:21, cách A): Giao hàng ở Hồ sơ như khối "Giao đến" — vị trí KHOÁ (mã không hiện cho khách, KH-MUA-4; chỉ đổi khi lấy lại / bỏ),
// hai ô sửa được (số nhà, đường · Phường / Xã). Lưu = ghepDiaChi (mã ĐẦU) — cùng dạng với đơn giao. Vị trí: viTri.js + dinhVi (không đường thứ hai).
/** Chữ ô đường khách gõ / dán → { duong, ma } (mã Plus Code dán vào ô được tách ra thành vị trí). Hàm thuần. */
export const tachMaDuong = (v) => { const ma = boMa(v) !== String(v || '').trim() ? tachDiaChi(v, 999).ma : ''; return { duong: ma ? boMa(v) : v, ma }; };

function DiaChi({ ho, doi }) {
  const dau = () => { const t = tachDiaChi(ho.dia_chi || ''); return { duong: t.duong, phuong: t.phuong, dv: t.ma ? { ma: t.ma, gps: null } : null }; };
  const [o, datO] = useState(() => ({ ...dau(), ghiChu: docGhiChuGiao() }));
  const [vt, datVt] = useState(''); // '' | 'dang' | 'TU_CHOI' | 'LOI'
  const s = dungLuu((khach) => { const t = tachDiaChi(khach.dia_chi || ''); datO((y) => ({ ...y, duong: t.duong, phuong: t.phuong, dv: t.ma ? { ma: t.ma, gps: null } : null })); doi(khach); });
  const dat = (x) => { datO((y) => ({ ...y, ...x })); s.boXong(); };
  const layViTri = () => {
    if (vt === 'dang') return;
    datVt('dang');
    layViTriGiao().then((v) => {
      if (v.loi) { datVt(v.loi === 'TU_CHOI' ? 'TU_CHOI' : 'LOI'); return; }
      datVt(''); dat({ dv: dinhVi(v) });
    });
  };
  const goDuong = (v) => { const t = tachMaDuong(v); dat(t.ma ? { duong: t.duong, dv: { ma: t.ma, gps: null } } : { duong: v }); };
  const luu = () => {
    const duong = sachDuong(o.duong), ma = o.dv && o.dv.ma;
    luuGhiChuGiao(o.ghiChu); // KH-GIAO-TK-3: chỉ trên máy tới khi POS có sổ địa chỉ
    s.luu({ dia_chi: duong || o.phuong || ma ? ghepDiaChi({ duong, phuong: o.phuong, ma }) : '' });
  };
  const kBao = vt === 'TU_CHOI' ? 'gh.viTri.tuChoi' : vt === 'LOI' ? 'gh.viTri.loi' : '';
  const coGps = ndHien('hien.gh.gps');
  const banDo = o.dv && o.dv.gps ? duongBanDo(o.dv.gps) : '';
  return (
    <div className="card pf-card gh-khoi">
      <Chu k="hs.dc.t" as="div" className="tt" />
      {o.dv ? (
        <div className="gh-da-wrap">
          <div className="gh-da">
            <Ico ten="check" s={16} /><Chu k="gh.da" />
            <Chu k="gh.boViTri" as="button" type="button" className="gh-bo-vi-tri" onClick={() => dat({ dv: null })} />
          </div>
          {(banDo || coGps) && (
            <div className="gh-da-nut">
              {banDo && <a className="gh-ghim gh-ban-do" href={banDo} target="_blank" rel="noopener" {...ndDau('gh.banDo')}><Ico ten="pin" s={16} />{nd('gh.banDo')}</a>}
              {coGps && <Chu k="hs.dc.layLai" as="button" type="button" className="gh-bo-vi-tri hs-lay-lai" onClick={layViTri} />}
            </div>
          )}
        </div>
      ) : coGps && (
        <button type="button" className="gh-gps" aria-disabled={vt === 'dang'} onClick={layViTri}>
          {vt === 'dang' ? <span className="cho-xoay" aria-hidden="true" /> : <NgamGps />}<Chu k={vt === 'dang' ? 'gh.gps.dang' : 'gh.gps'} />
        </button>
      )}
      {kBao && <div className="gh-bao gh-bao-vi-tri" role="alert"><Ico ten="warning" s={16} /><span {...ndDau(kBao)}>{nd(kBao)}</span></div>}
      <div className="pf-row">
        <Chu k="hs.dc.nhan" as="label" htmlFor="dia-chi-toi" />
        <input id="dia-chi-toi" className="gh-dia-chi" autoComplete="address-line1" maxLength={DUONG_TOI_DA} placeholder={nd('gh.diaChi.goiY')} {...ndDau('hs.khach')} value={o.duong} onChange={(e) => goDuong(e.target.value)} />
        {!o.dv && <Chu k="hs.dc.ma" as="small" />}
      </div>
      {/* Đã có vị trí → Ahamove ghim theo vị trí, không cần Phường (chủ quán 08.12 07:38); Phường đã lưu vẫn giữ trong địa chỉ. */}
      {!o.dv && <div className="pf-row"><Chu k="gh.phuong" as="label" /><OPhuong gt={o.phuong} chon={(p) => dat({ phuong: p })} /></div>}
      <div className="pf-row">
        <Chu k="gh.ghiChu" as="label" htmlFor="ghi-chu-giao" />
        <input id="ghi-chu-giao" className="gh-ghi-chu" maxLength={GHI_CHU_DIA_CHI_TOI_DA} placeholder={nd('hs.dc.ghiChu.goiY')} {...ndDau('hs.dc.ghiChu.goiY')} value={o.ghiChu} onChange={(e) => dat({ ghiChu: e.target.value })} />
      </div>
      <div className="pf-row"><Chu k="hs.dc.goiY" as="small" /></div>
      <div className="hq-btns"><button type="button" className="hq-b" disabled={s.dang} onClick={luu} {...ndDau('hs.dc.nut')}>{nd('hs.dc.nut')}</button></div>
      <Bao s={s} chu="hs.dc.daLuu" />
    </div>
  );
}

export default function HoSo({ lui }) {
  const tai = dungCua(cuaToi, { that: true }); // ô sửa cần hồ sơ thật (sdt, địa chỉ): bản tóm tắt trên máy không đủ
  const doi = (k) => gopToi(cuaToi, k); // hồ sơ POS vừa trả → gộp vào kho chung: thẻ xem trước, Trang chủ, Tài khoản đổi theo, không gọi lại
  return (
    <Man id="profile">
      <DauManCon canTrai tieuDe={nd('hs.tieuDe')} phu={nd('hs.phu')} lui={lui} />
      <TrangTai tai={tai}>
        {({ khach: ho }) => (
          <>
            <XungHo ho={ho} doi={doi} />
            <SuaTen ho={ho} doi={doi} />
            {ndHien('hien.hoso.thongTinThem') && <ThongTinThem ho={ho} doi={doi} />}
            <NgaySinh ho={ho} doi={doi} />
            {coSo(ho) ? <SoDiaChi ho={ho} doi={doi} /> : <DiaChi ho={ho} doi={doi} />} {/* v48: POS có sổ địa chỉ → sổ; POS cũ → một ô như trước */}
          </>
        )}
      </TrangTai>
    </Man>
  );
}
