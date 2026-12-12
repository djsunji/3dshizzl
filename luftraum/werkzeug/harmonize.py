import numpy as np
from PIL import Image
from scipy import ndimage as nd
img = np.asarray(Image.open('/tmp/zh/aerial50_mix2.png').convert('RGB'), np.float32)
H, W, _ = img.shape
dem = np.load('/tmp/zh/dem250.npy')            # 385 x 561, 250 m, rows north->south
# --- lakes from the terrain model: perfectly flat connected areas
mx = nd.maximum_filter(dem, 3); mn = nd.minimum_filter(dem, 3)
flat = (mx - mn) < 0.25
lab, n = nd.label(flat)
sizes = nd.sum(flat, lab, range(1, n + 1))
keep = np.zeros(n + 1, bool); keep[1:] = sizes >= 6
lake250 = keep[lab]
lake250 = nd.binary_closing(lake250, iterations=1)
print('lake cells', lake250.sum(), 'regions', (sizes >= 6).sum())
# upsample to 50 m (grid points -> pixel centres): pixel (x,y) centre at E0+25+50x; grid i at E0+250i
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
gi = (xx * 50 + 25) / 250.0; gj = (yy * 50 + 25) / 250.0
soft = nd.map_coordinates(lake250.astype(np.float32), [gj, gi], order=1)
lum = img.mean(axis=2)
colw = (lum < 95) & (img[..., 2] >= img[..., 0] - 2)
core = soft > 0.85
edge = (soft > 0.2) & colw
water = core | edge
water = nd.binary_opening(water, iterations=1)
water = nd.binary_fill_holes(water)
wsoft = nd.gaussian_filter(water.astype(np.float32), 0.8)
print('water px', water.sum())
# --- seam levelling: one gain per 256 px source tile so neighbouring tiles match along their edges
OX, OY, T = 120, 112, 256
nc = (W + OX + T - 1) // T; nr = (H + OY + T - 1) // T
def strip(c, r, side):
    x0 = c * T - OX; y0 = r * T - OY; k = 12
    sl = {'l': (slice(y0, y0 + T), slice(x0, x0 + k)), 'r': (slice(y0, y0 + T), slice(x0 + T - k, x0 + T)),
          't': (slice(y0, y0 + k), slice(x0, x0 + T)), 'b': (slice(y0 + T - k, y0 + T), slice(x0, x0 + T))}[side]
    ys, xs = sl
    ys = slice(max(0, ys.start), max(0, min(H, ys.stop))); xs = slice(max(0, xs.start), max(0, min(W, xs.stop)))
    blk = img[ys, xs]; mk = water[ys, xs]
    v = blk[~mk]
    if len(v) < 200: return None
    return np.log(v.mean(0) + 1)
idx = lambda c, r: r * nc + c
rows = []; rhs = []
for r in range(nr):
    for c in range(nc):
        for dc, dr, a, b in ((1, 0, 'r', 'l'), (0, 1, 'b', 't')):
            c2, r2 = c + dc, r + dr
            if c2 >= nc or r2 >= nr: continue
            s1 = strip(c, r, a); s2 = strip(c2, r2, b)
            if s1 is None or s2 is None: continue
            rows.append((idx(c, r), idx(c2, r2))); rhs.append(s2 - s1)
nt = nc * nr
A = np.zeros((len(rows) + nt, nt)); Bv = np.zeros((len(rows) + nt, 3))
for k, (i, j) in enumerate(rows): A[k, i] = 1; A[k, j] = -1; Bv[k] = -rhs[k]
for t in range(nt): A[len(rows) + t, t] = 0.15
g, *_ = np.linalg.lstsq(A, Bv, rcond=None)
gt = np.exp(g).reshape(nr, nc, 3)
# smooth the per-tile gains a little across tile borders (cosine ramps of 24 px) so no new hard edges appear
gimg = np.ones((H, W, 3), np.float32)
for r in range(nr):
    for c in range(nc):
        y0 = max(0, r * T - OY); y1 = min(H, (r + 1) * T - OY); x0 = max(0, c * T - OX); x1 = min(W, (c + 1) * T - OX)
        if y1 > y0 and x1 > x0: gimg[y0:y1, x0:x1] = gt[r, c]
gimg = np.stack([nd.uniform_filter(gimg[..., k], 21) for k in range(3)], -1)
img = img * gimg
print('tile gains range', gt.min(), gt.max())
gl_land = img[~water]; gmean = gl_land.mean(0); gstd = gl_land.std(0)
cimg = np.ones((H, W, 3), np.float32); mimg = np.zeros((H, W, 3), np.float32)
for r in range(nr):
    for c in range(nc):
        y0 = max(0, r * T - OY); y1 = min(H, (r + 1) * T - OY); x0 = max(0, c * T - OX); x1 = min(W, (c + 1) * T - OX)
        if y1 <= y0 or x1 <= x0: continue
        blk = img[y0:y1, x0:x1]; mk = ~water[y0:y1, x0:x1]
        v = blk[mk]
        if len(v) < 500: mimg[y0:y1, x0:x1] = gmean; continue
        k = np.clip(gstd / (v.std(0) + 1e-3), 0.8, 1.25)
        cimg[y0:y1, x0:x1] = 1 + 0.6 * (k - 1); mimg[y0:y1, x0:x1] = v.mean(0)
cimg = np.stack([nd.uniform_filter(cimg[..., k], 31) for k in range(3)], -1)
mimg = np.stack([nd.uniform_filter(mimg[..., k], 31) for k in range(3)], -1)
img = mimg + (img - mimg) * cimg
# --- flat-field colour harmonisation on land
land = (~water).astype(np.float32)
def lp(a, s):
    num = np.stack([nd.gaussian_filter(a[..., c] * land, s) for c in range(3)], -1)
    den = nd.gaussian_filter(land, s)[..., None] + 1e-6
    return num / den
loc = lp(img, 45)
broad = lp(img, 500)
glob = (img * land[..., None]).sum((0, 1)) / land.sum()
target = 0.55 * glob + 0.45 * broad
gain = np.clip(target / (loc + 1e-3), 0.72, 1.45)
out = img * (1 + 0.9 * (gain - 1))
# gentle grade: a bit more contrast and saturation, warm highlights
m = out.mean(axis=2, keepdims=True)
out = m + (out - m) * 1.06
out = 128 + (out - 128) * 1.08
out = np.clip(out, 0, 255)
# --- repaint water: deep lake colour, keep a little of the original texture
wc = np.array([34, 74, 104], np.float32)
orig_l = (img.mean(axis=2, keepdims=True) - 40) * 0.25
wpix = np.clip(wc + orig_l, 0, 255)
a = wsoft[..., None]
out = out * (1 - a) + wpix * a
rgba = np.dstack([out, np.clip(wsoft * 255, 0, 255)]).astype(np.uint8)
Image.fromarray(rgba, 'RGBA').save('/tmp/zh/aerial50_final.png')
Image.fromarray(out.astype(np.uint8)).resize((1400, 960), Image.LANCZOS).save('/tmp/zh/aerial_prev_final.jpg', quality=85)
Image.fromarray(out.astype(np.uint8)).crop((1100, 600, 1900, 1200)).save('/tmp/zh/aerial_crop_final.jpg', quality=85)
