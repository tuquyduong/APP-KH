// Hiểu câu khách gõ ở ô tên việc (KH-NHAC-4): "8 giờ tối mai gọi mẹ" → tên "Gọi mẹ", ngày mai, 20:00. Hàm thuần, chạy trên máy khách, không gửi đi đâu.
// Màn luôn hiện lại điều App hiểu kèm nút "Không phải", nên đoán sai thì khách bỏ được; không chắc thì để nguyên chữ.
import { MAU } from './noiDung/coDinh/mauCau.js';
import { chuoiJd, jdChuoi, lichAm, phutGio, tachNgayCuoi, tuJd } from './kehoachLap.js';

const PHUT_NGAY = 1440;
const boDauGiuHoa = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
const tran = (x) => (x ? boDauGiuHoa(x.toLowerCase()) : '');
const GIO_BUOI = { sang: 480, trua: 720, chieu: 900, toi: 1200, dem: 1320 };
const THU = { hai: 1, ba: 2, tu: 3, nam: 4, sau: 5, bay: 6 };
const thuCuaJ = (j) => (j + 1) % 7; // 0 = Chủ nhật

/**
 * `bay` = giờ POS đổi ra phút (`phutTuGio`); `ngayNen` = ngày khách đang chọn trên lịch (câu không nói ngày thì là ngày đó; vắng = hôm nay). Trả { tieu, ngay: 'YYYY-MM-DD'|'', ngayRo, gio: 'HH:mm'|'', lap: { k, n, den }|null, thay } — `ngayRo` = khách nói rõ ngày (không phải App suy từ giờ);
 * `thay` = App có hiểu được phần nào (ngày / giờ / lặp).
 */
