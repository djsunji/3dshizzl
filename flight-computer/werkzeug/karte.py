# Zeichnet die Papierkarte (Linate bis Zürich) aus den Höhen und dem Satellitenbild von mindesthoehen/. Aufruf: python3 flight-computer/werkzeug/karte.py
# Ergebnis: flight-computer/src/karte.webp, 200 x 300 km (1 : 1 000 000 auf 20 x 30 cm), Norden oben. Lage in km wie in mindesthoehen/.
import base64, json, os, re
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
s = open(os.path.join(R, 'mindesthoehen', 'alpen-data.js')).read()
o = json.loads(re.search(r'window\.ALPEN=(\{.*\})', s, re.S).group(1)); b = base64.b64decode(o['b']); nx, nz = o['nx'], o['nz']
d = np.zeros((nz, nx), np.int64); k = 0
for j in range(nz):
    for i in range(nx):
        v = b[k]; k += 1
        if v == 127: v = (b[k] << 8 | b[k + 1]) - 32768; k += 2
        elif v > 127: v -= 256
        d[j, i] = v
I = d.copy(); I[0, :] = np.cumsum(d[0, :]); I[:, 0] = np.cumsum(d[:, 0])
for j in range(1, nz):   # Vorhersage aus links + oben − schräg
    e = d[j, 1:] + I[j - 1, 1:] - I[j - 1, :-1]; I[j, 1:] = I[j, 0] + np.cumsum(e)
H = Image.fromarray((I * o['u']).astype(np.float32))
X0, X1, Z0, Z1, W, HH = -70, 130, -145, 155, 1400, 2100
box = lambda im: tuple([(X0 - o['x0']) / (o['d'] * (nx - 1)) * im.width, (Z0 - o['z0']) / (o['d'] * (nz - 1)) * im.height, (X1 - o['x0']) / (o['d'] * (nx - 1)) * im.width, (Z1 - o['z0']) / (o['d'] * (nz - 1)) * im.height])
h = np.asarray(H.resize((W, HH), Image.BICUBIC, box=box(H)))
S = Image.open(os.path.join(R, 'mindesthoehen', 'alpen-bild.webp')).convert('RGB'); sat = np.asarray(S.resize((W, HH), Image.LANCZOS, box=box(S))).astype(np.float32)
lev = [0, 300, 600, 1000, 1500, 2000, 2600, 3400, 4500]; col = np.array([[214, 232, 200], [226, 238, 206], [240, 240, 208], [247, 233, 190], [243, 215, 165], [232, 192, 142], [221, 178, 140], [240, 232, 228], [255, 255, 255]], np.float32)
c = np.stack([np.interp(h, lev, col[:, q]) for q in range(3)], -1)
gz, gx = np.gradient(h, 143.0); n = np.sqrt(1 + (gx * 2.2) ** 2 + (gz * 2.2) ** 2); sh = (0.55 * gx * 2.2 + 0.55 * gz * 2.2 + 0.63) / n
c *= np.clip(0.62 + 0.6 * sh, 0.5, 1.12)[..., None]
fl = Image.fromarray(((np.abs(gx) + np.abs(gz)) * 4000).clip(0, 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)); lum = sat.mean(-1)
water = (np.asarray(fl) < 34) & (sat[..., 2] > sat[..., 0] + 2) & (lum < 92)
wm = np.asarray(Image.fromarray((water * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)[..., None] / 255
c = c * (1 - wm) + np.array([150, 196, 226], np.float32) * wm
im = Image.fromarray(c.clip(0, 255).astype(np.uint8)); im.save(os.path.join(R, 'flight-computer', 'src', 'karte.webp'), quality=72, method=6); print(im.size, os.path.getsize(os.path.join(R, 'flight-computer', 'src', 'karte.webp')))
