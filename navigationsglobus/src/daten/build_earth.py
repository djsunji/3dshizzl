# Turns the satellite image of the earth (equirectangular, 2:1, 180°W..180°E and 90°N..90°S) into site/earth.webp,
# 4096 x 2048 pixels, for the globe in real colours.
# Source: NASA Earth Observatory, Blue Marble Next Generation with topography and bathymetry, as shipped in the npm
# package three-globe (example/img/earth-blue-marble.jpg).
# Usage: python3 -I build_earth.py <earth-blue-marble.jpg> [site/earth.webp]
import sys
from PIL import Image

src = sys.argv[1]
dst = sys.argv[2] if len(sys.argv) > 2 else 'site/earth.webp'
im = Image.open(src).convert('RGB')
w, h = im.size
if w != 2 * h:
    sys.exit('image is not 2:1: %d x %d' % (w, h))
if w != 4096:
    im = im.resize((4096, 2048), Image.LANCZOS)
im.save(dst, 'WEBP', quality=80, method=6)
print(dst, im.size, 'written')
