// Chính sách riêng tư (KH-IOS-WEB-2) + Điều kiện giao dịch chung (KH-DKGD, cùng khuôn): nội dung CỐ ĐỊNH trong mã App — mỗi phiên bản một tệp `noiDung/coDinh/chinh_sach_v<N>.md`, KHÔNG sửa đè bản đã phát hành
// (chủ quán 02.12: git giữ nguyên văn mọi bản = bằng chứng khách đồng ý nội dung gì). Hàm thuần, không React — bài thử cong_cu/thu_KHIOSWEB2.js nạp thẳng.
// Tệp chữ nạp bằng `import.meta.glob` (Vite) bọc try/catch: bản dựng thử bằng esbuild / Node không có glob → bảng rỗng, KHÔNG làm vỡ các bài thử dựng App.

/** Số phiên bản chính sách App đang dùng — CHỈ trong mã, không hiện trên trang. Đổi chính sách = tệp `v<N+1>` + tăng số này (việc sau). */
export const PHIEN_BAN_CHINH_SACH = 4; // v3 = + Face ID / vân tay (25.12); v4 = + App trên điện thoại Android (chủ quán duyệt chữ 26.12 19:34) → khách đồng ý lại một lần
/**
 * Công tắc Điều kiện giao dịch chung (KH-DKGD). TẮT: trang /dieu-kien-giao-dich vẫn mở được bằng đường dẫn (chủ quán xem trước), nhưng 5 dòng của nó ở chân trang
 * và trang "Về Tứ Quý Đường & chính sách" ẨN. Chủ quán chốt bật CÙNG Chính sách bản 3 ở lần gộp cuối (QĐ 10.12 19:25): đổi thành true cùng lúc PHIEN_BAN_CHINH_SACH = 2.
 */
export const BAT_DIEU_KIEN = true;
/** Số phiên bản Điều kiện giao dịch chung App đang dùng — tệp `noiDung/coDinh/dieu_kien_v<N>.md`. v1 = bản CHỐT POS (chủ quán duyệt 11.12 12:55); v2 (chủ quán 24.12: "ra bản mới ngay, nhất quán tất cả") = ghi đúng quy định POS đang chạy ở 2.3, 5.4, 7.3, 8.3, 8.4; hiệu lực ngay 24.12 (chủ quán 24.12 09:24: chưa khai trương, chưa có khách). Khách KHÔNG phải đồng ý lại (màn đồng ý chỉ theo PHIEN_BAN_CHINH_SACH). */
export const PHIEN_BAN_DIEU_KIEN = 2;

let NGUON = {}, NGUON_DK = {};
try { NGUON = import.meta.glob('./noiDung/coDinh/chinh_sach_v*.md', { query: '?raw', import: 'default', eager: true }); } catch { /* không phải Vite */ }
try { NGUON_DK = import.meta.glob('./noiDung/coDinh/dieu_kien_v*.md', { query: '?raw', import: 'default', eager: true }); } catch { /* không phải Vite */ }

/** { <số phiên bản>: <chữ markdown> } suy từ TÊN tệp (`<tiền tố>_v<N>.md`). */
const bangTheoBan = (nguon, tienTo) => Object.fromEntries(Object.entries(nguon)
  .map(([duong, chu]) => [Number((new RegExp(`${tienTo}_v(\\d+)\\.md$`).exec(duong) || [])[1]), chu])
  .filter(([so, chu]) => so > 0 && typeof chu === 'string'));
export const BANG_CHINH_SACH = bangTheoBan(NGUON, 'chinh_sach');
export const BANG_DIEU_KIEN = bangTheoBan(NGUON_DK, 'dieu_kien');

/** Chữ chính sách của phiên bản đang dùng; chưa nạp được → ''. */
export const chinhSachHienTai = () => BANG_CHINH_SACH[PHIEN_BAN_CHINH_SACH] || '';
/** Chữ Điều kiện giao dịch chung của phiên bản đang dùng; chưa nạp được → ''. */
export const dieuKienHienTai = () => BANG_DIEU_KIEN[PHIEN_BAN_DIEU_KIEN] || '';

/**
 * Dòng nhóm "Chính sách" (chân trang Trang chủ + trang Về Tứ Quý Đường) → Điều của Điều kiện giao dịch chung nó mở (`null` = đầu văn bản).
 * Số Điều theo bản v1 — bài cong_cu/thu_KHDKGD.js kiểm tên Điều khớp (đổi bản Điều kiện mà đánh số lại thì sửa ở đây).
 */
export const DIEU_CUA_DONG = { 'pl.cs.dkgd': null, 'pl.cs.giao': '10', 'pl.cs.doiTra': '9', 'pl.cs.thanhToan': '5', 'pl.cs.khieuNai': '12' };

/** Các dòng nhóm "Chính sách" theo thứ tự hiện: [{ khoa, trang, tham }]. Công tắc tắt → chỉ Chính sách riêng tư. */
export function dongChinhSach(bat = BAT_DIEU_KIEN) {
  const dk = (khoa) => ({ khoa, trang: 'dieukien', tham: DIEU_CUA_DONG[khoa] ? { dieu: DIEU_CUA_DONG[khoa] } : {} });
  return [
    ...(bat ? ['pl.cs.dkgd', 'pl.cs.giao', 'pl.cs.doiTra', 'pl.cs.thanhToan'].map(dk) : []),
    { khoa: 'pl.cs.riengTu', trang: 'chinhsach', tham: {} },
    ...(bat ? [dk('pl.cs.khieuNai')] : []),
  ];
}

