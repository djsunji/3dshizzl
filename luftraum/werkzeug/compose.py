import urllib.request, concurrent.futures as cf, os, sys, numpy as np
from PIL import Image
RES = {17: 100, 18: 50, 19: 20, 20: 10, 21: 5, 22: 2.5}
def tile(layer, time, level, c, rr):
    p = f'/tmp/zh/tiles/{layer}_{time}_{level}_{c}_{rr}.jpeg'
    if not (os.path.exists(p) and os.path.getsize(p) > 0):
        u = f'https://wmts.geo.admin.ch/1.0.0/{layer}/default/{time}/2056/{level}/{c}/{rr}.jpeg'
        for k in range(4):
            try: open(p, 'wb').write(urllib.request.urlopen(u, timeout=30).read()); break
            except Exception as e: err = e
    try: return np.asarray(Image.open(p).convert('RGB'), np.float32)
    except Exception: return None
CANDS = [('ch.swisstopo.swissimage', 'current')] + [('ch.swisstopo.swissimage-product', y) for y in ('2024', '2023', '2022', '2021', '2020', '2019')]
def compose(level, E0, E1, N0, N1, out):
    r = RES[level]; T = 256 * r
    c0 = int((E0 - 2420000) // T); c1 = int((E1 - 1 - 2420000) // T)
    r0 = int((1350000 - N1) // T); r1 = int((1350000 - N0 - 1) // T)
    jobs = [(c, rr) for c in range(c0, c1 + 1) for rr in range(r0, r1 + 1)]
    def one(a):
        c, rr = a
        cand = []
        for layer, t in CANDS:
            im = tile(layer, t, level, c, rr)
            if im is None: continue
            valid = ~((im.min(axis=2) > 245))            # white = no data
            if valid.mean() < 0.02: continue
            v = im[valid]
            veg = v[(v.sum(axis=1) > 60) & (v.sum(axis=1) < 600)]
            g = float(np.mean(veg[:, 1] - veg[:, 0])) if len(veg) > 50 else -99   # greenness (summer)
            cand.append((g, t, im, valid))
        cand.sort(key=lambda x: -x[0])
        res = np.zeros((256, 256, 3), np.float32); have = np.zeros((256, 256), bool)
        for g, t, im, valid in cand:
            m = valid & ~have
            res[m] = im[m]; have |= m
        return a, res, [(t, round(g, 1)) for g, t, _, _ in cand]
    W = (c1 - c0 + 1) * 256; H = (r1 - r0 + 1) * 256
    big = np.zeros((H, W, 3), np.float32)
    with cf.ThreadPoolExecutor(8) as ex:
        for (c, rr), res, info in ex.map(one, jobs):
            big[(rr - r0) * 256:(rr - r0 + 1) * 256, (c - c0) * 256:(c - c0 + 1) * 256] = res
    ox = 2420000 + c0 * T; oy = 1350000 - r0 * T
    x0 = round((E0 - ox) / r); y0 = round((oy - N1) / r)
    big = big[y0:y0 + round((N1 - N0) / r), x0:x0 + round((E1 - E0) / r)]
    Image.fromarray(np.clip(big, 0, 255).astype(np.uint8)).save(out)
    print(out, big.shape)
if __name__ == '__main__':
    compose(18, 2618000, 2758000, 1210000, 1306000, '/tmp/zh/aerial50_mix.png')
    compose(21, 2679200, 2688800, 1251800, 1261400, '/tmp/zh/airport5_mix.png')
