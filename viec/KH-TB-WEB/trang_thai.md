# KH-TB-WEB — trạng thái

## Bước 1 — đối chiếu bản chụp (07.12.2026)
- Nhánh: `viec/KH-TB-WEB` (máy chạy nền trong thư mục riêng `/home/claude/may/KH-TB-WEB/app-kh`, clone mới).
- `git status --short`: sạch. `git fetch origin viec/KH-TB-WEB` → HEAD `3a8b1c3`, FETCH_HEAD `3a8b1c3` (bằng nhau → tiếp, không kéo).
- `git log --oneline -3`:
  - `3a8b1c3 KH-TB-WEB: chat App KH ghep main moi (sau KH-IOS-WEB-2, KH-NHU-CAU-2) truoc khi may chay`
  - `ac6cc29 gop-17: KH-IOS-WEB-2 ban 2 (dong y chinh sach that v39, xoa TK tam dong), duyet Q2, so quyet dinh, TIEN-DO`
  - `b4c0f0b Merge remote-tracking branch 'origin/viec/KH-IOS-WEB-2' into gop-17`
- Có commit `PHIEU: KH-TB-WEB` (`bf1281e`) và `PHIEU: KH-TB-WEB bo sung` (`6a1ea0b`). Mốc cho cổng / diff soát: `origin/main` (chat dặn — nhánh đã ghép main).
