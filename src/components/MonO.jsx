import { useState } from 'react';
import { dinhDangGia, dinhDangNgay } from '../dinhDang.js';
import { bieuTuongMon, duongAnhMon } from '../menuLoc.js';
import { nhuCauMon, dungNhuCauDs, chuMon, linkVideoMon, dungCoNhanMenu } from '../monPos.js';
import NhanMon from './NhanMon.jsx';
import { nd, ndPhan, ndDau, ndHien } from '../noiDung/nd.js';
import { maYouTube } from '../youTube.js';
import { giaHinhDung, hangTopCua } from '../gio.js';
import LopPhuVideo from './VideoYT.jsx';
import { Ico, En } from './BieuTuong.jsx';
import { dungGia } from '../heThong.js';
import { bacThang, uuDaiChoKhach, gvSapHien, gvCuaMon, anGioVang, gvDangGiam } from '../giaHang.js';
import { ptMon } from '../gioVang.js';
import { BacGia, NhanGioVang, GiaUuDai, NhanHeSo } from './GiaMon.jsx';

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
/** Ảnh POS của món còn dùng được: [URL hoặc "", hàm báo lỗi] (KH-ANH-MINH-HOA — Trang món: chạm xem to + dòng minh hoạ chỉ khi có ảnh thật). */
export function dungAnhMon(mon) { return dungAnhPos(duongAnhMon(mon, GOC_POS)); }

export function AnhMon({ mon, s, phu = false, lop = '' }) {
  return <AnhPos duong={duongAnhMon(mon, GOC_POS)} thay={<En ten={bieuTuongMon(mon).ic} s={s} lop={lop} />} lop={phu ? 'anh-pos' : `pimg ${lop}`} s={phu ? undefined : s} alt={mon.ten} />;
}

