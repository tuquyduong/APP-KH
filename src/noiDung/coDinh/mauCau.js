// Mẫu chữ để HIỂU câu khách gõ ở ô tên việc (src/hieuCau.js, KH-NHAC-4) — không phải chữ hiện cho khách nên không ở danh mục /admin.
// Nhóm "rưỡi", "mai", "chiều"… phải khớp bảng GIO_BUOI, THU trong hieuCau.js; câu gõ không dấu được so bằng chính mẫu này đã bỏ dấu.
const BUOI = '(sáng|trưa|chiều|tối|đêm)';
export const MAU = {
  nuaTieng: 'nửa tiếng nữa|nửa giờ nữa',
  nua: '(\\d{1,3})\\s*(phút|giờ|tiếng|ngày|tuần) nữa',
  mungRam: '(?:(?:mỗi|hằng|hàng) )?(?:mùng|mồng) (?:1|một) (?:và |với )?(?:ngày )?rằm|rằm (?:và |với )?(?:mùng|mồng) (?:1|một)',
  moiBuoi: `(?:mỗi|hằng|hàng) ${BUOI}`,
  hang: '(?:mỗi|hằng|hàng) (ngày|tuần|tháng|năm)',
  moiThu: 'mỗi(?= thứ | chủ nhật| cn)',
  gio: `(?:(?:lúc|vào) )?(\\d{1,2})(?:\\s*(?:giờ|h|:(?=\\d\\d))\\s*(\\d{2}(?!\\d)|rưỡi)?| (rưỡi))(?: ${BUOI}(?: (nay|mai))?)?`,
  buoiNayMai: `${BUOI} (nay|mai)`,
  homNay: 'hôm nay',
  mai: 'ngày mai|mai',
  kia: 'ngày kia|ngày mốt',
  thu: `(?:${BUOI} )?(?:thứ (hai|ba|tư|năm|sáu|bảy|[2-7])|(chủ nhật|cn))( tuần sau| tới)?`,
  cuoiTuan: 'cuối tuần',
  ngaySo: 'ngày (\\d{1,2}/\\d{1,2})',
  buoi: `(?:buổi )?${BUOI}`,
  dauCau: /^(nhắc|nhac)( (tôi|mình|em|chị|anh|toi|minh))? /iu,
  cuoiCau: /(^| )(lúc|vào|luc|vao)$/iu,
  chuNgay: /(^| )(ngày|ngay)$/i,
};
