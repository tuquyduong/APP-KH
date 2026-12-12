import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { layKhoQua, doiDiemApp, docToken, docDoiPhien } from '../api.js';
import { dungTai } from '../dungTai.js';
import { docChu } from '../luuMay.js';
import { dungCua, cuaDiem, cuaVoucher, cuaQuaDaDoi, cuaKhoQua } from '../duLieuKhach.js';
import { guiDonAnToan, khoaGui, taoKhoaGui } from '../datDon.js';
import { docKhoQua, docQuaDaDoi, docKetQuaDoi } from '../doiQua.js';
import { dinhDangSo } from '../dinhDang.js';
import { nd, ndDau } from '../noiDung/nd.js';
import Chu from '../components/Chu.jsx';
import Man, { DauManCon } from '../components/Man.jsx';
import TrangTai from '../components/TrangTai.jsx';
import { Med } from '../components/BieuTuong.jsx';
import AnhQua from '../components/AnhQua.jsx';
import { AnhPos } from '../components/MonO.jsx';
import { anhTheoMa } from '../menuLoc.js';
import '../giaoDien/the_hang.css';
import '../giaoDien/doi_qua.css';

// Kho quà (/uudai/doi-qua — hợp đồng v31, KH-DOI-2): điểm (/diem — gọi MỚI mỗi lần mở màn), ô Quà đã đổi + số quà chờ nhận, thẻ quà ĐÚNG thứ tự POS.
// Voucher đủ điểm (`du_diem` POS) → hộp xác nhận KHÔNG PIN → POST /qua/:id/doi { ma_bam }. Quà hiện vật → "Đổi tại quầy": đi /mathanhvien (Mã thành viên) để quầy quét thẻ (đổi ở quầy).
// `ma_bam` tạo MỘT lần khi mở hộp: tự gửi lại (guiDonAnToan, chưa rõ) và bấm lại trong CÙNG hộp dùng đúng mã đó; đóng hộp = mã mới (phiếu KH-DOI-2 A3).
// POS trả 409 DA_DOI_ROI (mã này đã trừ điểm) → coi như ĐÃ ĐỔI: màn kết quả + làm mới, không báo lỗi. MỘT lần gửi đang chạy cho cả App (khoaGui) — bấm đôi không gửi thêm.
const POS = ndDau('dq.pos');
const NUT = { doi: 'dq.nut.doi', thieu: 'dq.nut.chuaDu', quay: 'dq.nut.quay' };
const DA_DOI = { daDoiRoi: true };
const LOI_APP = ['KHONG_DU_DIEM', 'QUA_KHONG_CO', 'QUA_DOI_O_QUAY', 'HET_QUA', 'DOI_QUA_TAT']; // DOI_QUA_TAT 403: mã hẹn (thư POS 12.12 — POS tắt Đổi quà), chưa vào hợp đồng

// `cung()` = máy vẫn là KHÁCH lúc mở hộp (đọc kho máy mỗi lần, nên cửa sổ khác đăng nhập khách khác là thấy): cùng token, hoặc token đổi (gia hạn, đổi mật khẩu)
// mà dấu vết khách `kh_chu` vẫn y như lúc mở hộp → gửi tiếp CÙNG ma_bam. Không gửi khi: hết token; khác khách (dấu vết đổi); chưa biết chủ mà token đổi;
// trang này đã xoá / đặt lại phiên từ lúc mở hộp (`docDoiPhien` — hết phiên 401 rồi khách khác xác minh mã, khi `kh_chu` còn của khách cũ).
const DOI_KHACH = () => Promise.reject(Object.assign(new Error(nd('dq.doiKhach')), { status: 409, code: 'DOI_KHACH' }));
const guiDoi = khoaGui(({ id, maBam }, cung) => guiDonAnToan({ id, maBam }, {
  gui: (t) => (cung() ? doiDiemApp(t.id, t.maBam).catch((e) => { if (e.code === 'DA_DOI_ROI') return DA_DOI; throw e; }) : DOI_KHACH()),
  doc: (r) => (r === DA_DOI ? r : docKetQuaDoi(r)),
}));
const layMoiSauDoi = () => [cuaDiem, cuaVoucher, cuaQuaDaDoi].forEach((c) => c.layMoi()); // bỏ GET đang bay từ trước lần đổi (bản cũ không đè bản mới)
/** Chữ lỗi: POS gửi lời → nguyên văn; không gửi mà là mã đổi quà → chữ danh mục (sửa được ở /admin); còn lại → lời chung của api.js. */
const loiDoi = (e) => (e.duLieu && typeof e.duLieu.error === 'string' && e.duLieu.error.trim() ? e.message : LOI_APP.includes(e.code) ? nd(`dq.loi.${e.code}`) : e.message);

