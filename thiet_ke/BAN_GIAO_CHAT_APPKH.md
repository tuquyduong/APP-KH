# Bàn giao chat App KH (cập nhật 01.12.2026 11:00 — MK-1 #50 + MUA-2 #51 đã gộp, main 9e085cc; script `xong_MK1_MUA2.py` → sổ v73; khai trương T7 05.12)

<!-- Bản MỚI NHẤT nằm ở Project (claude/BAN_GIAO_CHAT_APPKH.md). Bản trong kho APP-KH (thiet_ke/BAN_GIAO_CHAT_APPKH.md) do script ghi-xong chép — có thể cũ hơn Project.
     01.12: GỘP hai tệp bàn giao (nền 30.11 + phần mới 01.12) làm MỘT, bỏ bớt lịch sử chi tiết (lịch sử đủ ở TIEN_DO_APPKH.json ghi_chu, thiet_ke/QUYET_DINH_APPKH.md, git log). -->

## Prompt chuyển chat (chủ quán dán nguyên văn vào chat mới, trong Project "APP KH - CLAUDE AUTONOMOUS")
> Đây là chat App KH mới, tiếp nối chat cũ. Đọc file Project `claude/BAN_GIAO_CHAT_APPKH.md` rồi làm đúng mục "Việc tiếp" trong đó. Luôn giải thích dễ hiểu câu hỏi của máy, đề xuất câu trả lời của bạn để tôi quyết định; trả lời từng bước cụ thể.

## Bắt đầu chat mới
1. Đọc hết file này. Rồi `git clone https://github.com/tuquyduong/APP-KH` (đọc được, KHÔNG có quyền GitHub API — `gh` báo 403; chỉ dùng `git fetch`). Đọc: `CLAUDE.md` (nhất là §5, §8–§11),
   `thiet_ke/QUYET_DINH_APPKH.md` (mục mới nhất ở trên), `TIEN_DO_APPKH.json` (sổ việc), `thiet_ke/trao_doi/` (thư mới nhất), `CHECKLIST_CODE.md` mục A.
   Kiểm script ghi sổ đã chạy chưa: `git log -1 --format=%s origin/main` bắt đầu "TIEN-DO: KH-MK-1 (PR #50) + KH-MUA-2 (PR #51) xong" và sổ `phien_ban_so` = 73.
   Chưa có → nhắc chủ quán chạy `claude/xong_MK1_MUA2.py` (mục "Chủ quán đang nợ").
2. `git clone --depth 50 https://github.com/pos-tuquyduong/pos-tuquyduong` (công khai, chỉ đọc): `LICH_KHAI_TRUONG.md`, `TIEN_DO_POS.json`, `HOP_DONG_API_KH.md`
   (POS main 01.12 10:00 = **7e14544** (HAO-HUT-1), PHIEN_BAN **24**; bản chép trong kho App = v24 ở `thiet_ke/HOP_DONG_API_KH.md`) và `HOP_DONG_API_ND.md` (**v1**, hợp đồng RIÊNG
   của kho nội dung `/api/nd`). Kho POS nhiều nhánh — chỉ đọc main.
3. Xem App thật: sandbox KHÔNG vào được app-kh.pages.dev / POS (proxy 403) → dùng **trình duyệt trong app Claude trên máy chủ quán** (`Claude_Browser__*`: `preview_start`
   rồi `javascript_tool` để đo / bấm). POS thật: `https://www.pos-tuquyduong.io.vn` (cửa `/api/kh/hang` không cần token).
4. Xem Project có thư POS mới (`claude/TRA_LOI_POS_<ngày>.md`) / báo cáo thử mới không → báo chủ quán vài dòng: đang ở đâu, chị cần làm gì tiếp.

## Vai trò chat App KH (giữ nguyên cách làm)
- **Luôn trả lời chủ quán bằng TIẾNG VIỆT** — dễ hiểu, ít thuật ngữ, từng bước đánh số. Câu hỏi của máy: kể lại bằng lời thường (ví dụ đời thường), chia "Chuyện là / Em đề xuất",
  đề xuất của chat + lý do → chị quyết; đã quyết thì ghi sổ, không hỏi lại. Chỉ chỗ bấm / ô gõ phải nói rõ nằm ở đâu (kiểm trước).
