// Service worker App KH (KH-PWA-1) — tự viết, không thư viện. Tệp này chép nguyên vào dist/ (Cloudflare: /sw.js không đệm — public/_headers).
// Ba luật: trang = mạng trước (chờ 3 giây, rồi vỏ đã lưu) · /assets (tên có mã băm, không bao giờ đổi nội dung) = lưu trước ·
// phông / ảnh / manifest = trả bản lưu, lấy mới ở nền. KHÔNG đụng /api, khác miền, không GET, /sw.js, /am_thanh (nhạc: Safari iPhone
// phát bằng yêu cầu Range — đi thẳng mạng, KH-PWA-2). Trang mà mạng trả 5xx / 404 / không phải HTML → mở vỏ đã lưu; HTML không có tệp JS chính thì không lưu.
// SAU NÀY: nếu App chia code tải dần (React.lazy / import động) thì tepCuaBan phải biết các tệp tải dần đó, kẻo mất mạng là thiếu tệp;
// và đoạn `?lai=` ở index.html phải xem lại: tệp con nhập ngược tệp chính bằng tên không kèm `?lai=` là App chạy hai lần (KH-KIEU-1).
// Bài thử cong_cu/thu_KHPWA1.js nạp tệp này bằng vm với `self` giả và thử thẳng các hàm dưới.
const KHO = 'tqd-v2';
const VO = '/';
const CHO_MANG = 3000;
const TINH = /^\/(fonts|anh)\/|^\/manifest\.webmanifest$/;

/** Luật cho một yêu cầu: 'trang' | 'luuTruoc' | 'luuRoiCapNhat' | null (không đụng — đi thẳng mạng). */
function chienLuoc(url, cach) {
  const u = new URL(url);
  if (cach.method !== 'GET' || u.origin !== self.location.origin) return null;
  const p = u.pathname.toLowerCase().replace(/\/+$/, '');
  if (/^\/api(\/|$)/.test(p) || p === '/sw.js') return null;
  if (p.startsWith('/.well-known/')) return null; // tệp cho Apple / Android (AASA…): luôn đi thẳng mạng, kể cả khi mở bằng thanh địa chỉ (thư POS 06.12 mục 0)
  if (cach.mode === 'navigate') return 'trang';
  if (p.startsWith('/assets/')) return 'luuTruoc';
  return TINH.test(p) ? 'luuRoiCapNhat' : null;
}

/** Tên tệp JS chính của bản trong một index.html ('' khi HTML hỏng / không có). */
function tenBan(html) {
  const m = /<script[^>]*\ssrc="(\/assets\/index-[^"]+\.js)"/.exec(String(html || ''));
  return m ? m[1] : '';
}

/** Các tệp cùng miền mà vỏ trỏ tới (assets, phông, ảnh, âm thanh, manifest). */
function tepCuaBan(html) {
  const ds = new Set();
  for (const m of String(html || '').matchAll(/(?:src|href)="(\/[^"/][^"]*)"/g)) if (/^\/assets\//.test(m[1]) || TINH.test(m[1])) ds.add(m[1]);
  return ds;
}

const laHtml = (res) => /text\/html/.test(res.headers.get('content-type') || '');
const dung = (res) => res && res.ok && res.type === 'basic' && !res.redirected;

/** Lưu đè vỏ mới; ĐỔI bản thì tải đủ tệp /assets của vỏ mới TRƯỚC (thiếu → ném, giữ vỏ cũ: mất mạng mở lại không trắng màn),
 *  rồi xoá tệp /assets không thuộc vỏ cũ lẫn vỏ mới (giữ 2 bản gần nhất). Trả html. */
async function luuVo(res) {
  const html = await res.clone().text();
  if (!tenBan(html)) return ''; // trang lạ (wifi quán, lỗi nhà mạng…): không lưu, giữ vỏ cũ
  const kho = await caches.open(KHO);
  const cu = await kho.match(VO);
  const htmlCu = cu ? await cu.text() : '';
  const doi = tenBan(htmlCu) !== tenBan(html);
  if (doi) {
    await Promise.all([...tepCuaBan(html)].map(async (p) => {
      if (await kho.match(p)) return;
      const r = await luuTep(p, 'reload').catch(() => null);
      if (p.startsWith('/assets/') && !(r && dung(r) && !laHtml(r))) throw new Error('thiếu ' + p);
    }));
  }
  await kho.put(VO, res);
  if (!doi) return html; // cùng bản (lưu đè lần hai) → không dọn, kẻo mất bản trước
  const giu = new Set([...tepCuaBan(html), ...tepCuaBan(htmlCu)]);
  for (const r of await kho.keys()) {
    const p = new URL(r.url).pathname;
    if (p.startsWith('/assets/') && !giu.has(p)) await kho.delete(r);
  }
  return html;
}

/** Hỏi vỏ mới từ mạng (bỏ bộ nhớ đệm); đúng HTML thì lưu đè. Trả html hoặc ''. */
async function layVo(cach) {
  const res = await fetch(VO, { cache: cach });
  return dung(res) && laHtml(res) ? luuVo(res) : '';
}

async function luuTep(p, cach) {
  const res = await fetch(p, { cache: cach });
  if (dung(res) && !laHtml(res)) await (await caches.open(KHO)).put(p, res.clone());
  return res;
}

/** Tệp /assets cho trang: bản lấy về hỏng (lỗi mạng, 5xx, HTML thay tệp) → xin lại một lần, bỏ bộ nhớ đệm (KH-KIEU-1: hỏng một lần là trang mất hết màu).
 *  Lưu kho ở nền: kho đầy không làm khách mất tệp. */
async function layAssets(e, p) {
  let cuoi = null;
  for (const cach of ['default', 'reload']) {
    const res = await fetch(cach === 'reload' ? e.request.url : p, { cache: cach }).catch(() => null); // lần sau giữ `?lai=` của trang: địa chỉ cũ có thể đang bị nút mạng nhớ bản hỏng
    if (dung(res) && !laHtml(res)) {
      const ban = res.clone();
      e.waitUntil(caches.open(KHO).then((kho) => kho.put(p, ban)).catch(() => {}));
      return res;
    }
    cuoi = res || cuoi;
  }
  return cuoi || Response.error();
}

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(layVo('reload').catch(() => {}));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ds) => Promise.all(ds.filter((t) => t.startsWith('tqd-') && t !== KHO).map((t) => caches.delete(t)))).then(() => self.clients.claim()));
});

