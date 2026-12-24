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
// sha256 của bản CHỐT `DIEU_KIEN_GIAO_DICH_CHUNG_v5_CHOT.md` (= v4 chủ quán duyệt 11.12 12:55, bỏ chữ "không ghi nợ" ở Điều 5.1 — chủ quán 11.12 18:04)
// — tệp trong App phải TRÙNG TỪNG BYTE (không ai sửa chữ).
const BAM_CHOT = '7d70d3756b106b17e2b020c486eb04a0c11c231b10b43daeb03d1daa7fa0d46c'; // bản CHỐT v5 + địa chỉ Điều 1 theo giấy ATTP (KH-DIA-CHI-CS) + 3.3 / 3.6 dẫn Điều 9 (KH-DIEU-SO)
// Dòng chân trang → chữ phải có trong tên Điều nó mở (kiểm số Điều ở DIEU_CUA_DONG còn đúng với văn bản).
const TEN_DIEU = { 'pl.cs.giao': 'Giao hàng', 'pl.cs.doiTra': 'Huỷ đơn, hoàn tiền', 'pl.cs.thanhToan': 'thanh toán', 'pl.cs.khieuNai': 'Khiếu nại' };
const THU_TU_BAT = ['pl.cs.dkgd', 'pl.cs.giao', 'pl.cs.doiTra', 'pl.cs.thanhToan', 'pl.cs.riengTu', 'pl.cs.khieuNai'];
const chuKhoi = (x) => x.dong.map((d) => d.map((p) => p.chu).join('')).join('\n');

