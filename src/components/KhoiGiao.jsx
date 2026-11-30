// Giao tận nơi (KH-MUA-2, hợp đồng v23 — thiết kế chủ quán duyệt 30.11, ảnh viec/KH-MUA-2/anh/d_g1b · d_g2 · d_td).
// dungGiao(): trạng thái khối "Giao đến" ở Thanh toán (ô nhập, báo phí, mã đã xác nhận, lỗi giao). Quy tắc ở giaoHang.js; gọi POS qua api.js.
// KhoiGiao: vẽ khối. TheGiao: thẻ giao ở Theo dõi đơn (trạng thái Ahamove, tài xế, nút Gọi tài xế — KHÔNG bản đồ).
import { useEffect, useRef, useState } from 'react';
import { baoPhiGiao } from '../api.js';
import { bayGio } from '../bayGio.js';
import { dinhDangGia } from '../dinhDang.js';
import { buocGiao, conHan, dinhDangKm, docBaoPhi, dsDiaChiDaGiao, duocTra, ghepGhiChu, gioPhut, kiemNguoiNhan, viecLoiGiao } from '../giaoHang.js';
import { nd, ndDau, ndHien } from '../noiDung/nd.js';
import Chu from './Chu.jsx';
import { Ico } from './BieuTuong.jsx';

// Cài đặt giao (GET /giao/cai-dat) lần gần nhất Thanh toán đọc — Theo dõi đơn dùng lại câu chu_khong_hoan cho đơn giao_loi (không có thì bỏ).
let caiDatNho = null;
export const nhoCaiDat = (c) => { caiDatNho = c; };
// "Tạo mã mới" của một đơn GIAO (Theo dõi đơn → Thanh toán): Thanh toán mở sẵn "Giao tận nơi" (chỉ một lần — đọc là xoá).
let moGiaoSau = false;
export const henMoGiao = () => { moGiaoSau = true; };
export const layHenMoGiao = () => { const x = moGiaoSau; moGiaoSau = false; return x; };

const RONG = { diaChi: '', chiTiet: '', ten: '', sdt: '', ghiChu: '' };
const DOI_BO_PHI = ['diaChi', 'ten', 'sdt']; // đổi địa chỉ / người nhận → bỏ báo phí (B3)

/** Trạng thái khối giao. `kh` = khách của GET /toi (điền sẵn địa chỉ hồ sơ, tên, SĐT — một lần); `veCaiDat(e)` = NGOAI_GIO_GIAO → màn về bước chọn cách nhận. */
export function dungGiao(kh, { veCaiDat = () => {} } = {}) {
  const [o, datO] = useState(RONG);
  const [bp, datBp] = useState(null);         // báo phí POS đang giữ (docBaoPhi)
  const [xacNhan, datXacNhan] = useState(null); // ma_bao_phi khách đã bấm "Đúng địa chỉ này"
  const [dang, datDang] = useState(false);
  const [loi, datLoi] = useState(null);       // { chu, viec }
  const [hetHan, datHetHan] = useState(false);
  const [choDen, datChoDen] = useState(0);     // QUA_NHIEU_LAN: mốc đồng hồ máy được bấm lại
  const [, ve] = useState(0);
  const luot = useRef(0); // trả lời bao-phi đến muộn (khách đã sửa ô / bấm lại) → bỏ
  const daDien = useRef(false);
  useEffect(() => {
    if (!kh || daDien.current) return;
    daDien.current = true;
    datO((x) => ({ ...x, diaChi: x.diaChi || String(kh.dia_chi || ''), ten: x.ten || String(kh.ten || ''), sdt: x.sdt || String(kh.sdt || '') }));
  }, [kh]);
  const boBaoPhi = () => { luot.current++; datBp(null); datXacNhan(null); datDang(false); };
  const kiemHan = () => { if (bp && !conHan(bp, bayGio())) { boBaoPhi(); datHetHan(true); return false; } return true; };
  // Đồng hồ: hết hạn báo phí (đếm theo giờ POS) + đếm ngược chờ lượt.
  useEffect(() => {
    if (!bp && !choDen) return undefined;
    const id = setInterval(() => { kiemHan(); ve((x) => x + 1); }, 1000);
    return () => clearInterval(id);
  }, [bp, choDen]);
  const dat = (k, v) => { datO((x) => ({ ...x, [k]: v })); if (DOI_BO_PHI.includes(k)) boBaoPhi(); if (loi && loi.viec !== 'quay') datLoi(null); datHetHan(false); };
  const chonDiaChi = (x) => { datO((y) => ({ ...y, diaChi: x.dia_chi, chiTiet: x.chi_tiet || y.chiTiet })); boBaoPhi(); datLoi(null); datHetHan(false); };
  const nhanLoi = (e) => {
    const viec = viecLoiGiao(e && e.code);
    if (!viec) return false;
    if (viec === 'caiDat') { boBaoPhi(); veCaiDat(e); return true; } // MỘT đường cho mọi cửa (bao-phi, bao-gia, don)
    if (viec === 'boBaoPhi' || viec === 'tinhLai' || viec === 'diaChi' || viec === 'quay') boBaoPhi();
    if (viec === 'cho') datChoDen(Date.now() + (Number(e.duLieu && e.duLieu.thu_lai_sau_giay) || 60) * 1000);
    datLoi({ chu: e.message, viec });
    return true;
  };
  const tinhPhi = () => {
    const dc = o.diaChi.trim();
    if (dang || choDen > Date.now()) return;
    if (dc.length < 5 || dc.length > 200) { datLoi({ chu: nd('gh.diaChi.ngan'), viec: 'diaChi' }); return; }
    const lan = ++luot.current;
    datDang(true); datLoi(null); datHetHan(false); datBp(null); datXacNhan(null);
    baoPhiGiao({ dia_chi: dc }).then((r) => {
      if (lan !== luot.current) return;
      datDang(false);
      const b = docBaoPhi(r);
      if (b) datBp(b); else datLoi({ chu: nd('loi.chung'), viec: 'tinhLai' });
    }, (e) => { if (lan !== luot.current) return; datDang(false); if (!nhanLoi(e)) datLoi({ chu: e.message, viec: 'tinhLai' }); });
  };
  const nguoi = kiemNguoiNhan(o.ten, o.sdt);
  const gc = ghepGhiChu(o.chiTiet, o.ghiChu);
  // Thân giao gửi báo giá / đặt đơn: CHỈ khi báo phí còn hạn + đã xác nhận đúng mã + người nhận hợp lệ. Không có số phí.
  const than = duocTra(bp, xacNhan, bayGio()) && !nguoi.loi ? { ma_bao_phi: bp.ma, ten: nguoi.ten, sdt: nguoi.sdt, ...(gc ? { ghi_chu: gc } : {}) } : null;
  const conCho = choDen > Date.now() ? Math.ceil((choDen - Date.now()) / 1000) : 0;
  return {
    o, dat, chonDiaChi, bp, xacNhan, dang, loi, hetHan, conCho, nguoi, than, tinhPhi, nhanLoi, kiemHan,
    xacNhanDung: () => bp && datXacNhan(bp.ma), sua: () => { boBaoPhi(); datLoi(null); },
    boBaoPhi: () => { boBaoPhi(); datLoi(null); },
  };
}

