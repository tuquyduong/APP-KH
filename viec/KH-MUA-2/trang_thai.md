# KH-MUA-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (30.11.2026)
- Nhánh: viec/KH-MUA-2 · cây sạch
- HEAD be0e5df · FETCH_HEAD be0e5df (bằng nhau — không kéo)
```
be0e5df PHIEU: KH-MUA-2
1d95948 TIEN-DO: KH-TOPPING-1 xong; mo KH-MK-1 + KH-MUA-2 (Opus, song song; giao: chi cach "Ahamove hieu la"); hop dong /api/kh v24; thu POS 30.11 (x2) + thu App 30.11; quyet dinh 30.11
da42090 Merge pull request #49 from tuquyduong/viec/KH-TOPPING-1
```

## Phạm vi thêm (chủ quán cho trong phiên 30.11 — máy hỏi, chủ quán chọn "Cho sửa")
- `src/luuMay.js` (xoá `kh_dia_chi_giao` khi Đăng xuất / đổi khách — §8), `src/dungDatDon.js` (hỏi lại 20 giây theo `giao.trang_thai`, giữ mã lỗi báo giá),
  `src/pages/KiemKhop.jsx` (hàm gọi `GET /giao/cai-dat` — thu_KHKHOP1), `src/pages/GioHang.jsx` (BangTien: tên dòng "Phí giao Ahamove ({km} km)").
- Kho nông (shallow) → `git fetch -q --unshallow origin viec/KH-MUA-2` (bài KHND3e đọc lịch sử git).

## Câu hỏi
1. **Phạm vi phiếu (cổng A6):** người gác không cho máy sửa `phieu.md`. Xin chủ quán thêm 4 dòng vào `## Phạm vi` của phiếu (đã cho trong phiên):
   `src/luuMay.js`, `src/dungDatDon.js`, `src/pages/KiemKhop.jsx`, `src/pages/GioHang.jsx`. Tới lúc đó `cong.js tinh/chay` đỏ đúng 4 dòng `✗ [A6]`.
2. **D2 lệch có chủ ý:** `GET /giao/dia-chi` KHÔNG ghi vào `canTuPos.js` (phiếu cấm gọi; ghi `co:true` thì /kiemkhop phải gọi nó). Chủ quán đồng ý trong phiên.
