# KH-HOSO-1 — kế hoạch (04.12.2026)

Phiếu KHÔNG chờ duyệt kế hoạch. Đã đọc: `src/pages/HoSo.jsx` (154 dòng), `src/noiDung/nd/taiKhoan.js` (nhóm `Hồ sơ`, dòng 146–176), `src/noiDung/manNhom.js` (`thongtin: ['Hồ sơ']` — đã gắn),
`src/kiemKhop/canTuPos.js` (dòng 51 `sua_toi`, 63 `ho_so_them`), `src/tomTatLuu.js` (danh sách trắng `ten, xung_ho, hang, so_du_vi` — email / giới tính KHÔNG vào máy),
`thiet_ke/HOP_DONG_API_KH.md` "Ghi chú v30" (dòng 72–80), bài mẫu `cong_cu/thu_KHSINH1.js` (khung esbuild + Playwright + POS giả), `thu_KHKHOP1.js` (kiểm canTuPos ↔ hợp đồng).

## Phần 1 — Hai ô Email + Giới tính (HoSo.jsx, taiKhoan.js)
- **A (chọn):** MỘT thẻ mới `ThongTinThem` ngay sau `<SuaTen>`, dùng `dungLuu` có sẵn; trạng thái ô giữ trong thẻ; chỉ gửi khoá ĐÃ SỬA (so với `ho.email` / `ho.gioi_tinh`).
  Công tắc `hien.hoso.thongTinThem` (`battat`, `macDinh: false`) chặn cả vẽ lẫn gửi (TẮT → không render → không có đường gửi). ~75 dòng HoSo.jsx + ~16 mục danh mục. Rủi ro thấp: thẻ riêng, không đụng thẻ khác.
- B: nhét hai ô vào thẻ `SuaTen` (một nút "Lưu tên" lưu cả ba). Ít dòng hơn ~15 nhưng làm đổi thân PUT của thẻ Tên khi công tắc TẮT → khó chứng minh A3. Bỏ.
- Email: input `type=email`, `maxLength=120`, chữ thường lúc so; hàm thuần `emailSoBo` (một `@`, có chữ hai bên, ≤ 120, không khoảng trắng) đặt ở HoSo.jsx (tệp ngoài Phạm vi như `dinhDang.js` không đụng được) và
  bài thử nạp bằng cách cắt nguồn → chạy được cả `KHONG_TRINH_DUYET=1`. Sai sơ bộ → nút Lưu vẫn mở, bấm thì CHỈ nhắc (`hs.em.sai`), chưa gửi (đúng phiếu A1: gợi ý, không chặn hẳn); POS vẫn quyết (nhận `EMAIL_SAI` thì hiện đúng câu đó dưới ô).
- Ô email rỗng khi `ho.email` đã có → Lưu hỏi lại ("Xoá email đã lưu?" Xoá / Giữ lại, như ô Ngày sinh) rồi gửi `email: null`.
- Giới tính: 4 chip Nữ · Nam · Khác · Không muốn nói (`nu` `nam` `khac` `khong_noi`) + nút "Bỏ chọn" → `gioi_tinh: null`. `GIOI_TINH_SAI` → câu dự phòng `hs.gt.loi`.
- Lỗi: POS không ghi trường nào → ô đang gõ GIỮ nguyên (state cục bộ không bị đè khi lỗi); chỉ khi thành công mới đồng bộ ô theo `khach` POS trả.
- Không `localStorage`: không dùng `luuMay`, không đổi `tomTatLuu.js` (danh sách trắng đã loại).

## Phần 2 — Câu ngày sinh mới (taiKhoan.js)
- Đổi `macDinh` của `hs.ns.goiY` thành nguyên văn mục 4 của phiếu; KHÔNG phụ thuộc công tắc. Hai bài cũ đang chép câu cũ phải đổi theo: `thu_KHSINH1.js` (ca A2, dòng 161) và
  `thu_KHND3c.js` (bảng `GOC_CHU`, dòng 85). Cả hai ĐỎ trên code gốc sau khi đổi (kiểm câu mới) → không rơi vào A11 (xanh trên gốc).
- CSS: dòng `small` dưới ô ngày sinh dài hơn nhiều → xem ảnh 360 / 390 / 430; chỉ thêm CSS khi tràn (`src/giaoDien/*.css` trong Phạm vi), mặc định không đụng.

## Phần 3 — Danh mục + /admin + kiểm khớp POS
- Mục mới trong nhóm `Hồ sơ` (đã gắn `manNhom.js` → `thongtin`): `hien.hoso.thongTinThem` + chữ ô (thẻ, nhãn, gợi ý, báo lỗi, 4 giới tính, nút, báo đã lưu, hỏi xoá email). Không nhóm mới → `manNhom.js` không đổi (bài `thu_KHADMIN2` canh).
- `canTuPos.js`: thêm `toi_v30` (`GET /toi`, `khach.email`, `khach.gioi_tinh`, `co: true`, `moi: true`, `viec_pos: 'HO-SO-2'`), `sua_toi` ghi chú v30; dòng `ho_so_them` chỉ còn "Nhiều địa chỉ" (email đã có cửa).
- K10: HoSo.jsx giữ 0 chữ cứng (mọi chữ qua `nd()` / `<Chu>`); tên hàm / hằng tiếng Việt không dấu.

