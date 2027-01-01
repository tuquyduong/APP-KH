# Hợp đồng cầu nối App web ↔ phần riêng App Android (AND-2)

PHIEN_BAN: 1
CHU: chat Android (kho `tuquyduong/APP-KH-ANDROID`, tệp này). App KH làm phần web theo đây ở nhánh `viec/KH-AND-2`; muốn đổi thì gửi thư.
NGUON: `thiet_ke/HOP_DONG_CAU_NOI_IOS.md` (kho App khách). Tên hàm, tham số, dạng trả về, mã lỗi GIỐNG iPhone; chỉ khác đường đi của tin.

## 0. Nguyên tắc
1. Phần riêng KHÔNG giữ tiền, điểm, giá, khách, đơn, phiên đăng nhập; không gọi `/api/kh`. Lịch nhắc do App web tính (`src/nhacMay.js`), phần riêng nhận danh sách rồi đặt.
2. Tên việc, tiếng ghi âm KHÔNG rời điện thoại, không vào nhật ký máy.
3. Không có cửa (Chrome cũ, trình duyệt khác, mở bằng web thường) thì App web chạy y như hôm nay và nói rõ là máy này chưa tự nhắc được. Không im lặng coi như đã đặt.

## 1. Đường đi
- Trang tải xong thì Chrome gửi cho trang một `message` có `event.ports[0]`. App web chỉ nhận cửa khi `event.origin` bằng NGUYÊN CHUỖI một trong hai tên: `android-app://tuquyduong.com/com.tuquyduong.app` (Chrome cũ) hoặc `android-app://tuquyduong.com` (Chrome mới). Vì tên mới không có mã gói, `assetlinks.json` chỉ được cấp `use_as_origin` cho `com.tuquyduong.app`.
- Trang tải lại, hay từ trang khác quay về: có cửa MỚI, cửa cũ bỏ. Luôn dùng cửa tới sau cùng.
- **Chào trước, việc sau:** có cửa rồi, web gọi `thongTinKhung`; nửa giây chưa có trả lời thì gọi lại với `so` mới, tối đa 20 lần. Có trả lời rồi mới gọi hàm khác.
  Lý do (đo được): Chrome đưa cửa cho web trước khi nối xong sang phần riêng, tin gửi ngay lúc đó mất mà không báo gì.
- Đợi quá 5 giây không có cửa, hoặc chào đủ 20 lần không ai trả lời, mà đang chạy trong App Android: hiện nút "Nối lại". Khách CHẠM thì mở
  `intent://tuquyduong.com/<đường dẫn đang đứng>#Intent;scheme=https;package=com.tuquyduong.app;end`. Trang sẽ tải lại từ đầu, nên phải lưu việc của khách TRƯỚC khi gọi.
- **Có cửa rồi vẫn có thể mất phần riêng**: cửa cũ không báo gì, tin gửi đi không ai trả lời. Khách buộc dừng App thì Android bỏ luôn nhắc đang chờ. Máy đổi nền sáng / tối lúc App đang mở (khách đổi, tới giờ, hay Tiết kiệm pin tự bật) thì chỉ mất cửa, nhắc đã đặt vẫn kêu.
  Nên mỗi lần trang hiện ra lại (`visibilitychange`) và mỗi khi gặp `HET_GIO`, web chào lại như trên; chào đủ 20 lần không ai trả lời thì hiện nút "Nối lại". Nối lại xong là nhắc cũ tự hẹn lại.
- **Trang tải lại trong cùng một ô có thể KHÔNG có cửa nữa**, tuỳ đời Chrome: máy thiếu bộ nhớ dọn trang đang nằm nền rồi Chrome tự tải lại. Khi đó: đợi quá 5 giây thì hiện "Nối lại" như trên.
  Khách chạm "Nối lại" là có cửa trở lại (đo trên Android 8, 10, 13 đến 16, Chromium 138 và 162; App mở từ đầu là một mã phiên mới, xem `CauNoiWeb.maPhienDeMoTrang`).
