import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { datPin } from '../api.js';
import { cuaToi, gopToi } from '../duLieuKhach.js';
import Chu from './Chu.jsx';
import { nd, ndDau } from '../noiDung/nd.js';

// Bảng đặt / đổi mã PIN 4 số theo demo (PATCH29): chấm tròn + bàn phím số, nhập hai lần. Gửi `PUT /pin { pin, pin_lai }`;
// POS tự kiểm số dễ đoán / đã có PIN — app chỉ hiện nguyên lời POS (máy chủ mới là nơi giữ quy tắc).
// `gui(pin)` có → chế độ NHẬP PIN để trả ví (KH-MUA-1): nhập MỘT lần, gọi gui(pin); POS từ chối → hiện nguyên lời, nhập lại. PIN không lưu ở đâu.
// Hàng cuối "Xoá" (lùi một số) · 0 · "Xác nhận" (bật khi đủ 4 số): KHÔNG tự gửi khi vừa đủ số — khách bấm Xác nhận / Enter (chủ quán chốt 05.11, KH-MUA-1c).
const DO_DAI = 4;
const KHOA_BUOC = { moi: ['pin.moi.t', 'pin.moi.p'], lai: ['pin.lai.t', 'pin.lai.p'], tra: ['pin.tra.t', 'pin.tra.p'], cu: ['mk.pin.cu.t', 'mk.pin.cu.p'] }; // khoá chữ (danh mục nội dung) của tiêu đề + dòng nhỏ từng bước

