// POS giả MỘT chỗ cho KH-THU-TONG-1 (dùng ở cong_cu/thu_KHTONG1.js và viec/KH-THU-TONG-1/di_luong.js).
// Dựng theo thiet_ke/HOP_DONG_API_KH.md (bản chép v38 — PHIEN_BAN trong kho) + thiet_ke/HOP_DONG_API_ND.md v1. Có trạng thái: khách, ví, điểm, voucher, đơn, kho nội dung.
// Công tắc tình huống (pos.tinh.*): dong (quán đóng) · hetHang (mã món hết) · loi500 (mọi cửa /api/kh trả 500) · cham (ms trễ mỗi lượt, vd 3000) ·
//   hetPhien (mọi cửa có token trả 401) · tat404 (cửa tuỳ chọn tắt: giao, gift, qua, danh-gia, thiet-bi → 404 KHONG_TIM_THAY) ·
//   thongBao (KH-SUA-TONG-1: GET /thiet-bi/khoa-web trả khoá — quán bật Web Push, thẻ mời ở Theo dõi đơn hiện được; mặc định tắt → 404;
//     KH-THONG-BAO: bật thì POST /thiet-bi trả { id: 7 } và ghi P.thietBi; DELETE trả { da_xoa: true }) ·
//   hopTin (KH-THONG-BAO, hợp đồng v49 THONG-BAO-KM-1: GET /thong-bao (token), GET /thong-bao/chung, POST /thong-bao/:id/cham — tin ở P.tin / P.tinChung, lượt chạm ở P.cham;
//     mặc định tắt → cả ba 404 KHONG_TIM_THAY như công tắc quán tắt) · chamGiaHan (ms trễ riêng của POST /gia-han) ·
//   anhV43 (KH-HD-43, hẹn v43 ANH-APP-1: ảnh nhóm / ô cố định / hạng / gói / quà có ảnh thật — xem ANH_V43, có cả null và ảnh 404 — + /quan có số, địa chỉ) ·
//   banBatBuoc / cauDongY (KH-DONG-Y-2: 5 cửa trả 403 CHUA_DONG_Y khi khách chưa đồng ý bản N; POST /toi/dong-y mở lại) ·
//   sanSale (KH-SAN-SALE, v53: GET /ma-san-sale — false → data [] (mặc định, quán chưa bật mã) · true → P.maSanSale · 404 → POS cũ; chamSanSale = ms trễ riêng của cửa này) ·
//   v42 (POS cũ: /menu không nhom_ds / o_co_dinh, /hang /goi-nap /qua không `anh`, GET /quan 404). Mặc định: trường v43 có, ảnh null, /quan chỉ có tên.
//   dotCo (KH-DOT-CO, hợp đồng v54 + v55): /menu thêm `dot`, `gia_dot`, `uu_dai`, `co` (xem DOT_CO); báo giá / đơn nhận `co`, tính giá theo cỡ, `giam[]` dòng `dot` đứng đầu,
//     `dong[].co`; cỡ lạ / đã ẩn → 400 CO_KHONG_BAN; đơn có tên "Món (L)" + tờ `hoa_don[]` có dòng `uu_dai_dot`. Tắt (mặc định) → /menu, báo giá y như trước (bài cũ).
//   coUuDai (KH-HD56, hợp đồng v56 — cần dotCo): mỗi `co[]` có `uu_dai` (CO_UU / GV_UU_CO; null khi cỡ không ưu đãi) + đơn mới có `mon[].co`. Tắt → menu v55 (bài cũ).
//   coAn (cùng dotCo): mã cỡ quán vừa ẩn — bỏ khỏi `co` mọi món (còn < 2 cỡ → co null), gửi cỡ đó → CO_KHONG_BAN.
//   gv (cùng dotCo): mã món đang Giờ vàng 30% (GET /gio-vang dang_chay 10:00–12:00) — món đó `uu_dai` = GV_UU (dot null; hạng Vàng có dòng riêng), xem GV_UU.
//   gvSap (KH-HD64, hợp đồng v62 GIOVANG-1): { mon: { <mã>: { pt, gia, co?: { <mã cỡ>: { pt, gia } } } }, bat_dau, ket_thuc, dang?, sapNull?: [mã] } — Giờ vàng mức riêng từng món (cỡ không ghi trong `co` → báo trước null cho cỡ đó).
//     dang false (mặc định): CHƯA chạy → /gio-vang dang_chay false + gia_mon[]; /menu mỗi món (và co[]) có `uu_dai_gv_sap` (null khi món không có mức).
//     dang true: ĐANG chạy → /gio-vang dang_chay true + gia_mon[]; /menu `uu_dai` = mức của món (dot null), `uu_dai_gv_sap` null. Tắt (mặc định null) → menu / gio-vang như cũ.
//   combo (KH-COMBO-1, v74): mảng COMBO_MAU() → /menu có `combo[]`, báo giá / đơn nhận dòng `chon[]`; comboTo: đơn có tờ `hoa_don[]` gom combo.
//   heSo (v64 DIEM-HESO-2; v65 1–10 bước 0,5): { <mã>: hệ số } → /menu mọi món có `he_so_diem` (món không ghi = 1). nhanDot (v65): { <mã>: { he_so, den } } → `nhan_diem_dot`. diemDuKien (v64): số → /gio/bao-gia có `diem_du_kien`. Tắt (null) → như cũ.
// Khuôn dựng App (esbuild main.jsx + CSS gộp vào index.html) chép từ cong_cu/thu_KHADMIN1.js (trinhDuyet).
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..', '..');
// Bản Chính sách App đang dùng — đọc THẲNG từ src/chinhSach.js (KH-DKGD soát vòng 2): khách mẫu mặc định đã đồng ý ĐÚNG bản hiện tại, để gộp cuối đổi
// PHIEN_BAN_CHINH_SACH 1 → 2 mà màn che "Đồng ý" không phủ mọi bài đăng nhập. Bài cần khách chưa đồng ý tự đặt `dong_y` thấp hơn.
const PHIEN_BAN_CS = Number((/export const PHIEN_BAN_CHINH_SACH = (\d+);/.exec(fs.readFileSync(path.join(GOC, 'src/chinhSach.js'), 'utf8')) || [])[1]) || 1;
const URL0 = 'https://kh.test';
const BAY_GIO = '2026-12-09T10:30:00'; // khai trương T4 09.12, 10:30 giờ VN
const tr = (o) => JSON.parse(JSON.stringify(o));

const NHU_CAU_DS = [
  { id: 'ngu_ngon', ten: 'Ngủ ngon', anh: null, icon: 'moon', thu_tu: 1 }, { id: 'dep_da', ten: 'Đẹp da', anh: null, icon: 'blossom', thu_tu: 2 },
  { id: 'am_bung', ten: 'Ấm bụng', anh: null, icon: 'flame', thu_tu: 3 }, { id: 'tinh_tao', ten: 'Tỉnh táo', anh: null, icon: 'sun', thu_tu: 4 },
  { id: 'bo_khi', ten: 'Bổ khí', anh: null, icon: 'swirl', thu_tu: 5 }, { id: 'giai_nhiet', ten: 'Giải nhiệt', anh: null, icon: 'drop', thu_tu: 6 },
];
const TOP = (ma, ten, gia, con = true) => ({ ma, ten, gia, gia_hang: [{ hang_id: 2, gia: Math.round(gia * 0.9) }], con_hang: con });
// v52 (NHAN-MON-1): nhãn mẫu — mã cố định + một nhãn quán tự thêm (ma null); màu = bộ màu POS (hex), App vẽ thẳng.
const NHAN = {
  ban_chay: { ma: 'ban_chay', ten: 'Bán chạy', mau: '#8E1B4C', mau_chu: '#FFFFFF' }, hot: { ma: 'hot', ten: 'Hot 🔥', mau: '#C0392B', mau_chu: '#FFFFFF' },
  moi: { ma: 'moi', ten: 'Mới', mau: '#2F6B3A', mau_chu: '#FFFFFF' }, dac_biet: { ma: 'dac_biet', ten: 'Đặc biệt', mau: '#B8860B', mau_chu: '#FFFFFF' },
  tuan: { ma: null, ten: 'Món của tuần', mau: '#FFF6F3', mau_chu: '#7A2647' },
};
const MON = (ma, ten, nhom, nhomTen, thuTu, gia, them = {}) => ({
  ma, ten, nhom, nhom_ten: nhomTen, nhom_thu_tu: thuTu, gia, con_hang: true, ton_cu: false, ton_luc: null, gia_hang: [{ hang_id: 1, gia: Math.round(gia * 0.95) }, { hang_id: 2, gia: Math.round(gia * 0.9) }],
  nhu_cau: [], the_chat: [], mo_ta: null, cong_dung: null, thanh_phan: null, anh: null, gioi_thieu: null, youtube: null /* v42 */, moi: false, nhan: [] /* v52: mọi món luôn có nhan[] */, ghi_chu_nhanh: [], topping: [], ...them,
});
function menuGoc() {
  return {
    data: [
      MON('TLB', 'Trà Lục Bảo', 'tra', 'Trà Đông Y', 1, 35000, { nhu_cau: ['ngu_ngon', 'giai_nhiet'], the_chat: ['khi_hu', 'binh_hoa'], mo_ta: 'Trà lục bảo thanh nhẹ, hậu ngọt.', cong_dung: 'Thanh nhiệt, dễ ngủ.', thanh_phan: 'Lục bảo trà, cúc hoa, cam thảo.', moi: true, nhan: [NHAN.ban_chay, NHAN.hot] /* đủ 2 nhãn → POS không tự thêm "Mới" dù moi:true — App không vẽ "Mới" từ moi */, ghi_chu_nhanh: ['Ít đá', 'Ít ngọt', 'Không đá'], topping: [TOP('TCH', 'Trân châu', 5000), TOP('THN', 'Thạch nha đam', 7000, false)] }),
      MON('TPN', 'Trà Phổ Nhĩ Táo Đỏ', 'tra', 'Trà Đông Y', 1, 39000, { nhu_cau: ['am_bung'], the_chat: ['duong_hu'], mo_ta: 'Phổ nhĩ chín, táo đỏ, kỷ tử.', ghi_chu_nhanh: ['Ít ngọt'], topping: [TOP('TCH', 'Trân châu', 5000)], nhan: [NHAN.moi] }),
      MON('NEC', 'Nước ép Cần tây Táo xanh', 'nuoc-ep', 'Nước ép', 2, 45000, { nhu_cau: ['dep_da'], mo_ta: 'Ép lạnh trong ngày.', nhan: [NHAN.dac_biet, NHAN.tuan] }),
      MON('CFM', 'Cà phê Muối', 'ca-phe', 'Cà phê', 3, 39000, { con_hang: null, nhu_cau: ['tinh_tao'], nhan: [NHAN.tuan] }),
      MON('THH', 'Tàu hũ Gừng', 'an-vat', 'Ăn vặt', 4, 25000, { nhu_cau: ['am_bung'], topping: [TOP('TCH', 'Trân châu', 5000)] }),
      MON('TCH', 'Trân châu', 'topping', 'Topping', 9, 8000, { gia_hang: [] }),
    ],
    nhu_cau_ds: NHU_CAU_DS, topping_toi_da_phan: 10,
    nhom_ds: tr(NHOM_DS), o_co_dinh: { tat_ca: null, nap: null, the: null }, // v43 (hẹn)
  };
}
// KH-DOT-CO (v54 "Ghi chú v54" + v55 "Ghi chú v55"): số POS dựng sẵn cho món mẫu. gia_hang ĐÃ GỒM đợt; uu_dai.hang[].pt = % thật của hạng so với giá gốc.
// Vãng lai xếp Ưu đãi: NEC 25 · TLB 20 · THH 15; hạng Vàng (2): TLB 28 · NEC 25 · THH 15. TPN nhiều cỡ không đợt; CFM một cỡ không đợt.
const DOT_KT = (pt, cong) => ({ ten: 'Khai trương', pt, cong_hang: cong, den: '2026-12-20' });
const DOT_CO = {
  TLB: { dot: DOT_KT(20, true), gia_dot: 28000, gia_hang: [{ hang_id: 1, gia: 26600 }, { hang_id: 2, gia: 25200 }],
    uu_dai: { gia: 28000, pt: 20, hang: [{ hang_id: 1, gia: 26600, pt: 24 }, { hang_id: 2, gia: 25200, pt: 28 }] },
    co: [{ ma: 'thuong', ten: 'Thường', ten_ngan: 'M', gia: 35000, gia_hang: [{ hang_id: 1, gia: 26600 }, { hang_id: 2, gia: 25200 }] },
      { ma: 'lon', ten: 'Lớn', ten_ngan: 'L', gia: 45000, gia_hang: [{ hang_id: 1, gia: 34200 }, { hang_id: 2, gia: 32400 }] }],
    topDot: { TCH: { dot: DOT_KT(20, true), gia_dot: 4000, gia_hang: [{ hang_id: 2, gia: 3600 }] } } },
  NEC: { dot: DOT_KT(25, false), gia_dot: 33750, gia_hang: [{ hang_id: 1, gia: 33750 }, { hang_id: 2, gia: 33750 }],
    uu_dai: { gia: 33750, pt: 25, hang: [{ hang_id: 1, gia: 33750, pt: 25 }, { hang_id: 2, gia: 33750, pt: 25 }] } },
  THH: { dot: DOT_KT(15, false), gia_dot: 21250, gia_hang: [{ hang_id: 1, gia: 21250 }, { hang_id: 2, gia: 21250 }],
    uu_dai: { gia: 21250, pt: 15, hang: [{ hang_id: 1, gia: 21250, pt: 15 }, { hang_id: 2, gia: 21250, pt: 15 }] } },
  TPN: { co: [{ ma: 'thuong', ten: 'Thường', ten_ngan: 'M', gia: 39000, gia_hang: [{ hang_id: 1, gia: 37050 }, { hang_id: 2, gia: 35100 }] },
    { ma: 'lon', ten: 'Lớn', ten_ngan: 'L', gia: 49000, gia_hang: [{ hang_id: 1, gia: 46550 }, { hang_id: 2, gia: 44100 }] }] },
};
/** Menu v54 + v55 dựng từ menu gốc (bản sao): mọi món có dot / gia_dot / uu_dai / co (null khi không), topping có dot / gia_dot; `coAn` bỏ cỡ đó. */
// Giờ vàng v54: `uu_dai` của món đang Giờ vàng (dot null) — POS đã chọn theo từng hạng (Vàng 33%, Bạc 30%). Chỉ số để thử App dùng dòng hạng của khách.
const GV_UU = { gia: 27300, pt: 30, hang: [{ hang_id: 1, gia: 27300, pt: 30 }, { hang_id: 2, gia: 26000, pt: 33 }] };
// v56 (KH-HD56, "Ghi chú v56"): `co[].uu_dai` — giá ưu đãi tính trên giá CỠ (cùng dạng `uu_dai` của món; Thường = `uu_dai` của món). Chỉ khi bật `tinh.coUuDai`.
const CO_UU = { TLB: { lon: { gia: 36000, pt: 20, hang: [{ hang_id: 1, gia: 34200, pt: 24 }, { hang_id: 2, gia: 32400, pt: 28 }] } } };
const GV_UU_CO = { lon: { gia: 34300, pt: 30, hang: [{ hang_id: 1, gia: 34300, pt: 30 }, { hang_id: 2, gia: 32830, pt: 33 }] } };
function menuDotCo(goc, coAn, gv = '', coUu = false) {
  const m = tr(goc);
  m.data.forEach((x) => {
    const d = DOT_CO[x.ma] || {};
    Object.assign(x, { dot: d.dot || null, gia_dot: d.gia_dot || null, uu_dai: d.uu_dai || null, co: d.co ? tr(d.co).filter((c) => c.ma !== coAn) : null });
    if (d.gia_hang) x.gia_hang = tr(d.gia_hang);
    if (x.co && x.co.length < 2) x.co = null;
    if (gv && x.ma === gv && !x.dot) x.uu_dai = tr(GV_UU);
    if (coUu && x.co) x.co.forEach((c) => { c.uu_dai = c.ma === 'thuong' ? (x.uu_dai ? tr(x.uu_dai) : null) : tr((gv && x.ma === gv && !x.dot ? GV_UU_CO : CO_UU[x.ma] || {})[c.ma] || null); });
    (x.topping || []).forEach((t) => { const td = (d.topDot || {})[t.ma]; Object.assign(t, { dot: td ? td.dot : null, gia_dot: td ? td.gia_dot : null }); if (td) t.gia_hang = tr(td.gia_hang); });
  });
  return m;
}
const tienVn = (n) => `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}đ`;

