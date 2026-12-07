#!/usr/bin/env node
// THỬ KH-MUA-1 — Giỏ hàng, Thanh toán, Theo dõi đơn. Từ KH-MUA-1b: cửa đặt đơn thật (api.js, hợp đồng v5), cờ DAT_ONLINE bật; ca trái v5 đã sửa
// (danh sách + lý do ở viec/KH-MUA-1b/trang_thai.md). Ca mới của v5 ở thu_KHMUA1b.js.
// Phần 1: hàm thuần (gio.js, datDon.js, luuMay.js, duongDan.js) + đọc nguồn · Phần 2: App thật trong Chromium + POS giả (page.route).
// Chạy: node cong_cu/thu_KHMUA1.js → dòng cuối "n đạt · m hỏng". KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng).
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const khoGia = () => { const m = new Map(); return { getItem: (x) => (m.has(x) ? m.get(x) : null), setItem: (x, v) => m.set(x, String(v)), removeItem: (x) => m.delete(x), m }; };
const khoChan = { getItem() { throw new Error('chặn'); }, setItem() { throw new Error('chặn'); }, removeItem() { throw new Error('chặn'); } };

const MENU_DS = [
  { ma: 'TLB', ten: 'Trà Lục Bảo', nhom: 'Trà Đông Y', gia: 30000, con_hang: true, gia_hang: [{ hang_id: 2, gia: 27000 }] },
  { ma: 'CFM', ten: 'Cà phê Muối', nhom: 'Cà phê', gia: 39000, con_hang: null, gia_hang: [] },
  { ma: 'HET', ten: 'Trà Hết', nhom: 'Trà Đông Y', gia: 25000, con_hang: false, gia_hang: [] },
];
const BG = { success: true, dong: [{ ma: 'TLB', so_luong: 2, don_gia: 27000, thanh_tien: 54000 }], tam_tinh: 99000, giam: [{ loai: 'voucher', so_tien: 12345 }], phi_giao: 0, tong: 87654 };

