# KH-THU-2 — kế hoạch

Chỉ đổi `cong_cu/**` + `viec/KH-THU-2/**`. Không đổi code App.

## A1 — B1 của thu_KHND3e không đọc git
- **A (chọn):** chép nguyên `src/datDon.js` ở hai commit (`fe752c3` "PHIEU: KH-ND-3e", `078c02c` "KH-ND-3e: …" cuối đụng datDon.js) vào
  `cong_cu/mau/KHND3e_datDon_goc.js.txt` + `..._cuoi.js.txt` (2 tệp, mỗi tệp 265 dòng). Bài tự dựng diff `-U0` bằng so dòng (LCS nhỏ / so tập dòng) → ~15 dòng bài thử; bỏ `spawnSync` + import `child_process`.
  Rủi ro: tự so dòng không giống hệt `git diff` — dùng phép đơn giản: dòng chỉ có ở gốc = "bỏ", dòng chỉ có ở cuối = "thêm" (đủ cho phép kiểm "mọi dòng bỏ có chữ / mọi dòng thêm là nd()").
- B: lưu sẵn diff 53 dòng (1 tệp ngắn). Bỏ: mất khả năng đối chiếu tên hàm / lời gọi api.js hai bản (ca 2 cần cả hai nguồn).
- Chọn A: ít cơ chế hơn, giữ nguyên ca (số ca không đổi).

## A2 — rà git trong cong_cu
`grep` thấy duy nhất `thu_KHND3e.js` (5 lời gọi). Tệp trợ giúp (`ha_no_chu.js`, `thu_KHMUA1b.js`) không gọi git. Bài mới K1(a) quét lại để khoá.

## A3 — khung thử nạp CSS như App thật
- **A (chọn):** thêm `cssNhuApp()` vào `thu_KHMUA1b.js` (export): `esbuild.build` ở `src` với entry `main.jsx`, loader css mặc định, `metafile`, `write:false`, plugin đánh `external` cho `url(/anh|/fonts…)` tuyệt đối trong CSS; trả `{ css, tep }` (`tep` = danh sách CSS esbuild đi qua theo thứ tự). `dungMay` dùng `css` này thay `cssTron` + đọc tay main.jsx. ~15 dòng.
- B: giữ đọc tay, thêm vòng quét `import` đệ quy. Dài hơn, vẫn lệch thứ tự → bỏ.
- Khung tự dựng App khác (KHADMIN1, KHCT1, KHDOI1, KHHANG2, KHHD1, KHKHOP1…) tự đọc main.jsx + nạp tay CSS trang: KHÔNG nằm trong `## Bài thử cũ sửa` của phiếu → không sửa (sửa là cổng A11 đỏ vì xanh trên gốc); ghi `## Phát hiện`.

## Ca thử (ánh xạ nghiệm thu)
| Nghiệm thu | Bài / ca |
|---|---|
| A1 | `thu_KHND3e` B1 (2 ca) chạy với `KHONG_TRINH_DUYET=1` trong cây không có `.git` — K1(b); số ca giữ nguyên (không đổi tên ca) |
| A2 | `thu_KHTHU2` (a): 0 lời gọi git / đọc `.git` trong `cong_cu/thu_*.js` + tệp nạp |
| A3 | `thu_KHTHU2` (c): `cssNhuApp().tep` ⊇ mọi `import '*.css'` của `src/**` + CSS thật có `.the-hang`/`vi_tien` chữ trong css (nạp trang) |
| A4 | `npm test`, `--day-du`; liệt kê ảnh đổi (nếu có) vào trang_thai |
| K2 | `dot_bien_tay.js`: (1) trả lời gọi git vào KHND3e (2) khung bỏ một CSS trang (3) mẫu sai một tên hàm — mỗi cái đỏ |

K5 (không chặn oan): (b) chạy bài KHND3e với cây có `.git` bình thường vẫn xanh (là `npm test`).

Soát kế hoạch bằng agent phụ: bỏ qua — phiếu thường (không tiền / bảo mật), ngân sách nhỏ.
