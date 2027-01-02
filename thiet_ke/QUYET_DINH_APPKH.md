# Sổ quyết định của chủ quán — phần App KH

<!-- Chat App KH ghi theo lời chủ quán. Nguồn sự thật cho mọi chat App KH và máy App KH: quyết định ở đây THẮNG ghi chú cũ trong phiếu / đặc tả.
     Quyết định chung với POS: QUYET_DINH_CHU_QUAN.md ở kho POS (chat POS ghi). Mới ở trên cùng. Muốn đổi → chủ quán nói, chat ghi dòng mới, không xoá dòng cũ (gạch "thay bằng …"). -->

## 02.01.2027
- **15:11 — App Android tạm ẩn phần thể trạng (trắc nghiệm) (KH-AND-6; chủ quán xem ảnh trước / sau: "vậy tạm ẩn trên android trước"):** chỉ trong App Android; web và App iPhone giữ đủ; kết quả khách đã lưu không xoá. Bật lại = bỏ chữ `thetrang` ở `src/appAndroid.js`, CHỈ sau khi tờ khai sức khoẻ với Google đã sửa và được duyệt; không có công tắc ở /admin.

## 01.01.2027
- **15:39 — Mở lại cổng kiểm trên GitHub.** Chính sách Actions `cong-pr`: chỉ tệp `.github/workflows/cong.yml`, chỉ tài khoản `tuquyduong`, chỉ sự kiện `pull_request_target`.
- **15:13 — DUYỆT câu cạnh nút "Xoá nốt" (KH-AND-4):** "Điện thoại chưa xoá xong lời nhắc cũ. Chạm để xoá nốt."

## 30.12.2026
- **08:37 — Câu mời giờ chính xác trong App Android:** "Cho phép nhận báo thức để App nhắc đúng giờ bạn hẹn." + nút "Cho phép".

## 29.12.2026
- **18:53 — Việc đã duyệt thì chat App KH chủ động gộp, không hỏi lại; việc nào làm được thì làm luôn.** Vẫn hỏi: màn chưa xem, luật tiền chưa chốt, bật công tắc cho khách thấy, gửi tin cho khách, nộp Apple / Google, xoá dữ liệu.
- **Sửa App bằng nhấn giữ (KH-ADMIN-3c, duyệt bản dùng thử 25.12 17:31 "Đúng ý, làm như bản dùng thử"):** thay nút bút ✎ ở CLAUDE.md §11 bằng nhấn giữ nửa giây vào chữ / ảnh; chạm thường App chạy như khách. "👁 Như khách" xem đúng bản khách đang thấy. Khối đang tắt thì máy quản trị vẫn thấy, có nhãn "Khách không thấy". Ba ô Trang chủ (Kế hoạch, Trắc nghiệm, Mời bạn bè) có thêm nấc "Sắp ra mắt", mặc định vẫn Bật.

## 27.12.2026
- **12:46 + 13:40 — DUYỆT áo dịp lễ 2027 (KH-DIP-3):** hình, chuyển động, trang trí nút của 21 dịp, cả bản máy tính và màn khách ở quầy. Ngày có người dùng giấy cắt viền vàng, ngày lễ khác dùng tranh vẽ; không dùng ảnh người thật. 22/12 dùng mẫu ba chú bộ đội. Thêm Ông Táo, Ngày của Mẹ, Ngày của Bố. Ảnh lớn Trang chủ đổi theo dịp.
  Chat đặt, chờ chủ quán xác nhận: áo ngày sale mặc định TẮT, chỉ bật khi quán có chương trình thật; Tết Dương lịch vẫn áo đỏ son cho tới khi chủ quán chọn hình Hồ Gươm.
- **03:39 — Face ID / vân tay: gạt bật là quét ngay như app ngân hàng (FACEID-3).** App iPhone: khoá trong chip bảo mật, bỏ hộp "Lưu mã khoá?" của Apple; câu xin quyền chủ quán duyệt: "Face ID dùng để đăng nhập nhanh vào App. Khuôn mặt của bạn chỉ nằm trong máy này, không gửi đi đâu." Android "Tương tự như vậy, làm chuẩn cho android": khoá chỉ trong máy, hỏi thẳng vân tay / khuôn mặt. Web trên Safari / máy tính giữ như cũ. Đổi máy thì gạt bật lại.

## 26.12.2026
- **19:37 — Nút "Chỉnh sửa App" cho chủ quán: KHÔNG nối tài khoản khách với tài khoản quầy (KH-ADMIN-3).** Cách đơn giản: máy nào đã vào `/admin` thành công thì App nhớ dấu trên máy đó và hiện nút; "Thoát quản trị" thì xoá dấu. Dấu chỉ là cờ, quyền thật vẫn do POS kiểm. POS không phải làm gì.
- **19:34 — DUYỆT CHỮ Chính sách riêng tư bản 4 (KH-CS-4):** thêm App trên điện thoại Android; khách đã có tài khoản được hỏi đồng ý lại một lần.
- **17:32 — Việc đã duyệt thì chat App KH chủ động đẩy** khi soát đạt và cổng xanh, không chờ thêm câu lệnh. Vẫn hỏi: màn chưa xem, chữ Chính sách, tiền, bật công tắc cho khách.
- **17:32 — Face ID còn dùng được sau khi đổi mật khẩu: KHÔNG sửa.**
- **13:19 — Áo dịp lễ (chat Áo dịp lễ, KH-DIP-2 …):** Tết Dương lịch "Dùng luôn áo Tết đỏ son đã chốt" (30/12 → hết 02/01). Màn rộng "Đồng ý phủ kín" cho mọi dịp. "Đồng ý cả bốn": danh sách dịp đã đề xuất; ngày sale 2/2 … 12/12 chung một thiết kế, App tự đổi số; lễ lớn dùng ảnh vẽ, còn lại vẽ bằng mã; màn khách ở quầy chỉ mặc áo lúc rảnh, lúc thu tiền giữ như cũ. Sinh nhật quán: chưa có.
  Ghi chú: thêm Valentine và "các dịp lễ mà Việt Nam có tổ chức"; làm cả áo cho màn khách ở quầy.
- **13:04 — App Android không có "Uống thuốc" và "Chu kỳ" (KH-ANDROID-3; theo thư chat Android, chủ quán chọn A):** chỉ ẩn trong App Android; web và App iPhone giữ đủ; dữ liệu khách đã nhập giữ nguyên trên máy. Thêm trang công khai `/xoa-tai-khoan` theo yêu cầu Google Play, phần dữ liệu xoá / giữ trích thẳng Điều 7 của Chính sách.
- **12:41 — Nút Face ID / vân tay ở Đăng nhập làm gọn, chọn "A2" (FACEID-2):** ô biểu tượng cạnh nút Đăng nhập, nền hồng nhạt, viền hồng đậm, nét dày. Thay nút lớn của demo 25.12. Chỉ hiện trên máy đã bật.
- **09:18 — Đẩy KH-HD70 lên main, cho ghi đè nhánh viec/KH-HD70:** chủ quán đồng ý.
- **08:13 — Tần suất màn mở (KH-DIP-LE):** "Màn mở 10 ngày mở 1 lần, ngày lễ ok (cho vào cài đặt admin để tuỳ chỉnh ngày)". Ngày thường cách 10 ngày; dịp lễ mỗi ngày một lần, lần đầu của dịp đủ ~6 giây, các ngày sau ~3 giây; không hiện khi mở từ thông báo, link đơn / món, QR hoá đơn. Hai số ngày sửa ở /admin: `splash.soNgay`, `splash.soNgayDip`. Thay cách "mỗi ngày một lần" (01.11).
- **08:13 — Đẩy KH-DIP-LE lên main khi soát đạt:** chủ quán đồng ý.

## 25.12.2026
- **17:31 — DUYỆT Quản trị bản 3 (KH-ADMIN-3): "Đúng ý, làm như bản dùng thử".** Áo Tết: giữ cả 9 chỗ, màn mở mẫu B (đỏ son). Ghi chú: "màn mở vẫn nên có logo và 1 chút animation".
  Chủ quán muốn có cài đặt ngày bật cho từng áo, yêu cầu tệp ghi rõ, và tự THÊM dịp lễ khác (ngày lễ, kỷ niệm, sinh nhật quán): bấm thêm → tải ảnh → đặt ngày. Đang chờ duyệt bản dùng thử "Áo dịp lễ".
- **21:13 — Áo dịp lễ, chốt lần hai (KH-DIP-LE):** cách thêm dịp "Đúng ý, làm như bản này"; trùng ngày → dịp ngắn ngày hơn được hiện, "2 dịp trùng thì có thể hiện xen kẽ"; màn mở thoáng (logo, tên quán, một lời chúc); logo hiện dần + ảnh phóng nhẹ + hình rơi.
  "Bông hoa ở nút home màu nên tương phản với màu nền để nổi" → Trang chủ hoa đào hồng đậm, nút khác hoa mai vàng, đều viền trắng; chỉ nút đang chọn có hoa.
- **21:20 — Chính sách riêng tư bản mới (tệp `chinh_sach_v3.md`, FACEID-1):** nêu rõ khi khách bật Face ID / vân tay thì quán lưu mã khoá công khai, loại máy, ngày bật, lần dùng gần nhất; không bao giờ nhận khuôn mặt / vân tay. Thêm loại dữ liệu → số phiên bản 3, khách đồng ý lại một lần (Điều 13). Bản v2 giữ nguyên.
- **21:18 — Gạt bật Face ID / vân tay KHÔNG hỏi mật khẩu** (FACEID-1): gạt là bật ngay.
- **08:23 — "Làm tất cả những việc bạn có thể" → làm áo Tết (KH-TET-1):** khoác đủ 9 chỗ đã duyệt; màn mở mặc định mẫu B (đỏ son), đổi sang mẫu A bằng công tắc ở /admin; tự bật 23 Chạp → mùng 10 theo giờ POS; "Bật ngay" để xem trước.
- **03:23 — Màn mở: bỏ nút âm thanh, chạm màn CHỈ để phát tiếng (KH-AMTHANH-2, thay cách của KH-AMTHANH-1):** chỉ giữ nút "Bỏ qua"; vào App bằng "Bỏ qua" hoặc tự vào sau vài giây. Khác demo theo quyết định này.

## 24.12.2026
- ~~**21:10 — Màn mở: chạm bất kỳ chỗ nào để bật tiếng (KH-AMTHANH-1):** tiếng vẫn tắt lúc mở (trình duyệt không cho tự phát); chạm LẦN ĐẦU bất kỳ chỗ nào = bật tiếng, chạm lần sau / "Bỏ qua" = vào App.~~ — thay bằng 25.12 03:23 (KH-AMTHANH-2).
- **20:08–20:48 — Quản trị bản 2 + áo Tết (KH-ADMIN-3, KH-TET-1, chờ dùng thử):** quản trị theo bản dùng thử (tìm ngay trang chính, chạm thẳng để sửa, thấy cả chỗ ẩn + "Xem như khách", Bật/tắt 3 nấc, Đăng + hẹn giờ); áo Tết làm trước, mức Vừa, giữ cả 9 chỗ (màn mở, cành mai góc, lời chúc, khung banner, thẻ hội viên, nền, mai rơi, thanh tab, nút chính); hình Canva — mẫu A (thuỷ mặc) và B (đỏ son) "ok", chờ chủ quán chọn màn mở.
- **19:10 — Chi tiết đơn GIỐNG HỆT thiết kế + duyệt phiếu POS gom (KH-CT-DON-2):** món viết "Trà nhuận nhan × 1" + dòng nhỏ "Cỡ Lớn · ít đường" / "Ghi chú: …", topping chỉ ghi tên
  (tiền topping ẩn khi POS gửi giá ly đã gồm topping); nhãn nhân điểm GIỮ nhưng "nói rõ x1.5 cái gì" → "Món được nhân 1,5 lần điểm". Chủ quán DUYỆT phiếu POS gom các trường còn thiếu
  (nhãn ưu đãi dòng, giảm hạng, đã trả thực, thu điểm khi hoàn, hoàn một phần, 0 điểm + lý do, người nhận + SĐT che, hệ số điểm từng dòng, giá ly gồm topping, uu_dai_dot, nguồn voucher).
- **13:20 — Chi tiết đơn theo ĐÚNG thiết kế đã duyệt (trả lời trang demo, KH-CT-DON-2):** "Theo dõi đơn: Giữ như bây giờ (nguyên tờ quầy)" · "Còn lại tất cả Giữ như thiết kế
  đã duyệt" → màn Chi tiết đơn dùng khung / màu của thiết kế (đầu màn đỏ đậm), chữ dòng theo thiết kế ("Tiền món", "Tổng", "Tên × SL", ô cách trả), BỎ dòng "Làm tròn" và hộp đỏ cảnh báo.
- **09:24 — Điều kiện giao dịch chung bản 2 áp dụng NGAY 24.12.2026** ("vì vẫn chưa khai trương, chưa có khách" — KH-DKGD-NGAY): bỏ chờ 7 ngày; sửa thẳng
  dòng hiệu lực của bản 2 (chưa khách nào đồng ý bản này), không ra bản 3.
- **07:57 — Điều kiện giao dịch chung ra BẢN 2 ngay, "không có sót, nhất quán tất cả" (KH-HD64):** tệp `dieu_kien_v2.md`, đăng 24.12.2026, hiệu lực 31.12.2026
  (đủ 7 ngày theo Điều 13); bản 1 giữ nguyên, áp dụng tới hết 30.12. Đối chiếu từng điều với code POS → sửa 2.3, 5.4 (làm tròn), 7.3 (đơn Giờ vàng mất giảm hạng cả đơn),
  8.3 (nhân điểm món / đợt, quà chào mừng + đơn Giờ vàng không tích điểm), 8.4 ("Giờ vàng"; đơn có giảm Giờ vàng không dùng voucher / mã %, trừ voucher giao hàng).
  Khách không phải đồng ý lại. App: món đang giảm Giờ vàng không hiện nhãn "×N điểm" trong giờ. Cùng lúc chủ quán đồng ý
  đưa lên web đợt Giờ vàng chỉ trong tab + điểm mới + nhãn điểm trên ảnh ("Ok").

## 23.12.2026
- **21:08 — Nhãn nhân điểm đặt TRÊN ẢNH món (KH-HD64, trang demo "Nhãn nhân điểm trên ảnh món", chủ quán chọn F + ghi chú):** viên nhỏ tối giản ở
  góc phải trên ảnh (thẻ Menu và Trang món): nền kem hồng, viền hồng nhạt, chữ đỏ đô, sao vàng "✦ ×N điểm"; hệ số lẻ viết "×1,5". Món trong đợt nhân
  điểm: số là hệ số đợt và CÓ ĐỦ ngày hết ở dòng 2 "tới dd/mm" (chủ quán: "nhớ có đủ cả ngày hết như ví dụ mẫu G") — trên thẻ Menu lẫn Trang món.
  Không còn nhãn điểm dưới giá. Chữ "×{so} điểm" / "tới {den}" sửa ở /admin; tắt bằng công tắc hien.mon.heSo.

## 20.12.2026
- **19:35 — Chi tiết đơn GỌN (thư POS `THONG_BAO_POS_GUI_APPKH_20122026.md`, thiết kế 3 màn chủ quán duyệt; làm ở KH-CT-DON 24.12):** KHÔNG chép nguyên tờ hoá đơn giấy.
  Màn như 3 ảnh thiết kế duyệt (đơn quầy tiền mặt · đơn App giao hàng · đơn có hoàn tiền). Bỏ mọi dòng "Cần in lại hoá đơn? Báo quầy…" / "Có thắc mắc… Báo quầy"
  ("khách phải tự có trách nhiệm giữ hoá đơn"); không tên / địa chỉ hộ kinh doanh, MST, QR, mã nhận điểm. Số tiền / điểm lấy nguyên POS; "Bạn đã trả thực", "Thu lại khi hoàn" chỉ hiện
  khi POS có sẵn số (hiện chưa → không hiện). Đơn chưa trả / đang làm vẫn mở Theo dõi đơn.
- **19:30 — Giá Giờ vàng CHỈ hiện trong tab Giờ vàng (KH-GV-TRONG-TAB, chủ quán chọn phương án B ở trang demo so sánh A/B):** "giá Giờ vàng hiện cả trong sản phẩm thì tự nhiên
  bị rẻ rúng sản phẩm đó". Giá / nhãn Giờ vàng chỉ ở: Ưu đãi › tab Giờ vàng, nhóm Giờ vàng trong Menu, Trang món mở từ hai chỗ đó. Menu (nhóm thường), Trang chủ, Trang món mở từ
  chỗ khác: giá thường, không nhãn Giờ vàng. Danh sách "Ưu đãi nhiều nhất" (Trang chủ, Ưu đãi, Menu): KHÔNG có món chỉ giảm nhờ Giờ vàng.
  Giỏ hàng: POS vẫn giảm Giờ vàng cho mọi đơn trong giờ → nhãn nhỏ "Giờ vàng" cạnh giá món được giảm (chủ quán chọn A, xem demo). Giữ cả ba chỗ mời vào Giờ vàng (dải chữ chạy,
  ô Giờ vàng ở Menu, ô Giờ vàng Trang chủ — không ghi giá món); bấm vào → nhóm Giờ vàng ở Menu (chủ quán chọn A, xin demo có chú thích).

## 18–19.12.2026 (ghi bù)
- **Ưu đãi / Trang chủ / Tài khoản — khách chưa là hội viên (KH-UD-CHUA-HV, KH-CHUA-HV-2):** thẻ mờ + "Chưa là hội viên", chạm → mua thẻ; điểm vẫn rõ.
  "Nhập mã hoá đơn" chuyển lên đầu mục Của tôi ở Tài khoản; ở Ưu đãi mặc định ẩn (`hien.ud.nhapMa`).

## 16.12.2026
- **13:45 — Dòng "Hình ảnh minh hoạ" hiện cả trên điện thoại (KH-ANH-MINH-HOA-2):** ngay dưới ảnh Trang món ở MỌI cỡ màn (trước chỉ máy tính; điện thoại phải chạm ảnh).
  Chạm ảnh vẫn xem to. Có ảnh chụp thật thì tắt `hien.mon.anhMinhHoa` ở /admin (Trang món › Chữ của màn này) → Lưu → Cập nhật toàn bộ.

## 14.12.2026
- **10:42 — Dòng "Hình ảnh minh hoạ" dưới ảnh món (KH-ANH-MINH-HOA):** ảnh món trên web đang là ảnh demo → dòng chữ nhỏ "Hình ảnh minh hoạ, sản phẩm thật có thể khác với ảnh."
  chỉ khi xem ảnh cỡ lớn: máy tính (≥ 1024 px) ngay dưới ảnh Trang món; mọi máy khi chạm ảnh món để xem to (lớp phủ toàn màn). Áp cho mọi món có ảnh POS; KHÔNG áp
  thẻ thành viên, gói nạp, voucher / quà (không đi Trang món). Bỏ được: /admin tắt `hien.mon.anhMinhHoa` (chữ sửa ở `mon.anhMinhHoa`).

## 13.12.2026
- **17:12 — Thông tin hộ kinh doanh trên web (chủ quán chốt qua chat Thông báo website; POS ghi sổ chung):** Tên hộ, Địa chỉ, Mã số thuế, Ngày cấp · Nơi cấp HIỆN;
  Số GCN (trùng MST) và Người đại diện KHÔNG hiện (tích "Hiện trên web" ở POS; muốn hiện lại chỉ cần tích). App: số GCN ẩn → ngày / nơi cấp nối sau MST, nhãn
  "Mã số thuế:" đứng đầu dòng (`ct.hkd.mstDau`); không nhãn trống (KH-HKD-MST). Không hiện ngày sinh, ảnh giấy tờ hay thông tin cá nhân khác của chủ hộ.
- **17:05 — Điều kiện giao dịch chung 3.3 / 3.6 dẫn "Điều 8" → "Điều 9" (hoàn tiền) (KH-DIEU-SO; chat Thông báo website soát trước khi nộp hồ sơ Bộ Công Thương):**
  sửa lỗi đánh số tại chỗ, KHÔNG tăng phiên bản đồng ý (như dòng 16:26).
- **16:26 — Sửa địa chỉ người bán ở Điều 1 Chính sách riêng tư (bản đang dùng, chinh_sach_v2.md) và Điều kiện giao dịch chung (dieu_kien_v1.md) theo giấy chứng nhận ATTP:**
  "Nhà liền kề 4, ngõ 129D đường Trương Định, phường Tương Mai, thành phố Hà Nội" (KH-DIA-CHI-CS). Sửa lỗi chữ tại chỗ, KHÔNG tăng phiên bản đồng ý (không đổi quyền / nghĩa vụ →
  khách không phải đồng ý lại); nguyên văn cũ giữ trong git (main 148b8f4) — ngoại lệ có ghi sổ của luật "không sửa đè bản đã phát hành".
- **16:03 — DUYỆT khối "Nạp tiền vào ví" ở tab Ưu đãi (KH-NAP-UUDAI) đúng như ảnh:** cột phải, ngay dưới "Các loại thẻ hội viên" (khách chưa đăng nhập) / dưới Ví voucher +
  Lịch sử điểm (đã đăng nhập); GIỮ nút "+" trên thanh Số dư ví (hai lối nạp); máy tính bảng được. Bấm "Nạp" chưa đăng nhập → đăng nhập → vào thẳng màn nạp gói đó.
  Công tắc /admin `hien.ud.nap`, tiêu đề `ud.nap.tieuDe`.
- **15:06 — Nhóm đặc biệt ở Menu (Bán chạy · Nhiều ưu đãi nhất · Món mới · Hot · Đặc biệt) có ảnh như nhóm món — ảnh tải ở POS (ANH-O-2, 5 khoá `o_co_dinh`), App vẽ khi có, chưa có giữ biểu tượng (KH-ANH-NHAN).**
- **15:06 — Hạng POS không mở (không chỉ cấp, không gói bán, vd TEST) ẨN khỏi mọi chỗ khách thấy; khách đang giữ vẫn thấy hạng mình (KH-HANG-AN).**
- **15:06 — Chân trang máy tính (≥ 1024 px) hiện sẵn Điện thoại · Email trong khối hộ kinh doanh (Bộ Công Thương — NĐ 52/2013 Điều 29); màn điện thoại không đổi (KH-CHAN-TRANG-4).**
- **14:5x — Duyệt đợt 2 App KH (SAU khai trương): Ví gia đình · Giá Giờ vàng hiện TRƯỚC giờ · Điểm thưởng theo món** (KHÔNG chọn quà sinh nhật tự động). Mỗi việc: demo ảnh
  (điện thoại + máy tính bảng) cho chủ quán duyệt TRƯỚC khi code; phần cần POS → gửi thư POS. Ví gia đình + điểm theo món cần POS làm cửa /api/kh trước; Giờ vàng trước giờ:
  POS hẹn trường `uu_dai_sap_toi` sau khai trương (thư TRA_LOI_POS_GUI_APPKH_12122026b).
- **14:53 — Menu GIỮ nhóm "Nhiều ưu đãi nhất"** ("trong menu có hết các mục để khách chọn").

## 12.12.2026
- **22:53 — ĐỒNG Ý dòng "Quà đã đổi ›" ở Tài khoản (KH-QUA-DA-DOI)**: khách đã đăng nhập LÚC NÀO cũng xem lại được phiếu quà đã đổi (mã phiếu chờ nhận ở quầy, voucher đã đổi),
  kể cả khi POS tắt hết quà / tắt Đổi quà (lối "Đổi quà ›" ẩn, Kho quà không vào được — dòng 21:46). Dòng ở nhóm "Của tôi", ngay dưới "Điểm, ví và voucher"; chạm → /uudai/qua.
  Hiện theo công tắc /admin `hien.dq` (+ `hien.tk.quaDaDoi`), KHÔNG theo POS có quà. Quà đã đổi / Phiếu quà không bị đá về khi POS không quà; mở thẳng rồi lùi → Tài khoản.
- **21:46 — CHỐT lối vào Đổi quà ở Ưu đãi (KH-DQ-LOI): KIỂU A** ("cho nhanh"; thay dòng ~21:40 chọn kiểu B — nút riêng "Đổi điểm lấy quà" — BỎ):
  thanh Điểm ghi "120 điểm" + chữ nhỏ "**Đổi quà ›**" ngay trên thanh (thay dấu ›), KHÔNG có nút riêng; chạm cả thanh → Kho quà.
  Chủ quán hỏi bật / tắt ở POS hay /admin → **POS quyết**: App hiện lối Đổi quà khi POS có ≥ 1 quà đang bật (GET /qua `data[]` không rỗng). Chủ quán muốn POS có công tắc
  bật / tắt Đổi quà — chat gửi thư POS: khi tắt, GET /qua trả `data: []`, POST /qua/:id/doi trả 403 (mã dự kiến `DOI_QUA_TAT`) → App tự ẩn theo luật "không quà = không
  lối vào", KHÔNG đọc trường mới. Công tắc /admin `hien.dq` giữ làm công tắc ẨN KHẨN CẤP, **mặc định BẬT** (trước: tắt tới khi chủ quán bật).
  POS không quà → không lối vào (thanh Điểm cuộn tới Lịch sử điểm như cũ); mở thẳng /uudai/doi-qua → về /uudai (Quà đã đổi / Phiếu quà vẫn mở để khách xem phiếu cũ).
  Chữ sửa ở /admin: `dq.ud.nut` "Đổi quà ›", `dq.ud.diem` "điểm"; khách đang ở Kho quà lúc POS vừa tắt → "Quán đang tạm dừng đổi quà." (`dq.loi.DOI_QUA_TAT`, khi POS không gửi lời).
