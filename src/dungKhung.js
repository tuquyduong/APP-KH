// Hook nhỏ cho màn hình: khung App iPhone có hàm v2 không (KH-TB-IOS). Luật ở src/iphone.js (khungV2 hỏi khung MỘT lần) — đây chỉ đưa kết quả vào React.
import { useEffect, useState } from 'react';
import { khungV2, trongAppIphone } from './iphone.js';

/** false lúc đầu / ngoài khung / khung cũ; true khi khung báo cau_noi ≥ 2. */
export function dungKhungV2() {
  const [v2, datV2] = useState(false);
  useEffect(() => {
    if (!trongAppIphone()) return undefined;
    let huy = false;
    khungV2().then((v) => { if (!huy) datV2(v === true); });
    return () => { huy = true; };
  }, []);
  return v2;
}
