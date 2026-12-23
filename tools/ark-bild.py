# Kontaktark: python tools/ark-bild.py ut.png bredd kolumner bild1 bild2 …
import sys
from PIL import Image
ut, w, k = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); im = [Image.open(f).convert('RGB') for f in sys.argv[4:]]
im = [i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) for i in im]; h = max(i.height for i in im)
a = Image.new('RGB', (k * (w + 6), -(-len(im) // k) * (h + 6)), 'white')
for n, i in enumerate(im): a.paste(i, (n % k * (w + 6), n // k * (h + 6)))
a.save(ut)
