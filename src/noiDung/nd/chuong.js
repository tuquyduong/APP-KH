// Danh mục nội dung — CHUÔNG CỦA BẠN (/taikhoan/chuong và bảng mở lúc đặt nhắc — KH-NHAC-3). Khuôn mục và luật: src/noiDung/nd.js (CLAUDE.md §11).
// Chữ ghi âm + chữ khối "Chuông nhắc" dùng chung: tieng.* ở keHoach.js.
const M = 'Tài khoản › Chuông của bạn';
const cC = (khoa, ten, macDinh, them = {}) => ({ khoa, man: M, ten, loai: 'chu', macDinh, ...them });
const dC = (khoa, ten, macDinh, them = {}) => cC(khoa, ten, macDinh, { loai: 'doan', ...them });

export const CHUONG = [
  { khoa: 'hien.tk.chuong', man: 'Tài khoản', ten: 'Hiện khối: dòng Chuông của bạn (còn theo công tắc chuông tự ghi âm hien.kh.ghiAm)', loai: 'battat', macDinh: true },
  cC('chuong.tieuDe', 'Tên mục và tiêu đề màn', 'Chuông của bạn'),
  cC('chuong.phu', 'Dòng phụ dưới tên mục', 'Ghi âm lời nhắc của riêng bạn'),
  cC('chuong.dangDung', 'Dòng phụ ở Tài khoản khi đã đặt chuông mặc định', 'Đang dùng: {ten}', { bien: ['ten'] }),
  cC('chuong.coSan', 'Dòng nhỏ dưới Chuông của App', 'Có sẵn'),
  cC('chuong.ngheAria', 'Nút nghe thử một chuông (máy đọc màn hình)', 'Nghe thử {ten}', { bien: ['ten'] }),
  cC('chuong.macDinh', 'Nhãn chuông đang là mặc định', 'Mặc định'),
  cC('chuong.datMac', 'Nút đặt làm mặc định', 'Đặt mặc định'),
  cC('chuong.daMac', 'Báo vừa đặt mặc định', 'Nhắc mới sẽ dùng: {ten}', { bien: ['ten'] }),
  cC('chuong.doiTen', 'Nút Đổi tên', 'Đổi tên'),
  cC('chuong.luuTen', 'Nút Lưu tên', 'Lưu tên'),
  cC('chuong.thoi', 'Nút thôi đổi tên', 'Thôi'),
  cC('chuong.bo', 'Nút Xoá (hỏi lại trước)', 'Xoá'),
  cC('chuong.xoa', 'Câu hỏi trước khi xoá: nút Xoá', 'Xoá'),
  cC('chuong.giuLai', 'Nút giữ lại (không xoá)', 'Giữ lại'),
  cC('chuong.hoiLai', 'Câu hỏi trước khi xoá', 'Xoá chuông này? Việc đang dùng sẽ về Chuông của App.'),
  cC('chuong.tuGhi', 'Khối ghi âm: tiêu đề', 'Tự ghi âm'),
  cC('chuong.tuGhiPhu', 'Khối ghi âm: lời mời', 'Giọng của bạn, của con, hay một câu hát. Tối đa {giay} giây.', { bien: ['giay'] }),
  cC('chuong.dem', 'Khối ghi âm: số giây đang ghi', '{giay} / {toiDa} giây', { bien: ['giay', 'toiDa'] }),
  cC('chuong.daGhi', 'Khối ghi âm: ghi xong', 'Đã ghi {giay} giây', { bien: ['giay'] }),
  cC('chuong.mayLan', 'Số lần kêu: câu hỏi', 'Kêu mấy lần mỗi lần nhắc?'),
  dC('chuong.mayLanPhu', 'Số lần kêu: giải thích (web, App Android)', 'Cách nhau 30 giây, tắt lời nhắc là thôi kêu. Chuông của App chỉ kêu một lần.'),
  dC('chuong.mayLanPhuIp', 'Số lần kêu: giải thích (App iPhone)', 'Cách nhau 30 giây. Bạn mở App, hoặc tắt lời nhắc trong App, là thôi kêu. Chuông của App chỉ kêu một lần.'),
  dC('chuong.khongCo', 'Máy không tự ghi âm được', 'Máy này chưa tự ghi âm được. Nhắc việc dùng Chuông của App.'),
  cC('chuong.loiKho', 'Báo máy không cho lưu cài đặt', 'Máy này không cho lưu (cửa sổ riêng tư?), chưa đổi được'),
  cC('chuong.cho', 'Báo khi App chưa lấy xong thông tin tài khoản', 'Đang lấy thông tin tài khoản, thử lại sau ít giây'),
];
