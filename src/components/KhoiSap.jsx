// Ô ở nấc "Sắp ra mắt" (KH-ADMIN-3c, bản dùng thử chủ quán duyệt 25.12): mờ + nhãn, khách chưa bấm được. Nấc khác → trả nguyên con, không thêm phần tử nào.
// Lớp bọc `display:contents` nên không đổi bố cục hàng / lưới. Đang sửa (/admin) vẫn chạm, nhấn giữ được để soạn chữ trước khi mở.
import { nd, ndNac, dangThayCho } from '../noiDung/nd.js';

export default function KhoiSap({ k, children }) {
  if (ndNac(k) !== 'sap') return children;
  return <div className="khoi-sap" inert={!dangThayCho()} data-sap={k} style={{ '--chu-sap': JSON.stringify(nd('home.sapRaMat')) }}>{children}</div>;
}
