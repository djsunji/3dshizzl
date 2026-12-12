import urllib.request, concurrent.futures as cf, os, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, '/tmp/zh')
from compose import tile, RES
CANDS = [('ch.swisstopo.swissimage', 'current')] + [('ch.swisstopo.swissimage-product', y) for y in ('2024', '2023', '2022', '2021', '2020', '2019', '2018', '2017', '2016')]
def compose(level, E0, E1, N0, N1, out):
    r = RES[level]; T = 256 * r
    c0 = int((E0 - 2420000) // T); c1 = int((E1 - 1 - 2420000) // T)
    r0 = int((1350000 - N1) // T); r1 = int((1350000 - N0 - 1) // T)
    jobs = [(c, rr) for c in range(c0, c1 + 1) for rr in range(r0, r1 + 1)]
    allm = []
    def one(a):
        c, rr = a
        cand = []
        seen = []
        for layer, t in CANDS:
            im = tile(layer, t, level, c, rr)
            if im is None: continue
            if any(np.array_equal(im, s) for s in seen): continue   # same flight in several years
            seen.append(im)
            valid = ~nd.binary_dilation(im.min(axis=2) > 232, iterations=3)
            if valid.mean() < 0.02: continue
            v = im[valid]; s = v.sum(axis=1)
            veg = v[(s > 60) & (s < 600)]
            g = float(np.mean(veg[:, 1] - veg[:, 0])) if len(veg) > 50 else -99
            cand.append((g, t, im, valid))
        cand.sort(key=lambda x: -x[0])
        res = np.zeros((256, 256, 3), np.float32); have = np.zeros((256, 256), bool); src = np.full((256, 256), -1, np.int16)
        for k, (g, t, im, valid) in enumerate(cand):
            m = valid & ~have
            res[m] = im[m]; have |= m
        if cand: res[~have] = cand[0][2][~have]
        return a, res, [(t, round(g, 1)) for g, t, _, _ in cand]
    W = (c1 - c0 + 1) * 256; H = (r1 - r0 + 1) * 256
    big = np.zeros((H, W, 3), np.float32)
    with cf.ThreadPoolExecutor(8) as ex:
        for (c, rr), res, info in ex.map(one, jobs):
            big[(rr - r0) * 256:(rr - r0 + 1) * 256, (c - c0) * 256:(c - c0 + 1) * 256] = res
            if info and info[0][1] < 13: print('tile', c, rr, info[:4])
    ox = 2420000 + c0 * T; oy = 1350000 - r0 * T
    x0 = round((E0 - ox) / r); y0 = round((oy - N1) / r)
    big = big[y0:y0 + round((N1 - N0) / r), x0:x0 + round((E1 - E0) / r)]
    Image.fromarray(np.clip(big, 0, 255).astype(np.uint8)).save(out)
    print(out, big.shape)
if __name__ == '__main__':
    compose(18, 2618000, 2758000, 1210000, 1306000, '/tmp/zh/aerial50_mix2.png')
