# Erzeugt die Zusatzbilder der Erde für das GNSS-Modell (gleich wie earth.webp des Navigationsglobus):
#   gnss/earth-night.webp  Erde bei Nacht mit Stadtlichtern (NASA Black Marble), 2048 x 1024
#   gnss/earth-water.webp  Wassermaske (weiss = Wasser) für den Glanz der Sonne auf dem Meer, 1024 x 512
# Quelle: NASA Earth Observatory, wie im npm-Paket three-globe (example/img/earth-night.jpg, earth-water.png).
# Aufruf: python3 -I gnss/src/daten/build_textures.py <ordner mit den Bildern von three-globe> [zielordner]
import sys, os
from PIL import Image

src = sys.argv[1]
dst = sys.argv[2] if len(sys.argv) > 2 else 'gnss'
night = Image.open(os.path.join(src, 'earth-night.jpg')).convert('RGB').resize((2048, 1024), Image.LANCZOS)
night.save(os.path.join(dst, 'earth-night.webp'), 'WEBP', quality=78, method=6)
water = Image.open(os.path.join(src, 'earth-water.png')).convert('L').resize((1024, 512), Image.LANCZOS)
water.save(os.path.join(dst, 'earth-water.webp'), 'WEBP', quality=70, method=6)
for f in ('earth-night.webp', 'earth-water.webp'):
    p = os.path.join(dst, f); print(p, os.path.getsize(p), 'Bytes')
