# KH-TN-2 — kế hoạch (06.12.2026)

Đã đọc: `src/tracNghiem.js` (goiYMon:97, ghepMon:86), `src/monPos.js` (THE_CHAT_POS:10, theChatMon:27), `src/pages/TracNghiemKetQua.jsx:72-73` (truyền `menu.dl.data` nguyên từ POS — không lọc trường),
`cong_cu/thu_KHTN1.js`, `cong_cu/thu_KHUI5a.js`. Chỗ cùng khuôn (K4): `ghepMon` còn dùng ở `KeHoach.jsx:87`, `TienIch.jsx:34` ("theo mùa" — phiếu cấm đổi).

## Phần 1 — goiYMon dùng the_chat
- **A (chọn):** trong `goiYMon` thay dòng `const mon = ghepMon(...)` bằng: nếu có món nào `theChatMon(m).length` → lọc `dsMenu` (còn bán, bỏ combo, `theChatMon` giao `kl.picks`, giữ thứ tự); không thì `ghepMon` như cũ.
  ~~Tách `monBanDuoc(m)` dùng chung cho `ghepMon`~~ — KHÔNG làm (agent soát kế hoạch: động `ghepMon` thì nở rủi ro cho "theo mùa"; viết thẳng điều kiện trong `goiYMon` ngắn hơn). 1 file (`tracNghiem.js`) + 1 import, +5 dòng code. Rủi ro thấp; chữ tiết khí giữ nguyên (đi sau, dùng `mon`; phiếu quyết định 1).
- B: hàm riêng `goiYTheoTheChat` xuất ra + gọi ở trang → thêm file/đường vào trang, ~+25 dòng, không có lợi. Bỏ.
- `TracNghiemKetQua.jsx`, `monPos.js`: KHÔNG phải sửa (trang đã truyền dữ liệu POS nguyên; `theChatMon` có sẵn). Không chữ mới → không khoá `/admin` mới.

## Ca thử ↔ nghiệm thu (`cong_cu/thu_KHTN2.js`)
- A1: một thể; nhiều thể (không trùng, thứ tự menu); bỏ món hết (`con_hang:false`); bỏ combo; mã lạ (`constructor`, `khong_co`) bỏ qua; tên món lạ hẳn từ khoá cũ vẫn có; món không gắn thể không có dù tên khớp từ khoá cũ;
  Bình hòa (`picks=['bh', …]`) lấy món `binh_hoa`; tiết khí hôm nay khi Bình hòa vẫn đưa món lên đầu.
- A2: menu không món nào có `the_chat` (thiếu / `[]` / `null` / mã lạ hết) → kết quả giống hàm cũ (so với bản sao hàm cũ trong bài thử) trên cùng dữ liệu, cả Bình hòa; không menu → `[]`.
- A3: Chromium 390 — POS giả có `the_chat`: kết quả Khí hư + Trên 80% → lưới món có món gắn Khí hư (tên không khớp từ khoá), không có món gắn thể khác; menu không the_chat → vẫn thấy món ghép tên (dự phòng).
- K5 (luồng hợp lệ không bị chặn): menu có the_chat một phần → món không gắn thể không bị gợi ý nhưng ghi nhận đúng ý phiếu (quyết định 2); `KeHoach` / `TienIch` không đổi (grep).
- `dot_bien_tay.js`: bỏ dự phòng · dùng tên khi đã có the_chat · không lọc món hết · không bỏ combo · nhận mã lạ.
