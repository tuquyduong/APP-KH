import { useEffect, useRef, useState } from 'react';
import { soNgayThang } from '../kehoachLap.js';
import { nd } from '../noiDung/nd.js';
import { CAO, ganLan } from '../lanSo.js';

// Bánh xoay (KH-UI-5c): cột số vuốt được, dừng ở dòng giữa; phím ↑ ↓ cũng đổi. Không dùng ô giờ AM/PM của trình duyệt.
const pad = (n) => String(n).padStart(2, '0');
export const DS_GIO = Array.from({ length: 24 }, (_, i) => pad(i));
export const DS_PHUT = Array.from({ length: 12 }, (_, i) => pad(i * 5));
export const DS_NGAY = Array.from({ length: 31 }, (_, i) => String(i));

function Cot({ ds, gtri, doi, nhan }) {
  const ref = useRef(null), hen = useRef(0);
  const moi = useRef(null);
  moi.current = { gtri, doi, ds }; // cuộn trễ 90 ms phải dùng giá trị MỚI NHẤT, không phải bản của lần vẽ cũ
  const chi = Math.max(0, ds.indexOf(gtri));
  useEffect(() => { const e = ref.current; if (e && !e.dangTroi && Math.round(e.scrollTop / CAO) !== chi) e.scrollTop = chi * CAO; }, [chi]);
  useEffect(() => { // lanSo.js báo: vừa thả tay → nhận ngay số sẽ dừng; trôi xong → cột đứng đúng giá trị thật
    const e = ref.current;
    const chonSo = (v) => { const { gtri: g, doi: f, ds: d } = moi.current, x = d[v.detail]; if (x !== undefined && x !== g) f(x); };
    const veDung = () => { clearTimeout(hen.current); e.scrollTop = Math.max(0, moi.current.ds.indexOf(moi.current.gtri)) * CAO; };
    e.addEventListener('chon-so', chonSo); e.addEventListener('lan-xong', veDung);
    return () => { clearTimeout(hen.current); e.removeEventListener('chon-so', chonSo); e.removeEventListener('lan-xong', veDung); };
  }, []);
  const khiCuon = (e) => {
    const t = e.currentTarget;
    clearTimeout(hen.current);
    if (t.dangTroi) return;
    hen.current = setTimeout(() => { const x = ds[Math.min(ds.length - 1, Math.max(0, Math.round(t.scrollTop / CAO)))]; if (x !== moi.current.gtri) moi.current.doi(x); }, 90);
  };
  const phim = (e) => {
    const b = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
    if (b) { e.preventDefault(); doi(ds[Math.min(ds.length - 1, Math.max(0, chi + b))]); }
  };
  return (
    <div className="bx-cot" ref={ref} tabIndex={0} role="spinbutton" aria-label={nhan} aria-valuetext={gtri} onScroll={khiCuon} onKeyDown={phim}>
      {ds.map((x) => <div key={x} className={x === gtri ? 'on' : ''} onClick={() => doi(x)}>{x}</div>)}
    </div>
  );
}

/** Khung con lăn: giữ trọn cú gạt để màn hình không trôi theo (KH-LAN-1). */
function Khung({ children }) {
  const ref = useRef(null);
  useEffect(() => ganLan(ref.current), []);
  return <div className="bx" ref={ref}>{children}</div>;
}

/** Giờ sự kiện: giờ 00–23 : phút 00–55 (bước 5). `gio` = 'HH:mm'; `doi('HH:mm')`. */
export function BanhGio({ gio, doi }) {
  const g = gio.slice(0, 2), p = pad((Math.round(+gio.slice(3) / 5) * 5) % 60);
  return <Khung><Cot ds={DS_GIO} gtri={g} doi={(x) => doi(`${x}:${p}`)} nhan={nd('bx.gio')} /><b>:</b><Cot ds={DS_PHUT} gtri={p} doi={(x) => doi(`${g}:${x}`)} nhan={nd('bx.phut')} /></Khung>;
}

/** Hẹn giờ nhắc khác: [0–30] ngày trước · lúc giờ : phút. `k` = { ngay, g }; `doi({ ngay, g })`. */
export function BanhNhac({ k, doi }) {
  const g = k.g.slice(0, 2), p = pad((Math.round(+k.g.slice(3) / 5) * 5) % 60), n = String(k.ngay);
  return (
    <Khung>
      <Cot ds={DS_NGAY} gtri={n} doi={(x) => doi({ ngay: +x, g: k.g })} nhan={nd('bx.soNgay')} /><span data-nd="bx.truocLuc">{nd('bx.truocLuc')}</span>
      <Cot ds={DS_GIO} gtri={g} doi={(x) => doi({ ngay: k.ngay, g: `${x}:${p}` })} nhan={nd('bx.gioNhac')} /><b>:</b>
      <Cot ds={DS_PHUT} gtri={p} doi={(x) => doi({ ngay: k.ngay, g: `${g}:${x}` })} nhan={nd('bx.phutNhac')} />
    </Khung>
  );
}

const DS_THANG = Array.from({ length: 12 }, (_, i) => String(i + 1));
const DS_THU = Array.from({ length: 31 }, (_, i) => String(i + 1));

/** Ngày của việc (KH-UI-5d E1): ngày · tháng · năm, KHÔNG ô type=date của trình duyệt. `ngay` = 'YYYY-MM-DD' hợp lệ; `doi('YYYY-MM-DD')`; ngày quá cuối tháng tự lùi về ngày cuối. */
export function BanhNgay({ ngay, homNay, doi }) {
  const y = +ngay.slice(0, 4), m = +ngay.slice(5, 7), d = +ngay.slice(8, 10);
  const nam = Array.from({ length: 7 }, (_, i) => String(homNay.y - 1 + i));
  const [y0] = useState(y); // năm ban đầu ngoài khung: giữ trong danh sách suốt lúc mở, không để các dòng dịch chỗ khi đang gạt
  [y0, y].forEach((v) => { if (!nam.includes(String(v))) nam.push(String(v)); });
  nam.sort();
  const ghi = (dd, mm, yy) => doi(`${yy}-${pad(mm)}-${pad(Math.min(dd, soNgayThang(mm, yy)))}`);
  return (
    <Khung>
      <Cot ds={DS_THU} gtri={String(d)} doi={(x) => ghi(+x, m, y)} nhan={nd('bx.ngay')} /><span>/</span>
      <Cot ds={DS_THANG} gtri={String(m)} doi={(x) => ghi(d, +x, y)} nhan={nd('bx.thang')} /><span>/</span>
      <Cot ds={nam} gtri={String(y)} doi={(x) => ghi(d, m, +x)} nhan={nd('bx.nam')} />
    </Khung>
  );
}

/** Ngày + tháng (không năm) của sinh nhật / giỗ (KH-UI-5e B3). `cal` 'am' → ngày tối đa 30; 'duong' → theo tháng (tháng 2 tối đa 29). `doi(ngày, tháng)`; ngày quá cuối tháng tự lùi về ngày cuối. */
export function BanhNgayThang({ d, m, cal, doi }) {
  const toiDa = (mm) => (cal === 'am' ? 30 : soNgayThang(mm, 2000));
  return (
    <Khung>
      <Cot ds={DS_THU.slice(0, toiDa(m))} gtri={String(d)} doi={(x) => doi(+x, m)} nhan={nd('bx.ngay')} /><span>/</span>
      <Cot ds={DS_THANG} gtri={String(m)} doi={(x) => doi(Math.min(d, toiDa(+x)), +x)} nhan={nd('bx.thang')} />
    </Khung>
  );
}
