#!/usr/bin/env node
// THỬ KH-NHAC-2 — nhắc việc bằng tiếng khách tự ghi âm (lặp 1–3 lần, cách 30 giây); tiếng chỉ lưu trên máy (IndexedDB), không gửi đi đâu.
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): hàm thuần src/tiengNhac.js (lịch lặp, tên, chọn tiếng, ẩn khi App iPhone / thiếu MediaRecorder), đọc / ghi `tieng` ở src/kehoach.js,
//   luuMay.js xoá kho tiếng đúng các trường hợp (kho IndexedDB giả), đọc nguồn (không gửi mạng, không Capacitor, getUserMedia chỉ một chỗ, danh mục + manNhom).
// Phần 2 (Chromium, micro giả `--use-fake-device-for-media-stream`; không có Playwright / KHONG_TRINH_DUYET=1 → "BỎ QUA", không tính ca): kho IndexedDB thật, ghi âm thật, biểu mẫu việc, dải nhắc phát tiếng + lặp + Tắt.
// Chạy: node cong_cu/thu_KHNHAC2.js → dòng cuối "n đạt · m hỏng". LUU_ANH=<thư mục> → lưu ảnh biểu mẫu 390 / 360 / 430.
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 600) : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const doc = (f) => boChuThich(docTho(f));
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const thu = async (ten, f) => { try { await f(); } catch (e) { k(`${ten} chạy không lỗi`, false, e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e); } };
const bang = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const khoGia = (d = {}) => ({ d, getItem: (x) => (x in d ? d[x] : null), setItem: (x, v) => { d[x] = String(v); }, removeItem: (x) => { delete d[x]; } });
const quetFiles = (thuMuc) => fs.readdirSync(path.join(GOC, thuMuc), { recursive: true }).filter((f) => /\.(jsx?|mjs)$/.test(f)).map((f) => `${thuMuc}/${f}`.replace(/\\/g, '/'));

