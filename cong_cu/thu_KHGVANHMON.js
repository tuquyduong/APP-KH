#!/usr/bin/env node
// THỬ KH-GV-ANH-MON — khối Giờ vàng (tab Ưu đãi), chủ quán 12.12: 15:53 chọn 4 món (Trà Minh Mục, Đào giao, Cà phê muối, Tàu hũ bát bảo); 16:37 CHỐT: ảnh 4 món ghép sẵn (Canva) MỜ
// bên phải + đồng hồ vàng (E3) góc phải trên — hai hình RIÊNG, mỗi hình thay / tắt riêng ở /admin (`ud.gv.anh` + `hien.ud.gv.anh`, `ud.gv.dongho` + `hien.ud.gv.dongho`).
// Ảnh món = ảnh ĐẦU của `ud.gv.anh` (macDinh /anh/gio_vang_mac_dinh.png; xoá hết = không ảnh). Gỡ luật ảnh món nhóm trà / topping / tàu phớ (14:51) và lớp nhiều ảnh tròn .gv-mh.
// Phần 1 nguồn + danh mục /admin (không trình duyệt) · Phần 2 App thật trong Chromium + POS giả (viec/KH-THU-TONG-1/pos_gia.js) — KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA.
// Chạy: node cong_cu/thu_KHGVANHMON.js → "n đạt · m hỏng". LUU_ANH_DIR=<thư mục> → lưu ảnh.
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const J = (x) => JSON.stringify(x);
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const thu = (f) => { try { return f(); } catch (e) { return `LỖI ${e && e.message}`; } };
const than = (nguon, ten) => { const i = nguon.indexOf(`function ${ten}(`); if (i < 0) return ''; const j = nguon.indexOf('\nfunction ', i + 10), x = nguon.indexOf('\nexport ', i + 10); return nguon.slice(i, Math.min(...[j, x].filter((n) => n > 0), nguon.length)); };
let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }

const ANH_MD = '/anh/gio_vang_mac_dinh.png', DH_MD = '/anh/dong_ho_gv.svg';
// Kích thước PNG đọc từ đầu tệp (IHDR) — không thư viện
const coPng = (f) => { try { const b = fs.readFileSync(f); return b.slice(1, 4).toString() === 'PNG' ? { w: b.readUInt32BE(16), h: b.readUInt32BE(20), kb: Math.round(b.length / 1024) } : null; } catch { return null; } };