- Soạn phiếu `viec/<MÃ>/phieu.md` + script Python chủ quán chạy ở **Shell Replit POS** (`~/workspace`). Script tự dùng / tự tải kho về `~/APP-KH`, không ghi gì kho POS, kiểm từng bước,
  lệch thì DỪNG + trả về như cũ, **chạy lại an toàn**, **tự xoá** sau khi xong. Máy Claude Code làm việc theo phiếu (`/lam-viec <MÃ>` trên đúng nhánh `viec/<MÃ>`), chạy thẳng tới hết.
  Mỗi phiếu ghi rõ model (Sonnet / Opus).
- Máy hay DỪNG GIỮA CHỪNG mà không hỏi gì → chủ quán dán log; chat đưa câu nhắn "Làm tiếp … tới hết bước N, không dừng" để chủ quán gõ vào máy.
- **Máy KHÔNG sửa được phiếu ([G1-PHIEU]) và file luật (`kiem_tra_truoc_khi_giao.js`, `CHECKLIST_CODE.md`, `ban_mau_pos/**`, `tu_chay/**`) chỉ sửa được khi ## Phạm vi ghi ĐÚNG TÊN
  ([G-LUAT], glob chung không tính).** Chủ quán cho máy sửa file luật / thêm tệp Phạm vi → chat soạn script "PHIEU: <MÃ> - …" thêm dòng đó (khuôn `claude/duyet_KHDOI1_K8.py` —
  có thể đã xoá khỏi Project; lấy trong git log kho: commit "PHIEU: KH-DOI-1 - chu quan tra loi Q1/Q2 27.11"), không chỉ gõ câu cho máy.
- **Thử MỌI script trên GitHub giả trước khi gửi:** `git init --bare <tmp>/gh/tuquyduong/APP-KH.git` (đường dẫn phải chứa `tuquyduong/APP-KH`), `git push` các ref THẬT vào đó,
  `symbolic-ref HEAD refs/heads/main`, clone vào `<tmp>/home/APP-KH` (đặt `user.email` / `user.name`), chạy `HOME=<tmp>/home python3 <bản chép>.py` (chép script ra file khác — script tự xoá).
  Giả lập GitHub gộp PR bằng `merge --no-ff -m "Merge pull request #N from tuquyduong/viec/<MÃ>"`. Chạy lại lần 2 phải ra "XONG TỪ TRƯỚC". Thử push hỏng: hook `pre-receive` `exit 1`.
  Sau đó chạy cổng `tinh` + `chay` trên nhánh kết quả; script đổi tệp chung → `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js` trên cây kết quả.
- **Khuôn script ở Project** (copy rồi sửa, đừng viết lại): `claude/xong_MK1_MUA2.py` (MỚI NHẤT 01.12: chỉ ghi xong NHIỀU việc + thêm việc chờ + sửa CLAUDE.md có vân tay + chép thư
  + bàn giao, không mở nhánh), `claude/xong_TOPPING1_mo_MK1_MUA2.py` (ghi xong + mở NHIỀU việc + chép hợp đồng POS + nhúng phiếu & ảnh, commit "PHIEU: <MÃ>" từng nhánh),
  `claude/gop_MUA2_sau_MK1.py` (MỚI NHẤT cho "gộp main vào nhánh có xung đột": nhúng tệp đã giải, kiểm vân tay cây trừ `viec/`, sửa SỐ CA ở `bang_chung_do.txt`, HEAD ĐÃ KIỂM =
  commit gộp, commit trạng thái chỉ đổi `viec/`), `claude/mo_KHTOPPING1.py` (mở MỘT việc). Tệp nhúng: zlib + base64 + vân tay sha256[:12]. Commit gộp của PR: tìm commit
  `--merges` có `^2` = đầu nhánh chat đã soát.
- **Soát cuối** (trước khi bảo chủ quán Merge): thư mục có `goc/` (main = base PR, `npm ci` một lần) + `pr/` (nhánh, chép `node_modules`) →
  `node goc/tu_chay/cong.js tinh pr <BASE> <HEAD> viec/<MÃ>` và `KHONG_TRINH_DUYET=1 node goc/tu_chay/cong.js chay …` (chạy nền, ~5 phút / nhánh); gộp thử
  MỌI nhánh đang mở theo thứ tự định gộp; `NODE_PATH=$(npm root -g) LUU_ANH_DIR=<thư mục> node kiem_tra_truoc_khi_giao.js --day-du` CÓ Chromium **trên CÂY GỘP** (~20 phút, chạy nền);
  chạy MỌI `cong_cu/thu_*.js` có `LUU_ANH_DIR` trên gốc → so từng ảnh gốc ↔ gộp (màn NGOÀI phạm vi đổi → KHÔNG ĐẠT; vệt sáng / nút gạt / đồng hồ đếm ngược đang chạy = chấp nhận);
  đọc diff (màn tiền: chỉ đổi chữ, không đổi logic); xem ảnh `viec/<MÃ>/so_anh/`. Máy KHÔNG được `git merge`. Playwright toàn cục: `NODE_PATH=$(npm root -g)`, trình duyệt ở `/opt/pw-browsers`.
  `git merge-tree` sạch ≠ bài thử xanh (THE-3 16.11) — luôn `--day-du` trên cây gộp. Chép hợp đồng mới có thể làm đỏ bài thử GHIM bản cũ; bài `thu_KHADMIN1` A1 ghim
  `HOP_DONG_API_ND.md` v1 (sha 836eb6ba…) — lần chép hợp đồng ND kế tiếp phải sửa bài đó cùng lúc.
