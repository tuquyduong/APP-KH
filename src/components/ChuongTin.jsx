// Chuông hộp tin ở đầu Trang chủ (KH-THONG-BAO; demo: .icon-btn + i-bell + .badge-dot trong .topbar-right). Số chưa đọc ≤ "9+" (QĐ 08.12).
// Luật ở src/hopTin.js; quán tắt công tắc (404) / /admin tắt `hien.tin.chuong` / POS chưa trả / danh sách KHÔNG thuộc phiên đang có → KHÔNG vẽ (CLAUDE.md §5; soát vòng 1).
import { useEffect } from 'react';
import { khoHopTin, taiHopTin, docDaDoc, soChuaDoc, chuSoChuong, laCuaPhien } from '../hopTin.js';
import { dungKho } from '../kho.js';
import { bayGio } from '../bayGio.js';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import { Ico } from './BieuTuong.jsx';
import '../giaoDien/hop_tin.css';

/** Hỏi hộp tin khi màn hiện (tối đa mỗi GIAY_HOI_LAI giây) và khi quay lại App. Trả kho + `cua` (kho thuộc phiên đang có). */
export function dungHopTin(dangNhap) {
  const k = dungKho(khoHopTin);
  useEffect(() => {
    const hoi = () => { if (document.visibilityState !== 'hidden') taiHopTin(dangNhap, bayGio()); };
    hoi();
    document.addEventListener('visibilitychange', hoi);
    return () => document.removeEventListener('visibilitychange', hoi);
  }, [dangNhap]);
  return { ...k, cua: laCuaPhien(k, dangNhap) };
}

/** Chuông có hiện không + chữ số trên chuông. Trang chủ dùng để vẽ chuông và gắn lớp `co-chuong` (màn rộng) chỉ khi chuông thật sự hiện. */
export function dungChuong(dangNhap) {
  const k = dungHopTin(dangNhap);
  const hien = k.cua && k.trangThai === 'co' && ndHien('hien.tin.chuong');
  return { hien, so: hien ? chuSoChuong(soChuaDoc(k.ds, docDaDoc(), bayGio())) : '' };
}

export default function ChuongTin({ so, mo }) {
  return (
    <button type="button" className="icon-btn tin-chuong" aria-label={nd('tin.chuong')} onClick={mo} {...ndDau('tin.chuong')}>
      <Ico ten="bell" s={20} />
      {so && <span className="tin-so" {...ndDau('tin.pos')}>{so}</span>}
    </button>
  );
}