function TheQua({ q, anh, doi, quay }) {
  const duoc = q.nut !== 'thieu';
  return (
    <div className={`dq-the${duoc ? '' : ' mo'}`}>
      <div className="ic"><AnhPos duong={anh} lop="" dau={ndDau('dq.anh')} thay={<AnhQua anh={null} loai={q.loai} />} /></div>
      <div className="info">
        <div className="t"><span {...POS}>{q.ten}</span>{q.loai === 'hien_vat' && <Chu k="dq.chip" className="dq-chip" />}</div>
        {q.moTa && <div className="m" {...POS}>{q.moTa}</div>}
        <div className="pts" {...ndDau('dq.diem')}>{nd('dq.diem', { so: dinhDangSo(q.diem) })}</div>
      </div>
      <button type="button" className={`dq-doi${q.nut === 'quay' ? ' vien' : duoc ? '' : ' tat'}`} disabled={!duoc} onClick={() => { if (q.nut === 'doi') doi(q); else if (q.nut === 'quay') quay(); }} {...ndDau(NUT[q.nut])}>{nd(NUT[q.nut])}</button>
    </div>
  );
}

/** Hộp xác nhận đổi voucher (khuôn .sheet .panel của demo, như bảng PIN). `gui()` trả Promise; lỗi → hiện chữ, hộp giữ nguyên (cùng ma_bam). */
function HopDoi({ q, diem, gui, dong }) {
  const [dang, datDang] = useState(false);
  const [loi, datLoi] = useState('');
  const bam = () => { if (dang) return; datDang(true); datLoi(''); gui().then(() => datDang(false), (e) => { datDang(false); datLoi(e.message); }); };
  const dongNeuRanh = () => { if (!dang) dong(); };
  return createPortal(
    <div className="sheet dq-hop show" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) dongNeuRanh(); }}>
      <div className="panel" role="dialog" aria-modal="true">
        <h3 {...ndDau('dq.hop.hoi')}>{nd('dq.hop.hoi', { so: dinhDangSo(q.diem), ten: q.ten })}</h3>
        {diem !== undefined && <div className="dq-hop-co" {...ndDau('dq.hop.co')}>{nd('dq.hop.co', { so: dinhDangSo(diem) })}</div>}
        {loi && <div className="dq-nhac" role="alert" {...ndDau('dq.loiPos')}>{loi}</div>}
        <button type="button" className="checkout-btn giua" disabled={dang} onClick={bam}>{dang && <span className="cho-xoay trang" aria-hidden="true" />}<span {...ndDau(dang ? 'dq.hop.dang' : 'dq.hop.doi')}>{nd(dang ? 'dq.hop.dang' : 'dq.hop.doi')}</span></button>
        <Chu k="dq.hop.huy" as="button" type="button" className="ghost-btn" disabled={dang} onClick={dongNeuRanh} />
      </div>
    </div>,
    document.querySelector('.phone') || document.body,
  );
}

function DaDoi({ kq, xemVi, veKho }) {
  return (
    <>
      <div className="cm-dau">
        {kq.diemCon !== null && <div className="dq-hero"><Chu k="dq.xong.lbl" as="div" className="lbl" /><div className="amt" {...ndDau('dq.diemPos')}>{nd('dq.hero.so', { so: dinhDangSo(kq.diemCon) })}</div></div>}
        <Med ten="ticket" s={84} />
        <Chu k="dq.xong.t" as="h2" />
        {kq.ma ? <p {...ndDau('dq.xong.p')}>{nd('dq.xong.p', { ten: kq.ten })}</p> : <Chu k="dq.xong.daRoi" as="p" />}
        {kq.ma && <span className="dq-ma" {...POS}>{kq.ma}</span>}
      </div>
      <button type="button" className="checkout-btn cm-nut" onClick={xemVi}><span {...ndDau('dq.xong.nut')}>{nd('dq.xong.nut')}</span><span>→</span></button>
      <Chu k="dq.xong.ve" as="button" type="button" className="ghost-btn cm-gio" onClick={veKho} />
    </>
  );
}

