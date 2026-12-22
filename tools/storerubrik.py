# Lägger en rubrikremsa (plywood med varningsrand, spelets pixeltypsnitt) ovanför varje skärmbild: 1320×2868.
# python storerubrik.py <tmp-mapp> <språk> <utmapp> <typsnitt.ttf> '<json-lista med rubriker>'
import sys, os, json
from PIL import Image, ImageDraw, ImageFont

tmp, lang, ut, ttf, rub = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], json.loads(sys.argv[5])
W, H = 1320, 2868
NATT, KRAM, GUL, PLY, PLY2, PLY3 = (42, 28, 30), (255, 246, 226), (246, 208, 80), (232, 188, 120), (204, 154, 88), (164, 116, 64)

def font(size):
    f = ImageFont.truetype(ttf, size)
    try: f.set_variation_by_axes([700])
    except Exception: pass
    return f

def bryt(d, text, f, maxw):
    ord_, rader, r = text.split(' '), [], ''
    for o in ord_:
        t = (r + ' ' + o).strip()
        if d.textlength(t, font=f) > maxw and r: rader.append(r); r = o
        else: r = t
    if r: rader.append(r)
    return rader

for i in range(1, 6):
    src = os.path.join(tmp, f'{lang}-{i}.png')
    if not os.path.exists(src): continue
    spel = Image.open(src).convert('RGB')            # 1080×2346
    bild = Image.new('RGB', (W, H), NATT)
    d = ImageDraw.Draw(bild)
    top = H - spel.height                            # 522
    # plywood med ådring i platta band, varningsrand nedtill (ingen gradient)
    d.rectangle([0, 0, W, top], fill=PLY)
    for y in range(18, top - 40, 54): d.rectangle([0, y, W, y + 6], fill=PLY2)
    for y in range(44, top - 40, 108): d.rectangle([0, y, W, y + 4], fill=(244, 212, 154))
    for x in range(0, W, 48): d.rectangle([x, top - 30, x + 23, top - 1], fill=GUL if (x // 48) % 2 == 0 else NATT)
    d.rectangle([0, top - 36, W, top - 31], fill=PLY3)
    text = rub[i - 1]
    for size in range(104, 52, -4):
        f = font(size); rr = bryt(d, text, f, W - 120)
        if len(rr) <= 2 and all(d.textlength(r, font=f) <= W - 120 for r in rr): break
    lh = int(size * 1.15); y0 = (top - 36 - lh * len(rr)) // 2
    for k, r in enumerate(rr):
        tw = d.textlength(r, font=f); x = (W - tw) / 2; y = y0 + k * lh
        for dx, dy in ((-6, 0), (6, 0), (0, -6), (0, 6), (6, 6)): d.text((x + dx, y + dy), r, font=f, fill=NATT)
        d.text((x, y), r, font=f, fill=KRAM)
    bild.paste(spel, ((W - spel.width) // 2, top))
    bild.save(os.path.join(ut, f'iphone69-{i}.png'))
