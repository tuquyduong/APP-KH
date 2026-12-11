# KH-THONG-BAO — trạng thái (máy làm việc của chat App KH, 11.12.2026 chiều)

## Kết quả
- Nhánh `viec/KH-THONG-BAO` — dựng từ main b5f3f22, rebase lên main **8024cfa** (sau KH-SO-DIA-CHI; xung đột duy nhất `viec/KH-THU-TONG-1/pos_gia.js` — giữ cả `soDiaChi` lẫn `hopTin`, cả hai dòng chuẩn hoá đường). Hợp đồng TẠM: "Ghi chú v48 — tin ưu đãi & tin quán, hộp tin, hai công tắc" (nhánh POS `viec/THONG-BAO-KM-1` d0ecf865 = thư
  `THONG_BAO_POS_GUI_APPKH_11122026.md` 11:45, chép ở `thiet_ke/trao_doi/`). Bước 3–4 (mã săn sale `GET /ma-san-sale`, Giờ vàng tự gửi) KHÔNG làm — chưa có hợp đồng.
- A1 hai công tắc ở Tài khoản ("Thông báo đơn hàng" — chủ quán 11.12 15:53 · "Ưu đãi & tin mới") → `POST /thiet-bi { …, cho_phep: { don_hang, uu_dai }, nen_tang }` (luôn đủ hai trường — thiếu `don_hang` POS hiểu là bật). `uu_dai: true` chỉ từ
  cú chạm dòng "Ưu đãi & tin mới" (câu xin phép chủ quán chốt — nói rõ khuyến mãi) hoặc ô tích ở hộp xin quyền App iPhone (không tích sẵn).
- A2 máy cũ `{ id, bat }` → `don_hang` = bat, `uu_dai` false. KH-MAY-CHUNG giữ cho cả hai loại (chuyển máy / chưa đồng ý → { false, false }, máy giữ lựa chọn; "Để sau" gỡ máy;
  Bật / Tắt chờ lời gửi lại); bật chỉ "Ưu đãi" cũng ghi cờ `kh_may_tung_bat`.
- A3–A4 chuông Trang chủ (số ≤ "9+", tin hết hạn không đếm) → `/thongbao`; chưa đăng nhập `/thong-bao/chung` không token; đã đăng nhập `/thong-bao`; 404 → ẩn chuông, `/thongbao` về
  Trang chủ; 30 ngày / mới trước / ≤ 50; tin hết hạn mờ; lọc 3 nhóm. "Đã đọc" = khoá `kh_tin_da_doc` (luuMay: KHOA_DU_LIEU + KHOA_VANG_LAI). Chạm tin → `/cham { nen_tang, tu: "hop" }`
  không token, lần đầu trên máy; tin `d…` không gọi. Mở theo `mo`: món chờ menu về; món không còn → Menu + "Món này tạm hết…"; Giờ vàng POS báo không chạy → Menu › Giờ vàng +
  "Giờ vàng hôm nay đã kết thúc"; `ct:` → Ưu đãi; `don:` → Theo dõi đơn; lạ → Trang chủ.
- A5 tin đẩy: sw.js đọc `{ loai: "khuyen_mai", id, nhom, mo }` → chạm mở `/trangchu?mo=&tin=`; App iPhone: `iphone.duongTuTin` (App web, hàm 10 không đổi) → cùng đường dẫn.
  App.jsx đọc `?mo=&tin=` một lần, xoá khỏi địa chỉ, mở theo `mo`, `/cham` tu "day".

## Kiểm (11.12, sau soát vòng 1 + rebase 8024cfa)
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 137 đạt · 0 hỏng (EXIT 0).
- Chromium (NODE_PATH=$(npm root -g)): thu_KHTHONGBAO 122 đạt · 0 hỏng (390 · 1440 · 360 · 430, kèm ảnh — sau soát vòng 2) · thu_KHTBWEB 135 · thu_KHTBIOS 49 · thu_KHMAYCHUNG 15 · thu_KHUI4 142 ·
  thu_KHADMIN2 75 · thu_KHIOSWEB1 165 · thu_KHSUATONG1 51 · thu_KHSUATONG3 31 · thu_KHTOPPING1 158 · thu_KHKHOP1 90 · thu_KHQUA1 185 · thu_KHDOI1 20 · thu_KHSODIACHI 87 ·
  thu_KHHD47 8 — 0 hỏng. thu_KHTONG1: 56 đạt · 0 hỏng ở lần chạy lẻ; khi chạy liền sau nhiều bài Chromium hai lần đỏ chập chờn (L2 "Đăng xuất" / L3 chờ quá 15 s — máy bận),
  chạy lại riêng thì xanh (3 lần) — không dính phần việc này (ghi để chat biết bài này nhạy với tải máy).
