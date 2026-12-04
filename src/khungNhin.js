// Khung nhìn của App (KH-IOS-WEB-5): App iPhone mở lại sau khi xuống nền đôi khi còn phóng (~1,2 lần) / lệch ngang.
// Khi trang hiện lại (visibilitychange / pageshow) mà khung nhìn lệch → cuộn ngang về 0, bỏ phóng. Bình thường: không làm gì.
// Khung App iPhone chưa có hàm "quay lại App" trong web; khung phát `pageshow` thì hàm này chạy.

/** true khi trang lệch ngang (≥ 1px) hoặc đang phóng / thu (scale lệch 1 quá 1 %). Số hỏng / thiếu → false. */
export function khungNhinLech({ scrollX, scale } = {}) {
  const ngang = Number.isFinite(scrollX) && Math.abs(scrollX) >= 1;
  const phong = Number.isFinite(scale) && Math.abs(scale - 1) > 0.01;
  return ngang || phong;
}

// Nội dung thẻ meta viewport GỐC — chụp MỘT lần (hai lần gọi nối nhau không được lấy bản đang tạm có maximum-scale làm gốc).
let metaGoc = null;

/** Chuẩn lại khung nhìn nếu lệch. Đang phóng: tạm thêm maximum-scale=1 vào thẻ meta rồi trả lại nội dung GỐC — khách vẫn chụm phóng được. */
export function chuanLaiKhungNhin(win, doc) {
  if (doc.visibilityState === 'hidden') return false;
  const scale = win.visualViewport ? win.visualViewport.scale : undefined;
  const cuon = doc.querySelector('.screens'); // vùng cuộn thật của App (demo_1.css: .phone cắt, .screens cuộn)
  const lechTrong = !!cuon && khungNhinLech({ scrollX: cuon.scrollLeft });
  if (!khungNhinLech({ scrollX: win.scrollX, scale }) && !lechTrong) return false;
  win.scrollTo(0, win.scrollY || 0);
  if (lechTrong) cuon.scrollLeft = 0;
  const the = khungNhinLech({ scale }) && doc.querySelector('meta[name="viewport"]');
  if (the) {
    if (metaGoc === null) metaGoc = (the.getAttribute('content') || '').replace(/,\s*maximum-scale=[^,]*/g, '');
    the.setAttribute('content', `${metaGoc}, maximum-scale=1`);
    win.setTimeout(() => the.setAttribute('content', metaGoc), 100);
  }
  return true;
}

/** Gọi một lần lúc mở App (main.jsx). */
export function theoDoiKhungNhin() {
  const chay = () => chuanLaiKhungNhin(window, document);
  document.addEventListener('visibilitychange', chay);
  window.addEventListener('pageshow', chay);
}
