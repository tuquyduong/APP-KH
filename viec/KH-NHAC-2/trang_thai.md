# KH-NHAC-2 — trạng thái

## Đối chiếu bản chụp (05.12.2026, bước 1)
- Nhánh: `viec/KH-NHAC-2`; cây sạch; fetch xong — HEAD = FETCH_HEAD = `7f74264` (không cần kéo).
- Ba dòng log:
  - `7f74264 PHIEU: KH-NHAC-2`
  - `76db21e TIEN-DO: lo iPhone xong (KH-IOS-WEB-1, WEB-4, WEB-5, KH-AASA-1 - chat gop 05.12); mo KH-NHAC-2 (Sonnet); so v93`
  - `92ce95e Lo iPhone (sau gop): thu_KHIOSWEB1 bo so anh cay truoc bang git (KH-THU-2); thu_KHIOSWEB4 K1 moc back 66 (main doi truoc); thu_KHIOSWEB5 quet them /cai-app (KH-CAI-1)`
- Kho nông (`is-shallow-repository` = true) nhưng HEAD = FETCH_HEAD nên không cần `--unshallow`.
- Có commit `PHIEU: KH-NHAC-2` ở HEAD.

## Câu hỏi
(chưa có)

## Phát hiện
- P1. Phiếu nói "tệp chuyển dữ liệu (KH-IOS-WEB-3)" nhưng KH-IOS-WEB-3 CHƯA có trên nhánh này (grep `src/` không có chỗ xuất / nhập tệp chuyển; chỉ có `CLAUDE.md` §8 và sổ việc). Vì vậy A3 phần "tệp chuyển không chứa âm thanh" mới chứng minh được ở phía kho: tiếng ghi âm nằm ở IndexedDB riêng (`kh_tieng_nhac`), KHÔNG nằm trong `kh_kehoach` / localStorage; `kh_kehoach` chỉ giữ `tieng: { id, ten, lan }` (tên, không âm thanh). Khi KH-IOS-WEB-3 làm, chỉ cần xuất `kh_kehoach` như hiện nay là tự đúng; việc đó nên thêm ca "tệp không có blob" vào bài thử của WEB-3.
- P2. Cầu nối bản 2 (ghi âm do khung iPhone làm) chưa có (`src/iphone.js` không có hàm ghi âm; hợp đồng `cau_noi` hiện 1). Nên trong App iPhone phần ghi âm ẨN vô điều kiện (`trongAppIphone()` → ẩn), không cần đọc `cau_noi`; khi có bản 2 thì đổi điều kiện ở MỘT chỗ (`ghiAmDuocPhep` trong `src/tiengNhac.js`).
- P3. `luuMay.coDuLieu` chỉ nhìn localStorage: máy chỉ còn kho tiếng (IndexedDB) mà không có khoá `kh_*` nào, lúc `kh_chu` chưa biết (`chuaBiet`), thì `doiKhach` không xoá kho tiếng. Hiếm (kho tiếng chỉ tạo sau khi đã đăng nhập, lúc đó `kh_chu` đã có). Không sửa.
