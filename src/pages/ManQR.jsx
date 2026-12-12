import { useEffect, useMemo, useState } from 'react';
import qrcode from 'qrcode-generator';
import { dungCua, cuaToi } from '../duLieuKhach.js';
import { cheSdt } from '../dinhDang.js';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import { docToken } from '../api.js';
import { themTheVi } from '../iphone.js';
import { dungKhungV2 } from '../dungKhung.js';
import Chu from '../components/Chu.jsx';
import Man, { DauManCon } from '../components/Man.jsx';
import TrangTai from '../components/TrangTai.jsx';

export const VIEN_QUET = 4; // viền trắng quanh mã ở màn Mã thành viên (≥ 4 ô — POS QUET-1: quầy quét bằng camera trước của máy tính bảng)

/** Giữ màn không tắt khi đang mở Mã thành viên / Phiếu quà (KH-DOI-1) (Screen Wake Lock): xin lại khi quay lại tab, thả khi rời màn. Trình duyệt không có / từ chối → thôi, không báo lỗi. */
export function dungGiuManSang() {
  useEffect(() => {
    let khoa = null, het = false;
    const xin = () => {
      if (het || khoa || !navigator.wakeLock || document.visibilityState !== 'visible') return;
      navigator.wakeLock.request('screen').then((k) => { if (het) { k.release().catch(() => {}); } else { khoa = k; k.addEventListener('release', () => { if (khoa === k) khoa = null; }); } }, () => {});
    };
    xin();
    document.addEventListener('visibilitychange', xin);
    return () => { het = true; document.removeEventListener('visibilitychange', xin); if (khoa) khoa.release().catch(() => {}); };
  }, []);
}

// QR thành viên: vẽ từ `qr` của GET /toi (VeQR vẽ mã QR từ một chuỗi; chỉ màn này dùng). Không có `qr` → không vẽ (không bịa mã). Demo chỉ có nút QR (chưa vẽ màn này): dựng bằng khối của demo.
// `vien` = độ rộng viền trắng quanh mã (số ô mã): mặc định 2; màn Mã thành viên truyền VIEN_QUET.
export function VeQR({ noiDung, nhan = nd('mqr.aria'), vien = 2 }) {
  const o = useMemo(() => {
    const q = qrcode(0, 'M');
    q.addData(noiDung);
    q.make();
    const n = q.getModuleCount();
    const dam = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) dam.push(`M${c} ${r}h1v1h-1z`);
    return { n, d: dam.join('') };
  }, [noiDung]);
  const bien = vien; // viền trắng quanh mã, tính bằng ô mã (Mã thành viên cần rộng hơn để quầy quét nhanh)
  return (
    <svg viewBox={`${-bien} ${-bien} ${o.n + bien * 2} ${o.n + bien * 2}`} role="img" aria-label={nhan} shapeRendering="crispEdges">
      <path d={o.d} fill="#000" />
    </svg>
  );
}

// Thẻ hội viên vào Ví Apple (KH-TB-IOS, hàm 11): CHỈ trong App iPhone khung v2 và khi POS báo `the_vi === true` (v44 — POS đã bật + đã cài chứng chỉ).
// Khung tự tải thẻ từ POS bằng token khách (gốc POS dựng sẵn trong khung); App chỉ đưa token + báo kết quả. Huỷ → im lặng.
// Huy hiệu "Thêm vào Ví Apple" GỐC tiếng Việt của Apple (chủ quán chốt 12.12, KH-VI-HUY-HIEU): tài sản Apple bắt buộc nguyên bản — không sửa tệp, không mục ảnh /admin;
// chữ /admin `ip.vi.nut` là chữ đọc cho người khiếm thị (alt + aria-label).
const HUY_HIEU_VI = '/huy_hieu/them_vao_vi_apple_vi.svg';
const LOI_VI = { KHONG_HO_TRO: 'ip.vi.khongHoTro', QUA_NHIEU_LAN: 'ip.vi.nhieuLan' };
const MA_AN_VI = ['KHONG_TIM_THAY', 'THE_VI_CHUA_CAI']; // hợp đồng v41: quán vừa tắt thẻ Ví (404) / chưa cài chứng chỉ (503) → App ẩn nút
function NutVi() {
  const [dang, datDang] = useState(false);
  const [bao, datBao] = useState('');
  const [an, datAn] = useState(false);
  const bam = async () => {
    if (dang) return;
    datDang(true); datBao('ip.vi.dang'); // huy hiệu Apple không được làm mờ khi đang chờ → báo bằng dòng chữ (KH-VI-HUY-HIEU)
    const r = await themTheVi(docToken() || '');
    datDang(false);
    if (r.da_them) datBao('ip.vi.xong');
    else if (MA_AN_VI.includes(r.ma)) datAn(true);
    else datBao(r.loi && r.loi !== 'HUY' ? LOI_VI[r.ma] || LOI_VI[r.loi] || 'ip.vi.loi' : '');
  };
  if (an) return null;
  return (
    <div className="qr-vi">
      <button type="button" className="qr-vi-nut" disabled={dang} onClick={bam} aria-label={nd('ip.vi.nut')} {...ndDau('ip.vi.nut')}><img src={HUY_HIEU_VI} alt={nd('ip.vi.nut')} /></button>
      {bao && <Chu k={bao} as="div" className="care-disclaimer qr-chu" role="status" />}
    </div>
  );
}

export default function ManQR({ lui }) {
  dungGiuManSang();
  const v2 = dungKhungV2();
  const tai = dungCua(cuaToi, { that: true }); // cần `qr` thật: bản tóm tắt trên máy không có
  return (
    <Man id="member">
      <DauManCon tieuDe={nd('mqr.tieuDe')} lui={lui} />
      <TrangTai tai={tai}>
        {({ khach }) => (
          <>
            {khach.qr ? <div className="khung-qr" {...ndDau('mqr.ma')}><VeQR noiDung={String(khach.qr)} vien={VIEN_QUET} /></div> : <Chu k="mqr.chua" as="div" className="empty-note" />}
            {cheSdt(khach.sdt) && <div className="qr-sdt" {...ndDau('mqr.ma')}>{cheSdt(khach.sdt)}</div>}
            <Chu k="mqr.dua" as="div" className="care-disclaimer qr-chu" />
            {khach.qr && <Chu k="mqr.sang" as="div" className="care-disclaimer qr-chu qr-sang" />}
            {v2 && khach.the_vi === true && ndHien('hien.ip.vi') && <NutVi />}
          </>
        )}
      </TrangTai>
    </Man>
  );
}
