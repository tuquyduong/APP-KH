// Chế độ sửa của /admin (KH-ADMIN-1 D1–D8) — phủ lên CHÍNH App khách khi có vé quản trị và đang bật sửa.
// NHẤN GIỮ ~0,5 giây vào chữ / ảnh ([data-nd]) mới mở bảng sửa; chạm thường App chạy như khách (KH-ADMIN-3c, bản dùng thử chủ quán duyệt 25.12 — thay bút ✎).
// Khối đang tắt vẫn thấy: viền nâu + nhãn vẽ ở MỘT lớp phủ riêng (portal) theo vị trí khối (khoiAn.js) — KHÔNG chèn phần tử vào nút do React của màn quản lý. Lệnh ghi /api/kh bị chặn ở api.js (goi); nút làm thật không qua mạng chặn ở đây theo NUT_KHOA_KHI_SUA.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { DANH_MUC } from '../noiDung/nd/index.js';
import { nd, ndNac, banDangDung, datLopNhap, datCachXem, ngheNoiDung } from '../noiDung/nd.js';
import { KHOI_AN, timKhoi } from '../noiDung/khoiAn.js';
import { dangSua, thoatQuanTri, coQuyen, docVe, layNhap, dangNoiDung, boNhap, hoiBanMoi, GIOI_HAN } from '../noiDung/khoNoiDung.js';
import { docDuongDan } from '../duongDan.js';
import { nhomCuaTrang, timChu, hoiHopLe, TIM_TOI_DA } from '../noiDung/manNhom.js';
import { cuaDon } from '../duLieuKhach.js';
import { dungKho } from '../kho.js';
import { qt, gioDeDoc, dsManDi, NUT_KHOA_KHI_SUA, NUT_CHI_TRONG_HOI_LAI, CHAN_KHI_SUA } from '../noiDung/quanTri.js';
import Thongbao from './Thongbao.jsx';
import CheDoSuaBang, { Tam, mucHien, loiKhoa, giaTriNhap, hienGiaTri, giaTriChay, tenNguoi, laToi } from './CheDoSuaBang.jsx';
import DangNoiDung, { cauXong, chuMat, chuLayLai, gopCau } from './DangNoiDung.jsx';

const MUC = new Map(DANH_MUC.map((m) => [m.khoa, m]));
const NGOAI = '.cms-lop, .cms-bar, #sheetCms, .toast';

const GIU_MS = 480, LECH_TOI_DA = 10; // nhấn giữ: đủ lâu mới mở; ngón lệch quá 10 px là đang cuộn / kéo

/** Khoá mọi phần tử [data-nd] đang THẤY trong khung .phone (bị che / ẩn / ngoài màn → bỏ; lớp nền `data-nd-nen` xét theo khối chứa) — để "Chữ của màn này" biết đang đứng ở nhóm nào. */
function quetThay(phone) {
  const p = phone.getBoundingClientRect(), ra = new Set();
  phone.querySelectorAll('[data-nd]').forEach((el) => {
    if (el.closest(NGOAI)) return;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (cx < p.left || cx > p.right || cy < p.top || cy > p.bottom) return;
    const h = document.elementFromPoint(cx, cy);
    const laNen = el.hasAttribute('data-nd-nen');
    const vung = laNen ? el.parentElement : el; // lớp nền không nhận chạm (ảnh minh hoạ Giờ vàng): thấy được khi khối chứa nó không bị che
    if (!h || !(vung === h || vung.contains(h) || h.closest('.cms-lop'))) return;
    ra.add(el.dataset.nd);
  });
  return [...ra];
}

