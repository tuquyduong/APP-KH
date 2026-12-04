import { dungCua, cuaQuaDaDoi } from '../duLieuKhach.js';
import { docQuaDaDoi, ngayPos } from '../doiQua.js';
import { nd, ndDau, ndPhan } from '../noiDung/nd.js';
import Chu from '../components/Chu.jsx';
import Man, { DauManCon } from '../components/Man.jsx';
import TrangTai from '../components/TrangTai.jsx';
import { Ico } from '../components/BieuTuong.jsx';
import { bam } from '../components/bam.js';
import AnhQua from '../components/AnhQua.jsx';
import '../giaoDien/doi_qua.css';

// Quà đã đổi (/uudai/qua — GET /qua-da-doi v31, KH-DOI-2): MỘT danh sách đúng thứ tự POS (mới trước), nhãn theo `trang_thai`. Quà hiện vật "Chờ nhận" → MÃ PHIẾU bằng chữ +
// câu hướng dẫn (quầy quét THẺ thành viên rồi bấm "Đã giao quà" — không QR phiếu), bấm → Phiếu quà. Voucher chưa dùng → mã + hạn. `hoan_diem` → "Đã hoàn điểm vì quá hạn".
// App không tự tính hạn / hoàn điểm: chỉ hiện trạng thái POS trả.
const POS = ndDau('dq.pos');

/** Dòng dưới tên quà theo trạng thái: [[khoá, chữ | phần tử], …]; thiếu ngày POS → bỏ dòng ngày (không bịa). */
function dongPhu(p) {
  const ma = [`dq.qt.ma`, ndPhan('dq.qt.ma', { ma: <b key="ma" {...POS}>{p.ma}</b> })];
  const han = ngayPos(p.hetHan) && ['dq.qt.han', nd('dq.qt.han', { ngay: ngayPos(p.hetHan) })];
  if (p.trangThai === 'cho_nhan' || p.trangThai === 'chua_dung') return [ma, han].filter(Boolean);
  if (p.trangThai === 'da_nhan') return ngayPos(p.nhanLuc) ? [['dq.qt.daNhan', nd('dq.qt.daNhan', { ngay: ngayPos(p.nhanLuc) })]] : [];
  if (p.trangThai === 'hoan_diem') return [['dq.qt.hoanDiem', nd('dq.qt.hoanDiem')]];
  return [];
}

function DongQua({ p, mo }) {
  const cho = p.trangThai === 'cho_nhan', con = cho || p.trangThai === 'chua_dung';
  const kTt = `dq.tt.${p.trangThai}`;
  return (
    <div className={`dq-phieu${cho ? ' cho' : con ? '' : ' cu'}`} {...(cho ? bam(() => mo(p.ma)) : {})}>
      <AnhQua anh={null} loai={p.loai} />
      <div className="info">
        <div className="t" {...POS}>{p.ten}</div>
        {dongPhu(p).map(([k, x]) => <div key={k} className={k === 'dq.qt.ma' ? 'dq-ma-dong' : 'd'} {...ndDau(k)}>{x}</div>)}
        {cho && <Chu k="dq.qt.huongDan" as="div" className="dq-hd" />}
      </div>
      <span className={`dq-tt${con ? ' cho' : ''}`} {...ndDau(kTt)}>{nd(kTt)}</span>
    </div>
  );
}

export default function QuaCuaToi({ lui, moPhieu }) {
  const tai = dungCua(cuaQuaDaDoi);
  return (
    <Man id="quatoi">
      <DauManCon tieuDe={nd('dq.qt.tieuDe')} lui={lui} />
      <div className="dq-nhac" {...ndDau('dq.qt.nhac')}><Ico ten="warning" s={16} /><div>{ndPhan('dq.qt.nhac', { hoan: <b key="hoan" {...ndDau('dq.qt.hoan')}>{nd('dq.qt.hoan')}</b> })}</div></div>
      <TrangTai tai={tai}>
        {(dl) => {
          const ds = docQuaDaDoi(dl);
          return ds.length ? ds.map((p, i) => <DongQua key={`${p.ma}-${i}`} p={p} mo={moPhieu} />) : <Chu k="dq.qt.rong" as="div" className="empty-note" />;
        }}
      </TrangTai>
    </Man>
  );
}
