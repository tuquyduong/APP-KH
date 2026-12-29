#!/usr/bin/env node
// THỬ KH-NHAC-3 — "Chuông của bạn": ghi âm / quản lý ở Tài khoản › Cài đặt, lúc đặt nhắc (Lịch, Uống thuốc) chỉ chọn; chuông mặc định; số lần kêu dùng chung; đổi tên / xoá lan ra mọi việc, thuốc.
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): hàm thuần + đọc nguồn + danh mục. Phần 2 (Chromium, micro giả): App thật, POS giả. Không có Playwright → "BỎ QUA", không tính ca.
// Chạy: node cong_cu/thu_KHNHAC3.js → dòng cuối "n đạt · m hỏng". LUU_ANH=<thư mục> → lưu ảnh.
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 500) : ''}`); } };
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const thu = async (ten, f) => { try { await f(); } catch (e) { k(`${ten} chạy không lỗi`, false, e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e); } };
const J = JSON.stringify, bang = (a, b) => J(a) === J(b);
const khoGia = (d = {}) => ({ d, getItem: (x) => (x in d ? d[x] : null), setItem: (x, v) => { d[x] = String(v); }, removeItem: (x) => { delete d[x]; } });
const chan = { getItem() { throw new Error('SecurityError'); }, setItem() { throw new Error('SecurityError'); }, removeItem() { throw new Error('SecurityError'); } };
const T1 = { id: 't1', ten: 'Mẹ nhắc' }, HOM = { d: 8, m: 11, y: 2026 };

(async () => {
  console.log('Phần 1 — A. Cài đặt chung (src/chuongCuaBan.js)');
  const CB = await nap('src/chuongCuaBan.js'), KH = await nap('src/kehoach.js'), NM = await nap('src/nhacMay.js'), LM = await nap('src/luuMay.js'), TN = await nap('src/tiengNhac.js');
  await thu('A', async () => {
    k('A1 có src/chuongCuaBan.js', !CB.loiNap, CB.loiNap);
    if (CB.loiNap) return;
    k('A1 chưa đặt / bản hỏng / kho chặn → Chuông của App, 2 lần', [khoGia(), khoGia({ kh_chuong: '{hỏng' }), khoGia({ kh_chuong: '5' }), khoGia({ kh_chuong: J({ mac: { id: 'a b' }, lan: 'x' }) }), chan].every((x) => bang(CB.docChuong(x), { mac: null, lan: 2 })));
    const g = khoGia();
    let bao = 0; const thoi = CB.ngheChuong(() => bao++);
    k('A2 đổi từng phần giữ phần kia; báo cho màn đang mở', CB.ghiChuong({ mac: T1 }, g) && CB.ghiChuong({ lan: 3 }, g) && bang(CB.docChuong(g), { mac: T1, lan: 3 }) && bao === 2, J(g.d));
    thoi();
    k('A2 lần kêu ngoài 1–3 bị kẹp; đọc hai lần khi chưa đổi trả CÙNG một đối tượng (useSyncExternalStore)', CB.docChuong(khoGia({ kh_chuong: J({ lan: 9 }) })).lan === 3 && CB.docChuong(g) === CB.docChuong(g));
    k('A3 kho chặn → ghi trả false (màn không được báo "đã đặt")', CB.ghiChuong({ lan: 1 }, chan) === false);
  });

  console.log('Phần 1 — B. Việc, thuốc, lần hoãn');
  await thu('B', async () => {
    const cu = khoGia({ kh_kehoach: J({ v: 1, viec: [{ id: 'a', ngay: '2026-11-08', gio: '09:00', tieu: 'Cũ', nhac: 540, xong: false, tieng: { ...T1, lan: 3 } }] }) });
    k('B1 bản lưu cũ (tieng có lan riêng) đọc nguyên việc, chuông giữ { id, ten }', bang(KH.docKeHoach(cu).viec.map((v) => [v.tieu, v.tieng]), [['Cũ', T1]]), J(KH.docKeHoach(cu).viec));
    const nhap = { ten: 'Canxi', lieu: '1 viên', ghi: '', gio: ['07:30', '20:00'], trong: 14 };
    let b = KH.themThuoc(KH.keHoachTrong(), { ...nhap, tieng: T1 }, '2026-11-08');
    const kho = khoGia(); KH.ghiKeHoach(b, kho);
    k('B2 thuốc giữ chuông qua lưu + đọc lại; chuông hỏng → bỏ chuông, giữ thuốc', bang(KH.docKeHoach(kho).thuoc[0].tieng, T1) && !('tieng' in KH.themThuoc(KH.keHoachTrong(), { ...nhap, tieng: { id: 'a b', ten: 'x' } }, '2026-11-08').thuoc[0]));
    const nhac = (x) => KH.bangCoNhac(x, HOM, 'co').viec.filter((v) => /^th:/.test(v.id)).map((v) => [v.id, v.tieng ? v.tieng.id : '', v.tieu]);
    const ra = nhac(b);
    k('B3 lời nhắc uống thuốc mang chuông của thuốc, KHÔNG nói tên thuốc', bang(ra.map((x) => x.slice(0, 2)), [['th:07:30', 't1'], ['th:20:00', 't1']]) && ra.every((x) => !/Canxi/.test(x[2])), J(ra));
    const hai = KH.themThuoc(b, { ...nhap, ten: 'Vitamin', gio: ['07:30'], tieng: { id: 't2', ten: 'Hai' } }, '2026-11-08');
    k('B3 hai thuốc cùng giờ → một lời nhắc, chuông của thuốc đứng trước; uống xong thuốc đó → chuông của thuốc còn lại; tắt nhắc thuốc đó → như vậy',
      nhac(hai)[0][1] === 't1' && nhac(KH.doiUong(hai, hai.thuoc[0].id, '07:30', '2026-11-08'))[0][1] === 't2' && nhac(KH.doiNhacThuoc(hai, hai.thuoc[0].id))[0][1] === 't2', J([nhac(hai), nhac(KH.doiUong(hai, hai.thuoc[0].id, '07:30', '2026-11-08'))]));
    b = KH.themViec(b, { ngay: '2026-11-08', gio: '09:00', tieu: 'Một', nhac: 540, tieng: T1 });
    b = KH.themViec(b, { ngay: '2026-11-08', gio: '10:00', tieu: 'Hai', nhac: 600, tieng: { id: 't2', ten: 'Khác' } });
    b = { ...b, lui: [{ id: b.viec[0].id, ngay: '2026-11-08', tieu: 'Một', ao: false, di: '', moc: 5, tieng: T1 }] };
    if (typeof CB.doiChuongTrongBang !== 'function') { k('B4 có doiChuongTrongBang', false); return; }
    const d = CB.doiChuongTrongBang(b, 't1', 'Tên mới'), x = CB.doiChuongTrongBang(b, 't1', '');
    k('B4 đổi tên chuông → tên mới ở việc, thuốc, lần hoãn; chuông khác giữ nguyên', [d.viec[0], d.thuoc[0], d.lui[0]].every((v) => bang(v.tieng, { id: 't1', ten: 'Tên mới' })) && d.viec[1].tieng.ten === 'Khác');
    k('B5 xoá chuông → việc, thuốc, lần hoãn đang dùng về Chuông của App, không mất việc / nhắc; bản gốc không bị sửa', [x.viec[0], x.thuoc[0], x.lui[0]].every((v) => !('tieng' in v)) && x.viec[0].nhac === 540 && x.viec.length === 2 && bang(x.viec[1].tieng, { id: 't2', ten: 'Khác' }) && bang(b.viec[0].tieng, T1));
    k('B5 không chỗ nào dùng → trả đúng bản cũ (không ghi thừa)', CB.doiChuongTrongBang(b, 'khong-co', '') === b);
  });

  console.log('Phần 1 — C. Số lần kêu dùng chung, xoá dữ liệu');
  await thu('C', async () => {
    const b = KH.themViec(KH.keHoachTrong(), { ngay: '2026-11-08', gio: '09:00', tieu: 'Một', nhac: 540, tieng: { ...T1, lan: 1 } });
    const so = (lan) => NM.dsNhacMay(b, '2026-11-08 08:00:00', 'co', { coTieng: () => true, lan }).length;
    k('C1 nhắc trên iPhone: số lần theo cài đặt chung (1 · 2 · 3), không theo số cũ ghi trong việc', bang([1, 2, 3].map(so), [1, 2, 3]), J([1, 2, 3].map(so)));
    k('C1 chưa đặt → 2 lần; việc dùng Chuông của App → một lần', NM.dsNhacMay(b, '2026-11-08 08:00:00', 'co', { coTieng: () => true }).length === 2 && NM.dsNhacMay(b, '2026-11-08 08:00:00', 'co', { coTieng: () => false, lan: 3 }).length === 1);
    const kho = khoGia({ kh_chu: LM.dauVet('0901234567'), kh_chuong: J({ mac: T1, lan: 3 }) }), kho2 = khoGia({ ...kho.d }), kho3 = khoGia({ ...kho.d });
    LM.xoaTatCa(kho); LM.doiKhach('0912345678', kho2); LM.doiKhach('0901234567', kho3);
    k('C2 Đăng xuất / khách khác đăng nhập → xoá kh_chuong; cùng khách → giữ', !('kh_chuong' in kho.d) && !('kh_chuong' in kho2.d) && 'kh_chuong' in kho3.d);
    k('C3 đổi tên khi kho chặn → false; tên trống → false', typeof TN.doiTenTieng === 'function' && (await TN.doiTenTieng('t1', 'A', { open() { throw new Error('x'); } })) === false && (await TN.doiTenTieng('t1', '  ', null)) === false);
  });

  console.log('Phần 1 — D. Nguồn, đường dẫn, danh mục');
  await thu('D', async () => {
    const DP = await nap('src/duongDan.js'), MN = await nap('src/noiDung/manNhom.js'), DM = (await nap('src/noiDung/nd/index.js')).DANH_MUC || [];
    const r = DP.docDuongDan('/taikhoan/chuong');
    k('D1 /taikhoan/chuong: cần đăng nhập, tab Tài khoản, quay lại Tài khoản', r.trang === 'chuong' && r.canDN && r.tab === 'taikhoan' && r.cha === '/taikhoan', J(r));
    const tn = docTho('src/components/TiengNhac.jsx'), cb = docTho('src/components/ChuongCuaBan.jsx');
    k('D2 lúc đặt nhắc chỉ CHỌN: TiengNhac.jsx không ghi âm / lưu / xoá tiếng; việc đó chỉ ở ChuongCuaBan.jsx', !!tn && !/batDauGhiAm|luuTieng|xoaTieng/.test(tn) && /batDauGhiAm\(/.test(cb) && /<ChuongCuaBan /.test(tn));
    k('D2 không gửi âm thanh đi đâu', !/fetch\(|sendBeacon|XMLHttpRequest|WebSocket|api\.js/.test(tn + cb + docTho('src/chuongCuaBan.js')));
    const khoa = [...new Set([...(tn + cb + docTho('src/pages/Chuong.jsx') + docTho('src/pages/TaiKhoan.jsx')).matchAll(/'((?:chuong|tieng)\.[A-Za-z]+)'/g)].map((m) => m[1]))];
    const coKhoa = new Map(DM.map((m) => [m.khoa, m.man]));
    k('D3 mọi chữ mới có mục danh mục; màn Chuông của bạn và Tài khoản tới được nhóm đó ở /admin', khoa.length > 30 && khoa.every((x) => coKhoa.has(x)) && ['chuong', 'taikhoan', 'kehoach', 'tienich'].every((t) => MN.nhomCuaTrang(t).includes('Tài khoản › Chuông của bạn')) && coKhoa.has('hien.tk.chuong'), khoa.filter((x) => !coKhoa.has(x)).join());
    const tk = docTho('src/pages/TaiKhoan.jsx'), dl = docTho('src/components/DuLieuMay.jsx');
    k('D4 biểu tượng riêng từng mục: chuông mic · mật khẩu khoa · mời bạn ban · lưu ra · nhập vao', /ten="mic"/.test(tk) && /bieuTuong="khoa" ten="tk\.mk"/.test(tk) && /bieuTuong="ban" ten="tk\.moi"/.test(tk) && /ten="dl\.luu" bieuTuong="ra"/.test(dl) && /ten="dl\.nhap" bieuTuong="vao"/.test(dl));
  });

  console.log('Phần 2 — Chromium (micro giả)');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET !== '1') { try { pw = require('playwright'); } catch { /* không có */ } }
  if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này (hoặc KHONG_TRINH_DUYET=1) — các ca trình duyệt CHƯA chạy');
  else await trinhDuyet(pw);
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const esbuild = require('esbuild');
  const kq = esbuild.buildSync({ entryPoints: [path.join(GOC, 'src/main.jsx')], bundle: true, write: false, outdir: path.join(GOC, '.nhap_thu'), format: 'iife', jsx: 'automatic', logLevel: 'silent', external: ['/anh/*', '/fonts/*'],
    loader: { '.json': 'json', '.svg': 'dataurl', '.webp': 'dataurl', '.png': 'dataurl', '.woff2': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' } }).outputFiles;
  const goi = kq.find((f) => f.path.endsWith('.js')).text, css = (kq.find((f) => f.path.endsWith('.css')) || { text: '' }).text;
  const html = docTho('index.html').replace(/<script type="module" src="\/src\/main.jsx"><\/script>/, '<script src="/bundle.js"></script>').replace(/<link[^>]*(googleapis|gstatic|preload)[^>]*>/g, '').replace('</head>', '<link rel="stylesheet" href="/bundle.css"></head>');
  const LM = await nap('src/luuMay.js'), SDT = '0901234567', URL_GOC = 'https://kh.test';
  const trinh = await pw.chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  async function ca(ten, { rong = 390, cao = 844, luu = {}, tieng = [], khoiTao, toiHong = false } = {}, chay) {
    const ctx = await trinh.newContext({ ignoreHTTPSErrors: true, viewport: { width: rong, height: cao }, permissions: ['microphone'], deviceScaleFactor: process.env.LUU_ANH ? 2 : 1 });
    const t = await ctx.newPage(), loi = [];
    t.on('pageerror', (e) => loi.push(e.message));
    await t.addInitScript(({ luu }) => {
      if (!sessionStorage.getItem('da_gieo')) { sessionStorage.setItem('da_gieo', '1'); for (const [x, v] of Object.entries(luu)) localStorage.setItem(x, v); }
      window.__phat = []; window.__mic = 0;
      const md = navigator.mediaDevices;
      if (md && md.getUserMedia) { const g = md.getUserMedia.bind(md); md.getUserMedia = (...a) => { window.__mic++; return g(...a).then((s) => { (window.__luong = window.__luong || []).push(s); return s; }); }; }
      HTMLMediaElement.prototype.play = function () { window.__phat.push(Date.now()); return Promise.resolve(); };
    }, { luu: { kh_token: 'tok-' + SDT, kh_chu: LM.dauVet(SDT), ...luu } });
    if (khoiTao) await t.addInitScript(khoiTao);
    await t.clock.install({ time: new Date('2026-11-08T02:00:00Z') }); // 09:00 giờ VN
    await t.route(`${URL_GOC}/**`, async (r) => {
      const p = new URL(r.request().url()).pathname, json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: J(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (p === '/bundle.css') return r.fulfill({ contentType: 'text/css', body: css });
      if (p === '/trong') return r.fulfill({ contentType: 'text/html', body: '<!doctype html>' });
      if (!p.startsWith('/api/')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: html });
      if (p === '/api/kh/toi' && !toiHong) return json(200, { khach: { sdt: SDT, ten: 'Khách thử', ngay_tao: '2026-01-01 00:00:00', qr: 'QR' } });
      return json(500, { error: 'chưa giả', code: 'LOI_GIA' });
    });
    if (tieng.length) {
      await t.goto(`${URL_GOC}/trong`);
      await t.evaluate((ds) => new Promise((xong, loi) => {
        const r = indexedDB.open('kh_tieng_nhac', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('tieng', { keyPath: 'id' });
        r.onsuccess = () => { const tx = r.result.transaction('tieng', 'readwrite'); ds.forEach(([id, ten], i) => tx.objectStore('tieng').put({ id, ten, giay: 6, mime: 'audio/webm', blob: new Blob([new Uint8Array(512)], { type: 'audio/webm' }), luc: 100 - i })); tx.oncomplete = () => { r.result.close(); xong(); }; };
        r.onerror = () => loi(r.error);
      }), tieng);
    }
    try { await chay(t, loi); k(`${ten}: không lỗi JS`, loi.length === 0, loi.join(' | ')); } catch (e) { k(`ca "${ten}" chạy không lỗi`, false, String(e && e.message).split('\n').slice(0, 4).join(' | ')); } finally { await ctx.close(); }
  }
  const mo = async (t, d) => { await t.goto(URL_GOC + d); await t.waitForSelector('.phone'); };
  const doc = (t, x) => t.evaluate((y) => JSON.parse(localStorage.getItem(y) || 'null'), x);
  const kho = (t) => t.evaluate(() => new Promise((xong) => { const r = indexedDB.open('kh_tieng_nhac', 1); r.onupgradeneeded = () => r.result.createObjectStore('tieng', { keyPath: 'id' }); r.onsuccess = () => { const q = r.result.transaction('tieng').objectStore('tieng').getAll(); q.onsuccess = () => { r.result.close(); xong(q.result.map((x) => [x.id, x.ten, x.blob.size])); }; }; }));
  const anh = async (t, ten) => { if (process.env.LUU_ANH) { fs.mkdirSync(process.env.LUU_ANH, { recursive: true }); await t.screenshot({ path: path.join(process.env.LUU_ANH, `${ten}.png`) }); } };
  const nut = (o, ten) => o.getByRole('button', { name: ten, exact: true });
  const HAI = [['t1', 'Uống thuốc tối'], ['t2', 'Mẹ nhắc tưới cây']];
  const VIEC = J({ v: 1, viec: [{ id: 'v1', ngay: '2026-11-08', gio: '09:02', tieu: 'Tưới cây', nhac: 542, xong: false, tieng: { id: 't1', ten: 'Uống thuốc tối', lan: 1 } }] });

  await ca('Tài khoản và quản lý', { tieng: HAI, luu: { kh_kehoach: VIEC } }, async (t) => {
    await mo(t, '/taikhoan');
    const dong = t.locator('.acc-it', { hasText: 'Chuông của bạn' }); await dong.waitFor();
    k('E1 Tài khoản › Cài đặt có dòng "Chuông của bạn", dòng phụ mời ghi âm', /Ghi âm lời nhắc của riêng bạn/.test(await dong.innerText()));
    await dong.scrollIntoViewIfNeeded(); await anh(t, 'tai_khoan');
    await dong.click(); await t.waitForURL(/\/taikhoan\/chuong$/);
    const man = t.locator('#chuong'), hang = (x) => man.locator('.tn-dong', { hasText: x });
    await hang('Mẹ nhắc').waitFor(); await anh(t, 'quan_ly');
    k('E2 màn có Chuông của App (đang mặc định) + hai chuông đã ghi; chưa xin micro', (await man.locator('.tn-dong').count()) === 3 && (await nut(hang('Chuông của App'), 'Mặc định').count()) === 1 && (await t.evaluate(() => window.__mic)) === 0);
    await nut(hang('Mẹ nhắc'), 'Nghe thử Mẹ nhắc tưới cây').click();
    k('E2 nghe thử phát ngay trong cú chạm', (await t.evaluate(() => window.__phat.length)) === 1);
    await nut(hang('Mẹ nhắc'), 'Đặt mặc định').click(); await man.locator('.tn-lap .filter-pill', { hasText: '3 lần' }).click();
    k('E3 đặt mặc định + số lần kêu lưu trên máy', bang(await doc(t, 'kh_chuong'), { mac: { id: 't2', ten: 'Mẹ nhắc tưới cây' }, lan: 3 }) && (await nut(hang('Chuông của App'), 'Đặt mặc định').count()) === 1, J(await doc(t, 'kh_chuong')));
    await nut(hang('Uống thuốc tối'), 'Đổi tên').click(); await man.getByLabel('Tên chuông').fill('Ba dặn'); await nut(man, 'Lưu tên').click(); await hang('Ba dặn').waitFor();
    k('E4 đổi tên → kho, danh sách và việc đang dùng cùng tên mới; âm thanh giữ nguyên', (await kho(t)).some((x) => x[0] === 't1' && x[1] === 'Ba dặn' && x[2] === 512) && (await doc(t, 'kh_kehoach')).viec[0].tieng.ten === 'Ba dặn');
    await nut(hang('Ba dặn'), 'Xoá').click();
    k('E5 bấm Xoá hỏi lại, chưa xoá; Giữ lại thì thôi', (await man.getByText('Xoá chuông này?').count()) === 1 && (await kho(t)).length === 2);
    await anh(t, 'hoi_xoa'); await nut(man, 'Giữ lại').click(); await nut(hang('Ba dặn'), 'Xoá').click(); await nut(hang('Ba dặn'), 'Xoá').click(); await hang('Ba dặn').waitFor({ state: 'detached' });
    const v = (await doc(t, 'kh_kehoach')).viec[0];
    k('E5 xoá → mất khỏi kho, việc đang dùng về Chuông của App, việc và giờ nhắc còn nguyên', (await kho(t)).length === 1 && !v.tieng && v.nhac === 542 && v.tieu === 'Tưới cây', J(v));
    await nut(hang('Mẹ nhắc'), 'Đổi tên').click(); await man.getByLabel('Tên chuông').press('Escape');
    k('E6 đang đổi tên bấm Esc → thôi đổi tên', (await man.getByLabel('Tên chuông').count()) === 0);
    await nut(hang('Mẹ nhắc'), 'Đổi tên').click(); await man.getByLabel('Tên chuông').fill('Mẹ nhắc mới'); await man.getByLabel('Tên chuông').press('Enter'); await hang('Mẹ nhắc mới').waitFor();
    k('E6 đổi tên chuông đang mặc định → tên ở mặc định đổi theo', bang((await doc(t, 'kh_chuong')).mac, { id: 't2', ten: 'Mẹ nhắc mới' }), J(await doc(t, 'kh_chuong')));
    await nut(hang('Mẹ nhắc'), 'Xoá').click(); await nut(hang('Mẹ nhắc'), 'Xoá').click(); await hang('Mẹ nhắc').waitFor({ state: 'detached' });
    k('E6 xoá chuông đang mặc định → mặc định về Chuông của App, số lần kêu giữ', bang(await doc(t, 'kh_chuong'), { mac: null, lan: 3 }) && (await nut(hang('Chuông của App'), 'Mặc định').count()) === 1);
  });
  await ca('Ghi âm ở Cài đặt', {}, async (t) => {
    await mo(t, '/taikhoan/chuong'); const man = t.locator('#chuong');
    await nut(man, 'Bắt đầu ghi âm').click(); await nut(man, 'Dừng').waitFor(); await t.clock.runFor(3000); await t.waitForTimeout(600);
    k('F1 đang ghi: đếm giây "n / 25 giây"', /[1-9]\d* \/ 25 giây/.test(await man.locator('.tn-gio').innerText()), await man.locator('.tn-gio').innerText()); await anh(t, 'dang_ghi');
    await nut(man, 'Dừng').click(); await man.getByLabel('Tên chuông').waitFor(); await anh(t, 'dat_ten');
    k('F1 tên điền sẵn "Chuông 1"', (await man.getByLabel('Tên chuông').inputValue()) === 'Chuông 1');
    await man.getByLabel('Tên chuông').fill('Con gọi'); await nut(man, 'Lưu').evaluate((b) => { b.click(); b.click(); }); await man.locator('.tn-dong', { hasText: 'Con gọi' }).waitFor();
    k('F2 bấm đúp Lưu → chỉ MỘT bản, có trong danh sách và kho; không tự đổi mặc định; micro đã nhả', (await kho(t)).length === 1 && !((await doc(t, 'kh_chuong')) || {}).mac && (await t.evaluate(() => window.__luong.every((s) => s.getTracks().every((x) => x.readyState === 'ended')))));
    await nut(man, 'Bắt đầu ghi âm').click(); await nut(man, 'Dừng').waitFor(); await man.locator('.back-btn').click(); await t.waitForTimeout(300);
    k('F3 rời màn lúc đang ghi → micro nhả hết', await t.evaluate(() => window.__luong.length === 2 && window.__luong.every((s) => s.getTracks().every((x) => x.readyState === 'ended'))));
  });
  const moBang = async (t) => { await mo(t, '/kehoach'); await t.getByText('Tháng 11 · 2026').waitFor(); await t.locator('.cd.today').first().click(); await t.locator('[role=dialog]').waitFor(); };
  await ca('Đặt nhắc ở Lịch', { tieng: HAI, luu: { kh_chuong: J({ mac: { id: 't2', ten: 'Mẹ nhắc tưới cây' }, lan: 2 }) } }, async (t) => {
    await moBang(t); await t.getByLabel('Tên việc').fill('Gọi bà'); await t.locator('.bn-hang .filter-pill').nth(1).click();
    const khoi = t.locator('.bn-tieng'); await khoi.locator('.filter-pill', { hasText: 'Mẹ nhắc' }).waitFor(); await anh(t, 'dat_nhac');
    k('G1 nhắc mới: chuông mặc định được chọn sẵn; chỉ có chọn + nghe thử, không có nút ghi âm / xoá / số lần', (await khoi.locator('.filter-pill.active').innerText()) === 'Mẹ nhắc tưới cây' && (await khoi.getByRole('button', { name: /Bắt đầu ghi âm|Xoá|lần/ }).count()) === 0);
    await nut(khoi, 'Thêm, sửa chuông ›').click();
    const bangQl = t.locator('[role=dialog]').last(); await bangQl.locator('.tn-dong').nth(2).waitFor(); await anh(t, 'bang_chong');
    await t.keyboard.press('Escape'); await t.waitForTimeout(150);
    k('G2 Esc chỉ đóng bảng chuông, bảng đặt nhắc và chữ đã gõ còn nguyên', (await t.locator('[role=dialog]').count()) === 1 && (await t.getByLabel('Tên việc').inputValue()) === 'Gọi bà');
    await nut(khoi, 'Thêm, sửa chuông ›').click(); await nut(bangQl, 'Bắt đầu ghi âm').click(); await nut(bangQl, 'Dừng').waitFor(); await t.waitForTimeout(900); await nut(bangQl, 'Dừng').click();
    await bangQl.getByLabel('Tên chuông').fill('Vừa ghi'); await nut(bangQl, 'Lưu').click(); await khoi.locator('.filter-pill.active', { hasText: 'Vừa ghi' }).waitFor();
    k('G3 lưu chuông mới → bảng chuông đóng, chuông mới được chọn, chữ đã gõ còn nguyên', (await t.locator('[role=dialog]').count()) === 1 && (await t.getByLabel('Tên việc').inputValue()) === 'Gọi bà');
    await t.locator('.nv-luu').click(); await t.locator('[role=dialog]').waitFor({ state: 'detached' });
    const v = (await doc(t, 'kh_kehoach')).viec[0];
    k('G4 việc lưu { id, ten } của chuông vừa chọn', v.tieu === 'Gọi bà' && v.tieng.ten === 'Vừa ghi' && Object.keys(v.tieng).sort().join() === 'id,ten', J(v));
  });
  await ca('Esc khi màn dưới vừa vẽ lại', { tieng: HAI, luu: { kh_kehoach: VIEC } }, async (t) => {
    await moBang(t); await t.getByLabel('Tên việc').fill('Gọi bà'); await t.locator('.bn-hang .filter-pill').nth(1).click();
    await nut(t.locator('.bn-tieng'), 'Thêm, sửa chuông ›').click();
    const q = t.locator('.tn-quan-ly'); await nut(q.locator('.tn-dong', { hasText: 'Uống thuốc tối' }), 'Đổi tên').click(); await q.getByLabel('Tên chuông').fill('Tên khác'); await nut(q, 'Lưu tên').click();
    await q.locator('.tn-dong', { hasText: 'Tên khác' }).waitFor(); await t.waitForTimeout(100); await t.keyboard.press('Escape'); await t.waitForTimeout(200);
    k('G2 đổi tên chuông đang có việc dùng (màn Kế hoạch vẽ lại) rồi Esc → vẫn chỉ đóng bảng chuông', (await t.locator('[role=dialog]').count()) === 1 && (await t.getByLabel('Tên việc').inputValue()) === 'Gọi bà', await t.locator('[role=dialog]').count());
    await t.keyboard.press('Escape'); await t.waitForTimeout(200);
    k('G2 Esc lần nữa → đóng bảng đặt nhắc', (await t.locator('[role=dialog]').count()) === 0);
  });
  await ca('Chưa biết khách là ai', { tieng: HAI, toiHong: true, luu: { kh_chu: LM.dauVet('0999999999'), kh_kehoach: VIEC, kh_chuong: J({ mac: { id: 't2', ten: 'Mẹ nhắc tưới cây' }, lan: 2 }) } }, async (t) => {
    await moBang(t); await t.getByLabel('Tên việc').fill('A'); await t.locator('.bn-hang .filter-pill').nth(1).click(); await t.waitForTimeout(400);
    const chu = await t.locator('body').innerText(), khoi = await t.locator('.bn-tieng').count();
    await mo(t, '/kehoach/uongthuoc'); await t.locator('.today-btn').click(); await t.waitForTimeout(300); const chu2 = await t.locator('body').innerText();
    await mo(t, '/taikhoan/chuong'); await t.waitForTimeout(300); const chu3 = await t.locator('body').innerText(); await mo(t, '/taikhoan'); await t.waitForTimeout(300); const chu4 = await t.locator('body').innerText();
    k('P1 máy còn chuông của người trước, chưa lấy được hồ sơ → không màn nào hiện tên chuông / cho nghe, xoá', khoi === 0 && ![chu, chu2, chu3, chu4].some((x) => /Mẹ nhắc|Uống thuốc tối/.test(x)) && (await kho(t)).length === 2, J([khoi, chu3.slice(0, 200)]));
  });
  await ca('Chuông mặc định mất tệp', { tieng: [['t1', 'Uống thuốc tối']], luu: { kh_chuong: J({ mac: { id: 'mat', ten: 'Đã mất' }, lan: 2 }) } }, async (t) => {
    await moBang(t); await t.getByLabel('Tên việc').fill('A'); await t.locator('.bn-hang .filter-pill').nth(1).click(); const khoi = t.locator('.bn-tieng'); await khoi.locator('.filter-pill', { hasText: 'Uống thuốc tối' }).waitFor(); await t.waitForTimeout(150);
    k('G7 chuông mặc định không còn trên máy → nhắc mới chọn Chuông của App, không báo "chưa có trên máy"', (await khoi.locator('.filter-pill.active').innerText()) === 'Chuông của App' && !/Đã mất/.test(await khoi.innerText()), await khoi.innerText());
  });
  await ca('Xoá toàn bộ Kế hoạch', { tieng: HAI, luu: { kh_kehoach: VIEC, kh_chuong: J({ mac: { id: 't2', ten: 'Mẹ nhắc tưới cây' }, lan: 3 }) } }, async (t) => {
    await mo(t, '/kehoach'); await t.getByText('Xoá toàn bộ dữ liệu Kế hoạch').click(); const hoi = t.getByText(/Bấm lần nữa để xoá hết/); const cau = await hoi.innerText(); await hoi.click(); await t.waitForTimeout(400);
    k('G8 câu hỏi lại nói rõ có xoá chuông tự ghi; xoá xong kho trống, mặc định về Chuông của App, số lần kêu giữ', /chuông tự ghi/.test(cau) && (await kho(t)).length === 0 && bang(await doc(t, 'kh_chuong'), { mac: null, lan: 3 }), J([cau, await doc(t, 'kh_chuong')]));
  });
  await ca('Không mở khung chuông', { tieng: HAI, luu: { kh_chuong: J({ mac: { id: 't2', ten: 'Mẹ nhắc tưới cây' }, lan: 2 }) } }, async (t) => {
    await moBang(t); await t.getByLabel('Tên việc').fill('Tưới'); await t.locator('.nv-luu').click(); await t.locator('[role=dialog]').waitFor({ state: 'detached' });
    k('G5 đặt nhắc nhanh (không mở khung chuông) vẫn dùng chuông mặc định', ((await doc(t, 'kh_kehoach')).viec[0].tieng || {}).id === 't2');
  });
  await ca('Sửa việc cũ', { tieng: HAI, luu: { kh_kehoach: J({ v: 1, viec: [{ id: 'v1', ngay: '2026-11-08', gio: '20:00', tieu: 'Việc cũ', nhac: 1200, xong: false }] }), kh_chuong: J({ mac: { id: 't2', ten: 'Mẹ nhắc tưới cây' }, lan: 2 }) } }, async (t) => {
    await moBang(t); await t.locator('.nv-co .ti').click(); await t.getByLabel('Tên việc').fill('Việc cũ sửa'); await t.locator('.nv-luu').click(); await t.locator('[role=dialog]').waitFor({ state: 'detached' });
    k('G6 sửa việc đặt từ trước (Chuông của App) → KHÔNG tự nhảy sang chuông mặc định', !(await doc(t, 'kh_kehoach')).viec[0].tieng);
  });
  await ca('Uống thuốc', { tieng: HAI }, async (t) => {
    await mo(t, '/kehoach/uongthuoc'); await t.locator('.today-btn').click();
    await t.getByLabel('Tên thuốc').fill('Canxi'); const khoi = t.locator('.bn-tieng'); await khoi.locator('.filter-pill', { hasText: 'Uống thuốc tối' }).click(); await khoi.scrollIntoViewIfNeeded(); await anh(t, 'uong_thuoc');
    await t.locator('[role=dialog] .checkout-btn').click(); await t.locator('.med-card').waitFor();
    k('H1 thêm thuốc: chọn được chuông, lưu cùng thuốc', bang((await doc(t, 'kh_kehoach')).thuoc[0].tieng, { id: 't1', ten: 'Uống thuốc tối' }), J((await doc(t, 'kh_kehoach')).thuoc));
  });
  await ca('Thuốc mới lấy chuông mặc định', { tieng: HAI, luu: { kh_chuong: J({ mac: { id: 't2', ten: 'Mẹ nhắc tưới cây' }, lan: 2 }) } }, async (t) => {
    await mo(t, '/kehoach/uongthuoc'); await t.locator('.today-btn').click(); await t.getByLabel('Tên thuốc').fill('Canxi'); await t.locator('[role=dialog] .checkout-btn').click(); await t.locator('.med-card').waitFor();
    k('H2 thêm thuốc không chọn gì → dùng chuông mặc định', ((await doc(t, 'kh_kehoach')).thuoc[0].tieng || {}).id === 't2');
  });
  for (const lan of [1, 3]) {
    await ca(`Tới giờ, kêu ${lan} lần`, { tieng: HAI, luu: { kh_kehoach: VIEC, kh_chuong: J({ mac: null, lan }) } }, async (t) => {
      await mo(t, '/trangchu'); await t.clock.runFor(135000); await t.locator('.dai-nhac').waitFor(); await t.waitForTimeout(300);
      await t.clock.runFor(150000);
      k(`I${lan} việc ghi lan cũ = 1, cài đặt chung ${lan} → kêu đúng ${lan} lần`, (await t.evaluate(() => window.__phat.length)) === lan, await t.evaluate(() => window.__phat.length));
    });
  }
  await ca('Máy không ghi âm được', { khoiTao: () => { delete window.MediaRecorder; }, luu: { kh_chuong: J({ mac: { id: 't2', ten: 'X' }, lan: 2 }) } }, async (t) => {
    await mo(t, '/taikhoan'); await t.locator('.acc-it', { hasText: 'Thông tin cá nhân' }).waitFor();
    const an = (await t.locator('.acc-it', { hasText: 'Chuông của bạn' }).count()) === 0;
    await mo(t, '/taikhoan/chuong'); const chu = await t.locator('#chuong').innerText();
    await moBang(t); await t.getByLabel('Tên việc').fill('A'); await t.locator('.nv-luu').click(); await t.locator('[role=dialog]').waitFor({ state: 'detached' });
    k('K1 ẩn dòng ở Tài khoản, mở thẳng đường dẫn thì nói rõ, nhắc mới dùng Chuông của App', an && /chưa tự ghi âm được/.test(chu) && !(await doc(t, 'kh_kehoach')).viec[0].tieng, chu);
  });
  for (const [rong, cao] of [[320, 568], [360, 740], [390, 844], [768, 1024], [1180, 820]]) {
    await ca(`Khổ ${rong}`, { rong, cao, tieng: [['t1', 'Mẹ nhắc uống thuốc sau bữa tối'], ['t2', 'Ba']] }, async (t) => {
      const tran = () => t.evaluate(() => [...document.querySelectorAll('#chuong *, .bn-tieng *, .acc-it *')].filter((e) => { const r = e.getBoundingClientRect(); return !e.closest('.aurora-bg') && r.width && r.right > innerWidth + 1; }).map((e) => e.className || e.tagName).slice(0, 4));
      await mo(t, '/taikhoan/chuong'); await t.locator('.tn-dong').nth(2).waitFor(); const a = await tran(); await anh(t, `kho_${rong}`);
      await moBang(t); await t.locator('.bn-hang .filter-pill').nth(1).click(); await t.locator('.bn-tieng .filter-pill').nth(2).waitFor(); const b = await tran();
      k(`L ${rong}px: màn Chuông của bạn và khối chọn chuông không tràn ngang`, a.length === 0 && b.length === 0, J([a, b]));
    });
  }
  await trinh.close();
}
