# KH-SUA-TONG-1 — trạng thái

## Đối chiếu bản chụp (SKILL bước 1)
- Máy làm ở `/home/claude/may/KH-SUA-TONG-1/app-kh` (bản clone riêng). Nhánh `viec/KH-SUA-TONG-1`, cây sạch.
- HEAD `f990e76` = FETCH_HEAD (`origin/viec/KH-SUA-TONG-1`) `f990e76` — bằng nhau, không kéo. `origin/main` = `b5aa14f` (tổ tiên của HEAD).
- `git log --oneline -3`:
  - `f990e76 PHIEU: KH-SUA-TONG-1`
  - `b5aa14f gop-20: KH-SUA-TONG-4 (loi lat vat T-06/08/11/12), so quyet dinh, TIEN-DO`
  - `c385b11 Merge remote-tracking branch 'origin/viec/KH-SUA-TONG-4' into gop-20`
- Không có thông báo đổi model; Stop hook chưa đòi gì.
- Môi trường không khởi chạy được agent phụ (soát kế hoạch / `/ra-soat`): máy tự rà — ghi "chưa có soát độc lập", chat App KH soát khi gộp.

## Câu hỏi (chỉ là giấy tờ — đã làm tiếp, chat duyệt khi gộp)
1. **Bài thử cũ sửa — xin chat thêm TÊN vào `## Bài thử cũ sửa` của phiếu** (máy không sửa phiếu): các bài dưới chỉ đổi ca trong phần Chromium nên ở cổng
   (`KHONG_TRINH_DUYET=1`) XANH trên code gốc → `[A11]` cho tới khi có tên. Mỗi bài đổi đúng ca bị khoá cứng hành vi cũ (đỏ trên gốc khi có Chromium — `bang_chung_do.txt`):
   - `cong_cu/thu_KHMUA1.js` — ca C2 (qr-het-han): bấm "Huỷ đơn" rồi bấm "Huỷ" ở khung hỏi lại (T-04).
   - `cong_cu/thu_KHMUA1b.js` — ca D3(b) "Huỷ đơn đó", F4 huy, F4 huy-da-tra-khong-so / co-so: thêm bấm "Huỷ" (T-04); ca S1 `401` + `401-gui-lai`: 401 ở Thanh toán → `/dangnhap?tiep=%2Fthanhtoan` thay vì `/trangchu` (T-02).
   - `cong_cu/thu_KHVC2.js` — ca B4 huy-don: thêm bấm "Huỷ" (T-04).
   - `cong_cu/thu_KHUI3d.js` — ca B5 het-phien: 401 ở `/uudai` (ai cũng xem) → Ở LẠI `/uudai` + lời báo (T-02), thay vì về Trang chủ.
   - `cong_cu/thu_KHUI3b.js` — ca E3 menu-token-sai: mở `/menu` với token sai → ở lại `/menu` + lời báo hết phiên (T-02), thay vì Trang chủ im lặng.
   - (`cong_cu/thu_KHTONG1.js` đã có tên trong phiếu: 3 ca BIẾT LỖI T-01/T-02/T-03 thành ca thường + ca L3 401 → `/dangnhap?tiep=` + ca huỷ thêm bấm "Huỷ".)
2. Bài cũ sửa ĐỎ trên gốc ở cổng (hợp lệ, có `SỐ CA`) nhưng không thuộc hai hành vi phiếu nêu — xin chat duyệt là cùng tinh thần phiếu:
   - `cong_cu/thu_KHUI2.js` — ca "đăng xuất và 401 dùng chung donPhien": nay 401 qua `hetPhien` (báo rồi gọi `donPhien`).
   - `cong_cu/thu_KHGIAO2.js` — ca A2 "App KHÔNG đọc `.giam` của đơn": T-01 bắt buộc đọc `giam` (tổng v12); ca giữ ý cũ — App không đọc MẢNG `giam[]` (mảng → `null`).
   - `cong_cu/thu_KHTBWEB.js` — ca A8 (regex chỗ gọi `TheMoiThongBao`): thêm điều kiện `donApp` (T-TB).
