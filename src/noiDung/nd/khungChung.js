// Danh mục nội dung — KHUNG CHUNG: thanh tab, màn mở, nút chung của khung màn, tên màn trên tab trình duyệt, câu báo lỗi chung, khung lời chào.
// Khuôn mục và luật: src/noiDung/nd.js (CLAUDE.md §11). macDinh = chữ đang chạy (chép nguyên).
import { mucDatDuongLich, mucDipSan } from './dipCoSan.js';
import { KHAU_HIEU } from '../thuongHieu.js';

const M = 'Khung chung';
const chu = (khoa, ten, macDinh, them = {}) => ({ khoa, man: M, ten, loai: 'chu', macDinh, ...them });
const khoa = (k, ten, khoaBoi, chiDuong) => ({ khoa: k, man: M, ten, khoaBoi, chiDuong });
const tieuDe = (trang, ten) => chu(`tieuDe.${trang}`, `Tên màn trên tab trình duyệt: ${ten}`, ten);

export const KHUNG_CHUNG = [
  // Thanh tab
  chu('tab.trangchu', 'Thanh tab: Trang chủ', 'Trang chủ'),
  chu('tab.menu', 'Thanh tab: Menu', 'Menu'),
  chu('tab.giohang', 'Thanh tab: Giỏ hàng', 'Giỏ hàng'),
  chu('tab.uudai', 'Thanh tab: Ưu đãi', 'Ưu đãi'),
  chu('tab.taikhoan', 'Thanh tab: Tài khoản', 'Tài khoản'),
  chu('tab.aria', 'Thanh tab: tên đọc cho máy đọc màn hình', 'Điều hướng chính'),
  chu('tab.soMon', 'Thanh tab: số món trên tab Giỏ hàng (máy đọc màn hình)', '{so} món trong giỏ', { bien: ['so'] }),
  // Khung màn
  chu('khung.quayLai', 'Nút quay lại đầu màn con (máy đọc màn hình)', 'Quay lại'),
  chu('khung.maQR', 'Nút mã QR góc phải (máy đọc màn hình)', 'Mã QR thành viên'),
  // Màn mở + thương hiệu
  chu('brand.ten', 'Tên quán (máy đọc màn hình, màn mở)', 'Tứ Quý Đường'),
  chu('brand.slogan', 'Khẩu hiệu thương hiệu (màn mở, dưới lời chào Trang chủ)', KHAU_HIEU, { toiDa: 40 }),
  chu('splash.boQua', 'Màn mở: nút Bỏ qua', 'Bỏ qua ›'),
  chu('splash.soNgay', 'Màn mở: ngày thường cách mấy ngày hiện lại một lần', '10', { khoang: [1, 365] }),
  chu('splash.soNgayDip', 'Màn mở: trong dịp lễ cách mấy ngày hiện lại một lần', '1', { khoang: [1, 365] }),
  { khoa: 'splash.logo', man: M, ten: 'Màn mở: biểu tượng', loai: 'anh', macDinh: '/anh/logo-bieu-tuong.webp', tiLe: '1:1' },
  { khoa: 'splash.chu', man: M, ten: 'Màn mở: chữ Tứ Quý Đường (ảnh)', loai: 'anh', macDinh: '/anh/logo-chu.webp', tiLe: 'tự do' },
  // Tên màn trên tab trình duyệt: "<tên màn> · Tứ Quý Đường"
  chu('tieuDe.mau', 'Tên tab trình duyệt (khung)', '{man} · Tứ Quý Đường', { bien: ['man'] }),
  tieuDe('trangchu', 'Trang chủ'), tieuDe('menu', 'Menu'), tieuDe('mon', 'Món'), tieuDe('giohang', 'Giỏ hàng'), tieuDe('thanhtoan', 'Thanh toán'),
  tieuDe('theodoi', 'Theo dõi đơn'), tieuDe('uudai', 'Ưu đãi'), tieuDe('taikhoan', 'Tài khoản'), tieuDe('moibanbe', 'Giới thiệu bạn bè'), tieuDe('thongtin', 'Thông tin cá nhân'), tieuDe('matkhau', 'Mật khẩu & mã PIN'), tieuDe('chuong', 'Chuông của bạn'), tieuDe('donhang', 'Đơn hàng'),
  tieuDe('don', 'Chi tiết đơn'), tieuDe('hotro', 'Hỗ trợ'), tieuDe('qr', 'Mã thành viên'), tieuDe('dangnhap', 'Đăng nhập'), tieuDe('tracnghiem', 'Trắc nghiệm'),
  tieuDe('tracnghiemketqua', 'Kết quả thể trạng'), tieuDe('kiemkhop', 'Kiểm khớp POS'), tieuDe('kehoach', 'Kế hoạch và nhắc việc'),
  tieuDe('vankhan', 'Văn khấn và lễ cúng'), tieuDe('khongthay', 'Không tìm thấy trang'), tieuDe('chinhsach', 'Chính sách riêng tư'), tieuDe('dieukien', 'Điều kiện giao dịch chung'), tieuDe('vetqd', 'Về Tứ Quý Đường & chính sách'), tieuDe('xoatk', 'Xoá tài khoản'), tieuDe('xoatkcong', 'Hướng dẫn xoá tài khoản'),
  // Quảng cáo: dải mảnh ở đầu các trang + banner "Hôm nay" Trang chủ dùng CHUNG khung câu (chữ POS: tên chương trình, chữ quảng cáo, % và giờ Giờ vàng → khoá)
  chu('qc.xem', 'Quảng cáo: nút khi bấm được (dải và banner)', 'Xem ›'),
  chu('qc.dai.gv', 'Dải quảng cáo: câu Giờ vàng đang chạy', '⏰ Giờ vàng: giảm {phanTram}% đến {ketThuc}', { bien: ['phanTram', 'ketThuc'] }),
  chu('qc.dai.ct', 'Dải quảng cáo: câu chương trình đặc biệt', '🎁 {ten}', { bien: ['ten'] }),
  chu('qc.gv.tieuDe', 'Banner Hôm nay: tiêu đề khi Giờ vàng đang chạy', 'Giờ vàng: giảm {phanTram}%', { bien: ['phanTram'] }),
  chu('qc.gv.phu', 'Banner Hôm nay: dòng phụ khi Giờ vàng đang chạy', 'Đến {ketThuc} hôm nay', { bien: ['ketThuc'] }),
  chu('qc.dai.gvDen', 'Dải quảng cáo: câu Giờ vàng đang chạy, khi các món giảm KHÁC % nhau ({phanTram} = % cao nhất)', '⏰ Giờ vàng: tới −{phanTram}% đến {ketThuc}', { bien: ['phanTram', 'ketThuc'] }),
  chu('qc.gv.tieuDeDen', 'Banner Hôm nay: tiêu đề khi Giờ vàng đang chạy, các món giảm KHÁC % nhau ({phanTram} = % cao nhất)', 'Giờ vàng: giảm đến {phanTram}%', { bien: ['phanTram'] }),
  chu('qc.gv.nut', 'Banner Hôm nay: nút khi Giờ vàng đang chạy', 'Xem Menu ›'),
  chu('qc.ct.nut', 'Banner Hôm nay: nút khi có chương trình đặc biệt', 'Xem ưu đãi ›'),
  khoa('qc.pos', 'Tên, mô tả chương trình; chữ quảng cáo; % và giờ Giờ vàng', 'pos', 'POS › Chương trình / Giờ vàng / Quảng cáo'),
  // Câu báo lỗi chung khi POS không trả lời của mình (dinhDang.loiTheoCode)
  chu('loi.MANG_LOI', 'Báo lỗi: mất mạng', 'Không kết nối được. Kiểm tra mạng rồi thử lại.'),
  chu('loi.KH_CHUA_CAU_HINH', 'Báo lỗi: app chưa sẵn sàng', 'App khách chưa sẵn sàng. Vui lòng quay lại sau.'),
  chu('loi.KH_TOKEN_SAI', 'Báo lỗi: hết phiên đăng nhập', 'Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.'),
  chu('loi.TK_BI_KHOA', 'Báo lỗi: tài khoản đang bị quán khoá (chỉ hiện khi quầy không gửi câu riêng)', 'Tài khoản của bạn đang tạm khoá. Vui lòng liên hệ quán.'),
  chu('loi.tkKhoaDen', 'Báo lỗi tài khoản bị khoá: phần thêm khi khoá có hạn ({luc} = giờ mở lại)', 'Mở lại lúc {luc}.', { bien: ['luc'] }),
  chu('loi.LOI_MAY_CHU', 'Báo lỗi: máy chủ bận', 'Máy chủ đang bận. Thử lại sau ít phút.'),
  chu('loi.XUNG_HO_SAI', 'Báo lỗi: cách xưng hô sai', 'Cách xưng hô chưa hợp lệ. Hãy chọn lại.'),
  chu('loi.DIA_CHI_QUA_DAI', 'Báo lỗi: địa chỉ quá dài', 'Địa chỉ quá dài (tối đa 300 ký tự).'),
  chu('loi.TEN_KHONG_HOP_LE', 'Báo lỗi: tên sai', 'Tên chưa hợp lệ. Hãy nhập lại.'),
  chu('loi.YEU_CAU_KHONG_HOP_LE', 'Báo lỗi: thông tin gửi sai', 'Thông tin gửi đi chưa hợp lệ. Thử lại.'),
  chu('loi.TOPPING_KHONG_CHO_MON', 'Báo lỗi: topping không dùng cho món đã chọn', 'Topping này không dùng được cho món bạn chọn. Mời bạn chọn lại.'),
  chu('loi.TOPPING_SO_PHAN', 'Báo lỗi: số phần topping chưa hợp lệ', 'Số phần topping chưa hợp lệ. Mời bạn chọn lại.'),
  chu('loi.TOPPING_KHONG_BAN_RIENG', 'Báo lỗi: topping không bán riêng', 'Topping này không bán riêng, mời bạn thêm vào một món.'),
  chu('loi.MAT_KHAU_SAI', 'Báo lỗi: sai số điện thoại hoặc mật khẩu (một câu chung, không nói số có tồn tại không)', 'Số điện thoại hoặc mật khẩu chưa đúng'),
  chu('loi.MAT_KHAU_YEU', 'Báo lỗi: mật khẩu quá ngắn / quá dễ', 'Mật khẩu cần ít nhất 6 ký tự, không lặp một ký tự.'),
  chu('loi.MAT_KHAU_TRUNG_SDT', 'Báo lỗi: mật khẩu trùng số điện thoại', 'Mật khẩu không được trùng số điện thoại.'),
  chu('loi.CAN_MAT_KHAU_CU', 'Báo lỗi: cần mật khẩu hiện tại', 'Cần mật khẩu hiện tại, hoặc nhận mã qua Zalo để đặt lại.'),
  chu('loi.CAN_PIN_CU', 'Báo lỗi: cần mã PIN hiện tại', 'Cần mã PIN hiện tại để đổi mã PIN.'),
  chu('loi.XAC_NHAN_SAI', 'Báo lỗi: xác nhận xoá tài khoản chưa đúng', 'Xác nhận chưa đúng. Hãy thử lại.'),
  chu('loi.CON_DON_DANG_LAM', 'Báo lỗi: còn đơn đang làm nên chưa xoá được tài khoản', 'Bạn còn đơn đang làm. Hãy chờ đơn xong rồi xoá tài khoản.'),
  chu('loi.TK_GIA_DINH', 'Báo lỗi: đang dùng ví gia đình nên chưa xoá được tài khoản', 'Tài khoản đang dùng ví gia đình. Nhờ quầy gỡ trước rồi xoá tài khoản.'),
  chu('loi.CHUA_DONG_Y', 'Báo lỗi: chưa đồng ý Chính sách riêng tư', 'Bạn cần đồng ý Chính sách riêng tư để tiếp tục.'),
  chu('loi.CHUA_DONG_Y_DK', 'Báo lỗi (khi bật Điều kiện giao dịch chung — KH-DKGD): chưa đồng ý', 'Bạn cần đồng ý Điều kiện giao dịch chung và Chính sách riêng tư để tiếp tục.'),
  chu('loi.chung', 'Báo lỗi: lỗi khác', 'Có lỗi xảy ra. Thử lại sau.'),
  // Hỏi lại trước khi huỷ đơn chờ trả — dùng ở Theo dõi đơn ("Huỷ đơn") và Thanh toán ("Huỷ đơn đó"), KH-SUA-TONG-1 T-04 (khuôn components/HoiXoa.jsx)
  chu('hh.hoi', 'Hỏi huỷ đơn: câu hỏi lại ({tieu} = số đơn)', 'Bạn chắc chắn huỷ đơn {tieu}?', { bien: ['tieu'] }),
  chu('hh.khong', 'Hỏi huỷ đơn: nút giữ đơn (đóng câu hỏi)', 'Không'),
  chu('hh.co', 'Hỏi huỷ đơn: nút huỷ đơn thật', 'Huỷ'),
  chu('hh.aria', 'Hỏi huỷ đơn: tên hộp hỏi lại (máy đọc màn hình)', 'Xác nhận huỷ đơn'),
  chu('app.hetPhien', 'Thông báo nổi: phiên đăng nhập hết giữa lúc dùng (trang cần đăng nhập thì mở màn Đăng nhập, xong về đúng trang)', 'Phiên đăng nhập đã hết — đăng nhập lại để tiếp tục'),
  // Lời chào (Trang chủ, Hồ sơ): buổi + xưng hô do app tự chọn theo giờ POS; chữ từng phần sửa được.
  chu('chao.dau', 'Lời chào: chữ mở đầu', 'Chào'),
  chu('chao.sang', 'Lời chào: buổi sáng (5–11 giờ)', 'buổi sáng'),
  chu('chao.trua', 'Lời chào: buổi trưa (11–13 giờ)', 'buổi trưa'),
  chu('chao.chieu', 'Lời chào: buổi chiều (13–18 giờ)', 'buổi chiều'),
  chu('chao.toi', 'Lời chào: buổi tối', 'buổi tối'),
  chu('chao.ban', 'Lời chào: gọi khách chưa có tên', 'bạn'),
  // Áo Tết (KH-TET-1, chủ quán 24–25.12): tự bật 23 tháng Chạp → mùng 10 (âm lịch); mỗi chỗ khoác áo một công tắc; ảnh đổi được
  { khoa: 'hien.dip.tet', man: M, ten: 'Áo Tết: tự bật theo lịch âm (23 tháng Chạp → hết mùng 10 tháng Giêng)', loai: 'battat', macDinh: true },
  { khoa: 'dip.tet.batNgay', man: M, ten: 'Áo Tết: BẬT NGAY (xem trước hoặc ngoài lịch) — nhớ tắt sau', loai: 'battat', macDinh: false },
  { khoa: 'dip.tet.mauA', man: M, ten: 'Áo Tết: màn mở dùng mẫu A (thuỷ mặc nền ngà) thay mẫu B (đỏ son)', loai: 'battat', macDinh: false },
  { khoa: 'hien.dip.tet.manMo', man: M, ten: 'Áo Tết: màn mở (ảnh Tết + lời chúc)', loai: 'battat', macDinh: true },
  { khoa: 'hien.dip.tet.goc', man: M, ten: 'Áo Tết: cành mai góc trên mọi màn', loai: 'battat', macDinh: true },
  { khoa: 'hien.dip.tet.chao', man: M, ten: 'Áo Tết: lời chúc dưới lời chào Trang chủ', loai: 'battat', macDinh: true },
  { khoa: 'hien.dip.tet.banner', man: M, ten: 'Áo Tết: khung vàng + nhãn năm ở banner Trang chủ', loai: 'battat', macDinh: true },
  { khoa: 'hien.dip.tet.the', man: M, ten: 'Áo Tết: bông mai ở thẻ hội viên', loai: 'battat', macDinh: true },
  { khoa: 'hien.dip.tet.nen', man: M, ten: 'Áo Tết: nền Trang chủ ửng đỏ – vàng', loai: 'battat', macDinh: true },
  { khoa: 'hien.dip.tet.roi', man: M, ten: 'Áo Tết: cánh mai rơi nhẹ ở Trang chủ (tự tắt khi máy bật giảm chuyển động)', loai: 'battat', macDinh: true },
  { khoa: 'hien.dip.tet.tab', man: M, ten: 'Áo Tết: thanh tab dưới viền vàng, mục đang chọn đỏ son', loai: 'battat', macDinh: true },
  { khoa: 'hien.dip.tet.nut', man: M, ten: 'Áo Tết: nút chính đỏ son chữ vàng', loai: 'battat', macDinh: true },
  { khoa: 'dip.tet.anhManMo', man: M, ten: 'Áo Tết: ảnh màn mở (mẫu B)', loai: 'anh', macDinh: '/anh/tet/man_mo_b.webp', tiLe: '9:16' },
  { khoa: 'dip.tet.anhManMoA', man: M, ten: 'Áo Tết: ảnh màn mở (mẫu A)', loai: 'anh', macDinh: '/anh/tet/man_mo_a.webp', tiLe: '9:16' },
  { khoa: 'dip.tet.anhGoc', man: M, ten: 'Áo Tết: cành mai góc màn (nền trong suốt)', loai: 'anh', macDinh: '/anh/tet/mai_goc.webp', tiLe: 'tự do' },
  { khoa: 'dip.tet.anhThe', man: M, ten: 'Áo Tết: bông mai ở thẻ hội viên (nền trong suốt)', loai: 'anh', macDinh: '/anh/tet/mai_the.webp', tiLe: 'tự do' },
  { khoa: 'dip.tet.anhCanh', man: M, ten: 'Áo Tết: cánh mai rơi (nền trong suốt)', loai: 'anh', macDinh: '/anh/tet/canh.webp', tiLe: '1:1' },
  chu('dip.tet.chuc', 'Áo Tết: lời chúc trên màn mở', 'Chúc Mừng Năm Mới', { toiDa: 32 }),
  { khoa: 'dip.tet.anhHoa', man: M, ten: 'Áo Tết: hoa nhỏ ở góc nút đang chọn, thanh dưới', loai: 'anh', macDinh: '/anh/tet/hoa_mai.svg', tiLe: '1:1' },
  { khoa: 'dip.tet.anhHoaNha', man: M, ten: 'Áo Tết: hoa nhỏ ở nút Trang chủ (khác màu cho nổi trên nền vàng)', loai: 'anh', macDinh: '/anh/tet/hoa_dao.svg', tiLe: '1:1' },
  chu('dip.tet.chao', 'Áo Tết: lời chúc dưới lời chào Trang chủ', 'Chúc Mừng Năm Mới — Xuân {nam}', { bien: ['nam'], toiDa: 48 }),
  { khoa: 'dip.tet.anhNgang', man: M, ten: 'Áo Tết: nền NGANG của màn mở mẫu B (máy tính bảng, máy tính) — đổi ảnh dọc mẫu B thì đổi cả ảnh này', loai: 'anh', macDinh: '/anh/tet/man_mo_b_ngang.webp', tiLe: '3:2' },
  // Tết Dương lịch (KH-DIP-2, chủ quán 26.12.2026): 30/12 → 02/01, dùng ảnh + 9 công tắc của áo Tết, chữ riêng
  { khoa: 'hien.dip.duongLich', man: M, ten: 'Tết Dương lịch: tự mặc áo Tết từ 30/12 đến hết 02/01', loai: 'battat', macDinh: true },
  chu('dip.duongLich.chuc', 'Tết Dương lịch: lời chúc trên màn mở', 'Chúc Mừng Năm Mới', { toiDa: 32 }),
  chu('dip.duongLich.chao', 'Tết Dương lịch: lời chúc dưới lời chào Trang chủ', 'Chúc Mừng Năm Mới — Bình an, khoẻ mạnh', { toiDa: 48 }),
  chu('dip.duongLich.nhan', 'Tết Dương lịch: nhãn trên banner Trang chủ', 'Năm mới', { toiDa: 20 }),
  // Dịp lễ tự thêm (KH-DIP-LE, chủ quán 25.12): danh sách riêng, bảng sửa riêng (components/DipSua.jsx). Áo Tết giữ các mục ở trên.
  { khoa: 'dip.ds', man: M, ten: 'Áo dịp lễ: các dịp tự thêm (ảnh, màu, ngày bật tắt)', loai: 'danhsach', bang: 'dip', macDinh: [],
    truong: { ten: 'chu', tu: 'chu', den: 'chu', lap: 'chu', che: 'chu', xen: 'chu', chuc: 'chu', nho: 'chu', mau: 'chu', nen: 'chu', anhMo: 'anhTrong', anhGoc: 'anhTrong', anhThe: 'anhTrong', anhRoi: 'anhTrong',
      anhNgang: 'anhTrong', anhLon: 'anhTrong', anhKhach: 'anhTrong', anhNha: 'anhTrong', cd: 'chu', bangRon: 'chu', uu: 'chu' },
    truongThem: ['anhNgang', 'anhLon', 'anhKhach', 'anhNha', 'cd', 'bangRon', 'uu'] }, // KH-DIP-4: áo làm ở /admin/ao có đủ tám hình; `cd` có giá trị = bố cục mới (dip_tet.css mục 11)
  chu('dip.macNgay', 'Áo App: mã áo có sẵn đang mặc ngay, bỏ trống là theo lịch (sửa ở Quản trị › Áo App)', '', { toiDa: 20 }),
  mucDatDuongLich(M),
  ...mucDipSan(M), // 21 dịp có sẵn + hình Hồ Gươm (KH-DIP-3)
  chu('dip.tet.nhan', 'Áo Tết: nhãn trên banner Trang chủ', 'Tết {nam}', { bien: ['nam'], toiDa: 20 }),
];
