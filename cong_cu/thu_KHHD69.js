#!/usr/bin/env node
// THỬ KH-HD69 — nối hợp đồng POS v67 + v68 + v69 (thư POS 25.12 CT-1b).
// Chỉ phần tĩnh (nạp thẳng hoaDon.js, chuongTrinh.js, api.js với fetch / kho giả) — không cần trình duyệt; ảnh màn ở viec/KH-HD69/so_anh/.
// Chạy: node cong_cu/thu_KHHD69.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const thu = async (ten, f) => { try { await f(); } catch (e) { k(`${ten} chạy không lỗi`, false, e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e); } };

function khoGia() {
  const m = new Map();
  return { getItem: (x) => (m.has(x) ? m.get(x) : null), setItem: (x, v) => m.set(x, String(v)), removeItem: (x) => m.delete(x), clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } };
}
globalThis.localStorage = khoGia();
globalThis.sessionStorage = khoGia();
globalThis.document = { visibilityState: 'visible', addEventListener: () => {}, querySelector: () => null };
let traLoi = () => ({ status: 200, body: { success: true } });
globalThis.fetch = async (url, o = {}) => { const r = await traLoi(String(url), o); return { ok: r.status >= 200 && r.status < 300, status: r.status, json: async () => r.body }; };

(async () => {
  console.log('A. Hợp đồng v69');
  const hd = docTho('thiet_ke/HOP_DONG_API_KH.md');
  const chep = docTho('viec/KH-HD69/hop_dong_v69.md');
  k('A1 thiet_ke/HOP_DONG_API_KH.md = bản chép v69 (viec/KH-HD69/hop_dong_v69.md) từng byte khi PHIEN_BAN 69; có Ghi chú v67 + v68 + nhật ký v69',
    /^PHIEN_BAN: 69$/m.test(chep) && (/^PHIEN_BAN: 69$/m.test(hd) ? hd === chep : +((/^PHIEN_BAN: (\d+)$/m.exec(hd) || [])[1]) > 69)
    && hd.includes('### Ghi chú v67') && hd.includes('### Ghi chú v68') && /- v69 · /.test(hd));

  console.log('B. Tờ hoá đơn — dòng chương trình (v69)');
  await thu('B', async () => {
    const H = await nap('src/hoaDon.js');
    k('B1 ct_giam thuộc nhóm tiền và là dòng GIẢM (vẽ màu giảm)', H.nhomHoaDon && H.nhomHoaDon('ct_giam') === 'tien' && H.laDongGiam('ct_giam') === true, H.loiNap);
    k('B2 ct_khong_diem thuộc nhóm điểm (không rơi vào khối Thanh toán như dòng lạ)', H.nhomHoaDon && H.nhomHoaDon('ct_khong_diem') === 'diem');
    const don = { hoa_don: [
      { loai: 'mon', trai: 'Trà A x1', phai: '40.000' }, { loai: 'gia_goc', trai: 'Giá gốc', phai: '40.000' }, { loai: 'ct_giam', trai: 'Chương trình Sinh nhật', phai: '−8.000' },
      { loai: 'tong', trai: 'Tổng', phai: '32.000' }, { loai: 'ct_khong_diem', trai: 'ĐƠN CHƯƠNG TRÌNH — KHÔNG TÍCH ĐIỂM', phai: '', dam: true },
    ] };
    const g = H.chiaDonGon ? H.chiaDonGon(don) : { tien: [], diem: [] };
    k('B3 chiaDonGon: ct_giam ở khối tiền ngay sau Giá gốc, giữ chữ / số POS', g.tien.map((d) => d.loai).join(',') === 'gia_goc,ct_giam,tong' && g.tien[1].phai === '−8.000' && g.tien[1].trai === 'Chương trình Sinh nhật');
    k('B4 chiaDonGon: ct_khong_diem ở khối Điểm, chữ đậm, không ở khối tiền', g.diem.length === 1 && g.diem[0].loai === 'ct_khong_diem' && g.diem[0].dam === true && !g.tien.some((d) => d.loai === 'ct_khong_diem'));
    const dj = docTho('src/pages/Don.jsx');
    k('B5 Don.jsx: dòng ct_khong_diem vẽ một dòng chữ POS (không qua mẫu số điểm dh.ct.diem.so)', /d\.loai === 'ct_khong_diem'\) return <div className="ct-dong ct-khong-diem"><b \{\.\.\.ndDau\('hd\.dong'\)\}>\{d\.trai\}<\/b><\/div>/.test(dj));
  });

  console.log('C. Chương trình (v69 — ảnh, hạn, kênh)');
  await thu('C', async () => {
    const C = await nap('src/chuongTrinh.js');
    const ds = C.docChuongTrinh ? C.docChuongTrinh({ data: [
      { ma: 'CT1', ten: 'Sinh nhật', mo_ta: 'Giảm', loai: 'sinh_nhat', dang_bat: true, kieu: 'nguoi', kenh: 'quay', anh: '/api/pos/chuong-trinh/anh/1/3', bat_dau: '2026-12-01', ket_thuc: '2027-01-31' },
      { ma: 'CT2', ten: 'Học sinh giỏi', loai: 'hoc_sinh_gioi', dang_bat: true, kenh: 'ca_hai', anh: null, ket_thuc: null },
      { ma: 'CT3', ten: 'Chỉ App', loai: 'khac', dang_bat: true, kenh: 'app', anh: '//evil.test/x.png' },
      { ma: 'CT4', ten: 'POS cũ', loai: 'khac', dang_bat: true },
    ] }, 'https://pos.test/') : [];
    k('C1 ảnh tương đối ghép sau gốc POS; null / dạng "//" → "" (dùng biểu tượng)', ds.length === 4 && ds[0].anh === 'https://pos.test/api/pos/chuong-trinh/anh/1/3' && ds[1].anh === '' && ds[2].anh === '' && ds[3].anh === '', C.loiNap || JSON.stringify(ds.map((c) => c.anh)));
    k('C2 ket_thuc YYYY-MM-DD → dd/mm/yyyy; null (không thời hạn) / thiếu → "" (không hiện dòng hạn)', ds[0] && ds[0].den === '31/01/2027' && ds[1].den === '' && ds[3].den === '' && C.ngayKetThuc('2027-1-5') === '' && C.ngayKetThuc(20270131) === '');
    k('C3 nhãn "Áp dụng tại quán": hiện với quay / ca_hai / thiếu kenh (POS cũ); ẩn chỉ khi kenh = app', ds[0] && ds[0].taiQuan === true && ds[1].taiQuan === true && ds[2].taiQuan === false && ds[3].taiQuan === true);
    const ud = docTho('src/pages/UuDai.jsx');
    k('C4 UuDai: ảnh thay biểu tượng khi có (ảnh lỗi → biểu tượng), dòng hạn qua nd(ud.ct.den) + data-nd, nhãn tại quán theo taiQuan',
      /ct\.anh && anhLoi !== ct\.anh \? <img className="ct-anh" src=\{ct\.anh\}[^>]*onError=\{\(\) => datAnhLoi\(ct\.anh\)\}/.test(ud) && /ct\.den && <div className="ct-den" \{\.\.\.ndDau\('ud\.ct\.den'\)\}>\{nd\('ud\.ct\.den', \{ ngay: ct\.den \}\)\}/.test(ud) && /\{ct\.taiQuan && <Chu k="ud\.ct\.apDung"/.test(ud));
    k('C5 ảnh chương trình giữ tỉ lệ (object-fit: cover, ô vuông)', /\.ct-anh\{[^}]*width:44px; height:44px; object-fit:cover/.test(docTho('src/giaoDien/chuong_trinh.css')));
  });

  console.log('D. Tài khoản bị quán khoá (v68 TK_BI_KHOA)');
  await thu('D', async () => {
    const A = await nap('src/api.js');
    if (A.loiNap) { k('D0 nạp api.js', false, A.loiNap); return; }
    let biKhoa = [], hetPhien = 0;
    if (typeof A.datKhiBiKhoa === 'function') A.datKhiBiKhoa((loi) => biKhoa.push(loi));
    A.datKhiHetPhien(() => { hetPhien++; });
    const CAU = 'Tài khoản của bạn đang bị quán tạm khoá.';
    const goiToi = async () => { try { await A.layToi(); return null; } catch (e) { return e; } };

    A.luuToken('tok-A');
    traLoi = () => ({ status: 403, body: { error: CAU, code: 'TK_BI_KHOA', khoa_den: '2026-12-27T00:00:00' } });
    let e = await goiToi();
    k('D1 403 TK_BI_KHOA có hạn → xoá token, gọi khiBiKhoa (KHÔNG khiHetPhien), câu = câu quán + "Mở lại lúc 00:00 27/12/2026."',
      !A.docToken() && biKhoa.length === 1 && hetPhien === 0 && e && e.code === 'TK_BI_KHOA' && e.message === `${CAU} Mở lại lúc 00:00 27/12/2026.` && biKhoa[0] === e, e && e.message);

    biKhoa = []; A.luuToken('tok-A');
    traLoi = () => ({ status: 403, body: { error: CAU, code: 'TK_BI_KHOA', khoa_den: null } });
    e = await goiToi();
    k('D2 khoa_den null (khoá tới khi quán mở) → chỉ câu của quán, không "tới"', !A.docToken() && biKhoa.length === 1 && e.message === CAU);

    biKhoa = []; A.luuToken('tok-A');
    traLoi = () => ({ status: 403, body: { error: 'Không được phép', code: 'KHONG_DU_QUYEN' } });
    e = await goiToi();
    k('D3 403 mã khác → GIỮ token, không đăng xuất (chặn nhầm)', A.docToken() === 'tok-A' && biKhoa.length === 0 && hetPhien === 0);

    biKhoa = [];
    traLoi = () => ({ status: 200, body: { success: true, tong: 30000, voucher_loi: [{ id: 1, code: 'VOUCHER_TK_KHOA', error: 'Voucher không dùng được' }] } });
    try { await A.baoGiaGio({ mon: [] }); } catch { /* không quan trọng */ }
    k('D4 VOUCHER_TK_KHOA trong voucher_loi[] (200) → KHÔNG đăng xuất người đang dùng', A.docToken() === 'tok-A' && biKhoa.length === 0);

    A.xoaToken(); biKhoa = [];
    traLoi = () => ({ status: 403, body: { error: CAU, code: 'TK_BI_KHOA', khoa_den: '2026-12-31T00:00:00' } });
    try { await A.dangNhapMatKhau('0900000000', 'x'); e = null; } catch (x) { e = x; }
    k('D5 đăng nhập mật khẩu đúng nhưng bị khoá (không token) → màn đăng nhập nhận câu quán + "tới …"; không gọi khiBiKhoa', e && e.code === 'TK_BI_KHOA' && e.message === `${CAU} Mở lại lúc 00:00 31/12/2026.` && biKhoa.length === 0);

    try { await A.xacMinh('0900000000', '123456'); e = null; } catch (x) { e = x; }
    k('D5b xac-minh mã đúng nhưng bị khoá → cùng câu, không gọi khiBiKhoa', e && e.code === 'TK_BI_KHOA' && e.message === `${CAU} Mở lại lúc 00:00 31/12/2026.` && biKhoa.length === 0);

    A.luuToken('tok-A'); biKhoa = [];
    traLoi = async () => { A.luuToken('tok-B'); return { status: 403, body: { error: CAU, code: 'TK_BI_KHOA', khoa_den: null } }; };
    await goiToi();
    k('D6 403 về MUỘN của token CŨ (đã đăng nhập khách khác) → không xoá phiên MỚI', A.docToken() === 'tok-B' && biKhoa.length === 0);

    A.luuToken('tok-A'); biKhoa = []; hetPhien = 0;
    traLoi = () => ({ status: 401, body: { error: 'Hết phiên', code: 'KH_TOKEN_SAI' } });
    await goiToi();
    k('D7 401 vẫn đi đường hết phiên cũ (khiHetPhien), không khiBiKhoa', !A.docToken() && hetPhien === 1 && biKhoa.length === 0);

    const app = docTho('src/App.jsx');
    k('D8 App.jsx: biKhoaTk giữ câu quán cho màn Đăng nhập (không chỉ thông báo nổi — màn mở có thể che), dọn như hết phiên, về /dangnhap; đăng ký qua datKhiBiKhoa',
      /const biKhoaTk = \(loi\) => \{ datLoiKhoa\(loi\.message\); donPhien\(\); thay\(taoDuongDan\('dangnhap'\)\); \};/.test(app) && /datKhiBiKhoa\(biKhoaTk\)/.test(app) && /loiDau=\{loiKhoa\}/.test(app));
    const dn = docTho('src/pages/DangNhap.jsx');
    k('D9 DangNhap: ô lỗi bắt đầu bằng câu khoá (useState(loiDau)), báo App đã đọc để lần sau vào không hiện lại; bị khoá lúc màn đang mở sẵn cũng nhận câu (theo dõi loiDau)', /const \[loi, datLoi\] = useState\(loiDau\)/.test(dn) && /if \(loiDau\) \{ datLoi\(loiDau\); if \(khiDocLoiDau\) khiDocLoiDau\(\); \} \}, \[loiDau\]\)/.test(dn));
  });

  console.log('E. Danh mục nội dung');
  await thu('E', async () => {
    const IDX = await nap('src/noiDung/nd/index.js');
    const ND = await nap('src/noiDung/nd.js');
    const dm = IDX.DANH_MUC || [];
    const co = (kh) => dm.find((m) => m.khoa === kh);
    k('E1 khoá mới có trong danh mục: loi.TK_BI_KHOA, loi.tkKhoaDen ({luc}), ud.ct.den ({ngay}), loiQuay.TK_BI_KHOA, loiQuay.VOUCHER_TK_KHOA',
      !!co('loi.TK_BI_KHOA') && /\{luc\}/.test((co('loi.tkKhoaDen') || {}).macDinh || '') && /\{ngay\}/.test((co('ud.ct.den') || {}).macDinh || '') && !!co('loiQuay.TK_BI_KHOA') && !!co('loiQuay.VOUCHER_TK_KHOA'), IDX.loiNap);
    k('E2 kiemDanhMuc(toàn danh mục) → không lỗi', ND.kiemDanhMuc && ND.kiemDanhMuc(dm).length === 0, ND.kiemDanhMuc ? ND.kiemDanhMuc(dm).slice(0, 2).join(' | ') : ND.loiNap);
  });

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
