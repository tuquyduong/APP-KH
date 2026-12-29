// Chữ của KHU QUẢN TRỊ (/admin, Chế độ sửa) — cho nhân viên, không phải khách (KH-ADMIN-1 G1): hằng ở MỘT chỗ, KHÔNG vào danh mục nội dung,
// KHÔNG sửa ở /admin. Chỗ điền {…} thay bằng qt(khoa, { … }).
import { DS_MAN, taoDuongDan, slugMon } from '../duongDan.js';
import { nd } from './nd.js';
import { dinhDangNgay } from '../dinhDang.js';

/** Lời chặn khi bấm nút làm thật trong Chế độ sửa (api.js chặn lệnh ghi /api/kh; CheDoSua chặn nút không qua mạng). */
export const CHAN_KHI_SUA = 'Đang ở Chế độ sửa — nút này chỉ để xem';

/** Nút làm thật KHÔNG qua mạng bị khoá khi đang sửa — khoá `data-nd` của nút (Đăng xuất, xoá dữ liệu trên máy). Nút chưa có `data-nd`: xem trang_thai.md › Phát hiện. */
// (nút chỉ MỞ hỏi lại — bn.xoaViec, thuoc.xoa, xe.xoaXe, kh.xoaHet, chuky.tat — không cần: bước xoá thật là hx.xoa / kh.xoaHoiLai; bài thử canh danh sách đủ)
/** Khoá dùng chung cho nút MỞ hỏi lại và nút xoá thật (BangQuaHan, NguoiThan mở; HoiXoa xoá) → chỉ khoá khi nằm trong hộp hỏi lại `.hoi-xoa`. */
export const NUT_CHI_TRONG_HOI_LAI = ['hx.xoa'];
export const NUT_KHOA_KHI_SUA = ['tk.dangXuat', 'hx.xoa', 'tnk.xoa', 'kh.xoaHoiLai', 'xe.hangXoa', 'ti.xoaNgay', 'hs.so.boCo', 'cai.and.moChrome', 'chuong.xoa']; // chuong.xoa: xác nhận xoá chuông tự ghi (KH-NHAC-3) · hs.so.boCo: xác nhận xoá địa chỉ trong sổ (KH-SO-DIA-CHI); cai.and.moChrome: link mở Chrome rời App (KH-CAI-2)

/** Công tắc hay dùng hiện sẵn ở /admin: khoá → tên ngắn, dễ hiểu (KH-ADMIN-3b). Mọi công tắc khác nằm trong "Mọi công tắc" và ô Tìm. */
export const HAY_BAT_TAT = {
  'hien.faceid': 'Đăng nhập bằng Face ID / vân tay',
  'hien.faceid.moi': 'Mời khách bật Face ID sau khi đăng nhập',
  'hien.home.gv': 'Ô Giờ vàng ở Trang chủ',
  'hien.home.quiz': 'Trắc nghiệm thể trạng ở Trang chủ',
  'hien.home.cal': 'Kế hoạch và nhắc việc ở Trang chủ',
  'hien.home.ref': 'Mời bạn bè ở Trang chủ',
  'hien.dq': 'Đổi điểm lấy quà',
  'hien.vt.nap': 'Nạp tiền vào ví',
  'dip.tet.batNgay': 'Mặc áo Tết ngay (ngoài lịch)',
  'hien.mon.anhMinhHoa': 'Dòng "Hình ảnh minh hoạ" dưới ảnh món',
  'hien.ip.danhGia': 'Mời đánh giá trên App Store',
};

/** Sáu tiện ích trong Lịch: ba nấc Bật · Sắp ra mắt · Ẩn ngay ở trang /admin (KH-TIENICH-BT, chủ quán 27.12.2026). */
export const TIEN_ICH_BAT_TAT = { 'hien.ocTheoMua': 'Theo mùa', 'hien.ocVanKhan': 'Văn khấn', 'hien.ocNgayNho': 'Ngày cần nhớ', 'hien.ocXe': 'Xe cộ', 'hien.ocThuoc': 'Uống thuốc', 'hien.ocChuKy': 'Chu kỳ' };

