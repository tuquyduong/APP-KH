import { createRoot } from 'react-dom/client'
import './giaoDien/demo.css'
import './giaoDien/demo_tracnghiem.css'
import './giaoDien/demo_gv.css'
import './giaoDien/demo_mua.css'
import './giaoDien/demo_dot.css' // KH-DOT-CO: giá ưu đãi gạch + hàng chọn cỡ ly (chép demo)
import './giaoDien/giaoDien.css'
import './giaoDien/khau_hieu.css'
import './giaoDien/che_do_sua.css'
import './giaoDien/cho.css'
import './giaoDien/topping.css'
import './giaoDien/mat_khau.css'
import './giaoDien/giao_hang.css'
import './giaoDien/so_dia_chi.css'
import './giaoDien/cai_app.css'
import './giaoDien/luu_y.css'
import './giaoDien/gio_vang_diem.css' // KH-HD64: Giờ vàng báo trước (v62) + nhãn ×N điểm, Dự kiến nhận điểm (v64)
import App from './App.jsx'
import QuanTri from './pages/QuanTri.jsx'
import './giaoDien/man_rong.css' // màn rộng ≥ 1024 px (KH-UI-4) — nạp SAU mọi CSS của màn để đè đúng
import { dangKySW } from './dangKySW.js'
import { docDuongDan } from './duongDan.js'
import { batDauNoiDung } from './noiDung/khoNoiDung.js'
import { batDauNghe } from './caiApp.js'
import { theoDoiKhungNhin } from './khungNhin.js'
import { trongAppAndroid } from './appAndroid.js'
import { batDauMay } from './androidMay.js'
import { tungNoiMay } from './nhacAndroid.js'
import { nhanNgayTuDiaChi } from './components/dungKeHoach.js'

// Bản nội dung trên máy nạp ĐỒNG BỘ trước lần vẽ đầu (không chớp chữ mặc định) + chặn ghi nếu đang Chế độ sửa (KH-ADMIN-1 B2, D7).
batDauNoiDung()
// Sự kiện cài App của Android (KH-CAI-1) có thể tới trước khi màn vẽ: bắt NGAY, trước createRoot.
batDauNghe()
// App Android (KH-ANDROID-3): ghi nhận ngay lần tải đầu — tải lại trang là mất dấu referrer.
const trongApp = trongAppAndroid() // luôn gọi: ghi dấu phiên
if (trongApp && tungNoiMay()) nhanNgayTuDiaChi() // chạm lời nhắc việc: mở đúng ngày của việc (KH-AND-2). App Android bản cũ chưa từng nối: không đổi gì
batDauMay() // App Android bản mới (KH-AND-2): Chrome đưa cửa ngay khi trang tải xong, phải nghe từ TRƯỚC đó
// /admin* (KH-ADMIN-1) dựng riêng, không mount vỏ App khách: vỏ (khi mount) tự gọi /hang, /gio-vang, /menu… và có thanh tab.
const duong = docDuongDan(window.location.pathname + window.location.search)
createRoot(document.getElementById('root')).render(duong.quanTri ? <QuanTri duong={duong} /> : <App />)
dangKySW()
theoDoiKhungNhin()
