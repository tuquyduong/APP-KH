#!/usr/bin/env node
// THỬ KH-VI-HUY-HIEU — Mã thành viên: nút chữ "Thêm vào Ví Apple" thay bằng HUY HIỆU GỐC tiếng Việt của Apple (chủ quán chốt 12.12, phiếu KH-IOS-NHO mục A).
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): tệp huy hiệu đúng bản gốc (sha256 + cỡ + khung), nguồn ManQR.jsx, CSS nút trong suốt / không mờ, danh mục /admin.
// Phần 2 (Chromium; không có Playwright / KHONG_TRINH_DUYET=1 → "BỎ QUA", không tính ca): App thật, Capacitor GIẢ khung v2 + /toi the_vi: true — ảnh hiện đúng cỡ,
//   nút trong suốt, bấm → TQDKhung.themTheVi, đang chờ KHÔNG mờ, xong → câu ip.vi.xong; khung v1 / web / the_vi false → không nút; ảnh 375 / 390 / 430 (LUU_ANH=<thư mục>).
// Chạy: node cong_cu/thu_KHVIHUYHIEU.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const doc = (f) => boCT(docTho(f));
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const J = (x) => JSON.stringify(x);

const TEP_HUY_HIEU = 'public/huy_hieu/them_vao_vi_apple_vi.svg';
const DUONG_HUY_HIEU = '/huy_hieu/them_vao_vi_apple_vi.svg';
const SHA_HUY_HIEU = 'aa0e77ffd634c95e916b2f5f3e50e4c0e5e9ff990c28e9eb3879bc78cd2e0276';
const CO_HUY_HIEU = 20127;
const TI_LE = 88.387 / 34.794; // khung gốc của Apple
const CHU_ALT = 'Thêm vào Ví Apple';

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 400) : ''}`); }
};
const thu = async (ten, f) => { try { const [dung, them] = [].concat(await f()); k(ten, dung, them); } catch (e) { k(ten, false, String(e && e.stack).split('\n').slice(0, 2).join(' ')); } };

// Các khối CSS có bộ chọn chứa `chon` (bỏ chú thích): [{ chon, than }]
function khoiCss(css, chon) {
  const ra = [];
  for (const m of boCT(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)) if (m[1].includes(chon)) ra.push({ chon: m[1].trim(), than: m[2] });
  return ra;
}

(async () => {
  console.log('Phần 1 — tệp huy hiệu, nguồn ManQR.jsx, CSS, danh mục');
  const tho = (() => { try { return fs.readFileSync(path.join(GOC, TEP_HUY_HIEU)); } catch { return null; } })();
  k('A2 tệp huy hiệu có ở public/huy_hieu/them_vao_vi_apple_vi.svg, ĐÚNG bản gốc Apple: 20127 byte, sha256 aa0e77ff…2e0276 (không sửa byte nào)',
    !!tho && tho.length === CO_HUY_HIEU && crypto.createHash('sha256').update(tho).digest('hex') === SHA_HUY_HIEU, tho ? `${tho.length} byte, ${crypto.createHash('sha256').update(tho).digest('hex')}` : 'không có tệp');
  {
    const s = tho ? tho.toString('utf8') : '';
    const vb = (/viewBox="([^"]+)"/.exec(s) || [])[1] || '';
    const so = vb.trim().split(/[\s,]+/).map(Number);
    k('A2 khung huy hiệu 88,387 × 34,794 (viewBox) — App chỉ đổi cỡ theo đúng tỉ lệ này', so.length === 4 && Math.abs(so[2] - 88.387) < 0.001 && Math.abs(so[3] - 34.794) < 0.001, vb);
  }

  const qr = doc('src/pages/ManQR.jsx');
  const nut = (/<button[^>]*className="[^"]*qr-vi-nut[^"]*"[^>]*>([\s\S]*?)<\/button>/.exec(qr) || []);
  const moNut = (/<button[^>]*className="[^"]*qr-vi-nut[^"]*"[^>]*>/.exec(qr) || [''])[0];
  k('A1 nút Ví chứa <img src={HUY_HIEU_VI}> với HUY_HIEU_VI = "/huy_hieu/them_vao_vi_apple_vi.svg" (đúng tệp trong public/)',
    new RegExp(`const HUY_HIEU_VI = '${DUONG_HUY_HIEU.replace(/[/.]/g, '\\$&')}';`).test(qr) && /^<img src=\{HUY_HIEU_VI\} alt=\{nd\('ip\.vi\.nut'\)\} \/>$/.test((nut[1] || '').trim()), nut[0] || 'không thấy nút qr-vi-nut');
  k('A1 alt của ảnh + aria-label của nút = chữ /admin ip.vi.nut; nút giữ data-nd ip.vi.nut (ndDau) để sửa ở /admin',
    /aria-label=\{nd\('ip\.vi\.nut'\)\}/.test(moNut) && /\{\.\.\.ndDau\('ip\.vi\.nut'\)\}/.test(moNut) && /alt=\{nd\('ip\.vi\.nut'\)\}/.test(nut[1] || ''), moNut);
  k('A1 KHÔNG còn chữ trần trong nút (không {nd(\'ip.vi.nut\')} làm con, không chữ thẳng)', !!nut[1] && !/>\s*\{nd\(/.test(nut[0]) && !/[A-Za-zÀ-ỹ]/.test((nut[1] || '').replace(/<img[^>]*\/>/, '')), nut[1]);
  k('A1 nút vẫn gọi bam (→ themTheVi(docToken() || \'\')), disabled={dang}; dòng báo bao bên dưới giữ; điều kiện hiện giữ (khung v2 + the_vi === true + hien.ip.vi)',
    /onClick=\{bam\}/.test(moNut) && /disabled=\{dang\}/.test(moNut) && /themTheVi\(docToken\(\) \|\| ''\)/.test(qr)
    && /\{bao && <Chu k=\{bao\} as="div" className="care-disclaimer qr-chu" role="status" \/>\}/.test(qr) && /\{v2 && khach\.the_vi === true && ndHien\('hien\.ip\.vi'\) && <NutVi \/>\}/.test(qr), moNut);
  k('A3 đang xử lý báo bằng DÒNG CHỮ (huy hiệu không mờ): bấm → datBao(\'ip.vi.dang\'); xong / lỗi thay câu; Huỷ (HUY) / không kết quả → xoá câu',
    /datDang\(true\); datBao\('ip\.vi\.dang'\);/.test(qr) && /else datBao\(r\.loi && r\.loi !== 'HUY' \? LOI_VI\[r\.ma\] \|\| LOI_VI\[r\.loi\] \|\| 'ip\.vi\.loi' : ''\);/.test(qr));
  k('A3 nút KHÔNG mang kiểu checkout-btn (nền xanh / viền / bóng của nút chính) — chỉ lớp qr-vi-nut', /className="qr-vi-nut"/.test(moNut) && !/checkout-btn/.test(moNut), moNut);

  const css = docTho('src/giaoDien/giaoDien.css');
  const nutCss = khoiCss(css, '.qr-vi-nut').filter((x) => !/:disabled|img/.test(x.chon));
  const tat = khoiCss(css, '.qr-vi-nut:disabled'), anh = khoiCss(css, '.qr-vi-nut img');
  const than = nutCss.map((x) => x.than).join(';');
  k('A3 CSS nút bọc TRONG SUỐT: background:none, border:0, box-shadow:none; căn giữa (flex + justify-content:center, margin auto)',
    /background:\s*none/.test(than) && /border:\s*0\b/.test(than) && /box-shadow:\s*none/.test(than) && /justify-content:\s*center/.test(than) && /margin:\s*0 auto/.test(than), than);
  {
    const pad = Number((/padding:\s*(\d+)px\s*[;}]?/.exec(than) || [])[1]);
    k('A3 khoảng trống quanh huy hiệu ≥ 6px (≥ 0,1 × cao 44px)', pad >= 6, String(pad));
  }
  k('A3 (soát v1) chạm không phủ lớp xám lên huy hiệu: -webkit-tap-highlight-color:transparent trên nút', /-webkit-tap-highlight-color:\s*transparent/.test(than), than);
  k('A3 ảnh cao 44px, rộng auto (giữ tỉ lệ), không kéo méo', anh.length === 1 && /height:\s*44px/.test(anh[0].than) && /width:\s*auto/.test(anh[0].than) && !/object-fit:\s*(fill|cover)/.test(anh[0].than), J(anh));
  k('A3 đang xử lý (disabled) KHÔNG mờ: .qr-vi .qr-vi-nut:disabled{ opacity:1 } (đè button:disabled{opacity:.45} chung)', tat.some((x) => /^\.qr-vi \.qr-vi-nut:disabled$/.test(x.chon) && /opacity:\s*1\b/.test(x.than)), J(tat));
  {
    const moi = [];
    for (const f of fs.readdirSync(path.join(GOC, 'src/giaoDien')).filter((x) => x.endsWith('.css'))) for (const x of khoiCss(docTho(`src/giaoDien/${f}`), 'qr-vi')) moi.push(x);
    const sai = moi.filter((x) => /\b(filter|transform|animation|transition|rotate)\s*:|opacity:\s*(0?\.\d+|0)\b|box-shadow:\s*(?!none)|border:\s*(?!0\b)|background(-color)?:\s*(?!none)/.test(x.than));
    k('A3 không chỗ nào thêm filter / opacity < 1 / bóng / viền / nền / xoay / chuyển động cho nút hoặc huy hiệu (mọi tệp src/giaoDien)', moi.length >= 3 && sai.length === 0, J(sai));
  }

  {
    const IDX = await nap('src/noiDung/nd/index.js').catch(() => null);
    const ds = IDX && (IDX.DANH_MUC || []);
    const m = ds && ds.find((x) => x.khoa === 'ip.vi.nut');
    k('A4 mục /admin ip.vi.nut GIỮ (loại chu, mặc định "Thêm vào Ví Apple"), tên đổi: "… chữ đọc cho người khiếm thị (huy hiệu Ví Apple)"',
      !!m && m.loai === 'chu' && m.macDinh === CHU_ALT && /chữ đọc cho người khiếm thị \(huy hiệu Ví Apple\)/.test(m.ten), J(m));
    const dg = ds && ds.find((x) => x.khoa === 'ip.vi.dang');
    k('A4 mục MỚI ip.vi.dang ("Đang tải thẻ hội viên…", nhóm App iPhone) — câu đang xử lý sửa được ở /admin', !!dg && dg.loai === 'chu' && dg.man === 'App iPhone' && /Đang tải thẻ/.test(dg.macDinh), J(dg));
    const MN = await nap('src/noiDung/manNhom.js').catch(() => null);
    const nhom = MN && MN.NHOM_THEO_TRANG;
    const qrNhom = nhom && (nhom.qr || []);
    k('A4 mục tới được ở /admin: tuyến Mã thành viên (qr) gắn nhóm "App iPhone" (Chữ của màn này) — Tìm chữ tìm toàn danh mục', !!m && m.man === 'App iPhone' && qrNhom.includes('App iPhone'), J(qrNhom));
  }
  {
    const H = require(path.join(GOC, 'cong_cu/ha_no_chu.js'));
    const no = H.docNo(GOC) || {};
    k('A5 K10: ManQR.jsx không thêm chữ tiếng Việt viết thẳng (số đếm ≤ số nợ)', H.demChuCung(docTho('src/pages/ManQR.jsx')) <= (no['src/pages/ManQR.jsx'] || 0), `${H.demChuCung(docTho('src/pages/ManQR.jsx'))} / ${no['src/pages/ManQR.jsx'] || 0}`);
  }
  {
    const kt = docTho('kiem_tra_truoc_khi_giao.js');
    const quet = (/const tepGiaoDien = ([^\n]+)/.exec(kt) || [])[1] || '';
    k('A5 K9 không quét public/*.svg (chỉ src/, index.html, public/manifest.webmanifest) → huy hiệu Apple KHÔNG cần ngoại lệ, không nới cả thư mục',
      /quet\('src'\)/.test(quet) && !/public\/huy_hieu|quet\('public'\)/.test(quet) && !/public\/huy_hieu/.test(kt), quet);
  }

  console.log('Phần 2 — Chromium (App thật, Capacitor giả khung v2, /toi the_vi)');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET !== '1') { try { pw = require('playwright'); } catch { /* không có */ } } // CLAUDE.md §9
  if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này (hoặc KHONG_TRINH_DUYET=1) — các ca trình duyệt CHƯA chạy');
  else await trinhDuyet(pw, tho);

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

// ── Capacitor giả trong trang (addInitScript): ghi mọi lời gọi vào window.__ghi; hàm 11 giữ lời tới khi bài gọi window.__xongVi() ──
function capTrang(cfg) {
  const S = { cau_noi: 2, ...cfg };
  const ghi = [];
  window.__ghi = ghi;
  const P = (ten, f) => (t) => { ghi.push({ ten, t: t === undefined ? null : JSON.parse(JSON.stringify(t)) }); return Promise.resolve(f ? f(t) : {}); };
  const dang = (p) => (ev) => { ghi.push({ ten: `${p}.addListener`, t: ev }); return Promise.resolve({ remove() {} }); };
  window.Capacitor = {
    isNativePlatform: () => true, getPlatform: () => 'ios',
    Plugins: {
      TQDKhung: {
        thongTin: P('TQDKhung.thongTin', () => ({ cau_noi: S.cau_noi, phien_ban_app: '1.2.0', ma_goi_web: 'abcdef0123' })), goiSanSang: P('TQDKhung.goiSanSang'),
        themTheVi: P('TQDKhung.themTheVi', () => new Promise((x) => { window.__xongVi = () => x(S.huy ? { loi: 'HUY' } : { da_them: true }); })),
      },
      LocalNotifications: {
        checkPermissions: P('LN.check', () => ({ display: 'granted' })), getPending: P('LN.getPending', () => ({ notifications: [] })),
        cancel: P('LN.cancel'), schedule: P('LN.schedule'), addListener: dang('LN'),
      },
      PushNotifications: { checkPermissions: P('PN.check', () => ({ receive: 'prompt' })), addListener: dang('PN') },
      AppLauncher: { openUrl: P('AL.openUrl', () => ({ completed: true })) },
      App: { addListener: dang('App') },
    },
  };
}

async function trinhDuyet(pw, tho) {
  const esbuild = require('esbuild');
  const chung = { bundle: true, write: false, outdir: path.join(GOC, '.nhap_thu'), format: 'iife', jsx: 'automatic', logLevel: 'silent', external: ['/anh/*', '/fonts/*', '/huy_hieu/*'],
    loader: { '.json': 'json', '.svg': 'dataurl', '.webp': 'dataurl', '.png': 'dataurl', '.woff2': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' } };
  const kq = esbuild.buildSync({ ...chung, entryPoints: [path.join(GOC, 'src/main.jsx')] }).outputFiles;
  const goi = kq.find((f) => f.path.endsWith('.js')).text, css = (kq.find((f) => f.path.endsWith('.css')) || { text: '' }).text;
  const html = doc('index.html').replace(/<script type="module" src="\/src\/main.jsx"><\/script>/, '<script src="/bundle.js"></script>').replace(/<link[^>]*(googleapis|gstatic|preload)[^>]*>/g, '').replace('</head>', '<link rel="stylesheet" href="/bundle.css"></head>');
  const LM = await nap('src/luuMay.js');
  const SDT = '0901234567', GOC_URL = 'https://kh.test';
  const trinh = await pw.chromium.launch();

  async function ca(ten, { rong = 390, khung = { cau_noi: 2 }, theVi = true } = {}, chay) {
    const ctx = await trinh.newContext({ ignoreHTTPSErrors: true, viewport: { width: rong, height: 844 }, deviceScaleFactor: 2, timezoneId: 'Asia/Ho_Chi_Minh' });
    const t = await ctx.newPage(), loi = [];
    t.on('pageerror', (e) => loi.push(e.message)); t.on('dialog', (d) => d.dismiss());
    await t.addInitScript(({ luu }) => {
      if (!sessionStorage.getItem('da_gieo')) { sessionStorage.setItem('da_gieo', '1'); for (const [x, v] of Object.entries(luu)) localStorage.setItem(x, v); }
      sessionStorage.setItem('kh_da_xem_man_dau', '1'); // bỏ màn mở (ManDau) để chụp đúng màn Mã thành viên
    }, { luu: { kh_token: 'tok-' + SDT, kh_chu: LM.dauVet(SDT) } });
    if (khung) await t.addInitScript(capTrang, khung);
    await t.route(`${GOC_URL}/**`, async (r) => {
      const p = new URL(r.request().url()).pathname, json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (p === '/bundle.css') return r.fulfill({ contentType: 'text/css', body: css });
      if (p === DUONG_HUY_HIEU) return r.fulfill({ contentType: 'image/svg+xml', body: tho }); // đúng tệp trong public/ (bản dựng chép nguyên)
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: html });
      if (p === '/api/kh/toi') return json(200, { khach: { sdt: SDT, ten: 'Khách thử', ngay_tao: '2026-01-01 00:00:00', qr: 'QR-THU-0901', the_vi: theVi } });
      return json(500, { error: 'chưa giả', code: 'LOI_GIA' });
    });
    try { await chay(t, loi); } catch (e) { k(`ca "${ten}" chạy không lỗi`, false, String(e && e.message).split('\n').slice(0, 3).join(' | ')); } finally { await ctx.close(); }
  }
  const mo = async (t) => { await t.goto(GOC_URL + '/mathanhvien'); await t.waitForSelector('.phone'); await t.waitForSelector('.khung-qr svg'); };
  const chup = async (t, ten) => { if (process.env.LUU_ANH) { fs.mkdirSync(process.env.LUU_ANH, { recursive: true }); await t.screenshot({ path: path.join(process.env.LUU_ANH, `${ten}.png`) }); } };
  const doKieu = (t) => t.evaluate(() => {
    const n = document.querySelector('.qr-vi-nut'), a = n && n.querySelector('img');
    if (!n || !a) return null;
    const cn = getComputedStyle(n), ca = getComputedStyle(a), rn = n.getBoundingClientRect(), ra = a.getBoundingClientRect(), rk = document.querySelector('.qr-vi').getBoundingClientRect();
    return {
      cham: cn.webkitTapHighlightColor, nen: cn.backgroundColor, anhNen: cn.backgroundImage, vien: [cn.borderTopWidth, cn.borderRightWidth, cn.borderBottomWidth, cn.borderLeftWidth], bong: cn.boxShadow, mo: cn.opacity, locN: cn.filter,
      anhMo: ca.opacity, loc: ca.filter, xoay: ca.transform, dong: ca.animationName, anhBong: ca.boxShadow, anhVien: ca.borderTopWidth,
      cao: ra.height, rong: ra.width, xong: a.complete && a.naturalWidth > 0, src: a.getAttribute('src'), alt: a.getAttribute('alt'), aria: n.getAttribute('aria-label'), dataNd: n.getAttribute('data-nd'),
      chu: n.innerText.trim(), dem: [ra.left - rn.left, rn.right - ra.right, ra.top - rn.top, rn.bottom - ra.bottom], giua: Math.abs((ra.left + ra.right) / 2 - (rk.left + rk.right) / 2),
      tat: n.disabled, phai: rn.right, man: innerWidth, sw: document.documentElement.scrollWidth,
    };
  });

  for (const rong of [375, 390, 430]) {
    await ca(`v2_${rong}`, { rong }, async (t, loi) => {
      await mo(t);
      await t.waitForSelector('.qr-vi-nut img');
      await t.waitForFunction(() => { const a = document.querySelector('.qr-vi-nut img'); return a && a.complete && a.naturalWidth > 0; }, null, { timeout: 5000 }).catch(() => {});
      const d = await doKieu(t);
      k(`B1 ${rong}px khung v2 + the_vi: nút Ví là ẢNH huy hiệu ${DUONG_HUY_HIEU} (tải được), alt + aria-label "${CHU_ALT}", data-nd ip.vi.nut, không chữ trần`,
        !!d && d.xong && d.src === DUONG_HUY_HIEU && d.alt === CHU_ALT && d.aria === CHU_ALT && d.dataNd === 'ip.vi.nut' && d.chu === '', J(d));
      k(`B2 ${rong}px huy hiệu cao 44px, rộng đúng tỉ lệ Apple (≈ ${(44 * TI_LE).toFixed(1)}px), không méo`, !!d && Math.abs(d.cao - 44) < 0.6 && Math.abs(d.rong - 44 * TI_LE) < 1, d && `${d.rong} × ${d.cao}`);
      k(`B3 ${rong}px nút bọc trong suốt (nền rgba(0,0,0,0), không ảnh nền, viền 0, không bóng, không lớp xám khi chạm), huy hiệu không filter / opacity / xoay / chuyển động / bóng / viền`,
        !!d && d.nen === 'rgba(0, 0, 0, 0)' && d.anhNen === 'none' && d.vien.every((x) => x === '0px') && d.bong === 'none' && d.mo === '1' && d.locN === 'none' && d.cham === 'rgba(0, 0, 0, 0)'
        && d.anhMo === '1' && d.loc === 'none' && d.xoay === 'none' && d.dong === 'none' && d.anhBong === 'none' && d.anhVien === '0px', J(d));
      k(`B4 ${rong}px khoảng trống quanh huy hiệu ≥ 6px mỗi phía; căn giữa; không tràn ngang`, !!d && d.dem.every((x) => x >= 6 - 0.01) && d.giua < 1 && d.phai <= d.man + 1 && d.sw <= d.man + 1, J(d && { dem: d.dem, giua: d.giua, sw: d.sw }));
      await t.locator('.qr-vi').scrollIntoViewIfNeeded();
      await chup(t, `ma-thanh-vien-huy-hieu_${rong}`);
      k(`B9 ${rong}px không lỗi JS`, loi.length === 0, loi.join(' | '));
    });
  }
  await ca('v2_bam', {}, async (t, loi) => {
    await mo(t);
    await t.waitForSelector('.qr-vi-nut img');
    await t.locator('.qr-vi-nut').click();
    await t.waitForFunction(() => !!window.__xongVi, null, { timeout: 5000 });
    const d = await doKieu(t);
    const g = await t.evaluate(() => window.__ghi.filter((x) => x.ten === 'TQDKhung.themTheVi'));
    k('B5 bấm huy hiệu → TQDKhung.themTheVi ĐÚNG MỘT lần, { duong_dan: "/api/kh/the-vi", token } (hàm 11 không đổi)', g.length === 1 && g[0].t.duong_dan === '/api/kh/the-vi' && g[0].t.token === 'tok-0901234567', J(g));
    const baoDang = await t.locator('.qr-vi [role=status]').innerText().catch(() => '');
    k('B6 đang chờ Ví (disabled): nút + huy hiệu KHÔNG mờ (opacity 1), không filter — báo bằng dòng chữ "Đang tải thẻ hội viên…" (data-nd ip.vi.dang)', !!d && d.tat === true && d.mo === '1' && d.anhMo === '1' && d.loc === 'none' && d.locN === 'none'
      && /Đang tải thẻ hội viên/.test(baoDang) && (await t.locator('.qr-vi [role=status][data-nd="ip.vi.dang"]').count()) === 1, J({ d, baoDang }));
    await t.locator('.qr-vi').scrollIntoViewIfNeeded();
    await chup(t, 'ma-thanh-vien-huy-hieu-dang_390');
    await t.locator('.qr-vi-nut').click({ force: true });
    await t.waitForTimeout(200);
    k('B5 bấm thêm trong lúc chờ → không gọi lần hai', (await t.evaluate(() => window.__ghi.filter((x) => x.ten === 'TQDKhung.themTheVi').length)) === 1);
    await t.evaluate(() => window.__xongVi());
    await t.locator('.qr-vi [role=status]').waitFor();
    const bao = await t.locator('.qr-vi [role=status]').innerText();
    const sau = await doKieu(t);
    k('B7 xong → câu "Đã thêm thẻ hội viên vào Ví của iPhone." (ip.vi.xong) dưới huy hiệu; nút bấm lại được', /Đã thêm thẻ hội viên vào Ví/.test(bao) && !!sau && sau.tat === false, bao);
    await chup(t, 'ma-thanh-vien-huy-hieu-xong_390');
    k('B9 không lỗi JS', loi.length === 0, loi.join(' | '));
  });
  await ca('v2_huy', { khung: { cau_noi: 2, huy: true } }, async (t, loi) => {
    await mo(t);
    await t.locator('.qr-vi-nut').click();
    await t.waitForFunction(() => !!window.__xongVi, null, { timeout: 5000 });
    await t.evaluate(() => window.__xongVi());
    await t.waitForTimeout(300);
    k('B7 khách đóng bảng Ví (HUY) → im lặng: câu "Đang tải…" biến mất, không câu lỗi; nút bấm lại được', (await t.locator('.qr-vi [role=status]').count()) === 0 && !(await t.locator('.qr-vi-nut').isDisabled()));
    k('B9 không lỗi JS', loi.length === 0, loi.join(' | '));
  });
  for (const [ten, opt] of [['khung v1', { khung: { cau_noi: 1 } }], ['web (ngoài App iPhone)', { khung: null }], ['khung v2 + the_vi false', { theVi: false }]]) {
    await ca(ten, opt, async (t) => {
      await mo(t);
      await t.waitForTimeout(600);
      k(`B8 đối chứng ${ten}: KHÔNG có nút / huy hiệu Ví (như cũ)`, (await t.locator('.qr-vi').count()) === 0 && (await t.locator(`img[src="${DUONG_HUY_HIEU}"]`).count()) === 0);
    });
  }
  await trinh.close();
}
