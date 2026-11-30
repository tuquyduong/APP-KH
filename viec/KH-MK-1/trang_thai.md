# KH-MK-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/KH-MK-1 · HEAD 6f02822 · FETCH_HEAD 6f02822 (bằng nhau, không kéo)
- git log --oneline -3:
  - 6f02822 PHIEU: KH-MK-1
  - 1d95948 TIEN-DO: KH-TOPPING-1 xong; mo KH-MK-1 + KH-MUA-2 (Opus, song song; giao: chi cach "Ahamove hieu la"); hop dong /api/kh v24; thu POS 30.11 (x2) + thu App 30.11; quyet dinh 30.11
  - da42090 Merge pull request #49 from tuquyduong/viec/KH-TOPPING-1

## Đột biến (việc chỉ đổi src/ — không server/ client/src/ → không dot_bien.py; đột biến tay `viec/KH-MK-1/dot_bien_tay.js`, khuôn KH-TOPPING-1)
| Chỗ vá | Đột biến | Bắt bởi |
|---|---|---|
| Không lưu mật khẩu trên máy (Cấm) | VS-LUU-MAT-KHAU-VAO-MAY | Cấm (đọc nguồn) + kho trình duyệt |
| datPin gửi pin_cu (D1) | BV-DOI-PIN-KHONG-GUI-PIN-CU, BV-DOI-PIN-BO-PIN-CU-O-BANG | D1 (nguồn) · B3 (trình duyệt) |
| Luật trùng SĐT 84/+84 (A5) | VS-LUAT-TRUNG-SDT-BO-84 | A5 thuần |
| Quên PIN + có mật khẩu → bỏ bước (1a) | VS-QUEN-PIN-VAN-BAT-DAT-MK-HAM, VS-QUEN-PIN-VAN-BAT-DAT-MK | A5 thuần · B3 trình duyệt |
| co_pin thiếu = chưa biết (B4) | VS-CO-PIN-THIEU-COI-LA-FALSE | B4 thuần |
| Máy nhớ số chỉ ghi số hợp lệ (A1) | BV-SDT-MAY-GHI-RAC | A1 thuần |
| Đăng xuất giữ số (A1) | BV-DANG-XUAT-XOA-SO | A1 trình duyệt |
| Bước Tạo mật khẩu bắt buộc (A5) | BV-BO-BUOC-TAO-MAT-KHAU | A5 trình duyệt |
| Bảng PIN sau nạp không đóng (C1) | VS-PIN-SAU-NAP-DONG-DUOC, BV-PIN-BAT-BUOC-BACK-DONG | C1 trình duyệt |
| Token mới sau PUT /mat-khau (D1) | BV-KHONG-THAY-TOKEN-SAU-DOI-MK | B2 / D1 trình duyệt |
| Câu chung MAT_KHAU_SAI (A4) | VS-CAU-SAI-MK-LO-LOI-POS | A4 trình duyệt |
| autocomplete đúng loại (A2) | VS-AUTOCOMPLETE-SAI-LOAI | A2 trình duyệt |
| Token sau mã chỉ ở bộ nhớ (A5) | BV-TOKEN-TAM-GHI-VAO-MAY, BV-ROI-MAN-GIU-PHIEN-TAM | A5 trình duyệt |
| CAN_PIN_CU ở bảng sau nạp → đóng êm (C1) | VS-CAN-PIN-CU-SAU-NAP-HOI-PIN-CU | C1 trình duyệt |
Kết quả (máy làm việc, có Chromium): 18/18 BẮT ĐƯỢC — nhóm thuần 6/6 (cả KHONG_TRINH_DUYET=1); nhóm trình duyệt 12/12 (lần đầu sót 2: bài bấm Back
một lần và vào màn Đăng nhập bằng t.goto — đã sửa bài, chạy lại từng cái: bắt).

## Phát hiện (ngoài phạm vi — không sửa)
- `src/pages/HoSo.jsx:143` (Thông tin cá nhân › Bảo mật) vẫn mở PinSheet "đặt / đổi" không có PIN cũ. Nay PinSheet tự chuyển sang hỏi PIN cũ khi POS trả
  `CAN_PIN_CU`, nên dùng được; nhưng có hai lối đổi PIN (Hồ sơ + "Mật khẩu & mã PIN") — chủ quán xem có bỏ khối PIN ở Hồ sơ không (`tk.thongTin.phu` vẫn ghi "mã PIN").
