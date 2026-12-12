#!/usr/bin/env node
// THỬ KH-IOS-WEB-2 — trang Chính sách riêng tư (nội dung cố định, kiểu văn bản pháp lý), ô đồng ý khi đăng ký, màn đồng ý của khách cũ (hỏi MỘT lần),
// Xoá tài khoản (Apple 5.1.1), thông tin quán ở màn Hỗ trợ (A5). POS giả có ĐỦ ba cửa mới theo hợp đồng ĐÃ HẸN (XOA-TK-1 + DONG-Y-1, thư POS 02–03.12).
// Phần 1: hàm thuần + đọc nguồn + danh mục + bản dựng Vite thật (chạy ở mọi nơi) · Phần 2: App thật trong Chromium 360 · 390 · 430 · 768 (khuôn thu_KHMK1.js).
// KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng). CHI_CA=<chữ> chỉ chạy các ca trình duyệt có tên chứa chữ đó (dot_bien_tay.js dùng).
// Chạy: node cong_cu/thu_KHIOSWEB2.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const doc = (f) => (/\.(jsx?|css)$/.test(f) ? boChuThich(docTho(f)) : docTho(f));
// Tệp chưa có (code gốc trước việc này) → khối rỗng: các ca dùng nó đỏ chứ không làm cả bài dừng.
const khoiRong = () => { const p = new Proxy(function () {}, { get: (_, ten) => (ten === 'then' ? undefined : ten === Symbol.toPrimitive ? () => 0 : p), apply: () => p }); return p; };
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href).catch(khoiRong);
const thu = async (ten, f) => { try { const [dung, them] = [].concat(await f()); k(ten, dung, them); } catch (e) { k(ten, false, String(e && e.message).split('\n')[0]); } };

const SDT = '0909123456';
const MK = 'traSen2026';
const MA = '482916'; // mã Zalo giả — khác đuôi số điện thoại để phép kiểm "không lưu mã" không bắt nhầm
const PIN_SHA = 'b4acdb0e8e3fbd6afa47612982d1c040c448c6cbc23dd64007e74b1e87f0a600';
const TEP_CS = 'src/noiDung/coDinh/chinh_sach_v1.md';
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
// Số phiên bản chính sách ĐANG DÙNG — đọc THẬT từ src/chinhSach.js (KH-DKGD: gộp cuối đổi PHIEN_BAN_CHINH_SACH 1 → 2 thì bài vẫn xanh, không sửa bài).
let PB = 1;