/** Khối ngoài cùng không nhận chạm chứa `el` (lớp nền, nút đang mờ, ô khoá inert) → phần tử NHẬN chạm thay nó; `el` nhận chạm bình thường → null. */
function choNhanThay(el) {
  const inert = el.closest('[inert]');
  let c = inert ? inert.parentElement : el;
  while (c && getComputedStyle(c).pointerEvents === 'none') c = c.parentElement;
  return c === el ? null : c;
}
/** Chỗ sửa ở điểm (x, y): mục trong cùng dưới ngón tay, các lớp không nhận chạm ngay đó, rồi các khối bao ngoài. Trả { chinh, khac } — `chinh` là phần tử mở bảng; không có gì → null. */
export function timCho(phone, dich, x, y) {
  const trong = dich.closest ? dich.closest('[data-nd]') : null;
  const lop = [...phone.querySelectorAll('[data-nd]')].filter((el) => {
    if (el === trong || el.closest(NGOAI)) return false;
    const r = el.getBoundingClientRect();
    if (!(r.width && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom)) return false;
    const thay = choNhanThay(el);
    return !!thay && thay.contains(dich);
  });
  const mo = lop.filter((el) => !el.hasAttribute('data-nd-nen')).reverse(), nen = lop.filter((el) => el.hasAttribute('data-nd-nen')).reverse(); // sau trong cây = nằm trên
  const bao = [];
  for (let c = (trong || dich).parentElement; c && c !== phone; c = c.parentElement) if (c.dataset && c.dataset.nd) bao.push(c);
  const gan = [...mo, ...(trong ? [trong] : []), ...nen];
  const chinh = gan.find((el) => !el.dataset.ndKhoa) || gan[0];
  if (!chinh) return null;
  const khac = [...new Set([...gan, ...bao].filter((el) => !el.dataset.ndKhoa).map((el) => el.dataset.nd))].filter((k) => k !== chinh.dataset.nd);
  return { chinh, khac };
}

/** Khung nâu quanh khối đang tắt / "Sắp ra mắt" (toạ độ trong .phone); phần nằm ngoài khung bị cắt bởi .cms-lop. */
function quetKhoi(phone) {
  const p = phone.getBoundingClientRect(), ra = [];
  for (const khoa of Object.keys(KHOI_AN)) {
    const nac = ndNac(khoa);
    if (nac === 'mo') continue;
    timKhoi(phone, khoa).forEach((nhom) => {
      const ds = nhom.map((el) => el.getBoundingClientRect()).filter((r) => r.width >= 1 && r.height >= 1);
      if (!ds.length) return;
      const trai = Math.min(...ds.map((r) => r.left)), tren = Math.min(...ds.map((r) => r.top)), phai = Math.max(...ds.map((r) => r.right)), duoi = Math.max(...ds.map((r) => r.bottom));
      if (duoi < p.top || tren > p.bottom) return;
      ra.push({ khoa, nac, x: Math.round(trai - p.left), y: Math.round(tren - p.top), w: Math.round(phai - trai), h: Math.round(duoi - tren) });
    });
  }
  return ra;
}