- Phần riêng chỉ nhận tin do đúng trình duyệt đang giữ trang giao, và Chrome chỉ giao tin của `https://tuquyduong.com`.
- Trên web thật, `assetlinks.json` phải có thêm quyền `delegate_permission/common.use_as_origin` thì Chrome mới mở cửa.

## 2. Dạng tin (chữ JSON, một tin một việc)
| Chiều | Dạng |
|---|---|
| web gọi | `{ "tqd": 1, "so": 12, "ham": "dongBoNhacMay", "du_lieu": { … } }` · `so` là số nguyên từ 1, mỗi lời gọi một số |
| máy trả | `{ "tqd": 1, "so": 12, "ket": { … } }` hoặc `{ "tqd": 1, "so": 12, "loi": "<MÃ>" }` |
- Mỗi lời gọi đúng dạng được trả lời ĐÚNG MỘT lần. Web chưa thấy trả lời trong 5 giây thì coi là `HET_GIO`.
- Tin không phải JSON, thiếu `tqd: 1`, `so` sai, thiếu `ham`, hoặc dài quá 100.000 chữ: bỏ, KHÔNG trả lời.
- `ham` lạ: trả `KHONG_CO_PLUGIN`. `du_lieu` sai: trả `LOI`, không làm nửa vời.

## 3. Các hàm
| Hàm | `du_lieu` → `ket` | Có từ |
|---|---|---|
| `thongTinKhung` | `{}` → `{ cau_noi: 1, he: "android", phien_ban_app: "1.1.0", ham: ["thongTinKhung", …] }` · `ham` là các hàm bản này làm được | Bước 2 |
| `dongBoNhacMay` | `{ ds: [{ id, tieu_de, noi_dung, luc, duong_dan, am_thanh?, lan? }] }`, tối đa 60 → `{ da_dat: n, thieu_tieng?: [am_thanh], tieng_tat?: [am_thanh] }`. Thay TOÀN BỘ nhắc cũ; `ds` rỗng là xoá hết (đăng xuất, đổi khách). Xem 3.1 | Bước 3 |
| `quyenNhacMay` | `{}` → `{ quyen: "cho_phep" \| "chua_cho", dung_gio: bool, bi_han_che: bool }`. Xem 3.2 | Bước 4 |
| `moCaiDatApp` | `{ muc: "thong_bao" \| "dung_gio" \| "app" }` → `{ da_mo }`; `muc` khác → `LOI` | Bước 4 |
| `luuTiengNhac` | `{ id, phan, tong_phan, du_lieu }` → `{ am_thanh, giay }` ở phần cuối, `{ nhan: phan }` ở các phần trước. Phải chia phần vì một tin tối đa 100.000 chữ. Xem 3.3 | Bước 5 |
| `xoaTiengNhac` | `{ id }` hoặc `{ tat_ca: true }` → `{ da_xoa: n }`; thiếu cả hai → `LOI` | Bước 5 |
Mã lỗi: `KHONG_CO_PLUGIN` · `TU_CHOI` · `HET_GIO` · `KHONG_HO_TRO` · `LOI`, nghĩa như hợp đồng iPhone mục 3.
- `luc`: `YYYY-MM-DDTHH:mm` hoặc `YYYY-MM-DDTHH:mm:ss`, **giờ Việt Nam** (App web tính theo giờ POS). Phần riêng đổi sang mốc thời gian ở một chỗ, máy đặt múi giờ nào cũng kêu đúng giờ Việt Nam.
- `duong_dan`: bắt đầu bằng `/`, không bắt đầu bằng `//`.

