// Nhiều tab cùng trình duyệt dùng chung MỘT kho (localStorage) — token khách ở khoá `kh_token` (api.js), dấu vết khách giữ máy ở `kh_chu` (luuMay.js) (KH-PHIEN-TAB).
// Tab khác đăng xuất / hết phiên / "Để sau" (xoá token) hay đăng nhập khách KHÁC (đổi token + dấu vết) thì tab này phải theo, không được giữ khách cũ trên màn.
// Hàm thuần: App.jsx gọi khi nhận sự kiện `storage` của hai khoá trên (chỉ tab KHÁC ghi mới có sự kiện) và khi trang hiện lại (`pageshow` persisted / `visibilitychange` —
// tab đóng băng có thể lỡ sự kiện); phiên chỉ ở bộ nhớ trang (phienChiBoNho) thì không gọi.
//   dangNhap — tab này đang là khách đăng nhập · token — token ĐANG nằm trong kho (đọc thẳng kho, không phải token tạm trong bộ nhớ trang)
//   chu — dấu vết `kh_chu` đang nằm trong kho · chuTab — dấu vết khách tab này đang hiện (lấy lúc vào phiên và sau khi biết khách)
// Trả: 'thoat' — token đã bị xoá: thoát phiên như hết phiên (KHÔNG xoá thêm dữ liệu máy — tab kia đã xoá theo §8);
//      'napLai' — có token của khách KHÁC (hoặc tab đang là khách vãng lai mà tab khác vừa đăng nhập): nạp lại trang như khách mới;
//      'docLai' — tab đang vãng lai, `kh_chu` vừa bị xoá / đổi (`doiChu`): luuMay.js dọn dữ liệu khách TRƯỚC khi xoá / ghi `kh_chu`, mà sự kiện của từng khoá tới
//                 tab này lần lượt → lúc 'thoat' (sự kiện token, tới trước) giỏ trong kho có thể chưa bị xoá; tới đây mới đọc lại giỏ;
//      '' — không làm gì (token đổi mà CÙNG khách: tự gia hạn, đổi mật khẩu).
export function xetPhienTab({ dangNhap, token, chu, chuTab, doiChu = false }) {
  if (!token) return dangNhap ? 'thoat' : doiChu ? 'docLai' : '';
  if (!dangNhap) return 'napLai';
  return (chu || null) === (chuTab || null) ? '' : 'napLai';
}

/** Phiên của tab chỉ nằm trong bộ nhớ trang (kho chặn ghi, token tạm KH-MK-1): token đang dùng khác token trong kho → không có tab nào chia sẻ, không so lại. */
export function phienChiBoNho(tokenDung, tokenKho) {
  return !!tokenDung && tokenDung !== tokenKho;
}

/** Token đang nằm trong kho (không rơi về bộ nhớ trang); kho chặn → ''. */
export function docTokenKho(khoa, k = () => localStorage) {
  try { return k().getItem(khoa) || ''; } catch { return ''; }
}
