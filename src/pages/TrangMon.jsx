import { useState } from 'react';
import { dinhDangGia } from '../dinhDang.js';
import { bieuTuongMon, tenNhom, toppingCua, ghiChuNhanh, TOI_DA_PHAN_TRAN } from '../menuLoc.js';
import { chuMon, nhuCauMon, theChatMon, dungNhuCauDs, linkVideoMon } from '../monPos.js';
import NhanMon from '../components/NhanMon.jsx';
import { docTo, coDocTo } from '../docTo.js';
import { THE_CHAT } from '../noiDung/theChat.js';
import LopPhuVideo from '../components/VideoYT.jsx';
import { maYouTube } from '../youTube.js';
import '../giaoDien/video.css';
import { nd, ndPhan, ndDau, ndDs, ndAnh, ndHien } from '../noiDung/nd.js';
import Chu from '../components/Chu.jsx';
import OLuuY from '../components/OLuuY.jsx';
import { qt } from '../noiDung/quanTri.js';
import Man, { NutQR } from '../components/Man.jsx';
import { AnhMon, DongTonCu, dungAnhMon } from '../components/MonO.jsx';
import XemAnhMon, { DongMinhHoa } from '../components/XemAnhMon.jsx';
import { Ico, En } from '../components/BieuTuong.jsx';
import { BacGiaChiTiet, GhiChuGioVang, GiaUuDai, NhanHeSo } from '../components/GiaMon.jsx';
import { ptMon } from '../gioVang.js';
import { dungGia } from '../heThong.js';
import { bacThang, coCua, giaMotLy, giaToppingChoKhach, uuDaiChoKhach, gvCuaMon, gvSapHien, khongGvSap, anGioVang, gvDangGiam } from '../giaHang.js';
import { dauLichSu } from '../dieuHuong.js';
import { GHI_CHU_TOI_DA, giaHinhDung, hangTopCua, ghiChuNhanhCo, doiGhiChuNhanh } from '../gio.js';

