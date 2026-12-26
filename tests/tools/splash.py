# 시작 화면 그림 만들기: python3 tests/tools/splash.py 원본사진.png
# 원본(1280x1024)에서 김을 떼어 낸 찻잔 사진(splash/cup.webp)과 김만 담은 그림(splash/wisp.webp)을 만든다
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
W, H = 1080, 2160
src = Image.open(sys.argv[1]).convert('RGB')
a = np.asarray(src).astype(np.float32)
# 1. 김이 있는 자리(찻잔 테두리 위)를 둘레 색으로 메운다
m = Image.new('L', src.size, 0)
ImageDraw.Draw(m).polygon([(606, -5), (890, -5), (966, 100), (966, 215), (930, 250), (930, 436), (850, 430), (750, 423), (650, 430), (552, 446), (545, 400), (560, 330), (553, 230), (590, 170), (640, 110), (606, 20)], fill=255)
mask = np.asarray(m) > 0
def fill(im, mk):   # 작은 크기에서 큰 크기로 라플라스 방정식을 푼다
    h, w = mk.shape
    if min(h, w) > 24:
        s = Image.fromarray(mk.astype(np.uint8) * 255).resize((w // 2, h // 2), Image.BOX)
        sm = np.asarray(s) > 0
        si = np.stack([np.asarray(Image.fromarray(im[..., c]).resize((w // 2, h // 2), Image.BOX)) for c in range(3)], -1).copy()
        lo = fill(si, sm)
        up = np.stack([np.asarray(Image.fromarray(lo[..., c]).resize((w, h), Image.BILINEAR)) for c in range(3)], -1)
        im = np.where(mk[..., None], up, im)
    else:
        im = np.where(mk[..., None], im[~mk].mean(0), im)
    for _ in range(80):
        p = np.pad(im, ((1, 1), (1, 1), (0, 0)), 'edge')
        im = np.where(mk[..., None], (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 4, im)
    return im.astype(np.float32)
# 김이 가장자리까지 닿은 곳(잔 바로 위, 사진 맨 위)은 양옆 배경색을 이어서 기준으로 삼는다
b, known = a.copy(), mask.copy()
def bridge(y0, y1, l, r):
    c0, c1 = a[y0:y1, l - 8:l].mean((0, 1)), a[y0:y1, r:r + 8].mean((0, 1))
    t = np.linspace(0, 1, r - l)[None, :, None]
    sel = mask[y0:y1, l:r]
    b[y0:y1, l:r] = np.where(sel[..., None], c0 * (1 - t) + c1 * t, b[y0:y1, l:r]); known[y0:y1, l:r] &= ~sel
bridge(400, 446, 540, 936); bridge(0, 5, 600, 896)
bg = fill(b, known)
bg += np.where(mask[..., None], np.random.default_rng(1).normal(0, 1.2, a.shape[:2])[..., None], 0)
# 2. 김: 메운 배경보다 밝은 만큼을 투명도로 바꾼다
col = np.array([236, 226, 222], np.float32)
al = np.clip(((a - bg) / np.maximum(col - bg, 30)).mean(-1), 0, 1)
# 메운 자리의 가장자리는 원본과 부드럽게 섞는다
soft = np.clip(np.asarray(m.filter(ImageFilter.GaussianBlur(12))).astype(np.float32) / 255 * 2 - 1, 0, 1)
al = np.clip((al - .025) * 1.15, 0, 1) * soft
al *= np.clip((np.arange(1024) - 6) / 130, 0, 1)[:, None]   # 맨 위는 흩어지듯 사라지게
bg = a * (1 - soft[..., None]) + bg * soft[..., None]
wisp = np.dstack([np.broadcast_to(col, a.shape), al * 255]).clip(0, 255).astype(np.uint8)
# 3. 세로 화면: 찻잔을 가운데 두고 자른 뒤 위아래를 흐린 배경으로 잇는다
X0, CW, BOT = 260, 1000, 110
k = W / CW
ph = round(1024 * k)
top = H - BOT - ph
crop = Image.fromarray(bg.clip(0, 255).astype(np.uint8)).crop((X0, 0, X0 + CW, 1024)).resize((W, ph), Image.LANCZOS)
cv = Image.new('RGB', (W, H))
fl = crop.transpose(Image.FLIP_TOP_BOTTOM)
cv.paste(fl, (0, top - ph)); cv.paste(fl, (0, H - BOT)); cv.paste(crop, (0, top))
bl = cv.filter(ImageFilter.GaussianBlur(70))
y = np.arange(H, dtype=np.float32)
keep = np.clip((y - top) / 150, 0, 1) * np.clip((H - BOT - y) / 60 + .0, 0, 1)
keep = (keep * keep * (3 - 2 * keep))[:, None, None]
o = np.asarray(cv).astype(np.float32) * keep + np.asarray(bl).astype(np.float32) * (1 - keep)
dark = np.interp(y, [0, top * .55, top + 60, top + 330, H - 260, H], [.24, .34, .62, 1, 1, .55])[:, None, None]
o = o * dark + np.array([24, 13, 6], np.float32) * (1 - dark) * .8
Image.fromarray(o.clip(0, 255).astype(np.uint8)).save('splash/cup.webp', quality=84, method=6)
# 김 그림은 사진과 같은 자리·크기로 겹치도록 같은 비율로 자른다: 위 0, 아래 446
Image.fromarray(wisp).crop((X0 + 270, 0, X0 + 720, 446)).save('splash/wisp.webp', quality=80, method=6)
print('찻잔 사진 위쪽', top / H, '김 left/top/width(%)', 270 / CW * 100, top / H * 100, 450 / CW * 100)
