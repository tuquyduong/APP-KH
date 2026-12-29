// Hiểu câu khách gõ ở ô tên việc (KH-NHAC-4): "8 giờ tối mai gọi mẹ" → tên "Gọi mẹ", ngày mai, 20:00. Hàm thuần, chạy trên máy khách, không gửi đi đâu.
// Màn luôn hiện lại điều App hiểu kèm nút "Không phải", nên đoán sai thì khách bỏ được; không chắc thì để nguyên chữ.
import { MAU, TRUOC } from './noiDung/coDinh/mauCau.js';
import { chuoiJd, jdChuoi, lichAm, ngayKeTiep, phutGio, tachNgayCuoi, tuJd } from './kehoachLap.js';

const PHUT_NGAY = 1440;
const boDauGiuHoa = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
const tran = (x) => (x ? boDauGiuHoa(x.toLowerCase()) : '');
const GIO_BUOI = { sang: 480, trua: 720, chieu: 900, toi: 1200, dem: 1320 };
const THU = { hai: 1, ba: 2, tu: 3, nam: 4, sau: 5, bay: 6 };
const DS_TRUOC = Object.fromEntries(Object.entries(TRUOC).map(([k, v]) => [k, { coDau: new Set(v.split(' ')), khong: new Set(tran(v).split(' ')) }]));
const GIO_SANG_SOM = 300; // không nói buổi mà dưới 5 giờ thì hiểu là chiều
const thuCuaJ = (j) => (j + 1) % 7; // 0 = Chủ nhật

/**
 * `bay` = giờ POS đổi ra phút (`phutTuGio`); `ngayNen` = ngày khách đang chọn trên lịch (câu không nói ngày thì là ngày đó; vắng = hôm nay).
 * Trả { tieu, ngay: 'YYYY-MM-DD'|'', ngayRo, gio: 'HH:mm'|'', lap: { k, n, den }|null, thay } — `ngayRo` = khách nói rõ ngày (không phải App suy từ giờ); `thay` = App có hiểu được phần nào.
 * Câu có hai giờ, hai thứ, ngày âm App không tính được… → không hiểu gì, giữ nguyên chữ.
 * Lỗi bất ngờ (máy cũ không hiểu mẫu chữ…) → cũng giữ nguyên chữ: bảng đặt nhắc gọi hàm này mỗi lần vẽ, không được làm vỡ màn.
 */
