import { useEffect, useState, useSyncExternalStore } from 'react';
import { ndHien } from '../noiDung/nd.js';
import { ghiAmDuocPhep, hoiGhiAmMay } from '../tiengNhac.js';
import { docChuong, ngheChuong } from '../chuongCuaBan.js';

/** Máy này dùng được chuông tự ghi âm không (công tắc hien.kh.ghiAm + MediaRecorder; App iPhone: khung v3 + hien.ip.ghiAm — hỏi khung một lần rồi vẽ lại). MỘT chỗ cho Tài khoản, bảng quản lý, lúc đặt nhắc. */
export function dungGhiAm() {
  const [, datBiet] = useState(false);
  useEffect(() => {
    let con = true;
    hoiGhiAmMay().then((co) => { if (co && con) datBiet(true); });
    return () => { con = false; };
  }, []);
  return ndHien('hien.kh.ghiAm') && ghiAmDuocPhep();
}

const docMay = () => docChuong(); // useSyncExternalStore gọi không tham số
/** Cài đặt Chuông của bạn { mac, lan }, tự vẽ lại khi vừa đổi ở màn khác. */
export const dungChuong = () => useSyncExternalStore(ngheChuong, docMay, docMay);
