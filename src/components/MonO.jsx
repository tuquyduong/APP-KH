import { useState } from 'react';
import { dinhDangGia, dinhDangNgay } from '../dinhDang.js';
import { bieuTuongMon, duongAnhMon } from '../menuLoc.js';
import { nhuCauMon, laMonMoi, dungNhuCauDs, chuMon, linkVideoMon } from '../monPos.js';
import { nd, ndPhan, ndDau, ndHien } from '../noiDung/nd.js';
import { maYouTube } from '../youTube.js';
import { giaHinhDung, hangTopCua } from '../gio.js';
import LopPhuVideo from './VideoYT.jsx';
import { Ico, En } from './BieuTuong.jsx';
import { dungGia } from '../heThong.js';
import { bacThang } from '../giaHang.js';
import { BacGia, NhanGioVang } from './GiaMon.jsx';

const ANH_HONG = new Set(); // URL ảnh đã lỗi trong lượt chạy này → không thử lại (không nhấp nháy)
const GOC_POS = (import.meta.env || {}).VITE_POS_API;

/** Ảnh POS còn dùng được: [URL ("" nếu trống / đã lỗi), hàm gọi khi ảnh lỗi] — MỘT chỗ nhớ ảnh lỗi cho mọi ảnh POS (món, nhóm, thẻ hạng, gói nạp, quà). */
export function dungAnhPos(duong) {
  const [, ve] = useState(0);
  const anh = duong && !ANH_HONG.has(duong) ? duong : '';
  return [anh, () => { ANH_HONG.add(anh); ve((x) => x + 1); }];
}

/**
 * Ảnh POS dùng chung (KH-HD-43): có ảnh → <img>; trống / lỗi (404 ANH_KHONG_CO…) → `thay` (biểu tượng cũ, y như khi POS chưa có ảnh).
 * `duong` = URL đã ghép gốc POS (duongAnhMon / anhNhomPos / anhTheoMa) · `s` = cỡ vuông (px) · `lop` = lớp CSS (mặc định `pimg` — ảnh tròn của demo) · `dau` = data-nd của mục danh mục.
 */
export function AnhPos({ duong, thay = null, s, lop = 'pimg', alt = '', dau }) {
  const [anh, loi] = dungAnhPos(duong);
  if (!anh) return thay;
  return <img className={lop || undefined} src={anh} alt={alt} loading="lazy" decoding="async" onError={loi} style={s ? { width: s, height: s } : undefined} {...dau} />;
}

/**
 * Hình món — MỘT chỗ cho mọi ô ảnh: ảnh POS (`anh` v21) → tranh tròn theo nhóm món (demo PIMG). Ảnh lỗi (404 ANH_KHONG_CO…) → mức sau.
 * `phu` = phủ kín ô lớn (Menu, Trang món, Giỏ — object-fit cover); không `phu` = ảnh tròn cỡ `s` (ô nhỏ Tiện ích / Kế hoạch, thẻ topping).
 */
export function AnhMon({ mon, s, phu = false, lop = '' }) {
  return <AnhPos duong={duongAnhMon(mon, GOC_POS)} thay={<En ten={bieuTuongMon(mon).ic} s={s} lop={lop} />} lop={phu ? 'anh-pos' : `pimg ${lop}`} s={phu ? undefined : s} alt={mon.ten} />;
}

/** Nhãn của món (demo prod-tags): nhãn Giờ vàng (nếu món đang trong Giờ vàng) rồi nhãn nhu cầu theo `nhu_cau[]` của POS. */
export function NhanNhuCau({ mon, gv, boNhuCau = false }) {
  const ds = boNhuCau ? [] : nhuCauMon(mon, dungNhuCauDs(mon)); // nhu cầu do quán đặt ở POS (nhu_cau_ds): tên mới, bỏ mã không có trong danh sách
  if (!ds.length && !gv) return null;
  return <div className="prod-tags">{gv && <NhanGioVang tt={gv} />}{ds.map((n) => <span className="pill" key={n.ma}><Ico ten={n.bieuTuong} s={11} /> {n.ten}</span>)}</div>;
}

/** Kiểu Highlands (KH-MENU-HL): nhu cầu ĐẦU của món làm nhãn ở góc ảnh (🌙 Ngủ ngon…) — chủ quán 09.12. Món không gắn nhu cầu → không nhãn. */
function NhanGocAnh({ mon }) {
  const n = nhuCauMon(mon, dungNhuCauDs(mon))[0];
  return n ? <span className="hl-nhan-anh" {...ndDau('home.need')}><Ico ten={n.bieuTuong} s={11} /> {n.ten}</span> : null;
}