/** Nhãn của món (demo prod-tags): nhãn Giờ vàng (nếu món đang trong Giờ vàng — % riêng của món v62, giá báo trước mờ khi chưa tới giờ), nhãn "×N điểm" (v64), rồi nhãn nhu cầu theo `nhu_cau[]` của POS. */
export function NhanNhuCau({ mon, gv, boNhuCau = false }) {
  const ds = boNhuCau ? [] : nhuCauMon(mon, dungNhuCauDs(mon)); // nhu cầu do quán đặt ở POS (nhu_cau_ds): tên mới, bỏ mã không có trong danh sách
  if (!ds.length && !gv) return null;
  return <div className="prod-tags">{gv && <NhanGioVang tt={gv} pt={ptMon(gv, mon.ma)} sap={gvSapHien(mon, gv)} />}{ds.map((n) => <span className="pill" key={n.ma}><Ico ten={n.bieuTuong} s={11} /> {n.ten}</span>)}</div>;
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

/** Thẻ món trong lưới Menu / Trang chủ (demo prodCard). con_hang === false → làm mờ + "Đã bán hết"; null / true → không hiện chữ. Nhãn món POS (v52) ngay trên tên. */
/** Ô món (demo prodCard). `moTa`: hiện 2 dòng mô tả POS dưới tên (Menu — chủ quán chọn Mẫu A 07.12, KH-THE-MON-1). Nút ▶ trên ảnh = demo vCard (món có link YouTube).
 *  `trongGv`: thẻ nằm trong tab / nhóm Giờ vàng → hiện giá Giờ vàng, chạm mở Trang món "từ Giờ vàng"; còn lại hiện như không có Giờ vàng (anGioVang — luật chủ quán 20.12). */
export default function MonO({ mon: monPos, chon, moTa = false, nhanAnh = false, trongGv = false }) {
  const { tt: ttPos, maGv, dsHang, hangToi } = dungGia();
  const mon = trongGv ? monPos : anGioVang(monPos, maGv, !!ttPos && ttPos.pha === 'dang'), tt = trongGv ? ttPos : null;
  const coNhan = dungCoNhanMenu();
  const [xem, datXem] = useState(false);
  const maVideo = maYouTube(linkVideoMon(mon));
  const mt = moTa && ndHien('hien.menu.moTa') ? chuMon(mon, 'mo_ta') : '';
  const het = mon.con_hang === false;
  const gia = dinhDangGia(mon.gia);
  const gv = gvCuaMon(tt, maGv, mon);
  const dangGv = !!gv && gv.pha === 'dang';
  const uu = uuDaiChoKhach(mon, hangToi); // v54: đợt / Giờ vàng đang chạy → giá gốc gạch + giá của KHÁCH (uu_dai.hang[] đã gồm luật chọn với Giờ vàng) + nhãn −% (demo prodCard p.flash)
  const bac = dangGv || uu ? null : bacThang(dsHang, mon, hangToi); // POS cũ (không uu_dai) đang Giờ vàng: không bậc giá hạng (luật D5 cũ)
  return (
    <div className={`prod-card${het ? ' het' : ''}`} role="button" tabIndex={0} onClick={() => chon(monPos, trongGv)} onKeyDown={(e) => { if (e.key === 'Enter') chon(monPos, trongGv); }}>
      <div className="prod-img" style={{ background: bieuTuongMon(mon).bg }}>
        <AnhMon mon={mon} s={64} phu />
        {uu ? <span className="prod-tag" {...ndDau('mon.dot.nhan')}>{nd('mon.dot.nhan', { pt: uu.pt })}</span> : dangGv && <span className="prod-tag">-{ptMon(gv, mon.ma)}%</span>}
        <NhanHeSo mon={mon} anGv={gvDangGiam(monPos, maGv, !!ttPos && ttPos.pha === 'dang')} />
        {nhanAnh && !het && <NhanGocAnh mon={mon} />}
        {het && <div className="stock-out" {...ndDau('mon.hetHang')}>{nd('mon.hetHang')}</div>}
        {nhanAnh && !het && <button type="button" className="hl-cong" aria-label={nd('menu.hl.them', { ten: mon.ten })} {...ndDau('menu.hl.them')} onClick={(e) => { e.stopPropagation(); chon(monPos, trongGv); }} onKeyDown={(e) => e.stopPropagation()}>+</button>}
        {maVideo && <button type="button" className="v-card" aria-label={nd('video.theMon')} {...ndDau('video.theMon')} onClick={(e) => { e.stopPropagation(); datXem(true); }} onKeyDown={(e) => e.stopPropagation()}>▶</button>}
      </div>
      <div className="prod-body">
        <NhanMon mon={mon} lop="nhan-the" giuCho={coNhan} />
        <div className="prod-name" {...ndDau('menu.mon')}>{mon.ten}</div>
        {moTa && ndHien('hien.menu.moTa') && <div className="prod-mt" {...ndDau('mon.thongTin')}>{mt}</div>}
        {uu ? <GiaUuDai uu={uu} goc={mon.gia} /> : bac ? <BacGia bac={bac} /> : gia && <div className="prod-price"><span className="now">{gia}</span></div>}
        <NhanNhuCau mon={mon} gv={gv} boNhuCau={nhanAnh} />
        <DongTonCu mon={mon} />
      </div>
      {xem && (
        <span onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>{/* lớp phủ vẽ qua portal: chặn sự kiện React nổi lên thẻ món (không chuyển màn khi bấm ✕) */}<LopPhuVideo key={mon.ma} ma={maVideo} lap ten={nd('video.gioiThieu', { ten: mon.ten })} tieuDe={mon.ten} khoaTieuDe="menu.mon" nut="video.datMon"
          dong={() => datXem(false)} bamNut={() => { datXem(false); chon(monPos, trongGv); }}
          phu={(() => { const g = giaHinhDung(mon, hangToi, 1, [], hangTopCua(tt, maGv, hangToi), '', dangGv); return g !== null && <span {...ndDau('video.gia')}>{dinhDangGia(g)}</span>; })()} /></span>
      )}
    </div>
  );
}
