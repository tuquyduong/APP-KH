#!/usr/bin/env node
// THỬ KH-FACEID-1 — đăng nhập bằng Face ID / vân tay (hợp đồng POS v71, cầu nối mục 2d). PHẢI ĐỎ trên code gốc (chưa có src/passkey.js).
// Bài này: hàm thuần + máy xác thực / khung / POS GIẢ (không trình duyệt). Trọn luồng với POS thật + Chromium có máy xác thực ảo: kho POS viec/FACEID-1/thu_dau_cuoi.js.
// Chạy: node cong_cu/thu_KHFACEID1.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');
const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0, lan = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); } };
const thu = async (ten, f) => { try { await f(); } catch (e) { k(`${ten} chạy hết mục`, false, e && e.message); } };
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const J = JSON.stringify;

// ── môi trường giả ──
const KHO = new Map();
const khoThat = { getItem: (x) => (KHO.has(x) ? KHO.get(x) : null), setItem: (x, v) => { KHO.set(x, String(v)); }, removeItem: (x) => { KHO.delete(x); } };
globalThis.localStorage = khoThat;
globalThis.window = { location: { hostname: 'tuquyduong.com' }, localStorage: khoThat, addEventListener() {}, removeEventListener() {} };
let pos = {}, daGoi = [];
globalThis.fetch = async (u, o) => {
  const cua = `${o.method} ${String(u).replace(/^.*\/api\/kh/, '')}`, than = o.body ? JSON.parse(o.body) : undefined;
  daGoi.push([cua, than]);
  const kq = pos[cua] || { status: 404, body: { error: 'không có', code: 'KHONG_TIM_THAY' } };
  const r = typeof kq === 'function' ? kq(than) : kq;
  return { ok: (r.status || 200) < 400, status: r.status || 200, json: async () => r.body };
};
const datNav = (credentials) => Object.defineProperty(globalThis, 'navigator', { value: { credentials }, configurable: true });
const dem = (s) => new Uint8Array(Buffer.from(s)).buffer;
const loiTen = (ten) => Object.assign(new Error('x'), { name: ten });
const TC_BAT = { challenge: 'AAEC_-8', rp: { id: 'tuquyduong.com', name: 'TQD' }, user: { id: 'dXNlcg', name: '0909', displayName: 'Linh' }, excludeCredentials: [{ id: 'Y3U', type: 'public-key', transports: ['internal'] }] };
const TC_VAO = { challenge: 'AAEC_-8', rpId: 'tuquyduong.com', userVerification: 'required' };
const CRED = { id: 'bWE', type: 'public-key', authenticatorAttachment: 'platform', response: { clientDataJSON: dem('kh'), attestationObject: dem('att'), getTransports: () => ['internal'] } };
const ASSERT = { id: 'bWE', type: 'public-key', response: { clientDataJSON: dem('kh'), authenticatorData: dem('du'), signature: dem('ky'), userHandle: dem('nguoi') } };
const POS_TOT = (sdt = '0909000001') => ({
  'POST /passkey/dang-ky/bat-dau': { body: { success: true, tuy_chon: TC_BAT } }, 'POST /passkey/dang-ky/xong': { body: { success: true, passkey: { id: 7, ten_may: 'iPhone' } } },
  'POST /dang-nhap/passkey/bat-dau': { body: { success: true, tuy_chon: TC_VAO } }, 'POST /dang-nhap/passkey/xong': { body: { success: true, token: 'tk-moi', khach: { sdt }, passkey_id: 7 } },
  'DELETE /passkey/7': { body: { success: true } } });
const MAY = 'kh_passkey_may';

