import { Fragment } from 'react';
import { chinhSachHienTai, khoiChinhSach } from '../chinhSach.js';
import { nd } from '../noiDung/nd.js';
import Man, { DauManCon } from '../components/Man.jsx';
import '../giaoDien/chinh_sach.css';

// Trang Chính sách riêng tư (KH-IOS-WEB-2 A3): nội dung CỐ ĐỊNH trong mã (chinhSach.js), trình bày kiểu văn bản pháp lý bằng chữ của App.
// `VanBan` dùng chung cho trang, bảng nổi ở màn đăng ký và màn đồng ý của khách cũ.
const THE = { h1: 'h1', h2: 'h2' };

function Dong({ doan }) {
  return doan.map((d, i) => {
    let x = d.chu;
    if (d.nghieng) x = <em>{x}</em>;
    if (d.dam) x = <strong>{x}</strong>;
    return <Fragment key={i}>{x}</Fragment>;
  });
}

export function VanBan({ md }) {
  const khoi = khoiChinhSach(md === undefined ? chinhSachHienTai() : md);
  return (
    <div className="csrt-van">
      {khoi.map((k, i) => {
        const The = THE[k.loai] || 'p';
        return (
          <The key={i} className={`csrt-${k.loai}`}>
            {k.dong.map((d, j) => <Fragment key={j}>{j > 0 && <br />}<Dong doan={d} /></Fragment>)}
          </The>
        );
      })}
    </div>
  );
}

export default function ChinhSach({ lui }) {
  return (
    <Man id="chinhsach">
      <DauManCon tieuDe={nd('csrt.tieuDe')} lui={lui} />
      <VanBan />
    </Man>
  );
}
