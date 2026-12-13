import { useEffect } from 'react';
import { ngam } from '../api.js';
import { cuaGoiNap } from '../duLieuKhach.js';
import { dungKho } from '../kho.js';
import { goiNapDs, thuongGoi } from '../viTien.js';
import { anhTheoMa } from '../menuLoc.js';
import { dinhDangGia } from '../dinhDang.js';
import { nd, ndPhan, ndDau, ndHien } from '../noiDung/nd.js';
import Chu from './Chu.jsx';
import { AnhPos } from './MonO.jsx';
import '../giaoDien/vi_tien.css';
import '../giaoDien/menu_nap.css';
import '../giaoDien/anh_pos.css'; // ảnh gói nạp POS (vt-goi-anh) — KH-HD-43

// KH-NAP-UUDAI: khối gói nạp DÙNG CHUNG — Menu › nhóm "Nạp tiền vào ví" (KH-NAP-2) và tab Ưu đãi (chủ quán 13.12 15:06). Mỗi gói của GET /goi-nap một thẻ
// (ảnh POS, tên, "trả X → vào ví Y", nhãn thưởng) + nút Nạp → `moNapGoi(mã)` (luồng nạp KH-NAP-1; chưa đăng nhập thì App đưa qua Đăng nhập rồi quay về đúng gói).
// `tieuDe` = phần tiêu đề theo kiểu của màn gọi (Menu: cat-title + ảnh nhóm; Ưu đãi: sec-head có hoa của demo). `bat` = công tắc riêng của màn gọi.
// Ẩn cả khối (không khung rỗng, không số bịa — K3) khi: chưa có gói (POS rỗng / lỗi / chưa về), công tắc chung `hien.vt.nap` tắt, hoặc `bat` tắt.
export default function KhoiGoiNap({ tieuDe, moNapGoi, bat = true }) {
  useEffect(() => { ngam(() => cuaGoiNap.napNeuCu()); }, []); // ngầm — không vòng chờ giữa màn; Menu còn hỏi lại theo lanVao
  const goiPos = dungKho(cuaGoiNap.kho).dl; // bản /goi-nap thô — ảnh gói (hẹn v43; goiNapDs bỏ `anh`)
  const dsGoi = goiNapDs(goiPos);
  if (!bat || !ndHien('hien.vt.nap') || dsGoi.length === 0) return null;
  return (
    <div className="mn-nap">
      {tieuDe}
      <Chu k="menu.nap.phu" as="div" className="mn-nap-phu" />
      {dsGoi.map((g) => {
        const th = thuongGoi(g), tra = dinhDangGia(g.tra), vao = dinhDangGia(g.vao);
        return (
          <div key={g.ma} className="vt-goi mn-nap-goi">
            <AnhPos duong={anhTheoMa(goiPos && goiPos.data, 'ma', g.ma)} lop="vt-goi-anh" dau={ndDau('vt.goi.anh')} />
            <div className="vt-goi-chu">
              <div className="vt-goi-ten" {...ndDau('vt.goi.pos')}>{g.ten}</div>
              <div className="vt-goi-so" {...ndDau('vt.goi.so')}>{ndPhan('vt.goi.so', { tra, vao: <b key="vao" {...ndDau('vt.goi.pos')}>{vao}</b> })}</div>
            </div>
            {th > 0 && <span className="vt-goi-thuong" {...ndDau('vt.goi.thuong')}>{nd('vt.goi.thuong', { thuong: dinhDangGia(th) })}</span>}
            <button type="button" className="mn-nap-nut" aria-label={nd('menu.nap.aria', { ten: g.ten, tra, vao })} onClick={() => moNapGoi(g.ma)} {...ndDau('menu.nap.nut')}>{nd('menu.nap.nut')}</button>
          </div>
        );
      })}
      <Chu k="vt.goi.nho" as="div" className="vt-goi-nho" />
    </div>
  );
}