/** Khối "Giao đến" (ảnh d_g1b / d_g2). `veQuay` = chuyển sang Nhận tại quầy (lỗi mời tại quầy). */
export default function KhoiGiao({ g, veQuay }) {
  const ds = ndHien('hien.gh.chip') ? dsDiaChiDaGiao() : [];
  const { o, bp, loi, nguoi } = g;
  const pos = ndDau('gh.pos');
  const chuaXacNhan = bp && bp.canXacNhan && g.xacNhan !== bp.ma;
  const oLoi = (k) => (loi && ((loi.viec === 'diaChi' && k === 'diaChi') || (loi.viec === 'nguoiNhan' && (k === 'ten' || k === 'sdt')))) || (bp && g.xacNhan === bp.ma && nguoi.loi === k);
  const o_ = (k, lop, them = {}) => <input className={`${lop}${oLoi(k) ? ' gh-o-loi' : ''}`} value={o[k]} onChange={(e) => g.dat(k, e.target.value)} {...them} />;
  const [kTinh, bTinh] = g.conCho ? ['gh.choGiay', { giay: g.conCho }] : g.dang ? ['gh.dangTinh'] : loi && loi.viec === 'tinhLai' ? ['gh.tinhLai'] : ['gh.tinh'];
  return (
    <>
      <div className="sec-head"><Chu k="gh.tieuDe" as="h2" /></div>
      <div className="card pf-card gh-khoi">
        <div className="pf-row">
          <Chu k="gh.diaChi" as="label" />
          {o_('diaChi', 'gh-dia-chi', { maxLength: 200, autoComplete: 'street-address' })}
          <Chu k="gh.diaChi.goiY" as="small" />
        </div>
        {ds.length > 0 && <div className="gh-chip-hang">{ds.map((x) => <button type="button" className="gh-chip" key={x.dia_chi} onClick={() => g.chonDiaChi(x)}><Ico ten="pin" s={14} />{x.dia_chi}</button>)}</div>}
        {chuaXacNhan && (bp.diaChiAhamove ? (
          <div className="gh-hieu">
            <Chu k="gh.hieu" as="small" />
            <b {...pos}>{bp.diaChiAhamove}</b>
            <div className="gh-hieu-nut">
              <button type="button" className="gh-dung" onClick={g.xacNhanDung}><Ico ten="check" s={14} /><Chu k="gh.dung" /></button>
              <Chu k="gh.sua" as="button" type="button" className="gh-sua" onClick={g.sua} />
            </div>
          </div>
        ) : <Chu k="gh.chuaNhan" as="div" className="gh-hieu gh-chua" role="alert" />)}
        <div className="pf-row"><Chu k="gh.chiTiet" as="label" />{o_('chiTiet', 'gh-chi-tiet', { maxLength: 120 })}</div>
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
            <div><span {...ndDau('tt.thongBao')}>{loi.chu}</span>{loi.viec === 'quay' && <Chu k="gh.veQuay" as="button" type="button" className="gh-ve-quay" onClick={veQuay} />}</div>
          </div>
        )}
        {g.hetHan && <Chu k="gh.hetHan" as="div" className="nt-state gh-loi" role="alert" />}
        {bp && !(bp.canXacNhan && !bp.diaChiAhamove) ? ( // Ahamove không nhận ra địa chỉ → không hiện phí của địa chỉ đó
          <div className="gh-phi">
            <div>
              <b {...ndDau('gh.phi')}>{nd('gh.phi', { phi: dinhDangGia(bp.phi) })}</b>
              <small {...ndDau('gh.phi.phu')}>{nd('gh.phi.phu', { km: dinhDangKm(bp.km), gio: gioPhut(bp.hetHan) })}</small>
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