3. Tệp ngoài danh sách tên trong Phạm vi nhưng thuộc dòng `cong_cu/thu_*.js` / `viec/KH-THU-TONG-1/pos_gia.js`: POS giả thêm công tắc `tinh.thongBao` (cửa `GET /thiet-bi/khoa-web` trả khoá 87 ký tự; mặc định tắt → 404 như cũ) để thử T-TB.
4. Toast hết phiên dùng `Thongbao.jsx` sẵn có (ngoài Phạm vi) nên KHÔNG gắn `data-nd` (như `app.daThem` hiện có); mục `app.hetPhien` ở nhóm "Khung chung" tới được ở /admin từ mọi màn ("Chữ của màn này" / Tìm chữ). Muốn gắn `data-nd` cho mọi toast → việc sau sửa `Thongbao.jsx`.
5. Khoá hỏi huỷ (`hh.*`) đặt ở `khungChung.js` (nhóm "Khung chung", tới được ở MỌI màn) thay vì nhóm mới ở `donHang.js`: bài `thu_KHND3e` khoá danh sách nhóm `man` + tiền tố khoá của `donHang.js`. `manNhom.js` vì vậy KHÔNG đổi.

## Phát hiện (không sửa)
- Hợp đồng v12: `giam` = hạng + Flash + mã / quà + voucher; KHÔNG nói `ma_ahamove` (v33, giảm phí giao). Đơn giao có mã Ahamove, chưa có `hoa_don[]`: nếu POS không tính `ma_ahamove` vào `giam`
  thì món + phí giao − "Đã giảm" ≠ Tổng (App không tự bù). POS giả của KH-THU-TONG-1 đang cộng cả `ma_ahamove`. → chat chuyển POS hỏi: `giam` của đơn giao có gồm `ma_ahamove` không
  (nếu không, xin POS thêm vào hoặc App hiện thêm dòng riêng khi hợp đồng có trường).
- "Tạo mã mới" (QR hết hạn) vẫn huỷ đơn chờ không hỏi lại — có chủ đích (khách bấm để làm mã mới), ngoài T-04.
- Mở thẳng `/thanhtoan` gọi `GET /menu` hai lần (lần nạp đầu + làm mới khi vào Thanh toán) — vô hại, trong trần 300 lần / phút.

## Khoá danh mục đã thêm (sửa được + tới được ở /admin)
- `app.hetPhien` (Khung chung) — toast hết phiên.
- `td.giam` (Theo dõi đơn, `<Chu k="td.giam">` → `data-nd`) — dòng "Đã giảm"; số là `td.tien` (khoá POS sẵn có).
- `tt.hetMon` (Thanh toán, `{mon}`; `canhBao` gắn `data-nd`) — "<món> vừa hết — bỏ món này khỏi giỏ để đặt tiếp".
- `hh.hoi` (`{tieu}`), `hh.khong`, `hh.co`, `hh.aria` (Khung chung; `HoiXoa` gắn `data-nd`) — hỏi lại trước khi huỷ.
- Tới được: Đi tới màn Thanh toán / Theo dõi đơn → "Chữ của màn này" (nhóm của màn + "Khung chung"); Tìm chữ. Ca `thu_KHSUATONG1` "khoá mới tới được ở /admin" (manNhom.nhomCuaTrang).