- `kh_sdt_may` KHÔNG thêm vào `src/luuMay.js` (ngoài phạm vi; phiếu A1: Đăng xuất giữ số). Khác khách đăng nhập thì số bị ghi đè; "Không phải bạn?" xoá.
- Chế độ sửa (/admin): đăng nhập khách bằng mã → BỎ bước Tạo mật khẩu, vào thẳng (PUT /mat-khau là lệnh ghi thật, bị chặn khi sửa — CLAUDE.md §11
  "nút làm thật bị khoá — chỉ đi tới màn kế"). `POST /dang-nhap/mat-khau` cho qua như xin-ma / xac-minh.
- `thu_KHND3e.js` đỏ 2 ca ở máy này cả trước việc: đọc lịch sử git KH-ND-3e (`git log --grep`), kho mở nông (`--is-shallow-repository` = true) không có commit đó.
- Bài chung `thu_KHMUA1b.dungMay` nạp CSS của main.jsx, không nạp CSS do component nhập (vd vi_tien.css) → ảnh màn "Đã nạp" trong bài thiếu kiểu (App thật có).

## Câu hỏi
(không)

## Báo cáo
**VIỆC** — KH-MK-1: đăng nhập bằng mật khẩu (Face ID tự điền), mã Zalo chỉ khi cần + "Tạo mật khẩu" bắt buộc, Tài khoản › "Mật khẩu & mã PIN" (đổi / quên PIN),
PIN bắt buộc sau lần nạp đầu (hợp đồng v22–v24).

**ĐÃ SỬA** (src/ +~456 −53, gồm ~90 dòng danh mục; ngân sách ~350 → trong 1,5 lần)
- `luongDangNhap.js`: `sdtMay / ghiSdtMay / xoaSdtMay` (kho tiêm), `kiemMatKhau`, `buocSauMa`, `docCoPin`.
- `api.js`: `dangNhapMatKhau`, `datMatKhau`, `datPin(pin, lai, pinCu)`, `datTokenTam` (token sau mã chỉ trong bộ nhớ); Chế độ sửa cho qua `dang-nhap/mat-khau`.
- `DangNhap.jsx`: bước mật khẩu (máy mới / máy đã dùng, ô username ẩn, Hiện/Ẩn), luồng mã cũ giữ, bước "Tạo mật khẩu" / "Đặt mật khẩu mới" bắt buộc, rời màn → xoá token tạm.
- `MatKhauPin.jsx` (mới, /taikhoan/matkhau): khối mật khẩu (đổi / đặt, CAN_MAT_KHAU_CU → nhận mã tại chỗ), khối PIN (Đổi / Quên / Đặt theo co_pin).
- `PinSheet.jsx`: bước PIN cũ (`doi`), tự hỏi PIN cũ khi CAN_PIN_CU, PIN_SAI về bước cũ, PIN_DANG_KHOA đóng kèm lời, `batBuoc`, `khiCoPin`, `dau`; đặt xong ghi `co_pin: true` vào kho /toi.
- `PinBatBuoc.jsx` (mới) + một dòng ở `TheoDoiDon.jsx` (khối Đã nạp), `ViTien.jsx`, `ThanhToan.jsx` (chỉ khi bật trả bằng số dư).
- `App.jsx` (đường + ghi kh_sdt_may), `duongDan.js`, `TaiKhoan.jsx` (dòng mới + `hien.tk.mk`), `duLieuKhach.js` (`tenNhoTrenMay`), `dinhDang.js` (5 mã),
  `canTuPos.js` (2 cửa + co_mat_khau; co_pin co:false moi:true), danh mục `taiKhoan.js` / `viTien.js` / `khungChung.js`, `giaoDien/mat_khau.css`, `main.jsx`.

**BÀI THỬ**
- Mới `cong_cu/thu_KHMK1.js`: 21 ca thuần (KHONG_TRINH_DUYET=1) + phần Chromium 360 · 390 · 430 — máy làm việc: 185 đạt · 0 hỏng. Gốc: thuần 3 đạt · 18 hỏng; trình duyệt 67 · 43.
- Bài cũ sửa có chủ đích (mỗi bài có ca thuần đỏ trên gốc — `bang_chung_do.txt`): thu_KHDOI1, KHLUU1, KHNHANH1, KHUI3b, KHUI3d (đăng nhập qua bước Tạo mật khẩu),
  KHXEM1, KHND3c (chữ / khoá bước 1 mới, màn Mật khẩu & mã PIN), KHTOPPING1 (bỏ so băm api.js, giữ "không lối fetch mới"), KHKHOP1 (trường mới chờ POS),
  KHNAP1 (POS giả trả co_pin: true). `npm test` có trình duyệt ở máy làm việc: các bài này 0 hỏng.
