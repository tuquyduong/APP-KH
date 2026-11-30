# KH-TOPPING-1 — kế hoạch

Code đã đọc: `src/gio.js` (giỏ: `sach`, `themMon`, `chenDong`, `boDongDaGui`, `giaHinhDung`), `src/datDon.js` (`dongGui`, `docBaoGia`, `docDon`, `monDatLai`),
`src/menuLoc.js`, `src/dungMenu.js` + `src/menuLuu.js` (menu = toàn bộ trả lời `/menu`; bản lưu chỉ giữ `data`), `src/components/MonO.jsx` (`AnhMon` — MỘT chỗ vẽ ảnh,
dùng ở MonO / TrangMon / GioHang / KeHoach / TienIch), `src/pages/{TrangMon,GioHang,ThanhToan,TheoDoiDon,Don,MonTheoDuong}.jsx`, `src/App.jsx`,
`src/kiemKhop/canTuPos.js`, `src/noiDung/nd/{menu,donHang,khungChung}.js`, hợp đồng v21 (Ghi chú v20 / v21, Đặt đơn v5), demo dòng 1045–1075 + 3448–3456.

## Phần A — dữ liệu (hàm thuần)
- **A1** `menuLoc.js`: `toppingCua(mon)`, `ghiChuNhanh(mon)`, `toiDaPhan(dl)`, `duongAnhMon(mon, goc)`, `monChoTrang(mon, dl)` (thêm `tops` = toppingCua + `anh` của món
  `nhom: "topping"` cùng tên, `toiDa` = toiDaPhan).
  - Chỗ giữ `topping_toi_da_phan`: `dungMenu.js` đã giữ NGUYÊN trả lời `/menu` trong `dl` → đọc `menu.dl.topping_toi_da_phan`; `menuLuu.js` thêm trường này vào bản lưu
    (không thì lúc hiện bản lưu App mất giới hạn). Không thêm kho / hook mới.
  - Trang món cần `toiDa` + ảnh topping (cần cả menu), nhưng `MonTheoDuong.jsx` NGOÀI phạm vi → App.jsx truyền `mon = monChoTrang(món, menu.dl)` (useMemo); TrangMon
    đọc `mon.tops`, `mon.toiDa`. PA B (context mới / sửa MonTheoDuong) dài hơn hoặc ngoài phạm vi.
- **A2** `gio.js`: `sach` giữ `topping` sạch (`ma` chuỗi khác rỗng, `so_phan` nguyên 1…99, bỏ trùng mã, ≤ 10; rỗng → bỏ trường); `khoaDong(d)` = JSON [ma, ghi_chu,
  topping xếp theo mã "ma:so_phan"] — MỘT hàm so dòng cho `themMon` / `chenDong` / `boDongDaGui` / khoá React (GioHang). `themMon(gio, ma, so, ghiChu, topping)`.
  Thêm `boTopping(gio, i, ma)` (nút "Bỏ topping này", gộp dòng giống hệt), `boToppingKhongCon(gio, ds)` → `{ gio, bo }` (C4 mã không còn), `trangThaiDong` thêm
  `topHet[]` (topping `con_hang:false`) + `conBan` false khi có topping hết / không còn.
- **A3** `GHI_CHU_TOI_DA` 200; `ghiChuNhanhCo(o, chu)` / `doiGhiChuNhanh(o, chu)` (thêm ", " — không đủ chỗ thì giữ nguyên; bỏ đúng phần chữ đó).
- **A4** `giaHinhDung(mon, hangToi, so, topping = [], hangTop = () => hangToi)` — `(giá ly + Σ giá topping theo hạng × so_phan) × so`. `hangTopCua(tt, maGv, hangToi)` →
  hàm (topping nằm trong Giờ vàng đang chạy → `null` = giá gốc như món; còn lại hạng khách).