- Luật cổng hay vấp: A7 (phiếu chỉ đổi ở commit "PHIEU: <MÃ>"), A11 (bài sửa phải đỏ trên gốc), A16 (SỐ CA theo `KHONG_TRINH_DUYET=1`, ở head), **A19** (`HEAD ĐÃ KIỂM: <SHA>` ĐẦU DÒNG,
  là dòng cuối có dạng đó; commit gộp main sau lần kiểm cũ cũng tính là đổi code; commit chỉ đổi `viec/<MÃ>/` sau đó thì được). **"## Bài thử cũ sửa"**: cổng chạy BẢN GỐC bài cũ trên code PR
  và đòi XANH — bài cũ đỏ trên PR thì KHÔNG dùng mục này (sẽ đỏ A11), sửa thẳng bài cũ. Commit gộp sửa / đổi số ca bài thử CHUNG → A16 đòi dòng `SỐ CA <bài>: <N>` trong
  `viec/<MÃ>/bang_chung_do.txt` của NHÁNH ĐANG PR (17.11, 01.12). Luôn chạy cổng `chay` trên GitHub giả SAU script gộp.
- Hai việc song song cùng THÊM vào tệp chung (api.js, danh sách mã lỗi, main.jsx, bài thử ghim api.js) → luôn xung đột dù "chỗ chung" đã ghi trong phiếu — chấp nhận, chat gộp bằng script.
- **Bộ kiểm cửa mạng (16.11)** trong `kiem_tra_truoc_khi_giao.js` — đọc mã NHƯ LÚC CHẠY (esbuild: bỏ chú thích, ghép sẵn chữ hằng, chuẩn hoá `window['fe'+'tch']`):
  K0 đọc được; K1 mạng (fetch / XHR / sendBeacon / WebSocket / EventSource / import()) chỉ ở `src/api.js`; K1b api.js đúng 2 lối fetch (`goi` → /api/kh, `goiKho` → /api/nd);
  K2 chữ "api" đứng riêng chỉ trong `/api/kh` ở `dinhDang.js` và `/api/nd` ở `noiDung/khoNoiDung.js` + `noiDung/nd.js` (`CHO_API`); K2b `goiKho` chỉ kho nội dung dùng;
  K2c không dựng chữ kiểu giấu (ngoại lệ `CHO_GIAU`: decodeURIComponent ở duongDan.js); K8b lời gọi kho viết thẳng + có trong `HOP_DONG_ND_MAY_DOC`; K2d (`--day-du`) bản dựng `dist/`
  chỉ chứa /api/kh + /api/nd. Thêm cửa / lối / dời tệp = chat sửa `CHO_API` / `SO_LOI_MANG_API` / `CHO_GIAU`.
  **K8:** cửa ĐÃ HẸN của POS nằm trong hằng `DA_HEN_POS` viết thẳng trong bộ kiểm (nguồn = thư POS); K8d đỏ khi cửa đó đã vào hợp đồng → gỡ khỏi `DA_HEN_POS`.
- **K9 "màu chỉ từ demo"**: so theo GIÁ TRỊ kể cả độ trong với `thiet_ke/app_kh_demo.html`; ngoại lệ chỉ qua `DUYET_NGOAI_DEMO`. Thiết kế mới: chat kiểm màu bằng đúng thuật toán đó
  TRƯỚC khi đưa máy (hàm `docMau`). `transparent` và `opacity` không bị K9 đếm.
