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
if __name__ == '__main__': main()
