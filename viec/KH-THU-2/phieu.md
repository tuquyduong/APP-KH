# KH-THU-2 — Bài thử không phụ thuộc lịch sử git + khung thử chung nạp đủ CSS của trang

<!-- Chat App KH soạn 03.12.2026 14:30. **Sonnet**, KHÔNG chờ duyệt kế hoạch. Chủ quán 03.12 13:02 mở làn A (thư POS `YEU_CAU_POS_GUI_APPKH_03122026.md`).
     Nguồn: sổ KH-THU-2 (13.11 từ Câu hỏi 4 KH-THE-1; 01.12 từ soát KH-MK-1). CHỈ đổi `cong_cu/**` — KHÔNG đổi code App.
     Đọc CLAUDE.md §9, `tu_chay/cong.js` (A11, HOC-1 "## Bài thử cũ sửa", cây gốc dựng bằng `git archive` → KHÔNG có .git), `cong_cu/thu_KHND3e.js` (B1, dòng ~95–115),
     `cong_cu/thu_KHMUA1b.js` (`dungMay`, dòng ~189–205: chỉ nạp CSS khai trong `src/main.jsx`), mọi `cong_cu/thu_*.js` gọi `require('./thu_KHMUA1b')` hoặc tự dựng App. -->

## Mục tiêu
Bài thử phải chạy đúng ở MỌI nơi cổng chạy: cây gốc của cổng (`git archive`, không có lịch sử) và cây PR. Hiện `thu_KHND3e` B1 đọc lịch sử git (commit "PHIEU: KH-ND-3e") →
trên cây không có .git ca B1 hỏng oan, làm mục "## Bài thử cũ sửa" không dùng được. Khung thử chung chỉ nạp CSS khai ở `main.jsx` → trang / thành phần tự nhập CSS
(`the_hang.css`, `vi_tien.css`…) mất kiểu trong ảnh bài thử (vd `pin-bat-buoc_*.png` màn "Đã nạp") dù App thật đúng → ảnh soát sai.

## Nghiệm thu
- A1 `cong_cu/thu_KHND3e.js` B1: bỏ MỌI lời gọi git. Thay bằng hằng số / tệp mẫu trong kho: chép một lần (bằng tay, lúc làm việc này) nguồn `src/datDon.js` ở commit "PHIEU: KH-ND-3e"
  và ở commit KH-ND-3e cuối vào `cong_cu/mau/KHND3e_datDon_goc.js.txt` + `..._cuoi.js.txt` (hoặc chỉ lưu đúng phần ca cần: danh sách tên hàm xuất + lời gọi api.js + dòng bỏ / thêm), rồi
  so như cũ. Ý nghĩa ca giữ NGUYÊN (bỏ dòng có chữ; cây hiện tại ⊇ tên hàm + lời gọi api.js của bản gốc). Số ca không giảm.
- A2 Rà MỌI `cong_cu/thu_*.js` (và tệp trợ giúp chúng `require`): không còn `spawnSync('git'` / `execSync('git` / `execFileSync('git'` hay đọc `.git/`. Tìm thấy thêm → sửa cùng cách,
  ghi danh sách vào `trang_thai.md`.
- A3 Khung thử chung (`thu_KHMUA1b.dungMay` và mọi khung tự dựng App tương tự — rà, ghi danh sách): nạp CSS GIỐNG App thật — mọi `import '….css'` mà bản dựng esbuild đi qua
  (main.jsx + trang + thành phần), đúng THỨ TỰ esbuild gặp. Cách gợi ý: để esbuild xuất CSS (loader css + `outdir`/`write:false`) thay cho `loader: { '.css': 'empty' }` + đọc tay main.jsx.
  Ảnh `pin-bat-buoc_*` màn "Đã nạp" có kiểu như App thật (so với ảnh `npm run dev` / bản dựng `vite build`).
- A4 Các bài cũ vẫn XANH trên main (chạy `--day-du`); ảnh thay đổi vì thêm CSS thì liệt kê từng ảnh + lý do ("trước thiếu CSS X") vào `trang_thai.md`. Không ca nào bị bỏ / nới.

## Kiểm
- K1 Bài MỚI `cong_cu/thu_KHTHU2.js` (thuần, không trình duyệt): (a) quét `cong_cu/thu_*.js` + tệp chúng nạp: 0 lời gọi git / 0 đọc `.git`; (b) chạy `thu_KHND3e.js` với
  `KHONG_TRINH_DUYET=1` trong một bản sao của kho KHÔNG có `.git` (chép cây bằng fs, bỏ `.git` + `node_modules` → nối node_modules bằng symlink) → thoát 0;
  (c) CSS khung thử: danh sách CSS khung nạp ⊇ mọi `import '*.css'` trong `src/**/*.{js,jsx}` (đọc nguồn). Đỏ trên gốc (a và c đỏ).
- K2 Đột biến tay `viec/KH-THU-2/dot_bien_tay.js` ≥ 3, mỗi cái ĐỎ: trả lại một lời gọi git vào thu_KHND3e · khung bỏ một tệp CSS trang · tệp mẫu A1 sai một tên hàm.
- K3 `npm test`, `--day-du` (Chromium), cổng `tinh` + `chay` ĐẠT; `bang_chung_do.txt` (SỐ CA thu_KHTHU2), `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>`.

## Phạm vi
- viec/KH-THU-2/**
- cong_cu/thu_*.js
- cong_cu/mau/**
- cong_cu/no_chu_cung.txt

## Bài thử cũ sửa
- cong_cu/thu_KHND3e.js — B1 đọc tệp mẫu thay cho lịch sử git (cùng ý nghĩa ca)
- cong_cu/thu_KHMUA1b.js — khung thử chung nạp đủ CSS như App thật (không đổi ca)

## Ngân sách
~150 dòng thử + tệp mẫu. **Phương án đơn giản nhất đã xét:** chép dữ kiện git cần so thành tệp mẫu một lần; CSS lấy từ chính esbuild (không đọc tay import). Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## KHÔNG làm
- Không đổi code App (`src/**`, `public/**`, `index.html`). Không đổi `kiem_tra_truoc_khi_giao.js`, `tu_chay/**`, `package.json`.
- Không nới / bỏ ca của bài cũ; không đổi ý nghĩa ca B1.

## Cấm
- KHÔNG sửa ngoài Phạm vi. Chỉ push `git push -u origin viec/KH-THU-2`. Không đụng `main`, không merge, không tạo PR.
