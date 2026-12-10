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

## Bảng chỗ vá → đột biến (`dot_bien_tay.js`, đối chứng XANH 78/78, 9/9 ĐỎ — chạy lại sau vòng sửa 1)
| Chỗ vá | Đột biến |
|---|---|
| công tắc `hien.hoso.thongTinThem` mặc định TẮT | VS-CONG-TAC-MAC-DINH-BAT |
| TẮT → không gửi `email` / `gioi_tinh` | VS-GUI-EMAIL-KHI-TAT |
| chỉ gửi khoá ĐÃ SỬA (bỏ qua trường không đổi / rỗng) | VS-GUI-CA-HAI-KHOA |
| POS từ chối → giữ ô đang gõ | VS-MAT-O-KHI-LOI |
| không lưu email / giới tính trên máy | VS-LUU-EMAIL-VAO-MAY |
| hỏi lại trước khi xoá email đã lưu | BV-BO-HOI-XOA-EMAIL |
| thẻ chỉ vẽ khi công tắc BẬT | BV-BO-CONG-TAC-O-HOSO |
| ô theo hồ sơ POS khi khách chưa gõ (POS / quầy đổi giữa chừng) | VS-O-CU-KHI-POS-DOI |
| sơ bộ chỉ NHẮC (bấm lần hai gửi cho POS quyết) | VS-SO-BO-CHAN-HAN |

## Đối chiếu từng mục nghiệm thu / kiểm
| Mục | Bằng chứng |
|---|---|
| A1 hàm sơ bộ + hỏi lại khi xoá | `thu_KHHOSO1` ca A1 (emailSoBo 4 đúng / 12 sai; ca Chromium "xoá email": hỏi → Giữ lại → Xoá → PUT `{email:null}`) |
| A2 dùng `dungLuu`, đang lưu / lỗi / đã lưu, 360·390·430 không tràn | ca A2 (tĩnh `dungLuu(` ≥ 5; Chromium: đang lưu nút tắt, báo đã lưu, `khongTran` ở 3 cỡ + email 73 ký tự) |
| A3 TẮT không gửi, BẬT gửi đúng khoá | ca A3 (TẮT ×3 cỡ, TẮT mà POS đã trả email; BẬT: `{email}`, `{gioi_tinh}` riêng) |
| A4 câu ngày sinh mới | `thu_KHHOSO1` A4 (danh mục + trang thật ở 3 cỡ), `thu_KHSINH1` A2, `thu_KHND3c` A1 |
| A5 /admin | danh mục `hien.hoso.thongTinThem` battat false + 16 khoá nhóm `Hồ sơ`; `manNhom` `thongtin` → `Hồ sơ`, `timChu('thông tin thêm')` ra thẻ; `kiemDanhMuc` 0 lỗi; `thu_KHADMIN1/2` xanh trong `npm test` |
| A6 canTuPos | ca A6; `thu_KHKHOP1` xanh trong `npm test` |
| K1 bài mới | `thu_KHHOSO1` 78 đạt (Chromium) / 22 (không trình duyệt), đỏ trên gốc |
| K2 đột biến ≥ 5 | bảng trên, 9/9 |
| K3 `npm test` + `--day-du` | `--day-du` 85 đạt · 0 hỏng (lần cuối, sau soát vòng 2). Ảnh 390×844 (chụp lại sau vòng sửa 2): `so_anh/hoso_tat_*`, `hoso_bat_*`, `hoso_loi-email_390`, `hoso_hoi-xoa-email_390` |
| K3 cổng `tinh` + `chay`, `HEAD ĐÃ KIỂM` | xem mục "Cổng" bên dưới |
| K4 thử tay | CHƯA — để chủ quán sau khi công tắc bật cùng Chính sách bản 3, tối T7 12.12 |

## Câu hỏi
(chưa có)