// `khoaTieuDe` + `tren` (tuỳ chọn, KH-DOI-1 đổi quà): khoá chữ tiêu đề / khối thay dòng nhỏ của BƯỚC ĐẦU. Không truyền → như cũ.
// Hợp đồng v22 (KH-MK-1): `doi` → hỏi PIN cũ trước (bước 1/3), gửi `pin_cu`. Đặt mà POS trả CAN_PIN_CU (khách đã có PIN — `co_pin` chưa biết) → hỏi PIN cũ rồi
// gửi lại PIN mới vừa nhập; `khiCoPin` có (bảng bắt buộc sau nạp) → gọi nó thay vì hỏi (đóng êm). PIN_SAI → về bước PIN cũ; PIN_DANG_KHOA (chỉ khi `doi`) → `dong(lời POS)`.
// `batBuoc` → chạm nền / Esc không đóng. `dau` = khối trên tiêu đề. Đặt xong → kho /toi biết `co_pin: true` ngay (Ví không mở lại bảng bắt buộc).
export default function PinSheet({ dong, gui, khoaTieuDe, tren, dau: khoiDau, doi, batBuoc, khiCoPin, khiDat }) { // khiDat: POS đã nhận PIN mới
  const buocDau = gui ? 'tra' : doi ? 'cu' : 'moi';
  const [buoc, datBuoc] = useState(buocDau);
  const [dau, datDau] = useState('');
  const [cu, datCu] = useState('');
  const [moi, datMoi] = useState(''); // PIN mới đã nhập đủ hai lần, chờ PIN cũ (POS đòi)
  const [so, datSo] = useState('');
  const [thongBao, datThongBao] = useState('');
  const [dang, datDang] = useState(false);
  const [xong, datXong] = useState(false);

  const nhan = (c) => { if (!dang && so.length < DO_DAI) datSo(so + c); };
  const xoa = () => { if (!dang) datSo(so.slice(0, -1)); };
  const dongNeuRanh = () => { if (!dang && !batBuoc) dong(); }; // đang gửi thì không đóng (mất báo kết quả); bảng bắt buộc không đóng

  useEffect(() => {
    const phim = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^\d$/.test(e.key)) nhan(e.key); else if (e.key === 'Backspace') xoa(); else if (e.key === 'Escape') dongNeuRanh();
      else if (e.key === 'Enter') { e.preventDefault(); if (xong) dong(); else xacNhan(); } // màn "Đã lưu": Enter = Xong, không gửi PIN lần hai // không để Enter bấm hộ nút số đang được chạm
    };
    // Pha BẮT (true): dòng phía sau bảng (bam()) chặn Enter nổi lên window → ở pha nổi bảng không nghe được (KH-SUA-TONG-4, T-11)
    window.addEventListener('keydown', phim, true);
    return () => window.removeEventListener('keydown', phim, true);
  });

  function xacNhan() {
    if (dang || so.length < DO_DAI) return;
    if (gui) {
      datDang(true);
      gui(so).then(() => datDang(false), (e) => { datDang(false); datSo(''); datThongBao(e.message); });
      return;
    }
    if (buoc === 'cu') { datCu(so); datSo(''); datThongBao(''); if (moi) guiDat(moi, so); else datBuoc('moi'); return; }
    if (buoc === 'moi') { datDau(so); datSo(''); datBuoc('lai'); datThongBao(''); return; }
    if (so !== dau) { datSo(''); datDau(''); datBuoc('moi'); datThongBao(nd('pin.khongKhop')); return; }
    guiDat(so, cu);
  }

  function guiDat(pinMoi, pinCu) {
    datDang(true);
    datPin(pinMoi, pinMoi, pinCu || undefined).then(
      () => { datDang(false); datXong(true); gopToi(cuaToi, { co_pin: true }); if (khiDat) khiDat(); },
      (e) => {
        datDang(false); datSo(''); datDau(''); datThongBao(e.message);
        if (e.code === 'CAN_PIN_CU' && khiCoPin) { gopToi(cuaToi, { co_pin: true }); khiCoPin(); return; }
        if (e.code === 'PIN_DANG_KHOA' && doi) { dong(e.message); return; } // Đổi PIN (Mật khẩu & mã PIN): đóng, màn hiện lời; chỗ khác: giữ bảng, lời hiện trong bảng
        if (e.code === 'CAN_PIN_CU' || e.code === 'PIN_SAI') { datMoi(pinMoi); datCu(''); datBuoc('cu'); return; }
        datMoi(''); datBuoc('moi'); // PIN mới bị POS từ chối (dễ đoán…): nhập lại PIN mới, giữ PIN cũ đã nhập
      },
    );
  }

  const [kTieuDe, kPhu] = KHOA_BUOC[buoc];
  const noi = (
    <div className="sheet pin-sheet show" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) dongNeuRanh(); }}>
      <div className="panel" role="dialog" aria-modal="true" aria-label={nd('pin.aria')} {...ndDau('pin.aria')}>
        {xong ? (
          <>
            <Chu k="pin.luu.t" as="h3" style={{ textAlign: 'center' }} />
            <Chu k="pin.luu.p" as="div" className="pin-sub" />
            <Chu k="pin.xong" as="button" type="button" className="checkout-btn giua" onClick={dong} />
          </>
        ) : (
          <>
            {khoiDau}
            <Chu k={(buoc === buocDau && khoaTieuDe) || kTieuDe} as="h3" style={{ textAlign: 'center' }} />
            {(buoc === buocDau && tren) || <Chu k={kPhu} as="div" className="pin-sub" />}
            <div className="pin-dots">{Array.from({ length: DO_DAI }, (_, i) => <i key={i} className={i < so.length ? 'on' : ''} />)}</div>
            <div className="pin-msg" role="alert" {...ndDau(thongBao === nd('pin.khongKhop') ? 'pin.khongKhop' : 'pin.loiPos')}>{thongBao}</div>
            <div className="pin-pad">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => <button type="button" key={k} onClick={() => nhan(String(k))}>{k}</button>)}
              <Chu k="pin.xoa" as="button" type="button" className="lk" onClick={xoa} />
              <button type="button" onClick={() => nhan('0')}>0</button>
              <button type="button" className="lk pin-ok" disabled={dang || so.length < DO_DAI} onClick={xacNhan}>{dang && <span className="cho-xoay" aria-hidden="true" />}<span {...ndDau(dang ? 'pin.dangGui' : 'pin.xacNhan')}>{nd(dang ? 'pin.dangGui' : 'pin.xacNhan')}</span></button>
            </div>
          </>
        )}
      </div>
    </div>
  );
  return createPortal(noi, document.querySelector('.phone') || document.body);
}
