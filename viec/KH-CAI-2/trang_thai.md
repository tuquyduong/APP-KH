# KH-CAI-2 — trạng thái
- Mọi điện thoại có nút Cài App: Huawei HarmonyOS mới vào nhánh Android; trình duyệt trong app Android (`; wv)`) → bảng Mở bằng trình duyệt; iPhone trong Zalo / Facebook + có link → App Store; /tai trong Zalo có nút; Android không hộp cài → bước theo trình duyệt + nút Mở bằng Chrome.
- Máy tính: KHÔNG đổi (ngoài phạm vi — chủ quán: khách chủ yếu dùng điện thoại).
- Khoá mới (nhóm "Cài App", tới được ở /admin: Đi tới màn → Trang chủ / Tài khoản → Chữ của màn này / Tìm chữ): cai.and.chip, cai.and.ghiChu, cai.and.moChrome, cai.and.moChrome.phu, hien.cai.moChrome,
  cai.td.{chrome,edge,coccoc,samsung,huawei,xiaomi,opera,firefox,uc}.ten, cai.td.{samsung,huawei,opera,firefox,chung}.{b1,b2}.
- Bài trình duyệt chạy thật ở máy (Chromium): thu_KHCAI2 50/0 · thu_KHCAI1 120/0 · thu_KHTAI1 78/0. npm test (KHONG_TRINH_DUYET=1) 175/0.
- Nút "Mở bằng Chrome" chỉ ở Android thật, trong Zalo / Facebook / Messenger / Instagram / TikTok / Line hoặc trình duyệt không cài 1 chạm (Opera, Firefox, Xiaomi, UC…) — một hàm `moiMoChrome`. App không tên (Shopee, ngân hàng…) và HarmonyOS: không nút (link intent có thể báo trang lỗi).
- Chưa thử được trên máy thật: nút "Mở bằng Chrome" trong Zalo Android (Zalo có cho mở link intent không) — chủ quán thử tay; không được thì tắt `hien.cai.moChrome` ở /admin, khách vẫn có 3 bước + Sao chép đường link.
- Thử tay: (1) Android Chrome → Cài App → hộp cài 1 chạm. (2) Android, mở tuquyduong.com trong Zalo → Cài App → "Mở bằng Chrome để cài nhanh". (3) iPhone, mở link trong Zalo → Cài App → App Store.