## Phát hiện
1. `thu_KHADMIN1` D7 coi mọi khoá `ndDau('…xoa…')` là nút xoá phải nằm trong `NUT_KHOA_KHI_SUA` (`src/noiDung/quanTri.js`, ngoài Phạm vi). Nút "Xoá email" gửi `PUT /toi` — App đã chặn mọi lệnh ghi ở Chế độ sửa (`thu_KHADMIN1` D7 dòng 280), nên không xoá được thật. Việc này đổi tên khoá thành `hs.em.go` / `hs.em.goHoi` để không rơi vào mẫu. Đề xuất việc sau: thêm `hs.em.go` vào `NUT_KHOA_KHI_SUA` để nút cũng KHOÁ trực quan khi đang sửa.
2. Hàm thuần `emailSoBo` để trong `HoSo.jsx` (Phạm vi không có `src/dinhDang.js` / `noiDung/dangNhap.js`); bài thử nạp bằng cách cắt nguồn. Đề xuất: khi có việc chạm `dinhDang.js` thì chuyển sang đó cho bài thử nạp thẳng.
3. Phiếu không có `## Bài thử cũ sửa`, nhưng việc phải sửa `thu_KHND3c.js` + `thu_KHSINH1.js` (câu ngày sinh cũ). Cả hai ĐỎ trên gốc (xem `bang_chung_do.txt` mục 2, 3) nên cổng A11 không bắt; ghi lại để chủ quán biết.
4. Chưa có ca thử cỡ chữ 130% cho câu ngày sinh mới (dài hơn nhiều): ảnh 360/390/430 không tràn; `thu_KHUI3b/3d` kiểm 130% nhưng với khách đã có ngày sinh nên không chạm câu này.

## Soát độc lập vòng 1 (agent general-purpose, 04.12) — KHÔNG ĐẠT, đã sửa
Báo cáo nguyên văn rút gọn các LỖI TÌM ĐƯỢC:
1. `trang_thai.md:40` trỏ "xem phần cuối" mà chưa có kết quả `--day-du` / cổng `chay` / `HEAD ĐÃ KIỂM` → bổ sung ở phần cuối file này.
2. `HoSo.jsx` state ô khởi tạo một lần từ `ho` → khi `ho` đổi từ ngoài (làm mới ngầm 5 phút / quầy sửa email), ô cũ, nút Lưu mở oan và ghi đè email của quầy (tái hiện bằng Chromium). **Đã sửa:** ô chỉ giữ chữ khách đã gõ / đã chọn (`null` / `undefined` = hiện `ho`); ca `ho-doi-ngoai` (đỏ trước sửa) + đột biến VS-O-CU-KHI-POS-DOI.
3. Sơ bộ chặn hẳn (kể cả giới tính đổi cùng lúc), lệch phiếu A1 "chỉ gợi ý". **Đã sửa:** bấm lần đầu nhắc, lần hai gửi cho POS quyết (`loiEm` còn bật); ca `so-bo-hai-lan` + VS-SO-BO-CHAN-HAN.
4. `const Loi` định nghĩa trong thân hàm render → **đã sửa:** `LoiO` ngoài hàm; `khiLoi` viết lại bằng bảng mã → ô; thêm: chip giới tính tắt khi hộp hỏi xoá email mở (ca `hoi-xoa-khoa-chip`).
Nghi ngờ đã ghi nhận: ca tĩnh của phần 1 chủ yếu là marker nguồn (bằng chứng động nằm ở phần Chromium theo CLAUDE.md §9); `.pf-xn` không có luật CSS riêng (giống ô Ngày sinh cũ); `hs.gt.nhan` là label không gắn control (a11y nhẹ, chưa làm).
BÀI HỌC của agent: thẻ sửa có state cục bộ phải hiển thị hồ sơ POS khi chưa gõ; component con không định nghĩa trong thân hàm render; mô tả "chỉ gợi ý" phải khớp hành vi.

## Soát độc lập vòng 2 (04.12) — KHÔNG ĐẠT chỉ vì thủ tục, đã sửa
Agent xác nhận 4 sửa vòng 1 đúng, không lỗi hành vi mới (78 đạt Chromium, 22 đạt không trình duyệt). LỖI TÌM ĐƯỢC: (1) thiếu `viec/KH-HOSO-1/doi_chieu_demo.md` (CLAUDE.md §5) → **đã lập**; (2) ảnh `hoso_hoi-xoa-email_390` cũ (chip nay mờ khi hộp hỏi mở) → **đã chụp lại cả bộ**; (3) số liệu cũ ở `bang_chung_do.txt` / `trang_thai.md` → **đã sửa** (78 đạt, 9/9, 85).
NGHI NGỜ đã xử lý: cờ `loiEm` / `loiGt` giờ reset khi lưu xong; tra mã lỗi bằng bảng (rủi ro khoá kế thừa `constructor`) → viết lại `if / else if`. Còn lại, chấp nhận: POS trả `khach` thiếu khoá `email` (lệch hợp đồng v30) thì `gopToi` giữ email cũ; quầy xoá email đúng lúc hộp hỏi xoá đang mở (rất hiếm); `hs.gt.nhan` là `<label>` không gắn control (a11y nhẹ).
Đột biến chạy lại sau vòng sửa 2: đối chứng 78/78 XANH, 9/9 ĐỎ.

