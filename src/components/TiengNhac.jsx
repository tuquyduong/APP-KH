import { useEffect, useRef, useState } from 'react';
import '../giaoDien/chuong.css';
import '../giaoDien/bang_ngay.css';
import { bam } from './bam.js';
import BangNoi from './BangNoi.jsx';
import ChuongCuaBan from './ChuongCuaBan.jsx';
import { dungGhiAm } from './dungGhiAm.js';
import { nd, ndDau } from '../noiDung/nd.js';
import { docTieng, dsTieng, phatTieng } from '../tiengNhac.js';

const Chip = ({ on, f, children, ...them }) => <div className={`filter-pill${on ? ' active' : ''}`} aria-pressed={on} {...bam(f)} {...them}>{children}</div>;

/**
 * Khối "Chuông nhắc" lúc đặt nhắc (Lịch, Uống thuốc — KH-NHAC-3): chỉ CHỌN Chuông của App hoặc một chuông đã ghi + nghe thử. Ghi âm, đổi tên, xoá, số lần kêu ở bảng "Chuông của bạn",
 * mở ngay trên bảng đang gõ dở (không mất gì đã gõ); lưu chuông mới xong thì chọn luôn. `tieng` = { id, ten } | null; `datTieng` đổi lựa chọn; `macDinh` = `tieng` là chuông mặc định App tự chọn.
 * Máy không tự ghi âm được, hoặc chưa biết khách là ai (`san` — kho có thể còn chuông của người trước) → ẩn cả khối.
 */
export default function TiengNhac({ tieng, datTieng, macDinh = false, san = false }) {
  const duoc = dungGhiAm();
  const [ds, datDs] = useState([]), [daTai, datDaTai] = useState(false), [mo, datMo] = useState(false);
  const nghe = useRef(null), tep = useRef(null), daGo = useRef(false), id = tieng ? tieng.id : '';
  const dungNghe = () => { if (nghe.current) { nghe.current.tat(); nghe.current = null; } };
  useEffect(() => { daGo.current = false; return () => { daGo.current = true; dungNghe(); }; }, []);
  const lamMoi = () => dsTieng().then((x) => { if (!daGo.current) { datDs(x); datDaTai(true); } });
  useEffect(() => { if (duoc && san) lamMoi(); }, [duoc, san]);
  useEffect(() => { // nạp sẵn tệp của chuông đang chọn: iPhone chỉ cho phát khi gọi NGAY trong cú chạm
    let con = true;
    tep.current = null;
    if (duoc && san && id) docTieng(id).then((t) => { if (con) tep.current = t && t.blob; });
    return () => { con = false; };
  }, [duoc, san, id]);
  const thieu = daTai && !!tieng && !ds.some((t) => t.id === id), khoaThem = ds.length ? 'tieng.them' : 'tieng.themDau';
  useEffect(() => { if (thieu && macDinh) datTieng(null); }, [thieu, macDinh]); // chuông mặc định không còn trên máy → nhắc mới dùng Chuông của App, như bảng quản lý đang ghi
  if (!duoc || !san) return null;
  const chon = (t) => { dungNghe(); datTieng(t && { id: t.id, ten: t.ten }); };

  return (
    <div className="bn-tieng">
      <h4 {...ndDau('tieng.nhan')}>{nd('tieng.nhan')}</h4>
      <div className="bn-chips">
        <Chip on={!tieng} f={() => chon(null)} {...ndDau('tieng.chuong')}>{nd('tieng.chuong')}</Chip>
        {ds.map((t) => <Chip key={t.id} on={id === t.id} f={() => chon(t)}>{t.ten}</Chip>)}
        {thieu && <Chip on f={() => {}}>{tieng.ten}{nd('tieng.chuaCo')}</Chip>}
      </div>
      {thieu && <small className="bn-loi" {...ndDau('tieng.thieu')}>{nd('tieng.thieu', { ten: tieng.ten })}</small>}
      <div className="tn-dan">
        {tieng && !thieu ? <button type="button" onClick={() => { dungNghe(); if (tep.current) nghe.current = phatTieng(tep.current, 1); }} {...ndDau('tieng.nghe')}>{nd('tieng.nghe')}</button> : <span />}
        <button type="button" onClick={() => { dungNghe(); datMo(true); }} {...ndDau(khoaThem)}>{nd(khoaThem)}</button>
      </div>
      {mo && (
        <BangNoi tieuDe={nd('chuong.tieuDe')} phu={nd('chuong.phu')} dong={() => { datMo(false); lamMoi(); }}>
          <ChuongCuaBan san={san} daLuu={(t, muon) => { lamMoi(); if (!muon) { datTieng(t); datMo(false); } }} daDoi={(x, ten) => { if (id === x) datTieng(ten ? { id: x, ten } : null); }} />
        </BangNoi>
      )}
    </div>
  );
}