- **K10 "chữ cứng chỉ được giảm"** (`cong_cu/no_chu_cung.txt`, `cong_cu/ha_no_chu.js`): tệp hết chữ GIỮ dòng số 0. Giải xung đột: số nợ = số đếm thật bằng bộ đếm của main.
- **CSS là toàn cục** (một gói): tên lớp mới phải có tiền tố riêng của màn / khối; bài canh A1 (KH-SUA-1) "lớp gốc `.X{` không định nghĩa ở ≥ 2 tệp .css không phải `demo*`".
- **Luật "Thêm gì cũng phải sửa được ở /admin"** (CLAUDE.md §11): mọi chữ / ảnh / nút / danh sách / khối mới khai mục danh mục `src/noiDung/nd/<nhóm>.js` NGAY; soát cuối thiếu là KHÔNG ĐẠT.
  Ngoại lệ chủ quán chốt: khối chỉ hiện khi POS cài (topping, ghi chú nhanh) không cần công tắc `hien.*`; vòng xoay chờ không có nút tắt.
- **Câu ưu đãi lấy từ POS**: App KHÔNG tự ghép câu "giảm gì / ưu đãi gì" — hiện nguyên `mo_ta` POS.
- KHÔNG sửa kho POS. Cần POS → `claude/YEU_CAU_APPKH_GUI_POS_<ngày>.md` (Project; chủ quán dán vào chat POS: "Đọc file Project claude/YEU_CAU_APPKH_GUI_POS_<ngày>.md … trả lời bằng
  file TRA_LOI_POS_<ngày>.md trong Project."); POS trả `TRA_LOI_POS_<ngày>.md` → chép vào `thiet_ke/trao_doi/` ở script kế tiếp.
- Việc dính dịch vụ ngoài (Ahamove…) → chờ POS / chat THỬ AHAMOVE thử thật rồi mới viết phiếu (bài học 01.12: phiếu MUA-2 soạn trước khi thử, ô "Số nhà, hẻm" → ghi chú là sai nghiệp vụ).
- Muốn xem giao diện trước khi làm → dựng MỘT trang HTML (Artifact) "Hiện tại | Đề xuất" từng màn, lật qua lại trên điện thoại, **câu hỏi + lựa chọn NGAY DƯỚI ảnh liên quan**
  (không dồn cuối trang), KHÔNG dùng bảng thiết kế Design. Ảnh chụp từ App THẬT + POS giả: công cụ `claude/chup_MK_GIAO.js` (mới nhất; khuôn `chup_DOI1.js`). Trang đã duyệt → bản gọn
  vào `viec/<MÃ>/ban_thiet_ke.html` / ảnh webp `viec/<MÃ>/anh/`.
- Project gần đầy — chỉ lưu bàn giao, phiếu / script đang dùng, thư. Chị muốn: "hệ thống thông minh, code chuẩn, đơn giản, không lằng nhằng"; màn càng ít nút càng tốt;
  giao diện vừa khít điện thoại / máy tính bảng / máy tính.

## Tình trạng 01.12.2026 11:00 — APP-KH main **9e085cc**
| PR | Việc | Gộp | Ghi chú |
|---|---|---|---|
| #49 | KH-TOPPING-1 | da42090 | topping + ghi chú nhanh + ảnh món POS (`duongAnhMon`, ghép gốc `VITE_POS_API`). Sổ v72 (script `xong_TOPPING1_mo_MK1_MUA2.py`, main 1d95948) |
| #50 | KH-MK-1 | a6156f6 | đăng nhập mật khẩu, máy nhớ số `kh_sdt_may`, tạo mật khẩu bắt buộc sau mã, `/taikhoan/matkhau`, PIN bắt buộc sau nạp đầu. Đầu nhánh 09ee5ec (HEAD ĐÃ KIỂM 950b977), soát độc lập vòng 3 ĐẠT |
| #51 | KH-MUA-2 | 9e085cc | giao Ahamove ("Ahamove hiểu là" + "Đúng địa chỉ này"), thẻ tài xế 20 s. Script `gop_MUA2_sau_MK1.py`: PHIEU (+4 tệp Phạm vi) + gộp main (MK-1) 13d5c3f + HEAD ĐÃ KIỂM → afcf5d4 |

- **Chat soát cuối 01.12 ĐẠT:** cây gộp main + MK-1 + MUA-2 `--day-du` Chromium **75 · 0**; so 255 ảnh với main: chỉ Thanh toán (Giao tận nơi mở), Tài khoản (Mật khẩu & mã PIN),
  vệt sáng. Cây main 9e085cc (trừ viec/) = đúng cây chat đã kiểm (vân tay `git ls-tree origin/main | grep -v "	viec$" | sha256sum` = 7316ba6809e39d40).
- Ảnh `pin-bat-buoc_*.png` của thu_KHMK1 thấy màn "Đã nạp" mất kiểu — KHÔNG phải lỗi App: khung thử thu_KHMUA1b / KHMK1 chỉ nạp CSS ở `main.jsx` → KH-THU-2.
- **Script `claude/xong_MK1_MUA2.py`** (01.12, chủ quán chạy): sổ v72 → **v73** — MK-1 + MUA-2 xong; thêm **KH-MUA-3** (Opus [T], chờ thư POS, hạn 04.12) + **KH-MK-2** (Opus, sau khai
  trương); KH-SUA-2 thêm (19)–(23); KH-THU-2 thêm khung thử nạp CSS trang; quyết định 01.12; **CLAUDE.md §8 thêm ngoại lệ `kh_sdt_may`** (chủ quán 01.12 chọn a); chép thư POS 30.11c, d
  + thư App 01.12 vào `thiet_ke/trao_doi/`; bàn giao này vào `thiet_ke/BAN_GIAO_CHAT_APPKH.md`. Thử GitHub giả: XONG / XONG TỪ TRƯỚC / chưa gộp MUA-2 → DỪNG / push hỏng rồi chạy lại → XONG /
  CLAUDE.md lệch → DỪNG; bộ kiểm `KHONG_TRINH_DUYET=1` trên cây kết quả 72 · 0.
- POS: main **7e14544**, PHIEN_BAN **24**. Chờ **v25 ANH-MON-2** (ảnh 1000×1000 + `co_pin` ở `GET /toi`) — App KH-MK-1 đã đọc `co_pin` nếu có; trước v25: khách ĐÃ có PIN
  mà nạp tiền vẫn thấy bảng "Đặt mã PIN cho ví" (gõ 2 lần → POS báo CAN_PIN_CU → bảng đóng êm, PIN cũ giữ). v25 gộp là tự hết; chép hợp đồng v25 + kiểm thử lúc đó.
  KHO-MON-1 (thư 30.11d): topping bán riêng `nhom_ten` "Topping" — App không đổi.

## Việc tiếp (theo thứ tự)
1. **Chủ quán chạy `claude/xong_MK1_MUA2.py`** (nếu chưa — xem "Bắt đầu chat mới" bước 1).
2. **Thử tay KH-MK-1** (chủ quán, điện thoại, sau khi Cloudflare dựng main ~5 phút): số mới → "Nhận mã qua Zalo" → mã → "Tạo mật khẩu" → iPhone hỏi lưu → Lưu → Đăng xuất →
   vào lại: màn hiện số che + chạm ô mật khẩu → chọn tài khoản → Face ID → Đăng nhập → Ưu đãi › Ví → nạp 10.000đ lần đầu → màn "Đã nạp" hiện bảng "Đặt mã PIN cho ví" → đặt PIN.
   Android: bảng PIN đang hiện mà bấm Back của máy → bảng phải còn (Chrome có thể bỏ qua mục đệm — nếu thoát được, vào lại Ví phải hỏi PIN lại).
3. **KH-MUA-3** khi POS trả lời thư 01.12 (`claude/YEU_CAU_APPKH_GUI_POS_01122026.md`, chủ quán gửi 08:45): soạn phiếu + script mở việc. Đã có **báo cáo thử geocode**
   `claude/BAO_CAO_THU_GEOCODE.md` (chat THỬ AHAMOVE 01.12 09–10h): dạng (a) `<số nhà, ngõ / ngách, đường>, <Phường / Xã MỚI>, Hà Nội` ghim đúng **7/7**; (b) phường + quận CŨ 5/7
   (một ca bị đẩy ra 13 km → POS chặn "Quá xa" → mất đơn); (c) không phường 6/7; thiếu số nhà lệch 0,5–1,1 km; tầng / tòa nhét đầu chữ không làm sai ghim; **"Ahamove hiểu" chỉ lặp lại
   chữ gửi** → dấu hiệu duy nhất là km → nút "Xem chỗ ghim" (cần `toa_do`) càng quan trọng; POS không chặn thiếu số nhà → App tự kiểm ô số nhà. Câu 2 (`toa_do`) + câu 3 (mã cảnh báo)
   chờ POS. Phiếu: danh sách 126 xã / phường Hà Nội MỚI + tên cũ để lọc (nguồn chính thức NQ 1656/NQ-UBTVQH15 16.06.2025 — kiểm kỹ, tách phường cũ bị chia nhiều nơi: gõ tên cũ ra
   NHIỀU phường mới cho khách chọn); `dia_chi` dạng (a); "Xem chỗ ghim" nếu có `toa_do`; mã cảnh báo; nhớ 3 địa chỉ = các ô (địa chỉ cũ chỉ chữ → điền vào ô số nhà, bắt chọn phường);
   ô "Tòa, tầng, phòng" → `giao.ghi_chu`; gom 3 việc nhỏ MUA-2 câu 4 (ô địa chỉ giữ chữ khách gõ sau "Đúng địa chỉ này"; đồng hồ chờ lượt không tự tắt; mã giao lạ hỏi lại 20 s không dừng).
   Có thể cần trang thiết kế nhanh (Artifact, `claude/chup_MK_GIAO.js`). Trước khai trương T7 05.12 — hạn máy 04.12.
4. Thử tay giao hàng (sau MUA-3): đơn giao nhỏ trả QR → quầy gọi tài xế → App thẻ tài xế + nút Gọi → đã giao → đơn sau thấy chip địa chỉ.
5. Còn treo: ảnh món khung chuẩn ở chat tạo ảnh (2s nền); KH-CAI-1 (video PiP — chờ chủ quán quay màn hình + chọn giọng); thử tay D6 (**nhắc 02.12 9:00**); sau khai trương: KH-SUA-2,
   KH-DOI-2, KH-MK-2, KH-THU-2, KH-IOS-1 (NHẮC khi xong App — mục dưới).

## Quyết định gần đây (đủ ở `thiet_ke/QUYET_DINH_APPKH.md`)
- **01.12:** giữ số trên máy sau Đăng xuất (`kh_sdt_may`) — CLAUDE.md §8 ghi ngoại lệ; Lịch sử đơn KHÔNG hiện "Phí giao"; địa chỉ giao bỏ ô Quận (126 xã / phường mới), số nhà + ngõ
  luôn trong `dia_chi`, "Xem chỗ ghim"; Face ID tự vào App + passkey → KH-MK-2 SAU khai trương (App giữ đăng nhập 90 ngày nên lợi ích nhỏ; dò "vừa tự điền" trên iPhone không chắc →
  dễ gửi 2 lần). Hướng dẫn khách: tạo mật khẩu → iPhone hỏi "Lưu mật khẩu?" → Lưu; lần sau chạm ô mật khẩu → chọn tài khoản → Face ID → Đăng nhập; không hỏi lưu thì
  Cài đặt › Chung › Tự động điền & Mật khẩu; mở App trong Zalo thường không tự điền → mở từ màn hình chính / Safari.
- **30.11:** topping `topping_toi_da_phan` POS (mặc định 10, 1–20); MK + Giao bản 2 "1a…7a"; Ahamove không có API gợi ý → bỏ cách gợi ý; cho MUA-2 sửa thêm 4 tệp.
- **29.11:** MỘT ảnh vuông / món lưu ở POS, quầy + App dùng chung, ảnh tĩnh; topping bán riêng như món thường; khai trương T7 05.12.
- **28.11:** không bắt cài App; video nổi (PiP) hướng dẫn cài iPhone; App Store → KH-IOS-1 sau khi xong App.
- Cũ hơn (26.11 về trước): Đổi điểm trên App (công tắc `hien.dq` TẮT tới khi POS gộp DOI-DIEM-1); vòng xoay chờ kiểu B (không nền / không mờ); thẻ không trả bằng số dư; câu ưu đãi từ POS;
  nội dung sửa ở /admin (Lưu nháp → Cập nhật toàn bộ); sao lưu lưu hết về Drive.

## NHẮC KHI XONG APP (chủ quán dặn 28.11 16:21 — chat PHẢI nhắc khi các việc App KH trong sổ đã xong hết)
**Đưa App lên App Store (iPhone).** Phân tích 28.11:
- Lý do: khách đa số là phụ nữ, muốn khách TỰ cài để lan qua mạng xã hội; App web trên iPhone phải 5 chạm (≡ → Chia sẻ → Xem thêm → Thêm vào Màn hình chính → Thêm),
  Apple không cho rút ngắn. App Store = "Nhận" + xác nhận + dải mời Smart App Banner trên Safari + tìm được trên App Store + thông báo đẩy.
- Cách làm đề xuất (**KH-IOS-1**): BỌC App web hiện có thành App iOS (Capacitor), thêm thứ web không có để qua luật 4.2 của Apple: **thẻ hội viên trong Ví Apple**, **thông báo
  đẩy** (đơn sẵn sàng, nhắc uống trà), **Face ID**, **chạy khi mất mạng**. Nội dung vẫn từ web → sửa nội dung không phải chờ Apple duyệt lại.
- Bắt buộc: nút XOÁ TÀI KHOẢN trong App (cần POS làm cửa), chính sách riêng tư, trang hỗ trợ, tài khoản thử cho người duyệt; lời lẽ sức khoẻ tránh "chữa bệnh"
  (ghi "tham khảo dưỡng sinh"); thẻ hội viên / nạp ví = mua đồ uống thật → thanh toán ngoài Apple được.
- Tài khoản: Apple Developer **cá nhân** (hộ kinh doanh không phải pháp nhân), 99 USD/năm, người bán hiện TÊN CHỦ QUÁN. Dựng / nộp App cần Mac → thuê máy macOS trên GitHub Actions.
- Ước tính ~4–6 tuần (đăng ký 1–2 ngày · làm 2–3 tuần · Apple duyệt 1–2 tuần, có thể bị trả về 1–2 lần). Rủi ro chính: Apple từ chối "web bọc lại" (4.2).
- Android: giữ App web (cài 2 chạm); KHÔNG lên CH Play lúc đầu (tài khoản cá nhân Google mới phải chạy thử kín ≥ 12 người × 14 ngày).
- Đã xét và KHÔNG làm: viết lại hẳn bằng iOS — chỉ xét lại khi có vài nghìn khách dùng đều (khi đó React Native).
- Kế hoạch đã có ở memory dự án (`areas/app-ios.md`: tài khoản Claude riêng, kho APP-KH-IOS, bắt đầu sau khai trương). Khi nhắc: hỏi lại + soạn kế hoạch KH-IOS-1 + thư POS
  (cửa xoá tài khoản, gửi thông báo đơn sẵn sàng).

## Chủ quán đang nợ / cần làm
- (01.12) Chạy `claude/xong_MK1_MUA2.py` ở Shell Replit POS. Thử tay KH-MK-1 (Việc tiếp 2).
- (01.12) Thư `claude/YEU_CAU_APPKH_GUI_POS_01122026.md` đã dán vào chat POS 08:45 — chờ POS trả lời câu 2–3. Cho chat THỬ AHAMOVE một địa chỉ thật gần quán (#7) nếu muốn đủ 8/8.
  POS màn Bán hàng (Chrome máy quầy): giỏ còn 1 Cà Phê Đen chưa thu tiền của lượt thử geocode → bấm "Xoá hết" trước khi bán.
- (02.12 9:00) Thử tay D6 (vòng xoay / Giỏ +/− / Theo dõi đơn không nháy) khi POS bán hàng được.
- KH-CAI-1: quay màn hình một lượt cài App trên iPhone + chọn giọng đọc.
- Sao lưu: còn tạo `KHOA_GITHUB` (khi nhật ký báo tải mã nguồn thiếu).
- Gói Render / Turso trả phí: chủ quán tự bấm khi sẵn sàng (POS đề xuất Render Starter + Turso Developer, giữ Virginia).
- Chọn **mẫu voucher khách mới** trong Cài đặt POS (chưa chọn → `UU_DAI_CHUA_CO_MAU`).
- POS › Cài đặt › Hạng thành viên: ▲▼ Kim Cương lên trên cùng (rồi Hạng vàng), tắt Hạng Ruồi (thử), nhập Quyền lợi từng hạng, đặt % và giá gói thật.
- Gắn tên miền **tuquyduong.com** vào Cloudflare Pages (KH-CF-1) — dán địa chỉ vào Cài đặt hoá đơn POS khi xong.
- Xác minh hồ sơ Google khi biển hiệu lắp xong (`claude/HUONG_DAN_XAC_MINH_GOOGLE.md`). Số điện thoại / Zalo / email hỗ trợ (mục Hỗ trợ đang ẩn vì trống).
- Kết nối Google Drive cho chat (tài khoản Google của quán) để tải các trang thiết kế lên `TQD-SAO-LUU/App KH/Thiet ke/`; bật xác minh 2 bước cho tài khoản Google của quán.
- Tạm ĐỪNG đổi tên ngày lễ / Tết ở /admin (lỗi KH-SUA-2 (1)).
- Thử tay còn treo: Mã thành viên quét ở quầy; Xe cộ / Uống thuốc / Chu kỳ / Văn khấn; KH-TOPPING-1 (ảnh Cà Phê Đen ở Menu; món có topping ×2 + "Ít đá" → giỏ đúng; đơn QR nhỏ quầy
  thấy đúng topping + ghi chú).

## Sao lưu (tình trạng 16–17.11)
- Apps Script "TQD Sao Lưu Tự Động" — **App giữ mã**, bản 2.3 = Project `claude/TQD_Sao_Luu_Tu_Dong_ban2.gs` = kho `thiet_ke/sao_luu/TQD_Sao_Luu_Tu_Dong.gs`. Drive `TQD-SAO-LUU`:
  `App KH/{Noi dung, Ma nguon, Thiet ke}`, `POS/{Du lieu, Ma nguon, Thiet ke}`, Sheet "Nhat ky sao luu". Khoá ở Thuộc tính tập lệnh: `KHOA_ND`, `KHOA_POS` (đã dán 17.11),
  `KHOA_GITHUB` (chưa). Công cụ thử: `claude/cong_cu_chat_thu_saoluu.js` → "37 đạt · 0 hỏng". Khôi phục nội dung App = /admin › Nhập toàn bộ.

## Ý tưởng chờ quyết
- Giao diện theo dịp lễ (15.11): đổi BÊN TRONG App (không đổi biểu tượng PWA), "Lịch dịp" + bộ trang trí nhỏ sửa ở /admin; dịp gần: Noel 25.12, Tết dương 1.1, Tết Nguyên Đán 2027.
- Hiện ưu đãi khách mới TRƯỚC khi nhận → xin POS mở `mo_ta` của mẫu khách mới (cửa công khai) — chưa đưa vào thư nào.
- Zalo OA của quán (menu OA mở App, tin nhắc qua OA); Zalo Mini App sau khai trương.

## Ghi chú kỹ thuật cho việc sau
- KH-ND-3c: `kh_chuong_trinh` ngoài `luuMay.js`, không hạn dùng — chấp nhận. `kh_sdt_may` ngoài `luuMay.js` (CLAUDE.md §8 ngoại lệ 01.12).
- Đề xuất bộ kiểm K11 (đường dẫn ảnh `/anh/…` viết thẳng ngoài `src/noiDung` "chỉ được giảm") + cổng so `no_chu_cung.txt` với gốc nhánh; khuôn lỗi "một khoá nút chỉ dùng cho một việc";
  mở rộng bài canh trùng lớp sang bộ chọn có đuôi `.x:hover` + đối chiếu `demo*.css`; THE-3: thử CSS chép nguyên với dữ liệu dài hơn mẫu — gom một việc khung sau.
- KH-THU-2: bài thử không phụ thuộc lịch sử git (`thu_KHND3e` đỏ 2 ca khi kho mở NÔNG — máy phải `git fetch --unshallow`); khung thử thu_KHMUA1b / KHMK1 nạp CSS trang.
- Bài học máy đề xuất (chưa vào KHUON_LOI.md — bộ khung đóng băng tới khai trương): hàm gộp dòng gộp trên cả danh sách; chữ POS App tách phần phải chịu dấu phẩy; đẩy mục lịch sử đệm
  để giữ Back thì PHẢI gỡ khi rời bằng đường khác (một móc chung `dungGiuBack`); mỗi mã VIEC_LOI có ca trình duyệt cho MỖI cửa trả mã đó; mỗi vòng sửa có mục riêng ở bang_chung_do.txt.
- Sandbox của chat: thư mục nháp mất khi phiên kết thúc — script / phiếu / thư lưu ở Project `claude/`; trang thiết kế là Artifact (đọc lại bằng Artifact `read`). Trang thiết kế gần:
  MK + Giao https://claude.ai/artifact/7WUrnxt7inTJEvJGLR9EWG · Topping https://claude.ai/artifact/UutQwkDSG71PQ7jB7knxxZ · Đổi điểm https://claude.ai/artifact/6Wpx3HESda2GE9uHEm43wf ·
  Cài App https://claude.ai/artifact/8TFeYMBxhQXquLghdmvWYa.

## Lịch sử ngắn (chi tiết: sổ việc ghi_chu + git log)
- 16–17.11: ADMIN-1 #41, SUA-1 #40, QC-1 #39, THE-3; VC-2 #43 → gộp vào NAP-1 → #44 (main 26cb821).
- 18–26.11: NHANH-2 #45 (vòng xoay kiểu B; main e96671b). 27.11: HUY-1 #46 (0063091); K8 "C sửa" cho DOI-1.
- 29.11: NHOM-1 #47 + DOI-1 #48 (main bf42bd1, sổ v70); 30.11: TOPPING-1 #49 (sổ v72, mở MK-1 + MUA-2); 01.12: MK-1 #50 + MUA-2 #51 (main 9e085cc, sổ v73).
