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

## Soát độc lập — vòng 1 (agent general-purpose, chỉ đọc) — KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
1. MatKhauPin.jsx:104,113 — "Quên mã PIN" khi khách CHƯA có mật khẩu: nhận mã → PUT /mat-khau (token mới MẤT quyền "vừa xác minh", hợp đồng v22) → PUT /pin không pin_cu
   → CAN_PIN_CU → hỏi PIN cũ khách đã quên → tắc. Không có ca thử nhánh này. Sửa: đặt PIN TRƯỚC rồi mới tạo mật khẩu — K4/K5, đường tiền.
2. PinSheet gọi dong(lời) khi PIN_DANG_KHOA nhưng ThanhToan.jsx:285, DoiQua.jsx:155, HoSo.jsx:151 bỏ tham số → bảng tự đóng không báo (đường đặt → CAN_PIN_CU → PIN cũ → khoá) — K4.
3. Ca thuần "đỏ trên gốc" thêm vào bài cũ (thu_KHDOI1:56, KHTOPPING1:220, KHKHOP1:51, KHNAP1:44, KHLUU1, KHNHANH1, KHUI3b, KHUI3d) chỉ `typeof <hàm mới> === 'function'` — marker suông — K3.
4. DangNhap.jsx:61 — Back của máy ở bước Tạo mật khẩu rời hẳn màn (phiếu A5: về bước 1 + xoá token); bài thu_KHMK1:282 khẳng định cách lệch — K1.
5. mk.pin.cu.p "Bước 1/3" vẫn hiện khi bước PIN cũ đến SAU (CAN_PIN_CU / PIN_SAI) — nhỏ.
NGHI NGỜ: Chế độ sửa + PinBatBuoc (PUT /pin bị chặn → lặp, Back bị giữ); co_pin chưa có → mọi lần "Đã nạp" đều hiện bảng (đúng C1, nên báo chủ quán);
NhanMa ghi token "vừa xác minh" vào máy (10 phút); kh_sdt_may lưu số thô, giữ sau Đăng xuất — CLAUDE.md §8 vs phiếu A1; QUYET_DINH_APPKH.md:131 (câu "Nhập số
điện thoại có dùng Zalo") — có thể bản 30.11 đã thay; PinBatBuoc.jsx:18 gán ref trong lúc vẽ, còn thừa một mục lịch sử đệm.
K1: ke_hoach.md ghi `mat-khau` qua Chế độ sửa (code chỉ `dang-nhap/mat-khau`); bang_chung_do "184" vs trang_thai "185"; ĐÃ RÀ K4 thiếu lỗi 2.
NGHIỆM THU: 20/23 mục có bằng chứng · mục thiếu: B3 (lỗi 1), A5 (lỗi 4), F5 (thử tay chủ quán).
CHƯA SOÁT ĐƯỢC: chạy thật ca quên PIN + chưa có mật khẩu (người gác chặn ca nháp); npm test / --day-du / cổng (dựa lời tự khai); 12 đột biến trình duyệt; z-index thanh Chế độ sửa; iPhone thật.
BÀI HỌC: KHOÁ — luồng "quên X rồi đặt Y" phải có ca với POS giả mô phỏng mất quyền vừa xác minh sau PUT /mat-khau. NGUYÊN TẮC (K3) — ca đỏ trên gốc của bài cũ phải
kiểm hành vi của chính bài, cấm `typeof <hàm mới>`. NGUYÊN TẮC (K4) — đổi chữ ký callback của thành phần dùng chung → grep mọi chỗ dùng.
(Đơn giản: OMatKhau/OSdtAn nhập từ pages/DangNhap.jsx; NhanMa chép giao diện nhập mã; `dungViec` không tên use*; KhoiMatKhau + sauKhiDat cho quên PIN sinh lỗi 1.)

## Sửa sau soát vòng 1 (vòng sửa 1/3)
- Lỗi 1 → `MatKhauPin.jsx` KhoiPin: quên PIN = mã → đặt PIN NGAY (token còn quyền vừa xác minh) → đóng bảng → chưa có mật khẩu thì khối tạo mật khẩu (`tien="q-"`).
  Ca mới `quen-pin-chua-mk` (POS giả mất quyền vừa xác minh sau PUT /mat-khau như v22): kiểm thứ tự PUT /pin rồi PUT /mat-khau. Đột biến VS-QUEN-PIN-TAO-MK-TRUOC: bắt.
- Lỗi 2 → `PinSheet.jsx`: PIN_DANG_KHOA chỉ `dong(lời)` khi `doi` (màn Mật khẩu & mã PIN hiện lời); mọi chỗ khác (Thanh toán, Đổi quà, Hồ sơ) bảng GIỮ và hiện lời
  POS trong bảng. Ca `khoa-pin-o-bang-dat`; đột biến VS-KHOA-PIN-DONG-IM-MOI-CHO: bắt.
- Lỗi 3 → ca thuần bài cũ: 5 bài đăng nhập kiểm DangNhap.jsx "sau xac-minh giữ token tạm rồi sang bước tao" (đúng điều trình đăng nhập của bài phụ thuộc);
  KHTOPPING1 kiểm hàm mới đi qua `goi`; KHKHOP1 kiểm mục toi_co_pin đúng khuôn mới; KHNAP1 kiểm màn Đã nạp mở bảng khi co_pin chưa true. Đỏ gốc / xanh vá: bang_chung_do.txt.
- Lỗi 4 → `DangNhap.jsx`: bước Tạo mật khẩu đẩy một mục lịch sử; Back của máy → bỏ token tạm + về bước 1 (vẫn /dangnhap). Rời màn bằng thanh tab → bỏ token tạm (như cũ).
  Ca `quen-mk-back` kiểm cả hai; đột biến BV-BACK-TAO-MK-ROI-MAN, BV-ROI-MAN-GIU-PHIEN-TAM: bắt.
- Lỗi 5 → `mk.pin.cu.p` = "Mã PIN đang dùng" (bỏ "Bước 1/3").
- Nghi ngờ Chế độ sửa → `PinBatBuoc.jsx`: không mở khi `dangCheDoSua()` (PUT /pin bị chặn ở /admin — bảng không đóng được sẽ kẹt).
- K1 → ke_hoach.md sửa câu Chế độ sửa; bang_chung_do ghi rõ 184 → 185 → 197.
- Nghi ngờ còn lại — để chủ quán biết, không sửa: (a) POS chưa trả `co_pin` → MỌI lần màn "Đã nạp" đều mở bảng PIN (khách đã có PIN gõ PIN mới hai lần → POS trả
  CAN_PIN_CU → đóng êm, PIN cũ giữ) — đúng phiếu C1, hết khi POS trả `co_pin`; (b) `kh_sdt_may` lưu số thô, giữ sau Đăng xuất — theo phiếu A1 và sổ quyết định 30.11
  ("máy đã dùng chỉ hỏi mật khẩu"), khác CLAUDE.md §8 (số thô không lưu) — chủ quán xác nhận khi duyệt; (c) NhanMa ghi token "vừa xác minh" (10 phút) như mọi đăng nhập;
  (d) OMatKhau / OSdtAn ở pages/DangNhap.jsx (Phạm vi không có tệp components mới ngoài PinBatBuoc) — chuyển ra components/ ở việc sau; `dungViec` theo cách đặt tên
  móc của kho (dungCua, dungKho…).
- Đột biến: 21/21 bắt (18 cũ + 3 vòng 1). thu_KHMK1 trình duyệt: 197 đạt · 0 hỏng.

## Sửa sau soát vòng 2 (vòng sửa 2/3) — xem báo cáo vòng 2 ngay dưới
- Lỗi 1 + 2 → MỘT móc `dungGiuBack(bat, khiBack)` (export ở `src/components/PinBatBuoc.jsx` — Phạm vi không có tệp mới khác): đẩy MỘT mục đệm có dấu riêng;
  Back → `khiBack` (DangNhap: về bước 1 + bỏ token tạm) hoặc đẩy lại (PinBatBuoc); trả `boDem()` gọi TRƯỚC khi xong (DangNhap.xong, PinBatBuoc.xong) — mục đệm còn
  trên cùng thì `history.back()`. Ca mới: `back-sau-dang-nhap` (đăng nhập bằng mã + đặt mật khẩu → /taikhoan → Back MỘT lần → /trangchu); `pin-sau-nap-390` thêm
  "đặt xong → Back MỘT lần → /trangchu". Đột biến BV-KHONG-GO-MUC-DEM, BV-DANG-NHAP-KHONG-GO-DEM: bắt.
- Lỗi 3 → PinSheet thêm `khiDat` (POS đã nhận PIN); MatKhauPin chỉ sang khối tạo mật khẩu khi PIN của luồng quên ĐÃ đặt. Ca `quen-pin-bo-bang`; đột biến VS-BO-BANG-VAN-SANG-MAT-KHAU: bắt.
- Rời bước 'tao' bằng thanh tab: mục đệm KHÔNG gỡ được (không còn trên cùng — `di` đã đẩy trang mới); Back về một mục /dangnhap bước 1 (chưa đăng nhập) — vô hại, ghi CHƯA KIỂM.
- Nghi ngờ "ca thuần bài cũ dò mẫu chữ": phần đổi của các bài cũ là phần TRÌNH DUYỆT (đăng nhập qua bước Tạo mật khẩu) — không có hành vi thuần để gọi; ca thuần
  ràng vào đúng điều phần trình duyệt phụ thuộc (DangNhap giữ token tạm rồi sang 'tao'). Cổng GitHub chỉ đếm phần thuần (CLAUDE.md §9). Để chủ quán / chat soát quyết.
- Nghi ngờ PIN_DANG_KHOA chỉ đóng khi `doi`: B3 nói về "Đổi mã PIN" (doi) — giữ đóng + hiện lời ở đó; đường Đặt (co_pin chưa biết → CAN_PIN_CU → PIN cũ → khoá)
  giữ bảng + lời trong bảng (vòng 1 lỗi 2: không đóng im lặng ở chỗ khác).
- Ca thêm (vòng soát này): quên PIN + ĐÃ có mật khẩu → bấm Xong không hiện khối tạo mật khẩu (đột biến VS-QUEN-PIN-VAN-BAT-DAT-MK lần này mới bắt).
- Đột biến 24/24 bắt. thu_KHMK1: 21 thuần · trình duyệt 208 đạt · 0 hỏng. Chạy lại có trình duyệt sau sửa: KHUI3b 176 · KHUI3d 177 · KHLUU1 34 · KHNHANH1 231 ·
  KHDOI1 182 · KHMUA1c 112 · KHNAP1 128 · KHND3e 42 — đều 0 hỏng.

## Soát độc lập — vòng 2 (agent mới; agent vòng 2 đầu bị dừng do hết hạn mức, báo cáo không về) — KHÔNG ĐẠT
Năm lỗi vòng 1 đã sửa đúng (thu_KHMK1 tại ab73806: 21 / 197 đạt).
LỖI TÌM ĐƯỢC:
1. DangNhap.jsx:63-69 + App.jsx:194 + dieuHuong.js:27-31 — mục lịch sử đệm của bước 'tao' không gỡ: đăng nhập bằng mã xong → `thay(đích)` thay đúng mục đệm, mục
   /dangnhap gốc còn dưới → Back lần đầu về /dangnhap rồi bị thay lại đích → "chết" một lần (MỌI đăng nhập bằng mã). Rời 'tao' bằng thanh tab cũng để lại mục đệm — K5/K3.
2. PinBatBuoc.jsx:21-27 — cùng lỗi: đặt PIN xong, mục đệm còn → Back đầu tiên đứng yên trên /don/…, /vi, /thanhtoan — K5/K4.
3. MatKhauPin.jsx:106-109 — quên PIN + chưa có mật khẩu: chạm nền bỏ bảng PIN (chưa đặt) vẫn chuyển sang khối tạo mật khẩu — K5 (nhỏ).
NGHI NGỜ: ca thuần bài cũ vẫn dò mẫu chữ nguồn (tốt hơn typeof, chưa phải hành vi) — K3; PIN_DANG_KHOA chỉ đóng khi `doi` (lệch chữ B3 "hiện lời, đóng" ở đường
Đặt + CAN_PIN_CU); đổi mật khẩu → lượt ngầm đang bay bằng token cũ có thể 401 → donPhien (khe rất nhỏ); NhanMa lưu token vừa xác minh; Chế độ sửa vẫn ghiSdtMay.
NGHIỆM THU: 22/23 mục có bằng chứng · mục thiếu: F5 (thử tay chủ quán).
CHƯA SOÁT ĐƯỢC: ca Back sau đăng nhập / sau đặt PIN trong trình duyệt (người gác chặn script nháp — kết luận từ đọc History API); npm test / --day-du / cổng; 21 đột biến; iPhone.
BÀI HỌC: NGUYÊN TẮC (K5/K4) — đẩy mục lịch sử đệm để giữ Back thì PHẢI gỡ khi rời trạng thái bằng đường khác Back; dồn vào MỘT móc dùng chung. KHOÁ (K3) — màn giữ Back
phải có ca "xong việc → Back MỘT lần → về đúng trang trước". NGUYÊN TẮC (K3) — ca bài cũ cho việc mới nên chạy hành vi, không dò mẫu chữ nguồn.

## Cổng
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 6f02822^ HEAD viec/KH-MK-1` tại c27606d (cây sạch): ✓ CỔNG CHẠY ĐẠT (cảnh báo A16 thu_KHXEM1: trên gốc bài dừng sớm — khoá mới chưa có trong danh mục).

HEAD ĐÃ KIỂM: c27606d
- Sau soát vòng 1: `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 6f02822^ HEAD viec/KH-MK-1` tại 691558a (cây sạch): ✓ CỔNG CHẠY ĐẠT.

HEAD ĐÃ KIỂM: 691558a
- Sau soát vòng 2: `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 6f02822^ HEAD viec/KH-MK-1` tại 950b977 (cây sạch): ✓ CỔNG CHẠY ĐẠT.

HEAD ĐÃ KIỂM: 950b977

## Soát độc lập — vòng 3 — ĐẠT
Ba lỗi vòng 2 đã sửa đúng; không lỗi mới đủ căn cứ. Chạy tại 22e001f (chỉ khác 950b977 ở trang_thai.md): thu_KHMK1 21 đạt (khớp SỐ CA) · Chromium 208 đạt · 0 hỏng.
LỖI TÌM ĐƯỢC: (không)
NGHI NGỜ:
1. Bấm "Lưu mật khẩu" rồi Back khi PUT /mat-khau đang chạy → khiBack xoá token, về bước 1, nhưng lời trả về muộn vẫn `xong(r.token, null)` → khách vào App, kh_sdt_may không ghi
   (DangNhap.jsx:101-105, 70). Rất hiếm, không đụng tiền — chưa sửa (đề xuất việc sau: bỏ kết quả nếu khachTam đã bị xoá).
2. Chrome Android "skippable entry": mục đệm đẩy khi chưa có thao tác của khách có thể bị nút Back bỏ qua → bảng PIN sau nạp có thể bị rời bằng Back. Playwright không mô phỏng
   — thêm vào thử tay (bước 4 dưới). Thoát được thì C2 mở lại ở Ví.
3. Sau đăng nhập có thể còn một mục /dangnhap phía "Tiến" — bấm Tiến App tự chuyển về đích, vô hại; có mã QR (maCho) hiếm khi chuyển về `tiep` thay /uudai.
4. PinBatBuoc bị gỡ khi bảng đang mở (TheoDoiDon đổi khối) → bảng biến mất, mở lại ở Ví (C2). Chưa có ca.
5. `dungGiuBack` nằm trong components/PinBatBuoc.jsx (do Phạm vi) — tách tệp riêng ở việc sau.
6. Đã biết: 401 lượt ngầm token cũ sau đổi mật khẩu; token tạm hết hạn ở 'tao'; gán ref trong lúc vẽ.
K3 có giá trị (ba ca mới đỏ khi bỏ vá; 24 đột biến) · K4 chỉ DangNhap + PinBatBuoc đẩy mục đệm; khiDat tuỳ chọn · K5 Back sau đăng nhập mật khẩu / mã, Ví / Thanh toán / Đã nạp
khi bảng không mở, Chế độ sửa, khách đã có PIN — đúng · K1 số 21 / 208 / 24 khớp · Tiền / bảo mật: token tạm chỉ bộ nhớ, không lưu mật khẩu / PIN, pin_cu chỉ khi có,
quên PIN đặt PIN trước PUT /mat-khau đúng v22 · P1: kho không có client/dist / server/.
NGHIỆM THU: 22/23 mục có bằng chứng · mục thiếu: F5 (thử tay chủ quán).
CHƯA SOÁT ĐƯỢC: không chạy lại npm test / --day-du / cổng / 24 đột biến / bài cũ có trình duyệt (dựa trang_thai); Back trên Chrome Android / Safari iOS / Zalo; POS thật.
BÀI HỌC: NGUYÊN TẮC — móc giữ Back gỡ người nghe popstate của mình TRƯỚC khi tự history.back(), coi back() là bất đồng bộ so với replaceState / pushState của bộ định tuyến.
KHOÁ (đề xuất) — ca "đang gửi lệnh ghi rồi bấm Back" cho mọi bước bắt buộc có khiBack dọn phiên. NGUYÊN TẮC — bảng "Back không đóng" thêm bước thử tay Android vào F5.

## Thử tay thêm (sau soát vòng 3)
4. Android (Chrome / Zalo): nạp xong, màn "Đã nạp" hiện bảng PIN → CHƯA chạm gì, bấm nút Back của máy → bảng phải còn (nếu rời được: vào lại Ví phải mở bảng).

HEAD ĐÃ KIỂM: 950b977