// v43 (ANH-APP-1, CHƯA vào hợp đồng — tên trường chép nguyên thư POS 07.12 18:30): mọi nhóm đang có món bán, kể cả topping.
const NHOM_DS = [
  { ma: 'tra', ten: 'Trà Đông Y', anh: null, thu_tu: 1 }, { ma: 'nuoc-ep', ten: 'Nước ép', anh: null, thu_tu: 2 }, { ma: 'ca-phe', ten: 'Cà phê', anh: null, thu_tu: 3 },
  { ma: 'an-vat', ten: 'Ăn vặt', anh: null, thu_tu: 4 }, { ma: 'topping', ten: 'Topping', anh: null, thu_tu: 9 },
];
const ANH_POS = (ten) => `/api/pos/anh-app/${ten}/v1`; // đường ảnh công khai có phiên bản như ảnh món v21
// Ảnh khi bật tinh.anhV43: có ảnh · null · ảnh 404 (an-vat — App phải về biểu tượng cũ). Tệp thật lấy từ public/anh (chỉ để có điểm ảnh); ảnh thẻ hạng + ảnh món mẫu lấy từ anh_mau/ (TEP_ANH_MAU).
const ANH_V43 = {
  nhom: { tra: 'nhom-tra', 'nuoc-ep': 'nhom-ep', 'ca-phe': null, 'an-vat': 'nhom-hong', topping: 'nhom-topping' },
  o: { tat_ca: 'o-tat-ca', nap: 'o-nap', the: null }, hang: { 1: 'the-bac', 2: 'the-vang', 3: null }, goi: { 1: 'goi-1', 2: null }, qua: { 1: 'qua-1', 2: null },
};
const TEP_ANH = { 'nhom-tra': 'nhucau-am.webp', 'nhom-ep': 'nhucau-nhiet.webp', 'nhom-topping': 'nhucau-bo.webp', 'o-tat-ca': 'logo-bieu-tuong.webp', 'o-nap': 'nhucau-tinh.webp',
  'goi-1': 'nhucau-da.webp', 'qua-1': 'nhucau-ngu.webp' };
// Ảnh thẻ hạng mẫu (KH-UUDAI-GON, góp ý 12:16 + 14:11): Vàng / Kim cương như ảnh POS thật — VUÔNG 420 nền kem, thẻ giữa (14,92)–(405,339) (KH-THE-ANH-2); Bạc = ảnh đúng khung thẻ (dạng thứ hai POS có thể gửi); đúng thiết kế thẻ chủ quán duyệt 08.12
// (Vàng: VÀNG + GOLD MEMBER; Kim cương: DIAMOND MEMBER + chân "◆ KHÁCH HÀNG ĐẶC BIỆT ◆"; hạng thử: thẻ hồng). Tệp ở anh_mau/ của thư mục này — KHÔNG đặt trong public/ (không lên web thật).
// Kim cương mặc định không ảnh (ANH_V43.hang[3] = null); bài cần thì tự gán 'the-kc'.
const TEP_ANH_MAU = { 'the-bac': 'the-bac.jpg', 'the-vang': 'the-vang.jpg', 'the-kc': 'the-kc.jpg' };
const QUAN = { ten: 'Tứ Quý Đường', dia_chi: 'Số 9 phố Thử, Hà Nội', dien_thoai: '0900 000 111', zalo: null, email: null, ban_do: 'https://maps.app.goo.gl/TqdThu9',
  ten_ho_kd: 'Hộ kinh doanh Tứ Quý Đường', so_dkhkd: '01A8000999', noi_cap_dkhkd: 'Phòng Kinh tế phường Thử', ngay_cap_dkhkd: '2026-10-01', ma_so_thue: '8000999111', nguoi_dai_dien: 'Người Thử' }; // QUAN-TT-2 (thư POS 10.12, KH-PHAP-LY-1) // v45: + ban_do
const HANG = [
  { id: 1, anh: null, ten: 'Bạc', phan_tram: 5, phan_tram_nhom_dac_biet: 0, chi_cap: false, goi: [{ so_thang: 6, gia: 150000 }, { so_thang: 12, gia: 250000 }], thu_bac: 1, gia_the: 150000, thu_tu: 1, quyen_loi: ['Giảm 5% mọi món', 'Tích điểm x1,5'] },
  { id: 2, anh: null, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, chi_cap: false, goi: [{ so_thang: 12, gia: 450000 }], thu_bac: 2, gia_the: 450000, thu_tu: 2, quyen_loi: ['Giảm 10% mọi món'] },
  { id: 3, anh: null, ten: 'Kim cương', phan_tram: 15, phan_tram_nhom_dac_biet: 10, chi_cap: true, goi: [], thu_bac: 3, gia_the: null, thu_tu: 3, quyen_loi: [] },
];
const GOI_NAP = [{ ma: 1, ten: 'Nạp 100.000đ', tra: 100000, vao: 105000, anh: null }, { ma: 2, ten: 'Nạp 200.000đ', tra: 200000, vao: 215000, anh: null }];
const MENH_GIA = [{ ma: 1, ten: 'Thẻ quà 100.000đ', khach_tra: 100000, vao_tk: 100000 }, { ma: 2, ten: 'Thẻ quà 200.000đ (khuyến mãi)', khach_tra: 200000, vao_tk: 220000 }];
const CAU_DONG_Y = 'Để tiếp tục, bạn cần đọc và đồng ý Chính sách của quán'; // v50: MỘT câu ở mọi cửa
const CUA_DONG_Y = ['POST /don', 'POST /nhan-diem', 'POST /nhan-ma-bill', 'POST /nhap-ma-bill', 'POST /qua/:id/doi', 'POST /gift-card/nhap']; // KH-DONG-Y-2: cửa trả CHUA_DONG_Y (+ /nhap-ma-bill v61)
const VC = (code, mo_ta, kieu = 'tien', them = {}) => ({ code, mo_ta, nguon: 'khach_moi', kieu, min_order: 0, giam_ship: 0, ap_dung: 'tat_ca', chinh_chu: 1, status: 'available', discount_type: kieu === 'tien' ? 'fixed' : 'percent', discount_value: 20000, expires_at: '2026-12-31T23:59:59', ...them });

// v53 (THONG-BAO-KM-2): mã săn sale mẫu — đủ ba dạng: có hạn + có lượt · không hạn + có lượt · có hạn + không giới hạn lượt.
const MA_SAN_SALE = [
  { ma: 'SALE10', mo_ta: 'Giảm 10% tối đa 20.000đ cho đơn từ 50.000đ', het_han: '2026-12-31', con_luot: 25 },
  { ma: 'FREESHIP', mo_ta: 'Giảm 15.000đ phí giao cho đơn từ 80.000đ', het_han: null, con_luot: 7 },
  { ma: 'TRA_MOI', mo_ta: 'Giảm 5.000đ mỗi ly trà mới', het_han: '2027-01-05', con_luot: null },
];

