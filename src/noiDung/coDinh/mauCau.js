// Mẫu chữ để HIỂU câu khách gõ ở ô tên việc (src/hieuCau.js, KH-NHAC-4) — không phải chữ hiện cho khách nên không ở danh mục /admin.
// Nhóm "rưỡi", "mai", "chiều"… phải khớp bảng GIO_BUOI, THU trong hieuCau.js; câu gõ không dấu được so bằng chính mẫu này đã bỏ dấu.
// Nguyên tắc: thà không hiểu (giữ nguyên chữ) còn hơn hiểu sai. "hàng" chỉ là "hằng" khi không phải hàng hoá; "mai" không phải tên hoa, tên người.
const BUOI = '(sáng|trưa|chiều|tối|đêm)', DV = '(ngày|tuần|tháng|năm)';
// Chữ đứng NGAY TRƯỚC làm mẫu mất nghĩa thời gian (hieuCau.js tự so: câu có dấu so đúng dấu — "chợ mai" khác "cho Mai", "uống trà hàng ngày" khác "trả hàng"; câu không dấu so bỏ dấu). KHÔNG dùng lookbehind `(?<…`: Safari / iPhone dưới 16.4 không hiểu, mở bảng là trắng màn.
export const TRUOC = {
  hang: 'giao nhận trả đặt lấy mua bán gửi ngân cửa khách kiểm xuất nhập đơn gom soạn chở ship đóng gọi xem chốt check dọn bốc quầy mặt xếp chuyển chờ order tồn hết về kho chọn lô kiện',
  mai: 'hoa cây cành chậu gốc bánh cô chị em bé bạn bà dì chú anh cho gặp với của tên quán nhà chùa phố hồng xuân thanh phương thu ngọc hoàng bạch ban tương sao',
  gio: 'trong khoảng mất suốt cả đủ mỗi cách',
  thu: 'lần người đứa tuần ngày tháng',
};
export const MAU = {
  nuaTieng: 'nửa tiếng nữa|nửa giờ nữa',
  nuaLe: '(\\d{1,2})\\s*(?:giờ|tiếng) (?:(\\d{1,2}) phút|rưỡi) nữa',
  nua: '(\\d{1,3})\\s*(phút|giờ|tiếng|ngày|tuần) nữa',
  mungRam: '(?:(?:mỗi|hằng|hàng) )?(?:mùng|mồng) (?:1|một) (?:và |với )?(?:ngày )?rằm|rằm (?:và |với )?(?:mùng|mồng) (?:1|một)',
  ngayThang: '(?:ngày )?(\\d{1,2}) (?:mỗi|hằng|hàng) tháng|(?:mỗi|hằng|hàng) tháng (?:vào )?ngày (\\d{1,2})',
  moiBuoiThu: `mỗi ${BUOI}(?= thứ | chủ nhật| cn)`,
  moiBuoi: `(?:mỗi|hằng) ${BUOI}`,
  moiDv: `mỗi ${DV}`,
  hang: `(?:mỗi|hằng) ${DV}`, // chỉ khi khách gõ có dấu
  hangHoa: `hàng ${DV}(?! (?:mai|nay|này|sau|tới|kia|mốt|trước|hôm|\\d{1,2}(?:/| tháng)))`,
  sauNhaHang: '(?:(?:lúc|vào) )?\\d{1,2}\\s*(?:h|giờ|:)|sáng|trưa|chiều|tối|đêm', // "lau nhà hàng ngày 7h" là lặp; "đặt nhà hàng ngày 5" là quán ăn
  moiThu: 'mỗi(?= thứ | chủ nhật| cn)',
  gio: '(?:(?:lúc|vào) )?(\\d{1,2})(?:\\s*(?:giờ|h)\\s*(\\d{1,2}) ?(?:phút|ph|p)|\\s*(?:giờ|h) kém (\\d{1,2})(?: phút)?|\\s*(?:giờ|h|:(?=\\d\\d))\\s*(\\d{2}(?!\\d)|rưỡi)?| (rưỡi))'
    + `(?: ${BUOI}(?: (nay|mai))?)?`,
  conGio: '\\d{1,2}\\s*(?:giờ|h|:\\d\\d)|(?:một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười) giờ',
  amNgay: '(?:ngày |mùng |mồng )?(\\d{1,2})(?:/| tháng )(\\d{1,2}) (?:âm lịch|âm)',
  ram: '(?:ngày )?rằm(?: tháng (\\d{1,2}))?(?! tháng)',
  conNgay: `âm lịch|mùng|mồng|ngày \\d{1,2}|mỗi ${BUOI}|(?:một|\\d{1,2}) lần`,
  conRam: 'rằm',
  buoiNayMai: `(ăn |cơm |bữa )?${BUOI} (nay|mai)`,
  homNay: 'hôm nay',
  mai: 'ngày mai|mai(?! (?:vàng|trắng|đỏ|tứ quý|chiếu|rùa))',
  kia: 'ngày kia|ngày mốt',
  thu: `(?:${BUOI} )?(?:thứ (hai|ba|tư|năm|sáu|bảy|[2-7])|(chủ nhật|cn))( tuần sau| tuần tới| tới| tuần này| này)?`,
  conThu: 'thứ (?:hai|ba|tư|năm|sáu|bảy|[2-7])|chủ nhật|cn',
  cuoiTuan: 'cuối tuần',
  ngaySo: 'ngày (\\d{1,2})(?:/| tháng )(\\d{1,2})',
  buoi: `(?:buổi )?${BUOI}`,
  dauCau: /^(nhắc|nhac) (tôi|mình|toi|minh) /iu,
  cuoiCau: /(^| )(lúc|vào|luc|vao)$/iu,
  chuNgay: /(^| )(ngày|ngay)$/i,
};