(async () => {
  console.log('Phần 1 — hàm thuần, đọc nguồn');
  k('KH-TT-1 B3 nút đặt ghi cách trả (không còn "Xác nhận trả", dòng "Chuyển khoản QR")', /Trừ ví/.test((doc('src/pages/ThanhToan.jsx') + doc('src/noiDung/nd/donHang.js'))) && !/Xác nhận trả|Chuyển khoản QR/.test((doc('src/pages/ThanhToan.jsx') + doc('src/noiDung/nd/donHang.js'))));
  k('ND3e KH-TT-1 B3 chữ ba nút cách trả nằm ở danh mục (tt.nut.qr / tt.nut.vi / tt.nut.viQr), màn không viết thẳng', /Trừ ví \{tong\}/.test(doc('src/noiDung/nd/donHang.js')) && !/Trừ ví/.test(doc('src/pages/ThanhToan.jsx')));
  let G = null, D = null, L = null, DD = null, LDN = null, CD = null;
  try { G = await nap('src/gio.js'); } catch (e) { k('nạp src/gio.js', false, String(e.message).split('\n')[0]); }
  try { D = await nap('src/datDon.js'); } catch (e) { k('nạp src/datDon.js', false, String(e.message).split('\n')[0]); }
  try { CD = await nap('src/noiDung/caiDat.js'); } catch (e) { k('nạp src/noiDung/caiDat.js', false, String(e.message).split('\n')[0]); }
  L = await nap('src/luuMay.js'); DD = await nap('src/duongDan.js'); LDN = await nap('src/luongDangNhap.js');

  // A1 — thanh tab 5 mục, đường dẫn
  const tab = doc('src/components/ThanhTab.jsx');
  const thuTu = [...tab.matchAll(/\['([a-z]+)', '/g)].map((m) => m[1]).join(',');
  k('A1 thanh tab đủ 5 mục đúng thứ tự demo', thuTu === 'trangchu,menu,giohang,uudai,taikhoan', thuTu);
  k('A1 tab Giỏ hàng: huy hiệu nhA-kim, màu demo #7C8696', /\['giohang', 'nhA-kim', '#7C8696'\]/.test(tab));
  k('A1 tab hiện số món khi giỏ có hàng (tab-so)', /tab-so/.test(tab));
  const gh = DD.docDuongDan('/giohang'), tt = DD.docDuongDan('/thanhtoan'), td = DD.docDuongDan('/don/TQD42');
  k('A1 /giohang: trang giohang, tab giohang, KHÔNG cần đăng nhập', gh.trang === 'giohang' && gh.tab === 'giohang' && !gh.canDN, JSON.stringify(gh));
  k('C1 /don/<ma>: trang theodoi, cần đăng nhập, giữ nguyên mã', td.trang === 'theodoi' && td.canDN && td.tham.ma === 'TQD42' && DD.taoDuongDan('theodoi', { ma: 'TQD42' }) === '/don/TQD42', JSON.stringify(td));
  k('C1 /taikhoan/donhang/<ma> vẫn là chi tiết đơn cũ', DD.docDuongDan('/taikhoan/donhang/A1').trang === 'don');
  // A4
  k('A4 khách chưa đăng nhập vào giỏ được, vào thanh toán phải đăng nhập', !LDN.canDangNhap('giohang', false) && LDN.canDangNhap('thanhtoan', false) && tt.trang === 'thanhtoan', JSON.stringify(tt));
  k('A4 /dangnhap?tiep=/thanhtoan giữ tiep, đăng nhập xong về /thanhtoan', DD.taoDuongDan('dangnhap', { tiep: '/thanhtoan' }) === '/dangnhap?tiep=%2Fthanhtoan' && LDN.dichSauDangNhap('/thanhtoan', '') === '/thanhtoan');

  if (G) {
    let g = G.themMon([], 'TLB', 1, '');
    g = G.themMon(g, 'TLB', 2, '');
    g = G.themMon(g, 'TLB', 1, 'ít ngọt');
    k('A3 thêm: cùng mã + cùng ghi chú thì gộp, khác ghi chú thành dòng riêng', g.length === 2 && g[0].so_luong === 3 && g[1].ghi_chu === 'ít ngọt', JSON.stringify(g));
    k('A3 đếm món = tổng số lượng', G.demMon(g) === 4);
    k('A3 bớt về 0 thì xoá dòng; đổi số lượng kẹp 1–99', G.doiSoLuong(g, 1, 0).length === 1 && G.doiSoLuong(g, 0, 500)[0].so_luong === 99 && G.doiSoLuong(g, 0, 2)[0].so_luong === 2);
    k('A3 xoá dòng, dọn giỏ', G.xoaDong(g, 0).length === 1 && G.xoaDong(g, 0)[0].ghi_chu === 'ít ngọt' && G.demMon([]) === 0);
    k('A2 ghi chú cắt còn 200 ký tự (hợp đồng v5; KH-TOPPING-1 A3)', G.themMon([], 'TLB', 1, 'x'.repeat(250))[0].ghi_chu.length === 200);
    const kho = khoGia();
    const coGia = [{ ma: 'TLB', so_luong: 2, ghi_chu: '', gia: 27000, don_gia: 1, ten: 'Trà' }];
    k('A3 lưu kh_gio: ghi được', G.ghiGio(coGia, kho) === true && kho.m.has('kh_gio') && G.KHOA_GIO === 'kh_gio');
    const luu = JSON.parse(kho.m.get('kh_gio') || '[]');
    k('A3 bản lưu CHỈ có ma, so_luong, ghi_chu — không giá', luu.length === 1 && Object.keys(luu[0]).sort().join(',') === 'ghi_chu,ma,so_luong' && !/gia/.test(kho.m.get('kh_gio')), kho.m.get('kh_gio'));
    k('A3 đọc lại đúng giỏ', JSON.stringify(G.docGio(kho)) === JSON.stringify([{ ma: 'TLB', so_luong: 2, ghi_chu: '' }]));
    kho.setItem('kh_gio', '{hỏng'); const hongDoc = G.docGio(kho);
    kho.setItem('kh_gio', JSON.stringify([{ ma: '', so_luong: 1 }, { ma: 'X', so_luong: -2 }, { ma: 'Y', so_luong: 1.5 }, 7]));
    k('A3 bản lưu hỏng / sai dạng → giỏ rỗng, không vỡ', Array.isArray(hongDoc) && hongDoc.length === 0 && G.docGio(kho).length === 0);
    k('A3 kho bị chặn: đọc rỗng, ghi trả false, không ném', G.docGio(khoChan).length === 0 && G.ghiGio(coGia, khoChan) === false);
    const tHet = G.trangThaiDong({ ma: 'HET', so_luong: 1, ghi_chu: '' }, MENU_DS), tMat = G.trangThaiDong({ ma: 'MAT', so_luong: 1, ghi_chu: '' }, MENU_DS), tNull = G.trangThaiDong({ ma: 'CFM', so_luong: 1, ghi_chu: '' }, MENU_DS);
    k('A3 món hết hàng / không còn trong menu → đánh dấu; con_hang null vẫn bán (K5)', !tHet.conBan && !!tHet.mon && !tMat.conBan && tMat.mon === null && tNull.conBan);
    k('A3 giỏ có món hết → không cho thanh toán; giỏ rỗng cũng không', !G.duocThanhToan([{ ma: 'TLB', so_luong: 1, ghi_chu: '' }, { ma: 'HET', so_luong: 1, ghi_chu: '' }], MENU_DS) && G.duocThanhToan([{ ma: 'TLB', so_luong: 1, ghi_chu: '' }], MENU_DS) && !G.duocThanhToan([], MENU_DS));
    k('A5 giá hình dung = giá một ly tra gia_hang × số lượng (hạng 2: 27.000 × 2)', G.giaHinhDung(MENU_DS[0], { id: 2 }, 2) === 54000 && G.giaHinhDung(MENU_DS[0], null, 2) === 60000 && G.giaHinhDung({ ma: 'Z', gia: null }, null, 2) === null);
  }

  // luuMay — kh_gio trong danh sách khoá dữ liệu khách; giỏ của khách vãng lai không mất khi đăng nhập lần đầu (K5)
  const kL = khoGia();
  kL.setItem('kh_gio', '[{"ma":"TLB","so_luong":1,"ghi_chu":""}]'); kL.setItem('kh_chu', L.dauVet('0909000001'));
  L.xoaTatCa(kL);
  k('A3 đăng xuất (xoaTatCa) xoá kh_gio', !kL.m.has('kh_gio'));
  kL.setItem('kh_gio', '[{"ma":"TLB","so_luong":1,"ghi_chu":""}]'); kL.setItem('kh_chu', L.dauVet('0909000001'));
  L.doiKhach('0909000002', kL);
  k('A3 người đăng nhập sau là KHÁC khách → xoá kh_gio', !kL.m.has('kh_gio'));
  const kM = khoGia(); kM.setItem('kh_gio', '[{"ma":"TLB","so_luong":1,"ghi_chu":""}]');
  L.doiKhach('0909000003', kM);
  k('A4 khách vãng lai thêm giỏ rồi đăng nhập lần đầu (chưa có kh_chu) → GIỮ giỏ', kM.m.has('kh_gio'));
  k('A3 kh_gio khai trong danh sách khoá của luuMay.js', /KHOA_GIO/.test(doc('src/luuMay.js')));

  if (D) {
    const gio = [{ ma: 'TLB', so_luong: 2, ghi_chu: 'ít ngọt' }];
    const tb = D.thanBaoGia(gio, { maGiam: ' GIAM10 ', cachNhan: 'tai_quan', diaChi: '12 Lê Lợi' });
    k('D1 thân bao-gia: mon[] {ma, so_luong, ghi_chu}, ma_giam (cắt khoảng trắng), cach_nhan; tại quầy không gửi dia_chi', JSON.stringify(tb) === JSON.stringify({ mon: [{ ma: 'TLB', so_luong: 2, ghi_chu: 'ít ngọt' }], ma_giam: 'GIAM10', cach_nhan: 'tai_quan' }), JSON.stringify(tb));
    const tbG = D.thanBaoGia(gio, { maGiam: '', cachNhan: 'giao', diaChi: '12 Lê Lợi' });
    k('D1 (v5) giao tận nơi chưa mở: luôn cach_nhan tai_quan, không dia_chi; không mã thì không gửi ma_giam', !('dia_chi' in tbG) && !('ma_giam' in tbG) && tbG.cach_nhan === 'tai_quan');
    const tdQ = D.thanDatDon(gio, { cachNhan: 'tai_quan' }, { cachTra: 'qr', pin: '1234' }), tdV = D.thanDatDon(gio, { cachNhan: 'tai_quan' }, { cachTra: 'vi', pin: '1357' });
    k('D1 thân POST /don: cach_tra; pin CHỈ khi trả ví', tdQ.cach_tra === 'qr' && !('pin' in tdQ) && tdV.cach_tra === 'vi' && tdV.pin === '1357');
    k('A3/D1 thân gửi POS không có trường giá nào', !/"(gia|don_gia|thanh_tien|tam_tinh|phi_giao|tong)"/.test(JSON.stringify([tb, tbG, tdQ, tdV])), JSON.stringify(tdV));
    const b = D.docBaoGia(BG);
    k('E2 bảng tiền lấy NGUYÊN số POS (tạm tính 99.000, giảm 12.345, tổng 87.654) dù khác phép nhân / phép trừ', !!b && b.tamTinh === 99000 && b.giam.length === 1 && b.giam[0].soTien === 12345 && b.phiGiao === 0 && b.tong === 87654, JSON.stringify(b));
    const b2 = D.docBaoGia({ ...BG, tong: 1, tam_tinh: 5 });
    k('E2 đổi số POS → bảng đổi theo', !!b2 && b2.tong === 1 && b2.tamTinh === 5);
    k('A5 báo giá thiếu tổng / không phải số → null (không hiện tổng)', D.docBaoGia({ success: true, tam_tinh: 1 }) === null && D.docBaoGia({ ...BG, tong: '87654' }) === null && D.docBaoGia(null) === null);
    const dd = D.docDatDon({ success: true, ma_don: 'TQD42', tong: 87654, tien_trinh: 'cho_tra', qr: { chuoi: '0002', het_han: '2026-10-30T20:40:00' } });
    k('D1 (v5) đọc trả lời POST /don: ma_don, tong, tien_trinh, qr { chuoi, het_han }', !!dd && dd.ma === 'TQD42' && dd.tong === 87654 && dd.tienTrinh === 'cho_tra' && dd.qr.chuoi === '0002' && dd.qr.hetHan === '2026-10-30T20:40:00', JSON.stringify(dd));
    k('D1 qr null (trả ví) → qr null; thiếu ma_don → null', D.docDatDon({ ma_don: 'A', tong: 1, trang_thai: 'da_tra', qr: null }).qr === null && D.docDatDon({ tong: 1 }) === null);
    const dn = D.docDon({ success: true, don: { ma: 'TQD42', ngay: '2026-10-30T20:31:00', tong: 87654, tien_trinh: 'dang_lam', mon: [{ ma: 'TLB', ten: 'Trà Lục Bảo', so_luong: 2, thanh_tien: 54000, ghi_chu: '' }] } });
    k('D1 đọc GET /don/:ma: tien_trinh, mon[]', !!dn && dn.tienTrinh === 'dang_lam' && dn.mon.length === 1 && dn.mon[0].ma === 'TLB');
    k('D3 (v5) đường dẫn cửa đặt đơn ở MỘT chỗ api.js: /gio/bao-gia, /don, /don/:ma, /don/:ma/huy', /'POST', '\/gio\/bao-gia'/.test(doc('src/api.js')) && /'POST', '\/don'/.test(doc('src/api.js')) && /`\/don\/\$\{encodeURIComponent\(ma\)\}\/huy`/.test(doc('src/api.js')) && !/['`]\/(gio|don)/.test(doc('src/datDon.js')));
    // D1/D2 cổng tiêm, cờ
    const nguon = doc('src/datDon.js');
    k('D1 datDon.js không gọi mạng trực tiếp (không fetch / XMLHttpRequest)', nguon.length > 0 && !/\bfetch\s*\(|XMLHttpRequest/.test(nguon));
    k('D1 (v5) api.js có cửa đặt đơn (bao-gia, POST /don, huy) — chỗ DUY NHẤT gọi mạng', /bao-gia/.test(doc('src/api.js')) && /\/huy/.test(doc('src/api.js')) && /'POST', '\/don'/.test(doc('src/api.js')));
    k('D2 (v5) cờ DAT_ONLINE ở src/noiDung/caiDat.js, đã bật', !!CD && CD.DAT_ONLINE === true);
    k('D2 cờ tắt (công tắc khẩn): cửa ghi trả lỗi "Đặt online sắp mở…", không gọi api', /DAT_ONLINE \? f\(\.\.\.a\) : Promise\.reject\(/.test(nguon) && /export const baoGia = canMo\(/.test(nguon) && /nd\('loi\.CHUA_MO'\)/.test(nguon) && /Đặt online sắp mở — mời bạn đặt tại quầy/.test(doc('src/noiDung/nd/donHang.js')) && D.CHU_CHUA_MO === undefined);
    // B3 ví
    k('B3 ví đủ → thiếu 0; thiếu → số thiếu theo số POS; thiếu số → null', D.viThieu(87654, 100000) === 0 && D.viThieu(87654, 50000) === 37654 && D.viThieu(null, 5) === null && D.viThieu(5, undefined) === null);
    // B8 lỗi theo danh sách trắng
    k('B8 (v9) 4xx có code → chắc chưa tạo, trừ KHO_BAN (chưa rõ); mất mạng / 5xx / không code / lạ → chưa rõ', D.loaiLoi({ status: 400, code: 'PIN_SAI' }) === 'chua_tao' && D.loaiLoi({ status: 400, code: 'VI_KHONG_DU' }) === 'chua_tao' && D.loaiLoi({ status: 409, code: 'KHO_BAN' }) === 'khong_biet' && D.loaiLoi({ status: 0, code: 'MANG_LOI' }) === 'khong_biet' && D.loaiLoi({ status: 409 }) === 'khong_biet' && D.loaiLoi(new Error('x')) === 'khong_biet' && D.loaiLoi(null) === 'khong_biet');
    // B6 ngoài giờ, lỗi
    k('B6 nhan_don false / dang_mo false → khoá + câu thong_bao; trong giờ / chưa biết → ""', D.chanDat({ nhan_don: false, dang_mo: true, thong_bao: 'Quán ngừng nhận đơn' }) === 'Quán ngừng nhận đơn' && !!D.chanDat({ nhan_don: true, dang_mo: false, thong_bao: '' }) && D.chanDat({ nhan_don: true, dang_mo: true }) === '' && D.chanDat(null) === '');
    // B7 đếm ngược QR theo giờ VN
    k('B7 QR còn lại theo bay_gio của POS (giờ VN, không new Date chuỗi)', D.conLaiQR('2026-10-30T20:40:00', '2026-10-30 20:30:00') === 600 && D.conLaiQR('2026-10-30T20:29:00', '2026-10-30 20:30:00') === 0 && D.conLaiQR('', '2026-10-30 20:30:00') === null && !/new Date\(/.test(nguon));
    // B5 gộp
    const gop = D.taoGop(40); let n = 0;
    gop(() => n++); const ngay = n; gop(() => n++); gop(() => n++);
    await new Promise((x) => setTimeout(x, 90));
    k('B5 gộp đầu + đuôi (KH-NHANH-2 C2): 3 lần đổi liền → lần đầu gửi NGAY + đúng 1 lần cuối sau khi yên', ngay === 1 && n === 2, `${ngay}/${n}`);
    // B8 bấm đôi
    let lanGui = 0, xong; const cho = new Promise((x) => { xong = x; });
    const gui = D.khoaGui(() => { lanGui++; return cho; });
    const p1 = gui(); const p2 = gui();
    xong('ok'); await p1;
    k('B8 bấm hai lần khi đang gửi → đúng 1 lần gửi; lần hai trả null', lanGui === 1 && p2 === null);
    const gui2 = D.khoaGui(() => { lanGui++; return Promise.reject(new Error('mạng')); });
    await gui2().catch(() => {}); await new Promise((x) => setTimeout(x, 20));
    k('B8 lỗi mạng: KHÔNG tự gửi lại', lanGui === 2);
    // C1 tiến trình
    const bt = D.buocTienTrinh('dang_lam'), bh = D.buocTienTrinh('da_huy'), bg = D.buocTienTrinh('dang_giao');
    k('C1 tiến trình tại quầy: chờ trả → đã trả → pha chế → sẵn sàng; dang_lam là bước hiện tại', bt.ds.map((x) => x.ma).join(',') === 'cho_tra,da_tra,dang_lam,xong' && bt.hien === 2, JSON.stringify(bt));
    k('C1 giao: có dang_giao / da_giao; da_huy là một bước "Đã huỷ"', bg.ds.some((x) => x.ma === 'da_giao') && bg.ds[bg.hien].ma === 'dang_giao' && bh.ds.length === 1 && /huỷ/i.test(bh.ds[0].t));
    k('C1 dừng hỏi lại khi xong / da_giao / da_huy', D.xongChua('xong') && D.xongChua('da_giao') && D.xongChua('da_huy') && !D.xongChua('cho_tra') && !D.xongChua('dang_lam'));
    // C3 đặt lại
    const dl = D.monDatLai({ mon: [{ ma: 'TLB', so_luong: 2, ghi_chu: 'ít đá' }, { ma: 'CU', so_luong: 1 }, { ten: 'không mã', so_luong: 1 }] }, MENU_DS);
    k('C3 đặt lại theo ma: món còn trong menu vào giỏ, món không còn đếm bỏ qua', dl.them.length === 1 && dl.them[0].ma === 'TLB' && dl.them[0].so_luong === 2 && dl.them[0].ghi_chu === 'ít đá' && dl.boQua === 2, JSON.stringify(dl));
  }
  const tt2 = (doc('src/pages/ThanhToan.jsx') + doc('src/noiDung/nd/donHang.js'));
  // KH-MUA-2: giao tận nơi đã mở — nút giao đọc gh.nhan.* (không còn "Sắp có").
  k('B1 chữ nút giao gh.nhan.km / gh.nhan.phu ("Giao qua Ahamove"), không "Sắp có"; "đọc số đơn"; không "GHN"; không "suất"', /'gh\.nhan\.km'/.test(tt2) && /'gh\.nhan\.phu'/.test(tt2) && /Giao qua Ahamove/.test(doc('src/noiDung/nd/giaoHang.js')) && !/Sắp có/.test(tt2) && /đọc <b>số đơn<\/b>|đọc số đơn|đọc \{so\} hiện trong app/.test(tt2) && !/GHN|suất/.test(tt2 + doc('src/pages/GioHang.jsx') + doc('src/pages/TheoDoiDon.jsx') + doc('src/datDon.js')));
  k('B3 PIN không lưu: datDon / ThanhToan / PinSheet không ghi PIN vào kho / log', !/(localStorage|sessionStorage|console\.)[^\n]*pin/i.test(tt2 + doc('src/datDon.js') + doc('src/components/PinSheet.jsx')));
  k('B7 vẽ QR trả tiền bằng thẻ thương hiệu TheQR (KH-SOHD-1); ManQR vẫn giữ VeQR cho mã thành viên', /export function VeQR/.test(doc('src/pages/ManQR.jsx')) && /<TheQR /.test(doc('src/pages/TheoDoiDon.jsx')) && !/VeQR/.test(doc('src/pages/TheoDoiDon.jsx')));
  k('C2 số gọi quán lấy ở noiDung/lienHe.js', /LIEN_HE/.test(doc('src/pages/TheoDoiDon.jsx')));

  k('A3 (KH-NHU-CAU-2) chữ mặc định món hết hàng ở giỏ = "Đã bán hết" (danh mục gio.hetHang)', /cG\('gio\.hetHang'[^\n]*'Đã bán hết'\)/.test(fs.readFileSync(path.join(GOC, 'src/noiDung/nd/menu.js'), 'utf8')));
  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw);
  }

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const esbuild = require('esbuild');
  // App nguyên bản (cờ bật, cửa thật qua api.js). batCo=false: gói thử ép DAT_ONLINE = false để canh công tắc khẩn.
  const dung = async (batCo) => (await esbuild.build({
    stdin: { contents: `import './main.jsx';`, resolveDir: path.join(GOC, 'src'), loader: 'jsx' },
    bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
    plugins: batCo ? [] : [{ name: 'tat-co', setup(b) { b.onLoad({ filter: /caiDat\.js$/ }, () => ({ contents: 'export const DAT_ONLINE = false;', loader: 'js' })); } }],
  })).outputFiles[0].text;
  const goiBat = await dung(true), goiTat = await dung(false);
  const cssTron = (f) => doc(f).replace(/@import\s+'\.\/([^']+)';/g, (_, t) => cssTron(path.posix.join(path.posix.dirname(f), t)));
  const css = [...doc('src/main.jsx').matchAll(/import '\.\/(giaoDien\/[^']+\.css)'/g)].map((m) => cssTron('src/' + m[1])).join('\n');
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const URL0 = 'http://kh.test';
  const KHUNG = doc('index.html').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>');
  const BAY = (g) => `2026-10-30T${g}`;
  const luuAnh = process.env.LUU_ANH_DIR || '';

  // Các ca chạy SONG SONG 4 luồng (mỗi ca một ngữ cảnh riêng): `ca(...)` chỉ xếp hàng, chạy ở cuối — giữ dưới trần 120 giây của bộ kiểm.
  const hangCa = [];
  const ca = (...a) => { hangCa.push(a); return Promise.resolve(); };
  async function caThat(ten, { rong = 390, dn = true, gio = null, pos = {}, batCo = true } = {}, chay) {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    const t = await ctx.newPage();
    const loi = [];
    t.on('pageerror', (e) => loi.push(e.message));
    await t.clock.install({ time: new Date('2026-10-30T20:30:00+07:00') }); await t.clock.resume();
    await t.addInitScript(({ dn, gio }) => {
      try { sessionStorage.setItem('kh_da_xem_man_dau', '1'); } catch { /* bỏ qua */ }
      if (!sessionStorage.getItem('da_gieo')) { sessionStorage.setItem('da_gieo', '1'); if (dn) localStorage.setItem('kh_token', 'tok-A'); if (gio) localStorage.setItem('kh_gio', JSON.stringify(gio)); }
    }, { dn, gio });
    const P = { tt: 'cho_tra', vi: 100000, qr: { chuoi: '00020101021238570010A000000727', het_han: BAY('20:40:00') }, gh: { nhan_don: true, dang_mo: true, thong_bao: '' }, bg: BG, loiBg: null, goi: [], ...pos };
    t.P = P;
    t.dangGoi = 0; t.tongGoi = 0; // đếm yêu cầu mạng giả: `yen(t)` chờ tới khi hết yêu cầu và trang đã vẽ xong (thay chờ cố định)
    const xuLy = async (r) => {
      const req = r.request(), u = new URL(req.url()), p = u.pathname, pt = req.method();
      const json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: batCo ? goiBat : goiTat });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: KHUNG.replace('</head>', `<style>${css}</style></head>`) });
      const duong = p.slice('/api/kh'.length);
      let than = null; try { than = req.postDataJSON(); } catch { /* không thân */ }
      P.goi.push({ pt, duong, than });
      if (duong === '/gio-vang') return json(200, { success: true, dang_chay: false, bat_dau: null, ket_thuc: null, phan_tram: 0, mon: [] });
      if (duong === '/hang') return json(200, { success: true, data: [{ id: 2, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, gia_the: 199000, thu_tu: 1 }] });
      if (duong === '/gio-hoat-dong') return json(200, { success: true, bay_gio: BAY('20:30:00'), hom_nay: { mo: '08:00', dong: '22:00' }, mo_lai_luc: null, lich_tuan: [], ngay_nghi: [], ...P.gh });
      if (duong === '/menu' && P.menuCanDN && !/tok-A/.test(req.headers().authorization || '')) return json(401, { error: 'Cần đăng nhập', code: 'KH_PHIEN_SAI' });
      if (duong === '/menu') return json(200, { success: true, data: MENU_DS.map((m) => ({ ...m, ton_cu: false, ton_luc: null })) });
      const auth = req.headers().authorization || '';
      if (!/tok-A/.test(auth)) return json(401, { error: 'Cần đăng nhập', code: 'KH_PHIEN_SAI' });
      if (duong === '/toi') return json(200, { success: true, khach: { sdt: '0909123456', ten: 'Linh', ngay_tao: BAY('08:00:00'), qr: 'QR', hang: { id: 2, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, het_han: '2026-11-15T23:59:59' }, so_du_vi: P.vi } });
      if (duong === '/diem') return json(200, { success: true, points: 0, history: [] });
      if (duong === '/voucher') return json(200, { success: true, data: [], ma_khach_moi: [] });
      if (duong === '/gio/bao-gia') return P.loiBg ? json(409, P.loiBg) : json(200, P.bg);
      if (duong === '/don' && pt === 'POST') {
        if (P.matMangDon) return r.abort('internetdisconnected');
        if (P.don502) return r.fulfill({ status: 502, contentType: 'text/html', body: '<html>Bad gateway</html>' });
        if (P.thieuMa) return json(200, { success: true, ma: 'TQD42', tong: P.bg.tong, tien_trinh: 'cho_tra', qr: null });
        if (P.loiDon) return json(409, P.loiDon);
        if (than.cach_tra === 'vi' && than.pin !== '1357') return json(400, { error: 'Mã PIN không đúng, còn 4 lần thử', code: 'PIN_SAI' });
        if (than.cach_tra === 'vi') P.tt = 'da_tra';
        return json(200, { success: true, ma_don: 'TQD42', tong: P.bg.tong, giu_vi: than.cach_tra === 'vi' ? P.bg.tong : 0, con_lai: than.cach_tra === 'vi' ? 0 : P.bg.tong, tien_trinh: P.tt, qr: than.cach_tra === 'qr' ? P.qr : null, trung: false });
      }
      if (duong === '/don/TQD42/huy' && P.huyLoi) return json(409, P.huyLoi);
      if (duong === '/don/TQD42/huy') { P.tt = 'da_huy'; return json(200, { success: true }); }
      if (duong === '/don/TQD42') return json(200, { success: true, don: { ma: 'TQD42', ngay: BAY('20:31:00'), tong: P.bg.tong, tien_trinh: P.tt, qr: P.tt === 'cho_tra' ? P.qr : null, mon: [{ ma: 'TLB', ten: 'Trà Lục Bảo', so_luong: 2, don_gia: 27000, thanh_tien: 54000, ghi_chu: '' }] } });
      if (duong === '/don' && pt === 'GET') return json(200, { success: true, trang: 1, con_nua: false, data: [{ ma: 'TQD41', ngay: BAY('19:00:00'), tong: 81000, da_tra: 81000, trang_thai: 'completed', thanh_toan: 'paid' }] });
      if (duong === '/don/TQD41') return json(200, { success: true, don: { ma: 'TQD41', ngay: BAY('19:00:00'), tong: 81000, da_tra: 81000, trang_thai: 'completed', thanh_toan: 'paid', mon: [{ ma: 'TLB', ten: 'Trà Lục Bảo', so_luong: 3, don_gia: 27000, thanh_tien: 81000, ghi_chu: '' }, { ma: 'CU', ten: 'Món cũ', so_luong: 1, don_gia: 0, thanh_tien: 0, ghi_chu: '' }] } });
      return json(500, { error: 'chưa giả', code: 'LOI_GIA' });
    };
    await t.route(`${URL0}/**`, async (r) => { t.dangGoi++; t.tongGoi++; try { return await xuLy(r); } finally { t.dangGoi--; } });
    t.setDefaultTimeout(4000);
    try { await chay(t, loi, P); } catch (e) { k(`ca ${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } finally { await ctx.close(); }
  }
  const yen = async (t) => { let tong = -1, on = 0; for (let lan = 0; lan < 800 && on < 4; lan++) { await t.evaluate(() => new Promise((x) => requestAnimationFrame(() => requestAnimationFrame(x)))); on = !t.dangGoi && t.tongGoi === tong ? on + 1 : 0; tong = t.tongGoi; } if (on < 4) throw new Error('trang chưa yên sau 800 lượt'); }; // ổn định 4 lượt liền, hết trần thì báo (không bỏ qua lặng lẽ)
  const gop = async (t) => { await t.clock.runFor(650); await yen(t); }; // đồng hồ giả (runFor: bắn MỌI hẹn giờ trong khoảng, giữ khả năng đếm nhịp): qua nhịp gộp báo giá 600 ms (MS_GOP)
  const mo = async (t, duong, co = '100%') => { await t.goto(URL0 + duong); await t.waitForSelector('.phone'); await yen(t); await gop(t); if (co === '130%') await t.addStyleTag({ content: 'html{font-size:130%}' }); await yen(t); };
  const chu = (t, s) => t.locator(s).first().innerText();
  const dem = (P, pt, duong) => P.goi.filter((g) => g.pt === pt && (typeof duong === 'string' ? g.duong === duong : duong.test(g.duong))).length;
  const GIO2 = [{ ma: 'TLB', so_luong: 2, ghi_chu: '' }];

  await ca('luong-qr', { dn: false }, async (t, loi, P) => {
    await mo(t, '/mon/tra-luc-bao');
    await t.locator('.detail-qty-row .qty-ctrl button').nth(1).click();
    await t.locator('.detail-addcart').click(); await yen(t);
    k('E6.1 (QĐ 31.10) khách chưa đăng nhập thêm 2 món ở Trang món mở thẳng → về /menu (không nhảy giỏ), tab Giỏ hàng hiện số 2', /\/menu$/.test(t.url()) && (await chu(t, '.tab .tab-so')) === '2', t.url());
    await mo(t, '/giohang');
    k('A2/A5 dòng giỏ: tên món, giá hình dung 60.000đ (giá thường × 2); chưa có báo giá → "Tổng tiền sẽ hiện khi quán xác nhận"', /Trà Lục Bảo/.test(await chu(t, '.cart-item')) && /60\.000đ/.test(await chu(t, '.cart-item')) && /Tổng tiền sẽ hiện khi quán xác nhận/.test(await chu(t, '#cart')));
    await t.locator('#cart .checkout-btn').click(); await yen(t);
    k('A4/E6.2 Tiếp tục khi chưa đăng nhập → /dangnhap?tiep=%2Fthanhtoan', /\/dangnhap\?tiep=%2Fthanhtoan$/.test(t.url()), t.url());
    await t.evaluate(() => localStorage.setItem('kh_token', 'tok-A'));
    await mo(t, '/dangnhap?tiep=%2Fthanhtoan'); await yen(t);
    k('A4 đăng nhập xong → đúng màn Thanh toán, giỏ còn nguyên', /\/thanhtoan$/.test(t.url()) && (await chu(t, '.tab .tab-so')) === '2', t.url());
    const tien = await chu(t, '#checkout .card.bang-tien');
    k('E2/B5 bảng tiền = đúng số POS giả (99.000 / −12.345 / 87.654), không phải phép nhân 54.000 / phép trừ 86.655', /99\.000đ/.test(tien) && /−12\.345đ/.test(tien) && /87\.654đ/.test(tien) && !/54\.000đ/.test(tien), tien);
    const trang = await chu(t, '#checkout');
    // KH-MUA-2: POS giả của bài này không có /giao/cai-dat (như POS cũ) → chỉ "Lấy tại quầy" (luồng giao: thu_KHMUA2.js).
    k('B1 Lấy tại quầy (mặc định); POS không có /giao/* → không nút "Giao tận nơi"; không "Sắp có", không GHN; dòng đọc số đơn', !/Sắp có/.test(trang) && !/GHN/.test(trang) && (await t.locator('.mode-opt', { hasText: 'Giao tận nơi' }).count()) === 0 && /đọc số đơn/.test(trang) && /Lấy tại quầy/.test(await chu(t, '.mode-opt.active')));
    await t.locator('#checkout .checkout-btn').click(); await yen(t);
    const post = P.goi.filter((g) => g.pt === 'POST' && g.duong === '/don');
    k('B7 Xác nhận QR → 1 lần POST /don (cach_tra qr, cach_nhan tai_quan, không pin) → /don/TQD42', post.length === 1 && post[0].than.cach_tra === 'qr' && post[0].than.cach_nhan === 'tai_quan' && !('pin' in post[0].than) && /\/don\/TQD42$/.test(t.url()), JSON.stringify(post) + t.url());
    k('B7 QR hiện + đếm ngược tới het_han theo giờ POS (~10 phút)', (await t.locator('.the-qr svg').count()) === 1 && /(9:5\d|10:00)/.test(await chu(t, '#tracking')), await chu(t, '#tracking'));
    const truoc = dem(P, 'GET', '/don/TQD42');
    P.tt = 'da_tra';
    await t.clock.runFor(3100); await yen(t); // đồng hồ giả: tới lượt hỏi trạng thái kế tiếp (3 giây)
    k('B7 hỏi trạng thái mỗi 3 giây khi chờ trả', dem(P, 'GET', '/don/TQD42') > truoc);
    k('B7/C1 da_tra → hết QR, bước "Đã thanh toán" xong, số đơn to #TQD42, giỏ được dọn (tab hết số)', (await t.locator('.the-qr').count()) === 0 && /#TQD42/.test(await chu(t, '.pick-num')) && (await t.locator('.tl-step.done').count()) >= 2 && (await t.locator('.tab .tab-so').count()) === 0);
    k('luong-qr: Lỗi JS = 0', loi.length === 0, loi.join('|'));
  });

  await ca('vi-pin', { gio: GIO2 }, async (t, loi, P) => {
    await mo(t, '/thanhtoan');
    await yen(t); await t.locator('#checkout .switch').click();
    k('B3 ví hiện số dư /toi (100.000đ)', /100\.000đ/.test(await chu(t, '#checkout .the-vi')));
    await t.locator('#checkout .checkout-btn').click(); await yen(t);
    k('B3 trả ví → bảng PIN', (await t.locator('.pin-sheet').count()) === 1);
    await t.keyboard.type('1111'); await t.keyboard.press('Enter'); await yen(t);
    k('B6 PIN sai → hiện NGUYÊN lời POS, vẫn ở thanh toán', /Mã PIN không đúng, còn 4 lần thử/.test(await chu(t, '.pin-msg')) && /\/thanhtoan$/.test(t.url()));
    await t.keyboard.type('1357'); await t.keyboard.press('Enter'); await yen(t);
    const post = P.goi.filter((g) => g.pt === 'POST' && g.duong === '/don');
    k('B3 PIN đúng → thân có pin + cach_tra vi → sang Theo dõi đơn', post.length === 2 && post[1].than.pin === '1357' && post[1].than.cach_tra === 'vi' && /\/don\/TQD42$/.test(t.url()), t.url());
    const kho = await t.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }));
    k('B3 PIN không lưu ở localStorage / sessionStorage', !/1357|1111/.test(kho));
    k('vi-pin: Lỗi JS = 0', loi.length === 0, loi.join('|'));
  });

  await ca('vi-thieu', { gio: GIO2, pos: { vi: 50000 } }, async (t) => {
    await mo(t, '/thanhtoan');
    const vi = t.locator('#checkout .the-vi');
    await yen(t); await vi.locator('.switch').click(); await yen(t);
    k('B3 (v5 ví + QR) ví không đủ: bật được, nói rõ dùng hết số dư và còn thiếu 37.654đ (theo tổng POS)', /Dùng hết 50\.000đ trong ví, còn thiếu 37\.654đ/.test(await vi.innerText()), await vi.innerText());
    k('B3 (v5 ví + QR) phần còn thiếu vẫn trả bằng QR (nút "Trừ ví 50.000đ + QR 37.654đ")', /Trừ ví 50\.000đ \+ QR 37\.654đ/.test(await chu(t, '#checkout .nut-dat')), await chu(t, '#checkout .nut-dat'));
  });

  await ca('ngoai-gio', { gio: GIO2, pos: { gh: { nhan_don: false, dang_mo: true, thong_bao: 'Quán ngừng nhận đơn online, mở lại 07:00 ngày mai' } } }, async (t, loi, P) => {
    await mo(t, '/thanhtoan');
    k('B6 ngoài giờ (nhan_don false): nút Xác nhận khoá sẵn + câu thong_bao', /btn-disabled/.test(await t.locator('#checkout .checkout-btn').getAttribute('class')) && /mở lại 07:00 ngày mai/.test(await chu(t, '#checkout')));
    await t.locator('#checkout .checkout-btn').click({ force: true }); await yen(t);
    k('B6 ngoài giờ: bấm cũng không gửi POST /don', dem(P, 'POST', '/don') === 0);
  });

  await ca('het-hang', { gio: [{ ma: 'TLB', so_luong: 1, ghi_chu: '' }, { ma: 'HET', so_luong: 1, ghi_chu: '' }], pos: { loiBg: { error: 'Trà Hết đã hết hàng hôm nay', code: 'HET_HANG' } } }, async (t) => {
    await mo(t, '/giohang');
    k('A3 giỏ: món hết hàng được đánh dấu "Đã bán hết"; Tiếp tục khoá', /Đã bán hết/.test(await t.locator('.cart-item', { hasText: 'Trà Hết' }).innerText()) && /btn-disabled/.test(await t.locator('#cart .checkout-btn').getAttribute('class')));
    await t.evaluate(() => localStorage.setItem('kh_gio', '[{"ma":"TLB","so_luong":1,"ghi_chu":""}]')); // trên máy món còn bán, POS báo hết
    await mo(t, '/thanhtoan'); await gop(t);
    k('B6 POS trả HET_HANG → hiện nguyên câu error, nút Xác nhận khoá, không hiện tổng', /Trà Hết đã hết hàng hôm nay/.test(await chu(t, '#checkout')) && /btn-disabled/.test(await t.locator('#checkout .checkout-btn').getAttribute('class')) && /Tổng tiền sẽ hiện khi quán xác nhận/.test(await chu(t, '#checkout')));
  });

  await ca('qr-het-han', { gio: GIO2, pos: { qr: { chuoi: '0002', het_han: BAY('20:29:00') } } }, async (t, loi, P) => {
    await mo(t, '/thanhtoan');
    await t.locator('#checkout .checkout-btn').click(); await yen(t);
    k('B7 QR hết hạn chưa trả → "Tạo mã mới" + "Huỷ đơn"', /Tạo mã mới/.test(await chu(t, '#tracking')) && /Huỷ đơn/.test(await chu(t, '#tracking')));
    await t.locator('#tracking button', { hasText: 'Huỷ đơn' }).click(); await t.locator('.hoi-xoa .bn-xoa').click(); // KH-SUA-TONG-1 T-04: hỏi lại một lần trước khi huỷ
    await yen(t);
    k('C2 huỷ đơn chờ trả → POST /don/TQD42/huy đúng 1 lần, hiện "Đã huỷ"', dem(P, 'POST', '/don/TQD42/huy') === 1 && /Đã huỷ/.test(await chu(t, '#tracking')));
  });

  await ca('da-tra-goi-quan', { pos: { tt: 'dang_lam' } }, async (t, loi, P) => {
    await mo(t, '/don/TQD42');
    k('C1 mở thẳng /don/<ma>: bước "pha chế" là bước hiện tại, số đơn to', /pha chế/i.test(await chu(t, '.tl-step.cur')) && /#TQD42/.test(await chu(t, '.pick-num')));
    k('C2 đơn đã trả: không nút Huỷ đơn; chưa có số quán → ẩn nút gọi', (await t.locator('#tracking button', { hasText: 'Huỷ đơn' }).count()) === 0 && (await t.locator('a[href^="tel:"]').count()) === 0);
    const truoc = dem(P, 'GET', '/don/TQD42');
    await t.clock.runFor(10600); await yen(t); // đồng hồ giả: qua đúng một nhịp hỏi lại (10 giây)
    k('C1 hỏi lại mỗi 10 giây khi đơn chưa xong', dem(P, 'GET', '/don/TQD42') === truoc + 1, `${truoc} → ${dem(P, 'GET', '/don/TQD42')}`);
    P.tt = 'xong'; await t.clock.runFor(10600); await yen(t); const sau = dem(P, 'GET', '/don/TQD42'); await t.clock.runFor(10600); await yen(t);
    k('C1 đơn xong → thôi hỏi lại', dem(P, 'GET', '/don/TQD42') === sau);
  });

  await ca('dat-lai', {}, async (t) => {
    await mo(t, '/taikhoan/donhang');
    await t.locator('.reorder-btn').first().click(); await yen(t);
    k('C3 Đặt lại ở Lịch sử đơn → về giỏ, có 3 Trà Lục Bảo, báo 1 món không còn bán', /\/giohang$/.test(t.url()) && (await chu(t, '.tab .tab-so')) === '3' && /1 món không còn bán/.test(await t.locator('body').innerText()), t.url());
  });

  await ca('bam-doi-gop', { gio: GIO2 }, async (t, loi, P) => {
    await mo(t, '/giohang');
    await t.locator('.promo-box input').fill('GIAM10'); await t.locator('.promo-box button').click(); await gop(t);
    const bg = P.goi.filter((g) => g.duong === '/gio/bao-gia');
    k('B4 nhập mã → báo giá gửi ma_giam, giỏ hiện số POS; bảng tiền có dòng "Giảm giá" của POS', bg.length > 0 && bg[bg.length - 1].than.ma_giam === 'GIAM10' && /87\.654đ/.test(await chu(t, '#cart')) && /Giảm giá/.test(await chu(t, '#cart')));
    const n0 = dem(P, 'POST', '/gio/bao-gia');
    const sl0 = bg[bg.length - 1].than.mon[0].so_luong;
    const cong = t.locator('.cart-item .qty-ctrl button').nth(1);
    await cong.click(); await cong.click(); await cong.click(); await t.clock.runFor(700); await yen(t); // đồng hồ giả: qua nhịp gộp 600 ms
    const bg2 = P.goi.filter((g) => g.duong === '/gio/bao-gia'), them = dem(P, 'POST', '/gio/bao-gia') - n0, slCuoi = bg2[bg2.length - 1].than.mon[0].so_luong;
    k('B5 (KH-NHANH-2 C2) đổi số lượng 3 lần liền → đúng 2 lần hỏi thêm (lần đầu ngay + lần cuối), lần cuối mang số lượng cuối', them === 2 && slCuoi === sl0 + 3, `${them} · ${slCuoi}/${sl0}`);
    await mo(t, '/thanhtoan');
    await t.locator('#checkout .checkout-btn').dblclick(); await yen(t);
    k('B8 bấm đôi Xác nhận → đúng 1 POST /don', dem(P, 'POST', '/don') === 1, String(dem(P, 'POST', '/don')));
  });

  await ca('ma-khong-giam', { gio: GIO2, pos: { bg: { ...BG, giam: [] } } }, async (t) => {
    await mo(t, '/giohang');
    await t.locator('.promo-box input').fill('SAIMA'); await t.locator('.promo-box button').click(); await gop(t);
    k('B4 POS không giảm cho mã → không dòng giảm, không chữ "Đã áp dụng" (kết quả chỉ từ báo giá)', (await chu(t, '.promo-box button')) === 'Áp dụng' && !/Giảm giá|Đã áp dụng/.test(await chu(t, '#cart')), await chu(t, '#cart'));
  });

  await ca('vi-mat-mang', { gio: GIO2, pos: { matMangDon: true } }, async (t, loi, P) => {
    await mo(t, '/thanhtoan');
    await yen(t); await t.locator('#checkout .switch').click();
    await t.locator('#checkout .nut-dat').click(); await yen(t);
    await t.keyboard.type('1357'); await t.keyboard.press('Enter'); for (let i = 0; i < 4; i++) { await yen(t); await t.clock.runFor(2100); } await yen(t); // 3 lần tự gửi lại, mỗi lần chờ 2 giây
    k('B8 (v5) trả ví mà mất mạng: tự gửi lại CÙNG khoá 3 lần rồi đóng bảng PIN, báo "chưa rõ", nhắc xem Lịch sử đơn', (await t.locator('.pin-sheet').count()) === 0 && /Lịch sử đơn/.test(await chu(t, '#checkout')) && /chưa rõ kết quả/.test(await chu(t, '#checkout')) && dem(P, 'POST', '/don') === 4 && new Set(P.goi.filter((g) => g.pt === 'POST' && g.duong === '/don').map((g) => g.than.khoa_gui)).size === 1, String(dem(P, 'POST', '/don')));
    await t.locator('#checkout .nut-dat').click({ force: true }); await yen(t);
    k('B8 … nút Xác nhận KHOÁ (bấm lại không mở PIN, không gửi đơn thứ hai); có nút "Xem Lịch sử đơn"', /btn-disabled/.test(await t.locator('#checkout .nut-dat').getAttribute('class')) && (await t.locator('.pin-sheet').count()) === 0 && dem(P, 'POST', '/don') === 4 && (await t.locator('#checkout button', { hasText: 'Xem Lịch sử đơn' }).count()) === 1);
    await t.locator('#checkout button', { hasText: 'Xem Lịch sử đơn' }).click(); await yen(t);
    k('B8 … "Xem Lịch sử đơn" → /taikhoan/donhang', /\/taikhoan\/donhang$/.test(t.url()), t.url());
  });

  for (const [ten, pos] of [['502 không JSON', { don502: true }], ['trả lời thiếu ma_don', { thieuMa: true }]]) {
    await ca(`vi-${ten}`, { gio: GIO2, pos }, async (t, loi, P) => {
      await mo(t, '/thanhtoan');
      await yen(t); await t.locator('#checkout .switch').click();
      await t.locator('#checkout .nut-dat').click(); await yen(t);
      await t.keyboard.type('1357'); await t.keyboard.press('Enter'); for (let i = 0; i < 4; i++) { await yen(t); await t.clock.runFor(2100); } await yen(t); // 3 lần tự gửi lại, mỗi lần chờ 2 giây
      await t.locator('#checkout .nut-dat').click({ force: true }); await yen(t);
      k(`B8 (v5) trả ví, POS ${ten}: chưa rõ — tự gửi lại cùng khoá (1 + 3 lần), rồi đóng PIN, khoá nút, không gửi thêm`, (await t.locator('.pin-sheet').count()) === 0 && /chưa rõ kết quả/.test(await chu(t, '#checkout')) && /btn-disabled/.test(await t.locator('#checkout .nut-dat').getAttribute('class')) && dem(P, 'POST', '/don') === 4, String(dem(P, 'POST', '/don')));
    });
  }

  await ca('loi-biet-khong-khoa', { gio: GIO2, pos: { loiDon: { error: 'Quán vừa ngừng nhận đơn, mở lại 07:00', code: 'QUA_GIO_NHAN_DON' } } }, async (t, loi, P) => {
    await mo(t, '/thanhtoan');
    await t.locator('#checkout .checkout-btn').click(); await yen(t);
    k('B6 (v5 D1) POS báo QUA_GIO_NHAN_DON (chắc chưa tạo) → hiện nguyên câu, KHÔNG "chưa rõ", nút KHOÁ (quán ngừng nhận đơn)', /Quán vừa ngừng nhận đơn, mở lại 07:00/.test(await chu(t, '#checkout')) && !/chưa rõ kết quả/.test(await chu(t, '#checkout')) && /btn-disabled/.test(await t.locator('#checkout .nut-dat').getAttribute('class')) && dem(P, 'POST', '/don') === 1);
  });

  await ca('tao-ma-moi', { gio: GIO2, pos: { qr: { chuoi: '0002', het_han: BAY('20:29:00') } } }, async (t, loi, P) => {
    await mo(t, '/thanhtoan');
    await t.locator('#checkout .checkout-btn').click(); await yen(t);
    await t.locator('#tracking button', { hasText: 'Tạo mã mới' }).click(); await yen(t);
    k('B7 "Tạo mã mới": huỷ đơn cũ (1 lần) rồi về Thanh toán, giỏ còn nguyên', dem(P, 'POST', '/don/TQD42/huy') === 1 && /\/thanhtoan$/.test(t.url()) && (await chu(t, '.tab .tab-so')) === '2', t.url());
  });

  await ca('tao-ma-moi-loi', { gio: GIO2, pos: { qr: { chuoi: '0002', het_han: BAY('20:29:00') }, huyLoi: { error: 'Đơn đã được thanh toán, không huỷ được', code: 'DON_DA_TRA' } } }, async (t, loi, P) => {
    await mo(t, '/thanhtoan');
    await t.locator('#checkout .checkout-btn').click(); await yen(t);
    await t.locator('#tracking button', { hasText: 'Tạo mã mới' }).click(); await yen(t);
    k('B7 "Tạo mã mới" mà POS từ chối huỷ → ở lại Theo dõi đơn, hiện nguyên lời POS (không tạo đơn thứ hai)', /\/don\/TQD42$/.test(t.url()) && /Đơn đã được thanh toán, không huỷ được/.test(await chu(t, '#tracking')) && dem(P, 'POST', '/don') === 1, t.url());
  });

  await ca('khach-menu-can-dn', { dn: false, gio: GIO2, pos: { menuCanDN: true } }, async (t) => {
    await mo(t, '/giohang');
    k('A4 POS đòi đăng nhập mới cho xem menu: giỏ không báo "ngừng bán", Tiếp tục vẫn bấm được', !/ngừng bán|Không còn trong menu/.test(await chu(t, '#cart')) && !/btn-disabled/.test(await t.locator('#cart .checkout-btn').getAttribute('class')));
    await t.locator('#cart .checkout-btn').click(); await yen(t);
    k('A4 … → /dangnhap?tiep=%2Fthanhtoan', /\/dangnhap\?tiep=%2Fthanhtoan$/.test(t.url()), t.url());
  });

  await ca('co-tat-dat-lai', { batCo: false }, async (t) => {
    await mo(t, '/taikhoan/donhang');
    k('C3 cờ tắt: Lịch sử đơn KHÔNG có nút "Đặt lại" (đọc mon[].ma — trường dự kiến)', (await t.locator('.order-card').count()) === 1 && (await t.locator('.reorder-btn').count()) === 0);
  });

  await ca('co-tat', { dn: false, batCo: false }, async (t, loi, P) => {
    await mo(t, '/mon/tra-luc-bao');
    await t.locator('.detail-addcart').click(); await yen(t);
    k('D2 cờ tắt: giỏ vẫn dùng được', (await chu(t, '.tab .tab-so')) === '1');
    await t.evaluate(() => localStorage.setItem('kh_token', 'tok-A'));
    await mo(t, '/thanhtoan');
    const trang = await chu(t, '#checkout');
    k('D2/E6.3 cờ tắt: Thanh toán hiện "Đặt online sắp mở — mời bạn đặt tại quầy", không tổng tiền bịa', /Đặt online sắp mở — mời bạn đặt tại quầy/.test(trang) && /Tổng tiền sẽ hiện khi quán xác nhận/.test(trang) && !/Tổng cộng/.test(trang), trang);
    await t.locator('#checkout .checkout-btn').click({ force: true }); await yen(t);
    k('D2 cờ tắt: 0 lời gọi tới cửa đặt đơn (/gio/*, POST /don)', dem(P, 'POST', /^\/gio\//) === 0 && dem(P, 'POST', /^\/don/) === 0, JSON.stringify(P.goi.map((g) => g.duong)));
  });

  for (const rong of [360, 390, 430]) {
    for (const co of ['100%', '130%']) {
      await ca(`co-${rong}-${co}`, { rong, gio: [{ ma: 'TLB', so_luong: 2, ghi_chu: 'ít ngọt, nhiều đá, để riêng ly giúp mình nhé cảm ơn quán' }, { ma: 'HET', so_luong: 1, ghi_chu: '' }], pos: { tt: 'dang_lam' } }, async (t, loi) => {
        for (const d of ['/giohang', '/thanhtoan', '/don/TQD42']) {
          await mo(t, d, co);
          const o = await t.evaluate(() => { const s = document.querySelector('.screens'); return { tran: s.scrollWidth > s.clientWidth + 1, w: s.scrollWidth, c: s.clientWidth }; });
          k(`E1 ${rong}px · chữ ${co} · ${d}: không tràn ngang`, !o.tran, JSON.stringify(o));
          if (luuAnh && co === '100%') await t.screenshot({ path: path.join(luuAnh, `app_${d.split('/')[1]}_${rong}.png`), fullPage: false });
        }
        k(`E1 ${rong}px · chữ ${co}: Lỗi JS = 0`, loi.length === 0, loi.join('|'));
      });
    }
  }
  await Promise.all([...Array(4)].map(async () => { while (hangCa.length) await caThat(...hangCa.shift()); }));
  await trinh.close();
}
