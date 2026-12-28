// Giao tận nơi (KH-MUA-2, hợp đồng v23 — thiết kế chủ quán duyệt 30.11, ảnh viec/KH-MUA-2/anh/d_g1b · d_g2 · d_td).
// KH-MUA-3 (thiết kế duyệt 02.12, ảnh viec/KH-MUA-3/anh/d1–d4): nút lấy vị trí → Plus Code cuối dia_chi; 3 ô (số nhà, đường · Phường / Xã mới · Tòa, tầng);
// "Xem chỗ ghim" theo toạ độ báo phí (v26). Quy tắc địa chỉ / toạ độ ở diaChiGiao.js, vị trí ở viTri.js — tệp này chỉ giữ trạng thái và vẽ.
// dungGiao(): trạng thái khối "Giao đến" ở Thanh toán (ô nhập, vị trí, báo phí, mã đã xác nhận, lỗi giao). Quy tắc ở giaoHang.js; gọi POS qua api.js.
// KhoiGiao: vẽ khối. TheGiao: thẻ giao ở Theo dõi đơn (trạng thái Ahamove, tài xế, nút Gọi tài xế — KHÔNG bản đồ).
import { useEffect, useRef, useState } from 'react';
import { baoPhiGiao } from '../api.js';
import { bayGio } from '../bayGio.js';
import { dinhDangGia } from '../dinhDang.js';
import { buocGiao, conHan, dinhDangKm, docBaoPhi, docGhiChuGiao, dsDiaChiDaGiao, duocTra, ghepGhiChu, gioPhut, kiemNguoiNhan, viecLoiGiao } from '../giaoHang.js';
import { boMa, chuChia, chuCu, coSoNha, coTenHuyenCu, diaChiQuaDai, dinhVi, sachDuong, docToaDo, DUONG_TOI_DA, DUONG_TOI_THIEU, duongBanDo, ghepDiaChi, lechXa, nhanChip, tachDiaChi, tenCuBiChia, tenDayDu, timPhuong } from '../diaChiGiao.js';
import { layViTriGiao } from '../viTri.js';
import { chuDong, coSo, diaChiMacDinh, docSo } from '../soDiaChi.js';
import { cuaToi, gopToi } from '../duLieuKhach.js';
import { chuyenGhiChuMay } from './SoDiaChi.jsx';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import Chu from './Chu.jsx';
import { Ico } from './BieuTuong.jsx';
import BangNoi from './BangNoi.jsx';

// Cài đặt giao (GET /giao/cai-dat) lần gần nhất Thanh toán đọc — Theo dõi đơn dùng lại câu chu_khong_hoan cho đơn giao_loi (không có thì bỏ).
let caiDatNho = null;
export const nhoCaiDat = (c) => { caiDatNho = c; };
// "Tạo mã mới" của một đơn GIAO (Theo dõi đơn → Thanh toán): Thanh toán mở sẵn "Giao tận nơi" (chỉ một lần — đọc là xoá).
let moGiaoSau = false;
export const henMoGiao = () => { moGiaoSau = true; };
export const layHenMoGiao = () => { const x = moGiaoSau; moGiaoSau = false; return x; };

const RONG = { duong: '', phuong: null, phuongChu: '', chiTiet: '', ten: '', sdt: '', ghiChu: '' }; // phuongChu: tên phường của sổ ngoài 126 phường mới (N4)
const DOI_BO_PHI = ['duong', 'phuong', 'ten', 'sdt']; // đổi địa chỉ / người nhận → bỏ báo phí (B3)

