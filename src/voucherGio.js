// Voucher ở Giỏ hàng / Thanh toán (KH-VC-2, hợp đồng v15): App dựng MỘT mảng mã gửi POS theo thứ tự, POS xét và trả từng dòng `giam[]` / từng `voucher_loi[]`.
// App KHÔNG tính số giảm, KHÔNG đoán voucher nào áp được. Thứ tự gửi chính là luật ưu tiên (V5): mã khách vừa chạm đứng đầu, rồi hạn sớm trước.

export const SO_MA_TOI_DA = 10; // hợp đồng v15: `vouchers` ≤ 10 mã
/**
 * Lựa chọn của khách trong bộ nhớ trang: `boTay` = mã khách đã bỏ; `chonTay` = mã khách chạm chọn, MỚI chạm đứng ĐẦU.
 * `coDinh` (KH-VOUCHER-3, soát vòng 1): khách đã TỰ BỎ một voucher → thôi tự chọn sẵn; chỉ gửi đúng `chonTay` (voucher khác KHÔNG tự lấp chỗ trống) —
 * chạm lại voucher vừa bỏ là lấy lại được ngay (1 chạm) dù POS giới hạn N voucher / đơn. Chưa chạm bỏ lần nào → tự chọn sẵn như KH-VC-2.
 */
export const CHON_RONG = { boTay: [], chonTay: [] }; // `coDinh` vắng = chưa cố định (chỉ có khi true)

const hoa = (s) => String(s || '').trim().toUpperCase();
export const coMa = (ds, ma) => (ds || []).some((x) => hoa(x) === hoa(ma));
const boMa = (ds, ma) => (ds || []).filter((x) => hoa(x) !== hoa(ma));

/** Voucher giảm phí giao: nhận tại quầy → không gửi, hiện mờ; đang chọn giao tận nơi (KH-MUA-2) → gửi như voucher thường (dsGui `giao`). */
export const laShip = (v) => !!v && (v.kieu === 'ship_tien' || v.kieu === 'ship_phan_tram' || (Number(v.giam_ship) || 0) !== 0);

// Hạn là chuỗi giờ VN của POS (`YYYY-MM-DDTHH:mm:ss`) — so chuỗi, không `new Date` (CLAUDE.md §6). Hạn CHỈ NGÀY = hết ngày đó (cuối ngày). Không hạn / sai dạng → sau cùng.
const han = (v) => { const s = String(v.expires_at || ''); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? `${s}T23:59:59` : /^\d{4}-\d{2}-\d{2}/.test(s) ? s : '\uFFFF'; };

/**
 * Mảng mã gửi POS từ ví (`data[]` của GET /voucher): bỏ ship (trừ khi `giao`), bỏ mã bỏ tay; chọn tay trước (đúng thứ tự `chonTay`), rồi hạn sớm; không trùng; ≤ 10.
 * `coDinh` → chỉ mã trong `chonTay` (+ voucher ship chưa bỏ khi `giao` — ship không chọn được ở Giỏ hàng nên vẫn tự kèm khi đơn giao).
 */
export function dsGui(vi, { boTay = [], chonTay = [], coDinh = false } = {}, { giao = false } = {}) {
  const viTri = (v) => { const i = chonTay.findIndex((x) => hoa(x) === hoa(v.code)); return i < 0 ? Infinity : i; };
  const xep = (Array.isArray(vi) ? vi : []).filter((v) => v && hoa(v.code) && (giao || !laShip(v)) && !coMa(boTay, v.code) && (!coDinh || coMa(chonTay, v.code) || (giao && laShip(v))))
    .map((v, i) => ({ v, i }))
    .sort((a, b) => viTri(a.v) - viTri(b.v) || (han(a.v) < han(b.v) ? -1 : han(a.v) > han(b.v) ? 1 : 0) || a.i - b.i);
  const ra = [];
  for (const { v } of xep) if (!coMa(ra, v.code) && ra.length < SO_MA_TOI_DA) ra.push(String(v.code).trim());
  return ra;
}

/**
 * Trạng thái một mã theo báo giá đã đọc (docBaoGia): 'dung' (POS tính) · { loi } (POS báo lý do) · 'cho' (chưa có báo giá / không gửi).
 * `maGiam` = mã đang ở ô mã: mã đó đi bằng `ma_giam` (không nằm trong `vouchers`), POS trả dòng giảm `ma_giam` chứ không phải dòng `voucher` → ô voucher cùng mã vẫn 'dung'.
 */
