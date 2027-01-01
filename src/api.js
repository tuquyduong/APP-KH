// CHỖ DUY NHẤT App KH gọi máy chủ: /api/kh/* (goi — token khách) và kho nội dung /api/nd/* (goiKho — vé quản trị, KH-ADMIN-1); bắt { error, code }. Không fetch ở nơi khác.
// Token khách KHÔNG BAO GIỜ sang /api/nd (goiKho không đọc token); vé quản trị KHÔNG BAO GIỜ sang /api/kh (goi không nhận vé).
import { loiTheoCode, ghepDiaChi, dinhDangNgay } from './dinhDang.js';
import { nd } from './noiDung/nd.js';
import { CHAN_KHI_SUA } from './noiDung/quanTri.js';
import { hoiDongY, soLanDongY } from './hoiDongY.js';

const ENV = import.meta.env || {};

export const KHOA_TOKEN = 'kh_token'; // App.jsx nghe sự kiện `storage` của khoá này (KH-PHIEN-TAB); hopTin.js nghe tab khác đăng xuất (KH-SUA-NHO-4)
// Token ở MỘT nguồn: localStorage (mọi tab cùng trình duyệt đọc chung). `tokenBoNho` CHỈ giữ token khi kho KHÔNG ghi được (cửa sổ riêng tư, chặn dữ liệu — không có tab
// nào chia sẻ kho) hoặc token tạm (datTokenTam). Ghi kho được → bộ nhớ để trống: tab khác đăng xuất / đổi khách thì tab này KHÔNG rơi về token cũ (KH-PHIEN-TAB).
let tokenBoNho = '';
let khiHetPhien = () => {};
let khiBoPhien = () => {}; // KH-AND-5: App.jsx đặt — CHÍNH trang này vừa bỏ token (Đăng xuất, 401, bị khoá, "Để sau"); thoát theo trang khác thì không gọi
let khiBiKhoa = () => {}; // v68 KHOA-KH-1: App.jsx đặt — thoát phiên + về màn Đăng nhập với câu của quán

// localStorage có thể ném (cửa sổ riêng tư, chặn dữ liệu) → bọc, rơi về bộ nhớ trang.
export function docToken() {
  try { return localStorage.getItem(KHOA_TOKEN) || tokenBoNho; } catch { return tokenBoNho; }
}
export function luuToken(t) {
  try { localStorage.setItem(KHOA_TOKEN, t); tokenBoNho = ''; } catch { tokenBoNho = t; /* kho chặn: chỉ giữ trong bộ nhớ trang */ }
}
// Đời phiên trong trang này: tăng khi phiên bị xoá (đăng xuất, hết phiên 401) hoặc đặt phiên tạm (xác minh mã) — KHÔNG tăng khi gia hạn / đổi mật khẩu (luuToken).
// Lệnh tự gửi lại (đổi quà) chụp số này lúc bắt đầu: khác → không gửi bằng phiên đang có (có thể của khách khác vừa đăng nhập).
let doiPhien = 0;
export const docDoiPhien = () => doiPhien;
export function xoaToken() {
  doiPhien++;
  tokenBoNho = '';
  try { localStorage.removeItem(KHOA_TOKEN); } catch { /* không có gì để xoá */ }
  khiBoPhien();
}
export const datKhiBoPhien = (f) => { khiBoPhien = f; };
export const datKhiHetPhien = (f) => { khiHetPhien = f; };
export const datKhiBiKhoa = (f) => { khiBiKhoa = f; };
// Dấu vết khách đang giữ máy (luuMay.docChu — App đặt; api.js không nạp luuMay để khỏi vòng nạp). KH-DONG-Y-2: token đổi mà vẫn cùng khách (gia hạn, đổi mật khẩu) vẫn gửi lại.
let dauKhach = () => null;
export const datDauKhach = (f) => { dauKhach = f; };
/** KH-MK-1: token vừa xác minh mã khi CHƯA tạo mật khẩu — chỉ giữ trong bộ nhớ trang (tắt App / rời màn → mất, không vào App khi chưa có mật khẩu). */
export const datTokenTam = (t) => { doiPhien++; tokenBoNho = t; };

