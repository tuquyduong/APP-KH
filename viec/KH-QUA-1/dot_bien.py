#!/usr/bin/env python3
"""Đột biến KH-QUA-1: sửa cố ý code đã vá, chạy cong_cu/thu_KHQUA1.js, bài thử PHẢI đỏ; luôn khôi phục file sau mỗi lần.
VS- = vá sai (bản vá làm sai cách); BV- = bỏ vá (gỡ chỗ vá). Chạy: python3 viec/KH-QUA-1/dot_bien.py (từ gốc kho).
Cột cuối: True = cần trình duyệt (Chromium) mới bắt được, chạy cả phần 2; False = phần 1 đủ (đặt KHONG_TRINH_DUYET=1 cho nhanh).
Bỏ khỏi danh sách vì TƯƠNG ĐƯƠNG (đã chạy, xanh — ghi ở trang_thai.md): VS-qua-ma-giam (App không truyền maGiam / vouchers vào tuyến thanhtoanqua nên tuyGui = tuy
vẫn gửi thân không mã), BV-qua-giu-ma-dia-chi (bộ điều hướng tự thay địa chỉ bằng đường chuẩn /nhanqua — ?ma= vẫn mất)."""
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
VITIEN_MAN = 'src/pages/ViTien.jsx'

DOT_BIEN = [
    ('VS-qua-tra-vi', DATDON, "laThe(d) || laNap(d) || laQua(d));", "laThe(d) || laNap(d));", False),
    ('VS-qua-gui-lai', NHAPMA, "const p = gui.current(m);", "const p = gui.current(m); if (p) p.catch(() => setTimeout(() => nhapTheQua(m).catch(() => {}), 500));", True),
    ('BV-qua-ma-tu-link', APP, "const MA_QUA_TU_LINK = LA_NHAN_QUA ? MA_DOC : '';", "const MA_QUA_TU_LINK = '';", True),
    ('VS-qua-luu-may', NHAPMA, "const [ma, datMa] = useState(maSan);", "const [ma, datMa] = useState(() => { try { sessionStorage.setItem('kh_ma_qua', maSan); } catch { /* */ } return maSan; });", False),
    ('VS-qua-tu-nhap', NHAPMA, "const [ma, datMa] = useState(maSan);", "const [ma, datMa] = useState(() => { if (dangNhap && maSan) nhapTheQua(maSan).catch(() => {}); return maSan; });", True),
    ('VS-qua-tu-tinh', VITIEN, "const vao = soNguyen(r.vao_tk) ? r.vao_tk : null", "const vao = soNguyen(r.so_du_vi) ? r.so_du_vi : null", False),
    ('VS-qua-hien-ma-du', THEQUA, "const cho = x.trangThai === 'chua_nhap';", "const cho = x.trangThai !== 'da_huy';", True),
    ('BV-qua-khoa-gui', NHAPMA, "if (!gui.current) gui.current = khoaGui(nhapTheQua);", "if (!gui.current) gui.current = nhapTheQua;", True),
    ('VS-qua-ma-bill', APP, "const LA_NHAN_QUA = /^\\/nhanqua\\/?$/.test(window.location.pathname);", "const LA_NHAN_QUA = false;", True),
    ('VS-qua-theo-doi', THEODOI, "const chiQua = !!don && laDonChiQua(don);", "const chiQua = false;", True),
    ('BV-qua-dang-xuat', APP, "datMaCho(''); datMaQua(''); donPhien(); };", "datMaCho(''); donPhien(); };", True),
    # Soát vòng 1
    ('VS-qua-nhan-theo-ban', VITIEN_MAN, "const coQua = !!mg.dl && !mg.chuaBat;", "const coQua = !!mg.ds && mg.ds.length > 0;", True),
    ('VS-qua-ma-khoang-trang', VITIEN, "s.replace(/\\s+/g, '')", "s.trim()", False),
    ('VS-qua-loi-400', THANHTOAN, "cheDoQua && e.status >= 400 && e.status < 500 && e.code", "cheDoQua && e.status === 400", True),
    ('VS-qua-loi-truoc', THANHTOAN, "    if (e.code === 'GIA_DA_DOI') {", "    if (cheDoQua && e.status >= 400 && e.status < 500 && e.code) { datMonLoi(true); datThongBao(e.message); return; }\n    if (e.code === 'GIA_DA_DOI') {", True),
    ('BV-qua-pin-truoc', THANHTOAN, "    // Thẻ quà: POS chưa có mã lỗi riêng (P5)", "    if (e.code === 'CHUA_CO_PIN') datCanPin(true);\n    // Thẻ quà: POS chưa có mã lỗi riêng (P5)", True),
    ('VS-qua-menh-gia-cu', THANHTOAN, "import { layMenhGia } from './TheQua.jsx';", "import { cuaTheQua } from './TheQua.jsx';\nconst layMenhGia = () => Promise.resolve(cuaTheQua.kho.lay().dl || cuaTheQua.lay());", True),
    # Phiếu bản 3 (P2, P5, P6, UI)
    ('VS-qua-da-nhap-cua-minh', VITIEN, "  if (MA_LOI_QUA.includes(e.code))", "  if (e.code === 'GIFT_DA_NHAP') return { loai: 'da_nhan', vao: null, soDu: null };\n  if (MA_LOI_QUA.includes(e.code))", False),
    ('VS-qua-bo-da-nhap-truoc', VITIEN, "r.da_nhap_truoc === true ? 'da_nhan'", "vao === null ? 'da_nhan'", False),
    ('VS-qua-da-huy', VITIEN, "'GIFT_DA_NHAP', 'GIFT_DA_HUY', 'GIFT_HET_HAN'", "'GIFT_DA_NHAP', 'GIFT_HET_HAN'", False),
    ('BV-qua-cong-khai', 'src/api.js', "'/giao/cai-dat', '/gift-card'];", "'/giao/cai-dat'];", False),
    ('BV-qua-loi-don', THANHTOAN, "const chuLoiQua = (ma, chu) => (MA_LOI_DON_QUA.includes(ma) ? nd(`gc.loi.${ma}`) : chu);", "const chuLoiQua = (ma, chu) => chu;", True),
    ('VS-qua-ma-khong-che', THEQUA, "maHienThe(x.ma, x.trangThai)", "x.ma", True),
    # Soát bản 3 vòng 1
    ('BV-qua-khoa-loi-don', THANHTOAN, ", ...MA_LOI_DON_QUA.map((c) => `gc.loi.${c}`)];", "];", True),
    ('BV-qua-khoa-bao-gia', THANHTOAN, "<div {...ndDau(khoaLoi(loi))}>{loi}</div>", "<div {...ndDau('tt.thongBao')}>{loi}</div>", True),
    ('BV-qua-p5-moi-che-do', THANHTOAN, "    if (MA_LOI_DON_QUA.includes(e.code)) { datMonLoi(true); datThongBao(chuLoiQua(e.code, e.message)); return; }\n", "", True),
    ('VS-qua-xong-khong-so', VITIEN, "r.da_nhap_truoc === true ? 'da_nhan'", "r.da_nhap_truoc === true || vao === null ? 'da_nhan'", False),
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
    chon = sys.argv[1:]  # tuỳ chọn: chỉ chạy các tên đột biến đưa vào
    for ten, tep, cu, moi, trinh_duyet in DOT_BIEN:
        if chon and ten not in chon:
            continue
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
