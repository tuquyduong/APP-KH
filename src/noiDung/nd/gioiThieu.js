// Danh mục nội dung — GIỚI THIỆU BẠN BÈ (KH-GT-1): ô "Mã giới thiệu" ở bước Thông tin của bạn, màn Mời bạn bè, dòng Tài khoản, thẻ Trang chủ.
// Khuôn mục và luật: src/noiDung/nd.js (CLAUDE.md §11). Khoá theo demo (data-cms) nếu demo có: home.refb, home.refs, rf.h, rf.s; còn lại đặt gt.* (màn) / dn.tt.* / tk.*.
// Mặc định KHÔNG có số tiền (số 20.000đ trong demo là số MẪU — phiếu mục 4): mức thưởng do POS quyết, chủ quán sửa câu ở /admin.
// Mã, số đã mời, thưởng tháng này là của POS → mục khoá (🔒 "Lấy từ POS").

const chu = (man) => (khoa, ten, macDinh, them = {}) => ({ khoa, man, ten, loai: 'chu', macDinh, ...them });
const doan = (man) => (khoa, ten, macDinh, them = {}) => ({ khoa, man, ten, loai: 'doan', macDinh, ...them });
const bat = (man) => (khoa, ten) => ({ khoa, man, ten: `Hiện khối: ${ten}`, loai: 'battat', macDinh: true });

const POS = 'POS › Cài đặt (giới thiệu bạn bè)';
const M = 'Mời bạn bè';
const cM = chu(M), dM = doan(M);

export const GIOI_THIEU = [
  // ── Ô ở màn Đăng nhập, bước 3 (chỉ khách MỚI) ──
  chu('Đăng nhập')('dn.tt.gt', 'Đăng nhập: bước 3, nhãn ô Mã giới thiệu', 'Mã giới thiệu (nếu có)'),
  doan('Đăng nhập')('dn.tt.gtGhiChu', 'Đăng nhập: bước 3, ghi chú dưới ô Mã giới thiệu', 'Bạn bè gửi mã cho bạn? Nhập để nhận quà.'),
  bat('Đăng nhập')('hien.dn.gt', 'ô Mã giới thiệu ở bước Thông tin của bạn'),

  // ── Chào mừng sau đăng ký (khách MỚI có điền mã giới thiệu): lời chào + voucher vừa nhận (từ ví voucher của POS) ──
  chu('Đăng nhập')('dn.cm.t', 'Chào mừng sau đăng ký: tên màn ({ten} = xưng hô + tên)', 'Chào mừng {ten}', { bien: ['ten'] }),
  doan('Đăng nhập')('dn.cm.cau', 'Chào mừng sau đăng ký: câu dưới thẻ voucher (chỉ hiện khi có voucher)', 'Voucher dùng khi đặt món trên App hoặc đọc số điện thoại ở quầy.'),
  chu('Đăng nhập')('dn.cm.han', 'Chào mừng sau đăng ký: dòng hạn voucher ({ngay} do POS)', 'Hạn {ngay} · nằm trong Ví voucher', { bien: ['ngay'] }),
  chu('Đăng nhập')('dn.cm.hanKhong', 'Chào mừng sau đăng ký: dòng khi voucher không có hạn', 'Nằm trong Ví voucher'),
  chu('Đăng nhập')('dn.cm.nut', 'Chào mừng sau đăng ký: nút mở Ví voucher', 'Xem Ví voucher'),
  chu('Đăng nhập')('dn.cm.sau', 'Chào mừng sau đăng ký: liên kết vào Trang chủ', 'Vào trang chủ'),
  bat('Đăng nhập')('hien.dn.cm', 'màn Chào mừng sau đăng ký (khách mới có mã giới thiệu)'),

  // ── Tài khoản + Trang chủ (chỉ khi POS bật giới thiệu cho khách) ──
  chu('Tài khoản')('tk.moi', 'Tài khoản: dòng Mời bạn bè', 'Mời bạn bè'),
  chu('Tài khoản')('tk.moi.phu', 'Tài khoản: dòng phụ Mời bạn bè', 'Chia sẻ mã của bạn cho bạn bè'),
  bat('Tài khoản')('hien.tk.moi', 'dòng Mời bạn bè ở Tài khoản'),
  chu('Trang chủ')('home.refb', 'Thẻ Mời bạn bè (cuối Trang chủ): dòng chính', 'Mời bạn bè, cùng nhận quà'),
  chu('Trang chủ')('home.refs', 'Thẻ Mời bạn bè (cuối Trang chủ): dòng phụ', 'Voucher khi bạn bè mua đơn đầu'),
  chu('Trang chủ')('home.refn', 'Thẻ Mời bạn bè (cuối Trang chủ): nút', 'Mời ›'),
  bat('Trang chủ')('hien.home.ref', 'thẻ Mời bạn bè cuối Trang chủ'),

  // ── Màn Giới thiệu bạn bè ──
  cM('gt.tieuDe', 'Mời bạn bè: tên màn', 'Giới thiệu bạn bè'),
  cM('gt.ma.nhan', 'Mời bạn bè: nhãn trên mã của khách', 'Mã của bạn'),
  cM('gt.chia', 'Mời bạn bè: nút Chia sẻ', 'Chia sẻ mã'),
  dM('gt.giaiThich', 'Mời bạn bè: ô giải thích (chữ chung — tên / mức quà do POS quyết, KHÔNG ghi số tiền ở đây)', 'Bạn bè nhận quà khi tạo tài khoản. Bạn nhận quà khi bạn bè mua đơn đầu.'),
  dM('gt.chiaSe', 'Mời bạn bè: câu gửi bạn bè khi bấm Chia sẻ mã (có tên khách, mã và link)', '{ten} mời bạn dùng App Tứ Quý Đường — nhập mã {ma} khi tạo tài khoản để nhận quà: {link}', { bien: ['ten', 'ma', 'link'] }),
  dM('gt.chiaSeKhongTen', 'Mời bạn bè: câu gửi bạn bè khi App chưa có tên khách (có mã và link)', 'Mời bạn dùng App Tứ Quý Đường — nhập mã {ma} khi tạo tài khoản để nhận quà: {link}', { bien: ['ma', 'link'] }),
  cM('gt.daMoi', 'Mời bạn bè: dòng số bạn đã mời', 'Đã mời: {so} người', { bien: ['so'] }),
  cM('gt.thuong', 'Mời bạn bè: dòng thưởng tháng này (đã nhận / trần)', 'Tháng này đã nhận quà: {so}', { bien: ['so'] }),
  cM('gt.daSaoChep', 'Mời bạn bè: báo khi đã sao chép lời mời', 'Đã sao chép lời mời — dán vào Zalo hoặc tin nhắn'),
  cM('gt.khongSaoChep', 'Mời bạn bè: báo khi máy không cho chia sẻ cũng không sao chép được', 'Chưa sao chép được, bạn thử lại nhé'),
  { khoa: 'gt.ma', man: M, ten: 'Mã giới thiệu của khách', khoaBoi: 'pos', chiDuong: POS },
  { khoa: 'gt.so', man: M, ten: 'Số bạn đã mời, thưởng tháng này / trần', khoaBoi: 'pos', chiDuong: POS },
];
