#!/usr/bin/env node
// THỬ KH-DON-4 — gom lỗi nhỏ đã ghi "Phát hiện" (KH-UUDAI-GON, KH-HD56, KH-GV-ANH-MON). Không tính năng mới, không đổi giao diện đã chốt.
// Phần 1 (không trình duyệt): dựng màn Ưu đãi bằng esbuild + react-dom/server (kho dùng chung bọc getServerSnapshot), hàm thuần giaHang / kiemKhop / menuHL,
// nenAnh với canvas giả, đọc nguồn. Phần 2 KHÔNG có — ca Chromium ở các bài cũ đã sửa (thu_KHDOI2, thu_KHTHANHDUOI1, thu_KHIOSWEB5, thu_KHMENUHL).
// Chạy: node cong_cu/thu_KHDON4.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const J = (x) => JSON.stringify(x);
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const than = (nguon, ten) => { const i = nguon.indexOf(`function ${ten}(`); if (i < 0) return ''; const j = nguon.indexOf('\nfunction ', i + 10), x = nguon.indexOf('\nexport ', i + 10); return nguon.slice(i, Math.min(...[j, x].filter((n) => n > 0), nguon.length)); };
const chuThuan = (h) => String(h).replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

// Bó src/ thành CJS chạy trong node: CSS rỗng; kho.js dùng chung được bọc getServerSnapshot (react-dom/server đòi), còn lại y nguyên.
async function bo(contents) {
  const esbuild = require('esbuild');
  const kho = docTho('src/kho.js').replace('useSyncExternalStore(kho.dangKy, kho.lay)', 'useSyncExternalStore(kho.dangKy, kho.lay, kho.lay)');
  const kq = await esbuild.build({
    stdin: { contents, resolveDir: path.join(GOC, 'src'), loader: 'jsx' },
    bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic', write: false, logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [{ name: 'kho-ssr', setup(b) {
      b.onResolve({ filter: /(^|\/)kho\.js$/ }, (a) => (a.importer && a.importer.startsWith(path.join(GOC, 'src')) ? { path: 'kho-ssr', namespace: 'ssr' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'ssr' }, () => ({ contents: kho, loader: 'js', resolveDir: path.join(GOC, 'src') }));
    } }],
  });
  const m = { exports: {} };
  new vm.Script(`(function (module, exports, require) {${kq.outputFiles[0].text}\n})`, { filename: 'bo.js' }).runInThisContext()(m, m.exports, require);
  return m.exports;
}