// Phản hồi trang không dùng được: 5xx, 404, không phải HTML (chuyển hướng giữ nguyên cho trình duyệt tự đi).
const trangHong = (res) => res.type !== 'opaqueredirect' && (res.status >= 500 || res.status === 404 || !laHtml(res));

function trang(e) {
  // Trả phản hồi mạng ngay; lưu vỏ ở nền — lưu lỗi (kho đầy…) không làm khách mất trang mới.
  const mang = fetch(e.request);
  e.waitUntil(mang.then((res) => (dung(res) && laHtml(res) ? luuVo(res.clone()) : 0)).catch(() => {}));
  const het = new Promise((r) => setTimeout(r, CHO_MANG));
  const voLuu = () => caches.match(VO);
  const chon = (res) => (trangHong(res) ? voLuu().then((vo) => vo || res) : res);
  return Promise.race([mang, het.then(voLuu)]).then((res) => res || mang).then(chon).catch(() => voLuu().then((res) => res || mang));
}

self.addEventListener('fetch', (e) => {
  const luat = chienLuoc(e.request.url, e.request);
  if (!luat) return;
  const p = new URL(e.request.url).pathname;
  if (luat === 'trang') e.respondWith(trang(e));
  else if (luat === 'luuTruoc') e.respondWith(caches.match(p).then((res) => res || layAssets(e, p)));
  else {
    const moi = luuTep(p, 'no-cache');
    e.waitUntil(moi.catch(() => {}));
    e.respondWith(caches.match(p).then((res) => res || moi));
  }
});

// Trang hỏi "có bản mới không?" (src/dangKySW.js — trang không tự gọi mạng, bộ kiểm K1): hỏi vỏ không đệm, lưu đè, trả tên tệp JS của bản.
self.addEventListener('message', (e) => {
  if (!e.data || e.data.loai !== 'kiemBan' || !e.ports[0]) return;
  e.waitUntil(layVo('no-store').then(tenBan, () => '').then((ten) => e.ports[0].postMessage(ten)));
});

// ── Thông báo "Đơn đã sẵn sàng" (KH-TB-WEB, hợp đồng v38 THONG-BAO-1) ──
// POS đẩy JSON { tieu_de, noi_dung, loai, ma_don } → hiện tin; chạm tin → mở Theo dõi đơn /don/<ma_don> (tuyến `theodoi` của src/duongDan.js).
// Tin ưu đãi / tin quán (KH-THONG-BAO, hợp đồng v49): { tieu_de, noi_dung, loai: "khuyen_mai", id, nhom, mo } → chạm tin mở `/trangchu?mo=<mo>&tin=<id>`:
// App (src/moTin.js + App.jsx) đọc rồi xoá khỏi địa chỉ, mở theo `mo`, báo /cham (tu "day"). sw.js chỉ lọc dạng chuỗi — App kiểm `mo` đủ (lạ → Trang chủ).
// Tin hỏng / thiếu tiêu đề → tin MẶC ĐỊNH: chữ là mục danh mục tb.sw.* — trang gửi qua message 'chuTin' (src/thongBaoDay.js), cất trong kho đệm; chưa có → CHU_DU_PHONG (= macDinh).
const CHU_TIN = '/__tb_chu';
const CHU_DU_PHONG = { tieuDe: 'Tứ Quý Đường', noiDung: 'Đơn của bạn đã sẵn sàng' };
const ANH_TIN = '/anh/bieu-tuong-192.png';
const MA_DON = /^[A-Za-z0-9_-]{1,64}$/;
const chuoiCo = (x) => (typeof x === 'string' && x.trim() ? x : '');
const maDon = (x) => (typeof x === 'string' && MA_DON.test(x) ? x : '');
const MO = /^[a-z_]{1,20}(:[A-Za-z0-9_-]{1,64})?$/; // dạng `mo` (danh sách đủ ở src/moTin.js; mã ≤ 64 = MA_MO_TOI_DA của POS)
const ID_TIN = /^[A-Za-z0-9_-]{1,64}$/;
const moTin = (x) => (typeof x === 'string' && MO.test(x) ? x : '');
const idTin = (x) => { const s = Number.isInteger(x) && x > 0 ? String(x) : typeof x === 'string' ? x : ''; return ID_TIN.test(s) ? s : ''; };