export function hieuCau(cau, bay, ngayNen = '') {
  try { return hieu(cau, bay, ngayNen); } catch { return { tieu: String(cau || '').trim(), ngay: '', ngayRo: false, gio: '', lap: null, thay: false }; }
}
function hieu(cau, bay, ngayNen) {
  const goc = String(cau || '').normalize('NFC').trim(), KHONG = { tieu: goc, ngay: '', ngayRo: false, gio: '', lap: null, thay: false };
  if (Number.isNaN(bay)) return KHONG;
  const nay = Math.floor(bay / PHUT_NGAY), phutNay = bay - nay * PHUT_NGAY, nen = jdChuoi(ngayNen) ?? nay, homNay = tuJd(nay);
  let s = ` ${goc.replace(MAU.dauCau, '')} `, ngay = null, gio = null, lap = '', buoi = '', thay = false, kho = false, d30 = false;
  const coDau = tran(s) !== s.toLowerCase(); // khách gõ không dấu → so bằng mẫu bỏ dấu
  const mauTim = (mau) => new RegExp(`(^|[\\s,.;(])(?:${coDau ? mau : boDauGiuHoa(mau)})(?=$|[\\s,.;)!?])`, 'giu');
  // Tìm một cụm trọn chữ; `f(nhóm, chữ, đầu câu?, phần sau, chữ đứng trước)` trả false = không phải (tìm chỗ kế). Thấy thì cắt cụm khỏi câu, hoặc thay bằng chữ `f` trả về.
  // `truoc` = các chữ mà đứng ngay trước thì không phải ("cửa hàng ngày…", "hoa mai").
  const tim = (mau, f, truoc) => {
    const re = mauTim(mau);
    for (let m = re.exec(s); m; re.lastIndex = m.index + 1, m = re.exec(s)) {
      const chuTruoc = s.slice(0, m.index).trim().split(/\s+/).pop().toLowerCase();
      if (truoc && truoc[coDau ? 'coDau' : 'khong'].has(chuTruoc)) continue;
      const sau = s.slice(m.index + m[0].length), kq = f(m.slice(2), m[0].slice(m[1].length), !s.slice(0, m.index).trim(), sau, chuTruoc);
      if (kq !== false) { s = `${s.slice(0, m.index)} ${typeof kq === 'string' ? kq : ''}${sau}`; thay = true; return true; }
    }
    return false;
  };
  const sauDo = (phut) => { ngay = Math.floor((bay + phut) / PHUT_NGAY); gio = (bay + phut) % PHUT_NGAY; buoi = 'xong'; };

  // Khoảng: "10 phút nữa", "1 tiếng 30 phút nữa", "3 ngày nữa"
  if (!tim(MAU.nuaTieng, () => sauDo(30)) && !tim(MAU.nuaLe, ([h, p]) => sauDo(h * 60 + (p ? +p : 30)))) {
    tim(MAU.nua, ([n, k]) => {
      const loai = tran(k);
      if (loai === 'ngay' || loai === 'tuan') ngay = nay + n * (loai === 'tuan' ? 7 : 1); else sauDo(n * (loai === 'phut' ? 1 : 60));
    });
  }
  // Lặp: "mùng 1 và rằm", "ngày 5 hằng tháng", "mỗi tối thứ 6", "mỗi tối", "hằng tuần", "mỗi thứ 7". Gõ không dấu thì "moi toi" có thể là "mời tôi" → không đoán.
  if (!tim(MAU.mungRam, () => { lap = 'amlich'; })
    && !tim(MAU.ngayThang, ([a, b]) => {
      const d = +(a || b), n = [...Array(62)].map((_, i) => nay + i).find((j) => tuJd(j).d === d);
      if (n === undefined) return false;
      lap = 'thang'; ngay = n;
      return true;
    })
    && !(coDau && tim(MAU.moiBuoiThu, ([b]) => { lap = 'tuan'; buoi = tran(b); }))
    && !(coDau && tim(MAU.moiBuoi, ([b]) => { lap = 'ngay'; buoi = tran(b); }))
    && !tim(coDau ? MAU.hang : MAU.moiDv, ([a]) => { lap = tran(a); }) && !tim(MAU.hangHoa, ([a], _, __, con, chuTruoc) => {
      if (tran(chuTruoc) === 'nha' && con.trim() && !new RegExp(`^\\s*(?:${coDau ? MAU.sauNhaHang : boDauGiuHoa(MAU.sauNhaHang)})`, 'iu').test(con)) return false;
      lap = tran(a);
      return true;
    }, DS_TRUOC.hang)) tim(MAU.moiThu, () => { lap = 'tuan'; });
  // Giờ: "8 giờ tối mai", "19h30", "7 rưỡi sáng", "8 giờ kém 15", "14:00"
  if (gio === null) {
    tim(MAU.gio, ([h0, pChu, kem, pSo, ruoi, b, khi], _, __, con) => {
      const h = +h0, p = pChu ? +pChu : kem ? -kem : ruoi || /\D/.test(pSo || '') ? 30 : +(pSo || 0);
      if (h > 23 || Math.abs(p) > 59 || h * 60 + p < 0 || /^\s+\d{1,2}(?![\d/]|\s*(?:giờ|h|:))/i.test(con)) return false; // "8 giờ 5 người": không rõ 8:05 hay 5 người
      gio = h * 60 + p;
      if (b) buoi = tran(b);
      if (khi) ngay = nay + (tran(khi) === 'mai' ? 1 : 0);
      if (h > 12 || h === 0) buoi = 'xong';
      return true;
    }, DS_TRUOC.gio);
  }
  // Ngày: "15/8 âm lịch", "rằm tháng 7", "tối mai", "hôm nay", "thứ 6", "chủ nhật tuần sau", "cuối tuần", "20/11"
  const layAm = (d, m) => { const j = ngayKeTiep('am', d, m, homNay); if (j === null || m < 1 || m > 12 || d < 1 || d > 30) return false; ngay = j; if (lap === 'nam') { lap = 'namam'; d30 = d === 30; } return true; };
  const coNgay = ngay !== null && buoi !== 'xong' || tim(MAU.amNgay, ([d, m]) => layAm(+d, +m))
    || (coDau && tim(MAU.ram, ([m]) => { if (m) return layAm(15, +m); if (lap) return false; ngay = [...Array(31)].map((_, i) => nay + i).find((j) => lichAm(j).d === 15); return true; }))
    || tim(MAU.buoiNayMai, ([an, b, khi]) => { buoi = buoi || tran(b); ngay = nay + (tran(khi) === 'mai' ? 1 : 0); return an ? an + b : true; }) // "ăn tối mai" → tên "Ăn tối"
    || tim(MAU.homNay, () => { ngay = nay; })
    || tim(MAU.mai, (_, chu, dau, con) => { // "Mai" viết hoa giữa câu, hoặc đầu câu mà chữ sau cũng viết hoa ("Mai Phương…"), là tên người
      if (/^M/.test(chu) && (!dau || /^\s+\p{Lu}/u.test(con))) return false;
      ngay = nay + 1;
      return true;
    }, DS_TRUOC.mai)
    || tim(MAU.kia, () => { ngay = nay + 2; })
    || tim(MAU.thu, ([b, t, cn, them]) => {
      const w = cn ? 0 : THU[tran(t)] ?? t - 1, thu = thuCuaJ(nay), kem = tran(them);
      let l = (w - thu + 7) % 7;
      if (/tuan (sau|toi)/.test(kem)) l = (((8 - thu) % 7) || 7) + ((w + 6) % 7); else if (!l && !/nay/.test(kem)) l = 7;
      ngay = nay + l;
      if (b) buoi = buoi || tran(b);
    }, DS_TRUOC.thu)
    || tim(MAU.cuoiTuan, () => { ngay = nay + (((6 - thuCuaJ(nay) + 7) % 7) || 7); });
  if (!coNgay && ngay === null) { // ngày viết số: chỉ nhận ở cuối câu hoặc có chữ "ngày" đứng trước ("uống 1/2 viên" không phải ngày)
    const cuoi = tachNgayCuoi(s.replace(/\s+/g, ' ').trim(), homNay);
    if (cuoi.ngay) { ngay = jdChuoi(cuoi.ngay); s = ` ${cuoi.tieu.replace(MAU.chuNgay, '')} `; thay = true; }
    else if (!tim(MAU.ngaySo, ([d, m]) => { const n = tachNgayCuoi(`x ${d}/${m}`, homNay).ngay; if (!n) return false; ngay = jdChuoi(n); return true; })) kho = gio !== null && /\d{1,2}\/\d{1,2}/.test(s); // "5/1 đi khám 9h": có ngày mà App không chắc
  }
  if (!thay) return KHONG;
  if (/^\s*\d{1,2}\/\d{1,2}(\s|$)|\s\d{1,2}\/\d{1,2}\s*$/.test(s)) kho = true; // "thứ hai 4/1": hai ngày mà có thể không khớp
  if (gio !== null && ngay === null && /(^|\s)mai(\s|$)/.test(s)) kho = true; // "em mai đi khám 8h": không chắc mai là ngày mai hay tên → đừng tự đặt vào hôm nay
  if (kho || [MAU.conGio, MAU.conThu, MAU.conNgay, MAU.hangHoa, ...(coDau ? [MAU.conRam] : [])].some((x) => mauTim(x).test(s))) return KHONG; // còn sót giờ / thứ / ngày khác
  if (gio === null && !buoi && lap) tim(MAU.buoi, ([b]) => { buoi = tran(b); });

  let khuya = false; // 12 giờ đêm, 1–5 giờ đêm: đã sang ngày sau
  if (gio === null && buoi) gio = GIO_BUOI[buoi] ?? null;
  else if (gio !== null && buoi !== 'xong') {
    if (/toi|dem/.test(buoi) && gio >= 720) { gio -= 720; khuya = true; }
    else if (buoi === 'dem' && gio < 360) khuya = true;
    else if (gio >= 720) { /* 12 giờ trưa */ }
    else if (/chieu|toi|dem/.test(buoi) || (buoi === 'trua' && gio < 240)) gio += 720;
    else if (!buoi && !lap && (ngay ?? nen) === nay) { if (gio <= phutNay && (gio < GIO_SANG_SOM || gio + 720 > phutNay)) gio += 720; } // 15:00 gõ "5 giờ đi chợ" = 17:00; gõ "2h họp" = 14:00 mai
    else if (!buoi && (lap || (ngay ?? nen) > nay) && gio < GIO_SANG_SOM) gio += 720; // "mai 3 giờ họp" = 15:00; "mai 5h ra sân bay" = 05:00
  }
  if (khuya) ngay = (ngay ?? nen) + (lap ? 0 : 1);
  if (lap === 'amlich') { ngay = nay; while (![1, 15].includes(lichAm(ngay).d)) ngay++; }
  const ngayRo = ngay !== null;
  if (!ngayRo && (gio !== null || lap)) ngay = nen !== nay ? nen : nay + ((gio ?? 480) <= phutNay ? 1 : 0);
  const gon = s.replace(/\s+/g, ' ').trim().replace(MAU.cuoiCau, '').replace(/^[,.;\s]+|[,;\s]+$/g, '');
  return { tieu: gon ? gon[0].toUpperCase() + gon.slice(1) : '', ngay: ngay === null ? '' : chuoiJd(ngay), ngayRo, gio: gio === null ? '' : phutGio(gio), lap: lap ? { k: lap, n: 1, den: '', ...(d30 ? { d30 } : {}) } : null, thay };
}

/** Ô "Gõ giờ": 7 → 07:00 · 730 → 07:30 · 1830, 18:30, 18h30 → 18:30; sai → ''. */
export function docGioGo(chu) {
  const s = String(chu || '').trim(), m = /^(\d{1,2})\s*[:.hg ]\s*(\d{0,2})$/i.exec(s);
  const [g, p] = m ? [+m[1], +(m[2] || 0)] : /^\d{1,2}$/.test(s) ? [+s, 0] : /^\d{3,4}$/.test(s) ? [+s.slice(0, -2), +s.slice(-2)] : [99, 0];
  return g < 24 && p < 60 ? phutGio(g * 60 + p) : '';
}
