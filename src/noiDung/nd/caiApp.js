// Danh mục nội dung — CÀI APP RA MÀN HÌNH CHÍNH (KH-CAI-1): dải mời ở Trang chủ, dòng ở Tài khoản, ba bảng hướng dẫn (iPhone / Android / trình duyệt nhỏ của Zalo, Facebook…).
// Khuôn mục và luật: src/noiDung/nd.js (CLAUDE.md §11). Hộp "Cài đặt" của Android do Android vẽ — App không đổi được chữ.
// Chỗ điền {ten} trong các bước = tên nút của iPhone / Android / Zalo mà khách phải bấm (in đậm) — mỗi tên là một khoá riêng để sửa khi hệ điều hành đổi chữ.
// Nhóm "Cài App" tới được ở /admin qua các tuyến / (Trang chủ) và /taikhoan (Tài khoản) — gắn ở src/noiDung/manNhom.js khi KH-ADMIN-2 gộp.

const M = 'Cài App';
const chu = (khoa, ten, macDinh, them = {}) => ({ khoa, man: M, ten, loai: 'chu', macDinh, ...them });
const doan = (khoa, ten, macDinh, them = {}) => ({ khoa, man: M, ten, loai: 'doan', macDinh, ...them });
const hien = (khoa, ten) => ({ khoa, man: M, ten, loai: 'battat', macDinh: true });
const BUOC = ['ten'];