const CHU = {
  tieuDe: 'Quản trị · Tứ Quý Đường',
  tieuDeLichSu: 'Lịch sử phiên bản · Tứ Quý Đường',
  dnTieu: 'Quản trị App khách hàng',
  dnPhu: 'Đăng nhập bằng tài khoản POS',
  dnTen: 'Tên đăng nhập',
  dnMatKhau: 'Mật khẩu',
  dnNut: 'Đăng nhập',
  dnDang: 'Đang đăng nhập…',
  chao: 'Xin chào, {ten}',
  banChay: 'Bản {so} đang chạy',
  khoTrong: 'Kho nội dung chưa có bản nào — App đang dùng chữ mặc định',
  soNhap: '{so} thay đổi chưa cập nhật',
  khongNhap: 'Không có thay đổi chờ cập nhật',
  hetHan: 'Phiên quản trị hết hạn lúc {luc}',
  nutSua: '✎ Sửa chữ, ảnh ngay trên App',
  nutLichSu: 'Lịch sử phiên bản',
  nutXuatNhap: 'Xuất / Nhập toàn bộ',
  nutKiemKhop: 'Kiểm khớp POS',
  nutThoat: 'Thoát quản trị',
  nutSuaApp: '✎ Chỉnh sửa App', // đầu màn Tài khoản, CHỈ trên máy từng vào /admin (KH-ADMIN-3a)
  veBang: '← Bảng quản trị',
  dangTai: 'Đang tải…',
  // Làm nhanh ở /admin (KH-ADMIN-3b)
  choDang: '{so} thay đổi chưa đăng',
  choDangPhu: 'Khách chưa thấy. Xem lại rồi bấm Đăng.',
  khongCho: 'Không có gì chờ đăng',
  khongChoPhu: 'Khách đang thấy bản {so}',
  dangChoKhach: 'Đăng cho khách ({so})',
  timNhanh: '🔍 Tìm chữ hoặc công tắc bất kỳ…',
  timThay: '{so} chỗ',
  hayDung: 'Bật / tắt hay dùng',
  tienIchLich: 'Tiện ích trong Lịch',
  tienIchLichPhu: 'Sắp ra mắt: khách thấy ô mờ, chưa bấm được. Ẩn: không thấy ô. Cả hai đều thôi nhắc; những gì khách đã ghi vẫn còn, bật lại là có đủ. Uống thuốc và Chu kỳ luôn ẩn trong App Android; Chu kỳ luôn ẩn với khách xưng anh, chú, bác, ông.',
  sapRaMat: 'Sắp ra mắt',
  moiCongTac: 'Mọi công tắc ({so})',
  bat: 'Bật',
  tat: 'Tắt',
  nhapNho: 'chưa đăng',
  nhapVuaDoi: 'Vừa có thay đổi khác được lưu — xem lại rồi bấm Đăng',
  taiLai: 'Chưa tải được — bấm để thử lại',
  // Hẹn giờ đăng (KH-HEN-1)
  henCo: 'Hẹn giờ đăng',
  henGio: 'Giờ đăng (giờ Việt Nam)',
  henPhu: 'Giờ Việt Nam. Tới giờ App tự đăng, có thể trễ khoảng một phút. Lịch giữ đúng nội dung lúc bấm hẹn: sửa tiếp không đổi lịch, muốn đổi thì huỷ rồi hẹn lại.',
  henNut: 'Hẹn đăng {so} thay đổi',
  henXong: 'Đã hẹn: khoảng {luc} App tự đăng {so} thay đổi',
  henTieu: 'Đang hẹn giờ',
  henLuc: 'Khoảng {luc}',
  henDaHen: 'đã hẹn khoảng {luc}',
  henConNua: '{ds} …và {so} chỗ khác',
  henLoi: 'Không đăng được: {ly_do}',
  henHuy: 'Huỷ lịch',
  henHuyCo: 'Huỷ thật',
  henGiu: 'Giữ lịch',
  henHuyCon: 'Huỷ lịch này? Phần chưa đăng vẫn còn các chỗ này, theo bản sửa mới nhất; có thể đăng hoặc hẹn lại.',
  henHuyMat: 'Huỷ lịch này? {so} thay đổi không còn ở phần chưa đăng: nếu khách cũng chưa thấy thì huỷ là mất nội dung đó.',
  henHuyXong: 'Đã huỷ lịch',
  henTrung: '{so} thay đổi đang chờ lịch khoảng {luc}',
  henTrungNgay: 'Đăng tất cả thì khách thấy luôn các thay đổi này. Tới giờ lịch vẫn chạy và đặt lại đúng nội dung lúc hẹn, đè cả bản sửa sau đó. Không cần nữa thì huỷ lịch ở trang /admin, khối "Đang hẹn giờ".',
  henTrungHen: 'Hẹn tất cả thì các thay đổi này nằm ở cả hai lịch.',
  henConLai: 'Chỉ đăng {so} thay đổi chưa hẹn',
  henConLaiHen: 'Chỉ hẹn {so} thay đổi chưa hẹn',
  henTatCa: 'Đăng tất cả ({so})',
  henTatCaHen: 'Hẹn tất cả ({so})',
  henDeSau: 'Để sau',
  henKhongDoc: 'Chưa kiểm được lịch hẹn giờ, chưa đăng gì. Thử lại sau ít phút.',
  henConCat: '{so} thay đổi của lần đăng bị dở chưa trả lại được vào phần chưa đăng. Máy này đang cất giữ: khoảng một phút nữa mở lại trang /admin trên máy này là tự lấy lại',
  henMatHan: '{so} thay đổi đã hẹn chưa trả lại được vào phần chưa đăng. Lịch hẹn vẫn giữ nội dung lúc hẹn; phần sửa sau khi hẹn cần nhập lại',
  henDaTra: 'Đã lấy lại {so} thay đổi của lần đăng bị dở',
  henVuaDoi: 'Lịch hẹn giờ vừa thay đổi. Xem lại rồi bấm lần nữa',
  henHetLich: 'Lịch này không còn: vừa chạy xong hoặc đã huỷ. Xem lại nội dung trên App',
  henKhongTach: 'Tài khoản này không có quyền Sửa nội dung nên không tách riêng phần chưa hẹn được.',
  // Thanh Chế độ sửa
  dangSua: 'Chế độ sửa',
  // KH-ADMIN-3c: nhấn giữ để sửa · Như khách · thấy chỗ đang ẩn
  giuDeSua: 'Nhấn giữ chữ / ảnh để sửa',
  nhuKhach: '👁 Như khách',
  dangNhuKhach: '👁 Đang như khách',
  nhuKhachBat: 'Khách đang thấy thế này: bản đang chạy, chưa có nháp',
  nhuKhachTat: 'Thấy tất cả: cả nháp, cả chỗ đang ẩn',
  khachDangThay: 'Đúng như khách đang thấy',
  daiNhap: 'Bản nháp: chỉ máy quản trị thấy, khách chưa thấy',
  dangN: 'Đăng ({so})',
  moMenu: 'Mở bảng quản trị',
  menuTieu: 'Quản trị',
  veTrangQT: 'Về trang quản trị',
  veTrangQTPhu: 'Việc chờ đăng · tìm chữ · bật / tắt · lịch sử',
  chuManMenu: 'Cả chữ chỉ hiện đôi khi (báo lỗi, thông báo)',
  thoatPhu: 'Bản nháp vẫn giữ. Muốn sửa tiếp thì đăng nhập lại',
  choAn: 'Khách không thấy · Ẩn',
  choSap: 'Khách thấy mờ · Sắp ra mắt',
  choKhac: 'Chỗ khác ngay đây:',
  khachThay: 'Khách đang thấy:',
  chuaLuuSai: 'Chưa lưu được. Sửa lại, hoặc bấm "Đóng, bỏ phần vừa gõ"',
  diToi: 'Đi tới màn',
  chuMan: 'Chữ của màn này',
  xemLai: 'Xem lại',
  capNhat: 'Cập nhật toàn bộ',
  thoatSua: '✕ Thoát quản trị',
  thoatXong: 'Đã thoát quản trị — bản nháp đã Lưu vẫn giữ',
  khoaPos: '🔒 Lấy từ POS — sửa ở {chiDuong}',
  khoaTuTinh: '🔒 App tự tính',
  khoaKhach: '🔒 Dữ liệu riêng của khách',
  // Bảng sửa
  luu: 'Lưu',
  dangLuu: 'Đang lưu…',
  boThayDoi: 'Bỏ thay đổi',
  dongKhongLuu: 'Đóng, bỏ phần vừa gõ',
  veMacDinh: 'Về mặc định',
  xong: 'Xong',
  daLuu: 'Đã lưu nháp — khách chưa thấy',
  dangMo: 'Đang mở…',
  boChuSai: 'Chữ vừa gõ chưa đúng nên không lưu, App giữ chữ cũ',
  chiXem: 'Tài khoản này chỉ được xem nên chưa lưu gì',
  daBo: 'Đã bỏ thay đổi',
  nguoiKhacLuu: 'Người khác vừa lưu chỗ này lúc {luc} ({nguoi})',
  coNhap: 'Có nháp chưa cập nhật · {nguoi} · {luc}',
  kyTu: '{so}/{toiDa} ký tự',
  kyTuKhong: '{so} ký tự',
  chipCan: 'Chỗ điền (bấm để chèn):',
  thieuChip: 'Thiếu chỗ điền: {ds}',
  thuaChip: 'Chỗ điền lạ: {ds}',
  quaDai: 'Dài quá {toiDa} ký tự',
  soTrong: 'Nhập số nguyên từ {a} đến {b}',
  khongHopLe: 'Chưa hợp lệ — xem lại các ô',
  trungDong: 'Có hai dòng giống hệt nhau',
  dich: 'Mở tới',
  anhChon: '📷 Chụp / chọn ảnh',
  anhDoi: '📷 Đổi ảnh',
  anhDangNen: 'Đang cắt và nén ảnh…',
  anhXong: 'Đã cắt và nén: {truoc} KB → {sau} KB',
  anhLoi: 'Không đọc được ảnh này',
  anhLon: 'Ảnh sau khi nén vẫn lớn hơn {kb} KB',
  tiLe: 'Tỉ lệ {tiLe}',
  themDong: '+ Thêm dòng',
  // Áo dịp lễ (KH-DIP-LE)
  'dip.them': '+ Thêm dịp',
  'dip.sua': 'Sửa',
  'dip.nhanBan': 'Nhân bản',
  'dip.xoa': 'Xoá',
  'dip.xoaChac': 'Bấm lần nữa để xoá',
  'dip.veDs': '‹ Danh sách dịp',
  'dip.banSao': '{ten} (bản sao)',
  'dip.moi': 'Dịp mới',
  'dip.tet': 'Tết Nguyên đán',
  'dip.tetGhi': '23 tháng Chạp → mùng 10, App tự tính. Sửa: tìm "Áo Tết"',
  'dip.duongLich': 'Tết Dương lịch',
  'dip.duongLichGhi': '30/12 → 02/01 hằng năm, dùng ảnh áo Tết. Sửa chữ, tắt hoặc đổi sang hình Hồ Gươm: tìm "Tết Dương lịch"',
  'dip.sanTen': 'Các dịp có sẵn (App tự mặc đúng ngày)',
  'dip.sanGhi': '{ngay}. Sửa chữ, ảnh hoặc bật tắt: tìm "{ten}"',
  'dip.sanTat': 'Đang tắt',
  'dip.trong': 'Chưa có dịp nào chị tự thêm.',
  'dip.f.ten': 'Tên dịp (hiện ở nhãn banner)',
  'dip.f.tu': 'Bật từ ngày',
  'dip.f.den': 'Đến hết ngày',
  'dip.f.lap': 'Lặp lại',
  'dip.f.che': 'Chế độ',
  'dip.f.chuc': 'Lời chúc',
  'dip.f.nho': 'Dòng nhỏ sau lời chúc ở Trang chủ (có thể bỏ trống)',
  'dip.f.mau': 'Màu áo',
  'dip.f.xen': 'Khi trùng ngày với dịp khác',
  'dip.lap.1': 'Chỉ lần này',
  'dip.lap.d': 'Hằng năm, theo ngày dương',
  'dip.lap.a': 'Hằng năm, theo ngày âm',
  'dip.che.lich': 'Theo lịch',
  'dip.che.bat': 'Bật ngay',
  'dip.che.tat': 'Tắt',
  'dip.xen.ngan': 'Không xen kẽ: dịp của quán trước dịp có sẵn; trùng Tết thì dịp ngắn ngày hơn',
  'dip.xen.xen': 'Xen kẽ từng ngày',
  'dip.trung': 'Trùng ngày với: {ds}',
  'dip.mau.do': 'Đỏ son',
  'dip.mau.hong': 'Hồng sen',
  'dip.mau.xanh': 'Xanh lá',
  'dip.mau.lam': 'Xanh đêm',
  'dip.mau.cam': 'Cam thu',
  'dip.anhMo': 'Ảnh màn mở (cần có)',
  'dip.anhMo.yc': 'Ảnh dọc 9:16, tốt nhất 1080 × 1920. Để trống khoảng giữa cho logo.',
  'dip.anhGoc': 'Hình góc trên phải (không bắt buộc)',
  'dip.anhGoc.yc': 'PNG đã tách nền, rộng từ 300.',
  'dip.anhThe': 'Hình ở thẻ hội viên (không bắt buộc)',
  'dip.anhThe.yc': 'PNG đã tách nền, dáng đứng, rộng từ 150.',
  'dip.anhRoi': 'Hình nhỏ rơi nhẹ (không bắt buộc)',
  'dip.anhRoi.yc': 'PNG đã tách nền, một vật (cánh hoa, lá, sao), từ 40 × 40. Cũng nở ở góc nút đang chọn.',
  'dip.boAnh': 'Bỏ ảnh',
  'dip.anhNho': 'Ảnh hơi nhỏ ({w} × {h}), lên App có thể bị mờ',
  'dip.anhTiLe': 'Ảnh {w} × {h} không phải 9:16, App đã cắt bớt cho vừa',
  'dip.anhNen': 'Ảnh có nền đặc, trên App sẽ thấy ô vuông. Nên dùng PNG đã tách nền',
  'dip.anhDat': 'Đạt · {w} × {h}',
  'dip.xemTruoc': 'Màn mở (xem trước)',
  'dip.xemGhi': 'App phía sau cũng đang mặc thử áo này. Khách chỉ thấy sau khi Lưu và Cập nhật toàn bộ.',
  'dip.thieu.ten': 'Còn dịp chưa đặt tên',
  'dip.thieu.ngay': 'Còn dịp chưa chọn đủ ngày bật và ngày hết',
  'dip.thieu.nguoc': 'Có dịp ngày hết sớm hơn ngày bật',
  'dip.thieu.anh': 'Còn dịp thiếu ảnh màn mở',
  len: '↑',
  xuong: '↓',
  boDong: '✕',
  khoaCauTruc: 'không sửa',
  hien: 'Hiện',
  an: 'Ẩn',
  soDong: '{so} dòng',
  trong: '(trống)',
  saiLuat: '(không hợp lệ — khách thấy chữ mặc định)',
  // Xem lại
  xemLaiTieu: '{so} thay đổi chưa cập nhật',
  khongThayDoi: 'Không có thay đổi',
  dong: 'Đóng',
  toiCho: 'Tới chỗ này',
  bo: 'Bỏ',
  oMan: 'Chỗ này ở màn: {man}',
  // Ô trống chỉ hiện ở Chế độ sửa (KH-GT-MON-1 → KH-HD-42: mọi thông tin món nhập ở POS) — khách không thấy
  moTaTrong: 'Mô tả, thành phần, công dụng, giới thiệu, video: chưa có — nhập ở POS › Kho › Thiết lập › Món & công thức › (món) › Mô tả hiển thị trên web',
  ghiChu: 'Ghi chú cho bản mới (không bắt buộc)',
  ghiChuDai: 'Ghi chú dài quá {toiDa} ký tự',
  capNhatBan: 'Cập nhật toàn bộ ({so}) · bản {ban}',
  capNhatGoi: 'Khách thấy ở lần mở App tới, không cần cập nhật App.',
  khongQuyenCapNhat: 'Tài khoản này chưa có quyền "Cập nhật toàn bộ"',
  daCapNhat: 'Đã cập nhật bản {so} — khách thấy ở lần mở App tới',
  coBanMoi: 'Có bản mới hơn — xem lại rồi cập nhật',
  // Đi tới màn / Chữ của màn này
  diToiTieu: 'Đi tới màn',
  chuManTieu: 'Chữ của màn này ({so})',
  chuManPhu: 'Kể cả chữ chỉ thỉnh thoảng mới hiện (thông báo, báo lỗi) và công tắc ẩn / hiện khối',
  chuManTrong: 'Chưa thấy chỗ sửa nào trên màn này',
  chuManTim: 'Tìm chữ',
  chuManTimGoiY: 'Gõ tên mục, tên nhóm, khoá hoặc chữ đang chạy (từ 2 ký tự) — tìm trong toàn bộ App',
  chuManKhongThay: 'Không thấy chữ nào',
  chuManConNua: 'Còn {so} mục nữa — gõ thêm cho gọn',
  canDangNhapKhach: 'cần đăng nhập khách',
  // chữ phân biệt hai màn khách cùng tên trong "Đi tới màn" (T-10) — khoá `pb.<trang>`
  'pb.thanhtoan': 'đơn hàng',
  'pb.thanhtoanthe': 'thẻ hạng',
  'pb.tracnghiem': 'giới thiệu',
  'pb.tracnghiemlam': 'đang làm',
  // Lịch sử
  lsTieu: 'Lịch sử phiên bản',
  lsTrong: 'Chưa có phiên bản nào',
  lsDangChay: 'đang chạy',
  lsTuBan: 'từ bản {so}',
  lsXem: 'Xem',
  lsSo: 'So với bản đang chạy',
  lsQuayLai: 'Khôi phục bản này',
  lsQuayLaiHoi: 'Khôi phục nội dung bản {so}? (tạo bản mới cùng nội dung; lịch hẹn giờ nếu có vẫn chạy)',
  lsQuayLaiCo: 'Khôi phục',
  lsQuayLaiXong: 'Đã khôi phục nội dung bản {cu} → thành bản {so}',
  lsTai: 'Tải về máy',
  lsSoMuc: '{so} mục đã sửa',
  lsKhongKhac: 'Giống hệt bản đang chạy',
  lsCu: 'Đang chạy',
  lsMoi: 'Bản {so}',
  xnTieu: 'Xuất / Nhập toàn bộ',
  xnPhu: 'Xuất: tải toàn bộ kho (mọi phiên bản, nháp, ảnh, nhật ký). Nhập: CHỈ khi kho trống (chuyển máy chủ / dựng lại).',
  xnXuat: 'Xuất toàn bộ',
  xnNhap: 'Nhập toàn bộ (chọn tệp)',
  xnTepLon: 'Tệp lớn quá {mb} MB',
  xnTepHong: 'Tệp không đọc được (không phải tệp Xuất toàn bộ)',
  xnXong: 'Đã nhập: {ban} bản, {nhap} nháp, {anh} ảnh, {nk} dòng nhật ký',
  xnKhongQuyen: 'Chỉ tài khoản có quyền "Xuất / nhập toàn bộ"',
};

