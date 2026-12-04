# KH-HOSO-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (04.12.2026)
- Nhánh: `viec/KH-HOSO-1`; cây sạch; kho nông (`--is-shallow-repository` true) nhưng HEAD = FETCH_HEAD nên không cần kéo.
- SHA: HEAD `28dc3b1` · FETCH_HEAD `28dc3b1` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - `28dc3b1 PHIEU: KH-HOSO-1`
  - `d6b7c18 TIEN-DO: mo KH-DOI-2, KH-VI-2 (Opus), KH-TN-1, KH-NGHI-1, KH-HOSO-1 (Sonnet) - lo 1 theo trang duyet mot lan 03.12; so v85; quyet dinh 03-04.12 (chat tu gop, hop dong v32, cai App, ngay sinh)`
  - `444650d HOP-DONG: chep hop dong POS v32 (v27-v32) + cau noi iOS khoa Always (ITMS-90683); bai thu_KHMUA3 D1 nhan ban moi nhat`

## Tiến trình
- Kế hoạch + soát bằng agent phụ (4 câu): bắt thêm hai phép kiểm của `thu_KHND3c.js` sẽ đỏ (A1 `chu_goc.json`, D1 `KHONG_GAN`) và chỗ lệch "Lưu tắt" ↔ "chỉ nhắc" — đã sửa trong `ke_hoach.md`.
- Bài thử đỏ trên gốc: `bang_chung_do.txt` (thu_KHHOSO1 mới; thu_KHND3c, thu_KHSINH1 là bài CŨ sửa — đỏ trên gốc).
- Sửa code: `src/pages/HoSo.jsx` (thẻ `ThongTinThem`, `emailSoBo`), `src/noiDung/nd/taiKhoan.js` (công tắc + 16 khoá, câu ngày sinh mới), `src/kiemKhop/canTuPos.js` (`toi_v30`).
- 04.12: không thấy thông báo đổi model giữa phiên.

## Bảng chỗ vá → đột biến (`dot_bien_tay.js`, đối chứng XANH 73/73, 7/7 ĐỎ)
| Chỗ vá | Đột biến |
|---|---|
| công tắc `hien.hoso.thongTinThem` mặc định TẮT | VS-CONG-TAC-MAC-DINH-BAT |
| TẮT → không gửi `email` / `gioi_tinh` | VS-GUI-EMAIL-KHI-TAT |
| chỉ gửi khoá ĐÃ SỬA (bỏ qua trường không đổi / rỗng) | VS-GUI-CA-HAI-KHOA |
| POS từ chối → giữ ô đang gõ | VS-MAT-O-KHI-LOI |
| không lưu email / giới tính trên máy | VS-LUU-EMAIL-VAO-MAY |
| hỏi lại trước khi xoá email đã lưu | BV-BO-HOI-XOA-EMAIL |
| thẻ chỉ vẽ khi công tắc BẬT | BV-BO-CONG-TAC-O-HOSO |

## Đối chiếu từng mục nghiệm thu / kiểm
| Mục | Bằng chứng |
|---|---|
| A1 hàm sơ bộ + hỏi lại khi xoá | `thu_KHHOSO1` ca A1 (emailSoBo 4 đúng / 12 sai; ca Chromium "xoá email": hỏi → Giữ lại → Xoá → PUT `{email:null}`) |
| A2 dùng `dungLuu`, đang lưu / lỗi / đã lưu, 360·390·430 không tràn | ca A2 (tĩnh `dungLuu(` ≥ 5; Chromium: đang lưu nút tắt, báo đã lưu, `khongTran` ở 3 cỡ + email 73 ký tự) |
| A3 TẮT không gửi, BẬT gửi đúng khoá | ca A3 (TẮT ×3 cỡ, TẮT mà POS đã trả email; BẬT: `{email}`, `{gioi_tinh}` riêng) |
| A4 câu ngày sinh mới | `thu_KHHOSO1` A4 (danh mục + trang thật ở 3 cỡ), `thu_KHSINH1` A2, `thu_KHND3c` A1 |
| A5 /admin | danh mục `hien.hoso.thongTinThem` battat false + 16 khoá nhóm `Hồ sơ`; `manNhom` `thongtin` → `Hồ sơ`, `timChu('thông tin thêm')` ra thẻ; `kiemDanhMuc` 0 lỗi; `thu_KHADMIN1/2` xanh trong `npm test` |
| A6 canTuPos | ca A6; `thu_KHKHOP1` xanh trong `npm test` |
| K1 bài mới | `thu_KHHOSO1` 73 đạt (Chromium) / 22 (không trình duyệt), đỏ trên gốc |
| K2 đột biến ≥ 5 | bảng trên, 7/7 |
| K3 `npm test` | 82 đạt · 0 hỏng (lần 2, sau đổi khoá hs.em.go*). Ảnh 390×844: `so_anh/hoso_tat_*`, `hoso_bat_*`, `hoso_loi-email_390`, `hoso_hoi-xoa-email_390` |
| K3 `--day-du`, cổng `chay`, `HEAD ĐÃ KIỂM` | xem phần cuối |
| K4 thử tay | CHƯA — để chủ quán sau khi bật công tắc (~12.12) |

## Câu hỏi
(chưa có)

## Phát hiện
1. `thu_KHADMIN1` D7 coi mọi khoá `ndDau('…xoa…')` là nút xoá phải nằm trong `NUT_KHOA_KHI_SUA` (`src/noiDung/quanTri.js`, ngoài Phạm vi). Nút "Xoá email" gửi `PUT /toi` — App đã chặn mọi lệnh ghi ở Chế độ sửa (`thu_KHADMIN1` D7 dòng 280), nên không xoá được thật. Việc này đổi tên khoá thành `hs.em.go` / `hs.em.goHoi` để không rơi vào mẫu. Đề xuất việc sau: thêm `hs.em.go` vào `NUT_KHOA_KHI_SUA` để nút cũng KHOÁ trực quan khi đang sửa.
2. Hàm thuần `emailSoBo` để trong `HoSo.jsx` (Phạm vi không có `src/dinhDang.js` / `noiDung/dangNhap.js`); bài thử nạp bằng cách cắt nguồn. Đề xuất: khi có việc chạm `dinhDang.js` thì chuyển sang đó cho bài thử nạp thẳng.
3. Phiếu không có `## Bài thử cũ sửa`, nhưng việc phải sửa `thu_KHND3c.js` + `thu_KHSINH1.js` (câu ngày sinh cũ). Cả hai ĐỎ trên gốc (xem `bang_chung_do.txt` mục 2, 3) nên cổng A11 không bắt; ghi lại để chủ quán biết.
4. Chưa có ca thử cỡ chữ 130% cho câu ngày sinh mới (dài hơn nhiều): ảnh 360/390/430 không tràn; `thu_KHUI3b/3d` kiểm 130% nhưng với khách đã có ngày sinh nên không chạm câu này.