/** FaceId.jsx THẬT (esbuild của vite) với React nhỏ (useState / useRef / useEffect) + kho, máy, POS giả. passkey.nenMoi là hàm THẬT. */
async function dungManFaceId() {
  const os = require('os'), tam = fs.mkdtempSync(path.join(os.tmpdir(), 'khfd_')), ra = path.join(tam, 'fd.mjs');
  const G = globalThis.__FD = {};
  const gia = (t) => ({ contents: t, loader: 'js' });
  await require(path.join(GOC, 'node_modules/esbuild')).build({ entryPoints: [path.join(GOC, 'src/components/FaceId.jsx')], bundle: true, format: 'esm', outfile: ra, jsx: 'automatic', loader: { '.css': 'empty' }, logLevel: 'silent', plugins: [{ name: 'gia', setup(b) {
    b.onResolve({ filter: /^react$|^react\/jsx-runtime$|duLieuKhach\.js$|luuMay\.js$|quaChaoMung\.js$|\/api\.js$|\/nd\.js$|passkey\.js$|Chu\.jsx$|BangNoi\.jsx$|BieuTuong\.jsx$|IcoFaceId\.jsx$|Thongbao\.jsx$/ }, (a) => ({ path: a.path, namespace: 'gia' }));
    b.onLoad({ filter: /.*/, namespace: 'gia' }, ({ path: p }) => {
      if (p === 'react') return gia('const g = globalThis.__FD; export const useState = (v) => g.R.useState(v), useRef = (v) => g.R.useRef(v), useEffect = (f, d) => g.R.useEffect(f, d);');
      if (/jsx-runtime/.test(p)) return gia('export const Fragment = "nhom"; export const jsx = (t, p) => ({ t, p }); export const jsxs = jsx;');
      if (/passkey/.test(p)) return { resolveDir: path.join(GOC, 'src'), loader: 'js', contents: `const g = globalThis.__FD, k = () => g.kho;
        const docMay = () => k().may, chuaMoi = () => !k().daMoi; export { docMay }; export const ghiDaMoi = () => { k().daMoi = true; };
        export const hoTroPasskey = () => new Promise((ok) => setTimeout(() => ok(k().co), k().treHoTro || 0));
        ${docTho('src/passkey.js').match(/const TRANG_MOI[^\n]*/)[0]} ${docTho('src/passkey.js').match(/export const nenMoi[^\n]*/)[0]}
        export const batPasskey = async (s) => { k().bat.push([s]); if (k().treBat) await new Promise((ok) => setTimeout(ok, k().treBat)); return k().batRa || {}; };
        export const tatTrenMay = async () => { if (k().tatLoi) throw new Error(k().tatLoi); k().tat += 1; };` };
      return gia(`const g = globalThis.__FD, k = () => g.kho; export const cuaToi = 1, dungCua = () => ({ dl: { khach: k().khach } }), docQuaBao = () => k().daBaoQua, quaCanBao = (kh, da) => (k().qua && !da ? { soTien: 1 } : null);
        export const luuToken = (t) => k().token.push(t), layPasskey = async () => ({ data: k().ds || [] }), dangCheDoSua = () => false;
        export const nd = (x) => (x === 'fd.daBat' ? '✓ Đã bật' : x), ndDau = () => ({}), ndHien = (x) => (x === 'hien.faceid' ? k().congTac : k().congTacMoi); export const Ico = () => null;
        export default ${/Chu\.jsx/.test(p) ? "({ k: x, as = 'span', ...p }) => ({ t: as, p: { ...p, children: x } })" : /BangNoi/.test(p) ? "(p) => ({ t: 'div', p: { children: [p.tieuDe, p.children] } })" : /Thongbao/.test(p) ? "(p) => ({ t: 'div', p: { children: p.chu } })" : '() => null'};`);
    });
  } }] });
  const M = await import(pathToFileURL(ra).href); fs.rmSync(tam, { recursive: true, force: true });
  G.dat = (o) => { G.kho = { bat: [], token: [], tat: 0, ...o }; return G.kho; };
  G.gan = (ten, props) => {
    const o = []; let i = 0, cay = null, ban = true, cho = [];
    const R = { useState: (v) => { const n = i++; if (!(n in o)) o[n] = v; return [o[n], (x) => { const m = typeof x === 'function' ? x(o[n]) : x; if (m !== o[n]) { o[n] = m; ban = true; } }]; }, useRef: (v) => { const n = i++; if (!(n in o)) o[n] = { current: v }; return o[n]; },
      useEffect: (f, d) => { const n = i++; if (!(n in o) || !d || d.some((x, j) => x !== o[n][j])) { o[n] = d || []; cho.push(f); } } };
    const moRong = (x) => { if (x == null || typeof x !== 'object') return x; if (Array.isArray(x)) return x.map(moRong); if (typeof x.t === 'function') return moRong(x.t(x.p)); return { t: x.t, p: { ...x.p, children: moRong(x.p.children) } }; };
    const veLai = () => { for (let n = 0; ban && n < 50; n++) { ban = false; i = 0; cho = []; G.R = R; const x = M[ten](props); const ds = cho; cay = moRong(x); ds.forEach((f) => f()); if (G.kho.qua) G.kho.daBaoQua = true; /* BangQuaChao ghi cờ trong effect của lần vẽ đầu */ } };
    const yen = async () => { for (let n = 0; n < 12; n++) { veLai(); await new Promise((ok) => setTimeout(ok, 1)); } veLai(); };
    const duyet = (x, f) => (x == null || typeof x !== 'object' ? null : Array.isArray(x) ? x.reduce((a, y) => a || duyet(y, f), null) : f(x) ? x : duyet(x.p.children, f));
    const tim = (lop) => duyet(cay, (x) => String(x.p.className || '').split(' ').includes(lop));
    return { yen, tim, ve: veLai, chu: () => JSON.stringify(cay) || '', co: (s) => (JSON.stringify(cay) || '').includes(s), go: (v) => { const x = duyet(cay, (y) => y.t === 'input'); if (x) x.p.onChange({ target: { value: v } }); veLai(); },
      bam: async (lop) => { const x = tim(lop); if (x) (x.p.onSubmit || x.p.onClick)({ preventDefault() {} }); await yen(); } };
  };
  return G;
}