## Ca thử ↔ nghiệm thu (`cong_cu/thu_KHHOSO1.js`; ■ = chạy cả khi `KHONG_TRINH_DUYET=1`)
| Mục | Ca |
|---|---|
| A1 | ■ `emailSoBo`: hợp lệ / sai (không @, hai @, trống hai bên, > 120, có cách); ■ nguồn có hỏi lại khi xoá; Chromium: email đã có + xoá ô + Lưu → hỏi → Xoá → PUT `{email:null}` |
| A2 | ■ nguồn dùng `dungLuu`; Chromium 360 / 390 / 430: không tràn ngang, đang lưu (nút tắt) · lỗi · đã lưu |
| A3 | Chromium TẮT: mọi thẻ Lưu → PUT không có `email`/`gioi_tinh`, không có chữ mới; BẬT: sửa email → PUT chỉ `{email}`; sửa giới tính → chỉ `{gioi_tinh}`; không sửa → nút Lưu tắt |
| A4 | ■ `macDinh` `hs.ns.goiY` = nguyên văn; ô ngày sinh hiện đúng câu mới (công tắc TẮT) |
| A5 | ■ `hien.hoso.thongTinThem` battat macDinh false; mọi mục mới `man:'Hồ sơ'`, có `data-nd` trong nguồn; `thu_KHADMIN2` vẫn xanh; `kiemDanhMuc` |
| A6 | ■ canTuPos có `khach.email` / `khach.gioi_tinh`; `thu_KHKHOP1` xanh (trường có trong `tra` của hợp đồng) |
| K1 | `EMAIL_SAI` giữ ô + câu dưới ô; bỏ chọn giới tính → `null`; `GIOI_TINH_SAI` dự phòng; một trường sai không làm mất ô kia |
| K2 | ■ `localStorage` / `kh_tom_tat` không chứa email / giới tính sau khi lưu (Chromium); ■ nguồn không `localStorage` ở HoSo |
Đột biến (`dot_bien_tay.js`, ≥ 5, mỗi cái ĐỎ, đối chứng XANH): công tắc mặc định BẬT · gửi `email` khi TẮT · luôn gửi cả hai khoá (không bỏ trường rỗng) · ô bị xoá khi lỗi · lưu vào `localStorage`; thêm: bỏ hỏi lại khi xoá email.

## Đường song song / luồng hợp lệ (K5)
- Khách chưa từng có email, chỉ chọn giới tính → PUT `{gioi_tinh}` (không gửi `email: ''`). Khách có email, chỉ đổi giới tính → không gửi `email`. Email viết hoa → coi như không đổi.
- `NGAY_SINH_DA_CO` / thẻ khác vẫn chạy y cũ (không đổi). KH-SUA-2 sửa dòng PIN ở nhánh khác: không đụng khối PIN.
- Các thẻ khác khi TẮT: ảnh 390×844 Hồ sơ giống hệt (chỉ câu ngày sinh dài hơn).

## Ngân sách
HoSo.jsx ~+75, taiKhoan.js ~+18, canTuPos.js ~+3, thử ~220. Trong 180 + 220.

## Bổ sung sau soát kế hoạch (agent phụ đọc soát, 04.12)
- `thu_KHND3c.js` còn hai phép kiểm nữa đỏ khi đổi câu ngày sinh / thêm công tắc: A1 (`chu_goc.json` ngoài Phạm vi giữ câu cũ → thêm ngoại lệ `BO_SINH2` ở bài thử) và D1 (`KHONG_GAN['hien.hoso.thongTinThem']`; chip giới tính khai bằng `{ ma, khoa }` để có dấu hiệu gắn). Cả hai sửa trong `thu_KHND3c.js` (đúng Phạm vi).
- `thu_KHSINH1.js:65` cấm chữ `localStorage` trong nguồn thô của HoSo.jsx kể cả chú thích → chú thích mới không dùng chữ đó.
- Thêm ca: công tắc TẮT mà POS đã trả `email` / `gioi_tinh` (phiếu mục 3) — không vỡ, không hiện, không gửi.
- K3 `--day-du`, cổng `tinh` + `chay`, `HEAD ĐÃ KIỂM`: làm ở bước 6 / 11. K4 thử tay: để chủ quán (sau khi công tắc bật cùng Chính sách bản 3, tối T7 12.12). A5 ở /admin dựa thêm vào `thu_KHADMIN1` / `thu_KHADMIN2` (tổng quát) + ca tĩnh `manNhom`.
