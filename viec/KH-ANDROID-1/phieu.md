# KH-ANDROID-1 — liên kết tuquyduong.com ↔ App Android (Google Play)
<!-- Việc thường [Th]. Chủ quán chốt 09:05 17.12.2026: đưa App lên Google Play, đường tài khoản cá nhân (12 người thử × 14 ngày). -->
## Mục tiêu
1. `public/.well-known/assetlinks.json`: cho App Android `com.tuquyduong.app` (bọc tuquyduong.com, kho APP-KH-ANDROID) mở trang KHÔNG hiện thanh địa chỉ.
   Hiện có vân tay khoá tải lên; vân tay khoá ký App của Google Play thêm sau khi chủ quán tạo App trên Play Console (việc KH-ANDROID-2).
2. KHÔNG sửa `public/_headers`: tệp đuôi .json Cloudflare Pages tự trả `application/json` (tệp Apple không đuôi mới cần luật riêng); thu_KHPWA1 A5 giữ đúng 5 luật. Service worker đã để `/.well-known/` đi thẳng mạng (sw.js:18).
## Phạm vi
viec/KH-ANDROID-1/phieu.md
viec/KH-ANDROID-1/bang_chung_do.txt
viec/KH-ANDROID-1/trang_thai.md
public/.well-known/assetlinks.json
cong_cu/thu_KHANDROID1.js
## Nghiệm thu
- assetlinks.json đúng khuôn Google (mảng; relation handle_all_urls; android_app; package com.tuquyduong.app; vân tay SHA-256 dạng 32 cặp hex) — không giao diện, không chữ khách thấy.
- Sau khi gộp: mở https://tuquyduong.com/.well-known/assetlinks.json thấy đúng tệp (chat kiểm bằng Chrome).
