// Màn hộp tin /thongbao (KH-THONG-BAO; QĐ 08.12: 3 nhóm Ưu đãi / Đơn hàng / Tin quán, giữ 30 ngày, tin hết hạn mờ, đã đọc lưu trên máy).
// Demo không có màn này → thẻ .notif-row + lọc .hseg của demo (viec/KH-THONG-BAO/doi_chieu_demo.md). Luật ở src/hopTin.js; chạm tin → `mo(tin)` (App.jsx mở theo `mo`).
// Chữ từng tin do POS soạn → gắn mục khoá tin.pos. Quán tắt (404) → App.jsx đưa về Trang chủ.
import { useState } from 'react';
import { NHOM, chamMotTin, docDaDoc, daHetHan, taiHopTin } from '../hopTin.js';
import { dungHopTin } from '../components/ChuongTin.jsx';
import { bayGio } from '../bayGio.js';
import { dinhDangNgay } from '../dinhDang.js';
import { nd, ndDau } from '../noiDung/nd.js';
import Man, { DauManCon } from '../components/Man.jsx';
import Chu from '../components/Chu.jsx';
import { bam } from '../components/bam.js';
import '../giaoDien/hop_tin.css';
import '../giaoDien/video.css';

export default function HopTin({ dangNhap, lui, mo, moDangNhap, moMatKhau }) {
  const kho = dungHopTin(dangNhap);
  const k = kho.cua ? kho : { ...kho, trangThai: 'chua', ds: [], loi: false }; // danh sách của phiên KHÁC (vừa đổi khách) → không vẽ (soát vòng 1)
  const [loc, datLoc] = useState('');
  const bay = bayGio();
  const daDoc = docDaDoc();
  const coNhom = NHOM.filter((n) => k.ds.some((t) => t.nhom === n));
  const ds = loc && coNhom.includes(loc) ? k.ds.filter((t) => t.nhom === loc) : k.ds;
  return (
    <Man id="hoptin">
      <DauManCon tieuDe={nd('tin.tieuDe')} phu={nd('tin.phu')} lui={lui} canTrai />
      {!dangNhap && (
        <div className="tin-khach">
          <span {...ndDau('tin.khach')}>{nd('tin.khach')}</span>{' '}
          <Chu k="tin.khach.nut" as="button" type="button" className="hq-b" onClick={moDangNhap} />
        </div>
      )}
      {coNhom.length > 1 && (
        <div className="hseg tin-loc" role="tablist">
          {['', ...coNhom].map((n) => {
            const kk = n ? `tin.nhom.${n}` : 'tin.tatCa';
            return <button type="button" role="tab" key={n || 'tat'} aria-selected={loc === n} className={loc === n ? 'on' : ''} onClick={() => datLoc(n)} {...ndDau(kk)}>{nd(kk)}</button>;
          })}
        </div>
      )}
      {k.trangThai === 'co' && ds.length === 0 && <Chu k="tin.rong" as="div" className="tin-rong" />}
      {k.trangThai === 'chua' && k.loi && (
        <div className="tin-rong"><Chu k="tin.loi" as="div" /><Chu k="tin.thuLai" as="button" type="button" className="hq-b" onClick={() => taiHopTin(dangNhap, bayGio(), true)} /></div>
      )}
      {ds.map((t) => {
        const het = daHetHan(t, bay), da = daDoc.has(t.id), tk = t.nhom === 'tai_khoan'; // tin tài khoản (v73): chạm chữ chỉ đánh dấu đã đọc, ở lại; nút Đổi mật khẩu nằm NGOÀI phần bấm đó (không lồng nút trong nút)
        return (
          <div key={t.id} className={`tin-o${het ? ' dim' : ''}${da ? ' da' : ''}`} {...(tk ? {} : bam(() => mo(t)))} {...ndDau('tin.pos')}>
            <span className="tin-cham" role="img" aria-label={da ? undefined : nd('tin.chuaDoc')} aria-hidden={da || undefined} />
            <div className="tin-than">
              <div {...(tk ? bam(() => chamMotTin(t.id, 'hop')) : {})}>
                <div className="t">{t.tieuDe}</div>
                {t.noiDung && <div className="tin-nd">{t.noiDung}</div>}
              </div>
              {tk && dangNhap && <div className="hq-btns"><button type="button" className="hq-b ghost" onClick={() => { chamMotTin(t.id, 'hop'); moMatKhau(); }} {...ndDau('tin.khongPhai')}>{nd('tin.khongPhai')}</button></div>}
              <div className="s">{nd(`tin.nhom.${t.nhom}`)} · {dinhDangNgay(t.luc)}{het ? ` · ${nd('tin.hetHan')}` : ''}</div>
            </div>
          </div>
        );
      })}
    </Man>
  );
}