/** Dòng "theo số lúc …" khi tồn là số cũ. */
export function DongTonCu({ mon }) {
  return mon.ton_cu && mon.ton_luc ? <div className="care-disclaimer" {...ndDau('mon.tonCu')}>{ndPhan('mon.tonCu', { ngay: dinhDangNgay(mon.ton_luc) })}</div> : null;
}

/** Thẻ món trong lưới Menu / Trang chủ (demo prodCard). con_hang === false → làm mờ + "Đã bán hết"; null / true → không hiện chữ. `hang` = số thứ hạng "Bán chạy" (demo .rk). */
/** Ô món (demo prodCard). `moTa`: hiện 2 dòng mô tả POS dưới tên (Menu — chủ quán chọn Mẫu A 07.12, KH-THE-MON-1). Nút ▶ trên ảnh = demo vCard (món có link YouTube). */
export default function MonO({ mon, chon, hang, moTa = false, nhanAnh = false }) {
  const { tt, maGv, dsHang, hangToi } = dungGia();
  const [xem, datXem] = useState(false);
  const maVideo = maYouTube(linkVideoMon(mon));
  const mt = moTa && ndHien('hien.menu.moTa') ? chuMon(mon, 'mo_ta') : '';
  const het = mon.con_hang === false;
  const gia = dinhDangGia(mon.gia);
  const gv = tt && maGv.has(mon.ma) ? tt : null;
  const dangGv = !!gv && gv.pha === 'dang';
  const bac = dangGv ? null : bacThang(dsHang, mon, hangToi); // D5: món đang Giờ vàng không hiện giá hạng
  return (
    <div className={`prod-card${het ? ' het' : ''}`} role="button" tabIndex={0} onClick={() => chon(mon)} onKeyDown={(e) => { if (e.key === 'Enter') chon(mon); }}>
      <div className="prod-img" style={{ background: bieuTuongMon(mon).bg }}>
        <AnhMon mon={mon} s={64} phu />
        {dangGv && <span className="prod-tag">-{gv.phanTram}%</span>}
        {laMonMoi(mon) && <span className="prod-tag moi" {...ndDau('mon.moi')}>{nd('mon.moi')}</span>}
        {nhanAnh && !het && <NhanGocAnh mon={mon} />}
        {het && <div className="stock-out" {...ndDau('mon.hetHang')}>{nd('mon.hetHang')}</div>}
        {nhanAnh && !het && <button type="button" className="hl-cong" aria-label={nd('menu.hl.them', { ten: mon.ten })} {...ndDau('menu.hl.them')} onClick={(e) => { e.stopPropagation(); chon(mon); }} onKeyDown={(e) => e.stopPropagation()}>+</button>}
        {maVideo && <button type="button" className="v-card" aria-label={nd('video.theMon')} {...ndDau('video.theMon')} onClick={(e) => { e.stopPropagation(); datXem(true); }} onKeyDown={(e) => e.stopPropagation()}>▶</button>}
      </div>
      <div className="prod-body">
        {hang && <span className="rk" {...ndDau('home.rk')}>{nd('home.rk', { so: hang })}</span>}
        <div className="prod-name" {...ndDau('menu.mon')}>{mon.ten}</div>
        {moTa && ndHien('hien.menu.moTa') && <div className="prod-mt" {...ndDau('mon.thongTin')}>{mt}</div>}
        {bac ? <BacGia bac={bac} /> : gia && <div className="prod-price"><span className="now">{gia}</span></div>}
        <NhanNhuCau mon={mon} gv={gv} boNhuCau={nhanAnh} />
        <DongTonCu mon={mon} />
      </div>
      {xem && (
        <span onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>{/* lớp phủ vẽ qua portal: chặn sự kiện React nổi lên thẻ món (không chuyển màn khi bấm ✕) */}<LopPhuVideo key={mon.ma} ma={maVideo} lap ten={nd('video.gioiThieu', { ten: mon.ten })} tieuDe={mon.ten} khoaTieuDe="menu.mon" nut="video.datMon"
          dong={() => datXem(false)} bamNut={() => { datXem(false); chon(mon); }}
          phu={(() => { const g = giaHinhDung(mon, dangGv ? null : hangToi, 1, [], hangTopCua(tt, maGv, hangToi)); return g !== null && <span {...ndDau('video.gia')}>{dinhDangGia(g)}</span>; })()} /></span>
      )}
    </div>
  );
}