// `duLieu` = nguyên thân lỗi POS (vd `bao_gia` của GIA_DA_DOI, `thu_lai_sau_giay`, `ma` của món hết hàng).
function loiApi(status, code, error, duLieu = null) {
  const e = new Error(loiTheoCode(code, error));
  // v68 KHOA-KH-1: tài khoản quán khoá có hạn → thêm "tới <giờ VN>" (khoa_den null = khoá tới khi quán mở → chỉ câu của quán)
  const luc = code === 'TK_BI_KHOA' && duLieu ? dinhDangNgay(duLieu.khoa_den) : '';
  if (luc) e.message = `${e.message} ${nd('loi.tkKhoaDen', { luc })}`;
  e.status = status; e.code = code; e.duLieu = duLieu;
  return e;
}

// Cửa công khai của hợp đồng v2 (token: không): không gửi kèm phiên, nên phiên hết hạn không bị xoá oan vì chúng.
const CUA_CONG_KHAI = ['/hang', '/gio-vang', '/gio-hoat-dong', '/chuong-trinh', '/quang-cao', '/goi-nap', '/giao/cai-dat', '/gift-card', '/quan', '/thong-bao/chung', '/ma-san-sale'];
const CUA_CONG_KHAI_MAU = /^\/thong-bao\/[^/]+\/cham$/; // KH-THONG-BAO: đếm lượt chạm tin — KHÔNG token, KHÔNG danh tính (hợp đồng v49)
const laCongKhai = (duong) => CUA_CONG_KHAI.includes(duong) || CUA_CONG_KHAI_MAU.test(duong);

// Chế độ sửa (/admin, KH-ADMIN-1 D7): MỌI lệnh GHI /api/kh bị chặn ở đây (không gửi), trừ báo giá + đăng nhập khách (để xem các màn). Lỗi chặn là 4xx có `code`
// → datDon.loaiLoi coi là "chưa tạo" (không tự gửi lại, không kẹt bản ghi "chưa rõ").
let dangSua = false;
const DUOC_GHI_KHI_SUA = /^\/(gio\/bao-gia|dang-nhap\/xin-ma|dang-nhap\/xac-minh|dang-nhap\/mat-khau|gia-han)$/;
export const datCheDoSua = (b) => { dangSua = !!b; };
export const dangCheDoSua = () => dangSua;

// Vòng xoay chờ (KH-NHANH-2): đếm lượt POS KHÁCH ĐANG CHỜ ở MỘT chỗ này. Lượt ngầm không đếm: (1) chạy trong `ngam(f)` — cờ đọc ở phần ĐỒNG BỘ đầu `goi`, nên
// `f` phải gọi hàm api ngay (không sau await / then); (2) cửa App tự nạp nền, khách không đợi (hạng, Giờ vàng, giờ hoạt động — heThong hỏi lại mỗi phút, GvDem); gia hạn bọc ngam ở giaHan.
export const MS_TRE_CHO = 300; // lượt chờ kéo dài quá ngần này mới hiện vòng (lượt nhanh không nhấp nháy)
const CUA_NGAM = ['/hang', '/gio-vang', '/gio-hoat-dong'];
let soNgam = 0, soCho = 0, henCho = null, dangHien = false;
const ngheCho = new Set();
const baoCho = (b) => { if (b !== dangHien) { dangHien = b; ngheCho.forEach((f) => f(b)); } };
function demCho(d) {
  soCho += d;
  if (soCho > 0 && !henCho && !dangHien) henCho = setTimeout(() => { henCho = null; baoCho(true); }, MS_TRE_CHO);
  if (soCho === 0) { clearTimeout(henCho); henCho = null; baoCho(false); }
}
/** Đăng ký nghe "có lượt khách đang chờ quá MS_TRE_CHO" (true / false); trả hàm huỷ. */
export const theoDoiDangCho = (f) => { ngheCho.add(f); f(dangHien); return () => { ngheCho.delete(f); }; };
/** Chạy `f` (gọi hàm api ngay) như lượt ngầm: không làm hiện vòng chờ. */
export function ngam(f) { soNgam++; try { return f(); } finally { soNgam--; } }

