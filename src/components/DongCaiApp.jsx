import { dungCaiApp } from './BangCaiApp.jsx';
import Chu from './Chu.jsx';
import { Med } from './BieuTuong.jsx';
import { bam } from './bam.js';
import { ndHien } from '../noiDung/nd.js';

/**
 * Dòng "Cài App ra màn hình chính" ở Tài khoản (KH-CAI-1), kiểu dòng có sẵn của Tài khoản. KHÔNG phụ thuộc dải đã ẩn 30 ngày.
 * Đã cài → "Đã cài App ✓" (không bấm được); máy không cài được (máy tính, khung App iPhone…) → ẩn.
 */
export default function DongCaiApp() {
  const { loai, chamVao, bang } = dungCaiApp();
  if (!ndHien('hien.cai.taiKhoan') || loai === 'khong') return null;
  if (loai === 'da-cai') {
    return (
      <div className="menu-item acc-it cai-dong cai-da">
        <div className="ic"><Med ten="phone" s={44} /></div>
        <div className="t"><Chu k="cai.tk.daCai" /><Chu k="cai.tk.daCai.phu" as="small" /></div>
      </div>
    );
  }
  return (
    <>
      <div className="menu-item acc-it cai-dong" {...bam(chamVao)}>
        <div className="ic"><Med ten="phone" s={44} /></div>
        <div className="t"><Chu k="cai.tk.ten" /><Chu k="cai.tk.phu" as="small" /></div>
        <div className="chev">›</div>
      </div>
      {bang}
    </>
  );
}