- **16:37 — CHỐT khối Giờ vàng (KH-GV-ANH-MON; thay phần ảnh của 15:53 / 14:51 / 14:33 / 14:11 / 12:39): ảnh Canva MỜ + đồng hồ vàng E3 góc phải trên** (mẫu canva/mock4.html khối E3).
  Ảnh 4 món ghép sẵn nền trắng (`/anh/gio_vang_mac_dinh.png`) hiện mờ sát góc phải dưới (opacity .45, blur .6px, saturate .85, multiply hoà nền hồng, mép trái tan mềm 0 → 30%);
  đồng hồ vàng (`/anh/dong_ho_gv.svg`) 34 × 34 góc phải trên, không mờ. /admin bỏ / sửa được TỪNG hình: `ud.gv.anh` (App lấy ảnh đầu; xoá hết = không vẽ, không rơi về ảnh POS) +
  `hien.ud.gv.anh`; `ud.gv.dongho` + công tắc riêng `hien.ud.gv.dongho`. Gỡ ghép ảnh món POS (luật nhóm trà / topping / tàu phớ, lớp ảnh tròn). 16:07: chê bố cục nhiều ảnh tròn
  (cả PA-A "hàng cung thưa" lẫn PA-B "một món chính") → ảnh ghép sẵn bằng Canva.
- **15:53 chủ quán chọn 4 món minh hoạ khối Giờ vàng: Trà Minh Mục, Đào giao, Cà phê muối, Tàu hũ bát bảo** (lấy ảnh món POS; sửa ở /admin ud.gv.mon) — cách làm thay bằng dòng 16:37
  (4 món này nằm trong ảnh ghép sẵn; không còn `ud.gv.mon`).
- **14:51 — Góp ý lớp ảnh khối Giờ vàng (KH-UUDAI-GON; mới nhất — thắng phần ảnh của dòng 14:33 / 14:11 / 12:39; mọi phần khác chủ quán đã duyệt, gộp sau khi kiểm):**
  1. Ảnh đang "cụt" ở góc phải → lớp ảnh TRÀN từ khoảng GIỮA khối (≈ 40–45% bề ngang từ trái, dưới chữ khung giờ) sang hết mép phải, cao hết khối, được tràn ra mép trên / dưới
     (khối giữ bo góc). Cụm 3 món LỚN hơn hẳn (món to ≈ 1,1–1,3 × cao khối, bị khối cắt bớt mép như ảnh tràn viền), chồng lệch, mép tròn tan mềm, không thấy cạnh vuông. Chữ + nút
     luôn rõ: mặt nạ ngang hiện từ ~35%, đậm dần tới ~60%; tương phản chữ khung giờ, mức giảm, nút ≥ 4,5:1 trên nền thật; mờ ~0,6–0,7, nhoè ≤ 1 px; chỉ màu demo; không nhận chạm;
     đẹp ở 360 / 390 / 430 / 820 / 1280.
  2. CHỈ ảnh món TRÀ, TOPPING, TÀU PHỚ (tàu hũ): mặc định tự lấy từ /menu theo nhóm — mã nhóm `tea`, `topping`, và nhóm có tên chứa "tàu hũ" / "tàu phớ" (không dấu, không
     phân biệt hoa thường); ưu tiên món Giờ vàng trong các nhóm đó; chỉ món có ảnh thật. KHÔNG lấy bánh mỳ, canh hầm, nước ép, cà phê, ăn vặt…
  3. Gắn /admin để sau thay: "Khối Giờ vàng · ảnh minh hoạ 1/2/3 (để trống = tự lấy món trà, topping, tàu phớ)" (`ud.gv.anh`, tải ảnh lên qua kho nội dung) + công tắc ẩn / hiện
     lớp ảnh (`hien.ud.gv.anh`); có ảnh /admin thì dùng đúng ảnh đó theo thứ tự (thắng ảnh tự lấy); bút ✎ trên khối mở được.
- **14:33 — Góp ý ảnh bản 6 (KH-UUDAI-GON; thêm vào 14:11, mới nhất ở chỗ khác nhau):** ảnh món mờ trong khối Giờ vàng lộ KHUNG VUÔNG → TÁCH từng món, xếp lệch như đặt trên bàn, không
  thấy mép vuông: mỗi món một ảnh thật của /menu, khung TRÒN, mép tan mềm bằng mặt nạ toả tròn (CSS thuần, không thư viện, không xử lý ảnh trên máy chủ); 2–3 món cỡ khác nhau theo
  bề cao khối, món to sau / nhỏ trước, xoay nhẹ ±6°, một món tràn nhẹ mép phải (khối giữ bo góc); mờ ~0,5–0,6, nhoè ≤ 1,5 px (vẫn nhận ra món); trái mờ dần để chữ / nút luôn rõ;
  không bóng màu ngoài demo; 360 / 390 / 430 / 820 / 1280 đều đẹp, không đè chữ / nút, không nhận chạm. Ít hơn 2 ảnh thật → 1 ảnh (vẫn tròn mềm); 0 ảnh → không lớp ảnh.
- **14:11 — Chủ quán xem bản 5 (KH-UUDAI-GON): "còn lại các phần khác OK rồi" — sửa 4 điểm, sau đó là BẢN CHỐT (làm thật + kiểm đầy đủ, không chờ duyệt ảnh nữa); chủ quán duyệt phần còn lại, gộp:**
  1. Thẻ hạng: chữ "VÀNG" bị đẩy CAO quá — ảnh thẻ mẫu theo thiết kế duyệt 08.12 (logo + "TỨ QUÝ ĐƯỜNG / THẺ HỘI VIÊN" trên cùng, chữ hạng khắc lớn khoảng GIỮA thân thẻ, dòng
     GOLD MEMBER ngay dưới; Kim cương = DIAMOND MEMBER + chân "◆ KHÁCH HÀNG ĐẶC BIỆT ◆"; không ô −%, không dòng giá). Ảnh POS vuông 420 (thẻ giữa nền kem) đặt vào ô thẻ nhỏ đầu
     Ưu đãi / thẻ lớn Tài khoản phải thấy TRỌN thẻ, không cắt chữ, đúng tỉ lệ (dùng lại cách phủ kín của KH-THE-ANH-2).
  2. Nút nạp ở thanh Số dư ví: dấu "+" LỆCH trong vòng tròn → căn giữa tuyệt đối (vẽ bằng CSS, không dựa ký tự "+" của phông).
  3. Ảnh mờ trong khối Giờ vàng: dùng ẢNH MÓN THẬT (trường ảnh món của /menu), không dùng tranh biểu tượng nhóm; món không có ảnh thật → bỏ qua; không ảnh nào → không lớp ảnh.
  4. LUÔN có 2 tab "Ưu đãi nhiều nhất" và "Giờ vàng" (thay "Giờ vàng chỉ khi đang chạy" của dòng 12:16). Giờ vàng CHƯA tới giờ: tab vẫn hiện các món sẽ áp dụng, MỜ, KHÔNG bấm
     được (không mở Trang món, không thêm giỏ), nhãn "Mở lúc HH:MM"; giá Giờ vàng chỉ hiện khi POS gửi (hợp đồng v54: `uu_dai` chỉ có khi Giờ vàng ĐANG chạy → trước giờ App chỉ
     hiện "−X% lúc HH:MM", không số tiền, không tự tính). ĐANG chạy: như bản 5 (bấm được). Hết Giờ vàng trong ngày, không lần kế → tab vẫn có, câu nhẹ "Hôm nay Giờ vàng đã kết thúc"
     (chữ sửa được ở /admin). Khối Giờ vàng hồng phía trên giữ như bản 5.
- **13:40 — Chủ quán chọn gộp KH-IOS-NHO:** chỉ iPhone kêu (máy im lặng thì không kêu, như app khác).
- **12:39 — Góp ý bản 4 của chủ quán (KH-UUDAI-GON; mới nhất — thắng dòng 12:16 và cũ hơn ở chỗ khác nhau). Làm demo v5:**
  1. Bỏ tiêu đề "Ưu đãi mới": hàng tab đứng thẳng dưới khối Giờ vàng (còn một tab → tên tab thành tiêu đề). Khối Giờ vàng (thẻ hồng, nửa phải đang trống) thêm ẢNH MÓN
     minh hoạ MỜ (ưu tiên món Giờ vàng, không thì món khác: thạch, trà, tàu hũ…) xếp lệch phải, hoà vào nền, chữ vẫn rõ, không che nút; ảnh chọn được ở /admin (mặc định tự lấy
     từ menu), có công tắc ẩn / hiện; lớp phủ chỉ màu demo.
  2. Nút "+" ở thanh Số dư ví đặt GỌN TRONG thanh (mép phải bên trong, giữa theo chiều dọc), 360 px vẫn đủ chữ. Thanh Điểm và Voucher CHẠM được: Điểm → Đổi quà khi bật
     `hien.dq` (giữ), tắt thì cuộn tới Lịch sử điểm (thay câu 1a của KH-DOI-1 "không bấm được"); Voucher → cuộn tới Ví voucher; có "›" nhỏ; cả thanh là vùng chạm.
  3. Màn máy tính (≥ 1024) thiết kế lại cho chặt, cân: một khung ~1040–1120 px căn giữa; hàng trên thẻ + 3 thanh (~40%) và khối Giờ vàng (~60%) cùng cao; dưới là tab + lưới
     món 4 cột cùng bề rộng khung; các khối dưới xếp 2 cột cân hoặc một cột cùng bề rộng — không khối hẹp trôi giữa nền trống. Tài khoản màn rộng cũng cân theo khung đó.
     Máy tính bảng 820 kiểm lại cho gọn.
- **12:16 — Góp ý bản 3 của chủ quán (KH-UUDAI-GON; mới nhất — thắng dòng 11:41 và các dòng cũ hơn ở chỗ khác nhau). Làm demo ảnh v4 trước:**
  1. Đầu tab Ưu đãi = MỘT DÒNG: trái THẺ HẠNG LỚN HƠN (thẻ thành viên thật — ảnh thẻ hạng, logo, tên hạng, −%, nút mã), phải 3 THANH DẸT xếp chồng dọc, có khoảng cách, tổng cao
     = cao thẻ: Điểm tích luỹ · Voucher trong ví · Số dư ví (+ Nạp gọn trong thanh). Mỗi thanh một hàng: biểu tượng nhỏ · số · nhãn; nền chuyển màu của demo như v3; gọn, đọc được
     ở 360 px. Bỏ PA-1 / PA-2 của dòng 11:41.
  2. Hàng tab "Ưu đãi mới" BỎ "Khuyến mãi mới" — chỉ còn "Ưu đãi nhiều nhất" · "Giờ vàng" (Giờ vàng chỉ khi đang chạy; còn 1 tab thì thành tiêu đề). Chương trình đặc biệt + mã
     săn sale trả về khối riêng như trước (dưới lưới, tiêu đề "Chương trình đặc biệt" / "Mã săn sale"); mở tin "ma:" vẫn cuộn tới mã.
  3. Thẻ thành viên còn nhiều đặc quyền ngoài giảm giá → nút "Xem đặc quyền ›" hiện `quyen_loi[]` của GET /hang (chữ chủ quán nhập ở POS): ở Tài khoản dưới thẻ hạng lớn
     (cạnh chip giảm) và ở bảng các loại thẻ cho khách chưa đăng nhập (mỗi hàng "Đặc quyền ›" mở / gập). Hạng không có quyền lợi → ẩn nút. Chữ có khoá /admin.
  4. Ảnh thẻ mẫu lúc chụp phải đúng thiết kế thẻ duyệt 08.12: Vàng = VÀNG + dòng GOLD MEMBER; Kim Cương = DIAMOND MEMBER + chân "◆ KHÁCH HÀNG ĐẶC BIỆT ◆"; hạng thử = thẻ
     hồng. Web thật hiện ẢNH POS. Dữ liệu mẫu (pos_gia) dùng ảnh đúng thiết kế, vuông 420 như ảnh thật. Thẻ App tự vẽ (POS không ảnh): không bịa thêm chữ tiếng Anh.
  5. Máy tính bảng / máy tính: bố trí theo điện thoại (dòng thẻ + 3 thanh vẫn một dòng, rộng vừa phải, căn giữa; lưới món nhiều cột hơn).
  6. Câu hỏi ảnh thẻ (A: ảnh hạng ở POS phải là thẻ hoàn chỉnh / B: POS thêm trường cho biết ảnh là thẻ hay nền) chưa trả lời → tạm giữ A (App hiện nguyên ảnh POS + khung −%).
- **11:41 — Góp ý bản 2 của chủ quán (KH-UUDAI-GON; mới nhất — thắng chỗ khác nhau của các dòng 11:21 / 09:36–09:45 / 08:41 bên dưới). Làm demo ảnh trước:**
  1. Tab Ưu đãi: (a) dải hạng thu gọn thiết kế lại cho ra MỘT khối; (b) 3 ô Điểm / Số dư ví / Voucher bỏ nền trắng, dùng nền chuyển màu / hoạ tiết lấy từ demo (K9); chữ
     "Ví voucher" đổi thành "voucher trong ví"; (c) chụp 2 phương án: PA-1 một hàng thẻ hạng đẹp + 3 ô dưới; PA-2 tất cả một hàng (thẻ mini | điểm | voucher | ví) — cả hai
     vừa 360 px; (d) "Ưu đãi mới" có HÀNG TAB như Trang chủ: "Ưu đãi nhiều nhất" (món đang giảm, % cao trước — hàm của KH-DOT-CO), "Khuyến mãi mới" (chương trình đặc biệt +
     mã săn sale; đợt mới nhất chỉ khi hợp đồng có trường thời điểm — không đoán), "Giờ vàng" (món Giờ vàng khi đang chạy); tab trống ẩn; mỗi tab một công tắc /admin.
  2. Khách CHƯA đăng nhập: thay thẻ "Trở thành hội viên" bằng BẢNG NGẮN các loại thẻ (KHÔNG THẺ so với từng hạng: giảm mọi đơn %, món đặc biệt %, giá thẻ từ … nếu POS có)
     + nút "Xem & mua thẻ ›"; số CHỈ từ GET /hang; hạng "Không bán" (Kim cương) ghi đúng như Menu; thiếu trường → ẩn (K3); chữ có khoá /admin.
  3. Tài khoản: ảnh hạng phải là THẺ HỘI VIÊN (logo TỨ QUÝ ĐƯỜNG · "THẺ HỘI VIÊN" · tên hạng · −%, như Menu › Thẻ hội viên và ảnh chủ quán 08:38), không phải ảnh phong cảnh;
     nếu ảnh POS chỉ là ảnh trang trí thì vẫn phủ logo + tên hạng như thẻ; dữ liệu mẫu (pos_gia) dùng ảnh thẻ thật.
  4. Máy tính bảng / màn rộng: theo các thay đổi trên, cùng thứ tự điện thoại.
  5. Trang chủ: CHỈ 2 tab "Bán chạy nhất" và "Món mới" (bỏ Hot, Đặc biệt khỏi Trang chủ; giữ công tắc /admin cho 2 tab còn lại).
- **11:32 — Huy hiệu Ví Apple (KH-VI-HUY-HIEU, phiếu KH-IOS-NHO mục A):** chủ quán gửi bộ huy hiệu Apple, chốt bản tiếng Việt thay nút chữ "Thêm vào Ví Apple" ở Mã thành viên
  (KH-VI-HUY-HIEU). Tệp gốc Apple `public/huy_hieu/them_vao_vi_apple_vi.svg` (không sửa byte nào); chỉ đổi cỡ giữ tỉ lệ (cao 44 px), khoảng trống quanh ≥ 0,1 × cao, nút bọc
  trong suốt, không làm mờ khi đang xử lý (báo bằng dòng chữ `ip.vi.dang`). Chữ /admin `ip.vi.nut` thành chữ đọc cho người khiếm thị (alt + aria-label). Điều kiện hiện không đổi.
- **11:21 — Góp ý của chủ quán sau khi xem ảnh demo (KH-UUDAI-GON; thay chỗ khác nhau của hai dòng 08:41 / 09:36–09:45 bên dưới):**
  1. Tab Ưu đãi: "Điểm tích luỹ" và "Số dư ví" đưa LÊN TRÊN CÙNG, chung khu với dải hạng và Ví voucher (bỏ khối Điểm / Ví ở dưới — không trùng); phần Ví thiết kế lại cho đẹp
     (số dư rõ, nút Nạp tiền gọn), vẫn chỉ màu / phông / bóng của demo.
  2. Khách CHƯA đăng nhập: đặt lại thẻ "Trở thành hội viên · Xem & mua thẻ" DƯỚI lưới Ưu đãi mới.
  3. Tài khoản: THẺ TÊN lên TRƯỚC (thiết kế lại, NHỎ gọn một hàng), thẻ hạng TO xuống DƯỚI.
  4. Máy tính bảng / màn rộng: thứ tự hiển thị theo ĐÚNG thứ tự điện thoại.
  5. Trang chủ: tab Bán chạy · Món mới · Hot · Đặc biệt — MỖI tab có công tắc ẩn / hiện ở /admin (`hien.home.tab.<ban|moi|hot|db>`, mặc định bật; tab không món vẫn tự ẩn;
     Bán chạy đứng đầu như dòng 09:45). Trang Ưu đãi hiện món được giảm nhiều (lưới Ưu đãi mới). "Món được cộng nhiều điểm": POS CHƯA có dữ liệu điểm thưởng theo món
     (hợp đồng v55 không có) → chưa làm, chat App KH hỏi POS.
  6. Chân trang + Tài khoản Hỗ trợ / Chính sách (KH-CHAN-TRANG-3): chủ quán DUYỆT, đã gộp (ebaae28).
- **11:00 — Thôi kêu đôi trong App iPhone (KH-IOS-KEU-DOI, phiếu KH-IOS-NHO mục B):** chat iPhone xác nhận câu 4: App iPhone khung v3 + nhắc có tiếng ghi → App web thôi phát
  tiếng trong trang (KH-IOS-KEU-DOI); chủ quán dặn 11:43 làm và gộp trước 20:00. (Khung v3 kêu `sound` của nhắc cục bộ cả khi App đang mở — @capacitor/local-notifications
  8.3.1; dải nhắc trong trang vẫn hiện. Web, khung v1–v2, công tắc `hien.ip.ghiAm` tắt, tiếng không có trên máy: phát trong trang như cũ.)
- **09:36–09:45 — Trang chủ bỏ phần trùng với tab Ưu đãi (KH-UUDAI-GON, PA-A — chủ quán xem ảnh, góp ý 11:21 — dòng 11:21 trên thắng chỗ khác nhau):** chủ quán xem ảnh Trang chủ thật (ô "Giờ vàng · Hiện chưa có"
  + hàng tab chỉ một nút "Món mới") và hỏi Trang chủ có trùng lưới "Ưu đãi mới" không; xem demo 2 phương án, nghiêng về ÍT TRÙNG LẶP (PA-A): Trang chủ BỎ tab "Ưu đãi nhiều nhất"
  (món đang giảm đã ở lưới Ưu đãi mới); giữ Bán chạy nhất (ĐỨNG ĐẦU, chọn sẵn) · Món mới · Hot · Đặc biệt theo nhãn POS (nhóm không món → ẩn); chỉ còn MỘT nhóm → hiện như
  tiêu đề khối có hoạ tiết (kiểu "Ưu đãi mới"), không nút tab đơn độc; ô Giờ vàng ở Trang chủ CHỈ hiện khi Giờ vàng ĐANG chạy (không ô mờ "Hiện chưa có"; chưa tới giờ cũng ẩn) —
  ô Trắc nghiệm khi đó chiếm cả hàng. THAY phần "tab Ưu đãi nhiều nhất ở Trang chủ" của dòng 11.12 22:10 (luật chọn / xếp món giữ cho nhóm Menu và phần gợi ý). PA-B (Trang chủ chỉ
  "Món mới", các nhóm khác sang tab Ưu đãi) đã chụp để so, không làm. Mục khoá `home.deal.so` bỏ cùng tab.
- **09:20 — Tài khoản rút gọn cho khách CHƯA đăng nhập (KH-CHAN-TRANG-3; giữ nguyên dòng 08:41, THÊM):** khách vãng lai bấm tab Tài khoản KHÔNG bị bắt đăng nhập ngay — màn
  Tài khoản rút gọn: trên cùng thẻ mời "Đăng nhập / Đăng ký" (mở `/dangnhap?tiep=/taikhoan`, xong quay về Tài khoản), dưới là đúng hai nhóm Hỗ trợ · Chính sách như khách đã
  đăng nhập. Không hiện gì của riêng khách (ví, điểm, đơn…). `/taikhoan` bỏ `canDN`; các trang con `/taikhoan/*` cần đăng nhập giữ như cũ (`/taikhoan/hotro` vốn mở).
  Đăng xuất (từ Tài khoản) → ở lại màn rút gọn (thay "về Trang chủ"); xoá tài khoản xong vẫn về Trang chủ. Chữ sửa được ở /admin (`tk.vl.t`, `tk.vl.p`, `tk.vl.nut`, `tk.vl.anh`).