// KH-DONG-Y-2 (hợp đồng v50 "Ghi chú v50"; chủ quán chọn A 10.12 18:52): 5 cửa có token trả 403 CHUA_DONG_Y khi khách chưa đồng ý bản Chính sách / Điều kiện đang áp dụng.
// MỘT chỗ ở đây: lỗi đó → mở màn đồng ý (hoiDongY.js → App.jsx → ManDongY, kèm câu POS) → khách đồng ý xong thì gửi lại ĐÚNG lệnh đó MỘT lần (cùng đối tượng
// `than` — đơn: cùng khoa_gui; đổi quà: cùng ma_bam); "Để sau" / phiên đổi trong lúc hỏi → ném lỗi GỐC (màn hiện như cũ). Lần gửi lại mà POS vẫn trả CHUA_DONG_Y →
// ném thẳng, không hỏi lại (không vòng lặp). Lúc khách đọc màn đồng ý KHÔNG tính là lượt chờ (vòng xoay không che màn).
// Lệnh gửi TRƯỚC lúc khách vừa đồng ý (soLanDongY tăng) mà 403 về muộn → gửi lại thẳng, không mở màn lần hai.
// `tuy` (tuỳ chọn, POST /don): `khiCho()` — POS vừa trả CHUA_DONG_Y (chắc CHƯA tạo), trước khi chờ khách; `truocGuiLai()` — ngay trước lần gửi lại, trả false = thôi gửi.
const CUA_CAN_DONG_Y = /^\/(don|nhan-diem|nhan-ma-bill|nhap-ma-bill|gift-card\/nhap|qua\/[^/]+\/doi)$/;

function goi(phuongThuc, duong, than, choMs, tuy = {}) {
  const laNgam = !!soNgam || CUA_NGAM.includes(duong); // đọc ĐỒNG BỘ lúc gọi (lần gửi lại chạy sau await — không đọc lại cờ)
  const mot = () => {
    if (laNgam) return goiThat(phuongThuc, duong, than, choMs);
    demCho(1);
    return goiThat(phuongThuc, duong, than, choMs).finally(() => demCho(-1));
  };
  if (phuongThuc !== 'POST' || !CUA_CAN_DONG_Y.test(duong)) return mot();
  const phien = doiPhien, tk = docToken(), chu = dauKhach(), dy = soLanDongY();
  // Vẫn đúng phiên của lúc gửi: trang chưa xoá / đặt lại phiên, còn token, và cùng token HOẶC cùng khách (token đổi do gia hạn / đổi mật khẩu).
  // Khác (đăng xuất, hết phiên, cửa sổ khác đăng nhập khách khác) → không tự gửi bằng phiên mới: ném lỗi gốc, khách bấm lại là xong.
  const cungPhien = () => doiPhien === phien && !!tk && !!docToken() && (docToken() === tk || (!!chu && dauKhach() === chu));
  return mot().catch(async (e) => {
    if (e.code !== 'CHUA_DONG_Y' || !cungPhien()) throw e;
    if (tuy.khiCho) tuy.khiCho();
    const dongY = soLanDongY() > dy || await hoiDongY(e);
    if (!dongY || !cungPhien()) throw e;
    if (tuy.truocGuiLai && tuy.truocGuiLai() === false) throw e;
    return mot();
  });
}

// `choMs` (tuỳ chọn): quá ngần này ms chưa xong → huỷ, ném như mất mạng (status 0) — người gọi coi là "chưa rõ".
async function goiThat(phuongThuc, duong, than, choMs) {
  if (dangSua && phuongThuc !== 'GET' && !DUOC_GHI_KHI_SUA.test(duong)) throw loiApi(423, 'CHE_DO_SUA', CHAN_KHI_SUA);
  const token = laCongKhai(duong) ? '' : docToken();
  const tieuDe = { 'Content-Type': 'application/json' };
  if (token) tieuDe.Authorization = `Bearer ${token}`;
  const huy = choMs ? new AbortController() : null;
  const hen = huy && setTimeout(() => huy.abort(), choMs);
  let res, dl = null;
  try {
    res = await fetch(ghepDiaChi(ENV.VITE_POS_API, duong), { method: phuongThuc, headers: tieuDe, body: than === undefined ? undefined : JSON.stringify(than), signal: huy ? huy.signal : undefined });
    try { dl = await res.json(); } catch (e) { if (huy && huy.signal.aborted) throw e; /* không phải JSON */ }
  } catch {
    throw loiApi(0, 'MANG_LOI');
  } finally {
    clearTimeout(hen);
  }
  if (!res.ok || !dl) {
    // 401 về MUỘN của lệnh gửi bằng token CŨ (khách đã đăng xuất / đăng nhập lại / gia hạn trong lúc chờ) không được xoá phiên MỚI (KH-SUA-NHO-3).
    // v68: 403 TK_BI_KHOA (code ở cấp ngoài) = tài khoản CỦA KHÁCH bị quán khoá → thoát như hết phiên + về Đăng nhập. VOUCHER_TK_KHOA nằm trong voucher_loi[], không ở đây.
    if (res.status === 401 && token && docToken() === token) { xoaToken(); khiHetPhien(); }
    const loi = loiApi(res.status, dl && dl.code, dl && dl.error, dl);
    if (res.status === 403 && loi.code === 'TK_BI_KHOA' && token && docToken() === token) { xoaToken(); khiBiKhoa(loi); }
    throw loi;
  }
  return dl;
}

