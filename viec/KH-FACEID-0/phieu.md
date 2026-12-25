# KH-FACEID-0 — AASA thêm `webcredentials` (Face ID tự điền mật khẩu trong App iPhone) + thư chat iPhone
<!-- Việc thường [Th] (hạ tầng tĩnh). Chủ quán 25.12 08:23: "Face ID có cần gửi yêu cầu gì cho chat iOS không?" — làm hết việc làm được. Model: Opus (chat làm thẳng). -->
## Mục tiêu
1. `public/.well-known/apple-app-site-association` thêm `"webcredentials": { "apps": ["H63NR49G2U.com.tuquyduong.app"] }` — applinks giữ nguyên (KH-AASA-1 từng hoãn khoá này "để chat iPhone hẹn sau").
2. Thư chat iPhone: thêm `webcredentials:tuquyduong.com` vào Associated Domains, dựng TestFlight, thử tự điền; nêu bậc 2 (passkey, sau khai trương).
## Phạm vi
public/.well-known/apple-app-site-association
cong_cu/thu_KHAASA1.js
thiet_ke/trao_doi/YEU_CAU_APPKH_GUI_IOS_25122026_FACEID.md
viec/KH-FACEID-0/phieu.md
viec/KH-FACEID-0/bang_chung_do.txt
viec/KH-FACEID-0/trang_thai.md
## Bài cũ đổi theo luật mới
- cong_cu/thu_KHAASA1.js — luật mới chủ quán 25.12: bỏ ca "không có khoá webcredentials", thêm ca webcredentials.apps đúng MỘT App ID + tệp chỉ hai khoá. Đỏ trên main (không dist: 17/2), xanh trên nhánh (19/0).
## Bài thử cũ sửa
(không)
## Nghiệm thu
- `node cong_cu/thu_KHAASA1.js` xanh; `--day-du` xanh (dist/ y hệt tệp nguồn).
- Không đổi code App.
- Thử (chat iPhone, sau TestFlight mới): đăng nhập trong App → lưu mật khẩu → đăng xuất → chạm ô mật khẩu → gợi ý tuquyduong.com → Face ID.
## Câu hỏi
(không)
