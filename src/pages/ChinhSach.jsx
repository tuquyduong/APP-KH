import { Fragment, useState } from 'react';
import { BAT_DIEU_KIEN, chinhSachHienTai, khoiChinhSach } from '../chinhSach.js';
import { nd, ndDau, ndPhan } from '../noiDung/nd.js';
import Chu from '../components/Chu.jsx';
import { Ico } from '../components/BieuTuong.jsx';
import { dungDongY } from '../components/ManDongY.jsx';
import Man, { DauManCon } from '../components/Man.jsx';
import BangNoi from '../components/BangNoi.jsx';
import LienKetVanBan from '../components/LienKetVanBan.jsx';
import { BangDieuKien } from './DieuKien.jsx'; // vòng nhập hai chiều với DieuKien.jsx (VanBan) — chỉ dùng lúc vẽ, ESM giữ liên kết sống
import '../giaoDien/chinh_sach.css';

// Trang Chính sách riêng tư (KH-IOS-WEB-2 A3): nội dung CỐ ĐỊNH trong mã (chinhSach.js), trình bày kiểu văn bản pháp lý bằng chữ của App.
// `VanBan` dùng chung cho trang, bảng nổi ở màn đăng ký và màn đồng ý của khách cũ, và trang Điều kiện giao dịch chung (DieuKien.jsx — cùng khuôn, `md` khác).
const THE = { h1: 'h1', h2: 'h2' };

function Dong({ doan }) {
  return doan.map((d, i) => {
    let x = d.chu;
    if (d.nghieng) x = <em>{x}</em>;
    if (d.dam) x = <strong>{x}</strong>;
    return <Fragment key={i}>{x}</Fragment>;
  });
}

/** Bảng nổi đọc chính sách (màn đăng ký, màn đồng ý của khách cũ): không rời màn đang đứng. */
export function BangChinhSach({ dong }) {
  return <BangNoi tieuDe={nd('csrt.tieuDe')} dong={dong}><div className="csrt-bang"><VanBan /></div></BangNoi>;
}

const Khoi = ({ k }) => {
  const The = THE[k.loai] || 'p';
  return <The className={`csrt-${k.loai}`}>{k.dong.map((d, j) => <Fragment key={j}>{j > 0 && <br />}<Dong doan={d} /></Fragment>)}</The>;
};
// Tiêu đề "<chữ> <số>. <tên>" → ô số tròn + tên (chủ quán 10.12: trình bày cho đẹp, hợp App). Không khớp mẫu → giữ nguyên dòng.
const soDieu = (k) => /^\S+\s+(\d+)\.\s+(.+)$/.exec(k.dong[0].map((d) => d.chu).join(''));
function TieuDeDieu({ k }) {
  const m = soDieu(k);
  if (!m) return <Khoi k={k} />;
  return <h2 className="csrt-h2"><span className="csrt-so">{m[1]}</span><span>{m[2]}</span></h2>;
}

/** Chia khối thành: đầu (h1 + dòng phụ) · lời mở · từng Điều (h2 + các khối tới h2 sau) · dòng hiệu lực. */
function chiaPhan(khoi) {
  const dau = [], mo = [], dieu = [], cuoi = [];
  for (const k of khoi) {
    if (k.loai === 'h1' || k.loai === 'phu') dau.push(k);
    else if (k.loai === 'hieuLuc') cuoi.push(k);
    else if (k.loai === 'h2') dieu.push({ tieuDe: k, than: [] });
    else if (dieu.length) dieu[dieu.length - 1].than.push(k);
    else mo.push(k);
  }
  return { dau, mo, dieu, cuoi };
}

/** `md` = chữ văn bản (mặc định Chính sách riêng tư đang dùng); `neo` = gắn id `dieu-<số>` cho từng thẻ Điều (đường dẫn ?dieu= cuộn tới — chỉ trang, không bảng nổi). */
export function VanBan({ md, neo = false }) {
  const { dau, mo, dieu, cuoi } = chiaPhan(khoiChinhSach(md === undefined ? chinhSachHienTai() : md));
  return (
    <div className="csrt-van">
      {dau.length > 0 && <div className="csrt-the csrt-dau">{dau.map((k, i) => <Khoi key={i} k={k} />)}</div>}
      {mo.map((k, i) => <Khoi key={i} k={k} />)}
      {dieu.map((d, i) => (
        <section key={i} className="csrt-the csrt-dieu" id={neo && soDieu(d.tieuDe) ? `dieu-${soDieu(d.tieuDe)[1]}` : undefined}>
          <TieuDeDieu k={d.tieuDe} />
          {d.than.map((k, j) => <Khoi key={j} k={k} />)}
        </section>
      ))}
      {cuoi.map((k, i) => <Khoi key={i} k={k} />)}
    </div>
  );
}

/** Cuối trang: khách ĐÃ đăng nhập mà chưa đồng ý bản hiện tại → nút Đồng ý ngay tại đây (chủ quán 10.12). Đã đồng ý / chưa đăng nhập → không hiện. */
// KH-DKGD (cách A, chat chính 11.12): bật BAT_DIEU_KIEN → đồng ý ở đây là đồng ý CẢ Điều kiện giao dịch chung (chung số phiên bản) nên chữ nói cả hai, có liên kết đọc Điều kiện tại chỗ; tắt → như cũ.
function KhoiDongY() {
  const { dang, loi, dongY } = dungDongY();
  const [docDk, datDocDk] = useState(false);
  const nut = BAT_DIEU_KIEN ? 'csrt.dy2.nut' : 'csrt.dy.nut';
  return (
    <div className="csrt-the csrt-dy">
      {BAT_DIEU_KIEN
        ? <p {...ndDau('csrt.dy2.chu')}>{ndPhan('csrt.dy2.chu', { dk: <LienKetVanBan key="dk" khoa="csrt.dy2.dk" trang="dieukien" mo={() => datDocDk(true)} /> })}</p>
        : <Chu k="csrt.dy.chu" as="p" />}
      <button type="button" className="checkout-btn giua" disabled={dang} onClick={dongY} {...ndDau(nut)}>{nd(nut)}</button>
      {docDk && <BangDieuKien dong={() => datDocDk(false)} />}
      {loi && <div className="nt-state dy-loi" role="alert"><Ico ten="warning" s={16} /><div {...ndDau('dy.loi')}>{loi}</div></div>}
    </div>
  );
}

export default function ChinhSach({ lui, canDongY }) {
  return (
    <Man id="chinhsach">
      <DauManCon tieuDe={nd('csrt.tieuDe')} lui={lui} />
      <VanBan />
      {canDongY && <KhoiDongY />}
    </Man>
  );
}
