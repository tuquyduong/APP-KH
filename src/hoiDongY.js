// KH-DONG-Y-2 — kho nhỏ "đang hỏi khách đồng ý Chính sách" (hợp đồng TẠM DONG-Y-2, chủ quán chọn A 10.12 18:52). Không React, không gọi mạng.
// api.js gọi `hoiDongY(loi)` khi một trong 5 cửa trả 403 CHUA_DONG_Y; App.jsx đọc kho này (useSyncExternalStore) để mở ManDongY kèm câu POS,
// rồi trả lời bằng `traLoiDongY(true | false)`. Đang hỏi mà có lượt khác cũng cần hỏi → dùng chung MỘT câu hỏi (không mở hai màn).

let soDongY = 0; // số lần khách đồng ý xong trong trang này (dungDongY gọi baoDaDongY) — api.js so để biết 403 về MUỘN của lệnh gửi TRƯỚC lúc đồng ý
let hoi = null; // { loi, p, xong } — `loi` = lỗi CHUA_DONG_Y gốc (Error của api.js: message = câu POS / chữ dự phòng, duLieu = thân POS)
const nghe = new Set();
const bao = () => nghe.forEach((f) => f());

/** Mở câu hỏi (hoặc dùng câu đang mở). Trả Promise<boolean>: true = khách đã đồng ý xong (POST /toi/dong-y thành công), false = "Để sau" / phiên mất. */
export function hoiDongY(loi) {
  if (hoi) return hoi.p;
  let xong;
  const p = new Promise((r) => { xong = r; });
  hoi = { loi, p, xong };
  bao();
  return p;
}

/** Khách quyết (hoặc App huỷ khi phiên mất): đóng màn, báo cho mọi lượt đang chờ. Không có câu hỏi nào → không làm gì. */
export function traLoiDongY(dongY) {
  if (!hoi) return;
  const h = hoi;
  hoi = null;
  bao();
  h.xong(dongY === true);
}

/** POS vừa ghi đồng ý (màn đồng ý của thao tác, màn mở App, cuối trang Chính sách). */
export const baoDaDongY = () => { soDongY++; };
export const soLanDongY = () => soDongY;

export const docHoiDongY = () => hoi;
export const ngheHoiDongY = (f) => { nghe.add(f); return () => { nghe.delete(f); }; };
