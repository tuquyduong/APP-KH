// Quyền nhắc việc của ĐIỆN THOẠI: App iPhone (src/iphone.js) hay App Android bản mới (src/androidMay.js) — màn hình chỉ hỏi ở đây, không tự chọn (KH-AND-2). Ngoài hai App đó: { bo_qua: true }.
import { trongAppIphone, quyenNhacMay as quyenIphone, xinQuyenNhacMay as xinIphone, moCaiDatApp as moIphone } from './iphone.js';
import { quyenNhacMay as quyenAndroid, xinQuyenNhacMay as xinAndroid, moCaiDatApp as moAndroid } from './androidMay.js';
import { dangNoiMay } from './nhacAndroid.js';
import { hoiQuyenTrinhDuyet } from './thongBaoDay.js';

/** Máy này tự báo nhắc việc được cả khi App đã đóng. */
export const mayTuNhac = () => trongAppIphone() || dangNoiMay();
export const quyenNhacMay = () => (dangNoiMay() ? quyenAndroid() : quyenIphone());
/** CHỈ gọi trong cú chạm của khách. */
export const xinQuyenNhacMay = () => (dangNoiMay() ? xinAndroid(hoiQuyenTrinhDuyet) : xinIphone());
/** Mở Cài đặt của máy; `muc` chỉ App Android dùng: 'thong_bao' | 'dung_gio' | 'app'. */
export const moCaiDatApp = (muc = 'thong_bao') => (dangNoiMay() ? moAndroid(muc) : moIphone());
