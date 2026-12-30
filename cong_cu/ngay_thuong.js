// Dùng chung cho bài thử (KH-THU-NGAY-1): chạy `lam` với đồng hồ đứng ở một ngày cố định, xong trả đồng hồ thật. Màn nào mặc áo dịp lễ theo ngày thì vẽ qua đây, không thì bài đỏ oan đúng dịp.
// `lam` phải chạy xong ngay (đồng bộ): sau `await` đầu tiên là đồng hồ thật đã trở lại.
const NGAY_THUONG = '2026-11-10'; // không trùng dịp nào trong src/noiDung/nd/dipCoSan.js

function voiNgay(ngay, lam) {
  const That = Date, luc = new That(`${ngay}T10:00:00+07:00`).getTime();
  globalThis.Date = class extends That { constructor(...a) { super(...(a.length ? a : [luc])); } static now() { return luc; } };
  try { return lam(); } finally { globalThis.Date = That; }
}

module.exports = { NGAY_THUONG, voiNgay };
