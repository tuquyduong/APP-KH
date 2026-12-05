// Khung nhìn của App (KH-IOS-WEB-5): App iPhone mở lại sau khi xuống nền đôi khi còn phóng (~1,2 lần) / lệch ngang.
// Khi trang hiện lại (visibilitychange / pageshow) mà khung nhìn lệch → cuộn ngang về 0, bỏ phóng. Bình thường: không làm gì.
// Khung App iPhone chưa có hàm "quay lại App" trong web; khung phát `pageshow` thì hàm này chạy.

/** true khi trang lệch ngang (≥ 1px) hoặc đang phóng / thu (scale lệch 1 quá 1 %). Số hỏng / thiếu → false. */
export function khungNhinLech({ scrollX, scale } = {}) {
  const ngang = Number.isFinite(scrollX) && Math.abs(scrollX) >= 1;
  const phong = Number.isFinite(scale) && Math.abs(scale - 1) > 0.01;
  return ngang || phong;
}

// Vùng cuộn của App (demo_1.css): .phone overflow:hidden (lệnh / iOS tự cuộn tới ô nhập vẫn đặt được scrollLeft) và .screens overflow-y:auto.
const VUNG_CUON = ['.phone', '.screens'];

/** Chuẩn lại khung nhìn nếu lệch. Đang phóng: tạm thêm maximum-scale=1 vào thẻ meta rồi trả lại nội dung không có maximum-scale — khách vẫn chụm phóng được. */
export function chuanLaiKhungNhin(win, doc) {
  if (doc.visibilityState === 'hidden') return false;
  const scale = win.visualViewport ? win.visualViewport.scale : undefined;
  const lechTrong = VUNG_CUON.map((s) => doc.querySelector(s)).filter((e) => e && khungNhinLech({ scrollX: e.scrollLeft }));
  if (!khungNhinLech({ scrollX: win.scrollX, scale }) && !lechTrong.length) return false;
  win.scrollTo(0, win.scrollY || 0);
  for (const e of lechTrong) e.scrollLeft = 0;
  const the = khungNhinLech({ scale }) && doc.querySelector('meta[name="viewport"]');
  if (the) {
    // gốc = nội dung đã LỌC maximum-scale: hai lần gọi nối nhau (visibilitychange + pageshow) không lấy bản đang tạm làm gốc
    const goc = (the.getAttribute('content') || '').replace(/,\s*maximum-scale=[^,]*/g, '');
    the.setAttribute('content', `${goc}, maximum-scale=1`);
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