// KH-COMBO-1 (v74 COMBO-1c): combo[] của /menu — trả khi `tinh.combo` là mảng (vd `POS.tinh.combo = COMBO_MAU()`); null (mặc định) → /menu không có trường, như POS cũ.
const LC = (ma, ten, them = {}) => ({ ma, co: null, ten, con_hang: true, ...them });
const COMBO_MAU = () => [
  { ma: 'cb_duong_nhan', ten: 'Combo Dưỡng Nhan', loai: 'combo', anh: null, mo_ta: '', gia: 55000, gia_le: 60000,
    o: [{ ten: 'Trà', mac_dinh: LC('TLB', 'Trà Lục Bảo'), doi: [LC('TPN', 'Trà Phổ Nhĩ Táo Đỏ', { chenh: 0 }), LC('TPN', 'Trà Phổ Nhĩ Táo Đỏ (L)', { co: 'lon', chenh: 10000 }), LC('CFM', 'Cà phê Muối', { chenh: 5000, con_hang: false })] },
      { ten: 'Món dưỡng sinh', mac_dinh: LC('THH', 'Tàu hũ Gừng'), doi: [] }],
    mua_kem: ['NEC'], cong_giam_hang: true, tich_diem: true, cho_voucher: true, kenh: 'ca_hai', han_tu: null, han_den: '2026-12-31', het_hang: false, gia_hang: [{ hang_id: 1, gia: 52250 }, { hang_id: 2, gia: 49500 }] },
  { ma: 'cb_sang', ten: 'Combo Tỉnh Táo Buổi Sáng', loai: 'combo', anh: null, mo_ta: 'Bán buổi sáng.', gia: 60000, gia_le: null,
    o: [{ ten: 'Cà phê', mac_dinh: LC('CFM', 'Cà phê Muối'), doi: [] }, { ten: 'Ăn nhẹ', mac_dinh: LC('AN9', 'Bánh Gừng'), doi: [LC('THH', 'Tàu hũ Gừng', { chenh: 3000 })] }],
    mua_kem: [], cong_giam_hang: false, tich_diem: false, cho_voucher: false, kenh: 'app', han_tu: null, han_den: null, het_hang: false, gia_hang: [] },
  { ma: 'cb_het', ten: 'Combo Cả Nhà', loai: 'combo', anh: null, mo_ta: '', gia: 99000, gia_le: 120000,
    o: [{ ten: 'Trà', mac_dinh: LC('TLB', 'Trà Lục Bảo'), doi: [] }, { ten: 'Trà', mac_dinh: LC('TPN', 'Trà Phổ Nhĩ Táo Đỏ'), doi: [] }, { ten: 'Ăn vặt', mac_dinh: LC('THH', 'Tàu hũ Gừng'), doi: [] }],
    mua_kem: [], cong_giam_hang: true, tich_diem: true, cho_voucher: true, kenh: 'app', han_tu: null, han_den: null, het_hang: true, gia_hang: [] },
];