async function chuMacDinh() {
  try {
    const r = await (await caches.open(KHO)).match(CHU_TIN);
    const c = r ? await r.json() : null;
    if (c && chuoiCo(c.tieuDe)) return { tieuDe: c.tieuDe, noiDung: chuoiCo(c.noiDung) };
  } catch { /* kho hỏng: dùng chữ dự phòng */ }
  return CHU_DU_PHONG;
}

/** Dữ liệu đẩy → { tieuDe, noiDung, ma, mo, tin }. JSON hỏng → tin mặc định KHÔNG mã; thiếu tiêu đề → tiêu đề / nội dung mặc định, giữ mã hợp lệ.
 *  Tin ưu đãi (`loai` khuyen_mai) mà `mo` lạ → mo 'trang_chu' (hợp đồng: `mo` lạ → Trang chủ), vẫn báo chạm. */
async function docTin(data) {
  let d = null;
  try { d = data ? data.json() : null; } catch { /* JSON hỏng */ }
  if (!d || typeof d !== 'object') return { ...(await chuMacDinh()), ma: '', mo: '', tin: '' };
  const ma = maDon(d.ma_don), tin = idTin(d.id), mo = moTin(d.mo) || (d.loai !== 'don_san_sang' && (d.loai === 'khuyen_mai' || (typeof d.mo === 'string' && d.mo)) ? 'trang_chu' : ''); // `mo` lạ → Trang chủ (App kiểm đủ)
  if (d.loai === 'dang_nhap_quay') return { tieuDe: chuoiCo(d.tieu_de) || CHU_DU_PHONG.tieuDe, noiDung: chuoiCo(d.noi_dung), ma: '', mo: '', tin: '', hop: true }; // v73: đăng nhập bằng mã tại quầy → hộp tin
  return chuoiCo(d.tieu_de) ? { tieuDe: d.tieu_de, noiDung: chuoiCo(d.noi_dung), ma, mo, tin } : { ...(await chuMacDinh()), ma, mo, tin };
}

self.addEventListener('push', (e) => {
  e.waitUntil(docTin(e.data).then((t) => self.registration.showNotification(t.tieuDe, { body: t.noiDung, icon: ANH_TIN, ...(t.ma ? { tag: t.ma } : t.tin ? { tag: `tin-${t.tin}` } : {}),
    data: { ma_don: t.ma, ...(t.mo ? { mo: t.mo, tin: t.tin } : {}), ...(t.hop ? { hop: true } : {}) } })));
});

/** Chỗ mở khi chạm tin: có `mo` → /trangchu?mo=&tin= (App mở theo `mo`); đơn → /don/<mã>; lạ → Trang chủ. */
function duongCham(dl) {
  const d = dl || {};
  if (d.hop === true) return '/thongbao';
  if (moTin(d.mo)) { const q = new URLSearchParams({ mo: d.mo }); if (idTin(d.tin)) q.set('tin', d.tin); return `/trangchu?${q}`; }
  return maDon(d.ma_don) ? `/don/${d.ma_don}` : '/trangchu';
}

/** Mở chỗ của tin: có cửa sổ App (cùng miền) → focus + chuyển tới; không có / không chuyển được → mở cửa sổ mới. */
async function moDon(dl) {
  const url = new URL(duongCham(dl), self.location.origin).href;
  const ds = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  const cuaSo = ds.find((c) => new URL(c.url).origin === self.location.origin);
  if (cuaSo) {
    try { await cuaSo.focus(); await cuaSo.navigate(url); return; } catch { /* cửa sổ không do sw này điều khiển */ }
  }
  await self.clients.openWindow(url);
}

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(moDon(e.notification.data));
});

self.addEventListener('message', (e) => {
  if (!e.data || e.data.loai !== 'chuTin' || !chuoiCo(e.data.tieuDe)) return;
  const c = { tieuDe: e.data.tieuDe.slice(0, 80), noiDung: chuoiCo(e.data.noiDung).slice(0, 200) };
  e.waitUntil(caches.open(KHO).then((k) => k.put(CHU_TIN, new Response(JSON.stringify(c), { headers: { 'content-type': 'application/json' } }))).catch(() => {}));
});