## Chỗ vá → đột biến (`dot_bien_tay.js`, kết quả `ket_qua_dot_bien.txt`: BẮT Ở CỔNG 10 · CHỈ BẮT Ở CHROMIUM 12 · SÓT 0; đối chứng xanh cả hai)
| Chỗ vá | Đột biến |
|---|---|
| T-01 TheoDoiDon dòng giảm · datDon.docDon `giam` | BV-T01-BO-DONG-GIAM · VS-T01-GIAM-NHAN-CHU · VS-T01-GIAM-KHONG-TRU |
| T-02 App.jsx `hetPhien` / `dangXuat` | BV-T02-BO-LOI-BAO · VS-T02-VE-TRANG-CHU · VS-T02-DANG-XUAT-CUNG-BAO |
| T-03 ThanhToan `hetMon` + nút về giỏ | BV-T03-BO-LOI-HET · VS-T03-KHONG-NUT-VE-GIO · VS-T03-CHI-MON-KHONG-TEN |
| T-04 TheoDoiDon "Huỷ đơn" | BV-T04-TD-HUY-NGAY · VS-T04-TD-KHONG-CUNG-HUY |
| T-04 ThanhToan "Huỷ đơn đó" | BV-T04-TT-HUY-NGAY · VS-T04-TT-KHONG-CUNG-HUY |
| T-TB TheoDoiDon `donApp` | BV-TTB-BO-LOC-KENH · VS-TTB-VANG-KENH-AN |
| LM dungMenu / menuLuu | BV-LM-BO-HIEN-LAI · BV-LM-BO-DONG-HO · VS-LM-GIONG-VAN-VE-LAI · VS-LM-LOI-NGAM-BAO-LOI · VS-LM-DONG-HO-MOI-TRANG · VS-LM-DONG-HO-10-PHUT · VS-LM-CON-MOC-5-PHUT |
Ref chặn gọi huỷ hai lần (bản đầu) bị bỏ: khung hỏi tắt + nút khoá ngay ở cú chạm đầu, ca "bấm đúp → đúng MỘT POST huỷ" xanh không cần nó.

## Nghiệm thu — từng mục, bằng chứng
| Mục | Bằng chứng |
|---|---|
| T-01 | `thu_KHSUATONG1` ca T-01 (×5: dòng "Đã giảm −20.000đ" + `data-nd`, 35.000 − 20.000 = 15.000, giam 0 / chữ → ẩn, có `hoa_don[]` → giữ HoaDonKhach) + pure docDon; `thu_KHTONG1` L3 T-01 (−26.000đ, Tổng 34.000) |
| T-02 | `thu_KHSUATONG1` T-02 (Thanh toán → `/dangnhap?tiep=%2Fthanhtoan` + lời báo, giỏ giữ, đăng nhập lại về `/thanhtoan`, 401 ở Menu ở lại, Đăng xuất không báo) + pure App.jsx; `thu_KHTONG1` L3 T-02; `thu_KHMUA1b` S1 (bản ghi chưa rõ giữ → "Gửi lại đúng đơn này"); `thu_KHUI3d` B5; `thu_KHUI3b` E3 |
| T-03 | `thu_KHSUATONG1` T-03 (câu + nút "Về giỏ hàng" + nút đặt khoá; menu làm mới khi đang ở màn: mất / hiện lại không tải trang; về giỏ → "Đã bán hết", Tiếp tục khoá); `thu_KHTONG1` L3 T-03 |
| T-04 | `thu_KHSUATONG1` T-04 (Theo dõi đơn: chạm đúp → hỏi, "Không" → 0 POST, "Huỷ" bấm đúp → đúng 1 POST; Thanh toán "Huỷ đơn đó" như vậy) |
| T-TB | `thu_KHSUATONG1` T-TB (app → có thẻ, quay → không, vắng → có) + `thu_KHTBWEB` A8 |
| LM | `thu_KHSUATONG1` LM (hiện lại → GET /menu, giống → lưới không đổi; con_hang đổi → "Đã bán hết" không tải lại; 60 s ở Menu / Giỏ; 500 → bản cũ, không lỗi, bản lưu còn; trang khác không hỏi) + pure menuGiong / GIAY_LAM_MOI_MENU / sw.js không giữ /api |
| K5 | (Chromium, đã vá) KHMUA1 130/0, KHMUA1b 261/0, KHMUA1c 113/0, KHMUA2 214/0, KHHUY1 99/0, KHGIAO2 96/0, KHTBWEB 135/0, KHTONG1 56/0, KHVC2 103/0, KHNHANH1 231/0, KHIOSWEB2 317/0, KHUI3b 176/0, KHUI3d 177/0 |
| Danh mục | pure: đủ khoá, kiemDanhMuc rỗng, tới được ở /admin; `thu_KHADMIN2` 75/0, `thu_KHND3d` 46/0, `thu_KHND3e` 24/0 |

