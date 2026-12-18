#!/usr/bin/env node
// THỬ KH-DONG-Y-2 — hợp đồng TẠM DONG-Y-2 (POS chưa gộp): 5 cửa `POST /don`, `/nhan-diem`, `/nhan-ma-bill`, `/qua/:id/doi`, `/gift-card/nhap` trả 403 CHUA_DONG_Y
// khi khách chưa đồng ý bản Chính sách / Điều kiện đang áp dụng. Chủ quán chọn A (10.12 18:52): App hiện câu POS + mở màn đồng ý (ManDongY); đồng ý xong App TỰ làm lại
// đúng thao tác MỘT lần; "Để sau" → thao tác dừng, câu lỗi như thường, KHÔNG thoát phiên.
// Phần 1: api.js với fetch giả trong Node (luôn chạy) + đọc nguồn · Phần 2: App thật trong Chromium + POS giả (viec/KH-THU-TONG-1/pos_gia.js) —
// KHONG_TRINH_DUYET=1 hoặc không có Playwright → BỎ QUA (không tính hỏng). Chạy: node cong_cu/thu_KHDONGY2.js → dòng cuối "n đạt · m hỏng".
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
const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const thu = async (ten, f) => { try { await f(); } catch (e) { k(`${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } };
const cho = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (x) => JSON.stringify(x);
const khoGia = () => { const m = new Map(); return { getItem: (x) => (m.has(x) ? m.get(x) : null), setItem: (x, v) => m.set(x, String(v)), removeItem: (x) => m.delete(x), clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
globalThis.localStorage = khoGia();
globalThis.sessionStorage = khoGia();
globalThis.document = { visibilityState: 'visible', addEventListener: () => {}, querySelector: () => null };

let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }

const CAU_POS = 'Để tiếp tục, bạn cần đọc và đồng ý Chính sách của quán'; // hợp đồng v50: MỘT câu ở mọi cửa

(async () => {
  console.log('Phần 1 — api.js (fetch giả) + nguồn');
  const A = await nap('src/api.js');
  const H = await nap('src/hoiDongY.js');
  k('A0 có kho hỏi đồng ý src/hoiDongY.js (hoiDongY, traLoiDongY, docHoiDongY, ngheHoiDongY)', ['hoiDongY', 'traLoiDongY', 'docHoiDongY', 'ngheHoiDongY'].every((f) => typeof H[f] === 'function'), H.loiNap);
  const coDu = !A.loiNap && !H.loiNap && typeof H.ngheHoiDongY === 'function';
  if (coDu) {
    // fetch giả: hàng đợi trả lời; ghi mọi lượt { method, url, body }
    const hang = [], luot = [];
    const traLoi = (st, o) => ({ ok: st < 400, status: st, json: async () => o });
    globalThis.fetch = (url, o) => {
      luot.push({ url: String(url), method: o.method, body: o.body });
      const x = hang.shift() || { st: 200, o: { success: true } };
      return x.tre ? cho(x.tre).then(() => traLoi(x.st, x.o)) : Promise.resolve(traLoi(x.st, x.o));
    };
    const CDY = { st: 403, o: { error: CAU_POS, code: 'CHUA_DONG_Y' } };
    let soHoi = 0, traLoiTuDong = null; // traLoiTuDong: true / false / null (không tự trả lời)
    H.ngheHoiDongY(() => { const h = H.docHoiDongY(); if (h) { soHoi++; if (traLoiTuDong !== null) { const v = traLoiTuDong; setTimeout(() => H.traLoiDongY(v), 5); } } });
    const datLai = (traLoiDY) => { hang.length = 0; luot.length = 0; soHoi = 0; traLoiTuDong = traLoiDY; };
    A.luuToken('tk-A');

    const CUA = [
      ['POST /don', () => A.datDonApp({ khoa_gui: 'khoa-0123456789abcdef', mon: [{ ma: 'TLB', so_luong: 1 }], cach_tra: 'qr', tong_da_xem: 35000 }), '/api/kh/don'],
      ['POST /nhan-diem', () => A.nhanDiem('BILL123'), '/api/kh/nhan-diem'],
      ['POST /nhan-ma-bill', () => A.nhanMaBill('BILL123'), '/api/kh/nhan-ma-bill'],
      ['POST /qua/:id/doi', () => A.doiDiemApp(1, 'bam-xyz'), '/api/kh/qua/1/doi'],
      ['POST /gift-card/nhap', () => A.nhapTheQua('ABCDEFGHJKLM'), '/api/kh/gift-card/nhap'],
    ];
    for (const [ten, goi, duong] of CUA) {
      await thu(ten, async () => {
        datLai(true); hang.push(CDY, { st: 200, o: { success: true, kq: 'xong' } });
        const r = await goi();
        k(`A1 ${ten}: CHUA_DONG_Y → hỏi MỘT lần → đồng ý → gửi lại ĐÚNG MỘT lần cùng thân (cùng khoá chống trùng), trả kết quả lần 2`,
          soHoi === 1 && luot.length === 2 && luot.every((l) => l.url.endsWith(duong) && l.method === 'POST') && luot[0].body === luot[1].body && r && r.kq === 'xong', J({ soHoi, luot, r }));
        datLai(false); hang.push(CDY);
        let e = null; try { await goi(); } catch (x) { e = x; }
        k(`A2 ${ten}: "Để sau" → KHÔNG gửi lại, ném lỗi GỐC (code CHUA_DONG_Y, câu POS nguyên văn, 403)`,
          soHoi === 1 && luot.length === 1 && !!e && e.code === 'CHUA_DONG_Y' && e.message === CAU_POS && e.status === 403, J({ soHoi, n: luot.length, e: e && [e.code, e.message, e.status] }));
        datLai(true); hang.push(CDY, CDY);
        e = null; try { await goi(); } catch (x) { e = x; }
        k(`A3 ${ten}: POS vẫn CHUA_DONG_Y ở lần gửi lại → ném lỗi, KHÔNG hỏi lại, không gửi thêm (tối đa 1 lần)`, soHoi === 1 && luot.length === 2 && !!e && e.code === 'CHUA_DONG_Y', J({ soHoi, n: luot.length }));
      });
    }
    await thu('A4', async () => {
      for (const [st, code] of [[400, 'PIN_SAI'], [403, 'KHONG_DU_QUYEN'], [404, 'MA_KHONG_TON_TAI'], [500, 'LOI_MAY_CHU']]) {
        datLai(true); hang.push({ st, o: { error: 'x', code } });
        let e = null; try { await A.nhanDiem('X'); } catch (x) { e = x; }
        k(`A4 lỗi khác (${st} ${code}) → không mở màn đồng ý, không gửi lại`, soHoi === 0 && luot.length === 1 && !!e && e.code === code, J({ soHoi, n: luot.length }));
      }
    });
    await thu('A5', async () => {
      datLai(true); hang.push(CDY);
      let e = null; try { await A.baoGiaGio({ mon: [] }); } catch (x) { e = x; }
      datLai(true); hang.push(CDY);
      let e2 = null; try { await A.dongYChinhSach(1); } catch (x) { e2 = x; }
      datLai(true); hang.push(CDY);
      let e3 = null; try { await A.layToi(); } catch (x) { e3 = x; }
      k('A5 CHUA_DONG_Y ở cửa NGOÀI 5 cửa (báo giá, /toi/dong-y, GET /toi) → không hỏi, không gửi lại', soHoi === 0 && luot.length === 1 && [e, e2, e3].every((x) => x && x.code === 'CHUA_DONG_Y'), J({ soHoi }));
    });
    await thu('A6', async () => {
      datLai(null); hang.push(CDY, { st: 200, o: { success: true } });
      const p = A.nhanDiem('BILL123').then(() => 'ok', (x) => x.code);
      await cho(20);
      A.luuToken('tk-KHAC'); // cửa sổ khác đăng nhập khách khác / gia hạn trong lúc khách đọc màn đồng ý
      H.traLoiDongY(true);
      const kq = await p;
      A.luuToken('tk-A');
      k('A6 token đổi trong lúc hỏi → không tự gửi bằng phiên mới (ném lỗi gốc)', kq === 'CHUA_DONG_Y' && luot.length === 1, J({ kq, n: luot.length }));
      datLai(null); hang.push(CDY);
      const p2 = A.nhanDiem('BILL123').then(() => 'ok', (x) => x.code);
      await cho(20);
      A.xoaToken(); // đăng xuất / hết phiên
      H.traLoiDongY(true);
      const kq2 = await p2;
      A.luuToken('tk-A');
      k('A6 đăng xuất trong lúc hỏi → không gửi lại', kq2 === 'CHUA_DONG_Y' && luot.length === 1, J({ kq2, n: luot.length }));
      A.xoaToken();
      datLai(true); hang.push(CDY);
      let e = null; try { await A.nhanDiem('BILL123'); } catch (x) { e = x; }
      A.luuToken('tk-A');
      k('A6 không có token (POS vẫn trả CHUA_DONG_Y) → không mở màn đồng ý', soHoi === 0 && !!e && e.code === 'CHUA_DONG_Y', J({ soHoi }));
    });
    await thu('A7', async () => {
      datLai(null); hang.push(CDY, CDY, { st: 200, o: { success: true, a: 1 } }, { st: 200, o: { success: true, a: 2 } });
      const p1 = A.nhanDiem('M1').catch((x) => x), p2 = A.nhapTheQua('M2').catch((x) => x);
      await cho(30);
      const motHoi = soHoi === 1;
      H.traLoiDongY(true);
      const [r1, r2] = await Promise.all([p1, p2]);
      k('A7 hai lượt cùng gặp CHUA_DONG_Y → MỘT màn đồng ý, đồng ý xong cả hai tự gửi lại', motHoi && r1.success === true && r2.success === true && luot.length === 4, J({ soHoi, n: luot.length }));
    });
    await thu('A8', async () => {
      const bao = [];
      const go = A.theoDoiDangCho((b) => bao.push(b));
      datLai(null); hang.push(CDY, { st: 200, o: { success: true } });
      const p = A.nhanDiem('BILL123').catch(() => null);
      await cho(A.MS_TRE_CHO + 250);
      const trongLucHoi = bao.slice();
      H.traLoiDongY(true);
      await p; go();
      k('A8 lúc khách đọc màn đồng ý KHÔNG tính lượt chờ (vòng xoay không hiện, không che màn)', !trongLucHoi.includes(true), J(trongLucHoi));
    });
    await thu('A9', async () => {
      const D = await nap('src/datDon.js');
      const than = { khoa_gui: 'khoa-fedcba9876543210', mon: [{ ma: 'TLB', so_luong: 1 }], cach_tra: 'qr', tong_da_xem: 35000 };
      datLai(true); hang.push(CDY, { st: 200, o: { success: true, ma_don: 'A1001', so_hd: 'APP0016', tong: 35000, giu_vi: 0, con_lai: 35000, tien_trinh: 'cho_tra', qr: null, trung: false } });
      const don = await D.guiDonAnToan(than, { gui: A.datDonApp, cho: () => Promise.resolve() });
      const hai = luot.map((l) => JSON.parse(l.body).khoa_gui);
      k('A9 guiDonAnToan + POST /don: đồng ý → đơn A1001, đúng 2 lượt POST cùng khoa_gui (POS gặp lại khoá → không tạo đơn thứ hai)', don && don.ma === 'A1001' && hai.length === 2 && hai.every((x) => x === than.khoa_gui), J({ don, hai }));
      datLai(false); hang.push(CDY);
      let e = null; try { await D.guiDonAnToan(than, { gui: A.datDonApp, cho: () => Promise.resolve() }); } catch (x) { e = x; }
      k('A9 "Để sau" ở Thanh toán → guiDonAnToan ném lỗi CHUA_DONG_Y (loại "chưa tạo": màn xoá bản ghi gửi, hiện câu như lỗi thường), không tự gửi lại', !!e && e.code === 'CHUA_DONG_Y' && D.loaiLoi(e) === 'chua_tao' && luot.length === 1, J({ e: e && e.code, n: luot.length }));
    });
    await thu('A10', async () => {
      A.datDauKhach(() => globalThis.__chu);
      globalThis.__chu = 'chu-A';
      datLai(null); hang.push(CDY, { st: 200, o: { success: true } });
      const p = A.nhanDiem('BILL123').then(() => 'ok', (x) => x.code);
      await cho(20);
      A.luuToken('tk-A-moi'); // App tự gia hạn / đổi mật khẩu trong lúc khách đọc màn: token MỚI, CÙNG khách
      H.traLoiDongY(true);
      const kq = await p;
      k('A10 token đổi nhưng CÙNG khách (dấu vết kh_chu y như lúc gửi) → vẫn gửi lại sau khi đồng ý', kq === 'ok' && luot.length === 2, J({ kq, n: luot.length }));
      datLai(null); hang.push(CDY);
      const p2 = A.nhanDiem('BILL123').then(() => 'ok', (x) => x.code);
      await cho(20);
      A.luuToken('tk-B'); globalThis.__chu = 'chu-B'; // cửa sổ khác đăng nhập khách KHÁC
      H.traLoiDongY(true);
      const kq2 = await p2;
      k('A10 token đổi sang khách KHÁC → không gửi lại', kq2 === 'CHUA_DONG_Y' && luot.length === 1, J({ kq2, n: luot.length }));
      A.datDauKhach(() => null); A.luuToken('tk-A');
    });
    await thu('A11', async () => {
      datLai(null); hang.push({ ...CDY, tre: 60 }, { st: 200, o: { success: true } });
      const p = A.nhanDiem('BILL123').then(() => 'ok', (x) => x.code);
      await cho(10);
      H.baoDaDongY(); // khách vừa đồng ý (màn mở App / trang Chính sách) khi lệnh còn đang bay
      const kq = await p;
      k('A11 403 CHUA_DONG_Y về MUỘN của lệnh gửi TRƯỚC lúc khách vừa đồng ý → gửi lại thẳng, KHÔNG mở màn lần hai', kq === 'ok' && soHoi === 0 && luot.length === 2, J({ kq, soHoi, n: luot.length }));
    });
    await thu('A12', async () => {
      const ghi = [];
      const tuy = (tl) => ({ khiCho: () => ghi.push(['cho', H.docHoiDongY() === null]), truocGuiLai: () => { ghi.push(['lai']); return tl; } });
      datLai(true); hang.push(CDY, { st: 200, o: { success: true, ma_don: 'A1' } });
      await A.datDonApp({ khoa_gui: 'k1' }, tuy(true));
      k('A12 POST /don: khiCho gọi TRƯỚC khi mở màn đồng ý, truocGuiLai ngay trước lần gửi lại', J(ghi) === J([['cho', true], ['lai']]) && luot.length === 2, J(ghi));
      ghi.length = 0; datLai(true); hang.push(CDY);
      let e = null; try { await A.datDonApp({ khoa_gui: 'k2' }, tuy(false)); } catch (x) { e = x; }
      k('A12 truocGuiLai trả false (đã có lần gửi chưa rõ khác) → không gửi lại, ném lỗi gốc', !!e && e.code === 'CHUA_DONG_Y' && luot.length === 1 && J(ghi) === J([['cho', true], ['lai']]), J(ghi));
      ghi.length = 0; datLai(false); hang.push(CDY);
      e = null; try { await A.datDonApp({ khoa_gui: 'k3' }, tuy(true)); } catch (x) { e = x; }
      k('A12 "Để sau" → khiCho có, truocGuiLai KHÔNG', !!e && J(ghi) === J([['cho', true]]), J(ghi));
      const D = await nap('src/datDon.js');
      const nhan = [];
      datLai(true); hang.push({ st: 500, o: { error: 'x', code: 'LOI_MAY_CHU' } }, CDY, { st: 200, o: { success: true, ma_don: 'A9', so_hd: 'H', tong: 1, giu_vi: 0, con_lai: 1, tien_trinh: 'cho_tra', qr: null, trung: false } });
      await D.guiDonAnToan({ khoa_gui: 'k4' }, { gui: (t, x) => { nhan.push(x ? 'co' : 'khong'); return A.datDonApp(t, x); }, cho: () => Promise.resolve(), dongY: tuy(true) });
      k('A12 guiDonAnToan đưa khiCho / truocGuiLai CHỈ ở lần gửi đầu (403 sau một lần chưa rõ không chứng minh chưa tạo → bản ghi giữ)', J(nhan) === J(['co', 'khong']), J(nhan));
    });
  }

  await thu('A13', async () => {
    const L = await nap('src/luongDangNhap.js');
    const CS = await nap('src/chinhSach.js');
    const kq = L.buocSauLoiXacMinh ? L.buocSauLoiXacMinh({ code: 'CHUA_DONG_Y', status: 403 }, 'thongtin') : null;
    const t = L.truongThem ? L.truongThem('chi', '', '', true) : null;
    k('A13 v50 đăng ký khách MỚI gặp CHUA_DONG_Y → ở nguyên bước "Thông tin của bạn" (không coi là hết hạn mã), form hiện câu POS; ô đã tích → thân có dong_y_chinh_sach = PHIEN_BAN_CHINH_SACH',
      !!kq && kq.buoc === 'thongtin' && kq.hetHan === false && !!t && t.dong_y_chinh_sach === CS.PHIEN_BAN_CHINH_SACH, L.loiNap || J({ kq, t }));
    k('A13 xac-minh KHÔNG đi qua màn đồng ý chung (không token — không có POST /toi/dong-y): không thuộc CUA_CAN_DONG_Y', !/xac-minh/.test((boCT(docTho('src/api.js')).match(/const CUA_CAN_DONG_Y[^\n]*/) || [''])[0]));
  });

  console.log('  — nguồn');
  const api = boCT(docTho('src/api.js'));
  k('N1 (luật KH-NHAP-MA-2) api.js: MỘT chỗ chung trong goi — 6 cửa CUA_CAN_DONG_Y (thêm nhap-ma-bill v61), hỏi qua hoiDongY, vẫn đúng 2 chữ fetch( (không đường gọi mạng mới)',
    /const CUA_CAN_DONG_Y = \/\^\\\/\(don\|nhan-diem\|nhan-ma-bill\|nhap-ma-bill\|gift-card\\\/nhap\|qua\\\/\[\^\/\]\+\\\/doi\)\$\//.test(api) && /await hoiDongY\(e\)/.test(api) && (api.match(/\bfetch\(/g) || []).length === 2, (api.match(/const CUA_CAN_DONG_Y[^\n]*/) || [])[0]);
  const app = boCT(docTho('src/App.jsx'));
  k('N2 App.jsx: đọc kho hỏi đồng ý; màn đồng ý của thao tác (loiPos, Để sau = traLoiDongY(false), đồng ý = traLoiDongY(true)) đứng TRƯỚC màn mở App',
    /useSyncExternalStore\(ngheHoiDongY, docHoiDongY\)/.test(app) && /\{dangNhap && hoiDY && <ManDongY[^>]*loiPos=\{hoiDY\.loi\} deSau=\{\(\) => traLoiDongY\(false\)\} khiDongY=\{\(\) => traLoiDongY\(true\)\} \/>\}/.test(app)
    && /\{dangNhap && !hoiDY && canHoiDongY\(khachToi\)/.test(app));
  k('N3 App.jsx: dọn phiên (đăng xuất / 401) → traLoiDongY(false) — lượt đang chờ dừng, không gửi lại', /const donPhien = \(\) => \{ traLoiDongY\(false\)/.test(app));
  const mdy = boCT(docTho('src/components/ManDongY.jsx'));
  k('N4 ManDongY: câu POS trên cùng (role=alert, data-nd dy.pos / mục lời dự phòng — N11), lớp dy-tren, dungDongY(khiDongY) gọi khiXong sau gopToi',
    /loiPos && <div className="nt-state dy-cau" role="alert">/.test(mdy) && /'dy\.pos'/.test(mdy) && /dy-tren/.test(mdy)
    && /gopToi\(cuaToi[\s\S]*?cuaToi\.layMoi\(\);\s*baoDaDongY\(\);\s*if \(khiXong\) khiXong\(\);/.test(mdy));
  const css = boCT(docTho('src/giaoDien/chinh_sach.css'));
  const zTren = Number((/\.dy-man\.dy-tren\{ z-index:(\d+);/.exec(css) || [])[1]);
  const zPin = Number((/\.pin-sheet\{ z-index:(\d+);/.exec(docTho('src/giaoDien/demo_1.css')) || [])[1]);
  const zSheet = Number((/\.sheet\{[^}]*z-index:(\d+);/.exec(docTho('src/giaoDien/demo_1.css')) || [])[1]);
  k('N5 màn đồng ý của thao tác nổi TRÊN bảng (.sheet), bảng PIN, dải báo (z-index)', zTren > zPin && zTren > zSheet && zTren > 95, J({ zTren, zPin, zSheet }));
  const IDX = await nap('src/noiDung/nd/index.js');
  const muc = IDX.DANH_MUC ? IDX.DANH_MUC.find((m) => m.khoa === 'dy.pos') : null;
  k('N6 danh mục: dy.pos là mục KHOÁ "Lấy từ POS" (nhóm A — câu POS nguyên văn) ở nhóm màn Đồng ý chính sách; loi.CHUA_DONG_Y (dự phòng) có sẵn',
    !!muc && muc.khoaBoi === 'pos' && muc.man === 'Đồng ý chính sách' && !!IDX.DANH_MUC.find((m) => m.khoa === 'loi.CHUA_DONG_Y'), IDX.loiNap || J(muc));
  const tt = boCT(docTho('src/pages/ThanhToan.jsx'));
  k('N8 Thanh toán: CHUA_DONG_Y ở lần gửi đầu của đơn MỚI → xoá bản ghi trong lúc hỏi, ghi lại đúng bản ghi trước khi gửi lại; lỗi chỉ xoá bản ghi của chính lần gửi',
    /khiCho: \(\) => \{ const l = lanGui\.current; if \(l && !l\.cu && conChuaRo\(docGuiDo\(\), l\.ghi\.khoa_gui\)\) \{ ghiGuiDo\(null\); l\.daXoa = true; \} \}/.test(tt)
    && /ghiGuiDo\(l\.ghi\); l\.daXoa = false;/.test(tt) && /dongY: dongYDon\.current/.test(tt) && /if \(conChuaRo\(docGuiDo\(\), ghi\.khoa_gui\)\) ghiGuiDo\(null\);/.test(tt));
  k('N9 (soát vòng 2) Thanh toán: trong lúc chờ đồng ý đã có bản ghi KHOÁ KHÁC (kể cả đã có ma_don — cửa sổ khác vừa đặt xong) → thôi gửi, vẽ lại theo luồng chặn có sẵn (không báo lỗi đồng ý); nhánh PIN chỉ xoá bản ghi của chính lần gửi',
    /if \(g && g\.khoa_gui !== l\.ghi\.khoa_gui\) \{ l\.biChan = true; return false; \}/.test(tt) && /if \(lanGui\.current && lanGui\.current\.ghi === ghi && lanGui\.current\.biChan\) \{ datMoPin\(null\); ve\(\(x\) => x \+ 1\); return; \}/.test(tt)
    && /if \(MA_PIN\.includes\(e\.code\)\) \{ if \(!cu && conChuaRo\(docGuiDo\(\), ghi\.khoa_gui\)\) ghiGuiDo\(null\); throw e; \}/.test(tt));
  k('N13 (KH-DONG-Y-2b) gửi lại đơn cũ: đồng ý xong mà bản ghi không còn là lần gửi chưa rõ đó → thôi gửi (luồng chặn sẵn có)',
    /if \(l && l\.cu && !conChuaRo\(docGuiDo\(\), l\.ghi\.khoa_gui\)\) \{ l\.biChan = true; return false; \}/.test(tt));
  k('N10 v50 "Luật 4xx": gửi lại đúng đơn cũ (cu) gặp CHUA_DONG_Y mà khách "Để sau" → GIỮ bản ghi (đơn cũ có thể đã có)', /if \(cu && e\.code === 'CHUA_DONG_Y'\) \{ datMoPin\(null\); datThongBao\(e\.message\); return; \}/.test(tt)
    && tt.indexOf("cu && e.code === 'CHUA_DONG_Y'") < tt.indexOf('if (conChuaRo(docGuiDo(), ghi.khoa_gui)) ghiGuiDo(null);'));
  const DD = await nap('src/dinhDang.js');
  const kl = DD.khoaLoiTheoCode ? [DD.khoaLoiTheoCode('CHUA_DONG_Y', CAU_POS), DD.khoaLoiTheoCode('CHUA_DONG_Y', ''), DD.khoaLoiTheoCode('CHUA_DONG_Y', undefined)] : null;
  k('N11 câu trên màn đồng ý gắn khoá theo dinhDang.khoaLoiTheoCode (CÙNG thứ tự loiTheoCode): lời POS → null (dy.pos 🔒); không lời → loi.CHUA_DONG_Y; loiTheoCode không đổi kết quả',
    /const dauCauPos = \(e\) => ndDau\(khoaLoiTheoCode\(e && e\.code, e && e\.duLieu && e\.duLieu\.error\) \|\| 'dy\.pos'\);/.test(mdy) && !!kl && kl[0] === null && /^loi\.CHUA_DONG_Y(_DK)?$/.test(kl[1]) && kl[1] === kl[2]
    && DD.loiTheoCode('CHUA_DONG_Y', CAU_POS) === CAU_POS && DD.loiTheoCode('CHUA_DONG_Y', '') === DD.loiTheoCode('CHUA_DONG_Y') && !!DD.loiTheoCode('CHUA_DONG_Y', '') && DD.loiTheoCode('X_LA', 'Lời lạ') === 'Lời lạ', J(kl));
  const ctp = await nap('src/kiemKhop/canTuPos.js');
  const dongCtp = ctp.CAN_TU_POS ? ctp.CAN_TU_POS.find((d) => d.ma === 'dong_y_bat_buoc') : null;
  k('N12 canTuPos: dòng dong_y_bat_buoc (DONG-Y-2, co: true)', !!dongCtp && dongCtp.co === true && dongCtp.viec_pos === 'DONG-Y-2', ctp.loiNap || J(dongCtp));
  const pg = docTho('viec/KH-THU-TONG-1/pos_gia.js');
  k('N7 POS giả: banBatBuoc → 5 cửa trả 403 CHUA_DONG_Y', /const CUA_DONG_Y = \['POST \/don', 'POST \/nhan-diem', 'POST \/nhan-ma-bill', 'POST \/qua\/:id\/doi', 'POST \/gift-card\/nhap'\]/.test(pg) && /code: 'CHUA_DONG_Y'/.test(pg));

  console.log('Phần 2 — App thật trong Chromium + POS giả');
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

// ───────────── Phần 2 ─────────────
const SDT = '0909123456';
const BAT_DQ = JSON.stringify({ so_ban: 1, gia_tri: { 'hien.dq': true } }); // bật Đổi điểm lấy quà (mặc định tắt)

// Số bản chính sách App đang dùng (KH-CS-2-BAT 19:30 12.12: 1 → 2) — các ca trình duyệt theo số này, không ghi cứng 1.
const PB = Number((/export const PHIEN_BAN_CHINH_SACH = (\d+);/.exec(docTho('src/chinhSach.js')) || [])[1]) || 1;
async function trinhDuyet(pw) {
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const anhDir = process.env.LUU_ANH_DIR || '';
  const doi = async (t, fn, ms = 12000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn().catch(() => false)) return true; await t.waitForTimeout(60); } return false; };
  const chu = (t, sel) => t.locator(sel).first().innerText().catch(() => '');
  const url = (t) => t.evaluate(() => location.pathname + location.search);
  const dem = (pos, duong) => pos.goi.filter((g) => g.pt === 'POST' && (duong instanceof RegExp ? duong.test(g.duong) : g.duong === duong)).length;
  const manDY = '.dy-man.dy-tren';
  async function may(ten, chay, { nd = BAT_DQ, dn = true } = {}) {
    const pos = taoPos();
    if (nd) { pos.nd.ban.push({ ...JSON.parse(nd), so_ban: 1 }); pos.nd.dangChay = 1; } // kho nội dung giả cũng chạy bản có hien.dq (App hỏi bản mới khi mở)
    const ctx = await trinh.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
    const tk = dn ? pos.capToken(SDT) : '';
    await ctx.addInitScript(({ tk, nd }) => {
      if (sessionStorage.getItem('da_gieo')) return;
      sessionStorage.setItem('da_gieo', '1');
      localStorage.setItem('kh_ngay_man_dau', '2026-12-09');
      if (tk) localStorage.setItem('kh_token', tk);
      if (nd) localStorage.setItem('kh_nd_ban', nd);
    }, { tk, nd });
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(12000);
    const loiTrang = [];
    t.on('pageerror', (e) => loiTrang.push(e.message));
    try { await chay({ t, pos, kh: pos.khach.get(SDT), ctx }); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loiTrang.length === 0, loiTrang[0]);
    await ctx.close();
  }
  const batChan = (pos, kh, ban = PB) => { kh.dong_y = 0; pos.tinh.banBatBuoc = ban; pos.tinh.cauDongY = null /* lời mặc định của POS giả = câu v50 */; }; // POS vừa bật bản bắt buộc khi App đang mở
  const boBangQua = async (t) => { await t.locator('.sheet.show').getByText('Để sau', { exact: true }).click({ timeout: 2500 }).catch(() => {}); };
  const dongY = async (t) => { await t.locator(manDY).getByText('Đồng ý và tiếp tục', { exact: true }).click(); };
  const deSau = async (t) => { await t.locator(manDY).getByText('Để sau', { exact: true }).click(); };
  const coCauPos = (t) => doi(t, async () => (await chu(t, `${manDY} .dy-cau`)).includes(CAU_POS));

  // ── 1. POST /don từ Thanh toán: đồng ý → tự đặt, MỘT đơn ──
  await may('B1 /don đồng ý', async ({ t, pos, kh }) => {
    await t.goto(URL0 + '/mon/tra-luc-bao'); await boBangQua(t); await t.locator('.detail-addcart').waitFor(); await t.click('.detail-addcart');
    await doi(t, async () => !/\/mon\//.test(await url(t)));
    await t.goto(URL0 + '/thanhtoan'); await boBangQua(t); await t.locator('.nut-dat').waitFor();
    if (await t.locator('.the-vi .switch.on').count()) await t.click('.the-vi');
    await doi(t, async () => /QR/.test(await chu(t, '.nut-dat')));
    batChan(pos, kh);
    await t.click('.nut-dat');
    k('B1 Thanh toán → POS trả CHUA_DONG_Y → mở màn đồng ý, câu POS hiện nguyên văn', await coCauPos(t));
    k('B1 vòng xoay chờ không che màn đồng ý', (await t.locator('.cho-xoay.cho-giua').count()) === 0);
    if (anhDir) { fs.mkdirSync(anhDir, { recursive: true }); await t.screenshot({ path: path.join(anhDir, 'man_dong_y_tu_thanh_toan_390.png') }); }
    await dongY(t);
    k('B1 đồng ý → App tự đặt lại: tới Theo dõi đơn A1001, POS có ĐÚNG MỘT đơn', await doi(t, async () => (await url(t)) === '/don/A1001') && kh.don.length === 1);
    const hai = pos.goi.filter((g) => g.pt === 'POST' && g.duong === '/don').map((g) => g.than.khoa_gui);
    k('B1 đúng 2 lượt POST /don (403 rồi gửi lại) cùng khoa_gui; 1 lượt POST /toi/dong-y { phien_ban: PHIEN_BAN_CHINH_SACH }', hai.length === 2 && hai[0] === hai[1] && dem(pos, '/toi/dong-y') === 1 && kh.dong_y === PB, J({ hai, dy: dem(pos, '/toi/dong-y') }));
    k('B1 màn đồng ý đóng', (await t.locator('.dy-man').count()) === 0);
  });

  // ── 2. POST /don: "Để sau" → dừng, câu lỗi, vẫn đăng nhập, không đơn ──
  await may('B2 /don để sau', async ({ t, pos, kh }) => {
    await t.goto(URL0 + '/mon/tra-luc-bao'); await boBangQua(t); await t.locator('.detail-addcart').waitFor(); await t.click('.detail-addcart');
    await doi(t, async () => !/\/mon\//.test(await url(t)));
    await t.goto(URL0 + '/thanhtoan'); await boBangQua(t); await t.locator('.nut-dat').waitFor();
    if (await t.locator('.the-vi .switch.on').count()) await t.click('.the-vi');
    batChan(pos, kh);
    await t.click('.nut-dat');
    await coCauPos(t);
    await deSau(t);
    await t.waitForTimeout(500);
    k('B2 "Để sau" → màn đóng, KHÔNG gửi lại (1 lượt POST /don), không đơn', (await t.locator(manDY).count()) === 0 && dem(pos, '/don') === 1 && kh.don.length === 0);
    k('B2 vẫn đăng nhập, vẫn ở Thanh toán; câu POS hiện như lỗi thường; bản ghi gửi đã xoá',
      (await url(t)) === '/thanhtoan' && await t.evaluate(() => !!localStorage.getItem('kh_token') && !localStorage.getItem('kh_don_gui')) && (await chu(t, '.screen.active')).includes(CAU_POS));
  });

  const veThanhToan = async (t, vi = false) => {
    await t.goto(URL0 + '/mon/tra-luc-bao'); await boBangQua(t); await t.locator('.detail-addcart').waitFor(); await t.click('.detail-addcart');
    await doi(t, async () => !/\/mon\//.test(await url(t)));
    await t.goto(URL0 + '/thanhtoan'); await boBangQua(t); await t.locator('.nut-dat').waitFor();
    if (!!(await t.locator('.the-vi .switch.on').count()) !== vi) await t.click('.the-vi');
    await doi(t, async () => (vi ? /Trừ ví/ : /QR/).test(await chu(t, '.nut-dat')));
  };
  const banGhi = (t) => t.evaluate(() => localStorage.getItem('kh_don_gui'));

  // ── 8. (soát vòng 1, lỗi 1) tải lại trang lúc màn đồng ý đang mở → không kẹt "chưa rõ", đặt lại được ──
  await may('B8 tải lại lúc đang hỏi', async ({ t, pos, kh }) => {
    await veThanhToan(t);
    batChan(pos, kh);
    await t.click('.nut-dat');
    await coCauPos(t);
    k('B8 POS trả CHUA_DONG_Y (chắc chưa tạo) → trong lúc khách đọc màn đồng ý, bản ghi lần gửi (kh_don_gui) đã xoá', (await banGhi(t)) === null, await banGhi(t));
    kh.dong_y = PB; pos.tinh.banBatBuoc = 0; // khách đồng ý ở nơi khác (vd quầy / máy khác) rồi mở lại App
    await t.reload(); await boBangQua(t); await t.locator('.nut-dat').waitFor();
    await t.waitForTimeout(400);
    k('B8 tải lại → Thanh toán KHÔNG báo "Lần đặt trước chưa rõ kết quả", nút đặt dùng được', !/chưa rõ kết quả/.test(await chu(t, '.screen.active')) && await t.locator('.nut-dat').isEnabled());
    if (await t.locator('.the-vi .switch.on').count()) await t.click('.the-vi');
    await doi(t, async () => /QR/.test(await chu(t, '.nut-dat')));
    await t.click('.nut-dat');
    k('B8 đặt lại → Theo dõi đơn, POS có ĐÚNG MỘT đơn (lần 403 không tạo gì)', await doi(t, async () => /^\/don\//.test(await url(t))) && kh.don.length === 1 && dem(pos, '/don') === 2, J({ don: kh.don.length, n: dem(pos, '/don') }));
  });

  // ── 9. ví + PIN gặp CHUA_DONG_Y: màn đồng ý trên bảng PIN; đồng ý → trừ ví MỘT lần ──
  await may('B9 ví + PIN', async ({ t, pos, kh }) => {
    await veThanhToan(t, true);
    const duTruoc = kh.so_du_vi;
    batChan(pos, kh);
    await t.click('.nut-dat'); await t.locator('.pin-sheet').waitFor(); await t.keyboard.type('1357'); await t.keyboard.press('Enter');
    k('B9 nhập PIN → POS trả CHUA_DONG_Y → màn đồng ý nổi trên bảng PIN', await coCauPos(t) && await t.locator(manDY).isVisible());
    await dongY(t);
    const xong = await doi(t, async () => /^\/don\//.test(await url(t)) && kh.don.length === 1);
    const ds = pos.goi.filter((g) => g.pt === 'POST' && g.duong === '/don').map((g) => [g.than.khoa_gui, g.than.cach_tra, g.than.pin]);
    k('B9 đồng ý → tự đặt trả ví MỘT đơn (2 lượt cùng khoa_gui + PIN), ví trừ một lần', xong && ds.length === 2 && J(ds[0]) === J(ds[1]) && ds[0][1] === 'vi' && kh.don[0].cach_tra === 'vi' && kh.so_du_vi === duTruoc - kh.don[0].tong, J({ ds, du: kh.so_du_vi }));
  });

  // ── 10. hết phiên (401) lúc đang hỏi: đồng ý → POST /toi/dong-y 401 → thoát phiên, KHÔNG gửi lại đơn ──
  await may('B10 401 lúc đang hỏi', async ({ t, pos, kh }) => {
    await veThanhToan(t);
    batChan(pos, kh);
    await t.click('.nut-dat');
    await coCauPos(t);
    pos.tinh.hetPhien = true;
    await dongY(t);
    k('B10 401 → màn đồng ý đóng, về /dangnhap?tiep=%2Fthanhtoan, token xoá; không gửi lại đơn, không đơn, không bản ghi "chưa rõ"',
      await doi(t, async () => (await url(t)) === '/dangnhap?tiep=%2Fthanhtoan') && (await t.locator('.dy-man').count()) === 0 && dem(pos, '/don') === 1 && kh.don.length === 0
      && await t.evaluate(() => !localStorage.getItem('kh_token') && !localStorage.getItem('kh_don_gui')), J({ url: await url(t), n: dem(pos, '/don') }));
  });

  // ── 11. (soát vòng 2) hai cửa sổ: cửa sổ 1 đang hỏi đồng ý, cửa sổ 2 đặt xong đơn B → cửa sổ 1 đồng ý KHÔNG gửi đơn A, bản ghi B còn nguyên ──
  await may('B11 hai cửa sổ', async ({ t, pos, kh, ctx }) => {
    await veThanhToan(t);
    batChan(pos, kh);
    await t.click('.nut-dat');
    await coCauPos(t);
    kh.dong_y = PB; // khách đồng ý ở cửa sổ 2 (hoặc nơi khác) → POS thôi chặn
    const t2 = await ctx.newPage(); t2.setDefaultTimeout(12000);
    await t2.goto(URL0 + '/thanhtoan'); await boBangQua(t2); await t2.locator('.nut-dat').waitFor();
    if (await t2.locator('.the-vi .switch.on').count()) await t2.click('.the-vi');
    await doi(t2, async () => /QR/.test(await chu(t2, '.nut-dat')));
    await t2.click('.nut-dat');
    const coB = await doi(t2, async () => /^\/don\//.test(await url(t2)) && kh.don.length === 1);
    const banB = JSON.parse((await banGhi(t2)) || 'null');
    k('B11 cửa sổ 2 đặt xong đơn B (bản ghi B có ma_don) trong lúc cửa sổ 1 còn mở màn đồng ý', coB && !!banB && banB.ma_don === kh.don[0].ma, J(banB));
    await t.bringToFront();
    await dongY(t);
    await t.waitForTimeout(1200);
    const sau = JSON.parse((await banGhi(t)) || 'null');
    k('B11 cửa sổ 1 đồng ý → KHÔNG gửi lại đơn A: POS chỉ MỘT đơn, 2 lượt POST /don (403 của A + đơn B), bản ghi B còn nguyên (khoa_gui, ma_don, giu_vi, con_lai)',
      kh.don.length === 1 && dem(pos, '/don') === 2 && J(sau) === J(banB), J({ don: kh.don.length, n: dem(pos, '/don'), sau }));
    const chuT = await chu(t, '.screen.active');
    k('B11 cửa sổ 1 hiện luồng chặn có sẵn "Bạn vừa đặt đơn … ở cửa sổ khác", KHÔNG hiện lại câu "cần đồng ý"', /Bạn vừa đặt đơn .* ở cửa sổ khác/.test(chuT) && !chuT.includes(CAU_POS) && (await t.locator('.dy-man').count()) === 0, chuT.slice(0, 300));
  });

  // ── 12. (v50) đăng ký khách MỚI gặp CHUA_DONG_Y: câu POS ở form, không lặp; đủ bản thì qua ──
  await may('B12 đăng ký mới', async ({ t, pos }) => {
    const SDT_MOI = '0987654321';
    pos.tinh.banBatBuoc = PB + 1; // POS đòi bản cao hơn bản App gửi (PHIEN_BAN_CHINH_SACH)
    await t.goto(URL0 + '/dangnhap?tiep=%2Fuudai'); await t.fill('#sdt', SDT_MOI); await t.getByText('Nhận mã qua Zalo').click();
    await t.fill('#ma', '123456'); await t.click('form button[type="submit"]');
    await t.locator('#ten').waitFor();
    await t.fill('#ten', 'Mai'); await t.locator('.xh-hang button', { hasText: 'chị' }).click(); await t.check('.dy-o input[type="checkbox"]');
    await t.click('form button[type="submit"]');
    const coCau = await doi(t, async () => (await chu(t, 'form [role="alert"]')).includes(CAU_POS));
    const xm = () => pos.goi.filter((g) => g.duong === '/dang-nhap/xac-minh');
    await t.waitForTimeout(500);
    k('B12 bản bắt buộc > bản App: form hiện câu POS, ở nguyên "Thông tin của bạn", chưa tạo khách, KHÔNG gửi lại (2 lượt xac-minh: CAN_TEN + 403), không mở màn đồng ý chung',
      coCau && (await t.locator('#ten').count()) === 1 && !pos.khach.has(SDT_MOI) && xm().length === 2 && xm()[1].than.dong_y_chinh_sach === PB && (await t.locator('.dy-man').count()) === 0, J(xm().map((g) => g.than)));
    pos.tinh.banBatBuoc = PB;
    await t.click('form button[type="submit"]');
    k('B12 bản bắt buộc = bản App: bấm Hoàn tất lại (CÙNG mã) → tạo khách, sang bước tạo mật khẩu', await doi(t, async () => (await t.locator('#mat-khau-moi').count()) === 1) && pos.khach.has(SDT_MOI) && pos.khach.get(SDT_MOI).dong_y === PB);
  }, { dn: false });

  // ── 13. (v50 "Luật 4xx") gửi lại ĐÚNG đơn cũ chưa rõ gặp CHUA_DONG_Y: "Để sau" GIỮ bản ghi; đồng ý → một đơn ──
  await may('B13 gửi lại đơn chưa rõ', async ({ t, pos, kh }) => {
    await veThanhToan(t);
    await t.route('**/api/kh/don', (r) => (r.request().method() === 'POST' ? r.abort() : r.fallback()));
    await t.click('.nut-dat');
    const chuaRo = await doi(t, async () => /chưa rõ kết quả/.test(await chu(t, '.screen.active')), 20000);
    await t.unroute('**/api/kh/don');
    const ghiCu = JSON.parse((await banGhi(t)) || 'null');
    k('B13 mạng mất khi đặt → "Lần đặt trước chưa rõ kết quả", bản ghi giữ', chuaRo && !!ghiCu && !ghiCu.ma_don && dem(pos, '/don') === 0);
    batChan(pos, kh);
    await t.getByText('Gửi lại đúng đơn này', { exact: true }).click();
    await coCauPos(t); await deSau(t);
    await t.waitForTimeout(500);
    const sau = JSON.parse((await banGhi(t)) || 'null');
    k('B13 gửi lại đúng đơn cũ → CHUA_DONG_Y → "Để sau": bản ghi GIỮ nguyên (cùng khoa_gui, vẫn chưa rõ), không đơn',
      !!sau && sau.khoa_gui === ghiCu.khoa_gui && !sau.ma_don && kh.don.length === 0 && /chưa rõ kết quả/.test(await chu(t, '.screen.active')), J(sau));
    await t.getByText('Gửi lại đúng đơn này', { exact: true }).click();
    await coCauPos(t); await dongY(t);
    const ds = () => pos.goi.filter((g) => g.pt === 'POST' && g.duong === '/don').map((g) => g.than.khoa_gui);
    k('B13 lần sau đồng ý → gửi lại CÙNG khoá → MỘT đơn, Theo dõi đơn', await doi(t, async () => /^\/don\//.test(await url(t)) && kh.don.length === 1) && ds().every((x) => x === ghiCu.khoa_gui), J(ds()));
  });

  // ── 14. (KH-DONG-Y-2b) gửi lại ĐƠN CŨ K đang hỏi đồng ý; cửa sổ 2 gửi lại xong K, huỷ K, đặt K2 → cửa sổ 1 đồng ý KHÔNG gửi K, bản ghi K2 còn nguyên ──
  await may('B14 hai cửa sổ, gửi lại đơn cũ', async ({ t, pos, kh, ctx }) => {
    await veThanhToan(t);
    await t.route('**/api/kh/don', (r) => (r.request().method() === 'POST' ? r.abort() : r.fallback()));
    await t.click('.nut-dat');
    await doi(t, async () => /chưa rõ kết quả/.test(await chu(t, '.screen.active')), 20000);
    await t.unroute('**/api/kh/don');
    const K = JSON.parse((await banGhi(t)) || 'null');
    batChan(pos, kh);
    await t.getByText('Gửi lại đúng đơn này', { exact: true }).click();
    await coCauPos(t);
    kh.dong_y = PB; // khách đồng ý ở cửa sổ 2 / nơi khác
    const t2 = await ctx.newPage(); t2.setDefaultTimeout(12000);
    await t2.goto(URL0 + '/thanhtoan'); await boBangQua(t2);
    await t2.getByText('Gửi lại đúng đơn này', { exact: true }).click();
    await doi(t2, async () => /^\/don\//.test(await url(t2)) && kh.don.length === 1);
    await t2.click('.nut-huy'); await t2.locator('.hoi-xoa .bn-xoa').click();
    await doi(t2, async () => kh.don[0].tien_trinh === 'da_huy');
    await t2.goto(URL0 + '/thanhtoan'); await boBangQua(t2); await t2.locator('.nut-dat').waitFor();
    if (await t2.locator('.the-vi .switch.on').count()) await t2.click('.the-vi');
    await doi(t2, async () => /QR/.test(await chu(t2, '.nut-dat')) && await t2.locator('.nut-dat').isEnabled());
    await t2.click('.nut-dat');
    const coK2 = await doi(t2, async () => /^\/don\//.test(await url(t2)) && kh.don.length === 2);
    const K2 = JSON.parse((await banGhi(t2)) || 'null');
    k('B14 cửa sổ 2: gửi lại K xong, huỷ K, đặt K2 (bản ghi K2 có ma_don, khoá khác K) trong lúc cửa sổ 1 còn mở màn đồng ý',
      coK2 && !!K && !!K2 && K2.khoa_gui !== K.khoa_gui && K2.ma_don === kh.don[0].ma, J({ K: K && K.khoa_gui, K2 }));
    const truoc = dem(pos, '/don');
    await t.bringToFront();
    await dongY(t);
    await t.waitForTimeout(1200);
    const sau = JSON.parse((await banGhi(t)) || 'null');
    k('B14 cửa sổ 1 đồng ý → KHÔNG gửi lại K, bản ghi K2 còn nguyên, POS vẫn 2 đơn', dem(pos, '/don') === truoc && J(sau) === J(K2) && kh.don.length === 2, J({ n: dem(pos, '/don') - truoc, sau }));
    const chuT = await chu(t, '.screen.active');
    k('B14 cửa sổ 1 hiện luồng chặn có sẵn ("Bạn vừa đặt đơn … ở cửa sổ khác"), không hiện lại câu "cần đọc và đồng ý"', /Bạn vừa đặt đơn .* ở cửa sổ khác/.test(chuT) && !chuT.includes(CAU_POS) && (await t.locator('.dy-man').count()) === 0, chuT.slice(0, 300));
  });

  // ── 3. /nhan-diem: đồng ý → +25 điểm MỘT lần; 4. /nhan-ma-bill ──
  await may('B3 /nhan-diem + /nhan-ma-bill', async ({ t, pos, kh }) => {
    await t.goto(URL0 + '/uudai'); await boBangQua(t); await t.locator('#ma-bill').waitFor();
    batChan(pos, kh);
    await t.fill('#ma-bill', 'BILL123'); await t.getByText('Nhận điểm', { exact: true }).click();
    k('B3 Nhận điểm → màn đồng ý + câu POS', await coCauPos(t));
    await dongY(t);
    k('B3 đồng ý → tự nhận điểm: điểm 120 → 145 (cộng MỘT lần), 2 lượt POST /nhan-diem', await doi(t, async () => kh.diem === 145 && /25/.test(await chu(t, '.screen.active'))) && dem(pos, '/nhan-diem') === 2, J({ diem: kh.diem, n: dem(pos, '/nhan-diem') }));
    batChan(pos, kh);
    await t.fill('#ma-bill', 'BILL123'); await t.getByText('Nhận ưu đãi khách mới', { exact: true }).click();
    await coCauPos(t); await dongY(t);
    k('B4 Nhận ưu đãi khách mới → đồng ý → gửi lại MỘT lần (2 lượt), hiện kết quả POS của lần 2', await doi(t, async () => dem(pos, '/nhan-ma-bill') === 2 && /KHACH_DA_CO_TAI_KHOAN/.test(await chu(t, '.screen.active'))) && (await t.locator(manDY).count()) === 0);
  });

  // ── 5. /nhan-diem "Để sau" + lỗi khác + CHUA_DONG_Y lần hai ──
  await may('B5 để sau / lỗi khác / lần hai', async ({ t, pos, kh }) => {
    await t.goto(URL0 + '/uudai'); await boBangQua(t); await t.locator('#ma-bill').waitFor();
    await t.fill('#ma-bill', 'SAIMA'); await t.getByText('Nhận điểm', { exact: true }).click();
    await doi(t, async () => /MA_KHONG_TON_TAI/.test(await chu(t, '.screen.active')));
    k('B5 lỗi khác (404 MA_KHONG_TON_TAI) → không mở màn đồng ý, 1 lượt', (await t.locator('.dy-man').count()) === 0 && dem(pos, '/nhan-diem') === 1);
    batChan(pos, kh);
    await t.fill('#ma-bill', 'BILL123'); await t.getByText('Nhận điểm', { exact: true }).click();
    await coCauPos(t); await deSau(t);
    await t.waitForTimeout(400);
    k('B5 "Để sau" → màn đóng, câu POS hiện ở ô nhập mã, không gửi lại, điểm không đổi, VẪN đăng nhập (ở /uudai)',
      (await t.locator(manDY).count()) === 0 && dem(pos, '/nhan-diem') === 2 && kh.diem === 120 && (await chu(t, '.screen.active')).includes(CAU_POS)
      && (await url(t)) === '/uudai' && await t.evaluate(() => !!localStorage.getItem('kh_token')));
    batChan(pos, kh, PB + 1); // POS đòi bản cao hơn bản App → đồng ý xong POS vẫn trả CHUA_DONG_Y
    await t.fill('#ma-bill', 'BILL123'); await t.getByText('Nhận điểm', { exact: true }).click();
    await coCauPos(t); await dongY(t);
    await t.waitForTimeout(800);
    k('B5 CHUA_DONG_Y lần hai → không mở lại màn đồng ý (không vòng lặp), câu lỗi hiện, đúng 2 lượt cho lần bấm này',
      (await t.locator(manDY).count()) === 0 && dem(pos, '/nhan-diem') === 4 && dem(pos, '/toi/dong-y') === 1 && (await chu(t, '.screen.active')).includes(CAU_POS), J({ n: dem(pos, '/nhan-diem') }));
  });

  // ── 6. /qua/:id/doi (hộp xác nhận đang mở bên dưới) ──
  await may('B6 /qua/:id/doi', async ({ t, pos, kh }) => {
    await t.goto(URL0 + '/uudai/doi-qua'); await boBangQua(t);
    await t.getByText('Đổi ngay', { exact: true }).first().click();
    await t.locator('.dq-hop.show').waitFor();
    batChan(pos, kh);
    await t.locator('.dq-hop.show .checkout-btn').click();
    k('B6 Đổi quà → màn đồng ý nổi TRÊN hộp xác nhận, câu POS hiện', await coCauPos(t) && await t.locator(manDY).isVisible());
    const tren = await t.evaluate(() => { const r = document.querySelector('.dq-hop.show .checkout-btn').getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!(e && e.closest('.dy-man')); });
    k('B6 nút của hộp đổi bị màn đồng ý che (khách thấy màn đồng ý, không bấm nhầm bên dưới)', tren);
    await dongY(t);
    const xong = await doi(t, async () => kh.diem === 20 && dem(pos, /^\/qua\/1\/doi$/) === 2);
    await t.waitForTimeout(500); // không có lượt thứ ba
    const bam = pos.goi.filter((g) => g.pt === 'POST' && /^\/qua\/1\/doi$/.test(g.duong)).map((g) => g.than.ma_bam);
    k('B6 đồng ý → tự đổi MỘT lần: điểm 120 → 20, 2 lượt cùng ma_bam', xong && kh.diem === 20 && bam.length === 2 && bam[0] === bam[1] && !!bam[0], J({ diem: kh.diem, bam }));
  });

  // ── 7. /gift-card/nhap ──
  await may('B7 /gift-card/nhap', async ({ t, pos, kh }) => {
    await t.goto(URL0 + '/nhanqua?ma=ABCDEFGHJKLM'); await boBangQua(t);
    await t.locator('.gc-nhap').waitFor();
    const duTruoc = kh.so_du_vi;
    batChan(pos, kh);
    await t.locator('.gc-nhap button').filter({ hasText: 'Nhận' }).first().click();
    k('B7 Nhận thẻ quà → màn đồng ý + câu POS', await coCauPos(t));
    await dongY(t);
    k('B7 đồng ý → tự nhận MỘT lần: số dư +100.000đ, 2 lượt POST /gift-card/nhap', await doi(t, async () => kh.so_du_vi === duTruoc + 100000) && dem(pos, '/gift-card/nhap') === 2 && (await t.locator(manDY).count()) === 0, J({ du: kh.so_du_vi, n: dem(pos, '/gift-card/nhap') }));
  });

  await trinh.close();
}