export function hieuCau(cau, bay, ngayNen = '') {
  const goc = String(cau || '').normalize('NFC'), nay = Math.floor(bay / PHUT_NGAY), phutNay = bay - nay * PHUT_NGAY;
  if (Number.isNaN(bay)) return { tieu: goc.trim(), ngay: '', ngayRo: false, gio: '', lap: null, thay: false };
  let s = ` ${goc} `, ngay = null, gio = null, lap = '', buoi = '', thay = false;
  const nen = jdChuoi(ngayNen) ?? nay;
  const coDau = tran(s) !== s.toLowerCase(); // khách gõ không dấu → so bằng mẫu bỏ dấu
  // Tìm một cụm trọn chữ; `f` nhận các nhóm, trả false = không phải. Thấy thì cắt cụm khỏi câu.
  const tim = (mau, f) => {
    const m = new RegExp(`(^|[\\s,.;(])(?:${coDau ? mau : boDauGiuHoa(mau)})(?=$|[\\s,.;)!?])`, 'iu').exec(s);
    if (!m || f(m.slice(2), m[0].slice(m[1].length)) === false) return false;
    s = `${s.slice(0, m.index)} ${s.slice(m.index + m[0].length)}`; thay = true;
    return true;
  };
  const sau = (phut) => { ngay = Math.floor((bay + phut) / PHUT_NGAY); gio = (bay + phut) % PHUT_NGAY; };

  // Khoảng: "10 phút nữa", "2 tiếng nữa", "3 ngày nữa"
  if (!tim(MAU.nuaTieng, () => sau(30))) {
    tim(MAU.nua, ([n, k]) => {
      const loai = tran(k);
      if (loai === 'ngay' || loai === 'tuan') ngay = nay + n * (loai === 'tuan' ? 7 : 1); else sau(n * (loai === 'phut' ? 1 : 60));
    });
  }
  // Lặp: "mùng 1 và rằm", "mỗi tối", "hằng tuần", "mỗi thứ 7"
  if (!tim(MAU.mungRam, () => { lap = 'amlich'; })
    && !tim(MAU.moiBuoi, ([b]) => { lap = 'ngay'; buoi = tran(b); })
    && !tim(MAU.hang, ([k]) => { lap = tran(k); })) tim(MAU.moiThu, () => { lap = 'tuan'; });
  // Giờ: "8 giờ tối mai", "19h30", "7 rưỡi sáng", "14:00"
  if (gio === null) {
    tim(MAU.gio, ([h0, p1, p2, b, khi]) => {
      const chuPhut = p1 || p2, h = +h0, p = chuPhut ? (/^\d/.test(chuPhut) ? +chuPhut : 30) : 0;
      if (h > 24 || p > 59) return false;
      gio = (h % 24) * 60 + p;
      if (b) buoi = tran(b);
      if (khi) ngay = nay + (tran(khi) === 'mai' ? 1 : 0);
      if (buoi === 'dem' && h === 12) { gio = p; ngay = (ngay ?? nay) + 1; buoi = 'xong'; } // 12 giờ đêm nay = 0 giờ ngày sau
      if (h > 12) buoi = 'xong';
      return true;
    });
  }
  // Ngày: "tối mai", "hôm nay", "thứ 6", "chủ nhật tuần sau", "cuối tuần", "20/11"
  const coNgay = tim(MAU.buoiNayMai, ([b, khi]) => { buoi = buoi || tran(b); ngay = nay + (tran(khi) === 'mai' ? 1 : 0); })
    || tim(MAU.homNay, () => { ngay = nay; })
    || tim(MAU.mai, (_, chu) => (/^M/.test(chu) ? false : (ngay = nay + 1))) // "Mai" viết hoa là tên người
    || tim(MAU.kia, () => { ngay = nay + 2; })
    || tim(MAU.thu, ([b, t, cn, them]) => {
      const w = cn ? 0 : THU[tran(t)] ?? t - 1, thu = thuCuaJ(nay);
      let l = ((w - thu + 7) % 7) || 7;
      if (them && /tuan/.test(tran(them))) l = (((8 - thu) % 7) || 7) + ((w + 6) % 7);
      ngay = nay + l;
      if (b) buoi = buoi || tran(b);
    })
    || tim(MAU.cuoiTuan, () => { ngay = nay + (((6 - thuCuaJ(nay) + 7) % 7) || 7); });
  if (!coNgay && ngay === null) { // ngày viết số: chỉ nhận ở cuối câu hoặc có chữ "ngày" đứng trước ("uống 1/2 viên" không phải ngày)
    const homNay = tuJd(nay), cuoi = tachNgayCuoi(s.replace(/\s+/g, ' ').trim(), homNay);
    if (cuoi.ngay) { ngay = jdChuoi(cuoi.ngay); s = ` ${cuoi.tieu.replace(MAU.chuNgay, '')} `; thay = true; }
    else tim(MAU.ngaySo, ([x]) => { const n = tachNgayCuoi(`x ${x}`, homNay).ngay; if (!n) return false; ngay = jdChuoi(n); return true; });
  }
  if (gio === null && !buoi && lap) tim(MAU.buoi, ([b]) => { buoi = tran(b); });

  if (gio === null && buoi) gio = GIO_BUOI[buoi] ?? null;
  else if (gio !== null && gio < 720 && buoi !== 'xong') {
    if (/chieu|toi|dem/.test(buoi) && gio >= 60) gio += 720;
    else if (buoi === 'trua' && gio < 240) gio += 720;
    else if (!buoi && !coNgay && !lap && ngay === null && nen === nay && gio <= phutNay) gio += 720; // 15:00 gõ "5 giờ đi chợ" = 17:00
    else if (!buoi && (lap || (ngay ?? nen) > nay) && gio < 360) gio += 720; // "mai 3 giờ họp" = 15:00
  }
  if (lap === 'amlich') { ngay = nay; while (![1, 15].includes(lichAm(ngay).d)) ngay++; }
  const ngayRo = ngay !== null;
  if (!ngayRo && (gio !== null || lap)) ngay = nen !== nay ? nen : nay + ((gio ?? 480) <= phutNay ? 1 : 0);
  const gon = s.replace(/\s+/g, ' ').trim().replace(MAU.dauCau, '').replace(MAU.cuoiCau, '').replace(/^[,.;\s]+|[,;\s]+$/g, '');
  const tieu = !thay ? goc.trim() : gon ? gon[0].toUpperCase() + gon.slice(1) : '';
  return { tieu, ngay: ngay === null ? '' : chuoiJd(ngay), ngayRo, gio: gio === null ? '' : phutGio(gio), lap: lap ? { k: lap, n: 1, den: '' } : null, thay };
}

/** Ô "Gõ giờ": 7 → 07:00 · 730 → 07:30 · 1830, 18:30, 18h30 → 18:30; sai → ''. */
export function docGioGo(chu) {
  const s = String(chu || '').trim(), m = /^(\d{1,2})\s*[:.hg ]\s*(\d{0,2})$/i.exec(s);
  const [g, p] = m ? [+m[1], +(m[2] || 0)] : /^\d{1,2}$/.test(s) ? [+s, 0] : /^\d{3,4}$/.test(s) ? [+s.slice(0, -2), +s.slice(-2)] : [99, 0];
  return g < 24 && p < 60 ? phutGio(g * 60 + p) : '';
}
