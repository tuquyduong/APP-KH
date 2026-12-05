import { dungCua, cuaQuaDaDoi } from '../duLieuKhach.js';
import { docQuaDaDoi, ngayPos } from '../doiQua.js';
import { dinhDangSo } from '../dinhDang.js';
import { nd, ndDau, ndPhan } from '../noiDung/nd.js';
import Chu from '../components/Chu.jsx';
import Man, { DauManCon } from '../components/Man.jsx';
import TrangTai from '../components/TrangTai.jsx';
import '../giaoDien/doi_qua.css';

// Phiếu quà (/uudai/qua/<mã>, KH-DOI-2): quà hiện vật đổi ở quầy — MÃ PHIẾU bằng chữ to + câu hướng dẫn (POS không quét mã phiếu: nhân viên quét THẺ thành viên rồi
// bấm "Đã giao quà"). Không QR (chủ quán 03.12). Phiếu đọc từ kho Quà đã đổi (GET /qua-da-doi).
const POS = ndDau('dq.pos');
const XONG = { da_nhan: 'dq.ph.daNhan', hoan_diem: 'dq.ph.hoanDiem' };

export default function PhieuQua({ ma, lui }) {
  const tai = dungCua(cuaQuaDaDoi);
  return (
    <Man id="phieuqua">
      <DauManCon tieuDe={nd('dq.ph.tieuDe')} lui={lui} />
      <TrangTai tai={tai}>
        {(dl) => {
          const p = docQuaDaDoi(dl).find((x) => x.loai === 'hien_vat' && x.ma === ma);
          if (!p) return <Chu k="dq.ph.khong" as="div" className="empty-note" />;
          const ngay = ngayPos(p.hetHan);
          return (
            <>
              <div className="dq-ph-ten" {...POS}>{p.ten}</div>
              {p.diem !== null && ngay && <div className="dq-ph-phu" {...ndDau('dq.ph.doi')}>{ndPhan('dq.ph.doi', { so: dinhDangSo(p.diem), ngay: <b key="ngay">{ngay}</b> })}</div>}
              <Chu k="dq.ph.ma" as="div" className="dq-ph-nhan" />
              <div className="dq-ph-ma" {...POS}>{p.ma}</div>
              {p.trangThai === 'cho_nhan' ? <Chu k="dq.ph.dua" as="div" className="care-disclaimer qr-chu" /> : XONG[p.trangThai] && <Chu k={XONG[p.trangThai]} as="div" className="empty-note" />}
            </>
          );
        }}
      </TrangTai>
    </Man>
  );
}
