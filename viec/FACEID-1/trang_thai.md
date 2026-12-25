# FACEID-1 (KH-FACEID-1) — trạng thái (App KH)
Chat Face ID làm trọn (Project `claude/KE_HOACH_FACEID_25122026.md`, chủ quán duyệt 25.12 17:20). Gốc: main 4c1f3c54. Hợp đồng POS v71 (nhánh viec/FACEID-1 kho POS). Chỉ gộp SAU khi POS đã gộp.

## Ảnh hưởng
- ĐỔI: màn Đăng nhập (chỉ khi máy đã bật + công tắc bật), Mật khẩu & mã PIN (thêm khối trên cùng), bảng mời sau đăng nhập mật khẩu, 4 câu lỗi, 2 công tắc + khoá `fd.*`, cầu nối thêm hàm 18 / 19.
- PHẢI GIỮ: công tắc TẮT hoặc máy không dùng được → màn y như trước (đầu-cuối 1a–1b, 5; ảnh `0_*`, `5_*`); đăng nhập mật khẩu / mã; số cầu nối vẫn 3; `public/cau_noi.json` không đổi.
- Khoá máy mới ngoài `luuMay.js` (sống qua Đăng xuất, không số điện thoại): `kh_passkey_may` `{id, ma}`, `kh_passkey_moi`. Đề nghị ghi vào CLAUDE.md §8 (máy không sửa file luật).

## Chỗ vá → đột biến tay (`node viec/FACEID-1/dot_bien_tay.js` — 15/15 BẮT, đối chứng xanh)
VS-TEN-MIEN · VS-KHONG-HOI-MAY · BV-QUEN-KHI-CHET · VS-QUEN-MOI-LOI · VS-TAT-GIA · VS-HUY-BAO-LOI · VS-KHACH-KHAC · BV-GIU-DAU-CU · VS-KHO-CHAN-HOI-MAI · VS-KHUNG-CU · VS-IOS15 · VS-MAC-DINH-BAT · BV-CONG-TAC · VS-NUT-MOI-MAY · BV-XOA-TK

## Đầu-cuối thật (kho POS `viec/FACEID-1/thu_dau_cuoi.js`)
34 đạt · 0 hỏng — POS thật cục bộ, App dựng thật, Chromium có máy xác thực ảo.

## Mục mới ở /admin
`hien.faceid`, `hien.faceid.moi` (mặc định TẮT), chữ `fd.*`, `loiQuay.PASSKEY_*` — tới được: Đi tới màn (Đăng nhập / Mật khẩu & mã PIN) → Chữ của màn này, hoặc Tìm chữ.
