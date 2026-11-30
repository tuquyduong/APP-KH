# KH-MUA-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (30.11.2026)
- Nhánh: viec/KH-MUA-2 · cây sạch
- HEAD be0e5df · FETCH_HEAD be0e5df (bằng nhau — không kéo)
```
be0e5df PHIEU: KH-MUA-2
1d95948 TIEN-DO: KH-TOPPING-1 xong; mo KH-MK-1 + KH-MUA-2 (Opus, song song; giao: chi cach "Ahamove hieu la"); hop dong /api/kh v24; thu POS 30.11 (x2) + thu App 30.11; quyet dinh 30.11
da42090 Merge pull request #49 from tuquyduong/viec/KH-TOPPING-1
```

## Phạm vi thêm (chủ quán cho trong phiên 30.11 — máy hỏi, chủ quán chọn "Cho sửa")
- `src/luuMay.js` (xoá `kh_dia_chi_giao` khi Đăng xuất / đổi khách — §8), `src/dungDatDon.js` (hỏi lại 20 giây theo `giao.trang_thai`, giữ mã lỗi báo giá),
  `src/pages/KiemKhop.jsx` (hàm gọi `GET /giao/cai-dat` — thu_KHKHOP1), `src/pages/GioHang.jsx` (BangTien: tên dòng "Phí giao Ahamove ({km} km)").
- Kho nông (shallow) → `git fetch -q --unshallow origin viec/KH-MUA-2` (bài KHND3e đọc lịch sử git).

## Câu hỏi
1. **Phạm vi phiếu (cổng A6):** người gác không cho máy sửa `phieu.md`. Xin chủ quán thêm 4 dòng vào `## Phạm vi` của phiếu (đã cho trong phiên):
   `src/luuMay.js`, `src/dungDatDon.js`, `src/pages/KiemKhop.jsx`, `src/pages/GioHang.jsx`. Tới lúc đó `cong.js tinh/chay` đỏ đúng 4 dòng `✗ [A6]`.
2. **D2 lệch có chủ ý:** `GET /giao/dia-chi` KHÔNG ghi vào `canTuPos.js` (phiếu cấm gọi; ghi `co:true` thì /kiemkhop phải gọi nó). Chủ quán đồng ý trong phiên.

## Chỗ vá → đột biến (viec/KH-MUA-2/dot_bien_tay.js — việc chỉ đổi src/, không server/ client/src/ → không dot_bien.py)
| Chỗ vá | Đột biến |
|---|---|
| thân báo giá / đặt đơn không số phí (datDon.thanBaoGia) | VS-GUI-SO-PHI-LEN-POS |
| chỉ trả khi đã bấm Đúng (giaoHang.duocTra, khoá nút ThanhToan) | BV-TRA-KHI-CHUA-BAM-DUNG · BV-KHONG-KHOA-KHI-CHUA-BAO-PHI |
| xác nhận gắn ĐÚNG ma_bao_phi | VS-XAC-NHAN-KHONG-GAN-MA |
| không gọi /giao/dia-chi | VS-GOI-GIAO-DIA-CHI |
| ghép ghi chú ≤ 300 | VS-GHI-CHU-QUA-300 |
| voucher ship khi giao | VS-SHIP-VAN-MO-KHI-GIAO |
| kh_don_gui không lưu khối giao trên kho | BV-LUU-MA-BAO-PHI-TREN-MAY |
| luuMay xoá kh_dia_chi_giao | BV-DANG-XUAT-GIU-DIA-CHI |
| 3 địa chỉ bỏ trùng | VS-NHO-DIA-CHI-KHONG-BO-TRUNG |
| bước giao lạ không vỡ | VS-BUOC-GIAO-LA-VO |
| hộp chu_khong_hoan trên nút | BV-BO-CHU-KHONG-HOAN |
| sửa địa chỉ → bỏ báo phí | VS-SUA-DIA-CHI-VAN-XAC-NHAN |
| không hỏi lại báo giá giữa hai lần gửi | VS-HOI-LAI-BAO-GIA-KHI-GUI |
| nút Gọi chỉ khi có sdt | VS-NUT-GOI-KHI-KHONG-SDT |
| mo false → ẩn giao | VS-MO-FALSE-VAN-HIEN-GIAO |
| dang_nhan false → không chọn được | BV-DANG-NHAN-FALSE-VAN-BAM |
| lỗi mời nhận tại quầy | BV-LOI-BAO-PHI-KHONG-MOI-QUAY |
| da_giao → nhớ địa chỉ | BV-DA-GIAO-KHONG-NHO-DIA-CHI |

