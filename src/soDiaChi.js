// Sổ địa chỉ của khách (KH-SO-DIA-CHI — hợp đồng v48, POS SO-DIA-CHI-1; chủ quán chọn cách B 08.12): hàm thuần, KHÔNG gọi mạng, KHÔNG lưu máy.
// Sổ nằm ở POS (`GET /toi` → khach.dia_chi_ds[]); App chỉ đọc lại sổ POS trả sau mỗi lần ghi (POS làm sạch chữ). Tối đa 5 địa chỉ, một mặc định.
// Chữ trên màn theo bảng "Từ dùng chung" của hợp đồng (vị trí khoá "Đã xác định được vị trí giao hàng", không hiện mã Plus Code, "Ghi chú cho shipper").
import { ghepDiaChi, sachDuong, tachDiaChi, tenDayDu } from './diaChiGiao.js';

export const SO_DIA_CHI_TOI_DA = 5;
export const TEN_DIA_CHI_TOI_DA = 30;
export const GHI_CHU_SO_TOI_DA = 200;
const chu = (s) => (typeof s === 'string' ? s.trim() : '');

/** POS đã có sổ (v48): `khach.dia_chi_ds` là mảng (rỗng vẫn tính). Không có → App dùng ô địa chỉ cũ (PUT /toi { dia_chi }). */
export const coSo = (khach) => !!khach && Array.isArray(khach.dia_chi_ds);

/**
 * Sổ của khách → [{ id, ten, diaChi, duong, phuong (mục PHUONG_HN | null), ma, ghiChu, macDinh }], mặc định đứng đầu như POS trả. Dòng thiếu id / tên bỏ.
 * Chữ, phường, vị trí đọc từ chuỗi ghép `dia_chi` bằng đúng bộ tách của đơn giao (tachDiaChi) — một quy tắc; `chu` / `ma_vi_tri` POS trả được ưu tiên khi có.
 */
export function docSo(khach) {
  if (!coSo(khach)) return [];
  return khach.dia_chi_ds.filter((d) => d && Number.isInteger(d.id) && chu(d.ten)).map((d) => {
    const t = tachDiaChi(d.dia_chi || '', Infinity);
    return {
      id: d.id, ten: chu(d.ten), diaChi: chu(d.dia_chi),
      duong: typeof d.chu === 'string' ? sachDuong(d.chu) : t.duong, phuong: t.phuong,
      ma: chu(d.ma_vi_tri) || t.ma || '', ghiChu: chu(d.ghi_chu), macDinh: d.mac_dinh === true,
    };
  });
}

/** Địa chỉ mặc định của sổ (đã đọc bằng docSo) | null. */
export const diaChiMacDinh = (ds) => (Array.isArray(ds) ? ds.find((d) => d.macDinh) || ds[0] || null : null);

/**
 * Thân POST /toi/dia-chi | PUT /toi/dia-chi/:id từ các ô của màn: { ten, chu, phuong, ma_vi_tri, ghi_chu } (+ mac_dinh: true khi khách chọn).
 * Rỗng → null (POS hiểu là bỏ). `phuong` = mục PHUONG_HN | null; chỉ gửi khi KHÔNG có vị trí (đã có vị trí → không hỏi Phường — chủ quán 08.12 07:38).
 */
export function thanDiaChi({ ten, duong, phuong, ma, ghiChu, macDinh }) {
  const c = sachDuong(duong);
  return {
    ten: chu(ten).slice(0, TEN_DIA_CHI_TOI_DA),
    chu: c || null,
    phuong: !ma && phuong ? tenDayDu(phuong) : null,
    ma_vi_tri: ma || null,
    ghi_chu: chu(ghiChu).slice(0, GHI_CHU_SO_TOI_DA) || null,
    ...(macDinh ? { mac_dinh: true } : {}),
  };
}

/** Kiểm trước khi gửi (POS vẫn quyết): '' | 'ten' (tên rỗng) | 'duong' (không vị trí mà chữ < 5 ký tự — POS DIA_CHI_CAN_CHU). */
export function kiemDiaChi({ ten, duong, ma }) {
  if (!chu(ten)) return 'ten';
  if (!ma && sachDuong(duong).length < 5) return 'duong';
  return '';
}

/** Kết quả ba cửa ghi → phần khách cần gộp vào kho /toi: { dia_chi_ds, dia_chi }; trả sai dạng → null (màn báo lỗi chung, không gộp). */
export function docKetQuaSo(r) {
  if (!r || !Array.isArray(r.dia_chi_ds)) return null;
  return { dia_chi_ds: r.dia_chi_ds, dia_chi: typeof r.dia_chi === 'string' ? r.dia_chi : null };
}

/** Một dòng sổ ở Thanh toán / Hồ sơ: "Số nhà, đường, Phường …" (không mã, không tỉnh). Chỉ có vị trí → '' (màn hiện "Đã xác định được vị trí giao hàng"). */
export const chuDong = (d) => [d.duong, d.phuong ? tenDayDu(d.phuong) : ''].filter(Boolean).join(', ');

/** Chuỗi ghép của một dòng sổ — đúng dạng gửi báo phí bằng chữ (mã đầu) — để so "khách đã sửa ô chưa". */
export const ghepTuSo = (d) => ghepDiaChi({ duong: d.duong, phuong: d.ma ? null : d.phuong, ma: d.ma });