/** Tạo một POS giả mới (mỗi lần chạy / mỗi ca một bản — không dùng chung trạng thái). */
function taoPos() {
  const P = {
    tinh: { dotCo: false, coAn: '', gv: '', dong: false, hetHang: '', loi500: false, cham: 0, hetPhien: false, tat404: false, thongBao: false, anhV43: false, v42: false, soDiaChi: false, hopTin: false, banBatBuoc: 0, cauDongY: null, sanSale: false, coUuDai: false, gvSap: null, heSo: null, diemDuKien: null }, // soDiaChi: v48 sổ địa chỉ (KH-SO-DIA-CHI) — bật thì /toi có dia_chi_ds + 3 cửa ghi
    tin: [], tinChung: [], cham: [], thietBi: [], // KH-THONG-BAO
    maSanSale: tr(MA_SAN_SALE), // KH-SAN-SALE (v53): trả khi tinh.sanSale = true
    menu: menuGoc(), luc: 0, goi: [], ngoaiHopDong: [], token: new Map(), vuaMa: new Set(), maGui: new Map(), baoPhi: new Map(), soDon: 0,
    khach: new Map(),
    nd: { ban: [], dangChay: 0, nhap: new Map(), anh: new Map(), ve: new Map() },
  };
  const themKhach = (k) => P.khach.set(k.sdt, { ngay_tao: '2026-11-20T09:00:00', xung_ho: 'chi', dia_chi: null, ngay_sinh: null, email: null, gioi_tinh: null, hang: null, so_du_vi: 0, qua_chao_mung: null,
    mk: null, pin: null, diem: 0, lsDiem: [], vc: [], don: [], lsVi: [], gift: [], gioi_thieu: { ma: null, da_moi: 0, da_thuong_thang: 0, tran_thang: 5, bat: false }, ...k });
  themKhach({ sdt: '0909123456', ten: 'Linh', mk: 'matkhau1', pin: '1357', so_du_vi: 50000, qua_chao_mung: { so_tien: 20000, het_han: '2026-12-20T23:59:59' }, diem: 120,
    lsDiem: [{ type: 'earn', points: 120, reason: 'Đơn HD0012', created_at: '2026-12-01T10:00:00' }], vc: [VC('VC20K', 'Giảm 20.000đ cho đơn từ 0đ · HSD 31/12/2026')],
    gioi_thieu: { ma: 'LINH2026', da_moi: 2, da_thuong_thang: 1, tran_thang: 5, bat: true },
    lsVi: [{ ngay: '2026-12-01T10:00:00', loai: 'nap', so_tien: 30000, thuong: 0, ma_don: null, ghi_chu: 'Nạp tại quầy' }, { ngay: '2026-11-20T09:00:00', loai: 'qua_chao_mung', so_tien: 20000, thuong: 0, ma_don: null, ghi_chu: 'Quà chào mừng' }] });
  themKhach({ sdt: '0912000111', ten: 'Nam', xung_ho: 'anh', mk: 'matkhau2', pin: '2468', so_du_vi: 0, diem: 10 });
  P.themKhach = themKhach;
  const gio = () => { const m = 31 + (P.luc++ % 28); return `2026-12-09T10:${String(m).padStart(2, '0')}:00`; };
  const ok = (o = {}) => ({ st: 200, o: { success: true, ...o } });
  const loi = (st, code, them = {}) => ({ st, o: { error: `Lời POS giả: ${code}`, code, ...them } });
  const raKhach = (k, them = {}) => ({ sdt: k.sdt, ten: k.ten, ngay_tao: k.ngay_tao, xung_ho: k.xung_ho, dia_chi: k.dia_chi, ngay_sinh: k.ngay_sinh, email: k.email, gioi_tinh: k.gioi_tinh, ...them });
  // Sổ địa chỉ v48 (KH-SO-DIA-CHI): k.so = [{ id, ten, chu, phuong, ma_vi_tri, ghi_chu, mac_dinh }]; mặc định đứng đầu, rồi theo id (thứ tự tạo).
  P.soId = 0;
  const ghepSo = (d) => [d.ma_vi_tri, d.chu, d.phuong, 'Hà Nội'].filter(Boolean).join(', ');
  const raSo = (k) => [...(k.so || [])].sort((a, b) => (b.mac_dinh - a.mac_dinh) || (a.id - b.id)).map((d) => ({ id: d.id, ten: d.ten, dia_chi: ghepSo(d), chu: d.chu, phuong: d.phuong, ma_vi_tri: d.ma_vi_tri, ghi_chu: d.ghi_chu, mac_dinh: d.mac_dinh }));
  const xongSo = (k) => { const ds = raSo(k); k.dia_chi = ds.length ? ds[0].dia_chi : null; return ok({ dia_chi_ds: ds, dia_chi: k.dia_chi }); };
  const kiemSo = (d) => {
    if (!d.ten || String(d.ten).trim().length < 1 || String(d.ten).trim().length > 30) return 'TEN_DIA_CHI_SAI';
    if (d.ma_vi_tri && !/^[23456789CFGHJMPQRVWX]{8}\+[23456789CFGHJMPQRVWX]{2,3}$/.test(d.ma_vi_tri)) return 'MA_VI_TRI_SAI';
    if (!d.ma_vi_tri && String(d.chu || '').trim().length < 5) return 'DIA_CHI_CAN_CHU';
    if (d.ghi_chu && d.ghi_chu.length > 200) return 'GHI_CHU_QUA_DAI';
    return '';
  };
  P.themSo = (sdt, d) => { const k = P.khach.get(sdt); k.so = k.so || []; const md = !k.so.length || d.mac_dinh === true; if (md) k.so.forEach((x) => { x.mac_dinh = false; });
    k.so.push({ id: ++P.soId, ten: d.ten, chu: d.chu || null, phuong: d.phuong || null, ma_vi_tri: d.ma_vi_tri || null, ghi_chu: d.ghi_chu || null, mac_dinh: md }); k.dia_chi = raSo(k)[0].dia_chi; return P.soId; };
  const capToken = (sdt, vuaMa) => { const t = `tk-${sdt}-${crypto.randomBytes(4).toString('hex')}`; P.token.set(t, sdt); if (vuaMa) P.vuaMa.add(t); return t; };
  P.capToken = capToken;
  const menuDung = () => (P.tinh.dotCo ? menuDotCo(P.menu, P.tinh.coAn, P.tinh.gv, P.tinh.coUuDai) : P.menu); // KH-DOT-CO: menu POS đang bán (cùng nguồn cho /menu, báo giá, đơn)
  P.menuDung = menuDung;
  const monMenu = (ma) => menuDung().data.find((m) => m.ma === ma);
  const gioHd = () => ({ success: true, bay_gio: BAY_GIO, dang_mo: !P.tinh.dong, nhan_don: !P.tinh.dong, hom_nay: P.tinh.dong ? null : { mo: '07:00', dong: '22:00' },
    mo_lai_luc: P.tinh.dong ? '2026-12-10T07:00:00' : null, thong_bao: P.tinh.dong ? 'Quán đang nghỉ, mở lại 07:00 ngày mai' : '',
    lich_tuan: [2, 3, 4, 5, 6, 7, 8].map((thu) => ({ thu, mo: '07:00', dong: '22:00', nghi: false })), ngay_nghi: [], bao_nghi: '' });

  // ---- báo giá: cùng một hàm cho /gio/bao-gia và POST /don (máy chủ tự tính, không đọc số App gửi) ----
  function tinhGia(k, than) {
    if (!than || !Array.isArray(than.mon) || !than.mon.length) return loi(400, 'YEU_CAU_KHONG_HOP_LE');
    const dong = [], giam = [], dotTien = {}; let tam = 0, coDoUong = false, coThe = false, coNap = false, coGift = false; const coCombo = [];
    for (const d of than.mon) {
      if (d.loai === 'the') {
        const h = HANG.find((x) => x.id === d.hang_id); const g = h && h.goi.find((x) => x.so_thang === d.so_thang);
        if (!h) return loi(400, 'DON_KHONG_HOP_LE'); if (h.chi_cap) return loi(400, 'HANG_CHI_CAP'); if (!g) return loi(400, 'GOI_HANG_KHONG_BAN');
        coThe = true; dong.push({ loai: 'the', hang_id: h.id, so_thang: g.so_thang, ma: null, so_luong: 1, don_gia: g.gia, thanh_tien: g.gia }); tam += g.gia; continue;
      }
      if (d.loai === 'nap') { const g = GOI_NAP.find((x) => x.ma === d.ma_goi); if (!g) return loi(400, 'GOI_NAP_KHONG_CO'); coNap = true; dong.push({ loai: 'nap', ma_goi: g.ma, ma: null, so_luong: 1, don_gia: g.tra, thanh_tien: g.tra }); tam += g.tra; continue; }
      if (d.loai === 'gift') { const g = MENH_GIA.find((x) => x.ma === d.ma_menh_gia); if (!g) return loi(400, 'GIFT_KHONG_BAN'); coGift = true; const sl = d.so_luong || 1; dong.push({ loai: 'gift', ma_menh_gia: g.ma, ma: null, so_luong: sl, don_gia: g.khach_tra, thanh_tien: g.khach_tra * sl }); tam += g.khach_tra * sl; continue; }
      if (d.chon !== undefined && Array.isArray(P.tinh.combo)) { // v74: dòng combo — đúng khoá hợp đồng, đủ mọi ô, máy chủ tự tính
        const KHOA = ['ma', 'so_luong', 'ghi_chu', 'chon'], KHOA_O = ['o', 'ma', 'co', 'topping'];
        if (Object.keys(d).some((x) => !KHOA.includes(x)) || !Array.isArray(d.chon) || d.chon.some((x) => !x || Object.keys(x).some((y) => !KHOA_O.includes(y)))) return loi(400, 'YEU_CAU_KHONG_HOP_LE');
        const c = P.tinh.combo.find((x) => x.ma === d.ma); if (!c) return loi(400, 'COMBO_KHONG_HOP_LE'); if (c.het_hang) return loi(400, 'COMBO_MON_NGUNG');
        if (d.chon.length !== c.o.length || new Set(d.chon.map((x) => x.o)).size !== c.o.length || d.chon.some((x) => !c.o[x.o])) return loi(400, 'COMBO_THIEU_O');
        let mot = c.gia; const thanh_phan = [];
        for (const x of [...d.chon].sort((a, b) => a.o - b.o)) {
          const o = c.o[x.o], lc = [{ ...o.mac_dinh, chenh: 0 }, ...o.doi].find((y) => y.ma === x.ma && (y.co || null) === (x.co || null));
          if (!lc) return loi(400, 'COMBO_MON_KHONG_DOI'); if (lc.con_hang === false || P.tinh.hetHang === x.ma) return loi(400, 'HET_HANG', { ma: x.ma });
          mot += lc.chenh; const m2 = monMenu(x.ma), tops = [];
          for (const t of x.topping || []) { const tm = m2 && m2.topping.find((y) => y.ma === t.ma); if (!tm) return loi(400, 'TOPPING_KHONG_CHO_MON'); mot += tm.gia * t.so_phan; tops.push({ ma: tm.ma, ten: tm.ten, so_phan: t.so_phan, don_gia: tm.gia, thanh_tien: tm.gia * t.so_phan * d.so_luong }); }
          thanh_phan.push({ ma: lc.ma, ten: lc.ten, co: lc.co, co_ten: lc.co === 'lon' ? 'L' : null, chenh: lc.chenh, topping: tops });
        }
        coDoUong = true; coCombo.push(c); dong.push({ ma: c.ma, ten: c.ten, co: null, so_luong: d.so_luong, don_gia: mot, thanh_tien: mot * d.so_luong, ghi_chu: d.ghi_chu || null, tich_diem: c.tich_diem, thanh_phan }); tam += mot * d.so_luong; continue;
      }
      const m = monMenu(d.ma);
      if (!m) return loi(400, 'MON_KHONG_BAN', { ma: d.ma });
      if (!Number.isInteger(d.so_luong) || d.so_luong < 1 || d.so_luong > 99) return loi(400, 'YEU_CAU_KHONG_HOP_LE');
      if (m.con_hang === false || P.tinh.hetHang === m.ma) return loi(400, 'HET_HANG', { ma: m.ma });
      coDoUong = true;
      // v55 (chỉ khi dotCo): `co` = mã cỡ; sai kiểu → YEU_CAU_KHONG_HOP_LE; cỡ lạ / đã ẩn / món một cỡ → CO_KHONG_BAN. Không dotCo → bỏ qua như POS cũ.
      let coDong = null, giaLy = m.gia;
      if (P.tinh.dotCo) {
        if (d.co !== undefined && d.co !== null && (typeof d.co !== 'string' || d.co.length > 20)) return loi(400, 'YEU_CAU_KHONG_HOP_LE');
        const c = d.co ? (m.co || []).find((x) => x.ma === d.co) : null;
        if (d.co && !c) return loi(400, 'CO_KHONG_BAN'); // hợp đồng v55: không kèm trường nào khác
        coDong = c ? c.ma : m.co ? 'thuong' : null; if (c) giaLy = c.gia;
        if (m.dot) { const g = Math.round(giaLy * m.dot.pt / 100) * d.so_luong; dotTien[m.dot.ten] = (dotTien[m.dot.ten] || 0) + g; }
      }
      const tops = [];
      for (const t of d.topping || []) {
        const tm = m.topping.find((x) => x.ma === t.ma);
        if (!tm) return loi(400, 'TOPPING_KHONG_CHO_MON');
        if (!Number.isInteger(t.so_phan) || t.so_phan < 1 || t.so_phan > P.menu.topping_toi_da_phan) return loi(400, 'TOPPING_SO_PHAN');
        if (tm.con_hang === false) return loi(400, 'HET_HANG', { ma: tm.ma });
        tops.push({ ma: tm.ma, ten: tm.ten, so_phan: t.so_phan, don_gia: tm.gia, thanh_tien: tm.gia * t.so_phan * d.so_luong }); tam += tm.gia * t.so_phan * d.so_luong;
        if (P.tinh.dotCo && tm.dot) dotTien[tm.dot.ten] = (dotTien[tm.dot.ten] || 0) + Math.round(tm.gia * tm.dot.pt / 100) * t.so_phan * d.so_luong;
      }
      dong.push({ ma: m.ma, ...(P.tinh.dotCo ? { co: coDong } : {}), so_luong: d.so_luong, don_gia: giaLy, thanh_tien: giaLy * d.so_luong, ...(tops.length ? { topping: tops } : {}) }); tam += giaLy * d.so_luong;
    }
    if ((coNap || coGift) && than.mon.length > 1) return loi(400, coNap ? 'NAP_KHONG_GOP' : 'GIFT_KHONG_GOP');
    if (coDoUong && P.tinh.dong) return loi(400, 'NGOAI_GIO');
    const tienMon = dong.filter((x) => !x.loai).reduce((s, x) => s + x.thanh_tien + (x.topping || []).reduce((a, t) => a + t.thanh_tien, 0), 0);
    const tongDot = Object.values(dotTien).reduce((a, b) => a + b, 0);
    Object.entries(dotTien).forEach(([ten, so_tien]) => giam.push({ loai: 'dot', so_tien, ten })); // v54: mỗi đợt một dòng, đứng ĐẦU
    if (P.tinh.gvSap && P.tinh.gvSap.dang) { // KH-HD64: Giờ vàng đang chạy (gvSap) → dòng giảm `gio_vang` = Σ (giá gốc − giá Giờ vàng cỡ Thường) × số lượng (đủ cho thử; POS thật tính bằng hàm của quầy)
      const gvTien = dong.reduce((t, d) => { const m = P.tinh.gvSap.mon[d.ma]; return t + (m && !d.loai && (!d.co || d.co === 'thuong') ? Math.max(0, d.don_gia - m.gia) * d.so_luong : 0); }, 0);
      if (gvTien) giam.push({ loai: 'gio_vang', so_tien: gvTien });
    }
    if (k.hang && tienMon) giam.push({ loai: 'hang', so_tien: Math.round((tienMon - tongDot) * k.hang.phan_tram / 100) });
    let ma_giam_loi = null;
    const vcOMa = P.tinh.vcXet && than.ma_giam && tienMon ? k.vc.find((x) => x.code === String(than.ma_giam).toUpperCase() && x.status === 'available' && !x.kieu.startsWith('ship') && x.discount_value) : null; // v51 giả: khách gõ mã VOUCHER vào ô mã (đi bằng ma_giam)
    if (vcOMa) giam.push({ loai: 'ma_giam', so_tien: vcOMa.discount_value, ma: vcOMa.code });
    else if (than.ma_giam && coCombo.length && String(than.ma_giam).toUpperCase() === 'GIAM10') ma_giam_loi = { code: 'COMBO_CHI_VOUCHER_TIEN', error: 'Đơn có combo chỉ dùng được mã giảm tiền' };
    else if (than.ma_giam) { if (String(than.ma_giam).toUpperCase() === 'GIAM10' && tienMon) giam.push({ loai: 'ma_giam', so_tien: Math.round(tienMon / 10), ma: 'GIAM10' }); else ma_giam_loi = { code: tienMon ? 'MA_KHONG_TON_TAI' : 'MA_KHONG_AP_MON_THUONG', error: tienMon ? 'Mã không tồn tại' : 'Mã không áp cho thẻ / nạp' }; }
    const voucher_loi = [];
    let vouchers_xet;
    if (!P.tinh.vcXet) for (const c of than.vouchers || []) { const v = k.vc.find((x) => x.code === c && x.status === 'available'); if (!v) voucher_loi.push({ ma: c, code: 'VOUCHER_KHONG_TON_TAI', error: 'Voucher không có trong ví' }); else if (!tienMon) voucher_loi.push({ ma: c, code: 'MA_KHONG_AP_MON_THUONG', error: 'Voucher không áp cho thẻ / nạp' }); else giam.push({ loai: 'voucher', so_tien: 20000, ma: c }); }
    else { // v51 (VOUCHER-3, bật bằng P.tinh.vcXet): xét MỌI voucher ví theo giỏ này; voucher 0đ không tính (VOUCHER_KHONG_GIAM); tối đa 3 / đơn
      const TOI_DA = 3, giao = than.cach_nhan === 'giao', daDung = [];
      const lyDo = (v) => {
        const ship = v.kieu === 'ship_tien' || v.kieu === 'ship_phan_tram';
        if (ship && !giao) return ['VOUCHER_SHIP_CAN_GIAO', 'Voucher giao hàng chỉ dùng cho đơn giao'];
        if (!ship && !tienMon) return ['MA_KHONG_AP_MON_THUONG', 'Voucher không áp cho thẻ / nạp']; // hợp đồng: giỏ thẻ / nạp / gift → MA_KHONG_AP_MON_THUONG
        if (v.min_order > tienMon) return ['VOUCHER_CHUA_DU_DON', `Đơn chưa đủ tối thiểu ${v.min_order.toLocaleString('vi-VN')}đ (tính trên món thường)`];
        if (!v.discount_value) return ['VOUCHER_KHONG_GIAM', 'Không giảm được trên đơn này (0đ)'];
        return null;
      };
      for (const c of than.vouchers || []) {
        const v = k.vc.find((x) => x.code === c && x.status === 'available');
        const l = !v ? ['VOUCHER_KHONG_TON_TAI', 'Voucher không có trong ví'] : lyDo(v) || (daDung.length >= TOI_DA ? ['VUOT_SO_VOUCHER', `Mỗi đơn dùng tối đa ${TOI_DA} voucher`] : null);
        if (l) voucher_loi.push({ ma: c, code: l[0], error: l[0] === 'VOUCHER_KHONG_GIAM' ? `Voucher ${c}: ${l[1]}` : l[1] });
        else { daDung.push(c); giam.push({ loai: v.kieu.startsWith('ship') ? 'voucher_ship' : 'voucher', so_tien: v.discount_value, ma: c }); }
      }
      const tren = (c) => (than.vouchers || []).includes(c);
      vouchers_xet = [...k.vc.filter((v) => v.status === 'available').map((v) => {
        if (daDung.includes(v.code)) return { ma: v.code, dung_duoc: true, ly_do: null };
        const l = tren(v.code) ? voucher_loi.find((x) => x.ma === v.code) : null;
        const ly = l ? (l.code === 'VOUCHER_KHONG_GIAM' ? 'Không giảm được trên đơn này (0đ)' : l.error) : (lyDo(v) || [0, daDung.length >= TOI_DA ? `Mỗi đơn dùng tối đa ${TOI_DA} voucher` : null])[1];
        return { ma: v.code, dung_duoc: !ly, ly_do: ly && !P.tinh.vcXetKhongLy ? ly : null }; // vcXetKhongLy: POS không gửi ly_do (App dùng lời voucher_loi)
      }), ...voucher_loi.filter((l) => !k.vc.some((v) => v.code === l.ma && v.status === 'available')).map((l) => ({ ma: l.ma, dung_duoc: false, ly_do: l.error }))];
    }
    let phi_giao = 0, bp = null;
    if (than.cach_nhan === 'giao') {
      bp = than.giao && P.baoPhi.get(than.giao.ma_bao_phi);
      if (!bp || bp.sdt !== k.sdt) return loi(400, 'BAO_PHI_KHONG_HOP_LE');
      if (!than.giao.ten || !/^0\d{8,10}$/.test(than.giao.sdt || '')) return loi(400, 'GIAO_THIEU_NGUOI_NHAN');
      phi_giao = bp.phi; giam.push({ loai: 'ma_ahamove', so_tien: 10000 });
    } else if (than.cach_nhan !== 'tai_quan') return loi(400, 'YEU_CAU_KHONG_HOP_LE');
    const tongGiam = Math.min(giam.reduce((s, x) => s + x.so_tien, 0), tienMon + (phi_giao ? 10000 : 0));
    const tong = tam - tongGiam + phi_giao;
    const qua = k.qua_chao_mung && !coThe && !coNap && !coGift ? Math.min(k.qua_chao_mung.so_tien, Math.min(k.so_du_vi, tong)) : 0;
    return { st: 200, o: { success: true, dong, tam_tinh: tam, giam, phi_giao, tong, ma_giam_loi, voucher_loi, qua_chao_mung_dung_duoc: qua, ...(vouchers_xet ? { vouchers_xet } : {}) }, coThe, coNap, coGift, bp };
  }
  const raDonDs = (d) => { const { mon, hoa_don, tra_qua_chao_mung, than, ...r } = d; return r; };
  function taoDon(k, than, bg) {
    P.soDon++;
    const ma = `A${1000 + P.soDon}`, so_hd = `APP${String(15 + P.soDon).padStart(4, '0')}`;
    const tong = bg.o.tong;
    let giu_vi = 0, con_lai = tong, tien_trinh = 'cho_tra', tra = [], qua = 0;
    if (than.cach_tra === 'vi') { giu_vi = tong; con_lai = 0; tien_trinh = 'da_tra'; qua = bg.o.qua_chao_mung_dung_duoc; k.so_du_vi -= tong; tra = [{ cach: 'tai_khoan', so_tien: tong }]; }
    if (than.cach_tra === 'vi_qr') { giu_vi = k.so_du_vi; con_lai = tong - giu_vi; k.so_du_vi = 0; }
    const tenCo = (x) => { const m = monMenu(x.ma), c = x.co && x.co !== 'thuong' && m && (m.co || []).find((y) => y.ma === x.co); return c ? `${m.ten} (${c.ten_ngan})` : m.ten; }; // v55: "Trà Sen (L)"
    const ten = (x) => (x.loai === 'the' ? `🎟️ Thẻ hội viên ${HANG.find((h) => h.id === x.hang_id).ten} · ${x.so_thang} tháng` : x.loai === 'nap' ? `💳 ${GOI_NAP.find((g) => g.ma === x.ma_goi).ten}` : x.loai === 'gift' ? `🎁 ${MENH_GIA.find((g) => g.ma === x.ma_menh_gia).ten}` : tenCo(x));
    const mon = bg.o.dong.map((x) => x.thanh_phan ? x : ({ ma: x.ma, ten: ten(x), so_luong: x.so_luong, don_gia: x.don_gia, thanh_tien: x.thanh_tien, ghi_chu: ((than.mon.find((y) => y.ma && y.ma === x.ma) || {}).ghi_chu) || null, ...(x.loai ? { loai: x.loai } : {}), ...(x.topping ? { topping: x.topping } : {}), ...(P.tinh.coUuDai ? { co: x.co || null } : {}) })); // v56: mon[].co
    const giao = than.cach_nhan === 'giao' ? { trang_thai: tien_trinh === 'da_tra' ? 'cho_quan_nhan' : 'cho_tra', dia_chi: bg.bp.dia_chi, phi: bg.o.phi_giao, tai_xe: null, cap_nhat_luc: gio() } : null;
    const d = { ma, so_hd, ngay: gio(), tong, da_tra: tien_trinh === 'da_tra' ? tong : 0, trang_thai: tien_trinh === 'da_tra' ? 'completed' : null, thanh_toan: tien_trinh === 'da_tra' ? 'paid' : null, tien_trinh,
      qr: tien_trinh === 'cho_tra' ? { chuoi: `00020101021238570010A00000072701270006970422011300000012345670208QRIBFTTA53037045405${con_lai}5802VN62150811TQDDEC09${so_hd}6304ABCD`, het_han: '2026-12-09T10:59:00' } : null,
      tien_ve_cho_doi_soat: false, tien_ve_da_cong_vi: 0, thong_bao_tien_ve: null, hoan_vao_tai_khoan: null, ly_do_huy: null, cach_tra: than.cach_tra, giu_vi, con_lai, kenh: 'app',
      cach_nhan: than.cach_nhan, tra, so_mon: mon.reduce((s, x) => s + x.so_luong, 0), mon_dau: mon[0].ten, giam: bg.o.giam.reduce((s, x) => s + x.so_tien, 0), giao, mon, hoa_don: [], tra_qua_chao_mung: qua, than };
    if (Array.isArray(P.tinh.combo) && P.tinh.comboTo) { // v74: tờ gom combo như bill giấy (dongHoaDon của quầy)
      const D = (trai, phai = '', them = {}) => ({ loai: 'mon', trai, phai, dam: false, gach: '', ghi_chu: '', ...them });
      const top = (a) => a.map((q) => D(`+ ${q.ten} x${q.so_phan}`, tienVn(q.thanh_tien)));
      d.hoa_don = [...mon.flatMap((x) => (x.thanh_phan ? [D(`${x.so_luong} x ${x.ten}`, tienVn(x.thanh_tien - x.thanh_phan.flatMap((y) => y.topping).reduce((s, q) => s + q.thanh_tien, 0)), { ghi_chu: x.ghi_chu || '' }), ...(x.tich_diem ? [] : [D('không tích điểm')]),
        ...x.thanh_phan.flatMap((y) => [D(`· ${y.ten}${y.chenh ? ` (+${tienVn(y.chenh)})` : ''}`), ...top(y.topping)])] : [D(`${x.so_luong} x ${x.ten}`, tienVn(x.thanh_tien)), ...top(x.topping || [])])),
      { loai: 'tong', trai: 'Tổng cộng', phai: tienVn(tong), dam: true, gach: '', ghi_chu: '' }];
    }
    if (P.tinh.dotCo) { // v54: tờ hoá đơn có dòng "Ưu đãi <đợt>" ngay sau dòng giá gốc
      d.hoa_don = [...mon.map((x) => ({ loai: 'mon', trai: `${x.ten} ×${x.so_luong}`, phai: tienVn(x.thanh_tien), dam: false, gach: '', ghi_chu: '' })),
        { loai: 'gia_goc', trai: 'Tiền hàng', phai: tienVn(bg.o.tam_tinh), dam: false, gach: '', ghi_chu: '' },
        ...bg.o.giam.filter((x) => x.loai === 'dot').map((x) => ({ loai: 'uu_dai_dot', trai: `Ưu đãi ${x.ten}`, phai: `−${tienVn(x.so_tien)}`, dam: false, gach: '', ghi_chu: '' })),
        { loai: 'tong', trai: 'Tổng cộng', phai: tienVn(tong), dam: true, gach: '', ghi_chu: '' }];
    }
    if (bg.bp) bg.bp.daDung = true;
    for (const c of than.vouchers || []) { const v = k.vc.find((x) => x.code === c); if (v) v.status = 'used'; }
    k.don.unshift(d);
    return d;
  }
  /** Mô phỏng tiền QR về đủ cho đơn `ma` (của khách sdt). */
  P.traTien = (sdt, ma) => {
    const k = P.khach.get(sdt); const d = k && k.don.find((x) => x.ma === ma); if (!d || d.tien_trinh !== 'cho_tra') return false;
    const chiNap = d.mon.every((x) => x.loai === 'nap'), chiThe = d.mon.every((x) => x.loai === 'the' || x.loai === 'gift');
    d.tien_trinh = chiNap || chiThe ? 'xong' : 'da_tra'; d.da_tra = d.tong; d.qr = null; d.trang_thai = 'completed'; d.thanh_toan = 'paid';
    d.tra = [...(d.giu_vi ? [{ cach: 'tai_khoan', so_tien: d.giu_vi }] : []), { cach: 'chuyen_khoan', so_tien: d.con_lai }];
    if (d.giao) d.giao.trang_thai = 'cho_quan_nhan';
    for (const x of d.mon) {
      if (x.loai === 'nap') { const g = GOI_NAP.find((q) => q.ten && x.ten.includes(q.ten)); k.so_du_vi += g ? g.vao : 0; k.lsVi.unshift({ ngay: gio(), loai: 'nap', so_tien: g ? g.vao : 0, thuong: g ? g.vao - g.tra : 0, ma_don: d.ma, ghi_chu: 'Nạp trên App' }); }
      if (x.loai === 'the') { const h = HANG.find((q) => x.ten.includes(q.ten)); k.hang = { id: h.id, ten: h.ten, phan_tram: h.phan_tram, phan_tram_nhom_dac_biet: h.phan_tram_nhom_dac_biet, het_han: '2027-12-09T23:59:59' }; }
      if (x.loai === 'gift') k.gift.unshift({ ma_the: 'GIFT-' + crypto.randomBytes(2).toString('hex').toUpperCase() + '-' + d.ma, menh_gia: 100000, mua_luc: gio(), trang_thai: 'chua_nhap', het_han_nhap: '2027-12-09T10:31:00' });
    }
    return true;
  };

  // ---- v43 (hẹn ANH-APP-1): POS cũ bỏ trường mới; anhV43 điền ảnh. Chỉ sửa BẢN SAO trả ra (tr), không sửa hằng. ----
  function v43(key, x) {
    const o = x && x.o, ds = o && Array.isArray(o.data) ? o.data : [];
    if (!o || x.st !== 200 || !['GET /menu', 'GET /hang', 'GET /goi-nap', 'GET /qua'].includes(key)) return x;
    if (P.tinh.v42) { delete o.nhom_ds; delete o.o_co_dinh; if (key !== 'GET /menu') ds.forEach((d) => { delete d.anh; }); return x; }
    if (!P.tinh.anhV43) return x;
    const a = (t) => (t ? ANH_POS(t) : null);
    if (key === 'GET /menu') { (o.nhom_ds || []).forEach((n) => { n.anh = a(ANH_V43.nhom[n.ma]); }); o.o_co_dinh = { tat_ca: a(ANH_V43.o.tat_ca), nap: a(ANH_V43.o.nap), the: a(ANH_V43.o.the) }; }
    const bang = { 'GET /hang': [ANH_V43.hang, 'id'], 'GET /goi-nap': [ANH_V43.goi, 'ma'], 'GET /qua': [ANH_V43.qua, 'id'] }[key];
    if (bang) ds.forEach((d) => { d.anh = a(bang[0][d[bang[1]]]); });
    return x;
  }
  P.tepAnh = (duong) => { const m = /^\/api\/pos\/anh-app\/([\w-]+)\/v1$/.exec(duong); return !m ? null : TEP_ANH_MAU[m[1]] ? path.join(__dirname, 'anh_mau', TEP_ANH_MAU[m[1]]) : TEP_ANH[m[1]] ? path.join(GOC, 'public', 'anh', TEP_ANH[m[1]]) : null; };

  // ---- /api/kh ----
  function traLoiKh(pt, duong, tv, than, auth) {
    const key = `${pt} ${duong}`;
    return v43(key, traLoiKhGoc(pt, duong, tv, than, auth));
  }
  function traLoiKhGoc(pt, duong, tv, than, auth) {
    P.goi.push({ pt, duong, tv: String(tv), than, auth });
    if (P.tinh.loi500) return loi(500, 'LOI_MAY_CHU');
    const tok = (auth || '').replace(/^Bearer /, '');
    const k = P.khach.get(P.token.get(tok));
    const can = () => (P.tinh.hetPhien || !k ? loi(401, 'KH_TOKEN_SAI') : null);
    const tat = () => (P.tinh.tat404 ? loi(404, 'KHONG_TIM_THAY') : null);
    const key = `${pt} ${duong.replace(/^\/don\/[^/]+\/huy$/, '/don/:ma/huy').replace(/^\/don\/[^/]+$/, '/don/:ma').replace(/^\/qua\/[^/]+\/doi$/, '/qua/:id/doi').replace(/^\/thiet-bi\/(?!khoa-web$)[^/]+$/, '/thiet-bi/:id').replace(/^\/toi\/dia-chi\/[^/]+$/, '/toi/dia-chi/:id').replace(/^\/thong-bao\/[^/]+\/cham$/, '/thong-bao/:id/cham').replace(/^\/passkey\/\d+$/, '/passkey/:id')}`;
    switch (key) {
      case 'GET /gio-hoat-dong': return { st: 200, o: gioHd() };
      case 'GET /quan': return P.tinh.v42 ? loi(404, 'KHONG_TIM_THAY') : ok(P.tinh.anhV43 ? tr(QUAN) : { ...tr(QUAN), dia_chi: null, dien_thoai: null }); // v43 hẹn (ANH-APP-1), không token
      case 'GET /gio-vang': if (P.tinh.gvSap) { const g = P.tinh.gvSap, gm = Object.entries(g.mon).map(([ma, x]) => ({ ma, pt: x.pt, gia: x.gia }));
        return ok({ dang_chay: !!g.dang, bat_dau: g.bat_dau, ket_thuc: g.ket_thuc, phan_tram: Math.max(0, ...gm.map((x) => x.pt)), mon: g.monTich || Object.keys(g.mon), gia_mon: gm }); }
        return P.tinh.gv ? ok({ dang_chay: true, bat_dau: '10:00', ket_thuc: '12:00', phan_tram: 30, mon: [P.tinh.gv] }) : ok({ dang_chay: false, bat_dau: null, ket_thuc: null, phan_tram: 0, mon: [] });
      case 'GET /hang': return ok({ data: tr(HANG) });
      case 'GET /chuong-trinh': return ok({ data: [{ ma: 'SN', ten: 'Mừng sinh nhật', mo_ta: 'Giảm 20% trong tháng sinh nhật — áp dụng tại quán', loai: 'sinh_nhat', dang_bat: true }] });
      case 'GET /quang-cao': return ok({ bay_gio: BAY_GIO, data: [...(P.tinh.gvSap && P.tinh.gvSap.dang ? [{ id: 'gio_vang', chu_dai: P.tinh.gvSap.chuDai || '⏰ Giờ vàng: tới −50% đến 12:00', tieu_de: '', phu: '', chu_nut: '', dich: 'menu', ma_mon: null, tu_gio: null, den_gio: P.tinh.gvSap.ket_thuc, uu_tien: 0 }] : []), { id: 1, chu_dai: '🎉 Khai trương — giảm 20%', tieu_de: 'Mừng khai trương', phu: 'Giảm 20% mọi món hôm nay', chu_nut: 'Xem menu', dich: 'menu', ma_mon: null, tu_gio: null, den_gio: null, uu_tien: 1 }] });
      case 'GET /goi-nap': return ok({ data: tr(GOI_NAP) });
      case 'GET /gift-card': return tat() || ok({ menh_gia: tr(MENH_GIA) });
      case 'GET /giao/cai-dat': return tat() || ok({ mo: true, dang_nhan: !P.tinh.dong, gio_nhan: '08:00–21:00', km_toi_da: 10, goi_y: true, chu_khong_hoan: 'Giao không thành công do người nhận (không nghe máy, sai địa chỉ) thì quán không hoàn tiền.' });
      case 'GET /menu': {
        if (auth && !k) return loi(401, 'KH_TOKEN_SAI');
        const m = tr(menuDung()); if (P.tinh.hetHang) m.data.forEach((x) => { if (x.ma === P.tinh.hetHang) x.con_hang = false; });
        if (Array.isArray(P.tinh.combo)) m.combo = tr(P.tinh.combo);
        if (P.tinh.gvSap) { const g = P.tinh.gvSap; m.data.forEach((x) => { // v62: giá Giờ vàng báo trước (chưa chạy) / giá thật ở uu_dai (đang chạy)
          const muc = g.mon[x.ma], sap = (c) => (c && !g.dang ? { gia: c.gia, pt: c.pt, bat_dau: g.bat_dau } : null), uu = (c) => (c && g.dang ? { gia: c.gia, pt: c.pt, hang: [] } : null);
          x.uu_dai_gv_sap = (g.sapNull || []).includes(x.ma) ? null : sap(muc); // sapNull: món có mức (gia_mon) mà POS báo trước null — đợt đã rẻ hơn
          const dotThang = !!(muc && x.dot && x.gia_dot && muc.gia >= x.gia_dot); // luật chọn v54: món có đợt lấy Giờ vàng CHỈ khi Giờ vàng thấp hơn hẳn
          if (g.dang && muc && !dotThang) { x.uu_dai = uu(muc); if (!x.gia_dot) x.dot = null; } // Giờ vàng thắng đợt → giữ dot + gia_dot (ca giao nhau — soát KH-GV-TRONG-TAB)
          (x.co || []).forEach((c) => { const mc = c.ma === 'thuong' ? muc : muc && (muc.co || {})[c.ma]; c.uu_dai_gv_sap = sap(mc); if (g.dang && mc && !dotThang) c.uu_dai = uu(mc); else if (!('uu_dai' in c)) c.uu_dai = null; });
        }); }
        if (P.tinh.heSo) m.data.forEach((x) => { x.he_so_diem = P.tinh.heSo[x.ma] || 1; }); // v64 (v65: có thể lẻ, vd 1.5)
        if (P.tinh.nhanDot) m.data.forEach((x) => { x.nhan_diem_dot = P.tinh.nhanDot[x.ma] || null; }); // v65 DIEM-HESO-3: { <mã>: { he_so, den } }
        return ok(m);
      }
      case 'POST /dang-nhap/xin-ma': return /^0\d{9}$/.test((than && than.sdt) || '') ? ok({ lay_ma_tai_quay: false }) : loi(400, 'SDT_KHONG_HOP_LE');
      case 'POST /dang-nhap/xac-minh': {
        if (!than || !/^0\d{9}$/.test(than.sdt || '')) return loi(400, 'SDT_KHONG_HOP_LE');
        if (than.ma !== '123456') return loi(400, 'MA_SAI');
        let kh = P.khach.get(than.sdt);
        if (!kh) {
          if (!than.ten || !than.xung_ho) return loi(400, 'CAN_TEN');
          // v50: khách MỚI, SAU CAN_TEN — thiếu / nhỏ hơn bản bắt buộc → 403 CHUA_DONG_Y, chưa tạo khách (mã vẫn dùng được)
          if (P.tinh.banBatBuoc && !(Number.isInteger(than.dong_y_chinh_sach) && than.dong_y_chinh_sach >= P.tinh.banBatBuoc)) return { st: 403, o: { error: P.tinh.cauDongY || CAU_DONG_Y, code: 'CHUA_DONG_Y' } };
          themKhach({ sdt: than.sdt, ten: than.ten, xung_ho: than.xung_ho, dia_chi: than.dia_chi || null, ngay_tao: gio(), dong_y: Number.isInteger(than.dong_y_chinh_sach) ? than.dong_y_chinh_sach : null, qua_chao_mung: { so_tien: 30000, het_han: '2026-12-16T10:30:00' }, so_du_vi: 30000,
            vc: than.ma_gioi_thieu ? [VC('GT15', 'Voucher giới thiệu: giảm 15.000đ', 'tien', { nguon: 'gioi_thieu' })] : [] });
          kh = P.khach.get(than.sdt);
        }
        return ok({ token: capToken(kh.sdt, true), khach: raKhach(kh) });
      }
      // KH-THONG-BAO (v49): hai cửa KHÔNG token. Tắt → 404 như công tắc quán tắt; /cham: id dạng d… / không có → 404; nen_tang / tu lạ → 400.
      case 'GET /thong-bao/chung': return P.tinh.hopTin ? ok({ data: tr(P.tinChung) }) : loi(404, 'KHONG_TIM_THAY');
      case 'POST /thong-bao/:id/cham': {
        if (!P.tinh.hopTin) return loi(404, 'KHONG_TIM_THAY');
        const id = decodeURIComponent(duong.split('/')[2]);
        if (!than || !['ios', 'android', 'web'].includes(than.nen_tang) || (than.tu !== undefined && !['day', 'hop'].includes(than.tu))) return loi(400, 'YEU_CAU_KHONG_HOP_LE');
        if (/^d/.test(id) || ![...P.tin, ...P.tinChung].some((x) => x.id === id)) return loi(404, 'KHONG_TIM_THAY');
        P.cham.push({ id, ...than, auth: auth || '' }); return ok({});
      }
      case 'GET /ma-san-sale': return P.tinh.sanSale === 404 ? loi(404, 'KHONG_TIM_THAY') : ok({ data: P.tinh.sanSale ? tr(P.maSanSale) : [] }); // v53 KHÔNG token (trước nằm sau kiểm token — KH-SAN-SALE chuyển lên): mặc định quán chưa bật mã nào (KH-HD-55); KH-SAN-SALE: tinh.sanSale
      // v71 KH-FACEID-1: đủ cửa để App không vỡ — chữ ký thật thử với POS thật (kho POS viec/FACEID-1/thu_dau_cuoi.js)
      case 'POST /dang-nhap/passkey/bat-dau': return ok({ tuy_chon: { challenge: 'AAEC', rpId: 'tuquyduong.com', timeout: 300000, userVerification: 'required' } });
      case 'POST /dang-nhap/passkey/xong': return loi(400, 'PASSKEY_KHONG_CON');
      case 'POST /dang-nhap/mat-khau': { const kh = P.khach.get(than && than.sdt); return kh && kh.mk && kh.mk === than.mat_khau ? ok({ token: capToken(kh.sdt), khach: raKhach(kh) }) : loi(400, 'MAT_KHAU_SAI'); }
      default: break;
    }
    const chan = can(); if (chan) return chan;
    // KH-DONG-Y-2 (hợp đồng TẠM DONG-Y-2): bật `tinh.banBatBuoc` = N → khách có số đã đồng ý (k.dong_y; vắng = 1 như GET /toi) nhỏ hơn N bị 5 cửa trả 403 CHUA_DONG_Y
    // TRƯỚC mọi kiểm khác (chưa tạo gì). `tinh.cauDongY`: lời POS (null → lời mặc định của POS giả; '' → POS không gửi lời).
    if (P.tinh.banBatBuoc && CUA_DONG_Y.includes(key) && (Number.isFinite(k.dong_y) ? k.dong_y : 1) < P.tinh.banBatBuoc) {
      return { st: 403, o: { ...(P.tinh.cauDongY === '' ? {} : { error: P.tinh.cauDongY || CAU_DONG_Y }), code: 'CHUA_DONG_Y' } };
    }
    switch (key) {
      case 'GET /toi': return ok({ khach: raKhach(k, { qr: `KH-${k.sdt}`, hang: k.hang, so_du_vi: k.so_du_vi, qua_chao_mung: k.qua_chao_mung, co_mat_khau: !!k.mk, co_pin: !!k.pin, gioi_thieu: k.gioi_thieu, dong_y_phien_ban: Number.isFinite(k.dong_y) ? k.dong_y : PHIEN_BAN_CS, ...(P.tinh.soDiaChi ? { dia_chi_ds: raSo(k) } : {}) }) });
      case 'POST /toi/dia-chi': {
        if (!P.tinh.soDiaChi) return loi(404, 'KHONG_TIM_THAY'); // POS chưa có sổ (trước v48)
        if (!than || ![undefined, true, false].includes(than.mac_dinh)) return loi(400, 'YEU_CAU_KHONG_HOP_LE');
        if ((k.so || []).length >= 5) return loi(409, 'QUA_SO_DIA_CHI');
        const l = kiemSo(than); if (l) return loi(400, l);
        P.themSo(k.sdt, { ...than, ten: String(than.ten).trim() }); return xongSo(k);
      }
      case 'PUT /toi/dia-chi/:id': case 'DELETE /toi/dia-chi/:id': {
        if (!P.tinh.soDiaChi) return loi(404, 'KHONG_TIM_THAY'); // POS chưa có sổ (trước v48)
        const id = Number(duong.split('/')[3]); const i = (k.so || []).findIndex((x) => x.id === id);
        if (i < 0) return loi(404, 'DIA_CHI_KHONG_CO');
        if (pt === 'DELETE') { const bo = k.so.splice(i, 1)[0]; if (bo.mac_dinh && k.so.length) k.so[0].mac_dinh = true; return xongSo(k); }
        if (!than || !Object.keys(than).length || than.mac_dinh === false || ![undefined, true].includes(than.mac_dinh)) return loi(400, 'YEU_CAU_KHONG_HOP_LE');
        const moi = { ...k.so[i] }; ['ten', 'chu', 'phuong', 'ma_vi_tri', 'ghi_chu'].forEach((f) => { if (f in than) moi[f] = than[f]; });
        const l = kiemSo(moi); if (l) return loi(400, l);
        if (than.mac_dinh === true) { k.so.forEach((x) => { x.mac_dinh = false; }); moi.mac_dinh = true; }
        k.so[i] = moi; return xongSo(k);
      } // v39: khách mẫu coi như đã đồng ý bản hiện tại (PHIEN_BAN_CS)
      case 'POST /toi/dong-y': { // v39 DONG-Y-1 (chat App KH thêm khi gộp 07.12 — sau KH-IOS-WEB-2)
        const pb = than && than.phien_ban;
        if (!Number.isInteger(pb) || pb < 1) return loi(400, 'PHIEN_BAN_KHONG_HOP_LE');
        k.dong_y = pb; return ok({ dong_y_phien_ban: pb });
      }
      case 'GET /the-vi': return loi(404, 'KHONG_TIM_THAY'); // v41 WALLET-1: công tắc mặc định TẮT (chat App KH thêm khi gộp KH-HD-41 07.12)
      case 'GET /toi/truoc-khi-xoa': // v40 XOA-TK-1 (chat App KH thêm khi gộp KH-HD-40 07.12)
        return ok({ so_du_vi: k.so_du_vi || 0, qua_chao_mung: k.qua_chao_mung || null, diem: 0, voucher_chua_dung: (k.vc || []).length, the: null, goi_tra_truoc_con: [], don_dang_lam: 0, chan: null });
      case 'POST /toi/xoa-tai-khoan': {
        if (!than || than.xac_nhan !== 'XOA') return loi(400, 'XAC_NHAN_SAI');
        if (k.mk ? than.mat_khau !== k.mk : than.ma !== '123456') return loi(400, k.mk ? 'MAT_KHAU_SAI' : 'MA_SAI');
        for (const [t, s2] of [...P.token]) if (s2 === k.sdt) P.token.delete(t);
        P.khach.delete(k.sdt); return ok({ da_xoa: true });
      }
      case 'PUT /toi': {
        if (!than || !Object.keys(than).length) return loi(400, 'YEU_CAU_KHONG_HOP_LE');
        if ('ten' in than && !String(than.ten || '').trim()) return loi(400, 'TEN_KHONG_HOP_LE');
        if ('ngay_sinh' in than && k.ngay_sinh) return loi(409, 'NGAY_SINH_DA_CO');
        ['ten', 'xung_ho', 'dia_chi', 'ngay_sinh', 'email', 'gioi_tinh'].forEach((f) => { if (f in than) k[f] = than[f] === '' ? null : than[f]; });
        return ok({ khach: raKhach(k) });
      }
      case 'POST /gia-han': return ok({ token: capToken(k.sdt), het_han: '2027-03-09T10:30:00' });
      case 'GET /diem': return ok({ points: k.diem, history: tr(k.lsDiem) });
      case 'GET /voucher': return ok({ data: tr(k.vc.filter((v) => tv.get('all') === '1' || v.status === 'available')), ma_khach_moi: [] });
      case 'GET /vi': return ok({ trang: Number(tv.get('trang') || 1), con_nua: false, qua_chao_mung: k.qua_chao_mung, data: tr(k.lsVi) });
      case 'GET /don': return ok({ trang: Number(tv.get('trang') || 1), con_nua: false, data: k.don.map(raDonDs).map(tr) });
      case 'GET /don/:ma': { const d = k.don.find((x) => x.ma === decodeURIComponent(duong.slice(5))); if (!d) return loi(404, 'KHONG_THAY_DON'); const { than: _t, ...r } = d; return ok({ don: tr(r) }); }
      case 'POST /don/:ma/huy': {
        const d = k.don.find((x) => x.ma === decodeURIComponent(duong.split('/')[2])); if (!d) return loi(404, 'KHONG_THAY_DON');
        if (d.tien_trinh === 'da_huy') return ok({ ma_don: d.ma, tien_trinh: 'da_huy' });
        if (d.tien_trinh !== 'cho_tra') return loi(400, 'DA_TRA_GOI_QUAN');
        d.tien_trinh = 'da_huy'; d.qr = null; d.hoan_vao_tai_khoan = 0; k.so_du_vi += d.giu_vi; if (d.giao) d.giao.trang_thai = 'da_huy';
        return ok({ ma_don: d.ma, tien_trinh: 'da_huy' });
      }
      case 'POST /gio/bao-gia': { const r = tinhGia(k, than); if (r.st === 200 && typeof P.tinh.diemDuKien === 'number') r.o.diem_du_kien = P.tinh.diemDuKien; return { st: r.st, o: r.o }; } // v64
      case 'POST /don': {
        if (!than || !/^[A-Za-z0-9-]{16,64}$/.test(than.khoa_gui || '')) return loi(400, 'KHOA_GUI_SAI');
        const cu = P.maGui.get(`${k.sdt}|${than.khoa_gui}`);
        if (cu) return ok({ ...donRa(cu), trung: true });
        const bg = tinhGia(k, than); if (bg.st !== 200) return { st: bg.st, o: bg.o };
        if (!Number.isInteger(than.tong_da_xem) || than.tong_da_xem < 0) return loi(400, 'YEU_CAU_KHONG_HOP_LE');
        if (than.tong_da_xem !== bg.o.tong) { const { success, ...b } = bg.o; return loi(409, 'GIA_DA_DOI', { bao_gia: b }); }
        if (!['qr', 'vi', 'vi_qr'].includes(than.cach_tra)) return loi(400, 'YEU_CAU_KHONG_HOP_LE');
        if (than.cach_tra !== 'qr' && (bg.coThe || bg.coNap || bg.coGift)) return loi(400, bg.coThe ? 'THE_KHONG_TRA_VI' : bg.coNap ? 'NAP_CHI_TIEN_MAT_QR' : 'GIFT_TRA_TIEN_THAT');
        if (than.cach_tra !== 'qr') { if (!k.pin) return loi(400, 'CHUA_CO_PIN'); if (than.pin !== k.pin) return loi(400, 'PIN_SAI'); }
        if (than.cach_tra === 'vi' && k.so_du_vi < bg.o.tong) return loi(400, 'VI_KHONG_DU');
        if (than.cach_tra === 'vi_qr' && k.so_du_vi >= bg.o.tong) return loi(400, 'CACH_KHONG_KHOP');
        const d = taoDon(k, than, bg); P.maGui.set(`${k.sdt}|${than.khoa_gui}`, d);
        return ok({ ...donRa(d), trung: false });
      }
      case 'GET /giao/dia-chi': { const q = tv.get('q') || ''; return tat() || ok({ goi_y: true, data: q.length < 2 ? [] : [{ ma: 'gy1', dia_chi: `${q}, Phường Bến Nghé, Quận 1, TP.HCM` }, { ma: 'gy2', dia_chi: `${q}, Phường 6, Quận 3, TP.HCM` }] }); }
      case 'POST /giao/bao-phi': {
        if (tat()) return tat();
        if (P.tinh.dong) return loi(400, 'NGOAI_GIO_GIAO');
        let dc = than && (than.ma_goi_y ? `Gợi ý ${than.ma_goi_y}, Quận 1, TP.HCM` : than.dia_chi);
        if (than && than.dia_chi_id !== undefined) { const d = P.tinh.soDiaChi && (k.so || []).find((x) => x.id === than.dia_chi_id); if (!d) return loi(404, 'DIA_CHI_KHONG_CO'); dc = ghepSo(d); }
        if (!dc || (than.dia_chi !== undefined && (than.dia_chi.length < 5))) return loi(400, 'DIA_CHI_TRONG');
        const ma = 'bp-' + crypto.randomBytes(4).toString('hex'); const bp = { sdt: k.sdt, phi: 22000, dia_chi: dc };
        P.baoPhi.set(ma, bp);
        return ok({ ma_bao_phi: ma, phi: 22000, km: 3.4, het_han: '2026-12-09T11:00:00', dia_chi: dc, dia_chi_ahamove: than.ma_goi_y ? null : `${dc.replace(/^[23456789CFGHJMPQRVWX]{8}\+[23456789CFGHJMPQRVWX]{2,3}, /, '')} (Ahamove)`, can_xac_nhan: !than.ma_goi_y, toa_do: { lat: 10.7769, lng: 106.7009 }, giam_ma_ahamove: 10000 });
      }
      case 'PUT /pin': {
        if (!/^\d{4}$/.test((than && than.pin) || '')) return loi(400, 'PIN_KHONG_HOP_LE');
        if (than.pin !== than.pin_lai) return loi(400, 'PIN_KHONG_KHOP');
        if (k.pin && !P.vuaMa.has(tok)) { if (!than.pin_cu) return loi(400, 'CAN_PIN_CU'); if (than.pin_cu !== k.pin) return loi(400, 'PIN_SAI'); }
        k.pin = than.pin; return ok({});
      }
      case 'PUT /mat-khau': {
        const m = (than && than.mat_khau_moi) || '';
        if (m.length < 6 || /^(.)\1*$/.test(m)) return loi(400, 'MAT_KHAU_YEU');
        if (k.mk && !P.vuaMa.has(tok)) { if (!than.mat_khau_cu) return loi(400, 'CAN_MAT_KHAU_CU'); if (than.mat_khau_cu !== k.mk) return loi(400, 'MAT_KHAU_SAI'); }
        k.mk = m; for (const [t, s] of [...P.token]) if (s === k.sdt) P.token.delete(t);
        return ok({ token: capToken(k.sdt) });
      }
      case 'POST /nhan-diem': return than && than.ma === 'BILL123' ? (k.diem += 25, ok({ diem_cong: 25 })) : loi(404, 'MA_KHONG_TON_TAI');
      case 'POST /nhan-ma-bill': return loi(400, 'KHACH_DA_CO_TAI_KHOAN');
      // v61 LAM-TRON-1b (KH-NHAP-MA-2): mã 8 số BILL thử; mã khác → 404
      case 'POST /nhap-ma-bill': return than && ['48217730', 'BILL123'].includes(String(than.ma).replace(/[\s-]/g, '').toUpperCase()) ? (k.diem += 25, ok({ diem: 25, he_so: 1, ly_do_diem: null, tien_thua: 0, so_du_vi: 0, tong_diem: k.diem, het_han_luc: null, da_nhan_truoc: false, ma_don: 'B1' })) : loi(404, 'MA_KHONG_TON_TAI');
      case 'GET /qua': return tat() || ok({ diem: k.diem, data: [{ id: 1, ten: 'Voucher 10.000đ', loai: 'voucher', diem: 100, du_diem: k.diem >= 100, con: null, mo_ta: 'Giảm 10.000đ cho đơn từ 0đ', doi_o: 'app', anh: null }, { id: 2, ten: 'Bình giữ nhiệt', loai: 'hien_vat', diem: 500, du_diem: false, con: 3, mo_ta: null, doi_o: 'quay', anh: null }] });
      case 'POST /qua/:id/doi': { if (tat()) return tat(); if (k.diem < 100) return loi(400, 'KHONG_DU_DIEM'); k.diem -= 100; const ma = 'DD' + crypto.randomBytes(3).toString('hex').toUpperCase(); k.vc.push(VC(ma, 'Giảm 10.000đ cho đơn từ 0đ', 'tien', { nguon: 'doi_diem' })); return ok({ data: { ma, loai: 'voucher', ten: 'Voucher 10.000đ', het_han: '2026-12-31', diem_da_tru: 100, diem_con: k.diem } }); }
      case 'GET /qua-da-doi': return tat() || ok({ data: [] });
      case 'GET /gift-card/da-mua': return tat() || ok({ data: tr(k.gift) });
      case 'POST /gift-card/nhap': {
        if (tat()) return tat();
        const ma = String((than && than.ma) || '').replace(/.*[?&]ma=/, '').replace(/[\s-]/g, '').toUpperCase();
        if (ma !== 'ABCDEFGHJKLM') return loi(404, 'GIFT_KHONG_CO');
        if (k.daNhapGift) return ok({ vao_tk: 100000, so_du_vi: k.so_du_vi, da_nhap_truoc: true });
        k.daNhapGift = true; k.so_du_vi += 100000; k.lsVi.unshift({ ngay: gio(), loai: 'gift_card', so_tien: 100000, thuong: 0, ma_don: null, ghi_chu: 'Nhập gift card' });
        return ok({ vao_tk: 100000, so_du_vi: k.so_du_vi, da_nhap_truoc: false });
      }
      case 'GET /danh-gia': return ok({ moi: null });
      case 'POST /danh-gia/mo': case 'POST /danh-gia/da-danh-gia': return loi(404, 'KHONG_TIM_THAY');
      case 'GET /thiet-bi/khoa-web': if (P.tinh.thongBao) return ok({ khoa_cong_khai: 'B' + 'PosGiaKhoaCongKhai0'.repeat(5).slice(0, 86) }); return loi(404, 'KHONG_TIM_THAY');
      case 'POST /thiet-bi': if (!P.tinh.thongBao) return loi(404, 'KHONG_TIM_THAY'); P.thietBi.push(tr(than)); return ok({ id: 7 });
      case 'POST /passkey/dang-ky/bat-dau': return ok({ tuy_chon: { challenge: 'AAEC', rp: { id: 'tuquyduong.com', name: 'TQD' }, user: { id: 'AAEC', name: k.sdt, displayName: k.ten }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }] } });
      case 'POST /passkey/dang-ky/xong': return loi(400, 'PASSKEY_HET_HAN');
      case 'GET /passkey': return ok({ data: [] });
      case 'DELETE /passkey/:id': return loi(404, 'PASSKEY_KHONG_CO');
      case 'DELETE /thiet-bi/:id': return P.tinh.thongBao ? ok({ da_xoa: true }) : loi(404, 'KHONG_TIM_THAY');
      case 'GET /thong-bao': return P.tinh.hopTin ? ok({ data: tr((P.tinKhach && P.tinKhach[k.sdt]) || P.tin) }) : loi(404, 'KHONG_TIM_THAY'); // P.tinKhach[sdt]: hộp tin riêng từng khách
      default: P.ngoaiHopDong.push(`${pt} ${duong}`); return loi(404, 'KHONG_TIM_THAY');
    }
  }
  const donRa = (d) => ({ ma_don: d.ma, so_hd: d.so_hd, tong: d.tong, giu_vi: d.giu_vi, con_lai: d.con_lai, tien_trinh: d.tien_trinh, qr: d.qr, tra_qua_chao_mung: d.tra_qua_chao_mung });

  // ---- /api/nd (kho nội dung) — tài khoản POS giả: linh / dung (mọi quyền) ----
  const QUYEN = ['nd_xem', 'nd_sua', 'nd_cap_nhat', 'nd_xuat_nhap'];
  function traLoiNd(pt, duong, tv, than, auth) {
    P.goi.push({ pt, duong: '/nd' + duong, than });
    const N = P.nd, ai = N.ve.get((auth || '').replace(/^Bearer /, ''));
    const chay = () => N.ban.find((b) => b.so_ban === N.dangChay) || { so_ban: 0, gia_tri: {} };
    const loiN = (st, code) => ({ st, o: { error: `Lời kho giả: ${code}`, code } });
    if (pt === 'GET' && duong === '/ban-dang-chay') { const b = chay(); return tv.get('co') !== null && Number(tv.get('co')) === b.so_ban ? ok({ khong_doi: true, so_ban: b.so_ban }) : ok({ so_ban: b.so_ban, gia_tri: b.gia_tri }); }
    if (pt === 'POST' && duong === '/dang-nhap') {
      if (!than || than.ten_dang_nhap !== 'linh' || than.mat_khau !== 'dung') return loiN(401, 'SAI_DANG_NHAP');
      const ve = 've-' + crypto.randomBytes(6).toString('hex'); N.ve.set(ve, 'linh');
      return ok({ ve, het_han: '2026-12-09T22:30:00', quyen: QUYEN, nguoi: { ten_dang_nhap: 'linh', ten_hien: 'Chủ quán Linh' } });
    }
    if (!ai) return loiN(401, 'CHUA_DANG_NHAP');
    const nguoi = { ten_dang_nhap: 'linh', ten_hien: 'Chủ quán Linh' };
    const taoBan = (gia_tri, ghi_chu, tu_ban, tom_tat) => { const so = N.ban.length + 1; N.ban.push({ so_ban: so, gia_tri, ghi_chu: ghi_chu || '', tom_tat, nguoi, luc: gio(), tu_ban }); N.dangChay = so; return so; };
    if (pt === 'GET' && duong === '/hen') return ok({ data: [] }); // KH-HEN-1: kho không có lịch
    if (pt === 'GET' && duong === '/nhap') return ok({ so_ban: N.dangChay, nhap: [...N.nhap.values()] });
    if (pt === 'PUT' && duong === '/nhap') { if (!than || !/^[a-zA-Z0-9._-]{1,80}$/.test(than.khoa || '')) return loiN(400, 'KHOA_KHONG_HOP_LE'); N.nhap.set(than.khoa, { khoa: than.khoa, gia_tri: than.gia_tri, nguoi, luc: gio(), ban_goc: than.ban_goc }); return ok({ khoa: than.khoa, luc: gio() }); }
    if (pt === 'DELETE' && duong.startsWith('/nhap/')) { const kh = decodeURIComponent(duong.slice(6)); return N.nhap.delete(kh) ? ok({ khoa: kh }) : loiN(404, 'KHONG_TIM_THAY'); }
    if (pt === 'POST' && (duong === '/cap-nhat' || duong === '/quay-lai')) {
      if (!than || than.ban_goc !== N.dangChay) return loiN(409, 'CO_BAN_MOI_HON');
      if (duong === '/cap-nhat') { if (!N.nhap.size) return loiN(400, 'KHONG_CO_NHAP'); const gt = { ...chay().gia_tri }; N.nhap.forEach((x) => { gt[x.khoa] = x.gia_tri; }); const n = N.nhap.size; N.nhap.clear(); return ok({ so_ban: taoBan(gt, than.ghi_chu, null, `${n} mục`), tu_ban: null, so_khoa: n }); }
      const cu = N.ban.find((b) => b.so_ban === than.so); if (!cu) return loiN(404, 'KHONG_TIM_THAY');
      return ok({ so_ban: taoBan({ ...cu.gia_tri }, than.ghi_chu, cu.so_ban, `Quay lại bản ${cu.so_ban}`), tu_ban: cu.so_ban });
    }
    if (pt === 'GET' && duong === '/phien-ban') return ok({ data: N.ban.slice().reverse().map(({ gia_tri, ...b }) => ({ ...b, dang_chay: b.so_ban === N.dangChay })) });
    if (pt === 'GET' && /^\/phien-ban\/\d+$/.test(duong)) { const b = N.ban.find((x) => x.so_ban === Number(duong.split('/')[2])); return b ? ok({ ban: { ...b, dang_chay: b.so_ban === N.dangChay } }) : loiN(404, 'KHONG_TIM_THAY'); }
    if (pt === 'GET' && duong === '/xuat') return ok({ dinh_dang: 1, xuat_luc: gio(), ban: N.ban, nhap: [...N.nhap.values()], anh: [], nhat_ky: [] });
    P.ngoaiHopDong.push(`ND ${pt} ${duong}`);
    return loiN(404, 'KHONG_TIM_THAY');
  }
  P.traLoiKh = traLoiKh; P.traLoiNd = traLoiNd;
  return P;
}

