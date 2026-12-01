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

## /ra-soat vòng 1 (agent độc lập, HEAD 56cdb0b) — báo cáo chép nguyên ý
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
- src/components/KhoiGiao.jsx:47-54, :66 — NGOAI_GIO_GIAO trả từ POST /giao/bao-phi (và qua hiệu ứng báo giá ThanhToan.jsx:117) chỉ hiện lời + 'caiDat', không về bước chọn cách nhận, không gọi lại /giao/cai-dat; chỉ xuLyLoi (đặt đơn) làm đúng. Không ca thử hành vi. — K4 / K3
- src/pages/ThanhToan.jsx:117 — hiệu ứng báo giá chuyển cả QUA_NHIEU_LAN của /gio/bao-gia vào kg.nhanLoi → khoá nút Tính phí oan; xuLyLoi thì loại riêng mã này. — K4
- src/pages/TheoDoiDon.jsx:158 + App.jsx:265 + datDon.js:266-271 — "Tạo mã mới" của đơn GIAO chờ trả hết hạn → về /thanhtoan mặc định "Lấy tại quầy", không báo; khách có thể trả luôn đơn tại quầy. — K4
- src/pages/Don.jsx:30-38, :57-58 — Chi tiết đơn hiện "Phí giao" = giao.phi (sau voucher ship) CẠNH tờ hoá đơn POS đã có phi_giao (gốc) + "Giảm phí giao" → hai dòng "Phí giao" khác số. Ca C3 chỉ thử đơn không hoa_don. — đường tiền / K3
- F4: cong.js tinh đỏ 4 dòng A6 (Câu hỏi 1, chờ chủ quán).
NGHI NGỜ: chi_tiet ghi xuống đĩa (kh_don_gui) cho mọi đơn giao, lệch chữ Cấm ("chi tiết của 3 đơn đã giao"); đường chi_tiet → địa chỉ đã giao chưa có ca; mỗi lần gõ ghi chú hỏi lại báo giá (gộp 600 ms); đổi tên / SĐT tốn một lượt bao-phi (đúng B3); hộp phí vẫn hiện khi dia_chi_ahamove null; vouchersGiao ≤ 10 mã có thể đẩy voucher món ra; conHan coi het_han hỏng là còn hạn (POS vẫn chặn); lỗi báo phí ở báo giá hiện hai lần (BangTien + khối giao).
NGHIỆM THU: 22/27 · thiếu B7 (NGOAI_GIO_GIAO), F4 (A6), F5 (thử tay, ngoài máy); B6 vế "đơn mới cần báo phí mới" và C2 chu kỳ 20 giây chỉ có code, không ca.
CHƯA SOÁT ĐƯỢC: 9 đột biến trình duyệt (chỉ đọc code), POS thật / Ahamove, Zalo, chữ to, ảnh 390, sự đồng ý của chủ quán, gộp với KH-MK-1.
BÀI HỌC: KHOÁ — mỗi mã VIEC_LOI có ca trình duyệt cho MỖI cửa trả mã đó; NGUYÊN TẮC — một mã lỗi một hàm xử lý ở màn; chế độ mới (cách nhận) phải kiểm mọi đường quay lại Thanh toán; màn có hoa_don[] POS không vẽ thêm dòng tiền App tự chọn.

