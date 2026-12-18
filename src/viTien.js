// Ví của khách (KH-NAP-1, hợp đồng v17): hàm thuần cho gói nạp (GET /goi-nap) và lịch sử ví (GET /vi) — không đụng DOM / mạng (bài thử cong_cu/thu_KHNAP1.js nạp thẳng).
// App KHÔNG tính tiền: giá, số vào ví, số dư, số đã nạp đều từ POS. Ngoại lệ DUY NHẤT (chủ quán N3 16.11): nhãn thưởng của gói = vao − tra.

const soNguyen = (n) => Number.isInteger(n);
const chuoi = (s) => (typeof s === 'string' ? s.trim() : '');

/** Nhãn thưởng của một gói: `vao − tra` khi cả hai là số nguyên và vao > tra; còn lại 0 (không hiện nhãn). */
export const thuongGoi = (g) => (g && soNguyen(g.tra) && soNguyen(g.vao) && g.vao > g.tra ? g.vao - g.tra : 0);

/** Danh sách gói từ trả lời /goi-nap — giữ ĐÚNG thứ tự quầy, bỏ dòng hỏng (mã không phải số nguyên ≥ 1, tên rỗng, số tiền không nguyên). */
export function goiNapDs(dl) {
  const ds = dl && Array.isArray(dl.data) ? dl.data : [];
  return ds.filter((g) => g && soNguyen(g.ma) && g.ma >= 1 && chuoi(g.ten) && soNguyen(g.tra) && soNguyen(g.vao)).map((g) => ({ ma: g.ma, ten: chuoi(g.ten), tra: g.tra, vao: g.vao }));
}

const NHAN = {
  nap: 'vt.loai.nap', tra_don: 'vt.loai.tra_don', hoan_don: 'vt.loai.hoan_don', dieu_chinh: 'vt.loai.dieu_chinh',
  qua_chao_mung: 'vt.loai.qua_chao_mung', qua_het_han: 'vt.loai.qua_het_han', // v32 (KH-VI-2)
  gift_card: 'vt.loai.gift_card', // KH-QUA-1
  tien_thua: 'vt.loai.tien_thua', // v61 (LAM-TRON-1b, KH-NHAP-MA-2): tiền thừa hoá đơn vào ví khi nhập mã bill
  tien_le: 'vt.loai.tien_le', // v59 (LAM-TRON-1a, KH-HD59): tiền lẻ làm tròn đơn tiền mặt vào tài khoản
};
/** Loại dòng /vi → KHOÁ chữ tên dòng (danh mục nội dung); loại lạ (POS thêm sau) → null: màn hiện nguyên `ghi_chu` POS làm tên. */
export const nhanLoaiVi = (loai) => NHAN[loai] || null;

/** Một dòng /vi → { ngay, loai, soTien, thuong, maDon, ghiChu }; `so_tien` không phải số nguyên → null (bỏ dòng, màn không vỡ). */
export function dongVi(d) {
  if (!d || typeof d !== 'object' || !soNguyen(d.so_tien)) return null;
  return { ngay: chuoi(d.ngay), loai: chuoi(d.loai), soTien: d.so_tien, thuong: soNguyen(d.thuong) ? d.thuong : 0, maDon: chuoi(d.ma_don) || null, ghiChu: chuoi(d.ghi_chu) };
}
/** Khoá so trùng giữa hai trang /vi (phân trang OFFSET, dòng không có mã riêng). */
export const khoaDongVi = (d) => JSON.stringify([d.ngay, d.loai, d.soTien, d.maDon, d.ghiChu]);

/** Giờ VN của POS "2026-11-16T14:05:00" → "14:05 · 16/11/2026" (đọc chuỗi, không new Date). Không đọc được → "". */
export function gioNgayVi(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(chuoi(s));
  return m ? `${m[4]}:${m[5]} · ${m[3]}/${m[2]}/${m[1]}` : '';
}

/** Dòng nạp của ĐÚNG đơn `ma` trong trả lời /vi (màn "Đã nạp"); không có → null (màn hiện câu chung, không số). */
export function dongNapCuaDon(dl, ma) {
  const ds = dl && Array.isArray(dl.data) ? dl.data.map(dongVi).filter(Boolean) : [];
  return ds.find((d) => d.loai === 'nap' && d.maDon !== null && d.maDon === String(ma)) || null;
}

// ───── Thẻ quà tặng (KH-QUA-1, bản hẹn POS QUA-TANG-1 — thư 04.12 mục 1.3a). App KHÔNG tính tiền: khach_tra, vao_tk, menh_gia, so_du_vi NGUYÊN POS. ─────
const coMa = (m) => (soNguyen(m) && m >= 1) || /^[\w-]{1,40}$/.test(chuoi(m));

/** GET /gift-card → [{ ma, ten, tra (= khach_tra), vao (= vao_tk) }] đúng thứ tự POS (cùng dạng gói nạp — Thanh toán dùng chung khối); bỏ dòng hỏng. */
export function menhGiaDs(dl) {
  const ds = dl && Array.isArray(dl.menh_gia) ? dl.menh_gia : [];
  return ds.filter((g) => g && coMa(g.ma) && chuoi(g.ten) && soNguyen(g.khach_tra) && soNguyen(g.vao_tk)).map((g) => ({ ma: g.ma, ten: chuoi(g.ten), tra: g.khach_tra, vao: g.vao_tk }));
}