### 3.1 `dongBoNhacMay`
- Một mục sai là trả `LOI` cho cả danh sách, nhắc đang có giữ nguyên. `id` là số nguyên dương, cùng nhắc thì cùng `id` mọi lần gửi.
- Khách chưa cho phép hiện thông báo, hoặc tắt riêng nhóm "Nhắc việc" (khi đó nhắc có tiếng riêng vẫn kêu): trả `TU_CHOI`, nhưng danh sách VẪN được giữ; khách cho phép sau đó là nhắc chạy, không phải gửi lại.
- `ds` rỗng: bỏ mọi nhắc, xoá luôn thông báo nhắc việc đang hiện, xoá sổ. `ds` rỗng KHÔNG bao giờ trả `TU_CHOI`, kể cả khi khách chưa cho phép thông báo: web dựa vào đó để biết đã xoá xong. Web phải gọi khi Đăng xuất và khi khách khác đăng nhập.
- Nhắc cùng `id` và `luc` mà máy vừa báo thì không báo lại. Nhắc đã tới giờ mà máy chưa kịp báo thì báo trước khi thay danh sách (trừ khi `ds` rỗng).
- Khách chạm thông báo: App mở thẳng `duong_dan` như mở một liên kết, KHÔNG có hàm `khiChamNhac` như iPhone.
- Độ trễ do Android quyết định khi chưa có quyền giờ chính xác: khách hay mở App thì nhiều nhất khoảng 10 phút; App vài ngày không mở thì có thể tới 1 giờ, tệ hơn nếu Android xếp App vào nhóm bị hạn chế mà trong ngày có nhiều nhắc.
  Có quyền giờ chính xác (Bước 4) thì đúng giờ; riêng Android 9 đến 11, App lâu không mở thì máy hẹn kiểu báo thức cho khỏi bị giữ, trên thanh trạng thái có biểu tượng báo thức. Máy tắt lúc tới giờ thì báo sau khi mở máy và mở khoá lần đầu; lỡ quá 24 giờ thì thôi.

### 3.2 Quyền
- KHÔNG có hàm `xinQuyenNhacMay` như iPhone. Khách bấm "Nhắc tôi" thì web gọi `Notification.requestPermission()`: trình duyệt mới hiện hộp hỏi của chính App, một quyền dùng chung cho thông báo đơn và nhắc việc.
- **Web trả `granted` KHÔNG có nghĩa nhắc việc chạy được.** Đo trên trang thật: Chromium 162 hiện hộp hỏi của App; Chrome 124 hiện hộp hỏi riêng của trang, khách bấm Cho phép mà App vẫn chưa được phép. Nên xong hộp hỏi thì web BẮT BUỘC gọi lại `quyenNhacMay`; còn `chua_cho` thì mời mở mục `thong_bao`.
- `chua_cho` gồm cả "chưa hỏi" lẫn "đã từ chối" lẫn "khách tắt riêng nhóm Nhắc việc": phần riêng không phân biệt được. Web xem thêm `Notification.permission`: còn `default` thì hỏi, `denied` hay đã `granted` mà vẫn `chua_cho` thì chỉ khách mở `moCaiDatApp` mục `thong_bao`.
- `dung_gio: false`: vẫn nhắc, nhưng có thể trễ như mục 3.1. Đây là tuỳ chọn, web chỉ mời, không bắt; mở bằng mục `dung_gio`.
- `bi_han_che: true`: khách (hoặc máy) đã cấm App chạy nền, nhắc bị giữ tới khi mở App. Web phải nói rõ và chỉ khách mở mục `app`.
- `moCaiDatApp` trả `da_mo: false`: phần riêng vừa bị máy tắt nên Android không cho mở màn khác. Web mời khách chạm "Nối lại" (mục 1) rồi bấm lại. `da_mo: true` mà sau 2 giây trang vẫn đang hiện (`document.visibilityState`) thì hiện chữ chỉ đường: Cài đặt › Ứng dụng › Tứ Quý Đường.
- Khách tắt giờ chính xác thì Android tắt luôn phần riêng: cửa cũ im, web gặp `HET_GIO` thì chào lại từ đầu. Nhắc đang chờ KHÔNG mất, nhưng có thể trễ tới một giờ cho tới lần mở App kế tiếp.

