// Danh sách nhắc cho điện thoại (KH-IOS-WEB-1 C1) — hàm thuần: bản Kế hoạch trên máy + giờ POS → [{ id, tieu_de, noi_dung, luc, duong_dan }] đúng hợp đồng cầu nối 2.1.
// KHÔNG đặt luật nhắc mới: gọi đúng hai hàm màn Kế hoạch đang dùng — bangCoNhac (việc, thuốc chưa uống, hạn xe, sinh nhật / giỗ, dịp văn khấn đã bật nhắc, chu kỳ) và
// mocNhacTrong (mọi lần lặp, bỏ lần đã xong) — nên "có nhắc" ở đây = "có nhắc" ở màn Kế hoạch. Mỗi lần nhắc là MỘT nhắc `luc` (việc lặp âm lịch / tháng không nói được bằng { gio, phut, thu }).
import { bangCoNhac, homNayTuGio, tienIchCuaNhac } from './kehoach.js';
import { mocNhacTrong, phutTuGio, phutGio, chuoiJd, dmNgan } from './kehoachLap.js';
import { taoDuongDan } from './duongDan.js';
import { nd } from './noiDung/nd.js';
import { lichLap } from './tiengNhac.js';
import { tenAmThanh } from './iphone.js';

export const TOI_DA_NHAC_MAY = 60; // iOS giữ tối đa 64 nhắc chờ; lần mở App sau đồng bộ lại (đặt tiếp)
const KHUNG_NGAY = 1100; // như bangCoNhac: dựng mốc cho ngần này ngày tới
const MA_TRON = 2147483646;
const hai = (n) => String(n).padStart(2, '0');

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
 * @param coTieng (KH-IOS-GHIAM, khung v3 + công tắc — tiengCoTrenMay) hàm (id tiếng) → tiếng có trên máy không. Việc có tiếng CÓ trên máy → `lan` nhắc cách 30 giây
 *   (lần 2 "…:30", lần 3 phút kế "…:00"), mỗi nhắc `am_thanh` = chuông của tiếng đó; tiếng không có trên máy → một nhắc chuông App (như web, chonTiengPhat).
 *   Vẫn ≤ 60 nhắc GẦN NHẤT tổng (cắt nhắc xa nhất). Không có hàm → đúng như trước (mỗi mốc một nhắc, không giây, không am_thanh).
 */
export function dsNhacMay(keHoach, bayGio, xung, { coTieng = null } = {}) {
  const bay = phutTuGio(bayGio), homNay = homNayTuGio(bayGio);
  if (Number.isNaN(bay) || !homNay) return [];
  const dung = new Set(), ra = [];
  const idMoi = (khoa) => { let id = idTuKhoa(khoa); while (dung.has(id)) id = (id % MA_TRON) + 1; dung.add(id); return id; };
  let soMoc = 0;
  for (const { v, j, moc } of mocNhacTrong(bangCoNhac(keHoach, homNay, xung), bay, bay + KHUNG_NGAY * 1440)) {
    if (soMoc >= TOI_DA_NHAC_MAY) break; // 60 mốc đầu đủ chứa 60 nhắc sớm nhất (mỗi mốc có ít nhất một nhắc, lần lặp chỉ muộn hơn mốc của nó)
    soMoc++;
    const tienIch = tienIchCuaNhac(v);
    const tieuDe = v.tieu, noiDung = v.gio ? nd('ip.nhac.coGio', { gio: v.gio, ngay: dmNgan(j) }) : nd('ip.nhac.caNgay', { ngay: dmNgan(j) });
    const duong = tienIch ? taoDuongDan('tienich', { tienich: tienIch }) : `${taoDuongDan('kehoach')}?ngay=${chuoiJd(j)}`;
    const coT = typeof coTieng === 'function' && !!v.tieng && coTieng(v.tieng.id) === true;
    const lich = coT ? lichLap(v.tieng.lan) : [0];
    lich.forEach((giay, i) => {
      const phut = moc + Math.floor(giay / 60), ngay = Math.floor(phut / 1440);
      ra.push({
        id: idMoi(i ? `${v.id}|${j}|${i}` : `${v.id}|${j}`), tieu_de: tieuDe, noi_dung: noiDung,
        luc: `${chuoiJd(ngay)}T${phutGio(phut - ngay * 1440)}${i ? `:${hai(giay % 60)}` : ''}`,
        duong_dan: duong,
        ...(coT ? { am_thanh: tenAmThanh(v.tieng.id) } : {}),
        thuTu: moc * 60 + giay,
      });
    });
  }
  return ra.sort((a, b) => a.thuTu - b.thuTu).slice(0, TOI_DA_NHAC_MAY).map(({ thuTu, ...n }) => n);
}