## Sửa vòng 1
| Lỗi soát | Vá | Ca thử (đỏ trên code trước vá — bản xuất 828ab83 (code trước vá + bài mới; ca qua-luot làm chặt ở 1821878): KHONG_TRINH_DUYET=1 38 đạt · 1 hỏng (ca Cấm) / đủ trình duyệt 198 đạt · 7 hỏng — số sửa ở vòng 2 theo lần chạy của người soát; số cũ "40 / 2" là chép nhầm từ lần chạy đủ trình duyệt CHI_CA) | Đột biến |
|---|---|---|---|
| NGOAI_GIO_GIAO ở báo phí / báo giá đi sai đường | MỘT đường: `dungGiao(kh, { veCaiDat })` — `nhanLoi` 'caiDat' → bỏ báo phí, về "Lấy tại quầy", hỏi lại /giao/cai-dat; ThanhToan `loiGiao(e)` dùng chung cho xuLyLoi + hiệu ứng báo giá | ngoai-gio-bao-phi, ngoai-gio-bao-gia | BV-NGOAI-GIO-KHONG-VE-CHON-CACH |
| QUA_NHIEU_LAN của báo giá khoá nút Tính phí | `loiGiao` loại QUA_NHIEU_LAN (đường chung đếm ngược nút đặt) | qua-luot-bao-gia | BV-QUA-LUOT-BAO-GIA-KHOA-TINH-PHI |
| "Tạo mã mới" đơn giao về chế độ quầy | TheoDoiDon báo `giao` → App `henMoGiao()` → ThanhToan mở sẵn Giao tận nơi (một lần) | tao-ma-moi-giao | BV-TAO-MA-MOI-GIAO-VE-QUAY |
| Hai dòng "Phí giao" cạnh hoá đơn POS | Don.jsx: có `hoa_don[]` → chỉ dòng địa chỉ, không dòng phí | chi-tiet-co-hoa-don | BV-HAI-DONG-PHI-GIAO |
| (nghi ngờ) hộp phí khi Ahamove không nhận ra | ẩn hộp phí | khong-nhan-ra | BV-PHI-KHI-AHAMOVE-KHONG-NHAN |
| (nghi ngờ) chi_tiet xuống đĩa mọi đơn giao | `boGiao` bỏ cả `chi_tiet` khỏi kho (chỉ bộ nhớ trang) | ca Cấm (pure) | BV-LUU-MA-BAO-PHI-TREN-MAY |
| (đơn giản) mảng kết thúc chép tay | TheoDoiDon dùng `ketThucGiao` | — | — |
Không làm (ghi lại): gõ ghi chú hỏi lại báo giá (thân báo giá theo hợp đồng v23 có `giao{…}` đủ; POS kiểm người nhận ở báo giá — muốn bỏ phải hỏi POS); đổi tên / SĐT bỏ báo phí (đúng phiếu B3);
vouchersGiao ≤ 10 mã (luật chung dsGui, ví > 10 mã hiếm — Phát hiện); lỗi báo phí ở báo giá hiện cả ở bảng tiền (một lần, mất ngay khi bỏ báo phí); C2 chu kỳ 20 giây không có ca (đồng hồ giả của bài chạy thật — hằng số đặt một chỗ `GIAY_HOI_GIAO`).
`cong_cu/thu_KHMUA2.js` sau vá: 205 đạt · 0 hỏng (trình duyệt) · 39 đạt KHONG_TRINH_DUYET=1.

