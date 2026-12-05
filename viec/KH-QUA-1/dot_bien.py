#!/usr/bin/env python3
"""Đột biến KH-QUA-1: sửa cố ý code đã vá, chạy cong_cu/thu_KHQUA1.js, bài thử PHẢI đỏ; luôn khôi phục file sau mỗi lần.
VS- = vá sai (bản vá làm sai cách); BV- = bỏ vá (gỡ chỗ vá). Chạy: python3 viec/KH-QUA-1/dot_bien.py (từ gốc kho).
Cột cuối: True = cần trình duyệt (Chromium) mới bắt được, chạy cả phần 2; False = phần 1 đủ (đặt KHONG_TRINH_DUYET=1 cho nhanh)."""
import os
import subprocess
import sys

DATDON = 'src/datDon.js'
VITIEN = 'src/viTien.js'
APP = 'src/App.jsx'
THANHTOAN = 'src/pages/ThanhToan.jsx'
NHAPMA = 'src/components/NhapMaQua.jsx'
THEQUA = 'src/pages/TheQua.jsx'
THEODOI = 'src/pages/TheoDoiDon.jsx'

DOT_BIEN = [
    ('VS-qua-tra-vi', DATDON, "laThe(d) || laNap(d) || laQua(d));", "laThe(d) || laNap(d));", False),
    ('VS-qua-ma-giam', THANHTOAN, "const tuy = cheDoThe || motDong ? KHONG_MA", "const tuy = cheDoThe || cheDoNap ? KHONG_MA", True),
    ('VS-qua-gui-lai', NHAPMA, "chuaRo.current = kq.loai === 'chua_ro' ? m : '';", "chuaRo.current = kq.loai === 'chua_ro' ? m : ''; if (kq.loai === 'chua_ro') setTimeout(() => nhapTheQua(m).catch(() => {}), 500);", True),
    ('BV-qua-giu-ma-dia-chi', APP, "  if (new URLSearchParams(window.location.search).has('ma')) {", "  if (!LA_NHAN_QUA && new URLSearchParams(window.location.search).has('ma')) {", True),
    ('VS-qua-luu-may', NHAPMA, "const [ma, datMa] = useState(maSan);", "const [ma, datMa] = useState(() => { try { sessionStorage.setItem('kh_ma_qua', maSan); } catch { /* */ } return maSan; });", False),
    ('VS-qua-tu-nhap', NHAPMA, "const [ma, datMa] = useState(maSan);", "const [ma, datMa] = useState(() => { if (dangNhap && maSan) nhapTheQua(maSan).catch(() => {}); return maSan; });", True),
    ('VS-qua-tu-tinh', VITIEN, "{ loai: 'xong', vao: r.vao_tk,", "{ loai: 'xong', vao: r.so_du_vi,", False),
    ('VS-qua-hien-ma-du', THEQUA, "const cho = x.trangThai === 'chua_nhap';", "const cho = x.trangThai !== 'da_huy';", True),
    ('BV-qua-khoa-gui', NHAPMA, "if (!gui.current) gui.current = khoaGui(nhapTheQua);", "if (!gui.current) gui.current = nhapTheQua;", True),
    ('VS-qua-da-nhap-luon', VITIEN, "if (e.code === 'GIFT_DA_NHAP' && daChuaRo)", "if (e.code === 'GIFT_DA_NHAP')", False),
    ('VS-qua-ma-bill', APP, "const LA_NHAN_QUA = /^\\/nhanqua\\/?$/.test(window.location.pathname);", "const LA_NHAN_QUA = false;", True),
    ('VS-qua-theo-doi', THEODOI, "const chiQua = !!don && laDonChiQua(don);", "const chiQua = false;", True),
    ('BV-qua-dang-xuat', APP, "datMaCho(''); datMaQua(''); donPhien(); };", "datMaCho(''); donPhien(); };", True),
]


def chay_thu(trinh_duyet):
    moi_truong = dict(os.environ)
    if not trinh_duyet:
        moi_truong['KHONG_TRINH_DUYET'] = '1'
    r = subprocess.run(['node', 'cong_cu/thu_KHQUA1.js'], capture_output=True, text=True, env=moi_truong)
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
    sys.exit(1 if xanh else 0)


main()
