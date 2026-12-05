import { dinhDangNgay } from '../dinhDang.js';
import { nd, ndDau } from '../noiDung/nd.js';
import Chu from './Chu.jsx';
import '../giaoDien/voucher.css';
import '../giaoDien/gioi_thieu.css';

// Khối ở màn Chào mừng sau đăng ký (KH-GT-1 bản 2, mẫu chủ quán duyệt 05.12): thẻ voucher vừa nhận (kiểu thẻ ví voucher của demo) + dòng hạn + câu dùng voucher.
// Câu tả voucher là của POS (`mo_ta`, nguyên văn) — App không tự dựng câu, không ghi số tiền. `v` = một dòng `data[]` của GET /voucher.
export default function ChaoMungVoucher({ v }) {
  const ngay = dinhDangNgay(String(v.expires_at || '').slice(0, 10));
  return (
    <>
      <div className="voucher chao-mung-the">
        <div className="strip" />
        <div className="body vc-body">
          <div className="vc-than"><div className="t" {...ndDau('ud.vc.moTa')}>{v.mo_ta || v.reward_name || nd('ud.voucher.tenChung')}</div></div>
        </div>
      </div>
      <div className="chao-mung-han" {...ndDau(ngay ? 'dn.cm.han' : 'dn.cm.hanKhong')}>{ngay ? nd('dn.cm.han', { ngay }) : nd('dn.cm.hanKhong')}</div>
      <Chu k="dn.cm.cau" as="div" className="chao-mung-cau" />
    </>
  );
}