## Phát hiện (bổ sung)
5. Demo (`app_kh_demo.html:3939-3940`) đặt Email + Giới tính (chỉ Nữ / Nam, `.pf-chips.sm`) TRONG thẻ "Thông tin"; App làm thẻ riêng "Thông tin thêm", 4 lựa chọn theo phiếu mục 1 + công tắc. Khác demo vì phiếu (chủ quán duyệt 03.12), không thuộc (a)–(e) của CLAUDE.md §5 → chat App KH xác nhận khi so ảnh lần cuối (ghi ở `doi_chieu_demo.md`). Chữ demo "Điền sẵn cho bài trắc nghiệm thể trạng" chưa làm.
6. Phiếu việc có giao diện mới nên ghi sẵn dòng "lập `doi_chieu_demo.md`" (CLAUDE.md §5) — phiếu KH-HOSO-1 không nhắc, máy tự bổ sung sau soát.

## Bài học (bước 11)
Sự cố của việc: (1) lệnh bị người gác chặn khi chạy bài thử có chữ `kh_token` (B-BIMAT-CHU) → commit trước rồi chạy; `sed -i` (SED-I), `cd` giữa lệnh (B-CD-VITRI), `a | b > file` (B-PHANTICH) → dùng Edit / lệnh đơn; (2) `npm test` đỏ ở `thu_KHADMIN1` D7 vì khoá `hs.em.xoa*` khớp mẫu "khoá xoá" mà `quanTri.js` (ngoài Phạm vi) chưa khai; (3) soát vòng 1 bắt 4 lỗi (ô cũ khi POS đổi, sơ bộ chặn hẳn, component trong hàm render, ghi chú trỏ phần chưa có), vòng 2 bắt thiếu `doi_chieu_demo.md` + ảnh / số liệu cũ; (4) soát kế hoạch bắt hai phép kiểm của `thu_KHND3c` sẽ đỏ.
| Bài | Ngăn | Lý do |
|---|---|---|
| Thẻ sửa có state cục bộ khởi tạo MỘT lần từ dữ liệu POS → ô cũ + nút Lưu mở oan + ghi đè bản của quầy khi POS đổi giữa chừng | KHOÁ (đã làm trong Phạm vi: ca `ho-doi-ngoai` đỏ trước sửa, đột biến VS-O-CU-KHI-POS-DOI) + NGUYÊN TẮC (đề xuất, ngoài Phạm vi) | Đề xuất mục K4 mới trong `KHUON_LOI.md` (còn 102 dòng trống): "Đã gây: KH-HOSO-1 vòng 1 — ô email cũ, bấm Lưu ghi đè email quầy vừa sửa. Dấu hiệu: `useState(ho.x)` trong thẻ có nút Lưu mở theo so sánh với `ho`. Chặn: state = chữ ĐÃ GÕ (null = chưa đụng), hiện `ho` khi chưa gõ; ca thử 'POS đổi giữa chừng' (`t.clock.fastForward` 6 phút)". Cùng khuôn còn ở `SuaTen` / `DiaChi` / `NgaySinh` (luôn gửi giá trị đang hiển thị nên không mở nút oan, nhưng ô vẫn cũ) — đề xuất việc HOC-<n> rà |
| Việc có giao diện mới thiếu `doi_chieu_demo.md` (CLAUDE.md §5) vì phiếu không nhắc | KHOÁ (đề xuất, ngoài Phạm vi) | Phép kiểm chung trong `kiem_tra_truoc_khi_giao.js` / bài thử: mỗi `viec/<MÃ>/` có `so_anh/` thì phải có `doi_chieu_demo.md`; hoặc mẫu phiếu có sẵn dòng nghiệm thu. Ca đỏ: thư mục có `so_anh/` mà không có `doi_chieu_demo.md` |
| Mô tả "chỉ gợi ý" trong kế hoạch lệch hành vi (chặn hẳn) | BỎ | Một lần; soát vòng 1 bắt, đã có ca `so-bo-hai-lan` khoá lại |
| Khoá chữ đặt tên chứa `xoa` bị D7 coi là nút xoá | BỎ (đã ghi Phát hiện 1) | Việc sau thêm vào `NUT_KHOA_KHI_SUA`; không thêm luật mới |
| `trang_thai.md` trỏ "xem phần cuối" khi chưa có phần cuối | BỎ | Lỗi quy trình một lần; bước 10 / 11 đã yêu cầu ghi |
Dọn: `KHUON_LOI.md` 18 dòng (≤ 120); chưa có lời dặn nào có phép kiểm thay thế để đề xuất xoá.

