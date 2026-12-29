import { useEffect, useRef, useState } from 'react';
import { bayGio } from '../bayGio.js';
import { dongBoNhac, dungKeHoach, datNgayMo, hoSoKhach, tienIchCuaNhac, diDen } from './dungKeHoach.js';
import { taoDuongDan } from '../duongDan.js';
import { mocNhacTrong, phutTuGio, chuoiJd, dmNgan, tickLan, cacLan, daXongLan, jdChuoi } from '../kehoachLap.js';
import { bangCoNhac, homNayTuGio } from '../kehoach.js';
import { hoanNhac } from '../nhacHoan.js';
import { Ico } from './BieuTuong.jsx';
import { chonTiengPhat, docTieng, dsTieng, phatTieng } from '../tiengNhac.js';
import { phatTrongTrang } from '../nhacMay.js';
import { soLanKeu } from '../chuongCuaBan.js';
import { nd, ndPhan, ndDau } from '../noiDung/nd.js';
import '../giaoDien/bao_don.css';
import '../giaoDien/bang_ngay.css';

const GIAY_HOI = 15; // so mốc nhắc với giờ POS mỗi ngần này giây
// Dải "🔔 … " trên cùng MỌI màn khi App đang mở và vừa TỚI mốc nhắc của một việc (KH-UI-5c C2). Khuôn dải BaoDonXong (cùng lớp CSS), không dùng chung code.
// Mỗi mốc chỉ báo một lần (nhớ trong bộ nhớ trang); mốc đã qua lúc chưa mở App không báo ở đây — thanh nhắc đầu màn Kế hoạch lo phần đó.
export default function DaiNhacViec({ san, moNgay }) {
  const { bang, luu } = dungKeHoach(san);
  const [dai, datDai] = useState(null);
  const truoc = useRef(phutTuGio(bayGio())), daBao = useRef(new Set()), mayBang = useRef(bang);
  mayBang.current = bang;
  const tiengPhat = useRef(null), luot = useRef(0);
  // Tiếng nhắc tự ghi âm (KH-NHAC-2): dải đóng (Tắt / Xem) hoặc gỡ (đăng xuất, hết phiên) → dừng NGAY và huỷ các lần lặp còn lại
  const dungTieng = () => { luot.current++; if (tiengPhat.current) { tiengPhat.current.tat(); tiengPhat.current = null; } };
  const phatTiengViec = async (moc) => { // moc = mốc nhắc { v, j, moc } của việc có tiếng
    const tieng = moc.v.tieng;
    dungTieng();
    const lanNay = luot.current;
    const co = chonTiengPhat(tieng, (await dsTieng()).map((t) => t.id));
    if (lanNay !== luot.current) return; // đã Tắt / có mốc mới trong lúc đọc kho
    if (!co.phat) { if (co.thieu) datDai((d) => d && { ...d, thieu: co.thieu }); return; } // thiếu tệp (máy mới / đã xoá) → vẫn nhắc bằng Chuông của App + báo
    if (!phatTrongTrang(moc)) return; // App iPhone khung v3: khung đã nhận đặt mọi lần kêu của mốc này bằng tiếng đó — dải vẫn hiện, không phát đôi (KH-IOS-KEU-DOI)
    const t = await docTieng(tieng.id);
    if (lanNay === luot.current && t && t.blob) tiengPhat.current = phatTieng(t.blob, soLanKeu());
  };
  useEffect(() => {
    const hoi = () => {
      const nay = phutTuGio(bayGio());
      if (Number.isNaN(nay) || nay <= truoc.current) return;
      if (nay - truoc.current > 3) { truoc.current = nay; return; } // máy ngủ / tab ẩn lâu / giờ POS nhảy: mốc cũ không báo (3 phút ≫ nhịp 15 giây)
      const moi = mocNhacTrong(bangCoNhac(mayBang.current, homNayTuGio(bayGio()), hoSoKhach().xung_ho), truoc.current, nay).filter((x) => { const k = `${x.v.id}|${x.j}|${x.v.nhac}`; if (daBao.current.has(k)) return false; daBao.current.add(k); return true; });
      truoc.current = nay;
      if (moi.length) {
        const x = moi[moi.length - 1];
        datDai({ di: moi.length > 1 ? null : tienIchCuaNhac(x.v), x: moi.length > 1 ? null : x, ngay: x.v.lui && !x.v.lui.di ? x.v.lui.ngay : chuoiJd(x.j), chu: moi.length > 1 ? nd('dnv.nhieu', { so: moi.length, tieu: x.v.tieu }) : `${x.v.tieu} (${x.v.gio || dmNgan(x.j)})` });
        const coTieng = moi.filter((m) => m.v.tieng).pop();
        if (coTieng) phatTiengViec(coTieng); else dungTieng();
        if (navigator.vibrate) { try { navigator.vibrate([200, 100, 200]); } catch { /* máy không cho rung */ } }
      }
    };
    const id = setInterval(hoi, GIAY_HOI * 1000);
    document.addEventListener('visibilitychange', hoi);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', hoi); dungTieng(); };
  }, []);
  if (!dai) return null;
  const dong = () => { dungTieng(); datDai(null); dongBoNhac(); }; // App iPhone: bỏ luôn các lần kêu còn lại của lời nhắc này đang nằm trong máy
  const viecThat = dai.x && (dai.x.v.lui ? !dai.x.v.lui.ao : !dai.x.v.ao); // việc khách tự đặt mới có "Xong"; thuốc, xe, giỗ… đánh dấu ở tiện ích của nó
  const xong = () => { // chỉ đánh dấu khi lần đó còn CHƯA xong (tickLan là nút đảo): khách đã tick ở màn khác, đã dời / xoá việc thì chỉ đóng dải
    const g = dai.x.v.lui || { id: dai.x.v.id, ngay: dai.ngay }, b = mayBang.current, v = b.viec.find((y) => y.id === g.id), j = jdChuoi(g.ngay);
    const chua = v && cacLan(v, j, j).length > 0 && !daXongLan(v, j);
    if (!chua || luu(tickLan(b, g.id, g.ngay, homNayTuGio(bayGio())))) dong();
  };
  const hoan = (phut) => { if (luu(hoanNhac(mayBang.current, dai.x, phutTuGio(bayGio()), phut, dai.di))) dong(); };
  return (
    <div className="nt-state on bao-don dai-nhac" role="status">
      <Ico ten="bell" s={18} />
      <div {...ndDau('dnv.nhac')}>{ndPhan('dnv.nhac', { chu: dai.chu })}{dai.thieu && <small className="dai-nhac-thieu" {...ndDau('tieng.thieu')}>{nd('tieng.thieu', { ten: dai.thieu })}</small>}</div>
      <button type="button" className="bao-don-xem" onClick={() => { if (dai.di) diDen(taoDuongDan('tienich', { tienich: dai.di })); else { datNgayMo(dai.ngay, true); moNgay(); } dong(); }} {...ndDau('dnv.xem')}>{nd('dnv.xem')}</button>
      <button type="button" className="bao-don-tat" aria-label={nd('dnv.tat')} {...ndDau('dnv.tat')} onClick={dong}><Ico ten="close" s={14} /></button>
      {dai.x && (
        <div className="dn-nut">
          {viecThat && <button type="button" className="bn-xong" onClick={xong} {...ndDau('dnv.xong')}>{nd('dnv.xong')}</button>}
          <button type="button" className="bn-phu" onClick={() => hoan(10)} {...ndDau('dnv.hoan10')}>{nd('dnv.hoan10')}</button>
          <button type="button" className="bn-phu" onClick={() => hoan(60)} {...ndDau('dnv.hoan60')}>{nd('dnv.hoan60')}</button>
        </div>
      )}
    </div>
  );
}
