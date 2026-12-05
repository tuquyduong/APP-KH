# KH-AASA-1 — Tệp apple-app-site-association: link tuquyduong.com mở thẳng App iPhone (trừ /admin)

<!-- Chat App KH soạn 04.12.2026 10:30. **Sonnet**, KHÔNG chờ duyệt kế hoạch. Thư chat iPhone `claude/YEU_CAU_IOS_GUI_APPKH_04122026.md` (10:10): Apple duyệt tài khoản
     nhà phát triển 04.12 — Team ID `H63NR49G2U`, bundle `com.tuquyduong.app`. Khung iPhone khai `applinks:tuquyduong.com` trong bản nộp 07.12 (IOS-4). Không có tệp thì link
     vẫn mở bằng Safari như nay — không hỏng gì. GỘP tối CN 06.12 cùng lô iPhone (WEB-1 → WEB-4 → WEB-2), sau khi tên miền đã chuyển (tối T6 04.12, KH-CF-1).
     Việc nhỏ, chỉ 2 tệp tĩnh + 1 bài thử. Đọc CLAUDE.md §9, `public/_headers`, `vite.config.js` (publicDir), `kiem_tra_truoc_khi_giao.js` (bước dựng). -->

## Mục tiêu
Khách đã cài App iPhone bấm link `https://tuquyduong.com/...` (từ Zalo, tin nhắn, mã QR) → mở thẳng App iPhone đúng màn đó, thay vì mở Safari. Trang `/admin` luôn mở bằng trình duyệt.
Trên Android / máy tính / iPhone chưa cài App: không đổi gì.

## Nghiệm thu
- A1 Tệp MỚI `public/.well-known/apple-app-site-association` (KHÔNG đuôi `.json`), nội dung ĐÚNG (giữ chữ có dấu trong `comment`, mã UTF-8, cách thụt 2 dấu cách):
```json
{
  "applinks": {
    "details": [
      {
        "appIDs": ["H63NR49G2U.com.tuquyduong.app"],
        "components": [
          { "/": "/admin*", "exclude": true, "comment": "trang quản trị không mở trong App" },
          { "/": "/*" }
        ]
      }
    ]
  }
}
```
- A2 `public/_headers` THÊM khối (giữ nguyên mọi khối cũ, thứ tự cũ):
```
/.well-known/apple-app-site-association
  Content-Type: application/json
```
- A3 Bản dựng (`vite build`) chép tệp sang `dist/.well-known/apple-app-site-association` (byte y hệt) và `dist/_headers` có khối A2. Nếu Vite KHÔNG chép thư mục bắt đầu bằng dấu chấm thì
  ghi `## Câu hỏi` (không tự sửa `vite.config.js`).
- A4 K5 — luồng hợp lệ KHÔNG đổi: không tệp code App nào đổi; `sw.js` không đổi (Apple tải tệp qua CDN của Apple, không qua sw); các khối `_headers` cũ giữ nguyên.

## Kiểm
- K1 Bài MỚI `cong_cu/thu_KHAASA1.js` (thuần, chạy `KHONG_TRINH_DUYET=1`): tệp có, không đuôi, ≤ 128 KB, JSON hợp lệ, đúng cấu trúc A1 (`appIDs` đúng MỘT chuỗi `H63NR49G2U.com.tuquyduong.app`;
  thành phần ĐẦU loại `/admin*` (`exclude: true`), thành phần SAU là `/*`); `_headers` có khối A2 (dòng đường dẫn + dòng `Content-Type: application/json` thụt 2 dấu cách) và vẫn có đủ khối
  cũ (`/sw.js`, `/index.html`, `/`, `/assets/*`); nếu có `dist/` thì tệp trong `dist/.well-known/` y hệt tệp nguồn. Đỏ trên gốc.
- K2 `viec/KH-AASA-1/dot_bien_tay.js` ≥ 4, mỗi cái ĐỎ: sai Team ID · bỏ `exclude` của `/admin*` · đặt `/*` trước `/admin*` · thêm đuôi `.json` · bỏ dòng Content-Type.
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay` (KHONG_TRINH_DUYET=1) ĐẠT; `bang_chung_do.txt` (SỐ CA), `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>`. Ghi vào `trang_thai.md` bước thử
  tay sau khi gộp + tên miền đã chuyển: `curl -sI https://tuquyduong.com/.well-known/apple-app-site-association` → `200`, `content-type: application/json`, không `location:`.

## Phạm vi
- viec/KH-AASA-1/**
- public/.well-known/apple-app-site-association
- public/_headers
- cong_cu/thu_KHAASA1.js
- cong_cu/thu_KHPWA1.js
- cong_cu/no_chu_cung.txt

## Bài thử cũ sửa
- cong_cu/thu_KHPWA1.js — ca A5 (khoá `public/_headers` "đúng 4 luật, không thừa"): thêm vào bảng `mong` (khoảng dòng 263) khoá `/.well-known/apple-app-site-association` → `Content-Type: application/json`; đổi chữ ca thành "đúng 5 luật"; ca vẫn bắt luật thừa lạ khác, số ca không đổi — theo A2 phiếu này (chủ quán duyệt Câu hỏi của máy, 04.12; làm đúng đề xuất trong `viec/KH-AASA-1/trang_thai.md`)

## Ngân sách
2 tệp tĩnh + ~80 dòng thử. **Phương án đơn giản nhất đã xét:** tệp tĩnh trong `public/`, Cloudflare Pages phục vụ thẳng; không cần hàm máy chủ. Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## KHÔNG làm
- Không đổi code App, `sw.js`, `vite.config.js`, `index.html`. Không thêm `webcredentials` (tự điền mật khẩu) — để chat iPhone hẹn sau nếu cần.
- Không đổi Cloudflare (chủ quán làm theo hướng dẫn chuyển tên miền).

## Cấm
- KHÔNG sửa ngoài Phạm vi. Chỉ push `git push -u origin viec/KH-AASA-1`. Không đụng `main`, không merge, không tạo PR.

<!-- Bản 2 (04.12): thêm thu_KHPWA1.js vào Phạm vi + mục "Bài thử cũ sửa" sau Câu hỏi của máy (A5 đỏ vì khối _headers mới). Làm tiếp từ bước sửa ca A5. -->
