import { useId } from 'react';
import '../giaoDien/bang_ron.css';

// Băng rôn lụa mang lời chúc (KH-DIP-4, chủ quán 28.12.2026: chữ "Mừng khai trương" đứng một mình đơn điệu, phải như băng rôn). Chữ là chữ thật, sửa được ở /admin; chỉ tấm lụa là ảnh.
// Cỡ chữ tự co theo số chữ để luôn nằm gọn trong lòng băng; băng vàng cong nên chữ chạy theo đường cong.
const KIEU = {
  do: { anh: '/anh/dip/bang_ron_do.webp', w: 726, h: 292, duong: 'M84 110 Q364 126 644 110', rong: 490, coLon: 60, mau: '#FFE29A' },
  vang: { anh: '/anh/dip/bang_ron_vang.webp', w: 730, h: 225, duong: 'M99 121 Q365 27 633 121', rong: 460, coLon: 56, mau: '#8E0A1F' },
};
const RONG_CHU = 0.47; // bề rộng trung bình một chữ của EB Garamond 600 so với cỡ chữ
export const coChuBangRon = (chu, kieu) => { const k = KIEU[kieu]; return Math.min(k.coLon, Math.floor(k.rong / Math.max(1, chu.length * RONG_CHU))); };
/** Dài hơn số chữ này thì chữ trên băng quá nhỏ → màn mở hiện chữ thường. */
export const BANG_RON_TOI_DA = 28;
export const laBangRon = (kieu, chu) => !!KIEU[kieu] && !!chu && chu.length <= BANG_RON_TOI_DA;

export default function BangRon({ kieu, chu, phu, nenSang, ...them }) {
  const k = KIEU[kieu], ma = `br${useId().replace(/\W/g, '')}`;
  return (
    <div className="bang-ron" role="img" aria-label={chu} {...them}>
      <img src={k.anh} width={k.w} height={k.h} alt="" />
      <svg viewBox={`0 0 ${k.w} ${k.h}`} aria-hidden="true"><path id={ma} d={k.duong} fill="none" />
        <text fill={k.mau} fontSize={coChuBangRon(chu, kieu)} textAnchor="middle"><textPath href={`#${ma}`} startOffset="50%">{chu}</textPath></text></svg>
      {phu && <span className={`br-phu br-phu-${kieu} khau-hieu${nenSang ? ' nen-sang' : ''}`} {...phu.dau}>{phu.chu}</span>}
    </div>
  );
}
