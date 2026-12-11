# KH-DONG-Y-2b — gửi lại đơn cũ gặp CHUA_DONG_Y: đồng ý xong không ghi đè bản ghi của cửa sổ khác
<!-- Gợi ý của người soát cuối KH-DONG-Y-2 (chat chính 11.12, sau khi gộp main 43637f0). Việc nhỏ, đường tiền (bản ghi lần gửi đơn). Nhánh `viec/KH-DONG-Y-2b` từ 43637f0. -->
## Lỗi
`src/pages/ThanhToan.jsx` `truocGuiLai`: khi gửi lại ĐƠN CŨ (`l.cu`, "Gửi lại đúng đơn này") gặp 403 CHUA_DONG_Y, bản ghi được GIỮ (Luật 4xx v50) nên `daXoa` = false →
khách vừa đồng ý xong thì `truocGuiLai` trả true mà không kiểm lại bản ghi. Nếu trong lúc khách đọc màn đồng ý, cửa sổ khác đã gửi lại xong K rồi "Đặt thêm đơn mới" K2,
cửa sổ 1 gửi lại K (POS trả đơn K cũ `trung`) và ghi đè bản ghi K2 bằng K → mất lớp chặn của K2 (giu_vi / con_lai, "chưa rõ" nếu K2 chưa rõ).
## Sửa
Đầu `truocGuiLai`: `if (l && l.cu && !conChuaRo(docGuiDo(), l.ghi.khoa_gui)) { l.biChan = true; return false; }` — bản ghi không còn là lần gửi chưa rõ K → thôi gửi, nhánh lỗi
thấy `biChan` chỉ đóng PIN + vẽ lại → luồng chặn có sẵn (`chanBoiBanGhi`: "Bạn vừa đặt đơn … ở cửa sổ khác" / "chưa rõ"). Không chữ mới.
## Phạm vi
src/pages/ThanhToan.jsx · cong_cu/thu_KHDONGY2.js (N13 đọc nguồn + B14 Chromium) · viec/KH-DONG-Y-2/{phieu.md, bang_chung_do.txt, trang_thai.md} (ghi chú B12 = bài giữ hành vi).
## Nghiệm thu
- A1 B14 hai cửa sổ: cửa sổ 1 gửi lại K → màn đồng ý; cửa sổ 2 gửi lại K xong, huỷ K, đặt K2 → cửa sổ 1 đồng ý: KHÔNG gửi lại K, bản ghi K2 còn nguyên, POS 2 đơn, cửa sổ 1 hiện
  "Bạn vừa đặt đơn … ở cửa sổ khác", không hiện lại câu "cần đọc và đồng ý". ĐỎ với ThanhToan.jsx của 43637f0, XANH sau sửa.
- A2 B13 (gửi lại K chưa rõ, không cửa sổ khác) vẫn xanh: "Để sau" giữ bản ghi; đồng ý → một đơn.
- A3 thu_KHDONGY2 (Node + Chromium), KHMUA1b, `--day-du`, cổng mốc 43637f0 xanh.
