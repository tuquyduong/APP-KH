import { useEffect, useRef, useState } from 'react';
import { xinMa, xacMinh, luuToken, xoaToken, datTokenTam, dangNhapMatKhau, datMatKhau, layToi, layVoucher, dangCheDoSua } from '../api.js';
import { cheSdt, chiaLoiChao } from '../dinhDang.js';
import { buocSauXinMa, buocSauLoiXacMinh, duDieuKienHoanTat, truongThem, docMaGioiThieu, xoaMaGioiThieu, voucherMoiNhat, datDichSau, sdtMay, xoaSdtMay, kiemMatKhau, buocSauMa, soMatKhau } from '../luongDangNhap.js';
import { tenNhoTrenMay } from '../duLieuKhach.js';
import { XUNG_HO, DIA_CHI_TOI_DA, GIAY_CHO_GUI_LAI, loiMa, tenXungHo } from '../noiDung/dangNhap.js';
import { nd, ndPhan, ndAnh, ndDau, ndHien } from '../noiDung/nd.js';
import Chu from '../components/Chu.jsx';
import Man from '../components/Man.jsx';
import ChaoMungVoucher from '../components/ChaoMung.jsx';
import { Ico } from '../components/BieuTuong.jsx';
import { bam } from '../components/bam.js';
import { dungGiuBack } from '../components/PinBatBuoc.jsx';

/** Ô mật khẩu + nút "Hiện" / "Ẩn" (KH-MK-1). `ac` = loại tự điền: current-password (đăng nhập) · new-password (tạo / đổi) — iPhone / Android tự điền, Face ID.
 *  `sang` = id ô kế: Enter chuyển xuống ô đó thay vì gửi form (KH-GD-1 4a); `roi` / `vao` = ô mất / lấy lại tiêu điểm (chuyển sang nút "Hiện" của chính ô không tính là rời; chạm "Hiện" không đoạt tiêu điểm của ô — iOS Safari không đưa tiêu điểm vào nút khi chạm nên `relatedTarget` rỗng). */
export function OMatKhau({ id, ac, value, doi, goiY, sang, roi, vao }) {
  const [hien, datHien] = useState(false);
  const enter = sang ? (e) => { if (e.key === 'Enter') { e.preventDefault(); const o = document.getElementById(sang); if (o) o.focus(); } } : undefined;
  const rac = roi && ((e) => { if (!e.currentTarget.contains(e.relatedTarget)) roi(); }); // tiêu điểm RA KHỎI cả ô (kể cả nút "Hiện") mới tính là rời
  return (
    <div className="mk-o" onBlur={rac}>
      <input id={id} name={ac} type={hien ? 'text' : 'password'} autoComplete={ac} autoCapitalize="none" spellCheck={false} placeholder={goiY} value={value} onChange={(e) => doi(e.target.value)} onKeyDown={enter} onFocus={vao} />
      <button type="button" className="mk-hien" onMouseDown={(e) => e.preventDefault()} onClick={() => datHien(!hien)} {...ndDau(hien ? 'dn.mk.an' : 'dn.mk.hien')}>{nd(hien ? 'dn.mk.an' : 'dn.mk.hien')}</button>
    </div>
  );
}
/** Ô "Nhập lại mật khẩu" + dòng báo (KH-GD-1 4a, dùng ở Tạo mật khẩu và Đổi mật khẩu): lệch → chữ đỏ + cảnh báo, khớp → chữ xanh + ✓. KHÔNG gửi đi đâu — chỉ so với ô mật khẩu. */
export function NhapLaiMatKhau({ id, mk, lai, doi }) {
  const [roi, datRoi] = useState(false);
  const tt = soMatKhau(mk, lai, roi);
  return (
    <div className="pf-row">
      <Chu k="mk.lai" as="label" htmlFor={id} />
      <OMatKhau id={id} ac="new-password" value={lai} doi={doi} roi={() => datRoi(true)} vao={() => datRoi(false)} />
      {tt === 'sai' && <div className="mk-lech" role="alert"><Ico ten="warning" s={14} /><span {...ndDau('mk.lech')}>{nd('mk.lech')}</span></div>}
      {tt === 'khop' && <div className="mk-khop" role="status"><Ico ten="check" s={14} /><span {...ndDau('mk.khop')}>{nd('mk.khop')}</span></div>}
    </div>
  );
}
/** Ô SĐT ẩn mang `autocomplete="username"` — để trình quản lý mật khẩu của máy khớp mật khẩu đã lưu với số này. */
export const OSdtAn = ({ sdt }) => <input className="mk-an" type="text" name="username" autoComplete="username" value={sdt} readOnly tabIndex={-1} aria-hidden="true" />;

