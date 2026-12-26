// Nút "✎ Chỉnh sửa App" ở đầu màn Tài khoản (KH-ADMIN-3a, chủ quán 26.12: nhớ theo máy, KHÔNG nối tài khoản khách với tài khoản quầy).
// Chỉ hiện trên máy từng đăng nhập /admin; khách → không có phần tử nào. Nút chỉ là lối tắt: còn vé thì vào Chế độ sửa, hết vé thì tới màn đăng nhập quản trị. Quyền do máy chủ kiểm vé.
import { coVe, batSua, dangSua, mayQuanTri } from '../noiDung/khoNoiDung.js';
import { qt } from '../noiDung/quanTri.js';
import { trongAppIphone } from '../iphone.js';

const DEN = '/trangchu';
const mo = () => {
  if (coVe()) { batSua(true); window.location.assign(DEN); return; } // vé hết hạn ở máy chủ → 401 đầu tiên tự đưa về đăng nhập quản trị (khoNoiDung.goiQT)
  window.location.assign(`/admin?tiep=${encodeURIComponent(DEN)}`);
};

export default function NutSuaApp() {
  if (!mayQuanTri() || trongAppIphone() || dangSua()) return null; // App iPhone không có /admin; đang sửa thì đã có thanh sửa
  return <button type="button" className="nut-sua-app" onClick={mo}>{qt('nutSuaApp')}</button>;
}