(async () => {
  console.log('Phần 1 — Ưu đãi (dựng bằng react-dom/server)');
  let U = null;
  try {
    U = await bo(`import React from 'react'; import { renderToStaticMarkup } from 'react-dom/server'; import { NguCanhGia } from './heThong.js'; import UuDai from './pages/UuDai.jsx';
      export { cuaToi, cuaDiem, cuaVoucher } from './duLieuKhach.js'; export { datBanNoiDung } from './noiDung/nd.js';
      export const ve = (props, gia) => renderToStaticMarkup(React.createElement(NguCanhGia.Provider, { value: { tt: null, maGv: new Set(), dsHang: null, hangToi: null, coMenu: false, soMon: 0, ...gia } },
        React.createElement(UuDai, { menu: [], chonMon() {}, moQR() {}, moGioVang() {}, moDangNhap() {}, moTaiKhoan() {}, moHang() {}, moHoSo() {}, moVi() {}, moNap() {}, moDoiQua() {}, ...props })));`);
  } catch (e) { k('dựng màn Ưu đãi (esbuild)', false, String(e && e.message).split('\n')[0]); }

  if (U) {
    const HANG = [{ id: 2, ten: 'Vàng', phan_tram: 10, thu_bac: 2, goi: [{ so_thang: 1, gia: 99000 }] }];
    const datToi = (o) => U.cuaToi.kho.dat({ dl: null, luc: 0, loi: '', ...o });
    // A — 2(a) chớp thẻ chung khi /toi chưa về
    datToi({});
    const cho = U.ve({ dangNhap: true }, { dsHang: HANG });
    k('A1 /toi chưa về (đang tải): giữ chỗ thẻ (.ud-the-cho), KHÔNG vẽ thẻ "Thẻ hội viên" chung (không chớp)', /ud-the-cho/.test(cho) && !/ud-the-chua/.test(cho) && !/points-card/.test(cho), cho.slice(0, 300));
    k('A1 giữ chỗ: hai cột như khi có dữ liệu (không ô thẻ một mình), ẩn với máy đọc màn hình', /<div class="ud-dai" aria-hidden="true"><div class="ud-the-boc"><div class="ud-the-cho"><\/div><\/div><div><\/div><\/div>/.test(cho), (cho.match(/<div class="ud-dai[\s\S]{0,200}/) || [''])[0]);
    datToi({ loi: 'mất mạng' });
    const loi = U.ve({ dangNhap: true }, { dsHang: HANG });
    k('A2 /toi lỗi → thẻ chung như cũ (không kẹt ô trống)', /ud-the-chua/.test(loi) && !/ud-the-cho/.test(loi));
    datToi({ dl: { khach: { sdt: '0909', ten: 'Linh', hang: null, so_du_vi: 0 } }, luc: 1 });
    const chua = U.ve({ dangNhap: true }, { dsHang: HANG });
    k('A2 /toi về, khách chưa hạng → thẻ "Thẻ hội viên" mời xem hạng (như cũ)', /ud-the-chua/.test(chua) && !/ud-the-cho/.test(chua));
    datToi({ dl: { khach: { sdt: '0909', ten: 'Linh', hang: { id: 2, ten: 'Vàng', phan_tram: 10, het_han: '2099-01-01T00:00:00' }, so_du_vi: 5000 } }, luc: 1 });
    const co = U.ve({ dangNhap: true }, { dsHang: HANG });
    k('A2 /toi về, khách hạng Vàng → thẻ hạng (.thv), không thẻ chung, không ô giữ chỗ', /class="thv/.test(co) && !/ud-the-chua|ud-the-cho/.test(co), co.slice(0, 200));
    const vl = U.ve({ dangNhap: false }, {});
    k('A2 khách vãng lai: không khu thẻ hội viên (thẻ mời đăng nhập như cũ)', !/ud-the-cho|ud-dai/.test(vl) && /top-row mot/.test(vl));

    // B — 2(b) tab Giờ vàng: có Giờ vàng mà không món nào ghép được
    U.datBanNoiDung({ so_ban: 1, gia_tri: { 'hien.ud.tab.nhieu': false } }); // còn MỘT tab Giờ vàng → nội dung tab Giờ vàng vẽ ngay
    const MENU = [{ ma: 'TLB', ten: 'Trà Lục Bảo', nhom: 'tea', gia: 30000, con_hang: true }];
    const TT = (pha) => ({ pha, conLai: 100, phanTram: 30, batDau: '10:00', ketThuc: '12:00' });
    const tabGv = (gia) => chuThuan((U.ve({ dangNhap: false, menu: MENU }, gia).match(/<div class="ud-moi">[\s\S]*?<\/div><\/div>|<div class="ud-moi">[\s\S]*?class="empty-note ud-tab-trong"[^>]*>[^<]*/) || [''])[0]);
    const dangKhongMon = tabGv({ tt: TT('dang'), coMenu: true, maGv: new Set() });
    k('B1 Giờ vàng ĐANG chạy mà không món nào ghép được trên menu App → "Hiện chưa có món Giờ vàng" (không nói "Hôm nay chưa có Giờ vàng")', /Hiện chưa có món Giờ vàng/.test(dangKhongMon) && !/Hôm nay chưa có Giờ vàng/.test(dangKhongMon), dangKhongMon);
    const truocKhongMon = tabGv({ tt: TT('truoc'), coMenu: true, maGv: new Set() });
    k('B1 Giờ vàng CHƯA tới giờ, không món ghép được → cũng "Hiện chưa có món Giờ vàng"', /Hiện chưa có món Giờ vàng/.test(truocKhongMon), truocKhongMon);
    k('B2 quán không bật Giờ vàng (không tt) → "Hôm nay chưa có Giờ vàng" (như cũ)', /Hôm nay chưa có Giờ vàng/.test(tabGv({ tt: null, coMenu: true, maGv: new Set() })));
    k('B2 Giờ vàng đã qua → "Hôm nay Giờ vàng đã kết thúc" (như cũ)', /Hôm nay Giờ vàng đã kết thúc/.test(tabGv({ tt: TT('sau'), coMenu: true, maGv: new Set(['TLB']) })));
    U.datBanNoiDung({ so_ban: 2, gia_tri: { 'hien.ud.tab.nhieu': false, 'ud.tab.gv.khongMon': 'Chữ chủ quán sửa' } });
    k('B3 câu mới sửa được ở /admin (bản nội dung thắng chữ mặc định) + gắn data-nd', /Chữ chủ quán sửa/.test(tabGv({ tt: TT('dang'), coMenu: true, maGv: new Set() }))
      && /data-nd="ud\.tab\.gv\.khongMon"/.test(U.ve({ dangNhap: false, menu: MENU }, { tt: TT('dang'), coMenu: true, maGv: new Set() })));
    U.datBanNoiDung(null);
  }
  const IDX = await nap('src/noiDung/nd/index.js'), ND = await nap('src/noiDung/nd.js');
  const DM = IDX.DANH_MUC || [];
  const muc = (khoa) => DM.find((m) => m.khoa === khoa);
  const mMoi = muc('ud.tab.gv.khongMon');
  k('B3 mục danh mục ud.tab.gv.khongMon: chữ, nhóm "Ưu đãi", mặc định "Hiện chưa có món Giờ vàng"; danh mục hợp lệ (kiemDanhMuc)',
    !!mMoi && mMoi.loai === 'chu' && mMoi.man === 'Ưu đãi' && mMoi.macDinh === 'Hiện chưa có món Giờ vàng' && !!ND.kiemDanhMuc && ND.kiemDanhMuc(DM).length === 0, J(mMoi));

  console.log('Phần 2 — dọn Giờ vàng Trang chủ (OGioVang), chú thích, CSS');
  const gv = docTho('src/components/OGioVang.jsx'), gvT = boCT(gv), ud = docTho('src/pages/UuDai.jsx'), css = docTho('src/giaoDien/giaoDien.css');
  k('C1 OGioVang: bỏ nhánh ô MỜ "Hiện chưa có" (Trang chủ chỉ vẽ ô khi đang chạy — PA-A) và chữ "món cuối ngày"', !/hb-mo|home\.gv\.chua|home\.gv\.cuoi/.test(gvT) && /<Chu k="home\.gv\.dang"/.test(gvT));
  k('C1 chú thích OGioVang không còn "tạm giữ tới khi chủ quán duyệt PA-A"', !/tạm giữ tới khi chủ quán duyệt/.test(gv));
  k('C1 danh mục bỏ hai chữ không còn chỗ dùng (home.gv.chua, home.gv.cuoi); src/ không còn tham chiếu', !muc('home.gv.chua') && !muc('home.gv.cuoi')
    && !/home\.gv\.(chua|cuoi)/.test(['src/pages/TrangChu.jsx', 'src/components/OGioVang.jsx', 'src/pages/UuDai.jsx'].map(docTho).join('\n')));
  k('C2 CSS: bỏ luật ô mờ KHÔNG bấm được (.hb-mo:not([role="button"])) — ô mờ còn lại (Trắc nghiệm khoá) luôn bấm được; giữ độ mờ .hb-mo',
    !/\.hb-mo:not\(\[role="button"\]\)/.test(css) && /\.hb-mo > \.hb-ic, \.hb-mo \.hb-tx > :not\(\.hb-khoa\)\{ opacity:\.55; \}/.test(css));
  k('C3 chú thích đầu UuDai.jsx theo bố cục hiện tại (3 thanh, hai tab) — bỏ "3 ô", "tab: món đang giảm · chương trình + mã săn sale · Giờ vàng"', !/3 ô Điểm|tab: món đang giảm · chương trình/.test(ud) && /3 thanh Điểm · Voucher · Ví/.test(ud));
  k('C4 lớp .vc-noi (thẻ mã săn sale nổi khi mở từ tin) và .ct-khoi (khối Chương trình đặc biệt) CÒN dùng → giữ CSS', /vc-noi/.test(boCT(ud)) && /\.voucher\.vc-noi\{/.test(docTho('src/giaoDien/voucher.css'))
    && /className="ct-khoi"/.test(ud) && /^\.ct-khoi /m.test(docTho('src/giaoDien/chuong_trinh.css')));

  console.log('Phần 3 — "Chữ của màn này" có nhóm Trang món ở màn có thẻ món (lớp phủ video MonO)');
  const MN = await nap('src/noiDung/manNhom.js');
  const mo = boCT(docTho('src/components/MonO.jsx'));
  const khoaMonO = [...new Set([...mo.matchAll(/(?:nd|ndDau|ndPhan)\('([a-zA-Z0-9.]+)'/g, ), ...mo.matchAll(/(?:nut|khoaTieuDe)="([a-zA-Z0-9.]+)"/g)].map((x) => x[1]))].filter((x) => muc(x));
  const nhomMonO = [...new Set(khoaMonO.map((x) => muc(x).man))];
  for (const trang of ['uudai', 'menu', 'trangchu']) {
    const ds = (MN.NHOM_THEO_TRANG || {})[trang] || [];
    const thieu = nhomMonO.filter((n) => !ds.includes(n) && !(MN.NHOM_MOI_MAN || []).includes(n));
    k(`D1 ${trang}: mọi nhóm của chữ trong thẻ món MonO (kể cả lớp phủ video: video.datMon, video.gia — nhóm "Trang món") có trong NHOM_THEO_TRANG`, thieu.length === 0 && ds.includes('Trang món'), `thiếu: ${thieu.join(', ')} · khoá MonO: ${khoaMonO.join(', ')}`);
  }

  console.log('Phần 4 — giá ưu đãi theo hạng (giaHang.js, hợp đồng v54 / v56)');
  const G = await nap('src/giaHang.js');
  if (G.loiNap) k('nạp src/giaHang.js', false, G.loiNap);
  else {
    const VANG = { id: 2, ten: 'Vàng' }, BAC = { id: 1, ten: 'Bạc' };
    const mon = { ma: 'TLB', gia: 30000, gia_hang: [{ hang_id: 2, gia: 27000 }], dot: null, uu_dai: { gia: 21000, pt: 30, hang: [{ hang_id: 2, gia: 30000, pt: 0 }, { hang_id: 1, gia: 19500, pt: 35 }] } };
    k('E1 dòng hạng của khách pt 0 → KHÔNG ưu đãi cho khách (null), không rơi về giá vãng lai 21.000', G.uuDaiChoKhach(mon, VANG) === null, J(G.uuDaiChoKhach(mon, VANG)));
    k('E1 giá một ly của khách hạng có dòng pt 0 = đúng số POS gửi cho hạng (30.000), không 21.000 của vãng lai', G.giaMotLy(mon, VANG, '', true) === 30000 && G.giaMotLy(mon, VANG, '', false) === 30000, `${G.giaMotLy(mon, VANG, '', true)} / ${G.giaMotLy(mon, VANG, '', false)}`);
    k('E2 dòng hạng pt > 0 → dòng đó (19.500, −35%)', J(G.uuDaiChoKhach(mon, BAC)) === J({ gia: 19500, pt: 35 }) && G.giaMotLy(mon, BAC, '', true) === 19500);
    k('E2 khách vãng lai / hạng không có dòng → uu_dai.gia / pt (như cũ)', J(G.uuDaiChoKhach(mon, null)) === J({ gia: 21000, pt: 30 }) && J(G.uuDaiChoKhach(mon, { id: 9 })) === J({ gia: 21000, pt: 30 }));
    const hong = { ...mon, uu_dai: { gia: 21000, pt: 30, hang: [{ hang_id: 2, gia: 'x', pt: 0 }, { hang_id: 1, gia: 19500, pt: -1 }] } };
    k('E2 dòng hạng sai dạng (giá không phải số, pt âm) → bỏ dòng, dùng uu_dai chung (như cũ)', J(G.uuDaiChoKhach(hong, VANG)) === J({ gia: 21000, pt: 30 }) && J(G.uuDaiChoKhach(hong, BAC)) === J({ gia: 21000, pt: 30 }));
    k('E2 uu_dai null → null; uu_dai pt 0 không dòng hạng → null (như cũ)', G.uuDaiChoKhach({ ...mon, uu_dai: null }, VANG) === null && G.uuDaiChoKhach({ ...mon, uu_dai: { gia: 30000, pt: 0, hang: [] } }, null) === null);
    const coMon = { ...mon, co: [{ ma: 'thuong', ten: 'Thường', gia: 30000, gia_hang: [], uu_dai: mon.uu_dai }, { ma: 'lon', ten: 'Lớn', ten_ngan: 'L', gia: 40000, gia_hang: [{ hang_id: 2, gia: 36000 }], uu_dai: { gia: 28000, pt: 30, hang: [{ hang_id: 2, gia: 40000, pt: 0 }] } }] };
    k('E3 cỡ khác (v56 co[].uu_dai): dòng hạng pt 0 → giá cỡ của khách = số POS (40.000), không 28.000 vãng lai, không ẩn', G.giaMotLy(coMon, VANG, 'lon', true) === 40000 && G.uuDaiChoKhach(coMon.co[1], VANG) === null, String(G.giaMotLy(coMon, VANG, 'lon', true)));
    k('E3 cỡ khác, vãng lai → uu_dai của cỡ (28.000)', G.giaMotLy(coMon, null, 'lon', true) === 28000);
  }
  const KK = await nap('src/kiemKhop/kiemKhop.js'), CT = await nap('src/kiemKhop/canTuPos.js');
  const ds = CT.CAN_TU_POS || [];
  const coTruong = (cua, t) => ds.some((m) => m.cua === cua && m.co && m.truong.includes(t));
  k('E4 trang Kiểm khớp liệt kê trường v54–v56: /menu data[].dot, data[].gia_dot, data[].uu_dai, data[].co; /don/:ma don.mon[].co',
    ['data[].dot', 'data[].gia_dot', 'data[].uu_dai', 'data[].co'].every((t) => coTruong('GET /menu', t)) && coTruong('GET /don/:ma', 'don.mon[].co'));
  const hd = (() => { try { return JSON.parse(/<!-- HOP_DONG_MAY_DOC -->\s*```json\n([\s\S]*?)\n```/.exec(docTho('thiet_ke/HOP_DONG_API_KH.md'))[1]); } catch { return null; } })();
  const tra = (pt, d) => ((hd && hd.cua.find((c) => c.pt === pt && c.duong === d)) || {}).tra || [];
  k('E4 các trường đó có trong "tra" của hợp đồng (khối máy đọc) — POS đã gộp nên mục KHÔNG `moi` (thiếu → ✗), có viec_pos', ['data[].dot', 'data[].gia_dot', 'data[].uu_dai', 'data[].co'].every((t) => tra('GET', '/menu').includes(t)) && tra('GET', '/don/:ma').includes('don.mon[].co')
    && ds.filter((m) => ['menu_v54', 'menu_v55', 'don_v56'].includes(m.ma)).length === 3 && ds.filter((m) => ['menu_v54', 'menu_v55', 'don_v56'].includes(m.ma)).every((m) => !m.moi && !!m.viec_pos));
  if (KK.kiemTruong) {
    const menuMau = { data: [{ ma: 'A', dot: null, gia_dot: null, uu_dai: null, co: null }, { ma: 'B', dot: { pt: 10 }, gia_dot: 27000, uu_dai: { gia: 27000, pt: 10, hang: [] }, co: [{ ma: 'thuong', uu_dai: null }] }] };
    k('E4 kiemTruong: trường null ở món một cỡ / món không đợt vẫn "có" (không báo thiếu oan); POS cũ thiếu khoá → "thieu"',
      ['data[].dot', 'data[].gia_dot', 'data[].uu_dai', 'data[].co'].every((t) => KK.kiemTruong(menuMau, t) === 'co') && KK.kiemTruong({ data: [{ ma: 'A' }] }, 'data[].co') === 'thieu'
      && KK.kiemTruong({ don: { mon: [{ ma: 'A', co: null }] } }, 'don.mon[].co') === 'co');
  } else k('nạp src/kiemKhop/kiemKhop.js', false, KK.loiNap);

  console.log('Phần 5 — ảnh khối Giờ vàng + nén ảnh ở /admin');
  const hinh = than(boCT(ud), 'HinhGv');
  k('F1 HinhGv: lỗi ảnh chỉ nhớ cho ĐÚNG đường ảnh — đường ảnh đổi (kể cả đổi về ảnh từng lỗi) thì quên lỗi, thử tải lại',
    /useEffect\(\(\) => \{ if \(loi && loi !== anh\) datLoi\(''\); \}, \[anh, loi\]\);/.test(hinh) && /loi === anh\) return null;/.test(hinh) && /onError=\{\(\) => datLoi\(anh\)\}/.test(hinh) && hinh.indexOf('useEffect') < hinh.indexOf('return null'), hinh);
  let S = null;
  try { S = await bo(`export { nenAnh } from './components/CheDoSuaBang.jsx'; export { GIOI_HAN } from './noiDung/khoNoiDung.js';`); } catch (e) { k('dựng CheDoSuaBang.jsx (esbuild)', false, String(e && e.message).split('\n')[0]); }
  if (S && S.nenAnh) {
    // Canvas giả như Safari: không xuất WebP (toBlob trả PNG khi xin WebP); PNG luôn lớn (giảm theo diện tích); JPEG nhỏ.
    const gioiHan = (S.GIOI_HAN && S.GIOI_HAN.anh_toi_da_byte) || 400000;
    const thuNen = async ({ alpha, png = (w, h) => w * h * 3 }) => {
      const dem = { quet: 0, ve: 0, loai: [], co: [] };
      global.URL.createObjectURL = () => 'blob:gia'; global.URL.revokeObjectURL = () => {};
      global.Image = class { set src(_) { this.width = 2400; this.height = 1800; setTimeout(() => this.onload && this.onload(), 0); } };
      global.document = { createElement: () => {
        const cv = { width: 0, height: 0,
          getContext: () => ({ drawImage: () => { dem.ve++; dem.co.push(cv.width); }, getImageData: () => { dem.quet++; const d = new Uint8ClampedArray(cv.width * cv.height * 4).fill(255); if (alpha) d[3] = 0; return { data: d }; } }),
          toBlob: (ok, loai, q) => { const thatLoai = loai === 'image/webp' ? 'image/png' : loai; dem.loai.push(thatLoai); ok({ type: thatLoai, size: thatLoai === 'image/png' ? png(cv.width, cv.height) : Math.round(cv.width * cv.height * (q || 0.8) * 0.2) }); } };
        return cv;
      } };
      try { const b = await S.nenAnh({ name: 'a.png' }, ''); return { b, dem }; } catch (e) { return { loi: e && e.message, dem }; } finally { delete global.Image; delete global.document; }
    };
    const t1 = await thuNen({ alpha: true });
    const soCo = new Set(t1.dem.co).size;
    k('F2 ảnh có vùng trong suốt, trình duyệt không xuất WebP: dò trong suốt MỘT lần mỗi cỡ (số lần đọc cả ảnh = số cỡ đã thử), ra PNG ≤ giới hạn',
      !!t1.b && t1.b.type === 'image/png' && t1.b.size <= gioiHan && t1.dem.quet === soCo, J({ quet: t1.dem.quet, co: t1.dem.co, b: t1.b, loi: t1.loi }));
    k('F2 PNG không có mức nén → còn lớn thì thu cỡ ngay (mỗi cỡ vẽ MỘT lần, không vẽ lại cùng cỡ để thử chất lượng)', t1.dem.co.length === soCo && soCo >= 2, J(t1.dem.co));
    const t2 = await thuNen({ alpha: false });
    k('F2 ảnh kín → JPEG (như cũ); dò trong suốt không lặp ở cùng cỡ', !!t2.b && t2.b.type === 'image/jpeg' && t2.dem.quet <= t2.dem.ve && t2.dem.quet >= 1, J({ ...t2.dem, b: t2.b }));
  } else if (S) k('CheDoSuaBang.jsx xuất nenAnh', false);

  console.log('Phần 6 — Menu kiểu Highlands: nhóm "Nhiều ưu đãi nhất" không trùng');
  const HL = await nap('src/menuHL.js');
  if (HL.xepNhomHL) {
    const dacBiet = [{ id: HL.MA_BAN_CHAY, ten: 'Bán chạy', mon: [1] }, { id: HL.MA_UU_DAI, ten: 'Nhiều ưu đãi nhất', mon: [1] }, { id: HL.MA_MOI, ten: 'Món mới', mon: [1] }];
    const pos = [{ id: 'tea', ten: 'Trà Đông Y' }, { id: 'cf', ten: 'Cà phê' }];
    const macDinh = (muc('menu.hl.thuTu') || {}).macDinh;
    const ra = HL.xepNhomHL(macDinh, dacBiet, pos).map((o) => o.ten);
    k('G1 thứ tự mặc định /admin: mỗi nhóm MỘT lần ("Nhiều ưu đãi nhất" không lặp), nhóm quán trước', new Set(ra).size === ra.length && ra.filter((x) => x === 'Nhiều ưu đãi nhất').length === 1 && ra[0] === 'Trà Đông Y', J(ra));
    const lap = HL.xepNhomHL([{ nhom: 'Nhiều ưu đãi nhất' }, { nhom: 'nhieu uu dai nhat' }, { nhom: '*' }, { nhom: 'Nhiều ưu đãi nhất' }], dacBiet, pos).map((o) => o.ten);
    k('G1 chủ quán gõ trùng dòng ở /admin → nhóm vẫn chỉ hiện một lần', lap.filter((x) => x === 'Nhiều ưu đãi nhất').length === 1, J(lap));
  } else k('nạp src/menuHL.js', false, HL.loiNap);

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