/** "Chào chị Linh" khi App còn nhớ tên của ĐÚNG số máy nhớ (bản tóm tắt trên máy — xoá khi Đăng xuất); không → ''. */
function goiTen(xungHo, ten) {
  const { xung, ten: t } = chiaLoiChao('', tenXungHo(xungHo), ten);
  return [xung, t].filter(Boolean).join(' ');
}
function tenMay(sdt) {
  const ban = tenNhoTrenMay(sdt);
  return ban ? goiTen(ban.xung_ho, ban.ten) : '';
}

// Đăng nhập (hợp đồng v22, KH-MK-1): (1) mật khẩu — máy mới: SĐT + mật khẩu; máy đã dùng (máy nhớ số): chỉ mật khẩu. Khách mới / máy mới chưa có mật khẩu / quên
// → "Nhận mã qua Zalo": (2) mã 6 số → (3) "Thông tin của bạn" chỉ khi khách MỚI (CAN_TEN) → (4) "Tạo mật khẩu" BẮT BUỘC (không ✕, không "Để sau")
// → (5) "Chào mừng" CHỈ khi khách MỚI đã điền mã giới thiệu (KH-GT-1 bản 2): lời chào + voucher vừa nhận; nút → Ví voucher.
// Token sau mã chỉ giữ trong bộ nhớ tới khi tạo mật khẩu xong (POS trả token mới); rời màn trước đó (Back của máy…) → xoá. Demo chưa có màn này:
// dựng bằng khối của demo (pf-card, otp-in, checkout-btn, ghost-btn, nt-state).
export default function DangNhap({ khiXong, dong, coMaHoaDon }) {
  const [sdtNho, datSdtNho] = useState(sdtMay);
  const [sdt, datSdt] = useState(sdtMay);
  const [mk, datMk] = useState('');
  const [mkMoi, datMkMoi] = useState('');
  const [lai, datLai] = useState(''); // ô "Nhập lại mật khẩu" — chỉ để so, không gửi, không lưu
  const [ma, datMa] = useState('');
  const [ten, datTen] = useState('');
  const [xungHo, datXungHo] = useState('');
  const [diaChi, datDiaChi] = useState('');
  const [maGt, datMaGt] = useState(docMaGioiThieu); // KH-GT-1: điền sẵn khi mở link /moi?ma= (mã giữ trong bộ nhớ phiên)
  const [buoc, datBuoc] = useState('mk');
  const [coMk, datCoMk] = useState(false); // đã có mật khẩu mà vào bằng mã → "Đặt mật khẩu mới"
  const [taiQuay, datTaiQuay] = useState(false);
  const [hetHan, datHetHan] = useState(false);
  const [conLai, datConLai] = useState(0); // giây còn lại tới khi "Gửi lại mã" mở
  const [dang, datDang] = useState(false);
  const [loi, datLoi] = useState('');
  const [chao, datChao] = useState(null); // KH-GT-1: bước Chào mừng — { voucher } (voucher vừa nhận, hoặc null = chỉ lời chào)
  const khachTam = useRef(null), daXong = useRef(false), daGuiMa = useRef(false), tokenMoi = useRef('');

  useEffect(() => {
    if (conLai <= 0) return undefined;
    const h = setTimeout(() => datConLai((c) => c - 1), 1000);
    return () => clearTimeout(h);
  }, [conLai]);
  const khiXongMoi = useRef(khiXong); khiXongMoi.current = khiXong;
  useEffect(() => () => {
    if (!khachTam.current || daXong.current) return;
    if (tokenMoi.current) { luuToken(tokenMoi.current); khiXongMoi.current(khachTam.current); } // rời màn Chào mừng bằng thanh tab / Back: mật khẩu ĐÃ tạo ở POS → đăng nhập luôn, không mất phiên
    else xoaToken(); // rời màn khi chưa tạo mật khẩu → bỏ token tạm
  }, []);
  // Bước Tạo mật khẩu: Back của máy → về bước 1 + bỏ token tạm (A5). Xong (đăng nhập) → gỡ mục đệm trước khi App chuyển trang (Back sau đó về đúng trang trước).
  const boDem = dungGiuBack(buoc === 'tao', () => { xoaToken(); khachTam.current = null; datMkMoi(''); datLai(''); veBuoc1(); });

  async function lam(viec) {
    datDang(true); datLoi('');
    try { await viec(); } catch (e) { datLoi(e.message); } finally { datDang(false); }
  }
  const xong = (token, khach) => { boDem(); luuToken(token); daXong.current = true; khiXong(khach); };

  // POS không nói số có tồn tại hay không: MAT_KHAU_SAI → MỘT câu chung của danh mục; mã khác (429…) → nguyên lời POS.
  const vaoBangMk = () => lam(async () => {
    try { const r = await dangNhapMatKhau(sdt.trim(), mk); xong(r.token, r.khach); } catch (e) { throw e.code === 'MAT_KHAU_SAI' ? new Error(nd('loi.MAT_KHAU_SAI')) : e; }
  });

  const xinMaMoi = () => lam(async () => {
    const r = buocSauXinMa(await xinMa(sdt.trim()));
    datTaiQuay(r.taiQuay); datBuoc(r.buoc); datMa(''); datHetHan(false); datConLai(GIAY_CHO_GUI_LAI);
  });

  // Gửi mã (bước 2) hoặc gửi kèm tên (bước 3): cùng cửa xac-minh. Xong → hỏi /toi có mật khẩu chưa (lỗi → coi như chưa) → bước tạo mật khẩu.
  const xacNhan = () => lam(async () => {
    let r;
    const them = buoc === 'thongtin' ? truongThem(xungHo, diaChi, ndHien('hien.dn.gt') ? maGt : '') : undefined; // ô bị ẩn ở /admin thì mã từ link cũng không gửi ngầm
    try {
      r = await xacMinh(sdt.trim(), ma.trim(), buoc === 'thongtin' ? ten.trim() : undefined, them);
    } catch (e) {
      const kq = buocSauLoiXacMinh(e, buoc);
      datBuoc(kq.buoc); datHetHan(kq.hetHan);
      if (kq.buoc !== buoc || kq.hetHan) { datLoi(''); return; } // CAN_TEN / hết hạn: đã có chỗ báo riêng, KHÔNG xoá chữ khách đã nhập
      throw e;
    }
    daGuiMa.current = !!(them && them.ma_gioi_thieu); // khách MỚI đã điền mã → sau Tạo mật khẩu có màn Chào mừng
    xoaMaGioiThieu(); // đăng ký xong (hoặc khách cũ) — mã rời bộ nhớ; lỗi ở trên thì mã còn nguyên để gửi lại
    datTokenTam(r.token); khachTam.current = r.khach;
    if (dangCheDoSua()) { xong(r.token, r.khach); return; } // Chế độ sửa (/admin): chỉ đi tới màn kế, không đặt mật khẩu thật
    let co = false;
    try { const t = await layToi(); co = !!(t && t.khach && t.khach.co_mat_khau === true); } catch { /* mạng lỗi → coi như chưa có */ }
    datCoMk(buocSauMa(co, false) === 'datmoi'); datMkMoi(''); datBuoc('tao');
  });

  // Luật ở App trước (khỏi tốn lượt); POS vẫn quyết. PUT /mat-khau trong 10 phút sau mã không cần mật khẩu cũ → token MỚI.
  const khop = soMatKhau(mkMoi, lai) === 'khop';
  const luuMk = () => lam(async () => {
    const sai = kiemMatKhau(mkMoi, sdt);
    if (sai) throw new Error(nd(`loi.${sai}`));
    const r = await datMatKhau(mkMoi);
    if (daGuiMa.current && ndHien('hien.dn.cm')) vaoChaoMung(r.token); else xong(r.token, khachTam.current);
  });
  // Màn Chào mừng (KH-GT-1 bản 2): hiện NGAY (không chờ POS). Token mới chỉ giữ trong bộ nhớ (như token tạm) tới khi khách rời màn: bấm nút → lưu + đăng nhập; chạm tab / Back → cleanup ở trên lưu + đăng nhập; tải lại → chưa đăng nhập, không token mồ côi (khách vào lại bằng mật khẩu vừa tạo).
  // Ví voucher hỏi NỀN: về → hiện thẻ voucher mới nhất; lỗi / ví trống → chỉ lời chào + nút (không bịa, không hộp lỗi).
  const vaoChaoMung = (token) => {
    datTokenTam(token); tokenMoi.current = token;
    datChao({ voucher: null }); datBuoc('chaomung');
    layVoucher(false).then((r) => datChao({ voucher: voucherMoiNhat(r && r.data) })).catch(() => {});
  };

  const veBuoc1 = () => { datBuoc('mk'); datMa(''); datLoi(''); datHetHan(false); datConLai(0); };
  const khongPhai = () => { xoaSdtMay(); datSdtNho(''); datSdt(''); datMk(''); datLoi(''); };
  const choGuiLai = hetHan || conLai <= 0;
  const hoanTatDuoc = duDieuKienHoanTat({ ten, xungHo });
  const gui = (e) => {
    e.preventDefault();
    if (dang) return;
    if (buoc === 'mk' && sdt.trim() && mk) vaoBangMk();
    else if (buoc === 'tao' && khop) luuMk();
    else if ((buoc === 'ma' && ma.trim().length === 6) || (buoc === 'thongtin' && hoanTatDuoc && !hetHan)) xacNhan();
  };
  const tenChao = buoc === 'mk' && sdtNho ? tenMay(sdtNho) : buoc === 'chaomung' ? goiTen(xungHo, ten) : '';
  const khoaTieuDe = buoc === 'chaomung' ? 'dn.cm.t' : buoc === 'ma' ? 'dn.ma.t' : buoc === 'thongtin' ? 'dn.tt.t' : buoc === 'tao' ? (coMk ? 'dn.tao.tMoi' : 'dn.tao.t') : !sdtNho ? 'dn.mk.t' : tenChao ? 'dn.mk.chao' : 'dn.mk.chaoBan';
  const coDong = buoc === 'mk' || buoc === 'ma';

  return (
    <Man id="login">
      {coDong && <div className="dn-hd"><button type="button" className="back-btn" aria-label={nd('dn.dong')} onClick={dong}><Ico ten="close" s={18} /></button></div>}
      <div className={`dn-dau${coDong ? '' : ' mk-khong-dong'}`}>
        <img className="dn-logo" src={ndAnh('dn.logo')} alt={nd('brand.ten')} {...ndDau('dn.logo')} />
        <h1 {...ndDau(khoaTieuDe)}>{nd(khoaTieuDe, { ten: tenChao })}</h1>
      </div>
      {coMaHoaDon && buoc === 'mk' && <Chu k="dn.maHoaDon" as="div" className="dn-ma-hoadon" />}
      <form className="card pf-card" onSubmit={gui} noValidate>
        {buoc === 'mk' && (
          <>
            {sdtNho ? (
              <div className="mk-so"><span {...ndDau('dn.mk.so')}>{cheSdt(sdtNho)}</span>{' · '}<b {...bam(khongPhai)} {...ndDau('dn.mk.khongPhai')}>{nd('dn.mk.khongPhai')}</b><OSdtAn sdt={sdtNho} /></div>
            ) : (
              <div className="pf-row">
                <Chu k="dn.sdt.nhan" as="label" htmlFor="sdt" />
                <input id="sdt" name="username" type="tel" inputMode="tel" autoComplete="username" value={sdt} onChange={(e) => datSdt(e.target.value)} />
              </div>
            )}
            <div className="pf-row">
              <Chu k="dn.mk.nhan" as="label" htmlFor="mat-khau" />
              <OMatKhau id="mat-khau" ac="current-password" value={mk} doi={datMk} goiY={sdtNho ? nd('dn.mk.goiY') : undefined} />
            </div>
            <button type="submit" className="checkout-btn giua" disabled={dang || !sdt.trim() || !mk} {...ndDau('dn.mk.nut')}>{nd('dn.mk.nut')}</button>
            {sdtNho ? (
              <div className="otp-re"><span {...ndDau('dn.mk.quen')}>{nd('dn.mk.quen')}</span>{' '}<b {...bam(xinMaMoi)} {...ndDau('dn.mk.zalo')}>{nd('dn.mk.zalo')}</b></div>
            ) : (
              <>
                <div className="mk-gach" />
                <Chu k="dn.mk.hoi" as="div" className="dn-phu" />
                <button type="button" className="ghost-btn mk-zalo" disabled={dang} onClick={xinMaMoi} {...ndDau('dn.mk.zalo')}>{nd('dn.mk.zalo')}</button>
              </>
            )}
          </>
        )}
        {buoc === 'ma' && (
          <>
            <div className="otp-s" {...ndDau(taiQuay ? 'dn.ma.quay' : cheSdt(sdt) ? 'dn.ma.zalo' : 'dn.ma.zaloChung')}>{loiMa(taiQuay, sdt)}</div>
            <input className="otp-in" id="ma" aria-label={nd('dn.ma.aria')} inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="••••••" value={ma} onChange={(e) => datMa(e.target.value.replace(/\D/g, ''))} />
            {hetHan && <div className="nt-state" role="alert"><Ico ten="warning" s={16} /><Chu k="dn.ma.hetHan" as="div" /></div>}
            <button type="submit" className="checkout-btn giua" disabled={dang || ma.trim().length < 6} {...ndDau('dn.ma.nut')}>{nd('dn.ma.nut')}</button>
            <div className="otp-re">
              {choGuiLai ? <b {...bam(xinMaMoi)} {...ndDau('dn.ma.guiLai')}>{nd('dn.ma.guiLai')}</b> : <span {...ndDau('dn.ma.guiLaiSau')}>{nd('dn.ma.guiLai')}{ndPhan('dn.ma.guiLaiSau', { giay: conLai })}</span>}
              {' · '}<b {...bam(veBuoc1)} {...ndDau('dn.ma.doiSo')}>{nd('dn.ma.doiSo')}</b>
            </div>
          </>
        )}
        {buoc === 'thongtin' && (
          <>
            <div className="pf-row">
              <Chu k="dn.tt.ten" as="label" htmlFor="ten" />
              <input id="ten" autoComplete="name" value={ten} onChange={(e) => datTen(e.target.value)} />
            </div>
            <div className="pf-row">
              <Chu k="dn.tt.xh" as="label" />
              <div className="xh-hang" {...ndDau('dn.xh.chu')}>
                {XUNG_HO.map((x) => <button key={x.ma} type="button" className={`xh${xungHo === x.ma ? ' on' : ''}`} aria-pressed={xungHo === x.ma} onClick={() => datXungHo(x.ma)}>{x.ten}</button>)}
              </div>
            </div>
            <div className="pf-row">
              <Chu k="dn.tt.dc" as="label" htmlFor="dia-chi" />
              <input id="dia-chi" autoComplete="street-address" maxLength={DIA_CHI_TOI_DA} value={diaChi} onChange={(e) => datDiaChi(e.target.value)} />
              <Chu k="dn.tt.dcGhiChu" as="small" />
            </div>
            {ndHien('hien.dn.gt') && (
              <div className="pf-row">
                <Chu k="dn.tt.gt" as="label" htmlFor="ma-gioi-thieu" />
                <input id="ma-gioi-thieu" autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={16} value={maGt} onChange={(e) => datMaGt(e.target.value)} />
                <Chu k="dn.tt.gtGhiChu" as="small" />
              </div>
            )}
            {hetHan && <div className="nt-state" role="alert"><Ico ten="warning" s={16} /><Chu k="dn.ma.hetHan" as="div" /></div>}
            {hetHan
              ? <button type="button" className="checkout-btn giua" disabled={dang} onClick={xinMaMoi} {...ndDau('dn.ma.guiLai')}>{nd('dn.ma.guiLai')}</button>
              : <button type="submit" className="checkout-btn giua" disabled={dang || !hoanTatDuoc} {...ndDau('dn.tt.nut')}>{nd('dn.tt.nut')}</button>}
            <div className="otp-re"><b {...bam(veBuoc1)} {...ndDau('dn.tt.quayLai')}>{nd('dn.tt.quayLai')}</b></div>
          </>
        )}
        {buoc === 'tao' && (
          <>
            <Chu k="dn.tao.p" as="div" className="otp-s" />
            <OSdtAn sdt={sdt.trim()} />
            <div className="pf-row">
              <Chu k="dn.mk.nhan" as="label" htmlFor="mat-khau-moi" />
              <OMatKhau id="mat-khau-moi" ac="new-password" value={mkMoi} doi={datMkMoi} sang="mat-khau-lai" />
              <Chu k="dn.tao.luat" as="small" />
            </div>
            <NhapLaiMatKhau id="mat-khau-lai" mk={mkMoi} lai={lai} doi={datLai} />
            <button type="submit" className="checkout-btn giua" disabled={dang || !khop} {...ndDau('dn.tao.nut')}>{nd('dn.tao.nut')}</button>
          </>
        )}
        {buoc === 'chaomung' && chao && (
          <div className="chao-mung">
            {chao.voucher && <ChaoMungVoucher v={chao.voucher} />}
            <button type="button" className="checkout-btn giua" onClick={() => { datDichSau('/uudai'); xong(tokenMoi.current, khachTam.current); }} {...ndDau('dn.cm.nut')}>{nd('dn.cm.nut')}</button>
            <div className="otp-re"><b {...bam(() => xong(tokenMoi.current, khachTam.current))} {...ndDau('dn.cm.sau')}>{nd('dn.cm.sau')}</b></div>
          </div>
        )}
        {loi && <div className="nt-state" role="alert"><Ico ten="warning" s={16} /><div {...ndDau('dn.loi')}>{loi}</div></div>}
      </form>
    </Man>
  );
}
