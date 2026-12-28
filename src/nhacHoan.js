// Hoãn nhắc "10 phút nữa" / "1 giờ nữa" (KH-NHAC-4) — hàm thuần. Danh sách `lui` nằm trong bản Kế hoạch trên máy; bangCoNhac (kehoach.js) biến mỗi lần hoãn thành một việc ảo
// nên dải khi App đang mở và nhắc của iPhone (nhacMay.js) cùng nhận, không có luật nhắc riêng.
import { chuoiJd, daXongLan, docNgay, gioPhut, jdChuoi, phutGio } from './kehoachLap.js';
import { tiengDoc } from './tiengNhac.js';

const TOI_DA_LUI = 20;
const DAI_TIEU = 120;

/** Một lần hoãn: { id, ngay = việc + lần được nhắc lại, tieu, ao = việc ảo (thuốc, xe…), di = tiện ích cần mở, moc = phút nhắc lại (kiểu phutTuGio), tieng? }; hỏng → null. */
function mot(l) {
  if (!l || typeof l !== 'object' || typeof l.id !== 'string' || !l.id || !docNgay(l.ngay) || typeof l.tieu !== 'string' || !l.tieu.trim() || !Number.isInteger(l.moc) || l.moc < 0) return null;
  const tieng = tiengDoc(l.tieng);
  return { id: l.id, ngay: l.ngay, tieu: l.tieu.trim().slice(0, DAI_TIEU), ao: l.ao === true, di: typeof l.di === 'string' ? l.di : '', moc: l.moc, ...(tieng ? { tieng } : {}) };
}
/** Đọc `lui` từ bản lưu; thiếu / hỏng → bỏ phần hỏng. */
export const luiDoc = (ds) => (Array.isArray(ds) ? ds : []).map(mot).filter(Boolean).slice(-TOI_DA_LUI);

/** Hoãn mốc nhắc `x` ({ v, j } của mocNhacTrong) thêm `phut` phút kể từ `bay`; `di` = tiện ích của việc ảo. Bấm lại thì thay lần hoãn cũ của đúng việc đó; lần đã qua được dọn. */
export function hoanNhac(bang, x, bay, phut, di) {
  const g = x.v.lui || { id: x.v.id, ngay: chuoiJd(x.j), tieu: x.v.tieu, ao: !!x.v.ao, di: di || '', ...(x.v.tieng ? { tieng: x.v.tieng } : {}) };
  return { ...bang, lui: [...(bang.lui || []).filter((l) => l.moc > bay && !(l.id === g.id && l.ngay === g.ngay)), { ...g, moc: bay + phut }].slice(-TOI_DA_LUI) };
}

/** Việc ảo của các lần hoãn. `ao` = các việc ảo khác vừa dựng: việc gốc đã xong / đã xoá / thuốc đã uống thì không nhắc lại nữa. */
export function viecHoan(bang, ao) {
  return (bang.lui || []).flatMap((l) => {
    const v = bang.viec.find((y) => y.id === l.id), j = Math.floor(l.moc / 1440), gio = phutGio(l.moc - j * 1440);
    const con = l.ao ? ao.some((y) => y.id === l.id) : !!v && (v.lap && v.lap.k === 'sau' ? v.ngay === l.ngay : !daXongLan(v, jdChuoi(l.ngay)));
    return con ? [{ id: `lui:${l.id}:${l.ngay}`, ngay: chuoiJd(j), gio, tieu: v ? v.tieu : l.tieu, nhac: gioPhut(gio), xong: false, ao: true, rieng: true, lui: l, ...(l.tieng ? { tieng: l.tieng } : {}) }] : [];
  });
}
