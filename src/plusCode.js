// Plus Code (Open Location Code) ĐẦY ĐỦ 10 ký tự — tự viết theo đặc tả OLC (github.com/google/open-location-code, docs/specification.md), không thư viện.
// Chỉ phần "mã đôi" (5 cặp vĩ / kinh, ô ~14 m): mỗi cặp là một chữ số cơ số 20 trên bảng chữ dưới đây; dấu "+" sau ký tự thứ 8. Ahamove hiểu mã này và ghim THEO MÃ.
const CHU = '23456789CFGHJMPQRVWX';
const O = 8000; // số ô trên mỗi độ ở độ dài 10 (20^3 / 1): 1 / 8000 độ = 0,000125°

/** (vĩ độ, kinh độ) độ thập phân → "7PG7XRXQ+RC"; không phải số hữu hạn, vĩ độ ngoài ±90 hoặc kinh độ ngoài ±180 → ''. */
export function maPlus(lat, lng) {
  if (typeof lat !== 'number' || typeof lng !== 'number' || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return '';
  // Số nguyên (làm tròn 6 chữ số trước khi lấy phần nguyên — như bản tham chiếu, tránh sai số dấu phẩy động ở mép ô).
  let vi = Math.min(Math.floor(Math.round((lat + 90) * O * 1e6) / 1e6), 180 * O - 1);
  let kinh = Math.floor(Math.round((lng + 180) * O * 1e6) / 1e6) % (360 * O);
  let ma = '';
  for (let i = 0; i < 5; i++) { ma = CHU[vi % 20] + CHU[kinh % 20] + ma; vi = Math.floor(vi / 20); kinh = Math.floor(kinh / 20); }
  return `${ma.slice(0, 8)}+${ma.slice(8)}`;
}

/** Mã 10 ký tự ở CUỐI chữ (đứng đầu, hoặc sau khoảng trắng / dấu phẩy) — nhóm 1 là mã. */
export const MA_PLUS_CUOI = new RegExp(`(?:^|[\\s,])([${CHU}]{8}\\+[${CHU}]{2})\\s*$`, 'i');
/** Mã 10 ký tự ở ĐẦU chữ (rồi dấu phẩy / khoảng trắng hoặc hết chuỗi) — dạng App gửi từ 07.12 (thử Ahamove: mã đầu luôn được theo; mã cuối bị bỏ qua với địa chỉ "ngách … ngõ …"). */
export const MA_PLUS_DAU = new RegExp(`^\\s*([${CHU}]{8}\\+[${CHU}]{2})(?=[\\s,]|$)[\\s,]*`, 'i');