export function trangThaiVoucher(ma, bg, maGiam) {
  if (!bg) return 'cho';
  if ((bg.giam || []).some((g) => g.loai === 'voucher' && hoa(g.ma) === hoa(ma))) return 'dung';
  if (hoa(maGiam) && hoa(maGiam) === hoa(ma) && (bg.giam || []).some((g) => g.loai === 'ma_giam')) return 'dung';
  const l = (bg.voucherLoi || []).find((x) => hoa(x.ma) === hoa(ma));
  return l ? { loi: l.error } : 'cho';
}

/**
 * v51 (VOUCHER-3): POS xét voucher `ma` trên giỏ này → { dungDuoc, lyDo } | null. null = POS cũ (không trả `vouchers_xet`) hoặc POS không nhắc mã → App giữ cách cũ.
 * `dungDuoc: false` → ô MỜ, không chạm được, hiện `lyDo` (câu POS) ngay dưới — App không tự dựng lý do.
 */
export function xetVoucher(bg, ma) {
  if (!bg || !Array.isArray(bg.vouchersXet)) return null;
  const x = bg.vouchersXet.find((v) => hoa(v.ma) === hoa(ma));
  return x ? { dungDuoc: x.dungDuoc, lyDo: x.lyDo } : null;
}

/**
 * Khối "Voucher chưa dùng được" ở Thanh toán: các mã ĐÃ GỬI (`gui`) mà POS không tính → [{ ma, loi, xet }]. `maGiam` = mã ở ô mã (bỏ qua).
 * Có `vouchers_xet` (v51): theo đó (`loi` = `ly_do`, thiếu thì lời `voucher_loi`). `xet` = POS xét mã đó `dung_duoc: false` → chữ xám (như Giỏ, kể cả lời dự phòng);
 * mã `voucher_loi` mà xét không nhắc vẫn hiện, `xet: false` → chữ đỏ (như Giỏ). POS cũ: nguyên `voucher_loi`, `xet: false`.
 */
export function dsChuaDung(bg, gui, maGiam) {
  if (!bg) return [];
  const loiCu = (bg.voucherLoi || []).map((x) => ({ ma: x.ma, loi: x.error, xet: false }));
  if (!Array.isArray(bg.vouchersXet)) return loiCu;
  const ra = [];
  for (const ma of gui || []) {
    const x = xetVoucher(bg, ma);
    // mã đang ở ô mã (đi bằng `ma_giam`, không nằm trong `vouchers`) / POS đã tính giảm → số POS thắng lời xét: không liệt kê (soát vòng 1)
    if (!x || x.dungDuoc || coMa(ra.map((r) => r.ma), ma) || coMa([maGiam], ma) || trangThaiVoucher(ma, bg, maGiam) === 'dung') continue;
    const loi = x.lyDo || ((bg.voucherLoi || []).find((l) => hoa(l.ma) === hoa(ma)) || {}).error || '';
    if (loi) ra.push({ ma, loi, xet: true }); // POS ĐÃ xét "chưa dùng được" → xám như Giỏ, kể cả khi lời là dự phòng voucher_loi (KH-SUA-NHO-4)
  }
  return [...ra, ...loiCu.filter((l) => !coMa(ra.map((r) => r.ma), l.ma) && !(xetVoucher(bg, l.ma) || {}).dungDuoc)
    .map((l) => ({ ...l, xet: (xetVoucher(bg, l.ma) || {}).dungDuoc === false }))];
}

/**
 * Khách chạm một ô: đang tích → bỏ (vào boTay); không tích → chọn (đứng ĐẦU chonTay, ra khỏi boTay).
 * `dangTichDs` (KH-VOUCHER-3) = các mã ĐANG tích lúc khách bỏ → giữ đúng các mã đó (trừ mã vừa bỏ) làm `chonTay`, `coDinh: true`: thôi tự lấp chỗ.
 * Không truyền `dangTichDs` → như KH-VC-2 (giữ nguyên `coDinh` đang có).
 */
export function chamVoucher({ boTay, chonTay, coDinh = false }, ma, dangTich, dangTichDs) {
  const giu = coDinh ? { coDinh: true } : {};
  if (!dangTich) return { boTay: boMa(boTay, ma), chonTay: [ma, ...boMa(chonTay, ma)], ...giu };
  // dangTichDs (đang tích trên màn — báo giá có thể cũ) GỘP với chonTay khách đã chạm (soát vòng 2: không âm thầm bỏ voucher khách vừa chọn).
  return Array.isArray(dangTichDs) ? { boTay: [...boMa(boTay, ma), ma], chonTay: boMa([...chonTay, ...dangTichDs.filter((x) => !chonTay.includes(x))], ma), coDinh: true } : { boTay: [...boMa(boTay, ma), ma], chonTay: boMa(chonTay, ma), ...giu };
}