## Phần B — gửi / đọc POS (`datDon.js`)
- B1 `dongGui`: có topping → thêm `topping: [{ ma, so_phan }]`; không → y cũ.
- B2 `toppingDong(x)` (hàm chung) đọc `topping[] { ma, ten, so_phan, thanh_tien }`; `docBaoGia` thêm `dong[] { ma, soLuong, thanhTien, topping }`; `docDon` mon thêm `topping`.
- B3 3 mã lỗi vào `LOI_DU_PHONG` + `loi.*` ở `khungChung.js`. `HET_HANG` mã topping: `monLoi { ma }` của App giữ nguyên; GioHang đánh dấu TOPPING khi `ma` nằm trong
  topping của dòng, đánh dấu DÒNG chỉ khi `ma` = mã món của dòng. ThanhToan: tên kèm lời POS tìm cả trong topping.
- B4 `monDatLai`: mang `topping` của dòng cũ, chỉ mã còn trong `toppingCua(món hôm nay)`.

## Phần C — màn
- C1–C3 TrangMon: khối "Thêm topping" (`top-head`, `tgrid pick`, `tcard`, `tq`, `tstep`), hàng ghi chú nhanh (lớp `gcn` trên `pf-chips`), nút thêm cộng topping.
- C4 GioHang: dòng `+ Táo đỏ ×2 · Kỳ tử ×1`, dòng đỏ "Hết …" + nút "Bỏ topping này"; bỏ mã không còn + chữ nhắc một lần; khoá dòng = `khoaDong`.
- C5 `DongTopping` (export ở `HoaDonKhach.jsx`) dùng ở Thanh toán (BangTien nhận `dong` — chỉ hiện khi báo giá CÓ topping; không topping thì Thanh toán như cũ),
  TheoDoiDon + Don.jsx (danh sách khi không có `hoa_don`). `HoaDonKhach` (tờ `hoa_don[]` POS dựng sẵn) không đổi: hợp đồng v20 chưa ghi dòng topping trong `hoa_don`,
  App không tự ghép → ghi Phát hiện.
- C6 `AnhMon({ mon, s, phu })`: ảnh POS → ảnh nội dung cũ → biểu tượng; `phu` = phủ kín ô (Menu, Trang món, Giỏ); lỗi → nhớ URL hỏng trong lượt chạy, rơi xuống mức sau.
  CSS `.anh-pos` ở `topping.css` (nhập 1 lần ở `main.jsx`). `public/sw.js` không đổi.
- C7 chỉ ca thử. C8 `canTuPos.js` dòng topping. C9 danh mục.

## Ước lượng
| Phần | PA chọn (dòng) | PA B | Rủi ro |
|---|---|---|---|
| menuLoc + menuLuu + App | ~45 | context mới ~70 + sửa MonTheoDuong (ngoài phạm vi) | món đổi danh tính mỗi lần menu đổi — TrangMon giữ state theo `key` cũ (đã như hôm nay) |
| gio.js | ~55 | sắp xếp topping khi lưu (ít hơn 3 dòng nhưng mất thứ tự khách chọn trên màn) | so dòng sai → hai dòng / gộp nhầm (đột biến) |
| datDon.js + dinhDang | ~25 | — | gửi `topping: []` (đột biến) |
| TrangMon | ~70 | component riêng ~90 | — |
| GioHang + ThanhToan + đơn | ~55 | — | — |
| MonO ảnh | ~20 | — | ảnh nhấp nháy khi lỗi |
| topping.css | ~35 | — | K9 màu |
| nội dung + canTuPos | ~20 | — | — |
Tổng app ~300 (ngân sách ~260 + 60 CSS — trong 1,5 lần).