(async () => {
  console.log('Phần 1 — chữ cố định, hàm thuần, nguồn');
  const md = docTho(TEP_DK);
  k('A1 tệp Điều kiện có và TRÙNG TỪNG BYTE bản CHỐT v5 (sha256) — không còn chữ "nợ" (CLAUDE.md §5; chủ quán 11.12 18:04)', md && crypto.createHash('sha256').update(fs.readFileSync(path.join(GOC, TEP_DK))).digest('hex') === BAM_CHOT && !/nợ/.test(md));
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
  // Công tắc đọc THẬT từ src/chinhSach.js (gộp cuối chỉ đổi 2 hằng: BAT_DIEU_KIEN = true + PHIEN_BAN_CHINH_SACH = 2 — bài vẫn xanh, không sửa bài).
  const coTep = (f) => fs.existsSync(path.join(GOC, f));
  k('A5 chinhSach.js: BAT_DIEU_KIEN là true/false và BẬT CÙNG Chính sách bản 3 (bật ⇔ PHIEN_BAN_CHINH_SACH ≥ 2 — QĐ 10.12 19:25); Điều kiện đang dùng bản 2 (chủ quán 24.12); mỗi số phiên bản có tệp thật',
    typeof CS.BAT_DIEU_KIEN === 'boolean' && Number.isInteger(CS.PHIEN_BAN_CHINH_SACH) && CS.BAT_DIEU_KIEN === (CS.PHIEN_BAN_CHINH_SACH >= 2)
    && coTep(`src/noiDung/coDinh/chinh_sach_v${CS.PHIEN_BAN_CHINH_SACH}.md`) && CS.PHIEN_BAN_DIEU_KIEN === 2 && coTep(`src/noiDung/coDinh/dieu_kien_v${CS.PHIEN_BAN_DIEU_KIEN}.md`),
    J([CS.BAT_DIEU_KIEN, CS.PHIEN_BAN_CHINH_SACH, CS.PHIEN_BAN_DIEU_KIEN, CS.loiNap]));
  k('A5 chinhSach.js nạp tệp dieu_kien_v*.md (Vite glob) như chính sách', /import\.meta\.glob\('\.\/noiDung\/coDinh\/dieu_kien_v\*\.md'/.test(docTho('src/chinhSach.js')));

  const DD = await nap('src/duongDan.js');
  const dong = typeof CS.dongChinhSach === 'function' ? CS.dongChinhSach : () => [];
  const tat = dong(false), bat = dong(true);
  k('A6 công tắc TẮT: nhóm Chính sách chỉ có Chính sách riêng tư; mặc định theo BAT_DIEU_KIEN', J(tat) === J([{ khoa: 'pl.cs.riengTu', trang: 'chinhsach', tham: {} }]) && J(dong()) === J(CS.BAT_DIEU_KIEN ? bat : tat), J(tat));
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
  const doc = (d) => (DD.docDuongDan ? DD.docDuongDan(d) : {});
  const r2 = doc('/Dieu-Kien-Giao-Dich/?dieu=10&x=1'), lo = ['%3Cscript%3E', '0', '14', '99', '1a', '-1'].map((x) => doc(`/dieu-kien-giao-dich?dieu=${x}`).chuan);
  k('A7 chữ hoa / dấu "/" cuối chuẩn hoá; ?dieu=1…13 giữ, tham số lạ bỏ, ?dieu ngoài 1…13 bỏ', r2.trang === 'dieukien' && r2.chuan === '/dieu-kien-giao-dich?dieu=10'
    && doc('/dieu-kien-giao-dich?dieu=1').chuan === '/dieu-kien-giao-dich?dieu=1' && doc('/dieu-kien-giao-dich?dieu=13').chuan === '/dieu-kien-giao-dich?dieu=13' && lo.every((x) => x === '/dieu-kien-giao-dich'), J([r2.chuan, lo]));
  k('A7 tên tab trình duyệt: "Điều kiện giao dịch chung · Tứ Quý Đường"', DD.tieuDeTrang && DD.tieuDeTrang('dieukien') === 'Điều kiện giao dịch chung · Tứ Quý Đường', DD.tieuDeTrang && DD.tieuDeTrang('dieukien'));

  const IDX = await nap('src/noiDung/nd/index.js');
  const DM = Object.fromEntries((IDX.DANH_MUC || []).map((m) => [m.khoa, m]));
  k('A8 /admin: tên màn "dkgd.tieuDe" + tên tab "tieuDe.dieukien" là mục danh mục sửa được', DM['dkgd.tieuDe'] && DM['dkgd.tieuDe'].macDinh === 'Điều kiện giao dịch chung' && DM['dkgd.tieuDe'].man === 'Điều kiện giao dịch chung'
    && DM['tieuDe.dieukien'] && DM['tieuDe.dieukien'].macDinh === 'Điều kiện giao dịch chung', J([DM['dkgd.tieuDe'], DM['tieuDe.dieukien']]));
  const MUC_A = { 'dy.dk2.cau': 'Tôi đã đọc và đồng ý với {dk} và {cs} của Tứ Quý Đường.', 'dy.dk2.dk': 'Điều kiện giao dịch chung', 'dy.dk2.cs': 'Chính sách riêng tư',
    'dy.dk2.can': 'Cần đồng ý Điều kiện giao dịch chung và Chính sách riêng tư để tạo tài khoản.', 'dy2.tieuDe': 'Cập nhật điều khoản', 'dy2.docDk': 'Đọc Điều kiện giao dịch chung', 'dy2.docCs': 'Đọc Chính sách riêng tư' };
  const MUC_CS = { 'csrt.dy2.chu': 'Bạn chưa đồng ý {dk} và Chính sách riêng tư hiện hành. Đọc xong, bấm Đồng ý để tiếp tục đặt món, dùng ví và tích điểm.', 'csrt.dy2.dk': 'Điều kiện giao dịch chung', 'csrt.dy2.nut': 'Tôi đồng ý Điều kiện và Chính sách' };
  const lechA = [...Object.entries(MUC_A).filter(([kh, v]) => !DM[kh] || DM[kh].macDinh !== v || DM[kh].man !== 'Đồng ý chính sách'),
    ...Object.entries(MUC_CS).filter(([kh, v]) => !DM[kh] || DM[kh].macDinh !== v || DM[kh].man !== 'Chính sách riêng tư')];
  k('A10 cách A (chủ quán 11.12 15:53): chữ ô đồng ý + màn khách cũ khi bật là mục danh mục /admin (nhóm "Đồng ý chính sách", tới được ở màn Đăng nhập)', lechA.length === 0 && DM['dy2.p'] && /ban hành Điều kiện giao dịch chung và cập nhật Chính sách riêng tư/.test(DM['dy2.p'].macDinh), J(lechA));
  const dn = docTho('src/pages/DangNhap.jsx'), mdy = docTho('src/components/ManDongY.jsx');
  k('A10 DangNhap.jsx + ManDongY.jsx + ChinhSach.jsx (khối cuối trang) chọn chữ theo BAT_DIEU_KIEN (tắt → khoá cũ dy.dk.* / dy.*; bật → dy.dk2.* / dy2.*), chung số phiên bản đồng ý (không biến đồng ý riêng)',
    /BAT_DIEU_KIEN\s*(\/\*[^*]*\*\/)?\s*\?\s*<span \{\.\.\.ndDau\('dy\.dk2\.cau'\)\}/.test(dn) && /k=\{BAT_DIEU_KIEN \? 'dy\.dk2\.can' : 'dy\.dk\.can'\}/.test(dn)
    && /k=\{BAT_DIEU_KIEN \? 'dy2\.tieuDe' : 'dy\.tieuDe'\}/.test(mdy) && /BAT_DIEU_KIEN \? 'csrt\.dy2\.nut' : 'csrt\.dy\.nut'/.test(docTho('src/pages/ChinhSach.jsx')) && /dongYChinhSach\(PHIEN_BAN_CHINH_SACH\)/.test(mdy) && !/DIEU_KIEN/.test(docTho('src/luongDangNhap.js')));
  const DDH = await nap('src/dinhDang.js'), NDM = await nap('src/noiDung/nd.js');
  const loiDy = DDH.loiTheoCode ? DDH.loiTheoCode('CHUA_DONG_Y', '') : '';
  k('A11 lời dự phòng CHUA_DONG_Y theo công tắc: bật → nói cả Điều kiện giao dịch chung và Chính sách riêng tư (loi.CHUA_DONG_Y_DK), tắt → như cũ (loi.CHUA_DONG_Y)',
    DM['loi.CHUA_DONG_Y_DK'] && DM['loi.CHUA_DONG_Y_DK'].macDinh === 'Bạn cần đồng ý Điều kiện giao dịch chung và Chính sách riêng tư để tiếp tục.'
    && loiDy === NDM.nd(CS.BAT_DIEU_KIEN ? 'loi.CHUA_DONG_Y_DK' : 'loi.CHUA_DONG_Y') && DDH.loiTheoCode('CHUA_DONG_Y', 'Lời POS') === 'Lời POS', J([loiDy, DDH.loiNap]));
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

  // KH-CHAN-TRANG-3 (chủ quán 12.12 08:30 / 08:41): chân trang màn rộng kiểu B — nhóm Chính sách là nút tròn, chạm mới mở (aria-controls → ctw-bd-cs); ca B4 chạm nút trước khi chạm dòng
  k('A10 chân trang kiểu B: nhóm Chính sách gập trong nút (aria-expanded + aria-controls="ctw-bd-<nhóm>") — ca B4 mở nhóm rồi mới chạm dòng', /aria-expanded=\{moRa\} aria-controls=\{`ctw-bd-\$\{g\.id\}`\}/.test(docTho('src/components/PhapLy.jsx')));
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
  const CS = await nap('src/chinhSach.js');
  // esbuild (bản dựng của POS giả) không có import.meta.glob → tiêm chữ tệp cố định ĐANG DÙNG (theo số phiên bản thật) vào đúng chỗ glob của src/chinhSach.js (khuôn thu_KHIOSWEB2), như Vite thật làm.
  const tiem = (src, mau, tep) => src.replace(new RegExp(`import\\.meta\\.glob\\('\\./noiDung/coDinh/${mau}_v\\*\\.md'[^;]*\\)(?=;)`),
    () => JSON.stringify({ [`./noiDung/coDinh/${tep}`]: docTho(`src/noiDung/coDinh/${tep}`) }));
  const TEP_CS = `chinh_sach_v${CS.PHIEN_BAN_CHINH_SACH}.md`, TEP_DK2 = `dieu_kien_v${CS.PHIEN_BAN_DIEU_KIEN}.md`;
  /** Bản dựng thử: `bat` = undefined → công tắc như mã thật; true / false → ép công tắc (thử cả hai trạng thái mà không sửa mã). */
  const dung = async (bat) => (await require('esbuild').build({
    stdin: { contents: `import './main.jsx';`, resolveDir: path.join(GOC, 'src'), loader: 'jsx' },
    bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
    plugins: [{ name: 'chu-co-dinh', setup(b) { b.onLoad({ filter: /src[\\/]chinhSach\.js$/ }, (x) => {
      let m = tiem(tiem(fs.readFileSync(x.path, 'utf8'), 'chinh_sach', TEP_CS), 'dieu_kien', TEP_DK2);
      if (bat !== undefined) m = m.replace(/export const BAT_DIEU_KIEN = (true|false);/, `export const BAT_DIEU_KIEN = ${bat};`);
      return { contents: m, loader: 'js' };
    }); } }],
  })).outputFiles[0].text;
  const jsThat = await dung(), jsTat = await dung(false), jsBat = await dung(true);
  k(`B0 bản dựng thử có chữ ${TEP_DK2} + ${TEP_CS} (tiêm đúng chỗ glob); ép công tắc được cả hai chiều`, jsThat.includes(`./noiDung/coDinh/${TEP_DK2}`) && jsThat.includes(`./noiDung/coDinh/${TEP_CS}`)
    && !/glob\("\.\/noiDung/.test(jsThat) && /BAT_DIEU_KIEN = false/.test(jsTat) && /BAT_DIEU_KIEN = true/.test(jsBat) && new RegExp(`BAT_DIEU_KIEN = ${CS.BAT_DIEU_KIEN}`).test(jsThat));
  const jsGoc = ban.js;
  ban.js = jsThat;
  try { await chayTrinhDuyet(pw, ban, { jsThat, jsTat, jsBat }); } finally { ban.js = jsGoc; }
}

async function chayTrinhDuyet(pw, ban, { jsThat, jsTat, jsBat }) {
  const { taoPos, ganVao, URL0 } = PG;
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luu = process.env.LUU_ANH_DIR;
  if (luu) fs.mkdirSync(luu, { recursive: true });
  /** `dongY` (số) = đăng nhập khách mẫu Nam với dong_y_phien_ban đó (0 = chưa đồng ý bản nào → màn che "Đồng ý chính sách"). */
  async function may(ten, { rong = 390, iphone = false, dongY } = {}, chay) {
    const pos = taoPos();
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(() => { localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); });
    if (iphone) await ctx.addInitScript(() => { window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: {} }; });
    if (dongY !== undefined) {
      pos.khach.get('0912000111').dong_y = dongY;
      await ctx.addInitScript((tk) => { if (!sessionStorage.getItem('gieo')) { sessionStorage.setItem('gieo', '1'); localStorage.setItem('kh_token', tk); } }, pos.capToken('0912000111'));
    }
    await ganVao(ctx, pos);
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
      k(`B1 [${rong}] chữ trên trang: "không phải là thuốc…", ngày hiệu lực của bản đang dùng (bản 2 — hiệu lực 31.12.2026, đăng 24.12), không còn chữ "Flash"`, x.chu.includes('không phải là thuốc và không có tác dụng thay thế thuốc chữa bệnh') && x.chu.includes('Ngày có hiệu lực: 31 tháng 12 năm 2026 (bản 2, đăng trên App ngày 24 tháng 12 năm 2026; bản 1 áp dụng đến hết ngày 30 tháng 12 năm 2026).') && !/flash/i.test(x.chu));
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
    k('B2 ?dieu=99 (ngoài 1…13) → bỏ khỏi đường dẫn, đứng đầu trang, không lỗi', v2 === 0 && new URL(t.url()).search === '', J([v2, t.url()]));
    // Trong App (cùng màn, chỉ đổi ?dieu): đầu trang → ?dieu=10 cuộn tới Điều 10 → Back về không ?dieu → lên đầu trang
    await moTrang(t, '/dieu-kien-giao-dich');
    await t.evaluate(() => { history.pushState(null, '', '/dieu-kien-giao-dich?dieu=10'); dispatchEvent(new PopStateEvent('popstate')); }); await t.waitForTimeout(400);
    const v3 = await viTriDieu(t, 10);
    await t.goBack(); await t.waitForTimeout(400);
    const v4 = await t.evaluate(() => document.querySelector('.screens').scrollTop);
    k('B2 trong App: ?dieu=10 cuộn tới Điều 10, Back về trang không ?dieu → lên đầu trang', toiDieu(v3) && v4 === 0 && new URL(t.url()).search === '', J([v3, v4, t.url()]));
  });

  // B3 — công tắc TẮT (bản dựng ép tắt — mã thật đang tắt tới gộp cuối): chân trang + trang Về không có 5 dòng Điều kiện
  ban.js = jsTat;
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

  // B4 — công tắc BẬT (bản dựng ép bật): đủ 6 dòng, chạm mở đúng Điều
  {
    ban.js = jsBat;
    try {
      await may('B4 bật 1440', { rong: 1440 }, async (t) => {
        await t.goto(URL0 + '/trangchu'); await t.locator('.ctw').waitFor({ state: 'attached' });
        const ct = await t.evaluate(() => [...document.querySelectorAll('.ctw [data-nd^="pl.cs."]')].map((e) => e.getAttribute('data-nd')).filter((x) => x !== 'pl.cs.t'));
        k('B4 BẬT: chân trang đủ 6 dòng đúng thứ tự', J(ct) === J(THU_TU_BAT), J(ct));
        await t.locator('.ctw [aria-controls="ctw-bd-cs"]').click(); // kiểu B (KH-CHAN-TRANG-3): mở nhóm Chính sách trước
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
    } finally { ban.js = jsThat; }
  }

  // B6 — khách ĐÃ đăng nhập mà CHƯA đồng ý Chính sách: màn che "Đồng ý chính sách" KHÔNG phủ trang Điều kiện (ai cũng đọc được — chat chính chốt 11.12, như /chinh-sach-rieng-tu)
  await may('B6 khách chưa đồng ý', { dongY: 0 }, async (t) => {
    await t.goto(URL0 + '/trangchu'); await t.locator('.dy-man').waitFor();
    k('B6 đối chứng: Trang chủ có màn che đồng ý (khách chưa đồng ý)', (await t.locator('.dy-man').count()) === 1);
    await moTrang(t, '/dieu-kien-giao-dich'); await t.waitForTimeout(600);
    k('B6 /dieu-kien-giao-dich KHÔNG bị màn đồng ý che, đọc được đủ 13 Điều', (await t.locator('.dy-man').count()) === 0 && (await t.locator('#dieukien .csrt-dieu').count()) === 13
      && await t.locator('#dieu-13').isVisible());
  });

  // B7 — Ô đồng ý lúc đăng ký + màn đồng ý khách cũ theo công tắc (chủ quán 11.12 15:53 chọn A: MỘT ô cả hai văn bản, chung số phiên bản đồng ý).
  // Đo "không gãy giữa dòng": mọi dòng (trừ dòng cuối) của câu ô đồng ý dùng ≥ 70% bề ngang khung chữ — liên kết không nhảy xuống dòng riêng để lại khoảng trống.
  const doDong = (t, sel) => t.locator(sel).first().evaluate((e) => {
    const r = document.createRange(); r.selectNodeContents(e);
    const dong = new Map();
    for (const x of r.getClientRects()) { if (x.width < 1) continue; const k = Math.round(x.top / 4); const d = dong.get(k) || [Infinity, -Infinity]; dong.set(k, [Math.min(d[0], x.left), Math.max(d[1], x.right)]); }
    const w = e.getBoundingClientRect().width, ds = [...dong.entries()].sort((a, b) => a[0] - b[0]).map(([, [l, rr]]) => Math.round(rr - l));
    return { w: Math.round(w), ds, day: ds.slice(0, -1).every((x) => x >= 0.7 * w) };
  });
  const SDT_MOI = '0987000111';
  for (const [bat, js] of [[true, jsBat], [false, jsTat]]) {
    ban.js = js;
    for (const rong of bat ? [360, 390, 430] : [390]) {
      const ten = bat ? 'BẬT' : 'TẮT';
      await may(`B7 đăng ký ${ten} ${rong}`, { rong }, async (t) => {
        await t.goto(URL0 + '/dangnhap'); await t.locator('#login #sdt').waitFor(); await t.fill('#login #sdt', SDT_MOI);
        await t.getByText('Nhận mã qua Zalo', { exact: true }).first().click();
        await t.locator('#login #ma').waitFor(); await t.fill('#login #ma', '123456');
        await t.locator('#login .checkout-btn', { hasText: 'Xác nhận' }).click(); await t.locator('#login #ten').waitFor();
        const chu = (await t.locator('#login label.dy-o').innerText()).replace(/\s+/g, ' ').trim(), can = (await t.locator('#login .dy-can').innerText()).trim();
        if (bat) {
          k(`B7 [${rong}] BẬT: ô đồng ý "Tôi đã đọc và đồng ý với Điều kiện giao dịch chung và Chính sách riêng tư của Tứ Quý Đường." — hai liên kết <a> trong câu`, chu === 'Tôi đã đọc và đồng ý với Điều kiện giao dịch chung và Chính sách riêng tư của Tứ Quý Đường.'
            && (await t.locator('#login label.dy-o a.dy-lk-dong').count()) === 2 && (await t.locator('#login label.dy-o [data-nd="dy.dk2.cau"]').count()) === 1, chu);
          k(`B7 [${rong}] BẬT: dòng nhắc "Cần đồng ý Điều kiện giao dịch chung và Chính sách riêng tư để tạo tài khoản."`, can === 'Cần đồng ý Điều kiện giao dịch chung và Chính sách riêng tư để tạo tài khoản.', can);
          const d = await doDong(t, '#login label.dy-o [data-nd="dy.dk2.cau"]');
          const trai = await t.evaluate(() => { const o = document.querySelector('#login label.dy-o input').getBoundingClientRect(), c = document.querySelector('#login label.dy-o [data-nd="dy.dk2.cau"]').getBoundingClientRect(); return { canTrai: getComputedStyle(document.querySelector('#login label.dy-o [data-nd="dy.dk2.cau"]').parentElement).textAlign, oPhai: Math.round(o.right), chuTrai: Math.round(c.left) }; });
          k(`B7 [${rong}] BẬT: chữ chảy liền, không xuống dòng giữa chừng (mỗi dòng trừ dòng cuối dùng ≥ 70% bề ngang), chữ ngay bên phải ô tích`, d.day && trai.chuTrai > trai.oPhai && trai.chuTrai - trai.oPhai <= 16, J([d, trai]));
          if (luu) await t.locator('#login label.dy-o').screenshot({ path: path.join(luu, `dang-ky-bat_${rong}.png`) }).catch(() => {});
          if (luu && rong === 390) await t.screenshot({ path: path.join(luu, 'dang-ky-bat-man_390.png') });
          if (rong === 390) {
            await t.locator('#login a[data-nd="dy.dk2.dk"]').click(); await t.locator('.bang-noi .csrt-dieu').first().waitFor();
            k('B7 BẬT: chạm "Điều kiện giao dịch chung" → bảng nổi đọc tại chỗ (13 Điều), vẫn /dangnhap, ô CHƯA bị đánh', (await t.locator('.bang-noi .csrt-dieu').count()) === 13 && new URL(t.url()).pathname === '/dangnhap'
              && !(await t.locator('#login label.dy-o input').isChecked()));
            await t.locator('.bang-noi .bn-x').click(); await t.waitForTimeout(300);
            await t.locator('#login a[data-nd="dy.dk2.cs"]').click(); await t.locator('.bang-noi .csrt-van').waitFor();
            k('B7 BẬT: chạm "Chính sách riêng tư" → bảng nổi Chính sách, ô CHƯA bị đánh', (await t.locator('.bang-noi h3').innerText()).trim() === 'Chính sách riêng tư' && !(await t.locator('#login label.dy-o input').isChecked()));
          }
        } else {
          k('B7 TẮT: ô đồng ý giữ như hiện nay (chỉ Chính sách riêng tư, nút liên kết cũ)', chu === 'Tôi đã đọc và đồng ý với Chính sách riêng tư' && (await t.locator('#login label.dy-o button.dy-lk').count()) === 1
            && (await t.locator('#login label.dy-o a').count()) === 0 && can === 'Cần đồng ý Chính sách riêng tư để tạo tài khoản.', J([chu, can]));
        }
      });
      await may(`B7 khách cũ ${ten} ${rong}`, { rong, dongY: 0 }, async (t) => {
        await t.goto(URL0 + '/trangchu'); await t.locator('.dy-man').waitFor();
        const tieu = (await t.locator('.dy-man h1').innerText()).trim(), doc = (await t.locator('.dy-man .dy-doc').allInnerTexts()).map((x) => x.trim());
        if (bat) {
          const motDong = await t.locator('.dy-man h1').evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size === 1; });
          const tops = await t.locator('.dy-man .dy-doc').evaluateAll((es) => es.map((e) => Math.round(e.getBoundingClientRect().top)));
          k(`B7 [${rong}] BẬT: màn khách cũ — tiêu đề "Cập nhật điều khoản" một dòng; lời nói cả hai văn bản; hai liên kết đọc, mỗi văn bản một dòng`, tieu === 'Cập nhật điều khoản' && motDong
            && /đã ban hành Điều kiện giao dịch chung và cập nhật Chính sách riêng tư/.test(await t.locator('.dy-man p').first().innerText())
            && J(doc) === J(['Đọc Điều kiện giao dịch chung', 'Đọc Chính sách riêng tư']) && tops.length === 2 && tops[1] > tops[0], J([tieu, motDong, doc, tops]));
          k(`B7 [${rong}] BẬT: nút "Đồng ý và tiếp tục" / "Để sau" giữ nguyên`, (await t.locator('.dy-man [data-nd="dy.dongY"]').count()) === 1 && (await t.locator('.dy-man [data-nd="dy.deSau"]').count()) === 1);
          if (luu) await t.screenshot({ path: path.join(luu, `dong-y-bat_${rong}.png`) });
          if (rong === 390) {
            await t.locator('.dy-man [data-nd="dy2.docDk"]').click(); await t.locator('.bang-noi .csrt-dieu').first().waitFor();
            k('B7 BẬT: "Đọc Điều kiện giao dịch chung" → bảng nổi 13 Điều, màn đồng ý còn', (await t.locator('.bang-noi .csrt-dieu').count()) === 13 && (await t.locator('.dy-man').count()) === 1);
          }
        } else {
          k('B7 TẮT: màn khách cũ giữ như hiện nay (tiêu đề "Chính sách riêng tư", một liên kết đọc)', tieu === 'Chính sách riêng tư' && J(doc) === J(['Đọc Chính sách riêng tư']), J([tieu, doc]));
          if (luu) await t.screenshot({ path: path.join(luu, 'dong-y-tat_390.png') });
        }
      });
    }
  }
  // B8 — khối "Tôi đồng ý" cuối trang Chính sách (khách đăng nhập chưa đồng ý): bật → nói cả Điều kiện + Chính sách (chung số phiên bản), liên kết đọc Điều kiện; tắt → như cũ
  for (const [bat, js] of [[true, jsBat], [false, jsTat]]) {
    ban.js = js;
    for (const rong of bat ? [360, 390] : [390]) {
      await may(`B8 cuối Chính sách ${bat ? 'BẬT' : 'TẮT'} ${rong}`, { rong, dongY: 0 }, async (t) => {
        await t.goto(URL0 + '/chinh-sach-rieng-tu'); await t.locator('#chinhsach .csrt-dy').waitFor();
        const chu = (await t.locator('#chinhsach .csrt-dy p').innerText()).replace(/\s+/g, ' ').trim(), nut = (await t.locator('#chinhsach .csrt-dy button').innerText()).trim();
        if (bat) {
          k(`B8 [${rong}] BẬT: câu + nút nói cả Điều kiện giao dịch chung và Chính sách riêng tư`, chu === 'Bạn chưa đồng ý Điều kiện giao dịch chung và Chính sách riêng tư hiện hành. Đọc xong, bấm Đồng ý để tiếp tục đặt món, dùng ví và tích điểm.'
            && nut === 'Tôi đồng ý Điều kiện và Chính sách' && (await t.locator('#chinhsach .csrt-dy a[data-nd="csrt.dy2.dk"]').count()) === 1, J([chu, nut]));
          const d = await doDong(t, '#chinhsach .csrt-dy p');
          const tran = await t.locator('#chinhsach .csrt-dy button').evaluate((e) => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().height > 60);
          k(`B8 [${rong}] BẬT: câu chảy liền (không gãy giữa dòng), nút một dòng không tràn`, d.day && !tran, J([d, tran]));
          if (luu) await t.locator('#chinhsach .csrt-dy').screenshot({ path: path.join(luu, `chinh-sach-dong-y-bat_${rong}.png`) }).catch(() => {});
          if (rong === 390) {
            await t.locator('#chinhsach .csrt-dy a[data-nd="csrt.dy2.dk"]').click(); await t.locator('.bang-noi .csrt-dieu').first().waitFor();
            k('B8 BẬT: chạm "Điều kiện giao dịch chung" → bảng nổi 13 Điều, vẫn ở trang Chính sách', (await t.locator('.bang-noi .csrt-dieu').count()) === 13 && new URL(t.url()).pathname === '/chinh-sach-rieng-tu');
            await t.locator('.bang-noi .bn-x').click(); await t.waitForTimeout(300);
            await t.locator('#chinhsach .csrt-dy button').click(); await t.locator('#chinhsach .csrt-dy').waitFor({ state: 'detached' });
            k('B8 BẬT: bấm nút → đồng ý (chung số phiên bản), khối biến mất', (await t.locator('#chinhsach .csrt-dy').count()) === 0);
          }
        } else {
          k('B8 TẮT: khối cuối trang Chính sách giữ như cũ', chu === 'Bạn chưa đồng ý bản Chính sách này. Đọc xong, bấm Đồng ý để tiếp tục đặt món, dùng ví và tích điểm.' && nut === 'Tôi đồng ý'
            && (await t.locator('#chinhsach .csrt-dy a').count()) === 0, J([chu, nut]));
        }
      });
    }
  }
  ban.js = jsThat;

  // B5 — trong App iPhone (khung giả): trang chạy, không chân trang
  await may('B5 App iPhone', { iphone: true }, async (t) => {
    await moTrang(t, '/dieu-kien-giao-dich');
    k('B5 App iPhone: 13 thẻ Điều, không chân trang', (await t.locator('#dieukien .csrt-dieu').count()) === 13 && (await t.locator('.ctw').count()) === 0);
  });
  await trinh.close();
}
