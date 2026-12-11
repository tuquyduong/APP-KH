#!/usr/bin/env node
// THỬ KH-DKGD: trang Điều kiện giao dịch chung (/dieu-kien-giao-dich) — chữ cố định chép NGUYÊN VĂN bản CHỐT v4 (chủ quán duyệt 11.12 12:55), cùng khuôn trang
// Chính sách riêng tư (mỗi Điều một thẻ, số trong ô tròn); 5 dòng ở chân trang + trang Về Tứ Quý Đường sau công tắc BAT_DIEU_KIEN (mặc định TẮT — bật ở lần gộp cuối
// cùng Chính sách bản 3). Kèm: Chính sách bản 3 (chinh_sach_v2.md) có đoạn 2.6 máy dùng chung.
// Phần 1 thuần; phần 2 Chromium + POS giả (KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA). Chạy: node cong_cu/thu_KHDKGD.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const J = (x) => JSON.stringify(x);
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }

const TEP_DK = 'src/noiDung/coDinh/dieu_kien_v1.md';
// sha256 của bản CHỐT `DIEU_KIEN_GIAO_DICH_CHUNG_v4_CHOT.md` (POS, chủ quán duyệt 11.12 12:55) — tệp trong App phải TRÙNG TỪNG BYTE (không ai sửa chữ).
const BAM_CHOT = 'f9d485391748192adcb3cc77d6ec0652d319aa9803f06b405538549e4c1a40e3';
// Dòng chân trang → chữ phải có trong tên Điều nó mở (kiểm số Điều ở DIEU_CUA_DONG còn đúng với văn bản).
const TEN_DIEU = { 'pl.cs.giao': 'Giao hàng', 'pl.cs.doiTra': 'Huỷ đơn, hoàn tiền', 'pl.cs.thanhToan': 'thanh toán', 'pl.cs.khieuNai': 'Khiếu nại' };
const THU_TU_BAT = ['pl.cs.dkgd', 'pl.cs.giao', 'pl.cs.doiTra', 'pl.cs.thanhToan', 'pl.cs.riengTu', 'pl.cs.khieuNai'];
const chuKhoi = (x) => x.dong.map((d) => d.map((p) => p.chu).join('')).join('\n');