(async () => {
  console.log('Phần 1 — nguồn, danh mục /admin');
  const IDX = await nap('src/noiDung/nd/index.js'), MN = await nap('src/noiDung/manNhom.js'), ND = await nap('src/noiDung/nd.js'), ML = await nap('src/menuLoc.js');
  const DM = Object.fromEntries((IDX.DANH_MUC || []).map((m) => [m.khoa, m])), m = DM['ud.gv.anh'] || {}, dh = DM['ud.gv.dongho'] || {};
  const png = coPng(path.join(GOC, 'public', ANH_MD)), svg = docTho(path.join('public', DH_MD));
  k('A1 hình mặc định có trong App: public/anh/gio_vang_mac_dinh.png là PNG 392 × 294 (ảnh 4 món chủ quán ghép), ≤ 400 KB; public/anh/dong_ho_gv.svg là SVG 34 × 34, không script / liên kết',
    !!png && png.w === 392 && png.h === 294 && png.kb <= 400 && /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="34" height="34"/.test(svg) && !/<script|\bon\w+=|href|<foreignObject/i.test(svg), J(png));
  k('A1 mục /admin ud.gv.anh (ảnh món): nhóm "Ưu đãi", danh sách trường ảnh, macDinh MỘT ảnh mặc định; tên nói rõ "ảnh đầu danh sách … xoá hết = không ảnh"',
    m.man === 'Ưu đãi' && m.loai === 'danhsach' && J(m.truong) === J({ anh: 'anh' }) && J(m.macDinh) === J([{ anh: ANH_MD }]) && !m.khoaBoi
    && /^Khối Giờ vàng · ảnh món \(ảnh đầu danh sách, hiện mờ bên phải; mặc định ảnh 4 món Trà Minh Mục, Đào giao, Cà phê muối, Tàu hũ bát bảo.*xoá hết = không ảnh\)$/.test(m.ten || ''), J(m));
  k('A1 mục /admin ud.gv.dongho (đồng hồ): nhóm "Ưu đãi", loại ảnh vuông 1:1, macDinh /anh/dong_ho_gv.svg; công tắc RIÊNG hien.ud.gv.dongho và hien.ud.gv.anh (battat, mặc định bật)',
    dh.man === 'Ưu đãi' && dh.loai === 'anh' && dh.macDinh === DH_MD && dh.tiLe === '1:1' && !dh.khoaBoi && /^Khối Giờ vàng · đồng hồ vàng/.test(dh.ten || '')
    && ['hien.ud.gv.anh', 'hien.ud.gv.dongho'].every((x) => DM[x] && DM[x].loai === 'battat' && DM[x].macDinh === true && DM[x].man === 'Ưu đãi'), J([dh, DM['hien.ud.gv.dongho']]));
  k('A1 giá trị hợp lệ: ảnh món mặc định, TRỐNG (xoá ở /admin → không vẽ), ảnh kho /api/nd/anh/<sha256>; ảnh ngoài (http…) bị từ chối; đồng hồ thay bằng ảnh kho được',
    thu(() => ND.hopLe(m, m.macDinh)) === true && thu(() => ND.hopLe(m, [])) === true && thu(() => ND.hopLe(m, [{ anh: `/api/nd/anh/${'a'.repeat(64)}` }])) === true
    && thu(() => ND.hopLe(m, [{ anh: 'https://x.vn/a.png' }])) === false && thu(() => ND.hopLe(dh, `/api/nd/anh/${'b'.repeat(64)}`)) === true && thu(() => ND.hopLe(dh, 'https://x.vn/d.svg')) === false);
  k('A1 (soát vòng 1) ud.gv.anh có tiLe "tự do" — tải ảnh ghép lên /admin giữ nguyên tỉ lệ (không mặc định 1:1 cắt vuông); đồng hồ 1:1', m.tiLe === 'tự do' && dh.tiLe === '1:1', J([m.tiLe, dh.tiLe]));
  const bangSua = boCT(docTho('src/components/CheDoSuaBang.jsx'));
  k('A1 (soát vòng 1) nenAnh: trình duyệt không xuất WebP → ảnh có vùng trong suốt ép PNG (không JPEG ô đen), ảnh kín ép JPEG; tên tệp theo loại thật (duoiAnh)',
    // KH-DON-4: dò trong suốt một lần mỗi cỡ (coTrong nhớ theo cv.width) — luật PNG / JPEG giữ nguyên (thu_KHDON4 F2 chạy nenAnh thật với canvas giả)
    /if \(!b \|\| b\.type !== 'image\/webp'\) \{\s*if \(trong !== cv\.width\) \{ coTrong = coTrongSuot\(cv\); trong = cv\.width; \}\s*b = coTrong \? await ra\('image\/png'\) : await ra\('image\/jpeg', q\);\s*\}/.test(bangSua) && /taiAnhLen\(b, duoiAnh\(b\)\)/.test(bangSua)
    && /const coTrongSuot = \(cv\) =>/.test(bangSua));
  const ud = boCT(docTho('src/pages/UuDai.jsx')), hinh = than(ud, 'HinhGv'), ban = than(ud, 'BannerGioVang'), css = docTho('src/giaoDien/uu_dai_gon.css');
  k('A1 ảnh món = ảnh ĐẦU có đường của ud.gv.anh, KHÔNG rơi về ảnh khác (xoá hết = không vẽ); đồng hồ = ndAnh(ud.gv.dongho); không đường ảnh viết cứng ở màn',
    /<HinhGv khoa="ud\.gv\.anh" hien="hien\.ud\.gv\.anh" lop="gv-anh" anh=\{\(ndDs\('ud\.gv\.anh'\)\.find\(\(x\) => x && x\.anh\) \|\| \{\}\)\.anh\} \/>/.test(ban)
    && /<HinhGv khoa="ud\.gv\.dongho" hien="hien\.ud\.gv\.dongho" lop="gv-dongho" anh=\{ndAnh\('ud\.gv\.dongho'\)\} \/>/.test(ban) && !/gio_vang_mac_dinh|dong_ho_gv|ndMacDinh|\/anh\//.test(ud));
  k('A2 mỗi hình một công tắc riêng (ndHien(hien)); ảnh lỗi (onError) → bỏ hình (không ô ảnh hỏng)',
    /if \(!ndHien\(hien\) \|\| !anh \|\| loi === anh\) return null;/.test(hinh) && /onError=\{\(\) => datLoi\(anh\)\}/.test(hinh));
  k('A3 gỡ ghép ảnh món POS + lớp nhiều ảnh tròn: menuLoc không còn NHOM_MINH_HOA_GV / laMonMinhHoaGv / anhMinhHoaGv; không còn .gv-mh; UuDai không còn AnhPos; không còn ud.gv.mon',
    !ML.loiNap && !('anhMinhHoaGv' in ML) && !('NHOM_MINH_HOA_GV' in ML) && !('laMonMinhHoaGv' in ML) && !/gv-mh/.test(css + ud) && !/AnhPos/.test(ud) && !DM['ud.gv.mon'], ML.loiNap);
  k('B1 hai hình đặt THẲNG trong .rw-ban (không lớp bọc tạo isolation), trước lớp chữ; HinhGv trả đúng MỘT <img> có data-nd-nen + ndDau(khoa)',
    /<div className="rw-ban" \{\.\.\.bam\(mo\)\}>\s*<HinhGv [^\n]*\/>\s*<HinhGv [^\n]*\/>\s*<div className="rw-in">/.test(ban)
    && /return <img className=\{lop\} src=\{anh\} alt="" aria-hidden="true" decoding="async" data-nd-nen="" \{\.\.\.ndDau\(khoa\)\} onError=/.test(hinh) && !/<div|<span/.test(hinh));
  k('B1 CSS ảnh món đúng mẫu mock4 E3: right 2px, bottom −4px, cao 96%, rộng ≤ 60%, multiply, không nhận chạm, MỜ opacity .45 + blur(.6px) saturate(.85), mặt nạ ngang 0 → 30% (cả -webkit-)',
    /#rewards \.rw-ban \.gv-anh\{ position:absolute; right:2px; bottom:-4px; height:96%; width:auto; max-width:60%; object-fit:contain; object-position:right bottom; mix-blend-mode:multiply;\s*pointer-events:none; opacity:\.45; filter:blur\(\.6px\) saturate\(\.85\); -webkit-mask-image:linear-gradient\(90deg,transparent 0,#000 30%\); mask-image:linear-gradient\(90deg,transparent 0,#000 30%\); \}/.test(css));
  k('B1 CSS đồng hồ: 34 × 34, right 12px, top 10px, z-index 2, không nhận chạm, KHÔNG mờ (không opacity / filter); .rw-in vẫn z-index 2',
    /#rewards \.rw-ban \.gv-dongho\{ position:absolute; right:12px; top:10px; z-index:2; width:34px; height:34px; pointer-events:none; \}/.test(css) && !/\.gv-dongho\{[^}]*(opacity|filter)/.test(css)
    && /\.rw-in\{ position:relative; z-index:2;/.test(docTho('src/giaoDien/demo_2.css')));
  const cds = boCT(docTho('src/components/CheDoSua.jsx'));
  k('C1 kiemDanhMuc sạch; hai hình có data-nd + data-nd-nen; Chế độ sửa: CHỈ bút của lớp nền (data-nd-nen) sát nhau mới dời xuống (BUT_CACH) — bút mọi chỗ khác giữ nguyên (soát vòng 1)',
    J(thu(() => ND.kiemDanhMuc(IDX.DANH_MUC))) === '[]' && /const BUT_CACH = 26;/.test(cds)
    && /if \(laNen\) \{ while \(nen\.some\(\(b\) => Math\.abs\(b\.x - x\) < BUT_CACH && Math\.abs\(b\.y - y\) < BUT_CACH\)\) y \+= BUT_CACH; nen\.push\(\{ x, y \}\); \}/.test(cds) && !/ra\.some\(/.test(cds),
    J(thu(() => ND.kiemDanhMuc(IDX.DANH_MUC))).slice(0, 200));
  const nhomUd = thu(() => MN.nhomCuaTrang('uudai'));
  k('C2 mục tới được ở /admin: Đi tới màn Ưu đãi → Chữ của màn này có nhóm "Ưu đãi"; Tìm chữ "ảnh món" / "đồng hồ vàng" ra ud.gv.anh / ud.gv.dongho + công tắc',
    Array.isArray(nhomUd) && nhomUd.includes('Ưu đãi') && ['ảnh món', 'Tàu hũ bát bảo'].every((q) => thu(() => MN.timChu(IDX.DANH_MUC, q, (x) => x.macDinh).some((x) => x.khoa === 'ud.gv.anh')) === true)
    && ['ud.gv.dongho', 'hien.ud.gv.dongho'].every((kk) => thu(() => MN.timChu(IDX.DANH_MUC, 'đồng hồ vàng', (x) => x.macDinh).some((x) => x.khoa === kk)) === true), J(nhomUd));

  console.log('Phần 2 — App thật trong Chromium');
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else if (!PG) console.log('  BỎ QUA: không có POS giả');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

const VE_SUA = 've-thu-gv-anh'; // vé kho nội dung giả (Chế độ sửa /admin)

async function trinhDuyet(pw) {
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luu = process.env.LUU_ANH_DIR;
  if (luu) fs.mkdirSync(luu, { recursive: true });
  const anh = async (t, ten, khoi = false) => {
    if (!luu) return;
    if (khoi) await t.locator('#rewards .rw-ban').screenshot({ path: path.join(luu, ten) });
    else await t.screenshot({ path: path.join(luu, ten), fullPage: false });
  };
  async function may(ten, { rong = 390, cao = 844, dpr = 1, ban = null, sua = false, khongWebp = false } = {}, chay) {
    const pos = taoPos();
    Object.assign(pos.tinh, { dotCo: true, gv: 'CFM' }); // Giờ vàng 10:00 – 12:00 đang chạy (BAY_GIO 10:30), Cà phê Muối giảm 30%
    if (sua) pos.nd.ve.set(VE_SUA, 'linh');
    if (ban) { pos.nd.ban.push({ so_ban: 1, gia_tri: ban, ghi_chu: '', nguoi: 'linh', luc: '2026-12-11T09:00:00' }); pos.nd.dangChay = 1; }
    pos.khach.get('0909123456').qua_chao_mung = null; // không bảng quà chào mừng che màn
    const tok = pos.capToken('0909123456');
    const ctx = await trinh.newContext({ viewport: { width: rong, height: cao }, deviceScaleFactor: dpr, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript((x) => {
      localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
      if (!sessionStorage.getItem('gieo')) {
        sessionStorage.setItem('gieo', '1'); localStorage.setItem('kh_token', x.tok);
        if (x.ve) { sessionStorage.setItem('nd_ve', JSON.stringify({ ve: x.ve, het_han: '2026-12-31T23:00:00', quyen: ['nd_xem', 'nd_sua', 'nd_cap_nhat', 'nd_xuat_nhap'], nguoi: { ten_dang_nhap: 'linh', ten_hien: 'Chủ quán Linh' } })); sessionStorage.setItem('nd_sua', '1'); }
      }
    }, { tok, ve: sua ? VE_SUA : '' });
    // Như Safari: canvas.toBlob('image/webp') trả PNG (không xuất được WebP)
    if (khongWebp) await ctx.addInitScript(() => { const g = HTMLCanvasElement.prototype.toBlob; HTMLCanvasElement.prototype.toBlob = function (cb, loai, q) { return g.call(this, cb, loai === 'image/webp' ? 'image/png' : loai, q); }; });
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try { await chay(t, pos); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  const vaoUuDai = async (t) => { await t.goto(URL0 + '/uudai'); await t.locator('#rewards .rw-ban').first().waitFor(); await t.waitForTimeout(500); };
  const choAnh = (t) => t.waitForFunction(() => { const e = document.querySelector('#rewards .rw-ban .gv-anh'); return !!e && e.complete && e.naturalWidth > 0; }, null, { timeout: 6000 }).catch(() => {});
  const tranNgang = (t) => t.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  const doAnh = (t) => t.evaluate(() => {
    const b = document.querySelector('#rewards .rw-ban'), e = b && b.querySelector('.gv-anh'), d = b && b.querySelector('.gv-dongho'); if (!e) return null;
    const rd = d && d.getBoundingClientRect(), cd = d && getComputedStyle(d);
    const rb = b.getBoundingClientRect(), r = e.getBoundingClientRect(), c = getComputedStyle(e);
    const chu = [...b.querySelectorAll('.rw-in .rw-k, .rw-in .rw-h, .rw-in .rw-b')].map((x) => x.getBoundingClientRect());
    return {
      src: e.getAttribute('src') || '', tai: e.complete && e.naturalWidth > 0, conTruc: e.parentElement === b, blend: c.mixBlendMode, pe: c.pointerEvents, mn: c.maskImage || c.webkitMaskImage || '',
      trai: +((r.left - rb.left) / rb.width).toFixed(3), cao: +(r.height / b.clientHeight).toFixed(2), rong: +(r.width / rb.width).toFixed(2), phai: +(rb.right - r.right).toFixed(1),
      chuTren: chu.length === 3 && chu.every((x) => { const h = document.elementFromPoint(x.left + x.width / 2, x.top + x.height / 2); return !!h && !!h.closest('.rw-in'); }),
      catMep: getComputedStyle(b).overflow === 'hidden', hop: [r.left, r.top, r.width, r.height], op: +c.opacity, loc: c.filter,
      dh: d ? { src: d.getAttribute('src'), tai: d.complete && d.naturalWidth > 0, conTruc: d.parentElement === b, w: rd.width, h: rd.height, phai: +(rb.right - rd.right).toFixed(1), tren: +(rd.top - rb.top).toFixed(1),
        op: +cd.opacity, loc: cd.filter, pe: cd.pointerEvents, z: cd.zIndex,
        chuTrung: [...b.querySelectorAll('.rw-in .rw-k, .rw-in .rw-h')].every((x) => { const q = x.getBoundingClientRect(); return q.right <= rd.left || q.bottom <= rd.top || q.top >= rd.bottom; }) } : null,
    };
  });
  // Nền trắng của ảnh "nhân" vào nền khối: so điểm ảnh ở góc trên phải / trên trái hộp ảnh (vùng nền trắng của ảnh) khi CÓ ảnh và khi ẩn ảnh — lệch ≤ 10 mỗi kênh (không thấy ô trắng)
  const doHoa = async (t, hop) => {
    const chup = async () => (await t.screenshot()).toString('base64');
    const co = await chup();
    await t.evaluate(() => { document.querySelector('#rewards .gv-anh').style.visibility = 'hidden'; }); await t.waitForTimeout(80);
    const khong = await chup();
    await t.evaluate(() => { document.querySelector('#rewards .gv-anh').style.visibility = ''; });
    return t.evaluate(async ({ co, khong, hop }) => {
      const doc = async (b64) => { const im = new Image(); im.src = `data:image/png;base64,${b64}`; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); return { g, s: im.width / innerWidth }; };
      const A = await doc(co), B = await doc(khong);
      const [x, y, w] = hop, diem = [[x + w - 6, y + 3], [x + w * 0.9, y + 3]]; // hàng trên cùng của ảnh nguồn là nền trắng (253–254)
      return Math.max(...diem.map(([px, py]) => { const a = A.g.getImageData(Math.round(px * A.s), Math.round(py * A.s), 1, 1).data, b = B.g.getImageData(Math.round(px * B.s), Math.round(py * B.s), 1, 1).data; return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2])); }));
    }, { co, khong, hop });
  };
  // Tương phản như thu_KHUUDAIGON (14:51): ẩn màu chữ, chụp, mọi điểm ảnh nền sau hộp chữ "10:00 – 12:00", "giảm 30%" và chữ nút → tỉ lệ nhỏ nhất (WCAG)
  const tuongPhan = async (t) => {
    const hop = await t.evaluate(() => {
      const h = document.querySelector('#rewards .rw-h'), b = document.querySelector('#rewards .rw-b'), r = [];
      const w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { if (!n.textContent.trim()) continue; const g = document.createRange(); g.selectNodeContents(n); for (const x of g.getClientRects()) r.push({ ten: n.textContent.trim(), x: x.left, y: x.top, w: x.width, h: x.height, mau: getComputedStyle(n.parentElement).color }); }
      const rb = b.getBoundingClientRect(); r.push({ ten: 'nút', x: rb.left + rb.height / 2, y: rb.top + 3, w: rb.width - rb.height, h: rb.height - 6, mau: getComputedStyle(b).color });
      h.style.color = 'transparent'; b.style.color = 'transparent'; return r;
    });
    await t.waitForTimeout(150);
    const buf = await t.screenshot();
    await t.evaluate(() => { document.querySelector('#rewards .rw-h').style.color = ''; document.querySelector('#rewards .rw-b').style.color = ''; });
    return t.evaluate(async ({ b64, hop }) => {
      const im = new Image(); im.src = `data:image/png;base64,${b64}`; await im.decode();
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const s = im.width / innerWidth;
      const L = (r, gg, bb) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(bb); };
      return hop.map((h) => {
        const m = h.mau.match(/\d+(\.\d+)?/g).map(Number), Lt = L(m[0], m[1], m[2]);
        const d = g.getImageData(Math.round(h.x * s), Math.round(h.y * s), Math.max(1, Math.round(h.w * s)), Math.max(1, Math.round(h.h * s))).data; let min = 99;
        for (let i = 0; i < d.length; i += 4) { const Lb = L(d[i], d[i + 1], d[i + 2]); min = Math.min(min, (Math.max(Lt, Lb) + 0.05) / (Math.min(Lt, Lb) + 0.05)); }
        return { ten: h.ten, min: +min.toFixed(2) };
      });
    }, { b64: buf.toString('base64'), hop });
  };


  for (const [rong, cao] of [[390, 844], [360, 780], [430, 932], [820, 1180], [1280, 900]]) {
    await may(`khối Giờ vàng ${rong}`, { rong, cao, dpr: rong <= 430 ? 2 : 1 }, async (t) => {
      await vaoUuDai(t); await choAnh(t);
      const a = await doAnh(t);
      if (rong === 390) {
        k('B2 [390] ảnh món mặc định /anh/gio_vang_mac_dinh.png tải được, con TRỰC TIẾP của .rw-ban, multiply, MỜ (.45, blur .6px saturate .85), mặt nạ ngang, không nhận chạm',
          !!a && a.src === ANH_MD && a.tai && a.conTruc && a.blend === 'multiply' && a.op === 0.45 && /blur\(0\.6px\) saturate\(0\.85\)/.test(a.loc) && /linear-gradient/.test(a.mn) && a.pe === 'none', J(a));
        k('B2 [390] đồng hồ /anh/dong_ho_gv.svg tải được, con TRỰC TIẾP của .rw-ban, 34 × 34, cách phải 12 / trên 10, z-index 2, KHÔNG mờ, không nhận chạm',
          !!a && !!a.dh && a.dh.src === DH_MD && a.dh.tai && a.dh.conTruc && a.dh.w === 34 && a.dh.h === 34 && Math.abs(a.dh.phai - 12) <= 0.5 && Math.abs(a.dh.tren - 10) <= 0.5 && a.dh.z === '2'
          && a.dh.op === 1 && a.dh.loc === 'none' && a.dh.pe === 'none', J(a && a.dh));
        await anh(t, 'gv_390_dang_gio_vang.png');
      }
      k(`B2 [${rong}] ảnh món sát góc phải (cách mép phải ≤ 3 px), cao ≈ 96% khối, rộng ≤ 60%, mép trái ≥ 40% bề ngang khối; khối cắt mép; trang không tràn ngang`,
        !!a && a.tai && a.phai <= 3 && a.cao >= 0.9 && a.cao <= 1 && a.rong <= 0.6 && a.trai >= 0.4 && a.catMep && !(await tranNgang(t)), J(a && { phai: a.phai, cao: a.cao, rong: a.rong, trai: a.trai }));
      k(`B2 [${rong}] không đè chữ: tâm nhãn / khung giờ / nút trúng lớp chữ (.rw-in); đồng hồ không chạm chữ nhãn / khung giờ`, !!a && a.chuTren && !!a.dh && a.dh.chuTrung, J(a && { chuTren: a.chuTren, dh: a.dh && a.dh.chuTrung }));
      const lech = a ? await doHoa(t, a.hop) : 99;
      k(`B2 [${rong}] nền trắng của ảnh hoà vào nền khối (góc ảnh lệch ≤ 10 mỗi kênh so với nền khi ẩn ảnh — không thấy ô trắng)`, lech <= 10, lech);
      const tp = await tuongPhan(t);
      k(`B2 [${rong}] tương phản trên nền thật ≥ 4,5:1: "10:00 – 12:00", "giảm 30%", chữ nút`, tp.length >= 3 && /10:00 – 12:00/.test(tp.map((x) => x.ten).join(' ')) && /giảm 30 ?%/.test(tp.map((x) => x.ten).join(' '))
        && tp.some((x) => x.ten === 'nút') && tp.every((x) => x.min >= 4.5), J(tp));
      await anh(t, `gv_${rong}_khoi.png`, true);
      if ([360, 430, 1280].includes(rong)) await anh(t, `gv_${rong}.png`);
    });
  }
  await may('ảnh /admin thắng', { ban: { 'ud.gv.anh': [{ anh: '/anh/nhucau-bo.webp' }, { anh: '/anh/nhucau-am.webp' }], 'ud.gv.dongho': '/anh/logo-nho.webp' } }, async (t) => {
    await vaoUuDai(t); await choAnh(t);
    const a = await doAnh(t);
    k('A1 Chromium: /admin thay ảnh món → ảnh ĐẦU danh sách (một ảnh); thay đồng hồ → ảnh mới', !!a && a.src === '/anh/nhucau-bo.webp' && a.tai && (await t.locator('#rewards .rw-ban .gv-anh').count()) === 1
      && !!a.dh && a.dh.src === '/anh/logo-nho.webp', J(a));
  });
  await may('ảnh món xoá ở /admin', { ban: { 'ud.gv.anh': [] } }, async (t) => {
    await vaoUuDai(t); await t.waitForTimeout(600);
    k('A1 Chromium: /admin xoá hết ảnh món (danh sách trống) → KHÔNG vẽ ảnh món (không rơi về ảnh khác); đồng hồ vẫn có', (await t.locator('#rewards .rw-ban .gv-anh').count()) === 0
      && (await t.locator('#rewards .rw-ban .gv-dongho').count()) === 1 && (await t.locator('#rewards .rw-ban').count()) === 1);
  });
  await may('tắt ảnh món', { ban: { 'hien.ud.gv.anh': false } }, async (t) => {
    await vaoUuDai(t); await t.waitForTimeout(600);
    k('A2 Chromium: tắt hien.ud.gv.anh → không ảnh món, ĐỒNG HỒ VẪN CÓ', (await t.locator('#rewards .rw-ban .gv-anh').count()) === 0 && (await t.locator('#rewards .rw-ban .gv-dongho').count()) === 1);
  });
  await may('tắt đồng hồ', { ban: { 'hien.ud.gv.dongho': false } }, async (t) => {
    await vaoUuDai(t); await choAnh(t);
    k('A2 Chromium: tắt hien.ud.gv.dongho → không đồng hồ, ẢNH MÓN VẪN CÓ', (await t.locator('#rewards .rw-ban .gv-dongho').count()) === 0 && (await t.locator('#rewards .rw-ban .gv-anh').count()) === 1);
    await anh(t, 'gv_390_tat_dong_ho_khoi.png', true);
  });
  await may('ảnh lỗi', { ban: { 'ud.gv.anh': [{ anh: '/anh/khong-co-anh-nay.png' }], 'ud.gv.dongho': '/anh/khong-co-dong-ho.svg' } }, async (t) => {
    await vaoUuDai(t); await t.waitForTimeout(1200);
    k('A2 Chromium: ảnh món / đồng hồ không tải được → bỏ hình (không ô ảnh hỏng), khối Giờ vàng + chữ vẫn đủ', (await t.locator('#rewards .rw-ban').count()) === 1 && (await t.locator('#rewards .rw-ban img').count()) === 0
      && /10:00 – 12:00/.test(await t.locator('#rewards .rw-h').innerText()));
  });
  await may('Chế độ sửa', { sua: true, dpr: 2 }, async (t) => {
    await vaoUuDai(t); await t.locator('.phone.cms-on').waitFor(); await choAnh(t); await t.waitForTimeout(700);
    const but = await t.evaluate(() => ['ud.gv.anh', 'ud.gv.dongho'].map((x) => { const e = document.querySelector(`.cms-lop .cms-pen[data-but="${x}"]`); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; }));
    k('C2 Chế độ sửa: bút ✎ ud.gv.anh và ud.gv.dongho cùng hiện trên khối Giờ vàng, KHÔNG chồng nhau', !!but[0] && !!but[1] && (Math.abs(but[0][0] - but[1][0]) >= but[0][2] || Math.abs(but[0][1] - but[1][1]) >= but[0][2]), J(but));
    for (const [kk, re] of [['ud.gv.anh', /Khối Giờ vàng · ảnh món \(ảnh đầu danh sách/], ['ud.gv.dongho', /Khối Giờ vàng · đồng hồ vàng/]]) {
      await t.locator(`.cms-lop .cms-pen[data-but="${kk}"]`).click();
      await t.locator('#sheetCms').waitFor().catch(() => {});
      const bang = await t.locator('#sheetCms').innerText().catch(() => '');
      k(`C2 chạm ✎ ${kk} → bảng sửa đúng mục`, re.test(bang), bang.slice(0, 200));
      if (kk === 'ud.gv.anh') await anh(t, 'gv_390_che_do_sua.png');
      await t.keyboard.press('Escape').catch(() => {}); await t.locator('#sheetCms').evaluate((e) => e.click()).catch(() => {}); await t.waitForTimeout(400);
    }
  });
  // Soát vòng 1 (1): bút ✎ mọi chỗ KHÔNG đổi chỗ so với cách đặt của gốc 09a3fc5 (phải − 12, trên − 10; không dời) — trừ hai bút Giờ vàng (ud.gv.anh / ud.gv.dongho)
  const butGoc = (t) => t.evaluate(() => {
    const phone = document.querySelector('.phone'), p = phone.getBoundingClientRect(), du = [];
    phone.querySelectorAll('[data-nd]').forEach((el) => {
      if (el.closest('.cms-lop, .cms-bar, #sheetCms, .toast')) return;
      const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2; if (cx < p.left || cx > p.right || cy < p.top || cy > p.bottom) return;
      const h = document.elementFromPoint(cx, cy), vung = el.hasAttribute('data-nd-nen') ? el.parentElement : el;
      if (!h || !(vung === h || vung.contains(h) || h.closest('.cms-lop'))) return;
      du.push(`${el.dataset.nd}@${Math.round(Math.min(r.right - p.left - 12, p.width - 24))},${Math.round(Math.max(r.top - p.top - 10, 0))}`);
    });
    const that = [...document.querySelectorAll('.cms-lop .cms-pen')].map((e) => `${e.dataset.but}@${Math.round(parseFloat(e.style.left))},${Math.round(parseFloat(e.style.top))}`);
    const bo = (x) => !/^ud\.gv\.(anh|dongho)@/.test(x);
    return { du: du.filter(bo).sort(), that: that.filter(bo).sort(), gv: that.filter((x) => !bo(x)) };
  });
  for (const [ten, duong, rong, cao] of [['Trang chủ 390', '/trangchu', 390, 844], ['Ưu đãi 1280', '/uudai', 1280, 900], ['Menu 1280', '/menu', 1280, 900], ['Ưu đãi 390', '/uudai', 390, 844]]) {
    await may(`bút ✎ ${ten}`, { rong, cao, sua: true }, async (t) => {
      await t.goto(URL0 + duong); await t.locator('.phone.cms-on').waitFor(); await t.waitForTimeout(1500);
      const b = await butGoc(t);
      const thieu = b.du.filter((x) => !b.that.includes(x)), la = b.that.filter((x) => !b.du.includes(x));
      k(`C2 [${ten}] số bút + toạ độ bút KHÔNG đổi so với cách đặt của gốc (trừ hai bút Giờ vàng): ${b.that.length} bút`, b.du.length > 5 && J(b.du) === J(b.that), J({ thieu, la }));
      if (duong === '/uudai') k(`C2 [${ten}] hai bút Giờ vàng có mặt, không chồng nhau`, b.gv.length === 2 && (() => { const [a, c] = b.gv.map((x) => x.split('@')[1].split(',').map(Number)); return Math.abs(a[0] - c[0]) >= 24 || Math.abs(a[1] - c[1]) >= 24; })(), J(b.gv));
    });
  }
  // Soát vòng 1 (2): đường tải ảnh thật ở /admin (bảng sửa → nenAnh → POST /api/nd/anh) — ảnh ghép 4:3 giữ 4:3; không WebP (như Safari): ảnh có alpha → PNG giữ alpha, ảnh kín → JPEG
  const taoAnh = (t, w, h, alpha) => t.evaluate(({ w, h, alpha }) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    if (!alpha) { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); }
    for (let i = 0; i < 40; i++) { g.fillStyle = ['#8E1B4F', '#F1C272', '#2F6B3A', '#B0782E'][i % 4]; g.beginPath(); g.arc((i * 97) % w, (i * 53) % h, 18 + (i % 5) * 6, 0, 7); g.fill(); }
    return c.toDataURL('image/png').split(',')[1];
  }, { w, h, alpha });
  const taiLen = async (t, buf) => {
    let bat = null;
    await t.route('**/api/nd/anh', async (r) => {
      const d = r.request().postDataBuffer() || Buffer.alloc(0);
      const dau = (sig) => d.indexOf(Buffer.from(sig, 'binary'));
      const loai = dau('\x89PNG') >= 0 ? 'png' : dau('\xFF\xD8\xFF') >= 0 ? 'jpeg' : dau('WEBPVP8') >= 0 ? 'webp' : '?';
      const i0 = loai === 'png' ? dau('\x89PNG') : loai === 'jpeg' ? dau('\xFF\xD8\xFF') : dau('RIFF');
      bat = { loai, bytes: d.slice(i0, d.lastIndexOf(Buffer.from('\r\n--'))) };
      await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, ma: 'f'.repeat(64), url: `/api/nd/anh/${'f'.repeat(64)}`, loai, kich_thuoc: bat.bytes.length, moi: true }) });
    });
    await t.locator('.cms-lop .cms-pen[data-but="ud.gv.anh"]').click();
    await t.locator('[data-bang-sua="ud.gv.anh"] input[type="file"]').first().setInputFiles({ name: 'ghep.png', mimeType: 'image/png', buffer: buf });
    for (let i = 0; i < 60 && !bat; i++) await t.waitForTimeout(200);
    if (!bat) return null;
    const mime = { png: 'image/png', jpeg: 'image/jpeg', webp: 'image/webp' }[bat.loai] || 'application/octet-stream';
    return { loai: bat.loai, ...(await t.evaluate(async ({ b64, mime }) => {
      const bm = await createImageBitmap(await (await fetch(`data:${mime};base64,${b64}`)).blob());
      const c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height; const g = c.getContext('2d'); g.drawImage(bm, 0, 0);
      const d = g.getImageData(0, 0, bm.width, bm.height).data; let trong = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 255) trong++;
      return { w: bm.width, h: bm.height, trong };
    }, { b64: bat.bytes.toString('base64'), mime })) };
  };
  await may('tải ảnh 4:3 (WebP)', { sua: true }, async (t) => {
    await vaoUuDai(t); await t.locator('.phone.cms-on').waitFor(); await t.waitForTimeout(700);
    const a = await taiLen(t, Buffer.from(await taoAnh(t, 800, 600, false), 'base64'));
    k('A1 Chromium tải ảnh ghép 4:3 lên ud.gv.anh ở /admin (nenAnh thật) → WebP, GIỮ 4:3 (tiLe "tự do", không cắt vuông)', !!a && a.loai === 'webp' && Math.abs(a.w / a.h - 4 / 3) < 0.01, J(a));
  });
  await may('tải ảnh 4:3 không WebP', { sua: true, khongWebp: true }, async (t) => {
    await vaoUuDai(t); await t.locator('.phone.cms-on').waitFor(); await t.waitForTimeout(700);
    const a = await taiLen(t, Buffer.from(await taoAnh(t, 800, 600, false), 'base64'));
    k('A1 Chromium không xuất WebP (như Safari): ảnh kín 4:3 → JPEG, giữ 4:3', !!a && a.loai === 'jpeg' && Math.abs(a.w / a.h - 4 / 3) < 0.01, J(a));
  });
  await may('tải ảnh trong suốt không WebP', { sua: true, khongWebp: true }, async (t) => {
    await vaoUuDai(t); await t.locator('.phone.cms-on').waitFor(); await t.waitForTimeout(700);
    const a = await taiLen(t, Buffer.from(await taoAnh(t, 800, 600, true), 'base64'));
    k('A1 Chromium không xuất WebP: ảnh có vùng trong suốt → PNG GIỮ trong suốt (không JPEG ô đen), giữ 4:3', !!a && a.loai === 'png' && a.trong > 1000 && Math.abs(a.w / a.h - 4 / 3) < 0.01, J(a));
  });
  await trinh.close();
}