### 3.3 Chuông của bạn
- `luuTiengNhac`: `id` là mã tiếng của web (`[A-Za-z0-9_-]`, 1 đến 40 chữ), mỗi lần ghi một mã MỚI. Web cắt tệp ghi âm thành từng đoạn tối đa 72.000 byte, đổi TỪNG đoạn sang base64 rồi gửi lần lượt `phan` 1, 2… tới `tong_phan`, phần trước có trả lời mới gửi phần sau. Máy chỉ nhận MỘT tiếng một lúc: tiếng này xong mới gửi tiếng khác.
  Phần cuối trả `{ am_thanh: "tqd_tieng_<id>", giay }`: `am_thanh` này KHÁC tên của iPhone (không có đuôi `.caf`), web dùng đúng chữ máy trả.
- Gặp `HET_GIO`, hoặc `LOI` ở phần 2 trở đi (phần riêng vừa bị tắt giữa chừng): gửi lại từ phần 1, ĐÚNG MỘT lần. `LOI` ở phần 1, `KHONG_HO_TRO`, hay hỏng lần hai: thôi, báo khách. **Trước mỗi phần web phải xem lần lưu này còn hiệu lực không**: khách vừa đăng xuất hay xoá tiếng thì bỏ hẳn, không thì tiếng của khách trước quay lại máy sau khi đã xoá hết.
- Tối đa 10 tiếng (web tự chặn trước), mỗi tiếng 30 giây và 1.500.000 byte; quá thì `LOI`. Không đọc được âm thanh: `KHONG_HO_TRO`. Bị từ chối thì tiếng đang có không đổi.
- Nhắc có `am_thanh` thì kêu tiếng đó; không có thì ĐỪNG gửi trường này (gửi `null` là `LOI` cả danh sách, `lan` cũng vậy). `dongBoNhacMay` trả kèm, chỉ khi có:
  `thieu_tieng`: máy không còn tiếng (khách cài lại App mà web còn bản ghi), nhắc vẫn chạy bằng chuông thường; web gửi lại các tiếng đó bằng `luuTiengNhac`, không phải gửi lại danh sách.
  `tieng_tat`: khách đã tắt nhóm của tiếng đó trong Cài đặt nên nhắc dùng nó KHÔNG hiện; web nói rõ và mời mở `moCaiDatApp` mục `thong_bao`.
- `lan`: số lần kêu, 1 đến 3, không có là 1. Web gửi MỘT nhắc cho một mốc, KHÔNG tách thành ba nhắc như iPhone: máy tự kêu lại trên cùng một thông báo sau 30 giây (chưa có giờ chính xác thì tới khoảng 50 giây). Khách chạm hay gạt bỏ, web gửi danh sách mới, hay máy khởi động lại thì thôi kêu.
  Chỉ kêu MỘT lần khi Android cho ít suất gọi dậy, phải dành cho nhắc sau: máy ngủ sâu hoặc bật Tiết kiệm pin mà chưa có giờ chính xác; App lâu không mở; App chỉ còn hay dùng vừa mà trong một giờ tới có nhắc khác. Android 11 trở xuống: ngủ sâu hay Tiết kiệm pin là một lần, kể cả khi `dung_gio: true`; Android 9 chỉ kêu lại khi khách vừa dùng App; Android 5 luôn một lần.
- `xoaTiengNhac` có `id`: xoá một. `tat_ca: true`: xoá HẾT, web phải gọi khi Đăng xuất, khi khách khác đăng nhập, khi xoá dữ liệu Kế hoạch (`dongBoNhacMay` với `ds` rỗng KHÔNG xoá tiếng, vì khách có thể chỉ tạm hết việc). Từ Android 8, thông báo đang hiện bằng tiếng vừa xoá cũng bị gỡ.
- Từ Android 8, mỗi tiếng là một nhóm "Nhắc việc, chuông của bạn" trong Cài đặt của máy, có sau lần kêu đầu; khách tắt nhóm nào thì nhắc dùng tiếng đó không hiện. Điện thoại để im lặng hay Không làm phiền thì theo điện thoại.
- Tiếng nằm trong phần riêng của App. App khác không đọc được, trừ App mà khách đã tự cho quyền "Truy cập thông báo" (vòng tay, xe hơi…): Android tự đưa cho App đó.