/** Gọi kho nội dung /api/nd (địa chỉ đầy đủ do khoNoiDung.js ghép). `ve` = vé quản trị (hoặc rỗng); `than` = đối tượng (JSON) hoặc FormData (ảnh). */
export async function goiKho(diaChi, phuongThuc, than, ve) {
  const laTep = typeof FormData !== 'undefined' && than instanceof FormData;
  const tieuDe = {};
  if (than !== undefined && !laTep) tieuDe['Content-Type'] = 'application/json';
  if (ve) tieuDe.Authorization = `Bearer ${ve}`;
  let res, dl = null;
  try {
    res = await fetch(diaChi, { method: phuongThuc, headers: tieuDe, body: than === undefined ? undefined : laTep ? than : JSON.stringify(than), cache: 'no-store' });
    try { dl = await res.json(); } catch { /* không phải JSON */ }
  } catch {
    throw loiApi(0, 'MANG_LOI');
  }
  if (!res.ok || !dl) throw loiApi(res.status, dl && dl.code, dl && dl.error, dl);
  return dl;
}

export const xinMa = (sdt) => goi('POST', '/dang-nhap/xin-ma', { sdt });
// `them` = { xung_ho, dia_chi? } ở bước 3 (luongDangNhap.truongThem).
export const xacMinh = (sdt, ma, ten, them) => goi('POST', '/dang-nhap/xac-minh', { sdt, ma, ten, ...them });
export const layHang = () => goi('GET', '/hang');
export const layGioVang = () => goi('GET', '/gio-vang');
export const layChuongTrinh = () => goi('GET', '/chuong-trinh'); // v9 CT-1a — không token (CUA_CONG_KHAI); dùng ở UuDai
export const layQuangCao = () => goi('GET', '/quang-cao'); // v16 QC-APP-1 — không token (CUA_CONG_KHAI); chữ dải + banner Trang chủ do chủ quán đặt ở POS
export const layGioHoatDong = () => goi('GET', '/gio-hoat-dong');
export const layQuan = () => goi('GET', '/quan'); // hẹn v43 ANH-APP-1 (DA_HEN_POS) — không token (CUA_CONG_KHAI): tên, địa chỉ, số điện thoại, Zalo, email của quán (lienHe.js)
export const layGoiNap = () => goi('GET', '/goi-nap'); // v17 KH-NAP-1 — không token (CUA_CONG_KHAI): gói nạp đang bật, thứ tự quầy
export const layVi = (trang) => goi('GET', `/vi?trang=${trang}`); // v17 KH-NAP-1 — lịch sử tài khoản của chính khách (20 dòng / trang)
// Thẻ quà tặng (KH-QUA-1 — bản hẹn POS QUA-TANG-1, thư 04.12 mục 1.3a + thư 05.12 P2; DA_HEN_POS).
export const layTheQua = () => goi('GET', '/gift-card'); // không token (CUA_CONG_KHAI — P2): vãng lai xem mệnh giá, không bị coi là hết phiên
export const layTheDaMua = () => goi('GET', '/gift-card/da-mua');
export const nhapTheQua = (ma) => goi('POST', '/gift-card/nhap', { ma });
export const layToi = () => goi('GET', '/toi');
// `truong` = đúng các khoá cần đổi trong { ten, xung_ho, dia_chi } — thân yêu cầu chỉ chứa chúng (hợp đồng v3 "Hồ sơ").
export const suaHoSo = (truong) => goi('PUT', '/toi', truong);
// Sổ địa chỉ (v48 — KH-SO-DIA-CHI): thân dựng ở soDiaChi.thanDiaChi; POS trả { dia_chi_ds, dia_chi } (cả sổ sau khi ghi).
export const themDiaChi = (than) => goi('POST', '/toi/dia-chi', than);
export const suaDiaChi = (id, than) => goi('PUT', `/toi/dia-chi/${encodeURIComponent(id)}`, than);
export const xoaDiaChi = (id) => goi('DELETE', `/toi/dia-chi/${encodeURIComponent(id)}`);
export const giaHan = () => ngam(() => goi('POST', '/gia-han')); // tự gia hạn lúc mở App: ngầm
export const layMenu = () => goi('GET', '/menu');
export const layDiem = () => goi('GET', '/diem');
export const layVoucher = (tatCa) => (tatCa ? goi('GET', '/voucher?all=1') : goi('GET', '/voucher'));
export const layDon = (trang) => goi('GET', `/don?trang=${trang}`);
export const layChiTietDon = (ma) => goi('GET', `/don/${encodeURIComponent(ma)}`);
export const nhanMaBill = (ma) => goi('POST', '/nhan-ma-bill', { ma });
export const nhanDiem = (ma) => goi('POST', '/nhan-diem', { ma });
// KH-NHAP-MA-2 (LAM-TRON-1b): nhập mã hoá đơn → điểm (× hệ số) + tiền thừa vào ví; gửi lại cùng mã → kết quả cũ + da_nhan_truoc.
export const nhapMaBill = (ma) => goi('POST', '/nhap-ma-bill', { ma });
export const datPin = (pin, pinLai, pinCu) => goi('PUT', '/pin', { pin, pin_lai: pinLai, ...(pinCu ? { pin_cu: pinCu } : {}) }); // pin_cu: đổi PIN (v22)
// Đặt đơn (hợp đồng v9). Thân dựng ở datDon.js. POST /don chờ tối đa MS_CHO_DAT_DON rồi coi là "chưa rõ" (datDon.guiDonAnToan gửi lại cùng khoá).
const MS_CHO_DAT_DON = 20000;
export const baoGiaGio = (than) => goi('POST', '/gio/bao-gia', than);
export const datDonApp = (than, tuy) => goi('POST', '/don', than, MS_CHO_DAT_DON, tuy); // tuy: KH-DONG-Y-2 (khiCho / truocGuiLai — datDon.guiDonAnToan chỉ đưa ở lần gửi đầu)
export const huyDonApp = (ma) => goi('POST', `/don/${encodeURIComponent(ma)}/huy`);
// Đổi điểm lấy quà (hợp đồng v31 DOI-DIEM-1, KH-DOI-2; App để tắt bằng `hien.dq`): cả ba cửa CÓ token. Đổi = chỉ voucher, KHÔNG PIN; `ma_bam` (DoiQua.jsx — một mã cho
// một lần mở hộp) chống trừ hai lần: gửi lại cùng mã → POS 409 DA_DOI_ROI. Gửi qua datDon.guiDonAnToan (tự gửi lại khi chưa rõ) — cùng giờ chờ như POST /don.
export const layKhoQua = () => goi('GET', '/qua');
export const layQuaDaDoi = () => goi('GET', '/qua-da-doi');
export const doiDiemApp = (id, maBam) => goi('POST', `/qua/${encodeURIComponent(id)}/doi`, { ma_bam: maBam }, MS_CHO_DAT_DON);
// KH-MK-1 (hợp đồng v22): đăng nhập bằng mật khẩu; đặt / đổi mật khẩu → POS trả token MỚI (người gọi luuToken ngay — mọi token cũ hết hạn).
export const dangNhapMatKhau = (sdt, matKhau) => goi('POST', '/dang-nhap/mat-khau', { sdt, mat_khau: matKhau });
export const datMatKhau = (moi, cu) => goi('PUT', '/mat-khau', { mat_khau_moi: moi, ...(cu ? { mat_khau_cu: cu } : {}) });