## Báo cáo 7 mục
**VIỆC** KH-SUA-TONG-1: đơn / tiền rõ ràng (T-01…T-04 của `viec/KH-THU-TONG-1/bao_cao_loi.md`), thẻ mời thông báo chỉ ở đơn App (T-TB), Menu tự làm mới món còn / hết (LM, thư POS 07.12). App chỉ hiện số POS trả — không cộng / trừ ra số mới.

**ĐÃ SỬA** (~95 dòng code `src/`, trong ngân sách ~240)
- T-01 `src/datDon.js` docDon đọc `giam` (số v12, khác → null) + `kenh`; `src/pages/TheoDoiDon.jsx` nhánh tự vẽ (hoa_don rỗng) thêm dòng "Đã giảm −x" sau phí giao, trước Tổng; `giam` 0 / vắng / chữ → không dòng; có `hoa_don[]` → giữ `HoaDonKhach`.
- T-02 `src/App.jsx`: `donPhien` chỉ dọn (không chuyển trang); 401 → `hetPhien` = toast `app.hetPhien` + `donPhien` → trang cần đăng nhập được effect `canDangNhap` sẵn có đưa tới `/dangnhap?tiep=<trang>` (đăng nhập lại về đúng trang, đơn "chưa rõ" theo luồng cũ); trang ai cũng xem ở lại. `dangXuat` tự `thay('/trangchu')`, không báo; "Để sau" (deSauDongY) không báo.
- T-03 `src/pages/ThanhToan.jsx`: tên món / topping `con_hang === false` đầu tiên trong giỏ (`trangThaiDong` sẵn có) → `canhBao` "<món> vừa hết — bỏ món này khỏi giỏ để đặt tiếp" + nút "Về giỏ hàng" (cùng nút nhánh `monLoi`); nút đặt vẫn khoá.
- T-04 `src/components/HoiXoa.jsx` nhận bộ khoá chữ `khoa` (+ `HOI_HUY`); TheoDoiDon "Huỷ đơn" và ThanhToan "Huỷ đơn đó" mở khung hỏi lại ngay DƯỚI nút gốc; "Không" đóng, "Huỷ" gọi `huyDon` một lần.
- T-TB `TheoDoiDon.jsx`: `TheMoiThongBao` chỉ khi `kenh` = `app` hoặc vắng.
- LM `src/dungMenu.js` (`dungMenu(dangNhap, trang)`): `lamMoiNgam` (ngam, bỏ mốc 5 phút, bỏ qua khi đang gọi; giống → giữ nguyên trạng thái; lỗi → im, giữ bản cũ + bản lưu) khi visibilitychange → visible, mỗi `GIAY_LAM_MOI_MENU` (60 s, `src/menuLuu.js`) ở Menu / Trang món / Giỏ khi tab hiện, khi vào Thanh toán; `menuGiong` ở menuLuu.js. `public/sw.js` không đổi (đã không giữ /api).
- Danh mục: `src/noiDung/nd/khungChung.js` (`app.hetPhien`, `hh.*`), `src/noiDung/nd/donHang.js` (`td.giam`, `tt.hetMon`).

