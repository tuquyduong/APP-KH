import { useRef, useState } from 'react';
import { anTheTrang, trongAppAndroid } from '../appAndroid.js';
import { bayGio } from '../bayGio.js';
import { dinhDangNgay } from '../dinhDang.js';
import { dauVet } from '../luuMay.js';
import { taoTepDuLieu, docTepDuLieu, ghiDuLieu, tenTep, trongAppIphone, TEP_TOI_DA } from '../chuyenDuLieu.js';
import { luuTep } from '../iphone.js';
import { dungKhungV2 } from '../dungKhung.js';
import { nd, ndDau } from '../noiDung/nd.js';
import Chu from './Chu.jsx';
import BangNoi from './BangNoi.jsx';
import { Med } from './BieuTuong.jsx';
import { bam } from './bam.js';

// Tài khoản › Dữ liệu trên máy (KH-IOS-WEB-3): lưu dữ liệu máy ra tệp / nhập lại từ tệp. Không mạng. Hàm thuần ở src/chuyenDuLieu.js.
function Dong({ bieuTuong, ten, phu, chon }) {
  return (
    <div className="menu-item acc-it" {...bam(chon)}>
      <div className="ic"><Med ten={bieuTuong} s={44} /></div>
      <div className="t"><Chu k={ten} /><Chu k={phu} as="small" /></div>
      <div className="chev">›</div>
    </div>
  );
}

function taiVe(tep) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(tep); a.download = tep.name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
/** Có bảng Chia sẻ của máy (Lưu vào Tệp / AirDrop) thì dùng; không thì (hoặc bảng lỗi, không phải khách bấm huỷ) tải về. */
function giaoTep(noiDung, ten) {
  const tep = new File([noiDung], ten, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [tep] })) {
    try { navigator.share({ files: [tep] }).catch((e) => { if (e && e.name !== 'AbortError') taiVe(tep); }); return; } catch { /* máy cũ ném ngay: rơi về tải về */ }
  }
  taiVe(tep);
}

export default function DuLieuMay({ sdt }) {
  const [buoc, datBuoc] = useState(null); // null | { luu } | { nhap: { du_lieu, ngay } } | { loi: 'MÃ' }
  const oTep = useRef(null);
  const dong = () => datBuoc(null);
  const moLuu = () => {
    const tep = taoTepDuLieu(localStorage, sdt, bayGio());
    if (!Object.keys(JSON.parse(tep).du_lieu).length) datBuoc({ loi: 'TRONG' });
    else if (new TextEncoder().encode(tep).length > TEP_TOI_DA) datBuoc({ loi: 'TEP_LON' }); // không tạo ra tệp mà chính App sẽ từ chối nhập
    else datBuoc({ luu: true });
  };
  const v2 = dungKhungV2(); // App iPhone: chỉ khung bản 9 (hàm 12 luuTep) mới lưu được tệp
  const luu = () => {
    const noiDung = taoTepDuLieu(localStorage, sdt, bayGio());
    if (!trongAppIphone()) { giaoTep(noiDung, tenTep(bayGio())); dong(); return; }
    luuTep(tenTep(bayGio()), noiDung).then((r) => { if (r.loi && r.loi !== 'HUY') datBuoc({ loi: 'LUU_LOI' }); else dong(); });
  };
  const docTep = async (e) => {
    const tep = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!tep) return;
    if (tep.size > TEP_TOI_DA) { datBuoc({ loi: 'TEP_LON' }); return; }
    let ket;
    try { ket = docTepDuLieu(await tep.text(), sdt); } catch { datBuoc({ loi: 'KHONG_DOC' }); return; }
    if (ket.loi) datBuoc({ loi: ket.loi });
    else if (!Object.keys(ket.du_lieu).length) datBuoc({ loi: 'TRONG' });
    else datBuoc({ nhap: ket });
  };
  const nhap = () => {
    const du = buoc.nhap.du_lieu;
    if (ghiDuLieu(localStorage, du) < Object.keys(du).length) { datBuoc({ loi: 'KHO_CHAN' }); return; }
    window.location.reload(); // trang còn giữ bản cũ trong bộ nhớ: tải lại để mọi màn đọc lại từ máy
  };
  const ngay = buoc && buoc.nhap ? dinhDangNgay(buoc.nhap.ngay) : '';
  if (!dauVet(sdt)) return null; // hồ sơ chưa về (bản tóm tắt trên máy không có số): chưa biết khách là ai → chưa cho lưu / nhập
  return (
    <>
      {(!trongAppIphone() || v2) && <Dong ten="dl.luu" bieuTuong="ra" phu="dl.luu.phu" chon={moLuu} />}
      <Dong ten="dl.nhap" bieuTuong="vao" phu="dl.nhap.phu" chon={() => oTep.current.click()} />
      <input ref={oTep} type="file" accept=".json,application/json" onChange={docTep} hidden />
      {buoc && buoc.luu && (
        <BangNoi tieuDe={nd('dl.luu')} dong={dong}>
          <Chu k={anTheTrang() ? 'dl.luu.canhBaoKhongTn' : trongAppAndroid() ? 'dl.luu.canhBaoGon' : 'dl.luu.canhBao'} as="p" />
          <div className="bn-cuoi"><button type="button" className="bn-phu" onClick={dong} {...ndDau('dl.huy')}>{nd('dl.huy')}</button><button type="button" className="bn-xong" onClick={luu} {...ndDau('dl.luu.nut')}>{nd('dl.luu.nut')}</button></div>
        </BangNoi>
      )}
      {buoc && buoc.nhap && (
        <BangNoi tieuDe={nd('dl.nhap')} dong={dong}>
          {ngay ? <Chu k="dl.nhap.hoi" bien={{ ngay }} as="p" /> : <Chu k="dl.nhap.hoiKhongNgay" as="p" />}
          <div className="bn-cuoi"><button type="button" className="bn-phu" onClick={dong} {...ndDau('dl.huy')}>{nd('dl.huy')}</button><button type="button" className="bn-xong" onClick={nhap} {...ndDau('dl.nhap.dongY')}>{nd('dl.nhap.dongY')}</button></div>
        </BangNoi>
      )}
      {buoc && buoc.loi && (
        <BangNoi tieuDe={nd('dl.nhom')} dong={dong}>
          <Chu k={`dl.loi.${buoc.loi}`} as="p" role="alert" />
          <div className="bn-cuoi"><span /><button type="button" className="bn-xong" onClick={dong} {...ndDau('dl.dong')}>{nd('dl.dong')}</button></div>
        </BangNoi>
      )}
    </>
  );
}