export const TRANG_THAI_THE = ['chua_nhap', 'da_nhap', 'het_han', 'da_huy'];
/** GET /gift-card/da-mua → [{ ma (NGUYÊN ma_the — đã che thì giữ che), menhGia, muaLuc, trangThai, hetHan }]; bỏ dòng hỏng. */
export function docTheDaMua(dl) {
  const ds = dl && Array.isArray(dl.data) ? dl.data : [];
  return ds.filter((x) => x && chuoi(x.ma_the) && soNguyen(x.menh_gia)).map((x) => ({
    ma: chuoi(x.ma_the), menhGia: x.menh_gia, muaLuc: chuoi(x.mua_luc), trangThai: TRANG_THAI_THE.includes(x.trang_thai) ? x.trang_thai : '', hetHan: chuoi(x.het_han_nhap),
  }));
}

/** Mã khách gõ / mã trên link: bỏ khoảng trắng, giữ nguyên chữ (P3: POS tự bỏ khoảng trắng / gạch, không phân biệt hoa thường); sai dạng → ''. */
export function chuanHoaMaQua(s) {
  const ma = typeof s === 'string' ? s.replace(/\s+/g, '') : ''; // mã dán từ tin nhắn hay có dấu cách giữa nhóm ("ABCD EFGH") → bỏ hết khoảng trắng
  return /^[A-Za-z0-9-]{4,64}$/.test(ma) ? ma : '';
}

// Hằng: trong App iPhone `location.origin` là capacitor:// — link chia sẻ luôn trỏ trang thật.
const GOC_LINK = 'https://tuquyduong.com';
export const linkNhanQua = (ma) => `${GOC_LINK}/nhanqua?ma=${encodeURIComponent(ma)}`;

/**
 * Chia sẻ mã thẻ quà (A3, chat App KH duyệt C5): bảng chia sẻ của máy → Sao chép → khách tự chép. Cầu nối iPhone v1 chưa có hàm chia sẻ (chờ cầu nối v2,
 * sẽ thêm ở src/iphone.js) — KHÔNG gọi window.Capacitor ở đây. Trả 'da_chia' | 'huy' (khách đóng bảng — không sao chép thay) | 'da_chep' | 'tu_chep'.
 */
export async function chiaSeQua({ chu, url }, nav = globalThis.navigator) {
  const n = nav || {};
  if (typeof n.share === 'function') {
    try { await n.share({ text: chu, url }); return 'da_chia'; } catch (e) { if (e && e.name === 'AbortError') return 'huy'; }
  }
  try { await n.clipboard.writeText(`${chu} ${url}`); return 'da_chep'; } catch { return 'tu_chep'; }
}

/** Mã thẻ ở "Thẻ đã mua": chưa ai nhận → đủ (để chia sẻ); đã nhận / hết hạn / huỷ → che, chỉ giữ 4 ký tự cuối (phiếu bản 3 — UI). */
export function maHienThe(ma, trangThai) {
  if (trangThai === 'chua_nhap') return ma;
  const kyTu = chuoi(ma).replace(/[^A-Za-z0-9]/g, '');
  return `••••-••••-${kyTu.slice(-4)}`;
}

export const MA_LOI_QUA = ['GIFT_KHONG_CO', 'GIFT_DA_NHAP', 'GIFT_DA_HUY', 'GIFT_HET_HAN', 'QUA_NHIEU_LAN'];
/** Mã lỗi riêng của dòng thẻ quà ở /gio/bao-gia và /don (P5) — câu riêng gc.loi.<MÃ> ở mọi chế độ Thanh toán, khoá nút đặt (nút "Về Thẻ quà tặng" ở màn thẻ quà). */
export const MA_LOI_DON_QUA = ['GIFT_KHONG_BAN', 'GIFT_KM_HET_LUOT', 'GIFT_TRA_TIEN_THAT'];
/**
 * Kết quả một lần `POST /gift-card/nhap` (`r` trả lời, `e` lỗi) — phiếu bản 3 P6:
 * { loai: 'xong', vao, soDu } (lần nhận đầu; thiếu vao_tk → vao null, màn báo câu không số) · { loai: 'da_nhan', vao, soDu } (200 `da_nhap_truoc: true` — CHÍNH khách nhập lại, POS không cộng lần hai)
 * · { loai: 'chua_ro' } (mất mạng, 5xx, 4xx không mã, 200 thiếu success — KHÔNG tự gửi lại; bấm lại → POS trả 200 da_nhap_truoc nếu lần trước đã vào)
 * · { loai: 'loi', khoa } (mã bản hẹn; 409 GIFT_DA_NHAP = NGƯỜI KHÁC đã nhập) · { loai: 'loi', chu } (lỗi khác: lời POS). vao / soDu null khi POS không trả số.
 */
export function ketQuaNhap(r, e) {
  if (!e) {
    if (!r || r.success !== true) return { loai: 'chua_ro' };
    const vao = soNguyen(r.vao_tk) ? r.vao_tk : null, soDu = soNguyen(r.so_du_vi) ? r.so_du_vi : null;
    return { loai: r.da_nhap_truoc === true ? 'da_nhan' : 'xong', vao, soDu };
  }
  if (MA_LOI_QUA.includes(e.code)) return { loai: 'loi', khoa: `gc.loi.${e.code}` };
  if (!e.status || e.status >= 500 || !e.code) return { loai: 'chua_ro' };
  return { loai: 'loi', chu: e.message };
}