### Kiểm sau vòng 1
- `npm test -- --day-du`: 74 đạt · 0 hỏng.
- `node viec/KH-MUA-2/dot_bien_tay.js --trinh-duyet`: 24/24 BẮT ĐƯỢC — TẤT CẢ ĐỘT BIẾN BỊ BẮT.
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . be0e5df^ HEAD viec/KH-MUA-2`:
✓ CỔNG CHẠY ĐẠT
- `cong.js tinh`: vẫn 4 dòng ✗ [A6] chờ chủ quán (Câu hỏi 1).

HEAD ĐÃ KIỂM: 2b83f03

## /ra-soat vòng 2 (agent độc lập, HEAD 2b83f03) — báo cáo chép nguyên ý
KHÔNG ĐẠT (bản vá vòng 1 đúng; 7 ca vòng 1 đỏ trên 56cdb0b, xanh ở HEAD)
LỖI TÌM ĐƯỢC:
- src/datDon.js:203 (`boGiao` bỏ chi_tiet khỏi kho) + TheoDoiDon.jsx:154 + giaoHang.js:69 — sau tải lại / đặt đơn khác, đơn da_giao ghi chi_tiet '' và ĐÈ bản cũ cùng địa chỉ có "Tầng 3" → mất dữ liệu (A5). — K4 (bản vá sinh lỗi). Hướng: không đè chi tiết cũ bằng chi tiết rỗng.
- cong_cu/thu_KHMUA2.js — đường chi_tiet → địa chỉ đã giao không ca (đột biến `chiTiet: ''` sót). — K3
- cong_cu/thu_KHMUA2.js — cờ một lần henMoGiao / layHenMoGiao (KhoiGiao.jsx:17-19) không ca (đột biến không xoá cờ sót). — K3
- trang_thai.md bảng "Sửa vòng 1": số "40 đạt · 2 hỏng" không khớp — chạy thật bài HEAD trên src 56cdb0b: KHONG_TRINH_DUYET=1 38 đạt · 1 hỏng; đủ trình duyệt 198 đạt · 7 hỏng. — K1
- src/giaoDien/giao_hang.css — nút < 44 px (.gh-dung/.gh-sua/.gh-doi 40, .gh-ve-quay 0, .gh-chip ~28, .gh-goi ~36) trái CHECKLIST C2.
NGHI NGỜ: TheoDoiDon.jsx:188-200 đơn giao không hoa_don[] thiếu dòng phí giao (tổng > tổng món không giải thích); ThanhToan.jsx:67 lời NGOAI_GIO_GIAO còn khi khách chọn lại Giao; cờ henMoGiao — trước khi /giao/cai-dat về màn ở chế độ quầy, nút trả có thể bật thoáng qua; Chế độ sửa không vẽ được hộp Ahamove (sửa qua danh sách chữ — không lỗi); QUA_NHIEU_LAN báo giá không tự hỏi lại (như cũ).
NGHIỆM THU: 24/27 · thiếu A5 (chi tiết) · ngoài máy: F4 (A6 chờ phiếu), F5 (thử tay).
CHƯA SOÁT ĐƯỢC: npm test (quá 10 phút), --day-du, cổng chay, 24 đột biến trình duyệt (không chạy lại); POS thật, Zalo, chữ to, ảnh sau vòng 1, gộp KH-MK-1.
BÀI HỌC: NGUYÊN TẮC — bản vá "bỏ dữ liệu khỏi kho" phải tra mọi chỗ đọc dữ liệu đó + ca "tải lại rồi mới dùng"; KHOÁ — cờ một lần cấp module có ca "mở lần hai trong cùng trang → hết cờ" + đột biến BV-; NGUYÊN TẮC — "nhớ" không đè trường đã có bằng rỗng.

## Sửa vòng 2
| Lỗi soát | Vá | Ca thử | Đột biến |
|---|---|---|---|
| chi tiết đã nhớ bị đè bằng rỗng (sau tải lại) | `ghiDiaChiDaGiao`: chi tiết rỗng → giữ chi tiết cũ của cùng địa chỉ | A5 "(soát vòng 2) … GIỮ chi tiết cũ" (pure, ĐỎ trên code trước vá) | VS-DE-CHI-TIET-BANG-RONG |
| đường chi_tiet → địa chỉ đã giao không ca | (code đúng) | luong-chinh-390: đơn vừa đặt giao xong cùng trang → kh_dia_chi_giao có "Tầng 3, phòng 302" (ca gác) | VS-CHI-TIET-KHONG-GHI-KHI-DA-GIAO |
| cờ mở Giao một lần không ca | (code đúng) | tao-ma-moi-giao: mở Thanh toán lần hai cùng trang → "Lấy tại quầy" (ca gác) | BV-CO-MO-GIAO-KHONG-XOA |
| số K1 bảng vòng 1 | sửa theo lần chạy của người soát (38/1 · 198/7) | — | — |
| nút < 44 px | min-height 44px cho .gh-chip/.gh-dung/.gh-sua/.gh-doi/.gh-ve-quay/.gh-goi | E2 "(soát vòng 2) min-height ≥ 44px" (ĐỎ trên code trước vá: 40,40) | — |
| (nghi ngờ) Theo dõi đơn không hoa_don thiếu dòng phí | thêm dòng "Phí giao" (giao.phi) trước Tổng khi không có tờ POS | — | — |
| (nghi ngờ) lời ngoài giờ còn khi chọn lại Giao | chọn Giao xoá thongBao | — | — |
Không làm: nút trả bật thoáng qua trước khi /giao/cai-dat về khi mở sẵn Giao (cửa sổ ngắn; POS vẫn cùng giỏ — Phát hiện nhỏ).

### Kiểm sau vòng 2
- `cong_cu/thu_KHMUA2.js` đủ trình duyệt: 209 đạt · 0 hỏng · KHONG_TRINH_DUYET=1: 41 đạt (SỐ CA cập nhật trong bang_chung_do.txt).
- `npm test -- --day-du`: 74 đạt · 0 hỏng.
- `node viec/KH-MUA-2/dot_bien_tay.js --trinh-duyet`: 27/27 — TẤT CẢ ĐỘT BIẾN BỊ BẮT (2 đột biến cũ cập nhật chỗ vá theo code vòng 2).
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . be0e5df^ HEAD viec/KH-MUA-2`:
✓ CỔNG CHẠY ĐẠT
- `cong.js tinh`: vẫn 4 dòng ✗ [A6] chờ chủ quán (Câu hỏi 1).