export default function DoiQua({ lui, moQuaToi, moQR, bao }) {
  const kho = dungTai(layKhoQua);
  const diem = dungCua(cuaDiem);
  const daDoi = dungCua(cuaQuaDaDoi);
  useEffect(() => { cuaDiem.lay(); }, []); // điểm MỚI mỗi lần mở màn; phiên hết thì 401 đẩy ra đăng nhập (đường chung api.js)
  const [hop, datHop] = useState(null); // { q, maBam, tok, chu, doi } — một lần mở hộp
  const [xong, datXong] = useState(null);
  const conMo = useRef(true); // kết quả về sau khi khách đã rời màn thì không đổi màn
  useEffect(() => { conMo.current = true; return () => { conMo.current = false; }; }, []);

  const soDiem = diem.dl && Number.isInteger(diem.dl.points) ? diem.dl.points : undefined;
  const choNhan = docQuaDaDoi(daDoi.dl).filter((p) => p.trangThai === 'cho_nhan').length;

  const moHop = (q) => datHop({ q, maBam: taoKhoaGui(), tok: docToken(), chu: docChu(), doi: docDoiPhien() });
  const gui = () => {
    const { q, maBam, tok, chu, doi } = hop;
    const p = guiDoi({ id: q.id, maBam }, () => { const t = docToken(); return !!t && docDoiPhien() === doi && (t === tok || (!!chu && docChu() === chu)); });
    if (!p) return Promise.reject(new Error(nd('dq.dangGui'))); // một lần đổi khác còn đang gửi (kể cả từ lần mở màn trước)
    return p.then((kq) => {
      layMoiSauDoi();
      if (!conMo.current) return;
      kho.taiLai();
      datHop(null);
      datXong(kq === DA_DOI ? { ma: '', ten: q.ten, diemCon: null } : { ...kq, ten: kq.ten || q.ten });
    }, (e) => {
      // KH-QUA-DA-DOI: POS vừa tắt Đổi quà → lấy lại kho quà (lối "Đổi quà ›" + danh sách ẩn đúng; POS rỗng thì App đưa về Ưu đãi), báo bằng dải báo của App (hộp đóng).
      if (e.code === 'DOI_QUA_TAT') { cuaKhoQua.layMoi(); if (conMo.current) { kho.taiLai(); datHop(null); } bao(loiDoi(e)); return; }
      if (e.code === 'KHONG_BIET') { layMoiSauDoi(); if (conMo.current) kho.taiLai(); throw new Error(nd('dq.chuaRo')); } // có thể đã trừ: giữ hộp + mã, lấy số mới
      throw new Error(loiDoi(e));
    });
  };

  return (
    <Man id="doiqua">
      <DauManCon tieuDe={nd('dq.tieuDe')} lui={xong ? () => datXong(null) : lui} />
      {xong ? <DaDoi kq={xong} xemVi={lui} veKho={() => datXong(null)} /> : (
        <>
          <div className="dq-hero">
            {soDiem !== undefined && <div className="amt" {...ndDau('dq.diemPos')}>{nd('dq.hero.so', { so: dinhDangSo(soDiem) })}</div>}
            <Chu k="dq.hero.lbl" as="div" className="lbl" />
          </div>
          <button type="button" className="dq-cua" onClick={moQuaToi}>
            <Med ten="gift" s={30} /><span {...ndDau('dq.cua')}>{nd('dq.cua')}</span>
            {choNhan > 0 && <span className="so" {...ndDau('dq.cua.so')}>{nd('dq.cua.so', { so: choNhan })}</span>}<span className="mui">›</span>
          </button>
          <div className="sec-head"><Chu k="dq.kho" as="h2" /></div>
          <TrangTai tai={kho}>
            {(dl) => {
              const { ds } = docKhoQua(dl);
              return ds.length === 0 ? <Chu k="dq.kho.rong" as="div" className="empty-note" /> : ds.map((q) => <TheQua key={q.id} q={q} anh={anhTheoMa(dl.data, 'id', q.id)} doi={moHop} quay={moQR} />);
            }}
          </TrangTai>
          <Chu k="dq.ghiChu" as="div" className="care-disclaimer qr-chu dq-ghi" />
        </>
      )}
      {hop && <HopDoi q={hop.q} diem={soDiem} gui={gui} dong={() => datHop(null)} />}
    </Man>
  );
}
