import { useEffect, useState } from 'react';
import { khoGioVang, dungHoiKhiToiGio } from '../heThong.js';
import { dungKho } from '../kho.js';
import { bayGio } from '../bayGio.js';
import { trangThaiGioVang, chuGioVang } from '../gioVang.js';

/** Chữ đếm ngược / trạng thái Giờ vàng (demo `gv-cd`), tự chạy mỗi giây theo "bây giờ" của POS; chỉ phần chữ này vẽ lại, không kéo cả màn. */
export default function GvDem({ kieu }) {
  const gv = dungKho(khoGioVang);
  const [, datNhip] = useState(0); // vẽ lại chữ mỗi giây
  useEffect(() => {
    const id = setInterval(() => { if (!document.hidden) datNhip((n) => n + 1); }, 1000);
    return () => clearInterval(id);
  }, []);
  dungHoiKhiToiGio(); // tới giờ mà POS chưa báo "đang chạy" → hỏi lại (một chỗ ở heThong.js, giới hạn tần suất)
  const tt = trangThaiGioVang(gv, bayGio());
  return tt ? chuGioVang(tt, kieu) : '';
}
