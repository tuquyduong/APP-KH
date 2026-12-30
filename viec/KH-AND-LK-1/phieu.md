# KH-AND-LK-1 — quyền `use_as_origin` cho App Android
<!-- Chat App KH, 31.12.2026. Android xin ở YEU_CAU_ANDROID_GUI_APPKH_29122026.md mục 2; chủ quán 31.12 03:04 "soát lại rồi gộp". -->
## Hành vi
- `public/.well-known/assetlinks.json`: mục `com.tuquyduong.app` thêm `delegate_permission/common.use_as_origin` (Google: https://developer.chrome.com/docs/android/post-message-twa). Không có quyền này thì Chrome không cho App Android nói chuyện với web, nhắc việc trong máy không chạy.
- Giữ `handle_all_urls` và mọi vân tay đang có. Chỉ cấp cho `com.tuquyduong.app`.
- `CLAUDE.md` §8 ghi hai khoá trên máy của KH-AND-2: `kh_may_nhac_android`, `kh_an_dai_dung_gio`.
## Ảnh hưởng
ĐỔI: App Android bản 1.1.0 trở lên nối được với web. GIỮ NGUYÊN: App 1.0.1, đăng nhập vân tay (Face ID / passkey không dùng quyền này), App iPhone, web.
## Phạm vi
public/.well-known/assetlinks.json
cong_cu/thu_KHANDROID1.js
CLAUDE.md
viec/KH-AND-LK-1/*
## Cấm
`src/`, `package.json`, `.github/`, `tu_chay/`, vân tay trong assetlinks.json.
## Thư viện mới
không
## Soát bảo mật
có
## Nghiệm thu
- A1 đúng hai quyền, đúng một App; thêm quyền khác hay App khác là đỏ.
- A2 danh sách vân tay y như trước.
- `--day-du`, hai cổng xanh.
## Câu hỏi
(không)
