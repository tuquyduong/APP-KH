#!/usr/bin/env python3
# So cặp ảnh <a>_<màn>_<rộng>.png ↔ <b>_<màn>_<rộng>.png trong viec/KH-HD-43/so_anh/: in số điểm ảnh lệch; có lệch thì lưu lech_<b>_<màn>_<rộng>.png (chỗ lệch tô đỏ).
# Chạy: python3 viec/KH-HD-43/so_anh_lech.py truoc sau
import sys, os, glob
from PIL import Image, ImageChops

a, b = sys.argv[1], sys.argv[2]
thu = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'so_anh')
tong = 0
for f in sorted(glob.glob(os.path.join(thu, f'{a}_*.png'))):
    ten = os.path.basename(f)[len(a) + 1:]
    g = os.path.join(thu, f'{b}_{ten}')
    if not os.path.exists(g):
        print(f'THIẾU {b}_{ten}'); continue
    x, y = Image.open(f).convert('RGB'), Image.open(g).convert('RGB')
    if x.size != y.size:
        print(f'KHÁC CỠ {ten}'); tong += 1; continue
    d = ImageChops.difference(x, y).convert('L').point(lambda p: 255 if p > 8 else 0)
    n = sum(1 for p in d.getdata() if p)
    print(f'{ten}: {n} điểm ảnh lệch')
    if n:
        tong += 1
        to = y.copy(); to.paste((230, 0, 0), mask=d)
        to.save(os.path.join(thu, f'lech_{b}_{ten}'))
print(f'{tong} cặp lệch')
