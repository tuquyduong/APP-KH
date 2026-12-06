// Danh sách nhắc cho điện thoại (KH-IOS-WEB-1 C1) — hàm thuần: bản Kế hoạch trên máy + giờ POS → [{ id, tieu_de, noi_dung, luc, duong_dan }] đúng hợp đồng cầu nối 2.1.
// KHÔNG đặt luật nhắc mới: gọi đúng hai hàm màn Kế hoạch đang dùng — bangCoNhac (việc, thuốc chưa uống, hạn xe, sinh nhật / giỗ, dịp văn khấn đã bật nhắc, chu kỳ) và
// mocNhacTrong (mọi lần lặp, bỏ lần đã xong) — nên "có nhắc" ở đây = "có nhắc" ở màn Kế hoạch. Mỗi lần nhắc là MỘT nhắc `luc` (việc lặp âm lịch / tháng không nói được bằng { gio, phut, thu }).
import { bangCoNhac, homNayTuGio, tienIchCuaNhac } from './kehoach.js';
import { mocNhacTrong, phutTuGio, phutGio, chuoiJd, dmNgan } from './kehoachLap.js';
import { taoDuongDan } from './duongDan.js';
import { nd } from './noiDung/nd.js';

export const TOI_DA_NHAC_MAY = 60; // iOS giữ tối đa 64 nhắc chờ; lần mở App sau đồng bộ lại (đặt tiếp)
const KHUNG_NGAY = 1100; // như bangCoNhac: dựng mốc cho ngần này ngày tới
const MA_TRON = 2147483646;

/** Băm FNV-1a của khoá nhắc → số nguyên dương < 2^31 (cùng khoá → cùng id mọi lần). */
function idTuKhoa(khoa) {
  let h = 2166136261;
  for (let i = 0; i < khoa.length; i++) { h ^= khoa.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % MA_TRON) + 1;
}

/**
 * @param keHoach bản Kế hoạch trên máy (docKeHoach)
 * @param bayGio giờ VN của POS ("YYYY-MM-DD HH:mm:ss" — bayGio())
 * @param xung cách xưng hô của khách (ẩn nhắc Chu kỳ với anh / chú / bác / ông, như màn Kế hoạch)
 */
export function dsNhacMay(keHoach, bayGio, xung) {
  const bay = phutTuGio(bayGio), homNay = homNayTuGio(bayGio);
  if (Number.isNaN(bay) || !homNay) return [];
  const dung = new Set(), ra = [];
  for (const { v, j, moc } of mocNhacTrong(bangCoNhac(keHoach, homNay, xung), bay, bay + KHUNG_NGAY * 1440)) {
    if (ra.length >= TOI_DA_NHAC_MAY) break;
    let id = idTuKhoa(`${v.id}|${j}`);
    while (dung.has(id)) id = (id % MA_TRON) + 1;
    dung.add(id);
    const ngay = Math.floor(moc / 1440), tienIch = tienIchCuaNhac(v);
    ra.push({
      id, tieu_de: v.tieu,
      noi_dung: v.gio ? nd('ip.nhac.coGio', { gio: v.gio, ngay: dmNgan(j) }) : nd('ip.nhac.caNgay', { ngay: dmNgan(j) }),
      luc: `${chuoiJd(ngay)}T${phutGio(moc - ngay * 1440)}`,
      duong_dan: tienIch ? taoDuongDan('tienich', { tienich: tienIch }) : `${taoDuongDan('kehoach')}?ngay=${chuoiJd(j)}`,
    });
  }
  return ra;
}