**BÀI THỬ** `cong_cu/thu_KHSUATONG1.js` mới — 14 ca ở cổng (`KHONG_TRINH_DUYET=1`), 51 ca có Chromium 390×844 (POS giả `viec/KH-THU-TONG-1/pos_gia.js` + công tắc mới `thongBao`); đỏ trên gốc (12 / 14 ở cổng, 28 / 47 có Chromium), xanh sau vá (`bang_chung_do.txt`). Bài cũ sửa (tên + ca ở `## Câu hỏi` 1–2): KHTONG1, KHMUA1, KHMUA1b, KHVC2, KHUI3d, KHUI3b, KHUI2, KHGIAO2, KHTBWEB — mỗi bài có `SỐ CA`. Đột biến `dot_bien_tay.js`: 22 (VS + BV mỗi mục) → 10 bắt ở cổng, 12 chỉ bắt ở Chromium, sót 0.
Kiểm: `--day-du` có Chromium chạy 72 bài đầu (đỏ duy nhất KHND3d → đã sửa HoiXoa, chạy lại 46/0) rồi bị dừng ở trần 30 phút của lệnh nền; chạy tiếp: `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du` **115 đạt · 0 hỏng** (có `vite build` + kiểm dist), và 17 bài Chromium còn lại chạy riêng đều xanh (KHUI3c…KHXEM1, KHSUATONG1 51/0); bài sửa sau lần đó chạy lại xanh (KHMUA1b 261/0, KHGIAO2 96/0, KHTBWEB 135/0, KHTONG1 56/0, KHMUA1 130/0).

**ĐÃ RÀ K4** mọi chỗ gọi `huyDon` (TheoDoiDon huy + "Tạo mã mới", ThanhToan huyDonCho — "Tạo mã mới" giữ không hỏi, ghi Phát hiện); mọi chỗ gọi `donPhien` (dangXuat, deSauDongY, hetPhien) + `datKhiHetPhien`; mọi chỗ dùng `HoiXoa` (Kế hoạch / tiện ích: mặc định `hx.*` không đổi — KHUI5* xanh); mọi chỗ đọc `don.giam` / `kenh` (chỉ TheoDoiDon); mọi chỗ gọi `/menu` (dungMenu duy nhất); `TheMoiThongBao` chỉ gọi ở TheoDoiDon.

**CHƯA KIỂM** Điện thoại thật / iPhone khung App (sự kiện quay lại App phát `visibilitychange` — đã có từ KH-IOS-WEB-1, chỉ thử bằng sự kiện giả) / trình duyệt Zalo; `--day-du` một mạch có Chromium (bị dừng ở trần 30 phút — chạy thành phần như trên); soát độc lập `/ra-soat` bằng agent phụ: CHƯA CÓ (tự rà) — chat App KH soát khi gộp; POS thật có cộng `ma_ahamove` vào `giam` không (Phát hiện).

**GIT** nhánh `viec/KH-SUA-TONG-1`: 34005fa (kế hoạch), 06d8ed3 (code), b12b60b (bài thử), b8da403 + 2 commit sửa (khoá Khung chung, bài cũ), dot_bien, c7c4eaf (bằng chứng, ảnh), fe05210 (HoiXoa) + commit trạng thái.

**BÀI HỌC**
- KHOÁ (đã có): bài cũ đọc nguồn bằng regex (KHUI2, KHTBWEB A8, KHGIAO2 A2, KHND3d data-nd, KHND3e nhóm `man`) bắt ngay chỗ đổi — phải chạy CẢ bộ cũ trước khi chốt khuôn (đổi chỗ đặt khoá `hh.*` sang Khung chung vì KHND3e).
- NGUYÊN TẮC (đề xuất ngoài Phạm vi, cho `KHUON_LOI.md` K4 mới): "đổi hành vi khung (401, huỷ) → grep MỌI bài thử bấm / khẳng định hành vi cũ trước khi viết, ghi tên từng bài vào `## Bài thử cũ sửa` của phiếu" — lần này 9 bài, 6 bài chỉ đỏ ở Chromium nên cổng cần tên (A11).
- NGUYÊN TẮC (đề xuất): lệnh nền `--day-du` có Chromium vượt trần 30 phút của lệnh nền → chạy `KHONG_TRINH_DUYET=1 … --day-du` + các bài Chromium theo nhóm.
- BỎ: `Thongbao.jsx` không gắn `data-nd` — việc sau (Câu hỏi 4).

