#!/usr/bin/env node
// KH-HD64 — hợp đồng /api/kh v62 + v63 + v64 (POS origin/main 2be4389):
//   v62 GIOVANG-1: Giờ vàng mức riêng từng món (`gia_mon[]`, `phan_tram` = % cao nhất) + giá báo trước `uu_dai_gv_sap` (luật chủ quán GV-TRUOC-1: giá mờ + "Mở lúc HH:MM", chưa mua được giá Giờ vàng);
//   v65 DIEM-HESO-3: hệ số lẻ "×1,5 điểm", đợt nhân điểm "×N điểm tới dd/mm"; v66 LOI-NHO-1: không chữ "flash" khách thấy.
//   v63 TANG-TAY-1: dòng điểm / nguồn voucher "quan_tang" → "Quán tặng"; v64 DIEM-HESO-2: `he_so_diem` → nhãn "×N điểm", `diem_du_kien` → "Dự kiến nhận N điểm".
// Phần 1 tĩnh + hàm thuần (GitHub chạy). Phần 2 App thật trong Chromium với POS giả (viec/KH-THU-TONG-1/pos_gia.js) — không Playwright / KHONG_TRINH_DUYET=1 → BỎ QUA.
// Chạy: node cong_cu/thu_KHHD64.js → "n đạt · m hỏng".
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
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch { return null; } };
const J = JSON.stringify;
const an = (f) => { try { return f(); } catch { return false; } }; // hàm chưa có (code gốc) → ca ĐỎ, không văng

