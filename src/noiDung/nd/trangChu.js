// Danh mục nội dung — TRANG CHỦ (demo #home). Khoá theo demo data-cms khi demo có; ẩn / hiện khối theo demo SECS (tiền tố "hien.").
// Không import tệp nào nhập src/dinhDang.js (dinhDang → nd.js → danh mục): vòng nạp làm sập khi nạp danh mục trước (bài thử thu_KHND3a canh).
// Khối demo chưa có ở App (Mời bạn bè home.ref) KHÔNG khai — xem viec/KH-ND-3a/doi_chieu_demo.md. Video hướng dẫn home.guide + Bán chạy | Ưu đãi: KH-ND-2.
const M = 'Trang chủ';
const G = 'Gợi ý món'; // nhóm riêng, gắn cho cả Trang chủ và màn kết quả trắc nghiệm (manNhom.js)
const chu = (khoa, ten, macDinh, them = {}) => ({ khoa, man: M, ten, loai: 'chu', macDinh, ...them });
const hien = (ma, ten, them = {}) => ({ khoa: `hien.${ma}`, man: M, ten: `Hiện khối: ${ten}`, loai: 'battat', macDinh: true, ...them });
const BA_NAC = { baNac: true }; // KH-ADMIN-3c: Bật · Sắp ra mắt · Ẩn
const khoa = (k, ten, khoaBoi, chiDuong) => ({ khoa: k, man: M, ten, khoaBoi, chiDuong });
const ANH_BANNER = '/anh/banner-trang-chu.webp';

