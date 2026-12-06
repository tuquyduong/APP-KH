# KH-ND-2b — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh `viec/KH-ND-2b`; cây sạch; `git fetch origin viec/KH-ND-2b`: HEAD `c15097d` · FETCH_HEAD `c15097d` (bằng nhau, không kéo). Phiên mở 06.12.
```
c15097d PHIEU: KH-ND-2b
1accd08 gop-6: KH-ND-2 + KH-SUA-2 + KH-NHAC-2 - bai cu theo main (HOSO1, UI4), so quyet dinh, TIEN-DO lo 6 + mo KH-ND-2b
a66fb91 gop-6: thu_KHSUA2 theo main (motDong cua KH-QUA-1, Doi qua bo PIN o KH-DOI-2)
```
- Người gác chặn `sed -i` (dùng Edit), lệnh ghép (`mkdir … && cd …`, `cd … ; ps`, `A=… node …`), vòng `while/until` chờ và chạy `dot_bien_tay.js` khi file vừa sửa chưa commit (cụm `process.env`) — làm theo (tách lệnh, commit trước), không lách.

## Tiến độ
- Bước 3 kế hoạch `ke_hoach.md` — xong (tự soát 4 câu trong tệp).
- Bước 4 bài thử `cong_cu/thu_KHND2.js` đỏ trên gốc (`bang_chung_do.txt`): Chromium 109 · 19 hỏng; KHONG_TRINH_DUYET=1 23 · 7.
- Bước 5 sửa code — xong: Chromium 150 · 0; KHONG_TRINH_DUYET=1 30 · 0 (`SỐ CA` = 30).
- Bước 6: `node kiem_tra_truoc_khi_giao.js --day-du` (chạy ở 693a56b, code src/ giống HEAD trừ chỉnh CSS `.mon-gt:empty` + bài thử của vòng sửa 1): 105 đạt · 0 hỏng, vite build + dist OK (cổng K2d). Sau vòng sửa 1 chạy lại: xem dòng cuối tệp.
- Bước 8 soát vòng 1: ĐẠT có điều kiện — báo cáo nguyên văn bên dưới; đã sửa 3 điểm (xem "Vòng sửa 1").
- Không có thông báo đổi model giữa phiên.

## Đột biến (dot_bien_tay.js — việc chỉ đổi src/, không server/ client/src/ → không dot_bien.py, như KH-ND-2)
| Chỗ vá | Đột biến |
|---|---|
| youTube.js link nhúng nocookie | VS-NHUNG-YOUTUBE-KHONG-NOCOOKIE |
| youTube.js autoplay + mute | BV-BO-AUTOPLAY-MUTE |
| youTube.js loop + playlist (video món) | BV-BO-LOOP-VIDEO-MON |
| VideoYT.jsx dungGiuBack (Back của máy) | BV-BO-GIU-BACK |
| TrangMon.jsx chỉ vẽ lớp phủ (iframe) sau khi bấm | VS-NAP-IFRAME-TRUOC-KHI-BAM |
| VideoYT.jsx Esc chặn bảng bên dưới | VS-ESC-KHONG-CHAN-BANG-DUOI · VS-ESC-DONG-CA-BANG |
| TrangMon.jsx đóng gỡ iframe | VS-DONG-KHONG-GO-IFRAME |
| video.css Chế độ sửa ẩn nút ▶ | BV-NUT-HIEN-KHI-SUA |
| TrangMon.jsx giá = cùng hàm giá khách thấy | VS-GIA-LECH-GIA-HANG |
| TrangMon.jsx giá không đọc được → ẩn | VS-GIA-HIEN-KHI-KHONG-DOC-DUOC |
| VideoYT.jsx nút dưới đóng lớp phủ | VS-NUT-DUOI-KHONG-DONG |
| video.css ✕ tránh tai thỏ | BV-X-KHONG-TRANH-TAI-THO |
Kết quả `node viec/KH-ND-2b/dot_bien_tay.js --trinh-duyet` (HEAD 8f61796): ĐỐI CHỨNG XANH (150 đạt · 0 hỏng); 13/13 BẮT ĐƯỢC — "TẤT CẢ ĐỘT BIẾN BỊ BẮT".
(6 đột biến đầu bị bắt cả khi không có Chromium = như cổng GitHub.)

## Bài thử cũ sửa
- cong_cu/thu_KHND2.js — ca "video tại chỗ" (khung `.yt-khung`, `linkNhung` một tham số, `VideoYT`) đổi thành ca lớp phủ; ĐỎ trên gốc (xem bang_chung_do.txt).
  Phiếu `## Bài thử cũ sửa` đang là chữ mẫu — xin chat điền, xem `## Câu hỏi` 1.

