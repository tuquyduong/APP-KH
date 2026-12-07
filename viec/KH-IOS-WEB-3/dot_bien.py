#!/usr/bin/env python3
"""Đột biến KH-IOS-WEB-3: sửa cố ý code đã vá, chạy cong_cu/thu_KHIOSWEB3.js, bài thử PHẢI đỏ; luôn khôi phục file sau mỗi lần.
VS- = vá sai (bản vá làm sai cách); BV- = bỏ vá (gỡ chỗ vá). Chạy: python3 viec/KH-IOS-WEB-3/dot_bien.py (từ gốc kho).
Cột cuối: True = cần trình duyệt (Chromium) mới bắt được, chạy cả phần 2; False = phần 1 đủ (đặt KHONG_TRINH_DUYET=1 cho nhanh)."""
import os
import subprocess

HAM = 'src/chuyenDuLieu.js'
MAN = 'src/components/DuLieuMay.jsx'
LUU = 'src/luuMay.js'

DOT_BIEN = [
    ('VS-KHOA-PHIEN-VAO-TEP', HAM, "[KHOA_KE_HOACH, KHOA_TRAC_NGHIEM, KHOA_DIA_CHI_GIAO]", "[KHOA_KE_HOACH, KHOA_TRAC_NGHIEM, KHOA_DIA_CHI_GIAO, 'kh_token']", False),
    ('VS-SDT-THO-VAO-TEP', HAM, "dau_vet: dauVet(sdt),", "dau_vet: dauVet(sdt), sdt,", False),
    ('BV-KIEM-DAU-VET', HAM, "if (!dv || o.dau_vet !== dv) return { loi: 'KHAC_KHACH' };", "", False),
    ('VS-NHAP-KHI-CHUA-DANG-NHAP', HAM, "if (!dv || o.dau_vet !== dv)", "if (o.dau_vet !== dv)", False),
    ('VS-GHI-KHOA-LA', HAM, "const loc = (du) => Object.fromEntries(KHOA_CHUYEN.filter((x) => laDoiTuong(du) && Object.prototype.hasOwnProperty.call(du, x) && laChuoiJson(du[x]))",
     "const loc = (du) => Object.fromEntries(Object.keys(laDoiTuong(du) ? du : {}).filter((x) => laChuoiJson(du[x]))", False),
    ('VS-GHI-DO-KHONG-HOAN-TAC', HAM, "Object.entries(cu).forEach(([x, v]) => { try { if (v === null) lay(k).removeItem(x); else lay(k).setItem(x, v); } catch { /* kho chặn */ } });", "", False),
    ('VS-HOAN-TAC-GHI-CHUOI-NULL', HAM, "if (v === null) lay(k).removeItem(x); else lay(k).setItem(x, v);", "lay(k).setItem(x, v);", False),
    ('VS-DUNG-OBJECT-HASOWN', HAM, "Object.prototype.hasOwnProperty.call(du, x)", "Object.hasOwn(du, x)", False),
    ('BV-GIOI-HAN-2-MB', HAM, "  if (new TextEncoder().encode(String(chuoi)).length > TEP_TOI_DA) return { loi: 'TEP_LON' };\n", "", False),
    ('BV-KHOA-CHUYEN-KHONG-BI-XOA-KHI-DANG-XUAT', LUU, "KHOA_KE_HOACH, KHOA_DIA_CHI_GIAO];", "KHOA_KE_HOACH];", False),
    ('BV-AN-NUT-LUU-TRONG-APP-IPHONE', MAN, "{!trongAppIphone() && <Dong ten=\"dl.luu\"", "{<Dong ten=\"dl.luu\"", False),
    ('BV-CHO-LUU-NHAP-KHI-CHUA-BIET-KHACH', MAN, "if (!dauVet(sdt)) return null;", "", False),
    ('BV-BANG-XAC-NHAN-LUU', MAN, "phu=\"dl.luu.phu\" chon={moLuu}", "phu=\"dl.luu.phu\" chon={luu}", True),
    ('VS-GHI-TRUOC-KHI-DONG-Y', MAN, "else datBuoc({ nhap: ket });", "else { ghiDuLieu(localStorage, ket.du_lieu); datBuoc({ nhap: ket }); }", True),
    ('BV-SHARE-LOI-KHONG-TAI-VE', MAN, "navigator.share({ files: [tep] }).catch((e) => { if (e && e.name !== 'AbortError') taiVe(tep); });", "navigator.share({ files: [tep] }).catch(() => {});", True),
    ('VS-SHARE-HUY-VAN-TAI-VE', MAN, "if (e && e.name !== 'AbortError') taiVe(tep);", "taiVe(tep);", True),
    ('BV-CHAN-TEP-LON-KHI-LUU', MAN, "else if (new TextEncoder().encode(tep).length > TEP_TOI_DA) datBuoc({ loi: 'TEP_LON' });", "", True),
    ('BV-TAI-LAI-SAU-KHI-NHAP', MAN, "window.location.reload();", "datBuoc(null);", True),
]


def chay_thu(trinh_duyet):
    moi_truong = dict(os.environ)
    if not trinh_duyet:
        moi_truong['KHONG_TRINH_DUYET'] = '1'
    r = subprocess.run(['node', 'cong_cu/thu_KHIOSWEB3.js'], capture_output=True, text=True, env=moi_truong)
    dong = [d for d in r.stdout.splitlines() if d.strip()]
    return r.returncode, (dong[-1] if dong else '(không có đầu ra)')


def main():
    xanh = []
    for ten, tep, cu, moi, trinh_duyet in DOT_BIEN:
        with open(tep, encoding='utf8') as f:
            goc = f.read()
        if goc.count(cu) != 1:
            print(f'{ten}: KHÔNG ÁP ĐƯỢC ({cu[:40]!r} xuất hiện {goc.count(cu)} lần)')
            xanh.append(ten)
            continue
        try:
            with open(tep, 'w', encoding='utf8') as f:
                f.write(goc.replace(cu, moi))
            ma, dong = chay_thu(trinh_duyet)
        finally:
            with open(tep, 'w', encoding='utf8') as f:
                f.write(goc)
        print(f'{ten}: {"ĐỎ" if ma else "XANH (bài thử KHÔNG bắt được)"} — {dong}', flush=True)
        if not ma:
            xanh.append(ten)
    print('TẤT CẢ ĐỘT BIẾN ĐỀU BỊ BẮT' if not xanh else 'CÒN SỐNG: ' + ', '.join(xanh))


if __name__ == '__main__':
    main()