// Trang món theo demo (detail): ảnh, nhóm, tên, giá, nhãn nhu cầu + thể chất hợp, mô tả, thành phần, công dụng — đọc từ POS (monPos.js, thiếu → ẩn);
// dưới đó giới thiệu dài (POS `gioi_thieu`, v42); món có link YouTube đúng → nút "Xem giới thiệu" trên ảnh → lớp phủ video toàn màn như demo (KH-ND-2b).
// Thêm vào giỏ như demo (KH-MUA-1): ghi chú cho quán (≤ 200 ký tự), số lượng, nút "Thêm vào giỏ" kèm giá hình dung (ly + topping) × số lượng.
// Topping + nút ghi chú nhanh (KH-TOPPING-1, hợp đồng v20): `mon.tops` / `mon.toiDa` do App gắn (menuLoc.monChoTrang); topping đang chọn là state của màn này.
// Cỡ ly (v55, KH-DOT-CO): món có `co` ≥ 2 cỡ → hàng chọn cỡ như demo (.size-row), Thường (phần tử đầu) chọn sẵn; giá trên trang + nút theo cỡ đang chọn.
// Ưu đãi (v54): món có `uu_dai` → giá gốc gạch + giá của khách + nhãn −% (demo p.flash) — cỡ Thường. Cỡ khác: POS v56 có `co[].uu_dai` → cùng kiểu, trên giá CỠ đó;
// không ưu đãi → bảng giá của cỡ; POS v55 (cỡ không có `uu_dai`) có khuyến mãi → chỉ hiện số khi App có số đúng (giaMotLy), không thì chỉ tên cỡ + "-pt%".
// Nhãn ảnh kèm chữ "Giờ vàng" CHỈ khi % của khách BẰNG % Giờ vàng (giá khách đang là giá Giờ vàng); khác (vd ưu đãi hạng thấp hơn) → chỉ "-x%" (chat quyết 12.12).
// Chưa chọn đường (COMBO-1a). Món chưa có nội dung: chỉ tên + giá + nhóm.
export default function TrangMon({ mon: monPos, lui, moQR, them }) {
  const { tt: ttPos, maGv, dsHang, hangToi } = dungGia();
  const [tuGv] = useState(() => dauLichSu('gv') === 1); // mở từ tab / nhóm Giờ vàng → giá Giờ vàng; từ chỗ khác → như không có Giờ vàng (luật chủ quán 20.12, KH-GV-TRONG-TAB)
  const mon = tuGv ? monPos : anGioVang(monPos, maGv, !!ttPos && ttPos.pha === 'dang'), tt = tuGv ? ttPos : null;
  const [so, datSo] = useState(1);
  const [ghiChu, datGhiChu] = useState('');
  const [chon, datChon] = useState({}); // { mã topping: số phần }
  const [xemVideo, datXemVideo] = useState(false);
  const [xemAnh, datXemAnh] = useState(false);
  const dsCo = ndHien('hien.mon.co') ? coCua(mon) : null; // null → không hàng cỡ (món một cỡ / POS cũ / chủ quán tắt khối)
  const [maCo, datMaCo] = useState(''); // MÃ cỡ khách chọn ('' = Thường) — không theo vị trí: menu làm mới đổi thứ tự / ẩn cỡ thì không nhảy sang cỡ khác
  const cCo = dsCo && maCo ? dsCo.slice(1).find((c) => c.ma === maCo) || null : null; // cỡ khác Thường đang chọn (null = Thường)
  const co = cCo ? cCo.ma : '';
  const tops = mon.tops || toppingCua(mon);
  const toiDa = mon.toiDa || TOI_DA_PHAN_TRAN; // null = không giới hạn (POS) → vẫn chặn ở 99
  const hangTop = hangTopCua(tt, maGv, hangToi);
  const dsChon = tops.filter((t) => chon[t.ma]).map((t) => ({ ma: t.ma, so_phan: chon[t.ma] }));
  const doiPhan = (ma, n) => datChon((c) => ({ ...c, [ma]: Math.max(0, Math.min(toiDa, n)) }));
  const giaTop = (t) => giaToppingChoKhach(t, hangTop(t.ma)); // v54: topping trong đợt → giá sau đợt
  const gv = gvCuaMon(tt, maGv, mon);
  const ptGv = gv ? ptMon(gv, mon.ma) : 0; // v62: % Giờ vàng RIÊNG của món (gia_mon); POS cũ → % chung
  const dangGv = !!gv && gv.pha === 'dang';
  const uuKhach = uuDaiChoKhach(mon, hangToi); // v54: ưu đãi của KHÁCH (uu_dai.hang[] đã gồm luật chọn với Giờ vàng) — cỡ Thường
  const uu = cCo ? uuDaiChoKhach(cCo, hangToi) : uuKhach; // v56: cỡ khác Thường có `co[].uu_dai` (POS v55: không có → null)
  const khuyenMai = !!uuKhach || dangGv || !!mon.dot;
  const laGiaGv = !!uu && dangGv && uu.pt === ptGv; // % khách = % Giờ vàng của món (/gio-vang — v62 gia_mon) → nhãn ảnh kèm chữ "Giờ vàng"
  const giaCo = cCo ? giaMotLy(mon, hangToi, cCo.ma, dangGv) : null; // null = App không có số đúng cho (cỡ, khách) → không hiện số
  // bậc giá các hạng: không khi có ưu đãi (cỡ Thường), POS cũ đang Giờ vàng (D5 cũ), hay cỡ khác trong khuyến mãi (bảng cỡ không có giá đúng cho mọi hạng)
  const bac = uu || (dangGv && !cCo) || (cCo && khuyenMai) ? null : bacThang(dsHang, cCo || mon, hangToi);
  const moTa = chuMon(mon, 'mo_ta'), thanhPhan = chuMon(mon, 'thanh_phan'), congDung = chuMon(mon, 'cong_dung');
  const hop = theChatMon(mon).map((x) => THE_CHAT[x].ten);
  const gt = chuMon(mon, 'gioi_thieu'); // v42: giới thiệu dài nhập ở POS
  const maVideo = maYouTube(linkVideoMon(mon));
  const [anhTo] = dungAnhMon(mon); // KH-ANH-MINH-HOA: chỉ món có ảnh POS dùng được mới chạm xem to + dòng minh hoạ
  const [, veLai] = useState(0); // ảnh hero lỗi (AnhMon tự đổi sang biểu tượng) → vẽ lại để bỏ chạm xem to + dòng minh hoạ
  const nhom = bieuTuongMon(mon);
  const gia = dinhDangGia((cCo || mon).gia);
  const het = mon.con_hang === false;
  const giaVideo = giaHinhDung(mon, hangToi, 1, [], hangTop, co, dangGv); // đúng giá khách thấy ở trên (hạng / Giờ vàng / cỡ); không có số đúng → ẩn
  const giaNut = giaHinhDung(mon, hangToi, so, dsChon, hangTop, co, dangGv);
  const phanTop = dsChon.reduce((s, t) => s + t.so_phan, 0);
  const giaTopMotLy = dsChon.reduce((s, t) => s + giaTop(tops.find((x) => x.ma === t.ma)) * t.so_phan, 0);
  const nhanh = ghiChuNhanh(mon);
  const nhuCau = nhuCauMon(mon, dungNhuCauDs(mon)); // nhu cầu do quán đặt ở POS (cùng nguồn với Trang chủ / thẻ món)
  const coNhan = nhuCau.length > 0 || hop.length > 0; // hàng nhãn: nhu cầu và / hoặc chip "Hợp: thể…"
  // KH-KHONG-THUOC(-2): câu pháp lý (ĐKGD Điều 4.1), không ẩn được — món có BẤT KỲ thông tin công dụng (nhãn nhu cầu, chip "Hợp:", dòng "Công dụng:");
  // đặt NGAY TRƯỚC khối công dụng đầu tiên khách thấy: sau hàng nhãn nếu có, không thì ngay trước dòng "Công dụng:" (chủ quán 11.12)
  const oKhongThuoc = <OLuuY k="mon.khongThuoc" />;
  return (
    <Man id="detail">
      <div className="topbar">
        <button type="button" className="back-btn" aria-label={nd('khung.quayLai')} onClick={lui}><Ico ten="back" s={18} /></button>
        <NutQR moQR={moQR} />
      </div>
      <div className={`detail-hero${het ? ' het' : ''}${anhTo ? ' xem-to' : ''}${anhTo && ndHien('hien.mon.anhMinhHoa') ? ' co-minh-hoa' : ''}`} style={{ background: nhom.bg }} onClick={anhTo ? () => datXemAnh(true) : undefined} onErrorCapture={() => veLai((x) => x + 1)}>
        <AnhMon mon={mon} s={120} phu />
        {anhTo && <DongMinhHoa />}
        <i className="ring" />
        <NhanHeSo mon={mon} anGv={gvDangGiam(monPos, maGv, !!ttPos && ttPos.pha === 'dang')} />
        {maVideo && <button type="button" className="v-play" {...ndDau('video.xemGT')} onClick={(e) => { e.stopPropagation(); datXemVideo(true); }}>{nd('video.xemGT')}</button>}
        {uu && !laGiaGv ? <span className="tag" {...ndDau('mon.dot.nhan')}>{nd('mon.dot.nhan', { pt: uu.pt })}</span>
          : uu ? <span className="tag" {...ndDau('mon.gvNhan')}>{ndPhan('mon.gvNhan', { phanTram: uu.pt })}</span> /* giá khách = giá Giờ vàng: như demo "-x% Giờ vàng" */
            : dangGv && !cCo && <span className="tag" {...ndDau('mon.gvNhan')}>{ndPhan('mon.gvNhan', { phanTram: ptGv })}</span>}
        {het && <div className="stock-out" {...ndDau('mon.hetHang')}>{nd('mon.hetHang')}</div>}
      </div>
      <div className="detail-cat" {...ndDau('menu.nhom')}><En ten={nhom.ic} s={14} /> {tenNhom(mon)}</div>
      <NhanMon mon={mon} lop="nhan-mon-ct" />
      <div className="detail-name" {...ndDau('menu.mon')}>{mon.ten}</div>
      {uu ? <GiaUuDai uu={uu} goc={(cCo || mon).gia} lon /> : bac ? <BacGiaChiTiet bac={bac} />
        : cCo ? giaCo !== null && <div className="detail-price-row" {...ndDau('mon.co')}><span className="now">{dinhDangGia(giaCo)}</span></div>
          : gia && <div className="detail-price-row"><span className="now">{gia}</span></div>}
      {gv && !khongGvSap(cCo, gv) && <GhiChuGioVang tt={gv} pt={ptGv} sap={gvSapHien(cCo || mon, gv)} />}{/* cỡ đang chọn POS báo trước null (đợt rẻ hơn cho cỡ này) → không câu Giờ vàng */}
      <DongTonCu mon={mon} />
      {coNhan && (
        <div className="benefit-row" {...ndDau('mon.thongTin')}>
          {nhuCau.map((n) => <div className="benefit-chip" key={n.ma}><Ico ten={n.bieuTuong} s={14} lop="ico-pink" /> {n.ten}</div>)}
          {hop.length > 0 && <div className="benefit-chip tc"><img className="en" src={ndAnh('home.q.anh')} width={16} height={16} alt="" /> <span {...ndDau('mon.hop')}>{nd('mon.hop', { ds: hop.join(', ') })}</span></div>}
        </div>
      )}
      {coNhan && oKhongThuoc}
      {moTa ? <div className="detail-desc" {...ndDau('mon.thongTin')}>{moTa}</div>
        : !thanhPhan && !congDung && !gt && <div className="detail-desc trong" {...ndDau('mon.thongTin')}><span className="desc-wait">{qt('moTaTrong')}</span></div>}{/* KH-GT-MON-1: chỗ demo đặt mô tả — chỉ hiện ở Chế độ sửa (CSS .cms-on), khách không thấy */}
      {moTa && coDocTo() && ndHien('hien.mon.nghe') && <button type="button" className="v-say" {...ndDau('mon.nghe')} onClick={() => docTo([mon.ten, moTa, thanhPhan && `${nd('mon.thanhPhan')} ${thanhPhan}`].filter(Boolean).join('. '))}>{nd('mon.nghe')}</button>}
      {thanhPhan && <div className="detail-ingr"><Chu k="mon.thanhPhan" as="b" /> <span {...ndDau('mon.thongTin')}>{thanhPhan}</span></div>}
      {!coNhan && congDung && oKhongThuoc}
      {congDung && <div className="detail-ingr"><Chu k="mon.congDung" as="b" /> <span {...ndDau('mon.thongTin')}>{congDung}</span></div>}
      {gt && <div className="mon-gt" {...ndDau('mon.thongTin')}>{gt}</div>}{/* v42 KH-HD-42: giới thiệu dài từ POS (🔒), giữ xuống dòng */}
      {them && (
        <>
          {dsCo && (
            <>
              <Chu k="mon.co.t" as="div" className="opt-title" />
              <div className="size-row" role="radiogroup" aria-label={nd('mon.co.t')}>
                {dsCo.map((c, i) => <OCo key={c.ma} c={c} uu={i === 0 ? uuKhach : uuDaiChoKhach(c, hangToi)} gia={giaMotLy(mon, hangToi, i === 0 ? '' : c.ma, dangGv)} hangToi={dangGv && !uuKhach ? null : hangToi}
                  pt={uuKhach ? uuKhach.pt : dangGv ? ptGv : null} on={i === 0 ? !cCo : cCo === c} chon={() => datMaCo(i === 0 ? '' : c.ma)} />)}
              </div>
            </>
          )}
          {tops.length > 0 && (
            <>
              <div className="top-head">
                <div><b {...ndDau('mon.top.t')}>{nd('mon.top.t')}</b><small {...ndDau('mon.top.s')}>{nd('mon.top.s')}</small></div>
                {phanTop > 0 && <span {...ndDau('mon.top.tong')}>{nd('mon.top.tong', { so: phanTop, gia: dinhDangGia(giaTopMotLy) })}</span>}
              </div>
              <div className="tgrid pick">
                {tops.map((t) => {
                  const q = chon[t.ma] || 0, hetTop = t.con_hang === false;
                  return (
                    <div key={t.ma} className={`tcard${q ? ' on' : ''}${hetTop ? ' dis' : ''}`} role="button" aria-disabled={hetTop} aria-pressed={q > 0} onClick={q || hetTop ? undefined : () => doiPhan(t.ma, 1)}>
                      {q ? <span className="tq">×{q}</span> : !hetTop && <span className="ck"><Ico ten="plus" s={11} /></span>}
                      <AnhMon mon={{ ma: t.ma, ten: t.ten, nhom: 'topping', anh: t.anh }} s={40} lop="timg" />
                      <b {...ndDau('menu.mon')}>{t.ten}</b>
                      {q ? (
                        <div className="tstep" onClick={(e) => e.stopPropagation()}>
                          <button type="button" aria-label={nd('khung.bot')} onClick={() => doiPhan(t.ma, q - 1)}>−</button>
                          <em {...ndDau('menu.mon')}>{dinhDangGia(giaTop(t) * q)}</em>
                          <button type="button" aria-label={nd('khung.them')} disabled={q >= toiDa} onClick={() => doiPhan(t.ma, q + 1)}>+</button>
                        </div>
                      ) : hetTop ? <span {...ndDau('mon.top.het')}>{nd('mon.top.het')}</span> : <span {...ndDau('mon.top.gia')}>{nd('mon.top.gia', { gia: dinhDangGia(giaTop(t)) })}</span>}
                    </div>
                  );
                })}
              </div>
            </>
          )}
          <Chu k="mon.ghiChu" as="div" className="opt-title" />
          {nhanh.length > 0 && (
            <div className="pf-chips gcn">
              {nhanh.map((c) => <button type="button" key={c} className={ghiChuNhanhCo(ghiChu, c) ? 'on' : ''} aria-pressed={ghiChuNhanhCo(ghiChu, c)} onClick={() => datGhiChu(doiGhiChuNhanh(ghiChu, c))} {...ndDau('menu.mon')}>{c}</button>)}
            </div>
          )}
          <input className="note-in" placeholder={nd('mon.ghiChuGoiY')} aria-label={nd('mon.ghiChu')} {...ndDau('mon.ghiChuGoiY')} maxLength={GHI_CHU_TOI_DA} value={ghiChu} onChange={(e) => datGhiChu(e.target.value)} />
          <div className="detail-qty-row">
            <Chu k="mon.soLuong" as="div" className="sl-chu" />
            <div className="qty-ctrl">
              <button type="button" aria-label={nd('khung.bot')} onClick={() => datSo(Math.max(1, so - 1))}>−</button><span>{so}</span><button type="button" aria-label={nd('khung.them')} onClick={() => datSo(Math.min(99, so + 1))}>+</button>
            </div>
          </div>
          <button type="button" className={`detail-addcart${het ? ' btn-disabled' : ''}`} aria-disabled={het} onClick={het ? undefined : () => them(mon, so, ghiChu, dsChon, co)}>
            <span {...ndDau(het ? 'mon.nutHet' : 'mon.nutThem')}>{nd(het ? 'mon.nutHet' : 'mon.nutThem')}</span><span>{giaNut !== null ? `${dinhDangGia(giaNut)} →` : '→'}</span>
          </button>
        </>
      )}
      {xemAnh && anhTo && <XemAnhMon key={mon.ma} anh={anhTo} ten={mon.ten} dong={() => datXemAnh(false)} />}
      {xemVideo && maVideo && (
        <LopPhuVideo key={mon.ma} ma={maVideo} lap ten={nd('video.gioiThieu', { ten: mon.ten })} tieuDe={mon.ten} khoaTieuDe="menu.mon" nut="video.datMon" dong={() => datXemVideo(false)}
          phu={giaVideo !== null && <span {...ndDau('video.gia')}>{dinhDangGia(giaVideo)}</span>} />
      )}
    </Man>
  );
}

