import { useCallback, useEffect, useRef, useState } from 'react';
import { layMenu, docToken, ngam } from './api.js';
import { docMenuLuu, ghiMenuLuu, chonMenu, menuConMoi, menuGiong, GIAY_LAM_MOI_MENU } from './menuLuu.js';
import { bayGio } from './bayGio.js';
import { boGiaHang } from './giaHang.js';
import { ghiKhoTuMenu } from './monPos.js';

/**
 * Menu cho cả app, tải MỘT chỗ: mở app là hiện ngay bản đã lưu trên máy (nếu có), rồi lấy bản mới thay vào.
 * Bản lấy chưa quá 5 phút thì KHÔNG gọi lại /menu, trừ khi khách chủ động làm mới (taiLai(true)) hoặc phiên đổi (đăng nhập / đăng xuất / 401).
 * Chỉ LƯU lên máy bản lấy lúc chưa đăng nhập (menu công khai); kết quả của lệnh bay từ phiên cũ bị bỏ.
 * { dl, luc, cu, loi, dangTai, taiLai, lamMoiNgam } — `cu` = đang hiện bản đã lưu; `lamMoiNgam` = lấy lại không báo gì, lỗi thì giữ bản đang hiện (KH-HD64: Giờ vàng đổi trạng thái).
 * Token sai / hết hạn: /menu trả 401 → api.js xoá token và báo hết phiên → phiên đổi → menu tự gọi lại KHÔNG token (v3 cho xem công khai). Không báo lỗi ở lần 401 đó.
 * Làm mới NGẦM (thư POS 07.12 — món còn / hết đổi ở POS, kể cả "Bán không kiểm kho"): bỏ mốc 5 phút, gọi khi App / tab hiện lại (visibilitychange — khung App iPhone
 * phát lại sự kiện này), mỗi GIAY_LAM_MOI_MENU giây khi `trang` là Menu / Trang món / Giỏ / Ưu đãi / Trang chủ (tab hiện — hai màn sau có lưới món kèm giá ưu đãi, KH-UUDAI-GON), và khi vào Thanh toán. Về GIỐNG bản đang hiện → giữ nguyên trạng thái
 * (không vẽ lại); lỗi (mạng, 5xx, 401 — api.js tự báo hết phiên) → giữ bản đang hiện, không báo lỗi, không xoá bản lưu.
 */
const TRANG_LAM_MOI = ['menu', 'mon', 'combo', 'giohang', 'uudai', 'trangchu']; // uudai / trangchu: giá đợt / Giờ vàng của thẻ món đổi theo POS (Giờ vàng hết → bỏ giá giảm) — KH-UUDAI-GON
export function dungMenu(dangNhap, trang = '') {
  const ban = useRef(undefined);
  if (ban.current === undefined) { ban.current = docMenuLuu(); ghiKhoTuMenu(ban.current && ban.current.dl); } // kho thẻ món (nhu cầu + cờ nhãn) đặt TRƯỚC khi màn đầu vẽ (KH-SUA-NHO-4)
  const lanLay = useRef(ban.current ? ban.current.at : 0); // lúc (ms) lấy gần nhất
  const phien = useRef(dangNhap);
  phien.current = dangNhap;
  const [tt, datTt] = useState(() => ({ dl: ban.current ? ban.current.dl : null, luc: ban.current ? ban.current.luc : '', cu: !!ban.current, loi: '', dangTai: true }));
  const taiLai = useCallback((ep) => {
    if (ep !== true && menuConMoi(lanLay.current, Date.now())) { datTt((t) => ({ ...t, dangTai: false })); return; }
    datTt((t) => ({ ...t, dangTai: true }));
    const coPhien = !!docToken();
    layMenu().then(
      (dl) => {
        if (phien.current !== dangNhap) return; // phiên đã đổi trong lúc chờ
        const luc = bayGio(); lanLay.current = Date.now();
        if (!coPhien) ghiMenuLuu(dl, luc, lanLay.current); // bản công khai giữ cả `gia_hang` các hạng (v3)
        ghiKhoTuMenu(dl);
        datTt({ ...chonMenu(null, dl, null, luc), dangTai: false });
      },
      (e) => {
        if (e.status === 401 && coPhien) { if (!dangNhap) taiLai(true); return; } // api.js vừa xoá token: đang đăng nhập thì hết phiên → effect gọi lại không token; không thì tự gọi lại
        if (phien.current === dangNhap) datTt((t) => ({ ...chonMenu(e, null, t.dl ? { dl: t.dl, luc: t.luc } : docMenuLuu()), dangTai: false }));
      },
    );
  }, [dangNhap]);
  const dangLay = useRef(false);
  const lamMoiNgam = useCallback(() => {
    if (dangLay.current) return;
    dangLay.current = true;
    const coPhien = !!docToken();
    ngam(layMenu).then((dl) => {
      dangLay.current = false;
      if (phien.current !== dangNhap) return;
      const luc = bayGio(); lanLay.current = Date.now();
      if (!coPhien) ghiMenuLuu(dl, luc, lanLay.current);
      ghiKhoTuMenu(dl);
      datTt((t) => (menuGiong(t.dl, dl) && !t.cu ? t : { ...chonMenu(null, dl, null, luc), dangTai: false }));
    }, () => { dangLay.current = false; });
  }, [dangNhap]);
  useEffect(() => {
    const khiHien = () => { if (document.visibilityState === 'visible') lamMoiNgam(); };
    document.addEventListener('visibilitychange', khiHien);
    return () => document.removeEventListener('visibilitychange', khiHien);
  }, [lamMoiNgam]);
  const dinhKy = TRANG_LAM_MOI.includes(trang);
  useEffect(() => {
    if (!dinhKy) return undefined;
    const id = setInterval(() => { if (!document.hidden) lamMoiNgam(); }, GIAY_LAM_MOI_MENU * 1000);
    return () => clearInterval(id);
  }, [dinhKy, lamMoiNgam]);
  useEffect(() => { if (trang === 'thanhtoan') lamMoiNgam(); }, [trang === 'thanhtoan']); // vào Thanh toán: lấy mới, không chờ chặn màn
  const truoc = useRef(dangNhap);
  useEffect(() => {
    const doiPhien = truoc.current !== dangNhap; truoc.current = dangNhap;
    if (doiPhien) datTt((t) => ({ ...t, dl: boGiaHang(t.dl) })); // đổi / hết phiên: giá theo hạng của khách trước không còn hiện trong lúc chờ menu mới
    taiLai(doiPhien);
  }, [taiLai]);
  useEffect(() => { ghiKhoTuMenu(tt.dl); }, [tt.dl]); // đường còn lại (lỗi mạng → hiện bản lưu / bản đang có): kho theo đúng bản đang hiện
  return { ...tt, taiLai, lamMoiNgam };
}
