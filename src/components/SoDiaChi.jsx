// Sổ địa chỉ ở Tài khoản › Thông tin cá nhân › Giao hàng (KH-SO-DIA-CHI — hợp đồng v48). Sổ nằm ở POS; tệp này chỉ giữ trạng thái màn và vẽ.
// Danh sách (tối đa 5, mặc định đứng đầu) → Sửa / Xoá / Đặt làm mặc định; "+ Thêm địa chỉ" mở bảng nhập: Tên (chạm Nhà / Cơ quan / Khác hoặc gõ) →
// vị trí (khoá, không hiện mã) → chữ → Phường (chỉ khi KHÔNG có vị trí) → Ghi chú cho shipper → ô tích mặc định. Quy tắc thuần ở soDiaChi.js.
// Ghi chú máy đang giữ tạm (`kh_ghi_chu_giao`, KH-GIAO-TK-3) gửi lên địa chỉ mặc định MỘT lần rồi bỏ bản trên máy (chuyenGhiChuMay).
import { useEffect, useRef, useState } from 'react';
import { suaDiaChi, themDiaChi, xoaDiaChi } from '../api.js';
import { docGhiChuGiao, luuGhiChuGiao } from '../giaoHang.js';
import { dinhVi, duongBanDo, DUONG_TOI_DA } from '../diaChiGiao.js';
import { chuDong, diaChiMacDinh, docKetQuaSo, docSo, GHI_CHU_SO_TOI_DA, kiemDiaChi, oSuaTuSo, SO_DIA_CHI_TOI_DA, tachMaDuong, TEN_DIA_CHI_TOI_DA, thanDiaChi, thanSuaDiaChi } from '../soDiaChi.js';
import { layViTriGiao } from '../viTri.js';
import { nd, ndDau, ndDs, ndHien } from '../noiDung/nd.js';
import Chu from './Chu.jsx';
import { Ico } from './BieuTuong.jsx';
import { HoiViTri, NgamGps, OPhuong } from './KhoiGiao.jsx';

let daChuyen = false; // một lần mỗi lần mở App (POS ghi rồi thì bản máy đã bỏ — lần sau không còn gì để gửi)
/**
 * Ghi chú cho shipper khách đã lưu trên máy (trước khi có sổ) → gửi MỘT lần lên địa chỉ mặc định (hợp đồng v48), rồi bỏ bản trên máy.
 * Mặc định đã có ghi chú ở POS → POS thắng, bỏ bản máy. Sổ trống → giữ bản máy (điền sẵn khi khách thêm địa chỉ đầu). `doi(phần khách)` gộp sổ mới
 * (kèm `sdt` của khách đó — kho chung bỏ qua nếu máy đã sang khách khác, duLieuKhach.gopToi).
 */
export function chuyenGhiChuMay(khach, doi) {
  const gc = docGhiChuGiao(), md = diaChiMacDinh(docSo(khach));
  if (daChuyen || !gc || !md) return;
  daChuyen = true;
  if (md.ghiChu) { luuGhiChuGiao(''); return; }
  suaDiaChi(md.id, { ghi_chu: gc }).then((r) => { const k = docKetQuaSo(r); luuGhiChuGiao(''); if (k) doi({ ...k, sdt: khach.sdt }); }, () => { daChuyen = false; });
}

const RONG = { ten: '', duong: '', phuong: null, dv: null, ghiChu: '', macDinh: false };

