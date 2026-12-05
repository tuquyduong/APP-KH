# KH-VI-2 — kế hoạch

Đã đọc (code thật): `src/viTien.js:16-18` (NHAN — loại lạ → null), `src/pages/ViTien.jsx:110-159` (ô số dư = `toi.dl.khach.so_du_vi`),
`src/pages/ThanhToan.jsx:61,117-125,278-292` (`toi = dungTai(layToi)` gọi mới; khối thẻ / nạp / đơn đồ uống), `src/luuMay.js:14-86` (KHOA_DU_LIEU,
xoá khi Đăng xuất / khách khác; khuôn `docDungVi` / `ghiDungVi`), `src/bayGio.js` (`mocTuChuoi`, `bayGio()`, `coBayGio()`), `src/App.jsx:107-189,276-321`
(`daBiet` sau `doiKhach`; `moVi`), `src/noiDung/manNhom.js`, hợp đồng v32 "Ghi chú v32" (`thiet_ke/HOP_DONG_API_KH.md:98-113`).

## Phần 1 — hàm thuần (A1)
- A: tệp mới `src/quaChaoMung.js` (~25 dòng): `docQua(q)` → `{ soTien, hetHan } | null`; `conLai(q, bay)` → `{ soTien, ngay, gio, ngayTron } | null`;
  `quaBayGio(khach)` = `coBayGio() ? conLai(khach.qua_chao_mung, bayGio()) : null` (chưa có `bay_gio` của POS → null: KHÔNG đếm theo đồng hồ máy).
- B: nhét vào `src/viTien.js` — tệp đó không biết giờ; thêm import bayGio vào hàm thuần của ví. Chọn A (tách rõ, phiếu cho phép tệp mới).
- Quy tắc làm tròn: `con = het_han − bay_gio` (ms, cả hai đọc bằng `mocTuChuoi`, không `new Date`). `con ≤ 0` → null (đúng mốc là hết).
  `ngay = floor(con / 1 ngày)`, `gio = floor(phần dư / 1 giờ)` (làm tròn XUỐNG — không bao giờ hứa nhiều hơn); `ngayTron = ceil(con / 1 ngày)` cho bảng báo
  ("dùng trong 30 ngày" khi còn 29 ngày 23 giờ). Hỏng: không object, `so_tien` không nguyên / ≤ 0, `het_han` không đúng `YYYY-MM-DDTHH:mm:ss` → null.

## Phần 2 — Ví (A2, A6)
- `ViTien.jsx`: ô số dư giữ NGUYÊN `so_du_vi`. Dưới số: `.vt-cong-nhan` (lớp sẵn có, màu demo) "Trong đó Quà chào mừng {so} — còn {con}" khi
  `ndHien('hien.vi.quaChao')` và `quaBayGio(khach)` khác null (khách THẬT — bản tóm tắt trên máy không có trường này). Dòng nhắc `vt.qua.nhac` (lớp `.vt-luat`).
  Vẽ lại mỗi 60 giây + khi `khoGioHoatDong` đổi (đúng mốc → tự ẩn). KHÔNG đổi số dư khi hết hạn.
- `{con}`: `ngay > 0` → "{ngay} ngày {gio} giờ"; `gio > 0` → "{gio} giờ"; còn lại "dưới 1 giờ" (3 khoá chữ).
- Lịch sử: `NHAN` thêm `qua_chao_mung` → `vt.loai.qua_chao_mung` ("Quà chào mừng"), `qua_het_han` → `vt.loai.qua_het_han` ("Quà chào mừng hết hạn");
  `qua_het_han` âm → lớp `ra` sẵn có. Loại lạ khác → `ghi_chu` như cũ.
- Phương án B (đọc `qua_chao_mung` của `/vi` thay `/toi`): bỏ — số dư đang lấy từ `/toi`, cùng nguồn thì không lệch nhau.

## Phần 3 — Bảng báo lần đầu (A3)
- `src/components/BangQuaChao.jsx` (~30 dòng) dựng trên `BangNoi` (khuôn bảng nổi sẵn có), gắn ở `App.jsx` `{dangNhap && <BangQuaChao san={daBiet} … />}` —
  `daBiet` = `doiKhach` đã chạy ⇒ cờ của khách trước đã bị xoá trước khi đọc.
- Cờ `kh_qua_bao` = '1' trong `luuMay.js` (KHOA_DU_LIEU, không vãng lai) + `docQuaBao` / `ghiQuaBao` (khuôn `docDungVi`). Ghi cờ NGAY KHI bảng hiện
  (đúng "một lần" — tải lại khi bảng đang mở cũng không hiện lại). Kho chặn → không ghi được thì bảng có thể hiện lại lần mở sau (không vỡ).
- Hệ quả luật §8 (phiếu mục 5 chọn "cùng luật xoá"): hết phiên 401 → giữ cờ (đăng nhập lại không báo lại); bấm Đăng xuất → xoá cờ → đăng nhập lại
  cùng khách SẼ báo lại một lần nếu quà còn hạn. Ghi rõ ở trang_thai.
