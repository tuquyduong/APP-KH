#!/usr/bin/env python3
"""Đột biến KH-DOT-CO: sửa cố ý code đã vá, chạy cong_cu/thu_KHDOTCO.js, bài thử PHẢI đỏ; luôn khôi phục file sau mỗi lần.
VS- = vá sai (bản vá làm sai cách); BV- = bỏ vá (gỡ chỗ vá). Chạy: python3 viec/KH-DOT-CO/dot_bien.py (từ gốc kho; Chromium cần NODE_PATH=$(npm root -g)).
Đối chứng: chạy bài thử trên code KHÔNG đột biến trước — phải xanh, không thì dừng (đỏ sẵn thì "bắt được" là vô nghĩa).
Cột cuối: True = chạy cả phần trình duyệt (Chromium); False = phần 1 đủ (đặt KHONG_TRINH_DUYET=1 cho nhanh)."""
import os
import subprocess
import sys

DD = 'src/datDon.js'
GI = 'src/gio.js'
GH = 'src/giaHang.js'
MP = 'src/monPos.js'
GP = 'src/pages/GioHang.jsx'
MO = 'src/components/MonO.jsx'
TM = 'src/pages/TrangMon.jsx'
TT = 'src/pages/ThanhToan.jsx'

DOT_BIEN = [
    ('VS-BO-GUI-CO', DD, ", ...(chu(d.co) ? { co: d.co } : {}) };", " };", False),
    ('VS-KHOA-DONG-KHONG-CO', GI, "return JSON.stringify([d.ma, d.ghi_chu || '', tp, sachCo(d.co)]);", "return JSON.stringify([d.ma, d.ghi_chu || '', tp]);", False),
    ('VS-UU-DAI-MON-KHONG-DOT', MP, "return u && { mon: m, gia: m.gia, giaUuDai: u.gia, pt: u.pt };", "return { mon: m, gia: m.gia, giaUuDai: u ? u.gia : m.gia, pt: u ? u.pt : 0 };", False),
    ('VS-CO-THUONG-GUI', GI, "co.length <= CO_TOI_DA && co !== CO_THUONG ? co : '');", "co.length <= CO_TOI_DA ? co : '');", False),
    ('BV-CO-HET', GI, "const coHet = !!mon && !coConBan(mon, sachCo(dong.co));", "const coHet = false;", False),
    ('VS-DOT-KHONG-DAU', DD, "return [...ds.filter((g) => g.loai === 'dot'), ...ds.filter((g) => g.loai !== 'dot')];", "return ds;", False),
    ('VS-UU-DAI-HANG-CHUNG', GH, "  if (hop(dong)) return { gia: dong.gia, pt: dong.pt };\n", "", False),
    ('VS-GIA-CO-THUONG', GH, "  if (co && co !== CO_THUONG) {\n    const c = timCo(mon, co);", "  if (false) {\n    const c = timCo(mon, co);", False),
    ('VS-DAT-LAI-DOC-CO', DD, "...(topping.length ? { topping } : {}) });\n    else if", "...(topping.length ? { topping } : {}), ...(m.co ? { co: m.co } : {}) });\n    else if", False),
    ('VS-CO-GV-GIA-SAI', GH, "if (!c || laGioVangMon(mon, dangGv)) return null;", "if (!c) return null;", False),
    ('VS-CO-DOT-VANG-LAI-GIA-GOC', GH, "return dong && laSo(dong.gia) ? dong.gia : null;", "return dong && laSo(dong.gia) ? dong.gia : c.gia;", False),
    ('VS-BO-TOPPING-KHONG-CON-MAT-CO', GI, "return gopDong(g, dong(d.ma, d.so_luong, d.ghi_chu, con, d.co));", "return gopDong(g, dong(d.ma, d.so_luong, d.ghi_chu, con));", False),
    ('VS-TOPPING-KHONG-DOT', GH, "return t.dot && laSo(t.gia_dot) ? t.gia_dot : t.gia;", "return t.gia;", False),
    ('BV-TAI-LAI-MENU-CO', GP, "  useEffect(() => { if (loiMa === 'CO_KHONG_BAN') taiLaiMenu(); }, [loiMa]);", "", True),
    ('VS-GV-BO-HANG-THE', MO, "const uu = uuDaiChoKhach(mon, hangToi);", "const uu = uuDaiChoKhach(mon, dangGv ? null : hangToi);", True),
    ('VS-GV-BO-HANG-TRANG-MON', TM, "const uuKhach = uuDaiChoKhach(mon, hangToi);", "const uuKhach = uuDaiChoKhach(mon, dangGv ? null : hangToi);", True),
    ('VS-GV-NHAN-ANH', TM, "const laGiaGv = !!uu && dangGv && uu.pt === gv.phanTram;", "const laGiaGv = !!uu && dangGv;", True),
    ('VS-GV-NHAN-ANH-MAT', TM, "const laGiaGv = !!uu && dangGv && uu.pt === gv.phanTram;", "const laGiaGv = false;", True),
    ('VS-GV-GIO-D5', GP, "giaHinhDung(mon, hangToi, dong.so_luong, dong.topping, hangTopCua(tt, maGv, hangToi), dong.co, dangGv)", "giaHinhDung(mon, dangGv ? null : hangToi, dong.so_luong, dong.topping, hangTopCua(tt, maGv, hangToi), dong.co, dangGv)", True),
    ('VS-CHON-LAI-XOA-DONG', GP, "if (m) chonMon(m); };", "xoaMon(i); if (m) chonMon(m); };", True),
    ('BV-TT-CO-KHONG-BAN', TT, "    if (e.code === 'CO_KHONG_BAN') { datMonLoi(true); datThongBao(e.message); taiLaiMenu(); return; }", "", True),
    ('BV-TEN-CO-GIO', GP, "{mon ? tenTheoCo(mon, dong.co) : coMenu ?", "{mon ? mon.ten : coMenu ?", True),
]


def chay_thu(trinh_duyet):
    moi_truong = dict(os.environ)
    if not trinh_duyet:
        moi_truong['KHONG_TRINH_DUYET'] = '1'
    r = subprocess.run(['node', 'cong_cu/thu_KHDOTCO.js'], capture_output=True, text=True, env=moi_truong)
    dong = [d for d in r.stdout.splitlines() if d.strip()]
    hong = [d.strip()[:110] for d in dong if d.strip().startswith('✗')]
    return r.returncode, (dong[-1] if dong else '(không có đầu ra)'), hong[:2]


def main():
    for td in (False, True):
        ma, dong, _ = chay_thu(td)
        print(f'ĐỐI CHỨNG (không đột biến, {"Chromium" if td else "KHONG_TRINH_DUYET=1"}): {"XANH" if not ma else "ĐỎ"} — {dong}', flush=True)
        if ma:
            print('Bài thử đỏ sẵn trên code đã vá — dừng.')
            sys.exit(2)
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
            ma, dong, hong = chay_thu(trinh_duyet)
        finally:
            with open(tep, 'w', encoding='utf8') as f:
                f.write(goc)
        print(f'{ten}: {"ĐỎ" if ma else "XANH (bài thử KHÔNG bắt được)"} — {dong} {" | ".join(hong)}', flush=True)
        if not ma:
            xanh.append(ten)
    print('TẤT CẢ ĐỘT BIẾN ĐỀU BỊ BẮT' if not xanh else 'CÒN SỐNG: ' + ', '.join(xanh))
    sys.exit(1 if xanh else 0)


main()