## Thao tác thử tay (điện thoại)
1. Đặt một đơn QR có voucher / mã → ở màn QR kéo xuống "Chi tiết đơn": có dòng "Đã giảm −…", món − giảm (+ phí giao) = Tổng cộng. Bấm "Huỷ đơn" → hiện "Bạn chắc chắn huỷ đơn …?" — bấm "Không" đơn còn; bấm lại "Huỷ đơn" → "Huỷ" → Đã huỷ.
2. Giỏ có một món → ở POS tắt món đó (hết hàng / "Bán không kiểm kho") → trên điện thoại chuyển sang app khác rồi quay lại (không tải lại): Menu hiện "Đã bán hết"; mở Thanh toán thấy "<món> vừa hết — …" + "Về giỏ hàng".
3. Đang ở Thanh toán, đăng xuất phiên ở máy khác / chờ hết hạn (hoặc đổi mật khẩu ở máy khác) → bấm đặt: hiện "Phiên đăng nhập đã hết — đăng nhập lại để tiếp tục", mở Đăng nhập; đăng nhập xong về lại Thanh toán.

## Cổng `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . origin/main HEAD viec/KH-SUA-TONG-1` (ở HEAD f40bc11, cây sạch)
· dòng hỏng ở ## Bài thử cũ sửa: "- cong_cu/thu_*.js — bài cũ khoá cứng hành vi "Huỷ đơn một chạm" hoặc "401 về Trang chủ im lặng": chỉ đổi đúng ca đó, ghi tên bài + ca vào `trang_thai.md`." — không có trong kho, không miễn
· miễn A11 (bài thử cũ sửa): cong_cu/thu_KHTONG1.js — ca "BIẾT LỖI: T-01 / T-02 / T-03" thành ca thường (đỏ trên gốc vì lỗi còn).
✗ [A11] bài thử `cong_cu/thu_KHMUA1.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
✗ [A11] bài thử `cong_cu/thu_KHMUA1b.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
✗ [A11] bài thử `cong_cu/thu_KHUI3b.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
✗ [A11] bài thử `cong_cu/thu_KHUI3d.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
✗ [A11] bài thử `cong_cu/thu_KHVC2.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
✗ CỔNG ĐỎ (CHẠY) — 5 lý do
(Chỉ còn [A11] của 5 bài thuộc ## Câu hỏi 1 — chờ chat thêm tên vào `## Bài thử cũ sửa` của phiếu; dòng phiếu `cong_cu/thu_*.js` cổng không nhận. Mọi phép khác đạt: A12 / A16 / A13 `npm test` + `--day-du` / A19.)

HEAD ĐÃ KIỂM: f40bc11

## Chat App KH khi gộp (07.12.2026 10:00, gop-23)
- Q1 (5 bài cũ A11: KHMUA1, KHMUA1b, KHUI3b, KHUI3d, KHVC2 — chỉ đổi phần Chromium theo hành vi mới 401 / huỷ hỏi lại): DUYỆT, giấy tờ. Q2 (KHUI2, KHGIAO2 A2, KHTBWEB A8): DUYỆT.
  Q3 (POS giả thêm công tắc `thongBao`, mặc định tắt): DUYỆT. Q4 (toast hết phiên qua Thongbao.jsx, khoá `app.hetPhien` sửa được qua Chữ của màn này / Tìm chữ): DUYỆT. Q5 (khoá `hh.*` ở khungChung.js): DUYỆT.
- Phát hiện → thư POS `claude/YEU_CAU_APPKH_GUI_POS_07122026.md`: `giam` (v12) có gồm mã giảm phí Ahamove không.
- Kiểm sau gộp: `KHONG_TRINH_DUYET=1` 114 đạt · 0 hỏng; `vite build` đạt; `--day-du` có trình duyệt: phần đầu (tới thu_KHND2) xanh rồi phiên bị khởi động lại, 55 bài còn lại chạy riêng đều xanh.
- Soát: chat đọc diff `src/` (App.jsx hetPhien / donPhien, dungMenu.js làm mới ngầm, menuLuu.js, datDon.js giam / kenh, ThanhToan, TheoDoiDon, HoiXoa) — ĐẠT; App không tự tính tiền.
