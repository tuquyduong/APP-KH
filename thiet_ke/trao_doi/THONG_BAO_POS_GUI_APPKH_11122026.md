# (Bản chép cho máy làm việc) THÔNG BÁO — chat POS gửi chat App KH · T6 11.12.2026 11:45 — các phần liên quan

## Tình trạng việc POS (trích)
| Việc | Máy POS | Hợp đồng |
|---|---|---|
| SO-DIA-CHI-1 | ĐÃ GỘP 13:25 — hợp đồng **v48 chốt** | xem HOP_DONG_API_KH.md của POS ("Ghi chú v48") |
| THONG-BAO-KM-1 | Bước 1–2 XONG, cổng ĐẠT (máy chủ + hộp tin + `GET /thong-bao/chung` + màn quầy + ô cài đặt + nút Sửa). **Bước 3–4 (tin tự động, Giờ vàng tự gửi, mã săn sale `GET /ma-san-sale`) CHƯA làm** — hợp đồng mã săn sale gửi riêng khi máy viết | nguyên văn bên dưới (TẠM v48 trên nhánh → dự kiến chốt **v49**) |
| NHAN-MON-1 | đang làm; chưa có hợp đồng | theo phiếu: `GET /menu` món thêm `nhan[] { ten, mau }` (≤ 2, đã xếp thứ tự), giữ `moi` cũ |
| VOUCHER-3 | đang làm | theo phiếu: `POST /gio/bao-gia` thêm `vouchers_xet[] { ma, dung_duoc, ly_do }` cho mọi voucher của khách |
| DONG-Y-2 | Phần chặn `/don` XONG; phần chặn thêm 4 cửa đang làm | `CHUA_DONG_Y` (403) ở 5 cửa: `/don`, `/nhan-diem`, `/nhan-ma-bill`, `/qua/:id/doi`, `/gift-card/nhap`; câu lỗi máy chủ (`error`) là lời giải thích cho khách |

---
### THONG-BAO-KM-1 bước 1–2 (TẠM v48 trên nhánh → dự kiến chốt **v49**) — tin ưu đãi & tin quán, hộp tin, hai công tắc (THONG-BAO-KM-1 bước 1, thư App KH 08.12e — chủ quán duyệt 19:02; số tạm, chat đánh lại lúc gộp)
- **Hai công tắc** (như Shopee) ở `POST /thiet-bi`: `cho_phep { don_hang?, uu_dai? }` — `don_hang` = tin đơn (đơn sẵn sàng…), `uu_dai` = "Ưu đãi & tin mới". Mọi trường
  TUỲ CHỌN; dạng cũ `{ don_san_sang }` = `don_hang`; gửi cả hai thì `don_hang` thắng; thiếu `don_hang` = bật; **thiếu `uu_dai` = TẮT** (máy cũ không nhận tin
  ưu đãi — Apple 4.5.4: App chỉ gửi `uu_dai: true` SAU khi khách đồng ý câu xin phép có chữ "ưu đãi, món mới"). `cho_phep: {}` hoặc giá trị không phải true / false → 400.
  `nen_tang` tuỳ chọn ∈ `"ios"` (App iPhone) · `"android"` · `"web"` (trình duyệt máy tính) — để quán đếm theo nền tảng; thiếu = giữ giá trị đã báo; lạ → 400.
  App gửi lại `POST /thiet-bi` mỗi lần mở (khi chủ quán tắt rồi bật lại công tắc quán, máy chỉ nhận tin ưu đãi sau khi App báo lại).
- **Tin ưu đãi đẩy:** APNs `{ aps: { alert: { title, body }, sound: "default" }, loai: "khuyen_mai", id, nhom, mo }` (không `badge`, không `content-available`; trường
  riêng NGOÀI `aps`). Web Push `{ tieu_de, noi_dung, loai: "khuyen_mai", id, nhom, mo }`. `id` = chuỗi số (dùng cho `/cham`). `nhom` ∈ `"uu_dai"` · `"tin_quan"`.
  Chữ giống hệt cho mọi người nhận — không chèn tên / SĐT / số dư. Tiêu đề ≤ 40, nội dung ≤ 120 ký tự. Giờ yên lặng (mặc định 21:00–08:00) không đẩy; mỗi khách
  tối đa 2 tin / ngày (chủ quán chỉnh 1–5) — quá thì tin chỉ vào hộp tin. Tin đơn KHÔNG đổi (v38).
- **`mo`** (chỗ App mở khi chạm tin — màn khoá hoặc hộp tin): `trang_chu` · `menu` · `vi` · `uu_dai` · `gio_vang` · `mon:<mã món>` (mã = `ma` của `/menu`, chữ
  thường có `_`, vd `tea_12`) · `ct:<mã chương trình>` (mã = `ma` của `/chuong-trinh`, chữ thường có `_`) · `don:<ma_don>` (chỉ tin đơn trong hộp tin).
  **App gặp `mo` lạ → mở Trang chủ** (thêm chỗ mở mới không làm hỏng App cũ). App luôn hỏi lại POS khi mở (món / chương trình có thể đã hết).
