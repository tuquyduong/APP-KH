# KH-UI-4 — trạng thái

## Bước 1 — đối chiếu bản chụp (03.12.2026)
- Nhánh `viec/KH-UI-4`, cây sạch. `git fetch origin viec/KH-UI-4`: HEAD `c34d103` = FETCH_HEAD `c34d103` (bằng nhau, không kéo).
- `git log --oneline -3`:
```
c34d103 PHIEU: KH-UI-4
0393fdd TIEN-DO: mo lan A (chu quan 03.12 13:02, thu POS 03122026): KH-CAI-1 + KH-THU-2 + KH-CHU-MA-1 + KH-SUA-2 (Sonnet), KH-UI-4 (Opus); quyet dinh 03.12
c9bcaf1 TIEN-DO: mo KH-IOS-WEB-4 (Sonnet: chua vung tai tho phia tren trong App iPhone - bien CSS --an-tren, web khong doi; gop toi CN 06.12 cung WEB-1); quyet dinh 03.12
```

## Bước 3 — kế hoạch + soát kế hoạch
- `ke_hoach.md`. Agent phụ soát 4 câu → đã sửa theo: (1) dải báo đơn `.bao-don` (order:-1) nằm TRÊN thanh trên → `.mr-tren{order:-2}` + ca thử;
  (2) thanh Chế độ sửa `.cms-bar` treo cách đáy 86 px (thanh tab dưới đã ẩn) và giãn 1440 → hạ đáy 24 px, giữa, ≤ 760 + ca thử; (3) `/admin` chưa có ca → thêm ca
  `admin-1440`; (4) đổi cỡ 1023 ↔ 1024 → ca k5 đi 1440 → 390 → 1023 → 1024 → 1440. Bảng sửa `#sheetCms` theo luật chung ≤ 560 giữa màn (chủ ý, bảng nổi như mọi bảng).
  Agent gợi ý chân trang chỉ chữ tĩnh (bỏ giờ POS): GIỮ giờ POS vì mẫu có dòng giờ mở cửa và giờ là nhóm A (POS) — viết cứng thì sai khi quán đổi giờ (§11).

## Chạm file ngoài file mới (ngân sách phiếu)
- `src/App.jsx`: 3 dòng — 1 dòng nhập, `<ThanhTrenRong …/>` con đầu `.phone`, `<ChanTrangRong />` con cuối `.screens`.
- `src/main.jsx`: 1 dòng nhập `man_rong.css` (sau mọi CSS + App).
- `src/noiDung/nd/index.js`: 1 dòng nhập + `...MAN_RONG` cuối DANH_MUC.
- `src/components/ThanhTab.jsx`: `const CAC_TAB` → `export const CAC_TAB` (1 từ). NGOÀI chữ "chỉ thêm lớp mr-*" của ngân sách — lý do: thanh trên dùng CHUNG danh sách
  mục với thanh tab dưới (một nguồn, tiêu chí 4); chép mảng sang tệp mới là hai nguồn. Chat soát duyệt.
- `src/pages/*`, `src/components/*` khác: KHÔNG thêm lớp `mr-*` nào (bố cục chỉ bằng bộ chọn có sẵn `#home`, `.top-row`…).
- Số dòng: CSS 83 (ngân sách ~500) · JSX 45 + 3 + 1 (ngân sách ~120) · danh mục 17 · bài thử 354+ (~400).

## Nội dung sửa được (§11)
- Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin: nhóm `man: 'Màn rộng'` (`src/noiDung/nd/manRong.js`) — `hien.mr.tren`, `hien.mr.chan` (bật / tắt khối),
  `mr.chan.moTa`, `mr.chan.diaChi` (mặc định trống = ẩn), `mr.chan.gio.t`, `mr.chan.gio`, `mr.chan.cai.t`, `mr.chan.cai`; `mr.chan.gioPos` khoá 🔒 POS
  ("POS › Cài đặt › Giờ hoạt động"). Thanh trên dùng lại `tab.*`, `home.logo`, `mqr.tieuDe`, `brand.ten`, `tab.aria`. `kiemDanhMuc` sạch (bài thử).
- **Gắn manNhom khi gộp:** `src/noiDung/manNhom.js` chưa có ở nhánh này (chưa gộp `main`) → khi gộp, gắn nhóm `'Màn rộng'` vào tuyến `trangchu` (chân trang / thanh
  trên hiện ở mọi màn — chọn Trang chủ để "Chữ của màn này" tới được), bài `thu_KHADMIN2` sẽ đỏ nếu thiếu.
