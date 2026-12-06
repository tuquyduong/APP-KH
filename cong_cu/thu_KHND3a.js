#!/usr/bin/env node
// THỬ KH-ND-3a — nền "Nội dung sửa được": danh mục khoá (src/noiDung/nd/), hàm nd() + nguồn bản cập nhật, <Chu>, bộ kiểm K10 "chữ cứng chỉ được giảm",
// Trang chủ / thanh tab / màn mở / tên màn / câu báo lỗi đọc qua nd().
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): hàm thuần, đọc nguồn, bộ kiểm trên bản chép. Phần 2: App thật trong Chromium + POS giả.
// Chạy: node cong_cu/thu_KHND3a.js → dòng cuối "n đạt · m hỏng". Không có Playwright / KHONG_TRINH_DUYET=1 → phần 2 BỎ QUA (không tính hỏng).
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { spawnSync } = require('child_process');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const tep = (f) => path.join(GOC, f);
const co = (f) => fs.existsSync(tep(f));
const doc = (f) => (co(f) ? fs.readFileSync(tep(f), 'utf8') : '');
const nap = async (f) => { try { return await import(pathToFileURL(tep(f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const nem = (f) => { try { f(); return ''; } catch (e) { return String(e && e.message); } };

// Dựng một thành phần bằng esbuild + react-dom/server; `them` = mã chèn thêm vào gói (vd define).
function dung(noiDung, define = {}) {
  const esbuild = require('esbuild');
  const kq = esbuild.buildSync({
    stdin: { contents: noiDung, resolveDir: tep('src'), loader: 'jsx' }, bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic', write: false,
    logLevel: 'silent', define: { 'process.env.NODE_ENV': '"production"', ...define },
  });
  const m = { exports: {} };
  new vm.Script(`(function (module, exports, require) {${kq.outputFiles[0].text}\n})`).runInThisContext()(m, m.exports, require);
  return m.exports;
}

const D1 = ['src/pages/TrangChu.jsx', 'src/components/OKeHoach.jsx', 'src/components/OGioVang.jsx', 'src/components/BannerHomNay.jsx', 'src/components/TheMoi.jsx',
  'src/components/OTracNghiem.jsx', 'src/components/ThanhTab.jsx', 'src/components/ManDau.jsx', 'src/components/Man.jsx', 'src/duongDan.js', 'src/dinhDang.js'];
// Khoá demo (data-cms) của Trang chủ / màn mở mà App có khối → phải dùng lại đúng tên (phần sau dấu ":").
const KHOA_DEMO = ['brand.slogan', 'home.sub', 'home.gvk', 'home.qk', 'home.qh', 'home.needs', 'home.disc', 'home.fmore', 'home.cala', 'home.calb',
  'today.t', 'today.s', 'today.cta', 'today.bg', 'home.need'];
const SECS_APP = ['home.member', 'home.cal', 'home.hb', 'home.gv', 'home.quiz', 'home.needs', 'home.feat'];

(async () => {
  console.log('Phần 1 — A. Danh mục');
  for (const f of ['src/noiDung/nd/khungChung.js', 'src/noiDung/nd/trangChu.js', 'src/noiDung/nd/index.js', 'src/noiDung/nd.js', 'src/components/Chu.jsx'])
    k(`A1 có ${f}`, co(f));
  const ND = await nap('src/noiDung/nd.js');
  const DM = (await nap('src/noiDung/nd/index.js')).DANH_MUC || [];
  const theo = new Map(DM.map((m) => [m.khoa, m]));
  k('A1 danh mục gộp có ≥ 80 mục', DM.length >= 80, `${DM.length} mục${ND.loiNap ? ' · ' + ND.loiNap : ''}`);
  k('A1 mỗi tệp nhóm xuất MẢNG mục', Array.isArray((await nap('src/noiDung/nd/khungChung.js')).default || (await nap('src/noiDung/nd/khungChung.js')).KHUNG_CHUNG)
    && Array.isArray((await nap('src/noiDung/nd/trangChu.js')).TRANG_CHU));
  const thieuDemo = KHOA_DEMO.filter((x) => !theo.has(x));
  k('A1 dùng lại khoá demo data-cms (home.needs, home.bb, brand.slogan…)', thieuDemo.length === 0, thieuDemo.join(', '));
  const loaiCo = new Set(DM.filter((m) => !m.khoaBoi).map((m) => m.loai));
  k('A1 đủ 6 loại: chu doan anh nut danhsach battat', ['chu', 'doan', 'anh', 'nut', 'danhsach', 'battat'].every((l) => loaiCo.has(l)), [...loaiCo].join(','));
  k('A1 nút có { chu, dich }: today.cta → Xem Menu › / menu; hero-banner (home.banner/bk/bh/bb) đã bỏ (KH-UI-5g)', JSON.stringify(theo.get('today.cta')?.macDinh) === JSON.stringify({ chu: 'Xem Menu ›', dich: 'menu' }) && ['home.banner', 'home.bk', 'home.bh', 'home.bb'].every((x) => !theo.has(x)));
  k('A1 ẩn / hiện: mỗi khối SECS App có một mục battat hien.<mã> (mặc định hiện)', SECS_APP.every((s) => theo.get('hien.' + s)?.loai === 'battat' && theo.get('hien.' + s).macDinh === true),
    SECS_APP.filter((s) => theo.get('hien.' + s)?.loai !== 'battat').join(','));
  const nc = theo.get('home.need');
  const NHU_CAU = (await nap('src/noiDung/nhuCau.js')).NHU_CAU || [];
  k('A1 danhsach nhu cầu: tên lọc món là khoaCauTruc, chữ hiện (nhan) = tên đang chạy', nc?.loai === 'danhsach' && (nc.khoaCauTruc || []).includes('ten')
    && nc.macDinh.length === NHU_CAU.length && nc.macDinh.every((x, i) => x.ten === NHU_CAU[i].ten && x.nhan === NHU_CAU[i].ten && x.anh === NHU_CAU[i].anh));
  k('A1 macDinh = chữ đang chạy: brand.slogan = KHAU_HIEU, home.sub, home.disc, today.t', theo.get('brand.slogan')?.macDinh === (await nap('src/noiDung/thuongHieu.js')).KHAU_HIEU
    && theo.get('home.sub')?.macDinh === 'Tứ Quý Đường — {khauHieu}' && /^Chỉ mang tính gợi ý theo dịp dùng — TQD/.test(theo.get('home.disc')?.macDinh || '')
    && theo.get('today.t')?.macDinh === 'Hôm nay bạn muốn uống gì?');
  k('A1 bien khai đúng chỗ điền (tab.soMon: so)', JSON.stringify(theo.get('tab.soMon')?.bien) === '["so"]' && /\{so\}/.test(theo.get('tab.soMon')?.macDinh || ''));
  const khoa = DM.filter((m) => m.khoaBoi);
  // Không dùng \b: \b của JS chỉ hiểu chữ ASCII nên /\bnợ\b/ không bao giờ khớp (soát vòng 2). Ca giả "công nợ" chứng minh phép kiểm đỏ được.
  const khongNo = (x) => !/nợ/i.test(JSON.stringify(x));
  k('A1 danh mục không có chữ "nợ" (quán không có công nợ — CLAUDE.md §5); bản giả "Công nợ" bị bắt', DM.length > 0 && khongNo(DM) && !khongNo([{ macDinh: 'Công nợ' }]));
  k('A2 có mục khoá pos + tutinh, mỗi mục có chiDuong', ['pos', 'tutinh'].every((b) => khoa.some((m) => m.khoaBoi === b)) && khoa.every((m) => m.chiDuong && m.man && m.ten));
  k('A2 home.diem.so khoá bởi POS, chỉ đường sang POS', theo.get('home.diem.so')?.khoaBoi === 'pos' && /POS/.test(theo.get('home.diem.so')?.chiDuong || ''));
  k('A3 kiemDanhMuc(toàn bộ danh mục) = 0 lỗi', typeof ND.kiemDanhMuc === 'function' && ND.kiemDanhMuc(DM).length === 0, ND.kiemDanhMuc ? ND.kiemDanhMuc(DM).join(' | ') : 'thiếu hàm');
  if (typeof ND.kiemDanhMuc === 'function') {
    const g = (m) => ({ khoa: 'x.a', man: 'M', ten: 'T', loai: 'chu', macDinh: 'Chào', ...m });
    const loi = (ds) => ND.kiemDanhMuc(ds).join(' | ');
    k('A3 bắt khoá trùng', /trùng/.test(loi([g(), g()])));
    k('A3 bắt thiếu ten / loai / macDinh', /ten/.test(loi([g({ ten: '' })])) && /loai/.test(loi([g({ loai: undefined })])) && /macDinh/.test(loi([g({ macDinh: undefined })])));
    k('A3 bắt bien khai mà macDinh không có {…} và ngược lại', /bien/.test(loi([g({ bien: ['giay'] })])) && /bien/.test(loi([g({ macDinh: 'Gửi lại sau {giay} giây' })])));
    k('A3 bắt toiDa < độ dài mặc định', /toiDa/.test(loi([g({ toiDa: 2 })])));
    k('A3 bắt nut.dich lạ', /dich/.test(loi([g({ loai: 'nut', macDinh: { chu: 'Đi', dich: 'khongco' } })])));
    k('A3 bắt danhsach có trường không khai', /trường/.test(loi([g({ loai: 'danhsach', truong: { ten: 'chu' }, macDinh: [{ ten: 'a', la: 'b' }] })])));
    k('A3 bắt ảnh thiếu tiLe, mục khoá thiếu chiDuong', /tiLe/.test(loi([g({ loai: 'anh', macDinh: '/a.webp' })])) && /chiDuong/.test(loi([{ khoa: 'x.b', man: 'M', ten: 'T', khoaBoi: 'pos' }])));
    k('A3 mục hợp lệ → 0 lỗi (không chặn oan)', loi([g(), g({ khoa: 'x.n', loai: 'nut', macDinh: { chu: 'Đi', dich: 'menu' } }), g({ khoa: 'x.b', loai: 'battat', macDinh: true }),
      g({ khoa: 'x.c', bien: ['so'], macDinh: '{so} món', toiDa: 20 })]) === '');
  }

  console.log('Phần 1 — B. nd() + nguồn');
  if (typeof ND.nd === 'function') {
    k('B1 nd điền biến: tab.soMon {so: 3} → "3 món trong giỏ"', ND.nd('tab.soMon', { so: 3 }) === '3 món trong giỏ', ND.nd('tab.soMon', { so: 3 }));
    k('B1 nd thiếu biến → giữ nguyên {so} (không bịa số)', ND.nd('tab.soMon') === '{so} món trong giỏ');
    k('B1 khoá lạ khi chạy thử → ném lỗi rõ', /không có trong danh mục/.test(nem(() => ND.nd('khong.co'))));
    k('B1 ndNut / ndAnh / ndDs / ndHien trả mặc định', ND.ndNut('today.cta').dich === 'menu' && ND.ndAnh('today.bg') === '/anh/banner-trang-chu.webp'
      && ND.ndDs('home.need').length === NHU_CAU.length && ND.ndHien('hien.home.needs') === true);
    const nghe = []; const bo = ND.ngheNoiDung(() => nghe.push(ND.phienNoiDung()));
    const p0 = ND.phienNoiDung();
    ND.datBanNoiDung({ so_ban: 3, gia_tri: { 'home.needs': 'Nhu cầu của bạn', 'today.cta': { chu: 'Đi Menu', dich: 'uudai' }, 'hien.home.feat': false, 'tab.soMon': '{so} món' } });
    k('B2 bản hợp lệ thay chữ / nút / bật tắt', ND.nd('home.needs') === 'Nhu cầu của bạn' && ND.ndNut('today.cta').dich === 'uudai' && ND.ndHien('hien.home.feat') === false && ND.nd('tab.soMon', { so: 2 }) === '2 món');
    k('B2 báo người nghe, phiên tăng', nghe.length === 1 && ND.phienNoiDung() === p0 + 1);
    ND.datBanNoiDung({ so_ban: 4, gia_tri: { 'home.needs': 5, 'tab.soMon': 'món trong giỏ', 'today.cta': { chu: 'Đi', dich: 'khongco' }, 'hien.home.feat': 'không',
      'home.need': [{ ten: 'Bịa', nhan: 'x', anh: '/a.webp', bieuTuong: 'need-moon' }], 'brand.slogan': 'x'.repeat(500) } });
    k('B2 sai loại / mất chỗ điền / đích lạ / bật tắt sai → macDinh', ND.nd('home.needs') === 'Chăm sóc theo nhu cầu' && ND.nd('tab.soMon', { so: 1 }) === '1 món trong giỏ'
      && ND.ndNut('today.cta').dich === 'menu' && ND.ndHien('hien.home.feat') === true);
    k('B2 danhsach đổi tên lọc (khoaCauTruc) → macDinh; quá toiDa → macDinh', ND.ndDs('home.need')[0].ten === NHU_CAU[0].ten && ND.nd('brand.slogan') === theo.get('brand.slogan').macDinh);
    ND.datBanNoiDung({ so_ban: 5, gia_tri: { 'home.need': NHU_CAU.map((n) => ({ ten: n.ten, nhan: n.ten + '!', anh: n.anh, bieuTuong: n.bieuTuong })) } });
    k('B2 danhsach đổi chữ hiện (giữ tên lọc) → nhận', ND.ndDs('home.need')[0].nhan === NHU_CAU[0].ten + '!');
    const ds2 = NHU_CAU.map((n) => ({ ten: n.ten, nhan: n.ten, anh: n.anh, bieuTuong: n.bieuTuong }));
    ND.datBanNoiDung({ so_ban: 6, gia_tri: { 'home.need': [{ ...ds2[0], anh: '' }] } });
    const anhRong = ND.ndDs('home.need').length === NHU_CAU.length;
    ND.datBanNoiDung({ so_ban: 7, gia_tri: { 'home.need': [ds2[0], ds2[0]] } });
    k('B2 danhsach có ảnh rỗng / trùng tên lọc (khoá React) → macDinh', anhRong && ND.ndDs('home.need').length === NHU_CAU.length);
    ND.datBanNoiDung({ so_ban: 0, gia_tri: {} }); ND.datBanNoiDung(null);
    k('B2 bản rỗng / null → mặc định', ND.nd('home.needs') === 'Chăm sóc theo nhu cầu' && ND.ndDs('home.need')[0].nhan === NHU_CAU[0].ten);
    bo();
    k('B3 ndDau: mục thường → data-nd; mục khoá → thêm data-nd-khoa', JSON.stringify(ND.ndDau('home.needs')) === '{"data-nd":"home.needs"}'
      && ND.ndDau('home.diem.so')['data-nd-khoa'] === 'pos');
  } else k('B1 src/noiDung/nd.js xuất nd()', false, ND.loiNap || '');
  try {
    const goi = dung(`import React from 'react'; import { renderToStaticMarkup } from 'react-dom/server'; import Chu from './components/Chu.jsx';
      export const ve = (p) => renderToStaticMarkup(React.createElement(Chu, p));`);
    k('B3 <Chu k="home.needs" as="h2" /> → <h2 data-nd="home.needs">Chăm sóc theo nhu cầu</h2>', goi.ve({ k: 'home.needs', as: 'h2' }) === '<h2 data-nd="home.needs">Chăm sóc theo nhu cầu</h2>', goi.ve({ k: 'home.needs', as: 'h2' }));
    const that = dung(`import { nd, ndHien } from './noiDung/nd.js'; export const a = () => [nd('khong.co'), ndHien('khong.co')];`, { 'import.meta.env': '{"DEV":false}' });
    k('B1 khoá lạ ở bản dựng thật (import.meta.env.DEV=false) → "" không vỡ màn', JSON.stringify(that.a()) === '["",true]', JSON.stringify(that.a()));
  } catch (e) { k('B3 dựng Chu.jsx / nd.js bằng esbuild', false, String(e && e.message).split('\n')[0]); }
  const VAO = ['src/noiDung/nd/index.js', 'src/noiDung/nd/trangChu.js', 'src/noiDung/nd/khungChung.js', 'src/noiDung/nd.js', 'src/noiDung/dangNhap.js', 'src/dinhDang.js', 'src/duongDan.js'];
  const sap = VAO.filter((f) => spawnSync(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify(pathToFileURL(tep(f)).href)})`], { encoding: 'utf8' }).status !== 0);
  k('B1 không vòng nạp: mỗi mô-đun nạp làm đầu vào riêng (danh mục, nd, dangNhap, dinhDang, duongDan) đều không lỗi', sap.length === 0, sap.join(', '));
  const app = doc('src/App.jsx');
  k('B2 vỏ App nghe nguồn nội dung ở MỘT chỗ (useSyncExternalStore(ngheNoiDung, phienNoiDung))', (app.match(/ngheNoiDung/g) || []).length === 2 && /useSyncExternalStore\(ngheNoiDung, phienNoiDung\)/.test(app));

  console.log('Phần 1 — C. Bộ kiểm K10');
  let H = {};
  try { H = require(tep('cong_cu/ha_no_chu.js')); } catch { /* thiếu */ }
  if (typeof H.demChuCung === 'function') {
    k('C1 chú thích không tính', H.demChuCung("// Chào bạn\n/* Xin chào */ const a = 1;") === 0);
    k('C1 chuỗi có dấu tính, chuỗi không dấu không tính', H.demChuCung("const a = 'Chào'; const b = \"Menu\"; const c = `${a} món`;") === 2);
    k('C1 chữ JSX tính, thẻ đóng không làm vỡ', H.demChuCung('const X = () => <div className="a">Xem tất cả <b>{n}</b> món</div>;') === 2);
    k('C1 regex có dấu nháy không làm vỡ bộ đếm', H.demChuCung("const r = /['\"`]/g; const s = 'Đúng';") === 1);
    // Mẫu thật trong src (soát độc lập bắt): "/" sau "}" là thẻ tự đóng có thuộc tính {…} hoặc phép chia trong JSX — KHÔNG phải regex.
    k('C1 thẻ tự đóng có {…} rồi chữ JSX: <Ico s={11} /> Chữ → 1', H.demChuCung('<p><Ico s={11} /> Chữ cứng</p>') === 1);
    k('C1 phép chia trong JSX {a}/{b} và {a} / {b} rồi chữ → 1 mỗi ca', H.demChuCung('<p>{a}/{b} Chữ mới</p>') === 1 && H.demChuCung('<p>{a} / {b} Chữ mới</p>') === 1);
    k("C1 chuỗi sau thẻ tự đóng có {…}: <X a={b} />{'Khác'} → 1", H.demChuCung("<p><X a={b} />{x ? 'Khác' : ''}</p>") === 1);
    // KH-ND-3b B1: ba dạng bộ đếm cũ đếm sót (soát KH-ND-3a vòng 2) — mỗi dạng một ca, ĐỎ trên bộ đếm cũ.
    k('B1 chữ JSX có địa chỉ web: <p>Xem https://… chữ</p> → 1 (// sau : không phải chú thích); chú thích thật vẫn bỏ', H.demChuCung('<p>Xem https://tuquyduong.com/menu chữ</p>') === 1
      && H.demChuCung('const a = 1; // Chào bạn\nconst b = 2; /* Đó */') === 0);
    k('B1 chữ JSX có "/" ngay sau ( = ? - : <p>(/ngày) chữ</p> … → 1 mỗi ca (không phải regex); regex thật vẫn bỏ', ['(/ngày) chữ', '= /ngày chữ', '? /ngày chữ', '- /ngày chữ']
      .every((t) => H.demChuCung(`<p>${t}</p>`) === 1) && H.demChuCung('const r = /ngày/g.test(x) ? /đêm/i : 0;') === 0 && H.demChuCung('const m = x.replace(/Đ+/g, "d");') === 0);
    k('B1 chuỗi có dấu lồng trong ${…} của mẫu chuỗi: mỗi chuỗi lồng có dấu = 1 (cộng 1 nếu phần chữ của mẫu có dấu)', H.demChuCung("const s = `${a ? 'Có' : 'Không'}`;") === 2
      && H.demChuCung("const s = `Chào ${a ? 'Có' : 'x'}`;") === 2 && H.demChuCung("const s = `Chào ${f(`Tên ${y}`)}`;") === 2 && H.demChuCung('const s = `${a} món`;') === 1);
    // Đối chứng bằng cách đếm thứ hai ĐỘC LẬP: @babel/parser (có sẵn trong node_modules qua vite, KHÔNG nằm trong package.json) đếm trên cây cú pháp của MỌI tệp src.
    let BP = null;
    try { BP = require('@babel/parser'); } catch { /* không có */ }
    if (!BP) console.log('  BỎ QUA: không có @babel/parser trong node_modules — ca đối chứng bộ đếm thứ hai CHƯA chạy (chạy npm ci)');
    else {
      const demCay = (nguon) => {
        let n = 0;
        const duyet = (x) => {
          if (!x || typeof x !== 'object') return;
          if (Array.isArray(x)) { x.forEach(duyet); return; }
          if (x.type === 'StringLiteral') { if (coDauThu(x.value)) n++; return; }
          if (x.type === 'JSXText') { if (coDauThu(x.value)) n++; return; }
          if (x.type === 'TemplateLiteral') { if (coDauThu(x.quasis.map((q) => q.value.raw).join(''))) n++; x.expressions.forEach(duyet); return; }
          for (const t of Object.keys(x)) if (t !== 'loc' && t !== 'leadingComments' && t !== 'trailingComments' && t !== 'innerComments') duyet(x[t]);
        };
        duyet(BP.parse(nguon, { sourceType: 'module', plugins: ['jsx'] }).program);
        return n;
      };
      const coDauThu = (s) => /[̀-ͯ]|[đĐ]/.test(String(s).normalize('NFD'));
      const lech = [], hong2 = [];
      const lietKe = (d) => fs.readdirSync(tep(d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? lietKe(`${d}/${e.name}`) : /\.jsx?$/.test(e.name) ? [`${d}/${e.name}`] : []));
      let tong = 0;
      for (const f of lietKe('src').filter((x) => !/^src\/(noiDung|kiemKhop)\/|^src\/pages\/KiemKhop\.jsx$/.test(x))) {
        try { const a = H.demChuCung(doc(f)), b = demCay(doc(f)); tong++; if (a !== b) lech.push(`${f} (bộ đếm ${a} · cây cú pháp ${b})`); } catch (e) { hong2.push(`${f}: ${String(e.message).split('\n')[0]}`); }
      }
      k(`B2 đối chứng: bộ đếm K10 và cây cú pháp @babel/parser cho CÙNG số chữ cứng ở mọi tệp src (${tong} tệp), tổng lệch 0`, lech.length === 0 && hong2.length === 0 && tong > 50, lech.concat(hong2).slice(0, 6).join(' · '));
      k('B2 đối chứng đỏ được: bản giả có đủ ba dạng B1 → hai cách đếm giống nhau; bản giả chữ lạ đếm khác → bị phát hiện', demCay('const a = <p>Xem https://x.vn chữ <b>{`${y ? \'Có\' : \'Không\'}`}</b></p>;') === H.demChuCung('const a = <p>Xem https://x.vn chữ <b>{`${y ? \'Có\' : \'Không\'}`}</b></p>;')
        && demCay("const a = 'Chào';") !== H.demChuCung("const a = 'Chao';"));
    }
    const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'k10-'));
    try {
      for (const f of ['kiem_tra_truoc_khi_giao.js', 'cong_cu/ha_no_chu.js', 'cong_cu/no_chu_cung.txt', 'package.json', 'package-lock.json', 'index.html', 'thiet_ke/app_kh_demo.html',
        'thiet_ke/HOP_DONG_API_KH.md']) { fs.mkdirSync(path.dirname(path.join(tam, f)), { recursive: true }); if (co(f)) fs.copyFileSync(tep(f), path.join(tam, f)); }
      fs.cpSync(tep('src'), path.join(tam, 'src'), { recursive: true });
      const K10 = () => (spawnSync(process.execPath, [path.join(tam, 'kiem_tra_truoc_khi_giao.js')], { cwd: tam, encoding: 'utf8', timeout: 60000 }).stdout || '').split('\n').find((d) => /K10/.test(d)) || '';
      const them = (f, s) => { fs.mkdirSync(path.dirname(path.join(tam, f)), { recursive: true }); fs.appendFileSync(path.join(tam, f), s); };
      const goc = (f) => fs.writeFileSync(path.join(tam, f), doc(f));
      k('C2 K10 xanh trên bản chép của src thật', /✓ K10/.test(K10()), K10());
      them('src/noiDung/moi.js', "export const A = 'Chữ nội dung';\n"); them('src/kiemKhop/moi.js', "export const B = 'Kiểm khớp';\n");
      k('C1 tệp trong src/noiDung, src/kiemKhop không tính', /✓ K10/.test(K10()), K10());
      them('src/pages/HoTro.jsx', "\nexport const CHU_MOI = 'Chữ cứng mới';\n");
      const tang = K10();
      k('C2 thêm chữ cứng vào tệp đang nợ → ĐỎ "chữ cứng mới ở <tệp>: dùng nd()"', /✗ K10/.test(tang) && /chữ cứng mới ở src\/pages\/HoTro\.jsx/.test(tang) && /nd\(\)/.test(tang), tang);
      goc('src/pages/HoTro.jsx'); them('src/components/TepMoi.jsx', "export default () => <b>Tệp mới</b>;\n");
      k('C2 tệp MỚI có chữ cứng → ĐỎ', /✗ K10.*TepMoi\.jsx/.test(K10()), K10());
      fs.rmSync(path.join(tam, 'src/components/TepMoi.jsx'));
      const no = H.docNo(tam) || {};
      const fGiam = Object.keys(no).find((f) => no[f] >= 2 && /\.js$/.test(f));
      const nguon = doc(fGiam);
      const bot = [...nguon.matchAll(/'[^'\n]+'/g)].map((m) => nguon.slice(0, m.index) + "''" + nguon.slice(m.index + m[0].length))
        .find((s) => H.demChuCung(s) === no[fGiam] - 1);
      fs.writeFileSync(path.join(tam, fGiam), bot || nguon);
      const giam = K10();
      k('C2 bớt chữ mà chưa hạ số nợ → ĐỎ "đã giảm … chạy node cong_cu/ha_no_chu.js"', /✗ K10/.test(giam) && /đã giảm/.test(giam) && /ha_no_chu\.js/.test(giam), `${fGiam}: ${giam}`);
      spawnSync(process.execPath, [path.join(tam, 'cong_cu/ha_no_chu.js')], { cwd: tam, encoding: 'utf8' });
      const no2 = H.docNo(tam) || {};
      k('C2 ha_no_chu.js hạ đúng tệp vừa bớt (−1), K10 xanh lại', no2[fGiam] === no[fGiam] - 1 && /✓ K10/.test(K10()), `${no[fGiam]} → ${no2[fGiam]} · ${K10()}`);
      them('src/pages/HoTro.jsx', "\nexport const CHU_MOI = 'Chữ cứng mới';\n"); them('src/components/TepMoi.jsx', "export default () => <b>Tệp mới</b>;\n");
      spawnSync(process.execPath, [path.join(tam, 'cong_cu/ha_no_chu.js')], { cwd: tam, encoding: 'utf8' });
      const no3 = H.docNo(tam) || {};
      k('C2 ha_no_chu.js KHÔNG BAO GIỜ nâng: tệp tăng giữ số cũ, tệp mới không được thêm dòng', no3['src/pages/HoTro.jsx'] === no2['src/pages/HoTro.jsx'] && !('src/components/TepMoi.jsx' in no3) && /✗ K10/.test(K10()));
      fs.writeFileSync(path.join(tam, 'src/pages/HoTro.jsx'), 'export default () => null;\n');
      spawnSync(process.execPath, [path.join(tam, 'cong_cu/ha_no_chu.js')], { cwd: tam, encoding: 'utf8' });
      k('C2 (KH-ND-3c C3) tệp hết chữ → GIỮ dòng với số 0 (không xoá — hai việc song song cùng hạ tệp kề nhau không xung đột), K10 vẫn xanh', (H.docNo(tam) || {})['src/pages/HoTro.jsx'] === 0 && !/HoTro/.test(K10()), K10()); // (TepMoi.jsx còn nằm trong bản chép từ ca trên nên K10 chung vẫn đỏ vì nó — chỉ HoTro.jsx phải sạch)
    } catch (e) { k('C2 ca bộ kiểm trên bản chép dừng giữa chừng', false, String(e && e.message).split('\n')[0]); } finally { fs.rmSync(tam, { recursive: true, force: true }); }
    const txt = doc('cong_cu/no_chu_cung.txt');
    const dong = txt.split('\n');
    const coChu = dong.filter((d) => d.trim());
    k('C1 no_chu_cung.txt: mỗi tệp một dòng "<đường dẫn> <số>", sắp theo đường dẫn, giữa hai dòng MỘT dòng trống',
      coChu.length > 0 && coChu.every((d) => /^src\/\S+ \d+$/.test(d)) && JSON.stringify(coChu) === JSON.stringify([...coChu].sort()) && txt === coChu.join('\n\n') + '\n');
    // Đối chứng bằng cách đếm thứ hai: mọi dòng có chữ có dấu (ngoài chú thích, ngoài regex literal) của các tệp đang nợ phải được bộ đếm tính ≥ 1.
    const coDau = (s) => /[̀-ͯ]|[đĐ]/.test(s.normalize('NFD'));
    const sot = [];
    for (const f of Object.keys(H.docNo(GOC) || {})) {
      if (!co(f)) continue;
      doc(f).replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).split('\n').forEach((d, i) => {
        const s = d.replace(/^\s*\/\/.*$/, '').replace(/\s\/\/ .*$/, '');
        if (coDau(s.replace(/\/(?:\\.|[^/\n])+\/[gimsuy]*/g, '')) && H.demChuCung(s) === 0) sot.push(`${f}:${i + 1}`);
      });
    }
    k('C1 đối chứng: không dòng chữ có dấu nào (ngoài chú thích / regex) bị bộ đếm bỏ sót', sot.length === 0, sot.slice(0, 8).join(', '));
    const dem = H.demTatCa(GOC);
    const noHT = H.docNo(GOC) || {}; // dòng số 0 (tệp đã hết chữ) được giữ: so theo từng tệp, thiếu = 0
    k('C1 số nợ khớp số đếm hiện tại (dòng số 0 được giữ)', [...new Set([...Object.keys(dem), ...Object.keys(noHT)])].every((f) => (dem[f] || 0) === (noHT[f] || 0)));
    const bk = doc('kiem_tra_truoc_khi_giao.js');
    k('C2 K10 nằm trong kiem_tra_truoc_khi_giao.js', /K10/.test(bk) && /ha_no_chu/.test(bk));
    console.log('Phần 1 — D. Chuyển mẫu');
    const conChu = D1.filter((f) => H.demChuCung(doc(f)) > 0).map((f) => `${f} (${H.demChuCung(doc(f))})`);
    k('D1 các tệp đã chuyển không còn chữ tiếng Việt viết thẳng (trừ dinhDang.js — phiếu chỉ chuyển lời báo lỗi / lời chào)', conChu.filter((x) => !x.startsWith('src/dinhDang.js')).length === 0, conChu.join(', '));
    const dd = doc('src/dinhDang.js').replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '');
    const chuoiDD = [...dd.matchAll(/'[^'\n]*'|`[^`]*`/g)].map((m) => m[0]).filter((x) => H.demChuCung(x) > 0);
    k('D1 dinhDang.js: lời báo lỗi, lời chào, đơn vị "đ" và "giảm …" đều đã ra danh mục (KH-ND-3c: gia.donVi, gia.giam) — không còn chữ cứng nào', chuoiDD.length === 0 && /nd\('gia\.donVi'\)/.test(dd) && /nd\('gia\.giam'/.test(dd), chuoiDD.join(' | '));
  } else k('C1 cong_cu/ha_no_chu.js xuất demChuCung', false);
  k('D1 noiDung/trangChu.js cũ đã gộp vào danh mục (bỏ tệp)', !co('src/noiDung/trangChu.js'));
  const boChuThich = (t) => t.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '');
  const tc = boChuThich(doc('src/pages/TrangChu.jsx'));
  const DICH = (await nap('src/noiDung/nd/index.js')).DICH || [];
  const bangDich = (/const DICH = \{([^}]*)\}/.exec(tc) || [])[1] || '';
  const maTc = [...bangDich.matchAll(/(\w+):/g)].map((m) => m[1]).sort().join(',');
  k('A1 mọi trang đích trong DICH (nd/index.js) đều có hàm mở ở Trang chủ (bảng DICH của màn khớp từng mã)', DICH.length > 0 && maTc === DICH.map((d) => d[0]).sort().join(','), maTc);
  k('D1 Trang chủ không đọc thẳng NHU_CAU / KHAU_HIEU / THE_MOI (qua nd)', !/NHU_CAU|KHAU_HIEU|THE_MOI/.test(tc) && /ndDs\('home\.need'\)/.test(tc));
  k('D1 Trang chủ ẩn / hiện từng khối qua ndHien', SECS_APP.every((s) => tc.includes(`ndHien('hien.${s}')`) || boChuThich(doc('src/components/OGioVang.jsx')).includes(`ndHien('hien.${s}')`)));
  k('D1 phần POS / tự tính gắn data-nd-khoa (điểm, hạng, Giờ vàng, lịch, quán)', ['home.diem.so', 'home.hang.ten', 'home.quan', 'home.mon'].every((x) => tc.includes(`ndDau('${x}')`))
    && /ndDau\('home\.gv\.so'\)/.test(boChuThich(doc('src/components/OGioVang.jsx'))) && /ndDau\('home\.lich'\)/.test(boChuThich(doc('src/components/OKeHoach.jsx'))));

  console.log('Phần 2 — Chromium');
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw);
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();

const BAY = (g) => `2026-10-30T${g}`;
const MENU = { success: true, data: [{ ma: 'juice_1', ten: 'Nước ép Hồng Tân Sinh', nhom: 'Nước ép', gia: 35000, con_hang: true, ton_cu: false, ton_luc: null, gia_hang: [], nhu_cau: ['dep_da', 'bo_khi'] }] }; // nhu_cau POS (KH-ND-2 bỏ noiDung/mon.js)
const GHD = { success: true, bay_gio: BAY('20:30:00'), dang_mo: true, nhan_don: true, hom_nay: { mo: '08:00', dong: '22:00' }, mo_lai_luc: null, thong_bao: '', lich_tuan: [], ngay_nghi: [] };

async function trinhDuyet(pw) {
  const esbuild = require('esbuild');
  let goi = '';
  try {
    goi = esbuild.buildSync({
      stdin: { contents: "import './main.jsx'; import { datBanNoiDung } from './noiDung/nd.js'; window.__datBan = datBanNoiDung;", resolveDir: tep('src'), loader: 'jsx' },
      bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent', loader: { '.css': 'empty', '.json': 'json' },
      define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
    }).outputFiles[0].text;
  } catch (e) { k('E1 dựng gói App có datBanNoiDung', false, String(e && e.message).split('\n')[0]); return; }
  const tr = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const URL0 = 'http://kh.test';
  const html = doc('index.html').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>');
  const ctx = await tr.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
  const t = await ctx.newPage();
  const loi = [];
  t.on('pageerror', (e) => loi.push(e.message));
  await t.addInitScript(() => { try { sessionStorage.setItem('kh_da_xem_man_dau', '1'); } catch { /* bỏ qua */ } });
  await t.route(`${URL0}/**`, async (r) => {
    const p = new URL(r.request().url()).pathname;
    const json = (s, o) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) });
    if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
    if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: html });
    const d = p.slice(7);
    if (d === '/gio-hoat-dong') return json(200, GHD);
    if (d === '/menu') return json(200, MENU);
    if (d === '/gio-vang') return json(200, { success: true, dang_chay: false, bat_dau: null, ket_thuc: null, phan_tram: 0, mon: [] });
    if (d === '/hang') return json(200, { success: true, data: [] });
    return json(401, { error: 'Cần đăng nhập', code: 'KH_PHIEN_SAI' });
  });
  t.setDefaultTimeout(4000);
  try {
    await t.goto(`${URL0}/trangchu`);
    await t.waitForSelector('.need-grid');
    const truoc = await t.evaluate(() => ({ nd: document.querySelectorAll('[data-nd]').length, khoa: document.querySelectorAll('[data-nd-khoa]').length,
      h2: document.querySelector('h2[data-nd="home.needs"]')?.textContent, bk: document.querySelector('.today .t-k')?.textContent, tab: document.querySelector('.tabbar [data-nd="tab.trangchu"]')?.textContent }));
    k('E1 Trang chủ có phần tử data-nd (≥ 15) và data-nd-khoa', truoc.nd >= 15 && truoc.khoa >= 1, JSON.stringify(truoc));
    k('E1 chữ mặc định như cũ: "Chăm sóc theo nhu cầu", nhãn banner "HÔM NAY", tab "Trang chủ"', truoc.h2 === 'Chăm sóc theo nhu cầu' && truoc.bk === 'HÔM NAY' && truoc.tab === 'Trang chủ', JSON.stringify(truoc));
    await t.evaluate(() => window.__datBan({ so_ban: 2, gia_tri: { 'today.k': 'Bản mới', 'today.cta': { chu: 'Đi Ưu đãi', dich: 'uudai' }, 'hien.home.needs': false, 'tieuDe.trangchu': 'Nhà' } }));
    await t.waitForFunction(() => document.querySelector('.today .t-k')?.textContent === 'Bản mới');
    const sau = await t.evaluate(() => ({ bb: document.querySelector('.today .t-cta')?.textContent, needs: !!document.querySelector('.need-grid'), tieuDe: document.title }));
    k('E1 bản giả đổi 3 khoá → chữ, nút đổi, khối Nhu cầu ẩn; tên tab trình duyệt đổi', sau.bb === 'Đi Ưu đãi' && !sau.needs && sau.tieuDe === 'Nhà · Tứ Quý Đường', JSON.stringify(sau));
    await t.click('.today .t-cta');
    await t.waitForFunction(() => location.pathname !== '/trangchu');
    k('E1 nút đi đúng trang đích mới (uudai)', /\/uudai|tiep=%2Fuudai/.test(await t.evaluate(() => location.pathname + location.search)), await t.evaluate(() => location.href));
    await t.goBack();
    await t.evaluate(() => window.__datBan({ so_ban: 0, gia_tri: {} }));
    await t.waitForSelector('.need-grid');
    const ve = await t.evaluate(() => ({ bk: document.querySelector('.today .t-k')?.textContent, bb: document.querySelector('.today .t-cta')?.textContent, tieuDe: document.title }));
    k('E1 bản rỗng → về như cũ', ve.bk === 'HÔM NAY' && ve.bb === 'Xem Menu ›' && ve.tieuDe === 'Trang chủ · Tứ Quý Đường', JSON.stringify(ve));
    k('E1 không lỗi trang', loi.length === 0, loi.join(' | '));
  } catch (e) { k('E1 ca Chromium dừng giữa chừng', false, String(e && e.message).split('\n')[0]); } finally { await ctx.close(); await tr.close(); }
}
