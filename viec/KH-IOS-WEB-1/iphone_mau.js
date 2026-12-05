// MẪU THỬ K12 (chat App KH) — không phải bản máy làm. Đủ cách gọi của hợp đồng cầu nối v1.
export const CAU_NOI_PHIEN_BAN = 1;
const C = () => (typeof window !== 'undefined' ? window.Capacitor : undefined);
export const trongAppIphone = () => C()?.isNativePlatform?.() === true && C().getPlatform() === 'ios';
const BO = { bo_qua: true };
export async function thongTinKhung() { if (!trongAppIphone()) return BO; try { return await C().Plugins.TQDKhung.thongTin(); } catch { return { loi: 'LOI' }; } }
export async function layViTri() {
  if (!trongAppIphone()) return BO;
  const q = await C().Plugins.Geolocation.checkPermissions();
  if (q.location === 'prompt') await C().Plugins.Geolocation.requestPermissions({ permissions: ['location'] });
  const v = await C().Plugins.Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  return { lat: v.coords.latitude, lng: v.coords.longitude, sai_so_m: v.coords.accuracy };
}
export function khiMoTuLink(cb) {
  if (!trongAppIphone()) return () => {};
  const h = C().Plugins.App.addListener('appUrlOpen', (e) => cb(new URL(e.url).pathname));
  return () => { h.then((x) => x.remove()); };
}
export async function moNgoai(url) { if (!trongAppIphone()) return BO; return C()?.Plugins?.AppLauncher?.openUrl({ url }); }
