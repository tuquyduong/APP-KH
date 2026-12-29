#!/usr/bin/env node
// THỬ KH-NHAC-4 — đặt việc nhắc: chạm thẻ ngày ra lịch, con lăn giờ để sẵn, gõ một câu là hiểu, thẻ tới giờ có "10 phút nữa", iPhone hỏi quyền ngay lúc bấm "Nhắc tôi".
// Phần 1 (luôn chạy): hàm thuần + mã. Phần 2: App thật trong Chromium (đồng hồ giả). Chạy: node cong_cu/thu_KHNHAC4.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (typeof dung === 'function') { try { dung = dung(); } catch (e) { dung = false; them = e.message; } } if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 500) : ''}`); } };
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href).catch(() => ({}));
const J = JSON.stringify, bang = (a, b) => J(a) === J(b);

(async () => {
  console.log('Phần 1 — hiểu câu gõ (lúc 14:10 thứ Hai 28/12/2026)');
  const HC = await nap('src/hieuCau.js'), LP = await nap('src/kehoachLap.js'), KH = await nap('src/kehoach.js'), NH = await nap('src/nhacHoan.js'), NM = await nap('src/nhacMay.js');
  const bay = LP.phutTuGio('2026-12-28 14:10:00');
  const h = (c, b = bay) => { try { const x = HC.hieuCau(c, b); return [x.tieu, x.ngay, x.gio, x.lap ? x.lap.k : ''].join('|'); } catch (e) { return String(e.message); } };
  const mau = [
    ['8 giờ tối mai gọi mẹ', 'Gọi mẹ|2026-12-29|20:00|'], ['goi me 8h toi mai', 'Goi me|2026-12-29|20:00|'], ['gọi chị Mai 3h chiều', 'Gọi chị Mai|2026-12-28|15:00|'], ['nhắc tôi uống thuốc mỗi tối', 'Uống thuốc|2026-12-28|20:00|ngay'],
    ['họp phụ huynh thứ 6 19h30', 'Họp phụ huynh|2027-01-01|19:30|'], ['10 phút nữa tắt bếp', 'Tắt bếp|2026-12-28|14:20|'], ['2 tiếng nữa đón con', 'Đón con|2026-12-28|16:10|'], ['Thắp hương mùng 1 và rằm', 'Thắp hương|2027-01-08||amlich'],
    ['chủ nhật tuần sau về quê', 'Về quê|2027-01-10||'], ['uống nước 9 rưỡi sáng', 'Uống nước|2026-12-29|09:30|'], ['mỗi thứ 7 tưới cây 7h sáng', 'Tưới cây|2027-01-02|07:00|tuan'], ['đóng tiền điện 5/1', 'Đóng tiền điện|2027-01-05||'],
    ['12 giờ đêm nay xem pháo hoa', 'Xem pháo hoa|2026-12-29|00:00|'], ['tôi đi chợ 5 giờ', 'Tôi đi chợ|2026-12-28|17:00|'], ['20h30', '|2026-12-28|20:30|'], ['sinh nhật con 1/2 hằng năm', 'Sinh nhật con|2027-02-01||nam'],
    // soát vòng 1: hàng hoá, "Mai" đầu câu, lặp có ngày, ngày âm, giờ lẻ, đêm khuya
    ['giao hàng sáng mai', 'Giao hàng|2026-12-29|08:00|'], ['nhận hàng chiều nay', 'Nhận hàng|2026-12-28|15:00|'], ['đi ngân hàng sáng mai', 'Đi ngân hàng|2026-12-29|08:00|'], ['lấy hàng ngày mai', 'Lấy hàng|2026-12-29||'],
    ['Mai họp 9h', 'Họp|2026-12-29|09:00|'], ['Mai đi khám', 'Đi khám|2026-12-29||'], ['Mai Phương sinh nhật 3/2', 'Mai Phương sinh nhật|2027-02-03||'], ['gọi Mai mai 8h', 'Gọi Mai|2026-12-29|08:00|'],
    ['đóng tiền nhà ngày 5 hằng tháng', 'Đóng tiền nhà|2027-01-05||thang'], ['giỗ bà 15/8 âm lịch hằng năm', 'Giỗ bà|2027-09-15||namam'], ['giỗ ông ngày 10/3 âm lịch', 'Giỗ ông|2027-04-16||'], ['mỗi tối thứ 6 đổ rác', 'Đổ rác|2027-01-01|20:00|tuan'],
    ['8 giờ kém 15 đón con', 'Đón con|2026-12-28|19:45|'], ['7 giờ 5 phút uống thuốc', 'Uống thuốc|2026-12-28|19:05|'], ['đón bé 16 giờ 30 phút', 'Đón bé|2026-12-28|16:30|'], ['1 tiếng 30 phút nữa đón con', 'Đón con|2026-12-28|15:40|'],
    ['tối nay 12h xem bóng', 'Xem bóng|2026-12-29|00:00|'], ['1h đêm nay xem bóng đá', 'Xem bóng đá|2026-12-29|01:00|'], ['0h đón giao thừa', 'Đón giao thừa|2026-12-29|00:00|'], ['mai 5h ra sân bay', 'Ra sân bay|2026-12-29|05:00|'], ['mai 3 giờ họp', 'Họp|2026-12-29|15:00|'],
    ['ăn tối mai', 'Ăn tối|2026-12-29|20:00|'], ['Nhắc con uống sữa 8h tối', 'Nhắc con uống sữa|2026-12-28|20:00|'], ['họp ngày 2 tháng 1', 'Họp|2027-01-02||'],
    // soát vòng 3: chữ đứng trước phải so đúng dấu
    ['đi chợ mai 8h', 'Đi chợ|2026-12-29|08:00|'], ['bận mai 9h', 'Bận|2026-12-29|09:00|'], ['gọi ba mai 8h', 'Gọi ba|2026-12-29|08:00|'], ['uống trà hàng ngày 8h sáng', 'Uống trà|2026-12-29|08:00|ngay'], ['lau nhà hàng ngày 7h sáng', 'Lau nhà|2026-12-29|07:00|ngay'],
    ['nhỏ mắt 8h tối', 'Nhỏ mắt|2026-12-28|20:00|'], ['nấu cá 5h chiều', 'Nấu cá|2026-12-28|17:00|'], ['gặp Lan thứ 5', 'Gặp Lan|2026-12-31||'], ['đón con thứ 6 17h', 'Đón con|2027-01-01|17:00|'],
    // soát vòng 2
    ['giao hang ngay mai', 'Giao hang|2026-12-29||'], ['nhan hang ngay 5/1', 'Nhan hang|2027-01-05||'], ['họp 2h', 'Họp|2026-12-29|14:00|'], ['đón con 1h30', 'Đón con|2026-12-29|13:30|'], ['uống thuốc hàng ngày 7h', 'Uống thuốc|2026-12-29|07:00|ngay'],
    ['uống vitamin hàng ngày 8h sáng', 'Uống vitamin|2026-12-29|08:00|ngay'], ['uong thuoc moi ngay 7h', 'Uong thuoc|2026-12-29|07:00|ngay'], ['đóng tiền mạng 15 hàng tháng', 'Đóng tiền mạng|2027-01-15||thang'], ['tưới cây hàng tuần 8h sáng thứ 7', 'Tưới cây|2027-01-02|08:00|tuan'],
  ];
  const sai = mau.filter(([c, m]) => h(c) !== m).map(([c, m]) => `${c} → ${h(c)} (mong ${m})`);
  k(`A1 ${mau.length} câu mẫu hiểu đúng tên · ngày · giờ · lặp (có dấu, không dấu)`, sai.length === 0, sai.join(' ; '));
  const nguyen = ['mua sữa', 'thay 2 bóng đèn', 'uống 1/2 viên thuốc', 'mua 3 g sâm', 'cà phê sáng', 'ba bốn việc nhỏ', 'mua hoa mai', 'nhắc mẹ uống nước',
    'họp từ 8h đến 10h', 'uống thuốc 8h và 20h', 'thứ 2 thứ 4 thứ 6 học đàn', 'uống thuốc mỗi sáng và mỗi tối', 'đóng học phí mùng 5 hằng tháng', 'mười giờ sáng mai', 'uống nước 2h một lần', 'tra hang tuan sau', 'uong tra hang ngay 8h', 'kiểm hàng tuần 8h', 'em mai đi khám 8h', 'đặt nhà hàng ngày 5', 'đi nhà hàng ngày 5 18h', 'họp nhà hàng ngày thứ 7 18h', 'dat nha hang ngay 5', 'tuần thứ 3 khám thai', 'họp thứ hai 4/1', 'mua mai vàng', 'mỗi ngày 2 lần uống thuốc']; // câu có hai giờ / hai thứ / điều App không chắc: không đoán
  k('A2 tên thường không bị cắt chữ, không bịa ngày giờ', nguyen.every((c) => h(c) === `${c}|||`), nguyen.map((c) => h(c)).join(' ; '));
  const khuya = LP.phutTuGio('2026-12-28 23:55:00');
  k('A1 lúc 23:55: "10 phút nữa" = 00:05 hôm sau (không cộng 12 tiếng); "2 tiếng nữa" = 01:55', h('10 phút nữa tắt bếp', khuya) === 'Tắt bếp|2026-12-29|00:05|' && h('2 tiếng nữa uống thuốc', khuya) === 'Uống thuốc|2026-12-29|01:55|', h('10 phút nữa tắt bếp', khuya));
  k('A3 `ngayRo` chỉ đúng khi khách nói rõ ngày ("họp 9h" thì không, "mai họp" thì có)', !!HC.hieuCau && HC.hieuCau('họp 9h', bay).ngayRo === false && HC.hieuCau('mai họp', bay).ngayRo === true);
  k('A3 đang chọn 31/12 trên lịch: "họp 9h" → 31/12 lúc 09:00; nói rõ "mai" thì theo câu', !!HC.hieuCau && (() => { const a = HC.hieuCau('họp 9h', bay, '2026-12-31'), b = HC.hieuCau('mai họp 9h', bay, '2026-12-31'); return a.ngay === '2026-12-31' && a.gio === '09:00' && b.ngay === '2026-12-29'; })());
  k('A4 ô Gõ giờ: 7 · 730 · 1830 · 18:30 · 18h30 · 9.05 đọc đúng; 2575 · 24 · chữ → sai', !!HC.docGioGo && bang(['7', '730', '1830', '18:30', '18h30', '9.05', '2575', '24', 'abc', ''].map(HC.docGioGo), ['07:00', '07:30', '18:30', '18:30', '18:30', '09:05', '', '', '', '']));

  console.log('Phần 1 — lặp hằng năm theo ngày âm, hoãn nhắc');
  const J0 = (s) => LP.jdChuoi(s), lap = { k: 'namam', n: 1, den: '' };
  const gio = { id: 'g', ngay: '2027-01-08', gio: '08:00', tieu: 'Giỗ ông', nhac: 480, xong: false, lap, lanXong: [] }; // 1/12 âm Bính Ngọ
  const lan = LP.cacLan(gio, J0('2027-01-01'), J0('2031-12-31')).map(LP.chuoiJd), am = lan.map((s) => LP.lichAm(J0(s)));
  k('B1 "Hằng năm (ngày âm)": mỗi năm một lần, luôn đúng ngày âm của ngày bắt đầu', lan[0] === '2027-01-08' && lan.length === 5 && am.every((a) => a.d === am[0].d && a.m === am[0].m && !a.leap), J([lan, am]));
  k('B1 đọc lại từ bản lưu còn nguyên kiểu lặp; "đến ngày" cắt đúng', () => { const kho = { m: {}, getItem(x) { return this.m[x] ?? null; }, setItem(x, v) { this.m[x] = v; } }; KH.ghiKeHoach({ ...KH.keHoachTrong(), viec: [gio] }, kho); const v = KH.docKeHoach(kho).viec[0]; return bang(v.lap, lap) && LP.cacLan({ ...v, lap: { ...lap, den: '2028-06-01' } }, J0('2027-01-01'), J0('2031-12-31')).length === 2; });
  const HN = { d: 28, m: 12, y: 2026 }, viec = { id: 'v', ngay: '2026-12-28', gio: '14:10', tieu: 'Gọi mẹ', nhac: 850, xong: false };
  const b0 = { ...KH.keHoachTrong(), viec: [viec] }, x0 = LP.mocNhacTrong(b0, bay - 1, bay)[0];
  const hoan = NH.hoanNhac || (() => b0), b1 = hoan(b0, x0, bay, 10), moc = (b, tu, den) => LP.mocNhacTrong(KH.bangCoNhac(b, HN, 'chị'), tu, den);
  const g30 = LP.cacLan({ ...gio, ngay: '2027-02-05' }, J0('2027-01-01'), J0('2031-12-31')), a30 = g30.map((j) => LP.lichAm(j)); // 29 hoặc 30 tháng Chạp
  k('B1 ngày cuối tháng âm (30 mà năm thiếu → 29): năm nào cũng có, không mất năm', g30.length === 5 && a30.every((a) => a.m === a30[0].m && a.d >= 29), J(a30));
  const nl = LP.ngayDauLap || (() => ''), L1 = (o) => nl({ ngay: '2026-12-28', gio: '08:00', nhac: 480, lap: { k: 'ngay', n: 1, den: '' }, ...o }, bay);
  const g3 = { ...gio, ngay: '2027-02-05', lap: { ...lap, d30: true } }, c3 = LP.cacLan(g3, J0('2027-01-01'), J0('2036-12-31')).map((j) => LP.lichAm(j));
  k('B1 giỗ 30 âm: năm tháng thiếu nhắc 29, năm đủ nhắc đúng 30, không mất năm nào; câu gõ "30/12 âm hằng năm" đặt sẵn, đọc lại từ bản lưu còn', () => { const kho = { m: {}, getItem(x) { return this.m[x] ?? null; }, setItem(x, v) { this.m[x] = v; } }; KH.ghiKeHoach({ ...KH.keHoachTrong(), viec: [g3] }, kho); return c3.length >= 9 && c3.every((a) => a.m === 12 && a.d >= 29) && c3.some((a) => a.d === 30) && c3.some((a) => a.d === 29) && HC.hieuCau('giỗ cụ 30/12 âm hằng năm', bay).lap.d30 === true && KH.docKeHoach(kho).viec[0].lap.d30 === true; });
  k('B1 giỗ 30 âm mà khách dời sang ngày khác → theo ngày mới (15 tháng Giêng), không quay về 30', () => LP.cacLan({ ...g3, ngay: '2027-02-20' }, J0('2027-01-01'), J0('2031-12-31')).map((j) => LP.lichAm(j)).every((a) => a.d === 15 && a.m === 1));
  k('B1 đặt việc lặp mới: bắt đầu từ lần đầu còn kịp nhắc (hằng ngày 08:00 lúc 14:10 → mai; mùng 1 & rằm → 8/1); còn kịp hoặc tháng bị kẹp ngày cuối → giữ ngày chọn', L1({}) === '2026-12-29' && L1({ lap: { k: 'amlich', n: 1, den: '' } }) === '2027-01-08' && L1({ gio: '20:00', nhac: 1200 }) === '2026-12-28' && nl({ ngay: '2026-08-31', gio: '08:00', nhac: 480, lap: { k: 'thang', n: 1, den: '' } }, LP.phutTuGio('2026-08-31 14:00:00')) === '2026-08-31');
  k('B2 "10 phút nữa" lúc 14:10 → nhắc lại đúng một lần lúc 14:20, cùng tên việc', moc(b1, bay, bay + 600).map((x) => `${x.moc - bay} ${x.v.tieu}`).join() === '10 Gọi mẹ', J(b1.lui));
  const x1 = moc(b1, bay, bay + 600)[0], b2 = x1 ? hoan(b1, x1, bay + 10, 60) : b1;
  k('B2 hoãn tiếp "1 giờ nữa" từ lần nhắc lại → thay lần cũ, không chồng', b2.lui && b2.lui.length === 1 && moc(b2, bay + 10, bay + 600).map((x) => x.moc - bay).join() === '70', J(b2.lui));
  k('B2 lần hoãn không hiện thêm ở thanh nhắc đầu màn (đã có việc gốc)', () => LP.nhacDangCo(KH.bangCoNhac(b1, HN, 'chị'), '2026-12-28 14:21:00', HN).length === 1);
  k('B2 giỗ / sinh nhật hoãn "10 phút nữa" cũng nhắc lại', () => { const b = { ...KH.keHoachTrong(), nguoi: [{ id: 'p', loai: 'gio', ten: 'Bà', cal: 'duong', d: 28, m: 12, nam: null, nhac: 480 }] }, b8 = LP.phutTuGio('2026-12-28 08:00:00'), x = LP.mocNhacTrong(KH.bangCoNhac(b, HN, 'chị'), b8 - 1, b8)[0]; return LP.mocNhacTrong(KH.bangCoNhac(hoan(b, x, b8, 10), HN, 'chị'), b8, b8 + 30).map((y) => y.moc - b8).join() === '10'; });
  k('B3 việc gốc đã xong hoặc đã xoá → không nhắc lại nữa', moc({ ...b1, viec: [{ ...viec, xong: true }] }, bay, bay + 600).length === 0 && moc(KH.xoaViec(b1, 'v'), bay, bay + 600).length === 0 && (KH.xoaViec(b1, 'v').lui || [1]).length === 0);
  k('B3 việc lặp: tick xong đúng lần đó → thôi nhắc lại', (() => { const l = { ...viec, lap: { k: 'ngay', n: 1, den: '' }, lanXong: [] }, b = hoan({ ...b0, viec: [l] }, { v: l, j: x0.j }, bay, 10); return moc(b, bay, bay + 30).length === 1 && moc(LP.tickLan(b, 'v', '2026-12-28', HN), bay, bay + 30).length === 0; })());
  k('B3 sửa lúc nhắc / dời ngày / tắt nhắc sau khi hoãn → bỏ lần hoãn; chỉ đổi tên thì vẫn nhắc, theo tên mới', () => { const sua = (o) => moc(KH.suaViec(b1, 'v', { ...viec, ...o }), bay, bay + 60).map((x) => x.v.tieu).join(); return sua({ gio: '16:00', nhac: 960 }) === '' && sua({ ngay: '2026-12-30' }) === '' && sua({ nhac: null }) === '' && sua({ tieu: 'Gọi bố' }) === 'Gọi bố' && moc({ ...b1, viec: [{ ...viec, ngay: '2027-01-05' }] }, bay, bay + 60).length === 0; });
  k('B3 thuốc hoãn qua nửa đêm: chưa uống thì nhắc lại, đã uống liều hôm trước thì thôi', () => {
    const b5 = LP.phutTuGio('2026-12-28 23:55:00'), th = KH.themThuoc({ ...KH.keHoachTrong() }, { ten: 'T', lieu: '1', ghi: '', gio: ['23:55'], trong: 0 }, '2026-12-28');
    const x = LP.mocNhacTrong(KH.bangCoNhac(th, HN, 'chị'), b5 - 1, b5)[0], b = hoan(th, x, b5, 10, 'uongthuoc'), sau = { d: 29, m: 12, y: 2026 }, lai = (z) => LP.mocNhacTrong(KH.bangCoNhac(z, sau, 'chị'), b5, b5 + 30).length;
    return lai(b) === 1 && lai(KH.doiUong(b, th.thuoc[0].id, '23:55', '2026-12-28')) === 0;
  });
  k('B4 hoãn nằm trong bản lưu (mở lại App vẫn nhắc); phần hỏng bị bỏ, bản không hoãn giữ đúng dạng cũ', () => { const kho = { m: {}, getItem(x) { return this.m[x] ?? null; }, setItem(x, v) { this.m[x] = v; } }; KH.ghiKeHoach({ ...b1, lui: [...(b1.lui || []), { id: 1 }, null] }, kho); const d = KH.docKeHoach(kho); KH.ghiKeHoach(b0, kho); return d.lui.length === 1 && d.lui[0].moc === bay + 10 && !/lui/.test(kho.m.kh_kehoach); });
  k('B5 App iPhone cũng nhận lần hoãn (dsNhacMay có 14:20); không lên lịch tháng', NM.dsNhacMay(b1, '2026-12-28 14:10:30', 'chị').some((x) => x.luc === '2026-12-28T14:20') && LP.danhDauNgay(KH.bangCoNhac({ ...b1, viec: [viec] }, HN, 'chị'), J0('2026-12-28'), J0('2026-12-29'), HN).size === 1);

  console.log('Phần 1 — mã');
  const kh = doc('src/pages/KeHoach.jsx'), bn = doc('src/components/BangNgay.jsx'), bx = doc('src/components/BanhXoay.jsx'), ut = doc('src/components/UongThuoc.jsx');
  k('C0 mẫu chữ không dùng lookbehind (Safari / iPhone dưới 16.4 trắng màn); lỗi bất ngờ thì giữ nguyên chữ', () => { const R0 = globalThis.RegExp; let kq; try { globalThis.RegExp = function () { throw new SyntaxError('may cu'); }; kq = HC.hieuCau('mai họp 9h', bay); } finally { globalThis.RegExp = R0; } return !/\(\?<[!=]/.test((doc('src/hieuCau.js') + doc('src/noiDung/coDinh/mauCau.js')).replace(/^\s*\/\/.*$/gm, '')) && kq.tieu === 'mai họp 9h' && kq.thay === false; });
  k('C1 MỘT lưới lịch tháng dùng chung cho màn Kế hoạch và bảng đặt nhắc', /<LichThang /.test(kh) && /<LichThang /.test(bn) && !/cal-grid/.test(kh + bn));
  k('C2 con lăn đủ 60 phút, không làm tròn 5 phút; Uống thuốc dùng cùng kiểu chọn giờ', /length: 60 \}/.test(bx) && !/\/ 5\) \* 5/.test(bx) && /<ChonGio /.test(ut) && /<ChonGio /.test(bn));
  k('B5 (KH-NHAC-3) việc dạng cũ có chuông kèm số lần riêng: đọc nguyên việc, chuông giữ { id, ten }, số lần riêng thôi dùng (nay là cài đặt chung)', () => {
    const kho = { m: { kh_kehoach: J({ v: 1, viec: [{ id: 'c8', ngay: '2026-12-28', gio: '20:00', tieu: 'Có tiếng riêng', nhac: 1200, xong: false, tieng: { id: 't1', ten: 'Mẹ gọi', lan: 3 } }] }) }, getItem(x) { return this.m[x] ?? null; }, setItem() {} };
    const v = KH.docKeHoach(kho).viec[0]; return v.tieu === 'Có tiếng riêng' && v.nhac === 1200 && J(v.tieng) === J({ id: 't1', ten: 'Mẹ gọi' });
  });
  const DM = (await nap('src/noiDung/nd/index.js')).DANH_MUC || [], co = (x) => DM.some((m) => m.khoa === x);
  k('C3 mọi thứ mới có mục ở /admin (chữ + công tắc ẩn hiện "Việc hôm nay")', ['kh.chamThe', 'kh.viecNay', 'hien.kh.viecNay', 'bn.tieuDat', 'bn.nutNhac', 'bn.seNhac', 'bn.gioQua', 'bx.goGio', 'dnv.hoan10', 'dnv.hoan60', 'ip.dai.moCaiDat'].every(co) && /ndHien\('hien\.kh\.viecNay'\)/.test(kh));

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null; if (process.env.KHONG_TRINH_DUYET !== '1') { try { pw = require('playwright'); } catch { /* không có */ } }
  if (!pw) console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 hoặc không có Playwright');
  else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();

async function trinhDuyet(pw) {
  const kq = require('esbuild').buildSync({
    entryPoints: [path.join(GOC, 'src/main.jsx')], bundle: true, write: false, outdir: path.join(GOC, '.nhap_thu'), format: 'iife', jsx: 'automatic', logLevel: 'silent', external: ['/anh/*', '/fonts/*'],
    loader: { '.json': 'json', '.svg': 'dataurl', '.webp': 'dataurl', '.png': 'dataurl', '.woff2': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  }).outputFiles;
  const goi = kq.find((f) => f.path.endsWith('.js')).text, css = kq.find((f) => f.path.endsWith('.css')).text, LM = await nap('src/luuMay.js');
  const html = doc('index.html').replace(/<script type="module" src="\/src\/main.jsx"><\/script>/, '<script src="/bundle.js"></script>').replace(/<link[^>]*(googleapis|gstatic|preload)[^>]*>/g, '').replace('</head>', '<link rel="stylesheet" href="/bundle.css"></head>');
  const URL0 = 'http://kh.test', trinh = await pw.chromium.launch();
  const ca = async (ten, { rong = 390, cao = 844, viec = [], them = {}, ip = '' }, chay) => {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: cao } }), t = await ctx.newPage(); t.setDefaultTimeout(6000); t.loi = []; t.on('pageerror', (e) => t.loi.push(e.message));
    await t.addInitScript(({ luu, ip }) => {
      if (!sessionStorage.getItem('gieo')) { sessionStorage.setItem('gieo', '1'); for (const [a, b] of Object.entries(luu)) localStorage.setItem(a, b); }
      if (ip) { // khung App iPhone giả: quyền chưa hỏi; hộp hỏi trả `ip`
        window.__xin = 0; window.__dat = []; let q = ip === 'da-tu-choi' ? 'denied' : 'prompt';
        const LN = { checkPermissions: async () => ({ display: q }), requestPermissions: async () => { window.__xin++; q = ip; return { display: q }; }, getPending: async () => ({ notifications: window.__dat }), cancel: async () => { window.__dat = []; }, schedule: async (o) => { window.__dat = o.notifications; return o; }, addListener: async () => ({ remove() {} }) };
        window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: { LocalNotifications: LN } };
      }
    }, { luu: { kh_token: 'tok', kh_chu: LM.dauVet('0901234567'), kh_ngay_man_dau: '2026-12-28', kh_kehoach: J({ v: 1, viec, leNhac: {}, ...them }) }, ip });
    await t.clock.install({ time: new Date('2026-12-28T07:10:00Z') }); // 14:10 giờ VN
    await t.route(`${URL0}/**`, (r) => {
      const p = new URL(r.request().url()).pathname;
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (p === '/bundle.css') return r.fulfill({ contentType: 'text/css', body: css });
      if (p === '/api/kh/toi') return r.fulfill({ contentType: 'application/json', body: J({ khach: { sdt: '0901234567', ten: 'Khách thử', ngay_tao: '2026-01-01 00:00:00', qr: 'QR' } }) });
      if (p.startsWith('/api/')) return r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"chưa giả","code":"LOI_GIA"}' });
      return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: html });
    });
    try { await chay(t); } catch (e) { k(`ca "${ten}" chạy không lỗi`, false, String(e && e.message).split('\n').slice(0, 3).join(' | ')); } finally { await ctx.close(); }
  };
  const mo = async (t) => { await t.goto(`${URL0}/kehoach`); await t.locator('#calHero').waitFor(); };
  const luu = (t) => t.evaluate(() => JSON.parse(localStorage.getItem('kh_kehoach') || '{"viec":[]}'));
  const B = (t) => t.locator('[role=dialog]'), nut = (t) => t.locator('.nv-luu'), ten = (t) => t.getByLabel('Tên việc'), ngay = (t, d) => B(t).locator('.cd:not(.cu)', { has: t.locator('b', { hasText: new RegExp(`^${d}$`) }) }).first();
  const V = (id, tieu, n, g, o = {}) => ({ id, tieu, ngay: n, gio: g, nhac: g ? +g.slice(0, 2) * 60 + +g.slice(3) : null, xong: false, ...o });

  await ca('the ngay', { viec: [V('a', 'Gọi cho mẹ', '2026-12-28', '18:00'), V('q', 'Việc mai', '2026-12-29', '')] }, async (t) => {
    await mo(t);
    k('D1 dưới thẻ ngày có "Việc hôm nay" chỉ gồm việc của hôm nay', (await t.locator('#viecNay').innerText()).includes('Gọi cho mẹ') && !(await t.locator('#viecNay').innerText()).includes('Việc mai'));
    await t.locator('#calHero').click(); await B(t).waitFor();
    const chu = await B(t).innerText();
    k('D2 chạm thẻ ngày → ra lịch ngay (có ngày âm), con lăn để sẵn giờ tròn kế tiếp 15:00, nút mời gõ tên', /Tháng 12 · 2026/.test(chu) && /Ngày 20 tháng 11 âm/.test(chu) && (await t.locator('.bx-cot').evaluateAll((a) => a.map((e) => e.getAttribute('aria-valuetext')).join(':'))) === '15:00' && (await nut(t).innerText()) === 'Gõ tên việc cần nhắc');
    await nut(t).click();
    k('D2 bấm nút khi chưa có tên → không lưu, con trỏ vào ô tên', (await luu(t)).viec.length === 2 && (await ten(t).evaluate((e) => e === document.activeElement)));
    await ngay(t, 31).click(); await ten(t).fill('họp 9h');
    k('D3 đã chọn 31/12 rồi gõ "họp 9h" → vẫn là 31/12, 09:00', (await nut(t).innerText()) === 'Nhắc tôi · Thứ Năm 31/12, 09:00', await nut(t).innerText());
    await ten(t).fill('họp 9h tối mai');
    k('D3 gõ thêm "tối mai" → điều vừa gõ thắng: Ngày mai, 21:00', (await nut(t).innerText()) === 'Nhắc tôi · Ngày mai, 21:00', await nut(t).innerText());
    await ngay(t, 30).click();
    k('D3 chạm lịch sau khi gõ → ngày chạm thắng', (await nut(t).innerText()) === 'Nhắc tôi · Thứ Tư 30/12, 21:00', await nut(t).innerText());
    await nut(t).click(); await B(t).waitFor({ state: 'detached' });
    const v = (await luu(t)).viec.find((x) => x.tieu === 'Họp');
    k('D4 lưu đúng tên đã bỏ chữ ngày giờ, đúng ngày, giờ, nhắc đúng giờ; bảng đóng', !!v && v.ngay === '2026-12-30' && v.gio === '21:00' && v.nhac === 1260, J(v));
    k('D4 trang không lỗi', t.loi.length === 0, t.loi.join());
  });
  await ca('gio', {}, async (t) => {
    await mo(t); await t.locator('#calHero').click(); await ten(t).fill('Tắt bếp');
    await B(t).getByRole('button', { name: 'Gõ giờ' }).click(); const o = t.locator('.nv-go');
    await o.fill('1437'); k('E1 gõ 1437 → 14:37 (từng phút, không làm tròn)', (await nut(t).innerText()) === 'Nhắc tôi · Hôm nay, 14:37');
    await o.fill('2575'); const s = await nut(t).innerText(); await nut(t).click(); k('E1 gõ sai → nút báo, không lưu', s === 'Giờ chưa đúng, ví dụ 18:30' && (await luu(t)).viec.length === 0, s);
    await o.fill('1200'); const q = await nut(t).innerText(); await nut(t).click(); k('E2 giờ đã qua của hôm nay → nút báo, không lưu', q === 'Giờ này đã qua, bạn chọn giờ khác' && (await luu(t)).viec.length === 0, q);
    await o.fill('1512'); await B(t).getByRole('button', { name: 'Lăn giờ' }).click(); await t.locator('.bx-cot').first().waitFor();
    k('E3 về con lăn → đứng đúng 15:12', (await t.locator('.bx-cot').evaluateAll((a) => a.map((e) => e.children[Math.round(e.scrollTop / 36)].textContent).join(':'))) === '15:12');
    await t.locator('.bx-cot .on').first().click(); k('E3 chạm số đang chọn cũng mở ô gõ', (await o.count()) === 1);
    await B(t).getByRole('button', { name: 'Cả ngày', exact: true }).click(); await t.locator('.bn-hang .filter-pill').nth(1).click(); await t.locator('.bn-khung .filter-pill', { hasText: 'Không nhắc' }).click();
    k('E4 cả ngày + không nhắc vẫn ghi được cho hôm nay ("Lưu · Hôm nay, cả ngày")', (await nut(t).innerText()) === 'Lưu · Hôm nay, cả ngày');
    await nut(t).click(); await B(t).waitFor({ state: 'detached' }); const v = (await luu(t)).viec[0]; k('E4 lưu gio rỗng, nhac null', v && v.gio === '' && v.nhac === null, J(v));
  });
  await ca('lap va sua', { viec: [V('c', 'Giỗ ông', '2027-01-08', '')] }, async (t) => {
    await mo(t); await t.locator('#timViec').fill('gio ong'); await t.locator('#timKetQua .tl-row').click(); await B(t).waitFor();
    k('F1 mở việc cũ cả ngày không nhắc: giữ nguyên (không tự thêm giờ / chuông), lịch lật tới tháng 1', /Sửa việc nhắc/.test(await B(t).innerText()) && /Tháng 1 · 2027/.test(await B(t).innerText()) && (await nut(t).innerText()) === 'Lưu · Thứ Sáu 8/1/2027, cả ngày' && /Không nhắc/.test(await t.locator('.bn-hang').innerText()), await nut(t).innerText());
    await t.locator('.bn-hang .filter-pill').first().click(); await t.locator('.bn-khung .filter-pill', { hasText: 'Hằng năm (ngày âm)' }).click(); await nut(t).click(); await B(t).waitFor({ state: 'detached' });
    k('F2 đổi sang hằng năm theo ngày âm → lưu', (await luu(t)).viec[0].lap.k === 'namam' && (await luu(t)).viec[0].gio === '');
  });
  // Việc đã lưu từ trước (mọi dạng): mở ra bấm Lưu mà không đổi gì → dữ liệu y nguyên
  const L = (k0, n = 1, den = '') => ({ k: k0, n, den });
  const CU = [
    V('c1', 'Cả ngày', '2026-12-28', ''), V('c2', 'Quá hạn có nhắc', '2026-12-28', '09:00'), { ...V('c3', 'Nhắc trước 3 ngày', '2026-12-28', ''), nhac: -3840 }, { ...V('c4', 'Trước 15 phút', '2026-12-28', '10:07'), nhac: 592 },
    V('c5', 'Mỗi 2 tuần đến ngày', '2026-12-14', '08:00', { lap: L('tuan', 2, '2027-06-01'), lanXong: ['2026-12-14'] }), V('c6', 'Sau khi xong', '2026-12-28', '', { lap: L('sau', 30), lanXong: [] }),
    V('c7', 'Hằng ngày có mốc', '2026-12-01', '07:00', { lap: L('ngay'), lanXong: ['2026-12-27'], moc: '2026-12-20' }), V('c8', 'Có tiếng riêng', '2026-12-28', '20:00', { tieng: { id: 't1', ten: 'Mẹ gọi' } }), V('c9', '8 giờ tối mai gọi mẹ', '2026-12-28', ''),
  ];
  await ca('viec cu', { viec: CU }, async (t) => {
    await mo(t); const truoc = await t.evaluate(() => JSON.parse(localStorage.getItem('kh_kehoach')).viec), hong1 = [];
    for (const v of CU) {
      await t.locator('#viecNay .ti', { hasText: v.tieu }).first().click(); await B(t).waitFor(); await nut(t).click(); await B(t).waitFor({ state: 'detached', timeout: 2000 }).catch(() => {});
      const s = (await luu(t)).viec.find((x) => x.id === v.id); if (J(Object.entries(s).sort()) !== J(Object.entries(truoc.find((x) => x.id === v.id)).sort())) hong1.push(`${v.tieu}: ${J(s)}`);
      if (await B(t).count()) { hong1.push(`${v.tieu}: không lưu được`); await t.keyboard.press('Escape'); }
    }
    k(`F3 ${CU.length} việc dạng cũ mở ra bấm Lưu không đổi gì → y nguyên từng trường`, hong1.length === 0, hong1.join(' ; '));
  });
  await ca('khong phai', {}, async (t) => {
    await mo(t); await t.locator('#calHero').click(); await ten(t).fill('họp mai'); await B(t).getByRole('button', { name: 'Không phải' }).click();
    await ngay(t, 31).click(); await B(t).getByRole('button', { name: 'Gõ giờ' }).click(); await t.locator('.nv-go').fill('1015'); await ten(t).fill('họp mai 8h với khách');
    k('F4 đã bấm "Không phải" thì gõ tiếp vẫn giữ nguyên chữ, ngày, giờ tự chọn', (await nut(t).innerText()) === 'Nhắc tôi · Thứ Năm 31/12, 10:15' && (await B(t).locator('.bn-xem-ngay').count()) === 0, await nut(t).innerText());
    await ten(t).fill(''); await ten(t).fill('họp 19h'); await t.waitForTimeout(100);
    k('F4 xoá trắng ô rồi gõ câu mới → hiểu lại; ô Gõ giờ không còn số cũ', /19:00$/.test(await nut(t).innerText()) && (await t.locator('.nv-go').inputValue()) === '', await nut(t).innerText());
    await ten(t).fill('đóng tiền nhà ngày 5 hằng tháng');
    k('F5 việc lặp: nút ghi rõ bắt đầu từ ngày nào', (await nut(t).innerText()) === 'Nhắc tôi · Hằng tháng, từ 5/1/2027, 08:00', await nut(t).innerText());
    await ten(t).fill(''); await t.keyboard.press('Escape'); await t.locator('#calHero').click(); await ten(t).fill('Uống nước 8h sáng'); await ngay(t, 28).click(); await t.locator('.bn-hang .filter-pill').first().click(); await t.locator('.bn-khung .filter-pill', { hasText: 'Hằng ngày' }).click();
    const nl = await nut(t).innerText(); await nut(t).click(); await B(t).waitFor({ state: 'detached' });
    k('F5 chọn hôm nay + hằng ngày mà 08:00 đã qua → nút ghi "từ ngày mai" và lưu đúng 29/12', nl === 'Nhắc tôi · Hằng ngày, từ ngày mai, 08:00' && (await luu(t)).viec[0].ngay === '2026-12-29', nl + J((await luu(t)).viec[0]));
    await t.locator('#calHero').click();
    const c = await (async () => { await ten(t).fill('họp mai'); return B(t).getByRole('button', { name: 'Không phải' }).boundingBox(); })(); k('F5 nút "Không phải" đủ to để chạm (≥ 40 px)', c.height >= 40, J(c));
  });
  await ca('ca ngay hom nay', {}, async (t) => {
    await mo(t); await t.locator('#calHero').click(); await ten(t).fill('Dọn nhà'); await B(t).getByRole('button', { name: 'Cả ngày', exact: true }).click();
    k('F6 cả ngày hôm nay khi đã quá 08:00 → không nhắc, lưu được ngay', (await nut(t).innerText()) === 'Lưu · Hôm nay, cả ngày');
    await t.keyboard.press('Escape'); await t.locator('#calHero').click(); await ten(t).fill('Họp 9h sáng mai'); await t.locator('.bn-hang .filter-pill').nth(1).click(); await t.locator('.bn-khung .filter-pill', { hasText: 'Trước 1 ngày' }).click();
    k('F6 việc chưa tới mà lúc nhắc đã qua → báo đúng là lúc nhắc', (await nut(t).innerText()) === 'Lúc nhắc đã qua, bạn chọn lại chuông', await nut(t).innerText());
  });
  await ca('thuoc', {}, async (t) => {
    await t.goto(`${URL0}/kehoach/uongthuoc`); await t.locator('.today-btn').click(); await t.getByLabel('Tên thuốc').fill('Canxi'); await B(t).getByRole('button', { name: 'Gõ giờ' }).click(); await t.locator('.nv-go').fill('2575'); await B(t).getByRole('button', { name: 'Lưu và nhắc' }).click();
    const n0 = ((await luu(t)).thuoc || []).length; await t.locator('.nv-go').fill('2110'); await B(t).getByRole('button', { name: 'Lưu và nhắc' }).click(); await B(t).waitFor({ state: 'detached' });
    k('F7 Uống thuốc: giờ gõ sai thì không lưu; gõ 2110 → 21:10', n0 === 0 && J((await luu(t)).thuoc[0].gio) === '["21:10"]');
  });
  await ca('lan chuot', { cao: 640 }, async (t) => {
    await mo(t); await t.locator('#calHero').click(); await ten(t).fill('Họp'); const c0 = await nut(t).innerText(), b0 = await t.locator('.nv-lich').boundingBox();
    await t.mouse.move(b0.x + 150, b0.y + 100); for (let i = 0; i < 5; i++) { await t.mouse.wheel(0, 60); await t.waitForTimeout(30); }
    const z = await t.locator('.bx-cot').first().boundingBox(); await t.mouse.move(z.x + 20, z.y + 40); await t.mouse.wheel(0, 60); await t.waitForTimeout(150);
    k('F8 máy tính: đang lăn bảng mà chuột trôi qua con lăn → giờ không đổi', (await nut(t).innerText()) === c0, await nut(t).innerText());
  });
  await ca('toi gio', { viec: [V('a', 'Gọi cho mẹ', '2026-12-28', '14:12')] }, async (t) => {
    await mo(t); const dai = t.locator('.dai-nhac');
    await t.clock.runFor(130000); await dai.waitFor();
    k('G1 tới giờ khi đang mở App → thẻ có Xong · 10 phút nữa · 1 giờ nữa', /Gọi cho mẹ/.test(await dai.innerText()) && (await dai.locator('.dn-nut button').allInnerTexts()).join('|') === 'Xong|10 phút nữa|1 giờ nữa' && (await dai.locator('.dn-nut button').evaluateAll((a) => a.every((e) => e.scrollWidth <= e.clientWidth && e.offsetHeight <= 48 && e.offsetWidth > 90))));
    await dai.getByRole('button', { name: '10 phút nữa' }).click(); await t.clock.runFor(60000); const an = await dai.count();
    for (let i = 0; i < 10 && !(await dai.count()); i++) { await t.clock.runFor(60000); await t.waitForTimeout(30); }
    k('G2 "10 phút nữa" → thẻ biến mất rồi hiện lại', an === 0 && (await dai.count()) === 1 && /Gọi cho mẹ/.test(await dai.innerText()));
    await dai.getByRole('button', { name: 'Xong' }).click();
    k('G3 "Xong" ở lần nhắc lại → việc gốc được đánh dấu xong, thẻ đóng', (await luu(t)).viec[0].xong === true && (await dai.count()) === 0);
  });
  await ca('tick roi xong', { viec: [V('a', 'Gọi cho mẹ', '2026-12-28', '14:12')] }, async (t) => {
    await mo(t); await t.clock.runFor(130000); await t.locator('.dai-nhac').waitFor(); await t.locator('#viecNay .ck').first().click(); await t.locator('.dai-nhac').getByRole('button', { name: 'Xong' }).click();
    k('G4 đã tick ở danh sách rồi bấm "Xong" trên thẻ → vẫn xong (không đảo lại), thẻ đóng', (await luu(t)).viec[0].xong === true && (await t.locator('.dai-nhac').count()) === 0);
  });
  await ca('iphone co viec hang ngay', { ip: 'granted', viec: [V('n', 'Uống nước', '2026-12-01', '09:00', { lap: { k: 'ngay', n: 1, den: '' }, lanXong: [], moc: '2026-12-28' })] }, async (t) => {
    await mo(t); await t.locator('#calHero').click(); await ten(t).fill('Gọi mẹ 8 giờ tối'); await nut(t).click(); await t.waitForTimeout(500);
    k('H1 đã có sẵn việc hằng ngày (đủ 60 nhắc) vẫn hỏi quyền khi bấm "Nhắc tôi"', (await t.evaluate(() => window.__xin)) === 1);
  });
  await ca('iphone khong nhac', { ip: 'granted' }, async (t) => {
    await mo(t); await t.locator('#calHero').click(); await ten(t).fill('Dọn nhà'); await B(t).getByRole('button', { name: 'Cả ngày', exact: true }).click(); await nut(t).click(); await t.waitForTimeout(500);
    k('H3 việc không nhắc → không hỏi quyền', (await luu(t)).viec.length === 1 && (await t.evaluate(() => window.__xin)) === 0);
  });
  await ca('iphone cho phep', { ip: 'granted' }, async (t) => {
    await mo(t); await t.locator('#calHero').click(); await ten(t).fill('Gọi mẹ 8 giờ tối'); await nut(t).click(); await t.waitForTimeout(500);
    k('H1 App iPhone, lần đầu bấm "Nhắc tôi" → hộp hỏi của máy hiện ngay đúng một lần, không qua hộp của App; được phép thì đặt nhắc luôn', (await t.evaluate(() => window.__xin)) === 1 && (await B(t).count()) === 0 && (await t.evaluate(() => window.__dat.length)) === 1, J(await t.evaluate(() => [window.__xin, window.__dat.length])));
    k('H1 trong App iPhone không ghi "Nhắc hiện khi bạn đang mở App"', !(await t.locator('body').innerText()).includes('Nhắc hiện khi bạn đang mở App'));
  });
  await ca('iphone tu choi', { ip: 'denied' }, async (t) => {
    await mo(t); await t.locator('#calHero').click(); await ten(t).fill('Gọi mẹ 8 giờ tối'); await nut(t).click(); await t.locator('#iphoneNhacTuChoi').waitFor();
    k('H2 khách không cho phép → việc vẫn lưu, màn có dải nói rõ máy sẽ không báo', (await luu(t)).viec.length === 1 && /chưa cho phép thông báo/.test(await t.locator('#iphoneNhacTuChoi').innerText()));
  });
  for (const rong of [320, 360, 1180]) {
    await ca('rong ' + rong, { rong, cao: rong > 1000 ? 860 : 640, viec: [V('a', 'Việc tên rất dài để thử xuống dòng không vỡ khung hiển thị trên máy nhỏ', '2026-12-28', '18:00')] }, async (t) => {
      await mo(t); await t.locator('#calHero').click(); await ten(t).fill('8 giờ tối mai gọi mẹ nhớ mua hoa quả và bánh kẹo cho cả nhà'); await t.waitForTimeout(300);
      const d = await t.evaluate(() => { const p = document.querySelector('.bang-noi .panel'), n = document.querySelector('.nv-luu').getBoundingClientRect(); return { p: p.scrollWidth - p.clientWidth, t: document.documentElement.scrollWidth - innerWidth, thay: n.top > 0 && n.bottom <= innerHeight, o: Math.max(...[...document.querySelectorAll('.nv-lich .cd')].map((e) => e.scrollWidth - e.clientWidth)) }; });
      k(`I1 ${rong}px: bảng không tràn ngang, nút lưu luôn thấy`, d.p <= 1 && d.t <= 1 && d.o <= 1 && d.thay, J(d));
    });
  }
  await trinh.close();
}