/** Chữ khu quản trị theo khoá, điền {…}. */
export const qt = (khoa, bien) => String(CHU[khoa] ?? khoa).replace(/\{(\w+)\}/g, (x, t) => (bien && bien[t] != null ? String(t === 'luc' ? gioDeDoc(bien[t]) : bien[t]) : x));

/** Giờ POS / kho trả (`YYYY-MM-DDTHH:mm:ss`, giờ VN) → "HH:mm dd/mm/yyyy" (CLAUDE.md §6: không `new Date`); dạng lạ giữ nguyên. */
export const gioDeDoc = (chuoi) => dinhDangNgay(chuoi) || String(chuoi);

/** Tên tiện ích của Kế hoạch ở danh sách "Đi tới màn": khoá chữ của ô tiện ích (kh.o.<mã>); ngayle / saptoi chưa có ô riêng → tiêu đề màn. */
const KHOA_TEN_TIEN_ICH = { ngayle: 'ngc.tieuDe', saptoi: 'sap.tieuDe' };

/** Đường dẫn cho "Đi tới màn": tham số lấy giá trị có thật đầu tiên; không có → bỏ màn đó. Tên không trùng, không lộ mã thô; `dn` = màn cần đăng nhập khách. */
export function dsManDi(ds, don, dsCombo) { // `dsCombo` (KH-COMBO-1): quầy chưa có combo → không có màn combo để tới
  const ra = [], da = new Set();
  for (const e of DS_MAN) {
    const tham = {};
    const ok = [...e.mau.matchAll(/:(\w+)/g)].every(([, t]) => {
      if (t === 'slug') { const d = e.trang === 'combo' ? dsCombo : ds; tham.slug = d && d[0] ? slugMon(d[0], d) : ''; }
      else if (t === 'ma') tham.ma = e.trang !== 'phieuqua' && don && don[0] ? don[0].ma : ''; // :ma = mã ĐƠN; Phiếu quà (KH-DOI-1) không có mã mẫu → bỏ khỏi danh sách
      else if (e.cho) tham[t] = (Array.isArray(e.cho) ? e.cho : e.cho[t] || [])[0] || '';
      return !!tham[t];
    });
    const duong = ok && taoDuongDan(e.trang, tham);
    if (!duong || da.has(duong)) continue;
    da.add(duong);
    let ten = nd(e.tieuDe);
    const tenTi = tham.tienich ? nd(KHOA_TEN_TIEN_ICH[tham.tienich] || `kh.o.${tham.tienich}`) : '';
    if (tenTi && !ten.toLowerCase().includes(tenTi.toLowerCase())) ten += ` · ${tenTi}`; // "Văn khấn và lễ cúng" đã nói đủ → không thêm
    ra.push({ duong, ten, dn: !!e.canDN, trang: e.trang });
  }
  const dem = {};
  ra.forEach((x) => { dem[x.ten] = (dem[x.ten] || 0) + 1; });
  for (const x of ra) {
    if (dem[x.ten] < 2) continue;
    const pb = qt(`pb.${x.trang}`);
    x.ten += pb === `pb.${x.trang}` ? ` (${x.duong})` : ` (${pb})`; // chưa có chữ phân biệt → hiện đường dẫn, vẫn không trùng
  }
  return ra;
}