// KH-FACEID-1 (hợp đồng v71): Face ID / vân tay. `traLoi` = câu trả lời của máy (passkey.js). Đăng nhập xong → token như mật khẩu.
export const batDauVaoPasskey = () => goi('POST', '/dang-nhap/passkey/bat-dau');
export const xongVaoPasskey = (traLoi) => goi('POST', '/dang-nhap/passkey/xong', { tra_loi: traLoi });
export const batDauBatPasskey = () => goi('POST', '/passkey/dang-ky/bat-dau');
export const xongBatPasskey = (traLoi) => goi('POST', '/passkey/dang-ky/xong', { tra_loi: traLoi });
export const layPasskey = () => ngam(() => goi('GET', '/passkey')); // thẻ phụ, khách không đợi → ngầm
export const tatPasskey = (id) => goi('DELETE', `/passkey/${encodeURIComponent(id)}`);

// KH-GOOGLE-1 (hợp đồng v29) — mời đánh giá Google: khách luôn lấy từ token (không gửi SĐT / mã). GET là thẻ phụ → ngầm. Hai POST 404 KHONG_TIM_THAY khi POS tắt / hết lời mời.
export const layDanhGia = () => ngam(() => goi('GET', '/danh-gia'));
export const moDanhGia = () => goi('POST', '/danh-gia/mo');
export const daDanhGia = () => goi('POST', '/danh-gia/da-danh-gia');
// KH-IOS-WEB-2 — xoá tài khoản (XOA-TK-1: hợp đồng ĐÃ HẸN, DA_HEN_POS — POS chưa gộp → 404 KHONG_TIM_THAY, App tự xử) và đồng ý chính sách (DONG-Y-1: đã có ở hợp đồng v39).
export const layTruocKhiXoa = () => goi('GET', '/toi/truoc-khi-xoa');
export const xoaTaiKhoan = (than) => goi('POST', '/toi/xoa-tai-khoan', than);
export const dongYChinhSach = (phienBan) => goi('POST', '/toi/dong-y', { phien_ban: phienBan });
// KH-TB-WEB — máy nhận thông báo "Đơn đã sẵn sàng" (hợp đồng v38 THONG-BAO-1): công tắc POS tắt → cả ba 404 KHONG_TIM_THAY (App ẩn mục). Thẻ phụ, khách không đợi → ngầm.
// Thân POST dựng ở thongBaoDay.js (chỉ đúng các trường của hợp đồng). DELETE gọi lúc Đăng xuất, TRƯỚC khi xoá token.
export const layKhoaWeb = () => ngam(() => goi('GET', '/thiet-bi/khoa-web'));
export const dangKyThietBi = (than) => ngam(() => goi('POST', '/thiet-bi', than));
export const xoaThietBi = (id) => ngam(() => goi('DELETE', `/thiet-bi/${encodeURIComponent(id)}`));
// KH-THONG-BAO — hộp tin 🔔 (hợp đồng v49 THONG-BAO-KM-1): quán tắt công tắc → cả ba 404 KHONG_TIM_THAY (App ẩn chuông). Thẻ phụ → ngầm.
// /thong-bao/chung (khách chưa đăng nhập) và /cham không token (CUA_CONG_KHAI); /thong-bao có token. Luật ở src/hopTin.js.
export const layHopTin = () => ngam(() => goi('GET', '/thong-bao'));
export const layHopTinChung = () => ngam(() => goi('GET', '/thong-bao/chung'));
export const chamTin = (id, than) => ngam(() => goi('POST', `/thong-bao/${encodeURIComponent(id)}/cham`, than));
// KH-SAN-SALE — mã săn sale (hợp đồng v53): mã giảm giá CHUNG quán bật "Hiện trên App"; không token (CUA_CONG_KHAI). Luật ở src/maSanSale.js.
export const layMaSanSale = () => goi('GET', '/ma-san-sale');

// KH-MUA-2 — giao tận nơi bằng Ahamove (hợp đồng v23). /giao/cai-dat không token (CUA_CONG_KHAI); App KHÔNG gọi /giao/dia-chi (chủ quán 30.11: một cách "Ahamove hiểu là").
export const layCaiDatGiao = () => goi('GET', '/giao/cai-dat');
export const baoPhiGiao = (than) => goi('POST', '/giao/bao-phi', than);