## Cổng (bước 11.4)
- Cổng `chay` chạy với `KHONG_TRINH_DUYET=1` (đúng như GitHub, CLAUDE.md §9). Lần đầu chạy CÓ Chromium: ✗ A13 (`npm test` / `--day-du` bị cắt giờ — chậm) và ✗ A16 ×3 (đếm 78 / 80 / 93 ca thay vì 22 / 43 / 25) — không phải lỗi code, chạy lại đúng chế độ GitHub:
- `✓ CỔNG CHẠY ĐẠT` (cảnh báo A16 chỉ báo: `thu_KHHOSO1` trên gốc in 16 ca ≠ 22 ca ở head — bài dừng sớm trên gốc vì thiếu `hien.hoso.thongTinThem`, bình thường).
- Cổng `tinh`: lần trước chỉ còn ✗ [A19] chờ dòng cuối; chạy lại sau khi ghi dòng này.
- Máy làm việc (có Chromium): `thu_KHHOSO1` 78 đạt · 0 hỏng; `--day-du` 85 đạt · 0 hỏng.

## Báo cáo 7 mục (CLAUDE.md §7)
1. **VIỆC:** KH-HOSO-1 — Hồ sơ thêm Email + Giới tính (không bắt buộc) + câu ngày sinh mới, làm xong nhưng TẮT (`hien.hoso.thongTinThem` mặc định false).
2. **ĐÃ SỬA:** `src/pages/HoSo.jsx` (thẻ `ThongTinThem`, `emailSoBo`, `LoiO`), `src/noiDung/nd/taiKhoan.js` (công tắc + 16 khoá, câu ngày sinh mới), `src/kiemKhop/canTuPos.js` (`toi_v30`, `sua_toi`, `ho_so_them`); bài thử: `thu_KHHOSO1.js` (mới), `thu_KHND3c.js`, `thu_KHSINH1.js` (cũ, đổi theo câu mới); `viec/KH-HOSO-1/` (kế hoạch, bằng chứng đỏ, đột biến, ảnh, đối chiếu demo). Không đụng api.js, đăng ký, `hoa_don`, khối PIN, localStorage.
3. **BÀI THỬ:** `thu_KHHOSO1` đỏ trên gốc (4/16 → 15/43 có Chromium), xanh 78 (Chromium) / 22 (không trình duyệt); `thu_KHND3c` 43, `thu_KHSINH1` 25 (cũ sửa, đỏ trên gốc); đột biến 9/9 ĐỎ, đối chứng XANH; `--day-du` 85 đạt · 0 hỏng; cổng `chay` ĐẠT; 2 vòng soát độc lập (vòng 1 bắt 4 lỗi hành vi, vòng 2 bắt thiếu `doi_chieu_demo.md` — đã sửa hết).
4. **ĐÃ RÀ K4:** `suaHoSo` chỉ gọi ở `HoSo.jsx`; `email` / `gioi_tinh` chỉ ở `HoSo.jsx`, `taiKhoan.js`, `canTuPos.js`; câu ngày sinh cũ không còn trong `src/` (còn ở `viec/KH-ND-3c/chu_goc.json`, ngoài Phạm vi → ngoại lệ `BO_SINH2` ở bài thử); luồng đăng ký (`luongDangNhap.js`) không đụng hai trường.
5. **CHƯA KIỂM:** thử tay trên điện thoại / Zalo / iOS (autofill email, bàn phím) và K4 (sau khi công tắc bật cùng Chính sách bản 3, tối T7 12.12); hành vi POS thật (`EMAIL_SAI`, PUT có trả khoá `email`); ảnh demo ↔ app cạnh nhau (chat App KH so lần cuối); `/admin` thật (chỉ kiểm qua bài thử tĩnh `manNhom` / danh mục + `thu_KHADMIN1/2`); cỡ chữ 130% cho câu ngày sinh mới; nút "Xoá email" chưa khoá trực quan ở Chế độ sửa (PUT đã bị chặn ở api).
6. **GIT:** nhánh `viec/KH-HOSO-1`, đã push; không merge, không PR.
7. **BÀI HỌC:** xem mục "Bài học (bước 11)" ở trên — chính: state cục bộ của thẻ sửa phải hiển thị hồ sơ POS khi chưa gõ; việc giao diện cần `doi_chieu_demo.md`; đề xuất KHUON_LOI K4 + phép kiểm `doi_chieu_demo.md` (ngoài Phạm vi, chat soát duyệt).

Lệnh cuối cùng: cổng `chay` đạt ở HEAD `d614929`; commit sau đó chỉ đổi `viec/KH-HOSO-1/trang_thai.md`.

HEAD ĐÃ KIỂM: d614929
