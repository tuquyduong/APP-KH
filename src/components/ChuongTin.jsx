// Chuông hộp tin ở đầu Trang chủ (KH-THONG-BAO; demo: .icon-btn + i-bell + .badge-dot trong .topbar-right). Số chưa đọc ≤ "9+" (QĐ 08.12).
// Luật ở src/hopTin.js; quán tắt công tắc (404) / /admin tắt `hien.tin.chuong` / POS chưa trả → KHÔNG vẽ (CLAUDE.md §5: dữ liệu chưa có → ẩn).
import { useEffect } from 'react';
import { khoHopTin, taiHopTin, docDaDoc, soChuaDoc, chuSoChuong } from '../hopTin.js';
import { dungKho } from '../kho.js';
import { bayGio } from '../bayGio.js';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import { Ico } from './BieuTuong.jsx';
import '../giaoDien/hop_tin.css';

/** Hỏi hộp tin khi màn hiện (tối đa mỗi GIAY_HOI_LAI giây) và khi quay lại App. */
export function dungHopTin(dangNhap) {
  const k = dungKho(khoHopTin);
  useEffect(() => {
    const hoi = () => { if (document.visibilityState !== 'hidden') taiHopTin(dangNhap, bayGio()); };
    hoi();
    document.addEventListener('visibilitychange', hoi);
    return () => document.removeEventListener('visibilitychange', hoi);
  }, [dangNhap]);
  return k;
}

export default function ChuongTin({ dangNhap, mo }) {
  const k = dungHopTin(dangNhap);
  if (k.trangThai !== 'co' || k.rieng !== !!dangNhap || !ndHien('hien.tin.chuong')) return null;
  const so = chuSoChuong(soChuaDoc(k.ds, docDaDoc(), bayGio()));
  return (
    <button type="button" className="icon-btn tin-chuong" aria-label={nd('tin.chuong')} onClick={mo} {...ndDau('tin.chuong')}>
      <Ico ten="bell" s={20} />
      {so && <span className="tin-so" {...ndDau('tin.pos')}>{so}</span>}
    </button>
  );
}
