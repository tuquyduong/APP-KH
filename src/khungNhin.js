// Khung nhìn của App (KH-IOS-WEB-5): App iPhone mở lại sau khi xuống nền đôi khi còn phóng (~1,2 lần) / lệch ngang.
// Khi trang hiện lại (visibilitychange / pageshow) mà khung nhìn lệch → cuộn ngang về 0, bỏ phóng. Bình thường: không làm gì.
// Khung App iPhone chưa có hàm "quay lại App" trong web; có thì gọi chuanLaiKhungNhin() từ đó.

/** true khi trang lệch ngang (≥ 1px) hoặc đang phóng / thu (scale lệch 1 quá 1 %). Số hỏng / thiếu → false. */
export function khungNhinLech({ scrollX, scale } = {}) {
  const ngang = Number.isFinite(scrollX) && Math.abs(scrollX) >= 1;
  const phong = Number.isFinite(scale) && Math.abs(scale - 1) > 0.01;
  return ngang || phong;
}

/** Chuẩn lại khung nhìn nếu lệch. Đang phóng: tạm thêm maximum-scale=1 vào thẻ meta (iOS bỏ phóng) rồi trả lại nguyên nội dung cũ — khách vẫn chụm phóng được. */
export function chuanLaiKhungNhin(win, doc) {
  if (doc.visibilityState === 'hidden') return false;
  const scale = win.visualViewport ? win.visualViewport.scale : undefined;
  if (!khungNhinLech({ scrollX: win.scrollX, scale })) return false;
  win.scrollTo(0, win.scrollY || 0);
  const the = khungNhinLech({ scale }) && doc.querySelector('meta[name="viewport"]');
  if (the) {
    const goc = the.getAttribute('content') || '';
    the.setAttribute('content', `${goc.replace(/,\s*maximum-scale=[^,]*/g, '')}, maximum-scale=1`);
    win.setTimeout(() => the.setAttribute('content', goc), 100);
  }
  return true;
}

/** Gọi một lần lúc mở App (main.jsx). */
export function theoDoiKhungNhin() {
  const chay = () => chuanLaiKhungNhin(window, document);
  document.addEventListener('visibilitychange', chay);
  window.addEventListener('pageshow', chay);
}
