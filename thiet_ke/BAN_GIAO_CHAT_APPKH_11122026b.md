# Bàn giao chat App KH · 11.12.2026 19:10 (thay bản 11.12 15:40)

## Main App (tuquyduong/APP-KH) = 517fe7f — đã gộp hôm nay
KH-MAY-CHUNG · KH-CHAN-TRANG-2 · KH-MENU-HL-2 · Chính sách bản 3 đoạn 2.6 · KH-SO-DIA-CHI (v48) · KH-DKGD (công tắc TẮT) · KH-DKGD-NO (bỏ "không ghi nợ", bản v5) ·
KH-HD-52 (chép hợp đồng v49–v52) · KH-THONG-BAO (v49) · KH-DONG-Y-2 (v50) + 2b (chặn hai cửa sổ) · KH-KHONG-THUOC + 2 (ô vàng, cả món có Công dụng / Hợp thể) ·
KH-VOUCHER-3 (v51; xongDatDon đặt lại chọn voucher). Mỗi việc: soát độc lập (≤ 3 vòng) + cổng ĐẠT, hồ sơ ở viec/<MÃ>/.

## Đang làm
- **KH-NHAN-MON (v52)** — máy abe0e… ở /home/claude/w-v51 nhánh viec/KH-NHAN-MON: chip nhãn POS (màu inline), tab/nhóm theo `ma`, bỏ home.banChay /admin,
  không vẽ "Mới" từ `moi`. Còn rebase 517fe7f + hồ sơ + cổng; hạn 23:00. Xong → soát độc lập → gộp → cập nhật bảng tiến độ (viec[] của KH: DONG-Y-2, THONG-BAO,
  VOUCHER-3, NHAN-MON → xong; thêm KH-KHONG-THUOC xong; board version hiện 63, chu_quan đã cập nhật 19:05).

## Chờ POS
- **v53** THONG-BAO-KM-2 (GET /ma-san-sale, mo `ma:<MÃ>`, tin Giờ vàng) · **v54** GIAM-DOT-1 (dot, gia_dot, uu_dai; giam[] loai dot; hoa_don uu_dai_dot). POS main hiện v52 (96d543b).
  POS gửi thư xác nhận → chép hợp đồng (bài thu_KHHD47 A1 + thu_KHSODIACHI P6 đòi `hd === viec/KH-HD-<mới>/hop_dong_v<mới>.md` — chép bản mới thì sửa 2 dòng đó) → làm.
- Thư App → POS: **TRA_LOI_APPKH_GUI_POS_11122026c.md** (bản 18:20) — chủ quán cần dán. YEU_CAU_APPKH_GUI_POS_11122026b.md (mã nhãn) — đã được v52 trả lời.

## Lịch T7 12.12
- Sáng: v53/v54 khi POS gộp. **19:30 lần gộp cuối (KH-CS-2):** `src/chinhSach.js` đổi 2 hằng `BAT_DIEU_KIEN = true`, `PHIEN_BAN_CHINH_SACH = 2` (bộ thử đã chạy
  thật ở trạng thái bật — 17 bài xanh); cùng lúc bật ô Email / Giới tính ở Hồ sơ (`hien.hoso.thongTinThem` mặc định → true). Báo chat iPhone dựng TestFlight cuối.
  Báo chủ quán gõ `dong_y_bat_buoc = 2` ở POS NGAY SAU khi web lên. 20:00 hết gộp tính năng. 20:00–22:30 KH-THU-TONG-2 tự thử (gồm 2 số điện thoại máy chung).

## Quyết định chủ quán hôm nay (đã ghi thiet_ke/QUYET_DINH_APPKH.md)
09:00 máy chung A · chân trang chỉ Trang chủ · 12:39 tab Trang chủ lưới + Ưu đãi theo hạng · 15:53 ô đồng ý cách A (một ô cả hai văn bản) + "Thông báo đơn hàng" ·
câu "Ưu đãi & tin mới": "Bật để không bỏ lỡ khuyến mãi và quà tặng bất ngờ từ quán" · 16:11 câu "Không phải thuốc" · 18:04 bỏ "không ghi nợ" · ~18:50 ô lưu ý cả món có Công dụng / Hợp thể.

## Bài học quy trình (đã trả giá hôm nay)
- Cổng A11: bài thử CŨ sửa phải ĐỎ trên gốc; "## Bài thử cũ sửa" (miễn) chỉ khi BẢN GỐC của bài vẫn XANH trên code mới. Bài ghim số phiên bản hợp đồng → đòi đúng bản chép mới nhất.
- Máy phụ (subagent) KHÔNG có công cụ Projects → chép tài liệu cần vào /home/claude/nguon/. Clone riêng cho mỗi máy: `git clone /home/claude/app-kh /home/claude/w-<việc>` + `npm ci`;
  KHÔNG git worktree với node_modules symlink. Origin của clone = /home/claude/app-kh (push từ app-kh: `git fetch <clone> <nhánh>:<nhánh>` rồi `git push origin <nhánh>:main`).
- Người soát đọc bằng `git archive <sha>` ra /tmp khi clone đang có người làm; không bảo máy làm rebase lúc đang soát.
- Máy 2 lõi: Chromium chạy lần lượt; KHTONG1 / KHMUA1b đôi khi quá giờ khi máy bận — chạy lại riêng.
