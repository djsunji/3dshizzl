"""Satellitenbild der Region für die Ansicht von oben: ../steilanflug/fern.webp ohne die dunkle Naht zwischen zwei Aufnahmen (Süden) und mit
mehr Farbe und Kontrast. Aufruf: python3 urban-heat-islands/src/daten/fern.py"""
import os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

HIER = os.path.dirname(os.path.abspath(__file__))
ZIEL = os.path.join(HIER, '..', '..')
a = np.asarray(Image.open(os.path.join(ZIEL, '..', 'steilanflug', 'fern.webp')).convert('RGB')).astype(np.float32)
h, w = a.shape[:2]
l = a.mean(2)
# Naht: in jeder Zeile ab z0 der dunkelste schmale Strich nahe der erwarteten Stelle
best = None
for x0 in range(840, 890):
    for x1 in range(880, 1100, 2):
        y = np.arange(1420, h)
        x = np.clip((x0 + (x1 - x0) * (y - 1420) / (h - 1420)).astype(int), 6, w - 7)
        k = np.minimum(l[y, x - 6], l[y, x + 6]) - np.min([l[y, x + d] for d in (-1, 0, 1)], axis=0)
        s = np.mean(k > 12)
        if best is None or s > best[0]:
            best = (s, x0, x1)
print('Naht', best)
_, x0, x1 = best
for y in range(1330, h):
    x = int(round(x0 + (x1 - x0) * (y - 1420) / (h - 1420)))
    i, j = x - 5, x + 5
    t = np.linspace(0, 1, j - i + 1)[:, None]
    neu = a[y, i - 1] * (1 - t) + a[y, j + 1] * t
    dunkel = l[y, i:j + 1] < min(l[y, i - 1], l[y, j + 1]) - 4
    breit = np.convolve(dunkel, [1, 1, 1], 'same') > 0
    a[y, i:j + 1][breit] = neu[breit]
# Farbe und Kontrast
c = a / 255.0
g = c.mean(2, keepdims=True)
c = g + (c - g) * 1.2
weich = gaussian_filter(g[..., 0], 26)[..., None]
c = c + (g - weich) * 0.55                                     # Kontrast im Kleinen
c = np.clip((c - 0.09) / 0.80, 0, 1)
c = np.clip(c * np.array([1.0, 0.985, 0.96]), 0, 1)
Image.fromarray((c * 255).astype(np.uint8)).save(os.path.join(ZIEL, 'region.webp'), quality=84, method=6)
print(os.path.getsize(os.path.join(ZIEL, 'region.webp')) // 1024, 'KB')