- Bằng chứng đỏ / xanh trên gốc 8024cfa: `bang_chung_do.txt`.
- Cổng: xem cuối tệp.

## Soát độc lập vòng 1 (chat App KH, 11.12) — KHÔNG ĐẠT → đã sửa
1. **Bảo mật** — chỗ nhớ hộp tin chỉ phân biệt đăng nhập / chưa, `quenHopTin` không ai gọi → khách B đăng nhập trong 60 giây thấy tin (mã đơn) của khách A.
   Sửa: kho mang `chu` = token phiên (`phienHopTin`), `laCuaPhien` — đổi phiên thì bỏ ngay danh sách cũ, lời hỏi của phiên cũ về muộn bị bỏ; `App.jsx` donPhien (Đăng xuất · "Để sau" ·
   hết phiên 401) gọi `quenHopTin()`; chuông (`ChuongTin.jsx` `dungChuong`), màn `HopTin.jsx`, chuyển hướng "quán tắt" chỉ dùng kho của phiên đang có.
   Ca: S1 (A tải → không qua màn khách → B trong 60 giây: không thuộc phiên B, hỏi lại bằng token B), S2 (quên + lời A về muộn bị bỏ), S3, S4 (nguồn), B9 Chromium 4 cỡ
   (A xem hộp tin → "Để sau" → B đăng nhập ngay → chỉ tin B, có /thong-bao bằng token B).
2. **`mo` lạ** — web: `docTinDay` đọc `?mo=` lạ thành `trang_chu` → vẫn xoá `?mo=&tin=` khỏi thanh địa chỉ + /cham "day"; sw.js: tin không phải tin đơn có `mo` hỏng → `trang_chu`;
   App iPhone `duongTuTin` cùng luật (tin đơn cũ vẫn /don/<mã>). Ca: A5, B5 (Chromium kiểm thanh địa chỉ + /cham), iPhone, sw.js; bài cũ thu_KHTBIOS B6 sửa theo luật mới.
3. Mã trong `mo` ≤ **64** (= `MA_MO_TOI_DA` POS) ở `moTin.js` + sw.js.
4. Nhẹ: dò chỗ mở bằng `Object.prototype.hasOwnProperty.call` (không `Object.hasOwn` — trình duyệt cũ / Zalo); lớp `co-chuong` chỉ gắn khi chuông thật sự hiện; ảnh hộp tin +
   Tài khoản ở 360 / 430.
5. Chủ quán: `kh_tin_da_doc` giữ như §8 (không ngoại lệ); tên công tắc "Thông báo đơn hàng" (15:53) — danh mục, bài thử, ảnh đã đổi; ghi ở phiếu (commit PHIEU).

## Soát độc lập vòng 2 (chat App KH, 11.12) — KHÔNG ĐẠT → đã sửa
1. **Lỗi do cách sửa vòng 1** — phiên hộp tin so bằng chuỗi token thô: tự gia hạn (giaHan.js luuToken token mới) / đổi mật khẩu đổi token CÙNG khách → `laCuaPhien` false → chuông
   mất ở Trang chủ, /thongbao trống tới khi hỏi lại. Sửa (`src/hopTin.js`): phiên = `'dn:' + docDoiPhien()` của api.js khi đã đăng nhập (đời phiên TĂNG ở xoaToken — Đăng xuất,
   "Để sau", 401 — và datTokenTam; KHÔNG tăng khi luuToken gia hạn / đổi mật khẩu), '' khi chưa. Chú thích kho sửa theo.
   Ca: S5 (Node: luuToken cùng khách → vẫn thuộc phiên, không hỏi lại), S1 / S2 mô phỏng "Để sau" bằng xoaToken (B vẫn là phiên khác), S3; Chromium B10 (đã đăng nhập, chưa có
   kh_gia_han, POS trả gia hạn trễ 2,5 s → chuông hiện trước, gia hạn xong, sang Menu rồi về Trang chủ: chuông còn ngay, /thongbao có tin, KHÔNG hỏi lại /thong-bao) — đỏ trên bản
   vòng 1 (h0 6 → h1 7), xanh nay; B9 giữ (A → "Để sau" → B không thấy tin A) — xanh 4 cỡ.
2. Chủ quán chốt câu `tb.tk.uu.loiIch` = "Bật để không bỏ lỡ khuyến mãi và quà tặng bất ngờ từ quán" (bỏ số tin / ngày); `ip.hop.uu` không có số. Ghi ở phiếu (commit PHIEU).
   Câu hỏi "tối đa 2 tin" ở mục Câu hỏi đã có trả lời → gỡ.