/**
 * Có phải hỏi khách cũ đồng ý (màn che ManDongY) không? `khach` = khối `khach` của GET /toi.
 * Vắng khoá `dong_y_phien_ban` (POS chưa gộp DONG-Y-1, hoặc bản tóm tắt trên máy) → KHÔNG; `null` hoặc số nhỏ hơn bản hiện tại → CÓ; còn lại → không.
 */
export function canHoiDongY(khach) {
  if (!khach || typeof khach !== 'object') return false;
  const v = khach.dong_y_phien_ban; // vắng khoá → undefined → rơi xuống "không hỏi" (chỉ `null` thật mới hỏi)
  return v === null || (typeof v === 'number' && Number.isFinite(v) && v < PHIEN_BAN_CHINH_SACH);
}

/** Một dòng markdown → các đoạn { chu, dam, nghieng }. `**` bật / tắt đậm, `*` bật / tắt nghiêng (lồng nhau được); ký tự khác giữ nguyên. */
function doanDong(dong) {
  const ra = [];
  let dam = false, nghieng = false, chu = '';
  const chot = () => { if (chu) ra.push({ chu, dam, nghieng }); chu = ''; };
  for (let i = 0; i < dong.length; i++) {
    if (dong[i] !== '*') { chu += dong[i]; continue; }
    chot();
    if (dong[i + 1] === '*') { dam = !dam; i++; } else nghieng = !nghieng;
  }
  chot();
  return ra;
}

/**
 * Markdown của chính sách → mảng khối { loai, dong: [[{ chu, dam, nghieng }]] } (mỗi dòng của khối là một mảng đoạn).
 * Hiểu đúng những gì tệp dùng: `# ` · `## ` · `- ` · `  - ` (mục con) · `**đậm**` · `*nghiêng*` · dòng trống tách đoạn · dòng liền nhau trong một đoạn = xuống dòng.
 * Loại khối: h1 · h2 · li · li2 · p; riêng theo VỊ TRÍ / MẪU (không đoán chữ): phu = đoạn ngay sau `# ` mà cả đoạn là `*(…)*` · mo = các đoạn trước `## ` đầu tiên ·
 * hieuLuc = đoạn bắt đầu `**Ngày có hiệu lực`. Không thư viện, không HTML thô.
 */
export function khoiChinhSach(md) {
  const khoi = [];
  let doan = [];
  const dong = doanDong;
  const chotDoan = () => { if (doan.length) khoi.push({ loai: 'p', tho: doan, dong: doan.map(dong) }); doan = []; };
  for (const d of String(md || '').replace(/\r/g, '').split('\n')) {
    const h = /^(#{1,2}) (.*)$/.exec(d);
    if (h) { chotDoan(); khoi.push({ loai: h[1] === '#' ? 'h1' : 'h2', dong: [dong(h[2])] }); continue; }
    if (d.startsWith('- ')) { chotDoan(); khoi.push({ loai: 'li', dong: [dong(d.slice(2))] }); continue; }
    const li2 = /^ {2,}- (.*)$/.exec(d); // mục con (thụt ≥ 2 dấu cách) — bản 2 (chính sách v3 của POS, 8.3 Xoá tài khoản)
    if (li2) { chotDoan(); khoi.push({ loai: 'li2', dong: [dong(li2[1])] }); continue; }
    if (!d.trim()) { chotDoan(); continue; }
    doan.push(d);
  }
  chotDoan();
  const h2Dau = khoi.findIndex((x) => x.loai === 'h2');
  return khoi.map(({ tho, ...x }, i) => {
    if (x.loai !== 'p') return x;
    const dau = tho[0];
    if (i > 0 && khoi[i - 1].loai === 'h1' && tho.length === 1 && /^\*\(.*\)\*$/.test(dau)) return { ...x, loai: 'phu' };
    if (/^\*\*Ngày có hiệu lực/.test(dau)) return { ...x, loai: 'hieuLuc' };
    return h2Dau < 0 || i < h2Dau ? { ...x, loai: 'mo' } : x;
  });
}

/** Trích nguyên văn một Điều ("## Điều 7. …" tới trước "## " kế tiếp) của văn bản; không có → ''. */
export function trichDieu(md, so) {
  const m = new RegExp(`^## \\S+ ${so}\\.[\\s\\S]*?(?=^## |(?![\\s\\S]))`, 'm').exec(String(md || ''));
  return m ? m[0].trim() : '';
}
/** Email liên hệ ghi trong Điều 1 của Chính sách đang dùng (dự phòng khi POS chưa trả email); không có → ''. */
export const emailChinhSach = (md = chinhSachHienTai()) => (/Email:\s*([^\s·]+@[^\s·]+)/.exec(trichDieu(md, 1)) || [])[1] || '';