async function tinh() {
  console.log('Phần 1 — tĩnh + hàm thuần');
  const hd = docTho('thiet_ke/HOP_DONG_API_KH.md');
  k('A1 thiet_ke/HOP_DONG_API_KH.md = bản chép v64 (viec/KH-HD64/hop_dong_v64.md) từng byte, PHIEN_BAN ≥ 64, có Ghi chú v62 + v63 + v64',
    !!hd && /^PHIEN_BAN: 64$/m.test(docTho('viec/KH-HD64/hop_dong_v64.md')) && +((/^PHIEN_BAN: (\d+)$/m.exec(hd) || [])[1]) >= 64
    && (/^PHIEN_BAN: 64$/m.test(hd) ? hd === docTho('viec/KH-HD64/hop_dong_v64.md') : true) && ['62', '63', '64'].every((v) => hd.includes(`### Ghi chú v${v}`)));
  k('A2 v65 + v66: HOP_DONG = bản chép v66 (viec/KH-HD64/hop_dong_v66.md) từng byte khi PHIEN_BAN 66; có Ghi chú v65 + nhật ký v66',
    !!hd && /^PHIEN_BAN: 66$/m.test(docTho('viec/KH-HD64/hop_dong_v66.md') || '') && (/^PHIEN_BAN: 66$/m.test(hd) ? hd === docTho('viec/KH-HD64/hop_dong_v66.md') : +((/^PHIEN_BAN: (\d+)$/m.exec(hd) || [])[1]) > 66)
    && hd.includes('### Ghi chú v65') && /- v66 · /.test(hd));
  let may = null; try { may = JSON.parse(/<!-- HOP_DONG_MAY_DOC -->\s*```json\n([\s\S]*?)\n```/.exec(hd)[1]); } catch { /* thiếu */ }
  const tra = (pt, d) => ((may && may.cua.find((c) => c.pt === pt && c.duong === d)) || {}).tra || [];
  k('A1 khối máy đọc: /gio-vang trả gia_mon; /menu trả uu_dai_gv_sap + he_so_diem; /gio/bao-gia trả diem_du_kien',
    !!may && may.phien_ban >= 64 && tra('GET', '/gio-vang').includes('gia_mon') && ['data[].uu_dai_gv_sap', 'data[].he_so_diem'].every((x) => tra('GET', '/menu').includes(x)) && tra('POST', '/gio/bao-gia').includes('diem_du_kien'));

  // ---- v62: mức riêng từng món ----
  const GV = await nap('src/gioVang.js'), GH = await nap('src/giaHang.js'), DD = await nap('src/datDon.js'), QC = await nap('src/quangCao.js');
  const gv = (them) => ({ dang_chay: false, bat_dau: '2026-12-09T14:00:00', ket_thuc: '2026-12-09T16:00:00', phan_tram: 50, mon: ['A', 'B', 'C'], ...them });
  const BAY = '2026-12-09T10:30:00';
  const tt = an(() => GV.trangThaiGioVang(gv({ gia_mon: [{ ma: 'A', pt: 50, gia: 15000 }, { ma: 'B', pt: 36, gia: 25000 }] }), BAY));
  k('B1 trangThaiGioVang: các món khác % → den true; % món A 50, B 36; món không có mức → % chung', an(() => !!tt && tt.den === true && GV.ptMon(tt, 'A') === 50 && GV.ptMon(tt, 'B') === 36 && GV.ptMon(tt, 'Z') === 50), J(tt && { den: tt.den }));
  const tt1 = an(() => GV.trangThaiGioVang(gv({ gia_mon: [{ ma: 'A', pt: 50, gia: 15000 }, { ma: 'B', pt: 50, gia: 20000 }] }), BAY));
  k('B1 cùng % → den false; POS cũ (không gia_mon) → den false, muc null (đột biến: đếm "khác %" sai → đỏ)', an(() => !!tt1 && tt1.den === false && GV.trangThaiGioVang(gv({}), BAY).den === false && GV.trangThaiGioVang(gv({}), BAY).muc === null));
  const ds = [{ ma: 'A' }, { ma: 'B' }, { ma: 'C' }];
  k('B2 maGioVang v62: món thật sự giảm = gia_mon (C tích ở mon[] mà không có mức → KHÔNG giảm); POS cũ → mon[]',
    an(() => !!GV && J([...GV.maGioVang(gv({ gia_mon: [{ ma: 'A', pt: 50, gia: 1 }] }), ds)]) === J(['A']) && J([...GV.maGioVang(gv({}), ds)]) === J(['A', 'B', 'C'])));
  k('B2 gia_mon [] (mọi món bị luật an toàn bỏ) → không món nào giảm', an(() => !!GV && GV.maGioVang(gv({ gia_mon: [] }), ds).size === 0));
  k('B2 dòng gia_mon hỏng / pt ≤ 0 bị bỏ', an(() => !!GV && J([...GV.mucMon({ gia_mon: [{ ma: 'A', pt: 0 }, null, { pt: 30 }, { ma: 'B', pt: 30 }] })]) === J([['B', 30]])));
  k('B3 nhãn món dùng % của món (chuNhanMon(tt, pt))', an(() => !!GV && /−36%/.test(GV.chuNhanMon({ ...tt, pha: 'dang' }, 36)) && /−50%/.test(GV.chuNhanMon({ ...tt, pha: 'dang' }))));
  k('B3 khoaGiam: khác % → khoá "đến"; cùng % → khoá thường', an(() => !!GV && GV.khoaGiam(tt, 'x', 'xDen') === 'xDen' && GV.khoaGiam(tt1, 'x', 'xDen') === 'x' && GV.khoaGiam(null, 'x', 'xDen') === 'x'));

  // ---- v62: giá báo trước ----
  k('C1 gvSap: { gia, pt, bat_dau } → { gia, pt, batDau "HH:MM", goc (chuỗi POS nguyên) }', an(() => !!GH && J(GH.gvSap({ uu_dai_gv_sap: { gia: 15000, pt: 50, bat_dau: '2027-04-05T19:00:00' } })) === J({ gia: 15000, pt: 50, batDau: '19:00', goc: '2027-04-05T19:00:00' })));
  k('C1 gvSap: null / thiếu / giá âm / pt 0 / giờ hỏng → null (không số bịa — K3)', an(() => !!GH && [null, {}, { uu_dai_gv_sap: null }, { uu_dai_gv_sap: { gia: -1, pt: 50, bat_dau: '2027-04-05T19:00:00' } },
    { uu_dai_gv_sap: { gia: 15000, pt: 0, bat_dau: '2027-04-05T19:00:00' } }, { uu_dai_gv_sap: { gia: 15000, pt: 50, bat_dau: 'x' } }, { uu_dai_gv_sap: { gia: '15000', pt: 50, bat_dau: '2027-04-05T19:00:00' } }].every((x) => GH.gvSap(x) === null)));
  k('C1 coKhoaGvSap: POS v62 có khoá (kể cả null) → true; POS cũ → false', an(() => !!GH && GH.coKhoaGvSap({ uu_dai_gv_sap: null }) === true && GH.coKhoaGvSap({}) === false));
  const ttT = { pha: 'truoc', batDau: '14:00', batDauGoc: '2026-12-09T14:00:00' }, ttD = { pha: 'dang', batDau: '14:00', batDauGoc: '2026-12-09T14:00:00' }, ma = new Set(['A']);
  const mSap = { ma: 'A', uu_dai_gv_sap: { gia: 1, pt: 50, bat_dau: '2026-12-09T14:00:00' } }, mNull = { ma: 'A', uu_dai_gv_sap: null }, mCu = { ma: 'A' };
  k('C2 gvCuaMon: trước giờ, POS v62 báo trước null (đợt đã rẻ hơn) → KHÔNG dính Giờ vàng; có giá / POS cũ / đang chạy → có; món ngoài maGv → không',
    an(() => GH.gvCuaMon(ttT, ma, mSap) === ttT && GH.gvCuaMon(ttT, ma, mNull) === null && GH.gvCuaMon(ttT, ma, mCu) === ttT && GH.gvCuaMon(ttD, ma, mNull) === ttD && GH.gvCuaMon(ttT, new Set(), mSap) === null && GH.gvCuaMon(null, ma, mSap) === null));
  k('C2 gvSapHien: chỉ pha truoc + bat_dau trùng /gio-vang cả NGÀY lẫn giờ (menu cũ hôm trước cùng giờ → không hiện)', an(() => GH.gvSapHien(mSap, ttT).gia === 1 && GH.gvSapHien(mSap, ttD) === null
    && GH.gvSapHien(mSap, { ...ttT, batDauGoc: '2026-12-08T14:00:00' }) === null && GH.gvSapHien(mSap, { ...ttT, batDauGoc: '2026-12-09T15:00:00' }) === null && GH.gvSapHien(mNull, ttT) === null));
  k('C2 pha cho (tới giờ, POS chưa báo chạy): món báo trước null vẫn KHÔNG dính Giờ vàng (cùng luật pha truoc)', an(() => GH.gvCuaMon({ ...ttT, pha: 'cho' }, ma, mNull) === null && GH.khongGvSap(mNull, { pha: 'sau' }) === false));
  const dungGvCuaMon = ['src/components/MonO.jsx', 'src/pages/TrangMon.jsx', 'src/pages/UuDai.jsx', 'src/pages/Menu.jsx'].every((f) => /gvCuaMon\(tt, maGv, m(on)?\)/.test(docTho(f)));
  k('C2 MỘT luật cho thẻ món, Trang món, tab Giờ vàng Ưu đãi, nhóm Giờ vàng Menu (gvCuaMon); không còn lọc maGv.has thẳng ở Menu / Ưu đãi', dungGvCuaMon
    && !/loc\.filter\(\(m\) => maGv\.has\(m\.ma\)\)/.test(docTho('src/pages/Menu.jsx')) && !/menu\.filter\(\(m\) => maGv\.has\(m\.ma\)\)/.test(docTho('src/pages/UuDai.jsx')));
  const gm = docTho('src/components/GiaMon.jsx');
  k('C3 nhãn mờ trước giờ "Mở lúc {batDau} · {gia}" chỉ khi pha truoc + có giá báo trước; data-nd gv.nhan.truocGia',
    /if \(sap\) return <span className="pill gv gv-sap" \{\.\.\.ndDau\('gv\.nhan\.truocGia'\)\}>/.test(gm) && /sap=\{gvSapHien\(mon, gv\)\}/.test(docTho('src/components/MonO.jsx')) && /nd\('gv\.nhan\.truocGia', \{ batDau: sap\.batDau, gia: dinhDangGia\(sap\.gia\) \}\)/.test(gm));
  k('C3 App KHÔNG đưa giá báo trước vào giỏ / tổng: gvSap chỉ dùng ở màn hiện (GiaMon, MonO, TrangMon, UuDai)',
    ['src/gio.js', 'src/datDon.js', 'src/dungDatDon.js', 'src/pages/GioHang.jsx', 'src/pages/ThanhToan.jsx'].every((f) => !/gvSap|uu_dai_gv_sap/.test(docTho(f))));
  const app = docTho('src/App.jsx');
  const kL = (pha, bd) => an(() => GV.khoaLamMoiMenuGv({ pha, batDauGoc: bd }));
  k('C4 khoá lấy lại /menu: đổi khi Giờ vàng vừa bật / đổi ngày-giờ / vừa chạy; truoc ↔ cho không đổi; hết khung / không Giờ vàng → rỗng',
    kL('truoc', 'A') === kL('cho', 'A') && kL('truoc', 'A') !== kL('dang', 'A') && kL('truoc', 'A') !== kL('truoc', 'B') && kL('sau', 'A') === '' && an(() => GV.khoaLamMoiMenuGv(null)) === '' && !!kL('truoc', 'A'));
  k('C4 App gọi lại /menu khi khoá đổi (không chờ nhịp 60 giây)', /const khoaGv = khoaLamMoiMenuGv\(nguCanhGia\.tt\);/.test(app) && /if \(truoc !== null && truoc !== khoaGv && khoaGv\) menu\.lamMoiNgam\(\);/.test(app));

  // ---- luật chủ quán 20.12 (KH-GV-TRONG-TAB): giá Giờ vàng chỉ trong tab Giờ vàng ----
  const MP = await nap('src/monPos.js');
  const gvMon = { ma: 'A', gia: 30000, uu_dai: { gia: 15000, pt: 50 }, uu_dai_gv_sap: { gia: 15000, pt: 50, bat_dau: 'x' }, co: [{ ma: 'thuong', uu_dai: { gia: 15000, pt: 50 }, uu_dai_gv_sap: { gia: 1 } }] };
  const dotMon = { ma: 'B', gia: 30000, dot: { ten: 'Khai trương' }, uu_dai: { gia: 24000, pt: 20 } };
  const dotGvMon = { ma: 'C', gia: 35000, dot: { ten: 'Khai trương', pt: 10 }, gia_dot: 31500, gia_hang: [{ hang_id: 2, gia: 29900 }], uu_dai: { gia: 17500, pt: 50, hang: [{ hang_id: 2, gia: 17500, pt: 50 }] },
    co: [{ ma: 'thuong', ten: 'Thường', gia: 35000, uu_dai: { gia: 17500, pt: 50 } }, { ma: 'lon', ten: 'Lớn', gia: 45000, gia_hang: [{ hang_id: 2, gia: 38500 }], uu_dai: { gia: 27500, pt: 39 } }] };
  k('I1 anGioVang: uu_dai không đợt (chỉ có thể là Giờ vàng) → bỏ, kể cả co[] + uu_dai_gv_sap — KHÔNG cần maGv có mã (/gio-vang lỗi vẫn bỏ); món đợt thắng giữ; maGv null → nguyên (không đổi gốc)', an(() => {
    const a = GH.anGioVang(gvMon, new Set()), b = GH.anGioVang(dotMon, new Set(['A', 'B']));
    return a.uu_dai === null && a.uu_dai_gv_sap === null && a.co[0].uu_dai === null && a.co[0].uu_dai_gv_sap === null && gvMon.uu_dai.gia === 15000
      && b.uu_dai.gia === 24000 && GH.anGioVang(gvMon, null) === gvMon;
  }));
  k('I1b món có ĐỢT mà Giờ vàng thắng (uu_dai.gia < gia_dot) → hiện số đợt của POS: vãng lai gia_dot + dot.pt; khách có hạng giá gia_hang (29.900đ) KHÔNG nhãn % (POS không gửi % hạng — không mượn dot.pt); cỡ Thường = món', an(() => {
    const c = GH.anGioVang(dotGvMon, new Set()), kh = GH.uuDaiChoKhach(c, { id: 2 }), vl = GH.uuDaiChoKhach(c, null);
    return c.uu_dai.gia === 31500 && vl.pt === 10 && kh === null && GH.giaMotLy(c, { id: 2 }) === 29900 && GH.giaMotLy(c, null) === 31500 && c.co[0].uu_dai.gia === 31500 && GH.gvThangDot(dotGvMon) && !GH.gvThangDot(dotMon) && dotGvMon.uu_dai.gia === 17500;
  }));
  k('I1c cỡ Lớn khi Giờ vàng thắng đợt: bỏ giá Giờ vàng của cỡ; khách có hạng = co[].gia_hang (hạng + đợt, 38.500đ); vãng lai không số (không đoán)', an(() => {
    const c = GH.anGioVang(dotGvMon, new Set());
    return GH.giaMotLy(c, { id: 2 }, 'lon') === 38500 && GH.giaMotLy(c, null, 'lon') === null && GH.giaMotLy(dotGvMon, null, 'lon') === 27500;
  }));
  k('I1d Giờ vàng ĐANG chạy, chỉ thắng ở cỡ khác (đợt thắng cỡ Thường) → cỡ khác không giá Giờ vàng; CHƯA tới giờ (cùng maGv) → giữ giá đợt cỡ Lớn; món không đợt mà cỡ Lớn có uu_dai (chỉ là Giờ vàng) → null; giá bằng gia_dot = ĐỢT (không phải Giờ vàng)', an(() => {
    const m = { ma: 'D', gia: 30000, dot: { ten: 'x', pt: 20 }, gia_dot: 24000, uu_dai: { gia: 24000, pt: 20 }, co: [{ ma: 'thuong', ten: 'Thường', gia: 30000, uu_dai: { gia: 24000, pt: 20 } }, { ma: 'lon', ten: 'Lớn', gia: 40000, uu_dai: { gia: 25000, pt: 38 } }] };
    const coGv = GH.anGioVang(m, new Set(['D']), true), khongGv = GH.anGioVang(m, new Set()), chuaToi = GH.anGioVang(m, new Set(['D']), false);
    const n = { ma: 'E', gia: 30000, uu_dai: null, co: [{ ma: 'thuong', ten: 'Thường', gia: 30000, uu_dai: null }, { ma: 'nho', ten: 'Nhỏ', gia: 25000, uu_dai: { gia: 9000, pt: 64 } }] };
    return GH.giaMotLy(coGv, null, 'lon') === null && coGv.uu_dai.gia === 24000 && GH.giaMotLy(khongGv, null, 'lon') === 25000 && GH.giaMotLy(chuaToi, null, 'lon') === 25000 && !GH.gvThangDot(m)
      && GH.anGioVang(n, new Set()).co[1].uu_dai === null && GH.giaMotLy(GH.anGioVang(n, new Set()), null, 'nho') === 25000;
  }));
  k('I1 uuDaiNhieuNhat(…, maGv): bỏ món chỉ giảm nhờ Giờ vàng; món đợt (kể cả đợt bị Giờ vàng thắng) xếp theo % ĐỢT; không maGv → như cũ', an(() => J(MP.uuDaiNhieuNhat([gvMon, dotMon, dotGvMon], 10, null, new Set(['A', 'C'])).map((x) => [x.mon.ma, x.pt])) === '[["B",20],["C",10]]'
    && J(MP.uuDaiNhieuNhat([gvMon, dotMon], 10, null).map((x) => x.mon.ma)) === '["A","B"]'));
  const mo = docTho('src/components/MonO.jsx'), tm = docTho('src/pages/TrangMon.jsx');
  k('I2 thẻ món: ngoài tab Giờ vàng dùng anGioVang + tt null; chạm truyền trongGv; tab Ưu đãi › Giờ vàng + nhóm Giờ vàng Menu đặt trongGv',
    /const mon = trongGv \? monPos : anGioVang\(monPos, maGv, !!ttPos && ttPos\.pha === 'dang'\), tt = trongGv \? ttPos : null;/.test(mo) && /chon\(monPos, trongGv\)/.test(mo)
    && /chon=\{chonMon\} trongGv \/>/.test(docTho('src/pages/UuDai.jsx')) && /trongGv=\{ten === GV_SLUG\}/.test(docTho('src/pages/Menu.jsx')));
  k('I3 Trang món: chỉ mở từ Giờ vàng (dấu lịch sử gv) mới có giá Giờ vàng; App.chonMon ghi dấu', /const \[tuGv\] = useState\(\(\) => dauLichSu\('gv'\) === 1\);/.test(tm)
    && /const mon = tuGv \? monPos : anGioVang\(monPos, maGv, !!ttPos && ttPos\.pha === 'dang'\), tt = tuGv \? ttPos : null;/.test(tm) && /tuGv === true \? \{ gv: 1 \} : null/.test(app));

  k('I4 nhãn "Giờ vàng" trên dòng giỏ chỉ khi Giờ vàng đang chạy cho món VÀ (món không đợt, hoặc Giờ vàng thắng đợt — gvThangDot)',
    /\{dangGv && \(!mon\.dot \|\| gvThangDot\(mon\)\) && <span className="gio-gv" \{\.\.\.ndDau\('gio\.gvNhan'\)\}>/.test(docTho('src/pages/GioHang.jsx')));

  // ---- v63 ----
  const ud = docTho('src/pages/UuDai.jsx');
  k('D1 lịch sử điểm: quan_tang → chữ /admin ud.loai.quan_tang (không hiện reason POS); nguồn voucher quan_tang → chip ud.vc.nguon.quan_tang',
    /quan_tang: 'ud\.loai\.quan_tang'/.test(ud) && /const chuApp = h\.type === 'quan_tang' \|\| !h\.reason;/.test(ud) && /quan_tang: 'ud\.vc\.nguon\.quan_tang'/.test(ud));

  // ---- v64 ----
  k('E1 heSoDiem (v65): 1,5 – 10 bước 0,5 → số; 1 / 10,5 / 1,25 / chuỗi / NaN / thiếu → null', an(() => !!GH && GH.heSoDiem({ he_so_diem: 3 }) === 3 && GH.heSoDiem({ he_so_diem: 1.5 }) === 1.5
    && GH.heSoDiem({ he_so_diem: 10 }) === 10 && [1, 10.5, 1.25, 0, -2, '3', NaN, Infinity, null, undefined].every((n) => GH.heSoDiem({ he_so_diem: n }) === null)));
  k('J1 v65 nhanDiemDot: { he_so 2,5, den 2026-12-25 } → { 2,5 · "25/12" } (đọc chuỗi, không đổi múi giờ); hệ số / ngày sai → null; chuHeSo 1.5 → "1,5"', an(() => {
    const d = GH.nhanDiemDot({ nhan_diem_dot: { he_so: 2.5, den: '2026-12-25' } });
    return d.heSo === 2.5 && d.den === '25/12' && GH.chuHeSo(1.5) === '1,5' && GH.chuHeSo(3) === '3'
      && [null, { he_so: 1, den: '2026-12-25' }, { he_so: 11, den: '2026-12-25' }, { he_so: 2, den: '25/12/2026' }, { he_so: 2 }, { he_so: '2', den: '2026-12-25' }].every((x) => GH.nhanDiemDot({ nhan_diem_dot: x }) === null)
      && GH.nhanDiemDot({}) === null;
  }));
  { // Chủ quán 24.12: "ra bản mới ngay không có sót, nhất quán tất cả" — Điều kiện giao dịch chung bản 2
    let CS2 = {}; try { CS2 = await nap('src/chinhSach.js'); } catch { /* */ }
    const v1 = docTho('src/noiDung/coDinh/dieu_kien_v1.md') || '', v2 = docTho('src/noiDung/coDinh/dieu_kien_v2.md') || '';
    const muc = (t, so) => (t.split('\n').find((x) => x.startsWith(so + '. ')) || '');
    const cs = docTho(`src/noiDung/coDinh/chinh_sach_v${CS2.PHIEN_BAN_CHINH_SACH}.md`) || '';
    k('J5 Điều kiện bản 2: đang dùng (PHIEN_BAN_DIEU_KIEN 2), bản 1 giữ nguyên có "Flash"; bản 2 + Chính sách đang dùng KHÔNG còn chữ "flash"; khách không phải đồng ý lại (PHIEN_BAN_CHINH_SACH vẫn 2)',
      CS2.PHIEN_BAN_DIEU_KIEN === 2 && CS2.PHIEN_BAN_CHINH_SACH === 2 && /Flash sale/.test(v1) && v2.length > 5000 && !/flash/i.test(v2) && cs.length > 1000 && !/flash/i.test(cs));
    const doi = v1.split('\n').map((x, i) => (x !== v2.split('\n')[i] ? (/^(\d+\.\d+)\./.exec(x) || ['', 'hl'])[1] : null)).filter(Boolean);
    k('J5 bản 2 khớp quy định POS đang chạy (soát 24.12): 2.3 xác nhận lại theo Điều 13; 5.4 làm tròn (có tài khoản luôn lên vào ví; vãng lai ≤500 xuống, ≥501 lên); 7.3 đơn Giờ vàng mất giảm hạng cả đơn; 8.3 nhân điểm (không nhân dồn món/đợt, mã hoá đơn áp thêm), quà chào mừng + đơn Giờ vàng không tích điểm; 8.4 ĐƠN có giảm Giờ vàng không dùng voucher / mã %, trừ voucher giao hàng; hiệu lực 31.12 (đăng 24.12, đủ 7 ngày — Điều 13)',
      /chưa xác nhận lại khi App đề nghị theo Điều 13/.test(muc(v2, '2.3'))
      && /có tài khoản: luôn làm tròn lên, phần chênh được cộng vào tài khoản/.test(muc(v2, '5.4')) && /từ 500đ trở xuống làm tròn xuống; từ 501đ trở lên làm tròn lên/.test(muc(v2, '5.4')) && /nạp tiền và gift card không làm tròn/.test(muc(v2, '5.4'))
      && /Đơn có món được giảm giá Giờ vàng thì cả đơn không áp dụng giảm theo hạng/.test(muc(v2, '7.3'))
      && /không nhân dồn với nhau/.test(muc(v2, '8.3')) && /mã trên hoá đơn \(nếu quán đang có\) được áp dụng thêm/.test(muc(v2, '8.3')) && /không gồm phần trả bằng quà chào mừng/.test(muc(v2, '8.3'))
      && /dự kiến hiện trong giỏ hàng/.test(muc(v2, '8.3')) && /Đơn có giảm giá Giờ vàng không được tích điểm/.test(muc(v2, '8.3'))
      && /đơn có giảm giá Giờ vàng chỉ dùng được voucher và mã giảm giá kiểu giảm tiền, không dùng loại giảm theo % \(voucher phí giao hàng vẫn dùng bình thường\)/.test(muc(v2, '8.4'))
      && /^\*\*Ngày có hiệu lực: 31 tháng 12 năm 2026 \(bản 2, đăng trên App ngày 24 tháng 12 năm 2026; bản 1 áp dụng đến hết ngày 30 tháng 12 năm 2026\)\.\*\*/m.test(v2)
      && J(doi) === J(['2.3', '5.4', '7.3', '8.3', '8.4', 'hl']), J(doi));
    const gm3 = docTho('src/components/GiaMon.jsx'), gh3 = docTho('src/giaHang.js');
    k('J6 món ĐANG giảm Giờ vàng (gvDangGiam: Giờ vàng chạy + món trong danh sách + không đợt hoặc Giờ vàng thắng đợt) → không nhãn "×N điểm" (đơn đó 0 điểm — 8.3); thẻ + Trang món truyền anGv',
      /if \(anGv \|\| !ndHien\('hien\.mon\.heSo'\)\) return null;/.test(gm3) && an(() => GH.gvDangGiam({ ma: 'A' }, new Set(['A']), true) && !GH.gvDangGiam({ ma: 'A' }, new Set(['A']), false)
        && !GH.gvDangGiam({ ma: 'B' }, new Set(['A']), true) && !GH.gvDangGiam({ ma: 'A', dot: { pt: 10 }, gia_dot: 27000, uu_dai: { gia: 27000 } }, new Set(['A']), true)
        && GH.gvDangGiam({ ma: 'A', dot: { pt: 10 }, gia_dot: 27000, uu_dai: { gia: 15000 } }, new Set(['A']), true))
      && /export const gvDangGiam/.test(gh3)
      && ['src/components/MonO.jsx', 'src/pages/TrangMon.jsx'].every((f) => /<NhanHeSo mon=\{mon\} anGv=\{gvDangGiam\(monPos, maGv, !!ttPos && ttPos\.pha === 'dang'\)\} \/>/.test(docTho(f))));
  }
  const gm2 = docTho('src/components/GiaMon.jsx');
  k('J2 NhanHeSo (chủ quán 23.12, kiểu F + ngày như G): một nhãn — số = hệ số đợt nếu có, không thì hệ số món (chuHeSo); dòng 2 "tới dd/mm" (khoá mon.heSoDen) chỉ khi đợt; công tắc hien.mon.heSo',
    /const dot = nhanDiemDot\(mon\), so = dot \? dot\.heSo : heSoDiem\(mon\);/.test(gm2) && /nd\('mon\.heSo', \{ so: chuHeSo\(so\) \}\)/.test(gm2) && /\{dot && <small \{\.\.\.ndDau\('mon\.heSoDen'\)\}>\{nd\('mon\.heSoDen', \{ den: dot\.den \}\)\}<\/small>\}/.test(gm2) && /if \(anGv \|\| !ndHien\('hien\.mon\.heSo'\)\) return null;/.test(gm2));
  { const mo = docTho('src/components/MonO.jsx'), tm = docTho('src/pages/TrangMon.jsx');
    k('J4 nhãn điểm nằm TRONG khung ảnh: thẻ món (.prod-img) và Trang món (.detail-hero); không còn ở hàng nhãn dưới giá',
      /<div className="prod-img"[^\n]*>\n(?:[^\n]*\n){0,3}\s*<NhanHeSo mon=\{mon\} anGv=\{[^\n]*\/>/.test(mo) && !/prod-tags[^\n]*NhanHeSo/.test(mo) && /<i className="ring" \/>\n\s*<NhanHeSo mon=\{mon\} anGv=\{[^\n]*\/>/.test(tm) && (tm.match(/<NhanHeSo /g) || []).length === 1 && (mo.match(/<NhanHeSo /g) || []).length === 1); }
  { // v66 LOI-NHO-1: khách không thấy chữ "Flash" — mọi chữ mặc định (/admin) và chữ trong màn không có "flash"; App không so CHỮ câu lỗi POS
    const fs2 = require('fs'), path2 = require('path');
    const ds = (d) => fs2.readdirSync(path2.join(GOC, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? ds(path2.join(d, e.name)) : /\.(js|jsx)$/.test(e.name) ? [path2.join(d, e.name)] : []));
    // Cách chặt: bỏ đúng các TÊN nội bộ đã biết (lớp CSS, khoá máy, mã lỗi), còn lại KHÔNG được có "flash" ở bất cứ đâu trong .js / .jsx (chuỗi, chữ JSX, template nhiều dòng).
    const TEN_NOI_BO = /hb-t-flash|hbFlash|p\.flash|giam_flash|DON_FLASH_KHONG_DIEM/g;
    const lo = ds('src').filter((f) => /flash/i.test(docTho(f).replace(TEN_NOI_BO, '')));
    k('J3 v66: src/ (.js/.jsx) không còn chữ "flash" nào ngoài tên nội bộ đã biết (khách không thấy "Flash sale")', lo.length === 0, J(lo));
  }
  const bg = (them) => DD && DD.docBaoGia({ tong: 39000, dong: [], giam: [], ...them });
  k('E2 docBaoGia: diem_du_kien nguyên > 0 → diemDuKien; 0 / âm / lẻ / thiếu → 0 (dòng ẩn)', an(() => !!DD && bg({ diem_du_kien: 12 }).diemDuKien === 12
    && [0, -3, 1.5, '12', undefined].every((n) => bg({ diem_du_kien: n }).diemDuKien === 0)));
  const gh = docTho('src/pages/GioHang.jsx');
  k('E2 Bảng tiền: dòng gio.diemDuKien dưới Tổng cộng chỉ khi diemDuKien > 0, KHÔNG đang trả một phần bằng quà chào mừng (POS tính khi không dùng quà), /admin bật hien.gio.diemDuKien',
    /\{bg\.diemDuKien > 0 && !\(hienQua && bg\.quaDung > 0\) && ndHien\('hien\.gio\.diemDuKien'\) && <div className="summary-row diem-du-kien" \{\.\.\.ndDau\('gio\.diemDuKien'\)\}>/.test(gh));

  // ---- quảng cáo / banner "đến" ----
  if (QC) {
    const gvD = { dang_chay: true, bat_dau: '2026-12-09T10:00:00', ket_thuc: '2026-12-09T12:00:00', phan_tram: 50, mon: ['A', 'B'], gia_mon: [{ ma: 'A', pt: 50, gia: 1 }, { ma: 'B', pt: 30, gia: 1 }] };
    const r = QC.chonQuangCao({ gioVang: gvD, chuongTrinh: [], bayGio: BAY, quangCao: [] });
    const r1 = QC.chonQuangCao({ gioVang: { ...gvD, gia_mon: [{ ma: 'A', pt: 50, gia: 1 }] }, chuongTrinh: [], bayGio: BAY, quangCao: [] });
    k('F1 banner + dải App tự viết: khác % → "giảm đến 50%" / "tới −50%"; cùng % → câu cũ', /giảm đến 50%/.test(r.tieuDe) && r.khoaDai === 'qc.dai.gvDen' && /tới −50%/.test(r.chu)
      && r1.khoaDai === 'qc.dai.gv' && /Giờ vàng: giảm 50%/.test(r1.tieuDe), J([r.tieuDe, r.chu, r1.tieuDe]));
  } else k('F1 nạp src/quangCao.js', false);

  // ---- danh mục /admin ----
  const DM = await nap('src/noiDung/nd/index.js');
  const dm = DM ? DM.DANH_MUC || [] : [];
  const m = (kh) => dm.find((x) => x.khoa === kh);
  const KHOA = ['gio.gvNhan', 'menu.gv.khungDen', 'gv.nhan.truocGia', 'gv.ghi.sapC', 'mon.heSo', 'mon.heSoDen', 'hien.mon.heSo', 'gio.diemDuKien', 'hien.gio.diemDuKien', 'qc.dai.gvDen', 'qc.gv.tieuDeDen', 'ud.gv.giamDen', 'ud.vc.nguon.quan_tang', 'ud.loai.quan_tang', 'home.gv.den'];
  k('G1 mọi chữ mới là mục danh mục sửa được ở /admin (15 khoá)', KHOA.every((x) => !!m(x)), KHOA.filter((x) => !m(x)).join(','));
  k('G1 mặc định đúng chữ đã đưa chủ quán duyệt', !!m('ud.loai.quan_tang') && m('ud.loai.quan_tang').macDinh === 'Quán tặng' && m('ud.vc.nguon.quan_tang').macDinh === 'Quán tặng'
    && m('mon.heSo').macDinh === '×{so} điểm' && m('mon.heSoDen').macDinh === 'tới {den}' && m('gio.diemDuKien').macDinh === 'Dự kiến nhận {so} điểm' && m('gv.nhan.truocGia').macDinh === 'Mở lúc {batDau} · {gia}'
    && m('hien.mon.heSo').macDinh === true && m('hien.gio.diemDuKien').macDinh === true);
  const ck = docTho('src/kiemKhop/canTuPos.js');
  k('G2 Kiểm khớp: gio_vang kiểm gia_mon; dòng mới menu_gv_sap_v62, diem_quan_tang_v63, voucher_quan_tang_v63, menu_he_so_v64, bao_gia_diem_v64, menu_diem_dot_v65 (nhan_diem_dot)',
    /ma: 'menu_diem_dot_v65'[^\n]*'data\[\]\.nhan_diem_dot'/.test(ck) && ['menu_gv_sap_v62', 'diem_quan_tang_v63', 'voucher_quan_tang_v63', 'menu_he_so_v64', 'bao_gia_diem_v64', 'menu_diem_dot_v65'].every((x) => ck.includes(`ma: '${x}'`)));
  const css = docTho('src/giaoDien/gio_vang_diem.css') + docTho('src/giaoDien/menu_deu.css');
  const demo = docTho('thiet_ke/app_kh_demo.html').toLowerCase();
  k('G3 CSS mới: mọi màu #hex có trong demo (K9); nạp ở main.jsx trước man_rong.css', (css.match(/#[0-9a-fA-F]{3,8}\b/g) || []).every((h) => demo.includes(h.toLowerCase()))
    && /import '\.\/giaoDien\/gio_vang_diem\.css'[\s\S]*import '\.\/giaoDien\/man_rong\.css'/.test(docTho('src/main.jsx')));
  k('G4 "Đã bán hết" phủ cả ảnh thẻ (".prod-img > .stock-out" absolute — trước bị ".prod-img > *" đè thành relative)', /\.prod-img > \.stock-out\{ position:absolute; \}/.test(css));
}

async function trinhDuyet() {
  console.log('Phần 2 — App thật trong Chromium');
  if (process.env.KHONG_TRINH_DUYET === '1') { console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây'); return; }
  let pw = null; try { pw = require('playwright'); } catch { /* không có */ }
  if (!pw) { console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy'); return; }
  const { taoPos, ganVao, URL0, DOT_CO } = require('../viec/KH-THU-TONG-1/pos_gia.js');
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const GV = (dang) => ({ dang, bat_dau: dang ? '2026-12-09T10:00:00' : '2026-12-09T14:00:00', ket_thuc: dang ? '2026-12-09T12:00:00' : '2026-12-09T16:00:00',
    mon: { TLB: { pt: 50, gia: 17500 }, CFM: { pt: 36, gia: 25000 }, THH: { pt: 20, gia: 20000 }, NEC: { pt: 10, gia: 40500 }, TPN: { pt: 20, gia: 31200 } }, sapNull: ['NEC'] });
  // NEC: có mức (gia_mon) mà POS báo trước null (đợt rẻ hơn) → không dính Giờ vàng. TPN: cỡ Thường có giá báo trước, cỡ Lớn null.
  async function may(ten, { rong = 390, dang = false, gvSap = true, diem = 12, gv = null, sua = null } = {}, chay) {
    const pos = taoPos();
    if (sua) sua(pos);
    Object.assign(pos.tinh, { gvSap: gv || (gvSap ? GV(dang) : null), heSo: { TPN: 3, CFM: 1.5, NEC: 1.5 }, nhanDot: { NEC: { he_so: 2, den: '2026-12-25' }, THH: { he_so: 2.5, den: '2026-12-24' } }, diemDuKien: diem, hetHang: 'THH' });
    pos.menu.data.find((m) => m.ma === 'TPN').co = JSON.parse(J(DOT_CO.TPN.co)); // món 2 cỡ (Thường / Lớn) — cỡ Lớn POS báo trước null
    pos.goiMenu = 0; const goc = pos.traLoiKh; pos.traLoiKh = (pt, d, ...r) => { if (pt === 'GET' && d === '/menu') pos.goiMenu++; return goc(pt, d, ...r); };
    const kh = pos.khach.get('0909123456');
    kh.qua_chao_mung = null;
    kh.lsDiem = [{ id: 3, type: 'quan_tang', points: 20, order_id: null, expires_at: null, reason: 'Lý do nội bộ', created_at: '2026-12-09T10:05:00' },
      { id: 2, type: 'earn', points: 4, order_id: 12, expires_at: null, reason: 'Điểm đơn #HD0012 (×1)', created_at: '2026-12-08T17:20:00' }];
    kh.vc = [{ code: 'TANG20K', mo_ta: 'Giảm 20.000đ', nguon: 'quan_tang', kieu: 'tien', min_order: 0, giam_ship: 0, ap_dung: 'tat_ca', chinh_chu: 1, status: 'available', discount_type: 'fixed', discount_value: 20000, expires_at: '2026-12-31T23:59:59' }];
    const tok = pos.capToken('0909123456');
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript((t) => {
      localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
      if (!sessionStorage.getItem('gieo')) { sessionStorage.setItem('gieo', '1'); localStorage.setItem('kh_token', t); }
    }, tok);
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try { await chay(t, pos); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  const cho = (t) => t.waitForTimeout(700);
  const the = (t, ten) => t.locator('.prod-card', { hasText: ten }).first();

  // Luật chủ quán 20.12 (KH-GV-TRONG-TAB, phương án B): giá Giờ vàng CHỈ trong tab Giờ vàng (Ưu đãi › Giờ vàng, nhóm Giờ vàng ở Menu, Trang món mở từ đó).
  const nhomGvMon = (t) => t.locator('.grid2 .prod-card', { hasText: 'Trà Lục Bảo' }).first();
  await may('trước giờ 390', {}, async (t) => {
    await t.goto(URL0 + '/menu'); await the(t, 'Trà Lục Bảo').waitFor(); await cho(t);
    k('H1 Menu (nhóm thường) trước giờ: thẻ Trà Lục Bảo KHÔNG nhãn / giá Giờ vàng, giá thường', await the(t, 'Trà Lục Bảo').locator('.pill.gv').count() === 0
      && /35\.000/.test(await the(t, 'Trà Lục Bảo').locator('.prod-body').innerText()) && !/17\.500/.test(await the(t, 'Trà Lục Bảo').innerText()));
    k('H2 Menu: món hệ số 3 có nhãn "×3 điểm" TRÊN ẢNH (góc phải trên); món hệ số 1 không có', /×3 điểm/.test(await the(t, 'Phổ Nhĩ').locator('.prod-img .nhan-he-so').innerText()) && await the(t, 'Trà Lục Bảo').locator('.nhan-he-so').count() === 0
      && await the(t, 'Phổ Nhĩ').locator('.prod-img .nhan-he-so').evaluate((e) => { const a = e.getBoundingClientRect(), b = e.parentElement.getBoundingClientRect(); return a.top - b.top < 14 && b.right - a.right < 14 && a.left > b.left + b.width / 3; }));
    { const cfm = await the(t, 'Cà phê Muối').locator('.nhan-he-so').allInnerTexts(), nec = await the(t, 'Nước ép').locator('.nhan-he-so').allInnerTexts();
      k('H2b v65 Menu: hệ số lẻ "×1,5 điểm"; món trong đợt nhân điểm CHỈ một nhãn "×2 điểm tới 25/12" (không kèm ×1,5)', J(cfm.map((x) => x.replace(/\s+/g, ' ').trim())) === J(['×1,5 điểm']) && J(nec.map((x) => x.replace(/\s+/g, ' ').trim())) === J(['×2 điểm tới 25/12']), J([cfm, nec])); }
    k('H3 "Đã bán hết" phủ cả ảnh thẻ (position absolute)', (await the(t, 'Tàu hũ').locator('.stock-out').evaluate((e) => getComputedStyle(e).position)) === 'absolute');
    k('H4 không tràn ngang', !(await t.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)));
    await t.goto(URL0 + '/menu/gio-vang'); await t.locator('.gv-head').waitFor(); await cho(t);
    const nhomGv = await t.locator('.grid2 .prod-name').allInnerTexts();
    k('H2c nhóm Giờ vàng ở Menu: cùng luật với tab Ưu đãi (không có Nước ép); đầu khối "giảm đến 50%"', !nhomGv.some((x) => /Nước ép/.test(x)) && nhomGv.includes('Trà Lục Bảo')
      && /giảm đến 50%/.test(await t.locator('.gv-head').innerText()) && await t.locator('.gv-head [data-nd="menu.gv.khungDen"]').count() === 1, J(nhomGv));
    const nhan = await nhomGvMon(t).locator('.pill.gv').innerText();
    k('H1b TRONG nhóm Giờ vàng: nhãn mờ "Mở lúc 14:00 · 17.500đ" (opacity < 1), giá thường vẫn mua được tới giờ', /Mở lúc 14:00 · 17\.500đ/.test(nhan)
      && +(await nhomGvMon(t).locator('.pill.gv').evaluate((e) => getComputedStyle(e).opacity)) < 1, nhan);
    await nhomGvMon(t).click(); await t.locator('#detail .gv-note').waitFor(); await cho(t);
    const note = await t.locator('#detail .gv-note').innerText();
    k('H6 Trang món MỞ TỪ nhóm Giờ vàng, trước giờ: "…: còn 17.500đ (−50%). Đặt trước 14:00 vẫn tính giá thường."', /Giờ vàng 14:00–16:00: còn 17\.500đ \(−50%\)\. Đặt trước 14:00 vẫn tính giá thường\./.test(note), note);
    await t.reload(); await t.locator('#detail').waitFor(); await cho(t);
    k('H6 tải lại Trang món mở từ Giờ vàng → vẫn giữ câu Giờ vàng', await t.locator('#detail .gv-note').count() === 1);
    await t.goto(URL0 + '/menu/gio-vang'); await t.locator('.gv-head').waitFor(); await cho(t);
    await t.locator('.grid2 .prod-card', { hasText: 'Phổ Nhĩ' }).first().click(); await t.locator('#detail').waitFor(); await cho(t);
    k('H6 Trang món hệ số 3: nhãn "×3 điểm" trên ảnh lớn', /×3 điểm/.test(await t.locator('#detail .detail-hero .nhan-he-so').innerText()));
    const coRow = t.locator('#detail .size-opt');
    if (await coRow.count() >= 2) {
      k('H6b (mở từ Giờ vàng) cỡ Thường có giá báo trước → câu "còn 31.200đ"', /còn 31\.200đ/.test(await t.locator('#detail .gv-note').innerText()));
      await coRow.nth(1).click(); await cho(t);
      k('H6b chọn cỡ Lớn (POS báo trước null cho cỡ này) → KHÔNG câu Giờ vàng (không báo % cỡ này không được)', await t.locator('#detail .gv-note').count() === 0);
      await coRow.nth(0).click(); await cho(t);
    } else k('H6b món TPN có 2 cỡ trong POS giả', false);
    await t.goto(URL0 + '/mon/tra-luc-bao'); await t.locator('#detail').waitFor(); await cho(t);
    k('H6c Trang món mở THẲNG (không từ Giờ vàng) → không câu / giá Giờ vàng', await t.locator('#detail .gv-note').count() === 0 && !/17\.500/.test(await t.locator('#detail').innerText()));
    await t.goto(URL0 + '/mon/tra-pho-nhi-tao-do'); await t.locator('#detail').waitFor(); await cho(t);
    await t.locator('#detail .add-btn, #detail button:has-text("Thêm vào giỏ")').first().click(); await cho(t);
    await t.goto(URL0 + '/giohang'); await t.locator('.bang-tien .summary-row.total').waitFor(); await cho(t);
    k('H7 Giỏ: "Dự kiến nhận 12 điểm" dưới Tổng cộng; trước giờ không nhãn "Giờ vàng" trên dòng', /Dự kiến nhận 12 điểm/.test(await t.locator('.bang-tien .diem-du-kien').innerText()) && await t.locator('.cart-item .gio-gv').count() === 0);
    await t.goto(URL0 + '/uudai'); await t.locator('#rewards .ud-moi').first().waitFor(); await cho(t);
    k('H5 banner Ưu đãi: "giảm đến 50%" (các món khác %), có data-nd ud.gv.giamDen (sửa được ở /admin)', /giảm đến 50%/.test(await t.locator('#rewards .rw-ban').innerText())
      && await t.locator('#rewards .rw-ban [data-nd="ud.gv.giamDen"]').count() === 1);
    await t.locator('#rewards .ud-moi .hseg button', { hasText: 'Giờ vàng' }).click(); await cho(t);
    const sap = await t.locator('#rewards .ud-gv-sap').evaluateAll((es) => es.map((e) => [e.querySelector('.prod-name').textContent, (e.querySelector('.prod-price .now') || {}).textContent, (e.querySelector('.prod-price .old') || {}).textContent || '', e.classList.contains('het'), !!e.querySelector('.stock-out')]));
    k('H5 tab Giờ vàng trước giờ: giá POS báo trước + giá gốc gạch; Tàu hũ hết hàng → " het" + "Đã bán hết"; Nước ép (báo trước null) không có',
      J(sap) === J([['Trà Lục Bảo', '17.500đ', '35.000đ', false, false], ['Trà Phổ Nhĩ Táo Đỏ', '31.200đ', '39.000đ', false, false], ['Cà phê Muối', '25.000đ', '39.000đ', false, false], ['Tàu hũ Gừng', '20.000đ', '25.000đ', true, true]]), J(sap));
    const url0 = t.url(); await t.locator('#rewards .ud-gv-sap').first().click({ force: true }); await cho(t);
    k('H5 chạm thẻ chưa tới giờ → không mở Trang món', t.url() === url0, t.url());
    await t.goto(URL0 + '/uudai'); await t.locator('#ud-lich-su').waitFor(); await t.locator('#rewards .tx-item').first().waitFor(); await cho(t);
    const ls = await t.locator('#rewards .tx-item .info .t').allInnerTexts();
    k('H8 Lịch sử điểm: dòng quan_tang hiện "Quán tặng" (không lộ lý do nội bộ); dòng khác giữ reason POS', J(ls) === J(['Quán tặng', 'Điểm đơn #HD0012 (×1)']), J(ls));
    k('H8 Ví voucher: chip nguồn "Quán tặng"', /Quán tặng/.test(await t.locator('#rewards .vc-chip').first().innerText()));
  });
  await may('đợt nhân điểm, món hệ số 1 không nhu cầu', { sua: (pos) => { pos.menu.data.find((x) => x.ma === 'THH').nhu_cau = []; } }, async (t) => {
    await t.goto(URL0 + '/menu'); await the(t, 'Tàu hũ').waitFor(); await cho(t);
    const thh = await the(t, 'Tàu hũ').locator('.nhan-he-so').allInnerTexts();
    k('H2c v65 Menu: món hệ số 1, không nhãn nhu cầu, trong đợt nhân điểm VẪN có nhãn "×2,5 điểm tới 24/12"', J(thh.map((x) => x.replace(/\s+/g, ' ').trim())) === J(['×2,5 điểm tới 24/12']), J(thh));
  });
  await may('đợt + Giờ vàng thắng', { dang: true, sua: (pos) => { const m = pos.menu.data.find((x) => x.ma === 'TLB'); m.dot = { ten: 'Khai trương', pt: 10, cong_hang: false, den: '2026-12-31' }; m.gia_dot = 31500; } }, async (t) => {
    await t.goto(URL0 + '/menu'); await the(t, 'Trà Lục Bảo').waitFor(); await cho(t);
    const tlb = await the(t, 'Trà Lục Bảo').innerText();
    k('H14 món có đợt −10% mà Giờ vàng −50% thắng: Menu nhóm thường hiện số ĐỢT (−10%), không 17.500đ / −50%', /−10%|-10%/.test(tlb) && !/17\.500|−50%|-50%/.test(tlb), tlb.replace(/\n/g, ' | '));
    await t.goto(URL0 + '/uudai'); await t.locator('#rewards .ud-moi').first().waitFor(); await cho(t);
    const dsN = await t.locator('#rewards .ud-luoi .prod-card').evaluateAll((es) => es.map((e) => e.innerText.replace(/\n/g, ' ')));
    const tlbN = dsN.filter((x) => /Lục Bảo/.test(x));
    k('H14 "Ưu đãi nhiều nhất": Trà Lục Bảo CÓ MẶT (món có đợt) với −10% của đợt, không −50%', tlbN.length === 1 && tlbN.every((x) => /−10%|-10%/.test(x) && !/−50%|-50%|17\.500/.test(x)), J(dsN));
    await t.goto(URL0 + '/mon/tra-luc-bao'); await t.locator('#detail').waitFor(); await cho(t);
    await t.locator('#detail .add-btn, #detail button:has-text("Thêm vào giỏ")').first().click(); await cho(t);
    await t.goto(URL0 + '/giohang'); await t.locator('.bang-tien .summary-row.total').waitFor(); await cho(t);
    k('H14 giỏ: dòng Trà Lục Bảo có nhãn "Giờ vàng" (Giờ vàng thắng đợt)', await t.locator('.cart-item', { hasText: 'Trà Lục Bảo' }).locator('.gio-gv').count() === 1);
  });
  await may('đang chạy', { dang: true }, async (t) => {
    await t.goto(URL0 + '/menu'); await the(t, 'Cà phê Muối').waitFor(); await cho(t);
    k('H15 đang chạy: món đang giảm Giờ vàng (Phổ Nhĩ hệ số 3, Cà phê Muối ×1,5) KHÔNG có nhãn "×N điểm" (đơn Giờ vàng 0 điểm — Điều kiện 8.3); ngoài giờ vẫn có (H2)',
      await the(t, 'Phổ Nhĩ').locator('.nhan-he-so').count() === 0 && await the(t, 'Cà phê Muối').locator('.nhan-he-so').count() === 0);
    const tlb = await the(t, 'Trà Lục Bảo').innerText();
    k('H9 đang chạy, Menu nhóm thường: Trà Lục Bảo giá thường 35.000, không −50% / 17.500đ / nhãn Giờ vàng', /35\.000/.test(tlb) && !/17\.500|−50%|-50%|Giờ vàng/.test(tlb), tlb.replace(/\n/g, ' | '));
    await t.goto(URL0 + '/menu/gio-vang'); await t.locator('.gv-head').waitFor(); await cho(t);
    const cf = await t.locator('.grid2 .prod-card', { hasText: 'Cà phê Muối' }).first().innerText();
    k('H9 nhóm Giờ vàng: nhãn mỗi món đúng % riêng (Cà phê Muối −36%, không −50%)', /Giờ vàng −36%/.test(cf) && !/−50%/.test(cf), cf.replace(/\n/g, ' | '));
    await t.locator('.grid2 .prod-card', { hasText: 'Trà Lục Bảo' }).first().click(); await t.locator('#detail').waitFor(); await cho(t);
    k('H9c Trang món mở từ nhóm Giờ vàng (đang chạy): giá 17.500đ', /17\.500đ/.test(await t.locator('#detail').innerText()));
    await t.locator('#detail .add-btn, #detail button:has-text("Thêm vào giỏ")').first().click(); await cho(t);
    await t.goto(URL0 + '/mon/tra-pho-nhi-tao-do'); await t.locator('#detail').waitFor(); await cho(t);
    await t.locator('#detail .add-btn, #detail button:has-text("Thêm vào giỏ")').first().click(); await cho(t);
    await t.goto(URL0 + '/giohang'); await t.locator('.bang-tien .summary-row.total').waitFor(); await cho(t);
    const nhanGio = await t.locator('.cart-item').evaluateAll((es) => es.map((e) => [e.querySelector('.cart-name').textContent, !!e.querySelector('.gio-gv[data-nd="gio.gvNhan"]')]));
    k('H12 Giỏ khi đang chạy: món được giảm Giờ vàng có nhãn "Giờ vàng" (data-nd gio.gvNhan) — kể cả món thêm từ Menu thường (Phổ Nhĩ, trong Giờ vàng ở POS giả); trước giờ không nhãn (H7)',
      J(nhanGio) === J([['Trà Lục Bảo', true], ['Trà Phổ Nhĩ Táo Đỏ', true]]), J(nhanGio));
    await t.goto(URL0 + '/uudai'); await t.locator('#rewards .ud-moi').first().waitFor(); await cho(t);
    const nhieu = t.locator('#rewards .ud-moi .hseg button', { hasText: 'nhiều' });
    if (await nhieu.count()) { await nhieu.first().click(); await cho(t); }
    const dsNhieu = await t.locator('#rewards .ud-luoi .prod-name').allInnerTexts();
    k('H13 tab "Ưu đãi nhiều nhất": KHÔNG có món chỉ giảm nhờ Giờ vàng (Trà Lục Bảo, Cà phê Muối)', !dsNhieu.some((x) => /Lục Bảo|Cà phê Muối/.test(x)), J(dsNhieu));
    await t.goto(URL0 + '/trangchu'); await t.locator('.hb-t-flash').waitFor(); await cho(t);
    k('H9 Trang chủ ô Giờ vàng: "tới" trên −50%', /tới/.test(await t.locator('.hb-t-flash .hb-ic').innerText()));
  });
  // C4 theo hành vi: Giờ vàng mở sau 4 giây; POS chuyển "đang chạy" → App phải lấy lại /menu ngay (không chờ nhịp 60 giây) và thẻ (nhóm Giờ vàng) hiện giá thật.
  const GV_SAP_TOI = (dang) => ({ dang, bat_dau: '2026-12-09T10:30:04', ket_thuc: '2026-12-09T12:00:00', mon: { TLB: { pt: 50, gia: 17500 } } });
  await may('vừa tới giờ', { gv: GV_SAP_TOI(false) }, async (t, pos) => {
    await t.goto(URL0 + '/menu/gio-vang'); await nhomGvMon(t).waitFor(); await cho(t);
    k('H11a mở App lúc chưa tới giờ: /menu gọi đúng MỘT lần (không gọi thừa khi /gio-vang về lần đầu)', pos.goiMenu === 1, String(pos.goiMenu));
    k('H11 trước giờ (nhóm Giờ vàng): thẻ nhãn mờ "Mở lúc 10:30 · 17.500đ"', /Mở lúc 10:30 · 17\.500đ/.test(await nhomGvMon(t).innerText()));
    const truoc = pos.goiMenu;
    pos.tinh.gvSap.dang = true;
    for (let i = 0; i < 30 && pos.goiMenu === truoc; i++) await t.waitForTimeout(500); // App hỏi lại /gio-vang khi tới giờ (≤ 5 giây), thấy "đang chạy" → phải gọi /menu
    await cho(t);
    const sau = await nhomGvMon(t).innerText();
    k('H11 tới giờ, POS báo đang chạy → App lấy lại /menu ngay; thẻ sáng lên với giá thật 17.500đ + "Giờ vàng −50%"', pos.goiMenu > truoc && /17\.500đ/.test(sau) && /Giờ vàng −50%/.test(sau) && !/Mở lúc/.test(sau), `${truoc}→${pos.goiMenu} ${sau.replace(/\n/g, ' | ')}`);
  });
  await may('điểm 0 + POS cũ', { gvSap: false, diem: 0 }, async (t) => {
    await t.goto(URL0 + '/mon/tra-pho-nhi-tao-do'); await t.locator('#detail').waitFor(); await cho(t);
    await t.locator('#detail .add-btn, #detail button:has-text("Thêm vào giỏ")').first().click(); await cho(t);
    await t.goto(URL0 + '/giohang'); await t.locator('.bang-tien .summary-row.total').waitFor(); await cho(t);
    k('H10 diem_du_kien 0 → không dòng "Dự kiến nhận"', await t.locator('.bang-tien .diem-du-kien').count() === 0);
  });
  await trinh.close();
}

(async () => {
  console.log('KH-HD64 — hợp đồng v62 + v63 + v64');
  await tinh();
  await trinhDuyet();
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