- Đột biến tay 18/18 bắt (bảng ở trên). `--day-du` (dựng app) xanh.

**ĐÃ RÀ K4** — mọi chỗ mở PinSheet (`ThanhToan.jsx`, `DoiQua.jsx`, `HoSo.jsx`) hưởng CAN_PIN_CU → hỏi PIN cũ và ghi co_pin; mọi chỗ gọi `PUT /pin` qua `datPin` (một chỗ);
mọi đăng nhập qua `khiXong` của App (một chỗ ghi kh_sdt_may); lối `fetch(` ở src/ vẫn 2 chỗ trong api.js.

**CHƯA KIỂM**
- iPhone / Android thật: Face ID / trình quản lý mật khẩu có lưu và tự điền đúng không (F5 — chủ quán thử tay); trình duyệt Zalo.
- POS thật: `co_pin` chưa có ở `GET /toi` (đã xin) — App đang chạy nhánh "chưa biết"; lời các mã lỗi v22 của POS thật.
- Token tạm hết hạn (401) đúng lúc đang ở bước Tạo mật khẩu → đi đường hết phiên chung (về Trang chủ, đăng nhập lại) — chưa có bài.
- Phần trình duyệt không chạy trên GitHub (KHONG_TRINH_DUYET=1).

**GIT** — nhánh viec/KH-MK-1, commit từng bước có mã việc; đã push. Kho máy này ban đầu nông → `git fetch -q --unshallow origin viec/KH-MK-1` để thu_KHND3e
đọc được lịch sử (chỉ tải lịch sử, không đổi tệp) — trước đó cổng đỏ A13 vì bài này.

## Thử tay (chủ quán, iPhone)
1. Đăng ký số mới bằng "Nhận mã qua Zalo" → nhập mã → Thông tin → "Tạo mật khẩu" → iPhone hỏi lưu mật khẩu → Lưu.
2. Tài khoản → Đăng xuất → Tài khoản: màn "Chào bạn" + số che → chạm ô mật khẩu → Face ID tự điền → Đăng nhập.
3. Ưu đãi → Ví → nạp 10.000đ → chuyển khoản → màn "Đã nạp" hiện bảng "Đặt mã PIN cho ví" (không đóng được) → đặt PIN.

## Bài học
- **KHOÁ (đã làm):** bài trình duyệt kiểm "Back của máy" phải vào màn TỪ TRONG App (pushState), không `t.goto` — goto rồi Back là tải lại trang, che lỗi giữ
  dữ liệu trong bộ nhớ (đột biến BV-ROI-MAN-GIU-PHIEN-TAM lần đầu sót). Bảng không đóng: bấm Back HAI lần (một mục đệm đã đủ che lần đầu). Đã sửa thu_KHMK1.
- **NGUYÊN TẮC (đề xuất KHUON_LOI, ngoài phạm vi):** bài cũ khoá BĂM cả tệp nguồn (thu_KHTOPPING1 băm api.js) làm đỏ mọi việc sau chạm tệp đó — kiểm điều cần giữ
  (số lối fetch), không băm cả tệp. Đề xuất mục mới: "Đã gây: KH-MK-1 · Dấu hiệu: createHash(docTho('src/…')) trong bài · Chặn: kiểm tính chất".
- **NGUYÊN TẮC (đề xuất):** `canTuPos.js` chưa có khuôn "trường mới đã xin POS, chưa vào hợp đồng" — thu_KHKHOP1 và thu_KHMUA1c đòi hai điều ngược nhau;
  đã thêm khuôn co:false + moi:true vào thu_KHKHOP1. Đề xuất ghi khuôn vào chú thích đầu canTuPos.js ở việc sau.
- **BỎ:** người gác chặn lệnh / tệp chạy có chữ bí mật (6 lần B-BIMAT-CHU) — làm đúng hướng dẫn (commit trước rồi chạy; đổi tên đột biến).
- **BỎ:** kho nông làm thu_KHND3e đỏ — một lần, đã unshallow.

## Cổng
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 6f02822^ HEAD viec/KH-MK-1` tại c27606d (cây sạch): ✓ CỔNG CHẠY ĐẠT (cảnh báo A16 thu_KHXEM1: trên gốc bài dừng sớm — khoá mới chưa có trong danh mục).

HEAD ĐÃ KIỂM: c27606d