## Soát độc lập vòng 1 (agent riêng, 17.12) — KHÔNG ĐẠT (báo cáo chép nguyên ý, rút gọn câu)
LỖI TÌM ĐƯỢC:
1. BangCaiApp.jsx:133 — bảng trình duyệt nhỏ hiện nút Mở bằng Chrome khi laAndroidUa (gồm OpenHarmony/HarmonyOS/ArkWeb) → Zalo trên HarmonyOS mới hiện link intent Android dù máy không chạy được / không có Chrome; luật nút nằm 3 chỗ 3 kiểu — K5 + K4.
2. caiApp.js:12, :45 — app khác trên HarmonyOS (ArkWeb không `; wv)`) thành android-khac + chip "Trình duyệt Huawei"; máy tính "(PC; OpenHarmony" thành android-khac → máy tính hiện dải — K5.
3. thu_KHCAI2.js:84 (B2) — khớp chuỗi suông: đột biến `{false && laAndroidUa(...) && <NutMoChrome />}` vẫn xanh; :77 gọi duongMoChrome không kiểm có hàm → trên gốc bài dừng giữa chừng, nhóm B chưa từng đỏ — K3.
4. quanTri.js:14 — NUT_KHOA_KHI_SUA thiếu cai.and.moChrome: Chế độ sửa chạm nút sẽ rời /admin — K4 (§11).
5. so_anh/* chỉ 390×844, thiếu 360 / 430 và ảnh tô lệch (§5).
6. BangCaiApp.jsx:49 + cai.td.*.b1/b2 — bước riêng không in đậm tên nút, lệch mẫu KH-CAI-1; doi_chieu nói "không đổi chữ" — nit.
NGHI NGỜ: intent trong MỌI WebView Android (app không tên có thể báo ERR_UNKNOWN_URL_SCHEME); Zalo iPhone mở apps.apple.com có thể ra trang web App Store trong Zalo; /cai-app iPhone trong app + link tới muộn kẹt ở bảng; /tai nhánh nho không hiện mã hoá đơn → sang Chrome mất mã; chữ menu từng trình duyệt chưa có nguồn; KHCAI1/KHTAI1 bản trình duyệt người soát không chạy lại.
NGHIỆM THU: 5/8 · thiếu: MT3 (/tai chưa bấm sang App Store), MT5 (chưa ca tắt nút ở /admin; nút sai cho HarmonyOS), NT2 (thử tay chủ quán).
BÀI HỌC: một hàm thuần quyết "có mời mở Chrome" + ca phủ định; ca tĩnh phải neo đầu biểu thức / chuyển thành ca hàm thuần và kiểm hàm tồn tại trước khi gọi; nới regex nhận máy phải liệt kê mọi ngữ cảnh cùng chuỗi; nút rời trang mới phải vào NUT_KHOA_KHI_SUA ngay trong việc.

## Sửa sau soát vòng 1
- (1)(nghi WebView) `moiMoChrome({ ua, loai })` ở caiApp.js — MỘT chỗ; NutMoChrome tự gọi, 3 chỗ dùng chỉ truyền `loai`. Chỉ Android thật; trình duyệt nhỏ CÓ TÊN; WebView không tên / HarmonyOS / iPhone → không. Ca A6 (6 có, 14 không) + C5 Zalo HarmonyOS.
- (2) HarmonyOS: chỉ HuaweiBrowser vào nhánh Android; ArkWeb không tên → trinh-duyet-nho; "(PC;" → khong. maTrinhDuyet 'huawei' chỉ khi HuaweiBrowser. Ca A2.
- (3) A0 kiểm đủ hàm trước (gốc: 0 đạt · 26 hỏng từng ca); B2 neo nguyên câu điều kiện trong NutMoChrome + cấm `&& <NutMoChrome` / nenMoChrome / laAndroidUa ở màn (đột biến `{false && …}` giờ đỏ).
- (4) 'cai.and.moChrome' vào NUT_KHOA_KHI_SUA (CheDoSua chặn click ở pha bắt — preventDefault chặn cả thẻ a). Ca B2.
- (5) Ảnh 360 / 390 / 430 cho 7 cảnh + ghép; không ảnh tô lệch vì demo không có khối (ghi ở doi_chieu_demo.md).
- (6) Giữ một câu một ô (cố ý, đơn giản) — doi_chieu_demo.md ghi rõ khác mẫu.
- (nghi) /cai-app: iPhone trong app tính là `ios` → link tới muộn vẫn sang App Store (đọc code CaiApp.jsx:17–21; ca C8 chỉ phủ trường hợp link có sẵn — chưa có ca giả lập link tới muộn). /tai nhánh nho có mã → hiện khối mã (ca C7). /tai Zalo iPhone bấm → App Store (ca C7). Tắt hien.cai.moChrome → nút mất (ca C3).
- Còn lại cho thử tay: Zalo iPhone mở apps.apple.com ra app App Store hay trang web (trang web vẫn có nút "Xem trong App Store"); Zalo Android có chạy link intent không.
- Chạy lại: thu_KHCAI2 26/0 tĩnh · 50/0 Chromium; thu_KHCAI1 120/0; thu_KHTAI1 78/0; npm test 175/0.

## Soát độc lập vòng 2 (cùng agent, 17.12) — ĐẠT
- 6 lỗi vòng 1 đã sửa thật (file:dòng), không lỗi mới; 6 đột biến tĩnh đều làm đỏ ca tương ứng; thu_KHADMIN1 91/0, thu_KHCAI2 26/0 · 50/0, thu_KHTAI1 78/0, npm test 175/0; không dist/.
- Nit đã sửa: nhãn /admin `hien.tai.ma` ghi thêm nhánh Zalo / Facebook; lời ghi "ca C8 phủ link tới muộn" sửa lại cho đúng (chỉ đọc code).
- Nghi ngờ còn lại (thử tay / máy thật): UA thật của Trình duyệt Huawei trên HarmonyOS NEXT nếu KHÔNG có chữ "HuaweiBrowser" sẽ bị coi là trình duyệt trong app (bảo "mở bằng trình duyệt"); Zalo iPhone với apps.apple.com; Zalo Android với link intent.
- NGHIỆM THU 7/8 — còn thử tay của chủ quán.

## Cổng
- `node tu_chay/cong.js chay . 7fac819 HEAD viec/KH-CAI-2` (bản sạch /tmp, npm ci, KHONG_TRINH_DUYET=1): CỔNG CHẠY ĐẠT.
HEAD ĐÃ KIỂM: d00807dbcde4d6333c8f2292b19206d3cd39c680