## Ca thử (cong_cu/thu_KHTOPPING1.js) ↔ nghiệm thu
| Nghiệm thu | Ca |
|---|---|
| A1 | toppingCua (bỏ thiếu ma/ten, gia âm/chuỗi; không mảng → []), ghiChuNhanh (cắt, bỏ rỗng, bỏ trùng, giữ thứ tự), toiDaPhan (3 · null · 0 · "3" · 1.5 · thiếu · 150 → 99), menuLuu giữ topping_toi_da_phan |
| A2 | khác thứ tự = 1 dòng; khác so_phan = 2 dòng; giỏ cũ đọc nguyên; sach bỏ topping xấu / > 10; chenDong, boDongDaGui cùng khoá; nguồn GioHang dùng khoaDong |
| A3 | GHI_CHU_TOI_DA 200; ghép thêm / bỏ / chạm 200 |
| A4 | giaHinhDung có topping + gia_hang + × số ly; topping Giờ vàng → gốc |
| B1 | dongGui có / không topping (không `topping: []`) |
| B2 | docBaoGia / docDon giữ topping; sai dạng → [] |
| B3 | loiTheoCode 3 mã; danh mục có loi.*; màn: HET_HANG mã topping đánh đúng dòng |
| B4 | monDatLai mang topping còn / bỏ topping không còn |
| C1–C3 | Chromium 360/390/430: 6 topping (1 hết), giới hạn 3 / null, ×3, + mờ, thẻ hết không bấm, ghi chú nhanh bật/tắt, giá nút |
| C4 | giỏ 2 dòng cùng món khác topping, dòng chữ topping, HET_HANG topping → "Hết …" + Bỏ topping này; mã không còn → bỏ + nhắc |
| C5 | báo giá có topping → Thanh toán hiện dòng topping + tiền POS; thân POST /don chứa topping; xem đơn có topping |
| C6 | duongAnhMon 7 ca; ảnh POS hiện Menu / Trang món / Giỏ; 404 → biểu tượng; sw.js không đổi |
| C7 | món nhom "topping" hiện như món thường |
| C8 | canTuPos dòng topping; thu_KHKHOP1 xanh |
| C9 | danh mục có khoá mới, kiemDanhMuc sạch, chiDuong menu.mon |
| POS cũ | v19 không topping, `anh: null` → như hôm nay |
Đường song song canh: Đặt lại (B4), hoàn tác xoá (chenDong), dọn giỏ sau trả (boDongDaGui), bản menu lưu (menuLuu), POS cũ. Luồng hợp lệ không bị chặn: món không topping thêm / đặt như cũ;
giỏ cũ đọc nguyên; topping `con_hang: null` vẫn chọn được.
D3 đột biến tay ≥ 10 ở `viec/KH-TOPPING-1/dot_bien_tay.js`.

## Soát kế hoạch (agent phụ chỉ đọc) — đã nhận
1. Ngoài phạm vi: không. KeHoach / TienIch chỉ gọi `AnhMon({ mon, s })` → giữ chữ ký cũ (không `phu` = ảnh tròn nhỏ như cũ).
2. Ngắn hơn: không có phương án ngắn hẳn; giữ `hangTopCua` (một hàm cho TrangMon + GioHang, tránh chép điều kiện Giờ vàng hai chỗ).
3. Thêm ca: C6 object-fit / lazy / decoding / alt (ca nguồn + ca màn đo rộng ảnh), C4 `duocThanhToan` chặn khi topping hết, C2 xoá tay → nút tắt, D1 đỏ trên gốc
   (`bang_chung_do.txt`), D3 liệt kê đủ 10 đột biến của phiếu ở `dot_bien_tay.js`, D4 ảnh ở `so_anh/`, D5 lệnh kiểm ghi `trang_thai.md`, D6 thao tác tay ghi `trang_thai.md`.
4. Đường song song thêm vào việc: `App.jsx` `datLai` (truyền `d.topping` vào themMon) + `themVaoGio(mon, so, ghiChu, topping)`; `ThanhToan.jsx` `tenGui` (lần gửi chưa rõ:
   kèm dòng topping); `GioHang.jsx` `giaHinhDung` truyền topping của dòng; `cart-thumb` có ảnh POS thì ảnh phủ đè nền (nền chỉ còn khi biểu tượng). `canTuPos` `don_chi_tiet`:
   không thêm `don.mon[].topping` (phiếu C8 chỉ đòi dòng `topping` + `menu_sp`).