- Nút "Xem ví" (đang ở Ví thì chỉ đóng) / "Để sau"; ✕, nền, Esc của BangNoi = đóng. `hien.vi.quaBao` tắt → không bảng.

## Phần 4 — Thanh toán (A4)
- Một dòng `tt.qua.nhac` (lớp `.vt-luat`) trước bảng tiền khi giỏ có dòng thẻ / nạp (`laThe` / `laNap` sẵn có ở gio.js) VÀ khách có quà còn hạn
  (`quaBayGio(toi.dl.khach)`). Không đổi `cachTra`, `dungViCho`, báo giá. (Gift card / gói trả trước: App chưa có loại dòng — khi có thì thêm vào điều kiện.)
- B: hiện nhắc ở mọi đơn khi có quà — thừa chữ, bỏ.

## Phần 5 — /admin (A5)
- `src/noiDung/nd/viTien.js`: `vt.qua.dong`, `vt.qua.ngay`, `vt.qua.gio`, `vt.qua.duoi`, `vt.qua.nhac`, `hien.vi.quaChao`, `vt.loai.qua_chao_mung`,
  `vt.loai.qua_het_han` (nhóm "Ví của tôi"); `tt.qua.nhac` (nhóm "Thanh toán"); `vt.qua.bang.t`, `vt.qua.bang.p`, `vt.qua.bang.xem`, `vt.qua.bang.sau`,
  `hien.vi.quaBao` (nhóm mới "Bảng Quà chào mừng" → `manNhom.js` gắn vào `trangchu`, `uudai`, `vi`). Số tiền = mục khoá `vt.pos` sẵn có.
- `src/kiemKhop/canTuPos.js`: dòng `qua_chao_mung` (GET /toi, `khach.qua_chao_mung.so_tien/het_han`, moi, viec_pos VI-QUA-1).

## Phần 6 — bài thử
- `cong_cu/thu_KHVI2.js` MỚI: Phần 1 (luôn chạy) hàm thuần + đọc nguồn + danh mục; Phần 2 Chromium 390×844, POS giả v32.
- `cong_cu/thu_KHNAP1.js` SỬA: bài cũ lấy `qua_chao_mung` làm "loại lạ" — nay là loại đã biết. Đổi kỳ vọng (`nhanLoaiVi('qua_chao_mung')` = khoá chữ;
  B2 tên dòng "Quà chào mừng"), thêm một loại lạ thật (`loai_moi_x`) để giữ ca "loại lạ = ghi_chu". Bài sửa ĐỎ trên gốc ⇒ không cần miễn A11; ghi SỐ CA.
- Đột biến tay `viec/KH-VI-2/dot_bien_tay.js` (≥ 6, phiếu K2) + `dot_bien.py` có VS- / BV- (cổng A17/A18 — chỉ bắt buộc khi đổi server/ client/src/; kho này `src/`
  — vẫn khai cho chắc).

### Ca thử ↔ nghiệm thu
| Nghiệm thu | Ca |
|---|---|
| A1 | P1: docQua hợp lệ / thiếu trường / so_tien 0, âm, lẻ, chuỗi / het_han sai dạng (có "Z", dấu cách, rỗng) → null; conLai: 30 ngày → 30/0/30; 29n23g59p → 29/23/30; 3 giờ 30 phút → 0/3/1; 59 phút → 0/0/1; đúng mốc → null; quá → null; bay hỏng → null |
| A2 | Chromium "có quà": ô số dư = đúng `so_du_vi` (180.600đ, không cộng 20.000); dòng "Trong đó Quà chào mừng 20.000đ — còn 2 ngày 3 giờ" tính theo bay_gio POS ≠ đồng hồ máy; nhắc hiện; lịch sử: "Quà chào mừng" (+), "Quà chào mừng hết hạn" (−), loại lạ = ghi_chu |
| A2/A6 | "không quà" (null): không dòng, không nhắc; "quá hạn đúng mốc" (het_han = bay_gio): không dòng, số dư nguyên; "trường hỏng": không dòng; hiện_vi.quaChao tắt → không dòng |
| A2 | "sắp hết": còn 40 phút → "dưới 1 giờ"; đồng hồ trôi qua mốc (ctx.clock.runFor) → dòng tự ẩn, số dư KHÔNG đổi |
| A3 | Bảng hiện một lần; đóng; tải lại → không hiện; Xem ví → /uudai/vi; qua null → không bảng; khách B cùng máy (kh_chu khác) → bảng hiện; P1: kh_qua_bao trong KHOA_DU_LIEU (Đăng xuất / khác khách xoá; cùng khách giữ) |
| A4 | Chromium Thanh toán nạp + có quà → dòng nhắc; nạp không quà → không; đơn đồ uống có quà → không nhắc; nút / cách trả QR không đổi; P1 đọc nguồn: ThanhToan không đổi `cachTra` |
| A5 | P1: mọi khoá mới có trong DANH_MUC, `kiemDanhMuc` sạch, nhóm "Bảng Quà chào mừng" có trong NHOM_THEO_TRANG; Chromium: `data-nd` trên dòng quà, nhắc, bảng |
| A6 | Chromium: không có chữ "nợ" ở Ví / Thanh toán / bảng; không số khi qua null |

