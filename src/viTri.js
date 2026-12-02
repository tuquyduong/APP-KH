// Vị trí điện thoại cho địa chỉ giao (KH-MUA-3). CHỖ DUY NHẤT gọi vị trí — App iPhone (KH-IOS-WEB-1) đổi riêng hàm này sang cầu nối của nó.
// Không bao giờ ném: kết quả là { lat, lng, saiSo } hoặc { loi: 'TU_CHOI' | 'HET_GIO' | 'KHONG_HO_TRO' | 'XA' | 'LOI' }. Vị trí không lưu ở đây.
export const TUY_CHON_GPS = { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 };
export const CHOT_MS = 16000;      // trình duyệt im lặng (không gọi lại cả hai nhánh) → App tự dừng
export const SAI_SO_TOI_DA = 100;  // mét — sai số lớn hơn thì coi là chưa lấy được vị trí chính xác
const LOI_THEO_MA = { 1: 'TU_CHOI', 2: 'LOI', 3: 'HET_GIO' };

/** `g` = môi trường (mặc định globalThis — bài thử đưa bản giả). */
export function layViTriGiao(g = globalThis) {
  return new Promise((xong) => {
    const geo = g.navigator && g.navigator.geolocation;
    if (!geo || typeof geo.getCurrentPosition !== 'function' || g.isSecureContext === false) { xong({ loi: 'KHONG_HO_TRO' }); return; }
    let da = false, hen = null;
    const tra = (x) => { if (da) return; da = true; g.clearTimeout(hen); xong(x); };
    hen = g.setTimeout(() => tra({ loi: 'HET_GIO' }), CHOT_MS);
    const duoc = (p) => {
      const c = (p && p.coords) || {};
      const { latitude: lat, longitude: lng, accuracy: saiSo } = c;
      if (![lat, lng, saiSo].every((x) => typeof x === 'number' && Number.isFinite(x))) tra({ loi: 'LOI' });
      else tra(saiSo > SAI_SO_TOI_DA ? { loi: 'XA' } : { lat, lng, saiSo });
    };
    try { geo.getCurrentPosition(duoc, (e) => tra({ loi: LOI_THEO_MA[e && e.code] || 'LOI' }), TUY_CHON_GPS); } catch { tra({ loi: 'LOI' }); }
  });
}