(async () => {
  console.log('Phần 1 — chữ cố định, hàm thuần, nguồn');
  const md = docTho(TEP_DK);
  k('A1 tệp Điều kiện có và TRÙNG TỪNG BYTE bản CHỐT v4 (sha256)', md && crypto.createHash('sha256').update(fs.readFileSync(path.join(GOC, TEP_DK))).digest('hex') === BAM_CHOT);
  const CS = await nap('src/chinhSach.js');
  const khoi = CS.khoiChinhSach ? CS.khoiChinhSach(md) : [];
  const h2 = khoi.filter((x) => x.loai === 'h2').map(chuKhoi);
  k('A2 đủ 13 Điều, đánh số 1 → 13 đúng thứ tự', h2.length === 13 && h2.every((t, i) => t.startsWith(`Điều ${i + 1}. `)), J(h2.map((t) => t.slice(0, 12))));
  k('A2 tiêu đề + dòng phụ "Áp dụng khi…" + lời mở trước Điều 1', khoi[0] && khoi[0].loai === 'h1' && chuKhoi(khoi[0]) === 'ĐIỀU KIỆN GIAO DỊCH CHUNG — TỨ QUÝ ĐƯỜNG'
    && khoi[1] && khoi[1].loai === 'phu' && khoi[2] && khoi[2].loai === 'mo' && /Luật Bảo vệ quyền lợi người tiêu dùng số 19\/2023\/QH15/.test(chuKhoi(khoi[2])), J(khoi.slice(0, 3).map((x) => x.loai)));
  const dieu4 = (() => { const i = khoi.findIndex((x) => x.loai === 'h2' && chuKhoi(x).startsWith('Điều 4.')); return i < 0 ? '' : chuKhoi(khoi[i + 1] || { dong: [] }); })();
  k('A3 Điều 4: câu "không phải là thuốc và không có tác dụng thay thế thuốc chữa bệnh" (in đậm)', /không phải là thuốc và không có tác dụng thay thế thuốc chữa bệnh/.test(dieu4)
    && khoi.some((x) => x.dong.some((d) => d.some((p) => p.dam && p.chu === 'không phải là thuốc và không có tác dụng thay thế thuốc chữa bệnh'))), dieu4.slice(0, 120));
  const hl = khoi.filter((x) => x.loai === 'hieuLuc').map(chuKhoi);
  k('A3 dòng ngày hiệu lực ở cuối: "Ngày có hiệu lực: ngày đăng trên App (dự kiến 14 tháng 12 năm 2026)"', hl.length === 1 && hl[0] === 'Ngày có hiệu lực: ngày đăng trên App (dự kiến 14 tháng 12 năm 2026)' && khoi[khoi.length - 1].loai === 'hieuLuc', J(hl));
  // Không mất chữ: mỗi dòng có chữ của tệp (bỏ dấu markdown # / - / *) đều có NGUYÊN trong chữ đã tách khối.
  const daTach = khoi.map(chuKhoi).join('\n');
  const thieu = md.split('\n').map((d) => d.replace(/^#{1,2} |^ *- /, '').replace(/\*/g, '')).filter((d) => d.trim() && !daTach.includes(d));
  k('A4 không mất / đổi chữ nào khi trình bày (mọi dòng của tệp có nguyên văn trên trang)', md && thieu.length === 0, J(thieu.slice(0, 2)));
  k('A5 chinhSach.js: công tắc BAT_DIEU_KIEN mặc định TẮT; PHIEN_BAN_CHINH_SACH GIỮ 1; PHIEN_BAN_DIEU_KIEN = 1', CS.BAT_DIEU_KIEN === false && CS.PHIEN_BAN_CHINH_SACH === 1 && CS.PHIEN_BAN_DIEU_KIEN === 1, J([CS.BAT_DIEU_KIEN, CS.PHIEN_BAN_CHINH_SACH, CS.PHIEN_BAN_DIEU_KIEN, CS.loiNap]));
  k('A5 chinhSach.js nạp tệp dieu_kien_v*.md (Vite glob) như chính sách', /import\.meta\.glob\('\.\/noiDung\/coDinh\/dieu_kien_v\*\.md'/.test(docTho('src/chinhSach.js')));

  const DD = await nap('src/duongDan.js');
  const dong = typeof CS.dongChinhSach === 'function' ? CS.dongChinhSach : () => [];
  const tat = dong(false), bat = dong(true);
  k('A6 công tắc TẮT: nhóm Chính sách chỉ có Chính sách riêng tư (mặc định = tắt)', J(tat) === J([{ khoa: 'pl.cs.riengTu', trang: 'chinhsach', tham: {} }]) && J(dong()) === J(tat), J(tat));
  k('A6 công tắc BẬT: đủ 6 dòng đúng thứ tự (5 dòng Điều kiện + Chính sách riêng tư)', J(bat.map((x) => x.khoa)) === J(THU_TU_BAT), J(bat.map((x) => x.khoa)));
  const tao = (x) => (DD.taoDuongDan ? DD.taoDuongDan(x.trang, x.tham) : '');
  const duongBat = Object.fromEntries(bat.map((x) => [x.khoa, tao(x)]));
  k('A6 công tắc BẬT: mỗi dòng trỏ đúng trang (Điều kiện: /dieu-kien-giao-dich, Giao hàng → Điều 10, Đổi trả → 9, Thanh toán → 5, Khiếu nại → 12)',
    J(duongBat) === J({ 'pl.cs.dkgd': '/dieu-kien-giao-dich', 'pl.cs.giao': '/dieu-kien-giao-dich?dieu=10', 'pl.cs.doiTra': '/dieu-kien-giao-dich?dieu=9',
      'pl.cs.thanhToan': '/dieu-kien-giao-dich?dieu=5', 'pl.cs.riengTu': '/chinh-sach-rieng-tu', 'pl.cs.khieuNai': '/dieu-kien-giao-dich?dieu=12' }), J(duongBat));
  const lech = Object.entries(TEN_DIEU).filter(([kh, ten]) => { const so = CS.DIEU_CUA_DONG && CS.DIEU_CUA_DONG[kh]; const t = h2.find((x) => x.startsWith(`Điều ${so}. `)); return !t || !t.includes(ten); });
  k('A6 số Điều của từng dòng khớp tên Điều trong văn bản (đổi bản mà đánh số lại → đỏ)', lech.length === 0, J(lech));
  const pl = docTho('src/components/PhapLy.jsx');
  k('A6 PhapLy.jsx: dsChinhSach lấy từ dongChinhSach() (không còn hằng DIEU_KIEN = null riêng)', /dongChinhSach\(\)/.test(pl) && !/const DIEU_KIEN\b/.test(pl) && /mo\(x\.trang, x\.tham\)/.test(pl));
  const app = docTho('src/App.jsx');
  k('A6 App.jsx: chân trang + trang Về truyền tham số (mo(trang, tham)) và vẽ DieuKien cho trang "dieukien"', /<ChanTrang mo=\{\(t, tham\) => di\(taoDuongDan\(t, tham\)\)\}/.test(app)
    && /<VeTuQuyDuong lui=\{luiVe\} mo=\{\(t, tham\) => di\(taoDuongDan\(t, tham\)\)\}/.test(app) && /trang === 'dieukien' && <DieuKien lui=\{luiVe\} dieu=\{r\.tham\.dieu\}/.test(app));

  const r = DD.docDuongDan ? DD.docDuongDan('/dieu-kien-giao-dich') : {};
  k('A7 /dieu-kien-giao-dich: trang "dieukien", ai cũng xem (không cần đăng nhập), không tab, nút lùi mở thẳng về Trang chủ', r.trang === 'dieukien' && r.canDN === false && r.tab === null && r.cha === '/trangchu' && r.chuan === '/dieu-kien-giao-dich', J(r));
  const r2 = DD.docDuongDan ? DD.docDuongDan('/Dieu-Kien-Giao-Dich/?dieu=10&x=1') : {}, r3 = DD.docDuongDan ? DD.docDuongDan('/dieu-kien-giao-dich?dieu=%3Cscript%3E') : {};
  k('A7 chữ hoa / dấu "/" cuối chuẩn hoá; ?dieu=10 giữ, tham số lạ bỏ, ?dieu không hợp lệ bỏ', r2.trang === 'dieukien' && r2.chuan === '/dieu-kien-giao-dich?dieu=10' && r3.chuan === '/dieu-kien-giao-dich', J([r2.chuan, r3.chuan]));
  k('A7 tên tab trình duyệt: "Điều kiện giao dịch chung · Tứ Quý Đường"', DD.tieuDeTrang && DD.tieuDeTrang('dieukien') === 'Điều kiện giao dịch chung · Tứ Quý Đường', DD.tieuDeTrang && DD.tieuDeTrang('dieukien'));

  const IDX = await nap('src/noiDung/nd/index.js');
  const DM = Object.fromEntries((IDX.DANH_MUC || []).map((m) => [m.khoa, m]));
  k('A8 /admin: tên màn "dkgd.tieuDe" + tên tab "tieuDe.dieukien" là mục danh mục sửa được', DM['dkgd.tieuDe'] && DM['dkgd.tieuDe'].macDinh === 'Điều kiện giao dịch chung' && DM['dkgd.tieuDe'].man === 'Điều kiện giao dịch chung'
    && DM['tieuDe.dieukien'] && DM['tieuDe.dieukien'].macDinh === 'Điều kiện giao dịch chung', J([DM['dkgd.tieuDe'], DM['tieuDe.dieukien']]));
  const MN = await nap('src/noiDung/manNhom.js');
  k('A8 /admin: tuyến "dieukien" có trong Đi tới màn (DS_MAN) và gắn nhóm "Điều kiện giao dịch chung" (Chữ của màn này)', (DD.DS_MAN || []).some((e) => e.trang === 'dieukien')
    && MN.NHOM_THEO_TRANG && J(MN.NHOM_THEO_TRANG.dieukien) === J(['Điều kiện giao dịch chung']), J(MN.NHOM_THEO_TRANG && MN.NHOM_THEO_TRANG.dieukien));
  const dk = docTho('src/pages/DieuKien.jsx');
  let noChu = null; try { noChu = require('./ha_no_chu.js'); } catch { /* thiếu */ }
  k('A8 DieuKien.jsx: tệp mới 0 chữ cứng (K10), tên màn có data-nd, dùng LẠI VanBan của trang Chính sách (không viết khuôn mới)', dk && noChu && noChu.demChuCung(dk) === 0
    && /\{\.\.\.ndDau\('dkgd\.tieuDe'\)\}/.test(dk) && /import \{ VanBan \} from '\.\/ChinhSach\.jsx'/.test(dk) && /<VanBan md=\{dieuKienHienTai\(\)\} neo \/>/.test(dk));

  const cs2 = docTho('src/noiDung/coDinh/chinh_sach_v2.md');
  const d26 = (() => { const a = cs2.indexOf('**2.6. Thông báo và hộp tin**'), b = cs2.indexOf('## Điều 3.'); return a >= 0 && b > a ? cs2.slice(a, b) : ''; })();
  k('A9 Chính sách bản 3 (chinh_sach_v2.md): đoạn 2.6 có câu máy dùng chung (POS SACH, chủ quán duyệt 12:55)',
    d26.includes('Mã nhận thông báo gắn với máy: khi một người khác đăng nhập tài khoản của họ trên cùng máy, máy chuyển sang tài khoản đó ở trạng thái tắt thông báo và bạn không còn nhận tin trên máy này.')
    && d26.includes('Khi bạn chọn "Để sau" ở màn đồng ý Chính sách, máy thôi nhận tin cho tới khi bạn đăng nhập và đồng ý lại.'), d26.slice(0, 80));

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

async function trinhDuyet(pw) {
  const ban = await PG.dungApp();
  // esbuild (bản dựng của POS giả) không có import.meta.glob → tiêm chữ hai tệp cố định vào đúng chỗ glob của src/chinhSach.js (khuôn thu_KHIOSWEB2), như Vite thật làm.
  const tiem = (src, mau, tep) => src.replace(new RegExp(`import\\.meta\\.glob\\('\\./noiDung/coDinh/${mau}_v\\*\\.md'[^;]*\\)(?=;)`),
    () => JSON.stringify({ [`./noiDung/coDinh/${tep}`]: docTho(`src/noiDung/coDinh/${tep}`) }));
  const jsGoc = ban.js;
  const jsTiem = (await require('esbuild').build({
    stdin: { contents: `import './main.jsx';`, resolveDir: path.join(GOC, 'src'), loader: 'jsx' },
    bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
    plugins: [{ name: 'chu-co-dinh', setup(b) { b.onLoad({ filter: /src[\\/]chinhSach\.js$/ }, (x) => ({ contents: tiem(tiem(fs.readFileSync(x.path, 'utf8'), 'chinh_sach', 'chinh_sach_v1.md'), 'dieu_kien', 'dieu_kien_v1.md'), loader: 'js' })); } }],
  })).outputFiles[0].text;
  k('B0 bản dựng thử có chữ Điều kiện + Chính sách (tiêm đúng chỗ glob)', jsTiem.includes('./noiDung/coDinh/dieu_kien_v1.md') && jsTiem.includes('./noiDung/coDinh/chinh_sach_v1.md') && !/glob\("\.\/noiDung/.test(jsTiem));
  ban.js = jsTiem;
  try { await chayTrinhDuyet(pw, ban, jsTiem); } finally { ban.js = jsGoc; }
}

async function chayTrinhDuyet(pw, ban, jsGoc) {
  const { taoPos, ganVao, URL0 } = PG;
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luu = process.env.LUU_ANH_DIR;
  if (luu) fs.mkdirSync(luu, { recursive: true });
  async function may(ten, { rong = 390, iphone = false } = {}, chay) {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(() => { localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); });
    if (iphone) await ctx.addInitScript(() => { window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: {} }; });
    await ganVao(ctx, taoPos());
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try { await chay(t); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  const moTrang = async (t, duong) => { await t.goto(URL0 + duong); await t.locator('#dieukien.active .csrt-dieu').first().waitFor(); };
  const viTriDieu = (t, so) => t.evaluate((s) => { const e = document.getElementById(`dieu-${s}`), c = document.querySelector('.screens'); return e && c ? { tren: Math.round(e.getBoundingClientRect().top - c.getBoundingClientRect().top), cuon: c.scrollTop, het: c.scrollTop >= c.scrollHeight - c.clientHeight - 2 } : null; }, so);
  // Thẻ Điều nằm sát đầu vùng cuộn — hoặc đã cuộn hết cỡ (Điều gần cuối văn bản trên màn cao) mà thẻ vẫn trong màn.
  const toiDieu = (v) => !!v && v.cuon > 0 && v.tren >= 0 && (v.tren <= 40 || (v.het && v.tren < 844));

  // B1 — mọi cỡ màn: đủ 13 thẻ Điều có số tròn, không tràn ngang, không chân trang
  for (const rong of [360, 390, 430, 820, 1440]) {
    await may(`B1 ${rong}`, { rong }, async (t) => {
      await moTrang(t, '/dieu-kien-giao-dich');
      const x = await t.evaluate(() => {
        const man = document.getElementById('dieukien'), w = window.innerWidth;
        return {
          so: [...man.querySelectorAll('.csrt-dieu .csrt-so')].map((e) => e.textContent),
          id: [...man.querySelectorAll('.csrt-dieu')].map((e) => e.id),
          ten: man.querySelector('.topbar h1').textContent, nd: !!man.querySelector('.topbar h1 [data-nd="dkgd.tieuDe"]'),
          tran: document.documentElement.scrollWidth > w + 1 || [...man.querySelectorAll('.csrt-the, .csrt-h2, .csrt-p, p')].some((e) => e.getBoundingClientRect().right > w + 1),
          chu: man.innerText, ctw: document.querySelectorAll('.ctw').length, tab: document.title,
        };
      });
      k(`B1 [${rong}] 13 thẻ Điều, số 1 → 13 trong ô tròn, mỗi thẻ có neo dieu-<số>`, J(x.so) === J(Array.from({ length: 13 }, (_, i) => String(i + 1))) && J(x.id) === J(Array.from({ length: 13 }, (_, i) => `dieu-${i + 1}`)), J(x.so));
      k(`B1 [${rong}] tên màn "Điều kiện giao dịch chung" (có data-nd), tên tab đúng`, x.ten === 'Điều kiện giao dịch chung' && x.nd && x.tab === 'Điều kiện giao dịch chung · Tứ Quý Đường', J([x.ten, x.tab]));
      k(`B1 [${rong}] chữ trên trang: "không phải là thuốc…", ngày hiệu lực`, x.chu.includes('không phải là thuốc và không có tác dụng thay thế thuốc chữa bệnh') && x.chu.includes('Ngày có hiệu lực: ngày đăng trên App (dự kiến 14 tháng 12 năm 2026)'));
      k(`B1 [${rong}] không tràn ngang, không có chân trang (chỉ Trang chủ — KH-CHAN-TRANG-2)`, !x.tran && x.ctw === 0, J([x.tran, x.ctw]));
      if (luu && (rong === 390 || rong === 1440)) {
        await t.screenshot({ path: path.join(luu, `dieu-kien_${rong}.png`) });
        await t.goto(URL0 + '/chinh-sach-rieng-tu'); await t.locator('#chinhsach.active .csrt-dieu').first().waitFor();
        await t.screenshot({ path: path.join(luu, `chinh-sach_${rong}.png`) });
      }
    });
  }

  // B2 — tải lại, Back / Tiến của trình duyệt, nút lùi khi mở thẳng; ?dieu= cuộn tới Điều
  await may('B2 đường dẫn', {}, async (t) => {
    await t.goto(URL0 + '/trangchu'); await t.locator('#home.active').waitFor();
    await moTrang(t, '/dieu-kien-giao-dich');
    await t.reload(); await t.locator('#dieukien.active .csrt-dieu').first().waitFor();
    k('B2 tải lại: vẫn trang Điều kiện', new URL(t.url()).pathname === '/dieu-kien-giao-dich' && (await t.locator('#dieukien.active .csrt-dieu').count()) === 13);
    await t.goBack(); await t.locator('#home.active').waitFor();
    k('B2 Back của trình duyệt → Trang chủ', new URL(t.url()).pathname === '/trangchu');
    await t.goForward(); await t.locator('#dieukien.active .csrt-dieu').first().waitFor();
    k('B2 Tiến → lại trang Điều kiện', new URL(t.url()).pathname === '/dieu-kien-giao-dich');
    await moTrang(t, '/dieu-kien-giao-dich'); await t.locator('#dieukien .back-btn').click(); await t.locator('#home.active').waitFor();
    k('B2 mở thẳng rồi bấm nút lùi → Trang chủ', new URL(t.url()).pathname === '/trangchu');
    await moTrang(t, '/dieu-kien-giao-dich?dieu=10'); await t.waitForTimeout(300);
    const v = await viTriDieu(t, 10);
    k('B2 ?dieu=10 → cuộn tới thẻ Điều 10 (đầu thẻ sát đầu vùng cuộn)', toiDieu(v), J(v));
    if (luu) await t.screenshot({ path: path.join(luu, 'dieu-kien-dieu10_390.png') });
    await moTrang(t, '/dieu-kien-giao-dich?dieu=99'); await t.waitForTimeout(300);
    const v2 = await t.evaluate(() => document.querySelector('.screens').scrollTop);
    k('B2 ?dieu=99 (không có) → đứng đầu trang, không lỗi', v2 === 0, v2);
  });

  // B3 — công tắc TẮT (mặc định): chân trang + trang Về không có 5 dòng Điều kiện
  for (const rong of [390, 1440]) {
    await may(`B3 tắt ${rong}`, { rong }, async (t) => {
      await t.goto(URL0 + '/trangchu'); await t.locator('.ctw').waitFor({ state: 'attached' });
      const ct = await t.evaluate(() => [...document.querySelectorAll('.ctw [data-nd^="pl.cs."]')].map((e) => e.getAttribute('data-nd')));
      k(`B3 [${rong}] TẮT: chân trang nhóm Chính sách chỉ có Chính sách riêng tư`, J(ct) === J(['pl.cs.t', 'pl.cs.riengTu']), J(ct));
      await t.goto(URL0 + '/ve-tu-quy-duong'); await t.locator('#vetqd.active').waitFor();
      const ve = await t.evaluate(() => [...document.querySelectorAll('#vetqd [data-nd^="pl.cs."]')].map((e) => e.getAttribute('data-nd')).filter((x) => x !== 'pl.cs.t'));
      k(`B3 [${rong}] TẮT: trang Về Tứ Quý Đường chỉ có dòng Chính sách riêng tư`, J(ve) === J(['pl.cs.riengTu']), J(ve));
    });
  }

  // B4 — công tắc BẬT (bản dựng thử đổi BAT_DIEU_KIEN = true): đủ 6 dòng, chạm mở đúng Điều
  const soCho = (jsGoc.match(/BAT_DIEU_KIEN = false/g) || []).length;
  k('B4 bản dựng có đúng một chỗ BAT_DIEU_KIEN = false để bật thử', soCho === 1, soCho);
  if (soCho === 1) {
    ban.js = jsGoc.replace('BAT_DIEU_KIEN = false', 'BAT_DIEU_KIEN = true');
    try {
      await may('B4 bật 1440', { rong: 1440 }, async (t) => {
        await t.goto(URL0 + '/trangchu'); await t.locator('.ctw').waitFor({ state: 'attached' });
        const ct = await t.evaluate(() => [...document.querySelectorAll('.ctw [data-nd^="pl.cs."]')].map((e) => e.getAttribute('data-nd')).filter((x) => x !== 'pl.cs.t'));
        k('B4 BẬT: chân trang đủ 6 dòng đúng thứ tự', J(ct) === J(THU_TU_BAT), J(ct));
        await t.locator('.ctw [data-nd="pl.cs.khieuNai"]').click(); await t.locator('#dieukien.active .csrt-dieu').first().waitFor(); await t.waitForTimeout(300);
        const v = await viTriDieu(t, 12);
        k('B4 BẬT: chạm "Giải quyết khiếu nại" ở chân trang → /dieu-kien-giao-dich?dieu=12, cuộn tới Điều 12', new URL(t.url()).pathname + new URL(t.url()).search === '/dieu-kien-giao-dich?dieu=12' && toiDieu(v), J([t.url(), v]));
        await t.goBack(); await t.locator('#home.active').waitFor();
        k('B4 BẬT: Back → Trang chủ', new URL(t.url()).pathname === '/trangchu');
        if (luu) { await t.evaluate(() => { const s = document.querySelector('.screens'); if (s) s.scrollTop = s.scrollHeight; }); await t.screenshot({ path: path.join(luu, 'chan-trang-bat_1440.png') }); }
      });
      await may('B4 bật 390', {}, async (t) => {
        await t.goto(URL0 + '/ve-tu-quy-duong'); await t.locator('#vetqd.active').waitFor();
        const ve = await t.evaluate(() => [...document.querySelectorAll('#vetqd [data-nd^="pl.cs."]')].map((e) => e.getAttribute('data-nd')).filter((x) => x !== 'pl.cs.t'));
        k('B4 BẬT: trang Về Tứ Quý Đường đủ 6 dòng đúng thứ tự', J(ve) === J(THU_TU_BAT), J(ve));
        const dich = {};
        for (const [kh, duong] of [['pl.cs.dkgd', '/dieu-kien-giao-dich'], ['pl.cs.giao', '/dieu-kien-giao-dich?dieu=10'], ['pl.cs.doiTra', '/dieu-kien-giao-dich?dieu=9'], ['pl.cs.thanhToan', '/dieu-kien-giao-dich?dieu=5'], ['pl.cs.riengTu', '/chinh-sach-rieng-tu']]) {
          await t.goto(URL0 + '/ve-tu-quy-duong'); await t.locator('#vetqd.active').waitFor();
          await t.locator(`#vetqd [data-nd="${kh}"]`).click(); await t.waitForURL((u) => !u.pathname.startsWith('/ve-tu-quy-duong'));
          const u = new URL(t.url()); dich[kh] = u.pathname + u.search === duong;
        }
        k('B4 BẬT: chạm từng dòng ở trang Về → đúng trang / đúng Điều', Object.values(dich).every(Boolean), J(dich));
        if (luu) { await t.goto(URL0 + '/ve-tu-quy-duong'); await t.locator('#vetqd.active').waitFor(); await t.screenshot({ path: path.join(luu, 've-bat_390.png'), fullPage: false }); }
      });
    } finally { ban.js = jsGoc; }
  }

  // B5 — trong App iPhone (khung giả): trang chạy, không chân trang
  await may('B5 App iPhone', { iphone: true }, async (t) => {
    await moTrang(t, '/dieu-kien-giao-dich');
    k('B5 App iPhone: 13 thẻ Điều, không chân trang', (await t.locator('#dieukien .csrt-dieu').count()) === 13 && (await t.locator('.ctw').count()) === 0);
  });
  await trinh.close();
}
