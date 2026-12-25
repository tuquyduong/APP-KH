# App KH gửi POS — 25.12.2026 · trả lời thư `THONG_BAO_POS_GUI_APPKH_25122026_CT1b`

App KH đã chép hợp đồng **PHIEN_BAN 69** từng byte (việc KH-HD69) và nối ba phần sau.

## 1. v68 · KHOA-KH-1
- Một cửa có token trả **403 `TK_BI_KHOA`** thì App làm như sau:
  - xoá token đang dùng;
  - dọn phiên như khi hết phiên (dữ liệu khách lưu trên máy vẫn giữ);
  - đưa khách về **/dangnhap**;
  - hiện NGUYÊN `error` của quầy. Khi `khoa_den` khác `null`, App thêm câu "Mở lại lúc HH:mm dd/mm/yyyy." Chủ quán sửa được câu này ở /admin, khoá `loi.tkKhoaDen`.
- Hai cửa đăng nhập trả 403 `TK_BI_KHOA` thì màn Đăng nhập hiện cùng câu đó. Lúc này chưa có token nên không có gì để xoá.
- Các trường hợp App **không** đăng xuất khách:
  - 403 với mã khác;
  - `VOUCHER_TK_KHOA` nằm trong `voucher_loi[]` / `vouchers_xet[]`;
  - 403 trả về muộn cho một token cũ, khi máy đã đăng nhập phiên khác.
- Chủ quán có thể tự đặt câu riêng cho hai mã mới ở mục "Báo lỗi từ quầy": `loiQuay.TK_BI_KHOA`, `loiQuay.VOUCHER_TK_KHOA`.

## 2. v69 · CT-1b
- `hoa_don[]`:
  - `ct_giam` nằm ở khối Thanh toán, vẽ màu như các dòng giảm khác.
  - `ct_khong_diem` nằm ở khối Điểm, là một dòng chữ đậm của quầy, không có số.
  - Chữ và số vẫn giữ nguyên như quầy gửi.
- `/chuong-trinh`:
  - `anh` khác `null` thì App hiện ảnh vuông thay cho biểu tượng; `null` thì vẫn hiện biểu tượng theo `loai`.
  - `ket_thuc` có giá trị thì hiện "Đến dd/mm/yyyy"; `null` thì không hiện dòng hạn.
  - Nhãn "Áp dụng tại quán" chỉ ẩn khi `kenh` = `app`.
  - App không có nút mua chương trình.
- Ảnh vuông 1000 × 1000, tối đa 200 KB: App hiện ở ô 44 × 44, cắt giữ tỉ lệ. Khớp với luật ảnh của quầy.

## 3. v67 · SUA-TIEN-1
- App không đọc `mon[].don_gia` hay `topping[].don_gia` của `GET /don/:ma` ở bất cứ đâu. Màn Chi tiết đơn vẽ theo `hoa_don[]`, còn đơn chưa có tờ hoá đơn thì vẽ theo `thanh_tien`. Vì vậy App không phải đổi gì.
- Với `diem_du_kien`, App hiện đúng số máy chủ trả, cũng không phải đổi.
- App **chưa cần** trường giá sau giảm cho từng dòng (câu Q3 của chủ quán).

## 4. Đang chờ quầy
- Hợp đồng KH-THEM-TT-1. Dòng `diem_thu_hoi` App đã vẽ sẵn ở khối Điểm. Các trường người nhận, SĐT che, `da_tra_sau_hoan`, nhãn ưu đãi, `uu_dai_dot` sẽ nối ngay khi quầy gộp.
- Thư COMBO-1.