export default function CheDoSua({ dsCombo, di, ds }) {
  const [bat, datBat] = useState(dangSua);
  const [nhap, datNhapBang] = useState({}); // khoá → { khoa, gia_tri, nguoi, luc, ban_goc } trên máy chủ
  const [soBan, datSoBan] = useState(() => banDangDung().so_ban);
  const [khungAn, datKhungAn] = useState([]); // khung nâu của khối đang tắt
  const [khach, datKhach] = useState(false); // 👁 Như khách: đúng bản khách đang thấy
  const [bang, datBang] = useState(null); // { loai: 'sua', khoa, khac, canhBao } | { loai: 'menu' | 'xemLai' | 'diToi' | 'chuMan' }
  const [ghiChu, datGhiChu] = useState('');
  const [dang, datDang] = useState(false);
  const [tb, datTb] = useState('');
  const luotMo = useRef(0), bangRef = useRef(null), dongNgoai = useRef(null); // luotMo, bangRef: người sửa đổi ý trong lúc chờ mạng thì bỏ lần mở đó; dongNgoai: việc làm khi chạm ra ngoài bảng sửa
  bangRef.current = bang;
  const nhapRef = useRef({}), viecRef = useRef({}), layLai = useRef({}), daBaoCat = useRef(false); // layLai: { daTra, conLai } của lần đọc nháp gần nhất
  const khoDon = dungKho(cuaDon.kho);
  const [phone, datPhone] = useState(null); // khung .phone của App — chỉ có sau lần gắn đầu
  useLayoutEffect(() => { datPhone(document.querySelector('.phone')); }, []);

  const datNhap = (b) => { nhapRef.current = b; datNhapBang(b); datLopNhap(giaTriNhap(b)); };
  const taiNhap = async (nemLoi) => {
    try {
      const d = await layNhap();
      const b = Object.fromEntries((d.nhap || []).map((x) => [x.khoa, x]));
      datSoBan(d.so_ban);
      if (d.so_ban !== banDangDung().so_ban) await hoiBanMoi();
      layLai.current = d;
      if (chuLayLai(d) && (d.daTra || !daBaoCat.current)) datTb(chuLayLai(d));
      daBaoCat.current = !!d.conLai; // "còn cất trên máy" chỉ báo một lần, không lặp mỗi lần đọc nháp
      if (!dangSua()) return b; // đã tắt / thoát trong lúc chờ → KHÔNG bật lại lớp nháp (D4)
      datNhap(b);
      return b;
    } catch (e) { if (nemLoi) throw e; datTb(e.message); return nhapRef.current; }
  };

  // cách xem: đang sửa thấy cả khối tắt; Như khách bỏ nháp; tắt sửa → về null (khách không bao giờ có)
  useLayoutEffect(() => {
    if (!bat || !phone) return undefined;
    datCachXem(khach ? 'khach' : 'sua');
    phone.classList.toggle('cms-khach', khach); phone.classList.toggle('cms-on', !khach); // Như khách: bỏ hẳn cms-on (viền, chỗ chỉ hiện khi sửa); cms-khach chỉ chừa chỗ cho thanh sửa
    return () => { datCachXem(null); phone.classList.remove('cms-khach'); };
  }, [bat, phone, khach]);

  // bật / tắt: lớp cms-on trên khung, tải nháp
  useEffect(() => {
    if (!bat || !phone) return undefined;
    phone.classList.add('cms-on');
    taiNhap();
    return () => phone.classList.remove('cms-on');
  }, [bat, phone]);

  // khung nâu: vẽ lại khi cuộn / đổi cỡ / DOM màn đổi / bản nội dung đổi (gộp một khung hình)
  useLayoutEffect(() => {
    if (!bat || !phone || khach) { datKhungAn([]); return undefined; }
    let hen = 0, cu = '';
    const ve = () => { hen = 0; const b = quetKhoi(phone), s = JSON.stringify(b); if (s !== cu) { cu = s; datKhungAn(b); } };
    const hoi = () => { if (!hen) hen = requestAnimationFrame(ve); };
    const mo = new MutationObserver((ds) => { if (ds.some((x) => !(x.target.closest ? x.target : x.target.parentElement)?.closest(NGOAI))) hoi(); });
    mo.observe(phone, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
    window.addEventListener('resize', hoi);
    phone.addEventListener('scroll', hoi, true);
    phone.addEventListener('load', hoi, true);
    phone.addEventListener('transitionend', hoi, true);
    const bo = ngheNoiDung(hoi);
    hoi();
    return () => { mo.disconnect(); window.removeEventListener('resize', hoi); phone.removeEventListener('scroll', hoi, true); phone.removeEventListener('load', hoi, true); phone.removeEventListener('transitionend', hoi, true); bo(); cancelAnimationFrame(hen); };
  }, [bat, phone, khach]);

  // nút làm thật không qua mạng (Đăng xuất, xoá trên máy): chặn ở pha bắt
  useEffect(() => {
    if (!bat || !phone) return undefined;
    const chan = (e) => {
      if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
      const el = e.target.closest && e.target.closest('[data-nd]');
      if (!el || !NUT_KHOA_KHI_SUA.includes(el.dataset.nd)) return;
      if (NUT_CHI_TRONG_HOI_LAI.includes(el.dataset.nd) && !el.closest('.hoi-xoa')) return; // chỉ mở hỏi lại → cho đi tới bước kế
      e.preventDefault(); e.stopPropagation(); datTb(CHAN_KHI_SUA);
    };
    phone.addEventListener('click', chan, true);
    phone.addEventListener('keydown', chan, true);
    return () => { phone.removeEventListener('click', chan, true); phone.removeEventListener('keydown', chan, true); };
  }, [bat, phone]);

  // nhấn giữ → mở bảng sửa; chạm thường đi thẳng tới App. Cuộn, kéo, nhả sớm → bỏ. Sau khi mở, cú "click" của chính lần giữ đó bị nuốt (không bấm nhầm nút bên dưới).
  useEffect(() => {
    if (!bat || !phone || khach) return undefined;
    let hen = 0, x0 = 0, y0 = 0, el = null, nuot = false, henNuot = 0;
    const huy = () => { clearTimeout(hen); hen = 0; if (el) el.classList.remove('cms-giu'); el = null; };
    const xuong = (e) => {
      huy(); clearTimeout(henNuot); nuot = false;
      if (e.button > 0 || !e.isPrimary || !e.target.closest || e.target.closest(NGOAI)) return;
      const cho = timCho(phone, e.target, e.clientX, e.clientY);
      if (!cho) return;
      x0 = e.clientX; y0 = e.clientY; el = cho.chinh; el.classList.add('cms-giu');
      hen = setTimeout(() => {
        huy(); nuot = true;
        if (navigator.vibrate) navigator.vibrate(15);
        viecRef.current.giu(cho.chinh.dataset.nd, cho.khac);
      }, GIU_MS);
    };
    const di2 = (e) => { if (hen && Math.hypot(e.clientX - x0, e.clientY - y0) > LECH_TOI_DA) huy(); };
    const len = () => { huy(); if (nuot) henNuot = setTimeout(() => { nuot = false; }, 400); };
    const bam = (e) => { if (!nuot) return; nuot = false; e.preventDefault(); e.stopPropagation(); };
    const menuMay = (e) => { if (e.target.closest && !e.target.closest(`${NGOAI}, input, textarea`)) e.preventDefault(); }; // bảng "Lưu ảnh / Sao chép" của máy
    phone.addEventListener('pointerdown', xuong, true);
    phone.addEventListener('contextmenu', menuMay, true);
    phone.addEventListener('scroll', huy, true);
    document.addEventListener('pointermove', di2, true);
    document.addEventListener('pointerup', len, true);
    document.addEventListener('pointercancel', len, true);
    document.addEventListener('click', bam, true);
    return () => {
      huy(); clearTimeout(henNuot);
      phone.removeEventListener('pointerdown', xuong, true); phone.removeEventListener('contextmenu', menuMay, true); phone.removeEventListener('scroll', huy, true);
      document.removeEventListener('pointermove', di2, true); document.removeEventListener('pointerup', len, true); document.removeEventListener('pointercancel', len, true); document.removeEventListener('click', bam, true);
    };
  }, [bat, phone, khach]);

  if (!phone) return null;
  if (!bat) return tb ? <Thongbao chu={tb} het={() => datTb('')} /> : null;

  const n = Object.keys(nhap).length;
  // "✕ Thoát" (chủ quán 11.12 22:15: "chưa có nút thoát chế độ admin"): tắt sửa + đăng xuất quản trị (xoá vé); nháp đã Lưu vẫn ở kho.
  const tat = () => { thoatQuanTri(); datBang(null); datKhach(false); datBat(false); datTb(qt('thoatXong')); };
  const dongBang = () => { datBang(null); datLopNhap(giaTriNhap(nhapRef.current)); };
  const moSua = async (khoa, khac = []) => {
    const cu = nhapRef.current[khoa], luot = ++luotMo.current, cho = window.location.href, bangLuc = bangRef.current;
    const hen = setTimeout(() => datTb(qt('dangMo')), 500);
    const moi = (await taiNhap())[khoa];
    clearTimeout(hen);
    if (luot !== luotMo.current || bangLuc !== bangRef.current || cho !== window.location.href || !dangSua()) return; // trong lúc chờ đã sang màn khác / bấm Như khách / mở ☰ hay chỗ khác / đóng bảng / thoát
    datKhach(false); // đang Như khách mà mở bảng sửa (từ Chữ của màn này) → về cách xem sửa để thấy chữ đang gõ
    const doi = moi && (!cu || cu.luc !== moi.luc) && !laToi(moi.nguoi, docVe()); // nháp đổi do NGƯỜI KHÁC từ lần đọc trước
    datBang({ loai: 'sua', khoa, khac, canhBao: doi ? qt('nguoiKhacLuu', { luc: moi.luc, nguoi: tenNguoi(moi.nguoi) }) : '' });
  };
  // nhóm chụp LÚC BẤM ☰ (bảng nổi che màn → quét lại sẽ rỗng): nhóm của MÀN đang đứng (kể cả mục đang ẩn vì trống) + nhóm của chỗ đang thấy (manNhom.js)
  const moMenu = () => datBang({ loai: 'menu', man: nhomCuaTrang(docDuongDan(window.location.pathname + window.location.search).trang, [...new Set(quetThay(phone).map((k) => (MUC.get(k) || {}).man).filter(Boolean))]) });
  const moChuMan = () => datBang((b) => ({ loai: 'chuMan', hoi: '', man: b.man }));
  const moXemLai = async () => { await taiNhap(); datBang({ loai: 'xemLai' }); }; // đọc lại nháp: người khác có thể vừa lưu
  const chamDong = (m) => (m.khoaBoi ? datTb(loiKhoa(m)) : moSua(m.khoa));
  viecRef.current.giu = (khoa, khac) => { const m = mucHien(MUC.get(khoa)); if (m.khoaBoi) datTb(loiKhoa(m)); else moSua(khoa, khac); };
  const doiKhach = () => { luotMo.current++; datKhach(!khach); datTb(qt(khach ? 'nhuKhachTat' : 'nhuKhachBat')); };
  const toiCho = (khoa) => {
    const el = phone.querySelector(`[data-nd="${CSS.escape(khoa)}"]`);
    if (el) { datBang(null); el.scrollIntoView({ block: 'center' }); } else datTb(qt('oMan', { man: (MUC.get(khoa) || {}).man }));
  };
  const bo = async (khoa) => { try { await boNhap(khoa); } catch (e) { if (e.status !== 404) datTb(e.message); } await taiNhap(); };
  const capNhatHet = async ({ luc, giu }) => {
    datDang(true);
    let duoc = false, r, cau;
    try { r = await dangNoiDung({ soBan, ghiChu, luc, giu }); cau = cauXong(r); duoc = true; } catch (e) { r = e; cau = e.code === 'CO_BAN_MOI_HON' ? qt('coBanMoi') : e.message; }
    await hoiBanMoi();
    layLai.current = { conLai: r.mat }; // đọc lại mà hỏng → vẫn nói đúng số nháp máy đang cất
    await taiNhap();
    if (duoc) { datGhiChu(''); datBang(null); }
    datTb(gopCau(cau, chuMat(r), (r.giuMay || layLai.current.daTra) && chuLayLai(layLai.current))); // nói SAU khi đọc lại: nháp vừa trả được thì không báo "chưa trả"
    datDang(false);
    return duoc;
  };

  let noi = null;
  if (bang && bang.loai === 'sua') {
    const m = MUC.get(bang.khoa);
    noi = (
      <Tam dong={() => (dongNgoai.current || dongBang)()}>
        <CheDoSuaBang ngoai={dongNgoai} khac={(bang.khac || []).map((k) => MUC.get(k)).filter((x) => x && !mucHien(x).khoaBoi)} moKhac={(x) => moSua(x.khoa, [m.khoa, ...bang.khac.filter((k) => k !== x.khoa)])} key={bang.khoa + (nhap[bang.khoa] ? nhap[bang.khoa].luc : '')} m={m} nhap={nhap[bang.khoa]} soBan={soBan} coSua={coQuyen('nd_sua')} canhBao={bang.canhBao}
          khiGo={(v) => datLopNhap({ ...giaTriNhap(nhapRef.current), ...(v === undefined ? {} : { [m.khoa]: v }) })} khiDaLuu={async () => { await taiNhap(); datBang((b) => (b && b.loai === 'sua' ? { ...b, canhBao: '' } : b)); }} bao={datTb} dong={dongBang} />
      </Tam>
    );
  } else if (bang && bang.loai === 'xemLai') {
    const dsNhap = Object.values(nhap);
    const dai = ghiChu.length > GIOI_HAN.ghi_chu_toi_da;
    noi = (
      <Tam dong={() => datBang(null)}>
        <div className="cs-h"><b>{dsNhap.length ? qt('xemLaiTieu', { so: dsNhap.length }) : qt('khongThayDoi')}</b><button type="button" onClick={() => datBang(null)}>{qt('dong')}</button></div>
        {dsNhap.map((x) => {
          const m = MUC.get(x.khoa);
          return (
            <div className="cs-ch" key={x.khoa} data-xem-lai={x.khoa}>
              <div className="cs-cw"><b>{m ? m.ten : x.khoa}</b><div><del>{m ? hienGiaTri(m, giaTriChay(m)) : null}</del></div><div><ins>{hienGiaTri(m, x.gia_tri)}</ins></div>
                <small>{tenNguoi(x.nguoi)} · {gioDeDoc(x.luc)}</small></div>
              <div className="cs-cb"><button type="button" onClick={() => toiCho(x.khoa)}>{qt('toiCho')}</button><button type="button" className="dg" disabled={!coQuyen('nd_sua')} onClick={() => bo(x.khoa)}>{qt('bo')}</button></div>
            </div>
          );
        })}
        {dsNhap.length > 0 && (
          <>
            <div className="cs-l">{qt('ghiChu')}</div>
            <textarea className="cs-ta" rows={2} value={ghiChu} onChange={(e) => datGhiChu(e.target.value)} aria-label={qt('ghiChu')} />
            {dai && <div className="cs-hint loi">{qt('ghiChuDai', { toiDa: GIOI_HAN.ghi_chu_toi_da })}</div>}
            {!coQuyen('nd_cap_nhat') && <div className="cs-hint loi">{qt('khongQuyenCapNhat')}</div>}
            <DangNoiDung nhap={nhap} nut={qt('capNhatBan', { so: dsNhap.length, ban: soBan + 1 })} khoa={dang || dai || !coQuyen('nd_cap_nhat')} phu={qt('capNhatGoi')} taiLai={() => taiNhap(true)} dang={capNhatHet} bao={datTb} />
          </>
        )}
      </Tam>
    );
  } else if (bang && bang.loai === 'menu') {
    const hang = [['veTrangQT', 'veTrangQTPhu', () => location.assign('/admin')], ['chuMan', 'chuManMenu', moChuMan], ['diToi', '', () => datBang({ loai: 'diToi' })], ['thoatSua', 'thoatPhu', tat]];
    noi = (
      <Tam dong={() => datBang(null)}>
        <div className="cs-h"><b>{qt('menuTieu')}</b><button type="button" onClick={() => datBang(null)}>{qt('dong')}</button></div>
        {hang.map(([ten, phu, lam]) => <button type="button" className="qn-dong" key={ten} data-menu={ten} onClick={lam}><b>{qt(ten)}</b>{phu && <small>{qt(phu)}</small>}</button>)}
      </Tam>
    );
  } else if (bang && bang.loai === 'diToi') {
    noi = (
      <Tam dong={() => datBang(null)} lop="cao">
        <div className="cs-dau"><div className="cs-h"><b>{qt('diToiTieu')}</b><button type="button" onClick={() => datBang(null)}>{qt('dong')}</button></div></div>
        <div className="cs-go">{dsManDi(ds, khoDon.dl && khoDon.dl.data, dsCombo).map((x) => <button type="button" key={x.duong} onClick={() => { datBang(null); di(x.duong); }}>{x.ten}{x.dn && <small data-dn="1">🔒 {qt('canDangNhapKhach')}</small>}</button>)}</div>
      </Tam>
    );
  } else if (bang && bang.loai === 'chuMan') {
    const hoi = bang.hoi || '';
    const dangTim = hoiHopLe(hoi);
    const ds2 = dangTim ? timChu(DANH_MUC, hoi, (m) => (nhap[m.khoa] ? nhap[m.khoa].gia_tri : giaTriChay(m))) : bang.man.flatMap((g) => DANH_MUC.filter((m) => m.man === g));
    const hien = (dangTim ? ds2.slice(0, TIM_TOI_DA) : ds2).map(mucHien);
    noi = (
      <Tam dong={() => datBang(null)} lop="cao day">
        <div className="cs-dau">
          <div className="cs-h"><b>{qt('chuManTieu', { so: ds2.length })}</b><button type="button" onClick={() => datBang(null)}>{qt('dong')}</button></div>
          <input className="cs-in cs-tim" type="search" autoComplete="off" value={hoi} placeholder={qt('chuManTim')} aria-label={qt('chuManTim')} onChange={(e) => datBang((b) => ({ ...b, hoi: e.target.value }))} />
        </div>
        <div className="cs-hint" role="status">{dangTim ? (ds2.length ? qt('chuManTimGoiY') : qt('chuManKhongThay')) : ds2.length ? qt('chuManPhu') : qt('chuManTrong')}</div>
        {hien.map((m) => (
          <div className="cs-todo" key={m.khoa} data-chu-man={m.khoa} role="button" tabIndex={0} onClick={() => chamDong(m)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); chamDong(m); } }}>
            <b>{m.khoaBoi ? '🔒 ' : nhap[m.khoa] ? '● ' : ''}{m.ten}</b><span>›</span>
            <small>{m.khoaBoi ? loiKhoa(m) : hienGiaTri(m, nhap[m.khoa] ? nhap[m.khoa].gia_tri : giaTriChay(m))}</small>
            {dangTim && <small className="cs-nhom">{m.man}</small>}
          </div>
        ))}
        {hien.length < ds2.length && <div className="cs-hint">{qt('chuManConNua', { so: ds2.length - hien.length })}</div>}
      </Tam>
    );
  }

  return createPortal(
    <>
      {!khach && n > 0 && <style>{`${Object.keys(nhap).map((k) => `.cms-on [data-nd="${CSS.escape(k)}"]`).join(',')}{outline:2px solid #B42A60}`}</style>}
      <div className="cms-lop">
        {khungAn.map((b, i) => (
          <div key={b.khoa + i} className="cms-an" data-khoi-an={b.khoa} style={{ left: b.x, top: b.y, width: b.w, height: b.h }}>
            <button type="button" onClick={() => moSua(b.khoa)} aria-label={`${(MUC.get(b.khoa) || {}).ten}: ${qt(b.nac === 'sap' ? 'choSap' : 'choAn')}`}>{qt(b.nac === 'sap' ? 'choSap' : 'choAn')}</button>
          </div>
        ))}
      </div>
      {!khach && n > 0 && <div className="cms-dai">{qt('daiNhap')}</div>}
      <div className="cms-bar show" role="toolbar" aria-label={qt('dangSua')}>
        <button type="button" className="mn" aria-label={qt('moMenu')} onClick={moMenu}>☰</button>
        <span className="cb-t">{qt(khach ? 'khachDangThay' : 'giuDeSua')}</span>
        <button type="button" className={khach ? 'kh on' : 'kh'} aria-pressed={khach} onClick={doiKhach}>{qt(khach ? 'dangNhuKhach' : 'nhuKhach')}</button>
        <button type="button" className="pri" onClick={moXemLai}>{qt('dangN', { so: n })}</button>
      </div>
      {noi}
      <Thongbao chu={tb} het={() => datTb('')} />
    </>,
    phone,
  );
}