`node viec/KH-MUA-2/dot_bien_tay.js --trinh-duyet`: 19/19 BẮT ĐƯỢC — "TẤT CẢ ĐỘT BIẾN BỊ BẮT" (vòng 1 sót 2: VS-HOI-LAI-BAO-GIA-KHI-GUI, BV-DANG-NHAN-FALSE-VAN-BAM → bài thêm POST /don trả chậm + bắn click thẳng vào nút mờ).

## Kiểm
- `npm test -- --day-du` (dựng thử): 74 đạt · 0 hỏng.
- `cong_cu/thu_KHMUA2.js` đủ trình duyệt (Chromium 360 · 390 · 430): 190 đạt · 0 hỏng, 40 giây. KHONG_TRINH_DUYET=1: 39 đạt.
- Bài cũ đổi có chủ đích (mỗi bài một ca thuần đỏ trên gốc — bang_chung_do.txt), trình duyệt thật: thu_KHMUA1 129/129 · thu_KHND3e 43/43 · thu_KHKHOP1 89/89 · thu_KHTOPPING1 155/155 · thu_KHVC2 103/103.
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . be0e5df^ HEAD viec/KH-MUA-2`:
✓ CỔNG CHẠY ĐẠT
  (chạy KHÔNG có biến đó ở máy này thì A16 đỏ vì máy đếm cả ca trình duyệt — đúng CLAUDE.md §9).
- `cong.js tinh`: còn đúng 4 dòng chờ chủ quán sửa phiếu (Câu hỏi 1):
  ✗ [A6] file `src/dungDatDon.js` không có trong Phạm vi của phiếu
  ✗ [A6] file `src/luuMay.js` không có trong Phạm vi của phiếu
  ✗ [A6] file `src/pages/GioHang.jsx` không có trong Phạm vi của phiếu
  ✗ [A6] file `src/pages/KiemKhop.jsx` không có trong Phạm vi của phiếu

## Báo cáo 7 mục
**VIỆC** KH-MUA-2 — khách đặt giao tận nơi (Ahamove) trên App, hợp đồng /api/kh v23.

**ĐÃ SỬA**
- Mới: `src/giaoHang.js` (hàm thuần), `src/components/KhoiGiao.jsx` (khối Giao đến + thẻ giao), `src/noiDung/nd/giaoHang.js` (mục danh mục gh.* + loi.*), `src/giaoDien/giao_hang.css` (gh-, màu demo).
- Đổi: ThanhToan (chọn cách nhận, khối giao, hộp lưu ý, khoá nút, lỗi giao), TheoDoiDon (thẻ giao, bước theo giao, nhớ địa chỉ), Don (dòng giao), datDon (khối giao, docGiao, bước giao, kh_don_gui bỏ khối giao trên kho),
  dungDatDon (20 giây / kết thúc theo giao, mã lỗi báo giá), api (2 hàm + cửa công khai), dinhDang (15 mã), canTuPos, KiemKhop, luuMay, voucherGio, App, GioHang (tên dòng phí), main.jsx, nd index / donHang.
- ~380 dòng app + ~90 danh mục + ~50 CSS (ngân sách ~380 + ~70 CSS — trong 1,5 lần).

**BÀI THỬ** (mỗi mục nghiệm thu một dòng)
- A1 docCaiDat 2 ca · A2 ghepGhiChu 2 ca · A3 kiemNguoiNhan · A4 docBaoPhi / conHan / duocTra · A5 4 ca + luuMay 2 ca · A6 buocGiao + buocTienTrinh — thu_KHMUA2 phần 1.
- B1 luong-chinh (1 lần GET, mặc định quầy, km), mo-false, pos-cu-404, dang-nhan-false-gio / -rong · B2 điền sẵn, gợi ý, ô < 5 ký tự, chip (theo-doi) · B3 Tính phí, Đúng / Sửa lại / Đổi địa chỉ, đổi tên → bỏ, het-han, het-han-luc-bam ·
  B4 thân giao, "Phí giao Ahamove (3,2 km)", voucher-ship · B5 hộp ngay trên nút, không "trả khi nhận" · B6 thân POST /don, bấm đúp 1 đơn không hỏi lại báo giá ·
  B7 qua-khoang-cach, AHAMOVE_LOI, DIA_CHI_TRONG, QUA_NHIEU_LAN, bao-phi-da-dung, nguoi-nhan-pos, khong-nhan-ra, goi-y-true, viecLoiGiao 16 mã.
- C1 theo-doi (cập nhật, tìm tài xế, tài xế + tel:, không sdt, không ô số đơn), giao-loi, la-ma · C2 bước "Đang giao đến bạn", ketThucGiao · C3 Chi tiết + Lịch sử · C4 đã trả không huỷ / chưa trả huỷ được.
- D1 api tĩnh (2 fetch) · D2 canTuPos + KiemKhop · D3 LOI_DU_PHONG + nd · E1 danh mục + kiemDanhMuc + data-nd · E2 K9 + gh- · F1 bài mới · F2 19 đột biến · F3 ảnh `so_anh/` + doi_chieu_demo.md · F4 npm test, --day-du, cổng chay ĐẠT.

**ĐÃ RÀ K4** grep cùng khuôn: `cach_nhan` (chỉ datDon), `laShip` (voucherGio, GioHang — Giỏ hàng vẫn mờ), `buocTienTrinh` (chỉ TheoDoiDon), `KHOA_DU_LIEU` (luuMay), `CUA_CONG_KHAI`, `tt.nhan.giao.phu` (bỏ cả ở bài ND3e / MUA1).

**CHƯA KIỂM**
- F5 thử tay với POS thật + bản thử Ahamove (máy không có POS thật). Chủ quán thử trên điện thoại:
  1. Giỏ 1 món → Thanh toán → chạm "Giao tận nơi" → gõ địa chỉ → "Tính phí giao" → xem "Ahamove hiểu là" → "Đúng địa chỉ này" → thấy phí + "Lưu ý giao hàng" → trả QR.
  2. Quầy nhận đơn, gọi tài xế (bản thử) → mở đơn trên App: thẻ tài xế, nút "Gọi tài xế", bước đổi (tự hỏi lại 20 giây).
  3. Giao xong, đặt đơn mới → thấy chip địa chỉ vừa giao.
- Trình duyệt Zalo, chữ to theo máy: chưa thử riêng (bài chỉ 360 · 390 · 430, chữ 100%).
- Đơn `giao_loi` khi khách mở thẳng / tải lại trang Theo dõi đơn: không hiện câu `chu_khong_hoan` (chỉ có khi đã mở Thanh toán trong lần dùng đó — đúng phiếu "không thì bỏ").
- Đơn giao "chưa rõ" sau khi TẢI LẠI trang: không gửi lại được (khối giao không lưu trên máy — điều Cấm), chỉ mời xem Lịch sử đơn / bỏ qua.

**GIT** nhánh viec/KH-MUA-2, commit từng bước có mã việc; push `git push -u origin viec/KH-MUA-2`. Không merge, không PR.

**BÀI HỌC** — mục dưới.

## Bài học
1. **Phiếu thiếu tệp trong Phạm vi** (luuMay §8 cho khoá lưu máy mới; KiemKhop theo thu_KHKHOP1 cho cửa GET mới; dungDatDon cho hỏi lại; GioHang BangTien) → hỏi chủ quán giữa chừng, A6 đỏ vì máy không sửa được phiếu.
   **NGUYÊN TẮC** (đề xuất, KHUON_LOI.md ngoài Phạm vi): "Phiếu thêm khoá localStorage → Phạm vi có src/luuMay.js; thêm cửa GET co:true → có src/pages/KiemKhop.jsx" — chat soạn phiếu grep trước khi chốt.
2. **Kho nông làm bài KHND3e đỏ giả** (so lịch sử git). **KHOÁ** (đề xuất, tu_chay/ ngoài Phạm vi): bước 1.3 / hook mở phiên chạy `--unshallow` khi kho nông, không chỉ khi lệch hai phía.
3. **Biến `g` bị che** trong ThanhToan.guiDon (`const g = docGuiDo()`) → lỗi JS, chỉ bài trình duyệt bắt. **BỎ** (một lần; ca "không lỗi JS" đã là khoá).
4. **`chu()` của máy giả chờ 6 giây khi phần tử vắng** → bài mới 161 giây, quá trần 120 của bộ kiểm. **NGUYÊN TẮC** (đề xuất): bài trình duyệt đếm `count()` trước khi đọc chữ phần tử có thể vắng.
5. **Bài cũ canh nguyên văn** (băm api.js ở TOPPING1, dòng `tuy` ở VC2) đỏ khi phiếu buộc đổi đúng chỗ đó. **NGUYÊN TẮC** (đề xuất): bài canh Ý (không fetch mới, đúng mảng) thay vì băm cả tệp.
6. Người gác chặn: B-PHANTICH (lệnh chạy script ghép / tiền tố biến), B-BIMAT-CHU (chạy bài có cụm bí mật trước khi commit → commit trước; ghi trang_thai bằng Edit), G1-PHIEU (sửa phiếu), GIT-LENH (worktree → git archive). Làm theo hướng dẫn, không lách.

HEAD ĐÃ KIỂM: cd22572