export const CAI_APP = [
  // ── Dải mời ở Trang chủ ──
  hien('hien.cai.dai', 'Hiện khối: dải mời Cài App ở Trang chủ'),
  { khoa: 'cai.dai.anh', man: M, ten: 'Dải Cài App: biểu tượng App', loai: 'anh', macDinh: '/anh/bieu-tuong-192.png', tiLe: '1:1' },
  chu('cai.dai.tieu', 'Dải Cài App: tiêu đề', 'Cài App Tứ Quý Đường'),
  chu('cai.dai.phu', 'Dải Cài App: dòng phụ', 'Mở nhanh từ màn hình chính, như một ứng dụng'),
  chu('cai.dai.nut', 'Dải Cài App: nút Cài App', 'Cài App', { toiDa: 14 }),
  chu('cai.dai.an', 'Dải Cài App: nhãn đọc của nút × (để sau)', 'Để sau'),
  chu('cai.dai.xong', 'Dải Cài App: chữ sau khi cài xong (hiện ~3 giây)', 'Đã cài ✓'),

  // ── Dòng ở Tài khoản ──
  hien('hien.cai.taiKhoan', 'Hiện khối: dòng Cài App ở Tài khoản'),
  chu('cai.tk.ten', 'Tài khoản: dòng Cài App ra màn hình chính', 'Cài App ra màn hình chính'),
  chu('cai.tk.phu', 'Tài khoản: dòng phụ Cài App', 'Mở nhanh như một ứng dụng'),
  chu('cai.tk.daCai', 'Tài khoản: dòng khi đã cài App', 'Đã cài App ✓'),
  chu('cai.tk.daCai.phu', 'Tài khoản: dòng phụ khi đã cài App', 'Mở từ biểu tượng trên màn hình chính'),

  // ── Bảng iPhone (Safari) — CHỈ hiện khi chưa có link App Store (có link thì mở thẳng App Store) ──
  chu('cai.appStore', 'Đường link App Store của App (https://apps.apple.com/…). Có link → iPhone bấm Cài App là mở thẳng App Store; để trống khi App chưa lên App Store → hiện bảng hướng dẫn tạm', '', { toiDa: 300 }),
  chu('cai.ios.tieu', 'Bảng iPhone: tiêu đề', 'Cài App trên iPhone'),
  chu('cai.ios.b1', 'Bảng iPhone: bước 1', 'Bấm nút {ten} ở góc dưới bên phải Safari', { bien: BUOC }),
  chu('cai.ios.b1.ten', 'Bảng iPhone: bước 1 — tên nút', '≡'),
  chu('cai.ios.b2', 'Bảng iPhone: bước 2', 'Bấm {ten}', { bien: BUOC }),
  chu('cai.ios.b2.ten', 'Bảng iPhone: bước 2 — tên nút', 'Chia sẻ'),
  chu('cai.ios.b3', 'Bảng iPhone: bước 3', 'Bấm {ten}, kéo xuống', { bien: BUOC }),
  chu('cai.ios.b3.ten', 'Bảng iPhone: bước 3 — tên nút', 'Xem thêm'),
  chu('cai.ios.b4', 'Bảng iPhone: bước 4', 'Bấm {ten}', { bien: BUOC }),
  chu('cai.ios.b4.ten', 'Bảng iPhone: bước 4 — tên nút', 'Thêm vào Màn hình chính'),
  chu('cai.ios.b5', 'Bảng iPhone: bước 5', 'Bấm {ten} ở góc trên bên phải. Xong!', { bien: BUOC }),
  chu('cai.ios.b5.ten', 'Bảng iPhone: bước 5 — tên nút', 'Thêm'),
  chu('cai.ios.url', 'Hình minh hoạ iPhone: địa chỉ trên thanh Safari', 'tuquyduong.com'),
  chu('cai.ios.dong1', 'Hình minh hoạ iPhone: dòng menu phía trên "Chia sẻ"', 'Dấu trang'),
  chu('cai.ios.dong2', 'Hình minh hoạ iPhone: dòng menu phía trên "Thêm vào Màn hình chính"', 'Sao chép'),
  chu('cai.ios.hieu', 'Bảng iPhone: nút đóng', 'Đã hiểu'),

  // ── Bảng Android (chưa có hộp cài sẵn) ──
  chu('cai.and.tieu', 'Bảng Android: tiêu đề', 'Cài App trên Android'),
  chu('cai.and.b1', 'Bảng Android: bước 1', 'Bấm nút {ten} ở góc trên bên phải trình duyệt', { bien: BUOC }),
  chu('cai.and.b1.ten', 'Bảng Android: bước 1 — tên nút', '⋮'),
  chu('cai.and.b2', 'Bảng Android: bước 2', 'Chọn {ten}, hoặc {ten2} nếu không thấy', { bien: ['ten', 'ten2'] }),
  chu('cai.and.b2.ten', 'Bảng Android: bước 2 — tên mục thứ nhất', 'Cài đặt ứng dụng'),
  chu('cai.and.b2.ten2', 'Bảng Android: bước 2 — tên mục thứ hai', 'Thêm vào màn hình chính'),
  chu('cai.and.b3', 'Bảng Android: bước 3', 'Bấm {ten} (hoặc {ten2}) trong hộp hiện ra. Xong!', { bien: ['ten', 'ten2'] }),
  chu('cai.and.b3.ten', 'Bảng Android: bước 3 — tên nút thứ nhất', 'Cài đặt'),
  chu('cai.and.b3.ten2', 'Bảng Android: bước 3 — tên nút thứ hai', 'Thêm'),
  // KH-CAI-2: bước theo trình duyệt đang dùng (App tự nhận ra). Chrome / Edge / Cốc Cốc dùng bước 1–2 ở trên; tên mục có thể hơi khác tuỳ máy — sửa ở đây.
  chu('cai.and.chip', 'Bảng Android: nhãn trình duyệt đang dùng', 'Bạn đang dùng {ten}', { bien: ['ten'] }),
  chu('cai.td.chrome.ten', 'Tên trình duyệt: Chrome', 'Chrome', { toiDa: 30 }),
  chu('cai.td.edge.ten', 'Tên trình duyệt: Edge', 'Edge', { toiDa: 30 }),
  chu('cai.td.coccoc.ten', 'Tên trình duyệt: Cốc Cốc', 'Cốc Cốc', { toiDa: 30 }),
  chu('cai.td.samsung.ten', 'Tên trình duyệt: Samsung', 'Samsung Internet', { toiDa: 30 }),
  chu('cai.td.huawei.ten', 'Tên trình duyệt: Huawei', 'Trình duyệt Huawei', { toiDa: 30 }),
  chu('cai.td.xiaomi.ten', 'Tên trình duyệt: Xiaomi', 'Trình duyệt Xiaomi', { toiDa: 30 }),
  chu('cai.td.opera.ten', 'Tên trình duyệt: Opera', 'Opera', { toiDa: 30 }),
  chu('cai.td.firefox.ten', 'Tên trình duyệt: Firefox', 'Firefox', { toiDa: 30 }),
  chu('cai.td.uc.ten', 'Tên trình duyệt: UC Browser', 'UC Browser', { toiDa: 30 }),
  chu('cai.td.samsung.b1', 'Bảng Android (Samsung Internet): bước 1', 'Bấm nút ≡ ở góc dưới bên phải'),
  chu('cai.td.samsung.b2', 'Bảng Android (Samsung Internet): bước 2', 'Chọn "Thêm trang vào" rồi "Màn hình chờ"'),
  chu('cai.td.huawei.b1', 'Bảng Android (trình duyệt Huawei): bước 1', 'Bấm nút menu (⋮ hoặc ≡) của trình duyệt'),
  chu('cai.td.huawei.b2', 'Bảng Android (trình duyệt Huawei): bước 2', 'Chọn "Thêm vào" rồi "Màn hình chính" (có máy ghi "Thêm lối tắt")'),
  chu('cai.td.opera.b1', 'Bảng Android (Opera): bước 1', 'Bấm nút ⋮ ở góc trên bên phải (có máy là nút O ở góc dưới)'),
  chu('cai.td.opera.b2', 'Bảng Android (Opera): bước 2', 'Chọn "Thêm vào…" rồi "Màn hình chính"'),
  chu('cai.td.firefox.b1', 'Bảng Android (Firefox): bước 1', 'Bấm nút ⋮ (góc trên hoặc góc dưới bên phải)'),
  chu('cai.td.firefox.b2', 'Bảng Android (Firefox): bước 2', 'Chọn "Thêm vào màn hình chính" (bản mới ghi "Cài đặt")'),
  chu('cai.td.chung.b1', 'Bảng Android (trình duyệt khác — Xiaomi, UC…): bước 1', 'Bấm nút menu (⋮ hoặc ≡) của trình duyệt'),
  chu('cai.td.chung.b2', 'Bảng Android (trình duyệt khác — Xiaomi, UC…): bước 2', 'Chọn "Thêm vào màn hình chính" hoặc "Cài đặt ứng dụng"'),
  chu('cai.and.ghiChu', 'Bảng Android: dòng nhỏ cuối bảng', 'Tên mục có thể hơi khác tuỳ máy.'),
  hien('hien.cai.moChrome', 'Hiện nút: "Mở bằng Chrome để cài nhanh" (Android: trình duyệt không cài 1 chạm được, Zalo / Facebook…)'),
  chu('cai.and.moChrome', 'Nút mở trang Cài App trong Chrome (Android)', 'Mở bằng Chrome để cài nhanh', { toiDa: 40 }),
  chu('cai.and.moChrome.phu', 'Dòng dưới nút Mở bằng Chrome', 'Không mở được? Làm theo các bước dưới đây.'),

  // ── Bảng "Mở bằng trình duyệt" (Zalo, Facebook… không cài được) ──
  chu('cai.nho.tieu', 'Bảng Mở bằng trình duyệt: tiêu đề', 'Mở bằng trình duyệt để cài'),
  chu('cai.nho.chip', 'Bảng Mở bằng trình duyệt: nhãn khi đoán được ứng dụng', 'Đang mở trong {ten}', { bien: ['ten'] }),
  chu('cai.nho.chipChung', 'Bảng Mở bằng trình duyệt: nhãn khi không đoán được ứng dụng', 'Trình duyệt này chưa cài được App'),
  { khoa: 'cai.nho.ten', man: M, ten: 'Tên ứng dụng đang mở App (Zalo, Facebook…) — đoán từ máy khách', khoaBoi: 'tutinh', chiDuong: 'App tự nhận ra từ trình duyệt của khách' },
  doan('cai.nho.mo', 'Bảng Mở bằng trình duyệt: lời dẫn', 'Để cài App, hãy mở bằng {chrome} (Android) hoặc {safari} (iPhone).', { bien: ['chrome', 'safari'] }),
  chu('cai.nho.b1', 'Bảng Mở bằng trình duyệt: bước 1', 'Bấm {ten} ở góc trên bên phải', { bien: BUOC }),
  chu('cai.nho.b1.ten', 'Bảng Mở bằng trình duyệt: bước 1 — tên nút', '⋯'),
  chu('cai.nho.b2', 'Bảng Mở bằng trình duyệt: bước 2', 'Chọn {ten}', { bien: BUOC }),
  chu('cai.nho.b2.ten', 'Bảng Mở bằng trình duyệt: bước 2 — tên mục', 'Mở bằng trình duyệt'),
  chu('cai.nho.b3', 'Bảng Mở bằng trình duyệt: bước 3', 'Bấm {ten} ở Trang chủ', { bien: BUOC }),
  chu('cai.nho.b3.ten', 'Bảng Mở bằng trình duyệt: bước 3 — tên nút', 'Cài App'),
  chu('cai.nho.chrome', 'Bảng Mở bằng trình duyệt: tên trình duyệt Android (in đậm trong lời dẫn)', 'Chrome', { toiDa: 20 }),
  chu('cai.nho.safari', 'Bảng Mở bằng trình duyệt: tên trình duyệt iPhone (in đậm trong lời dẫn)', 'Safari', { toiDa: 20 }),
  chu('cai.nho.sao', 'Bảng Mở bằng trình duyệt: nút sao chép', 'Sao chép đường link'),
  chu('cai.nho.daSao', 'Bảng Mở bằng trình duyệt: nút sau khi sao chép', 'Đã sao chép ✓'),
  chu('cai.nho.chuaSao', 'Bảng Mở bằng trình duyệt: lời khi máy không cho sao chép', 'Chưa sao chép được — hãy tự chép đường link này:'),

  // ── Trang /cai-app (đích của 2 mã QR in ở quầy; tab trình duyệt + chữ trang) ──
  chu('tieuDe.caiapp', 'Tên màn trên tab trình duyệt: Cài App (trang quét mã QR)', 'Cài App'),
  { khoa: 'cai.trang.anh', man: M, ten: 'Trang Cài App (quét mã QR): biểu tượng App', loai: 'anh', macDinh: '/anh/bieu-tuong-192.png', tiLe: '1:1' },
  chu('cai.trang.ten', 'Trang Cài App: tên quán', 'Tứ Quý Đường'),
  chu('cai.trang.nut', 'Trang Cài App: nút lớn', 'Cài App', { toiDa: 14 }),
  chu('cai.trang.phu', 'Trang Cài App: dòng dưới nút', 'Mở nhanh từ màn hình chính, như một ứng dụng'),
  chu('cai.trang.cho', 'Trang Cài App (Android): dòng khi Chrome chưa cho hộp cài — cài bằng menu', 'Chrome chưa cho hộp cài — cài bằng menu như dưới, hoặc đợi giây lát rồi bấm lại'),
  chu('cai.trang.sanSang', 'Trang Cài App (Android): dòng khi Chrome đã cho hộp cài', 'Bấm Cài App để cài'),
  chu('cai.trang.may', 'Trang Cài App: lời trên máy tính', 'Mở trang này trên điện thoại để cài App'),
  chu('cai.trang.vao', 'Trang Cài App: nút Vào App', 'Vào App', { toiDa: 14 }),
];
