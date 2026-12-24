# Bild des Flughafens El Alto aus der Nähe: Sentinel-2 als Grund, darauf Strassen, Vorfelder, Rollwege und Hausdächer mit Schatten (Overture Maps, OpenStreetMap).
# Vorher overture-laden.py und gelaende.py aufrufen. Schreibt out/platz.webp
import numpy as np, pyarrow.parquet as pq, shapely
from PIL import Image, ImageDraw, ImageFilter
from gelaende import KX, KZ, LAT0, LON0, NB, tone, ux, uz, L
X0, X1, Z0, Z1, W = -1.4, 5.4, -1.5, 1.5, 4096; H = round(W * (Z1 - Z0) / (X1 - X0)); SS = 2; k = W / (X1 - X0) / 1000 * SS   # Pixel je Meter
loc = lambda p: np.stack([(p[:, 0] - LON0) * KX * 1000, -(p[:, 1] - LAT0) * KZ * 1000], 1)
P = lambda c: [((x - X0 * 1000) * k, (z - Z0 * 1000) * k) for x, z in c]
def load(f, cols):
    T = pq.read_table(f'data/{f}.parquet', columns=['geometry'] + cols); G = shapely.transform(shapely.from_wkb(np.array(T['geometry'].to_pylist(), dtype=object)), loc); b = shapely.bounds(G)
    m = (b[:, 0] < X1 * 1000) & (b[:, 2] > X0 * 1000) & (b[:, 1] < Z1 * 1000) & (b[:, 3] > Z0 * 1000); C = [T[c].to_pylist() for c in cols]; return [(G[i], *[c[i] for c in C]) for i in np.nonzero(m)[0]]
polys = lambda g: [g] if g.geom_type == 'Polygon' else [q for p in g.geoms for q in polys(p)] if hasattr(g, 'geoms') else []
lines = lambda g: [g] if g.geom_type == 'LineString' else list(g.geoms) if g.geom_type == 'MultiLineString' else []
raw = Image.fromarray(np.load('out/nah_roh.npy')); px = 4800 / (NB[1] - NB[0]); im = raw.crop([round(v) for v in ((X0 - NB[0]) * px, (Z0 - NB[2]) * px, (X1 - NB[0]) * px, (Z1 - NB[2]) * px)]).resize((W * SS, H * SS), Image.BICUBIC)
im = Image.fromarray((tone(np.asarray(im).astype(np.float32)) * 255).astype(np.uint8)); base = im.copy(); d = ImageDraw.Draw(im); wid = lambda m: max(1, round(m * k))
for g, c in load('land_use', ['class']):
    if c in ('pitch', 'grass', 'park', 'garden'):
        for p in polys(g): d.polygon(P(p.exterior.coords), fill=(126, 122, 78) if c != 'pitch' else (112, 128, 76))
im = Image.blend(base, im, .55); d = ImageDraw.Draw(im)
RW = dict(motorway=14, trunk=14, primary=12, secondary=10, tertiary=9, residential=6.5, service=5, unknown=5, living_street=5)
S = load('segment', ['subtype', 'class'])
for o in reversed(list(RW)):
    for g, s, c in S:
        if c == o and s == 'road':
            for l in lines(g): d.line(P(l.coords), fill=(118, 108, 98) if RW[o] < 8 else (98, 95, 92), width=wid(RW[o]), joint='curve')
IF = load('infrastructure', ['class'])
for g, c in IF:
    if c == 'apron':
        for p in polys(g): d.polygon(P(p.exterior.coords), fill=(160, 155, 146))
for g, c in IF:
    if c == 'taxiway':
        for l in lines(g): d.line(P(l.coords), fill=(132, 124, 112), width=wid(34), joint='curve')
for g, c in IF:
    if c == 'taxiway':
        for l in lines(g): d.line(P(l.coords), fill=(94, 92, 90), width=wid(21), joint='curve')
for g, c in IF:
    if c == 'taxiway':
        for l in lines(g): d.line(P(l.coords), fill=(206, 170, 60), width=wid(.7), joint='curve')
# Dächer und Schatten (Sonne aus Norden, Juni-Mittag), nicht auf der Piste
B = [(g, h) for g, h in load('building', ['height']) if g.area > 14]
def free(g): x, z = g.centroid.x / 1000, g.centroid.y / 1000; s, v = x * ux + z * uz, abs(-x * uz + z * ux); return not (-.6 < s < L + .6 and v < .17)
B = [b for b in B if free(b[0])]; sh = Image.new('L', im.size, 0); ds = ImageDraw.Draw(sh)
for g, h in B:
    h = h or (3.5 if g.area < 60 else 7 if g.area < 700 else 10)
    for p in polys(g):
        c = np.array(p.exterior.coords); e = c + [h * .18, h * .8]; ds.polygon(P(e), fill=255)
        for i in range(len(c) - 1): ds.polygon(P([c[i], c[i + 1], e[i + 1], e[i]]), fill=255)
im = Image.composite(Image.fromarray((np.asarray(im) * np.array([.52, .55, .62])).astype(np.uint8)), im, sh); d = ImageDraw.Draw(im); R = np.random.default_rng(4)
for g, h in B:
    v = int(R.integers(-16, 16)); r = R.random(); c = (158 + v, 118 + v, 96 + v) if r < .5 else (166 + v, 158 + v, 148 + v) if r < .86 else (150 + v, 82 + v, 66 + v) if r < .93 else (100 + v, 124 + v, 146 + v)
    if g.area > 1000: c = (172 + v, 172 + v, 170 + v)
    for p in polys(g): d.polygon(P(p.exterior.coords), fill=c)
im = im.resize((W, H), Image.LANCZOS); im.save('out/platz.webp', quality=68, method=4); im.resize((2000, round(2000 * H / W))).save('out/p.jpg'); print(W, H, len(B))