HEAD ĐÃ KIỂM: dc2e98e

## /ra-soat vòng 3 (agent độc lập, HEAD 109699f) — báo cáo chép nguyên ý
KHÔNG ĐẠT (lỗi nhẹ — ba bản vá chính vòng 2 đúng, có ca đỏ / xanh; đột biến vòng 2 bị bắt)
LỖI TÌM ĐƯỢC:
- src/pages/ThanhToan.jsx:263 — chọn "Giao tận nơi" `datThongBao('')` xoá MỌI lời báo (vd "Hết hàng — <món>" khi monLoi vẫn khoá nút; lời huỷ đơn chờ; CHUA_CO_PIN), không chỉ lời NGOAI_GIO_GIAO. — K5 / K4
- src/pages/TheoDoiDon.jsx:201 (dòng "Phí giao" khi không hoa_don) + ThanhToan.jsx:263 — không ca, không đột biến (xoá cả hai: bài vẫn 209/0). — K3
- viec/KH-MUA-2/so_anh/*.png (cd22572) — cũ hơn đổi CSS vòng 2 (nút 44px) và dòng phí Theo dõi đơn; chưa chụp lại. — F3 / K1
- viec/KH-MUA-2/bang_chung_do.txt:47 — tiêu đề "== Số ca trên code ĐÃ VÁ …" bị đè (các dòng SỐ CA đúng: chạy thật 41/0). — K1
NGHI NGỜ: gh.ct.phi khai man "Đơn hàng" mà hiện cả ở Theo dõi đơn; khối "chưa rõ" của Thanh toán không dòng phí (như cũ không dòng giảm); ghiDiaChiDaGiao luôn giữ chi tiết cũ khi chi tiết mới rỗng (cả khi khách cố ý để trống) — chưa ghi; hai thẻ .the-tong liền nhau.
NGHIỆM THU: 24/27 · thiếu F3 (ảnh cũ) · ngoài máy F4 (A6), F5.
CHƯA SOÁT ĐƯỢC: npm test, --day-du, cổng chay, 16 đột biến trình duyệt (chạy tay 2 cái vòng 2 — bị bắt); POS thật, Ahamove, Zalo, chữ to, gộp KH-MK-1.
BÀI HỌC: NGUYÊN TẮC — vá mục "nghi ngờ" vẫn phải có ca / đột biến; dọn lời báo thì chỉ dọn lời của mình (state riêng), không xoá trạng thái dùng chung; KHOÁ (đề xuất) — đổi CSS / chữ trên màn đã có ảnh so_anh/ thì bộ kiểm đòi ảnh mới hơn.

## Sửa vòng 3 (vòng sửa cuối — tối đa 3)
| Lỗi soát | Vá | Ca thử | Đột biến |
|---|---|---|---|
| chọn Giao xoá MỌI lời báo | lời NGOAI_GIO_GIAO là state riêng `loiGio` (ThanhToan); chọn Giao chỉ xoá `loiGio` | het-hang-roi-chon-giao (ĐỎ trên code trước vá); ngoai-gio-bao-phi: chọn lại Giao → lời ngoài giờ mất | VS-CHON-GIAO-XOA-MOI-LOI-BAO · BV-LOI-NGOAI-GIO-KHONG-MAT |
| dòng phí Theo dõi đơn không ca / man sai | mục riêng `gh.td.phi` (man Theo dõi đơn) | theo-doi: "Phí giao 18.000đ" trong .the-tong; E1 thiếu gh.td.phi (ĐỎ trên code trước vá) | BV-THEO-DOI-KHONG-DONG-PHI |
| ảnh so_anh cũ | chụp lại 3 ảnh 390 sau vòng 3 | — | — |
| tiêu đề bang_chung_do bị đè | khôi phục | — | — |
Ghi lại (nghi ngờ, giữ nguyên có chủ ý): `ghiDiaChiDaGiao` luôn giữ chi tiết cũ khi chi tiết mới rỗng — kể cả khách cố ý để trống lần này (không phân biệt được với "tải lại trang"); chip vẫn sửa được ô chi tiết trước khi đặt.
Khối "chưa rõ" của Thanh toán không dòng phí (như cũ không dòng giảm — chỉ món + tổng).
`cong_cu/thu_KHMUA2.js` sau vá vòng 3: 214 đạt · 0 hỏng (trình duyệt) · 41 đạt KHONG_TRINH_DUYET=1 (trước vá: 212 đạt · 2 hỏng).

### Kiểm sau vòng 3
- `npm test -- --day-du`: 74 đạt · 0 hỏng.
- `node viec/KH-MUA-2/dot_bien_tay.js --trinh-duyet`: 30/30 — TẤT CẢ ĐỘT BIẾN BỊ BẮT (1 đột biến cũ cập nhật chỗ vá theo code vòng 3).
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . be0e5df^ HEAD viec/KH-MUA-2`:
✓ CỔNG CHẠY ĐẠT
- `cong.js tinh`: vẫn 4 dòng ✗ [A6] chờ chủ quán (Câu hỏi 1).
- Đã đủ 3 vòng sửa (`so_vong_sua_toi_da`). Soát xác nhận lần cuối (vòng 4) — KHÔNG ĐẠT thì máy ghi Câu hỏi và dừng, không sửa thêm.

HEAD ĐÃ KIỂM: 4927e17

## /ra-soat xác nhận (sau 3 vòng sửa, agent độc lập, HEAD 1751196) — báo cáo chép nguyên ý
ĐẠT (code). Vòng 3 vá đúng, không sinh lỗi mới. Chỉ còn mục chờ chủ quán: 4 dòng ✗ [A6] (sửa phiếu), F5 thử tay.
LỖI TÌM ĐƯỢC: không có lỗi mới trái nghiệm thu / luật / gây sai cho khách thật.
Bằng chứng người soát: loiGio riêng (ThanhToan.jsx:67-68, :264, :298); gh.td.phi (TheoDoiDon.jsx:201, chỉ nhánh không hoa_don); bài HEAD trên src 109699f 212/2 → HEAD 214/0, KHONG_TRINH_DUYET=1 41 (khớp bang_chung_do);
K5 tại quầy giữ nguyên (ThanhToan.jsx:72, datDon.js:86, khoá mới chỉ khi chọn Giao :134); đường tiền: chỉ ma_bao_phi/ten/sdt/ghi_chu (datDon.js:87), không lưu ma_bao_phi / SĐT (datDon.js:203); P1 không dist; ảnh F3 mới khớp code.
NGHI NGỜ: C3 phần Lịch sử đơn chỉ dòng địa chỉ, không "Phí giao" (Don.jsx:120) — xin chủ quán xác nhận cách đọc; bằng chứng đỏ vòng 3 chưa có mục riêng ở bang_chung_do (đã thêm sau soát); loiGio có thể ở lâu khi khách ở lại quầy (đúng nghĩa); sau "Đúng địa chỉ này" ô địa chỉ vẫn chữ khách gõ (d_g2 vẽ chữ chuẩn); can_xac_nhan false thì trả được không cần bấm Đúng (đúng hợp đồng; gõ chữ luôn true); đồng hồ dungGiao chạy mãi sau QUA_NHIEU_LAN (choDen không về 0 — chỉ tốn sức máy); mã giao lạ → hỏi 20 giây không dừng.
NGHIỆM THU: 25/27 · ngoài máy: F4 (A6 chờ phiếu; npm test / --day-du người soát không chạy lại — trang_thai 74/0), F5.
CHƯA SOÁT ĐƯỢC: npm test, --day-du, cổng chay, 30 đột biến (máy đã chạy — mục "Kiểm sau vòng 3"); POS thật, Ahamove, Zalo, chữ to, gộp KH-MK-1.
BÀI HỌC: NGUYÊN TẮC — phiếu "màn A / màn B: dòng X + Y" thì bảng đối chiếu ghi từng màn có dòng nào, bỏ dòng nào phải có lý do; KHOÁ (đề xuất) — mỗi vòng sửa có mục riêng trong bang_chung_do.txt.

## Câu hỏi (thêm sau soát xác nhận)
3. **C3 Lịch sử đơn:** thẻ đơn ở Lịch sử hiện "Giao tận nơi · <địa chỉ>" nhưng KHÔNG dòng "Phí giao" (thẻ đã hiện tổng; Chi tiết đơn có đủ dòng phí). Máy đọc "Chi tiết / Lịch sử đơn: dòng … + Phí giao" là Chi tiết có cả hai, Lịch sử gọn một dòng.
   Chủ quán muốn thêm "Phí giao" vào thẻ Lịch sử thì ghi vào việc sau (một dòng ở Don.jsx `DongGiao gon`).
4. Ghi nhận (không sửa thêm — đã đủ 3 vòng): sau "Đúng địa chỉ này" ô địa chỉ giữ chữ khách gõ (ảnh d_g2 vẽ chữ Ahamove đã chuẩn); đồng hồ đếm chờ lượt không tự tắt; mã giao lạ hỏi lại 20 giây không dừng — đề xuất gom vào việc sau nếu chủ quán muốn.

HEAD ĐÃ KIỂM: 4927e17

## Chat App KH soát cuối — 01.12.2026
- Chủ quán cho thêm 4 tệp vào Phạm vi (30.11): commit "PHIEU: KH-MUA-2" (máy không được sửa phiếu).
- Gộp main a6156f6 (đã gộp KH-MK-1) vào nhánh = 13d5c3f. Xung đột 4 tệp chỉ vì hai việc cùng THÊM dòng (src/api.js, src/dinhDang.js, src/main.jsx,
  cong_cu/thu_KHTOPPING1.js) → giữ cả hai. Cổng tĩnh hai nhánh ĐẠT; cây gộp main + KH-MK-1 + KH-MUA-2: --day-du Chromium 75 đạt · 0 hỏng;
  so 255 ảnh với main: chỉ khác Thanh toán (nút Giao tận nơi mở), Tài khoản (dòng Mật khẩu & mã PIN), vệt sáng banner.
- bang_chung_do.txt: SỐ CA hai bài chung đếm lại trên cây gộp (có thêm ca của KH-MK-1): thu_KHKHOP1 52 → 53, thu_KHTOPPING1 38 → 40.
- Ghi cho việc sau (KH-MUA-3): thư POS 30.11c — số nhà + ngõ / ngách PHẢI nằm trong `dia_chi` (đưa sang ghi chú thì Ahamove ghim đầu đường → sai km / phí);
  ô có cấu trúc (số nhà + ngõ + đường · phường · quận Hà Nội); ô thứ hai chỉ còn "Tòa, tầng, phòng". C3 (Lịch sử đơn có Phí giao?) chủ quán quyết ở việc sau.

HEAD ĐÃ KIỂM: 13d5c3f