- **08:41 — Tab "Ưu đãi" gây hiểu lầm → làm kiểu App Highlands (KH-UUDAI-GON — chủ quán xem ảnh, góp ý 11:21 — dòng 11:21 trên thắng chỗ khác nhau):** khách bấm "Ưu đãi" mong thấy ưu đãi món nhưng mở ra là thẻ
  hạng to. Giữ tên tab "Ưu đãi"; chủ quán chọn "Làm demo ảnh trước". Bố cục: (1) trên cùng DẢI NHỎ — thẻ hạng thu gọn (logo, hạng, −x%, điểm, nút mã thành viên; chạm → Tài khoản)
  + ô "Ví voucher n ›" (chạm → cuộn tới Ví voucher; App gọi "Ví voucher" vì "Kho quà" đã là tên màn Đổi quà bằng điểm); khách chưa đăng nhập: dải là thẻ mời đăng nhập;
  (2) "Ưu đãi mới" — LƯỚI thẻ (2 cột điện thoại, 3 cột máy tính bảng, 4 cột màn rộng) cùng khuôn thẻ món: món đang có đợt giảm / Giờ vàng (giá, −% số POS — cùng hàm "Ưu đãi
  nhiều nhất", không cắt số món; chạm → Trang món), thẻ Chương trình đặc biệt, thẻ mã săn sale; trống → ẩn khối; (3) Điểm / Ví, Nhập mã, Ví voucher, Lịch sử điểm giữ nguyên ở dưới;
  (4) thẻ hạng TO + nhắc gia hạn ("Còn 2 ngày… Gia hạn ngay") CHUYỂN lên ĐẦU tab Tài khoản. Chưa quyết: thẻ "Trở thành hội viên · Xem & mua thẻ" cho khách CHƯA đăng nhập ở Ưu đãi
  (bản làm: đã bỏ — khách vãng lai xem thẻ ở Menu › Thẻ hội viên). Chữ mới sửa được ở /admin (`ud.moi.tieuDe`, `ud.dai.pt`, `ud.dai.kho`; công tắc `hien.ud.dai`, `hien.ud.moi`).
- **08:41 — Chân trang đầy đủ CHỈ trên web màn rộng; điện thoại gọn kiểu Highlands (KH-CHAN-TRANG-3, đổi phạm vi; thay phần "mọi cỡ màn" của KH-CHAN-TRANG-2 / dòng 08:30 dưới):**
  "chân trang chủ chỉ hiển thị trên web; bản xem trên điện thoại gọn vào 1 trang như Highlands (Tài khoản › Hỗ trợ / Chính sách)".
  - ≥ 1024 px: chân trang kiểu B đầy đủ như dòng 08:30 (thay bố cục 4 cột).
  - < 1024 px (điện thoại, máy tính bảng dọc): Trang chủ KHÔNG còn khối chân trang to — chỉ MỘT dòng nhỏ cuối trang "© 2026 <tên hộ> · Thông tin quán ›"; chạm "Thông tin quán"
    mở `/ve-tu-quy-duong` (ai cũng xem, có đủ tên / địa chỉ / số ĐKKD / chủ hộ — khách vãng lai không vào được Tài khoản nên PHẢI giữ lối này). Chữ sửa được ở /admin (`ct.gon.mo`; © dùng `ct.banQuyen`).
  - Tài khoản (mọi cỡ màn): hai nhóm danh sách kiểu Highlands (dòng chữ + ›, thẻ trắng bo góc kiểu thẻ demo): **Hỗ trợ** — Về Tứ Quý Đường · Hỗ trợ khách hàng (khi quán đã
    khai cách liên hệ, như dòng cũ) · Liên hệ <số> (khi có số); **Chính sách** — Điều kiện giao dịch chung (khi bật `BAT_DIEU_KIEN`) · Chính sách bảo vệ dữ liệu cá nhân. Gom dòng
    Hỗ trợ + dòng "Về Tứ Quý Đường & chính sách" cũ vào đây (không trùng). Chữ ở /admin: `tk.ho.t`, `tk.ho.ve`, `tk.hoTro`, `tk.ho.lienHe`, `tk.cs.t`, `tk.cs.dkgd`, `tk.cs.riengTu`.
  - Lưu ý pháp lý (chat App KH ghi để chủ quán cân nhắc, CHƯA phải quyết định): KH-CHAN-TRANG-2 (11.12) chọn hiện khối đầy đủ ở Trang chủ vì NĐ 52/2013 (sửa bởi 85/2021) yêu cầu
    công bố thông tin người bán trên trang chủ. Trên điện thoại giờ chỉ còn dòng "© … · Thông tin quán ›" dẫn tới trang có đủ thông tin; nếu cần chắc chắn đúng luật cho khách xem
    bằng điện thoại, nên hỏi lại người tư vấn pháp lý / Sở Công Thương.
- **08:30 — Chân trang Trang chủ kiểu B (KH-CHAN-TRANG-3):** chủ quán chọn qua demo (ảnh mẫu `dien_thoai_B3`, `may_tinh_bang_B3`, đóng + mở):
  1. Hàng trên: logo nhỏ (30 px), "TỨ QUÝ ĐƯỜNG" + khẩu hiệu cùng một dòng, nút Zalo / App Store nhỏ lại.
  2. Khối Hộ kinh doanh không tiêu đề: dòng tên (đậm); "Địa chỉ: …"; "Đăng ký kinh doanh số: <số> · cấp ngày <ngày> tại <nơi>" (thêm " · MST <mã>" CHỈ khi MST khác số ĐKKD);
     "Chủ hộ: <người đại diện>". Nhãn vàng đậm. Trường POS trống → bỏ phần đó (không chữ mẫu). Thông tin hộ kinh doanh theo Giấy chứng nhận, nhập ở POS › Cài đặt › Thông tin quán.
     NĐ 248/2026 Điều 4 yêu cầu tên, địa chỉ, người đại diện, số / ngày / nơi cấp — nên giữ dòng Chủ hộ. Nhãn sửa được ở /admin (`ct.hkd.*`), không đổi chữ `pl.hkd.*` / `ve.hkd.*`.
  3. Liên hệ · Chính sách · Hỗ trợ khách hàng: 3 nút tròn một hàng (chữ thường, ▾); chạm mở nội dung xuống NGUYÊN chiều ngang dưới hàng nút, mỗi lúc một nhóm. Liên hệ: điện thoại /
     email / Zalo chỉ biểu tượng + giá trị; giờ mở cửa + "Chỉ đường ›" giữ.
  4. Hàng dưới chỉ "© 2026 <tên hộ>" (bỏ lặp ĐKHKD / MST); nhãn Bộ Công Thương giữ.
  (Trang "Về Tứ Quý Đường" không đổi. Phạm vi cỡ màn: xem dòng 08:41 trên.)

## 11.12.2026
- **21:45 — Lấy vị trí khi đã có địa chỉ đã lưu (KH-SUA-THU-1 C2; máy thử KH-THU-TONG-2a):** "Nếu khách đã có địa chỉ mặc định mà còn bấm định vị thì phải hỏi xem khách có
  phải đang đứng chỗ khác không trước khi đề nghị địa chỉ mới." Thanh toán › Giao tận nơi đang chọn một địa chỉ sổ (kể cả mặc định chọn sẵn) mà bấm "Lấy địa chỉ giao hàng bằng vị trí
  của tôi" → bảng hỏi "Bạn đang ở chỗ khác "<tên>"?": [Giao tới chỗ tôi đang đứng] → lấy vị trí, XOÁ số nhà / đường, Phường, ghi chú cho shipper của địa chỉ sổ để khách gõ lại
  (không ghép chữ cũ vào báo phí); [Vẫn giao tới "<tên>"] → giữ nguyên địa chỉ sổ, không lấy vị trí. Chưa chọn địa chỉ sổ nào → lấy vị trí ngay như cũ. (Hồ sơ › sửa địa chỉ: cùng câu hỏi,
  nút thứ hai [Không — tôi đang ở <tên>] lấy vị trí, giữ chữ — chat App KH chọn 22:15, chủ quán có thể đổi.) Chữ sửa được ở /admin
  (`gh.viTri.hoi`, `gh.viTri.dangDung`, `gh.viTri.van`, `hs.so.viTri.khac`, `hs.so.viTri.day`).
- **21:45 — Xoá tài khoản: quà chào mừng ghi TRONG số dư ví (KH-SUA-THU-1 N2):** một dòng "Số dư ví: 30.000đ (trong đó Quà chào mừng: 30.000đ)" thay hai dòng ngang hàng (khách
  tưởng mất 60.000đ; quà nằm trong `so_du_vi` — hợp đồng v32 / v40). Phần quà chỉ hiện khi POS gửi số > 0. Chữ sửa được ở /admin (`xtk.mat.vi`, `xtk.mat.quaChao`).
- **22:10 — "Ưu đãi nhiều nhất" theo đợt giảm giá / Giờ vàng (KH-DOT-CO, hợp đồng v54; chủ quán duyệt cùng kế hoạch cỡ ly v55):** tab Trang chủ + nhóm Menu Highlands
  (+ phần gợi ý chung) CHỈ gồm món đang có đợt giảm hoặc Giờ vàng đang chạy (`uu_dai` khác null), xếp theo % giảm THẬT của khách đang đăng nhập (pt của hạng khách trong
  `uu_dai.hang[]`; vãng lai / không hạng: `uu_dai.pt`), lớn → nhỏ; không món nào → ẩn tab / nhóm. Trần số món giữ `home.uuDai.so` ở /admin. THAY luật "vài món giảm nhiều
  nhất theo giá hạng" của mục 12:39 bên dưới (KH-MENU-HL-2). Thẻ món / Trang món có ưu đãi: giá gốc gạch + giá của khách + nhãn −% (kiểu `p.flash` của demo).
  Cỡ ly (v55): hàng chọn cỡ ở Trang món (tên cỡ POS), Thường chọn sẵn; giỏ tách dòng theo cỡ, tên "Món (L)"; cỡ Thường không gửi `co`; `CO_KHONG_BAN` → tải lại menu, khách tự chọn lại cỡ.
- **~19:40 — Nhãn món theo POS v52 (KH-NHAN-MON):** tab Trang chủ Bán chạy · Món mới · Hot · Đặc biệt và chip trên thẻ / Trang món lấy MỘT nguồn: `nhan[]` của
  GET /menu (POS › Cài đặt › App khách hàng › Nhãn món). BỎ danh sách "Bán chạy nhất" tự chọn ở /admin và chữ "Mới" vẽ từ trường `moi` (thay các dòng 07.12 18:01, 11.12 12:39
  "Bán chạy = danh sách /admin, Món mới = `moi`", và mục `mon.moi`). Chip nằm ngay trên tên món; thẻ chật thì nhãn đầu giữ đủ chữ, nhãn sau co "…". POS v52 phải chạy TRƯỚC
  bản App này (không còn đường dự phòng).
- **~18:50 — Ô vàng ⓘ "không phải thuốc" ở Trang món mở rộng (KH-KHONG-THUOC-2):** hiện khi món có BẤT KỲ thông tin công dụng — nhãn nhu cầu, HOẶC chip "Hợp: thể…"
  (`the_chat`), HOẶC dòng "Công dụng: …" (`cong_dung`); đặt NGAY TRƯỚC khối công dụng đầu tiên khách thấy (sau hàng nhãn / chip nếu có, không thì ngay trước dòng "Công dụng:"),
  luôn trên nút Thêm vào giỏ. Món không có cả ba → không ô. (Thay điều kiện "chỉ món có nhãn nhu cầu" của KH-KHONG-THUOC.)
- **18:04 — Điều kiện giao dịch chung Điều 5.1: bỏ chữ "không ghi nợ"** (chỉ còn "không bán chịu") — App không bao giờ hiện chữ "nợ" (CLAUDE.md §5). Bản App = v4 CHỐT trừ chữ đó
  (`DIEU_KIEN_GIAO_DICH_CHUNG_v5_CHOT.md`, Project); POS chép theo (thư TRA_LOI_APPKH_GUI_POS_11122026c). Câu dưới công tắc "Ưu đãi & tin mới": "Bật để không bỏ lỡ khuyến mãi
  và quà tặng bất ngờ từ quán" (bỏ con số tin/ngày).
- **16:11 — Câu pháp lý "không phải thuốc" (KH-KHONG-THUOC, thư POS 11.12c; Điều kiện giao dịch chung Điều 4.1):** ô vàng ⓘ ở Trang món ("Nhãn tham khảo theo dưỡng sinh.
  Không phải thuốc, không thay việc chữa bệnh.") và LUÔN ở màn kết quả trắc nghiệm dưới phần gợi ý đồ uống ("Kết quả để tham khảo, không phải chẩn đoán bệnh."); màn mở đầu không có.
  Chữ sửa được ở /admin (`mon.khongThuoc`, `tnk.khongChanDoan`) nhưng **"Không được ẩn ô này"** — không có công tắc `hien.*`. ⓘ ghép từ nét demo (`i-help` + `i-warning`): giữ.
- **15:53 — Ô đồng ý Điều kiện giao dịch chung: chọn A** (demo https://claude.ai/artifact/7dB7fgAniQYYCwEcQcBWvB): MỘT ô đồng ý ghi cả Điều kiện giao dịch chung lẫn Chính sách riêng tư
  (hai liên kết chảy liền trong câu, không xuống dòng giữa cụm — "nhìn cho chuyên nghiệp"); màn hỏi khách cũ hỏi đồng ý cả hai một lần; dùng chung số phiên bản đồng ý
  (`dong_y_phien_ban`), POS không đổi. Chữ mới chỉ hiện khi bật `BAT_DIEU_KIEN` (lần gộp cuối 19:30 T7 12.12). Làm trong KH-DKGD.
- **15:53 — Tên công tắc thông báo đơn: "Thông báo đơn hàng"** (thay "Đơn hàng" — tránh trùng dòng lịch sử đơn ở Tài khoản; sửa được ở /admin `tb.tk.ten`). Làm trong KH-THONG-BAO.
- **15:55 — Sổ địa chỉ (KH-SO-DIA-CHI, hợp đồng v48) gộp**: tối đa 5 địa chỉ có tên, một mặc định ở Tài khoản › Thông tin cá nhân; Thanh toán chọn "Địa chỉ đã lưu";
  ghi chú máy chuyển lên địa chỉ mặc định một lần.
- **09:00 — Máy iPhone dùng chung: chọn A** (KH-MAY-CHUNG; câu hỏi 1 KH-TB-IOS): khách KHÁC đăng nhập trên máy từng bật thông báo → App chuyển máy sang khách đó ở trạng thái TẮT
  (cờ `kh_may_tung_bat` trên máy, không chứa số / mã; POS chuyển máy theo hợp đồng v38). Chính khách cũ đăng nhập lại → giữ nguyên, không phải bật lại. "Để sau" ở màn Đồng ý →
  máy thôi nhận tin (DELETE máy), đồng ý lại thì tự đăng ký lại. Khách chưa đồng ý Chính sách → máy không nhận tin. "Bật một lần là nhớ" vẫn như cũ. Chính sách mục 2.6 thêm một câu
  (POS soạn, chủ quán duyệt cùng Điều kiện GD chung). Thư `trao_doi/YEU_CAU_APPKH_GUI_POS_11122026.md`, `YEU_CAU_APPKH_GUI_IOS_11122026.md`.
- **12:39 — Menu Highlands + Trang chủ (KH-MENU-HL-2; trả lời trang ảnh thử 10:20 + câu hỏi 12:45):**
  - Lọc theo nhu cầu: giữ cách C (phần "Theo nhu cầu" riêng dưới tấm chọn nhóm).
  - Tấm chọn nhóm: các nhóm đặc biệt (Bán chạy, Nhiều ưu đãi nhất, Món mới, Hot, Đặc biệt) xếp SAU các nhóm của quán, trước Thẻ thành viên · Nạp tiền · Tất cả.
  - "Nhiều ưu đãi nhất" = B: chỉ vài món giảm nhiều nhất (mặc định 5, số món sửa ở /admin), **tính theo giá của hạng khách đang đăng nhập**
    (khách chưa đăng nhập / chưa có hạng: theo giá hạng thấp nhất, như trước). Trang chủ và Menu cùng một danh sách.
  - Trang chủ: tab món nổi bật theo các loại nhãn cố định của POS (NHAN-MON-1: Bán chạy · Mới · Hot · Đặc biệt) + "Ưu đãi nhiều nhất"; tab không có món thì ẩn.
    Mọi tab hiện dạng LƯỚI 2 cột như Menu (thay dạng danh sách của demo ở tab Ưu đãi). Trước khi POS có nhãn: Bán chạy = danh sách /admin, Món mới = `moi` của POS.
- **09:00 — Chân trang web: chọn A** (KH-CHAN-TRANG-2; thay "mọi trang" của KH-PHAP-LY-1 10.12): khối thông tin hộ kinh doanh ĐẦY ĐỦ chỉ ở cuối **Trang chủ**
  (NĐ 52/2013 sửa bởi 85/2021: công bố trên trang chủ); các trang khác (Chính sách, Menu, Giỏ, Ưu đãi…) KHÔNG có chân trang. Trang `/ve-tu-quy-duong` giữ nguyên; App iPhone vẫn không có chân trang.

## 10.12.2026
- **19:25 — KHAI TRƯƠNG LÙI SANG T2 14.12** (thư POS `THONG_BAO_POS_GUI_APPKH_IOS_10122026b`; chủ quán: "lùi khai trương đến ngày 14 để chúng ta hoàn thành tất cả mọi việc",
  chat KH + chat iPhone bảo đảm tiến độ). THAY mọi mốc "T7 12.12 khai trương" / "ngừng gộp 20:00 11.12" / "bật Chính sách bản 3 tối 11.12" trước đó:
  T6 11.12 App vẽ phần POS đã gộp + ảnh thử Menu Highlands trưa · **T7 12.12 20:00 hết gộp tính năng**; lần gộp cuối 19:30 bật Chính sách bản 3 (`PHIEN_BAN_CHINH_SACH` = 2)
  + Điều kiện giao dịch chung + thẻ Hồ sơ "Email, Giới tính" mặc định BẬT (bản 3 đã tả hai ô) · CN 13.12 sáng thử tổng, chiều sửa lỗi · T2 14.12 sáng POS dọn dữ liệu → App kiểm bản thật
  → khai trương. Sau 20:00 12.12 chỉ gộp sửa lỗi chặn khai trương; từ 14.12 chỉ gộp ngoài giờ bán. KHÔNG tự cắt tính năng — trễ thì báo ngay bằng thư + cách bù, chủ quán quyết.
  Lịch từng việc + rủi ro: `trao_doi/TRA_LOI_APPKH_GUI_POS_10122026b.md`.
- **14:44–14:51 — Chân trang web + "Về Tứ Quý Đường & chính sách"** (thư POS 10.12 / 10.12b): chân trang 3 tầng ở mọi trang web, mọi cỡ màn (không trong App iPhone); trang
  `/ve-tu-quy-duong` thay dòng Chính sách riêng tư ở Tài khoản. BỎ dòng "Đặt hàng là bạn đồng ý…" ở Thanh toán (đồng ý một lần lúc đăng ký / màn hỏi khách cũ). KH-PHAP-LY-1.
- **14:30–14:51 — Menu kiểu Highlands làm TRƯỚC khai trương; GIỮ mục "Kiểu Menu" (Hiện tại / Highlands) trong /admin** — chủ quán giữ quyết định này dù thư POS 10.12b mục 2.5
  đề nghị không giữ hai giao diện. Đổi kiểu = Lưu → Cập nhật toàn bộ (thành phiên bản; quay lại được bằng Lịch sử phiên bản). Thêm: mốc thiết kế (nhánh `thiet-ke/…`) + ảnh
  trước / sau + sổ `thiet_ke/PHIEN_BAN_THIET_KE.md` (thư POS 10.12b mục 2.1–2.4). Lọc nhu cầu: App đề xuất C (gộp vào tấm chọn nhóm) — chờ chủ quán.
- **08:02 — Giờ vàng chọn A:** POS TỰ gửi thông báo khi Giờ vàng bắt đầu (nhóm "Ưu đãi & tin mới", chạm tin mở Menu › Giờ vàng có đếm ngược) — thư `YEU_CAU_APPKH_GUI_POS_10122026.md`.
- **08:02 — Khung −% trên ảnh thẻ GIỮ, luôn hiện** (không cần công tắc ở POS); số % theo POS. Ảnh thẻ vuông có nền → App phóng cho thẻ phủ kín khung để khung −% ngang hàng logo như mẫu (KH-THE-ANH-2).

## 08.12.2026
- **18:25–19:02 — Thông báo cho khách (thay "MỘT công tắc" lúc 16:46):** HAI công tắc như Shopee — "Đơn hàng" và "Ưu đãi & tin mới". Chạm tin (màn khoá / hộp tin) mở ĐÚNG việc:
  chương trình, mã săn sale (điền sẵn), Giờ vàng (Menu › Giờ vàng, đếm ngược chạy), món, đơn. Hộp tin trong App: chuông 🔔 Trang chủ (≤ "9+"), 3 nhóm Ưu đãi / Đơn hàng / Tin quán,
  giữ 30 ngày, tin hết hạn mờ, khách tắt thông báo vẫn thấy trong hộp; đã đọc lưu trên máy. POS làm bảng điều khiển "Thông báo cho khách" (soạn, chọn "Mở tới" từ danh sách, xem trước,
  gửi thử, nhóm khách, hẹn giờ, giờ yên lặng 21:00–08:00, trần 2 tin ưu đãi / ngày, thống kê chạm mở) — thư `YEU_CAU_APPKH_GUI_POS_08122026e.md`. Mời đánh giá App Store: hàm 15
  khung (API Apple), sau đơn thứ 2 hoàn thành, 1 lần / 120 ngày / máy, không thưởng; dòng "Đánh giá App" ở Tài khoản có công tắc /admin (mặc định tắt tới khi App lên Store, App ID 6842761817).
- **17:47 — Khai trương lùi sang T5 10.12** (thông báo POS 18:00): 09.12 vẫn gộp cả ngày, ngừng gộp 20:00 09.12 rồi thử tổng; 10.12 sáng dọn dữ liệu thử → khai trương.
- **18:30 — v45 Thông tin quán (KH-HD-45):** POS có ô sửa + tích "Hiện trên web" → POS đã trả /quan thì POS là NGUỒN DUY NHẤT của SĐT / Zalo / email / địa chỉ (trống / bỏ tích = ẩn,
  không lấy /admin thay; 4 mục /admin khoá 🔒). Hỗ trợ: hàng địa chỉ mở link chỉ đường của POS + "Chỉ đường ›".
- **15:08–16:46 (qua chat iPhone, thư 08.12b) — Email chỉ để gửi hoá đơn, liên hệ đơn hàng** (không gửi ưu đãi qua email): chữ dưới ô Email Hồ sơ đổi thành
  "Để quán gửi hoá đơn và liên hệ về đơn hàng. Để trống rồi lưu là xoá email." (KH-EMAIL-CHU-1). MỘT công tắc "Nhận thông báo" (đơn sẵn sàng + khuyến mãi, quà tặng; mặc định tắt)
  và xin quyền thông báo đúng lúc dùng nhắc việc — làm cùng KH-CN2 / KH-CS-2, gộp T6 11.12.
- **10:24–11:35 — Thẻ hạng dùng ảnh POS hoàn chỉnh** (KH-THE-ANH-1): có ảnh thẻ ở POS → App chỉ hiện ảnh + khung −% (số % theo POS), không ghi chữ nào khác lên ảnh
  (trước đó HD-43 ghi chữ App lên ảnh → chữ 2 lớp). Khung: Vàng viên nâu đậm chữ vàng kem, Kim Cương viên trắng ánh xanh chữ xanh đậm (mẫu chủ quán 11:32), hạng khác nền mờ chữ trắng.
  Ảnh thẻ không in sẵn −% (POS đã thay 11:31). Ưu đãi chào mừng là mã voucher, không phải thẻ. Hạng chỉ cấp (Kim Cương) hiện ở cuối Menu › Thẻ thành viên, dưới ghi
  "Thẻ khách hàng đặc biệt · Không bán". Không ảnh → thẻ App tự vẽ như cũ. (Công tắc bật / tắt −% ở POS: chủ quán nêu 10:28, chưa làm — cần POS thêm trường.)
- **08:51 — Ngày giỗ LUÔN theo âm lịch** ("Phần nhắc lịch giỗ là nhớ phải theo lịch âm"): form Người thân chọn Ngày giỗ → không còn nút Dương / Âm (hiện "Ngày giỗ tính theo âm lịch");
  thêm / sửa giỗ dương bị từ chối; giỗ dương lưu trước đó vẫn đọc, mở ra sửa thì đổi sang ngày âm của lần giỗ tới. Sinh nhật vẫn chọn Dương / Âm. (KH-GIO-AM-1; khác demo pplForm vì quyết định này.)
- **07:21–08:21 — Địa chỉ giao:** cách A ở Tài khoản (vị trí khoá "Đã xác định được vị trí giao hàng", không hiện mã; có vị trí thì ẩn Phường; "Ghi chú cho shipper" — tạm lưu trên máy);
  cách B Sổ địa chỉ do POS làm (SO-DIA-CHI-1, từ 09.12; bản 46). Chữ / thứ tự ô đồng nhất App ↔ POS (thư 08.12d, POS nhận hết 08.12c). Có vị trí thì ô chữ không bắt buộc (07:54) — App bỏ chặn khi máy chủ POS nhận.

## 02.12.2026
- **Địa chỉ giao (KH-MUA-3, chủ quán duyệt trang "Địa chỉ giao hàng mới" bản 2: 1a 2a 3a 4a):** khối Giao đến = nút "Lấy địa chỉ giao hàng bằng vị trí của tôi" (trên cùng)
  + 3 ô: Số nhà, ngõ / ngách, tên đường (bắt buộc) · Phường / Xã (chọn trong 126 đơn vị mới, gõ tên cũ cũng ra; KHÔNG bắt buộc) · Tòa, tầng, phòng (cho tài xế). Phường cũ
  bị chia → dòng hướng dẫn "không chắc thì bấm lấy vị trí hoặc để trống" (2a). Đã định vị → ô xanh "Đã định vị · Cách quán X km" + "Bỏ vị trí" + "Xem vị trí trên
  bản đồ ›" (link Google Maps thường, miễn phí, không khoá) — App KHÔNG tự đổi vị trí thành chữ địa chỉ (cần dịch vụ bản đồ trả phí, đã bỏ), khách vẫn tự gõ số nhà /
  đường (3a). Thiếu số nhà khi chưa định vị → nhắc một lần, bấm lần nữa vẫn tính phí (4a).
- **Bỏ "rượu" khỏi Văn khấn (KH-ND-4, chủ quán 07:26 + 08:15 "thay rượu bằng trà", thư chat iPhone):** để App Store xếp 9+ — chỗ đã có trà thì chỉ bỏ rượu, chưa có
  thì thay bằng trà; riêng "rượu nếp" Tết Đoan ngọ → "nếp cẩm" (11:43). Giữ lời khuyên NÊN TRÁNH rượu ở Trắc nghiệm / theo mùa.
- **Tên miền tuquyduong.com (KH-CF-1):** chuyển sang dự án Cloudflare Pages `app-kh` **tối T6 04.12 sau giờ đóng cửa** (không sớm hơn — chưa muốn người lạ thấy App
  đang xây); KHÔNG xoá dự án `tuquyduong` (trang cũ) — chỉ gỡ tên miền, giữ làm đường lui; không làm màn "Sắp khai trương". Chat App KH soạn hướng dẫn bấm.
- Chat App KH luôn báo chat App iPhone khi việc App KH có liên quan (chủ quán dặn 02.12).
- **Chat soát cuối KH-MUA-3 (02.12) — 3 chỗ máy làm khác phiếu, chat chấp nhận:** (1) K10: tệp dữ liệu `src/duLieu/phuongHaNoi.js` (1661 chuỗi có dấu — tên phường)
  được một dòng nợ riêng như `tracNghiem.js` (dữ liệu tĩnh, không phải chữ giao diện); (2) link bản đồ dạng `https://www.google.com/maps?q=<lat>,<lng>` (K2 chặn chữ
  "api" đứng riêng) — vẫn miễn phí, không khoá; (3) `docToaDo` nằm ở `src/diaChiGiao.js` thay vì `giaoHang.js`.
- **Demo Văn khấn:** bảng VK của `thiet_ke/app_kh_demo.html` + `thiet_ke/mau_man_to/mau_man_to.html` sửa theo quyết định 02.12 (rượu → trà; rượu nếp → nếp cẩm) —
  KHÔNG phải lệch demo. Lời khuyên NÊN TRÁNH rượu ở Trắc nghiệm / theo mùa giữ nguyên.
- **KH-MUA-4 (Sonnet, trước khai trương):** Chi tiết / Lịch sử đơn và hộp "Ahamove hiểu là" KHÔNG hiện mã vị trí; địa chỉ có tên quận / huyện cũ mà chưa chọn Phường
  mới → dòng nhắc (không chặn).
- **Đồng ý chính sách + xoá tài khoản (chủ quán 02.12 17:12 / 17:33 / 18:32):** ô đồng ý lúc đăng ký (KHÔNG đánh sẵn; chưa đánh → nút mờ + dòng "Cần đồng ý Chính sách riêng tư
  để tạo tài khoản."); khách cũ / khách quầy hỏi MỘT lần bằng màn có nút "Đồng ý và tiếp tục" + "Để sau" (Để sau = đăng xuất, vẫn xem Menu); KHÔNG hỏi tuổi; KHÔNG bảng báo
  riêng "vị trí là dữ liệu nhạy cảm" (đã nằm trong chính sách mục 2c). Làm CHUNG KH-IOS-WEB-2 (gộp tối CN 06.12 TRƯỚC POS DONG-Y-1).
- **Nội dung Chính sách riêng tư CỐ ĐỊNH trong mã App** (ngoại lệ §11 "sửa được ở /admin"): mỗi phiên bản một tệp `src/noiDung/coDinh/chinh_sach_v<N>.md`, KHÔNG sửa đè bản đã
  phát hành — git giữ nguyên văn = bằng chứng khách đồng ý nội dung gì; POS chỉ lưu số phiên bản + giờ. Đổi chính sách = tệp mới + số mới, qua chat.
- **Nút Xoá tài khoản hiện sẵn** (`hien.xoaTK` mặc định BẬT, thay ghi chú 01.12 "TẮT tới khi POS gộp"): POS chưa có cửa → 404 → màn "đang tạm đóng" — chủ quán không phải bật
  công tắc sau khi POS gộp. Tệp `apple-app-site-association` tách khỏi KH-IOS-WEB-2 (cần Team ID — làm khi chat iPhone có).
- **Sao lưu Drive (chat App KH xác nhận 02.12):** `giuTheoTang_` giữ 7 ngày + 4 tuần + 12 tháng, bản bỏ vào Thùng rác Drive (tự xoá sau 30 ngày) → chính sách ghi "sao lưu
  tự động tối đa 13 tháng".
- **KH-NAP-2 (chủ quán 02.12 18:32 "làm luôn"):** ô "Nạp tiền" sau "Thẻ thành viên" trong Menu + nhóm gói nạp, nút "Nạp" → Thanh toán nạp có sẵn; trước khai trương.
- **Chế độ sửa phải tới được MỌI mục (chủ quán 02.12 19:20):** chủ quán không tìm thấy mục Hỗ trợ (SĐT / Zalo / email) ở /admin — nhóm "Hỗ trợ" không có bút nào (màn trống khi chưa
  có liên hệ). → KH-ADMIN-2 (Sonnet, trước khai trương): "Chữ của màn này" theo màn đang đứng (`src/noiDung/manNhom.js`) + ô "Tìm chữ" trên toàn danh mục + sửa hiển thị bảng;
  bài `thu_KHADMIN2` đòi mọi nhóm / tuyến mới gắn vào `manNhom.js` (việc nào thêm nhóm / tuyến thì gắn luôn). Luật ghi CLAUDE.md §11.
- **03.12 — Chat soát cuối KH-MUA-4 + KH-NAP-2 ĐẠT:** cổng tinh + chay (KHONG_TRINH_DUYET=1) cả hai; cây gộp main + MUA-4 + NAP-2 `--day-du` Chromium 82 · 0; so 299 ảnh với main:
  khác chỉ ở vệt sáng lướt (thẻ Hôm nay, chữ hạng) và đồng hồ đếm ngược QR; ảnh mới menu_nap_* (ô Nạp tiền sau Thẻ thành viên, mỗi gói một thẻ + nút Nạp) và a4 (nhắc chọn Phường mới).
  NAP-2 không đụng luồng tiền (chỉ lối vào Menu → /uudai/vi/nap?goi=).
- **03.12 — Vùng "tai thỏ" trong App iPhone (chủ quán 10:31 cho làm, thư chat iPhone 03122026d):** tiêu đề / nút đầu mọi màn bị Dynamic Island che (viewport-fit=cover) →
  KH-IOS-WEB-4 (Sonnet, gộp tối CN 06.12 cùng WEB-1): MỘT biến `--an-tren: env(safe-area-inset-top, 0px)` ở `giaoDien.css`, cộng vào khoảng đệm trên của `.screen` + dải / lớp phủ
  mép trên; web thường = 0 → không đổi điểm ảnh; nền vẫn liền dưới tai thỏ. Màn / lớp phủ mới về sau dùng `var(--an-tren)` (không gọi thẳng `env(safe-area-inset-top`).
- **03.12 13:02 — Mở làn A App KH (việc không cần POS, chủ quán "mở máy làm luôn"; thư POS `YEU_CAU_POS_GUI_APPKH_03122026.md`, kế hoạch chung tới 10.12):**
  KH-CAI-1 (Sonnet): Android nút "Cài App" bấm một lần là hiện hộp cài của Android; iPhone Safari bảng 5 bước có hình (video nổi giọng đọc để đợt sau) + nút "Tải trên App Store"
  khi chủ quán dán link ở /admin (`cai.appStore`); trong Zalo / Facebook chỉ cách mở bằng trình duyệt; không bắt cài; mẫu `viec/KH-CAI-1/mau.html` chờ chủ quán duyệt (đề xuất ẩn dải 30 ngày).
  KH-THU-2 (Sonnet) bài thử không đọc lịch sử git + khung thử nạp đủ CSS. KH-CHU-MA-1 (Sonnet): CHỈ chữ App hiện cho từng MÃ lỗi POS trả về — mục `loiQuay.<MÃ>` ở /admin,
  trống = dùng lời quầy (không đổi gì khi chưa gõ); chữ POS gửi trong dữ liệu (`thong_bao_tien_ve`, `ly_do_huy`, tin báo đơn) là CHU-KHACH-1 ở Cài đặt POS (T6 11.12) — không làm trùng.
  KH-SUA-2 (Sonnet) 21 mục lỗi nhỏ; hoãn (14)(21); (19) chờ chủ quán. KH-UI-4 (Opus) màn rộng ≥ 1024 px theo mẫu 29.10, tệp CSS mới, gộp SAU lô CN 06.12.
  Nhóm danh mục mới của các việc này gắn `manNhom.js` lúc gộp (KH-ADMIN-2 chưa gộp).
- **04.12 — Chat soát cuối KH-ADMIN-2 + KH-THU-2 ĐẠT:** cổng tinh + chay (KHONG_TRINH_DUYET=1) cả hai (ADMIN-2 sau commit PHIEU bản 2 thêm "## Bài thử cũ sửa"
  thu_KHADMIN1 D5, chủ quán duyệt Câu hỏi 1); cây gộp main + ADMIN-2 + THU-2 `--day-du` Chromium 0 hỏng. Từ nay `src/noiDung/manNhom.js` có ở main: mọi nhóm / tuyến mới gắn ở đây
  (CLAUDE.md §11); chat soát thay gắn thêm nhóm Ví + Bảng chọn gói nạp cho tuyến menu (ô Nạp tiền NAP-2); việc đang làm ghi "Gắn manNhom khi gộp" (CHU-MA-1, CAI-1, UI-4, WEB-2) → chat gắn lúc gộp.
- **04.12 — Mở KH-AASA-1** (thư chat iPhone 10:10: Apple duyệt tài khoản, Team ID `H63NR49G2U`, bundle `com.tuquyduong.app`): tệp tĩnh
  `public/.well-known/apple-app-site-association` (mọi đường mở App iPhone, TRỪ `/admin*`) + khối `_headers` Content-Type JSON. Sonnet, gộp tối CN 06.12 cùng lô iPhone,
  sau khi tên miền tuquyduong.com đã chuyển (tối T6 04.12). Không có tệp thì link vẫn mở Safari — không chặn nộp Apple 07.12.
- **04.12 — Chat App KH TỰ GỘP (chủ quán 14:42 "bạn tự gộp"):** chat có quyền push kho APP-KH (`add_repo` access push); soát cuối ĐẠT (cổng tinh + chay, `--day-du` Chromium trên CÂY GỘP, so ảnh) rồi chat gộp nhánh vào main (`--no-ff`, thử `--day-du` trên cây gộp, push) và tự ghi sổ bằng commit `TIEN-DO: …`; chủ quán không phải bấm Merge hay chạy script ghi sổ nữa. KHÔNG gộp từ 18:00 T6 04.12 tới 8:00 CN 06.12 (khai trương T7 05.12), trừ lỗi gấp ở quầy. Nhóm `man` / tuyến mới của nhánh tách trước ADMIN-2 gắn `manNhom.js` ngay sau commit gộp.
- **04.12 — Chép hợp đồng POS v32** (main POS fb36fcf; v27 NGHI-LE-1 `bao_nghi`, v28 `AHAMOVE_KHOA_SAI`, v29 DANH-GIA-1, v30 HO-SO-2, v31 DOI-DIEM-1, v32 VI-QUA-1) vào `thiet_ke/HOP_DONG_API_KH.md` + `viec/KH-HD-32/hop_dong_v32.md` (các bài thử A1 ghim bản mới nhất); bài `thu_KHMUA3` D1 nhận bản mới nhất. **Phát hiện:** POS thật đặt tên cửa đổi quà là `GET /qua`, `POST /qua/:id/doi`, `GET /qua-da-doi` — App KH-DOI-1 gọi tên hẹn cũ (`/kho-qua`, `/doi-diem`, `/qua-cua-toi`) → KH-DOI-2 đổi cửa. Cầu nối iPhone mục 2: Info.plist CÓ `NSLocationAlwaysAndWhenInUseUsageDescription` cùng câu `WhenInUse` (chỉ vì plugin có tham chiếu — ITMS-90683, chủ quán duyệt 04.12); App KHÔNG BAO GIỜ xin quyền Always.
- **03–04.12 — Quyết định chủ quán chép vào sổ (chưa ghi trước đó):** Cài App: Android nút "Cài App" hiện hộp cài của Android; iPhone khi đã có trên App Store thì mở thẳng App Store, không hướng dẫn; 2 mã QR (iPhone / Android) → `/cai-app`; video nổi để sau; hộp cài của Chrome chỉ hiện sau khi khách chạm ≥ 1 lần + xem ≥ 30 giây. Câu ngày sinh mới (KH-HOSO-1): "Ngày sinh — để Tứ Quý Đường gửi bạn món quà sinh nhật dành riêng cho bạn. Ngày sinh chỉ nhập một lần và không thay đổi được sau đó, bạn vui lòng nhập thật chính xác. Khi nhận quà, quán sẽ nhờ bạn cho xem giấy tờ có ngày sinh — chỉ để quà đến đúng tay bạn." Sửa ở /admin → App iPhone tự cập nhật (nội dung tải lúc mở App; CORS `capacitor://localhost` cho `/api/nd` nằm trong POS XOA-TK-1). Chính sách riêng tư bản 2 (~12.12, chat iPhone soạn) chỉ thêm email + giới tính và câu "tiếng ghi âm nhắc việc chỉ lưu trên điện thoại"; trắc nghiệm KHÔNG gửi về quán. Apple: tài khoản duyệt 04.12, Team ID `H63NR49G2U`, bundle `com.tuquyduong.app`, nộp App 07.12; từ bản 8 dựng bằng Xcode 27 / iOS 27. Hỗ trợ: chủ quán tự điền SĐT / Zalo / email ở /admin; địa chỉ mặc định "Liền kề 4 - 129 Trương Định, phường Tương Mai, Hà Nội".
- **04.12 — Mở lô 1 theo trang duyệt một lần (chủ quán duyệt 03.12 15:57; POS đã gộp phần quầy):** KH-DOI-2 (Opus: đổi cửa theo POS v31 — voucher đổi trên App KHÔNG PIN gửi `ma_bam`, `DA_DOI_ROI` coi như đã đổi; quà hiện vật CHỈ đổi ở quầy; phiếu "Chờ nhận" hiện MÃ CHỮ, không QR; `hien.dq` GIỮ TẮT tới khi chủ quán thử) · KH-VI-2 (Opus: dòng Quà chào mừng ở Ví + lịch sử + nhắc "không dùng cho thẻ / nạp / gift card / gói" + bảng báo lần đầu; dòng trừ quà riêng ở Thanh toán CHỜ POS báo tên trường → KH-VI-2b) · KH-TN-1 (Sonnet: hỏi "kết quả phù hợp bao nhiêu %", Trên 80% mới hiện "Gợi ý theo thể chất", KHÔNG gửi gì về quán) · KH-NGHI-1 (Sonnet: một dòng chữ nhỏ dưới lời chào, CHỈ Trang chủ) · KH-HOSO-1 (Sonnet: email + giới tính, công tắc TẮT tới Chính sách bản 2). Chưa mở (chờ): KH-GIAO-2 + KH-VI-2b (chờ tên trường POS), KH-GOOGLE-1 / KH-NHAC-2 / KH-TB-WEB + KH-TB-1 / KH-QUA-1 / KH-GT-1 (xem trả lời chủ quán), KH-ND-2 (câu hỏi ranh giới ảnh / mô tả món). Bỏ: KH-QUET-2, KH-GOOGLE-0.
- **04.12 17:30 — Mở KH-IOS-WEB-5 (Opus) — rà soát hiển thị App iPhone:** chủ quán chụp TestFlight: thoát App rồi mở lại, màn Đăng nhập bị phóng ~1,2 lần và lệch phải ("lỗi này đã xảy ra trước đây"; chủ quán: rà soát mọi lỗi hiển thị tỉ mỉ). Chưa biết nguyên nhân (không dựng lại được ngoài WKWebView): quét mọi màn × 360/390/430 × chữ to tìm chỗ tràn ngang, thêm `touch-action: manipulation`, chuẩn lại khung nhìn khi quay lại từ nền; `maximum-scale=1` để chủ quán quyết (trợ năng). Dải "Hôm nay" bị tai thỏ che = KH-IOS-WEB-4 (chưa gộp, gộp sáng CN 06).
- **04.12 18:35 — Video trong App = NHÚNG YouTube (chủ quán chốt):** quán đăng video lên kênh YouTube (để "Công khai" hoặc "Không công khai" — "Riêng tư" không nhúng được); ở /admin dán link vào ô "Link YouTube" của từng món (Trang món) và ô "Video hướng dẫn dùng App" (Trang chủ, khối demo `home.guide`); có link thì hiện, trống thì ẩn. Nhúng qua `youtube-nocookie.com` (YouTube chỉ ghi nhận khi khách bấm phát), `playsinline` (không bung toàn màn trên iPhone), KHÔNG tự phát, gợi ý cuối video chỉ của kênh quán (`rel=0`); có ảnh bìa trước khi tải. App KHÔNG lưu / tải video lên máy chủ; App iPhone không phải nộp lại Apple khi đổi video. Chính sách riêng tư bản 2 (~12.12, chat iPhone soạn) thêm câu về YouTube. Việc KH-VIDEO-1 (Sonnet), làm sau 10.12, sau KH-ND-2.
- **04.12 17:12 — Thông tin món chi tiết (KH-ND-2) nhập ở /admin (chủ quán)** — nội dung nhóm D, không ở POS.
- **04.12 — KH-GOOGLE-1 không còn chờ POS:** hợp đồng v29 đã có `GET /danh-gia`, `POST /danh-gia/mo`, `POST /danh-gia/da-danh-gia` (mặc định TẮT). Mở được ở lô sau.
- **04.12 18:40 — KH-DOI-2 phiếu bản 2 (chủ quán duyệt Câu hỏi của máy):** thêm `src/pages/KiemKhop.jsx` + `src/App.jsx` vào Phạm vi.
- **04.12 19:30 — POS trả lời thư 04.12 (bản hẹn tên trường, `thiet_ke/trao_doi/TRA_LOI_POS_04122026.md`) → mở lô 2:** KH-GIAO-2 (Sonnet: `AHAMOVE_KHOA_SAI` + dòng "Mã Ahamove −X", phí giao vẫn là phí gốc, KHÔNG hiện mã) · KH-VI-2b (Sonnet: "Trả bằng Quà chào mừng −X" chỉ khi trả bằng tài khoản; bắt đầu sau KH-VI-2) · KH-QUA-1 (Opus, CHỜ DUYỆT KẾ HOẠCH: mua thẻ quà chỉ QR qua luồng đơn nạp, "Thẻ đã mua" + Chia sẻ link `/nhanqua?ma=`, nhập mã ở Ví; khách bấm Nhận mới gửi) · KH-GT-1 (Sonnet: ô "Mã giới thiệu" không bắt buộc ở bước Thông tin, link `/moi?ma=`; mã sai App không báo gì — POS không cho dò mã; mục "Mời bạn bè" chỉ khi `gioi_thieu.bat`) · KH-GOOGLE-1 (Sonnet: thẻ ở Tài khoản theo cửa v29). Cửa chưa vào hợp đồng → `DA_HEN_POS`; POS đổi tên phải báo bằng file. THONG-BAO-1 vẫn gộp tối CN 06 → KH-TB-WEB + KH-TB-1 mở sau đó.

## 07.12.2026
- **07.12 21:50 — chủ quán chọn "Đưa cả 3 vào bản nộp đầu"**: bản App iPhone nộp Apple đầu tiên có luôn cầu nối v2 — báo "đơn sẵn sàng" (APNs), nút "Thêm vào Ví Apple",
  lưu tệp qua bảng Chia sẻ. Thư iPhone `claude/YEU_CAU_APPKH_GUI_IOS_07122026b.md` (hàm 9–14), thư POS `…_POS_07122026g.md` (cờ `the_vi` trong `/toi`). App KH đổi `cau_noi` lên 2
  CHỈ khi khung v2 có trên TestFlight. Song song: máy KH-HD-43 làm sẵn ảnh nhóm / hạng / gói / quà + thông tin quán (nhánh, gộp khi POS gộp v43).
- **07.12 21:40 — gộp KH-IOS-WEB-3** (chuyển dữ liệu máy bằng tệp: Tài khoản › "Lưu dữ liệu ra tệp" / "Nhập dữ liệu từ tệp"): trước hẹn gộp SAU khi nộp Apple; chủ quán 21:15 hoãn nộp
  để hoàn thiện → gộp ngay để có trong bản nộp. Thứ tự Tài khoản: … Mật khẩu · 2 dòng dữ liệu tệp · Hỗ trợ · Chính sách · Đăng xuất · Xoá tài khoản.
- **07.12 21:25 — Hợp đồng POS v42** (KH-HD-42, THONG-TIN-MON-1): giới thiệu dài + link video món đọc từ `/menu` (`gioi_thieu`, `youtube`); mục /admin `mon.chiTiet` BỎ,
  ô ✎ Giới thiệu (KH-GT-MON-1) thành 🔒 chỉ đường "POS › Kho › Thiết lập › Món & công thức › (món) › Thông tin cho khách (App)". Sửa §11 CLAUDE.md: nhóm A gồm cả giới thiệu dài + video món.
- **07.12 21:15 — chủ quán CHƯA gửi Apple duyệt**: muốn App hoàn thiện hơn trước khi nộp.
- **07.12 18:21 — chủ quán chọn cắt ảnh món lệch xuống 3/4** (thay giữa ảnh — ly nằm phần dưới ảnh): KH-CAT-ANH-1, gop-35.
- **07.12 18:01 — chủ quán chọn (b):** "Bán chạy nhất" và "Món quán giới thiệu" ở Trang chủ GIỮ tự chọn ở /admin (không lấy doanh số POS). Không thư POS.
- **07.12 18:10 — Hợp đồng POS v41** (KH-HD-41, WALLET-1): thêm `GET /the-vi` (thẻ hội viên trong Ví Apple, tệp .pkpass, công tắc POS mặc định TẮT). App web không gọi;
  nút "Thêm vào Ví" làm ở App iPhone khi cầu nối có hàm 11. Rà đồng bộ POS ↔ App (chủ quán 17:54) → thư POS e bản 18:05 thêm ảnh quà (`/qua[].anh`) + thông tin quán.
- **07.12 17:39 — chủ quán: "từ nay về sau khi thêm nhóm hoặc món thì bên App KH cũng tự cập nhật"** → NGUYÊN TẮC: thêm / sửa / ẩn nhóm, món, ảnh, hạng, gói nạp ở POS
  thì App tự thấy (≈ 1 phút) — App KHÔNG giữ danh sách cứng, không sửa code, không cần hợp đồng mới; ảnh đi đường có phiên bản (như ảnh món v21). Ảnh nhóm / hạng / gói
  chưa có trong `/api/kh` → thư POS `claude/YEU_CAU_APPKH_GUI_POS_07122026e.md` (bản 17:55, ANH-APP-1: `nhom_ds[]`, `/hang[].anh`, `/goi-nap[].anh`, `o_co_dinh`).
- **07.12 17:15 — chủ quán chọn Mẫu A: mô tả ngắn 2 dòng trên thẻ món ở Menu** (giữ 2 cột; ngoài demo). Cùng lượt thêm phần demo còn thiếu: nút ▶ trên ảnh thẻ món có video,
  nút "🔊 Nghe giới thiệu" ở Trang món (KH-THE-MON-1, gop-31). Mô tả nên ~1 câu, dưới 80 ký tự để hiện trọn trên thẻ (POS cho tối đa 160).
- **07.12 15:51 — chủ quán: "làm luôn mô tả ở POS quản lý luôn cho tiện"** → MỌI thông tin món cho khách nhập ở MỘT chỗ trong POS (Kho › Thiết lập › Món & công thức › món):
  mô tả ngắn, thành phần, công dụng, nhu cầu, thể chất **và giới thiệu dài + link video YouTube** (trước ở /admin `mon.chiTiet`). Thư POS `claude/YEU_CAU_APPKH_GUI_POS_07122026c.md`
  (bản 15:55): `/menu` thêm `gioi_thieu`, `youtube` (bản hợp đồng mới). POS gộp → App chép hợp đồng, Trang món đọc từ `/menu`, mục /admin thành 🔒; sửa bảng §11 CLAUDE.md
  (nhóm A thêm "giới thiệu dài + video món"). Tới lúc đó App giữ nguyên (ô ✎ KH-GT-MON-1 vẫn chạy).
- **07.12 15:55 — Plus Code đặt ĐẦU địa chỉ giao** (KH-MUA-5, gop-29, theo chat thử Ahamove 15:35): App gửi `"<mã>, <đường>, <Phường>, Hà Nội"`; vẫn đọc địa chỉ cũ mã cuối.
  Lý do: mã cuối bị Ahamove bỏ qua với địa chỉ "ngách … ngõ …". `toa_do` bản thử luôn null — xem lại khi chuyển bản thật.
- **07.12 15:21 — chủ quán: "chưa có ô cho mô tả giới thiệu sản phẩm"** → KH-GT-MON-1 (gop-28): ở Chế độ sửa, Trang món nào cũng có ô **Giới thiệu món**
  (✎ mở đúng dòng món đó, mã tự điền) và dòng 🔒 "Mô tả và thành phần — nhập ở POS › Sản phẩm › Thông tin món" (đúng chỗ demo đặt mô tả). Khách không thấy ô trống.
  Ranh giới giữ nguyên: mô tả ngắn / thành phần / công dụng = POS; giới thiệu dài + video = /admin.
- **07.12 15:15 — Hợp đồng POS v40** (KH-HD-40, XOA-TK-1 — POS gộp PR #178, main `b121eae`): nút **Xoá tài khoản** chạy thật (App làm sẵn ở KH-IOS-WEB-2 — trước
  đây hiện "tạm đóng"). `DA_HEN_POS` giờ RỖNG; 3 mã lỗi mới (XAC_NHAN_SAI, CON_DON_DANG_LAM, TK_GIA_DINH) có ô ở /admin › Báo lỗi từ quầy; POS tắt công tắc → 404 → App
  tự về "tạm đóng". Không đổi giao diện. Đây là điều Apple bắt buộc (5.1.1(v)) cho bản nộp.
- **07.12 14:27 — chủ quán chọn C (qua chat iPhone): hạ thanh tab dưới 6 điểm** trong App iPhone → gop-26: `--thanh-dem-duoi: max(0px, calc(6px - env(safe-area-inset-bottom)))`
  (máy có vạch vuốt: đệm thêm 0; web / máy không vạch vuốt: giữ 6 px), ◆ dưới mục đang chọn nhích lên 2 px. Đi theo tự cập nhật, không nộp lại Apple.
  Chat iPhone đã sửa lỗi App không nhận gói (Cloudflare không phục vụ `_headers`) — 14:02 App đã chạy gói `ab31761`, tai thỏ ĐẠT.
- **07.12 13:00 — gộp KH-SUA-NHO-3** (gop-25): thanh "Chế độ sửa" /admin, lời báo nổi và đệm cuối màn khi đang sửa đặt theo `--thanh-cao` (khe đặt tên ở `thanh_duoi.css`), màn rộng giữ số cũ;
  `api.js`: 401 về muộn của token cũ không xoá phiên mới. App iPhone: XOA-TK-1 của POS đã xong nhánh (hợp đồng v40, cổng ĐẠT) — chờ POS gộp; IOS-4 chờ chat iPhone soát + chủ quán gộp.
- **07.12 12:35 — gộp KH-TN-3** (gop-24): màn kết quả Dưới 80 % / chưa trả lời có "Món quán gợi ý cho bạn" (Quán giới thiệu · Bán chạy nhất · Ưu đãi nhiều nhất); Trang chủ có "Gợi ý hôm nay"
  (đã đăng nhập + Trên 80 %: "Hợp với thể … của bạn"; còn lại: "Quán gợi ý hôm nay" từ danh sách /admin `goiY.mon`, trống thì ẩn). Chat sửa `src/dungTracNghiem.js` (klLuu mang `phuHop`) + ca thử.
  KH-IOS-WEB-3 đã ghép sẵn ở nhánh `chuan-bi/gop-KH-IOS-WEB-3` — gộp ngay sau khi nộp Apple. Mở KH-SUA-NHO-3 (Sonnet).
- **07.12 10:35 — chủ quán chọn (trắc nghiệm / món gợi ý)**: khách "Dưới 80 %" hoặc bỏ qua câu % → màn kết quả hiện món Quán giới thiệu (danh sách mới ở /admin) · Bán chạy nhất · Ưu đãi nhiều nhất
  (không gợi ý theo thể); Trang chủ thêm khối "Gợi ý hôm nay" cho MỌI khách (Trên 80 % đã đăng nhập: theo thể của khách; còn lại: Quán giới thiệu, trống thì ẩn). Mở KH-TN-3 (Sonnet).
- **07.12 10:00 — gộp KH-SUA-TONG-1** (gop-23): Theo dõi đơn chờ trả có dòng "Đã giảm" (`giam` v12, POS tính) khi chưa có tờ hoá đơn; hết phiên (401) → báo "Phiên đăng nhập đã hết…",
  trang cần đăng nhập đưa tới đăng nhập rồi về đúng trang, trang ai cũng xem ở lại (Đăng xuất tự bấm → Trang chủ, không báo); Thanh toán có món vừa hết → "<món> vừa hết…" + "Về giỏ hàng";
  "Huỷ đơn" / "Huỷ đơn đó" hỏi lại một lần; thẻ mời thông báo không hiện ở đơn quầy (`kenh` = quay). **Menu tự làm mới** (thư POS 07.12): ngầm khi App hiện lại, mỗi 60 giây ở Menu / Trang món / Giỏ,
  khi vào Thanh toán (`GIAY_LAM_MOI_MENU` ở `src/menuLuu.js`); giống thì không vẽ lại, lỗi giữ bản cũ. Chat duyệt Q1–Q5 (giấy tờ). Hỏi POS: `giam` có gồm mã giảm phí Ahamove không.
- **07.12 09:45 — gộp KH-THANH-DUOI-1** (gop-22): thanh tab dưới (điện thoại) biểu tượng 28 → 33 px, chữ 10 → 11 px, thanh cao thêm ~8 px; đệm cuối màn theo chiều cao thanh;
  màn rộng ≥ 1024 px không đổi. Số đặt MỘT chỗ ở `src/giaoDien/thanh_duoi.css` (biến `--thanh-*`). Khác demo vì chủ quán yêu cầu 07.12. Phát hiện để sau: `.cms-bar{bottom:86px}` (/admin) đè thanh ~9 px trên iPhone.
- **07.12 08:45 — gộp KH-SUA-TONG-3** (gop-21): /admin "Đi tới màn" có 🔒 "cần đăng nhập khách" (phương án (a) chủ quán chọn), giờ ở /admin hiện "HH:mm dd/mm/yyyy" (`qt` tự đổi `{luc}`),
  tên màn không trùng ("Thanh toán (đơn hàng / thẻ hạng)", "Trắc nghiệm (giới thiệu / đang làm)", "Kế hoạch · Theo mùa"). `dsManDi` dời sang `src/noiDung/quanTri.js`.
- **07.12 07:58 — chủ quán: "Thanh ở dưới cho to lên 1 chút"** (thư POS `YEU_CAU_POS_GUI_APPKH_07122026b.md`) → KH-THANH-DUOI-1 (Sonnet): KHÁC demo vì chủ quán yêu cầu — biểu tượng tab +15–20 %,
  chữ +1–2 px, thanh cao hơn, màn rộng ≥ 1024 px không đổi; CSS ở tệp riêng `src/giaoDien/thanh_duoi.css`. Hạng "TEST" hiện cho khách là dữ liệu POS (App chỉ hiện hạng đang bật) → chủ quán tắt ở POS.
- **07.12 08:15 — gộp KH-SUA-TONG-4** (gop-20): biểu tượng `i-store` sửa đường vẽ hỏng (demo cũng hỏng — ngoại lệ duy nhất của sprite), "Đã hủy" → "Đã huỷ", Enter xác nhận PIN trên máy tính,
  giỏ 360 px: nút "Tiếp tục" một dòng (lề ngang 15 px ở màn ≤ 380 px — demo cũng xuống 2 dòng, khác demo theo phiếu), gợi ý ô mã 12.5 px. T-09 đã xong từ KH-IOS-WEB-2. Chat duyệt 2 câu hỏi giấy tờ.
- **07.12 07:55 — thư POS** `YEU_CAU_POS_GUI_APPKH_07122026.md` (Menu tự làm mới món còn / hết): gộp vào KH-SUA-TONG-1 (cùng tệp Thanh toán / App.jsx); trả lời `TRA_LOI_APPKH_GUI_POS_07122026.md`, POS đồng ý ~60 giây.
- **07.12 07:45 — gộp KH-TB-WEB** (gop-19): Web Push "Đơn đã sẵn sàng" (hợp đồng v38). Tài khoản › Cài đặt có công tắc "Thông báo đơn sẵn sàng" (chỉ hiện khi quán đã bật ở POS);
  Theo dõi đơn nhận tại quán (đã trả / đang làm) có thẻ mời "Bật thông báo" / "Để sau" (Để sau: 7 ngày mới mời lại, tối đa 3 lần); App KHÔNG tự hỏi quyền khi mở; chạm tin → mở đúng đơn.
  Đăng xuất / xoá TK gỡ máy khỏi POS; hết phiên / "Để sau" ở màn đồng ý thì giữ. Trong App iPhone ẩn (KH-TB-IOS). Chat duyệt Q1–Q4 của máy: thêm `TheoDoiDon.jsx` vào phạm vi + `thu_KHTOPPING1.js`
  (SW_BAM) là bài cũ sửa (giấy tờ); 3 chỗ khác demo theo phiếu (công tắc thay ›, nút "Để sau", không bảng xin quyền riêng) — DUYỆT; bỏ `badge` (biểu tượng Android thành ô trắng) — DUYỆT.
  Phát hiện để KH-SUA-TONG-1: thẻ mời có thể hiện ở đơn quầy mở trong Theo dõi đơn; KH-IOS-WEB-3 (chuyển dữ liệu bằng tệp) phải BỎ khoá `kh_thong_bao`.
- **07.12 07:15 — chủ quán chọn (a) cho T-05**: "Đi tới màn" ở /admin đánh dấu 🔒 "cần đăng nhập khách"; dữ liệu khách mẫu vẫn hoãn. Mở KH-SUA-TONG-3 (Sonnet) + KH-SUA-TONG-4 (Sonnet), mỗi máy một nhóm tệp riêng.
- **07.12 07:00 — gộp KH-THU-TONG-1** (gop-18): rà toàn App với POS giả — 0 lỗi CHẶN (tiền / đơn đúng mọi ca), 5 NÊN, 7 nhỏ (`viec/KH-THU-TONG-1/bao_cao_loi.md`).
  Bài khoá `thu_KHTONG1.js` + POS giả `viec/KH-THU-TONG-1/pos_gia.js` vào main; chat sửa POS giả (cửa `POST /toi/dong-y`, `dong_y_phien_ban`) và bài / công cụ đi luồng (đánh ô đồng ý khi đăng ký,
  không tính cửa `DA_HEN_POS`) cho khớp KH-IOS-WEB-2. Chia việc sửa KHÔNG chồng tệp: KH-SUA-TONG-4 (lặt vặt: T-06/08/09/11/12) chạy song song KH-TB-WEB;
  KH-SUA-TONG-1 (T-01…T-04 tiền / đơn + hết phiên — gộp T-02 vào vì cùng sửa `thu_KHTONG1.js`) sau TB-WEB + SUA-TONG-4; KH-SUA-TONG-3 (/admin T-05/07/10) khi chủ quán chọn a/b cho T-05.
- **07.12 01:30 — gộp KH-IOS-WEB-2 bản 2** (gop-17): ô "Tôi đồng ý Chính sách riêng tư" ở bước Thông tin khi đăng ký (không đánh sẵn; gửi `dong_y_chinh_sach` = số bản, DONG-Y-1 v39);
  khách cũ / khách quầy tạo hộ chưa đồng ý → màn hỏi một lần ("Để sau" = thoát như hết phiên, giữ dữ liệu trên máy); trang Chính sách riêng tư (bản 1 cố định trong mã) ở Tài khoản + Hỗ trợ;
  "Xoá tài khoản" ở cuối Tài khoản — POS chưa gộp XOA-TK-1 nên hiện màn "tạm đóng", POS gộp thì chạy thật. Chat duyệt Q2 của máy: thêm `manNhom.js` vào phạm vi và 2 bài cũ
  (thu_KHADMIN2, thu_KHIOSWEB5) — mục "Bản 2" của phiếu đã cho phép, cổng chỉ đọc hai mục chuẩn (giấy tờ, không đổi hành vi). Chat soát thay /ra-soat.
- **07.12 00:30 — gộp KH-NHU-CAU-2** (gop-16): Trang chủ / Menu / Trang món đọc nhu cầu do quán đặt ở POS (`nhu_cau_ds`, hợp đồng v37 — tên, ảnh, biểu tượng, thứ tự; POS cũ chưa có thì dùng 6 nhu cầu cũ);
  mục `home.need` ở /admin thành 🔒 "POS › Cài đặt quán › App khách hàng"; nhãn "Mới" (`moi` của POS, chữ sửa được ở /admin `mon.moi`); món hết hàng: CẢ thẻ mờ + "Đã bán hết", vẫn bấm xem,
  KHÔNG còn ẩn nhóm hết hàng (bỏ luật KH-MENU-DEU-1). Chữ "Hết hàng" ở thẻ / Trang món / giỏ đổi thành "Đã bán hết". Chat soát thay /ra-soat (máy nền không có agent phụ);
  A7 đỏ trên nhánh vì máy sửa rồi khôi phục nguyên `phieu.md` — chat chấp nhận (nội dung phiếu không đổi).
- **07.12 — chủ quán 22:25: "Bạn mở luôn các phiên cho tôi"** → chat mở máy chạy nền trong máy làm việc của chat, mỗi việc một thư mục riêng, chỉ push nhánh việc. Chủ quán dời lời nhắc tư vấn trắc nghiệm sang 09:00.

## 06.12.2026
- **Chủ quán 06.12 22:16:** (1) món hết hàng KHÔNG ẩn — cả thẻ làm mờ + chữ "Đã bán hết" (nhóm toàn món hết vẫn hiện) → bổ sung vào phiếu KH-NHU-CAU-2, bỏ luật ẩn nhóm của KH-MENU-DEU-1.
  (2) Mời bật thông báo phải KHÉO, đúng lúc khách thấy có lợi (sau khi đặt đơn nhận tại quán, ở Theo dõi đơn, công tắc ở Tài khoản; "Để sau" 7 ngày, tối đa 3 lần) → bổ sung phiếu KH-TB-WEB;
  không hứa nhắc lịch qua App web (chỉ App iPhone nhắc được khi đóng App). (3) Phần kết quả trắc nghiệm + món gợi ý cho khách < 80 % / chưa làm trắc nghiệm: chủ quán muốn tư vấn thêm — nhắc 07.12 sáng.
- **06.12 22:00 — Hợp đồng POS v39** (KH-HD-39, DONG-Y-1): `POST /toi/dong-y` gỡ khỏi `DA_HEN_POS` (còn 2 cửa XOA-TK-1). KH-IOS-WEB-2 bản 2 (Opus): ghép main mới vào nhánh, dùng DONG-Y-1 thật;
  xoá tài khoản vẫn hiện màn "tạm đóng" tới khi POS gộp XOA-TK-1 (đã chốt ở phiếu). Gộp ngay khi máy xong — cần cho bản App iPhone nộp Apple.
- **06.12 — KH-THU-TONG-1** (Opus, chỉ kiểm): chạy thử toàn bộ App như khách thật + /admin với POS giả, lập danh sách lỗi theo mức (CHẶN / NÊN / nhỏ) để chia việc sửa trước 09.12.
- **06.12 20:40 — Hợp đồng POS v38** (KH-HD-38): v37 NHU-CAU-1, v38 THONG-BAO-1. Mở KH-NHU-CAU-2 (Sonnet: nhu cầu từ POS + nhãn "Mới"; tên / ảnh nhu cầu ở /admin thành 🔒 POS)
  và KH-TB-WEB (Opus: Web Push "Đơn đã sẵn sàng", công tắc ở Tài khoản, KHÔNG tự hỏi quyền khi mở App; trong App iPhone ẩn — APNs làm sau ở KH-TB-IOS khi có cầu nối v2).
- **06.12 — gộp KH-MENU-DEU-1** (gop-12): thẻ món Menu tên luôn 2 dòng (cắt "…"), thẻ cùng hàng cao bằng nhau, nhóm không còn món bán → ẩn (cả menu hết thì không ẩn).
  Giữ ô ảnh cao 100px như demo (không vuông), thứ tự khối như demo (giá không sát đáy khi có nhãn). Nhãn "Mới": chờ POS `data[].moi` (NHU-CAU-1) → KH-NHU-CAU-2.
- **06.12 — gộp KH-NHAP-PHONG-2** (gop-11): máy iOS (iPhone, iPad, App iPhone, Zalo / Chrome trên iPhone) thẻ viewport LUÔN `maximum-scale=1` → chạm ô nhập không tự phóng;
  Android / máy tính không đổi. Rà mọi ô gõ chữ ở 390 px: tất cả 16px. Chat chốt (a): trong App iPhone / Zalo có thể không chụm phóng được — chấp nhận (như app thường);
  muốn chụm phóng trong App iPhone thì sau này nhờ kho iPhone bật `ignoresViewportScaleLimits`.
- **06.12 — gộp KH-TN-2** (gop-10): trắc nghiệm gợi ý món theo thể trạng chủ quán gắn ở POS (`the_chat[]`). **Chat chốt khi gộp** (Phát hiện 1 của máy): dự phòng theo KẾT QUẢ —
  có món còn bán hợp thể của khách → chỉ những món đó; không có (POS chưa nhập / đang nhập dần / thể chưa có món) → ghép tên cũ, để khách không thấy lưới rỗng.
  Tiết khí khi Bình hòa vẫn ghép tên như cũ.
- **Chép hợp đồng POS v36** (KH-HD-36, main POS bd520f9): Giới thiệu bạn bè — App KH-GT-1 đã khớp (`ma_gioi_thieu`, `khach.gioi_thieu`), `canTuPos` → `co: true`. Link mời App:
  `https://tuquyduong.com/moi?ma=<mã>`.
- **`sw.js` bỏ qua `/.well-known/`** (thư POS 06.12c mục 0): mở tệp AASA bằng thanh địa chỉ không còn ra trang "Không tìm thấy" của App.
- Sắp có từ POS (NHU-CAU-1): `nhu_cau_ds[]` + `data[].moi` (nhãn "Mới" 7 ngày — chủ quán chọn CÓ) → KH-NHU-CAU-2 làm cả hai.
- **06.12 — gộp KH-VI-2b bản 4** (gop-9, chat tự gộp, chat so ảnh lần cuối): Thanh toán (trả bằng tài khoản) có dòng "Trong đó trả bằng Quà chào mừng X" DƯỚI Tổng cộng, chữ thường,
  không dấu −; Theo dõi đơn + Chi tiết đơn "Đã trả bằng Quà chào mừng X". Gộp với main: `ThanhToan.jsx` giữ `motDong` (KH-QUA-1), `nd/viTien.js` dùng `QCM` + nhóm mới `QD`.
- **06.12 — gộp KH-ND-2b** (gop-8, chat tự gộp): video món + video hướng dẫn mở bằng lớp phủ toàn màn như demo. Chat trả lời 3 câu của máy: chép `## Bài thử cũ sửa`;
  CHẤP NHẬN đo hình học thay ảnh tô chỗ lệch (hai bên khác dữ liệu mẫu — chat đã so ảnh 390 demo ↔ App); chữ 130 % để chủ quán thử tay.
- **Tên miền tuquyduong.com XONG (KH-CF-1, 06.12 12:10)** — chat POS làm Cloudflare (chủ quán đồng ý); POS đổi QR hoá đơn sang `tuquyduong.com/tai?ma={ma}`.
- **iPhone vẫn phóng khi chạm ô nhập (chủ quán 12:24) → KH-NHAP-PHONG-2 (chat chốt):** trên iOS thẻ viewport LUÔN có `maximum-scale=1` (iOS vẫn cho chụm phóng bằng tay),
  Android không đổi; KHÔNG đổi cỡ chữ (giữ quyết định 10:00). Mở thêm KH-MENU-DEU-1 (menu ngay hàng khi quán thêm món / nhóm), KH-TN-2 (trắc nghiệm theo `the_chat[]` POS).
- **Nhu cầu món tuỳ chỉnh (POS đề xuất, chủ quán đang duyệt mẫu):** App trả lời POS: danh sách `nhu_cau_ds[] { id, ten, anh, icon, thu_tu }` trong `GET /menu`; 6 mã biểu tượng App
  `moon blossom flame sun swirl drop` (+ `leaf heart tea` nếu chủ quán muốn); ảnh tròn 64px. Khi có → KH-NHU-CAU-2, tên / ảnh nhu cầu chuyển từ /admin sang POS (nhóm A).
- **06.12 — Chép hợp đồng POS v35** (main POS 03362bc; v33 GIAO-MA-1, v34 VI-QUA-2, v35 QUA-TANG-1) vào `thiet_ke/HOP_DONG_API_KH.md` + `viec/KH-HD-35/hop_dong_v35.md` (chat tự làm, gộp gop-7).
  `canTuPos`: gift card + GIAO-MA-1 đổi `co: true`, thêm 2 mục VI-QUA-2; `DA_HEN_POS` gỡ 3 cửa gift card; `loiQuay` thêm `MA_AHA_DA_HET`, `GIFT_KHONG_GOP` (7 mã `GIFT_*` khác App tự viết câu `gc.loi.*`).
  App gift card (KH-QUA-1) đã khớp v35 — không sửa code. Ghi chú v34 xác nhận: `tong` báo giá KHÔNG trừ quà (đúng bản 4 KH-VI-2b).
- **Ô nhập làm màn phóng to mà không thu lại (chủ quán 06.12 10:00, thử trên iPhone Safari):** chọn "GIỮ chữ như demo, tự thu lại" (KHÔNG đổi ô nhập lên 16px). Rời ô nhập mà không
  sang ô nhập khác → App chuẩn lại khung nhìn (cùng cách KH-IOS-WEB-5: tạm `maximum-scale=1` rồi trả lại — vẫn chụm phóng được). Một chỗ `src/khungNhin.js` (`laONhap`, `sauKhiRoiO`,
  nghe `focusout`) → giống nhau ở Safari, App trên màn hình chính, App iPhone, Android. Bài `cong_cu/thu_KHNHAP1.js`. Chat App KH tự làm + gộp (KH-NHAP-PHONG-1).
- **06.12 — gộp lô 6: KH-ND-2, KH-SUA-2, KH-NHAC-2** (chat tự gộp; bài cũ chỉnh theo main: thu_KHSUA2 `motDong`, thu_KHHOSO1 bỏ thẻ Bảo mật, thu_KHUI4 `nhu_cau[]` POS + khoá `home.banChay`).
- **KH-ND-2 Câu 2 (chat 06.12 11:40):** video Trang món làm NHƯ DEMO (nút "▶ Xem giới thiệu" trên ảnh → lớp phủ toàn màn) → việc KH-ND-2b; lô 6 gộp bản khung tại chỗ trước.
- **KH-VI-2b bản 4 (chat 06.12):** POS KHÔNG trừ quà vào `tong` (code POS `donApp.js` + hợp đồng Ghi chú v34) — dòng quà ở Thanh toán là dòng thông tin
  "Trong đó trả bằng Quà chào mừng X" DƯỚI Tổng cộng, không dấu −. Bản 3 (dòng −X trên Tổng cộng) là sai của chat.
- **Dữ liệu nhu cầu món nay ở POS** (`nhu_cau[]`): chủ quán / chat POS nhập lại theo bảng tạm 30.10 (thư `TRA_LOI_APPKH_KEHOACH_05122026.md` mục POS cần làm).

## 05.12.2026
- **05.12 13:21 — Chủ quán LÙI khai trương → bỏ lệnh ngừng gộp; "triển khai cấp tập"; 13:22: App KH XONG HẾT trước T4 09.12, chạy nhiều máy cùng lúc, việc cần duyệt thì chat DUYỆT LUÔN (không dừng chờ chủ quán).** Chat gộp ngay khi soát đạt; việc tiền vẫn có đột biến + soát độc lập, chat duyệt kế hoạch thay.
- **05.12 — KH-CHU-MA-1 gộp** (chat tự gộp; nhóm "Báo lỗi từ quầy" gắn manNhom; 8 ô lỗi mới của hợp đồng v32).
- **Trắc nghiệm — BỎ mọi cảnh báo mang thai / dị ứng (chủ quán 05.12 10:56 + 11:15):** "chúng ta là đồ ăn", lượng dược liệu rất nhỏ (vd linh chi 5 g / 2.000 ml) → không cảnh báo, không "hỏi nhân viên", không "thử lượng nhỏ". Bỏ khung vàng liệt kê vị thuốc, bỏ nhánh gợi ý an toàn ("Nên hạn chế: cà phê, rượu bia…"), bỏ câu hỏi "tình trạng đặc biệt" trong bài. Gợi ý theo thể chỉ khi khách chọn "Trên 80%" (quyết định 03.12 giữ). CLAUDE.md §8 câu về `anToan` hết hiệu lực. (KH-TN-1 bản 2)
- **Quà chào mừng không bắt đặt PIN (chủ quán 05.12 08:27):** tài khoản chỉ có tiền quà → không bắt PIN; có tiền nạp thật → bắt như cũ. (KH-VI-2 bản 2)
- **Không cấm chụm hai ngón phóng to trong App iPhone (chủ quán 05.12 08:27)** — không thêm `maximum-scale=1`; chặn chạm đúp phóng + tự về cỡ thường khi mở lại App (KH-IOS-WEB-5).
- **KH-QUA-1 kế hoạch DUYỆT (chat App KH 05.12 11:05)** + bản 3 theo POS trả lời P1–P7 (P6: chính khách nhập lại mã → 200 `da_nhap_truoc`; `GIFT_DA_HUY`; `/gift-card` công khai). Chủ quán dặn UI đẹp cho Gift card và Giới thiệu bạn bè; mẫu Giới thiệu bạn bè (3 màn) chủ quán duyệt 05.12 11:08 → KH-GT-1 bản 2.
- **Một QR thông minh trên hoá đơn (chủ quán 05.12 11:18):** `https://tuquyduong.com/tai?ma=<mã điểm>` → App KH làm trang `/tai` (KH-TAI-1, Sonnet); POS đổi mẫu link QR trong Cài đặt SAU KHI App báo `/tai` chạy thật.
- **Màn đồng ý Chính sách riêng tư (khách cũ) — nút "Để sau" GIỮ dữ liệu trên máy (chủ quán 05.12 22:05 "đồng ý"):** "Để sau" thoát phiên NHƯ HẾT PHIÊN (401), KHÔNG như "Đăng xuất":
  giữ Kế hoạch, kết quả trắc nghiệm, giỏ và số máy nhớ; về Menu như khách. Sửa ở nhánh KH-IOS-WEB-2 (chat 05.12, `deSauDongY` = `xoaToken(); donPhien();`).
- **05.12 — gộp lô 5: KH-GIAO-2, KH-TAI-1, KH-QUA-1** (chat tự gộp; đổi tên nhóm `Q` → `QCM` ở nd/viTien.js; DA_HEN_POS = 3 cửa XOA-TK/DONG-Y + 3 cửa QUA-TANG-1).
- **KH-SUA-2 đã gỡ kẹt từ 03.12** (máy đẩy đủ, phiếu bản 2 ở đầu nhánh) — không cần chạy `go_SUA2.py`; chờ gộp lô kế.

## 01.12.2026
- **App iPhone (KH-IOS, chủ quán chốt "1a 2a 3a" thư `thiet_ke/trao_doi/TRA_LOI_APPKH_IOS_01122026.md`; nộp Apple T2 07.12):** App KH làm 4 việc — KH-IOS-WEB-1 (khung `src/iphone.js` theo hợp đồng cầu nối v1, nhắc việc trên máy, link ngoài, không sw / không /admin trong khung; GỘP tối CN 06.12 cùng POS), KH-IOS-WEB-2 (xoá tài khoản +
  chính sách riêng tư + hỗ trợ + apple-app-site-association; chờ POS XOA-TK-1), KH-TB-WEB (thông báo đẩy; chờ THONG-BAO-1, cầu nối v2), KH-IOS-WEB-3 (chuyển dữ liệu bằng TỆP —
  không mã hoá, không mạng; gộp sau khi nộp). Hợp đồng cầu nối `thiet_ke/HOP_DONG_CAU_NOI_IOS.md` v1: chủ = App KH; hàm 1–8 + 13 (`layViTri`, câu xin quyền chủ quán chốt
  16:20); bỏ CapacitorHttp (POS mở CORS `capacitor://localhost`); bộ kiểm K12 / K12b. Credit dư tới 16:00 02.12 → mở ngay tối 01.12, chạy song song GD-1 / MUA-3 trên nhánh.
- **Giao diện (KH-GD-1, chủ quán duyệt trang "Sửa giao diện App" + "Thẻ Vàng và Kim Cương"):** "1a 2a 3a 4a 5a · Vàng chìm · Kim Cương chìm" — thẻ mời Trang chủ xếp dọc;
  ô bị khoá nhoè hẳn + nhãn ở đáy; Menu › Thẻ thành viên một cột, thẻ lớn dùng chung (KH-THE-3) + "Giá thẻ / Từ X / tháng" + "Xem chi tiết ›"; chữ tên hạng Vàng và
  Kim Cương KHẮC CHÌM vào mặt thẻ, cùng chất thẻ, vệt sáng lướt chậm (13 màu duyệt ngoại lệ, chỉ ở `src/giaoDien/chu_hang.css`); thêm ô "Nhập lại mật khẩu" ở Tạo +
  Đổi mật khẩu (báo khớp / chưa khớp, nút Lưu chỉ mở khi khớp); mọi ô nhập 16px (iPhone không tự phóng to), nhãn ô 13px, dòng nhắc 12px; phông giữ Inter.
  Chủ quán bác bản dập nổi 3D có cạnh dày + bóng đổ ("tách rời, không ăn nhập với thẻ").
- Nạp tiền thử tay KH-MK-1 hoãn: Tingee đang lỗi, POS chưa tự nhận chuyển khoản (01.12 11:10).
- **Máy nhớ số (KH-MK-1, câu 1a):** GIỮ số điện thoại trên máy sau "Đăng xuất" (khoá `kh_sdt_may`, chỉ số — không mật khẩu / PIN; màn Đăng nhập hiện che "090 xxx 3456";
  "Không phải bạn?" xoá). Là ngoại lệ của CLAUDE.md §8 "số thô không lưu" — chủ quán chọn (a): §8 ghi thêm dòng ngoại lệ.
- **Lịch sử đơn (KH-MUA-2, câu 2a):** thẻ đơn ở Lịch sử KHÔNG hiện "Phí giao" (chỉ Chi tiết đơn có đủ dòng phí).
- **KH-MUA-2 Phạm vi thêm (30.11, máy hỏi):** cho máy sửa thêm 4 tệp: `src/luuMay.js` (xoá `kh_dia_chi_giao` khi đăng xuất / đổi khách), `src/dungDatDon.js` (hỏi lại 20 s đơn giao),
  `src/pages/KiemKhop.jsx`, `src/pages/GioHang.jsx` (BangTien nhận tên dòng phí "Phí giao Ahamove (3,2 km)").
- **Địa chỉ giao (KH-MUA-3):** từ 01.07.2025 đã bỏ cấp quận / huyện; Hà Nội còn 126 xã / phường (51 phường, 75 xã) → App KHÔNG có ô Quận. Ô bắt buộc "Số nhà, ngõ / ngách,
  tên đường" + "Phường / Xã" chọn trong 126 đơn vị MỚI (gõ tên phường CŨ cũng lọc ra phường mới) + "Tòa, tầng, phòng" (→ `giao.ghi_chu`). Số nhà + ngõ LUÔN nằm trong `dia_chi`
  (thư POS 30.11c: đưa sang ghi chú thì Ahamove ghim đầu đường → sai km / phí). Nút "Xem chỗ ghim" (Google Maps đúng toạ độ POS trả) trước "Đúng địa chỉ này" nếu POS trả toạ độ;
  POS chặn sớm khi chỉ khớp tới đường (nếu được). Dạng `dia_chi`: theo kết quả thử geocode 01.12 — "<số nhà, ngõ / ngách, đường>, <Phường / Xã MỚI>, Hà Nội" ghim đúng nhiều nhất.
- **Face ID tự vào App (KH-MK-2):** chủ quán để chat chọn trước / sau khai trương → làm SAU khai trương, cùng passkey ("Face ID thật"): (a) tự bấm Đăng nhập khi trình duyệt tự điền
  mật khẩu; (b) passkey (WebAuthn — POS phải làm cửa). Trước đó khách: lưu mật khẩu khi iPhone hỏi → lần sau chạm ô mật khẩu → Face ID → Đăng nhập.

## 30.11.2026
- **Topping:** POS gộp v24 TOPPING-2 — `topping_toi_da_phan` mặc định 10, chủ quán chỉnh 1…20 trong Cài đặt POS (thay "không giới hạn" 29.11). App đọc số, không sửa.
  Không thêm công tắc `hien.*` cho khối Topping / nút ghi chú nhanh (tắt ở POS là ẩn).
- **Mật khẩu (KH-MK-1, duyệt bản 2):** mã Zalo CHỈ khi khách mới / chưa có mật khẩu / quên; tạo mật khẩu BẮT BUỘC ngay sau mã; máy đã dùng chỉ hỏi mật khẩu,
  Face ID = iPhone / Android tự điền mật khẩu đã lưu; "Face ID thật" (passkey) sau khai trương. PIN: KHÔNG mời sớm — bắt buộc đặt ngay sau lần nạp tiền đầu (có giải thích);
  đổi PIN cần PIN cũ, quên PIN qua mã Zalo.
- **Giao Ahamove (KH-MUA-2, duyệt bản 2):** địa chỉ phải KHỚP Ahamove: App hiện "Ahamove hiểu là…" + khách bấm "Đúng địa chỉ này";
  ô "Số nhà, hẻm, tòa, tầng" cho tài xế; nhớ 3 địa chỉ đã giao; lưu ý không hoàn tiền ngay trên nút trả, KHÔNG bắt tích; ngoài giờ: nút mờ + giờ; thẻ tài xế + nút Gọi,
  không bản đồ. Ahamove trả lời 30.11: KHÔNG có API gợi ý địa chỉ (chỉ geocode từ chữ) → BỎ cách gợi ý, chỉ còn "Ahamove hiểu là" + "Đúng địa chỉ này".

## 29.11.2026
- **KH-NHOM-1 (PR #47) + KH-DOI-1 (PR #48) gộp** sau soát cuối của chat (cây gộp 72 · 0, so 226 ảnh). KH-DOI-1: chủ quán 28.11 cho MỘT vòng sửa 4 (vòng cuối); 8 việc mức thấp
  còn lại → **KH-DOI-2**, làm trước khi bật `hien.dq`.
- **Ảnh món (chủ quán chốt LẠI trưa 29.11, sau khi xem demo ảnh động — thay chốt sáng 29.11 "App nhiều ảnh"):** MỘT ảnh vuông / món lưu ở POS, dùng chung quầy + App
  (App tự cắt giữa cho ô ngang — ảnh làm theo vùng an toàn, `claude/YEU_CAU_ANH_MON.md` trong Project); ảnh TĨNH, không ảnh động, không nhiều ảnh, không sửa ảnh ở /admin.
  Xin POS nâng cỡ lưu lên 1000 × 1000 WebP (thư App 29.11).
- **Topping (chủ quán trả lời trang thiết kế 29.11):** KHÔNG giới hạn số phần topping (App đọc `topping_toi_da_phan`, `null` = không giới hạn; POS đang viết cứng 3 →
  xin bỏ, thư App 29.11) · hết hàng: hiện mờ "Hết hôm nay" · nút ghi chú nhanh: chạm là chữ vào ô, chạm lại là bỏ · giỏ: một dòng chữ topping dưới tên món ·
  topping bán riêng hiện **như một món bình thường** (không thẻ nhỏ riêng) · món không topping: chạm vẫn mở trang món. → mở **KH-TOPPING-1** (Opus).
- **Khai trương T7 05.12** (kế hoạch POS 29.11). Thứ tự App: KH-TOPPING-1 (topping + ghi chú nhanh + ảnh món v21) → KH-MK-1 + phần giao Ahamove (sau POS) → KH-CAI-1 →
  chạy thử; sau khai trương: KH-SUA-2, KH-DOI-2, KH-IOS-1.

## 28.11.2026
- **Đưa App ra màn hình chính:** khách đa số là phụ nữ; muốn khách TỰ làm để lan qua mạng xã hội — BỎ phương án nhân viên cài giúp. iPhone không có cách tự cài (Apple); hướng
  đang chốt: không bắt cài (QR + Zalo OA để quay lại) + Android nút "Cài App" + iPhone video nổi (Picture-in-Picture) có giọng đọc → **KH-CAI-1** (chờ chốt).
- **App Store:** chủ quán dặn NHẮC khi xong hết App (**KH-IOS-1**): bọc App web + Ví Apple + thông báo + Face ID + chạy khi mất mạng; KHÔNG viết lại hẳn bằng iOS.
- **POS thư 28.11:** mã topping không trùng mã món; nhóm `topping` dùng `nhom_ten` nhóm thật; ghi chú nhanh ghép ", "; `nhom_ten` POS thật đã là "Trà" / "Nước ép"
  (chủ quán KHÔNG cần đổi tên nhóm — mã `tea` / `juice` App không hiện nữa sau KH-NHOM-1).
## 27.11.2026
- **Hợp đồng `/api/kh` v20** (thư `trao_doi/TRA_LOI_POS_27112026.md`): App chép nguyên bản POS. v19 đổi GIÁ TRỊ `nhom` từ tên sang mã (`tea`, `juice`) → App ngoài thật
  đang hiện "tea" / "juice" → **KH-NHOM-1** (Sonnet, làm ngay, song song KH-DOI-1): tên tab = `nhom_ten`, thứ tự = `nhom_thu_tu`, gom + đường dẫn theo mã `nhom`.
  **KH-TOPPING-1** (topping + nút ghi chú nhanh theo món, v20) mở SAU khi KH-NHOM-1 + KH-DOI-1 gộp; KH-GHICHU-1 gộp vào đó. Thư App 27.11 báo POS + 4 câu hỏi topping.
- **KH-DOI-1 câu K8** (chủ quán 27.11 "C sửa"): cửa ĐÃ HẸN của POS ghi trong hằng `DA_HEN_POS` viết thẳng trong bộ kiểm (nguồn = thư POS 16.11), K8 nhận các cửa đó,
  K8d đỏ khi cửa đã vào hợp đồng → gỡ; máy KH-DOI-1 được sửa `kiem_tra_truoc_khi_giao.js` CHỈ khối K8 (script `duyet_KHDOI1_K8.py` thêm vào Phạm vi phiếu).

## 26.11.2026
- **Đổi điểm lấy quà (KH-DOI-1) — chủ quán DUYỆT thiết kế** (Artifact https://claude.ai/artifact/6Wpx3HESda2GE9uHEm43wf, "đồng ý với các đề xuất" = 1a 2a 3a 4a):
  làm ngay, công tắc /admin `hien.dq` mặc định TẮT tới khi POS gộp DOI-DIEM-1; quà HIỆN VẬT đổi TRÊN App (có PIN) → phiếu QR nhận ở quầy (THAY quyết định 11.11
  "Đổi tại quầy"); thứ tự quà = thứ tự POS; nhắc phiếu sắp hết hạn = dải đầu Kho quà + chữ hồng ở Quà của tôi (không chấm đỏ tab, không dải Trang chủ).
- **Trang hỏi ý chủ quán:** đặt câu hỏi / lựa chọn NGAY DƯỚI ảnh liên quan, không dồn cuối trang (chủ quán dặn 26.11).
- **KH-HUY-1** (đơn bị quán huỷ: lý do + "Đã hoàn … vào ví của bạn") gộp 27.11; chữ "ví" thay "tài khoản" của hợp đồng cho khớp App (sửa được ở /admin).
- **Thử tay KH-NHANH-2 (D6) HOÃN** (chủ quán 26.11): POS đang xây, chưa nhập / chọn hàng được → thử khi POS bán hàng được (chat nhắc).

## 19.11.2026
- **Vòng xoay chờ — 2 câu máy hỏi** (chủ quán 19.11 "1 không cần, 2 b"): (1) KHÔNG làm công tắc `hien.*` / nút tắt vòng xoay ở /admin (vòng chỉ báo trạng thái,
  không phải nội dung); (2) **b** — ẨN vòng giữa màn khi màn mở (ManDau) đang hiện. KH-NHANH-2 gộp PR #45 (26.11).
- **Máy chủ:** không cài `danhThucPOS`; sau này lên gói Render TRẢ PHÍ (máy chủ không ngủ). POS đề xuất Render Starter + Turso Developer; máy chủ và kho PHẢI cùng vùng
  — Turso không có Singapore nên giữ Virginia. Chủ quán tự bấm khi sẵn sàng.
- **Thư POS 19.11** (`trao_doi/TRA_LOI_POS_19112026.md`): mã trùng ở `ma_giam` + `vouchers` → POS xét MỘT lần, báo ở dòng `ma_giam`; `expires_at` = `YYYY-MM-DD`
  (dùng tới hết ngày). 3 đề nghị (`/vi` `id`, `/don/:ma` `ma_goi` / `hang_id` + `so_thang`, `/don` `chi_nap`) + hợp đồng Đổi điểm (CÓ PIN) → việc POS **KH-API-4**.

## 18.11.2026
- **App hơi lag → biểu tượng chờ** (chủ quán 18.11, xem trên bản thử https://claude.ai/artifact/X1BRV2xZDDWDEcnWe4fLnk): chọn **kiểu B sửa** — CHỈ vòng tròn xoay giữa màn, KHÔNG nền trắng ("không ăn nhập"),
  KHÔNG làm mờ màn, không chặn bấm; hiện khi khách chờ POS > 0,3 giây (lượt chạy ngầm không hiện). Giỏ / Thanh toán giữ tổng cũ MỜ trong lúc tính lại, nút trả tiền vẫn
  khoá tới khi có số mới. App mở kết nối tới POS sớm và gửi báo giá NGAY ở lần đổi đầu. → việc **KH-NHANH-2** (Opus).
- **Máy chủ POS:** KHÔNG cài `danhThucPOS` — sau này dùng gói Render TRẢ PHÍ (máy chủ không ngủ). Đo 18.11 17:40 (POS đã chạy kho Virginia): báo giá ~0,7 s, mở App ~0,8 s
  (sáng 18.11 máy chủ vẫn dùng kho Tokyo: 1,6–1,9 s / 3,5 s). Thư POS 18.11: số đo + xin xét vùng gần Việt Nam khi lên gói trả phí.

## 17.11.2026
- **Đổi điểm** (chủ quán 17.11 "theo POS"): KH-DOI-1 làm theo hợp đồng POS ĐÃ HẸN (thư `TRA_LOI_POS_16112026_DOIDIEM.md`: `GET /kho-qua`, `POST /doi-diem`
  `{ ma_qua, khoa_gui, pin }`, `GET /qua-cua-toi`, dòng `redeem` / `hoan_qua` ở `GET /diem`) — CÓ hỏi PIN 4 số của khách khi đổi (mã lỗi, luật khoá như trả bằng ví).
  Chat dựng trang thiết kế → chủ quán duyệt → mở việc. Quầy vẫn đổi giúp tới khi POS gộp DOI-DIEM-1.
- **Sao lưu** (17.11): chủ quán đã tạo khoá `posk_` ở POS và dán vào thuộc tính `KHOA_POS` của Apps Script — phần POS / Du lieu chạy. Còn `KHOA_GITHUB` khi nhật ký báo thiếu.
- **Gộp Nạp tiền + Voucher** (17.11): KH-VC-2 gộp trước; chat gộp main vào nhánh KH-NAP-1 (giữ cả hai phía; đơn nạp KHÔNG mã giảm, KHÔNG voucher — như thẻ) rồi gộp
  KH-NAP-1. Soát cuối trên cây gộp: `--day-du` 67 · 0, so 187 ảnh (ngoài phạm vi chỉ hiệu ứng đang chạy).
- **Việc nhỏ sau VC-2 / NAP-1 → KH-SUA-2** (chat đề xuất 17.11; VC-2 đã gộp nên là việc mới): thêm ca thử Giỏ "thôi hỏi POS", xoá báo giá cũ khi báo giá lỗi,
  App bỏ mã đang ở ô mã khỏi `vouchers` (chống giảm 2 lần, dù POS trả lời thế nào), câu "đã xong" khi tắt khung nạp ở /admin.
- **Thư POS 17.11** (`YEU_CAU_APPKH_GUI_POS_17112026.md`): hỏi mã trùng `ma_giam` + `vouchers`, dạng `expires_at`; đề nghị `GET /vi` `data[].id`, `GET /don/:ma`
  dòng nạp `ma_goi`, `GET /don` trường đơn chỉ nạp.

## 16.11.2026
- **Bộ kiểm cửa mạng** (chủ quán duyệt 16.11 phương án chat, dặn "chuẩn, tối ưu, kỹ hơn"): K2 cũ chỉ soi MỘT kiểu viết (dấu nháy liền "/api/…") nên máy ADMIN-1 viết
  `${gốc}/api/nd` lọt (máy tự báo). Từ nay `kiem_tra_truoc_khi_giao.js` đọc mã NHƯ LÚC CHẠY (esbuild: bỏ chú thích, ghép sẵn chữ): mạng chỉ ở `src/api.js`, đúng 2 lối fetch
  (`goi` → /api/kh, `goiKho` → /api/nd); chữ "/api/…" chỉ ở chỗ đã khai (/api/kh: `dinhDang.js`; /api/nd: kho nội dung); `goiKho` chỉ kho nội dung dùng, địa chỉ cố định; lời gọi kho
  viết thẳng + có trong hợp đồng /api/nd; không dựng chữ kiểu giấu (fromCharCode, atob, eval…); bản dựng chỉ chứa /api/kh + /api/nd. Thêm cửa / lối = chat sửa bộ kiểm.
  Lớp cuối vẫn là chat soát cuối đọc từng dòng + POS kiểm vé / quyền / tên miền.
- **Ảnh khu /admin** (16.11): KHÔNG cần đủ 3 cỡ điện thoại như màn khách — chủ quán sửa nội dung chủ yếu trên máy tính. Màn khách vẫn đủ 360 / 390 / 430.
- **/admin tạm đừng đổi tên ngày lễ / Tết** (16.11) tới khi KH-SUA-2 sửa (đổi tên → mất gợi ý quà, Tết hiện 2 lần).
- **Soát cuối chạy bài thử trên CÂY GỘP** (16.11): THE-3 gộp "sạch" với main nhưng ca B4 đỏ vì KH-SUA-1 đổi tên lớp `the-qr` → `tt-qr`; chat gộp main vào nhánh + sửa ca bằng
  script (kiểm theo cây) trước khi chủ quán Merge.
- **Nạp tiền + Voucher chạy SONG SONG** (16.11, chủ quán chọn "A"): KH-NAP-1 và KH-VC-2 hai máy Opus cùng lúc; phiếu chia tệp / chia khối, chỗ chung chỉ THÊM;
  việc xong trước gộp trước, việc sau chat gộp main mới vào nhánh (kiểm theo cây) + soát cuối trên cây gộp.
- **Thiết kế Nạp tiền & Voucher duyệt** (16.11 — Artifact "Nạp tiền & Voucher — hiện tại và đề xuất" bản 3, https://claude.ai/artifact/Qy5PSiVPvSfCLaRn8viF7G): Ví mở từ ô Số dư (Ưu đãi)
  và ô Ví (Tài khoản); chọn gói = bảng trượt trên màn Ví; hiện nhãn thưởng "+X" (vào − trả); quán tắt hết gói → ẩn nút Nạp tiền (vẫn xem số dư + lịch sử); nạp chỉ
  chuyển khoản QR, không hoàn. Voucher chọn ở Giỏ hàng; App TỰ CHỌN SẴN mọi voucher dùng được, khách chạm để bỏ (App nhớ); voucher chưa đủ điều kiện → App tự bỏ chọn +
  câu đỏ POS; nhiều hơn số được dùng → ưu tiên cái sắp hết hạn; voucher giảm phí giao hiện mờ "Dùng khi đặt giao hàng"; ô mã chỉ cho MỘT mã khuyến mãi chung.
- **Đổi điểm lấy voucher / quà** (chủ quán hỏi 16.11): giữ lịch POS (DOI-DIEM-1 sau khai trương); xin POS viết hợp đồng TRƯỚC để App làm song song (KH-DOI-1).
  Hôm nay quầy đổi giúp ở màn Khách hàng POS. Đề nghị POS sau khai trương: tự chọn bộ voucher giảm nhiều nhất (thay luật "sắp hết hạn trước").
- **Hợp đồng /api/kh v17 chép vào kho** (16.11): bài thử thôi ghim bản cũ — luôn so với bản chép mới nhất `viec/*/hop_dong_v<N>.md`.

## 15.11.2026
- **Thẻ hội viên Vàng & Kim Cương** (chủ quán duyệt 15.11 — Artifact "Thẻ Vàng & Kim Cương" bản 2; KH-THE-3): mỗi hạng một tấm thẻ đúng tỉ lệ thẻ thật, dùng CHUNG ở Ưu đãi,
  đơn thẻ, Chào mừng hội viên, Thanh toán thẻ, So sánh nhanh. Vàng = lá vàng + vân khắc chìm + biểu tượng bốn mùa ẩn; Kim Cương = xanh đêm + mặt cắt kim cương + chữ bạc; hạng
  khác (hạng thử) = thẻ hồng của quán. Thẻ chọn theo TÊN hạng ở POS (không phân biệt hoa thường). Thẻ ghi xưng hô + tên + 4 số cuối SĐT. Màu CHỈ trong bảng màu demo (không
  ngoại lệ). Đơn chỉ có thẻ: không bước pha chế / ra quầy — "Thẻ kích hoạt ngay khi tiền về".
- **Câu ưu đãi lấy từ POS** (15.11): App KHÔNG tự ghép câu "giảm gì / ưu đãi gì" — hiện nguyên `mo_ta` POS dựng từ cài đặt / mẫu voucher; App chỉ giữ khung chữ sửa được ở /admin.
- **Sửa gấp thẻ mã QR** (15.11): lỗi sau #38 (lớp CSS `.the-qr` trùng) → KH-SUA-1. Từ nay: soát cuối chụp ảnh MỌI bài thử trên gốc và trên PR, màn ngoài phạm vi đổi = KHÔNG ĐẠT;
  tên lớp CSS mới phải có tiền tố riêng; bài canh "lớp gốc không định nghĩa ở ≥ 2 tệp css".
- **Sao lưu** (15.11, chủ quán + POS): lưu HẾT về Drive `TQD-SAO-LUU` (App KH + POS; bỏ SX); GitHub vẫn là nơi làm việc. Apps Script "TQD Sao Lưu Tự Động" — App giữ mã (bản 2:
  `thiet_ke/sao_luu/TQD_Sao_Luu_Tu_Dong.gs`), POS soát phần khoá + phần POS; chỉ lưu khi đổi (trừ dữ liệu POS lưu mỗi đêm); giữ theo tầng 7 ngày + 4 tuần + 12 tháng (mã nguồn
  4 tuần + 6 tháng); lỗi → Google email chủ quán; khoá chỉ ở thuộc tính Apps Script. KH-SL-1 bỏ.
- **Voucher v15** (15.11): KH-VC-2 (nhiều voucher / đơn, Ví voucher theo `mo_ta`) làm TRƯỚC khai trương, sau khi chủ quán duyệt trang thiết kế.
- **Khai trương** thực tế khoảng T6 04.12 (lịch POS 14.11).

## 14.11.2026
- **Thẻ hội viên làm lại theo trang so sánh chủ quán duyệt 14.11** (KH-THE-2; thay QĐ 08.11 / 12.11 "thẻ chung giỏ, Trả thẻ trước"): màn Hạng thành viên đặt **So sánh nhanh lên đầu** (Thường và các hạng: giảm mọi đơn, món nhóm đặc biệt, chi 1 triệu tiết kiệm bao nhiêu, giá) — chạm một cột để chọn hạng, gói và nút "Mua ngay" ngay dưới bảng, ngắn gọn mà đủ để khách thấy lên hạng hời, hấp dẫn; **"Mua ngay" đi thẳng Thanh toán**, thẻ KHÔNG vào giỏ; Thanh toán thẻ không có phần nhận hàng; trả xong có màn "Chào mừng hội viên" + nút "Đặt đồ uống ngay"; thẻ ở Ưu đãi lên đầu, chỉ nói đúng tình trạng của khách (chưa có / đang có / sắp hết hạn ≤ 7 ngày / quán tặng) với một nút. Bỏ câu "Uống từ 2 ly/tuần là thẻ Vàng có lời". % và giá gói do chủ quán đặt ở POS (14.11 còn là số thử).
- **Thẻ hạng KHÔNG trả bằng số dư tài khoản** (chủ quán 14.11 — nạp tiền được cộng thưởng, tránh gian lận): cả tiền nạp, tiền thưởng, ví mẹ; ở quầy và trên App. App: thẻ chỉ trả QR, không công tắc ví, không PIN, không mã giảm. POS chặn ở máy chủ (thư `trao_doi/YEU_CAU_APPKH_GUI_POS_14112026.md`).
- **Chủ quán sửa ở POS** (14.11, chat kiểm POS thật): thứ bậc hạng đang ngược — Kim Cương phải trên cùng (không thì khách Kim Cương mua Vàng bị tụt hạng); thử xong tắt Hạng Ruồi; nhập Quyền lợi từng hạng.
- **/admin bắt đầu làm** (14.11 — POS đã gộp kho nội dung ND-API-1): KH-ADMIN-1 làm đúng CLAUDE.md §11. Chế độ sửa: chạm bút ✎ mới mở bảng sửa, chạm chỗ khác App chạy như khách; chữ chỉ thỉnh thoảng mới hiện (thông báo, lỗi, tiêu đề màn con) sửa qua "Chữ của màn này"; "Đi tới màn" đi tới mọi màn, CHƯA dựng trạng thái hiếm bằng dữ liệu mẫu (đề xuất của chat 14.11 cho gọn — chủ quán cần thì làm việc sau). Trang Kiểm khớp POS chuyển vào /admin, đường công khai /kiemkhop đóng (QĐ 31.10).
- **Quảng cáo trên App** (14.11 — POS QC-APP-1 đã gộp): dải và banner Trang chủ đọc chữ chủ quán đặt ở POS › Cài đặt › "Quảng cáo trên App" (KH-QC-1); dòng chỉ có chữ dải thì banner lấy dòng kế tiếp có tiêu đề; không có thì như cũ (Giờ vàng → chương trình → chữ mặc định).

## 12.11.2026
- **Thứ tự hai việc lớn** (chủ quán 12.11, theo đề nghị): KH-THE-1 (bán thẻ hạng — POS đã xong phần thẻ, thử được với dữ liệu thật) mở NGAY, chạy song song KH-ND-3d; KH-ADMIN-1 (/admin) mở khoảng 14.11 khi POS kho nội dung ND-API-1 sắp gộp — làm khớp bản thật, đỡ sửa lại; tránh ba việc Opus cùng lúc.
- **Mua thẻ trên App** (làm theo QĐ 07–08.11): màn "Hạng thành viên" theo demo, khách vãng lai xem được, Mua cần đăng nhập; giỏ có cả thẻ + đồ uống → App gợi ý và cho "Trả thẻ trước" bằng một nút (đơn riêng, không dùng mã giảm); trả xong đồ uống còn trong giỏ, tính theo hạng mới. Giỏ chỉ có thẻ đặt được mọi giờ (như POS). → **Thay bằng QĐ 14.11** (thẻ mua riêng bằng "Mua ngay", không vào giỏ, không "Trả thẻ trước", chỉ QR).
- **Đợt 6 đã gộp** (12.11): chữ Ưu đãi / Tài khoản / Hồ sơ / Hỗ trợ / Đăng nhập / Mã thành viên / Trắc nghiệm vào danh mục (KH-ND-3c); Mã thành viên to, nền trắng, giữ màn sáng; vệt sáng luôn chạy; tiện ích Xe cộ, Uống thuốc, Chu kỳ (không khoá mã), Văn khấn điền sẵn Tín chủ / Địa chỉ (KH-UI-5f).
- **Ô tiện ích bị ẩn thì đường dẫn cũng không mở** (chủ quán 12.11, theo đề nghị): Chu kỳ với khách xưng anh / chú / bác / ông, hoặc ô đã tắt ở /admin → mở thẳng link thì về Kế hoạch (KH-ND-3d).
- **Mã thành viên** (12.11): chủ quán thử quét thật ở quầy; quét chậm thì phóng to mã thêm (một dòng CSS).
- **Đợt 5 đã gộp** (12.11): Trang chủ luôn có banner "Hôm nay" chạy ánh sáng + dải các trang chữ loé sáng như demo, chung một nguồn chữ (KH-UI-5g); lời chào "anh Linh"; chữ Menu / Trang món / Giỏ (KH-ND-3b) và Thanh toán / Theo dõi đơn / Đơn hàng / PIN (KH-ND-3e) đã vào danh mục — /admin sửa được, khách thấy y hệt.
- **Chu kỳ KHÔNG khoá mã** (chủ quán 11.11: "đây là tài khoản riêng của khách") — bỏ dòng "Khoá bằng mã PIN khi mở" của demo (KH-UI-5f).
- **Mã thành viên dễ quét ở quầy** (POS QUET-1): mã to, nền trắng, giữ màn không tắt, nhắc khách tăng độ sáng (trang web không tự tăng độ sáng được) — KH-ND-3c.
- **Vệt sáng LUÔN chạy** (chủ quán 12.11): kể cả máy khách bật "giảm chuyển động" (máy tính chủ quán đang bật nên không thấy vệt sáng) — banner Trang chủ + dải các trang; hiệu ứng khác vẫn theo cài đặt máy — KH-ND-3c.
- **Khai trương thực tế khoảng T5 03.12** (POS 11.11: "sớm nhất T7 28.11 nếu mọi việc trơn tru"). **/admin**: POS làm kho nội dung ND-API-1 (gộp ~15.11, hợp đồng riêng `HOP_DONG_API_ND.md`), App làm KH-ADMIN-1 ngay theo tên cửa đã thống nhất. Câu POS gửi khách đọc nguyên văn → sau này POS trả MÃ, App lấy chữ từ danh mục (KH-CHU-MA-1).

## 11.11.2026
- **Khai trương sớm nhất khoảng thứ Bảy 28.11.2026** (POS 11.11). Trước khai trương phía POS: MATKHAU-1, BO-MAN-CU-1, QUET-1; cuối danh sách: DOI-DIEM-1 → QUET-2 → GIOI-THIEU-1 → QUA-TANG-1.
- **Đăng nhập bằng mật khẩu — POS chốt** (MATKHAU-1): KHÔNG có cửa hỏi "số này đăng nhập kiểu gì" → màn như nhau cho mọi SĐT (SĐT + mật khẩu + "Đăng nhập bằng mã"); đăng nhập giữ 90 ngày; quên PIN đặt lại bằng mã; màn đăng ký / "Đăng nhập bằng mã" ghi "Nhập số điện thoại có dùng Zalo — mã xác nhận gửi qua Zalo" (chủ quán dặn).
- **Đổi điểm** (chủ quán 11.11, POS DOI-DIEM-1): voucher đổi ở App hoặc quầy; quà hiện vật đổi + nhận ở quầy (khách nhập PIN) — App vẫn hiện quà hiện vật với nút "Đổi tại quầy"; quà hết hạn chưa dùng → hoàn điểm.
- **Quét mã ở quầy** (POS 11.11): QUET-1 — quầy quét mã thành viên / phiếu quà trên điện thoại khách → App làm mã to, nền trắng, giữ màn sáng (web không tự tăng độ sáng được, App nhắc khách tăng). QUET-2 — khách quét mã đơn ở màn quầy để tự gắn voucher: chủ quán "vẫn làm như POS xếp" (KH-QUET-2, cuối danh sách).
- **Thêm gì cũng phải sửa được ở /admin** (chủ quán 11.11, ghi vào CLAUDE.md §11): mọi thứ MỚI khách thấy (chữ, ảnh, nút, danh sách, khối, tiện ích, màn) khai mục danh mục NGAY trong việc thêm nó; khối mới có mục ẩn / hiện; phiếu có giao diện mới phải có nghiệm thu "sửa được ở /admin"; chat soát cuối kiểm, thiếu là KHÔNG ĐẠT.
- **Nội dung sửa được — nền xong** (KH-ND-3a gộp 11.11): danh mục `src/noiDung/nd/` (107 khoá), `nd()` / `<Chu>` / `data-nd`, K10 chữ cứng chỉ được giảm (nợ 766 chuỗi / 50 tệp); Trang chủ, thanh tab, màn mở, tên màn, câu báo lỗi chung đọc qua danh mục; khách thấy y hệt.
- **Ánh sáng lướt như demo** (chủ quán 11.11, KH-UI-5g): dải các trang = kiểu A (dải mảnh 40px, chữ loé sáng + quầng + nút "Xem" vàng); Trang chủ LUÔN có banner "Hôm nay" chạy ánh sáng ("lúc nào cũng có chương trình") — cùng nguồn với dải: Giờ vàng đang chạy → chương trình → (sau) quảng cáo POS → câu mặc định sửa được.
- **Lời chào gọi xưng hô + chữ cuối của tên** (chủ quán 11.11, ảnh "anh Anh Linh"): "anh Linh"; không có xưng hô thì giữ tên; nơi khác giữ tên đầy đủ.
- **Google** (11.11): hồ sơ Google của quán CHƯA xác minh → xác minh bằng video trước khai trương (khi biển hiệu thật lắp xong). Google chỉ cho xin Business Profile API khi hồ sơ đã xác minh và hoạt động ≥ 60 ngày, có website → nộp đơn sau; link nhận đánh giá dùng được ngay sau xác minh (QR tại quầy + App).
- **Kho nội dung App ở nhờ POS nhưng xây như nhà riêng** (chủ quán 11.11): bảng riêng + đường riêng `/api/nd/*`, JSON thuần, mỗi phiên bản là bản đầy đủ, giữ mọi bản, quay lại = tạo bản mới; ảnh tên theo mã băm; đăng nhập bằng vé POS; Xuất / Nhập toàn bộ → sau này tách máy chủ: dựng máy mới, nhập toàn bộ, đổi 1 địa chỉ. "Lưu" = lưu tiến độ (nháp).
- **Quyền sửa App nằm trong Cài đặt › Phân quyền POS** (chủ quán 11.11): Xem / Sửa (Lưu) / Cập nhật + quay lại / Xuất-Nhập (chủ quán). Có nhật ký.
- **Đang sửa vẫn bấm chuyển màn được** (chủ quán 11.11): nút bút ✎ riêng ở mỗi chỗ sửa, chạm chỗ khác App chạy như khách; "Đi tới màn" (cả trạng thái hiếm); "Danh sách chữ của màn này"; nút làm thật bị khoá khi sửa.
- **Sao lưu App KH** (chủ quán hỏi 11.11): code ở GitHub; bản đang chạy ở Cloudflare Pages (quay lại bản dựng trước một nút); nội dung = mọi phiên bản + sao lưu POS + mỗi đêm tự xuất cất vào nhánh sao lưu của kho App (KH-SL-1, khoá sao lưu chỉ đọc) + chủ quán tải về máy khi muốn; dữ liệu riêng của khách chỉ trên máy khách.
- **Văn khấn** (chủ quán 11.11): Tín chủ / Địa chỉ có ô nhập rõ + mặc định cho mọi bài (tên đầy đủ + địa chỉ đã lưu của khách, sửa được); chạm chỗ tô màu trong bài để điền. (KH-UI-5f)
- **POS** (tư vấn chat 11.11, gửi POS): không làm Chế độ sửa cho màn nhân viên; mọi chữ POS gửi tới KHÁCH (hoá đơn, tem, tin Zalo, nội dung chuyển khoản, lời mời đánh giá…) phải ở Cài đặt POS có xem trước; mọi màn Cài đặt POS có nhật ký thay đổi. Thư YEU_CAU_APPKH_GUI_POS_11112026.md.
- **Đăng nhập bằng mật khẩu** (chủ quán 11.11): đăng ký xong khách tạo mật khẩu (≥ 6 ký tự, có "Để sau"); đăng nhập SĐT + mật khẩu, quên thì đăng nhập bằng mã rồi đặt lại; PIN 4 số giữ để xác nhận trả bằng ví. Duy trì đăng nhập: tự gia hạn mỗi lần mở App (đề nghị POS token 90 ngày). (KH-MK-1, thư POS 11.11 b)
- **Đổi điểm — kho quà ở POS** (chủ quán 11.11): kho quà (voucher theo mẫu hoặc quà hiện vật có tồn) cài ở POS, App đọc; đổi quà sinh MỘT phiếu quà ở POS — voucher dùng được cả khi đặt trên App lẫn ở quầy, quà hiện vật có QR để quầy quét "Đã trao"; quầy và App cùng một hàm, trạng thái luôn khớp; hết hạn chưa dùng: chủ quán chọn hoàn điểm / không. (KH-DOI-1)

## 10.11.2026
- **Tiện ích: Ngày cần nhớ + Văn khấn** (KH-UI-5e gộp 10.11): lưới 6 ô + dải Sắp tới; sinh nhật / giỗ âm-dương nhắc đúng ngày; 11 dịp cúng có lễ vật, cách sắp lễ, bài khấn tự điền tên.
- **Tiện ích Kế hoạch theo demo cuối** (chủ quán 06.11 "đủ 8 cái demo"): lưới 6 ô Theo mùa · Văn khấn · Ngày cần nhớ · Xe cộ · Uống thuốc · Chu kỳ + dải Sắp tới. Làm 2 việc nối nhau: KH-UI-5e (lưới, Ngày cần nhớ, Văn khấn — 3 ô còn lại hiện "Sắp có") rồi KH-UI-5f (Xe cộ, Uống thuốc, Chu kỳ). Chưa làm: Đọc to, Đặt hoa quả dâng lễ, Tặng thẻ quà.
- **Giới thiệu bạn bè** (chủ quán 10.11; POS GIOI-THIEU-1, sau khai trương): chỉ qua App. Mời bằng link / mã → bạn đăng ký là khách mới thật (SĐT chưa từng có trong POS) nhận voucher chào mừng → đơn đầu của bạn hoàn tất thì người mời nhận voucher thưởng. Thưởng = voucher (giảm tiền hoặc %, áp dụng món / nhóm, đơn tối thiểu, hạn dùng) chọn từ Mẫu voucher trong Cài đặt POS; mức thưởng, trần mỗi tháng, bật / tắt đều trong Cài đặt. App hiện nguyên câu POS, không tự tính. (KH-GT-1)
- **Voucher / mã giảm KHÔNG áp lên thẻ hạng, nạp tiền, gói trả trước, thẻ quà**; giỏ có món thường thì mã chỉ tính trên món thường (POS 10.11).
- **Nạp tiền và thẻ quà chỉ trả bằng tiền thật (QR)** — không trừ tiền tài khoản, không mã giảm (chặn vòng lặp khuyến mãi nạp). Tiền đã vào tài khoản thì mua gì cũng được. (KH-NAP-1)
- **Thẻ quà tặng** (POS QUA-TANG-1, làm sau cùng): mua thẻ mệnh giá có thể khuyến mãi, mỗi thẻ một mã quà + link, "Quà đã mua" + Chia sẻ, người nhận nhập mã / bấm link → tiền vào tài khoản. (KH-QUA-1)
- **Văn khấn**: không "Đọc to" (người làm lễ tự đọc); "hoa quả, trà dâng lễ" chỉ là dòng gợi ý (KH-UI-5f).
- **Yêu cầu chung** (chủ quán 10.11): hệ thống phải thông minh, code chuẩn, đơn giản, không lằng nhằng — mỗi thứ một luồng, dùng lại cái đã có (voucher, báo giá, đơn, đăng ký OTP).
- **Nội dung sửa được** (chủ quán 10.11 — "rất quan trọng"): mọi chữ / ảnh / nút trình bày cho khách sửa TRỰC TIẾP ở App KH (/admin, Chế độ sửa), MỞ HẾT kể cả chữ nút, câu báo lỗi; KHÔNG đụng phần lấy từ POS (giá, gói, hạng, voucher…) — hiện 🔒 chỉ đường sang POS. Chữ cứng trong code phải chuyển hết về danh mục nội dung (KH-ND-3a nền + 3b…3e gom theo nhóm màn); bộ kiểm chặn chữ cứng mới. Luật: CLAUDE.md §11; phương án: thiet_ke/PHUONG_AN_NOI_DUNG_SUA_DUOC.md.
- **/admin làm TRƯỚC khai trương** (KH-ADMIN-1): mỗi phần sửa có nút "Lưu" (nháp), nút "Cập nhật toàn bộ" mới đổi giao diện khách; giữ MỌI phiên bản trước, so cũ ↔ mới, quay lại bản cũ được. (Thay "sau khai trương" ở CLAUDE.md §5.)

## 09.11.2026
- **Dải quảng cáo + Kế hoạch gọn** (KH-UI-5d gộp 09.11): dải mảnh ánh sáng lướt ở Menu, Ưu đãi, Giỏ hàng, Kế hoạch, Tài khoản (chữ tạm: Giờ vàng → chương trình); Trang chủ không còn ✕; Kế hoạch xoá hỏi lại một lần, không Hoàn tác.
- **App mở nhanh + tự lên bản mới** (KH-PWA-1 gộp 09.11): lần mở thứ hai hiện gần như ngay, mất mạng vẫn thấy khung App; bản mới tự vào lặng lẽ, không bao giờ tải lại ở Giỏ / Thanh toán / Đơn / Đăng nhập / đang làm trắc nghiệm / đang mở bảng.
- **Banner và dải quảng cáo** (chủ quán 09.11, xem ảnh App thật + demo): Trang chủ GIỮ banner lớn "Hôm nay", BỎ HẲN nút ✕ (không ẩn banner ở đâu). Các trang Menu, Ưu đãi, Giỏ hàng, Kế hoạch và tiện ích, Tài khoản có **dải mảnh có ánh sáng lướt** (kiểu A) ở đầu trang, không nút tắt, không che thao tác; KHÔNG có ở Thanh toán, Theo dõi đơn, Đăng nhập, bảng PIN. Chữ phải chọn lọc, hấp dẫn, không ghi công dụng chữa bệnh. (KH-UI-5d)
- **Chữ quảng cáo đặt trong Cài đặt POS** theo ngày / khung giờ, có thứ tự ưu tiên, bật / tắt, xem trước; Giờ vàng tự động (POS QC-APP-1, hợp đồng v14). Trong lúc chờ: dải lấy Giờ vàng đang chạy → chương trình đặc biệt → không có thì ẩn. (KH-UI-5d, KH-QC-1)
- **Xoá việc ở Kế hoạch**: hỏi lại MỘT lần rồi xoá luôn, KHÔNG có Hoàn tác (cả tick / dời). Giỏ hàng giữ Hoàn tác như cũ. (KH-UI-5d)
- **Bài thử chạy lâu** (KH-THU-1): chấp nhận 2 bài 41–45 giây (≤ 60 giây).
- **App mở nhanh — vá thêm** (chủ quán 09.11, KH-PWA-2): nhạc màn mở không lưu sẵn (iPhone hay câm); máy chủ báo lỗi thì App mở khung đã lưu như khi mất mạng; chỉ lưu đúng trang của App (không lưu nhầm trang wifi / trang lỗi nhà mạng).

## 08.11.2026
- **Kế hoạch — thêm việc gọn** (KH-UI-5c gộp 08.11): chỉ gõ tên + Thêm là xong; 3 nút Giờ sự kiện · Hẹn giờ nhắc · Lặp lại mở từng khung, bánh xoay 24 giờ; nhắc hiện khi khách đang mở App (App tắt: KH-TB-1).
- **Thẻ hạng bán trên App** (chủ quán chốt 08.11, thư POS 08.11): thẻ là SẢN PHẨM (Menu nhóm "Thẻ thành viên", Ưu đãi nút Mua, Trang chủ nhắc gia hạn), cho vào CHUNG giỏ với đồ uống, trả một lần. Hạng phải CÓ TRƯỚC mới được giá hạng: đồ uống trong cùng đơn tính theo hạng đang có, hạng mới áp từ đơn sau; muốn giảm ngay → App gợi ý mua thẻ trước (đơn riêng). POS tự cấp hạng khi đơn có thẻ được ghi đã thu (mọi cách trả); huỷ / hoàn thu hồi thẻ. Hạng chỉ cấp: hiện, nút Mua mờ + "Hạng dành tặng khách thân thiết". Tích điểm theo TỪNG MÓN (công tắc ở POS). App làm sau khi POS lên hợp đồng (KH-THE-1). → Phần "cho vào chung giỏ, trả một lần" **thay bằng QĐ 14.11**.
- **Cài đặt POS báo lưu rõ** (chủ quán 08.11): POS CAIDAT-BAO-1 — dải thông báo chung, nút Lưu mờ khi thiếu PIN, báo đúng lý do lỗi.
- **Kế hoạch — thêm việc** (chủ quán 08.11, đã xem bản xem trước): bấm một ngày trên lịch → bảng nổi việc của ngày đó (thêm / sửa / xong / xoá); ngày có việc có chuông nhỏ; tham khảo tab Việc app riêng của chủ quán: việc lặp (cả Mùng 1 & Rằm, "sau khi xong N ngày"), nhắc trước N ngày, cảnh báo + rà soát việc quá hạn, hoàn tác, gõ nhanh có ngày. (KH-UI-5c; 5 tiện ích còn lại: KH-UI-5d)
- **Ví có điểm** (POS NAP-1): đơn trả bằng ví được tích điểm như tiền mặt; đơn nạp tiền ở quầy hiện trong Lịch sử đơn (0 điểm).
- **Cập nhật App lặng lẽ** (chủ quán 08.11, KH-PWA-1): KHÔNG có nút "Cập nhật", không hỏi khách. Bản mới vào (1) mỗi lần mở App khi có mạng; (2) App để chạy nền ≥ 30 phút rồi quay lại mà đang ở màn an toàn → tự tải lại. KHÔNG BAO GIỜ tự tải lại ở Giỏ, Thanh toán, Theo dõi đơn, Đăng nhập, Thông tin cá nhân hay khi đang mở bảng nổi (PIN, QR trả tiền, bảng ngày). App lưu sẵn khung, phông, ảnh trên máy khách; KHÔNG lưu dữ liệu khách và không đụng /api.
- **Chạy nhiều việc cùng lúc** (chủ quán 08.11): mở KH-THU-1 (rút thời gian bài thử để máy bận không báo đỏ oan) + KH-PWA-1 song song KH-UI-5c — ba việc không chung file.

## 06.11.2026
- **Kế hoạch (KH-UI-5b gộp 07.11):** lưới tiện ích cuối cùng theo demo mới nhất (6 ô, "Ngày cần nhớ" gộp Ngày lễ + Sinh nhật & giỗ) và nút ✕ ẩn banner đặt đúng như demo — làm ở KH-UI-5c; ô "hôm nay" của lịch tháng giữ kích thước thường (demo lỗi CSS).
- **Thẻ mã QR thương hiệu** (chủ quán duyệt mẫu 06.11, POS GIAO-DIEN-1 mục F): mọi QR TRẢ TIỀN trên App dùng cùng mẫu với POS — thẻ kem #FBF3E6 viền vàng kim #B08028, chữ "Tứ Quý Đường" #7A1E18, mã mức H chấm tròn 4 màu phần tư (#253A6E · #966923 · #347042 · #B2342C), 3 ô góc tô đặc, logo giữa. 7 màu này duyệt ngoài demo (K9) chỉ cho `src/giaoDien/the_qr.css` + `src/qrThuongHieu.js`. Mã thành viên giữ như cũ. (KH-SOHD-1)
- **Số đơn = số hoá đơn POS** (`so_hd`, ví dụ `APP0016`) ở mọi chỗ khách thấy; mã App `A…` chỉ để máy dùng. Tiền về muộn: App hiện NGUYÊN câu `thong_bao_tien_ve` của POS. (KH-SOHD-1)
- **Hạng thẻ HANG-1** (POS v10): hạng chủ quán tặng ghi "Hạng dành tặng khách thân thiết", không giá; thẻ không thời hạn ghi "Không thời hạn"; Ưu đãi hiện gói tháng đang bán (mua thẻ trên App: sau khai trương). (KH-HANG-2)
- **Cổng báo tiền Tingee** (POS TINGEE-1): App không đổi gì.
- **Kế hoạch và tiện ích** (chủ quán 06.11): làm ĐỦ 8 tiện ích của demo (chưa thêm tiện ích ngoài demo); banner "hôm nay" có ánh sáng lướt hiện ở Trang chủ + bản nhỏ ở màn Kế hoạch và tiện ích, như demo (nút ✕ ẩn đến hết hôm nay). Công tắc nhắc ghi "Nhắc khi mở app" (chưa báo khi đã tắt app — KH-TB-1). (KH-UI-5b, KH-UI-5c)
- **Sinh nhật 29/02** (POS trả lời 06.11): năm không nhuận tính 28/02 — CÙNG luật App và quầy.

## 05.11.2026
- **Thanh toán: nút đặt nói cách trả, bỏ dòng "Chuyển khoản QR"** (chủ quán 05.11, thử trên iPhone): nút ghi "Thanh toán qua QR <tổng>" / "Trừ ví <tổng>" / "Trừ ví <số dư> + QR <còn thiếu>"; bấm vào BẤT KỲ chỗ nào của dòng "Trừ từ số dư ví" là bật / tắt; số dư đọc lỗi → "Bấm để thử lại" (KH-TT-1).
- **Chi tiết đơn vẽ đúng tờ hoá đơn POS** (KH-HD-1 gộp 05.11): món, giá gạch, giảm hạng / Giờ vàng / mã, cách trả, điểm, lời cảm ơn; đơn chờ trả vẫn vẽ món + Tổng.
- **KH-MUA-1c gộp** (05.11): "kho bận" / hết phiên / khoá đã dùng = CHƯA RÕ, không bao giờ khoá mới; 4xx đến sau một lần chưa rõ trong cùng chuỗi vẫn chưa rõ; "kho bận" tự gửi lại tối đa 8 lần. Bảng PIN: Xoá · 0 · Xác nhận, không tự gửi. Lỗi nhỏ còn lại (công tắc khẩn + Gửi lại) làm trong KH-BAO-1.
- **Chạy song song nhiều phiên máy** (chủ quán 05.11: "chạy liên tục nhiều session để hoàn thành nhanh"): mỗi việc một nhánh, một phiên Claude Code; hai việc cùng lúc KHÔNG sửa chung file (phiếu ghi rõ file cấm của nhau). Đợt 1: KH-MUA-1c + KH-HD-1 + KH-SINH-1.
- **Lịch sử đơn = tóm tắt đơn thật** (chủ quán 05.11): chi tiết đơn vẽ đúng tờ hoá đơn POS (`hoa_don[]`, KH-HD-1); danh sách có nhận ở đâu / trả bằng gì / số món / giảm (POS KH-TOMTAT-1). **Số đơn = số hoá đơn POS** dạng `APP0016` / `HD0016` (POS CK-NOIDUNG-1, trường `so_hd`; `TRA_LOI_POS_05112026.md`).
- **Đặt đơn: POS báo "kho bận" (`KHO_BAN`) = CHƯA RÕ, gửi lại CÙNG khoá** (chủ quán duyệt mở KH-MUA-1c 05.11): POS có thể báo kho bận SAU khi đã trừ ví (chat đọc code POS) — App không bao giờ cho đặt lại bằng khoá mới trong trường hợp này. `KHOA_GUI_DA_DUNG` → mời xem Lịch sử đơn, không tự xoá. Theo hợp đồng v9 dòng 116; chat POS sẽ sửa câu "mọi 4xx = chưa tạo" (dòng 101). (KH-MUA-1c)
- **Bảng nhập PIN** (chủ quán 05.11, thử trên iPhone): số căn giữa nút, bàn phím giữa khung; hàng cuối "Xoá" (lùi MỘT số) · 0 · "Xác nhận"; KHÔNG tự gửi khi đủ 4 số — bấm "Xác nhận" mới gửi (cả trả ví lẫn đặt PIN). (KH-MUA-1c)
- **Giỏ hàng có nút xoá món** và **số đơn hiển thị = số bill POS** (không dùng mã App dạng A47Z8N9CF) (chủ quán 05.11) — giỏ ở KH-BAO-1; số bill chờ POS trả trường (thư `YEU_CAU_APPKH_GUI_POS_05112026.md`).

## 03.11.2026
- **Lời chào hiện ĐỦ TÊN đúng như khách nhập** (chủ quán 03.11): vd khách nhập "LINH P" → "Chào buổi trưa, anh LINH P!". Bỏ cách lấy chữ cuối của tên. (Thay ý "Tên ngắn viết hoa chữ đầu" của 31.10.) (KH-BAO-1)
- **Khách tạo từ App phải ĐỦ trường thông tin y như khách tạo ở POS** (chủ quán 03.11), và khách App phải hiện ở màn Khách hàng POS — việc POS (`trao_doi/YEU_CAU_APPKH_GUI_POS_03112026_b.md`: một hàm tạo khách chung cho quầy + App).
- **Đặt online, đến quán lấy** (chủ quán 03.11): lựa chọn "Lấy tại quầy · Miễn phí giao" đã có từ KH-MUA-1 — khai trương được kể cả khi Ahamove (KH-MUA-2) chưa xong.
- **Báo đơn xong** (03.11, "theo đề nghị"): nhân viên chỉ chạm MỘT nút "Xong — gọi khách" (POS, có Hoàn tác 5 giây); App báo ở MỌI màn: dải "Đơn #… đã sẵn sàng — mời bạn ra quầy", đổi tên tab, tiếng (Android rung); dòng nhắc "Giữ App mở để được báo khi đồ uống xong". Báo khi App đã tắt: sau khai trương (KH-TB-1 / Zalo). (KH-BAO-1)
- **"Khách đã lấy" để ở POS** (03.11): nhân viên chạm khi tiện, không bắt buộc; trước giờ đóng cửa 30 phút POS nhắc đơn chưa lấy (kèm SĐT); đến giờ đóng cửa tự ghi "Đã lấy". App chỉ nhận thông báo đã nhận (`tien_trinh` `da_lay` — chờ POS lên hợp đồng).
- **Đơn App in ĐỦ hoá đơn + tem như quầy** (03.11): tự in không cần bấm; hàng đợi in ưu tiên quầy (in nốt đơn đang in dở → in đơn quầy → in tiếp đơn App); in lại thật đơn giản, tính trước kẹt giấy / hết giấy / in lỗi — việc POS (`trao_doi/YEU_CAU_APPKH_GUI_POS_03112026.md`). Chủ quán mua máy in sớm.
- **Thanh toán** (03.11, theo thư POS e chủ quán đồng ý): luôn hiện to hai dòng "Trừ ví … / Quét QR phần còn lại …" ngay trên nút Đặt; App nhớ lựa chọn công tắc "Trừ từ số dư ví" lần trước (chỉ trên máy, xoá khi đăng xuất / đổi khách), vẫn hỏi PIN khi trừ ví. (KH-BAO-1)
- **Ví 0đ:** KH-MUA-1b ẩn công tắc; từ KH-NAP-1 đổi thành công tắc xám + nút "Nạp ví". **Quà chào mừng còn dưới 24 giờ:** dòng nhỏ đổi màu cảnh báo (KH-VI-2).
- **KH-MUA-1b vòng sửa 4** (chủ quán duyệt vượt trần 3 vòng, sau chat soát cuối 03.11): S1 401 khi gửi lại phải giữ "chưa rõ", S2 nhập sai PIN khi gửi lại, S3 thêm ca cho `thu_KHUI3b.js` (không dùng "Bài thử cũ sửa"). Q5 giữ như máy làm, Q6 đồng ý.

## 02.11.2026
- **Làm TRƯỚC KHAI TRƯƠNG, kể cả phải lùi ngày khai trương** (chủ quán chốt 02.11, trả lời bản 3 của POS 01.11): (1) khách **tự nạp tiền vào ví trên App bằng QR** + lịch sử ví (KH-NAP-1); (2) **ô ngày sinh** trong hồ sơ: nhập MỘT lần, khách không tự sửa, chỉ quán sửa sau khi xem căn cước, ghi "Nhập đúng như căn cước — quán đối chiếu khi áp ưu đãi sinh nhật" (KH-SINH-1); (3) **danh sách chương trình đặc biệt** ở trang Ưu đãi, ghi "áp dụng tại quán", App không áp lên đơn App (KH-CT-1). Kèm theo: tiền tặng có hạn (KH-VI-2), hiển thị hạng theo HANG-1 (KH-HANG-2). Phụ thuộc POS lên hợp đồng (`YEU_CAU_APPKH_GUI_POS_02112026.md` mục 5); ngày khai trương chốt lại khi POS báo lịch. Thay câu "đề nghị: sau khai trương" trong bản nháp thư 02.11.
- **Số dư ví dùng HẾT cho MỌI đơn** (chủ quán chốt 02.11): cả tiền tặng, KHÔNG có điều kiện "đơn từ X đồng" (khác thiết kế 2b của POS 01.11 — đã báo POS). Tiền tặng vẫn có hạn dùng theo POS. App chọn Ví / Ví + QR / QR theo `so_du_vi` như hợp đồng v5.
- **Ghi chú món LÚC NÀO cũng phải có, ở mọi kênh** (chủ quán 02.11, POS bản 4): nút chọn nhanh (danh sách quán sửa ở Cài đặt POS) + ô gõ tự do; in lên phiếu pha chế, tem ly, hoá đơn. (KH-GHICHU-1)
- **Hoá đơn trong App lấy đúng mẫu hoá đơn POS** ("KH lấy form của POS", 02.11): App chỉ vẽ dòng POS dựng sẵn, không ghi cứng đầu hoá đơn — đầu hoá đơn theo đơn vị bán. (KH-HD-1)
- **Giao hàng** (02.11): KHÔNG BAO GIỜ thu hộ (COD), khách luôn trả trước; miễn phí giao có cài đặt, mặc định KHÔNG; giao thất bại do khách (không nghe máy, sai địa chỉ…) KHÔNG hoàn tiền — App hiện rõ ở bước chọn giao hàng trước khi đặt. (KH-MUA-2)
- **Hai loại tiền tặng, không được lẫn** (chủ quán 02.11, POS bản 5): **Quà chào mừng** (mã tạo tài khoản lần đầu, MỘT lần, CÓ hạn, dòng riêng đếm ngược) và **Thưởng nạp** (mỗi lần nạp theo gói, KHÔNG hạn, gộp vào số dư). Không điều kiện đơn tối thiểu. POS trừ quà trước. App bỏ chữ "Tiền tặng". (KH-VI-2)
- **KH-MUA-1b — duyệt kế hoạch** (02.11): App nhớ lần đặt "chưa rõ kết quả" trên máy (localStorage `kh_don_gui`: khoá gửi + giỏ, KHÔNG PIN; xoá khi đăng xuất / đổi khách / có kết quả) — bổ sung CLAUDE.md §8. Tải lại màn Theo dõi đơn mà không có số ví đã giữ / QR còn lại thì ẩn số đó (tạm, chờ POS v7).
- **Màn Thanh toán: MỘT công tắc "Trừ từ số dư ví"** (chủ quán 02.11, thay 3 nút QR / Ví / Ví + QR): tắt → QR cả đơn; bật + ví đủ → trừ ví; bật + ví thiếu → dùng hết ví, quét QR phần còn lại; ví 0đ ẩn công tắc. Trừ ví LUÔN hỏi PIN (kể cả đã đăng nhập); QR cả đơn không hỏi PIN. (KH-MUA-1b)
- **Ô "Số dư ví" hiện TỔNG** `so_du_vi` (dùng được hết cho mọi đơn); ngay dưới dòng nhỏ "Trong đó Quà chào mừng … — còn …" khi có. App không tự trừ; bỏ đề nghị `so_du_nap` (chủ quán 02.11 tối, "làm thật đơn giản"). (KH-VI-2)
- **Mọi màn mới phải đẹp, đúng tinh thần thiết kế app** (chủ quán 02.11): dùng lại lớp CSS, màu, khuôn của demo / `src/giaoDien/`; máy chụp ảnh 3 cỡ màn, chat xem trước khi gộp.

## 01.11.2026
- **Tốc độ App (chủ quán chốt 01.11, "theo đề nghị"):** màn mở đầu ĐẦY ĐỦ chỉ lần đầu mỗi ngày (các lần sau vào thẳng); trong màn mở App tải trước MỌI dữ liệu (menu, giá, Giờ vàng, giờ mở cửa, hạng; đã đăng nhập: hồ sơ, điểm, ví, voucher, đơn). Sau đó cập nhật NGẦM, khách không thấy chờ: khi quay lại app, mỗi 5 phút, ngay sau thao tác (nhận điểm, lưu hồ sơ, đặt đơn); chuyển tab không hỏi lại POS trong 5 phút. Không dùng "1 ngày cập nhật 1 lần" (điểm vừa cộng ở quầy, hết hàng, Giờ vàng phải hiện đúng). **Thanh toán luôn lấy số dư ví mới** trước khi cho trả. (KH-NHANH-1)
- **Lưu bản tóm tắt của khách trên máy** (chủ quán đồng ý 01.11): tên, xưng hô, hạng, điểm, số dư ví — chỉ để HIỆN ngay khi mở app; xoá khi Đăng xuất / người khác đăng nhập; không lưu SĐT, mã thành viên (QR), địa chỉ, lịch sử. (Bổ sung CLAUDE.md §8.)
- **Hạng:** ẩn hạng giảm 0% trên App. Chủ quán đã bỏ hạng thử "Test0d", đổi tên GOLD → **Vàng** (BÁN, muốn gói 1 tháng và 3 tháng), VIP → **Kim Cương** (CHỈ CẤP, không bán) — phần cài đặt / bán thẻ là việc POS (YEU_CAU_APPKH_GUI_POS_01112026_b.md). App hiện tên + % giảm, không hiện giá cho tới khi POS có `chi_cap`.

## 31.10.2026
- **Văn phong lời chào (chủ quán chốt 31.10 tối, xem app thật thấy "Chào buổi chiều, Anh Linh"):** xưng hô GIỮA câu viết chữ thường, lời chào LUÔN có "!" cuối câu: "Chào buổi chiều, anh Linh!" · chưa có giờ POS "Chào anh Linh!" · chưa có xưng hô "Chào buổi chiều, Linh!" · chưa có tên "Chào buổi chiều, anh!" · chưa đăng nhập "Chào bạn!". Tên ngắn viết hoa chữ đầu (thay bằng 03.11: hiện đủ tên như khách nhập). Nút chọn xưng hô chữ thường như demo (anh · chị · cô · chú · bác · em · bạn). Xưng hô đứng đầu dòng thì viết hoa theo chính tả. (Thay mục C1 phiếu KH-UI-3b "viết hoa chữ đầu"; làm trong KH-UI-3d.)
- **Chốt 5 câu giỏ hàng (chủ quán 31.10, "theo đề nghị", riêng câu 2 chủ quán SỬA):**
  1. Giữ viên số món trên tab Giỏ hàng (demo không có).
  2. Nút "Thêm vào giỏ" chỉ ở Trang món (đúng demo), NHƯNG thêm xong KHÔNG nhảy vào giỏ: hiện thông báo "Đã thêm … vào giỏ" và quay lại
     đúng trang khách đã đứng trước khi bấm vào món (Menu, Trang chủ, gợi ý trắc nghiệm…) để khách thêm tiếp món khác. Mở thẳng Trang món bằng
     link (không có trang trước trong App) → về Menu. (Sửa `themVaoGio` ở `src/App.jsx`, làm trong KH-MUA-1b.)
  3. Ô địa chỉ giao hàng làm ở KH-MUA-2.
  4. Quán đóng (`dang_mo` false) thì khoá đặt. POS xác nhận 31.10: `dang_mo` false thì `nhan_don` luôn false — hai cờ không mâu thuẫn.
  5. Hết phiên đăng nhập, giỏ cũ vẫn hiện (giỏ chỉ có tên món, giá lấy mới từ POS); đổi khách thì xoá giỏ.
- Trả lời POS 31.10 (b) — `thiet_ke/trao_doi/TRA_LOI_POS_31102026_b.md`: khoá chống gửi lặp `khoa_gui` (UUID, bắt buộc, gửi lại giữ khoá cũ); mọi 4xx của
  `POST /don` = chưa tạo đơn, chưa giữ ví; `cach_tra` `qr` / `vi` / `vi_qr`; `GET /don/:ma` có `mon[].ma` và `qr`; `giam[].loai` = `ma_giam` / `hang` / `gio_vang`.
- Trang Kiểm khớp POS `/kiemkhop` TẠM công khai (chỉ đọc, không dữ liệu khách) tới khi có `/admin` (KH-ADMIN-1); khi đó chuyển vào `/admin` và xoá đường dẫn công khai.
- **Đặt đơn online: đủ 5 mục TRƯỚC khai trương; không kịp thì LÙI khai trương**, không mở với phần làm dở (chủ quán chốt 30.10 tối với POS, TRA_LOI_POS_31102026.md). POS: KH-MUA-1 (tại quán + QR payOS + ví/PIN) ~02–03.11, KH-MUA-2 (Ahamove) ~05–06.11. Quyết giữ / lùi ngày: tối 31.10 và tối 03.11.
- Giỏ hàng: khách vãng lai thêm món và xem giỏ được; đặt đơn cần đăng nhập (đơn gắn tài khoản). Tab Giỏ hàng thứ 5 như demo.

## 30.10.2026
- **Chỉ 3 thứ cần đăng nhập:** tiện ích Kế hoạch, trắc nghiệm thể chất, tích điểm (điểm, voucher, nhận mã bill / nhận điểm). Mọi thứ khác mở cho khách vãng lai: toàn bộ menu, combo, ưu đãi, Giờ vàng, giá của từng hạng. (Thay phần "Ưu đãi cần đăng nhập" của KH-XEM-1.)
- **Đặt đơn online từ khai trương 07.11** (giỏ, đặt trong giờ, trả tiền, theo dõi đơn, giao hàng). Đã xin POS báo phần nào kịp (YEU_CAU_APPKH_GUI_POS_30102026_d.md). Thứ tự ưu tiên: nhận tại quán + trả trước payOS → giao Ahamove → ví + PIN → topping / combo → đổi điểm.
- App KH luôn đọc từ POS mọi thứ khách cần để đặt hàng trong giờ hoạt động (món, giá, giá hạng, tồn, Giờ vàng, giờ mở cửa). Ngoài giờ: xem được, không đặt được, có thông báo; POS chặn.
- **Chia cài đặt:** sai thì mất tiền → POS; chỉ là hiển thị → nội dung App KH (Chế độ sửa /admin, sau khai trương); mất cũng không sao → trên máy khách. Riêng **thông tin ngắn của món** (1 ảnh, nhóm nhu cầu, hợp thể chất, mô tả ngắn, công dụng, thành phần ngắn) để ở màn Sản phẩm POS cho nhân viên dùng, App KH đọc lại. App KH giữ phần giới thiệu chi tiết (mô tả dài, nhiều ảnh, video). Mọi tuỳ chỉnh / nội dung sửa trong cài đặt, không sửa code.
- `src/noiDung/mon.js` (nhu cầu 10 món, KH-ND-1) chỉ là bản TẠM — bỏ khi POS có ô thông tin ngắn (KH-ND-2). Mã món App dùng = `unique_id` POS (vd `juice_1`), không phải mã in (CT1).
- **"Bán chạy nhất"** = danh sách chủ quán tự chọn, tự đặt tên, ở nội dung App KH (không theo số ly, POS không đếm). **"Ưu đãi nhiều nhất"** xếp theo số tiền giảm thật POS gửi.
- **Nhiều địa chỉ / khách** (Nhà, Văn phòng…), một địa chỉ mặc định, lưu ở POS.
- **Trắc nghiệm:** làm xong bài, TRƯỚC khi hiện kết quả, hỏi "chia sẻ kết quả với Tứ Quý Đường để có trải nghiệm tốt nhất?". Đồng ý hay không đều hiện kết quả + món gợi ý như nhau. Đồng ý → gửi bản rút gọn (~150 byte) về POS, lưu trong hồ sơ khách, hiện ở chi tiết khách POS. Ô đồng ý KHÔNG tích sẵn (thông tin sức khoẻ); rút lại được trong Hồ sơ. Câu chữ cho người am hiểu luật xem trước khi chạy thật. (Thay một phần CLAUDE.md §8: kết quả không còn "chỉ trên máy" khi khách đồng ý.)
- Giờ vàng: POS cài món, giờ bắt đầu / kết thúc, giảm theo % hoặc giá còn lại; App chỉ hiển thị. Giá từng món: POS làm GIOVANG-1 (`gia_mon[]`) sau v3; trong lúc chờ App hiện nhãn "Giờ vàng −X%". Giờ `bat_dau` / `ket_thuc` luôn dạng đầy đủ `YYYY-MM-DDTHH:mm:ss` (POS xác nhận).
- Ô Trắc nghiệm khoá: giữ hình demo, dòng phụ thay bằng "🔒 Đăng nhập để mở khoá chức năng", không viên nhãn che chữ. Ô Giờ vàng luôn có mặt, mờ "Hiện chưa có" khi POS không có Giờ vàng (KH-UI-3c).
- Thẻ hạng Trang chủ giữ như demo ("Hạng X"); % giảm / hạn để sau khai trương. Dòng "Quán đang mở cửa" tạm giữ chỗ dưới khẩu hiệu.
- Bộ biểu tượng: lấy từ demo trong kho (`thiet_ke/app_kh_demo.html`, 167 symbol, khớp danh mục chat demo gửi 30.10); chép đủ vào `index.html` ở KH-UI-4.
- Địa chỉ POS cho App KH: `https://www.pos-tuquyduong.io.vn` (bản không www chuyển hướng → trình duyệt chặn). `KH_JWT_SECRET` đặt trên Render 30.10. Biến Cloudflare `VITE_POS_API` = địa chỉ có www.
- Claude xem POS thật bằng tài khoản Staff `claude-xem` (chỉ xem; không bán, không huỷ đơn).
- Bài thử cần trình duyệt thật: không có Playwright → BỎ QUA, không tính hỏng; `SỐ CA` ghi theo số GitHub đếm (CLAUDE.md §9).
- Đổi hết "Sức khỏe mỗi ngày" → "Đông Y Dưỡng Thể"; khẩu hiệu màn mở kiểu B2.3. tuquyduong.com triển khai mới, gắn vào Pages `app-kh` (06.11).
- Dữ liệu trên máy (kế hoạch, bản lưu trắc nghiệm): giữ khi hết phiên; xoá khi bấm Đăng xuất hoặc người đăng nhập sau là khách khác.

## 29.10.2026
- App KH chuẩn 100% theo demo (luật CLAUDE.md §5); màn rộng kiểu A (giống website thương hiệu).
- Đăng ký 3 bước: SĐT → mã Zalo → (khách mới) tên + xưng hô bắt buộc, địa chỉ tuỳ chọn; tự gia hạn đăng nhập mỗi lần mở app. Mã lấy ở quầy là tạm khi chưa có Zalo ZNS.
- Khu quản trị: link riêng `/admin`, đăng nhập tài khoản POS; không có mục sửa giao diện trong Tài khoản. Mỗi trang có đường dẫn riêng.

## 27–28.10.2026
- App KH kho riêng `tuquyduong/APP-KH`, PWA ở `tuquyduong.com`; máy chủ App KH riêng (Render) sau khai trương; kho dữ liệu nhỏ App KH chỉ giữ nội dung trang trí, thông báo, nhắc việc.
- Giờ Việt Nam thống nhất; giờ hoạt động App = giờ quán cài trong POS.
- Đánh giá Google: dữ liệu + màn quản lý ở POS; App KH chỉ giao diện khách.
- Khớp hai chat: hợp đồng `/api/kh` có số phiên bản ở kho POS, bài thử hợp đồng hai phía, sổ quyết định chung, trao đổi bằng file qua chủ quán.
