// Phần "làm nhanh" của trang /admin (KH-ADMIN-3b, bản dùng thử chủ quán duyệt 25.12; 26.12 "vào thao tác /admin cũ khó quá"): việc chờ đăng · tìm · bật / tắt NGAY tại đây, không phải vào Chế độ sửa.
// Gạt công tắc hoặc Lưu ở bảng sửa = NHÁP trên kho (khách chưa thấy); "Đăng cho khách" mới đổi App. Cùng cửa kho, cùng bảng sửa, cùng luật với CheDoSua — không có luật riêng ở đây.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { DANH_MUC } from '../noiDung/nd/index.js';
import { banDangDung, hopLe } from '../noiDung/nd.js';
import { layNhap, luuNhap, boNhap, dangNoiDung, layHen, hoiBanMoi, coQuyen, docVe } from '../noiDung/khoNoiDung.js';
import { timChu, hoiHopLe, TIM_TOI_DA } from '../noiDung/manNhom.js';
import { dungQuan, napQuan } from '../noiDung/lienHe.js';
import { qt, gioDeDoc, HAY_BAT_TAT, TIEN_ICH_BAT_TAT } from '../noiDung/quanTri.js';
import CheDoSuaBang, { Tam, mucHien, loiKhoa, hienGiaTri, giaTriChay, baNac, tenNguoi, laToi } from './CheDoSuaBang.jsx';
import DangNoiDung, { DanhSachHen, lichCuaKhoa, cauXong, chuDaHen } from './DangNoiDung.jsx';

const MUC = new Map(DANH_MUC.map((m) => [m.khoa, m]));
const CONG_TAC = DANH_MUC.filter((m) => m.loai === 'battat');
const NHOM = [...new Set(CONG_TAC.map((m) => m.man))].map((man) => [man, CONG_TAC.filter((m) => m.man === man)]);

const tenHay = (khoa) => HAY_BAT_TAT[khoa] || TIEN_ICH_BAT_TAT[khoa];
const tenNgan = (m) => tenHay(m.khoa) || m.ten;

/** Dấu của danh sách nháp đang hiện (khoá + giờ lưu) — để biết từ lúc xem tới lúc bấm Đăng có ai lưu thêm không. */
const dauNhap = (b) => Object.values(b).map((x) => `${x.khoa}@${x.luc}`).sort().join('|');

/** Một công tắc: tên + hai nút Bật / Tắt (hoặc hai chữ `chon` của mục; mục `baNac`: Bật · Sắp ra mắt · Ẩn). */
function HangCongTac({ m, v, nhap, khoa, dat }) {
  const hai = Array.isArray(m.chon); // mục hai kiểu (vd Kiểu Menu): giữ thứ tự như bảng sửa; công tắc thường: Bật trước
  const chu = hai ? m.chon : [qt('tat'), qt('bat')];
  const nut = m.baNac ? baNac() : (hai ? [false, true] : [true, false]).map((x) => [x, chu[x ? 1 : 0]]);
  return (
    <div className="qn-hang" data-cong-tac={m.khoa}>
      <div className="qn-ten">{tenNgan(m)}{nhap && <em>{qt('nhapNho')}</em>}</div>
      <div className={m.baNac ? 'qn-hai ba' : 'qn-hai'} role="radiogroup" aria-label={m.ten}>
        {nut.map(([x, ten]) => <button type="button" key={String(x)} role="radio" aria-checked={v === x} className={v === x ? 'on' : ''} disabled={khoa} onClick={() => v !== x && dat(m, x)}>{ten}</button>)}
      </div>
    </div>
  );
}

