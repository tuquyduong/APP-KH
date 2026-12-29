// Danh mục nội dung App KH — gộp mọi nhóm màn (mỗi nhóm MỘT tệp trong thư mục này). /admin (KH-ADMIN-1) tự sinh bảng sửa từ danh mục này.
// Nhóm màn mới: thêm tệp `<nhom>.js` xuất mảng mục rồi thêm vào DANH_MUC. Khuôn mục: src/noiDung/nd.js.
import { KHUNG_CHUNG } from './khungChung.js';
import { TRANG_CHU } from './trangChu.js';
import { MENU } from './menu.js';
import { DON_HANG } from './donHang.js';
import { TAI_KHOAN } from './taiKhoan.js';
import { KE_HOACH } from './keHoach.js';
import { TIEN_ICH } from './tienIch.js';
import { THE_HANG } from './theHang.js';
import { VI_TIEN } from './viTien.js';
import { DOI_QUA } from './doiQua.js';
import { GIAO_HANG } from './giaoHang.js';
import { CHINH_SACH } from './chinhSach.js';
import { LOI_QUAY } from './loiQuay.js';
import { CAI_APP } from './caiApp.js';
import { IPHONE } from './iphone.js';
import { FACE_ID } from './faceId.js';
import { MAN_RONG } from './manRong.js';
import { GIOI_THIEU } from './gioiThieu.js';
import { TAI_APP } from './taiApp.js';
import { THONG_BAO } from './thongBao.js';
import { DU_LIEU_MAY } from './duLieuMay.js';
import { PHAP_LY } from './phapLy.js';
import { SO_DIA_CHI } from './soDiaChi.js';
import { NHAP_MA } from './nhapMa.js';
import { COMBO } from './combo.js';
import { CHUONG } from './chuong.js';
import { ANDROID } from './android.js';

// Mỗi nhóm một tệp, mỗi việc chỉ điền tệp của mình (chat tạo sẵn 11.11.2026 — các việc chạy song song không sửa chung tệp này).
export const DANH_MUC = [...KHUNG_CHUNG, ...TRANG_CHU, ...MENU, ...COMBO, ...DON_HANG, ...TAI_KHOAN, ...CHUONG, ...SO_DIA_CHI, ...NHAP_MA, ...KE_HOACH, ...TIEN_ICH, ...THE_HANG, ...VI_TIEN, ...DOI_QUA, ...GIAO_HANG, ...LOI_QUAY, ...CAI_APP, ...IPHONE, ...ANDROID, ...FACE_ID, ...MAN_RONG, ...GIOI_THIEU, ...TAI_APP, ...CHINH_SACH, ...THONG_BAO, ...DU_LIEU_MAY, ...PHAP_LY];

/** Trang đích chung của nút (`loai: 'nut'`, như DESTS demo): [mã, tên cho chủ quán]. Màn có nút phải mở được mọi đích trong bảng này. */
export const DICH = [
  ['menu', 'Menu'], ['giovang', 'Menu · Giờ vàng'], ['tracnghiem', 'Trắc nghiệm thể trạng'], ['kehoach', 'Kế hoạch và nhắc việc'], ['uudai', 'Ưu đãi'], ['hang', 'Ưu đãi · Hạng thành viên'],
];