function BangNhap({ dau, laMoi, dang, loi, luu, huy }) {
  const [o, datO] = useState(dau);
  const [vt, datVt] = useState(''); // '' | 'dang' | 'TU_CHOI' | 'LOI'
  const [kiem, datKiem] = useState('');
  const dat = (x) => { datO((y) => ({ ...y, ...x })); datKiem(''); };
  const coGps = ndHien('hien.gh.gps');
  // KH-SUA-THU-1 C2: SỬA một địa chỉ có sẵn mà bấm lấy vị trí → hỏi một lần "Bạn đang ở chỗ khác "<tên>"?" (cùng câu hỏi với Thanh toán) — không âm thầm ghép
  // vị trí chỗ đang đứng với chữ cũ của địa chỉ. [Đúng] → xoá số nhà, đường, Phường, ghi chú rồi lấy vị trí; [Không, tôi đang ở đó] → lấy vị trí, giữ chữ. Thêm mới → không hỏi.
  const [hoi, datHoi] = useState(false);
  const daHoi = useRef(laMoi);
  const layViTri = () => {
    if (vt === 'dang') return;
    if (!daHoi.current) { datHoi(true); return; }
    layViTriThat();
  };
  const traLoi = (khac) => () => { daHoi.current = true; datHoi(false); if (khac) dat({ duong: '', phuong: null, phuongChu: '', ghiChu: '', dv: null, boPhuong: true }); layViTriThat(); }; // boPhuong: Lưu gửi phuong null (POS bỏ phường cũ); dv null: không lấy được vị trí mới thì Lưu gửi ma_vi_tri null (không giữ mã cũ — soát vòng 3)
  const layViTriThat = () => {
    datVt('dang');
    layViTriGiao().then((v) => { if (v.loi) datVt(v.loi === 'TU_CHOI' ? 'TU_CHOI' : 'LOI'); else { datVt(''); dat({ dv: dinhVi(v) }); } });
  };
  const goDuong = (v) => { const t = tachMaDuong(v); dat(t.ma ? { duong: t.duong, dv: { ma: t.ma, gps: null } } : { duong: v }); }; // dán mã vị trí vào ô → thành vị trí (KH-GIAO-TK-1)
  const bam = () => {
    const ma = o.dv && o.dv.ma, l = kiemDiaChi({ ten: o.ten, duong: o.duong, ma });
    if (l) { datKiem(l); return; }
    luu(thanDiaChi({ ten: o.ten, duong: o.duong, phuong: o.phuong, ma, ghiChu: o.ghiChu, macDinh: o.macDinh }), { boPhuong: !!o.boPhuong });
  };
  const goiY = ndDs('hs.so.tenGoiY').map((x) => x.ten).filter(Boolean);
  const banDo = o.dv && o.dv.gps ? duongBanDo(o.dv.gps) : '';
  const kBao = vt === 'TU_CHOI' ? 'gh.viTri.tuChoi' : vt === 'LOI' ? 'gh.viTri.loi' : '';
  return (
    <div className="so-bang">
      <div className="pf-row">
        <Chu k="hs.so.ten" as="label" htmlFor="so-ten" className="gh-bat" />
        <div className="gh-chip-hang so-ten-goi-y" {...ndDau('hs.so.tenGoiY')}>
          {goiY.map((t) => <button type="button" key={t} className={`gh-chip${o.ten === t ? ' on' : ''}`} aria-pressed={o.ten === t} onClick={() => dat({ ten: t })}>{t}</button>)}
        </div>
        <input id="so-ten" className={`so-ten${kiem === 'ten' ? ' gh-o-loi' : ''}`} maxLength={TEN_DIA_CHI_TOI_DA} placeholder={nd('hs.so.ten.goiY')} {...ndDau('hs.so.ten.goiY')} value={o.ten} onChange={(e) => dat({ ten: e.target.value })} />
        {kiem === 'ten' && <Chu k="hs.so.loi.ten" as="small" className="gh-chu-loi" />}
      </div>
      {o.dv ? (
        <div className="gh-da-wrap">
          <div className="gh-da"><Ico ten="check" s={16} /><Chu k="gh.da" /><Chu k="gh.boViTri" as="button" type="button" className="gh-bo-vi-tri" onClick={() => dat({ dv: null })} /></div>
          {(banDo || coGps) && (
            <div className="gh-da-nut">
              {banDo && <a className="gh-ghim gh-ban-do" href={banDo} target="_blank" rel="noopener" {...ndDau('gh.banDo')}><Ico ten="pin" s={16} />{nd('gh.banDo')}</a>}
              {coGps && <Chu k="hs.dc.layLai" as="button" type="button" className="gh-bo-vi-tri hs-lay-lai" onClick={layViTri} />}
            </div>
          )}
        </div>
      ) : coGps && (
        <button type="button" className="gh-gps" aria-disabled={vt === 'dang'} onClick={layViTri}>
          {vt === 'dang' ? <span className="cho-xoay" aria-hidden="true" /> : <NgamGps />}<Chu k={vt === 'dang' ? 'gh.gps.dang' : 'gh.gps'} />
        </button>
      )}
      {hoi && <HoiViTri d={dau} dong={() => datHoi(false)} nut={[['hs.so.viTri.khac', {}, traLoi(true)], ['hs.so.viTri.day', { ten: dau.ten }, traLoi(false)]]} />}
      {kBao && <div className="gh-bao gh-bao-vi-tri" role="alert"><Ico ten="warning" s={16} /><span {...ndDau(kBao)}>{nd(kBao)}</span></div>}
      <div className="pf-row">
        <Chu k="hs.dc.nhan" as="label" htmlFor="so-duong" />
        <input id="so-duong" className={`gh-dia-chi${kiem === 'duong' ? ' gh-o-loi' : ''}`} autoComplete="address-line1" maxLength={DUONG_TOI_DA} placeholder={nd('gh.diaChi.goiY')} {...ndDau('gh.diaChi.goiY')} value={o.duong} onChange={(e) => goDuong(e.target.value)} />
        {kiem === 'duong' && <Chu k="hs.so.loi.duong" as="small" className="gh-chu-loi" />}
        {!o.dv && <Chu k="hs.dc.ma" as="small" />}
      </div>
      {!o.dv && <div className="pf-row"><Chu k="gh.phuong" as="label" /><OPhuong gt={o.phuong} chon={(p) => dat(p ? { phuong: p, boPhuong: false } : { phuong: null })} /></div>}
      <div className="pf-row">
        <Chu k="gh.ghiChu" as="label" htmlFor="so-ghi-chu" />
        <input id="so-ghi-chu" className="gh-ghi-chu" maxLength={GHI_CHU_SO_TOI_DA} placeholder={nd('hs.dc.ghiChu.goiY')} {...ndDau('hs.dc.ghiChu.goiY')} value={o.ghiChu} onChange={(e) => dat({ ghiChu: e.target.value })} />
      </div>
      {(laMoi || !dau.macDinh) && (
        <label className="dy-o so-mac-dinh"><input type="checkbox" checked={o.macDinh} onChange={(e) => dat({ macDinh: e.target.checked })} /><span {...ndDau('hs.so.moiMacDinh')}>{nd('hs.so.moiMacDinh')}</span></label>
      )}
      {loi && <div className="nt-state" role="alert"><Ico ten="warning" s={16} /><div {...ndDau('hs.loi')}>{loi}</div></div>}
      <div className="hq-btns">
        <button type="button" className="hq-b" disabled={dang} onClick={bam} {...ndDau('hs.dc.nut')}>{nd('hs.dc.nut')}</button>
        <Chu k="hs.so.huy" as="button" type="button" className="gh-sua so-huy" onClick={huy} />
      </div>
    </div>
  );
}