// ---- dựng App một lần (esbuild main.jsx + CSS gộp vào index.html — khuôn của thu_KHADMIN1.js) ----
let banDung = null;
async function dungApp() {
  if (banDung) return banDung;
  const esbuild = require('esbuild');
  const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');
  const doc = (f) => fs.readFileSync(path.join(GOC, f), 'utf8');
  const js = (await esbuild.build({
    stdin: { contents: `import './main.jsx';`, resolveDir: path.join(GOC, 'src'), loader: 'jsx' },
    bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  })).outputFiles[0].text;
  const cssTron = (f) => boChuThich(doc(f)).replace(/@import\s+'\.\/([^']+)';/g, (_, t) => cssTron(path.posix.join(path.posix.dirname(f), t)));
  const tepCss = new Set();
  for (const f of fs.readdirSync(path.join(GOC, 'src'), { recursive: true })) {
    if (!/\.(jsx?|mjs)$/.test(f)) continue;
    for (const m of doc(path.posix.join('src', f.split(path.sep).join('/'))).matchAll(/import '(\.{1,2}\/[^']+\.css)'/g)) tepCss.add(path.posix.normalize(path.posix.join('src', path.posix.dirname(f.split(path.sep).join('/')), m[1])));
  }
  // thứ tự như main.jsx (man_rong.css cuối), rồi CSS các màn khác nạp lười
  const thuTu = [...doc('src/main.jsx').matchAll(/import '\.\/(giaoDien\/[^']+\.css)'/g)].map((m) => 'src/' + m[1]);
  const css = [...thuTu.filter((f) => !/man_rong/.test(f)), ...[...tepCss].filter((f) => !thuTu.includes(f)), ...thuTu.filter((f) => /man_rong/.test(f))].map(cssTron).join('\n');
  const html = doc('index.html').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>').replace('</head>', `<style>${css}</style></head>`);
  banDung = { js, html };
  return banDung;
}

