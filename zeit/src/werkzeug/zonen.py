# Macht zeit/zonen.png (Nummer der Zeitzone je Bildpunkt) und zeit/src/js/02-zonen.js (Uhrumstellungen 2027 je Nummer, Orte, Datumsgrenze).
# Quellen: timezone-boundary-builder 2026f (timezones-with-oceans-now, © OpenStreetMap, ODbL), IANA tzdata 2026f, Natural Earth 1:50m (Datumsgrenze).
# Aufruf: python3 zonen.py combined-with-oceans-now.json ne_50m_geographic_lines.geojson
import sys, json, os, datetime as D
os.environ['PYTHONTZPATH'] = ''   # Regeln aus dem Paket tzdata, nicht vom System
import zoneinfo, tzdata
from PIL import Image, ImageDraw
W, H, Y = 4096, 2048, 2027
here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, '..', '..')
utc = D.timezone.utc; t0 = D.datetime(Y, 1, 1, tzinfo=utc)
def sig(tz):
    z = zoneinfo.ZoneInfo(tz); r = []
    for h in range(-24, 366 * 24 + 25):
        o = int((t0 + D.timedelta(hours=h)).astimezone(z).utcoffset().total_seconds() // 60)
        if not r or r[-1][1] != o: r.append([h if r else -999, o])
    return json.dumps(r)
ids = {}; num = lambda tz: ids.setdefault(sig(tz), len(ids) + 1)
F = json.load(open(sys.argv[1]))['features']; img = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(img)
px = lambda p: ((p[0] + 180) / 360 * W - 0.5, (90 - p[1]) / 180 * H - 0.5)
# grosse Flächen (Ozeane) zuerst, Löcher bleiben frei für ihre eigenen Zonen
for f in sorted(F, key=lambda f: 0 if f['properties']['tzid'].startswith('Etc/') else 1):
    n = num(f['properties']['tzid']); g = f['geometry']; P = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    for poly in P:
        xs = [px(p) for p in poly[0]]; x0 = int(min(x for x, _ in xs)) - 1; y0 = int(min(y for _, y in xs)) - 1; w = int(max(x for x, _ in xs)) + 3 - x0; h = int(max(y for _, y in xs)) + 3 - y0
        m = Image.new('1', (w, h), 0); q = ImageDraw.Draw(m); q.polygon([(x - x0, y - y0) for x, y in xs], fill=1)
        for hole in poly[1:]: q.polygon([(x - x0, y - y0) for x, y in map(px, hole)], fill=0)
        img.paste(n, (x0, y0), m)
# Lücken aus der Umgebung füllen
import numpy as np
a = np.array(img); print('Lücken', int((a == 0).sum()))
while (a == 0).any():
    for ax, s in ((1, 1), (1, -1), (0, 1), (0, -1)): b = np.roll(a, s, ax); a = np.where(a == 0, b, a)
Image.fromarray(a).save(os.path.join(out, 'zonen.png'), optimize=True)
C = [('ZRH', 'Zürich', 47.46, 8.55, 'Europe/Zurich'), ('LON', 'London', 51.47, -0.46, 'Europe/London'), ('REK', 'Reykjavik', 64.13, -21.94, 'Atlantic/Reykjavik'), ('HEL', 'Helsinki', 60.32, 24.96, 'Europe/Helsinki'), ('TOS', 'Tromsø', 69.68, 18.92, 'Europe/Oslo'), ('LYR', 'Longyearbyen', 78.25, 15.47, 'Arctic/Longyearbyen'),
     ('NYC', 'New York', 40.64, -73.78, 'America/New_York'), ('BOS', 'Boston', 42.36, -71.01, 'America/New_York'), ('LAX', 'Los Angeles', 33.94, -118.41, 'America/Los_Angeles'), ('ANC', 'Anchorage', 61.17, -150.0, 'America/Anchorage'), ('HNL', 'Honolulu', 21.32, -157.92, 'Pacific/Honolulu'), ('GRU', 'São Paulo', -23.43, -46.47, 'America/Sao_Paulo'),
     ('UIO', 'Quito', -0.13, -78.36, 'America/Guayaquil'), ('NBO', 'Nairobi', -1.32, 36.93, 'Africa/Nairobi'), ('DXB', 'Dubai', 25.25, 55.36, 'Asia/Dubai'), ('DEL', 'Delhi', 28.57, 77.1, 'Asia/Kolkata'), ('KTM', 'Kathmandu', 27.7, 85.36, 'Asia/Kathmandu'), ('SIN', 'Singapore', 1.36, 103.99, 'Asia/Singapore'), ('PEK', 'Beijing', 40.08, 116.58, 'Asia/Shanghai'),
     ('NRT', 'Tokyo', 35.77, 140.39, 'Asia/Tokyo'), ('SYD', 'Sydney', -33.95, 151.18, 'Australia/Sydney'), ('AKL', 'Auckland', -37.01, 174.79, 'Pacific/Auckland'), ('APW', 'Apia, Samoa', -13.83, -172.0, 'Pacific/Apia'), ('PPG', 'Pago Pago', -14.33, -170.71, 'Pacific/Pago_Pago'), ('CXI', 'Kiritimati', 1.99, -157.35, 'Pacific/Kiritimati'), ('MCM', 'McMurdo', -77.85, 166.67, 'Antarctica/McMurdo'), ('PTG', 'Punta Arenas', -53.0, -70.85, 'America/Punta_Arenas'), ('KHG', 'Kashgar', 39.54, 76.02, 'Asia/Shanghai')]
city = {k: dict(n=n, ll=[la, lo], z=num(tz)) for k, n, la, lo, tz in C}
for k, c in city.items():
    x = int((c['ll'][1] + 180) / 360 * W); y = int((90 - c['ll'][0]) / 180 * H)
    if a[y, x] != c['z']: print('Karte weicht ab', k, a[y, x], c['z'])
idl = next(f for f in json.load(open(sys.argv[2]))['features'] if f['properties']['name'] == 'International Date Line')['geometry']['coordinates']
idl = [[[round(p[1], 2), round(p[0], 2)] for p in l] for l in idl]
Z = [None] + [json.loads(s) for s in ids]
js = f"// Zeitzonen, Orte und Datumsgrenze. Erzeugt von werkzeug/zonen.py (IANA tzdata {tzdata.IANA_VERSION}, timezone-boundary-builder, Natural Earth). Nicht von Hand ändern.\n// ZONES[nr]: [Stunde seit 1.1.{Y} 0000 UTC, Abstand zu UTC in Minuten], …\n"
js += 'const ZONES = ' + json.dumps(Z, separators=(',', ':')).replace('null', '0') + ';\nconst CITY = ' + json.dumps(city, ensure_ascii=False, separators=(',', ':')) + ';\nconst IDL = ' + json.dumps(idl, separators=(',', ':')) + ';\n'
open(os.path.join(here, '..', 'js', '02-zonen.js'), 'w').write(js); print(len(Z) - 1, 'Zonen', len(js), 'Bytes', os.path.getsize(os.path.join(out, 'zonen.png')))