/** Thẻ Giao hàng có sổ. `ho` = khách GET /toi (có dia_chi_ds); `doi(phần khách)` = gộp vào kho /toi. */
export default function SoDiaChi({ ho, doi }) {
  const ds = docSo(ho);
  const [mo, datMo] = useState(null);   // null | 'moi' | id đang sửa
  const [hoiXoa, datHoiXoa] = useState(null);
  const [tt, datTt] = useState({ dang: false, loi: '', bao: '' }); // bao = khoá câu báo xong
  const doiKh = (k) => doi({ ...k, sdt: ho.sdt }); // kèm sdt: trả lời về muộn sau khi máy đổi khách thì kho chung bỏ qua
  useEffect(() => { chuyenGhiChuMay(ho, doi); }, []);
  const ghi = (hua, sau) => {
    datTt({ dang: true, loi: '', bao: '' });
    return hua.then((r) => {
      const k = docKetQuaSo(r);
      if (!k) { datTt({ dang: false, loi: nd('loi.chung'), bao: '' }); return false; }
      doiKh(k); datMo(null); datHoiXoa(null); datTt({ dang: false, loi: '', bao: sau }); return true;
    }, (e) => { if (e && e.code === 'DIA_CHI_KHONG_CO') doi({}); datTt({ dang: false, loi: e.message, bao: '' }); return false; }); // địa chỉ đã xoá ở quầy / máy khác → lấy lại sổ
  };
  const dangSua = mo === 'moi' || ds.some((d) => d.id === mo); // id đang sửa đã biến khỏi sổ (xoá ở quầy, lấy lại sổ) → coi như đóng bảng
  const day = ds.length >= SO_DIA_CHI_TOI_DA;
  // Sửa: chỉ gửi khoá ĐÃ đổi (PUT sửa từng phần) — quy tắc ở soDiaChi.thanSuaDiaChi (bài thử nạp thẳng).
  const luuSua = (d) => (than, tuy) => {
    const doiKhoa = thanSuaDiaChi(d, than, tuy);
    if (!Object.keys(doiKhoa).length) { datMo(null); return; }
    ghi(suaDiaChi(d.id, doiKhoa), 'hs.dc.daLuu');
  };
  return (
    <div className="card pf-card gh-khoi so-dc">
      <Chu k="hs.dc.t" as="div" className="tt" />
      {!ds.length && mo !== 'moi' && <Chu k="hs.so.trong" as="p" className="so-trong" />}
      {ds.map((d) => (
        <div className="so-dong" key={d.id}>
          {mo === d.id ? (
            <BangNhap dau={oSuaTuSo(d)} laMoi={false} dang={tt.dang} loi={tt.loi} luu={luuSua(d)} huy={() => { datMo(null); datTt({ dang: false, loi: '', bao: '' }); }} />
          ) : (
            <>
              <div className="so-dau">
                <b {...ndDau('hs.khach')}>{d.ten}</b>
                {d.macDinh && <Chu k="hs.so.macDinh" className="so-nhan" />}
              </div>
              {chuDong(d) && <div className="so-chu" {...ndDau('hs.khach')}>{chuDong(d)}</div>}
              {d.ma && <div className="gh-da so-vi-tri"><Ico ten="check" s={14} /><Chu k="gh.da" /></div>}
              {d.ghiChu && <div className="so-ghi-chu" {...ndDau('hs.khach')}>{d.ghiChu}</div>}
              {hoiXoa === d.id ? (
                <div className="so-hoi">
                  <span {...ndDau('hs.so.boHoi')}>{nd('hs.so.boHoi', { ten: d.ten })}</span>
                  <Chu k="hs.so.boCo" as="button" type="button" className="gh-sua so-xoa-co" disabled={tt.dang} onClick={() => ghi(xoaDiaChi(d.id), 'hs.so.daXoa')} />
                  <Chu k="hs.so.huy" as="button" type="button" className="gh-sua" onClick={() => datHoiXoa(null)} />
                </div>
              ) : !dangSua && (
                <div className="so-nut">
                  <Chu k="hs.so.sua" as="button" type="button" className="gh-sua" onClick={() => { datMo(d.id); datHoiXoa(null); datTt({ dang: false, loi: '', bao: '' }); }} />
                  <Chu k="hs.so.bo" as="button" type="button" className="gh-sua" onClick={() => datHoiXoa(d.id)} />
                  {!d.macDinh && <Chu k="hs.so.datMacDinh" as="button" type="button" className="gh-sua" disabled={tt.dang} onClick={() => ghi(suaDiaChi(d.id, { mac_dinh: true }), 'hs.dc.daLuu')} />}
                </div>
              )}
            </>
          )}
        </div>
      ))}
      {mo === 'moi' && (
        <div className="so-dong">
          <BangNhap dau={{ ...RONG, ghiChu: ds.length ? '' : docGhiChuGiao(), macDinh: !ds.length }} laMoi dang={tt.dang} loi={tt.loi}
            luu={(than) => ghi(themDiaChi(than), 'hs.dc.daLuu').then((xong) => { if (xong && !ds.length) luuGhiChuGiao(''); })} huy={() => { datMo(null); datTt({ dang: false, loi: '', bao: '' }); }} />
        </div>
      )}
      {!dangSua && tt.loi && <div className="nt-state" role="alert"><Ico ten="warning" s={16} /><div {...ndDau('hs.loi')}>{tt.loi}</div></div>}
      {!dangSua && (day ? <Chu k="hs.so.day" as="p" className="so-trong" /> : (
        <button type="button" className="ghost-btn so-them" onClick={() => { datMo('moi'); datHoiXoa(null); datTt({ dang: false, loi: '', bao: '' }); }} {...ndDau('hs.so.them')}>{nd('hs.so.them')}</button>
      ))}
      <Chu k="hs.so.goiY" as="small" className="so-goi-y" />
      {tt.bao && <div className="save-ok" role="status"><Ico ten="check" s={14} /> <span {...ndDau(tt.bao)}>{nd(tt.bao)}</span></div>}
    </div>
  );
}
