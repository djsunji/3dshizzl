# Holt den Lago Maggiore vor Locarno (16 × 16 km um 46.150 N 8.800 E) und schreibt see.webp und src/js/15-landschaft.js.
# Luftbild: SWISSIMAGE (c) swisstopo; Höhen: AWS Terrain Tiles. x nach Osten, z nach Süden, Meter; Höhen über dem Seespiegel.
# Aufruf: python3 seaplanes/werkzeug/landschaft.py (braucht numpy und Pillow; Zwischenablage /tmp/maggiore)
import math, os, io, base64, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageFilter
ARB = '/tmp/maggiore'; os.makedirs(ARB, exist_ok=True); HIER = os.path.dirname(os.path.abspath(__file__))
R = 6378137; LAT, LON, HALB, N, BILD = 46.150, 8.800, 8000, 321, 3072
def url(k, z, x, y): return f'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissimage/default/current/3857/{z}/{x}/{y}.jpeg' if k == 's' else f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
def get(a):
    p = f'{ARB}/' + '_'.join(map(str, a))
    if not os.path.exists(p):
        try: open(p, 'wb').write(urllib.request.urlopen(url(*a), timeout=40).read())
        except Exception: return None
    try: return Image.open(p).convert('RGB')
    except Exception: return None
def area(k, z, w, rs, fill):
    X0 = R * math.radians(LON); Y0 = R * math.log(math.tan(math.pi / 4 + math.radians(LAT) / 2)); s = HALB / math.cos(math.radians(LAT)); ts = 2 * math.pi * R / 2 ** z
    a, b, c, d = (X0 - s + math.pi * R) / ts, (X0 + s + math.pi * R) / ts, (math.pi * R - Y0 - s) / ts, (math.pi * R - Y0 + s) / ts
    T = [(k, z, i, j) for i in range(int(a), int(b) + 1) for j in range(int(c), int(d) + 1)]
    with ThreadPoolExecutor(12) as e: I = list(e.map(get, T))
    im = Image.new('RGB', ((int(b) - int(a) + 1) * 256, (int(d) - int(c) + 1) * 256), fill)
    for t, i in zip(T, I):
        if i: im.paste(i, ((t[2] - int(a)) * 256, (t[3] - int(c)) * 256))
    print(k, z, len(T), 'Kacheln,', sum(i is None for i in I), 'fehlen')
    if k == 'd': q = np.asarray(im).astype(np.float32); im = Image.fromarray(q[..., 0] * 256 + q[..., 1] + q[..., 2] / 256 - 32768)      # erst Höhen, dann mitteln
    return im.resize((w, w), rs, box=((a - int(a)) * 256, (c - int(c)) * 256, (b - int(a)) * 256, (d - int(c)) * 256))
def main():
    p = f'{ARB}/hoch.npy'
    if not os.path.exists(p):
        np.save(p, np.asarray(area('d', 13, N, Image.BOX, (128, 0, 0))))
    h = np.load(p); see = 190.0; y = h - see; print('Seefläche', float((y < .6).mean())); y = np.where(y < .6, -6.0, np.maximum(y, 1.5))
    f = f'{ARB}/bild.png'
    if not os.path.exists(f): area('s', 15, BILD, Image.LANCZOS, (70, 84, 52)).save(f)
    a = np.asarray(Image.open(f)).astype(np.float32) / 255; l = (a @ np.array([.3, .59, .11], np.float32))[..., None]; a = l + (a - l) * 1.35; a = np.clip(a, 0, 1) ** .86
    # Italien (weisse Kacheln): ruhiges Waldgrün
    w = (a.min(-1) > .985); m = np.asarray(Image.fromarray((w * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32)[..., None] / 255
    rng = np.random.default_rng(3); no = np.asarray(Image.fromarray((rng.random((384, 384)) * 255).astype(np.uint8)).resize((BILD, BILD), Image.BICUBIC)).astype(np.float32)[..., None] / 255
    a = a * (1 - m) + m * np.array([.27, .34, .19], np.float32) * (.75 + .5 * no); print('weiss', float(w.mean()))
    Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(os.path.join(HIER, '..', 'see.webp'), quality=62, method=4)
    v = np.round((y + 10) * 10).clip(0, 65535).astype('<u2').tobytes()
    open(os.path.join(HIER, '..', 'src', 'js', '15-landschaft.js'), 'w').write('// Erzeugt von werkzeug/landschaft.py: Höhen über dem Seespiegel (Lago Maggiore vor Locarno), (Wert / 10 − 10) m, Zeilen von Nord nach Süd.\nconst LAND = { n: %d, half: %d, d: "%s" };\n' % (N, HALB, base64.b64encode(v).decode()))
def ufer():
    # Bäume und Häuser am Ufer: Orte aus den Farben des Luftbilds, nur wo man sie vom Startweg aus sieht. Schreibt src/js/16-ufer.js
    y = np.load(f'{ARB}/hoch.npy') - 190.0; a = np.asarray(Image.open(os.path.join(HIER, '..', 'see.webp')).convert('RGB')).astype(np.float32) / 255; rng = np.random.default_rng(11); s = BILD / (2 * HALB)
    blur = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255
    hy = lambda x, z: y[np.clip(np.round((z / HALB + 1) / 2 * (N - 1)).astype(int), 0, N - 1), np.clip(np.round((x / HALB + 1) / 2 * (N - 1)).astype(int), 0, N - 1)]
    out = []
    for kind, st in ((0, 17.0), (1, 27.0)):
        g = np.arange(-3800, 4400, st); X, Z = [q.ravel() + rng.uniform(-.42, .42, g.size ** 2) * st for q in np.meshgrid(g, g)]; dx, dz = math.cos(math.radians(-42)), math.sin(math.radians(-42)); t = np.clip((X + 350) * dx + (Z - 980) * dz, 0, 1500); d = np.hypot(X + 350 - t * dx, Z - 980 - t * dz)
        h = hy(X, Z); c = blur[np.clip(((Z + HALB) * s).astype(int), 0, BILD - 1), np.clip(((X + HALB) * s).astype(int), 0, BILD - 1)]; r, gr, b = c.T; l = c @ np.array([.3, .59, .11]); see = np.min([hy(X + k * 160 * math.cos(w), Z + k * 160 * math.sin(w)) for k in (1, 2) for w in np.arange(8) * math.pi / 4], axis=0) < .6
        green = gr - np.maximum(r, b); ok = (h > 1.0) & (d < 2700) & see & ((h < 60) if kind else (h < 120)); ok &= ((green > .025) & (l < .42) & (rng.random(X.size) < .8)) if kind == 0 else ((green < .02) & (l > .42) & (b < .75))
        i = np.nonzero(ok)[0]; i = i[np.argsort(d[i])][:6500 if kind == 0 else 1500]; print('Bäume' if kind == 0 else 'Häuser', len(i)); out.append(np.stack([(X[i] + HALB) * 4, (Z[i] + HALB) * 4], 1).round().astype('<u2').tobytes())
    open(os.path.join(HIER, '..', 'src', 'js', '16-ufer.js'), 'w').write('// Erzeugt von werkzeug/landschaft.py: Bäume und Häuser am Ufer, x und z in Viertelmetern ab der Nordwestecke.\nconst UFER = { baum: "%s", haus: "%s" };\n' % tuple(base64.b64encode(o).decode() for o in out))
if __name__ == '__main__': main(); ufer()