if (require.main === module) (async () => {
  console.log('Phần 1 — hàm thuần, đọc nguồn, danh mục, bản dựng Vite');
  const CS = await nap('src/chinhSach.js');
  if (Number.isInteger(CS.PHIEN_BAN_CHINH_SACH)) PB = CS.PHIEN_BAN_CHINH_SACH;
  const L = await nap('src/luongDangNhap.js');
  const DD = await nap('src/dinhDang.js');
  const IDX = await nap('src/noiDung/nd/index.js');
  const ND = await nap('src/noiDung/nd.js');
  const DUONG = await nap('src/duongDan.js');
  const CTP = await nap('src/kiemKhop/canTuPos.js');
  const LH = await nap('src/noiDung/lienHe.js');
  const md = docTho(TEP_CS);

  // ── A1 tệp chính sách ──
  k('A1 src/noiDung/coDinh/chinh_sach_v1.md = bản chủ quán duyệt 03.12 07:35: 13 641 byte, sha256 ghim', fs.existsSync(path.join(GOC, TEP_CS)) && fs.statSync(path.join(GOC, TEP_CS)).size === 13641 && sha(fs.readFileSync(path.join(GOC, TEP_CS))) === PIN_SHA, TEP_CS);
  const goc = path.join(GOC, 'viec/KH-IOS-WEB-2/chinh_sach_v1.md');
  k('A1 giống từng byte tệp ở viec/KH-IOS-WEB-2/chinh_sach_v1.md (chat soạn)', fs.existsSync(goc) && fs.existsSync(path.join(GOC, TEP_CS)) && fs.readFileSync(goc).equals(fs.readFileSync(path.join(GOC, TEP_CS))));
  k('A1 tệp có đủ 12 mục "## Điều" và dòng "Ngày có hiệu lực", KHÔNG số điện thoại ở Điều 1', (md.match(/^## Điều \d+\./gm) || []).length === 12 && /^\*\*Ngày có hiệu lực: 07 tháng 12 năm 2026\*\*$/m.test(md) && !/\b0\d{9}\b|\+?84\d{9}/.test(md.split('## Điều 2')[0]));
  k('A1 chính sách KHÔNG vào danh mục /admin (cố định trong mã, chủ quán 02.12)', !IDX.DANH_MUC.some((m) => /chinh_?sach_?v|chinhSachNoiDung/i.test(m.khoa)) && !IDX.DANH_MUC.some((m) => typeof m.macDinh === 'string' && m.macDinh.includes('Luật Bảo vệ dữ liệu cá nhân số 91/2025')));

  // ── A2 khoiChinhSach ──
  await thu('A2 PHIEN_BAN_CHINH_SACH là số của một tệp chinh_sach_v<N>.md có thật (1, gộp cuối 2); khoiChinhSach trên v1: 1 h1, 1 phu, 2 mo, 1 hieuLuc, 12 h2, 24 li', () => {
    const kh = CS.khoiChinhSach(md);
    const dem = (l) => kh.filter((x) => x.loai === l).length;
    return [Number.isInteger(CS.PHIEN_BAN_CHINH_SACH) && CS.PHIEN_BAN_CHINH_SACH >= 1 && fs.existsSync(path.join(GOC, `src/noiDung/coDinh/chinh_sach_v${CS.PHIEN_BAN_CHINH_SACH}.md`)) && dem('h1') === 1 && dem('phu') === 1 && dem('mo') === 2 && dem('hieuLuc') === 1 && dem('h2') === 12 && dem('li') === 24, JSON.stringify(['h1', 'phu', 'mo', 'hieuLuc', 'h2', 'li', 'p'].map(dem))];
  });
  await thu('A2 khối riêng theo VỊ TRÍ / MẪU: phu ngay sau h1; mo trước h2 đầu; hieuLuc là khối cuối', () => {
    const kh = CS.khoiChinhSach(md);
    const i1 = kh.findIndex((x) => x.loai === 'h1'), iH2 = kh.findIndex((x) => x.loai === 'h2');
    return [kh[i1 + 1].loai === 'phu' && kh[i1 + 2].loai === 'mo' && kh[i1 + 3].loai === 'mo' && kh[i1 + 4].loai === 'h2' && i1 + 4 === iH2 && kh[kh.length - 1].loai === 'hieuLuc', kh.slice(0, 6).map((x) => x.loai).join(',')];
  });
  await thu('A2 nghiêng *…* và đậm nghiêng lồng nhau: phu nghiêng cả đoạn; đoạn mở đầu có "Tứ Quý Đường" đậm + nghiêng, chữ quanh nó nghiêng không đậm', () => {
    const kh = CS.khoiChinhSach(md);
    const phu = kh.find((x) => x.loai === 'phu').dong[0];
    const mo = kh.find((x) => x.loai === 'mo').dong[0];
    const dn = mo.find((s) => s.chu === '"Tứ Quý Đường"');
    const truoc = mo.find((s) => s.chu.startsWith('(sau đây gọi là'));
    return [phu.length === 1 && phu[0].nghieng === true && !phu[0].dam && !!dn && dn.dam === true && dn.nghieng === true && !!truoc && truoc.nghieng === true && !truoc.dam
      && mo[0].chu.startsWith('Hộ kinh doanh Tứ Quý Đường') && !mo[0].nghieng && !mo[0].dam, JSON.stringify(mo.slice(0, 3))];
  });
  await thu('A2 chữ đậm mục con "2.1. …" là đậm (không nghiêng); ngày hiệu lực đậm', () => {
    const kh = CS.khoiChinhSach(md);
    const mucCon = kh.flatMap((x) => x.dong).flat().find((s) => /^2\.1\. /.test(s.chu));
    const hl = kh.find((x) => x.loai === 'hieuLuc').dong[0][0];
    return [!!mucCon && mucCon.dam === true && !mucCon.nghieng && hl.dam === true && /^Ngày có hiệu lực/.test(hl.chu), JSON.stringify(mucCon)];
  });
  await thu('A2 không mất ký tự nào: ghép lại chữ từng dòng = chữ tệp bỏ dấu markdown (# ## - *), dòng trống bỏ', () => {
    const mong = md.split('\n').filter((d) => d.trim()).map((d) => d.replace(/^(#{1,2} |- )/, '').replace(/\*/g, ''));
    const ra = CS.khoiChinhSach(md).flatMap((x) => x.dong.map((d) => d.map((s) => s.chu).join('')));
    const lech = mong.findIndex((d, i) => d !== ra[i]);
    return [mong.length === ra.length && lech < 0, `${mong.length}/${ra.length} lệch ở dòng ${lech}`];
  });
  await thu('A2 dòng liền nhau trong một đoạn = xuống dòng (Điều 1: 3 dòng địa chỉ / email); chữ lạ giữ nguyên; rỗng / null không ném', () => {
    const d1 = CS.khoiChinhSach(md).find((x) => x.loai === 'p' && x.dong[0].map((s) => s.chu).join('').startsWith('Bên quyết định'));
    const la = CS.khoiChinhSach('## Điều 1\n[Xoá tài khoản] <b>x</b> {a}\n\n- mục\n\n**Ngày có hiệu lực**');
    return [!!d1 && d1.dong.length === 5 && d1.dong[3].map((s) => s.chu).join('').startsWith('Email: ') && la.length === 4 && la[1].dong[0][0].chu === '[Xoá tài khoản] <b>x</b> {a}' && la[2].loai === 'li' && la[3].loai === 'hieuLuc'
      && CS.khoiChinhSach('').length === 0 && CS.khoiChinhSach(null).length === 0, JSON.stringify(la.map((x) => x.loai))];
  });
  const cs = doc('src/chinhSach.js') + doc('src/pages/ChinhSach.jsx');
  k('A2 không thư viện Markdown, không dangerouslySetInnerHTML, không HTML thô; số phiên bản KHÔNG hiện trên trang', !/dangerouslySetInnerHTML|innerHTML|from 'marked'|from 'markdown|remark|showdown/i.test(cs) && !/PHIEN_BAN/.test(doc('src/pages/ChinhSach.jsx')));
  await thu('A2 bảng phiên bản: Node / esbuild không có glob → bảng rỗng, hàm không vỡ (bài thử dựng App cũ không bị phá)', () => [typeof CS.BANG_CHINH_SACH === 'object' && Object.keys(CS.BANG_CHINH_SACH).length === 0 && CS.chinhSachHienTai() === '']);
  await thu('A2 Vite THẬT dựng ra bản có đủ chữ chính sách (glob ?raw chạy): bảng có v1 = tệp, trong bản dựng có tiêu đề Điều 12 + ngày hiệu lực', async () => {
    const { build } = await import('vite');
    const r = await build({ root: GOC, logLevel: 'silent', build: { write: false, minify: false, reportCompressedSize: false } });
    const ra = [].concat(r).flatMap((x) => x.output || []).filter((o) => o.type === 'chunk').map((o) => o.code).join('\n');
    return [ra.includes('Điều 12. Hiệu lực và cập nhật Chính sách') && ra.includes('Ngày có hiệu lực: 07 tháng 12 năm 2026') && ra.includes('chinh_sach_v1.md'), `dài ${ra.length}`];
  });

  // ── C3 canHoiDongY ──
  await thu('C3 canHoiDongY: vắng khoá → không · null → có · 0 → có · số < bản hiện tại → có · bản hiện tại / mới hơn → không · lạ → không · không khách → không', () => {
    const b = [[{}, false], [{ ten: 'x' }, false], [{ dong_y_phien_ban: null }, true], [{ dong_y_phien_ban: 0 }, true], [{ dong_y_phien_ban: 1 }, 1 < PB], [{ dong_y_phien_ban: PB - 1 }, PB - 1 >= 0], [{ dong_y_phien_ban: PB }, false], [{ dong_y_phien_ban: PB + 1 }, false], [{ dong_y_phien_ban: '1' }, false], [{ dong_y_phien_ban: NaN }, false], [null, false], [undefined, false]];
    const sai = b.filter(([kh, ra]) => CS.canHoiDongY(kh) !== ra);
    return [sai.length === 0, JSON.stringify(sai)];
  });

  // ── C2 / C1 luồng đăng ký ──
  await thu('C2 truongThem: đã đồng ý → dong_y_chinh_sach là SỐ bản hiện tại (kiểu number); chưa / không truyền → BỎ HẲN trường (không null, không chuỗi)', () => {
    const co = L.truongThem('chi', '12 Phố X', '', true), khong = L.truongThem('chi', '', '', false), macDinh = L.truongThem('chi', '');
    return [co.dong_y_chinh_sach === PB && typeof co.dong_y_chinh_sach === 'number' && co.xung_ho === 'chi' && co.dia_chi === '12 Phố X'
      && !('dong_y_chinh_sach' in khong) && !('dong_y_chinh_sach' in macDinh) && !Object.values({ ...co, ...khong, ...macDinh }).includes(null), JSON.stringify([co, khong, macDinh])];
  });
  await thu('C2 bản 2 truongThem(xungHo, diaChi, maGioiThieu, dongY): mã giới thiệu VÀ đồng ý cùng đi, đúng kiểu; thiếu cái nào thì bỏ HẲN trường đó', () => {
    const ca = L.truongThem('chi', '', ' ab12 ', true), chiMa = L.truongThem('chi', '', 'ab12', false), chiDy = L.truongThem('chi', '', '  ', true);
    return [ca.ma_gioi_thieu === 'AB12' && ca.dong_y_chinh_sach === PB && typeof ca.dong_y_chinh_sach === 'number'
      && chiMa.ma_gioi_thieu === 'AB12' && !('dong_y_chinh_sach' in chiMa) && chiDy.dong_y_chinh_sach === PB && !('ma_gioi_thieu' in chiDy), JSON.stringify([ca, chiMa, chiDy])];
  });
  await thu('C1 duDieuKienHoanTat: chưa đánh ô đồng ý → KHÔNG; đánh + đủ tên, xưng hô → có; thiếu tên / xưng hô → không; chỗ gọi cũ (2 đối số) giữ nghĩa', () => {
    const f = L.duDieuKienHoanTat;
    return [f({ ten: 'Linh', xungHo: 'chi', dongY: false }) === false && f({ ten: 'Linh', xungHo: 'chi', dongY: true }) === true && f({ ten: '', xungHo: 'chi', dongY: true }) === false
      && f({ ten: 'Linh', xungHo: '', dongY: true }) === false && f({ ten: 'Linh', xungHo: 'chi' }) === true && f({ ten: 'Linh', xungHo: 'chi', dongY: 'true' }) === false];
  });
  const dn = doc('src/pages/DangNhap.jsx');
  k('C1 DangNhap.jsx: ô đồng ý KHÔNG đánh sẵn (useState(false)), chỉ ở bước thongtin; truongThem nhận cờ; xacMinh bước ma không gửi trường', /const \[dongY, datDongY\] = useState\(false\)/.test(dn) && /truongThem\(xungHo, diaChi, ndHien\('hien\.dn\.gt'\) \? maGt : '', dongY\)/.test(dn) && /buoc === 'thongtin' \? truongThem\(/.test(dn) && /type="checkbox" checked=\{dongY\}/.test(dn));
  k('C1 bản 2 bước "Thông tin của bạn": thứ tự Tên → Xưng hô → Địa chỉ → Mã giới thiệu → ô đồng ý → nút Hoàn tất', ['id="ten"', 'dn.tt.xh', 'id="dia-chi"', 'id="ma-gioi-thieu"', 'className="dy-o"', "ndDau('dn.tt.nut')"].map((x) => dn.indexOf(x)).every((v, i, a) => v > 0 && (i === 0 || v > a[i - 1])));
  k('C1 DangNhap.jsx: bảng nổi chính sách (BangChinhSach) KHÔNG rời màn — không điều hướng (location / history / di / thay), không đánh dấu khi đóng; bấm chữ chính sách chỉ mở bảng', /<BangChinhSach dong=\{\(\) => datDocCs\(false\)\} \/>/.test(dn) && /className="dy-lk" onClick=\{\(e\) => \{ e\.preventDefault\(\); datDocCs\(true\); \}\}/.test(dn) && !/location|history\.|\bdi\(|\bthay\(|taoDuongDan\('chinhsach'/.test(dn.replace(/taoDuongDan\('(?!chinhsach)[^)]*\)/g, '')) && !/datDongY\(true\)/.test(dn));
  k('C1 veBuoc1 (đổi số / quay lại) đặt lại ô đồng ý — người khác có thể ngồi trước máy', /const veBuoc1 = \(\) => \{[^}]*datDongY\(false\)/.test(dn));

  // ── A3 đường dẫn ──
  const r1 = DUONG.docDuongDan('/chinh-sach-rieng-tu');
  k('A3 /chinh-sach-rieng-tu: trang chinhsach, KHÔNG cần đăng nhập, nút lùi về Trang chủ, tên tab riêng', r1.trang === 'chinhsach' && r1.canDN === false && r1.cha === '/trangchu' && r1.chuan === '/chinh-sach-rieng-tu' && DUONG.taoDuongDan('chinhsach') === '/chinh-sach-rieng-tu' && /Chính sách riêng tư/.test(DUONG.tieuDeTrang('chinhsach')), JSON.stringify(r1));
  k('A3 chưa đăng nhập vẫn vào được /chinh-sach-rieng-tu (canDangNhap = false)', L.canDangNhap('chinhsach', false) === false && L.canDangNhap('chinhsach', false, 'MA') === false);
  const r2 = DUONG.docDuongDan('/taikhoan/xoa');
  k('B1 /taikhoan/xoa: trang xoatk, tab taikhoan, CẦN đăng nhập, nút lùi về /taikhoan', r2.trang === 'xoatk' && r2.canDN === true && r2.tab === 'taikhoan' && r2.cha === '/taikhoan' && L.canDangNhap('xoatk', false) === true, JSON.stringify(r2));
  k('A4 ChinhSach.jsx: đầu màn DauManCon + nút lùi (luiVe) như các màn khác; App.jsx gắn tuyến, KHÔNG che /chinh-sach-rieng-tu (và /dieu-kien-giao-dich — KH-DKGD) bằng ManDongY', /<DauManCon tieuDe=\{nd\('csrt\.tieuDe'\)\} lui=\{lui\}/.test(doc('src/pages/ChinhSach.jsx')) && /trang === 'chinhsach' && <ChinhSach lui=\{luiVe\} canDongY=\{dangNhap && canHoiDongY\(khachToi\)\} \/>/.test(doc('src/App.jsx')) && /canHoiDongY\(khachToi\) && trang !== 'chinhsach' && trang !== 'dieukien' && !coVe\(\)/.test(doc('src/App.jsx')));
  const tk = doc('src/pages/TaiKhoan.jsx'), ht = doc('src/pages/HoTro.jsx');
  // KH-CHAN-TRANG-3 (chủ quán 12.12 08:41): dòng "Về Tứ Quý Đường & chính sách" + dòng Hỗ trợ gom vào hai nhóm kiểu Highlands "Hỗ trợ" · "Chính sách" — lối tới chính sách vẫn LUÔN có
  k('A4 Tài khoản: nhóm Hỗ trợ có dòng "Về Tứ Quý Đường" LUÔN hiện (không nằm trong coLienHe), nhóm Chính sách có "Chính sách bảo vệ dữ liệu cá nhân" LUÔN hiện (KH-CHAN-TRANG-3); Hỗ trợ có dòng cuối Chính sách riêng tư', /<NhomHoTroChinhSach moVe=\{moVe\}/.test(tk) && /\n\s*<DongGon k="tk\.ho\.ve" chon=\{moVe\} \/>/.test(doc('src/components/NhomHoTroChinhSach.jsx')) && /\n\s*<DongGon k="tk\.cs\.riengTu" chon=\{\(\) => moTrang\('chinhsach'\)\} \/>/.test(doc('src/components/NhomHoTroChinhSach.jsx')) && /bam\(moChinhSach\)/.test(ht) && /csrt\.dongHoTro/.test(ht));
  k('B1 Tài khoản: chữ "Xoá tài khoản" ngay dưới Đăng xuất, công tắc hien.xoaTK mặc định BẬT', /tk\.dangXuat" as="div" className="acc-out"[^\n]*\n\s*\{ndHien\('hien\.xoaTK'\) && <Chu k="xtk\.lien"/.test(tk) && (IDX.DANH_MUC.find((m) => m.khoa === 'hien.xoaTK') || {}).macDinh === true);

  // ── A5 Hỗ trợ ──
  await thu('A5 mặc định: ht.diaChi = "Liền kề 4 - 129 Trương Định, phường Tương Mai, Hà Nội"; điện thoại / Zalo / email TRỐNG; LIEN_HE.diaChi đọc được', () => [LH.LIEN_HE.diaChi === 'Liền kề 4 - 129 Trương Định, phường Tương Mai, Hà Nội' && LH.LIEN_HE.dienThoai === '' && LH.LIEN_HE.zalo === '' && LH.LIEN_HE.email === '']);
  k('A5 coLienHe GIỮ NGUYÊN 3 mục cũ (địa chỉ KHÔNG tính): chỉ địa chỉ → false; có số / Zalo / email → true', LH.coLienHe({ dienThoai: '', zalo: '', email: '', diaChi: 'x' }) === false && LH.coLienHe({ dienThoai: '1', zalo: '', email: '', diaChi: '' }) === true && LH.coLienHe({ dienThoai: '', zalo: 'z', email: '' }) === true && LH.coLienHe({ dienThoai: '', zalo: '', email: 'e@x.vn' }) === true);
  await thu('A5 linkZalo: https://zalo.me/… dùng NGUYÊN (chữ hiện bỏ https://) · số → zalo.me/<chữ số> như cũ · rỗng / rác → null', () => {
    const a = DD.linkZalo('https://zalo.me/hkdtuquyduong'), b = DD.linkZalo('0901 234 567'), c = DD.linkZalo(''), d = DD.linkZalo('abc'), e = DD.linkZalo('http://zalo.me/x');
    return [a.href === 'https://zalo.me/hkdtuquyduong' && a.chu === 'zalo.me/hkdtuquyduong' && b.href === 'https://zalo.me/0901234567' && b.chu === '0901 234 567' && c === null && d === null && e === null, JSON.stringify([a, b, c, d, e])];
  });
  await thu('A5 linkBanDo: https://www.google.com/maps?q=<địa chỉ mã hoá>, KHÔNG có chữ "api" (K2)', () => {
    const u = DD.linkBanDo('Liền kề 4 - 129 Trương Định, phường Tương Mai, Hà Nội');
    return [u === 'https://www.google.com/maps?q=' + encodeURIComponent('Liền kề 4 - 129 Trương Định, phường Tương Mai, Hà Nội') && !/api/i.test(u) && decodeURIComponent(u.split('q=')[1]).includes('Tương Mai'), u];
  });
  k('A5 HoTro.jsx: hàng chỉ Med cỡ 48 + giá trị (không nd(h.ten) làm chữ hiện), aria-label = tên hàng, biểu tượng phone / chat / mail / pin, hàng Chính sách dùng biểu tượng name',
    /aria-label=\{nd\(h\.ten\)\}/.test(ht) && /<Med ten=\{h\.bt\} s=\{48\} \/>/.test(ht) && !/\{nd\(h\.ten\)\}</.test(ht) && ['phone', 'chat', 'mail', 'pin'].every((x) => ht.includes(`bt: '${x}'`)) && /<Med ten="name" s=\{48\} \/>/.test(ht));
  k('A5 ba tên hàng cũ + tên hàng Đến quán vẫn là mục sửa được (ht.goi, ht.zalo.t, ht.email.t, ht.diaChi.t); ht.diaChi là mục mới', ['ht.goi', 'ht.zalo.t', 'ht.email.t', 'ht.diaChi.t', 'ht.diaChi'].every((x) => IDX.DANH_MUC.some((m) => m.khoa === x && m.loai === 'chu')));

  // ── D1 / D2 / mã lỗi ──
  const api = docTho('src/api.js');
  k("D1 api.js: ba cửa viết thẳng goi('GET','/toi/truoc-khi-xoa'), goi('POST','/toi/xoa-tai-khoan', …), goi('POST','/toi/dong-y', …)", /layTruocKhiXoa = \(\) => goi\('GET', '\/toi\/truoc-khi-xoa'\)/.test(api) && /xoaTaiKhoan = \(than\) => goi\('POST', '\/toi\/xoa-tai-khoan', than\)/.test(api) && /dongYChinhSach = \(phienBan\) => goi\('POST', '\/toi\/dong-y', \{ phien_ban: phienBan \}\)/.test(api));
  k('D1 api.js: không thêm lối fetch (vẫn đúng 2 chỗ); xacMinh giữ chữ ký (sdt, ma, ten, them)', (api.match(/\bfetch\(/g) || []).length === 2 && /xacMinh = \(sdt, ma, ten, them\) => goi\('POST', '\/dang-nhap\/xac-minh', \{ sdt, ma, ten, \.\.\.them \}\)/.test(api));
  const cuaCtp = (c) => CTP.CAN_TU_POS.find((x) => x.cua === c);
  k('D2 canTuPos: 2 cửa XOA-TK-1 co:true (hợp đồng v40, KH-HD-40) · POST /toi/dong-y + trường khach.dong_y_phien_ban của GET /toi (moi:true) DONG-Y-1 co:true (hợp đồng v39)',
    ['GET /toi/truoc-khi-xoa', 'POST /toi/xoa-tai-khoan'].every((c) => cuaCtp(c) && cuaCtp(c).co === true /* KH-HD-40: POS gộp XOA-TK-1 v40 */ && cuaCtp(c).viec_pos === 'XOA-TK-1' && cuaCtp(c).token === true) && cuaCtp('POST /toi/dong-y').co === true && cuaCtp('POST /toi/dong-y').viec_pos === 'DONG-Y-1'
    && CTP.CAN_TU_POS.some((x) => x.cua === 'GET /toi' && x.truong.includes('khach.dong_y_phien_ban') && x.moi === true && x.viec_pos === 'DONG-Y-1' && x.co === true));
  await thu('B5 mã lỗi mới: POS không kèm lời → câu danh mục riêng (không câu chung); có lời → nguyên lời POS', () => {
    const chung = ND.nd('loi.chung');
    const sai = ['XAC_NHAN_SAI', 'CON_DON_DANG_LAM', 'TK_GIA_DINH', 'CHUA_DONG_Y'].filter((c) => { const x = DD.loiTheoCode(c, ''); return !x || x === chung || x !== ND.nd(c === 'CHUA_DONG_Y' && CS.BAT_DIEU_KIEN ? 'loi.CHUA_DONG_Y_DK' : `loi.${c}`); }); // KH-DKGD: bật → câu nói cả hai văn bản
    return [sai.length === 0 && DD.loiTheoCode('MAT_KHAU_SAI', 'Lời POS') === 'Lời POS' && DD.loiTheoCode('CON_DON_DANG_LAM', 'Còn 1 đơn') === 'Còn 1 đơn', sai.join(',')];
  });

  // ── B6 / C5 nối trong App ──
  const app = doc('src/App.jsx');
  k('B6 App.jsx: xoá xong = dangXuat() + xoaSdtMay() + cờ daXoa (không viết quy tắc xoá mới); màn "Đã xoá" là lớp phủ của App', /const xoaXongTK = \(\) => \{ dangXuat\(\); xoaSdtMay\(\); datDaXoa\(true\); \}/.test(app) && /\{daXoa && <DaXoaTaiKhoan ve=\{\(\) => datDaXoa\(false\)\} \/>\}/.test(app));
  k('C5 App.jsx: "Để sau" = gỡ máy nhận tin (goKhiDeSau — KH-MAY-CHUNG 11.12) rồi thoát phiên như hết phiên (xoaToken + donPhien, KHÔNG dangXuat — giữ dữ liệu trên máy, chủ quán 05.12) rồi vào Menu, KHÔNG xoaSdtMay', /const deSauDongY = \(\) => \{ goKhiDeSau\(\)[^;]*; xoaToken\(\); donPhien\(\); thay\(taoDuongDan\('menu'\)\); \}/.test(app) && !/deSauDongY[^\n]*(xoaSdtMay|dangXuat\(|xoaTatCa)/.test(app));
  const mdy = doc('src/components/ManDongY.jsx');
  k('C4 ManDongY.jsx: nút chính "Đồng ý và tiếp tục" + nút phụ "Để sau" CÙNG cỡ (ghost-btn ép cùng padding / cỡ chữ), KHÔNG ô đánh dấu, đường dẫn đọc chính sách mở bảng nổi', /dy\.dongY/.test(mdy) && /dy\.deSau/.test(mdy) && !/type="checkbox"/.test(mdy) && /dy\.doc/.test(mdy) && /<BangChinhSach dong=\{\(\) => datDoc\(''\)\} \/>/.test(mdy) && /<button type="button" className="ghost-btn"[^>]*onClick=\{deSau\}/.test(mdy) && /\.dy-man \.checkout-btn, \.dy-man \.ghost-btn\{[^}]*min-height:48px[^}]*font-size:14px/.test(docTho('src/giaoDien/chinh_sach.css')));
  k('C5 ManDongY.jsx: POST /toi/dong-y gửi PHIEN_BAN_CHINH_SACH, ghi số vào bản /toi đang nhớ bằng gopToi (không tải lại App)', /dongYChinhSach\(PHIEN_BAN_CHINH_SACH\)/.test(mdy) && /gopToi\(cuaToi, \{ dong_y_phien_ban:/.test(mdy) && /gopToi\([^\n]*\n\s*cuaToi\.layMoi\(\);/.test(mdy));

  // ── C6 / E danh mục + chữ cứng + CSS ──
  k('C6 kiemDanhMuc sạch', ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 3).join(' | '));
  const TEP = ['src/chinhSach.js', 'src/pages/ChinhSach.jsx', 'src/pages/XoaTaiKhoan.jsx', 'src/components/ManDongY.jsx', 'src/pages/DangNhap.jsx', 'src/pages/TaiKhoan.jsx', 'src/pages/HoTro.jsx', 'src/luongDangNhap.js', 'src/App.jsx'];
  const theo = new Set(IDX.DANH_MUC.map((m) => m.khoa));
  const la = [];
  for (const f of TEP) for (const m of docTho(f).matchAll(/(?:nd|ndDau|ndPhan|ndHien)\(\s*'(\w+\.[\w.]+)'|\bk="(\w+\.[\w.]+)"|(?:ten|phu|khoaTieuDe)="(\w+\.[\w.]+)"/g)) { const x = m[1] || m[2] || m[3]; if (!theo.has(x)) la.push(`${f}:${x}`); }
  k('C6 mọi khoá nội dung dùng ở các màn mới / đổi có trong danh mục', la.length === 0, la.join(', '));
  const moi = ['xtk.lien', 'hien.xoaTK', 've.tieuDe', /* ve.phu gỡ — KH-CHAN-TRANG-3 */ 'pl.cs.riengTu', 'csrt.tieuDe', 'csrt.dongHoTro', 'xtk.tieuDe', 'xtk.nut', 'xtk.hieu', 'xtk.loi', 'dy.tieuDe', 'dy.p', 'dy.doc', 'dy.dongY', 'dy.deSau', 'dy.deSau.phu', 'dy.dk.truoc', 'dy.dk.lienKet', 'dy.dk.can', 'dy.loi', 'ht.diaChi', 'ht.diaChi.t', 'loi.XAC_NHAN_SAI', 'loi.CON_DON_DANG_LAM', 'loi.TK_GIA_DINH', 'loi.CHUA_DONG_Y', 'tieuDe.chinhsach', 'tieuDe.xoatk'];
  k('C6 các khoá phiếu yêu cầu đều có (mọi thứ mới khách thấy sửa được ở /admin)', moi.every((x) => theo.has(x)), moi.filter((x) => !theo.has(x)).join(','));
  const H = require(path.join(GOC, 'cong_cu/ha_no_chu.js'));
  const du = TEP.filter((f) => !/App\.jsx|DangNhap\.jsx|TaiKhoan\.jsx/.test(f)).filter((f) => !docTho(f) || H.demChuCung(docTho(f)) > 0);
  k('C6 không chữ tiếng Việt viết thẳng ở tệp MỚI / đổi (đếm = 0)', du.length === 0, du.join(', '));
  const css = doc('src/giaoDien/chinh_sach.css');
  const chon = [...css.matchAll(/([^{}]+)\{/g)].map((m) => m[1].trim()).filter((s) => !s.startsWith('@'));
  k('D4 chinh_sach.css: mọi bộ chọn có lớp tiền tố csrt- / xtk- / dy- (hoặc nằm gọn trong .support-row của màn Hỗ trợ); KHÔNG cs- của Chế độ sửa; nhập từ component', chon.length > 0 && chon.every((s) => s.split(',').every((p) => /\.(csrt|xtk|dy)-|^\.support-row /.test(p.trim()))) && !/\.cs-/.test(css) && ['pages/ChinhSach.jsx', 'pages/XoaTaiKhoan.jsx', 'components/ManDongY.jsx', 'pages/HoTro.jsx', 'pages/DangNhap.jsx'].every((f) => /giaoDien\/chinh_sach\.css/.test(docTho(`src/${f}`))), chon.filter((s) => !/\.(csrt|xtk|dy)-|^\.support-row /.test(s)).join(' | '));
  k('D4 kiểu trình bày theo khuôn App (chủ quán 10.12): thân 14,5px · dòng 1,62 · đậm 500 · canh trái · thẻ trắng bo góc · ô số Điều · ngày hiệu lực canh giữa · h1 canh giữa · KHÔNG giãn đều / thụt dòng', /\.csrt-van\{[^}]*font-size:14\.5px; line-height:1\.62; font-weight:500/.test(css) && /\.csrt-p, \.csrt-mo\{[^}]*text-align:left/.test(css) && /\.csrt-hieuLuc\{[^}]*text-align:center/.test(css) && /\.csrt-dau\{[^}]*text-align:center/.test(css) && /\.csrt-the\{[^}]*border-radius:16px/.test(css) && /\.csrt-so\{/.test(css) && !/text-align:justify|text-indent/.test(css.slice(css.indexOf('.csrt-van'), css.indexOf('.csrt-bang'))) && /\.csrt-van\{[^}]*max-width:70ch/.test(css));
  const nguonCam = TEP.map(docTho).join('\n');
  k('Cấm: không console.log, không ghi kho máy (setItem) ở các tệp mới, không lưu mật khẩu / mã', !/console\.log/.test(nguonCam) && !/setItem/.test(['src/chinhSach.js', 'src/pages/ChinhSach.jsx', 'src/pages/XoaTaiKhoan.jsx', 'src/components/ManDongY.jsx'].map(docTho).join('\n')));
  k('Cấm: việc này KHÔNG thêm apple-app-site-association (tệp ở .well-known là của KH-AASA-1, đi cùng bài thu_KHAASA1); src/luuMay.js không mang gì của việc này (KH-IOS-WEB-3)', !fs.existsSync(path.join(GOC, 'public/apple-app-site-association')) && (!fs.existsSync(path.join(GOC, 'public/.well-known/apple-app-site-association')) || fs.existsSync(path.join(GOC, 'cong_cu/thu_KHAASA1.js'))) && !/dong_?y|xoaTaiKhoan|chinhSach/i.test(docTho('src/luuMay.js')));

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw);
  }
  console.log(`  (chạy hết ${Math.round(process.uptime())} giây)`);
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

// ── POS giả: các cửa mới theo hợp đồng ĐÃ HẸN (XOA-TK-1, DONG-Y-1) + đủ cửa đăng nhập; cửa khác chuyển cho POS giả của thu_KHMUA1b.js kèm tok-A ──
const CONG_KHAI = ['/hang', '/gio-vang', '/gio-hoat-dong', '/chuong-trinh', '/quang-cao', '/goi-nap', '/menu'];
const XOA_DU = { success: true, so_du_vi: 70000, qua_chao_mung: { so_tien: 20000, het_han: '2026-12-31T23:59:59' }, diem: 1250, voucher_chua_dung: 2, qua_hien_vat_cho_nhan: 1 /* XOA-TB-1 */, the: { hang_ten: 'Vàng', het_han: '2027-03-15T23:59:59' },
  goi_tra_truoc_con: [{ ten: 'Gói trà 10 ly', con_lai: 3 }], don_dang_lam: 0, chan: null };
const XOA_RONG = { success: true, so_du_vi: 0, qua_chao_mung: null, diem: 0, voucher_chua_dung: 0, the: null, goi_tra_truoc_con: [], don_dang_lam: 0, chan: null };
const KHACH = (M) => ({ sdt: SDT, ten: 'Linh', ngay_tao: '2026-10-30T08:00:00', xung_ho: 'chi', dia_chi: null, ngay_sinh: null, qr: 'QR', hang: null, so_du_vi: 0, co_mat_khau: M.coMk,
  ...(M.dongY !== undefined ? { dong_y_phien_ban: M.dongY } : {}) });
const taoM = (them = {}) => ({ tok: new Set(['tok-A']), so: 0, goi: [], coMk: true, dongY: undefined, xoaTruoc: null, moi: false, ...them });

async function giaPos(ctx, M) {
  await ctx.route(/\/api\/kh\//, async (r) => {
    const req = r.request(), duong = new URL(req.url()).pathname.slice('/api/kh'.length), pt = req.method();
    let than = {}; try { than = JSON.parse(req.postData() || '{}'); } catch { /* không thân */ }
    const tok = ((req.headers().authorization || '').match(/^Bearer (.+)$/) || [])[1] || '';
    M.goi.push({ pt, duong, than, tok });
    const json = (st, o) => r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
    const loi = (st, code) => json(st, { error: `Lời POS: ${code}`, code });
    if (CONG_KHAI.includes(duong)) return r.fallback();
    if (duong === '/dang-nhap/xin-ma') return json(200, { success: true, lay_ma_tai_quay: false });
    if (duong === '/dang-nhap/xac-minh') {
      if (M.moi && !than.ten) return loi(400, 'CAN_TEN');
      const x = `tok-${++M.so}`; M.tok.add(x);
      return json(200, { success: true, token: x, khach: KHACH(M) });
    }
    if (!M.tok.has(tok)) return json(401, { error: 'Phiên đăng nhập đã hết', code: 'KH_TOKEN_SAI' });
    if (duong === '/toi' && pt === 'GET') return json(200, { success: true, khach: KHACH(M) });
    if (duong === '/gia-han') return json(200, { success: true, token: tok, het_han: '2027-01-30T08:00:00' });
    if (duong === '/toi/truoc-khi-xoa' && pt === 'GET') {
      if (M.xoa404Html) return r.fulfill({ status: 404, contentType: 'text/html', body: '<!DOCTYPE html><h1>Cannot GET /api/kh/toi/truoc-khi-xoa</h1>' }).catch(() => {});
      return M.xoaTruoc ? json(200, M.xoaTruoc) : loi(404, 'KHONG_TIM_THAY');
    }
    if (duong === '/toi/xoa-tai-khoan' && pt === 'POST') {
      if (M.treXoa) await new Promise((x) => setTimeout(x, M.treXoa));
      if (than.xac_nhan !== 'XOA') return loi(400, 'XAC_NHAN_SAI');
      if (M.coMk ? than.mat_khau !== MK : than.ma !== MA) return loi(400, M.coMk ? 'MAT_KHAU_SAI' : 'MA_SAI');
      if (M.thieuDaXoa) return json(200, { success: true }); // POS trả success mà KHÔNG nói đã xoá (da_xoa) → App không được coi là đã xoá
      M.tok.clear(); M.daXoa = true;
      return json(200, { success: true, da_xoa: true });
    }
    if (duong === '/toi/dong-y' && pt === 'POST') {
      if (M.loiDongY) return loi(400, 'YEU_CAU_KHONG_HOP_LE');
      if (typeof than.phien_ban !== 'number') return loi(400, 'YEU_CAU_KHONG_HOP_LE');
      M.dongY = Math.max(M.dongY || 0, than.phien_ban);
      return json(200, { success: true, dong_y_phien_ban: M.dongY });
    }
    return r.fallback({ headers: { ...req.headers(), authorization: 'Bearer tok-A' } });
  });
}

async function trinhDuyet(pw) {
  const esbuild = require('esbuild');
  const { dungMay } = require('./thu_KHMUA1b.js');
  const { may, mo, chu, doi, doiChu, tranNgang, chup } = await dungMay(pw, k);
  const CS_V1 = docTho(TEP_CS);
  const cssCs = docTho('src/giaoDien/chinh_sach.css');
  const goiNho = new Map();
  /** Bản dựng App: tiêm chữ chính sách vào chỗ `import.meta.glob(...)` (esbuild không có glob); `lienHe` = bản giả của src/noiDung/lienHe.js (null = bản thật). */
  async function goiApp(lienHe, cs = CS_V1) {
    const khoa = JSON.stringify([lienHe, sha(cs)]);
    if (!goiNho.has(khoa)) {
      goiNho.set(khoa, (await esbuild.build({
        stdin: { contents: `import './main.jsx';`, resolveDir: path.join(GOC, 'src'), loader: 'jsx' },
        bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
        loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
        plugins: [
          { name: 'chinh-sach', setup(b) { b.onLoad({ filter: /src[\\/]chinhSach\.js$/ }, (a) => ({ contents: fs.readFileSync(a.path, 'utf8').replace(/export const BAT_DIEU_KIEN = (true|false);/, 'export const BAT_DIEU_KIEN = false;' /* KH-DKGD: bài này kiểm chữ ô đồng ý / màn khách cũ bản TẮT; bản BẬT ở thu_KHDKGD B7 */).replace(/import\.meta\.glob\([^;]*\)(?=;)/, JSON.stringify({ [`./noiDung/coDinh/chinh_sach_v${PB}.md`]: cs }) /* chữ v1 làm MẪU trình bày, gắn vào số phiên bản đang dùng (KH-DKGD) */), loader: 'js' })); } },
          ...(lienHe ? [{ name: 'lien-he', setup(b) { b.onLoad({ filter: /lienHe\.js$/ }, () => ({ contents: `export const LIEN_HE = ${JSON.stringify(lienHe)}; export const coLienHe = (lh) => !!(lh && (lh.dienThoai || lh.zalo || lh.email)); export const napQuan = () => {}; export const dungQuan = () => null; export const tuPos = () => ''; export const HKD = {}; export const linkBct = () => ''; export const posThayMuc = () => false;` /* KH-HD-43: + /quan · KH-DON-3: + posThayMuc */, loader: 'js' })); } }] : []),
        ],
      })).outputFiles[0].text);
    }
    return goiNho.get(khoa);
  }
  const CA = [];
  const them = (ten, opt, M0, f) => {
    if (process.env.CHI_CA && !ten.includes(process.env.CHI_CA)) return;
    CA.push(() => may(ten, { gio: [], ...opt }, async (a) => {
      const M = taoM(M0);
      if (opt.dn === false) M.tok.clear();
      const bundle = await goiApp(opt.lienHe || null, opt.cs);
      await a.ctx.route('**/bundle.js', (r) => r.fulfill({ contentType: 'text/javascript', body: bundle }));
      await a.ctx.addInitScript((css) => { document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }); }, cssCs); // chinh_sach.css nhập từ component, bài dựng chỉ nạp CSS của main.jsx
      if (opt.sdtMay) await a.ctx.addInitScript((so) => { if (!sessionStorage.getItem('da_gieo_so')) { sessionStorage.setItem('da_gieo_so', '1'); localStorage.setItem('kh_sdt_may', so); } }, SDT);
      await giaPos(a.ctx, M);
      await f({ ...a, M });
      const s = await a.t.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage })).catch(() => '');
      k(`Cấm [${ten}] không có mật khẩu / mã xác nhận trong localStorage / sessionStorage`, ![MK, MA].some((x) => s.includes(x)));
    }));
  };
  const kho = (t, x) => t.evaluate((kh) => localStorage.getItem(kh), x);
  const url = (t) => { const u = new URL(t.url()); return u.pathname + u.search; };
  const goiCua = (M, d, pt) => M.goi.filter((g) => g.duong === d && (!pt || g.pt === pt));
  const kieu = (t, sel, tt) => t.locator(sel).first().evaluate((e, x) => getComputedStyle(e)[x], tt, { timeout: 3000 }).catch((e) => { throw new Error(`không đọc được kiểu ${tt} của "${sel}": ${String(e.message).split('\n')[0]}`); });
  const dem = (t, sel) => t.locator(sel).count();
  const hien = async (t, sel) => (await t.locator(sel).count()) > 0 && await t.locator(sel).first().isVisible();
  const quaMa = async (t) => {
    await t.getByText('Nhận mã qua Zalo', { exact: true }).first().click();
    await t.waitForSelector('#login #ma'); await t.fill('#login #ma', MA);
    await t.locator('#login .checkout-btn', { hasText: 'Xác nhận' }).click();
  };
  const KHUNG = [360, 390, 430, 768];

  // ── C1 / C2: đăng ký — ô đồng ý ──
  for (const rong of KHUNG) {
    them(`dang-ky-${rong}`, { rong, dn: false }, { moi: true, coMk: false }, async ({ t, M }) => {
      await mo(t, '/dangnhap');
      await t.waitForSelector('#login #sdt'); await t.fill('#login #sdt', SDT);
      await quaMa(t);
      await t.waitForSelector('#login #ten');
      const buoc2 = goiCua(M, '/dang-nhap/xac-minh')[0];
      k(`C2 [${rong}] bước mã (khách cũ / chưa có tên) KHÔNG gửi dong_y_chinh_sach`, !!buoc2 && !('dong_y_chinh_sach' in buoc2.than) && !('ten' in buoc2.than), JSON.stringify(buoc2 && buoc2.than));
      await t.fill('#login #ten', 'Linh'); await t.fill('#login #dia-chi', '12 Phố Huế'); await t.locator('#login .xh', { hasText: 'chị' }).click();
      const o = t.locator('#login label.dy-o input[type=checkbox]');
      const hoanTat = t.locator('#login .checkout-btn', { hasText: 'Hoàn tất' });
      k(`C1 [${rong}] ô đồng ý có, KHÔNG đánh sẵn, chữ "Tôi đã đọc và đồng ý với Chính sách riêng tư" (chữ đậm bấm được)`, (await dem(t, '#login label.dy-o')) === 1 && !(await o.isChecked()) && /^Tôi đã đọc và đồng ý với\s+Chính sách riêng tư$/.test((await chu(t, '#login label.dy-o')).replace(/\s+/g, ' ').trim()) && (await dem(t, '#login label.dy-o button.dy-lk')) === 1 && +(await kieu(t, '#login .dy-lk', 'fontWeight')) >= 700);
      k(`C1 [${rong}] chưa đánh: nút Hoàn tất MỜ (disabled) + dòng nhỏ xám "Cần đồng ý Chính sách riêng tư để tạo tài khoản." (không chữ đỏ)`, (await hoanTat.isDisabled()) && /Cần đồng ý Chính sách riêng tư để tạo tài khoản\./.test(await chu(t, '#login .dy-can')) && !(await t.locator('#login .dy-can').first().evaluate((e) => /rgb\((1[7-9]\d|2\d\d), ?\d{1,2}, ?\d{1,2}\)/.test(getComputedStyle(e).color))));
      k(`C1 [${rong}] không tràn ngang`, !(await tranNgang(t)));
      await chup(t, `dang-ky-dong-y_${rong}`);
      if (rong !== 390) return;
      await t.locator('#login .dy-lk').click();
      await t.waitForSelector('.bang-noi .csrt-van');
      k('C1 mở bảng chính sách TRONG màn: vẫn /dangnhap, đủ 12 tiêu đề Điều, đúng chữ chính sách (không có số phiên bản)', /^\/dangnhap/.test(url(t)) && (await dem(t, '.bang-noi .csrt-van h2')) === 12 && /Hộ kinh doanh Tứ Quý Đường/.test(await chu(t, '.bang-noi .csrt-van')) && !/phiên bản chính sách/i.test(await chu(t, '.bang-noi')), url(t));
      await t.locator('.bang-noi .bn-x').click();
      await doi(t, async () => (await dem(t, '.bang-noi')) === 0);
      k('C1 đóng bảng → tên / địa chỉ / xưng hô đã gõ còn nguyên, đóng bảng KHÔNG tự đánh dấu, nút vẫn mờ', (await t.locator('#login #ten').inputValue()) === 'Linh' && (await t.locator('#login #dia-chi').inputValue()) === '12 Phố Huế' && (await t.locator('#login .xh.on').innerText()) === 'chị' && !(await o.isChecked()) && (await hoanTat.isDisabled()));
      await o.check();
      k('C1 đánh dấu → nút Hoàn tất bấm được, dòng nhỏ "Cần đồng ý…" biến mất', !(await hoanTat.isDisabled()) && (await dem(t, '#login .dy-can')) === 0);
      await o.uncheck();
      k('C1 bỏ đánh dấu → nút lại mờ (không "nhớ" lần đánh trước)', await hoanTat.isDisabled());
      await o.check();
      await hoanTat.click();
      await doi(t, async () => goiCua(M, '/dang-nhap/xac-minh').length >= 2);
      const buoc3 = goiCua(M, '/dang-nhap/xac-minh')[1];
      k('C2 bước thongtin gửi dong_y_chinh_sach = bản hiện tại (SỐ, không chuỗi, không null) cùng tên / xung_ho / dia_chi', !!buoc3 && buoc3.than.dong_y_chinh_sach === PB && typeof buoc3.than.dong_y_chinh_sach === 'number' && buoc3.than.ten === 'Linh' && buoc3.than.xung_ho === 'chi' && buoc3.than.dia_chi === '12 Phố Huế', JSON.stringify(buoc3 && buoc3.than));
    });
  }
  them('dang-ky-khong-dong-y-khong-gui', { dn: false }, { moi: true, coMk: false }, async ({ t, M }) => {
    await mo(t, '/dangnhap');
    await t.waitForSelector('#login #sdt'); await t.fill('#login #sdt', SDT);
    await quaMa(t);
    await t.waitForSelector('#login #ten');
    await t.fill('#login #ten', 'Linh'); await t.locator('#login .xh', { hasText: 'chị' }).click();
    await t.locator('#login .checkout-btn', { hasText: 'Hoàn tất' }).click({ force: true, timeout: 800 }).catch(() => {}); // nút mờ — bấm cưỡng bức cũng không gửi
    await t.waitForTimeout(300);
    k('C1 chưa đánh ô mà ép bấm Hoàn tất → KHÔNG gửi xac-minh lần hai (không tạo tài khoản khi chưa đồng ý)', goiCua(M, '/dang-nhap/xac-minh').length === 1, String(goiCua(M, '/dang-nhap/xac-minh').length));
  });
  // ── Bản 2: ô Mã giới thiệu (KH-GT-1, main) + ô đồng ý cùng một bước ──
  them('dang-ky-ma-gioi-thieu-va-dong-y', { dn: false, rong: 390 }, { moi: true, coMk: false }, async ({ t, M }) => {
    await mo(t, '/dangnhap');
    await t.waitForSelector('#login #sdt'); await t.fill('#login #sdt', SDT);
    await quaMa(t);
    await t.waitForSelector('#login #ten');
    const thuTu = await t.evaluate(() => ['#ten', '#dia-chi', '#ma-gioi-thieu', 'label.dy-o', '.checkout-btn'].map((s) => { const e = document.querySelector('#login ' + s); return e ? e.getBoundingClientRect().top : -1; }));
    k('Bản 2 bước "Thông tin của bạn" có CẢ ô Mã giới thiệu và ô đồng ý, xếp Tên → Địa chỉ → Mã giới thiệu → ô đồng ý → nút', thuTu.every((v, i, a) => v >= 0 && (i === 0 || v > a[i - 1])), JSON.stringify(thuTu));
    await t.fill('#login #ten', 'Linh'); await t.locator('#login .xh', { hasText: 'chị' }).click(); await t.fill('#login #ma-gioi-thieu', ' ab12 ');
    const hoanTat = t.locator('#login .checkout-btn', { hasText: 'Hoàn tất' });
    k('Bản 2 có mã giới thiệu mà chưa đánh ô đồng ý → nút Hoàn tất vẫn khoá', await hoanTat.isDisabled());
    await hoanTat.click({ force: true, timeout: 800 }).catch(() => {});
    await t.waitForTimeout(300);
    k('Bản 2 chưa đánh ô mà ép bấm → KHÔNG gửi xac-minh lần hai (không gửi dong_y_chinh_sach)', goiCua(M, '/dang-nhap/xac-minh').length === 1);
    await t.locator('#login label.dy-o input[type=checkbox]').check();
    await hoanTat.click();
    await doi(t, async () => goiCua(M, '/dang-nhap/xac-minh').length >= 2);
    const b = (goiCua(M, '/dang-nhap/xac-minh')[1] || {}).than || {};
    k('Bản 2 thân xac-minh có ĐỦ ma_gioi_thieu = "AB12" (chuỗi đã chuẩn hoá) và dong_y_chinh_sach = bản hiện tại (SỐ)', b.ma_gioi_thieu === 'AB12' && b.dong_y_chinh_sach === PB && typeof b.dong_y_chinh_sach === 'number' && b.ten === 'Linh' && b.xung_ho === 'chi', JSON.stringify(b));
  });

  // ── A3 / A4: trang Chính sách ──
  for (const rong of [360, 390, 430, 768]) {
    them(`trang-chinh-sach-${rong}`, { rong, dn: false }, {}, async ({ t }) => {
      await mo(t, '/chinh-sach-rieng-tu');
      await t.waitForSelector('#chinhsach .csrt-van');
      k(`A3 [${rong}] chưa đăng nhập mở thẳng được /chinh-sach-rieng-tu, đủ 12 tiêu đề Điều, 24 gạch đầu dòng, không đòi đăng nhập`, url(t) === '/chinh-sach-rieng-tu' && (await dem(t, '#chinhsach h2')) === 12 && (await dem(t, '#chinhsach .csrt-li')) === 24, url(t));
      k(`A3 [${rong}] chữ của App (cùng họ chữ với màn khác), thân 14,5px, dòng ~1,6, đậm 500 (chủ quán 10.12: trình bày lại cho đẹp)`, (await kieu(t, '#chinhsach .csrt-p', 'fontFamily')) === (await kieu(t, '#chinhsach .topbar h1', 'fontFamily')) && parseFloat(await kieu(t, '#chinhsach .csrt-p', 'fontSize')) === 14.5 && +(await kieu(t, '#chinhsach .csrt-p', 'fontWeight')) === 500);
      k(`A3 [${rong}] chữ canh TRÁI (không giãn đều hai bên), không thụt đầu dòng`, (await kieu(t, '#chinhsach .csrt-p', 'textAlign')) === 'left' && (await kieu(t, '#chinhsach .csrt-mo', 'textAlign')) === 'left' && (await kieu(t, '#chinhsach .csrt-li', 'textAlign')) === 'left' && parseFloat(await kieu(t, '#chinhsach .csrt-mo', 'textIndent')) === 0);
      k(`A3 [${rong}] thẻ đầu (h1 + dòng phụ) canh giữa; mỗi Điều một thẻ trắng bo góc (12 thẻ), số Điều trong ô tròn`, (await dem(t, '#chinhsach .csrt-dau .csrt-h1')) === 1 && (await kieu(t, '#chinhsach .csrt-h1', 'textAlign')) === 'center'
        && (await dem(t, '#chinhsach section.csrt-dieu')) === 12 && parseFloat(await kieu(t, '#chinhsach .csrt-dieu', 'borderTopLeftRadius')) >= 12
        && (await t.locator('#chinhsach .csrt-dieu .csrt-so').allInnerTexts()).join(',') === '1,2,3,4,5,6,7,8,9,10,11,12'
        && (await kieu(t, '#chinhsach .csrt-h2', 'color')) === (await kieu(t, '#chinhsach .csrt-h1', 'color')) && +(await kieu(t, '#chinhsach .csrt-h2', 'fontWeight')) >= 700);
      k(`A3 [${rong}] tên Điều không lặp chữ số (ô tròn đã có): h2 thứ nhất = "1" + tên`, /^1\s*Bên kiểm soát/.test((await t.locator('#chinhsach .csrt-h2').first().innerText()).trim()));
      k(`A3 [${rong}] ngày hiệu lực canh giữa, nằm SAU thẻ Điều cuối; chưa đăng nhập → KHÔNG có khối đồng ý`, (await kieu(t, '#chinhsach .csrt-hieuLuc', 'textAlign')) === 'center'
        && await t.evaluate(() => { const d = [...document.querySelectorAll('#chinhsach .csrt-dieu')].pop(); const h = document.querySelector('#chinhsach .csrt-hieuLuc'); return !!(d && h && (d.compareDocumentPosition(h) & 4)); })
        && (await dem(t, '#chinhsach .csrt-dy')) === 0);
      k(`A3 [${rong}] nghiêng thật: "(sau đây gọi là" nằm trong <em>, "Tứ Quý Đường" đậm trong <em>`, (await dem(t, '#chinhsach .csrt-mo em')) >= 3 && (await dem(t, '#chinhsach .csrt-mo em strong, #chinhsach .csrt-mo strong em')) >= 2);
      k(`A3 [${rong}] dòng không quá ~70 ký tự trên màn rộng; không tràn ngang`, !(await tranNgang(t)) && (rong < 768 || (await t.locator('#chinhsach .csrt-van').evaluate((e) => e.getBoundingClientRect().width)) <= 70 * 16));
      await chup(t, `chinh-sach_${rong}`);
      if (rong !== 390) return;
      k('A3 mở thẳng → nút lùi về Trang chủ', await (async () => { await t.locator('#chinhsach .back-btn').click(); return doi(t, async () => url(t) === '/trangchu'); })(), url(t));
    });
  }
  // ── Chủ quán 10.12 16:54: cuối trang Chính sách có nút Đồng ý khi khách đăng nhập mà CHƯA đồng ý; đã đồng ý thì không ──
  them('chinh-sach-dong-y-cuoi-trang', { rong: 390 }, { dongY: null }, async ({ t, M }) => {
    await mo(t, '/chinh-sach-rieng-tu');
    await t.waitForSelector('#chinhsach .csrt-van');
    const nut = t.locator('#chinhsach .csrt-dy .checkout-btn');
    k('CS-DY khách chưa đồng ý (dong_y_phien_ban null) mở trang Chính sách → cuối trang có khối đồng ý + nút "Tôi đồng ý", sau ngày hiệu lực; màn che KHÔNG phủ trang này', await doi(t, async () => (await nut.count()) === 1) && (await nut.innerText()).trim() === 'Tôi đồng ý' && (await dem(t, '.dy-man')) === 0
      && await t.evaluate(() => { const h = document.querySelector('#chinhsach .csrt-hieuLuc'); const d = document.querySelector('#chinhsach .csrt-dy'); return !!(h && d && (h.compareDocumentPosition(d) & 4)); }));
    k('CS-DY khối đồng ý có data-nd sửa được ở /admin', (await dem(t, '#chinhsach .csrt-dy [data-nd="csrt.dy.chu"]')) === 1 && (await dem(t, '#chinhsach .csrt-dy [data-nd="csrt.dy.nut"]')) === 1);
    await nut.scrollIntoViewIfNeeded(); await chup(t, 'chinh-sach-dong-y_390');
    await nut.click();
    await doi(t, async () => goiCua(M, '/toi/dong-y').length >= 1);
    const g = goiCua(M, '/toi/dong-y')[0];
    k('CS-DY bấm → POST /toi/dong-y { phien_ban: <bản hiện tại, số> } một lần', !!g && typeof g.than.phien_ban === 'number' && g.than.phien_ban >= 1 && goiCua(M, '/toi/dong-y').length === 1);
    k('CS-DY đồng ý xong → khối biến mất, vẫn ở trang Chính sách', await doi(t, async () => (await dem(t, '#chinhsach .csrt-dy')) === 0) && url(t) === '/chinh-sach-rieng-tu');
  });
  them('chinh-sach-da-dong-y-khong-hoi', {}, { dongY: PB }, async ({ t }) => {
    await mo(t, '/chinh-sach-rieng-tu');
    await t.waitForSelector('#chinhsach .csrt-van');
    await t.waitForTimeout(400);
    k('CS-DY khách đã đồng ý bản hiện tại → KHÔNG có khối đồng ý', (await dem(t, '#chinhsach .csrt-dy')) === 0);
  });
  them('lien-ket-tai-khoan', {}, {}, async ({ t }) => {
    await mo(t, '/taikhoan');
    await t.waitForSelector('#account .acc-it');
    const hang = t.locator('#account .tk-gon-d', { hasText: 'Về Tứ Quý Đường' }); // KH-CHAN-TRANG-3: nhóm "Hỗ trợ" kiểu Highlands
    k('A4 Tài khoản: dòng "Về Tứ Quý Đường" (nhóm Hỗ trợ — KH-CHAN-TRANG-3) hiện kể cả khi quán chưa khai số liên hệ (không có dòng Hỗ trợ khách hàng)', (await hang.count()) === 1 && (await dem(t, '#account [data-nd="tk.hoTro"]')) === 0, JSON.stringify({ n: await hang.count(), ht: await dem(t, '#account [data-nd="tk.hoTro"]') }));
    const t1 = await t.evaluate(() => [...document.querySelectorAll('#account .acc-it, #account .tk-gon-d, #account .acc-out, #account .xtk-lien')].map((e) => e.className.split(' ')[0] + ':' + (e.querySelector('.t b, b, .tk-gon-t') || e).textContent.trim().slice(0, 40)));
    k('B1 Tài khoản: "Đăng xuất" rồi chữ nhỏ nhạt "Xoá tài khoản" ngay dưới; dòng Chính sách nằm trước Đăng xuất', /tk-gon-d:Chính sách bảo vệ dữ liệu cá nhân\|acc-out:Đăng xuất\|xtk-lien:Xoá tài khoản$/.test(t1.slice(-3).join('|')) && parseFloat(await kieu(t, '#account .xtk-lien', 'fontSize')) <= 13, t1.join('|'));
    await hang.click();
    k('A4 bấm → trang Về Tứ Quý Đường (KH-PHAP-LY-1)', await doi(t, async () => url(t) === '/ve-tu-quy-duong'), url(t));
    await t.locator('#vetqd .ve-dong', { hasText: 'Chính sách riêng tư' }).click();
    k('A4 bấm Chính sách riêng tư → trang chính sách (có thanh tab, đủ chữ)', await doi(t, async () => url(t) === '/chinh-sach-rieng-tu') && (await doi(t, async () => (await dem(t, '#chinhsach h2')) === 12)));
    await t.locator('#chinhsach .back-btn').click();
    k('A4 nút lùi từ trang chính sách → về trang Về Tứ Quý Đường', await doi(t, async () => url(t) === '/ve-tu-quy-duong'), url(t));
  });

  // ── A5: màn Hỗ trợ ──
  for (const rong of [360, 390, 768]) {
    them(`ho-tro-mac-dinh-${rong}`, { rong, dn: false }, {}, async ({ t }) => {
      await mo(t, '/taikhoan/hotro');
      await t.waitForSelector('#support .support-row');
      const DC = 'Liền kề 4 - 129 Trương Định, phường Tương Mai, Hà Nội';
      const hang = await t.locator('#support .support-row').evaluateAll((es) => es.map((e) => ({ tag: e.tagName, href: e.getAttribute('href'), ten: e.getAttribute('aria-label'), chu: e.innerText.trim(), bt: (e.querySelector('use') || {}).href && e.querySelector('use').href.baseVal, w: e.querySelector('svg') && e.querySelector('svg').getBoundingClientRect().width, target: e.getAttribute('target'), rel: e.getAttribute('rel') })));
      k(`A5 [${rong}] mặc định có 2 hàng: địa chỉ quán + Chính sách riêng tư (số / Zalo / email trống nên ẩn)`, hang.length === 2 && hang[0].chu === DC && hang[1].chu === 'Chính sách riêng tư', JSON.stringify(hang));
      k(`A5 [${rong}] hàng địa chỉ: KHÔNG chữ "Đến quán", aria-label "Đến quán", biểu tượng pin cỡ 48, link bản đồ mã hoá, mở ngoài`, hang[0].ten === 'Đến quán' && !/Đến quán/.test(hang[0].chu) && /m-pin$/.test(hang[0].bt || '') && hang[0].w === 48 && hang[0].href === 'https://www.google.com/maps?q=' + encodeURIComponent(DC) && !/api/i.test(hang[0].href) && hang[0].target === '_blank' && /noopener/.test(hang[0].rel || ''), JSON.stringify(hang[0]));
      k(`A5 [${rong}] giá trị là chữ chính: 15–16px, đậm vừa, màu chữ chính; địa chỉ dài xuống dòng, không tràn ngang`, parseFloat(await kieu(t, '#support .csrt-gt', 'fontSize')) >= 15 && parseFloat(await kieu(t, '#support .csrt-gt', 'fontSize')) <= 16 && +(await kieu(t, '#support .csrt-gt', 'fontWeight')) >= 500 && !(await tranNgang(t)));
      await chup(t, `ho-tro_${rong}`);
      if (rong !== 390) return;
      await t.locator('#support .support-row', { hasText: 'Chính sách riêng tư' }).click();
      k('A4 Hỗ trợ: dòng Chính sách riêng tư (cuối màn) → trang chính sách', await doi(t, async () => url(t) === '/chinh-sach-rieng-tu'), url(t));
    });
  }
  const LH_DU = { dienThoai: '0900111222', zalo: 'https://zalo.me/hkdtuquyduong', email: 'quan@tuquyduong.com', diaChi: 'Số 1 Phố A' };
  them('ho-tro-du-hang', { rong: 390, dn: false, lienHe: LH_DU }, {}, async ({ t }) => {
    await mo(t, '/taikhoan/hotro');
    await t.waitForSelector('#support .support-row');
    const hang = await t.locator('#support .support-row').evaluateAll((es) => es.map((e) => ({ href: e.getAttribute('href'), ten: e.getAttribute('aria-label'), chu: e.innerText.trim(), bt: (e.querySelector('use') || {}).href && e.querySelector('use').href.baseVal })));
    k('A5 đủ 4 hàng + Chính sách; mỗi hàng chỉ biểu tượng + giá trị (không chữ Gọi quán / Nhắn Zalo / Email / Đến quán), aria-label = tên hàng', hang.length === 5 && hang.slice(0, 4).map((h) => h.ten).join('|') === 'Gọi quán|Nhắn Zalo|Email|Đến quán' && !/Gọi quán|Nhắn Zalo|Email|Đến quán/.test(hang.map((h) => h.chu).join('|')), JSON.stringify(hang));
    k('A5 biểu tượng: phone · chat · mail · pin; giá trị: số · zalo.me/… (bỏ https://) · email · địa chỉ', hang.slice(0, 4).map((h) => (h.bt || '').replace(/^.*#m-/, '')).join(',') === 'phone,chat,mail,pin' && hang.slice(0, 4).map((h) => h.chu).join('|') === '0900111222|zalo.me/hkdtuquyduong|quan@tuquyduong.com|Số 1 Phố A', JSON.stringify(hang));
    k('A5 link: tel: · Zalo OA https://zalo.me/… dùng NGUYÊN · mailto: · bản đồ', hang[0].href === 'tel:0900111222' && hang[1].href === 'https://zalo.me/hkdtuquyduong' && hang[2].href === 'mailto:quan@tuquyduong.com' && hang[3].href === 'https://www.google.com/maps?q=' + encodeURIComponent('Số 1 Phố A'), JSON.stringify(hang.map((h) => h.href)));
  });
  them('ho-tro-zalo-so', { rong: 390, dn: false, lienHe: { dienThoai: '', zalo: '0901 234 567', email: '', diaChi: '' } }, {}, async ({ t }) => {
    await mo(t, '/taikhoan/hotro');
    await t.waitForSelector('#support .support-row');
    const z = await t.locator('#support .support-row').first().evaluate((e) => ({ href: e.getAttribute('href'), chu: e.innerText.trim(), ten: e.getAttribute('aria-label') }));
    k('A5 ht.zalo là SỐ → zalo.me/<chữ số> như cũ, hiện nguyên số; hàng địa chỉ trống → ẩn (chỉ Zalo + Chính sách)', z.href === 'https://zalo.me/0901234567' && z.chu === '0901 234 567' && z.ten === 'Nhắn Zalo' && (await dem(t, '#support .support-row')) === 2, JSON.stringify(z));
  });
  them('tai-khoan-co-ho-tro', { rong: 390, lienHe: LH_DU }, {}, async ({ t }) => {
    await mo(t, '/taikhoan');
    await t.waitForSelector('#account .acc-it');
    const t1 = await t.evaluate(() => [...document.querySelectorAll('#account .menu-item .t b, #account .menu-item .t span')].map((e) => e.textContent.trim()));
    const ds = await t.evaluate(() => [...document.querySelectorAll('#account .acc-it, #account .tk-gon-d')].map((e) => e.textContent.trim().slice(0, 17)));
    k('A4 quán đã khai liên hệ: nhóm Hỗ trợ có dòng Về Tứ Quý Đường rồi Hỗ trợ khách hàng (KH-CHAN-TRANG-3)', ds.findIndex((x) => /^Hỗ trợ khách hàng/.test(x)) >= 0 && ds.findIndex((x) => /^Hỗ trợ khách hàng/.test(x)) === ds.findIndex((x) => /^Về Tứ Quý/.test(x)) + 1, ds.join('|') + t1.length);
  });

  // ── C3–C5: màn đồng ý của khách cũ ──
  for (const rong of [360, 390, 430, 768]) {
    them(`khach-cu-chua-dong-y-${rong}`, { rong }, { dongY: null }, async ({ t, M }) => {
      await mo(t, '/taikhoan');
      await t.waitForSelector('.dy-man');
      k(`C3 [${rong}] /toi có dong_y_phien_ban: null → màn che toàn trang hiện`, await hien(t, '.dy-man'));
      const m = t.locator('.dy-man');
      const noi = await chu(t, '.dy-man');
      k(`C4 [${rong}] đúng chữ chủ quán chốt: tiêu đề · câu giải thích · "Đọc Chính sách riêng tư" · "Đồng ý và tiếp tục" · "Để sau" + dòng nhỏ`, /^Chính sách riêng tư\n/.test(noi) && noi.includes('Tứ Quý Đường đã cập nhật Chính sách riêng tư theo quy định mới về bảo vệ dữ liệu cá nhân. Để tiếp tục dùng tài khoản, bạn vui lòng đọc và đồng ý.')
        && noi.includes('Đọc Chính sách riêng tư') && noi.includes('Đồng ý và tiếp tục') && noi.includes('Để sau') && noi.includes('Chưa đồng ý thì bạn vẫn xem Menu được, nhưng chưa đặt món, dùng ví và tích điểm bằng tài khoản.'), noi);
      const dg = await t.evaluate(() => { const a = document.querySelector('.dy-man .checkout-btn').getBoundingClientRect(), b = document.querySelector('.dy-man .ghost-btn').getBoundingClientRect(); return { ha: a.height, hb: b.height, wa: a.width, wb: b.width, ya: a.bottom, yb: b.top, o: document.querySelectorAll('.dy-man input').length }; });
      k(`C4 [${rong}] nút chính và "Để sau" CÙNG cỡ, nằm dưới nhau, KHÔNG ô đánh dấu`, Math.abs(dg.ha - dg.hb) < 1.5 && Math.abs(dg.wa - dg.wb) < 1.5 && dg.yb >= dg.ya - 1 && dg.o === 0, JSON.stringify(dg));
      const tren = await t.evaluate(() => { const b = document.querySelector('.tabbar').getBoundingClientRect(), e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!e && !!e.closest('.dy-man'); });
      k(`C3 [${rong}] che cả thanh tab (chạm vào thanh tab chạm trúng màn đồng ý)`, tren);
      k(`C4 [${rong}] không tràn ngang`, !(await tranNgang(t)));
      await chup(t, `man-dong-y_${rong}`);
      if (rong !== 390) return;
      await t.locator('.dy-doc').click();
      await t.waitForSelector('.bang-noi .csrt-van');
      k('C4 "Đọc Chính sách riêng tư" mở bảng nổi đủ 12 Điều; đóng được; màn đồng ý còn; chưa gọi /toi/dong-y', (await dem(t, '.bang-noi h2')) === 12 && await (async () => { await t.locator('.bang-noi .bn-x').click(); return doi(t, async () => (await dem(t, '.bang-noi')) === 0); })() && await hien(t, '.dy-man') && goiCua(M, '/toi/dong-y').length === 0);
      await t.locator('.dy-man .checkout-btn').click();
      k('C5 "Đồng ý và tiếp tục" → POST /toi/dong-y { phien_ban: <bản hiện tại> } (số) bằng token; màn đóng', await doi(t, async () => (await dem(t, '.dy-man')) === 0) && goiCua(M, '/toi/dong-y').length === 1 && JSON.stringify(goiCua(M, '/toi/dong-y')[0].than) === JSON.stringify({ phien_ban: PB }) && goiCua(M, '/toi/dong-y')[0].tok === 'tok-A', JSON.stringify(goiCua(M, '/toi/dong-y')));
      for (const tab of ['Menu', 'Ưu đãi', 'Trang chủ']) { await t.locator('.tab', { hasText: tab }).first().click(); await t.waitForTimeout(250); }
      await mo(t, '/uudai');
      await t.waitForTimeout(500);
      k('C5 KHÔNG hiện lại khi chuyển màn / tải lại (POS đã nhớ số 1); chỉ gọi /toi/dong-y đúng một lần', (await dem(t, '.dy-man')) === 0 && goiCua(M, '/toi/dong-y').length === 1);
    });
  }
  them('khach-cu-dong-y-loi', { rong: 390 }, { dongY: null, loiDongY: true }, async ({ t, M }) => {
    await mo(t, '/trangchu');
    await t.waitForSelector('.dy-man');
    await t.locator('.dy-man .checkout-btn').click();
    k('C5 lỗi → câu lỗi POS dưới nút, màn còn đó, nút bấm lại được', await doiChu(t, '.dy-man .dy-loi', /Lời POS: YEU_CAU_KHONG_HOP_LE/) && await hien(t, '.dy-man') && !(await t.locator('.dy-man .checkout-btn').isDisabled()));
    M.loiDongY = false;
    await t.locator('.dy-man .checkout-btn').click();
    k('C5 bấm lại sau lỗi → thành công, màn đóng', await doi(t, async () => (await dem(t, '.dy-man')) === 0) && goiCua(M, '/toi/dong-y').length === 2);
  });
  them('khach-cu-bam-dup', { rong: 390 }, { dongY: null }, async ({ t, M }) => {
    await mo(t, '/trangchu');
    await t.waitForSelector('.dy-man');
    await t.evaluate(() => { const b = document.querySelector('.dy-man .checkout-btn'); b.click(); b.click(); });
    await doi(t, async () => (await dem(t, '.dy-man')) === 0);
    k('C5 bấm đúp "Đồng ý và tiếp tục" → chỉ MỘT lệnh gửi', goiCua(M, '/toi/dong-y').length === 1, String(goiCua(M, '/toi/dong-y').length));
  });
  them('khach-cu-de-sau', { rong: 390, sdtMay: true }, { dongY: null }, async ({ t, M }) => {
    await mo(t, '/uudai');
    await t.waitForSelector('.dy-man');
    k('C5 (đủ điều kiện) trước "Để sau": có token + số máy nhớ', (await kho(t, 'kh_token')) === 'tok-A' && (await kho(t, 'kh_sdt_may')) === SDT);
    await t.evaluate(() => { localStorage.setItem('kh_kehoach', '{"thu":"de-sau"}'); localStorage.setItem('kh_tracnghiem', '{"thu":"de-sau"}'); });
    await t.locator('.dy-man .ghost-btn').click();
    k('C5 "Để sau" → đăng xuất (không còn token) và về Menu, màn đồng ý tắt', await doi(t, async () => /^\/menu/.test(url(t))) && (await kho(t, 'kh_token')) === null && (await dem(t, '.dy-man')) === 0, url(t));
    k('C5 "Để sau" GIỮ số máy nhớ (kh_sdt_may) như Đăng xuất; không gọi /toi/dong-y', (await kho(t, 'kh_sdt_may')) === SDT && goiCua(M, '/toi/dong-y').length === 0);
    k('C5 "Để sau" GIỮ dữ liệu trên máy (Kế hoạch, trắc nghiệm) như hết phiên — KHÔNG xoá như Đăng xuất (chủ quán 05.12)', (await kho(t, 'kh_kehoach')) === '{"thu":"de-sau"}' && (await kho(t, 'kh_tracnghiem')) === '{"thu":"de-sau"}');
    k('C5 "Để sau" xong vẫn xem Menu được (khách vãng lai), không bị màn đồng ý chặn lại', await hien(t, '#menu') || (await dem(t, '.screen.active')) > 0);
  });
  them('khach-cu-vang-khoa', { rong: 390 }, { dongY: undefined }, async ({ t, M }) => {
    await mo(t, '/trangchu');
    await t.waitForSelector('.screen.active');
    await doi(t, async () => goiCua(M, '/toi').length >= 1);
    await t.waitForTimeout(600);
    k('C3 POS chưa gộp DONG-Y-1 (khach vắng khoá dong_y_phien_ban) → KHÔNG màn đồng ý, không gọi /toi/dong-y', (await dem(t, '.dy-man')) === 0 && goiCua(M, '/toi/dong-y').length === 0);
  });
  for (const v of [PB, PB + 1]) {
    them(`khach-da-dong-y-${v}`, { rong: 390 }, { dongY: v }, async ({ t, M }) => {
      await mo(t, '/trangchu');
      await t.waitForSelector('.screen.active');
      await doi(t, async () => goiCua(M, '/toi').length >= 1);
      await t.waitForTimeout(600);
      k(`C3 khách đã đồng ý bản ${v} (≥ bản hiện tại ${PB}) → không bị che oan`, (await dem(t, '.dy-man')) === 0 && goiCua(M, '/toi/dong-y').length === 0);
    });
  }
  them('khach-cu-xem-chinh-sach', { rong: 390 }, { dongY: null }, async ({ t }) => {
    await mo(t, '/chinh-sach-rieng-tu');
    await t.waitForSelector('#chinhsach .csrt-van');
    await t.waitForTimeout(700);
    k('C3 /chinh-sach-rieng-tu KHÔNG bị màn đồng ý che (khách cũ vẫn đọc được chính sách)', (await dem(t, '.dy-man')) === 0 && (await dem(t, '#chinhsach h2')) === 12);
  });

  // ── B: Xoá tài khoản ──
  const toXoa = async (t) => { await mo(t, '/taikhoan'); await t.waitForSelector('#account .xtk-lien'); await t.locator('#account .xtk-lien').click(); await t.waitForSelector('#xoatk'); };
  them('xoa-tk-404-tam-dong', { rong: 390 }, { xoaTruoc: null }, async ({ t, M }) => {
    await toXoa(t);
    await doiChu(t, '#xoatk', /đang tạm đóng/);
    k('B1 bấm "Xoá tài khoản" → /taikhoan/xoa, gọi GET /toi/truoc-khi-xoa', url(t) === '/taikhoan/xoa' && goiCua(M, '/toi/truoc-khi-xoa', 'GET').length === 1, url(t));
    k('B1 POS 404 KHONG_TIM_THAY → khối "Chức năng xoá tài khoản trên App đang tạm đóng. Bạn liên hệ quán qua Hỗ trợ để được xoá." + nút Hỗ trợ, KHÔNG nút xoá / ô đánh dấu', (await chu(t, '#xoatk')).includes('Chức năng xoá tài khoản trên App đang tạm đóng. Bạn liên hệ quán qua Hỗ trợ để được xoá.') && (await dem(t, '#xoatk .xtk-nut')) === 0 && (await dem(t, '#xoatk input')) === 0 && (await dem(t, '#xoatk button:has-text("Hỗ trợ")')) === 1);
    await t.locator('#xoatk button', { hasText: 'Hỗ trợ' }).click();
    k('B1 nút Hỗ trợ → màn Hỗ trợ', await doi(t, async () => url(t) === '/taikhoan/hotro'), url(t));
  });
  for (const rong of [360, 390, 768]) {
    them(`xoa-tk-co-mat-khau-${rong}`, { rong }, { coMk: true, xoaTruoc: XOA_DU }, async ({ t, M }) => {
      await toXoa(t);
      await doiChu(t, '#xoatk', /Khi xoá, bạn sẽ mất/);
      const li = await t.locator('#xoatk .xtk-mat li').allInnerTexts();
      k(`B2 [${rong}] khối "Khi xoá, bạn sẽ mất" — đủ dòng có giá trị (ví kèm "trong đó Quà chào mừng" cùng dòng — KH-SUA-THU-1 N2, điểm, voucher, quà đổi điểm chưa nhận — XOA-TB-1, thẻ hạng + hạn, gói còn)`, JSON.stringify(li) === JSON.stringify(['Số dư ví: 70.000đ (trong đó Quà chào mừng: 20.000đ)', 'Điểm tích luỹ: 1.250', 'Voucher chưa dùng: 2', 'Quà đổi điểm chưa nhận: 1', 'Thẻ hạng Vàng (còn hạn đến 15/03/2027)', 'Gói trà 10 ly · còn 3 lượt']), JSON.stringify(li));
      k(`B2 [${rong}] câu cố định dưới khối (chính sách bản 3 — 8.3: không hoàn lại)`, (await chu(t, '#xoatk .xtk-cuoi')).trim() === 'Số dư và quyền lợi trên không được hoàn lại — bạn nên dùng hết trước khi xoá. Đơn và hoá đơn cũ được giữ ở dạng không còn nhận ra bạn. Thao tác này không hoàn tác được.');
      const o = t.locator('#xoatk label.xtk-hieu input[type=checkbox]'), nut = t.locator('#xoatk .xtk-nut'), mk = t.locator('#xoatk #xtk-mat-khau');
      k(`B4 [${rong}] ô "Tôi hiểu những thứ trên sẽ mất và không lấy lại được" KHÔNG đánh sẵn; có mật khẩu → ô Mật khẩu current-password (không "Gửi mã"); nút đỏ "Xoá tài khoản vĩnh viễn" MỜ`, !(await o.isChecked()) && (await mk.getAttribute('autocomplete')) === 'current-password' && (await mk.getAttribute('type')) === 'password' && (await t.getByText('Gửi mã xác nhận').count()) === 0 && await nut.isDisabled() && /^Xoá tài khoản vĩnh viễn$/.test((await nut.innerText()).trim()), '');
      k(`B4 [${rong}] nút xoá màu đỏ cảnh báo của App, không tràn ngang`, (await kieu(t, '#xoatk .xtk-nut', 'backgroundColor')) === 'rgb(171, 63, 55)' && !(await tranNgang(t)));
      await chup(t, `xoa-tai-khoan_${rong}`);
      if (rong !== 390) return;
      await o.check();
      k('B4 đánh dấu mà chưa gõ mật khẩu → nút vẫn mờ', await nut.isDisabled());
      await mk.fill('saiSai99'); await o.uncheck();
      k('B4 gõ mật khẩu mà bỏ đánh dấu → nút mờ', await nut.isDisabled());
      await o.check();
      k('B4 đủ cả hai → nút bấm được', !(await nut.isDisabled()));
      await nut.click();
      k('B5 mật khẩu sai → hiện NGUYÊN lời POS, màn còn, thân gửi { xac_nhan: "XOA", mat_khau }', await doiChu(t, '#xoatk .xtk-loi', /Lời POS: MAT_KHAU_SAI/) && JSON.stringify(goiCua(M, '/toi/xoa-tai-khoan')[0].than) === JSON.stringify({ xac_nhan: 'XOA', mat_khau: 'saiSai99' }) && (await kho(t, 'kh_token')) === 'tok-A', JSON.stringify(goiCua(M, '/toi/xoa-tai-khoan')));
      await mk.fill(MK);
      const truoc = M.goi.length;
      await nut.click();
      await t.waitForSelector('.xtk-xong');
      k('B6 xoá xong → màn "Đã xoá tài khoản" + nút "Về Trang chủ"; đã đăng xuất (không token), số máy nhớ không còn', /Đã xoá tài khoản/.test(await chu(t, '.xtk-xong')) && /Về Trang chủ/.test(await chu(t, '.xtk-xong')) && (await kho(t, 'kh_token')) === null && (await kho(t, 'kh_sdt_may')) === null && (await kho(t, 'kh_chu')) === null);
      await t.waitForTimeout(500);
      const sau = M.goi.slice(truoc).filter((g) => g.duong !== '/toi/xoa-tai-khoan');
      k('B6 không gọi thêm cửa nào của khách sau khi xoá (mọi lệnh sau đó không mang token)', sau.every((g) => g.tok === ''), JSON.stringify(sau.filter((g) => g.tok)));
      await t.locator('.xtk-xong .checkout-btn').click();
      k('B6 "Về Trang chủ" → tắt màn, ở /trangchu, chưa đăng nhập', await doi(t, async () => (await dem(t, '.xtk-xong')) === 0) && url(t) === '/trangchu');
    });
  }
  them('xoa-tk-khong-mat-khau', { rong: 390 }, { coMk: false, xoaTruoc: XOA_RONG }, async ({ t, M }) => {
    await toXoa(t);
    await doiChu(t, '#xoatk', /không còn số dư/);
    k('B2 không có gì để mất → MỘT dòng "Tài khoản không còn số dư, điểm, quà hay gói nào." (không dòng 0)', (await chu(t, '#xoatk')).includes('Tài khoản không còn số dư, điểm, quà hay gói nào.') && (await dem(t, '#xoatk .xtk-mat li')) === 0);
    const o = t.locator('#xoatk label.xtk-hieu input'), nut = t.locator('#xoatk .xtk-nut'), ma = t.locator('#xoatk .otp-in');
    k('B4 khách chưa có mật khẩu → nút "Gửi mã xác nhận" + ô mã 6 số, KHÔNG ô mật khẩu', (await t.getByText('Gửi mã xác nhận', { exact: true }).count()) === 1 && (await ma.count()) === 1 && (await dem(t, '#xoatk #xtk-mat-khau')) === 0 && await nut.isDisabled());
    await o.check(); await ma.fill('12345');
    k('B4 đánh dấu + 5 số → nút xoá còn mờ', await nut.isDisabled());
    await t.getByText('Gửi mã xác nhận', { exact: true }).click();
    k('B4 "Gửi mã xác nhận" → POST /dang-nhap/xin-ma với SĐT của CHÍNH khách; có dòng báo đã gửi và đếm ngược gửi lại', await doi(t, async () => goiCua(M, '/dang-nhap/xin-ma').length === 1) && goiCua(M, '/dang-nhap/xin-ma')[0].than.sdt === SDT && await doiChu(t, '#xoatk .otp-s', /Zalo|quầy/) && /Gửi lại mã/.test(await chu(t, '#xoatk .ghost-btn')) && await t.locator('#xoatk .ghost-btn').isDisabled());
    await ma.fill(MA);
    k('B4 đủ 6 số + đã đánh dấu → nút xoá bấm được', !(await nut.isDisabled()));
    await nut.click();
    await t.waitForSelector('.xtk-xong');
    k('B4/B6 thân gửi { xac_nhan: "XOA", ma: "123456" } (không mat_khau); xoá xong → màn "Đã xoá tài khoản"', JSON.stringify(goiCua(M, '/toi/xoa-tai-khoan')[0].than) === JSON.stringify({ xac_nhan: 'XOA', ma: MA }) && (await kho(t, 'kh_token')) === null);
  });
  them('xoa-tk-ma-sai', { rong: 390 }, { coMk: false, xoaTruoc: XOA_RONG }, async ({ t, M }) => {
    await toXoa(t);
    await doiChu(t, '#xoatk', /không còn số dư/);
    await t.locator('#xoatk label.xtk-hieu input').check(); await t.locator('#xoatk .otp-in').fill('654321');
    await t.locator('#xoatk .xtk-nut').click();
    k('B5 mã sai → hiện lời POS, vẫn đăng nhập, màn còn', await doiChu(t, '#xoatk .xtk-loi', /Lời POS: MA_SAI/) && (await kho(t, 'kh_token')) === 'tok-A' && (await dem(t, '.xtk-xong')) === 0 && !M.daXoa);
  });
  them('xoa-tk-bam-dup', { rong: 390 }, { coMk: true, xoaTruoc: XOA_RONG, treXoa: 500 }, async ({ t, M }) => {
    await toXoa(t);
    await doiChu(t, '#xoatk', /không còn số dư/);
    await t.locator('#xoatk label.xtk-hieu input').check(); await t.locator('#xoatk #xtk-mat-khau').fill(MK);
    await t.evaluate(() => { const b = document.querySelector('#xoatk .xtk-nut'); b.click(); b.click(); });
    await t.waitForSelector('.xtk-xong');
    k('B5 đang gửi → nút khoá: bấm đúp "Xoá tài khoản vĩnh viễn" chỉ MỘT lệnh POST', goiCua(M, '/toi/xoa-tai-khoan').length === 1, String(goiCua(M, '/toi/xoa-tai-khoan').length));
  });
  for (const [chan, cau] of [['CON_DON_DANG_LAM', 'Bạn còn đơn đang làm. Hãy chờ đơn xong rồi quay lại xoá tài khoản.'], ['TK_GIA_DINH', 'Tài khoản đang dùng ví gia đình. Nhờ quầy gỡ ví gia đình trước rồi quay lại xoá tài khoản.']]) {
    them(`xoa-tk-chan-${chan}`, { rong: 390 }, { coMk: true, xoaTruoc: { ...XOA_DU, chan, don_dang_lam: 1 } }, async ({ t, M }) => {
      await toXoa(t);
      await doiChu(t, '#xoatk', /đang làm|gia đình/);
      k(`B3 chan = ${chan} → hiện lý do, KHÔNG phần xác nhận (không ô đánh dấu, mật khẩu, nút xoá)`, (await chu(t, '#xoatk')).includes(cau) && (await dem(t, '#xoatk input')) === 0 && (await dem(t, '#xoatk .xtk-nut')) === 0 && goiCua(M, '/toi/xoa-tai-khoan').length === 0, await chu(t, '#xoatk'));
    });
  }
  them('xoa-tk-404-trang-may-chu', { rong: 390 }, { xoa404Html: true }, async ({ t, M }) => {
    await toXoa(t);
    await doiChu(t, '#xoatk', /đang tạm đóng/);
    k('B1 POS chưa gộp mà trả 404 KHÔNG phải JSON (trang của máy chủ) → vẫn khối "đang tạm đóng" + nút Hỗ trợ, không câu lỗi kỹ thuật', (await dem(t, '#xoatk .xtk-nut')) === 0 && (await dem(t, '#xoatk button:has-text("Hỗ trợ")')) === 1 && !/Cannot GET/.test(await chu(t, '#xoatk')) && goiCua(M, '/toi/truoc-khi-xoa', 'GET').length >= 1);
  });
  them('xoa-tk-pos-thieu-da-xoa', { rong: 390 }, { coMk: true, xoaTruoc: XOA_RONG, thieuDaXoa: true }, async ({ t, M }) => {
    await toXoa(t);
    await doiChu(t, '#xoatk', /không còn số dư/);
    await t.locator('#xoatk label.xtk-hieu input').check(); await t.locator('#xoatk #xtk-mat-khau').fill(MK);
    await t.locator('#xoatk .xtk-nut').click();
    await doi(t, async () => goiCua(M, '/toi/xoa-tai-khoan').length === 1);
    await doiChu(t, '#xoatk .xtk-loi', /./);
    k('B6 POS trả success nhưng KHÔNG da_xoa:true → App KHÔNG đăng xuất, KHÔNG màn "Đã xoá"; hiện câu lỗi chung, vẫn có token', (await dem(t, '.xtk-xong')) === 0 && (await kho(t, 'kh_token')) === 'tok-A' && (await dem(t, '#xoatk .xtk-nut')) === 1);
  });
  them('dang-ky-doi-so-dat-lai-o', { dn: false, rong: 390 }, { moi: true, coMk: false }, async ({ t }) => {
    await mo(t, '/dangnhap');
    await t.waitForSelector('#login #sdt'); await t.fill('#login #sdt', SDT);
    await quaMa(t);
    await t.waitForSelector('#login #ten');
    await t.locator('#login label.dy-o input').check();
    await t.locator('#login .otp-re b', { hasText: 'Quay lại' }).click();
    await t.waitForSelector('#login #sdt');
    await quaMa(t);
    await t.waitForSelector('#login #ten');
    k('C1 đã đánh ô → bấm Quay lại → vào lại bước thông tin: ô đồng ý TRỐNG và nút Hoàn tất mờ (không "nhớ" lần đánh của người trước)', !(await t.locator('#login label.dy-o input').isChecked()) && await t.locator('#login .checkout-btn', { hasText: 'Hoàn tất' }).isDisabled());
  });
  them('man-dong-y-man-thap-chu-to', { rong: 360 }, { dongY: null }, async ({ t }) => {
    await t.setViewportSize({ width: 360, height: 300 });
    await mo(t, '/trangchu');
    await t.waitForSelector('.dy-man');
    const o = await t.evaluate(() => { const m = document.querySelector('.dy-man'), h = document.querySelector('.dy-man h1').getBoundingClientRect(), mr = m.getBoundingClientRect(); m.scrollTop = m.scrollHeight; const n = document.querySelector('.dy-man .ghost-btn').getBoundingClientRect(), p = document.querySelector('.dy-phu').getBoundingClientRect(); return { cao: m.scrollHeight > m.clientHeight, dauTren: h.top >= mr.top - 0.5, cuoiDuoi: p.bottom <= mr.bottom + 1 && n.top >= mr.top }; });
    k('C4 màn thấp / chữ to: nội dung cao hơn màn → tiêu đề KHÔNG bị cắt phía trên (đầu màn thấy được), cuộn xuống thấy hết nút "Để sau" + dòng nhỏ', o.cao && o.dauTren && o.cuoiDuoi, JSON.stringify(o));
  });
  them('xoa-tk-che-do-khach',{ rong: 390, dn: false }, {}, async ({ t }) => {
    await mo(t, '/taikhoan/xoa');
    k('B1 chưa đăng nhập mở /taikhoan/xoa → màn Đăng nhập (đi tiếp sau khi đăng nhập), không lộ màn xoá', await doi(t, async () => /^\/dangnhap/.test(url(t))) && (await dem(t, '#xoatk')) === 0, url(t));
  });

  // chạy lần lượt (dùng chung một Chromium)
  for (const f of CA) await f();
}
