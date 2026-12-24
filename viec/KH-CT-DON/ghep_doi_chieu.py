# Ghép ảnh thiết kế | App (390) thành một cặp + ảnh tô chỗ lệch (điểm ảnh khác nhau tô đỏ trên nền mờ). Ảnh App là DỮ LIỆU MẪU, không phải số thật.
from PIL import Image, ImageChops
import os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'so_anh')
for ten in ['1_don_quay', '2_don_app_giao', '3_don_hoan']:
    a = Image.open(os.path.join(D, f'thiet_ke_{ten}.png')).convert('RGB')
    b = Image.open(os.path.join(D, f'{ten}_390.png')).convert('RGB').crop((0, 0, 390, 844))
    cap = Image.new('RGB', (390 * 2 + 20, 844), 'white'); cap.paste(a, (0, 0)); cap.paste(b, (410, 0))
    cap.save(os.path.join(D, f'cap_{ten}.png'))
    lech = ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v > 40 else 0)
    nen = Image.blend(b, Image.new('RGB', b.size, 'white'), 0.6)
    nen.paste(Image.new('RGB', b.size, (220, 0, 0)), (0, 0), lech)
    nen.save(os.path.join(D, f'lech_{ten}.png'))
