import Man, { DauManCon } from '../components/Man.jsx';
import ChuongCuaBan from '../components/ChuongCuaBan.jsx';
import { nd } from '../noiDung/nd.js';

/** Tài khoản › Cài đặt › Chuông của bạn (/taikhoan/chuong, KH-NHAC-3). `san` = đã biết khách là ai. */
export default function Chuong({ san, lui }) {
  return (
    <Man id="chuong">
      <DauManCon tieuDe={nd('chuong.tieuDe')} phu={nd('chuong.phu')} lui={lui} />
      <ChuongCuaBan san={san} />
    </Man>
  );
}