export const TRANG_CHU = [
  // Đầu trang
  chu('home.sub', 'Dòng dưới lời chào', 'Tứ Quý Đường — {khauHieu}', { bien: ['khauHieu'] }),
  chu('home.mo', 'Dòng "quán đang mở"', 'Quán đang mở cửa'),
  khoa('home.quan', 'Thông báo quán đóng / mở lại', 'pos', 'POS › Cài đặt › Giờ hoạt động'),
  khoa('home.baoNghi', 'Báo trước kỳ nghỉ lễ (dưới lời chào)', 'pos', 'POS › Cài đặt › Giờ mở cửa'),
  // Thẻ "Xem cách dùng app" (demo guide-card, KH-ND-2): không có link YouTube đúng nào → ẩn thẻ
  chu('guide.t', 'Thẻ video hướng dẫn: dòng đậm', 'Xem cách dùng app trong 60 giây'),
  chu('guide.s', 'Thẻ video hướng dẫn: dòng phụ', 'Đặt món, trả bằng ví, Giờ vàng, nhắc việc'),
  chu('guide.dong', 'Thẻ video hướng dẫn: nút × ẩn thẻ (máy đọc màn hình)', 'Ẩn'),
  chu('guide.tieuDe', 'Bảng video hướng dẫn: tiêu đề', 'Video hướng dẫn'),
  chu('guide.nhan', 'Lớp phủ video hướng dẫn: dòng phụ dưới tên video', 'Video hướng dẫn · Tứ Quý Đường'),
  chu('guide.daHieu', 'Lớp phủ video hướng dẫn: nút dưới cùng (đóng video)', 'Đã hiểu'),
  {
    khoa: 'guide.ds', man: M, ten: 'Video hướng dẫn dùng App (link YouTube)', loai: 'danhsach', truong: { ten: 'chu', thoi_luong: 'chu', youtube: 'chu' }, macDinh: [],
    goiY: 'Mỗi dòng một video: "ten" (vd Đặt món & chọn topping), "thoi_luong" (vd 1 phút), "youtube" (link youtube.com/watch?v=…, youtu.be/…, youtube.com/shorts/…; video để Công khai hoặc Không công khai). Không có link đúng nào → ẩn thẻ.',
  },
  // Thẻ hội viên / thẻ mời
  { khoa: 'home.logo', man: M, ten: 'Logo nhỏ trên thẻ hội viên', loai: 'anh', macDinh: '/anh/logo-nho.webp', tiLe: '1:1' },
  chu('home.the.nhan', 'Thẻ hội viên: tên quán', 'TỨ QUÝ ĐƯỜNG'),
  chu('home.the.phu', 'Thẻ hội viên: dòng nhỏ', 'Thẻ hội viên'),
  // KH-CHUA-HV-2 (chủ quán 19.12): thẻ nhỏ khi khách chưa là hội viên (mờ; công tắc chung hien.ud.the.mo)
  { khoa: 'hien.ud.the.mo', man: M, ten: 'Làm MỜ thẻ hội viên khi khách chưa là hội viên — CẢ Trang chủ, Ưu đãi, Tài khoản (kèm chữ "Chưa là hội viên"; chạm thẻ → Hạng thành viên). Tắt → thẻ thường như cũ', loai: 'battat', macDinh: true }, // KH-UD-CHUA-HV → KH-CHUA-HV-2: dùng ở 3 màn → nhóm Trang chủ (ba tuyến đều gắn nhóm này)
  chu('home.the.chuaHv', 'Thẻ hội viên (khách chưa là hội viên, thẻ mờ): dòng chữ to', 'Chưa là hội viên'),
  chu('home.the.chuaHv.p', 'Thẻ hội viên (khách chưa là hội viên, thẻ mờ): dòng nhỏ mời mua thẻ', 'Xem & mua thẻ ›', { toiDa: 22 }),
  chu('home.hang', 'Thẻ hội viên: dòng hạng', 'Hạng {hang}', { bien: ['hang'] }),
  khoa('home.hang.ten', 'Tên hạng của khách', 'pos', 'POS › Cài đặt › Hạng thành viên'),
  chu('home.diem', 'Thẻ hội viên: chữ sau số điểm', 'điểm'),
  khoa('home.diem.so', 'Số điểm của khách', 'pos', 'POS › Khách hàng'),
  chu('home.moi.t', 'Thẻ mời (chưa đăng nhập): tiêu đề', 'Thành viên Tứ Quý Đường'),
  chu('home.moi.p', 'Thẻ mời (chưa đăng nhập): dòng mời', 'Đăng nhập / Đăng ký để tích điểm, nhận ưu đãi'),
  chu('home.moi.nut', 'Thẻ mời (chưa đăng nhập): nút', 'Đăng nhập'),
  // Ô Kế hoạch và nhắc việc (demo utilCal)
  chu('home.cal.tag', 'Ô Kế hoạch: nhãn', 'KẾ HOẠCH VÀ NHẮC VIỆC'),
  chu('home.cala', 'Ô Kế hoạch: dòng đậm', 'Trợ lý của bạn'),
  chu('home.calb', 'Ô Kế hoạch: viên nhỏ', 'Miễn phí'),
  chu('home.cal.am', 'Ô Kế hoạch: ngày âm', 'Âm lịch {ngay}/{thang}{nhuan}', { bien: ['ngay', 'thang', 'nhuan'] }),
  chu('home.cal.nhuan', 'Ô Kế hoạch: chữ sau tháng nhuận', ' nhuận'),
  chu('home.cal.tiet', 'Ô Kế hoạch: tiết khí', 'Tiết {tiet}', { bien: ['tiet'] }),
  chu('home.cal.viec', 'Ô Kế hoạch: số việc hôm nay', '{so} việc hôm nay ›', { bien: ['so'] }),
  chu('home.cal.quaHan', 'Ô Kế hoạch: số việc quá hạn (máy đọc màn hình)', '{so} việc quá hạn', { bien: ['so'] }),
  khoa('home.lich', 'Ngày dương, thứ, ngày âm, tiết khí, số việc', 'tutinh', 'App tự tính theo giờ POS và việc khách tự ghi'),
  // Banner khuyến mãi "Hôm nay" (demo today) — LUÔN hiện; today.t / today.s / today.cta là chữ mặc định khi POS không có quảng cáo, Giờ vàng, chương trình
  { khoa: 'today.bg', man: M, ten: 'Banner Hôm nay: ảnh nền', loai: 'anh', macDinh: ANH_BANNER, tiLe: '2:1' },
  chu('today.k', 'Banner Hôm nay: nhãn', 'HÔM NAY'),
  chu('today.t', 'Banner Hôm nay: tiêu đề mặc định', 'Hôm nay bạn muốn uống gì?'),
  chu('today.s', 'Banner Hôm nay: dòng phụ mặc định', ''),
  { khoa: 'today.cta', man: M, ten: 'Banner Hôm nay: nút mặc định', loai: 'nut', macDinh: { chu: 'Xem Menu ›', dich: 'menu' } },
  // Ô Giờ vàng + ô Trắc nghiệm
  chu('home.gvk', 'Ô Giờ vàng: nhãn', 'Giờ vàng'),
  chu('home.gv.dang', 'Ô Giờ vàng: đang chạy', '{so} món đang giảm', { bien: ['so'] }),
  chu('home.gv.den', 'Ô Giờ vàng: chữ nhỏ trên số −X% khi các món giảm KHÁC % nhau (X = % cao nhất)', 'tới'),
  khoa('home.gv.so', 'Phần trăm giảm, số món, giờ của Giờ vàng', 'pos', 'POS › Giờ vàng'),
  { khoa: 'home.q.anh', man: M, ten: 'Ô Trắc nghiệm: hình', loai: 'anh', macDinh: '/anh/the-chat-scale.svg', tiLe: '1:1' },
  chu('home.qk', 'Ô Trắc nghiệm: nhãn', 'Trắc nghiệm'),
  chu('home.qh', 'Ô Trắc nghiệm: câu hỏi', 'Bạn thuộc thể chất nào?'),
  chu('home.q.kq', 'Ô Trắc nghiệm: nhãn khi đã có kết quả', 'Thể trạng'),
  chu('home.q.xem', 'Ô Trắc nghiệm: dòng mở kết quả', 'Xem kết quả ›'),
  // Chăm sóc theo nhu cầu
  chu('home.sapRaMat', 'Nhãn trên ô đang ở nấc "Sắp ra mắt" (Kế hoạch, Trắc nghiệm, Mời bạn bè)', 'Sắp ra mắt', { toiDa: 20 }),
  chu('home.needs', 'Tiêu đề mục Chăm sóc theo nhu cầu', 'Chăm sóc theo nhu cầu'),
  khoa('home.need', 'Các ô nhu cầu (tên, ảnh, biểu tượng, thứ tự, thêm / bớt / ẩn)', 'pos', 'POS › Cài đặt quán › App khách hàng'),
  { khoa: 'home.disc', man: M, ten: 'Chú thích dưới mục nhu cầu', loai: 'doan',
    macDinh: 'Chỉ mang tính gợi ý theo dịp dùng — TQD kinh doanh thực phẩm thông thường, không phải thực phẩm bảo vệ sức khỏe.' },
  // Bán chạy nhất | Ưu đãi nhiều nhất (demo homeSeg / homeFeatured — KH-ND-2; thay "Món nổi bật")
  chu('home.feat', 'Khối Món nổi bật (Bán chạy nhất · Món mới): tên đọc cho máy đọc màn hình', 'Món nổi bật'),
  chu('home.seg.ban', 'Nút chọn: Bán chạy nhất', 'Bán chạy nhất'),
  chu('home.seg.uu', 'Tiêu đề phần gợi ý Ưu đãi nhiều nhất (màn kết quả trắc nghiệm) — Trang chủ bỏ tab này từ KH-UUDAI-GON', 'Ưu đãi nhiều nhất'),
  chu('home.seg.moi', 'Nút chọn: Món mới (món POS gắn nhãn Mới)', 'Món mới'),
  chu('home.uuDai.so', 'Ưu đãi nhiều nhất: số món tối đa (1–20) — nhóm Menu và phần gợi ý kết quả trắc nghiệm dùng chung; chỉ món đang có đợt giảm / Giờ vàng, % giảm lớn trước', '5'),
  { khoa: 'home.fmore', man: M, ten: 'Món nổi bật: nút xem tất cả', loai: 'nut', macDinh: { chu: 'Xem tất cả', dich: 'menu' } },
  khoa('home.mon', 'Món của tab Bán chạy · Món mới · Hot · Đặc biệt (nhãn món) — tên, giá, ảnh', 'pos', 'POS › Cài đặt › App khách hàng › Nhãn món (tích cho món ở Kho › món)'),
  // Ẩn / hiện khối (demo SECS)
  chu('home.nhac.giaHan', 'Nhắc gia hạn thẻ (còn vài ngày)', 'Thẻ {hang} còn {so} ngày — Gia hạn ›', { bien: ['hang', 'so'] }),
  chu('home.nhac.homNay', 'Nhắc gia hạn thẻ (hết hạn hôm nay)', 'Thẻ {hang} hết hạn hôm nay — Gia hạn ›', { bien: ['hang'] }),
  khoa('home.nhac.so', 'Số ngày còn của thẻ (đếm theo giờ quán)', 'tutinh', 'App tự tính từ hạn thẻ của POS'),
  { khoa: 'hien.nhacGiaHan', man: M, ten: 'Hiện khối: nhắc gia hạn thẻ hạng', loai: 'battat', macDinh: true },
  hien('home.baoNghi', 'Báo trước kỳ nghỉ lễ'), hien('home.member', 'Thẻ hội viên'), hien('home.cal', 'Thẻ Kế hoạch và nhắc việc', BA_NAC), hien('home.hb', 'Banner + Giờ vàng + Trắc nghiệm'),
  hien('home.gv', 'Ô Giờ vàng'), hien('home.quiz', 'Ô Trắc nghiệm', BA_NAC), hien('home.needs', 'Chăm sóc theo nhu cầu'), hien('home.feat', 'Món nổi bật (Bán chạy nhất · Món mới)'), hien('home.guide', 'Video hướng dẫn'),
  // KH-UUDAI-GON góp ý 11:21 + 11:41: Trang chủ chỉ 2 tab, mỗi tab một công tắc (tab không món vẫn tự ẩn)
  hien('home.tab.ban', 'tab Bán chạy nhất (món nổi bật)'), hien('home.tab.moi', 'tab Món mới (món nổi bật)'),
  // ----- Gợi ý món (KH-TN-3, chủ quán chọn 07.12): khối "Gợi ý hôm nay" ở Trang chủ + khối "Món quán gợi ý cho bạn" ở màn kết quả trắc nghiệm (Dưới 80% / chưa trả lời) -----
  { khoa: 'goiY.mon', man: G, ten: 'Món quán giới thiệu (mã món POS theo thứ tự; trống = ẩn phần "Quán giới thiệu" và khối Gợi ý hôm nay)', loai: 'danhsach', truong: { ma: 'chu' }, macDinh: [],
    goiY: 'Mã món POS (unique_id, vd juice_1), món muốn giới thiệu đứng đầu. Mã không có trong menu thì bỏ.' },
  { khoa: 'goiY.tieuDe.quan', man: G, ten: 'Trang chủ: tiêu đề khối gợi ý (khách chưa làm trắc nghiệm / Dưới 80%)', loai: 'chu', macDinh: 'Quán gợi ý hôm nay' },
  { khoa: 'goiY.tieuDe.the', man: G, ten: 'Trang chủ: tiêu đề khối gợi ý theo thể (khách Trên 80%; chỗ {the} là tên thể)', loai: 'chu', macDinh: 'Hợp với thể {the} của bạn', bien: ['the'] },
  { khoa: 'goiY.kq.tieuDe', man: G, ten: 'Màn kết quả trắc nghiệm: tiêu đề khối món (Dưới 80% / chưa trả lời)', loai: 'chu', macDinh: 'Món quán gợi ý cho bạn' },
  { khoa: 'goiY.seg.quan', man: G, ten: 'Màn kết quả: nút chọn "Quán giới thiệu"', loai: 'chu', macDinh: 'Quán giới thiệu' },
  { khoa: 'hien.home.goiY', man: G, ten: 'Hiện khối: Gợi ý hôm nay (Trang chủ)', loai: 'battat', macDinh: true },
  { khoa: 'hien.tnk.goiYChung', man: G, ten: 'Hiện khối: Món quán gợi ý cho bạn (màn kết quả, Dưới 80% / chưa trả lời)', loai: 'battat', macDinh: true },
];
