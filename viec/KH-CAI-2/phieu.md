# KH-CAI-2 — mọi điện thoại đều bấm được "Cài App" (iPhone: App Store)
<!-- Việc thường [Th] (giao diện, không tiền / bảo mật). Chủ quán yêu cầu 07:54 17.12: "tất cả các loại điện thoại đều bấm được nút cài đặt để đưa ra màn hình (trừ iphone là tải từ appstore)". -->
## Mục tiêu (chỗ hở của KH-CAI-1, đọc src/caiApp.js loaiMay / nhanhTai, src/components/BangCaiApp.jsx)
1. Máy Huawei đời HarmonyOS mới (UA không có "Android": OpenHarmony / HarmonyOS / ArkWeb) → đi nhánh Android (có hộp cài thì 1 chạm, không thì hướng dẫn) — trước: "máy khác", không nút.
2. Trình duyệt trong app khác trên Android không ghi tên (`; wv)` — Shopee, Gmail, ngân hàng…) → bảng "Mở bằng trình duyệt để cài" như Zalo — trước: không nút.
3. iPhone đang mở trong Zalo / Facebook / Messenger… mà App đã có link App Store → bấm Cài App mở thẳng App Store (cả trang /tai quét QR bill) — trước: bảng hướng dẫn mở Safari.
4. Trang /tai: điện thoại trong Zalo / Facebook (Android) có nút "Cài App" (mở bảng mở bằng trình duyệt) — trước: không nút.
5. Android không có hộp cài 1 chạm: bảng hướng dẫn theo ĐÚNG trình duyệt đang dùng (chip "Bạn đang dùng …"; Samsung Internet, Huawei, Opera, Firefox có bước riêng; Chrome / Edge / Cốc Cốc giữ bước cũ; trình duyệt khác bước chung)
   + nút "Mở bằng Chrome để cài nhanh" (link intent Android, có đường lui) cho trình duyệt không cài 1 chạm được và cho Zalo / Facebook trên Android; tắt được ở /admin (`hien.cai.moChrome`).
6. Trang /cai-app (Android chưa có hộp cài) dùng cùng bước theo trình duyệt.
## Phạm vi
viec/KH-CAI-2/phieu.md
viec/KH-CAI-2/bang_chung_do.txt
viec/KH-CAI-2/trang_thai.md
viec/KH-CAI-2/doi_chieu_demo.md
src/caiApp.js
src/components/BangCaiApp.jsx
src/pages/CaiApp.jsx
src/pages/TaiApp.jsx
src/giaoDien/cai_app.css
src/noiDung/nd/caiApp.js
src/noiDung/quanTri.js
src/noiDung/nd/taiApp.js
cong_cu/thu_KHCAI2.js
cong_cu/thu_KHCAI1.js
cong_cu/thu_KHTAI1.js
cong_cu/no_chu_cung.txt
## Bài cũ đổi theo luật mới
<!-- KHÔNG miễn: bản sửa ĐỎ trên gốc, xanh trên nhánh. -->
- cong_cu/thu_KHCAI1.js — A1 "WebView Android của app khác → khong" → luật mới: → trinh-duyet-nho (mở bằng trình duyệt để cài).
- cong_cu/thu_KHTAI1.js — A2 "WebView Android / Zalo / Facebook → khac (không nút cài)" → luật mới: điện thoại trong app → `nho` (có nút Cài App); iPhone trong app + có link → ios-appstore; máy tính vẫn khac.
## Soát vòng 1 (KHÔNG ĐẠT) — sửa
- Một hàm `moiMoChrome({ ua, loai })` quyết nút Mở bằng Chrome cho mọi màn: chỉ Android thật (có chữ "Android"), trình duyệt trong app CÓ TÊN (Zalo, Facebook…) hoặc trình duyệt không cài 1 chạm; KHÔNG HarmonyOS / iPhone / WebView không tên.
- HarmonyOS: chỉ Trình duyệt Huawei (HuaweiBrowser) vào nhánh Android; ArkWeb không tên → trình duyệt nhỏ; máy tính `(PC;` → khong.
- Nút Mở bằng Chrome khoá trong Chế độ sửa (NUT_KHOA_KHI_SUA). /tai nhánh nho có mã → hiện khối mã. /cai-app iPhone trong app có link tới muộn vẫn sang App Store.
## Nghiệm thu
- Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin (nhóm "Cài App" sẵn có — tới được qua Đi tới màn → Trang chủ / Tài khoản → Chữ của màn này / Tìm chữ). Khoá thêm ghi ở trang_thai.md.
- Thử tay: (1) Android Chrome mở tuquyduong.com → Cài App → hộp cài 1 chạm. (2) Android mở link trong Zalo → Cài App → "Mở bằng Chrome để cài nhanh". (3) iPhone mở link trong Zalo → Cài App → mở App Store.