(async () => {
  console.log('Phần 1 — A1/A2/A4. src/tiengNhac.js (hàm thuần)');
  const TN = await nap('src/tiengNhac.js');
  await thu('A1 hằng số + tên', async () => {
    k('A1 có src/tiengNhac.js', !TN.loiNap, TN.loiNap);
    if (TN.loiNap) return;
    k('A1 tối đa 25 giây; cách nhau 30 giây; lặp 1–3, mặc định 2', TN.TIENG_TOI_DA_GIAY === 25 && TN.LAP_GIAY === 30 && TN.LAP_TOI_THIEU === 1 && TN.LAP_TOI_DA === 3 && TN.LAP_MAC_DINH === 2);
    k('A1 chuanTen: bỏ khoảng trắng thừa, cắt 30 ký tự, rỗng → ""', TN.chuanTen('  Uống   thuốc  tối ') === 'Uống thuốc tối' && TN.chuanTen('   ') === '' && TN.chuanTen(null) === '' && TN.chuanTen('x'.repeat(50)).length === 30);
  });
  await thu('A2 lịch lặp', async () => {
    if (TN.loiNap) return k('A2 soLanLap / lichLap', false, TN.loiNap);
    k('A2 soLanLap: 1–3 giữ nguyên; 0 → 1; 9 → 3; thiếu / chữ / số lẻ → 2', [1, 2, 3, 0, 9, undefined, 'x', 2.5, -4].map(TN.soLanLap).join() === '1,2,3,1,3,2,2,2,1');
    k('A2 lichLap: 1 lần = [0]; 2 lần = [0,30]; 3 lần = [0,30,60] (giây); không bao giờ quá 3', bang(TN.lichLap(1), [0]) && bang(TN.lichLap(2), [0, 30]) && bang(TN.lichLap(3), [0, 30, 60]) && bang(TN.lichLap(99), [0, 30, 60]) && bang(TN.lichLap(undefined), [0, 30]));
    const t = TN.tiengDoc({ id: 'ab-12_x', ten: ' Uống thuốc  tối ', lan: 3, blob: 'AAAA', url: 'x' });
    k('A2 tiengDoc: giữ { id, ten }, KHÔNG mang âm thanh / trường lạ / lan của bản lưu cũ (KH-NHAC-3: số lần kêu dùng chung)', bang(t, { id: 'ab-12_x', ten: 'Uống thuốc tối' }));
    k('A2 tiengDoc hỏng → null (id lạ / tên trống / không phải đối tượng)', [null, undefined, 'x', 5, [], { id: 'a b!', ten: 'X' }, { id: '', ten: 'X' }, { id: 'a1', ten: ' ' }, { id: 'a1' }].every((x) => TN.tiengDoc(x) === null));
    k('A2 chonTiengPhat: không tiếng → chuông App; có tệp → phát; thiếu tệp → chuông App + báo thiếu (kèm tên)', bang(TN.chonTiengPhat(null, ['a']), { phat: false, thieu: '' }) && bang(TN.chonTiengPhat({ id: 'a', ten: 'X', lan: 2 }, ['a', 'b']), { phat: true, thieu: '' }) && bang(TN.chonTiengPhat({ id: 'z', ten: 'Uống thuốc', lan: 2 }, ['a']), { phat: false, thieu: 'Uống thuốc' }));
  });
  await thu('A4 ẩn ghi âm', async () => {
    if (TN.loiNap) return k('A4 ghiAmDuocPhep', false, TN.loiNap);
    const ok = { iphone: false, coMediaRecorder: true, coMic: true };
    k('A4 ghiAmDuocPhep: web có MediaRecorder + micro → hiện', TN.ghiAmDuocPhep(ok) === true);
    k('A4 trong App iPhone → ẨN (ghi âm do khung làm ở cầu nối bản 2, chưa có)', TN.ghiAmDuocPhep({ ...ok, iphone: true }) === false);
    k('A4 không có MediaRecorder hoặc không có mediaDevices → ẨN', TN.ghiAmDuocPhep({ ...ok, coMediaRecorder: false }) === false && TN.ghiAmDuocPhep({ ...ok, coMic: false }) === false);
  });
  await thu('A1 kho chặn', async () => {
    if (TN.loiNap) return k('A1 luuTieng kho chặn', false, TN.loiNap);
    const chan = { open() { throw new Error('SecurityError'); } };
    const r = await TN.luuTieng({ ten: 'X', blob: { size: 5 }, giay: 3 }, chan);
    k('A1 kho bị chặn (cửa sổ riêng tư) → luuTieng trả { loi }, KHÔNG có id (màn không được báo "đã lưu")', r && typeof r.loi === 'string' && !('id' in r), JSON.stringify(r));
    const ds = await TN.dsTieng(chan);
    k('A1 kho chặn: dsTieng → [] không vỡ; xoaTieng → false', Array.isArray(ds) && ds.length === 0 && (await TN.xoaTieng('a', chan)) === false);
    k('A3 xoaKhoTieng không có indexedDB (Node) → không ném', await TN.xoaKhoTieng(undefined).then(() => true, () => false));
  });

  console.log('Phần 1 — A2/A3. src/kehoach.js đọc / ghi `tieng`');
  const KH = await nap('src/kehoach.js');
  await thu('A2 kehoach tieng', async () => {
    if (KH.loiNap) return k('A2 kehoach nạp được', false, KH.loiNap);
    const b0 = KH.themViec(KH.keHoachTrong(), { ngay: '2026-11-08', gio: '09:00', tieu: 'Uống thuốc', nhac: 540, lap: null, tieng: { id: 'a1', ten: 'Uống thuốc tối', lan: 3 } });
    const k1 = khoGia();
    k('A2 themViec + ghi + đọc lại: việc giữ tieng { id, ten }', b0 && bang(b0.viec[0].tieng, { id: 'a1', ten: 'Uống thuốc tối' }) && KH.ghiKeHoach(b0, k1) && bang(KH.docKeHoach(k1).viec[0].tieng, { id: 'a1', ten: 'Uống thuốc tối' }));
    k('A3 `kh_kehoach` không chứa âm thanh: chỉ id / tên, không blob / base64 / data:', !/blob|base64|data:audio/i.test(k1.d.kh_kehoach) && Object.keys(JSON.parse(k1.d.kh_kehoach).viec[0].tieng).sort().join() === 'id,ten');
    const kn = KH.themViec(KH.keHoachTrong(), { ngay: '2026-11-08', gio: '09:00', tieu: 'Không nhắc', nhac: null, tieng: { id: 'a1', ten: 'X', lan: 2 } });
    k('A2 việc KHÔNG có nhắc thì không giữ tiếng', kn && !('tieng' in kn.viec[0]));
    const bs = KH.suaViec(b0, b0.viec[0].id, { tieu: 'Đổi tên', gio: '09:00', nhac: 540, lap: null, tieng: { id: 'b2', ten: 'Tiếng khác', lan: 1 } });
    k('A2 suaViec đổi tiếng; sửa xong bỏ nhắc → bỏ tiếng', bang(bs.viec[0].tieng, { id: 'b2', ten: 'Tiếng khác' }) && !('tieng' in KH.suaViec(b0, b0.viec[0].id, { tieu: 'X', gio: '', nhac: null, lap: null, tieng: { id: 'b2', ten: 'T', lan: 1 } }).viec[0]));
    const hong = khoGia({ kh_kehoach: JSON.stringify({ v: 1, viec: [
      { id: 'a', ngay: '2026-11-08', gio: '09:00', tieu: 'Tiếng hỏng', nhac: 540, xong: false, tieng: { id: 'a b!', ten: 'X', lan: 2 } },
      { id: 'b', ngay: '2026-11-08', gio: '09:00', tieu: 'Có mang âm thanh', nhac: 540, xong: false, tieng: { id: 'ok1', ten: 'Tên', lan: 7, blob: 'AAAA' } },
      { id: 'c', ngay: '2026-11-08', gio: '', tieu: 'Bản cũ không tiếng', nhac: null, xong: false },
      { id: 'd', ngay: '2026-11-08', gio: '', tieu: 'Không nhắc mà có tiếng', nhac: null, xong: false, tieng: { id: 'ok1', ten: 'Tên', lan: 2 } }] }) });
    const dh = KH.docKeHoach(hong).viec;
    k('A2 đọc bản lưu: tiếng hỏng → bỏ tiếng nhưng GIỮ việc; trường lạ (blob, lan cũ) bị bỏ; bản cũ không tiếng đọc bình thường; không nhắc thì không giữ tiếng', dh.length === 4 && !('tieng' in dh[0]) && bang(dh[1].tieng, { id: 'ok1', ten: 'Tên' }) && !('tieng' in dh[2]) && !('tieng' in dh[3]));
    const bn = KH.bangCoNhac(b0, KH.homNayTuGio('2026-11-08 08:00:00'), 'co');
    k('A2 bangCoNhac chuyển tieng tới dải nhắc (việc thật có tieng, việc ảo không)', bn.viec.find((v) => v.id === b0.viec[0].id).tieng.id === 'a1' && bn.viec.filter((v) => v.ao).every((v) => !v.tieng));
  });

  console.log('Phần 1 — A3. luuMay.js xoá kho tiếng');
  const LM = await nap('src/luuMay.js');
  await thu('A3 luuMay', async () => {
    if (LM.loiNap) return k('A3 luuMay nạp được', false, LM.loiNap);
    const xoa = [];
    globalThis.indexedDB = { deleteDatabase(ten) { xoa.push(ten); const r = {}; setTimeout(() => r.onsuccess && r.onsuccess(), 0); return r; } };
    try {
      const A = '0901234567', B = '0912345678';
      const dem = () => xoa.filter((x) => x === 'kh_tieng_nhac').length;
      const kA = khoGia({ kh_chu: LM.dauVet(A), kh_kehoach: '{}' });
      LM.xoaTatCa(kA);
      k('A3 Đăng xuất (xoaTatCa) → xoá kho tiếng đúng 1 lần', dem() === 1, JSON.stringify(xoa));
      const kB = khoGia({ kh_chu: LM.dauVet(A), kh_kehoach: '{}' });
      LM.doiKhach(B, kB);
      k('A3 người đăng nhập sau KHÁC khách → xoá kho tiếng (thêm 1 lần)', dem() === 2, JSON.stringify(xoa));
      const kC = khoGia({ kh_chu: LM.dauVet(A), kh_kehoach: '{}' });
      LM.doiKhach(A, kC);
      k('A3 cùng khách đăng nhập lại (kể cả sau hết phiên 401) → KHÔNG xoá', dem() === 2, JSON.stringify(xoa));
      const kD = khoGia({ kh_kehoach: '{}' });
      LM.doiKhach(A, kD);
      k('A3 bản lưu cũ chưa biết của ai (chuaBiet) mà có dữ liệu → xoá (thêm 1 lần)', dem() === 3, JSON.stringify(xoa));
    } finally { delete globalThis.indexedDB; }
    const goiXoa = quetFiles('src').filter((f) => /xoaKhoTieng\(/.test(doc(f)) && f !== 'src/tiengNhac.js').sort();
    k('A3 chỉ luuMay.js (đăng xuất / khách khác) và dungKeHoach.js (nút xoá Kế hoạch của khách) gọi xoaKhoTieng — hết phiên 401 không đi qua đây', bang(goiXoa, ['src/components/dungKeHoach.js', 'src/luuMay.js']), goiXoa.join());
    k('A3 trong luuMay.js, xoaKhoTieng nằm trong xoaDuLieu (cùng đường với xoá khoá localStorage)', /function xoaDuLieu\([^)]*\)\s*\{[^}]*xoaKhoTieng\(/.test(doc('src/luuMay.js')));
  });

  console.log('Phần 1 — đọc nguồn (A1 / A3 / A4 / A5 / mục 6–8 của phiếu)');
  const moi = ['src/tiengNhac.js', 'src/components/TiengNhac.jsx', 'src/components/ChuongCuaBan.jsx'];
  const tn = doc('src/tiengNhac.js'), tj = doc('src/components/ChuongCuaBan.jsx'), chon = doc('src/components/TiengNhac.jsx'), dg = doc('src/components/dungGhiAm.js'), dnv = doc('src/components/DaiNhacViec.jsx'), bng = doc('src/components/BangNgay.jsx');
  k('A1 các tệp mới có mặt', moi.every((f) => fs.existsSync(path.join(GOC, f))));
  k('A3 không gửi âm thanh đi đâu: tệp mới không fetch / sendBeacon / XMLHttpRequest / WebSocket / api.js; tiengNhac.js không đụng localStorage', !/fetch\(|sendBeacon|XMLHttpRequest|WebSocket|api\.js/.test(tn + tj) && !/localStorage|sessionStorage/.test(tn));
  const hamGetUser = quetFiles('src').filter((f) => /getUserMedia/.test(doc(f)));
  k('A4 getUserMedia chỉ có ở MỘT tệp (src/tiengNhac.js), trong hàm batDauGhiAm — không ở main / App / lúc nạp', bang(hamGetUser, ['src/tiengNhac.js']) && /export async function batDauGhiAm[\s\S]*getUserMedia/.test(tn));
  k('A4 ChuongCuaBan.jsx chỉ gọi batDauGhiAm trong hàm bấm nút (không useEffect); TiengNhac.jsx (lúc đặt nhắc) không gọi', !/batDauGhiAm/.test(chon) && (tj.match(/batDauGhiAm\(/g) || []).length === 1 && !/useEffect\([^\n]*batDauGhiAm/.test(tj));
  k('Cấm: không tự viết lời gọi window.Capacitor; App iPhone nhận biết qua trongAppIphone() của src/iphone.js', !/Capacitor/.test(tn + tj) && /trongAppIphone/.test(tn) && /from '\.\/iphone\.js'/.test(tn));
  k('A4 ẩn khi ghiAmDuocPhep() sai hoặc công tắc hien.kh.ghiAm tắt — một chỗ dungGhiAm.js, cả hai màn dùng', /ndHien\('hien\.kh\.ghiAm'\) && ghiAmDuocPhep\(\)/.test(dg) && /if \(!duoc\) return/.test(tj) && /if \(!duoc \|\| !san\) return null/.test(chon));
  k('A2 BangNgay.jsx đặt khối tiếng trong khung chuông (KH-NHAC-4), chỉ khi có nhắc; truyền tieng vào nhap', /<TiengNhac /.test(bng) && /mo === 'nhac' && \([\s\S]*<TiengNhac /.test(bng) && /\{nhac && <TiengNhac /.test(bng) && /\blap, tieng \}/.test(bng), 'BangNgay.jsx');
  k('A2 DaiNhacViec.jsx phát tiếng đúng chỗ hẹn giờ nhắc sẵn có (hàm hoi) và dừng khi Tắt / Xem / gỡ component', /phatTieng\(/.test(dnv) && /\.tat\(\)/.test(dnv) && /const dong = \(\) => \{ dungTieng\(\); datDai\(null\); dongBoNhac\(\); \}/.test(dnv) && (dnv.match(/\bdong\(\)|=\{dong\}/g) || []).length >= 4 && /visibilitychange', hoi\); dungTieng\(\);/.test(dnv));
  const nhom = docTho('src/noiDung/manNhom.js'), nd = docTho('src/noiDung/nd/keHoach.js');
  k('A5 nhóm danh mục "Kế hoạch › Tiếng nhắc" gắn vào manNhom.js (KE_HOACH) — tới được ở /admin', /'Kế hoạch › Tiếng nhắc'/.test(nhom) && /'Kế hoạch › Tiếng nhắc'/.test(nd));
  k('A5 khối hien.kh.ghiAm (battat, mặc định BẬT) có trong danh mục', /khoa:\s*'hien\.kh\.ghiAm'[^}]*loai:\s*'battat'[^}]*macDinh:\s*true/.test(nd.replace(/\s+/g, ' ')));
  const khoaDung = [...new Set([...(tj + chon + dg + dnv + bng).matchAll(/'(tieng\.[A-Za-z]+|hien\.kh\.ghiAm)'/g)].map((m) => m[1]))]; // mọi chuỗi khoá, kể cả khoá nằm trong biểu thức điều kiện (a ? 'tieng.x' : 'tieng.y')
  k('A5 mọi khoá tieng.* dùng trong màn đều có mục danh mục (không chữ viết cứng)', khoaDung.length >= 15 && khoaDung.every((x) => nd.includes(`'${x}'`) || /tieng\./.test(x) && nd.includes(`'${x.replace(/^kh\./, '')}'`)), khoaDung.filter((x) => !nd.includes(`'${x}'`)).join());
  k('A5 mọi chữ trong TiengNhac.jsx, ChuongCuaBan.jsx đi qua nd() — không chữ Việt viết thẳng (kể cả aria-label / placeholder)', !/[À-ỹ]/.test((tj + chon).replace(/\{\/\*[\s\S]*?\*\/\}/g, '')) && !/[À-ỹ]/.test(tn));

  console.log('Phần 2 — Chromium (micro giả)');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET !== '1') { try { pw = require('playwright'); } catch { /* không có */ } } // CLAUDE.md §9
  if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này (hoặc KHONG_TRINH_DUYET=1) — các ca trình duyệt CHƯA chạy');
  else await trinhDuyet(pw);

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const esbuild = require('esbuild');
  const chung = { bundle: true, write: false, outdir: path.join(GOC, '.nhap_thu'), format: 'iife', jsx: 'automatic', logLevel: 'silent', external: ['/anh/*', '/fonts/*'],
    loader: { '.json': 'json', '.svg': 'dataurl', '.webp': 'dataurl', '.png': 'dataurl', '.woff2': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' } };
  const kq = esbuild.buildSync({ ...chung, entryPoints: [path.join(GOC, 'src/main.jsx')] }).outputFiles;
  const goi = kq.find((f) => f.path.endsWith('.js')).text, css = (kq.find((f) => f.path.endsWith('.css')) || { text: '' }).text;
  const html = doc('index.html').replace(/<script type="module" src="\/src\/main.jsx"><\/script>/, '<script src="/bundle.js"></script>').replace(/<link[^>]*(googleapis|gstatic|preload)[^>]*>/g, '').replace('</head>', '<link rel="stylesheet" href="/bundle.css"></head>');
  // Bó thứ hai: chỉ hai tệp nguồn, để thử kho IndexedDB thật mà không cần vẽ App
  const ham = esbuild.buildSync({ ...chung, stdin: { contents: "import * as T from './src/tiengNhac.js'; import * as L from './src/luuMay.js'; window.T = T; window.L = L;", resolveDir: GOC, loader: 'js' } }).outputFiles.find((f) => f.path.endsWith('.js')).text;
  const LM = await nap('src/luuMay.js');
  const SDT = '0901234567', GOC_URL = 'https://kh.test'; // tuquyduong.com là https: micro (navigator.mediaDevices) chỉ có ở origin an toàn
  const trinh = await pw.chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const MOC_GIO = '2026-11-08T02:00:00Z'; // = 09:00 ngày 8.11.2026 giờ VN

  async function ca(ten, { rong = 390, luu = {}, mic = true, dongHo = true, khoiTao } = {}, chay) {
    const ctx = await trinh.newContext({ ignoreHTTPSErrors: true, viewport: { width: rong, height: 844 }, permissions: mic ? ['microphone'] : [] });
    const t = await ctx.newPage(), loi = [];
    t.on('pageerror', (e) => loi.push(e.message)); t.on('dialog', (d) => d.dismiss());
    await t.addInitScript(({ luu }) => {
      if (!sessionStorage.getItem('da_gieo')) { sessionStorage.setItem('da_gieo', '1'); for (const [x, v] of Object.entries(luu)) localStorage.setItem(x, v); }
      // Đo: bao nhiêu lần xin micro, bao nhiêu lần phát (giờ giả để đo khoảng cách), không phát thật
      window.__mic = 0; window.__phat = [];
      const md = navigator.mediaDevices;
      if (md && md.getUserMedia) { const g = md.getUserMedia.bind(md); md.getUserMedia = (...a) => { window.__mic++; return g(...a).then((s) => { (window.__luong = window.__luong || []).push(s); return s; }); }; }
      HTMLMediaElement.prototype.play = function () { window.__phat.push(Date.now()); return Promise.resolve(); };
      HTMLMediaElement.prototype.pause = function () { window.__phat.dung = (window.__phat.dung || 0) + 1; };
    }, { luu: { kh_token: 'tok-' + SDT, kh_chu: LM.dauVet(SDT), ...luu } });
    if (khoiTao) await t.addInitScript(khoiTao);
    if (dongHo) await t.clock.install({ time: new Date(MOC_GIO) });
    await t.route(`${GOC_URL}/**`, async (r) => {
      const p = new URL(r.request().url()).pathname, json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (p === '/ham.js') return r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: ham }); // bó có chữ có dấu (regex): khai charset, không thì trang /trong đọc sai mã (KH-SUA-NHO-4)
      if (p === '/bundle.css') return r.fulfill({ contentType: 'text/css', body: css });
      if (p === '/trong') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: '<!doctype html><meta charset="utf-8"><script src="/ham.js"></script>' });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: html });
      if (p === '/api/kh/toi') return json(200, { khach: { sdt: SDT, ten: 'Khách thử', ngay_tao: '2026-01-01 00:00:00', qr: 'QR' } });
      return json(500, { error: 'chưa giả', code: 'LOI_GIA' });
    });
    try { await chay(t, loi); } catch (e) { k(`ca "${ten}" chạy không lỗi`, false, String(e && e.message).split('\n').slice(0, 3).join(' | ')); } finally { await ctx.close(); }
  }
  const mo = async (t, duong) => { await t.goto(GOC_URL + duong); await t.waitForSelector('.phone'); };
  const luuTho = async (t) => JSON.parse(await t.evaluate(() => localStorage.getItem('kh_kehoach') || '{"viec":[]}')).viec;
  const bangNgay = (t) => t.locator('[role=dialog]');
  const moChuong = (t) => t.locator('.bn-hang .filter-pill').nth(1).click(); // nút chuông (KH-NHAC-4: nhắc bật sẵn "Đúng giờ")
  const moQl = async (t) => { await t.locator('.bn-tieng .tn-dan button').last().click(); const q = t.locator('.tn-quan-ly'); await q.waitFor(); return q; }; // KH-NHAC-3: ghi âm, xoá ở bảng "Chuông của bạn" mở từ khối chọn chuông
  const dsKho = (t) => t.evaluate(() => new Promise((xong, loi) => { // đọc thẳng IndexedDB (App không để lộ hàm ra window)
    const r = indexedDB.open('kh_tieng_nhac', 1);
    r.onsuccess = () => { const q = r.result.transaction('tieng').objectStore('tieng').getAll(); q.onsuccess = () => { r.result.close(); xong(q.result.map((x) => ({ ten: x.ten, giay: x.giay, co: x.blob && x.blob.size > 0 }))); }; q.onerror = () => loi(q.error); };
    r.onerror = () => loi(r.error);
  }));

  // ----- 1. Kho IndexedDB thật: lưu, nghe lại, xoá; kho chặn; xoá khi đăng xuất / khách khác
  await ca('kho', {}, async (t, loi) => {
    await t.goto(`${GOC_URL}/trong`);
    const r = await t.evaluate(async () => {
      const T = window.T, L = window.L, blob = new Blob([new Uint8Array(2048)], { type: 'audio/webm' });
      const luu = await T.luuTieng({ ten: 'Uống thuốc tối', blob, giay: 4 });
      const ds = await T.dsTieng(), mot = await T.docTieng(luu.id), khongCo = await T.docTieng('khong-co');
      const xoa1 = await T.xoaTieng(luu.id), sauXoa = await T.dsTieng();
      const l2 = await T.luuTieng({ ten: 'Tiếng hai', blob, giay: 3 });
      L.xoaTatCa(); await new Promise((x) => setTimeout(x, 300));
      const saiDangXuat = await T.dsTieng();
      const l3 = await T.luuTieng({ ten: 'Tiếng ba', blob, giay: 3 });
      L.ghiChu('0901234567'); L.doiKhach('0999999999'); await new Promise((x) => setTimeout(x, 300));
      const saiKhachKhac = await T.dsTieng();
      const l4 = await T.luuTieng({ ten: 'Tiếng bốn', blob, giay: 3 });
      L.doiKhach('0999999999'); await new Promise((x) => setTimeout(x, 300));
      const cungKhach = await T.dsTieng();
      const chan = await T.luuTieng({ ten: 'X', blob, giay: 1 }, { open() { throw new Error('SecurityError'); } });
      return { luu, ds, kichCo: mot && mot.blob && mot.blob.size, mime: mot && mot.blob && mot.blob.type, khongCo, xoa1, sauXoa: sauXoa.length, l2: !!l2.id, dangXuat: saiDangXuat.length, l3: !!l3.id, khachKhac: saiKhachKhac.length, l4: !!l4.id, cungKhach: cungKhach.length, chan };
    });
    k('A1 IndexedDB thật: lưu tiếng → danh sách có tên + thời lượng; đọc lại đúng tệp (2048 byte); không có id → null', !!r.luu.id && bang(r.ds.map(({ ten, giay }) => ({ ten, giay })), [{ ten: 'Uống thuốc tối', giay: 4 }]) && r.kichCo === 2048 && r.khongCo === null, JSON.stringify(r));
    k('A1 xoá tiếng → danh sách trống', r.xoa1 === true && r.sauXoa === 0 && r.l2);
    k('A3 bấm "Đăng xuất" (xoaTatCa) → kho tiếng trống', r.dangXuat === 0 && r.l3, JSON.stringify(r));
    k('A3 khách KHÁC đăng nhập → kho tiếng trống; CÙNG khách đăng nhập lại → giữ nguyên', r.khachKhac === 0 && r.l4 && r.cungKhach === 1, JSON.stringify(r));
    k('A1 kho bị chặn → { loi }, không { id }', r.chan && r.chan.loi && !r.chan.id, JSON.stringify(r.chan));
    k('E1 trang không lỗi JS', loi.length === 0, loi.join(' | '));
  });

  // ----- 2. Biểu mẫu việc: chọn tiếng, ghi âm thật bằng micro giả, tên, nghe thử, lưu, gắn vào việc
  await ca('ghi', {}, async (t, loi) => {
    await mo(t, '/kehoach'); await t.getByText('Tháng 11 · 2026').waitFor();
    await t.locator('.cd.today').first().click(); await bangNgay(t).waitFor();
    await t.getByLabel('Tên việc').fill('Uống thuốc tối');
    await moChuong(t); await t.locator('.bn-khung .filter-pill', { hasText: 'Không nhắc' }).click();
    const khoi = t.locator('.bn-tieng');
    k('A5 khung chuông chọn "Không nhắc": KHÔNG có khối chuông (việc không nhắc thì không cần tiếng)', (await khoi.count()) === 0);
    await t.locator('.bn-khung .filter-pill').first().click();
    await khoi.waitFor();
    k('A5 khối "Chuông nhắc": "Chuông của App" đang chọn, chỉ có chọn (không nút ghi âm)', (await khoi.locator('.filter-pill.active').innerText()) === 'Chuông của App' && !/Bắt đầu ghi âm/.test(await khoi.innerText()));
    const ql = await moQl(t), chu = await ql.innerText();
    k('A5 bảng "Chuông của bạn": nút ghi âm, câu bản ghi chỉ nằm trên điện thoại, câu chỉ kêu khi App đang mở', /Bắt đầu ghi âm/.test(chu) && /Bản ghi âm chỉ nằm trên điện thoại này, không gửi về quán/.test(chu) && /chỉ kêu khi App đang mở/.test(chu), chu);
    k('Mục 7 quyền micro: mở App và mở khung nhắc KHÔNG xin micro (0 lần getUserMedia)', (await t.evaluate(() => window.__mic)) === 0);
    await ql.getByRole('button', { name: /Bắt đầu ghi âm/ }).click();
    await ql.getByRole('button', { name: /Dừng/ }).waitFor();
    k('Mục 7 chỉ xin micro khi bấm "Ghi âm" (đúng 1 lần)', (await t.evaluate(() => window.__mic)) === 1);
    await t.waitForTimeout(1500);
    await ql.getByRole('button', { name: /Dừng/ }).click();
    const ten = ql.getByLabel('Tên chuông');
    await ten.waitFor();
    k('A1 ghi xong → hiện ô đặt tên, nút Nghe thử, Lưu tiếng, Ghi lại', (await ql.getByRole('button', { name: /Nghe thử/ }).count()) === 1 && (await ql.getByRole('button', { name: 'Lưu', exact: true }).count()) === 1 && (await ql.getByRole('button', { name: /Ghi lại/ }).count()) === 1);
    await ql.getByRole('button', { name: /Nghe thử/ }).click();
    k('A1 Nghe thử phát tiếng vừa ghi (play gọi 1 lần)', (await t.evaluate(() => window.__phat.length)) === 1);
    await ten.fill('Uống thuốc tối');
    await ql.getByRole('button', { name: 'Lưu', exact: true }).click();
    await khoi.locator('.filter-pill.active', { hasText: 'Uống thuốc tối' }).waitFor();
    const kho = await dsKho(t).catch(() => null);
    k('A1 Lưu → tiếng nằm trong IndexedDB (đọc lại được); chuông vừa ghi được chọn', !!kho && kho.length === 1 && kho[0].ten === 'Uống thuốc tối' && kho[0].co === true && kho[0].giay >= 1 && kho[0].giay <= 25, JSON.stringify(kho));
    await t.locator('.nv-luu').click(); await bangNgay(t).waitFor({ state: 'detached' });
    const v = (await luuTho(t))[0];
    k('A2 việc lưu có tieng { id, ten }; localStorage KHÔNG có âm thanh', v && v.tieng && v.tieng.ten === 'Uống thuốc tối' && !('lan' in v.tieng) && /^[A-Za-z0-9_-]+$/.test(v.tieng.id) && !/blob|base64|data:audio/i.test(await t.evaluate(() => JSON.stringify({ ...localStorage }))), JSON.stringify(v));
    k('E1 không lỗi JS', loi.length === 0, loi.join(' | '));
  });

  // ----- 3. Micro bị từ chối / kho chặn / tự dừng 25 giây
  await ca('tuchoi', { mic: false, khoiTao: () => { navigator.mediaDevices.getUserMedia = () => { window.__mic++; return Promise.reject(new DOMException('no', 'NotAllowedError')); }; } }, async (t) => {
    await mo(t, '/kehoach'); await t.getByText('Tháng 11 · 2026').waitFor();
    await t.locator('.cd.today').first().click(); await bangNgay(t).waitFor();
    await moChuong(t);
    const chon = t.locator('.bn-tieng'), khoi = await moQl(t);
    await khoi.getByRole('button', { name: /Bắt đầu ghi âm/ }).click();
    await khoi.getByText(/Không dùng được micro/).waitFor();
    const chu = await khoi.innerText();
    k('Mục 7 từ chối micro → câu báo, vẫn chọn được "Chuông của App", không treo ở trạng thái đang ghi', /Không dùng được micro/.test(chu) && (await khoi.getByRole('button', { name: /Dừng/ }).count()) === 0 && (await chon.locator('.filter-pill.active').innerText()) === 'Chuông của App', chu);
  });
  await ca('tu_dung', {}, async (t) => {
    await mo(t, '/kehoach'); await t.getByText('Tháng 11 · 2026').waitFor();
    await t.locator('.cd.today').first().click(); await bangNgay(t).waitFor();
    await moChuong(t);
    const chon = t.locator('.bn-tieng'), khoi = await moQl(t);
    await khoi.getByRole('button', { name: /Bắt đầu ghi âm/ }).click(); await khoi.getByRole('button', { name: /Dừng/ }).waitFor();
    await t.waitForTimeout(800);
    await t.clock.runFor(24000);
    k('A1 chưa tới 25 giây: vẫn đang ghi', (await khoi.getByRole('button', { name: /Dừng/ }).count()) === 1);
    await t.clock.runFor(1500);
    await khoi.getByLabel('Tên chuông').waitFor();
    k('A1 quá 25 giây → TỰ DỪNG, chuyển sang đặt tên (không cần bấm Dừng)', (await khoi.getByRole('button', { name: /Dừng/ }).count()) === 0);
  });
  await ca('kho_chan', { khoiTao: () => { Object.defineProperty(window, 'indexedDB', { get() { throw new DOMException('blocked', 'SecurityError'); } }); } }, async (t) => {
    await mo(t, '/kehoach'); await t.getByText('Tháng 11 · 2026').waitFor();
    await t.locator('.cd.today').first().click(); await bangNgay(t).waitFor();
    await moChuong(t);
    const chon = t.locator('.bn-tieng'), khoi = await moQl(t);
    await khoi.getByRole('button', { name: /Bắt đầu ghi âm/ }).click(); await khoi.getByRole('button', { name: /Dừng/ }).waitFor();
    await t.waitForTimeout(1200); await khoi.getByRole('button', { name: /Dừng/ }).click();
    await khoi.getByLabel('Tên chuông').fill('X'); await khoi.getByRole('button', { name: 'Lưu', exact: true }).click();
    await khoi.getByText(/Không lưu được bản ghi âm/).waitFor();
    k('A1 kho bị chặn (riêng tư): báo "Không lưu được", KHÔNG báo "Đã lưu", không thêm chip tiếng', !/Đã lưu/.test(await t.locator('body').innerText()) && (await khoi.locator('.tn-dong').count()) === 1 && (await chon.locator('.filter-pill').count()) === 1);
  });

  // ----- 4. Đến giờ khi App mở: phát đúng số lần, cách 30 giây; Tắt dừng ngay; thiếu tệp → Chuông App + báo
  const viecCoTieng = (tieng, id = 'v1') => JSON.stringify({ v: 1, viec: [{ id, ngay: '2026-11-08', gio: '09:02', tieu: 'Uống thuốc', nhac: 542, xong: false, ...(tieng ? { tieng } : {}) }] });
  const gieoTieng = (idTieng) => async (t) => {
    await t.evaluate(async (id) => {
      await new Promise((xong, loi) => {
        const r = indexedDB.open('kh_tieng_nhac', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('tieng', { keyPath: 'id' });
        r.onsuccess = () => { const tx = r.result.transaction('tieng', 'readwrite'); tx.objectStore('tieng').put({ id, ten: 'Uống thuốc tối', giay: 2, mime: 'audio/webm', blob: new Blob([new Uint8Array(512)], { type: 'audio/webm' }), luc: 1 }); tx.oncomplete = () => { r.result.close(); xong(); }; tx.onerror = () => loi(tx.error); };
        r.onerror = () => loi(r.error);
      });
    }, idTieng);
  };
  async function vaoVoiTieng(t, tieng, coTep, lan = 2) {
    await t.goto(`${GOC_URL}/trong`);
    await t.evaluate((n) => localStorage.setItem('kh_chuong', JSON.stringify({ mac: null, lan: n })), lan); // số lần kêu dùng chung (KH-NHAC-3)
    if (coTep) await gieoTieng('t1')(t);
    await t.evaluate((b) => localStorage.setItem('kh_kehoach', b), viecCoTieng(tieng));
    await mo(t, '/trangchu');
  }
  await ca('phat2', {}, async (t, loi) => {
    await vaoVoiTieng(t, { id: 't1', ten: 'Uống thuốc tối' }, true);
    await t.clock.runFor(60 * 1000);
    k('A2 chưa tới giờ nhắc (09:01): chưa phát', (await t.evaluate(() => window.__phat.length)) === 0);
    await t.clock.runFor(75 * 1000); // → 09:02:15, bộ hỏi 15 giây đã thấy mốc 09:02
    await t.locator('.dai-nhac').waitFor();
    await t.clock.runFor(100); await t.waitForTimeout(200); await t.clock.runFor(100);
    const l1 = await t.evaluate(() => window.__phat.slice());
    k('A2 tới giờ: hiện dải nhắc và phát tiếng ĐÚNG 1 lần ngay (lần 1 / 2)', l1.length === 1, JSON.stringify(l1));
    await t.clock.runFor(29 * 1000);
    k('A2 chưa đủ 30 giây: chưa phát lần 2', (await t.evaluate(() => window.__phat.length)) === 1);
    await t.clock.runFor(2 * 1000);
    const l2 = await t.evaluate(() => window.__phat.slice());
    k('A2 đủ 30 giây → phát lần 2, cách lần 1 đúng 30 giây', l2.length === 2 && Math.abs(l2[1] - l2[0] - 30000) <= 1000, JSON.stringify(l2));
    await t.clock.runFor(120 * 1000);
    k('A2 lan = 2 → chỉ 2 lần, KHÔNG có lần 3', (await t.evaluate(() => window.__phat.length)) === 2);
    k('E1 không lỗi JS', loi.length === 0, loi.join(' | '));
  });
  await ca('phat3_tat', {}, async (t) => {
    await vaoVoiTieng(t, { id: 't1', ten: 'Uống thuốc tối' }, true, 3);
    await t.clock.runFor(135 * 1000); await t.locator('.dai-nhac').waitFor(); await t.clock.runFor(100); await t.waitForTimeout(200); await t.clock.runFor(100);
    await t.clock.runFor(31 * 1000);
    k('A2 lan = 3: sau 30 giây đã phát lần 2', (await t.evaluate(() => window.__phat.length)) === 2);
    await t.locator('.dai-nhac .bao-don-tat').click();
    await t.clock.runFor(120 * 1000);
    k('A2 bấm "Tắt" (✕) giữa chừng → dừng ngay: không còn lần 3; dải biến mất', (await t.evaluate(() => window.__phat.length)) === 2 && (await t.locator('.dai-nhac').count()) === 0);
  });
  await ca('phat_xem', {}, async (t) => {
    await vaoVoiTieng(t, { id: 't1', ten: 'Uống thuốc tối' }, true, 3);
    await t.clock.runFor(135 * 1000); await t.locator('.dai-nhac').waitFor(); await t.clock.runFor(100); await t.waitForTimeout(200); await t.clock.runFor(100);
    await t.locator('.dai-nhac .bao-don-xem').click();
    await t.clock.runFor(120 * 1000);
    k('A2 bấm "Xem" (mở việc) → ngừng lặp: chỉ 1 lần đã phát', (await t.evaluate(() => window.__phat.length)) === 1);
  });
  await ca('thieu_tep', {}, async (t, loi) => {
    await vaoVoiTieng(t, { id: 'khong-co', ten: 'Uống thuốc tối', lan: 2 }, false);
    await t.clock.runFor(135 * 1000); await t.locator('.dai-nhac').waitFor(); await t.waitForTimeout(300); await t.clock.runFor(100);
    const chu = await t.locator('.dai-nhac').innerText();
    k('A2/mục 3 thiếu tệp tiếng → vẫn nhắc bằng Chuông của App (dải + rung), không phát, báo "Tiếng “Uống thuốc tối” chưa có trên máy này — ghi lại"', /Uống thuốc/.test(chu) && /chưa có trên máy này/.test(chu) && (await t.evaluate(() => window.__phat.length)) === 0, chu);
    k('E1 không lỗi JS', loi.length === 0, loi.join(' | '));
  });
  await ca('khong_tieng', {}, async (t) => {
    await vaoVoiTieng(t, null, false);
    await t.clock.runFor(135 * 1000); await t.locator('.dai-nhac').waitFor(); await t.clock.runFor(100);
    k('K5 việc có nhắc mà KHÔNG chọn tiếng → hành vi cũ: dải hiện, không phát gì, không báo thiếu tiếng', (await t.evaluate(() => window.__phat.length)) === 0 && !/chưa có trên máy này/.test(await t.locator('.dai-nhac').innerText()));
  });
  await ca('play_chan', {}, async (t, loi) => {
    await t.addInitScript(() => { HTMLMediaElement.prototype.play = function () { window.__phat.push(Date.now()); return Promise.reject(new DOMException('chặn', 'NotAllowedError')); }; });
    await vaoVoiTieng(t, { id: 't1', ten: 'Uống thuốc tối' }, true);
    await t.clock.runFor(135 * 1000); await t.locator('.dai-nhac').waitFor(); await t.clock.runFor(100); await t.waitForTimeout(200); await t.clock.runFor(100);
    k('A2 trình duyệt chặn phát (không có thao tác) → dải vẫn hiện, không lỗi JS chưa bắt', (await t.locator('.dai-nhac').count()) === 1 && loi.length === 0, loi.join(' | '));
  });

  // ----- 5. A4 ẩn: App iPhone, không MediaRecorder, công tắc /admin
  const moKhungNhac = async (t) => {
    await mo(t, '/kehoach'); await t.getByText('Tháng 11 · 2026').waitFor();
    await t.locator('.cd.today').first().click(); await bangNgay(t).waitFor();
    await moChuong(t);
    await t.waitForTimeout(300);
  };
  await ca('iphone', { khoiTao: () => { window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: {} }; } }, async (t) => {
    await moKhungNhac(t);
    k('A4 trong App iPhone: KHÔNG có khối tiếng nhắc, không gọi getUserMedia; vẫn chọn được nhắc bình thường', (await t.locator('.bn-tieng').count()) === 0 && (await t.evaluate(() => window.__mic)) === 0 && (await t.locator('.bn-khung').count()) === 1);
  });
  await ca('khong_mr', { khoiTao: () => { delete window.MediaRecorder; } }, async (t) => {
    await moKhungNhac(t);
    k('A4 trình duyệt không có MediaRecorder → ẩn khối tiếng, chỉ chuông App (khung nhắc vẫn dùng được)', (await t.locator('.bn-tieng').count()) === 0 && (await t.locator('.bn-khung').count()) === 1);
  });
  await ca('mac_dinh_bat', {}, async (t) => {
    await moKhungNhac(t);
    k('A5 công tắc hien.kh.ghiAm mặc định BẬT → khối hiện (đối chứng cho ca iPhone / không MediaRecorder ở trên)', (await t.locator('.bn-tieng').count()) === 1);
  });

  // ----- 5b. Soát vòng 1: xoá tiếng qua giao diện; bấm đúp "Ghi âm"; đóng khung lúc đang ghi / đang chờ hộp xin quyền → micro nhả hết
  await ca('xoa_ui', {}, async (t) => {
    await t.goto(`${GOC_URL}/trong`); await gieoTieng('t1')(t);
    await moKhungNhac(t);
    const chon = t.locator('.bn-tieng'); await chon.locator('.filter-pill', { hasText: 'Uống thuốc tối' }).click();
    const khoi = await moQl(t), xoa = khoi.getByRole('button', { name: 'Xoá', exact: true });
    await xoa.click();
    k('A1 Xoá qua giao diện: bấm lần đầu chỉ hỏi lại, tiếng CHƯA mất', (await khoi.getByText(/Xoá chuông này\?/).count()) === 1 && (await dsKho(t)).length === 1);
    await xoa.click(); await khoi.locator('.tn-dong').nth(1).waitFor({ state: 'detached' });
    k('A1 xác nhận → tiếng mất khỏi IndexedDB và danh sách; việc đang đặt dở quay về "Chuông của App"', (await dsKho(t)).length === 0 && (await chon.locator('.filter-pill.active').innerText()) === 'Chuông của App');
  });
  await ca('bam_dup', {}, async (t) => {
    await moKhungNhac(t);
    const khoi = await moQl(t);
    await khoi.getByRole('button', { name: /Bắt đầu ghi âm/ }).dblclick();
    await khoi.getByRole('button', { name: /Dừng/ }).waitFor();
    await t.waitForTimeout(500);
    k('A1 bấm đúp "Ghi âm" → chỉ xin micro 1 lần, chỉ 1 luồng', (await t.evaluate(() => window.__mic)) === 1 && (await t.evaluate(() => window.__luong.length)) === 1);
  });
  await ca('go_khi_ghi', {}, async (t) => {
    await moKhungNhac(t);
    const khoi = await moQl(t);
    await khoi.getByRole('button', { name: /Bắt đầu ghi âm/ }).click(); await khoi.getByRole('button', { name: /Dừng/ }).waitFor();
    await t.keyboard.press('Escape'); // đóng khung nhắc → gỡ khối đang ghi
    await t.waitForTimeout(300);
    k('Rò micro: đóng bảng chuông (Esc) lúc đang ghi → mọi track micro đã nhả (readyState "ended")', (await t.evaluate(() => window.__luong.length)) === 1 && (await t.evaluate(() => window.__luong.every((s) => s.getTracks().every((x) => x.readyState === 'ended')))));
  });
  await ca('go_khi_cho_quyen', { khoiTao: () => { // hộp xin quyền còn mở: getUserMedia chỉ trả lời khi test cho phép
    const g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = (...a) => new Promise((xong, loi) => { window.__choPhep = () => g(...a).then(xong, loi); });
  } }, async (t) => {
    await moKhungNhac(t);
    const khoi = await moQl(t);
    await khoi.getByRole('button', { name: /Bắt đầu ghi âm/ }).click();
    for (let i = 0; i < 30 && !(await t.evaluate(() => !!window.__choPhep)); i++) await t.waitForTimeout(100); // (waitForFunction dùng rAF — đồng hồ giả làm nó đứng)
    await t.keyboard.press('Escape'); // gỡ khung khi chưa có luồng
    await t.evaluate(() => window.__choPhep().then(() => 1));
    await t.waitForTimeout(500);
    k('Rò micro: gỡ khung lúc đang chờ hộp xin quyền, sau đó khách bấm "Cho phép" → bản ghi bị huỷ, track nhả hết', await t.evaluate(() => (window.__luong || []).length >= 1 && window.__luong.every((s) => s.getTracks().every((x) => x.readyState === 'ended'))));
  });

  // ----- 6. A5 ảnh 390 / 360 / 430
  for (const rong of [390, 360, 430]) {
    await ca(`anh${rong}`, { rong }, async (t) => {
      await moKhungNhac(t);
      const khoi = t.locator('.bn-tieng'); await khoi.waitFor();
      const kich = await t.evaluate(() => { const e = document.querySelector('.bn-tieng'), r = e.getBoundingClientRect(); return { phai: r.right, rong: innerWidth, sw: document.documentElement.scrollWidth }; });
      k(`A5 ${rong}px: khối tiếng nằm trong màn, không tràn ngang`, kich.phai <= kich.rong + 1 && kich.sw <= kich.rong + 1, JSON.stringify(kich));
      if (process.env.LUU_ANH) { fs.mkdirSync(process.env.LUU_ANH, { recursive: true }); await t.screenshot({ path: path.join(process.env.LUU_ANH, `tieng_nhac_${rong}.png`) }); }
    });
  }
  await trinh.close();
}