/** Trạng thái khối giao. `kh` = khách của GET /toi (điền sẵn địa chỉ hồ sơ, tên, SĐT — một lần); `veCaiDat(e)` = NGOAI_GIO_GIAO → màn về bước chọn cách nhận. */
export function dungGiao(kh, { veCaiDat = () => {} } = {}) {
  const [o, datO] = useState(() => ({ ...RONG, ghiChu: docGhiChuGiao() })); // ghi chú cho shipper khách lưu ở Tài khoản (KH-GIAO-TK-3) — điền sẵn, sửa được
  const [bp, datBp] = useState(null);         // báo phí POS đang giữ (docBaoPhi + ghim = toạ độ v26 | null)
  const [xacNhan, datXacNhan] = useState(null); // ma_bao_phi khách đã bấm "Đúng địa chỉ này"
  const [dang, datDang] = useState(false);
  const [loi, datLoi] = useState(null);       // { chu, viec }
  const [hetHan, datHetHan] = useState(false);
  const [choDen, datChoDen] = useState(0);     // QUA_NHIEU_LAN: mốc đồng hồ máy được bấm lại
  const [dv, datDv] = useState(null);          // đã định vị: { ma: Plus Code, gps: vị trí vừa lấy | null (mã từ chip) } — CHỈ bộ nhớ trang
  const [dangViTri, datDangViTri] = useState(false);
  const [loiViTri, datLoiViTri] = useState(''); // '' | 'TU_CHOI' | 'LOI'
  const [nhacSo, datNhacSo] = useState(false);  // đã nhắc thiếu số nhà một lần cho chữ đường hiện tại (B5)
  const [soId, datSoId] = useState(null);       // id địa chỉ trong sổ đang chọn (v48) — báo phí gửi { dia_chi_id }; khách sửa chữ / phường / vị trí → null
  const gcChuyen = useRef(null);               // { id, gc }: ghi chú máy vừa chuyển lên địa chỉ mặc định — /toi của màn này chưa có, chạm lại địa chỉ đó vẫn điền
  const [soBo, datSoBo] = useState([]);         // id POS báo DIA_CHI_KHONG_CO (đã xoá ở quầy / máy khác) — ẩn khỏi hàng "Địa chỉ đã lưu" của màn này
  const [, ve] = useState(0);
  const luot = useRef(0); // trả lời bao-phi đến muộn (khách đã sửa ô / bấm lại) → bỏ
  const luotViTri = useRef(0); // vị trí về muộn (khách đã chạm chip / bấm lại) → bỏ
  const daDien = useRef(false);
  // KH-SUA-THU-1 C2 (chủ quán 21:45 11.12): `soChu` = địa chỉ sổ mà chữ trong các ô BẮT NGUỒN từ đó (chạm chip / mặc định chọn sẵn) — KỂ CẢ khi khách đã sửa chữ / Phường
  // hay "Bỏ vị trí" (soát vòng 2). Còn `soChu` mà bấm lấy vị trí → hỏi trước (`hoiViTri`), không ghép vị trí chỗ đang đứng với chữ / Phường cũ. Bỏ khi: chọn địa chỉ đã giao trên máy,
  // [Giao tới chỗ tôi đang đứng] (đã xoá chữ), POS báo địa chỉ đã mất. Khách tự gõ (không từ sổ) → lấy vị trí như cũ, giữ Phường khách chọn (KH-GIAO-TK-2).
  const soChu = useRef(null);
  const [hoiViTri, datHoiViTri] = useState(null); // địa chỉ sổ đang hỏi | null
  useEffect(() => {
    if (!kh || daDien.current) return;
    daDien.current = true;
    const trong = !o.duong && !o.phuong && !dv; // khách đã gõ / chọn / định vị trước khi /toi về → không ghi đè, không "Đã định vị" theo mã hồ sơ
    const md = diaChiMacDinh(docSo(kh)), gcMay = docGhiChuGiao(); // đọc TRƯỚC khi ghi chú máy lên sổ (bản máy bị bỏ ngay sau đó)
    if (md && !md.ghiChu && gcMay) gcChuyen.current = { id: md.id, gc: gcMay };
    if (coSo(kh)) chuyenGhiChuMay(kh, (k) => gopToi(cuaToi, k)); // ghi chú máy (KH-GIAO-TK-3) lên sổ một lần
    if (md) { // v48: có sổ → chọn sẵn địa chỉ mặc định (ghi chú của địa chỉ điền vào ô ghi chú cho shipper; chưa có thì ghi chú máy vừa chuyển lên)
      datO((x) => ({ ...x, ten: x.ten || String(kh.ten || ''), sdt: x.sdt || String(kh.sdt || '') }));
      if (trong) chonSo(md);
      return;
    }
    const t = tachDiaChi(kh.dia_chi);
    datO((x) => ({ ...x, ...(trong ? { duong: t.duong, phuong: t.phuong } : {}), ten: x.ten || String(kh.ten || ''), sdt: x.sdt || String(kh.sdt || '') }));
    if (trong && t.ma) datDv({ ma: t.ma, gps: null });
  }, [kh]);
  const boBaoPhi = () => { luot.current++; datBp(null); datXacNhan(null); datDang(false); };
  const kiemHan = () => { if (bp && !conHan(bp, bayGio())) { boBaoPhi(); datHetHan(true); return false; } return true; };
  // Đồng hồ: hết hạn báo phí (đếm theo giờ POS) + đếm ngược chờ lượt — về 0 thì xoá mốc (nhịp tự tắt khi không còn báo phí).
  useEffect(() => {
    if (!bp && !choDen) return undefined;
    const id = setInterval(() => { kiemHan(); if (choDen && Date.now() >= choDen) datChoDen(0); ve((x) => x + 1); }, 1000);
    return () => clearInterval(id);
  }, [bp, choDen]);
  const dat = (k, v) => {
    datO((x) => ({ ...x, [k]: v }));
    if (DOI_BO_PHI.includes(k)) boBaoPhi();
    if (k === 'duong' || k === 'phuong') datSoId(null);
    if (k === 'phuong') datO((x) => ({ ...x, phuongChu: '' })); // N4: khách chọn / bỏ Phường → tên phường cũ của sổ thôi gửi
    if (k === 'duong') datNhacSo(false);
    if (loi && loi.viec !== 'quay') datLoi(null);
    datHetHan(false);
  };
  const datViTri = (d) => { luotViTri.current++; datDangViTri(false); datDv(d); datLoiViTri(''); boBaoPhi(); datLoi(null); datHetHan(false); datSoId(null); };
  // Chạm một địa chỉ trong sổ (v48): điền chữ / phường / vị trí + ghi chú của địa chỉ (khách sửa được cho riêng đơn, sổ không đổi).
  function chonSo(d) {
    const gc = d.ghiChu || (gcChuyen.current && gcChuyen.current.id === d.id ? gcChuyen.current.gc : '');
    datO((y) => ({ ...y, duong: d.duong, phuong: d.ma ? null : d.phuong, phuongChu: d.ma ? '' : d.phuongChu || '', ghiChu: gc })); // N4: phường ngoài 126 phường mới giữ bằng chữ
    datNhacSo(false); datViTri(d.ma ? { ma: d.ma, gps: null } : null); datSoId(d.id); soChu.current = d; datHoiViTri(null);
  }
  const chonDiaChi = (x) => {
    const t = tachDiaChi(x.dia_chi);
    datO((y) => ({ ...y, duong: t.duong, phuong: t.phuong, phuongChu: '', chiTiet: x.chi_tiet || y.chiTiet }));
    datNhacSo(false); datViTri(t.ma ? { ma: t.ma, gps: null } : null); soChu.current = null;
  };
  // Nút lấy vị trí: chữ trong ô là của một địa chỉ sổ → hỏi "Bạn đang ở chỗ khác …?" trước; không thì lấy ngay như cũ.
  const layViTri = () => {
    if (dangViTri) return;
    if (soChu.current) { datHoiViTri(soChu.current); return; }
    layViTriThat();
  };
  // [Giao tới chỗ tôi đang đứng]: xoá chữ số nhà / đường, Phường, ghi chú cho shipper của địa chỉ sổ (khách gõ lại nơi đang đứng), rồi lấy vị trí.
  const giaoChoDangDung = () => {
    datHoiViTri(null); soChu.current = null; datSoId(null); boBaoPhi(); datNhacSo(false);
    datO((y) => ({ ...y, duong: '', phuong: null, phuongChu: '', ghiChu: '' }));
    layViTriThat();
  };
  // [Vẫn giao tới <địa chỉ>]: giữ nguyên địa chỉ sổ, không lấy vị trí ("Bỏ vị trí" trước đó → chọn lại đủ địa chỉ sổ, ghi chú khách đang sửa giữ nguyên).
  const vanGiaoSo = () => {
    const d = hoiViTri;
    datHoiViTri(null);
    if (!d || soId === d.id) return;
    datO((y) => ({ ...y, duong: d.duong, phuong: d.ma ? null : d.phuong, phuongChu: d.ma ? '' : d.phuongChu || '' }));
    datViTri(d.ma ? { ma: d.ma, gps: null } : null); datSoId(d.id); soChu.current = d;
  };
  function layViTriThat() {
    const lan = ++luotViTri.current;
    datDangViTri(true); datLoiViTri('');
    layViTriGiao().then((v) => {
      if (lan !== luotViTri.current) return;
      if (v.loi) { datDangViTri(false); datLoiViTri(v.loi === 'TU_CHOI' ? 'TU_CHOI' : 'LOI'); } else datViTri(dinhVi(v));
    });
  }
  const nhanLoi = (e) => {
    const viec = viecLoiGiao(e && e.code);
    if (!viec) return false;
    if (viec === 'caiDat') { boBaoPhi(); veCaiDat(e); return true; } // MỘT đường cho mọi cửa (bao-phi, bao-gia, don)
    if (viec === 'boBaoPhi' || viec === 'tinhLai' || viec === 'diaChi' || viec === 'quay') boBaoPhi();
    if (viec === 'cho') datChoDen(Date.now() + (Number(e.duLieu && e.duLieu.thu_lai_sau_giay) || 60) * 1000);
    // AHAMOVE_KHOA_SAI (lỗi khoá phía quán — chủ quán chốt KH-GIAO-2): câu CỦA APP (sửa được ở /admin) thay `error` kỹ thuật của POS; `khoa` để dòng lỗi gắn đúng data-nd.
    datLoi(e.code === 'AHAMOVE_KHOA_SAI' ? { chu: nd('loi.AHAMOVE_KHOA_SAI'), viec, khoa: 'loi.AHAMOVE_KHOA_SAI' } : { chu: e.message, viec });
    return true;
  };
  const thieuSo = !dv && nhacSo && !coSoNha(o.duong);
  const tinhPhi = () => {
    const duong = sachDuong(o.duong);
    if (dang || choDen > Date.now()) return;
    if (soId !== null) { const id = soId; goiBaoPhi(() => baoPhiGiao({ dia_chi_id: id }), null, id); return; } // địa chỉ trong sổ: POS đọc sổ, ghép chuỗi (mã đầu) — không kiểm chữ ở App
    if (duong.length < DUONG_TOI_THIEU) { datLoi({ chu: nd('gh.diaChi.ngan'), viec: 'diaChi' }); return; }
    if (!dv && !nhacSo && !coSoNha(duong)) { datNhacSo(true); return; } // nhắc MỘT lần — bấm lần nữa vẫn tính (4a: không chặn chung cư / thôn xóm)
    if (diaChiQuaDai(ghepDiaChi({ duong, phuong: o.phuong, phuongChu: o.phuongChu, ma: dv && dv.ma }))) { datLoi({ chu: nd('gh.diaChi.dai'), viec: 'diaChi', khoa: 'gh.diaChi.dai' }); return; } // KH-KHOP-2: POS nhận ≤ 200 ký tự — quá thì nhắc khách, KHÔNG gửi (POS sẽ báo DIA_CHI_TRONG khó hiểu)
    goiBaoPhi(() => baoPhiGiao({ dia_chi: ghepDiaChi({ duong, phuong: o.phuong, phuongChu: o.phuongChu, ma: dv && dv.ma }) }), dv && dv.gps, null);
  };
  /** Một đường báo phí cho cả chữ lẫn sổ: `gui()` gọi POS; `gps` = vị trí vừa lấy (so chỗ ghim C5); `idSo` = id sổ đang gửi (lỗi DIA_CHI_KHONG_CO → ẩn chip). */
  function goiBaoPhi(gui, gps, idSo) {
    const lan = ++luot.current;
    datDang(true); datLoi(null); datHetHan(false); datBp(null); datXacNhan(null);
    gui().then((r) => {
      if (lan !== luot.current) return;
      datDang(false);
      const b = docBaoPhi(r), ghim = docToaDo(r);
      if (!b) { datLoi({ chu: nd('loi.chung'), viec: 'tinhLai' }); return; }
      if (gps && ghim && lechXa(ghim, gps)) { datViTri(null); datLoiViTri('LOI'); return; } // C5: Ahamove ghim xa vị trí vừa lấy → bỏ mã, khách tính lại theo chữ
      datBp({ ...b, ghim });
    }, (e) => { if (lan !== luot.current) return; datDang(false); if (e && e.code === 'DIA_CHI_KHONG_CO' && idSo !== null) { datSoBo((x) => [...x, idSo]); datSoId(null); soChu.current = null; datO((y) => ({ ...y, duong: '', phuong: null, phuongChu: '', ghiChu: '' })); datViTri(null); gopToi(cuaToi, {}); } /* địa chỉ đã mất → xoá chữ / Phường / ghi chú / vị trí của nó (không ghép với vị trí mới), không hỏi về nó nữa */ if (!nhanLoi(e)) datLoi({ chu: e.message, viec: 'tinhLai' }); });
  }
  const nguoi = kiemNguoiNhan(o.ten, o.sdt);
  const gc = ghepGhiChu(o.chiTiet, o.ghiChu);
  // Thân giao gửi báo giá / đặt đơn: CHỈ khi báo phí còn hạn + đã xác nhận đúng mã + người nhận hợp lệ. Không có số phí.
  const than = duocTra(bp, xacNhan, bayGio()) && !nguoi.loi ? { ma_bao_phi: bp.ma, ten: nguoi.ten, sdt: nguoi.sdt, ...(gc ? { ghi_chu: gc } : {}) } : null;
  const conCho = choDen > Date.now() ? Math.ceil((choDen - Date.now()) / 1000) : 0;
  return {
    o, dat, chonDiaChi, chonSo, soId, so: docSo(kh).filter((d) => !soBo.includes(d.id)), bp, xacNhan, dang, loi, hetHan, conCho, nguoi, than, tinhPhi, nhanLoi, kiemHan, dv, dangViTri, loiViTri, layViTri, thieuSo,
    hoiViTri, giaoChoDangDung, vanGiaoSo, dongHoiViTri: () => datHoiViTri(null),
    boViTri: () => datViTri(null),
    xacNhanDung: () => bp && datXacNhan(bp.ma), sua: () => { boBaoPhi(); datLoi(null); },
    boBaoPhi: () => { boBaoPhi(); datLoi(null); },
  };
}

