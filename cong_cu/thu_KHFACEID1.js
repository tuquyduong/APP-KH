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

(async () => {
  let P = null;
  try { P = await nap('src/passkey.js'); } catch (e) { k('A0 có src/passkey.js', false, e.message); }
  if (P) {
    console.log('A. Mã hoá + dấu trên máy');
    await thu('A', async () => {
      const mau = [0, 1, 2, 3, 20, 32, 65, 300].map((n) => crypto.randomBytes(n));
      k('A1 base64url khớp Node ở mọi độ dài (hai chiều), nhận cả chuỗi có "="', mau.every((b) => P.maHoa(b) === b.toString('base64url') && Buffer.from(P.giaiMa(b.toString('base64url'))).equals(b))
        && Buffer.from(P.giaiMa(mau[1].toString('base64url') + '==')).equals(mau[1]));
      P.ghiMay(7, 'bWE'); k('A2 dấu máy: chỉ { id, ma } — không SĐT, không token', KHO.get(MAY) === '{"id":7,"ma":"bWE"}' && J(P.docMay()) === '{"id":7,"ma":"bWE"}');
      k('A3 dấu hỏng → null, không vỡ', ['x', '{}', '{"id":"7","ma":"a"}', 'null'].every((v) => { KHO.set(MAY, v); return P.docMay() === null; }));
      const chan = () => { throw new Error('chặn'); };
      P.ghiMay(1, 'a', chan); P.quenMay(chan); P.ghiDaMoi(chan);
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
        response: { clientDataJSON: P.maHoa(dem('kh')), attestationObject: P.maHoa(dem('att')), transports: ['internal'] } } }]) && J(P.docMay()) === '{"id":7,"ma":"bWE"}' && J(r) === '{}', J(daGoi[1]));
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
      k('E2 trong App iPhone: tuy_chon đưa khung NGUYÊN VĂN, câu trả lời gửi POS NGUYÊN VĂN, không gọi navigator.credentials', J(g) === J([['taoPasskey', { tuy_chon: TC_BAT }], ['dungPasskey', { tuy_chon: TC_VAO }]])
        && J(daGoi.filter((x) => /xong/.test(x[0])).map((x) => x[1].tra_loi)) === J([credential, assertion]));
      for (const loi of ['HUY', 'KHONG_HO_TRO', 'LOI']) { khungGia({ cau_noi: 4, passkey: true }, { dungPasskey: { loi } }); m = await napMoi(); const e = await loiCua(() => m.P.vaoBangPasskey()); k(`E3 khung trả ${loi} → mã ${loi}${loi === 'HUY' ? ', không câu báo' : ''}`, e.code === loi && (e.message === '') === (loi === 'HUY')); }
      khungGia({ cau_noi: 4, passkey: true }, { taoPasskey: { loi: 'DA_CO' }, dungPasskey: { assertion } }); m = await napMoi(); const r = await m.P.batPasskey('0909000001');
      k('E4 khung trả DA_CO → xác nhận bằng khoá sẵn có', r.token === 'tk-moi');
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
    k('F5 bốn mã lỗi PASSKEY_* khách thấy có ô ở "Báo lỗi từ quầy"', ['PASSKEY_HET_HAN', 'PASSKEY_SAI', 'PASSKEY_KHONG_CON', 'PASSKEY_QUA_SO'].every((m) => DM[`loiQuay.${m}`]));
    const fd = docTho('src/components/FaceId.jsx'), dn = docTho('src/pages/DangNhap.jsx'), mk = docTho('src/pages/MatKhauPin.jsx'), app = docTho('src/App.jsx');
    k('F6 mọi chỗ hiện đều qua công tắc hien.faceid; bảng mời thêm hien.faceid.moi', /return ndHien\('hien\.faceid'\) && /.test(fd) && /ndHien\('hien\.faceid\.moi'\)/.test(fd) && (fd.match(/const co = dungFaceId\(\)/g) || []).length === 2 && /const coFaceId = dungFaceId\(\) &&/.test(dn));
    k('F7 màn Đăng nhập: nút chỉ khi máy đã bật; Mật khẩu & mã PIN: khối đứng trước nhóm Mật khẩu; chỉ mời sau đăng nhập MẬT KHẨU', /\(!!docMay\(\) \|\| dangCheDoSua\(\)\)/.test(dn) && mk.indexOf('<KhoiFaceId') > 0 && mk.indexOf('<KhoiFaceId') < mk.indexOf('k="mk.nhom"')
      && /await dangNhapMatKhau\(sdt\.trim\(\), mk\); xong\(r\.token, r\.khach, true\)/.test(dn) && (dn.match(/, true\)/g) || []).length === 1 && /moiFd && dangNhap/.test(app));
    k('F8 xoá tài khoản → quên dấu máy', /xoaSdtMay\(\); quenMay\(\); datDaXoa\(true\)/.test(app));
  });

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
