# FACEID-1 (KH-FACEID-1) — trạng thái (App KH)
Chat Face ID làm trọn (Project `claude/KE_HOACH_FACEID_25122026.md`, chủ quán duyệt 25.12 17:20). Gốc: main 4c1f3c54. Hợp đồng POS v71 (nhánh viec/FACEID-1 kho POS). Chỉ gộp SAU khi POS đã gộp.

## Ảnh hưởng
- ĐỔI: màn Đăng nhập (chỉ khi máy đã bật + công tắc bật), Mật khẩu & mã PIN (thêm khối trên cùng), bảng mời sau đăng nhập mật khẩu, 4 câu lỗi, 2 công tắc + khoá `fd.*`, cầu nối thêm hàm 18 / 19.
- PHẢI GIỮ: công tắc TẮT hoặc máy không dùng được → màn y như trước (đầu-cuối 1a–1b, 5; ảnh `0_*`, `5_*`); đăng nhập mật khẩu / mã; số cầu nối vẫn 3; `public/cau_noi.json` không đổi.
- Khoá máy mới ngoài `luuMay.js` (sống qua Đăng xuất, không số điện thoại): `kh_passkey_may` `{id, ma, chu}` (chu = dấu vết khách, như luuMay), `kh_passkey_moi`. Đề nghị ghi vào CLAUDE.md §8 (máy không sửa file luật).

## Chỗ vá → đột biến tay (`node viec/FACEID-1/dot_bien_tay.js` — 31/31 BẮT, đối chứng xanh)
VS-TEN-MIEN · VS-KHONG-HOI-MAY · BV-QUEN-KHI-CHET · VS-QUEN-MOI-LOI · VS-TAT-GIA · VS-HUY-BAO-LOI · VS-KHACH-KHAC · BV-GIU-DAU-CU · VS-KHO-CHAN-HOI-MAI · VS-KHUNG-CU · VS-IOS15 · VS-MAC-DINH-BAT · BV-CONG-TAC · VS-NUT-MOI-MAY · BV-XOA-TK · BV-KHOA-DE-SAU · BV-VUA-GO-MK · BV-CS-SO · BV-CS-XOA-TK · BV-NHUONG-QUA · VS-DOC-QUA-MUON · BV-TRANG-MOI · BV-CHUA-MOI · BV-MAY-DA-BAT · BV-GHI-DA-MOI · BV-HET-NGAY · VS-LUON-SANG · VS-SANG-THEO-DAU · BV-LUU-TOKEN · VS-MAY-CHUNG · BV-BO-MK

## Đầu-cuối thật (kho POS `viec/FACEID-1/thu_dau_cuoi.js`)
39 đạt · 0 hỏng — POS thật cục bộ, App dựng thật, Chromium có máy xác thực ảo.

## Mục mới ở /admin
`hien.faceid`, `hien.faceid.moi` (mặc định TẮT), chữ `fd.*`, `loiQuay.PASSKEY_*` — tới được: Đi tới màn (Đăng nhập / Mật khẩu & mã PIN) → Chữ của màn này, hoặc Tìm chữ.

## Soát độc lập
- Vòng 1 — KHÔNG ĐẠT: bảng mời đè bảng Quà chào mừng và bảng đặt PIN; chưa có ca hành vi cho bảng mời / nút gạt; khách B xoá tài khoản làm mất dấu của A; mời giữa chừng; ảnh cũ. Đã sửa hết (nenMoi, G1–G10, quenMayCua).
- Vòng 2 — ĐẠT, 3 điểm nhẹ đã sửa: ô mật khẩu có số ẩn + nút Hiện; gạt lại khi ô đang mở = đóng, không gửi (G11); khoá "Để sau" lúc đang chờ (G12).

- Vòng 3 (phần thêm 25.12 21:18 – 21:20): chữ Chính sách nói đủ việc máy làm (mã nhận dạng khoá, tên + số điện thoại đi cùng khoá, dấu trên máy) — đã sửa.
- Sau vòng 2, chủ quán 25.12 21:18: "Không cần nhập mật khẩu lúc gạt" → bỏ ô mật khẩu; gạt là bật ngay (G8). Rủi ro chủ quán chấp nhận ghi ở `trang_thai.md` kho POS.

## Chính sách riêng tư (chủ quán 25.12 21:20: "1 có 2 có , sửa luôn tất cả các chỗ")
- Tệp mới `src/noiDung/coDinh/chinh_sach_v3.md` = v2 + Face ID ở mục 2.1, Điều 4, 7, 8.3, 9, dòng hiệu lực; v2 không đổi byte nào. `PHIEN_BAN_CHINH_SACH` 3 → khách đồng ý lại một lần (Điều 13: thêm loại dữ liệu).
- App iPhone mở cùng trang. Bài đổi theo: KHDIACHICS A0, KHHD64 J5, KHCS2BAT A1 / A3 (ghim số 2 → 3).

## CHƯA KIỂM
- iPhone / Android thật, trình duyệt trong Zalo; Safari khi máy đã có khoá (hộp thứ hai); bấm thử trực tiếp trong /admin. Bài có trình duyệt cũ: KHCT1 đỏ 5 ca giống hệt main (đỏ sẵn, bàn giao 25.12).

## Kiểm cuối (HEAD 78de1c82)
- `KHONG_TRINH_DUYET=1 npm test -- --day-du`: 191 đạt · 0 hỏng. Đột biến 31/31. Đầu-cuối với POS thật cục bộ 39 · 0.
- Có trình duyệt: KHIOSWEB2 337, KHDONGY2 98, KHMK1 210, KHTHONGBAO 85, KHND3c 82, KHHOSO1 78, KHSINH1 93, KHDKGD 115 — 0 hỏng. Lượt trước (a8567454): KHADMIN1 182, KHADMIN2 75, KHIOSWEB1 165, KHTONG1 58 — 0 hỏng.

## Báo cáo 7 mục
VIỆC:        FACEID-1 (KH-FACEID-1) — đăng nhập bằng Face ID / vân tay (App web, Android, cầu nối iPhone)
ĐÃ SỬA:      src/passkey.js, FaceId.jsx, DangNhap.jsx, MatKhauPin.jsx, App.jsx, api.js, iphone.js, nd/faceId.js, hợp đồng v71 + cầu nối mục 2d
BÀI THỬ:     thu_KHFACEID1 trên gốc 0 · 9 → 58 · 0; 31/31 đột biến BẮT; đầu-cuối với POS thật cục bộ 39/39
ĐÃ RÀ K4:    mọi đường đăng nhập / đăng xuất / hết phiên / bị khoá / xoá tài khoản; mọi bảng nổi cùng lúc. KHÔNG đổi khi công tắc tắt
CHƯA KIỂM:   như mục CHƯA KIỂM ở trên
GIT:         nhánh viec/FACEID-1
BÀI HỌC:     KHOÁ 1 (ca "A nhường B" phải dựng đủ điều kiện để B thật sự hiện) · NGUYÊN TẮC 1 (thêm bảng nổi → liệt kê mọi bảng có thể mở cùng lúc) · BỎ 0

HEAD ĐÃ KIỂM: 78de1c82