(async () => {
  let P = null;
  try { P = await nap('src/passkey.js'); } catch (e) { k('A0 có src/passkey.js', false, e.message); }
  if (P) {
    console.log('A. Mã hoá + dấu trên máy');
    await thu('A', async () => {
      const mau = [0, 1, 2, 3, 20, 32, 65, 300].map((n) => crypto.randomBytes(n));
      k('A1 base64url khớp Node ở mọi độ dài (hai chiều), nhận cả chuỗi có "="', mau.every((b) => P.maHoa(b) === b.toString('base64url') && Buffer.from(P.giaiMa(b.toString('base64url'))).equals(b))
        && Buffer.from(P.giaiMa(mau[1].toString('base64url') + '==')).equals(mau[1]));
      const L0 = await nap('src/luuMay.js'); P.ghiMay(7, 'bWE', L0.dauVet('0909000001')); k('A2 dấu máy: chỉ { id, ma, chu } — chu là dấu vết, không SĐT, không token', J(Object.keys(P.docMay())) === '["id","ma","chu"]' && !KHO.get(MAY).includes('909000001'));
      P.quenMayCua('0909000002'); const giu = P.docMay(); P.quenMayCua('+84909000001'); const het = P.docMay(); P.ghiMay(7, 'cu-khong-chu'); P.quenMayCua('0909000002');
      k('A7 xoá tài khoản: quên dấu của CHÍNH khách đó, giữ dấu khách khác chung máy; dấu không rõ chủ → quên', giu?.id === 7 && het === null && P.docMay() === null);
      k('A3 dấu hỏng → null, không vỡ', ['x', '{}', '{"id":"7","ma":"a"}', 'null'].every((v) => { KHO.set(MAY, v); return P.docMay() === null; }));
      const chan = () => { throw new Error('chặn'); };
      P.ghiMay(1, 'a', 'x', chan); P.quenMay(chan); P.ghiDaMoi(chan);
      k('A4 kho bị chặn: không ném; coi như ĐÃ mời (không hỏi mãi)', P.docMay(chan) === null && P.chuaMoi(chan) === false);
      KHO.clear(); const truoc = P.chuaMoi(); P.ghiDaMoi(); k('A5 mời đúng một lần mỗi máy', truoc === true && P.chuaMoi() === false);
      const L = await nap('src/luuMay.js');
      k('A6 dấu máy + cờ mời KHÔNG thuộc dữ liệu xoá khi Đăng xuất / đổi khách, KHÔNG vào tệp chuyển dữ liệu', ![...L.KHOA_DU_LIEU].some((x) => /passkey/.test(x)) && !/passkey/.test(docTho('src/chuyenDuLieu.js')));
    });

    console.log('B. Máy có dùng được không (web)');
    await thu('B', async () => {
      const ho = async (host, pkc) => { window.location.hostname = host; window.PublicKeyCredential = pkc; return P.hoTroPasskey(); };
      const co = { isUserVerifyingPlatformAuthenticatorAvailable: async () => true };
      k('B1 đúng tên miền + máy có Face ID / vân tay → true', await ho('tuquyduong.com', co) === true);
      k('B2 địa chỉ khác (xem thử, www, tên miền giả) → false', (await Promise.all(['app-kh.pages.dev', 'www.tuquyduong.com', 'tuquyduong.com.vn'].map(async (h) => { window.location.hostname = h; window.PublicKeyCredential = co; return P.hoTroPasskey(); }))).every((x) => x === false));
      k('B3 trình duyệt cũ / máy không có / hàm ném lỗi → false', await ho('tuquyduong.com', undefined) === false && await ho('tuquyduong.com', { isUserVerifyingPlatformAuthenticatorAvailable: async () => false }) === false
        && await ho('tuquyduong.com', { isUserVerifyingPlatformAuthenticatorAvailable: async () => { throw new Error('x'); } }) === false && await ho('tuquyduong.com', {}) === false);
      window.PublicKeyCredential = co;
    });

    console.log('C. Bật / đăng nhập / tắt trên web');
    const loiCua = async (f) => { try { await f(); return null; } catch (e) { return e; } };
    await thu('C', async () => {
      let nhan = null; pos = POS_TOT(); KHO.clear(); daGoi = [];
      datNav({ create: async (o) => { nhan = o.publicKey; return CRED; }, get: async (o) => { nhan = o.publicKey; return ASSERT; } });
      const r = await P.batPasskey('0909000001');
      k('C1 bật: challenge / mã người / khoá đang có đổi sang byte, trường khác giữ nguyên', Buffer.from(nhan.challenge).toString('base64url') === TC_BAT.challenge && Buffer.from(nhan.user.id).toString() === 'user'
        && Buffer.from(nhan.excludeCredentials[0].id).toString() === 'cu' && nhan.rp.id === 'tuquyduong.com');
      k('C2 gửi POS đúng dạng JSON; ghi dấu máy { 7, mã khoá }; không đổi phiên', J(daGoi[1]) === J(['POST /passkey/dang-ky/xong', { tra_loi: { id: 'bWE', rawId: 'bWE', type: 'public-key', clientExtensionResults: {}, authenticatorAttachment: 'platform',
        response: { clientDataJSON: P.maHoa(dem('kh')), attestationObject: P.maHoa(dem('att')), transports: ['internal'] } } }]) && P.docMay().id === 7 && P.docMay().ma === 'bWE' && J(r) === '{}', J(daGoi[1]));
      KHO.clear(); daGoi = [];
      const v = await P.vaoBangPasskey();
      k('C3 đăng nhập: gửi đủ clientDataJSON / authenticatorData / signature / userHandle; trả token + khách; ghi dấu máy', v.token === 'tk-moi' && v.khach.sdt === '0909000001' && P.docMay().id === 7
        && J(Object.keys(daGoi[1][1].tra_loi.response)) === '["clientDataJSON","authenticatorData","signature","userHandle"]');
      for (const [ten, ma] of [['NotAllowedError', 'HUY'], ['AbortError', 'HUY'], ['NotSupportedError', 'KHONG_HO_TRO'], ['SecurityError', 'LOI']]) {
        datNav({ get: async () => { throw loiTen(ten); } }); const e = await loiCua(() => P.vaoBangPasskey());
        k(`C4 ${ten} → ${ma}${ma === 'HUY' ? ' (không câu báo)' : ' + câu báo'}, dấu máy giữ`, e && e.code === ma && (ma === 'HUY' ? e.message === '' : e.message.length > 10) && !!P.docMay(), e && e.code);
      }
      datNav({ get: async () => ASSERT }); let chet = null;
      window.PublicKeyCredential = { signalUnknownCredential: async (o) => { chet = o; } };
      pos['POST /dang-nhap/passkey/xong'] = { status: 400, body: { error: 'đã tắt', code: 'PASSKEY_KHONG_CON' } };
      const e5 = await loiCua(() => P.vaoBangPasskey());
      k('C5 POS báo khoá không còn → quên dấu máy, báo máy bỏ khoá chết, ném câu của POS', e5.code === 'PASSKEY_KHONG_CON' && e5.message === 'đã tắt' && P.docMay() === null && J(chet) === '{"rpId":"tuquyduong.com","credentialId":"bWE"}');
      P.ghiMay(7, 'bWE'); pos['POST /dang-nhap/passkey/xong'] = { status: 400, body: { error: 'hết hạn', code: 'PASSKEY_HET_HAN' } };
      await loiCua(() => P.vaoBangPasskey()); k('C6 lỗi khác của POS (hết hạn, mạng…) → GIỮ dấu máy', P.docMay() !== null);
      pos = POS_TOT(); await P.tatTrenMay(); k('C7 tắt: gọi DELETE đúng id rồi mới quên dấu', P.docMay() === null && daGoi.at(-1)[0] === 'DELETE /passkey/7');
      P.ghiMay(7, 'bWE'); pos['DELETE /passkey/7'] = { status: 404, body: { error: 'x', code: 'PASSKEY_KHONG_CO' } }; await P.tatTrenMay();
      const het = P.docMay() === null; P.ghiMay(7, 'bWE'); pos['DELETE /passkey/7'] = { status: 500, body: { error: 'x', code: 'LOI_MAY_CHU' } };
      const e8 = await loiCua(() => P.tatTrenMay()); k('C8 tắt: POS nói không còn → coi như đã tắt; POS lỗi → ném, GIỮ dấu (không báo tắt giả)', het && e8 && P.docMay() !== null);
    });
    await thu('D', async () => {
      console.log('D. Máy đã có sẵn khoá (cài lại App, khoá đồng bộ)');
      datNav({ create: async () => { throw loiTen('InvalidStateError'); }, get: async () => ASSERT }); pos = POS_TOT('0909000001'); KHO.clear(); daGoi = [];
      const r = await P.batPasskey('0909000001');
      k('D1 khoá của ĐÚNG khách → xác nhận bằng khoá cũ, không đăng ký thêm, trả token mới', r.token === 'tk-moi' && P.docMay().id === 7 && !daGoi.some((x) => x[0] === 'POST /passkey/dang-ky/xong'));
      KHO.clear(); pos = POS_TOT('0909999999');
      const e = await loiCua(() => P.batPasskey('0909000001'));
      k('D2 khoá của khách KHÁC → lỗi, không ghi dấu, token người khác không lộ ra', e && e.code === 'LOI' && P.docMay() === null && !J([...KHO]).includes('tk-moi'));
      P.ghiMay(3, 'cu'); await loiCua(() => P.batPasskey('0909000001')); k('D3 … dấu máy cũ được giữ nguyên', J(P.docMay()) === '{"id":3,"ma":"cu"}');
    });

    console.log('E. App iPhone (cầu nối mục 2d)');
    const khungGia = (thongTin, ham = {}) => { const g = []; const f = (ten) => async (t) => { g.push([ten, t]); const x = ham[ten]; return typeof x === 'function' ? x(t) : x || {}; };
      window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: { TQDKhung: { thongTin: async () => thongTin, taoPasskey: f('taoPasskey'), dungPasskey: f('dungPasskey') } } }; return g; };
    const napMoi = async () => { // iphone.js nhớ số cầu nối một lần → nạp bản riêng mỗi ca (kèm passkey.js trỏ tới đúng bản đó)
      const m = `?ca=${++lan}`, tam = path.join(GOC, 'src', `.thu_faceid_${process.pid}_${lan}.mjs`);
      fs.writeFileSync(tam, docTho('src/passkey.js').replace("'./iphone.js'", `'./iphone.js${m}'`));
      try { return { P: await nap(path.relative(GOC, tam)), I: await import(pathToFileURL(path.join(GOC, 'src/iphone.js')).href + m) }; } finally { fs.unlinkSync(tam); }
    };
    await thu('E', async () => {
      window.location.hostname = 'localhost';
      for (const [ten, tt, dung] of [['v4 iOS 16+', { cau_noi: 4, passkey: true }, true], ['v4 iOS 15', { cau_noi: 4, passkey: false }, false], ['v3 (bản dựng 28)', { cau_noi: 3 }, false], ['v3 lạ có cờ', { cau_noi: 3, passkey: true }, false]]) {
        const g = khungGia(tt); const { P: P2, I } = await napMoi(); const h = await P2.hoTroPasskey(), bo = await I.taoPasskey(TC_BAT);
        k(`E1 khung ${ten} → ${dung ? 'hiện' : 'ẩn, không gọi khung'}`, h === dung && (dung ? g.length === 1 : J(bo) === '{"bo_qua":true}' && !g.length));
      }
      pos = POS_TOT(); KHO.clear(); daGoi = [];
      const credential = { id: 'aXA', rawId: 'aXA', type: 'public-key', response: { clientDataJSON: 'a', attestationObject: 'b' } }, assertion = { id: 'aXA', response: { signature: 's' } };
      let g = khungGia({ cau_noi: 4, passkey: true }, { taoPasskey: { credential }, dungPasskey: { assertion } }); let m = await napMoi();
      datNav({ create: async () => { throw new Error('không được gọi'); }, get: async () => { throw new Error('không được gọi'); } });
      await m.P.batPasskey('0909000001'); await m.P.vaoBangPasskey();
      k('E2 trong App iPhone: tuy_chon đưa khung NGUYÊN VĂN, đăng nhập thêm đúng khoá máy đang nhớ (FACEID-3), câu trả lời gửi POS NGUYÊN VĂN, không gọi navigator.credentials', J(g) === J([['taoPasskey', { tuy_chon: TC_BAT }], ['dungPasskey', { tuy_chon: { ...TC_VAO, allowCredentials: [{ id: 'aXA', type: 'public-key', transports: ['internal'] }] } }]])
        && J(daGoi.filter((x) => /xong/.test(x[0])).map((x) => x[1].tra_loi)) === J([credential, assertion]));
      for (const loi of ['HUY', 'KHONG_HO_TRO', 'LOI']) { khungGia({ cau_noi: 4, passkey: true }, { dungPasskey: { loi } }); m = await napMoi(); const e = await loiCua(() => m.P.vaoBangPasskey()); k(`E3 khung trả ${loi} → mã ${loi}${loi === 'HUY' ? ', không câu báo' : ''}`, e.code === loi && (e.message === '') === (loi === 'HUY')); }
      g = khungGia({ cau_noi: 4, passkey: true }, { taoPasskey: { loi: 'DA_CO' }, dungPasskey: { assertion } }); m = await napMoi(); KHO.clear(); P.ghiMay(9, 'cua-khach-khac'); const r = await m.P.batPasskey('0909000001');
      k('E4 khung trả DA_CO → xác nhận bằng khoá của CHÍNH khách này (POS nêu), không phải khoá máy đang nhớ của khách khác', r.token === 'tk-moi' && J(g.at(-1)[1].tuy_chon.allowCredentials.map((x) => x.id)) === '["Y3U"]');
      const mat = []; for (const loi of ['KHONG_HO_TRO', 'LOI', 'HUY']) { khungGia({ cau_noi: 4, passkey: true }, { dungPasskey: { loi } }); m = await napMoi(); P.ghiMay(7, 'bWE'); await loiCua(() => m.P.vaoBangPasskey()); mat.push(P.docMay() === null); }
      k('E6 khung báo máy không còn khoá → quên dấu máy (nút ẩn, gạt bật lại được); lỗi khác / khách đóng → giữ', J(mat) === '[true,false,false]', J(mat));
      khungGia({ cau_noi: 4, passkey: true }, { taoPasskey: { loi: 'DA_CO' }, dungPasskey: { loi: 'KHONG_HO_TRO' } }); m = await napMoi(); P.ghiMay(9, 'cua-khach-khac'); await loiCua(() => m.P.batPasskey('0909000001'));
      k('E7 A gạt bật mà khoá của A đã chết → KHÔNG quên dấu máy của khách khác', P.docMay()?.id === 9);
      khungGia({ cau_noi: 4, passkey: true }, { dungPasskey: () => { throw new Error('vỡ'); } }); m = await napMoi(); const e5 = await loiCua(() => m.P.vaoBangPasskey());
      k('E5 khung ném / trả rỗng → LOI, không treo', e5.code === 'LOI'); delete window.Capacitor;
    });
  }

  console.log('F. Hợp đồng + danh mục + màn');
  await thu('F', async () => {
    const hd = docTho('thiet_ke/HOP_DONG_API_KH.md'), so = +((/^PHIEN_BAN: (\d+)$/m.exec(hd) || [])[1]), chep = docTho('viec/FACEID-1/hop_dong_v71.md');
    k('F1 hợp đồng ≥ v71, là bản chép từng byte khi cùng số', so >= 71 && /### Ghi chú v71 — đăng nhập bằng Face ID/.test(hd) && (/^PHIEN_BAN: (\d+)$/m.exec(chep)[1] !== String(so) || hd === chep));
    const cn = docTho('thiet_ke/HOP_DONG_CAU_NOI_IOS.md');
    k('F2 cầu nối có mục 2d, hàm 18 / 19 "tu_ban": 4, DA_CO', /## 2d\. /.test(cn) && /"so": 18, "ten": "taoPasskey", "tu_ban": 4/.test(cn) && /"so": 19, "ten": "dungPasskey", "tu_ban": 4/.test(cn) && /"DA_CO"/.test(cn));
    const IDX = await nap('src/noiDung/nd/index.js'), ND = await nap('src/noiDung/nd.js'), MN = await nap('src/noiDung/manNhom.js'), DM = Object.fromEntries(IDX.DANH_MUC.map((m) => [m.khoa, m]));
    k('F3 hai công tắc MẶC ĐỊNH TẮT', DM['hien.faceid']?.macDinh === false && DM['hien.faceid.moi']?.macDinh === false);
    k('F4 danh mục hợp lệ; mọi khoá fd.* dùng trong màn đều có; nhóm tới được ở Đăng nhập và Mật khẩu & mã PIN', ND.kiemDanhMuc(IDX.DANH_MUC).length === 0
      && [...(docTho('src/components/FaceId.jsx') + docTho('src/pages/DangNhap.jsx') + docTho('src/passkey.js')).matchAll(/'(fd\.[a-zA-Z.]+)'|k="(fd\.[a-zA-Z.]+)"/g)].map((m) => m[1] || m[2]).every((x) => DM[x])
      && ['matkhau', 'dangnhap'].every((t) => MN.nhomCuaTrang(t).includes('Face ID / vân tay')));
    k('F5 năm mã lỗi PASSKEY_* khách thấy có ô ở "Báo lỗi từ quầy"', ['PASSKEY_HET_HAN', 'PASSKEY_SAI', 'PASSKEY_KHONG_CON', 'PASSKEY_QUA_SO', 'PASSKEY_KHONG_CO'].every((m) => DM[`loiQuay.${m}`]));
    const fd = docTho('src/components/FaceId.jsx'), dn = docTho('src/pages/DangNhap.jsx'), mk = docTho('src/pages/MatKhauPin.jsx'), app = docTho('src/App.jsx');
    k('F6 mọi chỗ hiện đều qua công tắc hien.faceid; bảng mời thêm hien.faceid.moi', /return ndHien\('hien\.faceid'\) && \(dangCheDoSua\(\) \|\| co\)/.test(fd) && /ndHien\('hien\.faceid\.moi'\)/.test(fd) && (fd.match(/const co = dungFaceId\(\)/g) || []).length === 2 && /const coFaceId = dungFaceId\(\) &&/.test(dn));
    k('F7 màn Đăng nhập: nút chỉ khi máy đã bật; Mật khẩu & mã PIN: khối đứng trước nhóm Mật khẩu; chỉ mời sau đăng nhập MẬT KHẨU', /\(mayCuaSo\(sdtNho\) \|\| dangCheDoSua\(\)\)/.test(dn) && mk.indexOf('<KhoiFaceId') > 0 && mk.indexOf('<KhoiFaceId') < mk.indexOf('k="mk.nhom"')
      && /await dangNhapMatKhau\(sdt\.trim\(\), mk\); vuaGoMk\(\); xong\(r\.token, r\.khach\)/.test(dn) && (dn.match(/vuaGoMk\(\)/g) || []).length === 2 /* một dòng chú thích + một chỗ gọi */ && /vuaGoMk=\{\(\) => datMoiFd\(true\)\}/.test(app) && /moiFd && dangNhap/.test(app));
    k('F8 xoá tài khoản → quên dấu máy của khách đó, TRƯỚC khi đăng xuất (còn biết số)', /xoaXong=\{\(\) => \{ quenMayCua\(khachToi && khachToi\.sdt\); xoaXongTK\(\); \}\}/.test(app));
    k('F9 hết phiên / đăng xuất / đóng bảng → thôi mời', /const donPhien = [^\n]*datMoiFd\(false\)/.test(app) && /het=\{\(\) => datMoiFd\(false\)\}/.test(app));
  });

  console.log('G. Bảng mời + nút gạt (dựng FaceId.jsx thật, giả React nhỏ)');
  await thu('G', async () => {
    const S = await dungManFaceId();
    const DU = { co: true, congTac: true, congTacMoi: true, khach: { sdt: '0909000001' }, trang: 'trangchu' };
    const moi = async (o = {}) => { const g = S.dat({ ...DU, ...o }); let het = 0; const m = S.gan('MoiFaceId', { het: () => { het += 1; }, trang: g.trang }); await m.yen(); return { m, het: () => het, hien: !!m.tim('checkout-btn') }; };
    const a = await moi(); k('G1 đủ điều kiện → mời, ghi "đã mời" ngay khi hiện', a.hien && S.kho.daMoi && a.het() === 0);
    k('G2 đang phải báo Quà chào mừng (cờ quà bị ghi NGAY sau lần vẽ đầu, máy trả lời hỗ trợ muộn) → KHÔNG mời, không mất lượt mời, gọi het', await (async () => { const b = await moi({ qua: true, treHoTro: 5 }); return !b.hien && !S.kho.daMoi && b.het() === 1; })());
    const khong = []; for (const [t, o] of [['Ví', { trang: 'vi' }], ['Thanh toán', { trang: 'thanhtoan' }], ['đã mời', { daMoi: true }], ['máy đã bật', { may: { id: 7, ma: 'a' } }], ['công tắc mời tắt', { congTacMoi: false }], ['công tắc chính tắt', { congTac: false }], ['máy không dùng được', { co: false }]]) { const b = await moi(o); if (b.hien || b.het() !== 1) khong.push(t); }
    k('G3 ở Ví / Thanh toán (có bảng đặt PIN) · đã mời · máy đã bật · công tắc tắt · máy không dùng được → không mời, gọi het', !khong.length, khong.join());
    const c = await moi(); await c.m.bam('checkout-btn'); k('G4 bấm Bật → bật ngay; xong thì báo "Đã bật"', J(S.kho.bat) === J([['0909000001']]) && c.m.co('✓ Đã bật'));
    const d = await moi(); await d.m.bam('ghost-btn'); k('G5 "Để sau" → đóng', d.het() === 1);
    const e = await moi({ batRa: { token: 'tk-moi' } }); await e.m.bam('checkout-btn'); k('G6 đi đường khoá sẵn có → lưu token mới', J(S.kho.token) === '["tk-moi"]');
    const gat = async (o) => { S.dat({ ...DU, ...o }); const m = S.gan('KhoiFaceId', { sdt: '0909000001' }); await m.yen(); return m; };
    const sang = (m) => /switch on/.test(m.chu());
    const f = await gat({ may: { id: 7, ma: 'a' }, ds: [{ id: 7 }] }), h = await gat({ may: { id: 7, ma: 'a' }, ds: [{ id: 8 }] }), i = await gat({ ds: [{ id: 7 }] });
    k('G7 nút sáng CHỈ khi khoá của máy này còn trên POS', sang(f) && !sang(h) && !sang(i));
    const n = await gat({ ds: [] }); await n.bam('fd-dong'); k('G8 gạt bật → bật NGAY, không hỏi mật khẩu (chủ quán 25.12)', J(S.kho.bat) === J([['0909000001']]) && sang(n) && !n.co('password'));
    const y = await moi({ treBat: 40 }); y.m.bam('checkout-btn'); await new Promise((ok) => setTimeout(ok, 5)); y.m.ve(); const khoa = y.m.tim('ghost-btn').p.disabled === true; await new Promise((ok) => setTimeout(ok, 60)); await y.m.yen();
    k('G12 đang chờ máy / POS trả lời → khoá "Để sau", xong vẫn báo "Đã bật"', khoa && y.m.co('✓ Đã bật'));
    const t = await gat({ may: { id: 7, ma: 'a' }, ds: [{ id: 7 }] }); await t.bam('fd-dong'); k('G9 gạt tắt → gọi tắt, nút tối', S.kho.tat === 1 && !sang(t));
    const u = await gat({ may: { id: 7, ma: 'a' }, ds: [{ id: 7 }], tatLoi: 'Mất mạng' }); await u.bam('fd-dong'); k('G10 tắt không được → vẫn sáng + câu lỗi', sang(u) && u.co('Mất mạng'));
  });

  { // [I] Chính sách riêng tư bản có Face ID (chủ quán 25.12 21:20) — chữ phải đúng việc máy làm, ở MỌI chỗ liên quan
    const doc2 = (f) => { try { return require('fs').readFileSync(require('path').join(__dirname, '..', f), 'utf8'); } catch { return ''; } };
    const v2 = doc2('src/noiDung/coDinh/chinh_sach_v2.md'), v3 = doc2('src/noiDung/coDinh/chinh_sach_v3.md');
    const dieu = (n) => { const a = v3.indexOf(`## Điều ${n}.`), b = v3.indexOf(`## Điều ${n + 1}.`); return a < 0 ? '' : v3.slice(a, b < 0 ? undefined : b); };
    k('I1 App dùng Chính sách từ số 4 trở lên (bản 3 thêm Face ID, bản 4 thêm Android — KH-CS-4)', Number((/export const PHIEN_BAN_CHINH_SACH = (\d+);/.exec(doc2('src/chinhSach.js')) || [])[1]) >= 4);
    k('I2 Điều 2: nêu đủ thứ POS lưu (mã khoá công khai, loại máy, ngày bật, lần dùng gần nhất) + không bao giờ nhận khuôn mặt / vân tay', ['mã khoá công khai', 'loại máy', 'ngày bật', 'lần dùng gần nhất', 'không bao giờ nhận, không lưu và không thể xem khuôn mặt hay vân tay'].every((c) => dieu(2).includes(c)));
    k('I3 Điều 4, 7, 8, 9 và dòng hiệu lực đều nhắc Face ID', [4, 7, 8, 9, 13].every((n) => dieu(n).includes('Face ID / vân tay')) && dieu(7).includes('mã khoá đăng nhập bằng Face ID / vân tay của bạn được xoá ngay'));
    const bo = v3.split('\n').filter((x) => !v2.includes(x)).length;
    k('I4 ngoài các chỗ Face ID, chữ v3 = v2 (đúng 9 dòng khác) — bản v2 đã phát hành không bị sửa', bo === 9 && !v2.includes('Face ID'), `${bo} dòng`);
  }
  { // [J] nút gọn kiểu A2 ở Đăng nhập (chủ quán chọn 26.12 12:41)
    const dn = docTho('src/pages/DangNhap.jsx'), css = docTho('src/giaoDien/face_id.css'), nut = (dn.match(/<button[^>]*className="fd-nut"[\s\S]*?<\/button>/) || [''])[0], gui = dn.indexOf('type="submit" className="checkout-btn giua" disabled={dang || !sdt');
    k('J1 nút Face ID là ô biểu tượng ĐỨNG SAU nút Đăng nhập (Enter vẫn gửi mật khẩu), type=button, chỉ khi coFaceId', gui > 0 && dn.indexOf('className="fd-nut"') > gui && /type="button"/.test(nut) && /\{coFaceId && <button[^>]*className="fd-nut"/.test(dn));
    k('J2 nút chỉ có hình → có tên đọc được + sửa được ở /admin', /aria-label=\{nd\('fd\.nut'\)\}/.test(nut) && /ndDau\('fd\.nut'\)/.test(nut) && !/<Chu/.test(nut));
    k('J3 không còn nút lớn, vạch "hoặc dùng mật khẩu", nút Đăng nhập viền', !/fd-hoac|fd\.hoac|fd-phu/.test(dn + css + docTho('src/noiDung/nd/faceId.js')));
    k('J4 ô chạm ≥ 44, viền đậm 2 px, nền hồng nhạt của demo', /\.fd-nut\{ width:56px; min-height:56px;[^}]*border:2px solid var\(--pink-dark\); background:#FBE7EC/.test(css));
  }
  if (P) { console.log('K. Android quét ngay (FACEID-3, chủ quán 27.12)');
    await thu('K', async () => {
      const UA = { android: 'Mozilla/5.0 (Linux; Android 14; SM-A155F) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36', iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_2 like Mac OS X) AppleWebKit/605.1.15 Version/26.2 Mobile Safari/604.1', may: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0' };
      const CHON = { authenticatorAttachment: 'platform', residentKey: 'required', requireResidentKey: true, userVerification: 'required' };
      window.location.hostname = 'tuquyduong.com'; window.PublicKeyCredential = {};
      const chay = async (ua, taoLoi) => { const g = {}; KHO.clear(); pos = POS_TOT(); pos['POST /passkey/dang-ky/bat-dau'] = { body: { success: true, tuy_chon: { ...TC_BAT, authenticatorSelection: CHON } } };
        Object.defineProperty(globalThis, 'navigator', { value: { userAgent: UA[ua], credentials: { create: async (o) => { g.tao = o.publicKey; if (taoLoi) throw loiTen(taoLoi); return CRED; }, get: async (o) => { g.dung = o.publicKey; return ASSERT; } } }, configurable: true });
        await P.batPasskey('0909000001'); if (!taoLoi) await P.vaoBangPasskey(); return g; };
      const ds = (g) => (g.dung.allowCredentials || []).map((x) => Buffer.from(x.id).toString());
      const a = await chay('android');
      k('K1 Android bật: khoá chỉ trong máy (không hộp lưu của Google), vẫn bắt quét, vẫn chỉ máy này', a.tao.authenticatorSelection.residentKey === 'discouraged' && a.tao.authenticatorSelection.requireResidentKey === false && a.tao.authenticatorSelection.userVerification === 'required' && a.tao.authenticatorSelection.authenticatorAttachment === 'platform');
      k('K2 Android đăng nhập: nêu đúng khoá máy đang nhớ, chỉ trong máy, vẫn bắt quét', J(ds(a)) === '["ma"]' && J(a.dung.allowCredentials[0].transports) === '["internal"]' && a.dung.userVerification === 'required');
      const b = await chay('android', 'InvalidStateError');
      k('K3 Android máy đã có khoá → xác nhận bằng khoá POS nêu', J(ds(b)) === '["cu"]' && P.docMay()?.id === 7);
      for (const m of ['iphone', 'may']) { const g = await chay(m); k(`K4 ${m === 'iphone' ? 'Safari iPhone' : 'máy tính'}: y như POS gửi (không đổi gì)`, J(g.tao.authenticatorSelection) === J(CHON) && ds(g).length === 0); }
      const L = await nap('src/luuMay.js'); KHO.clear(); const chua = P.mayCuaSo('0909000001'); P.ghiMay(7, 'bWE', L.dauVet('0909000001'));
      k('K6 máy hai khách dùng chung: đang hiện số của B → KHÔNG có nút vào tài khoản A; kể cả sau "Không phải bạn?" (không còn số); hiện số A → có; máy chưa bật → không', chua === false && P.mayCuaSo('0909000002') === false && P.mayCuaSo('0909000001') === true && P.mayCuaSo('+84909000001') === true && P.mayCuaSo('') === false && P.mayCuaSo(null) === false);
      KHO.clear(); let g = null; Object.defineProperty(globalThis, 'navigator', { value: { userAgent: UA.android, credentials: { get: async (o) => { g = o.publicKey; return ASSERT; } } }, configurable: true });
      await P.vaoBangPasskey(); k('K5 máy không nhớ khoá nào → không nêu khoá rỗng', !g.allowCredentials.length);
    }); }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