3. Nhãn /admin `hien.tb.tk` và tên nhóm danh mục / manNhom "Thông báo đơn sẵn sàng" → "Thông báo đơn hàng" (bài cũ thu_KHTBWEB A7 ×2 sửa theo).

## Thử tay (chủ quán, điện thoại)
1. Chưa đăng nhập, mở tuquyduong.com → chuông ở góc phải Trang chủ có số → chạm → Hộp tin; chạm một tin ưu đãi → mở đúng chỗ; quay lại, tin đó hết chấm, số trên chuông giảm.
2. Đăng nhập → Tài khoản › Cài đặt: hai dòng "Thông báo đơn hàng" và "Ưu đãi & tin mới"; bật "Ưu đãi & tin mới" (máy hỏi quyền nếu chưa cho) → ở POS gửi thử một tin ưu đãi → tin tới máy.
3. Chạm tin ưu đãi ở màn khoá → App mở đúng chỗ (vd Menu › Giờ vàng); thanh địa chỉ không còn `?mo=`.

## Câu hỏi
- **Chủ quán / POS:** Chính sách bản 3 Điều 4 liệt kê thứ App lưu trên máy — chưa có "danh sách tin đã đọc" (chỉ mã tin, không nội dung). Có cần thêm một câu không?
- **POS:** hợp đồng ghi `id` tin là "chuỗi số" và tin đơn `"d<số>"`; App nhận cả số nguyên dương (đổi thành chuỗi). Khi chốt v49 có đổi gì thì báo.
- **Chat iPhone:** không cần hàm cầu nối mới — App web đọc `notification.data.{loai,id,nhom,mo}` (ngoài `aps`) qua hàm 10 sẵn có. Nhờ xác nhận khung chuyển NGUYÊN các trường riêng
  ngoài `aps` vào `notification.data` (Capacitor PushNotifications), và thử một tin `khuyen_mai` thật trên TestFlight (chạm từ màn khoá khi App tắt hẳn → mở đúng chỗ).

## Phát hiện
- `ct:<mã>` mở Ưu đãi nhưng CHƯA cuộn tới / làm nổi thẻ chương trình, chưa báo "Chương trình đã kết thúc" (thư 08.12e) — việc sau nếu chủ quán cần.
- Thẻ mời bật thông báo ở Theo dõi đơn chỉ cho "Đơn hàng" (như KH-TB-WEB); máy chỉ bật "Ưu đãi" (đã có quyền) thì thẻ mời không hiện nữa (đã chọn trên máy).
- Bước 3–4 (CHƯA làm): `ma:<MÃ>` hiện coi là `mo` lạ → Trang chủ; `GET /ma-san-sale` chưa gọi; Giờ vàng tự gửi chỉ cần POS (App đã mở `gio_vang`).

## Cổng
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du` ở 41625a1: 137 đạt · 0 hỏng.
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 8024cfa HEAD viec/KH-THONG-BAO` ở 41625a1: **✓ CỔNG CHẠY ĐẠT** (cảnh báo A16: thu_KHTHONGBAO dừng sớm trên gốc — src/moTin.js chưa có).

HEAD ĐÃ KIỂM: 41625a1

## Soát độc lập vòng 3 (11.12): ĐẠT
Không lỗi chặn. Lỗi vòng 2 sửa thật (phiên hộp tin = đời phiên docDoiPhien; mọi đường đổi khách đều tăng đời phiên — đã grep mọi chỗ ghi kh_token). Quyền riêng tư, `mo` lạ, /cham, 404, chưa đăng nhập, Chế độ sửa đạt; chữ chủ quán chốt đúng.
Chỗ nhẹ đã sửa ngay: nhãn /admin tb.tk.loiIch theo tên "Thông báo đơn hàng"; chú thích câu xin phép theo chữ mới.
Phát hiện (làm sau): hai thẻ cùng trình duyệt — thẻ 2 đổi khách thì thẻ 1 vẫn hiện hộp tin của khách cũ tới lần hỏi lại 60 s (lỗi chung sẵn có của thẻ cũ; có thể nghe sự kiện `storage` của kh_token).
Thu_KHTHONGBAO: Node 46/0 · Chromium 84/0 (390/1440), 122/0 (4 cỡ).
CHỜ GỘP: POS gộp THONG-BAO-KM-1 (hợp đồng v49 chính thức) → App chép hợp đồng, đổi canTuPos co:true, gộp.
