# Zweiter Schritt nach alpen.js: Ausschnitt auf das Kartenformat 5:4 bringen. Höhe als Wurzel (R), Wasser (G). Aufruf: python3 -I alpen.py <Ordner>
import os, sys, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..'); NX, NZ, X0, Z0, D = 767, 1113, -134.05, -194.6, .35
H = np.fromfile(os.path.join(sys.argv[1], 'hoehe.raw'), '<i2').reshape(NZ, NX).astype(np.float32); W = (NX - 1) * D; HH = W * .8; ZC = float(os.environ.get('ZC', '-22')); z0 = ZC - HH / 2   # Mitte des Ausschnitts, km südlich von 46,5° N (negativ: nördlich)
r0, r1 = (z0 - Z0) / D, (z0 + HH - Z0) / D; print('Breite', 46.5 - z0 / 111.2, 'bis', 46.5 - (z0 + HH) / 111.2, 'Länge ±', W / 2 / 76.63, 'um 8,5')
im = Image.fromarray(H).transform((1024, 819), Image.EXTENT, (0, r0, NX - 1, r1), Image.BILINEAR); h = np.asarray(im)
R = np.round(np.sqrt(np.clip(h, 0, 4800) / 4800) * 255).astype(np.uint8)
# See: in fünf mal fünf Punkten ganz eben
from numpy.lib.stride_tricks import sliding_window_view as sw
P = np.pad(h, 2, mode='edge'); w = sw(P, (5, 5)); G = ((w.max((2, 3)) - w.min((2, 3))) < 1.0).astype(np.uint8) * 255
Image.fromarray(np.dstack([R, G, np.zeros_like(R)])).save(os.path.join(OUT, 'alpen-hoehe.webp'), lossless=True, method=6)
b = Image.open(os.path.join(HERE, '..', '..', 'mindesthoehen', 'alpen-bild.webp')); s = b.size[1] / NZ; b.resize((2048, 1638), Image.LANCZOS, box=(0, r0 * s, b.size[0], r1 * s)).save(os.path.join(OUT, 'alpen.webp'), quality=80, method=6)
print({f: os.path.getsize(os.path.join(OUT, f)) for f in ('alpen.webp', 'alpen-hoehe.webp')})