/** `khiDoi`: báo trang quản trị sau mỗi lần ghi (số bản, số nháp ở khối dưới đọc lại). */
export default function QuanTriNhanh({ bao, khiDoi }) {
  const [nhap, datNhap] = useState(null); // khoá → nháp trên kho; null = chưa tải
  const [soBan, datSoBan] = useState(banDangDung().so_ban);
  const [hoi, datHoi] = useState('');
  const [sua, datSua] = useState(null); // { khoa, canhBao }
  const [dang, datDang] = useState(false);
  const [hongTai, datHongTai] = useState(false);
  const [lich, datLich] = useState(null); // lịch hẹn giờ (KH-HEN-1); null = chưa đọc được → không hiện, lúc bấm Đăng vẫn đọc lại
  const nhapRef = useRef({});
  dungQuan(); // mục Hỗ trợ POS đã có thì khoá như ở Chế độ sửa

  const tai = async () => {
    const d = await layNhap();
    const b = Object.fromEntries((d.nhap || []).map((x) => [x.khoa, x]));
    if (d.so_ban !== banDangDung().so_ban) await hoiBanMoi();
    nhapRef.current = b; datSoBan(d.so_ban); datNhap(b);
    layHen().then((x) => datLich(x.data || []), () => datLich(null));
    return b;
  };
  const taiDau = () => { datHongTai(false); tai().catch((e) => { datHongTai(true); bao(e.message); }); };
  useEffect(() => { taiDau(); napQuan(); }, []);
  /** Làm một lệnh ghi rồi đọc lại kho; lỗi → hiện nguyên lời máy chủ, màn về đúng trạng thái thật. */
  const lam = async (f, xong) => {
    datDang(true);
    let duoc = false;
    try { duoc = (await f()) !== false; if (xong) bao(xong); } catch (e) { bao(e.code === 'CO_BAN_MOI_HON' ? qt('coBanMoi') : e.message); }
    await tai().catch(() => {});
    datDang(false); khiDoi();
    return duoc;
  };
  const bo = async (khoa) => { try { await boNhap(khoa); } catch (e) { if (e.status !== 404) throw e; } };
  const gat = (m, x) => lam(() => (x === giaTriChay(m) ? bo(m.khoa) : luuNhap(m.khoa, x, soBan)));
  // Chỉ đăng ĐÚNG những gì đang hiện ở khối việc chờ: đọc lại kho trước, có nháp lạ (máy khác vừa lưu) → hiện ra, không đăng.
  const dangHet = ({ luc, giu }) => lam(async () => {
    const thay = dauNhap(nhapRef.current);
    if (dauNhap(await tai()) !== thay) { bao(qt('nhapVuaDoi')); return false; }
    const r = await dangNoiDung({ soBan, luc, giu }); await hoiBanMoi(); bao(cauXong(r));
  });
  const moSua = async (m) => {
    if (m.khoaBoi) { bao(loiKhoa(m)); return; }
    const cu = nhapRef.current[m.khoa], moi = (await tai().catch(() => nhapRef.current))[m.khoa];
    datSua({ khoa: m.khoa, canhBao: moi && (!cu || cu.luc !== moi.luc) && !laToi(moi.nguoi, docVe()) ? qt('nguoiKhacLuu', { luc: moi.luc, nguoi: tenNguoi(moi.nguoi) }) : '' });
  };

  if (!nhap) return <div className="qn" id="qt-nhanh">{hongTai ? <button type="button" className="cs-pub" onClick={taiDau}>{qt('taiLai')}</button> : <div className="cs-hint">{qt('dangTai')}</div>}</div>;
  const cho = Object.values(nhap), henCua = lichCuaKhoa(lich);
  const gt = (m) => (nhap[m.khoa] && hopLe(m, nhap[m.khoa].gia_tri) ? nhap[m.khoa].gia_tri : giaTriChay(m)); // nháp sai luật: khách không bao giờ thấy → hiện giá trị đang chạy
  const hang = (m) => <HangCongTac key={m.khoa} m={m} v={gt(m)} nhap={!!nhap[m.khoa]} khoa={dang || !coQuyen('nd_sua')} dat={gat} />;
  const dangTim = hoiHopLe(hoi);
  const kq = dangTim ? timChu(DANH_MUC, hoi, gt) : [];
  const mSua = sua && MUC.get(sua.khoa);
  return (
    <div className="qn" id="qt-nhanh">
      <div className={`qn-cho${cho.length ? '' : ' trong'}`} id="qt-cho">
        <b>{cho.length ? qt('choDang', { so: cho.length }) : qt('khongCho')}</b>
        <small>{cho.length ? qt('choDangPhu') : qt('khongChoPhu', { so: soBan })}</small>
        {cho.map((x) => {
          const m = MUC.get(x.khoa);
          return (
            <div className="cs-ch" key={x.khoa} data-cho={x.khoa}>
              <div className="cs-cw"><b>{m ? tenNgan(m) : x.khoa}</b><div><del>{m ? hienGiaTri(m, giaTriChay(m)) : null}</del></div><div><ins>{hienGiaTri(m, x.gia_tri)}</ins></div><small>{tenNguoi(x.nguoi)} · {gioDeDoc(x.luc)}{chuDaHen(henCua[x.khoa])}</small></div>
              <div className="cs-cb"><button type="button" className="dg" disabled={dang || !coQuyen('nd_sua')} onClick={() => lam(() => bo(x.khoa))}>{qt('bo')}</button></div>
            </div>
          );
        })}
        {cho.length > 0 && <DangNoiDung nhap={nhap} nut={qt('dangChoKhach', { so: cho.length })} khoa={dang || !coQuyen('nd_cap_nhat')} dang={dangHet} bao={bao} ten={tenHay} />}
        {cho.length > 0 && !coQuyen('nd_cap_nhat') && <div className="cs-hint loi">{qt('khongQuyenCapNhat')}</div>}
      </div>
      <DanhSachHen lich={lich} nhap={nhap} lam={lam} khoa={dang} ten={tenHay} />
      <input className="cs-in cs-tim" type="search" autoComplete="off" value={hoi} placeholder={qt('timNhanh')} aria-label={qt('timNhanh')} onChange={(e) => datHoi(e.target.value)} />
      {dangTim ? (
        <div id="qt-tim-kq">
          <div className="cs-l">{kq.length ? qt('timThay', { so: kq.length }) : qt('chuManKhongThay')}</div>
          {kq.slice(0, TIM_TOI_DA).map(mucHien).map((m) => (m.loai === 'battat' && !m.khoaBoi ? hang(m) : (
            <button type="button" className="qn-dong" key={m.khoa} data-tim={m.khoa} onClick={() => moSua(m)}>
              <b>{m.khoaBoi ? '🔒 ' : nhap[m.khoa] ? '● ' : ''}{m.ten}</b><small>{m.khoaBoi ? loiKhoa(m) : hienGiaTri(m, gt(m))}</small><small>{m.man}</small>
            </button>
          )))}
          {kq.length > TIM_TOI_DA && <div className="cs-hint">{qt('chuManConNua', { so: kq.length - TIM_TOI_DA })}</div>}
        </div>
      ) : (
        <>
          <div className="cs-l">{qt('hayDung')}</div>
          <div id="qt-hay-dung">{Object.keys(HAY_BAT_TAT).map((x) => hang(MUC.get(x)))}</div>
          <div className="cs-l">{qt('tienIchLich')}</div>
          <div id="qt-tien-ich">{Object.keys(TIEN_ICH_BAT_TAT).map((x) => hang(MUC.get(x)))}<div className="cs-hint">{qt('tienIchLichPhu')}</div></div>
          <details className="qn-het">
            <summary>{qt('moiCongTac', { so: CONG_TAC.length })}</summary>
            {NHOM.map(([man, ds]) => <div key={man}><div className="cs-l">{man}</div>{ds.map(hang)}</div>)}
          </details>
        </>
      )}
      {mSua && createPortal( // ra khung .phone như Chế độ sửa: để trong trang cuộn thì bảng nằm tít dưới, ngoài màn
        <Tam dong={() => datSua(null)}>
          <CheDoSuaBang key={mSua.khoa + (nhap[mSua.khoa] ? nhap[mSua.khoa].luc : '')} m={mSua} nhap={nhap[mSua.khoa]} soBan={soBan} coSua={coQuyen('nd_sua')} canhBao={sua.canhBao}
            khiGo={() => {}} khiDaLuu={async () => { await tai(); khiDoi(); datSua((s) => (s ? { ...s, canhBao: '' } : s)); }} bao={bao} dong={() => datSua(null)} />
        </Tam>, document.querySelector('.phone'))}
    </div>
  );
}
