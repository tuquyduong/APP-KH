#!/usr/bin/env node
// THỬ KH-DIP-4 — bảng điều khiển Áo App (/admin/ao): chủ quán tự đặt ngày, ưu tiên, lời chúc, màu, chuyển động, mẫu hình, làm áo mới từ 3 ảnh; băng rôn trên màn mở.
// Phần 1 (luôn chạy): hàm thuần. Phần 2: trang thật + App khách thật trong Chromium với kho nội dung giả. Chạy: node cong_cu/thu_KHDIP4.js → "n đạt · m hỏng". LUU_ANH=<thư mục> để chụp.
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 500) : ''}`); } };
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const J = JSON.stringify;
const HOM = '2026-12-28';

async function chay() {
  if (!fs.existsSync(path.join(GOC, 'src/aoApp.js'))) { k('có src/aoApp.js (lõi bảng Áo App)', false); return; }
  const A = await nap('src/aoApp.js'), D = await nap('src/dipLe.js'), { DANH_MUC } = await nap('src/noiDung/nd/index.js'), { hopLe } = await nap('src/noiDung/nd.js'), { qa, TAT_CA_CHU } = await nap('src/noiDung/aoApp.js');
  const MUC = new Map(DANH_MUC.map((m) => [m.khoa, m]));
  const may = (gt = {}) => (x) => (x in gt ? gt[x] : MUC.get(x) && MUC.get(x).macDinh);
  /** Bộ giá trị ghi được: kiểm từng khoá đúng luật danh mục như cửa kho thật. */
  const kho = (dau = {}) => { const v = { ...dau }, g = may(v); return { v, g, hong: [], ghi(ds) { for (const [x, y] of ds) { if (!MUC.has(x) || !hopLe(MUC.get(x), y)) this.hong.push(`${x}=${J(y)}`); v[x] = y; } }, ao(id) { return A.dsAo(g).find((x) => x.id === id); } }; };
  const ten = (g, hom) => { const x = A.aoHomNay(g, hom); return x ? x.id : ''; };
  const san = D.DIP_SAN.map((x) => x.ma), nam = Array.from({ length: 400 }, (_, i) => D.congNgay('2026-12-01', i));

  console.log('Phần 1 — A. Mọi áo hiện trên bảng, chưa đổi gì thì App mặc y như cũ');
  const goc = A.dsAo(may());
  k('A1 bảng có đủ áo của danh mục: Tết Dương, Tết Nguyên đán và mọi dịp có sẵn, mỗi áo một mã', goc.length === san.length + 2 && new Set(goc.map((x) => x.id)).size === goc.length);
  k('A2 tám hình theo đúng thứ tự đã duyệt; dịp có sẵn nào cũng đủ tám hình', J(A.KHOA_ANH) === J(['anhMo', 'anhNgang', 'anhLon', 'anhKhach', 'anhGoc', 'anhThe', 'anhNha', 'anhKhac']) && goc.filter((x) => x.kieu === 'san').every((x) => A.KHOA_ANH.every((t) => x.mau[0].a[t])));
  const MOC = { '2026-12-29': '', '2026-12-30': 'duongLich', '2027-01-02': 'duongLich', '2027-01-03': '', '2027-01-29': 'ongTao', '2027-01-31': 'tet', '2027-02-14': 'valentine', '2027-02-15': 'tet', '2027-03-03': '', '2027-03-08': 'phuNu83', '2027-05-07': '', '2027-05-08': 'ngayMe', '2027-05-09': 'ngayMe', '2027-06-01': 'thieuNhi', '2027-07-07': '', '2027-09-02': 'quocKhanh', '2027-09-15': 'trungThu', '2027-12-22': 'quanDoi', '2027-12-25': 'noel', '2027-12-26': '', '2027-12-30': 'duongLich', '2028-12-31': 'duongLich' };
  const sai = Object.entries(MOC).filter(([h, m]) => ten(may(), h) !== m).map(([h, m]) => `${h}: ${ten(may(), h)} ≠ ${m}`);
  k('A3 chưa đổi gì: đúng lịch đã duyệt (22 ngày mốc ghi tay), ngày thường không áo', !sai.length, sai.join(' · '));
  k('A4 phần đặt lại của mọi dịp mặc định trống', [...san, 'duongLich'].every((m) => J(MUC.get(`dip.${m}.dat`).macDinh) === '[]') && MUC.get('dip.macNgay').macDinh === '');

  console.log('B. Đổi trên bảng → khoá đúng luật kho, App mặc đúng');
  let s = kho();
  s.ghi(A.ghiDat(s.g, s.ao('noel'), { tu: '2027-12-20', den: '2027-12-26' }));
  k('B1 đổi ngày Noel 20/12 → 26/12: hai đầu mặc, ngoài khoảng không; lặp hằng năm', ['2027-12-20', '2027-12-26', '2028-12-20'].every((h) => ten(s.g, h) === 'noel' || ten(s.g, h) === 'quanDoi' || h.slice(5) === '12-22') && ten(s.g, '2027-12-27') !== 'noel' && ten(s.g, '2027-12-19') !== 'noel', nam.filter((h) => ten(s.g, h) === 'noel').join());
  k('B2 đổi một thứ không làm mất thứ đã đổi trước', (() => { s.ghi(A.ghiDat(s.g, s.ao('noel'), { cd: 'dung' })); s.ghi(A.ghiDat(s.g, s.ao('noel'), { mau: 'lam' })); s.ghi(A.ghiDat(s.g, s.ao('noel'), { bangRon: 'do' })); const d = s.ao('noel').d; return d.tu === '2027-12-20' && d.cd === 'dung' && d.mau === 'lam' && d.bangRon === 'do'; })(), J(s.v));
  const trungN = (g, id) => { const ds = A.dsAo(g), ao = ds.find((x) => x.id === id); return A.trungNgay(ao, ds, A.lanCua(ao, HOM)).map((x) => x.id); };
  s = kho();
  s.ghi(A.ghiDat(s.g, s.ao('noel'), { tu: '2027-01-05', den: '2027-01-20', lap: '1' })); s.ghi(A.ghiDat(s.g, s.ao('trungThu'), { tu: '2027-01-08', den: '2027-01-10', lap: '1' }));
  k('B3 báo trùng cả hai chiều', trungN(s.g, 'noel').includes('trungThu') && trungN(s.g, 'trungThu').includes('noel'));
  const nguoc = kho(); nguoc.ghi(A.ghiDat(nguoc.g, nguoc.ao('trungThu'), { tu: '2027-01-05', den: '2027-01-20', lap: '1' })); nguoc.ghi(A.ghiDat(nguoc.g, nguoc.ao('noel'), { tu: '2027-01-08', den: '2027-01-10', lap: '1' }));
  k('B4 trùng ngày: áo ít ngày hơn thắng, dù đứng trước hay sau trong danh sách', ten(s.g, '2027-01-09') === 'trungThu' && ten(s.g, '2027-01-07') === 'noel' && ten(nguoc.g, '2027-01-09') === 'noel' && ten(nguoc.g, '2027-01-07') === 'trungThu', ten(nguoc.g, '2027-01-09'));
  s.ghi(A.ghiDat(s.g, s.ao('noel'), { uu: '1' }));
  k('B5 "Ưu tiên áo này" thắng áo ít ngày hơn; bỏ ưu tiên thì về như cũ', ten(s.g, '2027-01-09') === 'noel' && (() => { s.ghi(A.ghiDat(s.g, s.ao('noel'), { uu: '' })); return ten(s.g, '2027-01-09') === 'trungThu'; })());
  s.ghi(A.ghiBat(s.g, s.ao('trungThu'), false));
  k('B6 gạt tắt → không mặc; bật lại → mặc', ten(s.g, '2027-01-09') === 'noel' && (() => { s.ghi(A.ghiBat(s.g, s.ao('trungThu'), true)); return ten(s.g, '2027-01-09') === 'trungThu'; })());
  s.ghi(A.ghiDat(s.g, s.ao('noel'), { uu: '1' })); s.ghi(A.ghiMacNgay(s.g, s.ao('valentine')));
  k('B7 "Mặc ngay" thắng mọi áo, kể cả áo ưu tiên, mọi ngày; mỗi lúc chỉ một áo bị giữ', nam.every((h) => ten(s.g, h) === 'valentine') && (() => { s.ghi(A.ghiMacNgay(s.g, s.ao('tet'))); return A.dsAo(s.g).filter((x) => x.d.che === 'bat').length === 1 && ten(s.g, '2027-06-20') === 'tet'; })());
  s.ghi(A.ghiMacNgay(s.g, null));
  k('B8 "Về mặc theo lịch" trả đúng lịch', ten(s.g, '2027-01-09') === 'noel' && !A.aoMacNgay(s.g));
  s = kho(); s.ghi(A.ghiMacNgay(s.g, s.ao('noel'))); s.ghi(A.ghiBat(s.g, s.ao('noel'), false));
  k('B9 tắt đúng áo đang giữ → thôi giữ, không mặc tiếp', !A.aoMacNgay(s.g) && ten(s.g, '2027-06-20') !== 'noel');
  const cn = goc.find((x) => x.d.lap === 'cn'), g0 = A.lanCua(cn, HOM);
  s = kho(); s.ghi(A.ghiDat(s.g, s.ao(cn.id), { truoc: '3' }));
  k('B10 dịp App tự tính ngày: đổi "mặc sớm" thì ngày đầu lùi đúng, ngày cuối giữ', A.lanCua(s.ao(cn.id), HOM).den === g0.den && D.cachNgayDip(A.lanCua(s.ao(cn.id), HOM).tu, g0.den) === 3 + (g0.so - 1 - D.cachNgayDip(g0.tu, g0.den)), J([g0, A.lanCua(s.ao(cn.id), HOM)]));

  s = kho(); s.ghi(A.ghiDat(s.g, s.ao('valentine'), { tu: '2027-03-01' })); const d1 = { ...s.ao('valentine').d }; s.ghi(A.ghiDat(s.g, s.ao('valentine'), { den: '2027-03-08' })); const d2 = { ...s.ao('valentine').d };
  k('B11 dời dịp có sẵn sang ngày muộn hơn, đổi từng ô một: ngày vừa gõ giữ nguyên, đầu kia dời theo cùng số ngày', d1.tu === '2027-03-01' && d1.den === '2027-03-02' && d2.tu === '2027-03-01' && d2.den === '2027-03-08' && ten(s.g, '2027-02-14') !== 'valentine', J([d1.tu, d1.den, d2.tu, d2.den]));
  s.ghi(A.ghiDat(s.g, s.ao('valentine'), { den: '2027-02-10' }));
  k('B12 kéo ngày cuối về trước ngày đầu: ngày đầu lùi theo', s.ao('valentine').d.den === '2027-02-10' && s.ao('valentine').d.tu === '2027-02-03', J(s.ao('valentine').d));
  k('B13 khoảng ngược trong kho (sửa tay) thì App bỏ qua, giữ ngày gốc', (() => { const g = may({ 'dip.valentine.dat': [{ tu: '2027-03-09', den: '2027-03-01', lap: 'd' }] }); return ten(g, '2027-02-14') === 'valentine' && ten(g, '2027-03-05') !== 'valentine'; })());
  const lm = (d, h = HOM) => J(D.lanMac(d, h));
  k('B14 lần mặc tới: áo một lần còn hơn một năm vẫn đếm đúng; đang mặc dài ngày thì đúng ngày bắt đầu; đã qua thì trống', lm({ lap: '1', tu: '2028-03-01', den: '2028-03-07' }) === J({ tu: '2028-03-01', den: '2028-03-07', so: 7, con: 429 }) && lm({ lap: '1', tu: '2026-10-01', den: '2028-06-30' }).includes('"tu":"2026-10-01"') && lm({ lap: 'd', tu: '2026-10-01', den: '2027-01-15' }).includes('"tu":"2026-10-01"') && lm({ lap: '1', tu: '2026-01-01', den: '2026-12-27' }) === 'null' && lm({ lap: '1', tu: '2026-12-28', den: '2026-12-28' }) === J({ tu: HOM, den: HOM, so: 1, con: 0 }), lm({ lap: '1', tu: '2028-03-01', den: '2028-03-07' }));
  s = kho(); s.ghi(A.ghiBat(s.g, s.ao('sale'), true)); s.ghi(A.ghiThemAo(s.g, { ten: 'Tuần lễ trà', tu: '2027-03-01', den: '2027-03-07', anhMo: '/anh/dip/noel_mo.webp' }));
  k('B15 báo trùng cả với dịp lặp nhiều lần trong năm: áo 01 → 07/03 trùng ngày sale 3/3', trungN(s.g, 'r0').includes('sale'), trungN(s.g, 'r0').join());
  s.ghi(A.ghiDat(s.g, s.ao('sale'), { truoc: '2' }));
  k('B16 ngày sale mặc sớm 2 ngày: 02/04 mặc, 01/04 chưa', ten(s.g, '2027-04-02') === 'sale' && ten(s.g, '2027-04-01') !== 'sale');

  console.log('C. Mẫu hình, áo mới, nhân bản, xoá');
  s = kho(); s.ghi(A.ghiThemMau(s.g, s.ao('noel'), 'Mẫu 2'));
  k('C1 thêm mẫu trống: áo đang chọn mẫu 2, App khách vẫn mặc hình gốc vì mẫu 2 chưa có ảnh', s.ao('noel').hinh === 1 && !A.mauCua(s.ao('noel')).a.anhMo && /ghepDat|anhMo/.test(doc('src/components/DipLe.jsx')));
  s.ghi(A.ghiAnh(s.g, s.ao('noel'), { anhMo: '/anh/dip/noel_mo.webp', anhGoc: '/anh/dip/bang_ron_do.webp' }, 'toi'));
  k('C2 ảnh tải lên vào đúng mẫu 2, mẫu gốc nguyên vẹn, nhớ nền tối', A.mauCua(s.ao('noel')).a.anhGoc === '/anh/dip/bang_ron_do.webp' && A.mauCua(s.ao('noel')).toi && s.ao('noel').mau[0].a.anhMo === goc.find((x) => x.id === 'noel').mau[0].a.anhMo);
  s.ghi(A.ghiChonMau(s.g, s.ao('noel'), 0)); const ve = s.ao('noel').hinh;
  s.ghi(A.ghiChonMau(s.g, s.ao('noel'), 1)); s.ghi(A.ghiXoaMau(s.g, s.ao('noel')));
  k('C3 đổi qua lại hai mẫu được; xoá mẫu 2 → về mẫu gốc', ve === 0 && s.ao('noel').mau.length === 1 && s.ao('noel').hinh === 0);
  s.ghi(A.ghiThemAo(s.g, { ten: 'Sinh nhật quán', tu: '2027-03-01', den: '2027-03-07', anhMo: '/anh/dip/noel_mo.webp', chuc: 'Mừng sinh nhật quán' })); s.ghi(A.ghiThemAo(s.g, { ten: 'Khách quen', tu: '2027-03-10', den: '2027-03-10', anhMo: '/anh/dip/noel_mo.webp' }));
  k('C4 áo mới lên lịch đúng ngày', ten(s.g, '2027-03-05') === 'r0' && ten(s.g, '2027-03-10') === 'r1' && ten(s.g, '2027-03-08') !== 'r0');
  s.ghi(A.ghiXoaAo(s.g, s.ao('r0')));
  k('C5 xoá áo này không đụng áo kia', A.dsAo(s.g).filter((x) => x.kieu === 'rieng').map((x) => x.ten).join() === 'Khách quen');
  for (const x of goc) s.ghi(A.ghiNhanBan(s.g, x, `${x.ten} (bản sao)`.slice(0, 40)));
  k('C6 nhân bản được MỌI áo, không giá trị nào sai luật kho; mọi bản sao có ảnh màn mở', !s.hong.length && A.dsAo(s.g).filter((x) => x.kieu === 'rieng').length === goc.length + 1 && A.dsAo(s.g).every((x) => x.mau[0].a.anhMo), s.hong[0]);
  k('C10 nhân bản hai lần: tên khác nhau, không dòng nào bị kho từ chối', (() => { const q = kho(); for (let i = 0; i < 3; i++) q.ghi(A.ghiNhanBan(q.g, q.ao('noel'), A.tenMoi('Noel (bản sao)', A.dsAo(q.g)))); return !q.hong.length && new Set(A.dsAo(q.g).map((x) => x.ten)).size === goc.length + 3; })());
  k('C11 áo quán thêm từ trước (chưa có chuyển động) chọn băng rôn → sang bố cục mới, App mới vẽ được băng', (() => { const q = kho({ 'dip.ds': [{ ten: 'Cũ', tu: '2027-03-01', den: '2027-03-02', lap: '1', che: 'lich', xen: 'ngan', chuc: 'Chào', nho: '', mau: 'do', nen: 'toi', anhMo: '/anh/dip/noel_mo.webp', anhGoc: '', anhThe: '', anhRoi: '' }] }); q.ghi(A.ghiDat(q.g, q.ao('r0'), { bangRon: 'do' })); return !q.hong.length && !!q.ao('r0').d.cd && q.ao('r0').d.bangRon === 'do'; })());
  k('C13 xem chạy thật mặc đúng áo đang xem, dù áo đang tắt và ngoài ngày', ['noel', 'sale', 'tet', 'duongLich'].every((id) => { const q = kho(); q.ghi(A.ghiBat(q.g, q.ao(id), false)); const v = A.giaTriXem(q.g, q.ao(id), [...MUC.keys()].filter((x) => /^(hien\.)?dip\./.test(x))); return ten(may(v), '2027-06-20') === id && v[`hien.dip.${id}`] === true; }));
  k('C12 thay ảnh tối cho Hồ Gươm → nhớ nền tối (chữ vàng)', (() => { const q = kho(); q.ghi(A.ghiAnh(q.g, q.ao('duongLich'), { anhMo: '/anh/dip/noel_mo.webp' }, 'toi')); return q.ao('duongLich').hinh === 1 && A.mauCua(q.ao('duongLich')).toi; })());
  const s2 = kho(); s2.ghi(A.ghiNhanBan(s2.g, s2.ao('noel'), 'Noel (bản sao)')); const nb = s2.ao('r0');
  k('C7 bản sao Noel: đúng luật kho, đủ tám hình, đang bật nhưng chưa có ngày nên chưa mặc ngày nào', !s2.hong.length && A.KHOA_ANH.every((t) => nb.mau[0].a[t]) && !nb.d.tu && nam.every((h) => ten(s2.g, h) !== 'r0'), s2.hong[0]);
  k('C8 lời chúc: dịp có sẵn ghi vào mục có từ trước, Tết ghi dòng chào', A.ghiChu(s.g, s.ao('noel'), 'chuc', 'x')[0][0] === 'dip.noel.chuc' && A.ghiChu(s.g, s.ao('tet'), 'nho', 'x')[0][0] === 'dip.tet.chao' && [...goc].every((x) => [...A.ghiChu(s.g, x, 'chuc', ''), ...A.ghiChu(s.g, x, 'nho', '')].every(([m]) => MUC.has(m))));
  k('C9 mọi hình đổi được đều có mục trong danh mục', goc.every((x) => x.mau.every((_, i) => A.KHOA_ANH.every((t) => { const m = A.khoaHinh({ ...x, hinh: i }, t); return !m || MUC.has(m); }))));

  console.log('D. Chữ, băng rôn');
  const tep = ['src/pages/QuanTriAo.jsx', 'src/components/AoSua.jsx', 'src/components/AoXem.jsx', 'src/components/AoHinh.jsx', 'src/components/AoMoi.jsx'], ma = tep.map(doc).join('\n');
  const dung = [...ma.matchAll(/qa(?:Ds)?\('([^']+)'/g)].map((m) => m[1]);
  k('D1 mọi chữ trang gọi tới đều có', dung.length > 80 && dung.every((x) => x in TAT_CA_CHU), dung.filter((x) => !(x in TAT_CA_CHU)).join());
  k('D2 chữ ghép theo mã cũng đủ: màu, chuyển động, băng rôn, lặp, tám hình, ba bước', [...D.MAU_AO.map((x) => `mau.${x}`), ...D.CD_DIP.map((x) => `cd.${x}`), ...D.BANG_RON.map((x) => `br.${x}`), ...D.LAP_DIP.map((x) => `lap.${x}`), ...A.KHOA_ANH.flatMap((x) => [`h.${x}`, `co.${x}`]), 'yc.to', 'co.to', ...['dat', 'du4', 'thieu4', 'mo', 'trong', 'tiLe', 'nho', 'roi'].map((x) => `anh.${x}`)].every((x) => x in TAT_CA_CHU));
  k('D3 chữ chỗ điền được thay đúng, khoá lạ báo lỗi', qa('con.ngay', { so: 5 }) === 'còn 5 ngày' && (() => { try { qa('khong-co'); return false; } catch { return true; } })());
  k('D4 dịp tự thêm có đủ trường cho tám hình, chuyển động, băng rôn, ưu tiên', ['anhMo', 'anhNgang', 'anhLon', 'anhKhach', 'anhGoc', 'anhThe', 'anhNha', 'anhRoi', 'cd', 'bangRon', 'uu'].every((x) => MUC.get('dip.ds').truong[x]));
  k('D5 trang nối vào /admin thật: tuyến /admin/ao và ô vào ở đầu trang quản trị (App KH nối 28.12.2026)', /trang: 'quantriao', mau: '\/admin\/ao', tab: null, quanTri: true/.test(doc('src/duongDan.js')) && /co && trang === 'quantriao'\) return <QuanTriAo \/>/.test(doc('src/pages/QuanTri.jsx')) && doc('src/pages/QuanTri.jsx').includes('<LoiVaoAo />'));

  if (process.env.KHONG_TRINH_DUYET === '1') { console.log('  – BỎ QUA phần trình duyệt (KHONG_TRINH_DUYET=1)'); return; }
  let pw; try { pw = require('playwright'); } catch { console.log('  – BỎ QUA phần trình duyệt (không có Playwright)'); return; }
  await trinhDuyet(pw);
}

/** Kho nội dung giả theo hợp đồng /api/nd v2 (rút gọn từ thu_KHHEN1.js), có nhận ảnh. */
function khoGia() {
  const K = { ban: { so_ban: 4, gia_tri: {} }, nhap: {}, anh: new Map(), goi: [], hong: () => false, dem: 0 };
  const ok = (o) => ({ st: 200, o: { success: true, ...o } });
  K.tra = (pt, d, than) => {
    if (pt !== 'GET') K.goi.push(`${pt} ${d}`);
    if (K.hong(pt, d)) return { st: 500, o: { error: 'Máy chủ bận', code: 'LOI_MAY_CHU' } };
    if (d === '/ban-dang-chay') return ok(K.ban);
    if (d === '/nhap' && pt === 'GET') return ok({ so_ban: K.ban.so_ban, nhap: Object.values(K.nhap) });
    if (d === '/nhap') { K.nhap[than.khoa] = { khoa: than.khoa, gia_tri: than.gia_tri, nguoi: 'chuquan', luc: `${HOM}T10:00:${String(++K.dem % 60).padStart(2, '0')}` }; return ok({ khoa: than.khoa }); }
    if (d.startsWith('/nhap/')) { const x = decodeURIComponent(d.slice(6)); if (!K.nhap[x]) return { st: 404, o: { error: 'x', code: 'KHONG_TIM_THAY' } }; delete K.nhap[x]; return ok({ khoa: x }); }
    if (d === '/hen') return ok({ data: K.hen || [] });
    if (d.startsWith('/hen/')) { K.hen = []; return ok({}); }
    if (d === '/cap-nhat') { K.ban = { so_ban: K.ban.so_ban + 1, gia_tri: { ...K.ban.gia_tri, ...Object.fromEntries(Object.values(K.nhap).map((x) => [x.khoa, x.gia_tri])) } }; K.nhap = {}; return ok({ so_ban: K.ban.so_ban }); }
    return { st: 404, o: { error: 'x', code: 'KHONG_TIM_THAY' } };
  };
  return K;
}

async function trinhDuyet(pw) {
  console.log('Phần 2 — trang thật trong Chromium');
  const crypto = require('crypto');
  const vao = "import './main.jsx'; import { createRoot } from 'react-dom/client'; import { createElement as e } from 'react'; import QuanTriAo, { LoiVaoAo } from './pages/QuanTriAo.jsx'; const o = (C) => { const d = document.createElement('div'); document.body.append(d); createRoot(d).render(e(C)); }; if (window.__ao) { document.getElementById('root').style.display = 'none'; o(window.__ao === 'vao' ? LoiVaoAo : QuanTriAo); }";
  const kq = (await require('esbuild').build({ stdin: { contents: vao, resolveDir: path.join(GOC, 'src'), loader: 'jsx' }, bundle: true, write: false, outdir: path.join(GOC, '.nhap_thu'), format: 'iife', jsx: 'automatic', logLevel: 'silent', external: ['/anh/*', '/fonts/*'], loader: { '.svg': 'dataurl', '.webp': 'dataurl', '.png': 'dataurl', '.woff2': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' } })).outputFiles;
  const app = kq.find((f) => f.path.endsWith('.js')).text, css = kq.find((f) => f.path.endsWith('.css')).text;
  const LOAI = { svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2' };
  const HTML = doc('index.html').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>').replace('</head>', `<style>${css}</style></head>`);
  const b = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const mo = async (K, { rong = 390, cao = 844, ao = 1, hom = HOM, quyen = ['nd_xem', 'nd_sua', 'nd_cap_nhat'], duong = '/admin', manDau = false, ve = ao } = {}) => {
    const ctx = await b.newContext({ viewport: { width: rong, height: cao }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(({ q, ao, ve, manDau, gio }) => {
      window.__ao = window.parent === window ? ao : 0; if (ve) sessionStorage.setItem('nd_ve', JSON.stringify({ ve: 'v', het_han: '2099-01-01T00:00:00', quyen: q, nguoi: { ten_dang_nhap: 'chuquan', ten_hien: 'Chủ quán' } })); if (!manDau && window.parent === window) sessionStorage.setItem('kh_da_xem_man_dau', '1');
      const D = Date, lech = D.parse(gio) - D.now(); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + lech); } static now() { return D.now() + lech; } };
    }, { q: quyen, ao, ve, manDau, gio: `${hom}T09:00:00+07:00` });
    await ctx.route('http://kh.test/**', (r) => {
      const q = r.request(), u = new URL(q.url()), p = u.pathname, pt = q.method(), j = (o, status = 200) => r.fulfill({ status, contentType: 'application/json', body: J(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: app });
      if (p === '/api/nd/anh' && pt === 'POST') { K.goi.push('POST /anh'); const than = q.postDataBuffer(), m = crypto.createHash('sha256').update(than).digest('hex'); let i = than.indexOf('\r\n\r\n'); const la = /multipart/.test(q.headers()['content-type'] || ''); const cuoi = than.lastIndexOf('\r\n--'); K.anh.set(m, { du: la ? than.subarray(i + 4, cuoi) : than, loai: la ? (/Content-Type: (\S+)/i.exec(than.subarray(0, i).toString()) || [])[1] : q.headers()['content-type'] }); return j({ success: true, ma: m, url: `/api/nd/anh/${m}` }); }
      if (p.startsWith('/api/nd/anh/')) { const a = K.anh.get(p.split('/').pop()); return a ? r.fulfill({ contentType: a.loai, body: a.du }) : j({}, 404); }
      if (p.startsWith('/api/nd/')) { const x = K.tra(pt, p.slice(7), pt === 'GET' || pt === 'DELETE' ? null : q.postDataJSON()); return j(x.o, x.st); }
      if (p === '/api/kh/gio-hoat-dong') return j({ success: true, bay_gio: `${hom}T09:00:00`, dang_mo: true, nhan_don: true, hom_nay: { mo: '08:00', dong: '22:00' }, mo_lai_luc: null, thong_bao: '', lich_tuan: [], ngay_nghi: [] });
      if (p.startsWith('/api/kh/voucher')) return j({ ma_khach_moi: [], data: [] });
      if (p.startsWith('/api/kh')) return j({ success: true, data: [], tong: 0 });
      const t = path.join(GOC, 'public', p), d = p.split('.').pop();
      if (LOAI[d] && fs.existsSync(t)) return r.fulfill({ contentType: LOAI[d], body: fs.readFileSync(t) });
      return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: HTML });
    });
    const t = await ctx.newPage(); t.loi = []; t.on('pageerror', (e) => t.loi.push(e.message)); t.setDefaultTimeout(6000);
    await t.goto('http://kh.test' + duong);
    if (ao === 1) await t.locator('#ao-ds').waitFor();
    return t;
  };
  const doi = async (t, f) => { for (let i = 0; i < 80; i++) { if (await f()) return true; await t.waitForTimeout(50); } return false; };
  const anh = async (t, ten) => { if (process.env.LUU_ANH) { await t.waitForTimeout(250); await t.screenshot({ path: path.join(process.env.LUU_ANH, `${ten}.png`) }); } };
  const tran = (t) => t.evaluate(() => { const g = document.querySelector('.aq'), w = innerWidth; return g.scrollWidth > w + 1 ? [...g.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().right > w + 1 && !e.closest('.aq-hinhs,.aq-bay')).slice(0, 3).map((e) => e.className || e.tagName).join() || 'rộng' : ''; });
  const nut = (t, chu) => t.locator('.aq button', { hasText: chu }).first();
  const dang = async (t) => { await nut(t, 'Đăng cho khách').click(); await t.locator('.aq-hop .cs-pub').click(); };

  { // /admin thật, không gắn riêng trang
    const t = await mo(khoGia(), { ao: 0, ve: 1 }); await t.locator('#quantri').waitFor(); await t.waitForTimeout(600); await anh(t, 'that_admin');
    await t.getByText('Áo App').first().click(); await t.locator('#ao-ds').waitFor(); const u1 = new URL(t.url()).pathname; await t.waitForTimeout(400); await anh(t, 'that_ao'); await t.reload(); await t.locator('#ao-ds').waitFor(); const l = t.loi.slice();
    k('E0 từ /admin chạm "Áo App" → /admin/ao, tải lại vẫn ở đó, không lỗi, không tràn', u1 === '/admin/ao' && new URL(t.url()).pathname === '/admin/ao' && l.length === 0 && (await tran(t)) === '', J([u1, l])); await t.context().close();
    const x = await mo(khoGia(), { ao: 0, ve: 0, duong: '/admin/ao' }); await x.waitForTimeout(800); k('E0b chưa đăng nhập mà mở thẳng /admin/ao → màn đăng nhập quản trị, không thấy bảng áo', (await x.locator('#ao-ds').count()) === 0 && (await x.locator('#quantri input[type=password]').count()) === 1); await x.context().close();
  }

  // Đi một vòng ở điện thoại
  let K = khoGia(), t = await mo(K);
  k('E1 điện thoại: mở ra thấy áo khách đang mặc và lịch sắp tới, không tràn ngang', (await t.locator('.aq-nay strong').textContent()).length > 3 && (await t.locator('.aq-d1').count()) === 6 && (await tran(t)) === '', await tran(t));
  await anh(t, '390_lich');
  await t.locator('[data-loc=ca]').click();
  k('E2 "Cả năm" hiện mọi áo', (await t.locator('.aq-d1').count()) === (await t.evaluate(() => document.querySelectorAll('.aq-d1').length)) && (await t.locator('.aq-d1').count()) >= 23);
  await t.locator('[data-ao=valentine]').click();
  k('E3 mở một áo: danh sách nhường chỗ, có xem trước, ngày, lời chúc, tám hình', !(await t.locator('#ao-ds').isVisible()) && (await t.locator('.aq-luoi8 > div').count()) === 8 && (await t.locator('.aq-mm').first().isVisible()));
  await anh(t, '390_ao');
  if (process.env.LUU_ANH) for (const [i, y] of [[1, 700], [2, 1450], [3, 2200]]) { await t.evaluate((v) => document.querySelector('.aq').scrollTo(0, v), y); await anh(t, `390_ao_${i}`); }
  const cd = t.locator('[data-cd=tuyet]'); await cd.click();
  k('E4 đổi chuyển động: khung xem trước đổi ngay', await doi(t, () => t.locator('.aq-bay.f-tuyet').count()));
  await t.locator('.aq input[type=date]').first().fill('2027-01-02'); await t.locator('.aq input[type=date]').nth(1).fill('2027-01-06');
  await doi(t, () => K.nhap['dip.valentine.dat'] && K.nhap['dip.valentine.dat'].gia_tri[0].den === '2027-01-06');
  k('E5 đổi xong tự lưu nháp, đủ cả ngày lẫn chuyển động; chưa đăng gì cho khách', J(K.nhap['dip.valentine.dat'].gia_tri[0]).includes('"tu":"2027-01-02"') && K.nhap['dip.valentine.dat'].gia_tri[0].cd === 'tuyet' && K.ban.so_ban === 4, J(K.nhap));
  await t.locator('.aq label:has-text("Trên màn mở") input').fill('Chào năm mới 2027');
  await doi(t, async () => (await t.locator('.aq-mm .aq-cum').first().textContent()).includes('Chào năm mới 2027')); const goiTruoc = K.goi.filter((x) => !/nhap/.test(x)).length;
  await nut(t, 'Xem chạy thật').click();
  const kg = t.frameLocator('#ao-chay iframe');
  await kg.locator('#splashOverlay .tet-chuc').waitFor({ state: 'attached' });
  const chay = async () => t.frames().find((f) => f !== t.mainFrame()).evaluate(() => ({ cd: document.documentElement.dataset.dipCd, chuc: (document.querySelector('.tet-chuc') || {}).textContent, dong: document.getAnimations().filter((a) => a.playState === 'running').length, sua: !!document.querySelector('.cms-bar') }));
  const c1 = await chay();
  k('E6b "Xem chạy thật": App thật trong khung mặc đúng áo đang sửa (chưa đăng), đúng lời chúc mới, tuyết rơi, hình đang chuyển động', c1.cd === 'tuyet' && c1.chuc === 'Chào năm mới 2027' && c1.dong > 3 && !c1.sua, J(c1));
  await t.waitForTimeout(3500); await anh(t, '390_chay_1');
  await kg.locator('#splashOverlay').waitFor({ state: 'detached', timeout: 9000 }); await kg.locator('#home .tet-chao').waitFor();
  k('E6c hết màn mở thì vào Trang chủ, vẫn mặc áo đó', (await kg.locator('#home .tet-chao').textContent()).includes('Chào năm mới 2027'));
  await anh(t, '390_chay_2');
  k('E6d xem thử không để lại dấu: không tính là đã xem màn mở, không gửi gì, bản khách không đổi', await t.evaluate(() => !localStorage.getItem('kh_ngay_man_dau')) && K.ban.so_ban === 4 && K.goi.filter((x) => !/nhap/.test(x)).length === goiTruoc, J(K.goi));
  await t.locator('#ao-chay button', { hasText: 'Chạy lại' }).click(); await kg.locator('#splashOverlay').waitFor({ state: 'attached' });
  await t.locator('#ao-chay button', { hasText: 'Máy tính' }).click(); await kg.locator('#splashOverlay .tet-mo').waitFor({ state: 'attached' });
  k('E6e chạy lại được; bản máy tính nằm gọn trong màn điện thoại', await t.evaluate(() => { const c = document.querySelector('#ao-chay iframe').getBoundingClientRect(); return c.left >= 0 && c.right <= innerWidth && c.width > 300; }));
  await t.waitForTimeout(4200); await anh(t, '390_chay_pc'); await t.locator('#ao-chay button', { hasText: 'Đóng' }).click();
  k('E6 gõ lời chúc: xem trước đổi theo', await doi(t, async () => (await t.locator('.aq-mm .aq-cum').first().textContent()).includes('Chào năm mới 2027')));
  await t.locator('.aq-seg button', { hasText: 'Băng rôn đỏ' }).click();
  k('E7 chọn băng rôn: chữ nằm trong băng, không tràn khung', await doi(t, () => t.locator('.aq-mm .bang-ron').count()) && await t.evaluate(() => { const a = document.querySelector('.aq-mm').getBoundingClientRect(), c = document.querySelector('.aq-mm .bang-ron text').getBoundingClientRect(); return c.left >= a.left && c.right <= a.right; }));
  await anh(t, '390_bang_ron');
  await doi(t, async () => (await t.locator('#ao-dang span').textContent()).includes('chưa đăng'));
  await nut(t, 'Đăng cho khách').click();
  const lk = await t.locator('.aq-hop').textContent();
  k('E8 hộp Đăng kể từng thay đổi bằng lời thường', /Valentine: .*02\/01 → 06\/01.*tuyết rơi/i.test(lk) && lk.includes('Chào năm mới 2027'), lk);
  await anh(t, '390_dang');
  await t.locator('.aq-hop .cs-pub').click();
  k('E9 bấm Đăng: khách có bản mới, hết nháp, thanh chưa đăng biến mất', await doi(t, async () => K.ban.so_ban === 5 && !Object.keys(K.nhap).length && !(await t.locator('#ao-dang').count())) && K.ban.gia_tri['dip.valentine.chuc'] === 'Chào năm mới 2027');
  k('E10 cả vòng không lỗi trang', !t.loi.length, t.loi[0]);
  await t.context().close();

  // Từng ô ngày một, hai máy cùng sửa, Chế độ sửa đang bật
  {
    const K2 = khoGia(); const p = await mo(K2); await p.locator('[data-loc=ca]').click(); await p.locator('[data-ao=valentine]').click();
    await p.locator('.aq input[type=date]').first().fill('2027-03-01'); await p.locator('.aq input[type=date]').nth(1).fill('2027-03-08');
    k('E11 đặt "Từ ngày" muộn hơn ngày cuối cũ: ô không nhảy về, lưu đúng 01/03 → 08/03', await doi(p, async () => { const d = (K2.nhap['dip.valentine.dat'] || { gia_tri: [{}] }).gia_tri[0]; return d.tu === '2027-03-01' && d.den === '2027-03-08'; }) && (await p.locator('.aq input[type=date]').first().inputValue()) === '2027-03-01', J(K2.nhap));
    const gocNgay = () => K2.nhap['dip.valentine.dat'].gia_tri[0], phim = async (i, day) => { const o = p.locator('.aq input[type=date]').nth(i); await o.focus(); for (const x of day) { await p.keyboard.press(x); await p.waitForTimeout(40); } await o.blur(); };
    await p.locator('.aq input[type=date]').first().fill('2027-03-15'); await p.locator('.aq input[type=date]').first().blur(); await p.locator('.aq input[type=date]').nth(1).fill('2027-03-16'); await p.locator('.aq input[type=date]').nth(1).blur();
    await phim(1, ['ArrowRight', '2', '8']); // en-US: tháng / NGÀY / năm — gõ "2" rồi "8": ô đi qua 02/03
    k('E11b gõ từng phím "28" vào Đến ngày: Từ ngày không bị kéo theo ngày trung gian', await doi(p, async () => gocNgay().den === '2027-03-28') && gocNgay().tu === '2027-03-15', J(gocNgay()));
    await phim(0, ['1', '2']); // tháng 1 rồi 12
    k('E11c gõ từng phím tháng 12 vào Từ ngày: số ngày giữ nguyên 14', await doi(p, async () => gocNgay().tu === '2027-12-15') && gocNgay().den === '2027-12-28', J(gocNgay()));
    const dongB = { ten: 'Áo máy B', tu: '', den: '', lap: '1', che: 'lich', xen: 'ngan', chuc: '', nho: '', mau: 'do', nen: 'sang', anhMo: '/anh/dip/noel_mo.webp', anhGoc: '', anhThe: '', anhRoi: '' };
    await p.locator('#ao-ct .ve').click(); await nut(p, 'Làm áo mới').click(); await p.locator('[data-o=ten]').fill('Áo máy A'); await p.locator('#ao-moi button', { hasText: /^Tiếp$/ }).click();
    K2.nhap['dip.ds'] = { khoa: 'dip.ds', gia_tri: [dongB], nguoi: 'nv', luc: 'may-b' };
    await p.reload(); await p.locator('#ao-ds').waitFor();
    k('E12 đang làm áo mới mà trang tải lại (sang chỗ vẽ ảnh): nút "Làm tiếp" đưa về đúng bước, còn tên', await nut(p, 'Làm tiếp: Áo máy A').isVisible() && await (async () => { await nut(p, 'Làm tiếp').click(); return (await p.locator('.aq-lenh').textContent()).includes('Áo máy A'); })());
    await p.locator('#ao-moi button', { hasText: 'Bỏ áo đang làm' }).click(); await p.locator('#ao-moi button', { hasText: 'Bỏ hẳn' }).click();
    k('E12b bỏ áo đang làm phải bấm hai lần; bỏ rồi thì nút về "Làm áo mới"', await nut(p, '+ Làm áo mới').isVisible());
    await p.locator('[data-loc=ca]').click(); await p.locator('.aq-d1', { hasText: 'Áo máy B' }).waitFor();
    K2.nhap['dip.ds'] = { khoa: 'dip.ds', gia_tri: [dongB, { ...dongB, ten: 'Áo máy B hai' }], nguoi: 'nv', luc: 'may-b-2' };
    await p.locator('.aq-d1', { hasText: 'Áo máy B' }).locator('.aq-gat').click();
    k('E13 máy khác vừa thêm áo: máy này không ghi đè, tải bản mới và nói rõ', await doi(p, async () => (await p.locator('.aq-tb').textContent()).includes('Máy khác vừa sửa')) && K2.nhap['dip.ds'].gia_tri.length === 2 && await doi(p, async () => (await p.locator('.aq-d1', { hasText: 'Áo máy B hai' }).count()) === 1), J(K2.nhap['dip.ds'].gia_tri.map((x) => x.ten)));
    await nut(p, 'Làm áo mới').click(); await p.locator('[data-o=ten]').fill('Áo A hai'); await p.locator('#ao-moi button', { hasText: /^Tiếp$/ }).click(); await p.evaluate(() => { const x = JSON.parse(localStorage.qt_ao_moi); x.dong.anhMo = '/anh/dip/noel_mo.webp'; x.buoc = 2; localStorage.qt_ao_moi = JSON.stringify(x); });
    await p.reload(); await p.locator('#ao-ds').waitFor(); await nut(p, 'Làm tiếp').click(); K2.nhap['dip.ds'] = { ...K2.nhap['dip.ds'], gia_tri: [...K2.nhap['dip.ds'].gia_tri, { ...dongB, ten: 'Áo máy B ba' }] };
    await p.locator('#ao-moi button', { hasText: 'Lưu vào lịch áo' }).click(); await doi(p, async () => (await p.locator('.aq-tb').textContent()).includes('Máy khác vừa sửa'));
    k('E13b lưu áo mới đúng lúc máy khác vừa đổi: không đè, áo đang làm còn nguyên để làm tiếp', K2.nhap['dip.ds'].gia_tri.length === 3 && await p.evaluate(() => JSON.parse(localStorage.qt_ao_moi || '{}').dong?.ten) === 'Áo A hai', J(K2.nhap['dip.ds'].gia_tri.map((x) => x.ten)));
    await p.reload(); await p.locator('#ao-ds').waitFor(); await p.locator('.aq-seg.tab button').nth(1).click(); await p.locator('.aq-bohai input').first().fill('Khai trương');
    k('E13b2 còn áo làm dở mà sang trang Bộ hình điền tên khác: nút là "Làm tiếp", không xoá áo dở', await nut(p, 'Làm tiếp: Áo A hai').count() > 0 && await (async () => { await p.locator('.aq-bohai button', { hasText: 'Làm tiếp' }).click(); return (await p.locator('.aq-dau b').textContent()) === 'Áo A hai'; })());
    await p.reload(); await p.locator('#ao-ds').waitFor(); await p.locator('[data-loc=ca]').click();
    let lan2 = 0; K2.hong = (pt, d) => pt === 'GET' && d === '/nhap' && ++lan2 === 2; await p.locator('.aq-d1 .aq-gat').first().click();
    k('E13c lưu xong mà lần đọc lại hỏng: không báo lưu hỏng, vẫn đăng được', await doi(p, async () => (await p.locator('#ao-dang span').textContent()).includes('chưa đăng')) && await p.locator('#ao-dang button', { hasText: 'Đăng cho khách' }).isEnabled(), await p.locator('#ao-dang').textContent()); K2.hong = () => false;
    await p.evaluate(() => { sessionStorage.setItem('nd_sua', '1'); }); await p.locator('[data-ao=noel]').click(); await nut(p, 'Xem chạy thật').click();
    k('E14 đang bật Chế độ sửa vẫn xem chạy được: đúng áo, không thanh sửa', await p.frameLocator('#ao-chay iframe').locator('#splashOverlay .tet-chuc').waitFor({ state: 'attached' }).then(() => true, () => false) && !(await p.frameLocator('#ao-chay iframe').locator('.cms-bar').count()));
    k('E15 khung chỉ để xem: chạm vào không tới App bên trong, không vào được bằng phím', await p.evaluate(() => { const f = document.querySelector('#ao-chay iframe'), c = f.getBoundingClientRect(); return f.inert && document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2) !== f; }));
    k('E16 không lỗi trang', !p.loi.length, p.loi[0]); await p.context().close();
  }

  // Khách thật thấy đúng thứ chủ quán vừa đăng
  t = await mo(K, { ao: 0, hom: '2027-01-04', duong: '/', manDau: true });
  const mm = await t.locator('#splashOverlay .bang-ron').waitFor({ state: 'attached' }).then(() => t.evaluate(() => ({ cd: document.documentElement.dataset.dipCd, chu: document.querySelector('#splashOverlay .bang-ron textPath').textContent, nen: document.querySelector('#splashOverlay').innerHTML.includes('valentine') })), () => ({}));
  k('F1 App khách ngày 04/01: đúng áo Valentine, băng rôn mang lời chúc mới, tuyết rơi', mm.cd === 'tuyet' && mm.chu === 'Chào năm mới 2027' && mm.nen, J(mm));
  await t.waitForTimeout(4300); await anh(t, '390_khach');
  k('F2 màn mở khách: băng rôn và khẩu hiệu nằm trọn trong màn', await t.evaluate(() => { const o = document.querySelector('#splashOverlay'); if (!o) return true; return [...o.querySelectorAll('.bang-ron text,.br-phu')].every((e) => { const c = e.getBoundingClientRect(); return c.left >= 0 && c.right <= innerWidth; }); }));
  await t.context().close();
  t = await mo(K, { ao: 0, hom: '2027-01-07', duong: '/' }); await t.locator('#home').waitFor();
  k('F3 ngày 07/01: hết ngày thì App tự về áo thường', !/dip-tet/.test(await t.evaluate(() => document.documentElement.className)));
  await t.context().close();

  // Mặc ngay, về lịch, bỏ thay đổi
  K = khoGia(); t = await mo(K);
  await nut(t, 'Mặc áo khác ngay').click(); await anh(t, '390_mac_ngay'); await t.locator('[data-mac=noel]').click();
  k('G1 "Mặc áo khác ngay" → nháp ghi đúng một áo, trang nói rõ sau khi đăng khách thấy gì', await doi(t, async () => (K.nhap['dip.macNgay'] || {}).gia_tri === 'noel') && (await t.locator('.aq-nay').textContent()).includes('Noel'));
  await doi(t, async () => (await t.locator('#ao-dang span').textContent()).includes('chưa đăng'));
  await nut(t, 'Về mặc theo lịch').click();
  k('G2 "Về mặc theo lịch" khi chưa đăng → giá trị về như cũ thì bỏ luôn nháp', await doi(t, async () => !Object.keys(K.nhap).length && !(await t.locator('#ao-dang').count())), J(K.nhap));
  await t.locator('.aq-d1 .aq-gat').first().click(); K.nhap['home.feat'] = { khoa: 'home.feat', gia_tri: 'x', nguoi: 'nv', luc: 'z' };
  await doi(t, async () => Object.keys(K.nhap).some((x) => x.startsWith('hien.dip.')) && (await t.locator('#ao-dang span').textContent()).includes('chưa đăng'));
  await t.locator('#ao-dang button', { hasText: 'Bỏ' }).click(); await t.locator('.aq-hop button', { hasText: 'Bỏ hết' }).click();
  k('G3 "Bỏ": chỉ bỏ nháp về áo, nháp chỗ khác của App còn nguyên', await doi(t, async () => Object.keys(K.nhap).join() === 'home.feat'), J(Object.keys(K.nhap)));
  K.hong = (pt) => pt === 'PUT'; await t.locator('.aq-d1 .aq-gat').first().click();
  k('G4 lưu hỏng: nói rõ, không cho đăng, có "Thử lại"', await doi(t, async () => (await t.locator('#ao-dang').textContent()).includes('Chưa lưu được')) && !(await t.locator('#ao-dang button', { hasText: 'Đăng cho khách' }).count()));
  K.hong = () => false; await nut(t, 'Thử lại').click();
  k('G5 thử lại thì lưu được, không mất thay đổi', await doi(t, async () => Object.keys(K.nhap).some((x) => x.startsWith('hien.dip.'))));
  K.hen = [{ id: 7, luc: `${HOM}T20:00:00`, nguoi: 'chuquan', khoa: Object.keys(K.nhap), so_muc: 1, ghi_chu: '', trang_thai: 'cho', ly_do: null }]; await t.reload(); await t.locator('.aq #qt-hen').waitFor();
  await anh(t, '390_hen');
  k('G7 đã hẹn giờ: thanh dưới ghi giờ hẹn, có khối huỷ lịch', (await t.locator('#ao-dang span').textContent()).includes('đã hẹn 20:00') && await t.locator('.aq #qt-hen button').first().isVisible(), await t.locator('#ao-dang span').textContent());
  await t.locator('#ao-dang button', { hasText: 'Bỏ' }).click();
  k('G8 "Bỏ" khi đang hẹn: nói rõ phần đã hẹn vẫn lên App', (await t.locator('.aq-hop').textContent()).includes('Phần đã hẹn giờ vẫn lên App')); await t.keyboard.press('Escape');
  k('G6 không lỗi trang', !t.loi.length, t.loi[0]);
  await t.context().close();

  // Làm áo mới từ ba ảnh, trọn vòng tới App khách
  const cv = await b.newPage();
  const ve = (w, h, kieu) => cv.evaluate(([w, h, kieu]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = kieu === 'to' ? '#0047FF' : '#FFF1DC'; g.fillRect(0, 0, w, h); g.fillStyle = '#C8102E'; if (kieu === 'to') for (const [x, y] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) { g.beginPath(); g.arc(w * x, h * y, w * 0.14, 0, 7); g.fill(); } else if (kieu === 'ngang') g.fillRect(w * 0.6, h * 0.35, w * 0.35, h * 0.6); else g.fillRect(w * 0.15, h * 0.6, w * 0.7, h * 0.35); return c.toDataURL('image/png').split(',')[1]; }, [w, h, kieu]).then((x) => ({ name: `${kieu}.png`, mimeType: 'image/png', buffer: Buffer.from(x, 'base64') }));
  const [moA, ngA, toA, to3] = [await ve(1080, 1920, 'mo'), await ve(1500, 1000, 'ngang'), await ve(1500, 1500, 'to'), await ve(600, 1100, 'mo')];
  K = khoGia(); t = await mo(K);
  await nut(t, 'Làm áo mới').click();
  k('H1 bước 1: chưa có tên thì chưa đi tiếp', await t.locator('#ao-moi .aq-hong, #ao-moi .aq-nut.hong').last().isDisabled());
  await t.locator('[data-o=ten]').fill('Sinh nhật quán'); await t.locator('[data-o=chuc]').fill('Mừng sinh nhật quán');
  await t.locator('#ao-moi input[type=date]').first().fill('2027-03-01'); await nut(t, 'Một tuần').click();
  k('H2 "Một tuần": 01/03 → 07/03', (await t.locator('#ao-moi input[type=date]').nth(1).inputValue()) === '2027-03-07');
  await anh(t, '390_moi_1'); await t.locator('#ao-moi button', { hasText: /^Tiếp$/ }).click();
  k('H3 bước 2: câu lệnh vẽ tự điền tên dịp', (await t.locator('.aq-lenh').textContent()).includes('Sinh nhật quán'));
  await anh(t, '390_moi_2');
  await t.locator('[data-tai=anhMo]').setInputFiles(to3);
  k('H4 ảnh nhỏ: nhận nhưng nói rõ hơi nhỏ', await doi(t, async () => /hơi nhỏ/.test(await t.locator('[data-hinh=anhMo]').textContent())));
  await t.locator('[data-tai=anhMo]').setInputFiles({ name: 'hong.png', mimeType: 'image/png', buffer: Buffer.from('khong phai anh') });
  k('H5 tệp hỏng: báo không mở được, giữ ảnh cũ', await doi(t, async () => /Không mở được/.test(await t.locator('[data-hinh=anhMo]').textContent())) && (await t.locator('[data-hinh=anhMo] .v img').count()) === 1);
  for (const [x, f] of [['anhMo', moA], ['anhNgang', ngA], ['to', toA]]) { await t.locator(`[data-tai=${x}]`).setInputFiles(f); await doi(t, async () => /Đạt/.test(await t.locator(`[data-hinh=${x}]`).textContent())); }
  k('H6 ba ảnh → đủ tám hình (App tự cắt)', (await t.locator('.aq-to4 img').count()) === 4 && (await t.locator('[data-hinh=anhNgang] .aq-c1 img').count()) === 2 && /cắt đủ 4 hình/.test(await t.locator('[data-hinh=to]').textContent()), await t.locator('[data-hinh=to]').textContent());
  await t.evaluate(() => document.querySelector('[data-hinh=anhNgang]').scrollIntoView()); await anh(t, '390_moi_2b');
  await t.locator('#ao-moi button', { hasText: /^Tiếp$/ }).click(); await anh(t, '390_moi_3');
  await nut(t, 'Xem chạy thật').click(); const kg2 = t.frameLocator('#ao-chay iframe');
  k('H6b áo mới chưa lưu cũng xem chạy thật được', await kg2.locator('#splashOverlay .tet-chuc').waitFor({ state: 'attached' }).then(() => kg2.locator('#splashOverlay .tet-chuc').textContent()).catch(() => '') === 'Mừng sinh nhật quán'); await t.locator('#ao-chay button', { hasText: 'Đóng' }).click();
  await nut(t, 'Lưu vào lịch áo').click();
  await doi(t, async () => !!K.nhap['dip.ds']);
  const dong = K.nhap['dip.ds'].gia_tri[0], chi = (u) => K.anh.get(String(u).split('/').pop());
  k('H7 lưu một dòng áo đủ tám hình trong kho ảnh, đúng ngày; chưa lên App', ['anhMo', 'anhNgang', 'anhLon', 'anhKhach', 'anhGoc', 'anhThe', 'anhNha', 'anhRoi'].every((x) => chi(dong[x])) && dong.tu === '2027-03-01' && dong.den === '2027-03-07' && K.ban.so_ban === 4, J(dong));
  k('H8 mọi hình nhẹ (mỗi hình ≤ 500 KB)', [...K.anh.values()].every((x) => x.du.length <= 512000));
  await doi(t, async () => (await t.locator('#ao-dang span').textContent()).includes('chưa đăng')); await dang(t); await doi(t, async () => K.ban.so_ban === 5);
  k('H9 không lỗi trang', !t.loi.length, t.loi[0]);
  await t.context().close();
  for (const [rong, cao] of [[390, 844], [1280, 800]]) {
    t = await mo(K, { ao: 0, hom: '2027-03-03', duong: '/', manDau: true, rong, cao });
    const o = await t.locator('#splashOverlay .tet-mo').waitFor({ state: 'attached' }).then(() => t.evaluate(() => ({ cd: document.documentElement.dataset.dipCd, mo: document.querySelector('#splashOverlay').innerHTML + document.documentElement.getAttribute('style'), chuc: document.querySelector('#splashOverlay').textContent })), () => ({}));
    const can = rong > cao ? dong.anhNgang : dong.anhMo;
    k(`H10 [${rong}] App khách ngày 03/03 mặc áo vừa làm: đúng ảnh ${rong > cao ? 'ngang' : 'dọc'}, đúng lời chúc`, o.cd && String(o.mo).includes(can.split('/').pop()) && o.chuc.includes('Mừng sinh nhật quán'), J(o).slice(0, 300));
    await t.waitForTimeout(3800); await anh(t, `${rong}_khach_moi`); await t.context().close();
  }

  // Quyền, máy tính, ô vào
  K = khoGia(); t = await mo(K, { quyen: ['nd_xem'] });
  k('I1 tài khoản chỉ xem: nói rõ, mọi nút sửa khoá', (await t.locator('.aq').textContent()).includes('chỉ được xem') && await t.locator('.aq-d1 .aq-gat').first().isDisabled() && await nut(t, 'Làm áo mới').isDisabled());
  await t.context().close();
  for (const rong of [320, 1280, 1024]) {
    t = await mo(K, { rong, cao: 800 });
    if (rong > 900) { await t.locator('[data-ao]').nth(2).click(); k(`I2 [${rong}] máy tính: danh sách và áo hiện cạnh nhau`, await t.locator('#ao-ds').isVisible() && await t.locator('.aq-cthai').isVisible() && (await tran(t)) === '', await tran(t)); await anh(t, `${rong}_ao`); } else { await t.locator('[data-ao]').first().click(); k('I3 [320] màn áo không tràn ngang', (await tran(t)) === '', await tran(t)); await anh(t, '320_ao'); await nut(t, '‹ Lịch áo').click(); }
    for (const [i, x] of ['nha', 'pc', 'khach'].entries()) if (rong > 900) { await t.locator('.aq-cthai .aq-seg button').nth(i + 1).click(); await anh(t, `${rong}_xem_${x}`); }
    await t.locator('.aq-seg.tab button').nth(1).click();
    k(`I4 [${rong}] trang Bộ hình và câu lệnh: đủ số 1 đến 8 trên bản đồ, không tràn ngang`, await t.evaluate(() => { const s = new Set([...document.querySelectorAll('.aq-bando .aq-so')].map((e) => e.textContent)); return ['1', '2', '3', '4', '5', '6', '7', '8'].every((x) => s.has(x)); }) && (await tran(t)) === '', await tran(t));
    await anh(t, `${rong}_bo`); if (rong === 320 && process.env.LUU_ANH) { await t.setViewportSize({ width: 390, height: 844 }); await anh(t, '390_bo'); await t.evaluate(() => document.querySelector('.aq').scrollTo(0, 1500)); await anh(t, '390_bo_2'); }
    k(`I5 [${rong}] không lỗi trang`, !t.loi.length, t.loi[0]);
    await t.context().close();
  }
  t = await mo(K, { ao: 'vao' }); await t.locator('#qt-vao-ao').last().waitFor(); await anh(t, '390_vao');
  k('I6 ô "Áo App" ở /admin nói đang mặc gì và áo kế tiếp', /Đang mặc/.test(await t.locator('#qt-vao-ao').last().textContent()) && /Tiếp theo/.test(await t.locator('#qt-vao-ao').last().textContent()));
  await b.close();
}

chay().catch((e) => { console.error(e); hong++; }).finally(() => { console.log(`\n${dat} đạt · ${hong} hỏng`); process.exit(hong ? 1 : 0); });