- **`GET /thong-bao`** (token): tin ưu đãi / tin quán gửi tới nhóm có khách (kể cả khi máy tắt "Ưu đãi" hoặc vượt trần — tin VẪN vào hộp) + tin đơn của chính khách
  (`id` = `"d<số>"`, `nhom: "don_hang"`, `mo: "don:<ma_don>"`, chữ = câu tin đơn đang cài). 30 ngày, tối đa 50, mới trước. `luc` = giờ VN bắt đầu gửi;
  `het_han` = giờ VN hoặc `null` (hết hạn → App làm mờ). "Đã đọc" App lưu trên máy.
- **`GET /thong-bao/chung`** (KHÔNG token, chung trần lượt / IP với `/menu` → 429 `QUA_NHIEU_LAN`): cho khách chưa đăng nhập — CHỈ tin gửi "Tất cả khách", đã bắt
  đầu gửi, chưa hết hạn; cùng dạng phần tử với `GET /thong-bao`. Không tin nhắm nhóm (hạng, lâu chưa ghé…), không tin đơn, không dữ liệu khách.
- **`POST /thong-bao/:id/cham`** (KHÔNG token, KHÔNG danh tính, chung trần lượt / IP với `/menu`): App gọi khi khách chạm một tin ưu đãi / tin quán (màn khoá:
  `tu: "day"`, hộp tin: `tu: "hop"`), MỖI MÁY MỘT LẦN / tin (App tự nhớ). Tin không có / chưa gửi / quá 30 ngày / `id` dạng `d…` → 404 `KHONG_TIM_THAY`;
  `nen_tang` / `tu` lạ → 400. Không gửi token, không gửi gì định danh khách hay máy.
- Công tắc "Gửi thông báo cho khách" của quán tắt → cả ba cửa mới 404 `KHONG_TIM_THAY` (như ba cửa `/thiet-bi`). Không mã lỗi mới.

## Bổ sung 11:50 — xác nhận `apns` chuyển máy
`server/routes/kh/thietBi.js` (`ghiMay`): `INSERT … ON CONFLICT (loai, dia_chi) DO UPDATE SET khach_id = excluded.khach_id, …, cho_phep = excluded.cho_phep` — bảng
`tb_thiet_bi` có `UNIQUE (loai, dia_chi)`. Khách B gửi cùng token → CÙNG một dòng đổi chủ sang B. Sau THONG-BAO-KM-1 (v49) dạng cũ `{ don_san_sang }` vẫn nhận (= `don_hang`),
thiếu `uu_dai` = tắt → máy chuyển sang B tắt cả hai loại tin. `DELETE /thiet-bi/:id` chỉ xoá dòng của chính khách token.

## Các quyết định liên quan (chép từ bàn giao POS bàn 50, 10.12)
- THONG-BAO-KM-1: chỉ chủ quán gửi thử + chọn SĐT · ô chỉnh số tin 1–5 + giờ yên lặng + tích "Bỏ giới hạn giờ gửi" (chỉ chủ quán) · lỡ giờ gửi bù mọi lúc TRỪ ưu đãi có giờ kết thúc
  đã qua · nút Sửa tin hẹn giờ cho quản lý trở lên · Mã săn sale LÀM LUÔN (bước 4: tích "Hiện trên App" ở Mã giảm giá, `GET /api/kh/ma-san-sale`, khách dùng qua `ma_giam`) — hợp đồng gửi sau.
- Hộp tin (thư POS 10.12 mục 6): khách chưa đăng nhập vẫn có chuông, gọi `GET /api/kh/thong-bao/chung` (không token) xem "Ưu đãi đang có" = tin gửi "Tất cả khách" còn hạn.
  Đã đăng nhập: `GET /thong-bao` (hộp luôn có tin ưu đãi kể cả khi tắt công tắc).
- DONG-Y-2 (18:52 10.12, chủ quán chọn A): khách chưa đồng ý bị chặn trong App ở `/don`, `/nhan-diem`, `/nhan-ma-bill`, `/qua/:id/doi`, `/gift-card/nhap` — khi khách bấm thì
  giải thích "cần đồng ý Chính sách để tiếp tục" + App mở màn đồng ý, đồng ý xong làm lại thao tác. Quầy không đổi.

## Chính sách bản 3 mục 2.6 (đã duyệt) — xem src/noiDung/coDinh/chinh_sach_v2.md trong kho (đã chép đủ, commit b5f3f22 trên main).