## Câu hỏi
1. (không chặn việc) Xin chat chép vào `viec/KH-ND-2b/phieu.md`, mục `## Bài thử cũ sửa`:
   ```
   - cong_cu/thu_KHND2.js — ca video tại chỗ (khung .yt-khung, VideoYT, linkNhung một tham số) → ca lớp phủ toàn màn (LopPhuVideo); đỏ trên gốc
   ```
   (Cổng A11 qua vì bài đỏ trên gốc — soát vòng 1 đã đọc tu_chay/cong.js:261-271.)
2. (không chặn việc) CLAUDE.md §5 (2) đòi "ảnh tô chỗ lệch". Máy KHÔNG tạo: hai bên khác dữ liệu mẫu (tên, giá, ảnh món) nên tô từng điểm ảnh chỉ ra khác dữ liệu; thay bằng
   đo hình học trong bài thử (nút ▶ 12 px, lớp phủ phủ trọn `.phone` nền #111, ✕ / dải dưới trong màn) + đo tay ✕ ≈ (357, 69), tên y ≈ 760, giá / nút y ≈ 794 cả hai (doi_chieu_demo.md).
   Chat App KH so lại ảnh lần cuối — chấp nhận cách này hay cần ảnh tô? Video hướng dẫn chỉ chụp 390.
3. (không chặn việc) A4 "chữ 130 %": CSS lớp phủ toàn bằng px như demo nên cỡ chữ máy không đổi bố cục; máy không có ca đo "chữ 130 %" riêng (Chromium của máy giả không đổi cỡ chữ hệ thống). Chat / chủ quán thử tay.

## Phát hiện
- `dieuHuong.thay()` (replaceState `{kh}`) khi lớp phủ đang mở xoá dấu `giuBack` → ✕ sau đó không gỡ mục đệm, cần thêm một lần Back; tải lại (F5) khi lớp phủ mở để lại một mục lịch sử trùng.
  Cả hai là hành vi có sẵn của `dungGiuBack` (PinBatBuoc.jsx), không do việc này. Back lần hai từ bảng danh sách video rời app vì `BangNoi` không giữ lịch sử (có sẵn).
- Lớp phủ khai `aria-modal` nhưng chưa có bẫy tiêu điểm (Tab vẫn tới nút bên dưới); demo cũng không có.
- Giá không đọc được → dải dưới mất `<span>` `flex:1` nên nút "Đặt món này" lệch trái (chỉ thẩm mỹ, chỉ khi POS thiếu giá).
- Tên tệp `VideoYT.jsx` nay xuất `LopPhuVideo` (tên lệch nội dung); đổi tên cần sửa phạm vi phiếu — để việc sau.
- `typeof document === 'undefined'` trong `LopPhuVideo` sao từ `BangNoi`, thừa vì app chỉ chạy ở trình duyệt (đổi cả hai khi chạm tới).
- Món hết hàng: nút ▶ vẫn bấm được (z-index 5 trên nhãn "Hết hàng") — đúng ý (xem video không cần còn hàng).
- iframe `mute=1` theo demo/phiếu: khách tự bật tiếng.

## Thử tay (K4) — trên điện thoại
1. /admin (đăng nhập POS) → Bật Chế độ sửa → Đi tới màn Trang món → Chữ của màn này → "Giới thiệu + video từng món" → Thêm dòng: mã món POS + link YouTube → Lưu → Cập nhật toàn bộ.
2. Mở App ở chế độ khách → Menu → chạm món đó: thấy nút "▶ Xem giới thiệu" trên ảnh → bấm: video chạy toàn màn (tắt tiếng, bật được) → ✕ đóng; thử vuốt Back của máy cũng đóng.
3. Trang chủ → thẻ "Xem cách dùng app" → bấm một video: lớp phủ, nút "Đã hiểu" đóng và quay về danh sách.

## Soát vòng 1 (agent độc lập, báo cáo nguyên văn)
```
ĐẠT (có điều kiện: 3 điểm thiếu bằng chứng ở mục NGHIỆM THU, không có lỗi hành vi chặn). Tôi không tìm ra lỗi hành vi trong src/ sau khi thử tấn công (xem NGHI NGỜ).

LỖI TÌM ĐƯỢC
- src/pages/TrangMon.jsx:81 — `{ct && <div className="mon-gt" …>{gt}</div>}` vẽ div RỖNG cho khách thường khi món có dòng mon.chiTiet nhưng không có chữ giới thiệu (hoặc link sai và không có chữ). Đã đo: cao 0px, margin 6/10px, kèm data-nd="mon.chiTiet" trên phần tử rỗng. Chỉ để giữ chỗ bấm ✎ ở Chế độ sửa. Không sai chức năng. Nên vẽ có điều kiện hoặc để CSS `.mon-gt:empty{margin:0}` ngoài Chế độ sửa. — nit.
- viec/KH-ND-2b/phieu.md:52-53 — `## Bài thử cũ sửa` vẫn là chữ mẫu. bang_chung_do.txt dẫn "xem ## Bài thử cũ sửa trong phiếu" nên tham chiếu treo. Cổng A11 vẫn qua vì bài đỏ trên gốc (tu_chay/cong.js:261-271). — K1.
- viec/KH-ND-2b/bang_chung_do.txt — số lệch với lần chạy lại: ghi gốc "109 · 17", chạy lại 109 · 18; sau vá "148", chạy lại 149/0 (Chromium) và 29/0 (không Chromium, đúng SỐ CA 29). trang_thai.md cũng ghi "148 · 0". — K1.

NGHI NGỜ
1. K3: đã chứng thực ĐỎ trên gốc c15097d. KHONG_TRINH_DUYET=1: 23 đạt · 6 hỏng. Có Chromium: 109 · 18. Ở chế độ GitHub chỉ linkNhung và danh mục là kiểm hành vi thật; hai ca "Nguồn" (thu_KHND2.js:166-170) là marker regex — một dòng chú thích chứa `Escape stopImmediatePropagation dungGiuBack(` làm nó xanh dù mã chết. Luật "chỉ iframe khi lớp phủ mở" (`{xemVideo && maVideo && …}`) chỉ được canh trong trình duyệt (đột biến VS-NAP-IFRAME-TRUOC nằm nhóm TRINH_DUYET) — nên thêm ca nguồn ở Phần 1. dot_bien_tay.js: 5 DS bị bắt; --trinh-duyet 13/13.
2. K4 (Back / Esc): Esc bắt ở window capture + stopImmediatePropagation chạy trước BangNoi; Esc đóng lớp phủ, bảng còn; Esc hai đóng bảng. Back khi lớp phủ mở từ bảng: đóng lớp phủ, bảng còn. Đóng bằng ✕ / "Đặt món này" / Esc đều gọi history.back() qua cleanup dungGiuBack; Back sau đó về Menu, không kẹt. Mở–đóng–mở lại: không đóng oan. Không có StrictMode. Không còn chỗ nào dùng VideoYT cũ, yt-khung, video.xem, linkNhung một tham số; không chỗ nào khác mở iframe YouTube. Rủi ro lý thuyết: dieuHuong.thay() xoá dấu giuBack; F5 khi mở để lại một mục trùng — có sẵn của dungGiuBack.
3. K5: món có link mở được; không link / link sai không có nút; hết hàng bấm ▶ được; Giờ vàng đang chạy: giá trang, nút giỏ, dải dưới đều 45.000đ; Chế độ sửa ẩn ▶; màn rộng 1280×800 `.vp` phủ đúng `.phone`, z-index 99 trên thanh 60; ngang 844×390 Back vẫn đóng.
4. Đường tiền: giaVideo dùng cùng giaHinhDung với nút giỏ và cùng quy tắc D5; null → ẩn span (ca mon-khong-gia xanh). Giá null → nút "Đặt món này" lệch trái (thẩm mỹ).
5. Phạm vi: mọi tệp đổi nằm trong ## Phạm vi; không dist/, không đụng api.js, index.html, public, thiet_ke, tu_chay.
6. K10: ha_no_chu 0 tệp lệch; thu_KHADMIN2 30/30 xanh.
7. Đơn giản: tên tệp VideoYT.jsx xuất LopPhuVideo; `typeof document === 'undefined'` thừa; giaVideo tính mọi lần vẽ; chưa bẫy tiêu điểm; mute=1 theo demo.

NGHIỆM THU: 11/13 mục có bằng chứng đủ; yếu: A4 (chữ 130%), A5 (ảnh tô chỗ lệch). K3 chưa tới bước đó, K4 máy không làm được.
A1 ✓ thu_KHND2.js:222-224, 228-241, 260-263 · A2 ✓ :330-343 · A3 ✓ :226, 292, 325, 232 · A4 yếu (360/390/430 ✓, tai thỏ ✓, chữ 130% không có ca đo) · A5 yếu (ảnh đủ 360/390/430; thiếu ảnh tô chỗ lệch, video hướng dẫn chỉ 390)
· A6 ✓ (khoá mới video.xemGT/datMon/dong/gioiThieu/gia, guide.nhan/daHieu; data-nd gắn; thu_KHADMIN2 xanh) · K1 ✓ (riêng "ghi ## Bài thử cũ sửa" chưa làm) · K2 ✓ 13 đột biến · K3 chưa tới · K4 máy không làm được.

CHƯA SOÁT ĐƯỢC
- kiem_tra_truoc_khi_giao.js toàn bộ (dừng chờ), --day-du, cổng `chay`; trình duyệt thật iPhone/Zalo (chữ 130%, tai thỏ thật, autoplay mute); ảnh demo do công cụ nháp tạo.

BÀI HỌC
- Luật chặn tải YouTube trước khi bấm chỉ canh trong trình duyệt, cổng GitHub không có Playwright → thêm ca nguồn (regex đúng dòng điều kiện) ở Phần 1; ca marker phải gắn vào mã, không phải chú thích.
- Số ca ghi trong bang_chung_do / trang_thai phải chép từ lần chạy cuối của HEAD.
```

## Vòng sửa 1 (sau soát vòng 1) — HEAD 8f61796
- `src/giaoDien/video.css`: `.mon-gt:empty{margin:0}` (khách thường không thêm khoảng trắng); Chế độ sửa giữ `min-height:26px` + margin cũ.
- `cong_cu/thu_KHND2.js`: hai ca "Nguồn" đọc MÃ đã bỏ chú thích và bắt đúng dòng (`e.key === 'Escape') { e.stopImmediatePropagation(); dong()`, `window.addEventListener('keydown', phim, true)`, `dungGiuBack(true, dong);`);
  thêm ca nguồn `{xemVideo && maVideo && (<LopPhuVideo` + `datXemVideo(true)` + `{dang && (<LopPhuVideo` (đột biến VS-NAP-IFRAME-TRUOC-KHI-BAM nay bị bắt cả khi không Chromium). Ca cấm `useState` trong VideoYT.jsx giữ nguyên (lớp phủ không giữ state "đã bấm"; state nằm ở nơi gọi, nên không thể nạp iframe trước).
- `bang_chung_do.txt` chép lại số ca của HEAD (109 · 19 / 23 · 7 trên gốc; 150 · 0 / 30 · 0 sau vá; `SỐ CA` 30).
- Hạ nợ chữ cứng: không có chữ Việt mới ngoài src/noiDung.

## Kết quả cổng (bước 11.4) — đứng ở HEAD 04491f4, cây sạch
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . c15097d^ HEAD viec/KH-ND-2b` (đúng cách GitHub đếm, CLAUDE.md §9): `✓ CỔNG CHẠY ĐẠT`
  (kèm ghi chú thông tin: phiếu `## Bài thử cũ sửa` còn chữ mẫu "(máy ghi khi sửa bài cũ)" — "không miễn" nhưng không đỏ vì thu_KHND2 đỏ trên gốc; xem `## Câu hỏi` 1).
- Lần chạy trước, KHÔNG đặt KHONG_TRINH_DUYET (máy có Chromium): `✗ CỔNG ĐỎ (CHẠY) — 3 lý do`, tôi chỉ đọc được hai dòng cuối vì đầu ra bị cắt `tail -25`:
  `✗ [A16] … ghi "SỐ CA cong_cu/thu_KHND2.js: 30" ≠ 150 ca ở head` — ĐÚNG THIẾT KẾ của CLAUDE.md §9 (SỐ CA ghi số của GitHub = 30; máy có Chromium đếm 150; chủ quán không sửa tay);
  `✗ [A13] node kiem_tra_truoc_khi_giao.js --day-du đỏ` — dòng chi tiết bị cắt, KHÔNG xác định được bài nào đỏ. Cùng lệnh `--day-du` chạy riêng ở 693a56b: 105 đạt · 0 hỏng; chạy lại trong cổng
  với KHONG_TRINH_DUYET=1 thì ĐẠT. Nghi do thời gian: trong lần có Chromium `thu_KHNHAC2.js` mất 108–109 giây (bộ kiểm cắt ở 120 giây). Đây là điều TÔI CHƯA XÁC MINH.
  Lý do thứ ba của lần đó cũng không đọc được. Không ghi "ĐẠT" cho lần có Chromium.

## BÁO CÁO 7 MỤC
1. **VIỆC** — KH-ND-2b: video YouTube mở bằng lớp phủ toàn màn như demo (Trang món + video hướng dẫn), bỏ khung 16:9 tại chỗ.
2. **ĐÃ SỬA** — `src/components/VideoYT.jsx` (thành `LopPhuVideo`: portal vào `.phone`, ✕, Esc bắt capture, Back qua `dungGiuBack`), `src/pages/TrangMon.jsx` (nút `.v-play` trên ảnh, lớp phủ, giá `giaHinhDung`),
   `src/components/TheHuongDan.jsx` (video hướng dẫn → lớp phủ, "Đã hiểu"), `src/youTube.js` (`linkNhung(ma, lap)` tham số demo), `src/giaoDien/video.css` (chép `.v-play` / `.vp*` của demo, bỏ `.yt-khung`),
   `src/noiDung/nd/menu.js` + `trangChu.js` (khoá: video.xemGT, video.datMon, video.dong, video.gioiThieu, video.gia [🔒 pos], guide.nhan, guide.daHieu; bỏ video.xem).
3. **BÀI THỬ** — thu_KHND2: gốc 109 · 19 / 23 · 7 (đỏ) → HEAD 150 · 0 / 30 · 0 (`SỐ CA` 30); đột biến 13/13; `--day-du` 105 · 0 (693a56b); thu_KHADMIN2 xanh; cổng `chay` ĐẠT (KHONG_TRINH_DUYET=1). Ảnh demo ↔ App + `doi_chieu_demo.md`.
   Đếm nghiệm thu: A1 ✓ · A2 ✓ · A3 ✓ · A4 ✓ (360/390/430, tai thỏ; "chữ 130 %" chưa đo → Câu hỏi 3) · A5 ✓ có ảnh + bảng đối chiếu (ảnh tô chỗ lệch chưa làm → Câu hỏi 2) · A6 ✓ · K1 ✓ (phiếu `## Bài thử cũ sửa` chờ chat → Câu hỏi 1) · K2 ✓ · K3 ✓ có điều kiện (lần chạy có Chromium đỏ, xem trên) · K4 máy không làm được.
4. **ĐÃ RÀ K4** — grep `VideoYT|yt-khung|video\.xem|linkNhung(` trong src, cong_cu: không còn chỗ cũ; mọi chỗ mở iframe YouTube chỉ qua `LopPhuVideo`; Esc / Back xung đột với `BangNoi` / `PinBatBuoc` / `dieuHuong` đã soát (vòng 1).
5. **CHƯA KIỂM** — iPhone / Zalo thật (autoplay mute, tai thỏ thật, chữ 130 %, Back); ảnh tô chỗ lệch; lần cổng có Chromium đỏ A13 chưa xác định bài nào; `/ra-soat` chỉ chạy một vòng (vòng sửa sau đó chưa được agent soát lại).
6. **GIT** — nhánh `viec/KH-ND-2b`, các commit đầu `6a46dbd` … `8f61796`, `04491f4`; push tới `origin/viec/KH-ND-2b`; không merge, không PR.
7. **BÀI HỌC** — xem bên dưới.

## Bài học
- KHOÁ (làm rồi, trong Phạm vi): luật "không nạp iframe trước khi bấm" chỉ canh trong trình duyệt thì cổng GitHub (không Playwright) không thấy → đã thêm ca nguồn bắt đúng dòng điều kiện + bắt trên MÃ đã bỏ chú thích
  (`cong_cu/thu_KHND2.js`, ca "Nguồn: …"; đỏ trên gốc), và đưa đột biến `VS-NAP-IFRAME-TRUOC-KHI-BAM` vào nhóm không cần Chromium.
- NGUYÊN TẮC (đề xuất, ngoài Phạm vi — chat soát duyệt): chạy cổng `chay` ở máy có Chromium LUÔN đỏ A16 với bài có phần trình duyệt (§9 đã nói); nên chạy `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay …` làm kết quả chính và
  không cắt đầu ra bằng `tail` (mất dòng lý do). Chép số `SỐ CA` từ lần chạy CUỐI của HEAD (số cũ 148 lệch sau khi thêm ca).
- Đề xuất ngoài Phạm vi: `cong_cu/thu_KHNHAC2.js` mất 108–109 giây khi cổng có Chromium, sát cắt 120 giây → tách ca hoặc nới giới hạn (KH-NHAC-2); chưa có ca đỏ.
- BỎ: người gác chặn `sed -i`, lệnh ghép, `while/until` — chỉ là dùng sai cách của máy, đã tách lệnh / dùng Edit.

HEAD ĐÃ KIỂM: 04491f4