### Đường song song cần canh (K5 — luồng hợp lệ không bị chặn)
- Ví khi không quà: giống hệt cũ (bài thu_KHNAP1 B2 giữ nguyên ngoài tên dòng quà).
- Thanh toán: không đổi nút, cách trả, công tắc ví (bài thu_KHBAO1 / KHMUA*/ KHNAP1 / KHTHE2 chạy lại qua `npm test`).
- Bản tóm tắt trên máy (`tomTatLuu`) không mang `qua_chao_mung` → dòng không hiện từ bản cũ (đúng: chưa kiểm hạn).
- PinBatBuoc và BangQuaChao cùng mở ở Ví: bảng PIN mở khi `co_pin === false && so_du_vi > 0` — có thể chồng nhau với bảng quà (khách mới có quà, chưa PIN). Ghi Phát hiện, không sửa ngoài phạm vi; bảng quà chỉ ghi cờ khi hiện.

## Soát kế hoạch (agent phụ chỉ đọc) — đã nhận
- Ngoài phạm vi: không. Giữ `hien.vi.quaBao` (CLAUDE.md §11: khối mới phải có `hien.<khối>`) và dòng `canTuPos.js` (Phạm vi có, trang /kiemkhop đọc).
- Thêm vào bảng ca: K1 = bài `thu_KHVI2.js` (mọi ca trên) · K2 = `viec/KH-VI-2/dot_bien_tay.js` 6+ đột biến, mỗi cái đỏ, đối chứng xanh · K3 = `npm test`,
  `--day-du`, cổng `tinh` + `chay`, ảnh (LUU_ANH_DIR, 390 + 360 / 430) vào `so_anh/` · K4 = 2 thao tác thử tay ghi ở trang_thai. A5 "Đi tới màn / Tìm chữ":
  bài `thu_KHADMIN2` (chung) + ca A5 `NHOM_THEO_TRANG` của bài mới; `timChu` tìm toàn danh mục nên khoá trong DANH_MUC là tới được.
- A3 "đăng nhập lại cùng khách" ↔ phiếu mục 5 + K2 ("xoá cờ khi Đăng xuất"): hiểu là đăng nhập lại sau HẾT PHIÊN (401) → giữ cờ; bấm Đăng xuất → xoá
  (đúng luật §8 phiếu dặn). Không mâu thuẫn nên không dừng; ghi cách hiểu ở trang_thai để chat soát duyệt.
- Sửa theo: chú thích `src/viTien.js:17` (qua_chao_mung hết là "loại lạ"); giữ đúng dạng mảng `KHOA_DU_LIEU = [` (thu_KHBAO1:91); tệp mới không chữ Việt cứng (K10).

## Ngân sách
~150 dòng code + ~300 dòng thử (dưới mức 250 + 250 của phiếu… thử có thể nhỉnh vì POS giả).

## Bản 2 (chủ quán 05.12 — chỉ có quà thì không bắt đặt PIN)
- A (chọn, ~4 dòng code): hàm thuần `soDuKhongQua(khach)` trong `src/quaChaoMung.js` = `so_du_vi − (docQua(qua_chao_mung)?.soTien ‖ 0)` (dùng lại `docQua`: quà null / hỏng
  → 0 → hành vi cũ); `PinBatBuoc.jsx` nhánh KHÔNG `sauNap`: `coPin === false && soDuKhongQua(k) > 0`. Nhánh `sauNap` không đổi.
- B (bỏ): tách cả điều kiện mở bảng thành hàm thuần `canPinBatBuoc(sauNap, coPin, k)` để thử nhánh `sauNap` bằng hành vi — thêm hàm dùng một lần; nhánh `sauNap`
  đã có ca Chromium ở thu_KHMK1 C1 + ca đọc nguồn khớp NGUYÊN biểu thức.
- Ca (thu_KHVI2 P1): chỉ quà → 0 / không mở (Chromium Ví); quà + nạp → phần nạp / mở; quà null → mở như cũ (K5); quà hỏng / thiếu → = so_du_vi; so_du_vi thiếu → không
  mở; nguồn PinBatBuoc khớp nguyên biểu thức (nhánh sauNap giữ). Đường song song: Thanh toán bật trả bằng số dư dùng cùng `<PinBatBuoc />` (ThanhToan.jsx) — cùng điều
  kiện; thu_KHMK1 C1 / C2 / K5 (không quà) chạy lại qua `npm test`, không cần sửa (POS giả của bài đó không trả `qua_chao_mung`).
- Đột biến (dot_bien_tay.js): BV-PIN-BO-TRU-QUA · VS-PIN-TRU-QUA-SAU-NAP · VS-PIN-QUA-THIEU-BAT-PIN · VS-PIN-QUA-THIEU-KHONG-BAT · VS-PIN-QUA-KHONG-KIEM.