/**
 * Một ô cỡ ly (demo renderDetail .size-opt): tên cỡ POS + giá cỡ đó cho khách (`gia` = giaMotLy). Cỡ có ưu đãi (`uu`: Thường v54, cỡ khác v56 `co[].uu_dai`) → giá ưu đãi (kiểu p.flash của demo);
 * `gia` null (cỡ khác trong Giờ vàng / đợt mà POS không có số đúng cho khách) → chỉ tên cỡ + "-{pt}%" của POS (không tự nhân); giá hạng khác giá cỡ → `.m` giá + tên hạng
 * + "Giá thường …" (.r); còn lại `.m` giá. Mọi số TRA bảng POS.
 */
function OCo({ c, uu, gia, hangToi, pt, on, chon }) {
  const coHang = !uu && gia !== null && !!hangToi && gia !== c.gia;
  return (
    <div className={`size-opt${on ? ' on' : ''}`} role="radio" aria-checked={on} tabIndex={0} onClick={chon} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') chon(); }}>
      <b {...ndDau('mon.co')}>{c.ten}</b>
      {uu ? <span {...ndDau('mon.dot')}>{dinhDangGia(uu.gia)}</span>
        : gia === null ? pt && <span {...ndDau('mon.dot.nhan')}>{nd('mon.dot.nhan', { pt })}</span>
          : coHang ? (
            <>
              <span className="m" {...ndDau('mon.co')}>{dinhDangGia(gia)} <small style={{ fontWeight: 600 }}>{hangToi.ten}</small></span>
              <span className="r" {...ndDau('mon.co.giaThuong')}>{nd('mon.co.giaThuong', { gia: dinhDangGia(c.gia) })}</span>
            </>
          ) : <span className="m" {...ndDau('mon.co')}>{dinhDangGia(gia)}</span>}
    </div>
  );
}