// Chèn phần tô (tên cũ <mark>, <b>) vào chữ danh mục: hàm chữ nhận DAU thay chỗ tên, màn tách ra.
const DAU = '\u0001';
const chen = (chuoi, giua, The) => { const [a, b = ''] = chuoi.split(DAU); return <>{a}<The>{giua}</The>{b}</>; };
// Biểu tượng ngắm của nút vị trí — chép từ mẫu thiết kế chủ quán duyệt (viec/KH-MUA-3/mau.html).
export const NgamGps = ({ lop = '' }) => (
  <svg className={`ico ${lop}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="2.5" fill="currentColor" /><path d="M12 1v4M12 19v4M1 12h4M19 12h4" /></svg>
);
/**
 * Hỏi trước khi lấy vị trí khi các ô đang là một địa chỉ sổ (KH-SUA-THU-1 C2, chủ quán 21:45 11.12): "Bạn đang ở chỗ khác "<tên>"?" — bảng nổi kiểu demo (như bảng Quà chào mừng).
 * `d` = địa chỉ sổ (docSo); `nut` = [[khoá, chỗ điền, bấm], [khoá, chỗ điền, bấm]] — nút đầu là nút chính. Chạm nền / ✕ / Esc = `dong` (không làm gì).
 */
export function HoiViTri({ d, nut, dong }) {
  const ten = d.ten, chu = chuDong(d);
  return (
    <BangNoi tieuDe={<span {...ndDau('gh.viTri.hoi')}>{nd('gh.viTri.hoi', { ten })}</span>} nhan={nd('gh.viTri.hoi', { ten })} phu={chu ? <span {...ndDau('hs.khach')}>{chu}</span> : null} dong={dong}>
      <div className="bqc gh-hoi-vt">
        {nut.map(([k, b, bam], i) => <button key={k} type="button" className={i ? 'ghost-btn' : 'checkout-btn giua'} onClick={bam} {...ndDau(k)}>{nd(k, b)}</button>)}
      </div>
    </BangNoi>
  );
}
const BaoDong = ({ k, lop }) => <div className={`gh-bao ${lop}`} role="alert"><Ico ten="warning" s={16} /><span {...ndDau(k)}>{nd(k)}</span></div>;

/** Ô Phường / Xã: hộp chọn có ô gõ (combobox) — chỉ nhận giá trị trong danh sách 126 đơn vị mới; gõ cả tên cũ. `gt` = mục đã chọn | null.
 *  `phuongCu` (N4): tên phường của địa chỉ sổ App không nhận ra (vd "Phường Trung Hoà") — hiện trong ô như đã chọn; xoá / chọn mục khác → `chon`. */
export function OPhuong({ gt, chon, phuongCu = '' }) {
  const [q, datQ] = useState(null); // null = không đang gõ (ô hiện tên đã chọn)
  const [hl, datHl] = useState(-1);
  const ID = 'gh-ds-phuong';
  const ds = q ? timPhuong(q) : [];
  const chia = ds.length ? tenCuBiChia(q) : null;
  const mo = ds.length > 0;
  const dong = () => { datQ(null); datHl(-1); };
  const chonO = (p) => { chon(p); dong(); };
  const go = (v) => { datQ(v); datHl(-1); if (!v.trim() && (gt || phuongCu)) chon(null); };
  const coGt = !!(gt || phuongCu) && q === null;
  const phim = (e) => {
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && mo) { e.preventDefault(); const n = ds.length; datHl((h) => (e.key === 'ArrowDown' ? (h + 1) % n : h <= 0 ? n - 1 : h - 1)); }
    else if (e.key === 'Enter' && mo) { e.preventDefault(); chonO(ds[Math.max(hl, 0)].phuong); }
    else if (e.key === 'Escape' && q !== null) { e.preventDefault(); dong(); }
  };
  return (
    <>
      <div className={`gh-chon-o${coGt ? ' gh-co' : ''}`}>
        <input className="gh-phuong" role="combobox" aria-expanded={mo} aria-controls={ID} aria-autocomplete="list" aria-activedescendant={mo && hl >= 0 ? `${ID}-${hl}` : undefined}
          value={q !== null ? q : gt ? tenDayDu(gt) : phuongCu} placeholder={nd('gh.phuong.goiY')} maxLength={60} autoComplete="off" onChange={(e) => go(e.target.value)} onKeyDown={phim} onBlur={dong} />
        {coGt && <button type="button" className="gh-phuong-xoa" aria-label={nd('gh.phuong.bo')} {...ndDau('gh.phuong.bo')} onMouseDown={(e) => e.preventDefault()} onClick={() => { chon(null); dong(); }}><Ico ten="close" s={14} /></button>}
      </div>
      {mo ? (
        <div className="gh-ds" role="listbox" id={ID}>
          {chia && (
            <div className="gh-ds-bao">
              <span {...ndDau('gh.chia')}>{chen(chuChia(chia, DAU), chia.ten, 'b')}</span>{' '}<Chu k="gh.chia.hoi" as="b" />{' '}<Chu k="gh.chia.cach" />
            </div>
          )}
          {ds.map((x, i) => (
            <div key={x.phuong.ma} id={`${ID}-${i}`} role="option" aria-selected={i === hl} className={`gh-ds-o${i === hl ? ' gh-ds-chon' : ''}`} onMouseDown={(e) => e.preventDefault()} onClick={() => chonO(x.phuong)}>
              <b {...ndDau('gh.dvhc')}>{tenDayDu(x.phuong)}</b>
              {x.cu && x.cu.map((c) => <small key={c.ten + c.huyen} {...ndDau(`gh.cu${c.biChia ? 'Mot' : ''}.${c.loai}`)}>{chen(chuCu(c, DAU), c.ten, 'mark')}</small>)}
            </div>
          ))}
        </div>
      ) : <Chu k="gh.phuong.phu" as="small" className="gh-phuong-phu" />}
    </>
  );
}

/** Khối "Giao đến" (ảnh KH-MUA-3 d1–d4). `veQuay` = chuyển sang Nhận tại quầy (lỗi mời tại quầy). */
export default function KhoiGiao({ g, veQuay }) {
  const so = ndHien('hien.gh.chip') ? g.so : [];
  const ds = ndHien('hien.gh.chip') && !so.length ? dsDiaChiDaGiao() : []; // có sổ (v48) → hàng địa chỉ đã lưu thay 3 địa chỉ đã giao trên máy
  const { o, bp, loi, nguoi, dv } = g;
  const pos = ndDau('gh.pos');
  const coGps = ndHien('hien.gh.gps');
  const nhacHuyen = ndHien('hien.gh.huyenCu') && !dv && !o.phuong && coTenHuyenCu(o.duong); // tên quận / huyện cũ trong ô đường, chưa chọn Phường, chưa định vị — nhắc, không chặn
  const chuaXacNhan = bp && bp.canXacNhan && g.xacNhan !== bp.ma;
  const banDo = dv ? duongBanDo((bp && bp.ghim) || dv.gps) : '';
  const oLoi = (k) => (loi && ((loi.viec === 'diaChi' && k === 'duong') || (loi.viec === 'nguoiNhan' && (k === 'ten' || k === 'sdt')))) || (k === 'duong' && g.thieuSo) || (bp && g.xacNhan === bp.ma && nguoi.loi === k);
  const o_ = (k, lop, them = {}) => <input className={`${lop}${oLoi(k) ? ' gh-o-loi' : ''}`} value={o[k]} onChange={(e) => g.dat(k, e.target.value)} {...them} />;
  const [kTinh, bTinh] = g.conCho ? ['gh.choGiay', { giay: g.conCho }] : g.dang ? ['gh.dangTinh'] : loi && loi.viec === 'tinhLai' ? ['gh.tinhLai'] : ['gh.tinh'];
  return (
    <>
      <div className="sec-head"><Chu k="gh.tieuDe" as="h2" /></div>
      <div className="card pf-card gh-khoi">
        {dv ? (
          <div className="gh-da-wrap">
            <div className="gh-da">
              <Ico ten="check" s={16} />
              {bp && bp.km !== null ? <span {...ndDau('gh.da.km')}>{nd('gh.da.km', { km: dinhDangKm(bp.km) })}</span> : <Chu k="gh.da" />}
              <Chu k="gh.boViTri" as="button" type="button" className="gh-bo-vi-tri" onClick={g.boViTri} />
            </div>
            {banDo && <a className="gh-ghim gh-ban-do" href={banDo} target="_blank" rel="noopener" {...ndDau('gh.banDo')}><Ico ten="pin" s={16} />{nd('gh.banDo')}</a>}
          </div>
        ) : coGps && (
          <>
            <button type="button" className="gh-gps" aria-disabled={g.dangViTri} onClick={g.layViTri}>
              {g.dangViTri ? <span className="cho-xoay" aria-hidden="true" /> : <NgamGps />}<Chu k={g.dangViTri ? 'gh.gps.dang' : 'gh.gps'} />
            </button>
            <Chu k="gh.gps.phu" as="p" className="gh-gps-phu" />
            {g.loiViTri && <BaoDong k={g.loiViTri === 'TU_CHOI' ? 'gh.viTri.tuChoi' : 'gh.viTri.loi'} lop="gh-bao-vi-tri" />}
          </>
        )}
        {so.length > 0 && (
          <div className="pf-row gh-so">
            <Chu k="gh.so" as="label" />
            <div className="gh-chip-hang">
              {so.map((d) => { const c = chuDong(d); return (
                <button type="button" className={`gh-chip${g.soId === d.id ? ' on' : ''}`} aria-pressed={g.soId === d.id} key={d.id} onClick={() => g.chonSo(d)}>
                  {d.ma ? <NgamGps lop="gh-ico-gps" /> : <Ico ten="pin" s={14} />}<b>{d.ten}</b>{c && <span>{` · ${c}`}</span>}
                </button>
              ); })}
            </div>
          </div>
        )}
        {ds.length > 0 && (
          <div className="gh-chip-hang">
            {ds.map((x) => { const t = tachDiaChi(x.dia_chi); return <button type="button" className="gh-chip" key={x.dia_chi} onClick={() => g.chonDiaChi(x)}>{t.ma ? <NgamGps lop="gh-ico-gps" /> : <Ico ten="pin" s={14} />}{nhanChip(x.dia_chi)}</button>; })}
          </div>
        )}
        {g.hoiViTri && <HoiViTri d={g.hoiViTri} dong={g.dongHoiViTri} nut={[['gh.viTri.dangDung', {}, g.giaoChoDangDung], ['gh.viTri.van', { ten: g.hoiViTri.ten }, g.vanGiaoSo]]} />}
        {!dv && coGps && <Chu k="gh.hoac" as="div" className="gh-hoac" />}
        <div className="pf-row">
          <Chu k="gh.diaChi" as="label" className="gh-bat" />
          {o_('duong', 'gh-dia-chi', { maxLength: DUONG_TOI_DA, placeholder: nd('gh.diaChi.goiY'), autoComplete: 'address-line1' })}
          {g.thieuSo && <BaoDong k="gh.thieuSo" lop="gh-bao-so" />}
          {nhacHuyen && <BaoDong k="gh.huyenCu" lop="gh-bao-huyen" />}
        </div>
        {!dv && <div className="pf-row"><Chu k="gh.phuong" as="label" /><OPhuong gt={o.phuong} phuongCu={o.phuongChu} chon={(p) => g.dat('phuong', p)} /></div>} {/* đã xác định vị trí → không hỏi Phường (chủ quán 08.12 07:39: đỡ rối) */}
        {chuaXacNhan && (bp.diaChiAhamove ? (
          <div className="gh-hieu">
            <Chu k="gh.hieu" as="small" />
            <b {...pos}>{boMa(bp.diaChiAhamove)}</b>
            <div className="gh-hieu-nut">
              <button type="button" className="gh-dung" onClick={g.xacNhanDung}><Ico ten="check" s={14} /><Chu k="gh.dung" /></button>
              <Chu k="gh.sua" as="button" type="button" className="gh-sua" onClick={g.sua} />
            </div>
          </div>
        ) : <Chu k="gh.chuaNhan" as="div" className="gh-hieu gh-chua" role="alert" />)}
        <div className="pf-row"><Chu k="gh.chiTiet" as="label" />{o_('chiTiet', 'gh-chi-tiet', { maxLength: 120, placeholder: nd('gh.chiTiet.goiY') })}</div>
        <div className="pf-row">
          <Chu k="gh.nguoi" as="label" />
          <div className="gh-nguoi">
            {o_('ten', 'gh-ten', { maxLength: 100, placeholder: nd('gh.ten.goiY'), autoComplete: 'name' })}
            {o_('sdt', 'gh-sdt', { type: 'tel', inputMode: 'tel', maxLength: 15, placeholder: nd('gh.sdt.goiY'), autoComplete: 'tel' })}
          </div>
          {bp && nguoi.loi && <Chu k={nguoi.loi === 'ten' ? 'gh.ten.loi' : 'gh.sdt.loi'} as="small" className="gh-chu-loi" />}
        </div>
        <div className="pf-row"><Chu k="gh.ghiChu" as="label" />{o_('ghiChu', 'gh-ghi-chu', { maxLength: 300, placeholder: nd('gh.ghiChu.goiY') })}</div>
        {loi && (
          <div className="nt-state gh-loi" role="alert"><Ico ten="warning" s={16} />
            <div><span {...ndDau(loi.khoa || 'tt.thongBao')}>{loi.chu}</span>{loi.viec === 'quay' && <Chu k="gh.veQuay" as="button" type="button" className="gh-ve-quay" onClick={veQuay} />}</div>
          </div>
        )}
        {g.hetHan && <Chu k="gh.hetHan" as="div" className="nt-state gh-loi" role="alert" />}
        {bp && !(bp.canXacNhan && !bp.diaChiAhamove) ? ( // Ahamove không nhận ra địa chỉ → không hiện phí của địa chỉ đó
          <div className="gh-phi">
            <div>
              <b {...ndDau('gh.phi')}>{nd('gh.phi', { phi: dinhDangGia(bp.phi) })}</b>
              <small {...ndDau('gh.phi.phu')}>{nd('gh.phi.phu', { km: dinhDangKm(bp.km), gio: gioPhut(bp.hetHan) })}</small>
              {bp.giamMaAhamove && <small {...ndDau('gh.phi.giamMa')}>{nd('gh.phi.giamMa', { so: dinhDangGia(bp.giamMaAhamove) })}</small>}
              {!dv && bp.ghim && <a className="gh-ghim" href={duongBanDo(bp.ghim)} target="_blank" rel="noopener" {...ndDau('gh.ghim')}><Ico ten="pin" s={16} />{nd('gh.ghim')}</a>}
            </div>
            <Chu k="gh.doi" as="button" type="button" className="gh-doi" onClick={g.boBaoPhi} />
          </div>
        ) : (
          <button type="button" className={`ghost-btn gh-tinh${g.dang || g.conCho ? ' btn-disabled' : ''}`} aria-disabled={g.dang || g.conCho > 0} onClick={g.tinhPhi}>
            {g.dang && <span className="cho-xoay" aria-hidden="true" />}<span {...ndDau(kTinh)}>{nd(kTinh, bTinh)}</span>
          </button>
        )}
      </div>
    </>
  );
}

/** Thẻ giao ở Theo dõi đơn (ảnh d_td): "Ahamove · cập nhật HH:mm", dòng lớn theo bước, tài xế + Gọi tài xế (tel:); giao_loi → câu không hoàn của POS + quán liên hệ. */
export function TheGiao({ giao }) {
  if (!ndHien('hien.gh.td')) return null;
  const b = buocGiao(giao.trangThai), tx = giao.taiXe, gio = gioPhut(giao.capNhatLuc), pos = ndDau('gh.pos');
  return (
    <div className="card gh-td">
      {gio ? <div className="gh-td-dau" {...ndDau('gh.td.capNhat')}>{nd('gh.td.capNhat', { gio })}</div> : <Chu k="gh.td.capNhatTron" as="div" className="gh-td-dau" />}
      {b.k ? <Chu k={b.k} as="div" className="gh-td-t" /> : <div className="gh-td-t" {...pos}>{giao.trangThai}</div>}
      {giao.trangThai === 'giao_loi' && (
        <div className="gh-td-loi">{caiDatNho && caiDatNho.chuKhongHoan && <p {...pos}>{caiDatNho.chuKhongHoan}</p>}<Chu k="gh.td.lienHe" as="b" /></div>
      )}
      {tx && (
        <div className="gh-tx">
          <span className="gh-tx-av" aria-hidden="true">{tx.ten.trim().split(/\s+/).pop().charAt(0).toUpperCase()}</span>
          <div className="gh-tx-chu"><b {...pos}>{tx.ten}</b>{tx.bienSo && <small {...ndDau('gh.td.xe')}>{nd('gh.td.xe', { bien: tx.bienSo })}</small>}</div>
          {tx.sdt && <a className="gh-goi" href={`tel:${tx.sdt}`} {...ndDau('gh.td.goi')}>{nd('gh.td.goi')}</a>}
        </div>
      )}
    </div>
  );
}