/** Gắn POS giả + App vào một ngữ cảnh Playwright. Trả về danh sách lỗi trang (pageerror + console.error). */
async function ganVao(ctx, pos) {
  const { js, html } = await dungApp();
  const tepTinh = (p) => { const f = path.join(GOC, 'public', p); return fs.existsSync(f) && fs.statSync(f).isFile() ? f : null; };
  await ctx.route(`${URL0}/**`, async (r) => {
    const req = r.request(), u = new URL(req.url()), p = u.pathname, pt = req.method();
    const json = (st, o) => r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
    if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: js });
    let than; try { than = JSON.parse(req.postData()); } catch { than = undefined; }
    if (p.startsWith('/api/nd/')) { const x = pos.traLoiNd(pt, p.slice(7), u.searchParams, than, req.headers().authorization || ''); return json(x.st, x.o); }
    if (p.startsWith('/api/kh/')) {
      if (pos.tinh.cham) await new Promise((x) => setTimeout(x, pos.tinh.cham));
      if (pos.tinh.chamSanSale && p === '/api/kh/ma-san-sale') await new Promise((x) => setTimeout(x, pos.tinh.chamSanSale)); // KH-SAN-SALE: lời /ma-san-sale về muộn
      if (pos.tinh.chamGiaHan && p === '/api/kh/gia-han') await new Promise((x) => setTimeout(x, pos.tinh.chamGiaHan)); // KH-THONG-BAO B10: gia hạn về SAU khi hộp tin đã tải
      const x = pos.traLoiKh(pt, p.slice(7), u.searchParams, than, req.headers().authorization || '');
      return json(x.st, x.o);
    }
    if (p.startsWith('/api/pos/anh-app/') && pos.tepAnh(p)) return r.fulfill({ path: pos.tepAnh(p), headers: { 'Cache-Control': 'public, max-age=31536000, immutable' } });
    if (p.startsWith('/api/')) return json(404, { error: 'không có', code: 'ANH_KHONG_CO' });
    const f = tepTinh(p.replace(/^\//, ''));
    if (f && p !== '/sw.js') return r.fulfill({ path: f });
    if (/\.[a-z0-9]+$/i.test(p)) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ contentType: 'text/html', body: html });
  });
}

module.exports = { taoPos, dungApp, ganVao, URL0, ANH_POS, BAY_GIO, HANG, GOI_NAP, MENH_GIA, menuGoc, NHOM_DS, ANH_V43, QUAN, DOT_CO, menuDotCo, COMBO_MAU };
